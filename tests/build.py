#!/usr/bin/env python3
"""Builds one test page: the app's index.html with live feeds allowed in a plain browser
and the suite's test hooks (window.__G) appended inside the app's own module.
usage: build.py <index.html> <test.js or -> <out.html> [--boom]"""
import re, sys
src, test, out = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src, encoding='utf-8').read()
a = "if (DESK){ liveAir = true; aisState = 'digitraffic'; }"
assert s.count(a) == 1, 'live-feed switch not found: the app changed, update build.py'
s = s.replace(a, "if (DESK || window.__forceLive){ liveAir = true; aisState = 'digitraffic'; }")
if test != '-':
    t = open(test, encoding='utf-8').read()
    blocks = [(m.start(1), m.end(1)) for m in re.finditer(r'<script type="module">(.*?)</script>', s, re.S)]
    st, en = max(blocks, key=lambda b: b[1]-b[0]); s = s[:en] + '\n' + t + '\n' + s[en:]
if '--boom' in sys.argv:   # a copy that crashes while starting, for the start-up error screen test
    o = "if (window.__aegisLocked) await new Promise(()=>{});"; assert s.count(o) == 1
    s = s.replace(o, o + "\nif (!window.__noBoom) throw new Error('planted start-up crash');", 1)
open(out, 'w', encoding='utf-8').write(s)
