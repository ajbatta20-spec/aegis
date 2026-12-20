window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; window.open=()=>null; return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<200 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.route = q => { const L=nvRouteList(); for (const h of L){ let r=null; try { r=h.f(q); } catch(e){} if (r) return h.n; } return null; };
// sanctions: what each listing really is
__G.sanc = () => { const row=(risk, ds)=>['TEST SHIP', '9000001', '', risk, 'pa', ds, 'https://www.opensanctions.org/entities/x'];
  const kinds=['sanction', 'sanction.linked', 'mare.shadow;poi', 'mare.detained', 'mare.detained;reg.warn', 'poi', '', 'reg.warn'].map(r=>sancKind(row(r)));
  SANC.byImo.clear(); SANC.byMmsi.clear(); const rows={ '1':row('sanction', 'us_ofac_sdn'), '2':row('mare.detained', 'black_sea_mou_detention'), '3':row('mare.shadow;poi', 'ua_war_sanctions'), '4':row('', 'other') };
  for (const [k, r] of Object.entries(rows)){ r[1]='900000'+k; SANC.byImo.set(r[1], r); }
  const ship=k=>({ kind:'sea', imo:'900000'+k, mmsi:'1'+k });
  const was=state.intel.sancdet; state.intel.sancdet=false; const off=['1', '2', '3', '4'].map(k=>!!sancOf(ship(k))); state.intel.sancdet=true; const on=['1', '2', '3', '4'].map(k=>!!sancOf(ship(k))); state.intel.sancdet=was;
  const heads=['1', '2', '3', '4'].map(k=>{ const d=document.createElement('div'); d.innerHTML=sancHTML(ship(k)); return d.querySelector('b').textContent; });
  return { kinds, off, on, heads, txt:sancTxt(rows['2']) }; };
// radar ground clutter
__G.clutter = async () => { const now=Date.now(); SC_FIX.length=0;
  const hkm={ kt:2, top:8.5, vil:3, dbz:51, lat:19.586, lon:-155.54 }, real={ kt:28, top:42, vil:48, dbz:63, lat:35.2, lon:-97.5 }, slow={ kt:1, top:30, vil:25, dbz:55, lat:40, lon:-100 };
  const a=scClutter(hkm, now), b=scClutter(real, now), c1=scClutter(slow, now), c2=scClutter(slow, now+3*60e3), c3=scClutter(slow, now+6*60e3);
  SC_FIX.length=0; const g0=getJx, iso=new Date().toISOString(); getJx=async u=>{ if (/nexrad_attr/.test(u)) return { features:[
    { properties:{ nexrad:'HKM', storm_id:'Q0', range:64, tvs:'TVS', meso:'9', posh:0, poh:0, max_size:0, vil:3, max_dbz:51, max_dbz_height:5, top:8.5, drct:290, sknt:2, valid:iso }, geometry:{ coordinates:[-155.54, 19.586] } },
    { properties:{ nexrad:'TLX', storm_id:'A1', range:40, tvs:'NONE', meso:'3', posh:40, poh:80, max_size:1.5, vil:52, max_dbz:62, max_dbz_height:20, top:44, drct:240, sknt:30, valid:iso }, geometry:{ coordinates:[-97.4, 35.3] } } ] }; return g0(u); };
  try { state.intel.cells=1; SC.t=0; SC.busy=false; await pollCells(true); return { a, b, c:[c1, c2, c3], list:SC.list.map(x=>x.radar+x.sid), st:SC.st, top:SC.list[0] && SC.list[0].radar }; } finally { getJx=g0; } };
// buoys
__G.buoys = async () => { BUOY.list=[{ id:'41025', lat:35, lon:-75.4, wspd:7, wvht:1.2, wtmp:22, t:Date.now()-20*60e3 }, { id:'BUZM3', lat:41.4, lon:-71, wspd:5, wvht:null, wtmp:null, t:Date.now()-40*60e3 }, { id:'44013', lat:42.3, lon:-70.6, wspd:null, wvht:0.8, wtmp:9, t:Date.now()-60*60e3 }]; BUOY.t=Date.now(); return buoyStats(); };
// card pictures: the other Wikimedia address, then a clear "no picture"
__G.img = async () => { const d0=DESK, di=deskImg, asked=[]; DESK=true; const PNG='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  try { deskImg=async u=>{ if (!/wikimedia|example\.org/.test(u)) return null; asked.push(u); return /thumb\.wikimedia\.org/.test(u) ? PNG : null; };
    const box=document.createElement('div'); const im=document.createElement('img'); box.appendChild(im); document.body.appendChild(box);
    guImg(im, 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/X.jpg/330px-X.jpg'); await new Promise(r=>setTimeout(r, 200)); const first={ src:im.src.slice(0, 20), asked:asked.slice() };
    deskImg=async u=>{ if (/wikimedia|example\.org/.test(u)) asked.push(u); return null; }; imgWhy.set('https://example.org/none.jpg', 'NO PICTURE AT THAT ADDRESS (404)'); const im2=document.createElement('img'); box.appendChild(im2);
    guImg(im2, 'https://example.org/none.jpg'); await new Promise(r=>setTimeout(r, 200)); const second=box.querySelector('.guNo') ? box.querySelector('.guNo').textContent : null; box.remove(); return { first, second }; }
  finally { DESK=d0; deskImg=di; } };
// land and coast
__G.coast = async () => { await coastLoad(); return { ready:COAST.ready, raleigh:landAt(35.78, -78.64), atlantic:landAt(34, -70), pacific:landAt(0, -150), hatteras:coastKm(35.235, -75.48), outer:coastKm(35.0, -75.2), mid:coastKm(34, -60), hawaii:landAt(19.6, -155.5) }; };
// tagged animals near the shore
__G.shore = async (q) => { const o0=OCE.list; OCE.list=[{ id:1, name:'Near Shark', species:'White Shark', lat:35.22, lon:-75.53, t:Date.now()-2*864e5 }, { id:2, name:'Far Shark', species:'Tiger Shark', lat:33, lon:-74, t:Date.now()-864e5 }, { id:3, name:'Coast Whale', species:'North Atlantic Right Whale', lat:30.4, lon:-81.35, t:Date.now()-5*864e5 }];
  OCE.t=Date.now(); state.intel.ocearch=1; try { return await __G.ask(q); } finally { setTimeout(()=>{ OCE.list=o0; }, 50); } };
__G.shoreList = async () => { OCE.list=[{ id:1, name:'Near Shark', species:'White Shark', lat:35.22, lon:-75.53, t:Date.now()-2*864e5 }, { id:2, name:'Far Shark', species:'Tiger Shark', lat:33, lon:-74, t:Date.now()-864e5 }]; await coastLoad(); return animalsNearShore({ kind:'shark', km:3 }); };
// what is on the map
__G.mapAsk = async (q, layers) => { const keep={ w:state.layers.wrecks, o:state.intel.ocur, j:state.intel.jet, b:state.intel.buoy, oc:state.intel.ocearch, s:state.layers.sfc, sa:state.intel.sanc, r:state.layers.replay, c:state.intel.cells };
  Object.assign(state.layers, { wrecks:false, sfc:false, replay:false }); Object.assign(state.intel, { ocur:false, jet:false, buoy:false, ocearch:false, sanc:false, cells:false });
  for (const k of layers){ if (k in state.layers || k==='wrecks') state.layers[k]=true; else state.intel[k]=true; }
  try { return await __G.ask(q); } finally { state.layers.wrecks=keep.w; state.intel.ocur=keep.o; state.intel.jet=keep.j; state.intel.buoy=keep.b; state.intel.ocearch=keep.oc; state.layers.sfc=keep.s; state.intel.sanc=keep.sa; state.layers.replay=keep.r; state.intel.cells=keep.c; } };
__G.wreckXY = () => { const was=state.layers.wrecks, s0=scr; state.layers.wrecks=true; scr=()=>[120, 140]; const M=[]; try { drawWrecks(M); } finally { scr=s0; state.layers.wrecks=was; } return M.slice(0, 2).map(m=>[m.x, m.y]); };
__G.colNames = () => ['#3fd0ff', '#ffd84a', '#ff9a3c', '#ff2b4e', '#7dffb0', '#c78bff', '#ffffff'].map(colName);
// warning colours in the map key and for Nova (markers injected right before reading them)
__G.areas = () => { const fake=[['WINTER STORM WARNING', 300, 300], ['WINTER STORM WATCH', 320, 310], ['HIGH WIND WARNING', 400, 300], ['FIRE WEATHER WATCH', 500, 400], ['COASTAL FLOOD ADVISORY', 520, 420]].map(([ev, x, y])=>({ type:'nws', item:{ event:ev, area:'Test', sev:'Severe' }, col:wxCol(ev), x, y, title:ev }));
  const keep=intel.markers.slice(); intel.markers.length=0; intel.markers.push(...fake, { type:'tfr', item:{}, col:'#d96bff', x:600, y:300, title:'TFR' });
  try { const A=wxAreasNow(); const blue=mapNowSay('what are the blue areas'), red=mapNowSay('what are the red highlighted areas'), all=mapNowSay('what are the shaded areas');
    const d=document.createElement('div'); d.innerHTML=legNowHTML(); const key=d.textContent;
    return { A, blue, red, all, key }; } finally { intel.markers.length=0; intel.markers.push(...keep); } };
// the home marker flashes red, green, blue
__G.homeCols = () => { const pn=performance.now, cols=[]; const fs=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle');
  setHome(35.78, -78.64, 'Raleigh, North Carolina'); const s0=scr; scr=()=>[400, 300];
  try { for (const t of [100, 600, 1100]){ performance.now=()=>t; const seen=new Set(); Object.defineProperty(octx, 'fillStyle', { configurable:true, get(){ return fs.get.call(this); }, set(v){ seen.add(String(v).toLowerCase()); fs.set.call(this, v); } }); drawHome(); delete octx.fillStyle; cols.push(['#ff2b4e', '#38ff8b', '#3fa9ff'].find(c=>seen.has(c)) || [...seen].join(',')); } }
  finally { performance.now=pn; scr=s0; delete octx.fillStyle; } return cols; };
// road-camera searches by type, colour and what a vehicle carries: routing and the tool offered to Claude
__G.camAsk = () => { const Q=['find a white car with a dog on i-85', 'find a white car with a dog on I-85', 'look for a red pickup towing a boat on i-40', 'any white suv with a dog on the cameras in wake county', 'find a blue truck with a ladder on interstate 40', 'is there a black car with a bike rack on us 1'];
  const r={}; for (const q of Q){ r[q]={ part:__G.route(q.toLowerCase()), tool:guTools(q).slice(0, 8).map(x=>x.name).includes('find_on_road_cameras') }; }
  return { r }; };
// make and model
__G.mm = () => ['find a gray ford explorer on i85', 'any white f-150 towing a boat on i-40', 'a red tesla model 3', 'look for a ram on i-85', 'find a blue car on i-40'].map(q=>{ const m=rcMM(q); return m ? [m.phrase, m.cls] : null; });
__G.mmRoute = () => { const out={}; for (const q of ['find a gray ford explorer on i85', 'find a gray Ford Explorer on I-85', 'any white f-150 towing a boat on i-40']) out[q]={ part:__G.route(q.toLowerCase()), tool:guTools(q).slice(0, 8).map(x=>x.name).includes('find_on_road_cameras') }; return out; };
__G.mmFind = async (withClaude) => { const k={ e:rcEnsure, p:rcPickCams, i:rcImage, d:rcdDetect, f:rcFlat, a:aiS, g:rcGallery }; let asked='';
  const cv=document.createElement('canvas'); cv.width=320; cv.height=240; const im=new Image(); im.src=cv.toDataURL(); await im.decode();
  rcEnsure=async()=>({}); rcPickCams=()=>({ cams:[{ id:'c1', name:'I-85 at Exit 1', road:'I-85', lat:35, lon:-80 }], where:'on I-85' }); rcImage=async()=>im; rcFlat=()=>false; rcdDetect=async()=>[{ cls:2, sc:0.9, x:40, y:40, w:80, h:50 }]; rcGallery=(...a)=>{ window.__rcG=a; k.g(...a); };
  aiS=async()=>withClaude ? Object.assign(async (p)=>{ asked=p; return { text:'1' }; }, { limits:async()=>({ images:true }) }) : null;
  try { const r=await rcFind('find a gray ford explorer on i85'); return { r, say:rcFindSay(r), asked }; } finally { rcEnsure=k.e; rcPickCams=k.p; rcImage=k.i; rcdDetect=k.d; rcFlat=k.f; aiS=k.a; rcGallery=k.g; } };
// tagged animals by name, said honestly
__G.oceName = async () => { const o0=OCE.list; OCE.list=[{ id:9, name:'Saltarina', species:'Blacktip Shark', lat:-0.49, lon:-90.3, t:Date.now()-4663*864e5, length:'5 ft' }, { id:10, name:'Breton', species:'White Shark', lat:43, lon:-66, t:Date.now()-3600e3 }]; OCE.t=Date.now();
  try { const a=await guFree('saltarina', true), b=await guFree('saltarena', true), c=__G.route('show me saltarina'); return { a:a.kind, say:a.results && a.results[0].description, b:b.kind, c }; } finally { OCE.list=o0; } };
__G.shoreRecent = async () => { OCE.list=[{ id:1, name:'Old Shark', species:'White Shark', lat:35.22, lon:-75.53, t:Date.now()-900*864e5 }, { id:2, name:'New Shark', species:'White Shark', lat:35.22, lon:-75.53, t:Date.now()-2*864e5 }]; await coastLoad(); return { recent:animalsNearShore({ kind:'shark', km:3 }).map(x=>x.name), ever:animalsNearShore({ kind:'shark', km:3, all_time:true }).map(x=>x.name) }; };

// the picture viewer: click a picture on the wall, it opens large with the match close-up
__G.viewer = async () => { const a=window.__rcG; if (!a) return { err:'no gallery' }; const m=a[3]; const first=m && [...m.values()][0];
  const im=document.querySelector('#guWallG img[data-gi]'); if (im) im.click(); await new Promise(r=>setTimeout(r, 300)); const lb=document.getElementById('guLb');
  const r={ matchImg:!!(first && /^data:image\/jpeg/.test(first.img)), crops:first ? first.crops.length : 0, open:!!(lb && !lb.hidden), title:lb ? document.getElementById('guLbT').textContent : '', zoom:lb ? document.querySelectorAll('#guLbZ img').length : 0, go:!!(lb && lb.querySelector('[data-lbgo]')), sub:lb ? document.getElementById('guLbS').textContent : '' };
  document.dispatchEvent(new KeyboardEvent('keydown', { key:'Escape' })); r.closed=!!(lb && lb.hidden && getComputedStyle(lb).display==='none');   // really gone from the screen, not just flagged
  if (im){ im.click(); await new Promise(r=>setTimeout(r, 200)); document.getElementById('guLbX').click(); r.xClosed=getComputedStyle(lb).display==='none';
    im.click(); await new Promise(r=>setTimeout(r, 200)); lb.dispatchEvent(new MouseEvent('click', { bubbles:true })); r.bgClosed=getComputedStyle(lb).display==='none';
    im.click(); await new Promise(r=>setTimeout(r, 200)); const d=nvClose('the picture'); r.novaClosed=getComputedStyle(lb).display==='none' && !!(d && d.length); }
  return r; };
// one guide, Nova: no trace of the old name anywhere a person can see it, and a saved old name turns into Nova
__G.onlyNova = () => { const seen=[document.body.innerText, ...[...document.querySelectorAll('[title],[placeholder],[aria-label]')].map(e=>[e.title, e.placeholder, e.getAttribute('aria-label')].join(' ')), ...[...document.querySelectorAll('details, .guNote, #guPanel *')].map(e=>e.textContent)].join(' ');
  const ch=(typeof CHANGELOG!=='undefined' ? JSON.stringify(CHANGELOG) : ''); const tools=(typeof guTools==='function' ? JSON.stringify(guTools('find sharks').map(t=>t.description)) : '');
  return { visible:/guido/i.test(seen), changelog:/guido/i.test(ch), tools:/guido/i.test(tools), persona:GUIDO.persona, name:guN(), picker:!!document.getElementById('guPersona') }; };
// zoomed in close, a marker sits on the ground: drawn where the ground under it is, so it does not slide when the view is dragged
__G.pinned = async () => { zoomTarget=null; camera.position.setLength(1+320/RE/1000); await new Promise(r=>setTimeout(r, 600));
  const g=groundAt(W/2+120, H/2+90); if (!g) return { err:'no ground' }; const q=scr(g[0], g[1], 1.0008);
  const v=new THREE.Vector3(); latLonToVec(g[0], g[1], 1+1e-9, v); rotY(v, state.gmst||0, v); const s=projW(v);
  return { lift_m:+(0.0008*liftK*RE*1000).toFixed(1), off_px:q && s ? +Math.hypot(q[0]-s[0], q[1]-s[1]).toFixed(1) : null }; };
// shipwrecks near you: the real search, measured from home, nearest first (NOAA's answer is a fixture here)
__G.wreckNear = async () => { const keep=wrkQuery; let box=null; wrkQuery=async B=>{ box=box||B; return [{ lat:34.2, lon:-77.8, name:'CITY OF HOUSTON', vis:'masts show above water', above:true }, { lat:34.0, lon:-77.9, name:null, vis:'awash', above:true }, { lat:40, lon:-70, name:'FAR AWAY', vis:'shallow', above:false }]; };
  try { setHome(34.24, -77.95, 'Wilmington, North Carolina'); const tools=guTools('are there any shipwrecks within 60 miles of me').slice(0, 8).map(x=>x.name);
    const r=nvRoute('are there any shipwrecks within 60 miles of me'); GUIDO.said=''; if (r) await r(); const said=GUIDO.said;
    const none=(wrkQuery=async()=>[], await wrkNear(60)); const down=(wrkQuery=async()=>null, wrkNearSay(await wrkNear(60)));
    return { tools, road:guTools('wreck on i-40 near raleigh').slice(0, 8).map(x=>x.name), said, box, none:wrkNearSay(none), down }; } finally { wrkQuery=keep; setHome(35.78, -78.64, 'Raleigh, North Carolina'); } };
// an answer that reports a search when no tool ran is sent back once; if it still makes it up, Nova says she can't check
__G.claimGuard = async () => { const out={}; for (const mode of ['fixes', 'insists', 'honest']){ let n=0; const fake=Object.assign(async (hist, o)=>{ n++;
      if (mode==='fixes' && n===2){ const t=o.tools.find(x=>x.name==='calculate'); if (t) await t.execute({ expression:'2+2' }); return { text:'Two plus two is 4.' }; }
      if (mode==='honest') return { text:'Nice to hear from you, handsome.' };
      return { text:'I searched the charts and found nothing within 60 miles of you.' }; }, { limits:async()=>({}) });
    aiS=async()=>fake; GUIDO.msgs=[]; GUIDO.said=''; await guAsk('tell me something about the ocean floor and old boats'); out[mode]={ calls:n, said:GUIDO.said }; }
  aiS=async()=>null; return out; };
// how many cameras a vehicle search looks at: 40 by default, or what the question asks for; a road number is never read as a count
__G.findNum = () => { const keep=RC.findN; RC.findN=40; const r=['find a white car on I-85', 'check 60 cameras for a red truck', 'search all the cameras for a boat in tow', 'find a white car on i-85 cameras', 'look at 500 cameras for a bus'].map(rcFindNum); RC.findN=keep;
  return { r, sel:!!document.getElementById('rcFindN'), opts:[...document.querySelectorAll('#rcFindN option')].map(o=>+o.value) }; };
// radar close-up: the faintest returns (10 dBZ and under) are left out; rain, storms and hail never are (colours from NEXRAD's own legend)
__G.wxWeak = () => { const weak=[[164,171,180],[204,208,175],[150,145,83],[112,128,171],[67,94,159],[137,121,135],[131,108,146]], strong=[[69,104,166],[96,180,212],[17,213,24],[53,214,91],[173,178,5],[255,255,0],[231,192,0],[255,150,0],[255,0,0],[120,0,0],[255,255,255],[255,200,255],[150,0,200],[0,255,255]];
  const c=document.createElement('canvas'); c.width=4; c.height=1; const g=c.getContext('2d'); [[164,171,180],[255,0,0],[204,208,175],[17,213,24]].forEach((p, i)=>{ g.fillStyle=`rgb(${p})`; g.fillRect(i, 0, 1, 1); });
  const n=wxDropWeak(c), a=[...g.getImageData(0, 0, 4, 1).data].filter((v, i)=>i%4===3);
  return { weakMissed:weak.filter(p=>!wxWeakPx(...p)), strongDropped:strong.filter(p=>wxWeakPx(...p)), dropped:n, alpha:a, def:WXSM.weak, btn:(document.getElementById('wxWkB')||{}).textContent }; };
// "fly me to the Moon": Veronica takes you there; Moon questions (rise, phase) are not mistaken for it; Claude's go-to tool knows the Moon too
__G.moonGo = async () => { const out={}; for (const q of ['fly me to the moon', 'take me to the moon', 'Veronica, can you zip me to the moon please', 'when is the moon rise tonight']){
    fly=null; GUIDO.said=''; const nv=nvRoute(q.toLowerCase()), r=nv || guLocal(q); if (r) await r(); out[q]={ moon:!!(fly && fly.moon), said:GUIDO.said, by:nv ? 'part' : r ? 'local' : '' }; }
  fly=null; const g=await aiGoto({ query:'the moon' }); out.tool={ moon:!!(fly && fly.moon), flew:g.flew_to }; fly=null; goHome(); return out; };
// Hubble pictures: the sky, not NASA's conferences and press briefings ("a team of astronomers" in a description is fine)
__G.skyPick = () => { const I=(title, desc='', kw='', t=0)=>({ title, desc, kw, t, img:'https://x/'+title });
  const L=[I('Hubble Science Briefing at NASA Headquarters', 'Panelists speak at a press conference.', 'Hubble', 9), I('Hubble Spies a Spiral Galaxy', 'A team of astronomers used Hubble to look at NGC 1234.', 'galaxy', 5),
    I('Hubble 35th Anniversary Celebration', 'Guests at the event.', 'Hubble', 8), I('Goddard Employees Tour the Hubble Control Center', '', 'Hubble', 7), I('Hubble Captures a Stellar Nursery', 'The Carina Nebula.', '', 3),
    I('Hubble Mission Operations', 'Engineers at work.', 'Hubble', 6), I('Ring Nebula', '', 'nebula', 1)];
  return { hubble:guSkyPick(L, 'hubble').map(x=>x.title), mars:guSkyPick([I('Mars Rover Team Meeting'), I('Perseverance Selfie at Jezero')], 'mars').map(x=>x.title) }; };
// map tiles: from this Mac's folder when they are there, else downloaded in batches of 12; a tile the view moved past is not downloaded
__G.tileQ = async () => { const k={ d:tileDir, r:tileRead, f:fetchImgs, t:desk.tmp }; const got=[];
  const png=new Uint8Array(100); png[0]=0x89;
  tileDir=async()=>true; tileRead=async p=>{ if (p.includes(tileKeyOf(U(0)))) return png; throw new Error('none'); };
  fetchImgs=async batch=>{ got.push(batch.map(b=>b.url)); for (const b of batch) b.res('data:image/png;base64,AA'); };
  desk.tmp='/t'; function U(i){ return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/9/${i}/77`; }
  try { for (let i=0; i<30; i++) imgCache.delete(U(i)); imgSkip.clear();
    const P=[...Array(30).keys()].map(i=>deskImg(U(i))); imgSkip.add(U(5)); imgSkip.add(U(6));
    const r=await Promise.all(P); return { sizes:got.map(b=>b.length), fetched:got.flat().length, fromDisk:/^(blob:|data:image\/png)/.test(r[0]) && !got.flat().includes(U(0)), skipped:[r[5], r[6]], rest:r.slice(7).every(Boolean), key:tileKeyOf(U(1))!==tileKeyOf(U(2)) }; }
  finally { tileDir=k.d; tileRead=k.r; fetchImgs=k.f; desk.tmp=k.t; for (let i=0; i<30; i++) imgCache.delete(U(i)); } };
// lighter drawing while the globe moves: half the pixels during a drag or a fly-to, full sharpness back when it stops; off with SHARP WHILE MOVING
__G.prMove = () => { const d0=Object.getOwnPropertyDescriptor(window, 'devicePixelRatio'); Object.defineProperty(window, 'devicePixelRatio', { configurable:true, get:()=>2 });
  try { const out={}; fly=null; zoomTarget=null; state.sharpMove=false; MV.low=false; setPR(prBase()); out.still=renderer.getPixelRatio();
    MV.t=1000; prTick(1100); out.moving=renderer.getPixelRatio(); prTick(2000); out.after=renderer.getPixelRatio();
    state.sharpMove=true; MV.t=3000; prTick(3100); out.sharp=renderer.getPixelRatio(); state.sharpMove=false;
    out.tog=!!document.querySelector('.tog[data-d="sharpMove"]'); return out; }
  finally { if (d0) Object.defineProperty(window, 'devicePixelRatio', d0); else delete window.devicePixelRatio; MV.low=false; setPR(prBase()); } };
// the camera wall is wide, with big pictures
__G.wallSize = () => { const g=document.getElementById('guWallG'), w=document.getElementById('guWall'); const h=w.hidden; w.hidden=false; const cs=getComputedStyle(g).gridTemplateColumns, ww=w.getBoundingClientRect().width; w.hidden=h; return { cols:cs.split(' ').length, colW:parseFloat(cs), ww }; };
// "show me the Hubble pictures": NASA Science's own Hubble gallery, newest first, artwork and event photos left out
__G.hubbleGo = async () => { const k=getJx, g=guGallery; let asked='', shown=null;
  const M=(title, date, cap='')=>({ date, title:{ rendered:title }, link:'https://science.nasa.gov/image-detail/x/', source_url:'https://assets.science.nasa.gov/a.jpg', caption:{ rendered:'<p>'+cap+'</p>' }, media_details:{ sizes:{ 'card-lg':{ source_url:'https://assets.science.nasa.gov/a.jpg?w=1200' } } } });
  getJx=async u=>{ asked=u; return [M('Heart of the Orion Nebula, Hubble', '2026-12-16'), M('Distant Quasar Powered by a Black Hole (Illustration)', '2026-12-17'), M('&#8220;Hubble 3D&#8221; IMAX Premiere', '2026-12-01'),
    M('Closeup of the Whirlpool Galaxy, Messier 51', '2026-12-14'), M('The Penguin and the Egg &#8211; Arp142', '2026-12-09'), M('The Penguin and the Egg &#8211; Arp 142 &#8211; Desktop Wallpaper', '2026-12-09'),
    M('Butterfly Emerges from Stellar Demise in Planetary Nebula NGC 6302', '2026-12-01'), M('Stars Bursting to Life in Chaotic Carina Nebula', '2026-12-01'), M('Hubble Image of Spiral Galaxy ESO 480-G11', '2026-12-15'), M('Hubble Team at the Science Briefing', '2026-12-18')]; };
  guGallery=(t, items, note)=>{ shown={ t, items:items.map(x=>x.title), note }; };
  try { const r=await guSpace('hubble'); return { asked, shown, n:r.pictures }; } finally { getJx=k; guGallery=g; } };
