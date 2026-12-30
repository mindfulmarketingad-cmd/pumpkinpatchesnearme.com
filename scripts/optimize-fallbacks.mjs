/**
 * Build responsive AVIF/WebP/JPEG variants of the seasonal fallback photos.
 * Heroes use these through <picture>; the original JPEG stays as the
 * last-resort src so a browser without modern formats still gets a photo.
 *
 *   node scripts/optimize-fallbacks.mjs
 */
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'src/assets/img/fallbacks');

function probeWidth(file) {
  const result = spawnSync(
    'ffprobe',
    ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width', '-of', 'csv=p=0', file],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) throw new Error(`ffprobe failed for ${file}: ${result.stderr}`);
  return Number(result.stdout.trim());
}

function run(args) {
  const result = spawnSync('ffmpeg', ['-y', ...args], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`ffmpeg ${args.join(' ')} failed:\n${result.stderr}`);
  }
}

function targetsFor(width) {
  const widths = new Set();
  if (width > 480) widths.add(480);
  if (width > 800) widths.add(800);
  widths.add(Math.min(width, 1080));
  return [...widths].sort((a, b) => a - b);
}

const ORIGINALS = new Set([
  'pumpkin-patch-field.jpg',
  'patch-01.jpg',
  'patch-02.jpg',
  'patch-03.jpg',
  'patch-04.jpg',
  'patch-05.jpg',
  'patch-06.jpg',
  'pumpkins-crate.jpg',
  'petting-zoo.jpg',
]);
const files = readdirSync(DIR).filter((name) => ORIGINALS.has(name));
for (const name of files) {
  const input = join(DIR, name);
  const stem = basename(name, '.jpg');
  const width = probeWidth(input);
  for (const target of targetsFor(width)) {
    const scale = target < width ? `scale=${target}:-2` : null;
    const vf = scale ? ['-vf', scale] : [];
    const jpgOut = join(DIR, `${stem}-${target}.jpg`);
    const webpOut = join(DIR, `${stem}-${target}.webp`);
    const avifOut = join(DIR, `${stem}-${target}.avif`);
    run([...['-i', input], ...vf, '-q:v', '6', jpgOut]);
    run([...['-i', input], ...vf, '-c:v', 'libwebp', '-quality', '68', webpOut]);
    run([...['-i', input], ...vf, '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '38', '-cpu-used', '6', avifOut]);
    console.log(`${stem} ${target}w  jpg=${existsSync(jpgOut)} webp=${existsSync(webpOut)} avif=${existsSync(avifOut)}`);
  }
  const cardWidth = Math.min(width, 480);
  const cardScale = cardWidth < width ? ['-vf', `scale=${cardWidth}:-2`] : [];
  run(['-i', input, ...cardScale, '-c:v', 'libwebp', '-quality', '68', join(DIR, `${stem}.webp`)]);
}
