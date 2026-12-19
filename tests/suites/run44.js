// Suite 44: shipwrecks you can see from above (NOAA charts in the view, famous wrecks), looking close, dive videos, and Nova's routing.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/wreck.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i).slice(0, 700) : ''); };
  await E(()=>__G.setup());
  const A=q=>E(x=>__G.ask(x), q), S=()=>E(()=>__G.st());
  // routing
  const yes=[]; for (const q of ['show me shipwrecks visible from satellite', 'any shipwrecks in view', 'take me to the ss maheno', 'dive videos of the sapona', 'what famous wrecks can i see from space', 'show me the uss arizona']) yes.push([q, await E(x=>__G.h(x), q)]);
  ok('shipwreck questions go to the new handler', yes.every(x=>x[1]), yes);
  const no=[]; for (const q of ['any wrecks on i-85', 'car wreck on the highway', 'fly to arizona', 'turn off the shipwrecks', 'show me america']) no.push([q, await E(x=>__G.h(x), q)]);
  ok('…and road wrecks, places and switching it off do not', no.every(x=>!x[1]), no);
  // charted wrecks in view
  let a=await A('show me shipwrecks visible from satellite'); let s=await S();
  ok('NOAA charted wrecks you can see from above, in view: the layer goes on, the same wreck on two charts kept once', s.on && s.n===2 && /NOAA's charts show 2 wrecks in view that you can see from above, 1 of them showing above water, including the Test Hulk/.test(a), [a, s.n]);
  ok('…asked of NOAA ENC Direct with the visibility filter and the view\'s box', s.urls.some(u=>/encdirect\/enc_harbour\/MapServer\/36\/query\?where=CATWRK%20LIKE%20'%25showing%25'%20OR%20WATLEV%20IN%20\(1%2C2%2C4%2C5\)%20OR%20VALSOU%20%3C%3D%206&geometry=-76\.000,35\.500,-75\.300,36\.300/.test(u)), s.urls);
  const hull=s.list.find(x=>x.name==='Test Hulk'), shal=s.list.find(x=>!x.name);
  ok('what each wreck shows from above', hull && hull.above && hull.vis==='hull shows above water' && hull.surveyed==='1998-05' && shal && !shal.above && shal.vis==='3.2 m down', s.list);
  const cd=await E(()=>__G.card()); ok('its card: look close and dive videos for a named wreck', /LOOK CLOSE/.test(cd.L2) && /youtube\.com\/results\?search_query=Test%20Hulk%20wreck%20dive/.test(cd.L2), cd);
  const mk=await E(()=>__G.marks()); ok('on the map: charted and famous wrecks', mk.includes('CHARTED WRECK · TEST HULK') && mk.includes('SHIPWRECK · SS MAHENO') && mk.length===15, mk.length);
  // a famous wreck
  a=await A('take me to the ss maheno'); s=await S();
  ok('"take me to the SS Maheno": flies about a mile up over the photos, with its card', s.zt>1 && s.zt<2.5 && s.imagery && s.wall && /SS MAHENO/.test(s.wallT) && s.wallLinks.some(h=>/search_query=SS%20Maheno%20wreck%20dive/.test(h)) && /^Here's the SS Maheno, Fraser Island/.test(a) && /wrecked on Fraser Island in 1935/.test(a), [a, s.zt, s.wallT]);
  a=await A('dive videos of the sapona'); s=await S(); ok('"dive videos of the Sapona" opens the search in the browser', s.opened.some(u=>/search_query=SS%20Sapona%20wreck%20dive/.test(u)) && /Opening dive videos of the SS Sapona/.test(a), [a, s.opened]);
  a=await A('what famous wrecks can i see from space'); ok('the famous list, and the nearest one to you', /^Wrecks you can see from above include the SS Maheno/.test(a) && /The nearest to you is the (Sweepstakes|SS Benwood|City of Washington|SS Sapona)/.test(a), a);
  // too far out
  await E(()=>__G.alt(1.6)); a=await A('any shipwrecks in view'); ok('zoomed far out: says to zoom in, and offers the nearest famous one', /^Zoom in to a stretch of coast first/.test(a) && /say "take me to the/.test(a), a);
  await E(()=>__G.alt(1.03));
  // Claude's tool
  const t1=await E(()=>__G.tool({ action:'go', name:'peter iredale' })), t2=await E(()=>__G.tool({ action:'famous' }));
  ok('Claude\'s shipwrecks tool: go to one by name, and the famous list', t1.ok && t1.wreck==='Peter Iredale' && t2.famous.length===13, [t1.wreck, t2.famous.length]);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
