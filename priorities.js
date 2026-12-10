// Plan tab, day view, above the MITs: "Today's priorities" — urgent things that must be done on a day (not the MITs,
// which are for growth). Each has an optional deadline (date, and time if wanted).
// Stored in the day's row as prio = {items:[{id,t,d,o,dd,dt}], carried}, so it syncs like
// ticks. t text, d done (0/1), o the day it was first added, dd deadline date, dt deadline time.
// Unfinished priorities move to today once (like tasks), after a fresh download.
// Uses the app's globals: year, month0, sel, days, REAL, DOW, MONTHS, dayObj(), render(),
// scheduleSave(), readMonthDays(), loadData(), storeKey(), carryReady, window.storage.
(function(){
'use strict';

// ---------- styles ----------
const css=document.createElement('style');
css.textContent=`
.prio{border-radius:18px;padding:14px 16px 8px;margin:0 0 16px;background:linear-gradient(180deg,rgba(242,193,78,.16),rgba(242,193,78,.05));border:1px solid rgba(242,193,78,.38);}
.prio .ph{display:flex;align-items:baseline;gap:10px;margin-bottom:4px;}
.prio .ph b{font-size:17px;font-weight:800;color:#F2C14E;}
.prio .ph .pcount{margin-left:auto;font-size:12.5px;color:var(--muted);font-weight:700;white-space:nowrap;}
.prio .ps{font-size:12.5px;color:var(--muted);margin:0 0 8px;line-height:1.4;}
.prow{display:flex;align-items:flex-start;gap:12px;padding:10px 2px;border-top:1px solid rgba(255,255,255,.08);}
.prow.dragging{opacity:.6;background:rgba(255,255,255,.04);border-radius:10px;}
.prow .pc{width:24px;height:24px;margin-top:1px;border-radius:7px;border:2px solid #6b6450;flex:none;display:flex;align-items:center;justify-content:center;color:#fff;font:900 13px 'Inter',sans-serif;background:none;padding:0;cursor:pointer;}
.prow.on .pc{background:#43A047;border-color:#43A047;}
.prow .pw{flex:1;min-width:0;}
.prow .pline{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.prow .pt{flex:1;min-width:120px;background:none;border:0;padding:0;color:var(--ink);font:600 15.5px/1.35 'Inter',sans-serif;outline:none;resize:none;overflow:hidden;display:block;}
.prow .pt::placeholder{color:var(--muted);font-weight:500;}
.prow.on .pt{text-decoration:line-through;color:var(--muted);}
.prow .pfrom{font-size:11px;font-weight:800;color:#F07070;background:rgba(240,112,112,.14);border-radius:99px;padding:3px 8px;white-space:nowrap;}
.pmeta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:5px;}
.pdl{display:inline-block;background:none;border:0;padding:0;font:700 12.5px 'Inter',sans-serif;color:var(--muted);cursor:pointer;}
.pdl.empty{opacity:.55;font-weight:600;}
.pdl.soon{color:#F2C14E;}
.pdl.late{color:#F07070;}
.prow.on .pdl{opacity:.45;color:var(--muted);}
.prow .pg{color:var(--muted);font-size:18px;line-height:1;padding:4px 4px;cursor:grab;touch-action:none;user-select:none;}
.prow .px{background:none;border:0;color:var(--muted);font-size:16px;padding:2px 4px;cursor:pointer;}
.ppick{margin:2px 0 10px 36px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;}
.ppick label{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);font-weight:700;}
.ppick input{background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.18);border-radius:9px;color:var(--ink);font:600 14px 'Inter',sans-serif;padding:7px 9px;color-scheme:dark;}
.ppick button{font:700 12.5px 'Inter',sans-serif;padding:7px 11px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:none;color:var(--muted);cursor:pointer;}
.padd{display:block;width:100%;text-align:left;background:none;border:0;border-top:1px solid rgba(255,255,255,.08);padding:10px 2px 6px;color:#F2C14E;font:700 14px 'Inter',sans-serif;cursor:pointer;}
`;
document.head.appendChild(css);

// ---------- helpers ----------
const pad=n=>String(n).padStart(2,'0');
const isoD=(y,m0,d)=>y+'-'+pad(m0+1)+'-'+pad(d);
const isoOfDate=t=>isoD(t.getFullYear(),t.getMonth(),t.getDate());
const fromIso=s=>new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));
const addDays=(s,n)=>{const t=fromIso(s);t.setDate(t.getDate()+n);return isoOfDate(t);};
const viewIso=()=>isoD(year,month0,sel);
const todayIso=()=>isoOfDate(REAL);
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function fmtTime(t){let h=+t.slice(0,2);const m=t.slice(3,5),ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+m+' '+ap;}
function fmtDate(s){const t=fromIso(s);return DOW[t.getDay()]+' '+t.getDate()+' '+MONTHS[t.getMonth()].slice(0,3);}
function fmtLeft(m){const h=Math.floor(m/60),r=m%60;return h?(h+'h'+(r?' '+r+'m':'')):r+'m';}
function prioOf(o){
  if(!o.prio||typeof o.prio!=='object'||Array.isArray(o.prio))o.prio={items:[]};
  if(!Array.isArray(o.prio.items))o.prio.items=[];
  return o.prio;
}
const items=()=>{const o=days[sel];return (o&&o.prio&&Array.isArray(o.prio.items))?o.prio.items:[];};
const findItem=id=>items().find(x=>x.id===id);

// Deadline text and colour, compared with the real clock.
function deadline(it,view){
  if(!it.dd)return {text:'( deadline )',cls:'empty'};
  let when;
  if(it.dd===view)when=it.dt?'by '+fmtTime(it.dt):'due today';
  else if(it.dd===addDays(view,1))when='by tomorrow'+(it.dt?', '+fmtTime(it.dt):'');
  else if(it.dd===addDays(view,-1))when='yesterday'+(it.dt?', '+fmtTime(it.dt):'');
  else when=(it.dd<view?'':'by ')+fmtDate(it.dd)+(it.dt?', '+fmtTime(it.dt):'');
  if(it.d)return {text:'( '+when+' )',cls:''};
  const now=new Date(),due=fromIso(it.dd);
  if(it.dt)due.setHours(+it.dt.slice(0,2),+it.dt.slice(3,5),0,0);else due.setHours(23,59,59,0);
  const left=Math.round((due-now)/60000);
  if(left<0)return {text:'( '+when.replace(/^by /,'')+' · overdue )',cls:'late'};
  if(it.dt&&left<=60)return {text:'( '+when+' · '+fmtLeft(left)+' left )',cls:'soon'};
  if(!it.dt&&it.dd===todayIso())return {text:'( '+when+' )',cls:'soon'};
  return {text:'( '+when+' )',cls:''};
}
function fromTag(it,view){
  if(!it.o||it.o>=view)return '';
  const t=fromIso(it.o),ago=Math.round((fromIso(view)-t)/86400000);
  return 'from '+(ago<7?DOW[t.getDay()]:t.getDate()+' '+MONTHS[t.getMonth()].slice(0,3));
}

// ---------- card ----------
const card=document.createElement('section');card.className='prio';card.id='prioCard';
let openPick='',focusId='',dragging=false;
// Sits in the Tasks section, just above the MITs (between the "Tasks" heading and the lists).
function place(){
  const sec=document.getElementById('taskSec'),grid=document.getElementById('taskGrid');
  if(!sec||!grid)return false;
  const box=grid.closest('.card')||grid;
  if(card.parentNode!==sec||card.nextSibling!==box)sec.insertBefore(card,box);
  return true;
}
function draw(force){
  if(!place()||dragging)return;
  if(!force&&card.contains(document.activeElement)&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))return; // don't redraw while typing
  const view=viewIso(),isToday=view===todayIso(),L=items().filter(x=>x&&x.id);
  card.innerHTML='';
  const ph=document.createElement('div');ph.className='ph';
  const b=document.createElement('b');b.textContent=isToday?"⚡ Today's priorities":'⚡ Priorities · '+DOW[new Date(year,month0,sel).getDay()]+' '+sel;
  const cnt=document.createElement('span');cnt.className='pcount';
  const real=L.filter(x=>String(x.t||'').trim()),done=real.filter(x=>x.d).length;
  cnt.textContent=real.length?(done===real.length?'All done ✓':done+' of '+real.length+' done'):'';
  ph.append(b,cnt);card.appendChild(ph);
  const ps=document.createElement('div');ps.className='ps';
  ps.textContent='Must be done today — urgent, not life-changing. Keep it short. Unfinished ones move to tomorrow.';
  card.appendChild(ps);
  L.forEach(it=>{card.appendChild(row(it,view));if(openPick===it.id)card.appendChild(picker(it,view));});
  const add=document.createElement('button');add.type='button';add.className='padd';add.textContent='+ Add priority';
  add.onclick=()=>addItem(null);card.appendChild(add);
  card.querySelectorAll('.pt').forEach(fit);
  if(focusId){const el=card.querySelector('[data-id="'+focusId+'"] .pt');focusId='';if(el)el.focus();}
}
function fit(el){el.style.height='auto';el.style.height=el.scrollHeight+'px';}
window.addEventListener('resize',()=>card.querySelectorAll('.pt').forEach(fit));
function row(it,view){
  const r=document.createElement('div');r.className='prow'+(it.d?' on':'');r.dataset.id=it.id;
  const c=document.createElement('button');c.type='button';c.className='pc';c.textContent=it.d?'✓':'';
  c.setAttribute('aria-label',(it.t||'Priority')+': '+(it.d?'done':'not done')+'. Tap to change.');
  c.onclick=()=>{const x=findItem(it.id);if(!x||!String(x.t||'').trim())return;x.d=x.d?0:1;scheduleSave();draw(true);};
  const w=document.createElement('div');w.className='pw';
  const line=document.createElement('div');line.className='pline';
  // Long priorities wrap onto more lines (a one-line box would cut them off on a phone).
  const t=document.createElement('textarea');t.className='pt';t.rows=1;t.value=it.t||'';t.placeholder='What must be done today?';t.maxLength=200;
  t.setAttribute('aria-label','Priority');
  t.oninput=()=>{fit(t);const x=findItem(it.id);if(x){x.t=t.value.replace(/\n/g,' ');scheduleSave();}};
  t.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addItem(it.id);}};
  line.appendChild(t);
  w.appendChild(line);
  const meta=document.createElement('div');meta.className='pmeta';
  const dl=deadline(it,view),db=document.createElement('button');db.type='button';db.className='pdl '+dl.cls;db.textContent=dl.text;
  db.setAttribute('aria-label','Deadline: '+dl.text.replace(/[()]/g,'').trim()+'. Tap to change.');
  db.onclick=()=>{openPick=openPick===it.id?'':it.id;draw(true);};
  meta.appendChild(db);
  const ft=fromTag(it,view);if(ft){const f=document.createElement('span');f.className='pfrom';f.textContent=ft;meta.appendChild(f);}
  w.appendChild(meta);
  const g=document.createElement('span');g.className='pg';g.textContent='⠿';g.title='Drag to reorder';g.setAttribute('aria-hidden','true');
  g.addEventListener('pointerdown',e=>startDrag(e,r));
  const x=document.createElement('button');x.type='button';x.className='px';x.textContent='✕';x.setAttribute('aria-label','Remove '+(it.t||'priority'));
  x.onclick=()=>{const o=days[sel];if(!o||!o.prio)return;o.prio.items=o.prio.items.filter(y=>y.id!==it.id);if(openPick===it.id)openPick='';scheduleSave();draw(true);};
  r.append(c,w,g,x);
  return r;
}
function picker(it,view){
  const p=document.createElement('div');p.className='ppick';
  const dl=document.createElement('label');dl.textContent='Date';
  const di=document.createElement('input');di.type='date';di.value=it.dd||view;dl.appendChild(di);
  const tl=document.createElement('label');tl.textContent='Time';
  const ti=document.createElement('input');ti.type='time';ti.value=it.dt||'';tl.appendChild(ti);
  const apply=()=>{const x=findItem(it.id);if(!x)return;
    if(/^\d{4}-\d{2}-\d{2}$/.test(di.value))x.dd=di.value;else if(!x.dd)x.dd=view;
    if(/^\d\d:\d\d$/.test(ti.value))x.dt=ti.value;else delete x.dt;
    scheduleSave();refreshBracket(it.id);};
  di.onchange=apply;ti.onchange=apply;
  const clr=document.createElement('button');clr.type='button';clr.textContent='Clear';
  clr.onclick=()=>{const x=findItem(it.id);if(x){delete x.dd;delete x.dt;scheduleSave();}openPick='';draw(true);};
  const mv=document.createElement('button');mv.type='button';mv.textContent='Move to tomorrow';
  mv.onclick=()=>moveToTomorrow(it.id);
  const ok=document.createElement('button');ok.type='button';ok.textContent='Done';ok.onclick=()=>{openPick='';draw(true);};
  p.append(dl,tl,ok,clr,mv);
  return p;
}
function refreshBracket(id){
  const x=findItem(id),r=card.querySelector('[data-id="'+id+'"] .pdl');if(!x||!r)return;
  const dl=deadline(x,viewIso());r.className='pdl '+dl.cls;r.textContent=dl.text;
}
function addItem(afterId){
  const o=dayObj(sel),P=prioOf(o);
  const it={id:newId(),t:'',d:0,o:viewIso()};
  const i=afterId?P.items.findIndex(x=>x.id===afterId):-1;
  if(i>=0)P.items.splice(i+1,0,it);else P.items.push(it);
  focusId=it.id;scheduleSave();draw(true);
}
// Leaving the card: drop empty rows.
card.addEventListener('focusout',()=>setTimeout(()=>{
  if(card.contains(document.activeElement))return;
  const o=days[sel];if(!o||!o.prio)return;
  const keep=o.prio.items.filter(x=>String(x.t||'').trim());
  if(keep.length!==o.prio.items.length){o.prio.items=keep;scheduleSave();draw(true);}
},0));
async function moveToTomorrow(id){
  const o=days[sel];if(!o||!o.prio)return;
  const it=o.prio.items.find(x=>x.id===id);if(!it)return;
  const t=new Date(year,month0,sel+1),y=t.getFullYear(),m=t.getMonth(),d=t.getDate();
  // a deadline set for this day moves along to tomorrow
  if(it.dd&&it.dd<=viewIso())it.dd=isoD(y,m,d);
  o.prio.items=o.prio.items.filter(x=>x.id!==id);openPick='';
  if(y===year&&m===month0){const n=dayObj(d),P=prioOf(n);P.items.push(it);scheduleSave();}
  else{ // tomorrow is in the next month: add it to that month's device copy (the sync uploads it)
    scheduleSave();
    const key='tracker:'+y+'-'+pad(m+1);
    let p={};try{const r=await window.storage.get(key);p=r&&r.value?JSON.parse(r.value):{};}catch(e){p={};}
    if(!p||typeof p!=='object')p={};if(!p.days)p.days={};if(!p.review)p.review={weekly:{},monthly:''};
    const n=Object.assign(window.trackerBlankDay?window.trackerBlankDay():{},p.days[d]||{});
    prioOf(n).items.push(it);p.days[d]=n;
    await window.storage.set(key,JSON.stringify(p));
  }
  draw(true);
}

// ---------- drag to reorder ----------
function startDrag(e,rowEl){
  e.preventDefault();
  // Listen on the whole page: moving the row in the page would drop a pointer capture.
  rowEl.classList.add('dragging');dragging=true;
  const move=ev=>{
    ev.preventDefault();
    const rows=[...card.querySelectorAll('.prow')].filter(x=>x!==rowEl);
    let before=null;for(const r of rows){const b=r.getBoundingClientRect();if(ev.clientY<b.top+b.height/2){before=r;break;}}
    if(before){if(before!==rowEl.nextSibling)card.insertBefore(rowEl,before);}
    else{const last=rows[rows.length-1];if(last&&last.nextSibling!==rowEl)card.insertBefore(rowEl,last.nextSibling);}
  };
  const up=()=>{
    window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);
    rowEl.classList.remove('dragging');dragging=false;
    const order=[...card.querySelectorAll('.prow')].map(x=>x.dataset.id),o=days[sel];
    if(o&&o.prio){o.prio.items.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));scheduleSave();}
    draw(true);
  };
  window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
}

// ---------- carry unfinished priorities into today (once, like tasks) ----------
let carrying=false;
async function carry(){
  if(typeof carryReady==='undefined'||!carryReady||carrying)return;
  const y0=year,m0=month0;
  if(y0!==REAL.getFullYear()||m0!==REAL.getMonth())return;
  const td=REAL.getDate();
  if(days[td]&&days[td].prio&&days[td].prio.carried)return;
  carrying=true;
  try{
    const seen=new Set(),take=[],cache={};
    for(let back=1;back<=31;back++){
      const dt=new Date(y0,m0,td-back),mk=dt.getFullYear()+'-'+dt.getMonth();
      if(!cache[mk])cache[mk]=await readMonthDays(dt.getFullYear(),dt.getMonth());
      const p=cache[mk][dt.getDate()];
      if(!p||!p.prio||!Array.isArray(p.prio.items))continue;
      p.prio.items.forEach(it=>{
        if(!it||!it.id||seen.has(it.id))return;seen.add(it.id);   // newest copy of each wins
        if(!it.d&&String(it.t||'').trim())take.push(Object.assign({},it,{d:0}));
      });
      if(p.prio.carried)break;                                    // that day already holds older carries
    }
    if(year!==y0||month0!==m0)return;
    // A newer device copy (another tab, a download) may already have carried: use it instead.
    try{const r=await window.storage.get(storeKey()),p=r&&r.value?JSON.parse(r.value):null,dt=p&&p.days&&p.days[td];
      if(dt&&dt.prio&&dt.prio.carried&&!(days[td]&&days[td].prio&&days[td].prio.carried)){await loadData();render();return;}}catch(e){}
    const o=dayObj(td);
    if(o.prio&&o.prio.carried)return;
    if(!take.length&&!o.prio)return;                              // nothing to do; don't create a field
    const P=prioOf(o),have=new Set(P.items.map(x=>x.id));
    P.items=take.filter(x=>!have.has(x.id)).concat(P.items);
    P.carried=1;
    scheduleSave();
    if(sel===td)draw(true);
  }finally{carrying=false;}
}

// ---------- hooks ----------
const baseRC=window.renderCalendar;
window.renderCalendar=function(){baseRC.apply(this,arguments);draw();carry();};
const baseAfterPull=window.trackerAfterPull;
window.trackerAfterPull=async function(){if(baseAfterPull)await baseAfterPull.apply(this,arguments);carry();};
setTimeout(carry,4500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(carry,1700);});
// Keep "40m left" / "overdue" up to date while the day is open.
setInterval(()=>{if(document.body.classList.contains('calmode'))draw();},60000);
})();
