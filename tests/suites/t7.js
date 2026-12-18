window.__wx = () => ({ busy:WXR.busy, gen:WXR.gen, pend:WXR.pend, pendN:WXR.pendN, on:WXR.on, us:WXR.us, z:WXR.z, got:WXR.usTex ? WXR.usTex.got : null, vis:WXR.mesh ? WXR.mesh.visible : null, lbl:(document.getElementById('wxLbl')||{}).textContent, layer:state.layers.wxradar, frames:WX.frames.length });
window.__go = (lat, lon, alt) => { flyTo(lat, lon, alt); };
window.__img = async () => { const u=WX_US.url(10,277,405); const t0=performance.now(); const im=await Promise.race([wxImg(u), new Promise(r=>setTimeout(()=>r('TIMEOUT'),5000))]); return [u, im && im.width || im, performance.now()-t0]; };
window.__patch = async () => { const t0=performance.now(); const r=await Promise.race([wxPatchTex('', 10, 275, 402, 6, WX_US.url).then(t=>'got '+t.got), new Promise(r=>setTimeout(()=>r('TIMEOUT'),8000))]); return [r, performance.now()-t0]; };
window.WXR_OP=()=>WXR.mesh&&WXR.mesh.material.opacity;
