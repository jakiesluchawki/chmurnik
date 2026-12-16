import { windComponents, apparentWind } from "../src/lib/wind.js";
import { layerCanSetCeiling } from "../pages-nowy/review/sky.js";

export const tracks = [
  ["spl","growth","drift"], ["ppl","layers","runway"],
  ["atpl","taf","radar"], ["sail","wind","gust"],
];
export const home = "#/atlas/loty";
export const address = id => "#/atlas/trening/"+id;
export const exerciseIds = tracks.flatMap(row=>row.slice(1));
export const exercises = {
  growth: ["Rozwój kłębu","Cloud growth",0,2,1,1],
  drift: ["Dryf powietrza","Air parcel drift",5,30,5,15],
  layers: ["Która warstwa wyznacza pułap?","Which layer sets the ceiling?",0,2,1,1],
  runway: ["Wiatr względem pasa","Wind across a runway",0,345,15,240],
  taf: ["Okna prognozy TAF","TAF time windows",16,23,1,20],
  radar: ["Ruch echa radarowego","Tracking radar echoes",0,2,1,1],
  wind: ["Wiatr na pokładzie","Wind on deck",0,12,1,6],
  gust: ["Porywy na wodzie","Gusts on the water",0,3,1,2],
};
export const gusts=[[9,14],[11,19],[15,27],[12,21]];
export const covers=["FEW","SCT","BKN"];
// All scene settings are public, fictional numbers. Keep the answer,
// hints, session and completion records out of language links.
export const choicesByTopic = {
  drift: [6,12,24], layers: [2800,19000,20000],
  runway: [10,15,20], wind: [0,90,180,270],
};
const defaults={drift:12,layers:2800,runway:15,wind:90};
export function initialConditions(id, code) {
  if (!exerciseIds.includes(id)) return null;
  const [,,min,max,step,start]=exercises[id];
  const fallback={setting:start, other:defaults[id]};
  if (typeof code !== "string" || !/^\d{1,3}(?:-\d{1,5})?$/.test(code)) return fallback;
  const [setting,other]=code.split("-").map(Number);
  if (setting<min || setting>max || (setting-min)%step) return fallback;
  if (choicesByTopic[id] ? !choicesByTopic[id].includes(other) : other!==undefined) return fallback;
  return {setting,other};
}
export function sceneAddress(id,setting,other) {
  const raw=String(setting)+(other===undefined?"":"-"+other);
  const checked=initialConditions(id,raw);
  if (!checked || checked.setting!==setting || checked.other!==other) return null;
  return address(id)+(setting===exercises[id][5]&&other===defaults[id]?"":"/ustaw/"+raw);
}
export const skyFrames=["humilis","mediocris","congestus"];
export const radarFrames=["14:00","14:05","14:10"];
// An actual NE track on the north-up sketch, including equal grid steps.
export const radarPositions=[[92,153],[142,103],[192,53]];
export function exerciseResult(id,v,other) {
  switch(id) {
    case "growth": return {answer:v,plate:skyFrames[v]};
    case "drift": {
      const distance=other*v/60;
      return {distance,answer:distance<3?0:distance===3?1:2};
    }
    case "layers": {
      const cover=covers[v];
      const upper=choicesByTopic.layers.includes(other)?other:defaults.layers;
      const upperCode="BKN"+String(upper/100).padStart(3,"0");
      const answer=layerCanSetCeiling(cover,1000)?0:layerCanSetCeiling("BKN",upper)?1:2;
      return {answer,cover,upper,upperCode};
    }
    case "runway": {
      const {headwind,crosswind}=windComponents(v,other,270);
      return {headwind,crosswind,answer:crosswind<0?0:crosswind>0?2:1};
    }
    case "taf": return {answer:v<18||v>=22?0:v<20?1:2};
    case "radar": return {answer:v,point:radarPositions[v]};
    case "wind": {
      const wind=apparentWind(other,10,0,v);
      return {...wind,answer:wind.speed<9.999?0:wind.speed>10.001?2:1};
    }
    case "gust": {
      const [mean,gust]=gusts[v];
      return {mean,gust,answer:gust-mean<8?0:gust-mean===8?1:2};
    }
  }
}

const progressKey = "weather-practice:v1";
export function readProgress(store) {
  try {
    const ids=JSON.parse(store.getItem(progressKey));
    return new Set(Array.isArray(ids) ? ids.filter(id=>exerciseIds.includes(id)) : []);
  } catch { return new Set(); }
}
export function complete(store,visited,id) {
  const next=new Set(visited);
  if (!exerciseIds.includes(id)) return next;
  next.add(id);
  try { store.setItem(progressKey,JSON.stringify([...next])); } catch { /* tab storage is optional */ }
  return next;
}
