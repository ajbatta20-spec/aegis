const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); const errs=[];
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,300)));
  await p.goto('http://127.0.0.1:8765/v.html'); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await p.waitForTimeout(5000);
  console.log('WAKE', JSON.stringify(await p.evaluate(()=>__G.run()), null, 1)); console.log('SPEED', JSON.stringify(await p.evaluate(()=>__G.speed())));
  console.log('ERRORS', errs); await b.close(); })();
