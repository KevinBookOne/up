'use strict';
// WHAT ONE HEARS ON THE RIDE besides the night (night-sound.js) and the wind of speed (horse-sound.js: air): a gallop with weight, in earth, in water, on the old bridge; its breath; how it lands, stumbles, neighs; his steps, first the blow through the air, then the wave that comes over the land; rocks that whistle down.
// rideTones: the samples, plain arithmetic, no files (pure, Node-tested); rideSound(): plays them: say(what, v, pan, ..), step(dt, S).
const rideTones=(()=>{const all=()=>{/* JERKS: source: for a worker (sound-worker.js) */
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,abs}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={hoof:[.30,6,.085],hind:[.34,5,.095],wade:[.42,4,.070],clop:[.24,5,.075],land:[.62,3,.16],jump:[.55,2,.060],breath:[.62,5,.040],neigh:[1.55,2,.060],trip:[.95,3,.14],splash:[1.1,3,.12],rock:[2.6,2,.055],hit:[1.9,3,.19],wave:[3.4,2,.17],blow:[3.2,3,.20],leap:[1.9,1,.10],cleared:[.6,2,.045]};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=s=>new Float32Array(round(s*RATE));
  function rush(o,f,q,v,t0=0){const n=o.length,k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=round(t0*RATE);i<n;i++){const t=i/RATE-t0;if(i%16===0){const g=Math.tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[i]+=y*k*v(t);}}
  const bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // A dull blow: a tone that drops from f1 to f0 (Hz) within `drop` s and dies in `die`.
  const thump=(o,t0,f1,f0,drop,die,v)=>{let a=0;for(let i=round(t0*RATE);i<o.length;i++){const t=i/RATE-t0;a+=2*PI*(f0+(f1-f0)*exp(-t/drop))/RATE;o[i]+=v*sin(a)*exp(-t/die)*min(1,t/.0025);}};
  // Grains: earth, small stones that patter.
  const patter=(o,t0,s,n,f,v)=>{for(let j=0;j<n;j++){const t=t0+s*pow(rnd(),1.6),g=v*R(.3,1)*(1-(t-t0)/s*.8),h=f*R(.6,1.6),d=R(.004,.014);let a=R(0,6);for(let i=round(t*RATE),e=min(o.length,i+round(d*6*RATE)),i0=i;i<e;i++){const u=(i-i0)/RATE;a+=2*PI*h/RATE;o[i]+=g*(sin(a)*.4+(rnd()*2-1)*.8)*exp(-u/d);}}};
  const MAKE={
    // A hoof: first its edge in the grass, then the ground under it gives: a deep short blow, crumbs of earth after it.
    hoof(o,hind){const p=R(.86,1.16);rush(o,()=>1500*p,.8,t=>.55*exp(-t/.010));thump(o,.006,(hind?150:175)*p,(hind?52:60)*p,.020,hind?.060:.048,1.7);rush(o,t=>(230+480*exp(-t/.02))*p,.9,t=>1.35*exp(-t/.040),.004);patter(o,.05,.20,hind?9:6,1500*p,.16);},
    hind(o){MAKE.hoof(o,true);},
    wade(o){const p=R(.9,1.15);thump(o,0,130*p,55,.02,.045,.8);rush(o,t=>(700+1700*bell(t,.05,.3))*p,.7,t=>1.2*bell(t-.004,.022,.30));rush(o,()=>4200,.8,t=>.35*bell(t-.05,.05,.33)*(.5+.5*rnd()));},
    clop(o){const p=R(.92,1.1);for(const [f,v,d] of [[610,1,.020],[1130,.6,.013],[1840,.35,.008],[210,1.1,.030]]){let a=R(0,6);for(let i=0;i<o.length;i++){const t=i/RATE;a+=2*PI*f*p/RATE;o[i]+=v*sin(a)*exp(-t/d)*min(1,t/.0008);}}rush(o,()=>2600*p,.8,t=>.8*exp(-t/.006));rush(o,()=>420,.9,t=>.25*bell(t,.02,.2));},
    // All its weight comes down: fore, then hind.
    land(o){const p=R(.92,1.08);for(const [t,v] of [[0,.8],[.05,1],[.13,1.15],[.17,1]]){thump(o,t,150*p,42,.026,.085,1.5*v);rush(o,u=>(200+500*exp(-u/.03))*p,.8,u=>1.1*v*exp(-u/.055),t);}patter(o,.08,.42,26,1300,.16);rush(o,u=>620*p,1.1,u=>.4*bell(u-.02,.06,.30)*(.7+.3*sin(2*PI*31*u)));},
    jump(o){rush(o,t=>(330+800*bell(t,.18,.5)),.9,t=>.7*bell(t,.10,.5));thump(o,0,140,50,.02,.07,1.2);thump(o,.045,150,54,.02,.06,1);rush(o,()=>560,1.2,t=>.45*bell(t,.05,.26)*(.7+.3*sin(2*PI*29*t)));},
    // Out through wide nostrils, a flutter in it; then in, thinner.
    breath(o){const p=R(.9,1.14);rush(o,t=>(480+330*bell(t,.07,.3))*p,1,t=>bell(t,.045,.30)*(.74+.26*sin(2*PI*33*p*t)));rush(o,()=>1900*p,.8,t=>.34*bell(t,.05,.26));rush(o,t=>(760+260*bell(t-.34,.1,.24))*p,1.3,t=>.30*bell(t-.34,.09,.24));},
    // Breathed more than voiced: it is wind: up quickly, then down in shakes.
    neigh(o){const p=R(.94,1.06),f=t=>p*(620+680*bell(t,.20,1.45))*(1+.085*sin(2*PI*(9.5-2*t)*t)*min(1,t/.2)),v=t=>bell(t,.13,1.5)*(.72+.28*sin(2*PI*(11-2*t)*t));rush(o,f,11,t=>.62*v(t));rush(o,t=>f(t)*2.02,12,t=>.30*v(t));rush(o,t=>f(t)*3.03,10,t=>.13*v(t));rush(o,()=>1500,.8,t=>.30*v(t));},
    trip(o){for(const [t,v] of [[0,1],[.07,1.2],[.19,.9],[.31,.7],[.46,.5]]){thump(o,t,R(130,170),46,.024,.075,1.4*v);rush(o,u=>240+600*exp(-u/.03),.8,u=>1.2*v*exp(-u/.05),t);}patter(o,.05,.7,44,1200,.22);rush(o,t=>(520+500*bell(t,.10,.4)),1.6,t=>.8*bell(t-.05,.07,.42)*(.65+.35*sin(2*PI*37*t)));},
    splash(o){thump(o,0,110,40,.03,.09,1.3);rush(o,t=>500+2200*bell(t,.10,.7),.6,t=>1.3*bell(t,.045,.85));rush(o,()=>3900,.7,t=>.6*bell(t-.05,.10,1)*(.55+.45*rnd()));patter(o,.15,.9,50,1700,.13);},
    // A rock through the air: a moan that gets deeper and louder.
    rock(o){rush(o,t=>720-190*t,7,t=>.7*pow(min(1,t/2.4),2.2)*(.7+.3*sin(2*PI*(5+t)*t)));rush(o,t=>420-60*t,.8,t=>.8*pow(min(1,t/2.4),2.6));for(let i=round(2.45*RATE);i<o.length;i++)o[i]*=max(0,1-(i/RATE-2.45)/.12);},
    hit(o){const p=R(.9,1.1);thump(o,0,120*p,31,.045,.30,2.3);thump(o,.012,240*p,70,.02,.09,1.2);rush(o,t=>260+1100*exp(-t/.05),.7,t=>1.7*exp(-t/.11));rush(o,()=>150,.8,t=>.9*bell(t,.05,1.6));patter(o,.06,1.3,110,1300,.34);},
    // It comes over the land: a rolling that swells to 1.5 s, goes by under you with a heave, and runs on.
    wave(o){rush(o,t=>70+55*bell(t,1.5,2.4),.9,t=>1.5*pow(bell(t,1.5,3.3),1.3)*(.8+.2*sin(2*PI*(9+3*t)*t)));rush(o,t=>190+420*bell(t,1.5,2.1),.8,t=>.60*pow(bell(t,1.5,2.6),2.4));thump(o,1.46,74,27,.09,.34,1.7);patter(o,.9,1.5,130,1100,.30);rush(o,()=>1900,.7,t=>.22*pow(bell(t,1.5,2.4),3));},
    // His step, near: the ground is struck once, twice (heel, sole), and rings on.
    blow(o){thump(o,0,78,25,.09,.42,1.6);thump(o,.24,92,23,.12,.75,2.4);rush(o,t=>130+420*exp(-t/.12),.8,t=>1.4*exp(-t/.30),.24);rush(o,()=>62,.8,t=>1.0*bell(t,.35,3));patter(o,.3,2,120,700,.30);},
    leap(o){rush(o,t=>240+1300*bell(t,.8,1.8),.8,t=>1.2*bell(t,.30,1.85));rush(o,t=>900+1500*bell(t,.7,1.6),1.6,t=>.5*bell(t,.4,1.7));rush(o,t=>560*pow(1.7,bell(t,.7,1.7)),9,t=>.30*bell(t,.5,1.7));},
    cleared(o){rush(o,t=>500+900*bell(t,.2,.55),1.2,t=>.8*bell(t,.16,.58));}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=buf(s);MAKE[what](o);const c=exp(-2*PI*32/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}
    const k=level/loud(o),n=o.length;for(let i=0;i<n;i++){const v=o[i]*k*min(1,(n-1-i)/(RATE*.02));o[i]=abs(v)>.55?Math.sign(v)*(.55+.4*Math.tanh((abs(v)-.55)/.4)):v;}return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  // Makes one that is not there yet; false: all are.
  function one(){for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;}
  // (JERKS: a worker makes them (sound-worker.js), all in this order: 'more' stays true until they are there; what is asked for before that is made here, at once. No worker: one at a time, here, as before.)
  let asked=0;const names=Object.keys(KINDS).flatMap(k=>Array.from({length:KINDS[k][1]},(_,i)=>[k,i])),all=()=>{while(one());return names.map(([k,i])=>made[k][i]);};
  function more(){if(asked===1)return true;if(asked===2||typeof soundWorker==='undefined')return one();asked=1;soundWorker(`const S=(${rideTones.source})(),l=S.all()`,l=>{asked=2;if(l)names.forEach(([k,i],n)=>{const o=made[k]||(made[k]=[]);o[i]=o[i]||l[n];});});return true;}
  return {RATE,KINDS,next,more,all,loud,ready(k){for(const q of k?[k]:Object.keys(KINDS))for(let i=0;i<KINDS[q][1];i++)(made[q]||(made[q]=[]))[i]||(made[q][i]=make(q));}};
};return {...all(),source:all.toString()};})();

function rideSound(){
  const T=rideTones,{min,max,hypot,sin,cos}=Math,kept=new Map(),tap=()=>{const q=typeof audio!=='undefined'&&audio.tap?audio.tap():null;return q&&(q.ctx.state!=='suspended'||q.ctx.startRendering)?q:null;};let ctx=null;
  // What of these the older voices say better.
  const OLD={call:'call',burst:'burst',mount:'mount',gone:'gone'};
  function play(x,rate,{v=1,pan=0,hz=0,at=0,pace=1}={}){
    const q=tap();if(!q||!(v>.02))return;if(ctx!==q.ctx){ctx=q.ctx;kept.clear();}let b=kept.get(x);if(!b){b=ctx.createBuffer(1,x.length,rate);b.getChannelData(0).set(x);kept.set(x,b);}
    const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner();let end=g;s.buffer=b;s.playbackRate.value=pace;g.gain.value=3*v;p.pan.value=max(-1,min(1,pan));if(hz){end=ctx.createBiquadFilter();end.type='lowpass';end.Q.value=.3;end.frequency.value=hz;g.connect(end);}s.connect(g);end.connect(p).connect(q.bus);s.start(ctx.currentTime+at);
  }
  function say(what,v=1,pan=0,hind=0){
    if(typeof audio==='undefined')return;if(what==='air'){if(audio.horseAir)audio.horseAir(v,pan);return;}
    if(OLD[what]){if(audio.horse)audio.horse(OLD[what],v,pan);return;}
    if(what==='hoof'&&hind)what='hind';if(what==='thrown')what='trip';if(T.KINDS[what])play(T.next(what),T.RATE,{v:.95*v,pan,pace:.96+.08*Math.random()});
  }
  // Far things: softer, duller, later. from {x, z, yaw}: where one is and looks.
  const far=(d,x,z,p)=>({pan:.8*((x-p.x)*cos(p.yaw)-(z-p.z)*sin(p.yaw))/(d||1),hz:max(260,9000/(1+(d/260)**1.5)),at:min(4,d/343)});
  return {say,play,
    // His foot has come down d m away.
    foot(d,x,z,p){const q=far(d,x,z,p);play(T.next('blow'),T.RATE,{...q,v:1.05/(1+(d/520)**1.25)});},
    wave(v){play(T.next('wave'),T.RATE,{v});},thing(what,d,x,z,p,v=1){play(T.next(what),T.RATE,{...far(d,x,z,p),v:v/(1+(d/90)**1.4),at:what==='rock'?0:min(1,d/343)});}};
}
if(typeof module!=='undefined')module.exports={rideTones};
