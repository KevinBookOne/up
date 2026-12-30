'use strict';
// THE SOUNDS OF THE PLATE ON THE LAST RIVET (rivet-plates.js), after the old handgun's way: dense, dry, short, heavy: old iron that is rusted fast does not sing. rattle: it shakes on its rivet; pop: a bullet takes the rivet off; knock: iron on iron; groan: nothing holds it any more; clang: it strikes; tear: it breaks away from earth and rock; wind: it falls; deep: far below; chain: a new one is let down.
// Plain arithmetic on samples, no files (Node-tested: rivet-tests.js); audio.js plays them (part). Nobody has listened to them yet. voice(p): {say(name, loud, [x, y, z] or null, {pitch, wait}), step(), halt()}: farther off softer, from its side.
const rivetSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,tanh,tan,hypot}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={rattle:[.34,3,.060],pop:[.42,2,.190],knock:[.26,3,.110],groan:[1.25,2,.150],clang:[.62,3,.200],tear:[1.15,2,.190],wind:[1.7,1,.085],deep:[1.5,1,.110],chain:[1.6,1,.055]};
  let seed=20261241;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,max(20,f(t)))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // Struck: [Hz, how loud, how long (s)] ..; it bends down a little as it is hit hard.
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/20);}}}
  // A thick rusted plate: many tones close together, none of them longer than a blink; and its weight.
  const IRON=(f,k=1)=>[[f,1,.045*k],[f*1.27,.8,.036*k],[f*1.59,.75,.030*k],[f*2.07,.6,.022*k],[f*2.71,.5,.016*k],[f*3.4,.35,.011*k],[f*4.6,.25,.007*k]],
    hitIron=(o,t,f,v,k=1)=>{struck(o,t,IRON(f,k),v*.55);struck(o,t,[[f*.36,1.1,.060*k],[f*.24,.9,.080*k]],v,.7);rush(o,t,.09,()=>f*7,.7,q=>v*1.1*exp(-q/.006));rush(o,t,.16*k,q=>f*2.4*exp(-q*9)+f*.5,.8,q=>v*.8*exp(-q/(.026*k)));},
    crack=(o,t,v)=>rush(o,t,.05,()=>A(900,3600),1.4,q=>v*min(1,q/.0008)*exp(-q/A(.002,.007))),grit=(o,t0,s,n,v)=>{for(let i=0;i<n;i++)crack(o,t0+s*rnd()**1.4,A(.08,.5)*v);};
  // Under a load it catches and lets go, n(t) times a second.
  function strain(o,t0,s,n,l,v){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01)struck(o,t,l(t-t0),a);t+=1/max(5,n(t-t0))*A(.72,1.28);}}
  const swell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  const MAKE={
    rattle(o){let t=.004;for(let i=0;i<4;i++){hitIron(o,t,A(165,215),[1,.55,.7,.3][i],.6);t+=A(.045,.085);}},
    pop(o){rush(o,0,.03,()=>5200,.6,t=>2.0*exp(-t/.0022));hitIron(o,.001,A(290,330),1.1,.8);struck(o,.0,[[92,1.4,.055],[61,1.0,.07]],1,.9);for(let i=0;i<3;i++)crack(o,.012+.02*i,A(.5,.9));rush(o,.02,.22,t=>1500*exp(-t*14)+320,.8,t=>.55*exp(-t/.045));grit(o,.05,.3,12,.6);},
    knock(o){hitIron(o,.001,A(230,280),1,.75);},
    // It hangs by nothing now: rust gives way, slowly, then faster.
    groan(o){const p=A(.94,1.06);strain(o,0,1.15,t=>20+34*t*t,t=>[[(104+30*t)*p,1,.030],[(151+44*t)*p,.8,.024],[(233+60*t)*p,.55,.016],[(388+90*t)*p,.35,.010]],t=>.25+.75*swell(t,.75,1.15));rush(o,0,1.2,t=>(210+130*t)*p,3.2,t=>.55*swell(t,.8,1.2)*(.75+.25*sin(t*61)));rush(o,.1,1.1,t=>900+500*t,1.2,t=>.16*swell(t,.85,1.1));grit(o,.25,.9,26,.45);},
    clang(o){hitIron(o,.001,A(120,142),1.3,1.5);hitIron(o,A(.05,.075),A(150,190),.45,1);struck(o,0,[[46,1.2,.12],[67,1,.09]],1,.6);grit(o,.04,.45,22,.6);},
    tear(o){hitIron(o,.002,138,.8,1.1);strain(o,.02,.7,t=>46+70*t,t=>[[170+60*t,1,.018],[268+90*t,.7,.013],[455,.45,.008]],t=>.7*swell(t,.18,.7));rush(o,0,1.1,t=>520*exp(-t*1.6)+120,.7,t=>1.0*swell(t,.16,1.1));rush(o,.02,.9,t=>2100*exp(-t*2)+500,.9,t=>.35*swell(t,.12,.9));grit(o,.0,1.05,70,.8);struck(o,.0,[[52,1.3,.13],[38,.8,.16]],.9,.5);},
    wind(o){rush(o,0,1.7,t=>190+520*swell(t,.55,1.7),.9,t=>swell(t,.55,1.7)*(.78+.22*sin(t*t*21)));rush(o,0,1.6,t=>1250,.8,t=>.16*swell(t,.5,1.5));},
    deep(o){hitIron(o,.004,84,1,1.7);struck(o,0,[[41,1.4,.20],[58,.8,.14]],1,.4);rush(o,.02,1.3,t=>240*exp(-t*2.2)+70,.7,t=>.9*exp(-t/.30));for(let i=o.length-1;i>1;i--)o[i]=(o[i]+o[i-1]+o[i-2])/3;},
    chain(o){for(let t=.01;t<1.45;t+=A(.06,.10))hitIron(o,t,A(340,460),A(.3,.8),.35);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 45 Hz; pressed together (dense), its level; the last 25 ms fade out.
    const c=exp(-2*PI*45/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=level*3.1,end=RATE*.025;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k*1.25/top)*min(1,(n-1-i)/end);return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  const FAR={rattle:12,pop:34,knock:16,groan:26,clang:36,tear:36,wind:26,deep:60,chain:16};
  function voice(p){
    ready();const au=()=>typeof audio!=='undefined'?audio:{};
    return {say(name,v=1,at=null,{pitch=1,wait=0}={}){if(!(v>0)||!au().part)return;let k=1,pan=0;if(at){const x=at[0]-p.x,y=at[1]-p.y-1.6,z=at[2]-p.z,l=hypot(x,z)||1;k=.08+.92/(1+(hypot(x,y,z)/FAR[name])**2);pan=(x*cos(p.yaw)-z*sin(p.yaw))/l*min(1,l/2)*.8;}au().part(next(name),{v:min(1,v)*k,pan,pitch,wait,rate:RATE});},step(){},halt(){}};
  }
  return {RATE,KINDS,next,ready,loud,voice};
})();
if(typeof module!=='undefined')module.exports={rivetSound};
