import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { changes, journalDB, keyFor, separate } from "./vault.js";
import { edition } from "./edition.mjs";

test("the trial cannot see or overwrite a pre-existing learner's data", () => {
  const values = new Map([["progress", "1.6"], ["wyprawy", "02"]]);
  const trial = separate(() => ({
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  }));
  assert.equal(trial.getItem("progress"), null);
  trial.setItem("progress", "next");
  assert.equal(trial.getItem("progress"), "next");
  assert.equal(values.get("progress"), "1.6");
  trial.removeItem("wyprawy");
  trial.removeItem("progress");
  assert.deepEqual([...values], [["progress", "1.6"], ["wyprawy", "02"]]);
  const denied = separate(() => { throw new Error("storage denied"); });
  assert.throws(() => denied.getItem("progress"), /storage denied/);
});

test("observation photos and notifications between tabs stay in their own edition", t => {
  const listeners = new Set();
  globalThis.window = {
    indexedDB: { open: (...args) => args },
    addEventListener(type, cb) { assert.equal(type, "storage"); listeners.add(cb); },
    removeEventListener(type, cb) { assert.equal(type, "storage"); listeners.delete(cb); },
  };
  t.after(() => { delete globalThis.window; });
  assert.deepEqual(journalDB.open("chmurnik-observations", 1), ["chmurnik:nowy:v1:chmurnik-observations", 1]);
  const received = [], collect = e => received.push(e.key);
  changes.add(collect);
  changes.add(collect);
  for (const key of ["wyprawy", "chmurnik:nowy:v10:wyprawy", keyFor("wyprawy"), null]) {
    for (const listener of listeners) listener({ key });
  }
  assert.deepEqual(received, ["wyprawy", null]);
  changes.remove(collect);
  assert.equal(listeners.size, 0);
});

test("the reader bridge rewrites identifiers and workshop links, not Polish text", async () => {
  const preview = edition();
  const program = await preview.transform(`
    window.addEventListener("storage", reload);
    window.localStorage.setItem("progress", "localStorage");
    sessionStorage.getItem("open");
    globalThis.indexedDB.open("journal", 1);
    window.removeEventListener("storage", reload);`, resolve("src/example.js"));
  assert.match(program.code, /previewLocal\.setItem\("progress", "localStorage"\)/);
  assert.match(program.code, /previewSession\.getItem/);
  assert.match(program.code, /previewDB\.open/);
  assert.match(program.code, /previewChanges\.add\(reload\)/);
  assert.match(program.code, /previewChanges\.remove\(reload\)/);
  const links = resolve("src/lib/weather-lesson-links.js");
  const original = await readFile(links, "utf8");
  const { code } = await preview.transform(original, links);
  assert.match(code, /nowy\/pogoda\.html/);
  assert.match(original, /pogoda-preview\/index\.html/);
  await assert.rejects(() => preview.transform("export default null;", links), /Review Pages adapter/);
  assert.equal(await preview.transform(original, resolve("unrelated/src/widget.js")), undefined);
});

test("the cloud reader uses the existing 1.6 storage, links, photos and root worker", async () => {
  const live = edition({ cloud: true });
  const adapt = async file => {
    const source = await readFile(file, "utf8");
    const result = await live.transform(source, resolve(file));
    return result?.code ?? source;
  };
  for (const file of ["src/lib/storage.js", "src/lib/observation-store.js", "src/lib/weather-lesson-links.js",
    "src/laboratory/session.js", "src/laboratory/metar/detective.js"]) {
    assert.equal(await adapt(file), await readFile(file, "utf8"));
  }
  const reader = await adapt("src/App.jsx");
  assert.match(reader, /BASE_URL \+ "service-worker\.js"/);
  assert.match(reader, /startWithPhoto\(recognitionSeries/);
  assert.doesNotMatch(reader, /nowy\/offline|previewLocal|previewDB/);
  for (const file of ["pages-proby/Photo.jsx", "pages-proby/fixture.js"]) {
    const cloud = await adapt(file);
    assert.match(cloud, /import\.meta\.env\.BASE_URL/);
    assert.doesNotMatch(cloud, /"\/chmurnik\//);
  }
  assert.match(await adapt("weather-preview/learning/artwork.mjs"), /"\/pogoda-preview\/covers\/wind-v1\.webp"/);
});

test("Apple uses the real photo workflow, native storage and bundled lessons, never Pages fixtures", async () => {
  const native = edition({ apple: true });
  for (const mode of ["production", "cloud", "development", "native", "testflight"]) {
    assert.equal(native.apply({}, { mode }), ["native", "testflight"].includes(mode));
  }
  for (const file of ["src/lib/storage.js", "src/lib/observation-store.js", "src/lib/weather-lesson-links.js",
    "src/lib/native-cloud-recognizer.js", "src/laboratory/session.js", "src/components/ApplicationInfo.jsx"]) {
    assert.equal(await native.transform(await readFile(file, "utf8"), resolve(file)), undefined);
  }
  for (const file of ["src/App.jsx", "src/components/PhotoLoupe.jsx", "src/sky-atlas/FieldPhoto.jsx"]) {
    const { code } = await native.transform(await readFile(file, "utf8"), resolve(file));
    assert.doesNotMatch(code, /previewLocal|previewDB|nowy\/offline|pages-proby\/Photo/);
    if (file === "src/App.jsx") {
      assert.match(code, /startWithPhoto\(recognitionSeries/);
      assert.match(code, /<PhotoRecognitionModal/);
    }
  }
  native.buildEnd();
});

async function install() {
  const location = new URL("https://example.test/chmurnik/nowy/offline.js");
  const root = "/chmurnik/nowy/", photo = "/chmurnik/assets/clouds/ci.jpg";
  const urls = [root + "index.html", root + "pogoda.html", photo];
  const integrity = "sha256-" + "0".repeat(43) + "=";
  const inventory = Object.fromEntries(urls.map(url => [url, integrity]));
  const saved = new Map(), removed = [], listeners = {}, responses = [];
  let active = false;
  const cache = {
    addAll: async items => {
      for (const item of items) {
        assert.equal(item.integrity, integrity);
        assert.equal(item.cache, "reload");
        saved.set(new URL(item.url).pathname, item);
      }
    },
    keys: async () => [...saved.values()],
    match: async path => saved.get(path)?.url,
  };
  const worker = await readFile(new URL("offline.js", import.meta.url), "utf8");
  runInNewContext(worker.replace("/* PREVIEW_ASSETS */ {}", JSON.stringify(inventory)), {
    self: {
      location, addEventListener: (type, cb) => { listeners[type] = cb; },
      clients: { claim() { active = true; } },
    },
    caches: {
      open: async id => { assert.match(id, /^nowy-chmurnik:/); return cache; },
      keys: async () => ["chmurnik:old", "nowy-chmurnik:previous", "other-site"],
      delete: async id => removed.push(id),
    },
    Request, URL, fetch: async () => { throw new Error("offline"); },
  });
  function fire(name, params = {}) {
    let task;
    const take = p => { task = p; };
    listeners[name]({ waitUntil: take, respondWith: take, ...params });
    return task;
  }
  await fire("install");
  assert.deepEqual([...saved.keys()], urls);
  await fire("activate");
  assert.equal(active, true);
  assert.deepEqual(removed, ["nowy-chmurnik:previous"]);
  async function send(type) {
    await fire("message", { data: { type }, source: { postMessage: value => responses.push(value) } });
    return responses.at(-1);
  }
  const get = (path, method = "GET", mode = "navigate") => fire("fetch", {
    request: { url: new URL(path, location).href, method, mode },
  });
  async function available() {
    const answers = [];
    await fire("message", { data:{ type:"CHMURNIK_CHECK_EDITION" }, ports:[{postMessage:value=>answers.push(value)}] });
    assert.equal(answers.length,1);
    return answers[0];
  }
  return { root, photo, saved, send, get, cache, available };
}

test("the language switch only learns if the worker has its entry documents and code", async () => {
  const {root, photo, saved, available, cache} = await install();
  assert.equal(await available(),true);
  saved.delete(photo);
  assert.equal(await available(),true);
  saved.delete(root+"pogoda.html");
  assert.equal(await available(),false);
  cache.keys=async()=>{throw new Error("storage denied");};
  assert.equal(await available(),false);
});

test("the opt-in cache restores both documents without intercepting sibling sites or user files", async () => {
  const { root, photo, get } = await install();
  assert.equal(await get(root), "https://example.test" + root + "index.html");
  assert.equal(await get("pogoda.html?from=wiatr"), "https://example.test" + root + "pogoda.html");
  assert.equal(await get(photo, "GET", "cors"), "https://example.test" + photo);
  assert.equal(get("/chmurnik/index.html"), undefined);
  assert.equal(get("/chmurnik/proby/teren/"), undefined);
  assert.equal(get("https://other.test" + root), undefined);
  assert.equal(get(root, "POST"), undefined);
  assert.equal(get("private.jpg"), undefined);
  assert.equal(get("blob:https://example.test/uuid"), undefined);
});

test("offline status reflects missing photos and only confirms a successful repair", async () => {
  const { photo, saved, send, cache } = await install();
  assert.equal((await send("ATLAS_STATUS")).count, 1);
  saved.delete(photo);
  assert.equal((await send("ATLAS_STATUS")).count, 0);
  assert.equal((await send("CACHE_ATLAS")).type, "CHMURNIK_ATLAS_CACHED");
  assert.equal((await send("ATLAS_STATUS")).count, 1);
  saved.delete(photo);
  cache.addAll = async () => { throw new Error("quota"); };
  assert.equal((await send("CACHE_ATLAS")).type, "CHMURNIK_ATLAS_CACHE_FAILED");
  assert.equal((await send("ATLAS_STATUS")).count, 0);
});
