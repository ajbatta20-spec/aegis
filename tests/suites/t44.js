window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; GUIDO.salty=false; setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null;
  window.__urls=[]; window.__opened=[]; window.open=(u)=>{ __opened.push(u); return null; };
  const gj=getJx; getJx=async (u, s)=>{ __urls.push(u); if (/charttools\.noaa\.gov\/arcgis\/rest\/services\/encdirect\/enc_harbour/.test(u)) return { features:[{ attributes:{ OBJNAM:'Test Hulk', CATWRK:'wreck showing any portion of h', WATLEV:2, VALSOU:null, INFORM:'Visible at low water', SORDAT:'199805' }, geometry:{ x:-75.62, y:35.9 } }, { attributes:{ OBJNAM:null, CATWRK:'dangerous wreck', WATLEV:3, VALSOU:3.2, INFORM:null, SORDAT:'2015' }, geometry:{ x:-75.7, y:35.95 } }] };
    if (/charttools.*enc_coastal/.test(u)) return { features:[{ attributes:{ OBJNAM:null, CATWRK:'wreck showing mast/masts', WATLEV:4, VALSOU:null, INFORM:null, SORDAT:'20151017' }, geometry:{ x:-75.62, y:35.9 } }] };   // the same wreck on two charts: kept once
    if (/charttools.*enc_approach/.test(u)) return { features:[] };
    if (/en\.wikipedia\.org\/api\/rest_v1\/page\/summary\/SS_Maheno/.test(u)) return { extract:'SS Maheno was an ocean liner that was wrecked on Fraser Island in 1935. Its rusting hull is a tourist attraction.', thumbnail:{ source:'data:image/gif;base64,R0lGODlhAQABAAAAACw=' } };
    return gj(u, s); };
  svBBox=()=>[35.5, -76.0, 36.3, -75.3]; camera.position.setLength(1.03); return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<150 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.h = (q) => !!guLocal20(q);
__G.st = () => ({ on:!!state.layers.wrecks, n:WRK.list.length, list:WRK.list, st:WRK.st, alt:+((camera.position.length()-1)*RE).toFixed(2), zt:zoomTarget ? +((zoomTarget-1)*RE).toFixed(2) : null, imagery:!!state.layers.imagery, wall:!document.getElementById('guWall').hidden, wallT:document.getElementById('guWallT').textContent, wallLinks:[...document.querySelectorAll('#guWallG a')].map(a=>a.href), opened:__opened.slice(), urls:__urls.filter(u=>/charttools/.test(u)).slice(-6) });
__G.card = () => { const x=WRK.list.find(w=>w.name==='Test Hulk'); const rows=[], L2=[]; cardWreck({ type:'wreck', item:x }, (k, v)=>rows.push(k+': '+v), L2); return { rows, L2:L2.join('') }; };
__G.marks = () => { const M=[], s0=scr; scr=()=>[100, 100]; try { drawWrecks(M); } finally { scr=s0; } return M.filter(m=>m.type==='wreck').map(m=>m.title); };
__G.tool = (i) => GU_TOOLS2.find(t=>t.name==='shipwrecks').execute(i);
__G.alt = (r) => { fly=null; zoomTarget=null; camera.position.setLength(r); return 'ok'; };   // a fly-to still under way must not pull the view back
