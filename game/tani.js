// Спутник суретін танитын кішкентай жүйкелік желі (8196 салмақ). Браузердің ішінде есептеледі.
// Кірісі: RGB + екі инфрақызыл арна. Шығысы: 0 дала, 1 жасыл, 2 үй, 3 су.
(function (root) {
const b64 = s => { if (typeof Buffer !== 'undefined') { const b = Buffer.from(s, 'base64'); return new Uint8Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); } return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const half = u => { const s = u >> 15 ? -1 : 1, e = u >> 10 & 31, m = u & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : m / 16777216); };
let L = null; const NT = {}; const DIL = [1, 2, 4, 8], CH = 16;
function init(v) { if (NT[v]) { L = NT[v]; return; } const u = new Uint16Array(b64(root.PDATA[v]).buffer), w = Float32Array.from(u, half); let p = 0; L = []; for (const [i, o, k] of [[8, CH, 9], [CH, CH, 9], [CH, CH, 9], [CH, CH, 9], [CH, 4, 1]]) { L.push({ i, o, k, w: w.subarray(p, p += i * o * k), b: w.subarray(p, p += o) }); } NT[v] = L; }
// px: [r,g,b,nir,swir]*n (0..255)
function* run(px, w, h, v = 'net') { init(v); const L_ = L, n = w * h; let X = Array.from({ length: 8 }, () => new Float32Array(n));
  for (let c = 0; c < 3; c++) { let m = 0, q = 0; for (let i = 0; i < n; i++) m += px[i * 5 + c]; m /= n * 255; for (let i = 0; i < n; i++) q += (px[i * 5 + c] / 255 - m) ** 2; const s = Math.sqrt(q / n) + .05; for (let i = 0; i < n; i++) X[c][i] = (px[i * 5 + c] / 255 - m) / s; }
  for (let c = 0; c < 5; c++) for (let i = 0; i < n; i++) X[3 + c][i] = px[i * 5 + c] / 127.5 - 1;
  let done = 0; const tot = 16 * (8 + 48) + 64;
  for (let l = 0; l < 4; l++) { const q = L_[l], d = DIL[l], Y = []; for (let o = 0; o < q.o; o++) { const y = new Float32Array(n).fill(q.b[o]); for (let i = 0; i < q.i; i++) { const x = X[i], at = (o * q.i + i) * 9; for (let t = 0; t < 9; t++) { const v = q.w[at + t], dx = (t % 3 - 1) * d, dy = ((t / 3 | 0) - 1) * d, x0 = Math.max(0, -dx), x1 = Math.min(w, w - dx), y0 = Math.max(0, -dy), y1 = Math.min(h, h - dy), of = dy * w + dx; for (let j = y0; j < y1; j++) for (let k = j * w + x0, e = j * w + x1; k < e; k++) y[k] += v * x[k + of]; } done++; yield done / tot; }
      if (l) { const x = X[o]; for (let k = 0; k < n; k++) y[k] = (y[k] > 0 ? y[k] : 0) + x[k]; } else for (let k = 0; k < n; k++) if (y[k] < 0) y[k] = 0; Y.push(y); } X = Y; }
  const q = L_[4], best = new Float32Array(n).fill(-1e9), out = new Uint8Array(n); for (let o = 0; o < 4; o++) { const y = new Float32Array(n).fill(q.b[o]); for (let i = 0; i < CH; i++) { const v = q.w[o * CH + i], x = X[i]; for (let k = 0; k < n; k++) y[k] += v * x[k]; } for (let k = 0; k < n; k++) if (y[k] > best[k]) { best[k] = y[k]; out[k] = o; } done += 16; yield done / tot; }
  return out; }
root.Tani = { run, all(px, w, h, v) { const g = run(px, w, h, v); let r; while (!(r = g.next()).done); return r.value; } };
})(typeof window === 'undefined' ? globalThis : window);
