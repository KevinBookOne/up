'use strict';
// THE FALSE STONE'S SOUNDS (false-stone.js): stone on stone, short and dry; claws that find the rock; under it a low old voice. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part).
// WHEN: what is heard as something happens: [which, how loud]; FAR: that much of it is heard however far it is. next(what): one of them, never the same twice in a row.
const falseStoneSound=(()=>{
  const {sin,exp,sqrt,PI,max,min,round,pow,tanh,tan}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={stirs:[.70,2,.17],rises:[.75,2,.21],step:[.26,5,.12],rips:[.24,2,.20],shakes:[1.0,2,.19],throws:[.34,2,.16],taut:[.62,2,.13],tears:[.46,3,.24],snaps:[.24,3,.20],caught:[.20,2,.20],lies:[.55,2,.24],digs:[1.1,2,.11],ducks:[.34,3,.10],shot:[.32,3,.26],blow:[.20,3,.19],bends:[.45,2,.17],claws:[.17,3,.05],trickles:[.50,3,.032],looks:[.46,2,.10]};
  const WHEN={stirs:['stirs',1],rises:['rises',1],step:['step',1],rips:['rips',1],shakes:['shakes',1],throws:['throws',1],taut:['taut',1],tears:['tears',1],snaps:['snaps',1],caught:['caught',1],lies:['lies',1],digs:['digs',1],ducks:['ducks',1],shot:['shot',1],blow:['blow',1],bends:['bends',1],claws:['claws',1],trickles:['trickles',1],looks:['looks',1]},FAR={stirs:.3,rises:.25,shakes:.25,shot:.3,rips:.5,taut:.8,tears:.7,snaps:.9,throws:.5};
  let seed=20261230;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2,down=.03){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/down))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0015);}}
  // Two heavy stones that meet: dense, no ring.
  const clack=(o,t0,v,k=1)=>{boom(o,t0,R(380,460)*k,R(150,180)*k,v,.026,2.8,.006);boom(o,t0,R(860,1040)*k,R(560,640)*k,v*.45,.010,2,.004);rush(o,t0,.05,t=>2100*k*exp(-t/.016)+500,.8,t=>1.4*v*exp(-t/.008));};
  // Stone that rubs on stone: many small grains.
  const grind=(o,t0,s,v,f=620)=>{for(let t=0;t<s;t+=R(.006,.016)){const g=f*R(.7,1.5),d=R(.003,.007),e=sin(PI*min(1,t/s))*v*R(.4,1);rush(o,t0+t,d*6,()=>g,1.6,u=>e*exp(-u/d));}rush(o,t0,s,t=>f*.45*(1+.3*sin(t*31)),1.1,t=>v*.5*sin(PI*min(1,t/s)));};
  const crumbs=(o,t0,n,s,v)=>{for(let i=0;i<n;i++){const f=R(900,2600),d=R(.003,.008);rush(o,t0+s*pow(rnd(),1.5),d*6,()=>f,2.2,t=>v*R(.6,1)*min(1,t/.001)*exp(-t/d));}};
  // A thick cord that is plucked: it jumps to its note, and is soon still.
  const pluck=(o,t0,f,v,d)=>{boom(o,t0,f*1.7,f,v,d,2.4,.010);boom(o,t0,f*3.1,f*2.02,v*.38,d*.5,1.8,.008);boom(o,t0+.002,f*5,f*3.03,v*.18,d*.3,1.6,.006);};
  // Its voice: a low grumble out of a wide throat: knocks, f(t) of them a second, through a chest of two hollows.
  function voice(o,t0,s,f,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),x=new Float32Array(n);let a=0;for(let i=0;i<n;i++){const t=i/RATE,h=f(t)*(1+.05*sin(t*43)+.03*(rnd()-.5));a+=h/RATE;if(a>=1){a-=1;const k=R(.75,1.1);for(let j=0;j<240&&i+j<n;j++)x[i+j]+=k*exp(-j/34)*(1-j/240);}x[i]+=(rnd()*2-1)*.05;}
    for(const [w,q,g] of [[190,3,1],[430,4,.75],[980,5,.25]]){const c=2*sin(PI*w/RATE);let l=0,b=0;for(let i=0;i<n;i++){l+=c*b;const h=x[i]-l-b/q;b+=c*h;o[at+i]+=b*g*v*sin(PI*min(1,i/n))**.6;}}}
  const MAKE={
    // It wakes: the stone gives a crack, and in it something draws breath.
    stirs(o){clack(o,.0,.8,.8);grind(o,.03,.20,.8,520);voice(o,.12,.50,t=>58+46*t,1.5);rush(o,.14,.5,t=>260+420*t,1.3,t=>.45*sin(PI*min(1,t/.5)));crumbs(o,.05,10,.35,.4);},
    // It gets up: a long rub, its joints, earth that runs out from under it.
    rises(o){grind(o,0,.46,1,430);boom(o,.02,96,62,1.1,.12,2.2,.05);clack(o,.22,.7,.72);clack(o,.42,.9,.66);voice(o,.10,.45,t=>74-30*t,.9);crumbs(o,.12,34,.55,.55);},
    // A foot: the claws first, then the weight.
    step(o){const n=3+rnd()*2|0;for(let i=0;i<n;i++){const t=i*R(.006,.014);boom(o,t,R(1500,2300),R(900,1200),.35,.005,1.6,.003);rush(o,t,.03,()=>R(2400,3600),1.4,u=>.55*exp(-u/.004));}boom(o,.030,150,74,1.2,.050,2.2,.018);rush(o,.028,.09,t=>420*exp(-t/.04)+160,.8,t=>.9*exp(-t/.022));crumbs(o,.05,5,.14,.32);},
    rips(o){rush(o,0,.17,t=>340+1500*pow(t/.17,1.4),1.5,t=>.8*pow(t/.17,.7)*(t>.15?exp(-(t-.15)/.01):1));for(let i=0;i<7;i++)boom(o,i*.018+R(0,.006),R(300,520),R(210,280),.5,.010,2.4,.004);clack(o,.150,.8,1.1);},
    shakes(o){for(let i=0;i<12;i++){const t=.10+i*.073+R(-.008,.008),v=sin(PI*min(1,(i+1)/13));clack(o,t,.95*v,R(.75,1.15));grind(o,t,.05,.5*v,700);}voice(o,.05,.8,t=>66+14*sin(t*39),1);crumbs(o,.2,40,.75,.5);},
    throws(o){clack(o,0,.8,1.1);rush(o,.01,.30,t=>520+900*sin(PI*min(1,t/.3)),1.2,t=>.8*sin(PI*min(1,t/.3))*(.6+.4*sin(t*70)));},
    // THE CORD. It comes out at its end: fibres that take the weight, one after the other, higher and higher.
    taut(o){for(let t=0,n=0;t<.52;t+=R(.018,.040),n++){const f=210+330*t+R(-25,25);boom(o,t,f*1.5,f,.35+.75*t,.011,2.6,.004);rush(o,t,.03,()=>1500+1500*t,1.8,u=>(.3+.7*t)*exp(-u/.005));}rush(o,0,.58,t=>420+900*t*t,2.4,t=>.5*t*sin(PI*min(1,t/.58)));},
    // The pick is torn out of the stone; the cord is plucked, and runs in.
    tears(o){clack(o,0,1.25,1.15);rush(o,0,.03,()=>3800,1,t=>1.3*exp(-t/.005));pluck(o,.012,168,1.15,.085);crumbs(o,.02,8,.16,.4);rush(o,.05,.36,t=>500+2100*pow(t/.36,1.6),1.5,t=>.62*sin(PI*min(1,t/.36))*(.65+.35*sin(t*190)));},
    // At once: a pluck, and it is there.
    snaps(o){clack(o,0,.8,1.25);pluck(o,.004,214,1.1,.055);rush(o,.0,.15,t=>900+2600*pow(t/.15,1.3),1.5,t=>.8*sin(PI*min(1,t/.15)));},
    // The shaft in the glove.
    caught(o){boom(o,0,230,112,1.1,.038,2,.010);rush(o,0,.07,t=>900*exp(-t/.02)+300,.8,t=>1.4*exp(-t/.013));boom(o,.012,R(900,1100),620,.3,.010,1.8,.004);},
    // It lies down again: all of its weight, and the stones close.
    lies(o){boom(o,0,130,56,1.8,.12,2.6,.030);clack(o,0,1.1,.62);rush(o,0,.24,t=>520*exp(-t/.06)+170,.7,t=>1.2*exp(-t/.05));clack(o,.11,.45,.9);clack(o,.19,.30,1.05);crumbs(o,.04,24,.4,.4);},
    digs(o){for(const t of [.02,.27,.52,.77])grind(o,t,.22,.9,R(330,460));rush(o,0,1.05,t=>300+90*sin(t*25),1,t=>.35*sin(PI*min(1,t/1.05)));crumbs(o,.05,30,.95,.4);},
    ducks(o){grind(o,0,.12,.7,560);clack(o,.07,.55,.85);clack(o,.13,.4,1);boom(o,.08,120,70,.6,.05,1.8,.02);},
    // A bullet: it breaks a splinter off, and nothing more.
    shot(o){clack(o,0,1.5,1.2);boom(o,.002,210,110,1,.060,2.4,.016);rush(o,0,.03,()=>4300,.9,t=>1.7*exp(-t/.004));crumbs(o,.015,14,.24,.55);},
    blow(o){clack(o,0,1.1,1);crumbs(o,.01,6,.12,.4);},
    bends(o){clack(o,0,.7,.7);voice(o,.02,.38,t=>86-70*t,1.5);grind(o,.02,.14,.5,480);},
    // What gives it away, for whoever is close and still: claws drawn in under stone; grains that run out of a seam.
    claws(o){for(let i=0;i<4;i++){const t=i*R(.014,.024);rush(o,t,.05,()=>R(900,1500),1.6,u=>.8*exp(-u/.007));boom(o,t,R(520,760),R(330,420),.35,.008,1.8,.004);}grind(o,.03,.08,.5,540);},
    trickles(o){crumbs(o,.0,16,.42,.6);rush(o,0,.45,()=>1250,.8,t=>.12*sin(PI*min(1,t/.45)));},
    // It looks back: a short breath out of a wide nose, and a grumble under it.
    looks(o){rush(o,.0,.30,t=>520-300*t,.9,t=>.7*sin(PI*min(1,t/.30))**1.5);voice(o,.06,.36,t=>64+26*sin(PI*t/.36),1.1);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 70 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*70/RATE);{let q=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}}
    const k=level/loud(o),n=o.length,top=level*3.2;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*min(1,(n-1-i)/(RATE*.01));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  // warm: one of those still to be made (true), so that none has to be made in the picture in which it is heard.
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,WHEN,FAR,next,warm,loud,make};
})();
if(typeof module!=='undefined')module.exports={falseStoneSound};
