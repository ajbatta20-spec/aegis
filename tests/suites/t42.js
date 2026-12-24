window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; GUIDO.mood='friendly'; GUIDO.salty=false; setHome(35.78, -78.64, 'Raleigh, North Carolina'); TRV.on=null; return 'ok'; };
__G.handled = (q) => !!guLocal18(q);
// depth: the terrain lookup stood in for
__G.depth = async (h, i) => { const keep=elevAt; elevAt=()=>({ h, exact:true }); try { const r=await guDepth(i || {}); return { r, say:guDepthSay(r) }; } finally { elevAt=keep; } };
// buoys
__G.parse = (t) => gBuoyAsk(t);
__G.buoys = async (t) => { const keep=buoyPoll; buoyPoll=async()=>{}; state.intel.buoy=1;
  BUOY.list=[{ id:'41025', lat:35.0, lon:-75.4, wspd:14.4, gst:18, wvht:3.4, wtmp:27.5, atmp:24 }, { id:'41002', lat:31.9, lon:-74.9, wspd:7.0, gst:9, wvht:1.8, wtmp:26.0, atmp:23 },
    { id:'44013', lat:42.3, lon:-70.6, wspd:16.0, gst:20, wvht:2.0, wtmp:3.5, atmp:-2 }, { id:'46026', lat:37.8, lon:-122.8, wspd:9.0, gst:11, wvht:2.5, wtmp:12, atmp:13 }, { id:'XXXX1', lat:36, lon:-75, wspd:null, wvht:null, wtmp:null, atmp:null }];
  try { const r=await guBuoys(t); return { r, say:guBuoysSay(r), hl:GUHL.list.map(x=>x.label) }; } finally { buoyPoll=keep; } };
// storms that could reach you
__G.storms = async (none) => { const keep=pollCells, kg=wxoGet; pollCells=async()=>{}; wxoGet=async()=>{ Object.assign(WXO, { at:wxoAt(), ok:Date.now(), nearOk:Date.now(), list:[], near:[] }); }; SC.okT=Date.now(); intel.first.tc=true; intel.tcT=Date.now(); LT.state=none==='part' ? 'OFF' : 'LIVE'; state.intel.tc=1; state.intel.cells=1; const now=Date.now(), H=LU.home;
  if (none){ intel.tc=[]; SC.list=[]; intel.wx=[]; LT.strikes=[]; }
  else { const ring=[]; for (let a=0; a<360; a+=30) ring.push([H.lat+1.5*Math.cos(a*DEG), H.lon+1.5*Math.sin(a*DEG)]);
    intel.tc=[{ id:'t1', name:'TESTY', wind:180, lat:30.0, lon:-74.0, pts:[{ lat:32.5, lon:-76.5, t:now+12*3600e3 }, { lat:35.5, lon:-78.2, t:now+30*3600e3 }], cone:ring }, { id:'t2', name:'FARAWAY', wind:120, lat:15, lon:-40, pts:[{ lat:16, lon:-45, t:now+86400e3 }] }];
    SC.list=[{ radar:'RAX', sid:'A1', lat:H.lat, lon:H.lon-0.35, to:90, kt:30, dbz:60, hail:1.25, meso:true, tvs:false }, { radar:'RAX', sid:'B2', lat:H.lat+2.5, lon:H.lon+1, to:0, kt:20, dbz:50, hail:0 }];
    intel.wx=[{ event:'Severe Thunderstorm Warning', lat:H.lat+0.1, lon:H.lon, shapes:[[[H.lat-.2, H.lon-.2], [H.lat-.2, H.lon+.2], [H.lat+.2, H.lon+.2], [H.lat+.2, H.lon-.2], [H.lat-.2, H.lon-.2]]] }, { event:'Flood Watch', lat:40, lon:-100 }]; LT.strikes=[{ lat:H.lat+0.05, lon:H.lon, t:performance.now() }]; }
  try { const r=await guStormsMe(); return { r, say:guStormsMeSay(r) }; } finally { pollCells=keep; wxoGet=kg; } };
