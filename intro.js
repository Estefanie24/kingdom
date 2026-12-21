/* The Sharded Kingdom – intro.js
 * "Create your Architect" (the player's first record) and the prologue.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var $ = function (s) { return document.querySelector(s); };

  /* ---------------- Create your Architect ---------------- */
  var DEFAULT_COMPANION = "Lumi";

  function showFieldState(input, msgEl, result) {
    var field = input.closest(".field");
    field.classList.toggle("invalid", !result.ok);
    field.classList.toggle("valid", result.ok && !!result.value);
    msgEl.textContent = result.message;
  }

  function flash(cell, text) {
    cell.textContent = text;
    cell.classList.remove("flash"); void cell.offsetWidth; cell.classList.add("flash");
  }

  function initCreate() {
    var nameInput = $("#input-player-name"), compInput = $("#input-companion-name");
    var nameMsg = $("#msg-player-name"), compMsg = $("#msg-companion-name");
    var touched = false;

    nameInput.addEventListener("input", function () {
      var r = NEXUS.player.validateName(nameInput.value, { required: true });
      if (touched || r.ok) showFieldState(nameInput, nameMsg, r);
      flash($("#preview-name"), r.value || "—");
    });
    nameInput.addEventListener("blur", function () {
      touched = true;
      showFieldState(nameInput, nameMsg, NEXUS.player.validateName(nameInput.value, { required: true }));
    });
    compInput.addEventListener("input", function () {
      var r = NEXUS.player.validateName(compInput.value, { required: false });
      showFieldState(compInput, compMsg, r);
      flash($("#preview-companion"), r.value || DEFAULT_COMPANION);
    });

    $("#btn-create-back").addEventListener("click", function () { NEXUS.main.goToMenu(); });

    $("#create-form").addEventListener("submit", function (e) {
      e.preventDefault();
      touched = true;
      var n = NEXUS.player.validateName(nameInput.value, { required: true });
      var c = NEXUS.player.validateName(compInput.value, { required: false });
      showFieldState(nameInput, nameMsg, n);
      showFieldState(compInput, compMsg, c);
      if (!n.ok) { nameInput.focus(); return; }
      if (!c.ok) { compInput.focus(); return; }

      NEXUS.state.startNew(n.value, c.value || DEFAULT_COMPANION);
      NEXUS.rewards.unlock("architect-awakens");
      startPrologue();
    });
  }

  function openCreate() {
    var form = $("#create-form");
    form.reset();
    form.querySelectorAll(".field").forEach(function (f) { f.classList.remove("valid", "invalid"); });
    $("#msg-player-name").textContent = "";
    $("#msg-companion-name").textContent = "";
    $("#preview-name").textContent = "—";
    $("#preview-companion").textContent = DEFAULT_COMPANION;
    NEXUS.ui.showScreen("create");
    setTimeout(function () { $("#input-player-name").focus(); }, 350);
  }

  /* ---------------- Prologue ---------------- */
  var lines = [];
  var lineIndex = 0;
  var typing = null;

  function buildLines() {
    var st = NEXUS.state.get();
    var name = escapeHtml(st.player.name), comp = escapeHtml(st.companion.name);
    return [
      { who: "Archivist Orin", text: "Ah… you have come at last, <b>" + name + "</b>. I am Orin, keeper of the old records." },
      { who: "Archivist Orin", text: "Every region of this kingdom runs on the <b>Living Database</b>, a vast network of servers, copies and data streams around the Nexus crystal. When it began to fail, the kingdom shattered into six <b>shards</b>, each cut off from the others." },
      { who: "Archivist Orin", text: "The network is failing. Apps cannot reach their data, servers are overloaded, copies disagree, stations flood the archives, and one disaster could erase it all." },
      { who: "Archivist Orin", text: "Magic will not fix it. <b>Cloud databases and big data</b> will: endpoints, replicas, shards, recovery plans and honest measurements." },
      { who: "Archivist Orin", text: "You are a <b>Knowledge Architect</b>. In each region you will learn a part of the craft, practise it, and prove it. Every fantasy name I use has a real technical term beside it." },
      { who: "Archivist Orin", text: "<b>" + comp + "</b> was born from the Nexus's last spark and will guide you. First, let us see what you already know.", spirit: true }
    ];
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  function startPrologue() {
    onStoryDone = null;
    $("#story-spirit").src = NEXUS.assets.path("companions/spirit-baby");
    lines = buildLines();
    lineIndex = 0;
    $("#story-spirit").classList.remove("show");
    NEXUS.ui.showScreen("story");
    showLine();
  }

  var onStoryDone = null;

  /** Play any sequence of dialogue lines ({ who, text, img }) on the story screen. */
  function playStory(seq, done) {
    lines = seq; lineIndex = 0; onStoryDone = done;
    $("#story-spirit").classList.remove("show");
    NEXUS.ui.showScreen("story");
    showLine();
  }

  function showLine() {
    var line = lines[lineIndex];
    var textEl = $("#story-text");
    $("#story-portrait").src = NEXUS.assets.path(line.img || "characters/npc-wizard");
    $("#story-portrait").alt = line.who;
    if (line.spiritImg) $("#story-spirit").src = NEXUS.assets.path(line.spiritImg);
    $("#story-name").textContent = line.who;
    $("#story-count").textContent = (lineIndex + 1) + " / " + lines.length;
    $("#btn-story-next").querySelector("span").textContent = lineIndex === lines.length - 1 ? "Begin" : "Next";
    if (line.spirit) $("#story-spirit").classList.add("show");

    clearInterval(typing);
    if (NEXUS.settings.get("reduceMotion")) { textEl.innerHTML = line.text; typing = null; return; }
    // Typewriter effect that keeps the <b> tags intact
    var plainLength = line.text.replace(/<[^>]+>/g, "").length;
    var shown = 0;
    typing = setInterval(function () {
      shown += 2;
      textEl.innerHTML = truncateHtml(line.text, shown);
      if (shown >= plainLength) { clearInterval(typing); typing = null; }
    }, 22);
  }

  function truncateHtml(html, n) {
    var out = "", count = 0, i = 0, open = false;
    while (i < html.length && count < n) {
      if (html[i] === "<") { var end = html.indexOf(">", i); out += html.slice(i, end + 1); open = html[i + 1] !== "/"; i = end + 1; continue; }
      out += html[i]; count++; i++;
    }
    return out + (open ? "</b>" : "");
  }

  function next() {
    if (typing) {   // first tap completes the line
      clearInterval(typing); typing = null;
      $("#story-text").innerHTML = lines[lineIndex].text;
      return;
    }
    if (lineIndex < lines.length - 1) { lineIndex++; showLine(); }
    else finishPrologue();
  }

  function finishPrologue() {
    clearInterval(typing); typing = null;
    if (onStoryDone) { var cb = onStoryDone; onStoryDone = null; cb(); return; }
    NEXUS.state.update(function (s) { s.progress.prologueDone = true; });
    NEXUS.rewards.unlock("first-lesson");
    if (!NEXUS.state.get().progress.assess.pre) NEXUS.assessment.start("pre");
    else NEXUS.main.goToMap();
  }

  function initStory() {
    $("#btn-story-next").addEventListener("click", next);
    $("#btn-story-skip").addEventListener("click", finishPrologue);
    document.addEventListener("keydown", function (e) {
      if (NEXUS.ui.currentScreen() !== "story") return;
      if (e.key === "Enter" || e.key === " ") {
        if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
        e.preventDefault(); next();
      }
    });
  }

  NEXUS.intro = {
    init: function () { initCreate(); initStory(); },
    openCreate: openCreate,
    playStory: playStory,
    epilogue: function (done) {
      var st = NEXUS.state.get(), n = escapeHtml(st.player.name), c = escapeHtml(st.companion.name);
      playStory([
        { who: "Archivist Orin", img: "characters/npc-wizard", text: "Listen, " + n + ". The Nexus is humming again. Every region is answering." },
        { who: "Elder Maren", img: "characters/npc-elder", text: "Our apps reach their <b>endpoints</b> again, and we finally know who keeps each tower: the provider, or us." },
        { who: "King Aldric", img: "characters/npc-king", text: "The festival came and went. <b>Replicas</b> carried the crowds, the <b>pool</b> kept the gates open, and nobody waited at the limit." },
        { who: "Tobin", img: "characters/npc-merchant", text: "My islands agree on every price. When a mirror <b>lags</b>, I know to ask the primary." },
        { who: "Sentinel Vael", img: "characters/npc-guardian", text: "When the next storm comes, we will lose a minute, not a kingdom. <b>RPO and RTO</b> are written on the citadel gate now." },
        { who: "Pip", img: "characters/npc-automaton", text: "Pip counts 4,000 stations and does not overheat! Pip <b>partitions by station ID</b> and reads only the columns Pip needs." },
        { who: "Archivist Orin", img: "characters/npc-wizard", spirit: true, spiritImg: "companions/spirit-legendary", text: "You did not restore this world with magic, but with <b>architecture</b>: measured, tested, explained. " + c + " and I name you <b>Guardian of the Living Database</b>. The Sharded Kingdom works as one again." }
      ], done);
    },
    startPrologue: startPrologue
  };
})();
