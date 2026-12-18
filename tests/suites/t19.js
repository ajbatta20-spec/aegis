window.__G = {};
__G.setup = () => { setHome(35.72, -79.18, 'Pittsboro, North Carolina'); liveAir=true; const nowS=Date.now()/1000;
  ingestAir({ ac:[{ hex:'abc123', flight:'N55PD', lat:35.73, lon:-79.17, ts:nowS-1, gs:90, track:120, alt:1400, ground:false, vr:0, squawk:'1200', emergency:'none', cat:'A7', flags:0, t:'EC35', r:'N55PD', desc:'EUROCOPTER EC135', src:'area' },
                  { hex:'abc124', flight:'DAL2201', lat:35.8, lon:-79.0, ts:nowS-1, gs:420, track:60, alt:33000, ground:false, vr:0, squawk:'3301', emergency:'none', cat:'A3', flags:0, t:'A321', r:'N321DL', desc:'AIRBUS A321', src:'area' },
                  { hex:'ae0001', flight:'RCH123', lat:35.6, lon:-79.3, ts:nowS-1, gs:300, track:200, alt:12000, ground:false, vr:0, squawk:'4401', emergency:'none', cat:'A5', flags:1, t:'C17', r:'', desc:'BOEING C-17', src:'area', mil:true }], now:nowS });
  BUOY.list=[{ id:'41001', lat:35.75, lon:-79.1, wvht:4.1, wspd:12 }]; state.intel.buoy=1; BUOY.t=Date.now();
  SC.list=[{ radar:'KRAX', lat:35.5, lon:-80.5, tvs:'', meso:'1', hail:1.25, dbz:62, top:45, to:45, kt:30, t:Date.now() }, { radar:'KTLX', lat:35.3, lon:-97.5, tvs:'TVS', meso:'1', hail:2, dbz:68, top:52, to:60, kt:35, t:Date.now() }]; SC.t=Date.now();
  flyTo(35.72, -79.18, 0.05); return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<100 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return { said:GUIDO.said, sel:state.selected && state.selected.name, hl:GUHL.list.map(x=>x.label).slice(0, 3) }; };
__G.point = name => { fly=null; const o=airs.find(a=>String(a.name).trim()===name); const q=scr(o.lat, o.lon); GUIDO.ptr={ x:q[0], y:q[1], t:Date.now() }; return q; };
__G.follow = async () => { const said=[]; const os=guSay; guSay=async t=>{ said.push(t); }; const o=GFOL.o; if (!o) { guSay=os; return 'no follow'; }
  for (let k=0; k<14; k++){ o.track=(120+k*30)%360; o.hdg=o.track; GFOL.last=0; guFollowTick(); }
  o.vr=-1500; GFOL.last=0; guFollowTick(); guSay=os; return said; };
__G.ua = async () => { UAA.key='tok_1234567890abcdef'; UAA.prev=null; await uaPoll(true); const a=UAA.st; UAA.t=0; window.__uaStage=2; GUIDO.state='idle'; UAA.lastSay=0; await uaPoll(true); return [a, UAA.st, GUIDO.said, [...UAA.obl.values()].map(x=>x.name+':'+[...x.types].join('/'))]; };
