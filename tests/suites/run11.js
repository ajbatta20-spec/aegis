const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({ viewport:{ width:1400, height:900 } }); const errs=[]; await p.addInitScript(()=>{ window.__forceLive=true; });
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,300)));
  await p.goto('http://127.0.0.1:8765/s.html'); await p.waitForFunction(()=>window.__S, null, { timeout:90000 }); await p.waitForTimeout(8000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  console.log('SEC', JSON.stringify(await p.evaluate(()=>window.__S()), null, 1)); console.log('ERRORS', errs); await b.close(); })();
