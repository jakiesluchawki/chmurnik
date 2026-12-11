import test from "node:test";
import assert from "node:assert/strict";
import {
  altitudeY, celsius, cloudReading, covered, dragAltitude, humidityReading, initialModels, layerReading,
  nearestPoint, pressures, rainReading, sites, storms, temperatureReading, topsReading, windReading,
} from "../src/warstwy/model.js";
import { topics, readings, topicFor, nextTopic } from "../src/warstwy/chapters.js";
import { startStep, instruction } from "../src/warstwy/guided.js";
import { exercises, grade } from "../src/warstwy/cases.js";
import {
  changeTrial, initialRecord, loadBook, practiceSummary, readRecord, revisit, score, storageKey, switchMode, validModel,
} from "../src/warstwy/progress.js";

const ids = topics.map(t => t.id);
const answers = {
  "cloud-base": [{ place: 1 }, { base: 1100 }, { place: 2 }],
  wind: [{ place: 2 }, { level: "700" }, { level: "surface" }],
  "cloud-tops": [{ datum: "same" }, { roof: 2700 }, { selection: "gap" }],
  "cloud-bands": [{ offset: 7 }, { offset: 0 }, { offset: 3 }],
  temperature: [{ altitude: 600 }, { altitude: 900 }, { period: 1 }],
  humidity: [{ temperature: 10 }, { temperature: 8 }, { temperature: 12 }],
  "rain-thunder": [{ gauge: true }, { storm: 1 }, { end: 15 }],
  cape: [{ place: 1 }, { place: 0 }, { revealed: true }],
};
const roundTrip = record => readRecord(record.id, JSON.stringify(record));

test("eight independent workshops, separate keys, online references and one closed loop", () => {
  assert.equal(new Set(ids).size, 8);
  assert.deepEqual(Object.keys(initialModels).sort(), [...ids].sort());
  assert.deepEqual(Object.keys(exercises).sort(), [...ids].sort());
  assert.equal(new Set(ids.map(storageKey)).size, ids.length);
  assert.equal(topicFor("unknown").id, ids[0]);
  for (const [i,t] of topics.entries()) {
    assert.equal(nextTopic(t.id).id, ids[(i+1)%ids.length]);
    assert.ok(t.citations.length >= 2 && t.citations.every(id => /^https:\/\//.test(readings[id].url)));
    assert.equal(new Set(t.pro).size, 3);
    assert.ok(t.paragraphs.length >= 3 && t.recall.length === 2);
    assert.ok(validModel(t.id, initialModels[t.id]));
    assert.deepEqual(roundTrip(initialRecord(t.id)), initialRecord(t.id));
  }
});

test("profile alignment, boundary sites, no fictitious below-ground cloud bases", () => {
  assert.equal(nearestPoint(-1), 0);
  assert.equal(nearestPoint(1983), 2);
  assert.throws(() => layerReading(300,720,720), RangeError);
  assert.throws(() => layerReading(300,1260,720), RangeError);
  assert.deepEqual([299,300,301,600,601].map(h => layerReading(h,300,600).side),
    ["below","bottom","within","top","above"]);
  for (const [place,site] of sites.entries()) {
    assert.equal(nearestPoint(site.x), place);
    assert.ok(Math.abs(altitudeY(site.ground) - [565,488,295][place]) < 0.2);
    const r = cloudReading({place,base:720});
    assert.equal(r.side, ["below","within","above"][place]);
    assert.equal(r.clearance, [420,0,1140][place]);
    for (let base = 300; base <= 2600; base += 20) {
      const row = cloudReading({place,base});
      assert.equal(row.baseAGL, site.ground > base ? null : base - site.ground);
      assert.equal(row.top - row.base, 540);
      assert.equal(row.clearance, Math.max(site.ground - base - 540, base - site.ground, 0));
      assert.ok(altitudeY(row.top) > 0 && altitudeY(base) > altitudeY(row.top));
      assert.equal(validModel("cloud-base", {place, base, camera:true}), base === 720);
    }
  }
});

test("direct grips invert the calibrated scale across screen sizes, without jumping", () => {
  for (const height of [109,145,286,515,793]) {
    for(const [a,low,high,tick] of [[720,300,2600,20],[2340,960,3300,60],[2880,2100,3300,60]]) {
      for(let b=low;b<=high;b+=tick) {
        const pixels=(altitudeY(b)-altitudeY(a))*height/793;
        assert.equal(dragAltitude(a,pixels,height,low,high,tick),b);
      }
      assert.equal(dragAltitude(a,-2*height,height,low,high,tick),high);
      assert.equal(dragAltitude(a,2*height,height,low,high,tick),low);
      assert.equal(dragAltitude(a,100,0,low,high,tick),a);
    }
  }
});

test("wind: pressure and local 10 m refer to different surfaces on both days", () => {
  const altitudes = [[760,1460,3010],[960,1660,3200]];
  for (const day of [0,1]) for (const [place,site] of sites.entries()) {
    for (const [i,level] of [...pressures,"surface"].entries()) {
      const x = windReading({day,place,level});
      const metres = i === 3 ? site.ground + 10 : altitudes[day][i];
      assert.equal(x.height, metres);
      assert.equal(x.gap, metres - site.ground);
      assert.equal(x.speed === null, x.gap <= 0);
      assert.equal(x.firstFree, pressures[altitudes[day].findIndex(h => h > site.ground)]);
    }
  }
  assert.equal(windReading({place: 1,level:"925",day:0}).gap, -140);
  assert.equal(windReading({place: 1,level:"925",day:1}).gap, 60);
  for (const [level,correct] of Object.entries({surface:[2],925:[0],850:[2],700:[2]})) {
    assert.deepEqual([0,1,2].filter(place => instruction("wind",0,{level,place,day:0}).ok), correct);
  }
});

test("tops: changing the datum never moves the cloud, two decks remove only the gap", () => {
  for (let roof = 960; roof <= 3300; roof += 60) {
    const low = topsReading({ roof, pair:false, datum:"different" });
    const high = topsReading({ roof, pair:false, datum:"same" });
    assert.equal(low.lower,600);
    assert.equal(high.lower,900);
    assert.equal(low.depth, roof - 900);
    assert.deepEqual(low.decks, high.decks);
    if (roof < 2100) continue;
    const two = topsReading({roof,pair:true,datum:"same"});
    assert.equal(two.extent,roof - 900);
    assert.equal(two.missing,780);
    assert.equal(two.depth,360 + roof - 2040);
    assert.ok(two.decks.every(([b,t]) => t > b));
  }
});

test("all ten-cell skies use the union, with no double counting or lost directions", () => {
  for (let low=1;low<=9;low++) for (let high=2;high<=8;high++) for(let offset=0;offset<=10-high;offset++) {
    const {cells,total,common} = covered({low,high,offset});
    assert.equal(cells.length,10);
    assert.equal(cells.filter(c=>c.low).length,low);
    assert.equal(cells.filter(c=>c.high).length,high);
    assert.equal(total,cells.filter(c=>c.low||c.high).length);
    assert.equal(common,Math.min(high,Math.max(low - offset,0)));
    assert.ok(total <= 10 && total >= Math.max(low,high));
  }
  assert.equal(validModel("cloud-bands",{low:1,high:8,offset:3}),false);
});

test("temperature: inversion, reference to the site, interpolation and Polish decimal", () => {
  const readings = period => Array.from({length:16},(_,i) => temperatureReading({altitude:i*100,period}).temp);
  const morning = readings(0);
  assert.equal(morning.indexOf(Math.max(...morning)),6);
  assert.equal(morning[9],7);
  assert.equal(celsius(morning[8]),"7,7\u00a0°C");
  const midday = readings(1);
  assert.equal(midday[9],10);
  assert.ok(midday.every((t,i) => !i || t < midday[i-1]));
  assert.equal(temperatureReading({period:1,altitude:900}).difference,-6);
});

test("humidity: cooling until saturation, not beyond, no change of dew point", () => {
  for (const dew of [2,8,14]) {
    assert.throws(()=>humidityReading({temperature:dew-1,dew}), RangeError);
    let prior = 101;
    for (let temperature=dew;temperature<=26;temperature++) {
      const r=humidityReading({temperature,dew});
      assert.equal(r.saturated,dew === temperature);
      assert.equal(r.rh === 100,dew === temperature);
      assert.ok(r.rh > 0 && r.rh < prior);
      prior=r.rh;
    }
  }
  assert.equal(humidityReading({temperature:18,dew:8}).rh,52);
  assert.equal(humidityReading({temperature:10,dew:8}).rh,87);
});

test("rain: equal three-hour sums with different instantaneous reports", () => {
  for (const storm of [0,1]) {
    for (const end of [12,13,14,15]) {
      const r = rainReading({storm,end});
      assert.equal(r.buckets.length,3);
      assert.equal(r.from,end-3);
      assert.equal(r.sum,[[3,0.6,0,1],[3,4.2,4.2,1.2]][storm][end-12]);
      assert.equal(r.current,storm === 0 ? end===15 : end===12);
    }
  }
});

test("CAPE, negative CIN and independent observations are not interchangeable", () => {
  assert.equal(storms[0].cape,storms[1].cape);
  assert.notEqual(storms[0].picture,storms[1].picture);
  assert.ok(storms[2].cape>storms[1].cape && storms[2].cin<storms[0].cin && storms[0].cin<storms[1].cin);
  assert.equal(storms[2].picture,"small");
});

for (const id of ids) {
  test(id + ": all guided steps need an action; correct states survive re-opening", () => {
    for(const [step,answer] of answers[id].entries()) {
      const initial=startStep(id,step);
      assert.ok(validModel(id,initial,step));
      assert.equal(instruction(id,step,initial).ok,false);
      const guide={...initial,...answer};
      assert.ok(validModel(id,guide,step));
      const goal=instruction(id,step,guide);
      assert.equal(goal.ok,true);
      assert.doesNotMatch(goal.feedback,/null|NaN|undefined/);
      const progress={...initialRecord(id),checked:true,guide,step,completed:step+1};
      assert.deepEqual(roundTrip(progress),progress);
      assert.equal(roundTrip({...progress,guide:initial}).checked,false);
      assert.equal(roundTrip({...progress,completed:step}).checked,false);
    }
  });

  test(id + ": four distinct decisions and justifications, only one correct pair per case", () => {
    const items = exercises[id];
    assert.equal(items.length,4);
    assert.equal(new Set(items.map(x=>x.key)).size,4);
    for(const part of ["decision","reason"]) {
      assert.ok(new Set(items.map(item=>item[part].solution)).size >= 3);
      assert.ok(items.every(item=>new Set(item[part].choices).size === 4));
    }
    let record=switchMode(initialRecord(id),"test");
    for(const [i,item] of items.entries()){
      record={...record,current:i};
      const d=item.decision.solution,r=item.reason.solution;
      for(let decision=0;decision<4;decision++)for(let reason=0;reason<4;reason++) {
        const a=grade(item,{decision,reason});
        assert.equal(a.choice,decision===d);
        assert.equal(a.why,reason===r);
        assert.equal(a.correct,decision===d && reason===r);
      }
      const wrongD=(d+1)%4;
      assert.equal(changeTrial(record,"justify",r),record);
      assert.equal(changeTrial(record,"decide",4),record);
      const pending=roundTrip(changeTrial(record,"decide",i === 0 ? wrongD : d));
      assert.equal(changeTrial(pending,"decide",wrongD),pending);
      assert.equal(changeTrial(pending,"again"),pending);
      record=roundTrip(changeTrial(i===1 ? changeTrial(pending,"help") : pending,"justify",r));
      assert.equal(changeTrial(record,"decide",d),record);
      assert.equal(score(record).answered,i+1);
    }
    assert.deepEqual(score(record),{answered:4,independent:2,help:1,review:[0]});
    const first=record.trials[0].first;
    const again=changeTrial({...record,current:0},"again");
    const final=roundTrip(changeTrial(changeTrial(again,"decide",items[0].decision.solution),"justify",items[0].reason.solution));
    assert.deepEqual(final.trials[0].first,first);
    assert.deepEqual(score(final),{answered:4,independent:2,help:1,review:[]});
    assert.equal(final.trials[0].count,2);
  });
}

test("changing cases before revisiting practice cannot erase assistance or the first decision", () => {
  const pending = changeTrial(switchMode(initialRecord("wind"),"test"),"decide",1);
  const returned = roundTrip(switchMode({...pending,current:1},"play"));
  assert.equal(returned.trials[0].decision,1);
  assert.equal(returned.trials[0].help,true);
  assert.equal(returned.trials[1].help,false);
  assert.equal(switchMode(returned,"unknown"), returned);
});

test("cross-topic review opens only missed cases and never resets an unfinished explanation", () => {
  const book=Object.fromEntries(ids.map(id=>[id,initialRecord(id)]));
  const compare=()=>practiceSummary(book,ids);
  assert.deepEqual(compare(),{answered:0,independent:0,total:32,review:[]});
  for(const id of ["wind","humidity"]){
    const c=exercises[id][0];
    book[id]=changeTrial(changeTrial(book[id],"decide",c.decision.solution),"justify",(c.reason.solution+1)%4);
  }
  assert.deepEqual(compare().review,[{id:"wind",index:0},{id:"humidity",index:0}]);
  const c=exercises.wind[0];
  const pending=changeTrial(revisit(book.wind,0),"decide",c.decision.solution);
  const reopened=revisit({...pending,current:1},0);
  assert.equal(reopened.mode,"test");
  assert.equal(reopened.trials[0].decision,c.decision.solution);
  book.wind=changeTrial(reopened,"justify",c.reason.solution);
  assert.deepEqual(compare(),{answered:2,independent:0,total:32,review:[{id:"humidity",index:0}]});
  assert.equal(revisit(book.wind,0),book.wind);
});

test("invalid or blocked storage cannot crash other chapters or forge completed cases", () => {
  const fresh = initialRecord("wind");
  for (const data of ["", "not json", "x".repeat(22000), "{}",'{"id":"wind","guide":null}',JSON.stringify(initialRecord("cape"))]) {
    assert.deepEqual(readRecord("wind",data), fresh);
  }
  const rejected = roundTrip({...fresh,guide:{place:4,day:0,level:"700"},step:2,checked:true,completed:8,
    trials:[{...fresh.trials[0], done:true}, {count:1,done:true,help:false,decision:null,
      first:{decision:1,reason:1,help:false},last:{decision:2,reason:1,help:false}}]});
  assert.deepEqual(rejected,fresh);
  const temp=loadBook(ids,()=>{throw new Error("blocked");});
  assert.equal(temp.temporary,true);
  assert.deepEqual(temp.book.wind,fresh);
  assert.ok(ids.every(id=>temp.book[id].trials.length === 4));
});
