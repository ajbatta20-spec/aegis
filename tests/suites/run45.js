// Suite 45: the ten upgrades. Quiet failures, the scheduler, the network layer (shared requests, saved copies, backups, pausing),
// HEALTH & SPEED, the self-check, data age on cards, sources on tool answers, Nova's router, replay and what changed,
// the detector's own thread, the star catalogue file, AEGIS in the weekly report, GDACS standing in for USGS.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[]; const net={ elev:0, adsbfi:0, wiki:0 };
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  const H={ 'access-control-allow-origin':'*', 'content-type':'application/json' };
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), async r=>{ const u=r.request().url();
    if (/cdn\.jsdelivr\.net\/npm\/onnxruntime-web@1\.20\.1\/dist\//.test(u)){ const n=u.split('/dist/')[1].split('?')[0]; return r.fulfill({ path:process.env.T_ORT+'/'+n, contentType:/\.wasm$/.test(n) ? 'application/wasm' : 'application/javascript', headers:{ 'access-control-allow-origin':'*' } }); }
    if (/github\.com\/Megvii-BaseDetection\/YOLOX\/releases\/download\/0\.1\.1rc0\/yolox_tiny\.onnx/.test(u)) return r.fulfill({ path:process.env.T_MODEL, contentType:'application/octet-stream', headers:{ 'access-control-allow-origin':'*' } });
    if (/api\.open-meteo\.com\/v1\/elevation\?latitude=1\.23/.test(u)){ net.elev++; await new Promise(x=>setTimeout(x, 300)); return r.fulfill({ status:200, headers:H, body:JSON.stringify({ elevation:[123] }) }); }
    if (/api\.open-meteo\.com\/v1\/forecast\?latitude=9&/.test(u)){ const bad=await p.evaluate(()=>!!window.__fail500).catch(()=>false); return bad ? r.fulfill({ status:500, headers:H, body:'{}' }) : r.fulfill({ status:200, headers:H, body:JSON.stringify({ current:{ temperature_2m:21.5 } }) }); }
    if (/api\.adsb\.lol\/v2\/point\/35\.000\/-78\.000\/60/.test(u)) return r.fulfill({ status:503, headers:H, body:'{}' });
    if (/opendata\.adsb\.fi\/api\/v2\/lat\/35\.000\/lon\/-78\.000\/dist\/60/.test(u)){ net.adsbfi++; return r.fulfill({ status:200, headers:H, body:JSON.stringify({ aircraft:[{ hex:'abc123', flight:'TEST1', lat:35.1, lon:-78.1 }] }) }); }
    if (/en\.wikipedia\.org\/api\/rest_v1\/page\/summary\/Peter_Iredale/.test(u)){ net.wiki++; return r.fulfill({ status:200, headers:H, body:JSON.stringify({ extract:'Peter Iredale was a sailing ship that ran aground in 1906.' }) }); }
    return r.abort(); });
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/up10.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i).slice(0, 900) : ''); };
  await E(()=>__G.setup());
  // 1
  const q=await E(()=>__G.quiet()); const tp=q.list.find(x=>x.part==='test part');
  ok('quiet failures are counted by part, with the last message', tp && tp.times===2 && /boom again/.test(tp.last), tp);
  ok('…and the silent handlers across the app now report them', q.sites>=250, q.sites);
  // 2
  const s=await E(()=>__G.sched());
  ok('every repeating timer goes through the scheduler and is counted', s.ran>=2 && s.rec.n===s.ran, s);
  ok('…quick ones pause while AEGIS is hidden', s.hiddenRan===0 && s.skipped>=1, s);
  ok('…clearing one stops it; a slow one starts at a staggered moment', s.afterClear===0 && s.gone && s.slowStaggered, s);
  // 3
  const j=await E(()=>__G.jx());
  ok('the same address asked twice at once is fetched once, and each caller gets its own copy', j.same && j.distinct && net.elev===1 && j.shared>=1, [j.same, j.distinct, net.elev, j.shared]);
  ok('slow-changing data is reused while fresh (a height: no second request)', j.kept>=1 && net.elev===1 && j.c.elevation[0]===123, [j.kept, net.elev]);
  ok('a forecast that fails comes from the last good copy, and that is recorded', j.f2 && j.f2.current.temperature_2m===21.5 && j.stale, [j.f2, j.stale]);
  ok('aircraft look-ups fall back to adsb.fi, in the same shape', j.bk && j.bk.ac && j.bk.ac[0].flight==='TEST1' && j.backups===1 && net.adsbfi===1 && j.backupLast.to==='opendata.adsb.fi', [j.bk, j.backups]);
  ok('a site that fails 4 times in a row is paused instead of asked again', j.paused && /PAUSED/.test(j.errs[4]), j.errs);
  const g=await E(()=>__G.gdacs()); ok('when USGS is down, GDACS\'s quakes stand in', g.some(x=>/GDACS:.*TEST QUAKE/.test(x)), g);
  // 4: the panel and the self-check
  const pn=await E(()=>{ __G.own(); return __G.panel(); });
  ok('HEALTH & SPEED shows speed, quiet failures, sources (paused ones flagged) and timers', /FRAMES\/S/.test(pn) && /QUIET FAILURES/.test(pn) && /test part · 2×/.test(pn) && /dead\.example\.org PAUSED/.test(pn) && /SAVED COPY/.test(pn) && /TIMERS · MOST COSTLY/.test(pn), pn.slice(0, 600));
  const sc=await E(()=>{ __G.own(); return __G.self(); });
  ok('the self-check says what failed quietly, what is paused and which saved copy is in use', /failing quietly in the last ten minutes, mostly .*test part/.test(sc.say) && /paused after failing again and again: (?:[\w.-]+, )*dead\.example\.org/.test(sc.say) && /api\.open-meteo\.com is down, so I'm using a saved copy under a minute old/.test(sc.say), sc.say);
  let a=await E(x=>{ __G.own(); return __G.ask(x); }, 'how are you running'); ok('"How are you running?" answers from the measurements', /^I'm running at \d+ frames a second/.test(a) && /failing quietly/.test(a) && /paused: .*dead\.example\.org/.test(a), a);
  // 5: data age
  const c1=await E(()=>__G.cardAge(8*3600e3)), c2=await E(()=>__G.cardAge(5*60e3));
  ok('cards with a report time show its age; an old one is marked stale', /DATA AGE<\/small> 8 H OLD · <b[^>]*>STALE/.test(c1.html) && c1.stale && /DATA AGE<\/small> 5 MIN OLD/.test(c2.html) && !c2.stale, [c1.html.slice(-300), c1.stale, c2.stale]);
  const t1=await E(()=>__G.tool('shipwrecks', { action:'go', name:'peter iredale' }));
  ok('tool answers carry the sources they used and when', t1._sources && t1._sources['en.wikipedia.org'] && t1._sources['en.wikipedia.org'].answered>=1 && /^\d{4}-\d\d-\d\dT/.test(t1._as_of), [t1._sources, t1._as_of]);
  // 6: the router
  const R={}; for (const x of ['show me shipwrecks visible from satellite', 'what is the depth of the ocean here', 'show goes east full disk', 'what changed here', 'replay the ships', 'buoys with wind above 20 knots', 'how are you running', 'turn on the duke energy outages', 'any wrecks on i-85', 'turn off the replay grid']) R[x]=await E(y=>__G.route(y), x);
  ok('Nova\'s router sends each question to the most specific part', R['show me shipwrecks visible from satellite'].conf==='guLocal20' && R['what is the depth of the ocean here'].conf==='guLocal18' && R['show goes east full disk'].conf==='guLocal19' && R['what changed here'].conf==='guLocal21' && R['replay the ships'].conf==='guLocal21' && R['buoys with wind above 20 knots'].conf==='guLocal18' && R['how are you running'].conf==='guLocal21', R);
  ok('…and leaves road wrecks and switching the replay off to the parts that own them', R['any wrecks on i-85'].conf!=='guLocal20' && R['turn off the replay grid'].conf!=='guLocal21' && R['turn on the duke energy outages'].conf!=='guLocal21', [R['any wrecks on i-85'], R['turn off the replay grid'], R['turn on the duke energy outages']]);
  const tie=await E(()=>__G.tie()); ok('a true tie: Nova asks which one, and "the second one" picks it', /^Do you mean shipwrecks, or NOAA satellites/.test(tie[0]) && tie[1]==='Picked B.', tie);
  // 7: replay and what changed
  await E(()=>__G.seed()); const rp=await E(()=>__G.replay());
  ok('replay: the grid switches on, the slider covers the recorded hours, and it draws', rp.on && rp.max==='29' && /30 HOURS RECORDED/.test(rp.stat) && !rp.err && /· AIRCRAFT$/.test(rp.when), rp);
  a=await E(x=>__G.ask(x), 'what changed here'); ok('"What changed here": the view now against yesterday and the usual', /aircraft are up \d+ percent, 44 against about 20/.test(a) && /Since this time yesterday, aircraft went from 2\d to 44/.test(a), a);
  a=await E(x=>__G.ask(x), 'replay the ships'); ok('"Replay the ships" plays the grid', /^Replaying the last 30 hours of ships/.test(a) && await E(()=>__G.rp().play && __G.rp().k===2), a);
  a=await E(x=>__G.ask(x), 'pause'); ok('…and "pause" stops it', a==='Paused.' && await E(()=>!__G.rp().play), a);
  // 8: the detector's own thread
  const d=await E(()=>__G.det()); ok('the vehicle detector runs on its own thread', d.ok && d.mode==='own thread' && d.n>=0, d);
  // 9: stars
  const st=await E(()=>__G.stars()); ok('the star catalogue loads from its own file (not inline)', st.fetched && !st.inline && st.n>=5070, st);
  // 10: the week
  const w=await E(()=>__G.week()); ok('AEGIS\'s own week is kept for the weekly report', w.W && w.W.days>=1 && typeof w.W.req==='number' && (w.html===0 || w.has), w);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
