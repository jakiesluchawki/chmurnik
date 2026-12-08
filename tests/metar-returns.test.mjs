import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadJsx } from "./helpers/load-jsx.mjs";
import { newCases, caseFor, caseKey } from "../src/laboratory/metar/detective.js";
import { newStamps, deal, stampKey, stampUpdate } from "../src/laboratory/metar/stamps.js";
import { newCeiling, ceilingKey, ceilingPairs, ceilingUpdate } from "../src/laboratory/metar/ceiling.js";
import { machineKey, newMachine, machineUpdate } from "../src/laboratory/metar/machine.js";

const { default: SideGames, invitations } = await loadJsx(
  new URL("../src/laboratory/metar/SideGames.jsx", import.meta.url), ["invitations"]);

test("the catalogue only offers valid unfinished games; a return never discloses a choice", t => {
  const saved = new Map();
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true, value: { getItem: key => saved.get(key) },
  });
  t.after(() => previous ? Object.defineProperty(globalThis, "localStorage", previous) : delete globalThis.localStorage);
  const render = (pendingOnly = true) => renderToStaticMarkup(createElement(SideGames, { pendingOnly }));
  assert.equal(render(), "");
  assert.equal(render(false).match(/<a /g).length, 4);
  saved.set(caseKey, "{");
  saved.set(stampKey, JSON.stringify({ ...newStamps(), first: { draft: { mark: "not a stamp" } } }));
  saved.set(ceilingKey, JSON.stringify({ ...newCeiling(), prediction: 9 }));
  assert.equal(render(), "");
  const { fault } = caseFor(0);
  saved.set(caseKey, JSON.stringify({ ...newCases(), draft: { given: fault.given, replacement: fault.answer } }));
  saved.set(stampKey, JSON.stringify(stampUpdate(newStamps(), { type: "stamp", value: "open" })));
  saved.set(ceilingKey, JSON.stringify(ceilingUpdate(newCeiling(), { type: "predict", value: 0 })));
  assert.equal(render().match(/<a /g).length, 3);
  const machine = machineUpdate(newMachine(), { type: "start", value: "memory" });
  saved.set(machineKey, JSON.stringify(machineUpdate(machine, { type: "type", value: "281330Z" })));
  const before = [...saved];
  for (const html of [render(), render(false)]) {
    assert.equal(html.match(/<a /g).length, 4);
    for (const expected of ["depesza 1/3", "kartka 1/5", "Sprawdź przewidywanie", "Wróć do maszyny · część 1/6"]) assert.ok(html.includes(expected));
    for (const hidden of [fault.given, fault.answer, "Nie wiadomo", "Obniżył się", "281330Z"]) assert.ok(!html.includes(hidden));
  }
  assert.deepEqual([...saved], before);
});

test("a stamp retry uses its own length and stops appearing on completion", () => {
  let book = newStamps();
  const act = (type, value) => { book = stampUpdate(book, { type, value }); };
  const label = () => invitations(newCases(), book, newCeiling())[1].resume;
  for (const [i, card] of deal(0).entries()) {
    act("mark", card.token);
    act("stamp", i ? card.mark : card.mark === "yes" ? "no" : "yes");
    act("commit");
    assert.equal(label(), "Wyjaśnienie · kartka " + (i + 1) + "/5");
    act("next");
  }
  assert.equal(label(), null);
  act("retry");
  assert.equal(label(), "Wróć do powtórki · kartka 1/1");
  act("mark", deal(0)[0].token);
  act("stamp", "yes");
  act("commit");
  assert.equal(label(), "Wyjaśnienie · kartka 1/1");
  act("next");
  assert.equal(label(), null);
  act("again");
  assert.equal(label(), "Wróć do gry · kartka 1/5");
});

test("model, feedback and replay each have a distinct return, but a finished series has none", () => {
  let book = newCeiling();
  const act = (type, value) => { book = ceilingUpdate(book, { type, value }); };
  const label = () => invitations(newCases(), newStamps(), book)[2].resume;
  act("predict", 1);
  act("add");
  assert.equal(label(), "Wróć do modelu");
  act("practice");
  for (const [i, pair] of ceilingPairs.entries()) {
    assert.equal(label(), "Wróć do gry · para " + (i + 1) + "/6");
    act("mark", pair.b.token);
    act("change", pair.change);
    act("commit");
    assert.equal(label(), "Wyjaśnienie · para " + (i + 1) + "/6");
    act("next");
  }
  assert.equal(label(), null);
  act("replay");
  assert.equal(label(), "Powtórka · para 1/6");
});
