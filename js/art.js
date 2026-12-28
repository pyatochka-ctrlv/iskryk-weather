/* Уся намальована графіка гри (SVG-рядки). Іскрик тут НЕ малюється — він у assets/iskryk/. */
(function () {
  "use strict";
  var N = "#2B2266", Y = "#FFD43F", B = "#42A5FF", G = "#33D6A0", C = "#FF7A5E", V = "#8A6FE0", W = "#FFFDF7", S = "#2E9E6B", E = "#C98E5B";
  var O = 'stroke="' + N + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  function svg(vb, body, cls) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : "") + ' aria-hidden="true">' + body + "</svg>"; }
  function range(n, f) { var r = ""; for (var i = 0; i < n; i++) r += f(i); return r; }
  function line(d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + (c || N) + '" stroke-width="' + (w || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function circ(x, y, r, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" ' + O + "/>"; }
  /* mood: 1 усмішка, 0 рівно, -1 сумно */
  function face(x, y, k, mood) {
    var m = mood === undefined ? 1 : mood;
    return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')"><circle cx="-10" cy="-4" r="3.8" fill="' + N + '"/><circle cx="10" cy="-4" r="3.8" fill="' + N + '"/>' +
      '<path d="M-7 6 Q0 ' + (6 + 8 * m) + ' 7 6" fill="none" stroke="' + N + '" stroke-width="3.4" stroke-linecap="round"/></g>';
  }

  /* ---------- квіти ---------- */
  var heads = {
    dandelion: function () {
      return range(12, function (i) { var a = i * Math.PI / 6; return circ((Math.cos(a) * 38).toFixed(1), (Math.sin(a) * 38).toFixed(1), 12, W); }) +
        '<circle r="38" fill="' + W + '"/>' +
        range(12, function (i) { var a = (i + .5) * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); return line("M" + c * 24 + " " + s * 24 + " L" + c * 36 + " " + s * 36, 3, "#B9C6E4"); }) +
        circ(0, 0, 21, Y) + face(0, 0, .85);
    },
    bell: function () {
      return circ(0, 40, 9, Y) + '<path d="M0 -46 C30 -46 34 -8 46 30 Q34 42 23 30 Q12 44 0 32 Q-12 44 -23 30 Q-34 42 -46 30 C-34 -8 -30 -46 0 -46Z" fill="' + B + '" ' + O + "/>" + line("M-18 -26 Q-26 -10 -29 6", 5, "#A9D6FF") + face(0, 4, 1);
    },
    sunflower: function () {
      return range(12, function (i) { return '<path d="M0 -16 C-15 -34 -9 -48 0 -54 C9 -48 15 -34 0 -16Z" transform="rotate(' + i * 30 + ')" fill="' + Y + '" ' + O + "/>"; }) + circ(0, 0, 25, E) + face(0, 0, 1);
    }
  };
  function icon(f) { return svg("-60 -60 120 120", heads[f](), "ico"); }
  var stems = {
    dandelion: ["M60 224 Q54 140 60 66", 60, 62],
    bell: ["M46 224 Q36 110 46 40 Q54 8 76 20", 76, 66],
    sunflower: ["M60 224 Q66 140 60 66", 60, 62]
  };
  function flower(f) {
    var s = stems[f];
    return svg("0 0 130 230", line(s[0], 15) + line(s[0], 6, S) +
      '<path d="M54 180 Q18 178 10 146 Q46 144 54 180Z" fill="' + S + '" ' + O + '/><path d="M57 196 Q94 194 104 162 Q66 160 57 196Z" fill="' + S + '" ' + O + "/>" +
      '<g transform="translate(' + s[1] + " " + s[2] + ')"><g class="fhead">' + heads[f]() + "</g></g>");
  }

  /* Велика квітка-парасолька: пелюстки складені вгору і розкриваються віялом (кут — змінна --a) */
  var hero = {
    dandelion: function () {
      return '<g class="dome"><path d="M-158 62 A170 170 0 1 1 158 62 Q80 14 0 24 Q-80 14 -158 62Z" fill="' + W + '" ' + O + "/></g>" +
        range(30, function (i) {
          var out = i >= 13, k = out ? i - 13 : i, a = out ? -112 + k * 14 : -105 + k * 17.5, l = out ? 164 : 112;
          return '<g class="petal" style="--a:' + a + 'deg">' + line("M0 -" + (out ? 124 : 56) + " V-" + l, 4, "#B9C6E4") +
            (out ? circ(0, -l, 21, W) : "") + line("M-9 -" + (l + 4) + " L0 -" + (l - 6) + " L9 -" + (l + 4) + " M0 -" + (l - 6) + " V-" + (l + 9), 4, "#B9C6E4") + "</g>";
        }) + circ(0, 0, 58, Y) + face(0, 0, 2.3);
    },
    bell: function () {
      return '<g class="bellopen">' + line("M0 40 V74", 7) + circ(0, 82, 20, Y) +
        '<path d="M0 -176 C112 -176 160 -84 202 48 Q152 86 102 44 Q52 86 0 46 Q-52 86 -102 44 Q-152 86 -202 48 C-160 -84 -112 -176 0 -176Z" fill="' + B + '" ' + O + ' stroke-width="6"/>' +
        line("M0 -172 Q-86 -92 -102 40 M0 -172 Q86 -92 102 40", 5, "#1E7FD6") + line("M-92 -112 Q-128 -72 -148 -20", 9, "#A9D6FF") + "</g>" + face(0, -22, 2.3);
    },
    sunflower: function () {
      function ring(n, from, step, len, w, col) {
        return range(n, function (i) { return '<g class="petal" style="--a:' + (from + i * step) + 'deg"><path d="M0 -20 C-' + w + " -" + len * .5 + " -" + w * .8 + " -" + len * .85 + " 0 -" + len + " C" + w * .8 + " -" + len * .85 + " " + w + " -" + len * .5 + ' 0 -20Z" fill="' + col + '" ' + O + "/></g>"; });
      }
      return ring(10, -108, 24, 182, 40, "#FFB52E") + ring(11, -120, 24, 164, 42, Y) + circ(0, 0, 62, E) + face(0, 0, 2.3);
    }
  };

  /* ---------- небо ---------- */
  var sun = svg("-150 -150 300 300", '<g class="rays">' + range(12, function (i) { return '<path d="M-13 -92 L0 -138 L13 -92Z" transform="rotate(' + i * 30 + ')" fill="' + Y + '" ' + O + "/>"; }) + "</g>" + circ(0, 0, 78, Y) + face(0, 2, 2.7));
  var hills = svg("0 0 1920 620", '<path d="M-20 210 C160 60 400 30 600 130 S1000 110 1250 40 S1700 50 1950 150 V640 H-20Z" fill="#D9F7E9" ' + O + '/><path d="M-20 290 C300 250 480 160 735 160 S1040 178 1200 164 S1650 250 1950 190 V640 H-20Z" fill="#BFEFD9" ' + O + "/>" +
    '<g><path d="M120 284 V216" ' + O + '/><circle cx="120" cy="180" r="44" fill="' + G + '" ' + O + '/><path d="M1420 196 V130" ' + O + '/><circle cx="1420" cy="96" r="46" fill="' + G + '" ' + O + "/></g>");
  var ground = svg("0 0 1920 380", '<path d="M-20 40 Q480 -10 960 30 T1950 30 V400 H-20Z" fill="#8FDDB5" ' + O + '/><path d="M-20 92 Q480 46 960 82 T1950 78 V400 H-20Z" fill="' + E + '" ' + O + "/>" +
    range(22, function (i) { return line("M" + (40 + i * 87) + " " + (170 + (i * 67) % 180) + " q14 -10 28 0", 5, "#A8713F"); }));
  var softcloud = svg("0 0 260 130", '<path d="M50 112 A38 38 0 0 1 52 38 A54 54 0 0 1 152 30 A42 42 0 0 1 212 112Z" fill="' + W + '" ' + O + "/>");
  var bows = ["#FF7A5E", "#FFB52E", "#FFD43F", "#33D6A0", "#42A5FF", "#8A6FE0"];
  var rainbow = svg("0 0 1500 760", '<path class="arc" d="M57 780 A693 693 0 0 1 1443 780" fill="none" stroke="' + N + '" stroke-width="154" pathLength="1"/>' +
    bows.map(function (c, i) { var r = 753 - i * 24 - 0; return '<path class="arc" d="M' + (750 - r) + " 780 A" + r + " " + r + " 0 0 1 " + (750 + r) + ' 780" fill="none" stroke="' + c + '" stroke-width="25" pathLength="1"/>'; }).join(""));
  function butterfly(c, d) {
    return svg("0 0 100 80", '<g class="wing"><path d="M50 40 C30 -6 -2 6 10 32 C14 42 34 44 50 40Z" fill="' + c + '" ' + O + '/><path d="M50 40 C26 40 14 62 28 70 C40 76 48 60 50 40Z" fill="' + d + '" ' + O + '/></g><g class="wing"><path d="M50 40 C70 -6 102 6 90 32 C86 42 66 44 50 40Z" fill="' + c + '" ' + O + '/><path d="M50 40 C74 40 86 62 72 70 C60 76 52 60 50 40Z" fill="' + d + '" ' + O + "/></g>" + line("M50 26 V60", 9) + line("M50 26 Q46 12 38 10 M50 26 Q54 12 62 10", 4));
  }

  /* ---------- негода ---------- */
  var wcol = { storm: "#6A52B8", rain: "#7F9CC8", wind: "#A5D8DC", fog: "#C3C8D6" };
  function cloudShape(c) { return '<path d="M96 232 A74 74 0 0 1 92 88 A104 104 0 0 1 282 58 A88 88 0 0 1 424 104 A66 66 0 0 1 426 232Z" fill="' + c + '" ' + O + ' stroke-width="6"/>' + line("M128 112 Q144 80 176 74", 9, "rgba(255,255,255,.55)"); }
  function brows(t) { return t === "storm" ? line("M206 126 L240 140 M316 126 L282 140", 8) : line("M206 138 L238 126 M316 138 L284 126", 7); }
  function weatherCloud(t) {
    return svg("0 0 520 250", cloudShape(wcol[t]) + brows(t) +
      '<g transform="translate(261 168) scale(2.6)"><circle cx="-13" cy="-3" r="4" fill="' + N + '"/><circle cx="13" cy="-3" r="4" fill="' + N + '"/>' +
      (t === "wind" ? '<ellipse cy="10" rx="5" ry="6" fill="' + N + '"/>' : '<path d="M-8 12 Q0 5 8 12" fill="none" stroke="' + N + '" stroke-width="3.2" stroke-linecap="round"/>') + "</g>");
  }
  function bank(t) { return svg("0 0 1920 260", '<path d="M-60 -40 H1980 V120 Q1930 210 1830 150 Q1760 240 1640 168 Q1540 236 1430 150 Q1330 230 1210 160 Q1110 236 990 150 Q880 226 770 156 Q660 238 550 150 Q440 226 330 156 Q220 232 110 150 Q20 210 -60 130Z" fill="' + wcol[t] + '" ' + O + "/>"); }
  var bolt = svg("0 0 110 220", '<path d="M62 6 L10 118 H50 L30 214 L102 88 H60 L86 6Z" fill="' + Y + '" ' + O + "/>");
  var drop = svg("0 0 40 60", '<path d="M20 4 C30 24 36 32 36 41 A16 16 0 0 1 4 41 C4 32 10 24 20 4Z" fill="#7CC4FF" ' + O + "/>");
  var swirl = svg("0 0 520 160", ["M10 96 H350 C420 96 420 22 364 22 C326 22 322 66 354 68", "M70 124 H420 C480 124 480 70 442 72 C420 74 422 100 440 100"].map(function (d) { return line(d, 18) + line(d, 8, W); }).join(""));
  function leaf(c) { return svg("0 0 80 50", '<path d="M6 40 Q18 2 74 8 Q66 48 6 40Z" fill="' + c + '" ' + O + "/>" + line("M6 40 Q36 30 56 18", 4)); }
  var fogband = svg("0 0 1900 170", '<path d="M70 150 A56 56 0 0 1 74 40 Q230 4 380 44 Q560 -4 760 40 Q960 6 1140 44 Q1330 0 1500 42 Q1680 8 1800 40 A56 56 0 0 1 1816 150Z" fill="#D5D9E4" stroke="#8D90B3" stroke-width="5"/>');
  var puddle = svg("0 0 300 70", '<ellipse cx="150" cy="35" rx="144" ry="29" fill="#7CC4FF" ' + O + '/><ellipse class="ripple" cx="130" cy="34" rx="60" ry="11" fill="none" stroke="' + W + '" stroke-width="5"/>');
  function wicon(t) {
    var c = '<g transform="translate(4 ' + (t === "wind" ? 200 : 2) + ') scale(.218)">' + '<path d="M96 232 A74 74 0 0 1 92 88 A104 104 0 0 1 282 58 A88 88 0 0 1 424 104 A66 66 0 0 1 426 232Z" fill="' + wcol[t] + '" stroke="' + N + '" stroke-width="22" stroke-linejoin="round"/></g>';
    var x = {
      storm: '<path d="M64 46 L42 78 H58 L50 106 L80 68 H64 L74 46Z" fill="' + Y + '" ' + O + "/>",
      rain: [28, 60, 92].map(function (a, i) { var y = 62 + (i % 2) * 8; return '<path d="M' + a + " " + y + " q12 18 12 24 a12 12 0 0 1 -24 0 q0 -6 12 -24Z" + '" fill="#7CC4FF" ' + O + "/>"; }).join(""),
      wind: ["M8 46 H72 C94 46 94 14 74 16 C62 18 62 32 72 33", "M20 68 H96 C116 68 114 42 98 44", "M8 90 H64 C84 90 82 112 66 108"].map(function (d) { return line(d, 16) + line(d, 7, wcol.wind); }).join(""),
      fog: ["M14 68 H106", "M28 86 H92", "M14 104 H106"].map(function (d) { return line(d, 15) + line(d, 6, "#D5D9E4"); }).join("")
    }[t];
    return svg("0 0 120 116", (t === "wind" ? "" : c) + x, "ico");
  }

  /* ---------- сценки 640×330 ---------- */
  function kid(x, y, r, col, mood) { return circ(x, y, r, col) + face(x, y, r / 25, mood); }
  function star(x, y, k, c) { return '<path transform="translate(' + x + " " + y + ") scale(" + k + ')" d="M0 -30 L9 -10 L30 -8 L14 6 L19 28 L0 16 L-19 28 L-14 6 L-30 -8 L-9 -10Z" fill="' + c + '" ' + O + "/>"; }
  function pawn(x, y, c, mood) { return '<path d="M' + (x - 28) + " " + (y + 52) + " Q" + (x - 10) + " " + y + " " + x + " " + y + " Q" + (x + 10) + " " + y + " " + (x + 28) + " " + (y + 52) + 'Z" fill="' + c + '" ' + O + "/>" + kid(x, y - 14, 27, c, mood); }
  var snowG = '<path d="M-10 262 Q160 236 330 256 T650 250 V340 H-10Z" fill="' + W + '" ' + O + "/>";
  var grass = '<path d="M-10 268 Q160 248 330 262 T650 258 V340 H-10Z" fill="#8FDDB5" ' + O + "/>";
  function bg(c) { return '<rect x="-10" y="-10" width="660" height="350" fill="' + c + '"/>'; }
  var scenes = {
    game: function () {
      var P = [[80, 262], [162, 274], [244, 262], [326, 274], [408, 262], [490, 248], [540, 186]], cs = [B, Y, C, G, V, Y, W];
      return bg("#FFE7B8") + '<path d="M40 180 L590 120 L620 306 L20 318Z" fill="' + W + '" ' + O + "/>" +
        P.map(function (p, i) { return '<rect x="' + (p[0] - 34) + '" y="' + (p[1] - 24) + '" width="68" height="46" rx="12" fill="' + cs[i] + '" ' + O + "/>"; }).join("") +
        line("M590 170 V58", 7) + '<path d="M590 60 L520 82 L590 108Z" fill="' + G + '" ' + O + "/>" +
        pawn(534, 132, B, 1) + star(462, 66, .8, Y) + pawn(162, 214, C, -1) +
        '<g transform="translate(300 170) rotate(-12)"><rect x="-36" y="-36" width="72" height="72" rx="16" fill="' + W + '" ' + O + '/><circle r="8" fill="' + N + '"/></g>';
    },
    snowman: function () {
      return bg("#CFE6FB") + [60, 190, 330, 470, 590].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (40 + (i * 53) % 90) + '" r="8" fill="' + W + '"/>'; }).join("") + snowG +
        '<path d="M170 284 Q176 196 250 206 Q276 150 340 186 Q410 172 424 236 Q470 244 470 284Z" fill="' + W + '" ' + O + "/>" + line("M236 246 q16 -12 32 0 M330 228 q16 -12 32 0", 4, "#B9C6E4") +
        circ(316, 214, 7, N) + circ(322, 250, 7, N) + line("M196 214 L120 132 M146 160 L122 168 M146 160 L148 128", 7) + line("M436 232 L500 172 M476 194 L500 206", 7) +
        '<g transform="translate(540 236) rotate(24)">' + circ(0, 0, 50, W) + face(0, -4, 1.7, -1) + '<path d="M2 4 L46 16 L4 20Z" fill="#FF9A1F" ' + O + "/></g>" +
        '<g transform="translate(92 262) rotate(-16)"><path d="M-36 -52 H36 L28 22 H-28Z" fill="' + B + '" ' + O + '/><rect x="-46" y="14" width="92" height="16" rx="8" fill="' + B + '" ' + O + "/></g>";
    },
    poem: function () {
      return bg("#FFDCA8") + '<path d="M160 -10 H480 L560 260 H80Z" fill="#FFF3C4"/>' + '<rect x="-10" y="226" width="660" height="120" fill="' + E + '" ' + O + "/>" +
        '<path d="M-10 -10 H150 Q150 120 60 230 H-10Z" fill="' + C + '" ' + O + '/><path d="M650 -10 H490 Q490 120 580 230 H650Z" fill="' + C + '" ' + O + "/>" + line("M40 0 Q50 110 16 214 M96 0 Q100 90 52 190 M600 0 Q590 110 624 214 M544 0 Q540 90 588 190", 5) +
        line("M250 240 V118", 9) + line("M214 242 H286", 9) + '<rect x="224" y="46" width="52" height="82" rx="26" fill="' + V + '" ' + O + "/>" + line("M226 78 H274 M226 98 H274", 4) +
        '<g transform="translate(376 134) rotate(8)"><rect x="-58" y="-74" width="116" height="142" rx="12" fill="' + W + '" ' + O + "/>" + line("M-34 -44 H30 M-34 -18 H34 M-34 8 H20 M-34 34 H30", 6, B) + "</g>" +
        [70, 170, 270, 370, 470, 570].map(function (x, i) { return circ(x, 316, 44, [B, G, Y, V, G, B][i]); }).join("");
    },
    dog: function () {
      return bg("#D7EEFF") + grass +
        '<path d="M452 250 Q560 262 556 156 Q596 150 590 104" fill="none" stroke="' + N + '" stroke-width="34" stroke-linecap="round"/><path d="M452 250 Q560 262 556 156 Q596 150 590 104" fill="none" stroke="#A8713F" stroke-width="24" stroke-linecap="round"/>' +
        '<path d="M300 296 Q296 150 400 140 Q540 140 540 296 H480 V256 H372 V296Z" fill="' + E + '" ' + O + "/>" +
        '<path d="M246 74 Q250 20 330 24 Q414 26 414 106 Q414 170 340 176 L300 190 Q286 170 246 172 L186 150 Q176 108 246 96Z" fill="' + E + '" ' + O + "/>" +
        '<path d="M196 132 L282 122 Q286 166 246 172 L190 152Z" fill="#8B2E3C" ' + O + '/><path d="M206 132 L216 146 L228 130 M246 127 L256 140 L266 124" fill="' + W + '" ' + O + ' stroke-width="4"/>' +
        '<ellipse cx="196" cy="108" rx="17" ry="13" fill="' + N + '"/>' + circ(290, 76, 15, W) + '<circle cx="286" cy="78" r="6" fill="' + N + '"/>' + line("M266 52 L306 48", 7) +
        '<path d="M368 34 Q440 20 440 104 Q438 140 410 140 Q372 120 368 34Z" fill="#8A5A30" ' + O + "/>" + '<path d="M318 186 Q360 196 408 168" fill="none" stroke="' + N + '" stroke-width="26"/><path d="M318 186 Q360 196 408 168" fill="none" stroke="' + C + '" stroke-width="16"/>' +
        line("M150 104 Q132 132 150 164 M122 88 Q94 132 122 180", 8, C) + '<text x="22" y="66" font-family="Nunito,sans-serif" font-weight="900" font-size="62" fill="' + C + '" stroke="' + N + '" stroke-width="10" paint-order="stroke" stroke-linejoin="round">ГАВ!</text>';
    },
    toy: function () {
      return bg("#E4DBFA") + '<rect x="-10" y="262" width="660" height="80" fill="' + E + '" ' + O + "/>" +
        '<rect x="110" y="170" width="420" height="112" rx="26" fill="' + B + '" ' + O + '/><rect x="84" y="78" width="46" height="222" rx="20" fill="' + Y + '" ' + O + '/><rect x="510" y="134" width="46" height="166" rx="20" fill="' + Y + '" ' + O + "/>" +
        '<rect x="136" y="132" width="130" height="64" rx="28" fill="' + W + '" ' + O + "/>" + line("M170 236 h.1 M240 256 h.1 M310 232 h.1 M380 256 h.1 M450 232 h.1", 16, "#A9D6FF") +
        '<g fill="rgba(255,253,247,.65)" stroke="' + N + '" stroke-width="5" stroke-dasharray="13 12" stroke-linecap="round"><path d="M290 90 A25 25 0 1 1 322 58 Q346 44 372 58 A25 25 0 1 1 402 90 Q412 124 386 142 Q420 162 414 204 H278 Q274 162 306 142 Q282 124 290 90Z"/></g>' +
        '<text x="346" y="136" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="84" fill="' + C + '" stroke="' + N + '" stroke-width="10" paint-order="stroke">?</text>';
    },
    interrupt: function () {
      return bg("#FFE7B8") +
        '<path d="M40 26 H330 Q366 26 366 62 V140 Q366 176 330 176 H168 L124 216 L122 176 H76 Q40 176 40 140 V62 Q40 26 76 26Z" fill="' + W + '" ' + O + "/>" + star(104, 100, 1, Y) + line("M156 78 H300 M156 104 H270 M156 130 H290", 8, B) +
        '<path d="M300 58 H570 Q606 58 606 94 V160 Q606 196 570 196 H544 L532 232 L494 196 H300 Q264 196 264 160 V94 Q264 58 300 58Z" fill="' + C + '" ' + O + ' stroke-width="6"/>' +
        [340, 434, 528].map(function (x) { return line("M" + x + " 92 V136 M" + x + " 162 v.1", 17) + line("M" + x + " 92 V136 M" + x + " 162 v.1", 8, W); }).join("") +
        '<path d="M-10 300 H650 V340 H-10Z" fill="' + E + '" ' + O + "/>" + kid(110, 268, 45, B, -1) + kid(540, 278, 42, V, 0) + '<ellipse cx="540" cy="292" rx="12" ry="10" fill="#8B2E3C" ' + O + "/>";
    },
    queue: function () {
      var hc = [C, B, Y, G, V, C, B];
      return bg("#CFE6FB") + snowG +
        '<path d="M470 268 V64 H560 V268" fill="#E9C48F" ' + O + "/>" + line("M470 220 H560 M470 180 H560 M470 140 H560 M470 100 H560", 6) + '<path d="M556 64 Q590 80 604 160 Q614 240 660 254 V286 Q584 284 570 200 Q560 120 540 100 V64Z" fill="' + C + '" ' + O + "/>" + line("M470 64 V24 M560 64 V24 M470 26 H560", 7) +
        hc.map(function (c, i) {
          var x = 40 + i * 64, y = 226 + (i % 2) * 10;
          return '<path d="M' + (x - 26) + " " + (y + 62) + " Q" + (x - 28) + " " + (y + 16) + " " + x + " " + (y + 16) + " Q" + (x + 28) + " " + (y + 16) + " " + (x + 26) + " " + (y + 62) + 'Z" fill="' + c + '" ' + O + "/>" +
            circ(x, y, 27, "#FFE0C2") + face(x, y + 6, .9, i === 0 ? -1 : 0) + '<path d="M' + (x - 28) + " " + (y - 6) + " Q" + x + " " + (y - 58) + " " + (x + 28) + " " + (y - 6) + 'Z" fill="' + c + '" ' + O + "/>" + circ(x, y - 36, 8, W);
        }).join("") +
        circ(180, 84, 50, W) + line("M180 54 V84 L202 98", 7) + line("M92 84 h.1 M58 84 h.1 M268 84 h.1 M302 84 h.1", 16);
    },
    cannot: function () {
      return bg("#D7EEFF") + grass +
        '<path d="M262 24 H560 Q600 24 600 64 V120 Q600 160 560 160 H520 L500 204 L462 160 H262 Q222 160 222 120 V64 Q222 24 262 24Z" fill="' + W + '" ' + O + ' stroke-width="6"/>' +
        '<text x="411" y="113" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="54" fill="' + N + '">Не вмієш!</text>' +
        kid(512, 252, 48, G, 0) + '<ellipse cx="512" cy="268" rx="13" ry="10" fill="#8B2E3C" ' + O + "/>" +
        kid(120, 246, 52, Y, -1) +
        '<g transform="translate(264 246) rotate(9)"><path d="M0 -84 L52 -22 L0 58 L-52 -22Z" fill="' + C + '" ' + O + "/>" + line("M0 -84 V58 M-52 -22 H52", 5) + "</g>" + line("M256 304 Q300 322 330 298 T396 300", 6) + '<path d="M322 288 l18 10 l-18 12Z M378 290 l18 10 l-18 12Z" fill="' + Y + '" ' + O + "/>";
    }
  };

  window.Art = {
    icon: icon, flower: flower, hero: hero, heroStem: function (d) { return '<path class="stem" pathLength="1" d="' + d + '" stroke="' + N + '" stroke-width="30"/><path class="stem" pathLength="1" d="' + d + '" stroke="' + S + '" stroke-width="19"/>'; },
    sun: sun, hills: hills, ground: ground, softcloud: softcloud, rainbow: rainbow, butterfly: butterfly,
    weatherCloud: weatherCloud, bank: bank, bolt: bolt, drop: drop, swirl: swirl, leaf: leaf, fogband: fogband, puddle: puddle, wicon: wicon,
    scene: function (k) { return scenes[k] ? svg("0 0 640 330", scenes[k](), "scene") : ""; },
    arrow: svg("0 0 60 40", line("M6 20 H48 M34 6 L50 20 L34 34", 7), "arrow")
  };
})();
