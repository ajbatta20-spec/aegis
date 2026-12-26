window.__G = {};
__G.setup = () => { GUIDO.nextFid=1e15;   /* her idle moves come at random: held off while poses are measured */ AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; window.open=()=>null; return 'ok'; };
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
  fly=null; const g=await aiGoto({ query:'the moon' }); out.tool={ moon:!!(fly && fly.moon) || WRL.on==='moon', flew:g.flew_to }; wrlClose(); fly=null; goHome(); return out; };
// Hubble pictures: the sky, not NASA's conferences and press briefings ("a team of astronomers" in a description is fine)
__G.skyPick = () => { const I=(title, desc='', kw='', t=0)=>({ title, desc, kw, t, img:'https://x/'+title });
  const L=[I('Hubble Science Briefing at NASA Headquarters', 'Panelists speak at a press conference.', 'Hubble', 9), I('Hubble Spies a Spiral Galaxy', 'A team of astronomers used Hubble to look at NGC 1234.', 'galaxy', 5),
    I('Hubble 35th Anniversary Celebration', 'Guests at the event.', 'Hubble', 8), I('Goddard Employees Tour the Hubble Control Center', '', 'Hubble', 7), I('Hubble Captures a Stellar Nursery', 'The Carina Nebula.', '', 3),
    I('Hubble Mission Operations', 'Engineers at work.', 'Hubble', 6), I('Ring Nebula', '', 'nebula', 1)];
  return { hubble:guSkyPick(L, 'hubble').map(x=>x.title), mars:guSkyPick([I('Mars Rover Team Meeting'), I('Perseverance Selfie at Jezero')], 'mars').map(x=>x.title) }; };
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

// Veronica's text box: off the screen until you double-click her; she still answers while it is away
__G.vbox = async () => { const cv=document.getElementById('guCv'), body=document.getElementById('guBody'), shown=()=>getComputedStyle(body).display!=='none'; const out={ start:shown() };
  GUIDO.said=''; await guAsk('fly home'); out.answersHidden=GUIDO.said;
  cv.dispatchEvent(new MouseEvent('dblclick', { bubbles:true, cancelable:true })); out.afterDbl=shown(); out.saved=localStorage.getItem('aegis.guBox');
  cv.dispatchEvent(new MouseEvent('dblclick', { bubbles:true, cancelable:true })); out.afterDbl2=shown();
  const a=guLocal('show your text box'); if (a) await a(); out.said1=shown(); const b=guLocal('hide your text box'); if (b) await b(); out.said2=shown();
  const n0=GUIDO.chimed||0; guChime('wake'); out.chime=(GUIDO.chimed||0)-n0; out.wired=/guChime\('wake'\)/.test(String(gwSeg)); return out; };
// the two aircraft networks are asked one request at a time, a second apart; a seventh waiting request is not sent
__G.pace = async () => { DESK_GATE.clear(); const t0=performance.now(), at=[]; await Promise.all([0, 1, 2].map(async()=>{ await deskPace('api.adsb.lol'); at.push(Math.round(performance.now()-t0)); }));
  DESK_GATE.clear(); const many=await Promise.all([...Array(9)].map(()=>Promise.race([deskPace('opendata.adsb.fi'), new Promise(r=>setTimeout(()=>r('late'), 300))])));
  const free=performance.now(); await deskPace('api.weather.gov'); const g=DESK_GATE.get('opendata.adsb.fi'); DESK_GATE.clear();
  return { at, gaps:[at[1]-at[0], at[2]-at[1]], notSent:many.filter(x=>x===false).length, freeMs:Math.round(performance.now()-free), skipped:g && g.skipped }; };
// ESPN refuses AEGIS: asked once, then not again for a week
__G.nfl = async () => { NFL._t=Date.now(); for (let k=0; k<300 && NFL.busy; k++) await new Promise(r=>setTimeout(r, 100));   /* the page's own schedule check may be under way: let it end, and hold the next */
  const g=getJx; let n=0; getJx=async()=>{ n++; throw new Error('HTTP 403'); }; NFL.off=0; localStorage.removeItem('aegis.nflOff');
  try { await nflRun(); const e1=NFL.err; await nflRun(); await nflRun(); return { asked:n, e1, e2:NFL.err, saved:+localStorage.getItem('aegis.nflOff')>0 }; } finally { getJx=g; NFL.off=0; localStorage.removeItem('aegis.nflOff'); } };
// scanner: every call on the right, named by who is talking
__G.scanAll = () => { const it=intelToast, T=[]; intelToast=(col, icon, title, detail)=>{ T.push({ col, title, detail }); }; const all0=SD.all; SD.seenT=new Map(); const now=Date.now();
  const C=(tg, t, hit)=>({ tg, from:'1356170', sys:'T-Chapel Hill Viper', t, hit:!!hit });
  try { SD.all=false; const off=sdToast(C('34557"Chapel Hill PD Dispatch"', now)); SD.all=true;
    const r=[sdToast(C('34557"Chapel Hill PD Dispatch"', now)), sdToast(C('34557"Chapel Hill PD Dispatch"', now+3000)), sdToast(C('34557"Chapel Hill PD Dispatch"', now+9000)), sdToast(C('40112"Orange County Sheriff 1"', now+100)), sdToast(C('51200"Orange EMS Dispatch"', now+200)), sdToast(C('60001"Carrboro Fire Ops"', now+300)), sdToast(C('777', now+400, true))];
    const b=document.getElementById('sdAll'); b.click(); const afterClick=SD.all; b.click();
    return { off, r, T, kinds:['Durham Sheriff', 'NC Highway Patrol Troop C', 'Unit 5'].map(n=>sdWho({ tg:'1 "'+n+'"' }).kind), btn:!!b, afterClick, back:SD.all }; }
  finally { intelToast=it; SD.all=all0; localStorage.setItem('aegis.sdAll', all0 ? '1' : '0'); } };
// Veronica: "I can't check that" gets a second try with tools Claude picks; she remembers 8 turns; what she still cannot answer is kept
__G.vSmart = async () => { const out={}, keep=GU_CANTS.slice(), a0=aiS, m0=GUIDO.msgs;
  try { for (const mode of ['finds', 'still']){ let n=0, firstLen=0, asked=''; const fake=Object.assign(async (hist, o)=>{ n++;
        if (/^Pick the tools/.test(hist[0].content)){ asked=hist[0].content; return { text:'Here you go: ["calculate", "not_a_tool"]' }; }
        if (n===1){ firstLen=hist.length; return { text:"I can't check that from here." }; }
        if (mode==='finds'){ const t=o.tools.find(x=>x.name==='calculate'); if (t) await t.execute({ expression:'2+2' }); return { text:'Two plus two is 4.' }; }
        return { text:"I'm not able to look that up." }; }, { limits:async()=>({}) });
      aiS=async()=>fake; GUIDO.msgs=[...Array(6)].flatMap((_, i)=>[{ role:'user', content:'earlier question '+i }, { role:'assistant', content:'earlier answer '+i }]); GUIDO.said=''; const c0=GU_CANTS.length;
      await guAsk('tell me the thing nobody wired a keyword for, quite unusual'); out[mode]={ calls:n, said:GUIDO.said, firstLen, picked:/calculate: /.test(asked) && /Tools:/.test(asked), logged:GU_CANTS.length-c0, tier:GUIDO.lastTier }; }
    guCantUI(); out.ui=(document.getElementById('guCantS')||{}).textContent; out.copy=/tell me the thing nobody wired/.test(guCantText()); out.all=guToolsAll().length; return out; }
  finally { aiS=a0; GUIDO.msgs=m0; GU_CANTS.length=0; GU_CANTS.push(...keep); localStorage.setItem('aegis.guCant', JSON.stringify(keep)); } };
// Veronica's size, and the listener's own lane
__G.vSize = async () => { const cv=()=>document.getElementById('guCv'), w=()=>Math.round(cv().getBoundingClientRect().width); const out={ start:GUIDO.size, w0:w() };
  guSize(1.45); await new Promise(r=>setTimeout(r, 300)); out.large=w(); out.sel=document.getElementById('guSize').value; out.saved=localStorage.getItem('aegis.guSize');
  const a=guLocal('make yourself smaller'); if (a) await a(); await new Promise(r=>setTimeout(r, 300)); out.afterSay=GUIDO.size; out.w2=w(); out.notSize=!!(guLocal('fly me to a bigger city')||{}).__size;
  guSize(1.15); out.lane=/\], true\)/.test(String(gwPost)) && /\], true\)/.test(String(gwPing)); return out; };
// translate: a card with text in another alphabet gets a TRANSLATE button; one click puts it in English, another brings the original back
__G.trCard = async () => { const tg=trGoogle, c0=TRNS.c, on0=CTR.on; TRNS.c={}; CTR.on=false; const out={}, nap=ms=>new Promise(r=>setTimeout(r, ms)); let asked=[];
  trGoogle=async x=>{ asked.push(x); return { t:/ГОЛУБИЦКОЕ/i.test(x) ? 'Golubitskoe rural settlement Russia' : x, lang:'ru' }; };
  try { openIntel({ type:'cam', item:{ title:'GOLUBITSKOE › NORTH', city:'ГОЛУБИЦКОЕ СЕЛЬСКОЕ ПОСЕЛЕНИЕ', country:'RUSSIA', lat:45.3, lon:37.3, img:null, page:null }, col:'#3fd0ff', icon:'◉', title:'GOLUBITSKOE › NORTH', sub:'' }); await nap(200);
    const bar=document.getElementById('icTr'), txt=()=>document.getElementById('icB').innerText; out.bar=!bar.hidden; out.btn=(bar.querySelector('button')||{}).textContent; out.before=/ГОЛУБИЦКОЕ/.test(txt());
    bar.querySelector('button').click(); await nap(700); out.after=/GOLUBITSKOE RURAL SETTLEMENT RUSSIA/.test(txt()) && !/ГОЛУБИЦКОЕ/.test(txt()); out.btn2=(bar.querySelector('button')||{}).textContent; out.hover=[...document.querySelectorAll('#icB [title^="ORIGINAL:"]')].length;
    renderCard(); await nap(100); out.staysAfterRedraw=/GOLUBITSKOE RURAL SETTLEMENT RUSSIA/.test(txt()); out.askedOnce=asked.filter(x=>/ГОЛУБИЦКОЕ/.test(x)).length;
    bar.querySelector('button').click(); await nap(150); out.back=/ГОЛУБИЦКОЕ/.test(txt());
    out.say=!!guLocal('translate this') && !!guLocal('what place is this');
    openIntel({ type:'cam', item:{ title:'MAIN STREET', city:'RALEIGH', country:'UNITED STATES', lat:35.7, lon:-78.6, img:null, page:null }, col:'#3fd0ff', icon:'◉', title:'MAIN STREET', sub:'' }); await nap(200); out.englishHidden=bar.hidden;
    guLightbox([{ img:'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=', title:'x' }], 0); await nap(100); out.picBtn=!!document.querySelector('#guLbB [data-lbtr]'); document.getElementById('guLbX').click(); closeCard();
    out.salty=/swear freely/.test(GU_SALTY_TXT); out.attitude=/full of attitude/.test(guSys()); return out; }
  finally { trGoogle=tg; TRNS.c=c0; CTR.on=on0; } };
// ATIS for a selected aircraft: under the LiveATC links (which stay), the nearest airport's ATIS and the arrival airport's
__G.atis = async () => { const g=getJx, na=nearestAirport, sel=state.selected, asked=[]; ATIS.clear();
  const RDU='RDU ATIS INFO C 2351Z. 23007KT 10SM CLR 07/M02 A3007 (THREE ZERO ZERO SEVEN). VISUAL APCH TO RWY 23L, RWY 23R, RWY 32, IN USE. LDG RWY 23L, RWY 23R, RWY 32, DEPG RWY 23L, RWY 23R. NOTAMS... TWY F4 CLSD. ILS RWY 5L LOC OTS. RWY 23R RVRM U/S. ...ADVS YOU HAVE INFO C.';
  const JFK='JFK ATIS INFO S 2351Z. 27012KT 10SM BKN110 06/M03 A2996 (TWO NINER NINER SIX). APPROACH IN USE ILS RY 22L, ILS RY 22R. DEPG RY 22R. NOTAMS, .. RWY 13R, 31L CLSD. ...ADVS YOU HAVE INFO S.';
  getJx=async u=>{ asked.push(u); if (/atis\.info\/api\/KRDU/.test(u)) return [{ airport:'KRDU', type:'combined', code:'C', datis:RDU, time:'2351' }]; if (/atis\.info\/api\/KJFK/.test(u)) return [{ airport:'KJFK', type:'combined', code:'S', datis:JFK, time:'2351' }];
    if (/atis\.info/.test(u)) throw new Error('HTTP 404'); if (/metar\?ids=KIGX/.test(u)) return [{ rawOb:'METAR KIGX 202356Z AUTO 21005KT 10SM CLR 06/M02 A3008' }]; throw new Error('HTTP 500'); };
  nearestAirport=()=>({ icao:'KIGX', name:'CHAPEL HILL', d:6 });
  try { const out={ rdu:atisRunways(RDU), jfk:atisRunways(JFK) };
    const o={ kind:'air', live:true, lat:35.9, lon:-79.0, routeInfo:{ origin:{ icao_code:'KJFK', latitude:40.64, longitude:-73.78, municipality:'New York' }, dest:{ icao_code:'KRDU', latitude:35.88, longitude:-78.79, municipality:'Raleigh' } } };
    state.selected=o; showATC(o); await new Promise(r=>setTimeout(r, 400)); showATC(o); const box=document.getElementById('tAtc'); out.html=box.innerText.replace(/\s+/g, ' '); out.live=box.querySelectorAll('a[href*="liveatc.net"]').length; out.details=box.querySelectorAll('details.atisD').length;
    const t=guToolsAll().find(x=>x.name==='airport_atis'); out.tool=t ? await t.execute({ airport:'RDU' }) : null; out.toolNone=t ? await t.execute({ airport:'KIGX' }) : null; out.asked=asked.filter(u=>/atis\.info/.test(u)).length; return out; }
  finally { getJx=g; nearestAirport=na; state.selected=sel; ATIS.clear(); } };
// told to fly somewhere, she spins
__G.flySpin = async () => { const gg=guGest, seen=[]; guGest=k=>{ seen.push(k); }; GUIDO.spunAt=0;
  try { GUIDO.inAsk=0; flyTo(10, 10, 0.3); const idle=seen.slice(); GUIDO.said=''; await guAsk('fly home'); return { idle, afterAsk:seen.slice(), said:GUIDO.said }; } finally { guGest=gg; fly=null; zoomTarget=null; } };
// while the globe is moving she is drawn far less often, so the map gets the graphics card
// (the frame step is driven by hand with a made-up clock, 16 ms a step for one second, so a slow test machine cannot change the count)
__G.avPace = async () => { const A=GUIDO.R; if (!A || !GUIDO.on || GUIDO.min) return { none:true, on:GUIDO.on, min:GUIDO.min }; const r0=A.R.render, raf=window.requestAnimationFrame; let n=0;
  const d0=MV.drag, st=GUIDO.state, run=(gest)=>{ n=0; const t0=performance.now()+5000; A.last=0; A.gest=gest ? { kind:'spin', t0, dur:2000 } : null; for (let i=0; i<62; i++) guFrame(t0+i*16); return n; };
  try { A.R.render=function(){ n++; }; window.requestAnimationFrame=()=>0; fly=null; zoomTarget=null; if (GUIDO.state==='speaking') GUIDO.state='idle';
    MV.drag=false; const still=run(false); MV.drag=true; const moving=run(false), spinning=run(true); return { still, moving, spinning }; }
  finally { window.requestAnimationFrame=raf; MV.drag=d0; A.gest=null; A.last=0; A.R.render=r0; GUIDO.state=st; } };
// camera search by colour or make: the picture check is tried twice, says the real reason when it cannot, and when the
// question came through Claude the search runs after her answer, not inside that request
__G.camLook = async () => { const k={ e:rcEnsure, p:rcPickCams, i:rcImage, d:rcdDetect, f:rcFlat, a:aiS, g:rcGallery }, out={};
  const cv=document.createElement('canvas'); cv.width=320; cv.height=240; const im=new Image(); im.src=cv.toDataURL(); await im.decode();
  rcEnsure=async()=>({}); rcPickCams=()=>({ cams:[{ id:'c1', name:'I-95 at Exit 1', road:'I-95', lat:35, lon:-78 }], where:'on I-95', total:1 }); rcImage=async()=>im; rcFlat=()=>false; rcdDetect=async()=>[{ cls:7, sc:0.9, x:40, y:40, w:80, h:50 }]; rcGallery=()=>{};
  const mk=fn=>{ aiS=async()=>Object.assign(fn, { limits:async()=>({ images:true }) }); };
  try {
    let n=0; mk(async(p, o)=>{ if (o && o.images){ n++; if (n===1) throw Object.assign(new Error('busy'), { code:'failed' }); return { text:'1' }; } return { text:'' }; });
    const r1=await rcFind('find a green chevy truck on i 95'); out.retry={ tries:n, found:r1.found, checked:r1.colour_checked, say:rcFindSay(r1) };
    n=0; mk(async(p, o)=>{ if (o && o.images){ n++; throw Object.assign(new Error('slow down'), { code:'rate_limited' }); } return { text:'' }; });
    const st=setTimeout; window.setTimeout=(f, ms, ...a)=>st(f, Math.min(ms, 30), ...a);   /* the wait between the two tries, shortened for the test */
    let r2; try { r2=await rcFind('find a green chevy truck on i 95'); } finally { window.setTimeout=st; } out.fail={ tries:n, say:rcFindSay(r2), why:r2.look_failed };
    out.local=typeof guLocal12('are ther any green chevy trucks on i 95')==='function' && typeof guLocal12('can you see any red pickups on i-40')==='function';
    // through Claude: her request calls the tool; the tool hands the search on; it runs after her answer and is spoken
    const order=[]; let inner=null;
    mk(async(h, o)=>{ if (o && o.images){ order.push('look:'+(GUIDO.inClaude ? 'inside' : 'after')); return { text:'1' }; }
      if (o && o.tools){ const t=guToolsAll().find(x=>x.name==='find_on_road_cameras'), w=o.tools.find(x=>x.name==='find_on_road_cameras'); out.offered=!!w; inner=await (w || t).execute({ what:'green chevy truck', road:'I-95' }); order.push('tool'); return { text:'Looking now.' }; } return { text:'' }; });
    const said=[], gs=guSay; guSay=async(m, ...a)=>{ said.push(String(m)); order.push('say'); };
    try { await guClaude('have a look whether green chevy trucks are out on i 95'); } finally { guSay=gs; }
    out.thru={ inner, said, order, inClaude:!!GUIDO.inClaude, left:(GUIDO.after||[]).length };
    return out; }
  finally { rcEnsure=k.e; rcPickCams=k.p; rcImage=k.i; rcdDetect=k.d; rcFlat=k.f; aiS=k.a; rcGallery=k.g; GUIDO.inClaude=false; GUIDO.after=[]; GUIDO.busy=false; } };
// a slow turn all the way round, on cue
__G.turn = async () => { const A=GUIDO.R, out={ none:!A }; if (!A) return out; const raf=window.requestAnimationFrame, r0=A.R.render, gs=guSay, said=[];
  out.cmd={ slow:!!guTurnCmd('spin around slowly'), back:!!guTurnCmd('show me your back'), twirl:!!guTurnCmd('turn all the way round'), globe:!!guTurnCmd('spin the globe around'), view:!!guTurnCmd('turn the view around') };
  try { guSay=async m=>{ said.push(String(m)); }; A.gest=null; await guAsk('turn around slowly'); out.asked=A.gest ? { kind:A.gest.kind, dur:A.gest.dur } : null;
    guTurnCmd('spin around fast')(); out.fast=A.gest && A.gest.kind; guTurnCmd('turn around twice')(); out.twice=A.gest && { kind:A.gest.kind, turns:A.gest.turns };
    A.R.render=function(){}; window.requestAnimationFrame=()=>0; const t0=performance.now()+9000, at=f=>{ A.last=0; A.gest={ kind:'turn', turns:1, t0, dur:6500 }; guFrame(t0+6500*f); return +A.bot.rotation.y.toFixed(3); };
    out.rot={ start:at(0.001), quarter:at(0.25), half:at(0.5), threeQ:at(0.75), end:at(0.999) }; A.last=0; guFrame(t0+6600); out.after=+A.bot.rotation.y.toFixed(3); out.said=said; return out; }
  finally { window.requestAnimationFrame=raf; A.R.render=r0; guSay=gs; A.gest=null; A.last=0; } };
// few planes or satellites on screen: the app can say why, put everything back, and a watch's aircraft can be clicked
__G.fewer = async () => { const out={}, sel=state.selected, cats=JSON.stringify(state.cats), L0={ ...state.layers }, gs=guSay, said=[], perf0=state.perf, cp=camera.position.clone(), rl=refreshLayer, se=select, ds=deselect, n0=sats.length, ob0=objects.length;
  // the test page loads no satellites: five stand-ins (four commercial, one weather), with the drawing of them switched off
  refreshLayer=()=>{}; select=x=>{ state.selected=x; }; deselect=()=>{ state.selected=null; };
  for (let i=0; i<5; i++){ const x={ kind:'sat', threat:0, cls:i ? 'COMMUNICATIONS' : 'CIVIL GOV · SCIENCE · WEATHER', name:(i ? 'STARLINK-T' : 'GOES 99-T')+i, lat:1, lon:1, on:true }; sats.push(x); objects.push(x); }
  try { guSay=async m=>{ said.push(String(m)); }; out.sats=sats.length; const o=sats[sats.length-1];
    // something that is not a plane is selected: planes near the view are still asked for
    fly=null; zoomTarget=null; camera.position.setLength(1.05); state.selected={ kind:'sat', lat:0, lon:0 }; const f=viewFocus('air'); out.focusWithOtherSelected=Array.isArray(f) && f.length===2; state.selected=sel;
    camera.position.setLength(3.5); out.focusZoomedOut=viewFocus('air'); camera.position.copy(cp);
    // why so few: the count behind each filter
    for (const c in state.cats.sat) state.cats.sat[c]=0; const w=guWhyFew('sat'); out.why={ total:w.total, shown:w.shown, cat:w.hid.cat, say:w.say };
    out.cmd={ few:!!guFewCmd('why are my planes and space objects so few now'), sats:!!guFewCmd('where did the satellites go'), all:!!guFewCmd('show everything'), reset:!!guFewCmd('reset filters'), not:!!guFewCmd('why is the sky blue') };
    await guFewCmd('why so few satellites')(); out.saidWhy=said.pop();
    state.layers.atconly=1; const a=guShowAll(); out.all={ after:a.after.sat, atc:state.layers.atconly, com:state.cats.sat.com, say:a.say };
    // PERFORMANCE MODE hid the commercial satellites: off again (or the one-time repair) brings them back; a choice of your own stays
    state.perf=false; state.cats.sat.com=0; localStorage.removeItem('aegis.perfHidCom'); out.ownChoiceKept=perfComBack()===false && state.cats.sat.com===0;
    localStorage.setItem('aegis.perfHidCom', '1'); out.backAfterPerf=perfComBack()===true && state.cats.sat.com===1 && localStorage.getItem('aegis.perfHidCom')==null;
    state.cats.sat.com=0; localStorage.removeItem('aegis.fixSatCom'); out.repairOnce=perfComBack(true)===true && state.cats.sat.com===1; state.cats.sat.com=0; out.repairNotTwice=perfComBack(true)===false;
    out.perfKey=(v=>v==null || v==='0' || v==='1')(localStorage.getItem('aegis.perf'));
    // a watch points out an object: it stays on screen, the ring is tied to it, and a click on the ring opens it
    if (o){ for (const c in state.cats.sat) state.cats.sat[c]=0; const hidden=!isVis(o); GW.seen.clear(); gwFire({ id:'t47', kind:'aircraft' }, 'k', 'a test aircraft is near home', o.lat||0, o.lon||0, o);
      out.watch={ hidden, shownNow:isVis(o), tied:GUHL.list[0] && GUHL.list[0].o===o }; deselect(); openIntel({ type:'gu', item:GUHL.list[0] }); out.watch.clickOpens=state.selected===o; o.hl=0; GUHL.list=[]; deselect(); }
    return out; }
  finally { sats.length=n0; objects.length=ob0; refreshLayer=rl; select=se; deselect=ds; guSay=gs; state.cats=JSON.parse(cats); Object.assign(state.layers, L0); state.perf=perf0; state.selected=sel; camera.position.copy(cp); try { localStorage.setItem('aegis.cats', cats); localStorage.removeItem('aegis.perfHidCom'); syncTogs(); applyVisibility(); renderCatMatrix(); } catch(e){} } };
// her tricks, and the joints that give her natural movement
__G.tricks = async () => { const A=GUIDO.R, out={ none:!A }; if (!A) return out; const raf=window.requestAnimationFrame, r0=A.R.render, gs=guSay, said=[];
  out.cmd={ jump:!!guTrickCmd('jump'), flip:!!guTrickCmd('do a flip'), dance:!!guTrickCmd('dance for me'), kiss:!!guTrickCmd('blow me a kiss'), twirl:!!guTrickCmd('give me a twirl'), any:!!guTrickCmd('do a trick'), list:!!guTrickCmd('what tricks can you do'), bow:!!guTrickCmd('take a bow'),
    notMap:!!guTrickCmd('flip the map'), notGo:!!guTrickCmd('jump to raleigh'), notTalk:!!guTrickCmd('how high can a plane jump') };
  try { guSay=async m=>{ said.push(String(m)); }; A.gest=null; await guAsk('dance for me'); out.asked=A.gest && A.gest.kind; await guAsk('what tricks can you do'); out.listed=said[said.length-1];
    A.R.render=function(){}; window.requestAnimationFrame=()=>0; const t0=performance.now()+9000, D={ jump:1150, flip:1400, dance:8500, wiggle:2200 };
    const at=(k, f)=>{ for (let tm=Math.max(0, D[k]*f-700); tm<=D[k]*f; tm+=16){ A.last=0; A.gest={ kind:k, turns:1, t0, dur:D[k] }; guFrame(t0+tm); } return {   /* the frames leading up to the moment, so her joints have eased into place */ y:+A.bot.position.y.toFixed(3), rx:+A.bot.rotation.x.toFixed(2), hipZ:+A.hip.rotation.z.toFixed(3), armR:+A.arms[1].rotation.z.toFixed(2), armL:+A.arms[0].rotation.z.toFixed(2) }; };
    out.jumpTop=at('jump', 0.54); out.flipMid=at('flip', 0.5); out.wiggle=[at('wiggle', 0.3).hipZ, at('wiggle', 0.4).hipZ, at('wiggle', 0.5).hipZ];
    for (let i=0; i<12; i++){ A.last=0; A.gest=null; guFrame(t0+20000+i*40); } out.after={ rx:+A.bot.rotation.x.toFixed(2), x:+A.bot.position.x.toFixed(3) };
    // at rest: her hips and elbows move, and it is all joints (no extra pieces to draw)
    GUIDO.state='idle';   /* (the stand-in guSay above never puts her back to idle, and thinking has a pose of its own) */ const h=[], e=[]; for (let i=0; i<40; i++){ A.last=0; guFrame(t0+30000+i*250); h.push(A.hip.rotation.z); e.push(A.arms[0].userData.fore.rotation.x); }
    out.idle={ hipSwing:+(Math.max(...h)-Math.min(...h)).toFixed(3), elbowSwing:+(Math.max(...e)-Math.min(...e)).toFixed(3), fore:!!A.arms[1].userData.fore, hand:!!A.arms[1].userData.hand };
    A.R.render=r0; A.R.render(A.S, A.C); out.calls=A.R.info.render.calls; let below=0; A.hip.traverse(o=>{ if (o.isMesh) below++; }); out.hipParts=below; return out; }
  finally { window.requestAnimationFrame=raf; A.R.render=r0; guSay=gs; A.gest=null; A.last=0; } };
// the worldwide list is out: the view is filled from the areas round it; and the OpenSky sign-in
__G.fill = async () => { const out={}, k={ a:adsb, w:deskWorld, s:deskSpawn }, m=desk.mem, w0=m.world, asked=[], cred=localStorage.getItem('aegis.oskCred');
  const P1=airFillPts(35.7, -78.6, 900), P2=airFillPts(35.7, -78.6, 2000), km=q=>gcKm(36, -78, q[0], q[1]); out.pts={ none:airFillPts(35.7, -79, 300).length, one:P1.length, two:P2.length, ringKm:P1.map(q=>Math.round(km(q))), samePan:JSON.stringify(airFillPts(36.4, -78.5, 900))===JSON.stringify(P1) };
  try { deskWorld=()=>{}; m.world=[]; m.fill=new Map(); m.fillBusy=false; m.milT=Date.now(); let n=0;
    adsb=async path=>{ asked.push(path); const id=asked.length; return { now:Date.now(), ac:[...Array(5)].map((_, i)=>({ hex:(0xa00000+id*16+i).toString(16), flight:'T'+id+i, lat:35+i*0.01, lon:-79, alt_baro:30000, gs:400, track:90, seen:1, seen_pos:1 })) }; };
    const wait=()=>new Promise(r=>setTimeout(r, 30)); let r, rounds=0; const da0=deskAircraft; deskAircraft=(...a)=>{ rounds++; return da0(...a); };   /* the page's own refresh can land in here too, and is a round like any other */
    try { for (let i=0; i<4; i++){ r=await deskAircraft('35.70,-79.00', '900'); await wait(); } } finally { deskAircraft=da0; }
    out.filled={ rounds, areas:r.fill, aircraft:r.ac.length, asked:asked.filter(p=>/dist\/250/.test(p)).length, ringAsked:asked.filter(p=>/dist\/250/.test(p) && !/35\.70\/lon\/-79\.00/.test(p)).length };
    const r2=await deskAircraft('35.70,-79.00', '300'); out.zoomedIn={ areas:r2.fill };
    m.world=[{ hex:'abc123', flight:'W1', lat:1, lon:1, ts:Date.now()/1000, gs:0, track:0, alt:0 }]; const r3=await deskAircraft('35.70,-79.00', '900'); out.withWorld={ areas:r3.fill, kept:m.fill.size };
    // the sign-in
    localStorage.removeItem('aegis.oskCred'); $('oskId').value='x'; $('oskSec').value=''; out.bad=await oskSave(); out.noneYet=oskCred()===null;
    $('oskId').value='user-api-client'; $('oskSec').value='s3cretValue123'; out.saved=await oskSave(); out.cred=!!oskCred() && $('oskSec').value==='' && /SAVED/.test($('oskId').placeholder) && !$('oskId').placeholder.includes('user-api');
    let spawns=0, sent=null; deskSpawn=async args=>{ spawns++; sent=args; return { code:0, out:JSON.stringify({ access_token:'tok-abc', expires_in:1800 }), err:'' }; }; OSK.tok=''; OSK.until=0;
    const t1=await oskToken(), t2=await oskToken(); out.token={ t1, t2, spawns, post:sent.includes('grant_type=client_credentials') && sent.some(a=>a==='client_id=user-api-client') && sent[sent.length-1]===OSK_TOKEN_URL };
    deskSpawn=async()=>({ code:0, out:JSON.stringify({ error:'invalid_client', error_description:'Invalid client credentials' }), err:'' }); OSK.tok=''; OSK.until=0; out.refused=await oskToken().then(()=>'ok', ()=>OSK.st);
    $('oskId').value=''; $('oskSec').value=''; out.removed=await oskSave(); out.gone=oskCred()===null; return out; }
  finally { adsb=k.a; deskWorld=k.w; deskSpawn=k.s; m.world=w0; m.fill=new Map(); OSK.tok=''; OSK.st=''; if (cred) localStorage.setItem('aegis.oskCred', cred); else localStorage.removeItem('aegis.oskCred'); oskUI(); } };
// while you were away
__G.away = async () => { const out={}, H=LU.home, c0=SD.calls, A0={ ...AWAY }, gs=guSay, said=[], it=intelToast, toasts=[], ev=intel.events;
  try { guSay=async m=>{ said.push(String(m)); }; intelToast=(...a)=>{ toasts.push(a); }; LU.home={ lat:35.78, lon:-78.64, name:'TEST' }; const now=Date.now();
    SD.calls=[{ t:now-3600e3, tg:'Test PD Dispatch', tx:'tree down across the road on main street' }, { t:now-1800e3, tg:'Test Fire', tx:'smoke alarm at the school' }, { t:now-30*3600e3, tg:'Old', tx:'crash on the highway' }];
    intel.events=(ev||[]).concat([{ kind:'quake', mag:6.4, lat:10, lon:120, t:now-2*3600e3, place:'near Testland' }]);
    AWAY.on=true; AWAY.timer=0; AWAY.seen=now-200*60e3; AWAY.act=now; AWAY.from=0; awayTick(); out.detected={ from:Math.round((now-AWAY.from)/60e3), timer:!!AWAY.timer, seenNow:now-AWAY.seen<2000 }; clearTimeout(AWAY.timer); AWAY.timer=0;
    AWAY.seen=now-10*60e3; const f0=AWAY.from; AWAY.from=0; awayTick(); out.shortGap=AWAY.from===0 && !AWAY.timer; AWAY.from=f0;
    const r=guAway(true); out.brief={ mins:r.away_minutes, events:r.events, calls:r.scanner_calls, quakes:r.big_quakes_worldwide.length }; out.say=guAwaySay(r);
    const o=awayOffer(); out.offer={ toast:toasts.length, title:toasts[0] && toasts[0][2], spoke:said.length }; AWAY.on=false; out.offQuiet=awayOffer()===null; AWAY.on=true;
    out.cmd={ miss:!!guAwayCmd('what did i miss'), away:!!guAwayCmd('what happened while i was away'), catchup:!!guAwayCmd('catch me up'), off:!!guAwayCmd('turn the welcome-back briefing off'), not:!!guAwayCmd('what is the weather') };
    await guAwayCmd('turn the welcome-back briefing off')(); out.off=AWAY.on===false && localStorage.getItem('aegis.awayOn')==='0'; awaySet(true); return out; }
  finally { guSay=gs; intelToast=it; SD.calls=c0; intel.events=ev; LU.home=H; clearTimeout(AWAY.timer); Object.assign(AWAY, A0, { timer:0 }); try { localStorage.setItem('aegis.awayOn', '1'); } catch(e){} const g=document.getElementById('guWall'); if (g) g.classList.add('hidden'); GUHL.list=[]; } };
// her arm joints, the measuring line, the scanner pin, the wrapped label, choosing a search result, the menu colours
__G.round9 = async () => { const out={}, A=GUIDO.R, raf=window.requestAnimationFrame, r0=A && A.R.render, ga=groundAt, sel=state.selected, cp=camera.position.clone(), pins=STX.pins, mx={ ...mouse };
  try {
    if (A){ A.R.render=function(){}; window.requestAnimationFrame=()=>0; const t0=performance.now()+9000, run=(k, f, dur)=>{ for (let tm=Math.max(0, dur*f-800); tm<=dur*f; tm+=16){ A.last=0; A.gest=k ? { kind:k, turns:1, t0, dur } : null; guFrame(t0+tm); } const u=A.arms[1].userData; return { ab:+A.arms[1].rotation.z.toFixed(2), tw:+u.fore.rotation.y.toFixed(2), el:+(-u.fore.rotation.x).toFixed(2), left:+A.arms[0].rotation.z.toFixed(2) }; };
      GUIDO.state='idle'; out.rest=run(null, 0.5, 3000); out.wave=run('wave', 0.5, 1600); const w=[]; for (let f=0.3; f<=0.7; f+=0.02) w.push(run('wave', f, 1600).el); out.waveSwing=+(Math.max(...w)-Math.min(...w)).toFixed(2);
      // nothing snaps: from rest into a wave, no joint moves more than a little in one frame
      for (let i=0; i<60; i++){ A.last=0; A.gest=null; guFrame(t0+40000+i*16); } let worst=0, prev=null; for (let tm=0; tm<=500; tm+=16){ A.last=0; A.gest={ kind:'wave', turns:1, t0:t0+50000, dur:1600 }; guFrame(t0+50000+tm); const u=A.arms[1].userData, v=[A.arms[1].rotation.z, u.fore.rotation.x, u.fore.rotation.y]; if (prev) worst=Math.max(worst, ...v.map((x, i)=>Math.abs(x-prev[i]))); prev=v; } out.maxStep=+worst.toFixed(3);
      { const u=A.arms[1].userData, ul=A.arms[0].userData, n=v=>{ const q=new THREE.Vector3(0, 0, 1).applyQuaternion(v.hand.getWorldQuaternion(new THREE.Quaternion())); return +q.x.toFixed(2); };
        for (let i=0; i<70; i++){ A.last=0; A.gest=null; guFrame(t0+60000+i*16); } A.bot.rotation.set(0, 0, 0); A.bot.updateMatrixWorld(true); out.palm={ right:n(u), left:n(ul), parts:[u.fp, u.fd, u.thb].every(Boolean), curlRest:+(-u.fp.rotation.x).toFixed(2) };
        for (let tm=0; tm<=800; tm+=16){ A.last=0; A.gest={ kind:'wave', turns:1, t0:t0+70000, dur:1600 }; guFrame(t0+70000+tm); } out.palm.curlWave=+(-u.fp.rotation.x).toFixed(2);
        const dark=g=>{ let k=0; g.traverse(o=>{ if (o.isMesh && (o.userData.suit || (o.material && o.material.color && o.material.color.getHex()===0x111116))) k++; }); return k; }; out.twoPiece={ bottom:dark(A.hip), top:dark(A.bust) }; { let m=null; A.hip.traverse(o=>{ if (o.isMesh && o.userData.suit && o.geometry.attributes.hemv) m=o; }); if (m){ const P=m.geometry.attributes.position, H=m.geometry.attributes.hemv, HU=m.geometry.attributes.hemu; let mid=1e9, upper=1e9, top=-9, low=9, cord=0, cordN=0; for (let i=0; i<P.count; i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), h=H.getX(i); if (Math.atan2(Math.abs(x), -z/0.78)<0.06 && Math.hypot(x, z)>0.02) mid=Math.min(mid, y>-1.37 ? h : HU.getX(i));   /* (the last bit underneath is covered when her legs lift) */ const sd=Math.abs(Math.atan2(Math.abs(x), -z/0.78)-Math.PI/2); if (y>-1.14 && sd>0.8) upper=Math.min(upper, h); if (sd<0.2 && h>0) cord=Math.max(cord, h); if (sd<0.2) cordN+=h>0 ? 1 : 0; if (h>0){ top=Math.max(top, y); low=Math.min(low, y); } } out.twoPiece.cover={ mid:+mid.toFixed(3), upper:+upper.toFixed(3), top:+top.toFixed(2), low:+low.toFixed(2), cord:+cord.toFixed(4), cordN }; } } out.twoPiece.rig=typeof u.pose==='function';
        let balls=0, shorts=null; A.hip.traverse(o=>{ if (!o.isMesh) return; if (o.geometry.type==='SphereGeometry'){ o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius>0.15) balls++; } if (o.userData.suit && o.geometry.type==='BufferGeometry') shorts=o; });
        if (shorts){ shorts.geometry.computeBoundingBox(); const bb=shorts.geometry.boundingBox; out.rear={ attachedBalls:balls, top:+bb.max.y.toFixed(2), bottom:+bb.min.y.toFixed(2), back:+bb.min.z.toFixed(2), front:+bb.max.z.toFixed(2) }; } }
      { for (let i=0; i<6; i++){ A.last=0; A.gest=null; guFrame(t0+80000+i*16); } A.bot.updateMatrixWorld(true); out.jets={ gone:!A.plume.visible && !A.jet.visible && !A.parts.some(q=>q.s.visible) && !A.twin, legs:A.legs.length, skin:A.legs.every(l=>l.m.isSkinnedMesh && l.m.material.color.getHex()===A.legs[0].m.material.color.getHex() && l.m.material.color.getHex()===A.dress.lowerSkin.material.color.getHex()) }; }
      out.order=A.arms[1].userData.fore.rotation.order; out.scale=+A.arms[1].scale.x.toFixed(2); let legs=0; A.hip.traverse(o=>{ if (o.isSkinnedMesh && o.userData.leg) legs++; }); out.legsBelowWaist=legs; A.gest=null; A.last=0; A.R.render=r0; A.R.render(A.S, A.C); out.calls=A.R.info.render.calls; }
    out.poke=GU_POKE_MORE.includes('Are you trying to make me jiggle?') && GU_POKE_MORE.includes('Want me to poke you back?') && GU_POKE_MORE.length>=8;
    // measuring
    const pts=[[35.78, -78.64], [36.07, -79.79], [35.23, -80.84]]; let n=0; groundAt=()=>pts[n++]; out.m0=measToggle(true) && document.body.classList.contains('measuring') && /FIRST POINT/.test($('measOut').textContent);
    measClick(10, 10); out.m1=$('measOut').textContent; measClick(20, 20); out.m2=$('measOut').textContent; measClick(30, 30); out.m3=$('measOut').textContent; out.km=+measLen(MEAS.pts.slice(0, 2)).toFixed(0);
    groundAt=()=>[35.5, -80]; mouse.x=50; mouse.y=50; let drew=true; try { drawMeasure(); } catch(e){ drew=String(e.message); } out.drew=drew; measToggle(false); out.kept=MEAS.pts.length===3 && !document.body.classList.contains('measuring') && !$('measClr').hidden; measClear(); out.cleared=MEAS.pts.length===0 && $('measOut').textContent==='' ;
    out.cmd={ a:!!guMeasCmd('measure distance'), b:!!guMeasCmd('measure'), c:!!guMeasCmd('clear the measuring line'), not:!!guMeasCmd('measure the temperature') }; groundAt=ga;
    // the scanner pin and the label that wraps
    const M=[]; camera.position.copy(latLonToVec(35.78, -78.64, 1.02)); rotY(camera.position, state.gmst||0, camera.position); camera.lookAt(0, 0, 0); camera.updateMatrixWorld(true);
    STX.pins=[{ t:Date.now()-60e3, a:'100 TEST ST', lat:35.78, lon:-78.64, tg:'Test PD', tx:'respond to one hundred test street for a very long description that goes on and on and on and would never fit on one line of any screen at all' }, { t:Date.now()-2*3600e3, a:'OLD RD', lat:35.79, lon:-78.65, tg:'Test', tx:'old' }];
    try { projectAll(true); drawScanPins(M); } catch(e){ out.pinErr=String(e.message); } out.pin={ n:M.length, fresh:M[0] && M[0].col, old:M[1] && M[1].col };
    const cs=getComputedStyle(hovertag); out.tagCss={ ws:cs.whiteSpace, mw:cs.maxWidth };
    hovertag.style.display='block'; hovertag.innerHTML='<span>'+('WORD '.repeat(80))+'</span>'; mouse.x=innerWidth-30; mouse.y=innerHeight-20; tagFit(); const r=hovertag.getBoundingClientRect(); out.tagFit={ right:Math.round(innerWidth-r.right), bottom:Math.round(innerHeight-r.bottom), left:Math.round(r.left), top:Math.round(r.top), lines:Math.round(r.height/20) }; hovertag.style.display='none';
    // a search result takes you to it
    const o={ kind:'air', live:true, hex:'t9t9t9', name:'TEST9', lat:35, lon:139, world:new THREE.Vector3(0, 0, 1), local:new THREE.Vector3(), idx:0, type:'B738', reg:'JA1', fix:{ lat:35, lon:139, ts:Date.now() } };
    const s0=select; let picked=null; select=x=>{ picked=x; state.selected=x; state.follow=true; state.followDist=2.15; }; try { camera.position.setLength(3); selectGo(o); } finally { select=s0; } out.go={ picked:picked===o, dist:state.followDist, follow:state.follow };
    // the menu, and the whole status line
    const col=t=>{ const b=document.querySelector(`.mn[data-tab="${t}"] .mnB`); return b ? getComputedStyle(b).color : null; }; out.menu={ air:col('air'), local:col('local'), ai:col('ai') };
    updateFeedLabel(); const fs=$('feedSrc'); out.feed={ title:/SATELLITES: [\s\S]*AIRCRAFT: [\s\S]*SHIPS: /.test(fs.title) }; fs.click(); out.feed.box=!!$('feedFull') && /AIRCRAFT: /.test($('feedFull').textContent); $('feedFull') && $('feedFull').click(); out.feed.closed=!$('feedFull');
    return out; }
  finally { if (A){ window.requestAnimationFrame=raf; A.R.render=r0; A.gest=null; A.last=0; } groundAt=ga; STX.pins=pins; state.selected=sel; state.follow=false; camera.position.copy(cp); mouse.x=mx.x; mouse.y=mx.y; measClear(); const b=$('feedFull'); if (b) b.remove(); } };

// scanner CALL SOUND: off, AEGIS plays nothing by itself (SDRTrunk is already playing the calls live), yet lists, alerts and plays a call you click
__G.scanSound = async () => { const A0=self.Audio, mt=sdMeta, it=intelToast, gs=guSay, keep={ snd:SD.snd, auto:SD.auto, watch:SD.watch, calls:SD.calls, q:SD.q }, on0=typeof STX!=='undefined' && STX.on, out={}, played=[], toasts=[], said=[]; let n=0;
  const wait=()=>new Promise(r=>setTimeout(r, 40)), call=async name=>{ await sdNew({ p:'/t/'+(++n)+name+'.mp3', n:'20261222_12000'+n+'_'+name+'.mp3', s:10, t:Date.now() }); await wait(); };
  try { self.Audio=function(){ return { pause(){}, play:async()=>{ played.push(SD.cur ? SD.cur.n.replace(/^.*_|\.mp3$/g, '') : ''); } }; };
    sdMeta=(c, b)=>{ mt(c, b||new Uint8Array(4)); c.bytes=new Uint8Array(4); };   /* no disk here: a stand-in recording */ intelToast=(c, i, t)=>{ toasts.push(t); }; guSay=x=>{ said.push(x); }; if (on0) STX.on=false; SD.calls=[]; SD.q=[]; SD.auto=true; SD.watch='FIRE'; sdStopAudio(true);
    const b=document.getElementById('sdSnd'); sdSound(true); await call('A'); await call('B'); out.on={ played:played.slice(), queued:SD.q.length, btn:b.classList.contains('on'), txt:b.textContent };
    b.click(); out.cut={ cur:!!SD.cur, queued:SD.q.length, btn:b.classList.contains('on'), txt:b.textContent, saved:localStorage.getItem('aegis.sdSnd') };   // the call playing stops and the queue empties
    played.length=0; toasts.length=0; await call('C'); await call('FIRE'); out.off={ played:played.slice(), queued:SD.q.length, listed:SD.calls.length, alert:toasts.length };
    const c=SD.calls.find(x=>/_C\./.test(x.n)); c.hit=false; stxApply(c, 'structure fire on main', false); await wait(); out.spoken={ played:played.length, alert:toasts.length }; STX.geoQ=[];   // an alert word heard in the transcript: alerted, not played
    sdPlay(c, true); await wait(); out.clicked=played.slice(); sdStopAudio(true);
    sdNextQ(); played.length=0; b.click(); await wait(); out.backlog=played.length; await call('D'); out.back=played.slice(); sdStopAudio(true);
    const by=async q=>{ SD.snd=!/\b(?:unmute|on|back)\b/.test(q); const was=SD.snd, p=played.length; await guAsk(q); return SD.snd!==was && played.length===p; };
    out.say={}; for (const q of ['mute the scanner', 'Veronica, turn off the scanner sound', 'silence the scanner please', 'unmute the scanner', 'turn the scanner sound back on', 'scanner sound on']) out.say[q]=await by(q); out.words=said.slice(0, 2);
    out.leaves=['turn off the scanner', 'what did the scanner hear last night', 'play the last scanner call', 'is the scanner sound on'].map(q=>guScanSoundCmd(q)===null); }
  catch(e){ out.err=String(e && e.stack || e).slice(0, 400); }
  finally { sdStopAudio(true); self.Audio=A0; sdMeta=mt; intelToast=it; guSay=gs; if (on0) STX.on=true; Object.assign(SD, keep); localStorage.removeItem('aegis.sdSnd'); sdUI(); }
  return out; };
// round 10: zooming by asking, going to the latest scanner call, long hair, the spring in her rear, bigger hands
__G.round10 = async () => { const out={}, zt=zoomTarget, fl=fly, pins=STX.pins, gs=guSay, said=[], raf=window.requestAnimationFrame;
  try { guSay=x=>{ said.push(String(x)); };
    zoomTarget=1.5; fly=null; let f=guLocal('zoom in'); out.zin=typeof f==='function'; f && f(); out.afterIn=+(zoomTarget-1).toFixed(3);
    f=guLocal('zoom out a lot'); f && f(); out.afterOut=+(zoomTarget-1).toFixed(3);
    f=guLocal('zoom all the way in'); f && f(); out.max=Math.abs((zoomTarget-1)-minAlt())<1e-9;
    said.length=0; f=guLocal('closer'); f && f(); out.stuckSay=/as close as/.test(said.join(' ')); out.dflt=guZoomCmd('zoom out more by default')===null; out.trick=guZoomCmd('do a twirl')===null;
    zoomTarget=1.5; const tool=[...GU_TOOLS, ...GU_TOOLS2].find(x=>x.name==='zoom_view'), r=await tool.execute({ direction:'in' }); out.tool={ ok:r.ok, stuck:!!r.already_closest, km:r.height_km };
    const now=Date.now(); STX.pins=[{ lat:35.7, lon:-78.8, a:'5 OAK RD', tg:'Test Fire', t:now-60e3, tx:'smoke showing' }, { lat:35.6, lon:-78.9, a:'100 MAIN ST', tg:'Test PD Dispatch', t:now-120e3, tx:'units respond' }];
    said.length=0; fly=null; f=guLocal('go to the latest police call'); out.callFn=typeof f==='function'; f && f(); out.callFly=fly ? [+fly.lat.toFixed(1), +fly.lon.toFixed(1)] : null; out.callSay=said.join(' ');
    fly=null; f=guLocal('show me the latest fire call on the map'); f && f(); out.fireFly=fly ? +fly.lat.toFixed(1) : null;
    fly=null; f=guLocal('zoom in on the latest police call'); f && f(); out.zoomCall=fly ? +fly.lat.toFixed(1) : null;
    STX.pins=[]; said.length=0; f=guLocal('go to the latest police call'); f && f(); out.noneSay=said.join(' ');
  } catch(e){ out.err=String(e && e.message || e); } finally { guSay=gs; zoomTarget=zt; fly=fl; STX.pins=pins; }
  const A=GUIDO.R; if (A){ let lo=9; A.head.traverse(o=>{ if (o.isMesh && o.material && o.material.map && o.geometry.attributes.uv && o.geometry.index && o.geometry.attributes.position.count>3000){ o.geometry.computeBoundingBox(); lo=Math.min(lo, o.geometry.boundingBox.min.y); } }); out.hairLow=+lo.toFixed(2);
    let jig=0; A.bot.traverse(o=>{ if (o.isMesh && o.geometry.attributes.jig) jig++; }); out.jigMeshes=jig; out.hand=+A.arms[1].userData.hand.scale.x.toFixed(3);
    const r0=A.R.render; try { A.R.render=function(){}; window.requestAnimationFrame=()=>0; const t0=performance.now()+90000; let mx=0;
      for (let tm=0; tm<=1150; tm+=16){ A.last=0; A.gest={ kind:'jump', turns:1, t0, dur:1150 }; guFrame(t0+tm); mx=Math.max(mx, Math.abs(A.hip.userData.jig.value.x)); } out.jigMax=+mx.toFixed(4); A.gest=null; }
    catch(e){ out.err2=String(e && e.message || e); } finally { A.R.render=r0; window.requestAnimationFrame=raf; } }
  return out; };

// round 11: the plain requests go where they should however they are worded; Claude cannot fly the map somewhere the user did not name; taught commands
__G.round11 = async () => { const out={}, gh=goHome, gt=guTrick, gs=guSay, gg=guGest, ft=flyTo, heard=GUIDO.heard, ia=GUIDO.inAsk, list=GMAC.list, gap=GMAC.gap, log=[], said=[];
  try { goHome=()=>{ log.push('home'); }; guTrick=k=>{ log.push('trick:'+k); }; guSay=x=>{ said.push(String(x)); }; guGest=k=>{ log.push('gest:'+k); }; GMAC.list=[]; GMAC.gap=0;
    const by=q=>{ log.length=0; const f=gmacTeach(q) ? null : guIntent(guStripName(q)); if (f) f(); return log.join(','); };
    out.home=['go to home', 'home', 'go to my house', 'show me home', 'back home', 'take me home', 'where is home', 'Veronica, go home please', 'my house'].map(by);
    out.moves=[['jump', 'trick:jump'], ['jump up and down', 'trick:jump'], ['let me see you jump', 'trick:jump'], ['hop', 'trick:jump'], ['dance for me baby', 'trick:dance'], ['shake your booty', 'trick:shimmy'], ['spin', 'gest:turn'], ['wave at me', 'gest:wave'], ['take a bow', 'trick:bow'], ['blow me a kiss', 'trick:kiss']].map(([q, want])=>by(q)===want);
    out.notHers=['jump to raleigh', 'spin the globe', 'the bow of the ship', 'show me the home depot', 'how far is home', 'what is the weather at home', 'take me to paris', 'flip the map'].map(q=>!guIntent(q));
    out.zoomNotHome=guZoomCmd('go back home')===null && typeof guZoomCmd('zoom out')==='function';
    // Claude may only go where the user named
    GUIDO.inAsk=Date.now(); GUIDO.heard='jump'; const g1=guGoGuard('Jumeirah, Dubai'); GUIDO.heard='take me to paris'; const g2=guGoGuard('Paris, France'); GUIDO.heard='what is the capital of japan show me'; const g3=guGoGuard('Tokyo');
    log.length=0; GUIDO.heard='is anyone home'; const g4=guGoGuard('Home, Washington'); out.guard={ blocked:!!(g1 && g1.error && g1.map_moved===false), named:g2===null, asked:g3===null, home:!!(g4 && g4.flew_to==='home') && log.join()==='home' };
    const pl=await aiResolvePlace('home'); out.placeHome=!!(LU.home && pl && pl.name==='home' && Math.abs(pl.lat-LU.home.lat)<1e-9);
    // teaching
    said.length=0; let f=gmacTeach('when I say bedtime, do: go home, then blow me a kiss'); out.teachFn=typeof f==='function'; f && f(); out.learned=GMAC.list.length===1 && GMAC.list[0].say==='bedtime' && GMAC.list[0].steps.join('|')==='go home|blow me a kiss'; out.learnSay=said.join(' ');
    out.kept=JSON.parse(localStorage.getItem('aegis.guMacros')||'[]').length===1; out.finds=!!gmacFind('Bedtime, please') && !gmacFind('bed');
    log.length=0; await gmacRun(gmacFind('bedtime')); out.ran=log.filter(x=>x!=='gest:hop').join(',');   /* the hop of her own after an earlier kiss is not a step */
    f=gmacTeach('when I say lights out I mean street map'); out.switchLeft=f===null; f=gmacTeach('crib means go home'); out.means=typeof f==='function'; f && f(); out.crib=!!gmacFind('crib');
    f=gmacTeach('when I say jump, do: jump'); f && f(); log.length=0; await gmacRun(gmacFind('jump')); out.selfLog=log.join(','); out.selfSafe=log.filter(x=>!x.startsWith('gest:')).join(',')==='trick:jump';   /* a gesture of her own in the middle of it is not a second jump */
    said.length=0; f=gmacTeach('what have I taught you'); f && f(); out.listSay=/bedtime/.test(said.join(' ')) && /crib/.test(said.join(' '));
    f=gmacTeach('forget bedtime'); f && f(); out.forgot=!gmacFind('bedtime') && !!gmacFind('crib'); out.forgetOther=gmacTeach('forget what planes means')===null;
    const tools=[...GU_TOOLS, ...GU_TOOLS2], r1=await tools.find(x=>x.name==='teach_command').execute({ say:'Morning', steps:['go home', 'say good morning'] }), r2=await tools.find(x=>x.name==='taught_commands').execute({}); out.tool=!!(r1 && r1.ok && r2 && r2.commands.some(c=>c.say==='morning'));
    gmacUI(); out.ui=$('guMacL') ? $('guMacL').querySelectorAll('[data-cs]').length : -1; out.uiN=GMAC.list.length; out.bad=!!gmacAdd('stop', 'go home').error && !!gmacAdd('x', '').error;
  } catch(e){ out.err=String(e && e.stack || e).slice(0, 300); }
  finally { goHome=gh; guTrick=gt; guSay=gs; guGest=gg; flyTo=ft; GUIDO.heard=heard; GUIDO.inAsk=ia; GMAC.list=list; GMAC.gap=gap; try { lsS('aegis.guMacros', list); gmacUI(); } catch(e){} }
  const A=GUIDO.R; out.hand=A ? +A.arms[1].userData.hand.scale.x.toFixed(3) : null; return out; };

// who talks first: scanner calls against announcements, answers and a storm warning, with a stand-in voice and stand-in recordings
__G.talkFirst = async () => { const A0=self.Audio, mt=sdMeta, it=intelToast, gs=guSay, sn=sayNow, hu=guHush, ss=sdStart, keep={ snd:SD.snd, auto:SD.auto, watch:SD.watch, calls:SD.calls, q:SD.q, on:SD.on, state:SD.state }, m0=AUD.mode, on0=typeof STX!=='undefined' && STX.on, st0=GUIDO.state, out={}, log=[]; let n=0, end=null, voice=null;
  const w=ms=>new Promise(r=>setTimeout(r, ms)), call=async name=>{ await sdNew({ p:'/t/p'+(++n)+name+'.mp3', n:'20261222_13000'+n+'_'+name+'.mp3', s:10, t:Date.now() }); await w(30); }, over=async()=>{ const f=end; end=null; if (f) f(); await w(30); }, take=()=>log.splice(0).join(' ');
  const speak=(tag, x)=>new Promise(res=>{ log.push(tag+x); voice=()=>{ voice=null; res(); }; }), quiet=async()=>{ if (voice) voice(); await w(30); }, soon=async f=>{ for (let k=0; k<80 && !f(); k++) await w(50); return !!f(); };
  try { sdStart=()=>{}; self.Audio=function(){ const a={ paused:true, pause(){ a.paused=true; if (AUD.held===a) log.push('pause'); }, play:async()=>{ a.paused=false; log.push('call'+SD.cur.n.replace(/^.*_|\.mp3$/g, '')); } }; Object.defineProperty(a, 'onended', { set(f){ end=f; }, get(){ return end; } }); return a; };
    sdMeta=(c, b)=>{ mt(c, b||new Uint8Array(4)); c.bytes=new Uint8Array(4); }; intelToast=()=>{}; if (on0) STX.on=false; Object.assign(SD, { calls:[], q:[], auto:true, watch:'', snd:true, on:true, state:'WATCHING' }); sdStopAudio(true); guHush(); GUIDO.state='idle'; AUD.q=[]; AUD.tell=null; AUD.talk=0; AUD.held=null;
    sayNow=x=>speak('say:', x); guSay=async(x, how)=>{ const ans=!(how && how.tell && !how.urgent); if (ans) audPause(); await speak(ans ? 'answer:' : 'tell:', x); if (ans) audResume(); }; guHush=()=>{ log.push('hush'); if (voice) voice(); };
    audSet('first'); AUD.last=0; await call('A'); say('plane one'); audTell('watch one'); await w(500); out.waits=take(); await over(); out.gap=take(); await soon(()=>log.length); out.after=take(); await quiet(); await soon(()=>log.length); out.after2=take();
    await call('B'); out.cut=take(); await w(500); out.cutHeld=take(); await over(); await soon(()=>log.length); out.again=take(); await quiet();
    AUD.last=0; await call('C'); take(); const an=guSay('it is noon'); await w(20); out.answer=take(); await call('D'); out.nextWaits=take(); await quiet(); await an; await soon(()=>log.length); out.resumed=take(); await over(); await soon(()=>log.length); out.thenNext=take();
    say('storm', { urgent:true }); await w(20); out.urgent=take(); await quiet(); await soon(()=>log.length); out.urgentBack=take(); await over();
    SD.snd=false; AUD.last=0; await call('E'); say('plane two'); await w(500); out.live=take(); out.liveQ=AUD.q.length; AUD.last=0; await soon(()=>log.length); out.liveAfter=take(); await quiet(); SD.snd=true;
    audSet('only'); AUD.last=0; say('plane three'); audTell('watch two'); await w(500); out.only=take(); out.onlyShown=GUIDO.said; say('storm', { urgent:true }); await w(20); out.onlyUrgent=take(); await quiet();
    audSet('all'); await call('F'); say('plane four'); await w(20); out.all=take(); await quiet(); await over();
    audSet('first'); AUD.last=Date.now(); say('old news'); AUD.q[0].t-=61e3; AUD.last=0; await w(900); out.stale=take()+AUD.q.length; SD.state='OFF'; AUD.last=Date.now(); say('scanner off'); await w(20); out.off=take(); await quiet(); SD.state='WATCHING';
    guSay=async x=>{ log.push(x); }; const by=async q=>{ await guAsk(q); return AUD.mode; }; out.said=[await by('scanner only'), await by('let everyone talk'), await by('give the scanner priority'), await by('stop the announcements'), await by('police scanner first')]; out.leaves=['what is first on the scanner', 'play the last scanner call', 'stop talking'].map(q=>guScanSoundCmd(q)===null);
    const b=document.getElementById('sdPri2'); b.click(); out.btn=[AUD.mode, b.textContent, document.getElementById('sdPri').textContent===b.textContent, localStorage.getItem('aegis.sdPri')]; SD.cur=null; SD.q=[]; sdUI(); out.skip=[document.getElementById('sdStop').style.display]; SD.q=[{ n:'x' }]; sdUI(); out.skip.push(document.getElementById('sdStop').style.display); SD.q=[];
    const v=document.getElementById('sdSnd2'), v0=SD.snd; v.click(); out.snd2=SD.snd!==v0 && v.textContent===document.getElementById('sdSnd').textContent; out.home=['sdSnd2', 'sdPri2', 'sdStop'].every(id=>document.getElementById(id).closest('.sec[data-tab="local"]')); }
  catch(e){ out.err=String(e && e.stack || e).slice(0, 500); }
  finally { if (voice) voice(); SD.audio=null; SD.cur=null; SD.q=[]; self.Audio=A0; sdMeta=mt; intelToast=it; guSay=gs; sayNow=sn; guHush=hu; sdStart=ss; if (on0) STX.on=true; Object.assign(SD, keep); AUD.mode=m0; AUD.q=[]; AUD.tell=null; AUD.talk=0; AUD.held=null; GUIDO.state=st0; localStorage.removeItem('aegis.sdPri'); localStorage.removeItem('aegis.sdSnd'); sdUI(); }
  return out; };
// her face, drawn alone and measured: forehead, both cheeks, chin and jaw, facing the viewer and with her head turned and bowed
__G.faceTone = () => { const A=GUIDO.R, H=A.head, seen=[], out=[], rot=H.rotation.clone(), gl=A.R.getContext(), cv=A.R.domElement; let face=null, big=0; H.traverse(o=>{ if (o.isMesh && o.material.userData.even==='1.0' && !o.userData.nose){ o.geometry.computeBoundingBox(); const b=o.geometry.boundingBox, h=b.max.y-b.min.y; if (h>big){ big=h; face=o; } } });   /* the head itself, not a lid */ if (!face) return null; const mk=face.geometry.attributes.mk, mk0=mk && mk.array.slice(); if (mk){ mk.array.fill(1); mk.needsUpdate=true; }   /* the makeup is taken off to look: a pixel on the edge of her blush read differently as she swayed */
  A.S.traverse(o=>{ if ((o.isMesh || o.isSprite || o.isPoints || o.isLine) && o!==face && o.visible){ seen.push(o); o.layers.disable(0); } }); const C=new THREE.PerspectiveCamera(30, cv.width/cv.height, 0.1, 50), px=new Uint8Array(36), v=new THREE.Vector3(), c=new THREE.Vector3();
  try { for (const [rx, ry] of [[0, 0], [0.3, 0.5], [-0.25, -0.5]]){ H.rotation.set(rx, ry, 0); A.S.updateMatrixWorld(true); H.getWorldPosition(c); C.position.set(c.x, c.y, c.z+6); C.lookAt(c); C.updateMatrixWorld(true); A.R.render(A.S, C);
      const P=face.geometry.attributes.position, near=(x, y)=>{ let b=-1, d=9; for (let i=0; i<P.count; i++){ if (P.getZ(i)<=0) continue; const q=Math.hypot(P.getX(i)-x, P.getY(i)-y)-P.getZ(i)*0.5; /* the one in front, not the one under the chin */ if (q<d){ d=q; b=i; } } return b; };
      out.push([[0, 0.6], [-0.3, -0.1], [0.3, -0.1], [0, -0.5], [0.18, -0.4]].map(([x, y])=>{ const vi=near(x, y); v.fromBufferAttribute(P, vi).applyMatrix4(face.matrixWorld).project(C); gl.readPixels(Math.round((v.x+1)/2*cv.width)-1, Math.round((v.y+1)/2*cv.height)-1, 3, 3, gl.RGBA, gl.UNSIGNED_BYTE, px); return [0, 1, 2].map(k=>Math.round([...Array(9)].map((_, i)=>px[i*4+k]).sort((a, b)=>a-b)[4])); /* the middle one of a 3 by 3 patch */ })); } }
  finally { H.rotation.copy(rot); for (const o of seen) o.layers.enable(0); if (mk){ mk.array.set(mk0); mk.needsUpdate=true; } } return out; };
// round 12: a move she was asked for is not swapped for a nod when she speaks; the kiss; her neck
__G.round12 = async () => { const out={}, A=GUIDO.R, mr=Math.random; if (!A) return { noAvatar:true };
  try { Math.random=()=>0.01; A.gest=null; guTrick('jump'); out.jump=A.gest && A.gest.kind; A.gest=null; guTrick('kiss'); out.kiss=A.gest && A.gest.kind; out.moving=guMoving();
    A.gest=null; guSay('Here is a plain sentence.'); out.nodWhenIdle=A.gest && A.gest.kind; out.giggle=guGiggle(); out.lines=GU_TRICKS.kiss.some(x=>/hee/i.test(x));
    { const on=GUIDO.yesOn, gs=guSay, said=[]; try { out.yesOffInTests=on===false; GUIDO.yesOn=true; guHush(); A.gest=null;
        GUIDO.yes=0; guAck('go home'); out.ackCmd=GUIDO.yes>0 && A.gest && A.gest.kind==='hip'; GUIDO.yes=0; guAck('what is the weather'); out.ackQ=GUIDO.yes===0; guAck('is it raining?'); out.ackQ2=GUIDO.yes===0;
        GUIDO.yes=Date.now(); guSay('Heading home.'); out.yesSaid=GUIDO.said; GUIDO.yes=Date.now(); guSay("I couldn't find that."); out.yesBad=GUIDO.said; guHush();
        guSay=async x=>{ said.push(String(x)); }; await guDo(()=>{}, 'turn on the grid'); out.yesAlone=said.join('|'); said.length=0; GUIDO.yesOn=false; await guDo(()=>{}, 'turn on the grid'); out.yesOff=said.length===0; }
      finally { guSay=gs; GUIDO.yesOn=on; GUIDO.yes=0; guHush(); A.gest=null; } }
    let neck=null, skin=new Set(); A.bot.traverse(o=>{ if (o.userData.neck) neck=o; if (o.isMesh && o.visible && o.material.isMeshPhysicalMaterial && o.material.color.getHex()===0x875037) skin.add(o.uuid); });
    out.face=__G.faceTone(); { let h=null, b=0; GUIDO.R.head.traverse(o=>{ const m=o.isMesh && o.geometry.attributes.mk; if (m && m.count>b){ b=m.count; h=m; } }); let lo=9, hi=0; for (let i=0; i<h.array.length; i++){ lo=Math.min(lo, h.array[i]); hi=Math.max(hi, h.array[i]); } out.makeup=[+lo.toFixed(2), +hi.toFixed(2)]; }
    const P=neck.geometry.attributes.position, wide={}; for (let i=0; i<P.count; i++){ const k=Math.floor(i/(P.count/65)); /* ring by ring, bottom to top: where it melts onto her shoulders a ring is not level */ wide[k]=Math.max(wide[k]||0, P.getX(i)); if (!isFinite(P.getX(i)+P.getY(i)+P.getZ(i))) out.neckBad=true; }   // its narrowest; that it meets her body and her head (wider at both ends) and follows her head
    const L=Object.entries(wide).sort((a, b)=>a[0]-b[0]).map(e=>e[1]); out.neckMin=Math.min(...L); out.neckEnds=[L[0], L[L.length-1]]; const w=neck.geometry.attributes.hw; out.neckFollows=[w.getX(0), w.getX(w.count-1)]; out.skin=skin.size; out.neck=1; }
  catch(e){ out.err=String(e && e.message || e); } finally { Math.random=mr; try { guHush(); } catch(e){} A.gest=null; }
  return out; };

// "show me all cameras in my view": cameras on screen, never a place called "cameras"
__G.camView = async () => { const out={}, k={ say:guSay, ens:rcEnsure, gal:rcGallery, wall:guWall, get:getJ, res:aiResolvePlace, cl:guClaude, list:RC.list, home:LU.home, web:CAM.list, key:CAM.key, fly:flyTo, focus:CAM.focus }; let said=[], gal=[], looked=[], flew=[], pos=camera.position.clone();
  try { guSay=async x=>{ said.push(String(x)); }; guClaude=async q=>{ said.push('[CLAUDE]'); }; rcEnsure=async st=>{ state.intel.rcam=1; return { ok:true }; }; rcGallery=(t, c)=>{ gal=c.map(x=>x.id); }; guWall=()=>{}; aiResolvePlace=async q=>{ looked.push(q); return { lat:19.4, lon:-99.1, name:'Taller Cameras, Calle Melchor Ocampo, Mexico' }; }; flyTo=(...a)=>flew.push(a.map(Number));
    const cv=vecLat(viewGround()); const at=()=>guViewCenter(); camera.position.setLength(1.02); camera.updateMatrixWorld(true); await new Promise(r=>setTimeout(r, 300)); const c=at(); CAM.key=''; CAM.list=[]; CAM.focus=null;
    RC.list=[...Array(30)].map((_, i)=>({ id:'v'+i, st:'NC', src:'nc', name:'I-40 AT MILE '+i, road:'I-40', lat:c.lat+(i%6-2.5)*0.01, lon:c.lon+(i-15)*0.004 })).concat([{ id:'off', st:'NC', src:'nc', off:true, name:'OFF', lat:c.lat, lon:c.lon }, { id:'far', st:'NC', src:'nc', name:'FAR', lat:c.lat+30, lon:c.lon+30 }]);
    const ask=async q=>{ said=[]; gal=[]; await guAsk(q); return { say:said.join(' | '), n:gal.length, far:gal.includes('far'), off:gal.includes('off') }; };
    out.view=await ask('Show me all cameras in my view.'); out.forms=[]; for (const q of ['show all cameras in view', 'show me the cameras here', 'what cameras are in my view', 'show me the traffic cameras on my screen', 'are there any cameras around here', 'can you show me the cameras on the map']) out.forms.push((await ask(q)).n);
    LU.home={ lat:c.lat, lon:c.lon, name:'TEST' }; out.home=await ask('show me cameras near home'); LU.home=k.home;
    const f=await guFind({ what:'cameras', near:'view' }); out.tool=[f.kind, f.found]; out.lookedUp=looked.slice(); looked=[];
    out.shop=await ask('show me the bakeries in my view'); out.shopLooked=looked.length; out.ring=GUHL.list.length;
    RC.list=[]; out.none=await ask('show me the cameras in my view');
    out.leaves=['how many trucks are on the cameras near me', 'turn on the cameras', 'close the cameras', 'show me cameras in raleigh', 'show me the camera on i-40', 'what can you do with cameras'].filter(q=>guCamsAsk(q));
    camera.position.setLength(3); camera.updateMatrixWorld(true); out.high=await ask('show me all cameras in my view'); }
  catch(e){ out.err=String(e && e.stack || e).slice(0, 500); } finally { guSay=k.say; rcEnsure=k.ens; rcGallery=k.gal; guWall=k.wall; aiResolvePlace=k.res; guClaude=k.cl; RC.list=k.list; LU.home=k.home; CAM.list=k.web; CAM.key=k.key; CAM.focus=k.focus; flyTo=k.fly; camera.position.copy(pos); GUHL.list=[]; } return out; };
// her tone: lower and slower, never for an urgent warning
__G.tone = async () => { const out={}, U0=self.SpeechSynthesisUtterance, sp=speechSynthesis.speak, k={ tone:GUIDO.tone, voice:GUIDO.voice, rate:GUIDO.rate }, at=aiT, got=[], cl=[]; const say=async(x, how)=>{ got.length=0; await guSay(x, how); const u=got[0]; return u ? [+u.pitch.toFixed(2), +u.rate.toFixed(2)] : null; };
  try { self.SpeechSynthesisUtterance=function(x){ this.text=x; this.pitch=1; this.rate=1; }; speechSynthesis.speak=u=>{ got.push(u); setTimeout(()=>u.onend && u.onend(), 5); }; out.start=GUIDO.tone; GUIDO.voice='sys:Test'; GUIDO.rate=1;
    guTone('normal'); out.normal=await say('Plain sentence.'); guTone('warm'); out.warm=await say('Plain sentence.'); guTone('sultry'); out.sultry=await say('Plain sentence.'); out.urgent=await say('Tornado warning.', { tell:1, urgent:true }); out.kiss=await say('Mwah.', { pitch:1.22, rate:1.08 }); guTone('nonsense'); out.keeps=GUIDO.tone;
    aiT=async()=>({ speak:async(x, o)=>{ cl.push(o.rate); }, stop(){} }); GUIDO.voice='claude:buttery'; GUIDO.rate=0.75; await guSay('Hello.'); out.claude=cl[0]; aiT=at; GUIDO.voice='sys:Test';
    const by=async q=>{ await guAsk(q); return GUIDO.tone; }; out.said=[await by('normal voice'), await by('use your sultry voice'), await by('talk normally'), await by('talk sexier'), await by('warm tone')]; out.leaves=['what is the normal temperature', 'warm front', 'is it warm', 'low tide', 'deep sea'].map(q=>guToneCmd(q)===null);
    const e=document.getElementById('guTone'); e.value='sultry'; e.dispatchEvent(new Event('change')); out.ui=[GUIDO.tone, localStorage.getItem('aegis.guTone')]; await new Promise(r=>setTimeout(r, 40)); }
  catch(e){ out.err=String(e && e.stack || e).slice(0, 400); } finally { self.SpeechSynthesisUtterance=U0; try { delete speechSynthesis.speak; } catch(e){ speechSynthesis.speak=sp; } aiT=at; Object.assign(GUIDO, k); localStorage.removeItem('aegis.guTone'); guTone(k.tone); localStorage.removeItem('aegis.guTone'); GUIDO.state='idle'; } return out; };
// opening AEGIS does not play old calls again; falling behind skips the oldest; an aircraft alert puts its aircraft on the map
__G.replay = async () => { const A0=self.Audio, mt=sdMeta, it=intelToast, sy=say, ss=sdStart, sh=sdHalt, H=LU.home, sel=select, keep={ snd:SD.snd, auto:SD.auto, watch:SD.watch, calls:SD.calls, q:SD.q, on:SD.on, state:SD.state, from:SD.from, seenT:SD.seenT, all:SD.all }, on0=STX.on, q0=STX.q, b0=STX.busy, cq=STX.cache, atc=state.layers.atconly, hl={ ...GUHL }, lf=LF.last, out={}, played=[], toasts=[]; let n=0, end=null;
  const w=ms=>new Promise(r=>setTimeout(r, ms)), now=Date.now(), call=async(name, ageS)=>{ await sdNew({ p:'/t/r'+(++n)+name+'.mp3', n:'20261222_14000'+n+'_'+name+'.mp3', s:10, t:Date.now()-ageS*1000 }); await w(20); }, take=()=>played.splice(0).join(' ');
  try { sdHalt=()=>{}; self.Audio=function(){ const a={ pause(){}, play:async()=>{ played.push(SD.cur.n.replace(/^.*_|\.mp3$/g, '')); } }; Object.defineProperty(a, 'onended', { set(f){ end=f; }, get(){ return end; } }); return a; };
    sdMeta=(c, b)=>{ mt(c, b||new Uint8Array(4)); c.bytes=new Uint8Array(4); }; intelToast=(c, i, t)=>{ toasts.push(t); }; say=()=>{}; STX.on=true; STX.busy=true; STX.q=[]; STX.cache={};
    Object.assign(SD, { calls:[], q:[], auto:true, snd:true, on:true, state:'WATCHING', watch:'alarm', all:false }); sdStopAudio(true); SD.from=Date.now()-5e3; AUD.talk=0; AUD.tell=null; AUD.q=[];
    await call('old', 1500); await call('alarm', 600); await call('justnow', 30); out.past=take(); out.pastQ=SD.q.length; out.pastToasts=toasts.length; out.listed=SD.calls.length; stxApply(SD.calls.find(c=>/old/.test(c.n)), 'there is an alarm', false); await w(20); out.pastHeard=take()+toasts.length;
    await call('live', 1); out.live=take(); out.tx=STX.q.map(c=>c.n.replace(/^.*_|\.mp3$/g, '')).join(' '); { const f=end; end=null; if (f) f(); } await w(20);
    // the watcher starting by itself keeps its time; LISTEN pressed again sets it anew
    const D=SD.from; SD.on=false; ss(true); out.keeps=SD.from===D; await w(5); ss(); out.anew=SD.from>D; SD.on=true; SD.from=0; SD.state='WATCHING';
    // behind: what waited over 3 minutes is skipped, alert words get 10
    await call('A', 1); const mk=(name, ageS, hit)=>({ id:900+(++n), p:'/t/'+name, n:'x_'+name+'.mp3', t:Date.now()-ageS*1000, hit:!!hit, played:false, tg:name, text:'', bytes:new Uint8Array(4) }); SD.q=[mk('stale', 400), mk('word', 400, 1), mk('fresh', 60)]; take();
    for (let k=0; k<2; k++){ const f=end; end=null; if (f) f(); await w(20); } out.behind=take(); out.unplayed=SD.q.length;
    SD.cur=SD.cur||mk('busy', 1); SD.q=[mk('hit', 1, 1), ...Array.from({ length:29 }, (_, i)=>mk('q'+i, 60-i))]; await call('newest', 1); out.cap=[SD.q.length, SD.q[0].tg, SD.q[1].tg, /newest/.test(SD.q[29].n)];
    // the medical helicopter: hidden by ATC-READY ONLY, shown and ringed once it is announced
    LU.home={ lat:35.0, lon:-80.0, name:'TEST' }; state.layers.atconly=1; const o={ kind:'air', live:true, hex:'tst911', name:'N911TS', lat:35.05, lon:-80.08, altFt:900, gs:100, track:90, type:'EC35', desc:'EUROCOPTER EC-135', threat:'none' }; toasts.length=0;
    out.hid=!isVis(o); lfAlert(o, 9, null, true); out.shown=isVis(o); out.ring=GUHL.list.length===1 && GUHL.list[0].o===o && /LIFE FLIGHT · N911TS/.test(GUHL.list[0].label); out.toast=toasts[0]; const o2={ ...o, hex:'tst912', hl:0, routeInfo:null }; await ovAlert(o2, 2).catch(()=>{}); out.over=isVis(o2); o.hl=Date.now()-1; out.ringed=isVis(o); GUHL.list=[]; out.fades=!isVis(o); }   /* the ring keeps it on the map for its five minutes; when both have run out it is hidden again */
  catch(e){ out.err=String(e && e.stack || e).slice(0, 500); }
  finally { SD.cur=null; SD.q=[]; SD.audio=null; self.Audio=A0; sdMeta=mt; intelToast=it; say=sy; sdHalt=sh; Object.assign(SD, keep); STX.on=on0; STX.q=q0; STX.busy=b0; STX.cache=cq; lsS('aegis.stxCache', JSON.stringify(cq)); LU.home=H; state.layers.atconly=atc; Object.assign(GUHL, hl); LF.last=lf; AUD.last=0; sdUI(); lfUI(); }
  return out; };
// weather she reads out is weather near home; what an event sets off takes its turn with the scanner
__G.nearAlerts = async () => { const out={}, H=LU.home, gs=guSay, sn=sayNow, L0=GTRG.list, on0=GTRG.on, f0=GTRG.fast, W0=GW.list, ch=GUIDO.chatty, st0=GUIDO.state, lc=GUIDO.lastChat, he=GUIDO.heard, sa=GUIDO.said, m0=AUD.mode, k={ on:SD.on, state:SD.state, snd:SD.snd, q:SD.q, cur:SD.cur }, sx=state.intel.wx, gj=getJ, qa=queueAlert, ix=intel.wx, iq={ tfr:intel.tfr, tfrTotal:intel.tfrTotal, ntas:intel.ntas }; let said=[];
  const w=ms=>new Promise(r=>setTimeout(r, ms)), OK=['TORNADO WARNING', 'CLEVELAND, OK; GRADY, OK; MCCLAIN, OK · NWS NORMAN OK', 35.2, -97.4], fire=async(...a)=>{ said=[]; gtrgAlert(...a); await w(60); return said.join(' | '); }, set=q=>{ GTRG.list=[]; gtrgAdd(q); return gtrgLabel(GTRG.list[0]); };
  try { LU.home={ lat:35.0, lon:-80.0, name:'TEST' }; GTRG.on=true; GTRG.fast=true; GW.list=[]; guSay=async(x, how)=>{ said.push((how && how.tell ? 'tell:' : 'answer:')+x); };
    out.label=set('tell me when there is a tornado warning'); out.far=await fire(...OK); out.near=await fire('TORNADO WARNING', 'TEST COUNTY · NWS TEST', 35.2, -80.2);
    GTRG.list=[{ id:'old', on:true, last:0, kind:'event', ev:'there is a tornado signature or warning', re:'TORNADO', km:null, word:'', cmd:'tell me' }]; out.oldFar=await fire(...OK); out.oldNear=await fire('TORNADO WARNING', 'TEST', 35.2, -80.2);
    set('tell me when a warning is raised'); out.sat=await fire('CONJUNCTION WARNING', 'A × B'); out.usWide=await fire('INDICATOR: FLOOD WARNING', 'X', null, null, 'us'); out.homeWide=await fire('INDICATOR: FLOOD WARNING', 'X', null, null, 'home'); out.sc=await fire('STORM COMMAND: TORNADO WATCH', 'X');
    out.anyLabel=set('tell me when there is a tornado anywhere'); out.any=await fire(...OK); out.flood=set('tell me when there is flooding'); out.quake=set('tell me when there is an earthquake'); out.quakeFar=await fire('EARTHQUAKE M6.1', 'JAPAN', 36, 140);
    LU.home=null; set('tell me when there is a tornado warning'); out.noHome=await fire(...OK); LU.home={ lat:35.0, lon:-80.0, name:'TEST' };
    // the distance is from the edge of the area: home inside a wide one, near a long side, and far off
    const box=(a, b, c, d)=>({ shapes:[[[a, c], [a, d], [b, d], [b, c], [a, c]]] }); out.km=[box(34, 36, -81, -76), box(35.2, 36.2, -84, -76), box(35, 36, -98, -97)].map(a=>Math.round(wxHomeKm(a)));
    // the real path: warnings as they are read, on to her trigger
    GTRG.list=[]; gtrgAdd('tell me when there is a tornado warning'); said=[]; state.intel.wx=true; queueAlert=f=>f(); const al=(id, b, la, lo)=>({ id, event:'TORNADO WARNING', area:id, sev:'Extreme', sender:'NWS TEST', lat:la, lon:lo, ...b });
    getJ=async()=>({ nws:{ data:[al('FARVILLE', box(35, 36, -98, -97), 35.5, -97.5)] }, tfr:{ data:{ list:[], total:0 } }, ntas:{ data:[] } }); await pollUS(); await w(60); out.pollFar=said.join(' | ');
    getJ=async()=>({ nws:{ data:[al('WIDE COUNTY', box(34, 36, -81, -76), 35, -78.5)] }, tfr:{ data:{ list:[], total:0 } }, ntas:{ data:[] } }); await pollUS(); await w(60); out.pollHome=said.join(' | '); out.kmReset=toastKm===null;
    // a call is playing: an ordinary trigger waits, a tornado warning near home does not
    GUIDO.state='idle'; Object.assign(SD, { on:true, state:'WATCHING', snd:true, q:[], cur:{ n:'x' } }); AUD.mode='first'; AUD.q=[]; AUD.tell=null; AUD.talk=0;
    set('when a drone is heard, tell me'); out.wait=await fire('DRONE · 400 FT', 'NEAR HOME', 35.01, -80.01); out.waiting=AUD.q.length; SD.cur=null; AUD.last=0; await w(900); out.then=said.join(' | '); SD.cur={ n:'x' };
    set('tell me when there is a tornado warning'); out.breaksIn=await fire('TORNADO WARNING', 'TEST', 35.2, -80.2); SD.cur=null; AUD.q=[]; AUD.last=0; SD.on=false;
    // an announcement is not shown under your last question
    guSay=gs; GUIDO.heard='what did I say'; const p=guSay('Tornado warning.', { tell:1 }); out.heard=GUIDO.heard; guHush(); GUIDO.state='idle'; GUIDO.heard='what time is it'; const p2=guSay('Noon.'); out.heardAns=GUIDO.heard; guHush(); GUIDO.state='idle';
    guSay=async x=>{ said.push(String(x)); }; GTRG.list=[]; gtrgAdd('tell me when there is a tornado warning'); said=[]; await guAsk('What did I say about notifications?'); out.ask=said.join(' | '); out.leaves=['what did I say about dinner', 'what is the weather', 'what alerts are there in Texas'].map(q=>gtrgTeach(q)===null);
    out.stop=[]; for (const q of ['stop reading the tornado alerts', "don't read me all the tornado warnings aloud", 'stop the weather alerts', 'no more tornado alerts']){ GTRG.list=[]; gtrgAdd('tell me when there is a tornado warning'); gtrgAdd('when the power goes out, tell me'); said=[]; await guAsk(q); out.stop.push([GTRG.list.length, said.join(' | ')]); }
    out.stopLeaves=['stop', 'stop talking', 'stop the scanner', 'show the tornado warnings'].map(q=>gtrgTeach(q)===null); }
  catch(e){ out.err=String(e && e.stack || e).slice(0, 500); }
  finally { guSay=gs; sayNow=sn; getJ=gj; queueAlert=qa; state.intel.wx=sx; intel.wx=ix; Object.assign(intel, iq); LU.home=H; GTRG.list=L0; GTRG.on=on0; GTRG.fast=f0; GTRG.q.length=0; gtrgSave(); GW.list=W0; GUIDO.chatty=ch; GUIDO.state=st0; GUIDO.lastChat=lc; GUIDO.heard=he; GUIDO.said=sa; AUD.mode=m0; AUD.q=[]; AUD.tell=null; AUD.talk=0; Object.assign(SD, k); }
  return out; };
// round 13: outages at home, triggers, scanner tools, and what the flashing rings are
__G.round13 = async () => { const out={}, H=LU.home, gs=guSay, said=[], c0=SD.calls, p0=STX.pins, w0=SD.watch, L0=GTRG.list, on0=GTRG.on, n0={ ...NETW, log:NETW.log.slice() }, d0={ list:DUKE.list, t0:DUKE.t0, st:DUKE.st, t:DUKE.t }, hl={ ...GUHL }, f0=flyTo; let flew=null;
  try { guSay=async m=>{ said.push(String(m)); }; LU.home={ lat:35.78, lon:-78.64, name:'TEST' }; GTRG.list=[]; GTRG.on=true; GTRG.fast=true; const yes=q=>!!guLocal23(q), now=Date.now();
    // which questions are hers
    out.routeYes=['is the power out at my house', 'is the power out', 'is my power out', 'when will the power be back', 'when will the electricity be restored', 'did the power go out here', 'is the internet down', 'is my wifi working', 'when will the internet be back', 'any outages at home', 'is the power or the internet out', 'what did fire say in the last hour', 'listen for main street on the scanner', 'where are the scanner calls clustering', 'search the scanner for alarm', 'did anyone mention main street'].filter(q=>!yes(q));
    out.routeNo=['are there any power outages', 'what is the weather', 'go home', 'jump', 'what did the president say', 'show me the network exposure check', 'turn on the lights layer'].filter(yes);
    // what she says, from set-up results
    const P=(o)=>({ home_set:true, travelling:false, power:{ duke_answered:true, duke_checked:'just now', outage_at_home_likely:false, nearest:null, outages_within_5mi:0, customers_out_within_5mi:0, this_computer:{ on:'mains', battery_percent:100, has_battery:false }, ...(o.power||{}) }, internet:{ up:true, down_since:null, why:'', router_answers:null, drops_last_24h:0, last_drop:null, restore_estimate:null, ...(o.internet||{}) } });
    const etr=new Date(); etr.setHours(23, 30, 0, 0); const nearO={ miles:0.3, direction:'northeast', customers:42, cause:'Tree', status:'Crew assigned', since:now-40*60e3, restore_at:etr.getTime(), restore_by:guWhenT(etr.getTime()), lat:35.783, lon:-78.637 };
    out.sayNone=guHomeOutSay(P({}), 'power'); out.sayHome=guHomeOutSay(P({ power:{ outage_at_home_likely:true, nearest:nearO, this_computer:{ on:'battery', battery_percent:63, has_battery:true } } }), 'power');
    out.sayNetUp=guHomeOutSay(P({}), 'internet'); out.sayNetDown=guHomeOutSay(P({ internet:{ up:false, down_since:now-12*60e3, why:'your router answers but nothing beyond it does, so the fault is with your internet provider or the modem', router_answers:true } }), 'internet');
    out.sayBoth=guHomeOutSay(P({ power:{ outage_at_home_likely:true, nearest:nearO }, internet:{ up:false, down_since:now-12*60e3, why:'', router_answers:false } }), 'both');
    // the live path: Duke's list as read, the connection as it is
    for (let i=0; i<600 && DUKE.busy; i++) await new Promise(r=>setTimeout(r, 50));   /* a real check still running would fail here (no internet) and undo the set-up */
    DUKE.list=[{ lat:35.783, lon:-78.637, cust:42, cause:'Tree', status:'Crew assigned', start:now-40*60e3, etr:etr.getTime(), d:0.43, id:'t1' }, { lat:35.9, lon:-78.6, cust:300, cause:'', status:'', start:null, etr:null, d:13.8, id:'t2' }]; DUKE.t0=true; DUKE.st='1 OUTAGE'; DUKE.t=now;
    { const dp=dukePoll; try { dukePoll=async()=>{}; const r=await guHomeOut(); out.live={ likely:r.power.outage_at_home_likely, miles:r.power.nearest && r.power.nearest.miles, by:r.power.nearest && r.power.nearest.restore_by, n5:r.power.outages_within_5mi, net:r.internet.up, note:/login/.test(r.internet.note), est:r.internet.restore_estimate }; } finally { dukePoll=dp; } }
    // the connection going down and coming back: logged, announced, and it sets off a trigger
    out.addNet=gtrgAdd('when the internet goes down, tell me').ok; out.addBack=gtrgAdd('when the internet comes back, say we are back').ok; NETW.up=true; NETW.log=[]; said.length=0;
    netSet(false, 'this computer cannot reach your router, so it is the Wi-Fi or the router itself', false); await gsleep(300); out.downLog=NETW.log.length===1 && !NETW.log[0].u && NETW.up===false; out.downSaid=said.join(' | ');
    said.length=0; netSet(true); await gsleep(300); out.upLog=!!NETW.log[0].u && NETW.up===true; out.upSaid=said.join(' | ');
    // reading "when" and "what" out of a sentence
    const pz=x=>{ const p=gtrgParse(x); return p ? (p.kind==='time' ? `T ${p.hh}:${p.mm} ${p.days} | ${p.cmd}` : `E ${p.re}${p.word ? ' ['+p.word+']' : ''}${p.km ? ' <'+Math.round(p.km)+'km' : ''} | ${p.cmd}`) : null; };
    out.parse={ a:pz('every day at 7 am, give me the briefing'), b:pz('At 7:30 p.m. on weekdays go home then tell me the weather'), c:pz('every morning at seven give me the briefing'), d:pz('give me the briefing every Monday at 9 am'), e:pz('at noon, say lunch time'),
      f:pz('when a plane squawks emergency within 50 miles, go there and tell me'), g:pz('When the power goes out, tell me'), h:pz('tell me when the scanner mentions Main Street'), i:pz('whenever the internet comes back blow me a kiss'), j:pz('if there is a tornado near home, go there and tell me'), k:pz('at 5 show me the traffic') };
    out.parseNo=['when I say bedtime, do: go home', 'what is the weather at 7 pm', 'when is the next launch', 'at what time is sunset', 'when will the power be back', 'if it rains tell me'].filter(x=>gtrgParse(x));
    // a time trigger runs once when its minute comes, not before and not twice
    GTRG.list=[]; said.length=0; const ra=gtrgAdd('every day at 7 am, say good morning'); out.timeAdd=ra.ok && ra.when; const D=(h, m)=>{ const d=new Date(); d.setHours(h, m, 5, 0); return d; };
    out.tickEarly=gtrgTick(D(6, 59)); out.tick=gtrgTick(D(7, 0)); out.tickAgain=gtrgTick(D(7, 1)); out.tickLate=gtrgTick(D(7, 30)); await gsleep(400); out.timeSaid=said.join(' | ');
    // an event trigger: the right alert, near enough, runs it; the place and the alert reach its steps
    GTRG.list=[]; said.length=0; flyTo=(la, lo)=>{ flew=[la, lo]; }; gtrgAdd('when a plane squawks emergency within 50 miles, go there and tell me');
    out.evFar=gtrgAlert('EMERGENCY SQUAWK 7700 · N123AB', 'CESSNA · 4,500 FT', 40.7, -74.0); out.evOther=gtrgAlert('LIGHTNING NEAR HOME', '3 STRIKES', 35.79, -78.65); out.evNear=gtrgAlert('EMERGENCY SQUAWK 7700 · N123AB', 'CESSNA · 4,500 FT', 35.9, -78.8); await gsleep(400);
    out.evFlew=!!flew && Math.abs(flew[0]-35.9)<1e-6; out.evSaid=said.join(' | '); GTRG.fast=false; const pn=performance.now; performance.now=()=>60000; out.evAgain=gtrgAlert('EMERGENCY SQUAWK 7700 · N123AB', 'CESSNA', 35.9, -78.8); performance.now=pn;
    // listing, forgetting, pausing; the panel
    GTRG.fast=false; GTRG.list=[]; gtrgAdd('every day at 7 am, give me the briefing'); gtrgAdd('when the power goes out, tell me'); out.panel=document.querySelectorAll('#guTrgL [data-ti]').length; said.length=0;
    const run=async q=>{ const f=gtrgTeach(q); if (f) await f(); return !!f; }; out.list=await run('what are my triggers'); out.listSaid=said.join(' | '); out.forget=await run('forget the 7 am trigger'); out.left=GTRG.list.length; out.pause=await run('pause triggers') && GTRG.on===false; out.resume=await run('resume triggers') && GTRG.on===true;
    out.paused=(()=>{ GTRG.on=false; GTRG.fast=true; const k=gtrgAlert('POWER OUTAGE 0.4 MI NE OF HOME', '42 CUSTOMERS', 35.78, -78.64); GTRG.on=true; return k; })();
    const tl=GU_TOOLS2.filter(x=>['home_outage_status', 'add_trigger', 'triggers', 'scanner_search', 'scanner_hotspots', 'scanner_alert_words'].includes(x.name)); out.tools=tl.length; const tr=await tl.find(x=>x.name==='triggers').execute({}); out.toolList=tr.triggers.length;
    // the scanner: who said what, the words to listen for, and where the calls are
    const C=(t, tg, tx)=>({ id:1, p:'/x/'+t, t, tg, text:(tg+' '+tx).toUpperCase(), tx, hit:false, played:true });
    SD.calls=[C(now-10*60e3, 'Chatham Fire Dispatch', 'Engine 12 respond to a fire alarm at 400 Main Street'), C(now-30*60e3, 'Chatham Fire Dispatch', 'Smoke investigation on Oak Lane'), C(now-20*60e3, 'Chapel Hill PD Dispatch', 'Traffic stop on Main Street'), C(now-5*3600e3, 'Chatham Fire Dispatch', 'Earlier call')];
    STX.pins=[{ lat:35.72, lon:-79.17, a:'400 MAIN ST', tg:'Chatham Fire Dispatch', t:now-10*60e3, tx:'fire alarm', p:'a' }, { lat:35.721, lon:-79.171, a:'MAIN ST & OAK LN', tg:'Chapel Hill PD Dispatch', t:now-20*60e3, tx:'traffic stop', p:'b' }, { lat:35.9, lon:-79.05, a:'10 ELM ST', tg:'Chapel Hill PD Dispatch', t:now-60*60e3, tx:'alarm', p:'c' }];
    const s1=scSearch({ who:'fire', window:' in the last hour' }); out.sc1={ n:s1.calls, w:s1.window, say:scSearchSay(s1) }; const s2=scSearch({ word:'main street', window:'last 6 hours' }); out.sc2={ n:s2.calls, pins:s2.pins.length }; out.sc3=scSearch({ who:'zebra patrol unit' }).error ? 'none' : 'found';
    const h=scHot({}); out.hot={ placed:h.placed, top:h.spots[0] && h.spots[0].calls, around:h.spots[0] && h.spots[0].around, n:h.spots.length, say:scHotSay(h) };
    SD.watch=''; out.wAdd=scWordAdd('Main Street') && sdWords().includes('MAIN STREET') && SD.calls[0].hit===true; out.wDel=scWordDel('main street') && !sdWords().length;
    GTRG.list=[]; gtrgAdd('tell me when the scanner mentions Oak Lane'); out.wTrig=sdWords().includes('OAK LANE');
    // what the flashing rings are
    guHilite([{ lat:35.78, lon:-78.64, label:'⚡ 13 OUT', sub:'' }, { lat:35.79, lon:-78.65, label:'⚡ 26 OUT', sub:'' }], 'duke'); out.rings=mapNowSay('what are the flashing yellow lights i\'m looking at'); out.ringsRoute=!!guLocal22('what are the flashing yellow lights I\'m looking at'); }
  catch(e){ out.err=String(e && e.stack || e).slice(0, 400); }
  finally { guSay=gs; flyTo=f0; LU.home=H; SD.calls=c0; STX.pins=p0; SD.watch=w0; try { localStorage.setItem('aegis.sdWatch', w0); } catch(e){} GTRG.list=L0; GTRG.on=on0; GTRG.fast=false; GTRG.q.length=0; gtrgSave(); Object.assign(NETW, n0); Object.assign(DUKE, d0); Object.assign(GUHL, hl); try { localStorage.removeItem('aegis.netLog'); } catch(e){} }
  return out; };
// round 14: what flew over the house (sky memory), and learning from corrections
__G.round14 = async () => { const out={}, H=LU.home, gs=guSay, said=[], F0={ log:FLY.log, on:FLY.on, elev:FLY.elev, km:FLY.km }, X0=GFIX.list, a0=airs.slice(), la0=liveAir, sel0=state.selected, M0=GMAC.list, f0=flyTo, cl0=guClaude, ag0=aiGoto; let calls=0;
  try { guSay=async m=>{ if (GUIDO.pre){ m=GUIDO.pre.s+m; GUIDO.pre=null; } said.push(String(m)); }; LU.home={ lat:35.78, lon:-78.64, name:'TEST' }; FLY.on=true; FLY.elev=400; FLY.km=5; GFIX.list=[]; GMAC.list=[];
    const D=(ago, h, m)=>{ const d=new Date(); d.setDate(d.getDate()-ago); d.setHours(h, m||0, 0, 0); return d.getTime(); }, P=(t, o)=>Object.assign({ t, h:'a00001', n:'N100AB', ty:'C172', r:'N100AB', c:'A1', m:0, hl:0, md:0, d:1.6, a:2400, g:110, tr:90, p:[35.8, -78.7, 35.78, -78.64, 35.76, -78.6], db:60 }, o);
    // reading times out of a question, at a fixed "now" (a Wednesday, 3 pm)
    const N=new Date(2026, 10, 18, 15, 0, 0).getTime(), w=q=>{ const r=skyWin(q, N); if (!r) return null; const z=x=>{ const d=new Date(x); return `${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; }; return z(r[0])+' > '+z(r[1]); };
    out.win={ a:w('what flew over between 2 and 4 last night'), b:w('between 2 and 4 a.m. this morning'), c:w('any helicopters around 3 am'), d:w('last night'), e:w('yesterday'), f:w('on Saturday'), g:w('between ten and eleven last night'), h:w('between 11 pm and 1 am'), i:w('yesterday afternoon'), j:w('in the last 3 hours'), k:w('from noon to 2 pm yesterday'), l:w('between 2 and 4'), m:w('this week') }; out.winNone=['what flew over my house', 'have you seen this plane before', 'at 3000 feet'].filter(q=>skyWin(q, N));
    // which questions are hers
    const yes=q=>!!guLocal24(q); state.selected=null;
    out.yesMiss=['what flew over last night', 'what flew over my house between 2 and 4 last night', 'any helicopters over my house last night', 'were there any helicopters last night', 'how many planes flew over today', 'what was the lowest plane this week', 'what was the loudest plane last night', 'when was the last helicopter over my house', 'who are the regulars', 'what planes fly over every day', 'which flights come over the most often', 'what is coming over next', "what's about to fly over my house", 'what plane is next', 'how often does Delta 1234 fly over', 'have you seen N123AB before', 'when does DAL1234 usually fly over', 'have you seen this plane before', 'did any military aircraft fly over yesterday', 'show me the helicopters that flew over this week'].filter(q=>!yes(q));
    out.noMiss=["what's flying over my house", 'what is overhead', 'show me helicopters near home', 'how many planes are over Japan', 'what flew over Raleigh last night', 'any flight delays today', 'show me the planes', 'track Delta 1234', 'when is the next launch', 'what storms are coming next', 'any drones over my house last night', 'have you seen it before', 'when is it due', 'go home', "what's the next flight to Denver", 'any police calls last night', 'when will the power be back', 'what happened last night', 'have you seen the news', 'is it going to rain tonight'].filter(yes);
    // an empty log says so; a log with a hole says it was closed, not that the sky was empty
    const ask=async q=>{ said.length=0; await guAsk0(q); return said.join(' | '); };
    FLY.log=[]; out.empty=await ask('what flew over last night');
    // three weeks: DAL1234 every weekday about 6:40 pm (a different aircraft each day), a helicopter now and then, one low loud jet
    const L=[]; let i=0; for (let k=20; k>=1; k--){ const t=D(k, 18, 35+(k*7)%11), wd=new Date(t).getDay(); if (wd>=1 && wd<=5) L.push(P(t, { h:'d'+(i++), n:'DAL1234', ty:'B738', c:'A3', a:11400, d:2.4, db:58 })); L.push(P(D(k, 12, (k*37)%60), { h:'e'+k, n:'N'+(200+k)+'ZZ' })); L.push(P(D(k, 17, 10), { h:'f'+k, n:'N'+(400+k)+'YY' })); }
    L.push(P(D(1, 2, 14), { h:'h1', n:'LIFE1', ty:'EC45', c:'A7', hl:1, md:1, a:1500, d:0.6, db:79 }), P(D(5, 3, 0), { h:'h1', n:'LIFE1', ty:'EC45', c:'A7', hl:1, md:1, a:1900, d:1, db:75 }), P(D(9, 2, 40), { h:'h2', n:'LIFE2', ty:'EC45', hl:1, md:1 }), P(D(14, 2, 55), { h:'h2', n:'LIFE2', ty:'EC45', hl:1, md:1 }), P(D(18, 2, 20), { h:'h2', n:'LIFE2', ty:'EC45', hl:1, md:1 }), P(D(2, 14, 0), { h:'j1', n:'RCH77', ty:'C130', c:'A4', m:1, a:1200, d:0.4, db:84 }));
    FLY.log=L.filter(r=>r.t<Date.now()).sort((a, b)=>a.t-b.t);
    out.heli=await ask('any helicopters over my house this week'); out.card=!$('guWall').hidden && /HELICOPTERS/.test($('guWallT').textContent) && document.querySelectorAll('#skyBox svg circle').length===2 && document.querySelectorAll('#skyBox .it').length===2; out.low=await ask('what was the lowest plane this week'); out.many=await ask('what flew over this month'); out.mil=await ask('did any military aircraft fly over this week');
    out.none=await ask('any Black Hawks over my house this week'); out.hole=await ask('what flew over yesterday between 4 am and 5 am'); out.last=await ask('when was the last helicopter over my house');
    const R=skyRegs(); out.regs=R.map(x=>[skyName(x.r), x.p.kind, Math.round(x.p.usual), x.p.onDays, x.p.ofDays, x.p.next ? new Date(x.p.next).getDay() : null, x.p.next>Date.now()-20*60e3]); out.regSay=await ask('who are the regulars'); out.regCard=document.querySelectorAll('#skyBox [data-sky]').length;
    document.querySelector('#skyBox [data-sky]').click(); out.regClick=document.querySelectorAll('#skyBox svg circle').length; out.often=await ask('how often does Delta 1234 fly over'); out.dl=skyFind('DL1234').length; out.newOne=await ask('have you seen N999XX before');
    // "this plane": the one selected
    state.selected={ hex:'h1', name:'LIFE1', kind:'air', live:true, reg:'' }; out.thisOne=await ask('have you seen this plane before'); out.it=yes('have you seen it before'); state.selected=null;
    // what is coming next: one inbound that will pass overhead, one that will miss, one going away, one on the ground
    liveAir=true; const A=(name, lat, lon, track, x)=>Object.assign({ kind:'air', live:true, ground:false, hex:name, name, lat, lon, track, gs:300, altFt:9000, type:'B738', reg:'' }, x), setA=L=>airs.splice(0, airs.length, ...L); setA([A('UAL55', 35.78, -79.14, 90), A('AAL9', 35.78, -79.14, 45), A('SWA3', 35.78, -78.3, 90), A('JBU4', 35.7, -78.64, 0, { ground:true }), A('N5', 36.1, -78.63, 180, { gs:120, altFt:2500, type:'C172' })]);
    out.next=skyNext(20).map(x=>[x.o.name, Math.round(x.s/6)/10, Math.round(x.miss*10)/10]); out.nextSay=await ask("what's coming over next"); setA([]); out.nextNone=await ask("what's coming over next"); setA(a0); liveAir=la0;
    const T=GU_TOOLS2.find(x=>x.name==='sky_memory'); const tr=await T.execute({ action:'regulars' }), tp=await T.execute({ action:'past', question:'helicopters this week' }), t1=await T.execute({ action:'plane', id:'Delta 1234' }); out.tool={ reg:tr.regulars[0] && tr.regulars[0].flight, past:tp.matched, plane:t1.passes, sched:t1.keeps_a_schedule };
    out.btns=['skyReg', 'skyNxt', 'skyCal'].every(k=>typeof $(k).onclick==='function'); $('skyCal').click(); out.calDots=document.querySelectorAll('#skyBox svg circle').length===FLY.log.length;
    // how long an answer takes with a full log (25,000 passes)
    const big=[]; for (let k=0; k<25000; k++) big.push(P(Date.now()-k*100e3, { h:'x'+(k%3000), n:k%2 ? 'AAL'+(k%900) : 'N'+(k%1500)+'Q' })); const keep=FLY.log; FLY.log=big.reverse(); let t0=performance.now(); skyRegs(); out.msRegs=Math.round(performance.now()-t0); t0=performance.now(); skyPast('helicopters last night'); out.msPast=Math.round(performance.now()-t0); FLY.log=keep; $('guWallX').click();

    // ----- corrections -----
    const cl=[]; guClaude=async q=>{ calls++; cl.push(q); return guSay('CLAUDE:'+q); }; aiGoto=async o=>{ calls++; flyTo(10, 10, 0.05, true); return { flew_to:o.query }; }; const list=()=>GFIX.list.map(x=>x.say+'>'+x.to).join(';'); const full=async q=>{ said.length=0; GUIDO.inAsk=Date.now(); await guAsk(q); return said.join(' | '); };
    GFIX.prev=null; out.cold=!!gfixRead('no, I meant go home');   /* nothing to correct yet */
    // she guessed (a town), you meant home: the map goes there, and the words are learned
    flyTo(LU.home.lat, LU.home.lon, 0.02, true); await full('go to hope'); out.wentWrong=fly && fly.lat===10; out.fix1=await full('No, I meant go home'); out.fix1Eye=fly && Math.abs(fly.lat-35.78)<0.01; out.fix1List=list(); calls=0; out.again=await full('go to hope'); out.againCalls=calls; out.used=GFIX.list[0] && GFIX.list[0].n;
    out.kept=JSON.parse(localStorage.getItem('aegis.guFixes')||'[]').length; out.ui=document.querySelectorAll('#guFixL [data-fx]').length;
    // "that's wrong": put back, asked, then told
    GFIX.list=[]; flyTo(35.78, -78.64, 0.02, true); await full('go to the pad'); out.wrongSay=await full("That's wrong."); out.wrongBack=fly && Math.abs(fly.lat-35.78)<0.01 && Math.abs(zoomTarget-1.02)<1e-6; out.wrongThen=await full('take me home'); out.wrongList=list(); out.forget=await full('forget that'); out.forgetList=list();
    // a detail changed: done, not learned; the same correction twice is learned
    const mean=(a, b)=>{ const r=gfixMean(a, b); return r && r.q; }; out.mean=[mean('go to Paris', 'Paris Texas'), mean('go to springfield', 'the one in Illinois'), mean("what's the weather in Paris", 'London'), mean("what's the weather", 'tomorrow'), mean('show me the planes', 'ships'), mean('show me crashes near Durham', 'near Raleigh'), mean('jump', 'dance'), mean('take me to the pad', 'home')];
    await full('go to Paris'); out.det=await full('no, I meant Paris Texas'); out.detList=list(); out.det2=await full('remember that'); out.det2List=list(); GFIX.list=[]; GFIX.once.clear();
    await full('go to Rome'); await full('I meant Rome Georgia'); const one=list(); await full('go to Rome'); await full('I meant Rome Georgia'); out.twice=[one, list()];
    // a good request of its own is not taken over without being told to
    GFIX.list=[]; GFIX.once.clear(); await full('go home'); out.good=await full('no, I meant jump'); out.goodList=list();
    // switches she flipped go back
    GFIX.list=[]; { const c=nvControls().find(c=>c.kind==='switch' && c.name==='satellites') || nvControls().find(c=>c.kind==='switch' && c.el.dataset.l), was=nvOn(c); await full(`turn ${was ? 'off' : 'on'} ${c.name}`); const flipped=nvOn(c)!==was; await full('wrong'); out.sw=[c.name, flipped, nvOn(c)===was]; await full('never mind'); }
    // you moved the map yourself after she did: it is left where you put it
    flyTo(35.78, -78.64, 0.02, true); await full('go to nowhereville'); fly={ lat:50, lon:5 }; await full("that's not what I asked for"); out.mine=fly && fly.lat===50; await full('never mind');
    // what is a correction, and what is not
    GFIX.prev={ q:'go to hope', t:Date.now(), eye:gfixEye(), grp:NV.grp }; GFIX.wait=0; GFIX.last=null; const rd=q=>{ GFIX.wait=0; return !!gfixRead(q); };
    out.corrMiss=['no, I meant go home', 'No I said go home.', 'I said go home', 'what I meant was go home', 'no, go home', "that's not what I meant", "That's wrong", 'wrong', 'you misunderstood', "that's not it, I wanted the weather", 'no no, I meant the scanner', 'not that, show me the ships'].filter(q=>!rd(q));
    out.corrNo=['no', 'nope', 'I wanted to know the weather', 'no problem', 'no thanks', 'when I say bedtime I mean go home', "what's wrong with the radar", 'is the power out', 'go home', 'I mean it', 'wrong way drivers near me', 'no fly zones near me', 'sorry', 'not bad', "that's great"].filter(rd);
    // a wrong lesson is dropped when the words are corrected again
    GFIX.list=[]; GFIX.once.clear(); gfixAdd('hit the pad', 'dance'); await full('hit the pad'); await full('no, I meant go home'); out.relearn=list(); out.listSay=await full('what have you learned from me'); out.noLoop=(()=>{ GFIX.list=[{ say:'aa bb', to:'cc dd' }, { say:'cc dd', to:'aa bb' }]; return true; })(); await full('aa bb'); out.loopOk=true;
    // the words you taught her yourself come first
    GFIX.list=[]; gfixAdd('bedtime', 'dance'); gmacAdd('bedtime', 'say good night'); out.macroFirst=await full('bedtime');
    const CT=GU_TOOLS2.find(x=>x.name==='corrections'); GFIX.list=[]; await CT.execute({ action:'learn', said:'the usual', meant:'give me the briefing' }); out.ctool=(await CT.execute({ action:'list' })).corrections.length===1 && (await CT.execute({ action:'forget', said:'the usual' })).ok && !GFIX.list.length;
  } catch(e){ out.err=String(e && e.stack || e).slice(0, 500); }
  finally { guSay=gs; LU.home=H; Object.assign(FLY, { log:F0.log, on:F0.on, elev:F0.elev, km:F0.km }); GFIX.list=X0; gfixSave(); GFIX.prev=null; GFIX.wait=0; GFIX.last=null; GMAC.list=M0; gmacSave(); airs.splice(0, airs.length, ...a0); liveAir=la0; state.selected=sel0; flyTo=f0; guClaude=cl0; aiGoto=ag0; fly=null; try { $('guWallX').click(); } catch(e){} }
  return out; };
// round 15: the training session (she says a word, you repeat it), what it learns, and the ring
__G.round15 = async () => { const out={}, gs=guSay, said=[], T0={ map:TRNS.map, ok:TRNS.ok, gap:TRNS.gap }, p0=GWAKE.proc, m0=GWAKE.mine, gf=gwFollow, cl0=guClaude, X0=GFIX.list; let follows=0;
  try { guSay=async m=>{ if (GUIDO.pre){ m=GUIDO.pre.s+m; GUIDO.pre=null; } said.push(String(m)); }; gwFollow=()=>{ follows++; return true; }; guClaude=async q=>guSay('CLAUDE:'+q); GFIX.list=[]; TRNS.map={}; TRNS.ok={}; TRNS.gap=0; GWAKE.mine=[]; const say=async(q, v=true)=>{ said.length=0; await guAsk(q, v); return said.join(' | '); };
    GWAKE.proc=null; const d0=GUIDO.dict; GUIDO.dict=null; out.deaf=await say('training session'); GUIDO.dict=d0; GWAKE.proc={ kill(){} };
    out.start=await say('Training session.'); out.words=TRNS.words.length; out.first=TRNS.words[0]; out.uniq=new Set(TRNS.words).size; out.follow=follows; TRNS.words=[guN(), 'home', 'radar', 'scanner', 'twirl', 'zoom in', 'jump', 'weather', 'traffic', 'dance'];
    out.name=await say('Penny Boop'); out.mine=GWAKE.mine.slice(); out.typed=await say('home', false); out.near=await say('Hope.'); out.right=await say('radar'); out.far1=await say('banana bread'); out.far2=await say('scanner'); out.rep=await say('repeat'); out.skip=await say('skip');
    trnQuiet(); await gsleep(20); out.quiet=said[said.length-1]; await say('zoom in'); await say('jump'); await say('whether'); await say('traffic'); out.end=await say('dance'); out.off=!TRNS.on; out.map={ ...TRNS.map }; out.kept=JSON.parse(localStorage.getItem('aegis.guEar')||'{}').hope; out.ui=document.querySelectorAll('#guTrnL [data-eh]').length;
    // used: only a spoken request that makes no sense as heard, and does once put right
    out.fix=[trnFix('go to hope'), trnFix('go to Hope Arkansas'), trnFix('turn on the radar'), trnFix('tell me whether it rains')];
    out.next=trnPick().slice(1).some(w=>['home', 'radar', 'zoom in'].includes(w)); await say('training session'); out.stop=await say('stop'); await say('training session'); out.req=await say('what is the weather going to be like tomorrow morning'); out.reqOff=!TRNS.on;
    await say('training session'); trnQuiet(); trnQuiet(); said.length=0; trnQuiet(); await gsleep(20); out.gone=said.join(' | '); out.cmdNo=['training', 'when is the next training session at the airport', 'any military training flights'].filter(q=>trnCmd(q));
    // the ring: her right hand only, on the back of the middle finger, moving with it, small, one piece to draw
    const A=GUIDO.R; if (A && A.arms){ const R=[]; A.bot.traverse(o=>{ if (o.userData && o.userData.ring) R.push(o); }); const u=A.arms[0].userData; out.ring={ n:R.length, right:u.sx===-1 && R[0] && R[0].parent===u.hand }; const at=()=>R[0].matrix.elements.slice(12, 15), keep=u.F4.c; u.F4.c=[0.1, 0.1, 0.1, 0.1]; u.pose(); const a=at(); u.F4.c=[0.1, 1.3, 0.1, 0.1]; u.pose(); const b=at(); u.F4.c=keep; u.pose(); R[0].geometry.computeBoundingBox(); const bb=R[0].geometry.boundingBox; out.ring.moves=Math.hypot(a[1]-b[1], a[2]-b[2])>0.01; out.ring.size=+(bb.max.z-bb.min.z).toFixed(4); out.ring.back=-bb.min.z>bb.max.z; }
  } catch(e){ out.err=String(e && e.stack || e).slice(0, 500); }
  finally { guSay=gs; gwFollow=gf; guClaude=cl0; GWAKE.proc=p0; GWAKE.mine=m0; try { localStorage.setItem('aegis.wakeMine', JSON.stringify(m0||[])); } catch(e){} Object.assign(TRNS, T0, { on:false }); trnSave(); GFIX.list=X0; GFIX.prev=null; }
  return out; };

// ---- round 16: name and memory, scanner words, routine, wardrobe, her body unchanged under clothes, lifelike ----
__G.bodyPrint = () => { const A=GUIDO.R, out=[]; let n=0; A.bot.traverse(o=>{ if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; let w=o; while (w){ if (w.userData.wear) return; w=w.parent; } for (const pl of [A.plume, A.twin && A.twin.plume]){ let q=o; while (pl && q){ if (q===pl) return; q=q.parent; } }
  let live=!!o.userData.armSkin; for (const a of A.arms){ let q=o; while (q){ if (q===a.userData.hand) live=true; q=q.parent; } } const P=o.geometry.attributes.position; let h=2166136261>>>0; if (!live) for (let i=0; i<P.array.length; i++) h=Math.imul(h^Math.round(P.array[i]*1e4), 16777619)>>>0; n+=P.count; out.push(o.geometry.type+P.count+h); });
  let H=2166136261>>>0; for (const c of out.join()) H=Math.imul(H^c.charCodeAt(0), 16777619)>>>0; return { n, H }; };
__G.round16 = async () => { const out={}, gs=guSay, said=[], A=GUIDO.R, keep={ facts:GMEM.facts, convo:GMEM.convo, learn:GMEM.learn, msgs:GUIDO.msgs, you:GUIDO.you, ear:EAR.d, mine:EAR.mine, log:RTN.log, no:RTN.no, day:RTN.day, rm:RTN.mode, wo:WR.out, wh:WR.hat, wt:WR.top, hl:GUHL.list, ht:GUHL.t, st:GUIDO.state, last:GUIDO.lastAct, act:AWAY.act, mood:GUIDO.mood }; guSay=async x=>{ said.push(x); }; const last=()=>said[said.length-1]||'', runs=async f=>{ if (!f) return 'NO MATCH'; await f(); return last(); };
  try {
    // her name for you
    GMEM.learn=true; GUIDO.you='Big Poppa'; GMEM.facts=[{ text:'My name is Kansen' }, { text:'I have a dog', ok:1 }]; GMEM.convo=[]; GUIDO.msgs=[{ role:'assistant', content:'Your name on file is Kansen' }, { role:'user', content:'show me ships' }];
    out.held=GMEM.facts.map(gmHeld); out.notMine=await runs(gmNameCmd("that's not my name", '')); out.afterDrop=[GMEM.facts.map(f=>f.text), GUIDO.msgs.length];
    const p=gmPropose('My name is Kanson'); out.prop={ saved:p.saved, asks:/NOT SAVED/.test(p.note), n:GMEM.facts.length }; await runs(gmAnswer('no')); out.no=GMEM.facts.length; gmPropose('I drive a red truck'); await runs(gmAnswer('yes')); out.yes=GMEM.facts.map(f=>f.text); out.stale=gmAnswer('yes')===null;
    out.askName=await runs(gmNameCmd('my name is robert', '')); out.unsaved=!GMEM.facts.some(f=>/robert/i.test(f.text)); await runs(gmAnswer('yes')); out.named=GMEM.facts.some(f=>f.ok && /Robert/.test(f.text)); out.selfLearn=await runs(gmNameCmd('are you learning things on your own', ''));
    // scanner words
    const el=(n, h, p)=>({ tags:Object.assign({ name:n }, h ? { highway:h } : { place:p }) }); EAR.d=Object.assign(earRead({ elements:[el('Jones Ferry Road', 'secondary'), el('Weaver Dairy Road', 'secondary'), el('Farrington Road', 'tertiary'), el('Carrboro', null, 'town')] }), { k:'x', t:Date.now() }); EAR.mine=[];
    out.ear={ roads:EAR.d.roads.length, towns:EAR.d.towns[0], fix:earStreet('204 JONES FERRI ROAD'), leave:earStreet('12 MAPLE STREET'), same:earStreet('FARRINGTON ROAD') }; await runs(earCmd('teach the scanner the word timberlyne')); const pr=earPrompt(null); out.ear.mine=EAR.mine.slice(); out.ear.prompt=/Jones Ferry Road/.test(pr) && /timberlyne/i.test(pr) && pr.length<820; out.ear.echo=[earEcho('Weaver Dairy Road, Farrington Road', 'Weaver Dairy Road, Farrington Road, Jones'), earEcho('copy that', pr)]; out.ear.none=(()=>{ const d=EAR.d, m=EAR.mine, c=SD.calls; EAR.d=null; EAR.mine=[]; SD.calls=[]; const x=earPrompt(null); EAR.d=d; EAR.mine=m; SD.calls=c; return x; })();
    // routine
    const D=864e5, at=(d, h, m)=>{ const x=new Date(Date.now()-d*D); x.setHours(h, m, 0, 0); return x.getTime(); }, now=at(0, 7, 5); RTN.mode='ask'; RTN.no={}; RTN.day={}; RTN.offer=null; RTN.log=[1, 2, 4].map((d, i)=>({ k:'wx', q:"what's the weather", t:at(d, 7, i*6) })).concat([1, 2].map(d=>({ k:'sh', q:'show me the ships', t:at(d, 7, 0) }))); const H=rtnHabits(now), du=rtnDue(now); out.rtn={ n:H.length, q:H[0] && H[0].q, days:H[0] && H[0].days, due:du && du.k, noon:rtnDue(at(0, 12, 0)) };
    const no=async()=>{ RTN.offer={ k:'wx', q:"what's the weather", until:Date.now()+6e4 }; return runs(rtnAnswer('no thanks')); }; await no(); out.rtn.second=await no(); out.rtn.stopped=rtnDue(now)===null; RTN.offer={ k:'wx', q:'x', until:Date.now()+6e4 }; out.rtn.other=rtnAnswer('show me ships')===null && RTN.offer===null; out.rtn.say=await runs(rtnCmd("what's my routine")); rtnSet('off'); out.rtn.off=rtnTick(now)===null;
    { const L=document.getElementById('left'), c0=L.classList.contains('lpClosed'), k0=GUIDO.heard; L.classList.remove('lpClosed'); RTN.mode='ask'; rtnNote('close the panel'); const k=gmacKnows('close the panel'); out.rtn.dry=k && !L.classList.contains('lpClosed'); L.classList.toggle('lpClosed', c0); rtnSet('off'); }
    // clothes: what is chosen and when, what she answers, and that nothing about her changes
    const day=(m, d, W)=>{ const o=wrAuto(new Date(2026, m-1, d, 12), Object.assign({ f:null, rain:false, game:null }, W)); return (o.out||'-')+'/'+(o.hat||'-'); }; out.auto=[day(12, 23), day(12, 31), day(10, 31), day(7, 4), day(3, 17), day(6, 10), day(6, 10, { rain:true }), day(1, 20, { f:30 })];
    wrSet('none', 'none'); wrTopPick('black'); const shoe0=SHO.now; shoSet('none');   /* (each outfit has its own shoes, tested in suite 74: here only what is under the clothes) */ const body=__G.bodyPrint(), black=A.dress.bra.color.getHex(), as=A.C.aspect, pm=A.C.projectionMatrix.elements.slice(0, 1)[0]; out.same={}; for (const [k] of Object.entries(WR_FITS)){ wrSet(k, null); out.same[k]=__G.bodyPrint().H===body.H && A.wr.out.length>=1 && A.dress.bust.visible && A.dress.hip.visible; } wrSet('none', null); for (const [k] of Object.entries(WR_HATS)){ wrSet(null, k); out.same[k]=__G.bodyPrint().H===body.H && A.wr.hat.length===1 && Math.abs(A.C.projectionMatrix.elements[0]-pm)<1e-6; }
    wrSet('none', 'none'); out.bare=[A.wr.out.length, A.wr.hat.length, A.C.aspect===as, !(A.C.view && A.C.view.enabled)]; wrTopPick('niners'); out.red=[A.dress.bra.color.getHex()!==black, (A.wr.let||[]).length, __G.bodyPrint().n]; wrTopPick('black'); out.back=[A.dress.bra.color.getHex()===black, (A.wr.let||[]).length, __G.bodyPrint().H===body.H]; shoSet(shoe0);
    { const RD=Date, sunday=(d)=>{ const F=function(...a){ return a.length ? new RD(...a) : new RD(2026, 11, d, 12); }; F.now=RD.now; F.UTC=RD.UTC; F.prototype=RD.prototype; Date=F; try { WR.top='auto'; return wrSunday(); } finally { Date=RD; } }; try { out.sunday=[sunday(27), sunday(28)]; } catch(e){ out.sunday=String(e); Date=RD; } WR.top='black'; }
    GUIDO.mood='normal'; out.cmds=[]; for (const [q, w] of [['put on the flight jacket', 'jacket/'], ['put on the santa hat', 'jacket/santa'], ['take off the hat', 'jacket/'], ['take off the jacket', '/'], ['wear a raincoat', 'raincoat/'], ['take off your clothes', '/'], ['take off your bra', '/'], ['take off everything', '/']]){ const s=await runs(wrCmd(q)); out.cmds.push([q, WR.on+'/'+WR.hatOn===w, s]); } out.notHers=['show me the coast', 'put me over raleigh', 'take me home', 'take off from rdu', 'show me the jackson fire'].filter(q=>wrCmd(q));
    // sleeves are her own arm let out a little: they stay on it wherever it goes
    wrSet('jersey', null); { const sl=A.arms.map(a=>a.userData.sleeve); out.sleeve=sl.every((g, i)=>g && g.attributes.position.array===A.arms[i].userData.skinMesh.geometry.attributes.position.array); const a=A.arms[1], r=a.rotation.z, x0=a.userData.skinMesh.geometry.attributes.position.array.slice(); a.rotation.z=r+0.8; a.userData.skin(); const x1=a.userData.skinMesh.geometry.attributes.position.array; let mv=0, bad=0; for (let i=0; i<x1.length; i++){ mv=Math.max(mv, Math.abs(x1[i]-x0[i])); if (!isFinite(x1[i])) bad++; } a.rotation.z=r; a.userData.skin(); out.arm={ mv, bad }; } wrSet('none', null); out.sleeveOff=A.arms.every(a=>!a.userData.sleeve);
    // whole sentences
    { const T0={ phr:TRNS.phr, map:TRNS.map, ok:TRNS.ok, gap:TRNS.gap }, p0=GWAKE.proc, gf=gwFollow, d0=GUIDO.dict, ga=guAsk0; try { TRNS.phr={}; TRNS.map={}; TRNS.gap=0; gwFollow=()=>true; GWAKE.proc={ kill(){} }; said.length=0; await guAsk('sentence training', true); out.phr={ on:TRNS.on, kind:TRNS.kind, n:TRNS.words.length, multi:TRNS.words.every(w=>w.split(' ').length>1) }; const w=TRNS.words[TRNS.i]; out.phr.w=w; await guAsk('stop', true); out.phr.off=!TRNS.on; trnLearnP('take me hone', 'take me home'); out.phr.fix=trnFix('take me hone'); } finally { Object.assign(TRNS, T0); GWAKE.proc=p0; gwFollow=gf; GUIDO.dict=d0; } }
    // lifelike
    const V=guVisPlan('Mama, go home.', 1), op=i=>V.ev[i][1]; out.vis={ m:op(0), a:op(1), comma:op(4), o:V.ev[7][2], end:op(V.ev.length-1), len:V.len, fast:guVisPlan('Mama, go home.', 1.5).len<V.len }; GUIDO.vis=V; V.t0=performance.now(); guVisSync(6); out.vis.sync=Math.abs((performance.now()-V.t0)/1000-V.ev[6][0])<0.05; out.vis.over=guVis(V.t0+V.len*1000+50)===null; GUIDO.vis=null;
    out.feel=[guFeel('A tornado warning is up near you'), guFeel('There are no tornado warnings near you'), guFeel('Good news, the power is back on'), guFeel('Here are the ships')]; A.expr=null; for (let i=0; i<80; i++) guBrows(A, 'concerned'); const up=A.brows.map(b=>b.o.rotation.z); for (let i=0; i<120; i++) guBrows(A, ''); out.brow={ n:A.brows.length, up:up.every(z=>Math.abs(z)>0.1) && up[0]*up[1]<0, rest:A.brows.every(b=>b.o.rotation.z===0 && Math.abs(b.o.position.x)<1e-9 && Math.abs(b.o.position.y)<1e-9) };
    GUHL.list=[]; out.look0=guLookAt(1000)===null; for (let i=0; i<60; i++) guEyes(A, 0.5, 0); const ex=A.eL.children[1].position.x-A.eL.children[1].userData.p0.x; for (let i=0; i<120; i++) guEyes(A, 0, 0); out.eyes={ ex, rest:Math.abs(A.eL.children[1].position.x-A.eL.children[1].userData.p0.x)<1e-5 }; GUHL.list=[{ lat:35, lon:-79, label:'x' }]; GUHL.t=Date.now(); GUIDO.at=null; const L=guLookAt(7000*Math.ceil(performance.now()/7000)+500); out.look=[L===null || Math.abs(L.x)<=0.6 && Math.abs(L.y)<=0.3, guLookAt(7000*9+4000)===null];
    let t0=performance.now(); for (let i=0; i<200; i++){ A.arms[0].rotation.z+=(i%2 ? 0.01 : -0.01); A.arms[0].userData.skin(); } out.ms=(performance.now()-t0)/200;
  } catch(e){ out.err=String(e && e.stack || e).slice(0, 400); }
  guSay=gs; Object.assign(GMEM, { facts:keep.facts, convo:keep.convo, learn:keep.learn }); gmSave(); GMASK=null; GUIDO.msgs=keep.msgs; GUIDO.you=keep.you; GUIDO.mood=keep.mood; EAR.d=keep.ear; EAR.mine=keep.mine; Object.assign(RTN, { log:keep.log, no:keep.no, day:keep.day, offer:null }); rtnSet(keep.rm); WR.top=keep.wt; wrSet(keep.wo, keep.wh); GUHL.list=keep.hl; GUHL.t=keep.ht; return out; };

// round 17: one-piece hands, eyes, sets, the bell, listening on, sultry, teasers, facing, Q twice
__G.round17 = async () => { const out={}, A=GUIDO.R, w=ms=>new Promise(r=>setTimeout(r, ms)), gs=guSay, keep={ wt:WR.top, wo:WR.on, wh:WR.hatOn, tone:GUIDO.tone, voice:GUIDO.voice, fol:GUIDO.fol, mood:GUIDO.mood, proc:GWAKE.proc, tx:gwTx, at:aiT, hk:HOOK.on, ac:GU_AC, U:self.SpeechSynthesisUtterance, sp:speechSynthesis.speak }; GUIDO.nextFid=1e15; A.fid=null;
  try {
    // hands: every edge belongs to two triangles, except one open ring at the elbow end, which sits inside the upper arm's skin
    out.hand=A.arms.map(a=>{ const u=a.userData, m=u.handMesh, g=m.geometry, I=g.index.array, P=g.attributes.position, E=new Map(); let meshes=0; u.fore.traverse(o=>{ if (o.isMesh && !o.userData.ring && !o.userData.wear && !o.userData.fingerNails) meshes++; }); for (let i=0; i<I.length; i+=3) for (let k=0; k<3; k++){ const x=I[i+k], y=I[i+(k+1)%3], q=x<y ? x*1e6+y : y*1e6+x; E.set(q, (E.get(q)||0)+1); } const nb=new Map(); let bad=0, top=9; for (const [q, n] of E){ if (n===2) continue; if (n>2){ bad++; continue; } const x=Math.floor(q/1e6), y=q%1e6; for (const [s, t] of [[x, y], [y, x]]){ if (!nb.has(s)) nb.set(s, []); nb.get(s).push(t); } }
      for (const [v, L] of nb) if (L.length!==2) bad++; let open=0; const seen=new Set(); for (const v of nb.keys()){ if (seen.has(v)) continue; open++; const st=[v]; while (st.length){ const x=st.pop(); if (seen.has(x)) continue; seen.add(x); st.push(...nb.get(x)); } } top=0; for (const v of nb.keys()) top+=P.getY(v)/nb.size; for (let i=0; i<P.array.length; i++) if (!isFinite(P.array[i])) bad++;
      const p0=P.array.slice(), r=u.hand.rotation.x; u.hand.rotation.x=r+0.5; u.pose(); let mv=0; for (let i=0; i<p0.length; i++) mv=Math.max(mv, Math.abs(P.array[i]-p0[i])); u.hand.rotation.x=r; u.pose(); return { meshes, open, bad, top:+top.toFixed(3), moves:mv>0.02 }; });
    out.eyes=[A.eL, A.eR].map(e=>{ let r=''; e.traverse(o=>{ if (o.isMesh && o.material.color && o.material.color.getHexString()==='0a2690') r=o.material.type+' 0a2690'; }); return r; });
    // sets
    wrSet('none', 'none'); wrTopPick('black'); const shape=()=>__G.bodyPrint().H, s0=shape(), h0=__G.bodyPrint().H; out.sets={}; for (const k of Object.keys(WR_SETS)){ wrTopPick(k); out.sets[k]=shape()===s0 && A.wr.top===k && A.dress.bust.visible && A.dress.hip.visible && !!A.dress.shortsM.map && !A.dress.bra.transparent && !A.dress.shortsM.transparent; } wrTopPick('black'); out.setBack=__G.bodyPrint().H===h0 && !A.dress.bra.map && !(A.wr.let||[]).length;
    const D=(y, m, d)=>wrSetDay(new Date(y, m-1, d, 12)); out.days=[D(2026, 12, 27), D(2026, 12, 25), D(2027, 2, 13), D(2027, 3, 17), D(2027, 7, 3)]; let runs=0, S=new Set(); for (let i=0; i<88; i++){ const a=wrSetDay(new Date(2026, 3, 1+i, 12)), b=wrSetDay(new Date(2026, 3, 2+i, 12)); if (a===b) runs++; S.add(a); } out.runs=runs; out.variety=S.size;
    let said=[]; guSay=async m=>{ said.push(String(m)); GUIDO.said=String(m); }; const runc=async q=>{ said=[]; const f=wrCmd(trnNorm(q)); if (f) await f(); return f ? said.join(' ') : null; }; out.say=[]; for (const [q, k] of [['put on the leopard set', 'leopard'], ['wear the navy bikini', 'navy'], ['put on the polka dot bikini', 'polka'], ['put on the 49ers top', 'niners'], ['put on the zebra bikini', 'zebra'], ['wear the hot pink swimsuit', 'pink'], ['try on the carolina blue swim suit', 'carolina'], ['put on the red polka dot bikini', 'retro'], ['put on the g string', 'retro'], ['wear the black two piece', 'black']]){ await runc(q); out.say.push([q, WR.top===k, WR.top]); } const t0=WR.top; await runc('surprise me'); out.say.push(['surprise me', WR.top!==t0, WR.top]); const l=await runc('what sets do you have'); out.say.push(['list', /leopard/.test(l||'') && /49ers/.test(l||''), l]); wrTopPick('black'); const no=await runc('take off your bikini'); out.say.push(['take off', /two-piece stays on/.test(no||'') && WR.top==='black', no]); guSay=gs;
    // the bell
    { const O=[], par=()=>({ setValueAtTime(v){ this.v0=v; }, exponentialRampToValueAtTime(v){ this.mx=Math.max(this.mx||0, v); } }); GU_AC={ currentTime:1, destination:{}, createOscillator(){ const o={ frequency:par(), connect:x=>x, start(t){ o.s=t; }, stop(t){ o.e=t; } }; O.push(o); return o; }, createGain(){ const g={ gain:par(), connect:x=>x }; O.g=(O.g||[]).concat(g); return g; } }; guChime('wake'); const P=O.filter(o=>o.s!=null); out.bell={ n:P.length, starts:new Set(P.map(o=>o.s)).size, len:Math.max(...P.map(o=>o.e-o.s)), vol:Math.max(...O.g.map(g=>g.gain.mx||0)) }; GU_AC=keep.ac; }
    // listening on
    self.SpeechSynthesisUtterance=function(x){ this.text=x; }; const spoke=[]; speechSynthesis.speak=u=>{ spoke.push(u.text); setTimeout(()=>u.onend && u.onend(), 5); }; GUIDO.voice='sys:Test'; guTone('normal'); GUIDO.mood='friendly'; HOOK.on=false; GWAKE.proc={ kill(){} }; let heard=[]; gwTx=async()=>heard.length ? heard.shift() : ''; const asked=[], ga=guAsk, F={}; const end=()=>{ GWAKE.cap=null; GUIDO.conv=0; GUIDO.state='idle'; GUIDO.after=null; GUIDO.busy=false; }; const ans=async(q, v)=>{ end(); guConv(q, v); await guSay('It is a fine clear evening.'); await w(600); return !!(GWAKE.cap && GWAKE.cap.follow); };
    F.open=await ans('what is the weather doing', true); F.held=GWAKE.hold && AUD.talk>0 ? 1 : 0;   /* (its own hold: answers from earlier checks may still be counted in AUD.talk) */
     for (let i=0; i<8; i++) await gwSeg('a'+i); F.at7=!!GWAKE.cap; await gwSeg('a8'); F.at8=!GWAKE.cap && GUIDO.state==='idle'; await w(400); F.freed=GWAKE.hold ? 1 : 0; F.typed=await ans('what is the weather doing', false); F.cmd=await ans('zoom in', true);
    guAsk=async q=>{ asked.push(q); }; await ans('what is up there', true); await gwSeg('s'); heard=['engine four copy en route', '']; await gwSeg('b'); await gwSeg('c'); await w(20); F.radio=asked.length; F.stillOpen=!!GWAKE.cap; heard=['and how about tomorrow', '']; await gwSeg('d'); await gwSeg('e'); await w(20); F.you=asked.length; guAsk=ga;
    end(); GUIDO.conv=Date.now(); GUIDO.byV=true; spoke.length=0; await guAsk('okay thanks Veronica', true); await w(600); F.bye=spoke.length===1 && [...['Anytime.', "I'm here if you need me.", "You're welcome.", 'Any time at all.'], ...FLT_L.bye, ...FLT_S.bye].some(x=>x.split('{you}')[0].slice(0, 12)===spoke[0].slice(0, Math.min(12, x.split('{you}')[0].length))); F.byeOpen=!!GWAKE.cap; guFolSet('ask'); F.ask=await ans('what is up there', true); end(); await guSay('Which one do you mean?'); await w(400); F.askQ=!!GWAKE.cap; guFolSet('off'); F.off=await ans('what is up there', true); guFolSet('conv'); end(); out.fol=F; await w(400);
    // sultry
    { const V=[], long='The nearest storm is forty miles to the west of you and it is moving slowly to the north east.'; aiT=async()=>({ speak:async(x, o)=>{ V.push(o.voice); }, stop(){} }); GUIDO.voice='claude:buttery'; localStorage.removeItem('aegis.guSulV'); guTone('sultry'); await guSay('Hello.'); localStorage.setItem('aegis.guSulV', 'airy'); await guSay('Hello.'); localStorage.removeItem('aegis.guSulV'); guTone('normal'); await guSay('Hello.'); aiT=keep.at; GUIDO.voice='sys:Test'; const Z={ voice:V }; guTone('sultry'); GUIDO.byV=true; GUIDO.inAsk=Date.now(); guLeadN=0; Z.leads=[0, 1, 2, 3, 4, 5].filter(()=>guLead(long)).length; guLeadN=1; Z.bad=guLead('A tornado warning is up for your county, and it is moving toward the house right now, so take cover.'); Z.tell=guLead(long, { tell:1 }); Z.sorry=guLead('Sorry, '+long); GUIDO.byV=false; Z.typed=guLead(long); GUIDO.byV=true; Z.sys=guSys().includes(GU_SULTRY_TXT); guTone('normal'); Z.normal=guLead(long); Z.sysOff=!guSys().includes(GU_SULTRY_TXT); out.sul=Z; }
    // teasers
    { const n0=airs.length, s0=state.selected, f0=state.follow, H={}, ga0=guAsk0, pins=STX.pins, cl=SC.list; STX.pins=[]; SC.list=[]; const stash=airs.splice(0), st=sats.splice(0); guTone('sultry'); HOOK.on=true; HOOK.last=0; HOOK.no=0; HOOK.used={}; GUIDO.said='x'; H.none=hookSay(); const mk=(n, la, lo)=>({ kind:'air', id:'h'+n, hex:'z'+n, name:n, live:1, lat:la, lon:lo, fix:{ lat:la, lon:lo, ts:Date.now() }, kms:0.1, idx:airs.length, local:new THREE.Vector3(), world:new THREE.Vector3(), alt:0.0004, altFt:9000, src:'area', cat:'civ', gs:200, track:90, type:'B738' }); airs.push(mk('DAL1234', 35.85, -78.7), mk('UAL55', 36.2, -78.9)); spoke.length=0; hookSay(); await w(60); H.said=/something in the sky .* from your house/.test(spoke.join(' ')); let ran=''; guAsk0=async q=>{ ran=q; }; const y=hookAnswer('yes please'); if (y) await y(); H.yes=ran; guAsk0=ga0; H.soon=hookSay(); HOOK.offer={ q:'x', until:Date.now()+1e4 }; await hookAnswer('no')(); HOOK.offer={ q:'x', until:Date.now()+1e4 }; spoke.length=0; await hookAnswer('no thanks')(); H.no2=spoke.join(' '); HOOK.last=0; HOOK.used={}; H.afterNo=hookSay(); HOOK.no=0; GUIDO.said='Two people were killed in a crash.'; H.bad=hookSay(); GUIDO.said='x'; await guTalkCmd('stop teasing me')(); HOOK.last=0; H.off=hookSay(); hookSet(true); out.hook=H;
      spoke.length=0; const sg=selectGo; let sel=''; selectGo=o=>{ sel=o.name; }; const c=guNearCmd('show me the closest plane'); if (c) await c(); selectGo=sg; out.near={ say:spoke.join(' '), sel }; airs.length=0; airs.push(...stash); sats.push(...st); STX.pins=pins; SC.list=cl; state.selected=s0; state.follow=f0; HOOK.offer=null; guTone('normal'); await w(50); end(); }
    // facing: her frames stepped by hand
    { const raf=window.requestAnimationFrame, R0=A.R.render, px=guShowPx, X={}; window.requestAnimationFrame=()=>0; A.R.render=()=>{}; const T='There is a huge line of storms overhead near the coast tonight, and nothing else at all is on the map. Would you like to see where it goes?'; const go=(st, sec, side)=>{ const T0=performance.now()+5000; A.gest=null; A.expr=null; GUIDO.state=st; if (st==='speaking'){ GUIDO.vis=guVisPlan(T, 1); GUIDO.vis.t0=T0; GUIDO.beats=guBeats(T); GUIDO.show={ t0:T0, at:0, p:null, c:1 }; guShowPx=()=>[side*innerWidth, 200]; } if (A.fid) A.fid.t0=T0; let mx=0; for (let t=0; t<=sec*1000; t+=33){ A.last=0; guFrame(T0+t); mx=Math.max(mx, A.arms[1].rotation.x<0 ? -A.arms[1].rotation.x : 0); } return mx; };
      A.face=0; X.arm=go('speaking', 3, 0.9); X.right=A.face; A.face=0; go('speaking', 6.4, 0.9); X.back=A.face; const bb=A.R.domElement.getBoundingClientRect(); guShowPx=()=>[bb.left-300, 200]; A.face=0; { const T0=performance.now()+5000; GUIDO.show={ t0:T0, at:0, p:null, c:1 }; for (let t=0; t<=3000; t+=33){ A.last=0; guFrame(T0+t); } } X.left=A.face; guShowPx=px; X.short=guShowPick('Done.')===null; X.beats=guBeats(T).map(b=>b.k).join(',');
      GUIDO.show=null; GUIDO.vis=null; go('listening', 2); X.listen=A.lean; X.think=go('thinking', 2); X.fid=Object.keys(GU_FIDS).map(k=>{ go('idle', 2); const f=()=>[A.face, A.hip.rotation.z, A.hip.rotation.y, A.arms[1].rotation.x, A.arms[1].rotation.z].map(v=>v||0), a=f(); guFidget(k); go('idle', GU_FIDS[k]/2000); const b=f(); A.fid=null; return a.some((v, i)=>Math.abs(v-b[i])>0.06); }); go('idle', 4); X.rest=A.face; window.requestAnimationFrame=raf; A.R.render=R0; A.last=0; raf(guFrame); GUIDO.state='idle'; out.face=X; }
    // Q twice
    { const Q={}, key=(o, el)=>(el || document.body).dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key:'q', bubbles:true, cancelable:true }, o))), rst=()=>{ guQt=0; }; const wp=GWAKE.proc; key(); Q.one=GUIDO.gone; rst(); key(); await w(620); key(); Q.slow=GUIDO.gone; rst(); const i=document.getElementById('guTxt'); key({}, i); key({}, i); Q.box=GUIDO.gone; key({ metaKey:true }); key({ metaKey:true }); Q.cmd=GUIDO.gone; rst();
      let cut=0; const cn=speechSynthesis.cancel; speechSynthesis.cancel=()=>{ cut++; }; key(); key({ key:'Q' }); Q.gone=GUIDO.gone; Q.cut=cut>0; Q.hidden=document.getElementById('guido').hidden && document.getElementById('guOpen').hidden; Q.note=document.getElementById('guGoneN').textContent; Q.kept=localStorage.getItem('aegis.guGone'); spoke.length=0; const c0=GUIDO.chimed||0; let did=false; GUIDO.after=()=>{ did=true; }; await guSay('You should not hear this.'); guChime('wake'); guGiggle(); await audTell('Nor this.', { urgent:true }); say('Nor this.'); await w(260); Q.said=spoke.length; Q.told=AUD.q.length; Q.chime=(GUIDO.chimed||0)-c0; Q.did=did; key(); key(); Q.back=!GUIDO.gone; Q.shown=!document.getElementById('guido').hidden; GUIDO.on=false; guUI(); rst(); key(); key(); Q.fromHidden=GUIDO.on && !GUIDO.gone; speechSynthesis.cancel=cn; GWAKE.proc=wp; out.qq=Q; }
  } catch(e){ out.err=String(e && e.stack || e).slice(0, 500); }
  guSay=gs; gwTx=keep.tx; aiT=keep.at; GU_AC=keep.ac; GWAKE.proc=keep.proc; GWAKE.cap=null; self.SpeechSynthesisUtterance=keep.U; speechSynthesis.speak=keep.sp; GUIDO.voice=keep.voice; guTone(keep.tone); guFolSet(keep.fol); hookSet(keep.hk); GUIDO.mood=keep.mood; GUIDO.state='idle'; WR.top=keep.wt; wrSet(keep.wo, keep.wh); if (GUIDO.gone) guGone(false); return out; };
