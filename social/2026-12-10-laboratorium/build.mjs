import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sources, sticker, stories, title } from './copy.mjs';
import { makeDownload, sha256 } from './download.mjs';

const site = fileURLToPath(new URL('site/', import.meta.url));
const edition = JSON.parse(await readFile(new URL('exports.json', import.meta.url)));
assert.equal(edition.copyHash, sha256(JSON.stringify(stories)), 'Re-export after copy changes.');
assert.deepEqual(edition.sticker, sticker);
assert.equal(edition.images.length, stories.length);
for (const [i, image] of edition.images.entries()) {
  const story = stories[i];
  assert.equal(image.id, story.id);
  assert.equal(image.title.join(' '), story.title);
  assert.equal(image.body.join(' '), story.text);
  assert.equal(image.file, 'stories/' + story.id + '.png');
  assert.equal(image.preview, 'previews/' + story.id + '.webp');
  assert.equal(sha256(await readFile(join(site, image.file))), image.sha256);
  assert.equal(sha256(await readFile(join(site, image.preview))), image.previewHash);
}

const zip = await makeDownload(site, edition.images);
const guide = [
  'CHMURNIK · ' + title + ' · 10 grudnia 2026',
  'Instagram Stories · 5 PNG · 1080 × 1920',
  '',
  'Dodaj obrazy do relacji w kolejności 01–05. Nie przycinaj ich.',
  'W wolnym miejscu pod tekstem, nad trasą samolotu, dodaj naklejkę „Link”.',
  'Wklej adres i ustaw podany niżej tekst naklejki. Adres na obrazie nie jest klikalny.',
  'Jeśli dodajesz tylko jeden link, wybierz „Depesze dnia” na planszy 05.',
  '',
  ...stories.flatMap(({ id, title, text, label, url }) => [
    id + '.png', title, text, 'Tekst naklejki: ' + label, url, '',
  ]),
  'Źródła i przykłady',
  ...sources.map(([label, url]) => label + ': ' + url),
  '',
];
await writeFile(join(site, 'TEKSTY-I-LINKI.txt'), guide.join('\n'));

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
const downloadIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>';
const copyIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="7" width="13" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/></svg>';
function card(story, index) {
  const { file, preview } = edition.images[index];
  const [number] = story.id.split('-');
  const label = escape(story.label);
  const url = escape(story.url);
  return `
    <article id="plansza-${number}" aria-labelledby="n-${number}">
      <h2 id="n-${number}" class="sr">${number}. ${escape(story.title)}</h2>
      <a class="preview" href="${file}" aria-label="Otwórz PNG ${number}. ${escape(story.alt)}">
        <img src="${preview}" width="540" height="960" alt="${escape(story.alt)}">
      </a>
      <div class="sticker"><span>${number}</span><strong>${label}</strong></div>
      <div class="actions">
        <a class="pill filled" href="${file}" download aria-label="Pobierz PNG ${number}">${downloadIcon}Pobierz PNG</a>
        <button class="pill copy" hidden aria-label="Kopiuj link: ${label}">${copyIcon}Kopiuj link</button>
      </div>
      <details>
        <summary>Tekst i adres<span class="sr"> planszy ${number}</span></summary>
        <p><b>${escape(story.title)}</b> ${escape(story.text)}</p>
        <p>Tekst naklejki: <b>${label}</b></p>
        <a class="url" href="${url}">${url}</a>
      </details>
      <span class="result" role="status"></span>
    </article>`;
}
const mb = (zip.bytes / 1e6).toFixed(1).replace('.', ',');
const html = `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="theme-color" content="#f8e2ea">
  <title>${escape(title)} · 5 Stories · CHMURNIK</title>
  <link rel="stylesheet" href="style.css">
  <script defer src="gallery.js"></script>
</head>
<body>
  <header>
    <img src="../../assetySM/assets/wordmark.png" width="2100" height="360" alt="CHMURNIK">
    <a href="../../assetySM/"><span aria-hidden="true">←</span> Wszystkie pakiety</a>
  </header>
  <main>
    <div class="intro">
      <div>
        <p class="eyebrow">Instagram Stories <span>·</span> <time datetime="2026-12-10">10 grudnia 2026</time></p>
        <h1>${escape(title)}</h1>
      </div>
      <div class="downloads">
        <a class="pill filled" download href="${zip.file}">${downloadIcon}Pobierz 5 PNG · ZIP ${mb} MB</a>
        <button class="pill" hidden id="prepare">Przygotuj 5 zdjęć</button>
        <a class="guide" href="TEKSTY-I-LINKI.txt" download>Teksty i linki</a>
        <span id="share-status" role="status"></span>
      </div>
    </div>
    <p class="note">Dotknij planszy, żeby otworzyć pełny obraz. W relacji dodaj naklejkę <b>Link</b> pod tekstem, nad trasą samolotu. Jeśli wybierasz tylko jeden link, użyj <a href="#plansza-05">05 · Depesze dnia</a>.</p>
    <section aria-label="Kolejność publikacji">${stories.map(card).join('\n')}
    </section>
  </main>
  <footer>
    <span>5 plansz · 1080 × 1920 px</span>
    <a href="${escape(stories[0].url)}">chmurnik.cloud ↗</a>
  </footer>
</body>
</html>
`;
await writeFile(join(site, 'index.html'), html);
console.log('Verified five Stories and built ' + zip.file, zip.bytes, zip.sha256);
