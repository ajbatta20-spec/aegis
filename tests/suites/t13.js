window.__G = {};
__G.setup = () => { setHome(34.0, -81.03, 'Columbia, South Carolina'); liveAir=true; const nowS=Date.now()/1000;
  ingestAir({ ac:[{ hex:'abc123', flight:'N55PD', lat:34.02, lon:-81.05, ts:nowS-1, gs:90, track:120, alt:1400, ground:false, vr:0, squawk:'1200', emergency:'none', cat:'A7', flags:0, t:'EC35', r:'N55PD', desc:'EUROCOPTER EC135', src:'area' },
                  { hex:'abc124', flight:'DAL2201', lat:34.2, lon:-80.8, ts:nowS-1, gs:420, track:225, alt:24000, ground:false, vr:-800, squawk:'3301', emergency:'none', cat:'A3', flags:0, t:'A321', r:'N321DL', desc:'AIRBUS A321', src:'area' }], now:nowS });
  const P={ charlotte:{ lat:35.227, lon:-80.843, name:'Charlotte, Mecklenburg County, North Carolina, United States' }, '100 main st, charlotte':{ lat:35.23, lon:-80.84, name:'100 Main St, Charlotte, North Carolina' },
    greenville:{ lat:34.85, lon:-82.39, name:'Greenville, Greenville County, South Carolina' } };
  aiResolvePlace = async q=>{ const k=String(q).toLowerCase().trim(); return P[k] ? Object.assign({}, P[k]) : { error:`No place matching "${q}" was found.` }; };
  return 'ok'; };
__G.intents = () => ['remember that my work is at 100 Main St, Charlotte', 'what do you remember about me', 'forget work', 'clear the route', "what's 18*240", 'calculate 2^10',
  'fastest route to charlotte', 'how long will it take to drive to greenville', 'directions to work from home', "how's traffic near home", 'any traffic on my commute', 'what is the air traffic like',
  'how many flights are delayed due to weather', 'any flight delays at clt', 'ground stops near me', 'only show me views with live cameras in charlotte', 'webcams in greenville',
  'what is the best way to cook rice', 'take me on a tour of my house', 'any storms coming', 'how many ships in hormuz'].map(q=>[q, !!guLocal2(q), !!(guLocal2(q) || guLocal(q))]);
__G.calc = () => ['2+3*4', '2^10', '(1+2)*3', '15%*200', 'sqrt(16)+abs(-3)', '5!', 'sind(30)', '1,250*3', '2**3', '-2^2', 'round(2/3, 3)', '240 x 0.18', 'alert(1)', 'constructor', '__proto__', '1/0', '2+'].map(e=>[e, guCalc(e).result ?? 'ERR:'+guCalc(e).error]);
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<40 && GUIDO.state!=='idle'; k++) await new Promise(r=>setTimeout(r, 100)); return { said:GUIDO.said, route:!!GROUTE.r, routeSrc:GROUTE.r && GROUTE.r.src, wall:!document.getElementById('guWall').hidden, wallT:document.getElementById('guWallT').textContent, cams:CAM.list.length, mem:GMEM.facts.map(f=>f.text), places:Object.keys(GMEM.places) }; };
__G.tools = () => ['fastest route to work with traffic', 'how many flights are delayed by weather near me and what planes are overhead', 'remember my gym is in greenville and show me webcams there and the traffic and the drones and the scanner and tour and delays and distance', 'what is happening in ukraine'].map(q=>{ const t=guTools(q); return [q.slice(0, 40), t.length, t.map(x=>x.name).join(',')]; });
__G.claude = async () => { let cap=null; AI.s = async (msgs, o)=>{ cap={ n:o.tools.length, names:o.tools.map(t=>t.name), sys:msgs[0].content.slice(0, 4000) }; const c=o.tools.find(t=>t.name==='calculate'); const r=await c.execute({ expression:'240*18%' }); const a=await o.tools.find(t=>t.name==='aircraft_near').execute({}); return { text:`That works out to ${r.result}. ${a.total} aircraft nearby; the closest approach is ${a.aircraft[0].closest_approach_miles} miles.` }; };
  GUIDO.mood='sarcastic'; await guAsk('if a plane flies 240 knots for 18 percent of an hour how far does it go'); return { said:GUIDO.said, cap:{ n:cap.n, names:cap.names, hasMood:/sarcastic/i.test(cap.sys), hasMem:/remember about this user/.test(cap.sys), hasPlaces:/"work"/.test(cap.sys) }, stored:JSON.parse(localStorage.getItem('aegis.guMem')||'{}').convo?.length }; };
__G.quips = () => { GUIDO.mood='sarcastic'; const a=[]; for (let k=0; k<6; k++) a.push(guQuip('calm')); GUIDO.mood='friendly'; return { sarcastic:a, friendly:guQuip('calm') }; };
__G.air = async () => { const r=await guAirNear({}); return { total:r.total, first:r.aircraft[0], bands:r.by_altitude }; };
__G.thr = () => GUIDO.R ? +GUIDO.R.thr.toFixed(2) : null;
__G.clickRoute = () => { const M=[]; drawGuRoute(M); return M.map(m=>m.title+' | '+m.sub); };
__G.key = () => { TT.key='abcdefghijklmnopqrstuvwxyz123456'; CAM.key='windykey1234567'; return 'ok'; };
__G.fly = (on) => { if (on) flyTo(10, 30, 2); else fly=null; return 'ok'; };
__G.try = async (q) => { try { const f=guLocal2(q); await f(); return 'fine '+GUIDO.said; } catch(e){ return 'ERR '+e.stack.slice(0, 500); } };
__G.dbg = async (q) => { const out=[]; const o=guSay; try { out.push('loc2:'+typeof guLocal2(q)); const p=guAsk(q); out.push('ret:'+typeof p); await p; out.push('said:'+GUIDO.said+' st:'+GUIDO.state+' busy:'+GUIDO.busy); } catch(e){ out.push('ERR '+e.stack.slice(0, 400)); } return out; };
