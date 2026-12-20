window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; window.open=()=>null; return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<200 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
// every part that answers, and which one the router picks
__G.route = q => { const L=nvRouteList(), hits=[]; for (const h of L){ let r=null; try { r=h.f(q); } catch(e){} if (r) hits.push(h.n); } return hits; };

// "fly me to …": a flight Nova makes sends her zipping off toward the place; a flight she did not make does not
__G.zip = async () => { GUIDO.on=true; GUIDO.min=false; guUI(); await new Promise(r=>setTimeout(r, 800)); const cv=document.getElementById('guCv'); cv.style.transform='';
  flyTo(35.9, -78.6, 0.3); await new Promise(r=>setTimeout(r, 120)); const plain=cv.style.transform;
  GUIDO.zipT=Date.now(); flyTo(48.85, 2.35, 0.3); await new Promise(r=>setTimeout(r, 150)); const out=cv.style.transform, leaning=!!(GUIDO.R && GUIDO.R.zip);
  await new Promise(r=>setTimeout(r, 3000)); const back=cv.style.transform, op=cv.style.opacity;
  GUIDO.zipT=0; GUIDO.said=''; const keep=aiResolvePlace; aiResolvePlace=async()=>({ lat:48.85, lon:2.35, name:'Paris, France' }); let armed=false; const f0=guFree;
  try { guFree=async q=>{ armed=!!GUIDO.zipT; return f0(q); }; await guAsk('fly me to paris'); } catch(e){} finally { aiResolvePlace=keep; guFree=f0; }
  return { plain, out, leaning, back, op, armed:armed || GUIDO.zipT===0 && !!GUIDO.heard, three:typeof THREE!=='undefined' || !!document.querySelector('canvas') }; };
// satellites when CelesTrak does not answer: an earlier run's saved list is used instead of none
__G.seedSat = async () => { await idbSet('ctl_active', { t:Date.now()-5*3600e3, src:'LIVE', data:[{ OBJECT_NAME:'ISS (ZARYA)', OBJECT_ID:'1998-067A', NORAD_CAT_ID:25544, EPOCH:new Date(Date.now()-864e5).toISOString().slice(0, 23), MEAN_MOTION:15.5, ECCENTRICITY:0.0005, INCLINATION:51.64, RA_OF_ASC_NODE:100, ARG_OF_PERICENTER:90, MEAN_ANOMALY:10, MEAN_MOTION_DOT:0.0001 }] }); for (let k=0; k<40; k++){ const c=await idbGet('ctl_active'); if (c && c.data) return 'saved'; await new Promise(r=>setTimeout(r, 100)); } return 'not saved'; };
__G.satInfo = () => ({ src:satSource, n:sats.length, feed:feedSat });
