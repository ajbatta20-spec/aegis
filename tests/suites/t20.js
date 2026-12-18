window.__G = {};
__G.ua = async () => { UAA.key='tok_1234567890abcdef'; UAA.prev=null; UAA.seen=null; GUIDO.on=true; await uaPoll(true); const a=UAA.st; UAA.t=0; window.__uaStage=2; GUIDO.state='idle'; GUIDO.said=''; await uaPoll(true);
  await new Promise(r=>setTimeout(r, 400)); const r=guUA(); return { first:a, second:UAA.st, said:GUIDO.said, report:guUASay(r), regions:r.regions.map(x=>x.region+' '+x.level+' '+x.threats.join('/')+' | '+x.reports.join(' | ')) }; };
__G.mk = () => { const M=[]; flyTo(49, 31, 0.25); return 'ok'; };
__G.marks = () => { const M=[]; drawUAA(M); return M.map(m=>m.title+' || '+m.sub); };
