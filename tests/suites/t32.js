window.__G = {};
__G.setup = () => { AI.s=null; aiS=async()=>null; NOVA_SH.people={ app:'The People of Aegis', updated:Date.now()-60e3, cases:[{ title:'Robert J. Testperson', states:['NC'], updated:Date.now()-60e3, identity:98, findings:9, open:true }, { title:'Old Case', states:['SC'], updated:Date.now()-9e6, identity:0, findings:0, open:true }, { title:'Closed', states:[], updated:0, identity:50, findings:2, open:false }],
  coverage:{ OH:{ reach:56, auto:37, conf:'medium' }, NC:{ reach:66, auto:48, conf:'high' } }, lessons:['Donations matches were right 0 of 4 times you checked.'] }; poaUI(); return 1; };
__G.ask = async (q) => { GUIDO.said=''; await guAsk(q); for (let k=0; k<60 && (GUIDO.state!=='idle' || GUIDO.busy); k++) await new Promise(r=>setTimeout(r, 100)); return GUIDO.said; };
__G.tool = (st) => GU_TOOLS2.find(t=>t.name==='people_of_aegis').execute({ state:st });
__G.none = async () => { NOVA_SH.people=null; return [await __G.ask('how are my cases'), await __G.ask('what can we search in ohio')]; };
__G.stat = () => document.getElementById('poaStat').textContent;
__G.link = () => { const a=[...document.querySelectorAll('a')].find(a=>/OPEN THE PEOPLE OF AEGIS/.test(a.textContent)); return a ? a.getAttribute('href') : null; };
