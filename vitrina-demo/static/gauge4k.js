/* 4K Volumetric Supercar Gauge Engine (60 FPS HiDPI Canvas)
   Inspired by 4K radial light-beam speedometers: deep obsidian face, CNC metallic bezel,
   vivid Good (emerald-neon) / Mid (amber->cyan) / Bad (crimson-red) zones,
   dynamic volumetric crimson light-wedge behind the needle, floating sparks,
   traveling neon energy pulse, glowing cyan glass center orb, and spring-physics rev. */
(function () {
  if (window.Gauge4K) { return; }

  var TAU = Math.PI * 2;
  var MIN_DEG = -130;
  var MAX_DEG = 130;
  var SPAN_DEG = MAX_DEG - MIN_DEG;

  function toRad(deg) { return (deg - 90) * Math.PI / 180; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpRGB(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }
  function rgbStr(rgb, a) {
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (a === undefined ? 1 : a) + ')';
  }
  function fmtTick(v, maxVal) {
    if (Math.abs(v) < 0.001) { return '0'; }
    if (maxVal >= 1000000) {
      var m = v / 1000000;
      return (Math.abs(m - Math.round(m)) < 0.05 ? String(Math.round(m)) : m.toFixed(1).replace('.', ',')) + 'M';
    }
    if (maxVal >= 10000) {
      return Math.round(v / 1000) + 'k';
    }
    return String(Math.round(v));
  }
  function fmtVal(v, dec, sfx, maxVal) {
    if (maxVal >= 1000000 && Math.abs(v) >= 100000) {
      return (v / 1000000).toFixed(2).replace('.', ',') + 'М' + sfx;
    }
    if (maxVal >= 5000 && Math.abs(v) >= 1000) {
      return Math.round(v).toLocaleString('ru-RU') + sfx;
    }
    return v.toFixed(dec).replace('.', ',') + sfx;
  }

  // Палитра зон: Плохая (алый), Средняя (янтарь -> эл. голубой), Хорошая (неон-изумруд)
  var C_BAD = [255, 24, 58];
  var C_AMBER = [255, 178, 16];
  var C_CYAN = [0, 212, 255];
  var C_GOOD = [0, 255, 148];

  function zoneRGB(t, invert) {
    var g = invert ? (1 - t) : t;
    g = clamp(g, 0, 1);
    if (g < 0.30) { return C_BAD; }
    if (g < 0.48) { return lerpRGB(C_BAD, C_AMBER, (g - 0.30) / 0.18); }
    if (g < 0.66) { return lerpRGB(C_AMBER, C_CYAN, (g - 0.48) / 0.18); }
    if (g < 0.80) { return lerpRGB(C_CYAN, C_GOOD, (g - 0.66) / 0.14); }
    return C_GOOD;
  }

  function statusInfo(ratio, invert) {
    var g = invert ? (1 - ratio) : ratio;
    if (g >= 0.65) { return { text: 'ХОРОШО', rgb: C_GOOD }; }
    if (g >= 0.35) { return { text: 'НОРМА', rgb: C_CYAN }; }
    return { text: 'РИСК', rgb: C_BAD };
  }

  function createParticles(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
      arr.push({
        t: Math.random(),
        speed: 0.055 + Math.random() * 0.085,
        radOff: (Math.random() - 0.5) * 0.09,
        size: 0.8 + Math.random() * 1.4,
        phase: Math.random() * TAU
      });
    }
    return arr;
  }

  var registry = [];
  var byCanvas = new WeakMap();
  var frameCounter = 0;

  function ensureSizing(g) {
    var canvas = g.canvas;
    var rect = canvas.getBoundingClientRect();
    var cssSize = Math.round(rect.width || canvas.clientWidth || (g.isBig ? 186 : 94));
    if (cssSize < 32) { cssSize = g.isBig ? 186 : 94; }
    var dpr = clamp(window.devicePixelRatio || 1, 2, 3);
    var px = Math.round(cssSize * dpr);
    if (canvas.width !== px || canvas.height !== px) {
      canvas.width = px;
      canvas.height = px;
      g.px = px;
      g.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.cssSize = cssSize;
    } else if (!g.cssSize) {
      g.cssSize = cssSize;
      g.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function initGauge(canvas) {
    if (byCanvas.has(canvas)) { return byCanvas.get(canvas); }
    var ctx = canvas.getContext('2d');
    if (!ctx) { return null; }
    var mode = canvas.getAttribute('data-mode') || 'big';
    var isBig = (mode === 'big');
    var maxVal = parseFloat(canvas.getAttribute('data-max') || '100') || 100;
    var rawVal = parseFloat(canvas.getAttribute('data-val') || '0') || 0;
    var targetRatio = clamp(rawVal / maxVal, 0, 1);

    var g = {
      canvas: canvas,
      ctx: ctx,
      isBig: isBig,
      maxVal: maxVal,
      targetVal: rawVal,
      targetRatio: targetRatio,
      curRatio: 0.02,
      dispRatio: 0.02,
      vel: 0,
      sfx: canvas.getAttribute('data-sfx') || '',
      dec: parseInt(canvas.getAttribute('data-dec') || (isBig ? '1' : '0'), 10),
      invert: canvas.getAttribute('data-invert') === '1',
      status: canvas.getAttribute('data-status') || '',
      visible: false,
      ignited: false,
      igniteT: 0,
      glareT: -1,
      lagRatio: 0,
      phase: Math.random() * 6.28,
      particles: createParticles(isBig ? 14 : 7),
      cssSize: 0,
      px: 0
    };
    byCanvas.set(canvas, g);
    registry.push(g);
    ensureSizing(g);
    if (obs) { obs.observe(canvas); }
    var r0 = canvas.getBoundingClientRect();
    if (r0.width > 0 && r0.top < window.innerHeight && r0.bottom > 0) {
      g.visible = true;
      startIgnition(g);
    }
    renderGauge(g, performance.now() * 0.001, 0.016);
    return g;
  }

  function startIgnition(g) {
    if (g.ignited) { return; }
    g.ignited = true;
    g.igniteT = 0.001;
    g.curRatio = 0.0;
    g.lagRatio = 0.0;
    g.vel = 3.8;
    g.glareT = 0.0;
  }

  function kickGauge(g, boost) {
    g.vel = (g.vel || 0) + (boost || 2.1);
    g.glareT = 0.0;
  }

  function stepPhysics(g, dt, tSec) {
    if (g.igniteT > 0 && g.igniteT < 1.35) {
      g.igniteT += dt;
      var u = g.igniteT / 1.35;
      var sweepGoal;
      if (u < 0.36) {
        var q = u / 0.36;
        sweepGoal = Math.max(0.88, g.targetRatio + 0.22) * (1 - Math.pow(1 - q, 2.4));
      } else {
        sweepGoal = g.targetRatio;
      }
      var k = 78.0, damp = 9.5;
      var acc = (sweepGoal - g.curRatio) * k - g.vel * damp;
      g.vel += acc * dt;
      g.curRatio += g.vel * dt;
      if (g.igniteT >= 1.35) { g.igniteT = 0; }
    } else {
      var k2 = 62.0, damp2 = 7.8;
      var acc2 = (g.targetRatio - g.curRatio) * k2 - g.vel * damp2;
      g.vel += acc2 * dt;
      g.curRatio += g.vel * dt;
    }
    g.curRatio = clamp(g.curRatio, -0.02, 1.04);

    var idle = 0.0085 * Math.sin(tSec * 2.1 + g.phase)
             + 0.0045 * Math.sin(tSec * 4.7 + g.phase * 1.7)
             + 0.0022 * Math.cos(tSec * 7.3 + g.phase);
    g.dispRatio = clamp(g.curRatio + idle, 0.0, 1.03);

    g.lagRatio += (g.dispRatio - g.lagRatio) * Math.min(1, dt * 6.5);

    if (g.glareT >= 0) {
      g.glareT += dt * 1.15;
      if (g.glareT > 1.2) { g.glareT = -1; }
    } else if (((tSec + g.phase) % 8.5) < 0.03) {
      g.glareT = 0.0;
    }
  }

  function renderGauge(g, tSec, dt) {
    ensureSizing(g);
    var S = g.cssSize;
    if (S <= 10) { return; }
    var ctx = g.ctx;
    var cx = S * 0.5;
    var cy = S * 0.505;
    var R = S * 0.455;
    var isBig = g.isBig;

    ctx.clearRect(0, 0, S, S);

    // 1. Внешнее объёмное неоновое свечение под металл-кольцом
    var stInf = statusInfo(clamp(g.dispRatio, 0, 1), g.invert);
    var nRGB = zoneRGB(clamp(g.dispRatio, 0, 1), g.invert);
    var amb = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.12);
    amb.addColorStop(0, rgbStr(nRGB, 0));
    amb.addColorStop(0.75, rgbStr(nRGB, 0.22));
    amb.addColorStop(1, rgbStr(nRGB, 0));
    ctx.fillStyle = amb;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.10, 0, TAU);
    ctx.fill();

    // 2. 3D Хромированный CNC-безель с вращающимся студийным бликом
    var rotAng = tSec * 0.55 + g.phase;
    var bx1 = cx + Math.cos(rotAng) * R;
    var by1 = cy + Math.sin(rotAng) * R;
    var bx2 = cx - Math.cos(rotAng) * R;
    var by2 = cy - Math.sin(rotAng) * R;
    var bezelGrad = ctx.createLinearGradient(bx1, by1, bx2, by2);
    bezelGrad.addColorStop(0.0, '#f8fafc');
    bezelGrad.addColorStop(0.22, '#94a3b8');
    bezelGrad.addColorStop(0.48, '#1e293b');
    bezelGrad.addColorStop(0.72, '#475569');
    bezelGrad.addColorStop(0.88, '#e2e8f0');
    bezelGrad.addColorStop(1.0, '#ffffff');
    ctx.fillStyle = bezelGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#070b14';
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.925, 0, TAU);
    ctx.fill();

    var faceGrad = ctx.createRadialGradient(cx, cy * 0.94, R * 0.08, cx, cy, R * 0.90);
    faceGrad.addColorStop(0, '#040711');
    faceGrad.addColorStop(0.58, '#02050c');
    faceGrad.addColorStop(1, '#081226');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.90, 0, TAU);
    ctx.fill();

    // 3. Объёмный неоновый ореол хороших/плохих зон + бегущая световая волна + 4K лучи
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var zoneSegs = isBig ? 44 : 28;
    var pulsePhase = (tSec * 0.65) % 1;
    var activeLim = clamp(g.dispRatio, 0, 1);

    for (var i = 0; i < zoneSegs; i++) {
      var t0 = i / zoneSegs;
      var t1 = (i + 1.15) / zoneSegs;
      var tm = (t0 + t1) * 0.5;
      var a0 = toRad(MIN_DEG + t0 * SPAN_DEG);
      var a1 = toRad(MIN_DEG + t1 * SPAN_DEG);
      var rgb = zoneRGB(tm, g.invert);
      var isLit = tm <= activeLim;
      var waveDist = Math.abs(((tm - pulsePhase * Math.max(0.2, activeLim) + 1) % 1));
      var waveBoost = isLit ? Math.exp(-waveDist * waveDist * 45) * 0.45 : 0;
      var breath = 0.06 * Math.sin(tSec * 2.8 - tm * 4.0);
      var baseAlpha = isLit ? (0.34 + waveBoost + breath) : 0.11;

      ctx.strokeStyle = rgbStr(rgb, baseAlpha * 0.48);
      ctx.lineWidth = R * 0.25;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.72, a0, a1);
      ctx.stroke();

      ctx.strokeStyle = rgbStr(rgb, isLit ? (0.72 + waveBoost) : 0.24);
      ctx.lineWidth = R * 0.055;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.79, a0, a1);
      ctx.stroke();

      if (isBig && isLit && i % 2 === 0) {
        var am = (a0 + a1) * 0.5;
        var rayLen = R * (0.86 + 0.05 * Math.sin(tSec * 3.5 + i));
        ctx.strokeStyle = rgbStr(rgb, 0.16 + waveBoost * 0.3);
        ctx.lineWidth = Math.max(1.2, S * 0.011);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(am) * R * 0.66, cy + Math.sin(am) * R * 0.66);
        ctx.lineTo(cx + Math.cos(am) * rayLen, cy + Math.sin(am) * rayLen);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 4. Плотный внутренний турбинный штрих вокруг чёрного центра
    var nAng = toRad(MIN_DEG + clamp(g.dispRatio, 0, 1.03) * SPAN_DEG);
    var hatchCount = isBig ? 64 : 36;
    ctx.save();
    for (var h = 0; h < hatchCount; h++) {
      var ht = h / (hatchCount - 1);
      var hd = MIN_DEG + ht * SPAN_DEG;
      var ha = toRad(hd);
      var dAng = Math.abs(hd - (MIN_DEG + g.dispRatio * SPAN_DEG));
      var prox = Math.exp(-(dAng * dAng) / 380);
      var hRGB = zoneRGB(ht, g.invert);
      ctx.strokeStyle = prox > 0.25
        ? rgbStr(C_BAD, 0.35 + prox * 0.55)
        : rgbStr(hRGB, ht <= activeLim ? 0.32 : 0.12);
      ctx.lineWidth = Math.max(0.7, S * 0.004);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ha) * R * 0.36, cy + Math.sin(ha) * R * 0.36);
      ctx.lineTo(cx + Math.cos(ha) * R * 0.48, cy + Math.sin(ha) * R * 0.48);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#02040a';
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.355, 0, TAU);
    ctx.fill();

    // 5. Динамический объёмный АЛЫЙ СВЕТОВОЙ КОНУС позади стрелки
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var speedMag = clamp(Math.abs(g.vel) * 0.18 + Math.abs(g.dispRatio - g.lagRatio) * 5.0, 0, 1);
    var coneHalf = lerp(0.32, 0.52, speedMag);
    var coneGrad = ctx.createRadialGradient(cx, cy, R * 0.12, cx, cy, R * 0.85);
    coneGrad.addColorStop(0.0, 'rgba(255, 30, 62, 0.72)');
    coneGrad.addColorStop(0.45, 'rgba(255, 22, 52, 0.42)');
    coneGrad.addColorStop(0.82, 'rgba(255, 45, 95, 0.18)');
    coneGrad.addColorStop(1.0, 'rgba(255, 20, 48, 0.0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R * 0.84, nAng - coneHalf * 1.15, nAng + coneHalf * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 6. Риски, LED-блоки и светящиеся наклонные цифры
    var nTicks = isBig ? 50 : 25;
    var ndDeg = MIN_DEG + clamp(g.dispRatio, 0, 1.03) * SPAN_DEG;
    ctx.save();
    for (var tk = 0; tk <= nTicks; tk++) {
      var tf = tk / nTicks;
      var td = MIN_DEG + tf * SPAN_DEG;
      var ta = toRad(td);
      var isMaj = isBig ? (tk % 10 === 0) : (tk % 5 === 0);
      var isMid = isBig ? (tk % 5 === 0) : false;
      var tRGB = zoneRGB(tf, g.invert);
      var diffN = Math.abs(td - ndDeg);
      var nearFlare = Math.exp(-(diffN * diffN) / 260);
      var lit = tf <= activeLim + 0.02;

      var rIn = R * (isMaj ? 0.68 : (isMid ? 0.73 : 0.76));
      var rOut = R * 0.83;

      ctx.strokeStyle = nearFlare > 0.35
        ? 'rgba(255,255,255,' + clamp(0.45 + nearFlare * 0.55, 0, 1).toFixed(2) + ')'
        : rgbStr(tRGB, lit ? (isMaj ? 0.95 : 0.72) : (isMaj ? 0.45 : 0.24));
      ctx.lineWidth = (isMaj ? 2.4 : (isMid ? 1.4 : 0.9)) * (S / 190);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ta) * rIn, cy + Math.sin(ta) * rIn);
      ctx.lineTo(cx + Math.cos(ta) * rOut, cy + Math.sin(ta) * rOut);
      ctx.stroke();

      if (isMaj) {
        ctx.save();
        ctx.translate(cx + Math.cos(ta) * R * 0.865, cy + Math.sin(ta) * R * 0.865);
        ctx.rotate(ta + Math.PI / 2);
        ctx.shadowColor = rgbStr(tRGB, 0.9);
        ctx.shadowBlur = lit ? 8 : 3;
        ctx.fillStyle = nearFlare > 0.4 ? '#ffffff' : rgbStr(tRGB, lit ? 1.0 : 0.48);
        var bw = (isBig ? 3.5 : 2.6) * (S / 190);
        var bh = (isBig ? 7.5 : 5.0) * (S / 190);
        ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
        ctx.restore();

        if (isBig) {
          var numR = R * 0.57;
          var nx = cx + Math.cos(ta) * numR;
          var ny = cy + Math.sin(ta) * numR;
          var nTxt = fmtTick(g.maxVal * tf, g.maxVal);
          ctx.save();
          ctx.font = 'italic 900 ' + Math.round(S * (nTxt.length > 3 ? 0.056 : 0.066)) + 'px system-ui,Segoe UI,sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = nearFlare > 0.35 ? 'rgba(255,140,180,0.95)' : rgbStr(tRGB, lit ? 0.85 : 0.35);
          ctx.shadowBlur = nearFlare > 0.35 ? 14 : (lit ? 9 : 3);
          ctx.fillStyle = nearFlare > 0.42 ? '#ffffff' : rgbStr(tRGB, lit ? 0.96 : 0.54);
          ctx.fillText(nTxt, nx, ny);
          ctx.restore();
        }
      }
    }
    ctx.restore();

    // 7. Летающие энергетические искры вдоль активной шкалы
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var pi = 0; pi < g.particles.length; pi++) {
      var p = g.particles[pi];
      var pt = ((p.t + tSec * p.speed) % 1) * Math.max(0.15, activeLim);
      var pa = toRad(MIN_DEG + pt * SPAN_DEG);
      var pr = R * (0.76 + p.radOff + 0.025 * Math.sin(tSec * 4 + p.phase));
      var pxp = cx + Math.cos(pa) * pr;
      var pyp = cy + Math.sin(pa) * pr;
      var pRGB = zoneRGB(pt, g.invert);
      ctx.fillStyle = rgbStr(pRGB, 0.82);
      ctx.shadowColor = rgbStr(pRGB, 1.0);
      ctx.shadowBlur = 7;
      ctx.beginPath();
      ctx.arc(pxp, pyp, p.size * (S / 190), 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // 8. Лазерно-острая 3D алая стрелка + белая плазменная вспышка на кончике
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(nAng + Math.PI / 2);
    ctx.shadowColor = 'rgba(255, 24, 58, 0.95)';
    ctx.shadowBlur = isBig ? 16 : 9;

    var tipY = -R * 0.835;
    var tailY = R * 0.17;
    var halfW = R * (isBig ? 0.024 : 0.032);
    ctx.fillStyle = '#ff6b7a';
    ctx.beginPath();
    ctx.moveTo(0, tipY);
    ctx.lineTo(-halfW, 0);
    ctx.lineTo(-halfW * 0.65, tailY);
    ctx.lineTo(0, tailY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ff1738';
    ctx.beginPath();
    ctx.moveTo(0, tipY);
    ctx.lineTo(halfW, 0);
    ctx.lineTo(halfW * 0.65, tailY);
    ctx.lineTo(0, tailY);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    var tipGlow = ctx.createRadialGradient(0, tipY * 0.96, 0, 0, tipY * 0.96, R * 0.16);
    tipGlow.addColorStop(0, 'rgba(255,255,255,0.92)');
    tipGlow.addColorStop(0.35, 'rgba(255,70,130,0.55)');
    tipGlow.addColorStop(1, 'rgba(255,20,60,0)');
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(0, tipY * 0.96, R * 0.16, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 9. Светящаяся голубая стеклянная 3D-сфера по центру
    var orbR = R * (isBig ? 0.105 : 0.125);
    var orbPulse = 0.82 + 0.18 * Math.sin(tSec * 3.1 + g.phase);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var orbAura = ctx.createRadialGradient(cx, cy, orbR * 0.3, cx, cy, orbR * 2.1);
    orbAura.addColorStop(0, 'rgba(56, 224, 255, ' + (0.68 * orbPulse).toFixed(2) + ')');
    orbAura.addColorStop(1, 'rgba(0, 180, 255, 0)');
    ctx.fillStyle = orbAura;
    ctx.beginPath();
    ctx.arc(cx, cy, orbR * 2.1, 0, TAU);
    ctx.fill();
    ctx.restore();

    var orbGrad = ctx.createRadialGradient(cx - orbR * 0.28, cy - orbR * 0.28, orbR * 0.08, cx, cy, orbR);
    orbGrad.addColorStop(0, '#e0faff');
    orbGrad.addColorStop(0.38, '#22d3ee');
    orbGrad.addColorStop(0.85, '#0284c7');
    orbGrad.addColorStop(1, '#082f49');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, orbR, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.arc(cx - orbR * 0.28, cy - orbR * 0.30, orbR * 0.22, 0, TAU);
    ctx.fill();

    // 10. Цифровой OLED-дисплей внизу + статус зоны
    var valRatio = clamp(g.dispRatio, 0, 1);
    var dispNum = g.maxVal * valRatio;
    var valTxt = fmtVal(dispNum, g.dec, g.sfx, g.maxVal);

    if (isBig) {
      var boxW = S * 0.56, boxH = S * 0.145;
      var boxX = cx - boxW * 0.5, boxY = cy + R * 0.43;
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 18, 0.90)';
      ctx.strokeStyle = rgbStr(stInf.rgb, 0.65);
      ctx.lineWidth = 1.4;
      roundRect(ctx, boxX, boxY, boxW, boxH, S * 0.036);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = rgbStr(stInf.rgb, 0.85);
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#f8fafc';
      var oledK = valTxt.length > 7 ? 0.072 : 0.088;
      ctx.font = '900 ' + Math.round(S * oledK) + 'px system-ui,Segoe UI,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(valTxt, cx, boxY + boxH * 0.52);

      ctx.shadowBlur = 6;
      ctx.fillStyle = rgbStr(stInf.rgb, 0.98);
      ctx.font = '800 ' + Math.round(S * 0.045) + 'px system-ui,Segoe UI,sans-serif';
      ctx.fillText(stInf.text, cx, cy - R * 0.23);
      ctx.restore();
    } else {
      var mbW = S * 0.40, mbH = S * 0.155;
      var mbX = cx - mbW * 0.5, mbY = cy + R * 0.44;
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 18, 0.92)';
      ctx.strokeStyle = rgbStr(stInf.rgb, 0.68);
      ctx.lineWidth = 1.1;
      roundRect(ctx, mbX, mbY, mbW, mbH, S * 0.04);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '900 ' + Math.round(S * 0.095) + 'px system-ui,Segoe UI,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(valTxt, cx, mbY + mbH * 0.54);
      ctx.restore();
    }

    // 11. Сапфировое купольное стекло + проходящий блик
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.90, 0, TAU);
    ctx.clip();
    var dome = ctx.createLinearGradient(0, cy - R, 0, cy);
    dome.addColorStop(0, 'rgba(255,255,255,0.14)');
    dome.addColorStop(0.5, 'rgba(255,255,255,0.03)');
    dome.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.ellipse(cx, cy - R * 0.42, R * 0.78, R * 0.42, 0, 0, TAU);
    ctx.fill();

    if (g.glareT >= 0 && g.glareT <= 1.2) {
      var gx = lerp(-S * 0.4, S * 1.4, g.glareT / 1.2);
      var glare = ctx.createLinearGradient(gx - S * 0.14, 0, gx + S * 0.14, S * 0.3);
      glare.addColorStop(0, 'rgba(255,255,255,0)');
      glare.addColorStop(0.5, 'rgba(255,255,255,0.22)');
      glare.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glare;
      ctx.fillRect(0, 0, S, S);
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  var obs = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (ent) {
      var g = byCanvas.get(ent.target);
      if (!g) { return; }
      g.visible = ent.isIntersecting && ent.target.offsetParent !== null;
      if (g.visible && !g.ignited) { startIgnition(g); }
    });
  }, { threshold: 0.08 }) : null;

  var lastMs = performance.now();
  function tickLoop(nowMs) {
    var dt = Math.min(0.05, Math.max(0.004, (nowMs - lastMs) / 1000));
    lastMs = nowMs;
    var tSec = nowMs * 0.001;
    var activeCount = 0;

    for (var i = 0; i < registry.length; i++) {
      var g = registry[i];
      if (!g.canvas.isConnected) { continue; }
      if (g.canvas.offsetParent === null) { g.visible = false; continue; }
      if (!obs) {
        var r = g.canvas.getBoundingClientRect();
        g.visible = r.bottom > -40 && r.top < window.innerHeight + 40;
      } else if (!g.visible) {
        var rr = g.canvas.getBoundingClientRect();
        if (rr.width > 0 && rr.bottom > 0 && rr.top < window.innerHeight) {
          g.visible = true;
          if (!g.ignited) { startIgnition(g); }
        }
      }
      if (!g.visible) { continue; }
      activeCount++;
      stepPhysics(g, dt, tSec);
      renderGauge(g, tSec, dt);
    }
    if (activeCount > 0) { frameCounter++; }
    requestAnimationFrame(tickLoop);
  }
  requestAnimationFrame(tickLoop);

  document.addEventListener('mouseenter', function (e) {
    var box = e.target.closest ? e.target.closest('.rcard, .ec-card, .ec-gauge-box, .lp-gauge-card, .lp-kpi, .ec-sum') : null;
    if (!box || (e.relatedTarget && box.contains(e.relatedTarget))) { return; }
    var c = box.querySelector('canvas.g4k-canvas');
    if (!c) { return; }
    var g = initGauge(c);
    if (g) { kickGauge(g, 2.5); }
  }, true);

  function scan(root) {
    (root || document).querySelectorAll('canvas.g4k-canvas').forEach(function (c) {
      var g = initGauge(c);
      if (g && c.offsetParent !== null) {
        ensureSizing(g);
        var r = c.getBoundingClientRect();
        if (r.width > 0 && r.bottom > 0 && r.top < window.innerHeight) {
          g.visible = true;
          if (!g.ignited) { startIgnition(g); }
        }
      }
    });
  }

  function setValue(el, val, kick, newMax) {
    var g = el ? (byCanvas.get(el) || initGauge(el)) : null;
    if (!g) { return; }
    if (newMax && Number(newMax) > 0) {
      g.maxVal = Number(newMax);
      el.setAttribute('data-max', g.maxVal.toFixed(2));
    }
    g.targetVal = Number(val) || 0;
    g.targetRatio = clamp(g.targetVal / (g.maxVal || 100), 0, 1);
    el.setAttribute('data-val', g.targetVal.toFixed(2));
    if (kick) { kickGauge(g, 1.8); }
  }

  function kick(el) {
    var g = el ? byCanvas.get(el) : null;
    if (g) { kickGauge(g, 2.4); }
  }

  function resizeAll() {
    for (var i = 0; i < registry.length; i++) {
      if (registry[i].canvas.isConnected && registry[i].canvas.offsetParent !== null) {
        ensureSizing(registry[i]);
      }
    }
  }

  window.addEventListener('resize', resizeAll);

  window.Gauge4K = {
    scan: scan,
    setValue: setValue,
    kick: kick,
    resizeAll: resizeAll,
    stats: function () {
      var vis = 0, ig = 0;
      for (var i = 0; i < registry.length; i++) {
        if (registry[i].visible) { vis++; }
        if (registry[i].ignited) { ig++; }
      }
      return { total: registry.length, active: vis, ignited: ig, frames: frameCounter };
    }
  };
})();
