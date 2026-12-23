window.__G = {};
__G.acc = L => L.map(t=>asAcc(t));
__G.kind = L => L.map(t=>iwKind(t));
__G.poll = async items => { state.intel.shoot=1; const esc1=x=>x.replace(/&/g, '&amp;').replace(/</g, '&lt;'), at=m=>new Date(Date.now()-m*60e3).toUTCString();
  __G.xml='<rss><channel>'+items.map(([t, src, min], i)=>`<item><title>${esc1(t)} - ${esc1(src)}</title><link>https://example.com/${i}</link><guid>g${i}-${__G.k=(__G.k||0)+1}</guid><pubDate>${at(min)}</pubDate><source url="https://${src.replace(/\W/g, '').toLowerCase()}.com">${esc1(src)}</source></item>`).join('')+'</channel></rss>';
  AS.busy=false; AS.list=[]; getT=async()=>__G.xml; getJx=async()=>({ results:[] }); const A=[], q0=queueAlert, i0=intelToast; intelToast=(c, i, t, d)=>{ A.push(t+' | '+d); }; queueAlert=f=>f(); try { await pollShoot(true); } finally { queueAlert=q0; intelToast=i0; }
  asUI(); return { st:AS.st, L:AS.list.map(n=>[n.title, n.indep, n.place]), A, txt:document.getElementById('asOut').textContent }; };
