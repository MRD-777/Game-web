/* ================= محرك الألعاب الصغير =================
   كل لعبة تُسجّل نفسها عبر:
     defineGame('id', { size:[w,h], init(g){ ... return {update,draw,...} } })
   الكائن g يوفّر: الرسم، الإدخال، النقاط، النهاية، الأصوات.
======================================================== */
(function () {
  const REG = {};
  window.defineGame = (id, def) => { REG[id] = def; };
  window.getGameDef = (id) => REG[id];
  window.GAME_REGISTRY = REG;

  /* ---------- صوت بسيط ---------- */
  let AC = null;
  function actx() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = false; } }
    return AC;
  }
  function beep(freq, dur, type, vol) {
    const c = actx(); if (!c) return;
    if (c.state === 'suspended') c.resume();
    const o = c.createOscillator(), gn = c.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    gn.gain.value = (vol == null ? 0.06 : vol);
    gn.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + (dur || .1));
    o.connect(gn); gn.connect(c.destination);
    o.start(); o.stop(c.currentTime + (dur || .1) + .02);
  }
  const SFX = {
    pick:  () => beep(880, .08, 'square'),
    good:  () => { beep(660, .08, 'sine'); setTimeout(() => beep(990, .1, 'sine'), 70); },
    bad:   () => beep(150, .22, 'sawtooth', .05),
    click: () => beep(420, .05, 'square', .04),
    jump:  () => beep(520, .09, 'triangle'),
    boom:  () => beep(90, .3, 'sawtooth', .07),
    win:   () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .13, 'sine'), i * 95)); },
    lose:  () => { [400, 320, 240, 160].forEach((f, i) => setTimeout(() => beep(f, .16, 'sawtooth', .05), i * 110)); },
  };

  /* ---------- المضيف ---------- */
  class Host {
    constructor(canvas, id, def, ui) {
      this.canvas = canvas; this.id = id; this.def = def; this.ui = ui;
      this.W = (def.size && def.size[0]) || 640;
      this.H = (def.size && def.size[1]) || 480;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = this.W * dpr; canvas.height = this.H * dpr;
      canvas.style.aspectRatio = this.W + '/' + this.H;
      this.ctx = canvas.getContext('2d');
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.keys = Object.create(null);
      this.pointer = { x: 0, y: 0, down: false };
      this.running = false; this.ended = false; this.paused = false;
      this.bindInput();
      this.buildAPI();
    }

    /* --- الإدخال --- */
    bindInput() {
      const BLOCK = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Space'];
      /* تجاهل الكتابة داخل حقول الإدخال (البحث في الهيدر مثلًا) */
      const typing = (t) => !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
      this._kd = (e) => {
        if (typing(e.target)) return;
        const k = e.key;
        if (BLOCK.includes(k)) e.preventDefault();
        if (!this.keys[k]) { this.keys[k] = true; this.emit('keydown', k, e); }
      };
      this._ku = (e) => {
        if (typing(e.target)) return;
        this.keys[e.key] = false; this.emit('keyup', e.key, e);
      };
      window.addEventListener('keydown', this._kd);
      window.addEventListener('keyup', this._ku);

      const pos = (e) => {
        const r = this.canvas.getBoundingClientRect();
        const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
        return { x: (t.clientX - r.left) / r.width * this.W, y: (t.clientY - r.top) / r.height * this.H };
      };
      const dn = (e) => {
        e.preventDefault(); const p = pos(e);
        this.pointer.x = p.x; this.pointer.y = p.y; this.pointer.down = true;
        if (actx() && actx().state === 'suspended') actx().resume();
        this.emit('pointerdown', p.x, p.y);
      };
      const mv = (e) => {
        const p = pos(e); this.pointer.x = p.x; this.pointer.y = p.y;
        this.emit('pointermove', p.x, p.y);
      };
      const up = (e) => {
        const p = pos(e); this.pointer.down = false;
        this.emit('pointerup', p.x, p.y);
      };
      this._dn = dn; this._mv = mv; this._up = up;
      const c = this.canvas;
      c.addEventListener('mousedown', dn); c.addEventListener('mousemove', mv);
      window.addEventListener('mouseup', up);
      c.addEventListener('touchstart', dn, { passive: false });
      c.addEventListener('touchmove', (e) => { e.preventDefault(); mv(e); }, { passive: false });
      c.addEventListener('touchend', up);
    }
    emit(name, a, b) {
      const s = this.state;
      if (s && typeof s[name] === 'function') { try { s[name](a, b); } catch (e) { console.error(e); } }
    }
    /* ضغط مفتاح افتراضي من أزرار اللمس */
    virtualKey(k, down) {
      if (down) { if (!this.keys[k]) { this.keys[k] = true; this.emit('keydown', k); } }
      else { this.keys[k] = false; this.emit('keyup', k); }
    }

    /* --- واجهة اللعبة --- */
    buildAPI() {
      const self = this, ctx = this.ctx;
      this.g = {
        ctx, W: this.W, H: this.H, keys: this.keys, pointer: this.pointer, sfx: SFX,
        key: (k) => !!self.keys[k],
        /* اتجاهات موحّدة: أسهم + WASD */
        left:  () => self.keys['ArrowLeft']  || self.keys['a'] || self.keys['A'],
        right: () => self.keys['ArrowRight'] || self.keys['d'] || self.keys['D'],
        up:    () => self.keys['ArrowUp']    || self.keys['w'] || self.keys['W'],
        down:  () => self.keys['ArrowDown']  || self.keys['s'] || self.keys['S'],
        /* رسم */
        clear: (c) => { ctx.fillStyle = c || '#11131f'; ctx.fillRect(0, 0, self.W, self.H); },
        rect: (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); },
        srect: (x, y, w, h, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 2; ctx.strokeRect(x, y, w, h); },
        rrect: (x, y, w, h, r, c) => {
          ctx.fillStyle = c; ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
          else ctx.rect(x, y, w, h);
          ctx.fill();
        },
        circle: (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); },
        scircle: (x, y, r, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); },
        line: (x1, y1, x2, y2, c, lw) => {
          ctx.strokeStyle = c; ctx.lineWidth = lw || 2;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        },
        text: (t, x, y, o) => {
          o = o || {};
          ctx.fillStyle = o.color || '#fff';
          ctx.font = `${o.bold === false ? '' : 'bold '}${o.size || 18}px Cairo, Tahoma, Arial, sans-serif`;
          ctx.textAlign = o.align || 'center';
          ctx.textBaseline = o.base || 'middle';
          ctx.fillText(t, x, y);
        },
        poly: (pts, c, close) => {
          ctx.fillStyle = c; ctx.beginPath();
          pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
          if (close !== false) ctx.closePath();
          ctx.fill();
        },
        img: (emo, x, y, size) => {
          ctx.font = (size || 30) + 'px serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(emo, x, y);
        },
        save: () => ctx.save(), restore: () => ctx.restore(),
        translate: (x, y) => ctx.translate(x, y), rotate: (a) => ctx.rotate(a),
        alpha: (a) => { ctx.globalAlpha = a; },
        /* أدوات */
        rand: (a, b) => a + Math.random() * (b - a),
        randInt: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
        pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
        clamp: (v, a, b) => v < a ? a : v > b ? b : v,
        dist: (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1),
        hit: (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y,
        /* الحالة */
        setScore: (v) => self.ui.setScore(v),
        setLabel: (v) => self.ui.setLabel(v),
        best: () => self.getBest(),
        over: (title, sub) => self.finish(title || 'انتهت اللعبة', sub, false),
        win: (title, sub) => self.finish(title || 'أحسنت! 🎉', sub, true),
        restart: () => self.restart(),
      };
    }

    getBest() { return +(localStorage.getItem('best_' + this.id) || 0); }
    setBest(v) {
      if (v > this.getBest()) { localStorage.setItem('best_' + this.id, v); this.ui.setBest(v); return true; }
      return false;
    }

    start() {
      this.ended = false;
      this.paused = false;
      this.ui.hideOverlay();
      this.ui.setScore(0);
      this.ui.setBest(this.getBest());
      this.score = 0;
      try { this.state = this.def.init(this.g) || {}; }
      catch (e) { console.error('خطأ في تشغيل اللعبة:', e); this.ui.showOverlay('تعذّر تشغيل اللعبة', 'حدث خطأ غير متوقع'); return; }
      if (!this.running) { this.running = true; this.last = performance.now(); requestAnimationFrame(this.tick.bind(this)); }
    }
    restart() { this.start(); }

    /* --- الإيقاف المؤقت --- */
    canPause() { return this.running && !this.ended && !!this.state; }
    pause() {
      if (!this.canPause() || this.paused) return false;
      this.paused = true;
      Object.keys(this.keys).forEach(k => { this.keys[k] = false; });
      return true;
    }
    resume() {
      if (!this.paused) return false;
      this.paused = false;
      this.last = performance.now();
      return true;
    }

    finish(title, sub, won) {
      if (this.ended) return;
      this.ended = true;
      const sc = this.ui.score;
      const rec = this.setBest(sc);
      (won ? SFX.win : SFX.lose)();
      this.ui.showOverlay(title, sub, sc, rec);
    }

    tick(now) {
      if (!this.running) return;
      let dt = (now - this.last) / 1000;
      this.last = now;
      if (dt > .1) dt = .1;
      if (!this.ended && !this.paused && !document.hidden && this.state) {
        try {
          if (this.state.update) this.state.update(dt);
          if (this.state.draw) this.state.draw();
        } catch (e) { console.error(e); this.running = false; }
      }
      requestAnimationFrame(this.tick.bind(this));
    }

    destroy() {
      this.running = false;
      window.removeEventListener('keydown', this._kd);
      window.removeEventListener('keyup', this._ku);
      window.removeEventListener('mouseup', this._up);
    }
  }

  window.GameHost = Host;
})();
