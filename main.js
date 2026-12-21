/* The Sharded Kingdom – main.js
 * Starts the game: preloads images, wires the main menu, the HUD and the dock.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var $ = function (s) { return document.querySelector(s); };
  var hintsAsked = 0;
  var speechTimer = null;

  /* ---------------- Main menu ---------------- */
  function refreshMenu() {
    var summary = NEXUS.state.savedSummary();
    var cont = $("#btn-continue");
    cont.hidden = !summary;
    document.querySelectorAll(".save-only").forEach(function (b) { b.hidden = !summary; });
    var grid = document.querySelector(".menu-grid");
    grid.classList.toggle("odd", grid.querySelectorAll(".btn:not([hidden])").length % 2 === 1);
    if (summary) $("#continue-info").textContent = summary.name + " · Level " + summary.level + (summary.guardian ? " · Guardian" : "");
    // After the finale, the menu shows the restored world's Guardian and the legendary spirit
    var g = summary && summary.guardian;
    document.querySelector(".menu-spirit").src = NEXUS.assets.path(g ? "companions/spirit-legendary" : "companions/spirit-baby");
    document.querySelector("#screen-menu .tagline").textContent = g ? "The kingdom is whole again" : "An Architect's Quest Through Cloud Data";
    $("#btn-new-game").classList.toggle("btn-primary", !summary);
  }

  function goToMenu() {
    refreshMenu();
    NEXUS.ui.showScreen("menu");
  }

  function newGame() {
    if (NEXUS.state.hasSave()) {
      NEXUS.ui.confirm("Start a new game?",
        "When you save your new Architect, it replaces the current one and all its progress in this browser.",
        "Start over", function () { NEXUS.intro.openCreate(); }, true);
    } else {
      NEXUS.intro.openCreate();
    }
  }

  function continueGame() {
    if (!NEXUS.state.load()) {
      NEXUS.ui.toast("Save not found", "Your saved game could not be read. Start a new game.", "icons/help");
      refreshMenu();
      return;
    }
    if (NEXUS.state.get().progress.prologueDone) goToMap();
    else NEXUS.intro.startPrologue();
  }

  /** Menu shortcuts that need the saved game in memory */
  function withSave(fn) {
    return function () {
      if (!NEXUS.state.get() && !NEXUS.state.load()) {
        NEXUS.ui.toast("Save not found", "Start a new game first.", "icons/help");
        refreshMenu();
        return;
      }
      fn();
    };
  }

  function openMapFromMenu() {
    if (NEXUS.state.get().progress.prologueDone) goToMap();
    else NEXUS.intro.startPrologue();
  }

  /* ---------------- Map, HUD and dock ---------------- */
  function goToMap() {
    NEXUS.ui.showScreen("map");
    NEXUS.worldMap.render();
    renderHud();
    requestAnimationFrame(NEXUS.worldMap.centreOnCurrent);
    if (NEXUS.settings.get("companionTips")) setTimeout(function () { say(NEXUS.companion.nextHint()); }, 900);
  }

  var lastStats = { crystals: null, components: null };
  function renderHud() {
    var st = NEXUS.state.get();
    if (!st) return;
    var info = NEXUS.player.levelInfo(st.player.xp);
    $("#hud-name").textContent = st.player.name;
    $("#hud-level").textContent = info.level;
    $("#hud-xp-fill").style.width = Math.round(info.into / info.need * 100) + "%";
    setStat("#hud-crystals", "crystals", st.player.crystals);
    setStat("#hud-components", "components", st.inventory.components || 0);
    var done = NEXUS.content.worlds.map(function (w) { return st.progress.missions[w.challenge.id]; }).filter(Boolean);
    $("#hud-stability-chip").hidden = !done.length;
    if (done.length) $("#hud-stability").textContent = Math.round(done.reduce(function (a, r) { return a + r.first; }, 0) / done.length);
    var stage = NEXUS.companion.stageFor(info.level);
    $("#map-companion-img").src = NEXUS.assets.path(stage.img);
    $("#map-companion").setAttribute("aria-label", "Ask " + st.companion.name + " for a hint");
  }

  function setStat(sel, key, value) {
    var b = $(sel);
    b.textContent = value;
    if (lastStats[key] !== null && lastStats[key] !== value) {
      var chip = b.parentElement;
      chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump");
    }
    lastStats[key] = value;
  }

  function say(html) {
    var st = NEXUS.state.get();
    if (!st || NEXUS.ui.currentScreen() !== "map") return;
    $("#companion-speech-name").textContent = st.companion.name;
    $("#companion-speech-text").innerHTML = html;   // hints are our own trusted strings
    var bubble = $("#companion-speech");
    bubble.hidden = false;
    clearTimeout(speechTimer);
    speechTimer = setTimeout(function () { bubble.hidden = true; }, 9000);
  }

  function askCompanion() {
    var bubble = $("#companion-speech");
    say(NEXUS.companion.nextHint());
    bubble.style.animation = "none"; void bubble.offsetWidth; bubble.style.animation = "";
    hintsAsked++;
    if (hintsAsked >= 3) NEXUS.rewards.unlock("spirit-friend");
  }

  function dockAction(action) {
    $("#companion-speech").hidden = true;
    switch (action) {
      case "map": NEXUS.ui.closeAllModals(); NEXUS.worldMap.centreOnCurrent(); break;
      case "profile": NEXUS.panels.openProfile(); break;
      case "companion": NEXUS.panels.openCompanion(); break;
      case "codex": NEXUS.panels.openCodex(); break;
      case "inventory": NEXUS.panels.openInventory(); break;
      case "help": NEXUS.panels.openHelp(); break;
      case "settings": NEXUS.panels.openSettings(); break;
      case "menu": goToMenu(); break;
    }
  }

  /* ---------------- Boot ---------------- */
  function wire() {
    $("#btn-continue").addEventListener("click", continueGame);
    $("#btn-new-game").addEventListener("click", newGame);
    $("#btn-menu-help").addEventListener("click", NEXUS.panels.openHelp);
    $("#btn-menu-map").addEventListener("click", withSave(openMapFromMenu));
    $("#btn-menu-profile").addEventListener("click", withSave(NEXUS.panels.openProfile));
    $("#btn-menu-achievements").addEventListener("click", withSave(NEXUS.panels.openAchievements));
    $("#btn-menu-codex").addEventListener("click", withSave(NEXUS.panels.openCodex));
    $("#btn-menu-report").addEventListener("click", withSave(NEXUS.assessment.openReport));
    $("#btn-menu-coursemap").addEventListener("click", NEXUS.panels.openCourseMap);
    $("#btn-world-back").addEventListener("click", function () { goToMap(); });
    $("#btn-mission-leave").addEventListener("click", NEXUS.mission.leave);
    $("#btn-hint").addEventListener("click", NEXUS.mission.hint);
    $("#btn-assess-skip").addEventListener("click", function () {
      NEXUS.state.update(function (s) { s.progress.assess.preSkipped = true; });
      goToMap();
    });
    $("#btn-menu-settings").addEventListener("click", function () { NEXUS.panels.openSettings(); });
    $("#hud-player").addEventListener("click", NEXUS.panels.openProfile);
    $("#map-companion").addEventListener("click", askCompanion);
    $("#companion-speech").addEventListener("click", function () { this.hidden = true; });
    document.querySelectorAll(".dock-btn").forEach(function (b) {
      b.addEventListener("click", function () { dockAction(b.dataset.action); });
    });
    NEXUS.state.subscribe(function () {
      if (NEXUS.ui.currentScreen() === "map") { renderHud(); NEXUS.worldMap.render(); }
    });
    window.addEventListener("beforeprint", function () { document.body.classList.add("printing"); });
    window.addEventListener("afterprint", function () { document.body.classList.remove("printing"); });
    NEXUS.intro.init();
    NEXUS.ui.sparkles($("#screen-menu .sparkles"), 26);
  }

  function boot() {
    NEXUS.settings.apply();
    wire();
    var fill = $("#loading-fill");
    var bar = fill.parentElement;
    NEXUS.assets.preloadCritical(function (p) {
      fill.style.width = Math.round(p * 100) + "%";
      bar.setAttribute("aria-valuenow", Math.round(p * 100));
    }).then(function () {
      $("#loading-text").textContent = "Ready";
      setTimeout(function () {
        goToMenu();
        NEXUS.assets.preloadDeferred();
      }, 300);
    });
  }

  NEXUS.main = { goToMenu: goToMenu, goToMap: goToMap };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
