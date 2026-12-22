window.__G = {};
__G.setup = () => { setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; AI.s=null; aiS=async()=>null; RD.key='testkey12345'; state.intel.rcam=1; return 'ok'; };
__G.parse = () => ({
  v2:rcParse([{ Id:7, Roadway:'I-40', Direction:'Eastbound', Latitude:35.8, Longitude:-78.6, Location:'I-40 at Exit 1', Views:[{ Id:1, Url:'https://x.example/a.jpg', Status:'Enabled' }] }]).map(c=>[c.id, c.road, c.views.length, c.off]),
  v1:rcParse([{ ID:'9', Name:'US-1 at Main', RoadwayName:'US-1', DirectionOfTravel:'Unknown', Url:'https://x.example/b.jpg', Latitude:'35.7', Longitude:'-78.8', Disabled:false, Blocked:false, County:'Wake County' }]).map(c=>[c.id, c.road, c.county]),
  geo:rcParse({ type:'FeatureCollection', features:[{ geometry:{ coordinates:[-78.9, 36.0] }, properties:{ id:3, name:'Durham cam', image:'https://x.example/c.jpg' } }] }).map(c=>[c.id, c.lat, c.lon]),
  http:rcParse([{ Id:5, Latitude:35.5, Longitude:-78.5, Url:'http://x.example/e.jpg' }]).map(c=>c.views[0].url),
  bad:rcParse([{ Id:1, Latitude:0, Longitude:0, Url:'https://x.example/d.jpg' }, { Id:2, Latitude:35, Longitude:-78, Url:'javascript:alert(1)' }, null, 'x']).length });
__G.poll = async () => { await rcPoll(true); return { st:RC.st, n:RC.list.length, diag:RC.diag, counties:RC.list.map(c=>c.id+'='+c.county) }; };
__G.one = async (id, force) => { const r=await rcCountOne(RC.byId.get(id), force); return Object.assign({}, r, { annot:!!r.annot }); };
__G.fly = (la, lo, a) => { flyTo(la, lo, a); return 1; };
__G.marks = () => intel.markers.filter(m=>m.type==='rcam').length;
__G.batch = async (scope) => { RC.scope=scope; await rcBatch(rcScopeCams(), 'TEST'); rcUI(); return { agg:rcAgg(rcScopeCams()).map(a=>`${a.county}:${a.counted}/${a.cams}:${a.veh}`), table:document.getElementById('rcTab').innerText.replace(/\s+/g, ' ').slice(0, 300), hist:Object.keys(RC.hist) }; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<300 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.wall = () => [document.getElementById('guWallT').textContent, document.querySelectorAll('#guWallG .guCam').length, [...document.querySelectorAll('#guWallG img')].filter(i=>i.src).length];
__G.card = async (id) => { const c=RC.byId.get(id); openIntel({ type:'rcam', item:c, col:'#7ad7ff', icon:'📷', title:'CAM', sub:'' }); await new Promise(r=>setTimeout(r, 400)); const im=document.querySelector('#icB img[data-rcimg]'); const b=document.querySelector('#icB [data-rccount]'); return { img:!!im, src:im ? im.src.slice(0, 40) : '', btn:!!b, txt:document.getElementById('icB').innerText.slice(0, 200), cardW:Math.round(document.getElementById('icard').getBoundingClientRect().width), imgW:im ? Math.round(im.getBoundingClientRect().width) : 0 }; };
__G.plainCardW = () => { openIntel({ type:'quake', item:{ lat:35, lon:-80, mag:4, place:'TEST', t:Date.now() }, col:'#ffd84a', icon:'◎', title:'TEST', sub:'' }); const w=Math.round(document.getElementById('icard').getBoundingClientRect().width); closeCard(); return w; };
__G.clickCount = async () => { document.querySelector('#icB [data-rccount]').click(); for (let k=0; k<100 && document.querySelector('#icB [data-rccount]') && document.querySelector('#icB [data-rccount]').disabled; k++) await new Promise(r=>setTimeout(r, 100)); await new Promise(r=>setTimeout(r, 300)); const im=document.querySelector('#icB img[data-rcimg]'); return { annot:im && im.src.startsWith('data:image/jpeg'), txt:(document.getElementById('icB').innerText.match(/^COUNT .*$/m)||[])[0] }; };
__G.self = async () => { const r=await guSelfCheck(); return [r.road_cameras, guSelfCheckSay(r)]; };
__G.err = () => Object.fromEntries([...AE_ERR.entries()].map(([k, r])=>[k, r.n+' '+r.msg]));
__G.live = async () => { RC.res.clear(); RC.scope='county:Durham'; RC.live=true; const t0=Date.now(); while (Date.now()-t0<60000 && !RC.res.size) await new Promise(r=>setTimeout(r, 250)); RC.live=false; return [...RC.res.keys()]; };
__G.nokey = async () => { RD.key=''; RC.list=[]; RC.byId=new Map(); await rcPoll(true); const s=await __G.ask('how many trucks on I-40 in wake county right now'); RD.key='testkey12345'; return [RC.st, s]; };
__G.badModel = async () => { const of=window.fetch; window.fetch=async()=>new Response(new Uint8Array(2e6)); try { await rcdModelBytes(); return 'accepted'; } catch(e){ return e.message; } finally { window.fetch=of; } };
