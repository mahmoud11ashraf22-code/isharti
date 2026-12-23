
/* ===== per-item stats ===== */
let qDailyQueue=[];
const STATS=LS.get('isharti_stats_v1',{});
function statHit(c,ok){ if(!c) return; const s=STATS[c]||{r:0,w:0}; if(ok) s.r++; else s.w++; STATS[c]=s; LS.set('isharti_stats_v1',STATS); }
function statAcc(c){ const s=STATS[c]; if(!s||(s.r+s.w)===0) return null; return s.r/(s.r+s.w); }

/* ===== timed mode ===== */
let tTimer=null,tEnd=0;
function stopTimer(){ if(tTimer){clearInterval(tTimer);tTimer=null;} const b=$('#timerBar'),c=$('#tClock'); if(b) b.classList.remove('on','low'); if(c){c.classList.remove('on');c.textContent='';} }
function startTimer(){
  stopTimer();
  const bar=$('#timerBar'), clk=$('#tClock');
  if(!bar||!clk) return;
  bar.classList.add('on'); clk.classList.add('on');
  tEnd=Date.now()+60000;
  const tick=()=>{
    const left=Math.max(0,tEnd-Date.now());
    clk.textContent='⏱ '+Math.ceil(left/1000)+' ثانية';
    $('#timerFill').style.width=(left/60000*100)+'%';
    bar.classList.toggle('low',left<15000);
    if(left<=0){ stopTimer(); endRound(); }
  };
  tick(); tTimer=setInterval(tick,200);
}

/* ===== daily challenge ===== */
function dayKey(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function dailySet(){
  const k=dayKey(); let seed=7;
  for(const ch of k) seed=(seed*31+ch.charCodeAt(0))>>>0;
  const rnd=mulberry32(seed), pool=L.concat(NUM).slice();
  for(let i=pool.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); const t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
  return pool.slice(0,10);
}
function recordDaily(score){
  const k=dayKey(), d=LS.get('isharti_daily_v1',{});
  if(d[k]===undefined||d[k]<score){ d[k]=score; LS.set('isharti_daily_v1',d); }
  renderDaily();
}
function renderDaily(){
  const el=$('#dailyBox'); if(!el) return;
  const k=dayKey(), d=LS.get('isharti_daily_v1',{}), s=d[k], n=Object.keys(d).length;
  el.innerHTML = (s===undefined)
    ? 'تحدّي النهاردة: ١٠ أسئلة ثابتة لكل الناس النهاردة. اعمله مرة وحدة وسجّل نتيجتك.'
    : 'نتيجة النهاردة: <b>'+s+' من 10</b> · أيام شاركت فيها: <b>'+n+'</b>';
}

/* ===== strength view ===== */
function renderStrength(){
  const g=$('#strengthGrid'); if(!g) return;
  g.innerHTML='';
  const items=L.concat(EXTRA);
  items.forEach(o=>{
    const a=statAcc(o.c);
    const d=document.createElement('div');
    let bg='var(--surf2)', col='var(--dim)', txt='—';
    if(a!==null){ txt=Math.round(a*100)+'%'; bg=a>=0.85?'rgba(52,211,153,.22)':(a>=0.6?'rgba(255,200,87,.20)':'rgba(251,113,133,.20)'); col='#fff'; }
    d.style.background=bg;
    d.innerHTML='<span style="color:'+col+'">'+o.c+'</span><small>'+txt+'</small>';
    g.appendChild(d);
  });
  const seen=items.filter(o=>statAcc(o.c)!==null);
  const weak=seen.slice().sort((x,y)=>statAcc(x.c)-statAcc(y.c)).slice(0,5);
  const wl=$('#weakList');
  if(wl) wl.innerHTML=weak.length
    ? weak.map(o=>'<span>'+o.c+' · '+Math.round(statAcc(o.c)*100)+'%</span>').join('')
    : '<span style="background:none;border:0;color:var(--dim);padding:0">لسه مفيش بيانات — ابدأ أي تمرين وهنبدأ نحسب.</span>';
  const wb=$('#weakBtn'); if(wb) wb.disabled=!weak.length;
  window.__weak=weak;
}
function trainWeak(){
  const weak=window.__weak||[]; if(!weak.length) return;
  qMode='review';
  document.querySelectorAll('#qModes button').forEach(x=>x.classList.toggle('on',x.dataset.mode==='review'));
  qIdx=0;qRight=0;qWrong=0;qLock=false;qDone=false;qQueue=weak.slice(); stopTimer(); updBest(); updRev(); nextQ();
  try{ document.querySelector('.q-card').scrollIntoView({behavior:'smooth',block:'center'}) }catch(e){}
}

/* ===== games ===== */
const GMBEST=LS.get('isharti_games_v1',{read:0,mem:0,speed:0});
let gmTimer=null;
function gmSaveBest(k,v,lower){
  const cur=GMBEST[k]||0;
  const better = lower ? (!cur || v<cur) : (v>cur);
  if(better){ GMBEST[k]=v; LS.set('isharti_games_v1',GMBEST); gmBest(); }
}
function gmBest(){
  const el=$('#gmBest'); if(!el) return;
  el.innerHTML='<span>أفضل نتيجة · قراءة الإشارات: <b>'+ad(GMBEST.read||0)+'</b> من ١٠</span>'+
    '<span>· الذاكرة: <b>'+(GMBEST.mem||0?GMBEST.mem+' حركة':'—')+'</b></span>'+
    '<span>· السرعة: <b>'+ad(GMBEST.speed||0)+'</b> إشارة في ٣٠ ثانية</span>'+
    '<span>· كلمات بالإشارة: <b>'+ad(GMBEST.word||0)+'</b> من ١٠</span>';
}
function gmShuffle(a){ const x=a.slice(); for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); const t=x[i];x[i]=x[j];x[j]=t} return x }
function gmShow(html){ const a=$('#gmArea'); a.style.display='block'; a.innerHTML=html; try{a.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){} return a }
function gmClearTimer(){ if(gmTimer){ clearInterval(gmTimer); gmTimer=null } }
function gmWordItems(w){ const out=[]; for(const c of w){ const it=ITEM_BY_C[c]||ITEM_BY_C[norm(c)]; if(!it) return null; out.push(it) } return out }
function gmSpellable(){ return WORDS.filter(o=>gmWordItems(o.w)) }
/* --- 1: read the signs --- */
let gm1=null;
function gm1Start(){
  gmClearTimer();
  const pool=gmSpellable();
  gm1={qs:gmShuffle(pool).slice(0,10),i:0,score:0,lock:false};
  if(!gm1.qs.length){ gmShow('<div class="gmDone">مفيش كلمات قابلة للتهجئة بالإشارات المتاحة.</div>'); return }
  gm1Draw();
}
function gm1Draw(){
  const a=$('#gmArea');
  if(gm1.i>=gm1.qs.length){
    gmSaveBest('read',gm1.score);
    gmShow('<div class="gmDone">خلصت الجولة — <b>'+gm1.score+'</b> من '+gm1.qs.length+'<br><small style="color:var(--dim);font-weight:700">أفضل نتيجة ليك: '+(GMBEST.read||0)+'</small></div>');
    return;
  }
  const q=gm1.qs[gm1.i], items=gmWordItems(q.w);
  const opts=gmShuffle([q.w].concat(gmShuffle(gmSpellable().filter(o=>o.w!==q.w)).slice(0,3).map(o=>o.w)));
  a.style.display='block';
  a.innerHTML='<div class="gmStep">كلمة '+ad(gm1.i+1)+' من '+ad(gm1.qs.length)+' · صح: '+ad(gm1.score)+'</div>'+
    '<div class="gmSigns">'+items.map(it=>'<img src="'+IMG(it.f)+'" alt="إشارة">').join('')+'</div>'+
    '<div class="gmOpts">'+opts.map(w=>'<button data-w="'+w+'">'+w+'</button>').join('')+'</div>'+
    '<div class="gmMsg" id="gm1Msg"></div>';
  a.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{
    if(gm1.lock) return; gm1.lock=true;
    const ok=b.dataset.w===q.w; if(ok) gm1.score++;
    a.querySelectorAll('[data-w]').forEach(x=>{ x.disabled=true; if(x.dataset.w===q.w) x.classList.add('ok'); if(x===b&&!ok) x.classList.add('bad') });
    $('#gm1Msg').innerHTML=ok?'<span style="color:var(--ok)">صح ✓</span>':'<span style="color:var(--bad)">الصح: '+q.w+'</span>';
    setTimeout(()=>{ gm1.i++; gm1.lock=false; gm1Draw() },900);
  });
}
/* --- 2: memory --- */
let gm2=null;
function gm2Start(){
  gmClearTimer();
  const pool=gmShuffle(L).slice(0,6);
  const cards=[];
  pool.forEach((o,i)=>{ cards.push({k:i,t:'c',o:o}); cards.push({k:i,t:'i',o:o}) });
  gm2={cards:gmShuffle(cards),open:[],moves:0,done:0,lock:false};
  gm2Draw();
}
function gm2Draw(){
  const a=$('#gmArea'); a.style.display='block';
  a.innerHTML='<div class="gmStep">حركات: <b>'+ad(gm2.moves)+'</b> · اتقفل: <b>'+ad(gm2.done)+'</b> من ٦</div>'+
    '<div class="memGrid">'+gm2.cards.map((c,i)=>{
      const shown=c.m||gm2.open.indexOf(i)>=0;
      const inner=shown?(c.t==='c'?'<span class="memc">'+c.o.c+'</span>':'<img src="'+IMG(c.o.f)+'" alt="">'):'<span class="memq">؟</span>';
      return '<button class="mem'+(c.m?' done':'')+'" data-i="'+i+'">'+inner+'</button>';
    }).join('')+'</div>';
  a.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>gm2Flip(+b.dataset.i));
}
function gm2Flip(i){
  if(gm2.lock) return;
  const c=gm2.cards[i];
  if(c.m || gm2.open.indexOf(i)>=0) return;
  gm2.open.push(i);
  if(gm2.open.length<2){ gm2Draw(); return }
  const a=gm2.cards[gm2.open[0]], b=gm2.cards[gm2.open[1]];
  gm2.moves++;
  if(a.k===b.k){ a.m=b.m=true; gm2.done++; gm2.open=[]; gm2Draw();
    if(gm2.done===6){
      gmSaveBest('mem',gm2.moves,true);
      const best=GMBEST.mem||gm2.moves;
      setTimeout(()=>gmShow('<div class="gmDone">خلصتها في <b>'+gm2.moves+'</b> حركة<br><small style="color:var(--dim);font-weight:700">أفضل نتيجة: '+best+' حركة</small></div>'),400);
    }
    return;
  }
  gm2.lock=true;
  setTimeout(()=>{ gm2.open=[]; gm2.lock=false; gm2Draw() },700);
}
/* --- 3: speed --- */
let gm3=null;
function gm3Start(){
  gmClearTimer();
  gm3={left:30,score:0,q:null};
  gm3Next();
  gmTimer=setInterval(()=>{
    gm3.left--;
    const t=$('#gm3Time'); if(t) t.textContent=gm3.left+' ثانية';
    const bar=$('#gm3Bar'); if(bar) bar.style.width=Math.round(gm3.left/30*100)+'%';
    if(gm3.left<=0) gm3End();
  },1000);
}
function gm3Next(){
  const pool=L.slice();
  const it=pool[Math.floor(Math.random()*pool.length)];
  gm3.q=it;
  const opts=gmShuffle([it.c].concat(gmShuffle(pool.filter(o=>o.c!==it.c)).slice(0,3).map(o=>o.c)));
  const a=$('#gmArea'); a.style.display='block';
  a.innerHTML='<div class="gmStep">باقي <b id="gm3Time">'+ad(gm3.left)+' ثانية</b> · صح: <b>'+ad(gm3.score)+'</b></div>'+
    '<div class="gmBar"><i id="gm3Bar" style="width:'+Math.round(gm3.left/30*100)+'%"></i></div>'+
    '<div class="gmSigns"><img src="'+IMG(it.f)+'" alt="إشارة"></div>'+
    '<div class="gmOpts">'+opts.map(c=>'<button data-c="'+c+'">'+c+'</button>').join('')+'</div>'+
    '<div class="gmMsg" id="gm3Msg"></div>';
  a.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{
    if(!gm3||gm3.left<=0) return;
    const ok=b.dataset.c===gm3.q.c;
    if(ok){ gm3.score++; $('#gm3Msg').innerHTML='<span style="color:var(--ok)">صح ✓</span>'; setTimeout(gm3Next,220) }
    else { $('#gm3Msg').innerHTML='<span style="color:var(--bad)">الصح: '+gm3.q.c+'</span>'; setTimeout(gm3Next,520) }
  });
}
function gm3End(){
  gmClearTimer();
  gmSaveBest('speed',gm3.score);
  gmShow('<div class="gmDone">خلصت الـ٣٠ ثانية — <b>'+gm3.score+'</b> إشارة صح<br><small style="color:var(--dim);font-weight:700">أفضل نتيجة: '+(GMBEST.speed||0)+'</small></div>');
}
/* --- 4: word signs --- */
let gm4=null;
function gm4Start(){
  gmClearTimer();
  const pool=(wordQuizPool&&wordQuizPool.length>=4)?wordQuizPool.slice():WORD_SIGNS.slice();
  wordQuizPool=null;
  gm4={qs:gmShuffle(pool).slice(0,10),i:0,score:0,lock:false};
  gm4Draw();
}
function gm4Draw(){
  const a=$('#gmArea');
  if(gm4.i>=gm4.qs.length){
    gmSaveBest('word',gm4.score);
    gmShow('<div class="gmDone">خلصت — <b>'+gm4.score+'</b> من '+gm4.qs.length+'<br><small style="color:var(--dim);font-weight:700">أفضل نتيجة: '+(GMBEST.word||0)+'</small></div>');
    return;
  }
  const q=gm4.qs[gm4.i];
  const opts=gmShuffle([q].concat(gmShuffle(WORD_SIGNS.filter(o=>o.id!==q.id)).slice(0,3)));
  a.style.display='block';
  a.innerHTML='<div class="gmStep">كلمة '+ad(gm4.i+1)+' من '+ad(gm4.qs.length)+' · صح: '+ad(gm4.score)+'</div>'+
    '<div class="gmSigns"><video src="'+libEsc(q.video)+'" autoplay muted loop playsinline style="width:200px;height:auto;border-radius:12px;background:#000"></video></div>'+
    '<div class="gmOpts">'+opts.map(o=>'<button data-ar="'+libEsc(o.ar)+'">'+libEsc(o.ar)+'</button>').join('')+'</div>'+
    '<div class="gmMsg" id="gm4Msg"></div>'+
    '<div class="libsrc" style="text-align:center;margin-top:8px">المصدر: Kaggle — ArSL for Words (Eslam Ezzat) · CC0 1.0</div>';
  a.querySelectorAll('[data-ar]').forEach(b=>b.onclick=()=>{
    if(gm4.lock) return; gm4.lock=true;
    const ok=b.dataset.ar===q.ar; if(ok) gm4.score++;
    a.querySelectorAll('[data-ar]').forEach(x=>{ x.disabled=true; if(x.dataset.ar===q.ar) x.classList.add('ok'); if(x===b&&!ok) x.classList.add('bad') });
    $('#gm4Msg').innerHTML=ok?'<span style="color:var(--ok)">صح ✓</span>':'<span style="color:var(--bad)">الصح: '+q.ar+'</span>';
    setTimeout(()=>{ gm4.i++; gm4.lock=false; gm4Draw() },1200);
  });
}
(function(){
  const a=$('#gm1Start'), b=$('#gm2Start'), c=$('#gm3Start'), d=$('#gm4Start');
  if(a) a.onclick=gm1Start;
  if(b) b.onclick=gm2Start;
  if(c) c.onclick=gm3Start;
  if(d) d.onclick=gm4Start;
})();

/* ===== classes (teacher) ===== */
const CLS_KEY='isharti_classes';
let clsActive=null;
function clsAll(){const v=LS.get(CLS_KEY,[]);return Array.isArray(v)?v:[]}
function clsSave(a){LS.set(CLS_KEY,a)}
function clsId(){return 'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function clsAddClass(){
  const inp=$('#clsName'); if(!inp) return;
  const n=(inp.value||'').trim();
  const st=$('#clsSt')||$('#clsIoSt');
  if(n.length<2){ if(st) st.innerHTML='<b style="color:var(--bad)">اكتب اسم الفصل الأول — حرفين على الأقل.</b>'; return }
  const all=clsAll();
  all.push({id:clsId(),name:n.slice(0,60),created:revToday(),students:[]});
  clsSave(all); inp.value='';
  if(st) st.textContent='';
  clsRender();
}
function clsAddStudent(cid){
  const all=clsAll(); const c=all.find(x=>x.id===cid); if(!c) return;
  const inp=document.querySelector('[data-sname="'+cid+'"]');
  const n=inp?(inp.value||'').trim():'';
  if(n.length<2){ const st=$('#clsSt')||$('#clsIoSt'); if(st) st.innerHTML='<b style="color:var(--bad)">اكتب اسم الطالب — حرفين على الأقل.</b>'; if(inp){inp.focus();inp.placeholder='اكتب اسم الطالب (حرفين على الأقل)'} return }
  c.students=c.students||[];
  c.students.push({id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:n.slice(0,50),added:revToday(),results:[]});
  clsSave(all); clsRender();
}
function clsDelClass(cid){
  const all=clsAll().filter(x=>x.id!==cid); clsSave(all); clsRender();
}
function clsDelStudent(cid,sid){
  const all=clsAll(); const c=all.find(x=>x.id===cid); if(!c) return;
  c.students=(c.students||[]).filter(s=>s.id!==sid); clsSave(all); clsRender();
}
function clsStats(s){
  const rs=s.results||[];
  if(!rs.length) return {n:0,avg:null,best:null,last:'',weak:[]};
  const p=rs.map(r=>r.pct);
  const wc={}; rs.forEach(r=>(r.weak||[]).forEach(c=>wc[c]=(wc[c]||0)+1));
  const weak=Object.keys(wc).sort((a,b)=>wc[b]-wc[a]).slice(0,6);
  return {n:rs.length,avg:Math.round(p.reduce((a,b)=>a+b,0)/p.length),best:Math.max.apply(null,p),last:rs[rs.length-1].date,weak:weak};
}
function clsRecord(st){
  if(!st||!st.student) return null;
  const all=clsAll(); let stu=null;
  all.forEach(c=>(c.students||[]).forEach(s=>{if(s.id===st.student) stu=s}));
  if(!stu) return null;
  const right=st.res.filter(r=>r.ok).length;
  const wrong={}; st.res.forEach(r=>{if(!r.ok) wrong[r.c]=(wrong[r.c]||0)+1});
  stu.results=stu.results||[];
  stu.results.push({date:revToday(),mode:st.mode,total:st.res.length,correct:right,pct:Math.round(right/st.res.length*100),weak:Object.keys(wrong)});
  clsSave(all); clsRender();
  return {name:stu.name,right:right,total:st.res.length};
}
function clsRender(){
  const list=$('#clsList'); if(!list) return;
  const all=clsAll();
  // counts
  const cnt=$('#clsCounts');
  if(cnt){
    const stuN=all.reduce((a,c)=>a+((c.students||[]).length),0);
    const testN=all.reduce((a,c)=>a+((c.students||[]).reduce((x,s)=>x+((s.results||[]).length),0)),0);
    cnt.innerHTML='<span><b>'+all.length+'</b> فصل</span><span><b>'+stuN+'</b> طالب</span><span><b>'+testN+'</b> اختبار مسجّل</span>';
  }
  // student select in test builder
  const sel=$('#tStudent');
  if(sel){
    const cur=sel.value;
    let opts='<option value="">بدون طالب — نتيجة على الجهاز بس</option>';
    all.forEach(c=>{ (c.students||[]).forEach(s=>{ opts+='<option value="'+s.id+'">'+libEsc(s.name)+' — '+libEsc(c.name)+'</option>' }) });
    sel.innerHTML=opts;
    sel.value=cur||clsActive||'';
    clsActive=sel.value||null;
  }
  if(!all.length){
    list.innerHTML='<div class="clsEmpty">مفيش فصول لسه. اكتب اسم الفصل فوق واضغط «اعمل فصل»، وبعدها ضيف الطلبة بأسمائهم.</div>';
    return;
  }
  list.innerHTML=all.map(c=>{
    const stus=c.students||[];
    const tested=stus.filter(s=>((s.results||[]).length));
    const avgAll=tested.length?Math.round(tested.reduce((a,s)=>a+clsStats(s).avg,0)/tested.length):null;
    const rows=stus.length?stus.map(s=>{
      const g=clsStats(s);
      const weak=g.weak.length?'<div class="clsWeak">'+g.weak.map(w=>'<span>'+libEsc(w)+'</span>').join('')+'</div>':'<span class="clsNum">مفيش أخطاء مسجّلة</span>';
      return '<div class="clsRow"><span class="clsStu">'+libEsc(s.name)+'</span>'+
        '<span class="clsNum">اختبارات: <b>'+g.n+'</b></span>'+
        '<span class="clsNum">متوسط: <b>'+(g.avg===null?'—':ad(g.avg)+'%')+'</b></span>'+
        '<span class="clsNum">أعلى: <b>'+(g.best===null?'—':ad(g.best)+'%')+'</b></span>'+
        '<span class="clsNum">آخر: <b>'+(g.last||'—')+'</b></span>'+
        weak+
        '<span style="display:flex;gap:6px;margin-inline-start:auto">'+
        '<button class="btn p sm" data-test="'+s.id+'" data-cls="'+c.id+'">▶ اختبره</button>'+
        '<button class="btn g sm" data-delstu="'+s.id+'" data-cls="'+c.id+'">حذف</button></span></div>';
    }).join(''):'<div class="clsRow"><span class="clsNum">مفيش طلبة في الفصل ده لسه.</span></div>';
    return '<div class="clsCard"><div class="clsTop"><div><div class="clsName">'+libEsc(c.name)+'</div>'+
      '<div class="clsMeta">اتعمل '+libEsc(ad(c.created||''))+' · '+ad(stus.length)+' طالب · متوسط الفصل: '+(avgAll===null?'—':ad(avgAll)+'%')+'</div></div>'+
      '<button class="btn g sm" data-delcls="'+c.id+'">حذف الفصل</button></div>'+
      rows+
      '<div class="clsAddRow"><input data-sname="'+c.id+'" placeholder="اسم الطالب الجديد" autocomplete="off"><button class="btn p sm" data-addstu="'+c.id+'">+ ضيف طالب</button></div></div>';
  }).join('');
  list.querySelectorAll('[data-addstu]').forEach(b=>b.onclick=()=>clsAddStudent(b.dataset.addstu));
  list.querySelectorAll('[data-delcls]').forEach(b=>b.onclick=()=>{ if(confirm('تحذف الفصل ده بكل طلبته ونتايجهم؟')) clsDelClass(b.dataset.delcls) });
  list.querySelectorAll('[data-delstu]').forEach(b=>b.onclick=()=>{ if(confirm('تحذف الطالب ده من الفصل؟')) clsDelStudent(b.dataset.cls,b.dataset.delstu) });
  list.querySelectorAll('[data-test]').forEach(b=>b.onclick=()=>{
    clsActive=b.dataset.test;
    const sel2=$('#tStudent'); if(sel2) sel2.value=b.dataset.test;
    startTeacherTest();
  });
  list.querySelectorAll('[data-sname]').forEach(inp=>inp.onkeydown=(e)=>{ if(e.key==='Enter'){ e.preventDefault(); clsAddStudent(inp.dataset.sname) } });
}
(function(){
  const a=$('#clsAdd'); if(a) a.onclick=clsAddClass;
  const n=$('#clsName'); if(n) n.onkeydown=(e)=>{ if(e.key==='Enter'){ e.preventDefault(); clsAddClass() } };
  const sel=$('#tStudent'); if(sel) sel.onchange=()=>{ clsActive=sel.value||null; };
  const ex=$('#clsExport'); if(ex) ex.onclick=()=>{
    const txt=JSON.stringify(clsAll(),null,2);
    $('#clsIo').value=txt;
    try{
      const blob=new Blob([txt],{type:'application/json'});
      const u=document.createElement('a'); u.href=URL.createObjectURL(blob); u.download='isharti-classes.json';
      document.body.appendChild(u); u.click(); u.remove();
      $('#clsIoSt').textContent='اتصدّر '+clsAll().length+' فصل — الملف نزل على جهازك.';
    }catch(e){ $('#clsIoSt').textContent='التصدير في الصندوق تحت — انسخه.'; }
  };
  const im=$('#clsImportBtn'); if(im) im.onclick=()=>{
    const st=$('#clsIoSt');
    try{
      const data=JSON.parse($('#clsIo').value);
      if(!Array.isArray(data)) throw new Error('لازم تكون قائمة فصول');
      const all=clsAll();
      data.forEach(c=>{
        if(!c||!c.name) return;
        const ex2=all.find(x=>x.id===c.id)||all.find(x=>x.name===c.name);
        if(ex2){
          (c.students||[]).forEach(s=>{
            ex2.students=ex2.students||[];
            const es=ex2.students.find(y=>y.id===s.id)||ex2.students.find(y=>y.name===s.name);
            if(es){ es.results=(es.results||[]).concat((s.results||[]).filter(r=>!(es.results||[]).some(q=>q.date===r.date&&q.total===r.total&&q.correct===r.correct))) }
            else ex2.students.push(s);
          });
        } else all.push(c);
      });
      clsSave(all); clsRender();
      st.textContent='اتضمّن '+data.length+' فصل — الأسماء المتكررة اتدمجت مش اتكررت.';
    }catch(e){ st.innerHTML='<b style="color:var(--bad)">ملف مش مفهوم</b> — '+libEsc(e.message||'') }
  };
})();

/* ===== teacher mode ===== */
let tSel=new Set(['ا','ب','ت','ث','ج','ح']), tMode='mcq', tCount=5, tState=null;
function renderTeacherChips(){
  const box=$('#tChips'); if(!box) return; box.innerHTML='';
  L.concat(EXTRA).forEach(o=>{
    const b=document.createElement('button'); b.textContent=o.c;
    if(tSel.has(o.c)) b.classList.add('on');
    b.onclick=()=>{ if(tSel.has(o.c)) tSel.delete(o.c); else tSel.add(o.c); b.classList.toggle('on'); updTeacherHint(); };
    box.appendChild(b);
  });
}
function updTeacherHint(){
  const el=$('#tHint'); if(!el) return;
  el.innerHTML='المختار: <b>'+tSel.size+'</b> إشارة · '+(tMode==='mcq'?'اختيار من متعدد':'الطالب يكتب')+' · '+tCount+' أسئلة';
  const s=$('#tStart'); if(s) s.disabled=tSel.size<2;
}
$('#tAll').onclick=()=>{ L.concat(EXTRA).forEach(o=>tSel.add(o.c)); renderTeacherChips(); updTeacherHint(); };
$('#tNone').onclick=()=>{ tSel.clear(); renderTeacherChips(); updTeacherHint(); };
$('#tFirst').onclick=()=>{ tSel=new Set(['ا','ب','ت','ث','ج','ح']); renderTeacherChips(); updTeacherHint(); };
$('#tNums').onclick=()=>{ tSel=new Set(NUM.map(o=>o.c)); renderTeacherChips(); updTeacherHint(); };
$$('#tMode button').forEach(b=>b.onclick=()=>{ tMode=b.dataset.m; $$('#tMode button').forEach(x=>x.classList.toggle('on',x===b)); updTeacherHint(); });
$$('#tCount button').forEach(b=>b.onclick=()=>{ tCount=+b.dataset.n; $$('#tCount button').forEach(x=>x.classList.toggle('on',x===b)); updTeacherHint(); });
$('#tStart').onclick=startTeacherTest;
function tPool(){ const items=[...tSel].map(c=>ITEM_BY_C[c]).filter(Boolean); return items.length>=4?items:L.concat(NUM); }
function startTeacherTest(){
  const items=[...tSel].map(c=>ITEM_BY_C[c]).filter(Boolean);
  if(items.length<2) return;
  const qs=items.slice().sort(()=>Math.random()-.5).slice(0,Math.min(tCount,items.length));
  tState={qs:qs,i:0,res:[],mode:tMode,student:clsActive};
  $('#tRun').style.display='block';
  drawTeacher();
  try{ $('#tRun').scrollIntoView({behavior:'smooth',block:'start'}) }catch(e){}
}
function drawTeacher(){
  const st=tState, run=$('#tRun');
  if(!st) return;
  if(st.i>=st.qs.length) return drawTeacherSummary();
  const cur=st.qs[st.i];
  const right=st.res.filter(r=>r.ok).length, wrong=st.res.length-right;
  run.innerHTML='<div class="q-card"><div style="font-size:12.5px;color:var(--dim);font-weight:700">سؤال '+ad(st.i+1)+' من '+ad(st.qs.length)+' · '+(st.mode==='mcq'?'اختار الحرف':'اكتب الحرف')+'</div>'+
    '<img src="'+IMG(cur.f)+'" alt="إشارة"><div class="q-msg" id="tMsg">—</div><div id="tInner"></div>'+
    '<div class="q-score"><span>صح: <b>'+right+'</b></span><span>غلط: <b>'+wrong+'</b></span></div></div>'+
    '<div class="tboard">'+st.qs.map((q,k)=>{const r=st.res[k];return '<div class="'+(r?(r.ok?'ok':'bad'):'pend')+'">'+q.c+'</div>';}).join('')+'</div>';
  const inner=$('#tInner');
  const answer=(val)=>{
    const ok=(val===cur.c);
    st.res.push({c:cur.c,val:val,ok:ok});
    statHit(cur.c,ok); if(ok) revOk(cur.c); else revAdd(cur.c);
    const m=$('#tMsg'); if(m) m.innerHTML=ok?'<span style="color:var(--ok)">صح ✓</span>':'<span style="color:var(--bad)">غلط ✗</span> — الصح: <b>'+cur.c+'</b>';
    setTimeout(()=>{ st.i++; drawTeacher(); },850);
  };
  if(st.mode==='mcq'){
    const pool=tPool(), opts=new Set([cur.c]); let g=0;
    while(opts.size<4&&g++<200) opts.add(pool[Math.floor(Math.random()*pool.length)].c);
    const box=document.createElement('div'); box.className='q-opts';
    [...opts].sort(()=>Math.random()-.5).forEach(c=>{
      const b=document.createElement('button'); b.className='opt'; b.textContent=c;
      b.onclick=()=>{ [...box.children].forEach(x=>x.disabled=true); answer(c); };
      box.appendChild(b);
    });
    inner.appendChild(box);
  } else {
    const row=document.createElement('div'); row.className='ansrow';
    row.innerHTML='<input id="tAns" dir="rtl" autocomplete="off" placeholder="اكتب الإجابة"><button class="btn p sm" id="tGo">تأكيد</button>';
    const keys=document.createElement('div'); keys.className='keypad';
    const go=()=>{ const v=norm($('#tAns').value); if(!v) return; row.querySelectorAll('button').forEach(x=>x.disabled=true); keys.querySelectorAll('button').forEach(x=>x.disabled=true); answer(v); };
    L.map(o=>o.c).concat(['ى','ة']).concat(NUM.map(o=>o.c)).forEach(c=>{
      const b=document.createElement('button'); b.textContent=c; b.onclick=()=>{ $('#tAns').value=c; go(); }; keys.appendChild(b);
    });
    row.querySelector('#tGo').onclick=go;
    inner.appendChild(row); inner.appendChild(keys);
  }
}
function drawTeacherSummary(){
  const st=tState, run=$('#tRun');
  const right=st.res.filter(r=>r.ok).length, pct=Math.round(right/st.res.length*100);
  run.innerHTML='<div class="q-card"><div class="tsum"><div style="font-size:20px;font-weight:800;color:var(--dim)">'+(pct>=80?'نتيجة ممتازة':(pct>=50?'نتيجة كويسة':'محتاج تدريب'))+'</div><b>'+right+' من '+st.res.length+'</b><p style="color:var(--dim);font-size:14px;margin-top:4px">'+pct+'% صح</p></div>'+
    '<div class="tboard">'+st.res.map(r=>'<div class="'+(r.ok?'ok':'bad')+'">'+r.c+(r.ok?'':'<small style="display:block;font-size:9px;opacity:.8">'+r.val+'</small>')+'</div>').join('')+'</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:16px"><button class="btn p sm" id="tAgain">↻ اختبار جديد</button><button class="btn g sm" onclick="window.print()">🖨️ اطبع النتيجة</button></div></div>';
  const rec=clsRecord(st);
  if(rec){
    const card=run.querySelector('.q-card');
    if(card){ const d=document.createElement('div'); d.className='clsSaved'; d.textContent='النتيجة اتحفظت في سجل '+rec.name+' — '+rec.right+' من '+rec.total; card.appendChild(d) }
  }
  $('#tAgain').onclick=startTeacherTest;
}


/* ===== progress report ===== */
function renderReport(){
  const el=$('#reportBody'); if(!el) return;
  const doneN=Object.keys(PATH.done||{}).filter(k=>PATH.done[k]).length;
  const learnedN=learned.filter(c=>ITEM_BY_C[c]).length;
  const modeNames={letters:'حروف',numbers:'أرقام',mixed:'مختلط',words:'كلمات',recall:'استرجاع',timed:'مؤقّت',daily:'تحدّي اليوم'};
  const bests=Object.keys(BEST).filter(k=>BEST[k]).map(k=>'<li>'+modeNames[k]+': <b>'+(BEST[k])+'</b></li>').join('')||'<li>لسه مفيش نتائج محفوظة.</li>';
  const seen=Object.keys(STATS).filter(c=>ITEM_BY_C[c]).map(c=>({c:c,r:STATS[c].r,w:STATS[c].w,a:statAcc(c)}));
  seen.sort((x,y)=>x.a-y.a);
  const letterRows=seen.map(o=>'<tr><td style="font-size:18px;font-weight:800">'+o.c+'</td><td>'+o.r+'</td><td>'+o.w+'</td><td style="font-weight:800;color:'+(o.a>=0.85?'var(--ok)':(o.a>=0.6?'var(--gold)':'var(--bad)'))+'">'+Math.round(o.a*100)+'%</td></tr>').join('');
  const daily=LS.get('isharti_daily_v1',{});
  const days=Object.keys(daily).sort().reverse().slice(0,14);
  const dayRows=days.map(d=>'<tr><td>'+d+'</td><td style="font-weight:800">'+daily[d]+' من 10</td></tr>').join('');
  const dateStr=new Date().toLocaleDateString('ar-EG',{year:'numeric',month:'long',day:'numeric'});
  el.innerHTML=
   '<h3>ملخّص</h3>'+
   '<table><tr><th>البند</th><th>الحالة</th></tr>'+
   '<tr><td>التاريخ</td><td>'+dateStr+'</td></tr>'+
   '<tr><td>المستويات المكتملة</td><td><b>'+doneN+'</b> من '+LEVELS.length+'</td></tr>'+
   '<tr><td>إشارات متعلّمة</td><td><b>'+learnedN+'</b> من '+(L.length+EXTRA.length)+'</td></tr>'+
   '<tr><td>حروف اتدربت عليها</td><td><b>'+seen.length+'</b></td></tr>'+
   '<tr><td>عناصر في قائمة المراجعة</td><td><b>'+Object.keys(REV).length+'</b></td></tr>'+
   '</table>'+
   '<h3>أفضل نتائجك</h3><ul>'+bests+'</ul>'+
   '<h3>دقة كل حرف</h3>'+
   (seen.length?'<table><tr><th>الحرف</th><th>صح</th><th>غلط</th><th>النسبة</th></tr>'+letterRows+'</table>':'<p>لسه مفيش بيانات كفاية. ابدأ أي تمرين أو المستوى الأول.</p>')+
   '<h3>تحدّي اليوم</h3>'+
   (days.length?'<table><tr><th>اليوم</th><th>النتيجة</th></tr>'+dayRows+'</table>':'<p>لسه ما عملتش تحدّي اليوم.</p>')+
   '<p class="cite" style="margin-top:16px">إشارتي — من تطوير M ashraf & A emad · الصور: CC BY 4.0 (Ben Haj Amor et al. 2023 · Latif et al. 2019)</p>';
}

/* ===== install / offline ===== */
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installEvt=e; const b=$('#installBar'); if(b) b.classList.add('on'); });
$('#installBtn').onclick=async()=>{ if(!installEvt) return; installEvt.prompt(); try{ await installEvt.userChoice }catch(e){} installEvt=null; $('#installBar').classList.remove('on'); };
function updOnline(){ const b=$('#offBadge'); if(b) b.classList.toggle('on',!navigator.onLine); }
window.addEventListener('online',updOnline); window.addEventListener('offline',updOnline); updOnline();
if('serviceWorker' in navigator && location.protocol==='https:'){
  window.addEventListener('load',()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); });
}


/* ===== similar letters ===== */
const SIM=[['ب','ت','ث'],['ج','ح','خ'],['د','ذ'],['ر','ز'],['س','ش'],['ص','ض'],['ط','ظ'],['ع','غ'],['ف','ق'],['م','ن'],['ه','ة'],['و','ى'],['ل','لا'],['ك','ل']];
const LEVEL_TIPS={
 1:'أول حروف بتتشابه: ب · ت · ث — نفس شكل الإيد تقريبًا والفرق في عدد النقط. ركّز على الصور واحدة واحدة.',
 2:'خ · د · ذ · ر · ز · س: الحروف دي بتتشابه في مجموعات. ذ و ز بيتلخبطوا كتير — بص على اتجاه الإيد.',
 3:'الحروف الثقيلة (ص · ض · ط · ظ · ع) شكلها أوسع وبتحتاج الإيد تلف. خد وقتك في الدرس.',
 4:'غ · ف · ق · ك · ل · م: ق و ف بيتشابهوا — الفرق في وضع الصباع.',
 5:'ن · ه · و · ي · ى · ة: آخر مستوى حروف. ى و ة شكلهم قريب — افتكر إن ة بتقفل الكلمة.',
 6:'أرقام ٠ لـ ٥: الصفر سهل، والباقي بيتشابه في عدد الصوابع المفرودة.',
 7:'أرقام ٦ لـ ١٠: هنا بنعدّ بطريقة مختلفة — بص على الفيديو في قسم المصادر لو اتلخبطت.'
};
function renderDash(){
  const el1=$('#dStreak'); if(!el1) return;
  const doneN=Object.keys(PATH.done||{}).filter(k=>PATH.done[k]).length;
  const next=LEVELS.find(l=>!PATH.done[l.id]&&lvlUnlocked(l.id))||null;
  const st=LS.get('isharti_streak_v1',{n:0});
  el1.textContent=ad(st.n);
  $('#dLevels').textContent=ad(doneN)+' من '+ad(LEVELS.length);
  $('#dLearned').textContent=ad(learned.filter(c=>ITEM_BY_C[c]).length)+' من '+ad(L.length+EXTRA.length);
  const b=$('#dCont');
  if(!next){ b.textContent='راجع المستويات ←'; b.onclick=()=>show('path'); }
  else { b.textContent='كمّل المستوى '+next.id+' ←'; b.onclick=()=>{ show('path'); openLevel(next.id); }; }
}

/* ===== theme ===== */
const ICON_MOON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
const ICON_SUN='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';
function setTheme(t){
  document.documentElement.setAttribute('data-theme',t);
  try{ localStorage.setItem('isharti_theme',t) }catch(e){}
  const b=$('#themeBtn'); if(b){ b.innerHTML=(t==='light'?ICON_MOON:ICON_SUN); b.setAttribute('aria-label',t==='light'?'الوضع الليلي':'الوضع النهاري'); b.setAttribute('title',t==='light'?'الوضع الليلي':'الوضع النهاري'); }
}
$('#themeBtn').onclick=()=>setTheme(document.documentElement.getAttribute('data-theme')==='light'?'dark':'light');
setTheme(document.documentElement.getAttribute('data-theme')||'light');

/* ===== library: signs + source + review status ===== */
const LIB_SOURCES={
  arasl:{n:'ArASL/EMG — Fig. 1 (الأبجدية الموحّدة + الأرقام)',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10661691/',l:'CC BY 4.0'},
  arasl2:{n:'ArASL — Fig. 1 (ى · ة · ال · لا)',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6661066/',l:'CC BY 4.0'}
};
const LIB_IMPORT='isharti_signs_import', LIB_REVIEWS='isharti_sign_reviews';
const WORD_SIGNS=[
  {id:"wrd-club",kind:"word",ar:"نادي",name:"club",video:"videos/club.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-father",kind:"word",ar:"أب",name:"father",video:"videos/father.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-fine",kind:"word",ar:"بخير",name:"fine",video:"videos/fine.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-help",kind:"word",ar:"مساعدة",name:"help",video:"videos/help.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-hospital",kind:"word",ar:"مستشفى",name:"hospital",video:"videos/hospital.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-howareyou",kind:"word",ar:"إزيك",name:"howareyou",video:"videos/howareyou.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-learn",kind:"word",ar:"أتعلم",name:"learn",video:"videos/learn.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-love",kind:"word",ar:"حب",name:"love",video:"videos/love.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-mother",kind:"word",ar:"أم",name:"mother",video:"videos/mother.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-need",kind:"word",ar:"محتاج",name:"need",video:"videos/need.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-school",kind:"word",ar:"مدرسة",name:"school",video:"videos/school.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-sorry",kind:"word",ar:"آسف",name:"sorry",video:"videos/sorry.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-thanks",kind:"word",ar:"شكرًا",name:"thanks",video:"videos/thanks.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-whatisyourname",kind:"word",ar:"اسمك إيه",name:"whatisyourname",video:"videos/whatisyourname.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}},
  {id:"wrd-where",kind:"word",ar:"فين",name:"where",video:"videos/where.mp4",source:{name:"Kaggle — Arabic Sign Language (ArSL) for Words (Eslam Ezzat)",url:"https://www.kaggle.com/datasets/eslamezzat/arabic-sign-language-arsl-for-words-videos",license:"CC0 1.0"}}
];

/* ===== word-aware translate (batch 10) ===== */
let WORD_MODE=false;
const WORD_LOOKUP=(()=>{const m={};WORD_SIGNS.forEach(w=>{m[norm(w.ar)]=w;});return m;})();
function wVariants(w){
  const out=[w];
  const s1=w.replace(/^[وفبلك]/,'');
  if(s1!==w && s1) out.push(s1);
  const base=out.slice();
  base.forEach(v=>{ if(v.indexOf('ال')===0 && v.length>3) out.push(v.slice(2)); });
  return out;
}
function cleanWord(w){ return String(w||'').replace(/[^\u0621-\u064Aa-zA-Z0-9]/g,''); }
function wordHit(wd){
  const c=wVariants(cleanWord(wd));
  for(const v of c){ if(WORD_LOOKUP[v]) return WORD_LOOKUP[v]; }
  return null;
}
function buildStripWords(txt){
  const st=$('#strip'); if(!st) return 0;
  st.innerHTML='';
  const words=txt.split(' ').filter(Boolean);
  let hit=0, tot=0;
  for(let wi=0; wi<words.length; wi++){
    const wd=words[wi];
    tot++;
    let hw=null;
    if(wi+1<words.length){ const two=WORD_LOOKUP[cleanWord(wd)+' '+cleanWord(words[wi+1])]; if(two){ hw=two; wi++; } }
    if(!hw) hw=wordHit(wd);
    if(hw){
      hit++;
      const d=document.createElement('div'); d.className='play wordcard'; d.dataset.vid=hw.video;
      d.innerHTML='<video muted playsinline preload="none" data-src="'+hw.video+'"></video><span>'+hw.ar+'</span><div class="sl">إشارة الكلمة</div>';
      st.appendChild(d);
      continue;
    }
    for(const ch of wd){
      if(!MAP[ch] && !/[\u0621-\u064A0-9]/.test(ch)){ continue; }
      const o=MAP[ch];
      const d=document.createElement('div'); d.className='play';
      if(o){ d.innerHTML=`<img src="${IMG(o.f)}" alt="إشارة ${o.c}"><span>${o.c}</span><div class="sl">${o.n}</div>`; }
      else{ d.innerHTML=`<div class="box">مش متوفر بعد</div><span>${ch}</span><div class="sl">مش في الأبجدية</div>`; }
      st.appendChild(d);
    }
  }
  const info=$('#wmInfo');
  if(info) info.textContent = tot ? (hit ? (hit+' من '+tot+' كلمة ليها إشارة موثّقة — الباقي بيتّهجى حرف حرف.') : 'مفيش كلمة هنا ليها إشارة موثّقة — كله بيتّهجى حرف حرف.') : '';
  return 0;
}
(function(){
  const buildStripLetters=buildStrip, runStripLetters=runStrip;
  buildStrip=function(){ if(WORD_MODE) return buildStripWords(norm($('#ta').value)); return buildStripLetters(); };
  runStrip=function(){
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
      $$('.play.act').forEach(e=>{e.classList.remove('act'); const v=e.querySelector('video'); if(v){try{v.pause();}catch(_){}}});
      const el=items[i]; if(!el) return;
      el.classList.add('act');
      el.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
      const v=el.querySelector('video');
      let wait=+$('#speed').value;
      if(v){
        try{ if(!v.getAttribute('src')&&v.dataset.src){ v.src=v.dataset.src; } v.currentTime=0; const pr=v.play(); if(pr&&pr.catch) pr.catch(()=>{}); }catch(e){}
        const dur=(v.duration&&isFinite(v.duration))?v.duration*1000:2000;
        wait=Math.max(900,Math.min(dur+400,6000));
      }
      i++;
      if(i<items.length) timer=setTimeout(step,wait);
      else if(loopOn){ i=0; timer=setTimeout(step,400); }
      else playing=false;
    };
    step();
  };
  const pb=$('#playBtn'); if(pb) pb.onclick=runStrip;
  const wb=$('#wmBtn');
  if(wb) wb.onclick=()=>{
    WORD_MODE=!WORD_MODE;
    wb.innerHTML = WORD_MODE ? 'حرف حرف' : '<span class="wm-new">جديد</span>كلمة كلمة';
    wb.classList.toggle('p',WORD_MODE); wb.classList.toggle('g',!WORD_MODE);
    stopPlay(); buildStrip();
    if(!WORD_MODE){ const info=$('#wmInfo'); if(info) info.textContent=''; }
  };
})();
const KIND_AR={letter:'حرف',number:'رقم',word:'كلمة',phrase:'جملة'};
function libEsc(v){return String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function libBase(){
  const out=[];
  L.forEach(o=>out.push({id:'ltr-'+o.c,kind:'letter',ar:o.c,name:o.n,f:o.f,src:'arasl'}));
  EXTRA.forEach(o=>out.push({id:'ltr-'+o.c,kind:'letter',ar:o.c,name:o.n,f:o.f,src:'arasl2'}));
  NUM.forEach(o=>out.push({id:'num-'+o.c,kind:'number',ar:o.c,name:o.n,f:o.f,src:'arasl'}));
  WORD_SIGNS.forEach(o=>out.push(o));
  return out;
}
function libImported(){const a=LS.get(LIB_IMPORT,[]);return Array.isArray(a)?a.filter(x=>x&&x.ar):[]}
function libAll(){return libBase().concat(libImported())}
function libRevs(){const r=LS.get(LIB_REVIEWS,{});return (r&&typeof r==='object'&&!Array.isArray(r))?r:{}}
function libStatus(e){
  const r=libRevs()[e.id];
  if(r&&r.status==='verified') return 'verified';
  if(r&&r.status==='rejected') return 'rejected';
  return 'pending';
}
let libKind='all', libStatFilter='all';
function lzv(src,extra){
  return '<div class="lzv" data-lzv="'+libEsc(src)+'"'+(extra?' style="'+extra+'"':'')+'>'+
    '<span class="lzvPlay">▶</span><span class="lzvTxt">دوس تشوف الإشارة</span></div>';
}
document.addEventListener('click',function(e){
  const box=e.target.closest?e.target.closest('[data-lzv]'):null; if(!box) return;
  if(box.dataset.loaded) return;
  const src=box.getAttribute('data-lzv'); if(!src) return;
  box.dataset.loaded='1';
  const v=document.createElement('video');
  v.src=src; v.muted=true; v.playsInline=true; v.loop=true; v.controls=true; v.autoplay=true; v.preload='auto';
  v.style.cssText='width:100%;height:auto;border-radius:12px;background:#000;display:block';
  box.innerHTML=''; box.appendChild(v);
  try{ const pr=v.play(); if(pr&&pr.catch) pr.catch(()=>{}); }catch(_){}
},true);

function libCardHTML(e){
  const st=libStatus(e), rv=libRevs()[e.id]||{};
  const src=LIB_SOURCES[e.src]||((e.source&&e.source.name)?{n:e.source.name,u:e.source.url,l:e.source.license}:null);
  const media=e.video
    ? lzv(e.video)
    : (e.f?'<img src="'+IMG(e.f)+'" alt="إشارة '+libEsc(e.ar)+'" loading="lazy" decoding="async">':'<div class="libnone">مش متوفر بعد</div>');
  const badge=st==='verified'?'<span class="bstat ok">موثّقة ✓</span>':(st==='rejected'?'<span class="bstat no">مرفوضة</span>':'<span class="bstat pending">بانتظار مراجعة</span>');
  const srcLine=src?('<div class="libsrc">المصدر: '+(src.u?'<a href="'+libEsc(src.u)+'" target="_blank" rel="noopener">'+libEsc(src.n)+'</a>':libEsc(src.n))+(src.l?' · '+libEsc(src.l):'')+'</div>'):'<div class="libsrc">المصدر: مش متسجل — الإشارة مش بتتحسب موثّقة</div>';
  const revLine=st==='verified'?('<div class="librev">راجعها: '+libEsc(rv.reviewer||'—')+' · '+libEsc(ad(rv.date||'—'))+'</div>'):'';
  const noteLine=rv.note?('<div class="libsrc">ملاحظة المراجع: '+libEsc(rv.note)+'</div>'):'';
  return '<article class="libcard"><div class="libmedia">'+media+'</div>'+badge+'<div class="libtitle">'+libEsc(e.ar)+'</div><div class="libsub">'+KIND_AR[e.kind]+(e.name?' · '+libEsc(e.name):'')+'</div>'+srcLine+revLine+noteLine+'</article>';
}
function renderLibrary(){
  const grid=$('#libGrid'); if(!grid) return;
  const all=libAll();
  const ver=all.filter(e=>libStatus(e)==='verified').length, pen=all.filter(e=>libStatus(e)==='pending').length, rej=all.filter(e=>libStatus(e)==='rejected').length;
  const words=all.filter(e=>e.kind==='word'||e.kind==='phrase').length;
  const c=$('#libCounts');
  if(c) c.innerHTML='<span><b>'+all.length+'</b> إشارة في المكتبة</span><span><b>'+ver+'</b> موثّقة بمراجعة بشرية</span><span><b>'+pen+'</b> بانتظار مراجعة</span>'+(rej?'<span><b>'+rej+'</b> مرفوضة</span>':'')+'<span><b>'+words+'</b> كلمة/جملة بمصدر مفتوح</span>';
  let list=all.filter(e=>libKind==='all'||e.kind===libKind);
  if(libStatFilter!=='all') list=list.filter(e=>libStatus(e)===libStatFilter);
  let html=list.map(libCardHTML).join('');
  if(!list.length){
    html=(libKind==='word'||libKind==='phrase')
      ? '<div class="libempty">مفيش '+(libKind==='word'?'كلمات':'جمل')+' مطابقة للفلتر ده. أي إشارة جديدة بتبدأ «بانتظار مراجعة» لحد ما مراجع بشري يوافق.</div>'
      : '<div class="libempty">مفيش إشارات مطابقة للفلتر ده.</div>';
  }
  grid.innerHTML=html;
  $$('#libTabs button').forEach(b=>b.classList.toggle('on',b.dataset.lk===libKind));
  $$('#libStat button').forEach(b=>b.classList.toggle('on',b.dataset.ls===libStatFilter));
}
$$('#libTabs button').forEach(b=>b.onclick=()=>{libKind=b.dataset.lk;renderLibrary()});
$$('#libStat button').forEach(b=>b.onclick=()=>{libStatFilter=b.dataset.ls;renderLibrary()});
function libImport(){
  const ta=$('#libImportTa'), st=$('#libImportSt'); if(!ta||!st) return;
  let arr;
  try{ arr=JSON.parse(ta.value) }catch(e){ st.innerHTML='<b style="color:var(--bad)">JSON مش مقروء</b> — اتأكد إنه مصفوفة []'; return }
  if(!Array.isArray(arr)){ st.innerHTML='<b style="color:var(--bad)">لازم مصفوفة JSON</b>'; return }
  const clean=arr.filter(x=>x&&x.ar&&(x.kind==='word'||x.kind==='phrase')).map((x,i)=>({
    id:'imp-'+String(x.id||'').replace(/[^\w-]/g,'').slice(0,24)+(String(x.id||'')?'':Date.now().toString(36)+i),
    kind:x.kind, ar:String(x.ar).slice(0,80), name:String(x.name||'').slice(0,60),
    video:String(x.video||'').slice(0,300), poster:String(x.poster||'').slice(0,300),
    source:{name:String((x.source&&x.source.name)||'').slice(0,120),url:String((x.source&&x.source.url)||'').slice(0,300),license:String((x.source&&x.source.license)||'').slice(0,60)}
  }));
  if(!clean.length){ st.innerHTML='مفيش عناصر صالحة — كل عنصر لازم فيه <code>ar</code> و<code>kind</code> = word أو phrase.'; return }
  LS.set(LIB_IMPORT,clean); renderLibrary();
  st.innerHTML='اتستورد <b>'+clean.length+'</b> إشارة، وكلها <b>بانتظار مراجعة</b> لحد ما مراجع يوافق.';
}
(function(){
  const b=$('#libImportBtn'); if(b) b.onclick=libImport;
  const c=$('#libClearBtn'); if(c) c.onclick=()=>{LS.set(LIB_IMPORT,[]);renderLibrary();const st=$('#libImportSt');if(st)st.textContent='اتمسح المستورد.'};
})();

/* ===== review panel ===== */
const REV_SESSION='isharti_reviewer';
let revFilter='pending';
function revSession(){const s=LS.get(REV_SESSION,null);return (s&&s.name)?s:null}
function revToday(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function revSignIn(){
  const n=($('#revName').value||'').trim(), r=($('#revRole').value||'').trim();
  if(n.length<2){ $('#revGateSt').innerHTML='<b style="color:var(--bad)">اكتب اسمك</b> — القرار لازم يكون منسوب لشخص.'; return }
  LS.set(REV_SESSION,{name:n.slice(0,60),role:r,since:revToday()});
  revRender();
}
function revSignOut(){ localStorage.removeItem(REV_SESSION); revRender(); }
function revDecide(id,status,note){
  const s=revSession(); if(!s) return;
  const all=libRevs();
  const prev=all[id]||{};
  all[id]={status:status,reviewer:s.name,role:s.role,date:revToday(),note:(note!==undefined?note:(prev.note||''))};
  LS.set(LIB_REVIEWS,all); revRender(); renderLibrary();
}
function revNoteOnly(id){
  const s=revSession(); if(!s) return;
  const el=document.querySelector('[data-note="'+id+'"]'); const note=el?el.value.trim():'';
  const all=libRevs(); const prev=all[id]||{};
  all[id]={status:prev.status||'pending',reviewer:prev.reviewer||s.name,role:prev.role||s.role,date:prev.date||revToday(),note:note.slice(0,300)};
  LS.set(LIB_REVIEWS,all); revRender(); renderLibrary();
}
function revUndo(id){
  const all=libRevs(); delete all[id]; LS.set(LIB_REVIEWS,all); revRender(); renderLibrary();
}
function revItemHTML(e){
  const rv=libRevs()[e.id]||{};
  const src=LIB_SOURCES[e.src]||((e.source&&e.source.name)?{n:e.source.name,u:e.source.url,l:e.source.license}:null);
  const media=e.video?(lzv(e.video)):(e.f?'<img src="'+IMG(e.f)+'" alt="" loading="lazy" decoding="async">':'<span style="font-size:12px;color:var(--dim)">مش متوفر</span>');
  const srcTxt=src?('المصدر: '+libEsc(src.n)+(src.l?' · '+libEsc(src.l):'')):'المصدر: مش متسجل';
  const meta=rv.reviewer?('<div class="s">قرار: '+libEsc(rv.reviewer)+' · '+libEsc(ad(rv.date||''))+(rv.role?' · '+libEsc(rv.role):'')+'</div>'):'';
  let acts;
  if(revFilter==='pending'){
    acts='<div class="revacts"><button class="btn sm revok" data-ok="'+libEsc(e.id)+'">موافقة ✓</button><button class="btn sm revno" data-no="'+libEsc(e.id)+'">رفض ✗</button><button class="btn g sm" data-note-save="'+libEsc(e.id)+'">احفظ الملاحظة</button></div>';
  } else {
    acts='<div class="revacts"><button class="btn g sm" data-undo="'+libEsc(e.id)+'">رجّع للمعلّقة</button></div>';
  }
  return '<div class="revitem"><div class="m">'+media+'</div><div class="b"><div class="t">'+libEsc(e.ar)+'</div><div class="s">'+KIND_AR[e.kind]+(e.name?' · '+libEsc(e.name):'')+' · '+srcTxt+'</div>'+meta+
    '<textarea class="revnote" data-note="'+libEsc(e.id)+'" placeholder="ملاحظة على الإشارة (اختياري)">'+libEsc(rv.note||'')+'</textarea>'+acts+'</div></div>';
}
function revRender(){
  const gate=$('#revGate'), panel=$('#revPanel'); if(!gate||!panel) return;
  const s=revSession();
  gate.style.display=s?'none':'block';
  panel.style.display=s?'block':'none';
  if(!s) return;
  $('#revWho').innerHTML=libEsc(s.name)+'<small>'+libEsc(s.role)+' · من '+libEsc(ad(s.since))+'</small>';
  const all=libAll();
  const pen=all.filter(e=>libStatus(e)==='pending').length, ver=all.filter(e=>libStatus(e)==='verified').length, rej=all.filter(e=>libStatus(e)==='rejected').length;
  $('#revCounts').innerHTML='<span><b>'+pen+'</b> معلّقة</span><span><b>'+ver+'</b> موثّقة</span><span><b>'+rej+'</b> مرفوضة</span>';
  $$('#revTabs button').forEach(b=>b.classList.toggle('on',b.dataset.rs===revFilter));
  const list=all.filter(e=>libStatus(e)===revFilter);
  const box=$('#revList');
  if(!list.length){
    box.innerHTML='<div class="libempty">'+(revFilter==='pending'?'مفيش إشارات معلّقة دلوقتي.':'مفيش قرارات في الحالة دي لسه.')+'</div>';
    return;
  }
  box.innerHTML=list.map(revItemHTML).join('');
  box.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>revDecide(b.dataset.ok,'verified'));
  box.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>revDecide(b.dataset.no,'rejected'));
  box.querySelectorAll('[data-note-save]').forEach(b=>b.onclick=()=>revNoteOnly(b.dataset.noteSave));
  box.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>revUndo(b.dataset.undo));
}
$$('#revTabs button').forEach(b=>b.onclick=()=>{revFilter=b.dataset.rs;revRender()});
(function(){
  const st=$('#revStart'); if(st) st.onclick=revSignIn;
  const out=$('#revOut'); if(out) out.onclick=revSignOut;
  const ex=$('#revExport'); if(ex) ex.onclick=()=>{
    const txt=JSON.stringify(libRevs(),null,2);
    $('#revIo').value=txt;
    try{
      const blob=new Blob([txt],{type:'application/json'});
      const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='isharti-reviews.json';
      document.body.appendChild(a); a.click(); a.remove();
      $('#revIoSt').textContent='اتصدّر '+Object.keys(libRevs()).length+' قرار — الملف نزل على جهازك.';
    }catch(e){ $('#revIoSt').textContent='التصدير في الصندوق تحت — انسخه.'; }
  };
  const im=$('#revImportBtn'); if(im) im.onclick=()=>{
    let obj; try{ obj=JSON.parse($('#revIo').value) }catch(e){ $('#revIoSt').innerHTML='<b style="color:var(--bad)">JSON مش مقروء</b>'; return }
    if(!obj||typeof obj!=='object'||Array.isArray(obj)){ $('#revIoSt').innerHTML='<b style="color:var(--bad)">لازم كائن JSON</b>'; return }
    const all=libRevs(); let n=0;
    Object.keys(obj).forEach(k=>{const v=obj[k]; if(v&&(v.status==='verified'||v.status==='rejected'||v.status==='pending')&&v.reviewer){all[k]=v;n++}});
    LS.set(LIB_REVIEWS,all); revRender(); renderLibrary();
    $('#revIoSt').textContent='اتضاف '+n+' قرار مراجعة.';
  };
})();

updBest(); updRev(); updStreak(); renderPath(); buildWords(); renderStrength(); renderDaily(); renderTeacherChips(); updTeacherHint(); clsRender(); gmBest();

/* ===== word learning path ===== */
const WP_KEY='isharti_words_learned';
let wordQuizPool=null;
function wpLearned(){const o=LS.get(WP_KEY,{});return (o&&typeof o==='object')?o:{}}
function wpSet(id,on){const o=wpLearned(); if(on) o[id]=1; else delete o[id]; LS.set(WP_KEY,o); wpRender();}
function wpRender(){
  const grid=$('#wpGrid'); if(!grid) return;
  const l=wpLearned();
  const n=WORD_SIGNS.filter(w=>l[w.id]).length;
  const fill=$('#wpFill'); if(fill) fill.style.width=Math.round(n/WORD_SIGNS.length*100)+'%';
  const c=$('#wpCount'); if(c) c.textContent=n+' من '+WORD_SIGNS.length;
  const q=$('#wpQuiz'); if(q){ q.disabled=n<4; q.textContent=n<4?'🎯 اختبرني (اتعلم ٤ كلمات الأول)':'🎯 اختبرني في اللي اتعلمته ('+n+')' }
  grid.innerHTML=WORD_SIGNS.map(w=>{
    const on=!!l[w.id];
    return '<div class="wpCard'+(on?' done':'')+'">'+lzv(w.video)+
      '<div class="wpName">'+libEsc(w.ar)+(on?'<span style="font-size:13px;color:var(--soft)">✓</span>':'')+'</div>'+
      '<div class="wpSrc">'+libEsc(w.name)+' · CC0</div>'+
      '<button class="btn '+(on?'g':'p')+' sm" data-wp="'+libEsc(w.id)+'">'+(on?'رجّعها غير متعلَّمة':'اتعلمتها ✓')+'</button></div>';
  }).join('');
  grid.querySelectorAll('[data-wp]').forEach(b=>b.onclick=()=>{ const o=wpLearned(); wpSet(b.dataset.wp,!o[b.dataset.wp]) });
  grid.querySelectorAll('video').forEach(v=>{ v.onmouseenter=()=>{ v.play().catch(()=>{}) }; v.onmouseleave=()=>{ v.pause() }; });
  const qq=$('#wpQuiz'); if(qq) qq.onclick=()=>{
    const learned=WORD_SIGNS.filter(w=>wpLearned()[w.id]);
    if(learned.length<4) return;
    wordQuizPool=learned;
    show('games');
    setTimeout(()=>{ if(typeof gm4Start==='function') gm4Start() },150);
  };
}

wpRender();

/* ===== community upload ===== */
const SUBS_KEY='isharti_submissions';
const SUPABASE={url:'',key:''};           /* يتفضى هنا لما يتربط المشروع */
const UP_MAX=8*1024*1024;
let upBlob=null, upMime='', upRecorder=null, upStream=null, upChunks=[];
function subsAll(){const a=LS.get(SUBS_KEY,[]);return Array.isArray(a)?a:[]}
function subsSave(a){LS.set(SUBS_KEY,a)}
function idbOpen(){return new Promise((res,rej)=>{const r=indexedDB.open('isharti_subs',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('videos'))r.result.createObjectStore('videos')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function idbPut(k,blob){return idbOpen().then(db=>new Promise((res,rej)=>{const t=db.transaction('videos','readwrite');t.objectStore('videos').put(blob,k);t.oncomplete=()=>res(1);t.onerror=()=>rej(t.error)}))}
function idbGet(k){return idbOpen().then(db=>new Promise((res,rej)=>{const t=db.transaction('videos','readonly');const q=t.objectStore('videos').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}))}
function idbDel(k){return idbOpen().then(db=>new Promise((res,rej)=>{const t=db.transaction('videos','readwrite');t.objectStore('videos').delete(k);t.oncomplete=()=>res(1);t.onerror=()=>rej(t.error)}))}
function upWordOptions(){
  const sel=$('#upWord'); if(!sel) return;
  let html='<option value="">— اختار كلمة من المكتبة —</option>';
  WORD_SIGNS.forEach(w=>{html+='<option value="'+libEsc(w.ar)+'">'+libEsc(w.ar)+' — '+libEsc(w.name)+'</option>'});
  html+='<option value="__new">كلمة أو جملة جديدة…</option>';
  sel.innerHTML=html;
}
function upStatusText(){
  const el=$('#upServerNote'); if(!el) return;
  const n=subsAll().length;
  if(SUPABASE.url&&SUPABASE.key){
    el.innerHTML='<b>السيرفر موصول.</b> اللي هتبعته هنا بيروح لطابور المراجعة على السيرفر مباشرة، ولسه محفوظ على جهازك كنسخة. المساهمات على الجهاز: '+n+'.';
  } else {
    el.innerHTML='<b>مهم — مفيش سيرفر لسه:</b> اللي بتحفظه هنا <b>محفوظ على جهازك بس، ولم يُرسل لأي حد</b>. عشان يوصل للمراجعة، نزّل الفيديو وابعت الملف بنفسك. أول ما السيرفر يتربط، الزرار هيبقى «ابعت للمراجعة» وهيتبعت فعليًا. المحفوظ على الجهاز: '+n+'.';
  }
}
function upRender(){
  const box=$('#upList'); if(!box) return;
  const subs=subsAll();
  upStatusText();
  if(!subs.length){ box.innerHTML='<div class="libempty">لسه مفيش مساهمات على الجهاز ده. صوّر أول إشارة فوق.</div>'; return }
  box.innerHTML=subs.map(x=>'<div class="upItem" data-id="'+libEsc(x.id)+'">'+
    '<video data-vid="'+libEsc(x.id)+'" muted playsinline preload="none"></video>'+
    '<div class="upMeta"><b>'+libEsc(x.ar)+'</b><br>'+libEsc(x.contributor)+' · '+libEsc(x.role)+' · '+libEsc(ad(x.date))+
    '<br>ترخيص: '+libEsc(x.license)+' · '+Math.round((x.size||0)/1024)+' كيلو</div>'+
    '<span class="upSt '+(x.status||'local')+'">'+(x.status==='sent'?'مُرسل — بانتظار مراجعة':(x.status==='verified'?'موثّقة ✓':(x.status==='rejected'?'مرفوضة':'محفوظ على جهازك — لم يُرسل')))+'</span>'+
    '<span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn g sm" data-dl="'+libEsc(x.id)+'">⬇ نزّل</button><button class="btn g sm" data-del="'+libEsc(x.id)+'">حذف</button></span></div>').join('');
  box.querySelectorAll('[data-vid]').forEach(async v=>{
    const b=await idbGet(v.dataset.vid); if(b) v.src=URL.createObjectURL(b);
  });
  box.querySelectorAll('[data-dl]').forEach(b=>b.onclick=async()=>{
    const x=subsAll().find(y=>y.id===b.dataset.dl); const blob=await idbGet(b.dataset.dl);
    if(!blob||!x) return;
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='isharti-'+x.id+'.webm'; a.click();
  });
  box.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
    if(!confirm('تحذف المساهمة دي من الجهاز؟')) return;
    await idbDel(b.dataset.del); subsSave(subsAll().filter(y=>y.id!==b.dataset.del)); upRender();
  });
}
function upSetBlob(blob,mime){
  if(blob.size>UP_MAX){ $('#upSt').innerHTML='<b style="color:var(--bad)">الفيديو أكبر من ٨ ميجا</b> — صوّر مقطع أقصر.'; return }
  upBlob=blob; upMime=mime||blob.type||'video/webm';
  const p=$('#upPrev'); p.style.display='block'; p.src=URL.createObjectURL(blob);
  $('#upSt').innerHTML='الفيديو جاهز — '+Math.round(blob.size/1024)+' كيلو. اكتب اسمك ووافق على الترخيص وبعدها «ابعت للمراجعة».';
}
async function upStartCam(){
  try{
    upStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:720}},audio:false});
    upChunks=[];
    const mime=(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported('video/webm;codecs=vp9'))?'video/webm;codecs=vp9':'video/webm';
    upRecorder=new MediaRecorder(upStream,{mimeType:mime});
    upRecorder.ondataavailable=e=>{ if(e.data&&e.data.size) upChunks.push(e.data) };
    upRecorder.onstop=()=>{ const b=new Blob(upChunks,{type:'video/webm'}); upSetBlob(b,'video/webm'); if(upStream){upStream.getTracks().forEach(t=>t.stop());upStream=null} $('#upStop').style.display='none'; $('#upCam').style.display='inline-block' };
    upRecorder.start();
    $('#upStop').style.display='inline-block'; $('#upCam').style.display='none';
    $('#upRecSt').textContent='بيسجّل… اضغط «وقّف التسجيل» لما تخلص الإشارة.';
    const p=$('#upPrev'); p.style.display='block'; p.srcObject=upStream; p.muted=true; p.play().catch(()=>{});
  }catch(e){
    $('#upRecSt').innerHTML='<b style="color:var(--bad)">مش قادر أفتح الكاميرا</b> — '+libEsc(e.message||'')+'. استخدم «اختار فيديو» بدالها.';
  }
}
async function upSend(){
  const st=$('#upSt');
  const w=$('#upWord').value;
  const ar=(w==='__new'?($('#upNew').value||'').trim():w);
  const name=($('#upName').value||'').trim();
  const others=$('#upOthers').value;
  if(!ar){ st.innerHTML='<b style="color:var(--bad)">اختار الكلمة الأول.</b>'; return }
  if(name.length<2){ st.innerHTML='<b style="color:var(--bad)">اكتب اسمك — الإشارة لازم تكون منسوبة لصاحبها.</b>'; return }
  if(!$('#upAgreeOwn').checked){ st.innerHTML='<b style="color:var(--bad)">أكد إن الفيديو تصويرك (الموافقة الأولى).</b>'; return }
  if(!$('#upAgreePublish').checked){ st.innerHTML='<b style="color:var(--bad)">موافقة النشر مطلوبة لوحدها.</b>'; return }
  if(!$('#upAgreeReuse').checked){ st.innerHTML='<b style="color:var(--bad)">موافقة إعادة الاستخدام (CC BY-SA 4.0) مطلوبة لوحدها كمان.</b>'; return }
  if(others!=='no'&&!$('#upAgreeOthers').checked){ st.innerHTML='<b style="color:var(--bad)">فيه ناس تانية في الفيديو — لازم تأكد موافقتهم.</b>'; return }
  if(!upBlob){ st.innerHTML='<b style="color:var(--bad)">مفيش فيديو — سجّل أو اختار ملف.</b>'; return }
  const id='sub'+Date.now().toString(36);
  const rec={id:id,ar:ar.slice(0,80),contributor:name.slice(0,50),role:$('#upRole').value,date:revToday(),license:'CC BY-SA 4.0',mime:upMime,size:upBlob.size,status:'local',server:false,consent:{own:true,publish:true,reuse:true,others:others}};
  st.innerHTML='بيتبعت…';
  try{ await idbPut(id,upBlob) }catch(e){ st.innerHTML='<b style="color:var(--bad)">مش قادر أحفظ الفيديو على الجهاز</b> — '+libEsc(e.message||''); return }
  if(SUPABASE.url&&SUPABASE.key){
    try{
      const path='subs/'+id+'.webm';
      const r=await fetch(SUPABASE.url+'/storage/v1/object/sign-videos/'+path,{method:'POST',headers:{'Authorization':'Bearer '+SUPABASE.key,'x-upsert':'true','Content-Type':upMime},body:upBlob});
      if(!r.ok) throw new Error('storage '+r.status);
      const j=await r.json();
      const videoUrl=SUPABASE.url+'/storage/v1/object/sign-videos/'+(j.signedURL||path);
      const r2=await fetch(SUPABASE.url+'/rest/v1/isharti_submissions',{method:'POST',headers:{'apikey':SUPABASE.key,'Authorization':'Bearer '+SUPABASE.key,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify([{ar:rec.ar,contributor:rec.contributor,role:rec.role,license:rec.license,video_url:videoUrl,status:'pending'}])});
      if(!r2.ok) throw new Error('db '+r2.status);
      rec.server=true;
    }catch(e){ st.innerHTML='<b style="color:var(--bad)">السيرفر رفض الاستلام</b> — '+libEsc(e.message||'')+'. الفيديو محفوظ على جهازك، تقدر تنزّله وتبعته.'; subsSave(subsAll().concat([rec])); upRender(); return }
  }
  if(rec.server) rec.status='sent';
  subsSave(subsAll().concat([rec]));
  upBlob=null; upMime=''; $('#upPrev').style.display='none'; $('#upPrev').srcObject=null; $('#upPrev').removeAttribute('src');
  $('#upName').value=''; $('#upNew').value=''; ['upAgreeOwn','upAgreePublish','upAgreeReuse','upAgreeOthers'].forEach(k=>{const e=$('#'+k); if(e) e.checked=false});
  st.innerHTML = rec.server
    ? '<b style="color:var(--ok)">اتبعتت.</b> الإشارة «'+libEsc(rec.ar)+'» وصلت طابور المراجعة على السيرفر «بانتظار مراجعة» — مش هتظهر للناس غير بموافقة مراجع بشري.'
    : '<b style="color:var(--gold)">اتحفظت على جهازك — لم تُرسل.</b> الإشارة «'+libEsc(rec.ar)+'» محفوظة هنا بس. عشان توصل للمراجعة: اضغط «⬇ نزّل» في الكارت تحت وابعت الفيديو بنفسك.';
  upRender();
}
(function(){
  upWordOptions(); upRender();
  const sel=$('#upWord'); if(sel) sel.onchange=()=>{ $('#upNewWrap').style.display = sel.value==='__new'?'block':'none' };
  const cam=$('#upCam'); if(cam) cam.onclick=upStartCam;
  const stop=$('#upStop'); if(stop) stop.onclick=()=>{ if(upRecorder&&upRecorder.state==='recording') upRecorder.stop() };
  const pick=$('#upPick'); if(pick) pick.onclick=()=>$('#upFile').click();
  const file=$('#upFile'); if(file) file.onchange=()=>{ const f=file.files&&file.files[0]; if(f) upSetBlob(f,f.type) };
  const send=$('#upSave'); if(send) send.onclick=upSend;
  const oth=$('#upOthers'); if(oth) oth.onchange=()=>{ $('#upOthersWrap').style.display = oth.value==='no'?'none':'flex' };
  const drop=$('#upDrop'); if(drop){
    ['dragover','dragenter'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('on')}));
    ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('on')}));
    drop.addEventListener('drop',e=>{ const f=e.dataTransfer.files&&e.dataTransfer.files[0]; if(f) upSetBlob(f,f.type) });
    drop.onclick=()=>$('#upFile').click();
  }
})();

 renderReport(); renderDash(); renderLibrary(); revRender();



/* ===== classroom presenter (batch 11) ===== */
(function(){
  const SETS={
    letters:{label:'الحروف',get:()=>L.concat(EXTRA).map(o=>({t:'img',f:o.f,c:o.c,n:o.n}))},
    numbers:{label:'الأرقام',get:()=>NUM.map(o=>({t:'img',f:o.f,c:o.c,n:o.n}))},
    words:{label:'الكلمات',get:()=>WORD_SIGNS.map(o=>({t:'vid',v:o.video,c:o.ar,n:o.name}))}
  };
  let cur='letters', idx=0, items=[], ov=null;
  function build(){
    if(ov) return ov;
    ov=document.createElement('div'); ov.className='pres'; ov.id='pres';
    ov.innerHTML=''+
      '<div class="ph">'+
        '<button class="btn g sm" id="presClose">✕ خروج</button>'+
        '<select id="presSet">'+Object.keys(SETS).map(k=>'<option value="'+k+'">'+SETS[k].label+'</option>').join('')+'</select>'+
        '<select id="presJump"></select>'+
        '<span class="pc" id="presCount"></span>'+
      '</div>'+
      '<div class="pb"><div id="presBox"></div><div class="pl" id="presLbl"></div><div class="pn" id="presSub"></div></div>'+
      '<div class="pf">'+
        '<button class="btn g sm" id="presPrev">→ السابق</button>'+
        '<button class="btn p sm" id="presNext">التالي ←</button>'+
        '<span class="pc">← → للتنقل · مسافة لتشغيل الفيديو · Esc للخروج</span>'+
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector('#presClose').onclick=close;
    ov.querySelector('#presPrev').onclick=()=>go(-1);
    ov.querySelector('#presNext').onclick=()=>go(1);
    ov.querySelector('#presSet').onchange=e=>{ cur=e.target.value; idx=0; load(); };
    ov.querySelector('#presJump').onchange=e=>{ idx=+e.target.value||0; render(); };
    return ov;
  }
  function load(){
    items=SETS[cur].get();
    const j=ov.querySelector('#presJump');
    j.innerHTML=items.map((o,i)=>'<option value="'+i+'">'+o.c+(o.t==='vid'?' — إشارة كلمة':'')+'</option>').join('');
    if(idx>=items.length) idx=0;
    render();
  }
  function render(){
    const o=items[idx]; if(!o) return;
    const box=ov.querySelector('#presBox');
    if(o.t==='vid'){ box.innerHTML='<video src="'+o.v+'" playsinline preload="none" muted></video>'; }
    else { box.innerHTML='<img src="'+IMG(o.f)+'" alt="إشارة '+o.c+'">'; }
    ov.querySelector('#presLbl').textContent=o.c;
    ov.querySelector('#presSub').textContent=o.t==='vid'?('كلمة موثّقة · '+o.n):(o.n||'');
    ov.querySelector('#presCount').textContent=ad(idx+1)+' من '+ad(items.length);
    const j=ov.querySelector('#presJump'); if(j.value!==String(idx)) j.value=String(idx);
    playCur();
  }
  function playCur(){
    const v=ov.querySelector('#presBox video');
    if(v){ try{ v.currentTime=0; const p=v.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
  }
  function go(d){
    if(!items.length) return;
    idx=(idx+d+items.length)%items.length;
    render();
  }
  function open(){
    build(); ov.classList.add('on'); document.body.style.overflow='hidden';
    ov.querySelector('#presSet').value=cur; load();
  }
  function close(){
    if(!ov) return;
    const v=ov.querySelector('#presBox video'); if(v){ try{v.pause();}catch(e){} }
    ov.classList.remove('on'); document.body.style.overflow='';
  }
  document.addEventListener('keydown',e=>{
    if(!ov||!ov.classList.contains('on')) return;
    if(e.key==='Escape'){ close(); }
    else if(e.key==='ArrowLeft'){ e.preventDefault(); go(1); }
    else if(e.key==='ArrowRight'){ e.preventDefault(); go(-1); }
    else if(e.key===' '){ e.preventDefault(); playCur(); }
  });
  const b=$('#presOpen'); if(b) b.onclick=open;
})();


/* ===== spaced repetition (batch 12) ===== */
(function(){
  const SRS_KEY='isharti_srs_v1';
  const SRS=LS.get(SRS_KEY,{})||{};
  const DAY=86400000, srsSave=()=>LS.set(SRS_KEY,SRS);
  const curKey=()=>{ if(!qCur) return null; if(qCur.c!=null && ITEM_BY_C[qCur.c]) return 'c:'+qCur.c; return null; };
  function srsRecord(ok){
    const k=curKey(); if(!k) return;
    const e=SRS[k]||{n:0,due:0,ok:0,bad:0};
    if(ok){ e.ok=(e.ok||0)+1; e.n=(e.n||0)+1; const d=e.n<=1?1:(e.n===2?3:(e.n===3?7:21)); e.due=Date.now()+d*DAY; }
    else { e.bad=(e.bad||0)+1; e.n=0; e.due=Date.now()+10*60000; }
    SRS[k]=e; srsSave();
  }
  const _r=answerRight, _w=answerWrong;
  answerRight=function(){ try{ srsRecord(true); }catch(e){} srsRefresh(); return _r.apply(this,arguments); };
  answerWrong=function(c){ try{ srsRecord(false); }catch(e){} srsRefresh(); return _w.apply(this,arguments); };

  function dueList(){
    const now=Date.now(), out=[];
    Object.keys(SRS).forEach(k=>{
      const e=SRS[k]; if(!e||k.indexOf('c:')!==0) return;
      if((e.due||0)<=now){ const it=ITEM_BY_C[k.slice(2)]; if(it) out.push(it); }
    });
    return out;
  }
  const modes=$('#qModes');
  let srsBtn=null;
  if(modes){
    srsBtn=document.createElement('button');
    srsBtn.dataset.mode='srs';
    srsBtn.innerHTML='متباعد <span class="wm-new">جديد</span>';
    srsBtn.onclick=()=>{ qMode='srs'; Array.prototype.forEach.call(modes.children,x=>x.classList.toggle('on',x===srsBtn)); updBest(); updRev(); newRound(); };
    modes.appendChild(srsBtn);
    const info=document.createElement('div'); info.className='rec-st'; info.id='srsInfo'; info.style.margin='8px 0 2px';
    modes.parentNode.insertBefore(info,modes.nextSibling);
  }
  MODE_AR.srs='متباعد';

  const _nr=newRound;
  newRound=function(){
    if(qMode!=='srs') return _nr.apply(this,arguments);
    qQueue=dueList().sort(()=>Math.random()-.5).slice(0,10);
    qIdx=0;qRight=0;qWrong=0;qLock=false;qDone=false;
    $('#qRight').textContent='٠'; $('#qWrong').textContent='٠';
    if(!qQueue.length){
      $('#qImg').style.display='none'; $('#qWord').innerHTML=''; $('#qOpts').innerHTML='';
      $('#qAnsRow').style.display='none'; $('#qKeys').style.display='none';
      $('#qMsg').innerHTML='مفيش حاجة مستحقة للمراجعة دلوقتي — أي حرف تجاوبه في أي تمرين بيتسجل، وبيرجعلك في الوقت المناسب.';
      return;
    }
    const real=qMode; qMode='review';
    try{ nextQ(); } finally { qMode=real; }
    return;
  };
  const _nq=nextQ;
  nextQ=function(){
    if(qMode!=='srs') return _nq.apply(this,arguments);
    const real=qMode; qMode='review'; const r=_nq.apply(this,arguments); qMode=real; return r;
  };
  function srsRefresh(){
    const el=$('#srsInfo'); if(!el) return;
    const n=dueList().length;
    const total=Object.keys(SRS).filter(k=>k.indexOf('c:')===0).length;
    let t;
    if(!total){ t='لسه مفيش سجل — جاوب شوية أسئلة وأول ما يحين وقت المراجعة هتلاقيها هنا.'; }
    else if(n){ t='مستحق للمراجعة دلوقتي: '+n+' حرف/رقم من '+total+' متسجّلين.'; }
    else { t='مفيش حاجة مستحقة دلوقتي — '+total+' حرف/رقم متسجّلين وهيظهرلك في وقته.'; }
    el.textContent=t;
  }
  window.__srsRefresh=srsRefresh;
  srsRefresh();
})();
