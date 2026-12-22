const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 }, timezoneId:'America/New_York' }); const p=await ctx.newPage(); const errs=[]; let camHits=0, imgHits={}, wasmDirect=0;
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  const F=process.env.T_FIX, IMG='https://eapps.ncdot.gov/services/traffic-prod/v1/cameras/images?filename=';
  // synthetic camera list in the 511 platform's v2 shape (no County field: AEGIS works it out from the county outlines)
  const cams=[ ['101', 'I-40', 'Eastbound', 35.80, -78.70, 'I-40 at Exit 289 (Wade Ave)', 'busy1.jpg'], ['102', 'I-40', 'Westbound', 35.77, -78.62, 'I-40 at Exit 301', 'busy2.jpg'], ['103', 'US-1', 'Southbound', 35.74, -78.78, 'US-1 at Tryon Rd', 'flat.png'],
    ['104', 'I-440', 'Unknown', 35.83, -78.66, 'I-440 at Glenwood', 'missing.jpg'], ['201', 'I-85', 'Northbound', 36.02, -78.90, 'I-85 at Duke St', 'busy3.jpg'], ['202', 'NC-147', 'Unknown', 35.98, -78.88, 'NC-147 at Alston', 'busy4.jpg'],
    ['301', 'I-95', 'Northbound', 35.51, -78.34, 'I-95 at Smithfield', 'busy5.jpg'], ['401', 'I-77', 'Southbound', 35.22, -80.84, 'I-77 at Charlotte', 'busy6.jpg'], ['999', 'I-40', 'Unknown', 35.79, -78.65, 'Offline camera', 'off.jpg', 1] ];
  const body=cams.map(([id, road, dir, la, lo, loc, f, off])=>({ Id:+id, Source:'NCDOT', SourceId:id, Roadway:road, Direction:dir, Latitude:la, Longitude:lo, Location:loc, SortOrder:0, Views:[{ Id:+id, Url:IMG+f, Status:off ? 'Disabled' : 'Enabled', Description:loc }] }));
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>{ const u=r.request().url(), H={ 'access-control-allow-origin':'*' };
    if (/drivenc\.gov\/api\/v2\/get\/cameras/.test(u)){ camHits++; return /key=testkey12345/.test(u) ? r.fulfill({ contentType:'application/json', headers:H, body:JSON.stringify(body) }) : r.fulfill({ status:401, contentType:'application/json', headers:H, body:'{"Message":"Invalid key"}' }); }
    if (u.startsWith(IMG)){ const f=decodeURIComponent(u.slice(IMG.length)).split('&')[0]; imgHits[f]=(imgHits[f]||0)+1; if (/^busy/.test(f)) return r.fulfill({ path:F+'/dog.jpg', contentType:'image/jpeg', headers:H }); if (f==='flat.png') return r.fulfill({ path:F+'/flat.png', contentType:'image/png', headers:H }); return r.fulfill({ status:404, headers:H, body:'' }); }
    if (/cdn\.jsdelivr\.net\/npm\/onnxruntime-web@1\.20\.1\/dist\/[^?]*\.wasm(\?(?!aegis=1)|$)/.test(u)){ wasmDirect++; return r.abort(); }   // the viewer's CSP blocks fetches to other hosts: only the app's own handed-over bytes may work
    if (/cdn\.jsdelivr\.net\/npm\/onnxruntime-web@1\.20\.1\/dist\//.test(u)){ const n=u.split('/dist/')[1].split('?')[0]; return r.fulfill({ path:process.env.T_ORT+'/'+n, contentType:/\.wasm$/.test(n) ? 'application/wasm' : 'application/javascript', headers:H }); }
    if (/github\.com\/Megvii-BaseDetection\/YOLOX\/releases\/download\/0\.1\.1rc0\/yolox_tiny\.onnx/.test(u)) return r.fulfill({ path:process.env.T_MODEL, contentType:'application/octet-stream', headers:H });
    if (/MapServer\/tile/.test(u)) return r.fulfill({ path:F+'/tiles/img.png', contentType:'image/png', headers:H });
    return r.abort(); });
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/rc.html'); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await p.waitForTimeout(5000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i) : ''); };
  await E(()=>__G.setup());
  ok('a model that fails the integrity check is refused', /integrity check/.test(await E(()=>__G.badModel())), await E(()=>__G.badModel()));
  const pr=await E(()=>__G.parse());
  ok('reads the v2 camera format', J(pr.v2)==='[["nc:7","I-40",1,false]]', pr.v2); ok('reads the older flat format, county cleaned', J(pr.v1)==='[["nc:9","US-1","Wake"]]', pr.v1);
  ok('reads a GeoJSON camera list', J(pr.geo)==='[["nc:3",36,-78.9]]', pr.geo); ok('skips cameras at 0,0, javascript: links and junk', pr.bad===0, pr.bad); ok('plain http picture addresses are upgraded to https', pr.http[0]==='https://x.example/e.jpg', pr.http);
  const pl=await E(()=>__G.poll()); ok('loads the camera list with the DriveNC key', pl.n===9 && /8 CAMERAS ONLINE · 1 OFFLINE/.test(pl.st), pl.st);
  const cty=Object.fromEntries(pl.counties.map(x=>x.split('=')));
  ok('works out each camera\'s county from the outlines', cty['nc:101']==='Wake' && cty['nc:201']==='Durham' && cty['nc:301']==='Johnston' && cty['nc:401']==='Mecklenburg', cty);
  ok('feed diagnostics recorded', pl.diag && pl.diag.received===9 && pl.diag.usable===9 && pl.diag.fields.includes('Views'), pl.diag);
  await E(()=>__G.fly(35.79, -78.66, 0.03)); await p.waitForTimeout(3000); const cw=Date.now(); while (Date.now()-cw<20000 && await E(()=>__G.marks())<4) await p.waitForTimeout(250); console.log('cameras drawn after a further', Date.now()-cw, 'ms'); ok('cameras drawn on the map when zoomed in', await E(()=>__G.marks())>=4, await E(()=>__G.marks()));
  const o1=await E(()=>__G.one('nc:101')); ok('detector counts the pickup once (not as car AND truck) and the bicycle', o1.veh===1 && o1.bicycle===1 && o1.annot, o1);
  const o3=await E(()=>__G.one('nc:103')); ok('a blank "unavailable" picture is not counted as zero traffic', o3.veh===undefined && /BLANK/.test(o3.err), o3);
  const o4=await E(()=>__G.one('nc:104')); ok('a missing picture gives a clear error', o4.veh===undefined && /no picture right now \(error 404\)/i.test(o4.err), o4);
  const hits0=imgHits['busy1.jpg']; await E(()=>__G.one('nc:101')); ok('a fresh count is reused, not re-downloaded', imgHits['busy1.jpg']===hits0, imgHits);
  const bt=await E(()=>__G.batch('county:Wake')); ok('COUNT NOW for one county: table by county with totals', bt.agg.length===1 && /^Wake:2\/4:2$/.test(bt.agg[0]) && /WAKE/.test(bt.table), bt);
  ok('hourly history kept per county', bt.hist.includes('Wake'), bt.hist);
  const bs=await E(()=>__G.batch('state')); ok('whole state: every county with cameras listed, busiest cameras shown', bs.agg.length===4 && /TOTAL/.test(bs.table) && /BUSIEST CAMERAS/.test(bs.table), bs);
  let a=await E(()=>__G.ask('Nova, how many trucks on I-40 in Wake County right now?'));
  ok('Nova: trucks on I-40 in Wake County', /^On 2 cameras on I-40 in Wake County, I count 0 trucks right now/.test(a) || /^On 2 cameras on I-40 in Wake County, I count \d+ trucks? right now/.test(a), a);
  const w=await E(()=>__G.wall()); ok('the counted pictures are shown, marked up', /I-40 IN WAKE COUNTY/.test(w[0]) && w[1]===2 && w[2]===2, w);
  a=await E(()=>__G.ask('how many vehicles near me on the cameras')); ok('Nova: vehicles near me', /^On \d+ cameras? near you, I count \d+ vehicles?/.test(a), a);
  a=await E(()=>__G.ask('how many cars in durham county')); ok('Nova: a county by name', /in Durham County/.test(a), a);
  a=await E(()=>__G.ask('find a bicycle on the cameras in wake county')); ok('Nova: find a bicycle, camera named the way it is said', /^I spotted a bicycle on \d of the \d+ cameras? I checked, including I-40 at Exit \d+/.test(a), a);
  a=await E(()=>__G.ask('find a red pickup on I-40 on the cameras')); ok('Nova: a red pickup without Claude says the colour was not checked', /could only match the type, not the colour/.test(a), a);
  a=await E(()=>__G.ask('find a bus on the cameras in wake county')); ok('Nova: nothing found is said plainly', /didn't spot a bus/.test(a), a);
  a=await E(()=>__G.ask('show the traffic cameras on I-85')); ok('Nova: show cameras on a road (one camera, said properly)', /^Here's the DOT camera on I-85: I-85 at Duke St\.$/.test(a), a);
  a=await E(()=>__G.ask('how many planes are overhead')); ok('Nova: other "how many" questions are left alone', !/camera/i.test(a), a);
  const cd=await E(()=>__G.card('nc:201')); ok('camera card: picture, count button', cd.img && cd.btn && /NC DOT TRAFFIC CAMERAS/.test(cd.txt), cd);
  ok('a road camera\'s card is twice as wide, with its picture twice the size (880 px wide here; it was 440)', cd.cardW>=900 && cd.imgW>=860, cd);
  const cc=await E(()=>__G.clickCount()); ok('▶ COUNT VEHICLES NOW: card shows the marked-up picture and the count', cc.annot && /VEHICLE/.test(cc.txt||''), cc);
  const lv=await E(()=>__G.live()); ok('live counting works through cameras in the background', lv.length>=1 && lv.every(k=>/^nc:20/.test(k)), lv);
  const sc=await E(()=>__G.self()); ok('self-check reports the cameras and the detector', sc[0] && /CAMERAS ONLINE/.test(sc[0].status) && sc[0].detector==='READY' && /Road cameras/.test(sc[1]), sc);
  const nk=await E(()=>__G.nokey()); ok('without a key: a clear message, no crash', /NEEDS YOUR FREE DRIVENC KEY/.test(nk[0]) && /DriveNC key/.test(nk[1]), nk);
  ok('the engine never fetched its WebAssembly by itself (blocked in the viewer)', wasmDirect===0, wasmDirect);
  const er=await E(()=>__G.err()); ok('no recorded errors', Object.keys(er).length===0, er);
  ok('no uncaught page errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
