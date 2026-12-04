import assert from "node:assert/strict";
import test from "node:test";
import {
  confirmedGenera,
  normalizeObservation,
  observationFromRecognition,
  observationTitle,
  savedHypothesisMessage,
  parseObservationBackup,
  postcardCaption,
  serializeObservationBackup,
} from "../src/lib/observations.js";
import { serializeJournalBackup } from "../src/lib/journal.js";

const legacy = {
  id: "legacy-1",
  date: "2026-08-23",
  location: "Gdynia",
  cloud: "Cumulus",
  confidence: "wysoka",
  evidence: "Flat base",
  createdAt: 1782000000000,
  photo: "data:image/jpeg;base64,aGVsbG8=",
};

test("legacy backups migrate without treating a hypothesis as user confirmation", () => {
  const entries = parseObservationBackup(serializeJournalBackup([legacy]));
  assert.equal(entries[0].photo, legacy.photo);
  assert.equal(entries[0].cloud, "Cumulus");
  assert.equal(entries[0].confirmedCloudId, null);
  assert.deepEqual(confirmedGenera(entries), []);
});

test("recognition creates a savable observation without forcing a location or notes", () => {
  const entry = observationFromRecognition(
    {
      state: "uncertain",
      modelVersion: "3.0-ensemble",
      leadingFamily: { label: "Kłębiaste" },
      ranked: [
        { id: "cumulus", probability: 0.5 },
        { id: "clear_sky", probability: 0.3 },
      ],
    },
    new Date("2026-08-26T10:00:00Z"),
    "capture-1",
  );
  assert.equal(entry.location, "");
  assert.equal(entry.evidence, "");
  assert.equal(entry.hypothesis.modelVersion, "3.0-ensemble");
  assert.equal(entry.hypothesis.candidates.length, 1);
  assert.equal(entry.confirmedCloudId, null);
  assert.deepEqual(
    parseObservationBackup(serializeObservationBackup([entry])),
    [entry],
  );
});

test("collection completion requires an explicit cloud and deduplicates genera", () => {
  const first = normalizeObservation({
    ...legacy,
    confirmedCloudId: "cumulus",
  });
  assert.deepEqual(
    confirmedGenera([
      first,
      { ...first, id: "copy" },
      normalizeObservation(legacy),
    ]),
    ["cumulus"],
  );
  assert.throws(() =>
    normalizeObservation({ ...legacy, confirmedCloudId: "cloud" }),
  );
});

test("backup parsing validates both metadata and photos without allowing external URIs", () => {
  const entry = normalizeObservation(legacy);
  assert.throws(() =>
    serializeObservationBackup([{ ...entry, photo: "file:///etc/passwd" }]),
  );
  assert.throws(() =>
    parseObservationBackup(
      '{"kind":"chmurnik-observations","version":99,"entries":[]}',
    ),
  );
  assert.throws(
    () => parseObservationBackup(serializeObservationBackup([entry, entry])),
    /powtórzone/,
  );
  assert.throws(() =>
    normalizeObservation({
      ...entry,
      hypothesis: { candidates: [{ id: "cumulus", probability: 9 }] },
    }),
  );
});

test("postcards exclude personal notes, location and model metadata by default", () => {
  const entry = normalizeObservation({
    ...legacy,
    location: "Private coordinates",
    evidence: "Private note",
    confirmedCloudId: "cumulus",
  });
  const caption = postcardCaption(entry);
  assert.deepEqual(Object.keys(caption).sort(), ["date", "status", "title"]);
  assert.equal(caption.status, "Rozpoznanie autora obserwacji");
  assert.ok(!JSON.stringify(caption).includes("Private"));
});

test("clear-sky refusal never stores tiny cloud scores as proposed identifications", () => {
  const entry = observationFromRecognition({
    state: "clear",
    leadingFamily: { id: "clear", label: "Bezchmurne" },
    ranked: [
      { id: "clear_sky", probability: 0.98 },
      { id: "cumulus", probability: 0.01 },
    ],
  });
  assert.deepEqual(entry.hypothesis.candidates, []);
  assert.equal(entry.confirmedCloudId, null);
});

test("uncertain clear-leading results stay unnamed in the saved observation and postcard", () => {
  const entry = observationFromRecognition({
    state: "ambiguous", modelVersion: "selected-region-experimental",
    leadingFamily: { id: "clear", label: "Bezchmurne niebo" },
    ranked: [{ id: "clear_sky", probability: .98 }, { id: "cumulus", probability: .01 }],
  });
  assert.deepEqual(entry.hypothesis.candidates, []);
  assert.equal(entry.hypothesis.family, "Rodzaj chmury nierozstrzygnięty");
  assert.equal(entry.confirmedCloudId, null);
  assert.equal(postcardCaption(entry).title, "Obserwacja bez rozpoznania");
  assert.deepEqual(parseObservationBackup(serializeObservationBackup([entry])), [entry]);
});

test("old uncertain family labels stay in the backup but cannot become a confident title", () => {
  const entry = normalizeObservation({ ...legacy, hypothesis: {
    state: "uncertain", family: "Piętro średnie", modelVersion: "old-model",
    candidates: [{ id: "altostratus", probability: .28 }],
  } });
  assert.equal(observationTitle(entry), "Obserwacja bez rozpoznania");
  assert.match(savedHypothesisMessage(entry.hypothesis), /nie rozstrzygnął/);
  assert.equal(entry.hypothesis.family, "Piętro średnie");
  assert.deepEqual(parseObservationBackup(serializeObservationBackup([entry])), [entry]);
  assert.equal(observationTitle({ ...entry, confirmedCloudId: "cumulus" }), "Cumulus");
});

test("saved messages distinguish clear sky, suggestions, abstention and empty manual entries", () => {
  assert.match(savedHypothesisMessage({ state: "clear", candidates: [] }), /Nie wyklucza/);
  assert.match(savedHypothesisMessage({ state: "ambiguous", candidates: [] }), /nie podał rodzaju/);
  assert.match(savedHypothesisMessage({ state: "hypothesis", candidates: [{ id: "cumulus" }] }), /nie potwierdzone/);
  assert.equal(observationTitle({ cloud: "Nierozpoznana", hypothesis: null }), "Moja obserwacja");
  assert.equal(observationTitle({ hypothesis: { state: "clear", family: "stara etykieta" } }), "Bez wyraźnych chmur");
});
test("saved selection survives backup, editing and unknown fields without changing the note", () => {
  const frame = { x: .25, y: .1, width: .3, height: .4 };
  const entry = normalizeObservation({ ...legacy, frame: { ...frame, extra: "untrusted" } });
  const [restored] = parseObservationBackup(serializeObservationBackup([entry]));
  assert.deepEqual(restored.frame, frame);
  assert.deepEqual(normalizeObservation({ ...restored, date: "2026-01-01" }).frame, frame);
  assert.equal(restored.evidence, legacy.evidence);
  assert.throws(() => normalizeObservation({ ...legacy, frame: { ...frame, y: .9 } }), RangeError);
  assert.equal(normalizeObservation(legacy).frame, undefined);
});
