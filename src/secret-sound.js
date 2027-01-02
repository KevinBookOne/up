'use strict';
// THE SOUNDS OF THE SECRET WAY (secret-play.js), after the old mine's way (old-mine-sound.js): plain arithmetic on samples, no files; dense, dry, heavy; nothing rings.
// tock: a pick or a bullet on rock with a hollow behind it; sand: a little of it runs out of a crack; draught: air that comes through the cracks (it comes and goes: one breath after the other); stick: a bomb jams into a crack; opens: the door breaks: a crack through all the rock, a blow, and stones that tumble for a long time; lid: the last thin rock falls outwards, and the wind is there; hum: the crystals, when one is among them: hardly there; take: iron balls knock in a wooden box.
// Node-tested (secret-tests.js). voice(p): {say(name, loud, [x, y, z] or null, {pitch, wait}), step()}.
const secretSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,tanh,tan,hypot,pow}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={tock:[.46,4,.135],sand:[1.7,3,.016],draught:[4.4,3,.020],stick:[.34,2,.120],opens:[3.6,2,.300],lid:[1.9,1,.200],hum:[5.2,2,.014],take:[.62,2,.085]};
  let seed=20270101;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,max(20,f(t)))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // Struck: [Hz, how loud, how long (s)] ..; glide: it bends down a little as it is hit hard.
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=rnd()*.4;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/14);}}}
  const crack=(o,t,v)=>rush(o,t,.05,()=>A(700,3200),1.4,q=>v*min(1,q/.0008)*exp(-q/A(.002,.008))),grit=(o,t0,s,n,v)=>{for(let i=0;i<n;i++)crack(o,t0+s*pow(rnd(),1.5),A(.08,.5)*v);},
    stone=(o,t,f,v)=>{struck(o,t,[[f,1,.018],[f*1.6,.7,.012],[f*2.5,.4,.007]],v,.5);rush(o,t,.08,()=>f*5,.8,q=>v*.9*exp(-q/.007));rush(o,t,.12,()=>f*1.6,.8,q=>v*.6*exp(-q/.022));};
  function blow(o,t0,w,v){const j=round(t0*RATE),n=round(w*8*RATE);for(let i=0;i<n&&j+i<o.length;i++){const t=i/RATE;o[j+i]+=v*(1-t/w)*exp(-t/w);}}
  const swell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // What comes back out of a hollow: the same again, duller, a few times.
  function room(o,l,low){const x=o.slice();let y=0;const k=1-exp(-2*PI*low/RATE);for(let i=0;i<x.length;i++){y+=(x[i]-y)*k;for(const [d,v] of l){const j=i+round(d*RATE);if(j<o.length)o[j]+=y*v;}}}
  const MAKE={
    // Dry on top, and under it the air of a room that one did not know of.
    tock(o){const p=A(.92,1.08);crack(o,.0005,1.5);crack(o,.004,.8);rush(o,0,.03,()=>2600,.7,t=>1.1*exp(-t/.0035));struck(o,.0006,[[212*p,1.1,.030],[338*p,.55,.017]],1,.3);struck(o,.002,[[118*p,1.5,.072],[79*p,1.0,.095]],1,.18);rush(o,.002,.3,()=>150*p,2.2,t=>.8*exp(-t/.060));room(o,[[.037,.42],[.061,.30],[.094,.20]],420);grit(o,.03,.34,9,.24);},
    sand(o){for(let i=0;i<150;i++){const t=1.5*pow(rnd(),.8);rush(o,t,.008,()=>A(3200,8200),1.2,q=>A(.05,.5)*swell(t,.35,1.6)*exp(-q/.0009));}rush(o,0,1.65,()=>5200,.6,t=>.06*swell(t,.5,1.6));for(let i=0;i<4;i++)stone(o,A(.3,1.3),A(420,800),A(.03,.10));},
    draught(o){const a=A(.8,1.2),b=A(0,6);rush(o,0,4.4,t=>(330+120*sin(t*1.3*a+b)+60*sin(t*3.1+b))*a,2.4,t=>.6*swell(t,2,4.4)*(.7+.3*sin(t*2.3*a+b)));rush(o,0,4.4,()=>1500,.8,t=>.10*swell(t,2.2,4.4));rush(o,0,4.4,()=>110,1.2,t=>.5*swell(t,1.8,4.4));},
    stick(o){const p=A(.95,1.05);crack(o,.0005,1);stone(o,.001,165*p,1.1);struck(o,.0015,[[262*p,.9,.030],[405*p,.6,.022],[655*p,.35,.012]],.9);rush(o,.006,.10,t=>900*exp(-t*12)+300,1.1,t=>.8*exp(-t/.025));grit(o,.03,.28,14,.35);},
    opens(o){
      // First the rock tears: three cracks, each deeper; then it goes; then it falls, and goes on falling.
      for(const [t,v] of [[.0,1.6],[.022,1.1],[.055,1.5],[.10,1.0]]){crack(o,t,v*1.2);rush(o,t,.10,q=>1900*exp(-q*26)+260,.8,q=>v*1.5*exp(-q/.016));}
      blow(o,.055,.007,2.6);struck(o,.055,[[71,2.2,.12],[46,2.6,.19],[33,1.7,.30]],1,.8);rush(o,.05,2.6,t=>700*exp(-t*5)+95*exp(-t*.5)+35,.6,t=>2.6*exp(-t/.16)+1.3*swell(t,.25,2.6));
      for(let i=0;i<34;i++){const t=.16+2.7*pow(rnd(),1.45);stone(o,t,A(70,230),A(.35,1.1)*(1-.22*t));}rush(o,.1,2.9,t=>420*exp(-t*1.2)+120,.7,t=>.9*swell(t,.3,2.9)*(.7+.3*sin(t*31+4*sin(t*7))));grit(o,.05,2.9,210,.75);room(o,[[.19,.16],[.31,.11]],300);},
    lid(o){for(const [t,v] of [[.0,1.2],[.03,.9]])crack(o,t,v);stone(o,.001,140,1.2);struck(o,.004,[[88,1.2,.06]],1,.5);for(let i=0;i<13;i++)stone(o,.05+.9*pow(rnd(),1.4),A(150,380),A(.2,.7));grit(o,0,1.1,70,.6);rush(o,.1,1.75,t=>260+190*swell(t,.5,1.75),1.5,t=>.8*swell(t,.5,1.75));rush(o,.1,1.7,()=>1400,.7,t=>.14*swell(t,.5,1.7));},
    // (Many tones so near to each other that they wander; each as soft as breath.)
    hum(o){const f0=A(.98,1.02)*146.8;const env=o.map((_,i)=>swell(i/RATE,2.5,5.2));for(const [k,v] of [[1,.9],[1.4983,.7],[2.002,.5],[2.9966,.26],[4.01,.10]])for(let j=0;j<3;j++){const f=f0*k*(1+A(-.0032,.0032)),p=rnd()*6.28,w=2*PI*f/RATE,c=2*cos(w);/* (a sine from its last two values: ten times as fast) */let a=sin(p),b=sin(p+w);for(let i=0;i<o.length;i++){o[i]+=v*.3*b*env[i];const n=c*b-a;a=b;b=n;}}rush(o,0,5.2,()=>1900,1,t=>.05*swell(t,2.5,5.2));},
    take(o){for(const [t,f,v] of [[.004,240,1],[.07,262,.7],[.16,228,.8],[.27,250,.4]]){struck(o,t,[[f,.9,.030],[f*1.53,.6,.022],[f*2.7,.3,.010]],v);struck(o,t+.001,[[128,.8,.028],[190,.5,.018]],v,.3);rush(o,t,.04,()=>1400,.8,q=>v*.8*exp(-q/.004));}rush(o,.02,.4,()=>800,.8,t=>.10*swell(t,.12,.4));}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    const c=exp(-2*PI*30/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=min(.93,level*3.4),end=RATE*.03,hard=what==='opens'?1.6:1.2;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k*hard/top)*min(1,(n-1-i)/end);
    const g=level/loud(o);for(let i=0;i<n;i++)o[i]=max(-.95,min(.95,o[i]*min(1.3,g)));return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  let queue=null;const ready=()=>{if(!queue)queue=Object.keys(KINDS).flatMap(k=>Array.from({length:KINDS[k][1]},(_,i)=>[k,i]));},warm=()=>{if(!queue||!queue.length)return;const [k,i]=queue.shift();(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  const FAR={tock:14,sand:6,draught:4.5,stick:22,opens:60,lid:40,hum:5,take:12};
  // (All of them are made ahead, one after the other, between the pictures; under the start card, mostly.)
  let busy=false;function ahead(){ready();if(busy||typeof document==='undefined')return;busy=true;const go=()=>{warm();if(queue.length)setTimeout(go,60);};setTimeout(go,300);}
  function voice(p){
    ahead();const au=()=>typeof audio!=='undefined'?audio:{};
    return {say(name,v=1,at=null,{pitch=1,wait=0}={}){if(!(v>0)||!au().part)return;let k=1,pan=0;if(at){const x=at[0]-p.x,y=at[1]-p.y-1.6,z=at[2]-p.z,l=hypot(x,z)||1;k=.04+.96/(1+(hypot(x,y,z)/FAR[name])**2);pan=(x*cos(p.yaw)-z*sin(p.yaw))/l*min(1,l/2)*.8;}au().part(next(name),{v:min(1,v)*k,pan,pitch,wait,rate:RATE});},step(){if(typeof document==='undefined')warm();}};
  }
  return {RATE,KINDS,next,loud,voice};
})();
if(typeof module!=='undefined')module.exports={secretSound};
