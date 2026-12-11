import assert from "node:assert/strict";
import { plates } from "../src/sky-atlas/plates.js";
import { nightScenes } from "../src/sky-atlas/night.js";
import { decks, flightCases } from "../src/sky-atlas/flights.js";

export async function skyPlates(p, base, { activate, shot, fit, decodeImages, native }) {
  const role = (type, name) => p.getByRole(type, { name, exact: typeof name === "string" });
  const button = name => role("button", name);
  const click = name => activate(p, button(name));
  const link = name => activate(p, role("link", name));
  const width = p.viewportSize().width;
  const check = async label => {
    await shot(p, "atlas-" + label);
    await fit(p, ".felt :is(h1,h2,p,legend,button,label,a,article),.plate-draw-link,.felt-grid strong");
  };
  const art = async key => {
    const expected = ".felt-scene .felt-print" + (key ? '[src*="plate-' + key + '-"]' : "");
    await decodeImages(p, expected, 1);
  };
  await p.goto(base + "#/atlas");
  await art("mediocris");
  assert.equal(!!await p.locator(".native-field-layout").count(), Boolean(native));
  await check("start");
  await click("Punkt 1: Kopuła");
  assert.equal(await p.locator(".felt-trace path").count(), 2);
  assert.match(await p.locator(".felt-reading").innerText(), /wypukłości/);
  await click("Ukryj punkty");
  assert.equal(await p.locator(".felt-pin").count(), 0);
  await click("Pokaż punkty");
  await click("Ostra wieża");
  await click("Zdjęcie");
  await decodeImages(p, ".felt-photo img", 1);
  assert.match(await p.locator(".felt-photo").innerText(), /HO JJ/);
  assert.equal(await p.locator(".felt-pin").count(), 0);
  await check("tower-photo");
  await click("Ilustracja");
  await art("congestus");
  await click("Następny rodzaj");
  await art("incus");
  await click("Punkt 1: Kowadło");
  await check("incus");
  await click("Zdjęcia i opis");
  await p.locator(".cloud-detail").waitFor();
  await click("Zamknij kartę");
  await click("Porównaj z Cumulus");
  await decodeImages(p, ".felt-curtain img", 2);
  const handle = role("slider", "Granica między ilustracjami");
  await handle.press("ArrowRight");
  assert.equal(await handle.inputValue(), "51");
  await click("Tylko prawa");
  assert.equal(await handle.inputValue(), "0");
  await click("Ziarna i kłębki");
  assert.ok(p.url().endsWith("/zestaw/cc,ac"));
  await decodeImages(p, ".felt-curtain img", 2);
  await check("pair");
  await role("combobox", "Prawa plansza").selectOption("sc");
  assert.equal(await role("combobox", "Lewa plansza").locator("option:disabled").getAttribute("value"), "sc");
  await click("Porównaj zdjęcia");
  await decodeImages(p, ".felt-photo-pair img", 2);
  assert.ok(p.url().endsWith("/zestaw/cc,sc/zdjecia"));
  await click("Granica wieży");
  await decodeImages(p, ".felt-photo-pair img", 2);
  assert.ok(p.url().endsWith("/zestaw/congestus,calvus/zdjecia"));
  await p.locator('.felt-photo-pair img[src*="lab-sky-ho-jj"]').waitFor();
  await p.locator('.felt-photo-pair img[src*="lab-przyklad-calvus"]').waitFor();
  await check("tower-transfer");
  await click("Powiększ zdjęcie: Cumulus congestus");
  assert.equal(await p.locator(".felt-photo-pair img").count(), 1);
  await check("tower-detail");
  assert.match(await p.locator(".felt-caption").innerText(), /prawej krawędzi|prawą krawędź/);
  await click("Tylko prawe");
  await p.locator('.felt-photo-pair img[src*="lab-przyklad-calvus"]').waitFor();
  assert.match(await p.locator(".felt-caption").innerText(), /zacierać/);
  await click("Pokaż oba zdjęcia");
  await click("Ilustracje");
  await handle.press("ArrowRight");
  await click("Zdjęcia");
  await click("Ilustracje");
  assert.equal(await handle.inputValue(), "51");
  await click("Zdjęcia");
  await role("combobox", "Prawa plansza").selectOption("humilis");
  assert.ok(p.url().endsWith("/zestaw/congestus,humilis/zdjecia"));
  await decodeImages(p, ".felt-photo-pair img", 2);
  await button("Zdjęcia tego rodzaju").waitFor();
  await check("same-genus");
  await click("Granica wieży");
  await click("Więcej zdjęć i cech");
  await button("Pokaż inne zdjęcia").waitFor();
  await p.goto(base + "#/atlas");
  await link("Narysuj chmurę");
  await art("blank");
  await check("blank");
  await click("Kłąb");
  await art("mediocris");
  await click("Kowadło");
  await art("incus");
  assert.equal(await button("Soczewka").count(), 0);
  await check("draw");
  await click("Wyczyść niebo");
  await art("blank");
  await click("Płaty");
  await click("Soczewka");
  await click("Podpisz chmurę");
  await art("lens");
  await check("name");
  const input = role("textbox", "Który to rodzaj chmury?");
  await input.fill("nimbus?");
  await click("Sprawdź podpis");
  await role("alert").filter({ hasText: "Nie znam" }).waitFor();
  await role("combobox", "Wybierz nazwę z listy").selectOption("Cirrus");
  await click("Sprawdź podpis");
  await role("heading", "Altocumulus · Ac").waitFor();
  await check("feedback");
  await click("Zmień cechy");
  await click("Podpisz chmurę");
  await input.fill("  ac  ");
  await click("Sprawdź podpis");
  await p.getByText("Trafny podpis", { exact: true }).waitFor();
  await click("Narysuj kolejną");
  await role("heading", "Podpisane w tej sesji · 1/16").waitFor();
  await click("Wylosuj zagadkę");
  const seen = new Set();
  for (let i = 0; i < (width === 390 ? plates.length : 2); i++) {
    await art();
    const src = await p.locator(".felt-print").getAttribute("src");
    const plate = plates.find(item => src.includes("plate-" + item.key + "-"));
    assert.ok(plate && !seen.has(plate.key));
    seen.add(plate.key);
    assert.equal(await p.locator(".felt-pin,.felt-source,.felt-book,.felt-result").count(), 0);
    await input.fill(plate.cloud.polish);
    assert.ok(await button("Sprawdź podpis").isDisabled());
    await click(plate.label);
    if (!i) await check("puzzle");
    await click("Sprawdź podpis");
    await p.getByText("Trafny podpis", { exact: true }).waitFor();
    await click("Następna zagadka");
  }
  await click("Wróć do rysowania");
  const journal = p.locator(".felt-book");
  const score = await journal.innerText();
  await click("Atlas chmur");
  await art("mediocris");
  await link("Narysuj chmurę");
  assert.equal(await journal.innerText(), score, "An atlas visit must not erase the first attempt");
  await click("Atlas chmur");
  await art("mediocris");
  const search = role("searchbox", "Szukaj w atlasie chmur");
  assert.ok(await search.evaluate(node => parseFloat(getComputedStyle(node).fontSize) >= 16),
    "Avoid iOS focus zoom that persists after leaving the atlas");
  await search.fill("zorza");
  assert.equal(await role("link", "Zorza polarna").getAttribute("href"), "#/atlas/noc/aurora");
  assert.equal(await p.locator(".atlas-results__empty").count(), 0);
  await search.fill("PPL");
  assert.equal(await role("link", "PPL · Depesze z lotniska").getAttribute("href"), "#/atlas/loty/ppl");
  await search.fill("");
  await link(/^Po zmroku/);
  await art("nlc");
  await click("Punkt 1: Jasne fale");
  await check("silver");
  await click("Dla porównania");
  await art("dusk");
  await click("Zorza polarna");
  await art("aurora");
  await click("Punkt 2: Promienie");
  await activate(p, p.getByText("Co może zmylić?", { exact: true }));
  await check("aurora");
  await click("Zdjęcie");
  await decodeImages(p, ".felt-photo img", 1);
  assert.match(await p.locator(".felt-photo").innerText(), /Jonatan Pie/);
  await check("actual");
  await click("Chmury perłowe");
  await art("nacre");
  await click("Ćwicz na zdjęciach");
  const sampled = new Set();
  for (let i = 0; i < nightScenes.length; ++i) {
    await decodeImages(p, ".felt-photo img", 1);
    const src = await p.locator(".felt-photo img").getAttribute("src");
    const scene = nightScenes.find(s => src.includes(s.photo.src || "lab-sky-jonatan-pie"));
    assert.ok(scene && !sampled.has(scene));
    sampled.add(scene);
    assert.equal(await p.locator(".felt-photo img").getAttribute("alt"), scene.description);
    assert.equal(await p.locator('.felt-photo a[href*="commons.wikimedia"]').count(), 0);
    if (!i) await check("night-test");
    await click(i ? scene.title : nightScenes.find(s => s !== scene).title);
    assert.ok(await button("Sprawdź obie odpowiedzi").isDisabled());
    await click(scene.evidence);
    if (!i) await check("night-why");
    await click("Sprawdź obie odpowiedzi");
    await role("heading", i ? "Pasują nazwa i szczegół" : "Dobry szczegół, inna nazwa").waitFor();
    assert.equal(await role("link", "Oryginał zdjęcia: " + scene.photo.author).getAttribute("href"), scene.photo.page);
    await click(i === 2 ? "Zobacz pierwsze odpowiedzi" : "Kolejne zdjęcie");
  }
  await decodeImages(p, ".night-recap img", 3);
  assert.equal(await p.locator(".night-recap article").filter({ hasText: "Po obejrzeniu zdjęcia" }).count(), 1);
  assert.equal(await p.locator(".night-recap article").filter({ hasText: "wybrano:" }).count(), 1);
  await check("night-review");
  await click("Powtórz trzy zdjęcia");
  await p.getByText(/Zdjęcie 1 z 3 .*powtórka/).waitFor();
  await click("Wróć do plansz");
  await click("Atlas chmur");
  await link(/^Pogoda dla pilotów/);
  await decodeImages(p, ".flight-catalog img", 3);
  await check("pilots");
  const full = width === 390 || width === 1280;
  for (const deck of decks) {
    await link(new RegExp("^" + deck.title + " "));
    await decodeImages(p, ".flight-cover", 1);
    await check(deck.id + "-intro");
    await click("Rozwiąż cztery przypadki");
    const cases = flightCases(deck.id);
    for (const [i, task] of cases.entries()) {
      if (!full && i) break;
      await p.locator(".flight-warning").waitFor();
      const options = p.locator(".flight-case .felt-answers button");
      if (task.code) {
        const word = p.locator(".flight-telegram button").first();
        await activate(p, word);
        assert.equal(await word.getAttribute("aria-pressed"), "true");
        const meaning = p.locator(".flight-meaning");
        assert.equal(await meaning.count(), 0, "Highlighting is not the same as requesting help");
        if (task.key === "swx") {
          await click("16/1300Z");
          await click(/^Wyjaśnij: 16\/1300Z/);
          assert.match(await meaning.innerText(), /13:00 UTC/);
          await click("NO SWX EXP");
          assert.match(await meaning.innerText(), /NOT AVBL/);
        }
      } else {
        await decodeImages(p, ".flight-art", 1);
        if (task.views) {
          assert.ok(await options.first().isDisabled());
          await click(task.views[1][1]);
          assert.ok(await options.first().isEnabled());
        }
      }
      if (!i || task.key === "rotor") await check("task-" + task.key);
      if (deck.id === "spl") await click(i ? task.correct : task.options.find(x => x !== task.correct));
      else if (task.key === "ceiling") {
        const high = (await p.locator(".flight-telegram").innerText()).match(/(?:BKN|OVC)(\d{3})/);
        await click(Number(high[1]) * 100 + " ft nad lotniskiem");
      } else if (task.key === "swx") await click(/^Prognozowany wpływ/);
      else await activate(p, options.first());
      assert.ok(await button("Sprawdź odpowiedzi").isDisabled());
      if (task.key === "ceiling") await click(/^Dopiero (BKN|OVC)/);
      else await click(task.reason);
      if (!i) await check(deck.id + "-evidence");
      await click("Sprawdź odpowiedzi");
      const status = p.locator(".night-outcome");
      await status.waitFor();
      if (task.code) {
        const word = p.locator(".flight-telegram button").first();
        if (await word.getAttribute("aria-pressed") !== "true") await activate(p, word);
        assert.ok((await p.locator(".flight-meaning").innerText()).includes(await word.innerText()));
      }
      if (!i) {
        assert.match(await status.innerText(), deck.id === "spl" ? /błędny wniosek/ : /Wniosek i argument pasują/);
        await check(deck.id + "-review");
      }
      await click(i === 3 ? "Zobacz omówienie" : "Następny przypadek");
    }
    if (full) {
      await role("heading", "Omówienie serii").waitFor();
      const score = await p.locator(".flight-debrief > p").innerText();
      if (deck.id === "atpl") assert.match(score, /Samodzielnie: \d z 3.*Z pomocą: 1 z 1/);
      else assert.match(score, /Samodzielnie: \d z 4/);
      assert.equal(await p.locator(".flight-debrief details").count(), 4);
      await activate(p, p.locator(".flight-debrief summary").first());
      await check(deck.id + "-debrief");
      await click("Powtórz serię");
      await p.getByText(/1 z 4 .*powtórka/).waitFor();
      assert.equal(await p.locator(".flight-meaning").count(), 0);
    }
    await click("Dla pilotów");
  }
  await link(/^ATPL/);
  await click("Dla pilotów");
  await click("Atlas chmur");
  await art("mediocris");
}
