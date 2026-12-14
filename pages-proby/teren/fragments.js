import { examples } from "../../src/laboratory/metar/examples.js";

// Keep the sample groups and their searchable names tied to the station's examples.
export const fragments = [
  ["time", "Dzień i godzina", ["UTC"]],
  ["wind", "Wiatr", ["poryw", "węzły"]],
  ["visibility", "Widzialność", []],
  ["layer", "Zachmurzenie", ["SCT"]],
  ["air", "Temperatura powietrza", ["punkt rosy"]],
  ["pressure", "Ciśnienie QNH", ["QNH"]],
].map(([id, label, aliases]) => {
  const { code, reading, observation, how } = examples[id];
  return {
    id, label, aliases, code: code.join(""),
    reading: id === "air" || id === "time" ? observation : reading,
    how: id === "air"
      ? "Przed ukośnikiem odczytaj temperaturę powietrza, za nim temperaturę punktu rosy. Litera M przed liczbą oznacza minus."
      : id === "time"
        ? "Pierwsze dwie cyfry to dzień miesiąca. Kolejne cztery podają godzinę i minuty. Litera Z oznacza czas UTC."
        : how,
  };
});

export function selectedFragment(group) {
  return fragments.find(row => row.id === group) || fragments.find(row => row.id === "wind");
}
