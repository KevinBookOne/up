'use strict';
// THE WIND WALL'S SOUNDS (wind-wall.js): gale: the wind itself, a loop, deep and soft with a hollow whistle and grit in it; shove: a gust that takes you; back: something
// thrown into it turns round; dies: the machine runs down, wakes: it starts again. Plain arithmetic on samples, no files (Node-tested); audio.js plays them.
// ready(): works them all out (about .15 s), as a room with the wall is made.
const windSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms (gale: of all of it).
  const KINDS={gale:[8,1,.085],shove:[1.25,2,.12],back:[.6,3,.06],dies:[4,1,.09],wakes:[2.5,1,.09]};
  // (Dice of its own: recordings replay the game's.)
  let seed=20261226;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=s=>new Float32Array(round(s*RATE));
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; added into o.
  function rush(o,f,q,v){
    const n=o.length,k=1/q;let a=0,b=0,c1=0,c2=0,c3=0,g1=0,g0=v(0);
    for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=Math.tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;g1=(v(t+16/RATE)-g0)/16;}g0+=g1;const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[i]+=y*k*g0;}
  }
  // A deep turning tone, f(t) Hz, with the even and odd ones over it, rough as an old wheel.
  function drone(o,f,v){let a=0;for(let i=0;i<o.length;i++){const t=i/RATE;a+=2*PI*f(t)/RATE;o[i]+=v(t)*(.55*sin(a)+.34*sin(2*a+.4)+.22*sin(3*a+1)+.12*sin(5*a))*(.8+.2*sin(a/4));}}
  const bell=(t,a,b)=>t<a?sin(PI/2*t/a)**2:max(0,cos(PI/2*(t-a)/(b-a)))**1.6;
  const MAKE={
    // (Its last second runs over into its first: no seam.)
    gale(o){
      const L=KINDS.gale[0],x=buf(L+1),w=k=>2*PI*k/L,swell=t=>.78+.22*sin(w(1)*t+.6)+.12*sin(w(3)*t+2)+.08*sin(w(7)*t);
      rush(x,t=>210+45*sin(w(2)*t),.7,t=>1.05*swell(t));rush(x,t=>470+120*sin(w(1)*t+1)+70*sin(w(4)*t),.9,t=>.85*swell(t));
      // The whistle: narrow, it slides.
      rush(x,t=>690*pow(2,.28*sin(w(1)*t+2.4)+.12*sin(w(3)*t)),11,t=>.085*(.5+.5*sin(w(2)*t+1))**2);rush(x,t=>1010*pow(2,.2*sin(w(2)*t)),14,t=>.045*(.5+.5*sin(w(3)*t+3))**2);
      // Sand and torn grass in it.
      rush(x,t=>2900+600*sin(w(3)*t+1),.8,t=>.20*swell(t)*(.75+.25*sin(w(13)*t)));
      const n=o.length,m=x.length-n;for(let i=0;i<n;i++)o[i]=x[i];for(let i=0;i<m;i++){const k=i/m*PI/2;o[i]=x[i]*sin(k)+x[n+i]*cos(k);}
    },
    shove(o){const p=R(.9,1.1),T=1.25;rush(o,t=>(230+620*bell(t,.42,T))*p,.8,t=>1.3*bell(t,.4,T));rush(o,t=>(700+1500*bell(t,.36,T))*p,1.1,t=>.5*bell(t,.36,1.1));rush(o,()=>3400,.8,t=>.2*bell(t,.3,.9)*(.7+.3*sin(t*47)));},
    back(o){const p=R(.85,1.2);rush(o,t=>(420+1500*exp(-(((t-.16)/.12)**2)))*p,1.2,t=>bell(t,.16,.6));rush(o,()=>260*p,.9,t=>.7*bell(t,.22,.58));},
    dies(o){drone(o,t=>26+44*exp(-t*.75),t=>.5*min(1,t/.08)*max(0,1-t/3.9)**1.3);rush(o,t=>160+500*exp(-t*1.1),.8,t=>.9*max(0,1-t/3.7)**1.7);
      // Its wheel, slower and slower.
      for(let t=.05,g=.11;t<3.6;t+=g,g*=1.17){const j=round(t*RATE);for(let i=0;i<.06*RATE&&j+i<o.length;i++)o[j+i]+=.55*(1-t/4)*sin(2*PI*(92-9*t)*i/RATE)*exp(-i/RATE/.018);}},
    wakes(o){drone(o,t=>28+42*(1-exp(-t*1.3)),t=>.5*min(1,t/.5)*max(0,1-max(0,t-1.5)));rush(o,t=>180+520*(1-exp(-t*1.2)),.8,t=>.9*min(1,t/1.4)**1.5*max(0,1-max(0,t-1.7)/.8));
      for(let t=.05,g=.34;t<1.9;t+=g,g=max(.09,g*.8)){const j=round(t*RATE);for(let i=0;i<.06*RATE&&j+i<o.length;i++)o[j+i]+=.5*sin(2*PI*(66+14*t)*i/RATE)*exp(-i/RATE/.018);}}};
  // The loudest `win` s of x (rms).
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=buf(s),gale=what==='gale';MAKE[what](o);
    // Little under 80 Hz (small speakers cannot play it); its level; the last 20 ms fade out.
    const c=exp(-2*PI*80/RATE);for(let r=0;r<2;r++){let p=gale?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}}
    const k=level/loud(o,gale?s:.05),n=o.length;for(let i=0;i<n;i++)o[i]*=k*(gale?1:min(1,(n-1-i)/(RATE*.02)));
    return o;
  }
  const made={},last={};
  // One of them, never the same twice in a row; its samples stay the same array.
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  // How it is heard: near: 0..1 (windRules.loud), side: -1 left .. 1 right, front: 1 before you .. -1 behind: {gain, pan, tone: nothing much over so many Hz}.
  const heard=(near,side,front)=>({gain:near,pan:.8*max(-1,min(1,side)),tone:(700+6000*near)*(front<0?1+.5*front:1)});
  return {RATE,KINDS,next,ready,loud,heard};
})();
