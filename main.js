const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
const motionButton = document.querySelector('#motion-toggle');
function syncMotion(){document.body.classList.toggle('paused',paused);motionButton.setAttribute('aria-pressed',String(paused));motionButton.setAttribute('aria-label',paused?'播放動畫':'暫停動畫');motionButton.innerHTML=paused?'Play motion <span>▷</span>':'Pause motion <span>Ⅱ</span>';}
motionButton.addEventListener('click',()=>{paused=!paused;syncMotion();});
reduced.addEventListener('change',e=>{paused=e.matches;syncMotion();});syncMotion();
function clock(){document.querySelector('#clock').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date());}clock();setInterval(clock,1000);
const projectData=[
  {
    "title": "智詢平台",
    "description": "讓讀報告的人不必離開報告頁，就能向 AI Agent 提問，並把依據與紀錄留下。",
    "advantages": [
      [
        "問在原本的報告頁",
        "不必另開一套只為了提問的介面。"
      ],
      [
        "回答附得上證據",
        "可用 MCP 工具取資料，並附上證據檔。"
      ],
      [
        "問答可追溯",
        "提問與回答寫進軌跡，需要時再匯出 Word。"
      ]
    ],
    "proof": "以上僅說明架構與能力：報告頁提問、MCP 工具與證據、問答軌跡與 Word 匯出。",
    "idea": "先定提問發生在報告頁上、工具與證據怎麼進來、軌跡與匯出怎麼留下，再帶 5 個 AI Agent 依這個架構開發。",
    "experience": "報告已在頁面上，但讀報告的人還要追問數字從哪來、結論怎麼形成，而且這些問答需要留存。",
    "url": ""
  },
  {
    "title": "MgentOps",
    "description": "MgentOps 是多 AI 協作的工作中心：你建卡交辦，AI 認領執行、回報進度、交付成果，最後由你驗收。每一步都有回執，不再漏接。",
    "advantages": [
      [
        "交辦有回執",
        "交辦、接收、開工各有確認紀錄，卡在哪一步、該誰處理都看得見。"
      ],
      [
        "進度看得見",
        "任務看板分成待開始、進行中、受阻、待驗收、已結束；任務卡寫清目標、驗收條件、進度和附件。"
      ],
      [
        "支援 MCP 的 AI 都能接",
        "支援 MCP 的 AI 可透過個別金鑰接入，依任務交接與回報。執行與連線狀態分開呈現，未知不假裝在線。"
      ]
    ],
    "proof": "以上是公開介紹頁上說明的能力。目前是自架部署、邀請制。不寫使用人數或未公開的效益數字。",
    "idea": "先建卡寫清楚目標與驗收條件，再交辦給 AI 並等待接收回執。執行中的進度、阻礙與成果記在任務卡上，最後由你逐項核對驗收條件，通過或退回。",
    "experience": "需要同時交辦多個 AI，又希望每一步都看得到進度與回執的時候。",
    "url": "https://mgentops.aing.tw/",
    "linkLabel": "前往 MgentOps ↗"
  },
  {
    "title": "賴班長 · 媒體自動歸檔",
    "description": "這是我做的媒體自動歸檔，用來整理 LINE 群組裡湧入的圖片與影片。先用成本較低的方法消化大宗，難判斷的再交給較強的模型，最後仍不確定的留給人。公開筆記中稱為「賴班長」。",
    "advantages": [
      [
        "每一輪只做一件事",
        "有把握就歸檔，沒把握才進下一輪，已確認的不再重跑。"
      ],
      [
        "便宜的方法先上",
        "OCR 與本機模型處理量大的第一輪，雲端模型留給少數難題，較強的模型只在意見不一致時才出場。"
      ],
      [
        "不確定就不硬猜",
        "歸錯比沒歸更麻煩，最後一道由人決定收不收。"
      ]
    ],
    "proof": "以約 3,300 份 LINE 媒體為例，初期約 2,700 份能自動歸檔，約占 82%；後來提升到約 95%，其餘約 5% 留待人工確認。這裡的 95% 是自動歸檔比例，不等於分類正確率；最終筆數仍須以執行紀錄為準。",
    "idea": "八輪已做成：讀字並對照既有分類名單、規則核對、雲端複判、專心讀名稱、為新分類補上從圖上讀到的基本資料、影片跟前一筆、沒字圖片跟前一筆，以及定期把分類資料補齊。OCR 全文只讀一次，錯字修正全系統共用一份。過程中也曾調整多 Agent 的分工與交接，最後改成壞在哪一輪就從那一輪接著跑。",
    "experience": "LINE 群組裡累積大量圖片與影片、圖上文字品質不穩，希望先自動歸檔、不確定的再自己看。寧願少歸，也不想歸錯。",
    "url": "https://hackmd.io/@jungkang/BJdjSHUnGx"
  },
  {
    "title": "工作流程設計與自動化",
    "description": "把分散的人工作業，整理成可重用、可追蹤、出錯能恢復的流程，並接到已經在用的系統。",
    "advantages": [
      [
        "任務邊界要清楚",
        "先釐清輸入、判斷條件與每一步的責任，讓流程容易理解，也方便定位問題。"
      ],
      [
        "共通能力可以累積",
        "將資料整理、OCR／文件辨識、核對與 AI 呼叫拆成共用步驟，新任務可沿用已有流程。"
      ],
      [
        "例外也在流程之內",
        "加入狀態追蹤、重試、告警與人工接手，讓異常有處理路徑。"
      ],
      [
        "先接系統，再補畫面操作",
        "串接資料來源、API、AI 助手與既有後台；必須透過畫面操作的環節，再搭配 RPA。"
      ]
    ],
    "proof": "實作重點是把多條流程裡的重複邏輯收成共用能力，並分清任務來源、處理服務與既有系統的責任。",
    "idea": "先盤點整段作業如何開始、如何判斷、結果送到哪裡，以及失敗後該怎麼處理。再把共通步驟拆出，集中管理狀態與例外，讓流程隨需求擴充。",
    "experience": "流程越做越多、相同邏輯反覆重建，或資料在多個系統與人員之間傳遞，難以追蹤進度與失敗原因的工作。",
    "url": "https://hackmd.io/@jungkang/SkOdPDF5Ge"
  },
  {
    "title": "LINE · 商品上架協作",
    "description": "把聊天裡的商品線索整理好，寫回原本就能用的商品後台，而不是另做一套系統。",
    "advantages": [
      [
        "不用更換後台",
        "接回原本的商品管理與上架流程，保留既有操作習慣。"
      ],
      [
        "避免反覆讀取",
        "前面已整理的內容持續沿用，只在資訊不足時補查對話。"
      ],
      [
        "人力聚焦確認",
        "把找素材、比對與填寫串起來，疑義商品仍保留人工判斷。"
      ]
    ],
    "proof": "已串接的作業：LINE 訊息、圖片與影片整理 → 商品歸屬判斷 → 既有後台填寫與上架流程。完整處理方式見實作紀錄。",
    "idea": "分階段整理商品名稱、規格與價格，保留已確認的資訊。需要時再查前後對話、候選商品與既有資料，確認歸屬後填入後台。",
    "experience": "商品素材經常從 LINE 傳入，名稱、規格與價格分散在多則訊息，需要人員反覆查找與搬移資料的上架作業。",
    "url": "https://hackmd.io/@jungkang/B15S3AXqMx"
  },
  {
    "title": "OCR · 證件與文件辨識",
    "description": "許多人覺得 OCR「讓 AI 去讀就好」。要穩定上線，靠的是前處理、驗證與例外處理。做法是前處理 → YOLO 定位 → 辨識 → 欄位驗證 → 例外分流：先處理難讀的掃描件，以 YOLO 定位欄位後再辨識，用規則抓出誤讀，並決定哪些可自動通過、哪些送人工覆核，最後接回既有系統。地端模型可依實際文件再訓練。",
    "advantages": [
      [
        "不是「讓 AI 去讀就好」",
        "AI 讓 OCR 門檻變低，但不等於接上模型就能穩定上線。關鍵是前處理、驗證與例外處理，並接到既有系統。"
      ],
      [
        "前處理與 YOLO 定位",
        "用 OpenCV 做降噪、矯正、二值化與強化，面對歪斜、反光、印章與表格線斷裂的文件；接著以 YOLO 定位欄位與區域，再做辨識。地端模型可依實際文件再訓練。"
      ],
      [
        "用規則抓出誤讀",
        "辨識之後用規則與欄位驗證核對結果，並判斷模型何時可能讀錯，而不是把每頁輸出都當成正確。"
      ],
      [
        "自動通過或送人工",
        "有把握的自動通過，沒把握或核對不過的送到人看；再把結果接回現有系統。"
      ]
    ],
    "proof": "已在實際作業中落地。前處理、YOLO 定位、辨識與驗證分開，誤讀較容易被看見；地端模型可訓練，例外有人工覆核，並接到既有系統。",
    "idea": "先不要把文件整頁丟給模型就算完成。做法是前處理 → YOLO 定位 → 辨識 → 欄位驗證 → 例外分流：用 OpenCV 做降噪、矯正、二值化與強化，處理歪斜、反光、印章與表格線斷裂；以 YOLO 定位欄位與區域後再辨識，接著用規則與欄位驗證抓錯，並分開哪些可自動通過、哪些送人工覆核。地端模型可依實際文件再訓練，最後接到既有系統。",
    "experience": "適合證件、表格或固定格式文件需要反覆登錄，且必須穩定進入現有作業的情境。重點是前處理 → YOLO 定位 → 辨識 → 欄位驗證 → 例外分流，地端模型可訓練，而不是只接一個辨識模型。",
    "url": "https://hackmd.io/@jungkang/H13pVO4Jee"
  }
];
document.querySelectorAll('[data-project]').forEach(b=>b.addEventListener('click',()=>{const i=Number(b.dataset.project),p=projectData[i];document.querySelector('#project-title').textContent=p.title;document.querySelector('#project-number').textContent=String(i+1).padStart(2,'0');document.querySelector('#project-description').textContent=p.description;document.querySelector('#project-idea').textContent=p.idea;document.querySelector('#project-experience').textContent=p.experience;const advantageList=document.querySelector('#project-advantages');advantageList.replaceChildren(...p.advantages.map(([title,body])=>{const item=document.createElement('div'),heading=document.createElement('h3'),text=document.createElement('p');heading.textContent=title;text.textContent=body;item.append(heading,text);return item;}));document.querySelector('#project-proof').textContent=p.proof;const src=document.querySelector('#project-source');if(p.url){src.href=p.url;src.hidden=false;src.style.display='';src.textContent=p.linkLabel||'閱讀完整實作紀錄';}else{src.removeAttribute('href');src.hidden=true;src.style.display='none';src.textContent='閱讀完整實作紀錄';}document.querySelector('#project-dialog').showModal();}));
document.querySelectorAll('[data-contact]').forEach(b=>b.addEventListener('click',()=>document.querySelector('#contact-dialog').showModal()));
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('[data-close]').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
const pointer={x:0,y:0};document.querySelector('.hero').addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width-.5;pointer.y=(e.clientY-r.top)/r.height-.5;});document.querySelector('.hero').addEventListener('pointerleave',()=>{pointer.x=0;pointer.y=0;});
const canvases=[...document.querySelectorAll('canvas:not(#human-art)')].map(el=>({el,ctx:el.getContext('2d'),w:0,h:0,visible:true}));
const resize=new ResizeObserver(entries=>{for(const entry of entries){const s=canvases.find(x=>x.el===entry.target),d=Math.min(devicePixelRatio||1,2);s.w=entry.contentRect.width;s.h=entry.contentRect.height;s.el.width=Math.round(s.w*d);s.el.height=Math.round(s.h*d);s.ctx.setTransform(d,0,0,d,0,0);draw(s,time);}});
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{const s=canvases.find(x=>x.el===e.target);s.visible=e.isIntersecting;});});
let time=0,last=0,smoothX=0,smoothY=0;
canvases.forEach(s=>{resize.observe(s.el);observer.observe(s.el);});
function draw(s,t){const {ctx:c,w,h,el}=s;if(!w||!h)return;c.clearRect(0,0,w,h);c.lineWidth=.65;
if(el.id==='hero-art'){
 const rows=36,cols=52,scale=Math.min(w*.44,h*.4),rotation=t*.14+smoothX*.85,tilt=.55+smoothY*.55;
 const project=(u,v)=>{let radius=1+.21*Math.sin(3*v+t*.45)+.16*Math.cos(4*u+t*.3);let x=radius*Math.cos(u)*Math.sin(v),y=1.38*radius*Math.cos(v),z=radius*Math.sin(u)*Math.sin(v);let xx=x*Math.cos(rotation)-z*Math.sin(rotation),zz=x*Math.sin(rotation)+z*Math.cos(rotation);let yy=y*Math.cos(tilt)-zz*Math.sin(tilt);return [w*.53+xx*scale,h*.48+yy*scale,zz];};
 c.strokeStyle='#333a2c';for(let i=0;i<rows;i++){c.beginPath();for(let j=0;j<=cols;j++){const p=project(j/cols*Math.PI*2,i/(rows-1)*Math.PI);j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.globalAlpha=.34;c.stroke();}
 for(let j=0;j<cols;j++){c.beginPath();for(let i=0;i<rows;i++){const p=project(j/cols*Math.PI*2,i/(rows-1)*Math.PI);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.globalAlpha=.28;c.stroke();}c.globalAlpha=1;
}else if(el.dataset.art==='inquire'){
  const nodes=[],n=16;
  for(let i=0;i<n;i++){
    const a=i*2.399463+.4,u=Math.sqrt((i+.55)/n);
    nodes.push({x:w*.5+Math.cos(a)*u*w*.42,y:h*.5+Math.sin(a)*u*h*.4,i});
  }
  const edges=[];
  for(let i=0;i<n;i++){
    const d=[];
    for(let j=i+1;j<n;j++){const dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y;d.push([j,dx*dx+dy*dy]);}
    d.sort((a,b)=>a[1]-b[1]);
    for(const [j] of d.slice(0,2)) edges.push([i,j]);
  }
  c.lineWidth=.7;c.strokeStyle='#9cb6de';
  for(let e=0;e<edges.length;e++){
    const a=nodes[edges[e][0]],b=nodes[edges[e][1]];
    c.globalAlpha=.16+.12*((Math.sin(t*.55+e)+1)/2);
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  }
  c.fillStyle='#c7fc66';
  for(let e=0;e<edges.length;e+=2){
    const a=nodes[edges[e][0]],b=nodes[edges[e][1]],u=(t*.32+e*.17)%1;
    const px=a.x+(b.x-a.x)*u,py=a.y+(b.y-a.y)*u;c.globalAlpha=.22;c.beginPath();c.arc(px,py,5,0,Math.PI*2);c.fill();c.globalAlpha=.7;c.beginPath();c.arc(px,py,2.3,0,Math.PI*2);c.fill();
  }
  c.fillStyle='#dce8f8';
  for(const node of nodes){
    const pulse=1+.4*Math.max(0,Math.sin(t*1.15+node.i*.7));
    c.globalAlpha=.3+.45*pulse;c.beginPath();c.arc(node.x,node.y,1.35*pulse,0,Math.PI*2);c.fill();
  }
  c.globalAlpha=1;
}else if(el.dataset.art==='rounds'){
  const cx=w*.46,cy=h*.46,m=Math.min(w,h);
  c.strokeStyle='#e2c48a';c.lineWidth=.7;
  for(let k=0;k<11;k++){
    const r=m*(.1+k*.048);
    c.globalAlpha=.14+.14*((Math.sin(t*.45+k*.4)+1)/2);
    c.beginPath();c.ellipse(cx,cy,r,r*.88,t*.07+k*.11,0,Math.PI*2);c.stroke();
  }
  c.lineWidth=.8;c.strokeStyle='#f0d9a8';
  const tiles=8,sx=cx+m*.16,sy=cy+m*.22;
  for(let i=0;i<tiles;i++){
    const cycle=(t*.15+i/tiles)%1,ang=-Math.PI*.2+i*.7+t*.04,rr=m*(.42-(.34)*Math.min(1,cycle*1.12));
    let x=cx+Math.cos(ang)*rr,y=cy+Math.sin(ang)*rr*.88;
    if(cycle>.72){const u=(cycle-.72)/.28;x=x+(sx-x)*u;y=y+(sy-y-(i%5)*7)*u;}
    const tw=18,th=13,rad=2.5,px=x-tw/2,py=y-th/2;
    c.globalAlpha=.28+.35*(1-Math.abs(cycle-.6));
    c.beginPath();
    if(c.roundRect){c.roundRect(px,py,tw,th,rad);}
    else{c.rect(px,py,tw,th);}
    c.stroke();
  }
  c.globalAlpha=1;
}else if(el.dataset.art==='board'){
  const lanes=4,pad=w*.1,laneW=(w-pad*2)/lanes,top=h*.18,bot=h*.84,H=bot-top;
  c.lineWidth=.7;c.strokeStyle='#7ecfc0';
  for(let i=0;i<=lanes;i++){
    const x=pad+i*laneW;
    c.globalAlpha=.22;c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke();
  }
  c.globalAlpha=.12;c.beginPath();c.moveTo(pad,top);c.lineTo(pad+lanes*laneW,top);c.stroke();
  c.beginPath();c.moveTo(pad,bot);c.lineTo(pad+lanes*laneW,bot);c.stroke();
  const cards=7;
  for(let i=0;i<cards;i++){
    const cycle=(t*.13+i/cards)%1,stage=cycle*lanes,lane=Math.min(lanes-1,Math.floor(stage)),u=stage-lane;
    const x=pad+(lane+.5)*laneW,y=top+18+u*(H-36),tw=laneW*.58,th=13,rad=2.2,px=x-tw/2,py=y-th/2;
    c.strokeStyle=i%3===0?'#f2c56a':'#d8f4ef';
    c.globalAlpha=.28+.32*((Math.sin(t*1.1+i)+1)/2);
    c.beginPath();
    if(c.roundRect){c.roundRect(px,py,tw,th,rad);}else{c.rect(px,py,tw,th);}
    c.stroke();
  }
  c.fillStyle='#f2c56a';
  for(let i=0;i<lanes;i++){
    const hop=(t*.35+i*.25)%1;
    const x=pad+(i+.5)*laneW,y=top+8+hop*(H-16);
    c.globalAlpha=.35+.4*(1-Math.abs(hop-.5)*2);
    c.beginPath();c.arc(x,y,1.8,0,Math.PI*2);c.fill();
  }
  c.globalAlpha=1;
}else if(el.dataset.art==='garden'){
 c.strokeStyle='#a9edae';for(let k=0;k<38;k++){c.beginPath();for(let j=0;j<=150;j++){const a=j/150*Math.PI*2,r=Math.min(w,h)*(.27+k*.005)*(1+.16*Math.sin(5*a+t*.25+k*.035)),x=w*.57+Math.cos(a+t*.09+k*.03)*r,y=h*.52+Math.sin(a)*r*1.35;c.globalAlpha=.17+.16*Math.sin(k*.1)**2;j?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.globalAlpha=1;
}else if(el.dataset.art==='human'){
 c.strokeStyle='#592b21';c.globalAlpha=.3;for(let k=0;k<27;k++){c.beginPath();for(let j=0;j<=60;j++){let y=j/60*h,x=k/26*w+Math.sin(y/h*7+t*.3+k*.12)*w*.08;j?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.globalAlpha=1;
}else{
 c.strokeStyle='#c9ec9b';c.globalAlpha=.42;for(let k=0;k<50;k++){c.beginPath();for(let j=0;j<=65;j++){const x=j/65*w,y=h*.3+k*5+Math.sin(x/w*5+t*.32+k*.06)*h*.17+Math.cos(x/w*3+k*.08)*h*.14;j?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.globalAlpha=1;
}}
function frame(now){if(now-last>32){const delta=Math.min((now-last)/1000,.05);last=now;if(!paused&&!document.hidden){time+=delta;smoothX+=(pointer.x-smoothX)*.055;smoothY+=(pointer.y-smoothY)*.055;canvases.forEach(s=>{if(s.visible)draw(s,time);});}}requestAnimationFrame(frame);}requestAnimationFrame(frame);
