/* DINOSAUR KINGDOM EXPLORER — scene builders. Concept and design by Suganti Veerapandian. */
(function(){
const S=SE.three, B=S.B, _=S._;
const {T,PI,TAU,rnd,mix,clamp,col,V}=_;
const reg=(ctx,o)=>{ if(!o||!o.userData) return o; if(o.userData.anim) ctx.anims.push(o.userData.anim); if(o.userData.anims) ctx.anims.push(...o.userData.anims); return o; };
const lab=(t,a,o)=>S.label(t,a,o);
function setCam(p,t){ _.cam().position.set(...p); _.ctl().target.set(...t); }
function dinoModel(k,L){ switch(k){ case 'trex': return _.makeTrex(L); case 'triceratops': return _.makeTrike(L); case 'brachiosaurus': return _.makeBrachio(L); case 'stegosaurus': return _.makeStego(L); case 'velociraptor': return _.makeRaptor(L); case 'allosaurus': return _.makeAllo(L); case 'coelophysis': return _.makeCoelo(L); case 'maiasaura': return _.makeHadro(L); case 'spinosaurus': return _.makeSpino(L); case 'ankylosaurus': return _.makeAnky(L); case 'diplodocus': return _.makeDiplo(L); case 'parasaurolophus': return _.makePara(L); case 'pachycephalosaurus': return _.makePachy(L); case 'iguanodon': return _.makeIguano(L); case 'archaeopteryx': return _.makeArchaeo(L); } return _.makeTrex(L); }
S.dinoModel=dinoModel;
function sky(g,o={}){ const sc=_.scene(); const hor=o.hor||'#f4d9a8'; sc.background=new T.Color(hor); sc.fog=new T.FogExp2(new T.Color(o.fog||hor),o.dens||0.012);
  _.gradSphere(g,o.stops||[[0,'#5aa2e0'],[0.4,'#9fd0f0'],[0.5,hor],[1,'#6a5a40']]);
  const h=new T.HemisphereLight(o.skyc||0xfff2dc,o.gnd||0x5a4a32,o.hemi||0.75); g.add(h); const d=new T.DirectionalLight(o.sun||0xfff0d8,o.int||1.05); d.position.set(...(o.dir||[30,40,20])); g.add(d);
  if(o.sunSprite!==false){ const s=_.glow('rgba(255,252,235,1)','rgba(255,220,150,0.45)',60); s.position.set(...(o.sunPos||[-120,90,-260])); g.add(s); } return {h,d}; }
function scatter(g,ctx,fn,n,o){ const out=[]; for(let i=0,tries=0;i<n&&tries<n*20;tries++){ const a=rnd()*TAU, r=(o.rmin||0)+Math.sqrt(rnd())*((o.rmax||40)-(o.rmin||0)); const x=(o.cx||0)+Math.cos(a)*r, z=(o.cz||0)+Math.sin(a)*r*(o.flat||1);
    if(o.avoid&&o.avoid.some(([ax,az,ar])=>Math.hypot(x-ax,z-az)<ar)) continue; const m=fn(); m.position.set(x,o.h?o.h(x,z):0,z); m.rotation.y=rnd()*TAU; g.add(m); reg(ctx,m); out.push(m); i++; } return out; }
function onGround(obj,h){ obj.position.y=h(obj.position.x,obj.position.z); return obj; }
function walkCircle(d,ctx,c,r,sp,h,flat=1){ let a=rnd()*TAU; d.userData.walk=1; ctx.anims.push((dt)=>{ a+=dt*sp/r; const x=c[0]+Math.cos(a)*r, z=c[1]+Math.sin(a)*r*flat; d.position.set(x,h?h(x,z):0,z); const vx=-Math.sin(a)*Math.sign(sp), vz=Math.cos(a)*flat*Math.sign(sp); d.rotation.y=Math.atan2(-vz,vx); }); }
function walkLine(d,ctx,p0,p1,sp,h){ let k=rnd(); d.userData.walk=1; const len=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]); ctx.anims.push((dt)=>{ k+=dt*sp/len; if(k>1) k-=1; const x=mix(p0[0],p1[0],k), z=mix(p0[1],p1[1],k); d.position.set(x,h?h(x,z):0,z); d.rotation.y=Math.atan2(-(p1[1]-p0[1]),p1[0]-p0[0]); }); }
function flock(g,ctx,n,c,r,y,L=5){ for(let i=0;i<n;i++){ const p=_.makePtero(L*(0.8+rnd()*0.4)); g.add(p); reg(ctx,p); let a=rnd()*TAU; const sp=(0.12+rnd()*0.08)*(i%2?1:-1), rr=r*(0.7+rnd()*0.5), yy=y+rnd()*8; ctx.anims.push((dt,t)=>{ a+=dt*sp; p.position.set(c[0]+Math.cos(a)*rr,yy+Math.sin(t*0.5+i)*1.5,c[1]+Math.sin(a)*rr); p.rotation.y=Math.atan2(-Math.cos(a)*Math.sign(sp),-Math.sin(a)*Math.sign(sp)); p.rotation.z=Math.sign(sp)*0.25; }); } }
function tap(obj,kind,k){ _.tappable(obj,()=>S.onPick(kind,k)); return obj; }

/* ================= HOME (Late Cretaceous valley) ================= */
B.home=(g,o,ctx)=>{ sky(g); const gr=_.ground(g,160,{lake:[-16,-22,10],flat:[0,0,12]}); const h=gr.userData.heightAt;
  reg(ctx,_.volcano(g,[-55,-2,-95],1.3));
  scatter(g,ctx,()=>_.conifer(0.8+rnd()*0.6,6+rnd()*3),18,{rmin:24,rmax:60,h,avoid:[[-16,-22,11]]});
  scatter(g,ctx,()=>_.fern(1+rnd()*1.2),40,{rmin:6,rmax:30,h,avoid:[[-16,-22,10],[0,8,6]]});
  scatter(g,ctx,()=>_.flowerBush(0.8+rnd()*0.6,[0xffffff,0xffb3d0,0xfff0a8][Math.floor(rnd()*3)]),10,{rmin:8,rmax:28,h,avoid:[[-16,-22,10]]});
  scatter(g,ctx,()=>_.cycad(1+rnd()*0.8),8,{rmin:8,rmax:30,h,avoid:[[-16,-22,10]]});
  [[10,-10],[14,-14],[7,-16]].forEach(([x,z],i)=>{ const t=_.makeTrike(8+i); t.position.set(x,0,z); onGround(t,h); t.rotation.y=-2.2+i*0.4; g.add(t); reg(ctx,t); });
  for(let i=0;i<4;i++){ const d=i===1?_.makePara(9):_.makeHadro(8); g.add(d); reg(ctx,d); walkLine(d,ctx,[-32+i*3,-6-i*2.5],[8+i*3,-34-i*2.5],1.4,h); }
  const ak=_.makeAnky(8); ak.position.set(-12,0,-4); onGround(ak,h); ak.rotation.y=-0.4; g.add(ak); reg(ctx,ak);
  flock(g,ctx,4,[0,-20],26,22,6);
  const tm=_.makeMachine(); tm.position.set(4.5,0,5); onGround(tm,h); tm.rotation.y=-0.6; tm.scale.setScalar(1.2); g.add(tm); reg(ctx,tm);
  setCam([0,3.4,17],[0,4,0]); const ctl=_.ctl(); ctl.enableZoom=false; ctl.minPolarAngle=1.2; ctl.maxPolarAngle=1.7; ctl.minAzimuthAngle=-0.6; ctl.maxAzimuthAngle=0.6;
  return {dispose(){ ctl.minAzimuthAngle=-Infinity; ctl.maxAzimuthAngle=Infinity; }}; };

/* ================= JURASSIC VALLEY ================= */
B.valley=(g,o,ctx)=>{ sky(g,{hor:'#e8e2b8',stops:[[0,'#4f9ad8'],[0.42,'#a8d8ee'],[0.5,'#e8e2b8'],[1,'#4a5a3a']]}); const gr=_.ground(g,160,{lake:[8,-20,11],flat:[0,0,10],moss:[0.28,0.45,0.2]}); const h=gr.userData.heightAt;
  scatter(g,ctx,()=>_.conifer(0.9+rnd()*0.7,7+rnd()*4),22,{rmin:22,rmax:62,h,avoid:[[8,-20,12]]}); scatter(g,ctx,()=>_.tallTree(1+rnd()*0.3),6,{rmin:18,rmax:40,h,avoid:[[8,-20,12]]});
  scatter(g,ctx,()=>_.fern(1.2+rnd()*1.3),55,{rmin:5,rmax:34,h,avoid:[[8,-20,10]]}); scatter(g,ctx,()=>_.cycad(1+rnd()),10,{rmin:8,rmax:30,h,avoid:[[8,-20,10]]});
  scatter(g,ctx,()=>_.horsetail(1.5+rnd()),12,{cx:8,cz:-20,rmin:10,rmax:14,h});
  const named={};
  const b1=_.makeBrachio(22); g.add(b1); reg(ctx,b1); walkCircle(b1,ctx,[-14,-26],12,1.1,h,0.6); tap(b1,'dino','brachio'); named.brachio=b1;
  const tt=_.tallTree(1.2,10); tt.position.set(-24,0,-12); onGround(tt,h); g.add(tt); const b2=_.makeBrachio(20); b2.position.set(-19,0,-12); onGround(b2,h); b2.rotation.y=PI; g.add(b2); reg(ctx,b2); tap(b2,'dino','brachio');
  const st=[]; [[9,-6],[13,-9]].forEach(([x,z],i)=>{ const s=_.makeStego(9); s.position.set(x,0,z); onGround(s,h); s.rotation.y=-2.4+i*0.6; g.add(s); reg(ctx,s); tap(s,'dino','stego'); st.push(s); }); named.stego=st[0];
  const dp=_.makeDiplo(26); g.add(dp); reg(ctx,dp); walkLine(dp,ctx,[30,-50],[-30,-44],1.2,h); lab('Diplodocus',dp,{off:9,cls:'small'});
  const al=_.makeAllo(9); al.position.set(24,0,-24); onGround(al,h); al.rotation.y=2.6; g.add(al); reg(ctx,al); lab('Allosaurus',al,{off:4.5,cls:'small'});
  const ptero=[]; for(let i=0;i<3;i++){ const p=_.makePtero(7); g.add(p); reg(ctx,p); tap(p,'dino','ptero'); let a=i*2; const r=10+i*3; ctx.anims.push((dt,t)=>{ a+=dt*0.18; p.position.set(Math.cos(a)*r,15+i*3+Math.sin(t*0.5+i),-8+Math.sin(a)*r); p.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a)); p.rotation.z=0.25; }); ptero.push(p); } named.ptero=ptero[0];
  lab('Brachiosaurus',named.brachio,{off:14,cls:'small',onClick:()=>S.onPick('dino','brachio')}); lab('Stegosaurus',named.stego,{off:5,cls:'small',onClick:()=>S.onPick('dino','stego')}); lab('Pterosaur: a flying reptile, not a dinosaur',named.ptero,{off:2,cls:'small',onClick:()=>S.onPick('dino','ptero')});
  setCam([0,3.5,20],[0,5,-6]); const ctl=_.ctl(); ctl.minDistance=6; ctl.maxDistance=60; ctl.maxPolarAngle=1.62;
  const F={brachio:[[-2,8,14],[-14,10,-24]],sky:[[0,2.5,10],[0,16,-8]],herd:[[18,4,6],[11,2,-8]]}; if(o.focus&&F[o.focus]) setCam(...F[o.focus]);
  return {focus(k){ const f=F[k]; if(f) S.fly(f[0],f[1],1.8); }, overview(){ S.fly([0,3.5,20],[0,5,-6],1.6); }}; };

/* ================= TIME ROAD ================= */
const MA2X=m=>-30+(252-m)*(60/252);
B.timeline=(g,o,ctx)=>{ const sc=_.scene(); sc.background=new T.Color(0x1a1240); sc.fog=new T.FogExp2(0x1a1240,0.008);
  _.gradSphere(g,[[0,'#0a0626'],[0.45,'#3a2a7a'],[0.55,'#7a4aa0'],[1,'#120a30']]); g.add(new T.HemisphereLight(0xe0d8ff,0x302040,0.9)); const d=new T.DirectionalLight(0xffffff,0.8); d.position.set(10,30,20); g.add(d);
  reg(ctx,_.particles(g,300,[90,40,60],{size:0.25,vy:0.3,op:0.8,color:0xffe9b0,add:true}));
  const segs=[[252,201,'#c9734a'],[201,145,'#4fae5a'],[145,66,'#e5a13a'],[66,0,'#8a90a8']];
  segs.forEach(([a,b,c])=>{ const x0=MA2X(a), x1=MA2X(b); const m=new T.Mesh(new T.BoxGeometry(x1-x0,0.5,5),_.smat(c,{roughness:0.6,emissive:new T.Color(c).multiplyScalar(0.15)})); m.position.set((x0+x1)/2,-0.25,0); g.add(m); });
  SE.PERIODS.forEach((p,i)=>{ lab(p.name,new T.Vector3((MA2X(p.from)+MA2X(p.to))/2,0.2,3.2),{cls:'big'}); }); lab('After the big dinosaurs',new T.Vector3((MA2X(66)+MA2X(0))/2,0.2,3.2),{cls:'small'});
  [[252,'252 million years ago'],[201,'201'],[145,'145'],[66,'66 million years ago'],[0,'Today']].forEach(([m,t])=>{ const post=new T.Mesh(new T.CylinderGeometry(0.08,0.08,3,8),_.smat(0xfff2d0,{emissive:0x332a10})); post.position.set(MA2X(m),1.5,-2.6); g.add(post); lab(t,new T.Vector3(MA2X(m),3.4,-2.6),{cls:'small'}); });
  const first=new T.Mesh(new T.ConeGeometry(0.3,0.6,4),_.smat(0xffd84a,{emissive:0x553300})); first.position.set(MA2X(230),0.4,1.8); g.add(first); lab('First dinosaurs: more than 230 million years ago',first,{off:0.8,cls:'note'});
  const mini=[[_.makeCoelo(3),MA2X(215)],[_.makeStego(5),MA2X(150)],[_.makeBrachio(9),MA2X(158)],[_.makeTrex(6),MA2X(70)],[_.makeTrike(5),MA2X(80)]];
  mini.forEach(([m,x],i)=>{ m.position.set(x,0,-1.2+(i%2)*0.6); m.rotation.y=PI/2-0.3; g.add(m); reg(ctx,m); });
  const kid=_.makePerson(1.7,{shirt:0xff7a3a}); kid.scale.setScalar(1.3); kid.position.set(MA2X(0)-0.6,0,-1); g.add(kid); lab('People: only about 300,000 years ago',kid,{off:2.8,cls:'note'});
  const tm=_.makeMachine(); tm.scale.setScalar(0.9); tm.position.set(MA2X(0)+1.5,0,1.2); tm.rotation.y=-PI/2; g.add(tm); reg(ctx,tm);
  setCam([0,18,47],[0,0,0]); const ctl=_.ctl(); ctl.minDistance=8; ctl.maxDistance=80; ctl.maxPolarAngle=1.5;
  let follow=false; const cam=_.cam();
  const api={update(){ if(follow){ cam.position.set(tm.position.x,7,17); ctl.target.set(tm.position.x,1,0); } },
    travel(i,done){ const x1=i<0?MA2X(0)+1.5:(MA2X(SE.PERIODS[i].from)+MA2X(SE.PERIODS[i].to))/2; const x0=tm.position.x; tm.rotation.y=x1<x0?PI/2:-PI/2; tm.userData.spin=8; tm.userData.roll=6; follow=true;
      S.tween(S.reduced?0.3:3.2,k=>{ tm.position.x=mix(x0,x1,k); tm.position.y=Math.sin(k*PI)*1.2; },()=>{ tm.userData.spin=0; tm.userData.roll=0; follow=false; done&&done(); }); },
    overview(){ S.fly([0,18,47],[0,0,0],1.6); }};
  return api; };

/* ================= A PERIOD ================= */
B.period=(g,o,ctx)=>{ const i=o.period||0;
  const cfg=[{hor:'#f2c890',stops:[[0,'#5a8ad0'],[0.42,'#e8c8a0'],[0.5,'#f2c890'],[1,'#6a4a30']],dirt:[0.66,0.42,0.26],moss:[0.5,0.45,0.25],mossy:0.4,dens:0.014},
             {hor:'#e8e2b8',stops:[[0,'#4f9ad8'],[0.42,'#a8d8ee'],[0.5,'#e8e2b8'],[1,'#4a5a3a']],dirt:[0.5,0.4,0.28],moss:[0.26,0.45,0.2],mossy:1,dens:0.012},
             {hor:'#f4d9a8',stops:[[0,'#5aa2e0'],[0.4,'#9fd0f0'],[0.5,'#f4d9a8'],[1,'#6a5a40']],dirt:[0.55,0.42,0.28],moss:[0.32,0.45,0.22],mossy:0.9,dens:0.012}][i];
  sky(g,cfg); const gr=_.ground(g,160,{dirt:cfg.dirt,moss:cfg.moss,mossy:cfg.mossy,lake:i===1?[14,-22,10]:null,flat:[0,0,10]}); const h=gr.userData.heightAt; const av=i===1?[[14,-22,11]]:[];
  const named=[];
  if(i===0){ scatter(g,ctx,()=>_.conifer(0.8+rnd()*0.4,5+rnd()*2),10,{rmin:18,rmax:55,h}); scatter(g,ctx,()=>_.cycad(0.9+rnd()*0.6),10,{rmin:7,rmax:30,h}); scatter(g,ctx,()=>_.fern(0.8+rnd()*0.6),12,{rmin:8,rmax:30,h});
    for(let k=0;k<5;k++){ const d=_.makeCoelo(3); g.add(d); reg(ctx,d); walkCircle(d,ctx,[0,2],4+k*0.6,3.5,h,0.5); if(!k) named.push([d,'Coelophysis: a small, fast meat-eater',1.4]); }
    for(let k=0;k<5;k++){ const r=_.rock(1+rnd()*1.5,0x8a5a3a); r.position.set((rnd()-0.5)*40,0,-12-rnd()*30); onGround(r,h); g.add(r); } }
  if(i===1){ scatter(g,ctx,()=>_.conifer(0.9+rnd()*0.7,7+rnd()*4),20,{rmin:22,rmax:62,h,avoid:av}); scatter(g,ctx,()=>_.fern(1.2+rnd()*1.3),50,{rmin:5,rmax:34,h,avoid:av}); scatter(g,ctx,()=>_.cycad(1+rnd()),8,{rmin:8,rmax:30,h,avoid:av});
    const b=_.makeBrachio(22); g.add(b); reg(ctx,b); walkCircle(b,ctx,[-12,-24],12,1.1,h,0.6); named.push([b,'Brachiosaurus',14]);
    const s=_.makeStego(9); s.position.set(7,0,-6); onGround(s,h); s.rotation.y=-2.4; g.add(s); reg(ctx,s); named.push([s,'Stegosaurus',5]);
    const a=_.makeAllo(10); g.add(a); reg(ctx,a); walkLine(a,ctx,[26,-40],[-20,-46],1.6,h); named.push([a,'Allosaurus: a big meat-eater',5.5]); flock(g,ctx,2,[0,-15],22,18,6); }
  if(i===2){ reg(ctx,_.volcano(g,[50,-2,-90],1.2)); scatter(g,ctx,()=>_.conifer(0.8+rnd()*0.6,6+rnd()*3),14,{rmin:24,rmax:60,h}); scatter(g,ctx,()=>_.fern(1+rnd()*1.2),36,{rmin:6,rmax:30,h});
    scatter(g,ctx,()=>_.flowerBush(0.8+rnd()*0.7,[0xffffff,0xffb3d0,0xfff0a8,0xc8a0ff][Math.floor(rnd()*4)]),18,{rmin:5,rmax:28,h});
    const t=_.makeTrex(12); g.add(t); reg(ctx,t); walkLine(t,ctx,[-30,-34],[20,-30],1.5,h); named.push([t,'Tyrannosaurus rex',7]);
    [[8,-8],[12,-12]].forEach(([x,z],k)=>{ const c=_.makeTrike(9); c.position.set(x,0,z); onGround(c,h); c.rotation.y=-2.3+k*0.5; g.add(c); reg(ctx,c); if(!k) named.push([c,'Triceratops',4]); }); flock(g,ctx,2,[0,-20],26,20,6);
    const an=_.makeAnky(8); an.position.set(-9,0,-6); onGround(an,h); an.rotation.y=-0.6; g.add(an); reg(ctx,an); named.push([an,'Ankylosaurus',2.6]);
    const pa=_.makePara(9); g.add(pa); reg(ctx,pa); walkLine(pa,ctx,[-26,-18],[-2,-42],1.3,h); named.push([pa,'Parasaurolophus',5.5]);
    const pc=_.makePachy(4.5); pc.position.set(3,0,-2); onGround(pc,h); pc.rotation.y=-1.2; g.add(pc); reg(ctx,pc); named.push([pc,'Pachycephalosaurus',2.6]); }
  named.forEach(([m,t,off])=>lab(t,m,{off,cls:'small'}));
  lab(SE.PERIODS[i].name.toUpperCase()+' · '+SE.PERIODS[i].from+' to '+SE.PERIODS[i].to+' million years ago',new T.Vector3(0,0,0),{cls:'big'}).hide=true;
  setCam([0,4.5,22],[0,4,-6]); const ctl=_.ctl(); ctl.minDistance=6; ctl.maxDistance=60; ctl.maxPolarAngle=1.62; return {}; };

/* ================= BIRDS ARE DINOSAURS ================= */
B.birds=(g,o,ctx)=>{ sky(g,{dens:0.02}); const gr=_.ground(g,80,{flat:[0,0,8]}); const h=gr.userData.heightAt; scatter(g,ctx,()=>_.fern(0.6+rnd()*0.5),20,{rmin:3,rmax:12,h});
  const r=_.makeRaptor(2); r.position.set(-0.9,0,0); onGround(r,h); r.rotation.y=-0.35; g.add(r); reg(ctx,r);
  const b=_.makeBird(0.45); b.scale.multiplyScalar(1.7); b.position.set(0.8,0,0.2); onGround(b,h); b.rotation.y=-0.5; g.add(b); reg(ctx,b);
  const n=_.eggs(4,0xe8d2b0); n.scale.setScalar(0.45); n.position.set(1.4,0,0.9); onGround(n,h); g.add(n);
  lab('Velociraptor (feathered dinosaur)',r,{off:0.95,cls:'small'}); lab('Chicken (living dinosaur), shown larger',b,{off:0.85,cls:'small'});
  lab('Feathers',new T.Vector3(-1.2,0.75,0.2),{cls:'small part'}); lab('Two legs, three main toes',new T.Vector3(0.8,0.05,0.8),{cls:'small part'}); lab('Eggs in a nest',n,{off:0.25,cls:'small part'});
  setCam([0,1.1,3.6],[0,0.5,0]); const ctl=_.ctl(); ctl.minDistance=1.5; ctl.maxDistance=10; ctl.maxPolarAngle=1.6; return {}; };

/* ================= TEETH LAB ================= */
function museum(g,o={}){ const sc=_.scene(); sc.background=new T.Color(o.bg||0x1a140e); sc.fog=new T.FogExp2(o.bg||0x1a140e,0.04);
  g.add(new T.HemisphereLight(0xfff0d8,0x2a2018,0.55)); const d=new T.DirectionalLight(0xfff0d8,0.6); d.position.set(4,10,6); g.add(d);
  const fl=new T.Mesh(new T.CircleGeometry(30,48),_.smat(0x3a2e24,{roughness:0.5,metalness:0.1})); fl.rotation.x=-PI/2; g.add(fl);
  const wall=new T.Mesh(new T.CylinderGeometry(18,18,12,48,1,true,PI*0.75,PI*1.5),_.smat(0x2a221a,{side:T.BackSide})); wall.position.y=6; g.add(wall); }
function plinth(g,x,z,h=1){ const p=new T.Mesh(new T.CylinderGeometry(0.6,0.7,h,24),_.smat(0xe8e0d0,{roughness:0.4})); p.position.set(x,h/2,z); g.add(p); const sp=new T.SpotLight(0xfff2d8,1.6,9,0.45,0.6,1.2); sp.position.set(x,h+4,z+2); sp.target.position.set(x,h,z); g.add(sp); g.add(sp.target); return h; }
B.teeth=(g,o,ctx)=>{ museum(g); const items=[];
  { const h=plinth(g,-2.6,0); const t=new T.Group(); const pts=[]; for(let i=0;i<=10;i++){ const u=i/10; pts.push(new T.Vector2(0.18*(1-u)*(1-u*0.3)+0.004,u*1.1)); } const m=new T.Mesh(new T.LatheGeometry(pts,16),_.smat(0xeae0c8,{roughness:0.4}));
    m.rotation.z=-0.25; t.add(m); const root=new T.Mesh(new T.CylinderGeometry(0.17,0.15,0.6,12),_.smat(0x9a8060)); root.position.y=-0.28; t.add(root); for(let i=0;i<14;i++){ const s=new T.Mesh(new T.BoxGeometry(0.02,0.02,0.02),_.smat(0xd8ccb0)); s.position.set(0.17*(1-i/14)-0.25*i/14*1.1*0.25+0.01,0.05+i*0.07,0); t.add(s); } t.position.set(-2.6,h+0.6,0); g.add(t); items.push(t);
    lab('T. rex tooth: sharp and jagged, for meat',t,{off:1.1,cls:'small hl'}); }
  { const h=plinth(g,0,-0.6); const t=new T.Group(); const bm=_.smat(0x8a7a5a,{roughness:0.8}); const blk=new T.Mesh(new T.BoxGeometry(1.1,0.25,0.4),bm); t.add(blk); for(let r=0;r<3;r++) for(let c=0;c<9;c++){ const tt=new T.Mesh(new T.BoxGeometry(0.1,0.32,0.1),_.smat(0xe0d4b8)); tt.position.set(-0.45+c*0.11,0.2+r*0.02,-0.12+r*0.12); t.add(tt); }
    t.position.set(0,h+0.2,-0.6); g.add(t); items.push(t); lab('Triceratops teeth: packed rows for slicing plants',t,{off:0.7,cls:'small hl'}); }
  { const h=plinth(g,2.6,0); const t=new T.Group(); for(let i=0;i<5;i++){ const p=new T.Mesh(new T.CylinderGeometry(0.06,0.07,0.8,10),_.smat(0xe6dcc4)); p.position.set(-0.24+i*0.12,0,0); p.rotation.z=(i-2)*0.06; t.add(p); const tip=new T.Mesh(new T.SphereGeometry(0.06,8,6),_.smat(0xe6dcc4)); tip.scale.y=1.4; tip.position.set(-0.24+i*0.12,0.42,0); t.add(tip); }
    t.position.set(2.6,h+0.5,0); g.add(t); items.push(t); lab('Brachiosaurus teeth: pegs for stripping leaves',t,{off:0.9,cls:'small hl'}); }
  lab('Teeth shown much bigger than real size',new T.Vector3(0,0.15,2.2),{cls:'note'});
  ctx.anims.push((dt)=>items.forEach(t=>t.rotation.y+=dt*0.3));
  setCam([0,2.6,7.2],[0,1.4,0]); const ctl=_.ctl(); ctl.minDistance=3; ctl.maxDistance=14; ctl.maxPolarAngle=1.55; return {}; };

/* ================= SIZE LAB / SORT ================= */
B.sizes=(g,o,ctx)=>{ sky(g,{dens:0.006}); const gr=_.ground(g,220,{flat:[0,0,40],bump:1}); scatter(g,ctx,()=>_.conifer(1,8),20,{rmin:45,rmax:90}); scatter(g,ctx,()=>_.fern(1.2),20,{rmin:30,rmax:60});
  let objs=[], lbls=[]; const ctl=_.ctl(); ctl.minDistance=2; ctl.maxDistance=120; ctl.maxPolarAngle=1.55;
  const clear=()=>{ objs.forEach(o2=>{ g.remove(o2); const i=ctx.anims.indexOf(o2.userData.anim); if(i>=0) ctx.anims.splice(i,1); }); objs=[]; lbls.forEach(l=>{ l.el.remove(); l.hide=true; }); lbls=[]; };
  const addObj=(ob,anim=true)=>{ g.add(ob); objs.push(ob); if(anim&&ob.userData.anim) ctx.anims.push(ob.userData.anim); return ob; };
  const api={ set(a,b){ clear(); const A=SE.DINOS[a], Bb=SE.DINOS[b]; const longest=Math.max(A.len,Bb.len,12); const x0=-longest/2;
      const bus=addObj(_.makeBus(12),false); bus.position.set(x0+6,0,9); lbls.push(lab('School bus: about 12 metres',bus,{off:4,cls:'small'}));
      const p=addObj(_.makePerson(1.7),false); p.position.set(x0+13.5,0,9); lbls.push(lab('Grown-up: about 1.7 metres',p,{off:2.1,cls:'small'}));
      (A.len>=Bb.len?[[a,A,-5],[b,Bb,3]]:[[b,Bb,-5],[a,A,3]]).forEach(([k,d,z])=>{ const m=addObj(dinoModel(k,d.len)); m.position.set(x0+d.len*0.47,0,z); const bb=new T.Box3().setFromObject(m); lbls.push(lab((d.short||d.name)+': '+d.lenTxt.toLowerCase(),m,{off:bb.max.y+0.8,cls:'small hl'})); });
      const D=longest*1.2+12; S.fly([0,longest*0.5+6,D],[0,longest*0.18,0],1.4); },
    only(k){ clear(); const L={brachiosaurus:9,diplodocus:10,velociraptor:4.5,archaeopteryx:3,coelophysis:5}[k]||6.5; const m=addObj(dinoModel(k,L)); m.position.set(0,0,0); m.rotation.y=-0.45; const bb=new T.Box3().setFromObject(m), bs=new T.Vector3(); bb.getSize(bs); const R=Math.max(bs.x*0.6,bs.y*0.9,2.5); S.fly([0,bs.y*0.5+R*0.25,R*1.4],[0,bs.y*0.45,0],1.2); }};
  if(o.mode==='sort') api.only(o.k||'trex'); else api.set(o.a||'trex',o.b||'triceratops');
  return api; };

/* ================= DINOSAUR SHOWCASE ================= */
const DPARTS={trex:[['Huge jaws and sharp teeth',[0.36,0.4,0.05]],['Tiny two-fingered arms',[0.17,0.27,0.08]],['Strong legs',[0.02,0.12,0.08]],['Heavy tail for balance',[-0.45,0.31,0]]],
  triceratops:[['Three horns',[0.36,0.42,0]],['Bony frill',[0.28,0.5,0.08]],['Parrot-like beak',[0.47,0.27,0]]],
  brachiosaurus:[['Very long neck',[0.2,0.5,0]],['Longer front legs',[0.12,0.15,0.07]],['Small head',[0.29,0.62,0]]],
  stegosaurus:[['Plates on its back',[0.02,0.42,0]],['Tail spikes',[-0.5,0.22,0.05]],['Small head',[0.3,0.12,0]]],
  velociraptor:[['Feathers',[0.05,0.32,0.06]],['Curved claw on each foot',[0.04,0.03,0.06]],['Long stiff tail',[-0.4,0.27,0]]],
  spinosaurus:[['Tall sail on its back',[0.0,0.45,0]],['Long, crocodile-like snout',[0.5,0.38,0.03]],['Paddle-like tail',[-0.5,0.2,0]]],
  ankylosaurus:[['Bony armour',[0.0,0.22,0.1]],['Tail club',[-0.53,0.07,0]],['Wide, low body',[0.1,0.12,0.15]]],
  diplodocus:[['Very long neck',[0.35,0.45,0]],['Whip-like tail',[-0.6,0.15,0]]],
  parasaurolophus:[['Hollow tube crest',[0.12,0.53,0]],['Duck-like bill',[0.38,0.38,0.03]]],
  pachycephalosaurus:[['Thick bony dome',[0.235,0.5,0]],['Walked on two legs',[0,0.12,0.07]]],
  iguanodon:[['Thumb spike',[0.18,0.06,0.09]],['Beak for snipping plants',[0.38,0.38,0.03]]],
  allosaurus:[['Long arms with three claws',[0.16,0.27,0.08]],['Sharp teeth',[0.4,0.42,0.04]]],
  coelophysis:[['Slim body, built for speed',[0.0,0.33,0.05]],['Long, narrow head',[0.3,0.4,0.02]]],
  maiasaura:[['Duck-like bill',[0.38,0.38,0.03]],['Strong back legs',[-0.05,0.15,0.08]]],
  archaeopteryx:[['Feathered wings',[0.06,0.3,0.12]],['Teeth, like a dinosaur',[0.31,0.4,0.02]],['Long bony tail',[-0.45,0.3,0]]]};
B.dino=(g,o,ctx)=>{ const k=o.dino||'trex'; sky(g,{dens:0.02}); const gr=_.ground(g,90,{flat:[0,0,10]}); const h=gr.userData.heightAt;
  scatter(g,ctx,()=>_.fern(0.8+rnd()*0.9),26,{rmin:7,rmax:22,h}); scatter(g,ctx,()=>_.conifer(0.7+rnd()*0.4,6),10,{rmin:16,rmax:36,h}); if(k==='brachiosaurus'){ const tt=_.tallTree(0.9,9); tt.position.set(5.5,0,-3); g.add(tt); }
  const L={brachiosaurus:8.5,diplodocus:9,archaeopteryx:3.2,velociraptor:5,coelophysis:5.5,pachycephalosaurus:5.5}[k]||7; const m=dinoModel(k,L); const holder=new T.Group(); holder.add(m); g.add(holder); ctx.anims.push((dt,t)=>m.userData.anim(dt,t));
  const bb=new T.Box3().setFromObject(m), bs=new T.Vector3(); bb.getSize(bs); const cH=bs.y*0.5, R=Math.max(bs.x*0.62,bs.y*0.9,2.4);
  (DPARTS[k]||[]).forEach(([t,p])=>{ const a=new T.Object3D(); a.position.set(...p); m.add(a); lab(t,a,{cls:'small part'}); });
  let turn=true; const cam0=[R*0.18,cH+R*0.28,R*1.35];
  setCam(cam0,[0,cH,0]); const ctl=_.ctl(); ctl.minDistance=2.5; ctl.maxDistance=26; ctl.maxPolarAngle=1.6;
  const hold=(ms)=>{ turn=false; clearTimeout(api._t); api._t=setTimeout(()=>{ turn=true; },ms); };
  const api={update(dt){ if(turn) holder.rotation.y+=dt*0.15; },
    roar(){ hold(5000); S.tween(1,kk=>holder.rotation.y=mix(holder.rotation.y,-0.6,kk)); m.userData.roar&&m.userData.roar(); },
    horns(){ hold(7000); holder.rotation.y=-0.4; const w=new T.Vector3(); m.userData.head.getWorldPosition(w); S.fly([w.x+3.2,w.y+0.8,w.z+2.2],[w.x,w.y,w.z],1.6); },
    reach(){ m.userData.reach&&m.userData.reach(); },
    swing(){ m.userData.swing&&m.userData.swing(); },
    feathers(){ hold(7000); holder.rotation.y=-0.5; S.fly([1.2,1.8,3.4],[0.2,1.4,0],1.6); },
    walk(){ const on=!m.userData.walk; m.userData.walk=on?1:0; return on; },
    back(){ S.fly(cam0,[0,cH,0],1.4); }};
  return api; };

/* ================= HABITATS ================= */
B.habitat=(g,o,ctx)=>{ sky(g); const gr=_.ground(g,180,{lake:[-6,-14,9],flat:[8,6,6]}); const h=gr.userData.heightAt;
  scatter(g,ctx,()=>_.conifer(0.9+rnd()*0.6,7+rnd()*3),22,{cx:-30,cz:-10,rmin:0,rmax:16,h}); scatter(g,ctx,()=>_.tallTree(1+rnd()*0.3),5,{cx:-30,cz:-14,rmin:0,rmax:12,h}); scatter(g,ctx,()=>_.fern(1.2+rnd()),30,{cx:-26,cz:-6,rmin:0,rmax:14,h});
  scatter(g,ctx,()=>_.horsetail(1.4+rnd()),14,{cx:-6,cz:-14,rmin:9.5,rmax:12,h}); scatter(g,ctx,()=>_.fern(0.8+rnd()*0.5),26,{cx:16,cz:-10,rmin:0,rmax:14,h,avoid:[[8,6,5]]}); scatter(g,ctx,()=>_.cycad(1+rnd()*0.5),6,{cx:18,cz:-12,rmin:0,rmax:12,h});
  const sand=_.smat(0xe2c48a,{roughness:1,flatShading:true}); for(let i=0;i<9;i++){ const d=new T.Mesh(_.lumpyGeo(4+rnd()*3,2,0.2,i),sand); d.scale.y=0.28; d.position.set(38+rnd()*16,-0.8,-20-rnd()*24); g.add(d); }
  const places={forest:new T.Vector3(-30,3,-10),river:new T.Vector3(-6,1,-14),plain:new T.Vector3(16,1.5,-10),desert:new T.Vector3(44,2,-30)}; const names={forest:'Forest',river:'River and swamp',plain:'Open plain',desert:'Sandy desert'};
  Object.keys(places).forEach(k=>lab(names[k],places[k],{cls:'small',onClick:()=>S.onPick('place',k)}));
  const nest=new T.Group(); nest.position.set(8,0,6); onGround(nest,h); g.add(nest); [[0,0],[2.2,1],[-1.8,1.6]].forEach(([x,z],i)=>{ const n=_.eggs(i===1?3:5,0xd8c8a8); n.scale.setScalar(1.1); n.position.set(x,0,z); nest.add(n); });
  const mom=_.makeHadro(8); mom.position.set(10.5,0,3); onGround(mom,h); mom.rotation.y=2.6; g.add(mom); reg(ctx,mom);
  for(let i=0;i<2;i++){ const b=_.makeHadro(1.6); g.add(b); reg(ctx,b); walkCircle(b,ctx,[8.3,6.2],1.5+i*0.5,0.6,h); }
  lab('Maiasaura nest: eggs and babies',nest,{off:1.4,cls:'small',onClick:()=>S.onPick('place','nest')});
  const herd=[]; for(let i=0;i<5;i++){ const d=_.makeHadro(7+rnd()); g.add(d); reg(ctx,d); walkLine(d,ctx,[-26+i*3.2,6+i*1.2],[18+i*3.2,-30+i*1.2],1.3,h); herd.push(d); } lab('A herd walking together',herd[2],{off:4.5,cls:'small',onClick:()=>S.onPick('place','herd')});
  const sp=_.makeSpino(14); sp.position.set(-3,0,-13); onGround(sp,h); sp.position.y=Math.max(sp.position.y,-0.9); sp.rotation.y=0.6; g.add(sp); reg(ctx,sp); lab('Spinosaurus fishing in the river',sp,{off:7,cls:'small'});
  flock(g,ctx,3,[0,-10],30,20,6);
  setCam([4,7,30],[0,2,-8]); const ctl=_.ctl(); ctl.minDistance=5; ctl.maxDistance=80; ctl.maxPolarAngle=1.55;
  const F={nest:[[13,4,14],[8.5,0.8,5.5]],herd:[[-4,6,22],[-4,2,-6]],forest:[[-18,6,8],[-30,4,-10]],river:[[2,4,6],[-6,0,-14]],plain:[[10,5,10],[16,1,-10]],desert:[[30,8,0],[44,1,-28]]};
  if(o.focus&&F[o.focus]) setCam(...F[o.focus]);
  return {focus(k){ const f=F[k]; if(f) S.fly(f[0],f[1],1.8); }, overview(){ S.fly([4,7,30],[0,2,-8],1.6); }}; };

/* ================= HOW A FOSSIL FORMS ================= */
B.fossilform=(g,o,ctx)=>{ sky(g,{dens:0.01}); g.add(new T.AmbientLight(0xffffff,0.15));
  const W=14, D=6; const layerCols=[0x7a5a3a,0x9a7a52,0xb8946a,0x8a6a4a,0xa88a62]; const layers=[];
  const bed=new T.Mesh(new T.BoxGeometry(W,4,D),_.smat(0x5a4632,{roughness:1})); bed.position.y=-2; g.add(bed);
  const water=new T.Mesh(new T.BoxGeometry(5,0.3,D),new T.MeshPhongMaterial({color:0x3a7a9a,transparent:true,opacity:0.8,shininess:60})); water.position.set(-4.5,0.05,0); g.add(water);
  layerCols.forEach((c,i)=>{ const m=new T.Mesh(new T.BoxGeometry(W,0.7,D),new T.MeshStandardMaterial({color:c,roughness:1,transparent:true,opacity:0.62,depthWrite:false})); m.position.y=0.35+i*0.7; m.visible=false; g.add(m); layers.push(m); });
  const dino=_.makeTrex(5.2); dino.rotation.x=PI/2; dino.rotation.z=0.0; dino.position.set(1,0.35,-0.2); g.add(dino);
  const skel=_.trexSkeleton(5.2,_.smat(0xe6d6b0,{roughness:0.7})); skel.rotation.x=PI/2; skel.position.copy(dino.position); skel.visible=false; g.add(skel);
  const person=_.makePerson(1.7,{hat:true,shirt:0x3a7a4a}); person.position.set(4.6,0,1.4); person.rotation.y=-2.4; person.visible=false; g.add(person);
  const big=lab('',new T.Vector3(0,3.2,-3),{cls:'big'}); lab('Drawing not to scale: real fossils take millions of years to form',new T.Vector3(0,-4.6,D/2),{cls:'note'});
  const TXT=['1. A dinosaur dies near a river','2. Mud and sand quickly cover its bones','3. Over millions of years, more layers pile up, and minerals turn the bones to stone','4. Wind and rain wear the rock away, and a scientist finds the fossil!'];
  let cur=-1;
  const stage=i=>{ cur=i; big.el.textContent=TXT[i]; dino.visible=i===0; skel.visible=i>0; person.visible=i===3; water.visible=i<2;
    const show=[0,1,5,2][i]; layers.forEach((l,k)=>{ const on=k<show; if(on&&!l.visible){ l.visible=true; l.scale.y=0.01; S.tween(1.2,kk=>l.scale.y=Math.max(0.01,kk)); } if(!on) l.visible=false; });
    skel.traverse(n=>{ if(n.isMesh) n.material.color.set(i>=2?0x8a8478:0xe6d6b0); });
    if(i===3){ skel.position.y=0.35; layers.forEach((l,k)=>{ l.visible=k<1; }); }
    if(i===2) S.fly([2,5,13],[0,1.6,0],1.6); else S.fly([1.5,4,12],[0,0.8,0],1.6); };
  setCam([1.5,4,12],[0,0.8,0]); const ctl=_.ctl(); ctl.minDistance=5; ctl.maxDistance=24; ctl.maxPolarAngle=1.5;
  stage(0); return {stage, cur:()=>cur}; };

/* ================= FOSSIL HALL ================= */
B.fossils=(g,o,ctx)=>{ museum(g); const keys=SE.FOSSIL_ORDER; const items=[];
  keys.forEach((k,i)=>{ const a=-PI*0.42+i/(keys.length-1)*PI*0.84; const x=Math.sin(a)*4.6, z=-Math.cos(a)*4.6+2.4; const h=plinth(g,x,z,0.9); let m;
    if(k==='bone'){ m=_.bone(1.1,0.07); m.rotation.z=PI/2; m.position.y=0.25; } else if(k==='tooth') m=_.fossilTooth(); else if(k==='footprint'){ m=_.footprintSlab(); m.scale.setScalar(0.8); m.rotation.x=0.5; m.position.y=0.3; } else if(k==='egg') m=_.fossilEgg(); else if(k==='poop'){ m=_.poop(); m.scale.setScalar(0.8); } else { m=_.featherSlab(); m.scale.setScalar(0.8); m.rotation.x=0.5; m.position.y=0.3; }
    const holder=new T.Group(); holder.position.set(x,h,z); holder.add(m); g.add(holder); items.push(holder); _.tappable(holder,()=>S.onPick('fossil',k)); lab(SE.FOSSILS[k].name,holder,{off:1.1,cls:'small',onClick:()=>S.onPick('fossil',k)}); });
  ctx.anims.push((dt)=>items.forEach((it,i)=>{ if(i!==2&&i!==5) it.rotation.y+=dt*0.25; }));
  setCam([0,3.4,9],[0,1,0]); const ctl=_.ctl(); ctl.minDistance=3; ctl.maxDistance=16; ctl.maxPolarAngle=1.5; return {}; };

/* ================= DIG SITE ================= */
B.dig=(g,o,ctx)=>{ sky(g,{hor:'#f2d8a8',dens:0.01}); const gr=_.ground(g,120,{dirt:[0.78,0.64,0.44],moss:[0.6,0.52,0.36],mossy:0.3,flat:[0,0,8],bump:1.2}); const h=gr.userData.heightAt;
  for(let i=0;i<10;i++){ const r=_.rock(1+rnd()*2.5,0xb88a5a); r.position.set((rnd()-0.5)*60,0,-15-rnd()*30); onGround(r,h); g.add(r); }
  const pit=new T.Mesh(new T.PlaneGeometry(7,4.6),_.smat(0xc8a26e,{roughness:1})); pit.rotation.x=-PI/2; pit.position.y=h(0,0)+0.02; g.add(pit); const y0=pit.position.y;
  const lm=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0.7}); const pts=[]; for(let i=0;i<=7;i++){ pts.push(new T.Vector3(-3.5+i,y0+0.35,-2.3),new T.Vector3(-3.5+i,y0+0.35,2.3)); } for(let j=0;j<=4;j++){ const z=-2.3+j*1.15; pts.push(new T.Vector3(-3.5,y0+0.35,z),new T.Vector3(3.5,y0+0.35,z)); } g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),lm));
  [[-3.5,-2.3],[3.5,-2.3],[-3.5,2.3],[3.5,2.3]].forEach(([x,z])=>{ const s=new T.Mesh(new T.CylinderGeometry(0.04,0.04,0.7,6),_.smat(0x8a6a3a)); s.position.set(x,y0+0.2,z); g.add(s); });
  const bm=_.smat(0xe6d6b0,{roughness:0.7}); const bones=[];
  const mk={Skull:()=>{ const m=new T.Mesh(_.bodyGeo(1.4,0.3,0.32,0.85,0.45,()=>[1,1,1]),bm); m.scale.y=0.7; return m; },Ribs:()=>{ const gg=new T.Group(); for(let i=0;i<5;i++){ const r=new T.Mesh(new T.TorusGeometry(0.45,0.04,5,12,PI*0.8),bm); r.rotation.x=-PI/2; r.position.x=i*0.2; gg.add(r); } return gg; },
    'Leg bone':()=>{ const b=_.bone(1.5,0.08,bm); b.rotation.z=PI/2; b.rotation.y=0.5; return b; },'Tail bones':()=>{ const gg=new T.Group(); for(let i=0;i<7;i++){ const v=new T.Mesh(new T.BoxGeometry(0.2,0.14*(1-i/9),0.16*(1-i/9)),bm); v.position.x=i*0.24; gg.add(v); } return gg; },
    Tooth:()=>{ const t=new T.Mesh(new T.ConeGeometry(0.07,0.32,8),bm); t.rotation.z=-1.2; return t; },Claw:()=>{ const t=new T.Mesh(new T.TorusGeometry(0.16,0.05,6,12,PI*0.7),bm); t.rotation.x=-PI/2; return t; }};
  const spots=[[-2.4,-1.2],[0.2,-0.9],[2.2,-1.3],[-1.6,1.1],[0.9,1.2],[2.7,0.8]];
  Object.keys(mk).forEach((name,i)=>{ const b=mk[name](); b.position.set(spots[i][0],y0+0.1,spots[i][1]); g.add(b);
    const mound=new T.Mesh(_.lumpyGeo(0.85,2,0.3,i+2),_.smat(0xc49a62,{roughness:1,flatShading:true})); mound.scale.set(1.15,0.42,1); mound.position.set(spots[i][0],y0,spots[i][1]); g.add(mound);
    const L=lab(name,b,{off:0.5,cls:'small hl'}); L.hide=true; bones.push({b,mound,L,name,found:false});
    _.tappable(mound,()=>{ const B2=bones[i]; if(B2.found) return; B2.found=true; const s0=mound.scale.clone(); S.tween(0.9,k=>{ mound.scale.set(s0.x*(1-k*0.3),Math.max(0.01,s0.y*(1-k)),s0.z*(1-k*0.3)); mound.position.y=y0-k*0.2; },()=>{ mound.visible=false; L.hide=false; });
      dust(spots[i]); S.onDig(bones.filter(x=>x.found).length,bones.length,name); }); });
  const dust=([x,z])=>{ const n=40, pp=new Float32Array(n*3), vv=[]; for(let i=0;i<n;i++){ pp.set([x,y0+0.3,z],i*3); vv.push(new T.Vector3((rnd()-0.5)*2,1+rnd()*1.5,(rnd()-0.5)*2)); } const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pp,3));
    const p=new T.Points(geo,new T.PointsMaterial({size:0.35,map:_.dotTex(),color:0xd8b888,transparent:true,opacity:0.8,depthWrite:false})); g.add(p); let life=0;
    ctx.anims.push(function f(dt){ life+=dt; for(let i=0;i<n;i++){ vv[i].y-=dt*2; pp[i*3]+=vv[i].x*dt; pp[i*3+1]+=vv[i].y*dt*0.6; pp[i*3+2]+=vv[i].z*dt; } geo.attributes.position.needsUpdate=true; p.material.opacity=Math.max(0,0.8-life*0.6); if(life>1.5){ g.remove(p); ctx.anims.splice(ctx.anims.indexOf(f),1); } }); };
  const person=_.makePerson(1.7,{hat:true,shirt:0x3a7a4a}); person.position.set(4.6,0,-0.6); onGround(person,h); person.rotation.y=-2.2; g.add(person);
  const brush=new T.Group(); const hd=new T.Mesh(new T.CylinderGeometry(0.03,0.03,0.4,8),_.smat(0xc8302a)); hd.rotation.z=PI/2; brush.add(hd); const br=new T.Mesh(new T.BoxGeometry(0.14,0.06,0.12),_.smat(0x3a2a1a)); br.position.x=0.25; brush.add(br); brush.position.set(3.9,y0+0.05,1.8); g.add(brush);
  const bucket=new T.Mesh(new T.CylinderGeometry(0.28,0.22,0.45,16,1,true),_.smat(0xf0b030,{side:T.DoubleSide})); bucket.position.set(4.2,y0+0.22,2.4); g.add(bucket);
  setCam([0,6.2,7.6],[0,0,0]); const ctl=_.ctl(); ctl.minDistance=4; ctl.maxDistance=22; ctl.maxPolarAngle=1.35;
  return {left:()=>bones.filter(x=>!x.found).length, revealAll(){ bones.forEach(B2=>{ B2.found=true; B2.mound.visible=false; B2.L.hide=false; }); }}; };

/* ================= SKELETON BUILD ================= */
B.skeleton=(g,o,ctx)=>{ museum(g); const base=new T.Mesh(new T.BoxGeometry(9,0.4,3),_.smat(0x2a221a,{roughness:0.5})); base.position.set(0,0.2,0); g.add(base);
  const sk=_.trexSkeleton(8); sk.position.set(0.4,0.4,0); g.add(sk); const parts=sk.userData.parts;
  [[-2,0],[2,0]].forEach(([x])=>{ const sp=new T.SpotLight(0xfff2d8,1.4,14,0.6,0.6,1); sp.position.set(x,7,4); sp.target.position.set(x,1.5,0); g.add(sp); g.add(sp.target); });
  const names=['Skull','Neck bones','Backbone and ribs','Arms and legs','Tail bones']; const anchors=[[0.36,0.48],[0.22,0.42],[0.0,0.45],[0.02,0.15],[-0.35,0.4]];
  names.forEach((n,i)=>{ const a=new T.Object3D(); a.position.set(anchors[i][0],anchors[i][1],0.06); parts[i].add(a); lab(n,a,{cls:'small'}); });
  setCam([0,3,10],[0,2,0]); const ctl=_.ctl(); ctl.minDistance=4; ctl.maxDistance=20; ctl.maxPolarAngle=1.55;
  return {hideAll(){ parts.forEach(p=>p.visible=false); }, place(i){ const p=parts[i]; p.visible=true; p.position.y=0.15; S.tween(0.6,k=>p.position.y=0.15*(1-k)); }, showAll(){ parts.forEach(p=>{ p.visible=true; p.position.y=0; }); }}; };

/* ================= EXTINCTION ================= */
B.extinction=(g,o,ctx)=>{ const L=sky(g); const sc=_.scene(); const gr=_.ground(g,160,{flat:[0,0,10]}); const h=gr.userData.heightAt;
  reg(ctx,_.volcano(g,[45,-2,-95],1.1)); scatter(g,ctx,()=>_.fern(1+rnd()),30,{rmin:6,rmax:30,h}); scatter(g,ctx,()=>_.flowerBush(0.8+rnd()*0.5,0xffffff),10,{rmin:6,rmax:26,h}); scatter(g,ctx,()=>_.conifer(0.9,7),12,{rmin:24,rmax:55,h});
  const t=_.makeTrex(12); t.position.set(-8,0,-14); onGround(t,h); t.rotation.y=0.4; g.add(t); reg(ctx,t); const c=_.makeTrike(9); c.position.set(9,0,-12); onGround(c,h); c.rotation.y=2.6; g.add(c); reg(ctx,c);
  const ast=_.asteroid(); ast.visible=false; ast.scale.setScalar(2.2); g.add(ast); const flash=_.glow('rgba(255,255,240,1)','rgba(255,160,60,0.6)',10); flash.visible=false; flash.position.set(-30,2,-160); g.add(flash);
  const ash=_.particles(g,500,[90,40,90],{cy:18,vy:-1.2,size:0.35,op:0,color:0x6a625a}); reg(ctx,ash);
  const birds=[]; for(let i=0;i<6;i++){ const b=_.flyingBird(); b.visible=false; b.scale.setScalar(1.4); g.add(b); reg(ctx,b); birds.push(b); }
  const big=lab('',new T.Vector3(0,12,-10),{cls:'big'}); big.hide=true;
  setCam([0,4,22],[0,6,-10]); const ctl=_.ctl(); ctl.minDistance=8; ctl.maxDistance=60; ctl.maxPolarAngle=1.6;
  const bg0=sc.background.clone(), fog0=sc.fog.color.clone(), dark=new T.Color(0x3a3430); let playing=false, birdsOn=false;
  ctx.anims.push((dt,tt)=>{ if(birdsOn) birds.forEach((b,i)=>{ b.position.x+=dt*6; if(b.position.x>40) b.position.x=-40; b.position.y=8+i*1.2+Math.sin(tt+i)*0.6; b.rotation.y=0; }); });
  return {play(onStage){ if(playing) return; playing=true; const say=(i,txt)=>{ big.hide=false; big.el.textContent=txt; onStage&&onStage(i); };
      ast.visible=true; ast.position.set(60,80,-120); say(0,'An asteroid about 10 km wide…');
      S.tween(S.reduced?0.5:3.5,k=>{ ast.position.set(mix(60,-30,k),mix(80,4,k),mix(-120,-160,k)); },()=>{ ast.visible=false; flash.visible=true; say(1,'CRASH! It hit Earth near what is now Mexico');
        S.tween(S.reduced?0.3:1.2,k=>{ flash.scale.setScalar(10+k*260); flash.material.opacity=1-k*0.3; },()=>{ say(2,'Dust and smoke blocked the sunlight for a long time');
          S.tween(S.reduced?0.5:4,k=>{ flash.material.opacity=0.7*(1-k); sc.background.copy(bg0).lerp(dark,k); sc.fog.color.copy(fog0).lerp(dark,k); sc.fog.density=0.012+k*0.03; L.h.intensity=0.75*(1-k*0.75); L.d.intensity=1.05*(1-k*0.85); ash.material.opacity=k*0.8; t.visible=k<0.6; c.visible=k<0.6; },()=>{ flash.visible=false;
            setTimeout(()=>{ S.tween(S.reduced?0.3:2,k=>{ sc.background.copy(dark).lerp(bg0,k*0.7); sc.fog.color.copy(dark).lerp(fog0,k*0.7); sc.fog.density=0.042-k*0.025; L.h.intensity=0.19+k*0.4; L.d.intensity=0.16+k*0.6; ash.material.opacity=0.8*(1-k); });
              birds.forEach((b,i)=>{ b.visible=true; b.position.set(-40-i*5,9,-6-i*1.5); }); birdsOn=true; say(3,'Some small animals survived, including birds!'); playing=false; },S.reduced?200:1500); }); }); }); },
    reset(){ } }; };

/* ================= TROPHY: THE TIME MACHINE ================= */
B.trophy=(g,o,ctx)=>{ sky(g,{dens:0.02}); const gr=_.ground(g,80,{flat:[0,0,8]}); const h=gr.userData.heightAt; scatter(g,ctx,()=>_.fern(0.8+rnd()*0.6),24,{rmin:4,rmax:14,h}); scatter(g,ctx,()=>_.conifer(0.8,6),10,{rmin:14,rmax:30,h});
  const m=_.makeMachine({parts:o.parts||[]}); m.scale.setScalar(1.3); onGround(m,h); g.add(m); reg(ctx,m);
  setCam([2,2.6,7.5],[0,1.6,0]); const ctl=_.ctl(); ctl.autoRotate=true; ctl.autoRotateSpeed=1; ctl.minDistance=4; ctl.maxDistance=16; ctl.maxPolarAngle=1.5; return {}; };
})();
