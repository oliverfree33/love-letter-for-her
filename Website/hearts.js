(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cv = document.getElementById("heart");
  var ctx = cv.getContext("2d");
  var topEl = document.getElementById("hpTop");
  var bottomEl = document.getElementById("hpBottom");
  var wordEl = document.getElementById("hpWord");
  var langEl = document.getElementById("hpLang");
  var listEl = document.getElementById("hpList");
  var HINT = langEl.textContent;

  var PHRASES = [
    ["I love you", "English"],
    ["Te amo", "Spanish"], ["Te quiero", "Spanish", "I love you (affectionate)"],
    ["T'estimo", "Catalan"], ["Quérote", "Galician"], ["Maite zaitut", "Basque"], ["T'aimi", "Occitan"],
    ["Je t'aime", "French"], ["Je t'adore", "French", "I adore you"],
    ["Ti amo", "Italian"], ["Ti voglio bene", "Italian", "I love you (affectionate)"],
    ["Eu te amo", "Portuguese (Brazil)"], ["Amo-te", "Portuguese (Portugal)"],
    ["Te iubesc", "Romanian"],
    ["Ich liebe dich", "German"], ["Ich hab dich lieb", "German", "I love you (warm, informal)"],
    ["Ik hou van je", "Dutch"], ["Ek is lief vir jou", "Afrikaans"], ["Ik hâld fan dy", "West Frisian"], ["Ech hunn dech gär", "Luxembourgish"],
    ["Jag älskar dig", "Swedish"], ["Jeg elsker dig", "Danish"], ["Jeg elsker deg", "Norwegian"], ["Ég elska þig", "Icelandic"],
    ["Eg elski teg", "Faroese"], ["Rakastan sinua", "Finnish"], ["Ma armastan sind", "Estonian"],
    ["Es tevi mīlu", "Latvian"], ["Aš tave myliu", "Lithuanian"],
    ["Kocham cię", "Polish"], ["Miluji tě", "Czech"], ["Ľúbim ťa", "Slovak"], ["Ljubim te", "Slovenian"],
    ["Volim te", "Croatian, Serbian and Bosnian"], ["Волим те", "Serbian (Cyrillic)"], ["Те сакам", "Macedonian"],
    ["Обичам те", "Bulgarian"], ["Я тебя люблю", "Russian"], ["Я тебе кохаю", "Ukrainian"], ["Я цябе кахаю", "Belarusian"],
    ["Szeretlek", "Hungarian"], ["Të dua", "Albanian"], ["Σ' αγαπώ", "Greek"], ["Inħobbok", "Maltese"], ["Seni seviyorum", "Turkish"],
    ["Tá grá agam duit", "Irish"], ["Tha gaol agam ort", "Scottish Gaelic"], ["Rwy'n dy garu di", "Welsh"],
    ["Da garout a ran", "Breton"], ["My a'th kar", "Cornish"], ["Mi amas vin", "Esperanto"], ["अहं त्वां प्रेम करोमि", "Sanskrit"],
    ["אני אוהב אותך", "Hebrew", "I love you (a man speaking)"], ["אני אוהבת אותך", "Hebrew", "I love you (a woman speaking)"],
    ["أحبك", "Arabic"], ["دوستت دارم", "Persian"], ["مجھے تم سے محبت ہے", "Urdu"], ["Ez te hez dikim", "Kurdish (Kurmanji)"],
    ["איך האָב דיך ליב", "Yiddish"],
    ["मैं तुमसे प्यार करता हूँ", "Hindi", "I love you (a man speaking)"], ["मैं तुमसे प्यार करती हूँ", "Hindi", "I love you (a woman speaking)"],
    ["আমি তোমাকে ভালোবাসি", "Bengali"], ["ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ", "Punjabi", "I love you (a man speaking)"],
    ["હું તને પ્રેમ કરું છું", "Gujarati"], ["मी तुझ्यावर प्रेम करतो", "Marathi", "I love you (a man speaking)"],
    ["நான் உன்னை காதலிக்கிறேன்", "Tamil"], ["నేను నిన్ను ప్రేమిస్తున్నాను", "Telugu"], ["ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ", "Kannada"],
    ["ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു", "Malayalam"], ["म तिमीलाई माया गर्छु", "Nepali"], ["මම ඔබට ආදරෙයි", "Sinhala"],
    ["ฉันรักเธอ", "Thai"], ["Anh yêu em", "Vietnamese", "I love you (a man to a woman)"], ["Em yêu anh", "Vietnamese", "I love you (a woman to a man)"],
    ["ខ្ញុំស្រលាញ់អ្នក", "Khmer"], ["ຂ້ອຍຮັກເຈົ້າ", "Lao"], ["ချစ်တယ်", "Burmese"],
    ["Aku cinta kamu", "Indonesian"], ["Saya cintakan awak", "Malay"], ["Mahal kita", "Filipino"], ["Gihigugma ko ikaw", "Cebuano"],
    ["Ay-ayatenka", "Ilocano"], ["Kuv hlub koj", "Hmong"],
    ["我爱你", "Chinese (Mandarin, Simplified)"], ["我愛你", "Chinese (Traditional)"],
    ["愛してる", "Japanese"], ["大好き", "Japanese", "I love you (very much)"], ["사랑해", "Korean"], ["사랑해요", "Korean", "I love you (polite)"],
    ["Би чамд хайртай", "Mongolian"],
    ["Мен сені сүйемін", "Kazakh"], ["Men seni sevaman", "Uzbek"], ["Мен сени сүйөм", "Kyrgyz"], ["Mən səni sevirəm", "Azerbaijani"],
    ["Men seni söýýärin", "Turkmen"], ["Мин сине яратам", "Tatar"], ["مەن سېنى ياخشى كۆرىمەن", "Uyghur"], ["Ман туро дӯст медорам", "Tajik"],
    ["მიყვარხარ", "Georgian"], ["Ես քեզ սիրում եմ", "Armenian"],
    ["Nakupenda", "Swahili"], ["Ngiyakuthanda", "Zulu"], ["Ndiyakuthanda", "Xhosa"], ["Ndinokuda", "Shona"],
    ["Kea o rata", "Sesotho"], ["Ke a go rata", "Setswana"],
    ["እወድሃለሁ", "Amharic", "I love you (to a man)"], ["እወድሻለሁ", "Amharic", "I love you (to a woman)"],
    ["Mo nífẹ̀ẹ́ rẹ", "Yoruba"], ["A hụrụ m gị n'anya", "Igbo"], ["Ina son ka", "Hausa", "I love you (to a man)"], ["Ina son ki", "Hausa", "I love you (to a woman)"],
    ["Waan ku jeclahay", "Somali"], ["Tiako ianao", "Malagasy"], ["Dama la bëgg", "Wolof"], ["Me dɔ wo", "Twi"], ["Ndagukunda", "Kinyarwanda"],
    ["Aloha au iā ʻoe", "Hawaiian"], ["Kei te aroha au ki a koe", "Māori"], ["Ou te alofa ia te oe", "Samoan"],
    ["ʻOku ou ʻofa ʻiate koe", "Tongan"], ["Au domoni iko", "Fijian"], ["Ua here vau ia oe", "Tahitian"],
    ["Munayki", "Quechua"], ["Rohayhu", "Guaraní"], ["Mwen renmen w", "Haitian Creole"], ["Mi stima bo", "Papiamento"],
    ["Mi laikim yu tumas", "Tok Pisin"]
  ];
  PHRASES.forEach(function (p) {
    var li = document.createElement("li");
    li.textContent = p[0] + " (" + p[1] + "): " + (p[2] || "I love you");
    listEl.appendChild(li);
  });

  var FONT = '"DM Sans", system-ui, -apple-system, "Segoe UI", "Noto Sans", sans-serif';
  var TIERS = [0.82, 1, 1.32];            
  var TIER_ODDS = [0.4, 0.42, 0.18];
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  var pal = ["#b0305a", "#8a4fb3", "#c2386c", "#6f4aa0", "#d36a93"], accent = "#b0305a", accentRgb = "176,48,90";
  function readColours() {
    var cs = getComputedStyle(document.documentElement);
    pal = ["--w1", "--w2", "--w3", "--w4", "--w5"].map(function (n, i) { return cs.getPropertyValue(n).trim() || pal[i]; });
    accent = cs.getPropertyValue("--accent").trim() || accent;
    var m = /^#([0-9a-f]{6})$/i.exec(accent);
    if (m) accentRgb = [0, 2, 4].map(function (i) { return parseInt(m[1].substr(i, 2), 16); }).join(",");
  }
  var dq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  if (dq && dq.addEventListener) dq.addEventListener("change", function () { readColours(); if (reduce) draw(); });
  if (window.MutationObserver) new MutationObserver(function () { readColours(); if (reduce) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  var OUT = [], XM = 0, YMIN = 1e9, YMAX = -1e9;
  (function () {
    for (var i = 0; i < 400; i++) {
      var t = (i / 400) * Math.PI * 2;
      var x = 16 * Math.pow(Math.sin(t), 3);
      var y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      OUT.push([x, y]);
      XM = Math.max(XM, Math.abs(x)); YMIN = Math.min(YMIN, y); YMAX = Math.max(YMAX, y);
    }
  })();
  var YMID = (YMIN + YMAX) / 2;

  var dpr = 1, vw = 0, vh = 0, G = { cx: 0, cy: 0, S: 10, top: 0, bottom: 0 };
  var fs = 11, U = 1;
  var words = [], deck = [], widthCache = {}, T = 0;
  var selected = null, selUntil = 0, rings = [], hover = null;
  var ptr = { x: -9999, y: -9999, active: false, touch: false }, down = null;
  var K_SETTLE = 3.6, BEAT = 1.6, RIPPLE = 0.55, FORM = 4.2;

  function measure() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth; vh = window.innerHeight;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    var tr = topEl.getBoundingClientRect(), br = bottomEl.getBoundingClientRect();
    var availTop = tr.bottom + 4, availBot = br.top - 4;
    var availH = Math.max(160, availBot - availTop), availW = vw - 24;
    var S = Math.min(Math.min(availW, 820) / (2 * XM), availH / (YMAX - YMIN));
    G.S = S; G.cx = vw / 2; G.cy = availTop + availH / 2;
    G.top = G.cy - (YMAX - YMID) * S; G.bottom = G.cy + (YMID - YMIN) * S;
    var Wh = 2 * XM * S;
    fs = clamp(Wh / 66, 8, 12.5);
    U = clamp(Wh / 420, 0.7, 1.3);
  }

  function spans(py) {
    var uy = (G.cy - py) / G.S + YMID, xs = [];
    for (var i = 0; i < OUT.length; i++) {
      var a = OUT[i], b = OUT[(i + 1) % OUT.length];
      if ((a[1] <= uy && b[1] > uy) || (b[1] <= uy && a[1] > uy)) xs.push(a[0] + (uy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort(function (p, q) { return p - q; });
    var out = [];
    for (var k = 0; k + 1 < xs.length; k += 2) out.push([G.cx + xs[k] * G.S, G.cx + xs[k + 1] * G.S]);
    return out;
  }
  function intersect(A, B) {
    var r = [], i = 0, j = 0;
    while (i < A.length && j < B.length) {
      var lo = Math.max(A[i][0], B[j][0]), hi = Math.min(A[i][1], B[j][1]);
      if (hi > lo) r.push([lo, hi]);
      if (A[i][1] < B[j][1]) i++; else j++;
    }
    return r;
  }
  function widthOf(t, size) {
    var key = size + "|" + t;
    if (widthCache[key] === undefined) { ctx.font = "500 " + size + "px " + FONT; widthCache[key] = ctx.measureText(t).width; }
    return widthCache[key];
  }
  function pick(maxW, size) {
    if (deck.length < 30) deck = deck.concat(shuffle(PHRASES.slice()));
    for (var i = 0; i < Math.min(18, deck.length); i++) if (widthOf(deck[i][0], size) <= maxW) return deck.splice(i, 1)[0];
    var fit = PHRASES.filter(function (p) { return widthOf(p[0], size) <= maxW; });
    return fit.length ? fit[Math.floor(Math.random() * fit.length)] : null;
  }
  function pickTier() {
    var r = Math.random(), s = 0;
    for (var i = 0; i < TIERS.length; i++) { s += TIER_ODDS[i]; if (r < s) return i; }
    return 1;
  }

  function build(gather) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    widthCache = {}; deck = []; words = []; selected = null; hover = null; rings = [];
    var y = G.top + 1;
    while (y < G.bottom - fs * 0.6) {
      var tier = pickTier(), size = fs * TIERS[tier], h = size * 1.5, py = y + h / 2;
      var segs = intersect(intersect(spans(py - h * 0.42), spans(py)), spans(py + h * 0.42));
      segs.forEach(function (seg) {
        var lo = seg[0] + size * 0.4, hi = seg[1] - size * 0.4, avail = hi - lo, picked = [], used = 0, gapMin = size * 0.9;
        if (avail < size * 2.5) return;
        for (;;) {
          var p = pick(avail - used - (picked.length ? gapMin : 0), size);
          if (!p) break;
          picked.push(p); used += widthOf(p[0], size) + (picked.length > 1 ? gapMin : 0);
        }
        if (!picked.length) return;
        var total = 0;
        picked.forEach(function (p) { total += widthOf(p[0], size); });
        var gap = picked.length > 1 ? Math.min((avail - total) / (picked.length - 1), size * 2.4) : 0;
        var x = lo + (avail - (total + gap * (picked.length - 1))) / 2;
        picked.forEach(function (p) {
          var w = widthOf(p[0], size);
          words.push(makeWord(p, w, size, tier, x + w / 2, py));
          x += w + gap;
        });
      });
      y += h;
    }
    words.forEach(function (w) { w.d = clamp(Math.hypot(w.hx - G.cx, w.hy - G.cy) / (G.S * 17), 0, 1.2); });
    if (gather) words.forEach(scatterAway);
    setCaption(null);
  }
  function makeWord(p, w, size, tier, x, y) {
    var r = Math.random();
    return {
      t: p[0], lang: p[1], gloss: p[2] || "I love you", w: w, size: size, tier: tier,
      hx: x, hy: y, ox: 0, oy: 0, vx: 0, vy: 0, d: 0,
      rot: 0, vr: 0, tilt: rand(-0.045, 0.045),
      delay: 0, kg: rand(2.2, 4.8), curl: rand(0.25, 0.8) * (Math.random() < 0.5 ? -1 : 1),
      alpha: 1, landed: true, hl: 0,
      col: r < 0.3 ? 0 : r < 0.5 ? 1 : r < 0.7 ? 2 : r < 0.85 ? 3 : 4
    };
  }
  function scatterAway(w) {
    if (reduce) { w.ox = w.oy = w.vx = w.vy = w.rot = w.vr = 0; w.alpha = 1; w.landed = true; w.delay = 0; return; }
    var a = rand(0, 6.2832), r = Math.max(vw, vh) * rand(0.45, 0.95);
    var sx = clamp(G.cx + Math.cos(a) * r, -50, vw + 50), sy = clamp(G.cy + Math.sin(a) * r, -50, vh + 50);
    w.ox = sx - w.hx; w.oy = sy - w.hy; w.vx = w.vy = 0;
    w.rot = rand(-1.3, 1.3); w.vr = rand(-0.8, 0.8);
    w.delay = rand(0, 2); w.alpha = 0; w.landed = false;
  }

  function hitTest(x, y) {
    var best = null, bs = 1e9;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w.alpha < 0.3) continue;
      var dx = Math.abs(x - (w.hx + w.ox)), dy = Math.abs(y - (w.hy + w.oy));
      var s = Math.max(dx / (w.w / 2 + 8), dy / (w.size * 0.75 + 6));
      if (s <= 1 && s < bs) { bs = s; best = w; }
    }
    return best;
  }
  function burst(x, y, except) {
    if (reduce) return;
    var R = 120 * U, V = 480 * U;
    words.forEach(function (w) {
      if (w === except) return;
      var dx = w.hx + w.ox - x, dy = w.hy + w.oy - y, d = Math.hypot(dx, dy);
      if (d >= R) return;
      if (d < 1) { var a = rand(0, 6.2832); dx = Math.cos(a); dy = Math.sin(a); d = 1; }
      var f = 1 - d / R; f *= f;
      w.vx += dx / d * f * V; w.vy += dy / d * f * V; w.vr += rand(-3, 3) * f;
      w.landed = true;
    });
  }
  function setCaption(w) {
    if (w) {
      wordEl.textContent = w.t;
      langEl.textContent = w.lang + " | " + w.gloss;
      langEl.classList.remove("is-hint");
      wordEl.classList.remove("pop"); void wordEl.offsetWidth; wordEl.classList.add("pop");
    } else {
      wordEl.textContent = ""; langEl.textContent = HINT; langEl.classList.add("is-hint");
    }
  }
  function select(w) {
    if (!w) return;
    selected = w; selUntil = T + 4.5;
    rings.push({ x: w.hx + w.ox, y: w.hy + w.oy, t0: T, r: Math.max(w.w * 0.5, 24) });
    setCaption(w);
    if (reduce) draw();
  }
  function pickRandom() {
    var ready = words.filter(function (w) { return w.alpha > 0.5 && w !== selected; });
    if (ready.length) select(ready[Math.floor(Math.random() * ready.length)]);
  }

  cv.addEventListener("pointerdown", function (e) {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.active = true; ptr.touch = e.pointerType !== "mouse";
    var hit = hitTest(e.clientX, e.clientY);
    down = { x: e.clientX, y: e.clientY, t: performance.now(), hit: hit };
    burst(e.clientX, e.clientY, hit);
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* not needed */ }
  });
  cv.addEventListener("pointermove", function (e) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.active = true; ptr.touch = e.pointerType !== "mouse"; });
  cv.addEventListener("pointerup", function (e) {
    if (down && down.hit && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 && performance.now() - down.t < 700) select(down.hit);
    if (e.pointerType !== "mouse") ptr.active = false;
    down = null;
  });
  function pointerGone() { ptr.active = false; down = null; }
  cv.addEventListener("pointerleave", pointerGone);
  cv.addEventListener("pointercancel", pointerGone);

  document.getElementById("pickBtn").addEventListener("click", pickRandom);
  document.getElementById("againBtn").addEventListener("click", function () {
    T = 0; selected = null; rings = []; hover = null; setCaption(null);
    words.forEach(scatterAway);
    if (reduce) draw();
  });

  function pulse(tau) {
    if (tau < 0) return 0;
    var u = tau % BEAT;
    function g(c, wd) { var z = (u - c) / wd; return Math.exp(-z * z); }
    return g(0.13, 0.09) + 0.6 * g(0.45, 0.11);
  }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  function step(dt) {
    var R = 72 * U, A = 520 * U, pushing = ptr.active && !reduce;
    hover = (ptr.active && !ptr.touch) ? hitTest(ptr.x, ptr.y) : null;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var target = w === hover ? 0.7 : (w === selected && T < selUntil ? 1 : 0);
      w.hl += (target - w.hl) * Math.min(1, dt * 8);
      if (T < w.delay) continue;
      var k = w.landed ? K_SETTLE : w.kg;
      var c = 2 * Math.sqrt(k) * (w.landed ? 0.75 : 0.6);
      var ax = -k * w.ox - c * w.vx, ay = -k * w.oy - c * w.vy;
      if (!w.landed) { ax -= w.vy * w.curl; ay += w.vx * w.curl; }
      if (pushing && w !== hover) {
        var dx = w.hx + w.ox - ptr.x, dy = w.hy + w.oy - ptr.y, d = Math.hypot(dx, dy);
        if (d < R && d > 0.01) { var f = 1 - d / R; f *= f; ax += dx / d * f * A; ay += dy / d * f * A; }
      }
      w.vx += ax * dt; w.vy += ay * dt;
      w.ox += w.vx * dt; w.oy += w.vy * dt;
      var ar = -5 * w.rot - 3.2 * w.vr;
      w.vr += ar * dt; w.rot += w.vr * dt;
      if (w.alpha < 1) w.alpha = Math.min(1, w.alpha + dt / 1.1);
      if (!w.landed && T - w.delay > 0.8 && Math.hypot(w.ox, w.oy) < 8 && Math.hypot(w.vx, w.vy) < 50) w.landed = true;
    }
  }

  var curFont = "";
  function setFont(weight, size) {
    var f = weight + " " + size.toFixed(2) + "px " + FONT;
    if (f !== curFont) { ctx.font = f; curFont = f; }
  }
  function drawWord(w, amp, hot) {
    var x = w.hx + w.ox, y = w.hy + w.oy, s = 1, a = w.alpha;
    if (amp > 0) {
      var p = pulse(T - w.d * RIPPLE) * amp;
      x += (x - G.cx) * 0.035 * p; y += (y - G.cy) * 0.035 * p;
      s = 1 + 0.12 * p; a = a * (0.8 + 0.2 * Math.min(1, p * 1.2 + 0.4));
    } else a *= 0.9;
    if (hot) {
      s *= 1 + 0.3 * w.hl; a = 1;
      ctx.fillStyle = accent; ctx.shadowColor = accent; ctx.shadowBlur = 16 * w.hl;
      setFont(700, w.size);
    } else {
      ctx.fillStyle = pal[w.col];
      setFont(500, w.size);
    }
    ctx.globalAlpha = Math.min(1, a);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, x * dpr, y * dpr);
    ctx.rotate(w.tilt + w.rot);
    ctx.fillText(w.t, 0, 0);
    if (hot) { ctx.shadowBlur = 0; ctx.shadowColor = "transparent"; }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    var amp = reduce ? 0 : smooth((T - FORM) / 2.5);
    var intro = reduce ? 1 : smooth(T / 3);

    var glow = (0.08 + 0.11 * pulse(T) * amp) * intro;
    var gr = ctx.createRadialGradient(G.cx, G.cy, 0, G.cx, G.cy, G.S * 20);
    gr.addColorStop(0, "rgba(" + accentRgb + "," + glow + ")");
    gr.addColorStop(1, "rgba(" + accentRgb + ",0)");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, vw, vh);

    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    curFont = "";
    var hot = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w.alpha <= 0.01) continue;
      if (w.hl > 0.03) { hot.push(w); continue; }
      drawWord(w, amp, false);
    }
    hot.forEach(function (w) { drawWord(w, amp, true); });

    for (var j = rings.length - 1; j >= 0; j--) {
      var q = rings[j], k = (T - q.t0) / 0.9;
      if (k >= 1) { rings.splice(j, 1); continue; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = (1 - k) * 0.7;
      ctx.strokeStyle = accent; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r + k * 46, 0, 6.2832); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  var last = 0, tick = 0, rafId = 0;
  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now; T += dt;
    if ((tick++ % 120) === 0) readColours();
    step(dt);
    draw();
    rafId = requestAnimationFrame(frame);
  }
  function run() { if (reduce || rafId || !words.length) return; last = performance.now(); rafId = requestAnimationFrame(frame); }
  function halt() { cancelAnimationFrame(rafId); rafId = 0; }
  document.addEventListener("visibilitychange", function () { if (document.hidden) halt(); else run(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) run(); });

  function start() {
    readColours(); measure(); build(true);
    if (reduce) draw(); else run();
  }
  var fontsReady = document.fonts && document.fonts.load
    ? Promise.race([document.fonts.load('500 14px "DM Sans"'), new Promise(function (r) { setTimeout(r, 1500); })])
    : Promise.resolve();
  fontsReady.then(start, start);

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!words.length) return;
      readColours(); measure(); build(false);
      if (reduce) draw();
    }, 200);
  });

  var backLink = document.getElementById("backLink");
  backLink.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    document.body.classList.add("leaving");
    setTimeout(function () { location.href = backLink.href; }, reduce ? 0 : 350);
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) document.body.classList.remove("leaving"); });
})();
