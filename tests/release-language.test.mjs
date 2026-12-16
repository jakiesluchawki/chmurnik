import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";

// Use the same compile-time flag as the packaged app, with a fresh module
// namespace for every test. Pages has a separate storage and URL contract.
async function release() {
  const { outputFiles } = await build({
    stdin: {
      contents: 'export * from "./bilingual/choice.js"; export * from "./pages-nowy/review/language.js"',
      resolveDir: process.cwd(),
    },
    define: { __CHMURNIK_RELEASE__: "true" },
    format: "esm", bundle: true, write: false,
  });
  return import("data:text/javascript;base64," + Buffer.from(outputFiles[0].contents).toString("base64"));
}
function storage(data = {}) {
  const values = new Map(Object.entries(data));
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
    entries: () => Object.fromEntries(values),
  };
}
const browser = { languages: ["de-DE", "en-GB", "pl"] };
const pref = "chmurnik:language:v1";

test("1.7 learners keep Polish, with only one additional entry in storage", async () => {
  const {startLanguage, preferenceKey} = await release();
  assert.equal(preferenceKey, pref);
  for (const key of ["chmurnik:onboarding:v1", "cloud-recognition:progress", "chmurnik:wyprawy:v1:wyprawy"]) {
    const data = { [key]: "existing", "chmurnik:pages:language:v1": "en" };
    const store = storage(data);
    assert.deepEqual(startLanguage(() => store, browser, ""), {locale:"pl", automatic:"pl"});
    assert.deepEqual(store.entries(), {...data, [pref]:"pl"});
    assert.deepEqual(startLanguage(() => store, browser, "?lang=en"), {locale:"en", automatic:"pl"});
    assert.equal(store.getItem(pref), "pl");
  }
});

test("automatic follows device settings even after new lessons are saved", async () => {
  const {startLanguage, languageStorage} = await release();
  const store = storage({"chmurnik:pages:language:v1":"pl"});
  const language = languageStorage(() => store, () => storage());
  const choose = (search = "") => startLanguage(() => store, browser, search).locale;
  assert.equal(choose(), "en");
  assert.equal(store.getItem(pref), "auto");
  store.setItem("cloud-recognition:progress", "new course");
  assert.equal(choose(), "en");
  assert.equal(choose("?lang=pl"), "pl");
  assert.equal(choose("?lang=pl&lang=pl"), "en");
  assert(language.select("pl"));
  assert.equal(choose(), "pl");
  assert(language.select("auto"));
  assert.equal(choose(), "en");
  assert(!language.select("fr"));
  assert.equal(store.getItem(pref), "auto");
  assert.equal(store.getItem("chmurnik:pages:language:v1"), "pl");
  assert.equal(startLanguage(() => { throw Error("blocked"); }, {language:"pl_PL"}, "").locale, "pl");
});

test("app-specific language comes before the browser language in automatic mode", async () => {
  const {languageFor} = await release();
  const native = "__CHMURNIK_APP_LANGUAGE__";
  const old = Object.getOwnPropertyDescriptor(globalThis, native);
  try {
    globalThis[native] = "pl";
    assert.equal(languageFor("auto", browser), "pl");
    assert.equal(languageFor("en", browser), "en");
    globalThis[native] = "en";
    assert.equal(languageFor("auto", {language:"pl"}), "en");
  } finally {
    if (old) Object.defineProperty(globalThis, native, old);
    else delete globalThis[native];
  }
});

test("language links keep the open species, exercise, chapter and weather workshop", async () => {
  const { languageHref } = await release();
  for (const hash of ["#/atlas/gatunki/sc-cas/sc-str", "#/atlas/trening/radar/ustaw/1", "#/metar/grupa/layer"]) {
    assert.equal(languageHref("pl", {hash, search:"?user=private"}), "/?lang=pl" + hash);
  }
  assert.equal(languageHref("en", {hash:"#/journal/private-id"}), "/?lang=en#/journal");
  assert.equal(languageHref("en", {hash:"#/learn/wiatr/czytaj"}, {module:"wiatr",number:"03"}), "/?lang=en#/learn/wiatr/czytaj/03");
  assert.equal(languageHref("en", {
    pathname:"/pogoda-preview/index.html", search:"?from=wiatr&chapter=03&other=secret", hash:"#wind",
  }), "/pogoda-preview/index.html?lang=en&from=wiatr&chapter=03#wind");
});

test("the open METAR travels once within this tab and expires in 90 seconds", async () => {
  const {languageStorage} = await release();
  const local = storage(), session = storage();
  const language = languageStorage(() => local, () => session);
  const fields = {text:"METAR EPWA 011300Z 27008KT 9999 SCT030 20/10 Q1014", segment:2, token:6};
  assert(language.pass({...fields,photo:"never copied"}, "en", 100));
  assert.deepEqual(local.entries(), {});
  assert(!JSON.stringify(session.entries()).includes("never copied"));
  assert.equal(language.receive("en", "#/practice/metar", 101).token, 6);
  assert.equal(language.receive("en", "#/practice/metar", 102), null);
  assert(language.pass(fields, "pl", 120));
  assert.equal(language.receive("pl", "#/practice/metar", 90121), null);
  assert.deepEqual(session.entries(), {});
});
