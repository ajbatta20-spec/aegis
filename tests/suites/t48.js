window.__G = {};
// what the globe's map pictures are doing right now
__G.state = () => { const altT=Math.max(1e-6, (zoomTarget ?? camera.position.length())-1), z=clamp(Math.round(Math.log2(30/altT)), 4, 19); let n=0, ready=0, failed=0, shown=0;
  for (const [, t] of tiles){ if (t.ready) shown++; if (t.z===z){ n++; if (t.ready) ready++; if (t.failed) failed++; } }
  return { z, n, ready, failed, shown, q:desk.q.length, run:desk.run, zt:zoomTarget, DESK, pr:renderer.getPixelRatio(), base:prBase() }; };
__G.place = (lat, lon, alt) => { fly=null; zoomTarget=null; controls.autoRotate=false; const v=latLonToVec(lat, lon, 1+alt); rotY(v, state.gmst||0, v); camera.position.copy(v); };
__G.zoom = f => zoomBy(f);
__G.flood = n => { for (let i=0; i<n; i++) deskSpawn(['-s', '--max-time', '20', 'https://feeds.invalid/slow/'+i]); return desk.q.length; };   // a wave of slow data-feed requests
__G.forget = () => { for (const k of [...tiles.keys()]) dropTile(k); for (const k of [...imgCache.keys()]) if (TILE_RX.test(k)) imgCache.delete(k); return tileStats(); };   // as after a restart: nothing in memory, the pictures still on the Mac
__G.stats = () => ({ M:tileStats(), html:(document.getElementById('hsMap')||{}).textContent || (typeof hsHTML==='function' ? (hsHTML().match(/MAP PICTURES[^<]*/)||[''])[0] : '') });
__G.fly = (lat, lon) => { flyTo(lat, lon, 0.004); return true; };
__G.soft = on => { const el=document.querySelector('#display [data-d="softMove"]'); if (!!state.softMove!==!!on) el.click(); return !!state.softMove; };
__G.other = async () => { const a=await deskImg('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/3/2/1'); return !!a; };   // a tile asked for by another part of the app (a card, the weather view) is not cancelled
__G.dbg = () => [Math.round(performance.now()-__LOG.t0), tileRun, tileP.size, tileRank.size, TS.asked, tiles.size, desk.run, desk.q.length, TS.runs];
