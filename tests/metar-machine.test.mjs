import test from "node:test";
import assert from "node:assert/strict";
import { decodeMetar } from "../src/lib/metar-reader.js";
import { examples } from "../src/laboratory/metar/examples.js";
import { reportPeriod, skyCount } from "../src/laboratory/metar/reports.js";
import { checkLine, changes, lineCount, machineFor, readBack } from "../src/laboratory/metar/encoding.js";
import { fromMemory, machineLine, machineUpdate, newMachine, restoreMachine, typedCode } from "../src/laboratory/metar/machine.js";

const act = (b, type, value) => machineUpdate(b, { type, value });
const resume = b => restoreMachine(JSON.parse(JSON.stringify(b)));
const start = (mode, series) => act(newMachine(series), "start", mode);
const type = (book, step) => fromMemory(book) ? act(book, "type", " " + step.code.toLowerCase() + " ")
  : step.fields.reduce((b, f, i) => act(b, "part", { i, code: f.target }), book);

test("the machine reassembles the reader's report, with exactly one solution per field, in all 52 skies", () => {
  const skies = new Set(), trends = new Set(), weather = new Set(), positions = new Map();
  for (let n = 0; n < skyCount * 8; n++) {
    const { steps, raw, station } = machineFor(n);
    assert.equal(steps.length, lineCount);
    assert.equal(raw, ["METAR", station, ...steps.flatMap(step => [step.code, ...step.extra || []])].join(" "));
    const decoded = decodeMetar(raw);
    assert.deepEqual(decoded.unsupported, []);
    assert.deepEqual(decoded.warnings, []);
    assert.equal(steps[3].code, decoded.clouds[0].code);
    skies.add(decoded.clouds.map(item => item.code).join(" "));
    weather.add(steps[2].fields[1].target);
    const [current, previous] = steps[5].observation.match(/\d+,\d|\d+(?= hPa)/g);
    assert.equal(Math.floor(Number(current.replace(",", "."))), decoded.pressure.hpa);
    assert.equal(steps[5].change, changes[1 + Math.sign(decoded.pressure.hpa - Number(previous))]);
    trends.add(steps[5].change);
    for (const step of steps) {
      assert.ok(step.cue && step.rule);
      assert.notEqual(examples[step.topic].code.join(""), step.code);
      assert.ok(!step.observation.includes(step.code));
      assert.ok(readBack(step, step.code));
      for (const field of step.fields) {
        assert.equal(new Set(field.options).size, 3);
        assert.ok(field.options.includes(field.target));
        if (!positions.has(field.label)) positions.set(field.label, new Set());
        positions.get(field.label).add(field.options.indexOf(field.target));
      }
    }
  }
  assert.equal(skies.size, skyCount);
  assert.deepEqual(trends, new Set(changes));
  assert.deepEqual(weather, new Set(["Brak", "SN", "RA", "-SN", "-RA", "-DZ"]));
  for (const set of positions.values()) assert.equal(set.size, 3);
});

test("both machine modes keep the first attempt through partial input, read-back, reload and a fresh report", () => {
  for (const mode of ["keys", "memory"]) for (const n of [0, 1, 2, 4, reportPeriod - 1]) {
    let b = start(mode, n);
    const { steps } = machineFor(n);
    assert.strictEqual(act(b, "start", "memory"), b);
    for (const [i, step] of steps.entries()) {
      assert.equal(b.index, i);
      assert.strictEqual(act(b, "next"), b);
      assert.strictEqual(act(b, "commit"), b);
      b = type(b, step);
      assert.deepEqual(resume(b), b);
      if (step.change) {
        assert.ok(!machineLine(b, step).ready);
        assert.strictEqual(act(b, "commit"), b);
        b = act(b, "change", step.change);
      }
      assert.equal(machineLine(b, step).code, step.code);
      b = act(b, "commit");
      assert.ok(checkLine(step, b.entries[i]).solo);
      assert.deepEqual(resume(b), b);
      for (const action of ["commit", "type", "part", "more", "hint"]) assert.strictEqual(act(b, action, "Q1000"), b);
      b = act(b, "next");
    }
    assert.equal(b.index, 6);
    assert.deepEqual(resume(b), b);
    assert.deepEqual(act(b, "more"), newMachine((n + 1) % reportPeriod));
  }
});

test("machine: help only affects the current group, and a correct QNH alone does not prove a change", () => {
  const { steps } = machineFor(0);
  let b = act(start("memory"), "hint");
  assert.equal(fromMemory(b), false);
  assert.strictEqual(act(b, "type", steps[0].code), b);
  b = act(type(resume(b), steps[0]), "commit");
  assert.equal(checkLine(steps[0], b.entries[0]).right, true);
  assert.equal(checkLine(steps[0], b.entries[0]).solo, false);
  b = act(b, "next");
  assert.ok(fromMemory(b));
  b = act(act(b, "type", "09012g24kt"), "commit");
  assert.equal(checkLine(steps[1], b.entries[1]).code, false);
  assert.match(readBack(steps[1], b.entries[1].code), /90°.*12 KT.*24 KT/);
  b = act(b, "next");
  for (const step of steps.slice(2, 5)) b = act(act(type(b, step), "commit"), "next");
  b = act(type(b, steps[5]), "change", changes.find(c => c !== steps[5].change));
  b = act(b, "commit");
  assert.deepEqual(checkLine(steps[5], b.entries[5]), { code: true, change: false, right: false, solo: false });
  assert.equal(readBack(steps[0], "292660Z"), null);
  assert.equal(readBack(steps[1], "???"), null);
  assert.ok(readBack(steps[3], "SCT032").includes("3200 ft"));
  assert.deepEqual(resume(b), b);
});

test("machine: mobile minus signs and spaces normalize without autocorrecting a wrong answer", () => {
  const book = start("memory");
  assert.equal(typedCode("3500\u00a0−sn"), "3500 -SN");
  assert.equal(typedCode("2500\u202f–ra"), "2500 -RA");
  assert.equal(typedCode("0101"), "0101");
  for (const input of ["?", "1013.4", "Q0987=", "X".repeat(17), ["Q1000"], null]) {
    assert.equal(typedCode(input), null);
    assert.strictEqual(act(book, "type", input), book);
  }
  assert.deepEqual(resume(act(book, "type", "m03/m05")).draft.text, "M03/M05");
});

test("machine: malformed state cannot skip a group or reveal a supplied code in an earlier slot", () => {
  const book = start("keys");
  const step = machineFor(0).steps[0];
  for (const value of [-1, 2.5, 800]) assert.strictEqual(act(book, "part", { i: value, code: "28" }), book);
  assert.strictEqual(act(book, "type", step.code), book);
  assert.strictEqual(act(book, "part", { i: 0, code: "CHEAT" }), book);
  assert.strictEqual(act(book, "change", "Wzrost"), book);
  assert.deepEqual(restoreMachine({ ...book, index: 6, entries: [null] }), book);
  const locked = act(type(book, step), "commit");
  const restored = restoreMachine({ ...locked, index: 6, entries: [...locked.entries, { code: "!" }] });
  assert.deepEqual(restored, act(locked, "next"));
  const draft = restoreMachine({ ...book, draft: { parts: ["FUN", "1330"], text: "RAW", change: "Wzrost" } }).draft;
  assert.deepEqual(draft, { parts: [null, "1330"], text: "", helped: false, change: null });
  for (const series of [null, -1, 1.5, reportPeriod]) assert.deepEqual(restoreMachine({ series }), newMachine());
});
