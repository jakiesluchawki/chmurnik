import { validIndex, reportFields } from "./language.js";

// Always rebuild the decoded groups (including their translated descriptions)
// in the target language. Never trust a copied result or a sample label.
export function reopenReader(input, samples, decode) {
  const view = reportFields(input) || {
    text: samples[0].report, opened: true, example: true, segment: 0, token: 0,
  };
  const sample = view.example && samples.find(item => item.report === view.text);
  const example = sample ? sample.synthetic === false ? "provided" : "synthetic" : null;
  let result = null, error = "";
  if (view.opened) {
    try { result = decode(view.text); } catch (failure) { error = failure.message; }
  }
  const segment = validIndex(view.segment, result?.segments?.length || 0);
  return { text: view.text, result, error, example, segment, token: result ? view.token : 0 };
}
