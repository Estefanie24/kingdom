/* The Sharded Kingdom – engine/visuals.js
 * Small diagram builders for the "Learn" step: course tables, flows, art cards,
 * plus unscored interactive explorers.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var el = function () { return NEXUS.ui.el.apply(null, arguments); };
  var img = function (id, alt, cls) { return NEXUS.ui.img(id, alt, cls); };

  function slideTable(cfg) {
    var head = el("tr", {}, cfg.head.map(function (h) { return el("th", { html: h }); }));
    var body = cfg.rows.map(function (r) { return el("tr", {}, r.map(function (c, i) { return el(i ? "td" : "th", { html: c, scope: i ? null : "row" }); })); });
    return el("figure", { class: "v-table" }, [
      el("div", { class: "v-table-scroll" }, [el("table", {}, [el("thead", {}, [head]), el("tbody", {}, body)])]),
      el("figcaption", { text: cfg.caption || "" })
    ]);
  }

  function flow(cfg) {
    var items = [];
    cfg.nodes.forEach(function (n, i) {
      if (i) items.push(el("span", { class: "v-arrow", "aria-hidden": "true", text: n.arrow || "→" }));
      items.push(el("div", { class: "v-node" + (n.hot ? " hot" : "") }, [
        n.img ? img(n.img) : null, el("b", { html: n.t }), n.s ? el("small", { html: n.s }) : null
      ]));
    });
    return el("figure", { class: "v-flow" }, [el("div", { class: "v-flow-row" }, items), cfg.caption ? el("figcaption", { html: cfg.caption }) : null]);
  }

  function art(cfg) {
    return el("figure", { class: "v-art" }, [
      el("div", { class: "v-art-imgs" }, cfg.imgs.map(function (x) {
        return el("div", { class: "v-art-item" }, [img(x.img, x.label), el("span", { class: "v-tag", html: x.label })]);
      })),
      cfg.caption ? el("figcaption", { html: cfg.caption }) : null
    ]);
  }

  function bar(label, value, max, unit, cls) {
    var pct = Math.max(0, Math.min(100, value / max * 100));
    return el("div", { class: "v-bar " + (cls || "") }, [
      el("span", { class: "v-bar-label", html: label }),
      el("span", { class: "v-bar-track" }, [el("span", { class: "v-bar-fill", style: "width:" + pct + "%" })]),
      el("span", { class: "v-bar-val", text: value + (unit || "") })
    ]);
  }

  function segmented(options, value, onChange, label) {
    var btns = options.map(function (o) {
      return el("button", { "aria-pressed": String(o.v === value), text: o.t, onclick: function () {
        btns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        this.setAttribute("aria-pressed", "true"); onChange(o.v);
      } });
    });
    return el("div", { class: "segmented", role: "group", "aria-label": label || "" }, btns);
  }

  /* ---------- Explorers (unscored, Learn step) ---------- */
  var explorers = {
    latency: function () {
      var out = el("div", { class: "v-bars" });
      var dist = 1;
      var opts = [{ t: "Same campus", v: 1 }, { t: "Nearby region", v: 20 }, { t: "Other continent", v: 150 }];
      function render() {
        out.innerHTML = "";
        out.appendChild(bar("Engine work", 3, 160, " ms"));
        out.appendChild(bar("Network round trip", dist, 160, " ms", "warn"));
        out.appendChild(bar("<b>App waits</b>", 3 + dist, 160, " ms", "total"));
      }
      render();
      return el("div", { class: "v-explorer" }, [
        el("p", { class: "v-ex-title", text: "Try it: move the database further from the app" }),
        segmented(opts, 1, function (v) { dist = v; render(); }, "Distance"), out,
        el("p", { class: "v-note", text: "Simulated values. The engine is equally fast in every case; only travel time changes." })
      ]);
    },

    syncAsync: function () {
      var mode = "sync", link = true;
      var out = el("div", { class: "v-result" });
      function render() {
        var html;
        if (mode === "sync") {
          html = link ? "Write waits for the remote replica: <b>2 ms local + 80 ms round trip = 82 ms</b>. Both copies have the change."
                      : "<b>Write stops.</b> The required replica cannot confirm, so the primary cannot commit. Data is protected, but the app is blocked.";
        } else {
          html = link ? "Write confirmed locally in <b>2 ms</b>. The replica applies it a moment later (replication lag)."
                      : "Write confirmed in <b>2 ms</b>, but the remote copy is behind. <b>If the primary fails now, recent changes may be lost.</b>";
        }
        out.className = "v-result " + ((mode === "sync" && !link) ? "bad" : (mode === "async" && !link) ? "warn" : "ok");
        out.innerHTML = html;
      }
      render();
      return el("div", { class: "v-explorer" }, [
        el("p", { class: "v-ex-title", text: "Try it: change the mode and break the link" }),
        el("div", { class: "v-controls" }, [
          segmented([{ t: "Synchronous", v: "sync" }, { t: "Asynchronous", v: "async" }], "sync", function (v) { mode = v; render(); }, "Mode"),
          segmented([{ t: "Link up", v: true }, { t: "Link down", v: false }], true, function (v) { link = v; render(); }, "Network link")
        ]), out,
        el("p", { class: "v-note", text: "Simulated timings for illustration." })
      ]);
    },

    spike: function () {
      var cap = 40;
      var out = el("div", { class: "v-bars" });
      var caps = [{ t: "40 /s", v: 40 }, { t: "500 /s", v: 500 }, { t: "2,000 /s", v: 2000 }];
      function render() {
        var clear = 2000 / cap;
        out.innerHTML = "";
        out.appendChild(bar("Average arrival rate", 33.3, 2000, " writes/s"));
        out.appendChild(bar("Burst: all stations at once", 2000, 2000, " writes", "warn"));
        out.appendChild(bar("Server capacity", cap, 2000, " writes/s"));
        out.appendChild(el("div", { class: "v-result " + (clear <= 1 ? "ok" : clear <= 5 ? "warn" : "bad"), html:
          "Time to clear one burst of 2,000 writes: <b>" + (Math.round(clear * 10) / 10) + " s</b>" +
          (clear > 30 ? ". The queue barely empties before the next minute's reports arrive." : "") }));
      }
      render();
      return el("div", { class: "v-explorer" }, [
        el("p", { class: "v-ex-title", text: "Try it: size the server" }),
        segmented(caps, 40, function (v) { cap = v; render(); }, "Capacity"), out
      ]);
    },

    shuffle: function () {
      var combine = false;
      var out = el("div", { class: "v-bars" });
      var workers = [{ n: "Worker 1", r: 70 }, { n: "Worker 2", r: 10 }, { n: "Worker 3", r: 10 }, { n: "Worker 4", r: 10 }];
      function render() {
        out.innerHTML = "";
        workers.forEach(function (w) { out.appendChild(bar(w.n + " records", w.r, 70, "k", w.r > 40 ? "warn" : "")); });
        var moved = combine ? 0.4 : 75;
        out.appendChild(el("div", { class: "v-result " + (combine ? "ok" : "warn"), html:
          "Data sent over the network for the shuffle: <b>" + moved + " MB</b>" +
          (combine ? " (each worker sends only a sum and count per station)." : " (raw records move to the worker that owns each station).") +
          "<br>Worker 1 still holds most records: <b>data skew</b> from a few busy stations." }));
      }
      render();
      return el("div", { class: "v-explorer" }, [
        el("p", { class: "v-ex-title", text: "Try it: group 100k reports by station" }),
        segmented([{ t: "Send raw records", v: false }, { t: "Local totals first", v: true }], false, function (v) { combine = v; render(); }, "Strategy"),
        out, el("p", { class: "v-note", text: "Simulated sizes for illustration." })
      ]);
    }
  };

  NEXUS.visuals = { slideTable: slideTable, flow: flow, art: art, bar: bar, segmented: segmented, explorers: explorers };
})();
