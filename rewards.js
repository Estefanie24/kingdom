/* The Sharded Kingdom – rewards.js
 * XP, crystals and achievements. Rewards are only granted for
 * things the player has actually done, and each achievement only once.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};

  var ACHIEVEMENTS = [
    { id: "architect-awakens", name: "The Architect Awakens", desc: "Create your first record: yourself.",
      reward: { xp: 20 } },
    { id: "first-lesson", name: "First Lesson", desc: "Hear why the Living Database is failing.",
      reward: { xp: 30, crystals: 1 } },
    { id: "cartographer", name: "Cartographer", desc: "Inspect all six regions on the map.",
      reward: { xp: 30 } },
    { id: "spirit-friend", name: "Spirit Friend", desc: "Ask your companion for three tips on the map.",
      reward: { xp: 10 } },
    { id: "baseline", name: "Know Thyself", desc: "Take the first knowledge scan.", reward: { xp: 10 } },
    { id: "flawless", name: "Flawless Reasoning", desc: "Finish a mission with a perfect first-try score.", reward: { xp: 30 } },
    { id: "region-1", name: "Kingdom Reconnected", desc: "Restore the Forgotten Server Kingdom.", reward: { xp: 40 } },
    { id: "region-2", name: "Frontier Scaled", desc: "Restore the Scaling Frontier.", reward: { xp: 40 } },
    { id: "region-3", name: "Mirrors in Harmony", desc: "Restore the Replication Islands.", reward: { xp: 40 } },
    { id: "region-4", name: "Citadel Standing", desc: "Restore the Disaster Recovery Citadel.", reward: { xp: 40 } },
    { id: "region-5", name: "Master of the Expanse", desc: "Restore the Big Data Expanse.", reward: { xp: 40 } },
    { id: "region-6", name: "Guardian of the Living Database", desc: "Restore the Nexus Core in the final integrated mission.", reward: { xp: 100 } },
    { id: "growth", name: "Measurable Growth", desc: "Score higher on the final knowledge scan than on the first.", reward: { xp: 50 } }
  ];

  function find(id) { return ACHIEVEMENTS.filter(function (a) { return a.id === id; })[0]; }

  /** Adds XP/crystals and reports level-ups and companion evolutions. */
  function grant(reward) {
    var st = NEXUS.state.get();
    if (!st || !reward) return;
    var beforeLevel = NEXUS.player.levelInfo(st.player.xp).level;
    var beforeStage = NEXUS.companion.stageIndexFor(beforeLevel);

    NEXUS.state.update(function (s) {
      s.player.xp += reward.xp || 0;
      s.player.crystals += reward.crystals || 0;
    });

    var afterLevel = NEXUS.player.levelInfo(NEXUS.state.get().player.xp).level;
    if (afterLevel > beforeLevel) {
      var newTitle = NEXUS.player.titleFor(afterLevel);
      var detail = newTitle !== NEXUS.player.titleFor(beforeLevel)
        ? "New title: " + newTitle
        : NEXUS.player.xpToNext(afterLevel) + " XP to reach level " + (afterLevel + 1);
      NEXUS.ui.toast("Level " + afterLevel + "!", detail, "icons/level", "levelup");
      NEXUS.audio.play("level");
      var afterStage = NEXUS.companion.stageIndexFor(afterLevel);
      if (afterStage > beforeStage) {
        var stage = NEXUS.companion.STAGES[afterStage];
        NEXUS.ui.toast(NEXUS.state.get().companion.name + " evolved!", "It became a " + stage.name + ".", stage.img, "levelup");
      }
    }
  }

  function describe(reward) {
    var parts = [];
    if (reward.xp) parts.push("+" + reward.xp + " XP");
    if (reward.crystals) parts.push("+" + reward.crystals + " crystal" + (reward.crystals > 1 ? "s" : ""));
    return parts.join(" · ");
  }

  function unlock(id) {
    var st = NEXUS.state.get();
    var a = find(id);
    if (!st || !a || st.achievements[id]) return false;
    NEXUS.state.update(function (s) { s.achievements[id] = Date.now(); });
    NEXUS.ui.toast("Achievement: " + a.name, describe(a.reward), "icons/achievement");
    grant(a.reward);
    return true;
  }

  NEXUS.rewards = {
    ACHIEVEMENTS: ACHIEVEMENTS,
    grant: grant,
    unlock: unlock,
    describe: describe
  };
})();
