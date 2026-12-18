window.__G = {};
__G.setup = () => { setHome(35.72, -79.18, 'Pittsboro, North Carolina'); liveAir=true; const nowS=Date.now()/1000;
  ingestAir({ ac:[{ hex:'a1b2c3', flight:'DAL1234', lat:36.3, lon:-79.6, ts:nowS-1, gs:420, track:150, alt:21000, ground:false, vr:-1500, squawk:'2201', emergency:'none', cat:'A3', flags:0, t:'A321', r:'N123DN', desc:'AIRBUS A321', src:'area' },
                  { hex:'abc123', flight:'N55PD', lat:35.73, lon:-79.17, ts:nowS-1, gs:90, track:120, alt:1400, ground:false, vr:0, squawk:'1200', emergency:'none', cat:'A7', flags:0, t:'EC35', r:'N55PD', desc:'EUROCOPTER EC135', src:'area' }], now:nowS });
  const P={ asheville:{ lat:35.595, lon:-82.551, name:'Asheville, Buncombe County, North Carolina' } }; aiResolvePlace = async q=>{ const k=String(q).toLowerCase().trim(); return P[k] ? Object.assign({}, P[k]) : { error:`No place matching "${q}" was found.` }; };
  const n=Date.now(), y=new Date(); y.setHours(0,0,0,0); const ln=(new Date().getHours()<14 ? y.getTime()-864e5 : y.getTime())+23*3600e3;
  SD.calls=[{ id:1, t:ln, tg:'CHATHAM SHERIFF OPS', tx:'units respond to a two vehicle crash on us 64 near pittsboro', text:'' }, { id:2, t:ln+600e3, tg:'CHATHAM SHERIFF OPS', tx:'suspicious vehicle parked at the boat ramp', text:'' },
    { id:3, t:ln+1200e3, tg:'CHATHAM FIRE DISPATCH', tx:'fire alarm activation at 100 main street', text:'' }, { id:4, t:ln+3*3600e3, tg:'CHATHAM SHERIFF OPS', tx:'', text:'' }];
  SC.list=[{ lat:35.9, lon:-79.5, eta:22, tvs:false, meso:true, hail:0 }];
  OCE.list=[{ id:9, name:'Ironbound', species:'White Shark', lat:34.6, lon:-76.5, t:Date.now()-3600e3 }]; state.intel.ocearch=1; OCE.t=Date.now();
  return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<100 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return { said:GUIDO.said, flt:document.getElementById('guFlt').textContent.trim(), watches:GW.list.map(gwDesc) }; };
__G.tick = async () => { const out=[]; const o=guSay; guSay=async t=>{ out.push(t); }; intel.events.push({ id:'qz', kind:'quake', title:'M6.8 EARTHQUAKE', place:'OFF COAST OF JAPAN', lat:38, lon:142, mag:6.8, t:Date.now() }); gwTick(); await new Promise(r=>setTimeout(r, 200)); guSay=o; return { said:out, left:GW.list.map(gwDesc) }; };
__G.parse = () => ['the iss is overhead', 'a shark is within 50 miles', 'there is an earthquake over 6', 'a storm is 30 minutes out', 'a police helicopter circles near home', 'a military plane is within 25 miles', 'there are delays at rdu', 'a drone is near the house', 'hubble passes over and i can see it every time'].map(x=>[x, JSON.stringify(gwParse(x))]);
__G.cs = () => ['delta 1234', 'DL 1234', 'dal1234', 'american airlines flight 88', 'southwest 2011', 'track ua 455', 'jetblue 9'].map(x=>[x, guCallsign(x)]);
__G.when = () => ['now', 'tomorrow', 'tomorrow at 7am', 'saturday at 7', 'tonight', 'at 3pm'].map(x=>[x, new Date(guWhen(x)).toString().slice(0, 21)]);
__G.tr = () => trT(Date.now());
