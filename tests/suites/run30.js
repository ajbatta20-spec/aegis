const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); let pass=0, fail=0; const J=JSON.stringify; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i) : ''); };
  const page=async(url, init, store, arg)=>{ const ctx=await b.newContext({ viewport:{ width:1300, height:850 } }); const p=await ctx.newPage(); const errs=[];
    await p.addInitScript(init||(()=>{})); if (store) await p.addInitScript(store, arg);
    await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
    await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
    p.on('pageerror', e=>errs.push(String(e.message).slice(0, 100))); p.on('dialog', d=>d.accept());
    await p.goto('http://127.0.0.1:8765/'+url); return { p, ctx, errs }; };
  const asDev=(plat, touch)=>new Function(`Object.defineProperty(navigator,'webdriver',{get:()=>false}); Object.defineProperty(navigator,'platform',{get:()=>'${plat}'}); Object.defineProperty(navigator,'maxTouchPoints',{get:()=>${touch||0}}); try{ Object.defineProperty(navigator,'userAgentData',{get:()=>undefined}); }catch(e){}`);
  // 1. the Dell
  let { p, ctx } = await page('lk.html', asDev('Win32'), ()=>{ if (!sessionStorage.getItem('s')){ localStorage.setItem('aegis.home', '{"lat":1,"lon":2}'); localStorage.setItem('aegis.guMem', '{}'); localStorage.setItem('other.app', 'keep'); sessionStorage.setItem('s', '1'); } });
  await p.waitForTimeout(5000);
  let st=await p.evaluate(()=>({ lock:!!document.getElementById('aeLock'), started:!!window.__aegisStarted, txt:(document.getElementById('aeLock')||{}).innerText||'' }));
  ok('Windows (the Dell): lock screen shown, app does not start', st.lock && !st.started, { lock:st.lock, started:st.started });
  ok('lock screen names the device', /Win32/.test(st.txt) && /LOCKED TO YOUR MAC/.test(st.txt));
  await p.click('#aeLockErase'); await p.waitForTimeout(300);
  const left=await p.evaluate(()=>({ aegis:Object.keys(localStorage).filter(k=>/^aegis\./.test(k)), other:localStorage.getItem('other.app'), msg:document.getElementById('aeLockMsg').textContent }));
  ok('erase removes every AEGIS item on that device and nothing else', left.aegis.length===0 && left.other==='keep', left); await ctx.close();
  // 2. an iPad / phone
  ({ p, ctx } = await page('lk.html', asDev('MacIntel', 5))); await p.waitForTimeout(3000);
  ok('iPad reporting as a Mac: still locked', await p.evaluate(()=>!!document.getElementById('aeLock'))); await ctx.close();
  ({ p, ctx } = await page('lk.html', asDev('iPhone', 5))); await p.waitForTimeout(3000);
  ok('iPhone: locked', await p.evaluate(()=>!!document.getElementById('aeLock'))); await ctx.close();
  // 3. the Mac
  let errs; ({ p, ctx, errs } = await page('lk.html', asDev('MacIntel'))); await p.waitForFunction(()=>window.__aegisStarted, null, { timeout:60000 }).catch(()=>{});
  st=await p.evaluate(()=>({ lock:!!document.getElementById('aeLock'), started:!!window.__aegisStarted, safe:!!document.getElementById('aeSafe'), boot:localStorage.getItem('aegis.boot') }));
  ok('Mac: starts normally, no lock, no safe mode', !st.lock && st.started && !st.safe, st);
  ok('Mac: the start is recorded as finished', /"inProgress":false/.test(st.boot), st.boot);
  const bg=await p.evaluate(()=>__G.bg()); ok('background error captured; a feed not answering is ignored', /background boom/.test(bg['background task']||'') && !/fetch/i.test(bg['background task']||''), bg);
  ok('Mac: no uncaught errors except the two planted ones', errs.every(e=>/background boom|Failed to fetch/.test(e)), errs); await ctx.close();
  // 4. two starts that never finished -> safe mode
  ({ p, ctx } = await page('lk.html', null, ()=>{ if (!sessionStorage.getItem('s')){ localStorage.setItem('aegis.boot', JSON.stringify({ inProgress:true, fails:1, err:true })); localStorage.setItem('aegis.sw', JSON.stringify({ v:1, layers:{ grid:0 }, intel:{}, disp:{} })); sessionStorage.setItem('s', '1'); } }));
  await p.waitForFunction(()=>window.__aegisStarted, null, { timeout:60000 }).catch(()=>{}); await p.waitForTimeout(1500);
  st=await p.evaluate(()=>({ safe:!!document.getElementById('aeSafe'), txt:(document.getElementById('aeSafe')||{}).innerText||'', grid:__G.grid(), nova:GUIDO_ON() }).catch ? null : null).catch(()=>null);
  st=await p.evaluate(()=>({ safe:!!document.getElementById('aeSafe'), txt:(document.getElementById('aeSafe')||{}).innerText||'', grid:__G.grid(), saved:JSON.parse(localStorage.getItem('aegis.sw')||'{}') }));
  ok('two unfinished starts: safe mode banner', st.safe && /did not finish/.test(st.txt), st.txt);
  ok('safe mode ignores saved switches but keeps them stored', st.grid===1 && st.saved.layers.grid===0, { grid:st.grid, saved:st.saved.layers });
  await Promise.all([p.waitForNavigation({ timeout:30000 }).catch(()=>{}), p.click('#aeSafeX')]); await p.waitForFunction(()=>window.__aegisStarted, null, { timeout:60000 }).catch(()=>{}); await p.waitForTimeout(1500);
  st=await p.evaluate(()=>({ safe:!!document.getElementById('aeSafe'), grid:__G.grid() }));
  ok('exit safe mode: normal start with saved switches back', !st.safe && st.grid===0, st); await ctx.close();
  // 4b. what counts as a start that failed: an error, or two and a half minutes without finishing. A start reloaded while it was still working does not
  { const run=async rec=>{ const { p, ctx }=await page('lk.html', null, r=>{ if (!sessionStorage.getItem('s')){ localStorage.setItem('aegis.boot', JSON.stringify(r)); sessionStorage.setItem('s', '1'); } }, rec); await p.waitForFunction(()=>window.__aegisStarted, null, { timeout:60000 }).catch(()=>{}); await p.waitForTimeout(800);
      const r=await p.evaluate(()=>({ safe:!!document.getElementById('aeSafe'), boot:JSON.parse(localStorage.getItem('aegis.boot')||'{}') })); await ctx.close(); return r; };
    const a=await run({ inProgress:true, fails:1, t:Date.now()-20000 }); ok('a start that was reloaded while still working (no error, 20 seconds in) is not counted as failed: no safe mode', a.safe===false && a.boot.inProgress===false, a);
    const b=await run({ inProgress:true, fails:1, t:Date.now()-400e3, hb:Date.now()-200e3 }); ok('a start that ran over two and a half minutes without finishing is counted: safe mode', b.safe===true, b);
    const c=await run({ inProgress:true, fails:0, soft:3, t:Date.now()-5000 }); ok('four unfinished starts in a row, even with no error seen, still lead to safe mode', c.safe===true, c); }
  // 4c. the access prompt left waiting: the start is slow, not failed. The start guard's 15-second ticks are run 100 times faster here
  { const fast=()=>{ const si=window.setInterval; window.setInterval=function(f, ms){ const a=[].slice.call(arguments, 2); return si.apply(window, [f, ms===15000 ? 150 : ms].concat(a)); }; };
    const hang=()=>{ const si=window.setInterval; window.setInterval=function(f, ms){ const a=[].slice.call(arguments, 2); return si.apply(window, [f, ms===15000 ? 600 : ms].concat(a)); };   /* 25 times faster; the app starts slow timers up to 3.75 s late, so the waits below allow for that */
      try { sessionStorage.setItem('aegis.reload', '1'); } catch(e){} window.claude={ use:()=>new Promise(()=>{}) }; };   /* the start that follows pressing ALLOW: AEGIS has reloaded itself and is waiting, up to a minute, for Claude's desktop bridge, which is slow to answer */
    let { p, ctx }=await page('lk.html', null, hang); await p.waitForFunction(()=>window.__modT0, null, { timeout:60000 }); await p.waitForTimeout(5200);
    let v=await p.evaluate(()=>({ started:!!window.__aegisStarted, log:document.getElementById('bootlog').textContent, btns:!!document.getElementById('aeBootBtns'), boot:JSON.parse(localStorage.getItem('aegis.boot')||'{}') }));
    ok('waiting on Claude past 30 seconds after an update (the reload that follows ALLOW): no error, it says it is still starting', !v.started && /STILL STARTING\. IF CLAUDE IS ASKING FOR ACCESS, PRESS ALLOW/.test(v.log) && !/ERROR/.test(v.log) && !v.btns && !v.boot.err, { log:v.log.slice(-160), btns:v.btns, boot:v.boot });
    await p.waitForTimeout(7000); v=await p.evaluate(()=>({ log:document.getElementById('bootlog').textContent, btns:!!document.getElementById('aeBootBtns'), boot:JSON.parse(localStorage.getItem('aegis.boot')||'{}') }));
    ok('…only after three minutes is it called stuck, with the buttons to try again', /more than three minutes/.test(v.log) && v.btns && v.boot.err===true, { log:v.log.slice(-120), btns:v.btns }); await ctx.close();
    ({ p, ctx }=await page('lk.html', fast, null)); await p.unroute(/unpkg\.com\/three@0\.160\.0\//); await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>r.abort()); await p.reload(); await p.waitForTimeout(5000);
    v=await p.evaluate(()=>({ mod:!!window.__modT0, log:document.getElementById('bootlog').textContent, btns:!!document.getElementById('aeBootBtns') }));
    ok('the 3D engine really not loading is still reported as that', !v.mod && /RENDER CORE FAILED TO LOAD/.test(v.log) && /3D engine did not load/.test(v.log) && v.btns, { log:v.log.slice(-160), btns:v.btns }); await ctx.close(); }
  // 5. a crash while starting -> error screen with a way out
  ({ p, ctx } = await page('lkboom.html')); await p.waitForTimeout(4000);
  st=await p.evaluate(()=>({ btns:[...document.querySelectorAll('#aeBootBtns button')].map(b=>b.textContent), log:(document.getElementById('bootlog')||{}).textContent||'' }));
  ok('crash while starting: error shown with TRY AGAIN / SAFE MODE / COPY', st.btns.length===3 && /planted start-up crash/.test(st.log), st);
  await Promise.all([p.waitForNavigation({ timeout:30000 }).catch(()=>{}), p.click('text=START IN SAFE MODE')]); await p.waitForTimeout(800);
  ok('safe-mode button sets safe mode for the next start', await p.evaluate(()=>localStorage.getItem('aegis.safeMode')==='1')); await ctx.close();
  // 6. Nova
  ({ p, ctx } = await page('lk.html')); await p.waitForFunction(()=>window.__aegisStarted, null, { timeout:60000 }).catch(()=>{}); await p.waitForTimeout(1500);
  const said=await p.evaluate(()=>__G.ask('Nova, exit safe mode')); ok('Nova: exit safe mode when not in it', /not in safe mode/.test(said), said); await ctx.close();
  ({ p, ctx } = await page('lk.html')); await p.waitForFunction(()=>window.__aegisStarted, null, { timeout:60000 }).catch(()=>{}); await p.waitForTimeout(1000);
  const lt=await p.evaluate(()=>__G.linkTest());
  ok('a javascript: link from a feed does not run', lt.pwn===0, lt);
  ok('javascript: and data: pop-ups refused, web pop-ups still allowed', lt.js===null && lt.data===null && lt.httpsOpened, lt);
  ok('blocked attempts recorded for the self-check', lt.err.includes('blocked link') && lt.err.includes('blocked pop-up'), lt.err); await ctx.close();
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
