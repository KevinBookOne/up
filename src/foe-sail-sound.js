'use strict';
// THE SAIL, HEARD: skin and air. Everything is made of noise and blows, as the guns are (gun-sound.js): dense, dry, short; no tone, no echo. Computed (runs in Node, too); nobody has listened to it yet.
// Of the game (foe-sail.js; audio.js: part, partLoop): RATE; heard(e, r): what is heard of an event r metres off: {x: samples, v, wait} or null, never the same twice in a row; flaps(speed, r): the skin in the wind: {x, v, pitch}; warm(): true while something is still to be made (one piece a call); ready(): all of it now.
const sailSound=(()=>{
  const {tanh,exp,sin,cos,sqrt,PI,min,max,abs,floor,pow}=Math,RATE=32000;let seed=20261229;const R=(a=-1,b=1)=>{seed=Math.imul(48271,seed)>>>0&0x7fffffff;return a+(b-a)*seed/0x7fffffff;};
  const buf=s=>new Float32Array(floor(s*RATE));
  // Noise through a door that opens and shuts: lo, hi (Hz, may be functions of t), env(t).
  function air(o,at,s,lo,hi,env,v=1){const n=min(o.length-floor(at*RATE),floor(s*RATE)),j=floor(at*RATE);let a=0,b=0,c=0;for(let i=0;i<n;i++){const t=i/RATE,h=typeof hi==='function'?hi(t):hi,l=typeof lo==='function'?lo(t):lo,x=R();a+=(1-exp(-2*PI*h/RATE))*(x-a);b+=(1-exp(-2*PI*h/RATE))*(a-b);c+=(1-exp(-2*PI*l/RATE))*(b-c);o[j+i]+=v*env(t)*(b-c)*(1+900/h);}return o;}
  // A blow: a push of air that sinks from f0 to f1 (Hz) in d s: felt more than heard.
  function push(o,at,f0,f1,d,v){const j=floor(at*RATE),n=min(o.length-j,floor(d*5*RATE));let p=0;for(let i=0;i<n;i++){const t=i/RATE,f=f1+(f0-f1)*exp(-t/d*2.2);p+=2*PI*f/RATE;o[j+i]+=v*sin(p)*exp(-t/d)*min(1,t/.0015);}return o;}
  // A small dry crack.
  function tick(o,at,f,d,v){const j=floor(at*RATE),n=min(o.length-j,floor(d*7*RATE));let a=0,b=0;const w=1-exp(-2*PI*f/RATE);for(let i=0;i<n;i++){a+=w*(R()-a);const y=a-b;b+=.35*(a-b);o[j+i]+=v*y*exp(-i/RATE/d)*2;}return o;}
  const E=(a,d)=>t=>min(1,t/a)*exp(-max(0,t-a)/d),done=(x,g=1.6,peak=.9)=>{let m=0;for(const v of x)m=max(m,abs(v));m=m||1;for(let i=0;i<x.length;i++)x[i]=tanh(x[i]/m*g);m=0;for(const v of x)m=max(m,abs(v));const n=x.length,f=min(400,n);for(let i=0;i<n;i++)x[i]*=peak/m*min(1,(n-i)/f);return x;};
  // Skin that beats in the wind: uneven, some 17 times a second.
  const flutter=(o,at,s,v,f=17,hi=1500)=>{let t=at;while(t<at+s){const k=1-(t-at)/s,h=.5+.7*R(0,1);air(o,t,.05,150,hi*(.6+.6*R(0,1)),E(.004,.013),v*k*h);push(o,t,120*R(.8,1.2),70,.012,v*k*h*.5);t+=1/f*R(.65,1.45);}return o;};
  const MAKE={
    // It stirs: old dry skin that creaks as it parts.
    stirs(){const o=buf(.85);for(let i=0;i<46;i++){const t=.02+.78*R(0,1);tick(o,t,R(900,2600),R(.0012,.004),R(.25,.9)*(.35+.65*t));}air(o,.1,.7,120,700,t=>t/.7*.5*(1-t/.7)*2,.5);flutter(o,.35,.45,.35,24,900);return done(o,1.5,.6);},
    // Its claws let go.
    drops(){const o=buf(.5);for(const t of [0,.05,.085])tick(o,t,R(1500,3000),.006,1);air(o,.05,.42,140,t=>500+1500*t,t=>min(1,t/.2)*.5*(1-t/.45),.8);return done(o,1.8,.7);},
    // The air takes the skin: it fills at a blow.
    fills(){const o=buf(.62);push(o,.008,120,52,.075,1);air(o,0,.34,70,t=>1700*exp(-t*9)+240,E(.006,.055),1.5);tick(o,.010,1500,.010,.7);flutter(o,.12,.42,.30,19,1200);return done(o,2.3,.95);},
    // One stroke of the whole skin.
    rows(){const o=buf(.62);air(o,0,.26,70,t=>300+900*sin(min(1,t/.2)*PI),t=>sin(min(1,t/.24)*PI)**2,.8);push(o,.21,95,48,.055,.8);air(o,.20,.3,70,t=>1100*exp(-t*10)+200,E(.008,.05),1);flutter(o,.30,.28,.22,18,1000);return done(o,1.8,.75);},
    // Its heart, before it leaps: two thick blows, wet.
    beat(){const o=buf(.40);for(const [t,v] of [[0,1],[.135,.68]]){push(o,t,150,58,.045,v);push(o,t,300,120,.018,v*.55);air(o,t,.10,130,650,E(.003,.020),v*1.1);tick(o,t+.006,900,.006,v*.35);}return done(o,2.6,.95);},
    // It draws itself together: the skin creaks tight.
    gathers(){const o=buf(1.25);air(o,0,1.22,160,t=>350+950*t,t=>.5*pow(t/1.22,1.6)*(1+.25*sin(t*70+3*sin(t*9))),1);for(let i=0;i<30;i++){const t=.15+1.05*sqrt(R(0,1));tick(o,t,R(700,1900),.004,.12+.35*t);}return done(o,1.6,.6);},
    // It comes.
    leaps(){const o=buf(.46);push(o,0,130,60,.04,.7);air(o,0,.44,130,t=>500+5200*pow(t/.42,2),t=>.12+pow(min(1,t/.40),2.2),1.3);flutter(o,.05,.36,.55,38,2200);return done(o,2.2,.95);},
    // Closed round you: a wet slap, then skin on skin, close to your ears.
    wraps(){const o=buf(.80);tick(o,0,1700,.012,1.1);push(o,.002,130,50,.07,1.2);air(o,0,.2,90,t=>1500*exp(-t*18)+260,E(.002,.035),1.7);air(o,.10,.66,90,420,t=>.42*sin(PI*min(1,t/.66))*(1+.5*sin(t*43+4*sin(t*7))),1);for(let i=0;i<16;i++)tick(o,.14+.55*R(0,1),R(500,1100),.005,.22);return done(o,2.2,.95);},
    // It tears you off.
    tears(){const o=buf(.55);for(let i=0;i<20;i++)tick(o,.10*pow(i/20,.8)+.004*R(0,1),R(900,2400),.005,.5+.5*i/20);push(o,.10,120,55,.06,.9);air(o,.08,.44,120,t=>2600*exp(-t*5)+300,E(.02,.13),1.3);flutter(o,.15,.36,.5,22,1800);return done(o,2.2,.95);},
    // Flat on the rock.
    claps(){const o=buf(.42);for(const [t,v] of [[0,1],[.013,.7],[.024,.5]]){tick(o,t,3200,.008,v*1.2);air(o,t,.16,110,t=>3800*exp(-t*30)+300,E(.0015,.024),v*1.7);}push(o,.002,150,56,.045,1.1);return done(o,2.8,.98);},
    // It peels off: thread by thread.
    peels(){const o=buf(.62);let t=0,d=.040;while(t<.52){tick(o,t,R(700,2000),R(.002,.005),.4+.6*R(0,1));t+=d*R(.6,1.4);d=max(.007,d*.93);}air(o,.30,.3,100,900,t=>.6*sin(PI*min(1,t/.3)),1);return done(o,1.7,.7);},
    // A ball into hide: dull and short.
    thud(){const o=buf(.20);push(o,0,210*R(.9,1.1),90,.022,1);air(o,0,.12,120,t=>1500*exp(-t*50)+350,E(.001,.014),1.4);tick(o,.001,1300,.004,.5);return done(o,2.4,.9);},
    // Its heart is hit: it bursts, wet; then all the air goes out of it.
    dies(){const o=buf(1.15);push(o,0,190,50,.06,1.2);air(o,0,.2,100,t=>2600*exp(-t*22)+300,E(.001,.03),1.8);for(let i=0;i<12;i++)tick(o,.01+.12*R(0,1),R(500,1300),.007,.6*R(.3,1));air(o,.09,1.0,120,t=>1500*exp(-t*2.1)+240,t=>min(1,t/.05)*.50*exp(-t*2.6)*(1+.35*sin(t*88+6*sin(t*5))),1);flutter(o,.32,.75,.40,15,1300);return done(o,2.3,.98);},
    // Its claws in their holes again; it folds up.
    shut(){const o=buf(.5);for(const [t,v] of [[0,1],[.07,.8],[.16,.6]]){tick(o,t,2400,.005,v);push(o,t,170,90,.012,v*.6);}for(let i=0;i<18;i++)tick(o,.2+.28*R(0,1),R(700,1500),.003,.25);return done(o,1.7,.55);}};
  // How loud from 1 m; FAR: that much of it is heard however far it is: the warnings. HOW MANY of each.
  const LOUD={stirs:.5,drops:.6,fills:.8,rows:.42,beat:.95,gathers:.5,leaps:.9,wraps:.85,tears:.8,claps:.95,peels:.45,thud:.6,dies:.95,shut:.35},FAR={stirs:.18,drops:.2,fills:.3,rows:.08,beat:.55,gathers:.2,leaps:.45,claps:.25,thud:.25,dies:.4},MANY={rows:3,beat:1,thud:3,claps:2,fills:2};
  const kept={},last={},ORDER=['stirs','drops','fills','rows','gathers','beat','leaps','wraps','tears','claps','peels','thud','dies','shut'],plan=ORDER.flatMap(k=>Array.from({length:MANY[k]||1},()=>k));let i=0,loop=null;
  const one=k=>{(kept[k]=kept[k]||[]).push(MAKE[k]());};
  function round(){// (the skin in the wind, 2.4 s, round and round)
    const s=2.4,o=buf(s+.3);flutter(o,0,s,.0,1);let t=0;while(t<s){const h=.35+.65*R(0,1);air(o,t,.07,140,1300*(.6+.7*R(0,1)),E(.005,.018),h);push(o,t,115*R(.8,1.2),65,.014,h*.45);t+=1/16*R(.6,1.5);}air(o,0,s+.3,90,420,()=>.16,1);const n=floor(s*RATE),x=new Float32Array(n);for(let j=0;j<n;j++)x[j]=o[j]+(j<o.length-n?o[n+j]:0);let m=0;for(const v of x)m=max(m,abs(v));for(let j=0;j<n;j++)x[j]=tanh(x[j]/m*1.5)*.9;return x;}
  function warm(){if(!loop){loop=round();return true;}if(i<plan.length){one(plan[i++]);return i<plan.length;}return false;}
  return {RATE,MAKE,ORDER,warm,ready(){while(warm());},
    heard(e,r){const k=e.type,l=kept[k]||(MAKE[k]?(one(k),kept[k]):null);if(!l||!LOUD[k])return null;const j=last[k]=l.length>1?((last[k]??0)+1+floor(R(0,l.length-1)))%l.length:0,near=1/(1+max(0,r-1)/4.5),v=LOUD[k]*max(near,(FAR[k]||0)*min(1,60/(r+20)))*(k==='beat'?.72+.14*(e.i||0):1)*(k==='thud'&&e.how==='pick'?.7:1);return v>.012?{x:l[j],v,wait:min(.12,r/340)}:null;},
    flaps(speed,r){return {x:loop,v:loop?min(.55,.060*max(0,speed-1))/(1+max(0,r-1)/4):0,pitch:.82+.03*min(12,speed)};}};
})();
if(typeof module!=='undefined')module.exports={sailSound};
