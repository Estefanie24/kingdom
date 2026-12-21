/* The Sharded Kingdom – assets.js
 * One place for every image path the game uses, plus a preloader.
 * Paths match assets/manifest.json, which the asset pipeline
 * (tools/slice_assets.py) writes from the original images in assets/source/.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};

  function path(id) { return "assets/" + id + ".webp"; }

  // Images needed before the first screen appears
  var CRITICAL = [
    "backgrounds/menu-nexus-tower", "backgrounds/world-map", "backgrounds/ui-frame",
    "companions/spirit-baby", "characters/player-architect", "characters/npc-wizard",
    "icons/world-map", "icons/profile", "icons/companion", "icons/help", "icons/settings",
    "icons/home", "icons/coins", "icons/level", "rewards/crystal-01"
  ];

  // Loaded quietly afterwards (world previews, panels)
  var DEFERRED = [
    "worlds/w1-village-overview", "worlds/w2-library", "worlds/w3-islands",
    "worlds/w4-dungeon", "worlds/w5-laboratory", "worlds/w6-fortress",
    "companions/spirit-advanced", "companions/spirit-legendary",
    "characters/npc-elder", "characters/npc-merchant", "characters/npc-king",
    "characters/npc-automaton", "characters/npc-guardian", "characters/enemy-corrupted",
    "icons/achievement", "icons/experience", "icons/knowledge", "icons/quest", "icons/database",
    "icons/security", "icons/sql", "database/primary-key", "rewards/crystal-galaxy",
    "worlds/w1-village-square", "worlds/w6-fortress-corrupted", "icons/inventory", "objects/w5-processor"
  ];

  function loadOne(id) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(true); };
      img.onerror = function () { console.warn("Sharded Kingdom: missing image " + path(id)); resolve(false); };
      img.src = path(id);
    });
  }

  function preload(list, onProgress) {
    var done = 0;
    return Promise.all(list.map(function (id) {
      return loadOne(id).then(function (ok) {
        done++;
        if (onProgress) onProgress(done / list.length);
        return ok;
      });
    }));
  }

  NEXUS.assets = {
    path: path,
    preloadCritical: function (onProgress) { return preload(CRITICAL, onProgress); },
    preloadDeferred: function () { return preload(DEFERRED); }
  };
})();
