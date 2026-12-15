import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pairs, matchPairs, sheet, byName, speciesLink } from "../pages-species/pairs.js";
import { details } from "../pages-species/details.js";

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
    const [xy,...labels]=details[p.number];
    assert.equal(xy.length,4);
    assert.ok(xy.every(n=>n>0 && n<100));
    assert.equal(labels.length,4);
    assert.ok(labels.every(label=>label.length>20));
  }
});
test("dictated names, shared species, both orders and impossible combinations",()=>{
  for (const q of ["Castle Lanus","castelanus","castellanus"]) assert.equal(matchPairs(q).length,4);
  for (const q of ["Sc cas","SC-CAS","stratocumulus Castlelanus","castellanus sc"]) assert.deepEqual(matchPairs(q),[sheet("sc-cas")]);
  assert.deepEqual(matchPairs("stratocumulus stratofilbis"),[sheet("sc-str")]);
  for (const q of ["Stratus castellanus","Sc fibratus","Altostratus","Nimbostratus",""]) assert.deepEqual(matchPairs(q),[]);
});
