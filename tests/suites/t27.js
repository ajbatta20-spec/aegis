window.__G = {};
__G.setup = () => { setHome(35.80, -78.64, 'Raleigh, North Carolina'); TRV.on=null; AI.s=null; aiS=async()=>null; state.warp=0; state.simMs=Date.UTC(2026,11,17,17,0,0); return 'ok'; };
__G.fly = (alt) => { flyTo(35.9, -78.9, alt); return 1; };
__G.alt = () => +(camera.position.length()-1).toFixed(3);
__G.px = () => { renderer.render(scene, camera); const gl=renderer.getContext(); const s=[0,0,0]; let n=0;
  for (const [fx, fy] of [[.3,.3],[.7,.3],[.3,.7],[.7,.7],[.4,.55],[.6,.45]]){ const p=new Uint8Array(4); gl.readPixels(Math.round(gl.drawingBufferWidth*fx), Math.round(gl.drawingBufferHeight*fy), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); s[0]+=p[0]; s[1]+=p[1]; s[2]+=p[2]; n++; }
  return s.map(v=>Math.round(v/n)); };
__G.st = () => ({ streets:state.layers.streets, roads:state.layers.roads, imagery:state.layers.imagery, tiles:tiles.size, ready:[...tiles.values()].filter(t=>t.ready).length, sig:tileSig, credit:document.getElementById('imgCredit').textContent, tog:document.querySelector('#left .tog[data-l="streets"]').classList.contains('on') });
__G.click = (k) => { document.querySelector(`#left .tog[data-l="${k}"]`).click(); return 1; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<100 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.tool = (l, on) => guLayer(l, on);
__G.night = () => { state.simMs=Date.UTC(2026,11,17,5,0,0); return 1; };
__G.nonint = () => ['how is traffic on the streets', 'show satellites', 'satellites', 'show my places'].map(x=>!!guLocal10(x));
