const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[]; let hits={ st:0, co:0 }, down=false;
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  const A=(iso, name)=>({ type:'area', id:1, tags:{ 'ISO3166-2':iso, name, admin_level:'4' } }), C=n=>({ type:'count', id:0, tags:{ nodes:String(n), ways:'0', relations:'0', areas:'0', total:String(n) } });
  const states={ elements:[A('US-NC', 'North Carolina'), C(500), C(300), C(2), A('US-WY', 'Wyoming'), C(3), C(0), C(0), A('US-NJ', 'New Jersey'), C(2000), C(150), C(40), A('US-MT', 'Montana'), C(5), C(1), C(0),
    A('US-PR', 'Puerto Rico'), C(80), C(0), C(0), A('US-NC', 'North Carolina (again)'), C(9), C(9), C(9)] };
  const K=(name, fips)=>({ type:'area', id:2, tags:Object.assign({ name, admin_level:'6', boundary:'administrative' }, fips ? { 'nist:fips_code':fips } : {}) });
  const nc={ elements:[K('Wake County', '37183'), C(200), C(120), C(0), K('Durham County'), C(90), C(30), C(1), K('Hyde County', '37095'), C(0), C(0), C(0), K('Halifax County', '51083'), C(77), C(0), C(0), K('Halifax County', '37083'), C(4), C(4), C(0)] };
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>{ const u=r.request().url(), H={ 'access-control-allow-origin':'*' };
    if (/overpass-api\.de\/api\/interpreter/.test(u)){ const q=decodeURIComponent(u.split('data=')[1]||'');
      if (/foreach\.st->\.s/.test(q)){ hits.st++; return down ? r.fulfill({ status:504, headers:H, body:'' }) : r.fulfill({ contentType:'application/json', headers:H, body:JSON.stringify(states) }); }
      if (/"ISO3166-2"="US-NC"/.test(q) && /map_to_area/.test(q)){ hits.co++; return r.fulfill({ contentType:'application/json', headers:H, body:JSON.stringify(nc) }); }
      return r.fulfill({ contentType:'application/json', headers:H, body:'{"elements":[]}' }); }
    return r.abort(); });
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/sv.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i) : ''); };
  await E(()=>__G.setup());
  ok('the layer is off until asked for', await E(()=>__G.layer())===0);
  let s=await E(()=>__G.states(true));
  ok('states ranked fewest per area first; territories and repeats left out', J(s.map(r=>r[0]))==='["WY","MT","NC","NJ"]', s);
  const ncS=s.find(r=>r[0]==='NC'), wy=s.find(r=>r[0]==='WY');
  ok('state areas come from the county outlines (NC about 136,000 km², WY about 253,000)', ncS[2]>120000 && ncS[2]<150000 && wy[2]>240000 && wy[2]<265000, [ncS, wy]);
  ok('density is devices per 1,000 km²', Math.abs(ncS[3]-500/ncS[2]*1000)<0.01, ncS);
  await E(()=>__G.states()); ok('the answer is kept: a second ask does not query again', hits.st===1, hits);
  let c=await E(()=>__G.co('NC', true));
  ok('NC counties ranked fewest first; a Virginia county on the border is left out', J(c.rows.map(r=>r[0]))==='["Hyde","Halifax","Wake","Durham"]' && c.rows.find(r=>r[0]==='Halifax')[1]===4, c);
  ok('a county without a FIPS tag is matched by name', c.rows.some(r=>r[0]==='Durham' && r[1]===90), c.rows);
  ok('…and says how many counties it could not match', c.missing===96, c.missing);
  let a=await E(()=>__G.ask('where is the least surveillance in the US?'));
  ok('Nova: the states with the fewest, the most, and the caveat', /^The states with the fewest mapped surveillance devices for their size are Wyoming, Montana, North Carolina and New Jersey\. The most: New Jersey, North Carolina, Montana\. .*may just be unmapped/.test(a), a);
  ok('…and turns the map layer on', await E(()=>__G.layer())===1);
  a=await E(()=>__G.ask('least watched counties in North Carolina'));
  ok('Nova: the counties of a state', /^In North Carolina, the counties with the fewest .* are Hyde County, Halifax County, Wake County and Durham County\./.test(a), a);
  const t=await E(()=>__G.tool({ state:'NC' })); ok('Claude tool: a state by its code', t.fewest[0].county==='Hyde' && t.fewest[0].devices===0 && /unmapped/.test(t.note), t);
  const t2=await E(()=>__G.tool({})); ok('Claude tool: the states', t2.fewest[0].state==='Wyoming' && t2.states===4, t2);
  const t3=await E(()=>__G.tool({ state:'Narnia' })); ok('an unknown state is said plainly', /don't know the state/.test(t3.error), t3);
  ok('only surveillance questions go here', await E(()=>__G.trig('where is the least surveillance'))===true && await E(()=>__G.trig('which states have the fewest licence plate readers'))===true
    && await E(()=>__G.trig('show my watched ships'))===false && await E(()=>__G.trig('where are the security cameras'))===false && await E(()=>__G.trig('how many trucks on i-40'))===false);
  await E(()=>__G.fly(39, -96, 2.5)); await p.waitForTimeout(3500);
  let m=await E(()=>__G.marks()); ok('zoomed out: the four states on the map', m.filter(x=>x.startsWith('state:')).length===4, m);
  const cd=await E(()=>__G.card()); ok('a state\'s card: devices, density, rank, caveat, its counties button', /WYOMING/.test(cd) && /3 · 0 LICENCE-PLATE READERS · 0 GUNSHOT DETECTORS/.test(cd) && /RANK 1 OF 4 STATES, FEWEST FIRST/.test(cd) && /NOBODY HAS MAPPED/.test(cd) && /RANK ITS COUNTIES/.test(cd), cd);
  await E(()=>__G.fly(35.5, -78.5, 0.12)); await p.waitForTimeout(3500);
  m=await E(()=>__G.marks()); ok('zoomed in: the counties ranked', m.filter(x=>x.startsWith('county:NC')).length===4, m);
  const ui=await E(()=>__G.ui()); ok('the panel: counties and states, fewest first', /NORTH CAROLINA: FEWEST MAPPED DEVICES FIRST/.test(ui) && /1 HYDE 0 0 0 0\.00/.test(ui) && /1 WYOMING 3 0 0/.test(ui), ui);
  ok('the state menu starts on the home state', await E(()=>__G.sel())==='NC');
  down=true; s=await E(()=>__G.states(true)); ok('Overpass down: says so and keeps the last answer', /UNAVAILABLE/.test(await E(()=>__G.st())) && s && s.length===4, [await E(()=>__G.st()), s && s.length]);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
