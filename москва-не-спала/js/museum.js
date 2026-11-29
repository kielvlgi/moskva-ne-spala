(function () {
  function bind(group) {
    var buttons = document.querySelectorAll('[data-group="' + group + '"]');
    var panels = document.querySelectorAll('[data-panel="' + group + '"]');

    function activate(id) {
      buttons.forEach(function (btn) {
        var on = btn.getAttribute("data-id") === id;
        btn.classList.toggle("is-active", on);
        if (btn.getAttribute("role") === "tab") {
          btn.setAttribute("aria-selected", on ? "true" : "false");
        }
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-id") !== id;
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activate(btn.getAttribute("data-id"));
      });
    });
  }

  var audioCtx = null;
  var sirenTimer = null;
  var sirenNodes = [];

  function stopSiren() {
    if (sirenTimer) {
      clearTimeout(sirenTimer);
      sirenTimer = null;
    }
    sirenNodes.forEach(function (node) {
      try { node.stop(); } catch (error) { /* already stopped */ }
    });
    sirenNodes = [];
    document.querySelectorAll("[data-siren]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", "false");
      btn.textContent = "Включить сирену";
    });
  }

  function startSiren() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    stopSiren();
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(280, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(620, audioCtx.currentTime + 3.2);
    osc.frequency.linearRampToValueAtTime(300, audioCtx.currentTime + 6.4);
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime + 6.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 6.5);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 6.6);
    sirenNodes.push(osc);
    document.querySelectorAll("[data-siren]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", "true");
      btn.textContent = "Сирена звучит";
    });
    sirenTimer = setTimeout(stopSiren, 6800);
  }

  document.querySelectorAll("[data-siren]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.getAttribute("aria-pressed") === "true") stopSiren();
      else startSiren();
    });
  });

  function show(id, scroll) {
    var el = document.getElementById(id);
    var view = el && el.closest("[data-view]");
    if (!view) view = document.getElementById("titul");
    document.querySelectorAll("[data-view]").forEach(function (node) {
      node.hidden = node !== view;
    });
    var viewId = view ? view.id : "titul";
    document.querySelectorAll(".nav-links a, .board-card").forEach(function (link) {
      if (!link.classList.contains("board-card")) {
        link.classList.toggle("is-current", link.getAttribute("href") === "#" + viewId);
      }
    });
    if (!scroll) return;
    if (el && view && el !== view) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href^='#']");
    if (!link) return;
    var id = link.getAttribute("href").slice(1);
    if (!id || !document.getElementById(id)) return;
    event.preventDefault();
    show(id, true);
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  });

  bind("day");
  bind("place");

  var start = (location.hash || "#titul").replace("#", "");
  if (!document.getElementById(start)) start = "titul";
  show(start, false);
})();
