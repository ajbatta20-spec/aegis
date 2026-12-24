window.__G = {};
const T46_BUG = /TypeError|ReferenceError|SyntaxError|RangeError|is not a function|is not defined|Cannot read prop|undefined is not/, T46_NET = /Failed to fetch|NetworkError|Load failed|aborted|ERR_|net::/;
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; window.open=()=>null; return 'ok'; };
__G.bugs = () => { const out=[]; for (const [k, r] of AE_ERR) if (T46_BUG.test(r.msg) && !T46_NET.test(r.msg)) out.push(k+': '+r.msg); for (const [k, r] of window.__QF) if (T46_BUG.test(r.msg) && !T46_NET.test(r.msg) && !/^test /.test(k)) out.push(k+': '+r.msg); return out; };
__G.reset = () => { AE_ERR.clear(); window.__QF.clear(); };
// every tab
__G.tabs = async () => { const B=[...document.querySelectorAll('#left button[data-tab], #tabs button[data-tab], button[data-tab]')].filter(b=>!b.closest('.sec')); const seen=[];
  for (const b of B){ b.click(); await new Promise(r=>setTimeout(r, 250)); seen.push(b.dataset.tab); } document.querySelector('button[data-tab="view"]') && document.querySelector('button[data-tab="view"]').click(); return seen; };
// every switch, on and off
__G.togs = async () => { const T=[...document.querySelectorAll('.tog')], done=[];
  for (const t of T){ const was=t.classList.contains('on'); try { t.click(); await new Promise(r=>setTimeout(r, 120)); if (t.classList.contains('on')!==was) t.click(); else t.click(); await new Promise(r=>setTimeout(r, 60)); } catch(e){ done.push('THREW '+(t.dataset.l || t.textContent)+': '+e); }
    done.push((t.dataset.l || t.dataset.i || t.textContent.trim()).slice(0, 30)); }
  // leave every switch as it was
  return { n:T.length, list:done }; };
// every frame draws with all map layers on
__G.drawAll = async () => { const was=[]; for (const t of document.querySelectorAll('.tog[data-l]')){ if (!t.classList.contains('on')){ t.click(); was.push(t); } } await new Promise(r=>setTimeout(r, 2500)); const M=[]; let err=null; try { drawX(M); } catch(e){ err=String(e); } for (const t of was) t.click(); return { on:was.length, err }; };
// every spoken layer name reaches a control
__G.syn = () => { const C=nvControls(), names=new Set(C.map(c=>c.name)), bad=[]; for (const [k, v] of Object.entries(LAYER_SYN)){ const n=layerNorm(v); if (!names.has(n) && !C.some(c=>c.name.includes(n) || n.includes(c.name))) bad.push(`${k} → ${v}`); } return { n:Object.keys(LAYER_SYN).length, controls:C.length, bad }; };
// every tool, with no input: a deliberate error answer is fine, a code error is not
__G.tools = async () => { const all=[...GU_TOOLS, ...GU_TOOLS2, ...(typeof AI_TOOLS!=='undefined' ? AI_TOOLS : [])], skip=/forget|erase|delete|remember|save|set_home|nickname|teach|add_watch|clear|send|text|notify|listen|follow|tour|play|start|stop|record|fly|select|plan_trip|set_|app_control|show_|open|verify_sources/;
  const out={ ran:0, skipped:0, threw:[], names:new Set() };
  for (const T of all){ if (!T || out.names.has(T.name)) continue; out.names.add(T.name); if (skip.test(T.name)){ out.skipped++; continue; }
    try { await Promise.race([Promise.resolve(T.execute({})), new Promise(r=>setTimeout(r, 6000))]); out.ran++; } catch(e){ const m=String(e && e.message || e); if (T46_BUG.test(m) && !T46_NET.test(m)) out.threw.push(T.name+': '+m.slice(0, 120)); else out.ran++; } }
  out.names=out.names.size; return out; };
// Nova: everyday phrasings, each should be answered on the spot (not "I couldn't find it")
__G.nova = async (L) => { const res=[]; for (const q of L){ let r=null; try { r=nvRoute(q) || guLocal(q); } catch(e){ r=null; res.push({ q, local:false, err:String(e) }); continue; } res.push({ q, local:!!r }); } return res; };
// the source verifier: what it calls OK, CHANGED, MOVED, KEY REFUSED and NO KEY
__G.srcv = async () => { const g0=getJx0, b0=bigText, k0=RD.key; RD.key='';
  getJx0=async u=>{ if (/earthquake\.usgs/.test(u)) return { features:[{ properties:{ mag:3 }, geometry:{ coordinates:[1, 2] } }] }; if (/eonet/.test(u)) return { wrong:true }; if (/gdacs/.test(u)) throw new Error('HTTP 404'); throw new Error('Failed to fetch'); };
  bigText=async()=>{ throw new Error('NO RESPONSE'); };
  try { await srcVerify(); const R=Object.fromEntries(SRCV.res.map(r=>[r.name, r.st])); return { R, say:srcSay(), n:SRCV.res.length }; } finally { getJx0=g0; bigText=b0; RD.key=k0; } };
// NWS warnings issued for counties are drawn from the county outlines
__G.nwsZones = async () => { const dj=deskJSON; deskJSON=async u=>{ if (/api\.weather\.gov\/alerts/.test(u)) return { features:[
    { properties:{ id:'a1', event:'Tornado Warning', areaDesc:'Outline', severity:'Extreme' }, geometry:{ type:'Polygon', coordinates:[[[-78, 35], [-77.9, 35], [-77.9, 35.1], [-78, 35]]] } },
    { properties:{ id:'a2', event:'Winter Storm Warning', areaDesc:'Wake', severity:'Severe', geocode:{ SAME:['037183'] } }, geometry:null },
    { properties:{ id:'a3', event:'Storm Warning', areaDesc:'Coastal waters', severity:'Severe', geocode:{ SAME:['075650'] } }, geometry:null } ] }; throw new Error('no'); };
  try { deskCache.clear(); const r=await deskUS(); const L=r.nws.data; return { ids:L.map(x=>x.id), wake:L.find(x=>x.id==='a2'), z:{ zoneOnly:NWSZ.zoneOnly, drawn:NWSZ.drawn, marine:NWSZ.marine } }; } finally { deskJSON=dj; } };
// buoy readings keep the time the buoy measured them
__G.buoyT = async () => { const b0=bigText; bigText=async()=>'#STN       LAT      LON  YYYY MM DD hh mm WDIR WSPD   GST WVHT  DPD APD MWD   PRES  PTDY  ATMP  WTMP  DEWP  VIS   TIDE\n#text      deg      deg   yr mo day hr mn degT  m/s   m/s   m   sec sec degT   hPa   hPa  degC  degC  degC  nmi     ft\n41025    35.01   -75.45  2026 12 19 03 50 200   7.0   9.0  1.2   7  MM 190 1016.0    MM  12.0  22.1    MM   MM     MM\n';
  try { BUOY.list=[]; BUOY.t=0; BUOY.busy=false; state.intel.buoy=1; await buoyPoll(); const b=BUOY.list.find(x=>x.id==='41025'); return { t:b && b.t, want:Date.UTC(2026, 11, 19, 3, 50) }; } finally { bigText=b0; } };
// river gauges: asked region by region, a failing region keeps its last answer
__G.flood = async () => { const b0=bigText, asked=[]; let fail=false; bigText=async u=>{ asked.push(u); if (fail && /bbox\.xmin=-85&/.test(u)) throw new Error('HTTP 504'); if (/bbox\.xmin=-85&bbox\.ymin=30\.5/.test(u)) return JSON.stringify({ gauges:[{ lid:'OLD1', name:'Old Creek', state:{ abbreviation:'NC' }, latitude:35.4, longitude:-80.2, status:{ observed:{ primary:12, primaryUnit:'ft', floodCategory:'major', validTime:new Date(Date.now()-9*36e5).toISOString() }, forecast:{ floodCategory:'no_flooding' } } }, { lid:'TST1', name:'Test Creek', state:{ abbreviation:'NC' }, latitude:35.5, longitude:-80.1, status:{ observed:{ primary:12, primaryUnit:'ft', floodCategory:'minor', validTime:new Date(Date.now()-36e5).toISOString() }, forecast:{ floodCategory:'no_flooding' } } }] }); return JSON.stringify({ gauges:[] }); };
  try { state.intel.flood=1; FLD.t=0; FLD.busy=false; await pollFlood(); const a={ n:asked.length, all:asked.every(u=>/nwps\/v1\/gauges\?bbox\.xmin=/.test(u)), list:FLD.list.map(g=>g.lid), st:FLD.st };
    fail=true; FLD.t=0; asked.length=0; await pollFlood(); return Object.assign(a, { again:FLD.list.map(g=>g.lid), st2:FLD.st }); } finally { bigText=b0; } };
// what the Mac's HEALTH & SPEED panel showed: camera addresses, back-off, and the route look-up budget
__G.mac = async () => { const o={};
  window.__QF.delete('rcUrl'); o.url=[rcUrl(''), rcUrl('images/cam1.jpg'), rcUrl('https://example.org/cam 1.jpg'), rcUrl('http://example.org/c.jpg')]; o.urlFails=(window.__QF.get('rcUrl') || { n:0 }).n;
  DESK_BRK.clear(); brkFail('t429.example', 429); const a=DESK_BRK.get('t429.example'); o.p429=Math.round((a.until-Date.now())/1000); brkFail('t429.example', 429); o.p429b=Math.round((DESK_BRK.get('t429.example').until-Date.now())/1000);
  for (let k=0; k<10; k++) brkFail('t403.example', 403); for (let k=0; k<10; k++) brkFail('t403b.example', 403); brkFail('t403b.example', 403); brkFail('t403b.example', 403); brkFail('t403b.example', 403); o.p403max=Math.round((DESK_BRK.get('t403b.example').until-Date.now())/3600e3*10)/10; o.p403h=Math.round((DESK_BRK.get('t403.example').until-Date.now())/3600e3*10)/10; DESK_BRK.clear();
  const lr=loadRoute, rl=refreshLayer, au=atcUI, wasA=state.layers.atconly, wasL=liveAir; let n=0; refreshLayer=()=>{}; atcUI=()=>{}; loadRoute=async o2=>{ n++; o2.routeInfo=null; };
  const cv=viewGround(), vla=vecLat(cv), vlo=wrapLon(vecLon(cv)-(state.gmst||0)/DEG), fake=[]; for (let k=0; k<300; k++) fake.push({ kind:'air', live:true, hex:'t'+k, name:'UAL'+(100+k), lat:vla+k*0.0005, lon:vlo, routeInfo:undefined });
  const keep=airs.splice(0, airs.length, ...fake); state.layers.atconly=true; liveAir=true; atcQ.win=[]; atcQ.busy=0;
  try { for (let k=0; k<400 && n<40; k++){ atcTick(); await new Promise(r=>setTimeout(r, 5)); } for (let k=0; k<40; k++){ atcTick(); await new Promise(r=>setTimeout(r, 5)); } o.routes=n; } finally { loadRoute=lr; refreshLayer=rl; atcUI=au; airs.splice(0, airs.length, ...keep); state.layers.atconly=wasA; liveAir=wasL; atcQ.win=[]; }
  o.aeState=!!self.__aeState; return o; };
// not one source answers (AEGIS running without live data, or no internet): that is said plainly, nothing is marked DOWN,
// the last real check is kept, and no site is left paused
__G.srcNone = async () => { const g0=getJx0, b0=bigText, k0=RD.key; RD.key=''; const keep={ t:SRCV.t, n:SRCV.res.length, ok:SRCV.res.filter(r=>r.st==='OK').length };
  getJx0=async u=>{ brkFail(jxHost(u), 0); brkFail(jxHost(u), 0); brkFail(jxHost(u), 0); throw new TypeError('Failed to fetch'); }; bigText=async()=>{ throw new TypeError('Failed to fetch'); };
  try { await srcVerify(); const el=document.getElementById('srcOut');
    return { keptT:SRCV.t===keep.t, keptN:SRCV.res.length===keep.n, okStill:SRCV.res.filter(r=>r.st==='OK').length===keep.ok, why:SRCV.cut && SRCV.cut.why, say:srcSay(), sum:srcSum().could_not_check, paused:DESK_BRK.size,
      txt:el ? (el.querySelector('#srcCut')||{}).textContent||'' : null, saved:JSON.parse(localStorage.getItem('aegis.srcVerify')||'{}').res.filter(r=>r.st==='DOWN').length,
      dropsOld:srcNone([...Array(20)].map((_, i)=>({ name:'s'+i, st:'DOWN', note:'Failed to fetch' }))) && !srcNone([{ name:'a', st:'OK' }, ...[...Array(20)].map((_, i)=>({ name:'s'+i, st:'DOWN' }))]) }; }
  finally { getJx0=g0; bigText=b0; RD.key=k0; } };
