// Suite 47: what the Mac's screens showed. Sanctions labels by what each list really is, radar ground clutter left out of
// "the biggest storm", the buoy count, card pictures that fail, land and coastline, tagged animals near the shore, and Nova
// explaining the marks and arrows on the map.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/macfix.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i).slice(0, 900) : ''); };
  await E(()=>__G.setup());
  // sanctions
  const s=await E(()=>__G.sanc());
  ok('each OpenSanctions listing is read for what it is', J(s.kinds)===J(['sanction', 'linked', 'shadow', 'detained', 'detained', 'poi', 'none', 'warn']), s.kinds);
  ok('ringed on the globe: sanctioned and shadow fleet; port detentions only with their own switch; untagged never', J(s.off)===J([true, false, true, false]) && J(s.on)===J([true, true, true, false]), [s.off, s.on]);
  ok('ship cards say which list, and that a detention is not a sanction', /^⚠ SANCTIONED$/.test(s.heads[0]) && /DETAINED IN A PORT SAFETY INSPECTION \(NOT A SANCTION\)/.test(s.heads[1]) && /SUSPECTED SHADOW FLEET/.test(s.heads[2]) && /NO RISK TAG \(NOT A SANCTION\)/.test(s.heads[3]) && /^DETAINED IN PORT · BLACK SEA MOU DETENTION$/.test(s.txt), s);
  // clutter
  const c=await E(()=>__G.clutter());
  ok('radar ground clutter (the Mauna Kea echo) is recognised; a real storm is not', c.a===true && c.b===false, c);
  ok('…and an echo that sits on one spot poll after poll becomes clutter on the third look', J(c.c)===J([false, false, true]), c.c);
  ok('"the biggest storm" is a real one, and the status says how many echoes were left out', J(c.list)===J(['TLXA1']) && c.top==='TLX' && /1 LIKELY GROUND CLUTTER LEFT OUT/.test(c.st), c);
  let a=await E(x=>__G.ask(x), 'show me the biggest storm in the us'); ok('…and Nova goes to it, not Hawaii', !/Hawai/i.test(a) && /storm/i.test(a), a);
  // buoys
  const bs=await E(()=>__G.buoys()); ok('the buoy count, by kind', bs.total===3 && bs.moored_buoys===2 && bs.coastal_and_other_stations===1 && bs.with_waves===2 && bs.with_wind===2, bs);
  a=await E(x=>__G.ask(x), 'how many buoys are you tracking'); ok('"How many buoys are you tracking?"', /^I'm reading all 3 stations in NOAA's latest buoy report: 2 moored buoys and 1 coastal and other stations\. 2 report wind, 2 report waves/.test(a), a);
  // pictures
  const im=await E(()=>__G.img()); ok('a card picture tries Wikimedia\'s other address, and one that fails says why (no black box)', /^data:image\/gif/.test(im.first.src) && im.first.asked.filter(u=>/wikimedia/.test(u)).length===2 && /thumb\.wikimedia\.org/.test(im.first.asked.filter(u=>/wikimedia/.test(u))[1]) && /^NO PICTURE: NO PICTURE AT THAT ADDRESS \(404\)$/.test(im.second), im);
  // land and coast
  const co=await E(()=>__G.coast()); ok('land and sea from the shipped outlines: Raleigh land, the Atlantic and Pacific sea, Hawaii land', co.ready && co.raleigh===true && co.atlantic===false && co.pacific===false && co.hawaii===true, co);
  ok('distance to the nearest coast: next to Cape Hatteras a few km, out at sea tens of km', co.hatteras!=null && co.hatteras<7 && co.outer>15 && co.outer<60 && (co.mid===null || co.mid>200), co);
  // animals near shore
  const sl=await E(()=>__G.shoreList()); ok('sharks by distance from shore, closest first', sl.length===1 && sl[0].name==='Near Shark' && sl[0].km<3, sl);
  a=await E(x=>__G.shore(x), 'show me sharks within 2 miles of the shore'); ok('"Sharks within 2 miles of the shore"', /^One shark is within 2 miles of the shore\. The closest is Near Shark, a white shark, about 1.6 miles out, off the United States of America/.test(a) && /last heard from 2 days ago/.test(a) && /ringed on the map/.test(a), a);
  a=await E(x=>__G.shore(x), 'any whales within 500 feet of the coast'); ok('"Whales within 500 feet of the coast": none, the closest, and how sure', /^None of the whales/.test(a) && /The closest is Coast Whale/.test(a) && /only good to about a mile/.test(a), a);
  // what's on the map
  a=await E(([q, L])=>__G.mapAsk(q, L), ['what are the blue markers', ['wrecks']]); ok('"What are the blue markers?" with shipwrecks on', /boat-hull shapes are shipwrecks/.test(a) && /blue for shallow charted wrecks/.test(a), a);
  a=await E(([q, L])=>__G.mapAsk(q, L), ['what are those arrows pointing at', ['ocur']]); ok('"What are those arrows pointing at?" with ocean currents on', /moving streaks with arrowheads are ocean surface currents: the arrow shows which way the water flows/.test(a), a);
  const xy=await E(()=>__G.wreckXY()); ok('shipwreck marks can be clicked (they carry their place on screen)', xy.length===2 && xy.every(([x, y])=>x===120 && y===140), xy);
  const cn=await E(()=>__G.colNames()); ok('colour names for the marks', J(cn)===J(['blue', 'yellow', 'orange', 'red', 'green', 'purple', 'white']), cn);
  const R={}; for (const q of ['show me sharks within 500 feet of the shore', 'what are the blue markers', 'how many buoys are you tracking', 'whales near the coast']) R[q]=await E(x=>__G.route(x), q);
  ok('Nova sends these to the right part', R['show me sharks within 500 feet of the shore']==='guLocal22' && R['what are the blue markers']==='guLocal22' && R['how many buoys are you tracking']==='guLocal21' && R['whales near the coast']==='guLocal22', R);
  const ar=await E(()=>__G.areas());
  ok('warning areas in view by what their colour means', ar.A.length===5 && ar.A[0].means==='Winter storm, ice, freeze or cold' && ar.A[0].count===2 && ar.A[0].colour==='blue' && ar.A.some(x=>x.means==='Flight restriction (TFR)' && x.colour==='purple'), ar.A);
  ok('"what are the blue areas" / "the red highlighted areas"', /^The blue shaded areas are winter storm, ice, freeze or cold alerts \(2 in view\), from the National Weather Service\. A watch means it could happen/.test(ar.blue) && /fire weather or red flag alerts/.test(ar.red), [ar.blue, ar.red]);
  ok('the map key lists the warning colours in view', /WARNING AREAS \(SHADED\)/.test(ar.key) && /WINTER STORM, ICE, FREEZE OR COLD · 2/.test(ar.key) && /HIGH WIND · 1/.test(ar.key) && /FLIGHT RESTRICTION \(TFR\) · 1/.test(ar.key), ar.key.slice(0, 400));
  const hc=await E(()=>__G.homeCols()); ok('your home flashes red, green and blue', JSON.stringify(hc)===JSON.stringify(['#ff2b4e', '#38ff8b', '#3fa9ff']), hc);
  const ca=await E(()=>__G.camAsk()); const okR=Object.values(ca.r).every(x=>x.part==='guLocal12' && x.tool);
  ok('"find a white car with a dog on I-85" goes to the road-camera search (and Claude is offered the tool)', okR, ca.r);
  const mm=await E(()=>__G.mm()); ok('makes and models are read as a kind of vehicle', JSON.stringify(mm)===JSON.stringify([['ford explorer', 'car'], ['f-150', 'truck'], ['tesla model 3', 'car'], ['ram', 'truck'], null]), mm);
  const mr=await E(()=>__G.mmRoute()); ok('"find a gray Ford Explorer on I85" goes to the camera search, and Claude is offered the tool first', Object.values(mr).every(x=>x.part==='guLocal12' && x.tool), mr);
  const f1=await E(()=>__G.mmFind(true)); ok('…Claude checks type, colour and make and model; Nova says it is a best guess', f1.r.found===1 && f1.r.what==='gray ford explorer' && /make and model as far as you can tell/.test(f1.asked) && /a gray ford explorer/.test(f1.asked) && /best guess from small, far-off pictures/.test(f1.say), [f1.r, f1.say]);
  const vw=await E(()=>__G.viewer()); ok('click a picture: it opens large, the match outlined with a close-up, SHOW ON MAP; Esc, ✕, a click outside and Veronica\'s "close the picture" each really take it off the screen', vw.matchImg && vw.crops===1 && vw.open && /I-85 at Exit 1/.test(vw.title) && vw.zoom===1 && vw.go && /OUTLINED IN YELLOW: WHAT MATCHED/.test(vw.sub) && vw.closed && vw.xClosed && vw.bgClosed && vw.novaClosed, vw);
  const f0=await E(()=>__G.mmFind(false)); ok('…and without Claude it says it needs Claude, instead of guessing from the type alone', /needs Claude to look at the pictures/.test(f0.say), f0.say);
  const on=await E(()=>__G.oceName()); ok('tagged animals by name, close spellings too, and said honestly ("Saltarina": 13 years ago)', on.a==='tagged animal' && on.b==='tagged animal' && on.c==='guLocal22' && /^Saltarina is a blacktip shark tagged by OCEARCH, 5 ft\. Its last position was 13 years ago/.test(on.say) && /only where it was then/.test(on.say), on);
  const sr=await E(()=>__G.shoreRecent()); ok('near the shore: tags silent for over a year are left out unless asked for all time', JSON.stringify(sr.recent)===JSON.stringify(['New Shark']) && sr.ever.length===2, sr);
  const nv=await E(()=>__G.onlyNova()); ok('one guide, Nova: the old name is nowhere on screen, in the changelog or in her tools, and there is no persona picker', !nv.visible && !nv.changelog && !nv.tools && nv.persona==='nova' && nv.name==='Veronica' && !nv.picker, nv);
  const pn=await E(()=>__G.pinned()); ok('zoomed in close (camera ~320 m up), a map marker is drawn within 3 px of the ground under it (it was ~100 m up and slid when dragged)', pn.lift_m<=3 && pn.off_px!=null && pn.off_px<3, pn);
  const wn=await E(()=>__G.wreckNear()); ok('shipwrecks "within 60 miles of me": a real NOAA search around home, nearest first, honest when none or when NOAA is down; Claude gets the shipwreck tool, road wrecks keep the traffic tools', wn.tools.includes('shipwrecks') && !wn.tools.some(n=>/^traffic_/.test(n)) && wn.road.some(n=>/^traffic_/.test(n)) && !wn.road.includes('shipwrecks') && /^I searched NOAA's charts: 2 wrecks you can see from above within 60 miles of home, 2 showing above water\. The nearest is the CITY OF HOUSTON/.test(wn.said) && wn.box && Math.abs(wn.box[1]-(34.24-60*1.609344/111.2))<0.01 && /no wrecks you can see from above within 60 miles/.test(wn.none) && /didn't answer/.test(wn.down), wn);
  const cg=await E(()=>__G.claimGuard()); ok('a made-up search result is caught: sent back once (then answered with a real tool), or replaced with "can\'t check"; a normal reply is left alone', cg.fixes.calls===2 && cg.fixes.said==='Two plus two is 4.' && cg.insists.calls===2 && /can't check that one/.test(cg.insists.said) && cg.honest.calls===1, cg);
  const fn=await E(()=>__G.findNum()); ok('camera searches look at 40 cameras by default (was 12), more when asked ("check 60", "all the cameras" = 150, capped), never mistaking I-85 for 85 cameras; a setting in the Local tab', JSON.stringify(fn.r)==='[40,60,150,40,150]' && fn.sel && fn.opts.join()==='12,24,40,60,100', fn);
  const wk=await E(()=>__G.wxWeak()); ok('close-up radar leaves out returns of 10 dBZ and under (the grey static), never rain, storms, hail or debris; switch in Display', !wk.weakMissed.length && !wk.strongDropped.length && wk.dropped===2 && wk.alpha.join()==='0,255,0,255' && wk.def===false && wk.btn==='RADAR LIGHT RETURNS: HIDDEN', wk);
  // after an update Claude asks again for full access: AEGIS starts at once, says it is waiting for the OK, and goes live (one reload) when given
  { const c4=await b.newContext({ viewport:{ width:1200, height:800 } }), q=await c4.newPage();
    await q.addInitScript(()=>{ if (!sessionStorage.getItem('loads')){ try { localStorage.clear(); } catch(e){} localStorage.setItem('aegis.live', '1'); }
      sessionStorage.setItem('loads', String(+(sessionStorage.getItem('loads')||0)+1)); const T0=+(sessionStorage.getItem('t0') || (sessionStorage.setItem('t0', String(Date.now())), Date.now()));
      const api={ childProcess:{ spawn:()=>{ const L={}, p={ on:(ev, f)=>{ (L[ev]=L[ev]||[]).push(f); return p; } }; if (+sessionStorage.getItem('loads')<2) setTimeout(()=>(L.exit||[]).forEach(f=>f(0)), Math.max(500, T0+25000-Date.now())); return p; } },   /* the stand-in cannot fetch live data, so after the reload it leaves the answer pending */
        permissions:{ state:async()=>'prompt', request:async()=>({}) }, os:{ platform:async()=>'darwin', tmpdir:async()=>'/tmp' } };
      window.claude={ use:async()=>api }; });
    await c4.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href) && !/unpkg\.com/.test(u.href), r=>r.abort());
    await c4.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
    const t0=Date.now(); await q.goto('http://127.0.0.1:8765/macfix.html'); await q.waitForFunction(()=>window.__aegisStarted, null, { timeout:30000 }).catch(()=>{}); const tStart=(Date.now()-t0)/1000;
    const first=await q.evaluate(()=>({ started:!!window.__aegisStarted, btn:(document.getElementById('liveBtn')||{}).textContent||'', err:!!document.getElementById('aeBootBtns') }));
    await q.waitForTimeout(Math.max(0, 33000-(Date.now()-t0))); await q.waitForFunction(()=>window.__aegisStarted, null, { timeout:30000 }).catch(()=>{});
    const later=await q.evaluate(()=>({ loads:+sessionStorage.getItem('loads'), swap:sessionStorage.getItem('aegis.liveSwap'), started:!!window.__aegisStarted }));
    await q.waitForTimeout(5000); const loads2=await q.evaluate(()=>+sessionStorage.getItem('loads'));
    ok('Claude asking again for access: AEGIS starts within seconds, says "LIVE DATA: SAY YES IN CLAUDE", then goes live with one reload when allowed (no loop)', first.started && tStart<15 && /SAY YES IN CLAUDE/.test(first.btn) && !first.err && later.loads===2 && later.swap==='1' && later.started && loads2===2, { tStart, first, later, loads2 });
    await c4.close(); }
  const mg=await E(()=>__G.moonGo()); ok('"fly me to the Moon" (and "take me", "zip me"): Veronica flies you there and says so; "when is the moon rise" is not a trip; Claude\'s go-to tool goes to the Moon', mg['fly me to the moon'].moon && mg['take me to the moon'].moon && mg['Veronica, can you zip me to the moon please'].moon && /moon/i.test(mg['fly me to the moon'].said) && !mg['when is the moon rise tonight'].moon && mg.tool.moon && mg.tool.flew==='the Moon', mg);
  const sp=await E(()=>__G.skyPick()); ok('Hubble pictures are of the sky, not NASA conferences, briefings, tours or celebrations', JSON.stringify(sp.hubble)===JSON.stringify(['Hubble Spies a Spiral Galaxy', 'Hubble Captures a Stellar Nursery', 'Ring Nebula']) && JSON.stringify(sp.mars)===JSON.stringify(['Perseverance Selfie at Jezero']), sp);
  const tq=await E(()=>__G.tileQ()); ok('map tiles: kept ones come from this Mac, the rest download 12 at a time, ones the view moved past are skipped', tq.fromDisk && tq.sizes.every(n=>n<=12) && tq.fetched===27 && tq.skipped.every(x=>x===null) && tq.rest && tq.key, tq);
  const pm=await E(()=>__G.prMove()); ok('lighter drawing while moving: half the pixels during a move, full sharpness after; SHARP WHILE MOVING keeps it sharp', pm.still===2 && pm.moving===1 && pm.after===2 && pm.sharp===2 && pm.tog, pm);
  const ws=await E(()=>__G.wallSize()); ok('camera pictures on the wall are big (columns at least 300 px wide)', ws.colW>=300 && ws.ww>=1000, ws);
  const hg=await E(()=>__G.hubbleGo()); ok('"show me the Hubble pictures": the newest real Hubble pictures from NASA Science\'s Hubble gallery, no artwork, wallpapers, premieres or briefings', /^https:\/\/science\.nasa\.gov\/wp-json\/wp\/v2\/media\?search=hubble/.test(hg.asked) && JSON.stringify(hg.shown.items)===JSON.stringify(['Heart of the Orion Nebula, Hubble', 'Hubble Image of Spiral Galaxy ESO 480-G11', 'Closeup of the Whirlpool Galaxy, Messier 51', 'The Penguin and the Egg – Arp142', 'Butterfly Emerges from Stellar Demise in Planetary Nebula NGC 6302', 'Stars Bursting to Life in Chaotic Carina Nebula']) && /NASA SCIENCE \(HUBBLE GALLERY\)/.test(hg.shown.note), hg);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
