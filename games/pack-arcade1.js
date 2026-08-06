/* ================= الحزمة ١: أركيد كلاسيكي =================
   snake · blocks · breakout · pong · invaders · flappy
============================================================ */

/* ---------------- 🐍 الثعبان ---------------- */
defineGame('snake', {
  size: [624, 480],
  init(g) {
    const C = 24, cols = 26, rows = 20;
    let snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    let dir = { x: 1, y: 0 }, nd = { x: 1, y: 0 };
    let food = {}, score = 0, t = 0, step = .14;

    function place() {
      do { food = { x: g.randInt(0, cols - 1), y: g.randInt(0, rows - 1) }; }
      while (snake.some(s => s.x === food.x && s.y === food.y));
    }
    place();
    function turn(x, y) { if (dir.x !== -x || dir.y !== -y) nd = { x, y }; }

    return {
      update(dt) {
        if (g.left()) turn(-1, 0); else if (g.right()) turn(1, 0);
        else if (g.up()) turn(0, -1); else if (g.down()) turn(0, 1);
        t += dt; if (t < step) return; t = 0;
        dir = nd;
        const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        if (h.x < 0 || h.y < 0 || h.x >= cols || h.y >= rows || snake.some(s => s.x === h.x && s.y === h.y))
          return g.over('اصطدمت! 🐍', 'طول ثعبانك: ' + snake.length);
        snake.unshift(h);
        if (h.x === food.x && h.y === food.y) {
          score += 10; g.setScore(score); g.sfx.pick(); place();
          step = Math.max(.06, step - .004);
        } else snake.pop();
      },
      draw() {
        g.clear('#0f1524');
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++)
          if ((i + j) % 2 === 0) g.rect(i * C, j * C, C, C, '#131b2e');
        g.img('🍎', food.x * C + C / 2, food.y * C + C / 2, 20);
        snake.forEach((s, i) => {
          const c = i === 0 ? '#4ade80' : `hsl(140 ${60 - i * .5}% ${52 - i * .6}%)`;
          g.rrect(s.x * C + 1.5, s.y * C + 1.5, C - 3, C - 3, 6, c);
        });
        const h = snake[0];
        g.circle(h.x * C + C / 2 + dir.x * 4 - dir.y * 4, h.y * C + C / 2 + dir.y * 4 - dir.x * 4, 2.5, '#07240f');
        g.circle(h.x * C + C / 2 + dir.x * 4 + dir.y * 4, h.y * C + C / 2 + dir.y * 4 + dir.x * 4, 2.5, '#07240f');
      }
    };
  }
});

/* ---------------- 🧱 بلوكات متساقطة ---------------- */
defineGame('blocks', {
  size: [640, 480],
  init(g) {
    const C = 22, COLS = 10, ROWS = 20, OX = 210, OY = 20;
    const SHAPES = [
      [[1, 1, 1, 1]],
      [[1, 1], [1, 1]],
      [[0, 1, 0], [1, 1, 1]],
      [[1, 0, 0], [1, 1, 1]],
      [[0, 0, 1], [1, 1, 1]],
      [[1, 1, 0], [0, 1, 1]],
      [[0, 1, 1], [1, 1, 0]],
    ];
    const COL = ['#22d3ee', '#facc15', '#c084fc', '#60a5fa', '#fb923c', '#4ade80', '#f87171'];
    let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    let cur, nxt = g.randInt(0, 6), px, py, rot, score = 0, lines = 0, lvl = 1, t = 0;

    const rotate = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
    function shape(i, r) { let m = SHAPES[i]; for (let k = 0; k < r; k++) m = rotate(m); return m; }
    function ok(i, r, x, y) {
      const m = shape(i, r);
      for (let j = 0; j < m.length; j++) for (let k = 0; k < m[j].length; k++) {
        if (!m[j][k]) continue;
        const gx = x + k, gy = y + j;
        if (gx < 0 || gx >= COLS || gy >= ROWS) return false;
        if (gy >= 0 && grid[gy][gx]) return false;
      }
      return true;
    }
    function spawn() {
      cur = nxt; nxt = g.randInt(0, 6); rot = 0;
      px = 3; py = -1;
      if (!ok(cur, rot, px, py)) g.over('امتلأت الشاشة!', 'الصفوف: ' + lines);
    }
    function lock() {
      const m = shape(cur, rot);
      m.forEach((row, j) => row.forEach((v, k) => {
        if (v && py + j >= 0) grid[py + j][px + k] = cur + 1;
      }));
      let cleared = 0;
      for (let j = ROWS - 1; j >= 0; j--) {
        if (grid[j].every(v => v)) { grid.splice(j, 1); grid.unshift(Array(COLS).fill(0)); cleared++; j++; }
      }
      if (cleared) {
        lines += cleared;
        score += [0, 100, 300, 500, 800][cleared] * lvl;
        lvl = 1 + Math.floor(lines / 10);
        g.setScore(score); g.setLabel('صفوف: <b>' + AR_NUM(lines) + '</b>');
        g.sfx.good();
      } else g.sfx.click();
      spawn();
    }
    spawn(); g.setLabel('صفوف: <b>٠</b>');

    function drop() { if (ok(cur, rot, px, py + 1)) py++; else lock(); }

    return {
      keydown(k) {
        if (k === 'ArrowLeft' || k === 'a') { if (ok(cur, rot, px - 1, py)) px--; }
        else if (k === 'ArrowRight' || k === 'd') { if (ok(cur, rot, px + 1, py)) px++; }
        else if (k === 'ArrowUp' || k === 'w') {
          const r = (rot + 1) % 4;
          if (ok(cur, r, px, py)) rot = r;
          else if (ok(cur, r, px - 1, py)) { rot = r; px--; }
          else if (ok(cur, r, px + 1, py)) { rot = r; px++; }
        }
        else if (k === ' ') { while (ok(cur, rot, px, py + 1)) py++; lock(); }
      },
      update(dt) {
        t += dt;
        const sp = g.down() ? .05 : Math.max(.08, .6 - lvl * .045);
        if (t > sp) { t = 0; drop(); }
      },
      draw() {
        g.clear('#0d1220');
        g.rrect(OX - 6, OY - 6, COLS * C + 12, ROWS * C + 12, 10, '#161d33');
        for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
          const v = grid[j][i];
          if (v) g.rrect(OX + i * C + 1, OY + j * C + 1, C - 2, C - 2, 4, COL[v - 1]);
          else g.rect(OX + i * C + 1, OY + j * C + 1, C - 2, C - 2, '#111828');
        }
        const m = shape(cur, rot);
        // الظل
        let gy = py; while (ok(cur, rot, px, gy + 1)) gy++;
        m.forEach((row, j) => row.forEach((v, k) => {
          if (!v) return;
          if (gy + j >= 0) { g.alpha(.22); g.rrect(OX + (px + k) * C + 1, OY + (gy + j) * C + 1, C - 2, C - 2, 4, COL[cur]); g.alpha(1); }
          if (py + j >= 0) g.rrect(OX + (px + k) * C + 1, OY + (py + j) * C + 1, C - 2, C - 2, 4, COL[cur]);
        }));
        // اللوحة الجانبية
        g.text('التالي', 90, 40, { size: 16, color: '#a6acd0' });
        const nm = SHAPES[nxt];
        nm.forEach((row, j) => row.forEach((v, k) => {
          if (v) g.rrect(60 + k * 20, 60 + j * 20, 18, 18, 4, COL[nxt]);
        }));
        g.text('المستوى', 90, 160, { size: 15, color: '#a6acd0' });
        g.text(AR_NUM(lvl), 90, 190, { size: 28, color: '#7c5cff' });
        g.text('الصفوف', 90, 240, { size: 15, color: '#a6acd0' });
        g.text(AR_NUM(lines), 90, 270, { size: 28, color: '#22d39a' });
        g.text('مسافة = إسقاط سريع', 90, 340, { size: 12, color: '#6f76a0' });
        g.text('↑ = تدوير', 90, 365, { size: 12, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 🧨 تحطيم الطوب ---------------- */
defineGame('breakout', {
  size: [640, 480],
  init(g) {
    const PW = 92, PH = 12;
    let px = 274, bx = 320, by = 300, bvx = 190, bvy = -230, r = 7;
    let lives = 3, score = 0, lvl = 1, launched = false;
    let bricks = [];
    const COL = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#60a5fa'];
    function build() {
      bricks = [];
      const rows = Math.min(4 + lvl, 7), cols = 10;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
        bricks.push({ x: 32 + i * 58, y: 50 + j * 24, w: 52, h: 17, c: COL[j % 5], hp: j < 2 && lvl > 1 ? 2 : 1 });
    }
    build();
    g.setLabel('❤️'.repeat(lives));

    function reset() {
      launched = false; bx = px + PW / 2; by = 300; bvx = 190 * (Math.random() < .5 ? 1 : -1); bvy = -230;
    }
    return {
      pointermove(x) { px = g.clamp(x - PW / 2, 0, 640 - PW); },
      pointerdown() { launched = true; },
      keydown(k) { if (k === ' ') launched = true; },
      update(dt) {
        if (g.left()) px = Math.max(0, px - 400 * dt);
        if (g.right()) px = Math.min(640 - PW, px + 400 * dt);
        if (!launched) { bx = px + PW / 2; by = 300; return; }
        bx += bvx * dt; by += bvy * dt;
        if (bx < r) { bx = r; bvx = -bvx; g.sfx.click(); }
        if (bx > 640 - r) { bx = 640 - r; bvx = -bvx; g.sfx.click(); }
        if (by < r) { by = r; bvy = -bvy; g.sfx.click(); }
        // المضرب
        if (by + r > 440 && by < 452 && bx > px && bx < px + PW && bvy > 0) {
          bvy = -Math.abs(bvy);
          bvx = (bx - (px + PW / 2)) / (PW / 2) * 250;
          g.sfx.jump();
        }
        // الطوب
        for (let i = 0; i < bricks.length; i++) {
          const b = bricks[i];
          if (bx > b.x - r && bx < b.x + b.w + r && by > b.y - r && by < b.y + b.h + r) {
            b.hp--; g.sfx.pick();
            if (b.hp <= 0) { bricks.splice(i, 1); score += 10 * lvl; g.setScore(score); }
            const ox = Math.min(Math.abs(bx - b.x), Math.abs(bx - b.x - b.w));
            const oy = Math.min(Math.abs(by - b.y), Math.abs(by - b.y - b.h));
            if (ox < oy) bvx = -bvx; else bvy = -bvy;
            break;
          }
        }
        if (!bricks.length) {
          lvl++; score += 100; g.setScore(score); build(); reset();
          bvx *= 1.08; bvy *= 1.08; g.sfx.win();
        }
        if (by > 490) {
          lives--; g.setLabel('❤️'.repeat(Math.max(0, lives)));
          if (lives <= 0) return g.over('انتهت المحاولات!', 'وصلت للمستوى ' + lvl);
          g.sfx.bad(); reset();
        }
      },
      draw() {
        g.clear('#0b1020');
        bricks.forEach(b => {
          g.rrect(b.x, b.y, b.w, b.h, 4, b.c);
          if (b.hp > 1) g.rrect(b.x + 3, b.y + 3, b.w - 6, b.h - 6, 3, '#ffffff44');
        });
        g.rrect(px, 440, PW, PH, 6, '#7c5cff');
        g.rrect(px + 6, 442, PW - 12, 4, 2, '#c4b5fd');
        g.circle(bx, by, r, '#fff');
        g.text('المستوى ' + AR_NUM(lvl), 60, 22, { size: 14, color: '#6f76a0' });
        if (!launched) g.text('انقر أو اضغط مسافة للإطلاق', 320, 380, { size: 16, color: '#a6acd0' });
      }
    };
  }
});

/* ---------------- 🏓 بونج ---------------- */
defineGame('pong', {
  size: [640, 440],
  init(g) {
    const PH = 78, PW = 11;
    let p1 = 180, p2 = 180, bx = 320, by = 220, vx = 260, vy = 120, s1 = 0, s2 = 0, pause = 0;
    g.setLabel('أنت <b>٠</b> — <b>٠</b> الكمبيوتر');
    function serve(dir) {
      bx = 320; by = 220; vx = 260 * dir; vy = g.rand(-140, 140); pause = .7;
    }
    return {
      pointermove(x, y) { p1 = g.clamp(y - PH / 2, 0, 440 - PH); },
      update(dt) {
        if (g.up()) p1 = Math.max(0, p1 - 380 * dt);
        if (g.down()) p1 = Math.min(440 - PH, p1 + 380 * dt);
        // ذكاء اصطناعي
        const target = by - PH / 2 + (vx > 0 ? 0 : 20);
        p2 += g.clamp(target - p2, -300 * dt, 300 * dt);
        p2 = g.clamp(p2, 0, 440 - PH);
        if (pause > 0) { pause -= dt; return; }
        bx += vx * dt; by += vy * dt;
        if (by < 8) { by = 8; vy = -vy; g.sfx.click(); }
        if (by > 432) { by = 432; vy = -vy; g.sfx.click(); }
        if (bx < 34 && bx > 20 && by > p1 && by < p1 + PH && vx < 0) {
          vx = Math.abs(vx) * 1.05; vy += (by - (p1 + PH / 2)) * 3; g.sfx.jump();
        }
        if (bx > 606 && bx < 620 && by > p2 && by < p2 + PH && vx > 0) {
          vx = -Math.abs(vx) * 1.05; vy += (by - (p2 + PH / 2)) * 3; g.sfx.jump();
        }
        if (bx < -10) { s2++; g.sfx.bad(); serve(-1); }
        if (bx > 650) { s1++; g.setScore(s1); g.sfx.good(); serve(1); }
        g.setLabel(`أنت <b>${AR_NUM(s1)}</b> — <b>${AR_NUM(s2)}</b> الكمبيوتر`);
        if (s1 >= 7) g.win('فزت على الكمبيوتر! 🏆', `النتيجة ${s1} - ${s2}`);
        if (s2 >= 7) g.over('خسرت المباراة', `النتيجة ${s1} - ${s2}`);
      },
      draw() {
        g.clear('#0a1018');
        for (let y = 10; y < 440; y += 26) g.rect(318, y, 4, 14, '#1d2942');
        g.rrect(20, p1, PW, PH, 5, '#22d39a');
        g.rrect(609, p2, PW, PH, 5, '#f87171');
        g.circle(bx, by, 8, '#fff');
        g.text(AR_NUM(s1), 260, 40, { size: 34, color: '#22d39a' });
        g.text(AR_NUM(s2), 380, 40, { size: 34, color: '#f87171' });
      }
    };
  }
});

/* ---------------- 👾 غزو الفضاء ---------------- */
defineGame('invaders', {
  size: [640, 480],
  init(g) {
    let px = 300, bullets = [], bombs = [], aliens = [], dir = 1, score = 0, lives = 3, wave = 1;
    let shootCd = 0, moveT = 0, stepT = .55;
    const EMO = ['👾', '👽', '🛸'];
    function build() {
      aliens = [];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++)
        aliens.push({ x: 70 + i * 56, y: 60 + j * 44, w: 30, h: 26, t: j % 3 });
    }
    build(); g.setLabel('❤️'.repeat(lives));

    return {
      keydown(k) { if (k === ' ' && shootCd <= 0) { bullets.push({ x: px + 16, y: 410 }); shootCd = .32; g.sfx.click(); } },
      pointerdown(x) { px = g.clamp(x - 18, 0, 604); if (shootCd <= 0) { bullets.push({ x: px + 16, y: 410 }); shootCd = .32; } },
      update(dt) {
        shootCd -= dt;
        if (g.left()) px = Math.max(0, px - 340 * dt);
        if (g.right()) px = Math.min(604, px + 340 * dt);
        if (g.key(' ') && shootCd <= 0) { bullets.push({ x: px + 16, y: 410 }); shootCd = .32; g.sfx.click(); }

        bullets.forEach(b => b.y -= 460 * dt);
        bullets = bullets.filter(b => b.y > -10);
        bombs.forEach(b => b.y += 200 * dt);
        bombs = bombs.filter(b => b.y < 490);

        moveT += dt;
        if (moveT > stepT) {
          moveT = 0;
          let edge = false;
          aliens.forEach(a => { a.x += dir * 16; if (a.x < 10 || a.x > 600) edge = true; });
          if (edge) { dir *= -1; aliens.forEach(a => { a.x += dir * 16; a.y += 22; }); }
          const shooter = aliens[g.randInt(0, aliens.length - 1)];
          if (shooter) bombs.push({ x: shooter.x + 15, y: shooter.y + 26 });
          if (aliens.some(a => a.y > 380)) { lives = 0; }
        }

        // إصابات
        bullets.forEach((b, bi) => {
          aliens.forEach((a, ai) => {
            if (b.x > a.x && b.x < a.x + a.w && b.y > a.y && b.y < a.y + a.h) {
              aliens.splice(ai, 1); bullets.splice(bi, 1);
              score += 10 * wave; g.setScore(score); g.sfx.pick();
              stepT = Math.max(.12, .55 - (36 - aliens.length) * .012);
            }
          });
        });
        bombs.forEach((b, i) => {
          if (b.x > px && b.x < px + 36 && b.y > 415 && b.y < 450) {
            bombs.splice(i, 1); lives--; g.sfx.bad();
            g.setLabel('❤️'.repeat(Math.max(0, lives)));
          }
        });
        if (lives <= 0) return g.over('دُمّرت سفينتك! 👾', 'الموجة: ' + wave);
        if (!aliens.length) { wave++; stepT = .55; build(); bombs = []; score += 50; g.setScore(score); g.sfx.win(); }
      },
      draw() {
        g.clear('#060814');
        for (let i = 0; i < 40; i++) g.circle((i * 97) % 640, (i * 53) % 400, 1, '#ffffff33');
        aliens.forEach(a => g.img(EMO[a.t], a.x + 15, a.y + 13, 28));
        g.img('🚀', px + 18, 432, 34);
        bullets.forEach(b => g.rrect(b.x - 2, b.y, 4, 12, 2, '#4ade80'));
        bombs.forEach(b => g.rrect(b.x - 2, b.y, 4, 11, 2, '#f87171'));
        g.text('الموجة ' + AR_NUM(wave), 570, 22, { size: 14, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 🐤 الطائر الطائش ---------------- */
defineGame('flappy', {
  size: [480, 480],
  init(g) {
    let y = 220, v = 0, pipes = [], t = 1.2, score = 0, started = false, rot = 0;
    const GAP = 140, W = 62;
    return {
      pointerdown() { started = true; v = -290; g.sfx.jump(); },
      keydown(k) { if (k === ' ' || k === 'ArrowUp') { started = true; v = -290; g.sfx.jump(); } },
      update(dt) {
        if (!started) return;
        v += 900 * dt; y += v * dt;
        rot = g.clamp(v / 600, -.5, 1.1);
        t += dt;
        if (t > 1.45) { t = 0; const h = g.rand(70, 300); pipes.push({ x: 490, h, done: false }); }
        pipes.forEach(p => p.x -= 165 * dt);
        pipes = pipes.filter(p => p.x > -W);
        for (const p of pipes) {
          if (!p.done && p.x + W < 110) { p.done = true; score++; g.setScore(score); g.sfx.pick(); }
          if (110 + 16 > p.x && 110 - 16 < p.x + W && (y - 15 < p.h || y + 15 > p.h + GAP))
            return g.over('اصطدمت! 🐤', 'عبرت ' + score + ' أنبوبًا');
        }
        if (y > 452 || y < -20) return g.over('سقطت! 🐤', 'عبرت ' + score + ' أنبوبًا');
      },
      draw() {
        g.clear('#4ec0ca');
        g.rect(0, 300, 480, 180, '#3fa8b2');
        for (let i = 0; i < 5; i++) g.circle(((i * 137 + performance.now() / 90) % 560) - 40, 70 + i * 17, 26, '#ffffff22');
        pipes.forEach(p => {
          g.rrect(p.x, 0, W, p.h, 6, '#2fa04b');
          g.rrect(p.x - 4, p.h - 22, W + 8, 22, 5, '#38b757');
          g.rrect(p.x, p.h + GAP, W, 480, 6, '#2fa04b');
          g.rrect(p.x - 4, p.h + GAP, W + 8, 22, 5, '#38b757');
        });
        g.rect(0, 452, 480, 28, '#d9c27a');
        g.save(); g.translate(110, y); g.rotate(rot);
        g.img('🐤', 0, 0, 34); g.restore();
        g.text(AR_NUM(score), 240, 70, { size: 44, color: '#fff' });
        if (!started) {
          g.text('انقر أو اضغط مسافة للطيران', 240, 200, { size: 17, color: '#fff' });
          g.text('👆', 240, 250, { size: 34 });
        }
      }
    };
  }
});
