/* Екран дітей: лише показує стан, який надсилає пульт. */
(function () {
  "use strict";
  var D = window.GARDEN, A = window.Art, $ = function (id) { return document.getElementById(id); };
  var stage = $("stage"), mini = /[?&]mini=1/.test(location.search);
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var BED_X = [245, 735, 1225], timers = [], shown = null;
  if (mini) document.body.classList.add("mini");

  function fit() {
    var k = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = "translate(" + (innerWidth - 1920 * k) / 2 + "px," + (innerHeight - 1080 * k) / 2 + "px) scale(" + k + ")";
  }
  window.addEventListener("resize", fit); fit();

  function later(ms, f) { timers.push(setTimeout(f, ms)); }
  function rnd(i, m) { return ((i * 9301 + 49297) % 233280) / 233280 * m; } // стабільна «випадковість»
  function el(tag, cls, html, css) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    if (css) e.style.cssText = css;
    return e;
  }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }

  /* ---------- незмінна частина саду ---------- */
  $("title").textContent = D.title;
  $("banner").textContent = D.finalTitle;
  $("diary-title").textContent = D.diaryTitle;
  $("diary-empty").textContent = D.diaryEmpty;
  $("sun").innerHTML = A.sun; $("hills").innerHTML = A.hills; $("ground").innerHTML = A.ground; $("rainbow").innerHTML = A.rainbow;
  [[30, 400], [1200, 225], [955, 205]].forEach(function (p) { $("softclouds").appendChild(el("div", "", A.softcloud, "position:absolute;left:" + p[0] + "px;top:" + p[1] + "px")); });

  D.beds.forEach(function (b, i) {
    var bed = el("div", "bed", "", "left:" + (BED_X[i] - 225) + "px");
    var low = i === 1 ? 34 : 0; // середня грядка нижча, щоб не закривати Іскрика
    [[30, 14, 1], [118, -8, 1.02], [222, -10, 1], [312, 16, .98], [76, 60, .92], [172, 66, .95], [264, 60, .92]].forEach(function (p, j) {
      if (j === 4) bed.appendChild(el("div", "mound"));
      var tilt = (j % 2 ? 4 : -4), bend = (j % 2 ? 1 : -1) * (15 + j * 2);
      bed.appendChild(el("div", "flower", A.flower(b.flower), "left:" + p[0] + "px;top:" + (p[1] + low * (j < 4 ? 1 : .4)) + "px;--r:" + tilt + "deg;--bend:" + bend + "deg;--d:-" + j * .7 + "s;z-index:" + (j > 3 ? 3 : 0)));
    });
    var sign = el("div", "sign"); sign.textContent = b.name; bed.appendChild(sign);
    $("beds").appendChild(bed);
  });

  // квіти, що розпускаються у фіналі
  for (var i = 0; i < 46; i++) {
    var hill = i < 26, x = hill ? (i * 97) % 2500 - 20 : (i - 26) * 128 - 20, y = hill ? 440 + (i * 71) % 150 : 880 + (i % 3) * 26;
    if (hill && x > 480 && x < 860) y = 560;
    $("extra").appendChild(el("div", "flower", A.flower(D.beds[i % 3].flower), "left:" + x + "px;top:" + (y - 40) + "px;--r:" + (i % 5 * 4 - 8) + "deg;--k:" + (hill ? .62 : .78) + ";--d:-" + i % 7 + "s;--pop:" + (.3 + i * .045).toFixed(2) + "s"));
  }

  [[330, 300, 11], [1130, 420, 13], [470, 520, 15], [960, 250, 12], [180, 470, 14], [620, 230, 10], [1000, 560, 16], [330, 600, 12]].forEach(function (p, j) {
    var c = [["#FF7A5E", "#FFD43F"], ["#8A6FE0", "#FF7A5E"], ["#42A5FF", "#FFFDF7"], ["#FFD43F", "#33D6A0"]][j % 4];
    $("butterflies").appendChild(el("div", "bfly" + (j > 3 ? " more" : ""), A.butterfly(c[0], c[1]), "left:" + p[0] + "px;top:" + p[1] + "px;--t:" + p[2] + "s"));
  });

  /* ---------- Іскрик: два шари, плавна зміна станів ---------- */
  var faces = document.querySelectorAll(".isk-face"), top = 0, mood = "";
  ["happy", "joy", "celebrate", "angry", "cry", "worry", "scared"].forEach(function (m) { new Image().src = "assets/iskryk/iskryk-" + m + ".svg"; });
  function setMood(m) {
    if (m === mood) return;
    mood = m; top = 1 - top;
    faces[top].src = "assets/iskryk/iskryk-" + m + ".svg";
    faces[top].classList.add("on"); faces[1 - top].classList.remove("on");
    $("iskryk").dataset.mood = m;
  }

  /* ---------- негода ---------- */
  function buildFx(type) {
    var fx = $("fx"), i; fx.innerHTML = "";
    function add(cls, html, css) { fx.appendChild(el("div", cls, html, css)); }
    if (type === "storm") {
      add("glow");
      add("bolt", A.bolt, "left:960px;top:232px;--d:1.5s"); add("bolt", A.bolt, "left:1335px;top:240px;--d:4.5s");
    }
    if (type === "rain") {
      [[90, 1000], [560, 1010], [1050, 996]].forEach(function (p) { add("puddle", A.puddle, "left:" + p[0] + "px;top:" + p[1] + "px"); });
      for (i = 0; i < 80; i++) add("drop", A.drop, "left:" + (i * 211) % 1470 + "px;top:" + Math.round(200 + rnd(i * 7 + 3, 800)) + "px;--t:" + (1.7 + i % 5 * .2) + "s;--d:-" + (i * .37 % 2.5).toFixed(2) + "s");
    }
    if (type === "wind") {
      [[40, 640, 5], [700, 560, 6], [300, 800, 5.5], [930, 760, 6.5], [980, 300, 5.8]].forEach(function (p, j) { add("swirl", A.swirl, "left:" + p[0] + "px;top:" + p[1] + "px;--t:" + p[2] + "s;--d:-" + j * 1.3 + "s"); });
      for (i = 0; i < 16; i++) add("leaf", A.leaf(["#33D6A0", "#FFD43F", "#FF7A5E", "#FFB52E"][i % 4]), "left:" + (i * 173) % 1400 + "px;top:" + (560 + (i * 97) % 440) + "px;--t:" + (4.5 + i % 4) + "s;--d:-" + (i * .8).toFixed(1) + "s");
    }
    if (type === "fog") [[-300, 610, 9], [-120, 740, 12], [-380, 870, 10], [-160, 990, 13]].forEach(function (p) { add("band", A.fogband, "left:" + p[0] + "px;top:" + p[1] + "px;--t:" + p[2] + "s"); });
  }

  /* ---------- великі квітки ---------- */
  function heroSpots(picks) {
    var s = picks.map(function (p) { return { p: p, bed: D.beds.map(function (b) { return b.id; }).indexOf(p.bed) }; });
    s.sort(function (a, b) { return a.bed - b.bed; });
    var xs = s.length === 1 ? [[400, 735, 1070][s[0].bed]] : s.length === 2 ? [400, 1070] : BED_X;
    s.forEach(function (o, i) {
      var same = s.filter(function (q) { return q.bed === o.bed; });
      o.x = xs[i]; o.y = 288;
      o.root = BED_X[o.bed] + (same.indexOf(o) - (same.length - 1) / 2) * 120;
    });
    return s;
  }
  function buildHeroes(spots) {
    var stems = "", heads = "";
    spots.forEach(function (o) {
      stems += A.heroStem("M" + o.root + " 850 C" + o.root + " 640 " + o.x + " 640 " + o.x + " " + o.y);
      heads += '<g transform="translate(' + o.x + " " + o.y + ')"><circle class="halo" r="290" fill="url(#halo)"/><g class="hhead">' + A.hero[D.beds[o.bed].flower]() + "</g></g>";
    });
    $("heroes").innerHTML = '<svg viewBox="0 0 1470 1080" aria-hidden="true"><defs><radialGradient id="halo"><stop offset="0" stop-color="#FFF3A8"/><stop offset=".5" stop-color="#FFE97A" stop-opacity=".75"/><stop offset="1" stop-color="#FFE97A" stop-opacity="0"/></radialGradient></defs>' + stems + heads + "</svg>";
  }

  /* ---------- щоденник ---------- */
  function flowerOf(p) { return find(D.beds, p.bed).flower; }
  function drawDiary(list, isNew) {
    $("diary-empty").hidden = list.length > 0;
    var ol = $("diary-list"); ol.innerHTML = ""; ol.className = list.length > 6 ? "many" : "";
    list.forEach(function (d, i) {
      var li = el("li", isNew && i === list.length - 1 ? "new" : ""), w = find(D.situations, d.sit).weather;
      var row = el("div", "row", A.wicon(w) + A.arrow), picks = el("div", "picks"), names = el("div", "names");
      d.picks.forEach(function (p) {
        var k = el("div", "pick", A.icon(flowerOf(p))), s = el("span"); s.textContent = p.name; k.appendChild(s); picks.appendChild(k);
        var n = el("div"); n.textContent = p.name; names.appendChild(n);
      });
      row.appendChild(picks); li.appendChild(row); li.appendChild(names); ol.appendChild(li);
    });
  }

  function confetti(on) {
    var c = $("confetti"); c.innerHTML = "";
    if (on) for (var i = 0; i < 54; i++) c.appendChild(el("i", "", "", "left:" + (i * 367) % 1900 + "px;top:" + (i * 211) % 1060 + "px;background:" + ["#FF7A5E", "#FFD43F", "#42A5FF", "#33D6A0", "#8A6FE0"][i % 5] + ";--t:" + (8 + i % 6) + "s;--d:-" + (i * 1.7 % 12).toFixed(1) + "s"));
  }

  /* ---------- стани ---------- */
  function clearSave() { ["heroes", "waves", "labels"].forEach(function (id) { $(id).innerHTML = ""; }); $("labels").classList.remove("gone"); $("heroes").classList.remove("instant"); }
  function clearWeather(melt) {
    stage.dataset.weather = "";
    $("cloud").className = melt ? "melt" : ""; $("fx").classList.remove("on"); $("bubble").classList.remove("on");
    later(2100, function () { $("cloud").innerHTML = ""; $("fx").innerHTML = ""; $("cloud").className = ""; });
  }
  function bow(on) { $("rainbow").classList.toggle("bow", on); }

  function setWeather(sit) {
    var w = sit.weather;
    stage.dataset.weather = w;
    $("bank").innerHTML = A.bank(w); $("cloud").innerHTML = A.weatherCloud(w); $("cloud").className = "";
    void $("cloud").offsetWidth; // перезапуск появи хмари
    $("cloud").className = "on";
    buildFx(w); $("fx").classList.add("on");
    $("scene").innerHTML = A.scene(sit.scene); $("sentence").textContent = sit.text;
    setMood(D.weathers[w].mood);
  }

  function apply(s, instant) {
    timers.forEach(clearTimeout); timers = [];
    var sit = s.current ? find(D.situations, s.current) : null;
    stage.classList.toggle("wide", s.phase === "final" && s.diary.length > 0);
    confetti(s.phase === "final");
    if (s.phase !== "saved") { clearSave(); drawDiary(s.diary); }

    if (s.phase === "weather") {
      stage.dataset.phase = "weather"; bow(false);
      $("bubble").classList.remove("on"); void $("bubble").offsetWidth;
      setWeather(sit); $("bubble").classList.add("on");
      if (!instant) Sound.play(sit.weather);
      return;
    }
    if (s.phase === "saved") {
      clearSave();
      var spots = heroSpots(s.picks);
      buildHeroes(spots);
      if (instant) {
        $("heroes").classList.add("instant");
        stage.dataset.phase = "saved"; clearWeather(); bow(true); setMood("joy"); drawDiary(s.diary);
        return;
      }
      bow(false);
      if (!stage.dataset.weather) setWeather(sit);
      stage.dataset.phase = "saving"; $("bubble").classList.remove("on");
      drawDiary(s.diary.slice(0, -1));
      Sound.play("bloom", spots.length);
      spots.forEach(function (o, i) {
        var l = el("div", "label", "", "left:" + Math.max(245, Math.min(1225, o.x)) + "px;--d:" + (1.7 + i * .25) + "s");
        l.textContent = o.p.name; $("labels").appendChild(l);
      });
      var q = calm.matches ? .35 : 1; // спокійний режим — без довгих пауз
      later(2000 * q, function () {
        spots.forEach(function (o) { [0, .45].forEach(function (d) { $("waves").appendChild(el("div", "wave", "", "left:" + o.x + "px;top:" + o.y + "px;--d:" + d + "s")); }); });
      });
      later(2700 * q, function () { stage.dataset.phase = "saved"; setMood("joy"); clearWeather(true); Sound.play("birds"); });
      later(3500 * q, function () { bow(true); });
      later(4600 * q, function () { drawDiary(s.diary, true); });
      later(8500, function () { $("labels").classList.add("gone"); });
      return;
    }
    // start або final
    stage.dataset.phase = s.phase; clearWeather();
    bow(s.phase === "final");
    setMood(s.phase === "final" ? "celebrate" : "happy");
    if (s.phase === "final" && !instant) Sound.play("finale");
  }

  function show(s) {
    if (!s) return;
    if (!mini) Sound.set(!!s.sound);
    if (shown === s.step) return;
    var first = shown === null;
    shown = s.step;
    apply(s, first);
  }

  setMood("happy"); drawDiary([]); clearWeather();
  Sync.on(function (m) {
    if (m.type === "state" || m.type === "ping") show(m.state);
    if (m.type === "ping" && !mini) Sync.send({ type: "pong", soundBlocked: Sound.blocked() });
  });
  show(Sync.load());
  if (!mini) {
    Sync.send({ type: "hello" });
    window.addEventListener("pagehide", function () { Sync.send({ type: "bye" }); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) Sync.send({ type: "hello" }); });
    $("full").addEventListener("click", function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    });
  }
})();
