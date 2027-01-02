'use strict';
// HOW THE LEDGE KEEPER MOVES (foe-keeper.js), pure (Node-tested): from what the rules know (where his feet stand, what he does, since when) to where each piece of him is. A heavy old body: the hips follow the feet, the chest the hips, the head the chest, each a little later and a little too far. (All in the metres of his form, two metres tall; he is R.SIZE times as large: put().)
// keeperMoves() -> {step(S, dt), bones: Float32Array of 14 matrices (his own metres: foe-keeper.js), wake: 0..1 the light in his eyes}
function keeperMoves(){
  const F=keeperForm,R=keeperRules,{sin,cos,abs,min,max,hypot,sqrt,PI,atan2}=Math,{ease,mix}=R,N=F.BONES,L_=R.SIZE,bones=new Float32Array(N*16);for(let i=0;i<N;i++)bones[i*16+15]=1;
  // A spring: v follows its goal, w: how quick, z: how much it is held back (1: no overshoot).
  const spring=(w,z,v=0)=>({v,s:0,to(g,dt){this.s+=((g-this.v)*w*w-2*z*w*this.s)*dt;this.v+=this.s*dt;return this.v;},set(g){this.v=g;this.s=0;}});
  // lean: forward (+), side: to his right (+), twist: about the upright, sink: how far his knees give; free: his right arm is flung out; reach: it is stretched out at you.
  const K={lean:spring(9,.45),side:spring(8,.42),twist:spring(8,.5),sink:spring(12,.5,.02),bend:spring(8,.42),nod:spring(6,.45,.5),look:spring(5,.6),over:spring(7,.45),wake:spring(7,1),free:spring(9,.6),reach:spring(13,.62)};
  const M={bones,wake:0,first:true};
  const mul=(a,b)=>{const o=new Array(9);for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o;},app=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  // Turns: about the upright (his right is +x as he looks along +z: so the angle goes as in the rules), about x (forward), about z.
  const Y=a=>[cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)],X=a=>[1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)],Z=a=>[cos(a),sin(a),0,-sin(a),cos(a),0,0,0,1],put=(i,m,p)=>{const o=i*16;for(let c=0;c<3;c++)for(let r=0;r<3;r++)bones[o+c*4+r]=m[c*3+r]*L_;bones[o+12]=p[0]*L_;bones[o+13]=p[1]*L_;bones[o+14]=p[2]*L_;};
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  // A piece that hangs from a to b, its front as near to `front` as it goes.
  const hang=(a,b,front)=>{const y=unit(sub(a,b)),x=unit(cross(y,front)),z=cross(x,y);return [...x,...y,...z];};
  // Two pieces from a to c, bent towards `way`. -> the joint, and c as far as they reach.
  function joint(a,c,l1,l2,way){const d=sub(c,a),D=hypot(...d),l=max(abs(l1-l2)+.02,min(l1+l2-.004,D)),u=unit(d),x=(l1*l1-l2*l2+l*l)/(2*l),h=sqrt(max(0,l1*l1-x*x)),w=sub(way,u.map(v=>v*dot(way,u))),q=unit(w);return [add(add(a,u.map(v=>v*x)),q.map(v=>v*h)),add(a,u.map(v=>v*l))];}
  // What the rules know, in the metres of his form.
  const small=S=>Object.assign(Object.create(S),{x:S.x/L_,y:S.y/L_,z:S.z/L_,feet:S.feet.map(f=>({...f,x:f.x/L_,y:f.y/L_,z:f.z/L_,up:f.up/L_})),F:S.F?{...S.F,x:S.F.x/L_,y:S.F.y/L_,z:S.F.z/L_}:null});
  const local2=S=>S.d[0]*sin(S.a)+S.d[1]*cos(S.a);// (ahead: +)
  // 0 -> 1 from a to b, stays, and comes down from c to e, ever faster.
  const heave=(q,a,b,c,e)=>q<c?ease(a,b,q):1-min(1,(q-c)/(e-c))**2;
  function goals(S){
    // In the rock, upright behind his shield, his head down; as one comes near he strains against it.
    const g={lean:.02,side:0,twist:0,sink:.012,bend:.02,nod:.24,look:0,over:0,wake:.2,free:0,reach:0},t=S.t,c=S.clock;
    const ahead=[sin(S.a),cos(S.a)],local=d=>[d[0]*cos(S.a)-d[1]*sin(S.a),d[0]*ahead[0]+d[1]*ahead[1]];// (to his right, ahead)
    if(S.st==='hides'){g.wake=.15+.5*S.stir*(.6+.4*sin(c*2.1));return g;}
    if(S.st==='enters'){const k=ease(.1,.6,t);Object.assign(g,{wake:mix(.9,.2,k),nod:mix(.05,.24,k),sink:.03,lean:-.05*(1-k)});return g;}
    Object.assign(g,{wake:1,nod:.02,bend:.13,sink:.045,lean:.10});
    const w=S.swing;if(w){const s=w.i?-1:1,k=sin(PI*min(1,w.t));const [r,f]=local(S.way),go=w.go?1:.3;g.side=(.115*k)*s+.07*r*go;g.twist=-.14*s*(1-2*min(1,w.t))*go*(.35+.65*abs(f));g.sink=.050+.034*k;g.lean=.10+.07*f*go;}
    // (A hit on his shield goes through him: it pulls his left shoulder back, the more it is aside.)
    if(S.sh>.02&&!S.bare){g.twist-=.30*S.sh;g.side+=.05*S.sh;}
    // (He breaks loose: he draws back from it, sinks into his knees, ever more; then he throws himself against it.)
    if(S.st==='sign'){const q=min(1,t/S.signs),k=ease(0,.7,q),h=(.012+.03*q)*sin(t*43);Object.assign(g,{wake:.5+1.2*ease(0,.25,q),lean:-.10*k+h,bend:-.05*k,sink:.02+.11*k,nod:.24-.34*k,twist:h,side:h*.8});
      // (Out on the ledge one sees all of it: he stretches, his shield high before him; he drives it into the ground and sinks behind it, all his weight against it.)
      if(!R.inside(S)){const o=heave(q,0,.36,.56,R.DRIVES),k=ease(R.DRIVES-.06,R.DRIVES+.12,q);Object.assign(g,{lean:-.10*o+.16*k+h*.8,bend:-.06*o+.08*k,sink:.03*(1-k)+.15*k,twist:h,side:h*.8,nod:-.06*o+.10*k});}}
    // (All his weight behind his shield.)
    if(S.st==='bursts')Object.assign(g,{lean:.34,bend:.12,sink:.12,nod:-.20,wake:1.4});
    // (Out of breath, bent, he hangs on his shield.)
    if(S.st==='stands'){const k=ease(S.n.still*.6,S.n.still,t),a=sin(c*5.1);Object.assign(g,{lean:mix(.26,.12,k),bend:mix(.20+.05*a,.13,k),sink:mix(.11,.05,k),nod:mix(.30,-.02,k),side:mix(.05*a,0,k),wake:mix(.7,1,k)});}
    // (His hand comes out from behind his shield, he leans after it, opens it; it closes: on you, or on nothing.)
    if(S.st==='reaches'){const k=ease(0,S.n.grab*.75,t);Object.assign(g,{lean:.10+.10*k,twist:.10-.34*k,side:.08*k,sink:.07,nod:-.10,wake:1+.5*k,reach:.25+.75*k});}
    if(S.st==='holds'){const k=ease(.04,.24,t);Object.assign(g,{lean:mix(.16,-.10,k),twist:mix(-.30,.30,k),sink:.06,nod:-.20,wake:1.6,reach:1});}
    if(S.st==='missed'){const k=ease(0,.5,t);Object.assign(g,{lean:mix(.34,.12,k),twist:mix(-.44,0,k),sink:mix(.12,.05,k),nod:mix(.18,0,k),reach:mix(1,0,ease(.1,.5,t))});}
    // ONE SEES HIM, from head to foot: his shield stands open beside him and pulls him over, the other arm is flung out, he sways; his chest is open, his eyes blaze. Before the end he draws himself together: one sees it.
    const loose=()=>{const e=ease(0,.18,t),k=1-ease(.05,.40,S.until-c),a=sin(c*5.1),b=sin(c*3.7+1);return {lean:mix((.10+.07*b)*e,.09,k),side:mix((-.20+.06*a)*e,0,k),bend:mix(-.06+.05*a,.13,k),sink:mix(.10,.035,k),nod:mix(-.16+.06*b,.02,k),twist:mix(.18+.10*b,0,k),wake:mix(1.8,1,k),free:mix(.9*e,0,k)};};
    if(S.st==='open')Object.assign(g,loose());
    // (Hard: he throws himself behind it as it swings shut: that is his blow.)
    if(S.st==='lifts'){const b=S.n.bash>.5?1:0,T=b?max(.45,S.n.sign):1,k=ease(.5*T,T,t);Object.assign(g,{lean:.16+b*(.24*k-.14*(1-k)),bend:.16,sink:.07+.04*b,twist:-.16*(1-ease(0,.3,t)),nod:.05-.12*b*k});}
    if(S.st==='slides'){// (Thrown the way the shot goes, bent over it, his knees deep; the harder, the farther it goes.)
      const [r,f]=local(S.d),k=1-S.slid*.5,b=S.leans?.5:1;Object.assign(g,S.bare?loose():{},{lean:f*.36*k*b+.06,side:r*.36*k*b,sink:.07+.07*k,bend:.13+.14*k*(f<0?1:-.5),twist:.28*k*(S.pushes%2?1:-1),nod:-.20*f*k-.1});}
    // (Against the rock: thrown forward off it, his knees give, his head drops, he sways; then he pulls himself up. His feet stand.)
    {const z=R.reels(S);if(z>.001&&S.st!=='edge'){const [r,f]=local(S.slam.d),w=sin((c-S.slam.at)*9);g.lean-=(f<0?.40:.24)*f*z;g.side-=(.34*r-.07*w)*z;g.bend+=(f<0?.24:-.08)*z;g.sink+=.15*z;g.nod+=(f<0?.42:-.25)*z;g.twist+=.16*w*z;g.free=max(g.free,.8*z);}}
    if(S.st==='edge'){// (Arms out, weight over the drop, back, over it again: ever farther.)
      const [r,f]=local(S.out),q=sin(t*5.2),e=ease(0,.25,t);const m=.75+.35*min(1,t/1.2);Object.assign(g,{lean:f*(.20+.40*q)*m*e,side:r*(.18+.36*q)*m*e,bend:-f*.34*q*e,sink:.005+.045*max(0,-q),nod:-.10+.34*q*f,twist:.26*sin(t*4+1),over:(.07+.11*q)*m*e,wake:1.8,free:1});}// (over: his hips go out over the drop and back.)
    if(S.st==='catches'){const [r,f]=local(S.out),k=1-ease(.1,.75,t);Object.assign(g,{lean:-f*.26*(1-k)*(1-ease(.6,.8,t))+f*.14*k,side:-r*.18*(1-k)*(1-ease(.6,.8,t)),sink:.12,free:k});}
    if(S.st==='falls'){Object.assign(g,{lean:.05,bend:-.22,sink:.0,nod:-.30,twist:.2*sin(S.t*2),free:1,wake:max(0,1-S.t*.5)});}
    if(['comes','reaches','stands','open','holds'].includes(S.st)){const l=S.look;if(l&&(l[0]||l[1])){const a=R.wrap(Math.atan2(l[0],l[1])-S.a);g.look=max(-.7,min(.7,a));g.nod+=max(-.25,min(.6,-(l[2]||0)*.16));}}
    return g;
  }
  function step(S,dt){
    const SS=S;S=small(S);dt=min(dt,.05);const n=max(1,Math.ceil(dt*120)),quick=S.st==='bursts'?3.4:S.st==='sign'?max(1,.8/S.signs):S.st==='holds'?2.4:S.st==='slides'?2.2:S.st==='open'&&S.t<.3?1.6:1,g=goals(S);
    if(M.first){for(const k in K)K[k].set(g[k]);M.first=false;}else for(let i=0;i<n;i++)for(const k in K)K[k].to(g[k],dt/n*quick);
    // (The blow itself: for a moment he lies flat against the rock.)
    if(M.slams!==S.slams){if(S.slams&&!M.first&&S.slam){const f=local2({a:S.a,d:S.slam.d});K.lean.s+=2.4*f*S.slam.k;K.nod.s-=4.5*f*S.slam.k;K.sink.s+=1.1*S.slam.k;K.twist.s+=S.slams%2?2.4:-2.4;}M.slams=S.slams;}
    if(M.walks!==S.walks){M.walks=S.walks;K.sink.s+=.55;K.nod.s+=.8;}// (Each step goes through all of him.)
    // (A shot goes through him, one on his shield a little; the one that hits his back bends him over.)
    if(S.jolt>.98&&!(M.jolt>.98)){K.twist.s-=2.2;K.lean.s-=1.4;}M.jolt=S.jolt;if(M.dents!==S.dents||M.torn!==S.torn){if(M.dents!==undefined&&(S.dents>M.dents||S.torn>M.torn)){K.twist.s-=S.torn>M.torn?6:3.2;K.lean.s-=1.6;K.sink.s+=.5;}M.dents=S.dents;M.torn=S.torn;}
    if(M.pushes!==S.pushes){if(M.pushes!==undefined&&S.pushes>M.pushes){const f=local2(S);K.lean.s+=2.6*f;K.nod.s-=3*f;K.sink.s+=.6;if(f>.3)K.bend.s-=2.2;}M.pushes=S.pushes;}
    const v=k=>K[k].v,fl=S.F,B=Y(S.a);M.wake=max(0,min(2,v('wake')));
    // The hips over the feet; they stay under what leans.
    const mid=[S.x+S.out[0]*v('over'),0,S.z+S.out[1]*v('over')],low=min(S.feet[0].y+S.feet[0].up*.3,S.feet[1].y+S.feet[1].up*.3,S.y+.1),fw=v('lean'),sd=v('side'),h=.96-max(-.02,v('sink')),off=app(B,[sd*.35,0,-fw*.18]);let hip=[mid[0]+off[0],max(low,S.y-.2)+h,mid[2]+off[2]];
    // (No higher than both legs reach: with his feet far apart he sinks.)
    for(const i of [0,1]){const s=i?1:-1,f=S.feet[i],j=app(B,[s*F.HIP,0,0]),d=hypot(f.x-hip[0]-j[0],f.z-hip[2]-j[2]),L=F.THIGH+F.SHIN-.012;hip[1]=min(hip[1],f.y+f.up+F.ANKLE+.085+sqrt(max(.04,L*L-d*d)));}
    const HB=mul(mul(B,Y(v('twist')*.5)),mul(X(fw*.45),Z(-sd*.55))),CB=mul(mul(B,Y(-v('twist'))),mul(X(fw+v('bend')),Z(-sd))),waist=add(hip,app(HB,[0,.10,0])),chest=add(waist,app(CB,[0,.29,0])),neck=add(chest,app(CB,[0,.345,.035])),HD=mul(mul(CB,Y(v('look')+v('twist')*.6)),X(v('nod')-fw*.55-v('bend')*.6));
    const pose=[];const set=(i,m,p)=>pose[i]=[m,p];set(0,HB,hip);set(1,CB,chest);set(2,HD,neck);
    // Legs: from the hips to where the feet stand.
    const front=app(B,[0,0,1]);for(const i of [0,1]){const s=i?1:-1,f=S.feet[i],a=add(hip,app(HB,[s*F.HIP,-.09,0])),up=f.up,air=S.swing&&S.swing.i===i?S.swing.t:0,FB=mul(Y(f.a),X(up*1.6*(air<.5?1:-.6)-(S.st==='slides'?.30*(local2(S)<0?1:-.5)*(1-S.slid):0)+(S.st==='edge'&&(i===(sin(S.t*5.2)>0?1:0))?-.18:0))),an=[f.x,f.y+F.ANKLE+up,f.z];
      const [k,e]=joint(a,an,F.THIGH,F.SHIN,add(app(Y(f.a),[s*.10,0,1]),[0,.1,0]));set(7+i,hang(a,k,front),a);set(9+i,hang(k,e,front),k);set(11+i,FB,e);}
    // His shield: where the rules have it (foe-keeper.js: shield); in the wall it only trembles and works itself loose. His left hand is at its grip, the right one presses against its edge, until it is needed.
    const q=R.shield(SS),ins=R.inside(SS),sg=S.st==='sign'?min(1,S.t/S.signs):0,sh_=ins?sg>0?.25+.75*sg:max(0,S.stir-.3)*.12*max(0,sin(S.clock*1.7)*1.4-.4):0,tr=sh_*.007,far=ins?.05*sg*sg:0,T=S.clock,low_=S.st==='goes'||S.st==='comes'?.03+.03*(S.swing?sin(PI*min(1,S.swing.t)):0):0,br=S.st==='stands'||S.st==='open'?.012*sin(T*5.1):0;
    // up: he heaves it up before a blow out on the ledge (0..1); out_: then he thrusts it out at you. Never back: behind it he stands himself.
    const wq=S.st==='lifts'&&S.n.bash>.5?S.t/(S.winds||1):0,after=S.bashAt!==undefined?S.clock-S.bashAt:9,up_=!ins&&S.st==='sign'?heave(sg,0,.36,.56,R.DRIVES):heave(wq,.20,.52,.80,1)*(wq>0?1:0),out_=max(ease(.80,1,wq),after<.30?1-ease(0,.30,after):0);M.up=(M.up||0)+max(-16*dt,min(16*dt,up_-(M.up||0)));/* (shot while it is high: it drops) */const up=M.up,tremble=up*.010*sin(T*61);
    const tip=(ins?.018*sg*sg:S.st==='bursts'?.10*(1-min(1,S.t/S.T))+.03:S.st==='stands'?.05*(1-ease(S.n.still*.6,S.n.still,S.t)):0)+tr*.8*sin(T*57)+br+.22*R.reels(SS)/* (his shield arm drops: it tips) */+.05*up+.16*out_+tremble,c0=cos(tip),s0=sin(tip),SB=[...q.x,...q.y.map((e,i)=>e*c0+q.n[i]*s0),...q.n.map((e,i)=>e*c0-q.y[i]*s0)],foot_=[q.c[0]/L_+q.n[0]*(far+.03*up+.26*out_)+q.x[0]*tr*sin(T*71),q.c[1]/L_+low_+.34*up+tr*.5*sin(T*63),q.c[2]/L_+q.n[2]*(far+.03*up+.26*out_)+q.x[2]*tr*sin(T*71)];set(13,SB,foot_);
    const re=max(0,min(1.1,v('reach'))),free=max(0,min(1,max(v('free'),ease(.25,.8,S.sh)*(1-re))));
    for(const i of [0,1]){const s=i?1:-1,a=add(chest,app(CB,[s*.405,.165,-.02]));let c=add(foot_,app(SB,i?F.EDGE:F.GRIP.map((e,j)=>e+[.10,0,.02][j]*min(1,S.sh))));if(i&&free>.01){const w=add(a,app(CB,[.50+.05*sin(T*5.3),-.10+.30*sin(T*3.9-.7)*(S.st==='edge'?1.3:.5),.16+.16*sin(T*4.4+.9)]));c=c.map((q,j)=>mix(q,w[j],free));}
      // (Round the edge of his shield, then out at you, as high as your chest.)
      if(i&&re>.01){const l=S.look,A=atan2(l[0],l[1]),far_=min(.80,hypot(l[0],l[1])/L_-.10),o=[S.x+cos(S.a)*.62*(1-re)+sin(A)*far_*re+cos(S.a)*.20,S.y+mix(1.25,S.st==='holds'?1.12:1.02,re),S.z-sin(S.a)*.62*(1-re)+cos(A)*far_*re-sin(S.a)*.20];c=c.map((q,j)=>mix(q,o[j],min(1,re*3)));}
      const [k,e]=joint(a,c,F.UPPER,F.FORE+.015,app(CB,[s*.75,-.55,-.45]));set(3+i,hang(a,k,app(CB,[0,0,1])),a);const x=app(SB,[1,0,0]),y=unit(sub(k,e)),z=unit(cross(x,y));set(5+i,i?hang(k,e,re>.05?[0,1,0].map((u,j)=>u*re+app(CB,[0,0,1])[j]*(1-re)):app(CB,[0,0,1])):[...unit(cross(y,z)),...y,...z],k);}
    // Tipping: all of it about his heels; then in the air about his middle.
    if(fl){const d=fl.d,ax=[d[1],0,-d[0]],t=fl.tip-.16,c=cos(t),s=sin(t),rot=p=>{const k=dot(ax,p),q=cross(ax,p);return [p[0]*c+q[0]*s+ax[0]*k*(1-c),p[1]*c+q[1]*s+ax[1]*k*(1-c),p[2]*c+q[2]*s+ax[2]*k*(1-c)];};
      const heel=[S.x+d[0]*.20,S.y,S.z+d[1]*.20],high=[0,.95,0],w=fl.free;let at=heel;if(!w)M.at=null;if(w){if(!M.at){const r=rot([-d[0]*.20,.95,-d[1]*.20]);M.at=[heel[0]+r[0]-fl.x,heel[1]+r[1]-fl.y,heel[2]+r[2]-fl.z];}at=[fl.x+M.at[0],fl.y+M.at[1],fl.z+M.at[2]];}
      const pin=w?[S.x,S.y+high[1],S.z]:heel;pose.forEach(q=>{const [m,p]=q,r=rot(sub(p,pin));q[1]=add(at,r);q[0]=[...rot(m.slice(0,3)),...rot(m.slice(3,6)),...rot(m.slice(6,9))];});}
    pose.forEach(([m,p],i)=>put(i,m,p));M.pose=pose;return M;
  }
  return Object.assign(M,{step,K});
}
