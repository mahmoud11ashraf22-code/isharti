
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
$('#ta').addEventListener('input',()=>{stopPlay();buildStrip();LS.set('isharti_ta',($('#ta').value||'').slice(0,400));});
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
(function(){
  const saved=LS.get('isharti_ta',null);
  if(typeof saved==='string'&&saved.trim()){ $('#ta').value=saved; }
})();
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
