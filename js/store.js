/* Safe localStorage wrapper. Falls back to memory if storage is blocked. */
(function (g) {
  var KEY = "brainplay-arena:v1", mem = null;
  function load() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { mem = {}; }
    if (typeof mem !== "object" || mem === null) mem = {};
    return mem;
  }
  g.BPA = g.BPA || {};
  g.BPA.store = {
    get: function (k, d) { var v = load()[k]; return v === undefined ? d : v; },
    set: function (k, v) { load()[k] = v; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  };
})(window);
