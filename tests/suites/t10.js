window.__X = {};
__X.lads = () => { // a dump1090-style aircraft.json, through the same mapper, merged over an internet row
  const nowS=Date.now()/1000, d={ now:nowS, messages:12345, aircraft:[
    { hex:'a1b2c3', flight:'N123AB  ', lat:35.70, lon:-79.10, alt_baro:1200, gs:95, track:180, baro_rate:-300, squawk:'1200', category:'A1', nic:8, nac_p:9, seen_pos:0.4, seen:0.2, rssi:-12.3 },
    { hex:'abc999', flight:'', alt_baro:30000, seen:1 } ] };
  const rows=d.aircraft.map(a=>acRow(a, d.now, 'local')).filter(Boolean); LADS.rows=rows; LADS.on=true; LADS.t=Date.now();
  const M=new Map([['a1b2c3', { hex:'a1b2c3', ts:nowS-8, t:'C172', r:'N123AB', desc:'CESSNA 172', flags:0, src:'area' }]]); ladsMerge(M);
  const r=M.get('a1b2c3'); return { kept:rows.length, src:r.src, type:r.t, reg:r.r, fresh:Math.round((nowS-r.ts)*10)/10 }; };
__X.addr = () => [
  'Engine 3 respond to 1425 Old Graham Road for a vehicle fire',
  'units en route, Hillsboro Street and Main Street, two vehicle MVC',
  'copy that, 10-4, clear',
  'Medic 12 to 220 East Weaver St, patient breathing',
  'caller reports smoke at the corner of Farrington Point Road and Mt Carmel Church Road'].map(t=>[t, stxAddrs(t)]);
__X.stx = async () => { setHome(35.72, -79.18, 'Pittsboro, North Carolina'); SD.watch='FIRE,STRUCTURE'; const c={ id:9001, p:'/x/call1.mp3', n:'call1.mp3', t:Date.now()-60e3, tg:'CHATHAM FIRE DISPATCH', from:'', sys:'VIPER', info:'', text:'CHATHAM FIRE DISPATCH', hit:false, played:true };
  SD.calls.unshift(c); stxApply(c, 'Engine 3 respond to 1425 Old Graham Road, structure fire, smoke showing', false);
  for (let i=0;i<30 && !c.pin;i++) await new Promise(r=>setTimeout(r, 200));
  sdUI(); return { hit:c.hit, pin:c.pin, list:document.getElementById('sdList').innerText.slice(0, 300), pins:STX.pins.length }; };
function u8(n){ return new Uint8Array(n); }
function hex(b){ return [...b].map(x=>x.toString(16).padStart(2,'0')).join(''); }
__X.rid = () => { // build real ASTM F3411 messages: basic ID, location, system (operator)
  const basic=u8(25); basic[0]=0x02; basic[1]=(1<<4)|2; const id='1581F5FJD239C00DW7R2'; for (let i=0;i<id.length;i++) basic[2+i]=id.charCodeAt(i);
  const loc=u8(25), dv=new DataView(loc.buffer); loc[0]=0x12; loc[1]=(2<<4)|(1<<2)|0; loc[2]=90; loc[3]=Math.round(8/0.25); dv.setInt8(4, 2);
  dv.setInt32(5, Math.round(35.7215*1e7), true); dv.setInt32(9, Math.round(-79.1790*1e7), true); dv.setUint16(13, (120+1000)*2, true); dv.setUint16(15, (180+1000)*2, true); dv.setUint16(17, (45+1000)*2, true);
  const sys=u8(25), sv=new DataView(sys.buffer); sys[0]=0x42; sv.setInt32(2, Math.round(35.7190*1e7), true); sv.setInt32(6, Math.round(-79.1820*1e7), true);
  const wrap=m=>hex(new Uint8Array([0x0D, 7, ...m]));
  ridLine('__AEGIS_RID_OPEN__');
  for (const m of [basic, loc, sys]) ridLine(JSON.stringify({ d:'ABCD-1234', r:-71, x:wrap(m) }));
  // a message pack too
  const pack=new Uint8Array([0xF2, 25, 2, ...basic, ...loc]); ridLine(JSON.stringify({ d:'PACK-1', r:-80, x:hex(new Uint8Array([0x0D, 3, ...pack])) }));
  const D=RID.drones.get('ABCD-1234'), P=RID.drones.get('PACK-1'); ridUI();
  return { id:D.id, ua:D.ua, lat:D.lat, lon:D.lon, h:D.h, hAGL:D.hAGL, spd:D.spd, dir:D.dir, altG:D.altG, op:[D.opLat, D.opLon], dHome:D.dHome && Math.round(D.dHome*1000), pack:[P.id, P.lat], log:RID.log.length, txt:ridTxt(D), ui:document.getElementById('ridOut').innerText.slice(0, 200) }; };
__X.scn = () => { liveAir=true; const nowS=Date.now()/1000, now=Date.now();
  ingestAir({ ac:[{ hex:'e00001', flight:'N911PD', lat:35.73, lon:-79.17, ts:nowS-2, gs:90, track:120, alt:1500, ground:false, vr:0, squawk:'7700', emergency:'general', cat:'A7', flags:0, t:'EC35', r:'N911PD', desc:'', src:'area' }], now:nowS });
  const o=liveIdx.get('e00001'); o.ufh=[{ t:now-12*60e3, lat:35.73, lon:-79.17, alt:1500, trk:0, gs:90 }];
  const mk=(id, tg, mins, tx)=>({ id, p:'/x/'+id+'.mp3', n:id+'.mp3', t:now-mins*60e3, tg, from:'', sys:'VIPER', info:'', text:tg, tx, hit:false, played:true });
  SD.calls=[mk(1,'CHATHAM SHERIFF OPS',2,'units hold traffic, suspect running toward the creek'), mk(2,'CHATHAM SHERIFF OPS',4,'air one overhead'), mk(3,'CHATHAM SHERIFF OPS',7,''), mk(4,'CHATHAM FIRE DISPATCH',9,''), mk(5,'CHATHAM FIRE DISPATCH',40,''), mk(6,'CHATHAM SHERIFF OPS',50,'')].sort((a,b)=>b.t-a.t);
  select(o); scnT=0; scnTele(o); const b=document.getElementById('tScn'); return { hidden:b.hidden, text:b.innerText, link:sdLinkTxt(now-15*60e3) }; };
__X.ui = () => { for (const f of [ladsUI, stxUI, ridUI]) f(); return { lads:document.getElementById('ladsStat').textContent, rid:document.getElementById('ridStat').textContent, stxBtn:document.getElementById('stxOn').textContent }; };
__X.fly = (a,b,c)=>flyTo(a,b,c);
__X.where = () => { state.rotate=false; const f=(la,lo)=>{ const q=scr(la,lo,1.0009); return q && [Math.round(q[0]), Math.round(q[1])]; }; return { drone:f(35.7215,-79.179), pilot:f(35.719,-79.182), pin:f(35.7302,-79.1655), home:f(35.72,-79.18), drones:RID.drones.size, pins:STX.pins.length }; };
__X.center = () => { const cv=viewGround(), lat=vecLat(cv), lon=wrapLon(vecLon(cv)-(state.gmst||0)/DEG); for (const D of RID.drones.values()){ D.lat=lat; D.lon=lon; D.opLat=lat-0.002; D.opLon=lon-0.003; D.t=Date.now(); } if (STX.pins[0]){ STX.pins[0].lat=lat+0.002; STX.pins[0].lon=lon+0.004; STX.pins[0].t=Date.now(); } return [lat, lon]; };
