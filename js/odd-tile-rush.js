/* Odd Tile Rush - interface and game flow. Puzzles come from odd-tile-engine.js; ads only via window.BPAAds. */
(function () {
  "use strict";
  var E = window.OTR, ST = window.BPA && window.BPA.store, KEY = "oddTileRush";
  var LANG = document.documentElement.lang === "fr" ? "fr" : "en";
  var TXT = {
    en: { tile: "Tile {n} of {t}", level: "Level {n}", ok: "Correct! +{p}", bad: "Not that tile. Lives left: {l}.", badLast: "Not that tile. No lives left.", reveal: "The odd tile was tile {n}.",
      tutOk: "Yes! That tile is different.", tutBad: "Not that one. The marked tile is the odd one.", tutRound: "Practice round {n} of 3", tutDone: "Practice round complete. You are ready!",
      offerLives: "You are out of lives. Watch one short optional ad to get 1 extra life, with at least 10 seconds on the clock?", offerTime: "Time is up. Watch one short optional ad to get 15 more seconds?",
      adNone: "No ad is available right now, so no bonus was given. Your results are below.", adClosed: "The ad was closed before it finished, so no bonus was given.", adError: "The ad could not be shown, so no bonus was given. Your results are below.", adOk: "Bonus added. Keep going!",
      lives: "Lives: {n} of 3", sec: "{s}s", assisted: "Ad-assisted", unassisted: "Unassisted", scoreBig: "{s} points", detail: "{c} correct, {w} wrong. Level reached: {l}.",
      bonus: "Bonuses: lives +{a}, flawless run +{b}.", newBest: "New best score ({k})!", bestIs: "Best ({k}): {s}", none: "none yet",
      rec: "{s} points", noRec: "No record yet", streak: "Day streak: {a} · Unassisted streak: {b}", runs: "Runs completed: {n}",
      dailyDone: "Today’s Daily Challenge: {s} points.", dailyUsed: "You have used today’s scored attempt. New challenge at 00:00 UTC.", dailyPlay: "Same puzzle sequence for everyone today (UTC date {d}). One scored attempt.",
      dailyNoScore: "Unscored practice on today’s daily sequence.", on: "On", off: "Off", sound: "Sound: {s}", quitDaily: "Run ended early. Your daily result is saved.", warnStore: "Your browser blocked saving, so scores and your daily attempt will not be kept after you close this page.",
      diff: { easy: "Easy", medium: "Medium", hard: "Hard" }, kinds: { daily: "Daily Challenge", dailyPractice: "Daily practice (unscored)" }, level0: "Level" },
    fr: { tile: "Tuile {n} sur {t}", level: "Niveau {n}", ok: "Bravo ! +{p}", bad: "Ce n’est pas cette tuile. Vies restantes : {l}.", badLast: "Ce n’est pas cette tuile. Plus de vies.", reveal: "La tuile intruse était la tuile {n}.",
      tutOk: "Oui ! Cette tuile est différente.", tutBad: "Pas celle-ci. La tuile marquée est l’intrus.", tutRound: "Manche d’essai {n} sur 3", tutDone: "Manche d’essai terminée. Vous êtes prêt !",
      offerLives: "Vous n’avez plus de vies. Regarder une courte publicité facultative pour obtenir 1 vie en plus, avec au moins 10 secondes au chrono ?", offerTime: "Temps écoulé. Regarder une courte publicité facultative pour obtenir 15 secondes de plus ?",
      adNone: "Aucune publicité n’est disponible pour le moment : aucun bonus n’a été donné. Vos résultats sont ci-dessous.", adClosed: "La publicité a été fermée avant la fin : aucun bonus n’a été donné.", adError: "La publicité n’a pas pu être affichée : aucun bonus n’a été donné. Vos résultats sont ci-dessous.", adOk: "Bonus ajouté. Continuez !",
      lives: "Vies : {n} sur 3", sec: "{s} s", assisted: "Avec aide publicitaire", unassisted: "Sans aide", scoreBig: "{s} points", detail: "{c} correctes, {w} erreurs. Niveau atteint : {l}.",
      bonus: "Bonus : vies +{a}, partie parfaite +{b}.", newBest: "Nouveau record ({k}) !", bestIs: "Record ({k}) : {s}", none: "aucun",
      rec: "{s} points", noRec: "Aucun record pour le moment", streak: "Série de jours : {a} · Série sans aide : {b}", runs: "Parties terminées : {n}",
      dailyDone: "Défi quotidien du jour : {s} points.", dailyUsed: "Vous avez utilisé la tentative notée du jour. Nouveau défi à 00 h 00 UTC.", dailyPlay: "Même suite d’énigmes pour tout le monde aujourd’hui (date UTC {d}). Une tentative notée.",
      dailyNoScore: "Entraînement non noté sur la suite du défi du jour.", on: "Activé", off: "Désactivé", sound: "Son : {s}", quitDaily: "Partie arrêtée. Votre résultat quotidien est enregistré.", warnStore: "Votre navigateur a bloqué l’enregistrement : les scores et la tentative quotidienne ne seront pas conservés après la fermeture de la page.",
      diff: { easy: "Facile", medium: "Moyen", hard: "Difficile" }, kinds: { daily: "Défi quotidien", dailyPractice: "Entraînement quotidien (non noté)" }, level0: "Niveau" }
  }[LANG];
  function t(k, v) { var s = TXT[k]; if (typeof s !== "string") return k; for (var n in v || {}) s = s.split("{" + n + "}").join(String(v[n])); return s; }
  function $(id) { return document.getElementById(id); }
  function utc(d) { return (d || new Date()).toISOString().slice(0, 10); }
  var Ads = function () { return window.BPAAds || null; };

  /* ---------- storage: one key, validated on every read ---------- */
  function num(x) { return typeof x === "number" && isFinite(x) && x >= 0 ? Math.floor(x) : 0; }
  function load() {
    var d = ST ? ST.get(KEY, null) : null; if (!d || typeof d !== "object" || Array.isArray(d)) d = {};
    if (!d.bests || typeof d.bests !== "object") d.bests = {}; if (!d.daily || typeof d.daily !== "object") d.daily = {};
    d.runs = num(d.runs); d.tut = d.tut === true; d.sound = d.sound === true; return d;
  }
  function save(d) {
    var keys = Object.keys(d.daily).sort();
    while (keys.length > 120) {
      var k = keys.shift(), r = d.daily[k];
      if (r && typeof r === "object") { if (!d.dailyBests || typeof d.dailyBests !== "object") d.dailyBests = { u: 0, a: 0 }; var f = r.assisted === true ? "a" : "u"; d.dailyBests[f] = Math.max(num(d.dailyBests[f]), num(r.score)); }
      delete d.daily[k];
    }
    if (ST) ST.set(KEY, d);
  }
  /* Best Daily score per category, computed from the saved daily history (plus any folded-in older records). Read-only. */
  function dailyBest(d, assisted) {
    var m = d.dailyBests && typeof d.dailyBests === "object" ? num(d.dailyBests[assisted ? "a" : "u"]) : 0;
    Object.keys(d.daily).forEach(function (k) { var r = d.daily[k]; if (r && typeof r === "object" && (r.assisted === true) === assisted) m = Math.max(m, num(r.score)); });
    return m;
  }
  function recText(n) { return n > 0 ? t("rec", { s: n }) : t("noRec"); }
  function best(d, diff, a) { var b = d.bests[diff]; return b && typeof b === "object" ? num(b[a ? "a" : "u"]) : 0; }
  function streaks(daily) {
    function run(pred) { var dt = new Date(), k = utc(dt); if (!(daily[k] && pred(daily[k]))) dt.setUTCDate(dt.getUTCDate() - 1); var n = 0; while (daily[utc(dt)] && pred(daily[utc(dt)])) { n++; dt.setUTCDate(dt.getUTCDate() - 1); } return n; }
    return { day: run(function () { return true; }), clean: run(function (r) { return r.assisted !== true; }) };
  }
  var storeOk = true; try { localStorage.setItem("otr:t", "1"); localStorage.removeItem("otr:t"); } catch (e) { storeOk = false; }

  /* ---------- rendering ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, a, parent) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; }
  function poly(n, r, start) { var p = []; for (var i = 0; i < n; i++) { var a = (start + i * 360 / n) * Math.PI / 180; p.push((50 + r * Math.cos(a)).toFixed(1) + "," + (50 + r * Math.sin(a)).toFixed(1)); } return p.join(" "); }
  function star() { var p = []; for (var i = 0; i < 10; i++) { var a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 19 : 44; p.push((50 + r * Math.cos(a)).toFixed(1) + "," + (50 + r * Math.sin(a)).toFixed(1)); } return p.join(" "); }
  var SHAPE = {
    circle: ["circle", { cx: 50, cy: 50, r: 38 }], square: ["rect", { x: 14, y: 14, width: 72, height: 72, rx: 4 }], triangle: ["polygon", { points: poly(3, 44, -90) }],
    diamond: ["polygon", { points: "50,8 92,50 50,92 8,50" }], pentagon: ["polygon", { points: poly(5, 42, -90) }], hexagon: ["polygon", { points: poly(6, 42, -90) }],
    octagon: ["polygon", { points: poly(8, 42, -67.5) }], star: ["polygon", { points: star() }],
    plus: ["polygon", { points: "36,10 64,10 64,36 90,36 90,64 64,64 64,90 36,90 36,64 10,64 10,36 36,36" }],
    L: ["polygon", { points: "28,10 54,10 54,60 84,60 84,88 28,88" }], flag: ["polygon", { points: "26,10 40,10 40,16 86,34 40,52 40,90 26,90" }],
    wedge: ["polygon", { points: "16,86 16,14 88,62" }], bolt: ["polygon", { points: "58,8 22,56 46,56 38,92 80,40 56,40" }]
  };
  function tileSvg(s, color, uid) {
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    var defs = el("defs", {}, svg), fill = color, stroke = "none", sw = 0;
    if (s.fill === "outline") { fill = "none"; stroke = color; sw = 7; }
    else if (s.fill === "stripes") { var p = el("pattern", { id: uid, width: 16, height: 16, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs); el("rect", { x: 0, y: 0, width: 7, height: 16, fill: color }, p); fill = "url(#" + uid + ")"; stroke = color; sw = 5; }
    else if (s.fill === "dots") { var q = el("pattern", { id: uid, width: 20, height: 20, patternUnits: "userSpaceOnUse" }, defs); el("circle", { cx: 10, cy: 10, r: 5, fill: color }, q); fill = "url(#" + uid + ")"; stroke = color; sw = 5; }
    var grp = el("g", { transform: "translate(50 50) scale(" + s.size + ") rotate(" + s.rot + ") scale(" + (s.mirror ? -1 : 1) + " 1) translate(-50 -50)" }, svg), d = SHAPE[s.shape], a = {};
    for (var k in d[1]) a[k] = d[1][k]; a.fill = fill; a.stroke = stroke; a["stroke-width"] = sw; a["stroke-linejoin"] = "round"; el(d[0], a, grp);
    return svg;
  }

  /* ---------- sound (off by default) ---------- */
  var actx = null;
  function beep(ok) { if (!load().sound) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); var o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = ok ? 700 : 190; g.gain.value = 0.05; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + (ok ? 0.08 : 0.22)); } catch (e) {} }

  /* ---------- session identity: delayed callbacks only act on the run that created them ---------- */
  var g = null, sid = 0, timer = null, adPending = false, kbd = false;
  function live(id) { return g !== null && g.id === id; }
  function later(id, ms, fn) { setTimeout(function () { if (live(id)) fn(); }, ms); }
  function show(id) { ["menu", "tutIntro", "play", "offer", "results"].forEach(function (s) { $(s).hidden = s !== id; }); }
  function say(m) { $("status").textContent = m; }

  function renderMenu() {
    var d = load(), today = utc(), rec = d.daily[today], s = streaks(d.daily);
    $("btnDaily").hidden = !!rec; $("btnDailyPractice").hidden = !rec;
    $("dailyInfo").textContent = rec ? t("dailyDone", { s: rec.score }) + " " + t("dailyUsed") : t("dailyPlay", { d: today });
    $("dailyTag").hidden = !(rec && rec.assisted); $("dailyTag").textContent = t("assisted");
    $("rec-daily-u").textContent = recText(dailyBest(d, false)); $("rec-daily-a").textContent = recText(dailyBest(d, true));
    ["easy", "medium", "hard"].forEach(function (k) { $("rec-" + k + "-u").textContent = recText(best(d, k, false)); $("rec-" + k + "-a").textContent = recText(best(d, k, true)); });
    $("streakLine").textContent = t("streak", { a: s.day, b: s.clean }); $("runsLine").textContent = t("runs", { n: d.runs });
    $("btnSound").textContent = t("sound", { s: t(d.sound ? "on" : "off") }); $("storeWarn").hidden = storeOk; if (!storeOk) $("storeWarn").textContent = t("warnStore");
  }
  function toMenu() { g = null; clearInterval(timer); var a = Ads(); if (a) a.setGameActive(false); renderMenu(); show("menu"); }

  /* ---------- run lifecycle ---------- */
  function begin(kind, diff) {
    clearInterval(timer);
    var today = utc(), d = load(), start = kind === "daily" || kind === "dailyPractice" ? E.START.daily : kind === "tutorial" ? E.START.tutorial : E.START[diff];
    var seed = kind === "daily" || kind === "dailyPractice" ? "otr:daily:" + today : kind === "tutorial" ? "otr:tutorial" : "otr:p:" + E.hash(String(Math.random()) + Date.now());
    if (kind === "daily") { if (d.daily[today]) { renderMenu(); show("menu"); return; } d.daily[today] = { score: 0, correct: 0, wrong: 0, level: start, assisted: false, final: false }; save(d); }
    g = { id: ++sid, kind: kind, diff: diff || null, seq: new E.Sequence(seed, start), round: 0, lives: 3, left: 60000, score: 0, correct: 0, wrong: 0, streak: 0, level: start, assisted: false, continued: false, state: "countdown", rt: 0, last: 0, p: null, reason: null, note: "" };
    var a = Ads(); if (a) a.setGameActive(kind !== "tutorial");
    $("hud").hidden = kind === "tutorial"; $("tutRow").hidden = kind !== "tutorial"; $("btnQuit").hidden = kind === "tutorial"; $("btnSkipTut").hidden = kind !== "tutorial";
    $("board").textContent = ""; $("cd").hidden = false; say(""); show("play");
    if (kind === "tutorial") { $("cd").hidden = true; startPlay(); } else countdown(g.id, 3);
  }
  function countdown(id, n) { if (!live(id)) return; if (n <= 0) { $("cd").hidden = true; startPlay(); return; } $("cd").textContent = n; later(id, 1000, function () { countdown(id, n - 1); }); }
  function startPlay() { g.state = "play"; g.last = performance.now(); renderRound(); hud(); clearInterval(timer); var id = g.id; timer = setInterval(function () { if (live(id)) tick(); else clearInterval(timer); }, 100); }
  function tick() {
    var now = performance.now(), dt = Math.min(250, Math.max(0, now - g.last)); g.last = now;
    if (g.state !== "play" || g.kind === "tutorial") return;
    g.left -= dt; g.rt += dt; if (g.left <= 0) { g.left = 0; hud(); endRun("time"); } else hud();
  }
  function hud() {
    if (!g || g.kind === "tutorial") return;
    $("hLevel").textContent = g.level; $("hTime").textContent = t("sec", { s: Math.ceil(g.left / 1000) }); $("hScore").textContent = g.score;
    $("hLives").textContent = new Array(g.lives + 1).join("\u2665") + new Array(Math.max(0, 3 - g.lives) + 1).join("\u2661"); $("hLives").setAttribute("aria-label", t("lives", { n: g.lives }));
    var pct = Math.min(100, g.left / 600); $("timeBar").style.width = pct + "%"; $("timeBar").parentNode.className = "bar" + (pct < 20 ? " low" : "");
  }
  function renderRound() {
    var p = g.seq.get(g.round); g.p = p; g.level = p.level; g.rt = 0;
    var b = $("board"), focusIdx = kbd ? Math.max(0, [].indexOf.call(b.children, document.activeElement)) : -1; b.textContent = ""; b.style.setProperty("--n", p.n); b.setAttribute("data-n", p.n);
    p.tiles.forEach(function (s, i) {
      var btn = document.createElement("button"); btn.type = "button"; btn.className = "otile"; btn.setAttribute("data-i", i); btn.setAttribute("aria-label", t("tile", { n: i + 1, t: p.tiles.length }));
      btn.appendChild(tileSvg(s, E.COLORS[p.color], "p" + g.id + "_" + g.round + "_" + i)); b.appendChild(btn);
    });
    if (kbd) b.children[Math.min(Math.max(0, focusIdx), b.children.length - 1)].focus();
    if (g.kind === "tutorial") $("tutRound").textContent = t("tutRound", { n: g.round + 1 });
  }
  function nextRound() { g.round++; g.state = "play"; g.last = performance.now(); renderRound(); hud(); }
  function persistDaily(final) {
    if (g.kind !== "daily") return; var d = load(), r = d.daily[utc()] || {}; d.daily[utc()] = { score: g.score + (g.bonus || 0), correct: g.correct, wrong: g.wrong, level: g.level, assisted: g.assisted, final: !!final }; save(d);
  }
  function tap(i) {
    if (!g || g.state !== "play") return; var p = g.p, b = $("board").children;
    if (i === p.odd) {
      if (g.kind === "tutorial") { beep(true); say(t("tutOk")); g.state = "feedback"; later(g.id, 900, function () { if (g.round >= 2) { finishTutorial(); } else nextRound(); }); return; }
      g.streak++; var s = E.tapScore(p.level, g.rt, g.streak); g.score += s.total; g.correct++; beep(true); say(t("ok", { p: s.total })); persistDaily(false); nextRound(); return;
    }
    beep(false); g.state = "feedback"; b[i].classList.add("miss"); b[p.odd].classList.add("reveal");
    if (g.kind === "tutorial") { say(t("tutBad")); later(g.id, 1500, function () { if (g.round >= 2) finishTutorial(); else nextRound(); }); return; }
    g.lives--; g.wrong++; g.streak = 0; hud(); say(t(g.lives > 0 ? "bad" : "badLast", { l: g.lives }) + " " + t("reveal", { n: p.odd + 1 })); persistDaily(false);
    var id = g.id; later(id, 800, function () { if (g.lives <= 0) endRun("lives"); else nextRound(); });
  }
  function finishTutorial() { var d = load(); d.tut = true; save(d); g = null; clearInterval(timer); renderMenu(); show("menu"); $("dailyInfo").textContent = t("tutDone") + " " + $("dailyInfo").textContent; }

  function bonusNow() { return E.endBonus(g.lives, g.correct, g.wrong, g.reason); }
  function endRun(reason) {
    if (!g || g.state === "ended") return; clearInterval(timer); g.state = "ended"; g.reason = reason; var a = Ads(); if (a) a.setGameActive(false);
    g.bonus = bonusNow().total; persistDaily(false);   /* provisional result is stored BEFORE any continue offer */
    var canOffer = !g.continued && g.kind !== "tutorial" && a && a.isAvailable("rewarded");
    if (!canOffer) { finalize(); return; }
    $("offerText").textContent = t(reason === "lives" ? "offerLives" : "offerTime"); $("btnAd").textContent = reason === "lives" ? OFFER_BTN[LANG].lives : OFFER_BTN[LANG].time; $("btnAd").disabled = false; $("btnNoAd").disabled = false; show("offer"); $("btnAd").focus();
  }
  var OFFER_BTN = { en: { lives: "Watch ad: +1 life", time: "Watch ad: +15 seconds" }, fr: { lives: "Voir la pub : +1 vie", time: "Voir la pub : +15 secondes" } };
  function useContinue() {
    if (!g || adPending) return; var id = g.id, a = Ads(); if (!a) { finalize(); return; }
    adPending = true; g.state = "ad"; $("btnAd").disabled = true; $("btnNoAd").disabled = true;
    var done = false;
    /* Any error (sync exception, rejected promise, unusable result): no reward, release the lock, finish the run safely. */
    function fail() { if (done) return; done = true; adPending = false; if (!live(id)) return; g.note = t("adError"); finalize(); }
    function handle(r) {
      if (done) return; done = true; adPending = false; if (!live(id)) return;   /* run was left meanwhile: discard the late result */
      try {
        if (!r || r.granted !== true) { g.note = t(r && r.reason === "dismissed" ? "adClosed" : r && r.reason === "error" ? "adError" : "adNone"); finalize(); return; }
        g.continued = g.assisted = true;
        if (g.reason === "lives") { g.lives = 1; g.left = Math.max(g.left, 10000); } else { g.left += 15000; }
        g.state = "ended"; persistDaily(false); var ad = Ads(); if (ad) ad.setGameActive(true);
        show("play"); say(t("adOk")); nextRound(); g.state = "play"; g.reason = null; g.bonus = 0; clearInterval(timer); var id2 = g.id; timer = setInterval(function () { if (live(id2)) tick(); else clearInterval(timer); }, 100);
      } catch (e) { if (live(id)) { g.note = t("adError"); finalize(); } }
    }
    var p;
    try { p = a.requestReward("continue", { game: "odd-tile-rush", reason: g.reason }); } catch (e) { fail(); return; }
    try { Promise.resolve(p).then(handle, fail); } catch (e) { fail(); }
  }
  function finalize() {
    if (!g) return; clearInterval(timer); g.state = "results"; var d = load(), b = bonusNow(), total = g.score + b.total, a = Ads(), isBest = false, kind = g.kind;
    if (a) { a.setGameActive(false); a.noteGameComplete(); }
    if (kind === "daily") { g.bonus = b.total; persistDaily(true); d = load(); d.runs++; save(d); }
    else if (kind === "practice") {
      d.runs++; var cur = d.bests[g.diff]; if (!cur || typeof cur !== "object") cur = d.bests[g.diff] = { u: 0, a: 0 };
      var f = g.assisted ? "a" : "u"; if (total > num(cur[f])) { cur[f] = total; isBest = total > 0; } save(d);
    }
    var s = streaks(load().daily);
    $("resTag").hidden = !g.assisted; $("resTag").textContent = t("assisted"); $("rScore").textContent = t("scoreBig", { s: total }); $("rDetail").textContent = t("detail", { c: g.correct, w: g.wrong, l: g.level });
    $("rBonus").textContent = b.total ? t("bonus", { a: b.lives, b: b.flawless }) : "";
    var tag = t(g.assisted ? "assisted" : "unassisted");
    $("rBest").textContent = kind === "practice" ? (isBest ? t("newBest", { k: tag }) : t("bestIs", { k: tag, s: best(load(), g.diff, g.assisted) || t("none") })) : kind === "daily" ? t("dailyUsed") + " " + t("streak", { a: s.day, b: s.clean }) : t("dailyNoScore");
    $("rNote").textContent = g.note || ""; $("btnAgain").hidden = kind === "daily"; $("btnPractice").hidden = kind !== "daily"; show("results"); $("resH").focus();
  }
  function quit() {
    if (!g) return; if (g.kind === "daily") { g.reason = "quit"; g.bonus = 0; persistDaily(true); d_runs(); }
    toMenu(); if (g === null && load().daily[utc()]) $("dailyInfo").textContent = t("quitDaily") + " " + $("dailyInfo").textContent;
  }
  function d_runs() { var d = load(); d.runs++; save(d); }
  function again() {
    var kind = g.kind, diff = g.diff, id = g.id, skip = g.continued, a = Ads(), btns = [$("btnAgain"), $("btnMenu")]; btns.forEach(function (b) { b.disabled = true; });
    var p = null;
    try { if (a && !skip) p = a.maybeInterstitial({ game: "odd-tile-rush" }); } catch (e) { p = null; }
    Promise.resolve(p).then(function () {}, function () {}).then(function () { btns.forEach(function (b) { b.disabled = false; }); if (live(id)) begin(kind, diff); });
  }

  /* ---------- events ---------- */
  $("btnDaily").addEventListener("click", function () { begin("daily"); });
  $("btnDailyPractice").addEventListener("click", function () { begin("dailyPractice"); });
  [].forEach.call(document.querySelectorAll("[data-diff]"), function (b) { b.addEventListener("click", function () { begin("practice", b.getAttribute("data-diff")); }); });
  $("btnTutorial").addEventListener("click", function () { begin("tutorial"); }); $("btnTutStart").addEventListener("click", function () { begin("tutorial"); });
  function skipTut() { var d = load(); d.tut = true; save(d); toMenu(); }
  $("btnTutSkip").addEventListener("click", skipTut); $("btnSkipTut").addEventListener("click", skipTut);
  $("board").addEventListener("click", function (e) { var b = e.target.closest(".otile"); if (b && g) tap(+b.getAttribute("data-i")); });
  document.addEventListener("keydown", function () { kbd = true; }, true); document.addEventListener("pointerdown", function () { kbd = false; }, true);
  $("board").addEventListener("keydown", function (e) {
    var list = [].slice.call($("board").children), at = list.indexOf(document.activeElement), n = g && g.p ? g.p.n : 3, k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: n, ArrowUp: -n }[e.key];
    if (at < 0 || !k) return; e.preventDefault(); if (list[at + k]) list[at + k].focus();
  });
  $("btnAd").addEventListener("click", useContinue); $("btnNoAd").addEventListener("click", function () { if (!adPending) finalize(); });
  $("btnAgain").addEventListener("click", again); $("btnPractice").addEventListener("click", function () { begin("dailyPractice"); }); $("btnMenu").addEventListener("click", toMenu); $("btnQuit").addEventListener("click", quit);
  $("btnSound").addEventListener("click", function () { var d = load(); d.sound = !d.sound; save(d); renderMenu(); });
  var other = $("langLink"); if (other && ST) other.addEventListener("click", function () { ST.set("lang", other.getAttribute("hreflang")); });
  renderMenu(); var d0 = load(); show(d0.tut ? "menu" : "tutIntro"); var A = Ads(); if (A) A.showBanners();
})();
