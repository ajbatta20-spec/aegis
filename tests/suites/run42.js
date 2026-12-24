// Suite 42: the ocean depth at your location, buoys by their readings, and storms that could reach you wherever you are.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/deep.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i) : ''); };
  await E(()=>__G.setup());
  // what she hears as these questions, and what she leaves alone
  const H=[]; for (const q of ['how deep is the ocean at my location', 'what is the depth here', 'show me buoys with wind over 25 knots', 'buoys with water temperature above 80', 'what storms could hit my location', 'any hurricanes heading my way', 'is there a storm coming toward me']) H.push([q, await E(x=>__G.handled(x), q)]);
  ok('depth, buoy and storm questions go to the new handlers', H.every(h=>h[1]), H);
  const N=[]; for (const q of ['what is the weather', 'show me the buoys', 'turn on the radar', 'tell me about hurricane katrina in 2005', 'turn on the ocean depth', 'ocean depth off']) N.push([q, await E(x=>__G.handled(x), q)]);
  ok('…and other questions do not', N.every(h=>!h[1]), N);
  // depth
  let d=await E(()=>__G.depth(-3200, { where:'at home' })); ok('depth at home (when asked about home): feet and metres', /^At home the water is about 10,499 feet deep, 3,200 metres\.$/.test(d.say) && d.r.under_water && d.r.depth_m===3200, d);
  d=await E(()=>__G.depth(-3200)); ok('by default the depth is read in the middle of the view', /^In the middle of the map the water is about 10,499 feet deep/.test(d.say), d.say);
  d=await E(()=>__G.depth(120, { where:'home' })); ok('on land: the height above sea level, and how to ask about the ocean', /^At home it's land, about 394 feet above sea level\. Move the map so the middle is over the water and ask again\.$/.test(d.say), d.say);
  d=await E(()=>__G.depth(-50, { lat:34, lon:-76, name:'Cape Lookout' })); ok('depth at given coordinates (Claude\'s tool)', d.r.depth_m===50 && /At Cape Lookout the water is about 164 feet deep/.test(d.say), d.say);
  // buoys: reading the request
  const P=[]; for (const t of ['show me buoys with wind over 25 knots', 'buoys with water temperature above 80', 'buoys with waves over 10 feet near me', 'buoys where the air temperature is below 40 and the wind is above 20 mph', 'buoys with gusts over 15 m/s']) P.push(await E(x=>__G.parse(x), t));
  ok('wind in knots (the default), water °F, waves in feet near me, air temperature and mph together, gusts in m/s', P[0].C[0].what==='wind' && P[0].C[0].up && Math.abs(P[0].C[0].v-12.86)<0.05 && P[1].C[0].what==='wtmp' && Math.abs(P[1].C[0].v-26.67)<0.05
    && P[2].C[0].what==='wave' && P[2].near && P[2].km>400 && P[3].C.length===2 && P[3].C[0].what==='atmp' && !P[3].C[0].up && P[3].C[1].what==='wind' && Math.abs(P[3].C[1].v-8.94)<0.05 && P[4].C[0].what==='gust' && P[4].C[0].v===15, P.map(x=>x && x.C));
  let bq=await E(()=>__G.buoys('show me buoys with wind over 25 knots'));
  ok('buoys with wind over 25 knots: found, strongest first, ringed', bq.r.found===2 && bq.r.buoys[0].id==='44013' && bq.hl.length===2 && /^2 buoys have wind over 25 knots\. The top one is buoy 44013, [\d,]+ miles .+ of home, with 31 knots\./.test(bq.say), [bq.say, bq.hl]);
  bq=await E(()=>__G.buoys('buoys with water temperature above 80')); ok('water temperature above 80 °F', bq.r.found===1 && bq.r.buoys[0].id==='41025' && /82 degrees/.test(bq.say), bq.say);
  bq=await E(()=>__G.buoys('buoys with wind over 25 knots near me')); ok('…near me (within 300 miles)', bq.r.found===1 && bq.r.buoys[0].id==='41025', bq.say);
  bq=await E(()=>__G.buoys('buoys with waves over 30 feet')); ok('nothing matches: says how many buoys it looked at', bq.r.found===0 && /^None of the 4 buoys and coast stations that measure that has waves over 30 feet right now\.$/.test(bq.say), bq.say);
  // storms that could reach you
  let st=await E(()=>__G.storms(false));
  ok('a hurricane whose cone covers you, and not one far away', st.r.hurricanes.length===1 && st.r.hurricanes[0].name==='TESTY' && st.r.hurricanes[0].in_forecast_cone, st.r.hurricanes);
  ok('a radar cell heading your way, with an arrival time; a far cell left out', st.r.cells.length===1 && st.r.cells[0].reaches_you_in_minutes>0 && st.r.cells[0].reaches_you_in_minutes<60 && st.r.cells[0].rotating, st.r.cells);
  ok('warnings and lightning around you', J(st.r.warnings)===J(['Severe Thunderstorm Warning']) && st.r.lightning_15min_within_20mi===1, st.r);
  ok('…all said, in order of what matters', /^TESTY, a hurricane, category 3, has home inside its forecast cone, closest \w+ \d+:\d\d [AP]M\. On radar, a storm \d+ miles west could pass near home in about \d+ to \d+ minutes, with some rotation, with hail up to 1\.25 inches\. The Weather Service has a severe thunderstorm warning out for home\. The Weather Service has no tornado warning for your home, as of [^.]+\. One lightning strike within 20 miles in the last 15 minutes\. They are on the map\.$/.test(st.say), st.say);
  st=await E(()=>__G.storms(true)); ok('nothing coming: says so plainly', /^Nothing looks able to reach home right now/.test(st.say), st.say); st=await E(()=>__G.storms('part')); ok('… and what was not checked is named, never called clear', /^Nothing I could check looks able to reach home right now\. I couldn't check live lightning just now/.test(st.say), st.say);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
