'use strict';
// A CREATURE POPS: five sounds to choose from on index.html. Nothing of it is in the game yet. Plain arithmetic on samples, no files; in the page
// it is popSound, in Node require('./pops.js').
//   popSound.make('A',{size:1,seed:7,rate:48000})   a Float32Array, one channel; as loud as the game's bus wants it (like turretSound's)
// It starts as the body begins to swell; the burst comes SWELL s later. size: 1 a small one, about 2.5 the big one. The same seed, the same pop.
const popSound=(()=>{
  const {sin,exp,tan,tanh,sqrt,pow,PI,min,max,round}=Math,SWELL=.2,LEVEL=.045;
  const NAMES={A:'Dry balloon',B:'Ripe fruit',C:'Hollow cork',D:'Soft puff',E:'Dry shell'};
  const buf=(s,rate)=>new Float32Array(round(s*rate));
  // One pole up at f Hz; how loud a pop is to an ear: without the lowest, the first quarter second from `from` s on (as for the guns).
  function high(x,f,rate){const k=exp(-2*PI*f/rate),o=new Float32Array(x.length);let p=0,y=0;for(let i=0;i<x.length;i++){y=k*(y+x[i]-p);p=x[i];o[i]=y;}return o;}
  function loud(x,rate=48000,from=0){const h=high(high(x,140,rate),140,rate),a=round(from*rate),n=round(.25*rate);let s=0;for(let i=a;i<min(h.length,a+n);i++)s+=h[i]*h[i];return sqrt(s/n);}

  // ---------- what a pop is made of ----------
  // Each adds itself into o at t s. p: pitch, l: length, for this size; both a little different each time.
  function kit(size,seed,rate){
    let s=seed|0;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
    const R=(a,b)=>a+(b-a)*rnd(),p=pow(size,-.62)*R(.93,1.07),l=pow(size,.55)*R(.92,1.08);
    // The air let go: up at once, down through nothing into a pull, over after a few times T s.
    function blast(o,t,T,v){T/=p;const j=round(t*rate),n=round(T*9*rate);for(let i=0;i<n&&i+j<o.length;i++){const u=i/rate/T;o[i+j]+=v*(1-u)*exp(-u)*min(1,i/(.00012*rate));}}
    // Air or skin: noise round f Hz gliding to `to`, dull above, up in a s, gone after about d s. rough 0..1: how unevenly, grab times a second.
    function hush(o,t,{f,to=f,q=.8,v,a=.0006,d,rough=0,grab=300}){
      a*=l;d*=l;const j=round(t*rate),n=round((a+d*5)*rate);let s1=0,s2=0,y=0,want=1,now=1;
      for(let i=0;i<n&&i+j<o.length;i++){
        const u=i/rate,h=min(rate*.45,p*(to+(f-to)*exp(-2.5*u/d))),g=tan(PI*h/rate),k=1/q,c=1/(1+g*(g+k)),cut=1-exp(-2*PI*min(2.2*h,rate*.45)/rate);
        if(rough&&rnd()<grab/rate)want=1-rough+rough*2.4*rnd()*rnd();now+=(want-now)*min(1,600/rate);
        const x=rnd()*2-1-s2,b=c*s1+g*c*x,w=s2+g*c*s1+g*g*c*x;s1=2*b-s1;s2=2*w-s2;y+=(b*k-y)*cut;
        o[i+j]+=y*v*now*(u<a?sin(PI/2*u/a)**2:exp(-(u-a)/d))*min(1,(n-i)/(.004*rate));}}
    // Something hollow or hard that rings: f Hz falling to `to`, gone after about d s.
    function ring(o,t,{f,to=f,v,a=.0004,d}){
      d*=l;const j=round(t*rate),n=round(d*7*rate);let w=0;
      for(let i=0;i<n&&i+j<o.length;i++){const u=i/rate;w+=2*PI*p*(to+(f-to)*exp(-3*u/d))/rate;o[i+j]+=v*sin(w)*min(1,u/a)*(exp(-u/d)-exp(-7));}}
    // The swelling: hit(t,k) again and again, from `slow` to `quick` times a second, up to the burst; k: 0..1 how far it is.
    function creak(slow,quick,loose,hit){for(let t=.004;t<SWELL-.004;){const k=t/SWELL;hit(t,k);t+=R(1-loose,1+loose)/(slow*pow(quick/slow,k));}}
    const press=(o,k)=>{for(let i=0;i<o.length;i++)o[i]=tanh(k*o[i])/tanh(k);};
    return {R,p,l,blast,hush,ring,creak,press};
  }

  // ---------- the five ----------
  // LONG: s after the burst; gain: the dull ones a hair up, the bright ones down, so all five are as loud to an ear; pull: how loud the swelling is against the burst; swell(o,k), pop(o,k,t): what goes in, t: the burst.
  const LOOKS={
    // Thin dry skin: rubber that creaks, then one tight snap, and the skin tears.
    A:{LONG:.26,gain:.97,pull:.17,
      swell(o,{R,creak,ring}){const f=R(.94,1.06);creak(95,210,.16,(t,k)=>{const v=.25+.75*k,h=f*(1+.32*k);ring(o,t,{f:520*h*R(.97,1.03),v,d:.0042,a:.0007});ring(o,t,{f:990*h*R(.97,1.03),v:.5*v,d:.0026,a:.0005});});},
      pop(o,{R,blast,hush,ring,press},t){blast(o,t,.00017*R(.92,1.08),.9);blast(o,t+.0002,.00055*R(.92,1.08),.8);hush(o,t,{f:1650,to:800,q:.6,v:2.1,d:.0125});ring(o,t,{f:430,to:290,v:.32,a:.0008,d:.014});press(o,2.6);
        hush(o,t+.012,{f:1500,to:900,q:.7,v:.34,a:.004,d:.02,rough:.8,grab:420});}},
    // Heavy and wet: it stretches, bursts dull, and pieces of it slap down.
    B:{LONG:.42,gain:1.01,pull:.2,
      swell(o,{R,creak,hush}){creak(38,85,.3,(t,k)=>hush(o,t,{f:360*(1+.7*k)*R(.9,1.1),to:560*(1+.7*k),q:2.2,v:.3+.7*k,a:.004,d:.006}));},
      pop(o,{R,blast,hush,ring,press},t){blast(o,t,.0011*R(.92,1.08),.7);hush(o,t,{f:1150,to:330,q:.55,v:2.6,a:.0012,d:.02});ring(o,t,{f:235,to:150,v:.5,a:.0015,d:.026});press(o,3);
        for(const [u,v] of [[.04,1.7],[.074,1.25],[.112,.8],[.152,.45]])hush(o,t+u*R(.86,1.14),{f:R(820,1080),to:R(380,480),q:1.5,v:v*R(.8,1.15),a:.0022,d:R(.009,.014),rough:.5});}},
    // Wood and air: a cork turned in its neck, then out, with a hollow knock.
    C:{LONG:.26,gain:1.06,pull:.2,
      swell(o,{R,creak,ring,hush}){const f=R(.95,1.05);creak(52,150,.22,(t,k)=>{const v=.3+.7*k,h=f*(1+.22*k);ring(o,t,{f:840*h*R(.96,1.04),v:.8*v,d:.0055,a:.0006});ring(o,t,{f:1390*h*R(.96,1.04),v:.35*v,d:.003,a:.0005});hush(o,t,{f:1100*h,q:1.2,v:.35*v,d:.002});});},
      pop(o,{R,blast,hush,ring,press},t){const f=R(.93,1.07);blast(o,t,.00062*R(.94,1.06),.7);ring(o,t,{f:480*f,to:425*f,v:.95,a:.0007,d:.0155});ring(o,t,{f:1040*f*R(.95,1.05),to:940*f,v:.5,d:.0085});ring(o,t,{f:178,to:128,v:.35,a:.001,d:.024});hush(o,t,{f:1400,to:600,q:.6,v:1.5,d:.0085});press(o,2.1);}},
    // Hardly more than a breath: air goes in, a small tick, and it is let out.
    D:{LONG:.4,gain:1,pull:.24,
      swell(o,{hush,l}){const a=(SWELL-.012)/l;hush(o,.002,{f:330,to:760,q:.9,v:1,a,d:.0022,rough:.35,grab:120});},
      pop(o,{R,blast,hush,ring,press},t){ring(o,t,{f:1500*R(.94,1.06),to:1300,v:.26,d:.0036});blast(o,t,.0016*R(.92,1.08),.14);
        hush(o,t+.0006,{f:620,to:270,q:.55,v:2.2,a:.009,d:.036});hush(o,t+.002,{f:1400,to:620,q:.6,v:.5,a:.011,d:.03,rough:.3});press(o,1.8);}},
    // Thin and brittle: it ticks as it gives, cracks open in a few places, and one soft wet bit falls out.
    E:{LONG:.34,gain:.93,pull:.19,
      swell(o,{R,creak,ring}){creak(26,120,.55,(t,k)=>{const v=(.25+.75*k)*R(.35,1);ring(o,t,{f:R(1250,2100)*(1+.15*k),v,d:.0019,a:.0004});ring(o,t,{f:R(640,860),v:.6*v,d:.0032,a:.0006});});},
      pop(o,{R,blast,hush,ring,press},t){let u=0;for(const v of [1,.45,.72,.3]){blast(o,t+u,.00014*R(.85,1.2),.7*v);ring(o,t+u,{f:R(1700,2400),v:.55*v,d:.0024});ring(o,t+u,{f:R(880,1180),v:.5*v,d:.0034});hush(o,t+u,{f:2500,to:1700,q:.7,v:1.2*v,d:.002});u+=R(.006,.019);}
        ring(o,t,{f:260,to:170,v:.3,a:.0008,d:.018});press(o,2.4);
        hush(o,t+R(.07,.086),{f:760,to:380,q:1.3,v:1.15,a:.003,d:.013,rough:.4});hush(o,t+R(.118,.138),{f:620,to:360,q:1.4,v:.55,a:.003,d:.011});}}
  };

  function make(id,{size=1,seed=1,rate=48000}={}){
    const {LONG,gain,pull,swell,pop}=LOOKS[id],k=kit(size,seed,rate),long=SWELL+LONG*k.l;
    let a=buf(long,rate),b=buf(long,rate);swell(a,k);pop(b,k,SWELL);
    // Nothing under 90 Hz: small speakers cannot play it, and the sum stays level round nothing.
    a=high(high(a,90,rate),90,rate);b=high(high(b,90,rate),90,rate);
    // A big one is louder, but far less than it is bigger; each differs by a hair.
    const level=LEVEL*gain*pow(size,.5)*k.R(.92,1.08),u=level*pull/(loud(a,rate)||1),w=level/(loud(b,rate,SWELL)||1),n=a.length,cut=round(SWELL*rate),end=round(.05*rate),soft=round(.004*rate);
    // The swelling is over with the burst; the first .004 s come in, the last .05 s go out. Above .55 a peak is rounded off, never over .85.
    const o=new Float32Array(n);for(let i=0;i<n;i++){const y=(a[i]*u*(i<cut?1:exp((cut-i)/(.002*rate)))+b[i]*w)*min(1,i/soft)*min(1,(n-1-i)/end),q=Math.abs(y);o[i]=q<.55?y:Math.sign(y)*(.55+.3*tanh((q-.55)/.3));}
    return o;
  }
  return {make,loud,NAMES,SWELL,LEVEL};
})();
if(typeof module!=='undefined')module.exports=popSound;
