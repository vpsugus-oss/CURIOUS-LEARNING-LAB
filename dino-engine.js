/* DINOSAUR KINGDOM EXPLORER — 3D engine and procedural prehistoric models (three.js r128).
   Concept and design by Suganti Veerapandian. All models are built in code: no downloaded art. */
window.SE = window.SE || {};
(function(){
const T = THREE, S = SE.three = {};
const PI=Math.PI, TAU=PI*2, rnd=Math.random;
let R=null, scene, cam, ctl, clock, cur=null, root=null, labelsEl, tweens=[], pickables=[];
const Q={dpr:1.5,seg:32,count:1};
S.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
S.quality='balanced'; S.picMode=false;
S.onPick=()=>{}; S.onDig=()=>{}; S.onSample=()=>{};
const B = S.B = {};

/* ---------------- maths & noise ---------------- */
const mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
function h3(x,y,z){ const v=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return v-Math.floor(v); }
function vn3(x,y,z){ const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
  const L=(a,b,t)=>a+(b-a)*t, c=(i,j,k)=>h3(xi+i,yi+j,zi+k);
  return L(L(L(c(0,0,0),c(1,0,0),u),L(c(0,1,0),c(1,1,0),u),v),L(L(c(0,0,1),c(1,0,1),u),L(c(0,1,1),c(1,1,1),u),v),w); }
function fbm3(x,y,z,o=4){ let t=0,a=0.5,f=1,n=0; for(let i=0;i<o;i++){ t+=a*vn3(x*f,y*f,z*f); n+=a; a*=0.5; f*=2; } return t/n; }
function cvs(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
const col=(hex)=>new T.Color(hex);

/* ---------------- core ---------------- */
S.setQuality=function(q){ S.quality=q; Object.assign(Q, q==='high'?{dpr:Math.min(devicePixelRatio,2),seg:48,count:1.3}:q==='low'?{dpr:1,seg:20,count:0.5}:{dpr:Math.min(devicePixelRatio,1.5),seg:32,count:1}); if(R){ R.setPixelRatio(Q.dpr); resize(); } };
S.init=function(canvas,labels,quality){
  labelsEl=labels; S.setQuality(quality||'balanced');
  R=new T.WebGLRenderer({canvas,antialias:Q.dpr<2,powerPreference:'high-performance'}); R.setPixelRatio(Q.dpr);
  scene=new T.Scene(); cam=new T.PerspectiveCamera(50,1,0.05,3000); cam.position.set(0,2,10);
  ctl=new T.OrbitControls(cam,canvas); ctl.enableDamping=true; ctl.dampingFactor=0.08; ctl.rotateSpeed=0.6; ctl.enablePan=false; ctl.zoomSpeed=0.8;
  clock=new T.Clock(); addEventListener('resize',resize); resize();
  let down=null; canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
  canvas.addEventListener('pointerup',e=>{ if(!down) return; if(Math.hypot(e.clientX-down[0],e.clientY-down[1])<8) pick(e); down=null; });
  S.glMode=R.capabilities.isWebGL2?'WebGL 2':'WebGL 1';
  loop(); };
S.initPic=function(canvas,labels){ labelsEl=labels; S.picMode=true; };
S.enablePictures=function(){ S.picMode=true; };
function resize(){ if(!R) return; const w=R.domElement.clientWidth||innerWidth, h=R.domElement.clientHeight||innerHeight; R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }
const ray=new T.Raycaster(), mv=new T.Vector2();
function pick(e){ const r=R.domElement.getBoundingClientRect(); mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1); ray.setFromCamera(mv,cam);
  const hits=ray.intersectObjects(pickables,true); for(const h of hits){ let o=h.object, vis=true; while(o&&!o.userData.onTap){ if(o.visible===false) vis=false; o=o.parent; } if(o&&vis&&o.visible!==false){ o.userData.onTap(h); return; } } }
function tappable(o,fn){ o.userData.onTap=fn; pickables.push(o); return o; }
let paused=false;
S.setPaused=p=>{paused=p;};
function loop(){ requestAnimationFrame(loop); if(paused||document.hidden) return;
  const dt=Math.min(clock.getDelta(),0.05), el=clock.elapsedTime;
  for(let i=tweens.length-1;i>=0;i--){ const tw=tweens[i]; tw.t+=dt/tw.d; const k=tw.t>=1?1:(tw.t<0.5?4*tw.t**3:1-((-2*tw.t+2)**3)/2); tw.f(k); if(tw.t>=1){ tweens.splice(i,1); tw.done&&tw.done(); } }
  const sd=dt*(S.reduced?0.35:1);
  if(cur){ if(cur.anims) for(const a of cur.anims) a(sd,el); if(cur.update) cur.update(sd,el); }
  ctl.update(); R.render(scene,cam); updateLabels(); }
S.tween=(d,f,done)=>{ if(S.reduced) d=Math.min(d,0.3); const tw={t:0,d:Math.max(d,0.001),f,done}; tweens.push(tw); return tw; };
const V=(a)=>Array.isArray(a)?new T.Vector3(...a):a.clone();
S.fly=function(pos,target,d=2.2,done){ if(!cam) return done&&done(); const p0=cam.position.clone(), t0=ctl.target.clone(), t1=V(target); let p1=V(pos); if(cam.aspect<0.9){ p1=t1.clone().add(p1.clone().sub(t1).multiplyScalar(Math.min(2.1,0.9/cam.aspect))); }
  S.tween(d,k=>{ cam.position.lerpVectors(p0,p1,k); ctl.target.lerpVectors(t0,t1,k); },done); };
S.cam=()=>cam; S.ctl=()=>ctl; S.renderer=()=>R;

/* ---------------- labels ---------------- */
let labels=[];
S.label=function(text,anchor,o={}){ if(!labelsEl) return {el:document.createElement('div'),hide:true};
  const el=document.createElement(o.onClick?'button':'div'); el.className='lbl '+(o.cls||''); el.textContent=text;
  if(o.onClick){ el.type='button'; el.addEventListener('click',ev=>{ev.stopPropagation(); o.onClick();}); }
  labelsEl.appendChild(el); const L={el,anchor,off:o.off||0,v:new T.Vector3(),hide:false,occ:o.occ||null}; labels.push(L); return L; };
const _c=new T.Vector3(), _n=new T.Vector3();
function updateLabels(){ const w=R.domElement.clientWidth, h=R.domElement.clientHeight;
  for(const L of labels){ if(L.hide){ L.el.style.display='none'; continue; }
    if(L.anchor.isObject3D){ let a=L.anchor, vis=true; while(a){ if(a.visible===false&&!a.userData.labelAlways){ vis=false; break; } a=a.parent; } if(!vis){ L.el.style.display='none'; continue; } L.anchor.getWorldPosition(L.v); } else L.v.copy(L.anchor);
    if(L.occ){ L.occ.getWorldPosition(_c); _n.copy(L.v).sub(_c).normalize(); if(_n.dot(_c.copy(cam.position).sub(L.v))<0){ L.el.style.display='none'; continue; } }
    L.v.y+=L.off; L.v.project(cam);
    if(L.v.z>1||L.v.z<-1){ L.el.style.display='none'; continue; }
    L.el.style.display=''; L.el.style.transform=`translate(-50%,-100%) translate(${(L.v.x*0.5+0.5)*w}px,${(-L.v.y*0.5+0.5)*h}px)`; } }
function clearLabels(){ labels.forEach(L=>L.el.remove()); labels=[]; }

/* ---------------- scene switching ---------------- */
const shared=new Set();
function disposeTree(o){ o.traverse(n=>{ if(n.geometry&&!shared.has(n.geometry)) n.geometry.dispose(); if(n.material){ (Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{ ['map','alphaMap'].forEach(k=>{ const t=m[k]; if(t&&!shared.has(t)) t.dispose(); }); if(!shared.has(m)) m.dispose(); }); } }); }
S.show=function(name,opt={}){
  if(S.picMode||!R){ cur={name,anims:[]}; return cur; }
  if(cur&&cur.dispose) cur.dispose();
  SE.audio && SE.audio.stopLoops && SE.audio.stopLoops();
  if(root){ scene.remove(root); disposeTree(root); }
  clearLabels(); tweens=[]; pickables=[];
  scene.background=new T.Color(0x04203a); scene.fog=null;
  ctl.enabled=true; ctl.autoRotate=false; ctl.minDistance=0.5; ctl.maxDistance=400; ctl.enableZoom=true; ctl.enableRotate=true; ctl.minPolarAngle=0; ctl.maxPolarAngle=PI;
  root=new T.Group(); scene.add(root);
  const anims=[]; const ctx={anims};
  cur=(B[name]||B.home)(root,opt,ctx)||{}; if(cur.anims&&cur.anims!==anims) anims.push(...cur.anims); cur.anims=anims;
  cur.name=name; fitAspect(); return cur; };
function fitAspect(){ if(!cam||cam.aspect>=0.9) return; const f=Math.min(2.1,0.9/cam.aspect); const d=cam.position.clone().sub(ctl.target).multiplyScalar(f); cam.position.copy(ctl.target).add(d); ctl.maxDistance*=f; }
S.cmd=function(c,...a){ if(cur&&cur[c]) return cur[c](...a); };
S.current=()=>cur;

/* ---------------- textures ---------------- */
const texCache={};
function keep(t){ shared.add(t); return t; }
function gradTex(stops,w=8,h=256){ const c=cvs(w,h), x=c.getContext('2d'), g=x.createLinearGradient(0,0,0,h); stops.forEach(s=>g.addColorStop(s[0],s[1])); x.fillStyle=g; x.fillRect(0,0,w,h); return new T.CanvasTexture(c); }
function glowTex(inner,outer){ const key='g'+inner+outer; if(texCache[key]) return texCache[key]; const c=cvs(128,128), x=c.getContext('2d'), g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,inner); g.addColorStop(0.35,outer); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); return texCache[key]=keep(new T.CanvasTexture(c)); }
function glow(inner,outer,size){ const s=new T.Sprite(new T.SpriteMaterial({map:glowTex(inner,outer),blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false})); s.scale.setScalar(size); return s; }
function causticTex(){ if(texCache.caustic) return texCache.caustic; const N=256, c=cvs(N,N), x=c.getContext('2d'), im=x.createImageData(N,N);
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const u=i/N*TAU, v=j/N*TAU;
    const a=Math.sin(u*3+Math.sin(v*2)*1.3)+Math.sin(v*4+Math.sin(u*3+v)*1.1)+Math.sin((u+v)*2+Math.sin(u-v)*1.5);
    const b=Math.sin(u*5-v*2+Math.sin(v*3)*1.2)+Math.sin(v*3+u+Math.sin(u*2)*1.4);
    const l=Math.pow(Math.max(0,1-Math.abs(a)/1.1),5)*0.8+Math.pow(Math.max(0,1-Math.abs(b)/0.9),6)*0.6; const k=Math.min(255,l*255);
    const p=(j*N+i)*4; im.data[p]=k*0.85; im.data[p+1]=k; im.data[p+2]=k; im.data[p+3]=255; }
  x.putImageData(im,0,0); const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; return texCache.caustic=keep(t); }
function dotTex(){ if(texCache.dot) return texCache.dot; const c=cvs(64,64), x=c.getContext('2d'); const g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.5,'rgba(255,255,255,0.6)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); return texCache.dot=keep(new T.CanvasTexture(c)); }
function bubbleTex(){ if(texCache.bub) return texCache.bub; const c=cvs(64,64), x=c.getContext('2d'); x.strokeStyle='rgba(220,250,255,0.9)'; x.lineWidth=4; x.beginPath(); x.arc(32,32,24,0,TAU); x.stroke(); x.fillStyle='rgba(200,240,255,0.18)'; x.fill(); x.fillStyle='rgba(255,255,255,0.95)'; x.beginPath(); x.arc(24,22,6,0,TAU); x.fill(); return texCache.bub=keep(new T.CanvasTexture(c)); }
function rayTex(){ if(texCache.ray) return texCache.ray; return texCache.ray=keep(gradTex([[0,'rgba(200,255,250,1)'],[0.65,'rgba(60,90,90,1)'],[1,'rgba(0,0,0,1)']],4,128)); }

/* ---------------- environment pieces ---------------- */
function gradSphere(g,stops,r=900){ const m=new T.Mesh(new T.SphereGeometry(r,32,16),new T.MeshBasicMaterial({map:gradTex(stops),side:T.BackSide,depthWrite:false,fog:false})); g.add(m); return m; }
function waterLights(g,o={}){ const h=new T.HemisphereLight(o.sky||0x9fe8ff,o.ground||0x3a5a50,o.hemi||0.62); g.add(h); const d=new T.DirectionalLight(o.sun||0xfff6e0,o.int||0.85); d.position.set(...(o.dir||[3,10,4])); g.add(d); return {h,d}; }
function sandFloor(g,W=60,o={}){ const seg=Math.round(48*Q.count)+16; const geo=new T.PlaneGeometry(W,W,seg,seg); geo.rotateX(-PI/2);
  const p=geo.attributes.position, c=new Float32Array(p.count*3), base=col(o.color||0xc9b386), dark=col(o.dark||0x95805a);
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); const n=fbm3(x*0.12,0,z*0.12); const rip=Math.sin(x*2.2+Math.sin(z*0.7)*1.5)*0.03; const dist=Math.hypot(x,z);
    const y=(n-0.5)*(o.bump||1.2)+rip+(dist>W*0.3?(dist-W*0.3)*0.08:0); p.setY(i,y+(o.y||0)); const k=clamp(n*1.2-0.1+(h3(x,0,z)-0.5)*0.15); const cc=base.clone().lerp(dark,k); c.set([cc.r,cc.g,cc.b],i*3); }
  geo.setAttribute('color',new T.BufferAttribute(c,3)); geo.computeVertexNormals();
  const floor=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0})); g.add(floor);
  const anims=[];
  if(o.caustics!==false){ [1,-1].forEach((s,i)=>{ const cm=new T.MeshBasicMaterial({map:causticTex().clone(),transparent:true,opacity:o.cOp||0.18,blending:T.AdditiveBlending,depthWrite:false}); cm.map.needsUpdate=true; cm.map.wrapS=cm.map.wrapT=T.RepeatWrapping; cm.map.repeat.set(W/(7+i*2),W/(7+i*2));
    const m=new T.Mesh(geo,cm); m.position.y=0.02+i*0.01; g.add(m); anims.push((dt,t)=>{ cm.map.offset.set(t*0.012*s,t*0.009); }); }); }
  floor.userData.anims=anims; return floor; }
S.heightAt=null;
function lightRays(g,n=8,o={}){ const grp=new T.Group(); const mat=new T.MeshBasicMaterial({map:rayTex(),transparent:true,opacity:o.op||0.12,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,color:o.color||0xbff8ff});
  const rays=[]; for(let i=0;i<n;i++){ const h=o.h||16, r1=0.3+rnd()*0.6; const m=new T.Mesh(new T.CylinderGeometry(r1*0.4,r1*2.2,h,12,1,true),mat); m.position.set((rnd()-0.5)*(o.spread||22),(o.top||9)-h/2,(rnd()-0.5)*(o.spread||22)*0.6-2); m.rotation.z=0.18+(rnd()-0.5)*0.08; m.rotation.x=(rnd()-0.5)*0.1; m.userData.ph=rnd()*TAU; grp.add(m); rays.push(m); }
  g.add(grp); grp.userData.anim=(dt,t)=>{ rays.forEach(r=>{ r.material.opacity=(o.op||0.12); r.scale.x=1+0.15*Math.sin(t*0.6+r.userData.ph); }); }; return grp; }
function particles(g,n,box,o={}){ const p=new Float32Array(n*3), sp=new Float32Array(n);
  for(let i=0;i<n;i++){ p.set([(rnd()-0.5)*box[0],(rnd()-0.5)*box[1]+(o.cy||0),(rnd()-0.5)*box[2]],i*3); sp[i]=0.4+rnd(); }
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(p,3));
  const pts=new T.Points(geo,new T.PointsMaterial({size:o.size||0.08,map:o.bubble?bubbleTex():dotTex(),transparent:true,opacity:o.op||0.7,depthWrite:false,color:o.color||0xffffff,blending:o.add?T.AdditiveBlending:T.NormalBlending,sizeAttenuation:true}));
  g.add(pts); const top=(o.cy||0)+box[1]/2, bot=(o.cy||0)-box[1]/2;
  pts.userData.anim=(dt,t)=>{ const a=geo.attributes.position; for(let i=0;i<n;i++){ let y=a.getY(i)+dt*(o.vy||0.6)*sp[i]; if(y>top) y=bot; if(y<bot) y=top; a.setY(i,y); if(o.wobble) a.setX(i,a.getX(i)+Math.sin(t*2+i)*dt*0.1); } a.needsUpdate=true; };
  return pts; }
function waterSurfaceBelow(g,y=10,W=120){ const m=new T.Mesh(new T.PlaneGeometry(W,W),new T.MeshBasicMaterial({color:0x9ff4ff,transparent:true,opacity:0.35,side:T.DoubleSide,depthWrite:false,fog:false})); m.rotation.x=PI/2; m.position.y=y; g.add(m);
  const cm=new T.MeshBasicMaterial({map:causticTex(),transparent:true,opacity:0.5,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,fog:false}); const m2=new T.Mesh(new T.PlaneGeometry(W,W),cm); m2.rotation.x=PI/2; m2.position.y=y-0.05; g.add(m2);
  return m; }
function lumpyGeo(r,detail,amt,seed=1){ const geo=new T.IcosahedronGeometry(r,detail); const p=geo.attributes.position, v=new T.Vector3();
  for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const n=v.clone().normalize(); const f=1+amt*(fbm3(n.x*1.6+seed,n.y*1.6,n.z*1.6)-0.5)*2; v.copy(n.multiplyScalar(r*f)); p.setXYZ(i,v.x,v.y,v.z); }
  geo.computeVertexNormals(); return geo; }
function rock(r=1,color=0x6c6a62,seed=rnd()*50){ const m=new T.Mesh(lumpyGeo(r,2,0.35,seed),new T.MeshStandardMaterial({color,roughness:1,flatShading:true})); m.scale.y=0.6; return m; }

/* ---------------- generic creature body ----------------
   A sphere with its poles along x (+x = head), reshaped by a profile.
   colorFn(s, ny, nz, x, y, z) -> [r,g,b]   s: -1 tail .. 1 head ; ny: -1 belly .. 1 back */
function bodyGeo(len,h,w,a,b,colorFn,o={}){ const sx=o.seg||Q.seg+8, sy=Math.round((o.seg||Q.seg+8)*0.6);
  const geo=new T.SphereGeometry(1,sx,sy); geo.rotateZ(-PI/2);
  const p=geo.attributes.position, c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){ const s=clamp(p.getX(i),-1,1), y=p.getY(i), z=p.getZ(i); const r=Math.hypot(y,z)||1e-6, dy=y/r, dz=z/r;
    const u=(s+1)/2; let P=Math.pow(Math.max(0,Math.sin(PI*Math.pow(u,a))),b); if(o.blunt) P=Math.max(P,Math.min(1,Math.sqrt(Math.max(0,1-s*s))*o.blunt)*(u>0.5?1:0));
    const X=s*len/2, Y=dy*P*h*(dy<0?(o.belly||1):1), Z=dz*P*w; p.setXYZ(i,X,Y,Z); const cc=colorFn(s,dy,dz,X,Y,Z); c.set(cc,i*3); }
  geo.setAttribute('color',new T.BufferAttribute(c,3)); geo.computeVertexNormals(); return geo; }
function vmat(o={}){ return new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:0.5,metalness:0.05},o)); }
function smat(color,o={}){ return new T.MeshStandardMaterial(Object.assign({color,roughness:0.6,metalness:0.02},o)); }
function finMesh(pts,color,o={}){ const sh=new T.Shape(); sh.moveTo(pts[0][0],pts[0][1]); if(o.smooth) sh.splineThru(pts.slice(1).map(q=>new T.Vector2(q[0],q[1]))); else pts.slice(1).forEach(q=>sh.lineTo(q[0],q[1])); sh.lineTo(pts[0][0],pts[0][1]);
  return new T.Mesh(new T.ShapeGeometry(sh,8),smat(color,Object.assign({side:T.DoubleSide,transparent:o.op!==undefined,opacity:o.op===undefined?1:o.op},o.mat||{}))); }
function eye(r,o={}){ const g=new T.Group(); const w=new T.Mesh(new T.SphereGeometry(r,16,12),smat(o.white||0xf4f4f0,{roughness:0.2})); g.add(w);
  const pu=new T.Mesh(new T.SphereGeometry(r*(o.pupil||0.62),16,12),smat(0x050505,{roughness:0.1})); pu.position.z=r*0.5; g.add(pu);
  const hl=new T.Mesh(new T.SphereGeometry(r*0.18,8,6),new T.MeshBasicMaterial({color:0xffffff})); hl.position.set(r*0.25,r*0.3,r*0.95); g.add(hl); return g; }
function pairEyes(g,r,x,y,z,o){ [-1,1].forEach(s=>{ const e=eye(r,o); e.position.set(x,y,z*s); e.rotation.y=s>0?0.15:PI-0.15; g.add(e); }); }
function noiseCol(base,amt,x,y,z,f=3){ const n=fbm3(x*f+10,y*f,z*f,3)-0.5; return [clamp(base[0]+n*amt),clamp(base[1]+n*amt),clamp(base[2]+n*amt)]; }


/* ================= DINOSAUR MODELS (unit length 1, nose at +x; scale by real length) ================= */
const rgb=a=>new T.Color(a[0],a[1],a[2]);
const at=(m,x,y,z)=>{ m.position.set(x,y,z); return m; };
function skinFn(base,belly,stripe,sf=40,noise=0.18){ return (s,ny,nz,x,y,z)=>{ let c=[mix(belly[0],base[0],sstep(-0.55,0.15,ny)),mix(belly[1],base[1],sstep(-0.55,0.15,ny)),mix(belly[2],base[2],sstep(-0.55,0.15,ny))];
  if(stripe&&ny>0.15&&Math.sin(x*sf+Math.sin(z*sf*0.5))>0.45) c=[mix(c[0],stripe[0],0.75),mix(c[1],stripe[1],0.75),mix(c[2],stripe[2],0.75)];
  const n=(fbm3(x*25+3,y*25,z*25,3)-0.5)*noise; return [clamp(c[0]+n),clamp(c[1]+n),clamp(c[2]+n)]; }; }
function taperTube(pts,seg,r0,r1,radial,cf,prof){ const curve=new T.CatmullRomCurve3(pts.map(p=>V(p))); const geo=new T.TubeGeometry(curve,seg,1,radial,false); const p=geo.attributes.position, c=new Float32Array(p.count*3); const ctr=new T.Vector3(), v=new T.Vector3();
  for(let j=0;j<=seg;j++){ curve.getPointAt(j/seg,ctr); const u=j/seg; const r=prof?prof(u,r0,r1):mix(r0,r1,u); for(let k=0;k<=radial;k++){ const i=j*(radial+1)+k; v.fromBufferAttribute(p,i).sub(ctr); const ny=v.y; v.multiplyScalar(r).add(ctr); p.setXYZ(i,v.x,v.y,v.z); const cc=cf?cf(u,ny,0,v.x,v.y,v.z):[1,1,1]; c.set(cc,i*3); } }
  geo.setAttribute('color',new T.BufferAttribute(c,3)); geo.computeVertexNormals(); return geo; }
const tubeSkin=(skin)=>(u,ny,nz,x,y,z)=>skin(0,ny,0,x,y,z);
/* leg: hip pivot at origin; thigh forward (th1), shin back (th2); returns {pivot,knee,h} */
function makeLeg(a,b,th1,th2,r,mat,o={}){ const pivot=new T.Group(); const tg=new T.Group(); tg.rotation.z=th1; pivot.add(tg);
  const thigh=new T.Mesh(new T.CylinderGeometry(r*0.8,r*(o.pillar?0.98:1.15),a,10),mat); thigh.position.y=-a/2; tg.add(thigh);
  const hipB=new T.Mesh(new T.SphereGeometry(r*(o.pillar?0.95:1.15),10,8),mat); tg.add(hipB);
  const knee=new T.Group(); knee.position.y=-a; tg.add(knee); const kn=new T.Mesh(new T.SphereGeometry(r*(o.pillar?0.74:0.8),10,8),mat); knee.add(kn);
  const sh=new T.Group(); sh.rotation.z=-(th1+th2); knee.add(sh); const shin=new T.Mesh(new T.CylinderGeometry(r*(o.shinTop||0.55),r*0.75,b,10),mat); shin.position.y=-b/2; sh.add(shin);
  const foot=new T.Group(); foot.position.y=-b; foot.rotation.z=th2; sh.add(foot); const fl=o.foot||r*2.2;
  if(o.pillar){ const pad=new T.Mesh(new T.CylinderGeometry(r*0.85,r*1.0,r*0.6,12),mat); pad.position.y=-r*0.1; foot.add(pad); }
  else { const pad=new T.Mesh(new T.SphereGeometry(1,10,6),mat); pad.scale.set(fl*0.45,r*0.35,r*0.7); pad.position.set(fl*0.15,-r*0.15,0); foot.add(pad);
    const cm=o.claw||smat(0x2a2418); [-1,0,1].forEach(k=>{ const t=new T.Mesh(new T.ConeGeometry(r*0.22,fl*0.45,6),cm); t.rotation.z=-PI/2; t.position.set(fl*0.55,-r*0.2,k*r*0.45); t.rotation.y=-k*0.35; foot.add(t); });
    if(o.sickle){ const c=new T.Mesh(new T.TorusGeometry(r*0.6,r*0.12,5,10,PI*0.8),cm); c.position.set(fl*0.15,r*0.3,r*0.5); c.rotation.z=0.4; foot.add(c); } }
  const h=a*Math.cos(th1)+b*Math.cos(th2)+(o.pillar?r*0.4:r*0.4);
  return {pivot,knee:sh,base:-(th1+th2),h}; }
function walkAnim(legs,dt,t,amp,ph=0){ legs.forEach((l,i)=>{ const p=t*l.sp+ph+(l.off||0); l.pivot.rotation.z=Math.sin(p)*amp; l.knee.rotation.z=l.base-Math.max(0,Math.sin(p+1.2))*amp*0.9; }); }


/* ---------- sculpted ("lofted") bodies: smooth one-piece shapes along a spine ---------- */
let scaleT=null;
function scaleTex(){ if(scaleT) return scaleT; const N=256, G=18, c=cvs(N,N), x=c.getContext('2d'), im=x.createImageData(N,N); const pts=[];
  for(let gy=0;gy<G;gy++) for(let gx=0;gx<G;gx++) pts.push([(gx+0.15+rnd()*0.7)/G,(gy+0.15+rnd()*0.7)/G]);
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const u=i/N, v=j/N, cx=Math.floor(u*G), cy=Math.floor(v*G); let d1=9,d2=9;
    for(let oy=-1;oy<=1;oy++) for(let ox=-1;ox<=1;ox++){ const gx=(cx+ox+G)%G, gy=(cy+oy+G)%G; const p=pts[gy*G+gx]; let dx=p[0]+((cx+ox)<0?-1:(cx+ox)>=G?1:0)-u, dy=p[1]+((cy+oy)<0?-1:(cy+oy)>=G?1:0)-v; const d=Math.hypot(dx,dy); if(d<d1){ d2=d1; d1=d; } else if(d<d2) d2=d; }
    const e=clamp((d2-d1)*G*2.2); const k=Math.round((0.5+0.5*Math.pow(e,0.5))*255); const p=(j*N+i)*4; im.data[p]=im.data[p+1]=im.data[p+2]=k; im.data[p+3]=255; }
  x.putImageData(im,0,0); scaleT=new T.CanvasTexture(c); scaleT.wrapS=scaleT.wrapT=T.RepeatWrapping; shared.add(scaleT); return scaleT; }
function skinMat(o={}){ return new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:0.82,metalness:0,bumpMap:scaleTex(),bumpScale:(o.bump||0.9)*0.32},o.mat||{})); }
/* nodes: [x,y,z, halfWidth, top, bottom]; colorFn(t, up(-1..1), x,y,z) */
function loftGeo(nodes,o={}){ const seg=o.seg||Math.max(30,nodes.length*12), rad=o.rad||20;
  const pc=new T.CatmullRomCurve3(nodes.map(n=>new T.Vector3(n[0],n[1],n[2]||0)),false,'centripetal'); const rc=new T.CatmullRomCurve3(nodes.map(n=>new T.Vector3(n[3],n[4],n[5])));
  const pos=new Float32Array((seg+1)*(rad+1)*3), uv=new Float32Array((seg+1)*(rad+1)*2), cl=new Float32Array((seg+1)*(rad+1)*3), idx=[];
  const P=new T.Vector3(), Tn=new T.Vector3(), up=new T.Vector3(0,1,0), side=new T.Vector3(), nor=new T.Vector3(), Rr=new T.Vector3(); let k=0;
  for(let i=0;i<=seg;i++){ const t=i/seg; pc.getPoint(t,P); pc.getTangent(t,Tn); rc.getPoint(t,Rr); const w=Math.max(Rr.x,0.0004), tp=Math.max(Rr.y,0.0004), bt=Math.max(Rr.z,0.0004);
    side.crossVectors(Tn,up); if(side.lengthSq()<1e-6) side.set(0,0,1); side.normalize(); nor.crossVectors(side,Tn).normalize();
    for(let j=0;j<=rad;j++){ const a=j/rad*TAU, c=Math.cos(a), s=Math.sin(a); const bump=o.bump?1+o.bump(t,a):1; const h=(s>0?tp:bt)*s;
      const X=P.x+(side.x*c*w+nor.x*h)*bump, Y=P.y+(side.y*c*w+nor.y*h)*bump, Z=P.z+(side.z*c*w+nor.z*h)*bump;
      pos[k*3]=X; pos[k*3+1]=Y; pos[k*3+2]=Z; uv[k*2]=t*(o.ur||8)*2.2; uv[k*2+1]=j/rad*(o.vr||3)*2.2; const cc=o.color?o.color(t,s,X,Y,Z):[1,1,1]; cl[k*3]=cc[0]; cl[k*3+1]=cc[1]; cl[k*3+2]=cc[2]; k++; } }
  for(let i=0;i<seg;i++) for(let j=0;j<rad;j++){ const a=i*(rad+1)+j, b=a+rad+1; idx.push(a,b,a+1,b,b+1,a+1); }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(pos,3)); g.setAttribute('uv',new T.BufferAttribute(uv,2)); g.setAttribute('color',new T.BufferAttribute(cl,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* natural colouring: dark back, pale belly, soft stripes and mottling */
function palette(back,side,belly,o={}){ return (t,up,x,y,z)=>{ const k=sstep(-0.65,0.1,up), k2=sstep(0.2,0.85,up); let c=[mix(belly[0],side[0],k),mix(belly[1],side[1],k),mix(belly[2],side[2],k)]; c=[mix(c[0],back[0],k2),mix(c[1],back[1],k2),mix(c[2],back[2],k2)];
  if(o.stripe&&up>0.05){ const st=Math.sin(x*o.sf+Math.sin(z*o.sf*0.4)*0.8+fbm3(x*6,y*6,z*6,2)*3); if(st>0.55){ const m=(st-0.55)*2*o.stripeAmt*sstep(0.05,0.6,up); c=[mix(c[0],o.stripe[0],m),mix(c[1],o.stripe[1],m),mix(c[2],o.stripe[2],m)]; } }
  const n=(fbm3(x*(o.nf||30),y*(o.nf||30),z*(o.nf||30),3)-0.5)*(o.noise||0.22); const n2=(fbm3(x*7+9,y*7,z*7,2)-0.5)*0.12; return [clamp(c[0]+n+n2),clamp(c[1]+n+n2*0.8),clamp(c[2]+n+n2*0.6)]; }; }
function lmesh(nodes,mat,o){ return new T.Mesh(loftGeo(nodes,o),mat); }
/* legs: muscular thigh, slim shin, foot with toes (or round sauropod foot) */
function makeLegL(a,b,th1,th2,r,mat,o={}){ const pivot=new T.Group(); const tg=new T.Group(); tg.rotation.z=th1; pivot.add(tg); const col=o.color;
  tg.add(lmesh([[0,r*0.4,0,r*1.25,r*1.35,r*1.5],[0,-a*0.35,0,r*1.2,r*1.25,r*1.45],[0,-a*0.8,0,r*0.85,r*0.85,r*0.9],[0,-a-r*0.2,0,r*0.62,r*0.62,r*0.62]],mat,{seg:16,rad:14,color:col,ur:2,vr:2}));
  const sh=new T.Group(); sh.position.y=-a; sh.rotation.z=-(th1+th2); tg.add(sh);
  const pl=!!o.pillar; sh.add(lmesh(pl?[[0,r*0.2,0,r*0.78,r*0.8,r*0.8],[0,-b*0.5,0,r*0.72,r*0.75,r*0.75],[0,-b,0,r*0.8,r*0.82,r*0.82]]:[[0,r*0.2,0,r*0.62,r*0.65,r*0.7],[0,-b*0.45,0,r*0.48,r*0.5,r*0.55],[0,-b,0,r*0.38,r*0.4,r*0.4]],mat,{seg:14,rad:12,color:col,ur:2,vr:2}));
  const foot=new T.Group(); foot.position.y=-b; foot.rotation.z=th2; sh.add(foot); const fl=o.foot||r*2.4; const cm=o.claw||smat(0x2a2418,{roughness:0.5});
  if(pl){ const pad=lmesh([[0,0.05*r,0,r*0.8,r*0.82,r*0.82],[0,-r*0.3,0,r*0.88,r*0.88,r*0.88],[0,-r*0.42,0,r*0.86,r*0.86,r*0.86]],mat,{seg:6,rad:16,color:col}); foot.add(pad);
    for(let i=0;i<4;i++){ const n=new T.Mesh(new T.SphereGeometry(r*0.2,6,4),smat(0x3a342a)); const a2=-0.6+i*0.4; n.position.set(Math.cos(a2)*r*0.92,-r*0.32,Math.sin(a2)*r*0.92); n.scale.y=0.6; foot.add(n); } }
  else { foot.add(lmesh([[-r*0.2,0,0,r*0.36,r*0.3,r*0.25],[fl*0.35,-r*0.22,0,r*0.48,r*0.2,r*0.18],[fl*0.55,-r*0.28,0,r*0.4,r*0.15,r*0.12]],mat,{seg:10,rad:10,color:col}));
    [-1,0,1].forEach(kk=>{ const toe=lmesh([[fl*0.5,-r*0.28,0,r*0.16,r*0.14,r*0.1],[fl*0.85,-r*0.33,kk*r*0.22,r*0.12,r*0.1,r*0.08],[fl*1.02,-r*0.36,kk*r*0.3,r*0.08,r*0.06,r*0.06]],mat,{seg:8,rad:8,color:col}); toe.position.z=kk*r*0.3; foot.add(toe);
      const cl=new T.Mesh(new T.ConeGeometry(r*0.08,r*0.35,6),cm); cl.rotation.z=-PI/2-0.3; cl.position.set(fl*1.08,-r*0.4,kk*r*0.62); foot.add(cl); });
    if(o.sickle){ const c=new T.Mesh(new T.TorusGeometry(r*0.45,r*0.1,5,10,PI*0.9),cm); c.position.set(fl*0.35,r*0.15,r*0.45); c.rotation.z=0.6; foot.add(c); } }
  const h=a*Math.cos(th1)+b*Math.cos(th2)+(pl?r*0.42:r*0.36); return {pivot,knee:sh,base:-(th1+th2),h}; }
function legsFor(g,mat,specs){ const legs=specs.map(s=>{ const c0=s.color; const l=makeLegL(s.a,s.b,s.th1,s.th2,s.r,mat,Object.assign({},s,{color:c0?(t,u,x,y,z)=>c0(t,0.12*u-0.05,x,y,z):null})); l.pivot.position.set(s.x,0,s.z); l.sp=s.sp||3; l.off=s.off||0; g.add(l.pivot); return l; });
  specs.forEach((s,i)=>legs[i].pivot.position.y=legs[i].h); return legs; }
function teethRow(par,n,x0,x1,y,z,len,down=true,m){ m=m||smat(0xf3ecd6,{roughness:0.35}); for(let i=0;i<n;i++){ const x=mix(x0,x1,i/(n-1)); [-1,1].forEach(sd=>{ const t=new T.Mesh(new T.ConeGeometry(len*0.28,len,5),m); if(down) t.rotation.z=PI; t.position.set(x,y,z*sd*(1-i/n*0.35)); par.add(t); }); } }

/* ---------- THEROPODS: T. rex, Allosaurus, Spinosaurus ---------- */
function makeTheropod(L=12,o={}){ const g=new T.Group(); const col=palette(o.back||[0.3,0.25,0.15],o.side||[0.47,0.4,0.25],o.belly||[0.78,0.7,0.52],{stripe:o.stripe||[0.2,0.15,0.08],sf:o.sf||70,stripeAmt:0.55});
  const M=skinMat(); const legs=legsFor(g,M,[-1,1].map((sd,i)=>({a:o.la||0.17,b:o.lb||0.17,th1:0.35,th2:0.55,r:o.legR||0.036,x:-0.03,z:0.065*sd,sp:4,off:i*PI,foot:0.1,color:col})));
  const H=legs[0].h, hs=o.head||1, sail=o.sail;
  const bk=o.bulk||1;
  const body=lmesh([[-0.22,H+0.05,0,0.01,0.01,0.01],[-0.13,H+0.06,0,0.08*bk,0.085*bk,0.095*bk],[-0.04,H+0.07,0,0.095*bk,0.1*bk,0.13*bk],[0.05,H+0.065,0,0.09*bk,0.095*bk,0.14*bk],[0.13,H+0.08,0,0.07*bk,0.08*bk,0.105*bk],
     [0.19,H+0.12,0,0.056*hs,0.06*hs,0.065*hs],[0.235,H+0.15,0,0.055*hs,0.058*hs,0.058*hs],[0.3,H+0.162,0,0.06*hs,0.064*hs,0.055*hs],[0.38,H+0.155,0,0.048*hs,0.052*hs,0.04*hs],[0.45*o.snout,H+0.145,0,0.031*hs,0.035*hs,0.026*hs],[0.48*o.snout,H+0.138,0,0.009,0.009,0.007],[0.485*o.snout,H+0.137,0,0.001,0.001,0.001]],M,{color:col,ur:14,vr:4});
  g.add(body);
  const jawP=new T.Group(); jawP.position.set(0.27,H+0.115,0); g.add(jawP);
  jawP.add(lmesh([[0,0,0,0.04*hs,0.02,0.028],[0.08,-0.005,0,0.036*hs,0.016,0.022*hs],[(0.45*o.snout-0.27),-0.005,0,0.022*hs,0.012,0.014],[(0.475*o.snout-0.27),-0.004,0,0.004,0.004,0.004]],M,{color:col,seg:20,rad:14}));
  const upTeeth=new T.Group(); g.add(upTeeth); teethRow(upTeeth,o.teeth||9,0.31,0.45*o.snout,H+0.112,0.033*hs,0.022*hs); teethRow(jawP,(o.teeth||9)-1,0.05,0.45*o.snout-0.29,0.006,0.028*hs,0.016*hs,false);
  [-1,1].forEach(sd=>{ const e=eye(0.011*hs,{white:0xd8a830,pupil:0.62}); e.position.set(0.3,H+0.175,0.043*hs*sd); e.rotation.y=sd>0?0.2:PI-0.2; g.add(e);
    const brow=new T.Mesh(new T.SphereGeometry(0.014*hs,8,6),M); brow.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(brow.geometry.attributes.position.count*3).fill(0.35),3)); brow.scale.set(1.4,0.6,1); brow.position.set(0.3,H+0.19,0.038*hs*sd); g.add(brow);
    const nos=new T.Mesh(new T.SphereGeometry(0.005,6,4),smat(0x1a120a)); nos.position.set(0.455*o.snout,H+0.142,0.016*sd); g.add(nos); });
  const arms=[]; [-1,1].forEach(sd=>{ const arm=new T.Group(); arm.position.set(0.15,H+0.03,0.065*sd); const al=o.arm||0.06; arm.add(lmesh([[0,0,0,0.016,0.016,0.016],[0.01,-al*0.5,0,0.012,0.012,0.012],[0.02,-al,0,0.009,0.009,0.009]],M,{color:col,seg:8,rad:8}));
    for(let f=0;f<(o.fingers||2);f++){ const fc=new T.Mesh(new T.ConeGeometry(0.004,0.02,5),smat(0x2a2418)); fc.position.set(0.026,-al-0.006,(f-(o.fingers||2)/2+0.5)*0.008); fc.rotation.z=PI-0.5; arm.add(fc); } arm.rotation.z=0.5; g.add(arm); arms.push(arm); });
  const tail=new T.Group(); tail.position.set(-0.14,H+0.065,0); g.add(tail); const tw=o.paddle?0.6:1, tt=o.paddle?1.7:1;
  tail.add(lmesh([[0.05,0,0,0.07,0.075,0.08],[-0.08,-0.005,0,0.06*tw,0.062*tt,0.065*tt],[-0.22,-0.02,0,0.04*tw,0.045*tt,0.045*tt],[-0.38,-0.05,0,0.022*tw,0.03*tt,0.028*tt],[-0.52,-0.08,0,0.008,0.012*tt,0.01*tt],[-0.56,-0.09,0,0.001,0.001,0.001]],M,{color:col,ur:10,vr:3}));
  if(sail){ const sm=skinMat({mat:{side:T.DoubleSide}}); const sg=new T.Shape(); sg.moveTo(-0.16,0); sg.bezierCurveTo(-0.12,0.08,-0.02,0.17,0.05,0.16); sg.bezierCurveTo(0.12,0.14,0.15,0.06,0.18,0); sg.lineTo(-0.16,0); const geo=new T.ShapeGeometry(sg,16);
    const p=geo.attributes.position, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const y=p.getY(i), x=p.getX(i); const st=Math.sin(x*120)>0.7; const cc=[mix(0.55,0.85,y/0.16)-(st?0.12:0),mix(0.32,0.45,y/0.16)-(st?0.08:0),mix(0.2,0.25,y/0.16)]; c.set(cc,i*3); } geo.setAttribute('color',new T.BufferAttribute(c,3));
    const s=new T.Mesh(geo,sm); s.position.set(0,H+0.12,0); g.add(s); }
  let roar=0; g.userData.roar=()=>{ roar=1.6; };
  g.userData.anim=(dt,t)=>{ const w=g.userData.walk||0; walkAnim(legs,dt,t,0.42*w); tail.rotation.y=Math.sin(t*1.1)*0.1; tail.rotation.z=Math.sin(t*0.8)*0.03+Math.sin(t*4)*0.015*w;
    if(roar>0){ roar-=dt; jawP.rotation.z=-0.5*Math.min(1,Math.sin(Math.min(1,(1.6-roar)/1.6)*PI)*1.6); } else jawP.rotation.z=-0.03-0.02*Math.sin(t*0.7);
    arms.forEach((a,i)=>a.rotation.z=0.5+Math.sin(t*1.5+i)*0.05); body.position.y=Math.abs(Math.sin(t*4))*0.006*w; };
  g.userData.head=jawP; g.userData.H=H; g.scale.setScalar(L); return g; }
const makeTrex=(L)=>makeTheropod(L,{snout:1,head:1.3,teeth:10,legR:0.046,bulk:1.15});
const makeAllo=(L)=>makeTheropod(L,{snout:1,head:0.9,legR:0.04,arm:0.11,fingers:3,back:[0.42,0.25,0.14],side:[0.62,0.42,0.25],belly:[0.85,0.76,0.58],stripe:[0.28,0.14,0.08],sf:90});
const makeSpino=(L)=>makeTheropod(L,{snout:1.22,head:0.8,arm:0.1,fingers:3,la:0.13,lb:0.13,sail:true,paddle:true,teeth:12,back:[0.32,0.3,0.25],side:[0.5,0.47,0.38],belly:[0.82,0.78,0.66],stripe:[0.22,0.2,0.15],sf:60});

/* ---------- small feathered/slim theropods: Velociraptor, Coelophysis, Archaeopteryx ---------- */
function makeRaptor(L=2,o={}){ const g=new T.Group(); const feath=o.feathers!==false; const col=palette(o.back||(feath?[0.35,0.22,0.12]:[0.38,0.36,0.22]),o.side||(feath?[0.62,0.42,0.24]:[0.58,0.5,0.32]),o.belly||[0.92,0.86,0.74],{stripe:o.stripe||[0.18,0.1,0.05],sf:140,stripeAmt:0.6,nf:feath?90:40,noise:feath?0.3:0.2});
  const M=skinMat({bump:feath?0.4:0.8,mat:{roughness:feath?0.95:0.8}});
  const legs=legsFor(g,M,[-1,1].map((sd,i)=>({a:0.12,b:0.13,th1:0.5,th2:0.75,r:0.018,x:0,z:0.04*sd,sp:7,off:i*PI,foot:0.06,sickle:feath||o.sickle,color:col})));
  const H=legs[0].h;
  const body=lmesh([[-0.13,H+0.015,0,0.005,0.005,0.005],[-0.07,H+0.02,0,0.042,0.045,0.05],[0.03,H+0.02,0,0.045,0.05,0.06],[0.11,H+0.04,0,0.03,0.032,0.04],[0.15,H+0.08,0,0.02,0.02,0.022],[0.19,H+0.11,0,0.019,0.02,0.019],[0.23,H+0.118,0,0.022,0.024,0.018],[0.29,H+0.112,0,0.016,0.015,0.012],[0.34,H+0.103,0,0.008,0.007,0.006],[0.355,H+0.1,0,0.001,0.001,0.001]],M,{color:col,ur:14,vr:4}); g.add(body);
  teethRow(g,6,0.27,0.335,H+0.098,0.011,0.007); [-1,1].forEach(sd=>{ const e=eye(0.007,{white:0xe8b030,pupil:0.55}); e.position.set(0.235,H+0.128,0.016*sd); e.rotation.y=sd>0?0.25:PI-0.25; g.add(e); });
  const tail=new T.Group(); tail.position.set(-0.1,H+0.02,0); g.add(tail); tail.add(lmesh([[0.04,0,0,0.04,0.042,0.045],[-0.08,-0.003,0,0.026,0.026,0.028],[-0.3,-0.008,0,0.014,0.014,0.014],[-0.52,-0.012,0,0.005,0.005,0.005],[-0.56,-0.012,0,0.001,0.001,0.001]],M,{color:col,ur:10,vr:3}));
  if(feath){ const fm=new T.MeshStandardMaterial({color:rgb(o.wing||[0.42,0.26,0.14]),side:T.DoubleSide,roughness:1});
    const fan=(len,wid,n)=>{ const gg=new T.Group(); for(let i=0;i<n;i++){ const f=_finMesh([[0,0],[len*0.4,wid*0.5],[len,wid*0.18],[len,-wid*0.18],[len*0.4,-wid*0.5]],fm); f.rotation.z=(i/(n-1)-0.5)*0.5; f.rotation.y=0.02*i; gg.add(f); } return gg; };
    const tf=fan(0.12,0.03,7); tf.rotation.set(-PI/2,0,PI); tf.position.set(-0.44,-0.01,0); tail.add(tf);
    const wings=[]; [-1,1].forEach(sd=>{ const w=new T.Group(); w.position.set(0.1,H+0.015,0.04*sd); w.add(lmesh([[0,0,0,0.01,0.01,0.01],[-0.04,-0.02,0,0.008,0.008,0.008],[-0.06,-0.035,0,0.005,0.005,0.005]],M,{color:col,seg:8,rad:8})); const wf=fan(o.wingLen||0.12,0.035,6); wf.rotation.set(sd*1.3,0,PI+0.4); wf.position.set(-0.02,-0.01,0.006*sd); w.add(wf); g.add(w); wings.push(w); });
    const crest=fan(0.05,0.02,4); crest.rotation.set(0,0,PI*0.85); crest.position.set(0.2,H+0.135,0); g.add(crest); g.userData.wings=wings; }
  else { [-1,1].forEach(sd=>{ const a=new T.Group(); a.position.set(0.11,H+0.02,0.035*sd); a.add(lmesh([[0,0,0,0.009,0.009,0.009],[0.02,-0.04,0,0.006,0.006,0.006],[0.03,-0.06,0,0.003,0.003,0.003]],M,{color:col,seg:8,rad:8})); g.add(a); }); }
  const flap=o.flap||0; g.userData.anim=(dt,t)=>{ const w=g.userData.walk||0; walkAnim(legs,dt,t,0.55*w); tail.rotation.y=Math.sin(t*1.6)*0.06; body.position.y=Math.abs(Math.sin(t*7))*0.005*w; if(flap&&g.userData.wings) g.userData.wings.forEach((wg,i)=>wg.rotation.x=(i?-1:1)*Math.sin(t*9)*0.6*flap); };
  g.scale.setScalar(L); return g; }
const makeCoelo=(L)=>makeRaptor(L,{feathers:false,back:[0.45,0.38,0.22],side:[0.68,0.56,0.36],stripe:[0.3,0.2,0.1]});
const makeArchaeo=(L)=>makeRaptor(L,{back:[0.12,0.12,0.14],side:[0.25,0.24,0.26],belly:[0.6,0.58,0.55],wing:[0.1,0.1,0.12],wingLen:0.22,stripe:[0.05,0.05,0.06]});

/* ---------- QUADRUPEDS ---------- */
function quadLegsL(g,M,col,fx,bx,z,fa,fb,ba,bb,fr,br,o={}){ const specs=[]; [[fx,fa,fb,fr,0],[bx,ba,bb,br,1]].forEach(([x,a,b,r,back])=>[-1,1].forEach((sd,i)=>specs.push({a,b,th1:back?0.14:0.03,th2:back?0.2:0.05,r,x,z:z*sd,pillar:!o.toes,foot:r*2.4,sp:o.sp||2.6,off:i*PI+back*PI*0.5,color:col})));
  const legs=legsFor(g,M,specs); return {legs,Hf:legs[0].h,Hb:legs[2].h}; }
function makeTrike(L=9){ const g=new T.Group(); const col=palette([0.33,0.3,0.22],[0.52,0.47,0.34],[0.75,0.7,0.55],{stripe:[0.25,0.22,0.15],sf:50,stripeAmt:0.4}); const M=skinMat({bump:1.1});
  const {legs,Hf,Hb}=quadLegsL(g,M,col,0.17,-0.2,0.1,0.11,0.11,0.13,0.13,0.042,0.055);
  const body=lmesh([[-0.32,Hb+0.05,0,0.01,0.01,0.01],[-0.24,Hb+0.07,0,0.1,0.1,0.11],[-0.08,Hb+0.08,0,0.15,0.14,0.16],[0.08,Hf+0.09,0,0.14,0.13,0.16],[0.2,Hf+0.08,0,0.09,0.09,0.1],[0.26,Hf+0.07,0,0.06,0.06,0.06],[0.28,Hf+0.07,0,0.01,0.01,0.01]],M,{color:col,ur:12,vr:4}); g.add(body);
  const head=new T.Group(); head.position.set(0.25,Hf+0.07,0); head.rotation.z=-0.22; g.add(head);
  head.add(lmesh([[0,0.01,0,0.075,0.07,0.075],[0.08,0.0,0,0.08,0.075,0.08],[0.16,-0.015,0,0.055,0.05,0.06],[0.22,-0.035,0,0.03,0.03,0.035],[0.26,-0.05,0,0.012,0.01,0.012],[0.27,-0.055,0,0.001,0.001,0.001]],M,{color:col,seg:30,rad:18}));
  const beak=new T.Mesh(new T.ConeGeometry(0.03,0.075,8),smat(0x2e2820,{roughness:0.4})); beak.rotation.z=-PI/2-0.5; beak.position.set(0.255,-0.058,0); head.add(beak);
  const FR=0.21; const fg=new T.CircleGeometry(FR,48,0,PI); const fp=fg.attributes.position, fc=new Float32Array(fp.count*3); for(let i=0;i<fp.count;i++){ const x=fp.getX(i), y=fp.getY(i); const r=Math.hypot(x,y)/FR; const sp=Math.sin(Math.atan2(y,x)*14)>0.6&&r>0.6; const c=r>0.9?[0.36,0.26,0.17]:sp?[0.42,0.2,0.12]:[mix(0.6,0.88,r),mix(0.5,0.55,r),mix(0.36,0.3,r)]; fc.set(c,i*3); }
  fg.setAttribute('color',new T.BufferAttribute(fc,3)); const frill=new T.Mesh(fg,skinMat({mat:{side:T.DoubleSide}})); frill.rotation.set(0,PI/2,0); const fh=new T.Group(); fh.add(frill); fh.position.set(0.02,0.045,0); fh.rotation.z=0.5; head.add(fh);
  for(let i=0;i<15;i++){ const a=i/14*PI; const b=new T.Mesh(new T.ConeGeometry(0.012,0.032,5),smat(0x4a3424)); b.position.set(0,Math.sin(a)*FR*1.01,Math.cos(a)*FR*1.01); b.rotation.x=-(a-PI/2); fh.add(b); }
  const hm=smat(0xe2d6b8,{roughness:0.45}); const horn=(len,r0)=>{ const pts=[]; for(let i=0;i<=8;i++){ const u=i/8; pts.push(new T.Vector2(r0*(1-u)+0.0015,u*len)); } return new T.Mesh(new T.LatheGeometry(pts,10),hm); };
  [-1,1].forEach(sd=>{ const h=horn(0.21,0.02); h.position.set(0.15,0.06,0.04*sd); h.rotation.z=-0.78; h.rotation.x=sd*0.1; head.add(h); }); const nh=horn(0.06,0.016); nh.position.set(0.22,0.0,0); nh.rotation.z=-0.45; head.add(nh);
  [-1,1].forEach(sd=>{ const e=eye(0.011,{white:0xc89a40,pupil:0.6}); e.position.set(0.12,0.04,0.058*sd); e.rotation.y=sd>0?0.15:PI-0.15; head.add(e); });
  const tail=new T.Group(); tail.position.set(-0.26,Hb+0.07,0); g.add(tail); tail.add(lmesh([[0.05,0,0,0.08,0.08,0.09],[-0.06,-0.015,0,0.06,0.06,0.065],[-0.16,-0.05,0,0.035,0.035,0.035],[-0.26,-0.1,0,0.008,0.008,0.008],[-0.28,-0.11,0,0.001,0.001,0.001]],M,{color:col}));
  g.userData.anim=(dt,t)=>{ const w=g.userData.walk||0; walkAnim(legs,dt,t,0.28*w); tail.rotation.y=Math.sin(t*0.9)*0.14; head.rotation.y=Math.sin(t*0.4)*0.1; head.rotation.z=-0.22+Math.sin(t*0.6)*0.04*(1-w); };
  g.userData.head=head; g.scale.setScalar(L); return g; }
function makeSauropod(L=22,o={}){ const g=new T.Group(); const col=palette(o.back||[0.36,0.37,0.3],o.side||[0.55,0.55,0.46],o.belly||[0.78,0.76,0.66],{stripe:o.stripe||[0.3,0.3,0.24],sf:30,stripeAmt:0.3,noise:0.25}); const M=skinMat({bump:1.2});
  const dip=!!o.dip; const {legs,Hf,Hb}=quadLegsL(g,M,col,dip?0.08:0.11,dip?-0.06:-0.08,0.06,dip?0.12:0.17,dip?0.11:0.15,0.14,0.13,0.04,0.046);
  const ym=(Hf+Hb)/2;
  const body=lmesh([[-0.19,Hb+0.05,0,0.01,0.01,0.01],[-0.12,Hb+0.07,0,0.08,0.08,0.1],[0.0,ym+0.09,0,0.1,0.1,0.13],[0.11,Hf+0.09,0,0.085,0.09,0.11],[0.16,Hf+0.1,0,0.05,0.05,0.06],[0.18,Hf+0.11,0,0.01,0.01,0.01]],M,{color:col,ur:12,vr:4}); g.add(body);
  const neck=new T.Group(); neck.position.set(0.14,Hf+0.09,0); g.add(neck);
  const nk=dip?[[0,0,0,0.055,0.06,0.07],[0.12,0.045,0,0.036,0.04,0.045],[0.25,0.075,0,0.025,0.028,0.03],[0.37,0.085,0,0.019,0.02,0.02],[0.42,0.083,0,0.019,0.018,0.016],[0.46,0.075,0,0.014,0.012,0.01],[0.48,0.071,0,0.005,0.005,0.005],[0.485,0.07,0,0.001,0.001,0.001]]
    :[[0,0,0,0.055,0.06,0.07],[0.04,0.09,0,0.042,0.045,0.05],[0.075,0.18,0,0.032,0.034,0.036],[0.1,0.245,0,0.026,0.028,0.028],[0.125,0.275,0,0.026,0.03,0.024],[0.16,0.28,0,0.022,0.024,0.018],[0.19,0.272,0,0.014,0.014,0.012],[0.2,0.268,0,0.001,0.001,0.001]];
  neck.add(lmesh(nk,M,{color:col,seg:44,ur:10,vr:3})); const hp=nk[nk.length-4]; [-1,1].forEach(sd=>{ const e=eye(0.0055,{white:0x2a2014,pupil:0.85}); e.position.set(hp[0]+0.015,hp[1]+0.012,0.02*sd); e.rotation.y=sd>0?0.2:PI-0.2; neck.add(e); });
  const tail=new T.Group(); tail.position.set(-0.13,Hb+0.06,0); g.add(tail); const tl=dip?1.5:1;
  tail.add(lmesh([[0.05,0,0,0.08,0.08,0.1],[-0.1*tl,-0.04,0,0.05,0.05,0.055],[-0.24*tl,-0.1,0,0.026,0.026,0.026],[-0.36*tl,-0.15,0,0.01,0.01,0.01],[-0.46*tl,-0.17,0,0.003,0.003,0.003]],M,{color:col,ur:12,vr:3,seg:44}));
  if(dip){ const sm=smat(0x3a3428); for(let i=0;i<22;i++){ const s=new T.Mesh(new T.ConeGeometry(0.006,0.016,4),sm); const t=i/21; s.position.set(0.15-t*0.5,ym+0.19-Math.pow(t-0.4,2)*0.4,0); g.add(s); } }
  let reach=0; g.userData.reach=()=>{ reach=4; };
  g.userData.anim=(dt,t)=>{ const w=g.userData.walk||0; walkAnim(legs,dt,t,0.2*w); tail.rotation.y=Math.sin(t*0.6)*(dip?0.25:0.18); let k=0; if(reach>0){ reach-=dt; k=Math.sin(Math.min(1,(4-reach)/4)*PI); } neck.rotation.z=Math.sin(t*0.35)*0.05+k*0.3; neck.rotation.y=Math.sin(t*0.27)*0.15; };
  g.userData.head=neck; g.scale.setScalar(L); return g; }
const makeBrachio=(L)=>makeSauropod(L);
const makeDiplo=(L)=>makeSauropod(L,{dip:true,back:[0.42,0.34,0.24],side:[0.6,0.5,0.36],belly:[0.82,0.76,0.62],stripe:[0.3,0.22,0.14]});
function makeStego(L=9){ const g=new T.Group(); const col=palette([0.33,0.38,0.2],[0.52,0.55,0.32],[0.8,0.76,0.56],{stripe:[0.22,0.26,0.13],sf:60,stripeAmt:0.5}); const M=skinMat();
  const {legs,Hf,Hb}=quadLegsL(g,M,col,0.15,-0.12,0.08,0.075,0.075,0.12,0.12,0.034,0.05);
  const body=lmesh([[-0.27,Hb+0.06,0,0.01,0.01,0.01],[-0.18,Hb+0.08,0,0.085,0.09,0.09],[-0.05,Hb+0.1,0,0.11,0.13,0.13],[0.08,Hf+0.11,0,0.09,0.1,0.11],[0.17,Hf+0.07,0,0.05,0.05,0.055],[0.23,Hf+0.035,0,0.03,0.03,0.03],[0.28,Hf+0.02,0,0.028,0.026,0.024],[0.33,Hf+0.005,0,0.016,0.012,0.014],[0.35,Hf,0,0.001,0.001,0.001]],M,{color:col,ur:12,vr:4}); g.add(body);
  [-1,1].forEach(sd=>{ const e=eye(0.0065,{white:0x2a2014,pupil:0.85}); e.position.set(0.285,Hf+0.032,0.022*sd); e.rotation.y=sd>0?0.2:PI-0.2; g.add(e); });
  const tail=new T.Group(); tail.position.set(-0.2,Hb+0.085,0); g.add(tail); tail.add(lmesh([[0.06,0,0,0.08,0.085,0.09],[-0.08,-0.01,0,0.055,0.055,0.06],[-0.22,-0.05,0,0.03,0.03,0.03],[-0.34,-0.11,0,0.012,0.012,0.012],[-0.37,-0.125,0,0.001,0.001,0.001]],M,{color:col}));
  const sm=smat(0xe2d6b8,{roughness:0.45}); [[-0.29,1],[-0.31,-1],[-0.33,1],[-0.35,-1]].forEach(([x,sd],i)=>{ const sp=new T.Mesh(new T.ConeGeometry(0.011,0.1,8),sm); sp.position.set(x,-0.1-(i>1?0.015:0)+0.02,sd*0.016); sp.rotation.set(sd*-1.15,0,0.6); tail.add(sp); });
  const plateMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:0.6,bumpMap:scaleTex(),bumpScale:0.4});
  const spine=new T.CatmullRomCurve3([new T.Vector3(0.21,Hf+0.07,0),new T.Vector3(0.08,(Hf+Hb)/2+0.2,0),new T.Vector3(-0.06,Hb+0.22,0),new T.Vector3(-0.2,Hb+0.16,0),new T.Vector3(-0.34,Hb+0.08,0),new T.Vector3(-0.48,Hb-0.02,0)]);
  for(let i=0;i<17;i++){ const t=i/16; const p=spine.getPoint(t); const s=Math.pow(Math.sin(PI*(0.08+t*0.84)),0.8)*0.09+0.015; const sd=i%2?1:-1;
    const sh=new T.Shape(); sh.moveTo(-0.42*s,0); sh.quadraticCurveTo(-0.38*s,0.6*s,0,1*s); sh.quadraticCurveTo(0.38*s,0.6*s,0.42*s,0); sh.lineTo(-0.42*s,0); const pg=new T.ShapeGeometry(sh,8);
    const pp=pg.attributes.position, pc=new Float32Array(pp.count*3); for(let k=0;k<pp.count;k++){ const y=pp.getY(k)/s; const vein=Math.sin(pp.getX(k)/s*30+y*8)>0.8; pc.set([mix(0.62,0.82,y)-(vein?0.1:0),mix(0.48,0.32,y)-(vein?0.06:0),mix(0.3,0.2,y)],k*3); } pg.setAttribute('color',new T.BufferAttribute(pc,3));
    const pl=new T.Mesh(pg,plateMat); pl.position.set(p.x,p.y-0.025,sd*0.013); pl.rotation.x=sd*0.1; const par=t>0.62?tail:g; if(par===tail) pl.position.sub(tail.position); par.add(pl); }
  let swing=0; g.userData.swing=()=>{ swing=2.4; };
  g.userData.anim=(dt,t)=>{ const w=g.userData.walk||0; walkAnim(legs,dt,t,0.24*w); let k=0; if(swing>0){ swing-=dt; k=Math.sin((2.4-swing)*PI*2/1.2)*Math.min(1,swing); } tail.rotation.y=Math.sin(t*0.8)*0.12+k*0.6; };
  g.userData.head=body; g.scale.setScalar(L); return g; }
function makeAnky(L=8){ const g=new T.Group(); const col=palette([0.3,0.27,0.2],[0.5,0.44,0.32],[0.76,0.7,0.55],{stripe:[0.22,0.2,0.14],sf:50,stripeAmt:0.3}); const M=skinMat({bump:1.3});
  const {legs,Hf,Hb}=quadLegsL(g,M,col,0.15,-0.13,0.11,0.06,0.06,0.07,0.07,0.04,0.048);
  const body=lmesh([[-0.26,Hb+0.04,0,0.01,0.01,0.01],[-0.18,Hb+0.06,0,0.12,0.08,0.06],[-0.02,Hb+0.07,0,0.17,0.11,0.08],[0.12,Hf+0.07,0,0.14,0.09,0.07],[0.2,Hf+0.06,0,0.08,0.05,0.05],[0.27,Hf+0.05,0,0.08,0.05,0.04],[0.33,Hf+0.04,0,0.05,0.03,0.03],[0.35,Hf+0.035,0,0.001,0.001,0.001]],M,{color:col,ur:12,vr:4}); g.add(body);
  const om=smat(0x4a3e2c,{roughness:0.9,flatShading:true}); for(let i=0;i<60;i++){ const t=rnd(), a=(rnd()-0.5)*2.4; const x=mix(-0.2,0.16,t); const R=0.12*Math.sin(PI*(0.1+t*0.8))+0.04; const o=new T.Mesh(new T.ConeGeometry(0.012+rnd()*0.008,0.02+rnd()*0.015,5),om);
    o.position.set(x,Hb+0.06+Math.cos(a)*R*0.75,Math.sin(a)*R*1.3); o.lookAt(o.position.clone().add(new T.Vector3(0,Math.cos(a),Math.sin(a)))); o.rotateX(PI/2); g.add(o); }
  [-1,1].forEach(sd=>{ const h=new T.Mesh(new T.ConeGeometry(0.012,0.035,5),om); h.position.set(0.27,Hf+0.08,0.06*sd); h.rotation.x=sd*-1.2; g.add(h); const e=eye(0.0065,{white:0x2a2014,pupil:0.85}); e.position.set(0.3,Hf+0.06,0.045*sd); e.rotation.y=sd>0?0.25:PI-0.25; g.add(e); });
  const tail=new T.Group(); tail.position.set(-0.2,Hb+0.06,0); g.add(tail); tail.add(lmesh([[0.05,0,0,0.08,0.06,0.05],[-0.1,-0.02,0,0.04,0.035,0.035],[-0.24,-0.05,0,0.02,0.02,0.02],[-0.3,-0.06,0,0.015,0.015,0.015]],M,{color:col}));
  const club=new T.Group(); club.position.set(-0.32,-0.06,0); tail.add(club); [-1,1].forEach(sd=>{ const b=new T.Mesh(_lumpy(0.035),om); b.scale.set(1.3,0.8,1); b.position.set(0,0,0.025*sd); club.add(b); });
  let swing=0; g.userData.swing=()=>{ swing=2.4; };
  g.userData.anim=(dt,t)=>{ const w=g.userData.walk||0; walkAnim(legs,dt,t,0.22*w); let k=0; if(swing>0){ swing-=dt; k=Math.sin((2.4-swing)*PI*2/1.2)*Math.min(1,swing); } tail.rotation.y=Math.sin(t*0.7)*0.1+k*0.7; };
  g.userData.head=body; g.scale.setScalar(L); return g; }
const _lumpy=(r)=>lumpyGeo(r,1,0.25,rnd()*9);
function makeHadro(L=9,o={}){ const g=new T.Group(); const col=palette(o.back||[0.28,0.36,0.22],o.side||[0.46,0.55,0.34],o.belly||[0.84,0.8,0.62],{stripe:o.stripe||[0.2,0.28,0.15],sf:70,stripeAmt:0.55}); const M=skinMat();
  const {legs,Hf,Hb}=quadLegsL(g,M,col,0.16,-0.08,0.07,0.1,0.1,0.15,0.15,0.026,0.05,{toes:false});
  const body=lmesh([[-0.22,Hb+0.06,0,0.01,0.01,0.01],[-0.13,Hb+0.07,0,0.07,0.08,0.08],[0.0,Hb+0.05,0,0.09,0.095,0.1],[0.12,Hf+0.09,0,0.07,0.075,0.08],[0.2,Hf+0.15,0,0.04,0.04,0.045],[0.25,Hf+0.18,0,0.035,0.04,0.035],[0.3,Hf+0.165,0,0.032,0.032,0.028],[0.36,Hf+0.13,0,0.03,0.016,0.016],[0.39,Hf+0.12,0,0.034,0.01,0.012],[0.395,Hf+0.12,0,0.001,0.001,0.001]],M,{color:col,ur:12,vr:4}); g.add(body);
  [-1,1].forEach(sd=>{ const e=eye(0.0075,{white:0x2a2014,pupil:0.85}); e.position.set(0.27,Hf+0.185,0.027*sd); e.rotation.y=sd>0?0.2:PI-0.2; g.add(e); });
  if(o.crest){ const cr=lmesh([[0.27,Hf+0.19,0,0.012,0.012,0.012],[0.2,Hf+0.24,0,0.014,0.014,0.014],[0.1,Hf+0.27,0,0.013,0.013,0.013],[0.06,Hf+0.28,0,0.01,0.01,0.01],[0.05,Hf+0.28,0,0.001,0.001,0.001]],skinMat(),{color:(t)=>[mix(0.45,0.75,t),mix(0.4,0.3,t),mix(0.25,0.18,t)],seg:24,rad:10}); g.add(cr); }
  if(o.thumb){ const sm=smat(0xe2d6b8); [-1,1].forEach(sd=>{ const s=new T.Mesh(new T.ConeGeometry(0.008,0.035,6),sm); s.position.set(0.18,0.02,0.09*sd); s.rotation.set(sd*-0.5,0,-0.4); g.add(s); }); }
  const tail=new T.Group(); tail.position.set(-0.16,Hb+0.08,0); g.add(tail); tail.add(lmesh([[0.05,0,0,0.065,0.075,0.075],[-0.12,-0.02,0,0.04,0.055,0.055],[-0.3,-0.06,0,0.02,0.03,0.03],[-0.46,-0.1,0,0.006,0.008,0.008],[-0.48,-0.105,0,0.001,0.001,0.001]],M,{color:col}));
  g.userData.anim=(dt,t)=>{ const w=g.userData.walk||0; walkAnim(legs,dt,t,0.28*w); tail.rotation.y=Math.sin(t*0.9)*0.14; };
  g.userData.head=body; g.scale.setScalar(L); return g; }
const makePara=(L)=>makeHadro(L,{crest:true,back:[0.38,0.25,0.14],side:[0.6,0.45,0.28],stripe:[0.25,0.15,0.08]});
const makeIguano=(L)=>makeHadro(L,{thumb:true,back:[0.3,0.32,0.24],side:[0.5,0.52,0.38],stripe:[0.22,0.24,0.16]});
function makePachy(L=4.5){ const g=new T.Group(); const col=palette([0.35,0.28,0.2],[0.6,0.48,0.32],[0.86,0.78,0.62],{stripe:[0.25,0.18,0.1],sf:90,stripeAmt:0.5}); const M=skinMat();
  const legs=legsFor(g,M,[-1,1].map((sd,i)=>({a:0.15,b:0.15,th1:0.4,th2:0.6,r:0.03,x:-0.02,z:0.06*sd,sp:5,off:i*PI,foot:0.08,color:col}))); const H=legs[0].h;
  const body=lmesh([[-0.18,H+0.03,0,0.01,0.01,0.01],[-0.1,H+0.04,0,0.06,0.065,0.07],[0.02,H+0.05,0,0.075,0.08,0.09],[0.12,H+0.07,0,0.05,0.05,0.06],[0.18,H+0.12,0,0.032,0.03,0.032],[0.23,H+0.15,0,0.04,0.05,0.035],[0.29,H+0.14,0,0.03,0.03,0.02],[0.33,H+0.125,0,0.014,0.012,0.01],[0.34,H+0.12,0,0.001,0.001,0.001]],M,{color:col,ur:12,vr:4}); g.add(body);
  const dome=new T.Mesh(new T.SphereGeometry(0.058,20,14,0,TAU,0,PI*0.55),smat(0xb89a72,{roughness:0.5})); dome.position.set(0.235,H+0.165,0); dome.rotation.z=0.2; g.add(dome);
  const km=smat(0x6a5038); for(let i=0;i<10;i++){ const a=i/10*TAU; const k2=new T.Mesh(new T.ConeGeometry(0.006,0.016,4),km); k2.position.set(0.235+Math.cos(a)*0.052,H+0.165,Math.sin(a)*0.052); g.add(k2); }
  [-1,1].forEach(sd=>{ const e=eye(0.008,{white:0xc89a40,pupil:0.7}); e.position.set(0.27,H+0.16,0.03*sd); e.rotation.y=sd>0?0.2:PI-0.2; g.add(e); const a=new T.Group(); a.position.set(0.12,H+0.03,0.045*sd); a.add(lmesh([[0,0,0,0.01,0.01,0.01],[0.02,-0.05,0,0.007,0.007,0.007],[0.03,-0.07,0,0.003,0.003,0.003]],M,{color:col,seg:8,rad:8})); g.add(a); });
  const tail=new T.Group(); tail.position.set(-0.12,H+0.045,0); g.add(tail); tail.add(lmesh([[0.04,0,0,0.055,0.06,0.065],[-0.1,-0.01,0,0.035,0.036,0.038],[-0.28,-0.03,0,0.015,0.015,0.015],[-0.42,-0.05,0,0.002,0.002,0.002]],M,{color:col}));
  g.userData.anim=(dt,t)=>{ const w=g.userData.walk||0; walkAnim(legs,dt,t,0.45*w); tail.rotation.y=Math.sin(t*1.2)*0.08; };
  g.userData.head=body; g.scale.setScalar(L); return g; }

function makePtero(L=1,o={}){ const g=new T.Group(); const bm=smat(0x8a5a3a), wm=new T.MeshStandardMaterial({color:0xc8743a,side:T.DoubleSide,transparent:true,opacity:0.92,roughness:0.8});
  const body=new T.Mesh(new T.SphereGeometry(1,12,8),bm); body.scale.set(0.16,0.05,0.05); g.add(body);
  const head=new T.Group(); head.position.set(0.15,0.03,0); g.add(head); const beak=new T.Mesh(new T.ConeGeometry(0.025,0.22,6),smat(0xe0c080)); beak.rotation.z=-PI/2; beak.position.x=0.13; head.add(beak); const sk=new T.Mesh(new T.SphereGeometry(0.035,10,8),bm); head.add(sk);
  const crest=_finMesh([[0,0],[-0.14,0.05],[-0.02,0.02]],smat(0xd04030,{side:T.DoubleSide})); crest.position.set(0,0.02,0); head.add(crest); pairEyes(head,0.008,0.015,0.01,0.025,{white:0x222222,pupil:0.8});
  const wings=[]; [-1,1].forEach(sd=>{ const w=new T.Group(); w.position.set(0.03,0.01,0.04*sd); const m=_finMesh([[0.05,0],[0.02,0.5],[-0.02,0.52],[-0.12,0.1],[-0.12,0]],wm); m.rotation.x=sd*PI/2; w.add(m); g.add(w); wings.push(w); });
  const ph=rnd()*TAU; g.userData.anim=(dt,t)=>{ const f=Math.sin(t*(o.flap||3)+ph); wings.forEach((w,i)=>{ w.rotation.x=(i?-1:1)*f*0.5; }); head.rotation.y=Math.sin(t*0.7)*0.2; };
  g.scale.setScalar(L); return g; }
function makeBird(L=0.45){ const g=new T.Group(); const skin=skinFn([0.62,0.3,0.15],[0.78,0.5,0.3],[0.45,0.2,0.1],80,0.2); const M=vmat({roughness:1});
  const legs=[]; [-1,1].forEach((sd,i)=>{ const l=makeLeg(0.1,0.12,0.4,0.6,0.012,smat(0xe2b030),{foot:0.07,claw:smat(0xc89020)}); l.pivot.position.set(-0.02,0,0.04*sd); l.sp=6; l.off=i*PI; legs.push(l); g.add(l.pivot); });
  const H=legs[0].h; legs.forEach(l=>l.pivot.position.y=H);
  const body=new T.Mesh(bodyGeo(0.34,0.13,0.11,0.85,0.55,skin),M); body.position.set(0,H+0.09,0); body.rotation.z=0.25; g.add(body);
  const head=new T.Group(); head.position.set(0.15,H+0.25,0); g.add(head); const hs=new T.Mesh(new T.SphereGeometry(0.055,14,10),M); hs.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(hs.geometry.attributes.position.count*3).fill(0.55),3)); head.add(hs);
  const beak=new T.Mesh(new T.ConeGeometry(0.018,0.05,6),smat(0xe2b030)); beak.rotation.z=-PI/2; beak.position.x=0.065; head.add(beak);
  for(let i=0;i<4;i++){ const c=new T.Mesh(new T.SphereGeometry(0.016,8,6),smat(0xd8202a)); c.position.set(0.02-i*0.018,0.055-Math.abs(i-1.5)*0.006,0); head.add(c); } const wt=new T.Mesh(new T.SphereGeometry(0.016,8,6),smat(0xd8202a)); wt.scale.y=1.6; wt.position.set(0.045,-0.045,0); head.add(wt);
  pairEyes(head,0.009,0.03,0.012,0.04,{white:0xe8a020,pupil:0.55});
  const tm=smat(0x2a2018,{side:T.DoubleSide}); for(let i=0;i<5;i++){ const f=_finMesh([[0,0],[-0.05,0.14],[-0.09,0.12],[-0.03,0]],tm); f.position.set(-0.14,H+0.13,(i-2)*0.012); f.rotation.x=(i-2)*0.15; g.add(f); }
  [-1,1].forEach(sd=>{ const w=_finMesh([[0.08,0],[0,0.04],[-0.13,0.02],[-0.15,-0.02],[0,-0.03]],smat(0x7a3a1a,{side:T.DoubleSide})); w.position.set(0.01,H+0.11,0.1*sd); w.rotation.x=sd*0.2; g.add(w); });
  g.userData.anim=(dt,t)=>{ const w=g.userData.walk||0; walkAnim(legs,dt,t,0.4*w); head.position.x=0.15+Math.max(0,Math.sin(t*3))*0.015; head.rotation.y=Math.sin(t*1.3)*0.3; };
  g.scale.setScalar(L/0.45); return g; }
function makePerson(H=1.7,o={}){ const g=new T.Group(); const shirt=smat(o.shirt||0x2f7fd0), pants=smat(o.pants||0x2a3142), skin=smat(o.skin||0xc98a62);
  const body=new T.Mesh(new T.CylinderGeometry(H*0.11,H*0.1,H*0.34,12),shirt); body.position.y=H*0.62; g.add(body);
  const head=new T.Mesh(new T.SphereGeometry(H*0.075,14,10),skin); head.position.y=H*0.88; g.add(head); const hair=new T.Mesh(new T.SphereGeometry(H*0.078,14,10,0,TAU,0,PI*0.5),smat(o.hair||0x2a1a10)); hair.position.y=H*0.885; g.add(hair);
  if(o.hat){ const brim=new T.Mesh(new T.CylinderGeometry(H*0.12,H*0.12,H*0.01,16),smat(0xc8a46a)); brim.position.y=H*0.93; g.add(brim); const top=new T.Mesh(new T.CylinderGeometry(H*0.07,H*0.08,H*0.06,16),smat(0xc8a46a)); top.position.y=H*0.96; g.add(top); }
  [-1,1].forEach(sd=>{ const l=new T.Mesh(new T.CylinderGeometry(H*0.045,H*0.04,H*0.45,8),pants); l.position.set(0,H*0.225,H*0.05*sd); g.add(l); const a=new T.Mesh(new T.CylinderGeometry(H*0.03,H*0.03,H*0.32,8),shirt); a.position.set(0,H*0.62,H*0.14*sd); a.rotation.x=sd*0.12; g.add(a); }); return g; }
function makeBus(L=12){ const g=new T.Group(); const c=cvs(512,128), x=c.getContext('2d'); x.fillStyle='#ffc21a'; x.fillRect(0,0,512,128); x.fillStyle='#1d2a3a'; for(let i=0;i<9;i++) x.fillRect(30+i*52,18,40,40); x.fillStyle='#222'; x.fillRect(0,96,512,8); x.font='bold 22px sans-serif'; x.fillText('SCHOOL BUS',190,88);
  const t=new T.CanvasTexture(c); const mats=[smat(0xffc21a),smat(0xffc21a),smat(0xffc21a),smat(0xffc21a),new T.MeshStandardMaterial({map:t}),new T.MeshStandardMaterial({map:t})];
  const b=new T.Mesh(new T.BoxGeometry(L,L*0.24,L*0.2),mats); b.position.y=L*0.12+L*0.04; g.add(b);
  [-1,1].forEach(sd=>[0.32,-0.3].forEach(xx=>{ const w=new T.Mesh(new T.CylinderGeometry(L*0.045,L*0.045,L*0.03,16),smat(0x111111)); w.rotation.x=PI/2; w.position.set(L*xx,L*0.045,L*0.1*sd); g.add(w); })); return g; }
function _finMesh(pts,mat){ const sh=new T.Shape(); sh.moveTo(pts[0][0],pts[0][1]); pts.slice(1).forEach(q=>sh.lineTo(q[0],q[1])); sh.lineTo(pts[0][0],pts[0][1]); return new T.Mesh(new T.ShapeGeometry(sh,4),mat); }

/* ================= PLANTS & LANDSCAPE ================= */
const frondCache={};
function frondGeo(len=1,w=0.16,arch=0.5){ const key=len+'_'+w+'_'+arch; if(frondCache[key]) return frondCache[key]; const sh=new T.Shape(); const n=12; sh.moveTo(0,0);
  for(let i=1;i<=n;i++){ const y=i/n*len, ww=w*Math.sin(PI*Math.min(1,i/n*1.1))*(1-i/n*0.4); sh.lineTo(ww,y-len/n*0.5); sh.lineTo(ww*0.25,y); }
  for(let i=n;i>=1;i--){ const y=i/n*len, ww=w*Math.sin(PI*Math.min(1,i/n*1.1))*(1-i/n*0.4); sh.lineTo(-ww*0.25,y); sh.lineTo(-ww,y-len/n*0.5); }
  const geo=new T.ShapeGeometry(sh,2); const p=geo.attributes.position, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const y=p.getY(i); p.setZ(i,-y*y*arch/len); const k=0.55+0.45*(y/len); c.set([0.22*k,0.5*k,0.18*k],i*3); }
  geo.setAttribute('color',new T.BufferAttribute(c,3)); geo.computeVertexNormals(); shared.add(geo); return frondCache[key]=geo; }
let frondMat=null; const fMat=()=>{ if(!frondMat){ frondMat=vmat({side:T.DoubleSide,roughness:0.85}); shared.add(frondMat); } return frondMat; };
function fern(s=1){ const g=new T.Group(); const n=7+Math.floor(rnd()*4); for(let i=0;i<n;i++){ const m=new T.Mesh(frondGeo(1,0.16,0.7),fMat()); const pv=new T.Group(); pv.rotation.y=i/n*TAU+rnd()*0.3; m.rotation.x=-0.35-rnd()*0.35; pv.add(m); g.add(pv); } g.scale.setScalar(s); g.userData.ph=rnd()*TAU; g.userData.anim=(dt,t)=>{ g.rotation.z=Math.sin(t*0.9+g.userData.ph)*0.03; }; return g; }
function cycad(s=1){ const g=new T.Group(); const tr=new T.Mesh(new T.CylinderGeometry(0.16,0.22,0.9,10),smat(0x6a5236,{roughness:1})); tr.position.y=0.45; g.add(tr);
  for(let i=0;i<11;i++){ const m=new T.Mesh(frondGeo(0.9,0.12,0.35),fMat()); const pv=new T.Group(); pv.position.y=0.9; pv.rotation.y=i/11*TAU; m.rotation.x=-0.6; pv.add(m); g.add(pv); } g.scale.setScalar(s); return g; }
let conM=null, trunkM=null;
function conifer(s=1,h=6){ if(!conM){ conM=smat(0x1f4a2a,{roughness:0.9,flatShading:true}); trunkM=smat(0x5a3f28,{roughness:1}); shared.add(conM); shared.add(trunkM); }
  const g=new T.Group(); const tr=new T.Mesh(new T.CylinderGeometry(0.12,0.22,h,8),trunkM); tr.position.y=h/2; g.add(tr);
  for(let i=0;i<4;i++){ const r=1.4-i*0.28, y=h*0.45+i*h*0.15; const c=new T.Mesh(new T.ConeGeometry(r,h*0.28,8),conM); c.position.y=y; c.rotation.y=i; g.add(c); } g.scale.setScalar(s); return g; }
function tallTree(s=1,h=9){ if(!conM) conifer(0.01); const g=new T.Group(); const tr=new T.Mesh(new T.CylinderGeometry(0.15,0.3,h,8),trunkM); tr.position.y=h/2; g.add(tr);
  for(let i=0;i<6;i++){ const a=i/6*TAU; const br=new T.Mesh(lumpyGeo(1,1,0.3,i),conM); br.scale.set(1.3,0.55,1.3); br.position.set(Math.cos(a)*1.1,h-0.4+(i%2)*0.6,Math.sin(a)*1.1); g.add(br); }
  const top=new T.Mesh(lumpyGeo(1.2,1,0.3,9),conM); top.scale.y=0.6; top.position.y=h+0.4; g.add(top); g.scale.setScalar(s); return g; }
function horsetail(s=1){ const g=new T.Group(); const m=smat(0x5a8a3a); const r=smat(0x2a3a1a); for(let i=0;i<9;i++){ const h=0.8+rnd()*0.8; const st=new T.Group(); st.position.set((rnd()-0.5)*0.5,0,(rnd()-0.5)*0.5); st.rotation.set((rnd()-0.5)*0.2,0,(rnd()-0.5)*0.2);
    const c=new T.Mesh(new T.CylinderGeometry(0.025,0.03,h,6),m); c.position.y=h/2; st.add(c); for(let k=1;k<5;k++){ const ring=new T.Mesh(new T.TorusGeometry(0.032,0.008,4,8),r); ring.rotation.x=PI/2; ring.position.y=h*k/5; st.add(ring); } g.add(st); } g.scale.setScalar(s); return g; }
function flowerBush(s=1,col2=0xffffff){ const g=new T.Group(); const b=new T.Mesh(lumpyGeo(0.7,1,0.35,rnd()*20),smat(0x2f6a2a,{flatShading:true})); b.scale.y=0.8; b.position.y=0.5; g.add(b);
  const pm=smat(col2,{emissive:0x221a10,roughness:0.6}); for(let i=0;i<8;i++){ const fl=new T.Group(); const v=new T.Vector3(rnd()-0.5,rnd()*0.6+0.2,rnd()-0.5).normalize(); fl.position.set(v.x*0.68,0.5+v.y*0.55,v.z*0.68);
    for(let k=0;k<5;k++){ const p=new T.Mesh(new T.SphereGeometry(0.07,6,4),pm); p.scale.set(1,0.35,0.6); const a=k/5*TAU; p.position.set(Math.cos(a)*0.06,0,Math.sin(a)*0.06); p.rotation.y=-a; fl.add(p); } const c=new T.Mesh(new T.SphereGeometry(0.03,6,4),smat(0xffd84a)); fl.add(c); fl.lookAt(fl.position.clone().multiplyScalar(2)); g.add(fl); }
  g.scale.setScalar(s); return g; }
function ground(g,W=140,o={}){ const seg=Math.round(70*Q.count)+20; const geo=new T.PlaneGeometry(W,W,seg,seg); geo.rotateX(-PI/2); const p=geo.attributes.position, c=new Float32Array(p.count*3);
  const dirt=rgb(o.dirt||[0.55,0.42,0.28]), moss=rgb(o.moss||[0.32,0.42,0.2]), dark=rgb(o.dark||[0.36,0.28,0.18]);
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); const n=fbm3(x*0.05,0,z*0.05); const d=Math.hypot(x,z); let y=(n-0.5)*(o.bump||2)+(d>W*0.25?(d-W*0.25)*0.12:0);
    if(o.lake){ const ld=Math.hypot(x-o.lake[0],z-o.lake[1]); if(ld<o.lake[2]) y-=Math.cos(ld/o.lake[2]*PI/2)*1.6; }
    if(o.flat){ const fd=Math.hypot(x-o.flat[0],z-o.flat[1]); if(fd<o.flat[2]) y*=sstep(o.flat[2]*0.6,o.flat[2],fd); }
    p.setY(i,y); const m=fbm3(x*0.15+5,1,z*0.15,3); const cc=dirt.clone().lerp(moss,sstep(0.4,0.65,m)*(o.mossy===undefined?1:o.mossy)).lerp(dark,clamp((0.5-n)*0.6)); c.set([cc.r,cc.g,cc.b],i*3); }
  geo.setAttribute('color',new T.BufferAttribute(c,3)); geo.computeVertexNormals(); const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1})); g.add(m);
  if(o.lake){ const w=new T.Mesh(new T.CircleGeometry(o.lake[2]*0.92,48),new T.MeshPhongMaterial({color:0x3a7a9a,specular:0x99ccee,shininess:60,transparent:true,opacity:0.88})); w.rotation.x=-PI/2; w.position.set(o.lake[0],-0.5,o.lake[1]); g.add(w); }
  const ray=new T.Raycaster(); m.userData.heightAt=(x,z)=>{ ray.set(new T.Vector3(x,50,z),new T.Vector3(0,-1,0)); const h=ray.intersectObject(m)[0]; return h?h.point.y:0; };
  return m; }
function volcano(g,pos,s=1){ const grp=new T.Group(); const geo=new T.ConeGeometry(14,12,28,6,true); const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i); const n=fbm3(x*0.2,y*0.2,z*0.2,3); const f=1+(n-0.5)*0.35; p.setX(i,x*f); p.setZ(i,z*f); if(y>5.5) p.setY(i,y-0.6*n); }
  geo.computeVertexNormals(); const v=new T.Mesh(geo,smat(0x4a3a32,{flatShading:true,roughness:1})); v.position.y=6; grp.add(v);
  const lava=glow('rgba(255,170,60,0.9)','rgba(255,60,0,0.3)',6); lava.position.y=12.5; grp.add(lava);
  const n=60, pp=new Float32Array(n*3), sp=[]; for(let i=0;i<n;i++){ pp.set([0,12+rnd()*16,0],i*3); sp.push(rnd()); } const pg=new T.BufferGeometry(); pg.setAttribute('position',new T.BufferAttribute(pp,3));
  const smoke=new T.Points(pg,new T.PointsMaterial({size:6,map:dotTex(),color:0x6a625a,transparent:true,opacity:0.5,depthWrite:false})); grp.add(smoke);
  grp.userData.anim=(dt,t)=>{ const a=pg.attributes.position; for(let i=0;i<n;i++){ let y=a.getY(i)+dt*(1.5+sp[i]); if(y>30) y=12; const r=(y-12)*0.35; a.setXYZ(i,Math.sin(i*1.7+t*0.2)*r+(y-12)*0.6,y,Math.cos(i*2.3)*r); } a.needsUpdate=true; lava.material.opacity=0.8+0.2*Math.sin(t*3); };
  grp.position.set(...pos); grp.scale.setScalar(s); g.add(grp); return grp; }
function eggs(n=5,col2=0xe8dcc0){ const g=new T.Group(); const nest=new T.Mesh(new T.TorusGeometry(0.55,0.22,8,20),smat(0x6a5030,{roughness:1})); nest.rotation.x=PI/2; nest.position.y=0.08; g.add(nest);
  const em=smat(col2,{roughness:0.6}); for(let i=0;i<n;i++){ const a=i/n*TAU; const e=new T.Mesh(new T.SphereGeometry(0.13,12,8),em); e.scale.y=1.35; e.position.set(Math.cos(a)*0.3,0.16,Math.sin(a)*0.3); e.rotation.z=Math.cos(a)*0.4; e.rotation.x=-Math.sin(a)*0.4; g.add(e); } return g; }

/* ================= TIME MACHINE ================= */
function makeMachine(o={}){ const g=new T.Group(); const parts=o.parts||null, has=id=>!parts||parts.includes(id);
  const ghost=new T.MeshBasicMaterial({color:0xffd27a,wireframe:true,transparent:true,opacity:0.22}); const brass=smat(0xc8963a,{metalness:0.8,roughness:0.3}), wood=smat(0x6a3e22,{roughness:0.7}), red=smat(0xb0242a,{roughness:0.6}), gold=smat(0xffd84a,{metalness:0.9,roughness:0.2,emissive:0x332200}), glass=new T.MeshStandardMaterial({color:0xfff6d0,emissive:0xffc860,emissiveIntensity:0.9});
  const add=(obj,id)=>{ if(!has(id)) obj.traverse(n=>{ if(n.isMesh) n.material=ghost; if(n.isSprite) n.visible=false; }); g.add(obj); return obj; };
  const fr=new T.Group(); const base=new T.Mesh(new T.CylinderGeometry(1.2,1.3,0.25,32),wood); base.position.y=0.55; fr.add(base); const rim=new T.Mesh(new T.TorusGeometry(1.25,0.05,8,40),brass); rim.rotation.x=PI/2; rim.position.y=0.68; fr.add(rim);
  const arch=new T.Mesh(new T.TorusGeometry(1.1,0.06,8,40,PI),brass); arch.position.y=0.68; fr.add(arch); add(fr,'m1');
  const dial=new T.Group(); dial.position.set(0,1.78,0); const face=new T.Mesh(new T.CylinderGeometry(0.42,0.42,0.06,32),new T.MeshStandardMaterial({color:0xfff6e0,emissive:0x332a10})); face.rotation.x=PI/2; dial.add(face);
  for(let i=0;i<12;i++){ const tk=new T.Mesh(new T.BoxGeometry(0.02,0.07,0.02),smat(0x222222)); const a=i/12*TAU; tk.position.set(Math.sin(a)*0.34,Math.cos(a)*0.34,0.04); tk.rotation.z=-a; dial.add(tk); }
  const h1=new T.Mesh(new T.BoxGeometry(0.025,0.26,0.02),smat(0x222222)); h1.geometry.translate(0,0.13,0); h1.position.z=0.05; dial.add(h1); const h2=new T.Mesh(new T.BoxGeometry(0.03,0.18,0.02),smat(0x222222)); h2.geometry.translate(0,0.09,0); h2.position.z=0.06; dial.add(h2);
  const dr=new T.Mesh(new T.TorusGeometry(0.43,0.04,8,32),brass); dial.add(dr); add(dial,'m2');
  const wh=new T.Group(); const wheels=[]; [[0.9,1],[0.9,-1],[-0.9,1],[-0.9,-1]].forEach(([x,sd])=>{ const w=new T.Group(); w.position.set(x,0.35,1.15*sd); const t=new T.Mesh(new T.TorusGeometry(0.32,0.04,8,24),brass); w.add(t); for(let k=0;k<6;k++){ const sp=new T.Mesh(new T.BoxGeometry(0.03,0.62,0.03),wood); sp.rotation.z=k/6*PI; w.add(sp); } wh.add(w); wheels.push(w); }); add(wh,'m3');
  const lamp=new T.Group(); lamp.position.y=1.78+0.6; const lb=new T.Mesh(new T.SphereGeometry(0.14,16,12),glass); lamp.add(lb); const lc=new T.Mesh(new T.ConeGeometry(0.18,0.14,12),brass); lc.position.y=0.15; lamp.add(lc); const lg=glow('rgba(255,240,190,1)','rgba(255,190,80,0.35)',1.4); lamp.add(lg); add(lamp,'m4');
  const lev=new T.Group(); const levers=[]; [-0.35,0.35].forEach((z,i)=>{ const pv=new T.Group(); pv.position.set(0.65,0.7,z); const rod=new T.Mesh(new T.CylinderGeometry(0.025,0.025,0.6,8),brass); rod.position.y=0.3; pv.add(rod); const kb=new T.Mesh(new T.SphereGeometry(0.06,10,8),i?red:smat(0x2a7a3a)); kb.position.y=0.62; pv.add(kb); pv.rotation.z=0.3; lev.add(pv); levers.push(pv); }); add(lev,'m5');
  const seat=new T.Group(); const sb=new T.Mesh(new T.BoxGeometry(0.6,0.15,0.7),red); sb.position.set(-0.25,0.85,0); seat.add(sb); const sbk=new T.Mesh(new T.BoxGeometry(0.12,0.6,0.7),red); sbk.position.set(-0.55,1.15,0); seat.add(sbk); add(seat,'m6');
  const gears=new T.Group(); const gs=[]; [[0,1.1,1.05,0.32],[0.45,0.95,1.06,0.2],[0,1.1,-1.05,0.32],[-0.45,0.95,-1.06,0.2]].forEach(([x,y,z,r])=>{ const gg=new T.Group(); gg.position.set(x,y,z); const d=new T.Mesh(new T.CylinderGeometry(r,r,0.05,20),gold); d.rotation.x=PI/2; gg.add(d); for(let k=0;k<12;k++){ const t=new T.Mesh(new T.BoxGeometry(0.06,0.08,0.05),gold); const a=k/12*TAU; t.position.set(Math.cos(a)*r,Math.sin(a)*r,0); t.rotation.z=a; gg.add(t); } gears.add(gg); gs.push([gg,r]); }); add(gears,'m7');
  g.userData.anim=(dt,t)=>{ h1.rotation.z-=dt*(g.userData.spin||0.6); h2.rotation.z-=dt*(g.userData.spin||0.6)/12; gs.forEach(([gg,r],i)=>gg.rotation.z+=dt*(i%2?-1:1)*0.8/r*(g.userData.spin?3:1)); wheels.forEach(w=>w.rotation.z-=dt*(g.userData.roll||0)); lg.material.opacity=0.85+0.15*Math.sin(t*3); };
  return g; }

/* ================= BONES & FOSSILS ================= */
let boneM=null; const bMat=()=>{ if(!boneM){ boneM=smat(0xe0cfa8,{roughness:0.7}); shared.add(boneM); } return boneM; };
function bone(len,r,m){ const g=new T.Group(); m=m||bMat(); const c=new T.Mesh(new T.CylinderGeometry(r,r,len,8),m); g.add(c); [-1,1].forEach(sd=>[-1,1].forEach(k=>{ const s=new T.Mesh(new T.SphereGeometry(r*1.35,8,6),m); s.position.set(k*r*0.7,sd*len/2,0); g.add(s); })); return g; }
function trexSkeleton(L=6,m){ m=m||bMat(); const parts=[new T.Group(),new T.Group(),new T.Group(),new T.Group(),new T.Group()]; const H=0.31;
  const sk=new T.Mesh(bodyGeo(0.21,0.06,0.05,0.85,0.45,()=>[1,1,1]),m); sk.position.set(0.36,H+0.12,0); parts[0].add(sk); const jw=new T.Mesh(bodyGeo(0.17,0.02,0.042,0.9,0.6,()=>[1,1,1]),m); jw.position.set(0.35,H+0.075,0); jw.rotation.z=-0.1; parts[0].add(jw);
  [-1,1].forEach(sd=>{ const hole=new T.Mesh(new T.SphereGeometry(0.016,8,6),smat(0x2a2018)); hole.position.set(0.31,H+0.14,0.045*sd); parts[0].add(hole); const f=new T.Mesh(new T.SphereGeometry(0.02,8,6),smat(0x2a2018)); f.scale.set(1.6,1,0.5); f.position.set(0.39,H+0.12,0.045*sd); parts[0].add(f); });
  for(let i=0;i<8;i++){ const t=new T.Mesh(new T.ConeGeometry(0.006,0.024,5),smat(0xf5f0e0)); t.rotation.z=PI; t.position.set(0.3+i*0.016,H+0.09,0.03); parts[0].add(t); }
  for(let i=0;i<5;i++){ const v=new T.Mesh(new T.CylinderGeometry(0.022,0.022,0.03,8),m); v.rotation.z=PI/2-0.6; v.position.set(0.17+i*0.025,H+0.05+i*0.016,0); parts[1].add(v); }
  for(let i=0;i<11;i++){ const v=new T.Mesh(new T.BoxGeometry(0.026,0.03,0.025),m); v.position.set(0.15-i*0.03,H+0.06-i*0.002,0); parts[2].add(v); const sp=new T.Mesh(new T.BoxGeometry(0.008,0.04,0.008),m); sp.position.set(0.15-i*0.03,H+0.09,0); parts[2].add(sp);
    if(i<8){ [-1,1].forEach(sd=>{ const rb=new T.Mesh(new T.TorusGeometry(0.06-Math.abs(i-3)*0.004,0.005,5,12,PI*0.8),m); rb.position.set(0.12-i*0.03,H+0.03,0.002*sd); rb.rotation.set(sd*PI/2,0,-PI/2+0.2); rb.rotation.y=sd*0.1; parts[2].add(rb); }); } }
  const hip=new T.Mesh(new T.BoxGeometry(0.12,0.05,0.09),m); hip.position.set(-0.03,H+0.02,0); parts[2].add(hip);
  [-1,1].forEach(sd=>{ const th=bone(0.17,0.014,m); th.position.set(0.0,H-0.08,0.06*sd); th.rotation.z=0.35; parts[3].add(th); const sh=bone(0.17,0.01,m); sh.position.set(0.01,H-0.24,0.06*sd); sh.rotation.z=-0.55; parts[3].add(sh);
    const ft=bone(0.09,0.008,m); ft.position.set(0.04,0.01,0.06*sd); ft.rotation.z=PI/2; parts[3].add(ft); const ar=bone(0.05,0.006,m); ar.position.set(0.15,H-0.02,0.06*sd); ar.rotation.z=0.9; parts[3].add(ar); });
  for(let i=0;i<16;i++){ const s=1-i/18; const v=new T.Mesh(new T.BoxGeometry(0.03,0.028*s,0.024*s),m); v.position.set(-0.13-i*0.033,H+0.045-i*i*0.0004,0); parts[4].add(v); }
  const g=new T.Group(); parts.forEach(p=>g.add(p)); g.scale.setScalar(L); g.userData.parts=parts; return g; }
function slab(w=1.2,d=0.9,col=0x9a8a70){ const m=new T.Mesh(new T.BoxGeometry(w,0.18,d),smat(col,{roughness:1,flatShading:true})); return m; }
function footprintSlab(){ const g=new T.Group(); g.add(slab(1.3,1.0)); const dm=smat(0x5a4c3a,{roughness:1}); const pad=new T.Mesh(new T.CircleGeometry(0.16,16),dm); pad.rotation.x=-PI/2; pad.position.set(-0.1,0.092,0); g.add(pad);
  [-0.45,0,0.45].forEach(a=>{ const t=_finMesh([[0,-0.06],[0.4,0],[0,0.06]],dm); t.rotation.x=-PI/2; t.rotation.z=a; t.position.set(0.02,0.093,0); g.add(t); }); return g; }
function featherSlab(){ const g=new T.Group(); g.add(slab(1.2,0.9,0xb8a888)); const dm=smat(0x5a4c3a); const f=_finMesh([[0,-0.4],[0.12,-0.1],[0.08,0.3],[0,0.4],[-0.08,0.3],[-0.12,-0.1]],dm); f.rotation.x=-PI/2; f.position.y=0.092; g.add(f); return g; }
function poop(){ const g=new T.Group(); const m=smat(0x6a4a2a,{roughness:1,flatShading:true}); for(let i=0;i<4;i++){ const s=new T.Mesh(lumpyGeo(0.25-i*0.04,1,0.3,i*3),m); s.position.set(Math.cos(i*2)*0.08,0.15+i*0.13,Math.sin(i*2)*0.08); s.scale.y=0.7; g.add(s); } return g; }
function fossilEgg(){ const geo=new T.SphereGeometry(0.28,20,14); const p=geo.attributes.position, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i); const cr=Math.abs(Math.sin(x*30+y*12)*Math.sin(z*25-y*8))<0.08; const n=fbm3(x*8,y*8,z*8,2)*0.25; c.set(cr?[0.3,0.25,0.2]:[0.72+n,0.66+n,0.56+n],i*3); } geo.setAttribute('color',new T.BufferAttribute(c,3)); const e=new T.Mesh(geo,vmat({roughness:0.9})); e.scale.y=1.3; e.position.y=0.36; return e; }
function fossilTooth(){ const g=new T.Group(); const t=new T.Mesh(new T.ConeGeometry(0.12,0.6,10),smat(0x6a5a46,{roughness:0.6})); t.position.y=0.3; t.rotation.z=0.25; g.add(t); return g; }
function asteroid(){ const g=new T.Group(); const r=new T.Mesh(lumpyGeo(1,2,0.4,7),smat(0x4a3e36,{flatShading:true,emissive:0x331100})); g.add(r); const gl=glow('rgba(255,220,140,1)','rgba(255,90,20,0.5)',5); g.add(gl);
  for(let i=1;i<8;i++){ const t=glow('rgba(255,180,90,0.8)','rgba(255,80,20,0.2)',4-i*0.35); t.position.set(i*0.9,i*0.5,0); g.add(t); } return g; }
function flyingBird(){ const g=new T.Group(); const m=smat(0x2a2a30,{side:T.DoubleSide}); const b=new T.Mesh(new T.SphereGeometry(0.12,8,6),m); b.scale.set(1.8,0.8,0.8); g.add(b); const ws=[]; [-1,1].forEach(sd=>{ const w=_finMesh([[0.1,0],[-0.05,0.55],[-0.15,0.05]],m); w.rotation.x=sd*PI/2; const pv=new T.Group(); pv.add(w); g.add(pv); ws.push(pv); });
  const ph=rnd()*TAU; g.userData.anim=(dt,t)=>ws.forEach((w,i)=>w.rotation.x=(i?-1:1)*Math.sin(t*9+ph)*0.6); return g; }

S._={T,PI,TAU,rnd,mix,clamp,sstep,fbm3,cvs,col,Q,V,keep,shared,texCache,cam:()=>cam,ctl:()=>ctl,scene:()=>scene,tappable,gradTex,glowTex,glow,dotTex,bubbleTex,
  gradSphere,waterLights,sandFloor,lightRays,particles,lumpyGeo,rock,bodyGeo,vmat,smat,finMesh:_finMesh,eye,
  makeTrex,makeAllo,makeSpino,makeTrike,makeBrachio,makeDiplo,makeStego,makeAnky,makeRaptor,makeCoelo,makeArchaeo,makeHadro,makePara,makeIguano,makePachy,makePtero,loftGeo,skinMat,palette,makeBird,makePerson,makeBus,
  fern,cycad,conifer,tallTree,horsetail,flowerBush,ground,volcano,eggs,makeMachine,bone,trexSkeleton,slab,footprintSlab,featherSlab,poop,fossilEgg,fossilTooth,asteroid,flyingBird};
})();
