/* ================= صفحة تشغيل اللعبة ================= */
(function () {
  const $ = id => document.getElementById(id);
  const id = new URLSearchParams(location.search).get('id');
  const meta = getGame(id);

  const ui = {
    score: 0,
    setScore(v) { ui.score = v; $('score').textContent = AR_NUM(Math.floor(v)); },
    setBest(v) { $('best').textContent = AR_NUM(Math.floor(v)); },
    setLabel(v) {
      const el = $('label');
      if (v == null || v === '') { el.style.display = 'none'; return; }
      el.style.display = ''; el.innerHTML = v;
    },
    hideOverlay() { $('overlay').classList.remove('on'); },
    showOverlay(title, sub, sc, rec) {
      $('ovTitle').textContent = title;
      $('ovSub').textContent = sub || '';
      const s = $('ovScore');
      if (sc == null) s.style.display = 'none';
      else {
        s.style.display = '';
        s.innerHTML = `نتيجتك: ${AR_NUM(Math.floor(sc))}` + (rec ? ' — 🏆 رقم قياسي جديد!' : '');
      }
      $('ovBtn').textContent = '↻ العب مرة أخرى';
      $('overlay').classList.add('on');
    }
  };

  if (!meta) {
    $('gName').textContent = 'لعبة غير موجودة';
    $('ovTitle').textContent = 'عذرًا، لم نجد هذه اللعبة';
    $('ovSub').textContent = 'ربما تغيّر الرابط';
    $('ovBtn').textContent = '← العودة للرئيسية';
    $('ovBtn').onclick = () => location.href = 'index.html';
    return;
  }

  /* --- معلومات اللعبة --- */
  document.title = meta.title + ' — العب مجانًا على عرب بلاي';
  $('gEmo').textContent = meta.emo;
  $('gName').textContent = meta.title;
  $('iName').textContent = meta.title;
  $('iDesc').textContent = meta.desc;

  const HOWTO = {
    dpad:  ['<b>الأسهم</b> أو <b>WASD</b> للحركة', 'على الجوال: استخدم أزرار الاتجاهات بالأسفل'],
    pad:   ['<b>الفأرة</b> أو <b>الأسهم</b> لتحريك المضرب', 'على الجوال: مرّر إصبعك على الشاشة'],
    tap:   ['<b>انقر</b> بالفأرة أو المس الشاشة', 'يمكنك أيضًا استخدام <b>مسافة</b>'],
    shoot: ['<b>الأسهم</b> للحركة', '<b>مسافة</b> لإطلاق النار', 'على الجوال: أزرار الاتجاه + زر النار'],
    two:   ['اللاعب ١: <b>A / D / W</b>', 'اللاعب ٢: <b>الأسهم</b>', 'أو المس الشاشة'],
    type:  ['استخدم <b>لوحة المفاتيح</b> للكتابة', 'على الجوال: انقر الشاشة لإظهار الكيبورد'],
  };
  $('iHow').innerHTML = (HOWTO[meta.controls] || HOWTO.tap).map(h => `<span>${h}</span>`).join('');

  /* --- ألعاب مشابهة --- */
  const rel = GAMES_DATA.filter(g => g.cat === meta.cat && g.id !== id).slice(0, 6);
  while (rel.length < 6) {
    const r = GAMES_DATA[Math.floor(Math.random() * GAMES_DATA.length)];
    if (r.id !== id && !rel.includes(r)) rel.push(r);
  }
  $('related').innerHTML = gridHTML(rel);

  /* --- سجل اللعب --- */
  try {
    let r = JSON.parse(localStorage.getItem('recent') || '[]');
    r = [id].concat(r.filter(x => x !== id)).slice(0, 8);
    localStorage.setItem('recent', JSON.stringify(r));
  } catch (e) {}

  /* --- تشغيل اللعبة --- */
  const def = getGameDef(id);
  if (!def) {
    $('ovTitle').textContent = 'اللعبة قيد التحميل…';
    $('ovSub').textContent = 'إذا استمرت المشكلة، حدّث الصفحة';
    return;
  }

  const host = new GameHost($('game-canvas'), id, def, ui);
  ui.setBest(host.getBest());

  $('ovBtn').onclick = () => host.start();
  $('btnRestart').onclick = () => host.start();

  /* أزرار اللمس */
  const isTouch = matchMedia('(hover:none)').matches || 'ontouchstart' in window;
  const c = meta.controls;
  if (isTouch && c !== 'tap' && c !== 'type') {
    $('touchPad').classList.add('on');
    if (c === 'pad') $('dpad').querySelectorAll('[data-k="ArrowUp"],[data-k="ArrowDown"]').forEach(b => b.style.visibility = 'hidden');
    const acts = c === 'shoot' ? [['مسافة', ' ']] : c === 'two' ? [['قوة', ' ']] : [['قفز', ' ']];
    $('actBtns').innerHTML = acts.map(a => `<button data-k="${a[1]}">${a[0]}</button>`).join('');
    document.querySelectorAll('#touchPad button[data-k]').forEach(b => {
      const k = b.dataset.k;
      const on = e => { e.preventDefault(); host.virtualKey(k, true); };
      const off = e => { e.preventDefault(); host.virtualKey(k, false); };
      b.addEventListener('touchstart', on, { passive: false });
      b.addEventListener('touchend', off);
      b.addEventListener('mousedown', on);
      b.addEventListener('mouseup', off);
      b.addEventListener('mouseleave', off);
    });
  }

  /* ملء الشاشة */
  $('btnFull').onclick = () => {
    const el = $('canvasBox').parentElement;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  };

  /* الصوت */
  const sfx = host.g.sfx;
  const REAL = {};
  Object.keys(sfx).forEach(k => { if (typeof sfx[k] === 'function') REAL[k] = sfx[k]; });
  let muted = localStorage.getItem('muted') === '1';
  const applyMute = () => {
    $('btnSound').textContent = muted ? '🔇' : '🔊';
    Object.keys(REAL).forEach(k => { sfx[k] = muted ? function () {} : REAL[k]; });
  };
  applyMute();
  $('btnSound').onclick = () => {
    muted = !muted;
    localStorage.setItem('muted', muted ? '1' : '0');
    applyMute();
  };

  /* بدء سريع بمسافة */
  window.addEventListener('keydown', e => {
    if (e.key === ' ' && $('overlay').classList.contains('on')) { e.preventDefault(); host.start(); }
  });
})();
