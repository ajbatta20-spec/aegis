window.__S = () => { liveAir=true; window.__pwned=0; const nowS=Date.now()/1000;
  const evil='<img src=x onerror="window.__pwned=1">';
  // straight into ingestAir (the relay path) and through acRow (your own receiver / adsb.lol path)
  ingestAir({ ac:[{ hex:'abcdef', flight:evil, lat:35.7, lon:-79.2, ts:nowS-1, gs:200, track:90, alt:5000, ground:false, vr:0, squawk:'7700', emergency:'<b onmouseover=x>', cat:'A3', flags:0, t:evil, r:evil, desc:evil, src:'local' },
                  { hex:'<script>', flight:'BAD', lat:35.7, lon:-79.2, ts:nowS-1, gs:200, track:90, alt:5000, ground:false, vr:0, squawk:'1200', emergency:'none', cat:'A3', flags:0, t:'', r:'', desc:'', src:'local' }], now:nowS });
  const r=acRow({ hex:'~a1b2c3', flight:evil, lat:35, lon:-79, seen_pos:0, alt_baro:3000, squawk:'<x>', emergency:'<y>', category:'<z>', t:evil, r:evil, desc:evil, ownOp:evil }, nowS, 'local');
  const o=liveIdx.get('abcdef'); select(o);
  return new Promise(res=>setTimeout(()=>{ res({ pwned:window.__pwned, badHexSkipped:!liveIdx.has('<script>'), name:o.name, type:o.type, reg:o.reg, em:o.emergency, row:{ flight:r.flight, sq:r.squawk, em:r.emergency, cat:r.cat, t:r.t, r:r.r }, toastHasImg:!!document.querySelector('#alerts img'), reticleHasImg:!!document.querySelector('#reticleLabel img') }); }, 2500)); };
