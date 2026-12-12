(function () {
  var STORAGE_KEY = "theme";
  var VALID = { auto: true, light: true, dark: true };
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function readPref() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return VALID[saved] ? saved : "auto";
    } catch (e) {
      return "auto";
    }
  }

  function savePref(pref) {
    try {
      if (pref === "auto") {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, pref);
      }
    } catch (e) {
      // Storage unavailable; apply for the current session only.
    }
  }

  function resolveTheme(pref) {
    if (pref === "light" || pref === "dark") {
      return pref;
    }
    return media && media.matches ? "dark" : "light";
  }

  function syncControls(pref) {
    var buttons = document.querySelectorAll("[data-theme-set]");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var active = btn.getAttribute("data-theme-set") === pref;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.classList.toggle("is-active", active);
    }
  }

  function applyTheme(pref) {
    var effective = resolveTheme(pref);
    var root = document.documentElement;
    root.setAttribute("data-theme", effective);
    root.setAttribute("data-theme-pref", pref);
    root.style.colorScheme = effective;
    syncControls(pref);
  }

  function buildControl() {
    var group = document.createElement("div");
    group.className = "theme-switcher";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Color theme");

    var options = [
      { id: "auto", label: "Auto" },
      { id: "light", label: "Light" },
      { id: "dark", label: "Dark" }
    ];

    for (var i = 0; i < options.length; i++) {
      var opt = options[i];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theme-btn";
      btn.setAttribute("data-theme-set", opt.id);
      btn.textContent = opt.label;
      btn.addEventListener("click", (function (choice) {
        return function () {
          savePref(choice);
          applyTheme(choice);
        };
      })(opt.id));
      group.appendChild(btn);
    }
    return group;
  }

  function mountControls() {
    var slot = document.getElementById("theme-slot");
    if (slot) {
      slot.appendChild(buildControl());
    } else {
      var main = document.getElementById("main_content");
      if (main && main.parentNode) {
        var bar = document.createElement("div");
        bar.className = "site-theme-bar";
        bar.appendChild(buildControl());
        main.parentNode.insertBefore(bar, main);
      }
    }
    syncControls(readPref());
  }

  applyTheme(readPref());

  if (media) {
    var onSystemChange = function () {
      if (readPref() === "auto") {
        applyTheme("auto");
      }
    };
    if (media.addEventListener) {
      media.addEventListener("change", onSystemChange);
    } else if (media.addListener) {
      media.addListener(onSystemChange);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountControls);
  } else {
    mountControls();
  }
})();
