// Suite 43: units in questions, the ocean depth by the view, NOAA weatherView layers, the satellite viewer (GOES, pictures of the
// view, time-lapse, Vantor open data, save), hourly surface observations, deep-sea live, the data load, and Nova's routing.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/noaa.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i).slice(0, 600) : ''); };
  await E(()=>__G.setup()); await E(()=>__G.stub());
  const A=q=>E(x=>__G.ask(x), q);
  // units
  const U=await E(()=>__G.units(['how deep is it in meters', 'how far is that in miles', 'tell me in standard units', 'what is the temperature in celsius', 'imperial please', 'how deep is the ocean']));
  ok('the units a question is asked in: metres, miles, standard, celsius, imperial, none', J(U)===J(['metric', 'imperial', 'imperial', 'metric', 'imperial', null]), U);
  // depth by the view
  let a=await E(()=>__G.depth('how deep is the ocean at my location', -3200)); ok('the depth is read in the middle of the view', /^In the middle of the map the water is about 10,499 feet deep, 3,200 metres\.$/.test(a), a);
  a=await E(()=>__G.depth('how deep is the water here in meters', -3200)); ok('…in metres when asked in metres', /^In the middle of the map the water is about 3,200 metres deep\.$/.test(a), a);
  a=await E(()=>__G.depth('how deep is the ocean at home', 120)); ok('…and at home when asked about home (on land: its height)', /^At home it's land, about 394 feet above sea level\./.test(a), a);
  // weatherView
  await E(()=>__G.wvClick('gfsT')); await p.waitForTimeout(400); let w=await E(()=>__G.wv());
  ok('GFS temperature on the globe', w.on==='gfsT' && w.vis && w.tex===1 && w.legend, w);
  await E(()=>__G.wvClick('gfsR')); await p.waitForTimeout(400); w=await E(()=>__G.wv()); ok('one field at a time: precipitation replaces temperature', J(w.togs)===J(['gfsR']) && w.on==='gfsR', w);
  await E(()=>__G.wvStep(8)); w=await E(()=>__G.wv()); ok('stepping ahead: +24 h, at most two pictures kept', w.step===8 && /^\+24 H/.test(w.when) && w.tex<=2, w);
  ok('…the pictures come from NOAA weatherView', (await E(()=>__G.urls())).some(u=>/nnvl\.noaa\.gov\/weatherview\/images\/GFSR\/image8\.png/.test(u)));
  a=await A('show the temperature forecast for tomorrow'); w=await E(()=>__G.wv()); ok('"show the temperature forecast for tomorrow"', w.on==='gfsT' && w.step>0 && /NOAA temperature forecast for /.test(a), [a, w]);
  a=await A('turn off gfs temperature'); ok('…and off again by name', !(await E(()=>__G.wv())).on, a);
  // GOES
  let g=await E(()=>__G.goes({ sat:'GOES19', area:'se', prod:'GEOCOLOR' }));
  ok('GOES-19 East, southeast sector: the right folder, the 1200 px frames, the latest shown', /GOES19\/ABI\/SECTOR\/se\/GEOCOLOR\/$/.test(g.dir) && g.frames===30 && g.i===29 && /1200x1200\.jpg$/.test(g.img) && /GOES-19 EAST · SOUTHEAST · GEOCOLOR/.test(g.cap), g);
  g=await E(()=>__G.goes({ at:Date.UTC(2026, 11, 19, 0, 30) })); ok('a picture from a chosen time: the nearest frame', g.i===6, g);
  g=await E(()=>__G.goes({ loop:true })); await p.waitForTimeout(1500); ok('a loop plays (after its frames are fetched)', await E(()=>__G.playing()), g); ok('…and stops', await E(()=>__G.stop()));
  ok('GOES requests by voice', await E(()=>__G.h19('show goes east southeast water vapor loop')) && await E(()=>__G.h19('goes west full disk')) && !(await E(()=>__G.h19('how far it goes'))) && !(await E(()=>__G.h19('the plane goes north'))));
  // pictures of the view
  let v=await E(()=>__G.view({ src:'hlsl' }));
  ok('the latest clear Landsat picture of the view: blank days skipped', v.ok && v.date==='2026-12-12' && /LANDSAT/.test(v.source), v);
  ok('…asked of NASA GIBS with the view\'s box and the HLS Landsat layer', (await E(()=>__G.urls())).some(u=>/gibs\.earthdata\.nasa\.gov\/wms\/epsg4326\/best\/wms\.cgi\?.*LAYERS=HLS_L30_Nadir_BRDF_Adjusted_Reflectance.*BBOX=35\.6,-78\.9,36,-78\.4.*TIME=2026-12-12/.test(u)));
  v=await E(()=>__G.view({ src:'hlss', date:'2026-12-14' })); ok('a chosen date with no pass: says so', v.found===false, v);
  v=await E(()=>__G.view({ src:'hlsl', bbox:[30, -90, 40, -75] })); ok('too wide for 30 m: says to zoom in, or use VIIRS', /too wide/.test(v.error) && /VIIRS or MODIS/.test(v.error), v);
  v=await E(()=>__G.view({ src:'cdse' })); ok('Copernicus without an instance ID: says where to get one', /configuration instance ID/.test(v.error), v);
  v=await E(()=>__G.view({ src:'terra' })); ok('Terrascope: tiles stitched for the view', v.ok && (await E(()=>__G.urls())).some(u=>/wmts\.terrascope\.be\/\?service=WMTS&request=GetTile.*layer=terrascope-s2-toc-v2_tci/.test(u)), v);
  const lp=await E(()=>__G.lapse()); ok('a time-lapse of clear pictures, oldest first', lp.r.ok && lp.n===4 && lp.r.from<lp.r.to, lp);
  const sv=await E(()=>__G.save()); ok('save: the shown picture goes to the Mac as a JPEG', sv.r.ok && /\.jpg$/.test(sv.saved.name) && sv.saved.type==='image/jpeg' && sv.saved.size>100, sv);
  // Vantor
  const vt=await E(()=>__G.vantor()); ok('Vantor (Maxar) open data covering the view: the event, its pictures and the full GeoTIFFs', vt.r.events.length===1 && vt.r.events[0].id==='NC-Flooding-Test' && vt.s.ok && vt.thumbs===2 && vt.links.every(h=>/\.tif$/.test(h)), vt);
  const mo=await E(()=>__G.more()); ok('MORE SOURCES: Copernicus Browser, Worldview, EOSDA, SkyFi, Nimbo and others, for this view', mo.some(h=>/browser\.dataspace\.copernicus\.eu\/\?zoom=\d+&lat=35\.8/.test(h)) && mo.some(h=>/worldview\.earthdata\.nasa\.gov\/\?v=-78\.9/.test(h)) && mo.some(h=>/eos\.com\/landviewer/.test(h)) && mo.some(h=>/skyfi/.test(h)) && mo.some(h=>/nimbo/.test(h)), mo);
  ok('picture requests by voice', await E(()=>__G.h19('show me the latest landsat picture of this area')) && await E(()=>__G.h19('make a time-lapse of this area with sentinel')) && await E(()=>__G.h19('any maxar pictures here')));
  ok('…but not the age of the map\'s own photo', !(await E(()=>__G.h19('when was this satellite image taken'))) && !(await E(()=>__G.h19('how old is this satellite picture'))));
  // surface observations
  const sf=await E(()=>__G.sfc()); ok('surface observations for the view: coldest, warmest, windiest', sf.n===3 && sf.sum.coldest.id==='KGSO' && sf.sum.warmest.id==='KILM' && sf.sum.windiest.id==='KRDU' && /^3 weather stations report in this view\. Coldest is Greensboro at 27 degrees, warmest is Wilmington Intl at 48 degrees\. Windiest is Raleigh-Durham Intl, 12 knots gusting 22\. 1 report/.test(sf.say), sf);
  ok('…asked of the Aviation Weather Center for the view\'s box', (await E(()=>__G.urls())).some(u=>/aviationweather\.gov\/api\/data\/metar\?bbox=35\.30,-79\.20,36\.30,-78\.10&format=json/.test(u)));
  ok('surface questions by voice', await E(()=>__G.h19('where is it coldest in view')) && await E(()=>__G.h19('show me the surface observations')));
  // deep-sea live
  const ds=await E(()=>__G.dsl()); ok('deep-sea live: Okeanos Explorer status read from NOAA, research ships on the feed', ds.st.status==='In Port' && /in port in Honolulu/.test(ds.st.detail) && ds.sh.length===1 && /^NOAA's Okeanos Explorer is in port: in port in Honolulu|^NOAA's Okeanos Explorer is in port/.test(ds.say) && /OKEANOS EXPLORER: IN PORT/.test(ds.card), ds);
  ok('deep-sea questions by voice', await E(()=>__G.h19('is the okeanos explorer diving')) && await E(()=>__G.h19('show the research ships')));
  // data load
  const ld=await E(()=>__G.load()); ok('the data load: requests and data per source', ld.hosts[0].host==='cdn.star.nesdis.noaa.gov' && ld.hosts[0].requests>=2 && ld.requests>=3, ld);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
