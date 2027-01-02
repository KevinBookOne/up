'use strict';
// THE BIG OLD BIRD, heard: its call (hoarse, long, falling twice), each stroke of its wings, its breath, the ring, the air something large drags by. No files: plain arithmetic (bigBirdTones: pure, Node-tested); the levels are the rms of the loudest 50 ms, as in birds.js: under the game's other sounds.
const bigBirdTones=(()=>{const all=()=>{/* JERKS: source: for a worker (sound-worker.js) */
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,abs}=Math,KINDS={call:[24000,3,.050],soft:[24000,2,.026],beat:[12000,4,.036],up:[12000,3,.010],breath:[12000,3,.010],ring:[32000,2,.022],gust:[12000,2,.055],shake:[24000,2,.014]};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=(s,r)=>new Float32Array(round(s*r)),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise round f(t) Hz (q: how narrow), as loud as v(t), into o.
  function rush(o,r,at,s,f,q,v){let a=0,b=0;const j=round(at*r),n=round(s*r);for(let i=0;i<n&&j+i<o.length;i++){const t=i/r,g=2*sin(PI*min(.16*r,f(t))/r),x=rnd()*2-1;b+=g*a;const h=x-b-a/q;a+=g*h;o[j+i]+=a*v(t);}}
  // A throat: a row of overtones of f(u), louder round the places of `mouth` [[Hz, how wide, how loud] ..]; rough: how torn; two of them, a little apart: old birds sound so.
  function throat(o,r,at,s,f,v,mouth,rough){let a=R(0,6),b=R(0,6),z=0,y=0;const j=round(at*r),n=round(s*r);for(let i=0;i<n&&j+i<o.length;i++){const u=i/n;z+=(rnd()*2-1-z)*.16;y+=(rnd()*2-1-y)*.004;const F=f(u)*(1+y*1.4);a+=2*PI*F/r;b+=2*PI*F*1.013/r;let w=0;for(let k=1;k<=11;k++){const h=F*k;let g=.16/k;for(const [m,d,l] of mouth)g+=l*exp(-(((h-m)/d)**2));w+=g*(sin(k*a+k*k*.7)+.55*sin(k*b+k));}
      o[j+i]+=w*v(u)*(1+rough*(z*3.2+.5*sin(2*PI*37*u*s)))+rough*.30*z*v(u);}}
  // What comes back from far rock.
  function open(x,r,s,wet,top){const o=x.slice(),n=22,c=1-exp(-2*PI*top/r);for(let i=0;i<n;i++){const d=round((.05+s*pow((i+rnd())/n,1.2))*r),g=(rnd()<.5?-1:1)*wet*exp(-2.6*i/n)/sqrt(n)*2;for(let q=d;q<o.length;q++)o[q]+=g*x[q-d];}let a=0;for(let q=0;q<o.length;q++){a+=c*(o[q]-a);o[q]=a;}return o;}
  const MOUTH=[[640,240,.55],[1240,330,.42],[2350,480,.16]];
  const MAKE={
    call(r,i){const o=buf(4.6,r),p=[1,.94,1.05][i];throat(o,r,.02,1.05,u=>p*(318+92*bell(u,.22,1.25)-40*u),u=>min(1,u*9)*pow(1-u,.55),MOUTH,.34);throat(o,r,1.22,1.75,u=>p*(300+74*bell(u,.15,1.1)-86*u*u),u=>min(1,u*8)*pow(1-u,.8),MOUTH,.44);return open(o,r,1.5,.75,3000);},
    // Low, to itself, or to you.
    soft(r,i){const o=buf(1.6,r),p=[1,1.09][i];throat(o,r,.02,.62,u=>p*(176+30*bell(u,.3,1.1)-26*u),u=>sin(PI*pow(u,.6)),[[430,170,.6],[960,260,.22]],.40);return open(o,r,.3,.3,2200);},
    // One stroke: a great cloth of air pressed down; the feathers hiss a little after it.
    beat(r){const o=buf(1.15,r),p=R(.92,1.08);rush(o,r,0,.95,t=>p*(74+150*bell(t,.30,.9)),.9,t=>1.5*bell(t,.30,.92));rush(o,r,.08,.7,t=>p*(420-250*t),.8,t=>.34*bell(t,.20,.66));rush(o,r,.12,.6,()=>1750*p,.7,t=>.06*bell(t,.16,.5));return o;},
    up(r){const o=buf(.8,r),p=R(.9,1.1);rush(o,r,0,.7,t=>p*(520+260*t),.8,t=>bell(t,.32,.66));rush(o,r,.1,.5,()=>2300*p,.8,t=>.22*bell(t,.2,.45));return o;},
    breath(r,i){const o=buf(1.7,r);rush(o,r,0,.72,t=>620+260*t,1.3,t=>.7*bell(t,.42,.70));rush(o,r,.80,.86,t=>540-190*t,1.2,t=>bell(t,.14,.84));return o;},
    // Old bronze, two chains.
    ring(r,i){const o=buf(1.6,r),f=[612,655][i];for(const [k,a,d] of [[1,1,.9],[2.32,.7,.6],[3.9,.45,.34],[5.6,.3,.2],[8.1,.18,.1]]){const e=R(0,6);for(let q=0;q<o.length;q++){const t=q/r;o[q]+=a*exp(-t/d)*sin(2*PI*f*k*t+e)*min(1,t*900);}}for(let k=0;k<7;k++){const t0=.03+.05*k*R(.6,1.3),f1=R(2300,4200);for(let q=round(t0*r);q<o.length;q++){const t=q/r-t0;if(t>.12)break;o[q]+=.5*exp(-t*46)*sin(2*PI*f1*t)*(1-k/9);}}return o;},
    gust(r){const o=buf(3.4,r);rush(o,r,0,3.3,t=>52+120*bell(t,1.1,3.2),.7,t=>1.6*bell(t,1.1,3.3));rush(o,r,.2,2.9,t=>240+360*bell(t,1,2.8),.7,t=>.32*bell(t,1.0,2.8));return o;},
    // Feathers settling.
    shake(r){const o=buf(.9,r);for(let k=0;k<13;k++){const p=R(.8,1.2);rush(o,r,.03+.052*k,.06,()=>1500*p,.9,t=>(1-k/15)*bell(t,.012,.055));}return o;}};
  const loud=(x,r)=>{const m=min(x.length,round(.05*r));let s=0,t=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];t=max(t,s);}return sqrt(t/m);};
  function make(what,i){const [r,,v]=KINDS[what],x=MAKE[what](r,i),c=exp(-2*PI*38/r);let p=0,y=0;for(let q=0;q<x.length;q++){y=c*(y+x[q]-p);p=x[q];x[q]=y;}const k=v/loud(x,r),n=x.length;for(let q=0;q<n;q++)x[q]*=k*min(1,(n-1-q)/(r*.05),q/(r*.002));x.rate=r;return x;}
  let asked=false,full=false;const made={},count=what=>KINDS[what][1],get=(what,i)=>{if(asked&&!full)now();return made[what+i]||(made[what+i]=make(what,i));};
  // (All, .8 s, as the level is made: so nothing stops when it first comes. JERKS: a worker does it (sound-worker.js); now: here, at once, always in the same order: what is asked for before they are there, or if there is no worker.)
  const names=Object.keys(KINDS).flatMap(w=>Array.from({length:count(w)},(_,i)=>[w,i])),now=()=>{full=true;for(const [w,i] of names)get(w,i);};
  function ready(){if(asked||full)return;if(typeof soundWorker==='undefined')return now();asked=true;soundWorker(`const S=(${bigBirdTones.source})(),l=S.all()`,l=>{if(full)return;if(!l)return now();full=true;names.forEach(([w,i],n)=>{if(!made[w+i]){made[w+i]=l[n];l[n].rate=KINDS[w][0];}});});}
  return {KINDS,get,count,ready,all(){now();return names.map(([w,i])=>made[w+i]);},loud};
};return {...all(),source:all.toString()};})();
// Plays them. event(e, d, S): bird.js's; step(dt, B, camera, p): once a picture; halt(): silence.
function bigBirdSound(level){
  const T=bigBirdTones,{min,max,hypot,random,floor,pow}=Math,tap=()=>typeof audio!=='undefined'&&audio.tap?audio.tap():null,kept=new Map();let ctx=null,cam=null,at=[0,0,0],breath=0,rest=0;const state={played:0,last:''};T.ready();
  // near: as loud as it is up to so many metres; then ever less.
  function play(what,v=1,near=9,q=at,pitch=1){
    const o=tap();if(!o)return;if(ctx!==o.ctx){kept.clear();ctx=o.ctx;}const i=floor(random()*T.count(what)*.999),x=T.get(what,i);let a=kept.get(x);if(!a){a=ctx.createBuffer(1,x.length,x.rate);a.getChannelData(0).set(x);kept.set(x,a);}
    let g=v,pan=0,wait=0;if(cam){const e=cam.matrixWorld.elements,X=q[0]-e[12],Y=q[1]-e[13],Z=q[2]-e[14],d=hypot(X,Y,Z)||1;g*=1/(1+pow(max(0,d-near)/near,1.25));pan=max(-.8,min(.8,(X*e[0]+Y*e[1]+Z*e[2])/d*min(1,d/6)*.8));wait=min(.6,d/343);}if(g<.01)return;
    const s=ctx.createBufferSource(),n=ctx.createGain(),p=ctx.createStereoPanner();s.buffer=a;s.playbackRate.value=pitch*(.97+.06*random());n.gain.value=3*g;p.pan.value=pan;s.connect(n).connect(p).connect(o.bus);s.start(ctx.currentTime+wait);state.played++;state.last=what;
  }
  return {state,play,event(e,d,S){
      at=S.at;if(e==='beat')play('beat',.35+.65*d.A,14);else if(e==='up')play('up',d.A*.8,8);else if(e==='call')play('call',1,150);else if(e==='again')play('call',.8,60);
      else if(e==='take'){play('ring',1,8,S.hook);play('shake',.8,10);}else if(e==='hang')play('soft',1,12);else if(e==='gust')play('gust',1,99);else if(e==='off'){play('ring',.7,8,S.hook);play('soft',.9,14);}else if(e==='land')play('soft',1,14);else if(e==='stone')play('gust',.25,99,at,1.7);},
    step(dt,B,camera,p){
      cam=camera;const S=B.S;at=S.at;if(S.st==='away')return;const e=camera.matrixWorld.elements,d=hypot(at[0]-e[12],at[1]-e[13],at[2]-e[14]);
      if((breath-=dt)<0){breath=3.4;if(d<16)play('breath',1,6);}
      if((rest-=dt)<0){rest=5+6*random();if(S.st==='round'&&S.t<-4&&S.rounds%2===0)play('call',.7,90,at,.98);else if(S.st==='round'&&d<18)play('ring',.35,7,S.hook);else if(S.rider&&!S.rider.lift&&typeof audio!=='undefined'&&audio.ropeCreak)audio.ropeCreak(.05+.05*random());}
    },halt(){}};
}
if(typeof module!=='undefined')module.exports={bigBirdTones};
