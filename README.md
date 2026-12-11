# Amer Karim — Motion Graph Reader

Type the points of a velocity-time graph and the page reads the motion off it:
the acceleration on each straight piece, the displacement, the distance
travelled, the average velocity and the average speed.

Live page: <https://amerkarim114-hab.github.io/Amer-Karim-Motion-Graph-Reader/>

## How to use it

Write the points as "time velocity", separated by semicolons, in order of
increasing time:

```
0 0; 2 10; 4 10; 6 0
```

That graph speeds up for 2 s, holds 10 m/s for 2 s, then stops over 2 s. The
library also accepts newlines (one point per line) and commas, which is what the
tests use.

## What it gets right, and where it is easy to go wrong

The one place students lose marks is the difference between distance and
displacement. The page computes them separately and never mixes them up: on a
graph that crosses the time axis, the displacement can be zero while the
distance is not, and the page says which is which.

- **Displacement** is the area under the graph with its sign, so a piece below
  the axis takes away from the total.
- **Distance** is the area with the sign thrown away, so the trip back adds to
  the total.
- **Average velocity** is displacement over time; **average speed** is distance
  over time. They are equal only when the graph never crosses the axis.

Each straight piece is also named: speeding up, slowing down, constant
velocity, at rest, or turning around.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the test suite. The
suite checks a steady acceleration, constant velocity, standing still, a graph
that turns around (displacement 0, distance 5 m), a graph that slows to a stop,
a four-part graph that adds up to 40 m, velocity at a time, displacement over a
sub-interval, and the positions built from the velocity graph. It also checks
the refusals: one point, times that do not increase, a line that is not two
numbers.

## Run it

```sh
git clone https://github.com/amerkarim114-hab/Amer-Karim-Motion-Graph-Reader.git
cd Amer-Karim-Motion-Graph-Reader
node --test        # 11 tests, Node 18 or newer
```

Open `index.html` in a browser for the page. No build step, no network calls.

## Files

- `lib.js` — parsing, the segment analysis, interpolation and positions (UMD: `require("./lib.js")` in Node, `MotionLib` in the browser).
- `index.html` — the page: read the graph, velocity at a time, displacement between two times, positions.
- `test/motion-graph.test.mjs` — maths tests and page-wiring checks.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.
