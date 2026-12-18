const { chromium } = require('playwright');
const line=(a,b,n=40)=>{ const p=[]; for (let i=0;i<=n;i++){ const f=i/n; p.push([a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f]); } return p; };
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({ viewport:{ width:1400, height:900 } }); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { const ss=window.speechSynthesis; ss.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 30); }; } catch(e){} });
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>{ const u=r.request().url(); const J=o=>r.fulfill({ contentType:'application/json', headers:{ 'access-control-allow-origin':'*' }, body:JSON.stringify(o) });
    if (/router\.project-osrm\.org/.test(u)){ const m=/driving\/([-\d.]+),([-\d.]+);([-\d.]+),([-\d.]+)/.exec(u); const A=[+m[1],+m[2]], B=[+m[3],+m[4]]; return J({ code:'Ok', routes:[{ distance:Math.hypot(A[0]-B[0],A[1]-B[1])*100000, duration:Math.hypot(A[0]-B[0],A[1]-B[1])*3000, geometry:{ coordinates:line(A,B) }, legs:[{ steps:[{ ref:'I 40', distance:100000 }] }] }] }); }
    if (/api\.open-meteo\.com\/v1\/forecast/.test(u)){ const n=(new URL(u).searchParams.get('latitude')||'').split(',').length, T=[]; const t0=new Date(); t0.setUTCMinutes(0,0,0); for (let k=0;k<72;k++) T.push(new Date(t0.getTime()+k*3600e3).toISOString().slice(0,16));
      const one=k=>({ hourly:{ time:T, temperature_2m:T.map(()=>48+k), precipitation_probability:T.map(()=>k===2 ? 70 : 10), weather_code:T.map(()=>k===2 ? 63 : 2), wind_gusts_10m:T.map(()=>15), visibility:T.map(()=>20000), cloud_cover:T.map(()=>20) } });
      return J(n>1 ? Array.from({ length:n }, (_, k)=>one(k)) : one(0)); }
    return r.abort(); });
  await p.route(/127\.0\.0\.1:8765\/api\/route/, r=>r.fulfill({ contentType:'application/json', body:JSON.stringify({ route:{ origin:{ name:'Hartsfield Jackson Atlanta International Airport', municipality:'Atlanta', iata_code:'ATL', latitude:33.64, longitude:-84.43 }, dest:{ name:'Raleigh-Durham International Airport', municipality:'Raleigh/Durham', iata_code:'RDU', latitude:35.877, longitude:-78.787 } } }) }));
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,400)));
  await p.goto('http://127.0.0.1:8765/y.html'); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await p.waitForTimeout(9000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify;
  console.log('SETUP', await E(()=>__G.setup())); console.log('TRT', await E(()=>__G.tr()));
  console.log('PARSE'); for (const r of await E(()=>__G.parse())) console.log('  ', r.join(' => '));
  console.log('CS', J(await E(()=>__G.cs()))); console.log('WHEN', J(await E(()=>__G.when())));
  for (const q of ['tell me when the iss is overhead', 'let me know if a shark comes within 50 miles', 'alert me when there is an earthquake over 6', 'warn me if a storm is 30 minutes out', 'what are you watching',
    "i'm picking someone up on delta 1234, track it", 'what happened on the scanner last night', 'plan a trip to asheville tomorrow at 8', "what's in the sky tonight"])
    console.log('ASK', q, '=>', J(await E(q=>__G.ask(q), q)));
  console.log('TICK', J(await E(()=>__G.tick())));
  await p.waitForTimeout(1500); await p.screenshot({ path:'w_trip.png' });
  console.log('ERRORS', errs); await b.close(); })();
