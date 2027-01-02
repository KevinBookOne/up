'use strict';
// HOW HARD THE LEDGE KEEPER IS: the owner tunes him (?level=ledge; numbers: keeperRules.TUNE in foe-keeper.js). On the pause screen (Esc: the mouse is free then): one big slider, 0 to 10; then how far he pushes you and you him (metres on flat rock) and how many hits his shield takes: they do not hang on the big one; then how fast he comes, and his other single numbers. They count at once for all three, and stay after the page is loaded anew (localStorage, as far as the browser lets them).
// The big slider sets the single numbers, never the four under it; a number you have set yourself is marked, until the big slider moves again. Copy: one line with how hard he is, those four, your own numbers, and whether he knows his harder moves (the tick); "All back": all of it as at first.
const keeperTune=(()=>{
  const KEY='up.keeper',FIRST=10,R=()=>keeperRules;
  // [number, its name, how it is written]
  const m=v=>v.toFixed(v<10?2:1).replace(/0$/,'')+' m',FAR=[
    ['push','How far it pushes you',m],
    ['step','How far you push it, each shot',m],
    ['back','Shot in the back: how much further',v=>'+ '+m(v)],
    ['hits','Hits until the shield is open',v=>v.toFixed(0)]];
  const ROWS=[
    ['pace','How fast it comes to you',v=>v.toFixed(1)+' m/s'],
    ['sign','Warning before it bursts out',v=>v.toFixed(2)+' s'],
    ['grab','Its hand is out before it grabs',v=>v.toFixed(2)+' s'],
    ['hold','Shield comes back by itself after',v=>v.toFixed(1)+' s'],
    ['open','You see it, once the shield is open',v=>v.toFixed(1)+' s'],
    ['up','Knocked back: shield up again after',v=>v.toFixed(2)+' s'],
    ['again','In the wall before it comes again',v=>v.toFixed(1)+' s'],
    ['edge','Staggers at the edge',v=>v.toFixed(2)+' s']];
  const bounds=k=>k in R().FAR?{least:R().FAR[k][0],most:R().FAR[k][1],step:R().FAR[k][3]}:{least:R().TUNE[k][3],most:R().TUNE[k][4],step:R().TUNE[k][5]},ALL=[...FAR,...ROWS].map(r=>r[0]);
  // Only what he knows, within its bounds. -> {hard, mine: {number: value}}
  function clean(q){const o={hard:FIRST,mine:{}};if(q&&typeof q==='object'){if(Number.isFinite(q.hard))o.hard=Math.min(10,Math.max(0,q.hard));if(q.mine&&typeof q.mine==='object')for(const k of ALL)if(Number.isFinite(q.mine[k])){const b=bounds(k);o.mine[k]=Math.min(b.most,Math.max(b.least,q.mine[k]));if(Math.abs(o.mine[k]-R().numbers(o.hard)[k])<.0051)delete o.mine[k];/* (as it is by itself; the line of text has two digits) */}if(q.mine&&+q.mine.moves>0)o.mine.moves=1;}return o;}
  const store=()=>{try{return localStorage;}catch{return null;}},load=(s=store())=>{try{return clean(JSON.parse(s.getItem(KEY)));}catch{return clean(null);}},keep=(q,s=store())=>{try{s.setItem(KEY,JSON.stringify(q));}catch{}};
  // "ledge keeper: hard 7.5, push 7.5, step 0.9, back 0.55, hits 3, sign 0.55" and back.
  const line=q=>['ledge keeper: hard '+ +q.hard.toFixed(1),...[...FAR,['pace']].map(([k])=>k+' '+ +(q.mine[k]??R().numbers(q.hard)[k]).toFixed(2)),...ROWS.filter(([k])=>k!=='pace'&&k in q.mine).map(([k])=>k+' '+ +q.mine[k].toFixed(2)),'moves '+(q.mine.moves?'on':'off')].join(', ');
  const read=s=>{const q={mine:{}};for(const [,k,v] of String(s).matchAll(/([a-z]+) (-?[\d.]+)/g))if(k==='hard')q.hard=+v;else q.mine[k]=+v;if(/moves on/.test(s))q.mine.moves=1;return clean(q);};
  return {KEY,FIRST,FAR,ROWS,bounds,clean,load,keep,line,read};
})();
// keepers: level.keepers. -> {set(q): as if the sliders were moved, q, el}
function keeperPanel(keepers){
  const T=keeperTune,R=keeperRules,P={q:T.load()};keepers.tune(P.q.hard,P.q.mine);if(typeof document==='undefined'||!document.querySelector('main'))return P;
  const css=document.createElement('style');css.textContent=`#keeperTune{position:absolute;right:2.2vw;top:50%;transform:translateY(-50%);width:min(330px,44vw);max-height:96vh;overflow:auto;box-sizing:border-box;padding:9px 16px 8px;background:#120b09e8;border:1px solid #c9a06a55;border-radius:6px;color:#f3e6d2;font:13px/1.2 system-ui,sans-serif;text-align:left;letter-spacing:0;text-transform:none;cursor:default;text-shadow:none}
#keeperTune h3{margin:0 0 2px;font:600 15px/1.3 system-ui,sans-serif;letter-spacing:.02em;text-transform:none}#keeperTune label{display:grid;grid-template-columns:1fr auto;gap:0 10px;margin-top:3px}#keeperTune label b{font-weight:600;font-variant-numeric:tabular-nums}#keeperTune label.own b{color:#ffb454}#keeperTune label.own b::after{content:" *"}
#keeperTune input[type=range]{grid-column:1/3;width:100%;height:13px;margin:0;accent-color:#d98a3d;cursor:pointer}#keeperTune label.big{margin:3px 0 6px;padding-bottom:6px;border-bottom:1px solid #c9a06a44;font-size:17px}#keeperTune label.big input{height:22px}#keeperTune label.far{font-size:14px;margin-top:6px}#keeperTune label.far input{height:17px}#keeperTune label.more{grid-template-columns:auto 1fr;gap:0 8px;align-items:center;margin:7px 0;padding-bottom:7px;border-bottom:1px solid #c9a06a44;font-size:14px;cursor:pointer}#keeperTune label.more input{width:17px;height:17px;margin:0;accent-color:#d98a3d;cursor:pointer}#keeperTune label.more p{grid-column:2}
#keeperTune p{margin:0;color:#cdb89a;font-size:12px}#keeperTune div{display:flex;gap:8px;margin-top:9px}#keeperTune button{all:unset;box-sizing:border-box;flex:1;text-align:center;padding:6px 8px;border:1px solid #c9a06a88;border-radius:4px;cursor:pointer;font:600 13px/1.3 system-ui,sans-serif;color:#f3e6d2}#keeperTune button:hover{background:#c9a06a33}#keeperTune button:focus-visible,#keeperTune input:focus-visible{outline:2px solid #ffb454}#keeperTune output{display:block;margin-top:6px;font:11px/1.3 ui-monospace,monospace;color:#cdb89a;user-select:all;word-break:break-word}`;document.head.append(css);
  const el=document.createElement('section'),make=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e;};el.id='keeperTune';el.setAttribute('aria-label','How hard the ledge keeper is');
  const out=make('output'),rows=new Map();
  function row(k,name,[least,most,step],cls=''){const b=make('b'),i=make('input',{type:'range',min:least,max:most,step}),l=make('label',{className:cls},make('span',{textContent:name}),b,i);el.append(l);rows.set(k,{l,b,i});return i;}
  el.append(make('h3',{textContent:'The ledge keeper'}),make('p',{textContent:'Counts at once. Metres: on flat rock.'}));
  const far=q=>Object.fromEntries(Object.entries(q.mine).filter(([k])=>k in R.FAR||k==='moves'));
  row('hard','How hard',[0,10,.5],'big').oninput=e=>set({hard:+e.target.value,mine:far(P.q)});
  // (A tick: does he know his harder moves? Under the bars the owner uses, before the single numbers.)
  const tick=make('input',{type:'checkbox'}),more=make('label',{className:'more'},tick,make('span',{textContent:'Harder moves'}),make('p',{textContent:'he rushes, steps aside, hits with the shield'}));tick.onchange=()=>own('moves',tick.checked?1:0);
  for(const [l,cls] of [[T.FAR,'far'],[T.ROWS,'']])for(const [k,name] of l){const b=T.bounds(k);row(k,name,[b.least,b.most,b.step],cls).oninput=e=>own(k,+e.target.value);if(k==='pace')el.append(more);}
  const own=(k,v)=>set({hard:P.q.hard,mine:{...P.q.mine,[k]:v}}),copy=make('button',{type:'button',textContent:'Copy as text'}),back=make('button',{type:'button',textContent:'All back'});
  back.onclick=()=>set({hard:T.FIRST,mine:{}});copy.onclick=async()=>{const s=T.line(P.q);let ok=false;try{await navigator.clipboard.writeText(s);ok=true;}catch{const t=make('textarea',{value:s});document.body.append(t);t.select();try{ok=document.execCommand('copy');}catch{}t.remove();}copy.textContent=ok?'Copied':'Mark the line below';setTimeout(()=>copy.textContent='Copy as text',1400);};
  el.append(make('div',{},back,copy),out);
  function show(){const n=R.numbers(P.q.hard,P.q.mine);for(const [k,r] of rows){const v=k==='hard'?P.q.hard:n[k],w=[...T.FAR,...T.ROWS].find(q=>q[0]===k);r.i.value=v;r.b.textContent=w?w[2](v):(+v.toFixed(1)).toString();r.l.classList.toggle('own',k in P.q.mine);}tick.checked=!!n.moves;out.textContent=T.line(P.q);}
  function set(q){P.q=T.clean(q);keepers.tune(P.q.hard,P.q.mine);T.keep(P.q);show();return P.q;}
  // (A click on it does not lead back into the game.)
  for(const t of ['click','mousedown','mouseup','pointerdown','dblclick','contextmenu','keydown','wheel'])el.addEventListener(t,e=>e.stopPropagation());
  document.querySelector('main').append(el);show();return Object.assign(P,{set,own,el});
}
if(typeof module!=='undefined')module.exports={keeperTune,keeperPanel};
