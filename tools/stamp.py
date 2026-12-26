#!/usr/bin/env python3
"""Шығарар алдында: python3 tools/stamp.py game 22   не   python3 tools/stamp.py . 22
index.html ішіндегі сценарийлерге ?v=N қосады, v.json жазады және бет ескі болса, жаңасын өзі ашатын бөлікті салады.
Қайта жүргізсе де бұзылмайды."""
import json, re, sys
from pathlib import Path

d, n = Path(sys.argv[1]), int(sys.argv[2])
f = d / 'index.html'
s = f.read_text(encoding='utf-8')
s = re.sub(r'<script id="ver">.*?</script>\n?', '', s, flags=re.S)
s = re.sub(r'(<script src="[\w.-]+\.js)(?:\?v=\d+)?"', rf'\1?v={n}"', s)
s, a = re.subn(r"s\.src = f(?: \+ '\?v=\d+')?;", f"s.src = f + '?v={n}';", s)
s, b = re.subn(r"l\.href = f(?: \+ '\?v=\d+')?;", f"l.href = f + '?v={n}';", s)
if not re.search(rf'\?v={n}\b', s) or a != b:
    sys.exit('сценарийлер табылмады')
js = '''<script id="ver">
// Телефон ескі бетті сақтап қалса, жаңасын өзі ашады. Шайқас үстінде не бірге ойнағанда ешқашан қайта жүктемейді
(function () {
const V = %d, idle = () => { if (window.Net && Net.n) return false; const t = document.getElementById('title'); return !t || !!document.getElementById('load') || t.classList.contains('on'); };
async function check() { try { const r = await fetch('v.json?' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; const v = (await r.json()).v; if (!(v > V) || !idle() || sessionStorage.getItem('ver') === String(v)) return; sessionStorage.setItem('ver', v); const q = new URLSearchParams(location.search); q.set('v', v); location.replace(location.pathname + '?' + q + location.hash); } catch {} }
check(); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }); addEventListener('pageshow', e => { if (e.persisted) check(); });
})();
</script>
''' % n
i = s.index('<style>')
f.write_text(s[:i] + js + s[i:], encoding='utf-8')
(d / 'v.json').write_text(json.dumps({'v': n}) + '\n')
print(d, n, 'сценарий сілтемесі', len(re.findall(rf'\?v={n}\b', s)))
