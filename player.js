/* The Sharded Kingdom – player.js
 * Levels, titles and validation rules for the player record.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};

  // XP needed to go from `level` to `level + 1`
  function xpToNext(level) { return 100 + (level - 1) * 60; }

  function levelInfo(totalXp) {
    var level = 1, rest = totalXp;
    while (rest >= xpToNext(level)) { rest -= xpToNext(level); level++; }
    return { level: level, into: rest, need: xpToNext(level) };
  }

  var TITLES = [
    [1, "Apprentice Architect"],
    [4, "Record Keeper"],
    [8, "Data Sage"],
    [12, "Master Architect"]
  ];

  function titleFor(level) {
    var t = TITLES[0][1];
    TITLES.forEach(function (row) { if (level >= row[0]) t = row[1]; });
    return t;
  }

  // Same rules a real database column would enforce: required, length, allowed characters
  var NAME_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N} '\-]*$/u;

  function validateName(value, opts) {
    opts = opts || {};
    var v = (value || "").trim().replace(/\s+/g, " ");
    if (!v) {
      return opts.required
        ? { ok: false, value: v, message: "Required field: a record needs a name." }
        : { ok: true, value: v, message: "Empty → the default value will be used." };
    }
    if (v.length < 2) return { ok: false, value: v, message: "Too short: at least 2 characters." };
    if (v.length > 16) return { ok: false, value: v, message: "Too long: at most 16 characters." };
    if (!NAME_PATTERN.test(v)) return { ok: false, value: v, message: "Only letters, numbers, spaces, ' and - are allowed." };
    return { ok: true, value: v, message: "Valid value ✓" };
  }

  NEXUS.player = {
    xpToNext: xpToNext,
    levelInfo: levelInfo,
    titleFor: titleFor,
    validateName: validateName
  };
})();
