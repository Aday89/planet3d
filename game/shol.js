// Шөлдің ақылы: сен қорғанысты қалай салғаныңды, қай жерде жиі тұрғаныңды көріп, мыңдаған шабуыл жоспарын сынап, ең ауырын таңдайды.
(function (root) {
const { E, GATES, WAVES, C, GW, rng, clamp } = root.PE, hyp = Math.hypot;
function paths(s) { // әр қақпадан көлге дейінгі жол және ондағы қорғаныс күші
  const tm = 1 + .35 * s.up.team; let heat = 0; for (const v of s.heat) heat += v;
  return GATES.map((g, gi) => { const e = { x: g.x, y: g.y, id: .3 }, [tx, ty] = s.shore(e), D = hyp(tx - g.x, ty - g.y), n = Math.max(3, D / 40 | 0), P = [];
    for (let i = 0; i <= n; i++) { const x = g.x + (tx - g.x) * i / n, y = g.y + (ty - g.y) * i / n; let dps = 0, slow = 1, aoe = 0, hot = 0;
      for (const p of s.pads) if (p.lvl) { const d = hyp(p.x - x, p.y - y), l = p.lvl; if (p.t === 'qyz' && d < 350 + 35 * l) dps += (13 + 7 * l) * tm / (.95 - .1 * l); if (p.t === 'shygyr' && d < 300 + 30 * l) aoe += (13 + 9 * l) * tm / 1.5; if (p.t === 'saks' && d < 125 + 22 * l) { slow = .5; aoe += (4 + 4 * l) * tm; } if (p.t === 'murap' && d < 300) dps += 20 * (1 + .5 * (l - 1)) * tm * .8; if (p.t === 'shopan' && d < 340) dps += 10 * tm; }
      if (heat > 3) for (let j = -7; j <= 7; j += 2) for (let k = -7; k <= 7; k += 2) hot += (s.heat[((y / C | 0) + j) * GW + (x / C | 0) + k] || 0) / heat * 4;
      P.push({ dps, aoe, slow, hot: Math.min(1, hot), v: .72 + .45 * (1 - s.green(x, y)) }); }
    return { P, step: D / n, D }; }); }
function score(plan, T, s) { const k = 1 + s.wave * .11, hero = 11 * (1 + s.up.qos) / (.42 * .78 ** s.up.shoot) + 8; let S = 0, load = 0; const arr = [];
  for (const u of plan) { if (!u.n) continue; const d = E[u.type], t = T[u.g]; let hp = d.hp * k * u.n, time = u.t;
    for (const p of t.P) { const dt = t.step / (d.v * p.v * p.slow); time += dt; hp -= (p.dps + p.aoe * Math.min(3, Math.max(1, hp / (d.hp * k) * .6)) + hero * p.hot * .7) * dt; if (hp <= 0) break; }
    if (hp > 0) arr.push({ g: u.g, n: hp / (d.hp * k), time, d }); else S += .02 * u.n * d.cost; }
  arr.sort((a, b) => a.time - b.time); let busy = 0, pos = null; // Тамшы топтарды кезекпен қуады
  for (const a of arr) { const G = GATES[a.g], tr = pos ? hyp(G.x - pos.x, G.y - pos.y) * .55 / 270 : 1.5, st = Math.max(a.time, busy) + tr, clr = a.n * a.d.hp * k / hero; S += a.n * a.d.drink * 1000 * (st - a.time + clr * .5); busy = st + clr; pos = G; }
  return S; }
function think(s, ms = 25, random) { const M = root.Mind && s.wave && Mind.net(s), G = M && Mind.geo(s), tr = root.Mind && Mind.tr(GATES.length), sc = p => { const v = M ? Mind.val(s, G, p) : score(p, T, s); if (tr) tr.see(p, v); return v; }; const w = s.WAVES[s.wave], R = rng((s.t * 1000 | 0) + s.wave * 77 + 5), T = paths(s), B = w.b, types = s.wave ? ['qum', 'jel', ...(s.wave > 1 ? ['tuz'] : [])] : ['qum'];
  const mk = () => { let b = B; const P = [], n = Math.min(4, 1 + s.wave); for (let i = 0; i < n; i++) { const type = types[R() * types.length | 0], c = E[type].cost, q = i === n - 1 ? b : Math.round(b * R()); P.push({ g: s.wave ? R() * GATES.length | 0 : 0, type, n: q / c | 0, t: Math.round(R() * 16) }); b -= (q / c | 0) * c; } P[0].t = 0; return fix(P); };
  const fix = P => { let c = P.reduce((a, u) => a + u.n * E[u.type].cost, 0); while (c > B) { const u = P.filter(u => u.n)[0]; u.n--; c -= E[u.type].cost; } while (c < B) { const u = P[R() * P.length | 0]; if (u.type === 'tuz' && B - c < 4) u.type = 'qum'; u.n++; c += E[u.type].cost; if (c > B) { u.n--; c -= E[u.type].cost; u.type = 'qum'; } } const big = P.filter(u => u.type === 'tuz'); let z = big.reduce((a, u) => a + u.n, 0); while (z > s.wave + 1) { const u = big.find(u => u.n); u.n--; z--; P.push({ g: u.g, type: 'qum', n: 4, t: u.t }); } return P; };
  if (random) return { plan: mk().filter(u => u.n), tried: 1 };
  let pop = Array.from({ length: 60 }, () => { const p = mk(); return { p, s: sc(p) }; }), tried = 60, first = pop.reduce((a, b) => a + b.s, 0) / 60;
  for (let g = 0; g < 24; g++) { pop.sort((a, b) => b.s - a.s); pop.length = 18; while (pop.length < 60) { const a = pop[R() * 18 | 0].p, p = a.map(u => ({ ...u })), u = p[R() * p.length | 0], q = R(); if (q < .35) u.g = s.wave ? R() * GATES.length | 0 : 0; else if (q < .55) u.type = types[R() * types.length | 0]; else if (q < .75) u.t = Math.round(R() * 16); else { const v = p[R() * p.length | 0], n = Math.min(u.n, 1 + R() * 4 | 0); u.n -= n; v.n += n; } fix(p); pop.push({ p, s: sc(p) }); tried++; } if (tr) tr.gen(pop); }
  pop.sort((a, b) => b.s - a.s); const plan = pop[0].p.filter(u => u.n), t0 = Math.min(...plan.map(u => u.t)); for (const u of plan) u.t -= t0; if (M) Mind.val(s, G, plan); return { tr, plan, tried, best: pop[0].s, avg: first }; }
root.Shol = { think, paths, score };
})(typeof window === 'undefined' ? globalThis : window);
