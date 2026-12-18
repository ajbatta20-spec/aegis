window.__G = {};
__G.setup = () => { setHome(35.72, -79.18, 'Pittsboro, North Carolina'); liveAir=true; const nowS=Date.now()/1000;
  ingestAir({ ac:[{ hex:'abc123', flight:'N55PD', lat:35.73, lon:-79.17, ts:nowS-1, gs:90, track:120, alt:1400, ground:false, vr:0, squawk:'1200', emergency:'none', cat:'A7', flags:0, t:'EC35', r:'N55PD', desc:'EUROCOPTER EC135', src:'area' },
                  { hex:'a8b75f', flight:'UAL925', lat:38.9448, lon:-77.4422, ts:nowS-1, gs:0, track:357, alt:0, ground:true, vr:0, squawk:'7500', emergency:'unlawful', cat:'A5', flags:0, t:'B772', r:'N787UA', desc:'BOEING 777-200', src:'area' }], now:nowS });
  const P={ 'hilton garden inn durham':{ lat:35.99, lon:-78.9, name:'Hilton Garden Inn, Durham, North Carolina' }, '100 main st, charlotte':{ lat:35.23, lon:-80.84, name:'100 Main Street, Charlotte' } };
  aiResolvePlace = async q=>{ const k=String(q).toLowerCase().trim(); return P[k] ? Object.assign({}, P[k]) : /^-?\d/.test(k) ? { lat:+k.split(',')[0], lon:+k.split(',')[1], name:k } : { error:`No place matching "${q}" was found.` }; };
  TT.key='abcdefghijklmnopqrstuvwxyz123456'; AI.s=null; aiS=async()=>null; flyTo(35.72, -79.18, 0.02); return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<120 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return { said:GUIDO.said, sel:state.selected && String(state.selected.name).trim(), places:Object.keys(GMEM.places) }; };
__G.ptr = () => { fly=null; GUIDO.ptr={ x:W/2+40, y:H/2+30, t:Date.now() }; return groundAt(GUIDO.ptr.x, GUIDO.ptr.y); };
__G.wake = () => { const out=[]; for (const n of ['Guido', 'Nova']){ GUIDO.name=n; for (const t of ['Nova, what is the weather', 'hey nova find sharks', 'Noba, find sharks', 'the nova scotia ferry', 'Guido, find sharks', 'Gido find sharks', 'the video was great']) out.push(n+' | '+t+' => '+JSON.stringify(guWakeMatch(t))); } return out; };
__G.persona = async p => { guApplyPersona(p); await new Promise(r=>setTimeout(r, 2500)); return [GUIDO.persona, guN(), GUIDO.voice, document.querySelector('#guHd b').textContent, !!GUIDO.R, !!(GUIDO.R && GUIDO.R.tail)]; };
__G.sel = name => { const o=airs.find(a=>String(a.name).trim()===name); select(o); return !!o; };
__G.card = () => { closeCard(); deselect(); openIntel({ type:'tfr', item:{ lat:38.96, lon:-77.37 }, col:'#f00', icon:'⛔', title:'NO DRONES · NEW DOMINION', sub:'' }); return guCardText(); };
__G.big = async () => { const st=document.createElement('style'); st.textContent='#guCv{width:420px!important;height:500px!important}'; document.head.appendChild(st); guApplyPersona('nova', true); await new Promise(r=>setTimeout(r, 2500)); const r=document.getElementById('guCv').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; };
__G.side = () => { if (GUIDO.R) { GUIDO.look.x=1.6; GUIDO.state='listening'; } return 1; };
