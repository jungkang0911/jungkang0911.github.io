const portrait=document.querySelector('#human-art'),pen=portrait.getContext('2d');
const humanHero=document.querySelector('.human-hero');
const heroSection=document.querySelector('.hero');
let pw=0,ph=0,lastDraw=-1,points=[],edges=[];
const humanImage=new Image();humanImage.src='images/human-wire.png';
let seed=901;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const CX=358,CY=208;
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let dragYaw=0,dragPitch=0,velYaw=0,velPitch=0;
let dragging=false,armed=false,dragId=null;
let startX=0,startY=0,lastX=0,lastY=0,lastMoveT=0;
let returning=false,returnAt=0,fromYaw=0,fromPitch=0,fromVelYaw=0,fromVelPitch=0;
const YAW_PER_PX=Math.PI/280,PITCH_PER_PX=0.0032,PITCH_MAX=0.38,SLOP=10,RETURN_MS=1250;
humanImage.onload=()=>{
 const sample=document.createElement('canvas');sample.width=540;sample.height=360;const sc=sample.getContext('2d',{willReadFrequently:true});sc.drawImage(humanImage,0,0,540,360);const pixels=sc.getImageData(0,0,540,360).data;
 const buckets=new Map();
 for(let y=4;y<356;y+=3)for(let x=4;x<536;x+=3){const alpha=pixels[(y*540+x)*4+3]/255;const hand=x<270; if(alpha>.14&&random()<alpha*(hand?.68:.40)){
 const p={x:x+(random()-.5)*3,y:y+(random()-.5)*3,phase:random()*Math.PI*2,spread:hand?.8:2.8,alpha,salt:random()};const id=points.push(p)-1,k=`${Math.floor(x/14)},${Math.floor(y/14)}`;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(id);
 }}
 points.forEach((p,i)=>{const bx=Math.floor(p.x/14),by=Math.floor(p.y/14),near=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const j of buckets.get(`${bx+dx},${by+dy}`)||[]){if(j<=i)continue;const q=points[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<18)near.push([j,d]);}near.sort((a,b)=>a[1]-b[1]);near.slice(0,p.x<270?5:4).forEach(([j])=>edges.push([i,j]));});
 points.forEach(p=>{
  p.chest=Math.exp(-(((p.x-365)/115)**2+((p.y-245)/100)**2));
  p.shoulder=Math.exp(-(((p.x-335)/145)**2+((p.y-200)/80)**2));
  p.head=Math.exp(-(((p.x-358)/65)**2+((p.y-115)/90)**2));
  p.arm=1/(1+Math.exp((p.x-275)/28));
  p.hand=1/(1+Math.exp((p.x-218)/18));
  const r=16+p.chest*52+p.shoulder*34+p.head*30+p.arm*11+p.hand*7;
  const dx=p.x-CX;
  p.z=Math.sqrt(Math.max(0,r*r-dx*dx))*0.72;
 });
 edges=edges.map(([i,j])=>{
  const a=points[i],b=points[j];
  const hand=(a.hand+b.hand)/2,arm=(a.arm+b.arm)/2,head=(a.head+b.head)/2,shoulder=(a.shoulder+b.shoulder)/2,chest=(a.chest+b.chest)/2;
  return {i,j,hand,arm,head,shoulder,chest,salt:random(),loose:head*0.7+shoulder*0.4+chest*0.25-hand};
 });
 drawHuman();window.__humanReady=true;
};
function projectPoint(x,y,z,yaw,pitch,scale,left,top){
 if(Math.abs(yaw)<1e-5&&Math.abs(pitch)<1e-5) return [left+x*scale,top+y*scale];
 let px=x-CX,py=y-CY,pz=z;
 const cy=Math.cos(yaw),sy=Math.sin(yaw);
 const x1=px*cy+pz*sy,z1=-px*sy+pz*cy,y1=py;
 const cp=Math.cos(pitch),sp=Math.sin(pitch);
 const y2=y1*cp-z1*sp,z2=y1*sp+z1*cp,x2=x1;
 const fl=720,pdiv=(fl+z)/(fl+z2);
 return [left+(CX+x2)*scale*pdiv,top+(CY+y2)*scale*pdiv];
}
function scribbleTo(c,p,q,salt,t,amp,segs,wander){
 const dx=q[0]-p[0],dy=q[1]-p[1];
 const len=Math.hypot(dx,dy)||1;
 const nx=-dy/len,ny=dx/len;
 c.moveTo(p[0],p[1]);
 for(let s=1;s<=segs;s++){
  const u=s/segs;
  const bulge=u*(1-u)*4;
  const d1=Math.sin(salt*41+t*.28+u*7.4);
  const d2=Math.sin(salt*17+t*.19+u*13.1)*0.55;
  const d3=Math.sin(salt*73+t*.33+u*23)*0.28;
  const along=Math.sin(salt*9+t*.14+u*4.2)*wander*bulge;
  c.lineTo(
   p[0]+dx*u+nx*amp*(d1+d2+d3)+dx/len*along,
   p[1]+dy*u+ny*amp*(d1+d2+d3)+dy/len*along
  );
 }
}
function layoutFigure(w,h){
 const mobile=w<650;
 if(mobile){
  const scale=Math.min(w/420,h/560)*0.98;
  return {mobile,scale,left:(w-540*scale)/2+w*.12,top:h*.56};
 }
 const scale=Math.min(w/600,h/580)*1.32;
 // Hand overlaps the title's right side; body drops into the open field below.
 return {mobile,scale,left:w*.12,top:h*.15};
}
function drawHuman(){if(!pw||!ph||!humanImage.complete||!humanImage.naturalWidth)return;
 const t=typeof time==='number'?time:0,c=pen;
 c.clearRect(0,0,pw,ph);
 const {mobile,scale,left,top}=layoutFigure(pw,ph);
 const cycle=(t%4.8)/4.8;
 const breath=cycle<.4?(1-Math.cos(Math.PI*cycle/.4))/2:(1+Math.cos(Math.PI*(cycle-.4)/.6))/2;
 const lift=breath-.35,dissolve=(Math.sin(t*.38)+1)/2;
 const rendered=points.map(p=>{
  const loose=p.x>290?Math.pow(dissolve,3)*5:0;
  const expand=(p.x-365)*.038*p.chest*lift;
  const rise=-(7*p.shoulder+3*p.head)*lift;
  const sway=Math.sin(t*.34)*1.2*(p.chest+p.head*.5);
  const angle=lift*.026*p.hand,cos=Math.cos(angle),sin=Math.sin(angle);
  const wristX=p.x-212,wristY=p.y-194;
  const handX=(wristX*(cos-1)-wristY*sin)+lift*2.5*p.arm;
  const handY=(wristX*sin+wristY*(cos-1))-lift*6*p.arm;
  const x=p.x+expand+sway+handX+Math.sin(t*.6+p.phase)*p.spread*.55+Math.sin(p.phase*3)*loose+smoothX*8*(1-p.y/500);
  const y=p.y+rise+handY+Math.cos(t*.5+p.phase)*p.spread*.55+Math.cos(p.phase*2)*loose+smoothY*5;
  return projectPoint(x,y,p.z,dragYaw,dragPitch,scale,left,top);
 });
 const pausedMotion=typeof paused==='boolean'&&paused;
 const drift=pausedMotion?0:t;
 c.lineJoin='round';c.lineCap='round';
 c.strokeStyle='#1a1a1a';

 // Trailing filaments around the head and far shoulder — long, sparse, slow drift.
 c.globalAlpha=.2;c.lineWidth=mobile?.46:.5;c.strokeStyle='#252525';
 c.beginPath();
 for(let i=0;i<points.length;i+=14){
  const p=points[i];if(p.hand>.22||p.arm>.6)continue;
  const r=rendered[i],len=(10+18*dissolve+p.head*9+p.shoulder*7)*scale;
  const ang=p.phase+drift*.1;
  const mid=[r[0]+Math.sin(ang)*len*.55,r[1]+Math.cos(p.phase*2+drift*.08)*len*.5];
  const end=[r[0]+Math.sin(ang)*len,r[1]+Math.cos(p.phase*2+drift*.08)*len-len*.22];
  scribbleTo(c,r,mid,p.salt,drift,1.4*scale,4,4*scale);
  scribbleTo(c,mid,end,p.salt+.21,drift,1.8*scale,4,5*scale);
 }
 c.stroke();

 // Loose body / head / outer shoulder: most triangle edges dropped, longer wander.
 c.globalAlpha=.3;c.lineWidth=mobile?.46:.5;c.strokeStyle='#222';
 c.beginPath();
 for(const e of edges){
  if(e.hand>.38||e.arm>.75)continue;
  if(e.salt>0.42)continue;
  const p=rendered[e.i],q=rendered[e.j];
  scribbleTo(c,p,q,e.salt,drift,(1.1+e.loose*2.2)*scale,6,(5+e.loose*9)*scale);
 }
 c.stroke();

 // Arm and near torso: medium, slightly wandering strokes (skip some edges).
 c.globalAlpha=.4;c.lineWidth=mobile?.4:.46;c.strokeStyle='#1a1a1a';
 c.beginPath();
 for(const e of edges){
  if(e.hand>.72||(e.arm<.15&&e.chest<.35))continue;
  if(e.salt<0.28&&e.hand<.35)continue;
  const p=rendered[e.i],q=rendered[e.j];
  const amp=(0.55+e.arm*0.7)*scale;
  const wander=(2.0+e.arm*3.0)*scale;
  scribbleTo(c,p,q,e.salt+.13,drift,amp,6,wander);
 }
 c.stroke();

 // Dense, fine, tangled scribbles in the hand — several tight, drifting passes.
 const handEdges=edges.filter(e=>e.hand>.16);
 c.strokeStyle='#111';
 for(let pass=0;pass<4;pass++){
  c.globalAlpha=.26+pass*.11;c.lineWidth=(mobile?.28:.3)+pass*.05;
  c.beginPath();
  for(const e of handEdges){
   if(pass>1&&e.hand<.32&&e.salt<.4)continue;
   const p=rendered[e.i],q=rendered[e.j];
   const amp=(0.28+e.hand*0.55+pass*0.12)*scale;
   const wander=(0.7+e.hand*1.15+pass*0.2)*scale;
   scribbleTo(c,p,q,e.salt+pass*.27,drift,amp,8,wander);
  }
  c.stroke();
 }

 // Extra short wriggles in the palm and fingers, offset from the mesh.
 c.globalAlpha=.36;c.lineWidth=mobile?.26:.28;c.strokeStyle='#111';
 c.beginPath();
 for(let i=0;i<points.length;i+=3){
  const p=points[i];if(p.hand<.5)continue;
  const r=rendered[i],s=(1.4+p.salt*2.2)*scale;
  const a=p.phase+drift*.16,b=a+1.7+p.salt;
  const mid=[r[0]+Math.cos(a)*s,r[1]+Math.sin(a)*s];
  const end=[r[0]+Math.cos(a)*s+Math.cos(b)*s*.9,r[1]+Math.sin(a)*s+Math.sin(b)*s*.9];
  scribbleTo(c,r,mid,p.salt,drift,0.4*scale,3,0.5*scale);
  scribbleTo(c,mid,end,p.salt+.4,drift,0.5*scale,3,0.6*scale);
 }
 c.stroke();
 c.globalAlpha=1;
}
const sizeTarget=humanHero||portrait;
new ResizeObserver(entries=>{
 const r=entries[0].contentRect,d=Math.min(devicePixelRatio||1,2);
 pw=r.width;ph=r.height;
 portrait.width=Math.round(pw*d);portrait.height=Math.round(ph*d);
 pen.setTransform(d,0,0,d,0,0);
 drawHuman();
}).observe(sizeTarget);

function clampPitch(v){return Math.max(-PITCH_MAX,Math.min(PITCH_MAX,v));}
function beginReturn(){
 returning=true;returnAt=performance.now();
 fromYaw=dragYaw;fromPitch=dragPitch;
 if(reduceMotion.matches){fromVelYaw=0;fromVelPitch=0;}
 else{
  const maxV=2.8;
  fromVelYaw=Math.max(-maxV,Math.min(maxV,velYaw));
  fromVelPitch=Math.max(-maxV,Math.min(maxV,velPitch));
 }
 velYaw=0;velPitch=0;
}
function endDrag(e){
 if(dragId!==null&&e&&e.pointerId!==dragId)return;
 if(!armed&&!dragging)return;
 const was=dragging;
 dragging=false;armed=false;
 humanHero.classList.remove('is-dragging');
 try{if(dragId!==null)humanHero.releasePointerCapture(dragId);}catch(_){}
 dragId=null;
 if(was) beginReturn();
}
if(humanHero){
 humanHero.addEventListener('pointerdown',e=>{
  if(e.button!==undefined&&e.button!==0)return;
  // Let typography, links and the motion toggle keep the event.
  const block=e.target.closest && e.target.closest('a,button,input,textarea,h1,p,.hero-kicker,.hero-copy-fit,.hero-top,.hero-bottom');
  if(block)return;
  armed=true;dragging=false;returning=false;dragId=e.pointerId;
  startX=lastX=e.clientX;startY=lastY=e.clientY;lastMoveT=performance.now();
  velYaw=0;velPitch=0;
 });
 humanHero.addEventListener('pointermove',e=>{
  if((!armed&&!dragging)||(dragId!==null&&e.pointerId!==dragId))return;
  const now=performance.now();
  const tdx=e.clientX-startX,tdy=e.clientY-startY;
  if(!dragging){
   if(Math.hypot(tdx,tdy)<SLOP)return;
   if(e.pointerType==='touch'&&Math.abs(tdy)>Math.abs(tdx)){
    armed=false;dragId=null;return;
   }
   dragging=true;
   humanHero.classList.add('is-dragging');
   try{humanHero.setPointerCapture(dragId);}catch(_){}
  }
  const dx=e.clientX-lastX,dy=e.clientY-lastY;
  const dt=Math.max(0.008,(now-lastMoveT)/1000);
  dragYaw+=dx*YAW_PER_PX;
  dragPitch=clampPitch(dragPitch-dy*PITCH_PER_PX);
  const instYaw=dx*YAW_PER_PX/dt,instPitch=-dy*PITCH_PER_PX/dt;
  velYaw=velYaw*0.45+instYaw*0.55;
  velPitch=velPitch*0.45+instPitch*0.55;
  lastX=e.clientX;lastY=e.clientY;lastMoveT=now;
 });
 humanHero.addEventListener('pointerup',endDrag);
 humanHero.addEventListener('pointercancel',endDrag);
}

function humanFrame(){
 const now=performance.now();
 if(returning){
  const u=Math.min(1,(now-returnAt)/RETURN_MS);
  const s=2*u*u*u-3*u*u+1;
  const vterm=(u*u*u-2*u*u+u)*(RETURN_MS/1000);
  dragYaw=s*fromYaw+vterm*fromVelYaw;
  dragPitch=clampPitch(s*fromPitch+vterm*fromVelPitch);
  if(u>=1){returning=false;dragYaw=0;dragPitch=0;}
 }
 const moving=dragging||returning||Math.abs(dragYaw)+Math.abs(dragPitch)>1e-4;
 if(time!==lastDraw||moving){lastDraw=time;drawHuman();}
 requestAnimationFrame(humanFrame);
}
requestAnimationFrame(humanFrame);
document.querySelector('#copy-email').addEventListener('click',async()=>{const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText('jungkang@aing.tw');status.textContent='Email 已複製';}catch{status.textContent='請選取上方 Email 複製';}});
