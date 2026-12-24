window.__G = {};
__G.acc = L => L.map(t=>asAcc(t));
__G.kind = L => L.map(t=>iwKind(t));
__G.poll = async items => { state.intel.shoot=1; const esc1=x=>x.replace(/&/g, '&amp;').replace(/</g, '&lt;'), at=m=>new Date(Date.now()-m*60e3).toUTCString();
  __G.xml='<rss><channel>'+items.map(([t, src, min], i)=>`<item><title>${esc1(t)} - ${esc1(src)}</title><link>https://example.com/${i}</link><guid>g${i}-${__G.k=(__G.k||0)+1}</guid><pubDate>${at(min)}</pubDate><source url="https://${src.replace(/\W/g, '').toLowerCase()}.com">${esc1(src)}</source></item>`).join('')+'</channel></rss>';
  AS.busy=false; AS.list=[]; getT=async()=>__G.xml; getJx=async u=>__G.jx ? __G.jx(String(u)) : { results:[] }; const A=[], q0=queueAlert, i0=intelToast; intelToast=(c, i, t, d)=>{ A.push(t+' | '+d); }; queueAlert=f=>f(); try { await pollShoot(true); } finally { queueAlert=q0; intelToast=i0; }
  asUI(); return { st:AS.st, L:AS.list.map(n=>[n.title, n.indep, n.place, n.lat, n.lon, n.loc, n.zoom]), A, txt:document.getElementById('asOut').textContent }; };
__G.place = L => L.map(t=>{ const p=asPlace(t); return !p ? null : p.world ? 'W:'+p.world : p.city ? p.city+'|'+p.state : p.state; });
__G.venue = L => L.map(t=>asVenue(t, asPlace(t)));
__G.ready = () => !!geo.countries;
// every place the pins can come from is on dry land: the state list, the city list, and every country a headline can name
__G.dry = () => { const bad=[]; for (const [k, v] of Object.entries(AS_STLL)) if (countryAt(v[0], v[1])!=='UNITED STATES OF AMERICA' && !/UNITED STATES/.test(countryAt(v[0], v[1])||'')) bad.push(k);
  for (const [k, c] of AS_CITY){ if (!asDry(c.lat, c.lon) || !c.state) bad.push(k); }
  let n=0; for (const p of newsPlaces()){ const w=asPlace('Mass shooting in '+p[0]); if (w && w.world){ n++; if (!countryAt(w.lat, w.lon) && !nearestCountry(w.lat, w.lon, 8)) bad.push(p[0]); } } return { bad, n, st:Object.keys(AS_STLL).length, city:AS_CITY.size, sea:asDry(0, 0), gulf:asDry(27, -90), miss:[...AS_STN.values()].filter(x=>!AS_STLL[x]) }; };
__G.click = async (i, how) => { fly=null; state.selected=null; const a=[state.view && state.view.lat, state.view && state.view.lon]; if (how==='list') document.querySelector(`#asOut [data-as="${i}"]`).click(); else openIntel(asMarker(AS.list[i])); await new Promise(r=>setTimeout(r, 60)); return { fly:fly ? [fly.lat, fly.lon] : null, card:(document.getElementById('icard')||{}).innerText || '' }; };
__G.nowhere = () => { const out=[]; for (const a of [[null, null], [undefined, 5], [NaN, 1], [40, null]]){ fly=null; flyTo(...a); out.push(fly===null); } fly=null; flyTo(36, -86.8); out.push(!!fly); fly=null; return out; };
__G.over = L => L.map(t=>asOver(t));
__G.placeS = L => L.map(([t, src])=>{ const p=asPlace(t, src); return !p ? null : p.city ? p.city+'|'+p.state : p.state||p.world; });
__G.nct = () => [...AS_NCT.values()].filter(c=>!(c.lat>33.8 && c.lat<36.6 && c.lon>-84.4 && c.lon<-75.4) || !/UNITED STATES/.test(countryAt(c.lat, c.lon)||'')).map(c=>c.city);
// emergency aircraft out loud, only so far from home (home here is RDU airport, a public place)
__G.emv = async steps => { const H=LU.home, now=Date.now, ta=audTell, sl=GUIDO.gone, out=[]; LU.home={ lat:35.8801, lon:-78.788, label:'TEST' }; let heard=[]; audTell=t=>{ heard.push(t); return Promise.resolve(true); }; const k=now()+120e3; let step=0; Date.now=()=>k+(step+=5*60e3); GUIDO.gone=false; GUIDO.on=true; GUIDO.chatty=true; GTRG.told=0; GUIDO.lastChat=0; EMV.mi=200; EMV.solo=false;
  try { for (const [how, a, b] of steps){ heard=[]; GUIDO.said=''; if (how==='say'){ const c=emvCmd(trnNorm(guStripName(a))); let said=null; if (c){ const gs=guSay; guSay=t=>{ said=t; return Promise.resolve(); }; try { await c(); } finally { guSay=gs; } } out.push([!!c, EMV.mi, EMV.solo, said]); }
      else if (how==='air'){ showAlert({ kind:'air', live:true, threat:3, name:'TEST12', type:'A321', desc:'AIRBUS A-321', reg:'N1', squawk:'7700', emergency:'none', lat:a, lon:b, hex:'zz' }, 'SQUAWK 7700 · GENERAL EMERGENCY', 'A321 N1'); out.push(heard.slice()); }
      else { intelToast('#f00', '!', a, 'detail', b && b[0], b && b[1]); out.push(heard.slice()); } } }
  finally { Date.now=now; audTell=ta; GUIDO.gone=sl; LU.home=H; EMV.mi=200; EMV.solo=false; localStorage.removeItem('aegis.emVoice'); localStorage.removeItem('aegis.emSolo'); } return out; };
__G.emvUI = () => { emvSet(150); const e=document.getElementById('guEmS'), a=e.value, t=e.selectedOptions[0].textContent; e.value='100'; e.dispatchEvent(new Event('change')); const o=document.getElementById('guSoS'); o.value='1'; o.dispatchEvent(new Event('change')); const r=[a, t, EMV.mi, EMV.solo, localStorage.getItem('aegis.emVoice'), localStorage.getItem('aegis.emSolo')]; emvSet(200, false); return r; };
