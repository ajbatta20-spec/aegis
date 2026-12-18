window.__T = {};
__T.route = async () => { liveAir=true; const nowS=Date.now()/1000;
  ingestAir({ ac:[{ hex:'abc001', flight:'UAL1234', lat:34.0, lon:-81.0, ts:nowS-2, gs:450, track:240, alt:36000, ground:false, vr:0, squawk:'3421', emergency:'none', cat:'A3', flags:0, t:'B738', r:'N12345', desc:'', src:'area' },
                  { hex:'abc002', flight:'DAL55', lat:35.0, lon:-84.0, ts:nowS-2, gs:450, track:280, alt:36000, ground:false, vr:0, squawk:'3422', emergency:'none', cat:'A3', flags:0, t:'A321', r:'N555DL', desc:'', src:'area' }], now:nowS });
  const a=liveIdx.get('abc001'), b=liveIdx.get('abc002'); await loadRoute(a); await loadRoute(b); select(a); await new Promise(r=>setTimeout(r, 1500));
  return { a_info:!!a.routeInfo, a_bad:a.routeBad, b_info:!!b.routeInfo, b_bad:b.routeBad||null, rte:(document.getElementById('tv_rte')||{}).textContent, uf:document.getElementById('tUf').hidden ? null : document.getElementById('tUf').innerText };
};
function mk(hex, opts){ const o={ kind:'air', live:true, hex, icao:hex.toUpperCase(), name:opts.cs||'TST'+hex.slice(-3), type:'A320', reg:'N1', cat:'A3', mil:!!opts.mil, desc:'', world:new THREE.Vector3(), local:new THREE.Vector3() }; return o; }
function hist(o, pts){ const t0=Date.now()-pts.length*30e3; o.ufh=pts.map((p, i)=>({ t:t0+i*30e3, lat:p[0], lon:p[1], alt:p[2], trk:p[3], gs:p[4]??250, vr:p[5]??0 }));
  const L=o.ufh[o.ufh.length-1]; Object.assign(o, { lat:L.lat, lon:L.lon, altFt:L.alt, track:L.trk, gs:L.gs, vr:L.vr, fix:{ lat:L.lat, lon:L.lon, ts:L.t } }); return o; }
__T.patterns = () => { const R={}, dest=(la,lo)=>[la+lo*0, lo];
  // holding: circle radius ~8 km, one lap per 4 min, 13 min
  { const o=mk('h00001',{}), P=[]; for (let i=0;i<26;i++){ const a=i*30/240*360; P.push([33.9+0.07*Math.cos(a*DEG), -84.0+0.085*Math.sin(a*DEG), 12000, (a+90)%360, 220]); } hist(o, P); ufCheck(o); R.hold=Object.keys(o.ufs||{}); }
  // same but military: ignored
  { const o=mk('h00002',{ mil:true }), P=[]; for (let i=0;i<26;i++){ const a=i*30/240*360; P.push([33.9+0.07*Math.cos(a*DEG), -84.0+0.085*Math.sin(a*DEG), 12000, (a+90)%360, 220]); } hist(o, P); ufCheck(o); R.holdMil=Object.keys(o.ufs||{}); }
  // go-around near KCLT (35.214,-80.943): descend to 1500 ft, climb to 4000
  { const o=mk('g00001',{}), P=[]; const al=[5000,4200,3400,2600,1900,1500,2200,3100,4000]; al.forEach((a,i)=>P.push([35.30-0.012*i, -80.943, a, 180, 150, i<5?-800:1500])); hist(o, P); ufCheck(o); R.ga=Object.keys(o.ufs||{}); }
  // turn-back: 10 min east, then a turn, 4 min west
  { const o=mk('b00001',{}), P=[]; for (let i=0;i<20;i++) P.push([36, -90+i*0.06, 30000, 90, 450]); for (let i=0;i<3;i++) P.push([36.05, -88.8-i*0.02, 30000, 180+i*40, 420]); for (let i=0;i<10;i++) P.push([36.1, -88.9-i*0.06, 30000, 270, 450]); hist(o, P); ufCheck(o); R.back=Object.keys(o.ufs||{}); }
  // rapid descent: 37000 -> 25000 in 3 min
  { const o=mk('d00001',{}), P=[]; for (let i=0;i<4;i++) P.push([40, -100+i*0.05, 37000, 90, 450]); [33000,29000,25000].forEach((a,i)=>P.push([40, -99.8+i*0.05, a, 90, 430, -8000])); hist(o, P); ufCheck(o); R.desc=Object.keys(o.ufs||{}); }
  // normal cruise: nothing
  { const o=mk('n00001',{}), P=[]; for (let i=0;i<30;i++) P.push([38, -95+i*0.06, 35000, 90, 460]); hist(o, P); ufCheck(o); R.normal=Object.keys(o.ufs||{}); }
  // diversion: filed ATL->JFK, on the route line, descending toward Charlotte area? use KRIC (37.505,-77.320) ahead
  { const o=mk('v00001',{}), P=[]; for (let i=0;i<10;i++) P.push([37.2+i*0.02, -77.9+i*0.04, 13000-i*600, 55, 280, -1500]); hist(o, P);
    o.routeInfo={ origin:{ iata_code:'ATL', icao_code:'KATL', municipality:'Atlanta', latitude:33.64, longitude:-84.43 }, dest:{ iata_code:'BOS', icao_code:'KBOS', municipality:'Boston', latitude:42.36, longitude:-71.01 } };
    const a=latLonToVec(33.64,-84.43,1), b=latLonToVec(42.36,-71.01,1); o.routePts=[]; for (let i=0;i<=96;i++){ const v=slerpV(a,b,i/96); o.routePts.push([vecLat(v), vecLon(v), v]); }
    ufCheck(o); R.div=Object.keys(o.ufs||{}); R.divTxt=o.ufs && o.ufs.div && o.ufs.div.txt; R.divOff=Math.round(rtGeom(o, o.routeInfo).off); }
  return R; };
__T.cover = async () => { state.intel.cover=1; intelLayers('cover'); for (let i=0;i<40 && !COVM.land;i++) await new Promise(r=>setTimeout(r, 250)); covTick(); covDraw(); intelLayers();
  let land=0; if (COVM.land) for (const v of COVM.land) land+=v; return { land, stats:covStats(), vis:COVM.mesh.visible, legend:document.getElementById('intelLegend').innerText.slice(0, 300) }; };
__T.week = () => { setHome(34.0, -81.03, 'Columbia, South Carolina'); const D=864e5, today=Math.floor(Date.now()/D)*D, cells=ahCells(34.0, -81.03, 300);
  AH.d=[]; for (let i=14;i>=1;i--){ const c={}; for (const k of cells) c[k]=[i<=7 ? 60+i : 40+i, i<=7?6:3, 2, 4, 9, i<=7?1:0]; AH.d.push({ t:today-i*D, c, n:20 }); }
  WK.since=Date.now()-20*D; lsS('aegis.wkEm', [{ cs:'AAL1234', type:'A321', reg:'N1', sq:'7700', t0:Date.now()-2*D, why:'ON THE GROUND', where:'KCLT CHARLOTTE', lat:34.6, lon:-81.2 }]);
  wkUI(); return { out:document.getElementById('wkOut').innerText.slice(0, 900), html:wkHTML(wkData()) }; };
__T.travel = async () => { const before=JSON.stringify(LU.home); trvStart(); await new Promise(r=>setTimeout(r, 2500));
  const mid={ home:LU.home, saved:localStorage.getItem('aegis.travel') }; trvBrief(); const brief=document.getElementById('trvBrief').innerText;
  trvStop(); await new Promise(r=>setTimeout(r, 500)); return { before, mid, brief:brief.slice(0, 900), after:JSON.stringify(LU.home), saved:localStorage.getItem('aegis.travel') }; };
__T.fly=(la,lo,a)=>flyTo(la,lo,a);
__T.perf = () => { const N=2000, list=[]; const a=latLonToVec(33.64,-84.43,1), b=latLonToVec(36.08,-115.15,1), pts=[]; for (let i=0;i<=96;i++){ const v=slerpV(a,b,i/96); pts.push([vecLat(v), vecLon(v), v]); }
  for (let k=0;k<N;k++){ const o=mk('p'+String(k).padStart(5,'0'), {}), P=[]; for (let i=0;i<60;i++) P.push([30+(k%20), -120+(k%50)+i*0.05, 30000+((i*37)%5)*100, 90+((i*13)%7), 450]); hist(o, P);
    o.routeInfo={ origin:{ iata_code:'ATL', icao_code:'KATL', latitude:33.64, longitude:-84.43 }, dest:{ iata_code:'LAS', icao_code:'KLAS', latitude:36.08, longitude:-115.15 } }; o.routePts=pts; list.push(o); }
  const t0=performance.now(); for (const o of list){ rtVerify(o); ufCheck(o); } const t1=performance.now();
  return { aircraft:N, ms:Math.round(t1-t0), perAircraft_us:Math.round((t1-t0)/N*1000), demoted:list.filter(o=>o.routeBad).length }; };
__T.perf2 = () => { const N=2000, list=[]; for (let k=0;k<N;k++){ const o=mk('q'+String(k).padStart(5,'0'), {}), P=[]; for (let i=0;i<60;i++) P.push([33+(k%5)*0.3, -84+i*0.05, 30000, 90+((i*13)%7), 450]); hist(o, P);
    o.routeInfo={ origin:{ iata_code:'ATL', icao_code:'KATL', latitude:33.64, longitude:-84.43 }, dest:{ iata_code:'LAS', icao_code:'KLAS', latitude:36.08, longitude:-115.15 } };
    const a=latLonToVec(33.64,-84.43,1), b=latLonToVec(36.08,-115.15,1); o.routePts=[]; for (let i=0;i<=96;i++){ const v=slerpV(a,b,i/96); o.routePts.push([vecLat(v), vecLon(v), v]); } list.push(o); }
  const t0=performance.now(); for (const o of list){ rtVerify(o); ufCheck(o); } const t1=performance.now();
  return { aircraft:N, ms:Math.round(t1-t0), perAircraft_us:Math.round((t1-t0)/N*1000), demoted:list.filter(o=>o.routeBad).length }; };
