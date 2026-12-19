window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; GUIDO.salty=false; return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<100 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.st = () => ({ sst:state.layers.sst, wxradar:state.layers.wxradar, labels:state.layers.labels, clouds:state.layers.clouds, air:state.layers.air, sea:state.layers.sea, tc:state.intel.tc, surv:state.intel.surv, rcam:state.intel.rcam, audio:state.audio, tab:document.getElementById('left').dataset.tab, view:VIEW.mode });
__G.tool = (n, on) => guLayer(n, on);
__G.handled = (q) => !!guLocal17(q);
__G.find = (q, s) => { const f=layerFind(q, s); return f ? f.name : null; };
