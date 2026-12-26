'use strict';
// THE SOUNDS OF HIS PARTS (kit.js): groan, turn, clack, tick, chain, stop: those of the great wheel (wheel-sound.js); bell, rush: here, plain arithmetic on samples, no files. audio.js (part, partLoop) plays them.
// partTones: the samples (pure); partSound(p): say(name, loud, [x,y,z] or null, {pitch, wait}): farther off softer and duller, from its side; turn and rush are levels: asked for in every step, they go on; step(dt), halt().
const partTones=(()=>{
  const {sin,exp,PI,min,max,abs,round,tan,sqrt,tanh}=Math,RATE=24000;let seed=20270101;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),made={};
  function band(o,f,q,v){let a=0,b=0;const k=1/q;for(let i=0;i<o.length;i++){const t=i/RATE,g=tan(PI*min(.45*RATE,f(t))/RATE),c1=1/(1+g*(g+k)),x=rnd()*2-1-b,y=c1*(a+g*x),l=b+g*y;a=2*y-a;b=2*l-b;o[i]+=y*k*v(t);}}
  // A loop: its end runs into its beginning.
  function round_(o,s=.4){const n=round(s*RATE),m=o.length-n,q=o.slice(0,m);for(let i=0;i<n;i++){const k=i/n;q[i]=o[i]*sqrt(k)+o[m+i]*sqrt(1-k);}return q;}
  function level(o,v){let s=0,top=0;const m=round(.05*RATE);for(let i=0;i<o.length;i++){s+=o[i]*o[i];if(i>=m)s-=o[i-m]*o[i-m];top=max(top,s);}const k=v/(sqrt(top/m)||1);for(let i=0;i<o.length;i++)o[i]=v*3.6*tanh(o[i]*k/(v*3.6));return o;}
  const MAKE={
    // A great old bronze bell: the hum below, minor third, fifth; it beats a little; long.
    bell(){const o=new Float32Array(RATE*7),f=146;for(const [m,l,d] of [[.5,.55,3.4],[1,1,2.3],[1.19,.8,1.7],[1.5,.42,1.2],[2,.62,1.1],[2.51,.34,.7],[2.98,.28,.55],[4.1,.20,.32],[5.4,.13,.2]])for(const b of [0,.7]){const w=2*PI*(f*m+b*R(.5,1.3))/RATE,p=rnd()*6.28;for(let i=0;i<o.length;i++)o[i]+=l*.6*sin(w*i+p)*exp(-i/RATE/d)*min(1,i/60);}const n=new Float32Array(2400);band(n,()=>1900,.8,t=>exp(-t/.012));for(let i=0;i<n.length;i++)o[i]+=n[i]*1.2;for(let i=0;i<4800;i++)o[o.length-1-i]*=i/4800;return level(o,.10);},
    // Air that rushes by, sand in it.
    rush(){const o=new Float32Array(RATE*2.6);band(o,t=>420+130*sin(t*2.1),.7,t=>.8+.2*sin(t*5.3));band(o,()=>1500,.9,t=>.22+.08*sin(t*7.7));return level(round_(o),.07);},
    // Old iron that turns, slowly: grinding, catches.
    turn(){const o=new Float32Array(RATE*3);band(o,t=>330+60*sin(t*4),.9,t=>.6+.3*sin(t*9+sin(t*5)));for(let i=0;i<34;i++){const j=round(R(0,2.8)*RATE),f=R(180,460),d=R(.02,.05),v=R(.12,.4);for(const [m,l] of [[1,1],[1.6,.6],[2.4,.35]]){const w=2*PI*f*m/RATE;for(let k=0;k<d*5*RATE&&j+k<o.length;k++)o[j+k]+=v*l*sin(w*k)*exp(-k/RATE/d)*min(1,k/40);}}return level(round_(o),.06);},
  };
  return {RATE,MAKE,get(k){return made[k]||(made[k]=MAKE[k]());}};
})();
function partSound(p){
  const {max,min,hypot,cos,sin}=Math,LEVEL={turn:1,rush:1},want={},now={},last={};let t=0;const A=()=>typeof audio!=='undefined'?audio:{};for(const k in partTones.MAKE)partTones.get(k);
  // How loud for you, 0..1, and from which side.
  const hear=(q,far)=>{if(!q)return [1,0];const x=q[0]-p.x,y=q[1]-p.y-1.6,z=q[2]-p.z,l=hypot(x,z)||1;return [.12+.88/(1+(hypot(x,y,z)/far)**2),(x*cos(p.yaw)-z*sin(p.yaw))/l*min(1,l/2)];};
  return {
    say(name,v=1,at=null,{pitch=1,wait=0}={}){
      if(!(v>0)&&!LEVEL[name])return;v=min(1,max(0,v));const [k,pan]=hear(at,name==='bell'?40:14);
      if(LEVEL[name]){const w=want[name]||(want[name]={v:0,pan:0,pitch:1});if(v*k>=w.v){w.v=v*k;w.pan=pan;w.pitch=pitch;}return;}
      // (The same again within .08 s only if it is louder.)
      const l=last[name];if(l&&!wait&&t-l.t<.08&&v*k<=l.v)return;if(!wait)last[name]={t,v:v*k};
      if(name==='bell'){if(A().part)A().part(partTones.get('bell'),{v:v*k,pan,pitch,wait});return;}
      if(A().part&&typeof wheelSound!=='undefined'&&wheelSound.KINDS[name]){const x=wheelSound.next(name);A().part(x,{v:v*k,pan,pitch,wait,rate:wheelSound.RATE});}
    },
    step(dt=1/120){t+=dt;for(const k in LEVEL){const w=want[k],n=now[k]||(now[k]={v:0});if(!w)continue;if(w.v||n.v){if(A().partLoop)A().partLoop(k,partTones.get(k),w.v,w.pan,w.pitch);n.v=w.v;}w.v=0;}},
    halt(){for(const k in LEVEL){if(A().partLoop)A().partLoop(k,null,0);if(want[k])want[k].v=0;}},
  };
}
if(typeof module!=='undefined')module.exports={partTones};
