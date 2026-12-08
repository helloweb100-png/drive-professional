/* =====================================================================
   DRIVE PROFESSIONAL · «PISTA DE ARRANQUE»  ·  JavaScript nativo, sin librerías
   Todo el contenido es visible por defecto; el JS solo lo mejora.
   ===================================================================== */
(function () {
  'use strict';

  /* ---- Único lugar donde vive el número de WhatsApp (con código de país) ---- */
  const WHATSAPP_NUMBER = "528122990116";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const root = document.documentElement;
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const safe = (name, fn) => { try { fn(); } catch (e) { console.warn('[drive]', name, e); } };
  const App = {};

  const ZONAS = [
    { n: 'Zona 1', txt: 'San Nicolás de los Garza, Apodaca, Guadalupe y una parte de Escobedo y de Monterrey.', p: [2650, 3150, 4650, 6150] },
    { n: 'Zona 2', txt: 'Juárez, El Carmen, Ciénega de Flores, Zuazua, Santa Catarina, San Pedro, zona poniente y sur de Monterrey y poniente de Escobedo (pasando el libramiento).', p: [2950, 3450, 5250, 6950] },
    { n: 'Zona 3', txt: 'Santiago, Cadereyta, García y Marín.', p: [3250, 3850, 5650, 7350] }
  ];
  const CURSOS = [
    { n: 'Intensivo', d: 2, h: 5 }, { n: 'Elemental', d: 3, h: 6 },
    { n: 'Medio', d: 5, h: 10 }, { n: 'Superior', d: 7, h: 14 }
  ];
  const fmt = n => Number(n).toLocaleString('en-US');

  /* ---------------- WhatsApp ---------------- */
  const waUrl = t => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(t);
  function wireWA(el) {
    const t = el.dataset.wa; if (!t) return;
    el.href = waUrl(t); el.target = '_blank'; el.rel = 'noopener';
  }
  safe('wa', () => {
    if (!WHATSAPP_NUMBER) {
      root.classList.add('nowa');
      const f = $('#waFloat'); if (f) f.classList.add('is-hidden');
      const b = $('#formBtn'); if (b) b.hidden = true;
      const n = $('.form__note'); if (n) n.textContent = 'Por ahora, escríbenos o llámanos con los datos de contacto.';
    } else { $$('[data-wa]').forEach(wireWA); }
  });

  /* ---------------- Cola «listo» (tras el cargador) ---------------- */
  let isReady = false; const readyQ = [];
  const whenReady = fn => { isReady ? fn() : readyQ.push(fn); };
  function setReady() { if (isReady) return; isReady = true; root.classList.add('ready'); readyQ.splice(0).forEach(f => { try { f(); } catch (e) { console.warn(e); } }); }

  /* ---------------- Cargador «Ignición» ---------------- */
  safe('loader', () => {
    const L = $('#loader');
    if (!L) { root.classList.remove('loading'); setReady(); return; }
    const g = $('#ldTicks');
    if (g) for (let i = 0; i < 40; i++) {
      const a = (-135 + 270 * i / 39 - 90) * Math.PI / 180, major = i % 5 === 0;
      const r1 = 106, r2 = major ? 118 : 112, ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', (120 + r1 * Math.cos(a)).toFixed(2)); ln.setAttribute('y1', (120 + r1 * Math.sin(a)).toFixed(2));
      ln.setAttribute('x2', (120 + r2 * Math.cos(a)).toFixed(2)); ln.setAttribute('y2', (120 + r2 * Math.sin(a)).toFixed(2));
      ln.setAttribute('stroke', i >= 32 ? '#E4101E' : 'rgba(255,255,255,.55)'); ln.setAttribute('stroke-width', major ? 3 : 1.6);
      g.appendChild(ln);
    }
    const num = $('#ldNum'), msg = $('#ldMsg'), t0 = performance.now();
    let loaded = document.readyState === 'complete', opened = false;
    window.addEventListener('load', () => { loaded = true; }, { once: true });
    (function tick(now) {
      const p = clamp((now - t0) / 1500, 0, 1), e = 1 - Math.pow(1 - p, 3);
      if (num) num.textContent = String(Math.round(e * 100)).padStart(3, '0');
      if (p >= 1) { if (msg) msg.textContent = 'LISTO PARA ARRANCAR'; return; }
      requestAnimationFrame(tick);
    })(t0);
    function open() {
      if (opened) return; opened = true;
      if (num) num.textContent = '100'; if (msg) msg.textContent = 'LISTO PARA ARRANCAR';
      L.classList.add('open');
      setTimeout(() => { L.remove(); root.classList.remove('loading'); setReady(); }, reduced ? 520 : 620);
    }
    (function check() {
      const el = performance.now() - t0;
      if (reduced ? el > 500 : (el >= 1900 || (loaded && el >= 1600))) open(); else setTimeout(check, 50);
    })();
    setTimeout(() => { if (!opened) open(); }, 2100); // tope duro
  });

  /* ---------------- Revelado a prueba de fallos ---------------- */
  const watchers = [], wmap = new Map(), ios = {}, hooks = new Map();
  function fire(w) {
    if (w.done) return; w.done = true;
    try { w.cb(w.el); } catch (e) { console.warn(e); }
    if (w.io) w.io.unobserve(w.el);
  }
  function watch(el, cb, th = 0, mg = '0px 0px -8% 0px') {
    if (!el) return;
    const w = { el, cb, done: false, io: null };
    watchers.push(w); wmap.set(el, w);
    if ('IntersectionObserver' in window) {
      const k = th + '|' + mg;
      if (!ios[k]) ios[k] = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const x = wmap.get(e.target); if (x) fire(x); } }), { threshold: th, rootMargin: mg });
      w.io = ios[k]; w.io.observe(el);
    }
  }
  function geoCheck() {
    const vh = window.innerHeight;
    watchers.forEach(w => {
      if (w.done) return;
      const r = w.el.getBoundingClientRect();
      if ((r.width || r.height) && r.bottom > 0 && r.top < vh * 0.94) fire(w);
    });
  }
  function onIn(el, f) {
    if (!el) return;
    if (el.classList.contains('in')) { f(el); return; }
    if (!hooks.has(el)) hooks.set(el, []);
    hooks.get(el).push(f);
  }
  safe('reveal', () => {
    $$('[data-reveal]').forEach(el => {
      if (reduced) { el.classList.add('in'); return; }
      watch(el, e => { e.classList.add('in'); (hooks.get(e) || []).forEach(f => f(e)); });
    });
  });

  /* ---------------- Motor de scroll (un solo rAF) ---------------- */
  const modules = []; let ticking = false, lastY = window.scrollY;
  function frame() {
    ticking = false;
    const y = window.scrollY, dy = y - lastY; lastY = y;
    modules.forEach(m => { if (m.bad) return; try { m.fn(y, dy); } catch (e) { m.bad = true; console.warn('[drive] módulo', e); } });
    geoCheck();
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  const addMod = fn => modules.push({ fn, bad: false });
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req, { passive: true });

  /* ---------------- Contadores ---------------- */
  function countUp(el) {
    const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0;
    if (isNaN(to)) return;
    if (reduced) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1500;
    (function s(now) {
      const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(s); else el.textContent = to.toFixed(dec);
    })(t0);
  }
  safe('counters', () => {
    $$('[data-count]').forEach(el => {
      if (el.closest('.hero')) { whenReady(() => setTimeout(() => countUp(el), 700)); return; }
      const host = el.closest('[data-reveal]');
      if (host) onIn(host, () => countUp(el)); else watch(el, () => countUp(el));
    });
  });

  /* ---------------- Encabezado, menú, progreso, marchas ---------------- */
  safe('header', () => {
    const hdr = $('#hdr'), burger = $('#burger'), bar = $('#progBar');
    function menu(o) {
      root.classList.toggle('menu-open', o);
      if (burger) { burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú'); }
    }
    if (burger) burger.addEventListener('click', () => menu(!root.classList.contains('menu-open')));
    $$('.menu a').forEach(a => a.addEventListener('click', () => menu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1100) menu(false); }, { passive: true });
    const secs = $$('[data-gear]'), gearEls = $$('.gears li'), navLinks = $$('.nav a');
    addMod((y, dy) => {
      if (hdr) {
        hdr.classList.toggle('solid', y > 30);
        if (!root.classList.contains('menu-open')) {
          if (y > 260 && dy > 6) hdr.classList.add('hide'); else if (dy < -6 || y < 260) hdr.classList.remove('hide');
        }
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ')';
      const mid = window.innerHeight * 0.45; let cur = null;
      secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s; });
      if (cur) {
        const g = cur.dataset.gear;
        gearEls.forEach(li => li.classList.toggle('on', li.dataset.g === g));
        navLinks.forEach(a => { if (a.getAttribute('href') === '#' + cur.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      }
    });
  });

  /* ======================= HERO: carretera, tacómetro, logo ======================= */
  safe('hero', () => {
    const run = $('#heroRun'), cv = $('#road'); if (!run) return;
    let hp = 0;
    addMod(() => {
      const r = run.getBoundingClientRect(), max = r.height - window.innerHeight;
      hp = (max > 1 && !reduced) ? clamp(-r.top / max, 0, 1) : 0;
      run.style.setProperty('--hp', hp.toFixed(4));
    });

    /* Tacómetro */
    const svg = $('#tachSvg'), needle = $('#needle');
    if (svg) {
      const cx = 200, cy = 200;
      const pt = (r, v) => { const a = (135 + 270 * v) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
      const arc = (r, v0, v1) => { const [x0, y0] = pt(r, v0), [x1, y1] = pt(r, v1); return 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) + 'A' + r + ' ' + r + ' 0 ' + ((v1 - v0) * 270 > 180 ? 1 : 0) + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2); };
      $('#tachTrack').setAttribute('d', arc(172, 0, 1));
      $('#tachBlue').setAttribute('d', arc(172, 0, 0.75));
      $('#tachRed').setAttribute('d', arc(172, 0.75, 1));
      const tg = $('#tachTicks'), tn = $('#tachNums');
      for (let i = 0; i <= 48; i++) {
        const v = i / 48, major = i % 6 === 0, [x1, y1] = pt(164, v), [x2, y2] = pt(major ? 142 : 154, v);
        const l = document.createElementNS(NS, 'line');
        l.setAttribute('x1', x1.toFixed(2)); l.setAttribute('y1', y1.toFixed(2)); l.setAttribute('x2', x2.toFixed(2)); l.setAttribute('y2', y2.toFixed(2));
        l.setAttribute('stroke', i >= 36 ? '#E4101E' : '#aab4d4'); l.setAttribute('stroke-width', major ? 3 : 1.5); l.setAttribute('stroke-linecap', 'round');
        tg.appendChild(l);
      }
      for (let k = 0; k <= 8; k++) {
        const [x, y] = pt(122, k / 8), t = document.createElementNS(NS, 'text');
        t.setAttribute('x', x.toFixed(2)); t.setAttribute('y', (y + 6).toFixed(2)); t.textContent = k;
        if (k >= 6) t.setAttribute('fill', '#FF3D4A');
        tn.appendChild(t);
      }
    }
    if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const logo = $('#tachLogo'), mtn = $('#mtn'), velEl = $('#velNum'), telEl = $('#telTxt'), stage = $('#heroStage');
    let W = 0, H = 0, hor = 0, vx = 0, off = 2, spd = 0.35, tgt = 0.35, tm = 0, parts = [], running = false, vis = true, last = 0, nv = 0.25, velT = 0;
    let nx = 0, ny = 0, tx = 0, ty = 0;
    const N = 24, COLS = ['255,255,255', '92,130,255', '255,61,74'];
    const mk = init => ({ a: Math.random() * 6.2832, r: init ? Math.random() : 0, s: 0.25 + Math.random() * 0.6, c: COLS[(Math.random() * 3) | 0], w: 0.7 + Math.random() * 1.3 });
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hor = H * 0.42; vx = W * 0.5;
      const n = W >= 900 ? 140 : 70; parts = []; for (let i = 0; i < n; i++) parts.push(mk(true));
      if (!running) draw(0);
    }
    function quad(a, b, c, d, e, f, g, h) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.lineTo(g, h); ctx.closePath(); ctx.fill(); }
    function draw(dt) {
      tm += dt; spd += (tgt - spd) * Math.min(1, dt * 3); off += spd * dt * 8;
      let g = ctx.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, '#050A1F'); g.addColorStop(1, '#10205c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, hor + 1);
      const br = 0.6 + 0.4 * Math.sin(tm * Math.PI * 2 / 4);
      g = ctx.createRadialGradient(vx, hor, 0, vx, hor, W * 0.75);
      g.addColorStop(0, 'rgba(70,110,255,' + (0.5 * br).toFixed(3) + ')'); g.addColorStop(0.4, 'rgba(28,68,242,' + (0.18 * br).toFixed(3) + ')'); g.addColorStop(1, 'rgba(28,68,242,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      g = ctx.createRadialGradient(vx, hor, 0, vx, hor, W * 0.28);
      g.addColorStop(0, 'rgba(228,16,30,' + (0.22 * br).toFixed(3) + ')'); g.addColorStop(1, 'rgba(228,16,30,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#050b26'; ctx.fillRect(0, hor, W, H - hor);
      const hw0 = W * 0.012, hw1 = W * (W >= 900 ? 0.5 : 0.78);
      const hwAt = p => hw0 + (hw1 - hw0) * p, yAt = p => hor + (H - hor) * p;
      g = ctx.createLinearGradient(0, hor, 0, H); g.addColorStop(0, '#0b1544'); g.addColorStop(1, '#1a2a6e');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(vx - hw0, hor); ctx.lineTo(vx + hw0, hor); ctx.lineTo(vx + hw1, H); ctx.lineTo(vx - hw1, H); ctx.closePath(); ctx.fill();
      const fl = Math.floor(off), fr = off - fl;
      for (let j = -1; j < N; j++) {
        let u0 = (j + fr) / N, u1 = (j + 1 + fr) / N;
        if (u1 <= 0) continue;
        u0 = Math.max(u0, 0); u1 = Math.min(u1, 1);
        const p0 = u0 * u0, p1 = u1 * u1; if (p1 <= p0 + 1e-5) continue;
        const par = (((j - fl) % 2) + 2) % 2;
        const y0 = yAt(p0), y1 = yAt(p1), w0 = hwAt(p0), w1 = hwAt(p1), rw0 = w0 * 0.09, rw1 = w1 * 0.09;
        ctx.fillStyle = par ? '#E4101E' : '#ffffff';
        quad(vx - w0 - rw0, y0, vx - w0, y0, vx - w1, y1, vx - w1 - rw1, y1);
        quad(vx + w0, y0, vx + w0 + rw0, y0, vx + w1 + rw1, y1, vx + w1, y1);
        if (!par) {
          const c0 = w0 * 0.03, c1 = w1 * 0.03;
          ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.6 * p1).toFixed(2) + ')';
          quad(vx - c0, y0, vx + c0, y0, vx + c1, y1, vx - c1, y1);
        }
      }
      const f3 = off % 3;
      for (let k = 0; k < N / 3; k++) {
        const u = (3 * k + f3) / N; if (u <= 0.02 || u >= 1) continue;
        const p = u * u, y = yAt(p), w = hwAt(p) * 1.5, h = H * 0.28 * p + 4;
        for (const s of [-1, 1]) {
          const x = vx + s * w;
          ctx.strokeStyle = 'rgba(120,140,220,' + (0.3 + 0.7 * p).toFixed(2) + ')'; ctx.lineWidth = 1 + 3 * p;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
          const col = s < 0 ? '60,100,255' : '255,61,74', rr = 10 + 90 * p;
          const gg = ctx.createRadialGradient(x, y - h, 0, x, y - h, rr);
          gg.addColorStop(0, 'rgba(' + col + ',.75)'); gg.addColorStop(1, 'rgba(' + col + ',0)');
          ctx.fillStyle = gg; ctx.fillRect(x - rr, y - h - rr, rr * 2, rr * 2);
        }
      }
      const R = Math.max(W, H) * 0.9, len = 0.02 + spd * 0.045; ctx.lineCap = 'round';
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i]; p.r += p.s * dt * (0.15 + spd * 0.9);
        if (p.r >= 1) { parts[i] = mk(false); continue; }
        const r1 = p.r, r0 = Math.max(0, r1 - len), c = Math.cos(p.a), s = Math.sin(p.a), d1 = r1 * r1 * R, d0 = r0 * r0 * R;
        ctx.strokeStyle = 'rgba(' + p.c + ',' + (0.15 + 0.6 * r1).toFixed(2) + ')'; ctx.lineWidth = p.w * (0.4 + r1 * 1.6);
        ctx.beginPath(); ctx.moveTo(vx + c * d0, hor + s * d0 * 0.9); ctx.lineTo(vx + c * d1, hor + s * d1 * 0.9); ctx.stroke();
      }
    }
    function tachStep(dt, ts) {
      const s = ts / 1000, base = 0.25 + 0.13 * Math.sin(s * 1.3), ph = s % 6;
      let v = base; if (ph < 1.4) v = base + (0.75 - base) * Math.sin(Math.PI * ph / 1.4);
      v = v + (1 - v) * hp; nv += (v - nv) * Math.min(1, dt * 6);
      if (needle) needle.setAttribute('transform', 'rotate(' + (-135 + 270 * nv).toFixed(2) + ' 200 200)');
      tx += (nx - tx) * 0.08; ty += (ny - ty) * 0.08;
      if (logo) logo.style.transform = 'perspective(900px) rotateX(' + (-ty * 10).toFixed(2) + 'deg) rotateY(' + (tx * 10).toFixed(2) + 'deg) scale(' + (1 + hp * 0.35).toFixed(3) + ')';
      if (mtn) mtn.style.transform = 'translateX(' + (tx * 12).toFixed(1) + 'px)';
      velT += dt; if (velT > 0.1 && velEl) { velT = 0; velEl.textContent = String(Math.round(spd * 170)).padStart(3, '0'); }
    }
    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
      tgt = 0.35 * (1 + 3 * hp); draw(dt); tachStep(dt, ts);
      requestAnimationFrame(loop);
    }
    const should = () => vis && !document.hidden && !reduced;
    function sync() { if (should() && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); } else if (!should()) running = false; }
    size();
    let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 120); }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; sync(); }).observe(run);
    document.addEventListener('visibilitychange', sync);
    if (reduced) { if (needle) needle.setAttribute('transform', 'rotate(' + (-135 + 270 * 0.28) + ' 200 200)'); } else sync();
    if (!reduced) {
      window.addEventListener('pointermove', e => { nx = (e.clientX / window.innerWidth - 0.5) * 2; ny = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function' && window.matchMedia('(pointer:coarse)').matches) {
        window.addEventListener('deviceorientation', e => { if (e.gamma == null) return; nx = clamp(e.gamma / 30, -1, 1); ny = clamp(((e.beta || 45) - 45) / 30, -1, 1); }, { passive: true });
      }
    }
    /* Telemetría rotatoria con efecto máquina de escribir */
    const msgs = ['CLASE: 2 H · 100 % PRÁCTICA', 'AUTO: CON SEGURO Y GASOLINA', 'DÍAS Y HORAS: LOS ELIGES TÚ', 'SERVICIO: A TU DOMICILIO'];
    if (telEl && !reduced) {
      let mi = 0;
      const typeNext = () => {
        mi = (mi + 1) % msgs.length; const m = msgs[mi]; let i = 0;
        const iv = setInterval(() => { telEl.textContent = m.slice(0, ++i); if (i >= m.length) clearInterval(iv); }, 32);
      };
      whenReady(() => setInterval(typeNext, 3000));
    }
  });

  /* ======================= Banda cinética ======================= */
  safe('band', () => {
    const band = $('#band'); if (!band) return;
    $$('.band__half:nth-child(2)', band).forEach(h => h.setAttribute('aria-hidden', 'true'));
    if (reduced) return;
    let sk = 0, skT = 0, going = false;
    const tracks = $$('.band__track', band);
    function decay() {
      sk += (skT - sk) * 0.14; skT *= 0.9;
      band.style.setProperty('--sk', sk.toFixed(2) + 'deg');
      const rate = 1 + Math.min(6, Math.abs(sk) * 0.9);
      tracks.forEach(t => { const a = t.getAnimations && t.getAnimations()[0]; if (a) a.playbackRate = rate; });
      if (Math.abs(sk) > 0.02 || Math.abs(skT) > 0.02) requestAnimationFrame(decay); else { going = false; band.style.setProperty('--sk', '0deg'); }
    }
    addMod((y, dy) => { skT = clamp(-dy * 0.35, -10, 10); if (!going) { going = true; requestAnimationFrame(decay); } });
  });

  /* ======================= Promesa: texto que se enciende ======================= */
  safe('promesa', () => {
    const sc = $('#scrub'), yr = $('#promYear'), sec = $('#promesa');
    let words = [];
    if (sc && !reduced) {
      const split = (node, cls) => {
        Array.from(node.childNodes).forEach(n => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(tok => {
              if (!tok) return;
              if (/^\s+$/.test(tok)) frag.append(tok);
              else { const s = document.createElement('span'); s.className = 'w' + (cls ? ' w--' + cls : ''); s.textContent = tok; frag.append(s); }
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) split(n, n.tagName === 'MARK' ? n.dataset.c : cls);
        });
      };
      split(sc, '');
      words = $$('.w', sc);
    }
    addMod(() => {
      const vh = window.innerHeight;
      if (words.length) {
        const r = sc.getBoundingClientRect();
        const p = clamp((vh * 0.85 - r.top) / (vh * 0.4 + r.height), 0, 1), n = words.length, pos = p * (n + 3);
        words.forEach((w, i) => { w.style.opacity = (0.18 + 0.82 * clamp(pos - i, 0, 1)).toFixed(2); });
      }
      if (yr && sec) { const r = sec.getBoundingClientRect(); yr.style.setProperty('--yx', ((r.top + r.height / 2 - vh / 2) * -0.3).toFixed(1)); }
    });
  });

  /* ======================= Bento «Todo incluido» ======================= */
  safe('bento', () => {
    const tiles = $$('.tile');
    if (fine && !reduced) tiles.forEach(t => {
      t.addEventListener('pointermove', e => {
        const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg'); t.style.setProperty('--rx', ((0.5 - y) * 12).toFixed(2) + 'deg');
        t.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); t.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      t.addEventListener('pointerleave', () => { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
    });
    const a = $('.tile--a'), img = a && $('.tile__bg img', a);
    if (a && img && !reduced) addMod(() => {
      const r = a.getBoundingClientRect(), vh = window.innerHeight;
      img.style.setProperty('--py', clamp(((r.top + r.height / 2 - vh / 2) / vh) * -8, -8, 8).toFixed(2));
    });
    const cells = $$('.cal i');
    if (cells.length && !reduced) setInterval(() => { cells.forEach(c => c.classList.remove('on')); cells[(Math.random() * cells.length) | 0].classList.add('on'); }, 1400);
    else if (cells[9]) cells[9].classList.add('on');
  });

  /* ======================= Cursos: zonas, odómetro, palanca ======================= */
  safe('cursos', () => {
    const tabs = $$('.ztab'), ind = $('#zoneInd'), zl = $('.zonelist'), zt = $('#zoneTxt'), zp = $('#zonepanel'), bar = $('.zonebar');
    const odos = $$('.odo'), radios = $$('input[name=curso]'), cta = $('#sumCta');
    const sum = { z: $('#sumZ'), c: $('#sumC'), d: $('#sumD'), h: $('#sumH'), p: $('#sumP') };
    const knob = $('#knob'), knobNum = $('#knobNum');
    const POS = [[24, 24], [24, 96], [96, 24], [96, 96]];
    let zone = 0, course = 0;

    function odoSet(el, n, anim) {
      const s = fmt(n);
      if (!el._rails || el._len !== s.length) {
        el.textContent = ''; el._rails = []; el._len = s.length;
        const sr = document.createElement('span'); sr.className = 'sr'; el.appendChild(sr); el._sr = sr;
        let k = 0;
        for (const ch of s) {
          if (ch === ',') { const c = document.createElement('span'); c.className = 'odo__c'; c.setAttribute('aria-hidden', 'true'); c.textContent = ','; el.appendChild(c); continue; }
          const d = document.createElement('span'); d.className = 'odo__d'; d.setAttribute('aria-hidden', 'true');
          const r = document.createElement('span'); r.className = 'odo__r'; r.style.setProperty('--k', k++);
          r.innerHTML = '0123456789'.split('').map(x => '<i>' + x + '</i>').join('');
          d.appendChild(r); el.appendChild(d); el._rails.push(r);
        }
      }
      el._sr.textContent = '$' + s + ' MXN';
      if (!anim) el._rails.forEach(r => { r.style.transition = 'none'; });
      let k = 0; for (const ch of s) { if (ch === ',') continue; el._rails[k++].style.transform = 'translateY(' + (-Number(ch) * 10) + '%)'; }
      if (!anim) { void el.offsetWidth; el._rails.forEach(r => { r.style.transition = ''; }); }
    }
    function updSummary() {
      const c = CURSOS[course], z = ZONAS[zone], pr = z.p[course];
      sum.z.textContent = z.n; sum.c.textContent = c.n; sum.d.textContent = c.d + ' días'; sum.h.textContent = c.h + ' horas'; sum.p.textContent = '$' + fmt(pr);
      if (cta) {
        cta.dataset.wa = 'Hola Drive Professional, quiero reservar el curso ' + c.n + ' (' + c.d + ' días, ' + c.h + ' horas) en la ' + z.n + ' por $' + fmt(pr) + ' MXN. Mi municipio es: ';
        if (WHATSAPP_NUMBER) wireWA(cta);
      }
    }
    function moveInd() {
      const t = tabs[zone]; if (!t || !ind) return;
      ind.style.width = t.offsetWidth + 'px'; ind.style.transform = 'translateX(' + t.offsetLeft + 'px)';
    }
    function setZone(i) {
      zone = clamp(i, 0, 2);
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === zone)); t.tabIndex = k === zone ? 0 : -1; });
      if (zp) zp.setAttribute('aria-labelledby', 'tabz' + zone);
      moveInd();
      if (bar && bar.scrollWidth > bar.clientWidth + 4) bar.scrollTo({ left: Math.max(0, tabs[zone].offsetLeft - 12), behavior: reduced ? 'auto' : 'smooth' });
      if (zl) { zl.classList.add('swap'); setTimeout(() => { zt.textContent = ZONAS[zone].txt; zl.classList.remove('swap'); }, reduced ? 0 : 180); }
      odos.forEach((o, k) => odoSet(o, ZONAS[zone].p[k], true));
      updSummary();
    }
    function moveKnob(i) {
      if (!knob) return;
      knob.style.transform = 'translate(' + POS[i][0] + 'px,' + POS[i][1] + 'px)';
      if (knobNum) knobNum.textContent = i + 1;
    }
    function setCourse(i) { course = i; updSummary(); moveKnob(i); }
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => setZone(k));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault(); const n = clamp(k + (e.key === 'ArrowRight' ? 1 : -1), 0, 2); setZone(n); tabs[n].focus();
        }
      });
    });
    radios.forEach((r, k) => r.addEventListener('change', () => { if (r.checked) setCourse(k); }));
    odos.forEach((o, k) => odoSet(o, ZONAS[0].p[k], false));
    moveInd(); updSummary(); moveKnob(0);
    window.addEventListener('resize', moveInd, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInd);
    window.addEventListener('load', moveInd);
    // recorrido 1→4→1 al entrar
    const head = $('.sec-head--split');
    if (head && knob && !reduced) onIn(head, () => {
      const seq = [0, 1, 2, 3, 2, 1, 0]; let i = 0;
      const step = () => { if (i < seq.length) { moveKnob(seq[i++]); setTimeout(step, 380); } else moveKnob(course); };
      setTimeout(step, 500);
    });
    App.setZone = setZone;
  });

  /* ======================= Ruta: camino con auto ======================= */
  safe('ruta', () => {
    const route = $('#route'), svg = $('#routeSvg'); if (!route || !svg || !svg.createSVGPoint) return;
    const steps = $$('.step', route), stepsEl = $('.steps', route);
    const edge = $('#rtEdge'), road = $('#rtRoad'), dash = $('#rtDash'), lit = $('#rtLit'), car = $('#rtCar');
    let L = 0, nodeLen = [], built = false;
    function build() {
      const W = route.offsetWidth, H = route.offsetHeight; if (!W || !H) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      const pts = steps.map(s => {
        const n = $('.step__node', s);
        return { x: stepsEl.offsetLeft + s.offsetLeft + n.offsetLeft, y: stepsEl.offsetTop + s.offsetTop + n.offsetTop };
      });
      const desk = window.innerWidth >= 900, amp = desk ? Math.min(W * 0.1, 110) : 9;
      let d = 'M' + pts[0].x + ' ' + Math.max(0, pts[0].y - 80) + 'L' + pts[0].x + ' ' + pts[0].y;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], dy = b.y - a.y;
        d += 'C' + (a.x + amp) + ' ' + (a.y + dy * 0.35) + ' ' + (b.x - amp) + ' ' + (a.y + dy * 0.65) + ' ' + b.x + ' ' + b.y;
      }
      const last = pts[pts.length - 1]; d += 'L' + last.x + ' ' + Math.min(H, last.y + 90);
      [edge, road, dash, lit].forEach(p => p.setAttribute('d', d));
      let defs = svg.querySelector('defs');
      if (!defs) {
        defs = document.createElementNS(NS, 'defs');
        defs.innerHTML = '<linearGradient id="rtGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5C82FF"/><stop offset="1" stop-color="#FF3D4A"/></linearGradient>';
        svg.insertBefore(defs, svg.firstChild);
      }
      defs.querySelector('#rtGrad').setAttribute('y2', H); lit.style.stroke = 'url(#rtGrad)';
      L = lit.getTotalLength(); lit.style.strokeDasharray = L;
      nodeLen = pts.map(p => { let lo = 0, hi = L; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (lit.getPointAtLength(m).y < p.y) lo = m; else hi = m; } return hi; });
      built = true; route.classList.add('built'); update();
    }
    function update() {
      if (!built) return;
      const r = route.getBoundingClientRect();
      const rp = reduced ? 1 : clamp((window.innerHeight * 0.6 - r.top) / (r.height * 0.95), 0, 1), s = L * rp;
      lit.style.strokeDashoffset = (L - s).toFixed(1);
      const p = lit.getPointAtLength(s), q = lit.getPointAtLength(Math.min(L, s + 1)), q2 = lit.getPointAtLength(Math.max(0, s - 1));
      const ang = Math.atan2(q.y - q2.y, q.x - q2.x) * 180 / Math.PI + 90;
      car.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
      steps.forEach((st, i) => st.classList.toggle('on', s >= nodeLen[i] - 10));
    }
    addMod(update);
    build();
    let rt; const rb = () => { clearTimeout(rt); rt = setTimeout(build, 120); };
    window.addEventListener('resize', rb, { passive: true }); window.addEventListener('load', build);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    if ('ResizeObserver' in window) new ResizeObserver(rb).observe(route);
  });

  /* ======================= Cobertura: radar ======================= */
  safe('cobertura', () => {
    const rings = $$('.rring'), dets = $$('.zdet'), riZ = $('#riZ'), riP = $('#riP'), riBtn = $('#riBtn');
    let rz = 0;
    function setR(i, fromDet) {
      rz = i;
      rings.forEach(r => { const on = +r.dataset.z === i; r.classList.toggle('is-on', on); r.setAttribute('aria-pressed', String(on)); });
      dets.forEach(d => { const on = +d.dataset.z === i; d.classList.toggle('is-on', on); if (on && !fromDet) d.open = true; });
      riZ.textContent = ZONAS[i].n; riP.textContent = '$' + fmt(ZONAS[i].p[0]) + ' MXN';
    }
    rings.forEach(r => r.addEventListener('click', () => setR(+r.dataset.z)));
    dets.forEach(d => d.addEventListener('toggle', () => { if (d.open) setR(+d.dataset.z, true); }));
    if (riBtn) riBtn.addEventListener('click', () => {
      if (App.setZone) App.setZone(rz);
      const c = $('#cursos'); if (c) c.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
    setR(0, true);
  });

  /* ======================= Flota: la foto se abre + carril ======================= */
  safe('flota', () => {
    const fr = $('#flotaRun');
    if (fr) addMod(() => {
      const r = fr.getBoundingClientRect(), max = r.height - window.innerHeight;
      const raw = (max > 1 && !reduced) ? clamp(-r.top / max, 0, 1) : 1;
      fr.style.setProperty('--fp', clamp(raw / 0.75, 0, 1).toFixed(4));
    });
    const fl = $('#fleet'); if (!fl) return;
    const units = $$('.unit', fl), cnt = $('#fleetCnt'), bar = $('#fleetBar'), bg = $('#fleetBg'), wrap = $('.fleetwrap');
    function upd() {
      const max = fl.scrollWidth - fl.clientWidth, p = max > 0 ? fl.scrollLeft / max : 0;
      if (bar) bar.style.transform = 'scaleX(' + Math.max(0.08, p).toFixed(3) + ')';
      const w = (units[0] ? units[0].offsetWidth : 1) + 20, idx = clamp(Math.round(fl.scrollLeft / w) + 1, 1, 4);
      if (cnt) cnt.textContent = '0' + idx + ' / 04';
    }
    fl.addEventListener('scroll', upd, { passive: true }); upd();
    if (fine && !reduced) units.forEach(u => {
      const inn = $('.unit__in', u); if (!inn) return;
      u.addEventListener('pointermove', e => {
        const r = u.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        inn.style.setProperty('--ry', ((x - 0.5) * 14).toFixed(2) + 'deg'); inn.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
      });
      u.addEventListener('pointerleave', () => { inn.style.setProperty('--rx', '0deg'); inn.style.setProperty('--ry', '0deg'); });
    });
    let down = false, sx = 0, sl = 0, moved = false;
    fl.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = fl.scrollLeft; });
    window.addEventListener('pointermove', e => {
      if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; fl.classList.add('dragging'); } fl.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; fl.classList.remove('dragging'); });
    fl.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    if (bg && wrap && !reduced) addMod(() => { const r = wrap.getBoundingClientRect(); bg.style.setProperty('--bx', ((r.top - window.innerHeight) * 0.25).toFixed(1)); });
  });

  /* ======================= Video «Míralo en acción» ======================= */
  safe('video', () => {
    const figs = $$('[data-vid]'), sec = $('#video'), box = $('.phones'); let alive = figs.length;
    function kill(fig) {
      if (fig.hidden) return; fig.hidden = true; alive--;
      if (alive <= 0 && sec) { sec.hidden = true; $$('a[href="#video"]').forEach(a => { a.hidden = true; }); }
    }
    figs.forEach(fig => {
      const v = $('video', fig), snd = $('.phone__snd', fig); if (!v) return;
      v.addEventListener('error', () => kill(fig));
      if (v.error) kill(fig);
      setTimeout(() => { if (v.networkState === 3 && !v.videoWidth) kill(fig); }, 3500);
      v.addEventListener('loadedmetadata', () => {
        if (v.videoWidth && v.videoHeight) { fig.style.setProperty('--ar', v.videoWidth + '/' + v.videoHeight); if (v.videoWidth > v.videoHeight) fig.classList.add('land'); }
      });
      v.addEventListener('playing', () => fig.classList.add('playing'));
      v.addEventListener('pause', () => fig.classList.remove('playing'));
      if (snd) snd.addEventListener('click', e => {
        e.preventDefault(); v.muted = !v.muted; snd.setAttribute('aria-pressed', String(!v.muted));
        snd.setAttribute('aria-label', v.muted ? 'Activar sonido' : 'Silenciar');
        if (!v.muted && v.paused) v.play().catch(() => {});
      });
      if (reduced) { v.controls = true; v.preload = 'metadata'; if (snd) snd.hidden = true; fig.classList.add('playing'); }
      else if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.6 }).observe(fig);
      }
    });
    if (box && !reduced) addMod(() => { const r = box.getBoundingClientRect(); box.style.setProperty('--py', clamp((r.top + r.height / 2 - window.innerHeight / 2) * 0.08, -40, 40).toFixed(1)); });
  });

  /* ======================= Perfiles ======================= */
  safe('perfiles', () => {
    const wrap = $('#panels'), panels = $$('.panel'); if (!wrap) return;
    let cur = 0, stopped = false, hover = false, vis = true;
    function act(i) {
      cur = i;
      panels.forEach((p, k) => {
        p.classList.toggle('is-active', k === i);
        const b = $('.panel__title button', p), bw = $('.panel__bw', p);
        if (b) b.setAttribute('aria-expanded', String(k === i));
        if (bw) bw.inert = k !== i;
      });
    }
    panels.forEach((p, k) => { const b = $('.panel__title button', p); if (b) b.addEventListener('click', () => { stopped = true; act(k); }); });
    act(0);
    wrap.addEventListener('mouseenter', () => { hover = true; }); wrap.addEventListener('mouseleave', () => { hover = false; });
    wrap.addEventListener('focusin', () => { hover = true; }); wrap.addEventListener('focusout', () => { hover = false; });
    wrap.addEventListener('pointerdown', () => { stopped = true; });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(wrap);
    if (!reduced) setInterval(() => { if (!stopped && !hover && vis && !document.hidden) act((cur + 1) % panels.length); }, 5000);
  });

  /* ======================= Opiniones: mazo 3D ======================= */
  safe('deck', () => {
    const deck = $('#deck'); if (!deck) return;
    const cards = $$('.rv', deck), n = cards.length, bar = $('#deckBar'), mq = window.matchMedia('(min-width:900px)');
    let cur = 0, auto = false, vis = false, busy = false;
    function layout() {
      if (!mq.matches) { cards.forEach(c => { c.classList.remove('hid', 'out'); c.style.removeProperty('--o'); }); return; }
      cards.forEach((c, i) => { const o = (i - cur + n) % n; c.style.setProperty('--o', o); c.classList.toggle('hid', o > 2); });
    }
    function arm() {
      if (!bar) return;
      bar.classList.remove('run'); void bar.offsetWidth;
      if (auto) bar.classList.add('run');
    }
    function next() {
      if (!mq.matches) { deck.scrollBy({ left: cards[0].offsetWidth + 14, behavior: reduced ? 'auto' : 'smooth' }); return; }
      if (busy) return; busy = true;
      const top = cards[cur]; top.classList.add('out');
      setTimeout(() => { top.classList.remove('out'); cur = (cur + 1) % n; layout(); busy = false; }, reduced ? 0 : 520);
      arm();
    }
    function prev() {
      if (!mq.matches) { deck.scrollBy({ left: -(cards[0].offsetWidth + 14), behavior: reduced ? 'auto' : 'smooth' }); return; }
      cur = (cur - 1 + n) % n; layout(); arm();
    }
    const setAuto = () => { auto = vis && mq.matches && !reduced && !document.hidden; arm(); };
    if (bar) bar.addEventListener('animationend', () => { if (auto) next(); });
    $('#deckNext').addEventListener('click', next); $('#deckPrev').addEventListener('click', prev);
    ['mouseenter', 'focusin'].forEach(ev => deck.addEventListener(ev, () => bar && bar.classList.add('paused')));
    ['mouseleave', 'focusout'].forEach(ev => deck.addEventListener(ev, () => bar && bar.classList.remove('paused')));
    let px = null;
    deck.addEventListener('pointerdown', e => { px = e.clientX; });
    window.addEventListener('pointerup', e => { if (px == null) return; const dx = e.clientX - px; px = null; if (mq.matches && Math.abs(dx) > 50) { dx < 0 ? next() : prev(); } });
    mq.addEventListener('change', () => { layout(); setAuto(); });
    document.addEventListener('visibilitychange', setAuto);
    layout();
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; setAuto(); }).observe(deck);
  });

  /* ======================= FAQ con transición de altura ======================= */
  safe('faq', () => {
    $$('.qa').forEach(d => {
      const s = $('summary', d), a = $('.qa__a', d); if (!s || !a) return;
      s.addEventListener('click', e => {
        if (reduced || !a.animate) return;
        e.preventDefault();
        if (d._anim) { d._anim.cancel(); d._anim = null; }
        if (!d.open) {
          d.open = true; const h = a.scrollHeight;
          d._anim = a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
          d._anim.onfinish = () => { d._anim = null; };
        } else {
          const h = a.offsetHeight;
          d._anim = a.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: 'ease' });
          d._anim.onfinish = () => { d.open = false; d._anim = null; };
        }
      });
    });
  });

  /* ======================= Contacto: formulario → WhatsApp ======================= */
  safe('form', () => {
    const head = $('#ctHead'); if (head) onIn(head, () => { const c = $('#contacto'); if (c && !reduced) c.classList.add('go'); });
    const form = $('#waForm'); if (!form) return;
    const val = (id, errId, msg) => {
      const el = $(id), er = $(errId), ok = el.value.trim().length >= 2;
      er.textContent = ok ? '' : msg; el.closest('.field').classList.toggle('bad', !ok); el.setAttribute('aria-invalid', String(!ok)); return ok;
    };
    $('#f-nombre').addEventListener('blur', () => val('#f-nombre', '#e-nombre', 'Escribe tu nombre para saludarte.'));
    $('#f-mun').addEventListener('blur', () => val('#f-mun', '#e-mun', 'Dinos tu municipio y colonia para cotizarte.'));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const a = val('#f-nombre', '#e-nombre', 'Escribe tu nombre para saludarte.'), b = val('#f-mun', '#e-mun', 'Dinos tu municipio y colonia para cotizarte.');
      if (!a) { $('#f-nombre').focus(); return; } if (!b) { $('#f-mun').focus(); return; }
      if (!WHATSAPP_NUMBER) return;
      const trans = (form.querySelector('input[name=trans]:checked') || {}).value || 'No sé', msg = $('#f-msg').value.trim();
      const text = 'Hola Drive Professional, soy ' + $('#f-nombre').value.trim() + '.\nVivo en: ' + $('#f-mun').value.trim() + '.\nCurso de interés: ' + $('#f-curso').value + '.\nTransmisión: ' + trans + '.\nEl curso es: ' + $('#f-para').value + '.' + (msg ? '\nMensaje: ' + msg : '') + '\nQuiero agendar mi clase.';
      const w = window.open(waUrl(text), '_blank', 'noopener');
      if (!w) window.location.href = waUrl(text);
    });
  });

  /* ======================= Pie: wordmark que se llena ======================= */
  safe('footer', () => {
    const wm = $('#wm'); if (!wm || reduced) return;
    addMod(() => { const r = wm.getBoundingClientRect(), vh = window.innerHeight; wm.style.setProperty('--wp', clamp((vh * 0.98 - r.top) / (r.height + vh * 0.3), 0, 1).toFixed(3)); });
  });

  /* ======================= Globo del botón de WhatsApp ======================= */
  safe('watip', () => {
    const tip = $('#waTip'); if (!tip || !WHATSAPP_NUMBER) return;
    let shown = false;
    const show = () => { if (shown) return; shown = true; tip.classList.add('show'); setTimeout(() => tip.classList.remove('show'), 6000); };
    whenReady(() => setTimeout(show, 4000));
    addMod(y => { if (isReady && y > 0.25 * (document.documentElement.scrollHeight - window.innerHeight)) show(); });
  });

  /* ---------------- Arranque y respaldos ---------------- */
  frame();
  window.addEventListener('load', () => { frame(); setTimeout(frame, 400); });
  setTimeout(() => { frame(); geoCheck(); }, 2000);
  setTimeout(() => { geoCheck(); }, 4000);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(req);
})();
