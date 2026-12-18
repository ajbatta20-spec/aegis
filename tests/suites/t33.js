window.__G = {};
__G.txt = (root) => { const out={}; let small=[]; for (const el of (root||document.getElementById('left')).querySelectorAll('*')){ if (!el.getClientRects().length) continue;
    if (![...el.childNodes].some(n=>n.nodeType===3 && n.textContent.trim())) continue; const cs=getComputedStyle(el); if (cs.visibility==='hidden') continue;
    const f=parseFloat(cs.fontSize); out[f]=(out[f]||0)+1; if (f<13) small.push(el.tagName+'.'+el.className+'#'+el.id+':'+f+':'+el.textContent.trim().slice(0,30)); }
  return { sizes:out, small:small.slice(0,8) }; };
__G.tab = async (t) => { menuGo(t); await new Promise(r=>setTimeout(r, 250)); return __G.txt(); };
__G.togs = () => { const ts=[...document.querySelectorAll('#left .tog, #left .swB')]; return { n:ts.length, miss:ts.filter(t=>!t.dataset.desc).map(t=>t.textContent.trim()), inText:ts.filter(t=>t.dataset.desc && t.textContent.includes(t.dataset.desc)).length,
  after:getComputedStyle(ts[0], '::after').content, before:getComputedStyle(ts[0], '::before').backgroundImage }; };
__G.layer = (n, on) => guLayer(n, on);
__G.view = (m) => { viewSet(m); return { body:document.body.classList.contains('vBasic'), saved:localStorage.getItem('aegis.view') }; };
__G.secVis = (title) => { const s=[...document.querySelectorAll('#left .sec[data-tab]')].find(x=>secTitle(x).toUpperCase().includes(title)); return s ? !!s.getClientRects().length : null; };
__G.intro = () => { const e=document.getElementById('tabIntro'); return { on:e.classList.contains('on'), name:e.querySelector('b').textContent, p:e.querySelector('p').textContent, more:e.querySelector('.xpN').textContent, btn:!!e.querySelector('.xpN button') }; };
__G.showThem = () => { document.querySelector('#tabIntro .xpN button').click(); return VIEW.mode; };
__G.openSec = (tab, title) => { const s=[...document.querySelectorAll(`#left .sec[data-tab="${tab}"]`)].find(x=>secTitle(x).toUpperCase().includes(title)); menuGo(tab, s); return !!s; };
__G.keys = () => { const h=document.getElementById('hint'), b=document.getElementById('keysBtn'), p=document.getElementById('keysPop'); const hid=getComputedStyle(h).display==='none';
  b.click(); const open=!p.hidden, rows=p.querySelectorAll('div').length, kb=p.querySelectorAll('kbd').length; document.dispatchEvent(new KeyboardEvent('keydown', { key:'Escape' })); window.dispatchEvent(new KeyboardEvent('keydown', { key:'Escape' })); return { hid, open, rows, kb, closed:p.hidden }; };
__G.cl = () => { clRender(); const c=[...document.querySelectorAll('#clOut .clCard')]; return { n:c.length, want:CHANGELOG.length, latest:c[0] && /LATEST/.test(c[0].querySelector('h4').textContent), items:c[0] ? c[0].querySelectorAll('li').length : 0, first:CHANGELOG[0].items.length }; };
__G.bottom = () => { const r=e=>e.getBoundingClientRect(), hit=(a, b)=>a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom;
  const L=[document.getElementById('ltLbl'), document.getElementById('elevLbl')]; L.forEach(e=>{ e.hidden=false; e.textContent='A LONG STATUS LINE THAT SAYS SOMETHING IS LOADING · RETRYING IN 2 MIN AND MORE AND MORE TEXT'; });
  const rp=document.getElementById('replay'); const out={ replay:!!rp.getClientRects().length, overlap:L.map(e=>rp.getClientRects().length ? hit(r(e), r(rp)) : false), each:hit(r(L[0]), r(L[1])) }; return out; };
__G.nova = () => __G.txt(document.getElementById('guBody'));
