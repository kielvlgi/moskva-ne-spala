(function () {
  var mainNav = {
    home: "vozrast",
    zaly: "zaly",
    hronika: "hronika",
    karta: "karta",
    kartoteka: "kartoteka",
    imena: "imena"
  };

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

  function viewName(id) {
    var el = document.getElementById(id);
    if (!el) return "home";
    var view = el.closest("[data-view]");
    return view ? view.getAttribute("data-view") : "home";
  }

  function markNav(name) {
    var current = "#" + (mainNav[name] || "vozrast");
    document.querySelectorAll(".nav-links a").forEach(function (link) {
      link.classList.toggle("is-current", link.getAttribute("href") === current);
    });
  }

  function show(id, scroll) {
    var name = viewName(id);
    document.querySelectorAll("[data-view]").forEach(function (el) {
      el.hidden = el.getAttribute("data-view") !== name;
    });
    markNav(name);
    if (!scroll) return;
    var target = document.getElementById(id);
    var view = target && target.closest("[data-view]");
    if (target && view && target !== view) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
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

  function fitHero() {
    var chrome = 0;
    var nav = document.querySelector(".nav");
    var curator = document.querySelector(".curator");
    if (nav) chrome += nav.offsetHeight;
    if (curator && !curator.hidden) chrome += curator.offsetHeight;
    document.documentElement.style.setProperty("--chrome", chrome + "px");
  }

  bind("age");
  bind("place");

  var start = (location.hash || "#vozrast").replace("#", "");
  if (!document.getElementById(start)) start = "vozrast";
  show(start, false);

  var note = document.querySelector(".curator");
  var hide = document.querySelector(".curator-hide");
  if (note && hide) {
    try {
      if (sessionStorage.getItem("hide-curator") === "1") note.hidden = true;
    } catch (error) {
      /* оставляем полосу, если хранилище недоступно */
    }
  }

  fitHero();
  window.addEventListener("resize", fitHero);

  if (!note || !hide) return;

  hide.addEventListener("click", function () {
    note.hidden = true;
    fitHero();
    try {
      sessionStorage.setItem("hide-curator", "1");
    } catch (error) {
      /* подсказка скрыта до перезагрузки */
    }
  });
})();
