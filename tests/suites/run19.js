const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({ viewport:{ width:1400, height:900 } }); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { const ss=window.speechSynthesis; ss.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 30); }; } catch(e){} });
  let uaStage=1;
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), async r=>{ const u=r.request().url(); const J=o=>r.fulfill({ contentType:'application/json', headers:{ 'access-control-allow-origin':'*' }, body:JSON.stringify(o) });
    if (/api\.alerts\.in\.ua/.test(u)){ const st=await p.evaluate(()=>window.__uaStage||1).catch(()=>1); const base=[{ id:1, location_title:'Харківська область', location_type:'oblast', started_at:new Date(Date.now()-20*60e3).toISOString(), finished_at:null, alert_type:'air_raid', location_oblast:'Харківська область' }];
      if (st===2) base.push({ id:2, location_title:'м. Київ', location_type:'city', started_at:new Date().toISOString(), finished_at:null, alert_type:'air_raid', location_oblast:'м. Київ' }, { id:3, location_title:'Бучанський район', location_type:'raion', started_at:new Date().toISOString(), finished_at:null, alert_type:'air_raid', location_oblast:'Київська область' }, { id:4, location_title:'Нікопольська громада', location_type:'hromada', started_at:new Date().toISOString(), finished_at:null, alert_type:'artillery_shelling', location_oblast:'Дніпропетровська область' });
      return J({ alerts:base, meta:{} }); }
    if (/api\.adsb\.lol\/v2\/point/.test(u)) return J({ ac:[{ flight:'DAL1   ', lat:35.878, lon:-78.786, alt_baro:'ground', gs:12, t:'B712' }, { flight:'AAL2', lat:35.6, lon:-78.6, alt_baro:6000, gs:220, baro_rate:-900, t:'A321' }, { flight:'SWA3', lat:35.95, lon:-78.7, alt_baro:9000, gs:280, baro_rate:2500, t:'B738' }, { flight:'N123AB', lat:35.8, lon:-78.8, alt_baro:3000, gs:110 }] });
    return r.abort(); });
  await p.route(/127\.0\.0\.1:8765\/api\/route/, r=>{ const cs=new URL(r.request().url()).searchParams.get('cs'); const ap={ RDU:{ name:'Raleigh-Durham International Airport', municipality:'Raleigh/Durham', iata_code:'RDU', latitude:35.877, longitude:-78.787 }, ATL:{ municipality:'Atlanta', iata_code:'ATL', latitude:33.64, longitude:-84.43 }, CLT:{ municipality:'Charlotte', iata_code:'CLT', latitude:35.21, longitude:-80.94 }, BWI:{ municipality:'Baltimore', iata_code:'BWI', latitude:39.17, longitude:-76.67 } };
    const R={ DAL1:[ap.RDU, ap.ATL], AAL2:[ap.CLT, ap.RDU], SWA3:[ap.RDU, ap.BWI] }[cs]; r.fulfill({ contentType:'application/json', body:JSON.stringify({ route:R ? { origin:R[0], dest:R[1] } : null }) }); });
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,400)));
  await p.goto('http://127.0.0.1:8765/u.html'); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await p.waitForTimeout(9000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify;
  console.log('SETUP', await E(()=>__G.setup())); await p.waitForTimeout(4000);
  for (const q of ['what am i looking at', 'how many planes are in the view', 'how many helicopters are on the screen', 'how many buoys are in view', "what's the highest plane in the view", 'show the military aircraft on the screen'])
    console.log('ASK', q, '=>', J(await E(q=>__G.ask(q), q)));
  console.log('PTR', J(await E(()=>__G.point('N55PD')))); console.log('ASK what\'s that =>', J(await E(()=>__G.ask("what's that"))));
  console.log('ASK follow =>', J(await E(()=>__G.ask('follow that helicopter')))); console.log('FOLLOW', J(await E(()=>__G.follow())));
  console.log('ASK stop =>', J(await E(()=>__G.ask('stop following'))));
  console.log('UA', J(await E(()=>__G.ua()))); console.log('ASK ua =>', J(await E(()=>__G.ask('any air raid alerts in ukraine'))));
  console.log('ASK board =>', J(await E(()=>__G.ask("what's leaving rdu"))));
  console.log('BOARD', (await E(()=>document.getElementById('guWallG').innerText)).replace(/\s+/g, ' ').slice(0, 500));
  console.log('ASK storm =>', J(await E(()=>__G.ask('take me to the strongest storm'))));
  await p.waitForTimeout(2500); await p.screenshot({ path:'v_storm.png' });
  console.log('ERRORS', errs); await b.close(); })();
