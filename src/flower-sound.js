'use strict';
// THE MAN-EATING FLOWER'S SOUNDS, plain arithmetic on samples, no files (Node-tested); audio.js plays them (audio.flower). All low: leaves,
// breath, a stem that bends, a mouth that shuts. Each is worked out the first time it is heard (a few ms), then played as one source.
// SOUNDS, what: [s, how many different ones, how loud (the rms of its loudest 50 ms), one for each look or the same for all].
const flowerSound=(()=>{
  const RATE=24000,{sin,cos,exp,tan,PI,pow,min,max,round,sqrt}=Math,LOOKS=['jug','lashes','bloom'];
  // (Dice of its own: recordings replay the game's.)
  let seed=77;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Each adds itself into o at t s. rub: noise round f Hz gliding to `to`, a s up, d s down, q: how narrow.
  function rub(o,t,f,to,v,a,d,q=.8){
    const at=round(t*RATE),n=min(o.length-at,round((a+d)*RATE)),up=a*RATE,all=(a+d)*RATE,k=1/q;let s1=0,s2=0,c1=0,c2=0,c3=0;
    for(let i=0;i<n;i++){
      if(i%16===0){const g=tan(PI*f*pow(to/f,i/all)/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}
      const x=rnd()*2-1-s2,b=c1*s1+c2*x,l=s2+c2*s1+c3*x,e=i<up?i/up:1-(i-up)/(all-up);s1=2*b-s1;s2=2*l-s2;o[at+i]+=b*k*v*e*e*(3-2*e);
    }
  }
  // ring: a struck thing, its tones over f Hz: [times f, level, times d], each gone after d s; tone: a soft one gliding from f to `to`.
  function ring(o,t,f,v,d,tones){const at=round(t*RATE);for(const [m,l,s] of tones){const w=2*PI*f*m/RATE,n=min(o.length-at,round(d*s*RATE)),r=exp(-6/d/s/RATE);let k=l*v;for(let i=0;i<n;i++){o[at+i]+=k*sin(w*i)*min(1,i/12);k*=r;}}}
  function tone(o,t,f,to,v,a,d){const at=round(t*RATE),n=min(o.length-at,round((a+d)*RATE));let w=0;for(let i=0;i<n;i++){const s=i/RATE;w+=2*PI*f*pow(to/f,i/n)/RATE;o[at+i]+=v*(sin(w)+.25*sin(2*w))*min(1,s/a)*min(1,(a+d-s)/d)**2;}}
  const WOOD=[[1,1,1],[1.62,.35,.6],[2.7,.25,.35]],tap=(o,t,f,v,d,q)=>rub(o,t,f,.85*f,v,.0008,d,q);
  // Leaves that stir from a to b s: many small dry strokes, most in the middle. A stem that bends: it slips a little, again and again, from f Hz on.
  const leaves=(o,a,b,n,v,f=1)=>{for(let i=0;i<n;i++){const u=(rnd()+rnd())/2;rub(o,a+(b-a)*u,R(2200,5200)*f,R(1800,4200)*f,v*R(.3,1),R(.004,.02),R(.02,.06),1.2);}};
  const creak=(o,a,b,f,to,v,gap=.017)=>{for(let t=a;t<b;){const k=(t-a)/(b-a);ring(o,t,f*pow(to/f,k)*R(.97,1.03),v*sin(PI*min(1,k*.9+.08))*R(.6,1),.022,WOOD);t+=gap*(1.25-.6*k)*R(.75,1.25);}};
  // A mouth that shuts, and what is in it: a jug's lid knocks, lashes rattle together, petals clap softly.
  const SHUT={
    jug(o,t){tap(o,t,900,1.3,.02,.7);ring(o,t,300,1.1,.09,WOOD);ring(o,t+.045,360,.35,.05,WOOD);},
    lashes(o,t){tap(o,t,1500,1.2,.016,.7);ring(o,t,410,.7,.05,WOOD);for(let i=0;i<9;i++)ring(o,t+.05*rnd(),R(1100,1900),.25,.02,WOOD);},
    bloom(o,t){rub(o,t,1100,600,1.5,.002,.07,.7);ring(o,t,250,.8,.07,WOOD);for(let i=0;i<5;i++)tap(o,t+.008*i,R(1600,2600),.35,.012,1);}
  };
  const SOUNDS={
    wake:[.8,2,.036,(o,l)=>{leaves(o,0,.7,34,.7,l==='lashes'?1.2:l==='jug'?.8:1);creak(o,.05,.55,170,300,.5);}],
    doze:[.9,1,.02,(o,l)=>{leaves(o,.05,.8,22,.6,.75);creak(o,.05,.6,280,150,.4,.026);}],
    // (Twice, as its head does it: flowerRules.)
    sniff:[.5,3,.024,(o,l)=>{const f=l==='jug'?.8:l==='lashes'?1.15:1;for(const [t,v] of [[0,.8],[.21,1]])rub(o,t,800*f*R(.95,1.05),1700*f,v,.11,.05,1.6);}],
    turn:[.4,3,.017,(o,l)=>{creak(o,0,.36,R(210,250)*(l==='jug'?.85:1),R(270,330),1,.021);}],
    // The warning: it draws its breath in, its stem bends to breaking.
    draw:[.36,2,.08,(o,l)=>{const f=l==='jug'?.8:l==='lashes'?1.2:1;rub(o,0,480*f,2300*f,1.1,.27,.07,1.3);creak(o,.01,.33,230*f,620*f,1.5,.013);leaves(o,0,.3,14,.4);}],
    leap:[.24,2,.05,o=>{rub(o,0,420,1300,1,.13,.1,.8);leaves(o,0,.2,10,.5);}],
    miss:[.3,3,.15,(o,l)=>{SHUT[l](o,.004);leaves(o,.02,.25,8,.25);}],
    eat:[.4,2,.17,(o,l)=>{SHUT[l](o,.004);rub(o,.01,700,260,1.2,.01,.2,.8);}],
    // It goes down: twice, the second one lower. (Wet enough to be heard over the cave's rumble.)
    gulp:[.62,2,.12,o=>{for(const [t,f,v] of [[0,1,1],[.3,.8,.8]]){tone(o,t,150*f,330*f,v,.03,.05);tone(o,t+.07,300*f,125*f,v,.012,.13);rub(o,t+.04,900*f,420*f,.8*v,.03,.1,2);}}],
    // What it ate: it chews, wet and a little crisp; a lump goes down its stem; at last it yawns.
    chew:[.34,4,.03,(o,l)=>{rub(o,0,620,340,1,.04,.12,1.2);for(let i=0;i<5;i++)tap(o,R(.02,.2),R(1100,2100),R(.25,.6),.012,1);rub(o,.17,420,760,.5,.05,.08,1.5);}],
    swallow:[.34,2,.045,o=>{tone(o,.01,130,290,.8,.04,.05);tone(o,.09,270,110,.8,.012,.14);rub(o,.05,800,380,.8,.03,.12,2);}],
    yawn:[.95,2,.032,(o,l)=>{const f=l==='jug'?.8:l==='lashes'?1.15:1;rub(o,0,420*f,1000*f,1,.42,.1,1.4);rub(o,.44,900*f,330*f,.8,.05,.42,1.4);creak(o,.05,.5,170,340,.4,.024);leaves(o,.1,.85,16,.3,.8);}],
    flinch:[.34,3,.055,(o,l)=>{rub(o,0,2300,900,.9,.012,.22,1.4);creak(o,.01,.2,420,240,.8,.012);leaves(o,0,.28,14,.6);}]
  };
  const SAME=['gulp','swallow'];
  // One of them, ready: nothing under 90 Hz, its level, the last 8 ms fade out.
  function make(what,look){
    const [s,,v,fn]=SOUNDS[what],o=new Float32Array(round(s*RATE)),n=o.length,m=RATE*.05,w=2*PI*90/RATE,al=sin(w)/1.414,c=cos(w),a0=1+al,b0=(1+c)/2/a0,a1=-2*c/a0,a2=(1-al)/a0;
    fn(o,look);let x1=0,x2=0,y1=0,y2=0,p=0,top=0;
    for(let i=0;i<n;i++){const x=o[i],y=b0*(x-2*x1+x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;o[i]=y*min(1,(n-1-i)/(RATE*.008));}
    for(let i=0;i<n;i++){p+=o[i]*o[i];if(i>=m)p-=o[i-m]*o[i-m];top=max(top,p);}
    const g=v/sqrt(top/m);for(let i=0;i<n;i++)o[i]*=g;return o;
  }
  // Kept: which one is next (never the same twice in a row): {key, long, samples}; null: it knows no such sound.
  const made={},last={},key=(what,look)=>what+(SAME.includes(what)?'':' '+look);
  function next(what,look){
    if(!Object.keys(SOUNDS).includes(what))return null;
    if(!LOOKS.includes(look))look='bloom';const k=key(what,look),n=SOUNDS[what][1],i=last[k]=((last[k]??-1)+1+(rnd()*(n-1)|0))%n;
    return {key:k,which:k+i,long:SOUNDS[what][0],samples:()=>(made[k]??=[])[i]??=make(what,look)};
  }
  return {RATE,LOOKS,SOUNDS,make,next};
})();
