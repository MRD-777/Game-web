/* ================= منطق الصفحة الرئيسية ================= */

const AR_NUM = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

/* ---------- بطاقة لعبة ---------- */
function cardHTML(g, size) {
  const flag = g.flag === 'new' ? '<span class="badge new">جديد</span>'
    : g.flag === 'hot' ? '<span class="badge hot">🔥 رائج</span>'
    : g.flag === 'top' ? '<span class="badge top">⭐ الأفضل</span>' : '';
  return `<a class="card ${size || ''}" href="game.html?id=${g.id}">
    <div class="card-art" style="background:${g.grad}">
      ${flag}<span class="emo">${g.emo}</span>
      <div class="play-ov"><b>▶ العب الآن</b></div>
    </div>
    <div class="card-body">
      <div class="card-t">${g.title}</div>
      <div class="card-c">${catName(g.cat)}</div>
    </div>
  </a>`;
}

function gridHTML(list, opts) {
  opts = opts || {};
  return `<div class="grid">` + list.map((g, i) =>
    cardHTML(g, opts.firstBig && i === 0 ? 'big' : '')).join('') + `</div>`;
}

function sectionHTML(title, emo, list, opts) {
  if (!list.length) return '';
  return `<section class="sec" id="${(opts && opts.id) || ''}">
    <div class="sec-head">
      <h2>${emo} ${title}</h2>
      <span class="count">${AR_NUM(list.length)} لعبة</span>
    </div>
    ${gridHTML(list, opts)}
  </section>`;
}

/* ---------- سجل اللعب ---------- */
function recentGames() {
  let ids = [];
  try { ids = JSON.parse(localStorage.getItem('recent') || '[]'); } catch (e) {}
  return ids.map(getGame).filter(Boolean);
}

/* ---------- بناء الصفحة ---------- */
let currentCat = 'all';

function renderCats() {
  document.getElementById('cats').innerHTML = CATEGORIES.map(c => {
    const n = c.id === 'all' ? GAMES_DATA.length : gamesByCat(c.id).length;
    return `<div class="side-link ${c.id === currentCat ? 'on' : ''}" data-cat="${c.id}">
      <span class="e">${c.emo}</span> ${c.name}
      <span style="margin-inline-start:auto;font-size:11px;opacity:.6">${AR_NUM(n)}</span>
    </div>`;
  }).join('');
  document.querySelectorAll('[data-cat]').forEach(el => {
    el.onclick = (e) => { e.preventDefault(); setCat(el.dataset.cat); };
  });
}

function renderHome() {
  const out = [];
  const recent = recentGames();
  if (recent.length) out.push(sectionHTML('لعبت مؤخرًا', '🕓', recent.slice(0, 6), { id: 'recent' }));

  out.push(sectionHTML('ألعاب مميزة', '⭐', GAMES_DATA.filter(g => g.flag === 'top'), { firstBig: true }));
  out.push(sectionHTML('الأكثر رواجًا', '🔥', GAMES_DATA.filter(g => g.flag === 'hot')));
  out.push(sectionHTML('أحدث الألعاب', '✨', GAMES_DATA.filter(g => g.flag === 'new').concat(GAMES_DATA.slice(-6)).filter((v, i, a) => a.indexOf(v) === i), { id: 'new' }));

  CATEGORIES.filter(c => c.id !== 'all').forEach(c => {
    const list = GAMES_DATA.filter(g => g.cat === c.id);
    out.push(sectionHTML(c.name, c.emo, list));
  });

  out.push(`<section class="sec">
    <div class="sec-head"><h2>🟥 ألعاب روبلوكس</h2>
      <a class="more" href="roblox.html">عرض الكل ←</a></div>
    <div class="grid">` +
    ROBLOX_GAMES.slice(0, 6).map(r => `<a class="card rbx-card" href="roblox.html">
      <div class="card-art"><span class="badge" style="background:#2f6fd0">روبلوكس</span>
        <span class="emo">${r.emo}</span><div class="play-ov"><b>▶ التفاصيل</b></div></div>
      <div class="card-body"><div class="card-t">${r.ar}</div><div class="card-c">${r.genre}</div></div>
    </a>`).join('') + `</div></section>`);

  document.getElementById('sections').innerHTML = out.join('');
}

function renderCat(cat) {
  const list = gamesByCat(cat);
  const c = CATEGORIES.find(x => x.id === cat) || { name: cat, emo: '🎮' };
  document.getElementById('sections').innerHTML = list.length
    ? sectionHTML(c.name, c.emo, list)
    : `<div class="empty"><span class="e">🕹️</span>لا توجد ألعاب في هذا التصنيف بعد</div>`;
}

function setCat(cat) {
  currentCat = cat;
  renderCats();
  if (cat === 'all') renderHome(); else renderCat(cat);
  document.getElementById('sidebar').classList.remove('on');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  history.replaceState(null, '', cat === 'all' ? 'index.html' : 'index.html?cat=' + cat);
}

/* ---------- البحث ---------- */
function initSearch() {
  const q = document.getElementById('q'), drop = document.getElementById('drop');
  if (!q) return;
  const render = () => {
    const res = searchGames(q.value);
    if (!res.length) { drop.classList.remove('on'); return; }
    drop.innerHTML = res.map(g => `<a class="sd-item" href="game.html?id=${g.id}">
      <span class="sd-thumb" style="background:${g.grad}">${g.emo}</span>
      <span><span class="sd-t">${g.title}</span><br><span class="sd-c">${catName(g.cat)}</span></span>
    </a>`).join('');
    drop.classList.add('on');
  };
  q.addEventListener('input', render);
  q.addEventListener('focus', render);
  q.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const r = searchGames(q.value);
      if (r.length) location.href = 'game.html?id=' + r[0].id;
    }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.search')) drop.classList.remove('on');
  });
}

/* ---------- تشغيل ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const burger = document.getElementById('burger'), side = document.getElementById('sidebar');
  if (burger && side) burger.onclick = () => side.classList.toggle('on');
  else if (burger) burger.style.display = 'none';
  initSearch();

  if (document.getElementById('cats')) {
    const gc = document.getElementById('gcount');
    if (gc) gc.textContent = AR_NUM(GAMES_DATA.length);
    const p = new URLSearchParams(location.search).get('cat');
    currentCat = p && CATEGORIES.some(c => c.id === p) ? p : 'all';
    renderCats();
    if (currentCat === 'all') renderHome(); else renderCat(currentCat);

    const rb = document.getElementById('randomBtn');
    if (rb) rb.onclick = () => {
      const g = GAMES_DATA[Math.floor(Math.random() * GAMES_DATA.length)];
      location.href = 'game.html?id=' + g.id;
    };
    document.querySelectorAll('[data-jump]').forEach(el => {
      el.onclick = () => {
        setCat('all');
        setTimeout(() => {
          const t = document.getElementById(el.dataset.jump);
          if (t) t.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      };
    });
  }
});
