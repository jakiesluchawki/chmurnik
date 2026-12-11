import test from "node:test";
import assert from "node:assert/strict";
import { cloudBands, pressureLevels, weatherLayers } from "../src/data/weather-layers.js";
import { topics } from "../src/warstwy/chapters.js";
import { missions } from "../src/warstwy/reader-cases.js";
import {
  defaultScene, fields, points, models, hours, levels, readMap, legend, describeMap,
} from "../src/warstwy/reader-model.js";
import { restoreReader, updateReader, phase, progress } from "../src/warstwy/reader-progress.js";

const ids = topics.map(t => t.id);
const act = (book, id, type, value) => updateReader(book, { type:id, value:{ type, value } });
const rotate = book => restoreReader(JSON.parse(JSON.stringify(book)));

test("the valley, the Windy exercises and the reference material share eight overlays", () => {
  for (const list of [Object.keys(fields), Object.keys(missions), weatherLayers.map(t => t.id)])
    assert.deepEqual(new Set(list), new Set(ids));
  assert.equal(ids.length, 8);
  assert.deepEqual(points.map(p => p.ground), [300,900,2400]);
  assert.deepEqual(new Set(levels.slice(1)), new Set(Object.keys(pressureLevels).map(Number)));
});

test("every map reports explicit units and a consistent bin, including the terrain boundary", () => {
  for (const id of ids) {
    const field = fields[id];
    const bins = legend(id);
    assert.equal(new Set(bins.map(b => b.label)).size, 4);
    for (const level of field.near ? levels : ["surface"])
      for (const band of id === "cloud-bands" ? Object.keys(cloudBands) : ["low"])
        for (const hour of hours) for (const model of models) for (const place of points.keys()) {
          const scene = { ...defaultScene, level, band, hour, model, place };
          const r = readMap(id, scene);
          assert.match(r.time, /UTC$/);
          assert.ok(!/undefined|NaN/.test(r.label + r.reference + describeMap(id, scene)));
          const under = level !== "surface" && pressureLevels[level].altitude <= r.ground;
          const missing = id === "cloud-base" && place === 2 && model === "A" && hour === 15;
          if (under || missing) {
            assert.equal(r.value, null);
            assert.equal(r.index, -1);
            assert.equal(r.color, undefined);
            continue;
          }
          assert.ok(Number.isInteger(r.value));
          if (field.units === "%") assert.ok(r.value >= 0 && r.value <= 100);
          if (id !== "temperature") assert.ok(r.value >= 0);
          assert.ok(r.label.endsWith(field.units));
          assert.equal(r.color, bins[r.index].color);
          assert.ok(r.value >= (field.edges[r.index-1] ?? -Infinity));
          assert.ok(r.value < (field.edges[r.index] ?? Infinity));
        }
  }
  for (const id of ["temperature","wind","humidity"]) {
    const edge = { ...defaultScene, level:925, terrain:760 };
    assert.equal(readMap(id, edge).value, null);
    assert.match(describeMap(id, edge), /równo z gruntem/);
    assert.notEqual(readMap(id, { ...edge, terrain:750 }).value, null);
    assert.match(describeMap(id, { ...edge, terrain:770 }), /pod ziemią/);
  }
});

test("questions, before/after and explanations use the same forecast", () => {
  // Before, after, correct map pin's value, interpretation pin, uncovered scale.
  const expected = {
    wind:[8,30,null,22,16], temperature:[6,10,18,0,-1], humidity:[93,46,86,46,97],
    "cloud-bands":[60,30,60,0,70], "cloud-base":[600,0,null,200,150],
    "cloud-tops":[4500,5100,8300,4000,5500], "rain-thunder":[2,6,12,0,9],
    cape:[1600,750,600,650,1100],
  };
  for (const id of ids) {
    const [guide, locate, interpret, scale] = missions[id];
    const after = { ...guide.scene, [guide.field]:guide.target };
    assert.deepEqual([guide.scene,after,{...locate.scene,place:locate.decision},interpret.scene,scale.scene]
      .map(s => readMap(id, s).value), expected[id], id);
    const pin = readMap(id, scale.scene);
    assert.equal(pin.index, scale.decision);
    assert.ok(scale.explanation.includes(pin.label));
    assert.ok(new Set(points.map((_, i) => readMap(id, scale.scene, i).index)).size > 1, id);
    assert.notEqual(guide.scene[guide.field], guide.target);
  }
  assert.equal(readMap("wind", {...defaultScene,level:850}).pressure.agl,1160);
  assert.equal(readMap("rain-thunder", {...defaultScene,hour:12}).time,"09:00–12:00 UTC");
  const base = readMap("cloud-base", {...defaultScene,place:1});
  assert.equal(base.ground + base.value,900);
  assert.equal(readMap("cloud-bands", {...defaultScene,hour:15,place:2,band:"high"}).value,90);
  assert.equal(readMap("cloud-base", missions["cloud-tops"][2].scene).value,550);
});

test("all 32 trials require a decision and a reason; the guide also requires the actual map change", () => {
  let book = restoreReader();
  for (const id of ids) {
    for (const [i, task] of missions[id].entries()) {
      const row = () => book.layers[id].trials[i];
      const step = () => phase(task, row().current);
      for (const [items, answer] of [[task.choices || points, task.decision],[task.reasons, task.reason]]) {
        assert.equal(new Set(items).size, items.length);
        assert.ok(items[answer]);
      }
      book = act(book,id,"open",i);
      assert.equal(step(), "predict");
      for (const event of ["decide","observe","justify","repeat"])
        assert.equal(act(book,id,event,-1),book);
      assert.equal(act(book,id,"justify",task.reason),book);
      book = rotate(act(book,id,"decide",task.decision));
      assert.equal(act(book,id,"decide",0),book);
      if (task.field) {
        assert.equal(step(), "change");
        assert.equal(act(book,id,"justify",task.reason),book);
        assert.equal(act(book,id,"observe",task.scene[task.field]),book);
        book = rotate(act(book,id,"observe",task.target));
      }
      assert.equal(step(), "reason");
      book = rotate(act(book,id,"justify",task.reason));
      assert.equal(step(), "result");
      assert.equal(act(book,id,"help"),book);
      assert.deepEqual(progress(id,book.layers[id]),{answered:i+1, independent:i+1,review:[]});
    }
  }
});

test("a hint, an excursion to the free map and a correction never rewrite first attempts", () => {
  const id = "wind";
  let book = act(restoreReader(),id,"open",1);
  const move = (type,value) => { book = rotate(act(book,id,type,value)); };
  move("decide",0);
  move("open","free");
  move("model","B");
  move("hour",15);
  move("place",2);
  move("surface",false);
  assert.deepEqual(book.free,{model:"B",hour:15,place:2,surface:false});
  assert.equal(act(book,id,"hour",99),book);
  move("open",1);
  move("justify",0);
  const first = book.layers.wind.trials[1].first;
  assert.equal(first.decisionHelped,false);
  assert.equal(first.helped,true);
  assert.deepEqual(progress(id,book.layers.wind).review,[1]);
  move("repeat");
  move("decide",2);
  move("justify",1);
  assert.deepEqual(book.layers.wind.trials[1].first,first);
  assert.deepEqual(progress(id,book.layers.wind),{answered:1,independent:0,review:[]});
  move("open",2);
  move("help");
  move("decide",missions.wind[2].decision);
  move("justify",missions.wind[2].reason);
  assert.equal(book.layers.wind.trials[2].first.decisionHelped,true);
  assert.equal(progress(id,book.layers.wind).independent,0);
  assert.deepEqual(book.layers.cape,restoreReader().layers.cape);
});

test("invalid saved values never produce a result or an invalid map", () => {
  const broken = restoreReader();
  Object.assign(broken.free, {place:7, hour:-1, model:"C",surface:"no"});
  const row = broken.layers.wind;
  row.current = "3";
  row.test = 5;
  row.trials[0].first = { ...row.trials[0].current, decision:1, reason:2 };
  row.trials[1].current = null;
  row.trials[2].first = { ...row.trials[2].current, decision:2, reason:9 };
  assert.deepEqual(restoreReader(broken),restoreReader());
});
