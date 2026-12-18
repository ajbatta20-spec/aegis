const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 }, timezoneId:'America/New_York' }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { if (!sessionStorage.getItem('x')){ localStorage.clear(); sessionStorage.setItem('x','1'); } } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 30); }; } catch(e){} });
  const T=process.env.T_FIX+'/tiles/'; let meta=0;
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>{ const u=r.request().url(); const F=f=>r.fulfill({ path:T+f, contentType:'image/png', headers:{ 'access-control-allow-origin':'*' } });
    if (/World_Imagery_Metadata\/MapServer\/identify/.test(u)){ meta++; return r.fulfill({ contentType:'application/json', headers:{ 'access-control-allow-origin':'*' }, body:JSON.stringify({ results:[
      { layerId:3, layerName:'Imagery 13-19', attributes:{ OBJECTID:'1', SRC_DATE:'20230415', SRC_RES:'0.3', SRC_ACC:'5', SRC_DESC:'WV03', NICE_NAME:'Maxar', MinMapLevel:'13', MaxMapLevel:'19' } },
      { layerId:9, layerName:'Imagery 0-12', attributes:{ OBJECTID:'2', SRC_DATE:'20190601', SRC_RES:'15', SRC_DESC:'Landsat 8', NICE_NAME:'USGS', MinMapLevel:'0', MaxMapLevel:'12' } } ] }) }); }
    if (/World_Imagery\/MapServer\/tile/.test(u)) return F('img.png'); if (/MapServer\/tile/.test(u)) return F('lbl.png');
    return r.abort(); });
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,400)));
  await p.goto('http://127.0.0.1:8765/nv2.html'); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await p.waitForTimeout(6000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify, W=ms=>p.waitForTimeout(ms), A=async q=>console.log('ASK', J(q), '=>', await E(q=>__G.ask(q), q));
  console.log('SETUP', J(await E(()=>__G.setup())));
  console.log('TRIP', J(await E(()=>__G.trip())), 'goHome->', J(await E(()=>__G.goHome())));
  await A('Nova, set my home to Pittsboro NC'); console.log('  ', J(await E(()=>__G.h())), 'goHome->', J(await E(()=>__G.goHome())));
  console.log('QUIPS', J(await E(()=>__G.quips())), 'SYS', J(await E(()=>__G.sys())));
  await A('hey nova'); await A('good morning nova'); await A('call me captain awesome'); await A('what do you call me'); await A('call me big poppa');
  await E(()=>__G.fly(0.02)); await W(5000); await A('when was this satellite image taken?'); await W(3500); console.log('CREDIT', await E(()=>__G.credit()));
  await E(()=>__G.fly(0.001)); await W(6000); await A('how old is the satellite picture'); console.log('META calls', meta);
  console.log('SHIP', J(await E(()=>__G.ship()))); console.log('DBG', J(await E(()=>__G.dbg2())));
  await A('what is that ship carrying?'); await A('where is it headed'); await A('tell me about the ship gulf spirit'); console.log('  sel', await E(()=>__G.sel()));
  await A('tell me about the ship nonexistent'); console.log('NON', J(await E(()=>__G.non())));
  await p.reload(); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await W(3000); console.log('RELOAD', J(await E(()=>__G.rl())));
  console.log('ERRORS', errs); await b.close(); })();
