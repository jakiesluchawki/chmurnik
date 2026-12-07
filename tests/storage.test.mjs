import assert from "node:assert/strict";
import test from "node:test";

import {
  clearObservationDraft,
  clearPhotoFeedback,
  loadAviationReview,
  loadJournal,
  loadObservationDraft,
  loadOnboarding,
  loadPhotoFeedback,
  loadProfile,
  loadRecognitionStats,
  saveJournal,
  saveObservationDraft,
  savePhotoFeedback,
} from "../src/lib/storage.js";

test("malformed learning records are isolated without rewriting healthy answers", () => {
  const previousWindow = globalThis.window;
  const review = { key: "abc", kind: "metar", title: "Test", topic: "Pułap",
    wrong: 1, correct: 0, streak: 0, dueAt: 123 };
  const healthy = { correct: 2, wrong: 1 };
  const entries = {
    "cloud-recognition:profile": { title: {}, moduleId: "obserwacja" },
    "cloud-recognition:recognition": { cirrus: healthy, cu: null, test: healthy, stratus: { correct: 4, wrong: -1 } },
    "cloud-recognition:aviation-review": { abc: review, xyz: null, wrong: { ...review, key: "wrong", dueAt: 1e17 } },
    "chmurnik:onboarding:v1": null,
  };
  globalThis.window = { localStorage: { getItem: key => JSON.stringify(entries[key]) } };
  try {
    assert.deepEqual(loadOnboarding(), { completed: false });
    assert.equal(loadProfile(), null);
    assert.deepEqual(loadRecognitionStats(["cirrus", "cu", "stratus"]), { cirrus: healthy });
    assert.deepEqual(loadAviationReview(), { abc: review });
    entries["cloud-recognition:recognition"] = null;
    assert.deepEqual(loadRecognitionStats(), {});
    entries["cloud-recognition:profile"] = { title: "Tytuł", message: "Opis", moduleId: "obserwacja" };
    assert.deepEqual(loadProfile(), entries["cloud-recognition:profile"]);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("journal persistence reports success only when the browser accepts the write", () => {
  const previousWindow = globalThis.window;
  const values = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.get(key) || null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key),
    },
  };

  try {
    assert.equal(saveJournal([{ id: "saved" }]), true);
    assert.deepEqual(loadJournal(), [{ id: "saved" }]);
    assert.equal(saveObservationDraft({ cloud: "Cumulus" }), true);
    assert.equal(clearObservationDraft(), true);

    globalThis.window.localStorage.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    assert.equal(saveJournal([{ id: "lost" }]), false);
    assert.equal(saveObservationDraft({ cloud: "Cumulus" }), false);
    assert.deepEqual(loadJournal(), [{ id: "saved" }]);

    globalThis.window.localStorage.removeItem = () => {
      throw new Error("SecurityError");
    };
    assert.equal(clearObservationDraft(), false);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("journal drafts cannot overwrite a saved observation or restore an untrusted photo", () => {
  const previousWindow = globalThis.window;
  let raw = null;
  globalThis.window = { localStorage: {
    getItem: () => raw, setItem: (_, value) => { raw = value; }, removeItem: () => { raw = null; },
  } };
  try {
    const unsafe = { id: "original", photo: "data:image/jpeg;base64,aGVsbG8=", createdAt: 1,
      evidence: "Tu jest notatka", date: "2026-02-29", favorite: true, location: [],
      cloud: "constructor", confirmedCloudId: "constructor", hypothesis: {} };
    raw = JSON.stringify(unsafe);
    assert.deepEqual(loadObservationDraft(), { evidence: unsafe.evidence });
    const valid = { date: "2026-12-07", evidence: "Notatka ", cloud: "Cumulus",
      confirmedCloudId: "stratus", location: "Gdynia", confidence: "średnia" };
    assert.equal(saveObservationDraft({ ...unsafe, ...valid }), true);
    assert.deepEqual(JSON.parse(raw), valid);
    assert.deepEqual(loadObservationDraft(), valid);
    assert.equal(saveObservationDraft({ cloud: "Nierozpoznana", date: valid.date, location: " " }), true);
    assert.equal(raw, null);
    for (const bad of [{ date: valid.date }, { evidence: 2 }, [], 43, { location: "x".repeat(161) }]) {
      raw = JSON.stringify(bad);
      assert.equal(loadObservationDraft(), null);
    }
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test("photo feedback stays local, bounded, and fully removable", () => {
  const previousWindow = globalThis.window;
  const values = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.get(key) || null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key),
    },
  };

  try {
    const records = Array.from({ length: 55 }, (_, index) => ({
      helpful: index % 2 === 0,
      candidate: "cumulus",
      createdAt: index,
    }));

    assert.equal(savePhotoFeedback(records), true);
    assert.equal(loadPhotoFeedback().length, 50);
    assert.equal(loadPhotoFeedback()[0].createdAt, 0);
    assert.equal(clearPhotoFeedback(), true);
    assert.deepEqual(loadPhotoFeedback(), []);

    globalThis.window.localStorage.removeItem = () => {
      throw new Error("SecurityError");
    };
    assert.equal(clearPhotoFeedback(), false);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
