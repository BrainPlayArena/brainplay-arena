/* Odd Tile Rush - puzzle engine. No DOM, no storage, no ads: pure data, so it can be tested in Node.
 * Every puzzle = n*n identical tiles + exactly ONE tile that differs in exactly ONE attribute.
 * Colour is identical on every tile of a puzzle and is never the clue. */
(function (g) {
  "use strict";
  /* ================= TUNING BLOCK: all difficulty numbers live here =================
   * n: grid size | size: odd/base size ratio (minimum) | rot: minimum rotation difference in degrees
   * shape/fill: highest allowed "similarity rating" of the differing pair (1 = very different, 3 = similar)
   * Values are design estimates and should be adjusted after human playtesting. */
  var A3 = ["shape", "size", "fill"], A4 = A3.concat("rotation"), A5 = A4.concat("mirror");
  var LEVELS = [null,
    { n: 3, size: 1.70, rot: 90, shape: 1, fill: 1, attrs: A3 }, { n: 3, size: 1.55, rot: 90, shape: 1, fill: 1, attrs: A3 },
    { n: 3, size: 1.50, rot: 90, shape: 1, fill: 1, attrs: A4 }, { n: 4, size: 1.40, rot: 60, shape: 1, fill: 1, attrs: A5 },
    { n: 4, size: 1.35, rot: 50, shape: 1, fill: 1, attrs: A5 }, { n: 4, size: 1.30, rot: 40, shape: 2, fill: 2, attrs: A5 },
    { n: 4, size: 1.25, rot: 35, shape: 2, fill: 2, attrs: A5 }, { n: 5, size: 1.22, rot: 30, shape: 2, fill: 2, attrs: A5 },
    { n: 5, size: 1.20, rot: 26, shape: 3, fill: 3, attrs: A5 }, { n: 5, size: 1.18, rot: 22, shape: 3, fill: 3, attrs: A5 },
    { n: 5, size: 1.16, rot: 20, shape: 3, fill: 3, attrs: A5 }, { n: 5, size: 1.15, rot: 20, shape: 3, fill: 3, attrs: A5 }];
  var MAX_LEVEL = 12, FLOOR_SIZE = 1.15, FLOOR_ROT = 20, ROUNDS_PER_LEVEL = 3, SIZE_TOL = 0.006;
  var START = { easy: 1, medium: 4, hard: 7, daily: 4, tutorial: 1 };
  /* ================================================================================== */
  var SYM = ["circle", "square", "triangle", "diamond", "pentagon", "hexagon", "octagon", "star", "plus"];   /* look the same when rotated or mirrored */
  var ASYM = ["L", "flag", "wedge", "bolt"];                                                                 /* no rotational or mirror symmetry */
  var FILLS = ["solid", "outline", "stripes", "dots"];
  var COLORS = ["#191B3A", "#0B6B62", "#B3204F", "#4B3FD6", "#8A4B00", "#1E5FA8"];   /* all dark enough for 4.5:1 on white */
  function key(a, b) { return a < b ? a + "|" + b : b + "|" + a; }
  function setOf(list) { var o = {}; list.forEach(function (p) { o[key(p[0], p[1])] = 1; }); return o; }
  var SH2 = setOf([["circle", "hexagon"], ["square", "octagon"], ["triangle", "diamond"]]);
  var SH3 = setOf([["pentagon", "hexagon"], ["square", "diamond"], ["triangle", "pentagon"]]);
  var FL2 = setOf([["outline", "stripes"], ["outline", "dots"]]), FL3 = setOf([["stripes", "dots"]]);
  function shapeRating(a, b) { var k = key(a, b); return SH3[k] ? 3 : SH2[k] ? 2 : 1; }
  function fillRating(a, b) { var k = key(a, b); return FL3[k] ? 3 : FL2[k] ? 2 : 1; }

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function r4(x) { return Math.round(x * 10000) / 10000; }
  function copy(t) { return { shape: t.shape, size: t.size, rot: t.rot, mirror: t.mirror, fill: t.fill }; }
  function norm(d) { return ((Math.round(d) % 360) + 360) % 360; }
  function sig(t) { return [t.shape, t.size.toFixed(4), norm(t.rot), t.mirror ? 1 : 0, t.fill].join("|"); }
  function pairPool(list, rate, cap, rnd) {
    var all = [], i, j;
    for (i = 0; i < list.length; i++) for (j = i + 1; j < list.length; j++) { var r = rate(list[i], list[j]); if (r <= cap) all.push([list[i], list[j], r]); }
    var top = all.filter(function (p) { return p[2] === cap; });
    return pick(rnd, top.length && rnd() < 0.6 ? top : all);
  }
  function build(level, rnd, hist) {
    var L = LEVELS[level], n = L.n, h = hist.length;
    var attrs = L.attrs.filter(function (a) { return !(h >= 2 && hist[h - 1] === a && hist[h - 2] === a); });   /* never 3 identical attributes in a row */
    var attr = pick(rnd, attrs), bs = r4(Math.min(0.8, 0.94 / L.size));
    var base = { shape: "circle", size: bs, rot: 0, mirror: false, fill: pick(rnd, FILLS) };
    if (attr === "rotation" || attr === "mirror") { base.shape = pick(rnd, ASYM); base.rot = ri(rnd, 0, 359); }
    else if (attr !== "shape") { base.shape = pick(rnd, SYM.concat(ASYM)); if (ASYM.indexOf(base.shape) >= 0) base.rot = ri(rnd, 0, 359); }
    var odd = copy(base);
    if (attr === "size") odd.size = r4(rnd() < 0.5 ? bs * L.size : bs / L.size);
    else if (attr === "rotation") odd.rot = norm(base.rot + (rnd() < 0.5 ? 1 : -1) * (L.rot + ri(rnd, 0, 40)));
    else if (attr === "mirror") odd.mirror = true;
    else if (attr === "shape") { var p = pairPool(SYM, shapeRating, L.shape, rnd), sw = rnd() < 0.5; base.shape = sw ? p[1] : p[0]; odd = copy(base); odd.shape = sw ? p[0] : p[1]; }
    else if (attr === "fill") { var q = pairPool(FILLS, fillRating, L.fill, rnd), s2 = rnd() < 0.5; base.fill = s2 ? q[1] : q[0]; odd = copy(base); odd.fill = s2 ? q[0] : q[1]; }
    var at = ri(rnd, 0, n * n - 1), tiles = [];
    for (var i = 0; i < n * n; i++) tiles.push(copy(i === at ? odd : base));
    return { level: level, n: n, attr: attr, tiles: tiles, odd: at, color: ri(rnd, 0, COLORS.length - 1) };
  }
  /* Independent validation: exactly one odd tile, differing in exactly one attribute, by at least the visibility floor. */
  function validate(p) {
    var L = p && LEVELS[p.level]; if (!L || p.n !== L.n || !p.tiles || p.tiles.length !== p.n * p.n || !(p.odd >= 0 && p.odd < p.tiles.length)) return false;
    var s = p.tiles.map(sig), o = s[p.odd], base = null, i;
    for (i = 0; i < s.length; i++) { if (i === p.odd) continue; if (base === null) base = s[i]; else if (s[i] !== base) return false; if (s[i] === o) return false; }
    var b = p.tiles[(p.odd + 1) % p.tiles.length], d = p.tiles[p.odd], diffs = [];
    if (b.shape !== d.shape) diffs.push("shape");
    if (Math.abs(b.size - d.size) > 1e-9) diffs.push("size");
    if (norm(b.rot) !== norm(d.rot)) diffs.push("rotation");
    if (b.mirror !== d.mirror) diffs.push("mirror");
    if (b.fill !== d.fill) diffs.push("fill");
    if (diffs.length !== 1 || diffs[0] !== p.attr || L.attrs.indexOf(p.attr) < 0) return false;
    p.tiles.forEach(function (t) { if (t.size < 0.2 || t.size > 0.95) diffs.push("bad"); if (SYM.indexOf(t.shape) >= 0 && (norm(t.rot) !== 0 || t.mirror)) diffs.push("bad"); if (SYM.indexOf(t.shape) < 0 && ASYM.indexOf(t.shape) < 0) diffs.push("bad"); });
    if (diffs.length !== 1) return false;
    if (p.attr === "size") { var rr = Math.max(b.size, d.size) / Math.min(b.size, d.size); return rr >= Math.max(FLOOR_SIZE, L.size) - SIZE_TOL; }
    if (p.attr === "rotation") { if (ASYM.indexOf(b.shape) < 0) return false; var dl = Math.abs(norm(b.rot) - norm(d.rot)); dl = Math.min(dl, 360 - dl); return dl >= Math.max(FLOOR_ROT, L.rot) && dl <= 180; }
    if (p.attr === "mirror") return ASYM.indexOf(b.shape) >= 0;
    if (p.attr === "shape") return SYM.indexOf(b.shape) >= 0 && SYM.indexOf(d.shape) >= 0 && shapeRating(b.shape, d.shape) <= L.shape;
    if (p.attr === "fill") return fillRating(b.fill, d.fill) <= L.fill;
    return false;
  }
  /* A Sequence is fully determined by (seed, start level): same inputs => identical puzzles on every device. */
  function Sequence(seed, start) { this.seed = seed; this.start = start; this.hist = []; this.cache = []; }
  Sequence.prototype.levelFor = function (k) { return Math.min(MAX_LEVEL, this.start + Math.floor(k / ROUNDS_PER_LEVEL)); };
  Sequence.prototype.get = function (k) {
    while (this.cache.length <= k) {
      var i = this.cache.length, lvl = this.levelFor(i), p = null;
      for (var t = 0; t < 20 && !p; t++) { var c = build(lvl, mulberry32(hash(this.seed + ":" + i + (t ? ":r" + t : ""))), this.hist); if (validate(c)) p = c; }
      if (!p) throw new Error("puzzle generation failed");
      this.hist.push(p.attr); this.cache.push(p);
    }
    return this.cache[k];
  };
  /* Scoring: accuracy dominates. Speed adds at most 20% of a tap's base value. */
  function tapScore(level, ms, streak) {
    var b = 100 + 15 * level, sp = Math.round(b * 0.2 * Math.max(0, 1 - ms / 6000)), st = Math.min(50, 5 * Math.max(0, streak - 1));
    return { base: b, speed: sp, streak: st, total: b + sp + st };
  }
  function endBonus(lives, correct, wrong, reason) {
    if (reason !== "time" && reason !== "lives") return { lives: 0, flawless: 0, total: 0 };
    var l = 75 * Math.max(0, lives), f = (wrong === 0 && correct >= 10) ? 150 : 0;
    return { lives: l, flawless: f, total: l + f };
  }
  g.OTR = { LEVELS: LEVELS, START: START, MAX_LEVEL: MAX_LEVEL, SYM: SYM, ASYM: ASYM, FILLS: FILLS, COLORS: COLORS, FLOOR_SIZE: FLOOR_SIZE, FLOOR_ROT: FLOOR_ROT,
    Sequence: Sequence, validate: validate, sig: sig, tapScore: tapScore, endBonus: endBonus, hash: hash, mulberry32: mulberry32, build: build };
  if (typeof module !== "undefined") module.exports = g.OTR;
})(typeof window !== "undefined" ? window : globalThis);
