const portrait=document.querySelector('#human-art'),pen=portrait.getContext('2d');
const humanHero=document.querySelector('.human-hero');
let pw=0,ph=0,lastDraw=-1,points=[],edges=[],adj=[],strands={hand:[],arm:[],body:[],contour:[]};
const humanImage=new Image();humanImage.src='images/human-wire.png';
let seed=901;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const CX=358,CY=208;
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');

function isBoundary(i){
 const n=adj[i];
 if(!n||n.length<=3)return true;
 const angs=n.map(j=>Math.atan2(points[j].y-points[i].y,points[j].x-points[i].x)).sort((a,b)=>a-b);
 let gap=0;
 for(let k=0;k<angs.length;k++){
  const a=angs[k],b=angs[(k+1)%angs.length]+(k===angs.length-1?Math.PI*2:0);
  if(b-a>gap)gap=b-a;
 }
 return gap>1.85;
}
function walk(start,maxLen,allow,used){
 const path=[start];
 let cur=start,prev=-1;
 used[start]=(used[start]||0)+1;
 for(let step=0;step<maxLen;step++){
  const nbrs=adj[cur];
  if(!nbrs||!nbrs.length)break;
  let best=-1,bestScore=-1e9;
  for(const j of nbrs){
   if(j===prev)continue;
   if(allow&&!allow(j))continue;
   let score=0;
   if(prev>=0){
    const vx=points[cur].x-points[prev].x,vy=points[cur].y-points[prev].y;
    const wx=points[j].x-points[cur].x,wy=points[j].y-points[cur].y;
    const dl=Math.hypot(vx,vy)*Math.hypot(wx,wy)||1;
    score+=(vx*wx+vy*wy)/dl*3.2;
   }else{
    score+=points[j].salt;
   }
   score-=(used[j]||0)*1.15;
   if(score>bestScore){bestScore=score;best=j;}
  }
  if(best<0||bestScore<-3.5)break;
  path.push(best);
  used[best]=(used[best]||0)+1;
  prev=cur;cur=best;
 }
 return path;
}
function buildStrands(){
 adj=points.map(()=>[]);
 for(const e of edges){adj[e.i].push(e.j);adj[e.j].push(e.i);}
 const used={},boundary=points.map((_,i)=>i).filter(isBoundary);
 const strandsOut={hand:[],arm:[],body:[],contour:[]};
 const push=(bucket,path,salt,kind)=>{if(path.length>=4)bucket.push({path,salt,kind});};

 // Dense short-to-medium strands in the hand, overflowing slightly into the wrist.
 for(let i=0;i<points.length;i++){
  const p=points[i];
  if(p.hand<.42)continue;
  if((i%2)&&p.hand<.7)continue;
  const len=10+Math.floor(p.salt*14);
  push(strandsOut.hand,walk(i,len,j=>points[j].hand>.12||points[j].arm>.35,used),p.salt,'hand');
 }
 // A second, slightly independent pass for tangle in the palm and fingers.
 const used2={};
 for(let i=0;i<points.length;i+=3){
  const p=points[i];if(p.hand<.5)continue;
  const len=8+Math.floor(p.salt*10);
  push(strandsOut.hand,walk(i,len,j=>points[j].hand>.2,used2),p.salt+.17,'hand2');
 }

 // Longer strands that travel along the forearm toward the body.
 const usedArm={};
 for(let i=0;i<points.length;i+=5){
  const p=points[i];if(p.arm<.3||p.hand>.7)continue;
  push(strandsOut.arm,walk(i,22+Math.floor(p.salt*16),j=>points[j].arm>.12||points[j].chest>.2||points[j].hand>.2,usedArm),p.salt,'arm');
 }

 // Sparse wandering body / far-shoulder / hair strands.
 const usedBody={};
 for(let i=0;i<points.length;i+=8){
  const p=points[i];if(p.hand>.3||p.arm>.7)continue;
  push(strandsOut.body,walk(i,18+Math.floor(p.salt*20),j=>points[j].hand<.55,usedBody),p.salt,'body');
 }

 // Darker silhouette contours for the head and shoulder.
 const usedC={};
 const outline=boundary.filter(i=>points[i].head>.12||points[i].shoulder>.18||(points[i].chest>.35&&points[i].arm<.4));
 const outlineSet=new Set(outline);
 for(let k=0;k<outline.length;k+=2){
  const i=outline[k];
  const path=walk(i,28+Math.floor(points[i].salt*18),j=>outlineSet.has(j)||isBoundary(j),usedC);
  push(strandsOut.contour,path,points[i].salt,'contour');
 }
 // Extra head-only outline starts so the profile stays readable.
 for(let i=0;i<points.length;i+=4){
  const p=points[i];if(p.head<.25||!isBoundary(i))continue;
  push(strandsOut.contour,walk(i,22,j=>points[j].head>.08||points[j].shoulder>.15,usedC),p.salt+.3,'head');
 }
 return strandsOut;
}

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
  return {i,j,hand:(a.hand+b.hand)/2,arm:(a.arm+b.arm)/2,head:(a.head+b.head)/2,shoulder:(a.shoulder+b.shoulder)/2,chest:(a.chest+b.chest)/2,salt:random()};
 });
 strands=buildStrands();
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
function strokePath(c,path,rendered,salt,t,amp){
 if(path.length<2)return;
 const pts=path.map((idx,k)=>{
  const r=rendered[idx];
  const prev=rendered[path[Math.max(0,k-1)]];
  const next=rendered[path[Math.min(path.length-1,k+1)]];
  const tx=next[0]-prev[0],ty=next[1]-prev[1];
  const len=Math.hypot(tx,ty)||1;
  const nx=-ty/len,ny=tx/len;
  const wob=Math.sin(salt*37+t*.22+k*.55)+.45*Math.sin(salt*19+t*.15+k*1.15)+.18*Math.sin(salt*53+t*.28+k*2.1);
  return [r[0]+nx*amp*wob,r[1]+ny*amp*wob];
 });
 c.moveTo(pts[0][0],pts[0][1]);
 if(pts.length===2){c.lineTo(pts[1][0],pts[1][1]);return;}
 for(let k=1;k<pts.length-1;k++){
  const mx=(pts[k][0]+pts[k+1][0])/2,my=(pts[k][1]+pts[k+1][1])/2;
  c.quadraticCurveTo(pts[k][0],pts[k][1],mx,my);
 }
 c.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);
}
function layoutFigure(w,h){
 const mobile=w<650;
 if(mobile){
  const scale=Math.min(w/420,h/560)*0.98;
  return {mobile,scale,left:(w-540*scale)/2+w*.12,top:h*.56};
 }
 // Open field under and to the right of the heading; the hand reaches toward the type.
 const scale=Math.min(w/680,h/600)*1.18;
 return {mobile,scale,left:w*.38,top:h*.36};
}
function drawHuman(){if(!pw||!ph||!humanImage.complete||!humanImage.naturalWidth||!points.length)return;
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
  return projectPoint(x,y,p.z,0,0,scale,left,top);
 });
 const pausedMotion=typeof paused==='boolean'&&paused;
 const drift=pausedMotion?0:t;
 c.lineJoin='round';c.lineCap='round';

 // Sparse body strands first (lighter, longer wander).
 c.strokeStyle='#252525';c.globalAlpha=.26;c.lineWidth=mobile?.42:.48;
 c.beginPath();
 for(const s of strands.body){
  strokePath(c,s.path,rendered,s.salt,drift,(1.6+s.salt*1.4)*scale);
 }
 c.stroke();

 // Arm: medium continuous strands.
 c.strokeStyle='#1a1a1a';c.globalAlpha=.36;c.lineWidth=mobile?.4:.46;
 c.beginPath();
 for(const s of strands.arm){
  strokePath(c,s.path,rendered,s.salt,drift,(0.9+s.salt*.8)*scale);
 }
 c.stroke();

 // Hand: several fine, tangled, slowly drifting passes.
 c.strokeStyle='#111';
 for(let pass=0;pass<3;pass++){
  c.globalAlpha=.28+pass*.1;c.lineWidth=(mobile?.28:.3)+pass*.05;
  c.beginPath();
  for(const s of strands.hand){
   if(pass===2&&s.kind!=='hand2'&&s.salt<.4)continue;
   strokePath(c,s.path,rendered,s.salt+pass*.23,drift,(0.35+pass*.18+s.salt*.3)*scale);
  }
  c.stroke();
 }

 // Head / shoulder silhouette: darker, tighter contour strands.
 c.strokeStyle='#111';c.globalAlpha=.62;c.lineWidth=mobile?.55:.64;
 c.beginPath();
 for(const s of strands.contour){
  strokePath(c,s.path,rendered,s.salt,drift,(0.35+s.salt*.25)*scale);
 }
 c.stroke();
 c.globalAlpha=.32;c.lineWidth=mobile?.4:.44;
 c.beginPath();
 for(const s of strands.contour){
  if(s.kind!=='head'&&s.salt>.55)continue;
  strokePath(c,s.path,rendered,s.salt+.19,drift,(0.7+s.salt*.4)*scale);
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

function humanFrame(){
 if(time!==lastDraw){lastDraw=time;drawHuman();}
 requestAnimationFrame(humanFrame);
}
requestAnimationFrame(humanFrame);
document.querySelector('#copy-email').addEventListener('click',async()=>{const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText('jungkang@aing.tw');status.textContent='Email 已複製';}catch{status.textContent='請選取上方 Email 複製';}});
