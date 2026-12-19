/* ==========================================================================
   Lógica de la invitación. Los datos se editan en js/config.js;
   normalmente NO necesitas modificar este archivo.
   ========================================================================== */
(function () {
  "use strict";

  const CFG = window.INVITACION || {};
  const root = document.documentElement;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  const get = (path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), CFG);
  const isPlaceholder = (v) => typeof v === "string" && /\[[^\]]*\]/.test(v);
  const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const Q = CFG.quinceanera || {};
  const nombre = Q.nombre || "";
  const conf = CFG.confirmacion || {};

  /* ---------- Invitación personalizada por enlace ----------
     Ej.: index.html?para=Familia%20López&pases=4  */
  const params = new URLSearchParams(location.search);
  const guestName = (params.get("para") || params.get("invitado") || "").trim().slice(0, 60);
  const seats = parseInt(params.get("pases"), 10);
  const hasSeats = Number.isFinite(seats) && seats > 0 && seats < 50;

  /* ---------- Fechas ---------- */
  const eventDate = new Date(CFG.fechaEvento);
  const validDate = !isNaN(eventDate.getTime());

  function fmt(opts) {
    try {
      return new Intl.DateTimeFormat("es", Object.assign({ timeZone: CFG.zonaHoraria }, opts)).format(eventDate);
    } catch (e) {
      return new Intl.DateTimeFormat("es", opts).format(eventDate);
    }
  }

  const computed = {
    fechaLarga: validDate
      ? capitalize(fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", ""))
      : "[Fecha del evento]",
    horaEvento: validDate ? fmt({ hour: "numeric", minute: "2-digit", hour12: true }) : "[Hora]",
    fechaCorta: validDate
      ? [fmt({ day: "2-digit" }), fmt({ month: "2-digit" }), fmt({ year: "numeric" })].join(" · ")
      : "",
    nombreCompleto: [nombre, Q.apellidos].filter(Boolean).join(" "),
  };

  /* ---------- 1. Rellenar textos desde config.js ---------- */
  function bindTexts() {
    $$("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      const val = key in computed ? computed[key] : get(key);
      if (val == null || val === "") return;
      el.textContent = val;
      if (CFG.modoBorrador && isPlaceholder(val)) el.classList.add("ph");
    });
    if (nombre) document.title = `${nombre} · Mis XV Años`;
  }

  /* ---------- 2. Enlaces de Google Maps ---------- */
  function bindMaps() {
    $$("[data-maps]").forEach((a) => {
      const place = CFG[a.getAttribute("data-maps")] || {};
      let url = (place.mapa || "").trim();
      if (!url) {
        const q = [place.lugar, place.direccion].filter(Boolean).join(", ");
        url = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
      }
      a.href = url;
    });
  }

  /* ---------- 3. Cuenta regresiva ---------- */
  function initCountdown() {
    const box = $("#countdown");
    const done = $("#countdown-done");
    if (!box) return;
    const els = {};
    $$("[data-unit]", box).forEach((el) => (els[el.getAttribute("data-unit")] = el));
    const prev = {};
    let timer = null;

    function render() {
      const diff = validDate ? eventDate.getTime() - Date.now() : 0;
      if (diff <= 0) {
        box.hidden = true;
        done.hidden = false;
        if (validDate && Date.now() - eventDate.getTime() > 86400000) done.textContent = "¡Gracias por acompañarnos!";
        clearInterval(timer);
        return;
      }
      const s = Math.floor(diff / 1000);
      const vals = {
        days: Math.floor(s / 86400),
        hours: Math.floor((s % 86400) / 3600),
        minutes: Math.floor((s % 3600) / 60),
        seconds: s % 60,
      };
      Object.keys(vals).forEach((k) => {
        const txt = String(vals[k]).padStart(2, "0");
        if (prev[k] !== txt && els[k]) {
          els[k].textContent = txt;
          if (prev[k] !== undefined && !reduceMotion) {
            els[k].classList.remove("tick");
            void els[k].offsetWidth; // reinicia la animación
            els[k].classList.add("tick");
          }
          prev[k] = txt;
        }
      });
      box.setAttribute("aria-label",
        `Faltan ${vals.days} días, ${vals.hours} horas y ${vals.minutes} minutos`);
    }
    render();
    timer = setInterval(render, 1000);
  }

  /* ---------- 4. Agregar al calendario ---------- */
  function initCalendar() {
    const gcal = $("#btn-gcal");
    const icsBtn = $("#btn-ics");
    if (!validDate) { gcal && (gcal.hidden = true); icsBtn && (icsBtn.hidden = true); return; }

    const end = new Date(eventDate.getTime() + (CFG.duracionHoras || 6) * 3600000);
    const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const c = CFG.ceremonia || {}, r = CFG.recepcion || {};
    const title = `XV Años de ${nombre}`;
    const pageUrl = /^https?:/.test(location.protocol) ? location.href.split("#")[0] : "";
    const details = [
      (CFG.textos || {}).invitacion || "",
      "",
      `Misa: ${c.lugar || ""} · ${c.hora || ""}`,
      c.direccion || "",
      "",
      `Recepción: ${r.lugar || ""} · ${r.hora || ""}`,
      r.direccion || "",
      pageUrl ? "\n" + pageUrl : "",
    ].join("\n").trim();
    const where = [c.lugar, c.direccion].filter(Boolean).join(", ");

    if (gcal) {
      gcal.href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
        "&text=" + encodeURIComponent(title) +
        "&dates=" + stamp(eventDate) + "/" + stamp(end) +
        "&details=" + encodeURIComponent(details) +
        "&location=" + encodeURIComponent(where);
    }
    if (icsBtn) {
      const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
      icsBtn.addEventListener("click", () => {
        const ics = [
          "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invitacion XV//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
          "BEGIN:VEVENT",
          "UID:" + stamp(eventDate) + "-xv@invitacion",
          "DTSTAMP:" + stamp(new Date()),
          "DTSTART:" + stamp(eventDate),
          "DTEND:" + stamp(end),
          "SUMMARY:" + esc(title),
          "DESCRIPTION:" + esc(details),
          "LOCATION:" + esc(where),
          "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + esc(title), "END:VALARM",
          "END:VEVENT", "END:VCALENDAR",
        ].join("\r\n");
        const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "xv-anos-" + (nombre || "invitacion").toLowerCase().replace(/\s+/g, "-") + ".ics";
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      });
    }
  }

  /* ---------- 5. Fotos de Jessica (espacios de fondo) ----------
     Se comprueba qué fotos existen en assets/img/jessica/. Las que existen
     sustituyen a la ilustración de respaldo; las que faltan se marcan en vista previa. */
  const slotCfg = CFG.fotosJessica || [];
  const firstName = nombre.split(" ")[0] || "la quinceañera";
  const probes = {};

  function probe(n) {
    if (probes[n]) return probes[n];
    const c = slotCfg[n - 1];
    probes[n] = new Promise((resolve) => {
      if (!c || !c.archivo) return resolve(null);
      const im = new Image();
      im.decoding = "async";
      im.onload = () => resolve({ w: im.naturalWidth, h: im.naturalHeight, src: c.archivo, cfg: c });
      im.onerror = () => resolve(null);
      im.src = c.archivo;
    });
    return probes[n];
  }

  function slotTag(n) {
    const tag = document.createElement("span");
    tag.className = "slot-tag";
    tag.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-camera"/></svg>';
    tag.append(`Espacio para la foto ${n} de ${firstName}`);
    return tag;
  }

  function applySlot(el, n, info) {
    const img = $(".slot-img", el);
    if (info && img) {
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      img.width = info.w;
      img.height = info.h;
      img.style.objectPosition = info.cfg.posicion || "50% 35%";
      img.src = info.src;
      if (n === 1) img.alt = info.cfg.alt || `Fotografía de ${nombre}`;
      img.hidden = false;
      el.classList.add("has-photo");
    } else if (CFG.modoBorrador) {
      el.appendChild(slotTag(n));
    }
  }

  let slot1Ready = Promise.resolve();

  function initPhotoSlots() {
    const els = $$("[data-photo-slot]");
    const run = (el) => {
      const n = parseInt(el.getAttribute("data-photo-slot"), 10);
      return probe(n).then((info) => applySlot(el, n, info));
    };
    // La foto principal se busca de inmediato; las demás cuando la página terminó de cargar
    els.filter((el) => el.getAttribute("data-photo-slot") === "1").forEach((el) => { slot1Ready = run(el); });
    const later = () => els.filter((el) => el.getAttribute("data-photo-slot") !== "1").forEach(run);
    if (document.readyState === "complete") later(); else window.addEventListener("load", later, { once: true });
  }

  /* Espejo mágico de la portada: al abrir la invitación aparece el espejo con
     niebla y destellos; cuando la foto está lista (y pasó un momento) se revela. */
  let mirrorWoken = false;
  function wakeMirror() {
    const m = $("[data-mirror]");
    if (!m || mirrorWoken) return;
    mirrorWoken = true;
    const img = $(".slot-img", m);
    if (reduceMotion) { m.classList.add("is-awake", "is-revealed", "is-done"); return; }
    const photo = slot1Ready
      .then(() => (img && img.decode ? img.decode().catch(() => {}) : null))
      .catch(() => {});
    const timeout = new Promise((r) => setTimeout(r, 6000)); // por si la foto tarda demasiado
    const start = () => {
      m.classList.add("is-awake");
      const minMist = new Promise((r) => setTimeout(r, 2100));
      Promise.all([minMist, Promise.race([photo, timeout])]).then(() => {
        m.classList.add("is-revealed");
        setTimeout(() => m.classList.add("is-done"), 3400);
      });
    };
    if (!("IntersectionObserver" in window)) return start();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
    }, { threshold: 0.35 });
    io.observe(m);
  }

  /* El movimiento suave (parallax) de las fotos de fondo se hace solo con CSS
     (ver "animation-timeline" en styles.css), sin JavaScript en el scroll. */

  /* ---------- 6. Música ---------- */
  const audio = $("#bg-music");
  const musicBtn = $("#music-btn");
  let userPaused = false;
  let pausedByHide = false;

  function setPlaying(on) {
    musicBtn.classList.toggle("is-playing", on);
    musicBtn.setAttribute("aria-pressed", String(on));
    $("#music-label").textContent = on ? "Pausar música" : "Reproducir música";
  }

  function fadeTo(target, ms) {
    const start = audio.volume, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      try { audio.volume = start + (target - start) * k; } catch (e) { return; }
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function musicMissing(file) {
    musicBtn.hidden = true;
    console.info(`[Invitación] No se encontró el archivo de música "${file}". Colócalo en assets/audio/ (ver README.md).`);
    const note = $(".draft-note span");
    if (note && !note.querySelector(".draft-music")) {
      const extra = document.createElement("span");
      extra.className = "draft-music";
      extra.innerHTML = "<br>🎵 Falta la canción en <code>assets/audio/</code>.";
      note.appendChild(extra);
    }
  }

  function startMusic() {
    const file = (CFG.musica || {}).archivo;
    if (!audio || !file) return;
    audio.src = file;
    try { audio.volume = 0; } catch (e) { /* iOS no permite cambiar el volumen */ }
    const p = audio.play();
    if (!p || !p.then) return;
    p.then(() => {
      musicBtn.hidden = false;
      setPlaying(true);
      fadeTo((CFG.musica || {}).volumen || 0.55, 2500);
    }).catch((err) => {
      if (err && err.name === "NotAllowedError") { musicBtn.hidden = false; setPlaying(false); }
      else musicMissing(file);
    });
  }

  function initMusic() {
    if (!audio || !musicBtn) return;
    audio.addEventListener("error", () => musicMissing((CFG.musica || {}).archivo));
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
    musicBtn.addEventListener("click", () => {
      if (audio.paused) {
        userPaused = false;
        try { audio.volume = (CFG.musica || {}).volumen || 0.55; } catch (e) {}
        audio.play().catch(() => {});
      } else {
        userPaused = true;
        audio.pause();
      }
    });
    // Pausa al cambiar de pestaña y reanuda al volver
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && !audio.paused) { pausedByHide = true; audio.pause(); }
      else if (!document.hidden && pausedByHide && !userPaused) { pausedByHide = false; audio.play().catch(() => {}); }
    });
  }

  /* ---------- 8. Bienvenida ---------- */
  function initWelcome(sky) {
    const welcome = $("#welcome");
    const openBtn = $("#open-invitation");
    const blocked = [$(".skip-link"), $("#site-header"), $("#contenido"), $(".site-footer")].filter(Boolean);
    if (!welcome || !openBtn) { root.classList.remove("is-locked"); root.classList.add("is-open"); initReveal(); wakeMirror(); return; }

    blocked.forEach((el) => (el.inert = true));

    if (guestName) {
      const g = $("#welcome-guest");
      g.textContent = "Invitación especial para";
      const strong = document.createElement("strong");
      strong.textContent = guestName;
      g.appendChild(strong);
      g.hidden = false;
    }

    let opened = false;
    openBtn.addEventListener("click", () => {
      if (opened) return;
      opened = true;
      startMusic(); // debe ejecutarse dentro del clic para que el navegador permita el audio
      // Se elevan los globos de cantoya: primero en la portada y luego por toda la página
      if (!reduceMotion && sky["welcome-canvas"]) sky["welcome-canvas"].burst(22);
      if (window.LanternSky && sky["sky-overlay"]) {
        window.LanternSky.enable(sky["sky-overlay"]);
        if (!reduceMotion) setTimeout(() => sky["sky-overlay"].burst(window.innerWidth < 700 ? 7 : 11), 350);
      }
      welcome.classList.add("is-leaving");
      root.classList.remove("is-locked");
      root.classList.add("is-open");
      blocked.forEach((el) => (el.inert = false));
      initReveal();
      setTimeout(wakeMirror, reduceMotion ? 0 : 450);

      const target = location.hash && document.getElementById(location.hash.slice(1));
      setTimeout(() => {
        welcome.hidden = true;
        const wc = $("canvas", welcome);
        if (wc && window.LanternSky) window.LanternSky.stopCanvas(wc);
        if (target && target.id !== "inicio") target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      }, reduceMotion ? 50 : 1350);
      const hero = $("#inicio");
      if (hero) hero.focus({ preventScroll: true });
    });
  }

  /* ---------- 9. Menú ---------- */
  function initNav() {
    const nav = $(".nav");
    const toggle = $("#nav-toggle");
    if (!nav || !toggle) return;
    const label = $(".sr-only", toggle);
    const setOpen = (on) => {
      nav.classList.toggle("is-open", on);
      toggle.setAttribute("aria-expanded", String(on));
      label.textContent = on ? "Cerrar menú" : "Abrir menú";
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    $$(".nav__links a", nav).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); } });
    document.addEventListener("click", (e) => { if (!nav.contains(e.target)) setOpen(false); });

    // Resalta la sección visible
    if (!("IntersectionObserver" in window)) return;
    const links = $$(".nav__links a");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => {
          if (a.getAttribute("href") === "#" + en.target.id) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((a) => { const s = $(a.getAttribute("href")); if (s) io.observe(s); });
  }

  /* ---------- 10. Animaciones al hacer scroll + destellos ---------- */
  let revealStarted = false;
  let revealIO = null;
  function initReveal() {
    if (revealStarted) return;
    revealStarted = true;
    const els = $$("[data-reveal]");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-visible")); return; }
    revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); revealIO.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    els.forEach((e) => revealIO.observe(e));
  }

  function initTwinkles() {
    $$("[data-twinkles]").forEach((box) => {
      const n = parseInt(box.getAttribute("data-twinkles"), 10) || 10;
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.className = "twinkle";
        s.style.cssText = `--x:${rand(2, 97).toFixed(1)}%;--y:${rand(4, 94).toFixed(1)}%;` +
          `--s:${rand(7, 15).toFixed(0)}px;--t:${rand(3, 6.5).toFixed(1)}s;--dl:-${rand(0, 6).toFixed(1)}s`;
        box.appendChild(s);
      }
    });
  }

  /* ---------- 11. Sección "Pide un deseo" ---------- */
  function initWishes(field) {
    const section = $("#luces");
    const canvas = $("#lights-canvas");
    const btn = $("#btn-lantern");
    const countEl = $("#lantern-count");
    const word = $("#lantern-word");
    if (!section || !canvas || !field) return;
    let count = 0;
    const release = (x, y) => {
      field.release(x, y);
      count++;
      countEl.textContent = count;
      word.textContent = count === 1 ? "deseo enviado al cielo" : "deseos enviados al cielo";
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const r = canvas.getBoundingClientRect(), b = btn.getBoundingClientRect();
      release(b.left - r.left + b.width / 2 + rand(-40, 40), b.top - r.top - 10);
    });
    section.addEventListener("click", (e) => {
      if (e.target.closest("button, a")) return;
      const r = canvas.getBoundingClientRect();
      release(e.clientX - r.left, e.clientY - r.top);
    });
  }

  /* ---------- 12. Paleta de colores de la vestimenta ---------- */
  function initPalette() {
    const v = CFG.vestimenta || {};
    const fill = (ul, list) => {
      if (!ul) return;
      if (!Array.isArray(list) || !list.length) { ul.closest(".palette__group").hidden = true; return; }
      list.forEach((c) => {
        const li = document.createElement("li");
        li.className = "swatch";
        const dot = document.createElement("span");
        dot.className = "swatch__dot";
        dot.style.setProperty("--c", c.color || "#ccc");
        dot.setAttribute("aria-hidden", "true");
        const name = document.createElement("span");
        name.className = "swatch__name";
        name.textContent = c.nombre || "";
        li.append(dot, name);
        ul.appendChild(li);
      });
    };
    fill($("#palette-ok"), v.coloresSugeridos);
    fill($("#palette-reserved"), v.reservado);
    const pal = $(".palette");
    if (pal && $$(".palette__group:not([hidden])", pal).length === 0) pal.hidden = true;
  }

  /* ---------- 13. Confirmación de asistencia ----------
     El invitado solo escribe su nombre; los lugares vienen del enlace (?pases=N). */
  function initRSVP() {
    const form = $("#rsvp-form");
    if (!form) return;
    const nameIn = $("#rsvp-name");
    const nameErr = $("#rsvp-name-error");
    const status = $("#rsvp-status");
    const submit = $("#rsvp-submit");
    const thanks = $("#rsvp-thanks");
    const metodo = conf.metodo || "whatsapp";

    if (hasSeats) {
      $("#rsvp-seats-num").textContent = String(seats);
      $("#rsvp-seats-word").textContent = seats === 1 ? "lugar en tu honor" : "lugares en tu honor";
      $("#rsvp-seats").hidden = false;
    }
    const adults = $("#adults-note");
    if (adults && !String(conf.soloAdultos || "").trim()) adults.hidden = true;

    if (guestName) nameIn.value = guestName;
    $("#rsvp-submit-label").textContent = metodo === "whatsapp" ? "Confirmar por WhatsApp" : "Confirmar asistencia";

    nameIn.addEventListener("input", () => {
      if (nameIn.value.trim()) { nameIn.removeAttribute("aria-invalid"); nameErr.hidden = true; }
    });

    const setStatus = (text, isError) => {
      status.textContent = text;
      status.classList.toggle("is-error", !!isError);
    };
    const seatsText = hasSeats ? `${seats} ${seats === 1 ? "lugar" : "lugares"}` : "";

    function showThanks(n, viaWhatsApp) {
      $("#rsvp-thanks-text").textContent =
        `${n}, tu lugar en esta noche mágica está reservado. ¡Te esperamos con mucha ilusión!` +
        (viaWhatsApp ? " Solo falta que envíes el mensaje en WhatsApp." : "");
      form.hidden = true;
      thanks.hidden = false;
      thanks.focus();
    }
    $("#rsvp-again").addEventListener("click", () => {
      thanks.hidden = true;
      form.hidden = false;
      setStatus("");
      nameIn.focus();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const n = nameIn.value.trim();
      if (!n) {
        nameIn.setAttribute("aria-invalid", "true");
        nameErr.hidden = false;
        nameIn.focus();
        return;
      }

      if (metodo === "whatsapp") {
        const number = String(conf.whatsapp || "").replace(/\D/g, "");
        if (isPlaceholder(conf.whatsapp) || number.length < 8) {
          setStatus("Falta configurar el número de WhatsApp en js/config.js.", true);
          return;
        }
        const lines = [
          `*Confirmación · XV Años de ${nombre}*`,
          "",
          `Hola, soy *${n}*.`,
          "¡Con mucho gusto confirmo mi asistencia!",
        ];
        if (guestName && guestName !== n) lines.push(`Invitación: ${guestName}`);
        if (seatsText) lines.push(`Lugares reservados: *${seatsText}*`);
        const url = `https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`;
        const w = window.open(url, "_blank");
        if (w) { try { w.opener = null; } catch (err) {} } else { location.href = url; }
        showThanks(n, true);
        return;
      }

      submit.disabled = true;
      setStatus("Enviando tu confirmación…");
      try {
        if (metodo === "google-forms") {
          const gf = conf.googleForms || {};
          const f = gf.campos || {};
          if (isPlaceholder(gf.accion) || isPlaceholder(f.nombre)) throw new Error("config");
          const body = new URLSearchParams();
          body.append(f.nombre, n);
          if (f.pases && !isPlaceholder(f.pases)) body.append(f.pases, seatsText || "");
          // Google Forms no devuelve respuesta legible (modo no-cors); si no hay error de red, se considera enviado.
          await fetch(gf.accion, { method: "POST", mode: "no-cors", body });
        } else {
          if (isPlaceholder(conf.endpoint) || !conf.endpoint) throw new Error("config");
          const res = await fetch(conf.endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ nombre: n, invitacion: guestName, lugares: hasSeats ? seats : "" }),
          });
          if (!res.ok) throw new Error("http");
        }
        setStatus("");
        showThanks(n, false);
      } catch (err) {
        setStatus(err.message === "config"
          ? "Falta configurar el formulario de confirmación en js/config.js."
          : "No pudimos enviar tu confirmación. Revisa tu conexión e inténtalo de nuevo.", true);
      } finally {
        submit.disabled = false;
      }
    });
  }

  /* ---------- 13b. Mis padrinos ---------- */
  function initGodparents() {
    const section = $("#padrinos");
    const list = $("#godparents-list");
    if (!section || !list) return;
    const P = CFG.padrinos || {};
    const items = (Array.isArray(P.nombres) ? P.nombres : [])
      .map((x) => (typeof x === "string" ? { nombre: x } : x || {}))
      .filter((x) => String(x.nombre || "").trim());
    if (!items.length) {
      section.hidden = true;
      const link = $('.nav__links a[href="#padrinos"]');
      if (link) link.parentElement.hidden = true;
      return;
    }
    items.forEach((x) => {
      const li = document.createElement("li");
      li.className = "godparent";
      if (x.rol) {
        const r = document.createElement("span");
        r.className = "godparent__role";
        r.textContent = x.rol;
        li.appendChild(r);
      }
      const nm = document.createElement("span");
      nm.className = "godparent__name";
      nm.textContent = x.nombre;
      li.appendChild(nm);
      list.appendChild(li);
    });
  }

  /* ---------- 13c. Regalos: lluvia de sobres y mesa de Liverpool ---------- */
  function initGifts() {
    const R = CFG.regalos || {};
    const sobres = $("#gift-sobres");
    if (sobres && !String(R.sobres || "").trim()) sobres.hidden = true;

    const L = R.liverpool || {};
    const num = String(L.numeroEvento || "").trim();
    const link = String(L.enlace || "").trim();
    const info = $("#liverpool-info");
    const soon = $("#liverpool-soon");
    if (!info || (!num && !link) || isPlaceholder(num) || isPlaceholder(link)) return; // queda el aviso "muy pronto"

    soon.hidden = true;
    info.hidden = false;
    const numEl = $("#liverpool-number");
    const copyBtn = $("#liverpool-copy");
    const status = $("#liverpool-status");
    if (num) {
      numEl.textContent = num;
    } else {
      $("#liverpool-label").hidden = true;
      numEl.hidden = true;
      copyBtn.hidden = true;
    }
    // Sin enlace propio, se abre el buscador de mesas de Liverpool (ahí se escribe el número de evento)
    $("#liverpool-link").href = /^https?:\/\//i.test(link) ? link : "https://mesaderegalos.liverpool.com.mx/";

    copyBtn.addEventListener("click", async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(num); ok = true; } catch (e) {
        const r = document.createRange();
        r.selectNodeContents(numEl);
        const sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(r);
        try { ok = document.execCommand("copy"); } catch (e2) {}
        sel.removeAllRanges();
      }
      status.textContent = ok ? "¡Número copiado!" : "Mantén presionado el número para copiarlo.";
      clearTimeout(copyBtn._t);
      copyBtn._t = setTimeout(() => (status.textContent = ""), 3500);
    });
  }

  /* ---------- 14. Aviso de vista previa ---------- */
  function initDraftNote() {
    if (!CFG.modoBorrador) return;
    root.classList.add("is-draft");
    const note = document.createElement("div");
    note.className = "draft-note";
    note.setAttribute("role", "note");
    note.innerHTML =
      "<span><strong>Vista previa:</strong> los datos resaltados son provisionales. " +
      "Edítalos en <code>js/config.js</code>.</span>" +
      '<button type="button" aria-label="Ocultar aviso">×</button>';
    note.querySelector("button").addEventListener("click", () => note.remove());
    document.body.appendChild(note);
  }

  /* ---------- Inicio ---------- */
  bindTexts();
  bindMaps();
  initDraftNote();
  initTwinkles();
  initPhotoSlots();
  initPalette();
  initCountdown();
  initCalendar();
  initMusic();
  initGodparents();
  initGifts();
  initNav();
  initRSVP();
  const sky = window.LanternSky ? window.LanternSky.initAll() : {};
  initWishes(sky["lights-canvas"]);
  initWelcome(sky);
})();
