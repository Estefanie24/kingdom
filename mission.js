/* The Sharded Kingdom – engine/mission.js
 * Runs one mission: Learn → Practice (one or more parts) → Check → Result.
 * Scoring rewards first-try accuracy; rewards are granted only on the first
 * completion, so replaying or clicking repeatedly never earns more.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var $ = function (s) { return document.querySelector(s); };
  var el = function () { return NEXUS.ui.el.apply(null, arguments); };
  var img = function (id, alt, cls) { return NEXUS.ui.img(id, alt, cls); };

  var run = null;     // the mission in progress
  var active = null;  // the active widget (for tests)

  /* Each failed attempt costs 25% of a part (exploratory sandboxes use a smaller
   * failWeight); using a hint caps the part at 75%. Minimum 25%. */
  function partScore(fails, weight, hinted) {
    var s = Math.max(0.25, 1 - (weight || 0.25) * fails);
    return hinted ? Math.min(s, 0.75) : s;
  }
  function practiceScore(r) {
    var ps = r.m.practice;
    return r.fails.reduce(function (a, f, i) { return a + partScore(f, ps[i] && ps[i].failWeight, r.hintShown[i]); }, 0) / Math.max(1, r.fails.length);
  }

  function scoreOf(r) {
    var practice = practiceScore(r);
    if (!r.m.check) return Math.round(practice * 100);
    return Math.round((0.7 * practice + 0.3 * (r.checkFirstTry ? 1 : 0)) * 100);
  }

  function starsFor(score) { return score >= 90 ? 3 : score >= 70 ? 2 : 1; }

  /* ---------- Layout ---------- */
  function setHeader() {
    var m = run.m, w = run.w;
    $("#mission-eyebrow").textContent = w.name + " · " + (m.challenge ? "Region challenge" : "Mission " + (run.index + 1));
    $("#mission-title").textContent = m.title;
    var steps = m.challenge ? ["Briefing", "Challenge", "Result"] : ["Learn", "Practice", "Check", "Result"];
    var map = { learn: 0, practice: 1, check: 2, result: m.challenge ? 2 : 3 };
    $("#mission-steps").innerHTML = "";
    steps.forEach(function (s, i) {
      $("#mission-steps").appendChild(el("li", { class: i < map[run.step] ? "done" : i === map[run.step] ? "current" : "", text: s }));
    });
    var bg = m.bg || w.scene;
    $("#mission-bg").style.backgroundImage = "url('" + NEXUS.assets.path(bg) + "')";
    updateHintButton();
  }

  function body() { var b = $("#mission-body"); b.innerHTML = ""; b.scrollTop = 0; return b; }

  function spiritStage() {
    return NEXUS.companion.stageIndexFor(NEXUS.player.levelInfo(NEXUS.state.get().player.xp).level);
  }

  function spiritImg() {
    var lvl = NEXUS.player.levelInfo(NEXUS.state.get().player.xp).level;
    return NEXUS.companion.stageFor(lvl).img;
  }

  function feedback(kind, html) {
    var f = $("#mission-feedback");
    f.hidden = false;
    f.className = "m-feedback " + kind;
    f.innerHTML = "";
    var st = NEXUS.state.get();
    var who = { ok: "Well reasoned!", bad: "Not yet…", info: "Look closely…" }[kind];
    f.appendChild(img(spiritImg(), ""));
    var extra = null;
    // Advanced and Legendary spirits link the concepts to review after a mistake
    if (kind === "bad" && spiritStage() >= 1 && run && run.m.codex && run.m.codex.length) {
      extra = el("div", { class: "m-review" }, [el("small", { text: "Review in the Codex: " })].concat(run.m.codex.map(function (id) {
        var e = NEXUS.codex.entry(id);
        return el("button", { class: "w-chip", text: "📖 " + e.term, onclick: function () { NEXUS.panels.openCodex(e.term); } });
      })));
    }
    f.appendChild(el("div", {}, [el("b", { text: st.companion.name + ": " + who }), el("div", { html: html }), extra]));
    NEXUS.audio.play(kind);
    f.classList.remove("pop"); void f.offsetWidth; f.classList.add("pop");
  }
  function clearFeedback() { var f = $("#mission-feedback"); f.hidden = true; f.innerHTML = ""; }

  /* ---------- Lesson view (also used by the Codex) ---------- */
  function lessonView(w, m) {
    return el("div", { class: "m-learn" }, [
      el("div", { class: "m-learn-text" }, [
        el("p", { class: "eyebrow", text: w.name + " · Week 13 " + slideLabel(m.slides) }),
        m.term ? el("div", { class: "m-terms" }, [el("span", { class: "m-fantasy", text: m.fantasy }), el("span", { class: "m-eq", text: "=" }), el("span", { class: "m-term", text: m.term })]) : null,
        el("div", { class: "m-lesson", html: m.learn })
      ]),
      el("div", { class: "m-learn-visual" }, (m.visuals || []).map(buildVisual))
    ]);
  }

  /* ---------- Learn ---------- */
  function renderLearn() {
    run.step = "learn"; setHeader(); clearFeedback();
    var m = run.m, b = body();
    if (m.codex) NEXUS.codex.learn(m.codex);
    if (m.incident) { renderIncident(m, b); return; }
    var left = el("div", { class: "m-learn-text" }, [
      el("p", { class: "eyebrow", text: "Week 13 · " + slideLabel(m.slides) }),
      m.term ? el("div", { class: "m-terms" }, [
        el("span", { class: "m-fantasy", text: m.fantasy }), el("span", { class: "m-eq", text: "=" }), el("span", { class: "m-term", text: m.term })
      ]) : null,
      el("div", { class: "m-lesson", html: m.learn }),
      m.npcLine ? el("div", { class: "m-npc" }, [img(run.w.npc.img, run.w.npc.name), el("p", {}, [el("b", { text: run.w.npc.name + ": " }), el("span", { html: m.npcLine })])]) : null
    ]);
    var right = el("div", { class: "m-learn-visual" }, (m.visuals || []).map(buildVisual));
    b.appendChild(el("div", { class: "m-learn" }, [left, right]));
    b.appendChild(el("div", { class: "m-nav" }, [
      el("button", { class: "btn btn-primary", id: "btn-to-practice", onclick: function () { startPractice(); } },
        [el("span", { text: m.challenge ? "Begin the challenge" : "Practise it" })])
    ]));
  }

  /* Incident missions vary the rhythm: the player is dropped straight into a
   * problem; the theory stays one tap away instead of coming first. */
  function renderIncident(m, b) {
    b.appendChild(el("div", { class: "m-incident" }, [
      el("div", { class: "m-alarm" }, [img("characters/enemy-corrupted", ""), el("div", {}, [
        el("p", { class: "eyebrow", text: "Incident · Week 13 " + slideLabel(m.slides) }),
        el("h3", { html: m.incident }),
        m.term ? el("div", { class: "m-terms" }, [el("span", { class: "m-fantasy", text: m.fantasy }), el("span", { class: "m-eq", text: "=" }), el("span", { class: "m-term", text: m.term })]) : null
      ])]),
      el("details", { class: "m-theory" }, [el("summary", { text: "Need the theory first? Open the briefing (" + slideLabel(m.slides) + ")" }),
        el("div", { class: "m-lesson", html: m.learn }), el("div", { class: "m-learn-visual" }, (m.visuals || []).map(buildVisual))])
    ]));
    b.appendChild(el("div", { class: "m-nav" }, [
      el("button", { class: "btn btn-primary", id: "btn-to-practice", onclick: function () { startPractice(); } }, [el("span", { text: "Respond now" })])
    ]));
  }

  function slideLabel(slides) {
    if (!slides || !slides.length) return "";
    return (slides.length > 1 ? "slides " : "slide ") + slides.join(", ");
  }

  function buildVisual(v) {
    var V = NEXUS.visuals;
    if (v.type === "table") return V.slideTable(v);
    if (v.type === "flow") return V.flow(v);
    if (v.type === "art") return V.art(v);
    if (v.type === "explorer") return V.explorers[v.name]();
    return el("div");
  }

  /* ---------- Practice ---------- */
  function startPractice() {
    run.step = "practice"; run.part = 0; run.practiceStart = Date.now();
    run.fails = run.m.practice.map(function () { return 0; });
    renderPart();
  }

  function renderPart() {
    setHeader(); clearFeedback();
    var m = run.m, p = m.practice[run.part], b = body();
    b.appendChild(el("div", { class: "m-goal" }, [
      el("span", { class: "m-part", text: m.practice.length > 1 ? "Part " + (run.part + 1) + " of " + m.practice.length : (m.challenge ? "Challenge" : "Practice") }),
      el("p", { html: p.goal })
    ]));
    var box = el("div", { class: "m-widget panel-soft" });
    b.appendChild(box);
    var next = el("button", { class: "btn btn-primary", id: "btn-part-next", hidden: true, onclick: afterPart },
      [el("span", { text: run.part < m.practice.length - 1 ? "Next part" : (m.check ? "Knowledge check" : "See results") })]);
    b.appendChild(el("div", { class: "m-nav" }, [next]));

    var api = {
      memo: run.memo,
      fail: function (html) { run.fails[run.part]++; feedback("bad", html); },
      info: function (html) { feedback("info", html); },
      done: function (html) { feedback("ok", html); next.hidden = false; next.focus({ preventScroll: true }); }
    };
    var factory = NEXUS.widgets[p.type] || NEXUS.sims[p.type];
    active = factory(box, p, api);
  }

  function afterPart() {
    if (run.part < run.m.practice.length - 1) { run.part++; renderPart(); return; }
    if (run.m.check) renderCheck(); else finish();
  }

  /* ---------- Check ---------- */
  function renderCheck() {
    run.step = "check"; setHeader(); clearFeedback();
    run.checkFails = 0;
    var b = body();
    b.appendChild(el("div", { class: "m-goal" }, [el("span", { class: "m-part", text: "Knowledge check" }),
      el("p", { text: "One question. Your first answer counts for the score; you will see why either way." })]));
    var box = el("div", { class: "m-widget panel-soft" });
    b.appendChild(box);
    var next = el("button", { class: "btn btn-primary", id: "btn-check-next", hidden: true, onclick: finish }, [el("span", { text: "See results" })]);
    b.appendChild(el("div", { class: "m-nav" }, [next]));
    active = NEXUS.widgets.choice(box, run.m.check, {
      fail: function (html) { run.checkFails++; feedback("bad", html + "<br><small>Pick again to see the correct reasoning.</small>"); },
      info: function (html) { feedback("info", html); },
      done: function (html) { run.checkFirstTry = run.checkFails === 0; feedback("ok", html); next.hidden = false; next.focus({ preventScroll: true }); }
    });
  }

  /* ---------- Result & rewards ---------- */
  function finish() {
    run.step = "result"; setHeader(); clearFeedback();
    var m = run.m, w = run.w, st = NEXUS.state.get();
    var score = scoreOf(run), stars = starsFor(score);
    var prev = st.progress.missions[m.id];
    var first = !prev;
    var rewards = {};

    NEXUS.state.update(function (s) {
      var rec = s.progress.missions[m.id] || { attempts: 0 };
      rec.attempts++;
      rec.best = Math.max(rec.best || 0, score);
      rec.stars = starsFor(rec.best);
      if (rec.first === undefined) rec.first = score;
      rec.at = Date.now();
      s.progress.missions[m.id] = rec;
    });

    NEXUS.audio.play(first ? "reward" : "info");
    if (first) {
      var base = m.final ? 300 : m.challenge ? 150 : 80;
      rewards.xp = Math.round(base * score / 100);
      if (!m.challenge) rewards.item = w.item;
      if (m.check && run.checkFirstTry) rewards.crystals = 1;
      if (m.challenge && w.component) rewards.component = 1;
      NEXUS.state.update(function (s) {
        if (rewards.item) s.inventory[rewards.item] = (s.inventory[rewards.item] || 0) + 1;
        if (rewards.component) s.inventory.components = (s.inventory.components || 0) + 1;
        if (m.challenge && s.progress.completedWorlds.indexOf(w.id) === -1) {
          s.progress.completedWorlds.push(w.id);
          var nextW = w.id + 1;
          if (nextW <= 6 && s.progress.unlockedWorlds.indexOf(nextW) === -1) s.progress.unlockedWorlds.push(nextW);
          if (nextW <= 6) s.progress.currentWorld = nextW;
        }
      });
      NEXUS.rewards.grant({ xp: rewards.xp, crystals: rewards.crystals || 0 });
      if (score >= 100) NEXUS.rewards.unlock("flawless");
      if (m.challenge) NEXUS.rewards.unlock("region-" + w.id);
    }

    var b = body();
    var itemInfo = NEXUS.items[w.item];
    var rewardList = first ? [
      rewards.xp ? rewardChip("icons/experience", "+" + rewards.xp + " XP") : null,
      rewards.item ? rewardChip(itemInfo.img, "+1 " + itemInfo.name) : null,
      rewards.crystals ? rewardChip("rewards/crystal-01", "+1 Knowledge Crystal") : null,
      rewards.component ? rewardChip("objects/w5-processor", "+1 Architecture Component") : null
    ] : [el("p", { class: "muted", text: "Practice run: rewards are earned on the first completion only. Your best score is kept." })];

    var practicePct = Math.round(practiceScore(run) * 100);
    var hintsUsed = Object.keys(run.hintShown).length;
    NEXUS.state.update(function (s) {
      s.progress.log = s.progress.log || [];
      s.progress.log.push({ kind: m.challenge ? (m.final ? "final" : "challenge") : "mission", id: m.id, world: w.id, outcome: m.outcome,
        at: Date.now(), seconds: Math.round((Date.now() - run.started) / 1000), fails: run.fails.slice(), hints: hintsUsed,
        checkFirstTry: m.check ? !!run.checkFirstTry : null, score: score, replay: !first });
    });
    b.appendChild(el("div", { class: "m-result" }, [
      el("div", { class: "m-stars", "aria-label": stars + " of 3 stars" }, [1, 2, 3].map(function (i) { return el("span", { class: i <= stars ? "on" : "", text: "★" }); })),
      el("h2", { text: m.challenge ? (first ? w.name + " restored!" : "Challenge complete") : "Mission complete" }),
      el("p", { class: "m-score", html: "Score <b>" + score + "%</b>" + (prev ? " · best " + Math.max(prev.best, score) + "%" : "") }),
      el("ul", { class: "m-breakdown" }, [
        el("li", { text: "Practice accuracy (first tries): " + practicePct + "%" + (hintsUsed ? " · hints used: " + hintsUsed : "") }),
        m.check ? el("li", { text: "Knowledge check: " + (run.checkFirstTry ? "correct on first try ✓" : "needed a second try") }) : null
      ]),
      el("div", { class: "m-rewards" }, rewardList),
      m.outro ? el("div", { class: "m-npc" }, [img(w.npc.img, w.npc.name), el("p", {}, [el("b", { text: w.npc.name + ": " }), el("span", { html: m.outro })])]) : null
    ]));

    var nav = el("div", { class: "m-nav" });
    nav.appendChild(el("button", { class: "btn btn-ghost", id: "btn-result-back", onclick: function () { NEXUS.worldScreen.open(w.id); } }, [el("span", { text: "Back to region" })]));
    var nextM = w.missions[run.index + 1];
    if (!m.challenge && nextM) nav.appendChild(el("button", { class: "btn btn-primary", id: "btn-result-next", onclick: function () { start(w.id, run.index + 1); } }, [el("span", { text: "Next mission" })]));
    else if (!m.challenge && !nextM) nav.appendChild(el("button", { class: "btn btn-primary", id: "btn-result-next", onclick: function () { start(w.id, "challenge"); } }, [el("span", { text: "Region challenge" })]));
    else if (m.final && first) nav.appendChild(el("button", { class: "btn btn-primary", id: "btn-result-next", onclick: function () { NEXUS.assessment.start("post"); } }, [el("span", { text: "Final knowledge scan" })]));
    else if (m.challenge && w.id < 6) nav.appendChild(el("button", { class: "btn btn-primary", id: "btn-result-next", onclick: function () { NEXUS.main.goToMap(); } }, [el("span", { text: "Return to the map" })]));
    b.appendChild(nav);
  }

  function rewardChip(icon, text) { return el("span", { class: "m-reward" }, [img(icon), el("b", { text: text })]); }

  /* ---------- Hints (cost a Knowledge Crystal) ---------- */
  function updateHintButton() {
    var btn = $("#btn-hint"); if (!btn || !run) return;
    var st = NEXUS.state.get();
    var available = run.step === "practice" && !!currentHint();
    btn.hidden = !available;
    $("#hint-cost").textContent = run.hintShown[run.part] ? "shown" : (spiritStage() >= 2 && !run.freeHint) ? "free · part max 75%" : st.player.crystals > 0 ? "1 crystal · part max 75%" : "no crystals";
  }
  function currentHint() { var p = run.m.practice[run.part]; return p && (p.hint || run.m.hint); }
  function hint() {
    if (!run || run.step !== "practice") return;
    var h = currentHint(), st = NEXUS.state.get();
    if (run.hintShown[run.part]) { feedback("info", h); return; }
    if (spiritStage() >= 2 && !run.freeHint) {
      run.freeHint = true; run.hintShown[run.part] = true;
      feedback("info", h + "<br><small>Legendary insight: this hint cost no crystal. The part still counts for at most 75%.</small>");
      updateHintButton();
      return;
    }
    if (st.player.crystals <= 0) { feedback("info", "I need a Knowledge Crystal to focus. Earn crystals by answering knowledge checks correctly on the first try."); return; }
    NEXUS.state.update(function (s) { s.player.crystals--; });
    run.hintShown[run.part] = true;
    feedback("info", h + "<br><small>Hint used: this part now counts for at most 75%.</small>");
    updateHintButton();
  }

  /* ---------- Public ---------- */
  function start(worldId, which) {
    var w = NEXUS.content.world(worldId);
    var m = which === "challenge" ? w.challenge : w.missions[which];
    run = { w: w, m: m, index: which === "challenge" ? -1 : which, step: "learn", fails: [], checkFirstTry: false, hintShown: {}, memo: {}, started: Date.now() };
    NEXUS.ui.showScreen("mission");
    renderLearn();
  }

  function leave() {
    if (!run) return;
    if (run.step === "result" || run.step === "learn") { NEXUS.worldScreen.open(run.w.id); return; }
    NEXUS.ui.confirm("Leave this mission?", "Your progress in this attempt will be lost. Completed missions keep their best score.", "Leave", function () { NEXUS.worldScreen.open(run.w.id); });
  }

  NEXUS.mission = {
    start: start,
    leave: leave,
    hint: hint,
    scoreOf: scoreOf,
    lessonView: lessonView,
    partScore: partScore,
    current: function () { return { run: run, widget: active }; }
  };
})();
