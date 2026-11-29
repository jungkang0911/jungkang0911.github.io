const portrait=document.querySelector('#human-art'),pen=portrait.getContext('2d');
const humanHero=document.querySelector('.human-hero');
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
 const p={x:x+(random()-.5)*3,y:y+(random()-.5)*3,phase:random()*Math.PI*2,spread:hand?.8:2.8,alpha};const id=points.push(p)-1,k=`${Math.floor(x/14)},${Math.floor(y/14)}`;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(id);
 }}
 points.forEach((p,i)=>{const bx=Math.floor(p.x/14),by=Math.floor(p.y/14),near=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const j of buckets.get(`${bx+dx},${by+dy}`)||[]){if(j<=i)continue;const q=points[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<18)near.push([j,d]);}near.sort((a,b)=>a[1]-b[1]);near.slice(0,p.x<270?5:4).forEach(([j])=>edges.push([i,j]));});
 // Blend breathing through the torso, extended forearm and hand.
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
 drawHuman();
};
function projectPoint(x,y,z,yaw,pitch,scale,left,top){
 // Identity rotation must match the original 2D placement exactly.
 if(Math.abs(yaw)<1e-5&&Math.abs(pitch)<1e-5) return [left+x*scale,top+y*scale];
 let px=x-CX,py=y-CY,pz=z;
 const cy=Math.cos(yaw),sy=Math.sin(yaw);
 const x1=px*cy+pz*sy,z1=-px*sy+pz*cy,y1=py;
 const cp=Math.cos(pitch),sp=Math.sin(pitch);
 const y2=y1*cp-z1*sp,z2=y1*sp+z1*cp,x2=x1;
 const fl=720,pdiv=(fl+z)/(fl+z2);
 return [left+(CX+x2)*scale*pdiv,top+(CY+y2)*scale*pdiv];
}
function drawHuman(){if(!pw||!ph||!humanImage.complete||!humanImage.naturalWidth)return;
 const t=time,c=pen;c.clearRect(0,0,pw,ph);const mobile=pw<650,scale=mobile?pw/560:Math.min(pw/650,ph/365),left=(pw-540*scale)/2,top=mobile?18:10;
 // A 4.8-second breath: shorter inhale, longer exhale, eased at both ends.
 const cycle=(t%4.8)/4.8;
 const breath=cycle<.4?(1-Math.cos(Math.PI*cycle/.4))/2:(1+Math.cos(Math.PI*(cycle-.4)/.6))/2;
 const lift=breath-.35,dissolve=(Math.sin(t*.38)+1)/2;
 const rendered=points.map(p=>{
  const loose=p.x>290?Math.pow(dissolve,3)*5:0;
  const expand=(p.x-365)*.038*p.chest*lift;
  const rise=-(7*p.shoulder+3*p.head)*lift;
  const sway=Math.sin(t*.34)*1.2*(p.chest+p.head*.5);
  // A small wrist rotation and shared lift connect the reaching hand to the breath.
  const angle=lift*.026*p.hand,cos=Math.cos(angle),sin=Math.sin(angle);
  const wristX=p.x-212,wristY=p.y-194;
  const handX=(wristX*(cos-1)-wristY*sin)+lift*2.5*p.arm;
  const handY=(wristX*sin+wristY*(cos-1))-lift*6*p.arm;
  const x=p.x+expand+sway+handX+Math.sin(t*.6+p.phase)*p.spread*.55+Math.sin(p.phase*3)*loose+smoothX*8*(1-p.y/500);
  const y=p.y+rise+handY+Math.cos(t*.5+p.phase)*p.spread*.55+Math.cos(p.phase*2)*loose+smoothY*5;
  return projectPoint(x,y,p.z,dragYaw,dragPitch,scale,left,top);
 });
 c.strokeStyle='#e8e8e8';c.lineWidth=mobile?.45:.55;
 c.globalAlpha=.5+breath*.08;c.beginPath();for(const [a,b] of edges){const p=rendered[a],q=rendered[b];c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);}c.stroke();
 // Longer loose strands dissolve around the head and shoulder, not the hand.
 c.globalAlpha=.28;c.lineWidth=.6;c.beginPath();for(let i=0;i<points.length;i+=17){const p=points[i];if(p.x<290)continue;const r=rendered[i],length=(7+18*dissolve)*scale,dx=Math.sin(p.phase+t*.12)*length,dy=Math.cos(p.phase*2+t*.1)*length;c.moveTo(r[0],r[1]);c.lineTo(r[0]+dx,r[1]+dy);c.lineTo(r[0]+dx+Math.sin(p.phase)*length*.5,r[1]+dy-length*.3);}c.stroke();c.globalAlpha=1;
}
new ResizeObserver(entries=>{const r=entries[0].contentRect,d=Math.min(devicePixelRatio||1,2);pw=r.width;ph=r.height;portrait.width=Math.round(pw*d);portrait.height=Math.round(ph*d);pen.setTransform(d,0,0,d,0,0);drawHuman();}).observe(portrait);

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
   // Touch: leave mostly-vertical moves to page scroll (touch-action: pan-y).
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
