/* Пульт вчительки: єдине місце, де змінюється стан гри. */
(function () {
  "use strict";
  var D = window.GARDEN, A = window.Art, $ = function (id) { return document.getElementById(id); };
  var MAX = 3, HISTORY = 40;
  function fresh(sound) { return { phase: "start", current: null, picks: [], diary: [], done: [], sound: !!sound, step: "" }; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function sitIndex(id) { return D.situations.map(function (s) { return s.id; }).indexOf(id); }

  var stored = Sync.load();
  var state = stored ? stored : fresh(), history = [];
  if (stored) { history = stored.history || []; delete state.history; }
  // якщо data.js змінили між уроками — починаємо з чистого саду
  if ((state.current && !find(D.situations, state.current)) || state.diary.some(function (d) { return !find(D.situations, d.sit); })) { state = fresh(); history = []; }
  if (!state.step) state.step = newStep();

  function newStep() { return Date.now() + "-" + Math.random().toString(36).slice(2, 7); }
  function commit() {
    var s = copy(state); s.history = history; Sync.save(s);
    Sync.send({ type: "state", state: state });
    render();
  }
  /* Перехід гри: запам'ятовуємо попередній стан для «Назад» */
  function go(change) {
    history.push(copy(state));
    if (history.length > HISTORY) history.shift();
    change(state);
    state.step = newStep();
    commit();
  }

  function start(id) { go(function (s) { s.phase = "weather"; s.current = id; s.picks = []; }); }
  function nextId() {
    var n = D.situations.length, from = state.current ? sitIndex(state.current) : -1;
    for (var i = 1; i <= n; i++) {
      var s = D.situations[(from + i + n) % n];
      if (state.done.indexOf(s.id) === -1 && s.id !== state.current) return s.id;
    }
    return null;
  }
  function finale() { go(function (s) { s.phase = "final"; s.current = null; s.picks = []; }); }

  function toggle(bed, m) {
    if (state.phase !== "weather") return;
    var i = state.picks.map(function (p) { return p.id; }).indexOf(m.id);
    if (i !== -1) state.picks.splice(i, 1);
    else if (state.picks.length < MAX) state.picks.push({ id: m.id, bed: bed, name: m.name });
    commit();
  }

  /* ---------- будуємо сторінку один раз ---------- */
  var sitBtns = {}, metBtns = {}, ownBed = D.beds[0].id, ownRadios = [];
  D.situations.forEach(function (s, i) {
    var li = document.createElement("li"), b = document.createElement("button"), w = D.weathers[s.weather];
    b.type = "button"; b.className = "sit";
    b.innerHTML = '<span class="num">' + (i + 1) + "</span>" + A.wicon(s.weather) + '<span class="name"></span><span class="check" aria-hidden="true">✓</span>';
    b.querySelector(".name").textContent = s.short;
    b.title = w.name + " = " + w.emotion + ". " + s.text;
    b.addEventListener("click", function () { if (!(state.phase === "weather" && state.current === s.id)) start(s.id); });
    li.appendChild(b); $("situations").appendChild(li); sitBtns[s.id] = b;
  });
  D.beds.forEach(function (bed, i) {
    var col = document.createElement("div"); col.className = "col " + bed.flower;
    col.innerHTML = "<h3>" + A.icon(bed.flower) + "<span></span></h3>";
    col.querySelector("h3 span").textContent = bed.name;
    bed.methods.forEach(function (m) {
      var b = document.createElement("button"); b.type = "button"; b.className = "met";
      b.innerHTML = A.icon(bed.flower) + "<span></span>";
      b.lastChild.textContent = m.name;
      if (m.note) b.title = m.note;
      b.addEventListener("click", function () { toggle(bed.id, m); });
      col.appendChild(b); metBtns[m.id] = b;
    });
    $("methods").appendChild(col);
    var l = document.createElement("label"); l.title = "Грядка «" + bed.name + "»";
    l.innerHTML = '<input type="radio" name="ownbed">' + A.icon(bed.flower) + "<span></span>";
    l.lastChild.textContent = bed.name;
    var r = l.firstChild; r.value = bed.id; r.checked = i === 0;
    r.addEventListener("change", function () { ownBed = bed.id; });
    $("own-beds").appendChild(l); ownRadios.push(r);
  });
  $("own").addEventListener("submit", function (e) {
    e.preventDefault();
    var t = $("own-text").value.trim().replace(/\s+/g, " ");
    if (!t || state.phase !== "weather" || state.picks.length >= MAX) return;
    state.picks.push({ id: "own-" + newStep(), bed: ownBed, name: t.charAt(0).toUpperCase() + t.slice(1), own: true });
    $("own-text").value = "";
    commit();
  });
  $("own-text").addEventListener("input", render);

  $("next").addEventListener("click", function () { var id = nextId(); if (id) start(id); else if (state.phase !== "final") finale(); });
  $("save").addEventListener("click", function () {
    if (state.phase !== "weather" || !state.picks.length) return;
    go(function (s) {
      s.phase = "saved";
      s.diary = s.diary.filter(function (d) { return d.sit !== s.current; }); // повтор ситуації оновлює її рядок
      s.diary.push({ sit: s.current, picks: copy(s.picks) });
      if (s.done.indexOf(s.current) === -1) s.done.push(s.current);
    });
  });
  $("cancel").addEventListener("click", function () { if (state.phase === "weather") go(function (s) { s.phase = "start"; s.current = null; s.picks = []; }); });
  $("back").addEventListener("click", function () {
    if (!history.length) return;
    var sound = state.sound;
    state = history.pop(); state.sound = sound; state.step = newStep();
    commit();
  });
  $("final").addEventListener("click", function () { if (state.phase !== "final") finale(); });
  $("sound").addEventListener("click", function () { state.sound = !state.sound; commit(); });

  /* «Почати спочатку» — друге натискання підтверджує */
  var arm = 0;
  function disarm() { clearTimeout(arm); arm = 0; $("restart").textContent = "Почати спочатку"; $("restart").classList.remove("armed"); }
  $("restart").addEventListener("click", function () {
    if (!arm) { $("restart").textContent = "Точно спочатку?"; $("restart").classList.add("armed"); arm = setTimeout(disarm, 4000); return; }
    disarm();
    $("own-text").value = "";
    go(function (s) { var f = fresh(s.sound); Object.keys(f).forEach(function (k) { s[k] = f[k]; }); });
  });

  /* ---------- показ ---------- */
  function render() {
    var s = state, n = D.situations.length, sit = s.current ? find(D.situations, s.current) : null, w = sit && D.weathers[sit.weather];
    var weather = s.phase === "weather", full = s.picks.length >= MAX;
    $("progress").textContent = sit ? "Негода " + (sitIndex(s.current) + 1) + " з " + n : s.phase === "final" ? "Фінал" : "Сонячний сад";
    $("now-text").textContent = sit
      ? (weather ? w.name + " = " + w.emotion + ". Озвучте: «" + sit.text + "»." : "Сад врятовано! Можна поговорити, коли ці способи допомагають, а тоді — далі.")
      : s.phase === "final" ? "Сад квітне. Перегляньте щоденник разом із дітьми." : "Пройдено " + s.done.length + " з " + n + ". Натисніть «Наступна негода» або оберіть ситуацію.";
    $("hint").textContent = weather ? "Якщо діти мовчать: " + sit.hint + " " + D.teacherQuestion : "";
    D.situations.forEach(function (x) {
      var b = sitBtns[x.id], done = s.done.indexOf(x.id) !== -1;
      b.classList.toggle("done", done); b.classList.toggle("current", x.id === s.current);
      if (x.id === s.current) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      b.setAttribute("aria-label", x.short + (done ? ", пройдено" : ""));
    });
    var ids = s.picks.map(function (p) { return p.id; });
    Object.keys(metBtns).forEach(function (id) {
      var on = ids.indexOf(id) !== -1, b = metBtns[id];
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
      b.disabled = !weather || (full && !on);
    });
    $("count").textContent = weather ? (full ? "обрано 3 — це максимум" : "обрано " + s.picks.length + ", можна до 3") : "";
    $("own-text").disabled = !weather || full;
    ownRadios.forEach(function (r) { r.disabled = !weather || full; });
    $("own-add").disabled = !weather || full || !$("own-text").value.trim();
    var ol = $("own-list"); ol.innerHTML = "";
    s.picks.filter(function (p) { return p.own; }).forEach(function (p) {
      var b = document.createElement("button"); b.type = "button"; b.className = "met on";
      b.innerHTML = A.icon(find(D.beds, p.bed).flower) + "<span></span><b aria-hidden='true'>✕</b>";
      b.querySelector("span").textContent = p.name; b.setAttribute("aria-label", "Прибрати: " + p.name);
      b.disabled = !weather;
      b.addEventListener("click", function () { toggle(p.bed, p); });
      ol.appendChild(b);
    });
    $("next").textContent = nextId() ? "Наступна негода" : "До фіналу";
    $("next").disabled = !nextId() && (weather || s.phase === "final");
    $("next").classList.toggle("quiet", weather); // під час негоди головна кнопка — «Рятуємо сад!»
    $("save").disabled = !weather || !s.picks.length;
    $("cancel").disabled = !weather;
    $("back").disabled = !history.length;
    $("final").disabled = s.phase === "final";
    $("sound").textContent = s.sound ? "Звук: увімкнено" : "Звук: вимкнено";
    $("sound").setAttribute("aria-checked", s.sound); $("sound").classList.toggle("on", s.sound);
  }

  /* ---------- зв'язок з екраном ---------- */
  var missed = 99;
  // іменована вкладка: повторне натискання не створює другого екрана
  $("open-screen").addEventListener("click", function () { window.open("index.html", "iskryk-screen"); });
  function link(blocked) {
    var ok = missed < 3;
    $("status").textContent = ok ? "Екран підключено" : "Екран не відкрито";
    $("open-screen").hidden = ok;
    $("status").className = ok ? "ok" : "off";
    $("audio-note").hidden = !(ok && blocked && state.sound);
  }
  function ping() { missed++; Sync.send({ type: "ping", state: state }); if (missed >= 3) link(false); }
  Sync.on(function (m) {
    if (m.type === "hello") { Sync.send({ type: "state", state: state }); ping(); }
    if (m.type === "pong") { missed = 0; link(m.soundBlocked); }
    if (m.type === "bye") { missed = 99; link(false); }
  });
  setInterval(ping, 1500);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) ping(); });
  $("mini").addEventListener("load", function () { Sync.send({ type: "state", state: state }); });

  function fitMini() { var box = $("mini").parentNode; $("mini").style.transform = "scale(" + box.clientWidth / 960 + ")"; }
  window.addEventListener("resize", fitMini); fitMini();
  link(false); commit(); ping();
})();
