window.__G = { txt:[] };
__G.setup = () => { localStorage.removeItem('aegis.travel'); TRV.on=null; setHome(35.72, -79.18, 'Pittsboro, Chatham County'); AI.s=null; aiS=async()=>null; state.warp=0; state.simMs=Date.UTC(2026,11,17,17,0,0);
  const CP=CanvasRenderingContext2D.prototype, of=CP.fillText; CP.fillText=function(t, ...a){ if (this===octx) __G.txt.push(String(t)); return of.call(this, t, ...a); }; const od=dclFill; dclFill=function(t, ...a){ __G.txt.push(String(t)); return od.call(this, t, ...a); }; const os=octx.strokeText.bind(octx); octx.strokeText=(t, ...a)=>{ __G.txt.push(String(t)); return os(t, ...a); };
  state.intel.cells=1; return 'ok'; };
__G.frame = async () => { __G.txt=[]; await new Promise(r=>setTimeout(r, 400)); for (let k=0; k<3; k++) await new Promise(r=>requestAnimationFrame(r));   /* at least two whole drawings, also on a slow machine */ const T=__G.txt; const mk=(intel.markers||[]); return { home:T.includes('HOME'), trip:T.includes('YOU (TRIP)'), storm30:T.includes('30 MIN'), stormTag:T.some(x=>/DBZ/.test(x)), cellMarkers:mk.filter(m=>m.type==='cell').length, duke:T.includes('⚡'), n:T.length }; };
__G.cells = async () => { await pollCells(true); for (let k=0; k<100 && !SC.list.length; k++) await new Promise(r=>setTimeout(r, 100));   /* (the app may already be loading them itself) */ return [SC.st, SC.list.length, SC.list[0] && SC.list[0].eta]; };
__G.fly = (la, lo, alt) => { flyTo(la, lo, alt); return 1; };
__G.err = () => Object.fromEntries([...AE_ERR.entries()].map(([k, r])=>[k, r.n+' '+r.msg]));
__G.breakNews = () => { drawNews = ()=>{ throw new Error('boom from news'); }; return 1; };
__G.breakFlow = () => { drawFlow = ()=>{ throw new TypeError('flow broke'); }; return 1; };
__G.tiles = () => [tiles.size, [...tiles.values()].filter(t=>t.ready).length, [...tiles.keys()].sort().join(',').slice(0, 60)];
__G.tileKeys = () => [...tiles].filter(([, t])=>t.ready).map(([k])=>k);   // which map pictures are loaded, by name: the total can stay the same while old ones are swapped for new
__G.tileNew = async (had) => { const old=new Set(had), t0=performance.now(), fresh=()=>__G.tileKeys().filter(k=>!old.has(k)).length; while (performance.now()-t0<20000 && fresh()<5) await new Promise(r=>setTimeout(r, 200)); return { fresh:fresh(), ms:Math.round(performance.now()-t0) }; };
__G.trip = () => { guHere(36.1, -80.2, 'MY LOCATION'); return [LU.home.name, TRV.on && TRV.on.real.name]; };
__G.goHome = () => { goHome(); return fly ? [fly.lat, fly.lon] : null; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<120 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return [GUIDO.said, GUIDO.busy, GUIDO.state]; };
__G.breakImg = () => { guImgDate = async()=>{ throw new Error('imagery exploded'); }; return 1; };
__G.stuck = () => { GUIDO.busy=true; GUIDO.lastAct=Date.now()-100e3; return 1; };
__G.st = () => [GUIDO.busy, GUIDO.state];
__G.wake = (L) => L.map(t=>{ const m=guWakeMatch(t); return [t, m ? t.slice(m.index+m.len).trim() || '(name only)' : null]; });
__G.strip = (L) => L.map(guStripName);
__G.duke = () => { DUKE.on=true; DUKE.list=[{ lat:35.73, lon:-79.17, cust:5, cause:'', status:'', start:null, etr:null, county:'', d:1 }, { lat:35.7, lon:-79.2, cust:0, cause:'TREE', status:'', start:Date.now()-3600e3, etr:Date.now()+3600e3, county:'Chatham', d:2 }]; return 1; };
__G.dbgCells = () => { const out=[]; for (const c of SC.list){ const q=scr(c.lat, c.lon, 1.0009); out.push({ q, dbz:c.dbz, hail:c.hail, kt:c.kt, t:c.t }); } let called=0; const o=drawCells; const M=[]; __G.txt=[]; try { o(M); } catch(e){ return ['threw', String(e)]; } return { out, M:M.length, txt:__G.txt.slice(0, 5), alt:camera.position.length()-1, cells:state.intel.cells, replay:state.replayOn }; };

__G.bbName = () => { const keep=GWAKE.mine, last=GWAKE.last, out={ name:guN(), head:document.querySelector('#guHd b').textContent, ver:localStorage.getItem('aegis.guVer') };
  try { GWAKE.mine=[]; out.learn=['Eddie boop, show me ships', 'hey bettyboo', 'show me the radar', 'ready'].map(t=>{ GWAKE.last={ t, at:Date.now() }; return gwTeach(); }); out.wakes=!!guWakeMatch('eddie boop zoom in'); out.half=!!guWakeMatch('eddie is here');
    out.cmds=['hey betty boop zoom in', 'betty zoom in', 'veronica zoom in'].map(q=>!!guZoomCmd(q)); out.left=(document.body.innerText.match(/veronica/gi) || []).length;
    GWAKE.mine=['veronika', 'hey ronica', 'eddie boop']; guOldNames(); out.old=GWAKE.mine; out.rename=guN();
  } finally { GWAKE.mine=keep; GWAKE.last=last; localStorage.setItem('aegis.wakeMine', JSON.stringify(keep || [])); } return out; };
