/* The Sharded Kingdom – assessment.js
 * Knowledge scans before and after the adventure (one item per learning
 * outcome, parallel but different items), and the learning progress report.
 * Scans give no feedback until the end, so the "before" score is a fair baseline.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var $ = function (s) { return document.querySelector(s); };
  var el = function () { return NEXUS.ui.el.apply(null, arguments); };

  var ITEMS = {
    pre: [
      { o: "O1", q: "How does an app reach a database engine running on a cloud server?", a: ["Through a network address called an endpoint", "By reading the provider's disks directly", "Through the management console", "By downloading a copy of the database"], c: 0, why: "Slide 2: the app connects through an endpoint." },
      { o: "O2", q: "With a managed database service, who decides who can read or change the data?", a: ["The provider", "The team", "Campus staff", "Nobody: it is automatic"], c: 1, why: "Slide 4: the team sets permissions in every setup." },
      { o: "O3", q: "One server is overwhelmed by many concurrent reads and is already the largest size. What suits this best?", a: ["Scale up", "Read replicas", "Delete old data", "Reduce the number of users"], c: 1, why: "Slide 10: read replicas suit many concurrent reads." },
      { o: "O4", q: "A user saves a change and immediately sees the old value. The most likely cause?", a: ["The write failed", "Replication lag on a read replica", "The disk is full", "A permissions error"], c: 1, why: "Slide 13." },
      { o: "O5", q: "A failure at 14:00 leaves a recovery point of 13:55. Is an RPO of 2 minutes met?", a: ["Yes", "No: 5 minutes of data are lost", "Only if service resumes within 2 minutes", "RPO does not apply to failures"], c: 1, why: "Slide 19." },
      { o: "O6", q: "2,000 stations each send one record per minute. How many records per day?", a: ["120,000", "2.88 million", "33.3", "172.8 million"], c: 1, why: "2,000 × 1,440 = 2.88 million (slide 21)." },
      { o: "O7", q: "Every station uses today's date as the partition key. What happens?", a: ["Writes spread evenly", "Writes target one key all day: a hot partition", "Reads become faster", "Nothing changes"], c: 1, why: "Slide 24." },
      { o: "O8", q: "Node 1: 10 reports, average 2. Node 2: 90 reports, average 6. The overall average?", a: ["4", "5.6", "8", "6"], c: 1, why: "(20 + 540) ÷ 100 = 5.6 (slide 27)." },
      { o: "O9", q: "Targets: p95 ≤ 300 ms, failures < 1%. Local: 420 ms, 0.2%. Cloud: 260 ms, 0.5%. Which meets both?", a: ["Local", "Cloud", "Both", "Neither"], c: 1, why: "Slide 39." },
      { o: "O10", q: "Which architecture should you evaluate for reports across many years of data?", a: ["A single connection pool", "A cloud warehouse or local analytics cluster", "Read replicas only", "A standby server"], c: 1, why: "Slide 40." },
      { o: "O1", q: "Which of these is a control-plane action?", a: ["An app saving an order", "Scheduling nightly backups in the console", "A report reading sales through the endpoint", "A dashboard query"], c: 1, why: "Slide 6." },
      { o: "O2", q: "Who repairs failed hardware behind a rented cloud virtual machine?", a: ["The team", "Campus staff", "The provider", "Nobody"], c: 2, why: "Slide 4." },
      { o: "O3", q: "A serverless database scales up during a burst, yet requests still queue while demand stays high. Most likely?", a: ["The maximum capacity was reached", "The minimum is too high", "Storage is full", "The replica is lagging"], c: 0, why: "Slide 11: requests can queue at the upper limit." },
      { o: "O4", q: "With synchronous replication, the link to the required replica fails. What can happen to writes?", a: ["They are confirmed and copied later", "They can stop", "They go to the replica", "Nothing changes"], c: 1, why: "Slide 14." },
      { o: "O5", q: "Failure at 09:00; latest recovery point 08:58; service back at 09:40. Targets: RPO 5 min, RTO 30 min. Which are met?", a: ["Both", "RPO only", "RTO only", "Neither"], c: 1, why: "Loss 2 min ≤ 5 (met); downtime 40 min > 30 (not met)." },
      { o: "O6", q: "500 stations each send one 1,000-byte record per minute. Raw data per day (decimal)?", a: ["0.72 GB", "7.2 GB", "0.5 GB", "72 GB"], c: 0, why: "500 × 1,440 × 1,000 B = 720,000,000 B = 0.72 GB." },
      { o: "O7", q: "Splitting a table by date on one machine so a one-day query can skip other dates is called…", a: ["Sharding", "Replication", "Partitioning", "Failover"], c: 2, why: "Slide 23." },
      { o: "O8", q: "Node A: 30 reports, average 4. Node B: 70 reports, average 2. Overall average?", a: ["3", "2.6", "6", "2"], c: 1, why: "(120 + 140) ÷ 100 = 2.6." },
      { o: "O9", q: "300 of 60,000 requests failed. Failure rate?", a: ["0.05%", "0.5%", "5%", "3%"], c: 1, why: "300 ÷ 60,000 = 0.5%." },
      { o: "O10", q: "A university runs the same analysis every night on campus data. Which architecture should be evaluated first?", a: ["Distributed database sharded by key", "Local server or campus cluster", "Managed cloud database with scaling", "Cross-region replicas"], c: 1, why: "Slide 40: steady campus analysis." }
    ],
    post: [
      { o: "O1", q: "The console shows the database as Available, but the app cannot load data. What must you test?", a: ["The control plane", "The data plane: a query from the app through the endpoint", "The backup schedule", "Nothing: Available means it works"], c: 1, why: "Slide 6." },
      { o: "O2", q: "A team runs a database engine on a rented cloud VM. Who schedules engine updates?", a: ["The provider", "Campus staff", "The team", "The platform's update settings"], c: 2, why: "Slide 4." },
      { o: "O3", q: "Heavy writes spread across thousands of keys overload a primary that cannot grow further. What fits?", a: ["Read replicas", "Sharding", "A bigger minimum serverless capacity only", "Partition pruning"], c: 1, why: "Slide 10: sharding suits writes spread across keys." },
      { o: "O4", q: "In a three-replica voting group, replica C is cut off from A and B. Can C commit a write on its own?", a: ["Yes", "No: it cannot reach a majority", "Only reads", "Yes, if it is the oldest replica"], c: 1, why: "Slide 15." },
      { o: "O5", q: "An analyst accidentally deletes records. Which protection restores the data?", a: ["Promoting the standby", "Point-in-time recovery from backups and logs", "Adding read replicas", "Scaling up"], c: 1, why: "Slide 18: the deletion spreads to a standby." },
      { o: "O6", q: "1,000 stations each send one record per minute. What is the average write rate?", a: ["≈ 16.7 writes/s", "1,000 writes/s", "1,440 writes/s", "≈ 33.3 writes/s"], c: 0, why: "1,440,000 ÷ 86,400 ≈ 16.7." },
      { o: "O7", q: "All writes hit one key. You double the table's total capacity. What happens?", a: ["Throttling disappears", "It may do little: the hot partition remains", "Reads get slower", "Writes are spread automatically"], c: 1, why: "Slide 25." },
      { o: "O8", q: "Grouping by station moves too much data between workers. What reduces network traffic?", a: ["Averaging the averages", "Calculating local totals first", "Adding storage", "A larger pool"], c: 1, why: "Slide 28." },
      { o: "O9", q: "How is unit cost calculated?", a: ["Total cost ÷ all requests", "Total cost ÷ successful requests", "Failed ÷ all requests", "Cost per hour"], c: 1, why: "Slide 38." },
      { o: "O10", q: "Online traffic varies wildly from day to day. Which architecture should you evaluate first?", a: ["Local server", "Managed cloud database with scaling", "Cloud warehouse", "Single standby"], c: 1, why: "Slide 40." },
      { o: "O1", q: "The engine needs 4 ms; the network round trip is 90 ms. About how long does the app wait?", a: ["4 ms", "90 ms", "94 ms", "184 ms"], c: 2, why: "Engine time + round trip = 94 ms (slide 2)." },
      { o: "O2", q: "In a managed database, who decides how long backups are kept?", a: ["The provider", "The team", "Campus staff", "The platform's update settings"], c: 1, why: "Slide 5." },
      { o: "O3", q: "After adding a connection pool, requests still wait whenever a monthly report runs. Why?", a: ["The report's long transaction holds pooled connections", "The pool opens too many connections", "Replication lag", "A full disk"], c: 0, why: "Slide 12." },
      { o: "O4", q: "Users in a distant region read slowly from the primary. What shortens their reads?", a: ["Synchronous replication", "A read replica near them", "Scaling up the primary", "Partition pruning"], c: 1, why: "Slide 17." },
      { o: "O5", q: "A whole region goes offline. Which protection restores the service, and what remains to do?", a: ["Standby; nothing", "Cross-region recovery; check data gaps and redirect apps", "Point-in-time recovery; replay logs", "Read replicas; reconnect"], c: 1, why: "Slide 18." },
      { o: "O6", q: "3,000 stations each send one record per minute. Average write rate, and the peak if all report in the same second?", a: ["50 /s average; 3,000 /s peak", "3,000 /s average; 50 /s peak", "34.7 /s average; 3,000 /s peak", "50 /s average; 50 /s peak"], c: 0, why: "3,000 × 1,440 ÷ 86,400 = 50; the peak is 3,000 (60× the average)." },
      { o: "O7", q: "Writes cluster on 3 of 50 keys and get throttled despite on-demand capacity. What should you check first?", a: ["The backup schedule", "Whether requests cluster around a few keys, then service quotas", "The engine version", "The console status"], c: 1, why: "Slide 25." },
      { o: "O8", q: "A report scans 200 GB per run, 30 runs a month. Columnar storage and pruning cut it to 10 GB per run. Monthly reduction?", a: ["50%", "90%", "95%", "99%"], c: 2, why: "6,000 GB → 300 GB = 95% (slide 37 method)." },
      { o: "O9", q: "Targets: p95 ≤ 300 ms and failures < 1%. X: 250 ms, 1.2%. Y: 280 ms, 0.6%. Which meets both?", a: ["X", "Y", "Both", "Neither"], c: 1, why: "X fails the failure-rate target." },
      { o: "O10", q: "Ten years of history will move to a cloud warehouse for trend reports. What must you verify?", a: ["Connection limits", "Transfer time, scan costs and compute needs", "Read-after-write routing", "Standby promotion"], c: 1, why: "Slide 40." }
    ]
  };

  var run = null;

  function start(kind) {
    run = { kind: kind, i: 0, answers: [], started: Date.now() };
    NEXUS.ui.showScreen("assess");
    $("#btn-assess-skip").hidden = kind !== "pre";
    $("#assess-title").textContent = kind === "pre" ? "Knowledge scan: before the journey" : "Knowledge scan: after the journey";
    $("#assess-sub").textContent = kind === "pre"
      ? "Twenty quick questions, two per learning outcome, to measure what you already know. There is no penalty and no feedback until the end; just answer honestly. It sets the baseline for your learning report."
      : "Twenty new questions on the same ten learning outcomes, several with numbers you have not seen. Compare them with your first scan in the learning report.";
    renderQ();
  }

  function renderQ() {
    var items = ITEMS[run.kind], it = items[run.i];
    var box = $("#assess-body");
    box.innerHTML = "";
    box.appendChild(el("p", { class: "eyebrow", text: "Question " + (run.i + 1) + " of " + items.length + " · " + outcomeText(it.o) }));
    box.appendChild(el("h3", { class: "assess-q", text: it.q }));
    var list = el("div", { class: "w-options" });
    NEXUS.widgets.seededOrder(it.a.length, it.q).forEach(function (j) {
      list.appendChild(el("button", { class: "w-option", "data-i": j, text: it.a[j], onclick: function () { answer(j); } }));
    });
    box.appendChild(list);
    $("#assess-progress").style.width = Math.round(run.i / items.length * 100) + "%";
  }

  function outcomeText(o) { var x = NEXUS.outcomes.filter(function (z) { return z.id === o; })[0]; return x ? x.t : o; }

  function answer(j) {
    var items = ITEMS[run.kind];
    run.answers.push(j);
    run.i++;
    if (run.i < items.length) renderQ(); else finish();
  }

  function finish() {
    var items = ITEMS[run.kind];
    var correct = items.map(function (it, i) { return run.answers[i] === it.c; });
    var score = Math.round(correct.filter(Boolean).length / items.length * 100);
    var byOutcome = {};   // outcome -> fraction correct (two items each)
    NEXUS.outcomes.forEach(function (o) {
      var idx = items.map(function (it, i) { return it.o === o.id ? i : -1; }).filter(function (i) { return i >= 0; });
      byOutcome[o.id] = idx.filter(function (i) { return correct[i]; }).length / idx.length;
    });
    var kind = run.kind;
    var first = !NEXUS.state.get().progress.assess[kind];
    NEXUS.state.update(function (s) { s.progress.assess[kind] = { score: score, byOutcome: byOutcome, answers: run.answers.slice(), at: Date.now(), seconds: Math.round((Date.now() - run.started) / 1000) }; });
    if (first) {
      NEXUS.rewards.grant({ xp: kind === "pre" ? 20 : 60 });
      if (kind === "pre") NEXUS.rewards.unlock("baseline");
      if (kind === "post") {
        var pre = NEXUS.state.get().progress.assess.pre;
        if (pre && score > pre.score) NEXUS.rewards.unlock("growth");
      }
    }

    $("#assess-progress").style.width = "100%";
    $("#btn-assess-skip").hidden = true;
    var box = $("#assess-body");
    box.innerHTML = "";
    box.appendChild(el("h3", { text: "Your score: " + score + "%" }));
    box.appendChild(el("p", { class: "muted", text: kind === "pre" ? "This is your baseline. Each region teaches the outcomes below; your learning report will show your progress." : "See the learning report for a full comparison." }));
    box.appendChild(el("div", { class: "assess-review" }, items.map(function (it, i) {
      return el("div", { class: "achievement" + (correct[i] ? "" : " locked") }, [
        el("b", { text: (correct[i] ? "✓ " : "✗ ") + it.q }),
        el("span", { text: "Answer: " + it.a[it.c] + " (" + it.why + ")" })
      ]);
    })));
    var nav = el("div", { class: "m-nav" });
    if (kind === "pre") nav.appendChild(el("button", { class: "btn btn-primary", id: "btn-assess-done", onclick: function () { NEXUS.main.goToMap(); } }, [el("span", { text: "Begin the journey" })]));
    else nav.appendChild(el("button", { class: "btn btn-primary", id: "btn-assess-done", onclick: function () {
      NEXUS.intro.epilogue(function () { NEXUS.main.goToMap(); setTimeout(openReport, 400); });
    } }, [el("span", { text: "Epilogue and learning report" })]));
    box.appendChild(nav);
  }

  /* ---------- Learning progress report ---------- */
  function missionsFor(outcome) {
    return NEXUS.content.allMissions().filter(function (x) { return x.m.outcome === outcome; });
  }

  function openReport() {
    var st = NEXUS.state.get();
    var a = st.progress.assess;
    var rows = NEXUS.outcomes.map(function (o) {
      var ms = missionsFor(o.id);
      var done = ms.filter(function (x) { return st.progress.missions[x.m.id]; });
      var avg = done.length ? Math.round(done.reduce(function (s, x) { return s + st.progress.missions[x.m.id].first; }, 0) / done.length) : null;
      function mark(k) {
        if (!a[k]) return k === "pre" && a.preSkipped ? "skipped" : "–";
        var f = a[k].byOutcome[o.id];
        return f === true ? "✓" : f === false ? "✗" : Math.round(f * 2) + "/2";
      }
      return el("tr", {}, [
        el("th", { scope: "row", text: o.id + " · " + o.t }),
        el("td", { text: mark("pre") }),
        el("td", { text: avg === null ? "–" : avg + "% (" + done.length + "/" + ms.length + ")" }),
        el("td", { text: mark("post") })
      ]);
    });
    var missionsDone = Object.keys(st.progress.missions).length;
    var total = NEXUS.content.allMissions().length;
    var final = st.progress.missions.w6c;
    var body = el("div", {}, [
      el("p", { class: "muted", text: "How your understanding has developed, measured per learning outcome. Practice scores use your first attempt at each mission (first-try accuracy), so repeating a mission does not inflate them." }),
      el("div", { class: "stats-grid" }, [
        statCard("Knowledge scan before", a.pre ? a.pre.score + "%" : a.preSkipped ? "skipped" : "not taken"),
        statCard("Knowledge scan after", a.post ? a.post.score + "%" : "not taken"),
        statCard("Missions & challenges", missionsDone + " / " + total),
        statCard("Final integrated mission", final ? final.first + "% (first try)" : "not yet")
      ]),
      el("div", { class: "v-table" }, [el("div", { class: "v-table-scroll" }, [el("table", {}, [
        el("thead", {}, [el("tr", {}, [el("th", { text: "Learning outcome" }), el("th", { text: "Before" }), el("th", { text: "Practice (first try)" }), el("th", { text: "After" })])]),
        el("tbody", {}, rows)
      ])])]),
      !a.pre && missionsDone === 0 ? el("button", { class: "btn btn-small", onclick: function () { NEXUS.ui.closeAllModals(); start("pre"); } }, [el("span", { text: "Take the first knowledge scan" })]) : null,
      final && !a.post ? el("button", { class: "btn btn-small btn-primary", onclick: function () { NEXUS.ui.closeAllModals(); start("post"); } }, [el("span", { text: "Take the final knowledge scan" })]) : null,
      weakSpots(st),
      st.progress.justification ? el("div", { class: "report-justify" }, [
        el("h3", { text: "Design explanation (final mission)" }),
        el("p", { class: "muted", text: designLine(st.progress.justification) }),
        el("blockquote", { text: st.progress.justification.text })
      ]) : null
    ]);
    NEXUS.ui.openModal({ title: "Learning report", icon: "icons/knowledge", body: body, wide: true,
      actions: [{ label: "Export playtest data (CSV)", onClick: function () { exportCsv(); return false; } },
        { label: "Print / save as PDF", onClick: function () { window.print(); return false; } }, { label: "Close", primary: true }] });
  }

  function designLine(j) {
    if (!j.design) return "";
    var d = j.design, r = j.result || {};
    return (d.platform === "sharded" ? d.shards + " shards by " + (d.key === "station" ? "station ID" : "date") : d.platform) + " · " + d.replicas + " replicas · " +
      (d.pool ? "pool" : "no pool") + " · " + [d.standby ? "standby" : "", d.backups === "pitr" ? "PITR" : "nightly", d.crossRegion ? "cross-region" : ""].filter(Boolean).join(" + ") +
      " · " + d.analytics + (r.cost ? " · p95 " + r.p95 + " ms, RPO " + r.rpo + " min, RTO " + r.rto + " min, " + r.cost + " credits" : "");
  }

  /** Missions whose first attempt scored below 80%: suggested replays. */
  function weakSpots(st) {
    var weak = NEXUS.content.allMissions().filter(function (x) { var r = st.progress.missions[x.m.id]; return r && r.first < 80; });
    if (!weak.length) return null;
    return el("div", { class: "status-box locked" }, [el("p", { text: "Suggested replays (first try below 80%): " + weak.map(function (x) { return x.m.title + " (" + st.progress.missions[x.m.id].first + "%)"; }).join(", ") })]);
  }

  /* ---------- Playtest data export (pseudonymous CSV) ---------- */
  function csvCell(v) { v = v === null || v === undefined ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function exportCsv() {
    var st = NEXUS.state.get(), who = st.player.name;
    var rows = [["participant", "record", "id", "region", "outcome", "time_iso", "seconds", "failed_attempts", "hints", "check_first_try", "score", "replay"]];
    (st.progress.log || []).forEach(function (l) {
      rows.push([who, l.kind, l.id, l.world, l.outcome, new Date(l.at).toISOString(), l.seconds, l.fails.join("|"), l.hints, l.checkFirstTry, l.score, l.replay]);
    });
    ["pre", "post"].forEach(function (k) {
      var a = st.progress.assess[k];
      if (!a) return;
      ITEMS[k].forEach(function (it, i) {
        rows.push([who, "scan-" + k, k + "-" + (i + 1), "", it.o, new Date(a.at).toISOString(), i === 0 ? a.seconds : "", "", "", "", a.answers[i] === it.c ? 1 : 0, ""]);
      });
    });
    if (st.progress.assess.preSkipped && !st.progress.assess.pre) rows.push([who, "scan-pre", "skipped", "", "", "", "", "", "", "", "", ""]);
    if (st.progress.justification) rows.push([who, "justification", "w6c", 6, "O10", new Date(st.progress.justification.at).toISOString(), "", "", "", "", "", st.progress.justification.text]);
    var csv = rows.map(function (r) { return r.map(csvCell).join(","); }).join("\n");
    var blob = new Blob([csv], { type: "text/csv" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sharded-kingdom-playtest-" + who.replace(/[^A-Za-z0-9_-]+/g, "_") + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    NEXUS.ui.toast("Playtest data exported", "One CSV row per mission attempt and scan item.", "icons/quest");
    return csv;
  }

  function statCard(label, value) {
    return el("div", { class: "stat-card" }, [el("div", {}, [el("b", { text: value }), el("span", { text: label })])]);
  }

  NEXUS.assessment = { start: start, openReport: openReport, exportCsv: exportCsv, ITEMS: ITEMS };
})();
