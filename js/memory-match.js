/* Memory Match - game engine. Ads are optional and only reached through window.BPAAds. */
(function () {
  "use strict";
  var LANG = document.documentElement.lang === "fr" ? "fr" : "en";
  var TXT = {
    en: { down: "Card {n}, face down", up: "Card {n}, {name}", matched: "Card {n}, {name}, matched", match: "Match found!", nomatch: "No match. Try again.",
      hint: "Hint: two matching cards are shown for a moment. Remember them, then match them yourself.", hintOne: "Hint: the partner of your flipped card is shown for a moment.",
      adNone: "No ad is available right now. You can keep playing without a hint.", adClosed: "The ad was closed before it finished, so no hint was given.",
      bestNone: "Best: none yet", best: "Best: {s} points", newBest: "New best score!", detail: "{m} moves in {t}. Mistakes: {x}. Hints used: {h}.",
      lvl: { easy: "Easy", medium: "Medium", hard: "Hard" },
      names: ["Circle", "Square", "Triangle", "Diamond", "Star", "Hexagon", "Plus", "Heart", "Ring", "Moon", "Bolt", "Inverted triangle"] },
    fr: { down: "Carte {n}, face cachée", up: "Carte {n}, {name}", matched: "Carte {n}, {name}, trouvée", match: "Paire trouvée !", nomatch: "Pas de paire. Réessayez.",
      hint: "Indice : deux cartes identiques sont montrées un instant. Retenez-les, puis trouvez la paire vous-même.", hintOne: "Indice : la partenaire de votre carte retournée est montrée un instant.",
      adNone: "Aucune publicité n’est disponible pour le moment. Vous pouvez continuer à jouer sans indice.", adClosed: "La publicité a été fermée avant la fin, aucun indice n’a donc été donné.",
      bestNone: "Record : aucun", best: "Record : {s} points", newBest: "Nouveau record !", detail: "{m} coups en {t}. Erreurs : {x}. Indices utilisés : {h}.",
      lvl: { easy: "Facile", medium: "Moyen", hard: "Difficile" },
      names: ["Cercle", "Carré", "Triangle", "Losange", "Étoile", "Hexagone", "Croix", "Cœur", "Anneau", "Lune", "Éclair", "Triangle inversé"] }
  }[LANG];
  function t(k, v) { var s = TXT[k]; for (var n in v || {}) s = s.split("{" + n + "}").join(String(v[n])); return s; }
  var LEVELS = { easy: { pairs: 6, par: 60 }, medium: { pairs: 8, par: 90 }, hard: { pairs: 12, par: 150 } };
  var COLORS = ["#E5336A", "#0E8F83", "#D98E00", "#4B3FD6", "#E4571C", "#1E7FD8", "#5E9B0C", "#8E24AA", "#00899B", "#C2185B", "#7A5B00", "#2F3E9E"];
  var SHAPES = [
    ["circle", { cx: 12, cy: 12, r: 8.5 }], ["rect", { x: 4, y: 4, width: 16, height: 16, rx: 3 }], ["polygon", { points: "12,3 22,20 2,20" }],
    ["polygon", { points: "12,2 22,12 12,22 2,12" }], ["polygon", { points: "12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6" }],
    ["polygon", { points: "12,2 20.7,7 20.7,17 12,22 3.3,17 3.3,7" }], ["path", { d: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" }],
    ["path", { d: "M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z" }], ["circle", { cx: 12, cy: 12, r: 7, ring: 1 }],
    ["path", { d: "M15 3a9 9 0 1 0 6 12A7 7 0 0 1 15 3z" }], ["polygon", { points: "13,2 4,14 11,14 10,22 20,9 13,9" }], ["polygon", { points: "2,4 22,4 12,21" }]
  ];
  var NS = "http://www.w3.org/2000/svg";
  function icon(i) {
    var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    var d = SHAPES[i], e = document.createElementNS(NS, d[0]), ring = d[1].ring;
    for (var k in d[1]) if (k !== "ring") e.setAttribute(k, d[1][k]);
    if (ring) { e.setAttribute("fill", "none"); e.setAttribute("stroke", COLORS[i]); e.setAttribute("stroke-width", "4"); } else e.setAttribute("fill", COLORS[i]);
    s.appendChild(e); return s;
  }
  function $(id) { return document.getElementById(id); }
  var ST = window.BPA && window.BPA.store, Ads = function () { return window.BPAAds || null; };
  function load() { var d = ST ? ST.get("memoryMatch", {}) : {}; return d && typeof d === "object" ? d : {}; }
  function fmt(sec) { return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 : Math.random()) * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  var g = null, timer = null, seq = 0, adPending = false;
  /* Session identity: every started game gets a new g.id. Any delayed callback captures the id
     it was created for and does nothing if the current game is a different one. */
  function live(sid) { return g !== null && g.id === sid; }
  function later(sid, ms, fn) { setTimeout(function () { if (live(sid)) fn(); }, ms); }

  function screen(id) { ["setup", "play", "results"].forEach(function (s) { $(s).hidden = s !== id; }); }
  function bests() {
    var b = load().bests || {};
    ["easy", "medium", "hard"].forEach(function (l) { $("best-" + l).textContent = b[l] ? t("best", { s: b[l].score }) : t("bestNone"); });
  }
  function say(m) { $("status").textContent = m; }
  function label(i) { var c = g.cards[i], n = i + 1; return c.state === "matched" ? t("matched", { n: n, name: TXT.names[c.sym] }) : c.state === "up" ? t("up", { n: n, name: TXT.names[c.sym] }) : t("down", { n: n }); }
  function paint(i) { var c = g.cards[i], b = c.el; b.className = "mcard" + (c.state === "up" ? " up" : c.state === "matched" ? " matched" : "") + (c.hint ? " hint" : ""); b.setAttribute("aria-label", label(i)); b.setAttribute("aria-disabled", c.state === "down" ? "false" : "true"); }
  function hud() {
    var live = Math.max(0, g.found * 100 - g.mistakes * 10);
    $("mMoves").textContent = g.moves; $("mTime").textContent = fmt(g.sec); $("mScore").textContent = live; $("mPairs").textContent = g.found + "/" + g.pairs;
  }
  function hintBtn() { var a = Ads(); $("btnHint").hidden = !(a && a.isAvailable("rewarded")); $("btnHint").disabled = adPending; }

  function start(level) {
    clearInterval(timer);
    var L = LEVELS[level], syms = shuffle(SHAPES.map(function (_, i) { return i; })).slice(0, L.pairs), deck = shuffle(syms.concat(syms));
    g = { id: ++seq, level: level, pairs: L.pairs, par: L.par, cards: [], first: -1, lock: false, moves: 0, mistakes: 0, found: 0, sec: 0, started: false, hints: 0 };
    var board = $("board"); board.textContent = ""; board.setAttribute("data-level", level);
    deck.forEach(function (sym, i) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-i", i);
      var inn = document.createElement("span"); inn.className = "in";
      var back = document.createElement("span"); back.className = "face back"; back.textContent = "?"; back.setAttribute("aria-hidden", "true");
      var front = document.createElement("span"); front.className = "face front"; front.appendChild(icon(sym));
      inn.appendChild(back); inn.appendChild(front); b.appendChild(inn); board.appendChild(b);
      g.cards.push({ sym: sym, state: "down", hint: false, el: b }); paint(i);
    });
    $("playLevel").textContent = TXT.lvl[level]; say(""); hud(); hintBtn(); screen("play");
    var a = Ads(); if (a) a.setGameActive(true);
  }
  function tick() { g.sec++; hud(); }
  function flip(i) {
    var c = g.cards[i]; if (g.lock || c.state !== "down") return;
    if (!g.started) { g.started = true; var sid0 = g.id, iv = setInterval(function () { if (live(sid0)) tick(); else clearInterval(iv); }, 1000); timer = iv; }
    c.state = "up"; paint(i);
    if (g.first < 0) { g.first = i; return; }
    var f = g.first, a = g.cards[f]; g.first = -1; g.moves++;
    if (a.sym === c.sym) {
      a.state = c.state = "matched"; g.found++; paint(f); paint(i); say(t("match")); hud();
      if (g.found === g.pairs) finish();
    } else {
      g.mistakes++; g.lock = true; say(t("nomatch")); hud();
      later(g.id, 900, function () { a.state = c.state = "down"; paint(f); paint(i); g.lock = false; });
    }
  }
  function finish() {
    clearInterval(timer); var me = g, a = Ads(); g.lock = true; if (a) { a.setGameActive(false); a.noteGameComplete(); }
    var score = Math.max(0, g.pairs * 100 + Math.max(0, g.par - g.sec) * 2 - g.mistakes * 10), d = load(); d.bests = d.bests || {};
    var isBest = !d.bests[g.level] || score > d.bests[g.level].score;
    if (isBest) { d.bests[g.level] = { score: score, moves: g.moves, time: g.sec }; if (ST) ST.set("memoryMatch", d); }
    $("rScore").textContent = String(score); $("rDetail").textContent = t("detail", { m: g.moves, t: fmt(g.sec), x: g.mistakes, h: g.hints });
    $("rBest").textContent = isBest ? t("newBest") : t("best", { s: d.bests[g.level].score }); bests();
    setTimeout(function () { if (live(me.id)) { screen("results"); $("resH").focus(); } }, 700);
  }
  /* Smarter hint: if one unmatched card is already face up, show only its partner.
     Otherwise show one pair that is completely face down. Never changes card state. */
  function pickHint() {
    var cards = g.cards, i;
    if (g.first >= 0) {
      for (i = 0; i < cards.length; i++) if (i !== g.first && cards[i].sym === cards[g.first].sym && cards[i].state === "down") return [i];
    }
    var pool = {}; cards.forEach(function (c, k) { if (c.state === "down") (pool[c.sym] = pool[c.sym] || []).push(k); });
    var syms = Object.keys(pool).filter(function (k) { return pool[k].length === 2; });
    return syms.length ? pool[syms[Math.floor(Math.random() * syms.length)]] : [];
  }
  function hint() {
    if (!g || g.lock || adPending) return; var a = Ads(); if (!a) return;
    var sid = g.id; adPending = true; g.lock = true; $("btnHint").disabled = true;
    a.requestReward("hint", { game: "memory-match" }).then(function (r) {
      adPending = false;
      if (!live(sid)) { hintBtn(); return; } /* game was restarted or left meanwhile: discard, never touch the new game */
      if (r.granted !== true) { g.lock = false; say(t(r.reason === "dismissed" ? "adClosed" : "adNone")); hintBtn(); return; }
      var shown = pickHint();
      if (!shown.length) { g.lock = false; hintBtn(); return; }
      shown.forEach(function (i) { g.cards[i].hint = true; paint(i); });
      g.hints++; say(t(shown.length === 1 ? "hintOne" : "hint")); hintBtn();
      later(sid, 2500, function () { shown.forEach(function (i) { g.cards[i].hint = false; paint(i); }); g.lock = false; });
    });
  }
  function toSetup() { clearInterval(timer); var a = Ads(); if (a) a.setGameActive(false); g = null; bests(); screen("setup"); }
  function again() {
    var lvl = g.level, btns = [$("btnAgain"), $("btnLevels")]; btns.forEach(function (b) { b.disabled = true; });
    var a = Ads(), p = a ? a.maybeInterstitial({ game: "memory-match" }) : Promise.resolve();
    var sid = g.id;
    p.then(function () {}, function () {}).then(function () { btns.forEach(function (b) { b.disabled = false; }); if (live(sid)) start(lvl); });
  }

  [].forEach.call(document.querySelectorAll("[data-level].lvl"), function (b) { b.addEventListener("click", function () { start(b.getAttribute("data-level")); }); });
  $("board").addEventListener("click", function (e) { var b = e.target.closest(".mcard"); if (b && g) flip(+b.getAttribute("data-i")); });
  $("board").addEventListener("keydown", function (e) {
    var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key], list = [].slice.call($("board").querySelectorAll(".mcard")), at = list.indexOf(document.activeElement);
    if (at < 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") k = (getComputedStyle($("board")).gridTemplateColumns.split(" ").length) * (e.key === "ArrowDown" ? 1 : -1);
    if (!k || !list[at + k]) return; e.preventDefault(); list[at + k].focus();
  });
  $("btnRestart").addEventListener("click", function () { if (g) start(g.level); });
  $("btnHint").addEventListener("click", hint);
  $("btnAgain").addEventListener("click", again);
  $("btnLevels").addEventListener("click", toSetup);
  var other = $("langLink"); if (other && ST) other.addEventListener("click", function () { ST.set("lang", other.getAttribute("hreflang")); });
  bests(); var A = Ads(); if (A) A.showBanners();
})();
