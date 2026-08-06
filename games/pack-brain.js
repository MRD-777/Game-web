/* ================= الحزمة ٨: ذكاء وسرعة =================
   simon · typing · reaction · mathrush · wordguess · colors
=========================================================== */

/* ---------------- 🎵 تسلسل الألوان ---------------- */
defineGame('simon', {
  size: [460, 500],
  init(g) {
    const PADS = [
      { x: 60, y: 100, c: '#22c55e', l: '#86efac', f: 330 },
      { x: 240, y: 100, c: '#ef4444', l: '#fca5a5', f: 415 },
      { x: 60, y: 280, c: '#eab308', l: '#fde68a', f: 495 },
      { x: 240, y: 280, c: '#3b82f6', l: '#93c5fd', f: 660 },
    ];
    const S = 160;
    let seq = [], step = 0, showing = true, showI = 0, showT = .8, lit = -1, round = 0, msg = 'شاهد التسلسل…';
    function next() {
      seq.push(g.randInt(0, 3)); round++;
      showing = true; showI = 0; showT = .6; step = 0;
      msg = 'شاهد التسلسل…';
      g.setLabel('الجولة <b>' + AR_NUM(round) + '</b>');
    }
    next();
    return {
      pointerdown(x, y) {
        if (showing) return;
        const i = PADS.findIndex(p => x > p.x && x < p.x + S && y > p.y && y < p.y + S);
        if (i < 0) return;
        lit = i; setTimeout(() => lit = -1, 180);
        if (i === seq[step]) {
          step++;
          g.setScore(round * 10 + step);
          if (step >= seq.length) {
            msg = 'ممتاز! 👏'; g.sfx.good();
            setTimeout(next, 800);
          }
        } else {
          g.sfx.lose();
          g.over('تسلسل خاطئ! 🎵', 'وصلت للجولة ' + round);
        }
      },
      update(dt) {
        if (!showing) return;
        showT -= dt;
        if (showT <= 0) {
          if (lit >= 0) { lit = -1; showT = .18; showI++; if (showI >= seq.length) { showing = false; msg = 'دورك — أعد التسلسل'; } }
          else { lit = seq[showI]; showT = .42; }
          if (lit >= 0) g.sfx.click();
        }
      },
      draw() {
        g.clear('#101728');
        g.text(msg, 230, 44, { size: 18, color: '#fff' });
        PADS.forEach((p, i) => {
          g.rrect(p.x, p.y, S, S, 18, lit === i ? p.l : p.c);
          if (lit === i) { g.alpha(.35); g.rrect(p.x, p.y, S, S, 18, '#fff'); g.alpha(1); }
        });
        g.circle(230, 280, 52, '#101728');
        g.text('الجولة', 230, 262, { size: 13, color: '#a6acd0' });
        g.text(AR_NUM(round), 230, 292, { size: 30, color: '#fff' });
        g.text('احفظ التسلسل وأعده بنفس الترتيب', 230, 476, { size: 12, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- ⌨️ سرعة الكتابة ---------------- */
defineGame('typing', {
  size: [620, 400],
  init(g) {
    const WORDS = ['كتاب', 'مدرسة', 'شمس', 'قمر', 'بحر', 'جبل', 'وردة', 'سيارة', 'طائرة', 'حاسوب',
      'قلم', 'باب', 'نافذة', 'حديقة', 'مطر', 'ثلج', 'صديق', 'عائلة', 'مدينة', 'قرية',
      'نهر', 'شجرة', 'طعام', 'ماء', 'هاتف', 'كرسي', 'طاولة', 'ساعة', 'مفتاح', 'طريق',
      'سماء', 'نجمة', 'سحاب', 'رياح', 'برنامج', 'لعبة', 'شاشة', 'لوحة', 'رسالة', 'صورة'];
    let word = '', typed = '', done = 0, chars = 0, errs = 0, timer = 60, started = false;
    function pick() { word = g.pick(WORDS); typed = ''; }
    pick();
    g.setLabel('الوقت: <b>٦٠</b>');
    return {
      keydown(k) {
        if (k.length !== 1 && k !== 'Backspace') return;
        started = true;
        if (k === 'Backspace') { typed = typed.slice(0, -1); return; }
        typed += k;
        if (word.startsWith(typed)) {
          if (typed === word) {
            done++; chars += word.length;
            g.setScore(done * 10);
            g.sfx.good(); pick();
          } else g.sfx.click();
        } else { errs++; g.sfx.bad(); typed = typed.slice(0, -1); }
      },
      pointerdown() {
        // إظهار لوحة المفاتيح على الجوال
        let inp = document.getElementById('_typing_input');
        if (!inp) {
          inp = document.createElement('input');
          inp.id = '_typing_input';
          inp.style.cssText = 'position:fixed;opacity:0;bottom:0;right:0;width:1px;height:1px';
          document.body.appendChild(inp);
        }
        inp.focus();
      },
      update(dt) {
        if (!started) return;
        timer -= dt;
        g.setLabel('الوقت: <b>' + AR_NUM(Math.max(0, Math.ceil(timer))) + '</b>');
        if (timer <= 0) {
          const wpm = Math.round(done / 1);
          const acc = chars + errs ? Math.round(chars / (chars + errs) * 100) : 100;
          g.over('انتهى الوقت! ⌨️', `${wpm} كلمة/دقيقة · الدقة ${acc}%`);
        }
      },
      draw() {
        g.clear('#121a2c');
        g.text('اكتب الكلمة الظاهرة بأسرع ما يمكن', 310, 40, { size: 15, color: '#a6acd0' });
        g.rrect(110, 90, 400, 92, 14, '#1d2540');
        // تلوين الأحرف المكتوبة
        const ctx = g.ctx;
        ctx.font = 'bold 44px Cairo, Tahoma, Arial';
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        const w = ctx.measureText(word).width;
        let x = 310 + w / 2;
        for (let i = 0; i < word.length; i++) {
          const ch = word[i];
          ctx.fillStyle = i < typed.length ? '#22d39a' : '#e5e7eb';
          const cw = ctx.measureText(ch).width;
          ctx.fillText(ch, x, 136);
          x -= cw;
        }
        ctx.textAlign = 'center';
        g.text(typed || '…', 310, 218, { size: 22, color: '#7c5cff' });
        g.text('كلمات صحيحة: ' + AR_NUM(done) + '  ·  أخطاء: ' + AR_NUM(errs), 310, 280, { size: 15, color: '#a6acd0' });
        if (!started) g.text('ابدأ الكتابة لتشغيل المؤقت', 310, 330, { size: 14, color: '#6f76a0' });
        g.text('على الجوال: انقر الشاشة لإظهار لوحة المفاتيح', 310, 372, { size: 12, color: '#6f76a0' });
      }
    };
  }
});

/* ---------------- ⚡ اختبار رد الفعل ---------------- */
defineGame('reaction', {
  size: [560, 400],
  init(g) {
    let state = 'wait', t = 0, start = 0, results = [], msg = 'انقر للبدء', round = 0;
    return {
      pointerdown() {
        if (state === 'wait') { state = 'ready'; t = g.rand(1.2, 3.8); msg = 'انتظر اللون الأخضر…'; return; }
        if (state === 'ready') { state = 'wait'; msg = 'مبكر جدًا! انقر للمحاولة ثانية'; g.sfx.bad(); return; }
        if (state === 'go') {
          const ms = Math.round(performance.now() - start);
          results.push(ms); round++;
          g.sfx.good();
          const avg = Math.round(results.reduce((a, b) => a + b, 0) / results.length);
          g.setScore(Math.max(0, 600 - avg));
          g.setLabel('المتوسط: <b>' + AR_NUM(avg) + '</b> ملّي');
          if (round >= 5) {
            const best = Math.min(...results);
            return g.win('انتهى الاختبار! ⚡', `أفضل زمن ${best} ملّي · المتوسط ${avg} ملّي`);
          }
          state = 'wait'; msg = `${ms} ملّي ثانية — انقر للجولة التالية`;
        }
      },
      keydown(k) { if (k === ' ') this.pointerdown(); },
      update(dt) {
        if (state === 'ready') {
          t -= dt;
          if (t <= 0) { state = 'go'; start = performance.now(); msg = 'انقر الآن!'; }
        }
      },
      draw() {
        const col = state === 'go' ? '#22c55e' : state === 'ready' ? '#ef4444' : '#1e2740';
        g.clear(col);
        g.text(msg, 280, 170, { size: 26, color: '#fff' });
        g.text('الجولة ' + AR_NUM(round + Math.min(1, 5 - round)) + ' من ٥', 280, 220, { size: 15, color: '#ffffffbb' });
        if (results.length) {
          g.text('أزمنتك: ' + results.map(r => AR_NUM(r)).join(' · ') + ' ملّي', 280, 330, { size: 14, color: '#ffffffcc' });
        }
        if (state === 'wait' && !results.length)
          g.text('انتظر تحوّل الشاشة للأخضر ثم انقر بأقصى سرعة', 280, 270, { size: 14, color: '#a6acd0' });
      }
    };
  }
});

/* ---------------- ➗ تحدي الرياضيات ---------------- */
defineGame('mathrush', {
  size: [560, 460],
  init(g) {
    let q = null, opts = [], score = 0, timer = 60, streak = 0, lvl = 1, answered = 0, correct = 0;
    function make() {
      const ops = lvl < 3 ? ['+', '-'] : lvl < 5 ? ['+', '-', '×'] : ['+', '-', '×', '÷'];
      const op = g.pick(ops);
      let a, b, r;
      const max = 10 + lvl * 6;
      if (op === '+') { a = g.randInt(2, max); b = g.randInt(2, max); r = a + b; }
      else if (op === '-') { a = g.randInt(5, max); b = g.randInt(1, a); r = a - b; }
      else if (op === '×') { a = g.randInt(2, 4 + lvl); b = g.randInt(2, 9); r = a * b; }
      else { b = g.randInt(2, 9); r = g.randInt(2, 9); a = b * r; }
      q = { t: `${a} ${op} ${b}`, r };
      const set = new Set([r]);
      while (set.size < 4) {
        const d = r + g.randInt(-8, 8) * (Math.random() < .5 ? 1 : 2);
        if (d >= 0 && d !== r) set.add(d);
      }
      opts = [...set].sort(() => Math.random() - .5);
    }
    make();
    g.setLabel('الوقت: <b>٦٠</b>');
    return {
      pointerdown(x, y) {
        const i = Math.floor((y - 250) / 78) * 2 + (x < 280 ? 1 : 0);
        if (i < 0 || i > 3) return;
        answered++;
        if (opts[i] === q.r) {
          correct++; streak++;
          score += 10 + Math.min(20, streak * 2); g.setScore(score);
          lvl = 1 + Math.floor(correct / 5);
          g.sfx.good(); timer = Math.min(60, timer + 1);
        } else { streak = 0; score = Math.max(0, score - 5); g.setScore(score); g.sfx.bad(); timer -= 3; }
        make();
      },
      keydown(k) { if (k >= '1' && k <= '4') this.pointerdown(k === '2' || k === '4' ? 100 : 400, 250 + (k > '2' ? 78 : 0)); },
      update(dt) {
        timer -= dt;
        g.setLabel('الوقت: <b>' + AR_NUM(Math.max(0, Math.ceil(timer))) + '</b>');
        if (timer <= 0) {
          const acc = answered ? Math.round(correct / answered * 100) : 0;
          g.over('انتهى الوقت! ➗', `${correct} إجابة صحيحة · الدقة ${acc}%`);
        }
      },
      draw() {
        g.clear('#131b2e');
        g.rrect(80, 60, 400, 130, 16, '#1e2742');
        g.text(q.t + ' = ؟', 280, 125, { size: 46, color: '#fff' });
        if (streak > 1) g.text('🔥 متتالية ×' + AR_NUM(streak), 280, 216, { size: 16, color: '#facc15' });
        else g.text('المستوى ' + AR_NUM(lvl), 280, 216, { size: 15, color: '#a6acd0' });
        opts.forEach((v, i) => {
          const col = i % 2 === 0 ? 300 : 40, row = 250 + Math.floor(i / 2) * 78;
          g.rrect(col, row, 220, 66, 12, '#2b3454');
          g.text(String(v), col + 110, row + 33, { size: 30, color: '#fff' });
        });
      }
    };
  }
});

/* ---------------- 🔤 خمن الكلمة ---------------- */
defineGame('wordguess', {
  size: [620, 480],
  init(g) {
    const WORDS = [
      ['مدرسة', 'مكان للتعليم'], ['طائرة', 'وسيلة نقل تطير'], ['بستان', 'حديقة أشجار مثمرة'],
      ['قاموس', 'كتاب لمعاني الكلمات'], ['حاسوب', 'جهاز إلكتروني للعمل'], ['مكتبة', 'مكان يجمع الكتب'],
      ['صحراء', 'أرض واسعة من الرمال'], ['شلال', 'ماء يسقط من علو'], ['بحيرة', 'مسطح مائي بين اليابسة'],
      ['نجوم', 'تضيء السماء ليلًا'], ['قطار', 'مركبة تسير على قضبان'], ['مصباح', 'أداة للإضاءة'],
      ['سلحفاة', 'حيوان بطيء يحمل بيته'], ['فراشة', 'حشرة ملوّنة تطير'], ['عصفور', 'طائر صغير يغرد'],
      ['رمضان', 'شهر الصيام'], ['ملعب', 'مكان ممارسة الرياضة'], ['طبيب', 'يعالج المرضى'],
      ['مهندس', 'يصمم ويبني'], ['خباز', 'يصنع الخبز'],
    ];
    const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
    let pair = g.pick(WORDS), word = pair[0], hint = pair[1];
    let guessed = new Set(), wrong = 0, wins = 0, msg = '';
    const MAXW = 7;
    const norm = ch => ch.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    g.setLabel('محاولات: <b>٧</b>');
    function guess(ch) {
      if (guessed.has(ch)) return;
      guessed.add(ch);
      const hit = word.split('').some(c => norm(c) === norm(ch));
      if (hit) {
        g.sfx.pick();
        if (word.split('').every(c => guessed.has(norm(c)) || [...guessed].some(x => norm(x) === norm(c)))) {
          wins++; g.setScore(wins * 100 + (MAXW - wrong) * 20);
          g.sfx.win(); msg = 'أحسنت! 🎉';
          setTimeout(() => {
            pair = g.pick(WORDS); word = pair[0]; hint = pair[1];
            guessed = new Set(); wrong = 0; msg = '';
            g.setLabel('محاولات: <b>٧</b>');
          }, 1300);
        }
      } else {
        wrong++; g.sfx.bad();
        g.setLabel('محاولات: <b>' + AR_NUM(MAXW - wrong) + '</b>');
        if (wrong >= MAXW) g.over('نفدت المحاولات!', 'الكلمة كانت: ' + word);
      }
    }
    return {
      keydown(k) { if (LETTERS.includes(norm(k))) guess(norm(k)); },
      pointerdown(x, y) {
        if (y < 300) return;
        const c = Math.floor((620 - x) / 42), r = Math.floor((y - 300) / 46);
        const i = r * 14 + c;
        if (i >= 0 && i < LETTERS.length) guess(LETTERS[i]);
      },
      update() {},
      draw() {
        g.clear('#141b2d');
        g.text('التلميح: ' + hint, 310, 40, { size: 17, color: '#a6acd0' });
        // الكلمة
        const n = word.length, bw = 56, total = n * (bw + 8);
        word.split('').forEach((ch, i) => {
          const x = 310 + total / 2 - (i + 1) * (bw + 8) + 4;
          const shown = [...guessed].some(gg => norm(gg) === norm(ch));
          g.rrect(x, 90, bw, 66, 8, shown ? '#22d39a' : '#232b47');
          if (shown) g.text(ch, x + bw / 2, 123, { size: 32, color: '#0b3d24' });
        });
        // المحاولات
        for (let i = 0; i < MAXW; i++)
          g.text(i < wrong ? '🖤' : '❤️', 200 + i * 34, 200, { size: 22 });
        if (msg) g.text(msg, 310, 250, { size: 22, color: '#facc15' });
        else g.text('اختر حرفًا من الأسفل أو استخدم لوحة المفاتيح', 310, 250, { size: 13, color: '#6f76a0' });
        // الحروف
        LETTERS.forEach((ch, i) => {
          const c = i % 14, r = Math.floor(i / 14);
          const x = 620 - (c + 1) * 42, y = 300 + r * 46;
          const used = guessed.has(ch);
          const hit = used && word.split('').some(w => norm(w) === norm(ch));
          g.rrect(x + 3, y + 3, 36, 40, 7, used ? (hit ? '#166534' : '#7f1d1d') : '#2b3454');
          g.text(ch, x + 21, y + 23, { size: 20, color: used ? '#ffffff88' : '#fff' });
        });
      }
    };
  }
});

/* ---------------- 🌈 تطابق الألوان ---------------- */
defineGame('colors', {
  size: [520, 440],
  init(g) {
    const NAMES = ['أحمر', 'أزرق', 'أخضر', 'أصفر', 'بنفسجي', 'برتقالي'];
    const HEX = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316'];
    let word = 0, ink = 0, match = false, timer = 45, score = 0, streak = 0, answered = 0, right = 0;
    function make() {
      word = g.randInt(0, 5);
      match = Math.random() < .5;
      ink = match ? word : (word + g.randInt(1, 5)) % 6;
    }
    make();
    g.setLabel('الوقت: <b>٤٥</b>');
    function answer(yes) {
      answered++;
      if (yes === (word === ink)) {
        right++; streak++;
        score += 10 + Math.min(20, streak * 2); g.setScore(score);
        g.sfx.good(); timer = Math.min(45, timer + .6);
      } else {
        streak = 0; timer -= 3; g.sfx.bad();
        score = Math.max(0, score - 5); g.setScore(score);
      }
      make();
    }
    return {
      pointerdown(x, y) {
        if (y < 300) return;
        answer(x > 260);
      },
      keydown(k) {
        if (k === 'ArrowRight' || k === 'y') answer(true);
        if (k === 'ArrowLeft' || k === 'n') answer(false);
      },
      update(dt) {
        timer -= dt;
        g.setLabel('الوقت: <b>' + AR_NUM(Math.max(0, Math.ceil(timer))) + '</b>');
        if (timer <= 0) {
          const acc = answered ? Math.round(right / answered * 100) : 0;
          g.over('انتهى الوقت! 🌈', `${right} إجابة صحيحة · الدقة ${acc}%`);
        }
      },
      draw() {
        g.clear('#121a2c');
        g.text('هل يطابق اسم اللون لونه الحقيقي؟', 260, 44, { size: 16, color: '#a6acd0' });
        g.rrect(90, 90, 340, 140, 16, '#1d2540');
        g.text(NAMES[word], 260, 160, { size: 58, color: HEX[ink] });
        if (streak > 1) g.text('🔥 متتالية ×' + AR_NUM(streak), 260, 266, { size: 16, color: '#facc15' });
        g.rrect(280, 310, 200, 86, 14, '#166534');
        g.text('✔ نعم', 380, 353, { size: 26, color: '#fff' });
        g.rrect(40, 310, 200, 86, 14, '#7f1d1d');
        g.text('✘ لا', 140, 353, { size: 26, color: '#fff' });
        g.text('يمكنك استخدام سهمي ← →', 260, 420, { size: 12, color: '#6f76a0' });
      }
    };
  }
});
