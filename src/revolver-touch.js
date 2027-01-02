'use strict';
// LOADING THE REVOLVER WITH REAL SOUNDS: pieces of recordings, one for each thing that touches another, each on its moment of the movement (revolver-moves.js, touch). revolver.js asks here.
// RELOAD: WHICH SOUND: 0 the computed one (revolver-sound.js); 1 the Ruger; 2 the second revolver; 3 the third; 4 the best of all three; 5 like 4, nearer and heavier. (?reload=3 in the address: to compare.)
const RELOAD=1;
// LOUD: dB, all sounds of the loading together (of 1 to 5). 0: as loud as the computed ones, which on the giant hardly stand out of the wind and his steps; 5: each bullet 6 dB and more over them, 12 in the climbing room, and the shot still 5 dB over the loudest of them.
const LOUD=5;
// The pieces: assets/revolver-load.js (made by make.py), fetched as a script once the page has loaded, only where there is a revolver; until it is there the computed sound is heard.
// revolverPieces.play(what, {wait}) -> {stop, has}: its blow is heard `wait` s from now; has: what else is in that piece (who slides a bullet in and seats it in one go is not cut apart). null: there is none.
const revolverPieces=(()=>{
  const {round,max,pow,sqrt}=Math,RATE=48000,asked=typeof location==='undefined'?null:/[?&]reload=([0-5])\b/.exec(location.search),WAY=asked?+asked[1]:RELOAD;
  // dB under the shot, to an ear (the loudest .05 s of each): as loud as the computed ones they take the place of; the bullets are counted by ear, all that is only handled lies beneath them. last: the fifth bullet.
  const SHOT=.5,UNDER={latch:20.5,out:16.5,rod:16.5,brass:22,back:26,turned:26,take:29,bullet:12.7,last:10.9,shut:10.6,tick:29,catch:23,grip:25};
  // No two alike: a little louder or softer (dB), higher or lower.
  const LOUDER=1,HIGHER=.02,made=new Map(),last={};let dice=20270102;const rnd=()=>((dice=Math.imul(1664525,dice)+1013904223>>>0)/4294967296);
  const there=()=>WAY>0&&typeof REVOLVER_LOAD!=='undefined'&&!!REVOLVER_LOAD.ways[WAY],takes=w=>there()&&REVOLVER_LOAD.ways[WAY][w]||[];
  // How loud to an ear (BS.1770's weighing): the loudest .05 s in which the blow is. (What leads to it does not count: else a bullet that rattles on its way in would be seated softly.)
  function ear(x,at){const y=Float32Array.from(x);for(const [b,c,d,e,f] of [[1.53512485958697,-2.69169618940638,1.19839281085285,-1.69065929318241,.73248077421585],[1,-2,1,-1.99004745483398,.99007225036621]]){let p=0,q=0,r=0,s=0;for(let i=0;i<y.length;i++){const v=y[i],w=b*v+c*p+d*q-e*r-f*s;q=p;p=v;s=r;r=w;y[i]=w;}}
    const n=round(.05*RATE),e=i=>i>=0&&i<y.length?y[i]*y[i]:0;let s=0,m=0;for(let i=at-n+1;i<=at;i++)s+=e(i);for(let i=at;i<at+n;i++){if(s>m)m=s;s+=e(i+1)-e(i+1-n);}return sqrt(m/n);}
  // (Blocks of 128 samples, each with its own loudness: 2^(-first byte/8), then 8 bits each.)
  function samples(text){const b=atob(text),n=b.length-Math.ceil(b.length/129),x=new Float32Array(n);for(let i=0,o=0,k=0;i<b.length;i++){if(i%129===0){k=pow(2,-b.charCodeAt(i)/8)/127;continue;}x[o++]=(b.charCodeAt(i)<<24>>24)*k;}return x;}
  // One piece as it is played for one thing: {x: [left, right], at: s until its blow, has}.
  function make(what,i){
    const key=what+i;if(made.has(key))return made.get(key);const [name,has]=takes(what)[i],[at,text]=REVOLVER_LOAD.pieces[name],y=samples(text),k=SHOT*pow(10,-UNDER[what]/20)/ear(y,at),q=y.map(v=>v*k),o={name,x:[q,q],at:at/RATE,has:has?has.split(' '):[]};made.set(key,o);return o;}
  const jobs=()=>there()?Object.keys(REVOLVER_LOAD.ways[WAY]).flatMap(w=>takes(w).map((_,i)=>[w,i])):[];
  // The file, then all of them one by one (about 1 ms each). then: what comes after the file, also if there is none (the computed sounds: revolverEar).
  function begin(then=()=>{}){
    if(!WAY||begin.on)return then();begin.on=true;const ready=()=>{then();const l=jobs();(function next(){const j=l.shift();if(!j)return;make(...j);setTimeout(next,40);})();};
    if(there())return ready();const s=document.createElement('script');s.src='assets/revolver-load.js';s.onload=ready;s.onerror=()=>{console.warn('the real sounds of the loading are not there');then();};document.head.append(s);}
  // (The takes come like cards of a mixed pack: all of them before one comes again, never the same twice in a row. Comes it too late for its beginning, it begins further in: the blow stays where it belongs.)
  function play(what,{wait=0}={}){
    const name=what==='last'?'bullet':what,n=takes(name).length;if(!n)return null;let d=last[name];if(!d||!d.left.length){const l=[...Array(n).keys()],was=d?d.i:-1;for(let j=n-1;j>0;j--){const q=rnd()*(j+1)|0;[l[j],l[q]]=[l[q],l[j]];}if(n>1&&l[n-1]===was)l.unshift(l.pop());d=last[name]={left:l};}const i=d.i=d.left.pop();
    const o=make(name,i),pitch=1+HIGHER*(2*rnd()-1),v=pow(10,(LOUD+LOUDER*(2*rnd()-1)+(name===what?0:UNDER.bullet-UNDER.last))/20),from=wait-o.at/pitch;
    return {stop:audio.pair(o.x,RATE,{v,wait:max(0,from),pitch,from:max(0,-from)*pitch}),has:o.has,name:o.name};}
  return {RATE,SHOT,UNDER,LOUDER,HIGHER,WAY,there,takes,make,made,jobs,begin,play,ear,samples};
})();
