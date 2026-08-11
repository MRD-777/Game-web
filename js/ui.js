/* ================= عناصر الواجهة المشتركة =================
   يُحمَّل في كل الصفحات: السمة، الهيدر، البحث، المفضلة، البطاقات.
========================================================== */

/* ---------- أدوات عامة ---------- */
const AR_NUM = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function readJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; }
}
function writeJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
}

/* ---------- السمة (داكن / فاتح) ---------- */
const Theme = {
  get() { return document.documentElement.dataset.theme || 'dark'; },
  set(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = t === 'light' ? '#f5f7fb' : '#0a0c13';
  },
  toggle() { Theme.set(Theme.get() === 'light' ? 'dark' : 'light'); },
};

/* ---------- المفضلة وسجل اللعب ---------- */
const Favs = {
  all() { return readJSON('favs', []) || []; },
  has(id) { return Favs.all().includes(id); },
  toggle(id) {
    const list = Favs.all();
    const i = list.indexOf(id);
    if (i > -1) list.splice(i, 1); else list.unshift(id);
    writeJSON('favs', list.slice(0, 60));
    document.dispatchEvent(new CustomEvent('favschange', { detail: { id, on: i === -1 } }));
    return i === -1;
  },
  games() { return Favs.all().map(getGame).filter(Boolean); },
};

const Recent = {
  ids() { return readJSON('recent', []) || []; },
  push(id) { writeJSON('recent', [id].concat(Recent.ids().filter(x => x !== id)).slice(0, 12)); },
  games() { return Recent.ids().map(getGame).filter(Boolean); },
};

/* ---------- تنبيه منبثق ---------- */
let toastTimer;
function toast(msg) {
  let el = $('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  requestAnimationFrame(() => el.classList.add('on'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2200);
}

/* ---------- بطاقة لعبة ---------- */
const FLAGS = {
  new: '<span class="badge new card-badge">جديد</span>',
  hot: '<span class="badge hot card-badge">🔥 رائج</span>',
  top: '<span class="badge top card-badge">⭐ مميّزة</span>',
};

function cardHTML(g, opts) {
  opts = opts || {};
  const fav = Favs.has(g.id);
  return `<article class="card${opts.size ? ' ' + opts.size : ''}" style="--hue:${g.hue}">
    <div class="card-art">
      ${FLAGS[g.flag] || ''}
      <button type="button" class="card-fav" data-fav="${g.id}" aria-pressed="${fav}"
              aria-label="${fav ? 'إزالة' : 'إضافة'} ${esc(g.title)} ${fav ? 'من' : 'إلى'} المفضلة">${fav ? '♥' : '♡'}</button>
      <span class="card-emo" aria-hidden="true">${g.emo}</span>
      <span class="card-play" aria-hidden="true"><b>▶ العب الآن</b></span>
    </div>
    <div class="card-meta">
      <h3 class="card-title"><a class="card-link" href="game.html?id=${g.id}">${esc(g.title)}</a></h3>
      <p class="card-cat">${catName(g.cat)}</p>
    </div>
  </article>`;
}

function gridHTML(list, opts) {
  opts = opts || {};
  return '<div class="grid">' + list.map((g, i) =>
    cardHTML(g, { size: opts.firstBig && i === 0 ? 'big' : '' })).join('') + '</div>';
}

function sectionHTML(title, emo, list, opts) {
  opts = opts || {};
  if (!list.length) return '';
  const more = opts.more
    ? `<a class="more" href="${opts.more.href}" ${opts.more.cat ? `data-cat="${opts.more.cat}"` : ''}>عرض الكل <span aria-hidden="true">←</span></a>`
    : '';
  return `<section class="sec"${opts.id ? ` id="${opts.id}"` : ''}>
    <div class="sec-head">
      <h2><span class="e" aria-hidden="true">${emo}</span> ${title}</h2>
      <span class="pill-count">${AR_NUM(list.length)} لعبة</span>
      ${more}
    </div>
    ${gridHTML(list, opts)}
  </section>`;
}

/* ---------- المفضلة: تفويض النقر ---------- */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-fav]');
  if (!btn) return;
  e.preventDefault();
  const id = btn.dataset.fav;
  const on = Favs.toggle(id);
  const g = getGame(id);
  toast(on ? `أُضيفت «${g ? g.title : ''}» إلى المفضلة ♥` : 'أُزيلت من المفضلة');
});

/* تحديث كل أزرار المفضلة الظاهرة عند أي تغيير */
document.addEventListener('favschange', e => {
  const { id, on } = e.detail;
  $$(`[data-fav="${id}"]`).forEach(b => {
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? '♥' : '♡';
    const g = getGame(id);
    if (g) b.setAttribute('aria-label', `${on ? 'إزالة' : 'إضافة'} ${g.title} ${on ? 'من' : 'إلى'} المفضلة`);
  });
});

/* ---------- البحث ---------- */
function initSearch() {
  const input = $('#q'), drop = $('#drop');
  if (!input || !drop) return;
  let results = [], active = -1;

  const close = () => {
    drop.classList.remove('on');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  };

  const paint = () => {
    $$('.sd-item', drop).forEach((el, i) => el.classList.toggle('active', i === active));
    if (active > -1) input.setAttribute('aria-activedescendant', 'sd-' + active);
    else input.removeAttribute('aria-activedescendant');
  };

  const render = () => {
    const q = input.value.trim();
    if (!q) return close();
    results = searchGames(q);
    active = -1;
    drop.innerHTML = results.length
      ? `<div class="sd-head">${AR_NUM(results.length)} نتيجة</div><div class="sd-list" role="listbox" aria-label="نتائج البحث">` +
        results.map((g, i) => `<a class="sd-item" role="option" id="sd-${i}" aria-selected="false" href="game.html?id=${g.id}">
          <span class="sd-thumb" style="background:${g.grad}" aria-hidden="true">${g.emo}</span>
          <span class="sd-body"><span class="sd-t">${esc(g.title)}</span><span class="sd-c">${catName(g.cat)}</span></span>
        </a>`).join('') + '</div>'
      : `<div class="sd-empty">لا توجد نتائج لـ «${esc(q)}»<br><span style="font-size:12px">جرّب: ثعبان، ألغاز، سباق، لاعبان</span></div>`;
    drop.classList.add('on');
    input.setAttribute('aria-expanded', 'true');
  };

  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') { close(); input.blur(); return; }
    if (!results.length) {
      if (e.key === 'Enter') submit();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = e.key === 'ArrowDown'
        ? (active + 1) % results.length
        : (active <= 0 ? results.length - 1 : active - 1);
      paint();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active > -1) location.href = 'game.html?id=' + results[active].id;
      else submit();
    }
  });

  function submit() {
    const q = input.value.trim();
    if (!q) return;
    close();
    /* الصفحة الرئيسية تعرض النتائج في مكانها، وبقية الصفحات تنتقل إليها */
    if (typeof window.showSearchResults === 'function') window.showSearchResults(q);
    else location.href = 'index.html?q=' + encodeURIComponent(q);
  }

  document.addEventListener('click', e => { if (!e.target.closest('.search')) close(); });

  /* اختصار: / أو Ctrl+K لفتح البحث */
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) ||
      document.activeElement.isContentEditable;
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });
}

/* ---------- الهيدر والقائمة الجانبية ---------- */
function initChrome() {
  const burger = $('#burger'), side = $('#sidebar');
  let scrim = $('.scrim');

  if (burger && side) {
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.className = 'scrim';
      document.body.appendChild(scrim);
    }
    const setOpen = on => {
      side.classList.toggle('on', on);
      scrim.classList.toggle('on', on);
      document.body.classList.toggle('no-scroll', on);
      burger.setAttribute('aria-expanded', String(on));
      if (on) side.querySelector('.side-link')?.focus();
    };
    burger.addEventListener('click', () => setOpen(!side.classList.contains('on')));
    scrim.addEventListener('click', () => setOpen(false));
    side.addEventListener('click', e => { if (e.target.closest('a,button')) setOpen(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && side.classList.contains('on')) { setOpen(false); burger.focus(); }
    });
    window.addEventListener('resize', () => { if (innerWidth > 900) setOpen(false); });
    window.__closeDrawer = () => setOpen(false);
  } else if (burger) {
    burger.style.display = 'none';
  }

  const tt = $('#themeToggle');
  if (tt) tt.addEventListener('click', () => {
    Theme.toggle();
    tt.setAttribute('aria-label', Theme.get() === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح');
  });

  const rnd = $$('[data-random]');
  if (rnd.length) rnd.forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    const g = GAMES_DATA[Math.floor(Math.random() * GAMES_DATA.length)];
    location.href = 'game.html?id=' + g.id;
  }));

  /* السنة في الفوتر */
  const y = $('#year');
  if (y) y.textContent = AR_NUM(new Date().getFullYear());
}

document.addEventListener('DOMContentLoaded', () => { initChrome(); initSearch(); });
