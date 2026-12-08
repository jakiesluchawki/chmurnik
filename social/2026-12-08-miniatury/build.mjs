import { readFile, writeFile } from 'node:fs/promises';
import { motifs, editions, bundles } from './collection.mjs';

const site = new URL('./site/', import.meta.url);
const { wallpapers, archives } = JSON.parse(await readFile(new URL('manifest.json', site)));
const size = a => (a.bytes / 1e6).toFixed(a.bytes < 5e6 ? 1 : 0).replace('.', ',') + ' MB';
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" width="21" height="21" aria-hidden="true"><path d="${d}"/></svg>`;
const arrow = icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4');
const back = icon('M20 12H4m7-7-7 7 7 7');
const next = icon('M4 12h16m-7-7 7 7-7 7');
const zoom = icon('M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6');
const phone = icon('M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 19h2');
const computer = icon('M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M12 17v4M8 21h8');

function version([id, title, alt], [format, label], index) {
  const { preview, original, enlarged } = wallpapers.find(w => w.id === id && w.orientation === format);
  const links = [[original, 'Oryginał'], [enlarged, '4K']].map(([asset, text]) =>
    `<a href="${asset.url}" download aria-label="${title}, ${label}: pobierz ${text}, ${asset.width} × ${asset.height}, ${size(asset)}" title="PNG · ${asset.width} × ${asset.height} · ${size(asset)}">${arrow}${text}</a>`
  ).join('');
  return `<div class="${format}">
    <a class="art" href="${preview.file}" aria-label="Powiększ: ${title}. ${alt}">
      <img src="${preview.file}" alt="${alt}" width="${preview.width}" height="${preview.height}" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async">
      <span>${zoom}</span>
    </a>
    <div class="files">${links}</div>
  </div>`;
}

function card(motif, index) {
  return `<article id="motyw-${motif[0].slice(0, 2)}">
    <h2><span>${motif[0].slice(0, 2)}</span> ${motif[1]}</h2>
    ${editions.map(e => version(motif, e, index)).join('\n')}
  </article>`;
}

function archive({ file, title }) {
  const data = archives.find(a => a.file === file);
  return `<a href="${data.url}" download><strong>${title}</strong><small>${data.entries.length} PNG · ZIP · ${size(data)}</small>${arrow}</a>`;
}

await writeFile(new URL('index.html', site), `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Pogoda w miniaturze · Tapety 31–42 · CHMURNIK</title>
  <meta name="description" content="12 nowych tapet CHMURNIKA. Osobne kadry na telefon i komputer, oryginały oraz powiększenia 4K.">
  <meta name="theme-color" content="#fce8e7">
  <link rel="stylesheet" href="gallery.css">
  <script defer src="gallery.js"></script>
</head>
<body id="top">
  <header>
    <a href="../../"><img src="../../assetySM/assets/wordmark.png" alt="CHMURNIK"></a>
    <a href="../../assetySM/">${back} Wszystkie materiały</a>
  </header>
  <main>
    <section class="intro">
      <div>
        <p class="label">Tapety · 31–42</p>
        <h1>Pogoda w miniaturze</h1>
      </div>
      <a class="pack" href="#paczki">${arrow} Pobierz zestaw</a>
    </section>
    <div class="controls">
      <fieldset>
        <legend class="sr">Wybierz format tapet</legend>
        <label><input type="radio" name="format" value="phone">${phone} Telefon</label>
        <label><input type="radio" name="format" value="desktop" checked>${computer} Komputer</label>
      </fieldset>
      <p>12 motywów · PNG <span class="phone">941 × 1672</span><span class="desktop">1672 × 941</span><br>4K to powiększenie oryginału.</p>
    </div>
    <section class="gallery" aria-label="Miniatury">${motifs.map(card).join('\n')}</section>
    <section id="paczki">
      <h2>Cała kolekcja</h2>
      <p>Każdy z 12 motywów ma dwa osobne kadry. Oryginały zachowują rozmiar z generatora. Wersje 4K powiększyliśmy do 2160 × 3840 na telefon i 3840 × 2160 na komputer.</p>
      <div class="archives">${bundles.map(archive).join('\n')}</div>
    </section>
  </main>
  <footer>
    <span>Poprzednie tapety</span>
    <a href="../astra/#tapety">01–10 ${next}</a>
    <a href="../niebo/#tapety">11–30 ${next}</a>
    <a href="#top">Wróć na górę</a>
  </footer>
  <dialog aria-labelledby="heading">
    <div class="bar"><h2 id="heading" aria-live="polite"></h2>
      <button autofocus aria-label="Zamknij podgląd" id="close">${icon('M5 5l14 14m0-14L5 19')}</button>
    </div>
    <img id="image" src="${wallpapers[0].preview.file}" alt="">
    <div class="bar">
      <button aria-label="Poprzednia tapeta" id="prev">${back}</button>
      <div class="files"></div>
      <button aria-label="Następna tapeta" id="next">${next}</button>
    </div>
  </dialog>
</body>
</html>
`);
