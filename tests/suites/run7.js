const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[], us=[];
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  const now=Math.floor(Date.now()/1000);
  await p.route(/api\.rainviewer\.com/, r=>r.fulfill({ contentType:'application/json', headers:{'access-control-allow-origin':'*'}, body:JSON.stringify({ host:'https://tilecache.rainviewer.com', radar:{ past:[{ time:now-1200, path:'/v2/radar/a' },{ time:now-600, path:'/v2/radar/b' }] } }) }));
  await p.route(/tilecache\.rainviewer\.com/, r=>r.fulfill({ path:process.env.T_FIX+'/rv.png', contentType:'image/png', headers:{'access-control-allow-origin':'*'} }));
  await p.route(/mesonet\.agron\.iastate\.edu\/cache\/tile\.py/, r=>{ us.push(r.request().url().replace(/^.*913\//,'')); r.fulfill({ path:process.env.T_FIX+'/us.png', contentType:'image/png', headers:{'access-control-allow-origin':'*'} }); });
  p.on('console', m=>{ if (/USLOAD|RVLOAD|US radar/.test(m.text())) console.log('C', m.text()); }); p.on('requestfailed', r=>{ if (/mesonet/.test(r.url())) console.log('REQFAILED', r.failure() && r.failure().errorText); }); p.on('pageerror', e=>errs.push(String(e.stack).slice(0,300)));
  await p.goto('http://127.0.0.1:8765/wx.html'); await p.waitForFunction(()=>window.__wx, null, { timeout:90000 }); await p.waitForTimeout(6000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  console.log('start', JSON.stringify(await p.evaluate(()=>window.__wx())));
  await p.evaluate(()=>window.__go(34.0, -81.0, 0.004)); for (let i=0;i<8;i++){ await p.waitForTimeout(4000); console.log('t', i, JSON.stringify(await p.evaluate(()=>window.__wx())).slice(0,160), us.length); }
  console.log('OPACITY', await p.evaluate(()=>WXR_OP())); console.log('SC', JSON.stringify(await p.evaluate(()=>window.__wx())), 'tiles', us.length, us.slice(0,2));
  await p.screenshot({ path:'wx_sc.png' });
  await p.evaluate(()=>window.__go(51.5, -0.1, 0.004)); await p.waitForTimeout(9000);
  console.log('LONDON', JSON.stringify(await p.evaluate(()=>window.__wx())));
  console.log('ERRORS', errs); await b.close(); })();
