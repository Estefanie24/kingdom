/* The Sharded Kingdom – engine/sims.js
 * Interactive, scored simulations. Same interface as widgets:
 *   NEXUS.sims[name](container, cfg, api) -> { solve() }
 * All infrastructure, timings and costs are SIMULATED in the browser and
 * labelled as such. Course figures (Week 13) are kept exactly where used.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var el = function () { return NEXUS.ui.el.apply(null, arguments); };
  var img = function (id, alt, cls) { return NEXUS.ui.img(id, alt, cls); };
  var V = function () { return NEXUS.visuals; };
  function simNote(text) { return el("p", { class: "v-note", text: "Simulation · " + (text || "values are simulated for teaching, not measured on a real cloud.") }); }
  function runBtn(label, fn) { return el("button", { class: "btn btn-primary btn-small w-submit", onclick: fn }, [el("span", { text: label })]); }
  function round(x, d) { var p = Math.pow(10, d || 0); return Math.round(x * p) / p; }

  /* ===== 1. Regions & availability zones (slide 7) ===== */
  function zones(root, cfg, api) {
    var tokens = [
      { id: "primary", t: "Primary database", img: "objects/w6-tower-watch" },
      { id: "standby", t: "Standby copy", img: "objects/w6-tower-shield" },
      { id: "backup", t: "Backup copy", img: "objects/storage-archive" }
    ];
    var zonesDef = [
      { id: "N-a", region: "Northreach", t: "Zone A" }, { id: "N-b", region: "Northreach", t: "Zone B" },
      { id: "N-c", region: "Northreach", t: "Zone C" }, { id: "S-a", region: "Southmere", t: "Zone A" }
    ];
    var place = { primary: null, standby: null, backup: null };
    var selected = "primary";
    var tray = el("div", { class: "s-tray" });
    var map = el("div", { class: "s-regions" });
    var report = el("div", { class: "s-report" });

    function render() {
      tray.innerHTML = "";
      tokens.forEach(function (tk) {
        tray.appendChild(el("button", { class: "s-token" + (selected === tk.id ? " selected" : "") + (place[tk.id] ? " placed" : ""),
          "aria-pressed": String(selected === tk.id), onclick: function () { selected = tk.id; render(); } },
          [img(tk.img), el("span", { text: tk.t + (place[tk.id] ? " ✓" : "") })]));
      });
      map.innerHTML = "";
      ["Northreach", "Southmere"].forEach(function (r) {
        var box = el("div", { class: "s-region" }, [el("div", { class: "s-region-name", text: "Region " + r })]);
        var row = el("div", { class: "s-zone-row" });
        zonesDef.filter(function (z) { return z.region === r; }).forEach(function (z) {
          var here = tokens.filter(function (tk) { return place[tk.id] === z.id; });
          row.appendChild(el("button", { class: "s-zone", "aria-label": "Place in " + r + " " + z.t, onclick: function () { put(z.id); } }, [
            el("span", { class: "s-zone-name", text: "Availability " + z.t }),
            el("span", { class: "s-zone-items" }, here.map(function (tk) { return el("span", { class: "s-mini" }, [img(tk.img), el("small", { text: tk.t })]); }))
          ]));
        });
        box.appendChild(row); map.appendChild(box);
      });
    }
    function put(zoneId) {
      place[selected] = zoneId;
      var next = tokens.filter(function (tk) { return !place[tk.id]; })[0];
      if (next) selected = next.id;
      report.innerHTML = "";
      render();
    }
    function region(z) { return z ? z.charAt(0) : null; }
    function drill() {
      if (!place.primary || !place.standby || !place.backup) { api.info("Place all three items first: tap an item, then tap a zone."); return; }
      var p = place.primary, s = place.standby, b = place.backup;
      var azOk = p !== s && region(p) === region(s);
      var regionOk = region(b) !== region(p);
      var lines = [];
      lines.push(azOk ? "🔥 Fire in " + p + ": the standby in another zone of the same region takes over. <b>Service survives.</b>"
        : (p === s ? "🔥 Fire in " + p + ": primary and standby burn together. <b>All live copies lost.</b>"
                   : "🔥 Fire in " + p + ": the standby is in another region, so failover is slow and crosses regions. <b>Use a second zone in the same region for the standby.</b>"));
      lines.push(regionOk ? "🌩 Region outage: the backup copy waits safely in the other region. <b>A recovery plan exists.</b>"
        : "🌩 Region outage: every copy is in the same region. <b>Nothing is left to recover from.</b>");
      report.innerHTML = lines.map(function (l) { return "<p>" + l + "</p>"; }).join("");
      report.className = "s-report " + (azOk && regionOk ? "ok" : "bad");
      if (azOk && regionOk) api.done("Zones in one region protect against a single facility failing; a copy in another region is what a <b>recovery plan for a whole-region outage</b> needs (slide 7).");
      else api.fail("The drill exposed a weak spot. Keep primary and standby in <b>different zones of the same region</b>, and the backup in <b>another region</b>.");
    }
    render();
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(tray); root.appendChild(map);
    root.appendChild(el("div", { class: "w-actions" }, [simNote(), runBtn("Run disaster drill", drill)]));
    root.appendChild(report);
    return { solve: function () { selected = "primary"; put("N-a"); selected = "standby"; put("N-b"); selected = "backup"; put("S-a"); drill(); } };
  }

  /* ===== 2. Three ways to scale (slide 10) ===== */
  function scaling(root, cfg, api) {
    var incidents = cfg.incidents;
    var idx = 0;
    var stage = el("div");
    root.appendChild(stage);

    function loads(inc, method) {
      var reads = inc.load * inc.reads, writes = inc.load - reads;
      if (method === "up") {
        if (inc.maxSize) return { blocked: true, nodes: [{ n: "Primary", v: inc.load }] };
        return { nodes: [{ n: "Primary (2× size)", v: inc.load / 2 }] };
      }
      if (method === "replicas") return { nodes: [{ n: "Primary", v: writes + reads / 4 }, { n: "Replica 1", v: reads / 4 }, { n: "Replica 2", v: reads / 4 }, { n: "Replica 3", v: reads / 4 }] };
      if (method === "shard") return { nodes: [1, 2, 3, 4].map(function (i) { return { n: "Shard " + i, v: inc.load / 4 }; }) };
      return { nodes: [{ n: "Primary", v: inc.load }] };
    }
    function towers(res) {
      return el("div", { class: "s-towers" }, res.nodes.map(function (n) {
        var v = Math.round(n.v), cls = v > 100 ? "bad" : v > 85 ? "warn" : "ok";
        return el("div", { class: "s-tower " + cls }, [
          img(n.n.indexOf("Replica") === 0 ? "database/join-portals" : "objects/w6-tower-watch"),
          el("div", { class: "s-gauge" }, [el("span", { style: "height:" + Math.min(100, v) + "%" })]),
          el("b", { text: v + "%" + (v > 100 ? " · OVER" : v > 85 ? " · HIGH" : "") }), el("small", { text: n.n })
        ]);
      }));
    }
    function render() {
      if (idx >= incidents.length) return;
      var inc = incidents[idx];
      stage.innerHTML = "";
      var view = el("div", { class: "s-scale-view" });
      view.appendChild(towers(loads(inc, null)));
      stage.appendChild(el("div", { class: "w-chain-head" }, [
        el("span", { class: "w-chain-n", text: "Incident " + (idx + 1) + " / " + incidents.length }),
        el("div", { class: "w-prompt", html: inc.t })
      ]));
      stage.appendChild(el("div", { class: "s-traffic" }, [
        V().bar("Reads", Math.round(inc.reads * 100), 100, "%"), V().bar("Writes", Math.round((1 - inc.reads) * 100), 100, "%", "warn")
      ]));
      stage.appendChild(view);
      var btns = el("div", { class: "w-options s-methods" });
      [["up", "Scale up"], ["replicas", "Add read replicas"], ["shard", "Shard by key"]].forEach(function (m) {
        btns.appendChild(el("button", { class: "w-option", "data-m": m[0], text: m[1], onclick: function () { pick(m[0], view); } }));
      });
      stage.appendChild(btns);
      stage.appendChild(simNote("load is % of one node's capacity."));
    }
    function pick(m, view) {
      if (idx >= incidents.length) return;
      var inc = incidents[idx];
      var res = loads(inc, m);
      view.innerHTML = "";
      view.appendChild(towers(res));
      if (m === inc.best) {
        api.info(inc.why[m]);
        idx++;
        if (idx < incidents.length) render();
        else api.done(inc.why[m] + "<br><br>Each method adds a different resource, suits a different load and has its own limit (slide 10).");
      } else {
        api.fail(inc.why[m]);
      }
    }
    render();
    return { solve: function () { while (idx < incidents.length) { var v = stage.querySelector(".s-scale-view"); pick(incidents[idx].best, v); } } };
  }

  /* ===== 3. Serverless capacity range (slide 11) ===== */
  function demandAt(t) { if (t >= 12 && t < 22) return 30; if (t >= 22 && t < 36) return 8; if (t >= 36 && t < 44) return 18; return 4; }
  function serverlessRun(min, max) {
    var c = min, q = 0, late = 0, tot = 0, cost = 0, series = [];
    for (var t = 0; t < 60; t++) {
      var d = demandAt(t); tot += d; late += Math.max(0, d - c);
      var want = d + q, served = Math.min(c, want); q = want - served; cost += c;
      series.push({ d: d, c: c, q: q });
      if (want > c) c = Math.min(max, c + Math.max(2, c)); else c = Math.max(min, Math.max(d, c * 0.85));
    }
    return { late: Math.round(100 * late / tot), cost: Math.round(cost / 10), series: series };
  }
  function serverless(root, cfg, api) {
    var min = 1, max = 16;
    var chart = el("div", { class: "s-chart" });
    var metrics = el("div", { class: "s-metrics" });
    function svg(series, maxV) {
      var W = 600, H = 180, n = series.length;
      function x(i) { return i / (n - 1) * W; }
      function y(v) { return H - v / maxV * H; }
      var dPath = series.map(function (p, i) { return (i ? "L" : "M") + x(i).toFixed(1) + "," + y(p.d).toFixed(1); }).join("");
      var cPath = series.map(function (p, i) { return (i ? "L" : "M") + x(i).toFixed(1) + "," + y(p.c).toFixed(1); }).join("");
      return '<svg viewBox="0 0 ' + W + " " + (H + 4) + '" preserveAspectRatio="none" role="img" aria-label="Demand and capacity over time">' +
        '<line x1="0" x2="' + W + '" y1="' + y(max) + '" y2="' + y(max) + '" class="s-max"/>' +
        '<path d="' + dPath + '" class="s-demand"/><path d="' + cPath + '" class="s-cap"/></svg>';
    }
    function run(show) {
      var r = serverlessRun(min, max);
      chart.innerHTML = svg(r.series, 66);
      metrics.innerHTML = "";
      metrics.appendChild(V().bar("Requests delayed", r.late, 50, "%", r.late <= cfg.maxLate ? "ok" : "bad"));
      metrics.appendChild(V().bar("Simulated cost", r.cost, 130, " credits", r.cost <= cfg.budget ? "ok" : "bad"));
      if (!show) return r;
      var ok = r.late <= cfg.maxLate && r.cost <= cfg.budget;
      if (ok) api.done("Minimum " + min + " and maximum " + max + " meet both targets (other settings can too). A higher <b>minimum</b> answers sudden demand faster but raises baseline cost; a <b>maximum</b> that is too low makes requests queue at the limit (slide 11).");
      else if (r.late > cfg.maxLate && max < 32) api.fail("Requests queue at the upper limit: the burst needs more than " + max + " capacity units. Raise the maximum.");
      else if (r.late > cfg.maxLate) api.fail("Capacity starts too low and grows too slowly when the burst hits. The minimum affects how quickly the service responds to sudden demand.");
      else api.fail("Fast, but the baseline cost is too high: a large minimum is paid for even when traffic is quiet.");
      return r;
    }
    var mins = [0.5, 1, 2, 4, 8, 12, 16].map(function (v) { return { t: String(v), v: v }; });
    var maxs = [8, 16, 24, 32, 48, 64].map(function (v) { return { t: String(v), v: v }; });
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("div", { class: "s-sliders" }, [
      el("div", {}, [el("b", { text: "Minimum capacity" }), V().segmented(mins, min, function (v) { min = v; run(false); }, "Minimum")]),
      el("div", {}, [el("b", { text: "Maximum capacity" }), V().segmented(maxs, max, function (v) { max = v; run(false); }, "Maximum")])
    ]));
    root.appendChild(el("details", { class: "sb-rules" }, [el("summary", { text: "How the simulation works" }), el("ul", {}, [
      "Demand over 60 steps: 4 units at rest, a burst to 30, a quieter period of 8, a second burst to 18.",
      "Capacity starts at the minimum. While demand (plus any queue) exceeds capacity, capacity grows by max(2, current capacity) each step, never above the maximum.",
      "When demand falls, capacity shrinks by 15% per step, never below the minimum or current demand.",
      "Delayed requests = demand that arrives while capacity is lower than demand. Cost = total capacity used ÷ 10 (invented credits).",
      "Several settings can meet both targets. The lesson is the trade-off, not one magic number."
    ].map(function (t) { return el("li", { text: t }); }))]));
    root.appendChild(el("div", { class: "s-legend" }, [el("span", { class: "lg-d", text: "Demand" }), el("span", { class: "lg-c", text: "Capacity" }), el("span", { class: "lg-m", text: "Maximum" })]));
    root.appendChild(chart); root.appendChild(metrics);
    root.appendChild(el("div", { class: "w-actions" }, [simNote("demand with two bursts; capacity units are invented for the game."), runBtn("Run burst load test", function () { run(true); })]));
    run(false);
    return {
      solve: function () {
        root.querySelectorAll(".s-sliders .segmented")[0].querySelectorAll("button")[4].click();
        root.querySelectorAll(".s-sliders .segmented")[1].querySelectorAll("button")[3].click();
        run(true);
      }
    };
  }

  /* ===== 4. Connection pools (slide 12) ===== */
  function pool(root, cfg, api) {
    var s = { pool: false, size: 25, shortReport: false };
    var out = el("div", { class: "s-metrics" });
    function model() {
      var N = 300, LIMIT = 100, Q = 25, SETUP = 30;
      if (!s.pool) {
        var ok = Math.min(N, LIMIT - (s.shortReport ? 0 : 60));
        return { failed: N - ok, wait: SETUP + Q, setups: ok };
      }
      var free = s.size - (s.shortReport ? 0 : Math.round(s.size * 0.6));
      var waves = Math.ceil(N / Math.max(free, 1));
      return { failed: 0, wait: Math.round(Q * (waves + 1) / 2), setups: 0, free: free };
    }
    function render() {
      var m = model();
      out.innerHTML = "";
      out.appendChild(V().bar("Failed requests", m.failed, 300, "", m.failed ? "bad" : "ok"));
      out.appendChild(V().bar("Average wait", m.wait, 200, " ms", m.wait <= cfg.maxWait ? "ok" : "bad"));
      out.appendChild(V().bar("New connections opened", m.setups, 300, "", m.setups ? "warn" : "ok"));
      return m;
    }
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("div", { class: "s-sliders" }, [
      el("div", {}, [el("b", { text: "Connections" }), V().segmented([{ t: "Open new each time", v: false }, { t: "Share a pool (proxy)", v: true }], false, function (v) { s.pool = v; render(); })]),
      el("div", {}, [el("b", { text: "Pool size" }), V().segmented([25, 50, 75, 100].map(function (v) { return { t: String(v), v: v }; }), 25, function (v) { s.size = v; render(); })]),
      el("div", {}, [el("b", { text: "Monthly report" }), V().segmented([{ t: "One long transaction", v: false }, { t: "Short transactions", v: true }], false, function (v) { s.shortReport = v; render(); })])
    ]));
    root.appendChild(el("details", { class: "sb-rules" }, [el("summary", { text: "How the simulation works" }), el("ul", {}, [
      "300 requests arrive at once. The database allows at most 100 open connections. Each query takes 25 ms; opening a new connection adds 30 ms.",
      "Without a pool, every request opens its own connection: requests beyond the free connections fail.",
      "With a pool, requests reuse its connections and wait in turns (waves). Average wait ≈ 25 ms × (waves + 1) ÷ 2.",
      "While the monthly report runs as one long transaction, it holds 60% of the available connections (60 of 100 without a pool).",
      "More than one setting can meet the targets."
    ].map(function (t) { return el("li", { text: t }); }))]));
    root.appendChild(out);
    root.appendChild(el("div", { class: "w-actions" }, [simNote("300 requests arrive at once; the database allows 100 open connections; each query takes 25 ms."), runBtn("Run rush hour", function () {
      var m = render();
      if (!m.failed && m.wait <= cfg.maxWait) api.done("No failures and short waits. Requests share a pool instead of each opening a connection, and short transactions stop the report from <b>holding</b> pooled connections (slide 12).");
      else if (m.failed) api.fail("Requests failed: a database limits how many connections can stay open at once, and opening each one takes time. Let requests share a pool.");
      else if (!s.shortReport) api.fail("Nothing fails, but requests wait: the long report transaction holds most pooled connections and makes other requests wait.");
      else api.fail("Still too slow: the pool is too small for 300 requests. Increase the pool size (it cannot exceed the 100-connection limit).");
    })]));
    render();
    return { solve: function () { s.pool = true; s.size = 75; s.shortReport = true; root.querySelector(".w-submit").click(); } };
  }

  /* ===== 5. Replication lag (slide 13) ===== */
  function lag(root, cfg, api) {
    var saved = false, remaining = 0, timer = null;
    var prim = el("div", { class: "s-db" }), repl = el("div", { class: "s-db" });
    var routeBox = el("div");
    function show() {
      prim.innerHTML = ""; repl.innerHTML = "";
      prim.appendChild(img("objects/w6-tower-watch")); repl.appendChild(img("database/join-portals"));
      prim.appendChild(el("b", { text: "Primary" })); repl.appendChild(el("b", { text: "Read replica" }));
      prim.appendChild(el("span", { class: "s-val", text: "Price: " + (saved ? 7 : 5) + " coins" }));
      repl.appendChild(el("span", { class: "s-val" + (saved && remaining > 0 ? " stale" : ""), text: "Price: " + (saved && remaining <= 0 ? 7 : 5) + " coins" }));
      repl.appendChild(el("small", { text: saved ? (remaining > 0 ? "Replication lag: applying in " + remaining + " s" : "Up to date") : "Up to date" }));
    }
    var saveBtn = el("button", { class: "btn btn-small", onclick: save }, [el("span", { text: "Save new price: 7 coins" })]);
    function save() {
      if (saved) return;
      saved = true; remaining = 6; saveBtn.disabled = true; show();
      api.info("The primary confirmed the update at once. The replica has not applied it yet: that gap is <b>replication lag</b>. Now route the reads below.");
      timer = setInterval(function () { remaining--; show(); if (remaining <= 0) clearInterval(timer); }, 1000);
      routeBox.hidden = false;
    }
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("div", { class: "s-dbs" }, [prim, el("span", { class: "v-arrow", text: "⟶ async ⟶" }), repl]));
    root.appendChild(el("div", { class: "w-actions" }, [simNote("asynchronous replication with a 6-second lag."), saveBtn]));
    routeBox.hidden = true;
    root.appendChild(routeBox);
    show();
    var inner = NEXUS.widgets.decide(routeBox, {
      prompt: "Three reads arrive <b>while the replica is still behind</b>. Where should each go?",
      buckets: ["Primary", "Read replica"],
      items: cfg.items,
      submit: "Route the reads",
      doneWhy: cfg.doneWhy
    }, api);
    return { solve: function () { save(); inner.solve(); } };
  }

  /* ===== 6. Majority voting and network partitions (slide 15) ===== */
  function quorum(root, cfg, api) {
    var links = { AB: true, AC: true, BC: true };
    var step = 0;
    var steps = [
      { t: "Cut the links so that <b>Node C</b> is isolated from A and B (tap a link to cut or repair it).", check: function () { return !links.AC && !links.BC && links.AB; } },
      { t: "A write arrives at <b>isolated Node C</b>. Predict: will it commit?", predict: "C", answer: false },
      { t: "A write arrives at <b>Node A</b>, still connected to B. Predict: will it commit?", predict: "A", answer: true }
    ];
    var diagram = el("div", { class: "s-quorum" });
    var task = el("div", { class: "s-task" });
    function votes(node) {
      var group = [node];
      ["A", "B", "C"].forEach(function (o) { if (o !== node && links[[node, o].sort().join("")]) group.push(o); });
      return group.length;
    }
    function draw() {
      var pos = { A: [150, 30], B: [40, 190], C: [260, 190] };
      var svg = '<svg viewBox="0 0 300 240" role="img" aria-label="Three voting replicas">';
      Object.keys(links).forEach(function (k) {
        var a = pos[k[0]], b = pos[k[1]];
        svg += '<line data-link="' + k + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" class="s-link ' + (links[k] ? "up" : "down") + '"/>';
      });
      Object.keys(pos).forEach(function (n) {
        svg += '<g class="s-node"><circle cx="' + pos[n][0] + '" cy="' + pos[n][1] + '" r="26"/><text x="' + pos[n][0] + '" y="' + (pos[n][1] + 7) + '">' + n + "</text></g>";
      });
      diagram.innerHTML = svg + "</svg>";
      var btns = el("div", { class: "s-link-btns" }, Object.keys(links).map(function (k) {
        return el("button", { class: "w-chip", "aria-pressed": String(!links[k]), text: (links[k] ? "Cut " : "Repair ") + k[0] + "–" + k[1], onclick: function () { links[k] = !links[k]; draw(); renderTask(); } });
      }));
      diagram.appendChild(btns);
    }
    function renderTask() {
      task.innerHTML = "";
      if (step >= steps.length) return;
      var s = steps[step];
      task.appendChild(el("div", { class: "w-prompt", html: "<b>Task " + (step + 1) + "/3.</b> " + s.t }));
      if (s.check) {
        task.appendChild(el("button", { class: "btn btn-small btn-primary", onclick: function () {
          if (s.check()) { api.info("Partition created: A and B can still talk; C is alone."); step++; renderTask(); }
          else api.fail("Not yet: only the links that touch C should be cut, and A–B must stay connected.");
        } }, [el("span", { text: "Done cutting" })]));
      } else {
        ["Commits", "Cannot commit"].forEach(function (label, i) {
          task.appendChild(el("button", { class: "w-option", text: label, onclick: function () { predict(i === 0); } }));
        });
      }
    }
    function predict(yes) {
      var s = steps[step], v = votes(s.predict);
      var actual = v >= 2;
      var obs = "Node " + s.predict + " reaches " + v + " of 3 votes → " + (actual ? "<b>write committed</b>." : "<b>write rejected</b>.");
      if (yes !== s.answer) { api.fail(obs + " A leader needs a <b>majority</b> (2 of 3) to commit."); return; }
      step++;
      if (step < steps.length) { api.info(obs); renderTask(); }
      else api.done(obs + " The two connected replicas can elect a leader and keep committing; the isolated replica cannot approve a write on its own (slide 15).");
    }
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("div", { class: "s-quorum-wrap" }, [diagram, task]));
    root.appendChild(simNote("a simplified voting group of three replicas."));
    draw(); renderTask();
    return { solve: function () { links = { AB: true, AC: false, BC: false }; draw(); renderTask(); task.querySelector("button").click(); predict(false); predict(true); } };
  }

  /* ===== 7. Network access and permissions (slide 20) ===== */
  function gatekeeper(root, cfg, api) {
    var c = { placement: "public", app: false, analystPath: "direct", analystPerm: "readAll", writeAcct: "shared" };
    var REQ = [
      { t: "App server writes a new order", expect: true },
      { t: "Analyst (approved path) reads the <b>stations</b> table", expect: true },
      { t: "Analyst (approved path) reads the <b>staff salaries</b> table", expect: false },
      { t: "Analyst account tries to DELETE station records", expect: false },
      { t: "Unknown computer on the internet connects", expect: false },
      { t: "Analyst connects from home, bypassing the approved path", expect: false }
    ];
    function outcome(i) {
      var priv = c.placement === "private";
      switch (i) {
        case 0: return priv ? c.app : true;
        case 1: return (priv ? c.analystPath === "vpn" : true) && c.analystPerm !== "none";
        case 2: return (priv ? c.analystPath === "vpn" : true) && (c.analystPerm === "readAll" || c.analystPerm === "rwAll");
        case 3: return (priv ? c.analystPath === "vpn" : true) && (c.analystPerm === "rwAll" || c.writeAcct === "shared");
        case 4: return !priv;
        case 5: return !priv || c.analystPath === "direct";
      }
    }
    var table = el("div", { class: "s-gate-table" });
    function render(showMatch) {
      table.innerHTML = "";
      REQ.forEach(function (r, i) {
        var got = outcome(i), match = got === r.expect;
        table.appendChild(el("div", { class: "s-gate-row" + (showMatch ? (match ? " is-right" : " is-wrong") : "") }, [
          el("span", { html: r.t }),
          el("b", { class: got ? "allow" : "block", text: got ? "Allowed" : "Blocked" }),
          showMatch ? el("small", { text: match ? "matches policy" : (r.expect ? "should be allowed" : "should be blocked") }) : null
        ]));
      });
    }
    function seg(label, key, opts) {
      return el("div", {}, [el("b", { text: label }), V().segmented(opts, c[key], function (v) { c[key] = v; render(false); })]);
    }
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("div", { class: "s-sliders s-gate" }, [
      el("h4", { text: "Network rules" }),
      seg("Database placement", "placement", [{ t: "Public internet", v: "public" }, { t: "Private network", v: "private" }]),
      seg("Approved app servers", "app", [{ t: "Not allowed", v: false }, { t: "Allowed", v: true }]),
      seg("Remote analysts connect", "analystPath", [{ t: "Directly from anywhere", v: "direct" }, { t: "Through an approved access path", v: "vpn" }]),
      el("h4", { text: "Account permissions" }),
      seg("Analyst account", "analystPerm", [{ t: "Read all tables", v: "readAll" }, { t: "Read only the stations data", v: "readStations" }, { t: "Read & write all", v: "rwAll" }]),
      seg("Writes", "writeAcct", [{ t: "Everyone shares one admin account", v: "shared" }, { t: "Separate account for writes", v: "separate" }])
    ]));
    root.appendChild(table);
    root.appendChild(el("div", { class: "w-actions" }, [simNote(), runBtn("Send test traffic", function () {
      render(true);
      var bad = REQ.filter(function (r, i) { return outcome(i) !== r.expect; }).length;
      if (!bad) api.done("Every request matches the policy: a private network with approved paths, least-privilege read access for analysts, and a separate account for writes. Note that the database still checks permissions after a connection succeeds (slide 20).");
      else api.fail(bad + " request" + (bad > 1 ? "s do" : " does") + " not match the policy. Network rules decide who can connect; account permissions decide what they can do once connected.");
    })]));
    render(false);
    return { solve: function () { c = { placement: "private", app: true, analystPath: "vpn", analystPerm: "readStations", writeAcct: "separate" }; root.querySelector(".w-submit").click(); } };
  }

  /* ===== 8. Recovery clock: RPO / RTO (slides 18–19) ===== */
  function toMin(hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; }
  function recoveryClock(root, cfg, api) {
    var chosen = cfg.scenarios.map(function () { return null; });
    var boxes = [];
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    cfg.scenarios.forEach(function (sc, si) {
      var timeline = el("div", { class: "s-timeline" });
      var res = el("div", { class: "s-report" });
      var opts = el("div", { class: "w-options" });
      sc.options.forEach(function (o, oi) {
        opts.appendChild(el("button", { class: "w-option", html: o.t, onclick: function () {
          chosen[si] = oi;
          opts.querySelectorAll("button").forEach(function (b, k) { b.classList.toggle("picked", k === oi); });
          draw(si);
        } }));
      });
      var box = el("div", { class: "s-scenario" }, [
        el("h4", { html: sc.title }),
        el("p", { html: sc.t + " <b>Targets: RPO ≤ " + sc.rpo + " min · RTO ≤ " + sc.rto + " min.</b>" }),
        opts, timeline, res
      ]);
      boxes.push({ timeline: timeline, res: res });
      root.appendChild(box);
    });
    function evaluate(si) {
      var sc = cfg.scenarios[si], o = sc.options[chosen[si]];
      if (o.impossible) return { impossible: true, why: o.why };
      var loss = toMin(sc.failure) - toMin(o.point), down = toMin(o.resume) - toMin(sc.detected || sc.failure);
      return { loss: loss, down: down, okP: loss <= sc.rpo, okT: down <= sc.rto, why: o.why };
    }
    function draw(si) {
      var sc = cfg.scenarios[si], b = boxes[si], e = evaluate(si);
      if (e.impossible) { b.timeline.innerHTML = ""; b.res.className = "s-report bad"; b.res.innerHTML = e.why; return; }
      var o = sc.options[chosen[si]];
      var t0 = Math.min(toMin(o.point), toMin(sc.failure)) - 5, t1 = toMin(o.resume) + 5;
      function x(t) { return ((toMin(t) - t0) / (t1 - t0) * 100).toFixed(1) + "%"; }
      b.timeline.innerHTML =
        '<div class="s-tl-bar"><span class="s-tl-loss" style="left:' + x(o.point) + ";width:calc(" + x(sc.failure) + " - " + x(o.point) + ')"></span>' +
        '<span class="s-tl-down" style="left:' + x(sc.detected || sc.failure) + ";width:calc(" + x(o.resume) + " - " + x(sc.detected || sc.failure) + ')"></span>' +
        '<i style="left:' + x(o.point) + '" class="m-point"><em>Recovery point ' + o.point + "</em></i>" +
        '<i style="left:' + x(sc.failure) + '" class="m-fail"><em>Failure ' + sc.failure + "</em></i>" +
        '<i style="left:' + x(o.resume) + '" class="m-resume"><em>Service back ' + o.resume + "</em></i></div>";
      b.res.className = "s-report " + (e.okP && e.okT ? "ok" : "bad");
      b.res.innerHTML = "Data lost: <b>" + e.loss + " min</b> (RPO " + sc.rpo + ") " + (e.okP ? "✓" : "✗") +
        " · Downtime: <b>" + e.down + " min</b> (RTO " + sc.rto + ") " + (e.okT ? "✓" : "✗");
    }
    root.appendChild(el("div", { class: "w-actions" }, [simNote("times and options are a teaching scenario."), runBtn("Run both recoveries", function () {
      if (chosen.some(function (c) { return c === null; })) { api.info("Choose a recovery option for each scenario first."); return; }
      var all = cfg.scenarios.map(function (_, si) { draw(si); return evaluate(si); });
      var bad = all.filter(function (e) { return e.impossible || !e.okP || !e.okT; });
      if (!bad.length) api.done(all.map(function (e) { return e.why; }).join("<br>"));
      else api.fail(bad.map(function (e) { return e.why; }).join("<br>"));
    })]));
    return { solve: function () {
      cfg.scenarios.forEach(function (sc, si) { var i = sc.options.findIndex(function (o) { return o.best; }); root.querySelectorAll(".s-scenario")[si].querySelectorAll(".w-option")[i].click(); });
      root.querySelector(".w-submit").click();
    } };
  }

  /* ===== 9. Partition keys and hot partitions (slides 23–25) ===== */
  function partitions(root, cfg, api) {
    var s = { key: "date", sort: "none", doubled: false };
    var LIMIT = 1000, RATE = 2000;
    var out = el("div", { class: "s-parts" });
    var summary = el("div", { class: "s-report" });
    function distribution() {
      var n = s.doubled ? 16 : 8, arr = [];
      for (var i = 0; i < n; i++) arr.push(0);
      if (s.key === "date") arr[3] = RATE;
      else if (s.key === "region") { [0.55, 0.25, 0.12, 0.08].forEach(function (f, i) { arr[i * 2] = RATE * f; }); }
      else arr = arr.map(function () { return RATE / n; });
      return arr;
    }
    function render() {
      var arr = distribution(), throttled = 0;
      out.innerHTML = "";
      arr.forEach(function (v, i) {
        var over = Math.max(0, v - LIMIT); throttled += over;
        var cls = v > LIMIT ? "bad" : v > 700 ? "warn" : "ok";
        out.appendChild(el("div", { class: "s-part " + cls }, [
          el("div", { class: "s-gauge" }, [el("span", { style: "height:" + Math.min(100, v / LIMIT * 100) + "%" })]),
          el("small", { text: "P" + (i + 1) }), el("b", { text: Math.round(v) + (v > LIMIT ? "⚠" : "") })
        ]));
      });
      summary.className = "s-report " + (throttled ? "bad" : "ok");
      summary.innerHTML = throttled ? "<b>" + Math.round(throttled) + " writes/s throttled</b> on a hot partition (" + Math.round(throttled / RATE * 100) + "% of traffic)."
        : "Writes spread evenly: <b>no throttling</b>.";
      return throttled;
    }
    function seg(label, key, opts) {
      return el("div", {}, [el("b", { text: label }), V().segmented(opts, s[key], function (v) { s[key] = v; render(); })]);
    }
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("div", { class: "s-sliders" }, [
      seg("Partition key (routing crystal)", "key", [{ t: "Today's date", v: "date" }, { t: "Region (4 values)", v: "region" }, { t: "Station ID", v: "station" }]),
      seg("Sort key", "sort", [{ t: "None", v: "none" }, { t: "Report time", v: "time" }]),
      seg("Total capacity", "doubled", [{ t: "8 partitions", v: false }, { t: "Doubled: 16 partitions", v: true }])
    ]));
    root.appendChild(out); root.appendChild(summary);
    root.appendChild(el("div", { class: "w-actions" }, [simNote("2,000 writes/s at peak; each partition accepts up to 1,000 writes/s."), runBtn("Apply table design", function () {
      var thr = render();
      if (thr && s.key === "date") api.fail(s.doubled ? "More total capacity did nothing: every write still targets one key. Increasing total capacity alone may do little for a hot partition (slide 25)." : "Hot partition! With today's date as the key, all writes target the same key all day (slide 24).");
      else if (thr) api.fail("Better, but with only four regions one key still receives most writes. Use a key with many distinct values.");
      else if (s.sort !== "time") api.fail("Writes are balanced, but reports for one station must be read in time order. Use report time as the <b>sort key</b>.");
      else api.done("Station ID spreads writes, and time as the sort key keeps each station's reports in order. Trade-off: a citywide daily report now needs data from many stations (slide 24).");
    })]));
    render();
    return { solve: function () { s = { key: "station", sort: "time", doubled: false }; root.querySelector(".w-submit").click(); } };
  }

  /* ===== 10. Columnar storage and partition pruning (slides 26, 37) ===== */
  function scanBuilder(root, cfg, api) {
    var cols = [
      { n: "station_id", gb: 4, need: true }, { n: "report_time", gb: 6, need: true }, { n: "bike_count", gb: 10, need: true },
      { n: "weather", gb: 10 }, { n: "sensor_status", gb: 5 }, { n: "notes", gb: 15 }, { n: "raw_payload", gb: 50 }
    ];
    var sel = cols.map(function () { return true; });
    var range = 12, pruning = false;
    var out = el("div", { class: "s-metrics" });
    function gb() {
      var g = cols.reduce(function (a, c, i) { return a + (sel[i] ? c.gb : 0); }, 0);
      return round(g * (pruning ? range / 12 : 1), 2);
    }
    function render() {
      var g = gb(), month = round(g * 30, 1);
      out.innerHTML = "";
      out.appendChild(V().bar("Scanned per run", g, 100, " GB", g <= 5 ? "ok" : "bad"));
      out.appendChild(V().bar("Per month (30 runs)", month, 3000, " GB", month <= 150 ? "ok" : "bad"));
      out.appendChild(el("p", { class: "v-note", text: "Drop compared with a full scan: " + round((1 - month / 3000) * 100, 1) + "%" }));
    }
    var colBox = el("div", { class: "s-cols" }, cols.map(function (c, i) {
      var cb = el("input", { type: "checkbox" }); cb.checked = true;
      cb.addEventListener("change", function () { sel[i] = cb.checked; render(); });
      return el("label", { class: "s-col" }, [cb, el("span", { text: c.n }), el("small", { text: c.gb + " GB" })]);
    }));
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(el("h4", { text: "SELECT columns (columnar storage)" }));
    root.appendChild(colBox);
    root.appendChild(el("div", { class: "s-sliders" }, [
      el("div", {}, [el("b", { text: "WHERE report_date covers" }), V().segmented([{ t: "Whole year", v: 12 }, { t: "Last 3 months", v: 3 }], 12, function (v) { range = v; render(); })]),
      el("div", {}, [el("b", { text: "Table partitioned by date" }), V().segmented([{ t: "No", v: false }, { t: "Yes: prune other dates", v: true }], false, function (v) { pruning = v; render(); })])
    ]));
    root.appendChild(out);
    root.appendChild(el("div", { class: "w-actions" }, [simNote("a one-year table of 100 GB; sizes per column are invented for the exercise."), runBtn("Run the report", function () {
      render();
      var g = gb(), missing = cols.some(function (c, i) { return c.need && !sel[i]; });
      if (missing) api.fail("The report needs station_id, report_time and bike_count. Without them it cannot answer the question.");
      else if (g <= 5) api.done("5 GB per run instead of 100 GB: 150 GB a month instead of 3,000 GB, a <b>95% drop</b>. Columnar storage skips unrelated fields; partition pruning skips dates outside the filter. Fixed capacity charges may stay the same (slides 26, 37).");
      else if (!pruning || range === 12) api.fail("Still scanning every date. Filter on the partition date <b>and</b> use date partitions so the engine can skip the other months.");
      else api.fail("Still reading unrelated columns. Columnar storage only helps if you select just the columns the report needs.");
    })]));
    render();
    return { solve: function () {
      colBox.querySelectorAll("input").forEach(function (cb, i) { cb.checked = !!cols[i].need; cb.dispatchEvent(new Event("change")); });
      range = 3; pruning = true; root.querySelector(".w-submit").click();
    } };
  }

  /* ===== 11. Performance lab: throughput, p95, failure rate, unit cost (slides 38–39) ===== */
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  function benchRun(system, run) {
    var spec = system === "local" ? { p95: 420, fail: 0.002, cost: 3.0, sigma: 0.45 } : { p95: 260, fail: 0.005, cost: 4.5, sigma: 0.35 };
    var r = rng(run * 7919 + (system === "local" ? 11 : 23));
    var N = 120000, samples = [];
    for (var i = 0; i < 2000; i++) {
      var u1 = Math.max(r(), 1e-9), u2 = r();
      var z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      samples.push(Math.exp(spec.sigma * z));
    }
    var sorted = samples.slice().sort(function (a, b) { return a - b; });
    var drift = run === 1 ? 1 : 1 + (r() - 0.5) * 0.08;
    var scale = spec.p95 * drift / sorted[Math.floor(0.95 * sorted.length) - 1];
    samples = samples.map(function (x) { return x * scale; });
    sorted = sorted.map(function (x) { return x * scale; });
    var failRate = run === 1 ? spec.fail : spec.fail * (1 + (r() - 0.5) * 0.3);
    var failed = Math.round(N * failRate), ok = N - failed;
    return { samples: samples, p95: Math.round(sorted[Math.floor(0.95 * sorted.length) - 1]), failed: failed, total: N, ok: ok,
      throughput: Math.round(ok / 60), failRate: round(failed / N * 100, 2), cost: spec.cost, unit: round(spec.cost / ok * 1000, 4) };
  }
  function histogram(samples, p95) {
    var bins = 30, maxX = 700, counts = new Array(bins).fill(0);
    samples.forEach(function (s) { counts[Math.min(bins - 1, Math.floor(s / maxX * bins))]++; });
    var top = Math.max.apply(null, counts), W = 300, H = 90;
    var bars = counts.map(function (c, i) { var h = c / top * H; return '<rect x="' + (i * W / bins + 1) + '" y="' + (H - h) + '" width="' + (W / bins - 2) + '" height="' + h + '"/>'; }).join("");
    function x(v) { return Math.min(W, v / maxX * W); }
    return '<svg viewBox="0 0 300 110" role="img" aria-label="Latency distribution">' + bars +
      '<line class="s-target" x1="' + x(300) + '" x2="' + x(300) + '" y1="0" y2="' + H + '"/><line class="s-p95" x1="' + x(p95) + '" x2="' + x(p95) + '" y1="0" y2="' + H + '"/>' +
      '<text x="' + (x(300) + 3) + '" y="104" class="s-tt">300 ms target</text><text x="' + Math.min(250, x(p95) + 3) + '" y="12" class="s-tp">p95 ' + p95 + " ms</text></svg>";
  }
  function bench(root, cfg, api) {
    var run = 0, results = {};
    var grid = el("div", { class: "s-bench" });
    function card(sys) {
      var r = results[sys];
      var label = sys === "local" ? "Local server" : "Managed cloud database";
      if (!r) return el("div", { class: "s-bench-card" }, [img(sys === "local" ? "objects/storage-archive" : "objects/w6-nexus-crystal"), el("h4", { text: label }), el("p", { class: "muted", text: "Not tested yet." })]);
      var okLat = r.p95 <= 300, okFail = r.failRate < 1;
      return el("div", { class: "s-bench-card " + (okLat && okFail ? "ok" : "bad") }, [
        el("h4", { text: label }), el("div", { class: "s-hist", html: histogram(r.samples, r.p95) }),
        el("dl", {}, [
          el("dt", { text: "Throughput" }), el("dd", { text: r.throughput + " successful req/s" }),
          el("dt", { text: "p95 latency" }), el("dd", { text: r.p95 + " ms " + (okLat ? "✓" : "✗") }),
          el("dt", { text: "Failures" }), el("dd", { text: r.failed + " of " + r.total.toLocaleString("en-US") + " (" + r.failRate + "%) " + (okFail ? "✓" : "✗") }),
          el("dt", { text: "Test cost" }), el("dd", { text: r.cost.toFixed(2) + " credits*" })
        ])
      ]);
    }
    function draw() { grid.innerHTML = ""; grid.appendChild(card("local")); grid.appendChild(card("cloud")); }
    function runTest() {
      run++;
      results.local = benchRun("local", run); results.cloud = benchRun("cloud", run);
      draw();
      runBtnEl.querySelector("span").textContent = "Repeat the test (run " + (run + 1) + ")";
      if (run === 1) api.info("Both systems received 2,000 writes per second for 60 s. Read each card against the targets, then answer below. Repeating the test shows run-to-run variation.");
      questions.hidden = false;
    }
    var runBtnEl = runBtn("Run test at 2,000 writes/s", runTest);
    var questions = el("div", { hidden: true });
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    root.appendChild(grid);
    root.appendChild(el("div", { class: "w-actions" }, [simNote("run 1 reproduces the slide-39 example. *Credits are invented to practise unit cost; they are not from the slides."), runBtnEl]));
    root.appendChild(questions);
    draw();
    var inner = NEXUS.widgets.choice(questions, {
      prompt: "Targets: p95 ≤ 300 ms and fewer than 1% failures. Which system meets <b>both</b> targets in this run?",
      options: [
        { t: "Local server: it has the lower failure rate", why: "Its failure rate is lower (0.2%), but its p95 latency (420 ms) misses the 300 ms target. Both targets must hold." },
        { t: "Managed cloud database", ok: true, why: "260 ms p95 and 0.5% failures meet both targets. Next step from the slide: repeat the test and compare costs." },
        { t: "Neither system", why: "Check again: 260 ms ≤ 300 ms and 0.5% < 1%." },
        { t: "Both systems", why: "The local p95 of 420 ms exceeds 300 ms." }
      ]
    }, api);
    return { solve: function () { runTest(); inner.solve(); } };
  }

  NEXUS.sims = { zones: zones, scaling: scaling, serverless: serverless, serverlessRun: serverlessRun, pool: pool, lag: lag, quorum: quorum,
    gatekeeper: gatekeeper, recoveryClock: recoveryClock, partitions: partitions, scanBuilder: scanBuilder, bench: bench, benchRun: benchRun };
})();
