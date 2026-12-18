const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 }, timezoneId:'America/New_York' }); const p=await ctx.newPage(); const errs=[]; const hits={img:0,str:0,trn:0,lbl:0};
  await p.addInitScript(()=>{ try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 30); }; } catch(e){} });
  const T=process.env.T_FIX+'/tiles/';
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>{ const u=r.request().url(); const F=f=>r.fulfill({ path:T+f, contentType:'image/png', headers:{ 'access-control-allow-origin':'*' } });
    if (/World_Imagery\/MapServer\/tile/.test(u)){ hits.img++; return F('img.png'); }
    if (/World_Street_Map\/MapServer\/tile/.test(u)){ hits.str++; return F('str.png'); }
    if (/World_Transportation\/MapServer\/tile/.test(u)){ hits.trn++; return F('trn.png'); }
    if (/World_Boundaries_and_Places\/MapServer\/tile/.test(u)){ hits.lbl++; return F('lbl.png'); }
    return r.abort(); });
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,400)));
  await p.goto('http://127.0.0.1:8765/sm.html'); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await p.waitForTimeout(6000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify, H=()=>J(hits), W=ms=>p.waitForTimeout(ms);
  console.log('SETUP', await E(()=>__G.setup()));
  await E(()=>__G.fly(0.02)); await W(5000);
  console.log('1 IMAGERY  alt', await E(()=>__G.alt()), 'px', J(await E(()=>__G.px())), J(await E(()=>__G.st())), H());
  await p.screenshot({ path:process.env.T_OUT+'/st1.png' });
  await E(()=>__G.click('streets')); await W(3500);
  console.log('2 STREETS  px', J(await E(()=>__G.px())), J(await E(()=>__G.st())), H());
  await p.screenshot({ path:process.env.T_OUT+'/st2.png' });
  console.log('3 ASK sat =>', await E(()=>__G.ask('Nova, satellite view'))); await W(3500);
  console.log('  px', J(await E(()=>__G.px())), J(await E(()=>__G.st())), H());
  console.log('4 ASK roads =>', await E(()=>__G.ask('show roads on the satellite'))); await W(3500);
  console.log('  px', J(await E(()=>__G.px())), J(await E(()=>__G.st())), H());
  await p.screenshot({ path:process.env.T_OUT+'/st3.png' });
  console.log('5 ASK hide roads =>', await E(()=>__G.ask('hide the roads'))); await W(2500); console.log('  ', J(await E(()=>__G.st())));
  await E(()=>__G.fly(2.0)); await W(5000); console.log('6 high alt', await E(()=>__G.alt()));
  console.log('  ASK street =>', await E(()=>__G.ask('show me the street map'))); await W(6000);
  console.log('  alt after', await E(()=>__G.alt()), 'px', J(await E(()=>__G.px())), J(await E(()=>__G.st())));
  console.log('7 TOOL off', J(await E(()=>__G.tool('street map', false))), 'on', J(await E(()=>__G.tool('street map', true))));
  console.log('8 night px'); await E(()=>__G.night()); await W(800); console.log('  ', J(await E(()=>__G.px())));
  console.log('9 non-intents', J(await E(()=>__G.nonint())));
  console.log('SW', await E(()=>localStorage.getItem('aegis.sw')));
  console.log('ERRORS', errs); await b.close(); })();
