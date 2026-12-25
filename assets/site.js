// Small progressive enhancements. The site works without JavaScript.
// 1. Theme: light / dark switch. The default follows the system; a click switches to
//    the other theme and remembers it. Until a choice is saved, system changes apply live.
// 2. "Copy" buttons for the email address.
// 3. A <dialog> viewer for map thumbnails (links still open the image without JS).
(function () {
  var root = document.documentElement;
  var KEY = "theme";
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var memo = null; // in-memory fallback when storage is blocked
  function saved() {
    var v;
    try { v = localStorage.getItem(KEY); } catch (e) { v = null; }
    if (v !== "light" && v !== "dark") v = memo;
    return v === "light" || v === "dark" ? v : null;
  }
  function save(v) {
    memo = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }
  function system() { return mq && mq.matches ? "dark" : "light"; }
  function current() { return saved() || system(); }
  function apply() { root.setAttribute("data-theme", current()); }
  apply();

  var btn = null;
  function sync() {
    if (!btn) return;
    var label = current() === "dark" ? "Switch to light theme" : "Switch to dark theme";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  }

  // While nothing is saved, follow system changes live.
  if (mq) {
    var onChange = function () { if (!saved()) { apply(); sync(); } };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (!ok) window.prompt("Copy the address:", text);
      done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else { fallback(); }
  }

  function setupViewer() {
    var links = document.querySelectorAll("a.zoom");
    if (!links.length || typeof HTMLDialogElement !== "function") return;
    var dlg = document.createElement("dialog");
    dlg.className = "viewer";
    dlg.setAttribute("aria-label", "Image viewer");
    dlg.innerHTML = '<img alt=""><div class="v-bar"><p class="v-cap"></p>' +
      '<button class="btn" type="button">Close</button></div>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector("img"), cap = dlg.querySelector(".v-cap"), close = dlg.querySelector("button");
    var opener = null;
    close.addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { if (opener) opener.focus(); });
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
        e.preventDefault();
        opener = a;
        var thumb = a.querySelector("img");
        img.src = a.getAttribute("href");
        img.alt = thumb ? thumb.alt : "";
        img.removeAttribute("width"); img.removeAttribute("height");
        if (thumb && thumb.getAttribute("width")) {
          img.setAttribute("width", thumb.getAttribute("width"));
          img.setAttribute("height", thumb.getAttribute("height"));
        }
        var card = a.closest(".card"), c = card ? card.querySelector(".cap") : null;
        cap.innerHTML = c ? c.innerHTML : "";
        dlg.showModal();
        close.focus();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    btn = document.querySelector(".theme-toggle");
    if (btn) {
      btn.hidden = false;
      sync();
      btn.addEventListener("click", function () {
        save(current() === "dark" ? "light" : "dark");
        apply(); sync();
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (b) {
      b.hidden = false;
      // The visible feedback is the button's own text; the status span is a
      // visually hidden live region, so it never takes space in the row.
      var status = b.parentNode.querySelector(".copy-status");
      var label = b.textContent, timer = null;
      b.addEventListener("click", function () {
        copyText(b.getAttribute("data-copy"), function (ok) {
          if (!ok) return;
          b.textContent = b.getAttribute("data-copied") || "Copied";
          if (status) status.textContent = "Email address copied";
          clearTimeout(timer);
          timer = setTimeout(function () {
            b.textContent = label;
            if (status) status.textContent = "";
          }, 2500);
        });
      });
    });

    setupViewer();
  });
})();
