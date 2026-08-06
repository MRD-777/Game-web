/* ================= الحزمة ٣: سباق ورياضة =================
   racer · moto · crossing · basket · penalty · archery
=========================================================== */

/* ---------------- 🏎️ سباق السيارات ---------------- */
defineGame('racer', {
  size: [420, 520],
  init(g) {
    const LANES = [70, 150, 230, 310], CW = 54, CH = 88;
    let lane = 1, x = LANES[1], cars = [], t = 0, sp = 260, dist = 0, road = 0, cd = 0;
    const EMO = ['🚗', '🚙', '🚕', '🚌', '🚚'];
    return {
      keydown(k) {
        if ((k === 'ArrowLeft' || k === 'a') && lane < 3) { lane++; g.sfx.click(); }
        if ((k === 'ArrowRight' || k === 'd') && lane > 0) { lane--; g.sfx.click(); }
      },
      pointerdown(px) { const l = LANES.findIndex((v, i) => px < v + 40 || i === 3); lane = g.clamp(l, 0, 3); },
      update(dt) {
        x += (LANES[lane] - x) * Math.min(1, dt * 12);
        sp += dt * 9; dist += sp * dt / 12; road += sp * dt;
        g.setScore(dist);
        t -= dt;
        if (t <= 0) {
          t = g.rand(.42, .95) * (270 / sp) + .22;
          const l = g.randInt(0, 3);
          if (!cars.some(c => c.y > -180 && Math.abs(LANES[l] - c.x) < 5))
            cars.push({ x: LANES[l], y: -CH, e: g.pick(EMO), v: g.rand(30, 110) });
        }
        cars.forEach(c => c.y += (sp - c.v) * dt);
        cars = cars.filter(c => c.y < 620);
        for (const c of cars) {
          if (Math.abs(c.x - x) < CW - 12 && Math.abs(c.y - 400) < CH - 16) {
            g.sfx.boom();
            return g.over('اصطدمت! 💥', 'قطعت ' + Math.floor(dist) + ' متر');
          }
        }
      },
      draw() {
        g.clear('#20242f');
        g.rect(40, 0, 340, 520, '#33384a');
        [40, 380].forEach(px => g.rect(px - 4, 0, 8, 520, '#e5e7eb'));
        for (let i = -1; i < 9; i++) {
          const y = (i * 70 + road % 70);
          [122, 202, 282].forEach(px => g.rect(px - 3, y, 6, 40, '#ffffff55'));
        }
        cars.forEach(c => g.img(c.e, c.x, c.y, 52));
        g.img('🏎️', x, 400, 56);
        g.text(AR_NUM(Math.floor(dist)) + ' م', 210, 30, { size: 20, color: '#fff' });
        g.text('السرعة ' + AR_NUM(Math.floor(sp / 3)) + ' كم/س', 210, 56, { size: 13, color: '#a6acd0' });
      }
    };
  }
});

/* ---------------- 🏍️ دراجة الطرق ---------------- */
defineGame('moto', {
  size: [420, 520],
  init(g) {
    let x = 210, obs = [], nitro = [], t = 0, sp = 250, dist = 0, road = 0, boost = 0, curve = 0, cd = 0;
    return {
      update(dt) {
        if (g.left()) x -= 300 * dt;
        if (g.right()) x += 300 * dt;
        cd += dt;
        if (cd > 2.5) { cd = 0; curve = g.rand(-1, 1); }
        const off = Math.sin(road / 260) * 46 * curve;
        const L = 60 + off, R = 360 + off;
        x = g.clamp(x, 20, 400);
        boost = Math.max(0, boost - dt);
        const cur = sp + (boost > 0 ? 190 : 0);
        sp += dt * 7; road += cur * dt; dist += cur * dt / 12;
        g.setScore(dist);
        g.setLabel(boost > 0 ? '🔥 <b>نيترو!</b>' : '');
        t -= dt;
        if (t <= 0) {
          t = g.rand(.4, .9) * (260 / cur) + .2;
          const o = Math.sin((road + 560) / 260) * 46 * curve;
          if (Math.random() < .22) nitro.push({ x: g.rand(80 + o, 340 + o), y: -30 });
          else obs.push({ x: g.rand(70 + o, 350 + o), y: -40, e: g.pick(['🛢️', '🚧', '🪨']) });
        }
        obs.forEach(o => o.y += cur * dt);
        nitro.forEach(o => o.y += cur * dt);
        obs = obs.filter(o => o.y < 560); nitro = nitro.filter(o => o.y < 560);
        for (const o of obs) if (Math.abs(o.x - x) < 30 && Math.abs(o.y - 420) < 32) {
          g.sfx.boom(); return g.over('حادث! 💥', 'قطعت ' + Math.floor(dist) + ' متر');
        }
        for (let i = nitro.length - 1; i >= 0; i--) {
          const o = nitro[i];
          if (Math.abs(o.x - x) < 30 && Math.abs(o.y - 420) < 32) { nitro.splice(i, 1); boost = 2.2; g.sfx.good(); }
        }
        if (x < L - 30 || x > R + 30) { g.sfx.bad(); return g.over('خرجت عن الطريق!', 'قطعت ' + Math.floor(dist) + ' متر'); }
      },
      draw() {
        g.clear('#1d3a24');
        const off = Math.sin(road / 260) * 46 * curve;
        for (let i = 0; i < 27; i++) {
          const y = i * 20, o = Math.sin((road + (520 - y) * 1.0) / 260) * 46 * curve;
          g.rect(60 + o, y, 300, 21, '#3a4054');
          if (Math.floor((road / 26 + i)) % 3 === 0) g.rect(206 + o, y, 8, 21, '#ffffff66');
        }
        obs.forEach(o => g.img(o.e, o.x, o.y, 32));
        nitro.forEach(o => g.img('⚡', o.x, o.y, 28));
        g.img('🏍️', x, 420, 46);
        if (boost > 0) g.img('💨', x, 462, 26);
        g.text(AR_NUM(Math.floor(dist)) + ' م', 210, 28, { size: 20, color: '#fff' });
      }
    };
  }
});

/* ---------------- 🐸 عبور الطريق ---------------- */
defineGame('crossing', {
  size: [560, 480],
  init(g) {
    const R = 40;
    let px = 280, py = 440, score = 0, lvl = 1, moveCd = 0;
    let rows = [];
    function build() {
      rows = [];
      for (let i = 1; i <= 9; i++) {
        const water = i >= 5 && i <= 7;
        rows.push({
          y: 440 - i * R, water,
          dir: i % 2 ? 1 : -1,
          sp: g.rand(50, 95) + lvl * 12,
          items: Array.from({ length: water ? 3 : g.randInt(2, 3) }, (_, k) => ({
            x: k * 190 + g.rand(0, 60), w: water ? 110 : 62
          })),
          e: water ? '🪵' : g.pick(['🚗', '🚚', '🚕'])
        });
      }
    }
    build(); g.setLabel('المستوى <b>١</b>');
    function move(dx, dy) {
      if (moveCd > 0) return;
      moveCd = .1;
      px = g.clamp(px + dx * R, 20, 540); py = g.clamp(py + dy * R, 20, 440);
      g.sfx.click();
      if (py <= 40) {
        score += 100 * lvl; g.setScore(score); lvl++; g.sfx.win();
        g.setLabel('المستوى <b>' + AR_NUM(lvl) + '</b>');
        px = 280; py = 440; build();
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
        const dx = x - px, dy = y - py;
        if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0); else move(0, Math.sign(dy));
      },
      update(dt) {
        moveCd -= dt;
        rows.forEach(r => r.items.forEach(it => {
          it.x += r.dir * r.sp * dt;
          if (it.x > 600) it.x = -it.w - 40; if (it.x < -it.w - 40) it.x = 600;
        }));
        const row = rows.find(r => Math.abs(r.y + 20 - py) < 16);
        if (row) {
          const on = row.items.find(it => px > it.x - 6 && px < it.x + it.w + 6);
          if (row.water) {
            if (!on) return g.over('سقطت في الماء! 💧', 'وصلت للمستوى ' + lvl);
            px += row.dir * row.sp * dt;
            if (px < 6 || px > 554) return g.over('جرفك التيار!', 'وصلت للمستوى ' + lvl);
          } else if (on) { g.sfx.boom(); return g.over('دهستك سيارة! 🚗', 'وصلت للمستوى ' + lvl); }
        }
      },
      draw() {
        g.clear('#2b2f3d');
        g.rect(0, 0, 560, 40, '#22d39a');
        g.rect(0, 440, 560, 40, '#3f7d4d');
        rows.forEach(r => {
          g.rect(0, r.y, 560, R, r.water ? '#1c4f7a' : '#3a3f52');
          if (!r.water) g.rect(0, r.y + 19, 560, 3, '#ffffff22');
          r.items.forEach(it => {
            if (r.water) g.rrect(it.x, r.y + 8, it.w, 26, 8, '#7a5230');
            else g.img(r.e, it.x + 30, r.y + 20, 34);
          });
        });
        g.text('🏁 الهدف', 60, 20, { size: 14, color: '#06301f' });
        g.img('🐸', px, py, 32);
      }
    };
  }
});

/* ---------------- 🏀 كرة السلة ---------------- */
defineGame('basket', {
  size: [560, 480],
  init(g) {
    let ball = { x: 110, y: 400, vx: 0, vy: 0, fly: false };
    let hoop = { x: 420, y: 190, w: 78, d: 1, sp: 0 };
    let drag = null, score = 0, shots = 0, streak = 0, timer = 60, scored = false;
    g.setLabel('الوقت: <b>٦٠</b>');
    function reset() { ball = { x: 110, y: 400, vx: 0, vy: 0, fly: false }; scored = false; }
    return {
      pointerdown(x, y) { if (!ball.fly) drag = { x, y }; },
      pointermove(x, y) { if (drag) drag.cx = x, drag.cy = y; },
      pointerup(x, y) {
        if (!drag || ball.fly) { drag = null; return; }
        const dx = (drag.x - x) * 3.1, dy = (drag.y - y) * 3.1;
        if (Math.abs(dx) + Math.abs(dy) < 40) { drag = null; return; }
        ball.vx = g.clamp(dx, -900, 900); ball.vy = g.clamp(dy, -1100, 200);
        ball.fly = true; shots++; drag = null; g.sfx.jump();
      },
      update(dt) {
        timer -= dt;
        g.setLabel('الوقت: <b>' + AR_NUM(Math.max(0, Math.ceil(timer))) + '</b>');
        if (timer <= 0) return g.over('انتهى الوقت! ⏱️', `سجلت ${score} من ${shots} تسديدة`);
        hoop.sp = 26 + score * 1.6;
        hoop.y += hoop.d * hoop.sp * dt;
        if (hoop.y > 300) hoop.d = -1; if (hoop.y < 120) hoop.d = 1;
        if (!ball.fly) return;
        ball.vy += 1150 * dt;
        ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        if (ball.x > 545) { ball.x = 545; ball.vx *= -.6; }
        if (ball.x < 15) { ball.x = 15; ball.vx *= -.6; }
        // تسجيل: يمر من فوق الحلقة للأسفل
        if (!scored && ball.vy > 0 && ball.x > hoop.x + 8 && ball.x < hoop.x + hoop.w - 8 &&
            ball.y > hoop.y - 6 && ball.y < hoop.y + 16) {
          scored = true; streak++;
          const pts = 2 + Math.min(3, streak - 1);
          score += pts; g.setScore(score); g.sfx.good();
        }
        if (ball.y > 470) {
          if (!scored) { streak = 0; g.sfx.bad(); }
          reset();
        }
      },
      draw() {
        g.clear('#1a2033');
        g.rect(0, 440, 560, 40, '#8a5a2b');
        for (let i = 0; i < 12; i++) g.rect(i * 48, 440, 3, 40, '#00000022');
        // اللوحة والسلة
        g.rrect(hoop.x + hoop.w - 6, hoop.y - 62, 12, 78, 3, '#e5e7eb');
        g.rect(hoop.x, hoop.y, hoop.w, 6, '#f97316');
        for (let i = 0; i <= 6; i++) g.line(hoop.x + i * (hoop.w / 6), hoop.y + 6, hoop.x + hoop.w / 2, hoop.y + 32, '#ffffff77', 1.5);
        if (drag && drag.cx != null) {
          g.line(ball.x, ball.y, drag.cx, drag.cy, '#7c5cff', 3);
          const dx = (drag.x - drag.cx) * 3.1, dy = (drag.y - drag.cy) * 3.1;
          let sx = ball.x, sy = ball.y, vx = dx, vy = dy;
          for (let i = 0; i < 26; i++) {
            vy += 1150 * .028; sx += vx * .028; sy += vy * .028;
            if (sy > 470) break;
            g.circle(sx, sy, 2, '#ffffff55');
          }
        }
        g.img('🏀', ball.x, ball.y, 34);
        g.text('اسحب من الكرة وأفلت للتسديد', 280, 30, { size: 14, color: '#a6acd0' });
        if (streak > 1) g.text('🔥 سلسلة ' + AR_NUM(streak), 280, 56, { size: 15, color: '#facc15' });
      }
    };
  }
});

/* ---------------- ⚽ ركلات الترجيح ---------------- */
defineGame('penalty', {
  size: [560, 460],
  init(g) {
    let phase = 'aim', aim = { x: 280, y: 190 }, dirn = 1, power = 0, pdir = 1;
    let ball = { x: 280, y: 400, vx: 0, vy: 0, t: 0 };
    let gk = { x: 280, tx: 280, dive: 0 };
    let goals = 0, tries = 0, msg = 'حرّك الهدف ثم انقر للتسديد';
    g.setLabel('المحاولات: <b>٠</b>/٥');
    function reset() {
      phase = 'aim'; ball = { x: 280, y: 400, vx: 0, vy: 0, t: 0 };
      gk = { x: 280, tx: 280, dive: 0 }; power = 0;
    }
    return {
      pointerdown() {
        if (phase === 'aim') { phase = 'power'; }
        else if (phase === 'power') {
          phase = 'kick'; tries++;
          const tx = aim.x, ty = aim.y;
          ball.vx = (tx - 280) / 34 * (power / 55);
          ball.vy = -(400 - ty) / 34 * (power / 55);
          gk.tx = 280 + g.pick([-150, -80, 0, 80, 150]) * g.rand(.7, 1.15);
          g.sfx.jump();
          g.setLabel('المحاولات: <b>' + AR_NUM(tries) + '</b>/٥');
        }
      },
      keydown(k) { if (k === ' ') this.pointerdown(); },
      update(dt) {
        if (phase === 'aim') {
          aim.x += dirn * 210 * dt;
          if (aim.x > 460) dirn = -1; if (aim.x < 100) dirn = 1;
          aim.y = 175 + Math.sin(performance.now() / 420) * 45;
        } else if (phase === 'power') {
          power += pdir * 130 * dt;
          if (power > 100) { power = 100; pdir = -1; }
          if (power < 10) { power = 10; pdir = 1; }
        } else if (phase === 'kick') {
          ball.t += dt;
          ball.x += ball.vx * dt * 60; ball.y += ball.vy * dt * 60;
          gk.x += (gk.tx - gk.x) * Math.min(1, dt * 4.5);
          if (ball.y < 210) {
            const inGoal = ball.x > 110 && ball.x < 450 && ball.y > 90;
            const saved = Math.abs(ball.x - gk.x) < 52 && Math.abs(ball.y - 195) < 70;
            if (saved) { msg = 'تصدى الحارس! 🧤'; g.sfx.bad(); }
            else if (inGoal) { goals++; g.setScore(goals * 100); msg = 'هدف رائع! ⚽🥅'; g.sfx.good(); }
            else { msg = 'خارج المرمى!'; g.sfx.bad(); }
            phase = 'done';
            setTimeout(() => {
              if (tries >= 5) {
                if (goals >= 3) g.win(`سجلت ${goals} من ٥! 🏆`, 'أداء ممتاز');
                else g.over(`سجلت ${goals} من ٥`, 'حاول مرة أخرى');
              } else { reset(); msg = 'حرّك الهدف ثم انقر للتسديد'; }
            }, 1100);
          }
        }
      },
      draw() {
        g.clear('#2f7d3d');
        for (let i = 0; i < 10; i++) g.rect(0, 210 + i * 26, 560, 13, '#00000012');
        // المرمى
        g.rect(105, 85, 350, 8, '#fff');
        g.rect(105, 85, 8, 125, '#fff');
        g.rect(447, 85, 8, 125, '#fff');
        for (let i = 0; i < 18; i++) g.line(113 + i * 19, 93, 113 + i * 19, 208, '#ffffff44', 1);
        for (let i = 0; i < 7; i++) g.line(113, 93 + i * 19, 447, 93 + i * 19, '#ffffff44', 1);
        g.img('🧤', gk.x, 165, 44);
        g.rrect(gk.x - 18, 175, 36, 44, 8, '#facc15');
        if (phase === 'aim' || phase === 'power') {
          g.scircle(aim.x, aim.y, 16, '#f87171', 3);
          g.line(aim.x - 22, aim.y, aim.x + 22, aim.y, '#f87171', 2);
          g.line(aim.x, aim.y - 22, aim.x, aim.y + 22, '#f87171', 2);
        }
        g.img('⚽', ball.x, ball.y, 30);
        if (phase === 'power') {
          g.rrect(180, 430, 200, 16, 8, '#00000055');
          g.rrect(182, 432, 196 * power / 100, 12, 6, power > 80 ? '#f87171' : '#22d39a');
          g.text('القوة', 280, 418, { size: 12, color: '#fff' });
        }
        g.text(msg, 280, 40, { size: 16, color: '#fff' });
        g.text('الأهداف: ' + AR_NUM(goals), 60, 40, { size: 15, color: '#facc15' });
      }
    };
  }
});

/* ---------------- 🏹 الرماية بالقوس ---------------- */
defineGame('archery', {
  size: [640, 440],
  init(g) {
    let ang = 45, pw = 60, phase = 'ang', arrow = null, score = 0, shots = 0;
    let target = { x: 520, y: 240, r: 58, d: 1, sp: 0 };
    let wind = g.rand(-25, 25), msg = 'انقر لتثبيت الزاوية';
    g.setLabel('السهام: <b>٠</b>/١٠');
    return {
      pointerdown() {
        if (phase === 'ang') { phase = 'pw'; msg = 'انقر لتحديد القوة'; }
        else if (phase === 'pw') {
          phase = 'fly'; shots++;
          arrow = { x: 70, y: 330, vx: Math.cos(-ang * Math.PI / 180) * pw * 7, vy: Math.sin(-ang * Math.PI / 180) * pw * 7 };
          g.sfx.jump();
          g.setLabel('السهام: <b>' + AR_NUM(shots) + '</b>/١٠');
        }
      },
      keydown(k) { if (k === ' ') this.pointerdown(); },
      update(dt) {
        if (phase === 'ang') ang = 45 + Math.sin(performance.now() / 500) * 35;
        else if (phase === 'pw') pw = 60 + Math.sin(performance.now() / 330) * 38;
        target.sp = 20 + score * .35;
        target.y += target.d * target.sp * dt;
        if (target.y > 330) target.d = -1; if (target.y < 110) target.d = 1;
        if (phase === 'fly' && arrow) {
          arrow.vy += 290 * dt; arrow.vx += wind * dt;
          arrow.x += arrow.vx * dt; arrow.y += arrow.vy * dt;
          const d = g.dist(arrow.x, arrow.y, target.x, target.y);
          if (d < target.r) {
            const pts = d < 12 ? 50 : d < 26 ? 25 : d < 42 ? 10 : 5;
            score += pts; g.setScore(score);
            msg = pts === 50 ? 'في المنتصف تمامًا! 🎯 +٥٠' : '+' + AR_NUM(pts) + ' نقطة';
            (pts >= 25 ? g.sfx.good : g.sfx.pick)();
            phase = 'wait';
          } else if (arrow.y > 400 || arrow.x > 660) {
            msg = 'أخطأت الهدف!'; g.sfx.bad(); phase = 'wait';
          }
          if (phase === 'wait') setTimeout(() => {
            if (shots >= 10) {
              if (score >= 200) g.win('رامٍ محترف! 🏆', 'مجموع النقاط: ' + score);
              else g.over('انتهت السهام', 'مجموع النقاط: ' + score);
            } else { phase = 'ang'; arrow = null; wind = g.rand(-25, 25); msg = 'انقر لتثبيت الزاوية'; }
          }, 900);
        }
      },
      draw() {
        g.clear('#87b6d9');
        g.rect(0, 380, 640, 60, '#4a7c3f');
        g.rect(0, 300, 640, 82, '#5e9450');
        // الهدف
        [[target.r, '#f8f8f8'], [42, '#111827'], [26, '#3b82f6'], [12, '#ef4444']].forEach(([r, c]) =>
          g.circle(target.x, target.y, r, c));
        g.circle(target.x, target.y, 5, '#fff');
        // القوس
        g.save(); g.translate(70, 330); g.rotate(-ang * Math.PI / 180);
        g.rrect(-6, -26, 8, 52, 4, '#8a5a2b');
        if (phase !== 'fly') g.rrect(0, -3, 34, 6, 3, '#e5e7eb');
        g.restore();
        if (arrow) { g.save(); g.translate(arrow.x, arrow.y); g.rotate(Math.atan2(arrow.vy, arrow.vx)); g.rrect(-16, -2, 32, 4, 2, '#4b3621'); g.poly([[16, 0], [8, -5], [8, 5]], '#e5e7eb'); g.restore(); }
        // مؤشرات
        g.text(msg, 320, 34, { size: 17, color: '#0f2337' });
        g.text(`الزاوية ${Math.round(ang)}° · القوة ${Math.round(pw)} · الرياح ${wind > 0 ? '→' : '←'}${Math.abs(Math.round(wind))}`, 320, 414, { size: 13, color: '#eaf5ff' });
        if (phase === 'pw') { g.rrect(40, 60, 160, 14, 7, '#0004'); g.rrect(42, 62, 156 * pw / 100, 10, 5, '#f87171'); }
      }
    };
  }
});
