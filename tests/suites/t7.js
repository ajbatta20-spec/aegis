window.__wx = () => { const P=WXR.cur; return { busy:WXR.busy, gen:WXR.gen, on:WXR.on, us:P ? P.us : null, z:P ? P.z : 0, got:P && P.us && P.frames.size ? [...P.frames.values()].find(x=>x.fine).got : null, n:P ? P.frames.size : 0, vis:WXR.mesh ? WXR.mesh.visible : null, lbl:(document.getElementById('wxLbl')||{}).textContent, layer:state.layers.wxradar, frames:WX.frames.length }; };
window.__go = (lat, lon, alt) => { flyTo(lat, lon, alt); };
window.WXR_OP=()=>WXR.mesh&&WXR.mesh.material.opacity;
