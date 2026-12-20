// Suite 48: start-up and Nova's flights. The 3D engine copy that ships with AEGIS, a slow Mac app, a missing engine, Claude asking
// again for access after an update (none of it may hold the start), and Nova zipping off on "fly me to".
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
  { const sv=await E(()=>__G.seedSat()); await p.waitForTimeout(500); await p.reload(); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 });
    const si=await E(()=>__G.satInfo()); ok('CelesTrak unreachable: the saved satellite list from an earlier run is used, never zero satellites', si.src==='SAVED COPY' && si.n>=1 && /SAVED COPY/.test(si.feed), [sv, si]); }
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
