/* ==========================================================================
   Globos de cantoya (linternas flotantes) y destellos dibujados en <canvas>.
   - <canvas data-lanterns="welcome|soft|festival">: cielo de una sección.
   - <div data-floaters>: capa fija con unos cuantos globos que flotan por
     TODA la página. Son imágenes animadas con CSS (las mueve la tarjeta
     gráfica), así no frenan el scroll.
   - Solo se anima lo que está visible y se pausa el dibujo mientras la
     persona hace scroll, para que la página se deslice fluida.
   - Respeta "reducir movimiento".
   No necesitas editar este archivo.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 1.5);   // los globos son suaves: no hace falta más resolución

  /* Densidad: globos y destellos por cada 100.000 px² */
  var PRESETS = {
    welcome:  { lanterns: 4.6, sparks: 5, minLanterns: 22, maxLanterns: 95, speed: 1, glow: true, size: [12, 30] },
    soft:     { lanterns: 1.4, sparks: 5, minLanterns: 8,  maxLanterns: 40, speed: .8, glow: true, size: [12, 28] },
    festival: { lanterns: 4.2, sparks: 3, minLanterns: 22, maxLanterns: 85, speed: 1, glow: true, size: [12, 30] },
  };

  /* Mientras la persona hace scroll, los cielos de las secciones se quedan quietos
     (el navegador solo desliza la imagen ya dibujada) y siguen al terminar. */
  var scrolling = false, scrollTimer = 0;
  window.addEventListener("scroll", function () {
    scrolling = true;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () { scrolling = false; }, 160);
  }, { passive: true });

  /* ---------------- Sprite del globo (se dibuja una sola vez) ---------------- */
  var SW = 96, SH = 128, BODY_H = 50, CX = 48, CY = 66;

  function makeLantern(warm, blur, scale) {
    scale = scale || 1;
    var c = document.createElement("canvas");
    c.width = SW * scale; c.height = SH * scale;
    var g = c.getContext("2d");
    g.scale(scale, scale);
    if (blur && "filter" in g) g.filter = "blur(" + blur + "px)";

    // halo
    var halo = g.createRadialGradient(CX, CY + 6, 3, CX, CY + 6, 46);
    halo.addColorStop(0, warm ? "rgba(255,186,96,.55)" : "rgba(255,214,150,.5)");
    halo.addColorStop(.45, warm ? "rgba(255,160,70,.16)" : "rgba(255,200,130,.14)");
    halo.addColorStop(1, "rgba(255,160,80,0)");
    g.fillStyle = halo;
    g.fillRect(0, 0, SW, SH);

    // cuerpo de papel
    g.save();
    g.beginPath();
    g.moveTo(33, 50);
    g.bezierCurveTo(35, 39, 61, 39, 63, 50);
    g.lineTo(59.5, 86);
    g.quadraticCurveTo(48, 90, 36.5, 86);
    g.closePath();
    var body = g.createLinearGradient(0, 40, 0, 90);
    body.addColorStop(0, warm ? "#d9772f" : "#e39a4c");
    body.addColorStop(.35, warm ? "#f5a54f" : "#f7bd6c");
    body.addColorStop(.72, warm ? "#ffd48a" : "#ffe0a0");
    body.addColorStop(1, "#fff3d0");
    g.fillStyle = body;
    g.fill();
    g.clip();
    // luz interior de la llama
    var inner = g.createRadialGradient(CX, 84, 2, CX, 80, 30);
    inner.addColorStop(0, "rgba(255,252,230,.9)");
    inner.addColorStop(1, "rgba(255,240,200,0)");
    g.fillStyle = inner;
    g.fillRect(0, 30, SW, 70);
    // costuras del papel
    g.strokeStyle = "rgba(170,82,24,.28)";
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(41, 43); g.quadraticCurveTo(38.5, 66, 42, 88); g.stroke();
    g.beginPath(); g.moveTo(55, 43); g.quadraticCurveTo(57.5, 66, 54, 88); g.stroke();
    g.beginPath(); g.moveTo(48, 41); g.lineTo(48, 89); g.stroke();
    // emblema de sol
    g.strokeStyle = "rgba(196,98,30,.5)";
    g.fillStyle = "rgba(204,110,36,.45)";
    g.lineWidth = 1.3;
    g.beginPath(); g.arc(CX, 62, 4.4, 0, Math.PI * 2); g.fill();
    for (var k = 0; k < 10; k++) {
      var a = k * Math.PI / 5;
      g.beginPath();
      g.moveTo(CX + Math.cos(a) * 6.2, 62 + Math.sin(a) * 6.2);
      g.lineTo(CX + Math.cos(a) * 9, 62 + Math.sin(a) * 9);
      g.stroke();
    }
    // reflejo lateral
    g.fillStyle = "rgba(255,248,228,.35)";
    g.beginPath();
    g.moveTo(36, 50); g.quadraticCurveTo(37, 68, 39, 85); g.lineTo(41.5, 85); g.quadraticCurveTo(39.5, 68, 40, 48); g.closePath();
    g.fill();
    g.restore();

    // aro inferior y llama
    g.fillStyle = "rgba(140,70,24,.55)";
    g.beginPath(); g.ellipse(CX, 86.5, 11.5, 2.2, 0, 0, Math.PI * 2); g.fill();
    var flame = g.createRadialGradient(CX, 90, 0, CX, 90, 9);
    flame.addColorStop(0, "rgba(255,255,240,1)");
    flame.addColorStop(.4, "rgba(255,225,150,.8)");
    flame.addColorStop(1, "rgba(255,200,110,0)");
    g.fillStyle = flame;
    g.beginPath(); g.arc(CX, 90, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fffbe8";
    g.beginPath(); g.ellipse(CX, 89, 2, 3.2, 0, 0, Math.PI * 2); g.fill();
    return c;
  }

  function makeSpark() {
    var s = 24, c = document.createElement("canvas");
    c.width = c.height = s;
    var g = c.getContext("2d");
    var grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, "rgba(255,250,225,1)");
    grad.addColorStop(.25, "rgba(255,228,160,.85)");
    grad.addColorStop(1, "rgba(255,200,120,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    return c;
  }

  var SPR = null;
  function sprites() {
    if (!SPR) SPR = {
      sharp: [makeLantern(true, 0), makeLantern(false, 0)],
      soft: [makeLantern(true, 2.2), makeLantern(false, 2.2)],
      spark: makeSpark(),
    };
    return SPR;
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------------- Campo de globos ---------------- */
  function LanternField(canvas, presetName) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.name = presetName;
    this.preset = PRESETS[presetName] || PRESETS.soft;
    this.items = [];
    this.extras = [];
    this.visible = false;
    this.running = false;
    this.enabled = true;
    this.t = 0;
    this._loop = this.loop.bind(this);
    this.resize();

    var self = this;
    if ("ResizeObserver" in window) new ResizeObserver(function () { self.resize(); }).observe(canvas);
    else window.addEventListener("resize", function () { self.resize(); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        self.visible = entries[0].isIntersecting;
        self.visible ? self.start() : self.stop();
      }, { rootMargin: "120px" }).observe(canvas);
    } else {
      this.visible = true;
      this.start();
    }
  }

  LanternField.prototype.resize = function () {
    var w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    var first = !this.w;
    this.w = w; this.h = h;
    this.canvas.width = Math.round(w * DPR);
    this.canvas.height = Math.round(h * DPR);
    this.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    var P = this.preset;
    var area = (w * h) / 100000;
    var nL = Math.max(P.minLanterns, Math.min(P.maxLanterns, Math.round(area * P.lanterns)));
    var nS = Math.min(120, Math.round(area * P.sparks));
    // si solo cambió un poco el tamaño (barra del navegador en celulares), conserva los globos
    if (!first && this.items.length && Math.abs(this.items.length - nL - nS) < 6) {
      if (reduceMotion || !this.running) this.draw();
      return;
    }
    var items = [], i;
    for (i = 0; i < nL; i++) items.push(this.spawn("lantern", true));
    for (i = 0; i < nS; i++) items.push(this.spawn("spark", true));
    items.sort(function (a, b) { return a.z - b.z; });
    this.items = items;
    if (reduceMotion || !this.running) this.draw();
  };

  LanternField.prototype.pickX = function () { return rand(0, this.w); };

  LanternField.prototype.spawn = function (type, anywhere) {
    var P = this.preset;
    var z = Math.pow(Math.random(), 1.5) * .85 + .15;
    var isL = type === "lantern";
    return {
      type: type,
      z: z,
      x: this.pickX(),
      y: anywhere ? rand(0, this.h) : this.h + rand(20, 120),
      vy: (isL ? rand(9, 19) : rand(4, 12)) * (.35 + z) * P.speed,
      sway: rand(5, 16) * z,
      freq: rand(.12, .4),
      phase: rand(0, Math.PI * 2),
      flick: rand(1.5, 4),
      tilt: rand(-.06, .06),
      sprite: Math.random() < .55 ? 0 : 1,
      size: isL ? rand(P.size[0], P.size[1]) * (.35 + z * .8) : rand(4, 11) * (.4 + z),
      alpha: isL ? (P.glow ? .35 + z * .65 : .55 + z * .4) : .3 + z * .6,
    };
  };

  LanternField.prototype.start = function () {
    if (!this.enabled) return;
    if (reduceMotion) { this.draw(); return; }
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame(this._loop);
  };
  LanternField.prototype.stop = function () { this.running = false; };

  LanternField.prototype.loop = function (now) {
    if (!this.running) return;
    var dt = Math.min(.05, (now - this.last) / 1000);
    this.last = now;
    if (!scrolling || this.name === "welcome") {
      this.t += dt;
      this.update(dt);
      this.draw();
    }
    requestAnimationFrame(this._loop);
  };

  LanternField.prototype.update = function (dt) {
    var i, p;
    for (i = 0; i < this.items.length; i++) {
      p = this.items[i];
      p.y -= p.vy * dt;
      if (p.y < -p.size * 2.5) {
        var n = this.spawn(p.type, false);
        n.z = p.z; n.size = p.size; n.alpha = p.alpha; n.vy = p.vy;
        this.items[i] = n;
      } else if (p.y > this.h + p.size * 3) {
        p.y = -p.size * 2; p.x = this.pickX();
      }
    }
    for (i = this.extras.length - 1; i >= 0; i--) {
      p = this.extras[i];
      p.age += dt;
      if (p.type === "burst") {
        p.x += p.vx * dt; p.y += p.vy2 * dt;
        p.vx *= .96; p.vy2 = p.vy2 * .96 - 6 * dt;
        if (p.age > p.life) this.extras.splice(i, 1);
      } else {
        p.y -= p.vy * dt;
        p.vy = Math.max(p.vy * Math.pow(p.decay, dt * 60), p.floor);
        if (p.y < -90) this.extras.splice(i, 1);
      }
    }
  };

  LanternField.prototype.drawOne = function (g, p, S, t) {
    var swayX = Math.sin(t * p.freq * 2 + p.phase) * p.sway;
    if (p.type === "spark" || p.type === "burst") {
      var a = p.type === "burst" ? (1 - p.age / p.life) : (.4 + .6 * Math.abs(Math.sin(t * p.flick * .6 + p.phase)));
      g.globalAlpha = Math.max(0, p.alpha * a);
      g.drawImage(S.spark, p.x + swayX - p.size / 2, p.y - p.size / 2, p.size, p.size);
      return;
    }
    var flicker = .88 + .12 * Math.sin(t * p.flick + p.phase);
    var fade = p.fadeIn ? Math.min(1, p.age * 2.5) : 1;
    var sc = p.size / BODY_H;
    var img = (p.z < .32 ? S.soft : S.sharp)[p.sprite];
    g.globalAlpha = Math.min(1, p.alpha * flicker * fade);
    var x = p.x + swayX, y = p.y;
    var rot = (p.tilt || 0) + Math.sin(t * p.freq * 2 + p.phase + 1.2) * .05;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.drawImage(img, -CX * sc, -CY * sc, SW * sc, SH * sc);
    g.restore();
  };

  LanternField.prototype.draw = function () {
    var g = this.ctx, S = sprites(), i;
    if (!this.w) return;
    g.clearRect(0, 0, this.w, this.h);
    if (!this.enabled) return;
    g.globalCompositeOperation = "lighter";
    for (i = 0; i < this.items.length; i++) this.drawOne(g, this.items[i], S, this.t);
    for (i = 0; i < this.extras.length; i++) this.drawOne(g, this.extras[i], S, this.t);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  };

  /* Soltar un globo desde un punto (coordenadas relativas al canvas) */
  LanternField.prototype.release = function (x, y, opts) {
    opts = opts || {};
    if (this.extras.length > 120) this.extras.splice(0, 20);
    this.extras.push({
      type: "lantern", x: x, y: y, z: 1.1, size: opts.size || rand(32, 44), alpha: 1,
      vy: opts.vy || rand(55, 80), sway: rand(6, 12), freq: rand(.2, .4), phase: rand(0, 6.28),
      flick: rand(2, 4), tilt: rand(-.05, .05), sprite: Math.random() < .5 ? 0 : 1, age: 0, fadeIn: true,
      decay: opts.decay || .994, floor: opts.floor || 24,
    });
    if (opts.noBurst) { this.kick(); return; }
    for (var i = 0; i < 14; i++) {
      var ang = rand(0, Math.PI * 2), sp = rand(30, 110);
      this.extras.push({
        type: "burst", x: x, y: y, vx: Math.cos(ang) * sp, vy2: Math.sin(ang) * sp,
        size: rand(5, 12), alpha: 1, age: 0, life: rand(.7, 1.4), sway: 0, freq: 0, phase: 0, flick: 1,
      });
    }
    this.kick();
  };

  /* Suelta muchos globos a la vez desde la parte baja (al abrir la invitación) */
  LanternField.prototype.burst = function (n) {
    for (var i = 0; i < n; i++) {
      this.release(rand(0, this.w), this.h + rand(10, 160),
        { size: rand(20, 42), vy: rand(150, 250), decay: .998, floor: rand(60, 90), noBurst: true });
    }
  };

  /* Con "reducir movimiento", anima solo mientras suben los globos soltados */
  LanternField.prototype.kick = function () {
    if (!reduceMotion || this.running) return;
    var self = this;
    this.running = true;
    this.last = performance.now();
    var tick = function (now) {
      var dt = Math.min(.05, (now - self.last) / 1000);
      self.last = now; self.t += dt;
      self.update(dt); self.draw();
      if (self.extras.length) requestAnimationFrame(tick); else self.running = false;
    };
    requestAnimationFrame(tick);
  };

  /* ---------------- Globos que flotan por toda la página (CSS) ----------------
     Cada globo es una imagen con una animación CSS de "transform": la mueve la
     tarjeta gráfica, sin dibujar cuadro por cuadro, así el scroll sigue fluido. */
  var URLS = null;
  function lanternUrls() {
    if (!URLS) URLS = [makeLantern(true, 0, 2).toDataURL(), makeLantern(false, 0, 2).toDataURL()];
    return URLS;
  }

  function Floaters(el) {
    this.el = el;
    this.isFloaters = true;
    this.started = false;
  }
  Floaters.prototype.add = function (o) {
    var sc = o.size / BODY_H;
    var d = document.createElement("div");
    d.className = "floater" + (o.burst ? " floater--burst" : "");
    d.style.cssText = "left:" + o.x.toFixed(1) + "px;width:" + (SW * sc).toFixed(1) + "px;height:" + (SH * sc).toFixed(1) + "px;" +
      "--dur:" + o.dur.toFixed(1) + "s;--delay:" + o.delay.toFixed(1) + "s;--o:" + o.opacity.toFixed(2) + ";" +
      "--sway:" + o.sway.toFixed(1) + "px;--sdur:" + o.sdur.toFixed(1) + "s;--tilt:" + o.tilt.toFixed(1) + "deg";
    var img = document.createElement("img");
    img.src = lanternUrls()[Math.random() < .55 ? 0 : 1];
    img.alt = "";
    img.decoding = "async";
    d.appendChild(img);
    if (o.burst) d.addEventListener("animationend", function (e) { if (e.target === d) d.remove(); });
    this.el.appendChild(d);
  };
  Floaters.prototype.pickX = function (w, edges) {
    if (edges && w >= 700 && Math.random() < .8) {     // en pantallas grandes, cerca de los bordes
      var band = w * .2;
      return Math.random() < .5 ? rand(4, band) : rand(w - band, w - 50);
    }
    return rand(0, w - 30);
  };
  Floaters.prototype.start = function () {
    if (this.started || reduceMotion) return;
    this.started = true;
    var w = window.innerWidth, n = w < 700 ? 6 : 10;
    for (var i = 0; i < n; i++) {
      var z = Math.pow(Math.random(), 1.4) * .85 + .15;   // profundidad: los cercanos son más grandes y rápidos
      var dur = rand(70, 95) - z * 40;
      this.add({ x: this.pickX(w, true), size: rand(14, 30) * (.45 + z * .75), dur: dur, delay: -rand(0, dur),
                 opacity: .5 + z * .45, sway: rand(8, 22) * (.5 + z), sdur: rand(4, 7), tilt: rand(-5, 5) });
    }
  };
  Floaters.prototype.burst = function (n) {
    if (reduceMotion) return;
    var w = window.innerWidth;
    for (var i = 0; i < n; i++) {
      this.add({ x: this.pickX(w, false), size: rand(20, 40), dur: rand(6, 9.5), delay: rand(0, 1.4),
                 opacity: rand(.8, 1), sway: rand(10, 24), sdur: rand(2.5, 4), tilt: rand(-6, 6), burst: true });
    }
  };

  var fields = [];
  document.addEventListener("visibilitychange", function () {
    fields.forEach(function (f) {
      if (document.hidden) f.stop();
      else if (f.visible) f.start();
    });
  });

  window.LanternSky = {
    initAll: function () {
      var map = {};
      document.querySelectorAll("canvas[data-lanterns]").forEach(function (c) {
        var f = new LanternField(c, c.getAttribute("data-lanterns"));
        fields.push(f);
        if (c.id) map[c.id] = f;
      });
      document.querySelectorAll("[data-floaters]").forEach(function (el) {
        if (el.id) map[el.id] = new Floaters(el);
      });
      return map;
    },
    stopCanvas: function (canvas) {
      fields.forEach(function (f) { if (f.canvas === canvas) { f.stop(); f.visible = false; } });
    },
    enable: function (field) {
      if (!field || reduceMotion) return;   // con "reducir movimiento" no se muestra la capa global
      field.enabled = true;
      field.start();
    },
  };
})();
