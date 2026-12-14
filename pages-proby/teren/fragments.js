import { examples } from "../../src/laboratory/metar/examples.js";

// The highlighted pieces, in order, rebuild the group's exact sample code.
const guide = {
  time: [
    ["29", " to dzień miesiąca, "], ["0845", " to godzina 08:45. "],
    ["Z", " oznacza czas UTC, wspólny dla całego świata."],
  ],
  wind: [
    ["070", " mówi, skąd wieje wiatr. "], ["07", " to średnia prędkość, a "],
    ["G18", " to porywy do 18\u00a0węzłów\u00a0("], ["KT", ")."],
  ],
  visibility: [
    ["1500", "\u00a0metrów to półtora kilometra. Gdy widzisz 9999, widzialność wynosi co najmniej 10\u00a0km."],
  ],
  layer: [
    ["SCT", " oznacza, że chmury zakrywają 3 lub 4 z\u00a08 części nieba. "],
    ["003", " to wysokość podstawy w\u00a0setkach stóp: 300\u00a0stóp nad lotniskiem."],
  ],
  air: [
    ["23", " to temperatura powietrza, a "], ["/17", " oznacza punkt rosy 17°C. M przed liczbą oznacza minus."],
  ],
  pressure: [
    ["Q", " oznacza, że ciśnienie podano w\u00a0hektopaskalach (hPa). "],
    ["0988", " przeczytaj bez początkowego zera."],
  ],
};

export const fragments = [
  ["time", "Dzień i godzina", ["UTC"]],
  ["wind", "Wiatr", ["poryw", "węzły"]],
  ["visibility", "Widzialność", []],
  ["layer", "Zachmurzenie", ["SCT"]],
  ["air", "Temperatura powietrza", ["punkt rosy"]],
  ["pressure", "Ciśnienie QNH", ["QNH"]],
].map(([id, label, aliases]) => {
  const { code, reading, observation } = examples[id];
  return {
    id, label, aliases, code: code.join(""),
    reading: id === "air" || id === "time" ? observation : reading,
    parts: guide[id],
  };
});

export function selectedFragment(group) {
  return fragments.find(row => row.id === group) || fragments.find(row => row.id === "wind");
}
