/* Amenti-Studios/romeo-and-juliet/duel.js · 2026-10-05 22:00 UTC · fencing rewritten 2026-12-20
   ===========================================================================
   THE DUEL ON THE BRIDGE, AND THE RIVER'S GLITTER.

   Drawn on one canvas over the dawn, in the coordinates of the stills
   themselves (1456 × 816), mapped every frame through the same cover-fit and
   slow push the CSS applies — so a duellist stands on the bridge and stays on
   it as the picture moves.

   Not troops: two men on Ponte Pietra, small against the morning, fighting.
   Their blades catch the low sun — a glint on the tip as a blade turns, a
   bright star where steel meets steel.

   WITH THE PROLOGUE: when the sound is on, the Chorus speaks his sonnet and its
   swords clash on the last word of each quatrain. Then the duel is HIS: the
   men break, circle, wind up, and their broad blow lands — a big star of steel
   on the bridge — at the exact instant the clash is heard. Between those, the
   duel stays silent so the sonnet has the air. When the sonnet is done, the
   duel goes back to its own phrase, its contacts heard far off across the water.

   The river glitters where the sun lies on it, a different stretch of water
   in each still, weighted by how much of that still is showing.
   Reduced motion: none of this runs.
   =========================================================================== */
(function () {
  var cv = document.getElementById('duel');
  if (!cv || !cv.getContext) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var g = cv.getContext('2d'), hero = cv.parentNode;
  var IW = 1456, IH = 816;
  var layers = [].slice.call(document.querySelectorAll('.dawn'));
  var W = 0, H = 0, DPR = 1;
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }
  size(); window.addEventListener('resize', size);
  /* where an image point lands on screen, through cover-fit and the push */
  function mapper(el) {
    var r = el.getBoundingClientRect(), h = hero.getBoundingClientRect();
    var c = Math.max(r.width / IW, r.height / IH);
    var ox = r.left - h.left + (r.width - IW * c) * 0.5, oy = r.top - h.top + (r.height - IH * c) * 0.5;
    return { c: c, x: function (x) { return ox + x * c; }, y: function (y) { return oy + y * c; } };
  }
  function opac(el) { return parseFloat(getComputedStyle(el).opacity) || 0; }
  /* the sun, for the CSS bloom and rays: placed where it really is in the sunrise */
  var SUN = { x: 1082, y: 58 };
  function placeSun(m) {
    hero.style.setProperty('--sx', (m.x(SUN.x) / W * 100).toFixed(2) + '%');
    hero.style.setProperty('--sy', (m.y(SUN.y) / H * 100).toFixed(2) + '%');
  }

  /* ── the river: where the sun lies on the water in each still ───────────── */
  var WATER = [
    { x0: 1000, x1: 1130, y0: 560, y1: 650 },   /* the mist: the bright reach below the right towers */
    { x0: 590,  x1: 760,  y0: 330, y1: 470 },   /* morning: the light under the far bridge */
    { x0: 440,  x1: 800,  y0: 450, y1: 660 }    /* sunrise: the gold reach under the bridge */
  ];
  var sparks = [];
  function spark(i) {
    var w = WATER[i];
    sparks.push({ i: i, x: w.x0 + Math.random() * (w.x1 - w.x0), y: w.y0 + Math.pow(Math.random(), 0.7) * (w.y1 - w.y0),
                  t: 0, life: 0.35 + Math.random() * 0.9, s: 0.6 + Math.random() * 1.4 });
  }

  /* ── the duel ───────────────────────────────────────────────────────────── */
  /* 20 Dec 2026 (Ian: "they are just puppets going back and forth… add some parries and blocks, thrusts — we have the
     sword academy"). Each man now has a body that fences: a stance that widens and lunges, a sword arm and a blade that
     move apart (so a parry turns the blade up, a block lifts it over the head), a rear arm for balance, footwork in and out
     of measure. The bout is written as phrases — a beat and a thrust parried high, the riposte parried low, a cut caught
     on a hanging block and bound, a thrust that falls short as the other steps back, a flurry — and every contact is a
     star where the two blades actually cross, heard with the sword academy's recorded steel (cut short so nothing rings). */
  var DECK = 403, A0 = 768, B0 = 796, HT = 11, BL = 9;  /* the bridge's walk, the two men, their height and blade in image px */
  var t0 = performance.now(), glints = [], fired = {};
  var SND = 'https://amenti-media.ingram-ian.workers.dev/m/romeo-and-juliet/site/sound/rj-game-';
  var KIND = { clash: ['clash-0', 'clash-1', 'clash-2'], parry: ['parry-0', 'parry-1', 'parry-2'], beat: ['beat-0', 'beat-1', 'beat-2'],
               bind: ['bind'], air: ['thrust', 'whip-fast-1'] };
  var BUFS = {};
  function loadSounds(ctx) {
    if (loadSounds.done) return; loadSounds.done = true;
    Object.keys(KIND).forEach(function (k) { KIND[k].forEach(function (n) {
      fetch(SND + n + '-v1.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (b) { return ctx.decodeAudioData(b); })
        .then(function (buf) { BUFS[n] = buf; })['catch'](function () {});
    }); });
  }
  function hear(kind, strength) {
    var B = window.RJ_BED; if (!B || !B.on()) return;
    if (B.prologue && B.prologue()) return;                                     /* the sonnet has the air */
    var ctx = B.ctx(); if (!ctx) return; loadSounds(ctx);
    var list = KIND[kind] || KIND.clash, buf = BUFS[list[Math.floor(Math.random() * list.length)]]; if (!buf) return;
    var src = ctx.createBufferSource(), gn = ctx.createGain(), lp = ctx.createBiquadFilter(), t = ctx.currentTime;
    src.buffer = buf; src.playbackRate.value = 0.9 + Math.random() * 0.25;      /* no two meetings of steel alike */
    lp.type = 'lowpass'; lp.frequency.value = 3800;                             /* far off, across the water */
    var g = 0.2 * strength, hold = kind === 'bind' ? 0.35 : 0.06, tail = kind === 'air' ? 0.12 : 0.035;
    gn.gain.setValueAtTime(g, t); gn.gain.setValueAtTime(g, t + hold);
    gn.gain.setTargetAtTime(0.0001, t + hold, tail);                            /* cut short: the clash, not the ring */
    src.connect(lp); lp.connect(gn); gn.connect(ctx.destination); src.start(t); src.stop(t + hold + tail * 8);
  }

  /* poses: x (step from home, image px, + toward the other man), st (stance width), lg (lunge), cr (crouch),
     aa (sword arm, radians above level), ba (blade, radians above level), ra (rear arm: 1 raised, 0 thrown back) */
  var GUARD = { x: 0, st: 1, lg: 0, cr: 0.35, aa: 0.3, ba: 0.45, ra: 1 };
  var FIELDS = Object.keys(GUARD);
  function Bout() { this.A = {}; this.B = {}; this.cx = { A: 0, B: 0 }; this.hits = []; var me = this;
    FIELDS.forEach(function (f) { me.A[f] = [[0, GUARD[f]]]; me.B[f] = [[0, GUARD[f]]]; }); }
  Bout.prototype.key = function (w, t, o) {
    var tr = this[w]; for (var f in o) { var a = tr[f]; while (a.length && a[a.length - 1][0] > t) a.pop(); a.push([t, o[f]]); } };
  Bout.prototype.guard = function (w, t) { var o = {}; for (var f in GUARD) if (f !== 'x') o[f] = GUARD[f]; this.key(w, t, o); };
  Bout.prototype.hold = function (w, t) { var o = {}, me = this; FIELDS.forEach(function (f) { o[f] = me.val(w, f, t); }); this.key(w, t, o); };
  Bout.prototype.step = function (w, t, dx, d) {                     /* footwork: a bob down and up, the feet travel */
    var x0 = this.cx[w]; this.cx[w] += dx;
    this.key(w, t, { x: x0, cr: 0.35 }); this.key(w, t + d * 0.5, { cr: 0.5 }); this.key(w, t + d, { x: this.cx[w], cr: 0.35 }); };
  Bout.prototype.thrust = function (w, t, reach) {                   /* chamber, lunge (the hit lands at t), recover */
    this.guard(w, t - 0.32); this.key(w, t - 0.14, { aa: 0.12, ba: 0.12, lg: 0.05, ra: 1 });
    this.key(w, t, { lg: reach || 1, aa: 0.04, ba: 0.02, cr: 0.6, ra: 0 });
    this.key(w, t + 0.22, { lg: (reach || 1) * 0.9 }); this.guard(w, t + 0.55); this.key(w, t + 0.55, { lg: 0 }); };
  Bout.prototype.parry = function (w, t, high) {                     /* the blade swept up (or down) across the line */
    this.guard(w, t - 0.16);
    this.key(w, t, high ? { aa: 0.8, ba: 1.4, cr: 0.45 } : { aa: -0.08, ba: -0.95, cr: 0.5 });
    this.key(w, t + 0.18, high ? { aa: 0.75, ba: 1.3 } : { aa: -0.05, ba: -0.85 }); this.guard(w, t + 0.45); };
  Bout.prototype.cut = function (w, t) {                             /* wound up over the head, brought down at t */
    this.guard(w, t - 0.55); this.key(w, t - 0.2, { aa: 1.55, ba: 2.35, cr: 0.3, ra: 1 });
    this.key(w, t, { aa: 0.35, ba: 0.05, lg: 0.45, cr: 0.5, ra: 0.4 }); this.guard(w, t + 0.5); this.key(w, t + 0.5, { lg: 0 }); };
  Bout.prototype.block = function (w, t) {                           /* the hanging guard: blade lifted across over the head */
    this.guard(w, t - 0.2); this.key(w, t - 0.02, { aa: 1.2, ba: 2.9, cr: 0.55 }); this.key(w, t + 0.2, { aa: 1.15, ba: 2.85 }); this.guard(w, t + 0.5); };
  Bout.prototype.beat = function (w, t) {
    this.guard(w, t - 0.12); this.key(w, t, { aa: 0.42, ba: 0.85 }); this.guard(w, t + 0.2); };
  Bout.prototype.bind = function (t, d) {                            /* blades held together, pressed, then thrown off */
    this.key('A', t, { aa: 0.5, ba: 0.95, cr: 0.5 }); this.key('B', t, { aa: 0.5, ba: 0.95, cr: 0.5 });
    this.key('A', t + d, { aa: 0.6, ba: 1.05 }); this.key('B', t + d, { aa: 0.42, ba: 0.85 });
    this.guard('A', t + d + 0.25); this.guard('B', t + d + 0.25); };
  Bout.prototype.hit = function (t, kind, s) { this.hits.push([t, kind, s]); };
  function ease(u) { return u * u * (3 - 2 * u); }
  Bout.prototype.val = function (w, f, t) {
    var a = this[w][f], i = 0; while (i < a.length - 1 && a[i + 1][0] <= t) i++;
    if (i >= a.length - 1) return a[a.length - 1][1];
    var p = a[i], q = a[i + 1], u = (t - p[0]) / Math.max(1e-6, q[0] - p[0]);
    return p[1] + (q[1] - p[1]) * ease(Math.min(1, Math.max(0, u)));
  };
  Bout.prototype.pose = function (w, t) { var o = {}, me = this; FIELDS.forEach(function (f) { o[f] = me.val(w, f, t); }); return o; };

  /* the bout on its own, looped (12.4 s) */
  var LOOP = 12.4, bout = new Bout();
  (function (b) {
    b.step('A', 0.4, 3, 0.4); b.step('B', 0.55, -2, 0.4);                         /* A comes into measure, B gives a little */
    b.beat('A', 1.2); b.hit(1.2, 'beat', 0.55);                                   /* a beat on his blade… */
    b.thrust('A', 1.55); b.parry('B', 1.55, true); b.hit(1.55, 'parry', 0.75);     /* …the thrust, parried high */
    b.thrust('B', 1.98, 0.85); b.parry('A', 1.98, false); b.hit(1.98, 'parry', 0.65);   /* the riposte, parried low */
    b.step('A', 2.55, -3, 0.45); b.step('B', 2.75, -2, 0.4); b.step('B', 3.2, -2, 0.35);  /* apart; B presses */
    b.cut('B', 3.95); b.block('A', 3.95); b.hit(3.95, 'clash', 1.0);              /* a cut caught on the hanging guard */
    b.bind(4.08, 0.4); b.hit(4.1, 'bind', 0.45);                                  /* bound, pressed, thrown off */
    b.thrust('A', 5.05, 0.9); b.step('B', 4.75, 5, 0.3); b.hit(5.05, 'air', 0.5);  /* a thrust that falls short: B is out of measure */
    b.step('A', 5.8, 2, 0.45); b.step('B', 6.0, -3, 0.45);                        /* they circle back in */
    b.thrust('B', 6.85); b.parry('A', 6.85, true); b.hit(6.85, 'parry', 0.75);
    b.cut('A', 7.3); b.block('B', 7.3); b.hit(7.3, 'clash', 0.9);                 /* the riposte a cut, blocked */
    b.thrust('A', 7.85, 0.9); b.parry('B', 7.85, false); b.hit(7.85, 'parry', 0.55);   /* a flurry */
    b.thrust('B', 8.2, 0.9); b.parry('A', 8.2, true); b.hit(8.2, 'parry', 0.6);
    b.cut('A', 8.7); b.block('B', 8.7); b.hit(8.7, 'clash', 1.0);
    b.step('A', 9.3, -b.cx.A, 0.6); b.step('B', 9.45, -b.cx.B, 0.6);               /* they break, back to their ground */
    b.guard('A', 10.2); b.guard('B', 10.2); b.hold('A', LOOP); b.hold('B', LOOP);
  })(bout);

  /* with the Prologue: footwork and feints in silence, and on each of its clashes a cut and a block landing on the sound */
  var proBout = null, proFor = null;
  function makePro(cl) {
    var b = new Bout(), prev = 0;
    cl.forEach(function (c, k) {
      var A = k % 2 ? 'B' : 'A', D = k % 2 ? 'A' : 'B';
      if (c - prev > 5) {                                                         /* the space between: circle, a feint, back */
        var m = prev + (c - prev) * 0.3;
        b.step(A, m, 3, 0.5); b.step(D, m + 0.2, -2, 0.5);
        b.thrust(D, m + 1.6, 0.6); b.step(A, m + 1.3, -2, 0.35);                 /* a feint that falls short (no steel meets) */
        b.step(D, m + 2.6, 2, 0.5); b.step(A, c - 1.6, 1, 0.4);
      }
      b.cut(A, c); b.block(D, c); b.hit(c, 'clash', 1);                           /* lands on the clash you hear */
      b.bind(c + 0.12, 0.45);
      b.step('A', c + 1.0, -b.cx.A, 0.6); b.step('B', c + 1.1, -b.cx.B, 0.6);
      prev = c + 1.8;
    });
    return b;
  }

  function figure(m, home, p, facing, alpha) {
    var c = m.c, h = HT * c, X = m.x(home + facing * p.x), Yf = m.y(DECK), f = facing;
    var bk = { x: X - f * h * 0.22 * p.st, y: Yf }, fr = { x: X + f * h * (0.22 * p.st + 0.62 * p.lg), y: Yf };
    var hip = { x: X + f * h * (0.04 + 0.3 * p.lg), y: Yf - h * (0.5 - 0.1 * p.cr - 0.12 * p.lg) };
    var lean = 0.12 + 0.45 * p.lg;
    var nk = { x: hip.x + f * h * 0.36 * lean, y: hip.y - h * 0.36 * (1 - lean * 0.35) };
    var sh = { x: nk.x, y: nk.y + h * 0.06 };
    var hand = { x: sh.x + f * Math.cos(p.aa) * h * 0.42, y: sh.y - Math.sin(p.aa) * h * 0.42 };
    var tip = { x: hand.x + f * Math.cos(p.ba) * BL * c, y: hand.y - Math.sin(p.ba) * BL * c };
    var rr = { x: sh.x - f * h * (0.12 + 0.2 * (1 - p.ra)), y: sh.y - h * (0.26 * p.ra - 0.06 * (1 - p.ra)) };   /* rear hand */
    g.save(); g.globalAlpha = alpha * 0.85; g.filter = 'blur(0.35px)';                       /* softened into the morning haze */
    g.strokeStyle = 'rgba(38,30,27,.9)'; g.fillStyle = 'rgba(38,30,27,.9)'; g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = Math.max(1, h * 0.12);
    var kf = { x: (hip.x + fr.x) / 2 + f * h * 0.05, y: (hip.y + Yf) / 2 - h * 0.03 }, kb = { x: (hip.x + bk.x) / 2 - f * h * 0.02, y: (hip.y + Yf) / 2 };
    g.beginPath(); g.moveTo(bk.x, bk.y); g.lineTo(kb.x, kb.y); g.lineTo(hip.x, hip.y); g.lineTo(kf.x, kf.y); g.lineTo(fr.x, fr.y); g.stroke();   /* the legs */
    g.lineWidth = Math.max(1.2, h * 0.17);
    g.beginPath(); g.moveTo(hip.x, hip.y); g.lineTo(nk.x, nk.y); g.stroke();                                               /* the body */
    g.beginPath(); g.arc(nk.x + f * h * 0.02, nk.y - h * 0.11, Math.max(1, h * 0.1), 0, 6.283); g.fill();                 /* the head */
    g.lineWidth = Math.max(0.8, h * 0.08);
    g.beginPath(); g.moveTo(sh.x, sh.y); g.lineTo(rr.x, rr.y); g.stroke();                                                  /* the rear arm */
    g.lineWidth = Math.max(0.8, h * 0.09);
    g.beginPath(); g.moveTo(sh.x, sh.y); g.lineTo(hand.x, hand.y); g.stroke();                                              /* the sword arm */
    g.strokeStyle = 'rgba(214,204,194,.62)'; g.lineWidth = Math.max(0.6, h * 0.035);
    g.beginPath(); g.moveTo(hand.x, hand.y); g.lineTo(tip.x, tip.y); g.stroke();                                           /* the blade */
    g.restore();
    return { hand: hand, tip: tip };
  }
  function meet(a, b) {                                   /* where the two blades come closest: the point of contact */
    var best = null;
    for (var i = 0; i <= 8; i++) for (var j = 0; j <= 8; j++) {
      var p = { x: a.hand.x + (a.tip.x - a.hand.x) * i / 8, y: a.hand.y + (a.tip.y - a.hand.y) * i / 8 };
      var q = { x: b.hand.x + (b.tip.x - b.hand.x) * j / 8, y: b.hand.y + (b.tip.y - b.hand.y) * j / 8 };
      var d = (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y);
      if (!best || d < best.d) best = { d: d, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    }
    return best;
  }
  function star(x, y, r, a) {
    g.save(); g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(x, y, 0, x, y, r * 2.2);
    gr.addColorStop(0, 'rgba(255,246,222,' + a + ')'); gr.addColorStop(0.25, 'rgba(255,214,150,' + a * 0.6 + ')'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.2, 0, 6.283); g.fill();
    g.strokeStyle = 'rgba(255,240,210,' + a * 0.9 + ')'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x - r * 2.6, y); g.lineTo(x + r * 2.6, y); g.moveTo(x, y - r * 1.8); g.lineTo(x, y + r * 1.8); g.stroke();
    g.restore();
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    var op = layers.map(opac), m3 = mapper(layers[2]);
    placeSun(m3);
    /* the river */
    for (var i = 0; i < 3; i++) if (op[i] > 0.05 && Math.random() < 0.9 * op[i]) spark(i), spark(i);
    var maps = layers.map(mapper);
    sparks = sparks.filter(function (p) {
      p.t += dt; if (p.t > p.life) return false;
      var a = Math.sin(Math.PI * p.t / p.life) * op[p.i] * 0.8, mm = maps[p.i];
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,222,160,' + a + ')';
      g.fillRect(mm.x(p.x), mm.y(p.y), p.s * mm.c * 1.6, Math.max(0.6, p.s * mm.c * 0.45)); g.restore();
      return true;
    });
    /* the duel, once the sunrise is showing */
    var vis = Math.max(0, (op[2] - 0.35) / 0.65);
    var B = window.RJ_BED, pro = B && B.prologue && B.prologue();
    if (pro) vis = Math.max(vis, 0.85);                                          /* the sonnet calls them out early if need be */
    if (vis > 0) {
      var bt, tt, cyc;
      if (pro) {                                                               /* the sonnet's clock */
        var cl = B.clashes(), base = B.start ? B.start() : cl[0] - 5 * (4 * 60 / 76) - 3 * 60 / 76;   /* the first clash is beat 4 of bar 6 */
        var key = base.toFixed(3);
        if (proFor !== key) { proFor = key; proBout = makePro(cl.map(function (c) { return c - base; })); }
        bt = proBout; tt = B.ctx().currentTime - base; cyc = 'P' + key;
      } else { bt = bout; var el = (now - t0) / 1000; tt = el % LOOP; cyc = Math.floor(el / LOOP); }
      var sway = Math.sin(((now - t0) / 1000) * 1.3) * 1.2;
      var pa = bt.pose('A', tt), pb = bt.pose('B', tt);
      var a_ = figure(m3, A0 + sway, pa, 1, vis), b_ = figure(m3, B0 + sway, pb, -1, vis);
      bt.hits.forEach(function (e, k) {
        var kk = cyc + ':' + k;
        if (tt >= e[0] && tt < e[0] + 0.25 && !fired[kk]) {
          fired[kk] = 1;
          var big = e[1] === 'clash', pt = e[1] === 'air' ? a_.tip : meet(a_, b_);
          if (e[1] !== 'air') glints.push({ x: pt.x, y: pt.y, t: 0, life: big ? 0.6 : e[1] === 'bind' ? 0.5 : 0.25,
                                            r: (big ? (pro ? 5.2 : 4.2) : 2.4) * Math.max(0.8, m3.c), a: (pro ? 1 : e[2]) * vis });
          if (pro) (window.RJ_DUEL_LOG = window.RJ_DUEL_LOG || []).push({ clash: e[0], drawn: tt });
          else hear(e[1], e[2]);
        }
      });
      /* between contacts, a tip turning in the sun now and then */
      if (Math.random() < 0.012 * vis) { var tp = Math.random() < 0.5 ? a_.tip : b_.tip; glints.push({ x: tp.x, y: tp.y, t: 0, life: 0.14, r: 1.6 * Math.max(0.8, m3.c), a: 0.7 * vis }); }
    }
    glints = glints.filter(function (q) {
      q.t += dt; if (q.t > q.life) return false;
      star(q.x, q.y, q.r * (1 + q.t / q.life * 0.6), q.a * (1 - q.t / q.life)); return true;
    });
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () { last = performance.now(); });
  requestAnimationFrame(frame);
})();
