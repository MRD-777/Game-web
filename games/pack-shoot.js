/* ================= الحزمة ٤: تصويب وسرعة =================
   missiles · bubbles · slicer · mole · balloons · aim
=========================================================== */

/* ---------------- 🛰️ الدفاع الصاروخي ---------------- */
defineGame('missiles', {
  size: [640, 460],
  init(g) {
    let cities = [90, 170, 250, 390, 470, 550].map(x => ({ x, alive: true }));
    let enemies = [], blasts = [], wave = 1, score = 0, spawnT = 0, left = 8 + 4, ammo = 14;
    function spawn() {
      const tx = g.pick(cities.filter(c => c.alive).map(c => c.x).concat([320]));
      const sx = g.rand(20, 620);
      const sp = 42 + wave * 7;
      const d = Math.hypot(tx - sx, 400);
      enemies.push({ x: sx, y: 0, vx: (tx - sx) / d * sp, vy: 400 / d * sp, tx });
      left--;
    }
    g.setLabel('الموجة <b>١</b> · صواريخ: <b>١٤</b>');
    function upd() { g.setLabel(`الموجة <b>${AR_NUM(wave)}</b> · صواريخ: <b>${AR_NUM(ammo)}</b>`); }
    return {
      pointerdown(x, y) {
        if (ammo <= 0 || y > 400) return;
        ammo--; upd(); g.sfx.click();
        blasts.push({ x, y, r: 0, max: 52, grow: 1 });
      },
      update(dt) {
        spawnT -= dt;
        if (spawnT <= 0 && left > 0) { spawnT = Math.max(.45, 1.7 - wave * .1); spawn(); }
        enemies.forEach(e => { e.x += e.vx * dt; e.y += e.vy * dt; });
        blasts.forEach(b => {
          if (b.grow > 0) { b.r += 130 * dt; if (b.r >= b.max) b.grow = -1; }
          else b.r -= 90 * dt;
        });
        blasts = blasts.filter(b => b.r > 0);
        for (let i = enemies.length - 1; i >= 0; i--) {
          const e = enemies[i];
          if (blasts.some(b => g.dist(b.x, b.y, e.x, e.y) < b.r)) {
            enemies.splice(i, 1); score += 25 * wave; g.setScore(score); g.sfx.boom();
            blasts.push({ x: e.x, y: e.y, r: 0, max: 40, grow: 1 });
            continue;
          }
          if (e.y > 402) {
            enemies.splice(i, 1); g.sfx.bad();
            blasts.push({ x: e.x, y: 402, r: 0, max: 46, grow: 1 });
            cities.forEach(c => { if (Math.abs(c.x - e.x) < 34) c.alive = false; });
          }
        }
        if (!cities.some(c => c.alive)) return g.over('دُمّرت كل المدن! 💥', 'وصلت للموجة ' + wave);
        if (left <= 0 && !enemies.length) {
          wave++; left = 8 + wave * 4; ammo += 12; score += 100; g.setScore(score);
          cities.forEach(c => { if (!c.alive && Math.random() < .3) c.alive = true; });
          upd(); g.sfx.win();
        }
        if (ammo <= 0 && !blasts.length && enemies.length > 6) { }
      },
      draw() {
        g.clear('#06091a');
        for (let i = 0; i < 50; i++) g.circle((i * 91) % 640, (i * 47) % 380, 1, '#ffffff33');
        g.rect(0, 402, 640, 58, '#1e2a45');
        cities.forEach(c => {
          if (c.alive) { g.img('🏙️', c.x, 424, 32); }
          else g.img('🔥', c.x, 424, 26);
        });
        g.img('🛰️', 320, 424, 30);
        enemies.forEach(e => {
          g.line(e.x - e.vx * .55, e.y - e.vy * .55, e.x, e.y, '#f8717199', 2);
          g.circle(e.x, e.y, 3.4, '#fca5a5');
        });
        blasts.forEach(b => {
          g.alpha(.75); g.circle(b.x, b.y, b.r, `hsl(${40 + b.r * 2} 95% 60%)`); g.alpha(1);
        });
        g.text('انقر لاعتراض الصواريخ', 320, 26, { size: 14, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 🫧 قاذف الفقاعات ---------------- */
defineGame('bubbles', {
  size: [520, 520],
  init(g) {
    const R = 20, COLS = 12, COLORS = ['#f87171', '#60a5fa', '#4ade80', '#facc15', '#c084fc'];
    let grid = [], shot = null, next = 0, cur = 0, ang = -Math.PI / 2, score = 0, drops = 0;
    function rowW(r) { return r % 2 ? COLS - 1 : COLS; }
    function pos(r, c) { return { x: R + c * R * 2 + (r % 2 ? R : 0), y: R + r * 35 }; }
    for (let r = 0; r < 5; r++) { grid[r] = []; for (let c = 0; c < rowW(r); c++) grid[r][c] = g.randInt(0, 4); }
    cur = g.randInt(0, 4); next = g.randInt(0, 4);

    function neighbors(r, c) {
      const odd = r % 2;
      return [[r, c - 1], [r, c + 1], [r - 1, c - (odd ? 0 : 1)], [r - 1, c + (odd ? 1 : 0)],
              [r + 1, c - (odd ? 0 : 1)], [r + 1, c + (odd ? 1 : 0)]]
        .filter(([a, b]) => grid[a] && grid[a][b] != null && b >= 0 && b < rowW(a));
    }
    function attach(x, y, col) {
      let r = Math.max(0, Math.round((y - R) / 35));
      let best = null, bd = 1e9;
      for (let rr = Math.max(0, r - 1); rr <= r + 1; rr++) {
        for (let c = 0; c < rowW(rr); c++) {
          if (grid[rr] && grid[rr][c] != null) continue;
          const p = pos(rr, c), d = g.dist(x, y, p.x, p.y);
          if (d < bd && d < 46) { bd = d; best = [rr, c]; }
        }
      }
      if (!best) best = [r, g.clamp(Math.round((x - R) / (R * 2)), 0, rowW(r) - 1)];
      const [rr, cc] = best;
      if (!grid[rr]) grid[rr] = [];
      grid[rr][cc] = col;
      // مطابقة
      const seen = new Set(), stack = [[rr, cc]], group = [];
      while (stack.length) {
        const [a, b] = stack.pop(), k = a + ',' + b;
        if (seen.has(k)) continue; seen.add(k);
        if (grid[a] && grid[a][b] === col) { group.push([a, b]); neighbors(a, b).forEach(n => stack.push(n)); }
      }
      if (group.length >= 3) {
        group.forEach(([a, b]) => delete grid[a][b]);
        score += group.length * 10; g.setScore(score); g.sfx.good();
        // إسقاط المعلّقة
        const keep = new Set();
        for (let c = 0; c < rowW(0); c++) if (grid[0] && grid[0][c] != null) {
          const st = [[0, c]];
          while (st.length) { const [a, b] = st.pop(), k = a + ',' + b; if (keep.has(k)) continue; if (!grid[a] || grid[a][b] == null) continue; keep.add(k); neighbors(a, b).forEach(n => st.push(n)); }
        }
        grid.forEach((row, a) => row.forEach((v, b) => {
          if (v != null && !keep.has(a + ',' + b)) { delete grid[a][b]; score += 20; g.setScore(score); }
        }));
      } else g.sfx.pick();
      if (rr >= 11) return g.over('وصلت الفقاعات للأسفل!', 'نقاطك: ' + score);
      if (!grid.some(row => row && row.some(v => v != null))) return g.win('نظّفت اللوحة! 🎉', 'نقاطك: ' + score);
      cur = next; next = g.randInt(0, 4);
    }
    return {
      pointermove(x, y) { ang = Math.atan2(y - 490, x - 260); if (ang > -.25) ang = ang < 0 ? -.25 : -Math.PI + .25; },
      pointerdown(x, y) {
        if (shot) return;
        ang = Math.atan2(y - 490, x - 260);
        ang = g.clamp(ang, -Math.PI + .25, -.25);
        shot = { x: 260, y: 490, vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620, c: cur };
        g.sfx.click();
      },
      update(dt) {
        if (!shot) return;
        shot.x += shot.vx * dt; shot.y += shot.vy * dt;
        if (shot.x < R) { shot.x = R; shot.vx *= -1; }
        if (shot.x > 520 - R) { shot.x = 520 - R; shot.vx *= -1; }
        let stop = shot.y < R;
        if (!stop) grid.forEach((row, r) => row && row.forEach((v, c) => {
          if (v == null) return;
          const p = pos(r, c);
          if (g.dist(p.x, p.y, shot.x, shot.y) < R * 1.85) stop = true;
        }));
        if (stop) { const s = shot; shot = null; attach(s.x, Math.max(R, s.y), s.c); }
      },
      draw() {
        g.clear('#131a2e');
        grid.forEach((row, r) => row && row.forEach((v, c) => {
          if (v == null) return;
          const p = pos(r, c);
          g.circle(p.x, p.y, R - 1.5, COLORS[v]);
          g.alpha(.35); g.circle(p.x - 5, p.y - 6, 5, '#fff'); g.alpha(1);
        }));
        g.line(260, 490, 260 + Math.cos(ang) * 70, 490 + Math.sin(ang) * 70, '#ffffff55', 3);
        if (shot) g.circle(shot.x, shot.y, R - 1.5, COLORS[shot.c]);
        g.circle(260, 490, R, COLORS[cur]);
        g.circle(330, 500, 13, COLORS[next]);
        g.text('التالية', 380, 500, { size: 12, color: '#6f76a0' });
        g.rect(0, 470, 520, 2, '#ffffff18');
      }
    };
  }
});

/* ---------------- 🍉 تقطيع الفواكه ---------------- */
defineGame('slicer', {
  size: [600, 460],
  init(g) {
    const FRUIT = ['🍉', '🍎', '🍊', '🍋', '🍇', '🥝', '🍍', '🍓'];
    let items = [], trail = [], score = 0, lives = 3, t = 0, halves = [];
    g.setLabel('❤️❤️❤️');
    return {
      pointermove(x, y) {
        trail.push({ x, y, life: .32 });
        if (trail.length > 22) trail.shift();
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          if (g.dist(x, y, it.x, it.y) < 32) {
            if (it.bomb) {
              g.sfx.boom(); lives = 0;
              return g.over('قطعت قنبلة! 💣', 'نقاطك: ' + score);
            }
            items.splice(i, 1);
            score += 10; g.setScore(score); g.sfx.pick();
            halves.push({ x: it.x, y: it.y, vx: -90, vy: -120, e: it.e, r: 0, life: 1 });
            halves.push({ x: it.x, y: it.y, vx: 90, vy: -100, e: it.e, r: 0, life: 1 });
          }
        }
      },
      update(dt) {
        t -= dt;
        if (t <= 0) {
          t = g.rand(.35, .9);
          const n = g.randInt(1, score > 200 ? 3 : 2);
          for (let i = 0; i < n; i++) {
            const bomb = Math.random() < .13;
            items.push({
              x: g.rand(70, 530), y: 480,
              vx: g.rand(-90, 90), vy: g.rand(-560, -430),
              e: bomb ? '💣' : g.pick(FRUIT), bomb, r: g.rand(-3, 3)
            });
          }
        }
        items.forEach(it => { it.vy += 640 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.r += dt; });
        halves.forEach(h => { h.vy += 700 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.life -= dt; });
        halves = halves.filter(h => h.life > 0);
        trail.forEach(p => p.life -= dt);
        trail = trail.filter(p => p.life > 0);
        for (let i = items.length - 1; i >= 0; i--) {
          if (items[i].y > 500) {
            const miss = !items[i].bomb;
            items.splice(i, 1);
            if (miss) {
              lives--; g.sfx.bad();
              g.setLabel('❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(3 - Math.max(0, lives)));
              if (lives <= 0) return g.over('انتهت المحاولات!', 'نقاطك: ' + score);
            }
          }
        }
      },
      draw() {
        g.clear('#1b1030');
        g.rect(0, 0, 600, 460, '#221238');
        halves.forEach(h => { g.alpha(h.life); g.img(h.e, h.x, h.y, 26); g.alpha(1); });
        items.forEach(it => { g.save(); g.translate(it.x, it.y); g.rotate(it.r); g.img(it.e, 0, 0, 44); g.restore(); });
        for (let i = 1; i < trail.length; i++)
          g.line(trail[i - 1].x, trail[i - 1].y, trail[i].x, trail[i].y, '#ffffff' + Math.floor(trail[i].life * 700).toString(16).padStart(2, '0').slice(0, 2), 4);
        g.text('مرّر إصبعك أو الفأرة للتقطيع', 300, 26, { size: 14, color: '#a6acd0' });
      }
    };
  }
});

/* ---------------- 🐹 اضرب الخلد ---------------- */
defineGame('mole', {
  size: [520, 460],
  init(g) {
    const holes = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      holes.push({ x: 110 + c * 150, y: 130 + r * 110, up: 0, kind: 'none', t: 0 });
    let score = 0, timer = 45, spawnT = .6, misses = 0;
    g.setLabel('الوقت: <b>٤٥</b>');
    return {
      pointerdown(x, y) {
        let hitAny = false;
        holes.forEach(h => {
          if (h.up > .4 && g.dist(x, y, h.x, h.y - 14) < 46) {
            hitAny = true;
            if (h.kind === 'mole') { score += 10; g.sfx.pick(); }
            else if (h.kind === 'gold') { score += 30; g.sfx.good(); }
            else { score = Math.max(0, score - 15); g.sfx.bad(); }
            g.setScore(score); h.up = 0; h.kind = 'none';
          }
        });
        if (!hitAny) misses++;
      },
      update(dt) {
        timer -= dt;
        g.setLabel('الوقت: <b>' + AR_NUM(Math.max(0, Math.ceil(timer))) + '</b>');
        if (timer <= 0) return g.over('انتهى الوقت! ⏱️', 'نقاطك: ' + score);
        spawnT -= dt;
        if (spawnT <= 0) {
          spawnT = Math.max(.25, .8 - score / 900);
          const free = holes.filter(h => h.kind === 'none');
          if (free.length) {
            const h = g.pick(free);
            const r = Math.random();
            h.kind = r < .14 ? 'bomb' : r < .26 ? 'gold' : 'mole';
            h.t = g.rand(.7, 1.3);
          }
        }
        holes.forEach(h => {
          if (h.kind !== 'none') {
            h.t -= dt;
            h.up = Math.min(1, h.up + dt * 5);
            if (h.t <= 0) { h.up = Math.max(0, h.up - dt * 5); if (h.up <= 0) h.kind = 'none'; }
          }
        });
      },
      draw() {
        g.clear('#5b4630');
        g.rect(0, 0, 520, 90, '#3f3122');
        holes.forEach(h => {
          g.circle(h.x, h.y, 46, '#2b2015');
          g.save();
          const cy = h.y + 20 - h.up * 44;
          if (h.up > 0) g.img(h.kind === 'bomb' ? '💣' : h.kind === 'gold' ? '🌟' : '🐹', h.x, cy, 46);
          g.restore();
          g.poly([[h.x - 46, h.y + 6], [h.x + 46, h.y + 6], [h.x + 40, h.y + 26], [h.x - 40, h.y + 26]], '#6b5238');
        });
        g.text('اضرب الخلد 🐹 (+١٠) · النجمة 🌟 (+٣٠) · تجنب القنبلة 💣 (-١٥)', 260, 42, { size: 13, color: '#e7dfd2' });
        g.text('النقاط: ' + AR_NUM(score), 260, 70, { size: 20, color: '#facc15' });
      }
    };
  }
});

/* ---------------- 🎈 تفجير البالونات ---------------- */
defineGame('balloons', {
  size: [520, 480],
  init(g) {
    let balloons = [], parts = [], score = 0, timer = 40, t = 0, combo = 0, comboT = 0;
    const COL = ['#f87171', '#60a5fa', '#4ade80', '#facc15', '#c084fc', '#fb923c'];
    g.setLabel('الوقت: <b>٤٠</b>');
    return {
      pointerdown(x, y) {
        for (let i = balloons.length - 1; i >= 0; i--) {
          const b = balloons[i];
          if (g.dist(x, y, b.x, b.y) < b.r + 6) {
            balloons.splice(i, 1);
            comboT = 1.2; combo++;
            const pts = (b.r < 20 ? 25 : b.r < 28 ? 15 : 10) + Math.min(20, combo * 2);
            score += pts; g.setScore(score); g.sfx.pick();
            for (let k = 0; k < 9; k++) parts.push({ x: b.x, y: b.y, vx: g.rand(-140, 140), vy: g.rand(-140, 140), c: b.c, life: .6 });
            return;
          }
        }
        combo = 0;
      },
      update(dt) {
        timer -= dt; comboT -= dt;
        if (comboT <= 0) combo = 0;
        g.setLabel('الوقت: <b>' + AR_NUM(Math.max(0, Math.ceil(timer))) + '</b>');
        if (timer <= 0) return g.over('انتهى الوقت! 🎈', 'نقاطك: ' + score);
        t -= dt;
        if (t <= 0) {
          t = g.rand(.3, .7);
          const r = g.rand(16, 34);
          balloons.push({ x: g.rand(r + 10, 510 - r), y: 500, r, c: g.pick(COL), sp: g.rand(55, 130) + score / 30, w: g.rand(0, 6) });
        }
        balloons.forEach(b => { b.y -= b.sp * dt; b.w += dt * 2; b.x += Math.sin(b.w) * 22 * dt; });
        balloons = balloons.filter(b => b.y > -50);
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
        parts = parts.filter(p => p.life > 0);
      },
      draw() {
        g.clear('#0f2740');
        for (let i = 0; i < 6; i++) g.circle((i * 141 + 40) % 520, 60 + (i % 3) * 40, 30, '#ffffff10');
        balloons.forEach(b => {
          g.circle(b.x, b.y, b.r, b.c);
          g.alpha(.4); g.circle(b.x - b.r / 3, b.y - b.r / 3, b.r / 4, '#fff'); g.alpha(1);
          g.line(b.x, b.y + b.r, b.x + Math.sin(b.w) * 6, b.y + b.r + 18, '#ffffff66', 1.5);
        });
        parts.forEach(p => { g.alpha(p.life * 1.6); g.circle(p.x, p.y, 3, p.c); g.alpha(1); });
        if (combo > 1) g.text('🔥 متتالية ×' + AR_NUM(combo), 260, 40, { size: 18, color: '#facc15' });
        else g.text('فجّر أكبر عدد من البالونات!', 260, 40, { size: 15, color: '#a6acd0' });
      }
    };
  }
});

/* ---------------- 🎯 تدريب التصويب ---------------- */
defineGame('aim', {
  size: [600, 440],
  init(g) {
    let targets = [], score = 0, hits = 0, shots = 0, timer = 30, t = 0, rings = [];
    g.setLabel('الوقت: <b>٣٠</b>');
    function add() {
      targets.push({ x: g.rand(45, 555), y: g.rand(45, 395), r: g.rand(18, 34), life: g.rand(1.1, 2.1), max: 0 });
      targets[targets.length - 1].max = targets[targets.length - 1].life;
    }
    for (let i = 0; i < 3; i++) add();
    return {
      pointerdown(x, y) {
        shots++;
        for (let i = targets.length - 1; i >= 0; i--) {
          const tg = targets[i];
          if (g.dist(x, y, tg.x, tg.y) < tg.r) {
            targets.splice(i, 1); hits++;
            score += Math.round(60 - tg.r); g.setScore(score); g.sfx.pick();
            rings.push({ x: tg.x, y: tg.y, r: tg.r, life: .35 });
            add(); return;
          }
        }
        g.sfx.bad(); score = Math.max(0, score - 5); g.setScore(score);
      },
      update(dt) {
        timer -= dt;
        g.setLabel('الوقت: <b>' + AR_NUM(Math.max(0, Math.ceil(timer))) + '</b>');
        if (timer <= 0) {
          const acc = shots ? Math.round(hits / shots * 100) : 0;
          return g.over('انتهى الوقت! 🎯', `أصبت ${hits} هدفًا · الدقة ${acc}%`);
        }
        targets.forEach(tg => tg.life -= dt);
        for (let i = targets.length - 1; i >= 0; i--)
          if (targets[i].life <= 0) { targets.splice(i, 1); add(); }
        rings.forEach(r => { r.life -= dt; r.r += 90 * dt; });
        rings = rings.filter(r => r.life > 0);
        if (targets.length < 3) add();
      },
      draw() {
        g.clear('#0d1424');
        for (let i = 0; i < 12; i++) g.line(0, i * 40, 600, i * 40, '#ffffff08', 1);
        for (let i = 0; i < 16; i++) g.line(i * 40, 0, i * 40, 440, '#ffffff08', 1);
        targets.forEach(tg => {
          const p = tg.life / tg.max;
          g.circle(tg.x, tg.y, tg.r, '#f87171');
          g.circle(tg.x, tg.y, tg.r * .66, '#fff');
          g.circle(tg.x, tg.y, tg.r * .33, '#f87171');
          g.scircle(tg.x, tg.y, tg.r + 5, `hsl(${p * 120} 80% 55%)`, 2.5);
        });
        rings.forEach(r => { g.alpha(r.life * 2.5); g.scircle(r.x, r.y, r.r, '#4ade80', 3); g.alpha(1); });
        const acc = shots ? Math.round(hits / shots * 100) : 100;
        g.text('الدقة: ' + AR_NUM(acc) + '%  ·  إصابات: ' + AR_NUM(hits), 300, 24, { size: 14, color: '#a6acd0' });
      }
    };
  }
});
