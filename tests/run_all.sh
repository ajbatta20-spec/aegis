#!/bin/bash
# AEGIS test gate: builds every test page from ../index.html, serves them locally, runs every suite.
# Prints one line per suite and exits non-zero if anything failed. Nothing is fetched from the live
# internet during the tests: every feed is either mocked or refused.
#   ./run_all.sh            all suites
#   ./run_all.sh 29 30      only those suites
#   AEGIS_WORK=/dir AEGIS_PORT=8771 ./run_all.sh 4 6 7   a second run beside the first, in its own folder and port
#   ./run_all.sh quick      the quick check (about 5 minutes): start-up and console errors, speed, the newest suites
set -u
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(dirname "$HERE"); W="${AEGIS_WORK:-$HERE/.work}"; PORT="${AEGIS_PORT:-8765}"; SITE="$W/site"
mkdir -p "$SITE" "$W/out" "$W/deps"
# libraries the page loads from a CDN, served from a local copy instead
dep(){ local pkg=$1 dir=$2; [ -d "$W/deps/$dir/package" ] && return 0
  (cd "$W/deps" && npm pack -q "$pkg" >/dev/null 2>&1 && mkdir -p "$dir" && tar xzf "$(ls -t *.tgz | head -1)" -C "$dir" && rm -f *.tgz) || { echo "could not fetch $pkg"; exit 2; }; }
dep three@0.160.0 three; dep satellite.js@7.2.0 satjs; dep onnxruntime-web@1.20.1 ort; dep draco3dgltf@1.5.9 draco
# the vehicle detector's model, from its official release, checked against the hash the app itself checks
M="$W/deps/yolox_tiny.onnx"; SHA=427cc366d34e27ff7a03e2899b5e3671425c262ea2291f88bb942bc1cc70b0f7
[ -f "$M" ] && [ "$(sha256sum "$M" | cut -c1-64)" = "$SHA" ] || { curl -sSL --fail -o "$M" https://github.com/Megvii-BaseDetection/YOLOX/releases/download/0.1.1rc0/yolox_tiny.onnx && [ "$(sha256sum "$M" | cut -c1-64)" = "$SHA" ] || { echo "could not fetch the YOLOX model"; exit 2; }; }
# pre-flight: the page's wiring and a code lint (ESLint, installed once into .work/lint), before anything runs
[ -d "$W/lint/node_modules/eslint" ] || (mkdir -p "$W/lint" && cd "$W/lint" && npm init -y >/dev/null 2>&1 && npm i -q eslint@9 globals@15 >/dev/null 2>&1) || echo "could not install ESLint: the lint step is skipped"
cp "$HERE/eslint.config.mjs" "$W/lint/" 2>/dev/null
AEGIS_ESLINT="$W/lint" python3 "$HERE/preflight.py" "$ROOT/index.html" || { echo "PRE-FLIGHT FAILED: fix the wiring above first"; exit 1; }
node -e "require('playwright')" 2>/dev/null || { echo "Playwright is not installed: npm i -g playwright && npx playwright install chromium"; exit 2; }
export T_MODEL="$M" T_SITE="$SITE" T_ORT="$W/deps/ort/package/dist" T_THREE="$W/deps/three/package" T_SATJS="$W/deps/satjs/package/dist" T_DRACO="$W/deps/draco/package" T_FIX="$HERE/fixtures" T_OUT="$W/out" NO_PROXY=127.0.0.1,localhost
ln -sfn "$ROOT/data" "$SITE/data"; ln -sfn "$ROOT/tex" "$SITE/tex"; ln -sfn "$ROOT/lib" "$SITE/lib"
# build the pages
python3 - "$ROOT/index.html" "$HERE" "$SITE" <<'PY' || exit 2
import json, subprocess, sys
idx, here, site = sys.argv[1:4]; P = json.load(open(here+'/suites.json'))
for n, c in P.items():
    t = here+'/suites/'+c['test'] if c['test'] else '-'
    subprocess.run([sys.executable, here+'/build.py', idx, t, site+'/'+c['page']], check=True)
    if c.get('extra') == 'lkboom': subprocess.run([sys.executable, here+'/build.py', idx, t, site+'/lkboom.html', '--boom'], check=True)
PY
cp "$HERE"/suites/*.js "$HERE"/suites/*.py "$W/"; [ "$PORT" = 8765 ] || sed -i "s/8765/$PORT/g" "$W"/*.js "$SITE"/*.html
# serve
(cd "$SITE" && exec python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1) & SRV=$!; trap 'kill $SRV 2>/dev/null' EXIT; sleep 1
LIST=${*:-$(python3 -c "import json;print(' '.join(json.load(open('$HERE/suites.json'))))")}
[ "${1:-}" = quick ] && LIST="reg perf 18 25 32 39 42 44 45 46 47 48 49 50 51 52"
bad=0; printf "%-8s %-6s %5s  %s\n" SUITE RESULT TIME DETAIL
for n in $LIST; do f="$W/run$n.js"; [ -f "$f" ] || { echo "run$n: missing"; bad=1; continue; }
  log="$W/out/run$n.log"; t0=$SECONDS; (cd "$W" && timeout 900 node "$f" >"$log" 2>&1); code=$?; dt=$((SECONDS-t0))
  if [ $code -ne 0 ] || grep -qE '^FAIL |RESULT [0-9]+ PASS, [1-9]|ERRORS \[.+\]|PAGEERRORS [1-9]|CONSOLE ERRORS [1-9]' "$log"; then res=FAIL; bad=1; else res=pass; fi
  printf "%-8s %-6s %4ss  %s\n" "run$n" "$res" "$dt" "$(grep -E 'RESULT|ERRORS' "$log" | tail -1 | cut -c1-80)"
done
[ $bad -eq 0 ] && echo "ALL SUITES PASSED" || echo "SOMETHING FAILED: logs in $W/out"
exit $bad
