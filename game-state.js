/* The Sharded Kingdom – game-state.js
 * The single source of truth for the player's progress.
 * Every change goes through update(), which saves and notifies the UI.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};

  var VERSION = 2;
  var state = null;
  var listeners = [];

  function createState(playerName, companionName) {
    var now = Date.now();
    return {
      version: VERSION,
      createdAt: now,
      updatedAt: now,
      player: { name: playerName, xp: 0, crystals: 3 },
      companion: { name: companionName },
      progress: {
        prologueDone: false,
        unlockedWorlds: [1],
        completedWorlds: [],
        currentWorld: 1,
        viewedWorlds: [],
        visitedWorlds: [],
        missions: {},     // mission id -> { best, first, stars, attempts }
        learned: [],      // codex entry ids
        assess: {},       // pre / post knowledge scans
        log: [],          // playtest log: one entry per mission attempt
        justification: null
      },
      achievements: {},   // id -> timestamp
      inventory: { fragments: 0, artifacts: 0, tokens: 0, components: 0 }
    };
  }

  // Fill in anything an older save may be missing
  function normalize(s) {
    var fresh = createState(s.player && s.player.name || "Architect", s.companion && s.companion.name || "Lumi");
    function merge(target, src) {
      Object.keys(target).forEach(function (k) {
        if (src[k] === undefined) return;
        if (target[k] && typeof target[k] === "object" && !Array.isArray(target[k])) merge(target[k], src[k]);
        else target[k] = src[k];
      });
      Object.keys(src).forEach(function (k) { if (target[k] === undefined) target[k] = src[k]; });
      return target;
    }
    return merge(fresh, s);
  }

  function emit() { listeners.forEach(function (fn) { fn(state); }); }

  NEXUS.state = {
    get: function () { return state; },
    hasSave: function () {
      var s = NEXUS.storage.loadGame();
      return !!(s && s.version === VERSION && s.player);
    },
    savedSummary: function () {
      var s = NEXUS.storage.loadGame();
      if (!s || !s.player) return null;
      return { name: s.player.name, level: NEXUS.player.levelInfo(s.player.xp || 0).level, guardian: !!(s.achievements && s.achievements["region-6"]) };
    },
    load: function () {
      var s = NEXUS.storage.loadGame();
      if (!s || s.version !== VERSION || !s.player) return false;
      state = normalize(s);
      emit();
      return true;
    },
    startNew: function (playerName, companionName) {
      state = createState(playerName, companionName);
      NEXUS.storage.saveGame(state);
      emit();
    },
    update: function (fn) {
      if (!state) return;
      fn(state);
      state.updatedAt = Date.now();
      NEXUS.storage.saveGame(state);
      emit();
    },
    reset: function () {
      NEXUS.storage.clearGame();
      state = null;
      emit();
    },
    subscribe: function (fn) {
      listeners.push(fn);
      return function () { listeners = listeners.filter(function (f) { return f !== fn; }); };
    },
    isWorldUnlocked: function (id) {
      if (!state) return false;
      if (NEXUS.settings && NEXUS.settings.get("demoMode")) return true;
      if (id === 6 && (state.inventory.components || 0) < 5) return false;
      return state.progress.unlockedWorlds.indexOf(id) !== -1;
    },
    isWorldCompleted: function (id) { return !!state && state.progress.completedWorlds.indexOf(id) !== -1; }
  };
})();
