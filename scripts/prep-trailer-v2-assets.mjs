import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'Sofia_Video', 'public', 'trailer');
const MUGSHOTS_DIR = path.join(OUT_DIR, 'mugshots');
const CHIBIS_DIR = path.join(OUT_DIR, 'chibis');
const SPRITES_DIR = path.join(OUT_DIR, 'sprites');
const SCENES_DIR = path.join(OUT_DIR, 'scenes');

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

function copyChecked(relSrc, destPath) {
  const srcPath = path.join(ROOT_DIR, relSrc);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source asset: ${srcPath}`);
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(srcPath, destPath);
}

function convertToPng(relSrc, destPath) {
  const srcPath = path.join(ROOT_DIR, relSrc);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source asset: ${srcPath}`);
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  runFfmpeg(['-i', srcPath, destPath]);
}

function main() {
  fs.mkdirSync(MUGSHOTS_DIR, { recursive: true });
  fs.mkdirSync(CHIBIS_DIR, { recursive: true });
  fs.mkdirSync(SPRITES_DIR, { recursive: true });
  fs.mkdirSync(SCENES_DIR, { recursive: true });

  const ostPath = path.join(ROOT_DIR, 'public/audio/ost/mara_strobos.m4a');
  if (!fs.existsSync(ostPath)) {
    throw new Error(`Missing OST: ${ostPath}`);
  }

  const outWav = path.join(OUT_DIR, 'mara_strobos_cut.wav');
  console.log('Cutting Option A WAV from mara_strobos.m4a...');
  runFfmpeg([
    '-i',
    ostPath,
    '-filter_complex',
    '[0:a]atrim=start=90.911:end=111.495,asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=s16:channel_layouts=stereo[s1];' +
      '[0:a]atrim=start=127.929:end=136.350,asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=s16:channel_layouts=stereo[s2];' +
      '[s1][s2]acrossfade=d=0.018:c1=tri:c2=tri,afade=t=in:st=0:d=0.06[out]',
    '-map',
    '[out]',
    '-acodec',
    'pcm_s16le',
    '-ar',
    '48000',
    '-ac',
    '2',
    outWav,
  ]);

  const probe = spawnSync(
    'ffprobe',
    ['-v', 'quiet', '-show_entries', 'format=duration', '-of', 'csv=p=0', outWav],
    { cwd: ROOT_DIR, encoding: 'utf8' }
  );
  console.log(`  -> mara_strobos_cut.wav duration: ${Number(probe.stdout.trim()).toFixed(3)}s`);

  console.log('Staging mugshots...');
  copyChecked('src/characters/Nastya/nastyamugshothd.png', path.join(MUGSHOTS_DIR, '1_nastya.png'));
  copyChecked('src/characters/sofia/sofiamugshothd.png', path.join(MUGSHOTS_DIR, '4_sofia.png'));
  convertToPng('src/characters/Mara/maramugshothd.webp', path.join(MUGSHOTS_DIR, '5_mara.png'));
  copyChecked('src/characters/giovanna/giovannamugshot.png', path.join(MUGSHOTS_DIR, '9_giovanna.png'));
  copyChecked('src/characters/nara/naramugshothd.png', path.join(MUGSHOTS_DIR, '10_nara.png'));

  console.log('Converting chibis to PNG...');
  convertToPng('src/characters/Nastya/nastya_chibi.webp', path.join(CHIBIS_DIR, '1_nastya.png'));
  convertToPng('src/characters/sofia/sofia_chibi.webp', path.join(CHIBIS_DIR, '4_sofia.png'));
  convertToPng('src/characters/Mara/mara_chibi.webp', path.join(CHIBIS_DIR, '5_mara.png'));
  convertToPng('src/characters/giovanna/giovanna_chibi.webp', path.join(CHIBIS_DIR, '9_giovanna.png'));
  convertToPng('src/characters/nara/nara_chibi.webp', path.join(CHIBIS_DIR, '10_nara.png'));
  convertToPng('src/characters/Mobs/GretaMobEmoji.webp', path.join(CHIBIS_DIR, 'rival_kronstadt.png'));

  console.log('Staging boss & squad expression sprites...');
  copyChecked('src/characters/Bosses/Chloe.png', path.join(SPRITES_DIR, 'boss_chloe.png'));
  copyChecked('src/characters/Bosses/Greta.png', path.join(SPRITES_DIR, 'boss_greta.png'));
  copyChecked('src/characters/giovanna/giovanafiredup_transparent.png', path.join(SPRITES_DIR, 'gio_firedup.png'));
  copyChecked('src/characters/giovanna/giovannahappyhd.png', path.join(SPRITES_DIR, 'gio_happy.png'));
  copyChecked('src/characters/nara/naraangry_transparent.png', path.join(SPRITES_DIR, 'nara_angry.png'));
  copyChecked('src/characters/nara/narahappy_transparent.png', path.join(SPRITES_DIR, 'nara_happy.png'));
  copyChecked('src/characters/Mara/marahappy_transparent.png', path.join(SPRITES_DIR, 'mara_happy.png'));
  copyChecked('src/characters/sofia/sofiahappynobg.png', path.join(SPRITES_DIR, 'sofia_happy.png'));
  copyChecked('src/characters/Nastya/nastyahappy.png', path.join(SPRITES_DIR, 'nastya_happy.png'));

  console.log('Staging scene backgrounds & logo...');
  copyChecked('src/assets/scenes/scene_locker_room.jpg', path.join(SCENES_DIR, 'scene_locker_room.jpg'));
  copyChecked('src/assets/scenes/scene_arena_tunnel.jpg', path.join(SCENES_DIR, 'scene_arena_tunnel.jpg'));
  copyChecked('src/assets/scenes/scene_gym_court.jpg', path.join(SCENES_DIR, 'scene_gym_court.jpg'));
  copyChecked('src/assets/scenes/Coverwide.jpg', path.join(SCENES_DIR, 'Coverwide.jpg'));
  copyChecked('girls_cant_play_logo.png', path.join(SCENES_DIR, 'girls_cant_play_logo.png'));

  console.log('Done! All v2 trailer assets staged in Sofia_Video/public/trailer/');
}

main();
