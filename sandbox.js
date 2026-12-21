/* The Sharded Kingdom – engine/sandbox.js
 * 1. sandbox  – the final mission's free architecture designer. The student
 *               sets every parameter, runs a simulated week (bursts, a zone
 *               failure, an accidental deletion, a regional outage, nightly
 *               reports) and must meet all targets. ANY design that meets them
 *               passes. The rules of the model are shown on screen.
 * 2. justify  – the written justification of the student's own design.
 * 3. spill    – slide 34: memory spills, shuffle cost and skew for a full-year job.
 * Everything here is a teaching SIMULATION; capacities and credits are invented
 * and labelled as such. Course rules (slides 10, 13, 18–19, 24, 26, 40) decide
 * the behaviour.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var el = function () { return NEXUS.ui.el.apply(null, arguments); };
  var img = function (id, alt) { return NEXUS.ui.img(id, alt); };
  var V = function () { return NEXUS.visuals; };

  var TARGETS = { p95: 300, fail: 1, stale: 0, rpo: 2, rto: 30, scan: 10, budget: 2600 };

  /* ---------- Echoes: weak regions add an extra incident ---------- */
  function echoes() {
    var st = NEXUS.state.get();
    var out = [];
    [1, 2, 3, 4, 5].forEach(function (wid) {
      var w = NEXUS.content.world(wid);
      var recs = w.missions.map(function (m) { return st.progress.missions[m.id]; }).filter(Boolean);
      if (!recs.length) return;
      var avg = recs.reduce(function (a, r) { return a + r.first; }, 0) / recs.length;
      if (avg < 80) out.push(wid);
    });
    return out;
  }
  var ECHO_TEXT = {
    1: "Echo of the Server Kingdom: a <b>second facility fire</b> strikes on day 1.",
    2: "Echo of the Scaling Frontier: the station burst is <b>1.5× larger (6,000 writes/s)</b>.",
    3: "Echo of the Replication Islands: replication lag spikes to <b>30 s</b> while operators edit settings.",
    4: "Echo of the Citadel: a <b>second accidental deletion</b> happens on day 5.",
    5: "Echo of the Big Data Expanse: the nightly report covers <b>two years</b> instead of one."
  };

  /* ---------- The model ---------- */
  function simulate(d, ech) {
    var burst = ech.indexOf(2) !== -1 ? 6000 : 4000;
    var reportYears = ech.indexOf(5) !== -1 ? 2 : 1;
    var isLocal = d.platform === "local";
    var nodeWrite = { local: 1500, vm: 1500, managed: 2000, sharded: 2000 }[d.platform];
    var writeCap = d.platform === "sharded" ? (d.key === "station" ? nodeWrite * d.shards : nodeWrite) : nodeWrite;
    var primaries = d.platform === "sharded" ? d.shards : 1;
    var dashOnReplicas = d.dashRoute === "replicas" && d.replicas > 0;
    var readCap = dashOnReplicas ? d.replicas * 1000 : 400 * primaries;
    var DASH = 1500, TOTAL = DASH + 66.7;

    var r = { notes: [], events: [] };
    // Latency at the peak (slide 22: measure how long it takes to clear the queue)
    var clear = burst / writeCap;
    r.p95 = writeCap >= burst ? 80 : Math.round(950 * clear);
    if (!dashOnReplicas) r.p95 += 120;
    if (d.analytics === "row") r.p95 += 150;
    if (d.platform === "sharded" && d.key === "date") r.notes.push("Hot partition: with the date as key, every write goes to one shard (slide 24).");
    if (writeCap < burst) r.notes.push("Write capacity " + writeCap.toLocaleString("en-US") + "/s is below the " + burst.toLocaleString("en-US") + "/s burst: the queue takes " + clear.toFixed(1) + " s to clear (slides 22, 40).");
    if (!dashOnReplicas) r.notes.push("Dashboards read from the primary" + (d.platform === "sharded" ? " shards" : "") + ", competing with writes (slide 10: read replicas suit many concurrent reads).");
    if (d.analytics === "row") r.notes.push("The nightly report scans the live row store, slowing live requests.");

    // Failures
    var readDrops = Math.max(0, DASH - readCap);
    var connFail = d.pool ? 0 : 2.5;
    r.fail = Math.round((connFail + 100 * readDrops / TOTAL) * 100) / 100;
    if (!d.pool) r.notes.push("Without a pool, thousands of station connections exceed the connection limit: 2.5% of requests fail (slide 12).");
    if (readDrops) r.notes.push(Math.round(readDrops) + " dashboard requests/s exceed read capacity and fail.");

    // Read-after-write (slide 13)
    var lagSec = ech.indexOf(3) !== -1 ? 30 : 6;
    r.stale = d.opRoute === "replica" ? (lagSec > 6 ? 120 : 37) : 0;
    if (r.stale) r.notes.push("Operators read settings they had just changed from a replica and saw old values " + r.stale + " times (slide 13).");

    // Disasters (slides 16, 18, 19)
    var hasStandby = !isLocal && d.standby, hasCross = !isLocal && d.crossRegion, pitr = d.backups === "pitr";
    function azEvent(day) {
      if (hasStandby) return { t: "Day " + day + " · Facility fire in one zone", loss: 0, down: 2, how: "Standby in another zone promoted; endpoint DNS updated; apps reconnected." };
      if (isLocal) return { t: "Day " + day + " · Server room fire", loss: pitr ? 1 : 600, down: 240, how: "Campus staff restore a spare server from backups." };
      return { t: "Day " + day + " · Facility fire in one zone", loss: pitr ? 1 : 600, down: 90, how: "No standby: a new instance is restored from backups." };
    }
    function deletion(day) {
      return pitr ? { t: "Day " + day + " · Accidental deletion at 10:40 (noticed 10:50)", loss: 1, down: 25, how: "Point-in-time recovery to 10:39 from backups and logs." + (hasStandby ? " (The standby had already copied the deletion.)" : "") }
        : { t: "Day " + day + " · Accidental deletion at 10:40 (noticed 10:50)", loss: 640, down: 60, how: "Only last night's snapshot exists: everything since midnight is lost." + (hasStandby ? " The standby copied the deletion." : "") };
    }
    var ev = [];
    if (ech.indexOf(1) !== -1) ev.push(azEvent(1));
    ev.push({ t: "Daily · Station burst of " + burst.toLocaleString("en-US") + " writes/s", loss: 0, down: 0, how: writeCap >= burst ? "Absorbed within a second." : "Queue builds for " + clear.toFixed(1) + " s every minute." });
    ev.push(azEvent(3));
    ev.push(deletion(4));
    if (ech.indexOf(4) !== -1) ev.push(deletion(5));
    ev.push(hasCross ? { t: "Day 6 · Regional outage at 14:00", loss: 1, down: 15, how: "Failover to the cross-region copy (about 1 min behind); data gaps checked; apps redirected." }
      : { t: "Day 6 · Regional outage at 14:00", loss: 0, down: 360, how: isLocal ? "Campus power and network down until evening: no other site to run from." : "No copy in another region: the service waits until the region returns." });
    r.events = ev;
    r.rpo = Math.max.apply(null, ev.map(function (e) { return e.loss; }));
    r.rto = Math.max.apply(null, ev.map(function (e) { return e.down; }));

    // Reports (slide 26, 37)
    r.scan = d.analytics === "columnar" ? 5 * reportYears : 100 * reportYears;

    // Cost (invented credits per month)
    var c = 0, parts = [];
    function add(label, v) { if (v) { c += v; parts.push(label + " " + Math.round(v)); } }
    add("platform", { local: 500, vm: 350 + 200, managed: 400, sharded: 300 * d.shards }[d.platform]);
    add("replicas", 150 * d.replicas);
    add("pool", d.pool ? 40 : 0);
    add("standby", hasStandby ? 400 : 0);
    add("backups", pitr ? 60 : 20);
    add("cross-region copy", hasCross ? 350 : 0);
    add("warehouse", d.analytics === "columnar" ? 90 + 0.05 * r.scan * 30 : 0);
    r.cost = Math.round(c);
    r.costParts = parts.join(" + ");
    var monthlyOk = 30 * 24 * 3600 * TOTAL * (1 - r.fail / 100) / 1e6;
    r.unit = Math.round(r.cost / monthlyOk * 1000) / 1000;
    r.checks = [
      { k: "p95", label: "p95 latency at peak", v: r.p95 + " ms", ok: r.p95 <= TARGETS.p95, target: "≤ " + TARGETS.p95 + " ms", slide: "slides 22, 38–39" },
      { k: "fail", label: "Failure rate", v: r.fail + "%", ok: r.fail < TARGETS.fail, target: "< 1%", slide: "slides 12, 38" },
      { k: "stale", label: "Stale critical reads", v: String(r.stale), ok: r.stale === 0, target: "0", slide: "slide 13" },
      { k: "rpo", label: "Worst data loss (RPO)", v: r.rpo + " min", ok: r.rpo <= TARGETS.rpo, target: "≤ 2 min", slide: "slides 18–19" },
      { k: "rto", label: "Worst downtime (RTO)", v: r.rto + " min", ok: r.rto <= TARGETS.rto, target: "≤ 30 min", slide: "slides 16, 18–19" },
      { k: "scan", label: "Report scan per run", v: r.scan + " GB", ok: r.scan <= TARGETS.scan, target: "≤ 10 GB", slide: "slides 26, 37" },
      { k: "cost", label: "Monthly cost", v: r.cost.toLocaleString("en-US") + " credits", ok: r.cost <= TARGETS.budget, target: "≤ 2,600", slide: "slides 36–38" }
    ];
    r.ok = r.checks.every(function (x) { return x.ok; });
    return r;
  }

  /* ---------- 1. Sandbox UI ---------- */
  function sandbox(root, cfg, api) {
    var d = { platform: "managed", shards: 2, key: "date", replicas: 0, dashRoute: "primary", opRoute: "replica", pool: false,
      standby: false, backups: "nightly", crossRegion: false, analytics: "row" };
    var ech = echoes();
    var memo = api.memo || {};
    var controls = el("div", { class: "s-sliders sb-controls" });
    var results = el("div", { class: "sb-results" });
    var runs = 0;

    function seg(label, key, opts, note) {
      return el("div", { class: "sb-row" }, [el("b", { text: label }), V().segmented(opts, d[key], function (v) { d[key] = v; renderControls(); preview(); }, label), note ? el("small", { text: note }) : null]);
    }
    function renderControls() {
      controls.innerHTML = "";
      controls.appendChild(el("h4", { text: "Where and how it runs" }));
      controls.appendChild(seg("Platform", "platform", [{ t: "Local server", v: "local" }, { t: "Cloud VM", v: "vm" }, { t: "Managed cloud DB", v: "managed" }, { t: "Distributed DB, sharded", v: "sharded" }]));
      if (d.platform === "sharded") {
        controls.appendChild(seg("Shards", "shards", [2, 4, 8].map(function (n) { return { t: String(n), v: n }; })));
        controls.appendChild(seg("Shard / partition key", "key", [{ t: "Report date", v: "date" }, { t: "Station ID (time as sort key)", v: "station" }]));
      }
      controls.appendChild(el("h4", { text: "Reads and connections" }));
      controls.appendChild(seg("Read replicas", "replicas", [0, 1, 2, 3, 4].map(function (n) { return { t: String(n), v: n }; })));
      controls.appendChild(seg("Dashboards read from", "dashRoute", [{ t: "Primary", v: "primary" }, { t: "Read replicas", v: "replicas" }]));
      controls.appendChild(seg("Operators re-read settings they just changed from", "opRoute", [{ t: "A replica", v: "replica" }, { t: "The primary", v: "primary" }]));
      controls.appendChild(seg("Connections", "pool", [{ t: "Each station opens its own", v: false }, { t: "Shared pool (proxy)", v: true }]));
      controls.appendChild(el("h4", { text: "Protection" }));
      var local = d.platform === "local";
      controls.appendChild(seg("Standby in another zone", "standby", [{ t: "No", v: false }, { t: "Yes", v: true }], local ? "Not available for a single local server." : ""));
      controls.appendChild(seg("Backups", "backups", [{ t: "Nightly snapshot", v: "nightly" }, { t: "Continuous logs (point-in-time)", v: "pitr" }]));
      controls.appendChild(seg("Copy in another region", "crossRegion", [{ t: "No", v: false }, { t: "Async cross-region copy", v: true }], local ? "Not available for a single local server." : ""));
      controls.appendChild(el("h4", { text: "Analytics" }));
      controls.appendChild(seg("Nightly yearly report runs on", "analytics", [{ t: "The live row store", v: "row" }, { t: "Columnar warehouse, date partitions", v: "columnar" }]));
    }
    function checksTable(r, show) {
      return el("div", { class: "sb-checks" }, r.checks.map(function (c) {
        return el("div", { class: "sb-check" + (show ? (c.ok ? " is-right" : " is-wrong") : "") }, [
          el("span", { text: c.label }), el("b", { text: c.v }),
          el("small", { text: (show ? (c.ok ? "✓ meets " : "✗ needs ") : "target ") + c.target + " · " + c.slide })
        ]);
      }));
    }
    function preview() {
      var r = simulate(d, ech);
      results.innerHTML = "";
      results.appendChild(el("p", { class: "v-note", text: "Live estimate (not yet tested). Monthly cost: " + r.cost.toLocaleString("en-US") + " credits = " + r.costParts + "." }));
    }
    function runWeek() {
      runs++;
      var r = simulate(d, ech);
      results.innerHTML = "";
      results.appendChild(el("h4", { text: "Simulated week · run " + runs }));
      results.appendChild(el("div", { class: "sb-events" }, r.events.map(function (e) {
        var bad = e.loss > TARGETS.rpo || e.down > TARGETS.rto;
        return el("div", { class: "sb-event" + (bad ? " bad" : "") }, [el("b", { text: e.t }), el("span", { text: e.how }),
          (e.loss || e.down) ? el("small", { text: "Data lost " + e.loss + " min · downtime " + e.down + " min" }) : null]);
      })));
      results.appendChild(checksTable(r, true));
      results.appendChild(el("p", { class: "v-note", text: "Cost: " + r.costParts + " = " + r.cost.toLocaleString("en-US") + " credits · unit cost ≈ " + r.unit + " credits per 1,000 successful requests." }));
      memo.design = JSON.parse(JSON.stringify(d));
      memo.result = { p95: r.p95, fail: r.fail, rpo: r.rpo, rto: r.rto, scan: r.scan, cost: r.cost, ok: r.ok };
      memo.echoes = ech.slice();
      if (r.ok) api.done("Your architecture meets every target: p95 " + r.p95 + " ms, " + r.fail + "% failures, RPO " + r.rpo + " min, RTO " + r.rto + " min, " + r.scan + " GB per report, " + r.cost.toLocaleString("en-US") + " credits. Other designs can pass too. Next, you will explain yours.");
      else api.fail("<b>" + r.checks.filter(function (c) { return !c.ok; }).length + " target(s) missed.</b><br>" + r.notes.concat(r.events.filter(function (e) { return e.loss > TARGETS.rpo || e.down > TARGETS.rto; }).map(function (e) { return e.t + ": " + e.how; })).join("<br>"));
    }

    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("div", { class: "sb-targets" }, [el("b", { text: "Targets" }), el("span", { text: "p95 ≤ 300 ms · failures < 1% · 0 stale critical reads · RPO ≤ 2 min · RTO ≤ 30 min · report ≤ 10 GB/run · ≤ 2,600 credits/month" })]));
    if (ech.length) root.appendChild(el("div", { class: "sb-echoes" }, [el("b", { text: "Echoes of your journey" }),
      el("p", { class: "v-note", text: "Regions where your first-try average was below 80% send an extra test into this week, so you practise exactly what was hard." })].concat(ech.map(function (w) { return el("p", { html: ECHO_TEXT[w] }); }))));
    root.appendChild(el("details", { class: "sb-rules" }, [el("summary", { text: "How the simulation works (all rules)" }), el("ul", {}, [
      "Workload: 4,000 stations; a burst of 4,000 writes/s every minute; 1,500 dashboard reads/s; operators re-read settings they just changed; one yearly report every night; average write rate 66.7/s.",
      "Write capacity per node: local server or VM 1,500/s; managed database or one shard 2,000/s. Sharding by station ID multiplies it by the number of shards; sharding by date leaves one hot shard (slide 24).",
      "If write capacity is below the burst, p95 ≈ 0.95 × time to clear the queue. Dashboards on the primary add 120 ms; reports on the live row store add 150 ms.",
      "Read capacity: 1,000 reads/s per replica, or 400/s per primary if dashboards read from the primaries. Reads beyond capacity fail.",
      "No connection pool: 2.5% of requests fail at the connection limit (slide 12).",
      "Operators reading from a replica during replication lag see stale values (slide 13).",
      "Standby: 2 min downtime after a zone fire. Without it: restore from backups (90 min cloud, 240 min local). Standbys copy accidental deletions (slide 18).",
      "Point-in-time recovery: 1 min of loss and 25 min downtime after a deletion. Nightly snapshots lose everything since midnight.",
      "Regional outage: an async cross-region copy loses about 1 min and is back in 15 min; without one the service waits 6 hours.",
      "Report scan: 100 GB per year of data on the row store, 5 GB with a columnar warehouse and date partitions (slides 26, 37).",
      "Costs (credits/month, invented): local 500; VM 350 + 200 staff; managed 400; 300 per shard; 150 per replica; pool 40; standby 400; continuous logs 60 (nightly 20); cross-region copy 350; warehouse 90 + 0.05 per GB scanned."
    ].map(function (t) { return el("li", { text: t }); }))]));
    root.appendChild(controls);
    root.appendChild(el("div", { class: "w-actions" }, [el("p", { class: "v-note", text: "Simulation · a teaching model, not a real cloud deployment. Change anything freely; only runs that miss targets lower your score (slightly)." }),
      el("button", { class: "btn btn-primary btn-small w-submit", onclick: runWeek }, [el("span", { text: "Run the simulated week" })])]));
    root.appendChild(results);
    renderControls(); preview();
    return { solve: function () {
      d = { platform: "sharded", shards: ech.indexOf(2) !== -1 ? 4 : 2, key: "station", replicas: 2, dashRoute: "replicas", opRoute: "primary", pool: true,
        standby: true, backups: "pitr", crossRegion: true, analytics: "columnar" };
      renderControls(); runWeek();
    } };
  }

  /* ---------- 2. Written justification ---------- */
  var MIN_WORDS = 40;
  function justify(root, cfg, api) {
    var memo = api.memo || {};
    var dz = memo.design;
    var summary = dz ? [
      "Platform: " + ({ local: "local server", vm: "cloud VM", managed: "managed cloud database", sharded: "distributed database, " + dz.shards + " shards by " + (dz.key === "station" ? "station ID" : "date") }[dz.platform]),
      "Read replicas: " + dz.replicas + " (dashboards → " + dz.dashRoute + "; operators → " + dz.opRoute + ")",
      "Connections: " + (dz.pool ? "shared pool" : "direct"),
      "Protection: " + [dz.standby ? "zone standby" : null, dz.backups === "pitr" ? "point-in-time recovery" : "nightly snapshots", dz.crossRegion ? "cross-region copy" : null].filter(Boolean).join(", "),
      "Analytics: " + (dz.analytics === "columnar" ? "columnar warehouse with date partitions" : "live row store"),
      memo.result ? "Result: p95 " + memo.result.p95 + " ms · " + memo.result.fail + "% failures · RPO " + memo.result.rpo + " min · RTO " + memo.result.rto + " min · " + memo.result.cost + " credits" : ""
    ] : ["(Run the simulated week first.)"];
    root.appendChild(el("div", { class: "sb-summary" }, [el("b", { text: "Your design" }), el("ul", {}, summary.filter(Boolean).map(function (s) { return el("li", { text: s }); }))]));

    var box = el("div");
    root.appendChild(box);
    var reasonsDone = false, textDone = false, lastWhy = "";
    var ta = el("textarea", { class: "sb-text", rows: 6, placeholder: "In 3–5 sentences: how does your design meet the targets, and which trade-off did you accept? Use the course terms." });
    var count = el("small", { class: "sb-count" });
    function words() { return ta.value.trim().split(/\s+/).filter(Boolean).length; }
    ta.addEventListener("input", function () { count.textContent = words() + " / " + MIN_WORDS + " words minimum"; });
    count.textContent = "0 / " + MIN_WORDS + " words minimum";
    var reasons = NEXUS.widgets.decide(box, {
      prompt: "<b>1 · Reasons.</b> Choose the reason behind each decision.",
      items: cfg.items, submit: "Check my reasons"
    }, { fail: api.fail, info: api.info, done: function (why) { reasonsDone = true; lastWhy = why; api.info("Reasons are sound. Now write your explanation."); maybeDone(); } });
    root.appendChild(el("div", { class: "sb-write" }, [el("b", { text: "2 · Your explanation (saved to your learning report)" }), ta, count,
      el("div", { class: "w-actions" }, [el("button", { class: "btn btn-primary btn-small", id: "btn-justify-save", onclick: save }, [el("span", { text: "Save my explanation" })])])]));
    function save() {
      if (words() < MIN_WORDS) { api.info("Write at least " + MIN_WORDS + " words: explain how the design meets the targets and name a trade-off."); return; }
      textDone = true;
      NEXUS.state.update(function (s) { s.progress.justification = { text: ta.value.trim(), design: dz || null, result: memo.result || null, echoes: memo.echoes || [], at: Date.now() }; });
      maybeDone();
    }
    function maybeDone() {
      if (reasonsDone && textDone) api.done("Explanation saved. It appears in your learning report for your teacher. " + (lastWhy || ""));
      else if (textDone) api.info("Explanation saved. Now check your reasons above.");
    }
    return { solve: function () {
      reasons.solve();
      ta.value = "My design shards the station data by station ID so the four thousand writes per second burst is spread evenly, read replicas serve the dashboards while operators read from the primary, a shared pool protects the connection limit, a zone standby plus point in time recovery plus an asynchronous cross region copy meet the recovery targets, and the columnar warehouse keeps reports small. The trade-off is that reports must combine results from several shards.";
      ta.dispatchEvent(new Event("input")); save();
    } };
  }

  /* ---------- 3. Slide 34: a full year of analysis ---------- */
  function spill(root, cfg, api) {
    var s = { where: "local", strategy: "raw" };
    var out = el("div", { class: "s-metrics" });
    function model() {
      var where = { local: { n: 1, mem: 64, skew: 1, net: 0, cost: 0 }, campus: { n: 4, mem: 256, skew: 1.6, net: 1.2, cost: 0 }, cloud: { n: 16, mem: 1024, skew: 3.2, net: 2.0, cost: 40 } }[s.where];
      var compute = 4 / where.n * where.skew;
      var spillH = where.mem < 200 ? 3 : 0;
      var shuffle = where.n === 1 ? 0 : (s.strategy === "raw" ? where.net : where.net / 12);
      var total = Math.round((compute + spillH + shuffle) * 10) / 10;
      return { compute: Math.round(compute * 10) / 10, spill: spillH, shuffle: Math.round(shuffle * 10) / 10, total: total, cost: where.cost };
    }
    function render() {
      var m = model();
      out.innerHTML = "";
      out.appendChild(V().bar("Computation", m.compute, 8, " h"));
      out.appendChild(V().bar("Spill to disk (memory too small)", m.spill, 8, " h", m.spill ? "bad" : "ok"));
      out.appendChild(V().bar("Shuffle over the network", m.shuffle, 8, " h", m.shuffle > 0.5 ? "warn" : "ok"));
      out.appendChild(V().bar("<b>Total</b> (deadline 2 h)", m.total, 8, " h", m.total <= 2 ? "ok" : "bad"));
      return m;
    }
    function seg(label, key, opts) { return el("div", {}, [el("b", { text: label }), V().segmented(opts, s[key], function (v) { s[key] = v; render(); }, label)]); }
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("div", { class: "s-sliders" }, [
      seg("Run on", "where", [{ t: "Single local server (64 GB RAM)", v: "local" }, { t: "Campus cluster: 4 × 64 GB", v: "campus" }, { t: "Cloud cluster: 16 workers", v: "cloud" }]),
      seg("Grouping strategy", "strategy", [{ t: "Shuffle raw records", v: "raw" }, { t: "Local totals first", v: "totals" }])
    ]));
    root.appendChild(el("details", { class: "sb-rules" }, [el("summary", { text: "How the simulation works" }), el("ul", {}, [
      "Grouping a year of reports needs about 200 GB of working memory. If the machine has less, temporary results spill to disk: +3 h (slide 34).",
      "Computation takes 4 h on one machine, divided by the number of workers, then multiplied by skew: a few busy stations make one worker do much more (×1.6 on 4 workers, ×3.2 on 16).",
      "Shuffling raw records costs 1.2 h on the campus network and 2.0 h on 16 cloud workers; sending local totals cuts this twelvefold (slide 28).",
      "The cloud cluster costs 40 invented credits per run; the campus cluster is already paid for."
    ].map(function (t) { return el("li", { text: t }); }))]));
    root.appendChild(out);
    root.appendChild(el("div", { class: "w-actions" }, [el("p", { class: "v-note", text: "Simulation · invented timings that follow the rules above." }),
      el("button", { class: "btn btn-primary btn-small w-submit", onclick: function () {
        var m = render();
        if (m.total <= 2) api.done("Done in " + m.total + " h. " + (s.where === "cloud" ? "The cloud cluster works, but skew limits the gain from 16 workers and it costs 40 credits per run; the campus cluster with local totals also meets the deadline." : "Enough combined memory avoids spills, and local totals shrink the shuffle. Notice that the extra cloud workers would not help much because of skew.") + " (slide 34)");
        else if (m.spill) api.fail("The single server's memory is too small: grouping and sorting spill to disk (slide 34). Spread the work over several machines.");
        else api.fail("Memory is enough now, but shuffling raw records over the network takes too long. Calculate local totals first (slides 28, 34).");
      } }, [el("span", { text: "Run the yearly job" })])]));
    render();
    return { solve: function () { s = { where: "campus", strategy: "totals" }; root.querySelector(".w-submit").click(); } };
  }


  /* ---------- 4. Region 2 challenge: festival day (slides 9–12) ---------- */
  function festival(root, cfg, api) {
    var d = { replicas: 0, min: 1, max: 16, pool: false, copies: false, shard: false };
    var out = el("div", { class: "sb-results" });
    var runs = 0;
    function model() {
      var s = NEXUS.sims.serverlessRun(d.min, d.max);
      var readCap = d.replicas * 900 + 400;
      var fail = Math.round(((d.pool ? 0 : 2.5) + Math.max(0, 3000 - readCap) / 3200 * 100) * 100) / 100;
      var cost = s.cost + d.replicas * 20 + (d.pool ? 5 : 0) + (d.copies ? 10 : 0) + (d.shard ? 60 : 0);
      var checks = [
        { label: "Readers served", v: Math.min(3000, readCap).toLocaleString("en-US") + " of 3,000 reads/s", ok: readCap >= 3000, why: "Too few nodes for reads: add read replicas (slides 9–10)." },
        { label: "Requests delayed in bursts", v: s.late + "%", ok: s.late <= 8, why: s.late > 8 && d.max < 32 ? "Requests queue at the serverless maximum (slide 11)." : "Capacity starts too low to react to bursts: the minimum sets reaction speed (slide 11)." },
        { label: "Failed requests", v: fail + "%", ok: fail < 1, why: d.pool ? "Reads beyond capacity fail." : "Every page opens its own connection and hits the connection limit: share a pool (slide 12)." },
        { label: "Zone failure at noon", v: d.copies ? "no data lost" : "archive lost", ok: d.copies, why: "Without storage copies across zones, a zone failure destroys data (slide 9)." },
        { label: "Festival cost", v: cost + " credits", ok: cost <= 200, why: d.shard ? "Sharding adds cost and the work of combining results; writes here are modest and fit one primary (slide 10)." : "Over budget: trim capacity you do not need." }
      ];
      return { checks: checks, ok: checks.every(function (c) { return c.ok; }), cost: cost };
    }
    function seg(label, key, opts) { return el("div", { class: "sb-row" }, [el("b", { text: label }), V().segmented(opts, d[key], function (v) { d[key] = v; }, label)]); }
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("div", { class: "sb-targets" }, [el("b", { text: "Festival targets" }), el("span", { text: "serve 3,000 reads/s · ≤ 8% delayed in bursts · < 1% failures · survive a zone failure · ≤ 200 credits" })]));
    root.appendChild(el("details", { class: "sb-rules" }, [el("summary", { text: "How the simulation works" }), el("ul", {}, [
      "Reads: 3,000/s (ten times normal). The primary serves 400 reads/s; each read replica serves 900.",
      "Bursts use the same serverless model as Serverless Tides: the minimum sets reaction speed and baseline cost; requests queue at the maximum.",
      "Without a pool, 2.5% of requests fail at the connection limit.",
      "A zone fails at noon: only storage copies across zones keep the archive.",
      "Credits (invented): serverless cost as in Serverless Tides; 20 per replica; pool 5; storage copies 10; sharding 60. Writes are modest and fit one primary."
    ].map(function (t) { return el("li", { text: t }); }))]));
    root.appendChild(el("div", { class: "s-sliders sb-controls" }, [
      seg("Read replicas", "replicas", [0, 1, 2, 3, 4].map(function (n) { return { t: String(n), v: n }; })),
      seg("Serverless minimum", "min", [1, 4, 8, 12].map(function (n) { return { t: String(n), v: n }; })),
      seg("Serverless maximum", "max", [16, 32, 64].map(function (n) { return { t: String(n), v: n }; })),
      seg("Connections", "pool", [{ t: "New per page", v: false }, { t: "Shared pool (proxy)", v: true }]),
      seg("Storage", "copies", [{ t: "One zone", v: false }, { t: "Copies across three zones", v: true }]),
      seg("Writes", "shard", [{ t: "One primary", v: false }, { t: "Shard by citizen ID", v: true }])
    ]));
    root.appendChild(el("div", { class: "w-actions" }, [el("p", { class: "v-note", text: "Simulation · invented capacities and credits that follow the rules above. Several designs can pass." }),
      el("button", { class: "btn btn-primary btn-small w-submit", onclick: function () {
        runs++;
        var m = model();
        out.innerHTML = "";
        out.appendChild(el("h4", { text: "Festival day · run " + runs }));
        out.appendChild(el("div", { class: "sb-checks" }, m.checks.map(function (c) {
          return el("div", { class: "sb-check " + (c.ok ? "is-right" : "is-wrong") }, [el("span", { text: c.label }), el("b", { text: c.v }), el("small", { text: c.ok ? "✓ target met" : "✗ " + c.why })]);
        })));
        if (m.ok) api.done("The festival runs smoothly for " + m.cost + " credits: replicas carry the readers, the serverless range absorbs bursts, the pool protects the connection limit, and storage copies survive the zone failure. Other combinations can pass too.");
        else api.fail(m.checks.filter(function (c) { return !c.ok; }).map(function (c) { return "<b>" + c.label + ":</b> " + c.why; }).join("<br>"));
      } }, [el("span", { text: "Run festival day" })])]));
    root.appendChild(out);
    return { solve: function () { d = { replicas: 3, min: 8, max: 32, pool: true, copies: true, shard: false }; root.querySelector(".w-submit").click(); } };
  }


  /* ---------- 5. Region 3 challenge: storm day for replicated data (slides 13–14, 17) ---------- */
  function mirrors(root, cfg, api) {
    var SETS = [
      { id: "treasury", t: "Treasury balances", needs: { noLoss: true, fresh: true }, desc: "No confirmed payment may ever be lost; balances must be current." },
      { id: "catalogue", t: "Catalogue read on a distant island", needs: { fastRead: true, neverBlocked: true }, desc: "Readers far away need fast reads; editors must never be blocked." },
      { id: "prices", t: "Prices a trader just saved", needs: { fresh: true, neverBlocked: true }, desc: "Traders re-read what they just saved; saving must never be blocked." },
      { id: "weather", t: "Weather dashboard in another region", needs: { fastRead: true, neverBlocked: true }, desc: "A few seconds old is fine; it must load fast and never slow the stations." }
    ];
    var d = {}; SETS.forEach(function (x) { d[x.id] = { mode: "sync", read: "replica" }; });
    var out = el("div", { class: "sb-results" });
    function outcome(x) {
      var c = d[x.id], r = { lostWrites: 0, blockedMin: 0, stale: 0, readMs: 0, writeMs: 0 };
      r.writeMs = c.mode === "sync" ? 82 : 2;
      r.blockedMin = c.mode === "sync" ? 2 : 0;          // 13:00 link cut for 2 minutes
      r.lostWrites = c.mode === "async" ? 6 : 0;         // 15:00 primary crash, about 6 s of changes not yet replicated
      r.stale = c.read === "replica" && c.mode === "async" ? 14 : 0;
      r.readMs = c.read === "replica" ? 15 : 125;        // nearby replica vs distant primary
      var fails = [];
      if (x.needs.noLoss && r.lostWrites) fails.push("lost " + r.lostWrites + " s of confirmed changes when the primary crashed (async, slide 14)");
      if (x.needs.fresh && r.stale) fails.push(r.stale + " stale reads from a lagging replica (slide 13)");
      if (x.needs.fresh && c.read === "replica" && c.mode === "sync" && x.id === "prices") fails.push("reads went to a replica: a read-after-write belongs on the primary (slide 13)");
      if (x.needs.fresh && c.read === "replica" && c.mode === "sync" && x.id === "treasury") fails.push("balances read from a replica; route critical reads to the primary (slide 13)");
      if (x.needs.fastRead && r.readMs > 20) fails.push("reads took " + r.readMs + " ms from the distant primary: a nearby replica shortens the round trip (slide 17)");
      if (x.needs.neverBlocked && r.blockedMin) fails.push("writes were blocked for " + r.blockedMin + " min when the link failed (synchronous, slide 14)");
      return { r: r, fails: fails };
    }
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("details", { class: "sb-rules" }, [el("summary", { text: "How the simulation works" }), el("ul", {}, [
      "Storm day: at 13:00 the link to the remote replica fails for 2 minutes; at 15:00 the primary crashes and a replica takes over.",
      "Synchronous: each write waits for the remote replica (82 ms) and writes stop while the link is down. Nothing confirmed is lost.",
      "Asynchronous: writes confirm in 2 ms; replicas lag a few seconds, so reads from a replica can be stale and about 6 s of changes are lost in the crash.",
      "Reads from the distant primary take 125 ms; from a nearby replica, 15 ms. A synchronous replica is current when read."
    ].map(function (t) { return el("li", { text: t }); }))]));
    root.appendChild(el("div", { class: "s-sliders sb-controls" }, SETS.map(function (x) {
      return el("div", { class: "sb-dataset" }, [
        el("b", { text: x.t }), el("small", { text: x.desc }),
        el("div", { class: "sb-row" }, [el("span", { text: "Replication" }), V().segmented([{ t: "Synchronous", v: "sync" }, { t: "Asynchronous", v: "async" }], d[x.id].mode, function (v) { d[x.id].mode = v; })]),
        el("div", { class: "sb-row" }, [el("span", { text: "Reads go to" }), V().segmented([{ t: "Nearby replica", v: "replica" }, { t: "The primary", v: "primary" }], d[x.id].read, function (v) { d[x.id].read = v; })])
      ]);
    })));
    root.appendChild(el("div", { class: "w-actions" }, [el("p", { class: "v-note", text: "Simulation · simplified timings for teaching." }),
      el("button", { class: "btn btn-primary btn-small w-submit", onclick: function () {
        var res = SETS.map(function (x) { return { x: x, o: outcome(x) }; });
        out.innerHTML = "";
        out.appendChild(el("h4", { text: "Storm day" }));
        out.appendChild(el("div", { class: "sb-events" }, res.map(function (q) {
          return el("div", { class: "sb-event" + (q.o.fails.length ? " bad" : "") }, [el("b", { text: q.x.t }),
            el("span", { text: q.o.fails.length ? "✗ " + q.o.fails.join("; ") : "✓ every requirement met" }),
            el("small", { text: "write " + q.o.r.writeMs + " ms · read " + q.o.r.readMs + " ms · stale reads " + q.o.r.stale + " · blocked " + q.o.r.blockedMin + " min · lost " + q.o.r.lostWrites + " s" })]);
        })));
        var bad = res.filter(function (q) { return q.o.fails.length; });
        if (!bad.length) api.done("Each data set gets the replication it needs: strong protection where loss is unacceptable, asynchronous copies and nearby replicas where speed matters, and the primary for reads where the latest value matters.");
        else api.fail(bad.length + " data set(s) broke a requirement. Read the storm report: each failure names the slide rule involved.");
      } }, [el("span", { text: "Run storm day" })])]));
    root.appendChild(out);
    return { solve: function () {
      d = { treasury: { mode: "sync", read: "primary" }, catalogue: { mode: "async", read: "replica" }, prices: { mode: "async", read: "primary" }, weather: { mode: "async", read: "replica" } };
      root.querySelector(".w-submit").click();
    } };
  }

  NEXUS.sims = NEXUS.sims || {};
  NEXUS.sims.sandbox = sandbox;
  NEXUS.sims.justify = justify;
  NEXUS.sims.spill = spill;
  NEXUS.sims.festival = festival;
  NEXUS.sims.mirrors = mirrors;
  NEXUS.sandboxModel = { simulate: simulate, echoes: echoes, TARGETS: TARGETS };
})();
