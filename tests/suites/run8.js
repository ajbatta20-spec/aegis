const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 }, timezoneId:'America/New_York', permissions:['geolocation'], geolocation:{ latitude:32.78, longitude:-79.93, accuracy:30 } });
  const p=await ctx.newPage(); const errs=[]; await p.addInitScript(()=>{ window.__forceLive=true; });
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  await p.route(/nominatim.*reverse/, r=>r.fulfill({ contentType:'application/json', headers:{'access-control-allow-origin':'*'}, body:JSON.stringify({ address:{ city:'Charleston', country:'United States' } }) }));
  await p.route(/\/api\/route/, r=>{ const cs=new URL(r.request().url()).searchParams.get('cs'); const R = cs==='UAL1234' ? { origin:{ iata_code:'SFO', icao_code:'KSFO', municipality:'San Francisco', latitude:37.62, longitude:-122.38 }, dest:{ iata_code:'HNL', icao_code:'PHNL', municipality:'Honolulu', latitude:21.32, longitude:-157.92 }, airline:'United' }
      : { origin:{ iata_code:'ATL', icao_code:'KATL', municipality:'Atlanta', latitude:33.64, longitude:-84.43 }, dest:{ iata_code:'LAS', icao_code:'KLAS', municipality:'Las Vegas', latitude:36.08, longitude:-115.15 }, airline:'Delta' };
    r.fulfill({ contentType:'application/json', body:JSON.stringify({ route:R }) }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,400)));
  await p.goto('http://127.0.0.1:8765/f.html'); await p.waitForFunction(()=>window.__T && window.__T.route, null, { timeout:90000 }); await p.waitForTimeout(4000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  console.log('ROUTE', JSON.stringify(await p.evaluate(()=>__T.route()), null, 1)); await p.screenshot({ path:'f_route.png' });
  console.log('PATTERNS', JSON.stringify(await p.evaluate(()=>__T.patterns()), null, 1));
  console.log('TRAVEL', JSON.stringify(await p.evaluate(()=>__T.travel()), null, 1));
  const wk=await p.evaluate(()=>__T.week()); console.log('WEEK', wk.out); fs.writeFileSync(__dirname+'/week.html', wk.html);
  console.log('COVER', JSON.stringify(await p.evaluate(()=>__T.cover())));
  await p.evaluate(()=>{ document.getElementById('tClose').click(); __T.fly(30, -40, 2.2); }); await p.waitForTimeout(3500); await p.screenshot({ path:'f_cover.png' });
  console.log('ERRORS', errs); await b.close(); })();
