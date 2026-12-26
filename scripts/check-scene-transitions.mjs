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

const { atelier, descent, chapterBlend, eyeReveal, eyeScale, eyeTarget, eyeTravel, portraitSlice, railPose, libraryPose, sceneTransition, transitionKinds } = loadSource("../src/lib/scene-transition.ts");
const { railTarget } = loadSource("../src/lib/rail-travel.ts");
let distance = 0;
assert.ok(railTarget(0, 3000, 900, 4) < .2);
for (let i = 0; i < 30; i++) distance = railTarget(distance, 120, 900, 4);
assert.equal(distance, 4);
for (let i = 0; i < 30; i++) distance = railTarget(distance, -120, 900, 4);
assert.equal(distance, 0);
for (const value of Object.values(libraryPose(0))) assert.equal(value, 0);
for (const value of Object.values(libraryPose(1))) assert.equal(value, 1);
for (let i = 1; i <= 200; i++) {
  const before = libraryPose((i - 1) / 200);
  const after = libraryPose(i / 200);
  for (const key of Object.keys(after)) {
    assert.ok(after[key] >= before[key] && after[key] - before[key] < .04);
  }
  if (after.arrival > 0) assert.equal(after.twilight, 1);
  if (after.text > 0) assert.equal(after.arrival, 1);
}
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
for (let i = 1; i <= 200; i++) {
  const current = railPose(i / 200);
  const previous = railPose((i - 1) / 200);
  for (const [key, value] of Object.entries(current)) {
    assert.ok(value >= previous[key] && value <= 1);
  }
  assert.ok(!current.glass || current.approach === 1);
  assert.ok(!current.arrival || current.run === 1);
  assert.ok(!current.settle || current.arrival > .5);
  assert.ok(!current.notes || current.settle > .94);
}
assert.ok(Object.values(railPose(0)).every(value => value === 0));
assert.ok(Object.values(railPose(1)).every(value => value === 1));
// The sharp painting must stay on its mount until it covers the viewport.
const { railProjection } = loadSource("../src/lib/rail-camera.ts");
for (const [w, h, width] of [[390, 844, 70], [1440, 900, 152], [1920, 1080, 184]]) {
  const rect = { left: w * .97 - width, top: h * .44, width, height: width / 1.5 };
  for (let step = 0; step <= 440; step++) {
    const t = step / 1000;
    const { left, top, zoom, scale, tx, ty } = railProjection(t, railPose(t), rect, w, h);
    assert.ok(Math.abs(left - (w/2 + tx + (rect.left - w/2) * zoom)) < 1e-6);
    assert.ok(Math.abs(top - (h/2 + ty + (rect.top - h/2) * zoom)) < 1e-6);
    assert.ok(Math.abs(width * zoom - 1536 * scale) < 1e-6);
    if (step === 440) {
      assert.ok(left <= 0 && top <= 0 && left + 1536 * scale >= w && top + 1024 * scale >= h);
    }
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
  const layers = descent(mix);
  assert.ok(Object.values(layers).every(value => value >= 0 && value <= 1));
  assert.ok(!layers.pigment || layers.exit >= .9);
  assert.ok(layers.title <= layers.study);
  if (mix < 1) assert.equal(pose(1 + mix).clip, "none");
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
assert.equal(eyeTarget(.01, -17.279999, 1728), 0);
assert.equal(eyeTarget(.99, 17.279999, 1728), 1);
assert.equal(eyeReveal(1).story, 1);
// At rest the mobile painting is shorter than the viewport. The visible
// part must keep the same magnification on both axes as each edge exits.
for (const [width, height] of [[360, 640], [390, 844], [430, 932]]) {
  const h = Math.min(height * (height <= 700 ? .52 : .57), 510) * 1.05;
  const w = h * 1679 / 937;
  const left = (width - w) / 2;
  const top = 53 - h * .025 / 1.05;
  const x = left + 767.4 * w / 1679;
  const y = top + 336 * h / 937;
  for (let step = 0; step <= 278; step++) {
    const mix = step / 1000;
    const scale = eyeScale(mix);
    const center = eyeReveal(mix).center;
    for (const [origin, size, pivot, viewport, pixels] of [[left, w, x, width, 1679], [top, h, y, height, 937]]) {
      const target = pivot + (viewport / 2 - pivot) * center;
      const slice = portraitSlice((origin - pivot) * scale + target, size * scale, viewport, pixels);
      assert.ok(slice.source >= 0 && slice.source + slice.sourceLength <= pixels + 1e-8);
      assert.ok(Math.abs(slice.length / slice.sourceLength - scale * h / 937) < 1e-8);
      const pupil = (pivot - origin) * pixels / size;
      assert.ok(Math.abs(slice.start + (pupil - slice.source) * slice.length / slice.sourceLength - target) < 1e-8);
    }
  }
}
console.log("Motion checks passed: forward/reverse parity, boundaries, zoom and staged reveals.");

assert.equal(atelier(0).exit, 0);
assert.ok(atelier(.79).flight < 1);
assert.equal(atelier(.8).flight, 1);
assert.equal(atelier(.48).near, 1);
for (const key of ["title", "prints"]) {
  assert.equal(atelier(.57)[key], 0);
  assert.ok(atelier(.75)[key] > 0 && atelier(.75)[key] < 1);
  assert.equal(atelier(1)[key], 1);
}
for (let step = 0; step <= 100; step++) {
  const t = step / 100;
  const layer = atelier(t);
  if (layer.wall > 0) assert.equal(layer.exit, 1);
  if (layer.light > 0) assert.equal(layer.wall, 1);
  if (layer.flight === 1) {
    assert.equal(layer.light, 1);
    assert.equal(layer.near, 0);
  }
  assert.ok(Object.values(layer).every(value => value >= 0 && value <= 1));
}
