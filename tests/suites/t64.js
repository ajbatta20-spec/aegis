// Suite 64: WORLDS. The Moon, Mars, Venus and Mercury up close: they open, fly, name the right places, read the commands, and always give the Earth back.
window.__G={}; {
__G.ready=()=>{ GUIDO.nextFid=1e15; GUIDO.min=false; GUIDO.gone=false; GUIDO.on=true; GUIDO.yesOn=false; HOOK.on=false; return !!GUIDO.R; };
__G.net=on=>{ if (!__G.dp){ __G.dp=wrlPic; __G.gj=getJx; } wrlPic=on ? async u=>{ __G.asked=(__G.asked||[]).concat(u); const c=document.createElement('canvas'); c.width=c.height=8; const x=c.getContext('2d'); x.fillStyle='#888'; x.fillRect(0, 0, 8, 8); const t=new THREE.CanvasTexture(c); return t; } : async()=>null;
  getJx=async(u, ...a)=>{ if (/M20_waypoints_current/.test(u)) return { features:[{ properties:{ lat:18.4356, lon:77.2327, sol:2072, dist_mi:28.14 } }] }; if (/MSL_waypoints_current/.test(u)) return { features:[{ properties:{ lat:-4.8291, lon:137.3897, sol:5109, dist_mi:23.97 } }] }; if (/_waypoints\.json/.test(u)) return { features:[{ properties:{ lat:18.44, lon:77.45 } }, { properties:{ lat:18.4356, lon:77.2327 } }] }; return __G.gj(u, ...a); }; };
const says=async f=>{ const gs=guSay, L=[]; guSay=async x=>{ L.push(String(x)); }; try { await f(); } finally { guSay=gs; } return L.join(' '); };
__G.open=async(b, n)=>{ const p=n ? wrlPlaces(b).find(x=>x.n===n) : null; const ok=await wrlOpen(b, p); return ok && WRL.on; };
__G.real=()=>{ wrlPic=__G.dp; };
__G.st=()=>({ busy:(WRL.queue||[]).length+(WRL.run||0), on:WRL.on, c:WRL.c && { ...WRL.c }, fly:!!WRL.fly, tiles:WRL.mesh ? [...WRL.mesh.values()].filter(o=>o.visible).length : 0, max:WRL.mesh ? Math.max(0, ...[...WRL.mesh.values()].filter(o=>o.visible).map(o=>o.userData.z)) : 0, got:WRL.got, noTiles:WRL.noTiles, tex:WRL.tex.size, cls:document.body.classList.contains('wrlOn'), hid:$('wrl') ? $('wrl').hidden : true, card:$('wrlI') ? $('wrlI').innerText.replace(/\s+/g, ' ') : '', cam:camera.position.toArray(), geo:renderer.info.memory.geometries, texs:renderer.info.memory.textures });
__G.near=(la, lo)=>Math.acos(Math.min(1, wrlDir(WRL.c.lat, WRL.c.lon).dot(wrlDir(la, lo))))/DEG;
__G.h=(b, la, lo)=>wrlH(WRL.maps[b], la, lo);
__G.close=()=>wrlClose(); __G.fr=()=>frame; __G.earth=()=>flyTo(40, -100, 0.5, true); __G.boom=()=>{ WRL.mesh=null; WRL.need=true; }; __G.do=a=>wrlDo(a);
__G.cmd=q=>{ const f=wrlCmd(q); return f ? String(f).slice(0, 300) : null; };
__G.say=async q=>{ const f=r8Cmd(q); return f ? await says(f) : null; };
__G.toolRun=async i=>{ const t=GU_TOOLS2.find(x=>x.name==='explore_world'); return t.execute(i); };
__G.sun=(b, ms)=>wrlSun(b, ms); __G.hour=(b, lon, ms)=>wrlHour(b, lon, ms); __G.far=(b, ms)=>wrlFar(b, ms); __G.sol=(k, s)=>wrlSolDate(k, s); __G.skm=ms=>skMoon(ms);
__G.px=()=>{ wrlCam(); renderer.render(WRL.S, WRL.C); const g=renderer.getContext(), w=g.drawingBufferWidth, h=g.drawingBufferHeight, d=new Uint8Array(4), o=[]; for (let i=0; i<25; i++){ g.readPixels(Math.round(w*(0.4+0.05*(i%5))), Math.round(h*(0.4+0.05*Math.floor(i/5))), 1, 1, g.RGBA, g.UNSIGNED_BYTE, d); o.push((d[0]+d[1]+d[2])/3); } return o; };
}
