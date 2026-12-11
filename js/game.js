(function () {
  var B = window.BPA, $ = function (id) { return document.getElementById(id); }, t = B.t, S = B.store;
  var LIM = { easy: 30, medium: 40, hard: 50 }, BASE = { easy: 100, medium: 150, hard: 250 };
  var HINT = { arith: "diff", sub: "diff", addInc: "diff", alt: "diff", mul: "mul", squares: "pow", cubes: "pow", fib: "fib", inter: "inter", linP: "lin", linM: "lin" };
  var run = null, timer = null, left = 0, answered = false, ctx = null;

  function screen(id) { ["screenMenu", "screenPlay", "screenResults"].forEach(function (s) { $(s).hidden = s !== id; }); }
  function beep(ok) {
    if (!S.get("sound", true)) return;
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = ok ? 660 : 200; g.gain.value = 0.06; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + (ok ? 0.12 : 0.25)); } catch (e) {}
  }
  function renderMenu() {
    var rec = S.get("daily", {})[B.today()], b = $("btnDaily");
    b.textContent = rec ? t("menu.dailyDone") : t("menu.daily"); b.disabled = !!rec;
    $("menuDaily").textContent = rec ? t("menu.dailyBest", { score: rec.score }) : "";
    var st = S.get("streak", { count: 0 }), pr = S.get("progress", { played: 0, correct: 0 });
    $("menuStreak").textContent = t("streak", { n: st.count || 0 }); $("menuStats").textContent = t("menu.stats", { c: pr.correct, p: pr.played });
    var bests = S.get("bests", {}); ["easy", "medium", "hard"].forEach(function (d) { $("best-" + d).textContent = t("diff." + d) + ": " + (bests[d] === undefined ? t("menu.none") : bests[d]); });
    $("btnSound").textContent = t("menu.sound") + ": " + t(S.get("sound", true) ? "on" : "off");
  }
  function start(mode, diff) {
    run = { mode: mode, diff: diff, list: mode === "daily" ? B.Puzzles.daily(B.today()) : B.Puzzles.practice(diff, 10), i: 0, score: 0, correct: 0, streak: 0 };
    screen("screenPlay"); question();
  }
  function question() {
    var p = run.list[run.i]; answered = false;
    $("qNum").textContent = t("q", { n: run.i + 1, t: run.list.length }); $("qDiff").textContent = (run.mode === "daily" ? t("mode.daily") + " · " : "") + t("diff." + p.diff);
    $("qScore").textContent = t("pts", { s: run.score });
    var box = $("qTiles"); box.textContent = "";
    p.seq.forEach(function (v) { var li = document.createElement("li"); li.className = "tile" + (v === null ? " hole" : ""); li.textContent = v === null ? "?" : v; if (v === null) li.setAttribute("aria-label", "?"); box.appendChild(li); });
    var inp = $("ans"); inp.value = ""; inp.disabled = false; $("btnSubmit").disabled = false; $("btnHint").disabled = false;
    $("btnNext").hidden = true; $("fb").textContent = ""; $("fb").className = "feedback"; $("hintText").textContent = ""; $("expl").textContent = "";
    left = LIM[p.diff]; tick(); clearInterval(timer); timer = setInterval(function () { left -= 0.25; tick(); if (left <= 0) submit(true); }, 250); inp.focus();
  }
  function tick() { var p = run.list[run.i], pct = Math.max(0, left / LIM[p.diff] * 100); $("timeBar").style.width = pct + "%"; $("timeBar").parentNode.className = "bar" + (pct < 25 ? " low" : ""); $("qTime").textContent = t("time", { s: Math.max(0, Math.ceil(left)) }); }
  function submit(timeout) {
    if (answered) return; var p = run.list[run.i], fb = $("fb"), raw = $("ans").value.trim(), val = null;
    if (!timeout) { if (!/^-?\d{1,6}$/.test(raw)) { fb.textContent = t("invalid"); fb.className = "feedback bad"; return; } val = parseInt(raw, 10); }
    answered = true; clearInterval(timer);
    var ok = !timeout && val === p.answer;
    if (ok) { run.streak++; var pts = BASE[p.diff] + Math.round(left / LIM[p.diff] * BASE[p.diff] * 0.5) + Math.min(run.streak - 1, 5) * 10; run.score += pts; run.correct++; fb.textContent = t("ok", { p: pts }); fb.className = "feedback ok"; }
    else { run.streak = 0; fb.textContent = t(timeout ? "timeout" : "bad", { a: p.answer }); fb.className = "feedback bad"; }
    beep(ok); $("expl").textContent = t("exp." + p.rule, p.p);
    $("qScore").textContent = t("pts", { s: run.score }); $("ans").disabled = true; $("btnSubmit").disabled = true; $("btnHint").disabled = true;
    var nx = $("btnNext"); nx.textContent = t(run.i + 1 < run.list.length ? "next" : "finish"); nx.hidden = false; nx.focus();
  }
  function finish() {
    var pr = S.get("progress", { played: 0, correct: 0 }); pr.played += run.list.length; pr.correct += run.correct; S.set("progress", pr);
    var isBest = false;
    if (run.mode === "daily") {
      var all = S.get("daily", {}), today = B.today(); all[today] = { score: run.score, correct: run.correct, total: run.list.length }; S.set("daily", all);
      var st = S.get("streak", { count: 0, last: "" }), y = new Date(); y.setDate(y.getDate() - 1);
      st.count = st.last === B.today(y) ? st.count + 1 : 1; st.last = today; S.set("streak", st);
    } else { var bests = S.get("bests", {}); if (bests[run.diff] === undefined || run.score > bests[run.diff]) { bests[run.diff] = run.score; S.set("bests", bests); isBest = run.score > 0; } }
    $("resScore").textContent = t("res.score", { s: run.score }); $("resCorrect").textContent = t("res.correct", { c: run.correct, t: run.list.length });
    $("resExtra").textContent = run.mode === "daily" ? t("res.dailyNote") + " " + t("res.streak", { n: S.get("streak").count }) : (isBest ? t("res.best") : "");
    $("btnAgain").hidden = run.mode === "daily"; screen("screenResults"); $("resH").focus(); renderMenu();
  }
  $("btnDaily").addEventListener("click", function () { start("daily", null); });
  [].forEach.call(document.querySelectorAll("[data-diff]"), function (b) { b.addEventListener("click", function () { start("practice", b.getAttribute("data-diff")); }); });
  $("btnSubmit").addEventListener("click", function () { submit(false); });
  $("ans").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submit(false); } });
  $("btnHint").addEventListener("click", function () { $("hintText").textContent = t("hint." + HINT[run.list[run.i].rule]); });
  $("btnNext").addEventListener("click", function () { run.i++; if (run.i < run.list.length) question(); else finish(); });
  $("btnAgain").addEventListener("click", function () { start("practice", run.diff); });
  $("btnMenu").addEventListener("click", function () { renderMenu(); screen("screenMenu"); });
  $("btnSound").addEventListener("click", function () { S.set("sound", !S.get("sound", true)); renderMenu(); });
  B.onLang(function () { renderMenu(); if (run && !$("screenPlay").hidden) { var p = run.list[run.i]; $("qNum").textContent = t("q", { n: run.i + 1, t: run.list.length }); $("qDiff").textContent = (run.mode === "daily" ? t("mode.daily") + " · " : "") + t("diff." + p.diff); $("qScore").textContent = t("pts", { s: run.score }); tick(); } });
  renderMenu(); B.apply();
})();
