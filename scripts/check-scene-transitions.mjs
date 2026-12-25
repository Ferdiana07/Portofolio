import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

// Exercise the shipped functions without a second, test-only implementation.
function loadSource(path) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const moduleRecord = { exports: {} };
  vm.runInNewContext(output, { module: moduleRecord, exports: moduleRecord.exports, require: createRequire(import.meta.url) });
  return moduleRecord.exports;
}

const { chapterBlend, eyeReveal, eyeScale, eyeTarget, eyeTravel, sceneTransition, transitionKinds } = loadSource("../src/lib/scene-transition.ts");
const count = 7;
const pose = raw => sceneTransition(raw, count);
const samples = Array.from({ length: 1201 }, (_, index) => index / 200);
const down = samples.map(raw => JSON.stringify(pose(raw)));
const up = [...samples].reverse().map(raw => JSON.stringify(pose(raw))).reverse();
assert.deepEqual(down, up, "Reversing scroll must preserve the exact pose at every position");

for (const raw of samples) {
  const state = pose(raw);
  assert.ok(state.from >= 0 && state.to < count && state.to >= state.from);
  assert.ok(state.mix >= 0 && state.mix < 1);
  assert.ok(!/NaN|Infinity/.test(JSON.stringify(state)), `Invalid pose at ${raw}`);
  assert.ok(!/-[\d.]+%/.test(state.clip), `Invalid clip at ${raw}`);
  assert.ok(transitionKinds.includes(state.kind));
}
for (let index = 0; index < count; index++) {
  for (const offset of [-1e-10, 0, 1e-10]) {
    const state = sceneTransition(index + offset, count);
    assert.equal(state.from, index);
    assert.equal(state.mix, 0, "Floating-point residue must not expose a neighbouring scene");
  }
}
assert.equal(sceneTransition(-10, count).from, 0);
assert.equal(sceneTransition(100, count).from, count - 1);
assert.equal(new Set(transitionKinds).size, 6);
for (let boundary = 0; boundary < transitionKinds.length; boundary++) {
  assert.equal(sceneTransition(boundary + .5, count).kind, transitionKinds[boundary]);
}
for (let n = 0; n <= 200; n++) {
  const mix = n / 200;
  const reveal = eyeReveal(mix);
  assert.ok(eyeScale(mix) >= 1 && eyeScale(mix) <= 60);
  if (mix >= .08) assert.equal(reveal.copy, 0);
  assert.ok(Object.values(reveal).every(value => value >= 0 && value <= 1));
  assert.ok(!reveal.portrait || !reveal.canvas, "Canvas must wait for blackout");
  assert.ok(!reveal.topics || reveal.details === 1, "Finish bio before showing topics");
  assert.ok(!reveal.details || reveal.title === 1, "Finish greeting before description");
}
for (let from = 0; from < count - 1; from++) {
  assert.equal(chapterBlend(from, 0), 0);
  assert.equal(chapterBlend(from, 1), 1);
  for (let n = 1; n <= 100; n++) {
    assert.ok(chapterBlend(from, n / 100) >= chapterBlend(from, (n - 1) / 100));
  }
}
assert.ok(chapterBlend(0, .34) > .4 && chapterBlend(0, .34) < .6);
for (const wrapped of [false, true]) {
  let previous = 0;
  for (let n = 0; n <= 1000; n++) {
    const { stroke, title } = eyeReveal(n / 1000, wrapped);
    assert.ok(stroke >= previous && stroke <= title, "Ink trails the letters without reversing");
    previous = stroke;
  }
  assert.equal(eyeReveal(.655, wrapped).stroke, 1);
}
assert.ok(eyeReveal(.5).stroke > 0);
assert.equal(eyeReveal(.5, true).stroke, 0);
assert.equal(eyeReveal(.68).title, 1);
assert.equal(eyeReveal(.68).details, 0);
const blackout = eyeReveal(.3);
assert.equal(blackout.portrait + blackout.canvas, 0);
assert.equal(eyeReveal(1).details, 1);


assert.equal(eyeTarget(0, 120, eyeTravel), 120 / eyeTravel);
assert.equal(eyeTarget(120 / eyeTravel, -120, eyeTravel), 0);
assert.ok(eyeTarget(0, 3000, eyeTravel) < .2);
assert.equal(eyeTarget(.95, 200, eyeTravel), 1);
assert.equal(eyeReveal(1).story, 1);
console.log("Motion checks passed: forward/reverse parity, boundaries, zoom and staged reveals.");
