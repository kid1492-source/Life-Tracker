// Dashboard: "Your week in words" (last 7 days vs the 7 before) and how each daily habit is going
// (current streak, last 30 days, and a "don't miss two" warning). Reads the app's globals:
// REAL, HABITS, PERIOD_HABITS, readMonthDays(), dayPoints(), MAX, dayWon(), rtText().
(function(){
'use strict';
const css=document.createElement('style');
css.textContent=`
#insBox{margin-bottom:14px;}
.ins-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;box-shadow:var(--shadow);margin-bottom:14px;}
.ins-h{display:flex;align-items:baseline;gap:8px;margin-bottom:8px;}
.ins-h h3{margin:0;font-size:15px;font-weight:700;}
.ins-h span{font-size:11.5px;color:var(--muted);font-weight:600;}
.ins-p{font-size:14.5px;line-height:1.6;color:var(--ink);margin:0;}
.ins-p b{color:#D9A15C;font-weight:700;}
.ins-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px;}
@media (min-width:520px){.ins-tiles{grid-template-columns:repeat(4,minmax(0,1fr));}}
.ins-t{border:1px solid var(--line);border-radius:12px;padding:9px 11px;}
.ins-t .v{font-family:'Fraunces',serif;font-size:22px;font-weight:600;line-height:1.1;font-variant-numeric:tabular-nums;}
.ins-t .v small{font-family:'Inter',sans-serif;font-size:12px;color:var(--muted);font-weight:600;margin-left:2px;}
.ins-t .l{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700;margin-top:2px;}
.ins-t .d{font-size:11.5px;font-weight:700;margin-top:3px;}
.ins-t .d.up{color:#6CCB73;}.ins-t .d.dn{color:#F07070;}.ins-t .d.eq{color:var(--muted);}
.hs-row{display:grid;grid-template-columns:minmax(0,1fr) auto 64px;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #353431;}
.hs-row:first-of-type{border-top:0;}
.hs-n{font-size:14px;font-weight:600;min-width:0;}
.hs-n small{display:block;font-size:11.5px;font-weight:700;color:#F2C14E;margin-top:1px;}
.hs-n small.bad{color:#F07070;}
.hs-s{font-size:13px;font-weight:700;color:#D9A15C;white-space:nowrap;font-variant-numeric:tabular-nums;}
.hs-s.zero{color:#6E6C64;}
.hs-p{display:flex;flex-direction:column;align-items:flex-end;gap:3px;font-size:11.5px;font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums;}
.hs-bar{width:64px;height:5px;border-radius:3px;background:#3A3934;overflow:hidden;}
.hs-bar i{display:block;height:100%;border-radius:3px;}
.hs-rule{font-size:12px;color:var(--muted);margin:2px 0 4px;}
`;
document.head.appendChild(css);
const dash=document.getElementById('dash');if(!dash)return;
const box=document.createElement('div');box.id='insBox';dash.insertBefore(box,dash.firstChild);

const pad=n=>String(n).padStart(2,'0');
const DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const hmin=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?h+'h'+(r?' '+r+'m':''):r+'m';};
async function lastDays(n){       // [{date,o}] oldest → newest, ending today
  const out=[],cache={};
  for(let i=n-1;i>=0;i--){const d=new Date(REAL.getFullYear(),REAL.getMonth(),REAL.getDate()-i),k=d.getFullYear()+'-'+d.getMonth();
    if(!(k in cache))cache[k]=await readMonthDays(d.getFullYear(),d.getMonth());
    out.push({date:d,o:(cache[k]||{})[d.getDate()]||null});}
  return out;
}
const tlMin=o=>(o&&o.tl&&Array.isArray(o.tl.items))?o.tl.items.reduce((a,x)=>a+(+x.m||0),0):0;
const all5=o=>!!(o&&Array.isArray(o.solat)&&o.solat.every(v=>v===1));
function stats(w){
  const s={tahajud:0,subuh:0,all5:0,fcpo:0,workout:0,won:0,wrote:0,moods:[],best:null};
  w.forEach(({date,o})=>{if(!o)return;
    if(o.tahajud===1)s.tahajud++;if(Array.isArray(o.solat)&&o.solat[0]===1)s.subuh++;if(all5(o))s.all5++;
    s.fcpo+=tlMin(o);if(o.xWorkout===1)s.workout++;if(typeof dayWon==='function'&&dayWon(o))s.won++;
    if(o.note&&rtText(o.note))s.wrote++;if(o.mood)s.moods.push(o.mood);
    const pct=Math.round(dayPoints(o)/MAX*100);if(!s.best||pct>s.best.pct)s.best={date,pct};});
  return s;
}
function delta(a,b,fmt){const d=a-b;if(!d)return ['eq','same as week before'];return [d>0?'up':'dn',(d>0?'↑ ':'↓ ')+(fmt?fmt(Math.abs(d)):Math.abs(d))+' vs week before'];}
const MOODW={1:'😞 low',2:'😐 okay',3:'🙂 good',4:'😄 great'};

function summary(cur,prev){
  const parts=[];
  parts.push('In the last 7 days you did <b>Tahajud '+cur.tahajud+' of 7</b> nights, prayed <b>all five on '+cur.all5+' day'+(cur.all5===1?'':'s')+'</b> and Subuh on time '+cur.subuh+' time'+(cur.subuh===1?'':'s')+'.');
  const f=[];
  if(cur.fcpo||prev.fcpo)f.push('studied FCPO for <b>'+hmin(cur.fcpo)+'</b>'+(cur.fcpo!==prev.fcpo?' ('+(cur.fcpo>prev.fcpo?'↑ ':'↓ ')+hmin(Math.abs(cur.fcpo-prev.fcpo))+' on the week before)':''));
  f.push('worked out <b>'+cur.workout+' time'+(cur.workout===1?'':'s')+'</b>');
  f.push('won <b>'+cur.won+' day'+(cur.won===1?'':'s')+'</b> by finishing your MITs');
  parts.push('You '+f.slice(0,-1).join(', ')+(f.length>1?' and ':'')+f[f.length-1]+'.');
  if(cur.best&&cur.best.pct>0)parts.push('Your best day was <b>'+DAYN[cur.best.date.getDay()]+'</b> at '+cur.best.pct+'%.');
  if(cur.wrote){const avg=cur.moods.length?Math.round(cur.moods.reduce((a,b)=>a+b,0)/cur.moods.length):0;
    parts.push('You wrote in your journal on '+cur.wrote+' day'+(cur.wrote===1?'':'s')+(avg?' and felt mostly '+MOODW[avg]:'')+'.');}
  return parts.join(' ');
}
// Streak: days in a row done, ending today (or yesterday, if today isn't ticked yet).
function habitRows(w,key,isDone){
  const n=w.length,done=w.map(({o})=>!!o&&isDone(o));
  let i=n-1;if(!done[i])i--;let st=0;while(i>=0&&done[i]){st++;i--;}
  const last30=done.slice(-30),pct=Math.round(last30.filter(Boolean).length/last30.length*100);
  const today=done[n-1],yest=done[n-2],before=done[n-3];
  let warn='';
  if(!yest&&!before&&!today)warn='bad';           // two days missed in a row already
  else if(!yest&&!today)warn='warn';              // missed yesterday: don't miss today
  return {st,pct,warn,today};
}
async function draw(){
  if(!document.body.classList.contains('dashmode'))return;
  const w=await lastDays(60),cur=stats(w.slice(-7)),prev=stats(w.slice(-14,-7));
  box.innerHTML='';
  // --- week in words ---
  const c=document.createElement('div');c.className='ins-card';
  c.innerHTML='<div class="ins-h"><h3>Your week in words</h3><span>last 7 days</span></div><p class="ins-p"></p><div class="ins-tiles"></div>';
  c.querySelector('.ins-p').innerHTML=summary(cur,prev);
  const tiles=c.querySelector('.ins-tiles');
  [['Tahajud',cur.tahajud,'/7',prev.tahajud],['All 5 solat',cur.all5,'days',prev.all5],['FCPO',hmin(cur.fcpo),'',null,cur.fcpo,prev.fcpo],['Days won',cur.won,'/7',prev.won]]
  .forEach(([l,v,u,p,a,b])=>{const t=document.createElement('div');t.className='ins-t';
    const [cls,txt]=a!=null?delta(a,b,hmin):delta(v,p);
    t.innerHTML='<div class="v"></div><div class="l"></div><div class="d"></div>';
    t.querySelector('.v').textContent=v;if(u){const sm=document.createElement('small');sm.textContent=u;t.querySelector('.v').appendChild(sm);}
    t.querySelector('.l').textContent=l;const d=t.querySelector('.d');d.className='d '+cls;d.textContent=txt;tiles.appendChild(t);});
  box.appendChild(c);
  // --- habit streaks ---
  const h=document.createElement('div');h.className='ins-card';
  h.innerHTML='<div class="ins-h"><h3>How each habit is going</h3><span>streak · last 30 days</span></div><div class="hs-rule">Miss a day? Never miss two.</div>';
  const periodKeys=new Set(PERIOD_HABITS.map(x=>x.key));
  const list=[['@solat','All 5 solat',all5]].concat(HABITS.filter(([k])=>!periodKeys.has(k)).map(([k,nm])=>[k,nm,o=>o[k]===1]));
  const rows=list.map(([k,nm,f])=>Object.assign({nm},habitRows(w,k,f)));
  rows.forEach(r=>{const row=document.createElement('div');row.className='hs-row';
    const n=document.createElement('div');n.className='hs-n';n.textContent=r.nm;
    if(r.warn){const sm=document.createElement('small');sm.className=r.warn==='bad'?'bad':'';
      sm.textContent=r.warn==='bad'?'Missed 2 days. Start again today.':'Missed yesterday. Don’t miss today.';n.appendChild(sm);}
    const st=document.createElement('div');st.className='hs-s'+(r.st?'':' zero');st.textContent=r.st?'🔥 '+r.st+' day'+(r.st===1?'':'s'):'—';
    const p=document.createElement('div');p.className='hs-p';const col=r.pct>=70?'#0ca30c':r.pct>=40?'#fab219':'#d03b3b';
    p.innerHTML='<span></span><span class="hs-bar"><i></i></span>';p.firstChild.textContent=r.pct+'%';p.querySelector('i').style.width=r.pct+'%';p.querySelector('i').style.background=col;
    row.append(n,st,p);h.appendChild(row);});
  box.appendChild(h);
}
const baseDash=renderDashboard;
renderDashboard=function(){baseDash.apply(this,arguments);draw();};
window.trackerInsights=draw;
})();
