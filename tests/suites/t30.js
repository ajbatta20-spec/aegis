window.__G = {};
__G.err = () => Object.fromEntries([...AE_ERR.entries()].map(([k, r])=>[k, r.n+' '+r.msg]));
__G.bg = async () => { Promise.reject(new Error('background boom')); Promise.reject(new TypeError('Failed to fetch')); await new Promise(r=>setTimeout(r, 300)); return __G.err(); };
__G.grid = () => state.layers.grid;
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<80 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.linkTest = async () => { window.__pwn=0; const a=document.createElement('a'); a.href='javascript:window.__pwn=1'; a.textContent='x'; a.id='pwnA'; document.body.appendChild(a); a.click();
  const b=document.createElement('a'); b.href='https://example.com/'; b.target='_blank'; b.id='okA'; document.body.appendChild(b);
  const w1=window.open('javascript:window.__pwn=2'), w2=window.open('data:text/html,<script>opener.__pwn=3<\/script>'), w3=window.open('https://example.com/', '_blank', 'noopener');
  await new Promise(r=>setTimeout(r, 300)); a.remove(); b.remove(); return { pwn:window.__pwn, js:w1, data:w2, httpsOpened:w3!==undefined, err:Object.keys(Object.fromEntries(AE_ERR)) }; };
