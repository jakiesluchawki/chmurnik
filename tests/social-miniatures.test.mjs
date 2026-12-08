import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { packs } from '../social/library/catalog.mjs';
import { motifs, editions, bundles, release } from '../social/2026-12-08-miniatury/collection.mjs';

const root = new URL('../social/2026-12-08-miniatury/site/', import.meta.url);
const { wallpapers, archives } = JSON.parse(await readFile(new URL('manifest.json', root)));
const html = await readFile(new URL('index.html', root), 'utf8');

test('miniatures 31–42 have two compositions, originals and explicitly enlarged downloads', async () => {
  assert.deepEqual(motifs.map(([id]) => Number(id.split('-')[0])), Array.from({ length: 12 }, (_, i) => 31 + i));
  assert.equal(wallpapers.length, 24);
  assert.match(html, /4K to powiększenie oryginału/);
  const hashes = new Set();
  for (const [id, title, alt] of motifs) {
    assert.ok(html.includes(title) && html.includes(alt));
    for (const [orientation, , w, h, width, height] of editions) {
      const row = wallpapers.find(wall => wall.id === id && wall.orientation === orientation);
      for (const [asset, x, y] of [[row.original, w, h], [row.enlarged, width, height]]) {
        assert.deepEqual([asset.width, asset.height], [x, y]);
        assert.equal(asset.file, [id, orientation, x + 'x' + y].join('-') + '.png');
        assert.equal(asset.url, release + asset.file);
        assert.ok(html.includes('href="' + asset.url + '"'));
        hashes.add(asset.sha256);
      }
      const { preview } = row;
      const bytes = await readFile(new URL(preview.file, root));
      const info = await sharp(bytes).metadata();
      assert.equal(createHash('sha256').update(bytes).digest('hex'), preview.sha256);
      assert.deepEqual([info.width, info.height, info.format], [preview.width, preview.height, 'webp']);
      assert.ok(Math.abs(info.width / info.height - w / h) < 0.003);
      assert.ok(html.includes('src="' + preview.file + '"'));
      hashes.add(preview.sha256);
    }
  }
  assert.equal(hashes.size, 72);
});

test('the wallpaper downloads match the dated catalogue, still ordered newest first', async () => {
  const pack = packs.find(p => p.id === 'miniatury');
  assert.equal(pack.date, '2026-12-08');
  assert.deepEqual(packs.filter(p => !p.archived).map(p => p.date), packs.filter(p => !p.archived).map(p => p.date).sort().reverse());
  assert.equal(archives.length, 4);
  for (const { file, kind, orientation } of bundles) {
    const archive = archives.find(a => a.file === file);
    const expected = wallpapers.filter(w => !orientation || w.orientation === orientation).map(w => w[kind].file);
    assert.deepEqual(archive.entries, expected);
    assert.equal(expected.length, orientation ? 12 : 24);
    assert.equal(archive.url, release + file);
    assert.ok(html.includes('href="' + archive.url + '"'));
    assert.ok(pack.downloads.some(([, url]) => url === archive.url));
  }
  const workflow = await readFile(new URL('../.github/workflows/deploy-pages.yml', import.meta.url), 'utf8');
  assert.ok(workflow.includes('cp -R social/' + pack.source + '/site dist/' + pack.base.slice(3, -1)));
  assert.match(html, /href="\.\.\/\.\.\/assetySM\/"/);
  assert.doesNotMatch(html, /\.local\/|file:\/\/|\/Volumes\/|githubusercontent\.com/);
});
