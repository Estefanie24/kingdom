/* The Sharded Kingdom – world-map.js
 * The six regions on the world map and the region preview panel.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var ui = function () { return NEXUS.ui; };

  function statusOf(w) {
    if (NEXUS.state.isWorldCompleted(w.id)) return "completed";
    if (!NEXUS.state.isWorldUnlocked(w.id)) return "locked";
    return NEXUS.state.get().progress.currentWorld === w.id ? "current" : "unlocked";
  }

  function render() {
    var root = document.getElementById("map-hotspots");
    root.innerHTML = "";
    NEXUS.content.worlds.forEach(function (w) {
      var status = statusOf(w);
      root.appendChild(ui().el("button", {
        class: "hotspot " + status, "data-world": w.id,
        style: "left:" + w.x + "%;top:" + w.y + "%",
        "aria-label": w.name + (status === "locked" ? " (locked)" : status === "completed" ? " (restored)" : ""),
        onclick: function () { openWorld(w); }
      }, [
        ui().el("span", { class: "hotspot-ring", text: status === "locked" ? "🔒" : status === "completed" ? "✓" : String(w.id) }),
        ui().el("span", { class: "hotspot-label", text: w.name + stars(w) })
      ]));
    });
  }

  /** Restoration quality of a region = stars of its challenge (first try). */
  function stars(w) {
    var rec = NEXUS.state.get().progress.missions[w.challenge.id];
    return rec ? "  " + "★★★".slice(0, rec.stars) + "☆☆☆".slice(rec.stars) : "";
  }

  function openWorld(w) {
    var el = ui().el, img = ui().img;
    var status = statusOf(w), locked = status === "locked";
    var st = NEXUS.state.get();

    if (st.progress.viewedWorlds.indexOf(w.id) === -1) NEXUS.state.update(function (s) { s.progress.viewedWorlds.push(w.id); });

    var statusText;
    if (status === "completed") statusText = "Restored. Replay its missions any time to improve your best scores.";
    else if (locked && w.requiresComponents) statusText = "Locked. The Nexus Core opens with all five Architecture Components (you have " + (st.inventory.components || 0) + ").";
    else if (locked) statusText = "Locked. Restore " + NEXUS.content.world(w.id - 1).name + " to open the way.";
    else statusText = w.missions.length + " missions and a region challenge await.";

    var body = el("div", {}, [
      el("div", { class: "world-hero" + (locked ? " locked" : "") }, [
        img(w.preview, w.name),
        el("div", { class: "world-hero-text" }, [
          el("p", { class: "eyebrow", text: "Region " + w.id + " · Week 13 slides " + w.slides }),
          el("h2", { text: w.name }), el("p", { text: w.tagline })
        ])
      ]),
      el("div", { class: "world-cols" }, [
        el("div", {}, [
          el("p", { text: w.summary }),
          el("h3", { text: "You will learn" }),
          el("ul", { class: "chips" }, w.missions.map(function (m) { return el("li", { text: m.term }); }))
        ]),
        el("div", {}, [
          el("h3", { text: "Your guide" }),
          el("div", { class: "cast" + (locked ? " locked" : "") }, [
            el("figure", {}, [el("div", { class: "cast-img" }, [img(w.npc.img, locked ? "Unknown guide" : w.npc.name)]),
              el("figcaption", {}, [el("b", { text: locked ? "???" : w.npc.name }), locked ? "" : w.npc.role])])
          ])
        ])
      ]),
      el("div", { class: "status-box" + (locked ? " locked" : "") }, [img(locked ? "icons/security" : "icons/quest"), el("p", { text: statusText })])
    ]);

    var actions = [{ label: "Close" }];
    if (!locked) actions.push({ label: status === "completed" ? "Revisit region" : "Enter region", primary: true, onClick: function () { setTimeout(function () { NEXUS.worldScreen.open(w.id); }, 0); } });
    ui().openModal({ title: w.name, icon: "icons/world-map", body: body, wide: true, actions: actions });

    if (NEXUS.state.get().progress.viewedWorlds.length >= NEXUS.content.worlds.length) NEXUS.rewards.unlock("cartographer");
  }

  function centreOnCurrent() {
    var vp = document.getElementById("map-viewport"), stage = document.getElementById("map-stage");
    if (!vp || !stage || stage.offsetWidth <= vp.clientWidth) return;
    var w = NEXUS.content.world(NEXUS.state.get().progress.currentWorld) || NEXUS.content.world(1);
    vp.scrollLeft = stage.offsetWidth * (w.x / 100) - vp.clientWidth / 2;
  }

  NEXUS.worldMap = { render: render, openWorld: openWorld, centreOnCurrent: centreOnCurrent };
})();
