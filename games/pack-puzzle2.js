/* ================= الحزمة ٦: ألغاز منطقية =================
   sokoban · maze · lights · pipes · hanoi · flood
============================================================ */

/* ---------------- 📦 دفع الصناديق ---------------- */
defineGame('sokoban', {
  size: [520, 480],
  init(g) {
    /* # جدار · . هدف · $ صندوق · @ لاعب · * صندوق على هدف */
    const LEVELS = [
      ['#######',
       '#..@..#',
       '#.$#$.#',
       '#..#..#',
       '#.....#',
       '#..##.#',
       '#######'].map(r => r.split('')),
      ['########',
       '#......#',
       '#.$..$.#',
       '#..##..#',
       '#..@...#',
       '#......#',
       '########'].map(r => r.split('')),
      ['#########',
       '#...#...#',
       '#.$...$.#',
       '#..###..#',
       '#...@...#',
       '#.$...$.#',
       '#...#...#',
       '#########'].map(r => r.split('')),
    ];
    const GOALS = [
      [[5, 1], [5, 5]],
      [[1, 1], [1, 6]],
      [[1, 1], [1, 7], [6, 1], [6, 7]],
    ];
    let lvl = 0, map, goals, px, py, moves = 0, pushes = 0;
    function load(n) {
      map = LEVELS[n].map(r => r.slice());
      goals = GOALS[n].map(a => a.slice());
      map.forEach((row, r) => row.forEach((ch, c) => { if (ch === '@') { px = c; py = r; map[r][c] = '.'; } }));
      moves = pushes = 0;
      g.setLabel('المرحلة <b>' + AR_NUM(n + 1) + '</b>/٣');
    }
    load(0);
    const isGoal = (c, r) => goals.some(([gr, gc]) => gr === r && gc === c);
    const at = (c, r) => (map[r] && map[r][c]) || '#';
    function move(dc, dr) {
      const nc = px + dc, nr = py + dr;
      const t = at(nc, nr);
      if (t === '#') return;
      if (t === '$') {
        const bc = nc + dc, br = nr + dr;
        if (at(bc, br) === '#' || at(bc, br) === '$') return;
        map[nr][nc] = '.'; map[br][bc] = '$'; pushes++;
        g.sfx.click();
      } else g.sfx.click();
      px = nc; py = nr; moves++;
      const win = goals.every(([r, c]) => map[r][c] === '$');
      if (win) {
        g.sfx.win();
        g.setScore((lvl + 1) * 500 - moves * 3);
        if (lvl < LEVELS.length - 1) { lvl++; setTimeout(() => load(lvl), 500); }
        else g.win('أنهيت كل المراحل! 📦', `بمجموع ${moves} حركة`);
      }
    }
    return {
      keydown(k) {
        if (k === 'ArrowUp' || k === 'w') move(0, -1);
        if (k === 'ArrowDown' || k === 's') move(0, 1);
        if (k === 'ArrowLeft' || k === 'a') move(-1, 0);
        if (k === 'ArrowRight' || k === 'd') move(1, 0);
        if (k === 'r') load(lvl);
      },
      pointerdown(x, y) {
        const C = 56, OX = (520 - map[0].length * C) / 2, OY = (400 - map.length * C) / 2 + 60;
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        const dc = c - px, dr = r - py;
        if (Math.abs(dc) > Math.abs(dr)) move(Math.sign(dc), 0); else move(0, Math.sign(dr));
      },
      update() {},
      draw() {
        g.clear('#161d31');
        const C = 56, OX = (520 - map[0].length * C) / 2, OY = (400 - map.length * C) / 2 + 60;
        g.text('ادفع الصناديق 📦 إلى النقاط 🎯', 260, 28, { size: 15, color: '#a6acd0' });
        map.forEach((row, r) => row.forEach((ch, c) => {
          const x = OX + c * C, y = OY + r * C;
          if (ch === '#') { g.rrect(x + 1, y + 1, C - 2, C - 2, 5, '#4b5488'); g.rrect(x + 5, y + 5, C - 10, C - 10, 4, '#3b4472'); }
          else {
            g.rect(x + 1, y + 1, C - 2, C - 2, '#1e2740');
            if (isGoal(c, r)) g.img('🎯', x + C / 2, y + C / 2, 26);
            if (ch === '$') g.img(isGoal(c, r) ? '✅' : '📦', x + C / 2, y + C / 2, 38);
          }
        }));
        g.img('🧍', OX + px * C + C / 2, OY + py * C + C / 2, 36);
        g.text('حركات: ' + AR_NUM(moves) + ' · اضغط R لإعادة المرحلة', 260, 460, { size: 12, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 🌀 المتاهة ---------------- */
defineGame('maze', {
  size: [520, 520],
  init(g) {
    let lvl = 1, N = 9, cells = [], px = 0, py = 0, time = 0, C = 0, OX = 0, OY = 0, trail = [];
    function build() {
      N = 7 + lvl * 2;
      C = Math.floor(440 / N); OX = (520 - N * C) / 2; OY = 60;
      cells = Array.from({ length: N }, () => Array.from({ length: N }, () => ({ n: 1, e: 1, s: 1, w: 1, v: false })));
      const stack = [[0, 0]]; cells[0][0].v = true;
      while (stack.length) {
        const [r, c] = stack[stack.length - 1];
        const opts = [];
        if (r > 0 && !cells[r - 1][c].v) opts.push(['n', r - 1, c]);
        if (r < N - 1 && !cells[r + 1][c].v) opts.push(['s', r + 1, c]);
        if (c > 0 && !cells[r][c - 1].v) opts.push(['w', r, c - 1]);
        if (c < N - 1 && !cells[r][c + 1].v) opts.push(['e', r, c + 1]);
        if (!opts.length) { stack.pop(); continue; }
        const [d, nr, nc] = g.pick(opts);
        cells[r][c][d] = 0;
        cells[nr][nc][{ n: 's', s: 'n', e: 'w', w: 'e' }[d]] = 0;
        cells[nr][nc].v = true; stack.push([nr, nc]);
      }
      px = 0; py = 0; trail = [];
      g.setLabel('المرحلة <b>' + AR_NUM(lvl) + '</b>');
    }
    build();
    function move(dc, dr) {
      const cell = cells[py][px];
      if (dr === -1 && cell.n) return; if (dr === 1 && cell.s) return;
      if (dc === -1 && cell.w) return; if (dc === 1 && cell.e) return;
      trail.push([px, py]);
      px += dc; py += dr; g.sfx.click();
      if (px === N - 1 && py === N - 1) {
        g.sfx.win();
        g.setScore(lvl * 400 - Math.floor(time) * 2);
        lvl++;
        if (lvl > 5) return g.win('أنهيت كل المتاهات! 🌀', 'في ' + Math.floor(time) + ' ثانية');
        setTimeout(build, 350);
      }
    }
    return {
      keydown(k) {
        if (k === 'ArrowUp' || k === 'w') move(0, -1);
        if (k === 'ArrowDown' || k === 's') move(0, 1);
        if (k === 'ArrowLeft' || k === 'a') move(-1, 0);
        if (k === 'ArrowRight' || k === 'd') move(1, 0);
      },
      pointerdown(x, y) {
        const dc = Math.floor((x - OX) / C) - px, dr = Math.floor((y - OY) / C) - py;
        if (Math.abs(dc) > Math.abs(dr)) move(Math.sign(dc), 0); else move(0, Math.sign(dr));
      },
      update(dt) { time += dt; },
      draw() {
        g.clear('#131a2c');
        g.text('اوصل إلى 🏁 في الزاوية المقابلة', 260, 30, { size: 14, color: '#a6acd0' });
        g.rrect(OX - 5, OY - 5, N * C + 10, N * C + 10, 8, '#1c2440');
        trail.forEach(([c, r]) => g.rect(OX + c * C + 3, OY + r * C + 3, C - 6, C - 6, '#7c5cff22'));
        g.img('🏁', OX + (N - 1) * C + C / 2, OY + (N - 1) * C + C / 2, C * .6);
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const x = OX + c * C, y = OY + r * C, cell = cells[r][c];
          const col = '#8b93c4', w = 2.5;
          if (cell.n) g.line(x, y, x + C, y, col, w);
          if (cell.w) g.line(x, y, x, y + C, col, w);
          if (cell.s) g.line(x, y + C, x + C, y + C, col, w);
          if (cell.e) g.line(x + C, y, x + C, y + C, col, w);
        }
        g.circle(OX + px * C + C / 2, OY + py * C + C / 2, C * .28, '#facc15');
        g.text('⏱️ ' + AR_NUM(Math.floor(time)) + ' ثانية', 260, 505, { size: 13, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 💡 إطفاء الأنوار ---------------- */
defineGame('lights', {
  size: [460, 500],
  init(g) {
    const N = 5, C = 80, OX = 30, OY = 90;
    let b = Array.from({ length: N }, () => Array(N).fill(false));
    let clicks = 0, lvl = 1, done = false;
    function toggle(r, c) {
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, d]) => {
        const rr = r + a, cc = c + d;
        if (rr >= 0 && cc >= 0 && rr < N && cc < N) b[rr][cc] = !b[rr][cc];
      });
    }
    function scramble() {
      b = Array.from({ length: N }, () => Array(N).fill(false));
      const n = 3 + lvl * 2;
      for (let i = 0; i < n; i++) toggle(g.randInt(0, N - 1), g.randInt(0, N - 1));
      if (b.every(r => r.every(v => !v))) toggle(2, 2);
      clicks = 0;
      g.setLabel('المرحلة <b>' + AR_NUM(lvl) + '</b>');
    }
    scramble();
    return {
      pointerdown(x, y) {
        if (done) return;
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r < 0 || c < 0 || r >= N || c >= N) return;
        toggle(r, c); clicks++; g.sfx.click();
        if (b.every(row => row.every(v => !v))) {
          g.sfx.win();
          g.setScore(lvl * 300 - clicks * 5);
          lvl++;
          if (lvl > 6) { done = true; return g.win('أطفأت كل الأنوار! 💡', 'أنهيت المراحل الست'); }
          setTimeout(scramble, 550);
        }
      },
      update() {},
      draw() {
        g.clear('#12182a');
        g.text('أطفئ كل الأنوار — كل ضغطة تقلب الجيران', 230, 34, { size: 14, color: '#a6acd0' });
        g.text('الضغطات: ' + AR_NUM(clicks), 230, 60, { size: 14, color: '#6f76a0' });
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const x = OX + c * C, y = OY + r * C, on = b[r][c];
          g.rrect(x + 4, y + 4, C - 8, C - 8, 12, on ? '#facc15' : '#242c48');
          if (on) { g.alpha(.4); g.circle(x + C / 2, y + C / 2, 30, '#fde68a'); g.alpha(1); }
          g.img(on ? '💡' : '⚫', x + C / 2, y + C / 2, 30);
        }
      }
    };
  }
});

/* ---------------- 🔧 توصيل الأنابيب ---------------- */
defineGame('pipes', {
  size: [480, 520],
  init(g) {
    const N = 6, C = 70, OX = 30, OY = 90;
    /* كل خلية: مصفوفة منافذ [أعلى, يمين, أسفل, يسار] */
    let cells = [], lvl = 1, moves = 0, doneLvl = false;
    function build() {
      // شجرة ممتدة عشوائية تحدد التوصيلات الصحيحة
      const link = Array.from({ length: N }, () => Array.from({ length: N }, () => [0, 0, 0, 0]));
      const vis = Array.from({ length: N }, () => Array(N).fill(false));
      const st = [[0, 0]]; vis[0][0] = true;
      while (st.length) {
        const [r, c] = st[st.length - 1];
        const opts = [];
        if (r > 0 && !vis[r - 1][c]) opts.push([0, r - 1, c, 2]);
        if (c < N - 1 && !vis[r][c + 1]) opts.push([1, r, c + 1, 3]);
        if (r < N - 1 && !vis[r + 1][c]) opts.push([2, r + 1, c, 0]);
        if (c > 0 && !vis[r][c - 1]) opts.push([3, r, c - 1, 1]);
        if (!opts.length) { st.pop(); continue; }
        const [d, nr, nc, od] = g.pick(opts);
        link[r][c][d] = 1; link[nr][nc][od] = 1;
        vis[nr][nc] = true; st.push([nr, nc]);
      }
      cells = link.map(row => row.map(p => ({ p, rot: g.randInt(0, 3) })));
      moves = 0; doneLvl = false;
      g.setLabel('المرحلة <b>' + AR_NUM(lvl) + '</b>');
    }
    build();
    const ports = cell => {
      const out = [0, 0, 0, 0];
      for (let i = 0; i < 4; i++) if (cell.p[i]) out[(i + cell.rot) % 4] = 1;
      return out;
    };
    function connected() {
      const seen = Array.from({ length: N }, () => Array(N).fill(false));
      const st = [[0, 0]]; seen[0][0] = true; let n = 1;
      while (st.length) {
        const [r, c] = st.pop(), p = ports(cells[r][c]);
        const nb = [[0, r - 1, c, 2], [1, r, c + 1, 3], [2, r + 1, c, 0], [3, r, c - 1, 1]];
        nb.forEach(([d, nr, nc, od]) => {
          if (!p[d] || nr < 0 || nc < 0 || nr >= N || nc >= N || seen[nr][nc]) return;
          if (!ports(cells[nr][nc])[od]) return;
          seen[nr][nc] = true; n++; st.push([nr, nc]);
        });
      }
      return { seen, all: n === N * N };
    }
    return {
      pointerdown(x, y) {
        if (doneLvl) return;
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r < 0 || c < 0 || r >= N || c >= N) return;
        cells[r][c].rot = (cells[r][c].rot + 1) % 4; moves++; g.sfx.click();
        if (connected().all) {
          doneLvl = true; g.sfx.win();
          g.setScore(lvl * 400 - moves * 4);
          lvl++;
          if (lvl > 4) return g.win('وصّلت كل الأنابيب! 🔧', 'أحسنت، أنهيت المراحل');
          setTimeout(build, 700);
        }
      },
      update() {},
      draw() {
        g.clear('#111828');
        g.text('أدر الأنابيب لتوصيلها كلها بالمصدر 💧', 240, 34, { size: 14, color: '#a6acd0' });
        g.text('اللمسات: ' + AR_NUM(moves), 240, 60, { size: 13, color: '#6f76a0' });
        const st = connected();
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const x = OX + c * C, y = OY + r * C, cx = x + C / 2, cy = y + C / 2;
          const live = st.seen[r][c];
          g.rrect(x + 2, y + 2, C - 4, C - 4, 8, live ? '#173a4d' : '#1b2138');
          const p = ports(cells[r][c]);
          const col = live ? '#38bdf8' : '#6b7398';
          if (p[0]) g.line(cx, cy, cx, y + 4, col, 8);
          if (p[1]) g.line(cx, cy, x + C - 4, cy, col, 8);
          if (p[2]) g.line(cx, cy, cx, y + C - 4, col, 8);
          if (p[3]) g.line(cx, cy, x + 4, cy, col, 8);
          g.circle(cx, cy, 7, live ? '#7dd3fc' : '#8b93c4');
          if (r === 0 && c === 0) g.img('💧', cx, cy, 24);
        }
      }
    };
  }
});

/* ---------------- 🗼 أبراج هانوي ---------------- */
defineGame('hanoi', {
  size: [560, 420],
  init(g) {
    let n = 3, pegs = [[], [], []], sel = null, moves = 0, done = false;
    function build() {
      pegs = [[], [], []];
      for (let i = n; i >= 1; i--) pegs[0].push(i);
      moves = 0; sel = null; done = false;
      g.setLabel('الأقراص: <b>' + AR_NUM(n) + '</b> · الأقل: <b>' + AR_NUM(Math.pow(2, n) - 1) + '</b>');
    }
    build();
    const COL = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#c084fc', '#f472b6'];
    return {
      pointerdown(x) {
        if (done) return;
        const p = g.clamp(Math.floor(x / (560 / 3)), 0, 2);
        if (sel === null) { if (pegs[p].length) { sel = p; g.sfx.click(); } return; }
        if (sel === p) { sel = null; return; }
        const d = pegs[sel][pegs[sel].length - 1], t = pegs[p][pegs[p].length - 1];
        if (t && t < d) { g.sfx.bad(); sel = null; return; }
        pegs[p].push(pegs[sel].pop()); sel = null; moves++; g.sfx.pick();
        if (pegs[2].length === n) {
          const min = Math.pow(2, n) - 1;
          g.setScore(Math.max(50, n * 300 - (moves - min) * 20));
          if (n < 6) {
            g.sfx.win(); n++;
            setTimeout(build, 800);
          } else { done = true; g.win('عبقري! أنهيت ٦ أقراص 🗼', 'بمجموع ' + moves + ' حركة'); }
        }
      },
      update() {},
      draw() {
        g.clear('#141b2d');
        g.text('انقل كل الأقراص إلى العمود الأيسر', 280, 30, { size: 15, color: '#a6acd0' });
        g.text('الحركات: ' + AR_NUM(moves), 280, 56, { size: 14, color: '#6f76a0' });
        g.rect(40, 340, 480, 12, '#4b5488');
        for (let p = 0; p < 3; p++) {
          const cx = 560 / 3 * p + 560 / 6;
          g.rect(cx - 5, 130, 10, 212, sel === p ? '#facc15' : '#6b7398');
          if (p === 2) g.text('🎯', cx, 118, { size: 20 });
          pegs[p].forEach((d, i) => {
            const w = 40 + d * 26, y = 320 - i * 26;
            g.rrect(cx - w / 2, y, w, 22, 6, COL[d - 1]);
            g.text(AR_NUM(d), cx, y + 11, { size: 14, color: '#1f2937' });
          });
        }
        g.text('انقر العمود لالتقاط قرص ثم انقر عمودًا آخر لوضعه', 280, 396, { size: 12, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 🎨 فيضان الألوان ---------------- */
defineGame('flood', {
  size: [480, 540],
  init(g) {
    const N = 14, C = 30, OX = 30, OY = 60;
    const COL = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#06b6d4'];
    let b = [], left = 24, done = false;
    for (let r = 0; r < N; r++) { b[r] = []; for (let c = 0; c < N; c++) b[r][c] = g.randInt(0, 5); }
    g.setLabel('محاولات: <b>٢٤</b>');
    function region() {
      const seen = Array.from({ length: N }, () => Array(N).fill(false));
      const col = b[0][N - 1], st = [[0, N - 1]]; seen[0][N - 1] = true; let n = 1;
      while (st.length) {
        const [r, c] = st.pop();
        [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([a, d]) => {
          if (a < 0 || d < 0 || a >= N || d >= N || seen[a][d] || b[a][d] !== col) return;
          seen[a][d] = true; n++; st.push([a, d]);
        });
      }
      return { seen, n };
    }
    function play(col) {
      if (done) return;
      if (col === b[0][N - 1]) return;
      const { seen } = region();
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (seen[r][c]) b[r][c] = col;
      left--; g.sfx.click();
      const now = region();
      g.setScore(now.n * 5 + left * 20);
      g.setLabel('محاولات: <b>' + AR_NUM(left) + '</b>');
      if (now.n === N * N) { done = true; g.sfx.win(); return g.win('وحّدت اللوحة! 🎨', 'تبقّى لديك ' + left + ' محاولة'); }
      if (left <= 0) { done = true; return g.over('نفدت المحاولات!', 'غطيت ' + Math.round(now.n / (N * N) * 100) + '% من اللوحة'); }
    }
    return {
      pointerdown(x, y) {
        if (y > OY + N * C + 20) {
          const i = Math.floor((x - 40) / 68);
          if (i >= 0 && i < 6) play(i);
        }
      },
      update() {},
      draw() {
        g.clear('#131a2c');
        g.text('ابدأ من الزاوية العليا اليمنى ووحّد كل الألوان', 240, 30, { size: 13.5, color: '#a6acd0' });
        const st = region();
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          g.rect(OX + c * C, OY + r * C, C - 1, C - 1, COL[b[r][c]]);
          if (st.seen[r][c]) { g.alpha(.25); g.rect(OX + c * C, OY + r * C, C - 1, C - 1, '#fff'); g.alpha(1); }
        }
        g.srect(OX + (N - 1) * C - 1, OY - 1, C, C, '#fff', 2);
        for (let i = 0; i < 6; i++) {
          const x = 40 + i * 68;
          g.rrect(x, OY + N * C + 26, 58, 52, 12, COL[i]);
          if (i === b[0][N - 1]) g.srect(x - 3, OY + N * C + 23, 64, 58, '#fff', 3);
        }
        g.text('نسبة التغطية: ' + AR_NUM(Math.round(st.n / (N * N) * 100)) + '%', 240, 52, { size: 13, color: '#6f76a0' });
      }
    };
  }
});
