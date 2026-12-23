/* BrainPlay Arena - analytics consent ("Basic" Consent Mode).
 * Standalone: no dependency on store.js, i18n.js or any other BrainPlay script.
 *
 * Rules enforced here:
 *  - Until the visitor presses "Accept analytics", NOTHING is requested from Google: no Google Tag Manager,
 *    no Google Analytics, no cookies. Declining or ignoring the notice keeps it that way.
 *  - On acceptance: Consent Mode defaults are set to "denied", analytics_storage is updated to "granted",
 *    and only then the Google Tag Manager container is loaded, exactly once per page view.
 *  - On withdrawal: analytics is switched off, Google Analytics cookies are removed where the browser allows it,
 *    and the page reloads (if Tag Manager was running) so that no Google code keeps running.
 * The GA4 tag itself (Measurement ID) is configured inside the Tag Manager container, not in this site's HTML. */
(function () {
  "use strict";
  var GTM_ID = "GTM-NBKDLCPJ", GA_ID = "G-DVLQ2J3EBB", KEY = "bpa-consent-v1";
  var script = document.currentScript, base = script && script.src ? script.src : "";
  var PRIVACY = base ? new URL("../pages/privacy.html", base).href : "pages/privacy.html";
  var loaded = false, memory = null, box = null, prevPad = null;

  var TXT = {
    en: { title: "Analytics cookies", text: "We would like to use Google Analytics to understand how this site is used. If you accept, it sets cookies and sends usage information to Google. Nothing is loaded from Google unless you accept, and you can change your mind at any time.",
      yes: "Accept analytics", no: "Decline", more: "Privacy policy", link: "Cookie settings", on: "Analytics is currently on.", off: "Analytics is currently off.", close: "Close", label: "Cookie settings" },
    fr: { title: "Cookies de mesure d’audience", text: "Nous aimerions utiliser Google Analytics pour comprendre comment ce site est utilisé. Si vous acceptez, il dépose des cookies et envoie des informations d’utilisation à Google. Rien n’est chargé depuis Google sans votre accord, et vous pouvez changer d’avis à tout moment.",
      yes: "Accepter la mesure d’audience", no: "Refuser", more: "Politique de confidentialité", link: "Paramètres des cookies", on: "La mesure d’audience est actuellement activée.", off: "La mesure d’audience est actuellement désactivée.", close: "Fermer", label: "Paramètres des cookies" }
  };
  function lang() { return /^fr/i.test(document.documentElement.getAttribute("lang") || "") ? "fr" : "en"; }
  function t(k) { return TXT[lang()][k]; }

  /* ---- stored choice (own key; falls back to memory for this page view if storage is blocked) ---- */
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && (v.a === "granted" || v.a === "denied")) return v.a; } catch (e) {}
    return memory;
  }
  function write(a) { memory = a; try { localStorage.setItem(KEY, JSON.stringify({ a: a, t: Date.now(), v: 1 })); } catch (e) {} }

  /* ---- Google Tag Manager: only ever called after an explicit "Accept" ---- */
  function loadGtm() {
    if (loaded || document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) return;
    loaded = true;
    window["ga-disable-" + GA_ID] = false;
    var dl = window.dataLayer = window.dataLayer || [];
    function gtag() { dl.push(arguments); }
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
    gtag("consent", "update", { analytics_storage: "granted" });
    dl.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(GTM_ID);
    document.head.appendChild(s);
  }

  /* ---- cookie removal: best effort. Names matched by pattern; some cookies may not be removable by this site. ---- */
  var GA_COOKIE = /^(_ga|_gid)$|^_ga_|^_gat(_|$)/;
  function gaCookieNames() { return document.cookie.split(";").map(function (c) { return c.split("=")[0].trim(); }).filter(function (n) { return GA_COOKIE.test(n); }); }
  function clearCookies() {
    var names = gaCookieNames(); if (!names.length) return;
    var host = location.hostname, parts = host.split("."), domains = [null], paths = ["/"], segs = location.pathname.split("/").filter(Boolean), acc = "";
    for (var i = 0; i < parts.length - 1; i++) { var d = parts.slice(i).join("."); domains.push(d, "." + d); }
    segs.slice(0, -1).forEach(function (sg) { acc += "/" + sg; paths.push(acc, acc + "/"); });
    names.forEach(function (n) {
      domains.forEach(function (d) { paths.forEach(function (p) {
        document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=" + p + (d ? "; domain=" + d : "") + "; SameSite=Lax";
      }); });
    });
  }
  function withdraw() {
    var wasLoaded = loaded;
    write("denied"); window["ga-disable-" + GA_ID] = true;
    if (window.dataLayer) { window.dataLayer.push((function () { return arguments; })("consent", "update", { analytics_storage: "denied" })); }
    clearCookies();
    if (wasLoaded) location.reload();
  }

  /* ---- notice / settings dialog ---- */
  function build() {
    box = document.createElement("div"); box.className = "bpa-consent"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "false");
    box.setAttribute("aria-labelledby", "bpa-c-title"); box.setAttribute("aria-describedby", "bpa-c-text"); box.hidden = true;
    var inner = document.createElement("div"); inner.className = "bpa-c-inner";
    var h = document.createElement("h2"); h.id = "bpa-c-title"; h.tabIndex = -1;
    var p = document.createElement("p"); p.id = "bpa-c-text";
    var st = document.createElement("p"); st.className = "bpa-c-status"; st.setAttribute("role", "status");
    var row = document.createElement("div"); row.className = "bpa-c-actions";
    var yes = document.createElement("button"); yes.type = "button"; yes.className = "bpa-c-btn bpa-c-yes";
    var no = document.createElement("button"); no.type = "button"; no.className = "bpa-c-btn bpa-c-no";
    var more = document.createElement("a"); more.className = "bpa-c-more"; more.href = PRIVACY;
    var close = document.createElement("button"); close.type = "button"; close.className = "bpa-c-close"; close.hidden = true;
    row.appendChild(yes); row.appendChild(no); row.appendChild(more);
    inner.appendChild(h); inner.appendChild(p); inner.appendChild(st); inner.appendChild(row); inner.appendChild(close); box.appendChild(inner);
    document.body.insertBefore(box, document.body.firstChild);
    yes.addEventListener("click", function () { var was = read(); write("granted"); hide(); if (was !== "granted") loadGtm(); });
    no.addEventListener("click", function () { var was = read(); hide(); if (was === "granted") withdraw(); else { write("denied"); clearCookies(); } });
    close.addEventListener("click", hide);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box && !box.hidden && read()) hide(); });
    window.addEventListener("resize", pad);
    render();
  }
  function render() {
    [].forEach.call(document.querySelectorAll(".bpa-cookie-link"), function (a) { a.textContent = t("link"); });
    if (!box) return;
    box.querySelector("#bpa-c-title").textContent = t("title"); box.querySelector("#bpa-c-text").textContent = t("text");
    box.querySelector(".bpa-c-yes").textContent = t("yes"); box.querySelector(".bpa-c-no").textContent = t("no");
    var m = box.querySelector(".bpa-c-more"); m.textContent = t("more"); box.querySelector(".bpa-c-close").textContent = t("close");
    box.querySelector(".bpa-c-status").textContent = read() ? t(read() === "granted" ? "on" : "off") : "";
  }
  function pad() { if (box && !box.hidden) document.body.style.paddingBottom = box.offsetHeight + "px"; }
  function show(manual) {
    if (!box) build(); render(); box.hidden = false;
    if (prevPad === null) prevPad = document.body.style.paddingBottom; pad();
    box.querySelector(".bpa-c-close").hidden = !read();
    if (manual) box.querySelector("#bpa-c-title").focus();
  }
  function hide() { if (!box) return; box.hidden = true; if (prevPad !== null) { document.body.style.paddingBottom = prevPad; prevPad = null; } }

  /* ---- footer link "Cookie settings" (inserted next to the Privacy link; works with both footer layouts) ---- */
  function footerLink() {
    var f = document.querySelector("footer"); if (!f || f.querySelector(".bpa-cookie-link")) return;
    var a = document.createElement("a"); a.href = "#"; a.className = "bpa-cookie-link"; a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", function (e) { e.preventDefault(); show(true); });
    var p = f.querySelector('a[href$="privacy.html"]'), li = p && p.parentNode && p.parentNode.tagName === "LI" ? p.parentNode : null;
    if (li) { var n = document.createElement("li"); n.appendChild(a); li.parentNode.insertBefore(n, li.nextSibling); }
    else if (p) { p.parentNode.insertBefore(document.createTextNode(" \u00b7 "), p.nextSibling); p.parentNode.insertBefore(a, p.nextSibling.nextSibling); }
    else f.appendChild(a);
    a.textContent = t("link");
  }

  function init() {
    footerLink();
    var c = read();
    if (c === "granted") loadGtm();
    else { if (c === "denied") clearCookies(); else show(false); }
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
