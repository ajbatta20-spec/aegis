window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; window.open=()=>null; PRED.list=[]; PRED.obs={ storm:[], out:[], faa:[] }; return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<200 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
// every part that answers, and which one the router picks
__G.route = q => { const L=nvRouteList(), hits=[]; for (const h of L){ let r=null; try { r=h.f(q); } catch(e){} if (r) hits.push(h.n); } return hits; };

// 1. traffic: three weeks say I-40 has 10 per camera at this hour and 5 later; two fresh counts of 15 now
__G.traffic = async () => { const now=Date.now(), i=trfBin(now), B=[]; for (let x=0; x<168; x++) B[x]=[3, 5]; B[i]=[3, 10]; B[(i+1)%168]=[3, 9]; TRF.b={ 'I-40|NC':B }; TRF.hist={}; TRF.cur={};
  const c={ road:'I-40', st:'NC', county:'Wake' }; rcHistAdd(c, { t:now, veh:14 }); rcHistAdd(c, { t:now, veh:16 });
  const f=trfFore('I-40|NC'), said=await __G.ask('is I-40 busier than normal right now'), logged=PRED.list.filter(x=>x.kind==='traffic');
  // the next hour comes in close to the forecast: scored right
  const e=logged[0]; if (e){ TRF.hist['I-40|NC']={ [e.h]:e.v*1.1 }; e.due=Date.now()-1; } predCheck();
  return { f, said, logged:logged.length, res:e && e.res, none:(TRF.b={}, trfSay(trfAsk('i-85'))) }; };

// 2. storm odds: a cell 30 km west heading east at 30 knots, tracked for 20 minutes; one moving away
__G.storm = () => { state.intel.cells=1; const H=LU.home, now=Date.now(), [la, lo]=destPt(H.lat, H.lon, 270, 30), [la2, lo2]=destPt(H.lat, H.lon, 270, 60);
  const mk=(lat, lon, to, sid)=>({ radar:'KRAX', sid, lat, lon, to, from:(to+180)%360, kt:30, dbz:58, hail:1, tvs:'', meso:'', t:now, range:40, top:40, vil:30 });
  SCT.clear(); for (const k of [3, 2, 1]){ const [a, b]=destPt(la, lo, 270, 30*1.852*k*5/60); SCT.set('KRAX-A1', [...(SCT.get('KRAX-A1')||[]), { t:now-k*5*60e3, lat:a, lon:b, to:90, kt:30 }]); }
  SC.list=[mk(la, lo, 90, 'A1'), mk(la2, lo2, 270, 'B2')]; SC.t=now; const r=stormOdds(), say=stormOddsSay(r), logged=PRED.list.find(x=>x.kind==='storm');
  // the cell then passed 6 km from home in the window: a hit
  if (logged){ PRED.obs.storm.push({ t:(logged.lo+logged.hi)/2, d:6 }); logged.due=Date.now()-1; } predCheck();
  const away=(SC.list=[mk(la2, lo2, 270, 'B2')], stormOdds());
  return { p:r.p_any, lo:r.first && r.first.lo, hi:r.first && r.first.hi, say, away:away.first, res:logged && logged.res }; };

// 3. how unusual today is: two weeks of 2 scanner calls an hour, today 12 an hour
__G.unusual = () => { const h=hIdx(Date.now()), h0=hIdx(pdMid()), keep=AN.s; AN.s={ _alive:{}, 'scan:all':{} };
  for (let d=0; d<=14; d++) for (let x=h0; x<=h; x++){ const hh=x-24*d; AN.s._alive[hh]=0; AN.s['scan:all'][hh]= d===0 ? 12 : 2; }
  const r=unusualToday(), say=unusualSay(r); AN.s={ _alive:{}, 'scan:all':{} }; const learning=unusualSay(unusualToday()); AN.s=keep; return { score:r.score, level:r.level, top:r.drivers[0], say, learning }; };

// 4. outage risk: 50 mph gusts in two hours, a tree-down call on the scanner, a few out already
__G.outage = async () => { const now=Date.now(); GST.d=Object.assign(GST.d || {}, { rows:[0, 1, 2, 3, 4, 5].map(k=>({ t:now+k*3600e3, gust:k===2 ? 50 : 20, snow:0, rain:0.1, wc:3 })) }); GST.t=now;
  DUKE.on=true; DUKE.t=now; DUKE.list=[{ d:5, cust:30 }]; const keepSD=SD.calls; SD.calls=[{ id:9e6, t:now-20*60e3, tg:'WAKE FIRE', text:'WAKE FIRE TREE DOWN ON POWER LINES', tx:'tree down on power lines' }];
  const r=await outageRisk(), say=outageSay(r), nova=await __G.ask('will we lose power tonight'); SD.calls=keepSD; return { r, say, nova, logged:PRED.list.some(x=>x.kind==='outage') }; };

// 5. delay outlook: thunderstorms and low cloud in the RDU forecast; then the FAA puts RDU on a ground stop
__G.delay = async () => { const now=Date.now(), keep=getJx; DLY.taf={}; DLY.metar={}; IW.faa={ t:now, list:[] };
  getJx=async u=>/\/taf\?/.test(u) ? [{ fcsts:[{ timeFrom:now/1000-600, timeTo:now/1000+6*3600, visib:'2', clouds:[{ cover:'OVC', base:600 }], wxString:'TSRA', wspd:15, wgst:30 }] }] : /\/metar\?ids/.test(u) ? [{ fltCat:'IFR', wxString:'-RA', wgst:0 }] : keep(u);
  try { const a=await delayOutlook({}), say=delaySay(a); IW.faa={ t:now, list:[{ apt:'RDU', k:'GROUND STOP', why:'WX:THUNDERSTORMS', more:'' }] };
    const b=await delayOutlook({ airport:'RDU' }), nova=await __G.ask('will my flight be delayed tonight'), code=dlyApt('any delays expected at CLT later'), word=dlyApt('will delays be bad tonight');
    return { a:{ apt:a.airport, pct:a.chance_pct, level:a.level, why:a.why }, say, b:{ pct:b.chance_pct, why0:b.why[0] }, nova, code, word }; } finally { getJx=keep; } };

// 6. scanner trends: three crash calls about one road in ten minutes; house numbers never kept
__G.scanner = () => { const now=Date.now(), keep=SD.calls, last=SCN.last; SCN.fired={}; SCN.list=[];
  SD.calls=[0, 1, 2].map(k=>({ id:8e6+k, t:now-k*5*60e3, tg:'RALEIGH PD', text:'RALEIGH PD VEHICLE CRASH', tx:`vehicle crash at 1200 Glenwood Avenue, ${k} injured` }));
  SCN.last=8e6-1; const f=scnTick(now), say=scnSay(6), places=scnPlaces(SD.calls[0]); SD.calls=keep; SCN.last=last; return { found:f.map(x=>x.say), say, places, topicCounted:!!(AN.s['stop:crashes']) }; };

// 7. the scorecard reads what was checked; nothing checked yet says so
__G.score = () => { const r=predScore(), say=predScoreSay(r), empty=(()=>{ const k=PRED.list; PRED.list=[]; const s=predScoreSay(predScore()); PRED.list=k; return s; })(); return { r, say, empty }; };

// Nova's phrases go to the predictions part; ordinary questions do not
__G.routes = () => ['how accurate are your predictions', 'any scanner trends', 'how unusual is today', 'will we lose power tonight', 'are delays likely at RDU tonight', 'when will the storm get here', 'is i-40 busier than normal', 'what do you predict',
  'what\'s the forecast', 'how\'s traffic near home', 'are there delays at rdu', 'any storms coming'].map(q=>[q, __G.route(q).includes('guLocal23')]);
__G.tools = () => { const n=x=>guTools(x).slice(0, 8).map(t=>t.name); return { storm:n('when will the rain get here'), out:n('will we lose power'), acc:n('how accurate are your forecasts'), names:GU_TOOLS2.filter(t=>/forecast|odds|unusual_today|outlook|trends|scorecard|all_predictions/.test(t.name)).map(t=>t.name) }; };
__G.panel = async () => { await predUI(true); const el=document.getElementById('pdOut'); return el ? el.innerText : null; };
// "fly me to …": a flight Nova makes sends her zipping off toward the place; a flight she did not make does not
__G.zip = async () => { GUIDO.on=true; GUIDO.min=false; guUI(); await new Promise(r=>setTimeout(r, 800)); const cv=document.getElementById('guCv'); cv.style.transform='';
  flyTo(35.9, -78.6, 0.3); await new Promise(r=>setTimeout(r, 120)); const plain=cv.style.transform;
  GUIDO.zipT=Date.now(); flyTo(48.85, 2.35, 0.3); await new Promise(r=>setTimeout(r, 150)); const out=cv.style.transform, leaning=!!(GUIDO.R && GUIDO.R.zip);
  await new Promise(r=>setTimeout(r, 3000)); const back=cv.style.transform, op=cv.style.opacity;
  GUIDO.zipT=0; GUIDO.said=''; const keep=aiResolvePlace; aiResolvePlace=async()=>({ lat:48.85, lon:2.35, name:'Paris, France' }); let armed=false; const f0=guFree;
  try { guFree=async q=>{ armed=!!GUIDO.zipT; return f0(q); }; await guAsk('fly me to paris'); } catch(e){} finally { aiResolvePlace=keep; guFree=f0; }
  return { plain, out, leaning, back, op, armed:armed || GUIDO.zipT===0 && !!GUIDO.heard, three:typeof THREE!=='undefined' || !!document.querySelector('canvas') }; };
