/* The Sharded Kingdom – storage.js
 * Saves the player's progress and settings in the browser (localStorage).
 * If storage is blocked (private mode, file:// restrictions), the game keeps
 * working in memory and warns that progress will not survive a refresh.
 * The in-game database (Stage 4) will use IndexedDB in its own module.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};

  var SAVE_KEY = "nexus.save.v1";
  var SETTINGS_KEY = "nexus.settings.v1";
  var memory = {};

  function available() {
    try {
      var k = "__nexus_test__";
      window.localStorage.setItem(k, "1");
      window.localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  }

  var persistent = available();

  function read(key) {
    if (!persistent) return memory[key] ? JSON.parse(memory[key]) : null;
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn("Sharded Kingdom: could not read save data", e);
      return null;
    }
  }

  function write(key, value) {
    var raw = JSON.stringify(value);
    if (!persistent) { memory[key] = raw; return false; }
    try {
      window.localStorage.setItem(key, raw);
      return true;
    } catch (e) {
      console.warn("Sharded Kingdom: could not write save data", e);
      memory[key] = raw;
      return false;
    }
  }

  function remove(key) {
    delete memory[key];
    if (!persistent) return;
    try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  NEXUS.storage = {
    isPersistent: function () { return persistent; },
    loadGame: function () { return read(SAVE_KEY); },
    saveGame: function (state) { return write(SAVE_KEY, state); },
    clearGame: function () { remove(SAVE_KEY); },
    loadSettings: function () { return read(SETTINGS_KEY); },
    saveSettings: function (s) { return write(SETTINGS_KEY, s); }
  };
})();
