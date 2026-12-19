window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; GUIDO.salty=false; return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<100 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
// camera pictures: an address written the way servers expect, and a card that says why there is no picture
__G.url = (u) => rcUrl(u);
__G.card = async () => { const c={ id:'tcam1', views:[{ url:'https://cams.example/pic%20one.jpg', on:true }], road:'I-95', name:'TEST CAMERA', st:'NC' }; RC.byId.set(c.id, c);
  const box=document.getElementById('icB'); box.innerHTML='<img data-rcimg="tcam1" alt="">'; rcCardHook(); for (let k=0; k<40 && !box.querySelector('.rcWhy'); k++) await new Promise(r=>setTimeout(r, 100));
  const w=box.querySelector('.rcWhy'); return w ? { text:w.innerText, links:[...w.querySelectorAll('a')].map(a=>a.href) } : null; };
// the fly-to height
__G.zt = (la, lo, a) => { flyTo(la, lo, a); return +((zoomTarget-1)*RE/1.609344).toFixed(2); };
__G.flyMi = () => FLY_MI;
__G.flySet = (n) => flySetMi(n);
__G.flyBtn = () => [...document.querySelectorAll('#flyMi [data-fmi]')].map(b=>b.dataset.fmi+(b.classList.contains('on') ? '*' : ''));
// incidents along a route
__G.routeInc = () => { RD.key='test'; RD.list=[
    { road:'I-40', dir:'East', type:'Vehicle Crash', sub:'Crash', desc:'two vehicles', full:false, lanes:'1', county:'Wake', lat:35.7802, lon:-78.6000, t:Date.now()-600e3, end:null },
    { road:'I-40', dir:'West', type:'Road Closure', sub:'Closed', desc:'bridge work', full:true, lanes:'all', county:'Wake', lat:35.7801, lon:-78.5000, t:Date.now()-600e3, end:null },
    { road:'US-1', dir:'North', type:'Vehicle Crash', sub:'Crash', desc:'far away', full:false, lanes:'1', county:'Lee', lat:35.40, lon:-79.10, t:Date.now()-600e3, end:null }];
  const pts=[]; for (let i=0; i<=50; i++) pts.push([35.78, -78.70+i*0.006]);
  const inc=guRouteInc(pts); const say=guRouteSay({ to:'work', fastest:{ minutes:20, miles:12, via:['I-40'], slowdowns:[] }, alternatives:[], live_traffic:false, on_route:inc }); RD.key=''; RD.list=[]; return { inc, say }; };
// personality
__G.flirt = () => { GUIDO.mood='flirty'; const r=Math.random; Math.random=()=>0.5; const q=guQuip('done'); const said=nvSaid({ ok:true, changed:true, name:'weather radar', now:true }); Math.random=r; GUIDO.mood='friendly'; return { q, said, sys:/Flirt in nearly every answer/.test(GU_MOOD_TXT.flirty) }; };
__G.salty = () => ({ on:GUIDO.salty, btn:document.getElementById('guSalty').textContent, sys:/salty language/.test(guSys()) });
// camera feature search, with the cameras, the picture and the detector stood in for
__G.feat = (t) => { const f=rcFeat(String(t).toLowerCase()); return f ? f.k : null; };
__G.routed = (t) => !!guLocal12(t);
__G.find = async (t, claude) => {
  const cv=document.createElement('canvas'); cv.width=320; cv.height=240; const x=cv.getContext('2d'); for (let i=0; i<400; i++){ x.fillStyle=`hsl(${i*37%360},60%,${30+i%50}%)`; x.fillRect((i*53)%320, (i*29)%240, 14, 10); }
  const url=cv.toDataURL('image/png'), cams=[{ id:'fc1', name:'EXIT 1', road:'I-85', views:[{ url, on:true }] }, { id:'fc2', name:'EXIT 2', road:'I-85', views:[{ url, on:true }] }];
  const keep={ rcEnsure, rcPickCams, rcImage, rcdDetect, aiS }; const calls=[];
  rcEnsure=async()=>({}); rcPickCams=()=>({ cams, where:'on I-85' }); rcImage=async c=>{ const im=new Image(); im.src=url; await im.decode(); im._c=c.id; return im; };
  rcdDetect=async im=>im._c==='fc1' ? [{ cls:7, sc:0.8, x:40, y:60, w:120, h:80 }, { cls:1, sc:0.6, x:70, y:50, w:50, h:40 }] : [{ cls:7, sc:0.9, x:150, y:90, w:110, h:70 }];
  if (claude){ const s=async (p, o)=>{ calls.push({ p, n:(o && o.images || []).length }); return { text:'2' }; }; s.limits=async()=>({ images:true }); aiS=async()=>s; } else aiS=async()=>null;
  let r; try { r=await rcFind(t); } finally { Object.assign(window, {}); rcEnsure=keep.rcEnsure; rcPickCams=keep.rcPickCams; rcImage=keep.rcImage; rcdDetect=keep.rcdDetect; aiS=keep.aiS; }
  return { r, calls, say:rcFindSay(r) }; };
