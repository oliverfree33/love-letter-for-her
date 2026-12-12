(function () {
  var envelope = document.getElementById("envelope");
  var wrap = document.getElementById("envelopeWrap");
  var reveal = document.getElementById("reveal");
  var letter = document.getElementById("letter");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ambientEl = document.getElementById("ambient");
  var canvas = document.getElementById("petals");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var petals = [], palette = [], running = false, last = 0, tick = 0, w = 0, h = 0, rafId = 0, stopTimer = 0;

  function readPalette() {
    var cs = getComputedStyle(document.documentElement);
    palette = ["--petal-1", "--petal-2", "--petal-3"].map(function (name) {
      return cs.getPropertyValue(name).trim() || "#f08fae";
    });
  }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function makePetal(fromTop) {
    var s = rand(7, 14);
    return {
      x: rand(0, w), y: fromTop ? rand(-60, -10) : rand(-20, h),
      s: s, vy: rand(24, 48) * (s / 10),
      sway: rand(18, 46), swaySpeed: rand(0.4, 0.9), phase: rand(0, 6.28),
      rot: rand(0, 6.28), vr: rand(-0.8, 0.8), flip: rand(0.8, 1.8),
      c: Math.floor(rand(0, 3)), a: rand(0.45, 0.85), t: 0
    };
  }
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.max(14, Math.min(34, Math.round(w / 40)));
    while (petals.length < count) petals.push(makePetal(false));
    petals.length = count;
  }
  function drawPetal(p, x) {
    var s = p.s;
    var f = Math.max(0.2, Math.abs(Math.cos(p.t * p.flip + p.phase)));
    ctx.save();
    ctx.translate(x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(f, 1);
    ctx.globalAlpha = p.a;
    ctx.fillStyle = palette[p.c];
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.8, s * 0.6, 0, s);
    ctx.bezierCurveTo(-s * 0.8, s * 0.6, -s * 0.9, -s * 0.6, 0, -s);
    ctx.fill();
    ctx.restore();
  }
  function frame(now) {
    if (!running) return;
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if ((tick++ & 127) === 0) readPalette();
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < petals.length; i++) {
      var p = petals[i];
      p.t += dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > h + 30) { petals[i] = makePetal(true); continue; }
      drawPetal(p, p.x + Math.sin(p.t * p.swaySpeed + p.phase) * p.sway);
    }
    rafId = requestAnimationFrame(frame);
  }
  function startPetals() {
    if (!ctx || reduce || running) return;
    readPalette(); resize();
    running = true; last = performance.now();
    rafId = requestAnimationFrame(frame);
  }
  function stopPetals() { running = false; cancelAnimationFrame(rafId); }
  function showAmbient(on) {
    if (!ambientEl) return;
    clearTimeout(stopTimer);
    ambientEl.classList.toggle("off", !on);
    if (on) startPetals(); else stopTimer = window.setTimeout(stopPetals, 700);
  }
  window.addEventListener("resize", function () { if (running) resize(); });
  showAmbient(true);

  var planeCv = document.getElementById("plane");
  var pctx = planeCv && planeCv.getContext ? planeCv.getContext("2d") : null;
  var pw = 0, ph = 0, unit = 1, plane = null, planeColors = null, planeLast = 0, planeTick = 0, nextLoopAt = 0;
  var TRAIL_SECONDS = 3.5;

  function readPlaneColors() {
    var cs = getComputedStyle(document.documentElement);
    planeColors = {
      paper: cs.getPropertyValue("--plane").trim() || "#ffffff",
      shade: cs.getPropertyValue("--plane-shade").trim() || "#e4d9ee",
      edge: cs.getPropertyValue("--plane-edge").trim() || "#9a8bb0"
    };
  }
  function planeResize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    pw = window.innerWidth; ph = window.innerHeight;
    planeCv.width = Math.round(pw * dpr); planeCv.height = Math.round(ph * dpr);
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    unit = Math.max(0.7, Math.min(1.2, Math.min(pw, ph) / 600));
    if (plane) plane.v = Math.max(70, Math.min(130, Math.min(pw, ph) * 0.16));
  }
  function pickTarget() {
    var m = Math.random() < 0.2 ? -0.06 : 0.1;
    plane.tx = rand(pw * m, pw * (1 - m));
    plane.ty = rand(ph * m, ph * (1 - m));
  }
  function drawPaperPlane(p) {
    pctx.save();
    pctx.translate(p.x, p.y);
    pctx.rotate(p.a + 0.04 * Math.sin(p.t * 1.3));
    pctx.scale(unit * 1.15, unit * 1.15 * Math.max(0.25, Math.cos(p.bank)));
    pctx.shadowColor = "rgba(30, 15, 50, 0.22)";
    pctx.shadowBlur = 10;
    pctx.shadowOffsetY = 8;
    pctx.lineJoin = "round";
    pctx.lineWidth = 1;
    pctx.strokeStyle = planeColors.edge;
    pctx.fillStyle = planeColors.paper;
    pctx.beginPath(); pctx.moveTo(24, 0); pctx.lineTo(-16, -13); pctx.lineTo(-8, 0); pctx.closePath(); pctx.fill(); pctx.stroke();
    pctx.fillStyle = planeColors.shade;
    pctx.beginPath(); pctx.moveTo(24, 0); pctx.lineTo(-16, 13); pctx.lineTo(-8, 0); pctx.closePath(); pctx.fill(); pctx.stroke();
    pctx.shadowColor = "transparent";
    pctx.beginPath(); pctx.moveTo(24, 0); pctx.lineTo(-8, 0); pctx.lineTo(-13, 5); pctx.closePath(); pctx.fill(); pctx.stroke();
    pctx.restore();
  }
  function planeFrame(now) {
    var dt = Math.min((now - planeLast) / 1000, 0.05) || 0.016;
    planeLast = now;
    if ((planeTick++ & 127) === 0) readPlaneColors();
    var p = plane, before = p.a;
    p.t += dt;

    if (p.loop > 0) {
      var spin = 2.2 * dt;
      p.a += p.loopDir * spin; p.loop -= spin;
    } else {
      var want = Math.atan2(p.ty - p.y, p.tx - p.x);
      var diff = Math.atan2(Math.sin(want - p.a), Math.cos(want - p.a));
      var maxTurn = 1.1 * dt;
      p.a += Math.max(-maxTurn, Math.min(maxTurn, diff));
      if (Math.hypot(p.tx - p.x, p.ty - p.y) < (p.v / 1.1) * 1.4) pickTarget();
      if (p.t > nextLoopAt) {
        var roomy = p.x > pw * 0.2 && p.x < pw * 0.8 && p.y > ph * 0.2 && p.y < ph * 0.8;
        if (roomy) { p.loop = Math.PI * 2; p.loopDir = Math.random() < 0.5 ? -1 : 1; nextLoopAt = p.t + rand(14, 28); }
        else nextLoopAt = p.t + 2;
      }
    }
    var turnRate = (p.a - before) / dt;
    p.bank += (Math.max(-0.9, Math.min(0.9, turnRate * 0.5)) - p.bank) * Math.min(1, dt * 4);
    p.x += Math.cos(p.a) * p.v * dt;
    p.y += Math.sin(p.a) * p.v * dt;

    p.since += p.v * dt;
    if (p.since > 16 * unit) {
      p.since = 0;
      p.trail.push({ x: p.x - Math.cos(p.a) * 14 * unit, y: p.y - Math.sin(p.a) * 14 * unit, t: p.t });
    }
    while (p.trail.length && p.t - p.trail[0].t > TRAIL_SECONDS) p.trail.shift();

    pctx.clearRect(0, 0, pw, ph);
    pctx.fillStyle = planeColors.edge;
    for (var i = 0; i < p.trail.length; i++) {
      var d = p.trail[i];
      pctx.globalAlpha = Math.max(0, 1 - (p.t - d.t) / TRAIL_SECONDS) * 0.55;
      pctx.beginPath(); pctx.arc(d.x, d.y, 1.8 * unit, 0, 6.2832); pctx.fill();
    }
    pctx.globalAlpha = 1;
    drawPaperPlane(p);
    requestAnimationFrame(planeFrame);
  }
  function planeStart() {
    if (!pctx || reduce) return;
    readPlaneColors();
    plane = { x: -40, y: rand(0.25, 0.7) * window.innerHeight, a: 0, v: 90, tx: 0, ty: 0, bank: 0, loop: 0, loopDir: 1, t: 0, since: 0, trail: [] };
    planeResize();
    pickTarget();
    nextLoopAt = rand(8, 14);
    window.addEventListener("resize", planeResize);
    planeLast = performance.now();
    requestAnimationFrame(planeFrame);
  }
  planeStart();

  Array.prototype.forEach.call(document.querySelectorAll("details[data-film]"), function (d) {
    var v = Array.prototype.map.call(d.querySelectorAll(".facts dd"), function (x) { return x.textContent.trim(); });
    var sub = d.querySelector(".note-sub");
    if (sub) sub.textContent = [v[0], v[1], v[2]].filter(Boolean).join(" · ");
    var link = d.querySelector(".poster");
    if (link) link.setAttribute("aria-label", "Open " + v[0] + " on IMDb");
    var img = d.querySelector(".poster img");
    if (img) img.alt = "Poster for " + v[0];
  });
  var POSTER_TYPES = [".jpg", ".jpeg", ".png", ".webp"];
  Array.prototype.forEach.call(document.querySelectorAll(".poster img, .artwork img"), function (img) {
    var base = (img.getAttribute("src") || "").replace(/\.[a-z]+$/i, "");
    var tried = 0;
    function tryNext() {
      tried++;
      if (tried < POSTER_TYPES.length) img.src = base + POSTER_TYPES[tried];
      else img.parentNode.classList.add("missing");
    }
    img.addEventListener("error", tryNext);
    if (img.complete && img.naturalWidth === 0) tryNext();
  });

  var START = { year: 2026, month: 8, day: 22 };

  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function dayNumber(y, m, d) { return Math.round(Date.UTC(y, m, d) / 86400000); }

  function renderTogether() {
    var mainEl = document.getElementById("togetherMain");
    var subEl = document.getElementById("togetherSub");
    if (!mainEl || !subEl) return;
    var now = new Date();
    var ty = now.getFullYear(), tm = now.getMonth(), td = now.getDate();
    var sm = START.month - 1;
    var today = dayNumber(ty, tm, td);
    var total = today - dayNumber(START.year, sm, START.day);

    if (total < 0) {
      mainEl.textContent = "Not long now";
      subEl.textContent = plural(-total, "day") + " until our story begins";
      return;
    }

    var y = ty - START.year, m = tm - sm, d = td - START.day;
    if (d < 0) { m--; d += new Date(ty, tm, 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    var bits = [];
    if (y) bits.push(plural(y, "year"));
    if (m) bits.push(plural(m, "month"));
    if (d) bits.push(plural(d, "day"));
    mainEl.textContent = bits.length ? bits.join(", ") : "Day one";

    var year = Math.max(ty, START.year + 1);
    var next = dayNumber(year, sm, START.day) - today;
    if (next < 0) next = dayNumber(year + 1, sm, START.day) - today;
    if (y >= 1 && m === 0 && d === 0) subEl.textContent = "Happy anniversary!";
    else if (next === 1) subEl.textContent = plural(total, "day") + " together · our anniversary is tomorrow";
    else subEl.textContent = plural(total, "day") + " together · " + plural(next, "day") + " until our anniversary";
  }
  renderTogether();

  var tw = null;
  function finishTyping() {
    if (!tw) return;
    cancelAnimationFrame(tw.raf);
    tw.nodes.forEach(function (n) {
      if (!n.typed.parentNode) return;
      n.typed.parentNode.insertBefore(document.createTextNode(n.full), n.typed);
      n.typed.parentNode.removeChild(n.typed);
      if (n.rest.parentNode) n.rest.parentNode.removeChild(n.rest);
    });
    tw = null;
  }
  function typeIn(roots, msPerChar, maxMs) {
    finishTyping();
    if (reduce) return;
    var nodes = [], total = 0;
    roots.forEach(function (root) {
      if (!root) return;
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var found = [], n;
      while ((n = walker.nextNode())) {
        var inClosedNote = n.parentNode.closest && n.parentNode.closest(".note-body");
        if (n.nodeValue.trim() && !inClosedNote) found.push(n);
      }
      found.forEach(function (node) {
        var full = node.nodeValue;
        var typed = document.createTextNode("");
        var rest = document.createElement("span");
        rest.className = "tw-rest";
        rest.textContent = full;
        node.parentNode.insertBefore(typed, node);
        node.parentNode.insertBefore(rest, node);
        node.parentNode.removeChild(node);
        nodes.push({ typed: typed, rest: rest, full: full, k: 0 });
        total += full.length;
      });
    });
    if (!total) return;
    var duration = Math.min(total * msPerChar, maxMs);
    var begin = performance.now();
    tw = { nodes: nodes, raf: 0 };
    function step(now) {
      var shown = Math.min(total, Math.floor(((now - begin) / duration) * total));
      var left = shown;
      nodes.forEach(function (n) {
        var k = Math.min(n.full.length, left);
        left -= k;
        if (k !== n.k) {
          n.k = k;
          n.typed.nodeValue = n.full.slice(0, k);
          n.rest.firstChild.nodeValue = n.full.slice(k);
        }
      });
      if (shown >= total) finishTyping();
      else tw.raf = requestAnimationFrame(step);
    }
    tw.raf = requestAnimationFrame(step);
  }
  function typePage() {
    if (!reveal.classList.contains("show")) return;
    if (!favs.hidden) typeIn([favsTitle, favs.querySelector(".panel.active")], 12, 2000);
    else typeIn([letter], 30, 6500);
  }
  document.addEventListener("pointerdown", finishTyping, true);

  var fx = document.getElementById("fx");
  var fctx = fx && fx.getContext ? fx.getContext("2d") : null;
  var bits2 = [], fxRunning = false, fxLast = 0, fw = 0, fh = 0, lastShower = "";
  var CONFETTI = ["#ff5c8a", "#ffd166", "#b794f6", "#7dd3fc", "#ffffff", "#ff8fb1"];
  var HEARTS = ["#ff3d71", "#ff6b97", "#ff8fb1", "#e63a6e"];
  var PETAL_COLOURS = ["#f08fae", "#e86a92", "#f7bfd0", "#ffb3c8", "#ff9db9"];
  var FLOWER_COLOURS = ["#ff8fb1", "#ff6b97", "#ffd166", "#b794f6", "#f7bfd0"];
  var FLOWER_CENTRES = ["#ffcf56", "#ff9f43"];
  var SHOWERS = ["petals", "hearts", "flowers"];

  var LOVE_NOTES = [
    "I love you more than a letter could ever say.",
    "You are my favourite person to do nothing with.",
    "Every day with you is my favourite day.",
    "Thank you for being exactly who you are.",
    "You make ordinary days feel like something special.",
    "I would choose you again in every lifetime.",
    "Home is wherever you are.",
    "You are my favourite hello and my hardest goodbye.",
    "I fall for you a little more every day.",
    "You are the best thing that ever happened to me.",
    "Being with you feels like coming home.",
    "I love the way you make me laugh.",
    "You are my person.",
    "My heart is yours, always.",
    "I still can't believe I get to be yours."
  ];
  var noteDeck = [], lastNote = "";
  function nextNote() {
    if (!noteDeck.length) {
      noteDeck = LOVE_NOTES.slice();
      for (var i = noteDeck.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = noteDeck[i];
        noteDeck[i] = noteDeck[j]; noteDeck[j] = t;
      }
      if (noteDeck.length > 1 && noteDeck[noteDeck.length - 1] === lastNote) noteDeck.unshift(noteDeck.pop());
    }
    lastNote = noteDeck.pop();
    return lastNote;
  }
  function pickShower() {
    var options = SHOWERS.filter(function (s) { return s !== lastShower; });
    lastShower = options[Math.floor(Math.random() * options.length)];
    return lastShower;
  }
  function choose(list) { return list[Math.floor(Math.random() * list.length)]; }

  function fxResize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    fw = window.innerWidth; fh = window.innerHeight;
    fx.width = Math.round(fw * dpr); fx.height = Math.round(fh * dpr);
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(kind, x, y, vx, vy) {
    var p = { kind: kind, x: x, y: y, vx: vx, vy: vy, rot: rand(0, 6.28), vr: rand(-7, 7), wob: rand(0, 6.28), t: 0, max: rand(2.6, 4.2), g: 1, s: 8, c: "#ff8fb1", cc: "", sway: 0 };
    if (kind === "heart") { p.s = rand(9, 17); p.c = choose(HEARTS); }
    else if (kind === "confetti") { p.s = rand(5, 10); p.c = choose(CONFETTI); }
    else if (kind === "petal") { p.s = rand(9, 15); p.c = choose(PETAL_COLOURS); p.g = 0.3; p.vr = rand(-2, 2); p.max = rand(5, 7.5); p.sway = rand(25, 55); }
    else { p.s = rand(11, 18); p.c = choose(FLOWER_COLOURS); p.cc = choose(FLOWER_CENTRES); p.g = 0.5; p.vr = rand(-3, 3); p.max = rand(4, 6); p.sway = rand(10, 30); }
    bits2.push(p);
  }
  function cannon(whatKind, ox, oy, angle, spread, count, lo, hi) {
    var scale = Math.max(0.6, Math.min(1.2, fh / 800));
    for (var i = 0; i < count; i++) {
      var a = angle + rand(-spread, spread), speed = rand(lo, hi) * scale;
      spawn(whatKind(), ox, oy, Math.cos(a) * speed, Math.sin(a) * speed);
    }
  }
  function rain(kind, count) {
    for (var i = 0; i < count; i++) spawn(kind, rand(0, fw), rand(-90, -10), rand(-40, 40), rand(40, 160));
  }
  function launch(shower, ox, oy) {
    var up = -Math.PI / 2;
    if (shower === "petals") {
      rain("petal", 26);
      window.setTimeout(function () { rain("petal", 26); }, 350);
      window.setTimeout(function () { rain("petal", 26); }, 700);
    } else if (shower === "flowers") {
      var flower = function () { return "flower"; };
      cannon(flower, ox, oy, up, 1.2, 40, 380, 800);
      window.setTimeout(function () {
        cannon(flower, 0, fh, up + 0.75, 0.5, 22, 380, 800);
        cannon(flower, fw, fh, up - 0.75, 0.5, 22, 380, 800);
      }, 250);
    } else {
      var mix = function () { return Math.random() < 0.6 ? "heart" : "confetti"; };
      cannon(mix, ox, oy, up, 1.2, 90, 380, 950);
      window.setTimeout(function () {
        cannon(mix, 0, fh, up + 0.75, 0.5, 70, 380, 950);
        cannon(mix, fw, fh, up - 0.75, 0.5, 70, 380, 950);
      }, 250);
    }
  }
  function drawBit(p, alpha) {
    var s = p.s;
    fctx.save();
    fctx.translate(p.x, p.y);
    fctx.rotate(p.rot);
    fctx.globalAlpha = alpha;
    fctx.fillStyle = p.c;
    if (p.kind === "heart") {
      fctx.beginPath();
      fctx.moveTo(0, s * 0.9);
      fctx.bezierCurveTo(-s * 1.3, s * 0.1, -s * 0.8, -s * 0.9, 0, -s * 0.35);
      fctx.bezierCurveTo(s * 0.8, -s * 0.9, s * 1.3, s * 0.1, 0, s * 0.9);
      fctx.fill();
    } else if (p.kind === "petal") {
      fctx.scale(Math.max(0.25, Math.abs(Math.cos(p.wob + p.t * 2.5))), 1);
      fctx.beginPath();
      fctx.moveTo(0, -s);
      fctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.8, s * 0.6, 0, s);
      fctx.bezierCurveTo(-s * 0.8, s * 0.6, -s * 0.9, -s * 0.6, 0, -s);
      fctx.fill();
    } else if (p.kind === "flower") {
      for (var k = 0; k < 5; k++) {
        fctx.save();
        fctx.rotate(k * 1.2566);
        fctx.beginPath();
        fctx.ellipse(0, -s * 0.55, s * 0.34, s * 0.55, 0, 0, 6.2832);
        fctx.fill();
        fctx.restore();
      }
      fctx.fillStyle = p.cc;
      fctx.beginPath(); fctx.arc(0, 0, s * 0.28, 0, 6.2832); fctx.fill();
    } else {
      fctx.scale(1, Math.cos(p.wob + p.t * 9));
      fctx.fillRect(-s / 2, -s * 0.3, s, s * 0.6);
    }
    fctx.restore();
  }
  function fxFrame(now) {
    var dt = Math.min((now - fxLast) / 1000, 0.05);
    fxLast = now;
    fctx.clearRect(0, 0, fw, fh);
    for (var i = bits2.length - 1; i >= 0; i--) {
      var p = bits2[i];
      p.t += dt;
      p.vy += 1100 * p.g * dt;
      p.vx *= Math.max(0, 1 - 1.4 * dt);
      p.vy *= Math.max(0, 1 - (0.5 + (1 - p.g) * 3) * dt);
      p.x += (p.vx + Math.sin(p.t * 2.2 + p.wob) * p.sway) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.t > p.max || p.y > fh + 40) { bits2.splice(i, 1); continue; }
      drawBit(p, Math.min(1, (p.max - p.t) / 0.8));
    }
    if (bits2.length) requestAnimationFrame(fxFrame);
    else { fxRunning = false; fctx.clearRect(0, 0, fw, fh); }
  }
  var surpriseBtn = document.getElementById("surpriseBtn");
  var surpriseMsg = document.getElementById("surpriseMsg");
  surpriseBtn.addEventListener("click", function () {
    playSurprise();
    surpriseMsg.textContent = nextNote();
    surpriseMsg.hidden = false;
    surpriseMsg.classList.remove("pop");
    void surpriseMsg.offsetWidth;
    surpriseMsg.classList.add("pop");
    if (reduce || !fctx) return;
    fxResize();
    var r = surpriseBtn.getBoundingClientRect();
    launch(pickShower(), r.left + r.width / 2, r.top + r.height / 2);
    if (!fxRunning) { fxRunning = true; fxLast = performance.now(); requestAnimationFrame(fxFrame); }
  });

  var BG_MUSIC_FILE = "";
  var BG_VOLUME = 0.8;

  var AC = window.AudioContext || window.webkitAudioContext;
  var actx = null, bgGain = null, sfxGain = null, echo = null;
  var soundOn = true, started = false, songOpen = false, bgAudible = false;
  var bgEl = null, nextChord = 0, nextBell = 0, chordIndex = 0, schedTimer = 0;
  var soundBtn = document.getElementById("soundBtn");
  document.body.setAttribute("data-bg", "off");

  var CHORDS = [
    [130.81, 164.81, 196.0, 246.94],
    [110.0, 164.81, 196.0, 261.63],
    [87.31, 130.81, 164.81, 220.0],
    [98.0, 146.83, 164.81, 246.94]
  ];
  var BELLS = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  function noop() {}

  function ensureAudio() {
    if (!AC) return false;
    if (!actx) {
      actx = new AC();
      bgGain = actx.createGain(); bgGain.gain.value = 0; bgGain.connect(actx.destination);
      sfxGain = actx.createGain(); sfxGain.gain.value = 0.9; sfxGain.connect(actx.destination);
      echo = actx.createDelay(1.5); echo.delayTime.value = 0.42;
      var feedback = actx.createGain(); feedback.gain.value = 0.38;
      var tone = actx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 1800;
      var wet = actx.createGain(); wet.gain.value = 0.55;
      echo.connect(tone); tone.connect(feedback); feedback.connect(echo);
      tone.connect(wet); wet.connect(bgGain);
    }
    if (actx.state === "suspended") { var r = actx.resume(); if (r && r.catch) r.catch(noop); }
    return true;
  }

  function padNote(freq, t, len) {
    [["sine", -4, 0.03], ["triangle", 5, 0.012]].forEach(function (v) {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = v[0]; o.frequency.value = freq; o.detune.value = v[1];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v[2], t + 2.8);
      g.gain.setValueAtTime(v[2], t + len);
      g.gain.linearRampToValueAtTime(0.0001, t + len + 3);
      o.connect(g); g.connect(bgGain); g.connect(echo);
      o.start(t); o.stop(t + len + 3.1);
    });
  }
  function bell(freq, t, vol, ambient, decay) {
    [[1, 1], [2.01, 0.18]].forEach(function (p) {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = "sine"; o.frequency.value = freq * p[0];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol * p[1], t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(g);
      if (ambient) { g.connect(bgGain); g.connect(echo); } else g.connect(sfxGain);
      o.start(t); o.stop(t + decay + 0.1);
    });
  }
  function tickBg() {
    if (!actx || !bgAudible || bgEl) return;
    var now = actx.currentTime;
    if (nextChord < now + 1.5) {
      var t = Math.max(nextChord, now + 0.05);
      CHORDS[chordIndex % CHORDS.length].forEach(function (f) { padNote(f, t, 8); });
      chordIndex++;
      nextChord = t + 8;
    }
    if (nextBell < now) nextBell = now + 0.3;
    while (nextBell < now + 1.5) {
      if (Math.random() < 0.75) bell(BELLS[Math.floor(rand(0, BELLS.length))], nextBell, 0.05, true, 3);
      nextBell += rand(1.4, 3.6);
    }
  }
  function fadeEl(el, to, ms, done) {
    var from = el.volume, t0 = performance.now();
    (function stepFade(now) {
      var k = Math.min(1, (now - t0) / ms);
      el.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(stepFade); else if (done) done();
    })(t0);
  }
  function setBgAudible(on) {
    if (on === bgAudible) return;
    bgAudible = on;
    document.body.setAttribute("data-bg", on ? "on" : "off");
    if (bgEl) {
      if (on) { var p = bgEl.play(); if (p && p.catch) p.catch(noop); fadeEl(bgEl, BG_VOLUME, 1500); }
      else fadeEl(bgEl, 0, 400, function () { if (!bgAudible) bgEl.pause(); });
      return;
    }
    if (!actx) return;
    var now = actx.currentTime;
    bgGain.gain.cancelScheduledValues(now);
    bgGain.gain.setValueAtTime(bgGain.gain.value, now);
    if (on) { bgGain.gain.setTargetAtTime(BG_VOLUME, now, 1.0); tickBg(); }
    else bgGain.gain.setTargetAtTime(0, now, 0.25);
  }
  function applyBg() { setBgAudible(started && soundOn && !songOpen && !document.hidden); }
  function startSound() {
    started = true;
    ensureAudio();
    if (BG_MUSIC_FILE && !bgEl) { bgEl = new Audio(BG_MUSIC_FILE); bgEl.loop = true; bgEl.volume = 0; }
    if (!schedTimer) schedTimer = window.setInterval(tickBg, 400);
    applyBg();
  }

  function playChime() {
    if (!soundOn || !actx) return;
    var t = actx.currentTime + 0.05;
    bell(783.99, t, 0.12, false, 2.2);
    bell(1046.5, t + 0.18, 0.1, false, 2.6);
  }
  function playSurprise() {
    if (!soundOn || !ensureAudio()) return;
    var t = actx.currentTime + 0.02;
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(90, t + 0.14);
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.2);
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0, 2093.0].forEach(function (f, i) {
      bell(f, t + 0.12 + i * 0.075, 0.1, false, 1.6);
    });
    [1046.5, 1318.5, 1568.0].forEach(function (f) { bell(f, t + 0.75, 0.07, false, 2.4); });
  }

  function renderSound() { soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false"); }
  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    renderSound();
    if (soundOn) startSound();
    else applyBg();
  });
  document.addEventListener("visibilitychange", applyBg);

  var songEntries = Array.prototype.slice.call(document.querySelectorAll("details[data-song]"));
  var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function songField(d, name) {
    var el = d.querySelector('dd[data-field="' + name + '"]');
    return el ? el.textContent.trim() : "";
  }
  function trackId(d) {
    var a = d.querySelector(".song-link");
    var m = a && /open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]+)/.exec(a.getAttribute("href") || "");
    return m ? m[1] : "";
  }
  function isDark() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t === "dark";
    return !!(darkQuery && darkQuery.matches);
  }
  function loadEmbed(d) {
    var holder = d.querySelector(".spotify-embed");
    var id = trackId(d);
    if (!holder || !id || holder.firstChild) return;
    var title = songField(d, "song"), artist = songField(d, "artist");
    var frame = document.createElement("iframe");
    frame.title = "Spotify player: " + (title || "song") + (artist ? " by " + artist : "");
    frame.src = "https://open.spotify.com/embed/track/" + id + "?utm_source=generator" + (isDark() ? "&theme=0" : "");
    frame.width = "100%";
    frame.height = "152";
    frame.setAttribute("allow", "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture");
    frame.setAttribute("loading", "lazy");
    frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    holder.removeAttribute("data-state");
    holder.setAttribute("aria-busy", "true");
    frame.addEventListener("load", function () {
      holder.setAttribute("data-state", "ready");
      holder.removeAttribute("aria-busy");
      clearTimeout(holder._slow);
    });
    holder._slow = window.setTimeout(function () {
      if (holder.getAttribute("data-state") !== "ready") holder.setAttribute("data-state", "slow");
    }, 10000);
    holder.appendChild(frame);
  }
  function unloadEmbed(d) {
    var holder = d.querySelector(".spotify-embed");
    if (!holder) return;
    clearTimeout(holder._slow);
    holder.textContent = "";
    holder.removeAttribute("data-state");
    holder.removeAttribute("aria-busy");
  }
  function syncSongState() {
    songOpen = songEntries.some(function (d) { return d.open; });
    applyBg();
  }
  function unloadAllSongs() {
    songEntries.forEach(function (d) {
      if (d.open) d.open = false;
      unloadEmbed(d);
    });
    syncSongState();
  }

  songEntries.forEach(function (d) {
    var title = songField(d, "song"), artist = songField(d, "artist"), year = songField(d, "year");
    var sub = d.querySelector(".note-sub");
    if (sub) sub.textContent = [title, artist, year].filter(Boolean).join(" · ");
    var img = d.querySelector(".artwork img");
    if (img) img.alt = "Album artwork for " + (title || "this song") + (artist ? " by " + artist : "");

    d.addEventListener("toggle", function () {
      if (d.open) {
        songEntries.forEach(function (o) {
          if (o !== d && o.open) o.open = false;
          if (o !== d) unloadEmbed(o);
        });
        loadEmbed(d);
      } else {
        unloadEmbed(d);
      }
      syncSongState();
    });
  });

  var LETTERS_KEY = "loveLetters.opened.v1";
  var lvEl = document.getElementById("letterView");
  var lvStage = document.getElementById("lvStage");
  var lvEnv = document.getElementById("lvEnvelope");
  var lvSeal = document.getElementById("lvSeal");
  var lvTitle = document.getElementById("lvTitle");
  var lvPaper = document.getElementById("lvPaper");
  var lvEnd = document.getElementById("lvEnd");
  var stageEl = document.querySelector("main.stage");
  var ltCount = document.getElementById("ltCount");
  var ltFill = document.getElementById("ltFill");
  var ltCards = Array.prototype.slice.call(document.querySelectorAll(".lt-card[data-letter]"));
  var ltFinal = document.querySelector(".lt-card[data-final]");
  var ltNormal = ltCards.filter(function (c) { return c !== ltFinal; });
  if (/[?&]reset-letters\b/.test(location.search)) { try { localStorage.removeItem(LETTERS_KEY); } catch (err) { noop(); } }
  var ltOpened = [];
  try { var savedLetters = JSON.parse(localStorage.getItem(LETTERS_KEY) || "[]"); if (Array.isArray(savedLetters)) ltOpened = savedLetters; } catch (err) { noop(); }
  var lvCard = null, lvTimers = [], lvWasLocked = false;

  function ltSave() { try { localStorage.setItem(LETTERS_KEY, JSON.stringify(ltOpened)); } catch (err) { noop(); } }
  function ltIsOpened(c) { return ltOpened.indexOf(c.getAttribute("data-letter")) !== -1; }
  function ltDone() { return ltNormal.filter(ltIsOpened).length; }
  function ltUnlocked() { return ltDone() === ltNormal.length; }

  function renderLetters() {
    var done = ltDone(), total = ltNormal.length, unlocked = done === total;
    if (ltCount) ltCount.textContent = done + " of " + total + " opened";
    if (ltFill) ltFill.style.width = (total ? (done / total) * 100 : 0) + "%";
    ltCards.forEach(function (c) {
      var opened = ltIsOpened(c), isFinal = c === ltFinal, locked = isFinal && !unlocked;
      c.classList.toggle("is-opened", opened);
      c.classList.toggle("is-locked", locked);
      if (isFinal) c.setAttribute("aria-disabled", locked ? "true" : "false");
      var st = c.querySelector(".lt-status");
      if (st) st.textContent = locked ? "Locked · " + (total - done) + " more to open" : (opened ? "Opened" : (isFinal ? "Ready to open" : "Not opened yet"));
    });
  }

  function heartBurst(ox, oy, count) {
    if (reduce || !fctx) return;
    fxResize();
    cannon(function () { return "heart"; }, ox, oy, -Math.PI / 2, 0.9, count, 260, 560);
    if (!fxRunning) { fxRunning = true; fxLast = performance.now(); requestAnimationFrame(fxFrame); }
  }
  function lvLater(ms, fn) { lvTimers.push(window.setTimeout(fn, reduce ? Math.min(ms, 60) : ms)); }
  function lvClearTimers() { lvTimers.forEach(clearTimeout); lvTimers = []; }

  function openLetter(card) {
    if (lvCard) return;
    var id = card.getAttribute("data-letter");
    var tpl = card.parentNode.querySelector("template");
    if (!tpl) return;
    var first = ltOpened.indexOf(id) === -1;
    lvCard = card; lvWasLocked = !ltUnlocked();

    lvTitle.textContent = card.querySelector(".lt-title").textContent;
    var icon = card.querySelector(".lt-icon svg:not(.i-lock)");
    lvSeal.innerHTML = icon ? icon.outerHTML : "";
    lvPaper.innerHTML = "";
    lvPaper.appendChild(tpl.content.cloneNode(true));
    var paras = lvPaper.querySelectorAll("p");
    if (paras.length) paras[paras.length - 1].classList.add("sign");

    lvEnv.classList.remove("open");
    lvStage.classList.remove("fading");
    lvStage.hidden = false;
    lvPaper.hidden = true; lvPaper.classList.remove("show");
    lvEnd.hidden = true;
    lvEl.hidden = false;
    stageEl.inert = true;
    document.body.classList.add("lv-open");
    lvEl.scrollTop = 0;
    void lvEl.offsetWidth;
    lvEl.classList.add("show");
    lvEl.querySelector("[data-lv-close]").focus({ preventScroll: true });

    if (first) { ltOpened.push(id); ltSave(); renderLetters(); }

    lvLater(300, function () { lvEnv.classList.add("open"); playChime(); });
    lvLater(850, function () {
      var r = lvEnv.getBoundingClientRect();
      heartBurst(r.left + r.width / 2, r.top + r.height * 0.45, 16);
    });
    lvLater(1700, function () { lvStage.classList.add("fading"); });
    lvLater(2100, function () {
      lvStage.hidden = true;
      lvPaper.hidden = false; lvPaper.classList.add("show");
      lvEnd.hidden = false;
      lvPaper.focus({ preventScroll: true });
      if (first) typeIn([lvPaper], 16, 4500);
    });
  }

  function closeLetterView(instant) {
    if (!lvCard) return;
    var card = lvCard, celebrate = lvWasLocked && ltUnlocked();
    lvCard = null;
    lvClearTimers();
    finishTyping();
    lvEl.classList.remove("show");
    function done() {
      lvEl.hidden = true;
      lvStage.hidden = false;
      lvPaper.hidden = true; lvPaper.innerHTML = "";
      lvEnv.classList.remove("open");
      stageEl.inert = false;
      document.body.classList.remove("lv-open");
      if (!instant) {
        card.focus({ preventScroll: true });
        if (celebrate && ltFinal) celebrateUnlock();
      }
    }
    if (instant || reduce) done(); else window.setTimeout(done, 300);
  }

  function celebrateUnlock() {
    ltFinal.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    ltFinal.classList.add("just-unlocked");
    window.setTimeout(function () {
      var r = ltFinal.getBoundingClientRect();
      heartBurst(r.left + r.width / 2, r.top + r.height / 2, 22);
    }, 600);
  }

  ltCards.forEach(function (card) {
    card.addEventListener("click", function () {
      if (card === ltFinal && !ltUnlocked()) {
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
        return;
      }
      openLetter(card);
    });
    card.addEventListener("animationend", function (e) {
      if (e.animationName === "lt-shake") card.classList.remove("shake");
      if (e.animationName === "lt-glow") card.classList.remove("just-unlocked");
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-lv-close]"), function (b) {
    b.addEventListener("click", function () { closeLetterView(false); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lvCard) closeLetterView(false); });
  renderLetters();

  function openEnvelope() {
    if (envelope.classList.contains("open")) return;
    envelope.classList.add("open");
    envelope.setAttribute("aria-expanded", "true");
    startSound();
    playChime();
    window.setTimeout(function () {
      wrap.classList.add("fading");
      showAmbient(false);
      window.setTimeout(function () {
        wrap.classList.add("gone");
        reveal.classList.add("show");
        closeBtn.hidden = false;
        renderTogether();
        route();
        letter.focus({ preventScroll: true });
      }, reduce ? 50 : 450);
    }, reduce ? 100 : 1400);
  }
  envelope.addEventListener("click", openEnvelope);

  var closeBtn = document.getElementById("closeBtn");
  function closeLetter() {
    closeBtn.hidden = true;
    finishTyping();
    unloadAllSongs();
    reveal.classList.add("leaving");
    window.setTimeout(function () {
      reveal.classList.remove("show", "leaving");
      if (location.hash) location.hash = "";
      window.scrollTo(0, 0);
      wrap.classList.remove("gone");
      showAmbient(true);
      void wrap.offsetWidth;
      wrap.classList.remove("fading");
      window.setTimeout(function () {
        envelope.classList.remove("open");
        envelope.setAttribute("aria-expanded", "false");
        envelope.focus({ preventScroll: true });
      }, reduce ? 50 : 450);
    }, reduce ? 50 : 350);
  }
  closeBtn.addEventListener("click", closeLetter);


  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).classList.toggle("active", on);
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { go(tab); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); go(next); next.focus(); }
    });
  });

  var home = document.getElementById("home");
  var favs = document.getElementById("favs");
  var favsTitle = document.getElementById("favsTitle");

  function route() {
    closeLetterView(true);
    unloadAllSongs();
    var name = location.hash.replace("#", "");
    var tab = name ? document.getElementById("tab-" + name) : null;
    if (tab) {
      select(tab, false);
      favsTitle.textContent = tab.textContent;
      home.hidden = true;
      favs.hidden = false;
    } else {
      home.hidden = false;
      favs.hidden = true;
    }
    window.scrollTo(0, 0);
    typePage();
  }

  function go(tab) {
    var name = tab.id.replace("tab-", "");
    if (location.hash === "#" + name) route();
    else location.hash = name;
  }

  window.addEventListener("hashchange", route);

  Array.prototype.forEach.call(document.querySelectorAll(".jump-btn"), function (btn) {
    btn.addEventListener("click", function () {
      var tab = document.getElementById("tab-" + btn.getAttribute("data-target"));
      if (tab) go(tab);
    });
  });

  document.getElementById("backBtn").addEventListener("click", function () {
    location.hash = "";
  });

  if (/[?&]open\b/.test(location.search)) {
    wrap.classList.add("gone");
    showAmbient(false);
    reveal.classList.add("show");
    closeBtn.hidden = false;
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (err) { noop(); }
    document.addEventListener("pointerdown", function () { startSound(); }, { once: true });
  }

  var heartsLink = document.getElementById("heartsLink");
  if (heartsLink) {
    heartsLink.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      finishTyping();
      reveal.classList.add("leaving");
      window.setTimeout(function () { location.href = heartsLink.href; }, reduce ? 0 : 350);
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) reveal.classList.remove("leaving"); });
  }

  route();
})();
