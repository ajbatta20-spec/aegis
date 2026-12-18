const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({ viewport:{ width:1400, height:900 } }); const errs=[];
  await p.addInitScript(()=>{ try { const ss=window.speechSynthesis; ss.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 30); }; } catch(e){} });
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), async r=>{ const u=r.request().url(); const J=o=>r.fulfill({ contentType:'application/json', headers:{ 'access-control-allow-origin':'*' }, body:JSON.stringify(o) });
    if (/api\.alerts\.in\.ua/.test(u)){ const st=await p.evaluate(()=>window.__uaStage||1).catch(()=>1), T=new Date(Date.now()-20*60e3).toISOString();
      const A=[{ id:1, location_title:'Харківська область', location_title_en:'Kharkiv oblast', location_type:'oblast', started_at:T, finished_at:null, alert_type:'air_raid', location_oblast:'Харківська область', alert_level:'red', threats:[{ threat_type:'drones', level:'red', started_at:T, source_message:'Харківщина: Реактивний БпЛА курсом на Слобожанське.' }] }];
      if (st===2) A.push({ id:2, location_title:'Чернігівська область', location_type:'oblast', started_at:new Date().toISOString(), finished_at:null, alert_type:'air_raid', location_oblast:'Чернігівська область', alert_level:'red', threats:[{ threat_type:'ballistic_missiles', level:'red', started_at:new Date().toISOString(), source_message:'Загроза балістики з півночі!' }] },
        { id:3, location_title:'Кіровоградська область', location_type:'oblast', started_at:new Date().toISOString(), finished_at:null, alert_type:'air_raid', location_oblast:'Кіровоградська область', alert_level:'yellow', threats:[] });
      return J({ alerts:A }); }
    if (/translate\.googleapis\.com/.test(u)){ const q=new URL(u).searchParams.get('q'); const tr={ 'Харківщина: Реактивний БпЛА курсом на Слобожанське.':'Kharkiv region: Jet-powered drone heading toward Slobozhanske.', 'Загроза балістики з півночі!':'Ballistic missile threat from the north!' }[q] || q; return J([[[tr, q]], null, 'uk']); }
    return r.abort(); });
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,400)));
  await p.goto('http://127.0.0.1:8765/ua.html'); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await p.waitForTimeout(6000);
  console.log('UA', JSON.stringify(await p.evaluate(()=>__G.ua()), null, 1));
  await p.evaluate(()=>__G.mk()); await p.waitForTimeout(3500); console.log('MARKS', JSON.stringify(await p.evaluate(()=>__G.marks()), null, 1)); await p.screenshot({ path:'ua.png' });
  console.log('ERRORS', errs); await b.close(); })();
