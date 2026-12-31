'use strict';
// THE SOUNDS OF THE CHAIN AND WHAT HANGS ON IT (chain-fall.js), after the old handgun's way: dense, dry, short, heavy: rusted iron and old timber do not sing. snap: the link bursts; whips: its ends fly; jolt: the bridge drops into its hinge; groan: that still holds; falls: it comes, the air before it (loudest after 1.32 s); crash: it strikes; thud: it strikes once more; clack: a plank; iron: a plate strikes stone; stones: they run after it; jerk: he moves, the chain draws tight; ring: a pickaxe on it; winch: a click of what draws it up again.
// Plain arithmetic on samples, no files (Node-tested: chain-tests.js); audio.js plays them (part). Nobody has listened to them yet. voice(p): {say(name, loud, [x, y, z] or null, {pitch, wait})}: farther off softer, from its side. (Its tools are the last rivet's: rivet-sound.js.)
const chainSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,tanh,tan,hypot}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={snap:[.60,2,.200],whips:[.85,2,.090],jolt:[.55,1,.170],groan:[.95,2,.140],falls:[1.70,1,.120],crash:[2.2,2,.300],thud:[.75,2,.180],clack:[.22,4,.085],iron:[1.5,2,.270],stones:[1.7,2,.060],jerk:[.40,3,.060],ring:[.26,2,.090],winch:[.20,3,.055]};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,max(20,f(t)))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // Struck: [Hz, how loud, how long (s)] ..; it bends down a little as it is hit hard.
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/20);}}}
  const IRON=(f,k=1)=>[[f,1,.045*k],[f*1.27,.8,.036*k],[f*1.59,.75,.030*k],[f*2.07,.6,.022*k],[f*2.71,.5,.016*k],[f*3.4,.35,.011*k],[f*4.6,.25,.007*k]],WOOD=(f,k=1)=>[[f,1,.030*k],[f*1.71,.7,.021*k],[f*2.63,.5,.013*k],[f*3.9,.3,.008*k]],
    hitIron=(o,t,f,v,k=1)=>{struck(o,t,IRON(f,k),v*.55);struck(o,t,[[f*.36,1.1,.060*k],[f*.24,.9,.080*k]],v,.7);rush(o,t,.09,()=>f*7,.7,q=>v*1.1*exp(-q/.006));rush(o,t,.16*k,q=>f*2.4*exp(-q*9)+f*.5,.8,q=>v*.8*exp(-q/(.026*k)));},
    hitWood=(o,t,f,v,k=1)=>{struck(o,t,WOOD(f,k),v*.8,.25);struck(o,t,[[f*.42,.9,.05*k]],v,.6);rush(o,t,.12*k,q=>f*6*exp(-q*22)+f*1.2,.8,q=>v*.9*exp(-q/(.014*k)));},
    crack=(o,t,v,lo=900,hi=3600)=>rush(o,t,.05,()=>A(lo,hi),1.4,q=>v*min(1,q/.0008)*exp(-q/A(.002,.007))),grit=(o,t0,s,n,v,lo,hi)=>{for(let i=0;i<n;i++)crack(o,t0+s*rnd()**1.4,A(.08,.5)*v,lo,hi);};
  // Under a load it catches and lets go, n(t) times a second.
  function strain(o,t0,s,n,l,v){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01)struck(o,t,l(t-t0),a);t+=1/max(5,n(t-t0))*A(.72,1.28);}}
  const swell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Old timber that bends: low, dry, in jerks.
  const timber=(o,t0,s,p,v)=>{strain(o,t0,s,t=>16+38*t*t,t=>[[(88+34*t)*p,1,.034],[(141+52*t)*p,.8,.024],[(236+70*t)*p,.5,.014]],v);rush(o,t0,s,t=>(170+190*t)*p,3,t=>.5*v(t)*(.7+.3*sin(t*47)));};
  const MAKE={
    snap(o){rush(o,0,.03,()=>5200,.6,t=>2.2*exp(-t/.0020));hitIron(o,.001,A(250,280),1.2,.85);struck(o,0,[[88,1.6,.06],[58,1.1,.08]],1,1.0);for(let i=0;i<5;i++)crack(o,.008+.016*i,A(.5,1));for(const t of [.09,.15,.24])hitIron(o,t+A(0,.02),A(300,420),A(.25,.5),.5);grit(o,.05,.4,14,.6);},
    // The two ends lash about: links upon links, then one hard slap.
    whips(o){for(let t=.02;t<.62;t+=A(.022,.060))hitIron(o,t,A(280,470),A(.2,.7)*(1-t*.6),.35);rush(o,.0,.5,t=>700+1700*swell(t,.2,.5),1.1,t=>.5*swell(t,.2,.5));hitIron(o,A(.30,.36),A(170,200),1,.8);},
    jolt(o){hitWood(o,.001,96,1.2,1.3);hitIron(o,.004,150,.8,1);struck(o,0,[[49,1.4,.10],[71,1,.07]],1,.8);for(let i=0;i<4;i++)crack(o,.01+.03*i,A(.4,.8));grit(o,.03,.4,16,.5);},
    groan(o){timber(o,0,.9,A(.92,1.06),t=>.25+.75*swell(t,.42,.9));strain(o,.02,.8,t=>26+40*t,t=>[[(208+90*t),.7,.014],[(371+120*t),.45,.009]],t=>.6*swell(t,.45,.8));grit(o,.05,.8,24,.5);},
    // The air it pushes before it, and its hinge that screams low; loudest after 1.32 s, gone at once with the blow.
    falls(o){const v=t=>t<1.32?(t/1.32)**2.2:exp(-(t-1.32)/.05);rush(o,0,1.7,t=>130+430*min(1,t/1.32)**2,.9,t=>1.2*v(t));rush(o,0,1.7,t=>500+1100*min(1,t/1.32)**2,.8,t=>.35*v(t));timber(o,0,1.0,.85,t=>.8*swell(t,.18,1.0));strain(o,0,1.1,t=>30+60*t,t=>[[(172+110*t),.7,.016],[(300+150*t),.4,.010]],t=>.5*swell(t,.25,1.1));},
    crash(o){
      // The weight; the blow of timber on timber; its iron shoe; what splinters; what rolls after.
      struck(o,0,[[47,2.4,.17],[68,1.8,.12],[96,1.2,.075]],1.15,.9);rush(o,0,.045,()=>3800,.6,t=>1.9*exp(-t/.0035));hitWood(o,.0005,112,2.0,1.8);hitWood(o,.012,83,1.5,2);hitIron(o,.003,132,1.0,1.1);hitIron(o,.045,186,.45,.8);
      rush(o,0,.5,t=>1500*exp(-t*9)+170,.7,t=>1.7*exp(-t/.065));rush(o,.01,1.4,t=>210*exp(-t*1.6)+65,.7,t=>1.1*exp(-t/.26));for(let i=0;i<20;i++)crack(o,.006+.30*rnd()**1.6,A(.5,1.3),700,3000);for(let i=0;i<6;i++)hitWood(o,.05+.34*rnd(),A(150,300),A(.25,.6),.7);
      for(let i=0;i<9;i++)hitIron(o,.07+.45*rnd(),A(290,460),A(.12,.32),.4);grit(o,.10,1.8,90,.55,500,2600);},
    thud(o){struck(o,0,[[52,1.8,.11],[74,1.2,.08]],1,.8);hitWood(o,.001,104,1.4,1.4);hitIron(o,.004,150,.35,.8);rush(o,0,.4,t=>700*exp(-t*10)+140,.8,t=>.9*exp(-t/.05));for(let i=0;i<6;i++)crack(o,.01+.14*rnd(),A(.3,.7),700,2600);grit(o,.05,.5,18,.35,500,2400);},
    clack(o){hitWood(o,.001,A(190,330),1,.8);crack(o,.002,.6);},
    // A plate of his armour, thick as a hand, point first into the stone.
    iron(o){struck(o,0,[[50,2.2,.15],[73,1.6,.11]],1.1,.9);hitIron(o,.001,104,1.7,1.9);hitIron(o,.018,149,.9,1.5);rush(o,0,.05,()=>4200,.6,t=>1.6*exp(-t/.003));rush(o,.0,.6,t=>1300*exp(-t*8)+180,.7,t=>1.4*exp(-t/.07));for(let i=0;i<12;i++)crack(o,.01+.3*rnd()**1.5,A(.5,1.1),600,2600);strain(o,.10,.55,t=>30-20*t,t=>[[118,1,.030],[196,.6,.02]],t=>.5*exp(-t/.25));grit(o,.06,1.2,60,.5,500,2600);},
    stones(o){grit(o,0,1.6,46,1,450,2300);for(let i=0;i<9;i++)hitWood(o,1.4*rnd()**1.3,A(260,520),A(.1,.4),.3);},
    jerk(o){let t=.002;for(let i=0;i<3;i++){hitIron(o,t,A(230,330),[1,.5,.3][i],.5);t+=A(.03,.07);}timber(o,.02,.3,1.1,t=>.35*swell(t,.08,.3));},
    ring(o){hitIron(o,.001,A(260,320),1,.7);},
    winch(o){hitIron(o,.001,A(200,240),1,.45);hitWood(o,.012,170,.5,.6);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 42 Hz; pressed together (dense), its level; the last 25 ms fade out.
    const c=exp(-2*PI*42/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=level*3.1,end=RATE*.025;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k*1.3/top)*min(1,(n-1-i)/end);return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  // (One sound at a time, between pictures: nobody waits for them.)
  let on=false;function ready(){if(on)return;on=true;const l=Object.keys(KINDS).flatMap(k=>Array.from({length:KINDS[k][1]},(_,i)=>[k,i])),go=()=>{const q=l.shift();if(!q)return;const m=made[q[0]]||(made[q[0]]=[]);if(!m[q[1]])m[q[1]]=make(q[0]);setTimeout(go,30);};setTimeout(go,200);}
  const FAR={snap:40,whips:18,jolt:26,groan:24,falls:26,crash:60,thud:36,clack:16,iron:50,stones:18,jerk:14,ring:16,winch:16};
  function voice(p){
    ready();const au=()=>typeof audio!=='undefined'?audio:{};
    return {say(name,v=1,at=null,{pitch=1,wait=0}={}){if(!(v>0)||!au().part)return;let k=1,pan=0;if(at){const x=at[0]-p.x,y=at[1]-p.y-1.6,z=at[2]-p.z,l=hypot(x,z)||1;k=.08+.92/(1+(hypot(x,y,z)/FAR[name])**2);pan=(x*cos(p.yaw)-z*sin(p.yaw))/l*min(1,l/2)*.8;}au().part(next(name),{v:min(1,v)*k,pan,pitch,wait,rate:RATE});}};
  }
  return {RATE,KINDS,next,loud,voice};
})();
if(typeof module!=='undefined')module.exports={chainSound};
