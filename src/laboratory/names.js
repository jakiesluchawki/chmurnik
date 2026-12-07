import { emptyNomenclatureSelection } from "../lib/nomenclature.js";

export const nameStart = { selection: emptyNomenclatureSelection, step: 1, previous: null };

// Start each example where the terms in question can actually be changed.
export function exampleStep(selection) {
  if (selection.originId) return 5;
  if (selection.featureIds.length || selection.accessoryIds.length) return 4;
  if (selection.varietyIds.length) return 3;
  return selection.speciesId ? 2 : 1;
}

export function editName(draft, change, step = draft.step) {
  const selection = typeof change === "function" ? change(draft.selection) : change;
  if (selection === draft.selection && step === draft.step) return draft;
  return { selection, step, previous: { selection: draft.selection, step: draft.step } };
}
