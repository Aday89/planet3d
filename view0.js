// Ойынсыз 3D бет: ar.js пен model.js күтетін шағын бөліктер
let lang = 'kk'; try { lang = localStorage.getItem('q3d_lang') || 'kk'; } catch {}
window.L = (kk, en) => lang === 'en' ? en : kk;
window.TX = { vil: {} };
window.Snd = { play() {} };
const nm = q => lang === 'en' ? ELD.lat(q.n) : q.n;
// бір жердің деректері: спутник суреті мен бедер (kz/), үйлер, көшелер, су (bl/). Мұнда ЖИ де, қауіп те жоқ
const none = new Uint8Array(480 * 352);
window.Story = { ens(q) { const k = 't' + q.i; TX.vil[k] = TX.vil[k] || { g: q, n: { get t() { return nm(q); } } }; return k; }, async need(k) { const q = TX.vil[k].g, [G, d] = await Promise.all([City.get(q.i), ELD.get(q)]); return { px: d.px, im: d.im, c0: none, dem: d.z, geo: G, M0: q.w, cls: q.c }; } };
// бұл бетте қауіп көрсетілмейді, бірақ ортақ код сұрайды
window.HZ = { Y: {} };
