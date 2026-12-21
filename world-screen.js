/* The Sharded Kingdom – world-screen.js
 * A region: its guide, story, missions and challenge. The backdrop regains
 * colour as missions are completed, a visible consequence of learning.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var $ = function (s) { return document.querySelector(s); };
  var el = function () { return NEXUS.ui.el.apply(null, arguments); };
  var img = function (id, alt, cls) { return NEXUS.ui.img(id, alt, cls); };
  var currentId = null, line = 0;

  function demo() { return !!NEXUS.settings.get("demoMode"); }

  function missionUnlocked(w, i) {
    if (demo()) return true;
    if (i === 0) return true;
    return !!NEXUS.state.get().progress.missions[w.missions[i - 1].id];
  }
  function missionsDone(w) {
    var p = NEXUS.state.get().progress.missions;
    return w.missions.filter(function (m) { return p[m.id]; }).length;
  }
  function challengeUnlocked(w) { return demo() || missionsDone(w) === w.missions.length; }

  function progressFraction(w) {
    var p = NEXUS.state.get().progress.missions;
    var total = w.missions.length + 1;
    return (missionsDone(w) + (p[w.challenge.id] ? 1 : 0)) / total;
  }

  function open(id) {
    var w = NEXUS.content.world(id);
    if (!NEXUS.state.isWorldUnlocked(id)) {
      NEXUS.ui.toast("Region locked", id === 6 ? "The Nexus Core needs all five Architecture Components." : "Restore " + NEXUS.content.world(id - 1).name + " first.", "icons/security");
      return;
    }
    currentId = id;
    var st = NEXUS.state.get();
    var firstVisit = st.progress.visitedWorlds.indexOf(id) === -1;
    line = firstVisit ? 0 : -1;
    if (firstVisit) NEXUS.state.update(function (s) { s.progress.visitedWorlds.push(id); s.progress.currentWorld = Math.max(s.progress.currentWorld, id); });
    NEXUS.ui.showScreen("world");
    render();
  }

  function render() {
    var w = NEXUS.content.world(currentId), st = NEXUS.state.get();
    var f = progressFraction(w);
    var restored = st.progress.completedWorlds.indexOf(w.id) !== -1;
    var bg = $("#world-bg");
    bg.style.backgroundImage = "url('" + NEXUS.assets.path(restored && w.restoredScene ? w.restoredScene : w.scene) + "')";
    bg.style.filter = "grayscale(" + (0.85 - 0.85 * f).toFixed(2) + ") brightness(" + (0.62 + 0.38 * f).toFixed(2) + ")";
    $("#world-eyebrow").textContent = "Region " + w.id + " · Week 13 slides " + w.slides;
    $("#world-name").textContent = w.name;
    $("#world-theme").textContent = w.theme;
    $("#world-progress-fill").style.width = Math.round(f * 100) + "%";
    $("#world-progress-text").textContent = restored ? "Restored ✓" : Math.round(f * 100) + "% restored";

    // Guide and story
    var npc = $("#world-npc");
    npc.innerHTML = "";
    npc.appendChild(img(w.npc.img, w.npc.name, "world-npc-img"));
    var text = line >= 0 ? w.intro[line] : restored ? "Thanks to you, the region works again. Replay any mission to improve your best score."
      : missionsDone(w) === w.missions.length ? "You are ready for the region challenge, Architect." : "Choose your next mission. I'll be here.";
    var bubble = el("div", { class: "world-speech panel" }, [
      el("b", { text: w.npc.name }), el("small", { text: w.npc.role }), el("p", { text: text })
    ]);
    if (line >= 0) {
      bubble.appendChild(el("button", { class: "btn btn-small btn-primary", id: "btn-world-next", onclick: function () {
        line = line < w.intro.length - 1 ? line + 1 : -1; render();
      } }, [el("span", { text: line < w.intro.length - 1 ? "Next" : "Let's begin" })]));
    }
    npc.appendChild(bubble);

    // Missions
    var list = $("#world-missions");
    list.innerHTML = "";
    w.missions.forEach(function (m, i) {
      var rec = st.progress.missions[m.id], open = missionUnlocked(w, i);
      list.appendChild(el("button", {
        class: "mission-card" + (rec ? " done" : open ? " open" : " locked"),
        disabled: !open || line >= 0, "data-mission": m.id,
        onclick: function () { NEXUS.mission.start(w.id, i); }
      }, [
        el("span", { class: "mc-n", text: open ? String(i + 1) : "🔒" }),
        el("span", { class: "mc-body" }, [el("b", { text: m.title }), el("small", { text: m.term + " · slide" + (m.slides.length > 1 ? "s " : " ") + m.slides.join(", ") })]),
        el("span", { class: "mc-stars", text: rec ? "★★★".slice(0, rec.stars) + "☆☆☆".slice(rec.stars) : "" })
      ]));
    });
    var c = w.challenge, crec = st.progress.missions[c.id], copen = challengeUnlocked(w);
    var item = NEXUS.items[w.item];
    list.appendChild(el("button", {
      class: "mission-card challenge" + (crec ? " done" : copen ? " open" : " locked"),
      disabled: !copen || line >= 0, "data-mission": c.id,
      onclick: function () { NEXUS.mission.start(w.id, "challenge"); }
    }, [
      el("span", { class: "mc-n" }, [img(c.final ? "objects/w6-nexus-crystal" : "icons/achievement")]),
      el("span", { class: "mc-body" }, [
        el("b", { text: (c.final ? "Final mission: " : "Region challenge: ") + c.title }),
        el("small", { text: copen ? (crec ? "Completed · best " + crec.best + "%" : "Ready: combine everything you practised here") : "Complete all " + w.missions.length + " missions (" + missionsDone(w) + "/" + w.missions.length + " " + item.name + "s earned)" })
      ]),
      el("span", { class: "mc-stars", text: crec ? "★★★".slice(0, crec.stars) + "☆☆☆".slice(crec.stars) : "" })
    ]));
  }

  NEXUS.worldScreen = {
    open: open,
    back: function () { NEXUS.main.goToMap(); },
    refresh: function () { if (NEXUS.ui.currentScreen() === "world") render(); },
    missionUnlocked: missionUnlocked
  };
})();
