/* OCEAN EXPLORER — scene builders. Concept and design by Suganti Veerapandian. */
(function(){
const S=SE.three, B=S.B, _=S._;
const {T,PI,TAU,rnd,mix,clamp,col,V}=_;
const reg=(ctx,o)=>{ if(!o||!o.userData) return o; if(o.userData.anim) ctx.anims.push(o.userData.anim); if(o.userData.anims) ctx.anims.push(...o.userData.anims); return o; };
const lab=(t,a,o)=>S.label(t,a,o);
function setCam(p,t){ const cam=_.cam(), ctl=_.ctl(); cam.position.set(...p); ctl.target.set(...t); }
function shallow(g,ctx,o={}){ const sc=_.scene(); sc.background=new T.Color(o.bg||0x1288b8); sc.fog=new T.FogExp2(o.fog||0x1288b8,o.dens||0.035);
  _.gradSphere(g,o.stops||[[0,'#8ff0ff'],[0.42,'#1a9ccc'],[0.6,'#1288b8'],[1,'#032e4a']]); return _.waterLights(g,o.lights||{}); }
function swimPath(obj,ctx,c,r,sp,flat=0.6,bob=0.2){ let a=rnd()*TAU; ctx.anims.push((dt,t)=>{ a+=dt*sp; obj.position.set(c[0]+Math.cos(a)*r,c[1]+Math.sin(t*0.5)*bob,c[2]+Math.sin(a)*r*flat); const vx=-Math.sin(a)*Math.sign(sp), vz=Math.cos(a)*flat*Math.sign(sp); obj.rotation.y=Math.atan2(-vz,vx); }); }
function animalModel(k,L){ switch(k){ case 'clownfish': return _.makeFish({len:L,kind:'clown',tail:'round',h:0.27,w:0.13,freq:6}); case 'shark': return _.makeShark(L); case 'whale': return _.makeWhale(L); case 'dolphin': return _.makeDolphin(L);
  case 'turtle': return _.makeTurtle(L); case 'octopus': return _.makeOctopus(L*0.5); case 'jellyfish': return _.makeJelly(L*0.9); case 'tuna': return _.makeFish({len:L,kind:'tuna',h:0.24,w:0.16,a:1.5,b:0.7}); } return _.makeFish({len:L}); }
S.animalModel=animalModel;

/* ---------- reef building blocks ---------- */
function reefCluster(g,ctx,o={}){ const items=[]; const cols=[0xb58cff,0xff8f5a,0xffd34d,0xff5fa2,0x7fd6ff];
  const spots=o.spots||[[-6,-3],[-4.5,-5],[-2,-6],[1,-6.5],[3.5,-5.5],[6,-4],[7.5,-1.5],[-7.5,-0.5],[-5.5,1.5],[5.2,1.2],[8,2],[-8.5,2.8],[0,-8.5],[-3,-8],[4,-8.5],[9,-5],[-9,-4]];
  spots.forEach(([x,z],i)=>{ const k=i%6; let c;
    if(k===0) c=_.branchCoral(1.1+rnd()*0.6,cols[i%5]); else if(k===1) c=_.brainCoral(0.8+rnd()*0.5,[[0.55,0.7,0.35],[0.75,0.55,0.35],[0.6,0.45,0.7]][i%3]); else if(k===2) c=_.fanCoral(1.6+rnd()*0.8,['#e0457b','#a56bff','#ff8c3a'][i%3]);
    else if(k===3) c=_.tubeCoral(1+rnd()*0.5,[0xff9a3a,0xffd34d,0xff6a6a][i%3]); else if(k===4) c=_.tableCoral(1.1+rnd()*0.4,[0x8fd18a,0xd6a6ff,0xffb07a][i%3]); else c=_.branchCoral(0.9+rnd()*0.5,cols[(i+2)%5],2);
    c.position.set(x+(rnd()-0.5)*0.6,0,z+(rnd()-0.5)*0.6); c.rotation.y=rnd()*TAU; if(k===2) c.rotation.y=(rnd()-0.5)*0.6; g.add(c); reg(ctx,c); items.push(c);
    if(rnd()<0.45){ const r=_.rock(0.6+rnd()*0.6); r.position.set(x+1,-0.1,z+0.5); g.add(r); } });
  return items; }
function polyps(g,ctx){ const grp=new T.Group(); const br=new T.Mesh(new T.CylinderGeometry(0.1,0.14,1.4,12),_.smat(0xb79a72,{roughness:0.9})); br.rotation.z=0.5; br.position.y=0.5; grp.add(br);
  const cupM=_.smat(0xc9a878), tM=_.smat(0x9adf8a,{emissive:0x0c2a0c,transparent:true,opacity:0.92}), mM=_.smat(0x3a5a2a); const ps=[];
  for(let i=0;i<14;i++){ const t=(i%7)/7, sd=i<7?1:-1; const pv=new T.Group(); const yy=-0.65+t*1.3; pv.position.set(Math.sin(0.5)*-yy+0.05,0.5+Math.cos(0.5)*yy,sd*0.1); pv.rotation.x=sd*1.2; pv.rotation.z=0.5;
    const cup=new T.Mesh(new T.CylinderGeometry(0.07,0.06,0.08,10),cupM); pv.add(cup); const m=new T.Mesh(new T.SphereGeometry(0.025,6,4),mM); m.position.y=0.05; pv.add(m);
    for(let k=0;k<8;k++){ const a=k/8*TAU; const tt=new T.Mesh(new T.ConeGeometry(0.014,0.15,4),tM); tt.position.set(Math.cos(a)*0.055,0.11,Math.sin(a)*0.055); tt.rotation.set(Math.sin(a)*0.6,0,-Math.cos(a)*0.6); pv.add(tt); }
    pv.userData.ph=rnd()*TAU; grp.add(pv); ps.push(pv); }
  ctx.anims.push((dt,tm)=>ps.forEach(p=>{ p.scale.setScalar(1+0.08*Math.sin(tm*2+p.userData.ph)); })); g.add(grp); return grp; }

/* ================= HOME ================= */
B.home=(g,o,ctx)=>{ shallow(g,ctx); reg(ctx,_.sandFloor(g,70)); reg(ctx,_.lightRays(g,9,{top:10,h:14})); _.waterSurfaceBelow(g,9.5);
  reefCluster(g,ctx); const an=_.makeAnemone(1.1); an.position.set(2.6,0,-1.5); g.add(an); reg(ctx,an);
  const c1=_.makeFish({len:0.45,kind:'clown',tail:'round',h:0.34,w:0.13}); g.add(c1); reg(ctx,c1); swimPath(c1,ctx,[2.6,0.8,-1.5],0.6,0.7,1,0.1);
  reg(ctx,_.school(g,16,{kind:'yellow',len:0.4,center:[0,2.6,-2.5],radius:5,speed:0.22}));
  reg(ctx,_.school(g,22,{kind:'chromis',len:0.28,center:[-1,4.2,-5],radius:6,speed:-0.18,spread:2}));
  const tu=_.makeTurtle(1.4); g.add(tu); reg(ctx,tu); swimPath(tu,ctx,[1,3.4,-3],7,0.12,0.45,0.3);
  const sub=_.makeSub(); sub.scale.setScalar(0.75); sub.position.set(-3.2,2.6,0.5); sub.rotation.y=-0.35; g.add(sub); reg(ctx,sub);
  reg(ctx,_.particles(g,60,[20,10,12],{bubble:true,size:0.18,cy:4,vy:0.5,wobble:true,op:0.8}));
  reg(ctx,_.grassPatch(140,[10,4],0.3,0.9,[0.3,0.62,0.28])).position.set(-2,0,-1);
  setCam([0,2.2,9.5],[0,2,0]); const ctl=_.ctl(); ctl.enableZoom=false; ctl.minPolarAngle=1.25; ctl.maxPolarAngle=1.72; ctl.minAzimuthAngle=-0.6; ctl.maxAzimuthAngle=0.6;
  return {update(dt,t){ sub.position.y=2.6+Math.sin(t*0.8)*0.15; sub.rotation.z=Math.sin(t*0.6)*0.04; }, dispose(){ ctl.minAzimuthAngle=-Infinity; ctl.maxAzimuthAngle=Infinity; }}; };

/* ================= GLOBE ================= */
const D2R=PI/180;
function ll(lat,lon,r){ const ph=(90-lat)*D2R, th=(lon+180)*D2R; return new T.Vector3(-r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th)); }
function atmoGlow(r){ const m=new T.ShaderMaterial({vertexShader:`varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vN;void main(){float i=pow(0.72-dot(vN,vec3(0,0,1.)),4.0);gl_FragColor=vec4(0.35,0.65,1.0,1.)*i;}`,blending:T.AdditiveBlending,side:T.BackSide,transparent:true,depthWrite:false});
  return new T.Mesh(new T.SphereGeometry(r*1.13,48,24),m); }
let earthTex=null, texWait=null, texCbs=[];
function getEarthTex(cb){ if(earthTex&&earthTex.image) return cb(earthTex);
  const go=()=>{ if(earthTex){ if(earthTex.image) cb(earthTex); else texCbs.push(cb); return; } texCbs.push(cb); earthTex=new T.TextureLoader().load(SE.TEX.earth,t=>{ const w=texCbs; texCbs=[]; w.forEach(f=>f(t)); }); earthTex.anisotropy=4; _.keep(earthTex); };
  if(SE.TEX&&SE.TEX.earth) return go();
  if(!texWait){ texWait=[]; const s=document.createElement('script'); s.src='textures.js'; s.onload=()=>{ const w=texWait; texWait=[]; w.forEach(f=>f()); }; document.head.appendChild(s); }
  texWait.push(go); }
S.preloadEarth=()=>{ if(!(SE.TEX&&SE.TEX.earth)&&!texWait) getEarthTex(()=>{}); };
B.globe=(g,o,ctx)=>{ const sc=_.scene(); sc.background=new T.Color(0x02040c);
  const N=2500, p=new Float32Array(N*3); for(let i=0;i<N;i++){ const v=new T.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize().multiplyScalar(300); p.set([v.x,v.y,v.z],i*3); }
  const sg=new T.BufferGeometry(); sg.setAttribute('position',new T.BufferAttribute(p,3)); g.add(new T.Points(sg,new T.PointsMaterial({size:1.4,sizeAttenuation:false,color:0xdfe8ff})));
  g.add(new T.AmbientLight(0x8899bb,0.45)); const d=new T.DirectionalLight(0xfff4e6,1.15); d.position.set(6,3,8); g.add(d);
  const R0=4; const em=new T.MeshPhongMaterial({color:0x2a6fd6,specular:0x334455,shininess:18,emissive:0x0a1020}); const earth=new T.Mesh(new T.SphereGeometry(R0,64,32),em); g.add(earth); g.add(atmoGlow(R0));
  getEarthTex(t=>{ em.map=t; em.color.set(0xffffff); em.needsUpdate=true; });
  earth.rotation.y=-0.6; let spin=0.05; const mode=o.globe||'plain'; const labels={};
  if(mode==='oceans'){ SE.OCEAN_ORDER.forEach(k=>{ const oc=SE.OCEANS[k]; const a=new T.Object3D(); a.position.copy(ll(oc.lat,oc.lon,R0*1.02)); earth.add(a); labels[k]=lab(oc.name,a,{cls:'ocean',occ:earth,onClick:()=>S.onPick('ocean',k)}); labels[k].el.style.borderColor=oc.color; }); }
  if(mode==='plain'){ const a=new T.Object3D(); a.position.copy(ll(-5,-140,R0*1.02)); earth.add(a); lab('Ocean',a,{cls:'big',occ:earth}); const b=new T.Object3D(); b.position.copy(ll(8,20,R0*1.02)); earth.add(b); lab('Land',b,{occ:earth}); const c=new T.Object3D(); c.position.copy(ll(-15,-30,R0*1.02)); earth.add(c); lab('Ocean',c,{occ:earth}); lab('About 7 out of every 10 parts of Earth’s surface are ocean',new T.Vector3(0,-5.4,0),{cls:'note'}); }
  if(mode==='currents'){ const gyres=[[32,-165,22,-1],[-30,-120,24,1],[30,-45,17,-1],[-28,-18,15,1],[-28,78,17,1]]; const arrows=[];
    const warm=new T.MeshBasicMaterial({color:0xff6a3a}), cold=new T.MeshBasicMaterial({color:0x5fb4ff}); const cg=new T.ConeGeometry(0.09,0.32,8);
    gyres.forEach(([la,lo,rr,dir])=>{ for(let i=0;i<10;i++){ const m=new T.Mesh(cg,warm); earth.add(m); arrows.push({m,a:i/10*TAU,la,lo,rr,dir,ring:false}); } });
    for(let i=0;i<22;i++){ const m=new T.Mesh(cg,cold); earth.add(m); arrows.push({m,a:i/22*TAU,la:-58,lo:0,rr:0,dir:1,ring:true}); }
    const pos=(A,a)=>A.ring?ll(A.la+Math.sin(a*3)*3,a/D2R-180,R0*1.025):ll(A.la+A.rr*Math.sin(a)*0.75,A.lo+A.rr*Math.cos(a)/Math.cos(A.la*D2R),R0*1.025);
    const up=new T.Vector3(0,1,0);
    ctx.anims.push((dt)=>{ arrows.forEach(A=>{ A.a+=dt*0.12*A.dir*(A.ring?0.5:1); const p0=pos(A,A.a), p1=pos(A,A.a+0.05*A.dir); A.m.position.copy(p0); const tg=p1.sub(p0).normalize(); A.m.quaternion.setFromUnitVectors(up,tg); if(!A.ring) A.m.material=Math.cos(A.a)<0?warm:cold; }); });
    lab('Red arrows: warm currents. Blue arrows: cold currents. Drawn simply.',new T.Vector3(0,-5.4,0),{cls:'note'}); }
  setCam([0,2.5,12.5],[0,0,0]); const ctl=_.ctl(); ctl.minDistance=6.5; ctl.maxDistance=30;
  return {update(dt){ earth.rotation.y+=dt*spin; },
    focus(k){ spin=0; Object.values(labels).forEach(L=>L.el.classList.remove('hl')); const L=labels[k]; if(!L) return; L.el.classList.add('hl'); const w=new T.Vector3(); L.anchor.getWorldPosition(w); const dir=w.normalize(); S.fly(dir.clone().multiplyScalar(12).add(new T.Vector3(0,dir.y>0.8?-2:dir.y<-0.8?2:1.5,0)),[0,0,0],1.8); },
    spin(on){ spin=on?0.05:0; }}; };

/* ================= SURFACE (waves) ================= */
B.surface=(g,o,ctx)=>{ const sc=_.scene(); sc.background=new T.Color(0xbfe6ff); sc.fog=new T.FogExp2(0xa9d8f5,0.009);
  _.gradSphere(g,[[0,'#1f6fd0'],[0.45,'#8fd0ff'],[0.5,'#e6f6ff'],[1,'#0b3e70']]);
  g.add(new T.HemisphereLight(0xcfeeff,0x0a3050,0.65)); const d=new T.DirectionalLight(0xfff2d6,1.1); d.position.set(-20,18,-30); g.add(d);
  const sun=_.glow('rgba(255,255,240,1)','rgba(255,220,140,0.5)',26); sun.position.set(-60,40,-90); g.add(sun);
  const W=180, seg=Math.round(80*_.Q.count)+20; const geo=new T.PlaneGeometry(W,W,seg,seg); geo.rotateX(-PI/2); const base=Float32Array.from(geo.attributes.position.array);
  const water=new T.Mesh(geo,new T.MeshPhongMaterial({color:0x0b5590,specular:0x4a7aa0,shininess:110})); g.add(water);
  const boat=_.makeBoat(); boat.scale.setScalar(0.8); g.add(boat);
  const clouds=[]; for(let i=0;i<9;i++){ const c=_.glow('rgba(255,255,255,0.95)','rgba(255,255,255,0.5)',14+rnd()*12); c.material.blending=T.NormalBlending; c.position.set((rnd()-0.5)*160,18+rnd()*14,-40-rnd()*60); c.scale.y*=0.45; g.add(c); clouds.push(c); }
  let wind=o.wind!==undefined?o.wind:0.35, A=0.1+wind*1.3; const wl=lab('',new T.Vector3(0,7.5,0),{cls:'big'});
  const H=(x,z,t)=>A*(Math.sin(x*0.22+t*1.1)+0.6*Math.sin(z*0.3+x*0.1+t*0.9)+0.25*Math.sin((x*0.6+z*0.8)*0.9+t*2.1))+0.04*Math.sin(x*2+t*3)*(0.3+wind);
  let vap=null; if(o.mode==='salty'){ vap=_.particles(g,140,[30,8,16],{cy:4,vy:0.6,size:0.25,op:0.35,color:0xffffff}); reg(ctx,vap); lab('Water floats up into the air as vapour',new T.Vector3(-4,5.5,-2),{cls:'note'}); lab('The salt stays in the sea',new T.Vector3(4,1.2,3),{cls:'note'}); }
  if(o.mode==='blue'){ lab('Deep water soaks up red and yellow light',new T.Vector3(-5,4,0),{cls:'note'}); lab('Blue light bounces back to our eyes',new T.Vector3(5,6,-4),{cls:'note'}); }
  const setW=v=>{ wind=v; wl.el.textContent=v<0.2?'Wind: very gentle':v<0.45?'Wind: gentle':v<0.75?'Wind: strong':'Wind: very strong!'; if(o.mode!=='waves') wl.hide=true; }; setW(wind);
  setCam([0,5,18],[0,1.5,0]); const ctl=_.ctl(); ctl.maxPolarAngle=1.45; ctl.minDistance=7; ctl.maxDistance=45;
  return {update(dt,t){ A+=(0.1+wind*1.3-A)*Math.min(1,dt*1.5); const p=geo.attributes.position.array; for(let i=0;i<p.length;i+=3){ p[i+1]=H(base[i],base[i+2],t); } geo.attributes.position.needsUpdate=true; geo.computeVertexNormals();
      const y0=H(0,0,t), yx=H(1,0,t), yz=H(0,1,t); boat.position.y=y0-0.25; boat.rotation.z=Math.atan(yx-y0)*0.8; boat.rotation.x=-Math.atan(yz-y0)*0.8;
      clouds.forEach(c=>{ c.position.x+=dt*(0.5+wind*6); if(c.position.x>90) c.position.x=-90; }); },
    setWind:setW, wind:()=>wind}; };

/* ================= TIDES ================= */
B.tides=(g,o,ctx)=>{ const sc=_.scene(); sc.background=new T.Color(0x8fd4ff);
  g.add(new T.HemisphereLight(0xffffff,0x6a5a3a,0.8)); const d=new T.DirectionalLight(0xfff2d6,0.9); d.position.set(5,10,8); g.add(d);
  const sand=new T.Mesh(new T.BoxGeometry(36,4,12),_.smat(0xe6cf98,{roughness:1})); sand.rotation.z=0.14; sand.position.set(2,-3.2,0); g.add(sand);
  const wet=new T.Mesh(new T.BoxGeometry(36,0.05,12.02),_.smat(0xb49a64,{roughness:0.6})); wet.rotation.z=0.14; wet.position.set(2,-1.18,0); g.add(wet);
  const water=new T.Mesh(new T.BoxGeometry(30,1,12.2),new T.MeshStandardMaterial({color:0x1d84c8,transparent:true,opacity:0.82,roughness:0.15,metalness:0.1})); g.add(water);
  const foam=new T.Mesh(new T.BoxGeometry(30,0.06,12.25),new T.MeshBasicMaterial({color:0xdff6ff,transparent:true,opacity:0.7})); g.add(foam);
  const um=new T.Group(); const pole=new T.Mesh(new T.CylinderGeometry(0.05,0.05,3,8),_.smat(0xffffff)); pole.position.y=1.5; um.add(pole); const top=new T.Mesh(new T.ConeGeometry(1.6,0.7,12),_.smat(0xff4f6a)); top.position.y=3; um.add(top); um.position.set(12,0.15,-2); g.add(um);
  const pool=_.rock(0.9,0x7a7266); pool.position.set(4,-0.55,1.5); g.add(pool); const crab=new T.Mesh(new T.SphereGeometry(0.25,12,8),_.smat(0xe2502e)); crab.scale.set(1.3,0.6,1); crab.position.set(5.2,-0.35,2.5); g.add(crab);
  const st=_.makeStarfish(0.3); st.position.set(2.5,-0.6,3); g.add(st);
  const moon=_.glow('rgba(255,255,245,1)','rgba(220,230,255,0.4)',4); g.add(moon); const sunS=_.glow('rgba(255,255,230,1)','rgba(255,210,120,0.5)',7); g.add(sunS);
  const big=lab('',new T.Vector3(-4,6.5,0),{cls:'big'}), tl=lab('',new T.Vector3(-4,5.2,0),{cls:'small'}); lab('Moon',moon,{off:1.6,cls:'small'}); lab('Sped up: real tides take about 6 hours to go from high to low.',new T.Vector3(0,-5.2,0),{cls:'note'});
  let v=o.v||0.25, play=false, prevLevel=null;
  const day=new T.Color(0x8fd4ff), night=new T.Color(0x0b1840);
  const set=x=>{ v=((x%1)+1)%1; const tide=Math.cos(v*4*PI); const level=mix(-1.9,0.5,(tide+1)/2); water.scale.y=level+5; water.position.set(-8,(level-5)/2,0); foam.position.set(-8,level+0.01,0);
    const ma=v*TAU+PI/2; moon.position.set(Math.cos(ma)*16,Math.sin(ma)*9+3,-10); moon.visible=moon.position.y>-1; const sa=(v-0.25)*TAU; sunS.position.set(-Math.cos(sa)*18,Math.sin(sa)*10+2,-12); sunS.visible=sunS.position.y>-1;
    const dl=clamp(Math.sin(sa)*2+0.5); sc.background.copy(night).lerp(day,dl);
    const hr=Math.floor(v*24), h12=(hr%12)||12; tl.el.textContent='Time: '+h12+(hr<12?' am':' pm');
    const rising=prevLevel!==null&&level>prevLevel; big.el.textContent=tide>0.85?'High tide':tide<-0.85?'Low tide':(prevLevel===null?(Math.sin(v*4*PI)<0?'Tide coming in':'Tide going out'):(rising?'Tide coming in':'Tide going out')); prevLevel=level; };
  set(v); setCam([0,2,20],[0,0.5,0]); const ctl=_.ctl(); ctl.minDistance=10; ctl.maxDistance=35; ctl.minAzimuthAngle=-0.7; ctl.maxAzimuthAngle=0.7; ctl.maxPolarAngle=1.7;
  return {update(dt){ if(play) set(v+dt*0.03); }, set, play(){ play=!play; return play; }, value:()=>v, dispose(){ ctl.minAzimuthAngle=-Infinity; ctl.maxAzimuthAngle=Infinity; }}; };

/* ================= OCEAN ZONES ================= */
const ZH=[6,8,10,8,9], ZTOP=[0,-6,-14,-24,-32], ZBOT=-41, ZM=[0,200,1000,4000,6000,11000];
function depthAt(y){ const b=[0,-6,-14,-24,-32,-41]; if(y>=0) return 0; for(let i=0;i<5;i++){ if(y>=b[i+1]) return Math.round(mix(ZM[i],ZM[i+1],(b[i]-y)/(b[i]-b[i+1]))); } return 11000; }
S.depthAt=depthAt;
B.zones=(g,o,ctx)=>{ const sc=_.scene(); sc.background=new T.Color(0x5ec8ef); _.gradSphere(g,[[0,'#bdefff'],[0.48,'#5ec8ef'],[0.52,'#0b3d6e'],[1,'#000308']]);
  const hemi=new T.HemisphereLight(0xcff6ff,0x0a1530,0.9); g.add(hemi); const dl=new T.DirectionalLight(0xffffff,0.8); dl.position.set(3,20,10); g.add(dl); g.add(new T.AmbientLight(0x6688aa,0.25));
  const W=16, Dp=6, bands=[], zoneObjs=[[],[],[],[],[]], zoneLabels=[[],[],[],[],[]];
  SE.ZONES.forEach((z,i)=>{ const w=i===4?5:W; const m=new T.Mesh(new T.BoxGeometry(w,ZH[i],Dp),new T.MeshStandardMaterial({color:col(z.color),transparent:true,opacity:i<2?0.42:0.6,roughness:0.9,depthWrite:false,emissive:col(z.color).multiplyScalar(i===0?0.35:0.15)}));
    m.position.set(0,ZTOP[i]-ZH[i]/2,0); g.add(m); const e=new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:0xbfe8ff,transparent:true,opacity:0.35})); m.add(e); bands.push(m);
    lab(z.name,new T.Vector3(-W/2-0.4,ZTOP[i]-ZH[i]/2,Dp/2),{cls:'zl',onClick:()=>S.onPick('zone',i)}); });
  ZM.forEach((m,i)=>{ const y=i<5?ZTOP[i]:ZBOT; lab(m.toLocaleString('en-GB')+' m',new T.Vector3(i===5?3:W/2+0.3,y,Dp/2),{cls:'small dm'}); });
  const surf=new T.Mesh(new T.PlaneGeometry(W+6,Dp+6),new T.MeshBasicMaterial({color:0xc8f6ff,transparent:true,opacity:0.6,side:T.DoubleSide})); surf.rotation.x=-PI/2; surf.position.y=0.02; g.add(surf);
  const floorM=_.smat(0x2b241e,{roughness:1,flatShading:true}); const ledges=[];
  [-1,1].forEach(sd=>{ const l=new T.Mesh(new T.BoxGeometry(5.5,9,Dp),floorM); l.position.set(sd*(2.5+2.75),ZTOP[4]-4.5,0); g.add(l); ledges.push(l); for(let k=0;k<4;k++){ const r=_.rock(0.5+rnd()*0.6,0x3a3128); r.position.set(sd*(3+rnd()*4.5),ZTOP[4]+0.1,(rnd()-0.5)*4); g.add(r); ledges.push(r); } });
  reg(ctx,_.lightRays(g,6,{top:0,h:7,spread:12,op:0.14}));
  const put=(i,obj,x,y,z,s=1,name)=>{ obj.position.set(x,y,z); obj.scale.setScalar(s); g.add(obj); reg(ctx,obj); zoneObjs[i].push(obj); if(name){ const L=lab(name,obj,{off:0.9*s+0.4,cls:'small'}); L.hide=true; zoneLabels[i].push(L); } return obj; };
  const sp=_.particles(g,120,[14,5,5],{cy:-2.8,vy:0.05,size:0.12,color:0x9cff7a,add:true,op:0.8}); reg(ctx,sp); zoneObjs[0].push(sp);
  put(0,_.makeDolphin(2.4),-4.2,-2.2,0.6,1,'Dolphin'); const tu=put(0,_.makeTurtle(1.2),3.6,-4,0.8,1,'Sea turtle'); tu.rotation.y=PI;
  const sch=_.school(g,10,{kind:'yellow',len:0.3,center:[0.5,-1.8,0],radius:2,speed:0.3,spread:0.9}); reg(ctx,sch); zoneObjs[0].push(sch);
  put(1,_.makeJelly(0.9,{color:0xd0c0ff}),-4,-9,0.5,1,'Jellyfish');
  const ls=_.school(g,7,{kind:'lantern',len:0.45,glowDots:true,center:[3,-10.5,0],radius:1.6,speed:0.25,spread:0.8}); reg(ctx,ls); zoneObjs[1].push(ls); const la=new T.Object3D(); la.position.set(3,-9.6,0); g.add(la); const ll2=lab('Lanternfish',la,{cls:'small'}); ll2.hide=true; zoneLabels[1].push(ll2); zoneObjs[1].push(la);
  put(2,_.makeAngler(1.4),-3.6,-19,0.6,1,'Anglerfish'); const sq=put(2,_.makeSquid(4),3.8,-18,0,1,'Giant squid'); sq.rotation.y=PI;
  put(3,_.seaCucumber(0.9),-5,ZTOP[4]+0.15,0.6,1,'Sea cucumber'); put(3,_.makeFish({len:0.9,kind:'tripod',legs:true,freq:2}),5,ZTOP[4]+0.85,0.4,1,'Tripod fish');
  put(4,_.makeFish({len:0.8,kind:'snail',tail:'round',h:0.3,w:0.18,freq:3}),0.2,-37,0.6,1,'Snailfish'); const tlab=new T.Object3D(); tlab.position.set(0,-40,Dp/2); g.add(tlab); const tL=lab('Mariana Trench: about 11,000 m deep',tlab,{cls:'note'}); tL.hide=true; zoneLabels[4].push(tL); zoneObjs[4].push(tlab);
  const sub=_.makeSub(); sub.scale.setScalar(0.6); sub.position.set(0,0.6,2.2); g.add(sub); reg(ctx,sub); const dL=lab('0 m',sub,{off:1.2,cls:'big'});
  const arrows=new T.Group(); for(let i=0;i<10;i++){ const a=_.arrow(0.8,0xff7a5a); const ang=i/10*TAU; a.position.set(Math.cos(ang)*1.9,Math.sin(ang)*1.3,0); a.rotation.z=ang+PI/2; arrows.add(a); } arrows.visible=false; sub.add(arrows);
  const c0=new T.Color(0x5ec8ef), c1=new T.Color(0x0b2a55), c2=new T.Color(0x000206);
  let diving=null, follow=false;
  const ov=()=>{ dL.hide=true; S.fly([0,-18,58],[0,-19,0],2); };
  const cam=_.cam(), ctl=_.ctl(); setCam([0,-2,18],[0,-3,0]); ctl.minDistance=6; ctl.maxDistance=90;
  if(o.overview){ setCam([0,-18,58],[0,-19,0]); dL.hide=true; }
  const showLabels=i=>zoneLabels.forEach((ls,j)=>ls.forEach(L=>L.hide=j!==i));
  const api={update(dt){ const y=cam.position.y; const t=clamp(-y/14), t2=clamp((-y-14)/20); sc.background.copy(c0).lerp(c1,t).lerp(c2,t2); hemi.intensity=mix(0.9,0.18,clamp(-y/24)); dl.intensity=mix(0.8,0.05,clamp(-y/14));
      dL.el.textContent=depthAt(sub.position.y).toLocaleString('en-GB')+' m deep';
      if(arrows.visible){ const k=0.25+0.9*clamp(-sub.position.y/38); arrows.scale.setScalar(k); }
      if(follow){ cam.position.set(0,sub.position.y+1.2,15); ctl.target.set(0,sub.position.y,0); } },
    dive(onZone,done){ dL.hide=false; follow=true; let lastZ=-1; const y0=sub.position.y, y1=-38.5, d=S.reduced?6:24; S.tween(d,k=>{ sub.position.y=mix(y0,y1,k); let z=0; for(let i=0;i<5;i++) if(sub.position.y<ZTOP[i]) z=i; if(z!==lastZ){ lastZ=z; showLabels(z); onZone&&onZone(z); } },()=>{ follow=false; done&&done(); }); },
    zoom(i,done){ dL.hide=false; follow=false; const yc=ZTOP[i]-ZH[i]/2; showLabels(i); S.tween(1.6,k=>{ sub.position.y=mix(sub.position.y,yc+ZH[i]*0.35,k); }); S.fly([0,yc+1,i===4?14:17],[0,yc,0],1.8,done); },
    pressure(on){ arrows.visible=on!==false; return arrows.visible; },
    overview:ov,
    hideAllForBuild(){ bands.forEach(b=>b.visible=false); zoneObjs.forEach(a=>a.forEach(o=>o.visible=false)); ledges.forEach(l=>l.visible=false); sub.visible=false; ov(); },
    placeZone(i){ const b=bands[i]; b.visible=true; b.scale.set(1,0.01,1); S.tween(0.7,k=>b.scale.set(1,Math.max(0.01,k),1)); zoneObjs[i].forEach(o=>o.visible=true); if(i===4) ledges.forEach(l=>l.visible=true); },
    showAll(){ bands.forEach(b=>{ b.visible=true; b.scale.set(1,1,1); }); zoneObjs.forEach(a=>a.forEach(o=>o.visible=true)); ledges.forEach(l=>l.visible=true); sub.visible=true; },
    sub:()=>sub};
  if(o.zone!==undefined){ const yc=ZTOP[o.zone]-ZH[o.zone]/2; sub.position.y=yc+ZH[o.zone]*0.35; setCam([0,yc+1,o.zone===4?14:17],[0,yc,0]); showLabels(o.zone); }
  return api; };

/* ================= CORAL REEF ================= */
B.reef=(g,o,ctx)=>{ shallow(g,ctx); reg(ctx,_.sandFloor(g,70)); reg(ctx,_.lightRays(g,9,{top:10,h:14})); _.waterSurfaceBelow(g,9.5);
  reefCluster(g,ctx); const L={}; const named={};
  const pick=k=>()=>S.onPick('animal',k);
  const an=_.makeAnemone(1.2); an.position.set(1.8,0,0.6); g.add(an); reg(ctx,an); _.tappable(an,pick('anemone')); named.anemone=an;
  const cf=[]; for(let i=0;i<2;i++){ const c=_.makeFish({len:0.42,kind:'clown',tail:'round',h:0.34,w:0.13}); g.add(c); reg(ctx,c); swimPath(c,ctx,[1.8,0.85+i*0.25,0.6],0.55+i*0.2,0.6+i*0.2,1,0.08); _.tappable(c,pick('clownfish')); cf.push(c); } named.clownfish=cf[0];
  const tu=_.makeTurtle(1.5); g.add(tu); reg(ctx,tu); swimPath(tu,ctx,[0,2.8,-1.5],5.5,0.13,0.5,0.25); _.tappable(tu,pick('turtle')); named.turtle=tu;
  const st=_.makeStarfish(0.38,0xff5a2a); st.position.set(-1.5,0.1,2.6); st.rotation.y=0.4; g.add(st); _.tappable(st,pick('starfish')); named.starfish=st;
  const rk=_.rock(1.1,0x6a6458,7); rk.position.set(-3.8,0,0); g.add(rk); const oc=_.makeOctopus(0.9); oc.position.set(-3.8,0.55,0); oc.rotation.y=0.6; g.add(oc); reg(ctx,oc); _.tappable(oc,pick('octopus')); named.octopus=oc;
  const sch=_.school(g,14,{kind:'blue',len:0.42,center:[0.5,3.2,-3],radius:4.2,speed:0.2,fin:0xffd21a}); reg(ctx,sch); _.tappable(sch,pick('fish')); named.fish=sch.children[0];
  reg(ctx,_.school(g,18,{kind:'yellow',len:0.3,center:[-2,4.5,-5],radius:5,speed:-0.16,spread:2}));
  const big=_.branchCoral(1.5,0xff8f5a); big.position.set(4.2,0,-1.5); g.add(big); _.tappable(big,pick('coral')); named.coral=big;
  reg(ctx,_.grassPatch(120,[6,3],0.3,0.8,[0.3,0.62,0.28])).position.set(-3,0,3);
  reg(ctx,_.particles(g,50,[20,10,12],{bubble:true,size:0.16,cy:4,vy:0.5,wobble:true,op:0.75}));
  const names={clownfish:'Clownfish',anemone:'Sea anemone',turtle:'Sea turtle',starfish:'Starfish',octopus:'Octopus',fish:'Blue tang fish',coral:'Coral'};
  Object.keys(names).forEach(k=>{ L[k]=lab(names[k],named[k],{off:k==='turtle'?1:k==='coral'?2.4:0.6,cls:'small',onClick:pick(k)}); });
  let pol=null; if(o.focus==='coral'){ pol=polyps(g,ctx); pol.position.set(3.2,0.2,2.6); lab('Coral polyps, magnified',pol,{off:1.4,cls:'small'}); }
  const trash=[]; let found=0;
  if(o.trash){ const spots=[[2.4,2.4,1.2],[-1.4,0.12,3.2],[3.4,0.15,-0.5],[0.4,0.06,2.8],[-3.4,1.3,-1.2],[-5.2,0.2,1.8]];
    SE.TRASH.forEach((k,i)=>{ const t=_.makeTrash(k); const s=spots[i]; t.position.set(...s); g.add(t); trash.push(t); const ph=rnd()*TAU;
      if(s[1]>1) ctx.anims.push((dt,tt)=>{ if(t.parent) t.position.y=s[1]+Math.sin(tt*0.8+ph)*0.15; t.rotation.y+=dt*0.2; });
      _.tappable(t,()=>{ if(t.userData.gone) return; t.userData.gone=true; found++; const p0=t.position.clone(); S.tween(0.8,k2=>{ t.position.set(p0.x,p0.y+k2*3,p0.z); t.scale.setScalar(1-k2); },()=>{ t.visible=false; }); S.onTrash(found,trash.length,k); }); });
    Object.values(L).forEach(l=>l.hide=true); }
  setCam([0,3,10.5],[0,1.2,0]); const ctl=_.ctl(); ctl.minDistance=3; ctl.maxDistance=20; ctl.maxPolarAngle=1.62;
  const focusPos={anemone:[[3.6,1.6,3.4],[1.8,0.6,0.6]],coral:[[3.4,0.95,3.75],[3.15,0.55,2.6]],octopus:[[-2,1.6,3],[-3.8,0.6,0]],starfish:[[-0.6,1.6,4.4],[-1.5,0.2,2.6]]};
  if(o.focus&&focusPos[o.focus]){ const f=focusPos[o.focus]; setCam(f[0],f[1]); }
  return {labels(on){ Object.values(L).forEach(l=>l.hide=!on); }, focus(k){ const f=focusPos[k]; if(f) S.fly(f[0],f[1],1.8); else if(named[k]){ const w=new T.Vector3(); named[k].getWorldPosition(w); S.fly([w.x+2,w.y+1.2,w.z+3.5],[w.x,w.y,w.z],1.8); } },
    overview(){ S.fly([0,3,10.5],[0,1.2,0],1.6); }, trashLeft:()=>trash.length-found}; };

/* ================= KELP FOREST ================= */
B.kelp=(g,o,ctx)=>{ shallow(g,ctx,{dens:0.04,stops:[[0,'#a6f5e0'],[0.42,'#2aa79a'],[0.6,'#167d8a'],[1,'#03293a']],fog:0x167d8a,bg:0x167d8a}); reg(ctx,_.sandFloor(g,70,{color:0xcdbb8a})); reg(ctx,_.lightRays(g,10,{top:13,h:16,color:0xd8ffd0}));
  _.waterSurfaceBelow(g,13);
  for(let i=0;i<26;i++){ const a=rnd()*TAU, r=4+rnd()*10; let x=Math.cos(a)*r, z=Math.sin(a)*r-3; if(z>2&&Math.abs(x)<4) z-=6; const k=_.kelpPlant(8+rnd()*5); k.position.set(x,0,z); g.add(k); reg(ctx,k); const rk=_.rock(0.5,0x5a5a50); rk.position.set(x,-0.1,z); g.add(rk); }
  const gp=_.grassPatch(320,[9,5],0.4,1.2,[0.25,0.6,0.25],{w:0.06}); gp.position.set(1,0,2); g.add(gp); reg(ctx,gp);
  const tu=_.makeTurtle(1.3); tu.position.set(2.2,0.6,2.2); tu.rotation.y=2.6; g.add(tu); reg(ctx,tu);
  reg(ctx,_.school(g,18,{kind:'silver',len:0.35,center:[-1,4,-2],radius:4,speed:0.25,spread:1.6}));
  const ka=new T.Object3D(); ka.position.set(-4.5,6.5,-3); g.add(ka); lab('Kelp: a giant seaweed',ka,{cls:'small'}); lab('Seagrass meadow',new T.Vector3(-1,1.4,3),{cls:'small'}); lab('Green sea turtle',tu,{off:0.8,cls:'small'});
  reg(ctx,_.particles(g,40,[20,12,12],{bubble:true,size:0.15,cy:5,vy:0.45,wobble:true,op:0.7}));
  setCam([0,3.2,11],[0,3,0]); const ctl=_.ctl(); ctl.minDistance=4; ctl.maxDistance=22; ctl.maxPolarAngle=1.65; return {}; };

/* ================= PLANKTON (magnified) ================= */
B.plankton=(g,o,ctx)=>{ shallow(g,ctx,{dens:0.06,stops:[[0,'#bfffe6'],[0.5,'#1f8f7a'],[1,'#03291f']],fog:0x0f5f52,bg:0x0f5f52,lights:{hemi:0.9}}); reg(ctx,_.lightRays(g,8,{top:8,h:14,color:0xe8ffd0,op:0.1}));
  const ps=[]; for(let i=0;i<Math.round(70*_.Q.count);i++){ const p=_.phyto(0.18+rnd()*0.25); p.position.set((rnd()-0.5)*16,(rnd()-0.5)*8,(rnd()-0.5)*10-2); p.rotation.set(rnd()*TAU,rnd()*TAU,0); p.userData.v=new T.Vector3((rnd()-0.5)*0.2,(rnd()-0.5)*0.1,(rnd()-0.5)*0.1); g.add(p); ps.push(p); }
  ctx.anims.push((dt)=>ps.forEach(p=>{ p.position.addScaledVector(p.userData.v,dt); p.rotation.x+=dt*0.2; p.rotation.y+=dt*0.15; if(Math.abs(p.position.x)>9) p.userData.v.x*=-1; if(Math.abs(p.position.y)>4.5) p.userData.v.y*=-1; }));
  reg(ctx,_.particles(g,90,[16,9,10],{size:0.08,vy:0.4,op:0.9,color:0xffffff,cy:0}));
  lab('Phytoplankton, magnified many times',new T.Vector3(0,3.6,0),{cls:'note'}); lab('The tiny bubbles are oxygen',new T.Vector3(3,-3.6,1),{cls:'small'});
  setCam([0,0,8],[0,0,0]); const ctl=_.ctl(); ctl.minDistance=3; ctl.maxDistance=16; return {}; };

/* ================= ANIMAL SHOWCASE ================= */
const PARTS={shark:[['Gill slits',[0.24,0.02,0.45]],['Dorsal fin',[0.02,0.2,0]],['Tail',[-0.52,0.15,0]]],
  whale:[['Blowhole',[0.36,0.1,0]],['Flipper',[0.18,-0.1,0.2]],['Tail flukes',[-0.52,0,0]]],
  dolphin:[['Blowhole',[0.3,0.13,0]],['Dorsal fin',[0,0.22,0]],['Flukes',[-0.5,0,0]]],
  turtle:[['Hard shell',[0,0.32,0]],['Flipper',[0.3,0,0.55]],['Head',[0.68,0.08,0]]],
  octopus:[['Eye',[0.13,0.3,0.15]],['Arms with suckers',[0.42,0.02,0.32]],['Head',[-0.08,0.75,0]]],
  jellyfish:[['Bell',[0,0.28,0]],['Tentacles: they sting!',[0.3,-1.2,0]]],
  clownfish:[['Mouth: water goes in',[0.52,0.02,0]],['Gills: take oxygen out of the water',[0.18,0.12,0.2]],['Water goes out here',[0.1,-0.25,0.25]]]};
B.animal=(g,o,ctx)=>{ const k=o.animal||'shark'; shallow(g,ctx,{dens:0.03}); reg(ctx,_.sandFloor(g,40)); reg(ctx,_.lightRays(g,7,{top:10,h:14}));
  reg(ctx,_.particles(g,40,[16,10,10],{bubble:true,size:0.15,cy:4,vy:0.4,wobble:true,op:0.7}));
  const L=k==='jellyfish'?2.4:k==='octopus'?5.4:k==='turtle'?3.6:k==='clownfish'?5:5.6; const m=animalModel(k,L); const holder=new T.Group(); holder.add(m); holder.position.y=k==='octopus'?0.6:k==='jellyfish'?3.6:2.6; g.add(holder); reg(ctx,m);
  if(k==='octopus'){ const r=_.rock(2.2,0x6a6458,4); r.position.set(0,-0.6,0); g.add(r); holder.position.y=0.8; }
  (PARTS[k]||[]).forEach(([t,p])=>{ const a=new T.Object3D(); a.position.set(p[0]*L,p[1]*L,p[2]*L); m.add(a); lab(t,a,{cls:'small part'}); });
  let turn=k!=='clownfish', gillPts=null; const fx=[];
  if(o.gills||k==='clownfish'){ const h=m.userData.h||L*0.34*0.5; const gm=new T.MeshStandardMaterial({color:0xe0303a,emissive:0x400000,roughness:0.4});
    for(let i=0;i<4;i++){ const arc=new T.Mesh(new T.TorusGeometry(h*(0.55-i*0.07),L*0.008,6,20,PI*0.9),gm); arc.position.set(L*(0.2-i*0.022),-h*0.05,L*0.072); arc.rotation.z=PI*0.55; m.add(arc); }
    const cover=_.finMesh([[0,0.9],[0.12,0.3],[0.1,-0.5],[-0.05,-0.8],[-0.02,0.6]].map(q=>[q[0]*L,q[1]*h]),0xff8a2a,{op:0.55}); cover.position.set(L*0.17,0,L*0.078); m.add(cover); fx.push((dt,t)=>{ cover.rotation.y=-0.25-0.25*Math.max(0,Math.sin(t*2.4)); });
    const path=new T.CatmullRomCurve3([new T.Vector3(L*0.95,0,0),new T.Vector3(L*0.55,0,0),new T.Vector3(L*0.32,0,L*0.03),new T.Vector3(L*0.18,-h*0.1,L*0.09),new T.Vector3(L*0.02,-h*0.2,L*0.35),new T.Vector3(-L*0.2,-h*0.1,L*0.6)]);
    const n=60, pp=new Float32Array(n*3), cc=new Float32Array(n*3), tt=[]; for(let i=0;i<n;i++) tt.push(i/n);
    const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pp,3)); geo.setAttribute('color',new T.BufferAttribute(cc,3));
    gillPts=new T.Points(geo,new T.PointsMaterial({size:0.22,map:_.bubbleTex(),vertexColors:true,transparent:true,depthWrite:false})); m.add(gillPts); const v=new T.Vector3();
    fx.push((dt)=>{ for(let i=0;i<n;i++){ tt[i]=(tt[i]+dt*0.12)%1; path.getPointAt(tt[i],v); pp.set([v.x,v.y+Math.sin(i)*0.05,v.z+Math.cos(i)*0.05],i*3); const ox=tt[i]<0.55; cc.set(ox?[0.75,1,1]:[0.55,0.75,0.85],i*3); } geo.attributes.position.needsUpdate=true; geo.attributes.color.needsUpdate=true; });
    m.rotation.y=0; holder.rotation.y=0; }
  /* features */
  let spray=null, rings=[], ink=null;
  const api={update(dt,t){ if(turn) holder.rotation.y+=dt*0.18; fx.forEach(f=>f(dt,t)); if(k==='jellyfish') holder.position.y=3.6+Math.sin(t*0.8)*0.3; },
    blow(){ if(!m.userData.blowhole) return; const w=new T.Vector3(); m.userData.blowhole.getWorldPosition(w); if(spray){ g.remove(spray); }
      const n=120, pp=new Float32Array(n*3), vv=[]; for(let i=0;i<n;i++){ pp.set([w.x,w.y,w.z],i*3); vv.push(new T.Vector3((rnd()-0.5)*1.2,3+rnd()*3,(rnd()-0.5)*1.2)); }
      const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pp,3)); spray=new T.Points(geo,new T.PointsMaterial({size:0.25,map:_.dotTex(),transparent:true,opacity:0.9,depthWrite:false,color:0xffffff})); g.add(spray); let life=0; const sp=spray;
      fx.push(function f(dt){ life+=dt; for(let i=0;i<n;i++){ vv[i].y-=dt*3; pp[i*3]+=vv[i].x*dt; pp[i*3+1]+=vv[i].y*dt; pp[i*3+2]+=vv[i].z*dt; } geo.attributes.position.needsUpdate=true; sp.material.opacity=Math.max(0,0.9-life*0.35); if(life>3){ g.remove(sp); fx.splice(fx.indexOf(f),1); } }); },
    echo(){ turn=false; holder.rotation.y=0; const w=new T.Vector3(L*0.52,0,0); m.localToWorld(w); for(let i=0;i<4;i++){ const r=new T.Mesh(new T.TorusGeometry(0.3,0.04,6,32),new T.MeshBasicMaterial({color:0xaff8ff,transparent:true,opacity:0.9})); r.rotation.y=PI/2; r.position.copy(w); g.add(r); const d0=i*0.35; let life=-d0;
      fx.push(function f(dt){ life+=dt; if(life<0){ r.visible=false; return; } r.visible=true; r.position.x=w.x+life*3; r.scale.setScalar(1+life*3); r.material.opacity=Math.max(0,0.9-life*0.45); if(life>2){ g.remove(r); fx.splice(fx.indexOf(f),1); } }); } setTimeout(()=>{ turn=true; },3500); },
    color(){ const sk=m.userData.skin; if(!sk) return; const seq=[0xc9b28a,0x3a2a22,0xffffff,0xd8552e]; let i=0; const step=()=>{ if(i>=seq.length) return; const c0=sk.color.clone(), c1=col(seq[i++]); S.tween(1.1,k2=>sk.color.copy(c0).lerp(c1,k2),()=>setTimeout(step,500)); }; step(); },
    ink(){ if(ink) g.remove(ink); const n=200, pp=new Float32Array(n*3), vv=[]; const w=new T.Vector3(-L*0.2,L*0.35,0); m.localToWorld(w); for(let i=0;i<n;i++){ pp.set([w.x,w.y,w.z],i*3); vv.push(new T.Vector3((rnd()-0.5)*2,(rnd()-0.3)*1.2,(rnd()-0.5)*2)); }
      const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pp,3)); ink=new T.Points(geo,new T.PointsMaterial({size:1.1,map:_.dotTex(),transparent:true,opacity:0.85,depthWrite:false,color:0x0a0a12})); g.add(ink); let life=0; const ik=ink;
      fx.push(function f(dt){ life+=dt; for(let i=0;i<n;i++){ pp[i*3]+=vv[i].x*dt; pp[i*3+1]+=vv[i].y*dt; pp[i*3+2]+=vv[i].z*dt; vv[i].multiplyScalar(0.985); } geo.attributes.position.needsUpdate=true; ik.material.opacity=Math.max(0,0.85-life*0.18); if(life>5){ g.remove(ik); fx.splice(fx.indexOf(f),1); } }); },
    gills(){ turn=false; holder.rotation.y=-0.25; S.fly([L*0.3,2.9,4.2],[L*0.2,2.6,0],1.6); setTimeout(()=>{ turn=true; },6000); },
    swim(){ const b=m.userData.anim; let fast=true; m.userData.anim=(dt,t)=>b(dt*2.2,t*2.2); setTimeout(()=>{ m.userData.anim=b; fast=false; },5000); },
    front(){ turn=false; S.tween(1,k2=>{ holder.rotation.y=mix(holder.rotation.y,-0.5,k2); }); setTimeout(()=>{ turn=true; },6000); }};
  ctx.anims.splice(ctx.anims.indexOf(m.userData.anim),1); ctx.anims.push((dt,t)=>m.userData.anim(dt,t));
  setCam(k==='clownfish'?[0.6,2.9,7]:k==='octopus'?[0,3.2,7.8]:k==='jellyfish'?[0,3.4,7.5]:[0,3.1,7.6],[0,k==='octopus'?1.2:k==='jellyfish'?3:2.6,0]); const ctl=_.ctl(); ctl.minDistance=3; ctl.maxDistance=20; ctl.maxPolarAngle=1.62;
  return api; };

/* ================= SIZE LAB / SORT ================= */
B.sizes=(g,o,ctx)=>{ shallow(g,ctx,{dens:0.012}); reg(ctx,_.sandFloor(g,160,{bump:0.5})); reg(ctx,_.lightRays(g,8,{top:16,h:20,spread:40}));
  const U=0.5; let objs=[], lbls=[]; const cam=_.cam(), ctl=_.ctl(); ctl.minDistance=2; ctl.maxDistance=60; ctl.maxPolarAngle=1.55;
  const clear=()=>{ objs.forEach(o2=>{ g.remove(o2); o2.traverse(n=>{ if(n.geometry) n.geometry.dispose(); }); const i=ctx.anims.indexOf(o2.userData.anim); if(i>=0) ctx.anims.splice(i,1); }); objs=[]; lbls.forEach(l=>{ l.el.remove(); l.hide=true; }); lbls=[]; };
  const addObj=(ob,anim=true)=>{ g.add(ob); objs.push(ob); if(anim&&ob.userData.anim) ctx.anims.push(ob.userData.anim); return ob; };
  const api={ set(a,b){ clear(); const A=SE.ANIMALS[a], Bb=SE.ANIMALS[b]; const longest=Math.max(A.len,Bb.len,12)*U; const x0=-longest/2;
      const bus=addObj(_.makeBus(12*U),false); bus.position.set(x0+6*U,0,5.2); lbls.push(lab('School bus: about 12 metres',bus,{off:3.6*U,cls:'small'}));
      const dv=addObj(_.makeDiver(1.8*U),false); dv.position.set(x0+12*U+1.2,0,5.2); lbls.push(lab('Diver: about 1.8 metres',dv,{off:1.2,cls:'small'}));
      [[a,A,-2.5],[b,Bb,1.8]].forEach(([k,an,z])=>{ const len=an.len*U, L=k==='octopus'?len:len; const m=addObj(animalModel(k,L)); const y=k==='turtle'?0.35*len+0.1:k==='octopus'?0.05:k==='jellyfish'?1.2+len:Math.max(0.6,len*0.18);
        m.position.set(x0+len/2,y,z); if(len<0.5){ const ring=addObj(new T.Mesh(new T.TorusGeometry(0.45,0.04,8,32),new T.MeshBasicMaterial({color:0xffd84a})),false); ring.position.copy(m.position); ring.rotation.x=PI/2; }
        lbls.push(lab((an.short||an.name)+': '+an.lenTxt.toLowerCase()+(len<0.5?' (tiny!)':''),m,{off:Math.max(0.6,len*0.12)+0.5,cls:'small hl'})); });
      const D=longest*0.95+6; S.fly([0,longest*0.55+4,D],[0,0.5,-1],1.4); },
    only(k){ clear(); const m=addObj(animalModel(k,k==='jellyfish'?2.2:k==='octopus'?5:k==='turtle'?3.4:5)); m.position.set(0,k==='octopus'?0.3:k==='jellyfish'?3.4:2.2,0); m.rotation.y=-0.5; S.fly([0,2.8,8.5],[0,2,0],1.2); }};
  if(o.mode==='sort') api.only(o.k||'shark'); else api.set(o.a||'whale',o.b||'shark');
  return api; };

/* ================= DEEP SEA ================= */
function deepEnv(g,ctx,o={}){ const sc=_.scene(); sc.background=new T.Color(0x010610); sc.fog=new T.FogExp2(0x020b1c,o.dens||0.045);
  const amb=new T.AmbientLight(0x3a5a8a,0.35); g.add(amb); const hemi=new T.HemisphereLight(0x5a7aa8,0x101010,0.35); g.add(hemi); const dl=new T.DirectionalLight(0xdfefff,0.8); g.add(dl); g.add(dl.target);
  const floor=_.sandFloor(g,90,{color:0x34343e,dark:0x17171e,caustics:false,y:-4,bump:1.6}); for(let i=0;i<14;i++){ const r=_.rock(0.6+rnd()*1.4,0x2a2a30); r.position.set((rnd()-0.5)*40,-4,(rnd()-0.5)*40); g.add(r); }
  reg(ctx,_.particles(g,Math.round(500*_.Q.count),[40,14,40],{cy:1,vy:-0.12,size:0.06,op:0.55,color:0xdde6ff}));
  const N=Math.round(260*_.Q.count), p=new Float32Array(N*3), c=new Float32Array(N*3), ph=[]; for(let i=0;i<N;i++){ p.set([(rnd()-0.5)*40,(rnd()-0.4)*12,(rnd()-0.5)*40],i*3); ph.push(rnd()*TAU); }
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(p,3)); geo.setAttribute('color',new T.BufferAttribute(c,3));
  const sparks=new T.Points(geo,new T.PointsMaterial({size:0.22,map:_.dotTex(),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false})); g.add(sparks);
  ctx.anims.push((dt,t)=>{ for(let i=0;i<N;i++){ const k=Math.max(0,Math.sin(t*(0.6+(i%5)*0.25)+ph[i])); const b=k*k; const cyan=i%3; c[i*3]=0.1*b; c[i*3+1]=(cyan?0.9:0.6)*b; c[i*3+2]=(cyan?1:0.7)*b; } geo.attributes.color.needsUpdate=true; });
  const vents=_.makeVents(g,{pos:o.ventPos||[11,-4,-3]}); reg(ctx,vents);
  for(let i=0;i<4;i++){ const sc2=_.seaCucumber(0.7); sc2.position.set((rnd()-0.5)*16,-3.85,(rnd()-0.5)*10); sc2.rotation.y=rnd()*TAU; g.add(sc2); }
  let on=true; const cam=_.cam();
  ctx.anims.push(()=>{ dl.position.copy(cam.position); dl.target.position.copy(_.ctl().target); });
  return {lights(v){ on=v===undefined?!on:v; amb.intensity=on?0.35:0.02; hemi.intensity=on?0.35:0.0; dl.intensity=on?0.8:0; sc.fog.density=on?(o.dens||0.045):0.03; return on; }, vents}; }
B.deep=(g,o,ctx)=>{ const env=deepEnv(g,ctx); const named={};
  const an=_.makeAngler(1.4); an.position.set(-3,0,0); an.rotation.y=0.25; g.add(an); reg(ctx,an); named.angler=an;
  const sq=_.makeSquid(5); sq.position.set(5,1.6,-5); sq.rotation.y=PI+0.4; g.add(sq); reg(ctx,sq); named.squid=sq;
  [[-6.5,2.6,-4,0.9,0x9fffe8],[1.5,3.6,-7,0.7,0xc0a0ff],[-1,4.2,-2,0.5,0x9fffe8]].forEach(([x,y,z,s,gc],i)=>{ const j=_.makeJelly(s,{color:0xb8d8ff,glow:gc}); j.position.set(x,y,z); g.add(j); reg(ctx,j); const ph=rnd()*TAU; ctx.anims.push((dt,t)=>{ j.position.y=y+Math.sin(t*0.6+ph)*0.4; }); if(!i) named.jelly=j; });
  reg(ctx,_.school(g,8,{kind:'lantern',len:0.45,glowDots:true,center:[0.5,2,2],radius:2.6,speed:0.22,spread:1}));
  const va=new T.Object3D(); va.position.set(11,-0.6,-3); g.add(va); named.vent=va;
  const names={angler:'Anglerfish',squid:'Giant squid',jelly:'Glowing jellyfish',vent:'Hydrothermal vents'};
  Object.keys(names).forEach(k=>lab(names[k],named[k],{off:k==='squid'?1.2:k==='vent'?1.2:0.9,cls:'small',onClick:()=>S.onPick('deep',k)}));
  const fp={angler:[[-0.4,0.6,3.4],[-2.9,0.15,0]],squid:[[2.2,2.6,1.2],[4.6,1.6,-5]],vent:[[6.2,0.4,4.5],[11,-2.4,-3]],jelly:[[-4.5,3,-0.5],[-6.5,2.6,-4]]};
  setCam([0,2,13],[0,0.5,-1]); const ctl=_.ctl(); ctl.minDistance=2; ctl.maxDistance=28;
  if(o.focus&&fp[o.focus]) setCam(fp[o.focus][0],fp[o.focus][1]);
  if(o.dark) env.lights(false);
  return {lights:env.lights, focus(k){ const f=fp[k]; if(f) S.fly(f[0],f[1],1.8); }, overview(){ S.fly([0,2,13],[0,0.5,-1],1.6); }}; };

/* ================= SUBMARINE GAME ================= */
B.subgame=(g,o,ctx)=>{ const env=deepEnv(g,ctx,{dens:0.035,ventPos:[-10,-4,-10]});
  const sub=_.makeSub(); sub.scale.setScalar(0.6); sub.position.set(0,0.4,0); g.add(sub); reg(ctx,sub);
  const spot=new T.SpotLight(0xfff6d8,2.2,22,0.5,0.6,1.2); spot.position.set(0.8,0,0); sub.add(spot); const tgt=new T.Object3D(); tgt.position.set(8,-1.5,0); sub.add(tgt); spot.target=tgt;
  const kinds=['jelly','angler','lantern']; const targets=[]; let found=0;
  kinds.forEach((k,i)=>{ const a=i/3*TAU+0.6+rnd()*0.6, r=8+rnd()*6; let m;
    if(k==='jelly') m=_.makeJelly(0.8,{glow:0x9fffe8}); else if(k==='angler') m=_.makeAngler(1.2); else { m=new T.Group(); for(let j=0;j<4;j++){ const f=_.makeFish({len:0.45,kind:'lantern',glowDots:true,seg:14}); f.position.set(j*0.5-0.8,(j%2)*0.4,(j%3)*0.3); m.add(f); } m.userData.anim=(dt,t)=>m.children.forEach(f=>f.userData.anim&&f.userData.anim(dt,t)); }
    const hg=_.glow('rgba(160,255,255,0.9)','rgba(60,160,255,0.25)',3.2); m.add(hg); m.position.set(Math.cos(a)*r,0.6+rnd()*1.5,Math.sin(a)*r); g.add(m); reg(ctx,m); targets.push(m);
    const grab=()=>{ if(m.userData.got) return; m.userData.got=true; found++; const p0=m.position.clone(); S.tween(1,kk=>{ m.scale.setScalar(1-kk*0.9); m.position.lerpVectors(p0,sub.position,kk); },()=>{ m.visible=false; }); S.onSample(found,k); };
    _.tappable(m,()=>{ if(m.position.distanceTo(sub.position)<12) grab(); else S.onSample(-1,k); }); m.userData.grab=grab; });
  const keys={f:false,b:false,l:false,r:false}; let head=0, spd=0;
  const kd=e=>{ const m={ArrowUp:'f',ArrowDown:'b',ArrowLeft:'l',ArrowRight:'r',w:'f',s:'b',a:'l',d:'r'}[e.key]; if(m){ keys[m]=true; e.preventDefault(); } }, ku=e=>{ const m={ArrowUp:'f',ArrowDown:'b',ArrowLeft:'l',ArrowRight:'r',w:'f',s:'b',a:'l',d:'r'}[e.key]; if(m) keys[m]=false; };
  addEventListener('keydown',kd); addEventListener('keyup',ku);
  const cam=_.cam(), ctl=_.ctl(); ctl.enableRotate=false; ctl.enableZoom=false; cam.position.set(-7,3.4,0); ctl.target.set(0,0.4,0);
  const tmp=new T.Vector3();
  return {keys, update(dt,t){ if(keys.l) head+=dt*1.6; if(keys.r) head-=dt*1.6; const want=keys.f?3.2:keys.b?-1.8:0; spd+=(want-spd)*Math.min(1,dt*3);
      sub.position.x+=Math.cos(head)*spd*dt; sub.position.z-=Math.sin(head)*spd*dt; const rr=Math.hypot(sub.position.x,sub.position.z); if(rr>18){ sub.position.x*=18/rr; sub.position.z*=18/rr; }
      sub.position.y=0.4+Math.sin(t*0.9)*0.12; sub.rotation.y=head; sub.rotation.z=-spd*0.03; sub.userData.speed=2+Math.abs(spd)*3;
      tmp.set(sub.position.x-Math.cos(head)*7,sub.position.y+3,sub.position.z+Math.sin(head)*7); cam.position.lerp(tmp,Math.min(1,dt*2.5)); ctl.target.lerp(sub.position,Math.min(1,dt*4));
      targets.forEach(m=>{ if(!m.userData.got&&m.position.distanceTo(sub.position)<2.6) m.userData.grab(); }); },
    dispose(){ removeEventListener('keydown',kd); removeEventListener('keyup',ku); ctl.enableRotate=true; ctl.enableZoom=true; }, found:()=>found}; };

/* ================= FOOD CHAIN ================= */
B.foodchain=(g,o,ctx)=>{ shallow(g,ctx,{dens:0.02}); reg(ctx,_.lightRays(g,8,{top:9,h:14,spread:26})); reg(ctx,_.particles(g,40,[24,10,10],{bubble:true,size:0.15,cy:2,vy:0.4,wobble:true,op:0.6}));
  const sun=_.glow('rgba(255,255,230,1)','rgba(255,210,120,0.5)',5); sun.position.set(-11,6.5,-2); g.add(sun); lab('Sunlight',sun,{off:1.6,cls:'small'});
  const items=[], arrows=[]; const xs=[-9,-5,-1,3.5,9.5];
  const ph=new T.Group(); for(let i=0;i<9;i++){ const p=_.phyto(0.28); p.position.set((rnd()-0.5)*1.6,(rnd()-0.5)*1.4,(rnd()-0.5)*1); ph.add(p); } ctx.anims.push((dt)=>{ ph.rotation.y+=dt*0.2; });
  const kr=_.makeKrill(1.6); const sf=new T.Group(); for(let i=0;i<3;i++){ const f=_.makeFish({len:1.1,kind:'silver',seg:20}); f.position.set(0,i*0.5-0.5,i*0.4-0.4); sf.add(f); } sf.userData.anim=(dt,t)=>sf.children.forEach(f=>f.userData.anim(dt,t));
  const tu=_.makeFish({len:2.6,kind:'tuna',h:0.24,w:0.16,a:1.5,b:0.7}); const sh=_.makeShark(4.5);
  [ph,kr,sf,tu,sh].forEach((m,i)=>{ m.position.set(xs[i],0.8+i*0.15,0); g.add(m); reg(ctx,m); items.push(m); const name=['Phytoplankton (magnified)','Krill','Small fish','Tuna','Shark'][i];
    lab(name,m,{off:i===4?1.1:i===3?0.9:1.1,cls:'small',onClick:()=>S.onPick('chain',i)});
    if(i){ const a=_.arrow(1.3,0xffd84a); a.rotation.z=-PI/2; a.position.set((xs[i-1]+xs[i])/2-0.6+(i===4?0.6:0),0.9+i*0.15,0); g.add(a); arrows.push(a); } });
  const sa=_.arrow(1.6,0xfff2a0); sa.rotation.z=-PI*0.78; sa.position.set(-10.4,5,-1); g.add(sa);
  lab('Each arrow means: “is eaten by”',new T.Vector3(0,-2.4,0),{cls:'note'});
  setCam([0,1.6,16],[0,0.8,0]); const ctl=_.ctl(); ctl.minDistance=6; ctl.maxDistance=30; ctl.maxPolarAngle=1.7;
  return {hideAll(){ items.forEach(m=>m.visible=false); arrows.forEach(a=>a.visible=false); }, place(i){ const m=items[i]; m.visible=true; m.scale.setScalar(0.01); S.tween(0.6,k=>m.scale.setScalar(Math.max(0.01,k))); if(i) arrows[i-1].visible=true; },
    showAll(){ items.forEach(m=>{ m.visible=true; m.scale.setScalar(1); }); arrows.forEach(a=>a.visible=true); },
    hl(i){ const m=items[i]; const y0=m.position.y; S.tween(0.8,k=>{ m.position.y=y0+Math.sin(k*PI)*0.8; }); }}; };

/* ================= TROPHY SUBMARINE ================= */
B.trophy=(g,o,ctx)=>{ shallow(g,ctx,{dens:0.03}); reg(ctx,_.lightRays(g,7,{top:9,h:14})); reg(ctx,_.particles(g,60,[14,10,10],{bubble:true,size:0.18,cy:2,vy:0.5,wobble:true,op:0.75}));
  const sub=_.makeSub({parts:o.parts||[]}); sub.scale.setScalar(1.5); g.add(sub); reg(ctx,sub);
  setCam([1.5,1.2,8],[0,0.4,0]); const ctl=_.ctl(); ctl.autoRotate=true; ctl.autoRotateSpeed=1; ctl.minDistance=5; ctl.maxDistance=18;
  return {update(dt,t){ sub.position.y=Math.sin(t)*0.15; sub.rotation.z=Math.sin(t*0.7)*0.04; }}; };
})();
