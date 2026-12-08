(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
const wa=(n,t)=>'https://wa.me/'+n+(t?'?text='+encodeURIComponent(t):'');

const menu=$('#menu'), nav=$('nav.main');
menu.addEventListener('click',()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o)});
const fb=$('#floatBtn'), pop=$('#floatPop');
fb.addEventListener('click',()=>{pop.hidden=!pop.hidden;fb.setAttribute('aria-expanded',!pop.hidden)});

/* hero: hot to cold */
const range=$('#temp');
if(range){
  const hero=$('.hero'), cv=$('canvas',hero), cx=cv.getContext('2d');
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mix=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
  const SEASONS={
    summer:{min:16,max:38,start:38,goal:22,
      from:[[122,31,18],[210,90,24]], to:[[5,28,66],[29,111,214]],
      title:'من نار الصيف<br>لتلج السراج كول', on:'شغّل التكييف', off:'اطفي التكييف',
      say:v=>v>30?'الجو نار! شغّل التكييف':v>26?'لسه حر، انزل كمان':v>=22?'كده الجو مظبوط':'تلج! ده شغل السراج كول'},
    winter:{min:12,max:30,start:12,goal:24,
      from:[[5,28,66],[49,105,165]], to:[[110,36,20],[205,95,30]],
      title:'من برد الشتا<br>لدفا السراج كول', on:'شغّل التدفئة', off:'اطفي التدفئة',
      say:v=>v<16?'الجو برد! دفّي المكان':v<21?'لسه ساقعة، علّي كمان':v<=25?'كده الدفا مظبوط':'حر! وطّي شوية'}
  };
  const month=new Date().getMonth()+1;
  let season=store.get('season')||((month>=11||month<=3)?'winter':'summer');
  let cold=false, anim, S=SEASONS[season];
  const isOn=v=>season==='summer'?v<=26:v>=18;
  function paint(v){
    const t=Math.max(0,Math.min(1,(v-S.start)/(S.goal-S.start)));
    cold=season==='summer'?t>.5:t<.5;
    hero.style.setProperty('--h1',mix(S.from[0],S.to[0],t));
    hero.style.setProperty('--h2',mix(S.from[1],S.to[1],t));
    $('#deg').textContent=v+'°C'; $('#unitDeg').textContent=v+'°';
    hero.classList.toggle('cooling',isOn(v));
    $('#state').textContent=S.say(v);
    $('#power').textContent=isOn(v)?S.off:S.on;
  }
  function setSeason(name,v){
    clearInterval(anim); season=name; S=SEASONS[name];
    range.min=S.min; range.max=S.max; range.value=v||S.start;
    $('#heroTitle').innerHTML=S.title;
    hero.classList.toggle('winter',name==='winter');
    $$('[data-season]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.season===name));
    paint(+range.value);
  }
  const save=v=>{store.set('season',season);store.set('temp',v)};
  range.addEventListener('input',()=>{clearInterval(anim);paint(+range.value);save(range.value)});
  $$('[data-season]').forEach(b=>b.addEventListener('click',()=>{setSeason(b.dataset.season);save(S.start)}));
  $('#power').addEventListener('click',()=>{
    clearInterval(anim); const goal=isOn(+range.value)?S.start:S.goal;
    save(goal);
    if(calm){range.value=goal;paint(goal);return}
    anim=setInterval(()=>{const now=+range.value; if(now===goal){clearInterval(anim);return}
      range.value=now+(goal<now?-1:1);paint(+range.value)},70);
  });
  setSeason(season,+store.get('temp'));
  if(!calm){
    const p=Array.from({length:60},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*2.5,s:.0008+Math.random()*.002}));
    (function loop(){
      const w=cv.clientWidth,h=cv.clientHeight;
      if(w){ if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
        cx.clearRect(0,0,w,h);
        p.forEach(d=>{d.y+=cold?d.s:-d.s;if(d.y>1)d.y=0;if(d.y<0)d.y=1;
          cx.fillStyle=cold?'rgba(220,242,255,.65)':'rgba(255,205,130,.5)';
          cx.beginPath();cx.arc(d.x*w+Math.sin(d.y*12)*8,d.y*h,d.r,0,7);cx.fill()});
      }
      requestAnimationFrame(loop);
    })();
  }
}

/* calculator */
const area=$('#area');
if(area){
  function calc(){
    const a=+area.value, out=$('#hp'), note=$('#hpNote'), go=$('#hpGo');
    if(!a||a<4){out.textContent='—';note.textContent='اكتب مساحة المكان بالمتر المربع';go.hidden=true;return}
    let e=a*(1+($('#sun').checked?.15:0)+($('#roof').checked?.15:0))+Math.max(0,(+$('#people').value||0)-3);
    const hp=e<=15?'1.5':e<=22?'2.25':e<=30?'3':e<=40?'4':e<=50?'5':null;
    out.textContent=hp?hp+' حصان':'محتاج معاينة';
    note.textContent=hp?'تقدير مبدئي، والمعاينة بتأكده':'المساحة دي محتاجة أكتر من جهاز أو نظام مركزي';
    go.hidden=false;
    go.dataset.note='مساحة المكان '+a+' م²'+(hp?'، والقدرة المقترحة '+hp+' حصان':'، ومحتاج معاينة');
  }
  ['area','people','sun','roof'].forEach(i=>$('#'+i).addEventListener('input',calc)); calc();
}

/* request form */
const form=$('#req');
if(form){
  function build(){
    const v=i=>$('#'+i).value.trim();
    const t=['طلب من موقع السراج كول','الخدمة: '+v('service'),'الجهاز: '+v('device'),
      v('cname')&&'الاسم: '+v('cname'), v('phone')&&'التليفون: '+v('phone'),
      v('place')&&'المكان: '+v('place'), v('details')&&'التفاصيل: '+v('details')].filter(Boolean).join('\n');
    $('#preview').textContent=t;
    $('#send').href=wa(v('eng'),t);
  }
  window.fillRequest=function(){
    const d=store.get('device')||window.__device, n=store.get('note')??window.__note;
    if(d)$('#device').value=d; if(n!=null)$('#details').value=n; build();
  };
  form.addEventListener('input',build);
  form.addEventListener('submit',e=>e.preventDefault());
  $('#copyMsg').addEventListener('click',e=>copy($('#preview').textContent,e.target,$('#preview')));
  fillRequest();
}
/* links that carry a choice into the request page */
document.addEventListener('click',e=>{
  const a=e.target.closest('a'); if(!a)return;
  if(a.dataset.device||a.dataset.note){
    window.__device=a.dataset.device||''; window.__note=a.dataset.note||'';
    store.set('device',window.__device); store.set('note',window.__note);
    if(window.fillRequest){ if(!window.__device)window.__device=null; fillRequest() }
  }
  if(a.closest('nav.main')){nav.classList.remove('open');menu.setAttribute('aria-expanded',false)}
});

function copy(text,btn,el){
  const old=btn.textContent;
  const fail=()=>{const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r)};
  try{navigator.clipboard.writeText(text).then(()=>{btn.textContent='اتنسخ';setTimeout(()=>btn.textContent=old,1500)},fail)}catch(e){fail()}
}
$$('[data-copy]').forEach(b=>b.addEventListener('click',()=>copy(b.dataset.copy,b,b.previousElementSibling||b)));

/* clients filter */
const q=$('#q');
if(q){
  const norm=s=>s.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase().trim();
  function filter(){
    const s=norm(q.value), area=norm($('#where').value), type=$('#kind').value; let n=0;
    $$('.client').forEach(c=>{
      const txt=norm(c.textContent);
      const ok=(!s||txt.includes(s))&&(!area||norm(c.dataset.areas).includes(area))&&(!type||c.dataset.kind===type);
      c.hidden=!ok; if(ok)n++;
    });
    $('#count').textContent=n?'معروض '+n+' عميل':'مفيش نتيجة. جرّب اسم أو منطقة تانية.';
  }
  [q,$('#where'),$('#kind')].forEach(x=>x.addEventListener('input',filter)); filter();
}
})();
