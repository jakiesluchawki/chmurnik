import { readFileSync } from "node:fs";
import { parseAst } from "rollup/parseAst";
import { weatherReader } from "./weather.mjs";
import { relative } from "node:path";

// Compile exact messages while the UI and study data are still JS literals.
// This also localises the search index before it is constructed. Never touch
// learner input, routes, regular expressions, or text in the rendered DOM.
export function translate(code, messages) {
  const edits = [];
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (node.type === "Literal" || node.type === "TemplateElement") {
      const template = node.type === "TemplateElement";
      const value = template ? node.value.cooked : node.value;
      if (typeof value !== "string") return;
      // A leading "z" in wind displays means "from", while the
      // separator in a progress counter means "of".
      const key = value.trim();
      if (key === "z" && value.startsWith("z ")) {
        const wind = value.replace(/^z /, "from ");
        edits.push([node.start, node.end, template ? wind : JSON.stringify(wind)]);
        return;
      }
      if (!Object.hasOwn(messages, key)) return;
      const text = value.replace(key, () => messages[key]);
      const literal = JSON.stringify(text);
      edits.push([node.start, node.end, template
        ? literal.slice(1, -1).replace(/[`$]/g, "\\$&") : literal]);
      return;
    }
    for (const child of Object.values(node)) visit(child);
  }
  visit(parseAst(code));
  let output = "", offset = 0;
  for (const [start, end, text] of edits.sort((a,b) => a[0] - b[0])) {
    output += code.slice(offset, start) + text;
    offset = end;
  }
  return output + code.slice(offset);
}

export function englishPreview() {
  const messages = JSON.parse(readFileSync(new URL("./en.json", import.meta.url)));
  return {
    name: "chmurnik-english-preview",
    enforce: "pre",
    transform(source, id) {
      const file = relative(process.cwd(), id);
      if (file === "src/lib/metar-reader.js") return weatherReader(source).replaceAll("Z ${", "From ${");
      if (file === "src/components/TafForecast.jsx") return source.replaceAll("Z ${", "From ${");
      // The first English draft stored "average" instead of the canonical
      // confidence value. Accept that draft without rewriting saved files.
      if (file === "src/lib/journal.js") return source.replace(
        'if (!["niska", "średnia", "wysoka"].includes(entry.confidence))',
        'if (entry.confidence === "average") entry={...entry,confidence:"średnia"};\n  $&');
      if (file === "pages-nowy/catalog.js") return source
        .replace('["PPL", "SPL", "ATPL"]', '["PPL", "SPL", "ATPL", "glider", "gliding", "sailplane", "soaring"]')
        .replace('["practice/metar", "Czytnik depesz", "METAR TAF wiatr"]', '["practice/metar", "Czytnik depesz", "METAR TAF wind light rain mist haze snow showers hail"]');
      if (file === "pages-nowy/edition.css") {
        return source + `
          @media (max-width: 355px) {
            .nw .nw-top { column-gap: 4px; }
            .nw .nw-top .tr-logo { flex-basis: 82px; }
            .nw .nw-top .nw-tools { gap: 0; }
          }`;
      }
      if (file === "pages-proby/Photo.jsx") return source.replaceAll("/chmurnik/#/", "/chmurnik/en/#/");
      if (file === "pages-nowy/vault.js") return source.replace("chmurnik:nowy:", "chmurnik:en:");
      if (file === "pages-nowy/Navigation.jsx") return source
        .replace('<a href="../proby/"', '<a href={"../nowy/" + location.hash} lang="pl" hrefLang="pl">Polski</a><a href="../proby/"')
        .replace('<p><strong>Chmurnik', '<p>Draft translation · For study only</p><p><strong>Chmurnik')
        .replace('"wiatr", "tęcza", "oblodzenie"', '"wind", "rainbow", "icing"');
      if (/^(src|weather-preview)\//.test(file) && /\.(m?js|jsx)$/.test(file))
        return source.replaceAll('.replace(".", ",")', '')
          .replaceAll("nowy/pogoda.html", "en/pogoda.html")
          .replaceAll("nowy/offline.js", "en/offline.js").replaceAll("/chmurnik/nowy/", "/chmurnik/en/");
    },
    transformIndexHtml(html) {
      return html.replace('lang="pl"', 'lang="en"')
        .replace("Wyprawy i atlas chmur", "Field trips and cloud atlas")
        .replace("Pracownia pogody", "Weather workshop")
        .replace("Otwieram Chmurnika", "Opening Chmurnik")
        .replace(/<noscript>.*?<\/noscript>/, "<noscript>Enable JavaScript to open Chmurnik.</noscript>");
    },
    renderChunk(source, chunk) {
      if (["runtime", "symbols"].includes(chunk.name)) return null;
      return {code: translate(source, messages), map: null};
    },
  };
}
