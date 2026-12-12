import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const M = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("the slope of a displacement-time graph is the velocity", () => {
  const s = M.slopes([{ t: 0, value: 0 }, { t: 2, value: 10 }, { t: 4, value: 10 }]);
  assert.equal(s.length, 2);
  close(s[0].slope, 5);
  close(s[1].slope, 0);
  close(s[0].change, 10);
});

test("a displacement-time graph in full", () => {
  const r = M.readDisplacementGraph([{ t: 0, value: 0 }, { t: 2, value: 10 }, { t: 4, value: 10 }, { t: 6, value: 0 }]);
  close(r.displacement, 0);
  close(r.distance, 20);
  close(r.averageVelocity, 0);
  close(r.averageSpeed, 20 / 6);
  close(r.fastest, 5);
  assert.equal(r.stopped, true);
  assert.equal(r.kind, "displacement-time");
});

test("the area under a velocity-time graph is the displacement", () => {
  const a = M.areas([{ t: 0, value: 0 }, { t: 2, value: 10 }]);
  close(a[0].area, 10);
  close(a[0].mean, 5);
  const r = M.readVelocityGraph([{ t: 0, value: 0 }, { t: 2, value: 10 }, { t: 4, value: 10 }]);
  close(r.displacement, 30);
  close(r.distance, 30);
  close(r.averageVelocity, 7.5);
});

test("a velocity that turns round: distance is more than displacement", () => {
  const r = M.readVelocityGraph([{ t: 0, value: 4 }, { t: 2, value: 4 }, { t: 4, value: -4 }, { t: 6, value: -4 }]);
  close(r.displacement, 0);
  close(r.distance, 16);
  assert.equal(r.reversedDirection, true);
  close(r.fastest, 4);
});

test("the acceleration is the slope of a velocity-time graph", () => {
  const r = M.readVelocityGraph([{ t: 0, value: 0 }, { t: 2, value: 6 }, { t: 4, value: 6 }]);
  assert.equal(r.accelerations.length, 2);
  close(r.accelerations[0].acceleration, 3);
  close(r.accelerations[1].acceleration, 0);
});

test("a negative displacement reads as a negative velocity", () => {
  const r = M.readDisplacementGraph([{ t: 0, value: 20 }, { t: 4, value: 0 }]);
  close(r.displacement, -20);
  close(r.distance, 20);
  close(r.averageVelocity, -5);
  close(r.slowest, -5);
});

test("what it refuses", () => {
  assert.throws(() => M.slopes([{ t: 0, value: 1 }]), /نقطتين على الأقل/);
  assert.throws(() => M.slopes([{ t: 0, value: 1 }, { t: 0, value: 2 }]), /متزايدة/);
  assert.throws(() => M.slopes([{ t: 2, value: 1 }, { t: 1, value: 2 }]), /متزايدة/);
  assert.throws(() => M.areas([{ t: 0, value: "abc" }, { t: 1, value: 2 }]), /لازم يكون رقم/);
  assert.throws(() => M.summarise([{ t: 0, value: 0 }, { t: 1, value: 1 }], "speed-time"), /displacement-time/);
  assert.throws(() => M.slopes([null, { t: 1, value: 1 }]), /لازم تكون/);
});

test("the file defines the global for a bare page with no module", () => {
  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, Array: Array, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.MotionGraphs.readVelocityGraph, "function");
  const r = box.MotionGraphs.readVelocityGraph([{ t: 0, value: 0 }, { t: 2, value: 10 }]);
  close(r.displacement, 10);
});