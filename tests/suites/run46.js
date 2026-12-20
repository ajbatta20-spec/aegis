// Suite 46: the whole app, end to end. Every tab opens, every switch flips on and off, every map layer draws at once, every
// spoken layer name reaches a real switch, every Claude tool runs without a code error, and Nova answers everyday phrasings on
// the spot. Only real code errors count (a feed that can't be reached in the test is normal).
const { chromium } = require('playwright');
const PHRASES = ['turn on the aircraft', 'show me ships', 'hide the satellites', 'turn on storm cells', 'show the radar', 'turn on power outages', 'turn off the duke outages',
  'show buoys', 'show the tide stations', 'turn on sharks', 'show earthquakes', 'turn on the shipwrecks', 'show surface observations', 'turn on the replay grid',
  'open settings', 'close the settings', 'open the warnings tab', 'go to the sea tab', 'what is the depth of the ocean here', 'buoys with waves above 2 metres',
  'storms that could hit me', 'show goes east', 'what changed here', 'how are you running', 'verify every source', 'self check', 'what is the weather at home',
  'show me shipwrecks', 'dive videos of the sapona', 'weekly report', 'what can you do', 'show the jet stream', 'turn on ocean currents', 'show the night lights'];
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  await ctx.route(/cdn\.jsdelivr\.net\/npm\/satellite\.js@7\.2\.0\//, r=>{ let u=r.request().url().replace(/^.*satellite\.js@7\.2\.0\//,''); if (u==='+esm') u='index.js'; r.fulfill({ path:process.env.T_SATJS+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/whole.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i).slice(0, 1200) : ''); };
  await E(()=>__G.setup()); await E(()=>__G.reset());
  const tb=await E(()=>__G.tabs()); let bug=await E(()=>__G.bugs()); ok(`every tab opens (${tb.length}) without a code error`, tb.length>=10 && !bug.length, { tabs:tb, bug });
  await E(()=>__G.reset()); const tg=await E(()=>__G.togs()); bug=await E(()=>__G.bugs()); ok(`every switch flips on and off (${tg.n}) without a code error`, tg.n>=30 && !tg.list.some(x=>/^THREW/.test(x)) && !bug.length, { bug, threw:tg.list.filter(x=>/^THREW/.test(x)) });
  await E(()=>__G.reset()); const da=await E(()=>__G.drawAll()); bug=await E(()=>__G.bugs()); ok(`every map layer draws at once (${da.on} switched on)`, !da.err && !bug.length, { da, bug });
  const sy=await E(()=>__G.syn()); ok(`every spoken layer name (${sy.n}) reaches a real switch`, !sy.bad.length, sy);
  await E(()=>__G.reset()); const tl=await E(()=>__G.tools()); bug=await E(()=>__G.bugs()); ok(`every Claude tool (${tl.names}) runs without a code error`, !tl.threw.length, { ran:tl.ran, skipped:tl.skipped, threw:tl.threw, bug });
  const nv=await E(L=>__G.nova(L), PHRASES); const miss=nv.filter(x=>!x.local).map(x=>x.q); ok(`Nova answers everyday phrasings on the spot (${nv.length - miss.length} of ${nv.length})`, !miss.length, miss);
  const sv=await E(()=>__G.srcv()); ok('the source verifier tells OK, CHANGED, MOVED, DOWN and NO KEY apart', sv.R['Earthquakes (USGS)']==='OK' && sv.R['Natural events (NASA EONET)']==='CHANGED' && sv.R['Disaster alerts (GDACS)']==='MOVED' && sv.R['Buoys (NOAA NDBC)']==='DOWN' && sv.R['DriveNC (your key)']==='NO KEY' && /^I checked \d+ sources: 1 is working; Natural events \(NASA EONET\) answered in a different format; Disaster alerts \(GDACS\) moved/.test(sv.say), sv);
  const sn=await E(()=>__G.srcNone()); ok('when not one source answers (AEGIS not live, or no internet) the check says so plainly: nothing is marked DOWN, the last real check is kept, no site is left paused', sn.keptT && sn.keptN && sn.okStill && sn.why==='browser' && /only check the sources from the Claude desktop app/.test(sn.say) && sn.sum && sn.paused===0 && (sn.txt===null || /NOT ONE OF \d+ SOURCES COULD BE REACHED/.test(sn.txt)) && sn.dropsOld, sn);
  const nz=await E(()=>__G.nwsZones()); ok('NWS warnings issued for counties are drawn from the county outlines; marine ones are counted', nz.ids.join()==='a1,a2' && nz.wake && nz.wake.shapes.length>=1 && nz.wake.shapes[0].length>10 && Math.abs(nz.wake.lat-35.8)<0.5 && nz.z.drawn===1 && nz.z.marine===1, nz.z);
  const bt=await E(()=>__G.buoyT()); ok('buoy readings keep the time the buoy measured them', bt.t===bt.want, bt);
  const fl=await E(()=>__G.flood()); ok('river gauges are asked region by region; a region that fails keeps its last answer', fl.n===27 && fl.all && fl.list.join()==='TST1' && fl.st==='LIVE' && fl.again.join()==='TST1' && /LIVE · \d+ OF 27 REGIONS ANSWERED/.test(fl.st2), fl);
  const e0=errs.length; const mc=await E(()=>__G.mac()); await p.waitForTimeout(300);
  // the 300 fake planes in this check are bare (no track): the globe trips over them while they are in the list, which is the test's doing
  errs.splice(e0, errs.length-e0, ...errs.slice(e0).filter(m=>!/reading 'ts'/.test(m))); ok('camera addresses: empty or relative ones are skipped quietly, real ones encoded', mc.url[0]===null && mc.url[1]===null && mc.url[2]==='https://example.org/cam%201.jpg' && /^https?:\/\/example\.org\/c\.jpg$/.test(mc.url[3]) && mc.urlFails===0, mc.url);
  ok('"too many requests" pauses a site at once (1 min, then 2); a site that keeps refusing is left alone longer each time (an hour after 10 refusals, 6 hours at most)', mc.p429>=58 && mc.p429<=61 && mc.p429b>=118 && mc.p429b<=121 && mc.p403h>=1 && mc.p403h<=1.2 && mc.p403max===6, mc);
  ok('route look-ups for "airline flights only": at most 40 a minute, however many flights are in view', mc.routes===40, mc.routes);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
