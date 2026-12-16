import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pairs, matchPairs, sheet, byName, speciesLink } from "../pages-species/pairs.js";
import { details, speciesClues } from "../pages-species/details.js";

test("WMO Table 1 covers precisely 29 genus-species pairs, with one illustrated sheet per pair", () => {
  const expected = "ci-fib ci-unc ci-spi ci-cas ci-flo cc-str cc-len cc-cas cc-flo cs-fib cs-neb ac-str ac-len ac-cas ac-flo ac-vol sc-str sc-len sc-cas sc-flo sc-vol st-neb st-fra cu-hum cu-med cu-con cu-fra cb-cal cb-cap".split(" ");
  assert.deepEqual(pairs.map(p=>p.number).sort(),expected.sort());
  assert.equal(new Set(pairs.map(p=>p.species)).size,15);
  assert.equal(new Set(pairs.map(p=>p.plate?.key).filter(Boolean)).size,14);
  assert.deepEqual(Object.keys(details).sort(),pairs.filter(p=>!p.plate).map(p=>p.number).sort());
  for(const p of pairs) {
    assert.equal(sheet(p.number),p);
    assert.equal(byName(p.cloud.id,p.species),p);
    assert.deepEqual(matchPairs(p.name),[p]);
    assert.deepEqual(matchPairs(p.code),[p]);
    assert.equal(speciesLink(p),"#/atlas/gatunki/"+p.number);
    if(p.plate) {assert.ok(p.plate.clues.length>=2); continue;}
    const bytes=readFileSync(new URL("../pages-species/art/"+p.number+".webp",import.meta.url));
    assert.equal(bytes.toString("ascii",8,12),"WEBP");
    const [pl,en]=[false,true].map(english=>speciesClues(p,english));
    assert.equal(pl.length,2);
    for (const [i,c] of pl.entries()) {
      assert.notEqual(c.title,en[i].title);
      assert.notEqual(c.text,en[i].text);
      assert.equal(c.line,en[i].line);
      assert.ok(en[i].text.length>20 && c.text.length>20);
    }
  }
});
test("dictated names, shared species, both orders and impossible combinations",()=>{
  for (const q of ["Castle Lanus","castelanus","castellanus"]) assert.equal(matchPairs(q).length,4);
  for (const q of ["Sc cas","SC-CAS","stratocumulus Castlelanus","castellanus sc"]) assert.deepEqual(matchPairs(q),[sheet("sc-cas")]);
  assert.deepEqual(matchPairs("stratocumulus stratofilbis"),[sheet("sc-str")]);
  for (const q of ["Stratus castellanus","Sc fibratus","Altostratus","Nimbostratus",""]) assert.deepEqual(matchPairs(q),[]);
});

import { alternatives, cueFor, overlap } from "../pages-species/field.js";
import { tracks, exerciseIds, exercises, exerciseResult, readProgress, complete } from "../pages-species/training.js";
test("every illustrated species has an actual neighbour, two-language field cues and a comparison",()=>{
  for(const p of pairs) {
    assert.equal(cueFor(p).length,2,p.name);
    assert.ok(alternatives(p).length,p.name);
    for(const q of alternatives(p)) {
      assert.notEqual(p,q);
      assert.ok(alternatives(q).includes(p));
      assert.deepEqual(overlap(p,q),overlap(q,p));
    }
    for(const q of pairs) assert.ok(overlap(p,q).every(s=>s.length>10));
  }
  assert.equal(alternatives(sheet("sc-cas"))[0],sheet("sc-str"));
  assert.ok(alternatives(sheet("sc-cas")).includes(sheet("sc-flo")));
});
test("four tracks lead to eight bilingual exercises with a valid answer at every setting",()=>{
  assert.equal(tracks.length,4);
  assert.equal(new Set(exerciseIds).size,8);
  assert.deepEqual(exerciseIds.sort(),Object.keys(exercises).sort());
  for(const id of exerciseIds) {
    const [pl,en,min,max,step,start]=exercises[id];
    assert.notEqual(pl,en);
    assert.ok(min<=start && start<=max);
    for(let v=min;v<=max;v+=step) for(const o of ({drift:[6,12,24],runway:[10,15,20],wind:[0,90,180,270]}[id]||[null])) {
      const result=exerciseResult(id,v,o);
      assert.ok([0,1,2].includes(result.answer));
      for(const value of Object.values(result)) if(typeof value==="number") assert.ok(Number.isFinite(value));
    }
  }
});
test("TAF intervals, oktas and aircraft wind signs use independent, fixed examples",()=>{
  assert.deepEqual([17,18,19,20,21,22].map(v=>exerciseResult("taf",v).answer),[0,1,1,2,2,0]);
  assert.deepEqual([0,1,2].map(v=>exerciseResult("layers",v).answer),[1,1,0]);
  assert.deepEqual([180,270,0,90].map(v=>exerciseResult("runway",v,10).answer),[0,1,2,1]);
  assert.equal(exerciseResult("drift",15,12).distance,3);
  assert.equal(exerciseResult("runway",90,15).headwind,-15);
  assert.equal(exerciseResult("gust",2).gust,27);
  assert.deepEqual(exerciseResult("radar",1).point,[142,103]);
});
test("apparent wind covers calm, overtaking, headwind and wind on the beam",()=>{
  assert.equal(exerciseResult("wind",10,180).from,null);
  assert.ok(Math.abs(exerciseResult("wind",12,180).from)<1e-8);
  assert.equal(exerciseResult("wind",6,0).speed,16);
  assert.ok(Math.abs(exerciseResult("wind",6,90).speed-Math.sqrt(136))<1e-8);
});
test("only completed exercise IDs are counted once and blocked storage does not prevent practice",()=>{
  let data='["taf","bogus","taf"]';
  const store={getItem:()=>data,setItem:(key,value)=>{data=value;}};
  const progress=readProgress(store);
  assert.deepEqual([...progress],["taf"]);
  complete(store,progress,"radar");
  assert.deepEqual([...readProgress(store)],["taf","radar"]);
  assert.deepEqual([...complete(null,readProgress(null),"gust")],["gust"]);
});
