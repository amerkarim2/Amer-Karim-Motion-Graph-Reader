import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const M = require("../lib.js");

const P = (s) => {
  const r = M.parse(s);
  assert.equal(r.ok, true, `${JSON.stringify(s)}: ${r.reason}`);
  return r.points;
};

test("reading the points off the graph", () => {
  assert.deepEqual(P("0 0\n2 10\n4 10"), [{ t: 0, v: 0 }, { t: 2, v: 10 }, { t: 4, v: 10 }]);
  assert.deepEqual(P("0,0 ; 2,10"), [{ t: 0, v: 0 }, { t: 2, v: 10 }], "commas and semicolons");
  assert.deepEqual(P("0 −5\n1 0")[0], { t: 0, v: -5 }, "typographic minus");
});

test("bad graphs are refused with a reason", () => {
  assert.equal(M.parse("0 0").ok, false, "one point is not a graph");
  assert.equal(M.parse("0 0\n1 1\n2 2").ok, true, "three increasing points are fine");
  assert.equal(M.parse("0 0\n0 5").ok, false, "times must increase");
  assert.match(M.parse("0 0\n0 5").reason, /Times must increase/);
  assert.equal(M.parse("0 0\n1 x").ok, false);
  assert.equal(M.parse("0 0 1").ok, false, "three numbers on a line");
  assert.equal(M.parse("").ok, false);
});

test("steady acceleration", () => {
  const a = M.analyse(P("0 0\n2 10"));
  assert.equal(a.segments.length, 1);
  assert.equal(a.segments[0].acceleration, 5);
  assert.equal(a.segments[0].displacement, 10);
  assert.equal(a.segments[0].kind, "speeding up");
  assert.equal(a.displacement, 10);
  assert.equal(a.distance, 10);
  assert.equal(a.averageVelocity, 5);
  assert.equal(a.averageSpeed, 5);
  assert.equal(a.maxSpeed, 10);
  assert.equal(a.duration, 2);
});

test("constant velocity and standing still", () => {
  const c = M.analyse(P("0 5\n4 5"));
  assert.equal(c.segments[0].acceleration, 0);
  assert.equal(c.segments[0].kind, "constant velocity");
  assert.equal(c.displacement, 20);
  assert.equal(c.distance, 20);
  const still = M.analyse(P("0 0\n3 0"));
  assert.equal(still.segments[0].kind, "at rest");
  assert.equal(still.distance, 0);
});

test("turning around: distance is not displacement", () => {
  const a = M.analyse(P("0 5\n2 -5"));
  assert.equal(a.segments[0].kind, "turns around");
  assert.equal(a.displacement, 0, "it comes back to where it started");
  assert.equal(a.distance, 5, "but it travelled 5 m out and 5 m back");
  assert.equal(a.averageVelocity, 0);
  assert.equal(a.averageSpeed, 2.5);
});

test("slowing down to a stop", () => {
  const a = M.analyse(P("0 10\n2 0"));
  assert.equal(a.segments[0].kind, "slowing down");
  assert.equal(a.segments[0].acceleration, -5);
  assert.equal(a.distance, 10);
});

test("a graph in four parts adds up", () => {
  const a = M.analyse(P("0 0\n2 10\n4 10\n6 0"));
  assert.equal(a.segments.length, 3);
  assert.deepEqual(a.segments.map((s) => s.displacement), [10, 20, 10]);
  assert.equal(a.displacement, 40);
  assert.equal(a.distance, 40);
  assert.equal(a.duration, 6);
});

test("velocity at a time", () => {
  const p = P("0 0\n2 10\n4 10");
  assert.equal(M.velocityAt(p, 0), 0);
  assert.equal(M.velocityAt(p, 1), 5);
  assert.equal(M.velocityAt(p, 2), 10);
  assert.equal(M.velocityAt(p, 3), 10);
  assert.equal(M.velocityAt(p, -1), null, "before the graph");
  assert.equal(M.velocityAt(p, 5), null, "after the graph");
});

test("displacement between two times", () => {
  const p = P("0 0\n2 10\n4 10");
  assert.equal(M.displacementBetween(p, 0, 4), 30);
  assert.equal(M.displacementBetween(p, 1, 3), 17.5, "(5 + 10)/2 over the last second of the ramp, then 10 m/s for a second");
  assert.equal(M.displacementBetween(p, 2, 2), 0);
  assert.equal(M.displacementBetween(p, 3, 1), null, "backwards in time");
  assert.equal(M.displacementBetween(p, 0, 9), null, "outside the graph");
});

test("positions from the velocity graph", () => {
  const p = P("0 0\n2 10\n4 10");
  assert.deepEqual(M.positions(p, 0), [{ t: 0, x: 0 }, { t: 2, x: 10 }, { t: 4, x: 30 }]);
  assert.deepEqual(M.positions(p, 100).map((r) => r.x), [100, 110, 130], "starting from a position");
});

test("the page loads the same library the tests run", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const lib = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  assert.match(html, /<script src="lib\.js"><\/script>/);
  assert.match(lib, /root\.MotionLib = api/);
  for (const fn of ["parse", "analyse", "velocityAt", "displacementBetween", "positions"]) {
    assert.match(html, new RegExp("MotionLib\\." + fn + "\\("), `page never calls MotionLib.${fn}`);
  }
  assert.match(html, /Amer Karim/);
});
