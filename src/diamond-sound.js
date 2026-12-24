'use strict';
// THE BIG DIAMOND'S SOUNDS, plain arithmetic on samples, no files (Node-tested); audio.js plays them (audio.diamond). All low: stone on stone, a heave, the
// pop as it comes out, small stones that fall, a quiet growl out of the open hole, a short rise as a wave begins. ready(): all are worked out.
// SOUNDS, what: [s, how many different ones, how loud (the rms of its loudest 50 ms), how it is made (o, look)]. OWN: those that differ from look to look.
const diamondSound=(()=>{
  const RATE=24000,{sin,cos,exp,tan,PI,pow,min,max,round,sqrt}=Math,LOOKS=['ice','raw','heart','seal','eye'],OWN=['pop','lift','set','hum'],EVERY=1.2;
  // (Dice of its own: recordings replay the game's.)
  let seed=41;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Each adds itself into o at t s. rub: noise round f Hz gliding to `to`, a s up, d s down, q: how narrow; rough: how much it stutters, so often a second.
  function rub(o,t,f,to,v,a,d,q=.8,rough=0,often=30){
    const at=round(t*RATE),n=min(o.length-at,round((a+d)*RATE)),up=a*RATE,all=(a+d)*RATE,k=1/q;let s1=0,s2=0,c1=0,c2=0,c3=0,g=1,to_=1;
    for(let i=0;i<n;i++){
      if(i%16===0){const w=tan(PI*f*pow(to/f,i/all)/RATE);c1=1/(1+w*(w+k));c2=w*c1;c3=w*c2;}
      if(rough&&rnd()<often/RATE)to_=1-rough*rnd();g+=(to_-g)*.012;
      const x=rnd()*2-1-s2,b=c1*s1+c2*x,l=s2+c2*s1+c3*x,e=i<up?i/up:1-(i-up)/(all-up);s1=2*b-s1;s2=2*l-s2;o[at+i]+=b*k*v*e*e*(3-2*e)*(rough?g:1);
    }
  }
  // ring: a struck thing, its tones over f Hz: [times f, level, times d], each gone after d s; tone: a soft one gliding from f to `to`.
  function ring(o,t,f,v,d,tones){const at=round(t*RATE);for(const [m,l,s] of tones){const w=2*PI*f*m/RATE,n=min(o.length-at,round(d*s*RATE)),r=exp(-6/d/s/RATE);let k=l*v;for(let i=0;i<n;i++){o[at+i]+=k*sin(w*i)*min(1,i/12);k*=r;}}}
  function tone(o,t,f,to,v,a,d,over=.25){const at=round(t*RATE),n=min(o.length-at,round((a+d)*RATE));let w=0;for(let i=0;i<n;i++){const s=i/RATE;w+=2*PI*f*pow(to/f,i/n)/RATE;o[at+i]+=v*(sin(w)+over*sin(2*w))*min(1,s/a)*min(1,(a+d-s)/d)**2;}}
  const ROCK=[[1,1,1],[1.47,.6,.7],[2.09,.4,.5],[2.9,.22,.3]],GLASS=[[1,1,1],[2.76,.5,.6],[5.4,.22,.3]],tap=(o,t,f,v,d,q)=>rub(o,t,f,.85*f,v,.0008,d,q);
  const knock=(o,t,f,v,d=.05)=>{ring(o,t,f,v,d,ROCK);tap(o,t,f*2.4,v*.6,.014,.8);};
  // Stone that grates on stone: it slips a little, again and again.
  const grate=(o,a,b,f,v)=>{rub(o,a,f,f*.86,v,.1,b-a-.1,1.1,.85,42);for(let t=a+.03;t<b-.05;t+=R(.035,.09))knock(o,t,f*R(.5,.8),v*R(.12,.34)*sin(PI*(t-a)/(b-a)),.03);};
  // Pebbles: from a to b s, fewer and lower toward the end, as if they fell.
  const pebbles=(o,a,b,n,v)=>{for(let i=0;i<n;i++){const u=rnd()**1.7;knock(o,a+(b-a)*u,R(420,980)*(1-.5*u),v*R(.25,1)*(1-.65*u),R(.018,.04));}};
  // What each stone sings: its tone (Hz), the other over it.
  const SONG={ice:[330,1.5],raw:[165,1.5],heart:[147,1.5],seal:[220,1.26],eye:[156,1.414]};
  const SOUNDS={
    grip:[.3,2,.035,o=>{rub(o,0,700,520,.8,.03,.12,1);knock(o,.02,300,.6,.03);knock(o,.12,340,.5,.03);}],
    grind:[.5,4,.04,o=>grate(o,0,.49,R(250,310),1)],
    // A pull: it gives a little, and falls back into its bed.
    heave:[.55,3,.08,o=>{grate(o,0,.34,R(300,360),.9);rub(o,.02,260,520,.7,.18,.1,1.2);knock(o,.33,R(150,175),1.5,.09);pebbles(o,.3,.54,4,.3);}],
    sink:[.55,2,.055,o=>{grate(o,0,.42,280,.8);knock(o,.4,175,1.4,.1);}],
    pop:[.7,2,.15,(o,l)=>{const [f]=SONG[l];tone(o,.004,210,100,1.6,.006,.2,.4);rub(o,0,1300,320,1.1,.003,.16,.7);knock(o,.02,170,.8,.08);ring(o,.03,f*4,.09,.55,GLASS);}],
    stones:[1.2,3,.05,o=>{pebbles(o,0,1.15,20,1);rub(o,0,900,350,.35,.06,.8,.7,.5,20);}],
    growl:[2.3,3,.034,o=>{const f=R(112,126),n=o.length;let w=0;for(let i=0;i<n;i++){const s=i/RATE,u=i/n;w+=2*PI*f*(1+.05*sin(2*PI*.9*s)-.12*u)/RATE;const flutter=.62+.38*sin(2*PI*(19+3*sin(s*2))*s),e=sin(PI*u)**1.3;o[i]+=(sin(w)+.7*sin(2*w)+.5*sin(3*w)+.3*sin(5*w))*flutter*e*.5;}rub(o,0,330,260,.5,1,1.25,2,.6,24);}],
    // A wave begins: a breath that rises out of the deep.
    rise:[1.3,2,.07,o=>{tone(o,0,118,262,.8,.85,.4,.5);tone(o,.02,119.5,267,.6,.85,.38,.3);rub(o,0,260,1150,.8,.9,.35,1.3,.3,14);}],
    lift:[.35,2,.035,(o,l)=>{const [f]=SONG[l];rub(o,0,420,620,.8,.08,.14,1);knock(o,.02,240,.5,.04);ring(o,.05,f*4,.05,.28,GLASS);}],
    set:[.5,2,.1,(o,l)=>{const [f]=SONG[l];tone(o,.004,180,118,1.3,.004,.13,.35);rub(o,.004,520,240,.8,.003,.1,.8);pebbles(o,.03,.3,5,.25);ring(o,.01,f*4,.1,.42,GLASS);}],
    // Locked in: a soft clack, two clear notes.
    lock:[1.2,1,.075,o=>{knock(o,.004,260,.9,.05);tap(o,.05,1500,.35,.02,1);ring(o,.07,523,.55,.9,[[1,1,1],[2,.3,.6],[3,.1,.4]]);ring(o,.24,784,.5,.9,[[1,1,1],[2,.25,.6],[3,.08,.4]]);}],
    // (Played anew every EVERY s, half over the last: that makes one even hum; so its tones fit into EVERY.)
    hum:[2*EVERY,1,.0075,(o,l)=>{const [f,k]=SONG[l],n=o.length,fit=f=>round(f*EVERY)/EVERY;for(const [a,v] of [[f,1],[f*k,.55],[f*2,.25],[f+1/EVERY,.5]]){const w=2*PI*fit(a)/RATE;for(let i=0;i<n;i++)o[i]+=v*sin(w*i)*sin(PI*i/n)**2;}}],
    // The red one, with its light: twice, then a rest (diamondArt's beat).
    beat:[.5,1,.028,o=>{tone(o,.045,150,112,1,.02,.13,.5);tone(o,.225,134,106,.75,.02,.13,.5);}]
  };
  // One of them, ready: nothing under 90 Hz, its level, the last 8 ms fade out.
  function make(what,look){
    const [s,,v,fn]=SOUNDS[what],o=new Float32Array(round(s*RATE)),n=o.length,m=RATE*.05,w=2*PI*90/RATE,al=sin(w)/1.414,c=cos(w),a0=1+al,b0=(1+c)/2/a0,a1=-2*c/a0,a2=(1-al)/a0;
    fn(o,look);let x1=0,x2=0,y1=0,y2=0,p=0,top=0;
    for(let i=0;i<n;i++){const x=o[i],y=b0*(x-2*x1+x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;o[i]=y*min(1,(n-1-i)/(RATE*.008));}
    for(let i=0;i<n;i++){p+=o[i]*o[i];if(i>=m)p-=o[i-m]*o[i-m];top=max(top,p);}
    const g=v/sqrt(top/m);for(let i=0;i<n;i++)o[i]*=g;return o;
  }
  // Kept: which one is next (never the same twice in a row): {key, which, long, samples}; null: it knows no such sound.
  const made={},last={};
  function next(what,look){
    if(!Object.keys(SOUNDS).includes(what))return null;
    if(!LOOKS.includes(look))look='ice';const k=what+(OWN.includes(what)?' '+look:''),n=SOUNDS[what][1],i=last[k]=((last[k]??-1)+1+(rnd()*(n-1)|0))%n;
    return {key:k,which:k+i,long:SOUNDS[what][0],samples:()=>(made[k]??=[])[i]??=make(what,look)};
  }
  // All of them, at load, so that none is worked out in the middle of a fight.
  function ready(){for(const what in SOUNDS)for(const l of OWN.includes(what)?LOOKS:['']){const k=what+(l?' '+l:'');for(let i=0;i<SOUNDS[what][1];i++)(made[k]??=[])[i]??=make(what,l||'ice');}}
  return {RATE,LOOKS,OWN,EVERY,SOUNDS,make,next,ready};
})();
