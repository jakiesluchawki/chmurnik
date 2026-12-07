import test from "node:test";
import assert from "node:assert/strict";
import { getEventListeners } from "node:events";
import { downloadAtlas } from "../src/lib/offline-atlas.js";

const scriptURL = "https://example.test/chmurnik/service-worker.js";
const cached = [{ type: "CACHE_ATLAS" }];

function worker(state, path = scriptURL) {
  return Object.assign(new EventTarget(), {
    state, scriptURL: path, sent: [],
    postMessage(data) { this.sent.push(data); },
    transition(next) {
      this.state = next;
      this.dispatchEvent(new Event("statechange"));
    },
  });
}

test("a controlled tab can request the album without a new registration or a network", async () => {
  const controller = worker("activated");
  await downloadAtlas({ controller }, scriptURL, new AbortController().signal);
  assert.deepEqual(controller.sent, cached);
});

test("a broken installation can be retried in the same document without waiting forever on ready", async () => {
  const broken = worker("installing");
  const next = worker("installing");
  const attempts = [broken, next];
  const container = {
    get ready() { assert.fail("ready cannot settle when installation fails"); },
    async register(url) {
      assert.equal(url, scriptURL);
      return { installing: attempts.shift() };
    },
  };
  const failed = downloadAtlas(container, scriptURL, new AbortController().signal);
  await Promise.resolve();
  broken.transition("redundant");
  await assert.rejects(failed, /installation failed/);
  assert.deepEqual(broken.sent, []);
  const retry = downloadAtlas(container, scriptURL, new AbortController().signal);
  await Promise.resolve();
  next.transition("installed");
  next.transition("activating");
  assert.deepEqual(next.sent, []);
  next.transition("activated");
  await retry;
  assert.deepEqual(next.sent, cached);
  assert.equal(getEventListeners(next, "statechange").length, 0);
});

test("requests neither go to an unrelated parent nor activate a waiting update", async () => {
  const parent = worker("activated", "https://example.test/service-worker.js");
  const active = worker("activated");
  const waiting = worker("installed");
  await downloadAtlas({
    controller: parent, register: async () => ({ active, waiting }),
  }, scriptURL, new AbortController().signal);
  assert.deepEqual(parent.sent, []);
  assert.deepEqual(active.sent, cached);
  assert.deepEqual(waiting.sent, []);
});

test("leaving or timing out during installation releases listeners and never sends a late command", async () => {
  const installing = worker("installing");
  const attempt = new AbortController();
  const task = downloadAtlas({ register: async () => ({ installing }) }, scriptURL, attempt.signal);
  await Promise.resolve();
  assert.equal(getEventListeners(installing, "statechange").length, 1);
  attempt.abort();
  await task;
  assert.equal(getEventListeners(installing, "statechange").length, 0);
  assert.equal(getEventListeners(attempt.signal, "abort").length, 0);
  installing.transition("activated");
  assert.deepEqual(installing.sent, []);
});

test("a denied, incomplete or expired registration does not report success", async () => {
  for (const register of [
    async () => { throw new Error("disabled"); },
    async () => ({}),
    async () => ({ installing: worker("redundant") }),
  ]) {
    await assert.rejects(downloadAtlas({ register }, scriptURL, new AbortController().signal));
  }
  const attempt = new AbortController();
  const active = worker("activated");
  const task = downloadAtlas({ register: async () => ({ active }) }, scriptURL, attempt.signal);
  attempt.abort();
  await task;
  assert.deepEqual(active.sent, []);
});
