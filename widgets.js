/* The Sharded Kingdom – engine/widgets.js
 * Reusable practice widgets. Each widget is created with
 *   NEXUS.widgets[type](container, cfg, api)
 * and reports through the mission api:
 *   api.fail(html)   – a wrong attempt (counted for scoring) with an explanation
 *   api.info(html)   – neutral feedback, not counted
 *   api.done(html)   – the part is solved
 * Every widget returns { solve() } which performs the correct actions through
 * the same handlers a player uses (used by the automated tests).
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var el = function () { return NEXUS.ui.el.apply(null, arguments); };

  /** Deterministic order (same every time for the same text), so the position
   *  of the right answer carries no pattern a guesser could exploit. */
  function seededOrder(n, key) {
    var h = 2166136261;
    for (var i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    var idx = [];
    for (var k = 0; k < n; k++) idx.push(k);
    for (var j = n - 1; j > 0; j--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; var r = h % (j + 1); var t = idx[j]; idx[j] = idx[r]; idx[r] = t; }
    return idx;
  }

  function submitButton(label, onClick) {
    return el("button", { class: "btn btn-primary btn-small w-submit", onclick: onClick }, [el("span", { text: label || "Submit" })]);
  }

  /* ---------- choice: one correct option ---------- */
  function choice(root, cfg, api) {
    var buttons = [];
    root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt || "" }));
    var list = el("div", { class: "w-options" });
    cfg.options.forEach(function (o, i) {
      var b = el("button", { class: "w-option", "data-i": i, html: o.t, onclick: function () { pick(i); } });
      buttons.push(b); list.appendChild(b);
    });
    root.appendChild(list);
    function pick(i) {
      var o = cfg.options[i], b = buttons[i];
      if (b.disabled) return;
      if (o.ok) {
        b.classList.add("correct");
        buttons.forEach(function (x) { x.disabled = true; });
        api.done(o.why);
      } else {
        b.classList.add("wrong"); b.disabled = true;
        api.fail(o.why);
      }
    }
    return { solve: function () { cfg.options.forEach(function (o, i) { if (o.ok) pick(i); }); } };
  }

  /* ---------- decide: several items, each with its own options ----------
   * cfg.items: [{ t, options: [labels] | uses cfg.buckets, answer: index, why }]
   * "classify" is the same widget with shared buckets.                      */
  function decide(root, cfg, api) {
    var state = cfg.items.map(function () { return null; });
    var rows = [];
    if (cfg.prompt) root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    var list = el("div", { class: "w-decide" + (cfg.buckets ? " w-classify" : "") });
    cfg.items.forEach(function (item, i) {
      var opts = item.options || cfg.buckets;
      // own options are shuffled; shared buckets keep their order
      var orderIdx = item.options ? seededOrder(opts.length, item.t) : opts.map(function (_, k) { return k; });
      var btns = [];
      orderIdx.forEach(function (j) {
        btns[j] = el("button", { class: "w-chip", "aria-pressed": "false", text: opts[j], onclick: function () { set(i, j); } });
      });
      var ordered = orderIdx.map(function (j) { return btns[j]; });
      var mark = el("span", { class: "w-mark", "aria-hidden": "true" });
      var why = el("div", { class: "w-why", hidden: true });
      var row = el("div", { class: "w-row" }, [
        el("div", { class: "w-row-text" }, [mark, el("span", { html: item.t })]),
        el("div", { class: "w-chips", role: "group" }, ordered),
        why
      ]);
      rows.push({ row: row, btns: btns, why: why, locked: false });
      list.appendChild(row);
    });
    root.appendChild(list);
    var msg = el("div", { class: "w-msg", "aria-live": "polite" });
    root.appendChild(el("div", { class: "w-actions" }, [msg, submitButton(cfg.submit || "Check my answers", check)]));

    function set(i, j) {
      if (rows[i].locked) return;
      state[i] = j;
      rows[i].btns.forEach(function (b, k) { b.setAttribute("aria-pressed", k === j ? "true" : "false"); });
      rows[i].row.classList.remove("is-wrong");
      rows[i].why.hidden = true;
      msg.textContent = "";
    }
    function check() {
      if (state.some(function (s) { return s === null; })) { msg.textContent = "Choose an answer for every item first."; return; }
      var wrong = [];
      cfg.items.forEach(function (item, i) {
        var r = rows[i];
        if (state[i] === item.answer) {
          r.locked = true; r.row.classList.add("is-right"); r.row.classList.remove("is-wrong");
          r.btns.forEach(function (b) { b.disabled = true; });
        } else {
          wrong.push(i); r.row.classList.add("is-wrong");
          r.why.innerHTML = item.why || "Not quite: think about the course rule for this case.";
          r.why.hidden = false;
        }
      });
      if (!wrong.length) api.done(cfg.doneWhy || "All correct.");
      else api.fail(wrong.length + " of " + cfg.items.length + " need another look. Read the notes under the highlighted items, then try again.");
    }
    return { solve: function () { cfg.items.forEach(function (item, i) { set(i, item.answer); }); check(); } };
  }

  /* ---------- order: arrange steps ---------- */
  function order(root, cfg, api) {
    var current = (cfg.start || cfg.steps.map(function (_, i) { return i; }).reverse()).slice();
    if (cfg.prompt) root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    var list = el("ol", { class: "w-order" });
    root.appendChild(list);
    root.appendChild(el("div", { class: "w-actions" }, [el("div", { class: "w-msg" }), submitButton("Check the order", check)]));

    function move(pos, d) {
      var t = pos + d;
      if (t < 0 || t >= current.length) return;
      var x = current[pos]; current[pos] = current[t]; current[t] = x;
      render();
    }
    function render(marks) {
      list.innerHTML = "";
      current.forEach(function (stepIndex, pos) {
        var cls = marks ? (marks[pos] ? " is-right" : " is-wrong") : "";
        list.appendChild(el("li", { class: "w-step" + cls }, [
          el("span", { class: "w-step-n", text: String(pos + 1) }),
          el("span", { class: "w-step-t", html: cfg.steps[stepIndex] }),
          el("span", { class: "w-step-btns" }, [
            el("button", { class: "w-arrow", "aria-label": "Move up", text: "▲", disabled: pos === 0, onclick: function () { move(pos, -1); } }),
            el("button", { class: "w-arrow", "aria-label": "Move down", text: "▼", disabled: pos === current.length - 1, onclick: function () { move(pos, 1); } })
          ])
        ]));
      });
    }
    function check() {
      var marks = current.map(function (s, pos) { return s === pos; });
      render(marks);
      if (marks.every(Boolean)) api.done(cfg.why);
      else api.fail("Steps marked in red are in the wrong place. " + (cfg.hint || ""));
    }
    render();
    return { solve: function () { current = cfg.steps.map(function (_, i) { return i; }); check(); } };
  }

  /* ---------- numeric: calculations with tolerance ---------- */
  function parseNum(v) {
    var s = String(v).trim().replace(/\s/g, "").replace(/,/g, "");
    if (!/^-?\d*\.?\d+(e-?\d+)?$/i.test(s)) return NaN;
    return parseFloat(s);
  }
  function numeric(root, cfg, api) {
    if (cfg.prompt) root.appendChild(el("div", { class: "w-prompt", html: cfg.prompt }));
    var inputs = [];
    var grid = el("div", { class: "w-numeric" });
    cfg.fields.forEach(function (f, i) {
      var input = el("input", { inputmode: "decimal", autocomplete: "off", "aria-label": f.label.replace(/<[^>]+>/g, "") });
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
      var why = el("div", { class: "w-why", hidden: true });
      var row = el("label", { class: "w-num-row" }, [
        el("span", { class: "w-num-label", html: f.label }),
        el("span", { class: "w-num-input" }, [input, f.unit ? el("em", { text: f.unit }) : null]),
        why
      ]);
      inputs.push({ input: input, row: row, why: why });
      grid.appendChild(row);
    });
    root.appendChild(grid);
    var msg = el("div", { class: "w-msg" });
    root.appendChild(el("div", { class: "w-actions" }, [msg, submitButton("Check calculations", check)]));

    function within(val, f) {
      var tol = f.tol !== undefined ? f.tol : Math.abs(f.answer) * 0.01;
      return Math.abs(val - f.answer) <= tol + 1e-9;
    }
    function check() {
      var vals = inputs.map(function (x) { return parseNum(x.input.value); });
      if (vals.some(isNaN)) { msg.textContent = "Enter a number in every box (digits and a decimal point only)."; return; }
      msg.textContent = "";
      var wrong = 0;
      cfg.fields.forEach(function (f, i) {
        var ok = within(vals[i], f), x = inputs[i];
        x.row.classList.toggle("is-right", ok); x.row.classList.toggle("is-wrong", !ok);
        x.input.disabled = ok;
        x.why.hidden = ok; if (!ok) { wrong++; x.why.innerHTML = f.why; }
      });
      if (!wrong) api.done(cfg.doneWhy || "All calculations are correct.");
      else api.fail(wrong + " calculation" + (wrong > 1 ? "s are" : " is") + " off. Use the method shown under each box.");
    }
    return {
      solve: function () {
        inputs.forEach(function (x, i) { x.input.value = String(cfg.fields[i].answer); });
        check();
      }
    };
  }

  /* ---------- chain: a sequence of decisions in an unfolding situation ---------- */
  function chain(root, cfg, api) {
    var stepIndex = 0;
    var log = el("div", { class: "w-chain-log" });
    var stage = el("div", { class: "w-chain-stage" });
    root.appendChild(log); root.appendChild(stage);
    var current = null;

    function render() {
      var s = cfg.steps[stepIndex];
      stage.innerHTML = "";
      if (cfg.onStep) cfg.onStep(stepIndex);
      stage.appendChild(el("div", { class: "w-chain-head" }, [
        el("span", { class: "w-chain-n", text: "Step " + (stepIndex + 1) + " / " + cfg.steps.length }),
        el("div", { class: "w-prompt", html: s.situation })
      ]));
      var box = el("div");
      stage.appendChild(box);
      current = choice(box, { options: s.options }, {
        fail: api.fail,
        info: api.info,
        done: function (why) {
          var picked = s.options.filter(function (o) { return o.ok; })[0];
          log.appendChild(el("div", { class: "w-chain-item" }, [el("b", { text: "✓ " }), el("span", { html: picked.t })]));
          stepIndex++;
          if (stepIndex < cfg.steps.length) { api.info(why); render(); }
          else { stage.innerHTML = ""; if (cfg.onStep) cfg.onStep(stepIndex); api.done(why + (cfg.doneWhy ? "<br><br>" + cfg.doneWhy : "")); }
        }
      });
    }
    render();
    return { solve: function () { while (stepIndex < cfg.steps.length) current.solve(); } };
  }

  function classify(root, cfg, api) { return decide(root, cfg, api); }

  NEXUS.widgets = { seededOrder: seededOrder, choice: choice, decide: decide, classify: classify, order: order, numeric: numeric, chain: chain, parseNum: parseNum };
})();
