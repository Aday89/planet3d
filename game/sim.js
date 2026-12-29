// PLAN ET — ойынның есебі. Экрансыз да жүреді (test/bot.js осыны пайдаланады).
(function (root) {
const W = 2400, H = 1760, C = 40, GW = W / C, GH = H / C;
const LAKE = { x: 760, y: 300, w: 900, h: 1052, iw: 384, ih: 449 };
const LOSE = .11;                       // Аралдың 2020 жылғы ауданы: 1977 жылғының 11%-ы
const YEARS = [[1977, 1], [1987, .777], [1998, .55], [2009, .183], [2020, .11]];
const RIV = {
  ne: [[2420, 200], [2210, 300], [2050, 270], [1880, 370], [1720, 390], [1560, 470], [1420, 560], [1290, 640], [1180, 700]],
  s: [[1330, 1780], [1290, 1640], [1200, 1560], [1190, 1450], [1130, 1360], [1110, 1240], [1120, 1100], [1160, 960], [1170, 860]] };
const E = {
  qum: { hp: 30, v: 60, dmg: 9, drink: .0021, r: 20, cost: 1, n: 1 },
  jel: { hp: 17, v: 118, dmg: 6, drink: .0014, r: 18, cost: 1, n: 1 },
  tuz: { hp: 135, v: 37, dmg: 18, drink: .0055, r: 27, cost: 4, n: 4 },
  shol: { hp: 2300, v: 34, dmg: 24, drink: .009, r: 46, cost: 0, n: 12, boss: 1 },
  muz: { hp: 30, v: 66, dmg: 8, drink: 0, r: 20, cost: 1, n: 1, ram: 8 }, sen: { hp: 150, v: 40, dmg: 18, drink: 0, r: 28, cost: 4, n: 3, ram: 34 }, jam: { hp: 210, v: 0, dmg: 0, drink: 0, r: 52, cost: 0, n: 6 },
  dau: { hp: 2700, v: 38, dmg: 24, drink: 0, r: 46, cost: 0, n: 12, ram: 80, boss: 1 } };
const PADS = [
  { id: 'q1', t: 'qyz', x: 690, y: 800, c: 6, w: 1 }, { id: 'x1', t: 'saks', x: 440, y: 930, c: 5, w: 1 },
  { id: 'm1', t: 'murap', x: 1790, y: 465, c: 8, w: 1 },
  { id: 'q2', t: 'qyz', x: 1690, y: 900, c: 9, w: 2 }, { id: 'x2', t: 'saks', x: 1980, y: 860, c: 5, w: 2 },
  { id: 'm2', t: 'murap', x: 1330, y: 1500, c: 10, w: 2 }, { id: 'g1', t: 'shygyr', x: 740, y: 1130, c: 12, w: 2 },
  { id: 's1', t: 'shopan', x: 520, y: 620, c: 14, w: 3 }, { id: 'c1', t: 'maqta', x: 1010, y: 1580, c: 0, w: 3 }, { id: 'x3', t: 'saks', x: 1500, y: 1470, c: 6, w: 3 },
  { id: 'g2', t: 'shygyr', x: 1700, y: 1150, c: 14, w: 3 }, { id: 'q3', t: 'qyz', x: 1230, y: 200, c: 12, w: 4 }, { id: 'x4', t: 'saks', x: 820, y: 250, c: 6, w: 4 }];
const GATES = [
  { n: 'Батыстан', x: 40, y: 880 }, { n: 'Солтүстік-батыстан', x: 160, y: 120 }, { n: 'Солтүстіктен', x: 1180, y: 30 },
  { n: 'Шығыстан', x: 2360, y: 900 }, { n: 'Оңтүстік-шығыстан', x: 2240, y: 1640 }, { n: 'Оңтүстіктен', x: 760, y: 1730 }, { n: 'Оңтүстік-батыстан', x: 160, y: 1560 }];
const WAVES = [{ b: 10, years: 1977 }, { b: 24, years: 1987 }, { b: 42, years: 1998 }, { b: 62, years: 2009 }, { b: 38, years: 2020, boss: 1 }];
const CARDS = ['qos', 'shoot', 'wave', 'run', 'heal', 'cheap', 'team', 'magnet']; // әрқайсысының пайдасы да, құны да бар
// Қиындық: «Оңай» әдепкі; жеңілген сайын тағы да жеңілдейді
const LV = { easy: 1, soft: 1 }, DF = () => LV.easy ? { b: .52 * LV.soft, dmg: .55 * LV.soft, v: .85, hp: .8, w: .8, gun: 1.3, gap: 1.6 } : { b: 1, dmg: 1, v: 1, hp: 1, w: 1, gun: 1, gap: 1 };
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
class Sim {
  constructor(field, seed = 1) {
    this.f = field; this.R = rng(seed); this.t = 0; this.ev = []; this.over = 0;
    this.V = 1; this.flow = { ne: .5, s: .5 }; this.cut = 1; this.used = 0;
    this.h = { x: 1000, y: 900, vx: 0, vy: 0, hp: 100, max: 100, n: 8, cap: 20, cd: 0, sp: 0, dir: 0, out: 0, face: 0, inv: 0, fill: 0, pour: 0 }; this.hs = [this.h];
    this.up = {}; for (const k of CARDS) this.up[k] = 0; this.K = 'aral'; this.GATES = GATES; this.setW(WAVES);
    this.asar = 0; this.asarT = 0; this.kills = 0; this.lost = 0;
    this.en = []; this.al = []; this.shots = []; this.items = []; this.sheep = [];
    this.pads = this.PADS().map(p => ({ ...p, got: 0, lvl: 0, on: 0, cd: 0 }));
    this.wave = 0; this.phase = 'calm'; this.pt = 0; this.q = []; this.heat = new Float32Array(GW * GH); this.heatN = 0;
    this.g = new Float32Array(GW * GH); this.ground(); this.setPads();
  }
  setW(L) { const D = DF(); this.WAVES = L.map(w => ({ ...w, b: Math.max(4, Math.round((w.b || 0) * D.b)), w: (w.w || 0) * D.w })); }
  PADS() { return PADS; }
  ground() {
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = i * C + 20, y = j * C + 20, d = Math.max(0, this.fld(x, y) - 1), r = Math.min(this.riv(x, y, 'ne'), this.riv(x, y, 's'));
      const n = Math.sin(x * .006 + 1) * Math.sin(y * .007 + 2) * .16 + Math.sin(x * .017) * Math.sin(y * .019) * .08;
      const edge = Math.min(x, W - x, y, H - y); this.g[j * GW + i] = clamp(1.05 - d * 1.9 + n + (r < 150 ? .35 : 0) - (edge < 130 ? .6 : edge < 260 ? .25 : 0), 0, 1); }
  }
  fld(x, y) { const u = (x - LAKE.x) / LAKE.w * LAKE.iw - .5, v = (y - LAKE.y) / LAKE.h * LAKE.ih - .5; const dx = Math.max(0, -u, u - LAKE.iw + 1), dy = Math.max(0, -v, v - LAKE.ih + 1);
    const i = clamp(u, 0, LAKE.iw - 1.001) | 0, j = clamp(v, 0, LAKE.ih - 1.001) | 0, a = clamp(u, 0, LAKE.iw - 1.001) - i, b = clamp(v, 0, LAKE.ih - 1.001) - j, k = j * LAKE.iw + i, F = this.f;
    return ((F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + LAKE.iw] * (1 - a) + F[k + LAKE.iw + 1] * a) * b) / 255 * 1.28 + hyp(dx, dy) * .0012; }
  wet(x, y) { return this.fld(x, y) < this.V; }
  riv(x, y, k) { let m = 1e9; const P = RIV[k]; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); m = Math.min(m, hyp(x - ax - dx * t, y - ay - dy * t)); } return m; }
  green(x, y) { return this.g[clamp(y / C | 0, 0, GH - 1) * GW + clamp(x / C | 0, 0, GW - 1)]; }
  paint(x, y, r, d) { for (let j = Math.max(0, (y - r) / C | 0); j <= Math.min(GH - 1, (y + r) / C | 0); j++) for (let i = Math.max(0, (x - r) / C | 0); i <= Math.min(GW - 1, (x + r) / C | 0); i++) { const q = hyp(i * C + 20 - x, j * C + 20 - y); if (q < r) { const k = j * GW + i; this.g[k] = clamp(this.g[k] + d * (1 - q / r), 0, 1); } } }
  e(k, o) { this.ev.push(this.hs.length > 1 ? { k, h: this.h, ...o } : { k, ...o }); }
  // бірге ойнау: жауға ең жақын тұрған батыр; бәрінің қадамы; біреуінің атынан әрекет
  hn(e) { if (this.hs.length < 2) return this.h; let b = null, m = 1e9; for (const h of this.hs) if (h.out <= 0) { const d = hyp(h.x - e.x, h.y - e.y); if (d < m) { m = d; b = h; } } return b || this.h; }
  as(h, f) { const o = this.h; this.h = h; try { return f(); } finally { this.h = o; } }
  crew(dt, mx, my) { this.hero(dt, mx, my); if (this.hs.length < 2) return; this.tm = 1; for (const h of this.hs) if (h !== this.h) this.as(h, () => this.hero(dt, h.mx || 0, h.my || 0)); this.tm = 0; }
  setPads() { for (const p of this.pads) if (!p.on && p.w <= this.wave + 1) { p.on = 1; this.e('pad', { p }); } }
  need(p) { return p.t === 'maqta' ? 0 : Math.ceil(p.c * (1 + p.lvl * .9) * (this.up.cheap ? .7 ** this.up.cheap : 1)); }
  open(p) { return p.on && (p.t === 'maqta' ? !p.lvl : p.lvl < (this.wave >= 2 ? 3 : this.wave >= 1 ? 2 : 1)); }
  plan(P) { this.next = P; }           // Шөлдің жоспары: [{g,type,n,t}]
  start() { this.phase = 'fight'; this.pt = 0; this.q = []; const P = this.next || []; root.Mind && Mind.begin(this, P);
    for (const [ui, u] of P.entries()) for (let i = 0; i < u.n; i++) this.q.push({ pu: ui, t: u.t + i * ((u.type === 'tuz' ? 2.2 : u.type === 'jel' ? .5 : .65) * DF().gap), g: u.g, type: u.type });
    if (this.WAVES[this.wave].boss) this.q.push({ t: 5, g: P[0] ? P[0].g : 0, type: 'shol' });
    this.q.sort((a, b) => a.t - b.t); this.heat.fill(0); this.heatN = 0; this.e('wave', { n: this.wave }); }
  spawn(type, x, y) { const d = E[type], k = (1 + this.wave * .11) * DF().hp * (1 + .28 * (this.hs.length - 1)), e = { type, x, y, hp: d.hp * k, max: d.hp * k, v: d.v, r: d.r, cd: 0, slow: 0, wet: 0, fat: 0, hit: 0, st: 'go', face: 0, born: .9, id: this.R(), sum: 7 }; this.en.push(e); this.e('spawn', { e }); return e; }
  hurt(e, d, kx = 0, ky = 0, src) { if (e.dead || e.born > .5) return; if (this.sat && e.sm) d *= 1 + this.sat.b; if (e.type === 'shol') { if (e.sh > 0) { if (src === 'jump' || src === 'asar') { e.sh--; e.open = 7; this.e('crack', { e }); } else d *= .12; } else if (e.stun > 0) d *= 1.7; if (e.cast > 0) d *= .3; } e.hp -= d; e.hit = .16; const D = E[e.type], m = D.boss ? .06 : e.type === 'jam' ? 0 : D.cost > 1 ? .3 : 1; if (e.dash > 0) kx = ky = 0; e.x = clamp(e.x + kx * m, 20, W - 20); e.y = clamp(e.y + ky * m, 20, H - 20); this.e('hit', { x: e.x, y: e.y, d, e, src });
    if (e.hp <= 0) { e.dead = 1; this.kills++; this.asar = Math.min(100, this.asar + (E[e.type].cost > 1 ? 9 : E[e.type].boss ? 0 : 3.6) * .8 ** this.up.cheap); const n = E[e.type].n + (e.fat > 1.5 ? 1 : 0);
      for (let i = 0; i < n; i++) { const a = this.R() * 6.28, r = 20 + this.R() * 50; this.items.push({ x: e.x, y: e.y, vx: Math.cos(a) * r * 3, vy: Math.sin(a) * r * 3, t: 0 }); }
      this.V = Math.min(1, this.V + e.fat * .5 * E[e.type].drink); this.e('die', { e });
      if (E[e.type].boss) { for (const o of this.en) if (!o.dead) { o.hp = 0; o.dead = 1; this.e('die', { e: o }); } this.q = []; } } }
  near(x, y, r, f) { let b = null, m = r; for (const e of this.en) if (!e.dead && e.born <= .5) { const d = hyp(e.x - x, e.y - y) - e.r * .5; if (d < m && (!f || f(e))) { m = d; b = e; } } return b; }
  splash(x, y, r, d, kn, src) { for (const e of this.en) { const q = hyp(e.x - x, e.y - y); if (q < r + e.r) { const k = kn * (1 - q / (r + e.r) * .5) / (q || 1); this.hurt(e, d, (e.x - x) * k, (e.y - y) * k, src); e.slow = Math.max(e.slow, 1.4); } } }
  jump() { const h = this.h; if (h.sp > 0 || h.out > 0 || this.over) return 0; h.sp = 2.6 + .7 * this.up.wave; const r = 165 * (1 + .3 * this.up.wave); this.splash(h.x, h.y, r, 20 + 12 * this.up.wave, 70, 'jump'); this.e('jump', { x: h.x, y: h.y, r }); return 1; }
  callAsar() { if (this.asar < 100 || this.asarT > 0 || this.over) return 0; this.asar = 0; this.asarT = 9; this.splash(this.h.x, this.h.y, 260, 25, 120, 'asar'); this.h.hp = this.h.max; this.e('asar', { x: this.h.x, y: this.h.y }); return 1; }
  build(p) { p.lvl++; p.got = 0; this.e('build', { p });
    if (p.t === 'maqta') { this.h.n = Math.min(99, this.h.n + 30); this.cut = .35; return; }
    if (p.t === 'murap') { this.flow[p.id === 'm1' ? 'ne' : 's'] = .5 + .5 * p.lvl; }
    if (p.t === 'saks') this.paint(p.x, p.y, 230, .9);
    if (p.lvl > 1) return;
    if (p.t !== 'saks' && p.t !== 'shygyr') this.al.push({ t: p.t, p, x: p.x + (p.t === 'qyz' ? 0 : 50), y: p.y + (p.t === 'qyz' ? 0 : 40), cd: 0, face: 0, mv: 0, act: 0, joy: 1.6, w: 0, tx: p.x, ty: p.y + 70 });
    if (p.t === 'shopan') for (let i = 0; i < 6; i++) this.sheep.push({ x: p.x + 60 + i * 12, y: p.y + 60 + (i % 2) * 24, o: i, face: 0, mv: 0, ph: this.R() * 9 }); }
  allies(dt) { const boost = this.asarT > 0 ? 1.9 : 1, tm = 1 + .35 * this.up.team;
    for (const p of this.pads) if (p.lvl) {
      if (p.t === 'saks') { const r = 125 + 22 * p.lvl; for (const e of this.en) if (!e.dead && hyp(e.x - p.x, e.y - p.y) < r) { e.slow = Math.max(e.slow, .3); e.saks = .35; this.dot(e, (4 + 4 * p.lvl) * tm * dt); } this.paint(p.x, p.y, r, .02 * dt); }
      if (p.t === 'shygyr' && (p.cd -= dt * boost) <= 0) { const e = this.near(p.x, p.y, 300 + 30 * p.lvl); if (e) { p.cd = 1.5; this.shots.push({ k: 'ball', x: p.x, y: p.y - 60, sx: p.x, sy: p.y - 60, tx: e.x, ty: e.y, t: 0, T: .55, d: (13 + 9 * p.lvl) * tm }); this.e('lob', { x: p.x, y: p.y }); } } }
    for (const a of this.al) { a.cd -= dt * boost; a.act = Math.max(0, a.act - dt); a.joy = Math.max(0, a.joy - dt); a.mv = 0; const l = a.p.lvl;
      if (a.t === 'qyz') { const e = this.near(a.x, a.y, 350 + 35 * l); if (e) { a.face = Math.atan2(e.y - a.y, e.x - a.x); if (a.cd <= 0) { a.cd = .95 - .1 * l; a.act = .4; this.fire('arrow', a.x, a.y - 78, e, (13 + 7 * l) * tm, 820); this.e('bow', { x: a.x, y: a.y }); } } continue; }
      const R = this.asarT > 0 ? 330 : a.t === 'murap' ? 300 : 270, cx = this.asarT > 0 ? this.h.x : a.t === 'murap' ? a.p.x : a.tx, cy = this.asarT > 0 ? this.h.y : a.t === 'murap' ? a.p.y : a.ty;
      const e = this.near(cx, cy, R); let tx = a.tx, ty = a.ty;
      if (e) { tx = e.x; ty = e.y; const d = hyp(tx - a.x, ty - a.y); if (d < 58 + e.r) { a.face = Math.atan2(ty - a.y, tx - a.x); if (a.cd <= 0) { a.cd = .9; a.act = .5; const k = 26 / (d || 1); this.e('swing', { x: a.x, y: a.y, t: a.t }); this.hurt(e, (a.t === 'murap' ? 20 : 15) * (1 + .5 * (l - 1)) * tm, (e.x - a.x) * k, (e.y - a.y) * k, 'ally'); } continue; } }
      else if (hyp(tx - a.x, ty - a.y) < 14) { if ((a.w -= dt) <= 0) { a.w = a.t === 'murap' ? 2 + this.R() * 2 : 5; if (a.t === 'murap') { const s = this.R() * 6.28; a.tx = a.p.x + Math.cos(s) * 120; a.ty = a.p.y + 40 + Math.sin(s) * 60; a.act = .5; } else { a.k = ((a.k || 0) + 1) % 4; const Q = [[520, 700], [470, 1160], [640, 1010], [600, 480]][a.k]; a.tx = Q[0]; a.ty = Q[1]; } } continue; }
      const d = hyp(tx - a.x, ty - a.y) || 1, v = (e ? 135 : 72) * boost; a.x += (tx - a.x) / d * v * dt; a.y += (ty - a.y) / d * v * dt; a.face = Math.atan2(ty - a.y, tx - a.x); a.mv = v; }
    const s = this.al.find(a => a.t === 'shopan'); if (s) for (const q of this.sheep) { const n = q.o * 1.05 + 2, tx = s.tx + Math.cos(n) * (50 + q.o * 9) + 30, ty = s.ty + Math.sin(n) * (40 + q.o * 6) + 30, d = hyp(tx - q.x, ty - q.y); q.mv = 0; if (d > 12) { const v = Math.min(95, d * 1.4); q.x += (tx - q.x) / d * v * dt; q.y += (ty - q.y) / d * v * dt; q.face = Math.atan2(ty - q.y, tx - q.x); q.mv = v; } this.paint(q.x, q.y, 95, .045 * s.p.lvl * dt); } }
  dot(e, d) { if (e.born > .5) return; if (this.sat && e.sm) d *= 1 + this.sat.b; e.hp -= d; if (e.hp <= 0) { e.hp = 1; this.hurt(e, 2); } }
  fire(k, x, y, e, d, v) { const dx = e.x - x, dy = e.y - 34 - y, q = hyp(dx, dy) || 1; this.shots.push({ k, x, y, vx: dx / q * v, vy: dy / q * v, d, t: 0, T: q / v + .25 }); }
  foes(dt) {
    for (const e of this.en) { if (e.dead) continue; const d = E[e.type]; e.hit = Math.max(0, e.hit - dt); e.cd -= dt; e.slow -= dt; e.saks = (e.saks || 0) - dt; if (e.born > 0) { e.born -= dt; continue; }
      const h = this.hn(e), boss = e.type === 'shol', hd = hyp(h.x - e.x, h.y - e.y), g = this.green(e.x, e.y); e.st = 'go'; e.mv = 0;
      if (boss && this.rage(e, dt, hd)) continue;
      if (boss && (e.sum -= dt) <= 0) { e.sum = 8.5; e.cast = 1.1; for (let i = 0; i < 4; i++) { const a = i * 1.57 + this.R(); this.spawn(i % 2 ? 'jel' : 'qum', e.x + Math.cos(a) * 90, e.y + Math.sin(a) * 90); } this.e('summon', { e }); }
      if (e.cast > 0) { e.cast -= dt; e.st = 'cast'; continue; }
      if (h.out <= 0 && hd < e.r + 34) { e.face = Math.atan2(h.y - e.y, h.x - e.x); e.st = 'atk'; if (e.cd <= 0) { e.cd = 1.05; e.act = .45; if (h.inv <= 0) { h.hp -= d.dmg * DF().dmg; h.inv = .35; h.hurt = .3; this.e('ouch', { h, x: h.x, y: h.y, d: d.dmg }); if (h.hp <= 0) this.faint(h); } } continue; }
      if (this.fld(e.x, e.y) < this.V - .004) { e.st = 'drink'; e.fat = Math.min(6, e.fat + dt); const q = d.drink * (.4 + .6 * DF().dmg) * dt; this.V -= q; this.lost += q; if (this.R() < dt * 1.4) this.e('sip', { e }); continue; }
      let tx, ty; if (h.out <= 0 && hd < (boss ? 260 : e.type === 'jel' ? 190 : 120)) { tx = h.x; ty = h.y; } else { [tx, ty] = this.shore(e); }
      const q = hyp(tx - e.x, ty - e.y) || 1, v = d.v * DF().v * (e.slow > 0 ? .5 : 1) * (!this.q.length && this.en.length < 4 && !boss ? 1.8 : 1) * (.72 + .45 * (1 - g)); let vx = (tx - e.x) / q, vy = (ty - e.y) / q;
      for (const o of this.en) if (o !== e && !o.dead) { const a = e.x - o.x, b = e.y - o.y, m = hyp(a, b); if (m < e.r + o.r && m > .1) { vx += a / m * .7; vy += b / m * .7; } }
      const m = hyp(vx, vy) || 1; e.x += vx / m * v * dt; e.y += vy / m * v * dt; e.face = Math.atan2(vy, vx); e.mv = v; this.paint(e.x, e.y, 60, -(boss ? 1.4 : e.type === 'tuz' ? .6 : .3) * dt); }
    this.en = this.en.filter(e => !e.dead); }
  // Шөлдің мінезі: 1) күш жинайды 2) құм құйынымен шабады 3) көлге түсіп, түбіне дейін ішеді
  rage(e, dt, hd) { const h = this.hn(e), k = e.hp / e.max, ph = k > .68 ? 1 : k > .36 ? 2 : 3; e.stun = Math.max(0, (e.stun || 0) - dt);
    if (ph > (e.ph || 1)) { e.ph = ph; e.cast = 1.6; e.dash = 0; e.aim = 0; e.wait = 1.2; if (ph === 3) { e.sh = 3; let b = 9; for (let y = 420; y < 1300; y += 40) for (let x = 850; x < 1600; x += 40) { const f = this.fld(x, y) + hyp(x - e.x, y - e.y) * .0004; if (f < b) { b = f; e.lx = x; e.ly = y; } } } this.e('phase', { e, n: ph }); }
    if (e.cast > 0) return 0;
    if (e.ph === 2) { if (e.stun > 0) { e.st = 'stun'; return 1; }
      if (e.dash > 0) { e.dash -= dt; e.st = 'dash'; e.mv = 430; e.x = clamp(e.x + e.dx * 430 * dt, 60, W - 60); e.y = clamp(e.y + e.dy * 430 * dt, 90, H - 60); this.paint(e.x, e.y, 90, -1.6 * dt); if (hd < 86 && h.out <= 0 && h.inv <= 0) { h.hp -= 24; h.inv = 1; h.hurt = .3; h.vx = e.dx * 700; h.vy = e.dy * 700; this.e('ouch', { h, x: h.x, y: h.y, d: 24 }); if (h.hp <= 0) this.faint(h); } if (e.dash <= 0) { e.stun = 1.9; e.wait = 1.2; this.e('dizzy', { e }); } return 1; }
      if (e.aim > 0) { e.aim -= dt; e.st = 'aim'; e.face = Math.atan2(e.dy, e.dx); if (e.aim <= 0) { e.dash = 1.15; this.e('dash', { e }); } return 1; }
      if ((e.wait -= dt) <= 0 && h.out <= 0) { const q = hd || 1; e.dx = (h.x - e.x) / q; e.dy = (h.y - e.y) / q; e.aim = .85; this.e('aim', { e }); return 1; } }
    if (e.ph === 3) { if (e.open > 0) e.open -= dt; else if (e.sh === 0) { e.sh = 2; this.e('shield', { e }); }
      const q = hyp(e.lx - e.x, e.ly - e.y); if (q > 14) { e.x += (e.lx - e.x) / q * 95 * dt; e.y += (e.ly - e.y) / q * 95 * dt; e.face = Math.atan2(e.ly - e.y, e.lx - e.x); e.mv = 95; return 1; }
      e.st = 'gulp'; e.gulp = 1; const d = (e.sh > 0 ? .0055 : .002) * dt; this.V -= d; this.lost += d; if (e.cd <= 0 && hd < 130 && h.out <= 0 && h.inv <= 0 && !e.stun) { e.cd = 2.2; h.hp -= 14; h.inv = .5; h.hurt = .3; h.vx = (h.x - e.x) * 5; h.vy = (h.y - e.y) * 5; this.e('ouch', { h, x: h.x, y: h.y, d: 14 }); if (h.hp <= 0) this.faint(h); } if ((e.sum -= dt) <= 0) { e.sum = 7; for (let i = 0; i < 3; i++) { const g = GATES[this.R() * 7 | 0]; this.spawn(i ? 'qum' : 'jel', g.x, g.y); } this.e('summon', { e }); } return 1; }
    return 0; }
  shore(e) { if (!e.tx || (e.tw = (e.tw || 0) - 1) < 0 || !this.wet(e.tx, e.ty)) { e.tw = 60; let b = 1e9; const n = 20, o = e.id * 6.28; for (let r = 60; r < 1300 && b > 1e8; r += 60) for (let i = 0; i < n; i++) { const a = o + i / n * 6.283, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r; if (this.fld(x, y) < this.V - .015) { const q = r + hyp(x - 1150, y - 850) * .15; if (q < b) { b = q; e.tx = x; e.ty = y; } } } if (b > 1e8) { e.tx = 1150; e.ty = 800; } } return [e.tx, e.ty]; }
  faint(h = this.h) { h.out = 3; h.hp = 0; this.V -= .035; const n = Math.min(h.n, 6); h.n -= n; for (let i = 0; i < n; i++) this.items.push({ x: h.x, y: h.y, vx: Math.cos(i) * 160, vy: Math.sin(i) * 160, t: 0 }); this.e('faint', { h, x: h.x, y: h.y }); }
  hero(dt, mx, my) { const h = this.h; h.sp -= dt; h.inv -= dt; h.hurt = Math.max(0, (h.hurt || 0) - dt); h.fill = h.pour = 0;
    if (h.out > 0) { h.out -= dt; if (h.out <= 0) { let b = 9; for (let y = 400; y < 1300; y += 50) for (let x = 850; x < 1600; x += 50) { const f = this.fld(x, y) + hyp(x - h.x, y - h.y) * .0002; if (f < b) { b = f; h.rx = x; h.ry = y; } } h.x = h.rx; h.y = h.ry; h.hp = h.max; h.inv = 1.5; this.e('back', { x: h.x, y: h.y }); } return; }
    const m = hyp(mx, my), wet = this.wet(h.x, h.y); if (m > 1) { mx /= m; my /= m; } const v = (wet ? 330 : 245 + 25 * this.green(h.x, h.y)) * (1 + .16 * this.up.run) * .92 ** this.up.qos, k = 1 - Math.exp(-dt * 11);
    h.vx += (mx * v - h.vx) * k; h.vy += (my * v - h.vy) * k; h.x = clamp(h.x + h.vx * dt, 30, W - 30); h.y = clamp(h.y + h.vy * dt, 40, H - 20); h.mv = hyp(h.vx, h.vy); if (h.mv > 25) h.face = Math.atan2(h.vy, h.vx); h.wet = wet;
    if (this.phase === 'fight') { this.heat[(h.y / C | 0) * GW + (h.x / C | 0)] += dt; this.heatN += dt; }
    if (wet) { h.hp = Math.min(h.max, h.hp + 16 * dt); if (h.n < h.cap && this.K === 'aral') { h.ft = (h.ft || 0) + dt; if (h.ft > .16) { h.ft = 0; h.n++; h.fill = 1; this.V -= .0016; this.used += .0016; this.e('fill', { x: h.x, y: h.y }); } } } else h.hp = Math.min(h.max, h.hp + 2 * dt);
    if (this.gun && h === this.hs[0]) root.GUN.fire(this, h, dt); else if ((h.cd -= dt) <= 0) { const e = this.near(h.x, h.y, 330); if (e) { h.cd = .42 * .76 ** this.up.shoot * 1.1 ** this.up.heal; const n = 1 + this.up.qos; h.aim = Math.atan2(e.y - h.y, e.x - h.x); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .16, dx = e.x - h.x, dy = e.y - h.y, c = Math.cos(o), s = Math.sin(o); this.fire('drop', h.x, h.y - 34, { x: h.x + dx * c - dy * s, y: h.y + dx * s + dy * c }, 11 * DF().gun * .87 ** this.up.team, 640); } h.act = .18; this.e('shot', { x: h.x, y: h.y }); } } h.act = Math.max(0, (h.act || 0) - dt);
    let on = null; for (const p of this.pads) if (this.open(p) && hyp(h.x - p.x, (h.y - p.y - 46) * 1.2) < (p.R || 62)) on = p; h.pad = on;
    if (on && h.mv < 150) { h.pt = (h.pt || 0) + dt; if (on.t === 'maqta') { if (h.pt > .8) { h.pt = 0; this.build(on); } } else if (h.n > 0 && h.pt > .07) { h.pt = 0; h.n--; on.got++; h.pour = 1; this.e('pour', { p: on }); if (on.got >= this.need(on)) this.build(on); } } else h.pt = 0;
    const mg = 150 * (1 + .8 * this.up.magnet); for (const i of this.items) { if (!this.tm) i.t += dt; if (i.t > .35) { const d = hyp(h.x - i.x, h.y - i.y); if (d < mg || i.t > 1.3 && d < 560) { const q = 520 * dt / (d || 1); i.x += (h.x - i.x) * Math.min(1, q); i.y += (h.y - i.y) * Math.min(1, q); if (d < 26) { i.got = 1; h.n = Math.min(99, h.n + 1); this.e('pick', { x: h.x, y: h.y }); } } } if (i.t < .5 && !this.tm) { i.x += i.vx * dt; i.y += i.vy * dt; i.vx *= .9; i.vy *= .9; } } this.items = this.items.filter(i => !i.got && i.t < 70); }
  fly(dt) { for (const s of this.shots) { s.t += dt; if (s.k === 'gun') { root.GUN.step(this, s, dt); continue; } if (s.k === 'ball') { const k = Math.min(1, s.t / s.T); s.x = s.sx + (s.tx - s.sx) * k; s.y = s.sy + (s.ty - s.sy) * k - Math.sin(k * 3.14) * 90; if (k >= 1) { s.dead = 1; this.splash(s.tx, s.ty, 85, s.d, 22, 'ball'); this.e('burst', { x: s.tx, y: s.ty, r: 85 }); } continue; }
      s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > s.T) s.dead = 1; for (const e of this.en) if (!s.dead && e.born <= .5 && !e.dead && hyp(e.x - s.x, e.y - 34 * (e.r / 20) - s.y) < e.r + 14) { s.dead = 1; const q = 14 / hyp(s.vx, s.vy); this.hurt(e, s.d, s.vx * q, s.vy * q, s.k); } }
    this.shots = this.shots.filter(s => !s.dead); }
  water(dt) { const area = .35 + .65 * this.V; let g = 0; for (let i = 0; i < this.g.length; i += 7) g += this.g[i]; this.gr = g / (this.g.length / 7);
    this.in = (this.flow.ne + this.flow.s * this.cut) * .00095; this.evap = area * (.00255 - .0009 * this.gr); if (this.phase !== 'calm' || this.wave) this.V = clamp(this.V + (this.in - this.evap) * dt, 0, 1);
    if (this.V <= LOSE && !this.over) { this.over = -1; this.e('lose', {}); } }
  step(dt, mx, my) { if (this.over) return; this.t += dt; this.pt += dt; this.asarT = Math.max(0, this.asarT - dt); this.crew(dt, mx, my); this.allies(dt); this.foes(dt); this.fly(dt); this.water(dt); this.extra && this.extra(dt);
    if (this.R() < dt * 5) { const i = this.R() * GW | 0, j = this.R() * GH | 0, x = i * C, y = j * C, e = Math.min(x, W - x, y, H - y); if (e < 330) this.paint(x, y, 90, -.05); }
    if (this.phase === 'fight') { while (this.q.length && this.q[0].t <= this.pt) { const q = this.q.shift(), g = this.GATES[q.g], ne = this.spawn(q.type, clamp(g.x + (this.R() - .5) * 170, 30, W - 30), clamp(g.y + (this.R() - .5) * 170, 40, H - 20)); if (ne && q.pu != null) ne.pu = q.pu; } root.Mind && Mind.tick(this, dt);
      if (!this.q.length && !this.en.length && this.pt > 2 && !this.over) { this.phase = 'calm'; this.pt = 0; if (this.wave === this.WAVES.length - 1) { this.over = 1; this.e('win', {}); } else { this.wave++; this.next = null; this.setPads(); this.e('clear', { n: this.wave }); } } } }
  card(k) { this.up[k]++; for (const h of this.hs) { if (k === 'heal') h.max += 45; if (k === 'shoot' || k === 'magnet') h.max = Math.max(55, h.max - 15); if (k === 'run') h.cap = Math.max(8, h.cap - 4); h.hp = h.max; } this.e('card', { c: k }); }
}
root.PE = { hyp,  Sim, W, H, C, GW, GH, LAKE, LOSE, YEARS, RIV, E, PADS, GATES, WAVES, CARDS, rng, clamp, LV, DF };
})(typeof window === 'undefined' ? globalThis : window);
