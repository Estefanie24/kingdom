/* The Sharded Kingdom – companion.js
 * The Knowledge Spirit: evolution stages, abilities and hints.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};

  var STAGES = [
    {
      id: "baby", name: "Baby Knowledge Spirit", minLevel: 1,
      img: "companions/spirit-baby",
      abilities: ["Gives tips on the map", "Explains every answer, right or wrong"]
    },
    {
      id: "advanced", name: "Advanced Knowledge Spirit", minLevel: 4,
      img: "companions/spirit-advanced",
      abilities: ["After a mistake, links the Codex entries to review", "Reacts to every decision you make"]
    },
    {
      id: "legendary", name: "Legendary Knowledge Spirit", minLevel: 9,
      img: "companions/spirit-legendary",
      abilities: ["Your first hint in each mission costs no crystal", "Guides the final restoration of the Nexus Core"]
    }
  ];

  function stageIndexFor(level) {
    var idx = 0;
    STAGES.forEach(function (s, i) { if (level >= s.minLevel) idx = i; });
    return idx;
  }

  // Hints for the world map (later stages add hints for each world)
  var MAP_HINTS = [
    "Start in the <b>Forgotten Server Kingdom</b>, the glowing gold circle. Each restored region opens the next one.",
    "Every mission follows the same rhythm: <b>Learn</b> the idea from the Week 13 slides, <b>Practise</b> it in a simulation, then answer a <b>Check</b>.",
    "Your first try counts. Take your time: explanations appear for every answer, right or wrong.",
    "Stuck in a practice task? Tap <b>Ask</b> and spend one Knowledge Crystal for a hint.",
    "Every fantasy name has a real term beside it: a <i>Messenger Gate</i> is an <b>endpoint</b>, a <i>mirror</i> is a <b>read replica</b>.",
    "The <b>Codex</b> collects every concept you learn, with the course examples. Search it any time.",
    "I evolve at levels 4 and 9. Check the Companion panel to see my next form!"
  ];

  var hintIndex = 0;
  function nextHint() {
    var h = MAP_HINTS[hintIndex % MAP_HINTS.length];
    hintIndex++;
    return h;
  }

  NEXUS.companion = {
    STAGES: STAGES,
    stageIndexFor: stageIndexFor,
    stageFor: function (level) { return STAGES[stageIndexFor(level)]; },
    nextHint: nextHint
  };
})();
