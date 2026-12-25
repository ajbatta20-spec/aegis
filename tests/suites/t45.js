window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; GUIDO.salty=false; setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<150 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
// 1. quiet failures
__G.quiet = () => { QF('test part', new TypeError('boom')); QF('test part', new Error('boom again')); const src=document.documentElement.outerHTML; return { list:hsQuiet(10), sites:(src.match(/self\.QF\?\.\('/g) || []).length }; };
// 2. the scheduler
__G.sched = async () => { const out={}; let n=0; const id=setInterval(()=>{ n++; }, 100); await new Promise(r=>setTimeout(r, 650)); for (let k=0; k<40 && n<2; k++) await new Promise(r=>setTimeout(r, 200));   /* the test machine draws slowly and can be busy for a second or two just after start: give the timer time to run twice */ out.ran=n; const rec=__SCH.tasks.get(id); out.rec={ n:rec.n, name:rec.name };
  const d=Object.getOwnPropertyDescriptor(Document.prototype, 'hidden'); Object.defineProperty(document, 'hidden', { configurable:true, get:()=>true }); const n0=n; await new Promise(r=>setTimeout(r, 450)); out.hiddenRan=n-n0; out.skipped=rec.skip; delete document.hidden;
  clearInterval(id); const n1=n; await new Promise(r=>setTimeout(r, 300)); out.afterClear=n-n1; out.gone=!__SCH.tasks.has(id);
  const id2=setInterval(()=>{}, 60000); out.slowStaggered=!!__SCH.tasks.get(id2).wait; clearInterval(id2); out.total=__SCH.tasks.size; return out; };
// 3. the network layer
__G.jx = async () => { const o={}; DESK_BRK.delete('api.open-meteo.com');   /* the app's own refused requests may have paused this host already */ const u='https://api.open-meteo.com/v1/elevation?latitude=1.23&longitude=4.56';
  const [a, b]=await Promise.all([getJx(u, 10), getJx(u, 10)]); o.same=JSON.stringify(a)===JSON.stringify(b); o.distinct=a!==b; o.shared=HS.shared;
  const c=await getJx(u, 10); o.kept=JX_LOG.filter(x=>x.how==='kept').length; o.c=c;
  const f='https://api.open-meteo.com/v1/forecast?latitude=9&longitude=9&current=temperature_2m'; o.f1=await getJx(f, 10); window.__fail500=true; o.f2=await getJx(f, 10); window.__fail500=false; o.stale=JX_STALE.has('api.open-meteo.com');
  o.bk=await getJx('https://api.adsb.lol/v2/point/35.000/-78.000/60', 10); o.backups=JX_BACKUP.n; o.backupLast=JX_BACKUP.last;
  const errs=[]; for (let k=0; k<5; k++){ try { await getJx('https://dead.example.org/x.json?'+k, 5); } catch(e){ errs.push(String(e.message)); } } o.errs=errs; o.paused=(DESK_BRK.get('dead.example.org') || {}).until>Date.now();
  return o; };
// Nothing but localhost answers in these tests, so the longer a slow machine takes, the more real sources fail and crowd the test's own
// out of the short lists she reads. Only the test's own failures are left standing before each look.
__G.own = () => { for (const h of [...DESK_BRK.keys()]) if (h!=='dead.example.org') DESK_BRK.delete(h); for (const k of [...(window.__QF || new Map()).keys()]) if (k!=='test part') window.__QF.delete(k); return DESK_BRK.size; };
__G.panel = () => { const d=document.createElement('div'); d.innerHTML=hsHTML(); return d.textContent; };
__G.rp = () => ({ play:!!RP.play, k:RP.k });
__G.self = async () => { const r=await guSelfCheck(); return { r:{ q:r.quiet_failures.length, p:r.paused_sources, sc:r.saved_copies, fps:r.speed.frames_per_s }, say:guSelfCheckSay(r) }; };
// 4. data age on cards
__G.cardAge = (age, type) => { card.m={ type:type || 'zzz', item:{ lat:35, lon:-78, ts:Date.now()-age }, title:'TEST ITEM', col:'#3fd0ff', icon:'•', sub:'' }; renderCard(); return { html:$('icB').innerHTML, stale:$('icard').classList.contains('stale') }; };
__G.tool = async (n, i) => { const T=[...GU_TOOLS, ...GU_TOOLS2].find(t=>t.name===n); return T.execute(i||{}); };
// 5. the router
__G.route = q => { const L=nvRouteList(), hits=[]; for (const h of L){ let r=null; try { r=h.f(q); } catch(e){} if (r) hits.push(h.n); } const n0=HS.conf.length; nvRoute(q); return { hits, conf:HS.conf.length>n0 ? HS.conf[HS.conf.length-1].chose : (hits[0] || null) }; };
__G.tie = async () => { const a=guLocal20, b=guLocal19; guLocal20=q=>/frobnicate/.test(q) ? ()=>guSay('Picked A.') : null; guLocal19=q=>/frobnicate/.test(q) ? ()=>guSay('Picked B.') : null;
  try { const s1=await __G.ask('frobnicate the shipwrecks from goes east'); const s2=await __G.ask('the second one'); return [s1, s2]; } finally { guLocal20=a; guLocal19=b; } };
// 6. replay and what changed
__G.seed = () => { const now=Date.now(), hr=Math.floor(now/3600e3)*3600e3, k=ahKey(35.5, -78.5); AH.h=[]; for (let i=30; i>=1; i--) AH.h.push({ t:hr-i*3600e3, c:{ [k]:[20+i%3, 1, 4, 0, 2, 0] } }); AH.d=[]; for (let i=1; i<=5; i++) AH.d.push({ t:Math.floor(now/864e5)*864e5-i*864e5, c:{ [k]:[20, 1, 4, 0, 2, 0] }, n:24 });
  svBBox=()=>[34.8, -79.4, 36.6, -77.6]; ahNow=()=>({ [k]:[44, 1, 4, 0, 2, 0] }); return AH.h.length; };
__G.replay = () => { const t=document.querySelector('.tog[data-l="replay"]'); if (!state.layers.replay) t.click(); rpSet(5); const M=[]; let err=null; try { drawReplay(M); } catch(e){ err=String(e); } return { on:!!state.layers.replay, when:$('rpWhen').textContent, stat:$('rpStat').textContent, err, max:$('rpRange').max }; };
// 7. the detector's own thread
__G.det = async () => { try { await rcdLoad(); const cv=document.createElement('canvas'); cv.width=320; cv.height=240; const x=cv.getContext('2d'); x.fillStyle='#777'; x.fillRect(0, 0, 320, 240); const im=new Image(); im.src=cv.toDataURL(); await im.decode();
  const r=await rcdDetect(im); return { mode:RCW.mode, ok:true, n:Array.isArray(r) ? r.length : (r && r.boxes ? r.boxes.length : -1) }; } catch(e){ return { mode:RCW.mode, err:String(e && e.message || e) }; } };
// 8. stars from their own file
__G.stars = () => { let n=0; scene.traverse(o=>{ if (o.isPoints && o.material && o.material.sizeAttenuation===false && o.geometry.attributes.position) n+=o.geometry.attributes.position.count; }); return { n, fetched:performance.getEntriesByType('resource').some(e=>/data\/stars\.json/.test(e.name)), inline:/const HYG_STARS = \[/.test(document.documentElement.outerHTML) }; };
// 9. the week, for the weekly report
__G.week = () => { hsPerfTick(); const W=hsWeek(); let html=''; try { const D=wkData(); if (D) html=wkHTML(D); } catch(e){ html='ERR '+e; } return { W, has:/AEGIS itself this week/.test(html), html:html.length }; };
// 10. USGS down: GDACS's quakes stand in
__G.gdacs = async () => { const dj=deskJSON; deskJSON=async u=>{ if (/earthquake\.usgs\.gov/.test(u)) throw new Error('HTTP 503'); if (/eonet/.test(u)) return { events:[] }; if (/gdacs/.test(u)) return { features:[{ properties:{ eventtype:'EQ', eventid:1, alertlevel:'Green', name:'M 5.1 TEST QUAKE', country:'TESTLAND' }, geometry:{ coordinates:[10, 20] } }] }; throw new Error('no'); };
  try { deskCache.clear(); const r=await deskEvents(); const L=Array.isArray(r) ? r : (r && r.events) || []; return L.filter(e=>e.kind==='quake').map(e=>e.src+':'+e.title); } finally { deskJSON=dj; } };
