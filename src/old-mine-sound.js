'use strict';
// THE SOUNDS OF THE OLD MINE AND OF BRITTLE ROCK (old-mine.js, brittle-rock.js), after the old handgun's way: dense, dry, short, heavy; old iron does not sing.
// wake: the shutters strike open, eight horns one after the other; tick: a tooth of its wheel, in a thick iron pot; horn: it goes on; fuse: its spring runs off, faster and faster, and stops; calm: it winds itself shut; hit: a bullet; knock: a pickaxe; blast: its own: a hard crack, a blow in the chest, tearing iron, then only stones; far: the same from far off; sits; stones: brittle rock breaks; rock: one of its pieces strikes.
// Plain arithmetic on samples, no files (Node-tested: old-mine-tests.js); audio.js plays them (part). Nobody has listened to them yet. voice(p): {say(name, loud, [x, y, z] or null, {pitch, wait}), step(), halt()}: farther off softer, from its side.
const mineSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,tanh,tan,hypot,pow}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={wake:[.80,2,.105],tick:[.13,4,.070],horn:[.30,2,.080],fuse:[1.02,2,.140],calm:[1.05,1,.060],hit:[.24,2,.120],knock:[.26,2,.110],blast:[1.55,3,.290],far:[1.7,1,.150],sits:[.50,2,.120],stones:[1.35,2,.170],rock:[.30,4,.100]};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,max(20,f(t)))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // Struck: [Hz, how loud, how long (s)] ..; it bends down a little as it is hit hard.
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/14);}}}
  // A thick cast pot, full: many tones close together, none longer than a blink.
  const POT=(f,k=1)=>[[f,1,.026*k],[f*1.31,.85,.021*k],[f*1.73,.7,.016*k],[f*2.29,.55,.011*k],[f*3.17,.4,.007*k],[f*4.4,.25,.004*k]],
    iron=(o,t,f,v,k=1)=>{struck(o,t,POT(f,k),v*.55);struck(o,t,[[f*.42,1.0,.034*k],[f*.27,.8,.045*k]],v,.6);rush(o,t,.05,()=>f*8,.7,q=>v*1.0*exp(-q/.0032));rush(o,t,.10*k,q=>f*2.2*exp(-q*12)+f*.5,.8,q=>v*.7*exp(-q/(.016*k)));},
    crack=(o,t,v)=>rush(o,t,.05,()=>A(700,3200),1.4,q=>v*min(1,q/.0008)*exp(-q/A(.002,.008))),grit=(o,t0,s,n,v)=>{for(let i=0;i<n;i++)crack(o,t0+s*pow(rnd(),1.5),A(.08,.5)*v);},
    // A stone on stone: dull, short.
    stone=(o,t,f,v)=>{struck(o,t,[[f,1,.018],[f*1.6,.7,.012],[f*2.5,.4,.007]],v,.5);rush(o,t,.08,()=>f*5,.8,q=>v*.9*exp(-q/.007));rush(o,t,.12,()=>f*1.6,.8,q=>v*.6*exp(-q/.022));};
  const swell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // A pawl that falls from one tooth into the next: two clicks, very close, and the pot round it.
  const tooth=(o,t,v,f=300)=>{rush(o,t,.012,()=>4600,.9,q=>v*1.2*exp(-q/.0011));rush(o,t+A(.008,.011),.02,()=>2900,1.1,q=>v*.9*exp(-q/.0020));struck(o,t+.009,POT(f,.55),v*.6);struck(o,t+.009,[[f*.40,.9,.020]],v,.5);};
  // The blow of a blast: the air pushed, then drawn back.
  function blow(o,t0,w,v){const j=round(t0*RATE),n=round(w*8*RATE);for(let i=0;i<n&&j+i<o.length;i++){const t=i/RATE;o[j+i]+=v*(1-t/w)*exp(-t/w);}}
  const MAKE={
    // (As mineLife moves it: shutters at .05, then a horn each .045 s from .13 on.)
    wake(o){iron(o,.004,190,.35,.6);iron(o,.075,235,.9,.8);iron(o,.128,265,.40,.5);for(let i=0;i<8;i++)iron(o,.165+.045*i+A(-.004,.004),A(150,176),A(.45,.70),.75);rush(o,.02,.55,t=>520+300*t,1.2,t=>.16*swell(t,.1,.55));grit(o,.05,.6,22,.35);},
    tick(o){tooth(o,.002,1,A(285,315));},
    horn(o){iron(o,.002,A(170,190),.8,.8);iron(o,.05,A(150,165),.55,.7);},
    fuse(o){let t=.004,k=0;while(t<.985){const u=t/1.0;tooth(o,t,.40+.55*u,270+230*u*u);t+=1/(17+70*u*u+20*u);k++;}rush(o,0,1.0,t=>240+1050*t*t,2.6,t=>(.10+.55*t*t)*(.8+.2*sin(t*t*260))*(t<.985?1:0));rush(o,0,1.0,t=>90+80*t,1.4,t=>.75*t*t);iron(o,.002,205,1,1);},
    calm(o){for(let i=0;i<7;i++)tooth(o,.10+.085*i,.5-.03*i,250-8*i);rush(o,.05,.75,t=>300-120*t,2.4,t=>.34*swell(t,.25,.75)*(.75+.25*sin(t*150)));iron(o,.86,175,.9,.9);},
    hit(o){rush(o,0,.02,()=>5200,.7,t=>1.6*exp(-t/.0016));iron(o,.001,A(225,250),1.2,.9);crack(o,.02,.5);crack(o,.035,.4);},
    knock(o){iron(o,.001,A(205,235),1,1);},
    sits(o){iron(o,.002,125,1.1,1.5);iron(o,.07,168,.5,1);grit(o,.03,.4,26,.5);},
    blast(o){
      const p=A(.95,1.05);blow(o,.0004,.0016*p,3.4);blow(o,.0036,.0052*p,2.6);rush(o,0,.05,()=>5600,.6,t=>2.4*exp(-t/.0045));
      struck(o,.0,[[88*p,2.6,.060],[54*p,3.0,.095],[37*p,1.7,.125]],1,1.1);rush(o,0,.75,t=>2600*exp(-t*17)+150*exp(-t*2.2)+60,.62,t=>3.0*exp(-t/.060)+.95*exp(-t/.20));
      // Its shell tears: once, right after the blow.
      for(const [t,f,v] of [[.012,118,.9],[.031,163,.75],[.052,97,.6],[.083,211,.38]])iron(o,t+A(-.003,.003),f*p,v,1.5);rush(o,.012,.22,t=>1500*exp(-t*7)+420,1.6,t=>.75*exp(-t/.055)*(.65+.35*sin(t*620+90*t*t)));
      grit(o,.09,1.35,120,.62);for(let i=0;i<9;i++)stone(o,.22+1.0*pow(rnd(),1.3),A(130,290),A(.10,.32));},
    far(o){struck(o,.0,[[44,1.5,.16],[63,.9,.11]],1,.5);rush(o,0,1.6,t=>330*exp(-t*3)+70,.6,t=>1.2*exp(-t/.26)+.35*swell(t,.5,1.6));for(let k=0;k<2;k++)for(let i=o.length-1;i>1;i--)o[i]=(o[i]+o[i-1]+o[i-2])/3;},
    stones(o){stone(o,.002,105,1.4);struck(o,.0,[[58,1.3,.08]],1,.6);for(let i=0;i<16;i++)stone(o,.02+.95*pow(rnd(),1.6),A(95,250),A(.25,.85));rush(o,0,1.25,t=>620*exp(-t*2)+140,.7,t=>.85*swell(t,.10,1.25));grit(o,0,1.2,95,.8);},
    rock(o){stone(o,.002,A(105,190),1);stone(o,A(.05,.10),A(150,260),.45);grit(o,.01,.2,9,.4);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 32 Hz; pressed together (dense), its level; the last 25 ms fade out (the spring's run stops dead: that is the moment).
    const c=exp(-2*PI*32/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=min(.93,level*3.1),end=RATE*(what==='fuse'?.004:.025),hard=what==='blast'?1.7:1.25;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k*hard/top)*min(1,(n-1-i)/end);
    if(what==='blast'){const g=level/loud(o);for(let i=0;i<n;i++)o[i]=max(-.95,min(.95,o[i]*min(1.25,g)));}return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  // (Worked out a little at a time while one plays: a few ms each.)
  let queue=null;const ready=()=>{if(!queue)queue=Object.keys(KINDS).flatMap(k=>Array.from({length:KINDS[k][1]},(_,i)=>[k,i]));},warm=()=>{if(!queue||!queue.length)return;const [k,i]=queue.shift();(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  const FAR={wake:15,tick:9,horn:12,fuse:22,calm:12,hit:18,knock:14,blast:70,far:400,sits:16,stones:32,rock:16};
  function voice(p){
    ready();const au=()=>typeof audio!=='undefined'?audio:{};
    return {say(name,v=1,at=null,{pitch=1,wait=0}={}){if(!(v>0)||!au().part)return;let k=1,pan=0;if(at){const x=at[0]-p.x,y=at[1]-p.y-1.6,z=at[2]-p.z,l=hypot(x,z)||1;k=.06+.94/(1+(hypot(x,y,z)/FAR[name])**2);pan=(x*cos(p.yaw)-z*sin(p.yaw))/l*min(1,l/2)*.8;}au().part(next(name),{v:min(1,v)*k,pan,pitch,wait,rate:RATE});},step(){warm();},halt(){}};
  }
  return {RATE,KINDS,next,ready,warm,loud,voice};
})();
if(typeof module!=='undefined')module.exports={mineSound};
