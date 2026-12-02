// Glass theme: a dawn landscape behind frosted, see-through panels, with a green accent.
// On a tablet or PC (wide screens) the tabs become a side rail and Track is laid out in
// two columns: overview on the left, the selected day on the right. The classic dark theme
// is gone: Glass is the only look. Only the look changes; data and features are untouched.
(function(){
'use strict';
const KEY='tracker:theme';

// ---- the landscape, drawn here (no image files): sky, sun glow, misty ridges ----
function ridge(seed,base,amp,rough){
  let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const pts=[],N=48,oct=[[1,1],[2.3,.5],[5.1,.25],[11,.1*rough]];const ph=oct.map(()=>rnd()*Math.PI*2);
  for(let i=0;i<=N;i++){const x=i/N;let y=0;oct.forEach(([f,a],k)=>{y+=Math.sin(x*Math.PI*2*f+ph[k])*a;});pts.push([x*1600,base-y*amp]);}
  let d='M0,1000 L0,'+pts[0][1].toFixed(1);
  for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i];d+=' Q'+x0.toFixed(1)+','+y0.toFixed(1)+' '+((x0+x1)/2).toFixed(1)+','+((y0+y1)/2).toFixed(1);}
  return d+' L1600,'+pts[pts.length-1][1].toFixed(1)+' L1600,1000 Z';
}
function landscape(){
  const layers=[[7,560,60,1,'#4a6c7c',.75],[19,610,70,1.2,'#365564',.85],[31,680,80,1.4,'#243e4a',.95],[43,760,95,1.6,'#16282f',1],[57,860,110,2,'#0c171b',1]];
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">'
   +'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
   +'<stop offset="0" stop-color="#14303e"/><stop offset=".38" stop-color="#2c5869"/><stop offset=".55" stop-color="#7b8a86"/>'
   +'<stop offset=".64" stop-color="#e3a06a"/><stop offset=".7" stop-color="#f2c28c"/><stop offset="1" stop-color="#f2c28c"/></linearGradient>'
   +'<radialGradient id="sun" cx=".62" cy=".6" r=".35"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".95"/><stop offset=".25" stop-color="#ffc98a" stop-opacity=".45"/><stop offset="1" stop-color="#ffc98a" stop-opacity="0"/></radialGradient>'
   +'<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe7ea" stop-opacity="0"/><stop offset=".5" stop-color="#dfe7ea" stop-opacity=".55"/><stop offset="1" stop-color="#dfe7ea" stop-opacity="0"/></linearGradient>'
   +'<filter id="soft"><feGaussianBlur stdDeviation="14"/></filter></defs>'
   +'<rect width="1600" height="1000" fill="url(#sky)"/><rect width="1600" height="1000" fill="url(#sun)"/>'
   +layers.map(([sd,b,a,r,c,o],i)=>'<path d="'+ridge(sd,b,a,r)+'" fill="'+c+'" opacity="'+o+'"/>'+(i===1||i===2?'<rect x="-50" y="'+(b+20)+'" width="1700" height="140" fill="url(#mist)" filter="url(#soft)"/>':'')).join('')
   +'</svg>';
}

const css=document.createElement('style');
css.textContent=`
#glassBg{display:none;}
body.glass #glassBg{display:block;position:fixed;inset:0;z-index:-1;pointer-events:none;}
body.glass #glassBg svg{width:100%;height:100%;display:block;}
body.glass #glassBg::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,14,18,.38),rgba(8,14,18,.18) 40%,rgba(8,14,18,.42));}
body.glass{
  --paper:transparent;--card:rgba(20,30,34,.46);--ink:#F3F7F5;--muted:rgba(226,236,232,.66);--line:rgba(255,255,255,.13);
  --pine:#46C48A;--pine-soft:rgba(70,196,138,.18);--amber:#F0C27A;--amber-soft:rgba(240,194,122,.16);--track:rgba(255,255,255,.14);
  --shadow:0 10px 30px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.06);
  background:#14262d;font-family:'Outfit','Inter',system-ui,sans-serif;}
body.glass .card,body.glass .cal,body.glass .kpi,body.glass .chart,body.glass .sum-card,body.glass .tabs,body.glass .navbtn,body.glass .gcard,
body.glass .ins-card,body.glass .jcal,body.glass .jd,body.glass .jsearch,body.glass .jbtn,body.glass .tg,body.glass .wg,body.glass .cseg,body.glass .cbtn,
body.glass .cplan,body.glass .tlnote,body.glass #calNoteSec .rt-ed,body.glass .fcard,body.glass .tl,body.glass .tbox,body.glass .tmit,
body.glass #saveBar button{
  -webkit-backdrop-filter:blur(18px) saturate(150%);backdrop-filter:blur(18px) saturate(150%);border-color:rgba(255,255,255,.13)!important;}
body.glass .card,body.glass .cal,body.glass .kpi,body.glass .chart,body.glass .sum-card,body.glass .gcard,body.glass .ins-card,body.glass .jd,body.glass .tg,body.glass .wg{border-radius:20px;}
body.glass .month,body.glass .month b{color:#fff;}
body.glass .eyebrow{color:var(--pine);}
body.glass .ring circle:first-child{stroke:rgba(255,255,255,.16);}
body.glass #ringFill{stroke:var(--pine);}
body.glass .sec-label h2,body.glass .sum-head h2{color:#fff;}
body.glass .tab.on{background:var(--pine);color:#062015;}
body.glass #saveBar{background:linear-gradient(0deg,rgba(8,14,18,.55),transparent);border-top:0;}
body.glass #saveBar button{background:rgba(70,196,138,.9);color:#062015;}
body.glass .cfab{background:var(--pine);color:#062015;}
body.glass .tbox.deep,body.glass .tbox.quick,body.glass .tbox.plan,body.glass .tbox.pocket{background-color:rgba(20,30,34,.42);}
body.glass .tmit{background:rgba(60,24,24,.38);}
body.glass .fcard{background:linear-gradient(180deg,rgba(120,80,50,.34),rgba(20,30,34,.46));border-color:rgba(240,194,122,.3)!important;}
body.glass .tl{background:linear-gradient(180deg,rgba(110,90,40,.32),rgba(20,30,34,.46));border-color:rgba(240,194,122,.3)!important;}
body.glass .gcard.miss{background:rgba(110,90,40,.32);}
body.glass .gcard.won{background:linear-gradient(180deg,rgba(150,115,40,.42),rgba(60,50,25,.4));}
body.glass .tl .q,body.glass .chips button.on,body.glass .cseg button.on,body.glass .tl .chips button.on{background:rgba(255,255,255,.14);}
body.glass .tl .tin{background:rgba(0,0,0,.25);}
body.glass .wg .col.today{background:rgba(70,196,138,.09);}
body.glass .cell-num{background:rgba(18,28,32,.88);}
/* text boxes on glass */
body.glass .rt-ed,body.glass input[type=text],body.glass input[type=number],body.glass input[type=search],body.glass textarea{background:rgba(0,0,0,.22);}
body.glass .jsearch input,body.glass .gratbox input,body.glass .ttxt,body.glass .wo-note{background:none;}
/* ---- phone: glass tab bar at the bottom, like an app ---- */
@media (max-width:699px){
  body.glass{padding-bottom:calc(200px + env(safe-area-inset-bottom));}
  body.glass .tabs{position:fixed;left:12px;right:12px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:52;margin:0;border-radius:22px;padding:6px;
    background:rgba(16,26,30,.62);box-shadow:0 10px 30px rgba(0,0,0,.35);}
  body.glass .tabs .tab{display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 2px 6px;border-radius:16px;font-size:11.5px;}
  body.glass .tabs .tab::before{font-size:18px;line-height:1;}
  body.glass #tabTrack::before{content:'✓';}body.glass #tabCal::before{content:'🗓';}
  body.glass #tabDash::before{content:'📈';}body.glass #tabJournal::before{content:'📖';}body.glass #tabLearn::before{content:'📚';}body.glass #tabFcpo::before{content:'💹';}
  body.glass #saveBar{padding:8px 12px calc(8px + env(safe-area-inset-bottom));}
  body.glass #saveBar button{padding:10px 0;font-size:14px;}
  body.glass .cfab{bottom:calc(150px + env(safe-area-inset-bottom));}
  body.glass   body.glass.dashmode .tabs,body.glass.journalmode .tabs{bottom:calc(12px + env(safe-area-inset-bottom));}
  body.glass.dashmode,body.glass.journalmode{padding-bottom:calc(120px + env(safe-area-inset-bottom));}
  body.glass .jweeks{grid-template-columns:repeat(auto-fit,minmax(54px,1fr));gap:5px;}
  body.glass .jwk-b{padding:7px 2px 6px;}
}
/* ---- tablet / PC: side rail + two columns ---- */
@media (min-width:1000px){
  body.glass{padding-left:calc(124px + env(safe-area-inset-left));padding-right:28px;}
  body.glass .wrap{max-width:1180px;}
  body.glass .tabs{position:fixed;left:calc(16px + env(safe-area-inset-left));top:16px;bottom:16px;width:92px;flex-direction:column;justify-content:flex-start;gap:6px;
    padding:14px 8px;border-radius:24px;z-index:50;margin:0;}
  body.glass .tabs .tab{flex:none;display:flex;flex-direction:column;align-items:center;gap:5px;padding:12px 4px;border-radius:16px;font-size:12px;}
  body.glass .tabs .tab::before{font-size:20px;line-height:1;}
  body.glass #tabTrack::before{content:'✓';}body.glass #tabCal::before{content:'🗓';}
  body.glass #tabDash::before{content:'📈';}body.glass #tabJournal::before{content:'📖';}body.glass #tabLearn::before{content:'📚';}body.glass #tabFcpo::before{content:'💹';}
  body.glass .head{align-items:center;}
  body.glass .mnav{max-width:360px;}
  body.glass .gcols{display:grid;grid-template-columns:minmax(330px,400px) minmax(0,1fr);gap:22px;align-items:start;}
  body.glass .gcol{display:flex;flex-direction:column;min-width:0;}
  body.glass .gcol.l{position:sticky;top:16px;}
  body.glass .gcol>section,body.glass .gcol>.day-head{margin-top:0;}
  body.glass.dashmode #dash{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:16px;align-items:start;}
  body.glass #dash>*{grid-column:1/-1;order:10;min-width:0;}
  body.glass #dash>#insBox{order:-2;}body.glass #dash>.kpis{order:-1;}
  body.glass #dash>.chart:has(#cDaily){order:1;}
  body.glass #dash>.chart:has(#cPrayers){order:2;grid-column:auto;}
  body.glass #dash>.chart:has(#cHabits){order:3;grid-column:auto;grid-row:span 2;}
  body.glass #dash>.chart:has(#cWeekday){order:4;grid-column:1;}
  body.glass #dash>.chart:has(#dashTargets){order:5;grid-column:1/-1;}
  body.glass #saveBar{left:124px;}
}
`;
document.head.appendChild(css);
// Rounded type for the glass look.
const f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap';document.head.appendChild(f);

const bg=document.createElement('div');bg.id='glassBg';bg.setAttribute('aria-hidden','true');bg.innerHTML=landscape();
document.body.insertBefore(bg,document.body.firstChild);

// ---- two columns on wide screens (Track) ----
const wrap=document.querySelector('.wrap');
const leftSel=['.cal','#focusBox','#tlMini','.sum-head','#sumCard','#weekSec','#monthSec'];
const rightSel=['.day-head'];
let cols=null,placeholders=[];
function wide(){return window.innerWidth>=1000&&document.body.classList.contains('glass');}
function layout(){
  if(wide()&&!cols){
    const dh=wrap.querySelector('.day-head');if(!dh)return;
    // Everything from the day header to the daily review is "the day"; it goes on the right.
    const right=[];let n=dh;while(n){const nx=n.nextElementSibling;if(n.matches&&n.matches('.day-head,section')&&!n.matches('#weekSec,#monthSec,#calview,#dash,#journal'))right.push(n);
      if(n.id==='dailySec')break;n=nx;}
    const left=leftSel.map(s=>wrap.querySelector(s)).filter(Boolean);
    cols=document.createElement('div');cols.className='gcols trackOnly';
    const L=document.createElement('div');L.className='gcol l';const R=document.createElement('div');R.className='gcol r';cols.append(L,R);
    const anchor=wrap.querySelector('.cal');anchor.before(cols);
    placeholders=[];
    [...left.map(e=>[e,L]),...right.map(e=>[e,R])].forEach(([e,c])=>{const ph=document.createComment('g');e.before(ph);placeholders.push([ph,e]);c.appendChild(e);});
  }else if(!wide()&&cols){
    placeholders.forEach(([ph,e])=>{ph.replaceWith(e);});placeholders=[];cols.remove();cols=null;
  }
}
// ---- Glass is the only theme ----
document.body.classList.add('glass');
try{localStorage.removeItem(KEY);}catch(e){}
window.addEventListener('resize',layout);
// Charts are drawn at their shown width, so draw them again when the screen size changes.
let rT=0;window.addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(()=>{if(document.body.classList.contains('dashmode')&&typeof renderDashboard==='function')renderDashboard();},250);});
layout();
// Glass is ready: show the page (index.html keeps it hidden until now).
document.documentElement.classList.add('gready');
})();
