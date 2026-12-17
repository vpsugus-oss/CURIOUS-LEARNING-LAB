/* DINOSAUR KINGDOM EXPLORER — app flow. Concept and design by Suganti Veerapandian. */
{
const $=s=>document.querySelector(s), A=SE.audio, S=SE.three, M=SE.MISSIONS;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const ICON={spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  play:'<path d="M7 4l13 8-13 8z"/>',pause:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'};

/* ---------------- progress (local, this browser only) ---------------- */
const KEY='dinoExplorer.v1';
const blank=()=>({steps:{},missions:{},topics:{},levels:{},passport:{},badges:[],parts:[],time:0,narr:0,replays:0,nick:'',settings:{quality:'balanced',slow:false,volume:0.9,music:0.5,reduced:null,musicOn:true},log:[]});
let PR=blank(); try{ const s=JSON.parse(localStorage.getItem(KEY)||'null'); if(s) PR=Object.assign(blank(),s); }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(PR)); }catch(e){} };
function record(topic,ok){ if(!topic) return; const t=PR.topics[topic]||(PR.topics[topic]={c:0,w:0}); ok?t.c++:t.w++; save(); }
function award(b){ if(!PR.badges.includes(b)){ PR.badges.push(b); save(); return true; } return false; }
setInterval(()=>{ if(!document.hidden){ PR.time+=10; save(); } },10000);

/* ---------------- drawn icons (no image files needed) ---------------- */
const iconCache={};
function icon(k,size=96){ const key=k+size; if(iconCache[key]) return iconCache[key]; const c=document.createElement('canvas'); c.width=c.height=size; const x=c.getContext('2d'), s=size/100;
  const g=x.createRadialGradient(40*s,35*s,5*s,50*s,50*s,52*s); g.addColorStop(0,k==='badge'?'#fff3c4':'#a8e06a'); g.addColorStop(1,k==='badge'?'#b86b00':'#1f5a32'); x.fillStyle=g; x.beginPath(); x.arc(50*s,50*s,48*s,0,7); x.fill(); x.save(); x.beginPath(); x.arc(50*s,50*s,48*s,0,7); x.clip(); x.scale(s,s);
  const E=(cx,cy,rx,ry,col,rot=0)=>{ x.fillStyle=col; x.beginPath(); x.ellipse(cx,cy,rx,ry,rot,0,7); x.fill(); };
  const P=(pts,col)=>{ x.fillStyle=col; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); };
  const L=(pts,col,w)=>{ x.strokeStyle=col; x.lineWidth=w; x.lineCap='round'; x.lineJoin='round'; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); };
  const eye=(cx,cy,r=2.4)=>{ E(cx,cy,r,r,'#fff'); E(cx+0.5,cy,r*0.55,r*0.55,'#111'); };
  switch(k){
   case 'trex': L([[14,70],[34,56],[54,54]],'#6a5a32',9); E(52,54,18,12,'#7a6a3a'); L([[60,46],[66,36]],'#7a6a3a',10); E(74,32,13,8,'#7a6a3a',-0.1); P([[64,36],[88,34],[86,40],[66,41]],'#6a5a32'); L([[46,64],[44,80],[50,86]],'#6a5a32',6); L([[60,62],[64,74]],'#6a5a32',3); for(let i=0;i<5;i++) P([[68+i*4,38],[70+i*4,42],[72+i*4,38]],'#fff'); eye(76,28); break;
   case 'triceratops': L([[10,62],[24,56]],'#6a6a3a',7); E(44,56,24,14,'#7a7a42'); P([[60,30],[76,24],[80,50],[64,58]],'#d08040'); E(72,52,12,9,'#7a7a42'); L([[76,46],[92,34]],'#efe6cc',3.5); L([[74,44],[88,28]],'#efe6cc',3.5); L([[84,54],[90,48]],'#efe6cc',3); [30,40,52,60].forEach(xx=>L([[xx,64],[xx,80]],'#6a6a3a',6)); eye(74,46); break;
   case 'brachiosaurus': L([[8,74],[30,64]],'#7a8070',7); E(44,64,20,11,'#8a9080'); L([[58,56],[68,34],[74,16]],'#8a9080',9); E(78,15,7,4,'#8a9080'); [34,40,52,58].forEach((xx,i)=>L([[xx,70],[xx,90]],'#7a8070',i>1?7:6)); eye(80,13,1.8); break;
   case 'stegosaurus': L([[10,68],[26,62]],'#5a7040',6); E(46,62,22,12,'#6a8048'); for(let i=0;i<6;i++) P([[30+i*7,54-Math.sin(i/5*Math.PI)*4],[33+i*7,40-Math.sin(i/5*Math.PI)*8],[36+i*7,54-Math.sin(i/5*Math.PI)*4]],'#c8553a'); L([[66,64],[80,70]],'#6a8048',5); E(82,71,6,4,'#6a8048'); [[12,64,6,56],[14,66,10,60]].forEach(([a,b,c2,d])=>L([[a,b],[c2,d]],'#efe6cc',2.5)); [36,44,54,60].forEach(xx=>L([[xx,70],[xx,84]],'#5a7040',5)); eye(84,70,1.6); break;
   case 'velociraptor': L([[8,52],[40,54]],'#8a5a32',5); E(50,54,14,8,'#9a6a3a'); L([[60,48],[66,38]],'#9a6a3a',5); E(74,36,11,5,'#9a6a3a'); P([[44,52],[30,62],[48,60]],'#6a3a1a'); L([[50,60],[46,74],[52,82]],'#7a5a3a',3.5); L([[54,60],[56,74],[62,82]],'#7a5a3a',3.5); eye(76,34,1.8); break;
   case 'allosaurus': L([[14,68],[34,56],[54,54]],'#7a4a2a',8); E(52,54,17,11,'#8a5a32'); L([[60,46],[66,38]],'#8a5a32',9); E(74,34,12,7,'#8a5a32',-0.1); P([[66,38],[88,36],[86,41],[68,42]],'#7a4a2a'); L([[58,60],[66,70],[70,74]],'#7a4a2a',3); L([[46,64],[44,80],[50,86]],'#7a4a2a',6); eye(76,30); break;
   case 'spinosaurus': P([[28,52],[36,22],[52,16],[66,26],[72,50]],'#c07a4a'); L([[8,64],[30,58],[50,56]],'#6a6450',8); E(52,56,18,10,'#7a7460'); L([[66,50],[74,44]],'#7a7460',7); P([[72,42],[96,46],[94,50],[72,50]],'#6a6450'); L([[48,64],[46,78],[52,82]],'#6a6450',5); eye(76,42,1.8); break;
   case 'ankylosaurus': E(14,64,7,6,'#5a4a32'); L([[20,64],[34,62]],'#6a5a3a',5); E(50,60,22,12,'#6a5a3a'); for(let i=0;i<9;i++) P([[32+i*4,52-Math.sin(i/8*Math.PI)*5],[34+i*4,46-Math.sin(i/8*Math.PI)*7],[36+i*4,52-Math.sin(i/8*Math.PI)*5]],'#3a2e20'); E(76,62,9,6,'#6a5a3a'); [38,46,56,62].forEach(xx=>L([[xx,70],[xx,80]],'#5a4a32',6)); eye(80,60,1.6); break;
   case 'diplodocus': L([[4,76],[30,66]],'#8a7458',5); E(44,64,18,10,'#9a8468'); L([[58,58],[78,46],[94,40]],'#9a8468',7); E(95,40,5,3,'#9a8468'); [34,40,50,56].forEach(xx=>L([[xx,70],[xx,88]],'#8a7458',6)); break;
   case 'parasaurolophus': case 'maiasaura': case 'iguanodon': L([[10,70],[30,62]],'#5a6a3a',6); E(46,62,20,11,'#6a7a48'); L([[60,56],[70,44]],'#6a7a48',7); E(76,42,10,6,'#6a7a48'); P([[82,42],[92,44],[90,48],[82,47]],'#4a4030'); if(k==='parasaurolophus') L([[72,38],[56,22],[48,20]],'#c06a3a',5); if(k==='iguanodon') L([[60,68],[64,64]],'#efe6cc',3); [36,42,52,58].forEach(xx=>L([[xx,70],[xx,84]],'#5a6a3a',5)); eye(76,40,1.6); break;
   case 'pachycephalosaurus': L([[12,66],[34,58]],'#7a5a3a',5); E(48,58,15,10,'#8a6a42'); L([[58,50],[64,42]],'#8a6a42',6); E(70,38,10,8,'#8a6a42'); E(70,32,10,7,'#d8b880'); L([[46,66],[44,80],[50,84]],'#7a5a3a',4); L([[54,66],[56,80],[62,84]],'#7a5a3a',4); eye(74,40,1.6); break;
   case 'coelophysis': L([[8,52],[40,54]],'#8a7a4a',4); E(50,54,13,6,'#9a8a5a'); L([[60,50],[68,40]],'#9a8a5a',4); E(76,38,11,4,'#9a8a5a'); L([[50,58],[46,74],[52,80]],'#7a6a40',3); L([[54,58],[56,74],[62,80]],'#7a6a40',3); eye(78,37,1.5); break;
   case 'archaeopteryx': P([[46,50],[10,30],[20,46],[12,52],[40,60]],'#2a2a30'); P([[54,50],[90,30],[80,46],[88,52],[60,60]],'#2a2a30'); E(50,54,10,8,'#3a3a40'); L([[48,60],[40,82]],'#3a3a40',3); E(60,44,6,5,'#3a3a40'); P([[64,44],[72,46],[64,47]],'#3a3a40'); eye(61,43,1.4); break;
   case 'fossil': case 'bone': x.fillStyle='#e8dcc0'; x.save(); x.translate(50,50); x.rotate(-0.6); x.fillRect(-26,-6,52,12); [-26,26].forEach(xx=>{ E(xx,-7,8,8,'#e8dcc0'); E(xx,7,8,8,'#e8dcc0'); }); x.restore(); break;
   case 'egg': E(40,62,13,17,'#e8dcc0'); E(62,60,12,16,'#d8c8a8'); E(52,40,12,16,'#efe4cc'); L([[58,40],[50,44],[54,48]],'#6a5a3a',1.5); break;
   case 'time': E(50,50,30,30,'#c8963a'); E(50,50,24,24,'#fff6e0'); L([[50,50],[50,32]],'#222',3); L([[50,50],[62,56]],'#222',3); for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; L([[50+Math.sin(a)*20,50-Math.cos(a)*20],[50+Math.sin(a)*23,50-Math.cos(a)*23]],'#222',2); } break;
   case 'dig': x.fillStyle='#c8a26e'; x.fillRect(0,56,100,44); E(40,66,18,6,'#e8dcc0'); E(64,70,10,4,'#e8dcc0'); L([[66,20],[52,52]],'#c8302a',5); P([[48,50],[58,54],[54,62],[44,58]],'#3a2a1a'); break;
   case 'asteroid': x.fillStyle='#1a1430'; x.fillRect(0,0,100,100); const gg=x.createLinearGradient(80,20,40,60); gg.addColorStop(0,'rgba(255,200,90,0)'); gg.addColorStop(1,'rgba(255,140,40,.9)'); L([[90,10],[44,56]],gg,10); E(40,60,12,11,'#5a4a3e'); break;
   case 'bird': E(50,56,20,15,'#9a4a22'); E(66,38,9,9,'#9a4a22'); P([[74,38],[84,40],[74,42]],'#e2b030'); E(66,29,4,4,'#d8202a'); P([[30,50],[16,36],[22,56]],'#2a2018'); L([[46,70],[44,84]],'#e2b030',3); L([[54,70],[56,84]],'#e2b030',3); eye(68,36,1.8); break;
   case 'badge': x.restore(); x.save(); x.scale(s,s); x.fillStyle='#3a2200'; x.beginPath(); for(let i=0;i<10;i++){ const r=i%2?11:24, a=-Math.PI/2+i*Math.PI/5; x.lineTo(50+Math.cos(a)*r,50+Math.sin(a)*r);} x.fill(); break;
   case 'fern': default: x.strokeStyle='#2f7a2a'; for(let i=0;i<5;i++){ const a=-Math.PI/2+(i-2)*0.45; L([[50,92],[50+Math.cos(a)*40,92+Math.sin(a)*60]],'#3a8a32',3); } }
  x.restore(); return iconCache[key]=c.toDataURL(); }
const timg=(k,s)=>`<img alt="" src="${icon(k,s)}">`;
/* ---------------- narration UI ---------------- */
const guideEl=$('#cosmo'), capEl=$('#caption'), whoEl=$('#who');
A.onSpeak=l=>{ capEl.textContent=l.t; whoEl.textContent=l.v==='c'?'PIP':'NARRATOR'; whoEl.className=l.v==='c'?'':'n'; guideEl.classList.add('talk'); setPlayIcon(true); PR.narr++; };
A.onEnd=()=>{ guideEl.classList.remove('talk'); setPlayIcon(false); };
function setPlayIcon(speaking){ $('#playIco').innerHTML=speaking&&!A.isPaused()?ICON.pause:ICON.play; }
const say=(lines,done)=>A.say(lines,{onDone:done});
const C=t=>({v:'c',t}), N=t=>({v:'n',t});
$('#bPlay').onclick=()=>{ A.init(); if(A.isSpeaking()){ const p=A.pause(); setPlayIcon(!p); } else A.replay(); };
$('#bReplay').onclick=()=>{ A.init(); A.replay(); PR.replays++; };
$('#bSlow').onclick=()=>{ A.settings.slow=!A.settings.slow; PR.settings.slow=A.settings.slow; save(); $('#bSlow').classList.toggle('on',A.settings.slow); say([C(A.settings.slow?'Okay! I will talk slowly.':'Okay! Normal speed.')]); };
guideEl.onclick=()=>{ A.init(); A.replay(); };
const PRAISE=['Wonderful!','Dino-mite!','Great thinking, dinosaur explorer!','You got it!','Roar-some!','Brilliant!','Super fossil detective!'];
const praise=()=>PRAISE[Math.floor(Math.random()*PRAISE.length)];

/* ---------------- screens ---------------- */
const screens=['#home','#map','#brief','#games','#myspace','#complete'];
function showScreen(id){ screens.forEach(s=>$(s).classList.toggle('hidden',s!==id)); const inStep=!id; $('#stepbar').classList.toggle('hidden',!inStep); if(id){ hideStepUI(); } }
function hideStepUI(){ $('#tools').classList.add('hidden'); $('#panel').classList.add('hidden'); $('#bPanel').classList.add('hidden'); closeAct(); $('#bNext').classList.add('hidden'); $('#bBack').classList.add('hidden'); }
function fadeTo(fn){ const f=$('#fade'); f.classList.add('on'); setTimeout(()=>{ fn(); setTimeout(()=>f.classList.remove('on'),80); }, S.reduced?50:450); }
function scene(name,opt){ resetHooks(); return S.show(name,opt||{}); }

/* default tap behaviour in the 3D scenes */
const DINO_SAY={brachio:'Brachiosaurus! A giant plant-eater with a very long neck.',stego:'Stegosaurus, with plates on its back and spikes on its tail.',ptero:'A pterosaur: a flying reptile. It is not a dinosaur!'};
const PLACE_SAY={forest:'Forests of tall conifer trees and ferns. Plenty of leaves for long-necked dinosaurs.',river:'Rivers, lakes and swamps: water to drink, and soft plants to eat.',plain:'Wide open plains, where herds could walk and see danger coming.',desert:'Dry, sandy deserts. Some small dinosaurs lived here, and many dinosaur fossils are found in old desert rocks.',nest:'A nest of eggs! Maiasaura parents looked after their babies.',herd:'A herd of duck-billed dinosaurs walking together.'};
function defaultPick(kind,k){ A.init();
  if(kind==='dino'){ say([C(DINO_SAY[k]||k)]); }
  else if(kind==='place'){ S.cmd('focus',k); say([C(PLACE_SAY[k]||k)]); }
  else if(kind==='fossil'){ say([N(SE.FOSSILS[k].say)]); } }
function resetHooks(){ S.onPick=defaultPick; S.onDig=()=>{}; S.onSample=()=>{}; }
resetHooks();
/* ---------------- HOME ---------------- */
const HOME_OPTS=[['Meet the Dinosaurs','trex',()=>openMission(0)],['Travel Through Time','time',()=>openMission(1)],['Famous Dinosaurs','triceratops',()=>openMission(3)],['Dino Encyclopedia','spinosaurus',()=>gameStep(3,'more')],['Dino Games','dig',()=>goGames()],['My Dino Achievements','badge',()=>goMySpace()]];
function goHome(speak=true){ state.m=-1; A.setMood('wonder'); fadeTo(()=>{ scene('home'); showScreen('#home');
  $('#homeOpts').innerHTML=HOME_OPTS.map((o,i)=>`<button class="opt" data-i="${i}">${timg(o[1],84)}${o[0]}</button>`).join('');
  $('#homeOpts').querySelectorAll('button').forEach(b=>b.onclick=()=>{ A.sfx('tap'); HOME_OPTS[b.dataset.i][2](); }); });
  if(speak) say([C('Hello, explorer! I am Pip, a little dinosaur who loves fossils. Today we are travelling back in time to the age of dinosaurs. Let’s explore!'),C('Tap the big orange button to start your dinosaur journey.')]); }
/* ---------------- MISSION MAP ---------------- */
function nextMission(){ const i=M.findIndex(m=>!PR.missions[m.id]); return i<0?M.length-1:i; }
function goMap(speak=true){ A.setMood('wonder'); fadeTo(()=>{ if(!S.current()||S.current().name!=='home') scene('home'); showScreen('#map'); const nx=nextMission();
  $('#mpath').innerHTML=M.map((m,i)=>`${i?'<b></b>':''}<i class="${PR.missions[m.id]?'d':''}">${i+1}</i>`).join('');
  $('#mlist').innerHTML=M.map((m,i)=>{ const total=m.steps.length||5, done=m.steps.filter(s=>PR.steps[m.id+'.'+s.id]).length; return `<button class="mcard ${i===nx?'next':''}" data-i="${i}"><span class="n" style="background:${m.color}">${i+1}</span><span><h3>Mission ${i+1}: ${esc(m.title)}</h3><small>${m.challenge?'Final challenge · 5 levels':done+' of '+total+' stops explored'} · unlocks ${esc(m.part)}</small></span>${PR.missions[m.id]?'<span class="st">Done</span>':i===nx?'<span class="st nx">Next</span>':''}</button>`; }).join('');
  $('#mlist').querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{ A.sfx('tap'); openMission(+b.dataset.i); }); });
  if(speak) say([C('Here is your mission map. Follow the glowing mission. Tap it to start!')]); }

/* ---------------- BRIEFING: Expectation → Journey → Outcome ---------------- */
const state={m:-1,s:0,quizOpen:false};
const BRIEF_SCENE=[['valley',{}],['timeline',{}],['teeth',{}],['dino',{dino:'trex'}],['habitat',{}],['fossils',{}]];
function openMission(i){ state.m=i; const m=M[i]; A.setMood(i===5?'deep':i===3?'tension':'wonder');
  fadeTo(()=>{ if(m.challenge) scene('trophy',{parts:PR.parts}); else scene(BRIEF_SCENE[i][0],BRIEF_SCENE[i][1]); showScreen('#brief');
    $('#bKick').textContent='MISSION '+(i+1); $('#bTitle').textContent=m.title;
    $('#bExp').innerHTML=m.expect.map(e=>`<li>${esc(e)}</li>`).join('');
    $('#bJour').innerHTML=(m.challenge?SE.LEVELS.map(l=>({title:'Level: '+l.name,id:l.name})):m.steps).map(s=>`<li class="${PR.steps[m.id+'.'+s.id]?'d':''}">${esc(s.title)}</li>`).join('');
    $('#bOut').innerHTML=m.outcome.map(e=>`<li>${esc(e)}</li>`).join(''); });
  const n=m.challenge?5:m.steps.length;
  say([N(m.intro),C('Here is your plan. First: what you will learn. '+m.expect.join('. ')+'.'),C('Your journey has '+n+(m.challenge?' levels.':' stops.')),C('And by the end, you will be able to say: '+m.outcome.join('. ')+'.'),C('Ready? Tap Begin Mission!')]); }
$('#bBegin').onclick=()=>{ A.sfx('whoosh'); const m=M[state.m]; if(m.challenge) return startChallenge(); state.s=0; runStep(); };

/* ---------------- cinematic title cards ---------------- */
let cineTok=0;
function cinematicStop(){ cineTok++; $('#card').classList.remove('on'); $('#lbx').classList.remove('on'); }
function cinematic(cards,done){ const card=$('#card'), lb=$('#lbx'); lb.classList.add('on'); let i=0; const tok=++cineTok;
  const nextC=()=>{ if(tok!==cineTok) return; if(i>=cards.length){ card.classList.remove('on'); setTimeout(()=>lb.classList.remove('on'),900); done&&done(); return; } const c=cards[i++];
    card.innerHTML=(c.k?`<p>${esc(c.k)}</p>`:'')+(c.h?`<h1>${esc(c.h)}</h1>`:'')+(c.t?`<h2>${esc(c.t)}</h2>`:'')+(c.s?`<small>${esc(c.s)}</small>`:'');
    card.classList.add('on'); setTimeout(()=>{ if(tok!==cineTok) return; card.classList.remove('on'); setTimeout(nextC,S.reduced?100:1100); }, S.reduced?900:(c.d||2600)); };
  A.sfx('boom'); nextC(); }

/* ---------------- STEP RUNNER ---------------- */
function curStep(){ return M[state.m].steps[state.s]; }
function stepUI(){ const m=M[state.m], st=curStep(); $('#stepbar').classList.remove('hidden'); $('#stepTitle').textContent=st.title; $('#stepNum').textContent='Stop '+(state.s+1)+' of '+m.steps.length;
  $('#dots').innerHTML=m.steps.map((s,i)=>`<i class="${i===state.s?'c':PR.steps[m.id+'.'+s.id]?'d':''}"></i>`).join('');
  $('#bNext').classList.remove('hidden','glow'); $('#bBack').classList.remove('hidden'); }
function markStep(){ const m=M[state.m], st=curStep(); PR.steps[m.id+'.'+st.id]=true; save(); }
function glowNext(){ $('#bNext').classList.add('glow'); }
function sceneOpts(st){ return {focus:st.focus,period:st.period,dino:st.dino,a:st.a,b:st.b,mode:st.activity==='sort'?'sort':undefined}; }
function runStep(){ const st=curStep(); closeAct(); setTools([]); setPanel(null); screens.forEach(s=>$(s).classList.add('hidden'));
  fadeTo(()=>{ scene(st.scene,sceneOpts(st)); stepUI(); buildStep(st); }); }
$('#bNext').onclick=()=>{ A.sfx('tap'); if(state.m<0) return; const m=M[state.m]; if(m.challenge) return; markStep(); if(state.s<m.steps.length-1){ state.s++; runStep(); } else finishMission(); };
$('#bBack').onclick=()=>{ A.sfx('tap'); if(state.m<0) return; if(state.s>0){ state.s--; runStep(); } else openMission(state.m); };

function stepLines(st){ const L=[]; if(st.say) L.push(N(st.say)); if(st.compare) L.push(C('Here is a way to think about it: '+st.compare)); if(st.hint) L.push(C(st.hint)); return L; }
function qTool(st){ return tool('Quick check!',()=>quiz(st.q,{title:'Quick check',onDone:glowNext}),'big'); }
function afterNarr(st){ if(st.q&&st.q.length){ quiz(st.q,{title:'Quick check',onDone:glowNext}); } else glowNext(); }

function buildStep(st){
  if(st.periodStep) return periodStep(st);
  if(st.dinoStep) return dinoStep(st.dino);
  const T=[]; const sc=st.scene;
  if(sc==='valley'&&!st.activity){ T.push(tool('Brachiosaurus',()=>{ S.cmd('focus','brachio'); say([C(DINO_SAY.brachio)]); }),tool('Stegosaurus',()=>{ S.cmd('focus','herd'); say([C(DINO_SAY.stego)]); }),tool('Look up',()=>{ S.cmd('focus','sky'); say([C(DINO_SAY.ptero)]); }),tool('Look around',()=>S.cmd('overview'))); }
  if(sc==='habitat'&&!st.activity){ T.push(...['forest','river','plain','desert','nest','herd'].map(k=>tool({forest:'Forest',river:'River',plain:'Plain',desert:'Desert',nest:'Nest',herd:'Herd'}[k],()=>{ S.cmd('focus',k); say([C(PLACE_SAY[k])]); }))); }
  if(sc==='sizes'&&!st.activity) S.cmd('set',st.a||'brachiosaurus',st.b||'velociraptor');
  if(st.activity) return activity(st,T);
  if(st.q) T.push(qTool(st));
  setTools(T); say(stepLines(st),()=>afterNarr(st));
}
/* ---------------- tools / panel helpers ---------------- */
function tool(label,fn,cls=''){ return {label,fn,cls}; }
function slider(label,v,fn){ return {slider:true,label,v,fn}; }
function setTools(list){ const el=$('#tools'); if(!list.length){ el.classList.add('hidden'); el.innerHTML=''; return; } el.classList.remove('hidden');
  el.innerHTML=list.map((t,i)=>t.slider?`<label class="tool">${esc(t.label)} <input type="range" min="0" max="1" step="0.01" value="${t.v}" data-i="${i}" aria-label="${esc(t.label)}"></label>`:`<button class="tool ${t.cls||''}" data-i="${i}">${t.img||''}${esc(t.label)}</button>`).join('');
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ A.init(); A.sfx('tap'); list[b.dataset.i].fn(b); });
  el.querySelectorAll('input').forEach(inp=>inp.oninput=()=>list[inp.dataset.i].fn(+inp.value)); }
let panelOpen=innerWidth>900;
function setPanel(html){ const p=$('#panel'), b=$('#bPanel'); if(!html){ p.classList.add('hidden'); b.classList.add('hidden'); p.innerHTML=''; return; } p.innerHTML=html; b.classList.remove('hidden'); p.classList.toggle('hidden',!panelOpen);
  p.querySelectorAll('[data-say]').forEach(x=>x.onclick=()=>{ A.init(); say([N(x.dataset.say)]); }); }
$('#bPanel').onclick=()=>{ panelOpen=!panelOpen; $('#panel').classList.toggle('hidden',!panelOpen); };
const hear=t=>`<button class="hear" data-say="${esc(t)}" aria-label="Hear this">${ICON.spk}</button>`;
function factRow(k,v,sayT,bar,colr){ return `<div class="fr"><div class="k">${k}</div><div class="v">${esc(v)}${bar!==undefined?`<div class="bar"><i style="width:${Math.max(2,Math.min(100,bar))}%;background:${colr||'var(--cyan)'}"></i></div>`:''}</div>${hear(sayT||v)}</div>`; }
function dinoPanel(k){ const d=SE.DINOS[k]; return `<h3>${esc(d.name)}</h3><div class="pr">Say it: ${esc(d.say)}</div>`+factRow('Ate',d.diet,'It was a '+d.diet.toLowerCase()+'.')+factRow('Walked',d.walk,'It walked '+d.walk.toLowerCase()+'.')+
  factRow('Size',d.lenTxt,d.lenTxt+'.',Math.sqrt(d.len/22)*100)+factRow('When',d.period+': '+d.when,'It lived in the '+d.period+', '+d.when.toLowerCase()+'.')+factRow('Found in',d.where,'Its fossils are found in '+d.where+'.')+d.facts.map(f=>factRow('Fact',f,f)).join(''); }
function periodPanel(i){ const p=SE.PERIODS[i]; return `<h3 style="color:${p.color}">${p.name}</h3><div class="pr">Period ${i+1} of 3 · Mesozoic Era</div>`+factRow('When',p.from+' to '+p.to+' million years ago','From '+p.from+' to '+p.to+' million years ago.',(252-p.to)/186*100,p.color)+factRow('Big idea',p.short,p.short)+
  `<div class="legend" style="margin-top:8px">${SE.PERIODS.map((q,j)=>`<button data-say="${esc(q.short)}" class="${j===i?'on':''}"><i style="background:${q.color}"></i><span><b>${q.name}</b><br><small style="color:var(--dim)">${q.from}–${q.to} million years ago</small></span></button>`).join('')}</div>`; }
/* ---------------- activity card ---------------- */
function openAct(html,cls){ const a=$('#act'); a.className=cls||''; a.innerHTML=html; a.classList.remove('hidden'); state.quizOpen=true; a.scrollTop=0; }
function closeAct(){ $('#act').classList.add('hidden'); $('#act').innerHTML=''; state.quizOpen=false; }

function quiz(qs,o={}){ let i=0, results=[];
  const show=()=>{ if(i>=qs.length){ closeAct(); o.onDone&&o.onDone(results); return; } const q=qs[i];
    if(q.type==='order') return orderAct(q,ok=>{ results.push(ok); i++; show(); },o);
    if(q.type==='tap3d') return tapDino(q,ok=>{ results.push(ok); i++; show(); });
    const opts=shuffle(q.opts.map((t,j)=>({t:typeof t==='string'?t:t.t,img:t.img,j})));
    openAct(`<div class="qh"><button class="hear" id="qSay" aria-label="Hear the question">${ICON.spk}</button><h3>${o.title?'<small style="display:block;color:var(--gold);font-size:14px;letter-spacing:.1em">'+esc(o.title.toUpperCase())+(qs.length>1?' · '+(i+1)+' OF '+qs.length:'')+'</small>':''}${esc(q.q)}</h3></div>
      <div class="ans">${opts.map(op=>`<button class="ab ${op.img?'pic':''}" data-j="${op.j}">${op.img?timg(op.img,116):''}<span>${esc(op.t)}</span></button>`).join('')}</div><div id="qWhy"></div>`);
    let first=true; const read=()=>say([C(q.q),...(opts.length<=3?[C(opts.map(x=>x.t).join('? Or ')+'?')]:[])]); read(); $('#qSay').onclick=read;
    $('#act').querySelectorAll('.ab').forEach(b=>b.onclick=()=>{ A.init(); const j=+b.dataset.j;
      if(j===q.a){ b.classList.add('ok'); A.sfx('good'); if(first){ results.push(true); record(q.topic,true); } $('#act').querySelectorAll('.ab').forEach(x=>x.disabled=true);
        $('#qWhy').innerHTML=`<div class="why">${esc(q.why)}</div><div class="row"><button class="nav" id="qNext"><span>${i<qs.length-1?'NEXT QUESTION':'DONE'}</span></button></div>`; say([C(praise()),N(q.why)]);
        $('#qNext').onclick=()=>{ A.sfx('tap'); i++; show(); }; }
      else { b.classList.add('no'); b.disabled=true; A.sfx('try'); if(first){ results.push(false); record(q.topic,false); first=false; } say([C('Almost there! Let’s try again.')]); } }); };
  show(); }
function orderAct(q,done,o={}){ let pos=0, first=true; const items=q.items.map((t,i)=>({t,i,img:q.imgs?q.imgs[i]:null})), sh=shuffle(items);
  openAct(`<div class="qh"><button class="hear" id="qSay" aria-label="Hear">${ICON.spk}</button><h3>${esc(q.q)}</h3></div><div class="row" id="slots">${items.map((_,i)=>`<div class="slot" data-s="${i}">${i+1}</div>`).join('')}</div>
    <div class="ans">${sh.map(it=>`<button class="ab ${it.img?'pic':''}" data-i="${it.i}">${it.img?timg(it.img,84):''}<span>${esc(it.t)}</span></button>`).join('')}</div><div id="qWhy"></div>`);
  const read=()=>say([C(q.q)]); read(); $('#qSay').onclick=read;
  $('#act').querySelectorAll('.ab').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i;
    if(i===pos){ const s=$('#act').querySelector(`[data-s="${pos}"]`); s.classList.add('f'); s.innerHTML=items[i].img?timg(items[i].img,60):esc(items[i].t); b.style.visibility='hidden'; A.sfx('good'); say([C(items[i].t)],null); o.onPlace&&o.onPlace(pos); pos++;
      if(pos===items.length){ record(q.topic,first); $('#qWhy').innerHTML=`<div class="why">${esc(q.why||'')}</div><div class="row"><button class="nav" id="qNext"><span>DONE</span></button></div>`; say([C(praise()),N(q.why||'')]); $('#qNext').onclick=()=>{ A.sfx('tap'); done(first); }; } }
    else { b.classList.add('no'); setTimeout(()=>b.classList.remove('no'),400); A.sfx('try'); first=false; say([C('Hmm, not that one yet. Try another!')]); } }); }
/* tap a dinosaur in the valley (3D) — falls back to a picture quiz without 3D */
const DINO_NAME={brachio:'Brachiosaurus',stego:'Stegosaurus',ptero:'pterosaur'};
function tapDino(q,done){ if(S.picMode){ return quiz([{q:'Which dinosaur had the longest neck?',opts:['Brachiosaurus','T. rex','Velociraptor'],a:0,why:q.why,topic:q.topic}],{onDone:r=>done(r[0])}); }
  if(!S.current()||S.current().name!=='valley') scene('valley'); let first=true;
  openAct(`<div class="qh"><button class="hear" id="qSay">${ICON.spk}</button><h3>${esc(q.q)}</h3></div><p style="color:var(--dim)">Tap the dinosaur in the valley. You can turn the view with your finger.</p>`,'mini'); const read=()=>say([C(q.q)]); read(); $('#qSay').onclick=read;
  S.onPick=(kind,k)=>{ if(kind!=='dino') return; if(k===q.target){ S.onPick=defaultPick; A.sfx('good'); record(q.topic,first); openAct(`<div class="why">${esc(q.why)}</div><div class="row"><button class="nav" id="qNext"><span>NEXT</span></button></div>`,'mini'); say([C(praise()),N(q.why)]); $('#qNext').onclick=()=>done(first); }
    else { first=false; A.sfx('try'); say([C('That is the '+DINO_NAME[k]+'. Try again!')]); } }; }

/* ---------------- period & dinosaur stops ---------------- */
function periodStep(st){ const i=st.period, p=SE.PERIODS[i]; setPanel(periodPanel(i)); A.setMood(i===2?'tension':'wonder'); cinematic([{k:'TIME MACHINE',h:p.name.toUpperCase(),s:p.from+' TO '+p.to+' MILLION YEARS AGO',d:2400}]);
  setTools([qTool(st)]); say([N(p.say)],()=>afterNarr(st)); }
const DFEAT={allosaurus:[['Roar!','roar']],spinosaurus:[['Roar!','roar']],ankylosaurus:[['Swing the tail club','swing']],diplodocus:[['Reach up','reach']],trex:[['Roar!','roar']],triceratops:[['Look at the horns','horns'],['Look at the whole dinosaur','back']],brachiosaurus:[['Reach up high','reach']],stegosaurus:[['Swing the tail','swing']],velociraptor:[['Look at the feathers','feathers'],['Look at the whole dinosaur','back']]};
const DFEAT_SAY={roar:'ROAR! Scientists think big meat-eaters probably made deep, rumbling sounds, a bit like a crocodile or an ostrich. Nobody knows exactly!',horns:'Two long horns above the eyes, a short horn on the nose, and a big bony frill. Triceratops may have used them to show off and to defend itself.',back:'Here is the whole dinosaur again.',reach:'Stretch! Brachiosaurus could reach leaves high in the treetops, higher than a giraffe.',swing:'Swish! A spiky or clubbed tail could be swung hard at a hungry meat-eater.',feathers:'Look at the feathers on its arms and tail. Scientists found small bumps on a Velociraptor arm bone, where big feathers were attached.'};
function dinoTools(k){ return [...(DFEAT[k]||[]).map(([l,c])=>tool(l,()=>{ if(c==='roar') A.sfx('boom'); S.cmd(c); say([C(DFEAT_SAY[c])]); })),tool('Walk / stop',b=>b.classList.toggle('on',!!S.cmd('walk')))]; }
function dinoStep(k){ const d=SE.DINOS[k]; setPanel(dinoPanel(k)); setTools(dinoTools(k)); A.setMood(k==='trex'?'tension':'wonder');
  say([N(SE.DSAY[k]),C('Can you say '+(d.short||d.name)+'? '+d.say.replace(/-/g,' ')+'. Say it out loud!')],()=>{
    openAct(`<div class="qh"><h3>Say it out loud: “${esc(d.short||d.name)}”</h3></div><div class="row"><button class="btn g" id="sAgain">Hear it again</button><button class="nav" id="sDone"><span>I SAID IT!</span></button></div>`);
    $('#sAgain').onclick=()=>say([C((d.short||d.name)+'. '+d.say.replace(/-/g,' ')+'.')],null);
    const go=()=>{ closeAct(); clearTimeout(tm); A.sfx('good'); say([C('Fantastic! Now explore with the buttons. Turn it with your finger and zoom in. When you are ready, tap Quiz time!')],()=>{});
      setTools([...dinoTools(k),tool('Quiz time!',()=>quiz(SE.DQ[k].map(q=>Object.assign({topic:k},q)),{title:(d.short||d.name)+' quiz',onDone:r=>{ PR.passport[k]=true; save(); const n=r.filter(Boolean).length; say([C(n===r.length?'Roar-some! '+(d.short||d.name)+' sticker added to your dino passport!':'Good exploring! '+(d.short||d.name)+' sticker added to your dino passport. You can come back to practise.'),C('Tap the big arrow to stomp on!')]); glowNext(); }}),'big')]); };
    const tm=setTimeout(go,9000); $('#sDone').onclick=go; }); }
/* ---------------- activities ---------------- */
function activity(st,T){ const a=st.activity;
  if(a==='timeline'){ setTools([tool('Fly along the timeline',()=>{ S.cmd('travel',0,()=>S.cmd('travel',2,()=>S.cmd('travel',-1))); }),tool('See it all',()=>S.cmd('overview')),qTool(st)]); say(stepLines(st),()=>afterNarr(st)); return; }
  if(a==='travel'){ const go=(i)=>{ if(i>2){ setTools([tool('See it all',()=>S.cmd('overview'))]); say([C('We visited all three periods of the dinosaurs! Now let’s explore each one. Tap the big arrow.')],glowNext); return; }
      const p=SE.PERIODS[i]; A.sfx('whoosh'); S.cmd('travel',i,()=>say([C(p.name+'! '+p.from+' to '+p.to+' million years ago.')],()=>setTimeout(()=>go(i+1),400))); };
    setTools([tool('TRAVEL BACK IN TIME!',b=>{ b.disabled=true; say([C('Hold on tight! Back we go!')]); go(0); if(S.picMode) glowNext(); },'big')]); say(stepLines(st)); return; }
  if(a==='periodOrder'){ say([N(st.say)],()=>orderAct(st.act,()=>{ closeAct(); glowNext(); say([C('You are a true time traveller! Tap the big arrow to finish the mission.')]); })); return; }
  if(a==='encyclopedia') return encyclopedia(st);
  if(a==='factBook') return factBook(st);
  if(a==='sort') return sortGame(st);
  if(a==='sizeLab') return sizeLab(st);
  if(a==='habitatMatch'){ say([N(st.say)],()=>quiz(SE.HABITATS,{title:'Who lives where?',onDone:r=>{ say([C('You got '+r.filter(Boolean).length+' out of '+r.length+' right first time. Habitat hero!')]); glowNext(); }})); return; }
  if(a==='fossilSteps'){ const TXT=['A dinosaur dies near a river.','Mud and sand quickly cover its bones, so they are not eaten or washed away.','Over millions and millions of years, more and more layers pile up and press down. Water with tiny bits of rock, called minerals, seeps into the bones and slowly turns them into stone.','After a very long time, wind and rain wear the rock away. The fossil bones peek out, and a scientist finds them!'];
    let seen=0; const show=i=>{ S.cmd('stage',i); seen=Math.max(seen,i+1); setTools([...[1,2,3,4].map(n=>tool('Step '+n,()=>show(n-1),n-1===i?'on':'')),...(seen>=4?[tool('Quick check!',()=>quiz([{q:'What turns bones into stone?',opts:['Minerals, over millions of years','Magic, overnight'],a:0,why:'Minerals in the water slowly replace the bone over millions of years.',topic:'fossils'}],{title:'Quick check',onDone:glowNext}),'big')]:[])]);
      say([N(TXT[i])],()=>{ if(i<3) setTimeout(()=>show(i+1),600); }); };
    say([N(st.say)],()=>show(0)); return; }
  if(a==='dig') return digGame(st);
  if(a==='buildSkeleton'){ setTools([]); setTimeout(()=>S.cmd('hideAll'),1200);
    say([N(st.say)],()=>orderAct({q:'Build the T. rex skeleton, from head to tail!',items:['Skull','Neck bones','Backbone and ribs','Arms and legs','Tail bones'],topic:'fossils',why:'Skull, neck, backbone and ribs, arms and legs, tail. You built a T. rex skeleton, just like in a museum!'},()=>{ closeAct(); S.cmd('showAll'); glowNext(); say([C('What a skeleton! Museums all over the world show fossil skeletons like this. Tap the big arrow.')]); },{onPlace:i=>S.cmd('place',i)})); return; }
  if(a==='impact'){ setTools([tool('Show what happened',b=>{ b.disabled=true; A.setMood('tension'); S.cmd('play',i=>{ if(i===1) A.sfx('boom'); if(i===1) A.sfx('thunder'); if(i===3){ A.setMood('bright'); setTools([qTool(st)]); say([C('Not every animal died. Some small animals survived, like little mammals, crocodiles, turtles… and birds, which are dinosaurs too!')],()=>afterNarr(st)); } }); if(S.picMode){ setTools([qTool(st)]); } },'big')]); say(stepLines(st)); return; }
}
function dinoIntro(k){ const d=SE.DINOS[k]; return d.name+'! '+d.facts.join(' ')+' It lived in the '+d.period+', '+d.when.toLowerCase()+'. It was '+(/^[aeiou]/i.test(d.diet)?'an ':'a ')+d.diet.toLowerCase().replace(/ \(.*\)/,'')+'.'; }
function encyclopedia(st){ const keys=SE.ALL_ORDER, inMission=state.m>=0, seen=new Set(); let glowed=false, cur=st.dino||'spinosaurus';
  const list=()=>keys.map(k=>Object.assign(tool(SE.DINOS[k].short||SE.DINOS[k].name,()=>show(k),k===cur?'on':''),{img:timg(k,56)}));
  const show=(k,first)=>{ cur=k; seen.add(k); PR.seen=PR.seen||{}; PR.seen[k]=true; save(); const go=()=>{ setPanel(dinoPanel(k)); setTools([...(DFEAT[k]||[]).map(([l,c])=>tool(l,()=>{ if(c==='roar') A.sfx('boom'); S.cmd(c); say([C(DFEAT_SAY[c])]); },'big')),...list()]);
      say([N(dinoIntro(k)),C('Can you say '+(SE.DINOS[k].short||SE.DINOS[k].name)+'? '+SE.DINOS[k].say.replace(/-/g,' ')+'.')],()=>{ if(seen.size>=4&&!glowed){ glowed=true; if(inMission){ glowNext(); say([C('You met '+seen.size+' dinosaurs! Keep exploring, or tap the big arrow.')]); } } }); };
    if(first) go(); else fadeTo(()=>{ scene('dino',{dino:k}); go(); }); };
  say([N(st.say)],()=>show(cur,true)); setTools(list()); }
function factBook(st){ const facts=shuffle(SE.FUNFACTS); let i=-1, heard=0;
  const next=()=>{ i=(i+1)%facts.length; heard++; openAct(`<div class="qh"><button class="hear" id="fSay">${ICON.spk}</button><h3><small style="display:block;color:var(--gold);font-size:14px;letter-spacing:.1em">PIP’S FUN FACT ${i+1} OF ${facts.length}</small>${esc(facts[i])}</h3></div><div class="row"><button class="nav" id="fNext"><span>NEXT FACT</span></button>${heard>=3&&state.m>=0?'<button class="btn g" id="fDone">I’m done for now</button>':''}</div>`);
    $('#fSay').onclick=()=>say([C(facts[i])]); $('#fNext').onclick=()=>{ A.sfx('tap'); next(); }; if($('#fDone')) $('#fDone').onclick=()=>{ closeAct(); glowNext(); say([C('Fact-tastic! Tap the big arrow.')]); }; say([C(facts[i])],()=>{ if(heard>=3&&state.m>=0) glowNext(); }); };
  setTools([tool('Next fact',()=>next(),'big')]); say([N(st.say)],next); }
function sortGame(st){ const order=['trex','triceratops','velociraptor','stegosaurus','brachiosaurus']; let n=0, right=0;
  const round=()=>{ if(n>=order.length){ closeAct(); say([C('You sorted '+right+' out of '+order.length+' right first time. Diet detective!')]); glowNext(); return; }
    const k=order[n], d=SE.DINOS[k]; S.cmd('only',k); const ans=d.diet==='Plant-eater'?0:1;
    setTimeout(()=>quiz([{q:'Was '+(d.short||d.name)+' a plant-eater or a meat-eater?',opts:['Plant-eater','Meat-eater'],a:ans,why:(d.short||d.name)+' was a '+d.diet.toLowerCase()+'. '+d.facts[d.diet==='Plant-eater'&&k==='triceratops'?2:0],topic:'diet'}],{title:'Plant or meat · '+(n+1)+' of '+order.length,onDone:r=>{ if(r[0]) right++; n++; round(); }}),700); };
  say([N(st.say)],round); }
function sizeLab(st){ const keys=['trex','triceratops','brachiosaurus','stegosaurus','velociraptor','spinosaurus','diplodocus','ankylosaurus']; let a='trex', b='triceratops';
  const render=()=>{ S.cmd('set',a,b); const A1=SE.DINOS[a], B1=SE.DINOS[b], mx=Math.max(A1.len,B1.len);
    const row=(k,va,vb)=>`<div class="r"><b>${k}</b><div>${va}</div><div>${vb}</div></div>`, ln=p=>`<div class="th"><i style="width:${Math.max(3,p.len/mx*100)}%;background:var(--cyan)"></i></div>`;
    openAct(`<div class="qh"><h3>Size lab</h3><button class="hear" id="cSay" aria-label="Hear the comparison">${ICON.spk}</button></div>
      <div class="cmp"><div class="r"><b>Pick two</b><div class="pick" data-w="a">${keys.map(k=>`<button class="${k===a?'on':''}" data-k="${k}" aria-label="${SE.DINOS[k].name}">${timg(k,56)}</button>`).join('')}</div><div class="pick" data-w="b">${keys.map(k=>`<button class="${k===b?'on':''}" data-k="${k}" aria-label="${SE.DINOS[k].name}">${timg(k,56)}</button>`).join('')}</div></div>
      ${row('',`<b>${esc(A1.short||A1.name)}</b>`,`<b>${esc(B1.short||B1.name)}</b>`)}${row('Length',ln(A1),ln(B1))}${row('',esc(A1.lenTxt),esc(B1.lenTxt))}${row('Ate',esc(A1.diet),esc(B1.diet))}${row('Walked',esc(A1.walk),esc(B1.walk))}${row('Lived',esc(A1.period),esc(B1.period))}</div>
      <p style="font-size:13px;color:var(--dim)">In the 3D picture the dinosaurs, the grown-up and the bus are shown at their real sizes compared with each other.</p><div class="row"><button class="btn g" id="cDone">I’m done comparing</button></div>`);
    $('#act').querySelectorAll('.pick button').forEach(x=>x.onclick=()=>{ const w=x.parentElement.dataset.w, k=x.dataset.k; if(w==='a'){ if(k===b) return; a=k; } else { if(k===a) return; b=k; } A.sfx('tap'); render(); speak(); });
    $('#cSay').onclick=speak; $('#cDone').onclick=()=>{ closeAct(); glowNext(); say([C('Great comparing! Tap the big arrow.')]); }; };
  const speak=()=>{ const A1=SE.DINOS[a], B1=SE.DINOS[b]; const nm=d=>(d.short||d.name); const L=[];
    if(A1.len===B1.len) L.push(C(nm(A1)+' and '+nm(B1)+' were about the same length!')); else { const big=A1.len>B1.len?A1:B1, small=big===A1?B1:A1; const x=Math.round(big.len/small.len); L.push(C(nm(big)+' was longer than '+nm(small)+(x>=2?'. About '+x+' times as long!':'.'))); }
    L.push(C(A1.period===B1.period?'They lived in the same period, the '+A1.period+'.':nm(A1)+' lived in the '+A1.period+', and '+nm(B1)+' lived in the '+B1.period+'.')); say(L); };
  say([N(st.say)],()=>{}); render(); setTimeout(speak,3500); }
function digGame(st){ const inMission=state.m>=0; let done=false;
  if(S.picMode){ return say([N(st.say)],()=>quiz([{q:'Which tool do palaeontologists use to dig gently around fossils?',opts:['A soft brush','A big digger'],a:0,why:'Soft brushes and small tools stop the fossils breaking.',topic:'fossils'}],{onDone:()=>{ award('Fossil Digger'); if(inMission) glowNext(); }})); }
  S.onDig=(n,total,name)=>{ A.sfx('good'); if(n<total) say([C('You found '+(name==='Ribs'?'some ribs':name==='Tail bones'?'some tail bones':'a '+name.toLowerCase())+'! '+(total-n)+' more to find.')]); else if(!done){ done=true; record('fossils',true); award('Fossil Digger'); A.sfx('badge'); say([C('You uncovered the whole dinosaur! Amazing fossil detective work!')]); if(inMission) glowNext(); else setTools([tool('Back to games',()=>goGames())]); } };
  setTools([tool('Show me a hint',()=>{ const left=S.cmd('left'); say([C(left?'Tap the sandy mounds in the dig pit. '+left+' bones left to find!':'All found!')]); })]); say([N(st.say)]); }
/* ---------------- finish mission ---------------- */
function finishMission(){ const m=M[state.m]; PR.missions[m.id]=true; if(!PR.parts.includes(m.id)) PR.parts.push(m.id); award(m.badge); save(); A.sfx('badge'); A.setMood('bright');
  const topics=[...new Set(m.steps.flatMap(s=>(s.q||[]).map(q=>q.topic)).concat(m.steps.filter(s=>s.animalStep).map(s=>s.animal)).filter(Boolean))];
  const good=topics.filter(t=>{ const r=PR.topics[t]; return r&&r.c>0&&r.c>=r.w; });
  fadeTo(()=>{ scene('trophy',{parts:PR.parts}); showScreen('#complete');
    $('#cBody').innerHTML=`<div class="kicker">MISSION ${state.m+1} COMPLETE</div><div class="big">${esc(m.badge.toUpperCase())}</div><p class="sub">New time machine part unlocked: <b>${esc(m.part)}</b></p>
      <div class="col c3" style="width:min(640px,100%)"><h3><em>✓</em>Now you can…</h3><ul>${m.outcome.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>${topics.length?`<p class="pr" style="color:var(--dim);font-size:14px">Checks answered right first time: ${good.length} of ${topics.length} topics.</p>`:''}</div>
      <div class="row" style="margin-top:18px"><button class="go" id="cNext">${state.m<M.length-1?'NEXT MISSION':'MY DINOSAURS'}</button><button class="btn g" id="cMap">Mission map</button></div>`;
    $('#cNext').onclick=()=>state.m<M.length-1?openMission(state.m+1):goMySpace(); $('#cMap').onclick=()=>goMap(); });
  say([N('Mission complete!'),C('You earned the '+m.badge+' badge, and a new part for your time machine: the '+m.part+'!'),C('Now you can say: '+m.outcome.join('. ')+'.')]); }

/* ---------------- FINAL CHALLENGE ---------------- */
let ch={lv:0,res:[]};
function startChallenge(){ ch={lv:0,res:[]}; PR.levels={}; save(); levelIntro(); }
const LEVEL_SCENE=[['home',{}],['timeline',{}],['teeth',{}],['valley',{}],['fossils',{}]];
function levelIntro(){ const L=SE.LEVELS[ch.lv]; scene(...LEVEL_SCENE[ch.lv]); showScreen(null); $('#stepbar').classList.remove('hidden'); $('#stepTitle').textContent='Level '+(ch.lv+1)+': '+L.name; $('#stepNum').textContent=L.qs.length+' questions';
  $('#dots').innerHTML=SE.LEVELS.map((l,i)=>`<i class="${i===ch.lv?'c':i<ch.lv?'d':''}"></i>`).join(''); setTools([]); setPanel(null); $('#bNext').classList.add('hidden'); $('#bBack').classList.add('hidden');
  cinematic([{k:'LEVEL '+(ch.lv+1),h:L.name.toUpperCase()}]);
  say([N('Level '+(ch.lv+1)+'. '+L.name+'.')],()=>quiz(L.qs,{title:'Level '+(ch.lv+1),onDone:r=>{ const n=r.filter(Boolean).length, pass=n/r.length>=0.7; PR.levels[ch.lv]={c:n,t:r.length,pass}; if(pass) award('Level: '+L.name); save();
    openAct(`<div class="qh"><h3>Level ${ch.lv+1}: ${n} of ${r.length} right first time</h3></div><p>${pass?'You passed! Badge earned: '+esc(L.name)+'.':'Good try! You can practise and try this level again.'}</p><div class="row">${!pass?'<button class="btn g" id="lAgain">Try this level again</button>':''}<button class="nav" id="lNext"><span>${ch.lv<4?'NEXT LEVEL':'SEE MY REPORT'}</span></button></div>`);
    say([C(pass?praise()+' You passed level '+(ch.lv+1)+'!':'Good try! You got '+n+' right. You can practise and try again, or keep going.')]);
    if($('#lAgain')) $('#lAgain').onclick=()=>levelIntro(); $('#lNext').onclick=()=>{ closeAct(); if(ch.lv<4){ ch.lv++; levelIntro(); } else challengeReport(); }; }})); }
function topicReport(){ const T=SE.TOPICS, mastered=[], practice=[]; Object.keys(PR.topics).forEach(k=>{ const r=PR.topics[k]; (r.c>r.w&&r.c>0?mastered:practice).push(T[k]||k); }); return {mastered,practice}; }
function challengeReport(){ const all=Object.values(PR.levels), passed=SE.LEVELS.every((_,i)=>PR.levels[i]&&PR.levels[i].pass); const c=all.reduce((a,b)=>a+b.c,0), t=all.reduce((a,b)=>a+b.t,0);
  if(passed){ PR.missions.m7=true; if(!PR.parts.includes('m7')) PR.parts.push('m7'); award('Junior Palaeontologist'); award('Dino Champion'); save(); A.sfx('badge'); }
  const {mastered,practice}=topicReport(); const rev=[...new Set(Object.keys(PR.topics).filter(k=>{ const r=PR.topics[k]; return !(r.c>r.w&&r.c>0); }).map(k=>SE.REVISE[k]).filter(x=>x!==undefined))];
  fadeTo(()=>{ scene('trophy',{parts:PR.parts}); showScreen('#complete');
    $('#cBody').innerHTML=`<div class="kicker">DINOSAUR KINGDOM CHALLENGE</div><div class="big">${c} / ${t}</div><p class="sub">answers right first time</p>
    <div class="grid2" style="width:100%">${SE.LEVELS.map((l,i)=>{ const r=PR.levels[i]; return `<div class="card"><b>Level ${i+1}: ${esc(l.name)}</b><div class="${r&&r.pass?'ok':'bad'}">${r?r.c+' of '+r.t+(r.pass?' · Passed':' · Practise'):'Not tried'}</div></div>`; }).join('')}</div>
    <div class="grid2" style="width:100%;margin-top:12px"><div class="card"><b class="ok">Topics mastered</b><p>${mastered.map(esc).join(', ')||'Keep exploring!'}</p></div><div class="card"><b class="bad">Topics to practise</b><p>${practice.map(esc).join(', ')||'None. Amazing!'}</p></div></div>
    ${rev.length?`<div class="card" style="width:100%;margin-top:12px"><b>Recommended revision</b><div class="row" style="justify-content:flex-start">${rev.map(i=>`<button class="btn g" data-m="${i}">Mission ${i+1}: ${esc(M[i].title)}</button>`).join('')}</div></div>`:''}
    ${passed?`<div class="cert"><div class="kicker">CERTIFICATE OF ACHIEVEMENT</div><h3>Junior Palaeontologist</h3><p>${esc(PR.nick||'This Dinosaur Explorer')} passed all five levels of the Dinosaur Kingdom Challenge, showing understanding of what dinosaurs were, the three time periods, plant-eaters and meat-eaters, famous dinosaurs, fossils and the great extinction.</p><p class="pr" style="color:var(--dim)">Dinosaur Kingdom Explorer · Concept and design by Suganti Veerapandian</p></div>`:`<div class="card" style="margin-top:12px;width:100%"><b>Certificate</b><p>Pass all five levels to earn the Junior Palaeontologist certificate. Practise the topics above, then try again!</p></div>`}
    <div class="row" style="margin-top:18px"><button class="go" id="cMy">MY DINOSAURS</button>${passed?'':'<button class="btn" id="cRetry">Try the challenge again</button>'}</div>`;
    $('#cMy').onclick=goMySpace; if($('#cRetry')) $('#cRetry').onclick=startChallenge; document.querySelectorAll('#cBody [data-m]').forEach(b=>b.onclick=()=>openMission(+b.dataset.m)); });
  say(passed?[N('Challenge complete!'),C('You passed all five levels. You are a Junior Palaeontologist! Look at your time machine. It is ready to travel!')]:[C('You finished the challenge! You got '+c+' out of '+t+' right first time.'),C('Practise the topics on your report, and try again. You can do it!')]); }

/* ---------------- GAMES & MY DINOSAURS ---------------- */
const GAMES=[['Dino Encyclopedia','spinosaurus',()=>gameStep(3,'more')],['Pip’s Fun Fact Book','egg',()=>gameStep(3,'facts')],['Time Machine Order','time',()=>gameStep(1,'order')],['Plant-Eater or Meat-Eater?','triceratops',()=>gameStep(2,'sort')],['Size Lab','brachiosaurus',()=>gameStep(3,'size')],['Who Lives Where?','egg',()=>gameStep(4,'match')],
  ['Fossil Dig','dig',()=>{ state.m=-1; showScreen(null); $('#stepbar').classList.add('hidden'); fadeTo(()=>{ scene('dig'); digGame(M[5].steps.find(s=>s.id==='dig')); }); }],['Build a Skeleton','bone',()=>gameStep(5,'build')],['Dinosaur Kingdom Challenge','badge',()=>openMission(6)]];
function gameStep(mi,id){ state.m=mi; state.s=M[mi].steps.findIndex(s=>s.id===id); runStep(); }
function goGames(){ state.m=-1; fadeTo(()=>{ scene('home'); showScreen('#games'); $('#glist').innerHTML=GAMES.map((g,i)=>`<button class="mcard" data-i="${i}"><span class="n" style="background:none"><img alt="" style="width:58px;height:58px" src="${icon(g[1],116)}"></span><span><h3>${esc(g[0])}</h3></span></button>`).join('');
  $('#glist').querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{ A.sfx('tap'); GAMES[b.dataset.i][2](); }); }); say([C('Dinosaur games! Which one do you want to play?')]); }
function goMySpace(){ state.m=-1; fadeTo(()=>{ scene('trophy',{parts:PR.parts}); showScreen('#myspace');
  const allB=[...M.map(m=>m.badge),...SE.LEVELS.map(l=>'Level: '+l.name),'Fossil Digger','Dino Champion'];
  const stamps=[...SE.DINO_ORDER.map(k=>[k,SE.DINOS[k].short||SE.DINOS[k].name,PR.passport[k]]),...SE.MORE_ORDER.map(k=>[k,SE.DINOS[k].name,(PR.seen||{})[k]]),['bird','Birds',PR.steps['m6.birds']],['egg','Dino eggs',PR.steps['m5.eggs']],['bone','Fossils',PR.steps['m6.kinds']]];
  $('#msBody').innerHTML=`<h3 style="margin-top:4px">My Dino Passport</h3><div class="badges">${stamps.map(([k,n,on])=>`<div class="bdg ${on?'':'lock'}">${timg(k,128)}<span>${n}</span></div>`).join('')}</div>
    <h3>My Badges</h3><div class="badges">${allB.map(b=>`<div class="bdg ${PR.badges.includes(b)?'':'lock'}"><div class="m">${esc(b.replace('Level: ','')[0])}</div><span>${esc(b)}</span></div>`).join('')}</div>
    <h3>My Time Machine</h3><p class="sub" style="margin:0">Parts unlocked: ${PR.parts.length} of 7. Finish missions to build it! Drag to spin it.</p>`; });
  say([C('This is your dinosaur den! Here are your passport stickers, your badges, and your time machine. You have '+PR.parts.length+' of seven time machine parts.')]); }
/* ---------------- SETTINGS ---------------- */
function goSettings(){ const s=PR.settings; $('#settings').classList.remove('hidden');
  const seg=(id,opts,val)=>`<div class="seg" data-s="${id}">${opts.map(o=>`<button data-v="${o[0]}" class="${String(val)===String(o[0])?'on':''}">${o[1]}</button>`).join('')}</div>`;
  $('#setBox').innerHTML=`<button class="btn g x" id="sX">Close</button><h2>Settings</h2>
   <div class="set"><label>3D quality</label>${seg('quality',[['high','High'],['balanced','Balanced'],['low','Low (older devices)']],s.quality)}</div>
   <div class="set"><label>Motion</label>${seg('reduced',[['false','Full motion'],['true','Reduced motion']],S.reduced)}</div>
   <div class="set"><label>Voice speed</label>${seg('slow',[['false','Normal'],['true','Slow']],A.settings.slow)}</div>
   <div class="set"><label for="vSel">Narrator voice</label><select id="vSel" style="font:inherit;font-size:16px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:#031a2c;color:var(--ink);max-width:100%"></select><button class="btn g" id="vTest">Test</button></div>
   <p class="pr" style="color:var(--dim);margin-top:-4px">If a word sounds wrong, try another voice. Voices marked Natural or Online usually sound best.</p>
   <div class="set"><label for="vVol">Voice volume</label><input type="range" id="vVol" min="0" max="1" step="0.05" value="${A.settings.volume}"></div>
   <div class="set"><label for="mVol">Music volume</label><input type="range" id="mVol" min="0" max="1" step="0.05" value="${A.settings.music}"></div>
   <div class="set"><button class="btn g" id="tVoice">Test the voices</button></div>
   <p class="pr" style="color:var(--dim)">${A.hasSpeech?'Narration uses the voices built into this device. For the most natural sound, use a device with “natural” or “enhanced” English voices installed.':'This browser has no speech voice, so words appear on screen.'}</p>`;
  $('#setBox').querySelectorAll('.seg').forEach(sg=>sg.querySelectorAll('button').forEach(b=>b.onclick=()=>{ const k=sg.dataset.s, v=b.dataset.v; sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
    if(k==='quality'){ s.quality=v; S.setQuality(v); if(state.m>=0&&!$('#stepbar').classList.contains('hidden')&&!M[state.m].challenge) runStep(); else scene('home'); }
    if(k==='reduced'){ S.reduced=v==='true'; s.reduced=S.reduced; } if(k==='slow'){ A.settings.slow=v==='true'; s.slow=A.settings.slow; $('#bSlow').classList.toggle('on',A.settings.slow); } save(); }));
  $('#vVol').oninput=e=>{ A.settings.volume=+e.target.value; s.volume=A.settings.volume; save(); }; $('#mVol').oninput=e=>{ A.setMusicVol(+e.target.value); s.music=+e.target.value; save(); };
  const vs=$('#vSel'), list=A.listVoices(); vs.innerHTML='<option value="">Automatic (best available)</option>'+list.map(v=>`<option value="${esc(v.name)}" ${A.settings.voice===v.name?'selected':''}>${esc(v.name)} — ${esc(v.lang)}</option>`).join('');
  vs.onchange=()=>{ A.settings.voice=vs.value; s.voice=vs.value; save(); A.init(); say([N('This is Brachiosaurus, a giant plant-eater with a very long neck.')]); };
  $('#vTest').onclick=()=>{ A.init(); say([N('This is Brachiosaurus, a giant plant-eater with a very long neck.')]); };
  $('#tVoice').onclick=()=>{ A.init(); say([N('This is the narrator. Long ago, giants walked the Earth.'),C('And this is me, Pip!')]); }; $('#sX').onclick=()=>$('#settings').classList.add('hidden'); }

/* ---------------- GROWN-UPS ---------------- */
function goAdult(){ const a=3+Math.floor(Math.random()*6), b=6+Math.floor(Math.random()*4); $('#adult').classList.remove('hidden');
  $('#adultBox').innerHTML=`<button class="btn g x" id="aX">Close</button><h2>Grown-ups only</h2><p>Please answer to continue: what is ${a} × ${b}?</p><div class="set"><input type="number" id="gAns" inputmode="numeric" aria-label="Answer"><button class="btn" id="gGo">Continue</button></div><p id="gMsg" class="bad"></p>`;
  $('#aX').onclick=()=>$('#adult').classList.add('hidden'); $('#gGo').onclick=()=>{ if(+$('#gAns').value===a*b) dashboard(); else $('#gMsg').textContent='That is not right. Please ask a grown-up.'; };
  $('#gAns').onkeydown=e=>{ if(e.key==='Enter') $('#gGo').click(); }; }
function reportText(){ const {mastered,practice}=topicReport(); const L=SE.LEVELS.map((l,i)=>{ const r=PR.levels[i]; return `  Level ${i+1} ${l.name}: ${r?r.c+'/'+r.t+(r.pass?' passed':' practise'):'not attempted'}`; }).join('\n');
  return `DINOSAUR KINGDOM EXPLORER — LEARNING PROGRESS REPORT\nLearner: ${PR.nick||'(not set)'}\nDate: ${new Date().toLocaleDateString()}\n\nMissions completed: ${M.filter(m=>PR.missions[m.id]).map(m=>m.title).join('; ')||'none yet'}\nStops explored: ${Object.keys(PR.steps).length}\nTime spent learning: ${Math.round(PR.time/60)} minutes\nNarrations played: ${PR.narr} (replays: ${PR.replays})\n\nChallenge:\n${L}\n\nTopics mastered: ${mastered.join(', ')||'—'}\nTopics to practise: ${practice.join(', ')||'—'}\nBadges: ${PR.badges.join(', ')||'—'}\n\nSuggested home activities:\n${SE.HOME_ACTIVITIES.map(x=>'  • '+x).join('\n')}\n\nDinosaur Kingdom Explorer · Concept and design by Suganti Veerapandian`; }
function dashboard(){ const {mastered,practice}=topicReport(); const done=M.filter(m=>PR.missions[m.id]).length;
  const rows=Object.keys(PR.topics).map(k=>{ const r=PR.topics[k]; return `<tr><td>${esc(SE.TOPICS[k]||k)}</td><td class="ok">${r.c}</td><td class="bad">${r.w}</td><td>${r.c>r.w&&r.c>0?'<span class="ok">Mastered</span>':'<span class="bad">Practise</span>'}</td></tr>`; }).join('');
  $('#adultBox').innerHTML=`<button class="btn g x" id="aX">Close</button><h2>Grown-ups dashboard</h2><p class="pr" style="color:var(--dim)">Progress is saved only in this browser on this device. No personal data leaves the device.</p>
   <div class="grid2"><div class="card"><div class="big">${done}/7</div>missions completed</div><div class="card"><div class="big">${Math.round(PR.time/60)}</div>minutes learning</div><div class="card"><div class="big">${PR.narr}</div>narrations heard (${PR.replays} replays)</div><div class="card"><div class="big">${PR.badges.length}</div>badges earned</div></div>
   <h3>Missions</h3><table class="tbl"><tr><th>Mission</th><th>Stops explored</th><th>Status</th></tr>${M.map(m=>`<tr><td>${esc(m.title)}</td><td>${m.challenge?Object.keys(PR.levels).length+'/5 levels':m.steps.filter(s=>PR.steps[m.id+'.'+s.id]).length+'/'+m.steps.length}</td><td>${PR.missions[m.id]?'<span class="ok">Complete</span>':'—'}</td></tr>`).join('')}</table>
   <h3>Assessment (first-try answers)</h3><table class="tbl"><tr><th>Level</th><th>Score</th><th>Result</th></tr>${SE.LEVELS.map((l,i)=>{ const r=PR.levels[i]; return `<tr><td>${i+1}. ${esc(l.name)}</td><td>${r?r.c+'/'+r.t:'—'}</td><td>${r?(r.pass?'<span class="ok">Passed</span>':'<span class="bad">Practise</span>'):'Not tried'}</td></tr>`; }).join('')}</table>
   <h3>Topics</h3>${rows?`<div class="scroll"><table class="tbl"><tr><th>Topic</th><th>Right</th><th>Wrong</th><th>Status</th></tr>${rows}</table></div>`:'<p>No answers yet.</p>'}
   <p><b class="ok">Mastered:</b> ${mastered.map(esc).join(', ')||'—'}<br><b class="bad">Needs revision:</b> ${practice.map(esc).join(', ')||'—'}</p>
   <h3>Suggested home activities</h3><ul>${SE.HOME_ACTIVITIES.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <h3>Progress report</h3><div class="set"><label for="nick">Child’s first name or nickname (optional, for the report)</label><input type="text" id="nick" maxlength="20" value="${esc(PR.nick)}"></div><pre class="rep" id="rep">${esc(reportText())}</pre><div class="set"><button class="btn" id="cp">Copy report</button><span id="cpMsg"></span></div>
   <h3>About the science</h3><p>Facts were checked against the Natural History Museum (London), the American Museum of Natural History, the Smithsonian and the US National Park Service. Explanations are simplified for ages 5–7: for example, fossilisation is shown in four steps and the asteroid story leaves out the role of volcanoes that scientists still discuss. Dates are rounded (the first dinosaurs appeared roughly 230 to 245 million years ago). Dinosaur colours are artist’s guesses, because colour is rarely preserved. Velociraptor is shown with feathers, as evidence shows. Scenes group animals from the right period, but not always from the same place. All 3D dinosaurs are stylised models built in code; the Size Lab shows them at true relative lengths.</p>
   <h3>Device notes</h3><p><b>Narrator voice:</b> ${esc(A.currentVoice())}</p><p><b>This device:</b> ${window.SE_PICMODE?'3D unavailable ('+esc(window.SE_PICMODE)+')':'3D mode is working'}${S.glMode?' · '+esc(S.glMode):''}.</p><p>3D runs on laptops, desktops, phones and tablets with WebGL. Narration uses the device’s built-in voices; music is generated live in the browser.</p>
   <h3>References</h3><ul class="refs">${SE.REFS.map(r=>`<li><a href="${r[1]}" target="_blank" rel="noopener">${esc(r[0])}</a></li>`).join('')}</ul>
   <div class="set" style="margin-top:20px"><button class="btn g" id="reset">Reset all progress</button><span id="rsMsg"></span></div>`;
  $('#aX').onclick=()=>$('#adult').classList.add('hidden');
  $('#nick').oninput=e=>{ PR.nick=e.target.value.slice(0,20); save(); $('#rep').textContent=reportText(); };
  $('#cp').onclick=async()=>{ try{ await navigator.clipboard.writeText(reportText()); $('#cpMsg').textContent='Copied!'; }catch(e){ const r=document.createRange(); r.selectNodeContents($('#rep')); getSelection().removeAllRanges(); getSelection().addRange(r); $('#cpMsg').textContent='Selected. Press Ctrl+C or Cmd+C to copy.'; } };
  let armed=false; $('#reset').onclick=()=>{ if(!armed){ armed=true; $('#rsMsg').textContent='Tap again to confirm.'; return; } PR=blank(); save(); $('#rsMsg').textContent='Progress reset.'; }; }

/* ---------------- top bar ---------------- */
$('#bHome').onclick=()=>{ A.sfx('tap'); goHome(); };
$('#bMap').onclick=()=>{ A.sfx('tap'); goMap(); };
$('#bStart').onclick=()=>{ A.sfx('whoosh'); goMap(); };
$('#bMusic').onclick=()=>{ A.init(); const on=A.toggleMusic(); PR.settings.musicOn=on; save(); $('#bMusic').classList.toggle('off',!on); };
$('#bSet').onclick=goSettings; $('#bAdult').onclick=goAdult;
addEventListener('keydown',e=>{ if(e.key==='Escape'){ $('#settings').classList.add('hidden'); $('#adult').classList.add('hidden'); } });

/* ---------------- boot & cinematic intro ---------------- */
(function boot(){ const s=PR.settings; A.settings.slow=s.slow; A.settings.volume=s.volume; A.settings.voice=s.voice||''; A.settings.music=s.music; if(s.reduced!==null) S.reduced=s.reduced; $('#bSlow').classList.toggle('on',s.slow);
  if(!s.musicOn){ A.toggleMusic(false); $('#bMusic').classList.add('off'); }
  let ok=true, why='';
  if(typeof THREE==='undefined'||!THREE.OrbitControls||!S.init){ ok=false; why='lib'; }
  else { try{ S.init($('#c'),$('#labels'),s.quality); }catch(e){ ok=false; why='gl: '+((e&&e.message)||'WebGL unavailable'); } }
  if(!ok){ S.initPic($('#c'),$('#labels')); window.SE_PICMODE=why; document.body.classList.add('nogl');
    $('#loadTxt').innerHTML='3D could not start on this device, so the prehistoric scenes will be missing. The stories, questions and games still work!<br><small style="opacity:.7">For grown-ups, reason: '+esc(why)+'</small>'; }
  S.show('home'); let pct=0; const lb=$('#loadBar'); const tick=setInterval(()=>{ pct=Math.min(100,pct+12); lb.style.width=pct+'%'; if(pct>=100){ clearInterval(tick); if(!window.SE_PICMODE&&$('#loadTxt')) $('#loadTxt').textContent='Ready to travel back in time!'; $('#bBegin0').classList.remove('hidden'); $('#bBegin0').focus(); } },120);
    $('#bBegin0').onclick=()=>{ A.init(); $('#intro').remove(); intro(); }; })();
function intro(){ const skip=$('#skip'); skip.classList.remove('hidden'); let done=false, cardsDone=false, narrDone=false; scene('home'); S.fly([0,30,60],[0,4,0],0.01); $('#labels').style.visibility='hidden';
  const end=()=>{ if(done) return; done=true; skip.classList.add('hidden'); cinematicStop(); $('#labels').style.visibility=''; goHome(); };
  const maybe=()=>{ if(cardsDone&&narrDone) setTimeout(end,600); };
  skip.onclick=()=>{ A.stop(); end(); };
  cinematic([{t:'Long, long ago, before any people…',d:3400},{t:'giants walked the Earth. They left their bones in the rocks for us to find.',d:4400},{h:'DINOSAUR KINGDOM',p:'TRAVEL BACK TO THE AGE OF DINOSAURS',d:3600},{s:'CONCEPT AND DESIGN BY SUGANTI VEERAPANDIAN',d:3000}],()=>{ cardsDone=true; maybe(); });
  setTimeout(()=>{ if(!done) S.fly([0,3.4,17],[0,4,0],10); },200);
  say([N('Long, long ago, before any people, giants walked the Earth.'),N('They left their bones in the rocks, for us to find.'),N('This is your journey. Dinosaur Kingdom Explorer.')],()=>{ narrDone=true; maybe(); });
  setTimeout(()=>{ narrDone=true; maybe(); },40000); }
}
