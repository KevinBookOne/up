'use strict';
// THE REVOLVER'S SOUNDS: the shot the owner has chosen, "crack and body, a cannon" (docs/concepts/revolver-sounds-3, 4c), and round it all that the hands do with a big, tight, modern
// gun whose drum swings out to the left. In the manner of the old guns' (gun-sound.js): blast, gas, thump, snap, short iron, everything of one blow driven together through one squeeze:
// dense, dry, no tone that sings, nothing that rattles. Built from the turret's parts (shotParts, turret-sound.js), plain arithmetic on samples, no files (Node-tested; a worker makes it: revolver.js).
// revolverSound.make() -> {shot(place, i), hand(what, place, n)}, each [left, right] at RATE (one and the same: they are not wide). place: 'open' (outside, on him) | 'cave'. i: which take, 0..KINDS-1.
// what, and when it is heard after its beginning (s):
//   cock n 0..2   F is held: the hammer goes back, two steps, the last at .150; let go: it is broken off, and:  down: it goes down again, softly
//   dry           it falls on an empty chamber: at once
//   Loading, each step by itself:
//   latch         at .004        out     the drum swings out and stands: at .060        gate    both in one firm move: the latch at .004, it stands at .038
//   rod           the flat hand on the rod: at .012; it springs back at .100            brass n 1..5   so many empty ones fall: from .010 on, over in .16
//   shells n 1..5 rod and brass in one: the blow at .012
//   bullet n 0..4 goes in; n: how many are in already: at SEAT; each a little higher, the fifth the hardest
//   shut          the drum is thrown shut: at .035     spin    it turns on into its catch: ticks from 0 on, the catch at .165
//   iron n 0..2   a bullet on iron: no hole, no harm: at once (let it come as late as the way is long)
//   draw          it swings up round the finger and is caught, at .160; away: it swings down and is gone. Both very soft.
const revolverSound=(make=>Object.assign(make(),{source:''+make}))(()=>{
  const {tanh,exp,sin,pow,sqrt,PI,min,max,round}=Math,RATE=48000,SEAT=.012;
  // The shot, number for number as he has heard it (but for LETGO). SEEDS: the dice of each take (the first four: the very same four). SLAP: his wall and the land answer: [after s, how much, its corner in Hz].
  const SHOT={bang:[.0014,.005,1],gas:[8200,320,.03,.07,2.8],air:[.034,1.5],deep:[150,40,.13,1.45],snap:1.5,press:3.2,wet:.3,long:.7,s:1.8},SLAP=[[.2,.22,1500],[.42,.12,800]],CAVE={wet:.42,long:.95,s:1.9};
  const SEEDS=[20261228,584553947,554193278,685624005,3201056096,2459095359],KINDS=SEEDS.length;
  // LETGO: over the last so many s of its .3 s the shot's body is let go softly. (On the page it was cut off there, a step of a quarter of the peak: a small tick after every shot, a mistake.
  // Until .24 s it is sample for sample what he has heard; make(0,{letgo:0}): with the tick, to compare.)
  const LETGO=.06;
  // How loud to an ear: the shot as the handgun's before it; the hands: the loudest 40 ms.
  const LEVEL=.135,HAND={cock:.062,down:.024,dry:.076,latch:.046,out:.056,gate:.058,rod:.044,brass:.028,shells:.044,bullet:.086,shut:.098,spin:.036,iron:.165,draw:.016,away:.013};
  function make(_,{letgo=LETGO}={}){
    const mix=seed=>shotParts(seed>>>0),{buf,add,high,loud}=mix(1);
    function low(x,f){const o=new Float32Array(x.length),w=1-exp(-2*PI*f/RATE);let a=0,b=0;for(let i=0;i<x.length;i++){a+=w*(x[i]-a);b+=w*(a-b);o[i]=b;}return o;}
    // ---------- the shot ----------
    function dry(P,letgo){
      const q=SHOT,x=buf(.3),j=()=>P.R(.93,1.07);
      add(x,P.blast(q.bang[0]*j()));add(x,P.blast(q.bang[1]*j()),.0003,q.bang[2]);add(x,P.roar(.3,...q.gas.slice(0,4)),0,q.gas[4]);add(x,high(P.roar(.3,9500,2800,.05,q.air[0]),900),0,q.air[1]);
      add(x,P.thump(.3,q.deep[0]*P.R(.96,1.04),q.deep[1],.024,q.deep[2]),0,q.deep[3]);add(x,P.snap(q.snap));for(let i=0;i<x.length;i++)x[i]=tanh(q.press*x[i])/tanh(q.press);const n=round(letgo*RATE);for(let i=0;i<n;i++)x[x.length-1-i]*=sin(PI/2*i/n)**2;return x;}
    const out=(o,s)=>{const n=round(s*RATE);for(let i=0;i<n;i++)o[o.length-1-i]*=i/n;return o;},as=(x,k)=>x.map(v=>v*k);
    function shot(place,i){
      const P=mix(SEEDS[i]),x=dry(P,letgo);if(place==='cave'){const o=out(P.cave(add(buf(CAVE.s),x),CAVE.s,CAVE.wet,CAVE.long),.3);return as(o,LEVEL/loud(o));}
      const y=out(P.cave(add(buf(SHOT.s),x),SHOT.s,SHOT.wet,SHOT.long),.05),o=add(buf(SHOT.s+.5),y);for(const [t,v,f] of SLAP){const w=high(low(y,f),90);add(o,w,t*P.R(.97,1.03),v);add(o,w,t*1.09,v*.6);}
      return as(out(o,.08),LEVEL/loud(o));}
    // ---------- the hands ----------
    // Everything of one blow goes through the squeeze together. l: [what, .., when, how much] ..: iron: its height, how long it rings; thump: from, to (Hz), how long; snap, blast: how long; skin: a dull rush, its corner (Hz), how long.
    function blow(P,s,press,l){
      const x=buf(s);for(const [w,...q] of l){const v=q.pop(),t=q.pop();
        add(x,w==='iron'?P.iron(q[0],q[1],max(.03,q[1]*7)):w==='thump'?P.thump(q[2]*6,q[0],q[1],.012,q[2]):w==='snap'?P.snap(1,q[0]):w==='blast'?P.blast(q[0]):low(P.roar(q[1]*7,q[0]*2,q[0],.02,q[1]),q[0]),t,v);}
      for(let i=0;i<x.length;i++)x[i]=tanh(press*x[i])/tanh(press);return x;}
    // How loud the loudest 40 ms are, without the lowest.
    function top(x){const h=high(high(x,140),140),n=round(.04*RATE);let s=0,m=0;for(let i=0;i<h.length+n;i++){if(i<h.length)s+=h[i]*h[i];if(i>=n)s-=h[i-n]*h[i-n];if(s>m)m=s;}return sqrt(m/n);}
    // The blow of the hand on the rod, and the rod that springs back.
    const ROD=[['skin',1000,.008,.004,.8],['thump',185,85,.014,.009,.65],['iron',1.05,.009,.012,1.1],['iron',1.7,.006,.012,.7],['snap',.0016,.012,.5],['iron',2.2,.004,.100,.14]];
    const falls=(P,x,n,from)=>{for(let i=0;i<n;i++){const t=from+.15*(i+P.R(.1,.8))/n;add(x,blow(P,.12,1.5,[['iron',P.R(2,2.8),P.R(.008,.013),0,.7],['iron',P.R(1.3,1.7),.007,0,.4]]),t,P.R(.7,1)*(1-.5*(t-from)/.16));}return x;},some=n=>max(1,min(5,n));
    const DO={
      // (Two steps, as he has heard them before the shot, but of big steel: the second is the one that holds.)
      cock(P){const j=()=>P.R(.98,1.02);return blow(P,.24,2.8,[['iron',1.55*j(),.007,.014,.6],['thump',205,130,.008,.014,.32],['snap',.0009,.014,.16],['iron',1.28*j(),.011,.150,1.2],['iron',.82*j(),.010,.150,.85],['iron',2.05*j(),.006,.150,.55],['thump',175,82,.014,.150,.70],['snap',.0016,.150,.5]]);},
      down(P){return low(blow(P,.2,2,[['iron',1.2,.006,.022,.5],['iron',.95,.009,.085,1.1],['iron',.62,.008,.085,.6],['thump',165,90,.012,.085,.5]]),2600);},
      dry(P){return blow(P,.2,2.8,[['iron',1.12,.012,0,1.3],['iron',1.8,.007,0,.9],['iron',.68,.010,0,.9],['thump',200,85,.015,0,.6],['snap',.0020,0,.9]]);},
      latch(P){return blow(P,.12,2.4,[['iron',1.9,.006,.004,1],['iron',1.15,.006,.004,.5],['thump',220,140,.007,.004,.3],['snap',.0010,.004,.35]]);},
      out(P){return hush(P,.2,.052,1300,[['iron',.95,.009,.060,.95],['iron',1.5,.007,.060,.6],['thump',170,85,.013,.058,.65],['snap',.0012,.060,.35]],.5);},
      gate(P){return blow(P,.2,2.6,[['iron',1.9,.006,.004,.75],['snap',.0010,.004,.25],['iron',.95,.009,.038,1.05],['iron',1.5,.007,.038,.65],['thump',170,85,.014,.036,.75],['snap',.0013,.038,.4]]);},
      rod(P){return blow(P,.2,2.4,ROD);},
      brass(P,n){return falls(P,buf(.4),some(n),.010);},
      shells(P,n){return falls(P,add(buf(.42),blow(P,.2,2.4,ROD)),some(n),.030);},
      // One clear blow for each: it is counted by ear.
      bullet(P,n){const k=pow(1.06,n),last=n===4;return blow(P,.24,2.6,[['iron',1.02*k,.012,SEAT,1.35],['iron',1.6*k,.009,SEAT,1],['iron',.64*k,.011,SEAT,.8],['thump',last?180:195,last?72:92,last?.020:.014,SEAT-.001,last?.85:.5],['snap',.0022,SEAT,last?1.1:.8]]);},
      // Thrown home: the drum in the frame, and the latch that falls behind it.
      shut(P){return blow(P,.26,2.8,[['skin',800,.010,.022,.4],['thump',165,62,.022,.033,1],['iron',.74,.013,.035,1.2],['iron',1.18,.012,.035,1.2],['iron',1.85,.008,.035,.8],['snap',.0026,.035,1.1],['iron',2,.004,.054,.35]]);},
      spin(P){return blow(P,.28,2.4,[...[0,.021,.046,.077,.116].flatMap((t,i)=>[['iron',2.35-.05*i,.0035,t+.002,.26+.05*i],['thump',240,170,.005,t+.002,.08]]),['iron',1.38,.010,.165,1.1],['iron',.9,.009,.165,.7],['thump',190,100,.011,.165,.5],['snap',.0012,.165,.4]]);},
      iron(P){const k=P.R(.95,1.05);return blow(P,.5,2.8,[['iron',.36*k,.026,0,1.6],['iron',.56*k,.021,0,1.4],['iron',.9*k,.015,0,1.3],['iron',1.45*k,.011,0,1.1],['thump',185,62,.030,0,.8],['snap',.0040,0,1.6],['blast',.0012,0,.8]]);},
      // Cloth and leather, no more; the weight of the steel as it lies in the hand.
      draw(P){return hush(P,.26,.120,1300,[['skin',800,.008,.158,.55],['thump',150,80,.015,.158,.6],['iron',1.2,.005,.160,.10]]);},
      away(P){return hush(P,.26,.080,1000,[['skin',550,.011,.168,.40],['thump',125,65,.017,.168,.5]]);}
    };
    // A rush of cloth that swells until `at` and dies.
    function hush(P,s,at,f,l,v=1){const x=buf(s),y=high(low(P.roar(s,f*2,f*2,1,9),f),220);let g=1,n=0;for(let i=0;i<x.length;i++){if(n--<=0){n=P.R(200,900)|0;g=P.R(.5,1);}const t=i/RATE,e=t<at?sin(PI/2*t/at)**2:exp(-(t-at)/.028);x[i]=.5*v*y[i]*e*g;}return add(low(x,f*2.5),blow(P,s,v<1?2.4:1.3,l));}
    const NAMES=Object.keys(DO);
    // (The hand is near the ear: the place answers it only a little; iron is as far away as what one shoots at.)
    function hand(what,place,n){
      const P=mix(20261228+977*NAMES.indexOf(what)+31*n),x=high(DO[what](P,n),30),far=what==='iron',cave=place==='cave';
      const y=out(cave?P.cave(x,far?1.5:.7,far?.34:.12,far?.8:.35):far?P.cave(x,.8,.16,.4):x,.02),k=HAND[what]*(what==='bullet'&&n===4?1.12:1)/top(x);return as(y,k);}
    const both=x=>[x,x];
    return {RATE,shot:(place='open',i=0)=>both(shot(place,i%KINDS)),hand:(what,place='open',n=0)=>DO[what]?both(hand(what,place,n)):null};
  }
  return {KINDS,RATE,SEAT,LEVEL,HAND,make};
});
if(typeof module!=='undefined')module.exports={revolverSound};
