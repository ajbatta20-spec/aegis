window.__G = {};
__G.run = async () => { const T={}, calls=[]; let rejectFlags=true;
  lxRun = async (cmd, args)=>{ calls.push(args.join(' ')); if (rejectFlags && args.includes('-bs')){ rejectFlags=false; return { code:1, out:'', err:'error: unknown argument: -bs' }; }
    const fs=[]; for (let i=0;i<args.length;i++) if (args[i]==='-f') fs.push(args[i+1]); return { code:0, out:fs.map(f=>T[f]||'').join(' '), err:'' }; };
  GWAKE.w='/w'; GWAKE.model='/m'; const asked=[]; const oa=guAsk; guAsk=q=>{ asked.push(q); };
  const feed=async (list)=>{ for (const [f, txt] of list){ T[f]=txt; await gwSeg(f); } };
  await feed([['a0', ''], ['a1', 'Guido, what\'s the weather like?'], ['a2', '']]);
  await feed([['b0', 'Guido.'], ['b1', 'How\'s traffic'], ['b2', 'near home?'], ['b3', '']]);
  await feed([['c0', 'Gido, find sharks'], ['c1', '']]);
  await feed([['d0', 'the video was great'], ['d1', '']]);
  await feed([['e0', 'Guido'], ['e1', ''], ['e2', ''], ['e3', '']]);
  guAsk=oa; return { asked, fast:GWAKE.fast, said:GUIDO.said, firstCalls:calls.slice(0, 3) }; };
__G.speed = () => [GUIDO.speed, document.getElementById('guSpeed').value, localStorage.getItem('aegis.guSpeed')];
