const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; await p.addInitScript(()=>{ window.__forceLive=true; });
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/f.html'); await p.waitForFunction(()=>window.__T && window.__T.perf, null, { timeout:90000 });
  console.log('PERF', JSON.stringify(await p.evaluate(()=>__T.perf()))); console.log('PERF2', JSON.stringify(await p.evaluate(()=>__T.perf2()))); console.log('ERRORS', errs); await b.close(); })();
