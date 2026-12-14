/* BrainPlay Arena - reusable advertising adapter (window.BPAAds).
 * Independent of any game: it knows nothing about Memory Match or any other game.
 * Games only call the small API below, and must keep working when every call
 * reports "unavailable". With the default config no ad is ever requested or shown.
 *
 * Rules enforced here:
 *  - Rewarded: granted ONLY when a real provider resolves { granted: true }.
 *  - Interstitial: only at natural breaks, never while a game is active,
 *    never after the first completed game, with game-count and time limits.
 *  - Banner: shown only inside <div class="ad-slot" data-ad-slot="..."> containers.
 *  - Nothing is simulated: no fake impressions, rewards or revenue.
 */
(function (g) {
  "use strict";
  function merge(a, b) { for (var k in b) { if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k])) { a[k] = merge(a[k] || {}, b[k]); } else a[k] = b[k]; } return a; }
  var cfg = merge({ enabled: false, provider: null, consentRequired: true, consentGranted: false, banner: { enabled: true }, rewarded: { enabled: true, maxWaitMs: 120000 }, interstitial: { enabled: true, skipFirstGame: true, minGamesBetween: 3, minSecondsBetween: 180, maxWaitMs: 60000 } }, g.BPA_ADS_CONFIG || {});
  var providers = {}, gameActive = false, KEY = "bpaads:v1";
  var s = { games: 0, since: 0, last: 0 };
  try { var raw = JSON.parse(sessionStorage.getItem(KEY)); if (raw && typeof raw === "object") s = { games: +raw.games || 0, since: +raw.since || 0, last: +raw.last || 0 }; } catch (e) {}
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function provider() { return cfg.provider && providers[cfg.provider] || null; }
  function ready(type) { var p = provider(); try { return !!(p && (!p.isReady || p.isReady(type))); } catch (e) { return false; } }
  /* Returns null when the ad type may be used, otherwise a reason string. */
  function reason(type) {
    if (!cfg.enabled) return "disabled";
    if (cfg.consentRequired && !cfg.consentGranted) return "consent";
    if (cfg[type] && cfg[type].enabled === false) return "disabled";
    if (!provider()) return "no-provider";
    if (!ready(type)) return "no-fill";
    return null;
  }
  function race(promise, ms, fallback) {
    return new Promise(function (resolve) {
      var done = false; function fin(v) { if (!done) { done = true; resolve(v); } }
      setTimeout(function () { fin(fallback); }, ms);
      try { Promise.resolve(promise).then(fin, function () { fin({ error: true }); }); } catch (e) { fin({ error: true }); }
    });
  }
  var api = {
    version: 1,
    configure: function (c) { merge(cfg, c || {}); },
    /* PROVIDER INTEGRATION POINT.
     * A real provider file must call registerProvider(name, impl) where impl has:
     *   init(cfg)                -> optional
     *   isReady(type)            -> boolean ("banner" | "rewarded" | "interstitial")
     *   showBanner(el, slotName) -> Promise<boolean>   (true only if a real ad was served)
     *   showRewarded(ctx)        -> Promise<{granted:boolean, reason?:string}>
     *                               granted must be true ONLY on the provider's own
     *                               confirmation that the reward condition was met.
     *   showInterstitial(ctx)    -> Promise<boolean>   (true only if a real ad was shown)
     * Not implemented here on purpose: it needs an approved provider account. */
    registerProvider: function (name, impl) { providers[name] = impl; if (name === cfg.provider && impl && impl.init) { try { impl.init(cfg); } catch (e) {} } },
    setConsent: function (v) { cfg.consentGranted = !!v; },
    setGameActive: function (v) { gameActive = !!v; },
    unavailableReason: reason,
    isAvailable: function (type) { return reason(type) === null; },
    showBanners: function () {
      var slots = document.querySelectorAll(".ad-slot[data-ad-slot]");
      [].forEach.call(slots, function (el) {
        if (reason("banner")) { el.hidden = true; return; }
        race(provider().showBanner(el, el.getAttribute("data-ad-slot")), 15000, false).then(function (ok) { el.hidden = ok !== true; });
      });
    },
    requestReward: function (kind, ctx) {
      var r = reason("rewarded"); if (r) return Promise.resolve({ granted: false, reason: r });
      return race(provider().showRewarded({ kind: kind, context: ctx || {} }), cfg.rewarded.maxWaitMs || 120000, { timeout: true }).then(function (res) {
        if (res && res.granted === true) return { granted: true, reason: "granted" };
        return { granted: false, reason: (res && res.reason) || (res && res.timeout ? "timeout" : res && res.error ? "error" : "dismissed") };
      });
    },
    noteGameComplete: function () { s.games++; s.since++; save(); },
    /* Call only at a natural break (e.g. the player chose "Play again"). */
    maybeInterstitial: function (ctx) {
      if (gameActive) return Promise.resolve({ shown: false, reason: "game-active" });
      var r = reason("interstitial"); if (r) return Promise.resolve({ shown: false, reason: r });
      var c = cfg.interstitial, now = Date.now();
      if (c.skipFirstGame && s.games < 2) return Promise.resolve({ shown: false, reason: "first-game" });
      if (s.since < c.minGamesBetween) return Promise.resolve({ shown: false, reason: "frequency-games" });
      if (s.last && now - s.last < c.minSecondsBetween * 1000) return Promise.resolve({ shown: false, reason: "frequency-time" });
      return race(provider().showInterstitial(ctx || {}), c.maxWaitMs || 60000, false).then(function (ok) {
        if (ok === true) { s.since = 0; s.last = Date.now(); save(); return { shown: true, reason: "shown" }; }
        return { shown: false, reason: "no-fill" };
      });
    }
  };
  g.BPAAds = api;
})(window);
