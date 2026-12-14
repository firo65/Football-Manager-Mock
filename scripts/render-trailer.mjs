import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SOFIA_VIDEO_DIR = path.join(ROOT_DIR, 'Sofia_Video');
const SEQ_DIR = path.join(ROOT_DIR, 'trailer-captures', 'render_seq');
const AUDIO_WAV = path.join(
  ROOT_DIR,
  'trailer-captures',
  'assets',
  'cant_catch_my_stride_with_stinger.wav'
);
const OUTPUT_MP4 = path.join(ROOT_DIR, 'trailer.mp4');

function detectSequencePattern(dir) {
  const files = fs
    .readdirSync(dir)
    .filter((f) => /\.(jpe?g|png)$/i.test(f))
    .sort();
  if (files.length === 0) {
    throw new Error(`No rendered sequence frames found in ${dir}`);
  }
  const first = files[0];
  const match = first.match(/^(.*?)(\d+)(\.(?:jpe?g|png))$/i);
  if (!match) {
    throw new Error(`Unexpected sequence frame filename: ${first}`);
  }
  const [, prefix, digits, ext] = match;
  return {
    pattern: path.join(dir, `${prefix}%0${digits.length}d${ext}`),
    count: files.length,
  };
}

function main() {
  if (!fs.existsSync(AUDIO_WAV)) {
    throw new Error(
      `Missing trailer audio WAV: ${AUDIO_WAV}. Run "npm run capture:clips" first.`
    );
  }

  fs.rmSync(SEQ_DIR, { recursive: true, force: true });
  fs.mkdirSync(SEQ_DIR, { recursive: true });

  try {
    console.log('Rendering 1080p 60fps JPEG sequence via Remotion...');
    const isWin = process.platform === 'win32';
    const remotionCmd = isWin ? 'npx.cmd' : 'npx';
    const remotionRes = spawnSync(
      remotionCmd,
      [
        'remotion',
        'render',
        'src/index.ts',
        'GirlsCantPlayTrailer',
        '../trailer-captures/render_seq',
        '--sequence',
        '--muted',
        '--image-format=jpeg',
        '--jpeg-quality=92',
        '--concurrency=4',
      ],
      {
        cwd: SOFIA_VIDEO_DIR,
        stdio: 'inherit',
        shell: isWin,
      }
    );
    if (remotionRes.status !== 0) {
      throw new Error(`Remotion sequence render failed with code ${remotionRes.status}`);
    }

    const { pattern, count } = detectSequencePattern(SEQ_DIR);
    console.log(`Muxing ${count} frames + OST audio into ${OUTPUT_MP4}...`);

    const ffmpegRes = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-framerate',
        '60',
        '-i',
        pattern,
        '-i',
        AUDIO_WAV,
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        '18',
        '-preset',
        'medium',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-movflags',
        '+faststart',
        '-shortest',
        OUTPUT_MP4,
      ],
      {
        cwd: ROOT_DIR,
        stdio: 'inherit',
      }
    );
    if (ffmpegRes.status !== 0) {
      throw new Error(`FFmpeg mux failed with code ${ffmpegRes.status}`);
    }

    console.log(`Done! Final trailer saved to ${OUTPUT_MP4}`);
  } finally {
    fs.rmSync(SEQ_DIR, { recursive: true, force: true });
  }
}

main();
