/* Зв'язок двох вкладок: BroadcastChannel + запасний шлях через localStorage.
   Кожне повідомлення йде обома шляхами, дублікати відкидаються за id. */
(function () {
  "use strict";
  var MSG = "iskryk-weather-msg", STATE = "iskryk-weather-state";
  var FRESH = 6 * 60 * 60 * 1000; // стан старший за 6 годин — уже інший урок
  var bc = null, handlers = [], seen = [], n = 0;
  var me = Math.random().toString(36).slice(2);
  try { bc = new BroadcastChannel("iskryk-weather"); } catch (e) { /* працюємо через storage */ }

  function receive(m) {
    if (!m || !m.id || seen.indexOf(m.id) !== -1) return;
    seen.push(m.id);
    if (seen.length > 60) seen.shift();
    handlers.forEach(function (h) { h(m); });
  }
  if (bc) bc.onmessage = function (e) { receive(e.data); };
  window.addEventListener("storage", function (e) {
    if (e.key !== MSG || !e.newValue) return;
    try { receive(JSON.parse(e.newValue)); } catch (err) { /* чужі дані */ }
  });

  window.Sync = {
    send: function (msg) {
      msg.id = me + ":" + (++n);
      if (bc) bc.postMessage(msg);
      try { localStorage.setItem(MSG, JSON.stringify(msg)); } catch (e) { /* приватний режим */ }
    },
    on: function (h) { handlers.push(h); },
    save: function (data) {
      try { localStorage.setItem(STATE, JSON.stringify({ t: Date.now(), data: data })); } catch (e) { /* ок */ }
    },
    load: function () {
      try {
        var s = JSON.parse(localStorage.getItem(STATE));
        return s && Date.now() - s.t < FRESH ? s.data : null;
      } catch (e) { return null; }
    }
  };
})();
