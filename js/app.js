/* ================= منطق الصفحة الرئيسية ================= */
(function () {
  const secWrap = document.getElementById('sections');
  if (!secWrap) return;

  const hero = document.getElementById('hero');
  const chipsWrap = document.getElementById('chips');
  const catsWrap = document.getElementById('cats');

  /* الحالة الحالية: home | cat | favs | recent | new | search */
  let view = { type: 'home' };
  let sort = 'default';

  /* ---------- ترتيب القوائم ---------- */
  const RANK = { top: 0, hot: 1, new: 2, '': 3 };
  function applySort(list) {
    const out = list.slice();
    if (sort === 'name') out.sort((a, b) => a.title.localeCompare(b.title, 'ar'));
    else if (sort === 'new') out.reverse();
    else out.sort((a, b) => (RANK[a.flag] ?? 3) - (RANK[b.flag] ?? 3));
    return out;
  }

  /* ---------- الشريط الجانبي وشرائح التصفية ---------- */
  function renderNav() {
    const activeCat = view.type === 'cat' ? view.cat : (view.type === 'home' ? 'all' : null);

    catsWrap.innerHTML = CATEGORIES.map(c => {
      const n = c.id === 'all' ? GAMES_DATA.length : gamesByCat(c.id).length;
      return `<a class="side-link${c.id === activeCat ? ' on' : ''}" href="${c.id === 'all' ? 'index.html' : 'index.html?cat=' + c.id}" data-cat="${c.id}"
        ${c.id === activeCat ? 'aria-current="page"' : ''}>
        <span class="e" aria-hidden="true">${c.emo}</span> ${c.name}
        <span class="n">${AR_NUM(n)}</span>
      </a>`;
    }).join('');

    chipsWrap.innerHTML = CATEGORIES.map(c =>
      `<a class="chip-btn${c.id === activeCat ? ' on' : ''}" href="${c.id === 'all' ? 'index.html' : 'index.html?cat=' + c.id}" data-cat="${c.id}">
        <span aria-hidden="true">${c.emo}</span> ${c.name}
      </a>`).join('');

    document.querySelectorAll('[data-view]').forEach(el =>
      el.classList.toggle('on', el.dataset.view === view.type));

    const fc = document.getElementById('favCount');
    if (fc) { const n = Favs.all().length; fc.textContent = n ? AR_NUM(n) : ''; }
  }

  /* ---------- الصفحة الرئيسية ---------- */
  function renderHome() {
    const out = [];
    const recent = Recent.games();
    const favs = Favs.games();

    if (recent.length) out.push(sectionHTML('أكمل اللعب', '🕓', recent.slice(0, 6), { id: 'recent' }));
    if (favs.length) out.push(sectionHTML('مفضّلتك', '♥', favs.slice(0, 6), { id: 'favs' }));

    out.push(sectionHTML('ألعاب مميّزة', '⭐', GAMES_DATA.filter(g => g.flag === 'top'), { id: 'featured', firstBig: true }));
    out.push(sectionHTML('الأكثر رواجًا', '🔥', GAMES_DATA.filter(g => g.flag === 'hot')));

    const fresh = GAMES_DATA.filter(g => g.flag === 'new')
      .concat(GAMES_DATA.slice(-6)).filter((v, i, a) => a.indexOf(v) === i);
    out.push(sectionHTML('أحدث الإضافات', '✨', fresh, { id: 'new' }));

    CATEGORIES.filter(c => c.id !== 'all').forEach(c => {
      const list = GAMES_DATA.filter(g => g.cat === c.id);
      out.push(sectionHTML(c.name, c.emo, list.slice(0, 12), {
        more: { href: 'index.html?cat=' + c.id, cat: c.id }
      }));
    });

    out.push(`<section class="sec">
      <div class="sec-head">
        <h2><span class="e" aria-hidden="true">🟥</span> دليل ألعاب روبلوكس</h2>
        <a class="more" href="roblox.html">عرض الكل <span aria-hidden="true">←</span></a>
      </div>
      <p class="sec-sub">شرح عربي لأشهر ألعاب روبلوكس مع رابط لصفحتها الرسمية — لا تعمل داخل المتصفح هنا.</p>
      <div class="grid">${ROBLOX_GAMES.slice(0, 6).map((r, i) => `
        <article class="card" style="--hue:${[340, 210, 275, 25, 160, 50][i % 6]}">
          <div class="card-art">
            <span class="badge card-badge" style="background:#2f6fd0">روبلوكس</span>
            <span class="card-emo" aria-hidden="true">${r.emo}</span>
            <span class="card-play" aria-hidden="true"><b>التفاصيل ←</b></span>
          </div>
          <div class="card-meta">
            <h3 class="card-title"><a class="card-link" href="roblox.html">${r.ar}</a></h3>
            <p class="card-cat">${r.genre}</p>
          </div>
        </article>`).join('')}</div>
    </section>`);

    secWrap.innerHTML = out.join('');
  }

  /* ---------- عرض قائمة (تصنيف / مفضلة / بحث…) ---------- */
  function renderList(opts) {
    const list = applySort(opts.list);
    secWrap.innerHTML = `
      <nav class="breadcrumb" aria-label="مسار التنقل">
        <a href="index.html">الرئيسية</a>
        <span class="sep" aria-hidden="true">/</span>
        <span aria-current="page">${opts.title}</span>
      </nav>
      <div class="toolbar">
        <h1><span aria-hidden="true">${opts.emo}</span> ${opts.title}</h1>
        <span class="pill-count">${AR_NUM(list.length)} لعبة</span>
        <span class="spacer"></span>
        ${list.length > 1 ? `<label class="select">ترتيب:
          <select id="sortSel">
            <option value="default"${sort === 'default' ? ' selected' : ''}>المقترح</option>
            <option value="name"${sort === 'name' ? ' selected' : ''}>الاسم</option>
            <option value="new"${sort === 'new' ? ' selected' : ''}>الأحدث</option>
          </select></label>` : ''}
      </div>
      ${list.length ? gridHTML(list) : `<div class="empty">
        <span class="e" aria-hidden="true">${opts.emptyEmo || '🕹️'}</span>
        <b>${opts.emptyTitle || 'لا توجد ألعاب هنا بعد'}</b>
        <p>${opts.emptyText || 'جرّب تصنيفًا آخر أو ابدأ بلعبة عشوائية.'}</p>
        <button class="btn" type="button" data-random>🎲 لعبة عشوائية</button>
      </div>`}`;

    const sel = document.getElementById('sortSel');
    if (sel) sel.addEventListener('change', () => { sort = sel.value; render(); });
  }

  /* ---------- الموجّه ---------- */
  function render() {
    const isHome = view.type === 'home';
    hero.style.display = isHome ? '' : 'none';
    chipsWrap.style.display = view.type === 'search' ? 'none' : '';

    if (isHome) {
      renderHome();
      document.title = 'عرب بلاي — ٤٨ لعبة مجانية تعمل مباشرة في المتصفح';
    } else if (view.type === 'cat') {
      const c = CATEGORIES.find(x => x.id === view.cat) || { name: view.cat, emo: '🎮' };
      renderList({ title: c.name, emo: c.emo, list: gamesByCat(view.cat) });
      document.title = `ألعاب ${c.name} — عرب بلاي`;
    } else if (view.type === 'favs') {
      renderList({
        title: 'المفضلة', emo: '♥', list: Favs.games(), emptyEmo: '♡',
        emptyTitle: 'قائمة المفضلة فارغة',
        emptyText: 'اضغط رمز القلب على أي بطاقة لعبة لإضافتها هنا والرجوع إليها بسرعة.',
      });
      document.title = 'المفضلة — عرب بلاي';
    } else if (view.type === 'recent') {
      renderList({
        title: 'لعبت مؤخرًا', emo: '🕓', list: Recent.games(),
        emptyTitle: 'لم تلعب أي لعبة بعد',
        emptyText: 'ابدأ بأي لعبة وستظهر هنا لتعود إليها لاحقًا.',
      });
      document.title = 'لعبت مؤخرًا — عرب بلاي';
    } else if (view.type === 'new') {
      const fresh = GAMES_DATA.filter(g => g.flag === 'new').concat(GAMES_DATA.slice(-10))
        .filter((v, i, a) => a.indexOf(v) === i);
      renderList({ title: 'أحدث الإضافات', emo: '✨', list: fresh });
      document.title = 'أحدث الألعاب — عرب بلاي';
    } else if (view.type === 'search') {
      renderList({
        title: `نتائج البحث عن «${esc(view.q)}»`, emo: '🔍', list: searchGames(view.q),
        emptyEmo: '🔎', emptyTitle: 'لا توجد نتائج مطابقة',
        emptyText: 'جرّب كلمة أقصر أو تصفّح التصنيفات من القائمة الجانبية.',
      });
      document.title = `بحث: ${view.q} — عرب بلاي`;
    }

    renderNav();
  }

  /* ---------- التنقل والتاريخ ---------- */
  function urlFor(v) {
    if (v.type === 'cat') return 'index.html?cat=' + v.cat;
    if (v.type === 'search') return 'index.html?q=' + encodeURIComponent(v.q);
    if (v.type === 'home') return 'index.html';
    return 'index.html?view=' + v.type;
  }

  function go(v, replace) {
    view = v;
    history[replace ? 'replaceState' : 'pushState'](v, '', urlFor(v));
    render();
    if (window.__closeDrawer) window.__closeDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function viewFromURL() {
    const p = new URLSearchParams(location.search);
    const cat = p.get('cat'), q = p.get('q'), v = p.get('view');
    if (q) return { type: 'search', q };
    if (cat && CATEGORIES.some(c => c.id === cat) && cat !== 'all') return { type: 'cat', cat };
    if (['favs', 'recent', 'new'].includes(v)) return { type: v };
    return { type: 'home' };
  }

  /* الروابط الداخلية تتنقّل بدون إعادة تحميل */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-cat], .side-link[data-cat], .chip-btn[data-cat], .more[data-cat]');
    if (a && !e.metaKey && !e.ctrlKey && a.dataset.cat) {
      e.preventDefault();
      go(a.dataset.cat === 'all' ? { type: 'home' } : { type: 'cat', cat: a.dataset.cat });
      return;
    }
    const b = e.target.closest('[data-view]');
    if (b) { e.preventDefault(); go({ type: b.dataset.view }); }
  });

  window.addEventListener('popstate', e => {
    view = e.state || viewFromURL();
    render();
  });

  /* البحث من الهيدر يعرض النتائج داخل الصفحة */
  window.showSearchResults = q => go({ type: 'search', q });

  /* تحديث فوري عند تغيير المفضلة */
  document.addEventListener('favschange', () => {
    renderNav();
    if (view.type === 'favs') render();
  });

  /* ---------- الإقلاع ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('statGames').textContent = AR_NUM(GAMES_DATA.length);
    document.getElementById('statCats').textContent = AR_NUM(CATEGORIES.length - 1);

    const art = document.getElementById('heroArt');
    if (art) {
      art.innerHTML = GAMES_DATA.filter(g => g.flag === 'top').slice(0, 4)
        .map(g => `<a class="hero-tile" href="game.html?id=${g.id}" title="${esc(g.title)}"
          style="background:linear-gradient(145deg,hsl(${g.hue} 68% 52%),hsl(${(g.hue + 42) % 360} 60% 32%))">${g.emo}</a>`).join('');
    }

    view = viewFromURL();
    history.replaceState(view, '', urlFor(view));
    render();
  });
})();
