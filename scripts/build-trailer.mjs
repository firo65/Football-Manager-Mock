import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TMP_DIR = path.join(ROOT_DIR, '.trailer_tmp');
const OUTPUT_MP4 = path.join(ROOT_DIR, 'trailer.mp4');
const OST_TRACK = path.resolve(
  ROOT_DIR,
  process.argv[2] || process.env.OST_TRACK || 'public/audio/ost/giovanna_vocal.m4a'
);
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
  const child = spawn(
    isWin ? 'cmd.exe' : 'npx',
    isWin
      ? ['/c', `npx vite --port ${PORT} --strictPort`]
      : ['vite', '--port', String(PORT), '--strictPort'],
    {
      cwd: ROOT_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );
  return child;
}

function runFfmpeg(args) {
  const res = spawnSync('ffmpeg', ['-y', ...args], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    throw new Error(`ffmpeg failed with exit code ${res.status}`);
  }
}

async function recordClip(browser, clipName, actionFn) {
  const clipDir = path.join(TMP_DIR, clipName);
  fs.mkdirSync(clipDir, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: clipDir,
      size: { width: 1280, height: 720 },
    },
  });
  const page = await context.newPage();
  const video = page.video();
  // Enable animated portraits for trailer capture & mute browser audio (OST mixed via FFmpeg)
  await page.addInitScript(() => {
    try {
      localStorage.setItem(
        'northstar_game_settings_v1',
        JSON.stringify({
          textSpeed: 'fast',
          matchPlayback: 'live_2d',
          portraitMotion: 'animated',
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
  await page.waitForFunction(() => Boolean(window.__DEV_JUMP__), null, {
    timeout: 20000,
  });
  // Dismiss click-to-start curtain if present
  const enterBtn = page.locator('button:has-text("Click to Start")').first();
  if (await enterBtn.isVisible().catch(() => false)) {
    await enterBtn.click().catch(() => {});
    await page.waitForTimeout(900);
  }
  await actionFn(page);
  await context.close();
  const videoPath = await video.path();
  return videoPath;
}

async function renderOverlayPng(browser, filename, htmlBody) {
  const outPath = path.join(TMP_DIR, filename);
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.setContent(`<!doctype html>
<html>
<head>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,900;1,900&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 1280px; height: 720px; background: transparent; overflow: hidden; font-family: 'Archivo', Impact, sans-serif; }
  </style>
</head>
<body>${htmlBody}</body>
</html>`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(200);
  await page.screenshot({ path: outPath, omitBackground: true });
  await context.close();
  return outPath;
}

async function renderFinaleClip(browser) {
  const clipDir = path.join(TMP_DIR, '09_finale');
  fs.mkdirSync(clipDir, { recursive: true });
  const coverB64 = fs
    .readFileSync(path.join(ROOT_DIR, 'src/assets/scenes/Coverwide.jpg'))
    .toString('base64');
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: clipDir,
      size: { width: 1280, height: 720 },
    },
  });
  const page = await context.newPage();
  const video = page.video();
  await page.setContent(`<!doctype html>
<html>
<head>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,900;1,900&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 1280px; height: 720px; overflow: hidden; background: #0c0a09; font-family: 'Archivo', Impact, sans-serif; }
    .bg {
      position: fixed; inset: 0; width: 100%; height: 100%; object-fit: cover;
      animation: kenburns 5.5s ease-out forwards;
    }
    @keyframes kenburns {
      from { transform: scale(1.0); }
      to { transform: scale(1.08); }
    }
    .scrim {
      position: fixed; inset: 0;
      background: linear-gradient(180deg, rgba(12,10,9,0.58) 0%, rgba(12,10,9,0.12) 48%, rgba(12,10,9,0.82) 100%);
    }
    .wrap {
      position: relative; z-index: 2; width: 100%; height: 100%;
      display: flex; flex-direction: column; align-items: center; justify-content: space-between;
      padding: 46px 40px 44px;
    }
    .logo {
      transform: skewX(-6deg);
      font-size: 86px; font-weight: 900; font-style: italic; text-transform: uppercase;
      letter-spacing: -0.055em; line-height: 0.92; color: #fffdf8;
      -webkit-text-stroke: 2.5px #0d0d10;
      filter: drop-shadow(6px 6px 0 #0d0d10);
      white-space: nowrap;
      animation: popIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .cant {
      display: inline-block; padding: 2px 16px; margin: 0 4px;
      background: #d9f99d; color: #0d0d10; -webkit-text-stroke: 0;
      box-shadow: 5px 5px 0 #0d0d10;
    }
    .beam {
      margin: 14px auto 0; height: 6px; width: 420px; border-radius: 999px;
      background: linear-gradient(90deg, transparent, #d9f99d, transparent);
    }
    .cta {
      transform: skewX(-6deg);
      background: #0d0d10; color: #d9f99d;
      border: 3px solid #d9f99d;
      box-shadow: 6px 6px 0 #e11d48;
      padding: 14px 36px;
      font-size: 32px; font-weight: 900; font-style: italic; text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    @keyframes popIn {
      from { opacity: 0; transform: skewX(-6deg) scale(0.92) translateY(-10px); }
      to { opacity: 1; transform: skewX(-6deg) scale(1) translateY(0); }
    }
  </style>
</head>
<body>
  <img class="bg" src="data:image/jpeg;base64,${coverB64}" />
  <div class="scrim"></div>
  <div class="wrap">
    <div>
      <div class="logo">GIRLS <span class="cant">CANT</span> PLAY</div>
      <div class="beam"></div>
    </div>
    <div class="cta">Play Free in Browser on itch.io</div>
  </div>
</body>
</html>`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5400);
  await context.close();
  return await video.path();
}

function bannerHtml(text, accentWord) {
  const formatted = accentWord
    ? text.replace(
        accentWord,
        `<span style="display:inline-block;background:#d9f99d;color:#0d0d10;padding:2px 12px;margin:0 4px;-webkit-text-stroke:0;box-shadow:4px 4px 0 #0d0d10;">${accentWord}</span>`
      )
    : text;
  return `
  <div style="position:fixed;left:44px;bottom:34px;transform:skewX(-6deg);background:rgba(13,13,16,0.86);border:3px solid #d9f99d;box-shadow:6px 6px 0 #e11d48;padding:12px 26px;">
    <div style="font-size:38px;font-weight:900;font-style:italic;text-transform:uppercase;letter-spacing:-0.03em;color:#fffdf8;text-shadow:3px 3px 0 #0d0d10;white-space:nowrap;">
      ${formatted}
    </div>
  </div>`;
}

async function main() {
  if (!fs.existsSync(OST_TRACK)) {
    throw new Error(`OST track not found: ${OST_TRACK}`);
  }
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  console.log('Starting local Vite dev server...');
  const server = startDevServer();
  let browser;
  try {
    await waitForServer(BASE_URL);
    console.log('Vite ready. Launching headless Chromium...');
    browser = await chromium.launch({
      executablePath: findChromeExecutable(),
      headless: true,
      args: [
        '--autoplay-policy=no-user-gesture-required',
        '--disable-gpu-sandbox',
        '--no-sandbox',
      ],
    });

    // 1. Title screen (tail-trim 1.3s)
    console.log('Recording 01_title...');
    const clip01 = await recordClip(browser, '01_title', async (page) => {
      await page.evaluate(() => window.__DEV_JUMP__.goHome());
      await page.waitForTimeout(2000);
    });

    // 2. Captain Select quick-cut across 5 mugshots (tail-trim 1.7s)
    console.log('Recording 02_captains...');
    const clip02 = await recordClip(browser, '02_captains', async (page) => {
      await page.evaluate(() => window.__DEV_JUMP__.goCaptainSelect());
      await page.waitForTimeout(1400);
      const names = ['Giovanna', 'Mara', 'Sofia', 'Nastya', 'Nara'];
      for (const name of names) {
        const btn = page.locator(`button:has-text("${name}")`).first();
        if (await btn.isVisible().catch(() => false)) {
          await btn.click().catch(() => {});
        }
        await page.waitForTimeout(340);
      }
      await page.waitForTimeout(150);
    });

    // 3. Sharp dialogue beat with expression swap (tail-trim 1.6s)
    console.log('Recording 03_dialogue...');
    const clip03 = await recordClip(browser, '03_dialogue', async (page) => {
      await page.evaluate(() => window.__DEV_JUMP__.launchRouteBeat('player_01', 4, 6));
      await page.waitForTimeout(1500);
      const nextBtn = page.locator('button:has-text("Next"), button:has-text("Continue")').first();
      if (await nextBtn.isVisible().catch(() => false)) {
        await nextBtn.click().catch(() => {});
      }
      await page.waitForTimeout(1100);
    });

    // 4. Match Prep add-on selection (Video Review / Cryo Bath) (tail-trim 1.7s)
    console.log('Recording 04_matchprep...');
    const clip04 = await recordClip(browser, '04_matchprep', async (page) => {
      await page.evaluate(() => window.__DEV_JUMP__.goMatchdayPrep(6, 'player_01'));
      await page.waitForTimeout(1400);
      const videoBtn = page.locator('button:has-text("VIDEO REVIEW"), button:has-text("Video Review")').first();
      if (await videoBtn.isVisible().catch(() => false)) {
        await videoBtn.click().catch(() => {});
      }
      await page.waitForTimeout(750);
      const cryoBtn = page.locator('button:has-text("CRYO BATH"), button:has-text("Cryo Bath")').first();
      if (await cryoBtn.isVisible().catch(() => false)) {
        await cryoBtn.click().catch(() => {});
      }
      await page.waitForTimeout(800);
    });

    // 5. Rival coach pre-match stare-down (Vittoria) (tail-trim 1.7s)
    console.log('Recording 05_boss...');
    const clip05 = await recordClip(browser, '05_boss', async (page) => {
      await page.evaluate(() => window.__DEV_JUMP__.launchBossEncounter(6, 2, 'player_01'));
      await page.waitForTimeout(1500);
      const nextBtn = page.locator('button:has-text("Next"), button:has-text("Continue")').first();
      if (await nextBtn.isVisible().catch(() => false)) {
        await nextBtn.click().catch(() => {});
      }
      await page.waitForTimeout(1150);
    });

    // 6. Live 5v5 passing triangles on 2D court (tail-trim 2.5s)
    console.log('Recording 06_pitch...');
    const clip06 = await recordClip(browser, '06_pitch', async (page) => {
      await page.evaluate(() => window.__DEV_JUMP__.goMatchdayPrep(2, 'player_01'));
      await page.waitForTimeout(1400);
      const kickoffBtn = page
        .locator('button:has-text("Kick Off"), button:has-text("KICK OFF"), button:has-text("Start Match")')
        .first();
      if (await kickoffBtn.isVisible().catch(() => false)) {
        await kickoffBtn.click().catch(() => {});
      }
      await page.waitForTimeout(3200);
    });

    // 7. Halftime formation switch (1-2-2 -> 1-1-2-1) (tail-trim 2.0s)
    console.log('Recording 07_halftime...');
    const clip07 = await recordClip(browser, '07_halftime', async (page) => {
      await page.evaluate(() => window.__DEV_JUMP__.goHalftime(6, 'player_01'));
      await page.waitForTimeout(1400);
      const formBtn = page.locator('button:has-text("1-1-2-1")').first();
      if (await formBtn.isVisible().catch(() => false)) {
        await formBtn.click().catch(() => {});
      }
      await page.waitForTimeout(800);
      const atkBtn = page.locator('button:has-text("Attacking")').first();
      if (await atkBtn.isVisible().catch(() => false)) {
        await atkBtn.click().catch(() => {});
      }
      await page.waitForTimeout(950);
    });

    // 8. 2nd half live match action / breakaway goal + portrait reaction (tail-trim 2.5s)
    console.log('Recording 08_goal...');
    const clip08 = await recordClip(browser, '08_goal', async (page) => {
      await page.evaluate(() => window.__DEV_JUMP__.goHalftime(2, 'player_01'));
      await page.waitForTimeout(1400);
      const start2hBtn = page
        .locator('button:has-text("2nd Half"), button:has-text("Second Half"), button:has-text("Resume"), button:has-text("Kick Off")')
        .first();
      if (await start2hBtn.isVisible().catch(() => false)) {
        await start2hBtn.click().catch(() => {});
      }
      await page.waitForTimeout(3800);
    });

    // 9. Finale & CTA (Coverwide.jpg + GIRLS CANT PLAY logo) (tail-trim 5.0s)
    console.log('Recording 09_finale...');
    const clip09 = await renderFinaleClip(browser);

    // Render crisp skewed text overlays matching TitleLogo.tsx
    const ovHook = await renderOverlayPng(
      browser,
      'ov_hook.png',
      bannerHtml('5 Girls. 12 Weeks.', '12 Weeks.')
    );
    const ovPrep = await renderOverlayPng(
      browser,
      'ov_prep.png',
      bannerHtml('Train. Bond. Adapt.', 'Adapt.')
    );
    const ovTactics = await renderOverlayPng(
      browser,
      'ov_tactics.png',
      bannerHtml('Real-Time 5v5 Futsal Tactics.', '5v5 Futsal')
    );

    await browser.close();
    browser = null;

    // Tail-trim the LAST `dur` seconds of each clip so Vite/Suspense boot time is never included!
    const segments = [
      { src: clip01, dur: 1.3, out: path.join(TMP_DIR, 'seg01.mp4') },
      { src: clip02, dur: 1.7, out: path.join(TMP_DIR, 'seg02.mp4') },
      { src: clip03, dur: 1.6, out: path.join(TMP_DIR, 'seg03.mp4') },
      { src: clip04, dur: 1.7, out: path.join(TMP_DIR, 'seg04.mp4') },
      { src: clip05, dur: 1.7, out: path.join(TMP_DIR, 'seg05.mp4') },
      { src: clip06, dur: 2.5, out: path.join(TMP_DIR, 'seg06.mp4') },
      { src: clip07, dur: 2.0, out: path.join(TMP_DIR, 'seg07.mp4') },
      { src: clip08, dur: 2.5, out: path.join(TMP_DIR, 'seg08.mp4') },
      { src: clip09, dur: 5.0, out: path.join(TMP_DIR, 'seg09.mp4') },
    ];

    console.log('Normalizing and tail-trimming segments with FFmpeg...');
    for (const seg of segments) {
      runFfmpeg([
        '-sseof',
        `-${seg.dur}`,
        '-i',
        seg.src,
        '-t',
        String(seg.dur),
        '-vf',
        'scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p',
        '-an',
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '18',
        seg.out,
      ]);
    }

    const concatList = path.join(TMP_DIR, 'concat.txt');
    fs.writeFileSync(
      concatList,
      segments.map((s) => `file '${s.out.replace(/\\/g, '/')}'`).join('\n'),
      'utf8'
    );
    const stitchedPath = path.join(TMP_DIR, 'stitched.mp4');
    runFfmpeg([
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      concatList,
      '-c',
      'copy',
      stitchedPath,
    ]);

    console.log('Compositing skewed text overlays and mixing OST into trailer.mp4...');
    runFfmpeg([
      '-i',
      stitchedPath,
      '-i',
      ovHook,
      '-i',
      ovPrep,
      '-i',
      ovTactics,
      '-i',
      OST_TRACK,
      '-filter_complex',
      [
        "[0:v][1:v]overlay=0:0:enable='between(t,0.1,2.95)'[v1]",
        "[v1][2:v]overlay=0:0:enable='between(t,3.05,7.95)'[v2]",
        "[v2][3:v]overlay=0:0:enable='between(t,8.05,14.95)'[v3]",
        '[v3]fade=t=out:st=19.4:d=0.6[vout]',
        '[4:a]atrim=0:20,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.35,afade=t=out:st=18.6:d=1.4[aout]',
      ].join(';'),
      '-map',
      '[vout]',
      '-map',
      '[aout]',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-r',
      '30',
      '-preset',
      'medium',
      '-crf',
      '19',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      '-t',
      '20',
      OUTPUT_MP4,
    ]);

    console.log(`Done! Trailer saved to ${OUTPUT_MP4}`);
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
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
