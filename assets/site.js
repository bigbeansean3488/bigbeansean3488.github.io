// Light / dark theme toggle. Starts from the visitor's system setting; a click
// switches theme and remembers the choice for this visitor.
(function () {
  var root = document.documentElement;
  var KEY = "theme";
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var memo = null; // in-memory fallback when storage is blocked
  function saved() { try { return localStorage.getItem(KEY) || memo; } catch (e) { return memo; } }
  function save(v) { memo = v; try { localStorage.setItem(KEY, v); } catch (e) {} }
  function system() { return mq && mq.matches ? "dark" : "light"; }
  function current() { return root.getAttribute("data-theme"); }

  var s = saved();
  root.setAttribute("data-theme", s === "light" || s === "dark" ? s : system());

  // Follow system changes until the visitor picks a theme themselves.
  if (mq) {
    var onChange = function () {
      var v = saved();
      if (v !== "light" && v !== "dark") { root.setAttribute("data-theme", system()); sync(); }
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  var btn = null;
  function sync() {
    if (!btn) return;
    var dark = current() === "dark";
    btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    btn.setAttribute("title", dark ? "Switch to light theme" : "Switch to dark theme");
  }

  document.addEventListener("DOMContentLoaded", function () {
    btn = document.querySelector(".theme-toggle");
    if (!btn) return;
    btn.hidden = false;
    sync();
    btn.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      save(next);
      sync();
    });
  });
})();
