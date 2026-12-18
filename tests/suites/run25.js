const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); const errs=[];
  await p.addInitScript(()=>{ try { localStorage.setItem('aegis.guVoice', 'sys:Zarvox'); const ss=window.speechSynthesis; ss.getVoices=()=>[{ name:'Zarvox', lang:'en-US' }, { name:'Ava (Premium)', lang:'en-US' }]; } catch(e){} });
  await p.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await p.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.stack).slice(0,300)));
  await p.goto('http://127.0.0.1:8765/nv.html'); await p.waitForFunction(()=>window.__G, null, { timeout:90000 }); await p.waitForTimeout(7000);
  console.log('NOVA', JSON.stringify(await p.evaluate(()=>__G.chk()))); console.log('ERRORS', errs); await b.close(); })();
