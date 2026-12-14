import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'trailer-captures');
const CLIPS_DIR = path.join(OUT_DIR, 'clips');
const PREVIEWS_DIR = path.join(OUT_DIR, 'previews');
const ASSETS_DIR = path.join(OUT_DIR, 'assets');
const MUGSHOTS_DIR = path.join(ASSETS_DIR, 'mugshots');
const TMP_FRAMES_DIR = path.join(OUT_DIR, '.tmp_frames');

const OST_TRACK = path.join(ROOT_DIR, 'public/audio/ost/giovanna_vocal.m4a');
const PORT = 4179;
const BASE_URL = `http://localhost:${PORT}`;

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find local Chrome or Edge binary. Set CHROME_PATH.');
}

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // keep polling
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Dev server at ${url} did not start within ${timeoutMs}ms`);
}

function startDevServer() {
  const isWin = process.platform === 'win32';
  return spawn(
    isWin ? 'cmd.exe' : 'npx',
    isWin
      ? ['/c', `npx vite --port ${PORT} --strictPort`]
      : ['vite', '--port', String(PORT), '--strictPort'],
    {
      cwd: ROOT_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );
}

function runFfmpeg(args) {
  const res = spawnSync('ffmpeg', ['-y', ...args], {
    cwd: ROOT_DIR,
    stdio: 'pipe',
    encoding: 'utf8',
  });
  if (res.status !== 0) {
    throw new Error(`ffmpeg failed (${res.status}):\n${res.stderr || res.stdout}`);
  }
}

async function createCapturePage(browser) {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    try {
      localStorage.setItem(
        'northstar_game_settings_v1',
        JSON.stringify({
          textSpeed: 'fast',
          matchPlayback: 'live_2d',
          portraitMotion: 'static',
          masterVolume: 0,
          bgmVolume: 0,
          sfxVolume: 0,
          isMuted: true,
        })
      );
    } catch {
      // ignore
    }
  });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__TRAILER_CAPTURE__), null, {
    timeout: 25000,
  });
  const enterBtn = page.locator('button:has-text("Click to Start")').first();
  if (await enterBtn.isVisible().catch(() => false)) {
    await enterBtn.click().catch(() => {});
    await page.waitForTimeout(700);
  }
  return { context, page };
}

async function captureWithScreencast(
  context,
  page,
  clipName,
  durationMs,
  outMp4Path,
  previewPngPath,
  actionDuringCapture
) {
  const frameDir = path.join(TMP_FRAMES_DIR, clipName);
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });

  const cdp = await context.newCDPSession(page);
  const frames = [];
  let frameIndex = 0;
  let capturing = true;

  const onFrame = async (params) => {
    if (!capturing) return;
    const idx = ++frameIndex;
    const filePath = path.join(
      frameDir,
      `frame_${String(idx).padStart(5, '0')}.jpg`
    );
    fs.writeFileSync(filePath, Buffer.from(params.data, 'base64'));
    frames.push({
      filePath,
      ts: typeof params.metadata?.timestamp === 'number'
        ? params.metadata.timestamp
        : Date.now() / 1000,
    });
    try {
      await cdp.send('Page.screencastFrameAck', { sessionId: params.sessionId });
    } catch {
      // ignore if screencast already stopped
    }
  };

  cdp.on('Page.screencastFrame', onFrame);
  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 96,
    maxWidth: 1920,
    maxHeight: 1080,
    everyNthFrame: 1,
  });

  let previewTaken = false;
  const previewTimer = setTimeout(async () => {
    try {
      await page.screenshot({ path: previewPngPath });
      previewTaken = true;
    } catch {
      // handled below
    }
  }, Math.floor(durationMs / 2));

  if (actionDuringCapture) {
    await actionDuringCapture(page);
  } else {
    await page.waitForTimeout(durationMs);
  }

  clearTimeout(previewTimer);
  if (!previewTaken) {
    await page.screenshot({ path: previewPngPath });
  }

  capturing = false;
  await cdp.send('Page.stopScreencast').catch(() => {});
  cdp.off('Page.screencastFrame', onFrame);
  await page.waitForTimeout(150);

  if (frames.length < 10) {
    throw new Error(
      `Screencast for ${clipName} captured only ${frames.length} frames (expected >= 10)`
    );
  }

  const lines = [];
  for (let i = 0; i < frames.length; i++) {
    const cur = frames[i];
    const next = frames[i + 1];
    let delta = next ? next.ts - cur.ts : 1 / 60;
    if (!Number.isFinite(delta) || delta < 0.016) delta = 0.016;
    if (delta > 0.5) delta = 0.5;
    lines.push(`file '${cur.filePath.replace(/\\/g, '/')}'`);
    lines.push(`duration ${delta.toFixed(6)}`);
  }
  lines.push(`file '${frames[frames.length - 1].filePath.replace(/\\/g, '/')}'`);

  const concatTxt = path.join(frameDir, 'frames.txt');
  fs.writeFileSync(concatTxt, lines.join('\n'), 'utf8');

  runFfmpeg([
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    concatTxt,
    '-vf',
    'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=60,format=yuv420p',
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    '14',
    '-movflags',
    '+faststart',
    outMp4Path,
  ]);

  if (!fs.existsSync(outMp4Path) || fs.statSync(outMp4Path).size === 0) {
    throw new Error(`Output MP4 missing or empty: ${outMp4Path}`);
  }

  console.log(
    `  -> ${path.basename(outMp4Path)} (${frames.length} raw frames, ${(fs.statSync(outMp4Path).size / (1024 * 1024)).toFixed(2)} MB)`
  );
}

function packageAssetKit() {
  console.log('Packaging Trailer Asset Kit into trailer-captures/assets/...');
  if (!fs.existsSync(OST_TRACK)) {
    throw new Error(`OST track not found: ${OST_TRACK}`);
  }

  const ost26s = path.join(ASSETS_DIR, 'cant_catch_my_stride_26s.wav');
  runFfmpeg([
    '-ss',
    '00:02:10.313',
    '-to',
    '00:02:36.447',
    '-i',
    OST_TRACK,
    '-vn',
    '-acodec',
    'pcm_s16le',
    '-ar',
    '48000',
    '-ac',
    '2',
    ost26s,
  ]);

  const ostWithStinger = path.join(
    ASSETS_DIR,
    'cant_catch_my_stride_with_stinger.wav'
  );
  runFfmpeg([
    '-i',
    OST_TRACK,
    '-f',
    'lavfi',
    '-t',
    '0.25',
    '-i',
    'anullsrc=r=48000:cl=stereo',
    '-filter_complex',
    '[0:a]atrim=start=130.313:end=156.447,asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=s16:channel_layouts=stereo[main];' +
      '[1:a]aresample=48000,aformat=sample_fmts=s16:channel_layouts=stereo[gap];' +
      '[0:a]atrim=start=168.165:end=170.990,asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=s16:channel_layouts=stereo[sting];' +
      '[main][gap][sting]concat=n=3:v=0:a=1[out]',
    '-map',
    '[out]',
    '-acodec',
    'pcm_s16le',
    '-ar',
    '48000',
    '-ac',
    '2',
    ostWithStinger,
  ]);

  const mugshots = [
    { src: 'src/characters/giovanna/giovannamugshot.webp', out: '9_giovanna.png' },
    { src: 'src/characters/nara/naramugshothd.webp', out: '10_nara.png' },
    { src: 'src/characters/Mara/maramugshothd.webp', out: '5_mara.png' },
    { src: 'src/characters/sofia/sofiamugshothd.webp', out: '4_sofia.png' },
    { src: 'src/characters/Nastya/nastyamugshothd.webp', out: '1_nastya.png' },
  ];

  for (const m of mugshots) {
    const srcPath = path.join(ROOT_DIR, m.src);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Mugshot not found: ${srcPath}`);
    }
    runFfmpeg(['-i', srcPath, path.join(MUGSHOTS_DIR, m.out)]);
  }

  fs.copyFileSync(
    path.join(ROOT_DIR, 'src/assets/scenes/Coverwide.jpg'),
    path.join(ASSETS_DIR, 'Coverwide.jpg')
  );
  fs.copyFileSync(
    path.join(ROOT_DIR, 'girls_cant_play_logo.png'),
    path.join(ASSETS_DIR, 'girls_cant_play_logo.png')
  );

  const shiftedSrt = `1
00:00:00,000 --> 00:00:01,564
Pass it quick— (vem cá, vem cá!)

2
00:00:01,845 --> 00:00:03,475
One-two bounce, watch us take it far!

3
00:00:03,747 --> 00:00:05,360
Pass it quick— (vem cá, vem cá!)

4
00:00:05,596 --> 00:00:07,247
One-two bounce, watch us take it far!

5
00:00:08,877 --> 00:00:11,791
Are you ready?! (Hey! Hey! Hey!)

6
00:00:11,801 --> 00:00:15,292
Hey! You’re way too slow to catch my stride! (Too slow!)

7
00:00:15,592 --> 00:00:18,922
Spin left, cut right, yeah, I love the ride! (Let’s go!)

8
00:00:19,049 --> 00:00:20,939
Come on and take a shot— (Hey! Hey!)

9
00:00:20,949 --> 00:00:26,134
I’m playing for the fun and I don’t ever stop!

10
00:00:26,384 --> 00:00:29,209
[Stinger] Opa! Too slow again~
`;
  fs.writeFileSync(
    path.join(ASSETS_DIR, 'cant_catch_my_stride_shifted.srt'),
    shiftedSrt,
    'utf8'
  );
}

async function main() {
  fs.mkdirSync(CLIPS_DIR, { recursive: true });
  fs.mkdirSync(PREVIEWS_DIR, { recursive: true });
  fs.mkdirSync(MUGSHOTS_DIR, { recursive: true });
  fs.rmSync(TMP_FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_FRAMES_DIR, { recursive: true });

  console.log('Starting local Vite dev server...');
  const server = startDevServer();
  let browser;

  try {
    await waitForServer(BASE_URL);
    console.log('Vite ready. Launching headless Chromium at 1920x1080...');
    browser = await chromium.launch({
      executablePath: findChromeExecutable(),
      headless: true,
      args: [
        '--autoplay-policy=no-user-gesture-required',
        '--disable-gpu-sandbox',
        '--no-sandbox',
      ],
    });

    // Clip 1: Live 5v5 passing triangles (1st Half, Week 3 — no pre-match encounter)
    console.log('Capturing 01_pitch_passing (8s)...');
    {
      const { context, page } = await createCapturePage(browser);
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.setPlaybackMode('live_2d');
        window.__TRAILER_CAPTURE__.goMatchPrep(3, 'player_01');
      });
      await page
        .locator('button:has-text("Video Review")')
        .first()
        .waitFor({ state: 'visible', timeout: 20000 });
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.startLive1stHalf();
      });
      await page
        .locator('button:has-text("Skip to Halftime")')
        .first()
        .waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(400);
      await captureWithScreencast(
        context,
        page,
        '01_pitch_passing',
        8000,
        path.join(CLIPS_DIR, '01_pitch_passing.mp4'),
        path.join(PREVIEWS_DIR, '01_pitch_passing.png')
      );
      await context.close();
    }

    // Clip 2: Sharp dialogue beat + expression swap
    console.log('Capturing 02_dialogue_clash (4.5s)...');
    {
      const { context, page } = await createCapturePage(browser);
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.goDialogueBeat('player_01', 1, 2);
      });
      await page.waitForTimeout(900);
      await page.waitForFunction(
        () => window.__TRAILER_CAPTURE__.getDebugState().hasStory,
        null,
        { timeout: 10000 }
      );
      await captureWithScreencast(
        context,
        page,
        '02_dialogue_clash',
        4500,
        path.join(CLIPS_DIR, '02_dialogue_clash.mp4'),
        path.join(PREVIEWS_DIR, '02_dialogue_clash.png'),
        async (p) => {
          await p.waitForTimeout(2000);
          const nextBtn = p
            .locator('button:has-text("Next"), button:has-text("Continue")')
            .first();
          if (await nextBtn.isVisible().catch(() => false)) {
            await nextBtn.click().catch(() => {});
          } else {
            await p.mouse.click(960, 900);
          }
          await p.waitForTimeout(2500);
        }
      );
      await context.close();
    }

    // Clip 3: Match Prep Chalkboard (Video Review + Cryo Bath, Week 3 — no pre-match encounter)
    console.log('Capturing 03_match_prep (4.5s)...');
    {
      const { context, page } = await createCapturePage(browser);
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.goMatchPrep(6, 'player_01');
      });
      await page
        .locator('button:has-text("Video Review")')
        .first()
        .waitFor({ state: 'visible', timeout: 20000 });
      await page.waitForTimeout(300);
      await captureWithScreencast(
        context,
        page,
        '03_match_prep',
        4500,
        path.join(CLIPS_DIR, '03_match_prep.mp4'),
        path.join(PREVIEWS_DIR, '03_match_prep.png'),
        async (p) => {
          await p.waitForTimeout(1200);
          await p.evaluate(() =>
            window.__TRAILER_CAPTURE__.activatePrep('video_review')
          );
          await p.waitForTimeout(1400);
          await p.evaluate(() =>
            window.__TRAILER_CAPTURE__.activatePrep('cryo_gel')
          );
          await p.waitForTimeout(1900);
        }
      );
      await context.close();
    }

    // Clip 4: Halftime Locker Room formation switch (1-2-2 -> 1-1-2-1)
    console.log('Capturing 04_halftime_switch (4.5s)...');
    {
      const { context, page } = await createCapturePage(browser);
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.setPlaybackMode('quick_sim');
        window.__TRAILER_CAPTURE__.goMatchPrep(6, 'player_01');
      });
      await page.waitForTimeout(500);
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.startLive1stHalf();
      });
      await page.waitForFunction(
        () => window.__TRAILER_CAPTURE__.getDebugState().hasHalftime,
        null,
        { timeout: 10000 }
      );
      await page.waitForTimeout(600);
      await captureWithScreencast(
        context,
        page,
        '04_halftime_switch',
        4500,
        path.join(CLIPS_DIR, '04_halftime_switch.mp4'),
        path.join(PREVIEWS_DIR, '04_halftime_switch.png'),
        async (p) => {
          await p.waitForTimeout(1800);
          await p.evaluate(() =>
            window.__TRAILER_CAPTURE__.setHalftimeGameplan('1-1-2-1', 'Attacking')
          );
          await p.waitForTimeout(2700);
        }
      );
      await context.close();
    }

    // Clip 5: Live 2nd-Half action & goal/celebration moments
    console.log('Capturing 05_pitch_2nd_half_goal (10s)...');
    {
      const { context, page } = await createCapturePage(browser);
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.setPlaybackMode('quick_sim');
        window.__TRAILER_CAPTURE__.goMatchPrep(2, 'player_01');
      });
      await page.waitForTimeout(500);
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.startLive1stHalf();
      });
      await page.waitForFunction(
        () => window.__TRAILER_CAPTURE__.getDebugState().hasHalftime,
        null,
        { timeout: 10000 }
      );
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.setPlaybackMode('live_2d');
      });
      await page.waitForTimeout(300);
      await page.evaluate(() => {
        window.__TRAILER_CAPTURE__.startLive2ndHalf('1-1-2-1', 'Attacking', true);
      });
      await page
        .locator('button:has-text("Skip to Full-Time")')
        .first()
        .waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(300);
      await captureWithScreencast(
        context,
        page,
        '05_pitch_2nd_half_goal',
        10000,
        path.join(CLIPS_DIR, '05_pitch_2nd_half_goal.mp4'),
        path.join(PREVIEWS_DIR, '05_pitch_2nd_half_goal.png')
      );
      await context.close();
    }

    await browser.close();
    browser = null;

    packageAssetKit();
    console.log(`\nAll clips and assets saved to ${OUT_DIR}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server && server.pid) {
      if (process.platform === 'win32') {
        spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], {
          stdio: 'ignore',
        });
      } else {
        server.kill('SIGTERM');
      }
    }
    fs.rmSync(TMP_FRAMES_DIR, { recursive: true, force: true });
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
