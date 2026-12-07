import { ground, heightReading, levels, metres } from "./height.js";

const degrees = value => String(value).replace(".", ",") + "°";
const choice = (label, options) => ({ label, options });
const dial = (label, min, max, step, format, ends) => ({ label, min, max, step, format, ends });

export const controls = {
  tecza: {
    sun: dial("Słońce za plecami", 0, 60, 1, degrees, ["Horyzont", "Wysoko"]),
    rain: choice("Przed obserwatorem", ["Bez kropli", "Kurtyna deszczu"]),
    second: choice("Pokaż na schemacie", ["Pierwszy łuk", "Oba łuki"]),
  },
  virga: {
    life: dial("Czas do wyparowania", 20, 200, 5, n => n + " s", ["Szybciej", "Wolniej"]),
    wind: dial("Wiatr w poprzek kadru", -4, 4, 1, n => n === 0 ? "Cisza" :
      Math.abs(n) + " m/s " + (n > 0 ? "w prawo" : "w lewo"), ["W lewo", "W prawo"]),
  },
  opad: {
    middle: choice("W środku drogi", ["Mróz", "Ciepła warstwa"]),
    bottom: choice("Tuż nad ziemią", ["Ciepło", "Krótko na mrozie", "Długo na mrozie"]),
  },
  halo: {
    medium: choice("W świetle Księżyca", ["Czyste niebo", "Kryształki lodu", "Kropelki wody"]),
    size: dial("Wielkość kropelek", 1, 7, 1, n => [
      "Najmniejsze", "Bardzo małe", "Małe", "Pośrednie", "Większe", "Duże", "Największe",
    ][n - 1], ["Drobniejsze", "Większe"]),
  },
  wysokosc: {
    terrain: dial("Wysokość terenu", ground.min, ground.max, ground.step, n => metres(n) + " n.p.m.", ["Morze", "2200 m"]),
    level: choice("Poziom ciśnienia", levels.map(value => value + " hPa")),
  },
};

export const defaults = {
  tecza: { sun: 12, rain: 1, second: 0 },
  virga: { life: 75, wind: 2 },
  opad: { middle: 1, bottom: 1 },
  halo: { medium: 1, size: 3 },
  wysokosc: { terrain: 300, level: levels.indexOf(850) },
};

export function validSetting(control, value) {
  return Number.isInteger(value) && (control.options
    ? value >= 0 && value < control.options.length
    : value >= control.min && value <= control.max && (value - control.min) % control.step === 0);
}

export function validInputs(id, input) {
  if (!Object.hasOwn(controls, id) || !input || typeof input !== "object" || Array.isArray(input)) return false;
  const fields = Object.entries(controls[id]);
  return Object.keys(input).length === fields.length && fields.every(([key, control]) =>
    Object.hasOwn(input, key) && validSetting(control, input[key]));
}

export function visibleKeys(id, input) {
  return Object.keys(controls[id]).filter(key =>
    (key !== "size" || input.medium === 2) && (key !== "second" || input.rain === 1));
}

export function settingsLabel(id, input) {
  return visibleKeys(id, input).map(key => {
    const control = controls[id][key];
    return control.options ? control.options[input[key]] : control.label + ": " + control.format(input[key]);
  }).join(" · ");
}

export function sameScene(id, first, second) {
  return Boolean(first && second && visibleKeys(id, first).every(key => first[key] === second[key]));
}

export function rainbow({ sun, rain, second }) {
  // Angular elevations of the outer edges, relative to a flat horizon.
  const primary = 42 - sun;
  const secondary = 54 - sun;
  const arc = elevation => elevation > 0 ? degrees(elevation) + " nad horyzontem"
    : elevation === 0 ? "na horyzoncie" : degrees(-elevation) + " pod horyzontem";
  if (!rain) return { primary: null, secondary: null, title: "Nie ma łuku", detail: "Brak oświetlonych kropli przed obserwatorem." };
  return {
    primary, secondary: second ? secondary : null,
    title: "Pierwszy łuk: " + arc(primary),
    detail: second ? "Drugi łuk: " + arc(secondary) + "." :
      "Słońce za plecami: " + degrees(sun) + ". Przed tobą pada deszcz.",
  };
}

export const cloudBase = 600;
export const fallSpeed = 5;
export const fallSeconds = cloudBase / fallSpeed;

export function rainTrail({ life, wind }) {
  // A single representative drop, deliberately constant velocities.
  const time = Math.min(life, fallSeconds);
  const height = cloudBase - fallSpeed * time;
  const drift = time * wind;
  const title = height > 0 ? "Krople znikają " + height + " m nad ziemią"
    : life === fallSeconds ? "Na granicy: ostatnia woda znika przy ziemi" : "Deszcz dociera do ziemi";
  const lateral = drift === 0 ? "pionowo" : Math.abs(drift) + " m " + (wind > 0 ? "w prawo" : "w lewo");
  return { time, height, drift, reaches: life > fallSeconds, title, detail: "Opadanie: " + time + " s · Znoszenie: " + lateral + "." };
}

// Heights are fractions of the illustrated fall, NOT a calibrated temperature profile.
// The four profiles stipulate complete melting or refreezing where there is enough time.
export function winter({ middle, bottom }) {
  const lowerStart = [0.58, 0.81, 0.5][bottom];
  const type = !bottom ? "rain" : !middle ? "snow" : bottom === 1 ? "freezing" : "pellets";
  const [title, detail] = {
    snow: ["Śnieg", "Płatek pozostaje zamarznięty aż do ziemi."],
    rain: ["Deszcz", "Na podłoże cieplejsze niż 0°C spada ciekła woda."],
    freezing: ["Marznący deszcz", "Przechłodzona kropla zamarza na zimnej powierzchni."],
    pellets: ["Deszcz lodowy", "Ziarno lodu powstaje już w powietrzu."],
  }[type];
  return { type, title, detail, lowerStart, middleStart: 0.22, middle, bottom };
}

export function phaseAt(profile, progress) {
  const { type, middleStart, lowerStart, middle } = profile;
  const meltAt = middle ? (middleStart + lowerStart) / 2 : (lowerStart + 1) / 2;
  if (type === "snow" || progress < meltAt) return "snow";
  if (type === "pellets" && progress >= (lowerStart + 1) / 2) return "ice";
  if (type === "freezing" && progress >= lowerStart) return progress >= 1 ? "glaze" : "cold";
  return "water";
}

export function moonRing({ medium, size }) {
  if (!medium) return { radius: null, title: "Księżyc bez pierścienia", detail: "W tym przykładzie nie ma chmury na drodze światła." };
  if (medium === 1) return { radius: 22, title: "Halo o promieniu 22°", detail: "Szeroki pierścień. Czerwonawy brzeg jest po wewnętrznej stronie." };
  // Illustrative examples within the WMO's usual <= 5° first-ring diameter.
  const radius = 2.5 - (size - 1) * 0.25;
  return { radius, title: "Wieniec o promieniu " + degrees(radius),
    detail: "Pierwsza czerwonawa obwódka ma tu średnicę " + degrees(2 * radius) + "." };
}

const models = { tecza: rainbow, virga: rainTrail, opad: winter, halo: moonRing, wysokosc: heightReading };
export function observe(id, input) {
  if (!validInputs(id, input)) throw new TypeError("Nieprawidłowe warunki doświadczenia.");
  return models[id](input);
}
