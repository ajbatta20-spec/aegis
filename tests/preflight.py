#!/usr/bin/env python3
"""AEGIS pre-flight: checks the wiring between the page and its code before any test runs.
   Each check is one kind of "disconnect" that has slipped through before. Exit 1 if any is found.
   1  comments that swallow code (a // in the middle of a line with code after it)
   2  names used but never defined (ESLint no-undef and other always-wrong patterns), when ESLint is available
   3  element ids the code asks for that the page never has
   4  ids used twice in the page
   5  map-layer switches the code clicks that the page doesn't have
   (spoken layer names that point at no switch, every switch, tab and tool are checked in the running page: suite 46)
   7  Claude tools with the same name; tool hints (guTools) naming a tool that doesn't exist
   8  Nova quick-answer parts that her router never asks
   9  anything that could open a camera on this computer (she hears through the microphone only)
  10  anything that would give her access the user has not agreed to (email, calendar, tasks, files)
"""
import re, sys, json, os, subprocess, tempfile, shutil
idx = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'index.html')
S = open(idx, encoding='utf-8').read()
mods = re.findall(r'<script type="module">(.*?)</script>', S, re.S); MOD = max(mods, key=len)
CLS = re.findall(r'<script>(.*?)</script>', S, re.S)
JS = MOD + '\n'.join(CLS)
html = re.sub(r'<script\b.*?</script>', '', S, flags=re.S)
bad = []
def report(kind, items):
    items = sorted(set(items))
    print(f"{'FAIL' if items else 'ok  '} {kind}: {len(items)}")
    for x in items[:40]: print('      ', x)
    if items: bad.append(kind)

# 1. comments that swallow code: after "//" (outside strings and URLs), text that ends like a statement
sw = []
code_end = re.compile(r'(?:\b[A-Za-z_$][\w$.\[\]\'"]*\s*=\s*[^=>].*;\s*$|\b[A-Za-z_$][\w$.]*\([^()]*\)\s*;\s*$|\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=|\breturn\b[^.]*;\s*$|\}\s*\)\s*;\s*$)')
for n, line in enumerate(S.split('\n'), 1):
    i = 0
    while True:
        k = line.find('//', i)
        if k < 0: break
        pre = line[:k]
        if pre.endswith('\\') or pre.endswith('\\/') or pre.endswith(':') or pre.count("'") % 2 or pre.count('"') % 2 or pre.count('`') % 2 or re.search(r'[\w.-]$', pre) and 'http' in pre[-12:]:
            i = k + 2; continue
        txt = line[k+2:]
        if code_end.search(txt) and not re.search(r'\be\.g\.|\bi\.e\.', txt): sw.append(f'line {n}: //{txt.strip()[:110]}')
        break
report('1 comments that swallow code', sw)

# 2. ESLint (no-undef and friends)
lint = []
ES = os.environ.get('AEGIS_ESLINT')
if ES and os.path.isdir(ES):
    d = tempfile.mkdtemp(dir=ES)
    open(os.path.join(d, 'mod.mjs'), 'w').write(MOD); open(os.path.join(d, 'cls.js'), 'w').write(CLS[0] if CLS else '')
    r = subprocess.run(['npx', 'eslint', '-c', os.path.join(ES, 'eslint.config.mjs'), '-f', 'json', 'mod.mjs', 'cls.js'], cwd=d, capture_output=True, text=True)
    try:
        for f in json.loads(r.stdout or '[]'):
            for m in f['messages']: lint.append(f"{os.path.basename(f['filePath'])} line {m['line']}: {m.get('ruleId')}: {m['message']}")
    except Exception as e: lint.append('eslint did not run: ' + (r.stderr or str(e))[:200])
    shutil.rmtree(d, ignore_errors=True)
    report('2 code lint (undefined names, duplicate keys, unreachable code…)', lint)
else: print('skip 2 code lint: set AEGIS_ESLINT to a folder with eslint and eslint.config.mjs')

# 3. ids the code asks for
static_ids = re.findall(r'\bid="([^"$]+)"', html)
dyn = set(re.findall(r'\bid=\\?["\']([A-Za-z][\w-]*)\\?["\']', JS)) | set(re.findall(r'\.id\s*=\s*[\'"]([\w-]+)[\'"]', JS)) | set(re.findall(r'id="([A-Za-z][\w-]*)"', JS))
have = set(static_ids) | dyn
asked = set(re.findall(r"\$\('([A-Za-z][\w-]*)'\)", JS)) | set(re.findall(r"getElementById\('([A-Za-z][\w-]*)'\)", JS))
report('3 element ids the code uses that nothing creates', [a for a in asked if a not in have])
# 4. duplicate ids in the page
from collections import Counter
report('4 ids used twice in the page', [f'{k} ×{v}' for k, v in Counter(static_ids).items() if v > 1])
# 5. switches
togs = set(re.findall(r'class="tog[^"]*"[^>]*data-l="([\w-]+)"|data-l="([\w-]+)"[^>]*class="tog', html)); togs = {a or b for a, b in togs}
togs |= {a or b for a, b in re.findall(r'class=\\?"tog[^"]*\\?"[^>]*data-l=\\?"([\w-]+)|data-l=\\?"([\w-]+)\\?"[^>]*class=\\?"tog', JS)}
clicked = set(re.findall(r'\.tog\[data-l="([\w-]+)"\]', JS))
report('5 switches the code clicks that the page lacks', [c for c in clicked if c not in togs])
# 6. spoken layer names are checked in the running page (suite 46), where switches made by code exist too
# 7. tools
tn = re.findall(r"\{\s*name:'([a-z_0-9]+)',\s*description:", JS)
report('7a Claude tools with the same name', [f'{k} ×{v}' for k, v in Counter(tn).items() if v > 1])
hint = re.findall(r"\['([a-z_0-9]+)',\s*/", JS[JS.find('function guTools'):JS.find('function guTools')+12000])
report('7b tool hints naming no tool', [h for h in hint if h not in tn])
# 8. Nova's parts
parts = set(re.findall(r'^function (guLocal\d+)\(', JS, re.M))
rl = JS[JS.find('function nvRouteList'):JS.find('function nvRoute(')]
report('8 Nova quick-answer parts her router never asks', [p for p in parts if f"'{p}'" not in rl])
# 9. no code may open a camera on the user's computer: no browser camera call, no camera program, and the microphone recorder asks for sound only (a source that starts with ":" has no picture part: ":0" is the first microphone, ":Name" one sound input by name)
cam = [m.group(0)[:80] for m in re.finditer(r"getUserMedia|getDisplayMedia|enumerateDevices|facingMode|new ImageCapture|<input[^>]*\bcapture\b|imagesnap|screencapture|fswebcam|v4l2|dshow|gdigrab|AVCaptureDevice", S)]
cam += [m.group(0) for m in re.finditer(r"'avfoundation',[^\]]{0,60}", JS) if not re.match(r"'avfoundation', '-i', ':(?:\d+'|'\+\(mac\|\|0\)|'\+UNI\.mic), '-ac', '1',", m.group(0))]
report("9 code that could open this computer's camera", cam)
# 10. what the page may use on the user's account is a fixed list the user agreed to: no email, calendar, tasks, files or shared storage. Adding one needs the user's yes first
report("10 access the user has not agreed to", [x for x in re.findall(r"claude\.use\(\s*['\"`]?([\w-]*)", S) if x not in ('desktop', 'dictation', 'downloads', 'sample', 'tts')])
print('PREFLIGHT', 'FAILED: '+', '.join(bad) if bad else 'PASSED')
sys.exit(1 if bad else 0)
