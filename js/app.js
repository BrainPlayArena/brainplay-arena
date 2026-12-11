(function () {
  var B = window.BPA;
  function today(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  B.today = today;
  var btn = document.getElementById("langBtn");
  if (btn) btn.addEventListener("click", function () { B.setLang(B.lang() === "fr" ? "en" : "fr"); });
  function langUi() { if (btn) { btn.textContent = B.t("lang.btn"); btn.setAttribute("aria-label", B.t("lang.aria")); } }
  B.onLang(langUi);
  var ds = document.getElementById("dailyStatus");
  function daily() {
    if (!ds) return;
    var rec = B.store.get("daily", {})[today()], st = B.store.get("streak", { count: 0 });
    ds.textContent = rec ? B.t("daily.done", { score: rec.score }) : B.t("daily.todo");
    var s = document.getElementById("streakInfo");
    if (s) s.textContent = B.t("streak", { n: st.count || 0 });
  }
  B.onLang(daily);
  B.apply();
})();
