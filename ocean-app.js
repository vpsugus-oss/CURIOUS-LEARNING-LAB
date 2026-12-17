/* OCEAN EXPLORER — app flow. Concept and design by Suganti Veerapandian. */
{
const $=s=>document.querySelector(s), A=SE.audio, S=SE.three, M=SE.MISSIONS;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const ICON={spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  play:'<path d="M7 4l13 8-13 8z"/>',pause:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'};

/* ---------------- progress (local, this browser only) ---------------- */
const KEY='oceanExplorer.v1';
const blank=()=>({steps:{},missions:{},topics:{},levels:{},passport:{},badges:[],parts:[],time:0,narr:0,replays:0,nick:'',settings:{quality:'balanced',slow:false,volume:0.9,music:0.5,reduced:null,musicOn:true},log:[]});
let PR=blank(); try{ const s=JSON.parse(localStorage.getItem(KEY)||'null'); if(s) PR=Object.assign(blank(),s); }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(PR)); }catch(e){} };
function record(topic,ok){ if(!topic) return; const t=PR.topics[topic]||(PR.topics[topic]={c:0,w:0}); ok?t.c++:t.w++; save(); }
function award(b){ if(!PR.badges.includes(b)){ PR.badges.push(b); save(); return true; } return false; }
setInterval(()=>{ if(!document.hidden){ PR.time+=10; save(); } },10000);

/* ---------------- drawn icons (no image files needed) ---------------- */
const iconCache={};
function icon(k,size=96){ const key=k+size; if(iconCache[key]) return iconCache[key]; const c=document.createElement('canvas'); c.width=c.height=size; const x=c.getContext('2d'), s=size/100;
  const g=x.createRadialGradient(40*s,35*s,5*s,50*s,50*s,52*s); g.addColorStop(0,k==='badge'?'#fff3c4':'#2bb3d6'); g.addColorStop(1,k==='badge'?'#b86b00':'#06345a'); x.fillStyle=g; x.beginPath(); x.arc(50*s,50*s,48*s,0,7); x.fill(); x.save(); x.beginPath(); x.arc(50*s,50*s,48*s,0,7); x.clip(); x.scale(s,s);
  const E=(cx,cy,rx,ry,col,rot=0)=>{ x.fillStyle=col; x.beginPath(); x.ellipse(cx,cy,rx,ry,rot,0,7); x.fill(); };
  const P=(pts,col)=>{ x.fillStyle=col; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); };
  const eye=(cx,cy,r=3)=>{ E(cx,cy,r,r,'#fff'); E(cx+0.6,cy,r*0.6,r*0.6,'#111'); };
  switch(k){
   case 'clownfish': case 'fish': P([[24,50],[10,36],[12,64]],'#ff7a10'); E(50,50,28,17,'#ff7a10'); x.save(); x.beginPath(); x.ellipse(50,50,28,17,0,0,7); x.clip(); [[62,8],[44,7],[28,5]].forEach(([cx,w])=>{ x.fillStyle='#111'; x.fillRect(cx-w/2-1.5,30,w+3,40); x.fillStyle='#fff'; x.fillRect(cx-w/2,30,w,40); }); x.restore(); eye(72,46); break;
   case 'shark': P([[14,50],[4,36],[8,50],[4,64]],'#6f7882'); E(50,52,38,12,'#7d8792'); E(52,57,32,6,'#f2f2f2'); P([[46,42],[54,26],[60,42]],'#6f7882'); eye(76,49,2); x.strokeStyle='#333'; x.lineWidth=1.2; for(let i=0;i<4;i++){ x.beginPath(); x.moveTo(66-i*3,48); x.lineTo(64-i*3,56); x.stroke(); } break;
   case 'whale': E(50,54,40,15,'#3f5470'); E(54,62,32,6,'#7f92a8'); P([[12,52],[2,40],[8,54],[2,66]],'#3f5470'); E(26,58,6,2,'#3f5470',0.6); eye(78,58,2); x.fillStyle='rgba(255,255,255,.8)'; x.beginPath(); x.arc(70,32,3,0,7); x.arc(66,26,2,0,7); x.arc(74,25,2.4,0,7); x.fill(); break;
   case 'dolphin': x.fillStyle='#7d8896'; x.beginPath(); x.moveTo(12,58); x.quadraticCurveTo(46,24,84,48); x.lineTo(94,52); x.lineTo(82,56); x.quadraticCurveTo(46,52,12,62); x.fill(); P([[44,38],[40,24],[54,36]],'#5c6672'); P([[14,60],[4,50],[6,66]],'#5c6672'); eye(76,48,2); break;
   case 'turtle': [[30,34,-0.6],[70,34,0.6],[32,68,0.6],[68,68,-0.6]].forEach(([cx,cy,r])=>E(cx,cy,12,6,'#5f8a4a',r)); E(80,51,9,7,'#6f9a55'); E(50,51,26,20,'#6b4f2a'); x.strokeStyle='#3a2a14'; x.lineWidth=1.5; for(let i=0;i<3;i++){ x.beginPath(); x.arc(38+i*12,51,7,0,7); x.stroke(); } eye(84,48,1.6); break;
   case 'octopus': x.strokeStyle='#d8552e'; x.lineWidth=5; x.lineCap='round'; for(let i=0;i<8;i++){ const a=Math.PI*(0.15+i*0.1); x.beginPath(); x.moveTo(50,52); x.quadraticCurveTo(50+Math.cos(a)*30,52+Math.sin(a)*14,50+Math.cos(a)*36,62+Math.sin(a)*24); x.stroke(); } E(50,38,20,22,'#e0623a'); eye(43,44,3.4); eye(57,44,3.4); break;
   case 'jellyfish': x.strokeStyle='rgba(230,236,255,.9)'; x.lineWidth=1.6; for(let i=0;i<9;i++){ x.beginPath(); x.moveTo(30+i*5,48); x.bezierCurveTo(26+i*5,62,36+i*5,74,30+i*5,92); x.stroke(); } x.fillStyle='rgba(200,180,255,.85)'; x.beginPath(); x.ellipse(50,46,24,18,0,Math.PI,0); x.fill(); E(42,40,4,4,'#ff9ec7'); E(56,40,4,4,'#ff9ec7'); break;
   case 'coral': x.strokeStyle='#ff6f9a'; x.lineCap='round'; const br=(px,py,a,l,w,d)=>{ if(d<0) return; const nx=px+Math.cos(a)*l, ny=py+Math.sin(a)*l; x.lineWidth=w; x.beginPath(); x.moveTo(px,py); x.lineTo(nx,ny); x.stroke(); br(nx,ny,a-0.5,l*0.75,w*0.75,d-1); br(nx,ny,a+0.5,l*0.75,w*0.75,d-1); }; br(50,96,-Math.PI/2,22,8,4); break;
   case 'globe': E(50,50,34,34,'#2a7bd6'); P([[34,30],[48,26],[52,40],[40,52],[30,44]],'#4a9a4a'); P([[56,56],[70,50],[74,66],[62,76]],'#4a9a4a'); P([[60,24],[72,28],[66,36]],'#4a9a4a'); break;
   case 'zones': ['#5ec8ef','#2f7fd0','#174a96','#0b2a5a','#040d26'].forEach((c2,i)=>{ x.fillStyle=c2; x.fillRect(0,i*20,100,20); }); E(50,14,10,5,'#ffc21a'); break;
   case 'sub': E(50,54,32,16,'#ffc21a'); x.fillStyle='#ffc21a'; x.fillRect(46,30,14,12); E(70,52,8,8,'#7fe9ff'); E(46,54,5,5,'#7fe9ff'); x.fillStyle='#8f99a6'; x.fillRect(12,46,8,16); break;
   case 'angler': x.fillStyle='#000'; x.fillRect(0,0,100,100); const gg=x.createRadialGradient(78,26,0,78,26,16); gg.addColorStop(0,'rgba(200,255,255,1)'); gg.addColorStop(1,'rgba(40,160,255,0)'); x.fillStyle=gg; x.fillRect(60,8,36,36); E(46,58,30,24,'#3a2a22'); x.strokeStyle='#3a2a22'; x.lineWidth=2.5; x.beginPath(); x.moveTo(48,36); x.quadraticCurveTo(66,10,78,26); x.stroke(); P([[60,66],[76,58],[76,74]],'#000'); eye(54,50,3); break;
   case 'trash': x.fillStyle='rgba(159,224,255,.85)'; x.fillRect(38,36,24,46); x.fillRect(44,24,12,14); x.fillStyle='#2b6fff'; x.fillRect(44,18,12,6); x.fillStyle='#2fb36a'; x.fillRect(38,50,24,12); break;
   case 'chain': [['#9cff5a',14,5],['#ff8a7a',36,6],['#c0ccd8',58,8],['#3f5a8a',82,10]].forEach(([c2,cx,r])=>E(cx,50,r,r,c2)); x.fillStyle='#ffd84a'; [24,46,69].forEach(cx=>P([[cx,46],[cx+6,50],[cx,54]],'#ffd84a')); break;
   case 'kelp': x.strokeStyle='#8a7a28'; x.lineWidth=7; x.lineCap='round'; for(let i=0;i<4;i++){ x.beginPath(); x.moveTo(24+i*17,100); x.bezierCurveTo(14+i*17,70,34+i*17,40,22+i*17,8); x.stroke(); } break;
   case 'badge': x.restore(); x.save(); x.scale(s,s); x.fillStyle='#3a2200'; x.beginPath(); for(let i=0;i<10;i++){ const r=i%2?11:24, a=-Math.PI/2+i*Math.PI/5; x.lineTo(50+Math.cos(a)*r,50+Math.sin(a)*r);} x.fill(); break;
   case 'tuna': P([[20,50],[6,36],[10,50],[6,64]],'#22345c'); E(50,50,32,13,'#c8d2dc'); x.fillStyle='#16244a'; x.beginPath(); x.ellipse(50,46,32,9,0,Math.PI,0); x.fill(); eye(74,48,2); break;
   default: E(50,50,24,14,'#ffd84a'); P([[28,50],[14,38],[16,62]],'#ffd84a'); eye(66,47); }
  x.restore(); return iconCache[key]=c.toDataURL(); }
const timg=(k,s)=>`<img alt="" src="${icon(k,s)}">`;

/* ---------------- narration UI ---------------- */
const guideEl=$('#cosmo'), capEl=$('#caption'), whoEl=$('#who');
A.onSpeak=l=>{ capEl.textContent=l.t; whoEl.textContent=l.v==='c'?'BUBBLES':'NARRATOR'; whoEl.className=l.v==='c'?'':'n'; guideEl.classList.add('talk'); setPlayIcon(true); PR.narr++; };
A.onEnd=()=>{ guideEl.classList.remove('talk'); setPlayIcon(false); };
function setPlayIcon(speaking){ $('#playIco').innerHTML=speaking&&!A.isPaused()?ICON.pause:ICON.play; }
const say=(lines,done)=>A.say(lines,{onDone:done});
const C=t=>({v:'c',t}), N=t=>({v:'n',t});
$('#bPlay').onclick=()=>{ A.init(); if(A.isSpeaking()){ const p=A.pause(); setPlayIcon(!p); } else A.replay(); };
$('#bReplay').onclick=()=>{ A.init(); A.replay(); PR.replays++; };
$('#bSlow').onclick=()=>{ A.settings.slow=!A.settings.slow; PR.settings.slow=A.settings.slow; save(); $('#bSlow').classList.toggle('on',A.settings.slow); say([C(A.settings.slow?'Okay! I will talk slowly.':'Okay! Normal speed.')]); };
guideEl.onclick=()=>{ A.init(); A.replay(); };
const PRAISE=['Wonderful!','Fin-tastic!','Great thinking, ocean explorer!','You got it!','Splendid!','Brilliant!','Super diver!'];
const praise=()=>PRAISE[Math.floor(Math.random()*PRAISE.length)];

/* ---------------- screens ---------------- */
const screens=['#home','#map','#brief','#games','#myspace','#complete'];
function showScreen(id){ screens.forEach(s=>$(s).classList.toggle('hidden',s!==id)); const inStep=!id; $('#stepbar').classList.toggle('hidden',!inStep); if(id){ hideStepUI(); } }
function hideStepUI(){ $('#tools').classList.add('hidden'); $('#panel').classList.add('hidden'); $('#bPanel').classList.add('hidden'); closeAct(); $('#bNext').classList.add('hidden'); $('#bBack').classList.add('hidden'); }
function fadeTo(fn){ const f=$('#fade'); f.classList.add('on'); setTimeout(()=>{ fn(); setTimeout(()=>f.classList.remove('on'),80); }, S.reduced?50:450); }
function scene(name,opt){ resetHooks(); return S.show(name,opt||{}); }

/* default tap behaviour in the 3D scenes */
const REEF_SAY={clownfish:'A clownfish! It lives safely among the arms of the sea anemone.',anemone:'A sea anemone. Its stinging arms keep the clownfish safe.',turtle:'A sea turtle! It breathes air and swims with strong flippers.',
  starfish:'A starfish, also called a sea star. It is not a fish! It has five arms, and it can grow a new arm if one breaks off.',octopus:'An octopus, with eight arms. It can change colour to hide on the rocks.',fish:'Blue tang fish, swimming together in a group called a school.',coral:'Coral! It looks like a plant, but it is made of tiny animals called polyps.'};
const REEF_NAME={clownfish:'clownfish',anemone:'sea anemone',turtle:'sea turtle',starfish:'starfish',octopus:'octopus',fish:'blue tang fish',coral:'coral'};
const DEEP_SAY={angler:'An anglerfish, with its glowing fishing-rod light.',squid:'A giant squid, with eyes as big as dinner plates.',jelly:'A glowing jellyfish. It makes its own light!',vent:'Hydrothermal vents: hot springs on the sea floor.'};
const CHAIN_SAY=['Phytoplankton: tiny living things that make food from sunlight.','Krill: tiny shrimp-like animals that eat phytoplankton.','Small fish, like sardines, eat krill.','Tuna eat small fish.','Sharks eat bigger fish, like tuna.'];
function defaultPick(kind,k){ A.init();
  if(kind==='ocean'){ S.cmd('focus',k); say([N(SE.OCEANS[k].say)]); }
  else if(kind==='zone'){ S.cmd('zoom',k); const z=SE.ZONES[k]; say([N(z.name+'. '+z.depth+'. '+z.light+'. '+z.temp+'.')]); }
  else if(kind==='animal'){ say([C(REEF_SAY[k]||k)]); }
  else if(kind==='deep'){ S.cmd('focus',k); say([C(DEEP_SAY[k]||k)]); }
  else if(kind==='chain'){ S.cmd('hl',k); say([C(CHAIN_SAY[k])]); } }
function resetHooks(){ S.onPick=defaultPick; S.onTrash=()=>{}; S.onSample=()=>{}; }
resetHooks();

/* ---------------- HOME ---------------- */
const HOME_OPTS=[['Discover the Ocean','globe',()=>openMission(0)],['Dive the Ocean Zones','zones',()=>openMission(1)],['Explore the Coral Reef','coral',()=>openMission(2)],['Ocean Games','clownfish',()=>goGames()],['My Ocean Achievements','badge',()=>goMySpace()]];
function goHome(speak=true){ state.m=-1; A.setMood('wonder'); fadeTo(()=>{ scene('home'); showScreen('#home');
  $('#homeOpts').innerHTML=HOME_OPTS.map((o,i)=>`<button class="opt" data-i="${i}">${timg(o[1],84)}${o[0]}</button>`).join('');
  $('#homeOpts').querySelectorAll('button').forEach(b=>b.onclick=()=>{ A.sfx('tap'); HOME_OPTS[b.dataset.i][2](); }); });
  if(speak) say([C('Hello, explorer! I am Bubbles, your submarine guide. Today we are diving into the ocean, the biggest home on Earth. Let’s explore!'),C('Tap the big orange button to start your ocean journey.')]); }

/* ---------------- MISSION MAP ---------------- */
function nextMission(){ const i=M.findIndex(m=>!PR.missions[m.id]); return i<0?M.length-1:i; }
function goMap(speak=true){ A.setMood('wonder'); fadeTo(()=>{ if(!S.current()||S.current().name!=='home') scene('home'); showScreen('#map'); const nx=nextMission();
  $('#mpath').innerHTML=M.map((m,i)=>`${i?'<b></b>':''}<i class="${PR.missions[m.id]?'d':''}">${i+1}</i>`).join('');
  $('#mlist').innerHTML=M.map((m,i)=>{ const total=m.steps.length||5, done=m.steps.filter(s=>PR.steps[m.id+'.'+s.id]).length; return `<button class="mcard ${i===nx?'next':''}" data-i="${i}"><span class="n" style="background:${m.color}">${i+1}</span><span><h3>Mission ${i+1}: ${esc(m.title)}</h3><small>${m.challenge?'Final challenge · 5 levels':done+' of '+total+' stops explored'} · unlocks ${esc(m.part)}</small></span>${PR.missions[m.id]?'<span class="st">Done</span>':i===nx?'<span class="st nx">Next</span>':''}</button>`; }).join('');
  $('#mlist').querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{ A.sfx('tap'); openMission(+b.dataset.i); }); });
  if(speak) say([C('Here is your mission map. Follow the glowing mission. Tap it to start!')]); }

/* ---------------- BRIEFING: Expectation → Journey → Outcome ---------------- */
const state={m:-1,s:0,quizOpen:false};
const BRIEF_SCENE=[['globe',{globe:'plain'}],['zones',{overview:true}],['reef',{}],['animal',{animal:'whale'}],['deep',{}],['foodchain',{}]];
function openMission(i){ state.m=i; const m=M[i]; A.setMood(i===1||i===4?'deep':i===2?'bright':'wonder');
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
function sceneOpts(st){ return {globe:st.globe,zone:st.zone,focus:st.focus,trash:st.trash,animal:st.animal,gills:st.gills,mode:st.id==='salty'?'salty':st.id==='blue'?'blue':st.activity==='sort'?'sort':st.activity==='waves'?'waves':undefined,overview:st.activity==='buildZones'}; }
function runStep(){ const st=curStep(); closeAct(); setTools([]); setPanel(null); screens.forEach(s=>$(s).classList.add('hidden'));
  fadeTo(()=>{ scene(st.scene,sceneOpts(st)); stepUI(); buildStep(st); }); }
$('#bNext').onclick=()=>{ A.sfx('tap'); if(state.m<0) return; const m=M[state.m]; if(m.challenge) return; markStep(); if(state.s<m.steps.length-1){ state.s++; runStep(); } else finishMission(); };
$('#bBack').onclick=()=>{ A.sfx('tap'); if(state.m<0) return; if(state.s>0){ state.s--; runStep(); } else openMission(state.m); };

function stepLines(st){ const L=[]; if(st.say) L.push(N(st.say)); if(st.compare) L.push(C('Here is a way to think about it: '+st.compare)); if(st.hint) L.push(C(st.hint)); return L; }
function qTool(st){ return tool('Quick check!',()=>quiz(st.q,{title:'Quick check',onDone:glowNext}),'big'); }
function afterNarr(st){ if(st.q&&st.q.length){ quiz(st.q,{title:'Quick check',onDone:glowNext}); } else glowNext(); }

function buildStep(st){
  if(st.zoneStep) return zoneStep(st);
  if(st.animalStep) return animalStep(st.animal);
  const T=[]; const sc=st.scene;
  if(sc==='globe'&&st.globe==='plain') T.push(tool('Stop / start spinning',b=>{ const on=!b.classList.toggle('on'); S.cmd('spin',on); }));
  if(sc==='surface'&&!st.activity){ T.push(tool('Calm sea',()=>{ S.cmd('setWind',0.1); say([C('A calm, gentle sea.')]); }),tool('Windy sea',()=>{ S.cmd('setWind',0.85); say([C('Whoosh! Strong wind makes big waves.')]); })); }
  if(sc==='reef'&&!st.activity){ T.push(tool('Show / hide names',b=>{ const off=b.classList.toggle('on'); S.cmd('labels',!off); }));
    if(st.focus==='coral') T.push(tool('Zoom to the polyps',()=>S.cmd('focus','coral')),tool('See the whole reef',()=>S.cmd('overview')));
    if(st.focus==='anemone') T.push(tool('Zoom to the anemone',()=>S.cmd('focus','anemone')),tool('See the whole reef',()=>S.cmd('overview'))); }
  if(sc==='animal'&&st.gills) T.push(tool('Zoom to the gills',()=>S.cmd('gills')));
  if(sc==='deep'&&!st.activity) T.push(...deepTools());
  if(st.activity) return activity(st,T);
  if(st.q) T.push(qTool(st));
  setTools(T); say(stepLines(st),()=>afterNarr(st));
}
function deepTools(){ return [tool('Lights on / off',b=>{ const on=S.cmd('lights'); b.classList.toggle('on',!on); say([C(on?'Lights on!':'Lights off. Look at the glowing animals!')]); }),tool('Anglerfish',()=>{ S.cmd('focus','angler'); }),tool('Giant squid',()=>S.cmd('focus','squid')),tool('Hot vents',()=>S.cmd('focus','vent')),tool('Look around',()=>S.cmd('overview'))]; }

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
function zonePanel(i){ const z=SE.ZONES[i]; return `<h3 style="color:${i<2?z.color:'#8fb8ff'}">${z.name}</h3><div class="pr">Zone ${i+1} of 5, from the top down</div>`+
  factRow('Depth',z.depth,'The '+z.name+' is '+z.depth+' deep.',(i+1)/5*100,'var(--gold)')+factRow('Light',z.light,z.light+'.',[100,25,0,0,0][i],'#ffe27a')+factRow('Temperature',z.temp,z.temp.replace('°C',' degrees Celsius')+'.',[85,55,25,12,8][i],'#5f9bff')+
  factRow('Pressure',['Low','Higher','Very high','Huge','Enormous'][i],'The deeper you go, the harder the water presses.',[8,25,55,80,100][i],'#ff7a5a')+factRow('Who lives here',z.animals.join(', '),'In the '+z.name+' you can find '+z.animals.join(', ')+'.')+`<p class="pr">Zone heights in the picture are not to scale.</p>`; }
function animalPanel(k){ const a=SE.ANIMALS[k]; return `<h3>${esc(a.name)}</h3><div class="pr">Say it: ${esc(a.say)}</div>`+factRow('Group',a.group,'The '+a.name+' is a '+a.group.toLowerCase()+'.')+factRow('Breathes with',a.breathe,'It breathes with '+a.breathe.toLowerCase()+'.')+
  factRow('Size',a.lenTxt,a.lenTxt+'.',Math.sqrt(a.len/30)*100)+factRow('Eats',a.eats,'It eats '+a.eats.toLowerCase()+'.')+factRow('Lives',a.home,'It lives in '+a.home.toLowerCase()+'.')+a.facts.map(f=>factRow('Fact',f,f)).join(''); }
function oceanPanel(){ return `<h3>The five oceans</h3><div class="pr">Biggest to smallest. Tap to visit.</div><div class="legend">${SE.OCEAN_ORDER.map(k=>{ const o=SE.OCEANS[k]; return `<button data-o="${k}"><i style="background:${o.color}"></i><span><b>${o.rank}. ${o.name}</b></span></button>`; }).join('')}</div><p class="pr" style="margin-top:10px">All five are joined together into one world ocean.</p>`; }

/* ---------------- activity card ---------------- */
function openAct(html,cls){ const a=$('#act'); a.className=cls||''; a.innerHTML=html; a.classList.remove('hidden'); state.quizOpen=true; a.scrollTop=0; }
function closeAct(){ $('#act').classList.add('hidden'); $('#act').innerHTML=''; state.quizOpen=false; }

function quiz(qs,o={}){ let i=0, results=[];
  const show=()=>{ if(i>=qs.length){ closeAct(); o.onDone&&o.onDone(results); return; } const q=qs[i];
    if(q.type==='order') return orderAct(q,ok=>{ results.push(ok); i++; show(); },o);
    if(q.type==='tap3d') return tapReef(q,ok=>{ results.push(ok); i++; show(); });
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
/* tap an animal on the reef (3D) — falls back to a picture quiz without 3D */
function tapReef(q,done){ if(S.picMode){ const others=shuffle(Object.keys(REEF_NAME).filter(k=>k!==q.target)).slice(0,2); const opts=shuffle([q.target,...others]); return quiz([{q:'Which one is the '+REEF_NAME[q.target]+'?',opts:opts.map(k=>({t:REEF_NAME[k],img:k==='fish'?'fish':k==='anemone'?'coral':k})),a:opts.indexOf(q.target),why:q.why,topic:q.topic}],{onDone:r=>done(r[0])}); }
  if(!S.current()||S.current().name!=='reef') scene('reef'); S.cmd('labels',false); let first=true;
  openAct(`<div class="qh"><button class="hear" id="qSay">${ICON.spk}</button><h3>${esc(q.q)}</h3></div><p style="color:var(--dim)">Tap the animal on the reef. You can turn the reef with your finger.</p>`,'mini'); const read=()=>say([C(q.q)]); read(); $('#qSay').onclick=read;
  S.onPick=(kind,k)=>{ if(kind!=='animal') return; if(k===q.target){ S.onPick=defaultPick; A.sfx('good'); record(q.topic,first); openAct(`<div class="why">${esc(q.why)}</div><div class="row"><button class="nav" id="qNext"><span>NEXT</span></button></div>`,'mini'); say([C(praise()),N(q.why)]); $('#qNext').onclick=()=>done(first); }
    else { first=false; A.sfx('try'); say([C('That is the '+REEF_NAME[k]+'. Try again!')]); } }; }

/* ---------------- zone & animal stops ---------------- */
function zoneStep(st){ const i=st.zone, z=SE.ZONES[i]; setPanel(zonePanel(i)); A.setMood(i?'deep':'bright');
  setTools([tool('See all five zones',()=>S.cmd('overview')),tool('Back to this zone',()=>S.cmd('zoom',i)),qTool(st)]);
  say([N(z.say)],()=>afterNarr(st)); }
const AFEAT={shark:[['Show the gill slits','gills']],whale:[['Watch it blow','blow']],dolphin:[['Send a click (echolocation)','echo']],turtle:[['Swim faster','swim']],octopus:[['Change colour','color'],['Squirt ink','ink']],jellyfish:[['Turn it to face me','front']]};
const AFEAT_SAY={gills:'Look for the five gill slits behind the head. Water flows out through them.',blow:'Whoosh! When a whale breathes out through its blowhole, it makes a tall spray called a blow.',echo:'The dolphin sends out clicks. The echoes bounce back and tell it where fish are.',swim:'Turtles flap their front flippers like wings to fly through the water.',color:'Watch! The octopus changes colour to match the sand, the rocks, or to show it is excited.',ink:'Squirt! A cloud of dark ink hides the octopus while it escapes.',front:'Here is the jellyfish’s bell. It squeezes to push water and swim.'};
function animalTools(k){ return (AFEAT[k]||[]).map(([l,c])=>tool(l,()=>{ S.cmd(c); say([C(AFEAT_SAY[c])]); })); }
function animalStep(k){ const a=SE.ANIMALS[k]; setPanel(animalPanel(k)); setTools(animalTools(k));
  say([N(SE.ASAY[k]),C('Can you say '+(a.short||a.name)+'? '+a.say.replace(/-/g,' ')+'. Say it out loud!')],()=>{
    openAct(`<div class="qh"><h3>Say it out loud: “${esc(a.short||a.name)}”</h3></div><div class="row"><button class="btn g" id="sAgain">Hear it again</button><button class="nav" id="sDone"><span>I SAID IT!</span></button></div>`);
    $('#sAgain').onclick=()=>say([C((a.short||a.name)+'. '+a.say.replace(/-/g,' ')+'.')],null);
    const go=()=>{ closeAct(); clearTimeout(tm); A.sfx('good'); say([C('Fantastic! Now explore with the buttons. Turn it with your finger and zoom in. When you are ready, tap Quiz time!')],()=>{});
      setTools([...animalTools(k),tool('Quiz time!',()=>quiz(SE.AQ[k].map(q=>Object.assign({topic:k},q)),{title:(a.short||a.name)+' quiz',onDone:r=>{ PR.passport[k]=true; save(); const n=r.filter(Boolean).length; say([C(n===r.length?'All right! '+(a.short||a.name)+' sticker added to your ocean passport!':'Good exploring! '+(a.short||a.name)+' sticker added to your ocean passport. You can come back to practise.'),C('Tap the big arrow to swim on!')]); glowNext(); }}),'big')]); };
    const tm=setTimeout(go,9000); $('#sDone').onclick=go; }); }

/* ---------------- activities ---------------- */
function activity(st,T){ const a=st.activity;
  if(a==='fiveOceans'){ const seen=new Set(); const visit=k=>{ seen.add(k); S.cmd('focus',k); say([N(SE.OCEANS[k].say)],()=>{ if(seen.size===5&&!activity.gameOffered){ activity.gameOffered=true; say([C('You visited all five oceans! Now play the ocean order game.')],()=>game()); } }); };
    const game=()=>orderAct(st.act,()=>{ closeAct(); glowNext(); say([C('You know the five oceans! Tap the big arrow.')]); });
    activity.gameOffered=false; S.onPick=(kind,k)=>{ if(kind==='ocean') visit(k); };
    setTools([...SE.OCEAN_ORDER.map(k=>tool(SE.OCEANS[k].short,()=>visit(k))),tool('Play the ocean order game',()=>game(),'big')]); setPanel(oceanPanel());
    $('#panel').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>visit(b.dataset.o)); say(stepLines(st)); return; }
  if(a==='waves'){ setTools([slider('Wind',0.35,v=>S.cmd('setWind',v)),tool('Gentle breeze',()=>{ S.cmd('setWind',0.12); say([C('A gentle breeze makes little ripples.')]); }),tool('Strong wind',()=>{ S.cmd('setWind',0.9); say([C('A strong wind makes big, rolling waves!')]); }),qTool(st)]);
    say(stepLines(st),()=>afterNarr(st)); return; }
  if(a==='tides'){ setTools([slider('Time of day',0.25,v=>S.cmd('set',v)),tool('Play',b=>b.classList.toggle('on',!!S.cmd('play'))),qTool(st)]); say(stepLines(st),()=>afterNarr(st)); return; }
  if(a==='dive'){ setTools([tool('DIVE!',b=>{ b.disabled=true; A.setMood('deep'); A.sfx('whoosh');
      say([C('Diving! Down we go!')]); S.cmd('dive',z=>{ const Z=SE.ZONES[z]; say([C(Z.name+'! '+Z.depth+'. '+Z.light+'.')]); },()=>{ setTools([tool('See all five zones',()=>S.cmd('overview'))]); say([N('We made it to the bottom of the Mariana Trench, about eleven thousand metres down. That is the deepest place on Earth! Now let’s visit each zone, one by one. Tap the big arrow.')],glowNext); });
      if(S.picMode) glowNext(); },'big')]); say(stepLines(st)); return; }
  if(a==='pressure'){ setTools([tool('Show the squeeze',b=>{ b.disabled=true; S.cmd('zoom',0,()=>{ S.cmd('pressure',true); S.cmd('dive',null,()=>say([C('See how the squeeze arrows grew bigger and bigger as we went deeper?')])); }); }),qTool(st)]); say(stepLines(st),()=>afterNarr(st)); return; }
  if(a==='buildZones'){ setTools([]); setPanel(null); setTimeout(()=>S.cmd('hideAllForBuild'),1500);
    say([N(st.say)],()=>orderAct({q:'Stack the zones! Tap from the top to the deepest.',items:['Sunlight','Twilight','Midnight','Abyssal','Hadal'],topic:'zones',why:'Sunlight, twilight, midnight, abyssal, hadal. You stacked the whole ocean!'},()=>{ closeAct(); S.cmd('showAll'); glowNext(); say([C('You built the ocean, from top to bottom! Tap the big arrow to finish the mission.')]); },{onPlace:i=>S.cmd('placeZone',i)})); return; }
  if(a==='findReef'){ const rounds=[{q:'Find the clownfish and tap it!',target:'clownfish',topic:'reef',why:'Clownfish live in the sea anemone.'},{q:'Find the sea turtle and tap it!',target:'turtle',topic:'reef',why:'Sea turtles visit reefs to rest and eat.'},{q:'Find the starfish and tap it!',target:'starfish',topic:'reef',why:'Starfish crawl slowly over the sand and rocks.'},{q:'Find the octopus and tap it!',target:'octopus',topic:'reef',why:'The octopus hides on the rocks.'}];
    S.cmd('labels',false); say([N(st.say)],()=>quiz(rounds.map(r=>Object.assign({type:'tap3d'},r)),{onDone:r=>{ say([C('You found '+r.filter(Boolean).length+' out of 4 on the first try! Tap the big arrow.')]); glowNext(); S.cmd('labels',true); }})); return; }
  if(a==='sort') return sortGame(st);
  if(a==='sizeLab') return sizeLab(st);
  if(a==='lightsOff'){ setTools([tool('Switch off the lights',b=>{ const on=S.cmd('lights'); b.classList.toggle('on',!on); b.textContent=on?'Switch off the lights':'Switch the lights back on'; if(!on) say([C('Lights off! Can you see the sparkles? Those are living lights.')]); }),qTool(st)]);
    say(stepLines(st),()=>afterNarr(st)); return; }
  if(a==='subGame') return subGame(st);
  if(a==='foodchain'){ setTools([...['Phytoplankton','Krill','Small fish','Tuna','Shark'].map((n,i)=>tool(n,()=>{ S.cmd('hl',i); say([C(CHAIN_SAY[i])]); })),tool('Build the food chain',()=>chainGame(),'big')]);
    const chainGame=()=>{ S.cmd('hideAll'); orderAct(st.act,()=>{ closeAct(); S.cmd('showAll'); glowNext(); say([C('You built an ocean food chain! Tap the big arrow.')]); },{onPlace:i=>S.cmd('place',i)}); };
    say(stepLines(st),chainGame); return; }
  if(a==='cleanup') return cleanup(st);
  if(a==='helpChoices') return helpChoices(st);
}

function sortGame(st){ const order=['shark','whale','clownfish','dolphin','turtle']; let n=0, right=0;
  const round=()=>{ if(n>=order.length){ closeAct(); say([C('You sorted '+right+' out of '+order.length+' right first time. Marine biologist!')]); glowNext(); return; }
    const k=order[n], a=SE.ANIMALS[k]; S.cmd('only',k); const turtle=k==='turtle'; const opts=turtle?['Fish','Mammal','Reptile']:['Fish','Mammal']; const ans=opts.indexOf(a.group);
    setTimeout(()=>quiz([{q:turtle?'Bonus! Is a sea turtle a fish, a mammal, or a reptile?':'Is the '+(a.short||a.name).toLowerCase()+' a fish or a mammal?',opts,a:ans,why:a.facts[0],topic:'mammals'}],{title:'Fish or mammal · '+(n+1)+' of '+order.length,onDone:r=>{ if(r[0]) right++; n++; round(); }}),700); };
  say([N(st.say)],round); }
function sizeLab(st){ const keys=['whale','shark','dolphin','turtle','octopus','clownfish']; let a='whale', b='shark';
  const render=()=>{ S.cmd('set',a,b); const A1=SE.ANIMALS[a], B1=SE.ANIMALS[b], mx=Math.max(A1.len,B1.len);
    const row=(k,va,vb)=>`<div class="r"><b>${k}</b><div>${va}</div><div>${vb}</div></div>`, ln=p=>`<div class="th"><i style="width:${Math.max(1.5,p.len/mx*100)}%;background:var(--cyan)"></i></div>`;
    openAct(`<div class="qh"><h3>Size lab</h3><button class="hear" id="cSay" aria-label="Hear the comparison">${ICON.spk}</button></div>
      <div class="cmp"><div class="r"><b>Pick two</b><div class="pick" data-w="a">${keys.map(k=>`<button class="${k===a?'on':''}" data-k="${k}" aria-label="${SE.ANIMALS[k].name}">${timg(k,56)}</button>`).join('')}</div><div class="pick" data-w="b">${keys.map(k=>`<button class="${k===b?'on':''}" data-k="${k}" aria-label="${SE.ANIMALS[k].name}">${timg(k,56)}</button>`).join('')}</div></div>
      ${row('',`<b>${esc(A1.short||A1.name)}</b>`,`<b>${esc(B1.short||B1.name)}</b>`)}${row('Length',ln(A1),ln(B1))}${row('',esc(A1.lenTxt),esc(B1.lenTxt))}${row('Group',esc(A1.group),esc(B1.group))}${row('Breathes with',esc(A1.breathe),esc(B1.breathe))}${row('Eats',esc(A1.eats),esc(B1.eats))}</div>
      <p style="font-size:13px;color:var(--dim)">In the 3D picture the animals, diver and bus are shown at their real sizes compared with each other.</p><div class="row"><button class="btn g" id="cDone">I’m done comparing</button></div>`);
    $('#act').querySelectorAll('.pick button').forEach(x=>x.onclick=()=>{ const w=x.parentElement.dataset.w, k=x.dataset.k; if(w==='a'){ if(k===b) return; a=k; } else { if(k===a) return; b=k; } A.sfx('tap'); render(); speak(); });
    $('#cSay').onclick=speak; $('#cDone').onclick=()=>{ closeAct(); glowNext(); say([C('Great comparing! Tap the big arrow.')]); }; };
  const speak=()=>{ const A1=SE.ANIMALS[a], B1=SE.ANIMALS[b]; const big=A1.len>=B1.len?A1:B1, small=big===A1?B1:A1; const x=Math.round(big.len/small.len); const L=[C('The '+(big.short||big.name).toLowerCase()+' is longer than the '+(small.short||small.name).toLowerCase()+(x>=2?'. It is about '+x+' times as long!':'.'))];
    if(A1.breathe===B1.breathe) L.push(C('They both breathe with '+A1.breathe.replace(/ \(.*\)/,'').toLowerCase()+'.')); else L.push(C('The '+(A1.short||A1.name).toLowerCase()+' breathes with '+A1.breathe.replace(/ \(.*\)/,'').toLowerCase()+', but the '+(B1.short||B1.name).toLowerCase()+' breathes with '+B1.breathe.replace(/ \(.*\)/,'').toLowerCase()+'.'));
    say(L); };
  say([N(st.say)],()=>{}); render(); setTimeout(speak,3500); }
function subGame(st){ const inMission=state.m>=0; const finish=()=>{ closeAct(); if(!inMission) setTools([tool('Back to games',()=>goGames())]); award('Submarine Pilot'); A.sfx('badge'); say([C('You found all three glowing creatures! The scientists are so happy with your photos. Super submarine pilot!')]); if(inMission) glowNext(); };
  if(S.picMode){ say([N(st.say),C('3D is not available on this device, so let’s skip the drive this time.')]); if(inMission) glowNext(); return; }
  const keyBtn=(k,svg)=>`<button data-k="${k}" aria-label="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">${svg}</svg></button>`;
  openAct(`<div class="qh"><h3>Find 3 glowing creatures!</h3></div><p style="color:var(--dim);margin:4px 0 10px">Use the arrows (or keyboard arrow keys). Drive close to each glow. Found: <b id="rf">0</b> of 3</p>
    <div class="pad"><span></span>${keyBtn('f','<path d="M12 19V5M5 12l7-7 7 7"/>')}<span></span>${keyBtn('l','<path d="M19 12H5M12 5l-7 7 7 7"/>')}${keyBtn('b','<path d="M12 5v14M5 12l7 7 7-7"/>')}${keyBtn('r','<path d="M5 12h14M12 5l7 7-7 7"/>')}</div>${inMission?'':'<div class="row"><button class="btn g" id="rBack">Back to games</button></div>'}`,'mini');
  const keys=S.current().keys; $('#act').querySelectorAll('[data-k]').forEach(b=>{ const k=b.dataset.k; const on=e=>{ e.preventDefault(); keys[k]=true; }, off=()=>{ keys[k]=false; };
    b.addEventListener('pointerdown',on); b.addEventListener('pointerup',off); b.addEventListener('pointerleave',off); b.addEventListener('pointercancel',off); });
  S.onSample=(n,k)=>{ if(n<0){ say([C('Drive a bit closer first!')]); return; } const f=$('#rf'); if(f) f.textContent=n; const nm={jelly:'a glowing jellyfish',angler:'an anglerfish',lantern:'a group of lanternfish'}[k]; A.sfx('good'); if(n<3) say([C('Snap! You photographed '+nm+'. Keep looking for glows.')]); else finish(); };
  if($('#rBack')) $('#rBack').onclick=()=>{ closeAct(); goGames(); };
  say([N(st.say),C('Press the arrows to drive. Steer towards the glowing lights.')]); }
function cleanup(st){ const inMission=state.m>=0; let done=false;
  if(S.picMode){ return say([N(st.say)],()=>quiz([{q:'Which of these hurts ocean animals?',opts:['Plastic bags','Seaweed','Sand'],a:0,why:'Plastic bags can hurt animals. Turtles may think they are jellyfish.',topic:'plastic'}],{onDone:()=>{ award('Ocean Cleaner'); glowNext(); }})); }
  S.onTrash=(n,total,k)=>{ A.sfx('good'); if(n<total) say([C('You picked up '+(k==='Plastic bag'?'a plastic bag':k==='Fishing net'?'an old fishing net':'a '+k.toLowerCase())+'! '+(total-n)+' more to find.')]); else if(!done){ done=true; record('plastic',true); award('Ocean Cleaner'); A.sfx('badge'); say([C('The reef is clean! The animals are safe and happy. Thank you, Ocean Cleaner!')]); if(inMission) glowNext(); else setTools([tool('Back to games',()=>goGames())]); } };
  S.onPick=(kind,k)=>{ if(kind==='animal') say([C('That is the '+(REEF_NAME[k]||k)+'. Leave the animals alone, and find the rubbish!')]); };
  setTools([tool('Show me a hint',()=>{ const left=S.cmd('trashLeft'); say([C(left?'Look on the sand, near the corals, and floating in the water. '+left+' pieces left!':'All clean!')]); })]); say([N(st.say)]); }
function helpChoices(st){ const items=shuffle(SE.HELP); let good=0; const total=SE.HELP.filter(h=>h.good).length; let first=true;
  const render=()=>{ openAct(`<div class="qh"><button class="hear" id="hSay">${ICON.spk}</button><h3>Tap all the things that help the ocean!</h3></div><div class="ans">${items.map((h,i)=>`<button class="ab" data-i="${i}"><span>${esc(h.t)}</span></button>`).join('')}</div><div id="hWhy"></div>`);
    $('#hSay').onclick=()=>say([C('Tap all the things that help the ocean!')]);
    $('#act').querySelectorAll('.ab').forEach(b=>b.onclick=()=>{ const h=items[+b.dataset.i]; b.disabled=true;
      if(h.good){ b.classList.add('ok'); good++; A.sfx('good'); say([C('Yes! '+h.why)]); if(good===total){ record('help',first); award('Ocean Helper'); setTimeout(()=>{ $('#hWhy').innerHTML='<div class="why">You found all the ocean-helping ideas! Which one will you try this week?</div><div class="row"><button class="nav" id="hDone"><span>DONE</span></button></div>'; $('#hDone').onclick=()=>{ closeAct(); glowNext(); say([C('You are an ocean helper! Tap the big arrow.')]); }; say([C(praise()+' You found all the helpful ideas. Which one will you try this week?')]); },1200); } }
      else { b.classList.add('no'); first=false; A.sfx('try'); say([C('Oh no, that does not help. '+h.why)]); } }); };
  say([N(st.say)],()=>{}); render(); }

/* ---------------- finish mission ---------------- */
function finishMission(){ const m=M[state.m]; PR.missions[m.id]=true; if(!PR.parts.includes(m.id)) PR.parts.push(m.id); award(m.badge); save(); A.sfx('badge'); A.setMood('bright');
  const topics=[...new Set(m.steps.flatMap(s=>(s.q||[]).map(q=>q.topic)).concat(m.steps.filter(s=>s.animalStep).map(s=>s.animal)).filter(Boolean))];
  const good=topics.filter(t=>{ const r=PR.topics[t]; return r&&r.c>0&&r.c>=r.w; });
  fadeTo(()=>{ scene('trophy',{parts:PR.parts}); showScreen('#complete');
    $('#cBody').innerHTML=`<div class="kicker">MISSION ${state.m+1} COMPLETE</div><div class="big">${esc(m.badge.toUpperCase())}</div><p class="sub">New submarine part unlocked: <b>${esc(m.part)}</b></p>
      <div class="col c3" style="width:min(640px,100%)"><h3><em>✓</em>Now you can…</h3><ul>${m.outcome.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>${topics.length?`<p class="pr" style="color:var(--dim);font-size:14px">Checks answered right first time: ${good.length} of ${topics.length} topics.</p>`:''}</div>
      <div class="row" style="margin-top:18px"><button class="go" id="cNext">${state.m<M.length-1?'NEXT MISSION':'MY OCEAN'}</button><button class="btn g" id="cMap">Mission map</button></div>`;
    $('#cNext').onclick=()=>state.m<M.length-1?openMission(state.m+1):goMySpace(); $('#cMap').onclick=()=>goMap(); });
  say([N('Mission complete!'),C('You earned the '+m.badge+' badge, and a new part for your submarine: the '+m.part+'!'),C('Now you can say: '+m.outcome.join('. ')+'.')]); }

/* ---------------- FINAL CHALLENGE ---------------- */
let ch={lv:0,res:[]};
function startChallenge(){ ch={lv:0,res:[]}; PR.levels={}; save(); levelIntro(); }
const LEVEL_SCENE=[['globe',{globe:'oceans'}],['zones',{overview:true}],['reef',{}],['animal',{animal:'dolphin'}],['deep',{}]];
function levelIntro(){ const L=SE.LEVELS[ch.lv]; scene(...LEVEL_SCENE[ch.lv]); showScreen(null); $('#stepbar').classList.remove('hidden'); $('#stepTitle').textContent='Level '+(ch.lv+1)+': '+L.name; $('#stepNum').textContent=L.qs.length+' questions';
  $('#dots').innerHTML=SE.LEVELS.map((l,i)=>`<i class="${i===ch.lv?'c':i<ch.lv?'d':''}"></i>`).join(''); setTools([]); setPanel(null); $('#bNext').classList.add('hidden'); $('#bBack').classList.add('hidden');
  cinematic([{k:'LEVEL '+(ch.lv+1),h:L.name.toUpperCase()}]);
  say([N('Level '+(ch.lv+1)+'. '+L.name+'.')],()=>quiz(L.qs,{title:'Level '+(ch.lv+1),onDone:r=>{ const n=r.filter(Boolean).length, pass=n/r.length>=0.7; PR.levels[ch.lv]={c:n,t:r.length,pass}; if(pass) award('Level: '+L.name); save();
    openAct(`<div class="qh"><h3>Level ${ch.lv+1}: ${n} of ${r.length} right first time</h3></div><p>${pass?'You passed! Badge earned: '+esc(L.name)+'.':'Good try! You can practise and try this level again.'}</p><div class="row">${!pass?'<button class="btn g" id="lAgain">Try this level again</button>':''}<button class="nav" id="lNext"><span>${ch.lv<4?'NEXT LEVEL':'SEE MY REPORT'}</span></button></div>`);
    say([C(pass?praise()+' You passed level '+(ch.lv+1)+'!':'Good try! You got '+n+' right. You can practise and try again, or keep going.')]);
    if($('#lAgain')) $('#lAgain').onclick=()=>levelIntro(); $('#lNext').onclick=()=>{ closeAct(); if(ch.lv<4){ ch.lv++; levelIntro(); } else challengeReport(); }; }})); }
function topicReport(){ const T=SE.TOPICS, mastered=[], practice=[]; Object.keys(PR.topics).forEach(k=>{ const r=PR.topics[k]; (r.c>r.w&&r.c>0?mastered:practice).push(T[k]||k); }); return {mastered,practice}; }
function challengeReport(){ const all=Object.values(PR.levels), passed=SE.LEVELS.every((_,i)=>PR.levels[i]&&PR.levels[i].pass); const c=all.reduce((a,b)=>a+b.c,0), t=all.reduce((a,b)=>a+b.t,0);
  if(passed){ PR.missions.m7=true; if(!PR.parts.includes('m7')) PR.parts.push('m7'); award('Junior Ocean Scientist'); award('Ocean Champion'); save(); A.sfx('badge'); }
  const {mastered,practice}=topicReport(); const rev=[...new Set(Object.keys(PR.topics).filter(k=>{ const r=PR.topics[k]; return !(r.c>r.w&&r.c>0); }).map(k=>SE.REVISE[k]).filter(x=>x!==undefined))];
  fadeTo(()=>{ scene('trophy',{parts:PR.parts}); showScreen('#complete');
    $('#cBody').innerHTML=`<div class="kicker">OCEAN EXPLORER CHALLENGE</div><div class="big">${c} / ${t}</div><p class="sub">answers right first time</p>
    <div class="grid2" style="width:100%">${SE.LEVELS.map((l,i)=>{ const r=PR.levels[i]; return `<div class="card"><b>Level ${i+1}: ${esc(l.name)}</b><div class="${r&&r.pass?'ok':'bad'}">${r?r.c+' of '+r.t+(r.pass?' · Passed':' · Practise'):'Not tried'}</div></div>`; }).join('')}</div>
    <div class="grid2" style="width:100%;margin-top:12px"><div class="card"><b class="ok">Topics mastered</b><p>${mastered.map(esc).join(', ')||'Keep exploring!'}</p></div><div class="card"><b class="bad">Topics to practise</b><p>${practice.map(esc).join(', ')||'None. Amazing!'}</p></div></div>
    ${rev.length?`<div class="card" style="width:100%;margin-top:12px"><b>Recommended revision</b><div class="row" style="justify-content:flex-start">${rev.map(i=>`<button class="btn g" data-m="${i}">Mission ${i+1}: ${esc(M[i].title)}</button>`).join('')}</div></div>`:''}
    ${passed?`<div class="cert"><div class="kicker">CERTIFICATE OF ACHIEVEMENT</div><h3>Junior Ocean Scientist</h3><p>${esc(PR.nick||'This Ocean Explorer')} passed all five levels of the Ocean Explorer Challenge, showing understanding of the five oceans, ocean zones, coral reefs, marine animals, the deep sea and how to protect the ocean.</p><p class="pr" style="color:var(--dim)">Ocean Explorer · Concept and design by Suganti Veerapandian</p></div>`:`<div class="card" style="margin-top:12px;width:100%"><b>Certificate</b><p>Pass all five levels to earn the Junior Ocean Scientist certificate. Practise the topics above, then try again!</p></div>`}
    <div class="row" style="margin-top:18px"><button class="go" id="cMy">MY OCEAN</button>${passed?'':'<button class="btn" id="cRetry">Try the challenge again</button>'}</div>`;
    $('#cMy').onclick=goMySpace; if($('#cRetry')) $('#cRetry').onclick=startChallenge; document.querySelectorAll('#cBody [data-m]').forEach(b=>b.onclick=()=>openMission(+b.dataset.m)); });
  say(passed?[N('Challenge complete!'),C('You passed all five levels. You are a Junior Ocean Scientist! Look at your submarine. It is ready to explore!')]:[C('You finished the challenge! You got '+c+' out of '+t+' right first time.'),C('Practise the topics on your report, and try again. You can do it!')]); }

/* ---------------- GAMES & MY OCEAN ---------------- */
const GAMES=[['Five Oceans Game','globe',()=>gameStep(0,'five')],['Stack the Zones','zones',()=>gameStep(1,'build')],['Reef Explorer Test','coral',()=>gameStep(2,'find')],['Fish or Mammal?','whale',()=>gameStep(3,'sort')],['Size Lab','shark',()=>gameStep(3,'size')],
  ['Submarine Mission','sub',()=>{ state.m=-1; showScreen(null); $('#stepbar').classList.add('hidden'); fadeTo(()=>{ scene('subgame'); subGame(M[4].steps.find(s=>s.id==='sub')); }); }],
  ['Ocean Clean-Up','trash',()=>{ state.m=-1; showScreen(null); $('#stepbar').classList.add('hidden'); fadeTo(()=>{ scene('reef',{trash:true}); cleanup(M[5].steps.find(s=>s.id==='trash')); }); }],['Ocean Explorer Challenge','badge',()=>openMission(6)]];
function gameStep(mi,id){ state.m=mi; state.s=M[mi].steps.findIndex(s=>s.id===id); runStep(); }
function goGames(){ state.m=-1; fadeTo(()=>{ scene('home'); showScreen('#games'); $('#glist').innerHTML=GAMES.map((g,i)=>`<button class="mcard" data-i="${i}"><span class="n" style="background:none"><img alt="" style="width:58px;height:58px" src="${icon(g[1],116)}"></span><span><h3>${esc(g[0])}</h3></span></button>`).join('');
  $('#glist').querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{ A.sfx('tap'); GAMES[b.dataset.i][2](); }); }); say([C('Ocean games! Which one do you want to play?')]); }
function goMySpace(){ state.m=-1; fadeTo(()=>{ scene('trophy',{parts:PR.parts}); showScreen('#myspace');
  const allB=[...M.map(m=>m.badge),...SE.LEVELS.map(l=>'Level: '+l.name),'Submarine Pilot','Ocean Cleaner','Ocean Helper','Ocean Champion'];
  const stamps=[['clownfish','Clownfish',PR.steps['m3.friends']],['shark','Shark',PR.passport.shark],['whale','Blue whale',PR.passport.whale],['dolphin','Dolphin',PR.passport.dolphin],['turtle','Sea turtle',PR.passport.turtle],['octopus','Octopus',PR.passport.octopus],['jellyfish','Jellyfish',PR.passport.jellyfish],['angler','Anglerfish',PR.steps['m5.angler']]];
  $('#msBody').innerHTML=`<h3 style="margin-top:4px">My Ocean Passport</h3><div class="badges">${stamps.map(([k,n,on])=>`<div class="bdg ${on?'':'lock'}">${timg(k,128)}<span>${n}</span></div>`).join('')}</div>
    <h3>My Badges</h3><div class="badges">${allB.map(b=>`<div class="bdg ${PR.badges.includes(b)?'':'lock'}"><div class="m">${esc(b.replace('Level: ','')[0])}</div><span>${esc(b)}</span></div>`).join('')}</div>
    <h3>My Submarine</h3><p class="sub" style="margin:0">Parts unlocked: ${PR.parts.length} of 7. Finish missions to build it! Drag to spin it.</p>`; });
  say([C('This is your ocean corner! Here are your passport stickers, your badges, and your submarine. You have '+PR.parts.length+' of seven submarine parts.')]); }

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
  vs.onchange=()=>{ A.settings.voice=vs.value; s.voice=vs.value; save(); A.init(); say([N('This is the blue whale, the biggest animal that has ever lived.')]); };
  $('#vTest').onclick=()=>{ A.init(); say([N('This is the blue whale, the biggest animal that has ever lived.')]); };
  $('#tVoice').onclick=()=>{ A.init(); say([N('This is the narrator. The ocean is deep, and full of wonder.'),C('And this is me, Bubbles!')]); }; $('#sX').onclick=()=>$('#settings').classList.add('hidden'); }

/* ---------------- GROWN-UPS ---------------- */
function goAdult(){ const a=3+Math.floor(Math.random()*6), b=6+Math.floor(Math.random()*4); $('#adult').classList.remove('hidden');
  $('#adultBox').innerHTML=`<button class="btn g x" id="aX">Close</button><h2>Grown-ups only</h2><p>Please answer to continue: what is ${a} × ${b}?</p><div class="set"><input type="number" id="gAns" inputmode="numeric" aria-label="Answer"><button class="btn" id="gGo">Continue</button></div><p id="gMsg" class="bad"></p>`;
  $('#aX').onclick=()=>$('#adult').classList.add('hidden'); $('#gGo').onclick=()=>{ if(+$('#gAns').value===a*b) dashboard(); else $('#gMsg').textContent='That is not right. Please ask a grown-up.'; };
  $('#gAns').onkeydown=e=>{ if(e.key==='Enter') $('#gGo').click(); }; }
function reportText(){ const {mastered,practice}=topicReport(); const L=SE.LEVELS.map((l,i)=>{ const r=PR.levels[i]; return `  Level ${i+1} ${l.name}: ${r?r.c+'/'+r.t+(r.pass?' passed':' practise'):'not attempted'}`; }).join('\n');
  return `OCEAN EXPLORER — LEARNING PROGRESS REPORT\nLearner: ${PR.nick||'(not set)'}\nDate: ${new Date().toLocaleDateString()}\n\nMissions completed: ${M.filter(m=>PR.missions[m.id]).map(m=>m.title).join('; ')||'none yet'}\nStops explored: ${Object.keys(PR.steps).length}\nTime spent learning: ${Math.round(PR.time/60)} minutes\nNarrations played: ${PR.narr} (replays: ${PR.replays})\n\nChallenge:\n${L}\n\nTopics mastered: ${mastered.join(', ')||'—'}\nTopics to practise: ${practice.join(', ')||'—'}\nBadges: ${PR.badges.join(', ')||'—'}\n\nSuggested home activities:\n${SE.HOME_ACTIVITIES.map(x=>'  • '+x).join('\n')}\n\nOcean Explorer · Concept and design by Suganti Veerapandian`; }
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
   <h3>About the science</h3><p>Facts were checked against NOAA (Ocean Service, Ocean Explorer, Fisheries, JetStream), Woods Hole Oceanographic Institution and Smithsonian Ocean. Explanations are simplified for ages 5–7: for example, “the Moon pulls the water” simplifies tidal forces, and “salt washes out of rocks” simplifies how ocean salinity builds up. The ocean-zones picture is not to scale (the deep zones are far thicker than shown), currents are drawn as simple loops, and the tide demo is sped up. All 3D animals are stylised models built in code; the Size Lab shows them at true relative lengths.</p>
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
    $('#loadTxt').innerHTML='3D could not start on this device, so the underwater scenes will be missing. The stories, questions and games still work!<br><small style="opacity:.7">For grown-ups, reason: '+esc(why)+'</small>'; }
  S.show('home'); let pct=0; const lb=$('#loadBar'); const tick=setInterval(()=>{ pct=Math.min(100,pct+12); lb.style.width=pct+'%'; if(pct>=100){ clearInterval(tick); if(!window.SE_PICMODE) $('#loadTxt').textContent='Ready to dive!'; $('#bBegin0').classList.remove('hidden'); $('#bBegin0').focus(); } },120);
  setTimeout(()=>{ S.preloadEarth&&S.preloadEarth(); },4000);
  $('#bBegin0').onclick=()=>{ A.init(); $('#intro').remove(); intro(); }; })();
function intro(){ const skip=$('#skip'); skip.classList.remove('hidden'); let done=false, cardsDone=false, narrDone=false; scene('surface',{wind:0.3}); S.fly([0,9,34],[0,2,0],0.01); $('#labels').style.visibility='hidden';
  const end=()=>{ if(done) return; done=true; skip.classList.add('hidden'); cinematicStop(); $('#labels').style.visibility=''; goHome(); };
  const maybe=()=>{ if(cardsDone&&narrDone) setTimeout(end,600); };
  skip.onclick=()=>{ A.stop(); end(); };
  cinematic([{t:'Look out across the sea…',d:3400},{t:'Beneath the waves is a world bigger than all the land on Earth, and most of it has never been explored.',d:4400},{h:'OCEAN EXPLORER',p:'DIVE DEEP. DISCOVER MORE.',d:3600},{s:'CONCEPT AND DESIGN BY SUGANTI VEERAPANDIAN',d:3000}],()=>{ cardsDone=true; maybe(); });
  setTimeout(()=>{ if(!done) S.fly([0,3,13],[0,1,0],10); },200);
  say([N('Look out across the sea.'),N('Beneath the waves is a world bigger than all the land on Earth. Most of it has never been explored.'),N('This is your journey. Ocean Explorer.')],()=>{ narrDone=true; maybe(); });
  setTimeout(()=>{ narrDone=true; maybe(); },40000); }
}
