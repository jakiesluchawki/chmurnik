import { fieldQuestions as original } from "../data/field-guide.js";

// The old choice combines a halo and a sharp solar disc. WMO §§ 2.3.3.7
// and 2.3.8.1 describe a visible rim in both Cs and St. Give that clue
// equal, weak support for either genus; these weights aren't probabilities.
const sunlight = option => option.id === "halo" ? [
  { ...option, label: "Halo na zdjęciu", description: "Wokół Słońca lub Księżyca widać szeroki pierścień albo jego fragment.",
    signal: "na zdjęciu widać halo" },
  { id: "sharp-disc", label: "Ostry brzeg tarczy bez widocznego halo",
    description: "Na zdjęciu widać wyraźny zarys Słońca przez warstwę chmur.",
    signal: "na zdjęciu tarcza Słońca ma wyraźny brzeg",
    weights: { stratus: 2, cirrostratus: 2, altostratus: -3, nimbostratus: -5 } },
] : [option];

// Keep the same five questions and ids as the packaged guide. Only the
// Pages edition changes the wording and the available light observations.
export const fieldQuestions = /* @__PURE__ */ original.map(question => {
  if (question.id === "shape") return { ...question, prompt: "Jaki ma kształt?",
    help: "Pomiń kolor. Zależy też od oświetlenia." };
  if (question.id === "light") return { ...question,
    help: "Nie patrz wprost na Słońce. Zarys tarczy oceniaj tylko na gotowym zdjęciu. W terenie możesz porównać cienie na chmurze.",
    options: question.options.flatMap(sunlight) };
  return question;
});
