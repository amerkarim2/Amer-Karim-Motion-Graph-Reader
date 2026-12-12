// Amer Karim Motion Graph Reader - a set of points read off a displacement-time or a velocity-time graph,
// turned into the speeds, the accelerations, the distance and the displacement they describe (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }

  function checkPoints(points) {
    if (!Array.isArray(points) || points.length < 2) throw new Error('لازم نقطتين على الأقل');
    var out = points.map(function (p, i) {
      if (!p || typeof p !== 'object') throw new Error('النقطة رقم ' + (i + 1) + ' لازم تكون {t, value}');
      return { t: num(p.t, 'الزمن في النقطة ' + (i + 1)), value: num(p.value, 'القيمة في النقطة ' + (i + 1)) };
    });
    for (var i = 1; i < out.length; i++) {
      if (out[i].t <= out[i - 1].t) throw new Error('الأزمنة لازم تكون متزايدة');
    }
    return out;
  }

  // the slope of each straight piece of a displacement-time graph is the velocity on that piece
  function slopes(points) {
    var p = checkPoints(points);
    var out = [];
    for (var i = 1; i < p.length; i++) {
      var dt = p[i].t - p[i - 1].t;
      out.push({
        from: p[i - 1].t,
        to: p[i].t,
        dt: dt,
        change: p[i].value - p[i - 1].value,
        slope: (p[i].value - p[i - 1].value) / dt
      });
    }
    return out;
  }

  // the area under each piece of a velocity-time graph is the displacement on that piece
  function areas(points) {
    var p = checkPoints(points);
    var out = [];
    for (var i = 1; i < p.length; i++) {
      var dt = p[i].t - p[i - 1].t;
      var mean = (p[i].value + p[i - 1].value) / 2;
      out.push({ from: p[i - 1].t, to: p[i].t, dt: dt, mean: mean, area: mean * dt });
    }
    return out;
  }

  function readDisplacementGraph(points) {
    var pieces = slopes(points);
    var total = 0, distance = 0, maxSpeed = 0, minSpeed = 0;
    pieces.forEach(function (piece) {
      total += piece.change;
      distance += Math.abs(piece.change);
      if (Math.abs(piece.slope) > maxSpeed) maxSpeed = Math.abs(piece.slope);
      if (piece.slope < minSpeed) minSpeed = piece.slope;
    });
    var p = checkPoints(points);
    var span = p[p.length - 1].t - p[0].t;
    return {
      kind: 'displacement-time',
      pieces: pieces,
      displacement: total,
      distance: distance,
      averageVelocity: total / span,
      averageSpeed: distance / span,
      fastest: maxSpeed,
      slowest: minSpeed,
      span: span,
      stopped: pieces.some(function (piece) { return piece.slope === 0; })
    };
  }

  function readVelocityGraph(points) {
    var pieces = areas(points);
    var displacement = 0, distance = 0, maxSpeed = 0, reversed = false;
    pieces.forEach(function (piece) {
      displacement += piece.area;
      distance += Math.abs(piece.area);
      if (Math.abs(piece.mean) > maxSpeed) maxSpeed = Math.abs(piece.mean);
      if (piece.area < 0) reversed = true;
    });
    var accel = slopes(points).map(function (s) {
      return { from: s.from, to: s.to, acceleration: s.slope };
    });
    var p = checkPoints(points);
    var span = p[p.length - 1].t - p[0].t;
    return {
      kind: 'velocity-time',
      pieces: pieces,
      accelerations: accel,
      displacement: displacement,
      distance: distance,
      averageVelocity: displacement / span,
      averageSpeed: distance / span,
      fastest: maxSpeed,
      span: span,
      reversedDirection: reversed
    };
  }

  function summarise(points, kind) {
    if (kind !== 'displacement-time' && kind !== 'velocity-time') {
      throw new Error('نوع الجراف لازم يكون displacement-time أو velocity-time');
    }
    return kind === 'displacement-time' ? readDisplacementGraph(points) : readVelocityGraph(points);
  }

  var api = {
    slopes: slopes,
    areas: areas,
    readDisplacementGraph: readDisplacementGraph,
    readVelocityGraph: readVelocityGraph,
    summarise: summarise
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.MotionGraphs = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);