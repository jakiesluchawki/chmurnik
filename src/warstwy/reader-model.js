import { cloudBands, pressureLevels } from "../data/weather-layers.js";
import { pressureSurfaceContext } from "../lib/weather-layers.js";
import { sites } from "./model.js";

export const hours = [9, 12, 15];
export const models = ["A", "B"];
export const points = sites.map((site, i) => ({ ...site, x: site.x / 1983 * 100, y: [68, 34, 65][i] }));
export const clock = hour => String(hour).padStart(2, "0") + ":00";
export const timeLabel = (id, hour) => (id === "rain-thunder" ? clock(hour - 3) + "–" : "") + clock(hour) + " UTC";
export const defaultScene = { place:0, hour:9, model:"A", level:"surface", band:"low", terrain:300 };

// Invented, discrete forecast examples, not an interpolation or a Windy colour scale.
// Each row has three locations. First model A (09, 12, 15 UTC), then B.
const samples = {
  wind: [[8,14,20],[12,16,24],[18,22,32],[10,18,22],[16,23,30],[14,16,24]],
  temperature: [[6,9,0],[16,12,3],[22,17,7],[5,6,-1],[12,10,1],[18,13,3]],
  humidity: [[93,100,66],[64,72,78],[46,62,70],[97,85,79],[82,86,72],[63,68,84]],
  low: [[60,80,10],[40,50,20],[20,10,0],[80,75,30],[70,55,25],[40,20,10]],
  medium: [[20,30,30],[30,40,60],[10,30,70],[40,60,55],[50,60,40],[20,50,65]],
  high: [[30,10,40],[60,80,70],[80,90,90],[20,35,65],[30,40,65],[50,70,80]],
  "cloud-base": [[600,0,500],[900,300,800],[1400,800,null],[400,150,300],[550,200,600],[950,650,850]],
  "cloud-tops": [[3300,4500,5100],[4500,6100,6800],[5100,7400,8300],[3700,5100,5500],[4000,4700,6200],[4800,5500,6900]],
  "rain-thunder": [[0,2,4],[3,6,9],[0,1,7],[1,1,0],[2,4,8],[4,9,12]],
  cape: [[100,150,0],[650,450,100],[1600,1250,350],[50,200,50],[400,600,200],[750,1100,450]],
};

// The height in this exercise is a standard-atmosphere approximation. We
// never extrapolate a value into ground or show the mask as a calm wind.
const profiles = {
  wind: { 1000:[6,8,10], 925:[16,19,23], 850:[30,24,28], 700:[42,44,48], 500:[52,57,58], 300:[84,91,97] },
  temperature: { 1000:[6,6,6], 925:[10,9,8], 850:[7,7,6], 700:[-3,-3,-4], 500:[-20,-21,-21], 300:[-48,-49,-50] },
  humidity: { 1000:[96,94,93], 925:[72,77,85], 850:[52,65,68], 700:[68,58,50], 500:[41,45,33], 300:[25,19,22] },
};
const shifts = {
  wind:[0,4,8,-2,7,3], temperature:[0,3,5,-2,1,3], humidity:[0,-6,-12,3,-2,-5],
};
const fills = ["#1871bd","#159578","#e7a12d","#c03865"];
const clouds = ["#196bb0","#458b98","#9481ad","#582778"];
const rain = ["#686075","#2478bd","#117663","#a33170"];
export const fields = {
  wind: { units:"kt", meaning:"prędkość wiatru w węzłach", near:10, edges:[10,20,30], colors:fills },
  temperature: { units:"°C", meaning:"temperatura powietrza", near:2, edges:[0,10,20], colors:fills },
  humidity: { units:"%", meaning:"wilgotność względna", near:2, edges:[50,70,90], colors:clouds },
  "cloud-bands": { units:"%", meaning:"pokrycie nieba w tym piętrze", edges:[25,50,75], colors:clouds },
  "cloud-base": { units:"m", meaning:"podstawa nad gruntem modelu", reference:"nad gruntem (AGL)", edges:[200,500,1000], colors:[...fills].reverse() },
  "cloud-tops": { units:"m", meaning:"wierzchołki nad poziomem morza", reference:"nad morzem (MSL)", edges:[4000,5000,7000], colors:clouds },
  "rain-thunder": { units:"mm", meaning:"suma opadu za 3 godziny", reference:"suma za 3 godz.", edges:[1,3,7], colors:rain },
  cape: { units:"J/kg", meaning:"energia dostępna dla konwekcji (CAPE)", reference:"profil atmosfery", edges:[200,500,1000], colors:fills },
};

export function legend(id) {
  const { colors, edges } = fields[id];
  return colors.map((color, i) => ({
    color, label: i === 0 ? (edges[0] === 1 ? "0" : "< " + edges[0])
      : i === edges.length ? "≥ " + edges[i - 1] : edges[i - 1] + "–" + (edges[i] - 1),
  }));
}

export function reference(id, { level, band }) {
  const field = fields[id];
  if (field.near) return level === "surface" ? field.near + " m nad gruntem" : level + " hPa";
  if (id === "cloud-bands") return cloudBands[band].label + " chmury";
  return field.reference;
}

export function readMap(id, scene, place = scene.place) {
  const { hour, level, model, band } = scene;
  const row = hours.indexOf(hour) + models.indexOf(model) * hours.length;
  const site = points[place];
  const ground = place === 0 && fields[id].near ? scene.terrain : site.ground;
  const pressure = fields[id].near && level !== "surface" ? pressureSurfaceContext(level, ground) : null;
  const value = pressure
    ? pressure.intersectsTerrain ? null : profiles[id][level][place] + shifts[id][row]
    : samples[id === "cloud-bands" ? band : id][row][place];
  const index = value === null ? -1 : fields[id].edges.filter(edge => value >= edge).length;
  const units = fields[id].units;
  const label = value === null ? "Brak danych" : value + (units === "%" ? "" : " ") + units;
  return { place, site, ground, pressure, value, label, index, color:fields[id].colors[index],
    time:timeLabel(id, hour), model, reference:reference(id, scene) };
}

export function describeMap(id, scene) {
  const { site, ground, pressure, value, label } = readMap(id, scene);
  if (pressure?.intersectsTerrain) return "W tym przykładzie " + pressure.pressure + " hPa wypada " +
    (pressure.agl === 0 ? "równo z gruntem" : "pod ziemią") + ". Brakuje odczytu w powietrzu. Ukośne pasy nie oznaczają zera.";
  if (value === null) return "Model nie podał tu podstawy. To nie jest ani 0 m, ani gwarancja bezchmurnego nieba.";
  if (pressure) return "Poziom ciśnienia wypada tu około " + pressure.altitude + " m n.p.m. To około " +
    pressure.agl + " m nad terenem (" + ground + " m n.p.m.). W rzeczywistości jego wysokość się zmienia.";
  switch (id) {
    case "wind": return "To wiatr 10 m nad gruntem, nie porywy. 1 węzeł (kt) to 1,852 km/h. Tutaj to około " +
      Math.round(value * 1.852) + " km/h.";
    case "temperature": return "To temperatura powietrza 2 m nad gruntem, a nie temperatura podłoża.";
    case "humidity": return "Wilgotność mówi, jak blisko nasycenia jest powietrze w tej temperaturze. To nie jest szansa na deszcz.";
    case "cloud-bands": return cloudBands[scene.band].label + " chmury (" + cloudBands[scene.band].range +
      ") zajmują tu " + label + " nieba. Inne piętra mogą się z nimi pokrywać.";
    case "cloud-base": return "Podstawa " + site.over + " jest na wysokości " + (ground + value) +
      " m n.p.m. (" + ground + " m terenu + " + label + " nad nim).";
    case "cloud-tops": return "Tutaj wysokość liczymy od poziomu morza. Nie zakładaj, że podstawa i wierzchołek należą do tej samej chmury.";
    case "rain-thunder": return "Suma z całego przedziału. Nie mówi, kiedy w tym czasie padało ani czy były wyładowania.";
    case "cape": return "Dżule na kilogram opisują zapas energii dla wznoszącego się powietrza. Nie mówią, czy powietrze zacznie się unosić.";
  }
}

export const levels = ["surface", ...Object.keys(pressureLevels).map(Number).sort((a,b) => b - a)];
