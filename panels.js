/* The Sharded Kingdom – panels.js
 * Profile, Companion, Settings and Help panels, plus the settings store.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var ui = function () { return NEXUS.ui; };

  /* ---------------- Settings ---------------- */
  var DEFAULT_SETTINGS = { textSize: "normal", reduceMotion: false, companionTips: true, demoMode: false, sound: true };
  var settings = Object.assign({}, DEFAULT_SETTINGS, NEXUS.storage.loadSettings() || {});

  function applySettings() {
    var root = document.documentElement;
    root.classList.toggle("text-large", settings.textSize === "large");
    root.classList.toggle("reduce-motion", !!settings.reduceMotion);
  }

  function setSetting(key, value) {
    settings[key] = value;
    NEXUS.storage.saveSettings(settings);
    applySettings();
    if (key === "demoMode" && NEXUS.state.get()) {
      if (NEXUS.ui.currentScreen() === "map") NEXUS.worldMap.render();
      NEXUS.worldScreen.refresh();
    }
  }

  NEXUS.settings = {
    get: function (k) { return settings[k]; },
    set: setSetting,
    apply: applySettings
  };

  /* ---------------- Profile ---------------- */
  function openProfile() {
    var el = ui().el, img = ui().img;
    var st = NEXUS.state.get();
    var info = NEXUS.player.levelInfo(st.player.xp);
    var restored = st.progress.completedWorlds.length;
    var pct = Math.round(info.into / info.need * 100);

    var body = el("div", { class: "profile" }, [
      el("div", { class: "profile-art" }, [img("characters/player-architect", "Your Architect")]),
      el("div", {}, [
        el("p", { class: "eyebrow", text: "Knowledge Architect" }),
        el("h2", { text: st.player.name }),
        el("p", { class: "profile-title", text: NEXUS.player.titleFor(info.level) }),
        el("div", { class: "level-progress" }, [
          el("b", { text: "Level " + info.level }),
          el("div", { class: "progress" }, [el("div", { class: "progress-fill", style: "width:" + pct + "%" })]),
          el("small", { text: info.into + " / " + info.need + " XP to level " + (info.level + 1) })
        ]),
        el("div", { class: "stats-grid" }, [
          statCard("rewards/crystal-01", st.player.crystals, "Knowledge crystals"),
          statCard("objects/w5-processor", (st.inventory.components || 0) + " / 5", "Architecture components"),
          statCard("icons/world-map", restored + " / 6", "Regions restored"),
          statCard("icons/quest", Object.keys(st.progress.missions).length + " / " + NEXUS.content.allMissions().length, "Missions completed"),
          statCard("icons/knowledge", st.progress.learned.length + " / " + NEXUS.codexEntries.length, "Codex concepts"),
          statCard("icons/achievement", Object.keys(st.achievements).length + " / " + NEXUS.rewards.ACHIEVEMENTS.length, "Achievements")
        ]),
        el("button", { class: "btn btn-small", onclick: function () { NEXUS.ui.closeAllModals(); NEXUS.assessment.openReport(); } }, [el("span", { text: "Open learning report" })]),
        el("h3", { text: "Achievements" }),
        achievementList(st)
      ])
    ]);
    ui().openModal({ title: "Profile", icon: "icons/profile", body: body, wide: true });
  }

  function achievementList(st) {
    var el = ui().el;
    return el("div", { class: "achievements" }, NEXUS.rewards.ACHIEVEMENTS.map(function (a) {
      var done = !!st.achievements[a.id];
      return el("div", { class: "achievement" + (done ? "" : " locked") }, [
        ui().img("icons/achievement"),
        el("div", {}, [el("b", { text: a.name }), el("span", { text: a.desc + "  ·  " + NEXUS.rewards.describe(a.reward) })])
      ]);
    }));
  }

  function openAchievements() {
    var el = ui().el;
    var st = NEXUS.state.get();
    var got = Object.keys(st.achievements).length, total = NEXUS.rewards.ACHIEVEMENTS.length;
    var body = el("div", {}, [
      el("p", { class: "muted", text: "Achievements are earned by real progress. Each one gives its reward once." }),
      el("div", { class: "level-progress" }, [
        el("b", { text: got + " of " + total + " unlocked" }),
        el("div", { class: "progress" }, [el("div", { class: "progress-fill", style: "width:" + Math.round(got / total * 100) + "%" })])
      ]),
      achievementList(st)
    ]);
    ui().openModal({ title: "Achievements", icon: "icons/achievement", body: body });
  }

  function statCard(icon, value, label) {
    var el = ui().el;
    return el("div", { class: "stat-card" }, [ui().img(icon), el("div", {}, [el("b", { text: String(value) }), el("span", { text: label })])]);
  }

  /* ---------------- Companion ---------------- */
  function openCompanion() {
    var el = ui().el, img = ui().img;
    var st = NEXUS.state.get();
    var level = NEXUS.player.levelInfo(st.player.xp).level;
    var idx = NEXUS.companion.stageIndexFor(level);
    var stages = NEXUS.companion.STAGES;
    var next = stages[idx + 1];

    var row = el("div", { class: "evo-row" }, stages.map(function (s, i) {
      var cls = i === idx ? "current" : i > idx ? "locked" : "";
      return el("div", { class: "evo " + cls }, [
        i === idx ? el("span", { class: "tag", text: "NOW" }) : null,
        el("div", { class: "evo-img" }, [img(s.img, i > idx ? "Locked form" : s.name)]),
        el("b", { text: i > idx ? "???" : s.name }),
        el("small", { text: i > idx ? "Reach level " + s.minLevel : "Stage " + (i + 1) })
      ]);
    }));

    var abilities = el("ul", { class: "ability-list" }, [].concat.apply([], stages.map(function (s, i) {
      return s.abilities.map(function (a) { return el("li", { class: i > idx ? "locked" : "", text: a }); });
    })));

    var nextBox = null;
    if (next) {
      var info = NEXUS.player.levelInfo(st.player.xp);
      nextBox = el("div", { class: "status-box" }, [
        img("icons/experience"),
        el("p", { text: "Next evolution at level " + next.minLevel + ". You are level " + info.level +
          ". Complete missions to earn XP: " + st.companion.name + " grows with your knowledge." })
      ]);
    }

    var body = el("div", {}, [
      el("p", { class: "eyebrow", text: "Your Knowledge Spirit" }),
      el("h2", { text: st.companion.name }),
      el("p", { class: "muted", text: "Born from the Nexus's last spark. It learns as you learn." }),
      row,
      el("h3", { text: "Abilities" }),
      abilities,
      nextBox
    ]);
    ui().openModal({ title: "Companion", icon: "icons/companion", body: body, wide: true });
  }

  /* ---------------- Settings ---------------- */
  function openSettings(context) {
    var el = ui().el;
    function toggle(key, title, desc) {
      var input = el("input", { type: "checkbox", "aria-label": title });
      input.checked = !!settings[key];
      input.addEventListener("change", function () { setSetting(key, input.checked); });
      return el("div", { class: "setting-row" }, [
        el("div", {}, [el("b", { text: title }), el("p", { text: desc })]),
        el("label", { class: "switch" }, [input, el("span")])
      ]);
    }
    var sizeBtns = ["normal", "large"].map(function (v) {
      return el("button", {
        "aria-pressed": settings.textSize === v ? "true" : "false",
        text: v === "normal" ? "Normal" : "Large",
        onclick: function () {
          setSetting("textSize", v);
          sizeBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === this ? "true" : "false"); }, this);
        }
      });
    });

    var rows = [
      el("div", { class: "setting-row" }, [
        el("div", {}, [el("b", { text: "Text size" }), el("p", { text: "Makes all text easier to read." })]),
        el("div", { class: "segmented", role: "group", "aria-label": "Text size" }, sizeBtns)
      ]),
      toggle("reduceMotion", "Reduce motion", "Turns off floating, zooming and sparkle animations."),
      toggle("sound", "Sound effects", "Short sounds for right and wrong answers, rewards and level-ups."),
      toggle("companionTips", "Companion tips", "Your companion offers a tip when you arrive on the map."),
      toggle("demoMode", "Presentation mode", "Unlocks every region and mission for demonstrations. Rewards are still earned only once, and your progress is kept.")
    ];

    if (!NEXUS.storage.isPersistent()) {
      rows.push(el("div", { class: "status-box locked" }, [ui().img("icons/security"),
        el("p", { text: "This browser is blocking storage, so progress will be lost when you close the page." })]));
    }

    if (NEXUS.state.get()) {
      rows.push(el("div", { class: "setting-row" }, [
        el("div", {}, [el("b", { text: "Reset progress" }), el("p", { text: "Deletes your Architect and all progress in this browser." })]),
        el("button", { class: "btn btn-danger btn-small", onclick: confirmReset }, [el("span", { text: "Reset" })])
      ]));
    }
    ui().openModal({ title: "Settings", icon: "icons/settings", body: el("div", {}, rows) });
  }

  function confirmReset() {
    ui().confirm("Delete all progress?",
      "Your Architect, rewards and achievements will be permanently deleted from this browser. This cannot be undone.",
      "Delete progress",
      function () {
        NEXUS.state.reset();
        NEXUS.main.goToMenu();
        ui().toast("Progress deleted", "You can start a new game from the menu.", "icons/settings");
      }, true);
  }

  /* ---------------- Help ---------------- */
  function openHelp() {
    var el = ui().el, img = ui().img;
    function card(icon, title, children) {
      return el("div", { class: "help-card" }, [el("h3", {}, [img(icon), title])].concat(children));
    }
    var body = el("div", { class: "help-grid" }, [
      card("icons/knowledge", "Your mission", [
        el("p", { text: "The Nexus crystal stores everything the world knows, and its records are fading. As the Knowledge Architect, you restore the world by creating, organizing, connecting and protecting information." })
      ]),
      card("icons/world-map", "The world map", [
        el("div", { class: "legend" }, [el("i", { class: "gold" }), "Your current world"]),
        el("div", { class: "legend" }, [el("i"), "Unlocked world"]),
        el("div", { class: "legend" }, [el("i", { class: "green" }), "Restored world"]),
        el("div", { class: "legend" }, [el("i", { class: "grey" }), "Locked: restore the previous world first"]),
        el("p", { text: "Tap a world to see what you will learn there." })
      ]),
      card("icons/database", "What you will learn (Week 13)", [
        el("ul", {}, ["Cloud database architecture: endpoints, planes, regions and zones", "Local servers, cloud VMs and managed databases",
          "Scaling: scale up, read replicas, sharding, serverless, connection pools", "Replication, consistency, majority voting and failover",
          "Recovery: RPO, RTO, point-in-time and cross-region recovery, permissions", "Big data: volume, peaks, partitions, columnar storage, shuffles, migration",
          "Comparing local and cloud: throughput, p95 latency, failure rate, unit cost, TCO"].map(function (t) { return el("li", { text: t }); }))
      ]),
      card("icons/quest", "How a mission works", [
        el("p", { text: "Learn: the concept from the slides, its real term beside its fantasy name. Practise: a scored task or simulation. Check: one question. Your first try counts for the score; every answer is explained. Rewards are earned once. Some missions start as incidents: you respond first, and the theory is one tap away." })
      ]),
      card("icons/companion", "Your companion", [
        el("p", { text: "Tap your Knowledge Spirit on the map for a hint. It evolves at levels 4 and 9 and gains new abilities." })
      ]),
      card("icons/experience", "Rewards", [
        el("p", { text: "XP and items are earned only for completing missions, scaled by first-try accuracy. A hint costs one Knowledge Crystal and caps that part at 75%; Architecture Components from each region open the Nexus Core. All simulated infrastructure and measurements are labelled as simulations." })
      ]),
      card("icons/security", "Saving", [
        el("p", { text: "The game saves automatically in this browser after every action. Use Continue on the main menu to pick up where you left off." })
      ])
    ]);
    ui().openModal({ title: "How to Play", icon: "icons/help", body: body, wide: true });
  }

  /* ---------------- Inventory ---------------- */
  function openInventory() {
    var el = ui().el, img = ui().img, st = NEXUS.state.get();
    var counts = { crystals: st.player.crystals, fragments: st.inventory.fragments, artifacts: st.inventory.artifacts, tokens: st.inventory.tokens, components: st.inventory.components };
    var body = el("div", { class: "inventory" }, Object.keys(NEXUS.items).map(function (k) {
      var it = NEXUS.items[k];
      return el("div", { class: "inv-item" + (counts[k] ? "" : " empty") }, [
        img(it.img, it.name),
        el("div", {}, [el("b", { text: it.name + " × " + (counts[k] || 0) }), el("p", { text: it.purpose })])
      ]);
    }));
    ui().openModal({ title: "Inventory", icon: "icons/inventory", body: body, wide: true });
  }

  /* ---------------- Knowledge Codex ---------------- */
  function openCodex(query) {
    var el = ui().el, st = NEXUS.state.get();
    var learned = st.progress.learned;
    var input = el("input", { type: "search", class: "codex-search", placeholder: "Search concepts, e.g. replica, RPO, shard…", "aria-label": "Search the Codex" });
    if (typeof query === "string") input.value = query;
    var list = el("div", { class: "codex-list" });
    var filterSel = "all";
    function render() {
      var q = input.value.trim().toLowerCase();
      list.innerHTML = "";
      var shown = 0;
      NEXUS.codexEntries.forEach(function (e) {
        var known = learned.indexOf(e.id) !== -1 || NEXUS.settings.get("demoMode");
        if (filterSel === "learned" && !known) return;
        var hay = (e.term + " " + e.fantasy + " " + (known ? e.def + " " + e.example : "")).toLowerCase();
        if (q && hay.indexOf(q) === -1) return;
        shown++;
        var w = NEXUS.content.world(e.world);
        list.appendChild(el("details", { class: "codex-entry" + (known ? "" : " locked") }, [
          el("summary", {}, [el("b", { text: e.term }), el("span", { text: known ? e.fantasy : "Learn in " + w.name })]),
          known ? el("div", { class: "codex-body" }, [
            el("p", { text: e.def }),
            e.example ? el("p", { class: "codex-example", text: "Course example: " + e.example }) : null,
            el("small", { text: "Week 13 · slide" + (e.slides.length > 1 ? "s " : " ") + e.slides.join(", ") + " · " + w.name }),
            lessonButton(e)
          ]) : el("div", { class: "codex-body" }, [el("p", { class: "muted", text: "Complete the Learn step of its mission to reveal this entry." })])
        ]));
      });
      if (!shown) list.appendChild(el("p", { class: "muted", text: "No concepts match your search." }));
    }
    input.addEventListener("input", render);
    var done = Object.keys(st.progress.missions).map(function (id) {
      var x = NEXUS.content.allMissions().filter(function (y) { return y.m.id === id; })[0];
      return x ? el("li", { text: x.m.title + " (" + x.w.name + "): best " + st.progress.missions[id].best + "%" }) : null;
    });
    var body = el("div", {}, [
      el("p", { class: "muted", text: learned.length + " of " + NEXUS.codexEntries.length + " concepts learned. Every entry cites the Week 13 slide it comes from." }),
      el("div", { class: "codex-tools" }, [input, NEXUS.visuals.segmented([{ t: "All", v: "all" }, { t: "Learned", v: "learned" }], "all", function (v) { filterSel = v; render(); }, "Filter")]),
      list,
      el("h3", { text: "Completed challenges" }),
      done.length ? el("ul", { class: "codex-done" }, done) : el("p", { class: "muted", text: "None yet." })
    ]);
    render();
    ui().openModal({ title: "Knowledge Codex", icon: "icons/knowledge", body: body, wide: true });
  }

  /** Re-open the lesson (text, slide table, diagram, explorer) that teaches a Codex entry. */
  function lessonButton(e) {
    var x = NEXUS.content.allMissions().filter(function (y) { return (y.m.codex || []).indexOf(e.id) !== -1; })[0];
    if (!x) return null;
    return ui().el("button", { class: "btn btn-small btn-ghost codex-lesson", onclick: function () {
      ui().openModal({ title: x.m.title, icon: "icons/knowledge", wide: true, body: NEXUS.mission.lessonView(x.w, x.m) });
    } }, [ui().el("span", { text: "Open the lesson and diagrams" })]);
  }

  /* ---------------- Course map (academic traceability) ---------------- */
  var ACTIVITY = { order: "Ordering task", classify: "Classification", decide: "Decision set", numeric: "Calculation", chain: "Incident decision chain", choice: "Decision",
    zones: "Placement simulation + disaster drill", scaling: "Scaling simulation", serverless: "Capacity simulation", pool: "Connection-pool simulation",
    lag: "Replication-lag simulation", quorum: "Partition / voting simulation", gatekeeper: "Access-control simulation", recoveryClock: "RPO/RTO timeline simulation",
    partitions: "Partition-key simulation", scanBuilder: "Query-scan simulation", bench: "Performance-test simulation",
    sandbox: "Architecture sandbox + simulated week", justify: "Reasons + written justification", spill: "Full-year job simulation (memory, shuffle, skew)", festival: "Festival-day capacity simulation", mirrors: "Storm-day replication simulation" };
  function courseRows() {
    return NEXUS.content.allMissions().map(function (x) {
      var m = x.m;
      return {
        concept: m.term || m.title, slides: m.slides.join(", "), region: x.w.id + ". " + x.w.name, outcome: m.outcome,
        activity: m.practice.map(function (p) { return ACTIVITY[p.type] || p.type; }).join(" → "),
        assessment: m.challenge ? (m.final ? "Final integrated assessment: sizing, open design sandbox, written justification, migration" : "Region challenge (scored)") : "Scored practice + knowledge check",
        mission: m.title
      };
    });
  }
  function openCourseMap() {
    var el = ui().el;
    var rows = courseRows().map(function (r) {
      return el("tr", {}, [el("th", { scope: "row", text: r.concept }), el("td", { text: r.slides }), el("td", { text: r.region }), el("td", { text: r.outcome }), el("td", { text: r.activity }), el("td", { text: r.assessment })]);
    });
    var body = el("div", {}, [
      el("p", { class: "muted", text: "How the game implements the Week 13 material: each row links a course concept and its slides to the region, learning outcome, gameplay activity and assessment. Every outcome is also measured by the before/after knowledge scans." }),
      el("ul", { class: "chips" }, NEXUS.outcomes.map(function (o) { return el("li", { text: o.id + ": " + o.t }); })),
      el("div", { class: "v-table" }, [el("div", { class: "v-table-scroll" }, [el("table", {}, [
        el("thead", {}, [el("tr", {}, ["Course concept", "Slides", "Region", "Outcome", "Gameplay activity", "Assessment"].map(function (h) { return el("th", { text: h }); }))]),
        el("tbody", {}, rows)])])])
    ]);
    ui().openModal({ title: "Course map: Week 13", icon: "icons/database", body: body, wide: true });
  }

  NEXUS.panels = { openInventory: openInventory, openCodex: openCodex, openCourseMap: openCourseMap, courseRows: courseRows, openAchievements: openAchievements, openProfile: openProfile, openCompanion: openCompanion, openSettings: openSettings, openHelp: openHelp };
})();
