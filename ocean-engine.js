/* OCEAN EXPLORER — 3D engine and procedural sea-life models (three.js r128).
   Concept and design by Suganti Veerapandian. All models are built in code: no downloaded art. */
window.SE = window.SE || {};
(function(){
const T = THREE, S = SE.three = {};
const PI=Math.PI, TAU=PI*2, rnd=Math.random;
let R=null, scene, cam, ctl, clock, cur=null, root=null, labelsEl, tweens=[], pickables=[];
const Q={dpr:1.5,seg:32,count:1};
S.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
S.quality='balanced'; S.picMode=false;
S.onPick=()=>{}; S.onTrash=()=>{}; S.onSample=()=>{};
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

/* ---------------- fish ---------------- */
const FISH={
  clown:(s,ny)=>{ for(const [c,w] of [[0.48,0.07],[-0.02,0.075],[-0.6,0.05]]){ const d=Math.abs(s-c); if(d<w) return [1,1,1]; if(d<w+0.025) return [0.04,0.04,0.04]; } return [1,0.42+0.08*ny,0.03]; },
  yellow:(s,ny)=>[1,0.86+0.06*ny,0.12],
  blue:(s,ny,nz,x,y,z)=>{ const mark=Math.abs(ny-0.35+0.25*Math.sin(s*3))<0.12&&s<0.6&&s>-0.6; return mark?[0.05,0.05,0.15]:[0.12,0.32+0.1*ny,0.95]; },
  silver:(s,ny)=>ny>0.25?[0.12,0.26,0.5]:[0.78+0.1*ny,0.82+0.1*ny,0.88],
  tuna:(s,ny)=>ny>0.1?[0.06,0.1,0.28]:ny>-0.2?[0.55,0.62,0.7]:[0.9,0.92,0.95],
  chromis:(s,ny)=>[0.25,0.55+0.2*ny,0.95],
  angler:(s,ny,nz,x,y,z)=>noiseCol([0.22,0.16,0.13],0.25,x,y,z,6),
  lantern:(s,ny)=>[0.08+0.1*(ny<0?0.6:0),0.1,0.18+0.15*(ny<0?0.6:0)],
  snail:(s,ny,nz,x,y,z)=>noiseCol([0.9,0.78,0.78],0.12,x,y,z,4),
  tripod:(s,ny)=>[0.32,0.3,0.36]
};
function makeFish(o={}){ const g=new T.Group(), L=o.len||1, cf=FISH[o.kind]||FISH[o.color]||FISH.yellow;
  const h=L*(o.h||0.28), w=L*(o.w||0.12);
  const body=new T.Mesh(bodyGeo(L,h,w,o.a||1.35,o.b||0.65,cf,{seg:o.seg}),vmat({roughness:o.rough||0.45,metalness:o.metal||0.08,emissive:o.emissive||0x000000})); g.add(body);
  const fc=o.fin||(o.kind==='clown'?0xff7a10:o.kind==='blue'?0xffd21a:o.kind==='tuna'?0x2a3c6a:o.kind==='silver'?0x9aa8bb:0xffd84a);
  const tp=new T.Group(); tp.position.x=-L*0.46; g.add(tp);
  const tailPts=o.tail==='round'?[[0.02,0.04],[-0.18,0.2],[-0.26,0.08],[-0.27,-0.08],[-0.18,-0.2],[0.02,-0.04]]:[[0.02,0.03],[-0.28,0.26],[-0.17,0],[-0.28,-0.26],[0.02,-0.03]];
  const tail=finMesh(tailPts.map(q=>[q[0]*L,q[1]*L]),fc,{smooth:o.tail==='round'}); tp.add(tail);
  if(o.kind==='clown'){ const edge=finMesh(tailPts.map(q=>[q[0]*L*1.05-0.01*L,q[1]*L*1.06]),0x050505); edge.position.z=-0.001; tp.add(edge); }
  const dors=finMesh((o.kind==='clown'?[[0.22,0],[0.12,0.13],[0.02,0.1],[-0.08,0.14],[-0.22,0.06],[-0.26,0]]:[[0.15,0],[0.02,0.16],[-0.12,0.12],[-0.24,0]]).map(q=>[q[0]*L,q[1]*L]),fc,{smooth:o.kind==='clown'}); dors.position.y=h*0.82; g.add(dors);
  const anal=finMesh([[0.02,0],[-0.08,-0.1],[-0.2,-0.05],[-0.22,0]].map(q=>[q[0]*L,q[1]*L]),fc); anal.position.y=-h*0.8; g.add(anal);
  const pecs=[]; [-1,1].forEach(sd=>{ const p=new T.Group(); p.position.set(L*0.18,-h*0.2,w*0.9*sd); const f=finMesh([[0,0],[-0.12,0.05],[-0.14,-0.03],[-0.03,-0.04]].map(q=>[q[0]*L,q[1]*L]),fc,{op:0.85}); f.rotation.y=sd*0.5; p.add(f); g.add(p); pecs.push(p); });
  pairEyes(g,L*0.045,L*0.33,h*0.18,w*0.62,{pupil:0.7});
  if(o.glowDots){ const dm=new T.MeshBasicMaterial({color:0x7ff7ff}); for(let i=0;i<7;i++){ [-1,1].forEach(sd=>{ const d=new T.Mesh(new T.SphereGeometry(L*0.018,6,4),dm); d.position.set(L*(0.3-i*0.09),-h*0.55,w*0.75*sd*(1-Math.abs(0.3-i*0.09))); g.add(d); }); } const gl=glow('rgba(150,255,255,0.9)','rgba(40,160,255,0.3)',L*0.9); gl.position.y=-h*0.4; g.add(gl); }
  if(o.legs){ [[0.1,1],[0.1,-1],[-0.38,0]].forEach(([x,z])=>{ const l=new T.Mesh(new T.CylinderGeometry(L*0.008,L*0.004,L*0.7,5),smat(0x55505a)); l.position.set(L*x,-h-L*0.33,z*w*0.8); g.add(l); }); }
  const ph=rnd()*TAU, fr=o.freq||7;
  g.userData.anim=(dt,t)=>{ tp.rotation.y=Math.sin(t*fr+ph)*0.45; body.rotation.y=Math.sin(t*fr+ph)*0.06; pecs.forEach((p,i)=>p.rotation.y=Math.sin(t*fr*0.8+ph+i)*0.3); };
  g.userData.len=L; g.userData.h=h; return g; }

/* school of fish swimming round a centre */
function school(g,n,o={}){ const grp=new T.Group(); g.add(grp); const fish=[];
  for(let i=0;i<n;i++){ const f=makeFish(Object.assign({len:(o.len||0.35)*(0.85+rnd()*0.3),seg:14},o)); f.userData.off=new T.Vector3((rnd()-0.5)*(o.spread||1.6),(rnd()-0.5)*(o.spread||1.6)*0.6,(rnd()-0.5)*(o.spread||1.6)); f.userData.ph=rnd()*TAU; grp.add(f); fish.push(f); }
  const c=V(o.center||[0,2,0]), R0=o.radius||4, sp=(o.speed||0.25)*(o.dir||1);
  grp.userData.anim=(dt,t)=>{ fish.forEach((f,i)=>{ const a=t*sp+f.userData.ph*0.05+i*0.02; const r=R0+Math.sin(t*0.3+i)*0.3; f.position.set(c.x+Math.cos(a)*r+f.userData.off.x,c.y+f.userData.off.y+Math.sin(t+i)*0.08,c.z+Math.sin(a)*r*(o.flat||0.6)+f.userData.off.z);
    const vx=-Math.sin(a), vz=Math.cos(a)*(o.flat||0.6); f.rotation.y=Math.atan2(-vz*Math.sign(sp),vx*Math.sign(sp)); f.userData.anim(dt,t); }); };
  return grp; }

/* ---------------- shark, whale, dolphin ---------------- */
function makeShark(L=4){ const g=new T.Group(), h=L*0.11, w=L*0.1;
  const cf=(s,ny,nz,x,y,z)=>{ const line=-0.12+0.08*Math.sin(s*9)+(s>0.7?0.15:0); return ny>line?[0.42+0.04*Math.sin(x*3),0.47,0.53]:[0.93,0.93,0.92]; };
  const body=new T.Mesh(bodyGeo(L,h,w,1.75,0.8,cf,{belly:0.85}),vmat({roughness:0.55})); g.add(body);
  const grey=0x6f7882;
  const tp=new T.Group(); tp.position.x=-L*0.45; g.add(tp);
  tp.add(finMesh([[0.02,0.01],[-0.06,0.12],[-0.2,0.34],[-0.12,0.08],[-0.03,0],[-0.12,-0.2],[-0.06,-0.1],[0.02,-0.01]].map(q=>[q[0]*L,q[1]*L]),grey));
  const d=finMesh([[0.12,0],[0.03,0.04],[-0.04,0.16],[-0.06,0.15],[-0.04,0]].map(q=>[q[0]*L,q[1]*L]),grey); d.position.set(L*0.02,h*0.92,0); g.add(d);
  const d2=finMesh([[0.02,0],[-0.02,0.04],[-0.04,0]].map(q=>[q[0]*L,q[1]*L]),grey); d2.position.set(-L*0.3,h*0.4,0); g.add(d2);
  [-1,1].forEach(sd=>{ const p=finMesh([[0,0],[-0.06,0],[-0.17,-0.06],[-0.04,0.03]].map(q=>[q[0]*L,q[1]*L]),grey); p.rotation.x=sd*1.25; p.rotation.y=sd*0.2; p.position.set(L*0.16,-h*0.45,w*0.6*sd); g.add(p);
    for(let i=0;i<5;i++){ const sl=new T.Mesh(new T.BoxGeometry(L*0.006,h*0.55,L*0.006),smat(0x2a2f36)); sl.position.set(L*(0.25-i*0.025),-h*0.05,w*0.86*sd*(1-i*0.01)); sl.rotation.z=0.2; g.add(sl); } });
  const gills=new T.Group(); gills.position.set(L*0.2,0,0); g.add(gills); g.userData.gills=gills;
  pairEyes(g,L*0.016,L*0.36,h*0.25,w*0.6,{white:0x111111,pupil:0.9});
  const mouth=new T.Mesh(new T.TorusGeometry(L*0.05,L*0.006,6,16,PI*0.9),smat(0x3a2020)); mouth.rotation.set(PI/2,0,PI*0.05); mouth.position.set(L*0.4,-h*0.55,0); g.add(mouth);
  const ph=rnd()*TAU; g.userData.anim=(dt,t)=>{ tp.rotation.y=Math.sin(t*2.6+ph)*0.35; body.rotation.y=Math.sin(t*2.6+ph)*0.03; };
  g.userData.len=L; return g; }
function makeWhale(L=10){ const g=new T.Group(), h=L*0.09, w=L*0.095;
  const cf=(s,ny,nz,x,y,z)=>{ const groove=ny<-0.45&&s>-0.05&&s<0.85&&Math.sin(nz*60)>0.4; const base=ny<-0.6?[0.52,0.6,0.7]:[0.32,0.42,0.56]; const c=noiseCol(base,0.22,x,y,z,1.2/L*10); return groove?[c[0]+0.15,c[1]+0.15,c[2]+0.15]:c; };
  const body=new T.Mesh(bodyGeo(L,h,w,1.45,0.55,cf,{belly:1.15}),vmat({roughness:0.6})); g.add(body);
  const tp=new T.Group(); tp.position.x=-L*0.46; g.add(tp); const fc=0x46566a;
  const fl=finMesh([[0.02,0],[-0.03,0.1],[-0.1,0.16],[-0.08,0.05],[-0.06,0],[-0.08,-0.05],[-0.1,-0.16],[-0.03,-0.1]].map(q=>[q[0]*L,q[1]*L]),fc,{smooth:true}); fl.rotation.x=-PI/2; tp.add(fl);
  const df=finMesh([[0.02,0],[-0.01,0.025],[-0.03,0]].map(q=>[q[0]*L,q[1]*L]),fc); df.position.set(-L*0.25,h*0.55,0); g.add(df);
  [-1,1].forEach(sd=>{ const p=finMesh([[0,0],[-0.03,0.01],[-0.12,-0.01],[-0.03,-0.015]].map(q=>[q[0]*L,q[1]*L]),fc,{smooth:true}); p.rotation.x=sd*1.3; p.position.set(L*0.2,-h*0.55,w*0.75*sd); g.add(p); });
  pairEyes(g,L*0.008,L*0.33,-h*0.15,w*0.78,{white:0x111111,pupil:0.9});
  const bh=new T.Mesh(new T.SphereGeometry(L*0.012,10,8),smat(0x1c2430)); bh.scale.set(1.6,0.4,1); bh.position.set(L*0.36,h*0.86,0); g.add(bh); g.userData.blowhole=bh;
  const mouth=new T.Mesh(new T.TorusGeometry(L*0.12,L*0.003,4,24,PI*0.35),smat(0x1a2028)); mouth.position.set(L*0.37,-h*0.85+L*0.12,0); mouth.rotation.set(0,0,-PI*0.62); g.add(mouth);
  const ph=rnd()*TAU; g.userData.anim=(dt,t)=>{ tp.rotation.z=Math.sin(t*1.2+ph)*0.25; body.rotation.z=Math.sin(t*1.2+ph)*0.02; };
  g.userData.len=L; return g; }
function makeDolphin(L=3){ const g=new T.Group(), h=L*0.11, w=L*0.095;
  const cf=(s,ny,nz,x,y,z)=>ny>0.25?[0.42,0.47,0.54]:ny>-0.35?[0.6,0.65,0.72]:[0.9,0.9,0.92];
  const body=new T.Mesh(bodyGeo(L*0.92,h,w,1.6,0.72,cf),vmat({roughness:0.3})); g.add(body);
  const beak=new T.Mesh(new T.SphereGeometry(1,16,12),smat(0x8a93a0,{roughness:0.3})); beak.scale.set(L*0.07,h*0.28,w*0.32); beak.position.set(L*0.47,-h*0.25,0); g.add(beak);
  const tp=new T.Group(); tp.position.x=-L*0.43; g.add(tp); const fc=0x56606c;
  const fl=finMesh([[0.02,0],[-0.02,0.07],[-0.09,0.12],[-0.07,0.03],[-0.05,0],[-0.07,-0.03],[-0.09,-0.12],[-0.02,-0.07]].map(q=>[q[0]*L,q[1]*L]),fc,{smooth:true}); fl.rotation.x=-PI/2; tp.add(fl);
  const df=finMesh([[0.08,0],[0.02,0.06],[-0.06,0.14],[-0.04,0.06],[-0.06,0]].map(q=>[q[0]*L,q[1]*L]),fc,{smooth:true}); df.position.set(0,h*0.85,0); g.add(df);
  [-1,1].forEach(sd=>{ const p=finMesh([[0,0],[-0.04,0.01],[-0.12,-0.03],[-0.03,-0.02]].map(q=>[q[0]*L,q[1]*L]),fc,{smooth:true}); p.rotation.x=sd*1.2; p.position.set(L*0.22,-h*0.5,w*0.6*sd); g.add(p); });
  pairEyes(g,L*0.012,L*0.36,-h*0.05,w*0.7,{white:0x222222,pupil:0.85});
  const bh=new T.Mesh(new T.SphereGeometry(L*0.01,8,6),smat(0x1c2430)); bh.scale.set(1,0.3,1.6); bh.position.set(L*0.3,h*0.95,0); g.add(bh); g.userData.blowhole=bh;
  const ph=rnd()*TAU; g.userData.anim=(dt,t)=>{ tp.rotation.z=Math.sin(t*3+ph)*0.35; body.rotation.z=Math.sin(t*3+ph)*0.03; };
  g.userData.len=L; return g; }

/* ---------------- turtle ---------------- */
function makeTurtle(L=1.2){ const g=new T.Group(); const sh=L*0.5;
  const centers=[]; for(let i=0;i<5;i++) centers.push([0.6-i*0.3,0]); for(let i=0;i<4;i++){ centers.push([0.45-i*0.3,0.55]); centers.push([0.45-i*0.3,-0.55]); }
  const shellGeo=new T.SphereGeometry(1,Q.seg+8,Math.round((Q.seg+8)*0.6),0,TAU,0,PI*0.55); const p=shellGeo.attributes.position, c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i); let d1=9,d2=9; centers.forEach(cc=>{ const d=Math.hypot(x-cc[0],(z-cc[1])*0.9); if(d<d1){ d2=d1; d1=d; } else if(d<d2) d2=d; });
    const edge=sstep(0.0,0.06,d2-d1); const n=fbm3(x*5,y*5,z*5,3); const base=[0.36+n*0.2,0.3+n*0.12,0.14]; const k=0.45+0.55*edge; c.set([base[0]*k+0.05*(1-edge),base[1]*k,base[2]*k],i*3); }
  shellGeo.setAttribute('color',new T.BufferAttribute(c,3)); shellGeo.computeVertexNormals();
  const shell=new T.Mesh(shellGeo,vmat({roughness:0.5})); shell.scale.set(sh,sh*0.55,sh*0.78); g.add(shell);
  const plast=new T.Mesh(new T.SphereGeometry(1,24,12),smat(0xd8c98a)); plast.scale.set(sh*0.95,sh*0.12,sh*0.72); plast.position.y=-sh*0.02; g.add(plast);
  const skinC=(s,ny,nz,x,y,z)=>{ const n=fbm3(x*14,y*14,z*14,2); return n>0.62?[0.85,0.8,0.55]:[0.3+n*0.1,0.42+n*0.1,0.25]; };
  const head=new T.Mesh(bodyGeo(L*0.3,L*0.09,L*0.085,1.1,0.55,skinC),vmat()); head.position.set(sh*0.98+L*0.08,L*0.02,0); g.add(head);
  pairEyes(g,L*0.018,sh*0.98+L*0.16,L*0.05,L*0.055,{white:0x332211,pupil:0.8});
  const mkFlip=(len,wid)=>{ const m=new T.Mesh(bodyGeo(len,wid*0.25,wid,1.0,0.6,skinC),vmat()); m.position.x=-len*0.45; const pv=new T.Group(); pv.add(m); return pv; };
  const fl=[]; [[sh*0.55,1,L*0.6,L*0.14],[-sh*0.6,1,L*0.28,L*0.09]].forEach(([x,_,len,wid],k)=>{ [-1,1].forEach(sd=>{ const f=mkFlip(len,wid); f.position.set(x,-L*0.02,sh*0.62*sd); f.rotation.y=sd*(k?2.3:2.0); f.userData.sd=sd; f.userData.k=k; g.add(f); fl.push(f); }); });
  const ph=rnd()*TAU; g.userData.anim=(dt,t)=>{ fl.forEach(f=>{ const a=Math.sin(t*1.6+ph)*(f.userData.k?0.2:0.55); f.rotation.x=f.userData.sd*a; }); head.rotation.y=Math.sin(t*0.5)*0.1; };
  g.userData.len=L; return g; }

/* ---------------- octopus ---------------- */
function taperTube(curve,seg,r0,r1,radial=10,cf){ const geo=new T.TubeGeometry(curve,seg,1,radial,false); const p=geo.attributes.position, c=new Float32Array(p.count*3); const ctr=new T.Vector3(), v=new T.Vector3();
  for(let j=0;j<=seg;j++){ curve.getPointAt(j/seg,ctr); const r=mix(r0,r1,j/seg); for(let k=0;k<=radial;k++){ const i=j*(radial+1)+k; v.fromBufferAttribute(p,i).sub(ctr).multiplyScalar(r).add(ctr); p.setXYZ(i,v.x,v.y,v.z); const cc=cf?cf(j/seg,k/radial):[1,1,1]; c.set(cc,i*3); } }
  geo.setAttribute('color',new T.BufferAttribute(c,3)); geo.computeVertexNormals(); return geo; }
function makeOctopus(L=1){ const g=new T.Group(); const tint=col(0xd8552e); const skin=vmat({color:tint.clone(),roughness:0.55});
  const mGeo=bodyGeo(L*0.62,L*0.26,L*0.26,0.9,0.75,(s,ny,nz,x,y,z)=>{ const n=fbm3(x*12/L,y*12/L,z*12/L,3); return [0.75+n*0.35,0.75+n*0.35,0.75+n*0.35]; });
  const mantle=new T.Mesh(mGeo,skin); mantle.rotation.z=PI/2+0.5; mantle.position.set(-L*0.08,L*0.48,0); g.add(mantle);
  const head=new T.Mesh(new T.SphereGeometry(L*0.2,24,16),skin); head.scale.set(1,0.8,1.05); head.position.set(L*0.05,L*0.2,0); g.add(head);
  [-1,1].forEach(sd=>{ const e=eye(L*0.055,{white:0xf2d36b,pupil:0.55}); e.children[1].scale.set(1,0.35,1); e.position.set(L*0.13,L*0.28,L*0.15*sd); e.rotation.y=sd*0.9; g.add(e); });
  const arms=[];
  for(let i=0;i<8;i++){ const a=(i+0.5)/8*TAU; const pts=[]; const curl=0.6+rnd()*0.6;
    for(let k=0;k<=8;k++){ const t=k/8; const r=L*(0.12+0.85*t); const y=L*(0.12-0.18*t)+L*0.2*Math.max(0,t-0.75)*curl; const aa=a+Math.sin(t*3+i)*0.25; pts.push(new T.Vector3(Math.cos(aa)*r,y,Math.sin(aa)*r)); }
    const curve=new T.CatmullRomCurve3(pts); const geo=taperTube(curve,40,L*0.07,L*0.008,10,(u,v)=>{ const under=Math.cos(v*TAU)<-0.3; return under&&Math.sin(u*120)>0?[1.25,1.15,1.05]:[0.85,0.85,0.85]; });
    const arm=new T.Mesh(geo,skin); const pv=new T.Group(); pv.add(arm); pv.position.y=L*0.08; g.add(pv); arms.push(pv); }
  const ph=rnd()*TAU; g.userData.anim=(dt,t)=>{ arms.forEach((a,i)=>{ a.rotation.x=Math.sin(t*1.1+i*0.8+ph)*0.07; a.rotation.z=Math.cos(t*0.9+i)*0.07; }); mantle.rotation.z=PI/2+0.5+Math.sin(t*1.3)*0.05; };
  g.userData.skin=skin; g.userData.len=L; return g; }

/* ---------------- jellyfish ---------------- */
function makeJelly(L=0.6,o={}){ const g=new T.Group(); const c=col(o.color||0xbcc8ff);
  const bm=new T.MeshStandardMaterial({color:c,transparent:true,opacity:0.5,emissive:o.glow?col(o.glow):col(0x223355),emissiveIntensity:o.glow?0.9:0.4,roughness:0.2,side:T.DoubleSide,depthWrite:false});
  const bell=new T.Mesh(new T.SphereGeometry(L*0.5,32,16,0,TAU,0,PI*0.5),bm); bell.scale.y=0.65; g.add(bell);
  const rim=new T.Mesh(new T.TorusGeometry(L*0.5,L*0.015,6,48),bm); rim.rotation.x=PI/2; bell.add(rim);
  for(let i=0;i<4;i++){ const gn=new T.Mesh(new T.TorusGeometry(L*0.09,L*0.025,8,20),new T.MeshStandardMaterial({color:o.glow?0x9fffee:0xff9ec7,emissive:o.glow?0x2fffd0:0x401020,emissiveIntensity:0.6})); const a=i/4*TAU; gn.position.set(Math.cos(a)*L*0.16,L*0.12,Math.sin(a)*L*0.16); gn.rotation.x=PI/2; bell.add(gn); }
  const arms=[]; for(let i=0;i<4;i++){ const a=i/4*TAU+0.4; const pts=[]; for(let k=0;k<=6;k++){ const t=k/6; pts.push(new T.Vector3(Math.cos(a)*L*0.08+Math.sin(t*6+i)*L*0.06,-t*L*1.0,Math.sin(a)*L*0.08+Math.cos(t*5+i)*L*0.06)); }
    const m=new T.Mesh(taperTube(new T.CatmullRomCurve3(pts),24,L*0.05,L*0.015,6),new T.MeshStandardMaterial({color:c,transparent:true,opacity:0.45,emissive:bm.emissive,depthWrite:false,side:T.DoubleSide})); g.add(m); arms.push(m); }
  const NT=24, NP=12, pos=new Float32Array(NT*NP*2*3); const tg=new T.BufferGeometry(); tg.setAttribute('position',new T.BufferAttribute(pos,3));
  const tl=new T.LineSegments(tg,new T.LineBasicMaterial({color:o.glow?0xaafff0:0xe6ecff,transparent:true,opacity:0.6})); g.add(tl);
  if(o.glow){ const gl=glow('rgba(140,255,240,0.8)','rgba(40,180,255,0.25)',L*3); gl.position.y=-L*0.1; g.add(gl); }
  const ph=rnd()*TAU;
  g.userData.anim=(dt,t)=>{ const pu=Math.sin(t*2+ph); bell.scale.set(1+0.07*pu,0.65-0.07*pu,1+0.07*pu); let w=0;
    for(let i=0;i<NT;i++){ const a=i/NT*TAU; const r=L*0.48*(1+0.07*pu); let px=Math.cos(a)*r, py=0, pz=Math.sin(a)*r;
      for(let k=0;k<NP;k++){ const t2=(k+1)/NP; const nx=Math.cos(a)*r*(1-t2*0.2)+Math.sin(t*1.5+k*0.5+i)*L*0.05*t2, ny=-t2*L*(o.tlen||1.6), nz=Math.sin(a)*r*(1-t2*0.2)+Math.cos(t*1.3+k*0.4+i)*L*0.05*t2;
        pos[w++]=px;pos[w++]=py;pos[w++]=pz;pos[w++]=nx;pos[w++]=ny;pos[w++]=nz; px=nx;py=ny;pz=nz; } }
    tg.attributes.position.needsUpdate=true; arms.forEach((m,i)=>m.rotation.y=Math.sin(t*0.5+i)*0.2); };
  g.userData.anim(0,0); tg.computeBoundingSphere(); g.userData.len=L; return g; }

/* ---------------- starfish, anemone, corals, plants ---------------- */
function makeStarfish(r=0.4,color=0xff6a2b){ const sh=new T.Shape(); for(let i=0;i<10;i++){ const a=i/10*TAU+PI/2, rr=i%2?r*0.4:r; const x=Math.cos(a)*rr, y=Math.sin(a)*rr; if(i===0) sh.moveTo(x,y); else sh.lineTo(x,y); } sh.closePath();
  const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:r*0.08,bevelEnabled:true,bevelThickness:r*0.1,bevelSize:r*0.12,bevelSegments:3,curveSegments:4}),smat(color,{roughness:0.8})); m.rotation.x=-PI/2; const g=new T.Group(); g.add(m);
  const dm=smat(0xffe2a8); for(let i=0;i<5;i++){ const a=i/5*TAU+PI/2; for(let k=1;k<4;k++){ const d=new T.Mesh(new T.SphereGeometry(r*0.04,6,4),dm); d.position.set(Math.cos(a)*r*k*0.22,r*0.2,-Math.sin(a)*r*k*0.22); g.add(d); } } return g; }
const tentGeo=()=>{ if(!texCache.tent){ texCache.tent=new T.CylinderGeometry(0.018,0.03,0.5,6); texCache.tent.translate(0,0.25,0); shared.add(texCache.tent); } return texCache.tent; };
function makeAnemone(s=1,color=0xc75bd6,tip=0xffb3e6){ const g=new T.Group(); const base=new T.Mesh(new T.CylinderGeometry(0.32,0.38,0.35,20),smat(0x9a3c7a)); base.position.y=0.17; g.add(base);
  const tm=smat(color,{roughness:0.4,emissive:0x220022}), tipm=smat(tip,{emissive:0x331122}); const tents=[];
  for(let ring=0;ring<3;ring++){ const n=10+ring*6; for(let i=0;i<n;i++){ const a=i/n*TAU+ring; const r=0.08+ring*0.1; const pv=new T.Group(); pv.position.set(Math.cos(a)*r,0.35,Math.sin(a)*r); const t=new T.Mesh(tentGeo(),tm); t.scale.y=1.2-ring*0.2; pv.add(t); const tp=new T.Mesh(new T.SphereGeometry(0.03,6,4),tipm); tp.position.y=0.5*t.scale.y; pv.add(tp);
    pv.userData.bx=Math.sin(a)*(0.3+ring*0.25); pv.userData.bz=-Math.cos(a)*(0.3+ring*0.25); pv.userData.ph=rnd()*TAU; g.add(pv); tents.push(pv); } }
  g.scale.setScalar(s); g.userData.anim=(dt,t)=>{ tents.forEach(p=>{ p.rotation.x=p.userData.bx+Math.sin(t*1.4+p.userData.ph)*0.15; p.rotation.z=p.userData.bz+Math.cos(t*1.2+p.userData.ph)*0.15; }); }; return g; }
function branchCoral(s=1,color=0xb58cff,depth=3){ const g=new T.Group(); const m=smat(color,{roughness:0.85});
  const grow=(parent,len,r,d)=>{ const c=new T.Mesh(new T.CylinderGeometry(r*0.7,r,len,7),m); c.position.y=len/2; parent.add(c); const tip=new T.Group(); tip.position.y=len; parent.add(tip);
    const kn=new T.Mesh(new T.SphereGeometry(r*0.7,7,5),m); tip.add(kn);
    if(d>0){ const n=2+(rnd()<0.5?1:0); for(let i=0;i<n;i++){ const pv=new T.Group(); pv.rotation.set((rnd()-0.5)*1.2,rnd()*TAU,(rnd()-0.5)*1.2+(i-1)*0.4); tip.add(pv); grow(pv,len*(0.65+rnd()*0.2),r*0.7,d-1); } } };
  grow(g,0.6,0.09,depth); g.scale.setScalar(s); return g; }
function brainCoral(r=0.7,color=[0.55,0.7,0.35]){ const geo=lumpyGeo(r,3,0.12,rnd()*40); const p=geo.attributes.position, c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i); const gr=Math.sin(x*18+Math.sin(z*14)*2.2+Math.sin(y*10))*0.5+0.5; const k=0.65+0.45*gr; c.set([color[0]*k,color[1]*k,color[2]*k],i*3); if(gr>0.85){ const f=1-0.04; p.setXYZ(i,x*f,y*f,z*f); } }
  geo.setAttribute('color',new T.BufferAttribute(c,3)); geo.computeVertexNormals(); const m=new T.Mesh(geo,vmat({roughness:0.9})); m.scale.y=0.7; return m; }
function fanCoral(s=1,color='#e0457b'){ const c=cvs(256,256), x=c.getContext('2d'); x.strokeStyle=color; x.lineCap='round';
  const br=(px,py,a,len,w,d)=>{ if(d<0||len<4) return; const nx=px+Math.cos(a)*len, ny=py+Math.sin(a)*len; x.lineWidth=w; x.beginPath(); x.moveTo(px,py); x.lineTo(nx,ny); x.stroke(); br(nx,ny,a-0.35-rnd()*0.2,len*0.78,w*0.75,d-1); br(nx,ny,a+0.35+rnd()*0.2,len*0.78,w*0.75,d-1); };
  br(128,250,-PI/2,60,9,7); x.globalAlpha=0.5; x.lineWidth=1.5; for(let i=0;i<120;i++){ const a=-PI/2+(rnd()-0.5)*2.4, r1=30+rnd()*180; x.beginPath(); x.moveTo(128+Math.cos(a)*r1*0.9,250+Math.sin(a)*r1); x.lineTo(128+Math.cos(a+0.12)*r1*0.9,250+Math.sin(a+0.12)*r1); x.stroke(); }
  const t=new T.CanvasTexture(c); const m=new T.Mesh(new T.PlaneGeometry(1.6,1.6),new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:0.3,side:T.DoubleSide,roughness:0.9,emissive:0x220010})); m.position.y=0.8; const g=new T.Group(); g.add(m); g.scale.setScalar(s);
  const ph=rnd()*TAU; g.userData.anim=(dt,tt)=>{ m.rotation.x=Math.sin(tt*0.8+ph)*0.08; }; return g; }
function tubeCoral(s=1,color=0xff9a3a){ const g=new T.Group(); const m=smat(color,{side:T.DoubleSide,roughness:0.8}); const inn=smat(0x5a2a10,{side:T.BackSide});
  for(let i=0;i<7;i++){ const h=0.4+rnd()*0.8, r=0.08+rnd()*0.07; const t=new T.Mesh(new T.CylinderGeometry(r*1.2,r,h,12,1,true),m); const a=i/7*TAU, d=i?0.18+rnd()*0.1:0; t.position.set(Math.cos(a)*d,h/2,Math.sin(a)*d); t.rotation.set((rnd()-0.5)*0.3,0,(rnd()-0.5)*0.3); g.add(t); } g.scale.setScalar(s); return g; }
function tableCoral(s=1,color=0x8fd18a){ const g=new T.Group(); const m=smat(color,{roughness:0.9}); const st=new T.Mesh(new T.CylinderGeometry(0.08,0.14,0.6,8),m); st.position.y=0.3; g.add(st);
  const top=new T.Mesh(lumpyGeo(0.9,2,0.15),m); top.scale.set(1,0.12,1); top.position.y=0.62; g.add(top); g.scale.setScalar(s); return g; }
function kelpPlant(h=10,color=[0.5,0.42,0.12]){ const g=new T.Group(); const strands=[];
  for(let k=0;k<3;k++){ const geo=new T.PlaneGeometry(0.45,h,1,Math.round(h*2.4)); geo.translate(0,h/2,0); const p=geo.attributes.position, c=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){ const y=p.getY(i); const ww=0.6+0.4*Math.sin(y*1.7+k); p.setX(i,p.getX(i)*ww); const f=0.7+0.3*(y/h); c.set([color[0]*f,color[1]*f,color[2]*f],i*3); }
    geo.setAttribute('color',new T.BufferAttribute(c,3)); const m=new T.Mesh(geo,vmat({side:T.DoubleSide,roughness:0.7,transparent:true,opacity:0.95})); m.rotation.y=k*2.1; m.position.x=(k-1)*0.15; g.add(m); strands.push({geo,base:Float32Array.from(p.array),ph:rnd()*TAU,h}); }
  g.userData.anim=(dt,t)=>{ strands.forEach(s=>{ const p=s.geo.attributes.position, b=s.base; for(let i=0;i<p.count;i++){ const y=b[i*3+1], k=y/s.h; p.setX(i,b[i*3]+Math.sin(t*0.7+y*0.35+s.ph)*k*k*1.2); p.setZ(i,b[i*3+2]+Math.cos(t*0.55+y*0.3+s.ph)*k*k*0.8); } p.needsUpdate=true; }); };
  return g; }
function grassPatch(n,area,hmin,hmax,color=[0.25,0.6,0.25],o={}){ const per=10, pos=new Float32Array(n*per*3), cl=new Float32Array(n*per*3), base=[]; let w=0;
  for(let i=0;i<n;i++){ const x=(rnd()-0.5)*area[0], z=(rnd()-0.5)*area[1], h=hmin+rnd()*(hmax-hmin), a=rnd()*PI, bw=o.w||0.05; base.push([x,z,h,rnd()*TAU]);
    for(let k=0;k<5;k++){ const t=k/4, ww=bw*(1-t*0.8); [-1,1].forEach(sd=>{ pos[w]=x+Math.cos(a)*ww*sd; pos[w+1]=t*h; pos[w+2]=z+Math.sin(a)*ww*sd; const f=0.55+0.45*t; cl[w]=color[0]*f; cl[w+1]=color[1]*f; cl[w+2]=color[2]*f; w+=3; }); } }
  const idx=[]; for(let i=0;i<n;i++){ for(let k=0;k<4;k++){ const a=i*per+k*2; idx.push(a,a+1,a+2,a+1,a+3,a+2); } }
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('color',new T.BufferAttribute(cl,3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m=new T.Mesh(geo,vmat({side:T.DoubleSide,roughness:0.8})); const b0=Float32Array.from(pos);
  m.userData.anim=(dt,t)=>{ const p=geo.attributes.position.array; for(let i=0;i<n;i++){ const [x,z,h,ph]=base[i]; const sw=Math.sin(t*1.2+ph+x*0.3)*0.25; for(let k=0;k<10;k++){ const j=(i*per+k)*3; const tt=Math.floor(k/2)/4; p[j]=b0[j]+sw*tt*tt*h*0.5; p[j+2]=b0[j+2]+Math.cos(t+ph)*0.1*tt*tt*h; } } geo.attributes.position.needsUpdate=true; };
  return m; }

/* ---------------- submarine ---------------- */
function makeSub(o={}){ const g=new T.Group(); const parts=o.parts||null, has=id=>!parts||parts.includes(id);
  const ghost=new T.MeshBasicMaterial({color:0x6fe8ff,wireframe:true,transparent:true,opacity:0.2});
  const yel=smat(0xffc21a,{roughness:0.35,metalness:0.25}), grey=smat(0x8f99a6,{roughness:0.4,metalness:0.6}), dark=smat(0x2a3140,{roughness:0.5,metalness:0.5}), glass=new T.MeshStandardMaterial({color:0x7fe9ff,emissive:0x1a7fa8,roughness:0.05,metalness:0.2,transparent:true,opacity:0.8}), gold=smat(0xffd84a,{metalness:0.9,roughness:0.25,emissive:0x332200});
  const add=(mesh,id,mat)=>{ mesh.traverse(n=>{ if(n.isMesh) n.material=(id&&!has(id))?ghost:(n.material&&n.userData.keep?n.material:mat); }); g.add(mesh); return mesh; };
  const hull=new T.Mesh(bodyGeo(3,0.62,0.62,1.0,0.5,()=>[1,1,1],{seg:28}),yel); add(hull,'m1',yel);
  const frame=new T.Mesh(new T.CylinderGeometry(0.5,0.5,2.2,16,1,true),grey); frame.rotation.z=PI/2; if(parts&&!has('m1')) g.add(frame);
  const tower=new T.Mesh(new T.CylinderGeometry(0.28,0.36,0.5,20),yel); tower.position.set(0.25,0.72,0); add(tower,'m1',yel);
  const dome=new T.Mesh(new T.SphereGeometry(0.42,24,16,0,TAU,0,PI/2),glass); dome.rotation.z=-PI/2; dome.position.x=1.18; add(dome,'m2',glass);
  const pg=new T.Group(); [-0.3,0.35].forEach(x=>[-1,1].forEach(sd=>{ const r=new T.Mesh(new T.TorusGeometry(0.15,0.035,8,20),grey); r.position.set(x,0.05,0.56*sd); const gl=new T.Mesh(new T.CircleGeometry(0.15,20),glass); gl.position.set(x,0.05,0.57*sd); if(sd<0) gl.rotation.y=PI; pg.add(r,gl); })); add(pg,'m2',null);
  pg.traverse(n=>{ if(n.isMesh&&has('m2')) n.material=n.geometry.type==='CircleGeometry'?glass:grey; });
  const lg=new T.Group(); const beams=[]; [-1,1].forEach(sd=>{ const l=new T.Mesh(new T.CylinderGeometry(0.1,0.13,0.25,12),dark); l.rotation.z=PI/2; l.position.set(1.05,-0.32,0.35*sd); lg.add(l); const b=new T.Mesh(new T.CircleGeometry(0.1,12),new T.MeshBasicMaterial({color:0xfffbe0})); b.position.set(1.18,-0.32,0.35*sd); b.rotation.y=PI/2; b.userData.keep=true; lg.add(b); if(has('m3')){ const gw=glow('rgba(255,250,210,1)','rgba(255,230,140,0.3)',0.9); gw.position.copy(b.position); lg.add(gw); beams.push(gw); } }); add(lg,'m3',dark);
  const arm=new T.Group(); const a1=new T.Mesh(new T.CylinderGeometry(0.05,0.05,0.6,8),grey); a1.rotation.z=0.9; a1.position.set(0.75,-0.65,0); const a2=new T.Mesh(new T.CylinderGeometry(0.04,0.04,0.5,8),grey); a2.rotation.z=-0.5; a2.position.set(1.1,-0.85,0);
  const cl1=new T.Mesh(new T.BoxGeometry(0.2,0.04,0.04),dark); cl1.position.set(1.32,-0.98,0.05); cl1.rotation.z=-0.4; const cl2=cl1.clone(); cl2.position.z=-0.05; cl2.rotation.z=-0.9; arm.add(a1,a2,cl1,cl2); add(arm,'m4',grey);
  const sonar=new T.Group(); const sd1=new T.Mesh(new T.SphereGeometry(0.16,16,10,0,TAU,0,PI/2),dark); sd1.position.set(0.25,0.97,0); const ant=new T.Mesh(new T.CylinderGeometry(0.015,0.015,0.5,6),grey); ant.position.set(0.1,1.2,0); const tipb=new T.Mesh(new T.SphereGeometry(0.04,8,6),new T.MeshBasicMaterial({color:0xff4f8b})); tipb.position.set(0.1,1.46,0); tipb.userData.keep=true; sonar.add(sd1,ant,tipb); add(sonar,'m5',dark);
  const prop=new T.Group(); prop.position.x=-1.55; const hub=new T.Mesh(new T.ConeGeometry(0.1,0.25,12),dark); hub.rotation.z=PI/2; prop.add(hub); const blades=new T.Group(); for(let i=0;i<3;i++){ const b=new T.Mesh(new T.BoxGeometry(0.04,0.42,0.12),grey); b.position.y=0.2; const pv=new T.Group(); pv.rotation.x=i/3*TAU; b.rotation.y=0.5; pv.add(b); blades.add(pv); } prop.add(blades);
  const shroud=new T.Mesh(new T.TorusGeometry(0.46,0.05,8,24),yel); shroud.rotation.y=PI/2; prop.add(shroud); add(prop,'m6',grey); if(has('m6')) shroud.material=yel;
  const fins=new T.Group(); [[0,1],[0,-1],[1,0],[-1,0]].forEach(([y,z])=>{ const f=new T.Mesh(new T.BoxGeometry(0.45,y?0.45:0.05,z?0.45:0.05),gold); f.position.set(-1.2,y*0.42,z*0.42); fins.add(f); }); add(fins,'m7',gold);
  g.userData.anim=(dt,t)=>{ if(has('m6')) blades.rotation.x+=dt*(g.userData.speed||4); beams.forEach((b,i)=>b.material.opacity=0.85+0.15*Math.sin(t*3+i)); };
  g.userData.beams=beams; return g; }

/* ---------------- deep-sea animals ---------------- */
function makeAngler(L=1){ const g=new T.Group(); const f=makeFish({len:L,kind:'angler',h:0.42,w:0.36,a:0.95,b:0.5,fin:0x3a2a22,tail:'round',freq:3}); g.add(f);
  const jaw=new T.Mesh(new T.SphereGeometry(L*0.26,20,12,0,TAU,PI*0.5,PI*0.5),smat(0x2a1d18,{side:T.DoubleSide})); jaw.position.set(L*0.32,-L*0.06,0); jaw.rotation.z=0.5; g.add(jaw);
  const tm=smat(0xf5f2e6,{roughness:0.3,emissive:0x222018}); for(let i=0;i<14;i++){ const a=(i/13-0.5)*PI*0.95; const t=new T.Mesh(new T.ConeGeometry(L*0.014,L*0.09,5),tm); t.position.set(L*0.47+Math.cos(a)*L*0.02,-L*0.02,Math.sin(a)*L*0.2); t.rotation.z=PI; g.add(t); const t2=t.clone(); t2.position.y=-L*0.15; t2.rotation.z=0; g.add(t2); }
  const curve=new T.CatmullRomCurve3([new T.Vector3(L*0.15,L*0.38,0),new T.Vector3(L*0.35,L*0.62,0),new T.Vector3(L*0.6,L*0.58,0),new T.Vector3(L*0.72,L*0.38,0)]);
  g.add(new T.Mesh(new T.TubeGeometry(curve,20,L*0.012,6,false),smat(0x3a2a22)));
  const bulb=new T.Mesh(new T.SphereGeometry(L*0.05,12,8),new T.MeshBasicMaterial({color:0xcfffff})); bulb.position.set(L*0.72,L*0.33,0); g.add(bulb);
  const gl=glow('rgba(200,255,255,1)','rgba(60,200,255,0.4)',L*1.4); gl.position.copy(bulb.position); g.add(gl);
  const pl=new T.PointLight(0x7fe8ff,1.2,L*4,2); pl.position.copy(bulb.position); g.add(pl);
  g.userData.anim=(dt,t)=>{ f.userData.anim(dt,t); const k=0.8+0.25*Math.sin(t*2.2); gl.scale.setScalar(L*1.4*k); pl.intensity=1.2*k; jaw.rotation.z=0.5+Math.max(0,Math.sin(t*0.7))*0.15; };
  g.userData.lure=bulb; g.userData.len=L; return g; }
function makeSquid(L=3){ const g=new T.Group(); const cf=(s,ny,nz,x,y,z)=>noiseCol([0.75,0.28,0.22],0.25,x,y,z,6/L);
  const mantle=new T.Mesh(bodyGeo(L*0.5,L*0.07,L*0.07,0.55,0.6,cf),vmat({roughness:0.4})); mantle.position.x=-L*0.25; g.add(mantle);
  [-1,1].forEach(sd=>{ const fin=finMesh([[0,0],[-0.06,0.08],[-0.14,0]].map(q=>[q[0]*L,q[1]*L*sd]),0xb04434); fin.rotation.x=PI/2; fin.position.x=-L*0.36; g.add(fin); });
  const head=new T.Mesh(new T.SphereGeometry(L*0.06,16,12),vmat()); head.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(head.geometry.attributes.position.count*3).fill(0.7),3)); head.material=smat(0xb84a3a); head.position.x=L*0.02; g.add(head);
  [-1,1].forEach(sd=>{ const e=eye(L*0.045,{white:0xe8e8e0,pupil:0.75}); e.position.set(L*0.03,L*0.01,L*0.045*sd); e.rotation.y=sd>0?0:PI; g.add(e); });
  const arms=[]; const am=smat(0xc0503d,{roughness:0.5});
  for(let i=0;i<10;i++){ const long=i>=8; const a=i/(long?2:8)*TAU+(long?0.4:0); const len=long?L*0.75:L*0.32; const pts=[]; for(let k=0;k<=6;k++){ const t=k/6; pts.push(new T.Vector3(L*0.06+t*len,Math.sin(a)*L*0.03*(1+t*1.5),Math.cos(a)*L*0.03*(1+t*1.5))); }
    const m=new T.Mesh(taperTube(new T.CatmullRomCurve3(pts),24,L*(long?0.008:0.014),L*(long?0.004:0.003),6),am); const pv=new T.Group(); pv.add(m); g.add(pv); arms.push(pv);
    if(long){ const club=new T.Mesh(new T.SphereGeometry(L*0.02,8,6),am); club.scale.set(2.5,1,1); club.position.copy(pts[6]); pv.add(club); } }
  const ph=rnd()*TAU; g.userData.anim=(dt,t)=>{ arms.forEach((a,i)=>{ a.rotation.y=Math.sin(t*1.2+i+ph)*0.08; a.rotation.z=Math.cos(t+i)*0.06; }); mantle.scale.y=1+0.05*Math.sin(t*1.5); };
  g.userData.len=L; return g; }
function makeVents(g,o={}){ const grp=new T.Group(); g.add(grp); const anims=[]; const rockM=smat(0x2b2724,{roughness:1,flatShading:true});
  [[0,0,3.2],[1.6,0.8,2.2],[-1.3,0.6,2.6]].forEach(([x,z,h],i)=>{ const geo=lumpyGeo(1,2,0.35,i*7+3); geo.scale(0.55,h/2,0.55); const ch=new T.Mesh(geo,rockM); ch.position.set(x,h/2-0.3,z); grp.add(ch);
    const top=new T.Vector3(x,h-0.2,z); const n=40; const pp=new Float32Array(n*3), sp=[]; for(let k=0;k<n;k++){ pp.set([x,top.y+rnd()*4,z],k*3); sp.push(rnd()); }
    const pg=new T.BufferGeometry(); pg.setAttribute('position',new T.BufferAttribute(pp,3)); const pm=new T.Points(pg,new T.PointsMaterial({size:0.9,map:dotTex(),color:0x3a3a40,transparent:true,opacity:0.55,depthWrite:false})); grp.add(pm);
    anims.push((dt,t)=>{ const a=pg.attributes.position; for(let k=0;k<n;k++){ let y=a.getY(k)+dt*(1+sp[k]); let r=(y-top.y)*0.18; if(y>top.y+5){ y=top.y; } a.setXYZ(k,x+Math.sin(k*1.7+t*0.5)*r,y,z+Math.cos(k*2.3+t*0.4)*r); } a.needsUpdate=true; });
    const hg=glow('rgba(255,150,60,0.7)','rgba(255,60,0,0.15)',1.2); hg.position.copy(top); grp.add(hg); });
  const worms=[]; const wm=smat(0xf0eee4,{roughness:0.6}), pm2=smat(0xe0202a,{roughness:0.4,emissive:0x400000});
  for(let i=0;i<(o.worms||26);i++){ const a=rnd()*TAU, r=1.2+rnd()*2.2, h=0.6+rnd()*1.4; const pv=new T.Group(); pv.position.set(Math.cos(a)*r,-0.3,Math.sin(a)*r); const tb=new T.Mesh(new T.CylinderGeometry(0.06,0.07,h,8),wm); tb.position.y=h/2; pv.add(tb); const pl=new T.Mesh(new T.SphereGeometry(0.11,8,6),pm2); pl.scale.y=1.6; pl.position.y=h+0.08; pv.add(pl); pv.userData.ph=rnd()*TAU; grp.add(pv); worms.push(pv); }
  anims.push((dt,t)=>worms.forEach(w=>{ w.rotation.z=Math.sin(t*0.8+w.userData.ph)*0.06; w.rotation.x=Math.cos(t*0.7+w.userData.ph)*0.06; }));
  for(let i=0;i<5;i++){ const c=new T.Mesh(new T.SphereGeometry(0.15,10,6),smat(0xf2ece0)); c.scale.set(1.2,0.5,1); const a=rnd()*TAU, r=2+rnd()*1.5; c.position.set(Math.cos(a)*r,-0.22,Math.sin(a)*r); grp.add(c); }
  if(o.pos) grp.position.set(...o.pos); grp.userData.anims=anims; return grp; }
function phyto(s=0.3){ const g=new T.Group(); const k=Math.floor(rnd()*3);
  const em=k===0?0x3a6a10:k===1?0x6a5a10:0x105a40, c=k===0?0x9cff5a:k===1?0xffe07a:0x6affc8;
  const m=new T.MeshStandardMaterial({color:c,emissive:em,emissiveIntensity:0.9,transparent:true,opacity:0.85,roughness:0.3});
  if(k===0){ const d=new T.Mesh(new T.CylinderGeometry(s,s,s*0.3,24),m); g.add(d); const rg=new T.Mesh(new T.TorusGeometry(s*0.7,s*0.04,6,24),new T.MeshBasicMaterial({color:0xeaffd0})); rg.rotation.x=PI/2; rg.position.y=s*0.16; g.add(rg); }
  else if(k===1){ for(let i=0;i<4;i++){ const b=new T.Mesh(new T.BoxGeometry(s*0.5,s*0.35,s*0.35),m); b.position.x=(i-1.5)*s*0.55; g.add(b); } }
  else { const sp=new T.Mesh(new T.SphereGeometry(s*0.45,14,10),m); g.add(sp); for(let i=0;i<6;i++){ const n=new T.Mesh(new T.ConeGeometry(s*0.05,s*0.8,5),m); const v=new T.Vector3(rnd()-0.5,rnd()-0.5,rnd()-0.5).normalize(); n.position.copy(v.clone().multiplyScalar(s*0.6)); n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v); g.add(n); } }
  return g; }
function makeKrill(L=0.6){ const g=new T.Group(); const cf=(s,ny,nz,x,y,z)=>[1,0.45+0.15*ny,0.45]; const b=new T.Mesh(bodyGeo(L,L*0.09,L*0.08,1.1,0.6,cf),vmat({transparent:true,opacity:0.92,roughness:0.3})); g.add(b);
  const lm=smat(0xff8a7a); for(let i=0;i<8;i++){ const l=new T.Mesh(new T.CylinderGeometry(L*0.006,L*0.004,L*0.18,4),lm); l.position.set(L*(0.15-i*0.05),-L*0.1,0); g.add(l); }
  [-1,1].forEach(sd=>{ const a=new T.Mesh(new T.CylinderGeometry(L*0.004,L*0.003,L*0.6,4),lm); a.rotation.z=-1.1; a.position.set(L*0.62,L*0.12,L*0.02*sd); g.add(a); });
  pairEyes(g,L*0.03,L*0.42,L*0.03,L*0.04,{white:0x111111,pupil:0.9});
  g.userData.anim=(dt,t)=>{ g.children.forEach((c,i)=>{ if(i>0&&i<9) c.rotation.z=Math.sin(t*12+i)*0.4; }); }; g.userData.len=L; return g; }
function seaCucumber(L=0.8){ const cf=(s,ny,nz,x,y,z)=>noiseCol([0.75,0.35,0.45],0.3,x,y,z,10); const m=new T.Mesh(bodyGeo(L,L*0.18,L*0.18,1,0.45,cf,{belly:0.5}),vmat({roughness:0.7})); const g=new T.Group(); g.add(m);
  for(let i=0;i<10;i++){ const p=new T.Mesh(new T.ConeGeometry(L*0.03,L*0.12,5),smat(0xe8a0b0)); p.position.set(L*(0.35-i*0.075),L*0.16,(i%2-0.5)*L*0.12); g.add(p); } return g; }

/* ---------------- rubbish, references ---------------- */
function makeTrash(kind){ const g=new T.Group();
  if(kind==='Plastic bag'){ const geo=lumpyGeo(0.45,2,0.5,rnd()*20); const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xf4f6f8,transparent:true,opacity:0.6,roughness:0.3,side:T.DoubleSide,depthWrite:false})); m.scale.set(1,1.3,0.5); g.add(m);
    [-1,1].forEach(sd=>{ const h=new T.Mesh(new T.TorusGeometry(0.12,0.03,6,12,PI),m.material); h.position.set(sd*0.18,0.6,0); g.add(h); }); }
  else if(kind==='Bottle'){ const pts=[[0,0],[0.16,0],[0.17,0.05],[0.17,0.5],[0.1,0.65],[0.06,0.72],[0.06,0.8],[0,0.8]].map(p=>new T.Vector2(p[0],p[1])); const b=new T.Mesh(new T.LatheGeometry(pts,16),new T.MeshStandardMaterial({color:0x9fe0ff,transparent:true,opacity:0.6,roughness:0.1})); g.add(b);
    const cap=new T.Mesh(new T.CylinderGeometry(0.065,0.065,0.06,12),smat(0x2b6fff)); cap.position.y=0.82; g.add(cap); const lab=new T.Mesh(new T.CylinderGeometry(0.172,0.172,0.18,16,1,true),smat(0x2fb36a,{side:T.DoubleSide})); lab.position.y=0.3; g.add(lab); g.rotation.z=PI/2.2; }
  else if(kind==='Can'){ const c=new T.Mesh(new T.CylinderGeometry(0.12,0.12,0.34,16),smat(0xd0202a,{metalness:0.7,roughness:0.3})); g.add(c); const t=new T.Mesh(new T.CylinderGeometry(0.11,0.11,0.02,16),smat(0xc8ccd2,{metalness:0.9,roughness:0.2})); t.position.y=0.18; g.add(t); g.rotation.z=PI/2; g.rotation.y=0.6; }
  else if(kind==='Straw'){ const s=new T.Mesh(new T.CylinderGeometry(0.025,0.025,0.8,8),smat(0xff5fa0)); s.rotation.z=PI/2.3; g.add(s); }
  else if(kind==='Cup'){ const c=new T.Mesh(new T.CylinderGeometry(0.16,0.11,0.36,16,1,true),smat(0xfafafa,{side:T.DoubleSide})); g.add(c); g.rotation.z=1.2; }
  else { const m=new T.LineBasicMaterial({color:0x2f8f6a}); const pts=[]; for(let i=0;i<=6;i++){ pts.push(new T.Vector3(-0.6,i*0.2-0.6,0),new T.Vector3(0.6,i*0.2-0.6,0)); pts.push(new T.Vector3(i*0.2-0.6,-0.6,0),new T.Vector3(i*0.2-0.6,0.6,0)); }
    const net=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),m); g.add(net); const hit=new T.Mesh(new T.PlaneGeometry(1.2,1.2),new T.MeshBasicMaterial({visible:false,side:T.DoubleSide})); g.add(hit); g.rotation.x=-0.9; }
  return g; }
function makeBus(L=12){ const g=new T.Group(); const c=cvs(512,128), x=c.getContext('2d'); x.fillStyle='#ffc21a'; x.fillRect(0,0,512,128); x.fillStyle='#1d2a3a'; for(let i=0;i<9;i++) x.fillRect(30+i*52,18,40,40); x.fillStyle='#222'; x.fillRect(0,96,512,8); x.font='bold 22px sans-serif'; x.fillText('SCHOOL BUS',190,88);
  const t=new T.CanvasTexture(c); const mats=[smat(0xffc21a),smat(0xffc21a),smat(0xffc21a),smat(0xffc21a),new T.MeshStandardMaterial({map:t}),new T.MeshStandardMaterial({map:t})];
  const b=new T.Mesh(new T.BoxGeometry(L,L*0.24,L*0.2),mats); b.position.y=L*0.12+L*0.04; g.add(b);
  [-1,1].forEach(sd=>[0.32,-0.3].forEach(xx=>{ const w=new T.Mesh(new T.CylinderGeometry(L*0.045,L*0.045,L*0.03,16),smat(0x111111)); w.rotation.x=PI/2; w.position.set(L*xx,L*0.045,L*0.1*sd); g.add(w); })); return g; }
function makeDiver(H=1.8){ const g=new T.Group(); const suit=smat(0x1c2230), skin=smat(0xe0b08a); const body=new T.Mesh(new T.CylinderGeometry(H*0.1,H*0.09,H*0.38,12),suit); body.position.y=H*0.62; g.add(body);
  const head=new T.Mesh(new T.SphereGeometry(H*0.07,14,10),skin); head.position.y=H*0.89; g.add(head); const mask=new T.Mesh(new T.BoxGeometry(H*0.04,H*0.05,H*0.1),new T.MeshStandardMaterial({color:0x9fefff,emissive:0x1a6070})); mask.position.set(H*0.06,H*0.9,0); g.add(mask);
  const tank=new T.Mesh(new T.CylinderGeometry(H*0.05,H*0.05,H*0.3,10),smat(0xffc21a,{metalness:0.4})); tank.position.set(-H*0.11,H*0.66,0); g.add(tank);
  [-1,1].forEach(sd=>{ const l=new T.Mesh(new T.CylinderGeometry(H*0.045,H*0.04,H*0.42,8),suit); l.position.set(0,H*0.22,H*0.05*sd); g.add(l); const fin=new T.Mesh(new T.BoxGeometry(H*0.2,H*0.015,H*0.08),smat(0xffc21a)); fin.position.set(H*0.08,H*0.01,H*0.05*sd); g.add(fin);
    const a=new T.Mesh(new T.CylinderGeometry(H*0.03,H*0.03,H*0.34,8),suit); a.position.set(0,H*0.6,H*0.13*sd); a.rotation.x=sd*0.15; g.add(a); }); return g; }
function makeBoat(){ const g=new T.Group(); const pts=[[0,0],[0.5,0.05],[0.75,0.3],[0.8,0.5],[0,0.5]].map(p=>new T.Vector2(p[0],p[1])); const hull=new T.Mesh(new T.LatheGeometry(pts,20),smat(0xd8343a,{side:T.DoubleSide})); hull.scale.set(2.6,1,1); g.add(hull);
  const deck=new T.Mesh(new T.CircleGeometry(0.8,20),smat(0xf2e6d0)); deck.rotation.x=-PI/2; deck.scale.set(2.6,1,1); deck.position.y=0.48; g.add(deck);
  const mast=new T.Mesh(new T.CylinderGeometry(0.04,0.05,3.4,8),smat(0x8a6a4a)); mast.position.y=2.1; g.add(mast);
  const sail=finMesh([[0,0.2],[0,3.3],[1.7,0.25]],0xffffff); sail.position.set(0.05,0.5,0); g.add(sail); const jib=finMesh([[0,0.4],[0,3.0],[-1.3,0.4]],0xffe28a); jib.position.set(-0.05,0.5,0.02); g.add(jib); return g; }
function arrow(len=1,color=0xffd84a){ const g=new T.Group(); const m=new T.MeshBasicMaterial({color}); const s=new T.Mesh(new T.CylinderGeometry(len*0.05,len*0.05,len*0.7,8),m); s.position.y=len*0.35; const h=new T.Mesh(new T.ConeGeometry(len*0.14,len*0.3,12),m); h.position.y=len*0.85; g.add(s,h); return g; }

/* exports for the scene builders */
S._={T,PI,TAU,rnd,mix,clamp,sstep,fbm3,cvs,col,Q,V,keep,shared,texCache,cam:()=>cam,ctl:()=>ctl,scene:()=>scene,tappable,gradTex,glowTex,glow,causticTex,dotTex,bubbleTex,
  gradSphere,waterLights,sandFloor,lightRays,particles,waterSurfaceBelow,lumpyGeo,rock,bodyGeo,vmat,smat,finMesh,eye,makeFish,school,makeShark,makeWhale,makeDolphin,makeTurtle,makeOctopus,makeJelly,
  makeStarfish,makeAnemone,branchCoral,brainCoral,fanCoral,tubeCoral,tableCoral,kelpPlant,grassPatch,makeSub,makeAngler,makeSquid,makeVents,phyto,makeKrill,seaCucumber,makeTrash,makeBus,makeDiver,makeBoat,arrow};
})();
