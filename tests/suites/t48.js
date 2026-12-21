window.__G = {};
// what the globe's map pictures are doing right now
__G.state = () => { const altT=Math.max(1e-6, (zoomTarget ?? camera.position.length())-1), z0=clamp(Math.round(Math.log2(30/altT)), 4, 19), z=state.tileHi && z0>=6 ? Math.min(19, z0+1) : z0; let n=0, ready=0, failed=0, shown=0, wait=0, named=0, rows=new Set(), cols=new Set();
  for (const [k, t] of tiles){ if (t.ready) shown++; if (t.z===z){ n++; if (t.ready) ready++; if (t.failed) failed++; wait+=t.wait.size+(t.miss ? t.miss.length : 0); if (t.mesh.material.uniforms.labels.value!==BLANK) named++; const p=k.split('/'); cols.add(p[1]); rows.add(p[2]); } }
  return { z, z0, n, ready, failed, shown, wait, named, rows:rows.size, cols:cols.size, q:desk.q.length, run:desk.run, zt:zoomTarget, DESK, pr:renderer.getPixelRatio(), base:prBase() }; };
__G.place = (lat, lon, alt) => { fly=null; zoomTarget=null; controls.autoRotate=false; const v=latLonToVec(lat, lon, 1+alt); rotY(v, state.gmst||0, v); camera.position.copy(v); };
__G.zoom = f => zoomBy(f);
__G.flood = n => { for (let i=0; i<n; i++) deskSpawn(['-s', '--max-time', '20', 'https://feeds.invalid/slow/'+i]); return desk.q.length; };   // a wave of slow data-feed requests
__G.forget = () => { for (const k of [...tiles.keys()]) dropTile(k); for (const k of [...imgCache.keys()]) if (TILE_RX.test(k)) imgCache.delete(k); return tileStats(); };   // as after a restart: nothing in memory, the pictures still on the Mac
__G.stats = () => ({ M:tileStats(), html:(document.getElementById('hsMap')||{}).textContent || (typeof hsHTML==='function' ? (hsHTML().match(/MAP PICTURES[^<]*/)||[''])[0] : '') });
__G.fly = (lat, lon) => { flyTo(lat, lon, 0.004); return true; };
__G.soft = on => { const el=document.querySelector('#display [data-d="softMove"]'); if (!!state.softMove!==!!on) el.click(); return !!state.softMove; };
__G.other = async () => { const a=await deskImg('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/3/2/1'); return !!a; };   // a tile asked for by another part of the app (a card, the weather view) is not cancelled
__G.dbg = () => [Math.round(performance.now()-__LOG.t0), tileRun, tileP.size, tileRank.size, TS.asked, tiles.size, desk.run, desk.q.length, TS.runs];
__G.hi = on => { const el=document.querySelector('#display [data-d="tileHi"]'); if (!!state.tileHi!==!!on) el.click(); return { on:!!state.tileHi, saved:localStorage.getItem('aegis.tileHi') }; };
__G.home = () => { LU.home={ lat:35.78, lon:-78.64, name:'TEST' }; const U=hmList(2); return { list:U.length, levels:new Set(U.map(u=>/\/tile\/(\d+)\//.exec(u)[1])).size }; };
__G.homeView = () => __G.place(35.78, -78.64, 0.0008);
__G.hmGet = R => hmGet(R); __G.hmClear = async () => { await hmClear(); return { n:hmIdx().size, st:document.getElementById('hmStat').textContent }; };
