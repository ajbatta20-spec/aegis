window.__G = {};
__G.setup = () => { setHome(35.72, -79.18, 'Pittsboro, North Carolina'); liveAir=true; const nowS=Date.now()/1000;
  ingestAir({ ac:[{ hex:'abc123', flight:'N55PD', lat:35.73, lon:-79.17, ts:nowS-1, gs:90, track:120, alt:1400, ground:false, vr:0, squawk:'1200', emergency:'none', cat:'A7', flags:0, t:'EC35', r:'N55PD', desc:'EUROCOPTER EC135', src:'area' },
                  { hex:'abc124', flight:'DAL2201', lat:35.8, lon:-79.0, ts:nowS-1, gs:420, track:60, alt:33000, ground:false, vr:0, squawk:'3301', emergency:'none', cat:'A3', flags:0, t:'A321', r:'N321DL', desc:'AIRBUS A321', src:'area' }], now:nowS });
  const n=Date.now(); FLY.log=[{ t:n-3600e3, n:'DAL1234', ty:'A321', m:false, hl:false, d:1.2, a:9000, db:62, p:[35.7,-79.2,35.72,-79.18,35.74,-79.16] }, { t:n-7200e3, n:'N55PD', ty:'EC35', m:false, hl:true, d:0.4, a:900, db:78, p:[35.7,-79.2,35.72,-79.18,35.74,-79.16] }, { t:n-8000e3, n:'RCH12', ty:'C17', m:true, hl:false, d:2, a:12000, db:70, p:[35.7,-79.2,35.72,-79.18,35.74,-79.16] }, { t:n-9000e3, n:'DAL88', ty:'B712', m:false, hl:false, d:2.5, a:15000, db:58, p:[35.7,-79.2,35.72,-79.18,35.74,-79.16] }];
  UF.log.unshift({ t:n-3600e3, hex:'abc999', cs:'N911CS', kind:'hold', title:'HOLDING / CIRCLING', lat:35.75, lon:-79.2 });
  RID.drones.set('d1', { id:'DJI-1581F5', lat:35.721, lon:-79.181, t:Date.now(), h:60, spd:4 });
  flyTo(35.72, -79.18, 0.01); return 'ok'; };
__G.there = async () => { for (let k=0; k<250 && fly; k++) await new Promise(r=>setTimeout(r, 100)); await new Promise(r=>setTimeout(r, 1000)); return !fly; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<120 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); const pic=document.getElementById('guPic');
  return { said:GUIDO.said, pic:!pic.hidden && pic.dataset.k, picT:document.getElementById('guPicT').textContent, picC:document.getElementById('guPicC').textContent, img:!!document.querySelector('#guPicI img') }; };
__G.point = name => { fly=null; let la, lo; if (name==='drone'){ const d=RID.drones.get('d1'); la=d.lat; lo=d.lon; } else { const o=airs.find(a=>String(a.name).trim()===name); la=o.lat; lo=o.lon; } const q=scr(la, lo, name==='drone' ? 1.0009 : 1.0006); GUIDO.ptr={ x:q[0], y:q[1], t:Date.now() }; return q; };
__G.doss = () => document.getElementById('guWallG').innerText.replace(/\s+/g, ' ').slice(0, 1400);
