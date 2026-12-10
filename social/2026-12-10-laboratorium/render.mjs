// Offline typesetting only. CI checks the final PNGs without installing design tools.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AirplaneTilt } from '@phosphor-icons/react';
import { copyStatus, stories, sticker } from './copy.mjs';
import { sha256 } from './download.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '../..');
const art = resolve(process.argv[2] || resolve(here, 'art'));
const site = resolve(here, 'site');
const qa = resolve(root, 'build/stories-metar');
const tools = createRequire(resolve(process.env.SOCIAL_TOOLS || root + '/.local/social-export-tools', 'package.json'));
const fontkit = tools('fontkit');
const { Resvg } = tools('@resvg/resvg-js');
const fonts = ['Romie-Regular', 'Roobert-Regular', 'Roobert-Bold'].map(name =>
  fontkit.openSync(resolve(root, 'public/fonts', name + '.otf')));
const logo = await readFile(resolve(root, 'public/brand/chmurnik-wordmark.png'));
const { width, height } = await sharp(logo).metadata();
assert.equal(copyStatus, 'owner-approved-direction-with-delegated-polish');
assert.equal(stories.length, 5);
for (const dir of [site + '/stories', site + '/previews', qa]) await mkdir(dir, { recursive: true });

// Deliberately break by phrase, never place a short Polish preposition at line end.
const layouts = [
  { paper: '#f9e1eb', ink: '#30391e', accent: '#6f327d', top: 507, bottom: 1172, focus: .33,
    title: [4], size: 96, body: [5,7,5,5], bodySize: 46, highlights: ['chmurnik.cloud'] },
  { paper: '#30244d', ink: '#fff2df', accent: '#ffcb9d', top: 535, bottom: 1220, focus: .55,
    title: [3], size: 103, body: [6,8,5], bodySize: 46, highlights: ['METAR'] },
  { paper: '#ffebd4', ink: '#3e242c', accent: '#a63121', top: 458, bottom: 1210, focus: .5,
    title: [], size: 146, body: [6,7,9], bodySize: 47, highlights: ['240°','12 węzłów','G','26 węzłów'] },
  { paper: '#113c40', ink: '#fff4db', accent: '#ffd084', top: 520, bottom: 1175, focus: .63,
    title: [2], size: 98, body: [6,4,5,5], bodySize: 45, highlights: ['Stację METAR', 'naszywkę'] },
  { paper: '#f9e1eb', ink: '#30391e', accent: '#6f327d', top: 417, bottom: 1169, focus: .5,
    title: [], size: 98, body: [5,4,5,7], bodySize: 44, highlights: ['chmurnik.cloud', '„Depeszach dnia”'] },
];
function wrap(text, lengths) {
  const words = text.split(' ');
  const lines = lengths.map(n => words.splice(0, n).join(' '));
  lines.push(words.join(' '));
  assert.equal(lines.join(' '), text);
  for (const line of lines) assert.ok(!/\s[aiouwz]$/i.test(line), line);
  return lines;
}
function typeset(text, x, baseline, font, size, color) {
  const face = fonts[font];
  const run = face.layout(text);
  const k = size / face.unitsPerEm;
  let svg = '';
  for (const [i, glyph] of run.glyphs.entries()) {
    assert(glyph.id !== 0, 'Missing glyph in ' + text);
    const p = run.positions[i];
    const d = glyph.path.toSVG();
    if (d) svg += '<path fill="' + color + '" d="' + d + '" transform="translate(' + (x + p.xOffset*k) + ',' +
      (baseline - p.yOffset*k) + ') scale(' + k + ',' + -k + ')"/>';
    x += p.xAdvance*k;
  }
  assert(x <= 1014, text + ' extends to ' + x);
  assert(baseline + size*.28 < sticker.y - 8);
  return { svg, end: x };
}

const exports = [];
for (const [index, story] of stories.entries()) {
  const p = layouts[index], { ink, accent } = p;
  const title = wrap(story.title, p.title);
  const body = wrap(story.text, p.body);
  const source = await readFile(resolve(art, story.id + '.png'));
  const iw = 940, ih = p.bottom - p.top;
  const scaled = await sharp(source).resize(iw).png().toBuffer({ resolveWithObject: true });
  assert(scaled.info.height >= ih);
  const picture = await sharp(scaled.data).extract({ left: 0, top: Math.round((scaled.info.height - ih)*p.focus),
    width: iw, height: ih }).png().toBuffer();
  const mark = await sharp({create:{width, height, channels:4, background:ink}})
    .composite([{input:logo, blend:'dest-in'}]).png().toBuffer();
  const markImage = await sharp(mark).resize(288).png().toBuffer();
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">',
    '<defs><clipPath id="window"><rect x="70" y="' + p.top + '" width="940" height="' + ih + '" rx="24"/></clipPath></defs>',
    '<rect width="1080" height="1920" fill="' + p.paper + '"/>',
    '<image x="70" y="207" width="288" height="50" href="data:image/png;base64,' + markImage.toString('base64') + '"/>',
    '<path d="M398 234H602" stroke="' + ink + '" stroke-opacity=".38" stroke-width="2"/>',
    typeset('chmurnik.cloud', 642, 245, 2, 32, ink).svg,
    typeset(story.id.slice(0,2) + ' / 05', 911, 245, 1, 29, ink).svg,
    '<image clip-path="url(#window)" x="70" y="' + p.top + '" width="940" height="' + ih + '" href="data:image/png;base64,' + picture.toString('base64') + '"/>',
  ];
  if (index === 2) {
    // All ten characters stay contiguous; G26 matches the emphasis in the explanation.
    let x = 70;
    assert.equal(story.title, '24012G26KT');
    for (const part of ['24012','G26','KT']) {
      const row = typeset(part, x, 402, 2, p.size, part === 'G26' ? accent : ink);
      svg.push(row.svg); x = row.end;
    }
  } else {
    title.forEach((s, i) => svg.push(typeset(s, 68, 286 + p.size * (.79 + i*1.085), 0, p.size, ink).svg));
  }
  const lines = new RegExp('(' + p.highlights.map(word => word.replaceAll('.', '\\.')).join('|') + ')','g');
  const endY = 1467;
  body.forEach((line, i) => {
    let x = 70;
    for (const str of line.split(lines).filter(Boolean)) {
      const strong = p.highlights.includes(str);
      const token = typeset(str, x, endY - (body.length-1-i) * 55, strong ? 2 : 1, p.bodySize,
        strong && (index !== 2 || str === 'G' || str === '26 węzłów') ? accent : ink);
      svg.push(token.svg); x = token.end;
    }
  });
  const symbol = renderToStaticMarkup(React.createElement(AirplaneTilt, {size:68, weight:'fill', color:accent}));
  svg.push('<g opacity=".60"><path d="M-12 1839C171 1839 159 1680 326 1718S610 1868 799 1732L887 1672" fill="none" stroke="' +
    accent + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="9 16"/>',
    '<g transform="translate(898,1611) rotate(12 34 34)">' + symbol + '</g></g></svg>');
  const rendered = new Resvg(svg.join('')).render().asPng();
  const file = 'stories/' + story.id + '.png';
  const preview = 'previews/' + story.id + '.webp';
  const png = await sharp(rendered).removeAlpha().png({compressionLevel:9,adaptiveFiltering:true}).toBuffer();
  const small = await sharp(png).resize(540).webp({quality:91}).toBuffer();
  await writeFile(resolve(site,file), png);
  await writeFile(resolve(site,preview), small);
  exports.push({ id: story.id, file, preview, title, body, sourceHash:sha256(source), sha256:sha256(png),
    previewHash:sha256(small), bytes:png.length, width:1080, height:1920 });
}
await writeFile(resolve(here,'exports.json'), JSON.stringify({copyHash:sha256(JSON.stringify(stories)),sticker,images:exports},null,2)+'\n');
const cells = [];
for (const [i, record] of exports.entries()) cells.push({
  input:await sharp(resolve(site,record.file)).resize(342,608).png().toBuffer(),left:i*354+12,top:12,
});
await sharp({create:{width:1782,height:632,channels:3,background:'#19161d'}}).composite(cells).png().toFile(resolve(qa,'proof.png'));
console.log('Verified typeset text, page bounds and five final exports.');
