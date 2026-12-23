
function ad(v){return String(v==null?'':v).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);}
/* ===== data: كل إشارة مربوطة بملف صورة من المصدر الموثّق ===== */
const L=[
 {c:'ا',n:'ألف',f:'L00'},{c:'ب',n:'باء',f:'L01'},{c:'ت',n:'تاء',f:'L02'},{c:'ث',n:'ثاء',f:'L03'},
 {c:'ج',n:'جيم',f:'L04'},{c:'ح',n:'حاء',f:'L05'},{c:'خ',n:'خاء',f:'L06'},
 {c:'د',n:'دال',f:'L10'},{c:'ذ',n:'ذال',f:'L11'},{c:'ر',n:'راء',f:'L12'},{c:'ز',n:'زاي',f:'L13'},
 {c:'س',n:'سين',f:'L14'},{c:'ش',n:'شين',f:'L15'},{c:'ص',n:'صاد',f:'L16'},
 {c:'ض',n:'ضاد',f:'L20'},{c:'ط',n:'طاء',f:'L21'},{c:'ظ',n:'ظاء',f:'L22'},{c:'ع',n:'عين',f:'L23'},
 {c:'غ',n:'غين',f:'L24'},{c:'ف',n:'فاء',f:'L25'},{c:'ق',n:'قاف',f:'L26'},
 {c:'ك',n:'كاف',f:'L30'},{c:'ل',n:'لام',f:'L31'},{c:'م',n:'ميم',f:'L32'},{c:'ن',n:'نون',f:'L33'},
 {c:'ه',n:'هاء',f:'L34'},{c:'و',n:'واو',f:'L35'},{c:'ي',n:'ياء',f:'L36'}
];
const EXTRA=[{c:'ى',n:'ألف لينة',f:'L40'},{c:'ة',n:'تاء مربوطة',f:'L41'},{c:'ال',n:'لام ألف (ال)',f:'L42'},{c:'لا',n:'لام ألف (لا)',f:'L43'}];
const NUM=[
 {c:'1',n:'واحد',f:'N00'},{c:'2',n:'اتنين',f:'N01'},{c:'3',n:'تلاتة',f:'N02'},
 {c:'4',n:'أربعة',f:'N10'},{c:'5',n:'خمسة',f:'N11'},{c:'6',n:'ستة',f:'N12'},
 {c:'7',n:'سبعة',f:'N20'},{c:'8',n:'تمانية',f:'N21'},{c:'9',n:'تسعة',f:'N22'},
 {c:'10',n:'عشرة',f:'N30'},{c:'0',n:'صفر',f:'N31'}
];
const IMG=f=>(window.DATA&&window.DATA[f])||('img/'+f+'.png');
(function(){['L00','L05','L14'].forEach((k,i)=>{const el=document.getElementById('heroSign'+(i+1));if(el)el.src=IMG(k);});})();
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}},
          set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ===== nav ===== */
function show(id){
  $$('.page').forEach(p=>p.classList.toggle('on',p.id===id));
  $$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===id));
  if(location.hash!=='#'+id) history.replaceState(null,'','#'+id);
  window.scrollTo({top:0,behavior:'smooth'});
  if(id==='practice'){ updRev(); updBest(); renderStrength(); renderDaily(); newRound(); }
  if(id==='teacher'){ renderTeacherChips(); updTeacherHint(); }
  if(id==='report'){ renderReport(); }
  if(id==='home'){ renderDash(); }
  if(id==='path'){ renderPath(); updStreak(); }
  if(id==='words'){ buildWords(); }
  if(id==='library'){ renderLibrary(); }
  if(id==='review'){ revRender(); }
}
$$('#nav button').forEach(b=>b.onclick=()=>show(b.dataset.p));
$$('[data-go]').forEach(el=>el.onclick=e=>{e.preventDefault();show(el.dataset.go);});
window.addEventListener('hashchange',()=>{
  const h=location.hash.slice(1);
  if(h&&document.getElementById(h)) show(h);
});
(function(){const H=location.hash.slice(1);
  if(H&&document.getElementById(H)) setTimeout(()=>show(H),0);})();

/* ===== grids + modal + progress ===== */
let learned=LS.get('isharti_learned',[]);
function card(o){
  const b=document.createElement('button'); b.className='sc';
  b.innerHTML=`<img src="${IMG(o.f)}" alt="إشارة ${o.n||o.c}" loading="lazy"><div class="lbl">${o.c}</div><div class="nm">${o.n}</div>`;
  if(learned.includes(o.c)) b.style.borderColor='rgba(52,211,153,.55)';
  b.onclick=()=>openModal(o); return b;
}
const ALL=L.concat(EXTRA);
const lg=$('#letterGrid'); L.forEach(o=>lg.appendChild(card(o)));
const eg=$('#extraGrid'); EXTRA.forEach(o=>eg.appendChild(card(o)));
const ng=$('#numGrid'); NUM.forEach(o=>ng.appendChild(card(o)));
function updProg(){
  const n=learned.filter(c=>ALL.some(o=>o.c===c)).length;
  $('#progFill').style.width=(n/ALL.length*100)+'%';
  $('#progTxt').innerHTML='<b>'+ad(n)+'</b> من '+ad(ALL.length)+' اتعلمتهم';
}
let curModal=null;
function openModal(o){
  curModal=o;
  $('#modalImg').src=IMG(o.f); $('#modalImg').alt='إشارة '+(o.n||o.c);
  $('#modalBig').textContent=o.c; $('#modalName').textContent=o.n;
  $('#modalNote').textContent='الصورة من مصدر منشور بترخيص CC BY 4.0 — التفاصيل في قسم المصادر.';
  const b=$('#learnBtn'), on=learned.includes(o.c);
  b.classList.toggle('done',on);
  b.textContent=on?'✓ متعلمة (دوس للإلغاء)':'✓ علّمتها (أتقنتها)';
  $('#modal').classList.add('on');
}
$('#learnBtn').onclick=()=>{
  if(!curModal) return;
  const i=learned.indexOf(curModal.c);
  if(i<0) learned.push(curModal.c); else learned.splice(i,1);
  LS.set('isharti_learned',learned); updProg();
  $$('.sc').forEach(c=>{if(c.querySelector('.lbl').textContent===curModal.c){
    c.style.borderColor=learned.includes(curModal.c)?'rgba(52,211,153,.55)':'';}});
  openModal(curModal);
};
$('#modalX').onclick=()=>$('#modal').classList.remove('on');
$('#modal').onclick=e=>{if(e.target.id==='modal')$('#modal').classList.remove('on')};
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#modal').classList.remove('on')});
updProg();

/* ===== translator ===== */
const MAP={};
L.forEach(o=>{if(o.c.length===1)MAP[o.c]=o});
EXTRA.forEach(o=>{if(o.c.length===1)MAP[o.c]=o});
NUM.forEach(o=>MAP[o.c]=o);
const AR_DIGITS='٠١٢٣٤٥٦٧٨٩';

function norm(s){
  return s.replace(/[\u064B-\u0652\u0670\u0640]/g,'')
          .replace(/[أإآٱ]/g,'ا')
          .replace(/[٠-٩]/g,d=>String(AR_DIGITS.indexOf(d)))
          .replace(/\s+/g,' ').trim();
}
function buildSeq(txt){
  const out=[];
  for(const ch of txt){ if(ch===' ') continue; out.push({ch,o:MAP[ch]||null}); }
  return out;
}
let timer=null, playing=false, loopOn=false;
function buildStrip(){
  const txt=norm($('#ta').value);
  const st=$('#strip'); st.innerHTML='';
  let miss=0;
  for(const ch of txt){
    if(ch===' '){ const g=document.createElement('div'); g.style.cssText='flex:0 0 14px'; st.appendChild(g); continue; }
    if(!MAP[ch] && !/[\u0621-\u064A0-9]/.test(ch)){ continue; }
    const o=MAP[ch];
    const d=document.createElement('div'); d.className='play';
    if(o){
      d.innerHTML=`<img src="${IMG(o.f)}" alt="إشارة ${o.c}"><span>${o.c}</span><div class="sl">${o.n}</div>`;
      d.title='دوس تشوف إشارة «'+o.c+'» بحجم كبير';
      d.setAttribute('role','button'); d.tabIndex=0;
      d.onclick=()=>{ stopPlay(); openModal(o); };
      d.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); stopPlay(); openModal(o); } };
    }
    else{ miss++; d.innerHTML=`<div class="box">مش متوفر بعد</div><span>${ch}</span><div class="sl">مش في الأبجدية</div>`; d.title='مفيش إشارة موثّقة للحرف ده'; }
    st.appendChild(d);
  }
  const sum=$('#stripSum');
  if(sum){
    if(!st.children.length) sum.textContent='';
    else if(miss) sum.innerHTML='<b style="color:var(--gold)">'+ad(miss)+'</b> '+(miss===1?'حرف مش متوفر بعد':'حروف مش متوفرة بعد')+' — مكتوب مكانه «مش متوفر بعد» بدل ما نخترع إشارة.';
    else sum.textContent='كل حروف الكلمة موجودة ومصدرها مكتوب في قسم المصادر.';
  }
  const info=$('#wmInfo');
  if(info&&info.dataset.hint==='1'&&st.children.length){ info.textContent=''; delete info.dataset.hint; }
  return miss;
}
$('#ta').addEventListener('input',()=>{stopPlay();buildStrip();});
function stopPlay(){ playing=false; clearTimeout(timer); $$('.play.act').forEach(e=>e.classList.remove('act')); }
$('#stopBtn').onclick=stopPlay;
$('#speed').oninput=e=>{$('#speedVal').textContent=(e.target.value/1000).toFixed(1)+'ث';};
function runStrip(){
  stopPlay(); buildStrip();
  const items=$$('.play');
  if(!items.length){
    const info=$('#wmInfo');
    if(info){ info.dataset.hint='1'; info.innerHTML='<b style="color:var(--bad)">اكتب كلمة أو جملة الأول — الإشارات بتظهر حرف حرف وانت بتكتب.</b>'; }
    return;
  }
  playing=true; let i=0;
  const step=()=>{
    if(!playing) return;
    $$('.play.act').forEach(e=>e.classList.remove('act'));
    const el=items[i]; el.classList.add('act');
    el.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
    i++;
    if(i<items.length) timer=setTimeout(step,+$('#speed').value);
    else if(loopOn){ i=0; timer=setTimeout(step,400); }
    else playing=false;
  };
  step();
}
$('#playBtn').onclick=runStrip;
$$('.chip').forEach(()=>{});
['محمد','مدرسة','قهوة','سلام','اسمي محمود'].forEach(w=>{
  const b=document.createElement('button'); b.className='chip'; b.textContent=w;
  b.onclick=()=>{$('#ta').value=w;buildStrip();runStrip();};
  $('#chips').appendChild(b);
});
buildStrip();

/* ===== speech to text (Web Speech API) ===== */
(function(){
  const btn=$('#micBtn'), stp=$('#micStop'), st=$('#micSt'), ta=$('#ta');
  if(!btn||!st) return;
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const setSt=(t,cls)=>{ st.textContent=t; st.className='rec-st'+(cls?' '+cls:''); };
  if(!SR){
    btn.disabled=true; btn.textContent='🎙 التسجيل مش مدعوم هنا';
    btn.style.opacity='.55';
    setSt('المتصفح ده مش بيدعم التسجيل بالصوت. اكتب الكلام بدل ما تسجله — التسجيل شغال في كروم على أندرويد وكروم على الكمبيوتر.','bad');
    return;
  }
  let rec=null, base='';
  btn.onclick=()=>{
    if(rec) return;
    try{
      rec=new SR(); rec.lang='ar-EG'; rec.interimResults=true; rec.continuous=false; rec.maxAlternatives=1;
    }catch(e){ setSt('مش عارف أشغّل التسجيل: '+e.message+' — اكتب الكلام بدل ما تسجله.','bad'); rec=null; return; }
    base=(ta.value||'').trim();
    let finalTxt=''; let heard=false; let started=false;
    rec.onstart=()=>{ started=true; btn.style.display='none'; stp.style.display=''; setSt('بيسمع… اتكلم دلوقتي','on'); };
    rec.onresult=(ev)=>{
      heard=true; let interim='';
      for(let i=ev.resultIndex;i<ev.results.length;i++){
        const r=ev.results[i];
        if(r.isFinal) finalTxt+=r[0].transcript; else interim+=r[0].transcript;
      }
      ta.value=(base?base+' ':'')+finalTxt+interim;
      buildStrip();
    };
    rec.onerror=(ev)=>{
      const m={
        'not-allowed':'الإذن مرفوض — اسمح للموقع بالميكروفون من إعدادات المتصفح، أو اكتب الكلام بدل ما تسجله.',
        'service-not-allowed':'الإذن مرفوض — اسمح للموقع بالميكروفون من إعدادات المتصفح، أو اكتب الكلام بدل ما تسجله.',
        'no-speech':'مسمعتش كلام — جرّب تاني، أو اكتب الكلام بدل ما تسجله.',
        'audio-capture':'مفيش ميكروفون متاح على الجهاز ده — اكتب الكلام بدل ما تسجله.',
        'network':'التحويل محتاج إنترنت (خدمة المتصفح) — جرّب تاني أو اكتب الكلام.',
        'aborted':'التسجيل وقف.'
      }[ev.error] || ('حصلت مشكلة في التسجيل ('+ev.error+') — اكتب الكلام بدل ما تسجله.');
      setSt(m,'bad');
    };
    rec.onend=()=>{
      btn.style.display=''; stp.style.display='none';
      if(!st.classList.contains('bad')){
        const got=heard?(ta.value||'').trim():'';
        setSt(got?'تم — النص اللي فوق اتكتب من صوتك.':'مفيش كلام اتسجل — جرّب تاني أو اكتب الكلام.','ok');
      }
      rec=null; buildStrip();
    };
    try{ rec.start(); }catch(e){ setSt('مش عارف أبدأ التسجيل: '+e.message+' — اكتب الكلام بدل ما تسجله.','bad'); rec=null; return; }
    setTimeout(()=>{
      if(!rec||started) return;
      try{ rec.abort(); }catch(e){}
      rec=null; btn.style.display=''; stp.style.display='none';
      setSt('الميكروفون مش بيرد — اسمح للموقع بالميكروفون من إعدادات المتصفح، أو اكتب الكلام بدل ما تسجله.','bad');
    },5000);
  };
  stp.onclick=()=>{ if(rec){ try{ rec.stop(); }catch(e){} } };
})();

/* ===== video export (canvas + MediaRecorder) ===== */
const MIMES=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
function pickMime(){
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream) return null;
  for(const m of MIMES){ try{ if(MediaRecorder.isTypeSupported(m)) return m; }catch(e){} }
  return null;
}
function canRecordVideo(){ return !!pickMime(); }
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;});
const IMGCACHE=new Map();
function loadCachedImg(key){
  if(IMGCACHE.has(key)) return IMGCACHE.get(key);
  const p=loadImg(IMG(key)).then(im=>{ if(im&&im.decode){ im.decode().catch(()=>{}); } return im; });
  IMGCACHE.set(key,p); return p;
}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function setVidSt(h){$('#vidSt').innerHTML=h;}
function drawFrame(ctx,W,H,seq,imgs,t,intro,step,word,total){
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#191233'); g.addColorStop(1,'#0a0912');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.direction='rtl'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='#ffc857'; ctx.font='700 26px Cairo, sans-serif';
  ctx.fillText('إشارتي · الأبجدية الإشارية',W/2,42);
  const idx=Math.floor((t-intro)/step);
  const inIntro=t<intro;
  const i=Math.max(0,Math.min(seq.length-1,idx));
  const s=seq[i], im=imgs[i];
  const cardW=430,cardH=400,cx=(W-cardW)/2,cy=86;
  ctx.save(); rr(ctx,cx,cy,cardW,cardH,26); ctx.clip();
  if(inIntro){
    const gg=ctx.createLinearGradient(cx,cy,cx+cardW,cy+cardH); gg.addColorStop(0,'#241a4a'); gg.addColorStop(1,'#150f28');
    ctx.fillStyle=gg; ctx.fillRect(cx,cy,cardW,cardH);
    ctx.fillStyle='#f4f0ff'; ctx.font='800 56px Cairo, sans-serif';
    ctx.fillText(word.length>10?word.slice(0,10):word,W/2,cy+cardH/2-10);
    ctx.fillStyle='#a79fc6'; ctx.font='600 24px Cairo, sans-serif';
    ctx.fillText('حرف حرف بالإشارة',W/2,cy+cardH/2+60);
    ctx.fillStyle='#6f678c'; ctx.font='600 18px Cairo, sans-serif';
    ctx.fillText('من تطوير M ashraf & A emad',W/2,cy+cardH/2+112);
  } else if(im){
    ctx.fillStyle='#fff'; ctx.fillRect(cx,cy,cardW,cardH);
    const sc=Math.max(cardW/im.width,cardH/im.height), dw=im.width*sc, dh=im.height*sc;
    ctx.drawImage(im,cx+(cardW-dw)/2,cy+(cardH-dh)/2,dw,dh);
  } else {
    ctx.fillStyle='#171130'; ctx.fillRect(cx,cy,cardW,cardH);
    ctx.fillStyle='#fb7185'; ctx.font='800 40px Cairo, sans-serif';
    ctx.fillText('مش متوفر بعد',W/2,cy+cardH/2-24);
    ctx.fillStyle='#a79fc6'; ctx.font='600 26px Cairo, sans-serif';
    ctx.fillText('الحرف '+s.ch,W/2,cy+cardH/2+44);
  }
  ctx.restore();
  if(!inIntro){
    ctx.fillStyle='#f4f0ff'; ctx.font='800 72px Cairo, sans-serif';
    ctx.fillText(s.ch,W/2,566);
    if(s.o){ ctx.fillStyle='#a79fc6'; ctx.font='600 22px Cairo, sans-serif'; ctx.fillText(s.o.n,W/2,612); }
  }
  const bw=W-140, bx=70, by=702;
  ctx.fillStyle='#2a2340'; rr(ctx,bx,by,bw,8,4); ctx.fill();
  ctx.fillStyle='#ffc857'; rr(ctx,bx,by,bw*Math.min(1,t/total),8,4); ctx.fill();
  ctx.fillStyle='#9a92b8'; ctx.font='600 20px Cairo, sans-serif';
  ctx.fillText(word+' · تهجئة بالأصابع · الأبجدية الإشارية',W/2,662);
}
const TR={'ا':'a','أ':'a','إ':'a','آ':'a','ب':'b','ت':'t','ث':'th','ج':'g','ح':'h','خ':'kh','د':'d','ذ':'dz','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'a','غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'w','ي':'y','ى':'a','ة':'a'};
function slug(txt){
  let o='';
  for(const ch of txt){ if(TR[ch]) o+=TR[ch]; else if(/[0-9]/.test(ch)) o+=ch; else if(ch===' ') o+='-'; }
  o=o.replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,24);
  return o||'signs';
}
let lastBlob=null, recording=false;
function finishVideo(blob,type,ext,txt,seq){
  lastBlob=blob;
  const url=URL.createObjectURL(blob);
  const v=$('#vid'); v.src=url;
  v.addEventListener('loadedmetadata',function fix(){
    v.removeEventListener('loadedmetadata',fix);
    if(v.duration===Infinity||isNaN(v.duration)){
      v.currentTime=1e101;
      v.addEventListener('timeupdate',function(){ v.currentTime=0; try{const pp=v.play(); if(pp&&pp.catch) pp.catch(()=>{});}catch(e){} },{once:true});
    }
  });
  try{const pv=v.play(); if(pv&&pv.catch) pv.catch(()=>{});}catch(e){}
  const a=$('#dlBtn');
  a.href=url; a.download='isharti-'+slug(txt)+'.'+ext;
  a.style.display=''; $('#againBtn').style.display='';
  const fmt=ext.toUpperCase();
  setVidSt('الفيديو جاهز · <b>'+fmt+'</b> · <b>'+(blob.size/1024).toFixed(0)+' كيلوبايت</b> · '+seq.length+' إشارة · شغّله هنا أو حمّله.'+(ext==='webm'?' (متصفحك مش بيدعم MP4 — الملف WebM ويفتح عادي بس واتساب بيحب MP4.)':''));
  try{ $('#vidPanel').scrollIntoView({behavior:'smooth',block:'center'}) }catch(e){}
  recording=false; $('#recBtn').disabled=false;
}
async function encodeMP4(seq,imgs,word,step,intro,outro,total){
  const mod=await import('https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.1/+esm');
  const W=640,H=640,fps=30,BR=700000;
  const sup=await VideoEncoder.isConfigSupported({codec:'avc1.42001f',width:W,height:H,bitrate:BR,framerate:fps});
  if(!sup||!sup.supported) throw new Error('avc unsupported');
  const muxer=new mod.Muxer({target:new mod.ArrayBufferTarget(),video:{codec:'avc',width:W,height:H},fastStart:'in-memory'});
  let encErr=null;
  const enc=new VideoEncoder({output:(c,m)=>muxer.addVideoChunk(c,m),error:e=>{encErr=e}});
  enc.configure({codec:'avc1.42001f',width:W,height:H,bitrate:BR,framerate:fps});
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  const ctx=cv.getContext('2d');
  const N=Math.max(1,Math.ceil(total/1000*fps));
  for(let f=0;f<N;f++){
    if(encErr) throw encErr;
    const t=f*1000/fps;
    drawFrame(ctx,W,H,seq,imgs,t,intro,step,word,total);
    const frame=new VideoFrame(cv,{timestamp:Math.round(t*1000),duration:Math.round(1e6/fps)});
    enc.encode(frame,{keyFrame:f%(fps*2)===0});
    frame.close();
    if(enc.encodeQueueSize>8) await new Promise(r=>setTimeout(r,4));
    if(f%12===0) setVidSt('<span class="rec-dot"></span>بنسجّل MP4… '+Math.round(f/N*100)+'%');
  }
  await enc.flush();
  if(encErr) throw encErr;
  muxer.finalize();
  return new Blob([muxer.target.buffer],{type:'video/mp4'});
}
async function recordFallback(seq,imgs,word,step,intro,outro,total){
  const mime=pickMime();
  if(!mime) throw new Error('no recorder');
  const W=640,H=640;
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  const ctx=cv.getContext('2d');
  const stream=cv.captureStream(30);
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:700000});
  const chunks=[]; rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  const stopped=new Promise(r=>rec.onstop=r);
  rec.start(120);
  const t0=performance.now(), F=1000/30;
  let lastFrame=-1;
  await new Promise(res=>{
    function frame(now){
      const t=now-t0;
      if(t>=total){ res(); return; }
      const fi=Math.floor(t/F);
      if(fi!==lastFrame){
        lastFrame=fi;
        drawFrame(ctx,W,H,seq,imgs,t,intro,step,word,total);
        if(fi%10===0) setVidSt('<span class="rec-dot"></span>بنسجّل… '+Math.min(99,Math.round(t/total*100))+'%');
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
  await new Promise(r=>setTimeout(r,120));
  rec.stop(); await stopped;
  const type=(mime.split(';')[0]||'video/webm');
  return {blob:new Blob(chunks,{type}), ext:type.indexOf('mp4')>=0?'mp4':'webm'};
}
async function exportVideo(){
  if(recording) return;
  const txt=norm($('#ta').value);
  const seq=buildSeq(txt);
  const panel=$('#vidPanel'); panel.style.display='block';
  if(!seq.length){ setVidSt('اكتب كلمة الأول 🙂'); return; }
  recording=true; $('#recBtn').disabled=true;
  $('#dlBtn').style.display='none'; $('#againBtn').style.display='none';
  $('#vid').style.display='';
  const _ps=$('#playSeqBtn'), _ds=$('#dlSheetBtn'); if(_ps)_ps.style.display='none'; if(_ds)_ds.style.display='none';
  setVidSt('<span class="rec-dot"></span>بنجهّز الفيديو…');
  try{ await document.fonts.ready }catch(e){}
  const imgs=await Promise.all(seq.map(s=>s.o?loadCachedImg(s.o.f):Promise.resolve(null)));
  const step=Math.max(300,+$('#speed').value), intro=500, outro=400;
  const total=intro+seq.length*step+outro;
  let blob=null, ext='mp4';
  if(window.VideoEncoder){
    try{ blob=await encodeMP4(seq,imgs,txt,step,intro,outro,total); }catch(e){ blob=null; }
  }
  if(!blob){
    try{ const r=await recordFallback(seq,imgs,txt,step,intro,outro,total); blob=r.blob; ext=r.ext; }
    catch(e){ window.__vidErr=(e&&(e.name+': '+e.message))||String(e); videoUnavailable(seq,imgs,txt); recording=false; $('#recBtn').disabled=false; return; }
  }
  finishVideo(blob,ext==='mp4'?'video/mp4':'video/webm',ext,txt,seq);
}
function videoUnavailable(seq,imgs,txt){
  const v=$('#vid'); if(v){ try{v.pause()}catch(e){} v.removeAttribute('src'); v.style.display='none'; }
  $('#dlBtn').style.display='none'; $('#againBtn').style.display='none';
  const ps=$('#playSeqBtn'), ds=$('#dlSheetBtn');
  if(ps) ps.style.display=''; if(ds) ds.style.display='';
  setVidSt('الجهاز أو المتصفح ده مش بيدعم تسجيل الفيديو من الصفحة (ده حصل على أندرويد غالبًا). مش مشكلة — فيه بديلين شغالين هنا: <b>شغّل الإشارات بالترتيب</b> على الشاشة، أو <b>نزّل صورة فيها كل الإشارات</b> بالترتيب.');
  if(ps && !ps.onclick) ps.onclick=()=>{ stopPlay(); runStrip(); try{ $('#strip').scrollIntoView({behavior:'smooth',block:'center'}) }catch(e){} };
  if(ds && !ds.onclick) ds.onclick=()=>downloadSheet(seq,imgs,txt);
}
function downloadSheet(seq,imgs,txt){
  const n=Math.max(1,seq.length), cols=Math.min(6,n), rows=Math.ceil(n/cols), cell=240, pad=14, head=84;
  const W=cols*(cell+pad)+pad, H=head+rows*(cell+pad+34)+pad;
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#f6f5fb'; ctx.fillRect(0,0,W,H);
  ctx.direction='rtl'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='#5b21b6'; ctx.font='800 30px Cairo, sans-serif';
  ctx.fillText('إشارتي · '+txt,W/2,42);
  ctx.fillStyle='#4a4373'; ctx.font='600 17px Cairo, sans-serif';
  ctx.fillText('تهجئة بالأصابع — الأبجدية الإشارية · من تطوير M ashraf & A emad',W/2,70);
  seq.forEach((s,i)=>{
    const cx=pad+(i%cols)*(cell+pad), cy=head+Math.floor(i/cols)*(cell+pad+34);
    ctx.fillStyle='#fff'; rr(ctx,cx,cy,cell,cell,18); ctx.fill();
    const im=imgs[i];
    if(im){ const sc=Math.min(cell/im.width,cell/im.height), dw=im.width*sc, dh=im.height*sc; ctx.drawImage(im,cx+(cell-dw)/2,cy+(cell-dh)/2,dw,dh); }
    else { ctx.fillStyle='#fb7185'; ctx.font='800 20px Cairo, sans-serif'; ctx.fillText('مش متوفر بعد',cx+cell/2,cy+cell/2); }
    ctx.fillStyle='#171129'; ctx.font='800 26px Cairo, sans-serif';
    ctx.fillText(s.ch,cx+cell/2,cy+cell+18);
  });
  const a=document.createElement('a');
  a.href=cv.toDataURL('image/png'); a.download='isharti-'+slug(txt)+'.png';
  document.body.appendChild(a); a.click(); a.remove();
  setVidSt('الصورة اتنزّلت — فيها <b>'+seq.length+'</b> إشارة بالترتيب لنفس الكلمة. تقدر تطبعها أو توريها على الشاشة.');
}
$('#recBtn').onclick=exportVideo;
document.addEventListener('click',function once(){
  document.removeEventListener('click',once,true);
  try{ if(!window.VideoEncoder && !canRecordVideo()){ const rb=$('#recBtn'); if(rb) rb.textContent='🖼 صور الإشارات'; } }catch(e){}
},true);
$('#againBtn').onclick=exportVideo;

/* ===== practice engine ===== */
const WORDS=[
 {w:'سلام',m:'تحية'},{w:'شكرا',m:'شكر'},{w:'مدرسة',m:'مكان'},{w:'قهوة',m:'مشروب'},
 {w:'كتاب',m:'شيء'},{w:'باب',m:'مكان'},{w:'مياه',m:'مشروب'},{w:'بيت',m:'مكان'},
 {w:'اسمي',m:'تعريف'},{w:'محمود',m:'اسم'},{w:'مصر',m:'بلد'},{w:'امي',m:'شخص'},
 {w:'ابي',m:'شخص'},{w:'صديق',m:'شخص'},{w:'عمل',m:'فعل'},{w:'اكل',m:'فعل'},
 {w:'هنا',m:'مكان'},{w:'دكتور',m:'شخص'},{w:'طالب',m:'شخص'},{w:'لغة',m:'موضوع'},
 {w:'اشارة',m:'موضوع'},{w:'صباح',m:'وقت'},{w:'ليل',m:'وقت'},{w:'بحبك',m:'جملة'}
];
const ITEM_BY_C={};
L.concat(EXTRA).forEach(o=>ITEM_BY_C[o.c]=o);
NUM.forEach(o=>ITEM_BY_C[o.c]=o);
const BEST=LS.get('isharti_best_v2',{letters:0,numbers:0,mixed:0,words:0,recall:0});
const MODE_AR={letters:'حروف',numbers:'أرقام',mixed:'مختلط',words:'كلمات',recall:'استرجاع',review:'مراجعة',timed:'مؤقّت',daily:'تحدّي اليوم',similar:'حروف متشابهة'};
let qMode='letters',qIdx=0,qRight=0,qWrong=0,qCur=null,qLock=false,qQueue=[],qDone=false;
const REV=LS.get('isharti_review_v2',{});
const revSave=()=>LS.set('isharti_review_v2',REV);
function updRev(){
  const n=Object.keys(REV).length;
  const el=$('#revBar'); if(!el) return;
  el.innerHTML=n?('قائمة المراجعة: <b>'+n+'</b> عنصر مستني تتقنه — دوس «مراجعة أخطائي»'):'قائمة المراجعة فاضية 👌 أي غلطة بتتسجل فيها لوحدها.';
}
function revAdd(k){ if(!k) return; REV[k]=REV[k]||{w:0,r:0}; REV[k].w++; REV[k].r=0; revSave(); updRev(); }
function revOk(k){ if(!REV[k]) return; REV[k].r++; if(REV[k].r>=2) delete REV[k]; revSave(); updRev(); }
const poolFor=m=>m==='numbers'?NUM:(m==='mixed'?L.concat(NUM):(m==='words'?WORDS:L));
function updBest(){ const el=$('#qBest'); if(el) el.innerHTML='أفضل نتيجة — '+MODE_AR[qMode]+': <b>'+ad(BEST[qMode]||0)+' من ١٠</b>'; }
function newRound(){
  qIdx=0;qRight=0;qWrong=0;qLock=false;qDone=false;
  if(qMode==='timed'){ startTimer(); } else { stopTimer(); }
  if(qMode==='daily'){ qDailyQueue=dailySet(); }
  $('#qRight').textContent='٠'; $('#qWrong').textContent='٠';
  if(qMode==='review'){
    qQueue=Object.keys(REV).map(k=>ITEM_BY_C[k]).filter(Boolean).sort(()=>Math.random()-.5).slice(0,10);
    if(!qQueue.length){
      $('#qImg').style.display='none'; $('#qWord').innerHTML=''; $('#qOpts').innerHTML='';
      $('#qAnsRow').style.display='none'; $('#qKeys').style.display='none';
      $('#qMsg').innerHTML='قائمة المراجعة فاضية — مفيش حروف غلطت فيها. 👌';
      return;
    }
  }
  nextQ();
}
function endRound(){
  qDone=true;
  stopTimer();
  if(qMode==='daily'){ recordDaily(qRight); }
  if((BEST[qMode]||0)<qRight){ BEST[qMode]=qRight; LS.set('isharti_best_v2',BEST); }
  updBest(); bumpStreak(); renderDash();
  $('#qImg').style.display='none'; $('#qWord').innerHTML=''; $('#qKeys').style.display='none'; $('#qAnsRow').style.display='none';
  const tail = qMode==='timed' ? 'خلص الوقت — <b style="color:var(--gold)">'+qRight+'</b> إجابة صح في ٦٠ ثانية.'+(qRight>=10?' برافو 👏':'')
    : (qMode==='daily' ? 'خلصت تحدّي النهاردة — <b style="color:var(--gold)">'+qRight+' من ١٠</b> صح. تعالى بكرة لتحدّي جديد.'
    : 'خلصت الجولة — <b style="color:var(--gold)">'+qRight+' من ١٠</b> صح. '+(qRight>=8?'برافو 👏':(qMode==='review'?'اللي فاضل في القائمة محتاج تكرار كمان.':'جرّب تاني، التكرار هو السر.')));
  $('#qMsg').innerHTML=tail;
  const box=$('#qOpts'); box.innerHTML=''; box.style.gridTemplateColumns='1fr';
  const b=document.createElement('button'); b.className='btn p sm'; b.textContent='↻ جولة جديدة'; b.onclick=newRound;
  box.appendChild(b);
}
function nextQ(){
  if(qDone) return;
  if(qMode!=='timed'&&qMode!=='daily'&&qIdx>=10){ endRound(); return; }
  if(qMode==='daily'&&!qDailyQueue.length){ endRound(); return; }
  if(qMode==='review'&&!qQueue.length){ endRound(); return; }
  qLock=false; qIdx++; $('#qN').textContent=ad(qIdx);
  $('#qImg').style.display=''; $('#qWord').innerHTML=''; $('#qOpts').innerHTML=''; $('#qOpts').style.gridTemplateColumns='';
  $('#qAnsRow').style.display='none'; $('#qKeys').style.display='none';
  qCur = qMode==='review' ? qQueue.shift() : (qMode==='daily' ? qDailyQueue.shift() : poolFor(qMode)[Math.floor(Math.random()*poolFor(qMode).length)]);
  if(qMode==='similar'){
    const g=SIM[Math.floor(Math.random()*SIM.length)];
    qCur=ITEM_BY_C[g[Math.floor(Math.random()*g.length)]];
    $('#qImg').src=IMG(qCur.f); $('#qImg').alt='إشارة';
    $('#qMsg').textContent='الحروف دي بتتشابه — اختار الحرف الصح';
    const oo=[...new Set([qCur.c].concat(g.filter(c=>c!==qCur.c)))].sort(()=>Math.random()-.5);
    renderOpts(oo, qCur.c, false);
    return;
  }
  if(qMode==='words'){
    $('#qImg').style.display='none';
    const seq=[...norm(qCur.w)];
    $('#qWord').innerHTML=seq.map(c=>{const o=MAP[c];return '<figure><img src="'+(o?IMG(o.f):'')+'" alt=""><figcaption class="sl">'+c+'</figcaption></figure>';}).join('');
    $('#qMsg').textContent='الكلمة دي متهجّية حرف حرف — اختار الكلمة الصح';
    const opts=new Set([qCur.w]); let g=0;
    while(opts.size<4&&g++<200) opts.add(WORDS[Math.floor(Math.random()*WORDS.length)].w);
    renderOpts([...opts].sort(()=>Math.random()-.5), qCur.w, true);
    return;
  }
  if(qMode==='recall'||qMode==='review'){
    $('#qImg').src=IMG(qCur.f); $('#qImg').alt='إشارة';
    $('#qMsg').innerHTML='اكتب '+(NUM.indexOf(qCur)>=0?'الرقم':'الحرف')+' اللي شايف إشارته — من غير اختيارات';
    $('#qAnsRow').style.display='flex'; $('#qKeys').style.display='grid';
    buildKeys(); $('#qAns').value='';
    setTimeout(()=>{try{$('#qAns').focus()}catch(e){}},60);
    return;
  }
  $('#qImg').src=IMG(qCur.f); $('#qImg').alt='إشارة';
  $('#qMsg').textContent='اختار '+(qMode==='numbers'?'الرقم':'الحرف')+' اللي شايف إشارته';
  const pool=(qMode==='daily'||qMode==='timed')?L.concat(NUM):poolFor(qMode); const opts=new Set([qCur.c]); let g=0;
  while(opts.size<4&&g++<200) opts.add(pool[Math.floor(Math.random()*pool.length)].c);
  renderOpts([...opts].sort(()=>Math.random()-.5), qCur.c, false);
}
function renderOpts(arr,correct,isWord){
  const box=$('#qOpts'); box.innerHTML=''; box.style.gridTemplateColumns='repeat(2,1fr)';
  arr.forEach(c=>{
    const b=document.createElement('button'); b.className='opt'; b.textContent=c;
    if(isWord) b.style.fontSize='18px';
    b.onclick=()=>{
      if(qLock) return; qLock=true;
      $$('#qOpts .opt').forEach(x=>{x.disabled=true; if(x.textContent===correct)x.classList.add('ok');});
      if(c===correct){ answerRight(); }
      else { b.classList.add('bad'); answerWrong(correct); }
      setTimeout(nextQ,950);
    };
    box.appendChild(b);
  });
}
function answerRight(){
  qRight++; $('#qRight').textContent=ad(qRight);
  if(qMode!=='words'){ revOk(qCur.c); markLearned(qCur.c); statHit(qCur.c,true); }
  $('#qMsg').innerHTML='<span style="color:var(--ok)">صح ✓</span>';
}
function answerWrong(correct){
  qWrong++; $('#qWrong').textContent=ad(qWrong);
  if(qMode!=='words'){ revAdd(qCur.c); statHit(qCur.c,false); }
  $('#qMsg').innerHTML='<span style="color:var(--bad)">غلط ✗</span> — الصح: <b>'+correct+'</b>';
}
function buildKeys(){
  const k=$('#qKeys'); k.innerHTML='';
  const items=L.map(o=>o.c).concat(['ى','ة']).concat(NUM.map(o=>o.c));
  items.forEach(c=>{
    const b=document.createElement('button'); b.textContent=c;
    b.onclick=()=>{ $('#qAns').value=c; checkAns(); };
    k.appendChild(b);
  });
}
function checkAns(){
  if(qLock||!qCur) return;
  const v=norm($('#qAns').value);
  if(!v){
    const m=$('#qMsg');
    if(m) m.innerHTML='<b style="color:var(--bad)">اكتب الحرف الأول — أو دوس عليه من الكيبورد اللي تحت.</b>';
    return;
  }
  qLock=true;
  if(v===qCur.c) answerRight(); else answerWrong(qCur.c);
  setTimeout(nextQ,1150);
}
$$('#qModes button').forEach(b=>b.onclick=()=>{
  qMode=b.dataset.mode;
  $$('#qModes button').forEach(x=>x.classList.toggle('on',x===b));
  updBest(); updRev(); newRound();
});
$('#qRestart').onclick=newRound;
$('#qAnsGo').onclick=checkAns;
$('#qAns').addEventListener('keydown',e=>{if(e.key==='Enter')checkAns();});

/* ===== learned / streak ===== */
function markLearned(c){
  if(!learned.includes(c)){ learned.push(c); LS.set('isharti_learned',learned); updProg(); }
}
function localDay(off){
  const d=new Date(Date.now()+(off||0)*864e5);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function updStreak(){
  const s=LS.get('isharti_streak_v1',{n:0,last:''});
  ['#streakBox','#streakHome'].forEach(id=>{const el=$(id); if(el) el.textContent=''+s.n+' يوم ورا بعض';});
  return s;
}
function bumpStreak(){
  const s=LS.get('isharti_streak_v1',{n:0,last:''}), t=localDay(0);
  if(s.last!==t){ s.n=(s.last===localDay(-1))?s.n+1:1; s.last=t; LS.set('isharti_streak_v1',s); }
  updStreak(); return s;
}

/* ===== guided path ===== */
const LEVELS=[
 {id:1,t:'المستوى ١ — أول ٦ حروف',s:'ا · ب · ت · ث · ج · ح',items:['ا','ب','ت','ث','ج','ح']},
 {id:2,t:'المستوى ٢ — حروف وسط الأبجدية',s:'خ · د · ذ · ر · ز · س',items:['خ','د','ذ','ر','ز','س']},
 {id:3,t:'المستوى ٣ — الحروف الثقيلة',s:'ش · ص · ض · ط · ظ · ع',items:['ش','ص','ض','ط','ظ','ع']},
 {id:4,t:'المستوى ٤ — آخر الحروف',s:'غ · ف · ق · ك · ل · م',items:['غ','ف','ق','ك','ل','م']},
 {id:5,t:'المستوى ٥ — ن · ه · و · ي',s:'ن · ه · و · ي · ى · ة',items:['ن','ه','و','ي','ى','ة']},
 {id:6,t:'المستوى ٦ — أرقام ٠ لـ ٥',s:'٠ · ١ · ٢ · ٣ · ٤ · ٥',items:['0','1','2','3','4','5']},
 {id:7,t:'المستوى ٧ — أرقام ٦ لـ ١٠',s:'٦ · ٧ · ٨ · ٩ · ١٠',items:['6','7','8','9','10']}
];
let PATH=LS.get('isharti_path_v2',{done:{}});
const pathSave=()=>LS.set('isharti_path_v2',PATH);
const lvlUnlocked=id=>id===1||!!PATH.done[id-1];
let curLvl=null;
function renderPath(){
  const list=$('#pathList'); if(!list) return;
  list.innerHTML=''; let done=0;
  LEVELS.forEach(l=>{
    const d=!!PATH.done[l.id]; if(d) done++;
    const un=lvlUnlocked(l.id);
    const b=document.createElement('button');
    b.className='lvl'+(d?' done':'')+(un?'':' lock');
    b.innerHTML='<div class="num">'+(d?'✓':l.id)+'</div><div class="t"><b>'+l.t+'</b><span>'+l.s+'</span></div><div class="badge">'+(d?'خلصت ✓':(un?'ابدأ ←':'مقفول 🔒'))+'</div>';
    b.onclick=()=>{ if(un){ openLevel(l.id); return; } const m=$('#pathMsg'); if(m){ m.innerHTML='<b style="color:var(--bad)">المستوى ده مقفول — خلّص المستوى '+ad(l.id-1)+' الأول.</b>'; clearTimeout(window.__pmT); window.__pmT=setTimeout(()=>{m.textContent='';},3500); } };
    list.appendChild(b);
  });
  $('#pathProg').textContent=ad(done)+' من '+ad(LEVELS.length)+' مستويات';
}
function setStep(n){
  $$('#lvlSteps button').forEach(b=>{ b.classList.toggle('on',+b.dataset.s===n); });
  if(n===1) lvlLesson();
  else if(n===2) lvlQuiz('mcq');
  else lvlQuiz('recall');
}
$$('#lvlSteps button').forEach(b=>b.onclick=()=>{ if(!b.disabled) setStep(+b.dataset.s); });
function openLevel(id){
  curLvl=LEVELS.find(l=>l.id===id);
  $('#lvlPanel').classList.add('on');
  $('#lvlTitle').textContent=curLvl.t;
  $$('#lvlSteps button').forEach((b,i)=>{ b.disabled=i>0; });
  setStep(1);
  try{ $('#lvlPanel').scrollIntoView({behavior:'smooth',block:'start'}) }catch(e){}
}
$('#lvlClose').onclick=()=>$('#lvlPanel').classList.remove('on');
function lvlLesson(){
  const items=curLvl.items.map(c=>ITEM_BY_C[c]).filter(Boolean);
  const body=$('#lvlBody');
  const tip=LEVEL_TIPS[curLvl.id]?'<div class="tip">💡 '+LEVEL_TIPS[curLvl.id]+'</div>':'';
  body.innerHTML=tip+'<p style="font-size:13.5px;color:var(--dim);margin-bottom:12px">دوس على أي إشارة تشوفها بحجم كبير. خد وقتك — بعد كده التمرين.</p><div class="lesson" id="lvlGrid"></div><div style="margin-top:16px"><button class="btn p sm" id="lvlToPrac">خلصت الدرس → التمرين</button></div>';
  const g=$('#lvlGrid');
  items.forEach(o=>{
    const b=document.createElement('button'); b.className='sc';
    b.innerHTML='<img src="'+IMG(o.f)+'" alt="إشارة '+(o.n||o.c)+'" loading="lazy"><div class="lbl">'+o.c+'</div><div class="nm">'+o.n+'</div>';
    b.onclick=()=>{ openModal(o); markLearned(o.c); };
    g.appendChild(b);
  });
  $('#lvlToPrac').onclick=()=>{ $$('#lvlSteps button')[1].disabled=false; setStep(2); };
}
function lvlQuiz(kind){
  const items=curLvl.items.map(c=>ITEM_BY_C[c]).filter(Boolean);
  const qs=[...items].sort(()=>Math.random()-.5).slice(0,Math.min(6,items.length));
  const need=kind==='mcq'?Math.ceil(qs.length*0.66):Math.ceil(qs.length*0.8);
  let i=0,right=0;
  const body=$('#lvlBody');
  function render(){
    if(i>=qs.length) return finish();
    const cur=qs[i];
    body.innerHTML='<div class="q-card"><img id="lqImg" src="'+IMG(cur.f)+'" alt=""><div class="q-msg" id="lqMsg">'+(kind==='mcq'?'اختار الحرف أو الرقم الصح':'اكتب اللي شايف إشارته — من غير اختيارات')+'</div><div id="lqInner"></div><div class="q-score"><span>صح: <b>'+right+'</b></span><span>سؤال: <b>'+(i+1)+'</b> / '+qs.length+'</span></div></div>';
    const inner=$('#lqInner');
    if(kind==='mcq'){
      const opts=new Set([cur.c]); let g=0; const pool=poolFor('mixed');
      while(opts.size<4&&g++<200) opts.add(pool[Math.floor(Math.random()*pool.length)].c);
      const box=document.createElement('div'); box.className='q-opts';
      [...opts].sort(()=>Math.random()-.5).forEach(c=>{
        const bt=document.createElement('button'); bt.className='opt'; bt.textContent=c;
        bt.onclick=()=>{
          if(bt.disabled) return;
          [...box.children].forEach(x=>{x.disabled=true; if(x.textContent===cur.c)x.classList.add('ok');});
          if(c===cur.c){ bt.classList.add('ok'); right++; markLearned(cur.c); statHit(cur.c,true); }
          else { bt.classList.add('bad'); revAdd(cur.c); statHit(cur.c,false); }
          setTimeout(()=>{ i++; render(); },800);
        };
        box.appendChild(bt);
      });
      inner.appendChild(box);
    } else {
      const row=document.createElement('div'); row.className='ansrow';
      row.innerHTML='<input id="lqAns" dir="rtl" autocomplete="off" spellcheck="false" placeholder="اكتب الإجابة"><button class="btn p sm" id="lqGo">تأكيد</button>';
      const keys=document.createElement('div'); keys.className='keypad';
      const go=()=>{
        const v=norm($('#lqAns').value); if(!v) return;
        row.querySelectorAll('button').forEach(x=>x.disabled=true);
        keys.querySelectorAll('button').forEach(x=>x.disabled=true);
        $('#lqAns').disabled=true;
        if(v===cur.c){ right++; markLearned(cur.c); revOk(cur.c); statHit(cur.c,true); $('#lqMsg').innerHTML='<span style="color:var(--ok)">صح ✓</span>'; }
        else { revAdd(cur.c); statHit(cur.c,false); $('#lqMsg').innerHTML='<span style="color:var(--bad)">غلط ✗</span> — الصح: <b>'+cur.c+'</b>'; }
        setTimeout(()=>{ i++; render(); },1050);
      };
      L.map(o=>o.c).concat(['ى','ة']).concat(NUM.map(o=>o.c)).forEach(c=>{
        const bt=document.createElement('button'); bt.textContent=c; bt.onclick=()=>{ $('#lqAns').value=c; go(); };
        keys.appendChild(bt);
      });
      row.querySelector('#lqGo').onclick=go;
      row.querySelector('#lqAns').addEventListener('keydown',e=>{if(e.key==='Enter')go();});
      inner.appendChild(row); inner.appendChild(keys);
    }
  }
  function finish(){
    const pass=right>=need;
    body.innerHTML='<div style="text-align:center;padding:6px 0 14px"><div style="font-size:26px;font-weight:800;color:'+(pass?'var(--gold)':'var(--txt)')+'">'+(pass?'ممتاز':'لسه')+'</div><b style="font-size:22px;color:'+(pass?'var(--gold)':'var(--txt)')+'">'+right+' من '+qs.length+'</b><p style="color:var(--dim);font-size:14px;margin-top:4px">'+(pass?'عدّيت!':'محتاج '+need+' صح على الأقل — جرّب تاني عادي.')+'</p></div>';
    const bt=document.createElement('button'); bt.className='btn p'; bt.style.display='flex'; bt.style.margin='0 auto';
    bt.textContent=pass?(kind==='mcq'?'يلا للاختبار ←':'خلص المستوى ✓'):'↻ جرّب تاني';
    bt.onclick=()=>{
      if(!pass){ lvlQuiz(kind); return; }
      if(kind==='mcq'){ $$('#lvlSteps button')[2].disabled=false; setStep(3); }
      else finishLevel();
    };
    body.appendChild(bt);
    if(pass) bumpStreak();
  }
  render();
}
function finishLevel(){
  PATH.done[curLvl.id]=true; pathSave(); renderPath(); bumpStreak(); renderDash();
  const next=LEVELS.find(l=>l.id===curLvl.id+1);
  celebrate('خلصت المستوى!','✓','عدّيت '+curLvl.t+' — الاختبار خلص. '+(next?'المستوى اللي بعده اتفتح: '+next.t:'وصلت لآخر مستوى في المسار 👏'));
}
function celebrate(title,icon,sub){
  const el=$('#celebrate');
  $('#celIcon').textContent=icon; $('#celTitle').textContent=title; $('#celSub').textContent=sub;
  el.classList.add('on');
}
$('#celClose').onclick=()=>$('#celebrate').classList.remove('on');
$('#pathReset').onclick=()=>{
  if(!confirm('نمسح تقدّم المسار ونبدأ من المستوى الأول؟')) return;
  PATH={done:{}}; pathSave(); renderPath(); $('#lvlPanel').classList.remove('on');
};

/* ===== words section ===== */
function buildWords(){
  const g=$('#wordsGrid'); if(!g) return;
  g.innerHTML='';
  WORDS.forEach(w=>{
    const seq=[...norm(w.w)].map(c=>MAP[c]).filter(Boolean);
    const d=document.createElement('div'); d.className='wcard';
    d.innerHTML='<div class="w">'+w.w+'</div><div class="m">'+w.m+' · '+ad(seq.length)+' حرف</div>'+
      '<div class="strip2">'+seq.map(o=>'<figure><img src="'+IMG(o.f)+'" alt=""><figcaption class="sl">'+o.c+'</figcaption></figure>').join('')+'</div>'+
      '<div class="acts"><button class="btn g sm a1">👀 شوف التهجئة</button><button class="btn p sm a2">▶ شغّلها</button></div>';
    d.querySelector('.a1').onclick=()=>d.classList.toggle('open');
    d.querySelector('.a2').onclick=()=>{ $('#ta').value=w.w; buildStrip(); show('translate'); setTimeout(runStrip,320); };
    g.appendChild(d);
  });
  const eg=$('#wordsExtra');
  if(eg){ eg.innerHTML=''; EXTRA.filter(o=>o.c.length>1).forEach(o=>eg.appendChild(card(o))); }
}


/* ===== camera practice (phase 2, تجريبي) ===== */
let camStream=null, hl=null, camRAF=0, camTarget=null, camHold=0, camWin=0, camLast=0;
const CAM_SET=[0,1,2,3];
const NUM_BY_C={}; NUM.forEach(o=>NUM_BY_C[o.c]=o);
function camMsg(t){ $('#camMsg').innerHTML=t; }
function camStop(){
  if(camRAF) cancelAnimationFrame(camRAF); camRAF=0;
  if(camStream){ camStream.getTracks().forEach(t=>t.stop()); camStream=null; }
  $('#camWrap').style.display='none'; $('#camBtn').textContent='▶ ابدأ الكاميرا';
}
function countFingers(lm){
  const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0));
  const w=lm[0];
  const ratios=[[8,6],[12,10],[16,14],[20,18]].map(([t,p])=>d(lm[t],w)/Math.max(1e-6,d(lm[p],w)));
  const mn=Math.min(...ratios);
  let n=0;
  for(const r of ratios){ if(r-mn>0.25 && r>1.15) n++; }
  return {n};
}
function camNext(){
  camTarget=CAM_SET[Math.floor(Math.random()*CAM_SET.length)];
  camHold=0;
  const o=NUM_BY_C[String(camTarget)];
  $('#camRef').src=IMG(o.f); $('#camRef').alt='إشارة رقم '+camTarget; $('#camRef').style.display='';
  $('#camQ').textContent='ورّي '+camTarget+' صوابع مفرودة';
  $('#camSeen').textContent='لسه ما شفتش إيد';
}
function camLoop(){
  const v=$('#fpCam');
  const step=()=>{
    if(!camStream||!hl) return;
    camRAF=requestAnimationFrame(step);
    const now=performance.now();
    if(now-camLast<90) return;
    camLast=now;
    let res=null;
    try{ res=hl.detectForVideo(v,now); }catch(e){ return; }
    const hands=res&&res.landmarks?res.landmarks:[];
    if(!hands.length){ $('#camSeen').textContent='لسه ما شفتش إيد'; camHold=0; return; }
    const f=countFingers(hands[0]);
    const shown=f.n;
    $('#camSeen').textContent='شايف '+shown+' صوابع';
    if(shown===camTarget){
      camHold+=90;
      if(camHold>600){
        camWin++; camMsg('<span class="camok">✓ صح! جبت '+camWin+' إشارة صح</span>');
        camHold=0; setTimeout(camNext,700);
      }
    } else camHold=0;
  };
  step();
}
async function camStart(){
  if(camStream){ camStop(); return; }
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ camMsg('المتصفح ده مش بيدعم الكاميرا.'); return; }
  $('#camWrap').style.display='block';
  camMsg('بفتح الكاميرا…');
  try{
    camStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
  }catch(e){ camMsg('مش قادر أفتح الكاميرا — لازم تسمح للموقع بالوصول للكاميرا من إعدادات المتصفح.'); return; }
  const v=$('#fpCam'); v.srcObject=camStream; try{ await v.play(); }catch(e){}
  $('#camBtn').textContent='■ وقف الكاميرا';
  if(!hl){
    camMsg('بحمّل مكتبة التعرف (MediaPipe)… أول مرة بس');
    try{
      const mod=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
      const fs=await mod.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
      hl=await mod.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO',numHands:1});
    }catch(e){ camMsg('مكتبة التعرف مش اتحمّلت — اتأكد من النت وجرّب تاني.'); return; }
  }
  camMsg('ابدأ اعمل الإشارة اللي فوق 👆');
  camNext(); camLoop();
}
$('#camBtn').onclick=camStart;
window.__camTest=async function(srcUrl){
  const mod=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
  const fs=await mod.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
  const det=await mod.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'IMAGE',numHands:1});
  const im=new Image(); im.crossOrigin='anonymous'; im.src=srcUrl;
  await new Promise((r,j)=>{im.onload=r;im.onerror=()=>j(new Error('img'));});
  const res=det.detect(im);
  if(!res.landmarks||!res.landmarks.length) return {hands:0};
  const f=countFingers(res.landmarks[0]);
  return {hands:res.landmarks.length, n:f.n, thumb:f.thumb};
};


/* ===== الكاميرا: حرف من الإيد — كل الحساب على الجهاز ===== */
const RV={stream:null,det:null,imgDet:null,tpl:null,raf:0,last:0,stableC:'',stableN:0,text:'',mirror:false,thr:0.095};
const RV_TPL_KEY='isharti_cam_tpl_v2';
const RV_CDN='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const RV_MODEL='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
function rvSetMsg(t,bad){const e=$('#rvMsg'); if(e){e.innerHTML=t||''; e.className='rec-st'+(bad?' bad':'');}}
function rvFeat(lm){
  const pts=lm.map(p=>[p.x,p.y]); const d=[]; let s=0;
  for(let i=0;i<21;i++)for(let j=i+1;j<21;j++){const v=Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]);d.push(v);s+=v;}
  const m=s/d.length||1; return d.map(v=>Math.round(v/m*1e4)/1e4);
}
function rvDist(a,b){let s=0;for(let i=0;i<a.length;i++){const t=a[i]-b[i];s+=t*t;}return Math.sqrt(s/a.length);}
async function rvMakeDet(mode){
  const mod=await import(RV_CDN+'/vision_bundle.mjs');
  const fs=await mod.FilesetResolver.forVisionTasks(RV_CDN+'/wasm');
  return await mod.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:RV_MODEL},runningMode:mode,numHands:1});
}
async function rvTemplates(){
  if(RV.tpl&&RV.tpl.length) return RV.tpl;
  const c=LS.get(RV_TPL_KEY,null);
  if(Array.isArray(c)&&c.length>30){ RV.tpl=c; return c; }
  rvSetMsg('بجهّز قوالب الحروف من صور المصدر — أول مرة بس، ثواني…');
  const det=await rvMakeDet('IMAGE');
  const items=[].concat(L.map(o=>({c:o.c,n:o.n,f:o.f})),EXTRA.map(o=>({c:o.c,n:o.n,f:o.f})),NUM.map(o=>({c:o.c,n:o.n,f:o.f})));
  const out=[];
  for(const it of items){
    const im=await new Promise(res=>{const i=new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=IMG(it.f);});
    if(!im) continue;
    let r=null; try{ r=det.detect(im); }catch(e){}
    if(r&&r.landmarks&&r.landmarks.length) out.push({c:it.c,n:it.n||it.c,f:it.f,v:rvFeat(r.landmarks[0])});
  }
  try{det.close();}catch(e){}
  RV.tpl=out; LS.set(RV_TPL_KEY,out);
  return out;
}
function rvMatch(v){
  let b=1e9,bc=null,sec=1e9;
  for(const t of RV.tpl){ const d=rvDist(v,t.v); if(d<b){sec=b;b=d;bc=t;} else if(d<sec) sec=d; }
  return {t:bc,d:b,margin:sec-b};
}
function rvShowLetter(t,conf){
  const A=$('#rvLetter'), B=$('#rvName'), C=$('#rvBar'), D=$('#rvRef');
  if(!t){ if(A)A.textContent='؟'; if(B)B.textContent='لسه مفيش إشارة واضحة'; if(C)C.style.width='0%'; return; }
  if(A)A.textContent=t.c;
  if(B)B.textContent=(t.n||t.c)+' · ثقة '+ad(Math.round(conf*100))+'٪';
  if(C)C.style.width=Math.max(4,Math.round(conf*100))+'%';
  if(D&&D.dataset.c!==t.c){ D.src=IMG(t.f); D.dataset.c=t.c; D.alt='إشارة '+t.c; D.style.display='block'; }
}
function rvStab(n){
  const box=$('#rvStab'); if(!box) return;
  for(let i=0;i<box.children.length;i++) box.children[i].classList.toggle('on',i<n);
  const lab=$('#rvStabLab'); if(lab) lab.textContent = n>=6 ? 'اتضاف ✓' : (n? 'ثبّت… '+ad(n)+'/٦' : 'ثبّت إيدك');
}
function rvRenderText(){ const e=$('#rvText'); if(e) e.textContent=RV.text||'…'; rvUpdateWords(); }
function rvUpdateWords(){ try{ rvUpdateWordsInner(); }catch(e){} }
function rvUpdateWordsInner(){
  const box=$('#rvWord'); if(!box) return;
  box.innerHTML='';
  const raw=(RV.text||'').trim();
  if(!raw){ return; }
  const t=norm(raw);
  const exactVideo=WORD_SIGNS.filter(w=>norm(w.ar)===t).slice(0,1);
  if(exactVideo.length){
    const w=exactVideo[0];
    const lab=document.createElement('div'); lab.className='chip2 ok'; lab.textContent='إشارة الكلمة «'+w.ar+'» موجودة — فيديو من مصدر مفتوح:';
    const v=document.createElement('video'); v.src=w.video; v.controls=true; v.playsInline=true; v.preload='none'; v.muted=true;
    box.appendChild(lab); box.appendChild(v);
    return;
  }
  const exactWords=WORDS.filter(w=>norm(w.w)===t).slice(0,2);
  if(exactWords.length){
    const b=document.createElement('button'); b.className='chip2 ok'; b.textContent='شوف تهجئة «'+exactWords[0].w+'» في الترجمة';
    b.onclick=()=>{ $('#ta').value=exactWords[0].w; try{buildStrip()}catch(e){} show('translate'); setTimeout(()=>{try{runStrip()}catch(e){}},320); };
    box.appendChild(b);
    return;
  }
  if(t.length>=2){
    const sug=WORDS.filter(w=>norm(w.w).indexOf(t)===0&&norm(w.w)!==t).slice(0,3);
    if(sug.length){
      const lab=document.createElement('span'); lab.className='rec-st'; lab.style.margin='0'; lab.textContent='كمّل كلمة:';
      box.appendChild(lab);
      sug.forEach(w=>{
        const b=document.createElement('button'); b.className='chip2'; b.textContent=w.w;
        b.onclick=()=>{ RV.text=w.w; rvRenderText(); };
        box.appendChild(b);
      });
    }
  }
}
function rvAppend(ch){
  if(ch===' '){ if(RV.text&&!RV.text.endsWith(' ')) RV.text+=' '; }
  else RV.text+=ch;
  rvRenderText();
  const t=$('#rvText');
  if(t){ t.classList.add('flash'); setTimeout(()=>t.classList.remove('flash'),420); }
}
function rvStop(){
  if(RV.raf) cancelAnimationFrame(RV.raf); RV.raf=0;
  if(RV.stream){ RV.stream.getTracks().forEach(t=>t.stop()); RV.stream=null; }
  const v=$('#rv'); if(v) v.srcObject=null;
  const b=$('#rvStart'); if(b) b.textContent='▶ ابدأ الكاميرا';
  rvShowLetter(null); rvStab(0); rvSetMsg('الكاميرا مقفولة.');
  const h=$('#rvHint'); if(h){ h.style.display='block'; h.textContent='الكاميرا مقفولة'; }
}
function rvLoop(){
  const v=$('#rv'); if(!v||!RV.det||!RV.stream) return;
  RV.raf=requestAnimationFrame(rvLoop);
  const now=performance.now(); if(now-RV.last<120) return; RV.last=now;
  let src=v;
  if(RV.mirror){
    const cv=$('#rvCanvas'); if(cv&&v.videoWidth){
      if(cv.width!==v.videoWidth){ cv.width=v.videoWidth; cv.height=v.videoHeight; }
      const g=cv.getContext('2d'); g.save(); g.translate(cv.width,0); g.scale(-1,1); g.drawImage(v,0,0,cv.width,cv.height); g.restore();
      src=cv;
    }
  }
  let res=null; try{ res=RV.det.detectForVideo(src,now); }catch(e){ return; }
  const hands=res&&res.landmarks?res.landmarks:[];
  const h=$('#rvHint');
  if(!hands.length){ RV.stableC=''; RV.stableN=0; rvShowLetter(null); rvStab(0); if(h){h.style.display='block'; h.textContent='مش شايف إيد — قرّب إيدك في نور كويس';} return; }
  const m=rvMatch(rvFeat(hands[0]));
  const conf=Math.max(0,Math.min(1,1-m.d/0.22));
  const ok=(m.d<RV.thr)&&(m.margin>Math.max(0.02,m.d*0.25));
  rvShowLetter(ok?m.t:null,conf);
  if(ok){
    if(h) h.style.display='none';
    if(m.t.c===RV.stableC) RV.stableN++; else {RV.stableC=m.t.c; RV.stableN=1;}
    if(RV.stableN>=6){ rvAppend(m.t.c); RV.stableN=0; }
    rvStab(RV.stableN);
  } else {
    RV.stableN=0; rvStab(0);
    if(h){ h.style.display='block';
      h.textContent = (m.d<RV.thr*1.4) ? 'قريب — ثبّت إيدك في نفس الشكل'
                                       : 'مش واضح — خلّي الإيد كلها في الكادر وبعيدة عن وشك';
    }
  }
}
async function rvStart(){
  if(RV.stream){ rvStop(); return; }
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ rvSetMsg('المتصفح ده مش بيدعم الكاميرا.',1); return; }
  rvSetMsg('بفتح الكاميرا…');
  try{ RV.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false}); }
  catch(e){ rvSetMsg('مش قادر أفتح الكاميرا — لازم تسمح للموقع بالوصول للكاميرا من إعدادات المتصفح.',1); return; }
  const v=$('#rv'); v.srcObject=RV.stream; try{ await v.play(); }catch(e){}
  const b=$('#rvStart'); if(b) b.textContent='■ وقف الكاميرا';
  rvSetMsg('بحمّل مكتبة التعرف (MediaPipe)… أول مرة بس');
  try{
    const t=await rvTemplates();
    if(!RV.det) RV.det=await rvMakeDet('VIDEO');
    rvSetMsg('جاهز — بيتعرف على '+ad(t.length)+' حرف ورقم. ثبّت إيدك بشكل الحرف.');
    rvLoop();
  }catch(e){ rvSetMsg('مكتبة التعرف مش اتحمّلت — اتأكد من النت وجرّب تاني.',1); }
}
if($('#rvStart')){
  $('#rvStart').onclick=rvStart;
  $('#rvMirror').onclick=()=>{ RV.mirror=!RV.mirror; $('#rvMirror').classList.toggle('p',RV.mirror); };
  $('#rvSpace').onclick=()=>rvAppend(' ');
  $('#rvBack').onclick=()=>{ RV.text=RV.text.slice(0,-1); rvRenderText(); };
  $('#rvClear').onclick=()=>{ RV.text=''; rvRenderText(); };
  $('#rvPhoto').onclick=()=>$('#rvFile').click();
  $('#rvFile').onchange=async e=>{
    const f=e.target.files&&e.target.files[0]; if(!f) return;
    rvSetMsg('بقرا الصورة…');
    try{
      const t=await rvTemplates();
      const url=URL.createObjectURL(f);
      const im=await new Promise(res=>{const i=new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=url;});
      if(!im){ rvSetMsg('الصورة مش بتتقرا — جرّب صورة تانية.',1); return; }
      if(!RV.imgDet) RV.imgDet=await rvMakeDet('IMAGE');
      const r=RV.imgDet.detect(im);
      URL.revokeObjectURL(url);
      if(!r||!r.landmarks||!r.landmarks.length){ rvSetMsg('مش لاقي إيد واضحة في الصورة — جرّب صورة إيد لوحدها في نور كويس.',1); rvShowLetter(null); return; }
      const m=rvMatch(rvFeat(r.landmarks[0]));
      const conf=Math.max(0,Math.min(1,1-m.d/0.22));
      rvShowLetter(m.t,conf);
      rvSetMsg(m.d<RV.thr?('اتعرّف على «'+m.t.c+'» — ثقة '+ad(Math.round(conf*100))+'٪. لو صح، دوس «أضف الحرف» .'):('أقرب احتمال «'+m.t.c+'» بس الثقة ضعيفة — جرّب صورة أوضح.'), m.d<RV.thr?0:1);
      const add=document.createElement('button'); add.className='chip2 ok'; add.textContent='أضف «'+m.t.c+'» للكلام';
      add.onclick=()=>{ rvAppend(m.t.c); add.remove(); };
      const box=$('#rvWord'); if(box){ box.innerHTML=''; box.appendChild(add); }
    }catch(err){ rvSetMsg('حصلت مشكلة في قراءة الصورة.',1); }
  };
  $('#rvSend').onclick=()=>{ const t=RV.text.trim(); if(!t){ rvSetMsg('مفيش كلام مكتوب لسه.',1); return; } $('#ta').value=t; if(typeof buildStrip==='function') buildStrip(); show('translate'); setTimeout(()=>{try{runStrip()}catch(e){}},320); };
  $('#rvSens').oninput=e=>{ RV.thr=parseFloat(e.target.value); const lab=$('#rvSensVal'); if(lab) lab.textContent=RV.thr<=0.08?'حذر':(RV.thr>=0.13?'حساس':'عادي'); };
  rvRenderText();
}

/* ===== whole-word sign recognition (batch 7) ===== */
const RVW={tpl:null,busy:false,recording:false};
const RVW_KEY='isharti_word_tpl_v1';
function rvwSetMsg(t,bad){ const e=$('#rvwMsg'); if(e){ e.textContent=t||''; e.className='rec-st'+(bad?' bad':''); } }
function rvwResample(fr,N){
  if(!fr||!fr.length) return null;
  if(fr.length===1){ const one=fr[0]; return new Array(N).fill(0).map(()=>one.slice()); }
  const out=[];
  for(let i=0;i<N;i++){
    const p=(fr.length-1)*i/(N-1), a=Math.floor(p), b=Math.min(fr.length-1,a+1), f=p-a;
    out.push(fr[a].map((x,k)=>x*(1-f)+fr[b][k]*f));
  }
  return out;
}
function rvwDtw(A,B){
  const n=A.length,m=B.length;
  let prev=new Array(m+1).fill(1e9), cur=new Array(m+1).fill(1e9);
  prev[0]=0;
  for(let i=1;i<=n;i++){
    cur[0]=1e9;
    for(let j=1;j<=m;j++){
      const c=rvDist(A[i-1],B[j-1]);
      cur[j]=c+Math.min(prev[j],cur[j-1],prev[j-1]);
    }
    const t=prev; prev=cur; cur=t;
  }
  return prev[m]/(n+m);
}
async function rvwSeqFromVideo(det,url){
  const v=document.createElement('video');
  v.src=url; v.muted=true; v.playsInline=true; v.preload='auto';
  await new Promise(r=>{ if(v.readyState>=2) return r(); v.onloadeddata=r; v.onerror=r; setTimeout(r,5000); });
  const dur=(isFinite(v.duration)&&v.duration>0)?v.duration:2;
  const fr=[];
  for(let t=0;t<dur;t+=0.12){
    v.currentTime=Math.min(t,dur-0.02);
    await new Promise(r=>{ v.onseeked=r; setTimeout(r,400); });
    let res=null; try{ res=det.detect(v); }catch(e){}
    if(res&&res.landmarks&&res.landmarks.length) fr.push(rvFeat(res.landmarks[0]));
  }
  return fr;
}
const RVW_EMBED={dims:210,frames:8,meta:[{"id": "wrd-club", "ar": "نادي", "video": "videos/club.mp4", "mn": 0.0438, "mx": 3.0825}, {"id": "wrd-father", "ar": "أب", "video": "videos/father.mp4", "mn": 0.0715, "mx": 2.6911}, {"id": "wrd-fine", "ar": "بخير", "video": "videos/fine.mp4", "mn": 0.0348, "mx": 2.6942}, {"id": "wrd-help", "ar": "مساعدة", "video": "videos/help.mp4", "mn": 0.0389, "mx": 3.151}, {"id": "wrd-hospital", "ar": "مستشفى", "video": "videos/hospital.mp4", "mn": 0.0326, "mx": 3.0007}, {"id": "wrd-howareyou", "ar": "إزيك", "video": "videos/howareyou.mp4", "mn": 0.025, "mx": 3.2549}, {"id": "wrd-learn", "ar": "أتعلم", "video": "videos/learn.mp4", "mn": 0.1227, "mx": 2.639}, {"id": "wrd-love", "ar": "حب", "video": "videos/love.mp4", "mn": 0.067, "mx": 2.9369}, {"id": "wrd-mother", "ar": "أم", "video": "videos/mother.mp4", "mn": 0.0237, "mx": 3.0449}, {"id": "wrd-need", "ar": "محتاج", "video": "videos/need.mp4", "mn": 0.1196, "mx": 2.5272}, {"id": "wrd-school", "ar": "مدرسة", "video": "videos/school.mp4", "mn": 0.0126, "mx": 3.0433}, {"id": "wrd-sorry", "ar": "آسف", "video": "videos/sorry.mp4", "mn": 0.0181, "mx": 3.1987}, {"id": "wrd-thanks", "ar": "شكرًا", "video": "videos/thanks.mp4", "mn": 0.0617, "mx": 2.9391}, {"id": "wrd-whatisyourname", "ar": "اسمك إيه", "video": "videos/whatisyourname.mp4", "mn": 0.0078, "mx": 2.9903}, {"id": "wrd-where", "ar": "فين", "video": "videos/where.mp4", "mn": 0.0452, "mx": 2.9995}],b64:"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"};
function rvwDecode(){
  const bin=atob(RVW_EMBED.b64); const u8=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
  const dims=RVW_EMBED.dims, frames=RVW_EMBED.frames, out=[]; let p=0;
  RVW_EMBED.meta.forEach(m=>{
    const fr=[];
    for(let f=0;f<frames;f++){ const v=new Array(dims); for(let k=0;k<dims;k++){ v[k]=m.mn+(u8[p++]/255)*(m.mx-m.mn); } fr.push(v); }
    out.push({id:m.id,ar:m.ar,video:m.video,f:fr});
  });
  return out;
}
async function rvwBuild(){
  if(RVW.tpl&&RVW.tpl.length) return RVW.tpl;
  try{ const emb=rvwDecode(); if(emb&&emb.length){ RVW.tpl=emb; return emb; } }catch(e){}
  const cached=LS.get(RVW_KEY,null);
  if(cached&&cached.length>=10){ RVW.tpl=cached; return cached; }
  if(RVW.busy) return RVW.tpl||[];
  RVW.busy=true;
  try{
    const det=RV.imgDet||(RV.imgDet=await rvMakeDet('IMAGE'));
    const out=[];
    for(let i=0;i<WORD_SIGNS.length;i++){
      const w=WORD_SIGNS[i];
      rvwSetMsg('بجهّز إشارات الكلمات أول مرة… '+ad(i+1)+' من '+ad(WORD_SIGNS.length));
      const fr=await rvwSeqFromVideo(det,w.video);
      const rs=rvwResample(fr,12);
      if(rs) out.push({id:w.id,ar:w.ar,video:w.video,f:rs});
    }
    if(out.length){ RVW.tpl=out; LS.set(RVW_KEY,out); rvwSetMsg(''); }
    return out;
  } finally { RVW.busy=false; }
}
function rvwMatch(frames){
  const q=rvwResample(frames,12);
  if(!q||!RVW.tpl||!RVW.tpl.length) return [];
  return RVW.tpl.map(t=>({t:t,d:rvwDtw(q,t.f)})).sort((a,b)=>a.d-b.d);
}
function rvwShow(ds){
  const box=$('#rvwOut'); if(!box||!ds.length) return;
  const best=ds[0], second=ds[1];
  const margin=second? (second.d-best.d)/Math.max(best.d,1e-6) : 9;
  const good=(best.d<0.055&&margin>0.45), mid=(best.d<0.09);
  const lab=good?['ok','قريب جدًا']:(mid?['mid','ممكن تكون']:['no','مش واضح']);
  rvwSetMsg('');
  box.innerHTML='';
  const left=document.createElement('div'); left.className='rvw-side2';
  const big=document.createElement('div'); big.className='rvw-big'; big.textContent=best.t.ar;
  const tag=document.createElement('div'); tag.className='rvw-tag '+lab[0]; tag.textContent=lab[1]+' · مسافة '+ad(best.d.toFixed(3));
  const add=document.createElement('button'); add.className='btn p sm'; add.textContent='ضيف «'+best.t.ar+'» للكلام';
  add.onclick=()=>{ rvAppend(best.t.ar); rvAppend(' '); rvwSetMsg('اتضافت «'+best.t.ar+'» في الكلام.'); };
  const again=document.createElement('button'); again.className='btn g sm'; again.textContent='مش هي — جرّب تاني';
  again.onclick=()=>{ box.innerHTML=''; rvwSetMsg('جرّب تاني — ثبّت إيدك واعمل الإشارة من أولها.'); };
  const chips=document.createElement('div'); chips.className='rvw-chips';
  ds.slice(0,3).forEach(x=>{
    const b=document.createElement('button'); b.className='chip2'; b.textContent=x.t.ar;
    b.onclick=()=>{ rvAppend(x.t.ar); rvAppend(' '); rvwSetMsg('اتضافت «'+x.t.ar+'» في الكلام.'); };
    chips.appendChild(b);
  });
  left.appendChild(big); left.appendChild(tag); left.appendChild(add); left.appendChild(again); left.appendChild(chips);
  const vid=document.createElement('video');
  vid.src=best.t.video; vid.loop=true; vid.muted=true; vid.playsInline=true; vid.autoplay=true; vid.controls=true;
  box.appendChild(left); box.appendChild(vid);
  try{ vid.play().catch(()=>{}); }catch(e){}
}
async function rvwRecord(){
  if(RVW.recording) return;
  if(!RV.stream){ rvwSetMsg('افتح الكاميرا الأول (زرار «ابدأ الكاميرا» فوق).',1); return; }
  const btn=$('#rvwRec');
  RVW.recording=true; if(btn) btn.disabled=true;
  rvwSetMsg('بجهّز المطابقة…');
  let tpl=[];
  try{ tpl=await rvwBuild(); }catch(e){ tpl=[]; }
  if(!tpl.length){ RVW.recording=false; if(btn) btn.disabled=false; rvwSetMsg('تعذّر تجهيز إشارات الكلمات — اتأكد من النت وجرّب تاني.',1); return; }
  rvwSetMsg('بسجّل ٢ ثانية… اعمل الإشارة دلوقتي');
  const v=$('#rv'); const fr=[]; const t0=performance.now();
  const tick=()=>{
    const now=performance.now();
    if(now-t0<2200){
      try{ const res=RV.det&&RV.det.detectForVideo(v,now); if(res&&res.landmarks&&res.landmarks.length) fr.push(rvFeat(res.landmarks[0])); }catch(e){}
      requestAnimationFrame(tick);
    } else {
      RVW.recording=false; if(btn) btn.disabled=false;
      if(fr.length<6){ rvwSetMsg('الإيد ما ظهرتش كفاية — قرّب إيدك للنور وجرّب تاني.',1); return; }
      const ds=rvwMatch(fr);
      if(!ds.length){ rvwSetMsg('مش قادر يطابق — جرّب تاني.',1); return; }
      rvwSetMsg('خلصت — شوف أقرب كلمة تحت.');
      rvwShow(ds);
    }
  };
  requestAnimationFrame(tick);
}
if($('#rvwRec')){
  $('#rvwRec').onclick=rvwRecord;
  rvwSetMsg('');
}
if($('#rvJump')){
  $$('#rvJump button').forEach(b=>{
    b.onclick=()=>{
      const t=document.getElementById(b.dataset.jump);
      if(!t) return;
      $$('#rvJump button').forEach(x=>x.classList.toggle('on',x===b));
      const y=t.getBoundingClientRect().top+window.scrollY-70;
      window.scrollTo({top:y,behavior:'smooth'});
    };
  });
}
window.__rvwSim=async function(url){
  await rvwBuild();
  const det=RV.imgDet||(RV.imgDet=await rvMakeDet('IMAGE'));
  const fr=await rvwSeqFromVideo(det,url);
  if(!fr.length) return {err:'noframes'};
  const ds=rvwMatch(fr);
  return {frames:fr.length, top:ds.slice(0,3).map(x=>({ar:x.t.ar,d:+x.d.toFixed(4)}))};
};

window.__rvSim=async function(src){
  const t=await rvTemplates();
  const det=await rvMakeDet('IMAGE');
  const im=await new Promise(res=>{const i=new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=src;});
  if(!im) return {err:'img'};
  const r=det.detect(im);
  try{det.close();}catch(e){}
  if(!r||!r.landmarks||!r.landmarks.length) return {err:'nohand'};
  const m=rvMatch(rvFeat(r.landmarks[0]));
  return {letter:m.t.c, name:m.t.n, d:+m.d.toFixed(4), margin:+m.margin.toFixed(4), ok:(m.d<RV.thr&&m.margin>Math.max(0.02,m.d*0.25)), tpl:t.length};
};
