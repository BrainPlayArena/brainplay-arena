/* Puzzle generator + solver-based ambiguity check. Works in browser and Node. */
(function (g) {
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(n, f) { var a = []; for (var i = 0; i < n; i++) a.push(f(i)); return a; }

  /* ---- pattern definitions ---- */
  function defs(ri, pick) {
    var squares = function (big) { return function () { var o = big ? ri(5, 12) : ri(1, 4), c = big ? ri(10, 60) : ri(0, 10); return { rule: "squares", p: { o: o, c: c }, seq: rng(6, function (i) { return (o + i) * (o + i) + c; }) }; }; };
    var fib = function (big) { return function () { var a = ri(1, big ? 9 : 6), b = ri(1, big ? 9 : 6), s = [a, b]; for (var i = 2; i < (big ? 8 : 7); i++) s.push(s[i - 1] + s[i - 2]); return { rule: "fib", p: {}, seq: s }; }; };
    return {
      easy: [
        function () { var s = ri(1, 20), d = ri(2, 9); return { rule: "arith", p: { s: d }, seq: rng(6, function (i) { return s + d * i; }) }; },
        function () { var s = ri(40, 90), d = ri(2, 9); return { rule: "sub", p: { s: d }, seq: rng(6, function (i) { return s - d * i; }) }; },
        function () { var s = ri(1, 3); return { rule: "mul", p: { r: 2 }, seq: rng(6, function (i) { return s * Math.pow(2, i); }) }; }
      ],
      medium: [
        function () { var s = ri(1, 10), d = ri(1, 4), k = ri(1, 3), q = [s]; for (var i = 0; i < 6; i++) q.push(q[i] + d + k * i); return { rule: "addInc", p: { d: d, k: k, e: d + k, f: d + 2 * k }, seq: q }; },
        squares(false), fib(false),
        function () { var s = ri(1, 15), a = ri(1, 5), b = ri(2, 9); if (a === b) b++; var q = [s]; for (var i = 1; i < 7; i++) q.push(q[i - 1] + (i % 2 ? a : b)); return { rule: "alt", p: { a: a, b: b }, seq: q }; },
        function () { var s = ri(1, 3), r = 3; return { rule: "mul", p: { r: r }, seq: rng(6, function (i) { return s * Math.pow(r, i); }) }; }
      ],
      hard: [
        function () { var o = ri(1, 3), c = ri(0, 10); return { rule: "cubes", p: { o: o, c: c }, seq: rng(6, function (i) { return Math.pow(o + i, 3) + c; }) }; },
        function () { var e = ri(1, 10), a = ri(3, 8), od = ri(1, 3); return { rule: "inter", p: { a: a }, seq: rng(8, function (i) { return i % 2 ? od * Math.pow(2, (i - 1) / 2) : e + a * (i / 2); }) }; },
        function () { var p = pick([2, 3]), q = ri(1, 5), s = ri(1, 4), x = [s]; for (var i = 1; i < 6; i++) x.push(p * x[i - 1] + q); return { rule: "linP", p: { p: p, q: q }, seq: x }; },
        function () { var p = pick([2, 3]), q = ri(1, 5), s = ri(4, 9), x = [s]; for (var i = 1; i < 6; i++) x.push(p * x[i - 1] - q); return { rule: "linM", p: { p: p, q: q }, seq: x }; },
        fib(true), squares(true)
      ]
    };
  }

  /* ---- solver: every plausible rule family must agree on one answer ---- */
  function isPoly(s, d) { if (s.length < d + 2) return false; var a = s.slice(); for (var k = 0; k < d; k++) { var b = []; for (var i = 1; i < a.length; i++) b.push(a[i] - a[i - 1]); a = b; } return a.every(function (v) { return v === a[0]; }); }
  function isFib(s) { if (s.length < 4) return false; for (var i = 2; i < s.length; i++) if (s[i] !== s[i - 1] + s[i - 2]) return false; return true; }
  function linFit(s) { if (s[1] === s[0]) return null; var p = (s[2] - s[1]) / (s[1] - s[0]); return { p: p, q: s[1] - p * s[0] }; }
  function isLin(s) { if (s.length < 4) return false; var f = linFit(s); if (!f) return false; for (var i = 0; i + 1 < s.length; i++) if (Math.abs(s[i + 1] - (f.p * s[i] + f.q)) > 1e-9) return false; return true; }
  function isSub(a) { if (a.length < 3) return false; if (isPoly(a, 1)) return true; if (a[0] === 0 || a[1] === 0) return false; for (var i = 1; i + 1 < a.length; i++) if (a[i + 1] * a[i - 1] !== a[i] * a[i]) return false; return true; }
  function isInter(s) { if (s.length < 6) return false; return isSub(s.filter(function (_, i) { return i % 2 === 0; })) && isSub(s.filter(function (_, i) { return i % 2 === 1; })); }
  function consistent(f) { return isPoly(f, 1) || isPoly(f, 2) || isPoly(f, 3) || isFib(f) || isLin(f) || isInter(f); }
  function candidates(seq, h) {
    var known = [], out = {}, n = seq.length;
    seq.forEach(function (v, i) { if (i !== h) known.push([i, v]); });
    function add(c) { if (isFinite(c) && Math.abs(c - Math.round(c)) < 1e-6) out[Math.round(c)] = 1; }
    for (var d = 1; d <= 3; d++) { var pts = known.slice(0, d + 1), c = 0; pts.forEach(function (a, ai) { var t = a[1]; pts.forEach(function (b, bi) { if (ai !== bi) t *= (h - b[0]) / (a[0] - b[0]); }); c += t; }); add(c); }
    add(h >= 2 ? seq[h - 1] + seq[h - 2] : seq[h + 2] - seq[h + 1]);
    for (var i = 0; i + 2 < n; i++) if (i !== h && i + 1 !== h && i + 2 !== h) { var f = linFit(seq.slice(i, i + 3)); if (f && f.p !== 0) add(h > 0 ? f.p * seq[h - 1] + f.q : (seq[1] - f.q) / f.p); break; }
    var sub = known.filter(function (a) { return a[0] % 2 === h % 2; }).map(function (a) { return [(a[0] - h % 2) / 2, a[1]]; }), kh = (h - h % 2) / 2;
    if (sub.length >= 2) { var u = sub[0], w = sub[1]; add(u[1] + (w[1] - u[1]) / (w[0] - u[0]) * (kh - u[0])); if (u[1] !== 0 && w[0] - u[0] === 1) add(u[1] * Math.pow(w[1] / u[1], kh - u[0])); }
    return Object.keys(out).map(Number).filter(function (c) { var f = seq.slice(); f[h] = c; return consistent(f); });
  }
  function validate(seq, h, answer) {
    if (seq.some(function (v) { return Math.abs(v) > 9999; })) return false;
    if (seq.every(function (v) { return v === seq[0]; })) return false;
    var c = candidates(seq, h); return c.length === 1 && c[0] === answer;
  }

  function make(diff, seed) {
    var rnd = mulberry32(seed >>> 0);
    var ri = function (a, b) { return a + Math.floor(rnd() * (b - a + 1)); }, pick = function (a) { return a[Math.floor(rnd() * a.length)]; };
    var list = defs(ri, pick)[diff];
    for (var tries = 0; tries < 200; tries++) {
      var d = pick(list)(), n = d.seq.length, h = ri(1, n - 1);
      if (d.seq.some(function (v) { return v <= 0 && d.rule !== "sub"; })) continue;
      if (validate(d.seq, h, d.seq[h])) return { diff: diff, rule: d.rule, p: d.p, hole: h, answer: d.seq[h], seq: d.seq.map(function (v, i) { return i === h ? null : v; }) };
    }
    throw new Error("Could not generate puzzle");
  }
  var DAILY = ["easy", "easy", "medium", "medium", "hard"];
  var api = {
    hash: hash, make: make, validate: validate,
    daily: function (date) { return DAILY.map(function (d, i) { return make(d, hash("brainplay:" + date + ":" + i)); }); },
    practice: function (diff, n) {
      var out = [], seen = {}, base = (g.crypto && g.crypto.getRandomValues) ? g.crypto.getRandomValues(new Uint32Array(1))[0] : Math.floor(Math.random() * 4294967296);
      for (var i = 0; out.length < n && i < n * 20; i++) { var p = make(diff, base + i * 7919), k = p.seq.join(","); if (!seen[k]) { seen[k] = 1; out.push(p); } }
      return out;
    }
  };
  g.BPA = g.BPA || {}; g.BPA.Puzzles = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
