import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import { stories, sticker } from '../social/2026-12-10-laboratorium/copy.mjs';
import { sha256, archiveName } from '../social/2026-12-10-laboratorium/download.mjs';
import { packs } from '../social/library/catalog.mjs';

const root = new URL('../social/2026-12-10-laboratorium/site/', import.meta.url);
const read = file => readFile(new URL(file, root));
const edition = JSON.parse(await read('../exports.json'));
const html = (await read('index.html')).toString();

test('five full-height METAR posters keep their complete copy and a clear sticker zone', async () => {
  assert.equal(edition.copyHash, sha256(JSON.stringify(stories)));
  assert.equal(edition.images.length, 5);
  assert.deepEqual(edition.sticker, sticker);
  assert.equal(new Set(edition.images.map(i => i.sourceHash)).size, 5);
  assert.deepEqual((await readdir(new URL('stories/', root))).sort(), stories.map(s => s.id + '.png'));
  const { x, y, width, height } = sticker;
  assert.ok(width >= 640 && height >= 120 && y + height <= 1650);
  for (const [i, image] of edition.images.entries()) {
    const story = stories[i];
    assert.equal(image.id, story.id);
    assert.equal(image.title.join(' '), story.title);
    assert.equal(image.body.join(' '), story.text);
    const png = await read(image.file);
    assert.equal(sha256(png), image.sha256);
    const full = await sharp(png).metadata();
    assert.deepEqual([full.format, full.width, full.height, full.channels], ['png', 1080, 1920, 3]);
    const gap = await sharp(png).extract({ left: x, top: y, width, height }).raw().toBuffer();
    assert.ok(gap.every((v, n) => v === gap[n % 3]), 'Sticker overlaps content on ' + story.id);
    const webp = await read(image.preview);
    assert.equal(sha256(webp), image.previewHash);
    const preview = await sharp(webp).metadata();
    assert.deepEqual([preview.format, preview.width, preview.height], ['webp', 540, 960]);
    assert.ok(html.includes('src="' + image.preview + '"'));
    assert.ok(html.includes('href="' + image.file + '" download'));
  }
});

test('each web sticker is paired with its own exercise, without a store announcement', async () => {
  const guide = (await read('TEKSTY-I-LINKI.txt')).toString();
  const targets = ['', '/metar', '/metar', '/metar', '/metar/dzis'];
  assert.equal(stories.length, targets.length);
  assert.equal(stories[2].title, '24012G26KT');
  assert.match(guide, /https:\/\/aviationweather\.gov\/help\/data\//);
  assert.doesNotMatch(html + guide, /App Store|apps\.apple\.com|TestFlight|file:\/\/|\/Volumes\/|\.local\/|githubusercontent\.com/i);
  const articles = html.split('<article ').slice(1);
  assert.equal(articles.length, 5);
  for (const [index, story] of stories.entries()) {
    assert.equal(story.url, 'https://chmurnik.cloud/#/laboratorium' + targets[index]);
    const card = articles[index].split('</article>')[0];
    assert.ok(card.includes('href="' + story.url + '"'));
    assert.ok(card.includes(story.alt));
    for (const s of [story.title, story.text, story.label, story.url]) {
      assert.ok(card.includes(s) && guide.includes(s), story.id);
    }
  }
});

test('the mobile ZIP contains only the five ordered, byte-identical originals', () => {
  const path = fileURLToPath(new URL(archiveName, root));
  const names = execFileSync('unzip', ['-Z1', path], { encoding: 'utf8' }).trim().split('\n');
  assert.deepEqual(names, stories.map(s => s.id + '.png'));
  for (const [i, name] of names.entries()) {
    const data = execFileSync('unzip', ['-p', path, name], { maxBuffer: 8 * 1024 * 1024 });
    assert.equal(sha256(data), edition.images[i].sha256);
  }
});

test('the dated pack is discoverable in the permanent library and staged separately on Pages', async () => {
  const pack = packs.find(p => p.id === 'stacja-metar');
  assert.equal(pack.date, '2026-12-10');
  assert.equal(pack.preview, edition.images[0].preview);
  assert.equal(pack.base, '../premiera/stacja-metar/');
  assert.deepEqual(pack.downloads.map(([, file]) => file), [archiveName, 'TEKSTY-I-LINKI.txt']);
  const library = (await read('../../library/site/index.html')).toString();
  for (const [, file] of pack.downloads) {
    assert.ok(html.includes('href="' + file + '"'));
    assert.ok(library.includes('href="' + pack.base + file + '"'));
  }
  assert.ok(html.includes('href="../../assetySM/"'));
  const workflow = (await read('../../../.github/workflows/deploy-pages.yml')).toString();
  assert.ok(workflow.includes('run: node social/' + pack.source + '/build.mjs'));
  assert.ok(workflow.includes('cp -R social/' + pack.source + '/site dist/' + pack.base.slice(3, -1)));
});
