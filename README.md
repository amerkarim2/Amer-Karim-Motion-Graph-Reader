# Amer Karim — Motion Graph Reader

Reading motion graphs as a working page: the points taken off a displacement-time or a velocity-time graph,
turned into the velocity or acceleration of each straight piece, the distance and the displacement of the whole
journey, and the cases a student is asked about, such as standing still and turning round.

Live page: <https://amerkarim2.github.io/Amer-Karim-Motion-Graph-Reader/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **A displacement-time graph**: the slope of each piece is the velocity on it, the change in height is the
  displacement, and the page reports the total displacement, the distance, the average velocity and the average
  speed, plus whether the body stood still at any point.
- **A velocity-time graph**: the area under each piece is the displacement on it, the slope is the acceleration,
  and the same totals are reported, with a flag for the journey that turned round, where the distance is larger
  than the displacement.
- **Distance against displacement**, kept apart on purpose, because a graph that goes up and comes back down has
  a displacement of zero and a distance that is not zero.
- **Each piece listed** with its times, so the answer can be checked against the graph by hand.
- Refusals: fewer than two points, times that are not strictly increasing, a point that is not a pair, text
  where a number belongs, and a graph type that is not one of the two.

## Worked cases

- Up to 10 m in 2 s, still for 2 s, back to 0 in 2 s: displacement 0, distance 20 m, average velocity 0, average
  speed 3.33 m/s, and the page says the body stood still.
- 0 to 10 m/s in 2 s then held for 2 s: displacement 30 m and average velocity 7.5 m/s.
- 4 m/s for 2 s then −4 m/s for 2 s: displacement 0 but distance 16 m, with the reversal flagged.

## What it does not do

Straight pieces only: a curved graph is read as the straight lines between the points you give it, which is
exactly what a table of readings from an experiment is. No curve fitting, no interpolation between the points,
and no units conversion.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the slopes and changes
of a two-piece graph, the full reading of a there-and-back displacement graph, the area and mean of a velocity
piece and the totals of a three-point one, the reversal case where distance and displacement part company, the
accelerations of a speeding-up then steady graph, a purely negative displacement, every refusal, and that the
file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, two sections, Arabic labels, numbers isolated left to right.
- `test/motion.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.