// Daily learning tab: one entry a day for each of two sides of growth,
// "As a Muslim" and "As a person". Each has: what I watched/read, key points, how I'll apply it.
// Saved inside the day (days[d].learn) through the same save and sync path as the Daily Review.
(function(){
const CATS=[
  {k:'deen',icon:'🕌',name:'As a Muslim',ph:['e.g. Ustaz Wadi Annuar on sabar, Surah Al-Kahf tafsir','What stayed with you','One small thing to do this week']},
  {k:'life',icon:'🌱',name:'As a person',ph:['e.g. Atomic Habits ch. 3, a podcast, a lecture','What stayed with you','One small thing to do this week']}];
const FIELDS=[['src','What did I watch or read?'],['key','Key points'],['act','How can I apply it?']];

const css=document.createElement('style');
css.textContent=`
#learn{display:none;}
.learnmode #learn{display:block;}
.learnmode .trackOnly,.learnmode .mnav{display:none;}
.tab .tl-short{display:none;}
@media (max-width:699px){.tab .tl-long{display:none;}.tab .tl-short{display:inline;}}
.lhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px;}
.lhead .t{font-size:22px;font-weight:700;line-height:1.2;}
.lhead .s{font-size:12.5px;color:var(--muted);margin-top:2px;}
.lnav{display:flex;gap:6px;flex:none;}
.lnav button{background:var(--card);border:1px solid var(--line);color:var(--ink);border-radius:12px;min-width:40px;height:40px;padding:0 12px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;}
.lnav button[disabled]{opacity:.35;cursor:default;}
.lgrid{display:grid;grid-template-columns:1fr;gap:14px;}
@media (min-width:900px){.lgrid{grid-template-columns:1fr 1fr;}}
#learn .card.lc{padding:16px 16px 6px;margin:0;}
.lc h3{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:16px;font-weight:700;}
.lc h3 .i{font-size:20px;}
.lc label{display:block;padding:10px 0;border-top:1px solid var(--line);}
.lc label:first-of-type{border-top:0;}
.lc label span{display:block;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:#F2C14E;font-weight:800;margin-bottom:4px;}
.lc[data-k="life"] label span{color:#7DCB7D;}
.lc input,.lc textarea{width:100%;box-sizing:border-box;background:none;border:0;color:var(--ink);font-family:inherit;font-size:15px;font-weight:500;line-height:1.5;padding:4px 0;resize:none;overflow:hidden;}
body .lc input,body .lc textarea{background:rgba(255,255,255,.05)!important;border-radius:10px;padding:8px 10px;}
.lc input:focus,.lc textarea:focus{outline:none;box-shadow:0 0 0 1px rgba(255,255,255,.22);}
.lc input::placeholder,.lc textarea::placeholder{color:var(--muted);opacity:.7;}
.lpast{margin-top:26px;}
.lpast .h{display:flex;align-items:baseline;justify-content:space-between;margin:0 2px 10px;}
.lpast .h b{font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;}
.lpast .h span{font-size:12.5px;color:var(--muted);}
.lday{display:block;width:100%;text-align:left;cursor:pointer;color:var(--ink);font:inherit;padding:12px 14px;margin:0 0 10px;}
#learn .card.lday{margin:0 0 10px;}
.lday .d{font-size:12.5px;font-weight:700;color:var(--muted);margin-bottom:4px;}
.lday .d.on{color:#F2C14E;}
.lday .r{display:flex;gap:8px;padding:3px 0;font-size:14px;line-height:1.45;}
.lday .r .i{flex:none;}
.lday .r b{font-weight:700;}
.lday .r em{font-style:normal;color:var(--muted);}
.lnone{color:var(--muted);font-size:13.5px;padding:4px 2px;}
`;
document.head.appendChild(css);

const wrap=document.querySelector('.wrap');
const box=document.createElement('div');box.id='learn';
box.innerHTML=`<div class="lhead"><div><div class="t" id="lTitle"></div><div class="s" id="lSub"></div></div>
  <div class="lnav"><button type="button" id="lPrev" aria-label="Previous day">‹</button><button type="button" id="lToday">Today</button><button type="button" id="lNext" aria-label="Next day">›</button></div></div>
<div class="lgrid" id="lGrid"></div>
<div class="lpast"><div class="h"><b id="lPastT"></b><span id="lPastN"></span></div><div id="lPast"></div></div>`;
wrap.insertBefore(box,document.getElementById('tip'));
const $=id=>document.getElementById(id);

// the cards
const inputs={};
CATS.forEach(c=>{
  const card=document.createElement('section');card.className='card lc';card.dataset.k=c.k;
  card.innerHTML='<h3><span class="i" aria-hidden="true"></span><span class="n"></span></h3>';
  card.querySelector('.i').textContent=c.icon;card.querySelector('.n').textContent=c.name;
  FIELDS.forEach(([f,label],i)=>{
    const lb=document.createElement('label');const sp=document.createElement('span');sp.textContent=label;
    const el=document.createElement(f==='src'?'input':'textarea');
    if(f==='src'){el.type='text';el.maxLength=200;}else{el.rows=2;el.maxLength=2000;}
    el.placeholder=c.ph[i];el.id='l_'+c.k+'_'+f;
    el.addEventListener('input',()=>{
      const o=dayObj(sel),L=Object.assign({},o.learn);
      L[c.k]=Object.assign({},L[c.k],{[f]:el.value});o.learn=L;
      grow(el);scheduleSave();drawPast();});
    lb.append(sp,el);card.appendChild(lb);inputs[c.k+'.'+f]=el;});
  $('lGrid').appendChild(card);
});
function grow(el){if(el.tagName!=='TEXTAREA')return;el.style.height='auto';el.style.height=Math.max(el.scrollHeight,48)+'px';}

const has=o=>!!(o&&o.learn&&CATS.some(c=>FIELDS.some(([f])=>String((o.learn[c.k]||{})[f]||'').trim())));
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const isToday=()=>year===REAL.getFullYear()&&month0===REAL.getMonth()&&sel===REAL.getDate();

function fill(){
  const o=days[sel]||{},L=o.learn||{};
  Object.keys(inputs).forEach(k=>{const [c,f]=k.split('.'),el=inputs[k];
    if(document.activeElement!==el)el.value=(L[c]||{})[f]||'';grow(el);});
  const dt=new Date(year,month0,sel);
  $('lTitle').textContent=isToday()?'Today':DN[dt.getDay()];
  $('lSub').textContent=DN[dt.getDay()].slice(0,3)+' '+sel+' '+MONTHS[month0]+' '+year;
  $('lToday').disabled=isToday();
  $('lNext').disabled=dt>=new Date(REAL.getFullYear(),REAL.getMonth(),REAL.getDate());
}
function drawPast(){
  const host=$('lPast');host.innerHTML='';
  const list=Object.keys(days).map(Number).filter(d=>has(days[d])).sort((a,b)=>b-a);
  $('lPastT').textContent='Learning in '+MONTHS[month0];
  $('lPastN').textContent=list.length?list.length+' day'+(list.length>1?'s':''):'';
  if(!list.length){const n=document.createElement('div');n.className='lnone';n.textContent='Nothing yet this month. Start with one video or one page.';host.appendChild(n);return;}
  list.forEach(d=>{
    const o=days[d],b=document.createElement('button');b.type='button';b.className='card lday';
    const dt=new Date(year,month0,d),h=document.createElement('div');h.className='d'+(d===sel?' on':'');
    h.textContent=DN[dt.getDay()].slice(0,3)+' '+d+' '+MONTHS[month0].slice(0,3)+(d===sel?' · open':'');b.appendChild(h);
    CATS.forEach(c=>{const e=(o.learn||{})[c.k]||{};const src=String(e.src||'').trim(),key=String(e.key||'').trim(),act=String(e.act||'').trim();
      if(!src&&!key&&!act)return;
      const r=document.createElement('div');r.className='r';
      const i=document.createElement('span');i.className='i';i.textContent=c.icon;
      const t=document.createElement('span');
      if(src){const s=document.createElement('b');s.textContent=src;t.appendChild(s);}
      const rest=[key,act?'→ '+act:''].filter(Boolean).join('  ');
      if(rest){const m=document.createElement('em');m.textContent=(src?' · ':'')+(rest.length>160?rest.slice(0,157)+'…':rest);t.appendChild(m);}
      r.append(i,t);b.appendChild(r);});
    b.onclick=()=>{sel=d;render();window.scrollTo(0,0);};
    host.appendChild(b);});
}
function renderLearning(){if(!document.body.classList.contains('learnmode'))return;fill();drawPast();}
window.renderLearning=renderLearning;

// day navigation (crosses months the same way the app does at midnight)
function goTo(dt){
  if(dt.getFullYear()===year&&dt.getMonth()===month0){sel=dt.getDate();render();return;}
  const d=dt.getDate();
  flush().then(()=>{year=dt.getFullYear();month0=dt.getMonth();return loadMonth();}).then(()=>{sel=Math.min(d,dim());render();});
}
$('lPrev').onclick=()=>goTo(new Date(year,month0,sel-1));
$('lNext').onclick=()=>{if(!$('lNext').disabled)goTo(new Date(year,month0,sel+1));};
$('lToday').onclick=()=>goTo(new Date(REAL.getFullYear(),REAL.getMonth(),REAL.getDate()));

const baseR=render;render=function(){baseR();renderLearning();};
})();
