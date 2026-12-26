'use strict';
// THE WIND RING'S SOUNDS (ring-play.js), all of air: hum: it stands there and breathes, a loop; take: it draws you in; wind: its hum climbs as it winds up; throw: it lets go; air: the wind of your flight, a loop; catch: the second ring
// takes your speed, turning slower and slower; hold: it has you; down: your feet are on the stone. Plain arithmetic on samples, no files (Node-tested); audio.js plays them. ready(): works them all out (about .25 s), as the room is made.
const ringSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms (hum, air: of all of it). ROUND: those that go on and on.
  const KINDS={hum:[8,1,.040],take:[.8,2,.040],wind:[1.75,1,.070],throw:[1.9,2,.105],air:[6,1,.060],catch:[1.7,2,.062],hold:[.5,1,.020],down:[.55,2,.034]},ROUND={hum:1,air:1};
  // (Dice of its own: recordings replay the game's.)
  let seed=20261228;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=s=>new Float32Array(round(s*RATE));
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; added into o.
  function rush(o,f,q,v){
    const n=o.length,k=1/q;let a=0,b=0,c1=0,c2=0,c3=0,g1=0,g0=v(0);
    for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=Math.tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;g1=(v(t+16/RATE)-g0)/16;}g0+=g1;const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[i]+=y*k*g0;}
  }
  const bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2,up=(t,a)=>min(1,max(0,t/a));
  // Its last second runs over into its first: no seam. make(x, w): into x; w(k): whole waves in the loop.
  function round_(o,make){const L=o.length/RATE,x=buf(L+1),n=o.length,m=x.length-n;make(x,k=>2*PI*k/L);for(let i=0;i<n;i++)o[i]=x[i];for(let i=0;i<m;i++){const k=i/m*PI/2;o[i]=x[i]*sin(k)+x[n+i]*cos(k);}}
  // Three notes of the hum, a fifth and an octave over the first, each blown rather than sung.
  const NOTE=[165,247,330];
  const MAKE={
    // Two breaths in it.
    hum(o){round_(o,(x,w)=>{const breath=t=>.62+.38*sin(w(2)*t-1.2);
      NOTE.forEach((f,i)=>rush(x,t=>f*(1+.006*sin(w(3+i)*t+i)),[20,24,28][i],t=>[.40,.27,.18][i]*(.55+.45*sin(w(2)*t-1.2+i*.5))));
      rush(x,t=>520+140*sin(w(2)*t-1),.8,t=>.42*breath(t));rush(x,t=>2100+500*sin(w(3)*t),.9,t=>.10*breath(t)*(.7+.3*sin(w(23)*t)));});},
    take(o){const p=R(.96,1.05);rush(o,t=>(330+760*up(t,.6)**2)*p,1,t=>bell(t,.5,.8));rush(o,()=>2700,.9,t=>.22*bell(t,.45,.75)*(.7+.3*sin(t*70)));},
    // It climbs an octave and a half; it turns faster and faster: that is heard too.
    wind(o){const T=1.72,k=t=>up(t,T),f=t=>pow(2,1.5*k(t)**1.6),turns=t=>.72+.28*sin(2*PI*(2.2*t+3.4*t*t));
      NOTE.forEach((n,i)=>rush(o,t=>n*f(t),[17,20,22][i],t=>[.42,.34,.26][i]*(.25+.75*k(t))*turns(t)));
      rush(o,t=>380*f(t),.8,t=>.95*(.12+.88*k(t)**1.7)*turns(t));rush(o,t=>1500*pow(2,.8*k(t)),1,t=>.42*k(t)**2.4);rush(o,()=>3600,.9,t=>.16*k(t)**2);
      const n=o.length;for(let i=0;i<n;i++)o[i]*=min(1,(n-i)/(RATE*.05));},
    // At once, high and wide, then long and away; a note in it goes up: that is the joy of it.
    throw(o){const p=R(.96,1.05);rush(o,t=>(360+2300*exp(-t*2.6))*p,.75,t=>1.35*up(t,.018)*exp(-t*2.3));rush(o,t=>(240+420*exp(-t*3.5))*p,.9,t=>.95*up(t,.03)*exp(-t*2.6));
      rush(o,t=>NOTE[2]*1.42*p*pow(2,.95*(1-exp(-t*5))),15,t=>.34*up(t,.03)*exp(-t*2.1));rush(o,t=>NOTE[1]*2.84*p*pow(2,.95*(1-exp(-t*5))),16,t=>.16*up(t,.05)*exp(-t*2.6));rush(o,()=>3900,.8,t=>.30*up(t,.02)*exp(-t*4));},
    air(o){round_(o,(x,w)=>{const gust=t=>.86+.12*sin(w(2)*t+1)+.08*sin(w(5)*t+2)+.05*sin(w(9)*t);
      rush(x,t=>360+90*sin(w(3)*t)+50*sin(w(7)*t+1),.7,t=>1.0*gust(t));rush(x,t=>1250+260*sin(w(2)*t+.5),.9,t=>.42*gust(t)*(1+.25*sin(w(7)*t+1)));rush(x,t=>3300+500*sin(w(4)*t),.9,t=>.13*gust(t));rush(x,t=>690*pow(2,.2*sin(w(2)*t+2)),12,t=>.05*(.5+.5*sin(w(3)*t))**2);});},
    catch(o){const p=R(.96,1.05),T=1.7,ph=t=>2*PI*(8*t-1.7*t*t),turns=t=>.70+.30*sin(ph(t));
      rush(o,t=>(300+1150*bell(t,.35,1.5))*p,.8,t=>1.05*bell(t,.42,T)*turns(t));rush(o,t=>(1500+1200*bell(t,.3,1.2))*p,1.1,t=>.34*bell(t,.36,1.35)*turns(t));
      NOTE.forEach((n,i)=>rush(o,t=>n*pow(2,1.1*exp(-t*1.9)),18+3*i,t=>[.36,.26,.18][i]*bell(t,.75,T)*turns(t)));},
    hold(o){NOTE.forEach((n,i)=>rush(o,()=>n,18,t=>[.4,.3,.2][i]*bell(t,.16,.5)));rush(o,()=>620,.8,t=>.4*bell(t,.12,.45));},
    down(o){const p=R(.9,1.1);let a=0;for(let i=0;i<o.length;i++){const t=i/RATE;a+=2*PI*(105+60*exp(-t/.02))*p/RATE;o[i]+=.55*sin(a)*exp(-t/.04)*min(1,t/.004);}
      rush(o,t=>(420+500*exp(-t/.06))*p,.8,t=>.8*up(t,.01)*exp(-t/.09));rush(o,()=>2500*p,.9,t=>.26*bell(t,.06,.5)*(.7+.3*sin(t*80)));}};
  // The loudest `win` s of x (rms).
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=buf(s),on=ROUND[what];MAKE[what](o);
    // Little under 80 Hz (small speakers cannot play it); its level; the last 15 ms fade out.
    const c=exp(-2*PI*80/RATE);{let p=on?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}}
    const k=level/loud(o,on?s:.05),n=o.length;for(let i=0;i<n;i++)o[i]*=k*(on?1:min(1,(n-1-i)/(RATE*.015)));
    return o;
  }
  const made={},last={};
  // One of them, never the same twice in a row; its samples stay the same array.
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,ROUND,next,ready,loud};
})();
