// Suite 48: predictions. Traffic versus normal from the camera counts, storm arrival odds with a range, how unusual today is,
// power-outage risk, the flight-delay outlook, scanner trends, the scorecard that checks every forecast, and Nova's phrases for all of it.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/pred.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i).slice(0, 900) : ''); };
  await E(()=>__G.setup());

  const t=await E(()=>__G.traffic());
  ok('traffic: I-40 at 15 per camera vs 10 normal reads +50%, busy, and easing within the next hours', t.f.vs_normal_pct===50 && t.f.busy_now && !!t.f.clears_by && !t.f.learning, t.f);
  ok('traffic: Nova says how it compares with a normal weekday at this hour', /^I-40 is 50% busier than normal for a \w+ at this hour/.test(t.said) && /ease by about/.test(t.said), t.said);
  ok('traffic: the next-hour forecast is logged and scored right when the count comes in within 25%', t.logged>=1 && t.res && t.res.hit===true, t.res);
  ok('traffic: with no counts it says how to start learning, instead of guessing', /LIVE counting/.test(t.none), t.none);

  const s=await E(()=>__G.storm());
  ok('storm odds: a cell 30 km west moving east at 30 kt is likely to arrive, in a range around 15 to 30 minutes (12 km reach)', s.p>=0.6 && s.lo>=12 && s.lo<=24 && s.hi>=18 && s.hi<=36 && s.lo<s.hi, s);
  ok('storm odds: Nova gives the chance and the window; a cell moving away is not counted', /^The storm \d+ miles west is \d+% likely to reach home, most likely in \d+ to \d+ minutes, with hail up to 1 inch\./.test(s.say) && !s.away, s.say);
  ok('storm odds: the forecast is logged and scored a hit when a cell passes within 15 km in the window', s.res && s.res.hit===true, s.res);

  const u=await E(()=>__G.unusual());
  ok('unusual today: 12 scanner calls an hour vs a usual 2 scores very unusual, scanner as the driver', u.score>=80 && u.level==='very unusual' && u.top && /scanner calls/.test(u.top.signal) && u.top.ratio===6, u);
  ok('unusual today: Nova reads the score and what drives it; without a week of history she says so', /^Today scores \d+ out of 100: very unusual\. Mostly scanner calls \(all\) 6 times normal\./.test(u.say) && /need at least a week/.test(u.learning), u.say);

  const o=await E(()=>__G.outage());
  ok('outage risk: 50 mph gusts plus a tree-down call make a moderate-or-higher risk, peaking at that hour', o.r.peak && o.r.peak.chance_pct>=45 && o.r.peak.gust_mph===50 && o.r.trees_or_lines_on_scanner_2h===1 && o.r.out_now_within_10mi===30 && /rule of thumb/.test(o.r.method), o.r);
  ok('outage risk: Nova says what is out, the peak and why, and that it is a rule of thumb until it learns', /^30 customers are out within 10 miles right now\. The power-outage risk peaks/.test(o.nova) && /gusts to 50 mph/.test(o.nova) && /trees or lines down/.test(o.nova) && o.logged, o.nova);

  const d=await E(()=>__G.delay());
  ok('delay outlook: thunderstorms and IFR in the RDU forecast make delays likely; nearest big airport is RDU', d.a.apt==='RDU' && d.a.level==='high' && d.a.why.some(w=>/thunderstorms/.test(w)) && d.a.why.some(w=>/IFR/.test(w)), d.a);
  ok('delay outlook: an FAA ground stop now puts it at 92% and leads the reasons', d.b.pct===92 && /FAA already has a ground stop/.test(d.b.why0), d.b);
  ok('delay outlook: Nova answers "will my flight be delayed tonight"; airport codes are read only when they are codes', /^delays at RDU in the next \d+ hours look high, about \d+%\./.test(d.nova) && d.code==='CLT' && d.word==='RDU', [d.nova, d.code, d.word]);

  const c=await E(()=>__G.scanner());
  ok('scanner trends: three crash calls about one road in ten minutes are a trend; the house number is not kept', c.found.some(x=>/^3 calls about crashes on GLENWOOD AVENUE in 10 minutes/.test(x)) && J(c.places)===J(['GLENWOOD AVENUE']) && c.topicCounted, c);
  ok('scanner trends: Nova reads them back', /^In the last 6 hours your scanner showed \d+ trends?: 3 calls about crashes on GLENWOOD AVENUE/.test(c.say), c.say);

  const sc=await E(()=>__G.score());
  ok('scorecard: checked forecasts by kind, percent right and grades; with none checked it says so', sc.r.scored>=2 && sc.r.by_kind.some(b=>b.kind==='storm arrival' && b.right_pct===100) && sc.r.by_kind.some(b=>b.kind==='traffic') && /^I've checked \d+ of my forecasts/.test(sc.say) && /haven't scored any/.test(sc.empty), sc);

  const r=await E(()=>__G.routes()), want=[true, true, true, true, true, true, true, true, false, false, false, false];
  ok('Nova: prediction phrases go to the predictions part; "the forecast", "traffic near home", "delays at RDU" and "any storms coming" stay where they were', J(r.map(x=>x[1]))===J(want), r.filter((x, i)=>x[1]!==want[i]));
  const tl=await E(()=>__G.tools());
  ok('Claude gets the right prediction tool first for each kind of question, and all eight exist', tl.storm.includes('storm_arrival_odds') && tl.out.includes('outage_forecast') && tl.acc.includes('prediction_scorecard') && tl.names.length===8, tl);
  const pn=await E(()=>__G.panel());
  ok('the Predictions panel in the Local tab lists every forecast and the scorecard', pn && ['HOW UNUSUAL TODAY IS', 'STORM ARRIVAL', 'POWER-OUTAGE RISK', 'FLIGHT DELAYS', 'TRAFFIC VS NORMAL', 'SCANNER TRENDS', 'SCORECARD'].every(k=>pn.includes(k)), pn);
  const z=await E(()=>__G.zip());
  ok('"fly me to …": a Nova flight sends her zipping off toward the place and back in; a flight she did not make does not', !z.plain && /translate\(/.test(z.out) && z.leaning && !z.back && z.op==='1', z);
  const src=await E(()=>window.__threeSrc); ok('the 3D engine loads from the copy that ships with AEGIS, not unpkg.com', src==='bundled', src);
  // a slow Mac app: the desktop connection answers after 14 s. No error screen, a "still starting" note, then it starts
  { const c2=await b.newContext({ viewport:{ width:1200, height:800 } }), q=await c2.newPage();
    await q.addInitScript(()=>{ try { localStorage.clear(); } catch(e){} window.claude={ use:()=>new Promise(r=>setTimeout(()=>r(null), 14000)) }; });
    await c2.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
    await q.goto('http://127.0.0.1:8765/pred.html'); await q.waitForTimeout(10500);
    const at10=await q.evaluate(()=>({ btns:!!document.getElementById('aeBootBtns'), wait:(document.getElementById('aeWait')||{}).textContent||'', started:!!window.__aegisStarted }));
    await q.waitForFunction(()=>window.__aegisStarted, null, { timeout:60000 }).catch(()=>{}); await q.waitForTimeout(1500);
    const after=await q.evaluate(()=>({ btns:!!document.getElementById('aeBootBtns'), wait:!!document.getElementById('aeWait'), started:!!window.__aegisStarted }));
    ok('a slow Mac app (14 s to answer) shows "still starting", never the error screen, and then starts', !at10.btns && !at10.started && /STILL STARTING: WAITING FOR THE MAC APP TO ANSWER/.test(at10.wait) && after.started && !after.btns && !after.wait, { at10, after });
    await c2.close(); }
  // the bundled engine missing: AEGIS switches to unpkg.com by itself; with that unreachable too, a clear error with the details
  { const c3=await b.newContext({ viewport:{ width:1200, height:800 } }), q=await c3.newPage(); const seen=[];
    await q.addInitScript(()=>{ if (!sessionStorage.getItem('t')){ sessionStorage.setItem('t', '1'); try { localStorage.clear(); } catch(e){} } });
    await c3.route(/lib\/three\/three\.module\.min\.js/, r=>r.fulfill({ status:404, body:'not here' })); await c3.route(/unpkg\.com/, r=>{ seen.push(r.request().url()); r.abort(); });
    await c3.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href) && !/unpkg\.com/.test(u.href), r=>r.abort());
    await q.goto('http://127.0.0.1:8765/pred.html'); await q.waitForTimeout(9000);
    const r=await q.evaluate(()=>({ log:(document.getElementById('bootlog')||{}).textContent||'', btns:[...document.querySelectorAll('#aeBootBtns button')].map(x=>x.textContent), src:window.__threeSrc }));
    ok('bundled engine missing: it tries unpkg.com by itself, then says plainly what failed, with the details to copy', seen.some(u=>/three@0\.160\.0/.test(u)) && r.src==='unpkg.com' && /could not be loaded/.test(r.log) && /engine: unpkg\.com · code running: no/.test(r.log) && r.btns.length===3, { seen:seen.slice(0, 2), r });
    await c3.close(); }
  // after an update Claude asks again for full access: AEGIS starts at once, says it is waiting for the OK, and goes live (one reload) when given
  { const c4=await b.newContext({ viewport:{ width:1200, height:800 } }), q=await c4.newPage();
    await q.addInitScript(()=>{ if (!sessionStorage.getItem('loads')){ try { localStorage.clear(); } catch(e){} localStorage.setItem('aegis.live', '1'); }
      sessionStorage.setItem('loads', String(+(sessionStorage.getItem('loads')||0)+1)); const T0=+(sessionStorage.getItem('t0') || (sessionStorage.setItem('t0', String(Date.now())), Date.now()));
      const api={ childProcess:{ spawn:()=>{ const L={}, p={ on:(ev, f)=>{ (L[ev]=L[ev]||[]).push(f); return p; } }; setTimeout(()=>(L.exit||[]).forEach(f=>f(0)), Math.max(500, T0+25000-Date.now())); return p; } },
        permissions:{ state:async()=>'prompt', request:async()=>({}) }, os:{ platform:async()=>'darwin', tmpdir:async()=>'/tmp' } };
      window.claude={ use:async()=>api }; });
    await c4.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
    const t0=Date.now(); await q.goto('http://127.0.0.1:8765/pred.html'); await q.waitForFunction(()=>window.__aegisStarted, null, { timeout:30000 }).catch(()=>{}); const tStart=(Date.now()-t0)/1000;
    const first=await q.evaluate(()=>({ started:!!window.__aegisStarted, btn:(document.getElementById('liveBtn')||{}).textContent||'', err:!!document.getElementById('aeBootBtns') }));
    await q.waitForTimeout(Math.max(0, 33000-(Date.now()-t0))); await q.waitForFunction(()=>window.__aegisStarted, null, { timeout:30000 }).catch(()=>{});
    const later=await q.evaluate(()=>({ loads:+sessionStorage.getItem('loads'), swap:sessionStorage.getItem('aegis.liveSwap'), started:!!window.__aegisStarted }));
    await q.waitForTimeout(5000); const loads2=await q.evaluate(()=>+sessionStorage.getItem('loads'));
    ok('Claude asking again for access: AEGIS starts within seconds, says "LIVE DATA: SAY YES IN CLAUDE", then goes live with one reload when allowed (no loop)', first.started && tStart<15 && /SAY YES IN CLAUDE/.test(first.btn) && !first.err && later.loads===2 && later.swap==='1' && later.started && loads2===2, { tStart, first, later, loads2 });
    await c4.close(); }
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
