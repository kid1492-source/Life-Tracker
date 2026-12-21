// Plan tab: opens on today's day view (timeline of events, note, tasks); "‹ Month" shows the month
// followed by the day's tasks (the Task section, moved here from Track).
// Events are stored by the sync layer (window.trackerPlan) in tracker_plan_items.
// Uses the app's globals: year, month0, sel, days, REAL, MONTHS, DOW, dim(), firstDow(),
// dow(), render(), loadMonth(), flush(), richEditor(), rtHtml(), rtText(), TASK_COLS.
(function(){
'use strict';
const COLORS={green:'#7DCB7D',yellow:'#F2C14E',red:'#F07070'};
const COLOR_NAMES={green:'Green',yellow:'Yellow',red:'Red'};

// ---------- styles ----------
const css=document.createElement('style');
css.textContent=`
#calview{display:none;}
.calmode #calview{display:block;}
.cmg{padding:10px 6px 10px;margin-bottom:14px;}
.cmg .wd{margin-bottom:4px;}
.cgrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;}
.cc{position:relative;min-height:70px;border-radius:8px;padding:3px 2px;overflow:hidden;background:none;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;width:100%;min-width:0;}
.cc.empty{visibility:hidden;cursor:default;}
.cc .n{font-size:11.5px;font-weight:600;text-align:center;margin-bottom:3px;color:var(--ink);}
.cc.past .n{color:#D9A15C;}
.cc.today .n span{background:var(--pine);color:#fff;border-radius:99px;padding:0 6px;}
.cc.sel{background:#3A3935;box-shadow:inset 0 0 0 1.5px var(--ink);}
.cchip{font-size:9.5px;line-height:1.3;padding:1px 3px;border-radius:3px;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#1f1f1d;font-weight:600;}
.cchip.cx{text-decoration:line-through;opacity:.45;}
.cmore{font-size:9px;color:var(--muted);text-align:center;}
.clink{background:none;border:0;padding:0;margin-left:auto;color:var(--muted);font:600 12px 'Inter',sans-serif;cursor:pointer;}
.crow{display:flex;gap:11px;align-items:center;padding:11px 14px;border-top:1px solid var(--line);cursor:pointer;}
.crow:first-child{border-top:none;}
.crow .cbar{width:4px;align-self:stretch;border-radius:3px;flex:none;}
.crow .ctm{font-size:12px;color:var(--muted);font-weight:600;width:62px;flex:none;}
.crow .ctt{font-size:14px;font-weight:500;flex:1;min-width:0;overflow-wrap:anywhere;}
.crow.cx .ctt{text-decoration:line-through;color:var(--muted);}
.cempty{padding:14px 16px;color:var(--muted);font-size:13px;}
.cck{width:24px;height:24px;border-radius:7px;border:2px solid #4A4942;flex:none;display:flex;align-items:center;justify-content:center;background:none;padding:0;cursor:pointer;color:#fff;font:800 13px 'Inter',sans-serif;}
.cck.on{background:#43A047;border-color:#43A047;}
.cck.x{border-color:#A03030;color:#E25858;}
.cdh{display:flex;align-items:center;gap:8px;margin:0 2px 6px;}
.cdh .d{font-family:'Fraunces',serif;font-size:21px;font-weight:600;color:#D9A15C;}
.cdh .s{font-size:12px;color:var(--muted);font-weight:600;letter-spacing:.04em;text-transform:uppercase;}
.cdh .nav{margin-left:auto;display:flex;gap:6px;}
.cbtn{min-width:34px;height:34px;padding:0 10px;border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 13px 'Inter',sans-serif;cursor:pointer;}
.cdsum{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);font-weight:600;margin:0 2px 14px;min-height:24px;}
.tleft{margin-left:auto;background:#38301F;color:#F2C14E;border:0;border-radius:99px;padding:4px 10px;font:700 11.5px 'Inter',sans-serif;cursor:pointer;}
.ctl{position:relative;padding:4px 0;margin-bottom:18px;}
.ctl::before{content:'';position:absolute;left:58px;top:0;bottom:0;width:2px;background:#3C3B37;}
.cev{display:grid;grid-template-columns:50px minmax(0,1fr);gap:16px;position:relative;margin-bottom:8px;}
.cev .t{text-align:right;font-size:12px;font-weight:700;padding-top:8px;line-height:1.25;}
.cev .t small{display:block;font-weight:500;color:var(--muted);font-size:11px;}
.cev .dot{position:absolute;left:54px;top:11px;width:10px;height:10px;border-radius:50%;border:2px solid var(--paper);}
.cblk{border-radius:11px;padding:9px 10px 9px 12px;display:flex;gap:10px;align-items:flex-start;border-left:4px solid;cursor:pointer;min-width:0;}
.cblk.ov{margin-left:18px;}
.cblk .bt{font-size:14px;font-weight:600;line-height:1.3;overflow-wrap:anywhere;}
.cblk .bs{font-size:11.5px;color:var(--muted);margin-top:2px;}
.cblk .bn{font-size:12px;color:var(--muted);margin-top:4px;max-height:3.9em;overflow:hidden;}
.cblk .bn ul,.cblk .bn ol{margin:2px 0;padding-left:18px;}
.cblk .cck{margin-left:auto;}
.cblk.cx{opacity:.6;}
.cblk.cx .bt{text-decoration:line-through;color:var(--muted);}
.cnowtag{color:#F07070;font-weight:700;}
.cgap{display:grid;grid-template-columns:50px minmax(0,1fr);gap:16px;margin:2px 0 10px;}
.cgap span{grid-column:2;font-size:11.5px;color:var(--muted);border:1px dashed #4A4942;border-radius:9px;padding:5px 10px;font-weight:600;}
.cnow{display:grid;grid-template-columns:50px minmax(0,1fr);gap:16px;align-items:center;margin:0 0 10px;}
.cnow .t{text-align:right;font-size:11px;font-weight:800;color:#F07070;}
.cnow .ln{height:2px;background:#F07070;position:relative;}
.cnow .ln::before{content:'';position:absolute;left:-12px;top:-4px;width:10px;height:10px;border-radius:50%;background:#F07070;}
.ctlempty{background:var(--card);border:1px dashed var(--line);border-radius:14px;padding:16px;color:var(--muted);font-size:13px;text-align:center;margin-bottom:18px;}
.cfab{position:fixed;right:max(18px,calc(50% - 262px));bottom:calc(112px + env(safe-area-inset-bottom));z-index:60;width:58px;height:58px;border-radius:50%;background:var(--pine);color:#fff;border:0;font-size:30px;line-height:1;box-shadow:0 6px 18px rgba(0,0,0,.5);cursor:pointer;display:none;}
.calmode .cfab{display:block;}
.csheet-wrap{position:fixed;inset:0;z-index:90;display:none;}
.csheet-wrap.open{display:block;}
.csheet-wrap .dim{position:absolute;inset:0;background:rgba(0,0,0,.55);}
.csheet{position:absolute;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;max-height:90vh;overflow:auto;background:#2b2b29;border-radius:22px 22px 0 0;border-top:1px solid #444;padding:10px 16px calc(20px + env(safe-area-inset-bottom));}
.csheet .grab{width:40px;height:5px;border-radius:9px;background:#555;margin:0 auto 10px;}
.csheet h3{margin:0 0 12px;font-size:15px;font-weight:700;}
.cin{width:100%;background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:11px 12px;font:500 15px 'Inter',sans-serif;color:var(--ink);margin-bottom:9px;}
.cin:focus{outline:none;border-color:var(--pine);}
.cin.title{font-size:16px;font-weight:600;}
.cfld{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:4px 6px 4px 12px;margin-bottom:9px;}
.cfld span{color:var(--muted);font-size:12.5px;font-weight:600;}
.cfld input{background:none;border:0;color:var(--ink);font:500 15px 'Inter',sans-serif;padding:8px 4px;text-align:right;color-scheme:dark;min-width:0;}
.cfld input:focus{outline:none;}
.ctwo{display:flex;gap:8px;}.ctwo .cfld{flex:1;min-width:0;}
.clbl{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700;margin:8px 2px 8px;}
.cswatch{display:flex;gap:14px;margin:0 2px 8px;}
.cswatch button{width:42px;height:42px;border-radius:50%;border:0;cursor:pointer;color:#1f1f1d;font:900 16px 'Inter',sans-serif;}
.cswatch button.on{box-shadow:0 0 0 2px #2b2b29,0 0 0 4px var(--ink);}
.cerr{color:#F07070;font-size:12.5px;min-height:16px;margin:6px 2px 4px;}
.cacts{display:flex;gap:8px;margin-top:6px;}
.cacts button{flex:1;padding:13px;border-radius:12px;font:700 15px 'Inter',sans-serif;cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--ink);}
.cacts .csave{flex:2;background:var(--pine);border-color:var(--pine);color:#fff;}
.cacts .cdel{color:#F07070;}
#calview #taskSec{margin-top:4px;}
.cplan{background:#38301F;border:1px solid #6b5426;border-radius:14px;padding:11px 13px;margin-bottom:12px;}
.cplan .bt{font-size:13.5px;font-weight:700;color:#F2C14E;}
.cplan .bs{font-size:12px;color:var(--muted);margin:2px 0 9px;}
.cplan .bb{display:flex;gap:8px;}
.cplan .bb button{flex:1;padding:10px;border-radius:10px;font:700 13px 'Inter',sans-serif;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;}
.cplan .bb button.go{flex:2;background:#43A047;border-color:#43A047;color:#fff;}
.planbtn{margin-left:auto;background:var(--pine-soft);border:1px solid var(--pine);color:var(--ink);font:700 12px 'Inter',sans-serif;border-radius:9px;padding:7px 10px;white-space:nowrap;cursor:pointer;flex:none;}
#calNoteSec{margin-bottom:18px;}
#calNoteSec .rt{margin-top:0;}
#calNoteSec .rt-ed{min-height:80px;background:var(--card);}
.cnote-meta{display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin:6px 2px 0;}
.cc .npen{font-size:9px;color:var(--muted);text-align:center;line-height:1;margin-top:auto;}
.cseg{display:flex;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:4px;margin:0 0 14px;}
.cseg button{flex:1;border:0;background:none;color:var(--muted);font:700 13px 'Inter',sans-serif;padding:8px 0;border-radius:9px;cursor:pointer;}
.cseg button.on{background:#3A3935;color:var(--ink);}
/* Things to buy */
#calBuy .card.bybox{padding:14px 14px 6px;margin:0 0 14px;}
.byadd{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding-bottom:12px;border-bottom:1px solid var(--line);}
.byadd input{flex:1 1 220px;min-width:0;background:rgba(255,255,255,.06);border:1px solid var(--line);border-radius:12px;color:var(--ink);font-family:inherit;font-size:15px;padding:11px 12px;}
.byadd input:focus{outline:none;border-color:rgba(255,255,255,.35);}
.bylbl{display:flex;gap:6px;}
.bylbl button,.bytag{font-family:inherit;font-size:12.5px;font-weight:700;border-radius:99px;padding:7px 11px;border:1px solid var(--line);background:none;color:var(--muted);cursor:pointer;white-space:nowrap;}
.bylbl button.on[data-i="1"],.bytag.imp{background:rgba(226,88,88,.16);border-color:rgba(226,88,88,.55);color:#F08A8A;}
.bylbl button.on[data-i="0"],.bytag.later{background:rgba(125,203,125,.10);border-color:rgba(125,203,125,.40);color:#8FD18F;}
.bygo{margin-left:auto;background:var(--pine);color:#062015;border:0;border-radius:12px;font-family:inherit;font-weight:800;font-size:14px;padding:10px 18px;cursor:pointer;}
.bygrp{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;color:var(--muted);margin:14px 2px 2px;}
.byrow{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid rgba(255,255,255,.06);}
.bygrp+.byrow{border-top:0;}
.byck{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:none;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#062015;font-size:14px;font-weight:900;padding:0;}
.byrow.done .byck{background:#43A047;border-color:#43A047;}
.bymain{flex:1;min-width:0;display:flex;flex-direction:column;}
.byt{width:100%;min-width:0;background:none;border:0;color:var(--ink);font-family:inherit;font-size:15px;font-weight:500;padding:3px 0 1px;}
.byn{width:100%;min-width:0;background:none;border:0;color:#F2C14E;font-family:inherit;font-size:12.5px;font-weight:600;line-height:1.4;padding:1px 0 2px;resize:none;overflow:hidden;display:block;}
body .byrow textarea.byn{background:none!important;border:0!important;box-shadow:none!important;border-radius:0;margin:0;}
.byn::placeholder{color:var(--muted);opacity:.45;font-weight:500;}
.byn:focus::placeholder{opacity:.8;}
.byn:focus{outline:none;border-bottom:1px solid rgba(255,255,255,.25);}
.byadd .bynotein{flex:1 1 100%;font-size:13.5px;padding:9px 12px;}
.byt:focus{outline:none;border-bottom:1px solid rgba(255,255,255,.3);}
.byrow.done .byt{text-decoration:line-through;color:var(--muted);}
.byx{flex:none;background:none;border:0;color:var(--muted);font-size:18px;line-height:1;cursor:pointer;padding:4px 6px;opacity:.6;}
.byx:hover{opacity:1;}
.byempty{color:var(--muted);font-size:14px;padding:14px 2px 10px;}
.byrow.going .byck{background:#43A047;border-color:#43A047;}
.byrow.going .byt{text-decoration:line-through;color:var(--muted);}
.byrow.going{opacity:0;transition:opacity .35s .25s;}
.byundo{display:none;align-items:center;gap:12px;margin:0 2px;padding:11px 14px;border-radius:12px;background:rgba(67,160,71,.16);border:1px solid rgba(67,160,71,.45);font-size:14px;}
.byundo.on{display:flex;}
.byundo span{flex:1;min-width:0;overflow-wrap:anywhere;}
.byundo button{flex:none;background:none;border:0;color:var(--ink);font-family:inherit;font-weight:800;font-size:14px;text-decoration:underline;cursor:pointer;padding:2px 0;}
/* time grid (Day) */
.tg{position:relative;margin:0 0 18px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px 8px 6px 0;}
.tg .hrs{position:relative;}
.tg .hl{position:absolute;left:0;right:0;border-top:1px solid #3A3934;}
.tg .hl span{position:absolute;left:0;width:46px;text-align:right;top:-8px;font-size:10.5px;font-weight:600;color:#7C7A72;font-variant-numeric:tabular-nums;}
.tg .hl.half{border-top:1px dashed #302F2C;}
.tg .lane{position:absolute;left:54px;right:0;top:0;bottom:0;}
.tg .slot{position:absolute;left:0;right:0;cursor:copy;}
.tg .slot:hover{background:rgba(255,255,255,.025);}
.tgb{position:absolute;border-radius:9px;border-left:4px solid;padding:5px 8px 4px;overflow:hidden;cursor:pointer;display:flex;gap:6px;align-items:flex-start;box-shadow:0 0 0 1.5px var(--card);min-width:0;}
.tgb .b{min-width:0;flex:1;}
.tgb .bt{font-size:13px;font-weight:650;line-height:1.25;overflow:hidden;text-overflow:ellipsis;}
.tgb .bs{font-size:11px;color:var(--muted);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.tgb.short{padding-top:2px;align-items:center;}
.tgb.short .bt{white-space:nowrap;font-size:12px;}
.tgb.short .bs{display:none;}
.tgb .cck{flex:none;transform:scale(.82);transform-origin:top right;margin:-2px -2px 0 0;}
.tgb.cx{opacity:.55;}.tgb.cx .bt{text-decoration:line-through;}
.tgb.dn .bt::after{content:' ✓';color:#6CCB73;}
.tgnow{position:absolute;left:48px;right:0;height:2px;background:#F07070;z-index:3;pointer-events:none;}
.tgnow::before{content:'';position:absolute;left:-5px;top:-4px;width:10px;height:10px;border-radius:50%;background:#F07070;}
.tgnow span{position:absolute;right:4px;top:-17px;font-size:10.5px;font-weight:800;color:#F07070;background:var(--card);padding:0 4px;border-radius:4px;}
.tg.tgc{padding:10px 10px 6px 0;display:flex;flex-direction:column;gap:6px;}
.tg.tgc .hrs{margin:10px 0 6px;}
.tgfree{display:flex;align-items:center;gap:8px;width:calc(100% - 10px);margin-left:10px;background:none;border:1px dashed rgba(255,255,255,.14);border-radius:10px;
  padding:7px 12px;color:var(--muted);font:600 12.5px 'Inter',sans-serif;cursor:pointer;text-align:left;}
.tgfree .fl{flex:1;min-width:0;}
.tgfree .fa{color:var(--pine);font-weight:700;flex:none;}
.tgfree:hover{border-color:var(--pine);}
.tgfree.only{padding:12px 14px;font-size:13.5px;}
.tgfree.now{border-style:solid;border-color:rgba(240,112,112,.5);color:#F07070;}
.tgfree.end{border-color:transparent;padding-top:4px;padding-bottom:4px;}
.tgnowrow{margin-left:10px;display:flex;align-items:center;gap:8px;color:#F07070;font-size:12px;font-weight:800;}
.tgnowrow::before{content:'';width:9px;height:9px;border-radius:50%;background:#F07070;flex:none;}
.tgnowrow::after{content:'';flex:1;height:2px;background:#F07070;opacity:.6;}
.tgempty{font-size:12.5px;color:var(--muted);margin:-8px 2px 14px;}
/* week grid */
.wg{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 6px 8px 0;margin:0 0 18px;overflow:hidden;}
.wg .hd{display:grid;grid-template-columns:34px repeat(7,minmax(0,1fr));gap:3px;margin-bottom:6px;}
.wg .dh{text-align:center;border-radius:8px;padding:4px 0;cursor:pointer;}
.wg .dh b{display:block;font-family:'Fraunces',serif;font-size:17px;font-weight:600;color:var(--ink);line-height:1.1;}
.wg .dh small{font-size:9.5px;font-weight:700;letter-spacing:.06em;color:var(--muted);text-transform:uppercase;}
.wg .dh.today{background:var(--pine);}
.wg .dh.today b,.wg .dh.today small{color:#fff;}
.wg .bd{position:relative;display:grid;grid-template-columns:34px repeat(7,minmax(0,1fr));gap:3px;}
.wg .hl{position:absolute;left:34px;right:0;border-top:1px solid #353431;}
.wg .hl span{position:absolute;left:-34px;width:30px;text-align:right;top:-7px;font-size:9.5px;font-weight:600;color:#7C7A72;}
.wg .col{position:relative;border-radius:6px;}
.wg .col.today{background:rgba(217,119,87,.07);}
.wgb{position:absolute;left:1px;right:1px;border-radius:5px;border-left:3px solid;padding:2px 3px;overflow:hidden;cursor:pointer;font-size:10.5px;font-weight:650;line-height:1.2;color:var(--ink);box-shadow:0 0 0 1px var(--card);}
.wgb small{display:block;font-size:9px;font-weight:600;color:var(--muted);}
.wgb.cx{opacity:.5;text-decoration:line-through;}
.wg .nowl{position:absolute;height:2px;background:#F07070;z-index:3;pointer-events:none;}
.cwkh{display:flex;align-items:center;gap:8px;margin:0 2px 10px;}
#calWeek .card.cwnote{margin:14px 0 0;padding:14px 14px 12px;}
.cwnote .nh{display:flex;align-items:baseline;gap:8px;margin:0 2px 8px;}
.cwnote .nh b{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#D9A15C;font-weight:800;}
.cwnote .nh span{margin-left:auto;font-size:12px;color:var(--muted);}
.cwnote .rt{margin-top:0;}
.cwnote .rt-ed{background:rgba(0,0,0,.18);}
.cwkh .t{font-family:'Fraunces',serif;font-size:19px;font-weight:600;color:#D9A15C;}
.cwkh .nav{margin-left:auto;display:flex;gap:6px;}
.cc .cwon{position:absolute;top:5px;right:5px;width:6px;height:6px;border-radius:50%;background:#6CCB73;}
.cnoteprev{padding:10px 14px 0;border-top:1px solid var(--line);font-size:13px;line-height:1.45;color:var(--ink);cursor:pointer;max-height:6.2em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 55%,transparent);mask-image:linear-gradient(#000 55%,transparent);}
.cchip.rem{background:rgba(242,193,78,.16)!important;color:var(--ink);border-left:2px solid #F2C14E;border-radius:2px 3px 3px 2px;font-weight:600;}
@media (max-width:699px){.cchip.rem{white-space:normal;text-overflow:clip;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:break-word;padding:1px 2px;}}
.cc .cevd{position:absolute;top:6px;left:5px;width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.45);}
.crow .cpin{width:22px;flex:none;text-align:center;font-size:14px;}
.crow .crep,.cdrem .crep,.remstrip .crep{font-size:11.5px;color:var(--muted);font-weight:600;flex:none;}
.cskind{margin:0 0 12px;}
.crep-seg{margin:0 0 8px;}
.cdrem{display:flex;flex-direction:column;gap:6px;margin:0 0 12px;}
.cdrem button,.remstrip button{display:flex;align-items:center;gap:9px;width:100%;text-align:left;background:rgba(242,193,78,.10);border:1px solid rgba(242,193,78,.30);border-radius:12px;padding:9px 12px;color:var(--ink);font:600 14px 'Inter',sans-serif;cursor:pointer;}
.cdrem .w,.remstrip .w{font-size:11.5px;color:#F2C14E;font-weight:700;flex:none;}
.cdrem .t,.remstrip .t{flex:1;min-width:0;overflow-wrap:anywhere;}
.remstrip{display:flex;flex-direction:column;gap:6px;margin:0 0 16px;}
.remstrip .w{min-width:74px;}
.cnoteprev ul,.cnoteprev ol{margin:2px 0;padding-left:18px;}
.cnoteprev .lbl{display:block;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700;margin-bottom:2px;}
`;
document.head.appendChild(css);

// ---------- markup ----------
const view=document.createElement('div');
view.id='calview';
view.innerHTML=`
<div class="cseg" id="calSeg"><button type="button" data-m="month">Month</button><button type="button" data-m="week">Week</button><button type="button" data-m="day">Day</button><button type="button" data-m="buy">🛒 To buy</button></div>
<div id="calWeek">
  <div class="cwkh"><span class="t" id="cwTitle"></span><span class="nav"><button type="button" class="cbtn" id="cwToday">This week</button><button type="button" class="cbtn" id="cwPrev" aria-label="Previous week">‹</button><button type="button" class="cbtn" id="cwNext" aria-label="Next week">›</button></span></div>
  <div class="wg" id="cwGrid"></div>
  <section class="card cwnote"><div class="nh"><b>📝 Notes for this week</b><span id="cwNoteWk"></span></div>
    <div id="cwNote" data-ph="What's on your mind this week: priorities, things to remember…" data-min="90"></div></section>
</div>
<div id="calBuy">
  <section class="card bybox">
    <div class="byadd"><input id="byText" type="text" maxlength="120" placeholder="Add something to buy…" autocomplete="off">
      <div class="bylbl" id="byLbl"><button type="button" data-i="1">❗ Important</button><button type="button" data-i="0">🕒 Later</button></div>
      <button type="button" class="bygo" id="byGo">Add</button>
      <input id="byNote" class="bynotein" type="text" maxlength="160" placeholder="Note (optional), e.g. wait for 1.1 sale" autocomplete="off"></div>
    <div id="byList"></div>
  </section>
  <div class="byundo" id="byUndo" role="status" aria-live="polite"></div>
</div>
<div id="calMonth">
  <div class="card cmg"><div class="wd"><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div><div class="cgrid" id="calGrid"></div></div>
  <div class="sec-label"><span class="dot"></span><h2 id="calSelTitle"></h2><button type="button" class="clink" id="calOpen">Open day ›</button></div>
  <div class="card" id="calSelCard"></div>
</div>
<div id="calDay">
  <div class="cplan" id="calPlan" style="display:none"><div class="bt" id="cpTitle"></div><div class="bs">Add events, tasks and a note. Then tap Done.</div>
    <div class="bb"><button type="button" id="cpBack">Back to Track</button><button type="button" class="go" id="cpDone">✓ Done planning</button></div></div>
  <div class="cdh"><button type="button" class="cbtn" id="calBack" aria-label="Back to month">‹ Month</button><span class="d" id="cdDay"></span><span class="s" id="cdMon"></span>
    <span class="nav"><button type="button" class="cbtn" id="cdPrev" aria-label="Previous day">‹</button><button type="button" class="cbtn" id="cdNext" aria-label="Next day">›</button></span></div>
  <div class="cdrem" id="cdRem"></div>
  <div class="cdsum"><span id="cdSum"></span><button type="button" class="tleft" id="cdLeft"></button></div>
  <div class="ctl" id="calTL"></div>
  <section id="calNoteSec">
    <div class="sec-label"><span class="dot" style="background:#D9A15C"></span><h2>Note</h2></div>
    <div id="calNote" data-ph="Write a little about this day — plans, reminders, thoughts…" data-min="80"></div>
    <div class="cnote-meta"><span>Saved with this day</span><span id="calNoteCount"></span></div>
  </section>
</div>`;
const wrap=document.querySelector('.wrap');
wrap.insertBefore(view,document.getElementById('tip'));
const dayEl=view.querySelector('#calDay'), monthEl=view.querySelector('#calMonth'), weekEl=view.querySelector('#calWeek');

// The Task section moves from Track to the Calendar day view (same lists, same data).
const taskSec=document.getElementById('taskSec');
if(taskSec){taskSec.classList.remove('trackOnly');dayEl.appendChild(taskSec);
  const h=taskSec.querySelector('h2');if(h)h.textContent='Tasks';}

const fab=document.createElement('button');
fab.type='button';fab.className='cfab';fab.textContent='+';fab.setAttribute('aria-label','Add event');
document.body.appendChild(fab);

const sheetWrap=document.createElement('div');
sheetWrap.className='csheet-wrap';
sheetWrap.innerHTML=`<div class="dim"></div>
<div class="csheet" role="dialog" aria-modal="true" aria-labelledby="csTitle">
  <div class="grab"></div><h3 id="csTitle">New event</h3>
  <div class="cseg cskind" id="csKind"><button type="button" data-k="rem">📌 Reminder</button><button type="button" data-k="event">🕘 Event</button></div>
  <input class="cin title" id="csName" maxlength="200" placeholder="Event title" autocomplete="off">
  <label class="cfld"><span>Date</span><input type="date" id="csDate"></label>
  <div class="ctwo" id="csTimes"><label class="cfld"><span>Start</span><input type="time" id="csStart"></label><label class="cfld"><span>End</span><input type="time" id="csEnd"></label></div>
  <div id="csRepWrap"><p class="clbl">Repeat</p><div class="cseg crep-seg" id="csRep"><button type="button" data-r="">Once</button><button type="button" data-r="monthly">Every month</button><button type="button" data-r="yearly">Every year</button></div></div>
  <p class="clbl" id="csColLbl">Colour</p><div class="cswatch" id="csColors"></div>
  <p class="clbl">Note</p><div id="csNote" data-ph="Optional note…"></div>
  <div class="cerr" id="csErr"></div>
  <div class="cacts"><button type="button" class="cdel" id="csDel">Delete</button><button type="button" id="csCancel">Cancel</button><button type="button" class="csave" id="csSave">Save event</button></div>
</div>`;
document.body.appendChild(sheetWrap);
const $=id=>document.getElementById(id);

// ---------- day note: stored in the day's row as planNote, synced like ticks ----------
const noteCount=v=>{const n=rtText(v).length;$('calNoteCount').textContent=n?n+' chars':'';};
const dayNoteEd=richEditor(document.getElementById('calNote'),v=>{dayObj(sel).planNote=v;noteCount(v);scheduleSave();});
const planNoteOf=d=>(days[d]&&typeof days[d].planNote==='string')?days[d].planNote:'';

// ---------- helpers ----------
const P=()=>window.trackerPlan;
const pad=n=>String(n).padStart(2,'0');
const iso=(y,m0,d)=>y+'-'+pad(m0+1)+'-'+pad(d);
const selIso=()=>iso(year,month0,sel);
const todayIso=()=>iso(REAL.getFullYear(),REAL.getMonth(),REAL.getDate());
const mins=t=>{if(!t||!/^\d\d:\d\d$/.test(t))return null;return +t.slice(0,2)*60+ +t.slice(3,5);};
const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
function fmt(t,ampm){const m=mins(t);if(m==null)return '';let h=Math.floor(m/60);const ap=h>=12?'PM':'AM';h=h%12||12;
  return h+':'+pad(m%60)+(ampm?' '+ap:'');}
function dur(m){const h=Math.floor(m/60),r=m%60;return [h?h+'h':'',r?r+'m':''].filter(Boolean).join(' ')||'0m';}
const newId=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,10);
function items(){const all=P()?P().all():{};return Object.keys(all).map(id=>Object.assign({id},all[id])).filter(x=>x&&!x.deleted&&x.day);}
// A reminder is an item with a date but no time. It can repeat every month or every year.
const isRem=x=>mins(x.start_time)==null;
function remHits(r,dIso){
  if(r.day===dIso)return true;
  if(!r.recur||dIso<r.day)return false;
  const y=+dIso.slice(0,4),m=+dIso.slice(5,7),d=+dIso.slice(8,10),last=new Date(y,m,0).getDate(),rd=+r.day.slice(8,10);
  if(r.recur==='yearly')return +r.day.slice(5,7)===m&&Math.min(rd,last)===d;
  if(r.recur==='monthly')return Math.min(rd,last)===d;
  return false;
}
function remindersOn(dIso,list){return (list||items()).filter(x=>isRem(x)&&remHits(x,dIso)).sort((a,b)=>String(a.title).localeCompare(String(b.title)));}
const REP={monthly:'Every month',yearly:'Every year'};
function eventsOn(day,list){return (list||items()).filter(x=>x.day===day&&!isRem(x)).sort((a,b)=>
  (a.start_time||'').localeCompare(b.start_time||'')||(a.end_time||'').localeCompare(b.end_time||'')||String(a.title).localeCompare(String(b.title)));}
function tasksLeft(){const T=(days[sel]&&days[sel].tasks)||{};let n=0;
  (typeof TASK_LISTS!=='undefined'?TASK_LISTS:TASK_COLS).forEach(([c])=>(T[c]||[]).forEach(x=>{if(x&&String(x.t||'').trim()&&!x.d&&!x.sk)n++;}));return n;}
function check(st,onTap,label){const b=document.createElement('button');b.type='button';
  b.className='cck'+(st===1?' on':st===2?' x':'');b.textContent=st===1?'✓':st===2?'✕':'';
  b.setAttribute('aria-label',label+': '+(st===1?'done':st===2?'cancelled':'not yet')+'. Tap to change.');
  b.onclick=e=>{e.stopPropagation();onTap();};return b;}
function cycle(ev){P().put({id:ev.id,status:((ev.status||0)+1)%3});render();}

let mode='day';

// ---------- month view: reminders only ----------
// Month is for remembering dated things (birthdays, renewals, bills). Timed events live in Day and Week;
// a day that has some only gets a faint dot.
function remRow(r,whenTxt,sub){
  const b=document.createElement('button');b.type='button';
  const w=document.createElement('span');w.className='w';w.textContent=whenTxt;
  const t=document.createElement('span');t.className='t';t.textContent=r.title;
  b.append(w,t);
  if(sub){const x=document.createElement('span');x.className='crep';x.textContent=sub;b.appendChild(x);}
  b.onclick=()=>openSheet(r);return b;}
function renderMonth(list){
  const g=$('calGrid');g.innerHTML='';
  const n=dim(),fd=firstDow(),tIso=todayIso();
  for(let i=0;i<fd;i++){const e=document.createElement('div');e.className='cc empty';g.appendChild(e);}
  for(let d=1;d<=n;d++){
    const dIso=iso(year,month0,d),rems=remindersOn(dIso,list),nev=eventsOn(dIso,list).length;
    const b=document.createElement('button');b.type='button';
    b.className='cc'+(dIso<tIso?' past':'')+(dIso===tIso?' today':'')+(d===sel?' sel':'');
    const num=document.createElement('div');num.className='n';
    if(dIso===tIso){const s=document.createElement('span');s.textContent=d;num.appendChild(s);}else num.textContent=d;
    b.appendChild(num);
    rems.slice(0,2).forEach(r=>{const c=document.createElement('div');c.className='cchip rem';c.textContent=r.title;b.appendChild(c);});
    if(rems.length>2){const m=document.createElement('div');m.className='cmore';m.textContent='+'+(rems.length-2)+' more';b.appendChild(m);}
    if(nev){const e=document.createElement('div');e.className='cevd';e.setAttribute('aria-hidden','true');b.appendChild(e);}
    if(typeof dayWon==='function'&&dayWon(days[d])){const w=document.createElement('div');w.className='cwon';w.title='Day won';w.setAttribute('aria-hidden','true');b.appendChild(w);}
    if(rtText(planNoteOf(d))){const pn=document.createElement('div');pn.className='npen';pn.textContent='✎';pn.setAttribute('aria-hidden','true');b.appendChild(pn);}
    b.setAttribute('aria-label',dow(d)+' '+d+' '+MONTHS[month0]+(rems.length?', '+rems.length+' reminder'+(rems.length>1?'s':''):'')+(nev?', '+nev+' event'+(nev>1?'s':''):'')+(rtText(planNoteOf(d))?', has a note':''));
    b.onclick=()=>{if(sel===d){openDay();return;}sel=d;render();};
    g.appendChild(b);
  }
  $('calSelTitle').textContent=dow(sel)+' '+sel+' '+MONTHS[month0].slice(0,3);
  const card=$('calSelCard');card.innerHTML='';
  const rems=remindersOn(selIso(),list),nev=eventsOn(selIso(),list).length;
  rems.forEach(r=>{const row=document.createElement('div');row.className='crow';
    const pin=document.createElement('span');pin.className='cpin';pin.textContent='📌';
    const tt=document.createElement('span');tt.className='ctt';tt.textContent=r.title;
    row.append(pin,tt);
    if(REP[r.recur]){const rp=document.createElement('span');rp.className='crep';rp.textContent=REP[r.recur];row.appendChild(rp);}
    row.onclick=()=>openSheet(r);card.appendChild(row);});
  const nt=planNoteOf(sel);
  if(rtText(nt)){const np=document.createElement('div');np.className='cnoteprev';
    const l=document.createElement('span');l.className='lbl';l.textContent='Note';
    const body=document.createElement('div');body.innerHTML=rtHtml(nt);np.append(l,body);np.onclick=openDay;card.appendChild(np);}
  const left=tasksLeft();
  const foot=document.createElement('div');foot.className='cempty';foot.style.cursor='pointer';
  foot.textContent=(rems.length?'':'No reminders. Tap + to add one. ')+(nev?nev+' event'+(nev>1?'s':'')+' · ':'')+(left?left+' task'+(left>1?'s':'')+' left · ':'')+'Open day ›';
  if(left){foot.style.color='#F2C14E';}
  foot.onclick=openDay;card.appendChild(foot);
}

// ---------- day view ----------
function renderDay(list){
  $('cdDay').textContent=dow(sel)+' '+sel;$('cdMon').textContent=MONTHS[month0];
  const dIso=selIso(),evs=eventsOn(dIso,list);
  const rb=$('cdRem');rb.innerHTML='';
  remindersOn(dIso,list).forEach(r=>rb.appendChild(remRow(r,'📌',REP[r.recur])));
  rb.style.display=rb.children.length?'':'none';
  dayNoteEd.set(planNoteOf(sel));noteCount(planNoteOf(sel));
  const done=evs.filter(e=>e.status===1).length,cx=evs.filter(e=>e.status===2).length;
  $('cdSum').textContent=evs.length?('Events '+done+' of '+evs.length+' done'+(cx?' · '+cx+' cancelled':'')):'No events';
  const left=tasksLeft(),lb=$('cdLeft');
  lb.style.display=left?'':'none';lb.textContent=left+' task'+(left>1?'s':'')+' left ↓';
  drawDayGrid($('calTL'),dIso,evs);
}

// ---------- time grids ----------
// Events that overlap sit side by side: each gets a column within its group of overlapping events.
function layoutCols(evs){
  const items=evs.map(ev=>{const s=mins(ev.start_time);return {ev,s,e:Math.max((mins(ev.end_time)||s+30),s+15)};}).sort((a,b)=>a.s-b.s||b.e-a.e);
  let group=[],gEnd=-1;
  const close=()=>{const n=Math.max(...group.map(x=>x.c))+1;group.forEach(x=>x.n=n);group=[];};
  items.forEach(it=>{
    if(group.length&&it.s>=gEnd)close();
    const used=new Set(group.filter(x=>x.e>it.s).map(x=>x.c));let c=0;while(used.has(c))c++;
    it.c=c;group.push(it);gEnd=Math.max(gEnd,it.e);});
  if(group.length)close();
  return items;
}
function hourRange(list,lo,hi){let a=lo*60,b=hi*60;
  list.forEach(ev=>{const s=mins(ev.start_time),e=mins(ev.end_time)||s;if(s!=null){a=Math.min(a,s);b=Math.max(b,e,s+30);}});
  return [Math.floor(a/60),Math.min(24,Math.ceil(b/60))];}
const hourName=h=>h===0||h===24?'12 AM':h===12?'12 PM':(h%12)+(h<12?' AM':' PM');
// Day: only the time that has events takes space. Events that touch or overlap form a block
// drawn to scale; the empty time between blocks is one thin "free" line you can tap to fill.
function drawDayGrid(host,dIso,evs){
  host.innerHTML='';host.className='';
  const isToday=dIso===todayIso(),n=new Date(),nm=n.getHours()*60+n.getMinutes();
  const card=document.createElement('div');card.className='tg tgc';host.appendChild(card);
  const nowRow=(label)=>{const r=document.createElement('div');r.className='tgnowrow';
    const t=document.createElement('span');t.textContent='Now '+fmt(hm(nm),true)+(label?' · '+label:'');r.appendChild(t);return r;};
  if(!evs.length){
    const e=document.createElement('button');e.type='button';e.className='tgfree only';
    e.innerHTML='<span class="fl">No events</span><span class="fa">+ Add</span>';
    e.onclick=()=>openSheet(null,isToday?Math.min(23*60,(n.getHours()+1)*60):9*60,dIso);
    card.appendChild(e);return;
  }
  // Group into blocks of events that overlap or sit less than 30 min apart.
  const items=evs.map(ev=>{const s=mins(ev.start_time);return {ev,s,e:Math.max(mins(ev.end_time)||s+30,s+15)};}).sort((a,b)=>a.s-b.s);
  const groups=[];
  items.forEach(it=>{const g=groups[groups.length-1];if(g&&it.s<g.e+30){g.items.push(it);g.e=Math.max(g.e,it.e);}else groups.push({s:it.s,e:it.e,items:[it]});});
  const PX=44,free=m=>{const h=Math.floor(m/60),r=m%60;return (h?h+'h':'')+(r?(h?' ':'')+r+'m':'')+' free';};
  const gapRow=(a,b)=>{const r=document.createElement('button');r.type='button';r.className='tgfree';
    const nowIn=isToday&&nm>=a&&nm<b;if(nowIn)r.classList.add('now');
    r.innerHTML='<span class="fl"></span><span class="fa">+ Add</span>';
    r.querySelector('.fl').textContent=(nowIn?'Now '+fmt(hm(nm),true)+' · ':'')+fmt(hm(a),true)+' – '+fmt(hm(b),true)+' · '+free(b-a);
    r.onclick=()=>openSheet(null,nowIn?Math.ceil(nm/30)*30:a,dIso);return r;};
  if(isToday&&nm<groups[0].s)card.appendChild(nowRow('next at '+fmt(hm(groups[0].s),true)));
  groups.forEach((g,gi)=>{
    if(gi>0)card.appendChild(gapRow(groups[gi-1].e,g.s));
    const a=Math.floor(g.s/30)*30,b=Math.ceil(g.e/30)*30,H=(b-a)/60*PX;
    const blk=document.createElement('div');blk.className='hrs';blk.style.height=H+'px';
    for(let m=Math.ceil(a/60)*60;m<=b;m+=60){const l=document.createElement('div');l.className='hl';l.style.top=((m-a)/60*PX)+'px';
      const t=document.createElement('span');t.textContent=hourName(m/60);l.appendChild(t);blk.appendChild(l);}
    if(a%60){const t=document.createElement('div');t.className='hl half';t.style.top='0px';const sp=document.createElement('span');sp.textContent=fmt(hm(a),true);t.appendChild(sp);blk.appendChild(t);}
    const lane=document.createElement('div');lane.className='lane';
    layoutCols(g.items.map(x=>x.ev)).forEach(it=>{const ev=it.ev,col=COLORS[ev.color]||COLORS.green;
      const top=(it.s-a)/60*PX,ht=Math.max(24,(it.e-it.s)/60*PX-2);
      const bx=document.createElement('div');bx.className='tgb'+(ht<44?' short':'')+(ev.status===2?' cx':ev.status===1?' dn':'');
      bx.style.top=top+'px';bx.style.height=ht+'px';bx.style.left='calc('+(it.c/it.n*100)+'% + 2px)';bx.style.width='calc('+(100/it.n)+'% - 4px)';
      bx.style.background=col+'26';bx.style.borderLeftColor=col;
      const body=document.createElement('div');body.className='b';
      const bt=document.createElement('div');bt.className='bt';bt.textContent=ev.title;
      const bs=document.createElement('div');bs.className='bs';bs.textContent=fmt(ev.start_time,true)+' – '+fmt(ev.end_time,true)+' · '+dur(it.e-it.s);
      body.append(bt,bs);bx.append(body,check(ev.status||0,()=>cycle(ev),ev.title));
      bx.onclick=e=>{if(e.target.closest('.cck'))return;openSheet(ev);};lane.appendChild(bx);});
    blk.appendChild(lane);
    if(isToday&&nm>=a&&nm<=b){const nl=document.createElement('div');nl.className='tgnow';nl.style.top=((nm-a)/60*PX)+'px';
      const t=document.createElement('span');t.textContent=fmt(hm(nm),true);nl.appendChild(t);blk.appendChild(nl);}
    card.appendChild(blk);
  });
  const last=groups[groups.length-1];
  if(isToday&&nm>last.e)card.appendChild(nowRow('nothing else planned'));
  // A small "add" at the end for anything later in the day.
  const add=document.createElement('button');add.type='button';add.className='tgfree end';
  add.innerHTML='<span class="fl">After '+fmt(hm(last.e),true)+'</span><span class="fa">+ Add</span>';
  add.onclick=()=>openSheet(null,Math.ceil(last.e/30)*30,dIso);card.appendChild(add);
}

// Week: Monday to Sunday, one column a day.
const DOW3=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function weekStartDate(){const d=new Date(year,month0,sel);d.setDate(d.getDate()-((d.getDay()+6)%7));return d;}
function renderWeek(list){
  const ws=weekStartDate(),dates=[...Array(7)].map((_,i)=>{const d=new Date(ws);d.setDate(ws.getDate()+i);return d;});
  const we=dates[6],M3=m=>MONTHS[m].slice(0,3);
  $('cwTitle').textContent=ws.getDate()+(ws.getMonth()!==we.getMonth()?' '+M3(ws.getMonth()):'')+' – '+we.getDate()+' '+M3(we.getMonth());
  const isos=dates.map(d=>iso(d.getFullYear(),d.getMonth(),d.getDate())),all=isos.map(x=>eventsOn(x,list));
  const PX=window.innerWidth>=700?44:38,[h0,h1]=hourRange([].concat(...all),7,22),H=(h1-h0)*PX,tIso=todayIso();
  const g=$('cwGrid');g.innerHTML='';
  const hd=document.createElement('div');hd.className='hd';hd.appendChild(document.createElement('span'));
  dates.forEach((d,i)=>{const h=document.createElement('div');h.className='dh'+(isos[i]===tIso?' today':'');
    h.innerHTML='<small></small><b></b>';h.querySelector('small').textContent=DOW3[d.getDay()];h.querySelector('b').textContent=d.getDate();
    h.onclick=()=>showDay(d.getFullYear(),d.getMonth(),d.getDate()).then(()=>{mode='day';render();window.scrollTo(0,0);});hd.appendChild(h);});
  g.appendChild(hd);
  const bd=document.createElement('div');bd.className='bd';bd.style.height=(H+6)+'px';
  for(let h=h0;h<=h1;h+=1){const l=document.createElement('div');l.className='hl';l.style.top=((h-h0)*PX)+'px';
    if((h-h0)%2===0){const t=document.createElement('span');t.textContent=h===12?'12p':(h%12||12)+(h<12?'a':'p');l.appendChild(t);}bd.appendChild(l);}
  bd.appendChild(document.createElement('span'));
  dates.forEach((d,i)=>{const col=document.createElement('div');col.className='col'+(isos[i]===tIso?' today':'');
    layoutCols(all[i]).forEach(it=>{const ev=it.ev,c=COLORS[ev.color]||COLORS.green,top=(it.s-h0*60)/60*PX,ht=Math.max(16,(it.e-it.s)/60*PX-2);
      const b=document.createElement('div');b.className='wgb'+(ev.status===2?' cx':'');
      b.style.top=top+'px';b.style.height=ht+'px';b.style.background=c+'2e';b.style.borderLeftColor=c;
      if(it.n>1){b.style.left='calc('+(it.c/it.n*100)+'% + 1px)';b.style.width='calc('+(100/it.n)+'% - 2px)';b.style.right='auto';}
      b.textContent=ev.title;if(ht>=34){const sm=document.createElement('small');sm.textContent=fmt(ev.start_time,false);b.appendChild(sm);}
      b.title=ev.title+' · '+fmt(ev.start_time,true)+' – '+fmt(ev.end_time,true);
      b.onclick=()=>openSheet(ev);col.appendChild(b);});
    if(isos[i]===tIso){const n=new Date(),nm=n.getHours()*60+n.getMinutes();
      if(nm>=h0*60&&nm<=h1*60){const nl=document.createElement('div');nl.className='nowl';nl.style.left='0';nl.style.right='0';nl.style.top=((nm-h0*60)/60*PX)+'px';col.appendChild(nl);}}
    bd.appendChild(col);});
  g.appendChild(bd);
  drawWeekNote(isos);
}
// ---------- week note: one per week (key = the Monday), kept with the app settings ----------
// Stored as review.weekly['wn:YYYY-MM-DD'] of the special 0000-00 record, so it syncs and
// merges note by note like the other settings, and a week that spans two months is one note.
const WSKEY='tracker:0000-00';
let wnKey='';
const wnEd=richEditor($('cwNote'),v=>{if(wnKey)wnSet(wnKey,v);});
async function wnAll(){try{const r=await window.storage.get(WSKEY);const p=r&&r.value?JSON.parse(r.value):null;return (p&&p.review&&p.review.weekly)||{};}catch(e){return {};}}
async function wnSet(k,v){
  let p={};try{const r=await window.storage.get(WSKEY);p=r&&r.value?JSON.parse(r.value):{};}catch(e){p={};}
  if(!p||typeof p!=='object')p={};
  if(!p.days)p.days={};
  if(!p.review)p.review={weekly:{},monthly:''};
  if(!p.review.weekly)p.review.weekly={};
  p.review.weekly['wn:'+k]=v;
  await window.storage.set(WSKEY,JSON.stringify(p));
}
function drawWeekNote(isos){
  const k=isos[0];
  if(k!==wnKey){wnKey=k;}
  $('cwNoteWk').textContent=$('cwTitle').textContent;
  wnAll().then(all=>{if(wnKey===k)wnEd.set(all['wn:'+k]||'');});
}
// ---------- Things to buy: a list kept with the app settings, one entry per item ----------
// review.weekly['buy:<id>'] = JSON {t, n (note), imp (1 important / 0 later), at}. '' = bought or removed.
// Ticking an item crosses it out and removes it, with a few seconds to undo.
// One entry per item, so two devices adding or ticking different items never overwrite each other.
const buyEl=view.querySelector('#calBuy');
let byImp=0,byUndoT=null;
const byItems=all=>Object.keys(all).filter(k=>k.startsWith('buy:')&&all[k]).map(k=>{try{const o=JSON.parse(all[k]);o.k=k;return o;}catch(e){return null;}}).filter(o=>o&&!o.done&&String(o.t||'').trim());
async function bySave(o){const k=o.k;const v=Object.assign({},o);delete v.k;await wnSet2(k,JSON.stringify(v));renderBuy();}
async function wnSet2(k,v){
  let p={};try{const r=await window.storage.get(WSKEY);p=r&&r.value?JSON.parse(r.value):{};}catch(e){p={};}
  if(!p||typeof p!=='object')p={};
  if(!p.days)p.days={};
  if(!p.review)p.review={weekly:{},monthly:''};
  if(!p.review.weekly)p.review.weekly={};
  p.review.weekly[k]=v;
  await window.storage.set(WSKEY,JSON.stringify(p));
}
function paintLbl(){$('byLbl').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.i===byImp));}
$('byLbl').querySelectorAll('button').forEach(b=>b.onclick=()=>{byImp=+b.dataset.i;paintLbl();$('byText').focus();});
async function byAdd(){
  const el=$('byText'),t=el.value.trim();if(!t){el.focus();return;}
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const ne=$('byNote'),n=ne.value.trim();
  el.value='';ne.value='';await bySave({k:'buy:'+id,t,n,imp:byImp,at:Date.now()});el.focus();
}
$('byGo').onclick=byAdd;
$('byText').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();byAdd();}});
$('byNote').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();byAdd();}});
function byUndo(o,msg){
  const u=$('byUndo');u.innerHTML='';
  const t=document.createElement('span');t.textContent=msg+o.t;
  const b=document.createElement('button');b.type='button';b.textContent='Undo';
  b.onclick=()=>{clearTimeout(byUndoT);u.classList.remove('on');bySave(o);};
  u.append(t,b);u.classList.add('on');
  clearTimeout(byUndoT);byUndoT=setTimeout(()=>u.classList.remove('on'),6000);
}
function byGone(o,r,msg){
  if(r)r.classList.add('going');
  setTimeout(()=>{wnSet2(o.k,'').then(()=>{renderBuy();byUndo(o,msg);});},r?600:0);
}
function byRow(o){
  const r=document.createElement('div');r.className='byrow';
  const ck=document.createElement('button');ck.type='button';ck.className='byck';
  ck.setAttribute('aria-label','Bought: '+o.t);
  ck.onclick=()=>{if(r.classList.contains('going'))return;ck.textContent='✓';byGone(o,r,'✓ Bought: ');};
  const t=document.createElement('input');t.className='byt';t.value=o.t;t.maxLength=120;t.setAttribute('aria-label','Item');
  t.onchange=()=>{const v=t.value.trim();if(v&&v!==o.t)bySave(Object.assign({},o,{t:v}));else t.value=o.t;};
  t.onkeydown=e=>{if(e.key==='Enter')t.blur();};
  // the note: why it's waiting (a sale date, a shop, a size)
  const n=document.createElement('textarea');n.className='byn';n.rows=1;n.value=o.n||'';n.maxLength=160;n.placeholder='+ note';n.setAttribute('aria-label','Note for '+o.t);
  const fit=()=>{n.style.height='auto';n.style.height=n.scrollHeight+'px';};
  n.oninput=fit;requestAnimationFrame(fit);
  n.onchange=()=>{const v=n.value.replace(/\s+/g,' ').trim();if(v!==(o.n||''))bySave(Object.assign({},o,{n:v}));};
  n.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();n.blur();}};
  const m=document.createElement('div');m.className='bymain';m.append(t,n);
  r.append(ck,m);
  const tag=document.createElement('button');tag.type='button';tag.className='bytag '+(o.imp?'imp':'later');tag.textContent=o.imp?'❗ Important':'🕒 Later';
  tag.title='Tap to switch';tag.onclick=()=>bySave(Object.assign({},o,{imp:o.imp?0:1}));r.appendChild(tag);
  const x=document.createElement('button');x.type='button';x.className='byx';x.textContent='×';x.setAttribute('aria-label','Remove '+o.t);
  x.onclick=()=>byGone(o,null,'Removed: ');
  r.appendChild(x);return r;
}
function renderBuy(){
  paintLbl();
  wnAll().then(all=>{
    const open=byItems(all);
    const host=$('byList');host.innerHTML='';
    if(!open.length){const e=document.createElement('div');e.className='byempty';e.textContent='Nothing to buy. Add something above.';host.appendChild(e);}
    [[1,'Important'],[0,'Later is fine']].forEach(([imp,name])=>{
      const g=open.filter(o=>(o.imp?1:0)===imp).sort((a,b)=>a.at-b.at);if(!g.length)return;
      const h=document.createElement('div');h.className='bygrp';h.textContent=name+' · '+g.length;host.appendChild(h);
      g.forEach(o=>host.appendChild(byRow(o)));});
  });
}
$('cwPrev').onclick=()=>goDay(-7);
$('cwNext').onclick=()=>goDay(7);
$('cwToday').onclick=()=>showDay(REAL.getFullYear(),REAL.getMonth(),REAL.getDate()).then(()=>render());
view.querySelectorAll('#calSeg button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;render();window.scrollTo(0,0);});

// ---------- "Plan for tomorrow": Track → tomorrow in Calendar → Done ticks the habit ----------
let planning=null; // {y,m0,d}: the day "Plan for tomorrow" belongs to
function nextDay(y,m0,d){const t=new Date(y,m0,d+1);return {y:t.getFullYear(),m0:t.getMonth(),d:t.getDate()};}
async function showDay(y,m0,d){
  if(y!==year||m0!==month0){await flush();year=y;month0=m0;await loadMonth();}
  sel=d;
}
async function planTomorrow(){
  planning={y:year,m0:month0,d:sel};
  const n=nextDay(year,month0,sel);
  await showDay(n.y,n.m0,n.d);
  mode='day';window.trackerSetView('cal');render();window.scrollTo(0,0);
}
async function backToTrack(done){
  const src=planning;planning=null;if(!src)return;
  await showDay(src.y,src.m0,src.d);
  if(done){const o=dayObj(src.d);o.nPlan=1;save();}
  mode='month';window.trackerSetView('track');render();
  const row=document.querySelector('.row[data-key="nPlan"]');
  if(row)window.scrollTo({top:row.getBoundingClientRect().top+window.scrollY-160});
}
$('cpBack').onclick=()=>backToTrack(false);
$('cpDone').onclick=()=>backToTrack(true);
function drawPlanBanner(){
  const b=$('calPlan');
  const n=planning&&nextDay(planning.y,planning.m0,planning.d);
  const on=!!n&&n.y===year&&n.m0===month0&&n.d===sel;
  b.style.display=on?'':'none';
  if(on)$('cpTitle').textContent='Planning tomorrow · '+dow(sel)+' '+sel+' '+MONTHS[month0].slice(0,3);
}
// Button on the Track row "Plan for tomorrow".
const planRow=document.querySelector('.row[data-key="nPlan"]');
const planBtn=document.createElement('button');planBtn.type='button';planBtn.className='planbtn';
planBtn.onclick=e=>{e.stopPropagation();planTomorrow();};
if(planRow)planRow.appendChild(planBtn);
function drawPlanBtn(){const t=new Date(year,month0,sel+1);planBtn.textContent='Plan '+DOW[t.getDay()]+' ›';
  planBtn.setAttribute('aria-label','Plan tomorrow, '+DOW[t.getDay()]+' '+t.getDate()+', in Plan');}
// ---------- Track: what's coming up (reminders for the next 7 days) ----------
const remSec=document.createElement('section');remSec.id='remSec';remSec.className='remstrip trackOnly';
const dayHead=document.querySelector('.day-head');if(dayHead)dayHead.after(remSec);
function whenLabel(dIso){
  const t=new Date(REAL.getFullYear(),REAL.getMonth(),REAL.getDate()),d=new Date(+dIso.slice(0,4),+dIso.slice(5,7)-1,+dIso.slice(8,10));
  const k=Math.round((d-t)/864e5);
  if(k===0)return '📌 Today';if(k===1)return 'Tomorrow';if(k>1&&k<7)return 'In '+k+' days';
  return DOW3[d.getDay()]+' '+d.getDate()+' '+MONTHS[d.getMonth()].slice(0,3);}
function drawRemStrip(){
  remSec.innerHTML='';const list=items();
  for(let k=0;k<7;k++){const dt=new Date(year,month0,sel+k),dIso=iso(dt.getFullYear(),dt.getMonth(),dt.getDate());
    remindersOn(dIso,list).forEach(r=>remSec.appendChild(remRow(r,whenLabel(dIso))));}
  remSec.style.display=remSec.children.length?'':'none';
}
const baseRenderC=render;
render=function(){baseRenderC();drawPlanBtn();drawRemStrip();};

function renderCalendar(){
  monthEl.style.display=mode==='month'?'':'none';
  dayEl.style.display=mode==='day'?'':'none';
  weekEl.style.display=mode==='week'?'':'none';
  buyEl.style.display=mode==='buy'?'':'none';
  fab.style.display=mode==='buy'?'none':'';
  view.querySelectorAll('#calSeg button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
  if(mode==='buy'){renderBuy();return;}
  const list=items();
  if(mode==='week'){renderWeek(list);return;}
  if(mode==='month')renderMonth(list);
  else{renderDay(list);drawPlanBanner();
    // Task boxes size to their text, which can't be measured while the view is hidden.
    if(taskSec)taskSec.querySelectorAll('.ttxt').forEach(el=>{if(typeof fitTask==='function')fitTask(el);});}
}
window.renderCalendar=renderCalendar;
function openDay(){mode='day';render();window.scrollTo(0,0);}
$('calOpen').onclick=openDay;
$('calBack').onclick=()=>{mode='month';render();window.scrollTo(0,0);};
async function goDay(delta){
  const d=new Date(year,month0,sel+delta);
  if(d.getFullYear()!==year||d.getMonth()!==month0){await flush();year=d.getFullYear();month0=d.getMonth();await loadMonth();}
  sel=d.getDate();render();
}
$('cdPrev').onclick=()=>goDay(-1);
$('cdNext').onclick=()=>goDay(1);
$('cdLeft').onclick=()=>{if(taskSec)window.scrollTo({top:taskSec.getBoundingClientRect().top+window.scrollY-14,behavior:'smooth'});};
// Opening the Plan tab shows today. Tapping it again while on a day shows the month.
$('tabCal').addEventListener('click',()=>{
  if(document.body.classList.contains('calmode')){if(mode==='day')mode='month';return;}
  mode='day';
  const y=REAL.getFullYear(),m0=REAL.getMonth(),d=REAL.getDate();
  if(y===year&&m0===month0){sel=d;return;}            // same month: the tab's own handler renders
  showDay(y,m0,d).then(()=>render());                  // other month: load it first
},true);

// ---------- add / edit sheet ----------
let editing=null,color='green',noteVal='';
const sw=$('csColors');
Object.keys(COLORS).forEach(k=>{const b=document.createElement('button');b.type='button';b.dataset.c=k;
  b.style.background=COLORS[k];b.setAttribute('aria-label',COLOR_NAMES[k]);
  b.onclick=()=>{color=k;paintColors();};sw.appendChild(b);});
function paintColors(){sw.querySelectorAll('button').forEach(b=>{const on=b.dataset.c===color;b.classList.toggle('on',on);b.textContent=on?'✓':'';b.setAttribute('aria-pressed',on);});}
const noteEd=richEditor($('csNote'),v=>{noteVal=v;});
let kind='event',rep='';
function paintKind(){
  const r=kind==='rem';
  $('csKind').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===kind));
  $('csRep').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.r===rep));
  $('csTimes').style.display=$('csColLbl').style.display=$('csColors').style.display=r?'none':'';$('csRepWrap').style.display=r?'':'none';
  $('csTitle').textContent=(editing?'Edit ':'New ')+(r?'reminder':'event');
  $('csName').placeholder=r?'e.g. Bae’s birthday, Renew APC':'Event title';
  $('csSave').textContent=r?'Save reminder':'Save event';
}
$('csKind').querySelectorAll('button').forEach(b=>b.onclick=()=>{kind=b.dataset.k;$('csErr').textContent='';paintKind();});
$('csRep').querySelectorAll('button').forEach(b=>b.onclick=()=>{rep=b.dataset.r;paintKind();});
function openSheet(ev,at,onDay,k){
  editing=ev||null;
  kind=ev?(isRem(ev)?'rem':'event'):(k||'event');rep=ev&&REP[ev.recur]?ev.recur:'';
  $('csKind').style.display=ev?'none':'';
  $('csName').value=ev?ev.title:'';
  $('csDate').value=ev?ev.day:(onDay||selIso());
  let s,e;
  if(ev&&!isRem(ev)){s=ev.start_time;e=ev.end_time;}
  else{const base=at!=null?at:selIso()===todayIso()?Math.min(23*60,(new Date().getHours()+1)*60):9*60;s=hm(base);e=hm(Math.min(23*60+59,base+60));}
  $('csStart').value=s;$('csEnd').value=e;
  color=ev&&COLORS[ev.color]?ev.color:'green';paintColors();
  noteVal=ev?(ev.note||''):'';noteEd.ed.dataset.v='\u0000';noteEd.set(noteVal);
  $('csErr').textContent='';$('csDel').style.display=ev?'':'none';paintKind();
  sheetWrap.classList.add('open');
  if(!ev)setTimeout(()=>$('csName').focus(),50);
}
function closeSheet(){sheetWrap.classList.remove('open');editing=null;if(document.activeElement)document.activeElement.blur();}
function save(){
  const title=$('csName').value.trim(),day=$('csDate').value,s=$('csStart').value,e=$('csEnd').value;
  const err=$('csErr');
  const r=kind==='rem';
  if(!title){err.textContent='Give the '+(r?'reminder':'event')+' a title.';$('csName').focus();return;}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)){err.textContent='Pick a date.';return;}
  if(!r&&(mins(s)==null||mins(e)==null)){err.textContent='Pick a start and end time.';return;}
  if(!r&&mins(e)<=mins(s)){err.textContent='End time must be after the start time.';return;}
  const fields=r?{day,start_time:null,end_time:null,recur:rep||null,title,color,note:noteVal||''}
               :{day,start_time:s,end_time:e,recur:null,title,color,note:noteVal||''};
  if(editing)P().put(Object.assign({id:editing.id},fields));
  else P().put(Object.assign({id:newId(),status:0,deleted:false},fields));
  closeSheet();
  // Show the day the event was saved on when it is in the month on screen.
  const y=+day.slice(0,4),m0=+day.slice(5,7)-1;
  if(y===year&&m0===month0)sel=+day.slice(8,10);
  render();
}
$('csSave').onclick=save;
$('csCancel').onclick=closeSheet;
sheetWrap.querySelector('.dim').onclick=closeSheet;
$('csDel').onclick=()=>{if(!editing)return;if(!confirm('Delete "'+editing.title+'"?'))return;
  P().put({id:editing.id,deleted:true});closeSheet();render();};
$('csName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();save();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheetWrap.classList.contains('open'))closeSheet();});
fab.onclick=()=>mode==='month'?openSheet(null,null,null,'rem'):openSheet(null);

// Keep the "now" line moving while the day view is open.
setInterval(()=>{if(document.body.classList.contains('calmode')&&mode==='day'&&!sheetWrap.classList.contains('open'))renderCalendar();},60000);
})();
