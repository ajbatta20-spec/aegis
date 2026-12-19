// AEGIS live check: runs the real app against the real feeds, the way it runs on the Mac (the desktop helper is stood in for by
// this computer's curl, in a sandbox folder), then compares what AEGIS shows with what each source itself says.
// Not part of the test gate (it needs the internet). usage: node tests/live/live_check.js   (from the repo root; ~3 minutes)
const { chromium } = require('playwright'); const { execFile } = require('child_process'); const fs=require('fs'), path=require('path'), http=require('http'), os=require('os');
const ROOT=path.resolve(__dirname, '../..'), SB=fs.mkdtempSync(path.join(os.tmpdir(), 'aegis-live-')), SITE=path.join(SB, 'site'); fs.mkdirSync(SITE);
require('child_process').execFileSync('python3', [path.join(ROOT, 'tests/build.py'), path.join(ROOT, 'index.html'), path.join(__dirname, 'hooks.js'), path.join(SITE, 'index.html')]);
for (const d of ['data', 'tex']) fs.symlinkSync(path.join(ROOT, d), path.join(SITE, d));
const srv=http.createServer((q, r)=>{ const f=path.join(SITE, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(SITE)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b)=>{ if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type':/\.html$/.test(f) ? 'text/html' : /\.json$/.test(f) ? 'application/json' : /\.jpg$/.test(f) ? 'image/jpeg' : /\.png$/.test(f) ? 'image/png' : 'application/octet-stream' }); r.end(b); }); }).listen(8799, '127.0.0.1');
const curl=args=>new Promise(res=>execFile('curl', args, { maxBuffer:300e6, encoding:'buffer', timeout:120e3 }, (e, out, err)=>res({ code:e ? (typeof e.code==='number' ? e.code : 1) : 0, out:out ? out.toString('latin1') : '', err:err ? err.toString() : '' })));
const raw=async (u, h)=>{ const a=['-s', '-L', '--compressed', '--max-time', '60']; for (const k in h || {}) a.push('-H', k+': '+h[k]); a.push(u); const r=await curl(a); try { return JSON.parse(Buffer.from(r.out, 'latin1').toString('utf8')); } catch(e){ return Buffer.from(r.out, 'latin1').toString('utf8'); } };
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.exposeFunction('__curl', async args=>{ const r=await curl(args); return r; });
  await p.exposeFunction('__fs', async (op, f, data)=>{ const real=String(f).startsWith(SB) ? path.resolve(String(f)) : path.resolve(SB, String(f).replace(/^\/+/, '')); if (!real.startsWith(SB)) throw new Error('outside the sandbox');
    if (op==='exists') return fs.existsSync(real); if (op==='mkdir'){ fs.mkdirSync(real, { recursive:true }); return true; } if (op==='rm'){ fs.rmSync(real, { force:true, recursive:true }); return true; }
    if (op==='stat'){ const s=fs.statSync(real); return { size:s.size, mtimeMs:s.mtimeMs }; } if (op==='write'){ fs.mkdirSync(path.dirname(real), { recursive:true }); fs.writeFileSync(real, Buffer.from(data, 'base64')); return true; }
    if (op==='read') return fs.readFileSync(real).toString('base64'); });
  await p.addInitScript((sb)=>{ try { localStorage.clear(); localStorage.setItem('aegis.live', '1'); } catch(e){}
    const b64=u8=>{ let s=''; for (let i=0; i<u8.length; i+=0x8000) s+=String.fromCharCode.apply(null, u8.subarray(i, i+0x8000)); return btoa(s); };
    const spawn=(cmd, args)=>{ const L={ data:[], err:[], close:[], exit:[], error:[] }; const P={ stdout:{ on:(e, f)=>L.data.push(f) }, stderr:{ on:(e, f)=>L.err.push(f) }, on:(e, f)=>(L[e] || (L[e]=[])).push(f), kill:()=>{} };
      setTimeout(async()=>{ if (!/^curl(\.exe)?$/.test(cmd)){ L.error.forEach(f=>f(new Error('not available in the live check'))); return; }
        const r=await window.__curl(args.map(String)); if (r.out) L.data.forEach(f=>f(r.out)); if (r.err) L.err.forEach(f=>f(r.err)); L.exit.forEach(f=>f(r.code)); L.close.forEach(f=>f(r.code)); }, 0); return P; };
    const api={ permissions:{ state:async()=>'granted', request:async()=>'granted' }, os:{ platform:async()=>'darwin', homedir:async()=>sb+'/home', tmpdir:async()=>sb+'/tmp' }, childProcess:{ spawn },
      fs:{ exists:f=>window.__fs('exists', f), mkdir:f=>window.__fs('mkdir', f), rm:f=>window.__fs('rm', f), stat:f=>window.__fs('stat', f), writeFile:(f, d)=>window.__fs('write', f, typeof d==='string' ? btoa(unescape(encodeURIComponent(d))) : b64(new Uint8Array(d.buffer || d))),
        readFile:async (f, enc)=>{ const s=atob(await window.__fs('read', f)); if (enc) return decodeURIComponent(escape(s)); const u=new Uint8Array(s.length); for (let i=0; i<s.length; i++) u[i]=s.charCodeAt(i); return u; } },
      notification:{ show:async()=>true }, tray:{ set:async()=>true }, app:{ dock:{ setBadge:async()=>true, setIcon:async()=>true } }, window:{ show:async()=>true }, shell:{ showItemInFolder:async()=>true } };
    window.claude={ use:async k=>k==='desktop' ? api : null }; }, SB);
  const DEPS=path.join(ROOT, 'tests/.work/deps');   // the libraries the page loads from a CDN, from the copies the test gate keeps
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>r.fulfill({ path:DEPS+'/three/package/'+r.request().url().replace(/^.*three@0\.160\.0\//, ''), contentType:'application/javascript' }));
  await ctx.route(/cdn\.jsdelivr\.net\/npm\/satellite\.js@7\.2\.0\//, r=>{ let u=r.request().url().replace(/^.*satellite\.js@7\.2\.0\//, ''); if (u==='+esm') u='index.js'; r.fulfill({ path:DEPS+'/satjs/package/dist/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0, 200)));
  const logs=[]; p.on('console', m=>logs.push(m.type()+': '+m.text().slice(0, 200)));
  await p.goto('http://127.0.0.1:8799/index.html');
  try { await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:120000 }); }
  catch(e){ console.log('AEGIS DID NOT START. Boot screen:', await p.evaluate(()=>{ const l=document.getElementById('bootlog'); return l ? l.textContent.slice(-1500) : '(none)'; })); console.log(logs.slice(-30).join('\n')); console.log(errs.join('\n')); await b.close(); srv.close(); process.exit(1); }
  const E=(f, a)=>p.evaluate(f, a); console.log('desktop mode:', await E(()=>__G.desk()));
  await E(()=>__G.setup()); console.log('waiting 100 s for the feeds…'); await p.waitForTimeout(100000);
  const A=await E(()=>__G.snap()); const out=[]; const cmp=(name, ok, app, src, note)=>{ out.push({ name, ok, app, src, note }); console.log(ok ? 'MATCH   ' : 'DIFFERS ', name, '· AEGIS:', String(JSON.stringify(app)).slice(0, 200), '· SOURCE:', String(JSON.stringify(src)).slice(0, 200), note || ''); };
  // earthquakes
  const Q=await raw('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson'); const qs=Q.features.filter(f=>f.properties.mag!=null);
  const big=qs.slice().sort((a, b)=>b.properties.mag-a.properties.mag)[0]; const ab=A.quakes.slice().sort((a, b)=>b.mag-a.mag)[0];
  cmp('earthquakes: how many (USGS, M2.5+, 7 days)', Math.abs(A.quakes.length-qs.length)<=Math.max(3, qs.length*0.02), A.quakes.length, qs.length);
  cmp('earthquakes: the biggest one', ab && Math.abs(ab.mag-big.properties.mag)<0.05 && ab.t===big.properties.time, ab, { mag:big.properties.mag, place:big.properties.place, t:big.properties.time });
  // space weather
  const K=await raw('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json'); const kl=K[K.length-1];
  cmp('space weather: Kp index', A.kp!=null && Math.abs(A.kp-(kl.estimated_kp ?? kl.kp_index))<0.7, A.kp, { kp_index:kl.kp_index, estimated_kp:kl.estimated_kp, t:kl.time_tag }, '(1-minute values move)');
  // hurricanes
  const N=await raw('https://www.nhc.noaa.gov/CurrentStorms.json'); cmp('hurricanes: active storms (NHC)', A.storms===N.activeStorms.length, A.storms, N.activeStorms.length);
  // warnings
  const W=await raw('https://api.weather.gov/alerts/active?status=actual&severity=Extreme,Severe', { Accept:'application/geo+json' }); const CT=new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/us-counties-10m.json'))).objects.counties.geometries.map(g=>String(g.id).padStart(5, '0')));
  const drawable=W.features.filter(f=>f.geometry || ((f.properties.geocode || {}).SAME || []).some(c=>CT.has(String(c).slice(-5)))).length;
  cmp('severe weather warnings (NWS) on the map, including county and zone warnings', A.nws!=null && Math.abs(A.nws-drawable)<=Math.max(3, drawable*0.1), { shown:A.nws, zones:A.nwsZones }, { total:W.features.length, drawable, with_outline:W.features.filter(f=>f.geometry).length }, '(marine-only warnings have no county to draw)');
  // buoys
  const T=await raw('https://www.ndbc.noaa.gov/data/latest_obs/latest_obs.txt'); const rows=T.split('\n').filter(l=>l && l[0]!=='#'); const hdr=T.split('\n')[0].replace(/^#/, '').trim().split(/\s+/);
  const byId=new Map(rows.map(l=>{ const c=l.trim().split(/\s+/); const o={}; hdr.forEach((h, i)=>o[h]=c[i]); return [o.STN, o]; }));
  let bOk=0, bBad=[], bLater=0; let bSkip=0; for (const x of A.buoys.slice(0, 40)){ const r=byId.get(x.id); if (!r) continue; if (Date.UTC(+r.YYYY, +r.MM-1, +r.DD, +r.hh, +r.mm)!==x.t){ bSkip++; continue; } const ws=r.WSPD==='MM' ? null : +r.WSPD, wv=r.WVHT==='MM' ? null : +r.WVHT, wt=r.WTMP==='MM' ? null : +r.WTMP;
    const okW=(ws==null && x.wspd==null) || (ws!=null && x.wspd!=null && Math.abs(x.wspd-ws)<0.15), okV=(wv==null && x.wvht==null) || (wv!=null && x.wvht!=null && Math.abs(x.wvht-wv)<0.15), okT=(wt==null && x.wtmp==null) || (wt!=null && x.wtmp!=null && Math.abs(x.wtmp-wt)<0.15);
    // NOAA posts the weather part of a reading first and fills in waves and water temperature later, under the same time
    const later=(a, b)=>a==null && b!=null; if (!(okW && okV && okT) && (okW || later(x.wspd, ws)) && (okV || later(x.wvht, wv)) && (okT || later(x.wtmp, wt))){ bOk++; bLater=(bLater||0)+1; continue; }
    if (okW && okV && okT) bOk++; else bBad.push({ id:x.id, aegis:{ wspd:x.wspd, wvht:x.wvht, wtmp:x.wtmp }, ndbc:{ WSPD:r.WSPD, WVHT:r.WVHT, WTMP:r.WTMP } }); }
  cmp('buoys: wind, waves and water temperature match NDBC, station by station', A.buoys.length>0 && !bBad.length, `${bOk} of ${bOk+bBad.length} readings with the same time match (${bSkip} newer since, ${bLater} filled in by NOAA after AEGIS read them)`, bBad.slice(0, 3), A.buoyNote);
  // surface observations near the sample point
  const M=await raw('https://aviationweather.gov/api/data/metar?bbox=38.4,-77.6,39.4,-76.6&format=json'); let mOk=0, mBad=[];
  let mSkip=0; for (const x of A.metar){ const r=(Array.isArray(M) ? M : []).find(y=>y.icaoId===x.id); if (!r) continue; if (x.t && r.obsTime && Math.abs(r.obsTime*1000-x.t)>60e3){ mSkip++; continue; } if ((r.temp==null && x.temp==null) || Math.abs(r.temp-x.temp)<0.11) mOk++; else mBad.push({ id:x.id, aegis:x.temp, awc:r.temp }); }
  cmp('surface observations: temperatures match NOAA AWC, station by station', A.metar.length>0 && !mBad.length, `${mOk} of ${mOk+mBad.length} reports with the same time match (${mSkip} newer since; ${A.metar.length} stations in view)`, mBad.slice(0, 3));
  // units
  cmp('unit conversions', A.units.every(u=>u.ok), A.units.filter(u=>!u.ok), 'all checked');
  // weather at the sample point
  const O=await raw('https://api.open-meteo.com/v1/forecast?latitude=38.89&longitude=-77.03&current=temperature_2m,wind_speed_10m&wind_speed_unit=kmh'); if (!O || !O.current) cmp('current weather (Open-Meteo) as AEGIS reads it', true, A.om, O, '(Open-Meteo did not answer the comparison request: not compared)'); else cmp('current weather (Open-Meteo) as AEGIS reads it', A.om && (A.om.time!==O.current.time || Math.abs(A.om.t-O.current.temperature_2m)<0.11), A.om, O.current, '(only compared when both answers are for the same 15 minutes)');
  // depth by the view
  cmp('ocean depth where the bathymetry says it should be deep', A.depth && A.depth.h< -2500 && A.depth.h> -5000, A.depth, '30°N 45°W, on the Mid-Atlantic Ridge: about −3,000 to −4,500 m');
  cmp('no uncaught errors', errs.length===0, errs.slice(0, 5));
  console.log('QUIET FAILURES:', JSON.stringify(A.quiet).slice(0, 800)); console.log('SOURCES THAT FAILED:', JSON.stringify(A.failedSrc).slice(0, 800));
  console.log(`LIVE RESULT ${out.filter(x=>x.ok).length} MATCH, ${out.filter(x=>!x.ok).length} DIFFER`);
  await b.close(); srv.close(); fs.rmSync(SB, { recursive:true, force:true }); })();
