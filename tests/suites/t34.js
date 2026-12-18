window.__G = {};
__G.setup = () => { setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; AI.s=null; aiS=async()=>null; RD.key='testkey12345'; state.intel.rcam=1;
  // pictures and the detector are Phase 1's (suite 31): here a noisy picture and two fixed detections stand in for them
  rcImage=async()=>{ const cv=document.createElement('canvas'); cv.width=320; cv.height=240; const x=cv.getContext('2d'); for (let i=0; i<400; i++){ x.fillStyle=`hsl(${i*37%360},60%,${30+i%40}%)`; x.fillRect((i*53)%320, (i*29)%240, 18, 14); }
    const im=new Image(); im.src=cv.toDataURL(); await im.decode(); return im; };
  rcdDetect=async()=>[{ cls:7, sc:0.9, x:10, y:10, w:60, h:40 }, { cls:2, sc:0.8, x:100, y:60, w:50, h:30 }];
  return 'ok'; };
__G.norm = () => ({
  ca:rcParse(rcNormCaltrans({ data:[{ cctv:{ index:'5', location:{ district:'7', locationName:'I-5 at Main', nearbyPlace:'Los Angeles', latitude:'34.05', longitude:'-118.24', route:'I-5', county:'Los Angeles', direction:'North' }, inService:'true', imageData:{ static:{ currentImageURL:'https://cwwp2.dot.ca.gov/data/d7/cctv/image/a.jpg' }, streamingVideoURL:'Not Reported' } } }] }), 'ca', 'CA').map(c=>[c.id, c.st, c.road, c.county, c.video]),
  wa:rcParse(rcNormWsdot([{ CameraID:9, CameraLocation:{ Latitude:47.6, Longitude:-122.33, RoadName:'I-5', Direction:'N' }, ImageURL:'https://images.wsdot.wa.gov/nw/005vc16590.jpg', IsActive:true, Title:'I-5 at Seneca' }]), 'wa', 'WA').map(c=>[c.id, c.name, c.road]),
  oh:rcParse(rcNormOhgo({ results:[{ id:'abc', latitude:39.96, longitude:-82.99, location:'I-71 at 5th Ave', cameraViews:[{ direction:'N', smallUrl:'https://itscameras.dot.state.oh.us/s.jpg', largeUrl:'https://itscameras.dot.state.oh.us/l.jpg', mainRoute:'I-71' }, { direction:'S', largeUrl:'https://itscameras.dot.state.oh.us/l2.jpg' }] }] }), 'oh', 'OH').map(c=>[c.id, c.road, c.views.length]) });
__G.poll = async () => { await rcPoll(true); return { st:RC.st, n:RC.list.length }; };
__G.ensure = async (st) => { const r=await rcEnsure(st); return { r:r.error || 'ok', st:RC.st, n:RC.list.filter(c=>c.st===st).length, src:RC.src[(rcSrcFor(st)||{}).k] ? RC.src[rcSrcFor(st).k].st : '', diag:(RC.src[(rcSrcFor(st)||{}).k]||{}).diag }; };
__G.cams = (st) => RC.list.filter(c=>c.st===st).map(c=>[c.id, c.county, c.road, c.off]);
__G.pick = (t) => { const P=rcPickCams(t, 50); return { ids:P.cams.map(c=>c.id), where:P.where, st:P.st }; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<300 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.grid = () => { menuGo('local'); rcStatesUI(); const g=[...document.querySelectorAll('#rcsGrid [data-rcs]')]; return { n:g.length, cls:Object.fromEntries(g.map(b=>[b.dataset.rcs, b.className.replace(/^rcs rcs-/, '').replace(/ on$/, '')])), stat:document.getElementById('rcsStat').textContent, box:document.getElementById('rcsBox').innerText.replace(/\s+/g, ' ') }; };
__G.sel = (st) => { document.querySelector(`#rcsGrid [data-rcs="${st}"]`).click(); const b=document.getElementById('rcsBox'); return { txt:b.innerText.replace(/\s+/g, ' '), key:!!b.querySelector('#rcsKey'), link:(b.querySelector('a[href*="developers"]')||{}).href || '', load:!!b.querySelector('#rcsLoad') }; };
__G.saveKey = async (v) => { document.getElementById('rcsKey').value=v; document.getElementById('rcsSave').click(); for (let k=0; k<50; k++){ await new Promise(r=>setTimeout(r, 100)); const S=rcSrcFor(RC.sel), P=RC.src[S.k]; if (P && !P.busy && P.t) break; } return { saved:!!RC.keys[rcSrcFor(RC.sel).k], st:(RC.src[rcSrcFor(RC.sel).k]||{}).st, ls:localStorage.getItem('aegis.rcKeys') }; };
__G.scope = () => { rcScopeUI(); return [...document.getElementById('rcScope').options].map(o=>o.textContent); };
__G.table = async (scope) => { RC.scope=scope; await rcBatch(rcScopeCams(), 'TEST'); rcUI(); return { agg:rcAgg(rcScopeCams()).map(a=>`${a.county}|${a.st}:${a.counted}/${a.cams}:${a.veh}`), txt:document.getElementById('rcTab').innerText.replace(/\s+/g, ' ') }; };
__G.auto = () => { const f=flowView; flowView=()=>({ lat:36.5, lon:-119.5, alt:0.2 }); try { RC.want.delete('ca'); rcAuto(); return RC.want.has('ca'); } finally { flowView=f; } };
__G.autoFar = () => { const f=flowView; flowView=()=>({ lat:36.5, lon:-119.5, alt:2 }); try { RC.want.delete('ca'); rcAuto(); return RC.want.has('ca'); } finally { flowView=f; } };
__G.card = async (id) => { const c=RC.byId.get(id); openIntel({ type:'rcam', item:c, col:'#7ad7ff', icon:'📷', title:'CAM', sub:'' }); await new Promise(r=>setTimeout(r, 300)); return document.getElementById('icB').innerText.replace(/\s+/g, ' '); };
__G.tool = async (i) => { const r=await GU_TOOLS2.find(t=>t.name==='road_camera_counts').execute(i); return { where:r.where, n:r.cameras_counted, err:r.error, schema:Object.keys(GU_TOOLS2.find(t=>t.name==='road_camera_counts').inputSchema.properties) }; };
__G.roads = () => [rcRoadKey('CA-99 at Fresno'), rcRoadKey('GA 400'), rcRoadKey('I 5'), guRoadRef('on ca 99 north').label, guRoadRef('on i-5').label, guRoadRef('nc 54').label];
__G.stIn = () => [rcStateIn('how many trucks on i-5 in california'), rcStateIn('in washington county'), rcStateIn('cameras in new york city'), rcStateIn('in west virginia'), rcStateIn('how many cars right now')];
__G.target = (t) => rcTargetSt(t);
__G.txHome = () => { setHome(30.27, -97.74, 'Austin, Texas'); const r=[rcTargetSt('how many trucks on i-40 in wake county'), rcTargetSt('how many trucks right now')]; setHome(35.78, -78.64, 'Raleigh, North Carolina'); return r; };
