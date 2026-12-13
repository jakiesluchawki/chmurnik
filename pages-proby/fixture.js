import { clouds } from "../src/data/clouds.js";
import { cloudComparisonCandidates, interpretCloudProbabilities } from "../src/lib/photo-recognition.js";
import { recognitionMessage } from "../src/lib/recognition-message.js";
import { prepareRecognitionRegion, squareRegionForProposal } from "../src/lib/photo-frame.js";

// The existing UI example only. Never import the camera bridge or ask for an image.
export const probabilities = [0.05, 0.04, 0.03, 0.04, 0.03, 0.02, 0.03, 0.02, 0.56, 0.16, 0.02];
export const proposal = { x: .15, y: .2, width: .35, height: .4 };
export const result = { ...interpretCloudProbabilities(probabilities), modelVersion: "qa-fixture" };
export const candidates = cloudComparisonCandidates(result)
  .map(item => ({ ...item, cloud: clouds.find(c => c.id === item.id) }));
export const message = recognitionMessage(result, candidates[0].cloud);
export const original = candidates[0].cloud.images.find(img => img.id === "cumulus-golden-meadows");
export const url = src => "/chmurnik/" + src;

export async function crop() {
  const img = new Image();
  img.src = url(original.src);
  await img.decode();
  const region = squareRegionForProposal(img.naturalWidth, img.naturalHeight, proposal);
  return (await prepareRecognitionRegion(img.src, region)).previewUrl;
}
