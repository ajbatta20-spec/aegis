window.__G = {};
__G.setup = () => { setHome(34.0, -81.03, 'Columbia, South Carolina'); return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<80 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return { said:GUIDO.said, home:LU.home && [+LU.home.lat.toFixed(3), +LU.home.lon.toFixed(3), LU.home.name], trv:!!TRV.on }; };
__G.tier = async (q, mode) => { let cap=null; GUIDO.speed=mode; AI.s=async (m, o)=>{ cap={ tier:o.modelTier, n:o.tools.length, hist:m.length }; return { text:'ok' }; }; await guAsk(q); return [q.slice(0, 40), mode, cap && cap.tier, cap && cap.n]; };
