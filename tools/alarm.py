#!/usr/bin/env python3
"""PLAN ET: «Дабыл» дерегі. Ашық NOAA деректерінен қай ауылда қауіп жоғарылағанын есептейді -> alarm.json
  1) NOAA-20, NOAA-21 спутниктері, VIIRS: соңғы тәуліктегі өрт нүктелері (EFIRE) және қар жамылғысы (JRR-SnowCover)
  2) GFS ауа райы болжамы, 0,25°, алдағы 72 сағат
Кілт те, құпия сөз де керек емес. Шектер ойынға арнап таңдалған: бұл ресми ескерту ЕМЕС.
python3 alarm.py kz.json alarm.json"""
import urllib.request, urllib.error, urllib.parse, re, sys, json, io, os, datetime as dt, numpy as np, eccodes as ec, h5py
from concurrent.futures import ThreadPoolExecutor
SRC, OUT = sys.argv[1], sys.argv[2]; KZ = (46, 40.3, 87.5, 55.6); KIND = ['flood', 'sel', 'fire', 'jut', 'dust', 'dry']
now = dt.datetime.now(dt.timezone.utc)
def get(u, r=None):
    x = None
    for n in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'Range': r} if r else {}), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code == 404: raise
            x = e
        except Exception as e: x = e
    raise x
J = json.load(open(SRC)); P, HH = J['p'], J['h']; LO = np.array([q[5] for q in P]); LA = np.array([q[6] for q in P]); C = np.cos(np.radians(LA))
# ---------- GFS
G = 'https://noaa-gfs-bdp-pds.s3.amazonaws.com/'
def run():
    t = now.replace(minute=0, second=0, microsecond=0); t -= dt.timedelta(hours=t.hour % 6)
    for _ in range(6):
        b = f'{G}gfs.{t:%Y%m%d}/{t:%H}/atmos/gfs.t{t:%H}z.pgrb2.0p25.f'
        try: get(b + '081.idx'); return t, b
        except urllib.error.HTTPError: t -= dt.timedelta(hours=6)
    raise SystemExit('GFS жоқ')
T0, B = run(); S0 = max(0, int((now - T0).total_seconds() // 10800) * 3); ST = list(range(max(3, S0), S0 + 73, 3))
U, IX = np.unique([round((90 - a) * 4) * 1440 + round(o * 4) % 1440 for o, a in zip(LO, LA)], return_inverse=True)
W = {'t': ':TMP:2 m above', 'g': ':GUST:surface', 'p': r':PRATE:surface:\d+ hour fcst', 'd': ':SNOD:surface', 'w': ':WEASD:surface', 'h': ':RH:2 m above', 's': ':SOILW:0-0.1 m'}
def step(f):
    L = get(B + f'{f:03d}.idx').decode().splitlines(); o = {}
    for k, rx in W.items():
        i = next(i for i, l in enumerate(L) if re.search(rx, l)); a = int(L[i].split(':')[1]); b = int(L[i + 1].split(':')[1]) - 1
        m = ec.codes_new_from_message(get(B + f'{f:03d}', f'bytes={a}-{b}')); ec.codes_set(m, 'missingValue', -9999); o[k] = ec.codes_get_values(m)[U][IX]; ec.codes_release(m)
    return o
with ThreadPoolExecutor(12) as X: R = list(X.map(step, ST))
F = {k: np.array([r[k] for r in R]) for k in W}; T = F['t'] - 273.15; g = F['g']; mm = np.maximum(0, F['p']) * 10800; sn = np.maximum(0, F['d']) * 100; we = np.maximum(0, F['w'])
# ---------- спутник: өрт
H24 = now - dt.timedelta(hours=26); sat = {'n20': 'NOAA-20', 'n21': 'NOAA-21'}
def ls(b, pre):
    o, tok = [], None
    while 1:
        u = f'https://noaa-nesdis-{b}-pds.s3.amazonaws.com/?list-type=2&prefix={pre}' + (f'&continuation-token={urllib.parse.quote(tok, safe="")}' if tok else ''); x = get(u).decode(); o += re.findall('<Key>([^<]*)', x); m = re.search('<NextContinuationToken>([^<]*)', x)
        if not m: return o
        tok = m[1]
def tm(k): return dt.datetime.strptime(re.search(r'_s(\d{14})', k)[1], '%Y%m%d%H%M%S').replace(tzinfo=dt.timezone.utc)
days = sorted({(now - dt.timedelta(hours=h)).strftime('%Y/%m/%d/') for h in (0, 26)})
jobs = [(b, k) for b in sat for d in days for k in ls(b, 'VIIRS_EFIRE_VIIRSI_EDR/' + d) if tm(k) > H24 and (5 <= tm(k).hour <= 11 or 17 <= tm(k).hour <= 23)]
def fire(j):
    try: f = h5py.File(io.BytesIO(get(f'https://noaa-nesdis-{j[0]}-pds.s3.amazonaws.com/{j[1]}')))
    except Exception as e: return None
    a, o = f['Sampled_Latitude'][:], f['Sampled_Longitude'][:]; hit = bool(((a > KZ[1]) & (a < KZ[3]) & (o > KZ[0]) & (o < KZ[2])).any()); q = []
    if hit:
        for la, lo, c, p, cat in zip(*(f['FP_' + n][:] for n in ('Latitude', 'Longitude', 'Confidence', 'FireRadiativePower', 'PersistentAnomalyCategory'))):
            if KZ[0] < lo < KZ[2] and KZ[1] < la < KZ[3]: q.append((float(la), float(lo), float(c), float(p), int(cat)))
    return j[0], tm(j[1]), hit, q, float(np.median(f['Sampled_SolarZenith'][:]))
with ThreadPoolExecutor(16) as X: V = [v for v in X.map(fire, jobs) if v]
V = [v for v in V if v[2]]; FP = [(*q, v[1]) for v in V for q in v[3]]; print('сурет', len(jobs), 'Қазақстан үстінде', len(V), 'от нүктесі', len(FP), 'тұрақты көз', sum(q[4] > 0 for q in FP))
# ---------- спутник: қар (күндізгі түсірілім)
snow = np.full(len(P), -1.); snt = {}
def snw(v):
    b, t = v[0], v[1]
    try:
        k = next(k for k in ls(b, f'JPSSRR_SnowCover/{t:%Y/%m/%d}/JRR-SnowCover_v3r2_{"j01" if b == "n20" else "j02"}_s{t:%Y%m%d%H%M}') if abs((tm(k) - t).total_seconds()) < 45); f = h5py.File(io.BytesIO(get(f'https://noaa-nesdis-{b}-pds.s3.amazonaws.com/{k}')))
    except Exception as e: return None
    a, o, m = f['Latitude'][::2, ::2], f['Longitude'][::2, ::2], f['NDSISnowFraction'][::2, ::2].astype(float); ok = (a > KZ[1]) & (a < KZ[3]) & (o > KZ[0]) & (o < KZ[2]) & (m >= 0) & (m <= 100); return t, a[ok], o[ok], m[ok]
with ThreadPoolExecutor(3) as X: SN = [s for s in X.map(snw, [v for v in V if v[4] < 80]) if s]
for t, a, o, m in sorted(SN, key=lambda s: s[0]):  # 0,05° ұяшықтың орташасы, ең соңғы бұлтсыз түсірілім жеңеді
    if len(a) < 50: continue
    key = lambda la, lo: (np.floor(la * 20).astype(int)) * 10000 + np.floor(lo * 20).astype(int); u, ix, n = np.unique(key(a, o), return_inverse=True, return_counts=True); mean = np.bincount(ix, m) / n; pk = key(LA, LO); j = np.clip(np.searchsorted(u, pk), 0, len(u) - 1); ok = (u[j] == pk) & (n[j] > 5); snow[ok] = mean[j][ok]
    for i in np.where(ok)[0]: snt[int(i)] = t
print('қар суреті', len(SN), 'бұлтсыз көрінген жер', int((snow >= 0).sum()), 'қарлы', int((snow > 50).sum()))
# ---------- қауіп: шектен қанша есе асты
Z = {}; day = lambda a: np.array([a[i:i + 8].sum(0) for i in range(len(ST) - 7)]).max(0)
bl = (g >= 15) & (sn >= 5) & (T < 0); hb = bl.sum(0) * 3; gw = np.where(bl, g, 0).max(0); cold = T.min(0); sd = sn.max(0); snowy = (sd >= 5) & ((snow < 0) | (snow >= 40))
Z['jut'] = np.where(snowy, np.maximum(np.where(hb >= 6, gw / 15 * np.minimum(1.25, .85 + hb / 60), 0), np.where(cold <= -30, -cold / 30, 0)), 0)
melt = np.maximum(0, we[0] - we[-1]) * (T.max(0) > 1) + (mm * (T > 0)).sum(0); Z['flood'] = melt / 25
r24 = day(mm * (T > 1)); Z['sel'] = r24 / 30
fk, ff, fd = np.zeros(len(P), int), np.zeros(len(P)), np.full(len(P), 99.); ft = {}
for la, lo, c, p, cat, t in FP:
    if cat > 0 or c < 50: continue  # мұнай алауы, зауыт сияқты тұрақты ыстық көздер есепке кірмейді
    d = np.hypot((LO - lo) * C, LA - la) * 111.2
    for i in np.where(d < 15)[0]:
        fk[i] += 1; ff[i] = max(ff[i], p); ft[int(i)] = max(ft.get(int(i), t), t); fd[i] = min(fd[i], d[i])
bare = (sd < 1) & (snow < 10); hot = (T > 25) & (F['h'] < 25) & (g > 10); Z['fire'] = np.where(bare, np.where(fk > 0, 1 + np.minimum(1, fk / 10) + (15 - np.minimum(15, fd)) / 30, 0) + hot.sum(0) * 3 / 24, 0)
dg = (sn < 1) & (T > 0) & (F['s'] < .15) & (F['s'] >= 0); gd = np.where(dg, g, 0).max(0); Z['dust'] = np.where(bare | (snow < 0) & (sd < 1), gd / 17, 0)
tx = T.max(0); Z['dry'] = np.where((mm.sum(0) < 1) & (tx >= 33), tx / 35, 0)
r1 = lambda v: round(float(v), 1); iso = lambda t: t.strftime('%Y-%m-%dT%H:%MZ'); A = []
for i, h in enumerate(HH):
    k = KIND[h[0]]; z = float(Z[k][i])
    if z < 1: continue
    n = {'jut': dict(g=r1(gw[i]), h=int(hb[i]), t=r1(cold[i]), d=r1(sd[i])), 'flood': dict(m=r1(melt[i]), r=r1((mm * (T > 0)).sum(0)[i]), t=r1(tx[i])), 'sel': dict(r=r1(r24[i])), 'fire': dict(n=int(fk[i]), p=r1(ff[i]), km=r1(fd[i]) if fk[i] else 0, t=r1(tx[i])), 'dust': dict(g=r1(gd[i])), 'dry': dict(t=r1(tx[i]), r=r1(mm.sum(0)[i]))}[k]
    if k in ('jut', 'flood') and snow[i] >= 0: n.update(s=int(round(snow[i])), st=iso(snt[i]))
    if k == 'fire' and fk[i]: n['ft'] = iso(ft[i])
    A.append((z, i, k, n))
A.sort(key=lambda a: (-a[0], -P[a[1]][7])); cnt = {k: sum(a[2] == k for a in A) for k in KIND}; top = []
for z, i, k, n in A:  # бір-біріне тым жақын жерлер қайталанбасын, әр облыстан көп дегенде 4
    if len(top) < 36 and all(np.hypot((LO[i] - LO[j]) * C[i], LA[i] - LA[j]) > .6 for _, j, _, _ in top) and sum(P[j][3] == P[i][3] for _, j, _, _ in top) < 4: top.append((z, i, k, n))
o = dict(made=iso(now), run=iso(T0), to=iso(T0 + dt.timedelta(hours=ST[-1])), sat=dict(t0=iso(min(v[1] for v in V)), t1=iso(max(v[1] for v in V)), passes=len(V), fires=sum(q[4] == 0 and q[2] >= 50 for q in FP), fixed=sum(q[4] > 0 for q in FP), snow=int((snow > 50).sum()), seen=int((snow >= 0).sum())) if V else None, cnt=cnt, n=len(P), a=[[i, k, round(z, 2), n] for z, i, k, n in top])
json.dump(o, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':')); print(json.dumps({k: v for k, v in o.items() if k != 'a'}, ensure_ascii=False))
for a in o['a'][:14]: print(P[a[0]][0], J['r'][P[a[0]][3]][0], a)
for k in KIND: print(k, 'ең жоғары', round(float(Z[k].max()), 2), P[int(Z[k].argmax())][0])
