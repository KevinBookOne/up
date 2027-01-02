'use strict';
// THE LIGHT ON YOUR HANDS and on all they hold: pickaxes, handgun, rope stick, bomb (shaders.js, handLight: laid over the whole picture of the hands). It follows the place: warm beside a lantern, dimmer between two, cool by his night, red before his core;
// by day under the open sky it is 1, as ever. Softly: what one holds is never darker than LEAST, takes only a part of the light's colour (TINT), and comes to a new light within about a second (a flash: at once).
// handLight.seen(e): from the light that falls on a place to that; cave(..), his(..), plain(..): how much falls there; view(dt, level, camera): once a picture (game.js).
const handLight=(()=>{
  const {min,max,hypot,exp,sqrt}=Math,DAY=.98,LEAST=.62,MOST=1.06,TINT=.8,RISE=7,FALL=3,cl=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  // e: [r, g, b]: 1 and more: as bright as by day. An eye gets used to the dark: half the light is not half as bright.
  function seen(e,o=[0,0,0]){
    const l=e.map(v=>sqrt(max(0,v))),g=l[0]*.3+l[1]*.55+l[2]*.15,k=cl(g,LEAST,MOST)/(g||1);for(let i=0;i<3;i++)o[i]=cl((g+(l[i]-g)*TINT)*k,LEAST*.8,MOST*1.04);return o;
  }
  // In a cave. lamps: [{x,y,z}..], colours: [{x,y,z: the colour, w: how far}..] (level.look.U), s: [how open, daylight, sun] there (level.look.shade), boom: a blast {x,y,z,w}. The same sum as its rock's (temple.js: lamps; cave-room.js: lit), for no side in particular.
  function cave(x,y,z,lamps,colours,s=[1,0,0],boom=null,o=[0,0,0]){
    const a=.34+.66*s[0];o[0]=.40*a+.50*s[1]+.75*s[2];o[1]=.42*a+.56*s[1]+.67*s[2];o[2]=.38*a+.53*s[1]+.50*s[2];
    for(let i=0;i<lamps.length;i++){const q=lamps[i],c=colours[i],d=hypot(q.x-x,q.y-y,q.z-z);if(d>=c.w)continue;const k=(1-d/c.w)**2*.62;o[0]+=c.x*k;o[1]+=c.y*k;o[2]+=c.z*k;}
    if(boom&&boom.w>0){const k=boom.w*max(0,1-hypot(boom.x-x,boom.y-y,boom.z-z)/16)*.6;o[0]+=3*k;o[1]+=1.7*k;o[2]+=.7*k;}
    for(let i=0;i<3;i++)o[i]/=DAY;return o;
  }
  // On him. n: his night in numbers (night.js: now), at: where one is in his world (m), core: how much of his core one sees there (0..1). By day 1.
  function his(n,at,core=0,o=[0,0,0]){
    const k=n.k,S=n.skyCol,K=n.sunCol,G=n.ground,near=ease(.40,.74,k),d=1-ease(0,.12,k),wide=.60+.30*n.eye,l=lit(at,n.lamps,.46);
    // (The sky, the moon, what an eye that is used to the dark still sees close by; n.eye: how wide it is open.)
    o[0]=S.x*.55+G.x*.076+K.x*.24+.17*near;o[1]=S.y*.55+G.y*.076+K.y*.24+.17*near;o[2]=S.z*.55+G.z*.045+K.z*.24+.09*near;
    const c=n.core,m=hypot(c.x-at.x,c.y-at.y,c.z-at.z)/10,f=c.w>0?c.w*core/(1+m*m/1000)*ease(330,180,m):0;
    for(let i=0;i<3;i++)o[i]=mix((o[i]*wide+l[i]+f*[1,.13,.05][i])/[.95,.88,.80][i],1,d);return o;
  }
  // Lamps that fall off as his do. l: [{at: {x,y,z,w: how far}, colour: {x,y,z}, low: under this height the rock keeps it off}..]
  const L3=[0,0,0];function lit(at,l,k){L3.fill(0);for(const {at:q,colour:c,low} of l){const d=hypot(q.x-at.x,q.y-at.y,q.z-at.z)/q.w;if(d>=1)continue;const f=(1-d)**3/(1+4*d*d)*k*(low===undefined?1:ease(low-.2,low+.9,at.y));L3[0]+=c.x*f;L3[1]+=c.y*f;L3[2]+=c.z*f;}return L3;}
  // On the plain. sky: how much of the day's light is there (plain-night.js: DIM), lamps: those of the drill in the hole (start-hole.js).
  function plain(sky,at,lamps=[],o=[0,0,0]){const l=lit(at,lamps,1);o[0]=sky.x**1.35+l[0];o[1]=sky.y**1.35+l[1];o[2]=sky.z**1.35+l[2];return o;}

  // In the open late in the day, beside his machines or in a shaft of his (wheel-sky.js, parts/kit-sky.js). open: [how much sky one sees, -, whether the sun comes there], at, hue: its lamps ({x,y,z,w: how far}, {x,y,z}).
  function evening(c,open,at,hue,o=[0,0,0]){
    const a=.2+.8*open[0];o[0]=.72*a+.50*open[2];o[1]=.68*a+.36*open[2];o[2]=.75*a+.20*open[2];
    for(let i=0;i<at.length;i++){const q=at[i],h=hue[i],d=hypot(q.x-c.x,q.y-c.y,q.z-c.z);if(d>=q.w)continue;const k=(1-d/q.w)**2/(1+d*d*.06)*.45;o[0]+=h.x*k;o[1]+=h.y*k;o[2]+=h.z*k;}return o;
  }
  // How far it is clear from c on that way (F: metres to the rock), up to far.
  const clear=(F,c,x,y,z,far)=>{for(let t=.5;t<far;){const d=F(c.x+x*t,c.y+y*t,c.z+z*t);if(d<.03)return t;t+=max(.25,d*.9);}return far;},WAYS=[[0,1,0],[0,.5,.87],[.6,.5,.62],[-.6,.5,.62],[0,.1,1]];

  // ---------- each picture ----------
  const now=[1,1,1],to=[1,1,1],e=[1,1,1],open=[1,0,0];let wait=0,core=0,was=null,V=null;
  // Which room of the tutorial's row one is in (tutorial-rooms.js: turretLit); null: the safe room, white and bright.
  const room=(l,c)=>{if(!l.far||typeof journeyRules==='undefined')return l;const J=journeyRules,i=J.partAt(c);return i===4?l.far[c.x<drillPlace.JOIN?4:3]:c.z<J.SAFE.z?null:i<1?l:l.far[i-1];};
  // Does one see his core from here? Along the rock near you (body.F), as far as it is there. (Round the corner the red air still shines.)
  function sees(level,H,camera){
    const c=H.night.now.core,F=level.body&&level.body.F;if(!(c.w>0))return 0;if(!F)return .5;V=V||new THREE.Vector3();V.set(c.x,c.y,c.z).applyMatrix4(H.cam.matrixWorldInverse).normalize().transformDirection(camera.matrixWorld);
    const p=camera.position;for(let t=.8;t<60;){const d=F(p.x+V.x*t,p.y+V.y*t,p.z+V.z*t);if(!(d<1e6))break;if(d<.05)return .45;t+=max(.5,d*.9);}return 1;
  }
  function view(dt,level,camera){
    const c=camera.position,H=level.world&&level.world.world,far=!H&&level.night&&level.night.U,E=level.outside&&level.outside.U&&level.outside.U.sunAt&&level.outside.U.lampAt?level.outside.U:null,q=H||far?null:room(level,c),L=q&&q.look,U=L&&L.U,look=(wait-=dt)<=0,cut=was!==level||dt>.5;if(look||cut)wait=.2;
    if(H&&H.night){if(look||cut)core=sees(level,H,camera);const b=H.night.uniforms.coreBeat.value.x;his(H.night.now,H.cam.position,core*(.17+(b<.13?ease(0,.13,b):max(0,1-(b-.13)/.87)**2.2)),e);if(H.night.falls)H.night.falls(e,level,camera);/* HAND: the light of his eye (veteran-hand-light.js) */}
    else if(far)plain(level.night.U.DIM.value,c,level.lamps_,e);
    else if(E){
      const F=level.F||level.rock;if((look||cut)&&F){const s=E.sunAt.value;let n=0;for(const w of WAYS)n+=clear(F,c,...w,14)/14/WAYS.length;open[0]=n*(level.room&&level.room.inside!==undefined?.4:1);open[2]=clear(F,c,s.x,s.y,s.z,50)>=50?1:0;}
      evening(c,open,E.lampAt.value,E.lampCol.value,e);
    }
    else if(U&&U.lampPos&&(L.shade||U.lampPos.value.some(v=>v.y>-400))){
      if(look||cut){const s=L.shade?L.shade(c.x,c.y-.3,c.z,[0,1,0]):[1,0,0];for(let i=0;i<3;i++)open[i]=s[i];}
      cave(c.x,c.y-.3,c.z,U.lampPos.value,U.lampCol.value,open,U.boom&&U.boom.value,e);
    }else e.fill(1);
    seen(e,to);if(level.fires){const k=level.fires.warm(c);if(k>0){to[0]*=1+.34*k;to[1]*=1+.09*k;to[2]*=1-.10*k;}}/* CAMP FIRE: by day, too (camp-fire.js) */if(level.lava&&level.lava.warm){const k=level.lava.warm(c);if(k>0){to[0]*=1+.75*k;to[1]*=1+.12*k;to[2]*=1-.15*k;}}/* LAVA: red from what runs or falls beside one (lava.js) */for(let i=0;i<3;i++)now[i]+=(to[i]-now[i])*(cut?1:1-exp(-dt*(to[i]>now[i]?RISE:FALL)));was=level;shaders.uniforms.handLight.value.set(now[0],now[1],now[2]);if(level.lamp&&typeof lampLight!=='undefined')lampLight.hands(shaders.uniforms.handLight.value);// BEAM: in the watch lamp's light, in its room and on him (foe-lamp-look.js works it out before this, and it was wiped out here)
  }
  return {DAY,LEAST,MOST,TINT,seen,cave,his,plain,evening,view,now};
})();
if(typeof module!=='undefined')module.exports=handLight;
