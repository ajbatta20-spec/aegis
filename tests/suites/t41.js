window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; GUIDO.salty=false;
  const sec=document.querySelector('#left .sec'); for (const n of ['TEST ALPHA BEAM', 'TEST ALPHA WAVE']){ const d=document.createElement('div'); d.className='tog'; d.textContent=n; d.onclick=()=>d.classList.toggle('on'); sec.appendChild(d); }
  return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<100 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.st = () => ({ duke:DUKE.on, wxradar:state.layers.wxradar, air:state.layers.air, sea:state.layers.sea, tc:state.intel.tc, clouds:state.layers.clouds, sst:state.layers.sst,
  beam:[...document.querySelectorAll('.tog')].find(t=>/ALPHA BEAM/.test(t.textContent)).classList.contains('on'), wave:[...document.querySelectorAll('.tog')].find(t=>/ALPHA WAVE/.test(t.textContent)).classList.contains('on'),
  left:document.getElementById('left').classList.contains('lpClosed') ? 'closed' : document.getElementById('left').dataset.tab, learned:NV.learned, miss:NV.miss.map(m=>m.name), views:Object.keys(NV.views),
  hi:[...document.querySelectorAll('#left .secHi .sec-t')].map(x=>x.textContent).join(' | ') });
__G.handled = (q) => !!guLocal17(q);
__G.idx = (n) => nvControls().filter(c=>!/^tog:test /.test(c.key)).findIndex(c=>c.name===n)+1;
__G.claude = (answer) => { const s=async (p)=>{ __G.lastPrompt=p; return { text:answer }; }; s.limits=async()=>({ images:false }); aiS=async()=>s; };
__G.noClaude = () => { aiS=async()=>null; };
__G.prompt = () => __G.lastPrompt || '';
__G.missUI = () => { nvMissUI(); const L=document.getElementById('guMissL'); return { rows:L.querySelectorAll('[data-mi]').length, text:L.innerText.slice(0, 300), sum:document.getElementById('guMissS').textContent }; };
__G.teachRow = (key) => { const row=document.querySelector('#guMissL [data-mi]'); const sel=row.querySelector('[data-ms]'); sel.value=key; sel.dispatchEvent(new Event('change', { bubbles:true })); return NV.learned; };
// hands-free reply: after she asks, the listener keeps going without her name
__G.follow = async () => { const out={}; GWAKE.proc={}; GWAKE.cap=null; GUIDO.busy=false; GUIDO.ptt=false; let heard=[]; const tx=gwTx, ask=guAsk; const said=[];
  gwTx=async f=>heard.shift() || ''; guAsk=async q=>{ said.push(q); };
  await guSay('Did you mean test alpha beam or test alpha wave?'); await new Promise(r=>setTimeout(r, 500)); out.listening=GUIDO.state==='listening' && !!(GWAKE.cap && GWAKE.cap.follow);
  heard=['the second one', '']; await gwSeg('f0'); await gwSeg('f1'); await gwSeg('f2'); out.asked=said.slice();
  // a statement does not open the mic
  await guSay('Done: weather radar is on.'); await new Promise(r=>setTimeout(r, 500)); out.afterStatement=GUIDO.state;
  // quiet after a question ends it without "I did not catch that"
  await guSay('Which one?'); await new Promise(r=>setTimeout(r, 500)); heard=[]; GUIDO.said=''; for (let i=0; i<10; i++) await gwSeg('q'+i); out.quietState=GUIDO.state; out.quietSaid=GUIDO.said;
  gwTx=tx; guAsk=ask; GWAKE.proc=null; GWAKE.cap=null; return out; };
