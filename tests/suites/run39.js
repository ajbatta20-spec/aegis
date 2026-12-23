// Suite 39: Nova's vocabulary (many ways to say a command, every ON/OFF switch including Duke Energy outages, asking when unsure
// and remembering, words you teach her), closing that really closes, the app_control tool, and hands-free listening.
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({ viewport:{ width:1400, height:900 } }); const p=await ctx.newPage(); const errs=[];
  await p.addInitScript(()=>{ window.__forceLive=true; try { localStorage.clear(); } catch(e){} try { window.speechSynthesis.speak=u=>{ setTimeout(()=>{ u.onend && u.onend(); }, 20); }; } catch(e){} });
  await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href), r=>r.abort());
  await ctx.route(/unpkg\.com\/three@0\.160\.0\//, r=>{ const u=r.request().url().replace(/^.*three@0\.160\.0\//,''); r.fulfill({ path:process.env.T_THREE+'/'+u, contentType:'application/javascript' }); });
  p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
  await p.goto('http://127.0.0.1:8765/vocab.html'); await p.waitForFunction(()=>window.__G && window.__aegisStarted, null, { timeout:90000 }); await p.waitForTimeout(3000);
  await p.evaluate(()=>{ const x=document.getElementById('boot'); x && x.classList.add('done'); });
  const E=(f, a)=>p.evaluate(f, a), J=JSON.stringify; let pass=0, fail=0; const ok=(n, c, i)=>{ c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n, i!==undefined ? J(i) : ''); };
  await E(()=>__G.setup());
  const A=q=>E(x=>__G.ask(x), q), S=()=>E(()=>__G.st());
  // Duke Energy outages: a button in the side panel, not a map switch
  await A('turn on duke energy outages');
  let a=await A('turn off the power outages'); let s=await S(); ok('"turn off the power outages" turns off the Duke Energy outages button', s.duke===false && s.dukeBtn===false && /^Done: duke energy outages is off\.$/.test(a), [a, s.duke]);
  a=await A('power outages on'); s=await S(); ok('"power outages on"', s.duke===true && /duke energy outages is on/.test(a), a);
  a=await A('can you switch the duke outages off for me'); s=await S(); ok('"can you switch the duke outages off for me"', s.duke===false, a);
  // many ways to say it
  await A('turn on planes'); await A('turn on the radar'); await A('turn on ships'); await A('enable hurricanes');
  a=await A('get rid of the planes'); ok('"get rid of the planes"', (await S()).air===0, a);
  a=await A("I don't want to see the radar"); ok('"I don\'t want to see the radar"', (await S()).wxradar===0, a);
  a=await A('can you kill the hurricanes for me'); ok('"can you kill the hurricanes for me"', (await S()).tc===0, a);
  a=await A('let me see the radar'); ok('"let me see the radar"', (await S()).wxradar===1, a);
  a=await A('turn off the rader'); ok('a speech slip ("rader") still finds the radar', (await S()).wxradar===0 && /weather radar is off/.test(a), a);
  a=await A('nova, turn the ships off please'); ok('"Nova, turn the ships off please"', (await S()).sea===0, a);
  // not sure: she asks, with buttons, and remembers the answer
  a=await A('turn on alpha'); s=await S(); ok('two close matches: she asks which, with buttons to tap', /^Did you mean test alpha beam or test alpha wave\?/.test(a) && /TEST ALPHA BEAM/.test(s.chips) && /NEITHER/.test(s.chips) && !s.beam && !s.wave, [a, s.chips]);
  a=await A('the second one'); s=await S(); ok('"the second one": that one goes on, and she remembers the word', s.wave && !s.beam && /I'll remember that "alpha" means test alpha wave/.test(a) && s.learned.alpha==='tog:test alpha wave' && !s.chips, [a, s.learned]);
  a=await A('turn off alpha'); s=await S(); ok('next time she knows it without asking', !s.wave && /^Done: test alpha wave is off\.$/.test(a), a);
  // teaching her a word
  a=await A('when I say the zappy thing, I mean Duke Energy outages'); ok('"when I say the zappy thing, I mean Duke Energy outages"', /Got it: "zappy thing" means duke energy outages/.test(a), a);
  await A('turn off duke energy outages'); a=await A('turn on the zappy thing'); ok('…and then "turn on the zappy thing" works', (await S()).duke===true, a);
  a=await A('forget the zappy thing'); ok('"forget the zappy thing"', /Forgotten: "zappy thing"/.test(a) && !(await S()).learned['zappy thing'], a);
  // closing
  await A('go to settings'); ok('settings open', (await S()).left==='admin');
  a=await A('close the settings menu'); s=await S(); ok('"close the settings menu" really closes it, and says so', s.left==='closed' && /^Closed settings\.$/.test(a), [a, s.left]);
  a=await A('close the settings menu'); ok('…and says so when nothing is open', /isn't open right now/.test(a), a);
  await A('open the air tab'); a=await A('close the panel'); ok('"close the panel"', (await S()).left==='closed' && /Closed the side panel/.test(a), a);
  a=await A('close everything'); ok('"close everything" with nothing open', /^Nothing is open right now\.$/.test(a), a);
  await A('go to settings'); const t1=await E(()=>__G.app('close', 'settings')), t2=await E(()=>__G.app('close', 'settings'));
  ok('Claude\'s app_control tool closes for real and reports what closed', t1.ok && J(t1.closed)==='["settings"]' && t2.ok && t2.closed.length===0 && /NOTHING WAS OPEN/.test(t2.note), [t1, t2]);
  const t3=await E(()=>__G.app('open', 'air tab')); ok('…and opens tabs', t3.ok && (await S()).left==='air', t3);
  const t4=await E(()=>__G.layer('power outages', false)); ok('Claude\'s switch tool reaches Duke Energy outages by its nickname', t4.ok && t4.layer==='DUKE ENERGY OUTAGES' && (await S()).duke===false, t4);
  // what is not a command is left alone
  const H=[]; for (const q of ['any power outages?', 'give me the weather', 'clear the route', 'show me the cameras on i-85', 'is the radar on', 'stop the tour', 'how warm is the water off wilmington', 'show me power outages']) H.push([q, await E(x=>__G.handled(x), q)]);
  ok('questions and other requests are left to their own handlers', H.every(h=>!h[1]), H);
  ok('"turn on the flux capacitor" still says it is not found, and how to teach her', /couldn't find a switch called "flux capacitor"/.test(await A('turn on the flux capacitor')));
  // hands-free listening
  const wk=await E(()=>__G.wake(['hey noba what is up', 'Nuva, show the radar', 'hey novak', 'okay now let us go', 'hey now', 'Nobra open settings', 'I bought a casanova record', 'the novel was good', 'hey nova']));
  ok('more ways the speech model writes "Nova" wake her; "okay now" and lookalikes do not', J(wk)===J([true, true, true, false, false, false, false, false, true]), wk);
  const learned=await E(()=>__G.teach('Bettaboo open settings')); const wk2=await E(()=>__G.wake(['Bettaboo what time is it']));
  ok('THAT WAS HER NAME teaches the way it wrote her name', learned==='bettaboo' && wk2[0]===true, [learned, wk2]);
  const qd=await E(()=>__G.queue());
  ok('while busy, slices queue up (last 3) instead of overwriting, and are all listened to next', J(qd.pend)==='["b","c","d"]' && J(qd.seen[0])==='["b","c","d","e"]', qd);
  ok('no uncaught errors', errs.length===0, errs);
  console.log(`RESULT ${pass} PASS, ${fail} FAIL`); await b.close(); })();
