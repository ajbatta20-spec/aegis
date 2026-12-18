window.__em = () => { liveAir=true; const nowS=Date.now()/1000;
  const rows=[ { hex:'a1b2c3', flight:'AAL1234', lat:34.6, lon:-81.2, ts:nowS-2, gs:310, track:200, alt:14000, ground:false, vr:-2800, squawk:'7700', emergency:'general', cat:'A3', flags:0, t:'A321', r:'N123AA', desc:'', src:'area' } ];
  ingestAir({ ac:rows, now:nowS }); flyTo(34.6, -81.2, 0.5); return airs.filter(o=>o.live).length; };
window.__clr = () => { const nowS=Date.now()/1000; ingestAir({ ac:[{ hex:'a1b2c3', flight:'AAL1234', lat:34.5, lon:-81.3, ts:nowS, gs:250, track:200, alt:9000, ground:false, vr:-800, squawk:'2201', emergency:'none', cat:'A3', flags:0, t:'A321', r:'N123AA', desc:'', src:'area' }], now:nowS }); };
window.__toast = () => { const t=[...document.querySelectorAll('#alerts .toast, .toast')]; if (t.length){ t[t.length-1].click(); return 'toast'; } select(liveIdx.get('a1b2c3')); return 'direct'; };
