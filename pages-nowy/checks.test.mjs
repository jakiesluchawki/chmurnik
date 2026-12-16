import test from "node:test";
import assert from "node:assert/strict";
import { makeChecks } from "../pages-species/checks.js";
import { histories, originResult, originHref } from "../pages-species/origins.js";
import { exerciseIds, radarPositions, sceneAddress, exercises, initialConditions, choicesByTopic, exerciseResult } from "../pages-species/training.js";
import { checkSummary, keyForCase, matches, readChecks, recordCheck, topics, reviewCases } from "../pages-species/attempts.js";
import { languageHref } from "./review/language.js";
import { windComponents, apparentWind } from "../src/lib/wind.js";
import { sheet } from "../pages-species/pairs.js";

const pl = makeChecks(false);
const en = makeChecks(true);
const both = [pl, en];

test("only the conditions travel in all 169 language links, including zero boat speed and 000°", () => {
  const seen = new Set();
  for (const id of exerciseIds) {
    const [,,min,max,step]=exercises[id];
    for (let setting=min;setting<=max;setting+=step) for (const other of choicesByTopic[id] || [undefined]) {
      const link = sceneAddress(id,setting,other);
      assert.match(link,/^#\/atlas\/trening\/[a-z]+(?:\/ustaw\/\d+(?:-\d+)?)?$/);
      assert.equal(languageHref("pl",{hash:link}),"../nowy/"+link);
      assert.equal(languageHref("en",{hash:link}),"../en/"+link);
      assert.deepEqual(initialConditions(id,link.split("/ustaw/")[1]),{setting,other});
      seen.add(link);
    }
    for (const raw of ["999-90","-1","null","0-0-0","1-1","ref?answer=1","77/5","5.5","__proto__"])
      assert.deepEqual(initialConditions(id,raw),initialConditions(id),id+" "+raw);
  }
  assert.equal(seen.size,169);
  assert.equal(initialConditions("constructor","0-1"),null);
  assert.equal(sceneAddress("runway",5,15),null);
  assert.equal(sceneAddress("layers",0,2000),null);
});

test("the upper layer matters only if the lower one is not BKN, and 20,000 ft is excluded", () => {
  for (const [upper,code,answer] of [[2800,"BKN028",1],[19000,"BKN190",1],[20000,"BKN200",2]]) {
    for (let v=0;v<=2;v++) {
      const sample=exerciseResult("layers",v,upper);
      assert.equal(sample.upperCode,code);
      assert.equal(sample.answer,v===2?0:answer);
    }
  }
});

test("all five observed origins of Nimbostratus and no origin can be selected and searched", () => {
  assert.deepEqual(histories.map(row => row[0]), [
    "", "altostratomutatus", "altocumulomutatus", "stratocumulomutatus", "cumulonimbogenitus", "cumulogenitus",
  ]);
  for (const [id, pl, en, description, english] of histories) {
    assert.ok(pl && en && description && english);
    const target = originHref + (id ? "/" + id : "");
    for (const q of ["Ns " + id, "Nimbostratus " + id, ...(id ? [id] : [])]) {
      assert.equal(originResult(q.toUpperCase()).href, target, q);
    }
    assert.doesNotMatch(english, /[ąćęłóńśżź]/iu);
  }
  for (const q of ["", "Ns spissatus", "Ci cumulogenitus", "Sc cas", "cumulomutatus", "Nimbostratus stratiformis", "constructor"]) {
    assert.equal(originResult(q), null, q);
  }
});

test("eighteen independent bilingual cases require a decision and separate evidence", t => {
  const keys = new Set();
  const numbers = s => Object.entries(s).map(([field, value]) => [field,
    (JSON.stringify(value).replace(/(\d)[\s,](?=\d{3}\b)/g,"$1").match(/\d+(?:[.,]\d+)?/g) || [])
      .map(n=>n.replace(",",".")).sort()]);
  let combinations = 0;
  assert.equal(topics.length, 9);
  for (const id of topics) {
    assert.equal(pl[id].length, 2);
    assert.equal(en[id].length, 2);
    for (let i=0; i<2; i++) {
      const a = pl[id][i], b = en[id][i];
      const key = keyForCase(id, i);
      keys.add(key);
      assert.equal(a.answer, b.answer);
      assert.equal(a.reason, b.reason);
      assert.deepEqual(numbers(a), numbers(b), key);
      assert.deepEqual(a.art,b.art);
      assert.deepEqual(a.data,b.data);
      assert.deepEqual(a.compass,b.compass);
      assert.doesNotMatch(JSON.stringify(b), /[ąćęłóńśżź]/iu);
      assert.notEqual(a.ask, b.ask);
      for (const item of [a,b]) {
        assert.equal(new Set(item.choices).size, 3);
        assert.equal(new Set(item.reasons).size, 3);
        assert.ok(item.hint && item.scene && item.ask && item.explanation);
        let correct = 0;
        for (let answer=0; answer<3; answer++) for (let reason=0; reason<3; reason++) {
          combinations++;
          if (matches(item, { answer, reason })) correct++;
        }
        assert.equal(correct, 1, key);
        if (item.art) {
          item.art.forEach(image => assert.ok(sheet(image)));
          assert.equal(sheet(item.art[item.answer]).number, "sc-cas");
          assert.doesNotMatch(item.alt.join(" "), /floccus|castellanus/);
        }
      }
    }
  }
  assert.equal(keys.size, 18);
  assert.equal(combinations, 324);
  t.diagnostic(combinations + " response and reason combinations in the two languages");
});

test("check the keyed conclusions against geometry, observation time, wind and layer data", () => {
  assert.deepEqual(radarPositions.map(([x,y])=>[x-142,103-y]), [[-50,-50],[0,0],[50,50]]);
  for (const bank of both) {
    const selected = id => bank[id].map(item => item.choices[item.answer]);
    assert.deepEqual(selected("growth")[0], "Cumulus congestus");
    assert.deepEqual(selected("drift").map(s=>parseInt(s,10)), [18*20/60,16*15/60]);
    assert.match(selected("drift")[0], /east|wschód/u);
    assert.match(selected("drift")[1], /northwest|północny zachód/u);
    assert.equal(selected("layers")[0], bank===en ? "2,200 ft" : "2200 ft");
    assert.match(selected("layers")[1], /Vertical visibility|Widzialność pionową/);
    const winds = bank.runway.map(({ compass: { axis, from, speed } }) => windComponents(from, speed, axis));
    assert.ok(Math.abs(winds[0].crosswind-9)<1e-6);
    assert.ok(Math.abs(winds[0].headwind-15.6)<0.05);
    assert.equal(winds[1].crosswind,0);
    assert.equal(winds[1].headwind,-12);
    assert.match(selected("runway")[0], /right|prawej/);
    assert.match(selected("runway")[1], /Tailwind|tylną/);
    assert.match(selected("taf")[0],/TEMPO 0822\/0902/);
    assert.match(selected("taf")[1],/40%/);
    assert.match(selected("radar")[0],/Unknown|Nie wiadomo/);
    assert.match(selected("radar")[1],/^Yes|^Tak/);
    const astern = apparentWind(270,11,90,14);
    assert.ok(Math.abs(astern.from-90)<1e-8);
    assert.equal(parseInt(selected("wind")[0],10),astern.speed);
    assert.equal(parseInt(selected("wind")[1],10),apparentWind(90,12,180,5).speed);
    const gaps = bank.gust[0].data.map(line => {
      const [mean,gust] = line.match(/\d+/g).map(Number);
      return gust-mean;
    });
    assert.equal(bank.gust[0].answer,gaps.indexOf(Math.max(...gaps)));
    assert.equal(selected("clouds")[1],"perlucidus");
  }
});

test("the first submitted decision and reason survive hints, reloads and retries", () => {
  let text = null;
  const store = {getItem:()=>text, setItem:(_,s)=>{text=s;}};
  const item = pl.taf[0];
  const correct = {answer:item.answer, reason:item.reason};
  const wrong = {answer:item.answer, reason:(item.reason+1)%3};
  let rows = readChecks(store);
  for (const selection of [{}, {answer:0}, {answer:null,reason:1}, {answer:-1,reason:0}])
    assert.equal(recordCheck(store, rows, "taf-0", item, selection),rows);
  assert.equal(recordCheck(store, rows, "__proto__", item, correct),rows);
  rows = recordCheck(store, rows, "taf-0", item, wrong);
  assert.equal(rows["taf-0"].passed,false);
  assert.deepEqual(checkSummary(rows,pl),{tried:1,independent:0,solved:0});
  rows = recordCheck(store, readChecks(store), "taf-0", item, "hint");
  rows = recordCheck(store, rows, "taf-0", item, correct);
  rows = recordCheck(store, rows, "taf-0", item, wrong);
  assert.deepEqual(rows["taf-0"].first,{...wrong,helped:false});
  assert.equal(rows["taf-0"].count,3);
  assert.deepEqual(checkSummary(rows,pl),{tried:1,independent:0,solved:1});
  rows = recordCheck(store,rows,"wind-1",pl.wind[1],"hint");
  rows = recordCheck(store,readChecks(store),"wind-1",pl.wind[1], pl.wind[1]);
  assert.equal(rows["wind-1"].first.helped,true);
  assert.deepEqual(checkSummary(rows,pl),{tried:2,independent:0,solved:2});
  rows = recordCheck(store,rows,"growth-0",pl.growth[0],pl.growth[0]);
  rows = recordCheck(store,rows,"growth-0",pl.growth[0],"hint");
  rows = recordCheck(store,rows,"clouds-0",pl.clouds[0],pl.clouds[0]);
  assert.deepEqual(checkSummary(readChecks(store),pl),{tried:3,independent:1,solved:3});
  assert.doesNotMatch(text,/TEMPO|2070|weather|porcja/i);
  assert.deepEqual(readChecks(store),rows);
  for (const bad of [null, "[]", "oops", '{"taf-0":{"first":true}}']) {
    text = bad;
    assert.deepEqual(readChecks(store),{});
  }
});

test("blocked storage is optional and does not lose current answers in the same view", () => {
  for (const bank of both) {
    let rows = readChecks(null);
    for (const id of exerciseIds) bank[id].forEach((item, index) => {
      rows = recordCheck(null, rows, keyForCase(id,index), item, item);
    });
    assert.deepEqual(checkSummary(rows,bank),{ tried:16,solved:16,independent:16 });
  }
});

test("targeted review prioritises unresolved cases, preserves first attempts and does not reveal the solution", () => {
  for(const bank of both) {
    let rows={};
    const pick=(topic,index,change)=>{
      const item=bank[topic][index];
      const wrong=x=>(x+1)%3;
      const selection=change==="hint" ? change : {
        answer: change==="decision" || change==="both" ? wrong(item.answer) : item.answer,
        reason: change==="evidence" || change==="both" ? wrong(item.reason) : item.reason,
      };
      rows=recordCheck(null,rows,keyForCase(topic,index),item,selection);
    };
    pick("growth",0,"hint");
    assert.deepEqual(reviewCases(rows,bank),[]);
    pick("growth",0);
    pick("taf",0,"both");
    pick("runway",1,"evidence");
    pick("runway",1);
    pick("wind",0,"decision");
    pick("wind",1);
    pick("clouds",0,"both");
    const cases=reviewCases(rows,bank);
    assert.deepEqual(cases.map(r=>[r.key,r.issue,r.passed]),[
      ["taf-0","both",false],["wind-0","decision",false],["growth-0","hint",true],["runway-1","evidence",true],
    ]);
    assert.doesNotMatch(JSON.stringify(cases),/"(?:answer|reason|data|explanation|choices)":/);
  }
});
