// Converts raw case-study images in /source into web-sized WebP files in /public.
// Run with: node scripts/optimize-images.mjs
import sharp from 'sharp';
import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const RAW = path.join(root, 'source/work-raw');
const OUT = path.join(root, 'public/work');
const MAX_W = 2000;

async function convert(input, output, { width = MAX_W, extract, quality = 82 } = {}) {
  await mkdir(path.dirname(output), { recursive: true });
  let img = sharp(input, { limitInputPixels: false });
  if (extract) img = img.extract(extract);
  const meta = await img.metadata();
  await img
    .resize({ width: Math.min(width, extract?.width ?? meta.width), withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toFile(output);
}

// 1. Every raw image → resized WebP with the same name.
for (const dir of await readdir(RAW)) {
  for (const file of await readdir(path.join(RAW, dir))) {
    if (!/\.(png|webp|jpe?g)$/i.test(file)) continue;
    const name = file.replace(/\.(png|webp|jpe?g)$/i, '.webp');
    const width = dir === 'musee' && file.startsWith('s-') ? 650 : MAX_W;
    await convert(path.join(RAW, dir, file), path.join(OUT, dir, name), { width });
  }
}

// 2. Clean UI panels cropped from composites, used in the live thumbnails.
const crops = [
  ['hrblock/feature-1.webp', 'hrblock/ui-locator.webp', { left: 251, top: 422, width: 4648, height: 3694 }],
  ['hrblock/feature-1.webp', 'hrblock/ui-office.webp', { left: 5020, top: 422, width: 4638, height: 3694 }],
  ['hrblock/feature-2.webp', 'hrblock/ui-calculator.webp', { left: 756, top: 272, width: 2804, height: 1715 }],
  ['longmont/hifi-2.png', 'longmont/ui-hero.webp', { left: 8, top: 41, width: 973, height: 638 }],
  ['longmont/hifi-2.png', 'longmont/ui-resources.webp', { left: 12, top: 735, width: 969, height: 476 }],
  ['longmont/hifi-2.png', 'longmont/ui-assist.webp', { left: 1039, top: 890, width: 1027, height: 323 }],
];
for (const [src, dest, extract] of crops) {
  await convert(path.join(RAW, src), path.join(OUT, dest), { width: 1400, extract });
}

// 3. About images.
await convert(path.join(root, 'source/about-raw/portrait.jpeg'), path.join(root, 'public/about/portrait.webp'), { width: 1200 });
await convert(path.join(root, 'source/about-raw/avatar.png'), path.join(root, 'public/about/aurora.webp'), { width: 1600, quality: 70 });
await sharp(path.join(root, 'source/favicon-src.png')).resize(64).png().toFile(path.join(root, 'public/favicon.png'));
await sharp(path.join(root, 'source/favicon-src.png')).resize(180).png().toFile(path.join(root, 'public/apple-touch-icon.png'));

console.log('done');
