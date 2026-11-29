// Original line-drawn robot. Built from simple 3D primitives and redrawn with
// hand-sketched, slightly "boiling" strokes. Follows the pointer and the scroll.
(()=>{
const cv=document.querySelector('#robot');if(!cv)return;
const c=cv.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let W=0,H=0,DPR=1;
function size(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);c.setTransform(DPR,0,0,DPR,0,0);}
addEventListener('resize',size);size();

// ---------- tiny 3D helpers (3x4 matrices) ----------
const I=()=>[1,0,0,0, 0,1,0,0, 0,0,1,0];
function mul(a,b){const r=new Array(12);for(let i=0;i<3;i++){for(let j=0;j<3;j++)r[i*4+j]=a[i*4]*b[j]+a[i*4+1]*b[4+j]+a[i*4+2]*b[8+j];r[i*4+3]=a[i*4]*b[3]+a[i*4+1]*b[7]+a[i*4+2]*b[11]+a[i*4+3];}return r;}
const T=(x,y,z)=>[1,0,0,x, 0,1,0,y, 0,0,1,z];
const RX=a=>{const s=Math.sin(a),k=Math.cos(a);return[1,0,0,0, 0,k,-s,0, 0,s,k,0];};
const RY=a=>{const s=Math.sin(a),k=Math.cos(a);return[k,0,s,0, 0,1,0,0, -s,0,k,0];};
const RZ=a=>{const s=Math.sin(a),k=Math.cos(a);return[k,-s,0,0, s,k,0,0, 0,0,1,0];};
const S=k=>[k,0,0,0, 0,k,0,0, 0,0,k,0];
const chain=(...m)=>m.reduce((a,b)=>mul(a,b));
const ap=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];

// ---------- primitives -> polylines in local space ----------
function box(w,h,d,hatch=0){const x=w/2,y=h/2,z=d/2,P=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
 const L=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].map(([a,b])=>[P[a],P[b]]);
 for(let i=1;i<=hatch;i++){const u=i/(hatch+1);L.push([[-x+w*u,-y,z],[-x,-y+h*u,z]]);}
 return L;}
function ring(r,y=0,n=18,axis='y'){const L=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;L.push(axis==='y'?[Math.cos(a)*r,y,Math.sin(a)*r]:axis==='z'?[Math.cos(a)*r,Math.sin(a)*r,y]:[y,Math.cos(a)*r,Math.sin(a)*r]);}return L;}
function cyl(r,len,n=14,lines=6){const L=[ring(r,0,n),ring(r,-len,n),ring(r*.96,-len*.25,n),ring(r*.92,-len*.5,n),ring(r*.96,-len*.75,n)];for(let i=0;i<lines;i++){const a=i/lines*Math.PI*2;L.push([[Math.cos(a)*r,0,Math.sin(a)*r],[Math.cos(a)*r,-len,Math.sin(a)*r]]);}return L;}
function ball(r){return[ring(r,0,16,'y'),ring(r,0,16,'z'),ring(r,0,16,'x')];}
function circleZ(r,cx,cy,z,n=16){const L=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;L.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r,z]);}return L;}

const G={
 torso:[...box(1.15,1.15,.72,9),...box(1.05,1.05,.62,0),[[-.57,.2,-.36],[-.57,.2,.36]],[[.57,.2,-.36],[.57,.2,.36]],[[-.57,-.2,-.36],[-.57,-.2,.36]],[[.57,-.2,-.36],[.57,-.2,.36]],[[-.32,.28,.37],[.32,.28,.37],[.32,-.3,.37],[-.32,-.3,.37],[-.32,.28,.37]],circleZ(.13,0,0,.38),circleZ(.06,0,0,.39)],
 waist:[...cyl(.36,.28,18,12),...cyl(.3,.42,16,8)],
 neck:cyl(.12,.2,10,4),
 head:[...box(.86,.64,.7,6),...box(.76,.54,.6,0),[[-.3,.2,.36],[.3,.2,.36],[.3,-.26,.36],[-.3,-.26,.36],[-.3,.2,.36]],circleZ(.1,-.19,.04,.36),circleZ(.1,.19,.04,.36),circleZ(.035,-.19,.04,.37),circleZ(.035,.19,.04,.37),[[-.16,-.17,.36],[.16,-.17,.36]],[[0,.32,0],[0,.62,0]],...ball(.06).map(l=>l.map(p=>[p[0],p[1]+.66,p[2]])),ring(.11,.45,12,'x'),ring(.11,-.45,12,'x'),ring(.06,.47,10,'x'),ring(.06,-.47,10,'x')],
 joint:ball(.13),
 upper:cyl(.11,.62,14,8),
 fore:cyl(.095,.56,14,8),
 hand:[...box(.22,.2,.1,0).map(l=>l.map(p=>[p[0],p[1]-.12,p[2]])),[[-.08,-.22,0],[-.1,-.36,.02]],[[0,-.22,0],[0,-.39,.02]],[[.08,-.22,0],[.1,-.36,.02]],[[.11,-.08,0],[.2,-.2,.04]]]
};

// ---------- state ----------
const ptr={x:.3,y:.4,on:false};
addEventListener('pointermove',e=>{ptr.x=e.clientX/W;ptr.y=e.clientY/H;ptr.on=true;});
const lerp=(a,b,u)=>a+(b-a)*u,clamp=(v,a,b)=>Math.max(a,b<a?a:Math.min(b,v));
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
let headYaw=0,headPitch=0,t=0,last=performance.now(),cur=null;

function target(){
 const mobile=W<760,p=scrollY/H;
 const contact=document.querySelector('#contact');
 const cr=contact?contact.getBoundingClientRect():{top:1e9};
 const wave=ease((H-cr.top)/(H*.7));
 const k=ease(p/1.1);
 const k0=mobile?{x:.55,y:.45,s:.17,yaw:-.45,roll:.05}:{x:.56,y:.6,s:.19,yaw:-.45,roll:.05};
 const k1=mobile?{x:.86,y:.5,s:.1,yaw:-.35,roll:0}:{x:.88,y:.55,s:.12,yaw:-.5,roll:-.04};
 const k2=mobile?{x:.76,y:.28,s:.11,yaw:-.2,roll:0}:{x:.72,y:.4,s:.16,yaw:-.25,roll:0};
 const o={};for(const n in k0)o[n]=lerp(lerp(k0[n],k1[n],k),k2[n],wave);
 o.reach=1-k;o.wave=wave;o.p=p;o.alpha=lerp(lerp(1,mobile?.35:.5,k),1,wave);
 return o;}

function draw(now){
 const dt=Math.min((now-last)/1000,.05);last=now;
 if(!reduce.matches&&!document.body.classList.contains('paused'))t+=dt;
 const g=target();
 if(!cur)cur={...g};for(const n in g)cur[n]=lerp(cur[n],g[n],.08);
 const sc=cur.s*Math.min(H,W*1.2),cx=cur.x*W,cy=cur.y*H;
 // look at pointer
 const ty=clamp((ptr.x*W-cx)/W*2.2,-.9,.9)-cur.yaw*.6,tp=clamp((ptr.y*H-cy)/H*1.6,-.45,.6);
 headYaw=lerp(headYaw,ty,.06);headPitch=lerp(headPitch,tp,.06);
 const breath=Math.sin(t*1.3)*.035,sway=Math.sin(t*.6)*.05;
 const root=chain(T(0,breath,0),RY(cur.yaw+sway+Math.sin(cur.p*.9)*.22),RZ(cur.roll),RX(.18));
 const parts=[];
 const add=(geo,m)=>{for(const l of geo)parts.push(l.map(p=>ap(m,p)));};
 add(G.torso,root);
 add(G.waist,chain(root,T(0,-.58,0)));
 add(G.neck,chain(root,T(0,.78,0)));
 const head=chain(root,T(0,.58,0),RY(headYaw),RX(headPitch*.8),T(0,.5,0));
 add(G.head,head);
 // arms
 const reach=cur.reach,wave=cur.wave;
 for(const side of[-1,1]){
  const sh=chain(root,T(side*.72,.42,0));
  add(G.joint,sh);
  let out,fwd,bend,twist=0;
  if(side===-1){ // reaching arm: swings out and forward, toward the visitor
   out=lerp(.18,.55,reach)+Math.sin(t*.9)*.04; fwd=lerp(.12,1.05,reach)+Math.sin(t*.7)*.05; bend=lerp(.3,.55,reach)+Math.sin(t*1.1)*.06;
  }else{ // waving arm
   out=lerp(.16+Math.sin(t*.8)*.03,1.35,wave); fwd=lerp(.1,.15,wave); bend=lerp(.28,.05,wave); twist=wave*(1.25+Math.sin(t*5)*.35);
  }
  const up=chain(sh,RZ(side*out),RX(-fwd));
  add(G.upper,up);
  const elb=chain(up,T(0,-.66,0));
  add(G.joint.map(l=>l.map(p=>[p[0]*.8,p[1]*.8,p[2]*.8])),elb);
  const fo=chain(elb,RZ(side*twist),RX(-bend));
  add(G.fore,fo);
  add(G.hand,chain(fo,T(0,-.57,0),RY(side*.4)));
 }
 // render
 c.clearRect(0,0,W,H);
 const step=Math.floor(t*7),f=4.2;
 c.lineCap='round';c.lineJoin='round';
 let seed=0;
 for(let i=0;i<parts.length;i++){
  const pl=parts[i],pts=[];let zsum=0;
  for(const p of pl){const z=p[2],k=f/(f-z);pts.push([cx+p[0]*sc*k,cy-p[1]*sc*k]);zsum+=z;}
  const depth=clamp(.55+zsum/pl.length*.6,.25,1);
  for(let pass=0;pass<2;pass++){
   seed=(i*7919+pass*104729+step*31)>>>0;
   const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296-.5;};
   const j=(pass?1.4:.7)*Math.max(.6,sc/160);
   c.globalAlpha=(pass?.38:.8)*depth*cur.alpha;
   c.lineWidth=pass?.7:1.1;
   c.strokeStyle='#1f2021';
   c.beginPath();
   const ox=rnd()*j,oy=rnd()*j;
   pts.forEach((q,n)=>{const x=q[0]+ox+rnd()*j*.6,y=q[1]+oy+rnd()*j*.6;n?c.lineTo(x,y):c.moveTo(x,y);});
   c.stroke();
  }
 }
 c.globalAlpha=1;
 requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
})();
