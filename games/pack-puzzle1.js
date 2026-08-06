/* ================= الحزمة ٥: ألغاز =================
   g2048 · mines · match3 · memory · slide · sudoku
===================================================== */

/* ---------------- 🔢 ٢٠٤٨ ---------------- */
defineGame('g2048', {
  size: [440, 480],
  init(g) {
    const N = 4, C = 96, OX = 20, OY = 60;
    let b = Array.from({ length: N }, () => Array(N).fill(0)), score = 0, won = false;
    const COL = { 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
    function add() {
      const free = [];
      b.forEach((r, i) => r.forEach((v, j) => { if (!v) free.push([i, j]); }));
      if (!free.length) return;
      const [i, j] = g.pick(free);
      b[i][j] = Math.random() < .9 ? 2 : 4;
    }
    add(); add();
    function slide(row) {
      const a = row.filter(v => v);
      for (let i = 0; i < a.length - 1; i++)
        if (a[i] === a[i + 1]) { a[i] *= 2; score += a[i]; a.splice(i + 1, 1); if (a[i] === 2048) won = true; }
      while (a.length < N) a.push(0);
      return a;
    }
    function move(dir) {
      const before = JSON.stringify(b);
      for (let i = 0; i < N; i++) {
        let line = dir === 'l' || dir === 'r' ? b[i].slice() : b.map(r => r[i]);
        if (dir === 'r' || dir === 'd') line.reverse();
        line = slide(line);
        if (dir === 'r' || dir === 'd') line.reverse();
        if (dir === 'l' || dir === 'r') b[i] = line; else for (let j = 0; j < N; j++) b[j][i] = line[j];
      }
      if (JSON.stringify(b) === before) return;
      add(); g.setScore(score); g.sfx.click();
      if (won) { won = false; g.sfx.win(); }
      // فحص النهاية
      let can = false;
      b.forEach((r, i) => r.forEach((v, j) => {
        if (!v) can = true;
        if (i < N - 1 && v === b[i + 1][j]) can = true;
        if (j < N - 1 && v === b[i][j + 1]) can = true;
      }));
      if (!can) g.over('لا توجد حركات! 🔢', 'نقاطك: ' + score);
    }
    let sx = 0, sy = 0;
    return {
      keydown(k) {
        if (k === 'ArrowLeft' || k === 'a') move('l');
        if (k === 'ArrowRight' || k === 'd') move('r');
        if (k === 'ArrowUp' || k === 'w') move('u');
        if (k === 'ArrowDown' || k === 's') move('d');
      },
      pointerdown(x, y) { sx = x; sy = y; },
      pointerup(x, y) {
        const dx = x - sx, dy = y - sy;
        if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'r' : 'l'); else move(dy > 0 ? 'd' : 'u');
      },
      update() {},
      draw() {
        g.clear('#141a2b');
        g.text('ادمج الأرقام للوصول إلى ٢٠٤٨', 220, 32, { size: 15, color: '#a6acd0' });
        g.rrect(OX - 8, OY - 8, N * C + 16, N * C + 16, 10, '#2a3050');
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const v = b[i][j], x = OX + j * C, y = OY + i * C;
          g.rrect(x + 4, y + 4, C - 8, C - 8, 7, v ? (COL[v] || '#3c3a32') : '#1e2438');
          if (v) g.text(String(v), x + C / 2, y + C / 2, {
            size: v > 999 ? 26 : v > 99 ? 32 : 38,
            color: v <= 4 ? '#4a4034' : '#fff'
          });
        }
        g.text('استخدم الأسهم أو اسحب بإصبعك', 220, 460, { size: 12, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 💣 كاسحة الألغام ---------------- */
defineGame('mines', {
  size: [480, 520],
  init(g) {
    const N = 10, C = 44, OX = 20, OY = 70, MINES = 15;
    let cells = [], first = true, flags = 0, opened = 0, flagMode = false, time = 0, done = false;
    for (let i = 0; i < N * N; i++) cells.push({ m: false, o: false, f: false, n: 0 });
    const idx = (r, c) => r * N + c;
    const around = (r, c) => {
      const out = [];
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const rr = r + a, cc = c + b;
        if ((a || b) && rr >= 0 && cc >= 0 && rr < N && cc < N) out.push(idx(rr, cc));
      }
      return out;
    };
    function plant(safe) {
      let placed = 0;
      while (placed < MINES) {
        const i = g.randInt(0, N * N - 1);
        if (cells[i].m || i === safe) continue;
        cells[i].m = true; placed++;
      }
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
        cells[idx(r, c)].n = around(r, c).filter(i => cells[i].m).length;
    }
    function open(r, c) {
      const i = idx(r, c), cell = cells[i];
      if (cell.o || cell.f) return;
      cell.o = true; opened++;
      if (cell.m) {
        done = true; cells.forEach(x => { if (x.m) x.o = true; });
        g.sfx.boom();
        return g.over('انفجر اللغم! 💣', 'كشفت ' + opened + ' مربعًا');
      }
      if (cell.n === 0) around(r, c).forEach(j => { if (!cells[j].o) open(Math.floor(j / N), j % N); });
    }
    g.setLabel('🚩 <b>١٥</b> · وضع: <b>كشف</b>');
    function upd() { g.setLabel(`🚩 <b>${AR_NUM(MINES - flags)}</b> · وضع: <b>${flagMode ? 'علم' : 'كشف'}</b>`); }
    return {
      pointerdown(x, y) {
        if (done) return;
        if (y < 60) { flagMode = !flagMode; upd(); g.sfx.click(); return; }
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r < 0 || c < 0 || r >= N || c >= N) return;
        const cell = cells[idx(r, c)];
        if (flagMode) {
          if (cell.o) return;
          cell.f = !cell.f; flags += cell.f ? 1 : -1; upd(); g.sfx.click(); return;
        }
        if (first) { first = false; plant(idx(r, c)); }
        open(r, c);
        if (!done && opened === N * N - MINES) {
          g.setScore(Math.max(100, 999 - Math.floor(time) * 5));
          g.win('نجحت! كشفت كل المربعات 🎉', 'الوقت: ' + Math.floor(time) + ' ثانية');
          done = true;
        }
        g.setScore(opened * 10);
      },
      update(dt) { if (!done && !first) time += dt; },
      draw() {
        g.clear('#131a2b');
        g.rrect(150, 14, 180, 36, 10, flagMode ? '#f87171' : '#2a3050');
        g.text(flagMode ? '🚩 وضع وضع الأعلام' : '⛏️ وضع الكشف', 240, 32, { size: 14, color: '#fff' });
        g.text('انقر هنا للتبديل', 76, 32, { size: 11, color: '#6f76a0' });
        g.text('⏱️ ' + AR_NUM(Math.floor(time)), 410, 32, { size: 15, color: '#a6acd0' });
        const NC = ['', '#60a5fa', '#4ade80', '#f87171', '#c084fc', '#fb923c', '#22d3ee', '#e5e7eb', '#9ca3af'];
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const cell = cells[idx(r, c)], x = OX + c * C, y = OY + r * C;
          if (cell.o) {
            g.rrect(x + 1, y + 1, C - 2, C - 2, 4, cell.m ? '#7f1d1d' : '#1c2540');
            if (cell.m) g.img('💣', x + C / 2, y + C / 2, 24);
            else if (cell.n) g.text(String(cell.n), x + C / 2, y + C / 2, { size: 20, color: NC[cell.n] });
          } else {
            g.rrect(x + 1, y + 1, C - 2, C - 2, 4, '#38406a');
            g.rrect(x + 3, y + 3, C - 6, 4, 2, '#4b5488');
            if (cell.f) g.img('🚩', x + C / 2, y + C / 2, 22);
          }
        }
      }
    };
  }
});

/* ---------------- 💎 مطابقة الجواهر ---------------- */
defineGame('match3', {
  size: [480, 520],
  init(g) {
    const N = 8, C = 56, OX = 16, OY = 60;
    const GEM = ['💎', '🔴', '🟡', '🟢', '🟣', '🔵'];
    let b = [], sel = null, score = 0, moves = 25, busy = 0, falling = false;
    const rnd = () => g.randInt(0, 5);
    for (let r = 0; r < N; r++) { b[r] = []; for (let c = 0; c < N; c++) b[r][c] = rnd(); }
    function matches() {
      const out = new Set();
      for (let r = 0; r < N; r++) for (let c = 0; c < N - 2; c++)
        if (b[r][c] != null && b[r][c] === b[r][c + 1] && b[r][c] === b[r][c + 2])
          { out.add(r + ',' + c); out.add(r + ',' + (c + 1)); out.add(r + ',' + (c + 2)); }
      for (let c = 0; c < N; c++) for (let r = 0; r < N - 2; r++)
        if (b[r][c] != null && b[r][c] === b[r + 1][c] && b[r][c] === b[r + 2][c])
          { out.add(r + ',' + c); out.add((r + 1) + ',' + c); out.add((r + 2) + ',' + c); }
      return out;
    }
    // إزالة المطابقات الأولية
    let guard = 0;
    while (matches().size && guard++ < 60) matches().forEach(k => { const [r, c] = k.split(',').map(Number); b[r][c] = rnd(); });

    function resolve() {
      const m = matches();
      if (!m.size) return false;
      score += m.size * 15; g.setScore(score); g.sfx.good();
      m.forEach(k => { const [r, c] = k.split(',').map(Number); b[r][c] = null; });
      for (let c = 0; c < N; c++) {
        const col = [];
        for (let r = N - 1; r >= 0; r--) if (b[r][c] != null) col.push(b[r][c]);
        for (let r = N - 1; r >= 0; r--) b[r][c] = col[N - 1 - r] != null ? col[N - 1 - r] : rnd();
      }
      return true;
    }
    g.setLabel('حركات: <b>٢٥</b>');
    return {
      pointerdown(x, y) {
        if (busy > 0) return;
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r < 0 || c < 0 || r >= N || c >= N) return;
        if (!sel) { sel = { r, c }; g.sfx.click(); return; }
        const d = Math.abs(sel.r - r) + Math.abs(sel.c - c);
        if (d === 0) { sel = null; return; }
        if (d !== 1) { sel = { r, c }; return; }
        const t = b[r][c]; b[r][c] = b[sel.r][sel.c]; b[sel.r][sel.c] = t;
        if (!matches().size) {
          const t2 = b[r][c]; b[r][c] = b[sel.r][sel.c]; b[sel.r][sel.c] = t2;
          g.sfx.bad();
        } else {
          moves--; g.setLabel('حركات: <b>' + AR_NUM(moves) + '</b>');
          busy = .18;
        }
        sel = null;
      },
      update(dt) {
        if (busy > 0) {
          busy -= dt;
          if (busy <= 0) { if (resolve()) busy = .22; }
        }
        if (moves <= 0 && busy <= 0) g.over('نفدت الحركات! 💎', 'نقاطك: ' + score);
      },
      draw() {
        g.clear('#151b2e');
        g.text('بدّل جوهرتين متجاورتين لتكوين ٣ متشابهة', 240, 30, { size: 13, color: '#a6acd0' });
        g.rrect(OX - 6, OY - 6, N * C + 12, N * C + 12, 10, '#212942');
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const x = OX + c * C, y = OY + r * C;
          g.rect(x + 1, y + 1, C - 2, C - 2, (r + c) % 2 ? '#1a2138' : '#1d2540');
          if (b[r][c] != null) g.img(GEM[b[r][c]], x + C / 2, y + C / 2, 34);
        }
        if (sel) g.srect(OX + sel.c * C + 2, OY + sel.r * C + 2, C - 4, C - 4, '#facc15', 3);
      }
    };
  }
});

/* ---------------- 🃏 لعبة الذاكرة ---------------- */
defineGame('memory', {
  size: [520, 460],
  init(g) {
    const EM = ['🐶', '🐱', '🦊', '🐼', '🦁', '🐸', '🐵', '🐧', '🦄', '🐝'];
    const COLS = 5, ROWS = 4, C = 96, OX = 22, OY = 60;
    let cards = [];
    const deck = EM.slice(0, 10).flatMap(e => [e, e]).sort(() => Math.random() - .5);
    deck.forEach((e, i) => cards.push({ e, up: false, done: false }));
    let open = [], lock = 0, moves = 0, pairs = 0, time = 0;
    g.setLabel('المحاولات: <b>٠</b>');
    return {
      pointerdown(x, y) {
        if (lock > 0) return;
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r < 0 || c < 0 || r >= ROWS || c >= COLS) return;
        const i = r * COLS + c, card = cards[i];
        if (card.up || card.done) return;
        card.up = true; open.push(i); g.sfx.click();
        if (open.length === 2) {
          moves++; g.setLabel('المحاولات: <b>' + AR_NUM(moves) + '</b>');
          if (cards[open[0]].e === cards[open[1]].e) {
            cards[open[0]].done = cards[open[1]].done = true;
            open = []; pairs++;
            const sc = Math.max(20, 200 - moves * 4) + pairs * 20;
            g.setScore(sc); g.sfx.good();
            if (pairs === 10) g.win('أكملت كل الأزواج! 🎉', `في ${moves} محاولة و ${Math.floor(time)} ثانية`);
          } else { lock = .75; g.sfx.bad(); }
        }
      },
      update(dt) {
        time += dt;
        if (lock > 0) {
          lock -= dt;
          if (lock <= 0) { open.forEach(i => cards[i].up = false); open = []; }
        }
      },
      draw() {
        g.clear('#151c2f');
        g.text('اقلب البطاقات وابحث عن الأزواج المتطابقة', 260, 30, { size: 14, color: '#a6acd0' });
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const i = r * COLS + c, card = cards[i], x = OX + c * C, y = OY + r * C;
          if (card.done) { g.rrect(x + 4, y + 4, C - 8, C - 8, 9, '#14361f'); g.alpha(.55); g.img(card.e, x + C / 2, y + C / 2, 40); g.alpha(1); }
          else if (card.up) { g.rrect(x + 4, y + 4, C - 8, C - 8, 9, '#2b3355'); g.img(card.e, x + C / 2, y + C / 2, 44); }
          else {
            g.rrect(x + 4, y + 4, C - 8, C - 8, 9, '#7c5cff');
            g.rrect(x + 12, y + 12, C - 24, C - 24, 6, '#6947e0');
            g.text('؟', x + C / 2, y + C / 2, { size: 30, color: '#ffffffaa' });
          }
        }
        g.text('⏱️ ' + AR_NUM(Math.floor(time)) + ' ثانية', 260, 442, { size: 13, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 🧩 البازل المنزلق ---------------- */
defineGame('slide', {
  size: [420, 500],
  init(g) {
    const N = 4, C = 92, OX = 26, OY = 80;
    let b = [], moves = 0, time = 0, solved = false;
    for (let i = 1; i < N * N; i++) b.push(i);
    b.push(0);
    // خلط قابل للحل
    const empty = () => b.indexOf(0);
    for (let k = 0; k < 400; k++) {
      const e = empty(), r = Math.floor(e / N), c = e % N;
      const opts = [];
      if (r > 0) opts.push(e - N); if (r < N - 1) opts.push(e + N);
      if (c > 0) opts.push(e - 1); if (c < N - 1) opts.push(e + 1);
      const p = g.pick(opts); b[e] = b[p]; b[p] = 0;
    }
    g.setLabel('الحركات: <b>٠</b>');
    function tryMove(i) {
      const e = empty();
      const ok = (Math.abs(i - e) === N) || (Math.abs(i - e) === 1 && Math.floor(i / N) === Math.floor(e / N));
      if (!ok) return;
      b[e] = b[i]; b[i] = 0; moves++;
      g.setLabel('الحركات: <b>' + AR_NUM(moves) + '</b>');
      g.sfx.click();
      if (b.every((v, k) => k === N * N - 1 ? v === 0 : v === k + 1)) {
        solved = true;
        g.setScore(Math.max(50, 1500 - moves * 8 - Math.floor(time) * 3));
        g.win('رتّبتها بنجاح! 🧩', `${moves} حركة في ${Math.floor(time)} ثانية`);
      }
    }
    return {
      pointerdown(x, y) {
        if (solved) return;
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r < 0 || c < 0 || r >= N || c >= N) return;
        tryMove(r * N + c);
      },
      keydown(k) {
        const e = empty(), r = Math.floor(e / N), c = e % N;
        if ((k === 'ArrowUp' || k === 'w') && r < N - 1) tryMove(e + N);
        if ((k === 'ArrowDown' || k === 's') && r > 0) tryMove(e - N);
        if ((k === 'ArrowLeft' || k === 'a') && c < N - 1) tryMove(e + 1);
        if ((k === 'ArrowRight' || k === 'd') && c > 0) tryMove(e - 1);
      },
      update(dt) { if (!solved) time += dt; },
      draw() {
        g.clear('#141a2c');
        g.text('رتّب الأرقام من ١ إلى ١٥', 210, 34, { size: 16, color: '#a6acd0' });
        g.text('⏱️ ' + AR_NUM(Math.floor(time)) + ' ثانية', 210, 58, { size: 13, color: '#6f76a0' });
        g.rrect(OX - 7, OY - 7, N * C + 14, N * C + 14, 10, '#232b47');
        b.forEach((v, i) => {
          const x = OX + (i % N) * C, y = OY + Math.floor(i / N) * C;
          if (!v) return;
          const right = v === i + 1;
          g.rrect(x + 3, y + 3, C - 6, C - 6, 8, right ? '#22d39a' : '#7c5cff');
          g.text(AR_NUM(v), x + C / 2, y + C / 2, { size: 34, color: '#fff' });
        });
      }
    };
  }
});

/* ---------------- 📓 سودوكو ---------------- */
defineGame('sudoku', {
  size: [470, 560],
  init(g) {
    const C = 48, OX = 25, OY = 50;
    let grid = [], fixed = [], sel = null, errs = 0, time = 0, done = false;
    // توليد شبكة صحيحة عبر نمط أساسي ثم خلطه
    const pat = (r, c) => (3 * (r % 3) + Math.floor(r / 3) + c) % 9;
    const sh = a => a.sort(() => Math.random() - .5);
    const rBase = [0, 1, 2];
    const rows = sh(rBase.slice()).flatMap(b => sh(rBase.slice()).map(r => b * 3 + r));
    const cols = sh(rBase.slice()).flatMap(b => sh(rBase.slice()).map(c => b * 3 + c));
    const nums = sh([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const sol = rows.map(r => cols.map(c => nums[pat(r, c)]));
    grid = sol.map(r => r.slice());
    let holes = 44;
    while (holes > 0) {
      const r = g.randInt(0, 8), c = g.randInt(0, 8);
      if (grid[r][c]) { grid[r][c] = 0; holes--; }
    }
    fixed = grid.map(r => r.map(v => v !== 0));
    g.setLabel('أخطاء: <b>٠</b>');
    function valid(r, c, v) {
      for (let i = 0; i < 9; i++) {
        if (i !== c && grid[r][i] === v) return false;
        if (i !== r && grid[i][c] === v) return false;
      }
      const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
      for (let a = br; a < br + 3; a++) for (let b = bc; b < bc + 3; b++)
        if ((a !== r || b !== c) && grid[a][b] === v) return false;
      return true;
    }
    function complete() {
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
        if (!grid[r][c] || !valid(r, c, grid[r][c])) return false;
      }
      return true;
    }
    function put(v) {
      if (!sel || fixed[sel.r][sel.c] || done) return;
      grid[sel.r][sel.c] = v;
      if (v && !valid(sel.r, sel.c, v)) { errs++; g.setLabel('أخطاء: <b>' + AR_NUM(errs) + '</b>'); g.sfx.bad(); }
      else g.sfx.click();
      if (complete()) {
        done = true;
        g.setScore(Math.max(100, 2000 - errs * 100 - Math.floor(time) * 2));
        g.win('حللت السودوكو! 🎉', `في ${Math.floor(time)} ثانية بـ ${errs} أخطاء`);
      }
    }
    return {
      pointerdown(x, y) {
        if (y > OY + 9 * C + 10) {
          const i = Math.floor((x - 25) / 46);
          if (i >= 0 && i < 10) put(i === 9 ? 0 : i + 1);
          return;
        }
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r >= 0 && c >= 0 && r < 9 && c < 9) sel = { r, c };
      },
      keydown(k) {
        if (k >= '1' && k <= '9') put(+k);
        if (k === 'Backspace' || k === 'Delete' || k === '0') put(0);
        if (sel) {
          if (k === 'ArrowUp') sel.r = Math.max(0, sel.r - 1);
          if (k === 'ArrowDown') sel.r = Math.min(8, sel.r + 1);
          if (k === 'ArrowLeft') sel.c = Math.min(8, sel.c + 1);
          if (k === 'ArrowRight') sel.c = Math.max(0, sel.c - 1);
        }
      },
      update(dt) { if (!done) time += dt; },
      draw() {
        g.clear('#151b2e');
        g.text('⏱️ ' + AR_NUM(Math.floor(time)) + ' ثانية', 235, 28, { size: 14, color: '#a6acd0' });
        g.rrect(OX - 4, OY - 4, 9 * C + 8, 9 * C + 8, 6, '#e8ecf8');
        for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
          const x = OX + c * C, y = OY + r * C;
          const isSel = sel && sel.r === r && sel.c === c;
          const same = sel && (sel.r === r || sel.c === c ||
            (Math.floor(sel.r / 3) === Math.floor(r / 3) && Math.floor(sel.c / 3) === Math.floor(c / 3)));
          g.rect(x, y, C - 1, C - 1, isSel ? '#c7b6ff' : same ? '#dfe4f5' : '#f4f6fc');
          const v = grid[r][c];
          if (v) {
            const bad = !valid(r, c, v);
            g.text(String(v), x + C / 2 - 0.5, y + C / 2, {
              size: 26, color: bad ? '#dc2626' : fixed[r][c] ? '#111827' : '#4338ca'
            });
          }
        }
        for (let i = 0; i <= 9; i++) {
          const w = i % 3 === 0 ? 3 : 1;
          g.line(OX + i * C - .5, OY, OX + i * C - .5, OY + 9 * C, '#0f172a', w);
          g.line(OX, OY + i * C - .5, OX + 9 * C, OY + i * C - .5, '#0f172a', w);
        }
        for (let i = 0; i < 10; i++) {
          const x = 25 + i * 46;
          g.rrect(x, OY + 9 * C + 14, 42, 42, 8, i === 9 ? '#f87171' : '#2a3050');
          g.text(i === 9 ? '⌫' : AR_NUM(i + 1), x + 21, OY + 9 * C + 35, { size: 20, color: '#fff' });
        }
      }
    };
  }
});
