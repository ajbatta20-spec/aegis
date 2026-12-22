// Suite 48: the globe's map pictures in the desktop app, against a stand-in for Claude's desktop bridge (programs take time
// to start and connect, files are read back through the bridge). One scroll from high up to street level passes ten zoom
// levels: it used to download about 3,400 pictures for a view that needs 250, first come first served behind the data feeds.
const { chromium } = require('playwright');
const BRIDGE = (M)=>{ if (!sessionStorage.getItem('t48')){ try { localStorage.clear(); } catch(e){} sessionStorage.setItem('t48', '1'); } localStorage.setItem('aegis.live', '1');
  const cv=document.createElement('canvas'); cv.width=cv.height=64; const g=cv.getContext('2d'); for (let i=0;i<64;i+=8){ g.fillStyle=`hsl(${i*5},60%,50%)`; g.fillRect(i,0,8,64); }
  const bin=atob(cv.toDataURL('image/png').split(',')[1]), PNG=new Uint8Array(bin.length); for (let i=0;i<bin.length;i++) PNG[i]=bin.charCodeAt(i);
  const FS=new Map(), LOG=window.__LOG={ spawns:[], reads:0, readMiss:0, failNext:0, t0:performance.now() };
  const ipc=f=>new Promise((res, rej)=>setTimeout(()=>{ try { res(f()); } catch(e){ rej(e); } }, M.ipc));
  const api={ permissions:{ state:async()=>'granted', request:async()=>({}) }, os:{ platform:async()=>'darwin', tmpdir:async()=>'/tmp', homedir:async()=>'/Users/test' },
    fs:{ mkdir:()=>ipc(()=>true), exists:p=>ipc(()=>FS.has(p)), stat:p=>ipc(()=>{ if (!FS.has(p)) throw new Error('ENOENT'); return { size:FS.get(p).length }; }),
      readFile:p=>ipc(()=>{ LOG.reads++; if (!FS.has(p)){ LOG.readMiss++; throw new Error('ENOENT'); } return FS.get(p); }), writeFile:(p, d)=>ipc(()=>{ FS.set(p, d); }), rm:p=>ipc(()=>{ FS.delete(p); }) },
    childProcess:{ spawn:(cmd, args)=>{ const L={}, so={}, p={ on:(e, f)=>{ (L[e]=L[e]||[]).push(f); return p; }, stdout:{ on:(e, f)=>{ so[e]=f; } }, stderr:{ on:()=>{} }, kill:()=>{} };
      const files=[]; for (let i=0;i<args.length;i++) if (args[i]==='-o' && /^https?:/.test(args[i+2]||'')) files.push([args[i+1], args[i+2]]);
      const tile=files.length>0 && files.every(f=>/arcgisonline\.com|terrarium/.test(f[1])), ver=args[0]==='--version', par=args.includes('-Z') ? 8 : 1;
      const ms=ver ? 20 : files.length ? M.spawn+M.tls+Math.ceil(files.length/par)*M.xfer : M.spawn+M.tls+M.feed;
      LOG.spawns.push({ t:performance.now()-LOG.t0, n:files.length, tile, ver, urls:tile ? files.map(f=>f[1]) : null });
      const sized=/size_download/.test(args[args.indexOf('-w')+1]||'');
      setTimeout(()=>{ if (tile){ let out=''; files.forEach(([path], i)=>{ if (LOG.failNext>0){ LOG.failNext--; out+=`${i} 500 ${sized ? 0 : 'text/html'}\n`; } else { FS.set(path, PNG); out+=`${i} 200 ${sized ? PNG.length : 'image/png'}\n`; } }); so.data && so.data(out); (L.close||[]).forEach(f=>f(0)); }
        else (L.close||[]).forEach(f=>f(ver ? 0 : 22)); }, ms); return p; } } };
  window.claude={ use:async()=>api }; };
const MODEL={ ipc:4, spawn:60, tls:200, xfer:100, feed:900 };
(async()=>{ const b=await chromium.launch(); let pass=0, fail=0; const J=JSON.stringify, ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i).slice(0, 700) : ''); };
  const open=async(dpr)=>{ const ctx=await b.newContext({ viewport:{ width:420, height:300 }, deviceScaleFactor:dpr }), p=await ctx.newPage(), errs=[];
    await p.addInitScript(BRIDGE, MODEL);
    await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href) && !/unpkg\.com/.test(u.href), r=>r.abort());
    await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
    p.on('pageerror', e=>{ const m=String(e.message).slice(0, 200); if (!/onPartial/.test(m)) errs.push(m); });   // the stand-in has no speech bridge
    await p.goto('http://127.0.0.1:8765/mapsched.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:120000 }); await p.waitForTimeout(3000);
    await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); }); return { ctx, p, errs }; };
  const { ctx, p, errs }=await open(1); const E=(f, a)=>p.evaluate(f, a), st=()=>E(()=>__G.state());
  const mark=()=>E(()=>__LOG.spawns.length), since=m=>E(m=>{ const S=__LOG.spawns.slice(m), t=S.filter(x=>x.tile); return { runs:t.length, pictures:t.reduce((a, x)=>a+x.n, 0), biggest:Math.max(0, ...t.map(x=>x.n)), firstAt:t.length ? t[0].t : null, feeds:S.filter(x=>!x.tile && !x.ver).length }; }, m);
  const sharp=async(sec, frac=0.85)=>{ const t0=Date.now(); let s, minShown=1e9; for (;;){ await p.waitForTimeout(200); s=await st(); minShown=Math.min(minShown, s.shown); if (s.zt==null && s.n>0 && s.ready>=s.n*frac && (frac<1 || s.wait===0)) return { ok:true, s:(Date.now()-t0)/1000, minShown, st:s }; if (Date.now()-t0>sec*1000) return { ok:false, s:sec, minShown, st:s }; } };
  ok('the desktop bridge stand-in is in use', (await st()).DESK===true);
  // 1. high over a test spot, settled
  await E(()=>__G.place(35.78, -78.64, 0.25)); await p.waitForTimeout(1200);   /* let the globe take in the new place before judging it */ const a0=await sharp(40); ok('a view high up fills in', a0.ok, a0);
  // 2. scroll in the way a person does: 40 wheel steps over 3 seconds, down to street level
  let m=await mark(); const T0=Date.now(); let minShown=1e9;
  for (let i=0;i<40;i++){ await E(()=>__G.zoom(0.84)); await p.waitForTimeout(75); minShown=Math.min(minShown, (await st()).shown); }
  const a1=await sharp(60), d1=await since(m); minShown=Math.min(minShown, a1.minShown);
  ok('scrolling from high up to street level: the street view arrives', a1.ok && a1.st.z>=16 && a1.st.failed===0, a1);
  ok('…downloading only what the view needs (under 1,000 pictures; it was about 3,400)', d1.pictures>0 && d1.pictures<1000, d1);
  ok('…in few download runs of up to 16 pictures (under 60 runs; it was 71 of 48, then 209 to 290 of 12)', d1.runs<60 && d1.biggest<=16, d1);
  ok('…and the screen is never left without a map picture while the new ones come', minShown>0, { minShown });
  { const o=await E(a=>{ const zz='/tile/'+a.z+'/', U=__LOG.spawns.slice(a.m).filter(x=>x.tile).flatMap(x=>x.urls).filter(u=>u.includes(zz)), ph=U.map((u, i)=>/World_Imagery/.test(u) ? i : -1).filter(i=>i>=0), nm=U.map((u, i)=>/Boundaries_and_Places/.test(u) ? i : -1).filter(i=>i>=0);
      return { photos:ph.length, names:nm.length, lastPhoto:Math.max(-1, ...ph), firstName:nm.length ? Math.min(...nm) : null, namesBeforeLastPhoto:nm.filter(i=>i<Math.max(-1, ...ph)).length }; }, { m, z:a1.st.z });
    ok('…the photos of the view are fetched first, the place names after (a photo used to wait for its names before it was shown)', o.photos>20 && o.names>0 && o.namesBeforeLastPhoto<=o.names*0.2, o);
    const w=await sharp(40, 1); ok('…and the names do arrive: every picture of the view ends up in, names laid over the photos', w.ok && w.st.wait===0 && w.st.named>=w.st.n*0.9, w.st);
    ok('…a wide window asks for fewer rows than columns (the rows above and below the screen are not fetched)', w.st.rows<w.st.cols && w.st.rows>=5, { rows:w.st.rows, cols:w.st.cols }); }
  const s1=await E(()=>__G.stats()); ok('…the ones no longer needed were dropped before they were sent', s1.M.not_needed_cancelled>500 && s1.M.failed===0, s1.M);
  ok('HEALTH & SPEED shows the map pictures: asked, never sent, downloaded, from this Mac, and how long the last view took', /MAP PICTURES · ASKED \d+ · NOT NEEDED, NEVER SENT \d+ · DOWNLOADED \d+ IN \d+ RUNS · FROM THIS MAC \d+ · FAILED 0 · WAITING \d+ · LAST VIEW: PHOTOS SHARP IN [\d.]+ S/.test(s1.html), s1.html);
  // 3. a wave of 40 slow data-feed requests fills the feeds' 8 slots: the map has its own lanes and does not wait
  const q=await E(()=>__G.flood(40)); m=await mark(); const tF=await E(()=>performance.now()-__LOG.t0); await E(()=>__G.place(36.9, -76.2, 0.0006)); await p.waitForTimeout(1200);   /* let the globe take in the new place before judging it */
  const a2=await sharp(40), d2=await since(m), qEnd=await st();
  ok('with the data feeds\' queue full (40 slow requests), map pictures still start downloading within 2 seconds', q>=30 && d2.firstAt!=null && d2.firstAt-tF<2000, { queued:q, firstTileAfterMs:d2.firstAt!=null ? Math.round(d2.firstAt-tF) : null });
  ok('…and the new view is sharp', a2.ok && a2.st.failed===0, a2);
  // 4. a place seen before comes from the Mac's own folder, with no download
  await sharp(30, 1); await p.waitForTimeout(600);   /* every picture of this view in, and on the Mac */
  const before=(await E(()=>__G.stats())).M; await E(()=>__G.forget()); m=await mark(); const a3=await sharp(40), d3=await since(m), after=(await E(()=>__G.stats())).M;
  ok('a place you have seen comes back from this Mac: no download at all', a3.ok && d3.pictures===0 && after.from_this_mac-before.from_this_mac>=a3.st.n && after.kept_on_this_mac>200, { d3, fromMac:after.from_this_mac-before.from_this_mac, kept:after.kept_on_this_mac });
  // 5. pictures that fail are tried again
  await E(()=>{ __LOG.failNext=12; }); await E(()=>__G.place(40.1, -100.3, 0.0006)); await p.waitForTimeout(1200);   /* let the globe take in the new place before judging it */ const a4=await sharp(40, 1);
  ok('12 downloads fail (the server answers 500): they are tried again, and the whole view fills in', a4.ok && a4.st.failed===0 && a4.st.ready===a4.st.n, a4);
  { const s0=(await E(()=>__G.stats())).M, m0=await mark(); await p.waitForTimeout(6000); const s1=(await E(()=>__G.stats())).M, d=await since(m0);
    ok('a view that is not moving asks for nothing more (no pictures re-fetched while you look)', s1.asked===s0.asked && d.pictures===0, { before:s0.asked, after:s1.asked, d }); }
  // 6. a fly-to fetches the pictures of where it is going while it travels
  m=await mark(); await E(()=>__G.fly(47.6, -122.3)); await p.waitForTimeout(1500); const mid=await since(m), urls=await E(m=>__LOG.spawns.slice(m).filter(x=>x.tile).flatMap(x=>x.urls).slice(0, 3), m);
  const near=u=>{ const m=/\/tile\/(\d+)\/(\d+)\/(\d+)/.exec(u); if (!m) return /terrarium/.test(u); const z=+m[1], n=2**z, x=Math.floor((-122.3+180)/360*n), y=Math.floor((1-Math.log(Math.tan(Math.PI/4+47.6*Math.PI/360))/Math.PI)/2*n); return Math.abs(+m[3]-x)<=9 && Math.abs(+m[2]-y)<=9; };
  ok('a fly-to starts on the pictures of the place it is flying to (they used to be the ground it passed over)', mid.pictures>0 && urls.length>0 && urls.every(near), { mid, urls });
  ok('a tile asked for by another part of the app (a card, the weather view) is still fetched, not cancelled', await E(()=>__G.other())===true);
  // 6b. SHARPER MAP: off unless switched on; on, the view is one level finer, and it is remembered
  { await E(()=>__G.place(35.78, -78.64, 0.004)); await p.waitForTimeout(1200); const n0=await sharp(40, 1); const hi=await E(()=>__G.hi(true)); await p.waitForTimeout(600); const n1=await sharp(60, 1);
    ok('SHARPER MAP is off unless chosen; switched on, the same view is one level finer with every photo in', n0.ok && n0.st.z===n0.st.z0 && hi.on && hi.saved==='1' && n1.ok && n1.st.z===n0.st.z+1 && n1.st.n>n0.st.n*2 && n1.st.failed===0, { normal:{ z:n0.st.z, n:n0.st.n }, sharper:{ z:n1.st.z, n:n1.st.n, s:n1.s } });
    const off=await E(()=>__G.hi(false)); ok('…and off again', off.on===false && off.saved==='0', off); }
  // 6c. a map of home kept on this Mac: downloaded once into its own folder, then used with no download at all
  { const h=await E(()=>__G.home()); m=await mark(); const g=await E(()=>__G.hmGet(2)), d=await since(m);
    ok('the map of home: every picture round home at each zoom level (5 to 19, photos and names) is downloaded into its own folder', h.list>400 && h.levels===15 && g.complete && g.kept===h.list && g.failed===0 && d.pictures===h.list, { h, g, d });
    const st1=await E(()=>document.getElementById('hmStat').textContent); ok('…Display shows how many pictures are kept', /[\d,]+ PICTURES KEPT/.test(st1), st1);
    await E(()=>__G.forget()); m=await mark(); await E(()=>__G.homeView()); await p.waitForTimeout(1500); const v=await sharp(40, 1), d2=await since(m), M=(await E(()=>__G.stats())).M;
    ok('…looking at home afterwards, the middle of the view comes straight from that folder', v.ok && M.from_home_map>=20 && M.home_map_kept===h.list, { from_home_map:M.from_home_map, downloaded:d2.pictures, n:v.st.n });
    m=await mark(); const g2=await E(()=>__G.hmGet(2)), d3=await since(m); ok('…asking again downloads nothing more', g2.complete && d3.pictures===0, { g2, d3 });
    const gone=await E(()=>__G.hmClear()); ok('…REMOVE deletes it', gone.n===0 && /NOT KEPT YET/.test(gone.st), gone); }
  ok('no uncaught errors', errs.length===0, errs); await ctx.close();
  // 7. SOFTER WHILE MOVING on a Retina screen: off unless switched on; when on, only your own moves count
  { const { ctx, p, errs }=await open(2); const E=(f, a)=>p.evaluate(f, a), pr=()=>E(()=>__G.state().pr);
    await E(()=>__G.place(35.78, -78.64, 0.05)); await p.waitForTimeout(1500); const base=await E(()=>__G.state().base);
    await E(()=>__G.zoom(0.7)); await p.waitForTimeout(250); const offMoving=await pr();
    ok('normally the globe stays at full sharpness while you zoom (the softer drawing is off unless you switch it on)', base===2 && offMoving===2, { base, offMoving });
    const on=await E(()=>__G.soft(true)); await p.waitForTimeout(1200); await E(()=>__G.zoom(0.7)); await p.waitForTimeout(300); const moving=await pr(); await p.waitForTimeout(2500); let rest=await pr(); for (let k=0; k<40 && rest!==2; k++){ await p.waitForTimeout(250); rest=await pr(); }
    ok('SOFTER WHILE MOVING on: softer while a zoom runs, full sharpness when it stops', on && moving===1 && rest===2, { moving, rest });
    const drops=await E(async()=>{ let last=__G.state().pr, n=0; const t0=performance.now(); while (performance.now()-t0<20000){ await new Promise(r=>setTimeout(r, 60)); const v=__G.state().pr; if (v<last-0.01) n++; last=v; } return n; });
    ok('…and a still view stays sharp (it went soft for half a second every 14 seconds as the camera turned with the Earth)', drops===0, { drops });
    ok('no uncaught errors (Retina)', errs.length===0, errs); await ctx.close(); }
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
