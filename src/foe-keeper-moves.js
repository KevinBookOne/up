'use strict';
// HOW THE LEDGE KEEPER MOVES (foe-keeper.js), pure (Node-tested): from what the rules know (where his feet stand, what he does, since when) to where each piece of him is. A heavy old body: the hips follow the feet, the chest the hips, the head the chest, each a little later and a little too far.
// keeperMoves() -> {step(S, dt), bones: Float32Array of 14 matrices (his own metres: foe-keeper.js), wake: 0..1 the light in his eyes, heels: [[x, y, z] ..] where they scrape}
function keeperMoves(){
  const F=keeperForm,R=keeperRules,{sin,cos,abs,min,max,hypot,sqrt,PI,exp}=Math,{ease,mix}=R,N=F.BONES,bones=new Float32Array(N*16);for(let i=0;i<N;i++)bones[i*16+15]=1;
  // A spring: v follows its goal, w: how quick, z: how much it is held back (1: no overshoot).
  const spring=(w,z,v=0)=>({v,s:0,to(g,dt){this.s+=((g-this.v)*w*w-2*z*w*this.s)*dt;this.v+=this.s*dt;return this.v;},set(g){this.v=g;this.s=0;}});
  // lean: forward (+), side: to his right (+), twist: about the upright, sink: how far his knees give; the bar: out, up, its turn, its roll.
  const K={lean:spring(9,.45),side:spring(8,.42),twist:spring(8,.5),sink:spring(12,.5,.02),bend:spring(8,.42),nod:spring(6,.45,.5),look:spring(5,.6),out:spring(11,.55,.27),up:spring(10,.55,-.36),yaw:spring(8,.5),roll:spring(9,.5),bx:spring(9,.5),over:spring(7,.45),wake:spring(3,1)};
  const M={bones,wake:0,heels:[],first:true};
  const mul=(a,b)=>{const o=new Array(9);for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o;},app=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  // Turns: about the upright (his right is +x as he looks along +z: so the angle goes as in the rules), about x (forward), about z.
  const Y=a=>[cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)],X=a=>[1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)],Z=a=>[cos(a),sin(a),0,-sin(a),cos(a),0,0,0,1],put=(i,m,p)=>{const o=i*16;for(let c=0;c<3;c++)for(let r=0;r<3;r++)bones[o+c*4+r]=m[c*3+r];bones[o+12]=p[0];bones[o+13]=p[1];bones[o+14]=p[2];};
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  // A piece that hangs from a to b, its front as near to `front` as it goes.
  const hang=(a,b,front)=>{const y=unit(sub(a,b)),x=unit(cross(y,front)),z=cross(x,y);return [...x,...y,...z];};
  // Two pieces from a to c, bent towards `way`. -> the joint, and c as far as they reach.
  function joint(a,c,l1,l2,way){const d=sub(c,a),D=hypot(...d),l=max(abs(l1-l2)+.02,min(l1+l2-.004,D)),u=unit(d),x=(l1*l1-l2*l2+l*l)/(2*l),h=sqrt(max(0,l1*l1-x*x)),w=sub(way,u.map(v=>v*dot(way,u))),q=unit(w);return [add(add(a,u.map(v=>v*x)),q.map(v=>v*h)),add(a,u.map(v=>v*l))];}
  const local2=S=>S.d[0]*sin(S.a)+S.d[1]*cos(S.a);// (ahead: +)
  function goals(S){
    // at his ease: the bar lies across his thighs, his head is down; the stone breathes no more.
    const g={lean:.05,side:0,twist:0,sink:.012,bend:.10,nod:.42,look:0,out:.30,up:-.50,yaw:0,roll:.05,bx:0,over:0,wake:.12},t=S.t,c=S.clock;
    const ahead=[sin(S.a),cos(S.a)],local=d=>[d[0]*cos(S.a)-d[1]*sin(S.a),d[0]*ahead[0]+d[1]*ahead[1]];// (to his right, ahead)
    if(S.st==='stands')return g;
    const up={wake:1,nod:.02,bend:.13,up:-.30,out:.33,sink:.035,lean:.09};
    if(S.st==='wakes'){const k=ease(.05,.7,t);Object.assign(g,{nod:mix(.42,-.12,k)+.14*ease(.8,1.3,t),wake:ease(.1,.9,t),up:mix(-.5,-.30,ease(.55,1.2,t)),bend:mix(.10,.02,k),sink:.012+.05*ease(.7,1.1,t),lean:.05-.05*k});return g;}
    Object.assign(g,up);
    const w=S.swing;if(w){const s=w.i?-1:1,k=sin(PI*min(1,w.t));const [r,f]=local(S.way),go=w.go?1:.3;g.side=(.115*k)*s+.07*r*go;g.twist=-.17*s*(1-2*min(1,w.t))*go*(.35+.65*abs(f));g.sink=.040+.034*k;g.lean=.08+.07*f*go;g.roll=.05-.07*s*k;g.yaw=-.10*s*(1-2*min(1,w.t))*go;}
    if(S.st==='sign'){// (He draws the bar to his chest, leans back, sinks into his knees; or lifts his foot.)
      const k=ease(0,.42,t),h=.02*sin(t*31)*ease(.45,.8,t);if(S.how==='stamp')Object.assign(g,{lean:-.10*k,side:-.17*k,sink:.05,up:-.12*k-.2,out:.32,nod:.45*k,yaw:.10*k});else Object.assign(g,{lean:-.24*k+h,bend:-.12*k,sink:.035+.10*k,out:.33-.13*k,up:-.30+.34*k,nod:.16*k,twist:.10*k});}
    if(S.st==='strikes'){if(S.how==='stamp')Object.assign(g,{lean:.22,side:.10,sink:.10,nod:.5,up:-.35});else Object.assign(g,S.how==='short'?{lean:.24,bend:.08,sink:.09,out:.64,up:.10,nod:.02}:{lean:.34,bend:.10,sink:.13,out:.76,up:.22,nod:-.05});}// (The bar goes straight out, as high as your chest.)
    if(S.st==='after'){const k=ease(.10,.9,t);if(S.how==='stamp')Object.assign(g,{lean:mix(.22,.09,k),sink:mix(.12,.035,k),nod:mix(.45,.05,k)});else Object.assign(g,{lean:mix(S.struck?.30:.44,.09,k),bend:mix(S.struck?.14:.30,.13,k),sink:mix(.13,.035,k),out:mix(.66,.33,k),up:mix(S.struck?.05:-.16,-.30,k),nod:mix(S.struck?0:.30,.02,k)});}
    if(S.st==='slides'||S.st==='braced'||S.st==='leans'){// (Thrown the way the shot goes, bent over it; then he leans against it, his knees deep.)
      const [r,f]=local(S.d),k=S.st==='slides'?1:max(0,1-S.t/.5),b=S.st==='leans'?.35:1;Object.assign(g,{lean:f*.30*k*b-f*.22*(1-k)*b+.05,side:r*.30*k*b-r*.18*(1-k)*b,sink:.07+.07*k,bend:.13+.12*k*(f<0?1:-.5),twist:.22*k*(S.pushes%2?1:-1),nod:.15+.10*k,up:-.16,out:.36,roll:.12*k*(S.pushes%2?1:-1)});
      if(S.st==='leans')Object.assign(g,{lean:f<0?-.16:.14,sink:.10,nod:.12});}
    if(S.st==='edge'){// (Arms out, weight over the drop, back, over it again: ever farther.)
      const [r,f]=local(S.out),q=sin(t*6.4),z=.16+.20*q+.05*sin(t*11),e=ease(0,.25,t);const m=.75+.35*min(1,t/1.2);Object.assign(g,{lean:f*(.20+.40*q)*m*e,side:r*(.18+.36*q)*m*e,bend:-f*.34*q*e,sink:.005+.045*max(0,-q),nod:-.10+.34*q*f,twist:.26*sin(t*5+1),out:.20+.10*sin(t*7),up:.20+.34*sin(t*6.4+2.4),roll:.50*sin(t*6.4+.9),yaw:.34*sin(t*4.6),bx:.30,over:(.07+.11*q)*m*e});}// (over: his hips go out over the drop and back.)
    if(S.st==='catches'){const [r,f]=local(S.out),k=1-ease(.1,.75,t);Object.assign(g,{lean:-f*.26*(1-k)*(1-ease(.6,.8,t))+f*.14*k,side:-r*.18*(1-k)*(1-ease(.6,.8,t)),sink:.12,up:-.25});}
    if(S.st==='falls'){Object.assign(g,{lean:.05,bend:-.22,sink:.0,nod:-.30,up:.30,out:.42,roll:.55*sin(S.t*3.4),yaw:.2,twist:.2*sin(S.t*2)});}
    if(w||S.st==='comes'||S.st==='wakes'){const l=S.look;if(l&&(l[0]||l[1])){const a=R.wrap(Math.atan2(l[0],l[1])-S.a);g.look=max(-.7,min(.7,a));g.nod+=max(-.25,min(.6,-(l[2]||0)*.16));}}
    return g;
  }
  function step(S,dt){
    dt=min(dt,.05);const n=max(1,Math.ceil(dt*120)),quick=S.st==='strikes'?2.6:S.st==='slides'?2.2:S.st==='wakes'?.8:1,g=goals(S);
    if(M.first){for(const k in K)K[k].set(g[k]);M.first=false;}else for(let i=0;i<n;i++)for(const k in K)K[k].to(g[k],dt/n*quick);
    if(M.walks!==S.walks){M.walks=S.walks;K.sink.s+=.55;K.nod.s+=.8;K.up.s-=.5;}// (Each step goes through all of him.)
    const v=k=>K[k].v,fl=S.F,B=Y(S.a);M.wake=max(0,min(1,v('wake')));
    // The hips over the feet; they stay under what leans.
    const mid=[S.x+S.out[0]*v('over'),0,S.z+S.out[1]*v('over')],low=min(S.feet[0].y+S.feet[0].up*.3,S.feet[1].y+S.feet[1].up*.3,S.y+.1),fw=v('lean'),sd=v('side'),h=.96-max(-.02,v('sink')),off=app(B,[sd*.35,0,-fw*.18]);let hip=[mid[0]+off[0],max(low,S.y-.2)+h,mid[2]+off[2]];
    // (No higher than both legs reach: with his feet far apart he sinks.)
    for(const i of [0,1]){const s=i?1:-1,f=S.feet[i],j=app(B,[s*F.HIP,0,0]),d=hypot(f.x-hip[0]-j[0],f.z-hip[2]-j[2]),L=F.THIGH+F.SHIN-.012;hip[1]=min(hip[1],f.y+f.up+F.ANKLE+.085+sqrt(max(.04,L*L-d*d)));}
    const HB=mul(mul(B,Y(v('twist')*.5)),mul(X(fw*.45),Z(-sd*.55))),CB=mul(mul(B,Y(-v('twist'))),mul(X(fw+v('bend')),Z(-sd))),waist=add(hip,app(HB,[0,.10,0])),chest=add(waist,app(CB,[0,.29,0])),neck=add(chest,app(CB,[0,.345,.035])),HD=mul(mul(CB,Y(v('look')+v('twist')*.6)),X(v('nod')-fw*.55-v('bend')*.6));
    const pose=[];const set=(i,m,p)=>pose[i]=[m,p];set(0,HB,hip);set(1,CB,chest);set(2,HD,neck);
    // Legs: from the hips to where the feet stand.
    const front=app(B,[0,0,1]);for(const i of [0,1]){const s=i?1:-1,f=S.feet[i],a=add(hip,app(HB,[s*F.HIP,-.09,0])),up=f.up,air=S.swing&&S.swing.i===i?S.swing.t:0,FB=mul(Y(f.a),X(up*1.6*(air<.5?1:-.6)-(S.st==='slides'?.30*(local2(S)<0?1:-.5)*(1-S.slid):0)+(S.st==='edge'&&(i===(sin(S.t*6.4)>0?1:0))?-.18:0))),stamp=S.how==='stamp'&&i===1?(S.st==='sign'?.30*ease(.05,.5,S.t):S.st==='strikes'?.30*max(0,1-S.t/.10):0):0,an=[f.x,f.y+F.ANKLE+up+stamp,f.z].map((q,j)=>q+(stamp?front[j]*stamp*.8:0));
      const [k,e]=joint(a,an,F.THIGH,F.SHIN,add(app(Y(f.a),[s*.10,0,1]),[0,.1,0]));set(7+i,hang(a,k,front),a);set(9+i,hang(k,e,front),k);set(11+i,FB,e);}
    // The bar, and the hands on it. (At the edge, and as he falls, the left hand lets go.)
    const free=(S.st==='edge'?ease(0,.2,S.t):S.st==='falls'?1:S.st==='catches'?1-ease(0,.5,S.t):0),bar=add(chest,app(CB,[v('bx')+free*.34,v('up')+.12,v('out')+.12])),BB=mul(mul(CB,Y(v('yaw'))),mul(Z(v('roll')),X(0)));set(13,BB,bar);
    for(const i of [0,1]){const s=i?1:-1,a=add(chest,app(CB,[s*.405,.165,-.02]));let c=add(bar,app(BB,[s*(i?.31-free*.31:.31),0,0]));if(!i&&free>0){const w=add(a,app(CB,[-.56-.05*sin(S.t*9),.10+.42*sin(S.t*6.4-.7),.06+.20*sin(S.t*6.4+.9)]));c=c.map((q,j)=>mix(q,w[j],free));}
      const [k,e]=joint(a,c,F.UPPER,F.FORE+.015,app(CB,[s*.75,-.55,-.45]));set(3+i,hang(a,k,app(CB,[0,0,1])),a);const x=app(BB,[1,0,0]),y=unit(sub(k,e)),z=unit(cross(x,y));set(5+i,free>0&&!i?hang(k,e,app(CB,[0,0,1])):[...unit(cross(y,z)),...y,...z],k);}
    // Tipping: all of it about his heels; then in the air about his middle.
    if(fl){const d=fl.d,ax=[d[1],0,-d[0]],t=fl.tip-.16,c=cos(t),s=sin(t),rot=p=>{const k=dot(ax,p),q=cross(ax,p);return [p[0]*c+q[0]*s+ax[0]*k*(1-c),p[1]*c+q[1]*s+ax[1]*k*(1-c),p[2]*c+q[2]*s+ax[2]*k*(1-c)];};
      const heel=[S.x+d[0]*.20,S.y,S.z+d[1]*.20],high=[0,.95,0],w=fl.free;let at=heel;if(w){if(!fl.at){const r=rot([-d[0]*.20,.95,-d[1]*.20]);fl.at=[heel[0]+r[0]-fl.x,heel[1]+r[1]-fl.y,heel[2]+r[2]-fl.z];}at=[fl.x+fl.at[0],fl.y+fl.at[1],fl.z+fl.at[2]];}
      const pin=w?[S.x,S.y+high[1],S.z]:heel;pose.forEach(q=>{const [m,p]=q,r=rot(sub(p,pin));q[1]=add(at,r);q[0]=[...rot(m.slice(0,3)),...rot(m.slice(3,6)),...rot(m.slice(6,9))];});}
    M.heels=S.feet.map(f=>{const s=[S.d[0]*.10,S.d[1]*.10];return [f.x+s[0],f.y+.02,f.z+s[1]];});pose.forEach(([m,p],i)=>put(i,m,p));M.pose=pose;return M;
  }
  return Object.assign(M,{step,K});
}
