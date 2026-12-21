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
  /* 20 Dec 2026, rewritten twice the same night (Ian: "puppets going back and forth"; then "a strike and a block, only two
     moves… we can do better — silhouettes are on our side"). Two fencers with knees and elbows, a back arm, a cap (the
     Capulet, with a feather) and a short cape (the Montague), tinted crimson and blue in the haze. A choreographer writes
     the bout as it goes, a few seconds ahead, from a vocabulary of the rapier schools Mercutio mocks (Agrippa's guards,
     Saviolo's stoccata and imbroccata, Capo Ferro's tempo): guard changes, steps, passes, hops out of measure; beats,
     feints and disengages; lunging thrusts high and low; cuts from above and rising cuts from below; high, low, outside and
     circular parries; the hanging block; binds and envelopments; ducking under a cut and stop-thrusting low; voiding back;
     corps-à-corps with the blades locked high; a blade knocked flying and recovered; a salute and a beckon between bouts.
     It never repeats exactly. With the Prologue, the fencing goes on in silence and a big exchange lands on each clash. */
  var DECK = 403, HT = 11, BL = 9, LO = 712, HI = 846, MID = 782;      /* the bridge's walk and its ends, in image px */
  var glints = [];
  var SND = 'https://amenti-media.ingram-ian.workers.dev/m/romeo-and-juliet/site/sound/rj-game-';
  var KIND = { clash: ['clash-0', 'clash-1', 'clash-2'], parry: ['parry-0', 'parry-1', 'parry-2'], beat: ['beat-0', 'beat-1', 'beat-2'],
               bind: ['bind'], air: ['thrust', 'whip-fast-1'], touch: ['parry-0', 'parry-1', 'parry-2'] };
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
    src.buffer = buf; src.playbackRate.value = 0.88 + Math.random() * 0.28;     /* no two meetings of steel alike */
    lp.type = 'lowpass'; lp.frequency.value = 3800;                             /* far off, across the water */
    var g = 0.2 * strength, hold = kind === 'bind' ? 0.35 : kind === 'touch' ? 0.03 : 0.06, tail = kind === 'air' ? 0.12 : kind === 'touch' ? 0.02 : 0.035;
    gn.gain.setValueAtTime(g, t); gn.gain.setValueAtTime(g, t + hold);
    gn.gain.setTargetAtTime(0.0001, t + hold, tail);                            /* cut short: the clash, not the ring */
    src.connect(lp); lp.connect(gn); gn.connect(ctx.destination); src.start(t); src.stop(t + hold + tail * 8);
  }

  /* the drum corps (Ian, 20 Dec: "the close blade clashes as 8th notes… put the Amenti drum corps to the test: light snare
     16th and 8th hits on minor strikes… and then fading away as the piece ends"): under the Prologue the bout keeps the
     sonnet's time (76 bpm) — every contact on an 8th — and the VSCO marching and side snares answer the minor strikes,
     fading through the couplet and gone with the last chord. */
  var CG = { 'march-ppp-1': 0.44, 'march-ppp-2': 0.69, 'march-pp-1': 0.82, 'march-pp-2': 1.7, 'march-p-1': 0.73, 'march-p-2': 0.9,
             'march-p-3': 0.79, 'march-p-4': 1.07, 'march-mp-1': 0.85, 'march-f-1': 0.45, 'march-click-1': 0.31,
             'side-ppp-1': 0.2, 'side-pp-1': 0.2, 'side-p-1': 0.2, 'side-mp-1': 0.31, 'side-mp-2': 0.43 };
  var CB = {}, grid = null, sched = {};
  function loadCorps(ctx) {
    if (loadCorps.done) return; loadCorps.done = true;
    Object.keys(CG).forEach(function (n) {
      fetch('https://amenti-media.ingram-ian.workers.dev/m/romeo-and-juliet/site/sound/rj-corps-' + n + '-v1.mp3')
        .then(function (r) { return r.arrayBuffer(); }).then(function (b) { return ctx.decodeAudioData(b); })
        .then(function (buf) { CB[n] = buf; })['catch'](function () {});
    });
  }
  function snare(ctx, n, when, lvl) {
    var buf = CB[n]; if (!buf || lvl <= 0) return;
    var src = ctx.createBufferSource(), gn = ctx.createGain(); src.buffer = buf; src.playbackRate.value = 0.98 + Math.random() * 0.04;
    gn.gain.value = 1.15 * CG[n] * lvl * (0.85 + Math.random() * 0.3);
    src.connect(gn); gn.connect(ctx.destination); src.start(Math.max(ctx.currentTime, when));
  }
  function steelAt(ctx, kind, strength, when) {
    var list = KIND[kind] || KIND.clash, buf = BUFS[list[Math.floor(Math.random() * list.length)]]; if (!buf || strength <= 0) return;
    var src = ctx.createBufferSource(), gn = ctx.createGain(), lp = ctx.createBiquadFilter(), t = Math.max(ctx.currentTime, when);
    src.buffer = buf; src.playbackRate.value = 0.88 + Math.random() * 0.28; lp.type = 'lowpass'; lp.frequency.value = 3800;
    var g = 0.2 * strength, hold = kind === 'bind' ? 0.3 : kind === 'touch' ? 0.03 : 0.05, tail = kind === 'air' ? 0.1 : kind === 'touch' ? 0.02 : 0.03;
    gn.gain.setValueAtTime(0, 0); gn.gain.setValueAtTime(g, t); gn.gain.setValueAtTime(g, t + hold); gn.gain.setTargetAtTime(0.0001, t + hold, tail);
    src.connect(lp); lp.connect(gn); gn.connect(ctx.destination); src.start(t); src.stop(t + hold + tail * 8);
  }
  function corpsLevel(t) { if (!grid || t < grid.g0) return 0; return Math.max(0, Math.min(1, (grid.fadeB - t) / (grid.fadeB - grid.fadeA))); }
  function corps(ctx, h, when, lvl) {
    var e16 = grid.e8 / 2, k = h.kind, P = ['march-p-1', 'march-p-2', 'march-p-3', 'march-p-4'], PP = ['march-pp-1', 'march-pp-2'];
    function one(a) { return a[Math.floor(Math.random() * a.length)]; }
    if (h.must) { snare(ctx, 'side-ppp-1', when - 0.03, lvl); snare(ctx, 'side-mp-1', when, lvl); snare(ctx, 'march-pp-1', when + e16, lvl); return; }
    if (k === 'parry') { snare(ctx, one(P), when, lvl); if (Math.random() < 0.45) snare(ctx, 'march-ppp-1', when - e16, lvl);
                         if (Math.random() < 0.35) snare(ctx, one(PP), when + e16, lvl); }
    else if (k === 'beat') { snare(ctx, one(PP), when, lvl); snare(ctx, 'march-ppp-2', when + e16, lvl); }
    else if (k === 'bind') { for (var i = 0; i < 4; i++) snare(ctx, i % 2 ? 'march-ppp-1' : 'march-ppp-2', when + i * e16, lvl * (1 - i * 0.12)); }
    else if (k === 'air') snare(ctx, 'march-click-1', when, lvl);
    else if (k === 'touch') { if (Math.random() < 0.45) snare(ctx, Math.random() < 0.5 ? 'march-ppp-1' : 'march-ppp-2', when, lvl * 0.9); }
    else { snare(ctx, 'march-mp-1', when, lvl); snare(ctx, one(PP), when + e16, lvl); }
  }
  function quantize(b, t0, h0, fixed) {                                     /* put an exchange's contacts on the 8ths */
    var hs = b.hits.slice(h0); if (!grid || !hs.length) return 0;
    hs.sort(function (p, q) { return p.t - q.t; });
    var pts = [], prev = -1e9;
    hs.forEach(function (h) {
      var q = (fixed !== undefined && Math.abs(h.t - fixed) < 1e-3) ? h.t : grid.g0 + Math.round((h.t - grid.g0) / grid.e8) * grid.e8;
      if (q <= prev + 1e-4) q = prev + grid.e8;
      pts.push([h.t, q - h.t]); h.t = q; prev = q;
    });
    function d(t) {
      if (t <= pts[0][0]) return pts[0][1];
      for (var i = 1; i < pts.length; i++) if (t <= pts[i][0]) { var u = (t - pts[i - 1][0]) / Math.max(1e-6, pts[i][0] - pts[i - 1][0]); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u; }
      return pts[pts.length - 1][1];
    }
    ['A', 'B'].forEach(function (w) { FIELDS.forEach(function (f) { var a = b.tr[w][f];
      for (var i = 0; i < a.length; i++) if (a[i][0] >= t0 - 1e-3) a[i] = [a[i][0] + d(a[i][0]), a[i][1]];
      a.sort(function (p, q) { return p[0] - q[0]; }); }); });
    return pts[pts.length - 1][1];
  }

  /* ── poses ──
     x  where he stands (image px)       st  stance width        lg  lunge 0–1       cr  knees bent 0–1
     lb  torso lean (+ in, − back)        hp  hop (in heights)    dk  duck 0–1
     aa  upper arm above level            ea  forearm bend        ba  blade above level (all radians, toward the foe)
     ra  back arm: 1 raised behind, 0 flung back low, −1 pushing forward */
  var GUARD = { st: 1, lg: 0, cr: 0.35, lb: 0, hp: 0, dk: 0, aa: 0.2, ea: 0.35, ba: 0.42, ra: 1 };
  var GUARDS = [GUARD,                                                               /* terza: hand by the waist, point up at him */
    { aa: 0.95, ea: -0.65, ba: -0.12 },                                              /* seconda: hand high, point dropping at his face */
    { aa: 0.32, ea: 0.18, ba: 0.32 },                                                /* quarta: hand in line */
    { aa: -0.12, ea: 0.3, ba: 0.12 }];                                               /* low: the point at his knee */
  var FIELDS = ['x'].concat(Object.keys(GUARD));
  var FW = { A: 1, B: -1 };                                                          /* which way is forward for each */
  function ease(u) { return u * u * (3 - 2 * u); }
  var seed = (Math.random() * 4294967296) >>> 0;                            /* the choreographer's own dice, so a rehearsal of an
                                                                            exchange and its performance come out the same */
  function R() { seed = (seed + 0x6D2B79F5) >>> 0; var t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function rnd(a, b) { return a + R() * (b - a); }
  function pick(a) { return a[Math.floor(R() * a.length)]; }

  function Bout(xA, xB, t) {
    var me = this; this.tr = { A: {}, B: {} }; this.cx = { A: xA, B: xB }; this.hits = []; this.end = t; this.hid = 0;
    ['A', 'B'].forEach(function (w) { FIELDS.forEach(function (f) { me.tr[w][f] = [[t - 1, f === 'x' ? me.cx[w] : GUARD[f]]]; }); });
  }
  Bout.prototype.val = function (w, f, t) {
    var a = this.tr[w][f], i = 0; while (i < a.length - 1 && a[i + 1][0] <= t) i++;
    if (t <= a[0][0]) return a[0][1];
    if (i >= a.length - 1) return a[a.length - 1][1];
    var p = a[i], q = a[i + 1], u = (t - p[0]) / Math.max(1e-6, q[0] - p[0]);
    return p[1] + (q[1] - p[1]) * ease(Math.min(1, Math.max(0, u)));
  };
  Bout.prototype.key = function (w, t, o) {                                         /* insert in time order (replace at the same time) */
    for (var f in o) { var a = this.tr[w][f], i = a.length;
      while (i > 0 && a[i - 1][0] > t + 1e-6) i--;
      if (i > 0 && Math.abs(a[i - 1][0] - t) < 1e-6) a[i - 1] = [t, o[f]]; else a.splice(i, 0, [t, o[f]]); }
  };
  Bout.prototype.pose = function (w, t) { var o = {}, me = this; FIELDS.forEach(function (f) { o[f] = me.val(w, f, t); }); return o; };
  Bout.prototype.snap = function () { var s = { cx: { A: this.cx.A, B: this.cx.B }, hits: this.hits.length, end: this.end, seed: seed, tr: { A: {}, B: {} } }, me = this;
    ['A', 'B'].forEach(function (w) { FIELDS.forEach(function (f) { s.tr[w][f] = me.tr[w][f].slice(); }); }); return s; };
  Bout.prototype.back = function (s) { seed = s.seed; this.cx = { A: s.cx.A, B: s.cx.B }; this.hits.length = s.hits; this.end = s.end; this.tr = s.tr; };
  Bout.prototype.cut = function (T) {                                               /* drop everything planned after T */
    var me = this;
    ['A', 'B'].forEach(function (w) { FIELDS.forEach(function (f) {
      var v = me.val(w, f, T), a = me.tr[w][f]; while (a.length > 1 && a[a.length - 1][0] > T) a.pop(); a.push([T, v]); });
      me.cx[w] = me.val(w, 'x', T); });
    this.hits = this.hits.filter(function (h) { return h.t <= T; }); this.end = T;
  };
  Bout.prototype.prune = function (T) {
    var me = this;
    ['A', 'B'].forEach(function (w) { FIELDS.forEach(function (f) { var a = me.tr[w][f]; while (a.length > 2 && a[1][0] < T) a.shift(); }); });
    this.hits = this.hits.filter(function (h) { return h.t > T - 1; });
  };
  Bout.prototype.hit = function (t, kind, s, big) { this.hits.push({ t: t, kind: kind, s: s, big: !!big, id: ++this.hid + ':' + t.toFixed(3) }); };

  /* ── the vocabulary ── (w = who, t = the moment that matters) */
  var V = {
    guard: function (b, w, t, g) { var o = {}, k; for (k in GUARD) o[k] = GUARD[k]; if (g) for (k in g) o[k] = g[k]; b.key(w, t, o); },
    step: function (b, w, t, dx, d) {                                      /* footwork: dx forward (+) or back (−) */
      var x0 = b.cx[w], x1 = Math.max(LO, Math.min(HI, x0 + FW[w] * dx)); b.cx[w] = x1;
      b.key(w, t, { x: x0, cr: 0.35 }); b.key(w, t + d * 0.5, { cr: 0.52, st: dx > 0 ? 1.15 : 0.85 }); b.key(w, t + d, { x: x1, cr: 0.35, st: 1 }); },
    pass: function (b, w, t, dx, d) {                                      /* a passing step: the back foot comes through */
      var x0 = b.cx[w], x1 = Math.max(LO, Math.min(HI, x0 + FW[w] * dx)); b.cx[w] = x1;
      b.key(w, t, { x: x0, st: 1 }); b.key(w, t + d * 0.5, { st: 0.15, cr: 0.25 }); b.key(w, t + d, { x: x1, st: 1, cr: 0.35 }); },
    hop: function (b, w, t, dx) {                                          /* a jump back out of measure */
      var x0 = b.cx[w], x1 = Math.max(LO, Math.min(HI, x0 - FW[w] * dx)); b.cx[w] = x1;
      b.key(w, t, { x: x0, hp: 0, cr: 0.5 }); b.key(w, t + 0.16, { hp: 0.22, cr: 0.2 }); b.key(w, t + 0.34, { x: x1, hp: 0, cr: 0.55 }); b.key(w, t + 0.55, { cr: 0.35 }); },
    thrust: function (b, w, t, high, reach) {                              /* chamber, lunge (lands at t), recover */
      reach = reach || 1;
      b.key(w, t - 0.17, { aa: 0.18, ea: 0.12, ba: 0.12, lg: 0.04, ra: 1 });
      b.key(w, t, { lg: reach, aa: high ? 0.28 : -0.06, ea: 0, ba: high ? 0.05 : -0.14, cr: 0.6, ra: 0, lb: 0.05 });
      b.key(w, t + 0.2, { lg: reach * 0.92 }); V.guard(b, w, t + 0.55); },
    imbroccata: function (b, w, t) {                                       /* the thrust that falls from above the hand */
      b.key(w, t - 0.2, { aa: 1.05, ea: -0.5, ba: 0.1, lg: 0.05, ra: 1 });
      b.key(w, t, { lg: 0.95, aa: 0.55, ea: -0.45, ba: -0.18, cr: 0.6, ra: 0 }); b.key(w, t + 0.2, { lg: 0.85 }); V.guard(b, w, t + 0.55); },
    feint: function (b, w, t) {                                            /* half a thrust, the point dips under, comes up */
      b.key(w, t, { lg: 0.3, aa: 0.12, ea: 0.05, ba: 0.08 }); b.key(w, t + 0.14, { ba: -0.45, ea: -0.25 }); b.key(w, t + 0.28, { ba: 0.1, ea: 0.05 }); },
    cutDown: function (b, w, t) {                                          /* fendente: wound up over the head, down at t */
      b.key(w, t - 0.5, { aa: 0.2, ea: 0.35, ba: 0.42 }); b.key(w, t - 0.22, { aa: 1.5, ea: 0.6, ba: 2.45, cr: 0.3, ra: 1, lb: -0.05 });
      b.key(w, t, { aa: 0.3, ea: -0.1, ba: -0.22, lg: 0.45, cr: 0.55, ra: 0.5, lb: 0.1 }); V.guard(b, w, t + 0.5); },
    cutRise: function (b, w, t) {                                          /* a rising cut from below and behind */
      b.key(w, t - 0.24, { aa: -0.25, ea: -0.5, ba: -2.8, cr: 0.55, ra: 1 });
      b.key(w, t, { aa: 0.45, ea: 0.1, ba: 0.55, lg: 0.35, cr: 0.45, ra: 0.6 }); V.guard(b, w, t + 0.45); },
    parry: function (b, w, t, kind) {                                      /* high, low, out (quarta), round (circular) */
      var P = { high: { aa: 0.82, ea: 0.5, ba: 1.45, cr: 0.45 }, low: { aa: -0.1, ea: 0.1, ba: -0.95, cr: 0.5 },
                out: { aa: 0.36, ea: 0.5, ba: 1.0, lb: -0.06 }, round: { aa: 0.6, ea: 0.4, ba: 1.25 } }[kind || 'high'];
      V.guard(b, w, t - 0.2);
      if (kind === 'round') { b.key(w, t - 0.14, { ba: -0.35 }); b.key(w, t - 0.07, { ba: 0.6 }); }
      b.key(w, t, P); var h = {}; for (var k in P) h[k] = P[k] * 0.93; b.key(w, t + 0.16, h); V.guard(b, w, t + 0.45); },
    block: function (b, w, t) {                                            /* the hanging guard, the blade across over the head */
      V.guard(b, w, t - 0.22); b.key(w, t - 0.03, { aa: 1.2, ea: 0.5, ba: 2.92, cr: 0.55, lb: -0.04 });
      b.key(w, t + 0.2, { aa: 1.12, ea: 0.45, ba: 2.85 }); V.guard(b, w, t + 0.52); },
    duck: function (b, w, t, d) { b.key(w, t - 0.12, { dk: 0 }); b.key(w, t, { dk: 1, cr: 0.95, aa: 0.05, ea: 0.2, ba: 0.25, ra: 0.6 }); b.key(w, t + (d || 0.3), { dk: 0.8 }); },
    voidBack: function (b, w, t) {                                         /* the body swayed back out of the point's way */
      var x0 = b.cx[w], x1 = Math.max(LO, Math.min(HI, x0 - FW[w] * 2.5)); b.cx[w] = x1;
      b.key(w, t - 0.12, { lb: 0, x: x0 }); b.key(w, t, { lb: -0.55, cr: 0.55, x: x1, ra: 1 }); b.key(w, t + 0.4, { lb: 0, cr: 0.35 }); },
    touch: function (b, w, t) {                                            /* a light crossing: feeling his blade, a tap aside */
      var o = other(w); b.key(w, t - 0.09, { aa: 0.22, ea: 0.33, ba: 0.42 }); b.key(w, t, { aa: 0.3, ea: 0.3, ba: 0.66 }); b.key(w, t + 0.15, { aa: 0.2, ea: 0.35, ba: 0.44 });
      b.key(o, t + 0.02, { ba: 0.28, aa: 0.16 }); b.key(o, t + 0.17, { ba: 0.42, aa: 0.2 }); },
    beat: function (b, w, t, strong) { V.guard(b, w, t - 0.12); b.key(w, t, { aa: 0.45, ea: 0.3, ba: strong ? 1.1 : 0.82 }); V.guard(b, w, t + 0.22); },
    flung: function (b, w, t) {                                            /* his blade knocked away high */
      b.key(w, t + 0.04, { aa: 1.35, ea: 0.95, ba: 2.3, ra: 1, lb: -0.18 }); V.guard(b, w, t + 0.6); },
    salute: function (b, w, t) {                                           /* the blade before the face, then whipped down */
      b.key(w, t, { aa: 0.9, ea: 1.65, ba: 1.57, cr: 0.15, st: 0.8 }); b.key(w, t + 0.55, { aa: 0.9, ea: 1.6, ba: 1.55 });
      b.key(w, t + 0.8, { aa: -0.35, ea: 0.05, ba: -0.75 }); V.guard(b, w, t + 1.3); },
    beckon: function (b, w, t) {                                           /* the point lowered, the free hand waves him in */
      b.key(w, t, { ba: -0.55, aa: -0.2, ra: -0.6 }); b.key(w, t + 0.25, { ra: -0.2 }); b.key(w, t + 0.5, { ra: -0.7 }); b.key(w, t + 0.75, { ra: -0.25 }); V.guard(b, w, t + 1.1); }
  };
  function other(w) { return w === 'A' ? 'B' : 'A'; }
  function into(b, X, t, want, d) {                                        /* the attacker closes (or opens) to a distance */
    var dist = (b.cx.B - b.cx.A), dx = dist - want;
    if (Math.abs(dx) < 1.5) return t;
    d = d || Math.min(0.8, 0.3 + Math.abs(dx) * 0.04);
    if (Math.abs(dx) > 7) { V.pass(b, X, t, dx, d * 1.2); return t + d * 1.2; }
    V.step(b, X, t, dx, d); return t + d;
  }

  /* ── exchanges: each returns its end time, and m = the moment of its main contact ── */
  var EX = {
    riposte: function (b, X, t) {                                          /* (beat) thrust · parry · riposte · parry (· counter) */
      var Y = other(X), hi = R() < 0.5; t = into(b, X, t, rnd(23, 25)) + rnd(0.15, 0.4);
      if (R() < 0.5) { V.beat(b, X, t); b.hit(t, 'beat', 0.55); t += 0.3; }
      V.thrust(b, X, t, hi); V.parry(b, Y, t, hi ? 'high' : 'low'); b.hit(t, 'parry', 0.75); var m = t;
      var hi2 = R() < 0.5; t += rnd(0.38, 0.5);
      V.thrust(b, Y, t, hi2, 0.85); V.parry(b, X, t, hi2 ? 'out' : 'low'); b.hit(t, 'parry', 0.65);
      if (R() < 0.55) { t += 0.42; V.cutDown(b, X, t); V.block(b, Y, t); b.hit(t, 'clash', 0.9); }
      return { end: t + 0.6, m: m };
    },
    feint: function (b, X, t) {                                            /* feint, he answers it, disengage, thrust — he steps back */
      var Y = other(X); t = into(b, X, t, 25) + rnd(0.2, 0.4);
      V.feint(b, X, t); V.parry(b, Y, t + 0.12, 'high'); t += 0.42;
      V.step(b, Y, t - 0.25, -4, 0.35); V.thrust(b, X, t, false, 1); b.hit(t, 'air', 0.45);
      if (R() < 0.5) { t += 0.55; V.beckon(b, Y, t); return { end: t + 1.2, m: t }; }
      return { end: t + 0.6, m: t };
    },
    bind: function (b, X, t) {                                             /* cut, hanging block, bind, thrown off, low thrust, low parry */
      var Y = other(X); t = into(b, X, t, 22) + rnd(0.2, 0.35);
      V.cutDown(b, X, t); V.block(b, Y, t); b.hit(t, 'clash', 1.0, true); var m = t;
      b.key(X, t + 0.14, { aa: 0.55, ea: 0.4, ba: 1.0, cr: 0.5 }); b.key(Y, t + 0.14, { aa: 0.55, ea: 0.4, ba: 1.0, cr: 0.5 });
      b.key(X, t + 0.6, { aa: 0.62, ea: 0.45, ba: 1.1 }); b.key(Y, t + 0.6, { aa: 0.45, ea: 0.3, ba: 0.85 }); b.hit(t + 0.16, 'bind', 0.45);
      V.guard(b, X, t + 0.85); V.guard(b, Y, t + 0.85); t += 1.1;
      V.thrust(b, Y, t, false, 0.9); V.parry(b, X, t, 'low'); b.hit(t, 'parry', 0.6);
      return { end: t + 0.6, m: m };
    },
    under: function (b, X, t) {                                            /* rising cut parried low · high thrust · he ducks under, stop-thrusts low · void */
      var Y = other(X); t = into(b, X, t, 23) + rnd(0.15, 0.35);
      V.cutRise(b, X, t); V.parry(b, Y, t, 'low'); b.hit(t, 'parry', 0.7); var m = t; t += 0.48;
      V.thrust(b, X, t, true, 0.9); V.duck(b, Y, t, 0.35); b.hit(t, 'air', 0.4);
      t += 0.32; V.thrust(b, Y, t, false, 0.8); b.key(Y, t, { dk: 0.6 }); V.voidBack(b, X, t); b.hit(t, 'air', 0.35);
      b.key(Y, t + 0.5, { dk: 0 });
      return { end: t + 0.7, m: m };
    },
    press: function (b, X, t) {                                            /* he drives him back along the bridge, then is stopped */
      var Y = other(X), n = 2 + Math.floor(R() * 2), m = t; t = into(b, X, t, 24) + 0.2;
      for (var i = 0; i < n; i++) {
        var hi = (i % 2 === 0) === (R() < 0.7);
        V.step(b, X, t - 0.38, 3.5, 0.3); V.step(b, Y, t - 0.34, -3.5, 0.3);
        if (R() < 0.3) V.imbroccata(b, X, t); else V.thrust(b, X, t, hi, 0.85);
        V.parry(b, Y, t, hi ? 'high' : 'low'); b.hit(t, 'parry', 0.6 + i * 0.08); if (i === 0) m = t; t += 0.62;
      }
      V.thrust(b, Y, t, true, 0.9); V.parry(b, X, t, 'round'); b.hit(t, 'parry', 0.75);
      return { end: t + 0.6, m: m };
    },
    corps: function (b, X, t) {                                            /* in close, blades locked high, shoved apart */
      var Y = other(X); t = into(b, X, t, 15, 0.45) + 0.12;
      ['A', 'B'].forEach(function (w) { b.key(w, t - 0.1, { aa: 0.7, ea: 0.4, ba: 1.5 }); b.key(w, t, { aa: 1.05, ea: 0.45, ba: 1.95, ra: -1, cr: 0.5, lb: 0.15 }); });
      b.hit(t, 'clash', 1.0, true); b.hit(t + 0.15, 'bind', 0.55);
      ['A', 'B'].forEach(function (w) { b.key(w, t + 0.55, { aa: 1.0, ea: 0.4, ba: 1.9, ra: -1, lb: 0.2 }); });
      V.hop(b, 'A', t + 0.65, 5); V.hop(b, 'B', t + 0.67, 5);
      V.guard(b, 'A', t + 1.0); V.guard(b, 'B', t + 1.0);
      return { end: t + 1.3, m: t };
    },
    disarm: function (b, X, t) {                                           /* a strong beat knocks his blade up; he hops clear, recovers */
      var Y = other(X); t = into(b, X, t, 22) + rnd(0.2, 0.35);
      V.beat(b, X, t, true); V.flung(b, Y, t); b.hit(t, 'clash', 1.0, true); var m = t;
      V.hop(b, Y, t + 0.12, 4.5); t += 0.5; V.thrust(b, X, t, true, 1.0); V.parry(b, Y, t + 0.02, 'high'); b.hit(t + 0.02, 'parry', 0.7);
      return { end: t + 0.7, m: m };
    },
    touch: function (b, X, t) {                                            /* blades crossed lightly in time, a step now and then */
      var Y = other(X); t = into(b, X, t, rnd(19.5, 21.5)) + 0.1; var n = 3 + Math.floor(R() * 5), gap = grid ? grid.e8 * (R() < 0.6 ? 2 : 1) : rnd(0.3, 0.45), m = t;
      for (var i = 0; i < n; i++) {
        V.touch(b, R() < 0.5 ? X : Y, t); b.hit(t, 'touch', 0.3);
        if (R() < 0.25 && i < n - 1) { var w = R() < 0.5 ? X : Y; V.step(b, w, t + 0.05, R() < 0.5 ? 1.5 : -1.5, Math.min(0.3, gap * 0.8)); }
        t += gap;
      }
      return { end: t + 0.15, m: m };
    },
    circle: function (b, X, t, dur) {                                      /* measure: footwork, guard changes, no steel */
      var Y = other(X), end = t + (dur || rnd(1.0, 2.2)), tt = t;
      while (tt < end - 0.45) {
        var w = R() < 0.5 ? X : Y, d = rnd(0.3, 0.45), dist = b.cx.B - b.cx.A;
        var dx = dist < 22 ? -rnd(2, 4) : dist > 32 ? rnd(2, 4) : rnd(-3, 3);
        if (tt + d > end) break;
        if (grid && dist <= 25 && tt + 0.9 < end && R() < 0.5) {             /* in measure: two light crossings in time */
          V.touch(b, w, tt + 0.1); b.hit(tt + 0.1, 'touch', 0.28); V.touch(b, other(w), tt + 0.1 + grid.e8 * 2); b.hit(tt + 0.1 + grid.e8 * 2, 'touch', 0.28);
          tt += 0.25 + grid.e8 * 2 + rnd(0.05, 0.2); continue;
        }
        V.step(b, w, tt, dx, d); if (R() < 0.35) V.guard(b, w, tt + d * 0.5, pick(GUARDS));
        tt += d + rnd(0.05, 0.3);
      }
      return { end: end, m: t };
    },
    rest: function (b, X, t) {                                             /* break apart, a salute, en garde */
      var Y = other(X); V.step(b, X, t, -(b.cx.B - b.cx.A < 30 ? 4 : 1), 0.45); V.step(b, Y, t + 0.1, -4, 0.45);
      V.salute(b, R() < 0.5 ? X : Y, t + 0.6); if (R() < 0.5) V.salute(b, X === 'A' ? 'B' : 'A', t + 0.75);
      return { end: t + 2.2, m: t };
    }
  };
  var FREE = [['riposte', 5], ['feint', 2], ['bind', 3], ['under', 3], ['press', 3], ['corps', 1.5], ['disarm', 1.5], ['circle', 2.5], ['rest', 0.7], ['touch', 2.5]];
  var FREE_PRO = [['riposte', 4], ['feint', 1.5], ['bind', 2], ['under', 2], ['press', 2.5], ['corps', 1], ['disarm', 1], ['circle', 1.5], ['touch', 6]];
  var BIG = ['bind', 'corps', 'disarm', 'riposte'];
  function choose(list) { var s = 0, i; for (i = 0; i < list.length; i++) s += list[i][1]; var r = R() * s;
    for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r <= 0) return list[i][0]; } return list[0][0]; }
  function attacker(b) {                                                   /* keep the pair on the bridge: press toward the middle */
    var mid = (b.cx.A + b.cx.B) / 2;
    if (mid > MID + 18) return 'B'; if (mid < MID - 18) return 'A'; return R() < 0.5 ? 'A' : 'B';
  }
  var bout = null, musts = [], mustKey = '', lastSalute = 0;
  function plan(now) {                                                     /* write the bout ahead of the clock */
    while (bout.end < now + 6) {
      var t = bout.end + rnd(0.05, 0.35), X = attacker(bout);
      var next = musts.filter(function (c) { return c > t; })[0];
      if (next !== undefined && next - t < 7) {                              /* a clash of the sonnet is coming: be there for it */
        var name = pick(BIG), s = bout.snap(), lead = EX[name](bout, X, t).m - t; bout.back(s);
        if (next - lead < t) { name = 'corps'; s = bout.snap(); lead = EX.corps(bout, X, t).m - t; bout.back(s); }
        if (next - lead >= t) {
          var tc = next - lead - 0.6, S0 = bout.snap(), lead2 = lead;
          for (var it = 0; it < 5; it++) {                                   /* circle until they can make it exactly */
            if (tc - t > 0.4) bout.end = EX.circle(bout, X, t, tc - t).end; else tc = t;
            s = bout.snap(); lead2 = EX[name](bout, X, tc).m - tc; bout.back(s);   /* measure again from where they now stand */
            if (next - lead2 >= tc - 1e-6 || tc === t) break;
            bout.back(S0); tc = next - lead2 - 0.25;
          }
          var h0 = bout.hits.length, ts = Math.max(tc, next - lead2), r = EX[name](bout, X, ts);
          bout.end = r.end + (grid && ts < grid.fadeB ? quantize(bout, ts, h0, r.m) : 0);
          musts = musts.filter(function (c) { return c !== next; });
          bout.hits.forEach(function (h) { if (Math.abs(h.t - r.m) < 1e-3) { h.big = true; h.must = true; } });
          continue;
        }
        musts = musts.filter(function (c) { return c !== next; });          /* too close to make: let it pass */
      }
      var nm = choose(grid ? FREE_PRO : FREE);
      if (nm === 'rest' && t - lastSalute < 25) nm = 'circle';
      if (nm === 'rest') lastSalute = t;
      var s2 = bout.snap(), h2 = bout.hits.length, r2 = EX[nm](bout, X, t);
      if (next !== undefined && r2.end > next - 0.8) { bout.back(s2); r2 = EX.circle(bout, X, t, Math.max(0.6, Math.min(2, next - t - 6))); }
      bout.end = r2.end + (grid && t < grid.fadeB ? quantize(bout, t, h2) : 0);
    }
    bout.prune(now - 2);
  }

  function leg(hx, hy, fx, fy, L, f) {                                     /* two bones: the knee bends toward the foe */
    var dx = fx - hx, dy = fy - hy, d = Math.sqrt(dx * dx + dy * dy), mx = (hx + fx) / 2, my = (hy + fy) / 2;
    var k = d < 2 * L ? Math.sqrt(L * L - d * d / 4) : 0, nx = -dy / (d || 1), ny = dx / (d || 1);
    if (nx * f < 0) { nx = -nx; ny = -ny; }
    return { x: mx + nx * k, y: my + ny * k };
  }
  function figure(m, p, w, alpha, now, vx) {
    var c = m.c, h = HT * c, f = FW[w], X = m.x(p.x), Yf = m.y(DECK) - p.hp * h;
    var bk = { x: X - f * h * (0.2 * p.st + 0.04 * p.lg), y: Yf }, fr = { x: X + f * h * (0.2 * p.st + 0.55 * p.lg), y: Yf };
    var hip = { x: X + f * h * (0.02 + 0.28 * p.lg - 0.05 * p.dk), y: Yf - h * (0.5 - 0.1 * p.cr - 0.1 * p.lg - 0.1 * p.dk) };
    var tilt = 0.1 + 0.5 * p.lg + p.lb + 0.55 * p.dk;
    var nk = { x: hip.x + f * h * 0.36 * Math.sin(tilt), y: hip.y - h * 0.36 * Math.cos(tilt) };
    var hd = { x: nk.x + f * h * 0.06 * Math.sin(tilt), y: nk.y - h * 0.11 };
    var sh = { x: nk.x - f * h * 0.01, y: nk.y + h * 0.05 };
    var el = { x: sh.x + f * Math.cos(p.aa) * h * 0.22, y: sh.y - Math.sin(p.aa) * h * 0.22 };
    var hand = { x: el.x + f * Math.cos(p.aa + p.ea) * h * 0.22, y: el.y - Math.sin(p.aa + p.ea) * h * 0.22 };
    var tip = { x: hand.x + f * Math.cos(p.ba) * BL * c, y: hand.y - Math.sin(p.ba) * BL * c };
    var ra = p.ra, rv = ra >= 0 ? { x: -0.95 + 0.4 * ra, y: 0.25 - 1.08 * ra } : { x: -0.95 * (1 + ra) + 0.85 * -ra, y: 0.25 * (1 + ra) + 0.05 * -ra };
    var rn = Math.sqrt(rv.x * rv.x + rv.y * rv.y) || 1, re = { x: sh.x + f * rv.x / rn * h * 0.17 - f * h * 0.02, y: sh.y + rv.y / rn * h * 0.17 + h * 0.02 };
    var rh = { x: re.x + f * rv.x / rn * h * 0.17, y: re.y + rv.y / rn * h * 0.15 - (ra > 0.5 ? h * 0.05 : 0) };
    var kf = leg(hip.x, hip.y, fr.x, fr.y, h * 0.27, f), kb = leg(hip.x, hip.y, bk.x, bk.y, h * 0.27, f);
    var ink = w === 'A' ? 'rgba(28,32,46,.92)' : 'rgba(50,25,23,.92)';     /* Montague blue, Capulet crimson, in the haze */
    g.save(); g.globalAlpha = alpha * 0.86; g.filter = 'blur(0.3px)';
    g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
    if (w === 'A') {                                                       /* the Montague's short cape, flying with his moves */
      var fl = Math.max(-1, Math.min(1, -vx * 0.08)) + Math.sin(now / 260) * 0.12;
      g.beginPath(); g.moveTo(sh.x, sh.y - h * 0.02); g.lineTo(sh.x - f * h * (0.16 + 0.12 * Math.abs(fl)), sh.y + h * (0.26 - 0.1 * fl));
      g.lineTo(hip.x - f * h * 0.05, hip.y - h * 0.04); g.closePath(); g.globalAlpha = alpha * 0.6; g.fill(); g.globalAlpha = alpha * 0.86;
    }
    g.lineWidth = Math.max(1, h * 0.11);
    g.beginPath(); g.moveTo(bk.x, bk.y); g.lineTo(kb.x, kb.y); g.lineTo(hip.x, hip.y); g.lineTo(kf.x, kf.y); g.lineTo(fr.x, fr.y); g.stroke();   /* legs */
    g.lineWidth = Math.max(1.2, h * 0.17);
    g.beginPath(); g.moveTo(hip.x, hip.y); g.lineTo(nk.x, nk.y); g.stroke();                                              /* body */
    g.beginPath(); g.arc(hd.x, hd.y, Math.max(1, h * 0.095), 0, 6.283); g.fill();                                          /* head */
    g.lineWidth = Math.max(0.7, h * 0.05);
    g.beginPath(); g.moveTo(hd.x - h * 0.13, hd.y - h * 0.07); g.lineTo(hd.x + h * 0.13, hd.y - h * 0.07); g.stroke();     /* hat brim */
    if (w === 'B') { g.beginPath(); g.moveTo(hd.x - f * h * 0.02, hd.y - h * 0.1); g.quadraticCurveTo(hd.x - f * h * 0.12, hd.y - h * 0.26, hd.x - f * h * 0.24, hd.y - h * 0.16); g.stroke(); }  /* his feather */
    g.lineWidth = Math.max(0.7, h * 0.075);
    g.beginPath(); g.moveTo(sh.x, sh.y); g.lineTo(re.x, re.y); g.lineTo(rh.x, rh.y); g.stroke();                           /* back arm */
    g.lineWidth = Math.max(0.8, h * 0.085);
    g.beginPath(); g.moveTo(sh.x, sh.y); g.lineTo(el.x, el.y); g.lineTo(hand.x, hand.y); g.stroke();                        /* sword arm */
    var px = -Math.sin(p.ba) * f, py = -Math.cos(p.ba);                                                                     /* across the blade */
    g.beginPath(); g.moveTo(hand.x + px * h * 0.07, hand.y + py * h * 0.07); g.lineTo(hand.x - px * h * 0.07, hand.y - py * h * 0.07); g.stroke();  /* the guard */
    g.strokeStyle = 'rgba(216,206,196,.66)'; g.lineWidth = Math.max(0.6, h * 0.035);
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
  window.RJ_DUEL = { hits: function () { return bout ? bout.hits : []; }, grid: function () { return grid; }, sched: function () { return Object.keys(sched).length; } };
  var fired = {}, prevX = { A: 0, B: 0 }, prevT = 0;
  function duel(m3, now, vis) {
    var T = now / 1000;
    if (!bout) { bout = new Bout(MID - 14, MID + 14, T); V.salute(bout, 'A', T + 0.3); V.salute(bout, 'B', T + 0.45); bout.end = T + 2; lastSalute = T; }
    /* the Prologue's clashes on this clock */
    var B = window.RJ_BED, pro = B && B.prologue && B.prologue(), cl = pro ? B.clashes() : [];
    var k = cl.map(function (c) { return c.toFixed(2); }).join(',');
    if (k !== mustKey) {
      mustKey = k;
      if (cl.length) { var off = T - B.ctx().currentTime; musts = cl.map(function (c) { return c + off; }).filter(function (c) { return c > T + 1.2; });
        var g0 = (B.start ? B.start() : cl[0] - 5 * (4 * 60 / 76) - 3 * 60 / 76) + off;
        grid = { g0: g0, e8: 30 / 76, fadeA: g0 + 50, fadeB: g0 + 59.5 };
        bout.cut(T + 0.6); }
      else { musts = []; grid = null; }
    }
    plan(T);
    if (pro && grid) {
      var actx = B.ctx(); loadSounds(actx); loadCorps(actx);
      bout.hits.forEach(function (h) {
        var lead = h.t - T;
        if (lead >= -0.02 && lead < 0.3 && !sched[h.id]) {
          sched[h.id] = 1; var lv = corpsLevel(h.t), when = actx.currentTime + Math.max(0, lead);
          if (lv > 0) { corps(actx, h, when, lv); if (!h.must) steelAt(actx, h.kind, h.s * 0.55 * lv, when); }
        }
      });
    }
    var pa = bout.pose('A', T), pb = bout.pose('B', T), dt = Math.max(1e-3, T - prevT);
    var va = (pa.x - prevX.A) / dt, vb = (pb.x - prevX.B) / dt; prevX = { A: pa.x, B: pb.x }; prevT = T;
    var a_ = figure(m3, pa, 'A', vis, now, va), b_ = figure(m3, pb, 'B', vis, now, vb);
    bout.hits.forEach(function (h) {
      if (T >= h.t && T < h.t + 0.25 && !fired[h.id]) {
        fired[h.id] = 1;
        var pt = h.kind === 'air' ? null : meet(a_, b_);
        if (pt) glints.push({ x: pt.x, y: pt.y, t: 0, life: h.big ? 0.65 : h.kind === 'bind' ? 0.5 : h.kind === 'clash' ? 0.45 : h.kind === 'touch' ? 0.16 : 0.24,
                              r: (h.must ? 5.4 : h.kind === 'clash' ? 4.0 : h.kind === 'touch' ? 1.5 : 2.3) * Math.max(0.8, m3.c), a: (pro && !h.must ? 0.55 : Math.min(1, h.s + 0.2)) * vis });
        if (h.must) (window.RJ_DUEL_LOG = window.RJ_DUEL_LOG || []).push({ at: h.t, drawn: T });
        if (!pro) hear(h.kind, h.s);
      }
    });
    return { a: a_, b: b_ };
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
      var fz = duel(m3, now, vis);
      /* between contacts, a tip turning in the sun now and then */
      if (Math.random() < 0.012 * vis) { var tp = Math.random() < 0.5 ? fz.a.tip : fz.b.tip; glints.push({ x: tp.x, y: tp.y, t: 0, life: 0.14, r: 1.6 * Math.max(0.8, m3.c), a: 0.7 * vis }); }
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
