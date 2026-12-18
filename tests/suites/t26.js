window.__G = {};
__G.setup = () => { setHome(35.80, -78.64, 'Raleigh, North Carolina'); TRV.on=null; try { localStorage.removeItem('aegis.travel'); } catch(e){}
  const P={ '100 test lane, pittsboro nc':{ lat:35.72, lon:-79.18, name:'100 Test Lane, Pittsboro, Chatham County, North Carolina' }, 'durham':{ lat:35.994, lon:-78.8986, name:'Durham, North Carolina' } };
  aiResolvePlace = async q=>{ const k=String(q).toLowerCase().trim(); return P[k] ? Object.assign({}, P[k]) : { error:`No place matching "${q}" was found.` }; };
  CAM.key='windykey1234567'; AI.s=null; aiS=async()=>null; return 'ok'; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<200 && (GUIDO.state!=='idle' || GUIDO.busy || GEO.busy || TRV.busy); k++) await new Promise(r=>setTimeout(r, 100)); await new Promise(r=>setTimeout(r, 300));
  return { said:GUIDO.said, home:LU.home && [LU.home.lat, LU.home.lon, LU.home.name], trv:TRV.on ? [TRV.on.real && TRV.on.real.name] : null, perm:localStorage.getItem('aegis.homePerm') }; };
__G.btn = async () => { document.getElementById('adGeo').click(); for (let k=0; k<80 && GEO.busy; k++) await new Promise(r=>setTimeout(r, 100)); return { home:LU.home && LU.home.name, trv:TRV.on ? TRV.on.real.name : null }; };
__G.duke = () => { const M=[]; drawDuke(M); return [DUKE.st, M.length, M[0] && M[0].title, M[0] && M[0].sub, document.getElementById('dukeOut').innerText.slice(0, 200)]; };
__G.fly = () => { flyTo(36.0, -78.9, 0.05); return 1; };
