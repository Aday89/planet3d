// Құрғақшылық деңгейі: егін егу, суару, аптап ыстық пен шаңды дауыл. Картасы сол ауылдың спутник суретінен алынады.
(function (root) {
const { Sim, W, H, E, clamp, hyp, rng } = root.PE, Flood = root.Tas.Flood, LOSE = .3, GROW = 44, GOAL = 10;
// 1-шабуыл: көктем, 2: аптап ыстық, 3: шаңды дауыл, 4: екеуі бірге және Шөлдің өзі
// Төрт мәселе бір жүйемен жүреді, бірақ әрқайсысының өз ережесі бар: dry егін, dust құм басқан бақша, jut қорадағы мал, fire көршіге секіретін от
const TH = { dry: { C: 0, F: ['qum', 'jel', 'tuz'], B: 'shol' }, dust: { C: [{ dust: 1 }, { dust: 1 }, { heat: 1, dust: 1 }, { dust: 1 }], F: ['qum', 'jel', 'tuz'], B: 'shol' }, jut: { C: 0, F: ['jel', 'muz', 'sen'], B: 'dau' }, fire: { C: 0, F: ['jel', 'qum', 'tuz'], B: 'kun' } }, hz = () => root.Tas.M.hz || 'dry', th = () => TH[hz()];
const CLIM = [{}, { heat: 1 }, { dust: 1 }, { heat: 1, dust: 1 }];
class Dry extends Flood {
  constructor(seed) { super(seed); this.h.n = 8; this.grain = 0; this.gust = 0; this.gt = 6; this.cl = {}; this.wells = this.PILES.map(() => 30); this.houses.forEach(q => { q.ppl = 0; }); }
  ground() { super.ground(); }
  setPads() { Sim.prototype.setPads.call(this); }
  F() { return this.pads.filter(p => p.t === 'egin' && p.lvl); }
  need(p) { return p.t === 'egin' ? p.lvl ? this.dripOn() ? 2 : 4 : 3 : Sim.prototype.need.call(this, p); }
  dripOn() { return this.pads.some(p => p.t === 'tamshy' && p.lvl); }
  open(p) { return p.on && (p.t === 'egin' ? !p.lvl || p.m < .7 && p.gr < 1 : p.t === 'tamshy' ? !p.lvl : p.lvl < (this.wave >= 2 ? 3 : this.wave >= 1 ? 2 : 1)); }
  build(p) { if (p.t === 'egin') { p.got = 0; if (!p.lvl) { p.lvl = 1; p.gr = 0; p.m = 1; this.e('sow', { p }); } else { p.m = 1; this.e('wet', { p }); } return; } Sim.prototype.build.call(this, p); if (p.t === 'murap') { const a = this.al.at(-1); if (a && a.t === 'murap') a.x += 0; } }
  safe(p) { return this.pads.some(q => q.t === 'saks' && q.lvl && hyp(q.x - p.x, q.y - p.y) < 340); }
  start() { Sim.prototype.start.call(this); this.sur = []; this.cl = (th().C || CLIM)[this.wave] || {}; for (const q of this.q) if (q.type === 'shol') q.type = th().B; this.gt = 5; if (this.cl.heat || this.cl.dust) this.e('clim', { c: this.cl }); }
  spawn(type, x, y) { const e = Sim.prototype.spawn.call(this, type, x, y); if (e.type === th().B) e.hp = e.max = 1050 * root.PE.DF().hp; return e; }
  shore(e) { const L = this.F().filter(p => p.gr < 1 || 1); if (e.tgt && e.tgt.lvl) return [e.tgt.x + e.ox, e.tgt.y + e.oy]; e.ox = (this.R() - .5) * 150; e.oy = (this.R() - .5) * 70; let b = 1e9; e.tgt = null; for (const p of L) { const q = hyp(p.x - e.x, p.y - e.y) * (.8 + .4 * this.R()); if (q < b) { b = q; e.tgt = p; } } if (e.tgt) return [e.tgt.x + e.ox, e.tgt.y + e.oy]; const h = this.pads.find(p => p.t === 'egin' && p.on); return [h.x + e.ox, h.y + e.oy]; }
  foes(dt) { const D = root.PE.DF();
    for (const e of this.en) { if (e.dead) continue; const d = E[e.type]; e.hit = Math.max(0, e.hit - dt); e.cd -= dt; e.slow -= dt; if (e.born > 0) { e.born -= dt; continue; } e.st = 'go'; e.mv = 0; const h = this.hn(e), boss = E[e.type].boss, hd = hyp(h.x - e.x, h.y - e.y);
      if (boss) { if (!e.ph && e.hp < e.max * .5) { e.ph = 2; e.cast = 1.4; this.e('phase', { e, n: 2 }); } if (root.PE.LV.easy && this.pt > 40 && e.hp > 60) e.hp -= 9 * dt; if ((e.sum -= dt) <= 0 && this.en.length > 5) e.sum = 4; if (e.sum <= 0) { e.sum = 11; e.cast = 1.1; for (let i = 0; i < 2; i++) this.spawn(th().F[i], e.x + (i ? 90 : -90), e.y + 30); this.e('summon', { e }); } if (e.cast > 0) { e.cast -= dt; e.st = 'cast'; continue; } }
      if (h.out <= 0 && hd < e.r + 34) { e.face = Math.atan2(h.y - e.y, h.x - e.x); e.st = 'atk'; if (e.cd <= 0) { e.cd = 1.15; e.act = .45; if (h.inv <= 0) { const q = d.dmg * D.dmg; h.hp -= q; h.inv = .4; h.hurt = .3; this.e('ouch', { h, x: h.x, y: h.y, d: q }); if (h.hp <= 0) this.faint(h); } } continue; }
      let [tx, ty] = this.shore(e); const dt2 = hyp(tx - e.x, ty - e.y);
      if (dt2 < 26) { e.st = 'drink'; e.fat = Math.min(4, e.fat + dt * .6); const k = boss ? 2 : d.cost > 1 ? 2 : 1; if (e.tgt) { e.tgt.m = Math.max(0, e.tgt.m - .035 * k * dt); e.tgt.bite = .4; } this.V -= .0017 * k * D.dmg * dt; if (this.R() < dt * 1.2) this.e('sip', { e }); continue; }
      if (h.out <= 0 && hd < (boss ? 200 : 120)) { tx = h.x; ty = h.y; }
      const q = hyp(tx - e.x, ty - e.y) || 1, v = d.v * D.v * (e.slow > 0 ? .5 : 1); let vx = (tx - e.x) / q, vy = (ty - e.y) / q; for (const o of this.en) if (o !== e && !o.dead) { const a = e.x - o.x, b = e.y - o.y, m = hyp(a, b); if (m < e.r + o.r && m > .1) { vx += a / m * .7; vy += b / m * .7; } }
      const m = hyp(vx, vy) || 1; e.x += vx / m * v * dt; e.y += vy / m * v * dt; e.face = Math.atan2(vy, vx); e.mv = v; this.paint(e.x, e.y, 60, -.12 * dt); }
    this.en = this.en.filter(e => !e.dead); }
  hero(dt, mx, my) { const h = this.h, was = h.out; if (this.gust > 0 && this.pads.every(p => !(p.t === 'saks' && p.lvl && hyp(p.x - h.x, p.y - h.y) < 230))) mx -= .28; Sim.prototype.hero.call(this, dt, mx, my); if (was > 0 && h.out <= 0) { const b = root.Tas.M.back; [h.x, h.y] = b; } if (h.out > 0) return;
    h.pile = 0; this.PILES.forEach(([x, y], i) => { this.wells[i] = Math.min(30, this.wells[i] + .9 * dt); if (hyp(h.x - x, h.y - y) < 95) { h.pile = 1; h.ft2 = (h.ft2 || 0) + dt; if (h.n < h.cap && this.wells[i] >= 1 && h.ft2 > .1) { h.ft2 = 0; h.n++; h.fill = 1; this.wells[i]--; this.e('bag', { x: h.x, y: h.y }); } } }); h.hp = Math.min(h.max, h.hp + 3 * dt); }
  // Толқын: құмды үрлеп, отты сөндіреді
  jump() { const r = Sim.prototype.jump.call(this); if (r && hz() !== 'jut') for (const p of this.F()) if (hyp(p.x - this.h.x, p.y - this.h.y) < 230) { p.m = Math.min(1, p.m + (hz() === 'dry' ? .12 : .3)); this.e('wet', { p }); } return r; }
  water(dt) { this.gr = .5; this.in = this.evap = 0; const f = this.phase === 'fight', c = f ? this.cl : {}, D = root.PE.DF();
    if (c.dust) { if (this.gust > 0) this.gust -= dt; else if ((this.gt -= dt) <= 0) { this.gust = 4.5; this.gt = 9; this.e('gust', {}); } } else this.gust = 0;
    for (const p of this.pads) if (p.t === 'egin' && p.on) { p.bite = Math.max(0, (p.bite || 0) - dt); if (!p.lvl) { if (f) this.V -= .0016 * D.dmg * dt; continue; }
      const sf = this.safe(p); p.open = this.gust > 0 && !sf; p.m = Math.max(0, p.m - dt / (f ? 62 : 95) * (this.dripOn() ? .6 : 1) * (c.heat ? 1.6 : 1) * (root.PE.LV.easy ? .35 + .5 * root.PE.LV.soft : 1) * (p.open ? 3 : 1)); if (p.m > .12) { p.gr = Math.min(1, p.gr + dt / GROW); this.V = Math.min(1, this.V + .0011 * dt); this.paint(p.x, p.y, 190, .05 * dt); } else if (p.gr < 1) { this.V -= (hz() === 'fire' || hz() === 'dust' ? .0018 : .0026) * D.dmg * dt; this.paint(p.x, p.y, 190, -.05 * dt); if (!p.cry) { p.cry = 1; this.e('dry', { p }); } } if (p.m > .3) p.cry = 0; p.burn = hz() === 'fire' && p.m < .12 && p.gr < 1; if (p.burn) for (const o of this.pads) if (o.t === 'egin' && o.lvl && o !== p && !this.safe(o) && hyp(o.x - p.x, o.y - p.y) < 560) o.m = Math.max(0, o.m - .005 * dt);
      if (p.gr >= 1 && this.hs.some(h => h.out <= 0 && hyp(h.x - p.x, h.y - p.y) < 115)) { p.gr = 0; this.grain++; p.m = Math.max(p.m, .5); this.V = Math.min(1, this.V + .04); this.asar = Math.min(100, this.asar + 8); this.e('reap', { p }); } }
    this.stored = Math.min(1, this.grain / GOAL); }
  extra(dt) { this.bad = 0; const a = this.al.find(q => q.t === 'murap'), L = this.F(); if (a && L.length) { const p = L.filter(p => p.gr < 1).sort((x, y) => x.m - y.m)[0]; if (p && !this.near(a.p.x, a.p.y, 300)) { const l = a.p.lvl, tx = p.x + 70, ty = p.y + 56, q = hyp(tx - a.x, ty - a.y); a.w = 1; if (q > 20) { a.tx = tx; a.ty = ty; const v = 90 + 25 * l; a.x += (tx - a.x) / q * v * dt; a.y += (ty - a.y) / q * v * dt; } else { a.tx = a.x; a.ty = a.y; a.act = .3; p.m = Math.min(1, p.m + (.05 + .03 * l) * dt * 2); if (this.R() < dt * 4) this.e('drip', { p, a }); } } }
    for (const q of this.pads) if (q.t === 'shygyr' && q.lvl) for (const p of L) if (hyp(p.x - q.x, p.y - q.y) < 330) p.m = Math.min(1, p.m + .012 * q.lvl * dt);
    this.V = clamp(this.V, 0, 1); if (this.V <= LOSE && !this.over) { this.over = -1; this.e('lose', {}); } }
  step(dt, x, y) { Sim.prototype.step.call(this, dt, x, y); }
  plan(P) { this.next = P.U; }
}
// Шөлдің ақылы: қай жақтан, қандай топпен келсе, ең құрғақ егістікке көбірек зиян тиетінін салыстырады
function* dream(s, rounds = 20) { const w = s.WAVES[s.wave], R = rng((s.t * 1000 | 0) + s.wave * 53 + 3), F = s.pads.filter(p => p.t === 'egin' && p.on), G = s.GATES, Y = th().F, types = s.wave ? s.wave > 1 ? Y : Y.slice(0, 2) : [Y[hz() === 'jut' || hz() === 'fire' ? 1 : 0]];
  const T = G.map(g => { let b = null, bd = 1e9; for (const p of F) { const d = hyp(p.x - g.x, p.y - g.y) - (p.lvl ? 260 * (1 - p.m) : 0); if (d < bd) { bd = d; b = p; } } const D = hyp(b.x - g.x, b.y - g.y); let gd = 0; for (let i = 0; i <= 12; i++) { const x = g.x + (b.x - g.x) * i / 12, y = g.y + (b.y - g.y) * i / 12; for (const p of s.pads) if (p.lvl) { const d = hyp(p.x - x, p.y - y); if (p.t === 'qyz' && d < 360) gd += 20; if (p.t === 'shygyr' && d < 320) gd += 14; if (p.t === 'saks' && d < 150) gd += 10; if (p.t === 'murap' && d < 300) gd += 12; } } return { D, gd: gd / 13, v: b.lvl ? 1.4 - b.m * .6 : 1 }; });
  const mk = () => { const U = []; let b = Math.round(w.b); const n = Math.min(3, 1 + s.wave); for (let i = 0; i < n && b > 0; i++) { const type = types[R() * types.length | 0], c = E[type].cost, q = i === n - 1 ? b : Math.round(b * R()), k = Math.max(q / c | 0, i === n - 1 && b < c ? 0 : 0); if (k) U.push({ g: R() * G.length | 0, type, n: k, t: Math.round(R() * 16) }); b -= k * c; } if (b > 0) U.push({ g: U[0] ? U[0].g : 0, type: types[0], n: b, t: 6 }); const m = Math.min(...U.map(u => u.t)); for (const u of U) u.t -= m; return U; };
  const score = U => { let v = 0, pg = null; for (const u of U) { const d = E[u.type], t = T[u.g], hp = d.hp * u.n, live = clamp(1 - t.gd * (t.D / d.v) * .35 / hp, .05, 1); v += u.n * d.cost * live * t.v / (1 + t.D / 2500); if (pg != null && pg !== u.g) v += hyp(G[pg].x - G[u.g].x, G[pg].y - G[u.g].y) / 900; pg = u.g; } return v; };
  let pop = [], n = 0; const add = U => { pop.push({ U, s: score(U) }); n++; }; for (let i = 0; i < 40; i++) add(mk()); yield n; for (let r = 0; r < rounds; r++) { pop.sort((a, b) => b.s - a.s); pop.length = 10; for (let i = 0; i < 30; i++) { const a = pop[R() * 10 | 0].U.map(u => ({ ...u })); if (R() < .6) a[R() * a.length | 0].g = R() * G.length | 0; else if (R() < .5) a[R() * a.length | 0].t = Math.round(R() * 16); else { add(mk()); continue; } add(a); } yield n; }
  pop.sort((a, b) => b.s - a.s); return { plan: { U: pop[0].U }, tried: n, best: pop[0].s, avg: 0 }; }
Object.assign(root.Tas, { Dry, dreamDry: dream, thinkDry(s) { const g = dream(s); let r; while (!(r = g.next()).done); return r.value; }, GOAL });
})(typeof window === 'undefined' ? globalThis : window);
