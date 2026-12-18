window.__G = {};
__G.setup = () => { setHome(35.72, -79.18, 'Pittsboro, North Carolina'); liveAir=true; const nowS=Date.now()/1000;
  ingestAir({ ac:[{ hex:'abc123', flight:'N55PD', lat:35.735, lon:-79.17, ts:nowS-1, gs:90, track:120, alt:1400, ground:false, vr:0, squawk:'1200', emergency:'none', cat:'A7', flags:0, t:'EC35', r:'N55PD', desc:'EUROCOPTER EC135', src:'area' },
                  { hex:'abc124', flight:'DAL2201', lat:35.9, lon:-79.0, ts:nowS-1, gs:420, track:60, alt:24000, ground:false, vr:0, squawk:'3301', emergency:'none', cat:'A3', flags:0, t:'A321', r:'N321DL', desc:'AIRBUS A321', src:'area' }], now:nowS });
  SC.list=[{ lat:35.9, lon:-79.5, dbz:52, tvs:false, meso:true, hail:0.5, eta:35, to:60, kt:25 }];
  SD.calls=[{ id:71, p:'/x/a.mp3', n:'a.mp3', t:Date.now()-4*60e3, tg:'CHATHAM SHERIFF OPS', from:'', sys:'VIPER', info:'', text:'CHATHAM SHERIFF OPS', tx:'units clear, returning to station', hit:false, played:true }];
  return 'ok'; };
__G.local = () => ['good afternoon guido, take me on a guided tour around my house', "what's flying over my house", 'any storms coming', 'play the last sheriff call', 'stop', 'good afternoon guido', 'how many ships are in the strait of hormuz'].map(q=>[q, !!guLocal(q)]);
__G.brief = () => guBrief();
__G.tour = async () => { const t0=Date.now(), said=[]; const orig=GUIDO; const iv=setInterval(()=>{ if (said[said.length-1]!==GUIDO.said) said.push(GUIDO.said); }, 50); await guTour(); clearInterval(iv); return { ms:Date.now()-t0, said:said.filter(Boolean) }; };
__G.ask = async (q) => { await guAsk(q); return { heard:GUIDO.heard, said:GUIDO.said, sel:state.selected && state.selected.name }; };
__G.ui = () => ({ hidden:document.getElementById('guido').hidden, state:document.getElementById('guState').textContent, voices:[...document.querySelectorAll('#guVoice option')].map(o=>o.textContent).slice(0, 6), avatar:!!GUIDO.R });
