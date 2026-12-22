window.__G = {};
__G.setup = () => { setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; AI.s=null; aiS=async()=>null; return 'ok'; };
__G.parse = () => { const a=sstParse({ table:{ columnNames:['time', 'latitude', 'longitude', 'analysed_sst'], rows:Array.from({ length:3000 }, (_, i)=>['2026-12-16T09:00:00Z', -60+(i%120), -170+Math.floor(i/120), i%7===0 ? null : 20]) } });
  const b=sstParse({ table:{ columnNames:['time', 'zlev', 'latitude', 'longitude', 'sst'], rows:Array.from({ length:2500 }, (_, i)=>['2026-12-17T12:00:00Z', 0, -50+(i%100), -120+Math.floor(i/100), 295.15]) } });
  let bad=''; try { sstParse({ table:{ columnNames:['time', 'lat', 'lon', 'x'], rows:[['t', 1, 1, 20]] } }); } catch(e){ bad=e.message; }
  let none=''; try { sstParse({ error:'x' }); } catch(e){ none=e.message; }
  return { an:a.n, aday:a.day, bday:b.day, bval:+b.g.find(v=>isFinite(v)).toFixed(2), bad, none }; };
__G.on = async () => { const el=document.querySelector('.tog[data-l="sst"]'); el.click(); for (let k=0; k<80 && (SST.busy || !SST.tex); k++) await new Promise(r=>setTimeout(r, 100)); return { on:state.layers.sst, grid:!!SST.grid, tex:!!SST.tex, vis:!!(SST.mesh && SST.mesh.visible), src:SST.src, day:SST.day, err:SST.err }; };
__G.off = () => { document.querySelector('.tog[data-l="sst"]').click(); return { on:state.layers.sst, vis:!!(SST.mesh && SST.mesh.visible), key:document.getElementById('sstKey').hidden }; };
__G.at = (la, lo) => { const v=sstAt(la, lo); return v==null ? null : [+v.toFixed(2), Math.round(sstF(v)), sstBand(v)[2]]; };
__G.px = (la, lo) => { const c=SST.tex.image, x=c.getContext('2d'), X=Math.floor((lo+180)/360*c.width), Y=Math.floor((90-la)/180*c.height); return [...x.getImageData(X, Y, 1, 1).data]; };
__G.key = () => document.getElementById('sstKey').innerText.replace(/\s+/g, ' ');
__G.point = async () => { flyTo(0, -150, 1.2); for (let k=0; k<200 && fly; k++) await new Promise(r=>setTimeout(r, 100)); await new Promise(r=>setTimeout(r, 1500));   /* (there, however slowly this machine draws) */ mouse.x=W/2; mouse.y=H/2; await new Promise(r=>setTimeout(r, 700)); const t=document.getElementById('sstPt').textContent; mouse.x=-1; mouse.y=-1; return t; };
__G.reload = async (force) => { while (SST.busy) await new Promise(r=>setTimeout(r, 50)); SST.grid=null; SST.t=0; SST.built=''; await sstLoad(force); return { src:SST.src, err:SST.err, grid:!!SST.grid }; };
__G.restore = () => { SST.grid=null; sstRestore(); return { grid:!!SST.grid, day:SST.day, v:SST.grid ? +sstAt(0, -150).toFixed(2) : null }; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<300 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.trig = (q) => !!guLocal15(q);
__G.tool = async (i) => GU_TOOLS2.find(t=>t.name==='sea_temperature').execute(i);
__G.tc = async (la, lo) => { const e={ id:'tc-test', name:'TESTA', wind:150, lat:la, lon:lo, sev:'Orange', src:'NHC', mod:Date.now(), country:'', track:[], lf:[] }; openIntel(tcMarker(e)); await new Promise(r=>setTimeout(r, 300)); return document.getElementById('icB').innerText.replace(/\s+/g, ' '); };
__G.desc = () => { const t=document.querySelector('.tog[data-l="sst"]'); swDescAll(); return [t.textContent, t.dataset.desc]; };
__G.layerOn = () => state.layers.sst;
