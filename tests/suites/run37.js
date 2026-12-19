const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/ho.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i) : ''); };
  await E(()=>__G.setup());
  // the hand-off
  let s=await E(()=>__G.send('  jane   q doe '));
  ok('a name is tidied and left in the shared folder', s.r.ok && s.r.name==='Jane Q Doe' && s.last && s.last.name==='Jane Q Doe' && s.last.kind==='person-search', s);
  ok('…and nothing else crosses: app, kind, id, time and the name only', J(Object.keys(s.last).sort())==='["app","id","kind","name","t"]', Object.keys(s.last));
  await E(()=>__G.send('John Roe')); ok('a second name waits in line behind the first, not over it', J(await E(()=>__G.items()))==='["Jane Q Doe","John Roe"]', await E(()=>__G.items()));
  await E(()=>__G.send('Jane Q Doe')); ok('…the same name is only in line once (moved to the back)', J(await E(()=>__G.items()))==='["John Roe","Jane Q Doe"]', await E(()=>__G.items()));
  s=await E(()=>__G.send("o'brien-smith mary")); ok('names with an apostrophe or hyphen', s.r.name==="O'Brien-Smith Mary", s.r);
  for (const bad of ['madonna', 'John 5', '<img src=x>', '', 'a'.repeat(90)+' b']){ const r=await E(n=>__G.send(n), bad); ok(`refused: ${J(bad).slice(0, 20)}`, !!r.r.error && /first and a last name/.test(r.r.error), r.r); }
  ok('outside the desktop app it says it needs it', /needs the desktop app/.test((await E(()=>__G.nodesk())).error));
  const nh=await E(()=>__G.nohome()); ok('home folder unknown: says so, and writes nothing to a "~" path', /could not find your home folder/.test(nh[0].error) && nh[1].length===0, nh);
  await E(()=>__G.clear());
  let a=await E(()=>__G.ask('look up jane doe in the people of aegis')); ok('Nova sends a name across', /^I've sent Jane Doe to The People of Aegis\..*Only the name went across\.$/.test(a) && J(await E(()=>__G.items()))==='["Jane Doe"]', a);
  a=await E(()=>__G.ask('send john q public to the people app')); ok('…said another way', /John Q Public/.test(a), a);
  a=await E(()=>__G.ask('people search for mary major')); ok('…and another', /Mary Major/.test(a), a);
  a=await E(()=>__G.ask('how are my cases')); ok('"how are my cases" still answers about cases', /cases/.test(a) && !/I've sent/.test(a), a);
  await E(()=>__G.clear()); const rows=await E(()=>__G.search('Jane Doe'));
  ok('the globe\'s search box does not offer it (it asks the map services first), and sends nothing', !rows.some(r=>/AS A PERSON/.test(r)) && (await E(()=>__G.file()))===null, rows);
  const cd=await E(()=>__G.card('richard roe')); ok('the Local tab card sends a name and says what happened', J(cd.items)==='["Richard Roe"]' && /SENT: RICHARD ROE/.test(cd.msg) && /ONLY THE NAME WAS SENT/.test(cd.msg) && cd.cleared, cd);
  const bc=await E(()=>__G.card('x')); ok('…or why it could not', /first and a last name/i.test(bc.msg), bc);
  const t=await E(()=>__G.tool('Jane Doe')); ok('Claude tool', t.ok && t.name==='Jane Doe', t);
  const ct=await E(()=>__G.cardText()); ok('the card says what crosses and that nothing goes to the cameras or trackers', /NOTHING FROM A CASE IS EVER SENT TO THE CAMERAS OR TRACKERS/.test(ct) && /NOT FROM THE GLOBE'S SEARCH BOX/.test(ct), ct);
  // the review's other findings
  const T=async q=>E(x=>__G.trig(x), q);
  ok('"surveillance flights" go to the trackers, not the least-watched ranking', J(await T('where are the most surveillance flights right now'))==='[false,false,false]' && (await T('where is the least surveillance'))[0]===true);
  ok('beach weather, buoys and what-ifs are not sea-temperature questions', J(await T('how cold is it at the beach today'))==='[false,false,false]' && !(await T('what is the water temperature at the buoy'))[1] && !(await T('what if the gulf gets warmer'))[1] && (await T('is the gulf warm enough for a hurricane'))[1]===true && (await T('how warm is the water off wilmington'))[1]===true);
  const sp=[await E(q=>__G.sstPlace(q), 'is the gulf warm enough for a hurricane'), await E(q=>__G.sstPlace(q), 'how warm is the gulf of mexico right now'), await E(q=>__G.sstPlace(q), 'water temperature in the red sea'), await E(q=>__G.sstPlace(q), 'how warm is the water off wilmington')];
  ok('the sea named anywhere is the place asked about', sp[0].name==='the Gulf of Mexico' && sp[1].name==='Gulf Of Mexico' && sp[2].name==='Red Sea' && sp[3]===null, sp);
  ok('"over 100" is read as 100', (await T('how much of the ocean is over 100 degrees'))[1]===true);
  const sv=await E(()=>__G.svRank()); ok('least-watched colours: ranked once, fewest green, and cheap per frame', J(sv.c)==='["#ff6b6b","#7dffb0","#ffd84a"]' && sv.ms<60, sv);
  // going to a place: 30 miles above it by default (the Globe tab setting); wider views keep their framing
  ok('going to a point is 30 miles up by default, whatever close-up the caller asked for', (await E(()=>__G.zt(35.8, -78.7, 0.004)))===30 && (await E(()=>__G.zt(35.8, -78.7, 0.01)))===30 && (await E(()=>__G.zt(35.8, -78.7, 0.0016)))===30);
  ok('a regional overview (storm cells, the flights-over-home map) keeps its framing', Math.round(await E(()=>__G.zt(35.8, -78.7, 0.018)))===Math.round(0.018*6371/1.609344));
  ok('a wider view keeps its framing (a state, a storm, the USA)', Math.round(await E(()=>__G.zt(39.5, -98.35, 0.75)))===Math.round(0.75*6371/1.609344) && Math.round(await E(()=>__G.zt(25, -80, 0.3)))===Math.round(0.3*6371/1.609344));
  ok('a searched city or address lands 30 miles up', (await E(()=>__G.place([35.7, 35.9, -78.8, -78.5])))===30 && (await E(()=>__G.place([35.7799, 35.7801, -78.6401, -78.6399])))===30);
  ok('…and a searched state keeps its framing', (await E(()=>__G.place([33.8, 36.6, -84.4, -75.4])))>100);
  ok('home (⌂) is 30 miles up', (await E(()=>__G.home()))===30);
  await p.waitForTimeout(9000); const mi=await E(()=>__G.miles()); ok('…and the camera really arrives about 30 miles above it', mi>28 && mi<32, mi);
  // the button and Nova's ways in
  const bt=await E(()=>__G.btn()); ok('a PEOPLE OF AEGIS button in the top bar, clear of SETTINGS', bt.tag==='BUTTON' && /PEOPLE OF AEGIS/.test(bt.txt) && bt.inBar && !bt.overlap && bt.w>60, bt);
  const pp=await E(()=>__G.pop()); ok('…it says how to open the app (Dock or Applications, Install as app), opens no browser page, and closes on a click elsewhere', pp.shown && /Dock, Launchpad or Applications/.test(pp.txt) && /Install as app/.test(pp.txt) && /searches cannot run/.test(pp.txt) && /R4oWR6iLWREm7mmGq6FCR6$/.test(pp.link) && pp.opened===0 && pp.closed, pp);
  const op=await E(q=>__G.openSpy(q), 'open the people of aegis'); ok('"open the People of Aegis": the same steps, no browser page', op.got===null && /runs as its own app on this Mac/.test(op.s) && await E(()=>__G.popShown()), op);
  a=await E(()=>__G.ask('search people of aegis')); await p.waitForTimeout(700); ok('"search people of aegis" with no name asks who, and opens the box', /^Who should I look up\?/.test(a) && J(await E(()=>__G.focused()))==='["poaName","local"]', [a, await E(()=>__G.focused())]);
  await E(()=>__G.clear()); a=await E(()=>__G.ask('search people of aegis for jane doe')); ok('"search people of aegis for Jane Doe" sends the name', /^I've sent Jane Doe/.test(a) && J(await E(()=>__G.items()))==='["Jane Doe"]', a);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
