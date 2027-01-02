'use strict';
// THE ROOM OF THE SECRET WAY (?level=secret): a wall of his rock in the evening light; at its foot a box of bombs. On the left, at the ground, a piece of the rock is cracked through, plain to see: behind it a small cave with crystals: there one learns what a bomb is for. On the right the wall is bare and smooth high up: nothing leads there, but for a second such place, at 6 m, harder to see: to be bombed while one hangs beside it. Behind it a way goes up inside the rock, and out through the last thin stone onto a ledge at 24 m, with a view.
// He stands still here: it is quiet, one can hear the draught. E: all is closed again. The second door's numbers (what is behind it, how long, which way, how easy to see) are in the menu (Esc); they are kept, and the rock is made anew with them.
// Its rock, ledges and light are the kit's (parts/kit*.js): partRooms.secret; secretRoom: where things are; secretLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const secretRoom=(()=>{
  const KEY='up.secret.room',R=secretRules,N={kind:'path',long:17,lean:8,see:3,size:1};let set={...N};
  try{const q=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in N)if(k==='kind'?R.KINDS.includes(q.kind):Number.isFinite(q[k]))set[k]=q[k];}catch{}
  const clamp=(v,[a,b])=>Math.max(a,Math.min(b,v));set.long=clamp(set.long,R.LONG);set.lean=clamp(set.lean,R.LEAN);set.see=clamp(set.see,R.SEE);set.size=clamp(set.size,R.SIZE);
  // (The first door stands on the floor: its sill, secretPath, is as high as that.)
  const FIRST={id:'first',at:[-6.2,1.055,0],out:[0,0,1],kind:'cave',see:5,seed:4},SECOND={id:'second',at:[3.4,7.1,0],out:[0,0,1],seed:7,...set},paths=[FIRST,SECOND].map(e=>({e,q:secretPath(e)}));
  const x=paths[1].q.exit,top=x?{x:SECOND.at[0]+x.a,y:SECOND.at[1]+x.floor}:{x:SECOND.at[0],y:SECOND.at[1]+R.LONG[2]};
  const carve=(x,y,z)=>{let d=9;for(const {e,q} of paths)d=Math.min(d,q.sd(x-e.at[0],y-e.at[1],z-e.at[2]));return d;};carve.deep=Math.max(...paths.map(({q})=>q.deep));
  return {KEY,N,set,DOORS:[FIRST,SECOND],BOXES:[{id:'box',at:[-1.3,0,2.6],out:[.25,0,.97]}],paths,top,carve};
})();
partRooms.secret=(()=>{
  const {top,carve}=secretRoom,x0=Math.min(-12,top.x-7),x1=Math.max(12,top.x+7);
  return {title:'THE SECRET WAY',goal:'The wall is bare. Is it?',hint:'A draught comes out of the rock …',deep:60,low:-7,moss:.3,carve,
    // (Inside the rock hardly any of the sky's light comes in: the crystals, and the cracks.)
    inside:'(.11+.89*smoothstep(-2.3,-.35,p.z))',
    ledges:[{x:(x0+x1)/2,y:0,z:6.4,w:x1-x0-1.5,d:12.8,h:2.4},{x:top.x+.4,y:top.y,z:1.5,w:8.5,d:3.0,h:1.1}],
    wall:{x0,x1,y1:top.y+9,smooth:[{x0:x0-3,x1:x1+3,y0:10.2,y1:top.y-1.5}]},bodies:[],
    lamps:Array.from({length:12},()=>({x:0,y:-900,z:0,far:1})),
    rests:[{x:-1.6,y:0,z:8.3,yaw:.12,pitch:.16},{x:top.x+1.8,y:top.y,z:1.6,yaw:-2.6,pitch:0}],end:{x:top.x+2.2,y:top.y,z:1.6,r:1.3},
    start(){},step(){},line(){const s=secretRoom.level&&secretRoom.level.secrets;return s?s.line||(s.bombs?s.bombs.line:''):'';}};
})();
function secretLevel(){
  const level=secretRoom.level=partLevel('secret');
  Object.assign(level,{name:'secret',/* (nothing grows over a door) */barren:(x,y,z)=>secretRoom.DOORS.some(e=>Math.hypot((x-e.at[0])/1.7,(y-e.at[1])/1.9)<1&&z<.9),darkHands:true,note:'Test room: cracked rock with a hollow behind it. No pickaxe and no bullet opens it, only a bomb: B takes one out, a click lights it, a second click throws it; on cracked rock it stays. Get away from it: 3 seconds.'});
  secretWays(level,{doors:secretRoom.DOORS,boxes:secretRoom.BOXES},{endless:true,stock:0,lights:8});
  const demo=level.demo;level.demo=(...a)=>{const r=demo(...a),nav=document.querySelector('nav.climb'),key=r.key;if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> All is closed again</span>');
    r.key=code=>{if(code==='KeyE'){level.secrets.again();return 'eat';}const e=key(code);if(code==='Minus')level.secrets.again(true);return e;};secretRoom.menu();return r;};
  return level;
}
// The menu's numbers of the second door.
secretRoom.menu=()=>{
  const main=document.querySelector('main');if(!main||document.getElementById('secretSet'))return;const R=secretRules,S={...secretRoom.set},box=document.createElement('div');box.id='secretSet';
  const css=document.createElement('style');css.textContent='#secretSet{margin:14px auto 0;display:flex;gap:16px;align-items:end;justify-content:center;flex-wrap:wrap;font:13px Arial,sans-serif;color:#e8d9c0}#secretSet label{display:grid;gap:5px;text-align:left}#secretSet b{color:#ffd08a;font-weight:400}#secretSet select,#secretSet button{font:inherit;color:#fff3e0;background:#1a110c;border:1px solid #b98a5e;padding:5px 8px}#secretSet input{width:130px;accent-color:#d99a55}.play #secretSet{display:none}';document.head.appendChild(css);
  const range=(k,name,[a,b],unit)=>`<label><span>${name}: <b data-k="${k}"></b>${unit}</span><input type="range" data-of="${k}" min="${a}" max="${b}" step="${k==='lean'?5:k==='size'?.1:1}" value="${S[k]}"></label>`;
  box.innerHTML=`<label><span>Behind the second door</span><select data-of="kind"><option value="path">a path up inside him</option><option value="cave">a small cave with crystals</option><option value="nothing">nothing</option></select></label>${range('long','How long',R.LONG,' m')}${range('lean','Which way',R.LEAN,'°')}${range('see','How easy to see',R.SEE,' of 5')}${range('size','How big',R.SIZE,' ×')}<button>Make it so</button>`;
  box.querySelector('select').value=S.kind;const show=()=>box.querySelectorAll('b').forEach(b=>b.textContent=S[b.dataset.k]);show();
  box.addEventListener('input',e=>{const k=e.target.dataset.of;if(!k)return;S[k]=k==='kind'?e.target.value:+e.target.value;show();});for(const e of ['click','mousedown','keydown'])box.addEventListener(e,q=>q.stopPropagation());
  box.querySelector('button').onclick=()=>{try{localStorage.setItem(secretRoom.KEY,JSON.stringify(S));}catch{}location.reload();};
  main.appendChild(box);
};
if(typeof module!=='undefined')module.exports={secretRoom,partRooms};
