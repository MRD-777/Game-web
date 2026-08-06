/* ================= الحزمة ٢: أركيد ومغامرة =================
   asteroids · runner · stacker · jumper · copter · tanks
============================================================ */

/* ---------------- 🚀 حرب الكويكبات ---------------- */
defineGame('asteroids', {
  size: [640, 480],
  init(g) {
    let sh = { x: 320, y: 240, a: -Math.PI / 2, vx: 0, vy: 0 };
    let rocks = [], shots = [], score = 0, lives = 3, wave = 1, cd = 0, inv = 2;
    function mk(n, x, y, r) {
      for (let i = 0; i < n; i++) rocks.push({
        x: x != null ? x : g.pick([0, 640]), y: y != null ? y : g.rand(0, 480),
        vx: g.rand(-70, 70), vy: g.rand(-70, 70), r: r || g.rand(26, 40), a: g.rand(0, 6)
      });
    }
    mk(4); g.setLabel('❤️'.repeat(lives));
    const wrap = o => { if (o.x < 0) o.x += 640; if (o.x > 640) o.x -= 640; if (o.y < 0) o.y += 480; if (o.y > 480) o.y -= 480; };

    return {
      keydown(k) { if (k === ' ' && cd <= 0) { shots.push({ x: sh.x, y: sh.y, vx: Math.cos(sh.a) * 420 + sh.vx, vy: Math.sin(sh.a) * 420 + sh.vy, life: 1.1 }); cd = .25; g.sfx.click(); } },
      update(dt) {
        inv -= dt; cd -= dt;
        if (g.left()) sh.a -= 3.6 * dt;
        if (g.right()) sh.a += 3.6 * dt;
        if (g.up()) { sh.vx += Math.cos(sh.a) * 260 * dt; sh.vy += Math.sin(sh.a) * 260 * dt; }
        if (g.key(' ') && cd <= 0) { shots.push({ x: sh.x, y: sh.y, vx: Math.cos(sh.a) * 420 + sh.vx, vy: Math.sin(sh.a) * 420 + sh.vy, life: 1.1 }); cd = .25; }
        sh.vx *= .992; sh.vy *= .992;
        sh.x += sh.vx * dt; sh.y += sh.vy * dt; wrap(sh);
        shots.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; wrap(s); });
        shots = shots.filter(s => s.life > 0);
        rocks.forEach(r => { r.x += r.vx * dt; r.y += r.vy * dt; r.a += dt; wrap(r); });

        for (let i = rocks.length - 1; i >= 0; i--) {
          const r = rocks[i];
          for (let j = shots.length - 1; j >= 0; j--) {
            if (g.dist(r.x, r.y, shots[j].x, shots[j].y) < r.r) {
              shots.splice(j, 1); rocks.splice(i, 1);
              score += Math.round(60 - r.r); g.setScore(score); g.sfx.boom();
              if (r.r > 18) mk(2, r.x, r.y, r.r / 2);
              break;
            }
          }
        }
        if (inv <= 0) for (const r of rocks) {
          if (g.dist(r.x, r.y, sh.x, sh.y) < r.r + 10) {
            lives--; g.setLabel('❤️'.repeat(Math.max(0, lives))); g.sfx.bad();
            sh = { x: 320, y: 240, a: -Math.PI / 2, vx: 0, vy: 0 }; inv = 2.2;
            if (lives <= 0) return g.over('دُمّرت سفينتك!', 'الموجة: ' + wave);
            break;
          }
        }
        if (!rocks.length) { wave++; mk(3 + wave); inv = 1.5; g.sfx.win(); }
      },
      draw() {
        g.clear('#05060f');
        for (let i = 0; i < 60; i++) g.circle((i * 113) % 640, (i * 71) % 480, i % 7 === 0 ? 1.6 : .9, '#ffffff44');
        rocks.forEach(r => {
          g.save(); g.translate(r.x, r.y); g.rotate(r.a);
          const p = []; for (let i = 0; i < 9; i++) { const an = i / 9 * 6.283; p.push([Math.cos(an) * r.r * (i % 2 ? .78 : 1), Math.sin(an) * r.r * (i % 2 ? .82 : 1)]); }
          g.poly(p, '#8a93b8'); g.restore();
        });
        shots.forEach(s => g.circle(s.x, s.y, 2.6, '#ffe066'));
        if (inv > 0 && Math.floor(inv * 10) % 2) { } else {
          g.save(); g.translate(sh.x, sh.y); g.rotate(sh.a);
          g.poly([[14, 0], [-10, 9], [-5, 0], [-10, -9]], '#7c5cff');
          if (g.up()) g.poly([[-6, 4], [-18, 0], [-6, -4]], '#fb923c');
          g.restore();
        }
        g.text('الموجة ' + AR_NUM(wave), 570, 22, { size: 14, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 🦖 ركض بلا نهاية ---------------- */
defineGame('runner', {
  size: [640, 300],
  init(g) {
    const GY = 240;
    let y = GY, v = 0, obs = [], t = 0, sp = 300, score = 0, duck = false, started = false;
    return {
      pointerdown() { started = true; if (y >= GY) { v = -520; g.sfx.jump(); } },
      keydown(k) {
        if (k === ' ' || k === 'ArrowUp' || k === 'w') { started = true; if (y >= GY) { v = -520; g.sfx.jump(); } }
      },
      update(dt) {
        if (!started) return;
        duck = g.down();
        v += 1500 * dt; y += v * dt;
        if (y > GY) { y = GY; v = 0; }
        sp += dt * 7;
        score += dt * 14; g.setScore(score);
        t -= dt;
        if (t <= 0) {
          t = g.rand(.75, 1.5) * (300 / sp) + .35;
          const air = Math.random() < .28 && sp > 380;
          obs.push({ x: 660, y: air ? GY - 62 : GY - 32, w: air ? 34 : g.pick([18, 26, 38]), h: air ? 24 : 32, air });
        }
        obs.forEach(o => o.x -= sp * dt);
        obs = obs.filter(o => o.x > -60);
        const px = 70, ph = duck ? 22 : 40, py = y - ph;
        for (const o of obs) {
          if (g.hit({ x: px, y: py, w: 30, h: ph }, { x: o.x, y: o.y, w: o.w, h: o.h }))
            return g.over('اصطدمت! 🦖', 'المسافة: ' + Math.floor(score) + ' م');
        }
      },
      draw() {
        g.clear('#111826');
        g.rect(0, GY + 2, 640, 60, '#1b2438');
        for (let i = 0; i < 20; i++) {
          const x = (i * 60 - (performance.now() / 1000 * sp) % 60);
          g.rect(x, GY + 20, 22, 3, '#2b3652');
        }
        obs.forEach(o => g.img(o.air ? '🦅' : '🌵', o.x + o.w / 2, o.y + o.h / 2, o.air ? 26 : 34));
        g.save(); g.translate(85, y - (duck ? 12 : 20));
        if (duck) g.rotate(.5);
        g.img('🦖', 0, 0, 40); g.restore();
        g.text('م ' + AR_NUM(Math.floor(score)), 580, 30, { size: 16, color: '#6f76a0' });
        if (!started) g.text('اضغط مسافة للقفز — ↓ للانحناء', 320, 120, { size: 17, color: '#a6acd0' });
      }
    };
  }
});

/* ---------------- 🏗️ برج المكعبات ---------------- */
defineGame('stacker', {
  size: [420, 480],
  init(g) {
    let stack = [{ x: 130, w: 160 }], cur = { x: 0, w: 160, dir: 1 }, sp = 165, score = 0, cam = 0, falling = [];
    const H = 26;
    function place() {
      const top = stack[stack.length - 1];
      const l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w);
      const ov = r - l;
      if (ov <= 0) return g.over('أخطأت التوقيت!', 'ارتفاع البرج: ' + score + ' طابق');
      if (cur.x < top.x) falling.push({ x: cur.x, w: top.x - cur.x, y: 400 - stack.length * H, v: 0 });
      if (cur.x + cur.w > top.x + top.w) falling.push({ x: r, w: cur.x + cur.w - r, y: 400 - stack.length * H, v: 0 });
      stack.push({ x: l, w: ov });
      score++; g.setScore(score); g.sfx.pick();
      sp = Math.min(340, sp + 9);
      cur = { x: Math.random() < .5 ? 0 : 420 - ov, w: ov, dir: Math.random() < .5 ? 1 : -1 };
      if (ov < 8) g.over('البرج ضاق جدًا!', 'ارتفاع البرج: ' + score + ' طابق');
    }
    return {
      pointerdown() { place(); },
      keydown(k) { if (k === ' ' || k === 'ArrowDown') place(); },
      update(dt) {
        cur.x += cur.dir * sp * dt;
        if (cur.x < 0) { cur.x = 0; cur.dir = 1; }
        if (cur.x + cur.w > 420) { cur.x = 420 - cur.w; cur.dir = -1; }
        falling.forEach(f => { f.v += 900 * dt; f.y += f.v * dt; });
        falling = falling.filter(f => f.y < 600);
        const want = Math.max(0, (stack.length - 9) * H);
        cam += (want - cam) * Math.min(1, dt * 6);
      },
      draw() {
        g.clear('#0e1526');
        g.save(); g.translate(0, cam);
        stack.forEach((s, i) => {
          g.rrect(s.x, 400 - i * H, s.w, H - 3, 4, `hsl(${(i * 16) % 360} 65% 55%)`);
        });
        g.rrect(cur.x, 400 - stack.length * H, cur.w, H - 3, 4, `hsl(${(stack.length * 16) % 360} 70% 62%)`);
        falling.forEach(f => { g.alpha(.6); g.rrect(f.x, f.y, f.w, H - 3, 4, '#8a93b8'); g.alpha(1); });
        g.restore();
        g.text('الطوابق: ' + AR_NUM(score), 210, 34, { size: 20, color: '#fff' });
        g.text('انقر في اللحظة المناسبة', 210, 62, { size: 13, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- 🦘 القفز العالي ---------------- */
defineGame('jumper', {
  size: [400, 520],
  init(g) {
    let px = 200, py = 400, vx = 0, vy = -520, plats = [], cam = 0, score = 0, best = 0;
    for (let i = 0; i < 12; i++) plats.push({ x: g.rand(20, 310), y: 480 - i * 46, w: 72, t: i && Math.random() < .18 ? 'move' : 'n', d: 1 });
    return {
      pointermove(x) { px = x; },
      update(dt) {
        if (g.left()) vx = -280; else if (g.right()) vx = 280; else vx *= .86;
        px += vx * dt;
        if (px < -20) px = 420; if (px > 420) px = -20;
        vy += 1250 * dt; py += vy * dt;
        plats.forEach(p => { if (p.t === 'move') { p.x += p.d * 90 * dt; if (p.x < 10 || p.x > 320) p.d *= -1; } });
        if (vy > 0) for (const p of plats) {
          if (px + 14 > p.x && px - 14 < p.x + p.w && py > p.y - 6 && py < p.y + 14) {
            vy = -560; g.sfx.jump(); break;
          }
        }
        if (py < 220) { const d = 220 - py; py = 220; cam += d; plats.forEach(p => p.y += d); }
        best = Math.max(best, Math.floor(cam / 10)); g.setScore(best);
        plats = plats.filter(p => p.y < 560);
        while (plats.length < 12) {
          const top = Math.min(...plats.map(p => p.y));
          plats.push({ x: g.rand(20, 310), y: top - g.rand(38, 58), w: 72, t: Math.random() < .22 ? 'move' : 'n', d: Math.random() < .5 ? 1 : -1 });
        }
        if (py > 540) g.over('سقطت! 🦘', 'الارتفاع: ' + best + ' م');
      },
      draw() {
        g.clear('#131c33');
        for (let i = 0; i < 30; i++) g.circle((i * 79) % 400, (i * 137 + cam * .3) % 520, 1.2, '#ffffff2a');
        plats.forEach(p => g.rrect(p.x, p.y, p.w, 11, 5, p.t === 'move' ? '#fb923c' : '#4ade80'));
        g.img('🦘', px, py - 14, 34);
        g.text('الارتفاع: ' + AR_NUM(best) + ' م', 200, 28, { size: 16, color: '#a6acd0' });
      }
    };
  }
});

/* ---------------- 🚁 الهليكوبتر ---------------- */
defineGame('copter', {
  size: [640, 400],
  init(g) {
    let y = 200, v = 0, up = false, walls = [], t = 0, sp = 220, score = 0, gap = 210, off = 0, dirn = 1, blocks = [];
    return {
      pointerdown() { up = true; }, pointerup() { up = false; },
      keydown(k) { if (k === ' ' || k === 'ArrowUp') up = true; },
      keyup(k) { if (k === ' ' || k === 'ArrowUp') up = false; },
      update(dt) {
        v += (up ? -820 : 700) * dt;
        v = g.clamp(v, -320, 340);
        y += v * dt;
        sp += dt * 5; score += dt * 12; g.setScore(score);
        gap = Math.max(105, 210 - score * .06);
        t -= dt;
        if (t <= 0) {
          t = .09;
          off += dirn * g.rand(4, 11);
          if (off > 90) dirn = -1; if (off < -90) dirn = 1;
          if (Math.random() < .04) dirn *= -1;
          walls.push({ x: 650, top: 200 + off - gap / 2, bot: 200 + off + gap / 2 });
          if (Math.random() < .05) blocks.push({ x: 660, y: 200 + off - gap / 2 + g.rand(10, gap - 34), w: 26, h: 26 });
        }
        walls.forEach(w => w.x -= sp * dt);
        blocks.forEach(b => b.x -= sp * dt);
        walls = walls.filter(w => w.x > -20);
        blocks = blocks.filter(b => b.x > -30);
        for (const w of walls) {
          if (w.x < 118 && w.x > 66 && (y < w.top || y > w.bot))
            return g.over('تحطمت! 🚁', 'المسافة: ' + Math.floor(score));
        }
        for (const b of blocks) {
          if (g.hit({ x: 70, y: y - 12, w: 44, h: 24 }, b))
            return g.over('اصطدمت بعائق!', 'المسافة: ' + Math.floor(score));
        }
        if (y < 0 || y > 400) return g.over('خرجت عن المسار!', 'المسافة: ' + Math.floor(score));
      },
      draw() {
        g.clear('#0a1420');
        walls.forEach(w => {
          g.rrect(w.x, 0, 10, w.top, 2, '#2f8f6b');
          g.rrect(w.x, w.bot, 10, 400 - w.bot, 2, '#2f8f6b');
        });
        blocks.forEach(b => g.rrect(b.x, b.y, b.w, b.h, 4, '#f87171'));
        g.save(); g.translate(92, y); g.rotate(g.clamp(v / 900, -.4, .4));
        g.img('🚁', 0, 0, 34); g.restore();
        if (up) g.circle(64, y + 6, 4, '#fb923c88');
        g.text(AR_NUM(Math.floor(score)), 580, 28, { size: 20, color: '#a6acd0' });
      }
    };
  }
});

/* ---------------- 💥 معركة الدبابات ---------------- */
defineGame('tanks', {
  size: [640, 420],
  init(g) {
    const GY = 360;
    let terrain = [];
    for (let i = 0; i <= 640; i += 8) terrain.push(GY - Math.sin(i / 90) * 22 - Math.sin(i / 37) * 9);
    const hAt = x => terrain[g.clamp(Math.round(x / 8), 0, 80)];
    let p1 = { x: 70, hp: 100 }, p2 = { x: 560, hp: 100 };
    let turn = 0, ang = 45, pw = 55, shell = null, msg = 'دورك — اضبط الزاوية والقوة', charging = false, wind = g.rand(-30, 30);
    g.setLabel('أنت <b>١٠٠</b> — <b>١٠٠</b> الخصم');
    function fire(who, a, p) {
      const dir = who === 0 ? 1 : -1;
      const t = who === 0 ? p1 : p2;
      shell = { x: t.x + dir * 20, y: hAt(t.x) - 18, vx: Math.cos(a * Math.PI / 180) * p * 4.6 * dir, vy: -Math.sin(a * Math.PI / 180) * p * 4.6, who };
      g.sfx.boom();
    }
    function hitAt(x, y) {
      const other = shell.who === 0 ? p2 : p1;
      const d = g.dist(x, y, other.x, hAt(other.x) - 12);
      if (d < 40) {
        const dmg = Math.round(45 - d * .7);
        other.hp -= dmg; g.sfx.bad();
        msg = 'إصابة! -' + dmg;
        if (shell.who === 0) g.setScore(100 - Math.max(0, p2.hp));
      } else msg = 'أخطأت الهدف!';
      g.setLabel(`أنت <b>${AR_NUM(Math.max(0, p1.hp))}</b> — <b>${AR_NUM(Math.max(0, p2.hp))}</b> الخصم`);
      shell = null;
      if (p2.hp <= 0) return g.win('دمّرت دبابة الخصم! 🏆', 'انتصار ساحق');
      if (p1.hp <= 0) return g.over('دُمّرت دبابتك!', 'حاول مرة أخرى');
      turn = 1 - turn;
      wind = g.rand(-30, 30);
      if (turn === 1) setTimeout(() => {
        const a = g.rand(35, 60), p = g.rand(45, 72);
        fire(1, a, p);
      }, 700);
    }
    return {
      keydown(k) {
        if (turn !== 0 || shell) return;
        if (k === 'ArrowUp' || k === 'w') ang = Math.min(85, ang + 3);
        if (k === 'ArrowDown' || k === 's') ang = Math.max(10, ang - 3);
        if (k === 'ArrowLeft' || k === 'a') pw = Math.max(15, pw - 3);
        if (k === 'ArrowRight' || k === 'd') pw = Math.min(100, pw + 3);
        if (k === ' ') { fire(0, ang, pw); msg = 'أُطلقت القذيفة…'; }
      },
      pointerdown() { if (turn === 0 && !shell) { fire(0, ang, pw); msg = 'أُطلقت القذيفة…'; } },
      update(dt) {
        if (!shell) return;
        shell.vy += 300 * dt; shell.vx += wind * dt * .5;
        shell.x += shell.vx * dt; shell.y += shell.vy * dt;
        if (shell.y > hAt(shell.x) || shell.x < -30 || shell.x > 670) {
          if (shell.x < -30 || shell.x > 670) { msg = 'خرجت القذيفة!'; shell = null; turn = 1 - turn; if (turn === 1) setTimeout(() => fire(1, g.rand(35, 60), g.rand(45, 72)), 700); }
          else hitAt(shell.x, shell.y);
        }
      },
      draw() {
        g.clear('#16233a');
        g.rect(0, 0, 640, 420, '#1b2c47');
        const pts = terrain.map((h, i) => [i * 8, h]);
        g.poly(pts.concat([[640, 420], [0, 420]]), '#3b5c3f');
        [[p1, '#22d39a', 1], [p2, '#f87171', -1]].forEach(([t, c, d]) => {
          const y = hAt(t.x);
          g.rrect(t.x - 20, y - 16, 40, 14, 4, c);
          g.rrect(t.x - 12, y - 24, 24, 10, 4, c);
          g.rect(t.x - 22, y - 4, 44, 5, '#222');
          g.rect(t.x - 24, y - 26, 48, 4, '#0006');
          g.rect(t.x - 24, y - 30, 48 * Math.max(0, t.hp) / 100, 4, c);
        });
        // المدفع
        const y1 = hAt(p1.x);
        g.line(p1.x, y1 - 19, p1.x + Math.cos(ang * Math.PI / 180) * 30, y1 - 19 - Math.sin(ang * Math.PI / 180) * 30, '#e5e7eb', 4);
        if (shell) g.circle(shell.x, shell.y, 4, '#facc15');
        g.text(msg, 320, 26, { size: 15, color: '#e5e7eb' });
        g.text(`الزاوية: ${Math.round(ang)}°  |  القوة: ${Math.round(pw)}  |  الرياح: ${wind > 0 ? '←' : '→'}${Math.abs(Math.round(wind))}`, 320, 400, { size: 13, color: '#a6acd0' });
        if (turn === 0 && !shell) g.text('↑↓ الزاوية · ←→ القوة · مسافة إطلاق', 320, 52, { size: 12, color: '#6f76a0' });
      }
    };
  }
});
