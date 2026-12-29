// Екінші деңгей: су тасқыны. Су тор бойымен шынымен ағады: биіктен ойға, бөгет бұзылса — ауылға.
(function (root) {
const { Sim, W, H, C, GW, GH, E, clamp, hyp } = root.PE, N = GW * GH;
// Карта: Петропавл қолмен салынған, ал «Менің ауылым» карталарын place.js спутник суретінен құрады
function petro() {
const RIVER = [[330, 1820], [420, 1620], [300, 1420], [470, 1230], [360, 1040], [540, 880], [400, 700], [520, 520], [380, 340], [470, 160], [420, -60]];
const BANK = x => 0, CANAL = [[470, 190], [760, 150], [1080, 190], [1420, 150], [1760, 210], [1960, 300]], RES = { x: 2060, y: 330, a: 250, b: 200 }, HILL = { x: 2010, y: 1330, r: 210 };
const seg = (P, x, y) => { let m = 1e9; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); m = Math.min(m, hyp(x - ax - dx * t, y - ay - dy * t)); } return m; };
const bankX = y => 905 + 70 * Math.sin(y * .0042 + 1) + 30 * Math.sin(y * .011);
const DAMS = [['b1', 420], ['b2', 690], ['b3', 960], ['b4', 1230], ['b5', 1500]].map(([id, y]) => ({ id, y, x: bankX(y), nx: 1, ny: 0, top: y * .0003 }));
const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const TILT = (x, y) => y * .00042 * (1 - .75 * sm(900, 1500, x)); // аңғар солтүстікке қарай еңіс
// жердің биіктігі: өзен 0, жайылма .8, жаға 2.2, ауыл 1
function height(x, y) { const d = seg(RIVER, x, y), bx = bankX(y), n = Math.sin(x * .009 + 2) * Math.sin(y * .008) * .06 + Math.sin(x * .021) * Math.sin(y * .017 + 1) * .04;
  let z = .82 * sm(28, 95, d) + n * sm(60, 160, d) + .0; z += sm(bx - 330, bx - 60, x) * .28;
  let ridge = Math.exp(-(((x - bx) / 52) ** 2)) * 1.25; for (const q of DAMS) { const k = (y - q.y) / 66; ridge *= 1 - Math.exp(-k * k * k * k); }
  const town = sm(bx + 20, bx + 210, x); z = z * (1 - town) + (.92 + n + .25 * sm(1500, 2350, x)) * town + ridge; z += 1.5 * sm(HILL.r + 90, HILL.r - 60, hyp(x - HILL.x, (y - HILL.y) * 1.25));
  const r = hyp((x - RES.x) / RES.a, (y - RES.y) / RES.b); z = z * sm(.78, 1.08, r) - 1.1 * (1 - sm(.7, 1.0, r)) + .75 * Math.exp(-(((r - 1.22) / .13) ** 2));
  const c = seg(CANAL, x, y); if (x > 440 && r > .75) { z = z * sm(26, 60, c) + (.34 - x * .00022) * (1 - sm(26, 60, c)); z = Math.max(z, c < 105 && c > 55 && x > 620 ? 1.75 : -9); }
  const e = Math.min(W - x, H - y); if (e < 60 && x > 700) z += (60 - e) * .02; return z + TILT(x, y); }
const HOUSES = [[1150, 420, 0], [1390, 520, 1], [1130, 690, 2], [1440, 760, 0], [1700, 640, 2], [1140, 980, 1], [1420, 1030, 2], [1180, 1260, 0], [1470, 1300, 1], [1200, 1530, 2]];
const PADS = [
  { id: 'b3', t: 'boget', x: DAMS[2].x, y: DAMS[2].y, c: 5, w: 1 }, { id: 'b2', t: 'boget', x: DAMS[1].x, y: DAMS[1].y, c: 5, w: 1 }, { id: 'b4', t: 'boget', x: DAMS[3].x, y: DAMS[3].y, c: 6, w: 1 },
  { id: 'm1', t: 'murap', x: 640, y: 330, c: 8, w: 1 }, { id: 'q1', t: 'qyz', x: 1070, y: 830, c: 8, w: 1 },
  { id: 'b1', t: 'boget', x: DAMS[0].x, y: DAMS[0].y, c: 6, w: 2 }, { id: 'b5', t: 'boget', x: DAMS[4].x, y: DAMS[4].y, c: 6, w: 2 }, { id: 's1', t: 'shopan', x: 1700, y: 1180, c: 12, w: 2 },
  { id: 'g1', t: 'shygyr', x: 1290, y: 870, c: 12, w: 2 }, { id: 'c1', t: 'jaiylma', x: 690, y: 830, c: 0, w: 2 }, { id: 'q2', t: 'qyz', x: 1070, y: 1370, c: 10, w: 3 }, { id: 'g2', t: 'shygyr', x: 1310, y: 1400, c: 14, w: 3 }, { id: 'q3', t: 'qyz', x: 1060, y: 560, c: 12, w: 4 }];
const GATES = DAMS.map(d => ({ x: d.x - 230, y: d.y }));
const WAVES0 = [{ b: 8, w: 260 }, { b: 22, w: 320 }, { b: 38, w: 400 }, { b: 34, w: 460, boss: 1 }];
const PILES = [[1290, 640], [1300, 1150], [1720, 900]];
const Z0 = new Float32Array(N); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) Z0[j * GW + i] = height(i * C + 20, j * C + 20);
const RC = []; for (let k = 0; k < N; k++) { const x = k % GW * C + 20, y = (k / GW | 0) * C + 20; if (hyp((x - RES.x) / RES.a, (y - RES.y) / RES.b) < .95) RC.push(k); }
const DC = DAMS.map(d => { const L = []; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * C + 20, y = j * C + 20; if (Math.abs(y - d.y) < 85 && Math.abs(x - bankX(y)) < 36) L.push(j * GW + i); } return L; });
const GC = []; for (let k = 0; k < N; k++) { const x = k % GW * C + 20, y = (k / GW | 0) * C + 20; if (x > 600 && x < 690 && seg(CANAL, x, y) < 70) GC.push(k); }
const d0 = new Float32Array(N), g0 = new Float32Array(N), DRY = new Uint8Array(N); for (let k = 0; k < N; k++) { const x = k % GW * C + 20, y = (k / GW | 0) * C + 20; if (seg(RIVER, x, y) < 50) d0[k] = Math.max(0, .30 + (y * .00042) - Z0[k]); if (RC.includes(k)) d0[k] = Math.max(0, -.45 - Z0[k]); g0[k] = clamp(.52 + .22 * Math.sin(x * .006 + 1) * Math.sin(y * .007) + (hyp(x - HILL.x, y - HILL.y) < 260 ? .3 : 0) + (seg(RIVER, x, y) < 170 ? .12 : 0), 0, 1); DRY[k] = k % GW > 21 ? 1 : 0; }
for (const p of PADS) { const d = DAMS.find(d => d.id === p.id); if (d) Object.assign(p, { nx: d.nx, ny: d.ny, top: d.top }); }
return { id: 'esil', height, Z0, d0, g0, DRY, HOUSES, LOW: [[650, 590], [690, 1130]], FARM: [[700, 740], [620, 960]], DAMS, PADS, GATES, PILES, HILL, RES, WAVES: WAVES0, DC, GC, RC, SRC: [at(330, 1740), at(370, 1740), at(330, 1700)], OUT: [at(420, 20), at(460, 20), at(380, 20)], home: [1290, 760], back: [1420, 900], post: [1700, 1250], jam: [430, 90], keep: [700, 370], ship: [2170, 1050],
  bank: bankX, town: (x, y) => x > bankX(y) + 130 && !(x > 1700 && y < 640), reed: (x, y) => x < 860 && height(x, y) > .55 + y * .00042 && height(x, y) < .9 + y * .00042, ice: x => x < 700, inn: .24, out: .22 }; }
const SUB = 3, LOSE = .3, DT = 1 / 15, at = (x, y) => clamp(y / C | 0, 0, GH - 1) * GW + clamp(x / C | 0, 0, GW - 1), RCs = new Uint8Array(N);
let M, Z0, SRC, OUT, RC, DC, GC, HC, DAMS, GATES, HILL; const P0 = petro();
function use(m) { M = m || P0; ({ Z0, SRC, OUT, RC, DC, GC, DAMS, GATES, HILL } = M); HC = M.HOUSES.map(([x, y]) => at(x, y + 20)); RCs.fill(0); for (const k of RC) RCs[k] = 1; return M; } use();
// судың бір қадамы (ойын да, ИИ-дің болжамы да осыны қолданады)
function flow(d, z, inn, out, st) { for (const k of SRC) d[k] += inn / SRC.length; const D = st.D; D.fill(0);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i, a = z[k] + d[k];
    if (i < GW - 1) { const m = k + 1, f = a - z[m] - d[m]; if (f > 0 ? d[k] > .004 : d[m] > .004) { const q = f > 0 ? Math.min(f * .235, d[k] * .24) : Math.max(f * .235, -d[m] * .24); D[k] -= q; D[m] += q; } }
    if (j < GH - 1) { const m = k + GW, f = a - z[m] - d[m]; if (f > 0 ? d[k] > .004 : d[m] > .004) { const q = f > 0 ? Math.min(f * .235, d[k] * .24) : Math.max(f * .235, -d[m] * .24); D[k] -= q; D[m] += q; } } }
  for (let k = 0; k < N; k++) d[k] += D[k]; for (const k of OUT) d[k] = Math.max(0, d[k] - Math.min(d[k] * .5, out)); }
const surge = (P, t) => { let s = 0; for (const u of P) if (t > u.t && t < u.t + u.T) s += u.v / u.T * 1.57 * Math.sin((t - u.t) / u.T * Math.PI); return s; };
class Flood extends Sim {
  constructor(seed = 1) { super(null, seed); this.K = 'esil'; this.GATES = GATES; this.setW(M.WAVES); this.DAMS = DAMS; this.PILES = M.PILES; this.HILL = HILL; [this.h.x, this.h.y] = M.home; this.h.n = 6;
    this.houses = M.HOUSES.map(([x, y, c], i) => ({ x, y, c, k: HC[i], wet: 0, ppl: 1 + i % 2, who: i % 2 ? 'bala' : 'apa', call: 0, base: 0 })); for (const [x, y] of M.LOW) this.houses.push({ x, y, c: 2, k: at(x, y + 20), wet: 0, ppl: 2, who: 'apa', call: 0, low: 1 }); this.fol = []; this.saved = 0; this.need0 = 0; this.stored = 0; this.sur = []; this.acc = 0; this.jamN = 0; }
  PADS() { return M.PADS; }
  ground() { this.z = Z0.slice(); this.d = new Float32Array(N); this.st = { D: new Float32Array(N) }; for (const k of GC) this.z[k] = 2; this.d.set(M.d0); this.g.set(M.g0); if (M.LATE) for (const p of this.pads) if (p.t === 'boget' && p.w > 1) for (const k of DC[DAMS.findIndex(d => d.id === p.id)]) this.z[k] = 1.9 + p.top;
    for (let i = 0; i < 300; i++) flow(this.d, this.z, M.inn / 3, M.out, this.st); this.res0 = this.resv(); }
  // бөгеттің ескі жері шабуыл сайын әлсірейді
  setPads() { const L = this.pads.filter(p => p.t === 'boget' && !p.on && p.w > 1); super.setPads(); if (M.LATE) for (const p of L) if (p.on && !p.lvl) this.dam(p); }
  resv() { let s = 0; for (const k of RC) s += this.d[k]; return s; }
  dep(x, y) { const u = clamp(x / C - .5, 0, GW - 1.01), v = clamp(y / C - .5, 0, GH - 1.01), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GW + i, d = this.d; return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + GW] * (1 - a) + d[k + GW + 1] * a) * b; }
  fld() { return 9; } riv() { return 999; } wet(x, y) { return this.dep(x, y) > .10; }
  need(p) { return p.t === 'jaiylma' ? 0 : super.need(p); }
  open(p) { return p.on && (p.t === 'jaiylma' ? !p.lvl : p.t === 'boget' ? !p.lvl || p.hp < p.mx * .7 || p.lvl < Math.min(3, this.wave + 1) : p.lvl < (this.wave >= 2 ? 3 : this.wave >= 1 ? 2 : 1)); }
  build(p) { if (p.t === 'boget') { p.got = 0; const fix = p.lvl && p.hp < p.mx * .7; if (!fix) p.lvl++; p.mx = 90 + 70 * p.lvl; p.hp = p.mx; this.dam(p); this.e('build', { p, fix }); return; }
    if (p.t === 'jaiylma') { p.lvl = 1; this.h.n = Math.min(99, this.h.n + 25); for (const [x, y] of M.FARM) this.houses.push({ x, y, c: 2, k: at(x, y + 20), wet: 0, ppl: 2, who: 'apa', call: 0, base: 0, low: 1 }); this.e('build', { p }); return; }
    const n = this.al.length; super.build(p); if (p.t === 'murap') { for (const k of GC) this.z[k] = Z0[k] - .12 * (p.lvl - 1); if (this.al.length > n) { const a = this.al[n]; [a.x, a.y] = M.keep; } } if (p.t === 'shopan') this.sheep.length = 0; }
  dam(p) { const i = DAMS.findIndex(d => d.id === p.id); for (const k of DC[i]) this.z[k] = p.lvl && p.hp > 0 ? 1.75 + .25 * p.lvl + p.top : Z0[k]; }
  ram(p, dmg) { p.hp -= dmg; p.sh = .25; this.e('ram', { p }); if (p.hp <= 0) { p.lvl = 0; p.got = 0; p.hp = 0; this.dam(p); this.e('broke', { p }); } }
  edge(e) { const p = e.tgt; return [p.x - p.nx * 34 - p.ny * e.oy, p.y - p.ny * 34 + p.nx * e.oy]; }
  shore(e) { const L = this.pads.filter(p => p.t === 'boget' && p.lvl); if (e.tgt && e.tgt.lvl) return this.edge(e); e.oy = (this.R() - .5) * 90; let b = 1e9; e.tgt = null; for (const p of L) { const q = hyp(p.x - e.x, p.y - e.y) + (p.id === e.want ? -900 : 0); if (q < b) { b = q; e.tgt = p; } } if (e.tgt) return this.edge(e); const h = this.houses.reduce((a, q) => hyp(q.x - e.x, q.y - e.y) < hyp(a.x - e.x, a.y - e.y) ? q : a); return [h.x, h.y + 40]; }
  start() { super.start(); this.sur = this.surP || [{ t: 2, T: 22, v: this.WAVES[this.wave].w }]; if (this.wave === 2) this.q.push({ t: 9, type: 'jam', g: 0 }); if (this.WAVES[this.wave].boss) { for (const q of this.q) if (q.type === 'shol') q.type = 'dau'; } this.q.sort((a, b) => a.t - b.t); }
  spawn(type, x, y) { if (type === 'jam') { [x, y] = M.jam; } else if (x < 900 && this.spw !== 1) { const p = x > 0 ? y : 0; void p; }
    const e = super.spawn(type, x, y); e.want = this.lastG; return e; }
  rage(e, dt) { return 0; }
  foes(dt) { this.jam = 0;
    for (const e of this.en) { if (e.dead) continue; const d = E[e.type]; e.hit = Math.max(0, e.hit - dt); e.cd -= dt; e.slow -= dt; if (e.born > 0) { e.born -= dt; continue; } e.st = 'go'; e.mv = 0; if (e.type === 'jam') { this.jam = 1; continue; }
      const h = this.hn(e), boss = e.type === 'dau', hd = hyp(h.x - e.x, h.y - e.y), wd = this.dep(e.x, e.y);
      if (boss) { if (!e.ph && e.hp < e.max * .6) { e.ph = 2; e.cast = 1.4; this.spawn('jam', 0, 0); this.e('phase', { e, n: 2 }); } if ((e.sum -= dt) <= 0) { e.sum = 9; e.cast = 1.1; for (let i = 0; i < 3; i++) { const a = i * 2.1 + this.R(); this.spawn('muz', e.x + Math.cos(a) * 90, e.y + Math.sin(a) * 90); } this.e('summon', { e }); } if (e.cast > 0) { e.cast -= dt; e.st = 'cast'; continue; } }
      e.dry = wd < .05 ? (e.dry || 0) + dt : 0; if (e.dry > 2.5 && !boss) { this.dot(e, d.hp * .055 * dt); if (e.dead) continue; }
      if (h.out <= 0 && hd < e.r + 34) { e.face = Math.atan2(h.y - e.y, h.x - e.x); e.st = 'atk'; if (e.cd <= 0) { e.cd = 1.05; e.act = .45; if (h.inv <= 0) { h.hp -= d.dmg * root.PE.DF().dmg; h.inv = .35; h.hurt = .3; this.e('ouch', { h, x: h.x, y: h.y, d: d.dmg }); if (h.hp <= 0) this.faint(h); } } continue; }
      let [tx, ty] = this.shore(e); if (e.tgt && hyp(tx - e.x, ty - e.y) < e.r + 26) { e.st = 'atk'; e.face = Math.atan2(e.tgt.ny, e.tgt.nx); if (e.cd <= 0) { e.cd = 1.15; e.act = .45; this.ram(e.tgt, d.ram * root.PE.DF().dmg); } continue; }
      if (h.out <= 0 && hd < (boss ? 220 : 130)) { tx = h.x; ty = h.y; }
      const q = hyp(tx - e.x, ty - e.y) || 1, v = d.v * root.PE.DF().v * (e.slow > 0 ? .5 : 1) * (wd > .1 ? 1.35 : .85); let vx = (tx - e.x) / q, vy = (ty - e.y) / q; for (const o of this.en) if (o !== e && !o.dead) { const a = e.x - o.x, b = e.y - o.y, m = hyp(a, b); if (m < e.r + o.r && m > .1) { vx += a / m * .7; vy += b / m * .7; } }
      const m = hyp(vx, vy) || 1; e.x += vx / m * v * dt; e.y += vy / m * v * dt; e.face = Math.atan2(vy, vx); e.mv = v; }
    this.en = this.en.filter(e => !e.dead); }
  hero(dt, mx, my) { const h = this.h, c = h.cap, was = h.out; super.hero(dt, mx, my); if (was > 0 && h.out <= 0) { [h.x, h.y] = M.back; } if (h.out > 0) { for (const f of this.fol) if (this.hs[f.o || 0] === h) f.lost = 1; return; }
    this.used = 0; h.pile = 0; for (const [x, y] of M.PILES) if (hyp(h.x - x, h.y - y) < 85) { h.pile = 1; h.ft2 = (h.ft2 || 0) + dt; if (h.n < c && h.ft2 > .12) { h.ft2 = 0; h.n++; h.fill = 1; this.e('bag', { x: h.x, y: h.y }); } } h.hp = Math.min(h.max, h.hp + 2.5 * dt); }
  water(dt) { this.gr = .5; this.in = this.evap = 0; this.acc += dt; while (this.acc > DT) { this.acc -= DT; const t = this.pt, f = this.phase === 'fight'; this.inn = ((f ? surge(this.sur, t) * DT : 0) + M.inn) / SUB; for (let i = 0; i < SUB; i++) flow(this.d, this.z, this.inn, this.jam ? M.out * .14 : M.out, this.st);
      if (!f) for (let k = 0; k < N; k++) if (M.DRY[k] && this.d[k] < .9 && !RCs[k]) this.d[k] = Math.max(0, this.d[k] - .0035);
      for (const p of this.pads) if (p.t === 'shygyr' && p.lvl) { const R = 5 + p.lvl, ci = p.x / C | 0, cj = p.y / C | 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R) { const k = clamp(cj + j, 0, GH - 1) * GW + clamp(ci + i, 0, GW - 1); this.d[k] = Math.max(0, this.d[k] - .0022 * (1 + p.lvl)); } } }
    this.stored = clamp((this.resv() - this.res0) / (M.cap || 40), 0, 1); }
  extra(dt) { let bad = 0;
    for (const q of this.houses) { const d = this.d[q.k]; q.dep = d; if (d > .09) { q.wet += dt; bad++; if (q.wet > 1.2 && q.ppl && !q.call) { q.call = 1; this.e('help', { q }); } this.V -= (q.ppl ? .0085 : .0035) * (q.low ? q.ppl ? .45 : 0 : 1) * dt; q.hurt = Math.min(1, (q.hurt || 0) + dt * .03); } else { q.wet = Math.max(0, q.wet - dt * .5); if (!q.wet) q.call = 0; }
      const o = q.call && q.ppl && this.fol.length < 4 ? this.hs.findIndex(h => h.out <= 0 && hyp(h.x - q.x, h.y - q.y - 20) < 95) : -1; if (o >= 0) { this.fol.push({ o, who: q.who, x: q.x, y: q.y + 30, face: 1.57, mv: 0, q }); q.ppl--; q.who = q.who === 'apa' ? 'bala' : 'apa'; this.e('take', { q }); } }
    this.bad = bad; const TL = this.hs.map(h => ({ x: h.x, y: h.y })); for (const f of this.fol) { const h = this.hs[f.o || 0] || this.h, lead = f.al || TL[f.o || 0] || h, d = hyp(lead.x - f.x, lead.y - f.y), v = d > 46 ? Math.min(330, d * 3.2) : 0; f.x += (lead.x - f.x) / (d || 1) * v * dt; f.y += (lead.y - f.y) / (d || 1) * v * dt; if (v) f.face = Math.atan2(lead.y - f.y, lead.x - f.x); f.mv = v; if (!f.al) TL[f.o || 0] = { x: f.x, y: f.y };
      if (hyp(f.x - HILL.x, (f.y - HILL.y) * 1.2) < 150) { f.home = 1; this.saved++; this.V = Math.min(1, this.V + .025); this.asar = Math.min(100, this.asar + 14); h.n = Math.min(99, h.n + 3); this.e('home', { f }); } else if (f.lost) { f.q.ppl++; } }
    this.fol = this.fol.filter(f => !f.home && !f.lost);
    const s = this.al.find(a => a.t === 'shopan'); if (s) { const mine = this.fol.find(f => f.al === s), v = 150 + 25 * s.p.lvl; if (mine) { s.tx = HILL.x - 60; s.ty = HILL.y; } else { const q = this.houses.filter(q => q.call && q.ppl).sort((a, b) => hyp(a.x - s.x, a.y - s.y) - hyp(b.x - s.x, b.y - s.y))[0]; if (q) { s.tx = q.x; s.ty = q.y + 40; if (hyp(s.x - q.x, s.y - q.y - 40) < 40) { this.fol.push({ who: q.who, x: q.x, y: q.y + 30, face: 1.57, mv: 0, q, al: s }); q.ppl--; } } else { [s.tx, s.ty] = M.post; } } const d = hyp(s.tx - s.x, s.ty - s.y); if (d > 12) { s.x += (s.tx - s.x) / d * v * dt; s.y += (s.ty - s.y) / d * v * dt; s.face = Math.atan2(s.ty - s.y, s.tx - s.x); s.mv = v; s.w = 1; } }
    this.V = clamp(this.V, 0, 1); if (this.V <= LOSE && !this.over) { this.over = -1; this.e('lose', {}); } }
  step(dt, x, y) { const w = this.wave, n = this.en.length; if (this.phase === 'fight' && !this.q.length && this.sur.some(u => this.pt < u.t + u.T + 5)) { this.hold = 1; if (!this.en.length) this.q.push({ t: this.pt + .5, type: 'none' }); } super.step(dt, x, y); void w; void n; }
}
const sp = Flood.prototype.spawn; Flood.prototype.spawn = function (type, x, y) { if (type === 'none') return null; return sp.call(this, type, x, y); };
// ---------- Сеңнің ақылы: тасқынның уақытын, көлемін және қай бөгетті соғатынын су есебін жүргізіп салыстырады
function* dream(s, rounds = 14) { const w = s.WAVES[s.wave], R = root.PE.rng((s.t * 1000 | 0) + s.wave * 31 + 9), dams = s.pads.filter(p => p.t === 'boget'), mod = 1, tr = root.Mind && Mind.tr(5);
  const mk = () => { const n = 1 + (s.wave > 0 ? R() * 2 | 0 : 0), S = []; let v = w.w; for (let i = 0; i < n; i++) { const q = i === n - 1 ? v : v * (.35 + .3 * R()); S.push({ t: 1 + (i ? 14 + R() * 10 : R() * 3), T: 13 + R() * 11, v: q }); v -= q; } const U = []; let b = w.b; const m = Math.min(3, 1 + s.wave); for (let i = 0; i < m; i++) { const q = i === m - 1 ? b : Math.round(b * R()), type = s.wave && R() < .4 ? 'sen' : 'muz', c = E[type].cost; if (q / c >= 1) U.push({ g: s.wave ? R() * 5 | 0 : 1 + (R() * 3 | 0), type, n: q / c | 0, t: Math.round(R() * 14) }); b -= (q / c | 0) * c; } return { S, U }; };
  const guard = GATES.map((g, i) => { let d = 9; for (const p of s.pads) if (p.lvl && p.t !== 'boget' && p.t !== 'murap' && hyp(p.x - DAMS[i].x, p.y - DAMS[i].y) < 380) d += p.t === 'shygyr' ? 13 : 20; return d; });
  const run = P => { const d = s.d.slice(), z = s.z.slice(), st = { D: new Float32Array(N) }, L = dams.map(p => ({ p, i: DAMS.findIndex(q => q.id === p.id), hp: p.lvl ? p.hp : 0 })); let bad = 0; const ev = [];
    for (const u of P.U) { const o = L.find(q => q.i === u.g) || L[0], q = E[u.type], need = q.hp * (1 + s.wave * .11) * u.n / guard[u.g], live = Math.max(0, need * .55 - 4); const dmg = q.ram / 1.15 * u.n * .5 * live; o.hp -= dmg; if (o.p.lvl && o.hp <= 0 && !o.b) { o.b = 1; ev.push([u.t + 5 + live * .6, o.i]); } }
    const step = DT; for (let t = 0; t < 46; t += step) { for (const e of ev) if (e[0] <= t && !e[2]) { e[2] = 1; for (const k of DC[e[1]]) z[k] = Z0[k]; } for (let i = 0; i < SUB; i++) flow(d, z, (surge(P.S, t) * DT + M.inn) / SUB, M.out, st); for (const q of s.houses) if (d[q.k] > .11) bad += (q.ppl ? 1 : .4) * step; } return bad; };
  let pop = [], tried = 0; for (let i = 0; i < 8; i++) { const p = mk(); pop.push({ p, s: run(p) }); if (tr) tr.see(p.U, pop.at(-1).s); tried++; yield tried; } if (tr) tr.gen(pop); const first = pop.reduce((a, b) => a + b.s, 0) / pop.length;
  for (let r = 0; r < rounds; r++) { pop.sort((a, b) => b.s - a.s); pop.length = Math.min(pop.length, 5); for (let k = 0; k < 2; k++) { const a = pop[R() * pop.length | 0].p, n = mk(), p = R() < .5 ? { S: a.S, U: n.U } : R() < .5 ? { S: n.S, U: a.U } : { S: a.S, U: a.U.map(u => R() < .5 ? { ...u, g: s.wave ? R() * 5 | 0 : u.g } : u) }; pop.push({ p, s: run(p) }); if (tr) tr.see(p.U, pop.at(-1).s); tried++; yield tried; } if (tr) tr.gen(pop); }
  pop.sort((a, b) => b.s - a.s); return { tr, plan: pop[0].p, tried, best: pop[0].s, avg: first }; }
Flood.prototype.plan = function (P) { this.next = P.U; this.surP = P.S; };
function think(s, rounds) { const g = dream(s, rounds); let r; while (!(r = g.next()).done); return r.value; }
root.Tas = { Flood, dream, think, LOSE, flow, use, at, get M() { return M; }, get height() { return M.height; }, get DAMS() { return DAMS; }, get PILES() { return M.PILES; }, get HILL() { return HILL; }, get Z0() { return Z0; } };
})(typeof window === 'undefined' ? globalThis : window);
