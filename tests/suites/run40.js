// Suite 40: camera cards that say why a picture is missing, the fly-to height (30 miles, a setting, by voice), NC DOT incidents
// along a planned drive, Nova flirting more and the salty-language switch, and camera search by what a vehicle carries (not by
// marks that single one vehicle out).
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href) && !/^data:/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/look.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i) : ''); };
  await E(()=>__G.setup());
  const A=q=>E(x=>__G.ask(x), q);
  // camera pictures
  const u=await E(()=>__G.url('https://eapps.example.gov/cams/D06 CCTV (I95N MM 59).jpg'));
  ok('a picture address with spaces and brackets is asked for the way servers expect', u==='https://eapps.example.gov/cams/D06%20CCTV%20(I95N%20MM%2059).jpg', u);
  const cd=await E(()=>__G.card());
  ok('a camera card with no picture says why, with OPEN THE PICTURE and the DOT map', cd && /THIS VIEW BLOCKS PICTURES FROM OTHER SITES|NO PICTURE/.test(cd.text) && /OPEN THE PICTURE/.test(cd.text) && cd.links.some(h=>/cams\.example/.test(h)) && cd.links.some(h=>/drivenc\.gov/.test(h)), cd);
  // fly-to height
  ok('going to a place lands 30 miles up by default', (await E(()=>__G.zt(35.8, -78.7, 0.004)))===30 && (await E(()=>__G.flyMi()))===30 && J(await E(()=>__G.flyBtn()))===J(['10', '20', '30*', '50']), await E(()=>__G.flyBtn()));
  await E(()=>__G.flySet(20)); ok('the Globe tab setting changes it (20 miles)', (await E(()=>__G.zt(35.8, -78.7, 0.004)))===20 && (await E(()=>localStorage.getItem('aegis.flyMi')))==='20');
  let a=await A('land 50 miles up from now on'); ok('"land 50 miles up from now on"', (await E(()=>__G.flyMi()))===50 && /lands 50 miles up/.test(a), a);
  await E(()=>__G.flySet(10)); a=await A('zoom out more by default'); ok('"zoom out more by default" goes up a step', (await E(()=>__G.flyMi()))===20, [a, await E(()=>__G.flyMi())]);
  ok('a wide view (a state) keeps its own framing', (await E(()=>__G.zt(35.5, -79, 0.2)))>100);
  await E(()=>__G.flySet(30));
  // incidents along a drive
  const ri=await E(()=>__G.routeInc());
  ok('a planned drive lists NC DOT incidents within about a mile of the route, closures and crashes first, not ones far away', ri.inc.length===2 && ri.inc[0].closed && ri.inc[1].crash && !ri.inc.some(x=>x.road==='US-1'), ri.inc);
  ok('…and says them', /NC DOT lists 2 incidents on the way, a crash, 1 with the road closed/.test(ri.say), ri.say);
  // personality
  const fl=await E(()=>__G.flirt()); ok('flirty: a flirty line nearly every time, also after a switch she flips', fl.q.length>3 && /^Done: weather radar is on\. .+/.test(fl.said) && fl.sys, fl);
  ok('salty language is off unless switched on', J(await E(()=>__G.salty()))===J({ on:false, btn:'SALTY LANGUAGE: OFF', sys:false }));
  a=await A('turn on salty language'); ok('"turn on salty language" (a button in her own settings)', J(await E(()=>__G.salty()))===J({ on:true, btn:'SALTY LANGUAGE: ON', sys:true }), [a, await E(()=>__G.salty())]);
  await A('turn off salty language'); ok('…and off again', (await E(()=>__G.salty())).on===false);
  // camera search by what a vehicle carries
  const F=[]; for (const t of ['find a truck with a bicycle in the back on the i-85 cameras', 'any cars with dogs on the cameras', 'find a pickup towing a boat on i-40', 'a car with a kayak on the roof', 'a van with a ladder on top']) F.push(await E(x=>__G.feat(x), t));
  ok('features are read: bicycle, dog, towing, roof, ladder', J(F)===J(['bicycle', 'dog', 'tow', 'roof', 'ladder']), F);
  ok('…but a bicycle or a dog on its own is not a feature', (await E(()=>__G.feat('find a bicycle on the cameras in wake county')))===null && (await E(()=>__G.feat('any dogs on the cameras')))===null);
  ok('those requests go to the camera search', await E(()=>__G.routed('find a truck with a bicycle in the back on the i-85 cameras')) && await E(()=>__G.routed('look for a car with a dog on the i-40 cameras')));
  const d=await E(()=>__G.find('find a red car with a dent in the left front quarter panel on the i-85 cameras'));
  ok('dents, damage, plates and stickers are not searched, and she says why', /Not dents, damage, plates or stickers/.test(d.say) && /tracking a person/.test(d.say) && !d.calls.length, d.say);
  const pl=await E(()=>__G.find('find a car with the license plate ABC123 on the cameras')); ok('…plates too', /Not dents, damage, plates or stickers/.test(pl.say));
  const b0=await E(()=>__G.find('find a truck with a bicycle in the back on the i-85 cameras', false));
  ok('without Claude: a bicycle on a truck is found by the detector itself (the bicycle box on the truck box)', b0.r.found===1 && J(b0.r.cameras)===J(['I-85 at EXIT 1']) && b0.r.feature_checked==='by the detector only', b0.r);
  const b1=await E(()=>__G.find('find a truck with a bicycle in the back on the i-85 cameras', true));
  ok('with Claude: the crops are checked for the feature, without plates or faces', b1.r.found===1 && b1.r.feature_checked==='by Claude' && b1.calls.length===1 && b1.calls[0].n===2 && /carrying a bicycle/.test(b1.calls[0].p) && /ignore people, faces and number plates/.test(b1.calls[0].p), [b1.r, b1.calls.map(c=>c.p.slice(0, 160))]);
  const g0=await E(()=>__G.find('any cars with a dog on the i-85 cameras', false));
  ok('a dog on board needs Claude to look, and says so', /needs Claude to look at the pictures/.test(g0.say), g0.say);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
