window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; GUIDO.salty=false;
  // two made-up switches with nearly the same name, to see Nova ask which one
  const sec=document.querySelector('#left .sec'); for (const n of ['TEST ALPHA BEAM', 'TEST ALPHA WAVE']){ const d=document.createElement('div'); d.className='tog'; d.textContent=n; d.onclick=()=>d.classList.toggle('on'); sec.appendChild(d); }
  return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<100 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.st = () => ({ duke:DUKE.on, dukeBtn:document.getElementById('dukeOn').classList.contains('on'), wxradar:state.layers.wxradar, air:state.layers.air, sea:state.layers.sea, tc:state.intel.tc,
  beam:[...document.querySelectorAll('.tog')].find(t=>/ALPHA BEAM/.test(t.textContent)).classList.contains('on'), wave:[...document.querySelectorAll('.tog')].find(t=>/ALPHA WAVE/.test(t.textContent)).classList.contains('on'),
  left:document.getElementById('left').classList.contains('lpClosed') ? 'closed' : document.getElementById('left').dataset.tab, chips:document.getElementById('guChips').classList.contains('pick') ? document.getElementById('guChips').innerText : '', learned:NV.learned });
__G.handled = (q) => !!guLocal17(q);
__G.app = (a, t) => guAppControl({ action:a, target:t });
__G.layer = (n, on) => guLayer(n, on);
__G.wake = (L) => { const k=GUIDO.name; GUIDO.name='Nova'; try { return L.map(t=>!!guWakeMatch(t)); } finally { GUIDO.name=k; } };   // the Nova sound-alikes, for a guide named Nova
__G.teach = (t) => { GWAKE.last={ t, at:Date.now() }; return gwTeach(); };
__G.queue = async () => { const seen=[]; const tx=gwTx; gwTx=async f=>{ seen.push(f.slice()); return ''; }; GWAKE.prev=null; GWAKE.pend=[]; GWAKE.cap=null; GUIDO.state='idle'; GUIDO.busy=false; GUIDO.ptt=false;
  GWAKE.busy=true; for (const f of ['a', 'b', 'c', 'd']) await gwSeg(f); const pend=GWAKE.pend.slice(); GWAKE.busy=false; await gwSeg('e'); gwTx=tx; return { pend, seen }; };
