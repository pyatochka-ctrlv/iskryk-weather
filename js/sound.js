/* М'які короткі звуки через Web Audio. Працюють лише на екрані гри. */
(function () {
  "use strict";
  var ctx = null, master = null, on = false, noiseBuf = null;
  function ensure() {
    if (!ctx) {
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return false;
      ctx = new A();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return true;
  }
  function env(t, a, peak, dur) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    return g;
  }
  function noise(at, dur, type, f0, f1, q, peak, attack) {
    var t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf; s.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur);
    s.connect(f); f.connect(env(t, attack, peak, dur)); s.start(t); s.stop(t + dur);
  }
  function tone(at, freq, to, dur, peak, type) {
    var t = ctx.currentTime + at, o = ctx.createOscillator();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + dur * .7);
    o.connect(env(t, Math.min(.03, dur / 4), peak, dur)); o.start(t); o.stop(t + dur);
  }
  var sounds = {
    storm: function () { noise(.8, 2.6, "lowpass", 220, 70, .6, .32, .35); },
    rain: function () { noise(.5, 4.5, "bandpass", 2600, 2200, .5, .07, 1); for (var i = 0; i < 9; i++) tone(.8 + i * .33, 900 + (i * 137) % 500, 600, .12, .03); },
    wind: function () { noise(.4, 2.2, "bandpass", 350, 800, 3, .22, .9); noise(2.1, 2.4, "bandpass", 750, 300, 3, .2, .8); },
    fog: function () { tone(.4, 196, 196, 3, .06); tone(.8, 233, 233, 3, .05); },
    bloom: function (n) {
      [523, 659, 784].slice(0, n).forEach(function (f, i) { tone(1 + i * .28, f, f, 1.8, .12); tone(1 + i * .28, f * 2.01, f * 2.01, 1.1, .04); });
    },
    birds: function () { [0, .22, .44, 1.1, 1.3, 2, 2.18, 2.36].forEach(function (t, i) { tone(t, 2100 + (i % 3) * 260, 2900 + (i % 2) * 300, .16, .045); }); },
    finale: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(.3 + i * .2, f, f, 1.4, .1); }); setTimeout(function () { play("birds"); }, 1800); }
  };
  function play(name, arg) { if (on && ctx && ctx.state === "running" && sounds[name]) sounds[name](arg); }
  function unlock() { if (on && ensure() && ctx.state !== "running") ctx.resume(); }
  ["pointerdown", "keydown"].forEach(function (e) { window.addEventListener(e, unlock); });

  window.Sound = {
    set: function (v) {
      if (v === on) return;
      on = v;
      if (on) { if (ensure()) ctx.resume(); }
      if (master) master.gain.setTargetAtTime(on ? .9 : 0, ctx.currentTime, .08);
    },
    play: play,
    blocked: function () { return on && !(ctx && ctx.state === "running"); }
  };
})();
