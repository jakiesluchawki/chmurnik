import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { writeDownloadZip } from '../2026-09-04-astra/zip-downloads.mjs';
import { motifs, editions, bundles, release } from './collection.mjs';

// The gallery is static. Its full-sized files live in a separate GitHub Release.
const work = fileURLToPath(new URL('../../build/niebo-grudzien/', import.meta.url));
const downloads = path.join(work, 'downloads');
const site = fileURLToPath(new URL('./site/', import.meta.url));
await mkdir(downloads, { recursive: true });
await mkdir(path.join(site, 'previews'), { recursive: true });
sharp.concurrency(2);

async function record(file, dir = downloads) {
  const hasher = createHash('sha256');
  let bytes = 0;
  for await (const chunk of createReadStream(path.join(dir, file))) {
    hasher.update(chunk);
    bytes += chunk.length;
  }
  return { file, bytes, sha256: hasher.digest('hex'), ...(dir === downloads ? { url: release + file } : {}) };
}

async function png(input, id, width, height) {
  const file = id + '-' + width + 'x' + height + '.png';
  const info = await input.png({ compressionLevel: 8 }).toFile(path.join(downloads, file));
  assert.deepEqual([info.width, info.height], [width, height]);
  return { ...await record(file), width, height };
}

const wallpapers = [];
for (const [id] of motifs) {
  for (const [orientation, , w, h, width, height] of editions) {
    const slug = id + '-' + orientation;
    const source = path.join(work, 'art', slug + '.png');
    const meta = await sharp(source).metadata();
    assert.deepEqual([meta.width, meta.height, meta.format, meta.space, meta.hasAlpha], [w, h, 'png', 'srgb', false], slug);
    const original = await png(sharp(source), slug, w, h);
    const originalPath = path.join(downloads, original.file);
    assert.ok((await sharp(originalPath).raw().toBuffer()).equals(await sharp(source).raw().toBuffer()), slug);
    const enlarged = await png(sharp(originalPath).resize(width, height, { fit: 'cover', position: 'centre', kernel: 'lanczos3' }),
      slug, width, height);
    const file = 'previews/' + slug + '.webp';
    const info = await sharp(originalPath).resize({ width: 1280, height: 1280, fit: 'inside' })
      .webp({ quality: 90 }).toFile(path.join(site, file));
    const preview = { ...await record(file, site), width: info.width, height: info.height };
    wallpapers.push({ id, orientation, original, enlarged, preview });
  }
  console.log(id, 'pixels verified');
}

const archives = [];
for (const { file, kind, orientation } of bundles) {
  const entries = wallpapers.filter(w => !orientation || w.orientation === orientation).map(w => w[kind].file);
  await writeDownloadZip(downloads, path.join(downloads, file), entries);
  archives.push({ ...await record(file), entries });
}
const assets = [...wallpapers.flatMap(w => [w.original, w.enlarged]), ...archives];
await writeFile(path.join(downloads, 'SHA256SUMS.txt'), assets.map(a => a.sha256 + '  ' + a.file + '\n').join(''));
await writeFile(path.join(site, 'manifest.json'), JSON.stringify({
  motifs: motifs.length, exporter: 'Sharp Lanczos3 (4K upscales only)', wallpapers, archives,
}, null, 2) + '\n');
console.log(wallpapers.length, 'original PNGs + matching 4K enlargements;', archives.length, 'verified inventories');
