/* ================= الحزمة ٧: ألعاب لوحية =================
   xo · connect4 · checkers · reversi · dots · gomoku
=========================================================== */

/* ---------------- ⭕ إكس أو ---------------- */
defineGame('xo', {
  size: [420, 500],
  init(g) {
    const C = 120, OX = 30, OY = 90;
    let b = Array(9).fill(0), turn = 1, over = false, wins = 0, losses = 0, msg = 'دورك — أنت ⭕';
    const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const winner = s => { for (const l of LINES) if (s[l[0]] && s[l[0]] === s[l[1]] && s[l[1]] === s[l[2]]) return s[l[0]]; return s.every(v => v) ? 3 : 0; };
    function minimax(s, me, depth) {
      const w = winner(s);
      if (w === 2) return 10 - depth;
      if (w === 1) return depth - 10;
      if (w === 3) return 0;
      let best = me ? -99 : 99;
      for (let i = 0; i < 9; i++) {
        if (s[i]) continue;
        s[i] = me ? 2 : 1;
        const v = minimax(s, !me, depth + 1);
        s[i] = 0;
        best = me ? Math.max(best, v) : Math.min(best, v);
      }
      return best;
    }
    function aiMove() {
      let bi = -1, bv = -99;
      for (let i = 0; i < 9; i++) {
        if (b[i]) continue;
        b[i] = 2; const v = minimax(b, false, 0); b[i] = 0;
        if (v > bv) { bv = v; bi = i; }
      }
      if (bi >= 0) b[bi] = 2;
      g.sfx.click();
      check();
    }
    function check() {
      const w = winner(b);
      if (!w) { turn = turn === 1 ? 2 : 1; msg = turn === 1 ? 'دورك — أنت ⭕' : 'يفكّر الكمبيوتر…'; return; }
      over = true;
      if (w === 1) { wins++; msg = 'فزت! 🎉'; g.setScore(wins * 100); g.sfx.win(); }
      else if (w === 2) { losses++; msg = 'فاز الكمبيوتر 🤖'; g.sfx.lose(); }
      else { msg = 'تعادل 🤝'; g.sfx.bad(); }
      g.setLabel(`فوز: <b>${AR_NUM(wins)}</b> · خسارة: <b>${AR_NUM(losses)}</b>`);
      setTimeout(() => { b = Array(9).fill(0); over = false; turn = 1; msg = 'دورك — أنت ⭕'; }, 1400);
    }
    g.setLabel('فوز: <b>٠</b> · خسارة: <b>٠</b>');
    return {
      pointerdown(x, y) {
        if (over || turn !== 1) return;
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r < 0 || c < 0 || r > 2 || c > 2) return;
        const i = r * 3 + c;
        if (b[i]) return;
        b[i] = 1; g.sfx.pick(); check();
        if (!over && turn === 2) setTimeout(aiMove, 420);
      },
      update() {},
      draw() {
        g.clear('#141b2d');
        g.text(msg, 210, 44, { size: 19, color: '#fff' });
        g.rrect(OX - 6, OY - 6, 3 * C + 12, 3 * C + 12, 12, '#212a48');
        for (let i = 0; i < 9; i++) {
          const x = OX + (i % 3) * C, y = OY + Math.floor(i / 3) * C;
          g.rrect(x + 4, y + 4, C - 8, C - 8, 10, '#1b2340');
          if (b[i] === 1) { g.scircle(x + C / 2, y + C / 2, 34, '#22d39a', 9); }
          if (b[i] === 2) {
            g.line(x + 26, y + 26, x + C - 26, y + C - 26, '#f87171', 9);
            g.line(x + C - 26, y + 26, x + 26, y + C - 26, '#f87171', 9);
          }
        }
        g.text('أنت ⭕ ضد الكمبيوتر ✖️ (لا يُهزم!)', 210, 470, { size: 13, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 🔴 أربعة على التوالي ---------------- */
defineGame('connect4', {
  size: [560, 520],
  init(g) {
    const COLS = 7, ROWS = 6, C = 74, OX = 21, OY = 70;
    let b = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    let turn = 1, over = false, msg = 'دورك — الأحمر', anim = null, wins = 0;
    function drop(col, p) {
      for (let r = ROWS - 1; r >= 0; r--) if (!b[r][col]) { b[r][col] = p; return r; }
      return -1;
    }
    function win(s, p) {
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (s[r][c] !== p) continue;
        for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
          let n = 0;
          for (let k = 0; k < 4; k++) {
            const rr = r + dr * k, cc = c + dc * k;
            if (rr < 0 || cc < 0 || rr >= ROWS || cc >= COLS || s[rr][cc] !== p) break;
            n++;
          }
          if (n === 4) return true;
        }
      }
      return false;
    }
    function score(s, p) {
      let v = 0;
      const o = p === 1 ? 2 : 1;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++)
        for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
          let mine = 0, theirs = 0, valid = true;
          for (let k = 0; k < 4; k++) {
            const rr = r + dr * k, cc = c + dc * k;
            if (rr < 0 || cc < 0 || rr >= ROWS || cc >= COLS) { valid = false; break; }
            if (s[rr][cc] === p) mine++; else if (s[rr][cc] === o) theirs++;
          }
          if (!valid) continue;
          if (mine && !theirs) v += [0, 1, 8, 60][mine];
          if (theirs && !mine) v -= [0, 1, 10, 75][theirs];
        }
      for (let r = 0; r < ROWS; r++) if (s[r][3] === p) v += 3;
      return v;
    }
    function nega(s, p, depth, a, bta) {
      if (win(s, 2)) return 10000 - (4 - depth);
      if (win(s, 1)) return -10000 + (4 - depth);
      if (!depth || s[0].every(v => v)) return score(s, 2);
      let best = -1e9;
      for (const c of [3, 2, 4, 1, 5, 0, 6]) {
        if (s[0][c]) continue;
        let r = -1;
        for (let i = ROWS - 1; i >= 0; i--) if (!s[i][c]) { r = i; break; }
        s[r][c] = p;
        const v = -nega(s, p === 1 ? 2 : 1, depth - 1, -bta, -a);
        s[r][c] = 0;
        if (v > best) best = v;
        if (best > a) a = best;
        if (a >= bta) break;
      }
      return best;
    }
    function ai() {
      let bc = 3, bv = -1e9;
      for (const c of [3, 2, 4, 1, 5, 0, 6]) {
        if (b[0][c]) continue;
        let r = -1; for (let i = ROWS - 1; i >= 0; i--) if (!b[i][c]) { r = i; break; }
        b[r][c] = 2;
        const v = -nega(b, 1, 3, -1e9, 1e9);
        b[r][c] = 0;
        if (v > bv) { bv = v; bc = c; }
      }
      place(bc, 2);
    }
    function place(col, p) {
      const r = drop(col, p);
      if (r < 0) return;
      g.sfx.click();
      if (win(b, p)) {
        over = true;
        if (p === 1) { wins++; g.setScore(wins * 100); msg = 'فزت! 🎉'; g.sfx.win(); }
        else { msg = 'فاز الكمبيوتر 🤖'; g.sfx.lose(); }
        setTimeout(reset, 1800); return;
      }
      if (b[0].every(v => v)) { over = true; msg = 'تعادل 🤝'; setTimeout(reset, 1600); return; }
      turn = p === 1 ? 2 : 1;
      msg = turn === 1 ? 'دورك — الأحمر' : 'يفكّر الكمبيوتر…';
      if (turn === 2) setTimeout(ai, 380);
    }
    function reset() {
      b = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
      turn = 1; over = false; msg = 'دورك — الأحمر';
    }
    g.setLabel('انتصاراتك: <b>٠</b>');
    return {
      pointerdown(x) {
        if (over || turn !== 1) return;
        const c = Math.floor((x - OX) / C);
        if (c < 0 || c >= COLS || b[0][c]) return;
        place(c, 1);
        g.setLabel('انتصاراتك: <b>' + AR_NUM(wins) + '</b>');
      },
      update() {},
      draw() {
        g.clear('#0f1729');
        g.text(msg, 280, 38, { size: 18, color: '#fff' });
        g.rrect(OX - 8, OY - 8, COLS * C + 16, ROWS * C + 16, 14, '#2653a8');
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const x = OX + c * C + C / 2, y = OY + r * C + C / 2;
          const v = b[r][c];
          g.circle(x, y, C / 2 - 7, v === 1 ? '#ef4444' : v === 2 ? '#facc15' : '#122043');
          if (v) { g.alpha(.28); g.circle(x - 8, y - 9, 8, '#fff'); g.alpha(1); }
        }
        g.text('أنت 🔴 · الكمبيوتر 🟡 — انقر أعلى العمود', 280, 500, { size: 13, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- ⚫ الداما ---------------- */
defineGame('checkers', {
  size: [520, 560],
  init(g) {
    const N = 8, C = 60, OX = 20, OY = 60;
    /* 0 فارغ · 1 لاعب · 2 كمبيوتر · 3/4 ملوك */
    let b = [], sel = null, turn = 1, msg = 'دورك — القطع الفاتحة', over = false;
    function init() {
      b = Array.from({ length: N }, () => Array(N).fill(0));
      for (let r = 0; r < 3; r++) for (let c = 0; c < N; c++) if ((r + c) % 2) b[r][c] = 2;
      for (let r = 5; r < N; r++) for (let c = 0; c < N; c++) if ((r + c) % 2) b[r][c] = 1;
    }
    init();
    const own = (v, p) => p === 1 ? (v === 1 || v === 3) : (v === 2 || v === 4);
    const king = v => v === 3 || v === 4;
    function moves(p, onlyJumps) {
      const out = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (!own(b[r][c], p)) continue;
        const dirs = king(b[r][c]) ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : (p === 1 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);
        dirs.forEach(([dr, dc]) => {
          const r1 = r + dr, c1 = c + dc, r2 = r + dr * 2, c2 = c + dc * 2;
          if (r2 >= 0 && c2 >= 0 && r2 < N && c2 < N && b[r2][c2] === 0 && b[r1][c1] && !own(b[r1][c1], p))
            out.push({ r, c, tr: r2, tc: c2, jump: [r1, c1] });
          else if (!onlyJumps && r1 >= 0 && c1 >= 0 && r1 < N && c1 < N && b[r1][c1] === 0)
            out.push({ r, c, tr: r1, tc: c1 });
        });
      }
      const jumps = out.filter(m => m.jump);
      return jumps.length ? jumps : (onlyJumps ? [] : out);
    }
    function apply(m, p) {
      b[m.tr][m.tc] = b[m.r][m.c]; b[m.r][m.c] = 0;
      if (m.jump) { b[m.jump[0]][m.jump[1]] = 0; g.sfx.pick(); } else g.sfx.click();
      if (p === 1 && m.tr === 0 && b[m.tr][m.tc] === 1) b[m.tr][m.tc] = 3;
      if (p === 2 && m.tr === N - 1 && b[m.tr][m.tc] === 2) b[m.tr][m.tc] = 4;
      // قفزة متتابعة
      if (m.jump) {
        const more = moves(p, true).filter(x => x.r === m.tr && x.c === m.tc);
        if (more.length) return more;
      }
      return null;
    }
    function count(p) { let n = 0; b.forEach(r => r.forEach(v => { if (own(v, p)) n++; })); return n; }
    function endTurn(p) {
      g.setScore((12 - count(2)) * 50);
      g.setLabel(`أنت <b>${AR_NUM(count(1))}</b> — <b>${AR_NUM(count(2))}</b> الخصم`);
      if (!count(2)) { over = true; return g.win('التهمت كل قطع الخصم! 🏆', 'فوز ساحق'); }
      if (!count(1)) { over = true; return g.over('خسرت كل قطعك', 'حاول مرة أخرى'); }
      turn = p === 1 ? 2 : 1;
      if (!moves(turn).length) {
        over = true;
        return turn === 1 ? g.over('لا توجد حركات متاحة لك', 'خسرت الجولة') : g.win('حاصرت الخصم! 🏆', 'لا حركات لديه');
      }
      msg = turn === 1 ? 'دورك — القطع الفاتحة' : 'يفكّر الكمبيوتر…';
      if (turn === 2) setTimeout(ai, 520);
    }
    function ai() {
      let ms = moves(2);
      if (!ms.length) return endTurn(2);
      ms.sort((a, x) => {
        const sa = (a.jump ? 100 : 0) + a.tr * 2 + (a.tc > 1 && a.tc < 6 ? 2 : 0);
        const sx = (x.jump ? 100 : 0) + x.tr * 2 + (x.tc > 1 && x.tc < 6 ? 2 : 0);
        return sx - sa + (Math.random() - .5) * 4;
      });
      let m = ms[0], chain = apply(m, 2);
      const step = () => {
        if (!chain) return endTurn(2);
        const nm = chain[0];
        chain = apply(nm, 2);
        setTimeout(step, 380);
      };
      setTimeout(step, 380);
    }
    g.setLabel('أنت <b>١٢</b> — <b>١٢</b> الخصم');
    let chainPos = null;
    return {
      pointerdown(x, y) {
        if (over || turn !== 1) return;
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r < 0 || c < 0 || r >= N || c >= N) return;
        const ms = moves(1).filter(m => !chainPos || (m.r === chainPos[0] && m.c === chainPos[1]));
        if (sel) {
          const m = ms.find(m => m.r === sel[0] && m.c === sel[1] && m.tr === r && m.tc === c);
          if (m) {
            const chain = apply(m, 1);
            sel = null;
            if (chain) { chainPos = [m.tr, m.tc]; sel = [m.tr, m.tc]; return; }
            chainPos = null; return endTurn(1);
          }
        }
        if (own(b[r][c], 1) && ms.some(m => m.r === r && m.c === c)) { sel = [r, c]; g.sfx.click(); }
        else sel = null;
      },
      update() {},
      draw() {
        g.clear('#151c2e');
        g.text(msg, 260, 34, { size: 17, color: '#fff' });
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const x = OX + c * C, y = OY + r * C;
          g.rect(x, y, C, C, (r + c) % 2 ? '#7a5230' : '#e8d3ac');
        }
        const ms = turn === 1 && !over ? moves(1).filter(m => !chainPos || (m.r === chainPos[0] && m.c === chainPos[1])) : [];
        if (sel) ms.filter(m => m.r === sel[0] && m.c === sel[1]).forEach(m =>
          g.circle(OX + m.tc * C + C / 2, OY + m.tr * C + C / 2, 13, '#22d39a99'));
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const v = b[r][c]; if (!v) continue;
          const x = OX + c * C + C / 2, y = OY + r * C + C / 2;
          g.circle(x, y, 23, own(v, 1) ? '#f1f5f9' : '#1f2937');
          g.circle(x, y, 18, own(v, 1) ? '#cbd5e1' : '#111827');
          if (king(v)) g.text('♛', x, y + 1, { size: 20, color: own(v, 1) ? '#b45309' : '#facc15' });
        }
        if (sel) g.srect(OX + sel[1] * C, OY + sel[0] * C, C, C, '#facc15', 3);
        g.text('التقاط القطع إجباري عند توفره', 260, 548, { size: 12, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- ⚪ أوثيلو ---------------- */
defineGame('reversi', {
  size: [520, 560],
  init(g) {
    const N = 8, C = 60, OX = 20, OY = 70;
    let b = [], turn = 1, over = false, msg = 'دورك — الأسود';
    const W = [[120, -20, 20, 5, 5, 20, -20, 120], [-20, -40, -5, -5, -5, -5, -40, -20],
               [20, -5, 15, 3, 3, 15, -5, 20], [5, -5, 3, 3, 3, 3, -5, 5],
               [5, -5, 3, 3, 3, 3, -5, 5], [20, -5, 15, 3, 3, 15, -5, 20],
               [-20, -40, -5, -5, -5, -5, -40, -20], [120, -20, 20, 5, 5, 20, -20, 120]];
    b = Array.from({ length: N }, () => Array(N).fill(0));
    b[3][3] = b[4][4] = 2; b[3][4] = b[4][3] = 1;
    function flips(r, c, p, s) {
      s = s || b;
      if (s[r][c]) return [];
      const out = [];
      for (const [dr, dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
        const line = [];
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && cc >= 0 && rr < N && cc < N && s[rr][cc] && s[rr][cc] !== p) {
          line.push([rr, cc]); rr += dr; cc += dc;
        }
        if (line.length && rr >= 0 && cc >= 0 && rr < N && cc < N && s[rr][cc] === p) out.push(...line);
      }
      return out;
    }
    const legal = (p, s) => {
      const out = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
        if (flips(r, c, p, s).length) out.push([r, c]);
      return out;
    };
    function counts() {
      let a = 0, x = 0;
      b.forEach(r => r.forEach(v => { if (v === 1) a++; if (v === 2) x++; }));
      return [a, x];
    }
    function play(r, c, p) {
      const f = flips(r, c, p);
      if (!f.length) return false;
      b[r][c] = p; f.forEach(([a, d]) => b[a][d] = p);
      g.sfx.click();
      const [me, op] = counts();
      g.setScore(me);
      g.setLabel(`أنت <b>${AR_NUM(me)}</b> — <b>${AR_NUM(op)}</b> الخصم`);
      next(p === 1 ? 2 : 1);
      return true;
    }
    function next(p) {
      if (legal(p).length) {
        turn = p; msg = p === 1 ? 'دورك — الأسود' : 'يفكّر الكمبيوتر…';
        if (p === 2) setTimeout(ai, 480);
        return;
      }
      if (legal(p === 1 ? 2 : 1).length) {
        msg = (p === 1 ? 'لا حركات لك — دور الكمبيوتر' : 'لا حركات للكمبيوتر — دورك');
        turn = p === 1 ? 2 : 1;
        if (turn === 2) setTimeout(ai, 700);
        return;
      }
      over = true;
      const [me, op] = counts();
      if (me > op) g.win(`فزت ${me} - ${op}! 🏆`, 'أحسنت اللعب');
      else if (me < op) g.over(`خسرت ${me} - ${op}`, 'حاول مرة أخرى');
      else g.over('تعادل! 🤝', `${me} - ${op}`);
    }
    function ai() {
      const ms = legal(2);
      if (!ms.length) return next(1);
      let best = ms[0], bv = -1e9;
      ms.forEach(([r, c]) => {
        const f = flips(r, c, 2);
        const v = W[r][c] + f.length * 2 - legal(1).length;
        if (v > bv) { bv = v; best = [r, c]; }
      });
      play(best[0], best[1], 2);
    }
    g.setLabel('أنت <b>٢</b> — <b>٢</b> الخصم');
    return {
      pointerdown(x, y) {
        if (over || turn !== 1) return;
        const c = Math.floor((x - OX) / C), r = Math.floor((y - OY) / C);
        if (r < 0 || c < 0 || r >= N || c >= N) return;
        if (!play(r, c, 1)) g.sfx.bad();
      },
      update() {},
      draw() {
        g.clear('#111a2b');
        g.text(msg, 260, 36, { size: 17, color: '#fff' });
        g.rrect(OX - 6, OY - 6, N * C + 12, N * C + 12, 8, '#0b3d24');
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const x = OX + c * C, y = OY + r * C;
          g.rect(x + 1, y + 1, C - 2, C - 2, '#14603a');
          const v = b[r][c];
          if (v) {
            g.circle(x + C / 2, y + C / 2, 24, v === 1 ? '#111827' : '#f8fafc');
            g.alpha(.2); g.circle(x + C / 2 - 7, y + C / 2 - 8, 7, '#fff'); g.alpha(1);
          }
        }
        if (turn === 1 && !over) legal(1).forEach(([r, c]) =>
          g.scircle(OX + c * C + C / 2, OY + r * C + C / 2, 12, '#facc1599', 3));
        g.text('اقلب قطع الخصم بمحاصرتها من الطرفين', 260, 548, { size: 12, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- ✏️ النقاط والمربعات ---------------- */
defineGame('dots', {
  size: [480, 540],
  init(g) {
    const N = 5, C = 88, OX = 60, OY = 90;   /* N نقاط => N-1 مربعات */
    let h = Array.from({ length: N }, () => Array(N - 1).fill(0));
    let v = Array.from({ length: N - 1 }, () => Array(N).fill(0));
    let boxes = Array.from({ length: N - 1 }, () => Array(N - 1).fill(0));
    let turn = 1, s1 = 0, s2 = 0, over = false;
    function claim() {
      let got = 0;
      for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) {
        if (boxes[r][c]) continue;
        if (h[r][c] && h[r + 1][c] && v[r][c] && v[r][c + 1]) { boxes[r][c] = turn; got++; }
      }
      if (got) {
        if (turn === 1) s1 += got; else s2 += got;
        g.setScore(s1 * 10); g.sfx.good();
        g.setLabel(`أنت <b>${AR_NUM(s1)}</b> — <b>${AR_NUM(s2)}</b> الخصم`);
      }
      const total = (N - 1) * (N - 1);
      if (s1 + s2 === total) {
        over = true;
        if (s1 > s2) g.win(`فزت ${s1} - ${s2}! 🏆`, 'أحسنت');
        else if (s1 < s2) g.over(`خسرت ${s1} - ${s2}`, 'حاول مرة أخرى');
        else g.over('تعادل 🤝', `${s1} - ${s2}`);
        return;
      }
      if (!got) { turn = turn === 1 ? 2 : 1; if (turn === 2) setTimeout(ai, 480); }
      else if (turn === 2) setTimeout(ai, 480);
    }
    function freeLines() {
      const out = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N - 1; c++) if (!h[r][c]) out.push(['h', r, c]);
      for (let r = 0; r < N - 1; r++) for (let c = 0; c < N; c++) if (!v[r][c]) out.push(['v', r, c]);
      return out;
    }
    function sidesOf(r, c) {
      return (h[r][c] ? 1 : 0) + (h[r + 1][c] ? 1 : 0) + (v[r][c] ? 1 : 0) + (v[r][c + 1] ? 1 : 0);
    }
    function ai() {
      if (over) return;
      const opts = freeLines();
      if (!opts.length) return;
      // أكمل مربعًا إن أمكن، وإلا تجنّب إعطاء الخصم فرصة
      const scoreLine = ([t, r, c]) => {
        if (t === 'h') h[r][c] = 1; else v[r][c] = 1;
        let gain = 0, risk = 0;
        for (let a = 0; a < N - 1; a++) for (let b = 0; b < N - 1; b++) {
          if (boxes[a][b]) continue;
          const s = sidesOf(a, b);
          if (s === 4) gain++; else if (s === 3) risk++;
        }
        if (t === 'h') h[r][c] = 0; else v[r][c] = 0;
        return gain * 10 - risk * 3 + Math.random();
      };
      const best = opts.map(o => [o, scoreLine(o)]).sort((a, b) => b[1] - a[1])[0][0];
      const [t, r, c] = best;
      if (t === 'h') h[r][c] = 2; else v[r][c] = 2;
      g.sfx.click(); claim();
    }
    g.setLabel('أنت <b>٠</b> — <b>٠</b> الخصم');
    return {
      pointerdown(x, y) {
        if (over || turn !== 1) return;
        let best = null, bd = 26;
        for (let r = 0; r < N; r++) for (let c = 0; c < N - 1; c++) {
          if (h[r][c]) continue;
          const d = g.dist(x, y, OX + c * C + C / 2, OY + r * C);
          if (d < bd) { bd = d; best = ['h', r, c]; }
        }
        for (let r = 0; r < N - 1; r++) for (let c = 0; c < N; c++) {
          if (v[r][c]) continue;
          const d = g.dist(x, y, OX + c * C, OY + r * C + C / 2);
          if (d < bd) { bd = d; best = ['v', r, c]; }
        }
        if (!best) return;
        const [t, r, c] = best;
        if (t === 'h') h[r][c] = 1; else v[r][c] = 1;
        g.sfx.click(); claim();
      },
      update() {},
      draw() {
        g.clear('#151b2d');
        g.text(turn === 1 ? 'دورك ✏️' : 'دور الخصم', 240, 40, { size: 18, color: '#fff' });
        for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) {
          if (!boxes[r][c]) continue;
          g.rect(OX + c * C, OY + r * C, C, C, boxes[r][c] === 1 ? '#22d39a33' : '#f8717133');
          g.text(boxes[r][c] === 1 ? 'أنت' : 'خصم', OX + c * C + C / 2, OY + r * C + C / 2,
            { size: 15, color: boxes[r][c] === 1 ? '#22d39a' : '#f87171' });
        }
        for (let r = 0; r < N; r++) for (let c = 0; c < N - 1; c++) {
          const x = OX + c * C, y = OY + r * C;
          g.line(x + 6, y, x + C - 6, y, h[r][c] ? (h[r][c] === 1 ? '#22d39a' : '#f87171') : '#2c3454', 5);
        }
        for (let r = 0; r < N - 1; r++) for (let c = 0; c < N; c++) {
          const x = OX + c * C, y = OY + r * C;
          g.line(x, y + 6, x, y + C - 6, v[r][c] ? (v[r][c] === 1 ? '#22d39a' : '#f87171') : '#2c3454', 5);
        }
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
          g.circle(OX + c * C, OY + r * C, 5.5, '#e5e7eb');
        g.text('انقر بين نقطتين لرسم خط · أكمل مربعًا لتلعب مجددًا', 240, 512, { size: 12, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- ⬤ خمسة على التوالي ---------------- */
defineGame('gomoku', {
  size: [520, 560],
  init(g) {
    const N = 13, C = 38, OX = 25, OY = 60;
    let b = Array.from({ length: N }, () => Array(N).fill(0));
    let turn = 1, over = false, msg = 'دورك — الأسود', last = null;
    function lineLen(r, c, dr, dc, p) {
      let n = 0, rr = r + dr, cc = c + dc;
      while (rr >= 0 && cc >= 0 && rr < N && cc < N && b[rr][cc] === p) { n++; rr += dr; cc += dc; }
      return n;
    }
    function wins(r, c, p) {
      return [[0, 1], [1, 0], [1, 1], [1, -1]].some(([dr, dc]) =>
        1 + lineLen(r, c, dr, dc, p) + lineLen(r, c, -dr, -dc, p) >= 5);
    }
    function cellScore(r, c, p) {
      let s = 0;
      [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(([dr, dc]) => {
        const a = lineLen(r, c, dr, dc, p), bb = lineLen(r, c, -dr, -dc, p);
        const tot = a + bb;
        const openA = (() => { const rr = r + dr * (a + 1), cc = c + dc * (a + 1); return rr >= 0 && cc >= 0 && rr < N && cc < N && !b[rr][cc]; })();
        const openB = (() => { const rr = r - dr * (bb + 1), cc = c - dc * (bb + 1); return rr >= 0 && cc >= 0 && rr < N && cc < N && !b[rr][cc]; })();
        const open = (openA ? 1 : 0) + (openB ? 1 : 0);
        if (tot >= 4) s += 100000;
        else if (tot === 3) s += open === 2 ? 12000 : open === 1 ? 1200 : 0;
        else if (tot === 2) s += open === 2 ? 900 : open === 1 ? 120 : 0;
        else if (tot === 1) s += open === 2 ? 90 : 20;
        else s += 8;
      });
      return s;
    }
    function ai() {
      let best = null, bv = -1;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (b[r][c]) continue;
        let near = false;
        for (let a = -2; a <= 2 && !near; a++) for (let d = -2; d <= 2; d++) {
          const rr = r + a, cc = c + d;
          if (rr >= 0 && cc >= 0 && rr < N && cc < N && b[rr][cc]) { near = true; break; }
        }
        if (!near) continue;
        const v = cellScore(r, c, 2) * 1.05 + cellScore(r, c, 1) + Math.random() * 5;
        if (v > bv) { bv = v; best = [r, c]; }
      }
      if (!best) best = [6, 6];
      place(best[0], best[1], 2);
    }
    function place(r, c, p) {
      b[r][c] = p; last = [r, c]; g.sfx.click();
      if (wins(r, c, p)) {
        over = true;
        if (p === 1) { g.setScore(1000); g.win('خمسة على التوالي! 🏆', 'فوز رائع'); }
        else g.over('فاز الكمبيوتر 🤖', 'حاول مرة أخرى');
        return;
      }
      if (b.every(row => row.every(v => v))) { over = true; return g.over('امتلأ اللوح — تعادل', '🤝'); }
      turn = p === 1 ? 2 : 1;
      msg = turn === 1 ? 'دورك — الأسود' : 'يفكّر الكمبيوتر…';
      if (turn === 2) setTimeout(ai, 350);
    }
    g.setLabel('كوّن <b>٥</b> متتالية');
    return {
      pointerdown(x, y) {
        if (over || turn !== 1) return;
        const c = Math.round((x - OX) / C), r = Math.round((y - OY) / C);
        if (r < 0 || c < 0 || r >= N || c >= N || b[r][c]) return;
        place(r, c, 1);
        g.setScore(b.flat().filter(v => v === 1).length * 10);
      },
      update() {},
      draw() {
        g.clear('#1a1408');
        g.text(msg, 260, 32, { size: 17, color: '#fff' });
        g.rrect(OX - 22, OY - 22, (N - 1) * C + 44, (N - 1) * C + 44, 10, '#c8a165');
        for (let i = 0; i < N; i++) {
          g.line(OX, OY + i * C, OX + (N - 1) * C, OY + i * C, '#5b4426', 1.2);
          g.line(OX + i * C, OY, OX + i * C, OY + (N - 1) * C, '#5b4426', 1.2);
        }
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          if (!b[r][c]) continue;
          const x = OX + c * C, y = OY + r * C;
          g.circle(x, y, 15, b[r][c] === 1 ? '#111827' : '#f8fafc');
          g.alpha(.25); g.circle(x - 4, y - 5, 5, '#fff'); g.alpha(1);
        }
        if (last) g.scircle(OX + last[1] * C, OY + last[0] * C, 18, '#ef4444', 2);
      }
    };
  }
});
