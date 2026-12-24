// Suite 41: Nova upgrades: undo and follow-ups, several at once, "only show", saved views, searching the whole app, asking Claude
// which control was meant, the list of what she missed, and listening for a reply after she asks a question.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/up.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i) : ''); };
  await E(()=>__G.setup());
  const A=q=>E(x=>__G.ask(x), q), S=()=>E(()=>__G.st());
  // follow-ups and undo
  await A('turn on the radar'); let a=await A('turn it off'); ok('"turn it off" means what she just switched', (await S()).wxradar===0 && /weather radar is off/.test(a), a);
  a=await A('turn it back on'); ok('"turn it back on"', (await S()).wxradar===1, a);
  a=await A('undo'); ok('"undo" puts it back', (await S()).wxradar===0 && /^Undone: weather radar off\.$/.test(a), a);
  await A('turn on the planes'); a=await A('do the same for ships'); ok('"do the same for ships"', (await S()).sea===1, a);
  await A('turn off the ships'); a=await A('planes too'); ok('"planes too" (after turning ships off)', (await S()).air===0, a);
  a=await A('turn on alpha'); a=await A('the first one'); let s=await S(); ok('a "did you mean" answer', s.beam && !s.wave, a);
  a=await A('the other one'); s=await S(); ok('"the other one" swaps to the other choice and learns it', !s.beam && s.wave && s.learned.alpha==='tog:test alpha wave', [a, s.learned]);
  // several at once
  await A('turn on the radar'); await A('turn on the planes');
  a=await A('turn off the planes and ships and turn on the hurricanes'); s=await S();
  ok('several at once: "turn off the planes and ships and turn on the hurricanes"', s.air===0 && s.sea===0 && s.tc===1 && /aircraft and vessels are off, cyclones is on/.test(a), a);
  a=await A('undo'); s=await S(); ok('…and one "undo" undoes all three', s.air===1 && s.tc===0, a);
  // only show
  await A('turn on the planes'); await A('turn on the hurricanes'); await A('turn on the radar');
  a=await A('only show the radar'); s=await S(); ok('"only show the radar" turns the other map layers off, the radar on', s.wxradar===1 && s.air===0 && s.tc===0 && /^Only weather radar now: I turned off/.test(a), a);
  a=await A('undo'); s=await S(); ok('…and "undo" brings them back', s.air===1 && s.tc===1, a);
  // saved views
  await A('turn off the radar'); a=await A('save this as my morning view'); ok('"save this as my morning view"', /Saved as your morning view/.test(a) && (await S()).views.includes('morning'), a);
  await A('turn on the radar'); await A('turn off the planes'); a=await A('morning view'); s=await S();
  ok('"morning view" puts every switch back', s.wxradar===0 && s.air===1 && /Your morning view: \d+ switch/.test(a), a);
  ok('"what views do I have"', /one view: morning/.test(await A('what views do i have')));
  a=await A('delete my morning view'); ok('"delete my morning view"', !(await S()).views.length, a);
  // the whole app
  a=await A('where is the tide stations setting'); s=await S(); ok('"where is the tide stations setting" opens where it is', /^Noaa tide stations is in the .+ tab, and it's (on|off)\./.test(a) && s.left!=='closed', [a, s.left]);
  a=await A('where are the road camera settings'); s=await S(); ok('"where are the road camera settings" opens where they are', /^(?:Here's .*camera.*|Road cameras is) in the .+ tab/i.test(a) && s.left!=='closed', [a, s.left]);
  // the highlight lasts 1.6 s by design: record every section that lights up while Nova answers, instead of sampling once
  await E(()=>{ window.__hiSeen=[]; if (!window.__hiObs){ window.__hiObs=new MutationObserver(ms=>{ for (const m of ms){ const el=m.target; if (el.classList && el.classList.contains('secHi')){ const t=el.querySelector('.sec-t'); window.__hiSeen.push(t ? t.textContent : ''); } } }); window.__hiObs.observe(document.body, { attributes:true, subtree:true, attributeFilter:['class'] }); } });
  a=await A('where is the time warp section'); s=await S(); await new Promise(r=>setTimeout(r, 600));   /* the highlight is put on a moment after the panel opens: give it time on a busy machine */ const seen=await E(()=>window.__hiSeen.join(' | ')); ok('"where is the time warp section" opens a section by its title and highlights it', /^Here's time warp in the .+ tab\.$/.test(a) && s.left!=='closed' && /TIME WARP/.test(seen), [a, seen]);
  a=await A('how do i turn off duke outages'); ok('"how do I turn off Duke outages": where it is, whether it is on, and what to say', /^Duke energy outages is in the local tab, and it's (on|off)\. Just say "turn (on|off) duke energy outages"/.test(a) && (await S()).left==='local', a);
  a=await A('what does the sea temperature switch do'); ok('"what does the sea temperature switch do" reads its description', /^Sea temperature: Colours the sea by its surface temperature/.test(a) && /It's (on|off) right now\./.test(a), a);
  ok('…but "where is the ISS" and "show me the cameras on I-85" are left to the search and the cameras', !(await E(()=>__G.handled('where is the iss'))) && !(await E(()=>__G.handled('show me the cameras on i-85'))) && !(await E(()=>__G.handled('take me to the beach'))));
  a=await A('turn on the duke energy outages section'); ok('a switch name that fails falls back to the matching section', /duke energy outages (is on|was already on)|There's no switch called .+, but here's .*duke/i.test(a), a);
  // asking Claude
  await E(()=>__G.claude('{"n": 0}')); const nMatch=await E(()=>__G.idx('duke energy outages'));
  await E(n=>__G.claude(`{"n": ${n}, "on": false}`), nMatch); await A('turn on duke energy outages');
  const guess=await A('turn off the zappers'); s=await S(); ok('with Claude: its guess at an unknown name is asked about; nothing is switched or learned without a yes', s.duke===true && /^Did you mean duke energy outages\?/.test(guess) && !s.learned.zappers, [guess, s.learned]);
  a=await A('yes'); s=await S(); ok('… a yes does it, and it is learned', s.duke===false && /duke energy outages is off/.test(a) && s.learned.zappers==='btn:dukeOn' && /"turn off the zappers"/.test(await E(()=>__G.prompt())), [a, s.learned]);
  ok('…only the request and the control names go to Claude', !/lat|lon|home|35\.\d/.test(await E(()=>__G.prompt()).then(x=>x.replace(/duke energy outages|weather radar|[a-z ]+/g, ''))));
  await E(()=>__G.claude('{"n": 0}')); a=await A('turn on the flux capacitor'); ok('Claude finds nothing: the honest answer, noted as missed', /couldn't find a switch called "flux capacitor"/.test(a) && (await S()).miss.includes('flux capacitor'), a);
  await E(()=>__G.noClaude());
  // what she missed
  const mu=await E(()=>__G.missUI()); ok('WHAT I MISSED lists it, with a way to teach', mu.rows>=1 && /flux capacitor/.test(mu.text) && /WHAT I MISSED \(\d+\)/.test(mu.sum), mu);
  const lr=await E(()=>__G.teachRow('btn:dukeOn')); ok('picking the right switch teaches her, and the row goes', lr['flux capacitor']==='btn:dukeOn' && !(await S()).miss.includes('flux capacitor'), lr);
  await A('turn off duke energy outages'); a=await A('turn on the flux capacitor'); ok('…and next time it works', (await S()).duke===true, a);
  // listening for the reply
  const fo=await E(()=>__G.follow());
  ok('after she asks a question the mic stays open without her name, and the reply is acted on', fo.listening && J(fo.asked)===J(['the second one']), fo);
  ok('a plain statement does not open the mic', fo.afterStatement==='idle', fo.afterStatement);
  ok('quiet after a question ends it silently (no "I did not catch that")', fo.quietState==='idle' && fo.quietSaid==='', fo);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
