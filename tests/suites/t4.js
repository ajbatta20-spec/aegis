window.__dq4 = async () => {
  const R={}, now=Date.now(), nowS=now/1000; liveAir=true;
  // 25 aircraft, a fix every 5 s for 40 updates; every third one turning at 1°/s; 15 m position noise
  const N=(s)=>{ let u=0, v=0; while(!u) u=Math.random(); v=Math.random(); return s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
  const P=[]; for (let i=0;i<25;i++) P.push({ hex:(0xf00000+i).toString(16), lat:44+i*0.05, lon:33, trk:90, turn: i%3===0 ? 1 : 0 });
  const base=nowS-40*5-2, v=450*1.852/3600;
  for (let k=0;k<40;k++){
    const rows=P.map(p=>{ if (k){ const step=destPt(p.lat, p.lon, p.trk + p.turn*2.5, v*5); p.lat=step[0]; p.lon=step[1]; p.trk=(p.trk+p.turn*5)%360; }
      const q=destPt(p.lat, p.lon, Math.random()*360, Math.abs(N(0.015)));
      return { hex:p.hex, flight:'TST'+p.hex.slice(-2), lat:q[0], lon:q[1], ts:base+k*5, gs:450, track:p.trk, alt:35000, ground:false, vr:0, squawk:'', emergency:'none', cat:'A3', flags:0, t:'B738', r:'N'+p.hex, desc:'', src:'area', nacp:9, nic:8, rc:186, sil:3, ptype:'adsb_icao', rx:base+k*5+0.8 }; });
    ingestAir({ ac:rows, now:base+k*5+0.8 });
  }
  const M=dqMStat('adsb'); R.airMeas={ n:M.n, p50:Math.round(M.p50), p95:Math.round(M.p95), bins:M.bins.filter(b=>b.n).map(b=>b.lab+' n='+b.n+' p95='+Math.round(b.p95)) };
  const straight=(self.DQM.adsb).filter((x, i)=>true); 
  const A0=airs.find(o=>o.hex==='f00000'), A1=airs.find(o=>o.hex==='f00001');
  R.turning=dqShort(dqAir(A0)); R.straight=dqShort(dqAir(A1)); R.ownTurn=dqOwn(A0); R.ownStraight=dqOwn(A1);
  // ships: 10 ships, a fix every 30 s for 20 updates, 12 kn, 5 m noise
  const S=[]; for (let i=0;i<10;i++) S.push({ mmsi:500000+i, lat:44.2+i*0.03, lon:33.5, cog:80+i });
  const sb=nowS-20*30-5, sv=12*1.852/3600;
  for (let k=0;k<20;k++){ const rows=S.map(s=>{ if (k){ const st=destPt(s.lat, s.lon, s.cog+N(1), sv*30); s.lat=st[0]; s.lon=st[1]; } const q=destPt(s.lat, s.lon, Math.random()*360, Math.abs(N(0.005)));
      return { mmsi:s.mmsi, lat:q[0], lon:q[1], ts:sb+k*30, sog:12, cog:s.cog, hdg:s.cog, name:'SHIP'+s.mmsi, vt:'CARGO', cls:'A', src:'digitraffic', pa:true, tier:0 }; });
    ingestSea({ state:'connected', now:sb+k*30+1, ships:rows }); }
  const SM=dqMStat('ais'); R.seaMeas={ n:SM.n, p50:Math.round(SM.p50), p95:Math.round(SM.p95) }; R.ship=dqShort(dqSea(ships.find(o=>o.mmsi==='500000')));
  // clock: this computer 3 s ahead of the server; request timing
  for (let i=0;i<5;i++){ const t0=now-10000+i*1000, rtt=200+i*50; dqClockSample(t0, t0+rtt, t0+rtt/2-3000); }
  R.clock=dqClockTxt(); R.dqNowShift=Math.round((Date.now()-dqNow())/100)/10;
  for (let i=0;i<6;i++){ dqNet('https://api.adsb.lol/v2/lat/1', 300+i*40, true); dqNet('https://meri.digitraffic.fi/api/ais/v1/locations', 900+i*100, i!==5); }
  R.net=dqNetFor('api.adsb.lol');
  // satellites: measured from a real element-set comparison through satellite.js
  if (!satjs){ try { satjs=await import('https://cdn.jsdelivr.net/npm/satellite.js@7.2.0/+esm'); } catch(e){ R.satErr=String(e); } } R.satjs=!!satjs;
  if (satjs){
    const ep=now-0.3*864e5, iso=t=>new Date(t).toISOString().replace('Z','');
    const omm={ OBJECT_NAME:'TESTSAT', OBJECT_ID:'1998-067A', EPOCH:iso(ep), MEAN_MOTION:15.50, ECCENTRICITY:0.0005, INCLINATION:51.64, RA_OF_ASC_NODE:120, ARG_OF_PERICENTER:80, MEAN_ANOMALY:200, EPHEMERIS_TYPE:0, CLASSIFICATION_TYPE:'U', NORAD_CAT_ID:99999, ELEMENT_SET_NO:999, REV_AT_EPOCH:1000, BSTAR:0.0003, MEAN_MOTION_DOT:0.0002, MEAN_MOTION_DDOT:0 };
    const s=mkSat({ name:'TESTSAT', norad:99999, live:true, threat:0, cls:'TEST', omm, epoch:ep, n:omm.MEAN_MOTION*2*Math.PI/86400, e:omm.ECCENTRICITY, inc:omm.INCLINATION*DEG, raan:omm.RA_OF_ASC_NODE*DEG, argp:omm.ARG_OF_PERICENTER*DEG, M0:omm.MEAN_ANOMALY*DEG, ndot:0 });
    const W=86400, mod=x=>((x%360)+360)%360, old={ ...omm, EPOCH:iso(ep-864e5), MEAN_ANOMALY:mod(omm.MEAN_ANOMALY - s.dM*W/DEG), RA_OF_ASC_NODE:mod(omm.RA_OF_ASC_NODE - s.dRaan*W/DEG), ARG_OF_PERICENTER:mod(omm.ARG_OF_PERICENTER - s.dArgp*W/DEG) };
    s.sgp4=true; sats.push(s); await idbSet('ctd_prev_active', { t:now-864e5, data:[old] });
    await dqSatCalib();
    { const rn=satjs.json2satrec(omm), ro=satjs.json2satrec(old), at=new Date(ep), A=satjs.propagate(rn, at).position, B=satjs.propagate(ro, at).position; R.satCompare=Math.hypot(A.x-B.x, A.y-B.y, A.z-B.z).toFixed(2)+' km after 1 day (same orbit, J2-shifted old set)'; } R.dqs=DQS ? DQS.samples.slice(0, 3).map(x=>x[0]+' dd='+x[1].toFixed(2)+' err='+x[2].toFixed(2)+'km') : 'none (needs 20 samples)';
    // with one test satellite there are too few comparisons, so add a measured sample set to check the report wording
    DQS={ lab:'THE DOWNLOAD OF TEST', samples:Array.from({ length:60 }, (_, i)=>['LEO', 0.5+i*0.05, 0.8+i*0.04]) };
    R.satMeasured=dqShort(dqSat({ live:true, epoch:state.simMs-1.2*864e5, sgp4:true, regime:'LEO', perigee:520 }));
    R.satMeasuredB=dqSat({ live:true, epoch:state.simMs-1.2*864e5, sgp4:true, regime:'LEO', perigee:520 }).posB;
    window.__T4sat=s;
  }
  R.lines=dqLines(dqAir(A0)).map(([a, b])=>a+': '+dqTxt(b));
  R.layers=dqLayers().map(r=>`${r.layer} | n=${r.n} | fix ${dqM(r.acc)} / ${dqM(r.acc95)} ${r.basis} | meas ${r.meas ? Math.round(r.meas.p50)+'/'+Math.round(r.meas.p95)+' n='+r.meas.n : '-'} | tot95 ${dqM(r.tot95)} | ${r.g.k}`);
  const tool=AI_TOOLS.find(x=>x.name==='get_data_quality'); R.tool=tool ? JSON.stringify(await tool.execute({})).slice(0, 700) : 'missing';
  R.noSim={ sats:sats.filter(s=>!s.live).length, airsNotLive:airs.filter(o=>!o.live).length, shipsNotLive:ships.filter(o=>!o.live).length, cams:CAMS.join('/'), stars:HYG_STARS.length/4, satSource };
  window.__T4={ A0 }; return R;
};
window.__sel4 = () => select(window.__T4.A0);
window.__abDQ = () => { AB.tab='dq'; abOpen({ lat:44, lon:34, km:800, name:'BLACK SEA' }); };
window.__abX = () => abClose();
window.__dqUI = () => { const s=document.getElementById('dqOut'); s.scrollIntoView(); dqUI(); };
