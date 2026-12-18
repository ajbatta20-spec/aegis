const { chromium } = require('playwright');
const line=(a,b,n=40,bend=0.08)=>{ const p=[]; for (let i=0;i<=n;i++){ const f=i/n; p.push([a[0]+(b[0]-a[0])*f + Math.sin(f*Math.PI)*bend, a[1]+(b[1]-a[1])*f]); } return p; }; // [lon,lat]
const FAA=`<AIRPORT_STATUS_INFORMATION><Update_Time>now</Update_Time><Delay_type><Name>Ground Delay Programs</Name><Ground_Delay_List><Ground_Delay><ARPT>ATL</ARPT><Reason>thunderstorms</Reason><Avg>45 minutes</Avg><Max>1 hour</Max></Ground_Delay></Ground_Delay_List></Delay_type><Delay_type><Name>Ground Stop Programs</Name><Ground_Stop_List><Program><ARPT>CLT</ARPT><Reason>WX:Thunderstorms</Reason><End_Time>5:00 pm EST</End_Time></Program></Ground_Stop_List></Delay_type><Delay_type><Name>General</Name><Arrival_Departure_Delay_List><Delay><ARPT>EWR</ARPT><Reason>VOL:Volume</Reason><Arrival_Departure Type="Departure"><Min>16 minutes</Min><Max>30 minutes</Max><Trend>Increasing</Trend></Arrival_Departure></Delay><Delay><ARPT>SFO</ARPT><Reason>RWY-TAXI:Construction</Reason><Arrival_Departure Type="Arrival"><Min>15 minutes</Min><Max>29 minutes</Max><Trend>Steady</Trend></Arrival_Departure></Delay></Arrival_Departure_Delay_List></Delay_type></AIRPORT_STATUS_INFORMATION>`;
const hits={};
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({ viewport:{ width:1400, height:900 } }); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { const ss=window.speechSynthesis; ss.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 30); }; ss.getVoices=()=>[{ name:'Samantha (Enhanced)', lang:'en-US' }]; } catch(e){} });
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>{ const u=r.request().url(); const h=new URL(u).host; hits[h]=(hits[h]||0)+1;
    if (/router\.project-osrm\.org/.test(u)){ const m=/driving\/([-\d.]+),([-\d.]+);([-\d.]+),([-\d.]+)/.exec(u); const A=[+m[1],+m[2]], B=[+m[3],+m[4]];
      return r.fulfill({ contentType:'application/json', headers:{ 'access-control-allow-origin':'*' }, body:JSON.stringify({ code:'Ok', routes:[
        { distance:148000, duration:5520, geometry:{ coordinates:line(A,B,40,0.05) }, legs:[{ steps:[{ ref:'I 77', name:'', distance:120000 },{ ref:'', name:'Main Street', distance:3000 },{ ref:'US 21', name:'', distance:25000 }] }] },
        { distance:160000, duration:6300, geometry:{ coordinates:line(A,B,40,-0.12) }, legs:[{ steps:[{ ref:'US 321', name:'', distance:150000 }] }] } ] }) }); }
    if (/api\.tomtom\.com\/routing/.test(u)){ const m=/calculateRoute\/([-\d.]+),([-\d.]+):([-\d.]+),([-\d.]+)/.exec(u); const A=[+m[2],+m[1]], B=[+m[4],+m[3]];
      const mk=(bend, sec, delay, roads)=>({ summary:{ lengthInMeters:150000, travelTimeInSeconds:sec, trafficDelayInSeconds:delay, noTrafficTravelTimeInSeconds:sec-delay },
        legs:[{ points:line(A,B,60,bend).map(([lo,la])=>({ latitude:la, longitude:lo })) }], sections:[{ sectionType:'TRAVEL_MODE' },{ sectionType:'TRAFFIC', startPointIndex:20, endPointIndex:28, simpleCategory:'JAM', magnitudeOfDelay:3, delayInSeconds:delay, effectiveSpeedInKmh:18 }],
        guidance:{ instructions:roads.map(x=>({ roadNumbers:[x] })) } });
      return r.fulfill({ contentType:'application/json', headers:{ 'access-control-allow-origin':'*' }, body:JSON.stringify({ routes:[mk(0.05, 6200, 900, ['I-77','US-21']), mk(-0.1, 6000, 60, ['US-321'])] }) }); }
    if (/api\.tomtom\.com\/traffic/.test(u)) return r.fulfill({ contentType:'application/json', headers:{ 'access-control-allow-origin':'*' }, body:JSON.stringify({ incidents:[
        { type:'Feature', geometry:{ type:'Point', coordinates:[-81.0, 34.05] }, properties:{ iconCategory:1, magnitudeOfDelay:3, events:[{ description:'Crash, two lanes blocked' }], from:'Exit 107', to:'Exit 108', length:1200, delay:840, roadNumbers:['I-26'] } },
        { type:'Feature', geometry:{ type:'LineString', coordinates:[[-81.1,33.95],[-81.11,33.96],[-81.12,33.97]] }, properties:{ iconCategory:9, magnitudeOfDelay:1, events:[{ description:'Road works' }], from:'A', to:'B', length:800, delay:60, roadNumbers:['US-1'] } } ] }) });
    if (/nasstatus\.faa\.gov/.test(u)) return r.fulfill({ contentType:'application/xml', headers:{ 'access-control-allow-origin':'*' }, body:FAA });
    if (/api\.windy\.com\/webcams/.test(u)) return r.fulfill({ contentType:'application/json', headers:{ 'access-control-allow-origin':'*' }, body:JSON.stringify({ webcams:[
        { webcamId:1, title:'Charlotte Skyline', location:{ latitude:35.227, longitude:-80.843, city:'Charlotte', country:'United States' }, images:{ current:{ preview:'https://images.example/1.jpg' } }, urls:{ detail:'https://www.windy.com/webcams/1' }, player:{ live:'https://webcams.windy.com/live/1', day:'https://webcams.windy.com/day/1' } },
        { webcamId:2, title:'Uptown <img src=x onerror=alert(1)>', location:{ latitude:35.22, longitude:-80.85, city:'Charlotte', country:'United States' }, images:{ current:{ preview:'javascript:alert(1)' } }, urls:{ detail:'https://www.windy.com/webcams/2' }, player:{ day:'https://webcams.windy.com/day/2' } },
        { webcamId:3, title:'I-77 South', location:{ latitude:35.2, longitude:-80.87, city:'Charlotte', country:'United States' }, images:{ current:{ preview:'https://images.example/3.jpg' } }, urls:{ detail:'https://www.windy.com/webcams/3' }, player:{} } ] }) });
    return r.abort(); });
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,400))); p.on('dialog', d=>d.accept());
  await p.goto('http://127.0.0.1:8765/h.html'); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await p.waitForTimeout(9000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  console.log('SETUP', await p.evaluate(()=>__G.setup()));
  const E=(x, a)=>p.evaluate(x, a); const J=v=>JSON.stringify(v);
  console.log('INTENTS'); for (const r of await E(()=>__G.intents())) console.log('  ', r.join(' | '));
  console.log('CALC', J(await E(()=>__G.calc())));
  console.log('TOOLS'); for (const r of await E(()=>__G.tools())) console.log('  ', r.join(' | '));
  console.log('DBG', JSON.stringify(await E(()=>__G.dbg('fastest route to charlotte')))); console.log('ERRS0', errs, JSON.stringify(hits['router.project-osrm.org']));
  for (const q of ['remember that my work is at 100 Main St, Charlotte', 'what do you remember about me', "what's 18*240", 'fastest route to charlotte']) console.log('ASK', q, '=>', J(await E(q=>__G.ask(q), q)));
  await p.waitForTimeout(3500); await p.screenshot({ path:'r_osrm.png' });
  console.log('MARKERS', J(await E(()=>__G.clickRoute())));
  await E(()=>__G.key());
  for (const q of ['directions to work', "how's traffic near home", 'how many flights are delayed due to weather', 'any flight delays near me', 'only show me views with live cameras in charlotte']) console.log('ASK', q, '=>', J(await E(q=>__G.ask(q), q)));
  await p.waitForTimeout(3000); await p.screenshot({ path:'r_wall.png' });
  console.log('WALLHTML', (await E(()=>document.getElementById('guWallG').innerHTML)).slice(0, 900));
  await E(()=>document.getElementById('guWallX').click());
  console.log('AIR', J(await E(()=>__G.air())));
  console.log('QUIPS', J(await E(()=>__G.quips())));
  console.log('CLAUDE', J(await E(()=>__G.claude())));
  console.log('ASK forget', J(await E(()=>__G.ask('forget work'))));
  console.log('LOCALUI', J(await E(()=>({ tt:document.getElementById('ttStat').textContent, ttOut:document.getElementById('ttOut').textContent.slice(0,200), routeX:!document.getElementById('guRouteX').hidden }))));
  // plume: idle vs flying
  await E(()=>__G.fly(false)); await p.waitForTimeout(1500); console.log('THR idle', await E(()=>__G.thr()));
  await p.screenshot({ path:'pl_idle.png', clip:{ x:0, y:560, width:200, height:300 } });
  await E(()=>__G.fly(true)); await p.waitForTimeout(700); console.log('THR flying', await E(()=>__G.thr()));
  await p.screenshot({ path:'pl_fly.png', clip:{ x:0, y:560, width:200, height:300 } });
  await E(()=>{ document.getElementById('guSet').click(); document.getElementById('guMemD').open=true; }); await p.waitForTimeout(500);
  await p.screenshot({ path:'gu_panel.png', clip:{ x:0, y:300, width:470, height:560 } });
  console.log('HITS', J(hits)); console.log('ERRORS', errs); await b.close(); })();
