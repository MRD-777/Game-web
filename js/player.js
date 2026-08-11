/* ================= صفحة تشغيل اللعبة ================= */
(function () {
  const el = id => document.getElementById(id);
  const id = new URLSearchParams(location.search).get('id');
  const meta = getGame(id);
  let host = null;

  /* ---------- واجهة اللاعب التي يستدعيها المحرّك ---------- */
  const ui = {
    score: 0,
    setScore(v) { ui.score = v; el('score').textContent = AR_NUM(Math.floor(v)); },
    setBest(v) { el('best').textContent = AR_NUM(Math.floor(v)); },
    setLabel(v) {
      const l = el('label');
      if (v == null || v === '') { l.hidden = true; return; }
      l.hidden = false; l.innerHTML = v;
    },
    hideOverlay() { el('overlay').classList.remove('on'); },
    showOverlay(title, sub, sc, rec) {
      showOverlay({
        mode: 'end',
        icon: rec ? '🏆' : (/أحسنت|فزت|مبروك/.test(title) ? '🎉' : '🏁'),
        title, sub: sub || 'جرّب مرة أخرى وحسّن نتيجتك',
        score: sc, record: !!rec, btn: '↻ العب مرة أخرى',
      });
    },
  };

  /* ---------- طبقة التغطية ---------- */
  function showOverlay(o) {
    el('ovIcon').textContent = o.icon;
    el('ovTitle').textContent = o.title;
    el('ovSub').textContent = o.sub || '';
    const box = el('ovScore');
    if (o.score == null) box.hidden = true;
    else {
      box.hidden = false;
      el('ovS').textContent = AR_NUM(Math.floor(o.score));
      el('ovB').textContent = AR_NUM(Math.floor(host ? host.getBest() : 0));
    }
    el('ovRecord').hidden = !o.record;
    el('ovBtn').textContent = o.btn;
    el('overlay').dataset.mode = o.mode;
    el('overlay').classList.add('on');
    el('ovBtn').focus({ preventScroll: true });
  }

  /* ---------- لعبة غير موجودة ---------- */
  if (!meta) {
    el('gName').textContent = 'لعبة غير موجودة';
    el('crumbGame').textContent = 'غير موجودة';
    el('iName').textContent = 'تعذّر العثور على اللعبة';
    el('iDesc').textContent = 'ربما تغيّر الرابط أو حُذفت اللعبة. تصفّح باقي الألعاب من الصفحة الرئيسية.';
    document.querySelectorAll('.hud .icon-btn, #btnShare, #btnFav').forEach(b => b.disabled = true);
    showOverlay({ mode: 'error', icon: '🔍', title: 'عذرًا، لم نجد هذه اللعبة', sub: 'تحقّق من الرابط أو عد إلى قائمة الألعاب', btn: '← العودة للرئيسية' });
    el('ovBtn').onclick = () => location.href = 'index.html';
    el('related').innerHTML = gridHTML(GAMES_DATA.slice(0, 6));
    return;
  }

  /* ---------- بيانات اللعبة ---------- */
  const cat = CATEGORIES.find(c => c.id === meta.cat) || { id: meta.cat, name: catName(meta.cat), emo: '🎮' };
  document.title = `${meta.title} — العب مجانًا على عرب بلاي`;
  const md = document.querySelector('meta[name="description"]');
  if (md) md.content = meta.desc;

  el('gEmo').textContent = meta.emo;
  el('gName').textContent = meta.title;
  el('gCat').textContent = cat.name;
  el('crumbCat').textContent = cat.name;
  el('crumbCat').href = 'index.html?cat=' + cat.id;
  el('crumbGame').textContent = meta.title;
  el('iName').textContent = meta.title;
  el('iDesc').textContent = meta.desc;
  el('iTags').innerHTML = [cat.name].concat(meta.tags || [])
    .map(t => `<span class="tag">${esc(t)}</span>`).join('');

  /* بيانات منظّمة لمحركات البحث */
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'VideoGame',
    name: meta.title, description: meta.desc, inLanguage: 'ar',
    genre: cat.name, playMode: meta.cat === 'two' ? 'MultiPlayer' : 'SinglePlayer',
    applicationCategory: 'Game', operatingSystem: 'Web Browser',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  });
  document.head.appendChild(ld);

  /* ---------- كيف تلعب ---------- */
  const HOWTO = {
    dpad: [['⌨️', '<kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> أو <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> للحركة'],
           ['📱', 'على الجوال: أزرار الاتجاهات أسفل اللعبة']],
    pad:  [['🖱️', 'حرّك <b>الفأرة</b> أو استخدم <kbd>←</kbd> <kbd>→</kbd> لتحريك المضرب'],
           ['📱', 'على الجوال: مرّر إصبعك على الشاشة']],
    tap:  [['🖱️', '<b>انقر</b> بالفأرة أو المس الشاشة'], ['⌨️', 'يمكنك أيضًا استخدام <kbd>مسافة</kbd>']],
    shoot:[['⌨️', '<kbd>←</kbd> <kbd>→</kbd> للحركة و<kbd>مسافة</kbd> لإطلاق النار'],
           ['📱', 'على الجوال: أزرار الاتجاه + زر النار']],
    two:  [['👤', 'اللاعب الأول: <kbd>A</kbd> <kbd>D</kbd> <kbd>W</kbd>'],
           ['👥', 'اللاعب الثاني: <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd>'],
           ['📱', 'أو المس الشاشة على الجوال']],
    type: [['⌨️', 'استخدم <b>لوحة المفاتيح</b> للكتابة'], ['📱', 'على الجوال: انقر الشاشة لإظهار لوحة المفاتيح']],
  };
  el('iHow').innerHTML = (HOWTO[meta.controls] || HOWTO.tap)
    .map(([e, t]) => `<li><span class="e" aria-hidden="true">${e}</span> <span>${t}</span></li>`).join('');

  const typeGame = meta.controls === 'type';
  el('iKeys').innerHTML = [
    ['مسافة', 'بدء / إعادة'],
    !typeGame && ['P', 'إيقاف مؤقت'],
    !typeGame && ['R', 'إعادة اللعب'],
    !typeGame && ['M', 'كتم الصوت'],
    !typeGame && ['F', 'ملء الشاشة'],
    ['/', 'البحث'],
  ].filter(Boolean).map(([k, t]) => `<span><kbd>${k}</kbd> ${t}</span>`).join('');

  /* ---------- ألعاب مشابهة ---------- */
  const rel = GAMES_DATA.filter(g => g.cat === meta.cat && g.id !== id).slice(0, 6);
  const pool = GAMES_DATA.filter(g => g.id !== id && !rel.includes(g));
  while (rel.length < 6 && pool.length) rel.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  el('related').innerHTML = gridHTML(rel);

  Recent.push(id);

  /* ---------- المفضلة والمشاركة ---------- */
  const favBtn = el('btnFav');
  favBtn.dataset.fav = id;
  const paintFav = () => {
    const on = Favs.has(id);
    favBtn.setAttribute('aria-pressed', String(on));
    favBtn.textContent = on ? '♥' : '♡';
    favBtn.setAttribute('aria-label', on ? 'إزالة من المفضلة' : 'أضف إلى المفضلة');
  };
  paintFav();
  document.addEventListener('favschange', paintFav);

  el('btnShare').onclick = async () => {
    const url = location.href;
    if (navigator.share) {
      try { await navigator.share({ title: meta.title + ' — عرب بلاي', text: meta.desc, url }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); toast('تم نسخ رابط اللعبة ✓'); }
    catch (e) { prompt('انسخ رابط اللعبة:', url); }
  };

  /* ---------- تشغيل اللعبة ---------- */
  const def = getGameDef(id);
  if (!def) {
    showOverlay({ mode: 'error', icon: '⚠️', title: 'تعذّر تحميل اللعبة', sub: 'حدّث الصفحة، وإن استمرت المشكلة جرّب لعبة أخرى', btn: '↻ تحديث الصفحة' });
    el('ovBtn').onclick = () => location.reload();
    return;
  }

  host = new GameHost(el('game-canvas'), id, def, ui);
  ui.setBest(host.getBest());

  const startGame = () => { host.start(); el('btnPause').textContent = '⏸'; };

  function showStart() {
    showOverlay({ mode: 'start', icon: meta.emo, title: 'جاهز للعب؟', sub: 'اضغط زر البدء أو مفتاح المسافة', btn: '▶ ابدأ اللعب' });
  }
  showStart();

  /* الإيقاف المؤقت */
  function pause() {
    if (!host.pause()) return;
    el('btnPause').textContent = '▶';
    el('btnPause').setAttribute('aria-label', 'استئناف اللعب (P)');
    showOverlay({ mode: 'pause', icon: '⏸️', title: 'إيقاف مؤقت', sub: 'خذ نفسًا… ثم أكمل من حيث توقّفت', btn: '▶ استئناف' });
  }
  function resume() {
    if (!host.resume()) return;
    el('btnPause').textContent = '⏸';
    el('btnPause').setAttribute('aria-label', 'إيقاف مؤقت (P)');
    ui.hideOverlay();
  }
  function togglePause() { host.paused ? resume() : pause(); }

  el('ovBtn').onclick = () => {
    if (el('overlay').dataset.mode === 'pause') resume();
    else startGame();
  };
  el('btnPause').onclick = togglePause;
  el('btnRestart').onclick = startGame;
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  /* ---------- أزرار اللمس ---------- */
  const isTouch = matchMedia('(hover:none)').matches || 'ontouchstart' in window;
  const c = meta.controls;
  if (isTouch && c !== 'tap' && c !== 'type') {
    el('touchPad').classList.add('on');
    if (c === 'pad') el('dpad').querySelectorAll('[data-k="ArrowUp"],[data-k="ArrowDown"]').forEach(b => b.style.visibility = 'hidden');
    const acts = c === 'shoot' ? [['نار', ' ']] : c === 'two' ? [['قوة', ' ']] : [['قفز', ' ']];
    el('actBtns').innerHTML = acts.map(a => `<button type="button" data-k="${a[1]}" aria-label="${a[0]}">${a[0]}</button>`).join('');
    document.querySelectorAll('#touchPad button[data-k]').forEach(b => {
      const k = b.dataset.k;
      const on = e => { e.preventDefault(); host.virtualKey(k, true); };
      const off = e => { e.preventDefault(); host.virtualKey(k, false); };
      b.addEventListener('touchstart', on, { passive: false });
      b.addEventListener('touchend', off);
      b.addEventListener('touchcancel', off);
      b.addEventListener('mousedown', on);
      b.addEventListener('mouseup', off);
      b.addEventListener('mouseleave', off);
    });
  }

  /* ---------- ملء الشاشة ---------- */
  function toggleFull() {
    const stage = el('stage');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().catch(() => toast('المتصفح لا يسمح بملء الشاشة'));
    else toast('المتصفح لا يدعم ملء الشاشة');
  }
  el('btnFull').onclick = toggleFull;
  document.addEventListener('fullscreenchange', () => {
    el('btnFull').textContent = document.fullscreenElement ? '⤡' : '⛶';
  });

  /* ---------- الصوت ---------- */
  const sfx = host.g.sfx, REAL = {};
  Object.keys(sfx).forEach(k => { if (typeof sfx[k] === 'function') REAL[k] = sfx[k]; });
  let muted = localStorage.getItem('muted') === '1';
  function applyMute() {
    el('btnSound').textContent = muted ? '🔇' : '🔊';
    el('btnSound').setAttribute('aria-pressed', String(muted));
    el('btnSound').setAttribute('aria-label', muted ? 'تشغيل الصوت (M)' : 'كتم الصوت (M)');
    Object.keys(REAL).forEach(k => { sfx[k] = muted ? function () {} : REAL[k]; });
  }
  applyMute();
  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem('muted', muted ? '1' : '0'); } catch (e) {}
    applyMute();
    toast(muted ? 'تم كتم الصوت 🔇' : 'تم تشغيل الصوت 🔊');
  }
  el('btnSound').onclick = toggleMute;

  /* ---------- اختصارات لوحة المفاتيح ---------- */
  window.addEventListener('keydown', e => {
    const t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === ' ' && el('overlay').classList.contains('on')) {
      e.preventDefault();
      el('ovBtn').click();
      return;
    }
    if (typeGame) return;               /* ألعاب الكتابة تستخدم كل الحروف */

    const k = e.key.toLowerCase();
    if (k === 'r') { e.preventDefault(); startGame(); }
    else if (k === 'm') { e.preventDefault(); toggleMute(); }
    else if (k === 'f') { e.preventDefault(); toggleFull(); }
    else if (k === 'p' || e.key === 'Escape') { e.preventDefault(); togglePause(); }
  });
})();
