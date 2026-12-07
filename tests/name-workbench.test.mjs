import test from "node:test";
import assert from "node:assert/strict";
import { editName, exampleStep, nameStart } from "../src/laboratory/names.js";
import { evaluateNomenclature, nomenclaturePresets } from "../src/lib/nomenclature.js";

test("the name examples open on the step with the relevant evidence", () => {
  const cases = {
    "layered-altocumulus": [3, "valid"],
    "variety-conflict": [3, "conflict"],
    "mother-cloud": [5, "needs-evidence"],
    contrail: [5, "valid"],
  };
  for (const { id, selection } of nomenclaturePresets) {
    const example = editName(nameStart, selection, exampleStep(selection));
    assert.deepEqual([example.step, evaluateNomenclature(example.selection).status], cases[id]);
  }
  assert.equal(exampleStep(nameStart.selection), 1);
  assert.equal(exampleStep({ ...nameStart.selection, speciesId: "stratiformis" }), 2);
  assert.equal(exampleStep({ ...nameStart.selection, featureIds: ["virga"] }), 4);
  assert.equal(exampleStep({ ...nameStart.selection, accessoryIds: ["pannus"] }), 4);
});

test("repair and reset keep exactly one previous step, without mutating a sample", () => {
  const mistake = nomenclaturePresets.find(item => item.id === "variety-conflict");
  const example = editName(nameStart, mistake.selection, 3);
  const repaired = editName(example, value => ({ ...value, varietyIds: ["opacus"] }));
  assert.equal(evaluateNomenclature(repaired.selection).status, "valid");
  assert.equal(evaluateNomenclature(repaired.previous.selection).status, "conflict");
  assert.deepEqual(mistake.selection.varietyIds, ["translucidus", "opacus"]);
  assert.equal(repaired.previous.step, 3);
  assert.equal(editName(repaired, current => current), repaired);
  const reset = editName(repaired, nameStart.selection, 1);
  assert.equal(reset.selection, nameStart.selection);
  assert.deepEqual(reset.previous, { selection: repaired.selection, step: 3 });
  assert.equal(nameStart.previous, null);
});
