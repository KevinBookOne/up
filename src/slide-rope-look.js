'use strict';
// HOW THE SLIDE ROPE LOOKS (slide-rope.js; browser only but for slideRopeForm): two stages of old timber, a high post and a low one, stayed with iron to his rock; the hawser wound round both, bound with iron where it once broke; round the low post old sacking, for those who came too fast. One mesh, drawn at once. (Timber, iron, hemp: old-kit.js.)
// slideRopeForm(f, out): its triangles; f: slideRopeRules.form; out(x, y): how far his rock stands out there. slideRopeLook(scene, level, b, S): one of them in a level.
const slideRopeForm=(()=>{
  const K=oldKit,{S,X,Y,Z,TAU,add,sub,cross,unit,mul,hash,bag,rod,sweep,beam,dome,box,loop,turned,hawser,wood,iron}=K,{sin,cos,max,min,round,hypot,abs,PI}=Math,F=slideRopeRules,CLIPS=14,BONE={fixed:0,high:1,low:2,clip:3,count:3+CLIPS};
  function form(f,out=()=>0){
    const b=bag(),on=(bone,g)=>{b.bone=bone;g();b.bone=0;},R=F.ROPE,D=F.DEEP;
    f.ends.forEach((e,n)=>{
      const P=(a,y,z)=>[e.at[0]+e.s*a,e.at[1]+y,e.at[2]+z],A=v=>[v[0]*e.s,v[1],v[2]],[a0,a1]=e.run,seed=n*31+f.X|0,H=e.H,rockAt=(a,y)=>out(e.at[0]+e.s*a,e.at[1]+y)-e.at[2];
      if(f.deck){
        // Beams driven into him, their stays, a cross piece; his rock broken and wedged in round them.
        for(const [i,u] of F.beams(e).entries()){const w=.24+.2*hash(i,seed,2);beam(b,P(u,-.33,-1.9),P(u+.03,-.34,D+.22+.2*hash(i,seed,3)),.27,.36,Y,S.WOOD,wood(w),{torn:.30,seed:seed+i});beam(b,P(u,-2.75,min(-.2,rockAt(u,-2.75)-.30)),P(u,-.47,D-.72),.23,.25,Z,S.WOOD,wood(w+.25),{seed:seed+i+5});
          beam(b,P(u,-.33,D-.50),P(u,-.33,D-.32),.33,.42,Y,S.IRON,iron(.4,.65));for(const y of [-.20,-.46])dome(b,P(u+.17,y,D-.41),A([1,0,0]),.042,.035,S.DARK,iron(.4,.6));beam(b,P(u-.15,-.40,D-.84),P(u-.15,-.88,D-1.20),.05,.012,X,S.DARK,iron(.5,.6));
          for(let k=0;k<7;k++){const a=k/7*TAU+u,q=.27+.2*hash(k,i+seed,5),x=u+cos(a)*q,y=-.33+sin(a)*q,w1=rockAt(x,y),m=unit(A([cos(a)*.75,sin(a)*.75,.75])),x1=unit(cross([.3,1,.1],m));if(y>-.13)continue;box(b,P(x,y,w1-.05),x1,unit(cross(m,x1)),m,.26+.26*hash(k,i,1),.20+.22*hash(k,6,2),.30+.26*hash(k,i,3),S.ROCK,[hash(k,6,4),.8,.2,0],{chip:.22,bev:.05,seed:k+i*3+seed});}}
        beam(b,P(a0+.1,-.60,1.35),P(a1-.12,-.62,1.36),.17,.17,Y,S.WOOD,wood(.4),{torn:.25,seed:seed+4});
        // Boards: each its own length and height, a few split.
        const m=round((a1-a0)/.27);for(let i=0;i<m;i++){const x=a0+(i+.5)*(a1-a0)/m,h=hash(i,seed,1),g=hash(i,seed,6),w=(a1-a0)/m,z0=-.6-.2*g,z1=D-.02-.26*h*h;beam(b,P(x+(g-.5)*.02,-.041+(hash(i,1,seed)-.5)*.007,z0),P(x+(h-.5)*.035,-.041+(hash(i,2,seed)-.5)*.007,z1),w-.020,.076,Y,S.WOOD,wood(hash(i,7,seed),.42),{torn:.05+.16*g,seed:seed+20+i});for(const z of [.35+.1*g,D-.55-.1*h])for(const k of [-.06,.06])dome(b,P(x+k,-.001,z),Y,.017,.013,S.DARK,iron(.4,.8),5);}
        // An iron strap along the outer edge.
        for(const z of [D-.60])beam(b,P(a0-.02,.006,z),P(a1+.02,.004,z),.075,.014,Y,S.IRON,iron(.5,.75));
      }
      const post=()=>{
        // The post: squared timber, iron shoes, its head split under an iron cap; the notch is worn by the rope.
        beam(b,P(0,f.deck?-.62:-.7,R),P(0,H+.20,R),.28,.28,Z,S.WOOD,wood(.62-.2*n),{torn:.03,seed:seed+9});for(const [y,h] of [[.02,.13],[H*.52,.09],[H-.62,.10]])if(!(e.low&&y>.9&&y<2.0))beam(b,P(0,y,R),P(0,y+h,R),.312,.312,Z,S.IRON,iron(.45,.6));
        turned(b,P(0,H+.17,R),Y,[[.215,0,1],[.225,.012],[.225,.05,1],[.13,.10],[0,.12,1]],14,S.IRON,iron(.5,.5),{wob:.05,seed});for(const m of [-1,1])for(const y of [.085,H*.52+.045])if(!(e.low&&y>.9&&y<2))dome(b,P(0,y,R+m*.157),[0,0,m],.034,.03,S.DARK,iron(.4,.6),6);
        // The hawser: six turns round it, one over the other, its end hangs down and has come apart.
        for(let k=0;k<6;k++){const y=H-.02-.062*k+(k?0:.01),l=[];for(let j=0;j<=18;j++){const a=j/18*TAU,c=max(abs(cos(a)),abs(sin(a)));l.push(P(cos(a)*.182/c**.72,y-.062*j/18+.006*sin(a*2+k),R+sin(a)*.182/c**.72));}rod(b,l,.032,7,S.ROPE,[.35+.1*(k%2),1,0,0],{caps:false});}
        {const l=[];for(let j=0;j<=9;j++){const u=j/9;l.push(P(-.05-.05*sin(u*3)-.12*u,H-.36-.95*u,R+.19+.05*sin(u*4.2)));}rod(b,l,u=>.030-.004*u,7,S.ROPE,[.4,1,0,0]);const c=l[9];for(let k=0;k<6;k++){const a=k*1.05,s=.16+.12*hash(k,seed,4);rod(b,[c,add(c,[cos(a)*.03,-s*.5,sin(a)*.03]),add(c,[cos(a)*.065,-s,sin(a)*.055])],u=>.009*(1-.75*u),4,S.ROPE,[.5,1,0,0],{caps:false});}loop(b,add(l[8],[0,-.0,0]),X,Z,.034,.034,.010,S.DARK,iron(.4),9,4);}
        // Stays: an iron rod up to his rock behind it, a timber down to the end of the stage.
        const back=max(a0+.25,-1.35),wy=H+.55,wz=rockAt(back,wy);rod(b,[P(-.12,H-.50,R),P((back-.12)/2,(H-.5+wy)/2-.05,(R+wz)/2),P(back,wy,wz-.25)],.021,7,S.DARK,iron(.5,.7));loop(b,P(back*.93,wy-.03,wz+.10),A([0,0,1]),Y,.07,.07,.018,S.DARK,iron(.4,.6),10,5);turned(b,P(back,wy,wz-.06),Z,[[.13,0,1],[.13,.04,1],[.05,.06],[.05,.10,1],[0,.10,1]],9,S.IRON,iron(.4,.7));
        if(f.deck){beam(b,P(-.10,H*.60,R),P(a0+.18,-.02,R+.02),.15,.17,Z,S.WOOD,wood(.35),{seed:seed+3});beam(b,P(-.10,H*.60-.12,R),P(-.10,H*.60+.14,R),.33,.18,Z,S.IRON,iron(.5,.6));}
        if(e.low){
          // Old sacking, wound and bound: whoever comes too fast strikes this.
          turned(b,P(.03,.98,R),Y,[[.17,0,1],[.215,.03],[.235,.22],[.222,.34],[.245,.52],[.232,.70],[.242,.90],[.20,1.03],[.16,1.06,1]],18,S.CLOTH,[.4,1,.3,0],{wob:.16,seed:seed+2});for(const y of [1.10,1.34,1.36,1.63,1.90,1.92]){const l=[];for(let j=0;j<=16;j++){const a=j/16*TAU,q=.238+.010*sin(a*3+y*9);l.push(P(.03+cos(a)*q,y+.015*sin(a+y*5),R+sin(a)*q));}rod(b,l,.013,5,S.ROPE,[.4,1,0,0],{caps:false});}
          for(const [a,y,l] of [[.6,1.02,.34],[2.4,1.30,.24],[5.2,1.0,.28]]){const c=P(.03+cos(a)*.24,y,R+sin(a)*.24),o=A([cos(a),0,sin(a)]);sweep(b,[c,add(add(c,Y,-l*.5),o,.035),add(add(c,Y,-l),o,.02)],[[-.07,-.004],[.07,-.004],[.07,.004],[-.07,.004]],o,S.CLOTH,[.4,1,.3,0],{torn:.12,seed:seed+y*10|0});}
        }
      };
      on(n?BONE.low:BONE.high,post);
    });
    // On the hawser: iron bands where it was mended (z: along it); on some a strip of old cloth, so that one saw the rope.
    f.clips.slice(0,CLIPS).forEach((s,i)=>on(BONE.clip+i,()=>{
      const l=.10+.05*hash(i,3,1);turned(b,[0,0,-l],Z,[[.030,0,1],[.041,.004],[.041,l*2-.004],[.030,l*2,1]],11,S.IRON,iron(.45,.8),{wob:.05,seed:i});for(const z of [-l*.6,l*.6]){turned(b,[0,0,z-.014],Z,[[.040,0,1],[.049,0,1],[.049,.028,1],[.040,.028,1]],11,S.DARK,iron(.4,.6));dome(b,[0,-.047,z],[0,-1,0],.016,.018,S.DARK,iron(.4),6);}
      if(i%2===1){const L=.20+.20*hash(i,5,2),w=.022+.012*hash(i,6,2),t=[.4,1,i%4===1?.9:.3,0];for(const m of [0,1]){const l1=[],len=L*(m?.62:1);for(let j=0;j<=6;j++){const u=j/6;l1.push([m?.03:-.02,-.034-len*u,(m?.05:-.02)+.05*sin(u*4+i)*u-.03*u]);}sweep(b,l1,[[-w,-.003],[w,-.003],[w*.9,.003],[-w*.9,.003]],Z,S.CLOTH,t,{torn:.16,seed:i+m*7});}loop(b,[0,0,.01],X,Y,.040,.040,.013,S.CLOTH,t,10,5);}
    }));
    hawser(b,BONE.count,0);return b;
  }
  return Object.assign(form,{BONE,CLIPS});
})();

// ==================== one of them, each picture ====================
function slideRopeLook(scene,level,b,S){
  const R=tautRules,F=b.f,{BONE,CLIPS}=slideRopeForm,{sin,cos,exp,min,max,abs}=Math,V3=THREE.Vector3,M4=THREE.Matrix4,form=slideRopeForm(F,(x,y)=>b.out(x,y,14)),skin=oldKit.skin({bones:BONE.count,ropes:1,thick:slideRopeRules.THICK,name:'slide rope'}),own=skin.uniforms(),M=own.bones.value,hung=skin.hang(scene,level,skin.geometry(form),own);
  const base=new M4().makeBasis(new V3(...b.X),new V3(0,1,0),new V3(...b.Z)).setPosition(...b.at),A=new M4(),T=new M4(),inv=new M4(),x=new V3(),y=new V3(),z=new V3(),eye=new V3(),rags=F.clips.map(()=>({a:0,v:0}));
  let near=.5,clock=0;
  function view(camera,dt,part,on){
    if(level.world&&(!part||!part.e||!on)){hung.put(null);return;}A.copy(base);if(part)A.premultiply(part.back);
    const r=b.rope,ride=S.ride&&S.ride.q===b?S.ride:null,lean=[b.lean[0],b.lean[1]];
    // (Each post leans to the rope as it is loaded, about its foot; the rope's ends go with it.)
    const ends=[r.A,r.B].map((P,i)=>{const e=F.ends[i],a=lean[i]*-e.s,H=e.H;M[i?BONE.low:BONE.high].makeTranslation(e.at[0],e.at[1],e.at[2]).multiply(T.makeRotationZ(a)).multiply(inv.makeTranslation(-e.at[0],-e.at[1],-e.at[2]));return [P[0]-sin(a)*H,P[1]-(1-cos(a))*H,P[2]];});
    own.ra.value[0].set(...ends[0],max(.003,min(.997,r.c0)));own.rb.value[0].set(...ends[1],r.k);own.rw.value[0].set(...r.w,1+(r.dip||0));/* (over 1: how much it gives under the iron, m) */
    // Where one is near it: there it is drawn finely.
    eye.copy(camera.position).applyMatrix4(inv.copy(A).invert());const E=[eye.x,eye.y,eye.z];let c=near,d=1e9;for(let k=0;k<=24;k++){const u=k/24,q=R.far(R.shape(r,u),E);if(q<d){d=q;c=u;}}for(let s=1/24;s*r.D>.05;s/=2)for(const u of [c-s,c+s]){if(u<0||u>1)continue;const q=R.far(R.shape(r,u),E);if(q<d){d=q;c=u;}}near=c;own.ce.value[0]=ride?max(.001,min(.999,r.c0)):c;
    // What is bound to it goes with it; the cloth swings after it.
    for(let i=0;i<min(CLIPS,F.clips.length);i++){const u=F.clips[i]/r.D,P=R.shape(r,u),a=R.shape(r,max(0,u-.12/r.D)),e=R.shape(r,min(1,u+.12/r.D)),g=rags[i];z.set(e[0]-a[0],e[1]-a[1],e[2]-a[2]).normalize();x.set(0,1,0).cross(z).normalize();const by=ride?Math.abs(ride.h.c-u)*r.D:9,push=by<1.6?ride.h.v*.9*(1-by/1.6):0;g.v+=((-g.a*30-g.v*2.2)+push*14+(r.wv[2]+r.wv[0])*6+1.3*sin(clock*2.1+i*2))*dt;g.a=max(-1.9,min(1.9,g.a+g.v*dt));
      y.crossVectors(z,x);const lift=by<2?1.45*R.ease(2,.9,by)*(i%4===1?1:-1):0;/* (the iron throws it up before you: never into your face) */M[BONE.clip+i].makeBasis(x,y,z).multiply(T.makeRotationZ(i%2?g.a*.6*(1-abs(lift)/1.45)+lift:0)).setPosition(...P);}
    clock+=dt;hung.put(A);
  }
  return {view,skin,mesh:hung.mesh,own,triangles:form.I.length/3,corners:form.P.length/3};
}
if(typeof module!=='undefined')module.exports={slideRopeForm};
