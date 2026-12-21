/* The Sharded Kingdom – audio.js
 * Small synthesised sound effects (Web Audio, no files). Off when the
 * "Sound effects" setting is off; silently does nothing if audio is unavailable.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};
  var ctx = null;

  function context() {
    if (ctx) return ctx;
    try { var A = window.AudioContext || window.webkitAudioContext; ctx = A ? new A() : null; } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, start, dur, type, gain) {
    var c = context(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    var t = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.08, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }

  var SOUNDS = {
    ok: function () { tone(660, 0, 0.18, "triangle"); tone(990, 0.09, 0.25, "triangle"); },
    bad: function () { tone(220, 0, 0.22, "sawtooth", 0.04); tone(180, 0.1, 0.25, "sawtooth", 0.035); },
    info: function () { tone(520, 0, 0.12, "sine", 0.05); },
    reward: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.08, 0.3, "triangle", 0.06); }); },
    level: function () { [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.07, 0.35, "square", 0.035); }); }
  };

  NEXUS.audio = {
    play: function (name) {
      if (!NEXUS.settings || !NEXUS.settings.get("sound")) return;
      try {
        var c = context(); if (!c) return;
        if (c.state === "suspended") c.resume();
        if (SOUNDS[name]) SOUNDS[name]();
      } catch (e) { /* audio is optional */ }
    }
  };
})();
