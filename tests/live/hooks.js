window.__G = {};
__G.desk = () => ({ DESK, deskState });
__G.setup = () => { try { AI.s=null; aiS=async()=>null; } catch(e){} setHome(38.89, -77.03, 'Washington, District of Columbia'); state.intel.buoy=1;
  const t=document.querySelector('.tog[data-l="sfc"]'); if (t && !state.layers.sfc) t.click(); flyTo(38.89, -77.03, 0.08); setTimeout(()=>{ sfcPoll(true); buoyPoll(); }, 8000); return 'ok'; };
__G.snap = async () => { const o={};
  o.quakes=(intel.events || []).filter(e=>e.kind==='quake' && e.src==='USGS').map(e=>({ mag:e.mag, t:e.t, place:e.place }));
  o.kp=intel.kp ? intel.kp.kp : null; o.storms=(intel.tc || []).length; o.nws=(intel.wx || []).length; o.nwsZones={ zoneOnly:NWSZ.zoneOnly, drawn:NWSZ.drawn, marine:NWSZ.marine };
  o.buoys=(BUOY.list || []).map(b=>({ id:b.id, wspd:b.wspd, wvht:b.wvht, wtmp:b.wtmp, t:b.t })); o.buoyNote=`buoy reading times: newest ${o.buoys.length ? Math.round((Date.now()-Math.max(...o.buoys.map(b=>b.t)))/60e3) : '?'} min old`;
  if (!SFC.list.length){ await sfcPoll(true); } o.metar=(SFC.list || []).map(x=>({ id:x.id, temp:x.temp, t:x.t }));
  const um=isMetric(); o.units=[];
  const U=(name, got, want)=>o.units.push({ name, got, want, ok:got===want });
  const bm=buoyMarker({ id:'T', wdir:0, wspd:10, gst:15, wvht:2, wtmp:20 }).sub; U('buoy wind 10 m/s → 19 kt', /WIND N 19 KT/.test(bm), true); U('buoy gust 15 m/s → 29 kt', /GUST 29 KT/.test(bm), true); U('buoy waves 2 m → 6.6 ft', /WAVES 6\.6 FT/.test(bm), true); U('buoy water 20 °C → 68 °F', /WATER 68°F/.test(bm), true);
  U('100 km in miles', um ? true : /^62(\.\d)? MI$/.test(uDist(100)), true); U('100 m in feet', um ? true : /^328(\.\d)? FT$/.test(uLenM(100)), true); U('Nova: 100 km', guDist(100), um ? '100 kilometres' : '62 miles');
  try { const d=await getJx0('https://api.open-meteo.com/v1/forecast?latitude=38.89&longitude=-77.03&current=temperature_2m,wind_speed_10m&wind_speed_unit=kmh', 20); o.om={ t:d.current.temperature_2m, w:d.current.wind_speed_10m, time:d.current.time }; } catch(e){ o.om=null; }
  for (let k=0; k<40; k++){ const e=elevAt(30, -45, 6); if (e && e.h!=null && e.exact){ o.depth=e; break; } await new Promise(r=>setTimeout(r, 500)); } if (!o.depth) o.depth=elevAt(30, -45, 6);
  o.quiet=hsQuiet(10).slice(0, 15); o.failedSrc=hsSources().filter(x=>x.failed).slice(0, 20).map(x=>({ site:x.site, failed:x.failed, of:x.asked, why:x.why }));
  return o; };
// one picture through the desktop downloader, and a shipwreck card
__G.img = async u => { const x=await deskImg(u); const im=new Image(); let ok=false; if (x){ im.src=x; try { await im.decode(); ok=im.naturalWidth>0; } catch(e){} } return { got:x ? x.slice(0, 30) : x, decoded:ok, w:im.naturalWidth, why:imgWhy.get(u) || null }; };
__G.wreck = async n => { const x=WRK_FAMOUS.find(w=>w.n===n); await wrkGo(x); await new Promise(r=>setTimeout(r, 6000)); const im=document.querySelector('#guWallG img'); return { src:im && im.src.slice(0, 40), w:im && im.naturalWidth, complete:im && im.complete, html:document.getElementById('guWallG').innerHTML.slice(0, 300), hidden:document.getElementById('guWall').hidden, quiet:hsQuiet(10).slice(0,5), wiki:hsSources().filter(x=>/wiki/.test(x.site)) }; };
