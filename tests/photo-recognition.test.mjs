import test from "node:test";
import assert from "node:assert/strict";
import { widerRecognitionMessage } from "../src/lib/recognition-message.js";

import {
  aggregateCloudFamilies,
  interpretCloudProbabilities,
  recognitionClassIds,
} from "../src/lib/photo-recognition.js";
import {
  buildCloudRecognizerInput,
  captureCloudPhoto,
  discardPhotoPreview,
  isPhotoCaptureCancellation,
  normalizeCapturedPhoto,
  photoCaptureErrorMessage,
} from "../src/lib/native-cloud-recognizer.js";

test("widening the same photo distinguishes changed, overlapping, reversed and missing suggestions", () => {
  const names = ["Cumulus", "Cirrocumulus"];
  assert.match(widerRecognitionMessage(names, names), /z jednego zdjęcia/);
  assert.match(widerRecognitionMessage(names, [...names].reverse()), /innej kolejności/);
  assert.match(widerRecognitionMessage(names, ["Stratus", "Cumulus"]), /pojawia się Cumulus\./);
  assert.match(widerRecognitionMessage(names, ["Stratus"]), /propozycje są inne/);
  assert.match(widerRecognitionMessage([], names), /brakowało/);
  assert.match(widerRecognitionMessage(names, []), /Brak/);
});

test("aggregates genus scores into meteorologically useful families", () => {
  const ranked = recognitionClassIds().map((id) => ({ id, probability: 0 }));
  ranked.find((row) => row.id === "cumulus").probability = 0.43;
  ranked.find((row) => row.id === "cumulonimbus").probability = 0.31;
  ranked.find((row) => row.id === "cirrus").probability = 0.26;

  const families = aggregateCloudFamilies(ranked);
  assert.equal(families[0].id, "convective");
  assert.ok(Math.abs(families[0].posterior - 0.74) < 1e-12);
  assert.ok(Math.abs(
    families[0].probability - (Math.hypot(0.43, 0.31) / (Math.hypot(0.43, 0.31) + 0.26)),
  ) < 1e-12);
  assert.match(families[0].evidence, /kalafiorowej budowy/);
  assert.equal(families[1].id, "high");
  assert.ok(Math.abs(families.reduce((sum, family) => sum + family.probability, 0) - 1) < 1e-12);
  assert.ok(Math.abs(families.reduce((sum, family) => sum + family.posterior, 0) - 1) < 1e-12);
});

test("family evidence resists taxonomic group-size bias without discarding posterior mass", () => {
  const ranked = recognitionClassIds().map((id) => ({ id, probability: 0 }));
  ranked.find((row) => row.id === "cirrus").probability = 0.12;
  ranked.find((row) => row.id === "cirrocumulus").probability = 0.11;
  ranked.find((row) => row.id === "cirrostratus").probability = 0.10;
  ranked.find((row) => row.id === "cumulus").probability = 0.25;

  const families = aggregateCloudFamilies(ranked);
  assert.equal(families[0].id, "convective");
  assert.ok(Math.abs(families.find((family) => family.id === "high").posterior - (0.33 / 0.58)) < 1e-12);
});

test("the real Cumulus atlas result keeps its convective family", () => {
  const result = interpretCloudProbabilities([
    0.02785296, 0.20009825, 0.10292582, 0.11333175, 0.03837440,
    0.04303634, 0.01625477, 0.13692302, 0.26396209, 0.03035391, 0.02688671,
  ]);

  assert.equal(result.ranked[0].id, "cumulus");
  assert.equal(result.leadingFamily.id, "convective");
  assert.ok(result.families.find((family) => family.id === "high").posterior > result.leadingFamily.posterior);
});

test("keeps close genus scores as hypotheses instead of a verdict", () => {
  const result = interpretCloudProbabilities([
    0.12, 0.08, 0.06, 0.05, 0.04, 0.03, 0.04, 0.03, 0.38, 0.15, 0.02,
  ]);

  assert.equal(result.state, "ambiguous");
  assert.equal(result.ranked[0].id, "cumulus");
  assert.equal(result.leadingFamily.id, "convective");
  assert.ok(result.familyMargin > result.margin);
});

test("accepts a genus only when the calibrated margin is decisive", () => {
  const result = interpretCloudProbabilities([
    0.02, 0.01, 0.01, 0.02, 0.01, 0.01, 0.02, 0.01, 0.81, 0.05, 0.03,
  ]);

  assert.equal(result.state, "hypothesis");
  assert.equal(result.ranked[0].id, "cumulus");
});

test("rejects malformed model output", () => {
  assert.throws(() => interpretCloudProbabilities([0.5, 0.5]), /niepełny/);
});

test("sends a native camera file path without a Base64 bridge payload", () => {
  assert.deepEqual(
    buildCloudRecognizerInput({ uri: "file:///tmp/capacitor-camera.jpeg", base64: "unused" }),
    { path: "file:///tmp/capacitor-camera.jpeg" },
  );
});

test("keeps Base64 as a compatibility fallback for injected QA images", () => {
  assert.deepEqual(buildCloudRecognizerInput("aGVsbG8="), { base64: "aGVsbG8=" });
  assert.deepEqual(buildCloudRecognizerInput({ base64String: "aGVsbG8=" }), { base64: "aGVsbG8=" });
  assert.throws(() => buildCloudRecognizerInput({}), /danych zdjęcia/);
});

test("normalizes the new native camera result around its file URI", () => {
  assert.deepEqual(normalizeCapturedPhoto({
    uri: "file:///tmp/capacitor-camera.jpeg",
    webPath: "capacitor://localhost/_capacitor_file_/tmp/capacitor-camera.jpeg",
    thumbnail: "unused",
  }), {
    uri: "file:///tmp/capacitor-camera.jpeg",
    base64: undefined,
    previewUrl: "capacitor://localhost/_capacitor_file_/tmp/capacitor-camera.jpeg",
  });
});

test("keeps the camera thumbnail only as a web compatibility fallback", () => {
  assert.deepEqual(normalizeCapturedPhoto({ thumbnail: "aGVsbG8=" }), {
    uri: undefined,
    base64: "aGVsbG8=",
    previewUrl: "data:image/jpeg;base64,aGVsbG8=",
  });
  assert.throws(() => normalizeCapturedPhoto({}), /nie zwrócił pliku/);
});

test("recognizes native cancellation and explains structured camera errors", () => {
  assert.equal(isPhotoCaptureCancellation({ code: "OS-PLUG-CAMR-0006" }), true);
  assert.equal(isPhotoCaptureCancellation({ code: "OS-PLUG-CAMR-0020" }), true);
  assert.equal(isPhotoCaptureCancellation({ code: "OS-PLUG-CAMR-0010" }), false);
  assert.equal(isPhotoCaptureCancellation({ code: "photo-cancelled" }), true);
  assert.match(photoCaptureErrorMessage({ code: "OS-PLUG-CAMR-0003" }), /z biblioteki.*Ustawieniach/);
  assert.match(photoCaptureErrorMessage({ code: "photo-size-or-format" }), /30 MB/);
  assert.doesNotMatch(photoCaptureErrorMessage({ code: "OS-PLUG-CAMR-0019" }), /0019/);
  assert.doesNotMatch(photoCaptureErrorMessage({ code: "private-name.jpg" }), /private-name/);
});

test("choosing one photo never requests access to the library or camera, even after camera denial", async () => {
  const handles = [];
  const picker = {
    pickPhoto: async () => ({ uri: "file:///tmp/one.jpg", webPath: "local", previewId: "one" }),
    discardPreview: async params => { handles.push(params); },
  };
  const camera = { checkPermissions: async () => ({ camera: "denied" }) };
  await assert.rejects(captureCloudPhoto("camera", { camera, picker }), { code: "OS-PLUG-CAMR-0003" });
  const result = await captureCloudPhoto("photos", { camera: {}, picker });
  assert.equal(result.source, "photos");
  assert.equal(result.previewUrl, "local");
  discardPhotoPreview({ uri: "file:///tmp/unrelated.jpg" }, picker);
  discardPhotoPreview(result, picker);
  assert.deepEqual(handles, [{ previewId: "one" }]);
});

test("camera consent is specific to the shutter and is not requested twice", async () => {
  let answer = "denied", prompts = 0, shots = 0;
  const camera = {
    checkPermissions: async () => ({ camera: prompts ? answer : "prompt" }),
    requestPermissions: async params => {
      assert.deepEqual(params, { permissions: ["camera"] });
      prompts++;
      return { camera: answer };
    },
    takePhoto: async options => {
      shots++;
      assert.equal(options.saveToGallery, false);
      assert.equal(options.includeMetadata, false);
      return { uri: "file:///tmp/photo.jpg", webPath: "local" };
    },
  };
  for (let i = 0; i < 2; i++) {
    await assert.rejects(captureCloudPhoto("camera", { camera }), { code: "OS-PLUG-CAMR-0003" });
  }
  assert.equal(prompts, 1);
  assert.equal(shots, 0);
  answer = "granted";
  assert.equal((await captureCloudPhoto("camera", { camera })).source, "camera");
  assert.equal(shots, 1);
});
