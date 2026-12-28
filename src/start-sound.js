'use strict';
// WHAT ONE HEARS AT THE BEGINNING OF THE JOURNEY besides the night (night-sound.js): in the film HIM: his foot as it lands, the great wheel in his hip, thin wind up there, his roar as one looks him in the face; then the drill in the mountain that runs down and ticks as it cools.
// Nothing here is new: his voice and his step (giant-sound.js), his machines (wheel-sound.js), the drill and the wind (audio.js). heardRules: when, how loud, how dull (pure, Node-tested: start-tests.js); startHeard(): plays it by the film's own time, so it stops where the film stops.
const heardRules=(()=>{
  const {min,max,floor}=Math,cl=x=>max(0,min(1,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  // His step (his seconds, walk.u): a heel every OWN, its whole foot FLAT later. blows(from, to): which came down: {step, v}.
  const OWN=3,FLAT=.69,blows=(from,to)=>{const l=[];for(let j=floor((from-FLAT)/OWN);j<=to/OWN;j++)for(const [u,v] of [[j*OWN,.8],[j*OWN+FLAT,1]])if(u>from&&u<=to)l.push({step:j,v});return l;};
  // From d m away: how loud; what is left of its high tones (Hz); how much later (s: far less than sound needs, or it would come when he has long gone on).
  const loud=d=>1/(1+(d/7000)**1.5),tone=d=>max(420,9000/(1+(d/2500)**2)),late=d=>d/12000;
  // The roar: LONG s of it, then the plain gives it back: [s later, how much, Hz].
  const LONG=2.95,BACK=[[.9,.42,1500],[1.9,.26,900],[3.2,.15,600],[4.8,.08,450]];
  // How far wind, wheel and steps step back while it sounds (s since it began).
  const under=s=>1-.7*ease(-.25,.2,s)*(1-ease(2.3,4.2,s));
  // y m over the land: how much of the night in the grass is left there; how much wind there is.
  const grass=y=>1/(1+(max(0,y)/45)**1.4),wind=y=>.02+.2*ease(60,3000,y);
  // The wheel: [s, what, how loud].
  const WHEEL=[[4.1,'groan',.34],[4.9,'turn',.5],[6.9,'clack',.42]];
  // The drill, by the clock of the scene at the hole (before 0: the film flies up to it): how fast its motor still runs; it dies at DIES; TICKS: slower and slower.
  const motor=s=>.9*(1-ease(-.6,.5,s)),DIES=-.05,TICKS=[1.9,2.35,2.95,3.8,4.9,6.4,8.4];
  return {OWN,FLAT,blows,loud,tone,late,LONG,BACK,under,grass,wind,WHEEL,motor,DIES,TICKS,ease};
})();

function startHeard(){
  const H=heardRules,{max,min,abs,hypot,sin,cos}=Math,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},kept=new Map();
  // (Until the page has had a key or a click the browser holds all sound back, and would then play it at once: so nothing is begun. A recording's clock always says it is held.)
  const tap=()=>{const q=typeof audio!=='undefined'&&audio.tap?audio.tap():null;return q&&(q.ctx.state!=='suspended'||q.ctx.startRendering)?q:null;};
  // (Worked out now, while the page loads.)
  const wheel=H.WHEEL.map(([,what])=>wheelSound.dull(wheelSound.next(what),1900)),ticks=H.TICKS.map(()=>wheelSound.next('tick'));say('drillReady');giantSound.ready();
  // night: the crickets' own way out: softer the higher one is (low).
  let link=null,low=1,roar=null,told=0,u=NaN,ended=false;const later=[];
  function open(){const q=tap();if(!q)return null;if(!link||link.ctx!==q.ctx){const out=q.ctx.createGain(),night=q.ctx.createGain();out.connect(q.bus);night.gain.value=low;night.connect(q.bus);link={...q,out,night};roar=null;kept.clear();}return link;}
  const buffer=(x,rate)=>{let b=kept.get(x);if(!b){b=link.ctx.createBuffer(1,x.length,rate);b.getChannelData(0).set(x);kept.set(x,b);}return b;};
  function play(x,rate,{v=1,pan=0,hz=0,at=0,from=0,pace=1,to=link.out}={}){
    const c=link.ctx,s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner(),t=c.currentTime+at;let end=g;s.buffer=buffer(x,rate);s.playbackRate.value=pace;g.gain.value=3*v;p.pan.value=max(-1,min(1,pan));
    if(from>0){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(3*v,t+.03);}if(hz){end=c.createBiquadFilter();end.type='lowpass';end.Q.value=.3;end.frequency.value=hz;g.connect(end);}s.connect(g);end.connect(p).connect(to);s.start(t,from);
  }
  function quiet(node){const t=link.ctx.currentTime;node.gain.cancelScheduledValues(t);node.gain.setTargetAtTime(0,t,.03);setTimeout(()=>node.disconnect(),1e3);}
  function level(k){low=k;if(link)link.night.gain.setTargetAtTime(k,link.ctx.currentTime,.25);}
  // The roar goes with the film: after a pause, or if the pictures were slower than the sound, it goes on where the film is.
  function voice(s,pan){
    if(!(s>=0&&s<H.LONG+H.BACK[H.BACK.length-1][0])||roar&&abs(link.ctx.currentTime-roar.t0-s)<.15)return;
    const x=roar?roar.x:giantSound.next('creak'),to=link.ctx.createGain();if(roar)quiet(roar.to);to.connect(link.out);roar={x,to,t0:link.ctx.currentTime-s};
    for(const [i,[at,v,hz]] of [[0,1,0],...H.BACK].entries())if(s<at+H.LONG)play(x,giantSound.RATE,{v,hz,pan:i?i%2?-.5:.5:pan,at:max(0,at-s),from:max(0,s-at),to});
  }
  // s: by the clock of the scene at the hole; far: m from the camera to it.
  function drill(s,was,far){
    const d=far*.05;/* (as near as one looks at it, not as far as it is) */say('drillEngine',H.motor(s),d,0,0);if(was<H.DIES&&s>=H.DIES)say('drillStop',d);
    for(const [i,t] of H.TICKS.entries())if(was<t&&s>=t)play(ticks[i],wheelSound.RATE,{v:1.3/(1+(far/20)**1.5),hz:far>12?3500:0});
  }
  return {
    // For night-sound.js.
    tap(){const q=open();return q&&{ctx:q.ctx,bus:q.night,cavern:q.cavern};},
    // One picture of the film: t: its time, w: his (walk.u), eye, yaw: where the camera is beside him and looks (filmRules.him), far: m to the drill.
    film(dt,t,w,{eye,yaw},far){
      const R=filmRules,was=told,from=u===u?u:R.BEGIN-1e-3;if(!dt)return;told=t;u=w;if(!open())return;
      const s=t-R.ROAR,k=H.under(s),side=(x,z)=>(-x*cos(yaw)+z*sin(yaw))/(hypot(x,z)||1)*.8;
      if(t<R.SEAM){
        level(H.grass(eye[1])*k);say('giantAir',H.wind(eye[1])*k,.25+.55*H.ease(500,8000,eye[1]));
        for(const b of H.blows(from,w)){const f=fullRules.footfall(w,b.step-1-Math.floor(w/H.OWN)),x=f.x-eye[0],z=f.z-eye[2],d=hypot(x,eye[1],z);later.push({s:H.late(d),v:b.v*H.loud(d),hz:H.tone(d),pan:side(x,z)});}
        for(const [i,[at,,v]] of H.WHEEL.entries())if(was<at&&t>=at)play(wheel[i],wheelSound.RATE,{v:v*k,pan:side(700-eye[0],-eye[2]),pace:.7});
      }else{level(1);say('giantAir',0);drill(t-R.LENGTH,was-R.LENGTH,far);}
      for(let i=later.length;i--;){const b=later[i];if((b.s-=dt)<=0){later.splice(i,1);play(giantSound.next('land'),giantSound.RATE,{v:b.v*(.4+.6*k),hz:b.hz,pan:b.pan,pace:.9});}}
      voice(s,side(-eye[0],-eye[2])*.3);
    },
    // One picture of the scene at the hole. s: its time, grips: its picks (out: when each comes out; two at once are one sound).
    hole(dt,s,far,grips){if(!dt||!open())return;level(1);drill(s,s-dt,far);if(grips.some(g=>s-dt<g.out&&s>=g.out))say('climbOut');},
    // The film, the scene are over, or thrown off: all of it is silent at once.
    end(){if(ended)return;ended=true;later.length=0;level(1);say('giantAir',0);say('drillEngine',0);if(link)quiet(link.out);},
    get roars(){return !!roar;}
  };
}
if(typeof module!=='undefined')module.exports={heardRules,startHeard};
