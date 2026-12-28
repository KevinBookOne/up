'use strict';
// The drill of the tutorial's last part: an old mining machine on tracks. In front three toothed rollers on a turning head, at
// its back a big round dynamo with a lever and a lamp. drillArt: how it starts, runs and dies down, its shape, where each
// part of it is (pure, Node-tested); drillMachine: the meshes, the crumbs and dust, its light and sounds.
// Its own frame: x: forward, 0 at the tip; y: up, 0 at the floor; z: to the right, 0 in the middle.
const drillArt=(()=>{
  const {sin,cos,min,max,abs,exp,hypot,atan2,PI}=Math,P=drillPlace,clamp=x=>min(1,max(0,x)),ease=x=>x*x*(3-2*x);
  // HY: the height of the head's axis. RISE, FALL: s from still to full power and back. TURN, SPIN: rad/s of the head and of
  // the rollers on it. LAMP: s the lamp stays amber after a pull.
  const HY=1.5,RISE=1.3,FALL=2.1,TURN=2.1,SPIN=2.3,LAMP=1.2,DY=P.dynamo(0).y-P.Y;
  // The parts that move, each by a matrix of its own. (The plates of the tracks: -1, along track().)
  const BODY=0,FRAME=1,HEAD=2,ROLL=3,CRANK=6,ROTOR=7,FLAP=8,REAR=9,FORE=10,BONES=11;
  const AXLE={rear:-3.95,fore:-1.78,y:.4,r:.335},FLAT=AXLE.fore-AXLE.rear,LOOP=2*FLAT+2*PI*AXLE.r,PLATES=20,HINGE=[-2.72,2.34,.3];
  // A roller's axis, from the middle of its foot to the tip of the head: [x, metres from the head's axis].
  const FOOT=[-.98,.6],NOSE=[-.1,.03],AX=[NOSE[0]-FOOT[0],NOSE[1]-FOOT[1]];

  // ---------- how it runs ----------
  // power 0..1; kick: what a pull stirs up, gone within a second; turn, spin: how far the head and the dynamo have turned;
  // lever: the dynamo's lever (to: where it swings); since: s since it was started or stopped; amber: s left.
  const state=()=>({t:0,run:0,power:0,kick:0,turn:0,spin:0,lever:0,swing:0,to:0,pulls:0,on:false,since:9,amber:0});
  // It catches with two stumbles and dies with three.
  const power=(r,on)=>clamp(on?ease(r)+.16*sin(r*PI*4)*(1-r):ease(r)*(.82+.18*cos((1-r)*PI*6)));
  // o: running; pull: good hits so far (1, 2, 3; 0 after a miss). What happened, in the answer: start, stop, cough (which pull).
  function tick(s,dt,o={}){
    const e={start:false,stop:false,cough:0},n=o.pull||0;s.t+=dt;s.since+=dt;s.amber=max(0,s.amber-dt);
    if(n>s.pulls){e.cough=n;s.kick=.45+.15*min(3,n);s.to+=2*PI/3;s.amber=LAMP;}else if(n<s.pulls)s.amber=0;
    s.pulls=n;
    if(!!o.running!==s.on){s.on=!s.on;s.since=0;e.start=s.on;e.stop=!s.on;}
    s.run=clamp(s.run+(s.on?dt/RISE:-dt/FALL));s.power=power(s.run,s.on);s.kick*=exp(-dt*4);if(s.kick<.004)s.kick=0;
    s.turn+=TURN*s.power*dt;s.spin+=(16*s.power+15*s.kick)*dt;
    for(let k=dt;k>1e-6;k-=1/240){const h=min(k,1/240);s.swing+=((s.to-s.lever)*420-s.swing*26)*h;s.lever+=s.swing*h;}
    if(abs(s.to-s.lever)<1e-3&&abs(s.swing)<1e-2){s.lever=s.to;s.swing=0;}
    return e;
  }
  // The lamp at the dynamo: green while it runs, amber while it coughs, starts and dies, red blinking while it stands.
  function lamp(s){
    if(s.on&&s.run>.85)return [.2,1.75,.42];
    if(s.on||s.run>.12||s.amber>0){const k=.75+.5*(sin(s.t*31)>0);return [2.3*k,1.25*k,.12*k];}
    const k=.45+1.05*ease(clamp(.5+1.6*sin(s.t*5.2)));return [2.4*k,.16*k,.09*k];
  }
  // The head lamps, 0..1: a third of the light while it stands.
  const shine=s=>max(.32+.03*sin(s.t*2.1)*sin(s.t*13),s.power*(.94+.06*sin(s.t*47)),s.kick*.8*(sin(s.t*60)>-.3));

  // ---------- where its parts are ----------
  // u: metres along a track, from above its rear wheel forward: the place and the direction there.
  function track(u){
    const {rear,fore,y,r}=AXLE;u=(u%LOOP+LOOP)%LOOP;
    if(u<FLAT)return {x:rear+u,y:y+r,tx:1,ty:0};u-=FLAT;
    if(u<PI*r){const a=u/r;return {x:fore+r*sin(a),y:y+r*cos(a),tx:cos(a),ty:-sin(a)};}u-=PI*r;
    if(u<FLAT)return {x:fore-u,y:y-r,tx:-1,ty:0};u-=FLAT;
    const a=u/r;return {x:rear-r*sin(a),y:y-r*cos(a),tx:-cos(a),ty:sin(a)};
  }
  // The matrices of the parts, their tip at front.
  const V=THREE.Vector3,Q=new THREE.Quaternion(),X=new V(1,0,0),ZZ=new V(0,0,1),A=new THREE.Matrix4(),one=new V(1,1,1),at=new V(),back=new THREE.Matrix4();
  const about=(m,x,y,z,axis,a)=>m.multiply(A.compose(at.set(x,y,z),Q.setFromAxisAngle(axis,a),one)).multiply(back.makeTranslation(-x,-y,-z));
  const ROLLS=[0,1,2].map(i=>{const a=i*2*PI/3+PI/2;return {a,foot:new V(FOOT[0],HY+FOOT[1]*sin(a),FOOT[1]*cos(a)),dir:new V(AX[0],AX[1]*sin(a),AX[1]*cos(a)).normalize()};});
  function matrices(s,front,out=Array.from({length:BONES},()=>new THREE.Matrix4())){
    const {t}=s,w=s.power,k=s.kick,j=.006*w+.011*k,wild=.5+.5*sin(t*2.3)*sin(t*3.7);
    // The rock pushes back: a fast shiver, slow heaves, the nose up and down. Dead, it has sunk down a little.
    const jx=j*sin(t*83)-.014*w*wild,jy=j*sin(t*71+1)+.006*w*sin(t*9.1)-.012*(1-w),jz=j*.7*sin(t*97+2);
    const b=out[BODY].makeTranslation(front+jx,P.Y+jy,P.Z+jz);about(b,-2.9,.4,0,ZZ,.0045*w*sin(t*6.3)+.004*k*sin(t*44));about(b,-2.9,.4,0,X,.005*w*sin(t*7.7+1)+.006*k*sin(t*38));
    out[FRAME].makeTranslation(front,P.Y,P.Z);
    about(out[HEAD].copy(b),0,HY,0,X,s.turn);
    ROLLS.forEach((r,i)=>about(out[ROLL+i].copy(out[HEAD]),r.foot.x,r.foot.y,r.foot.z,r.dir,-SPIN*s.turn-i));
    about(out[CRANK].copy(b),0,DY,0,X,-s.lever);about(out[ROTOR].copy(b),0,DY,0,X,-s.spin);
    about(out[FLAP].copy(b),...HINGE,ZZ,clamp(.75*w*(1+.3*sin(t*49))+1.1*k)*.95);
    for(const [i,x] of [[REAR,AXLE.rear],[FORE,AXLE.fore]])about(out[i].copy(out[FRAME]),x,AXLE.y,0,ZZ,-front/AXLE.r);
    return out;
  }

  // ---------- its shape ----------
  // Triangles: pos, nrm, tint: three numbers each; how: [part, paint (0: none, 1: worn paint), gloss, glow (1 lamp, 2 head
  // lamps, 3 exhaust, 4 coils; a track's plate: its place on it)]; uv: where on the worn paint and rust.
  function model(){
    const pos=[],nrm=[],tint=[],how=[],uv=[],m=new THREE.Matrix4(),n=new THREE.Matrix3(),v=new V(),a=new V(),b=new V(),c=new V();
    function put(g,bone,color,{paint=0,gloss=.3,glow=0,flat=false,m:M=null}={}){
      if(M)g.applyMatrix4(M);const p=g.attributes.position,q=g.attributes.normal,I=g.index?g.index.array:Array.from({length:p.count},(_,i)=>i);
      for(let i=0;i<I.length;i+=3){
        a.fromBufferAttribute(p,I[i]);b.fromBufferAttribute(p,I[i+1]);c.fromBufferAttribute(p,I[i+2]);
        const f=b.clone().sub(a).cross(c.clone().sub(a));if(f.lengthSq()<1e-12)continue;f.normalize();
        const X=abs(f.x),Y=abs(f.y),Z=abs(f.z);
        for(let k=0;k<3;k++){const w=[a,b,c][k];pos.push(w.x,w.y,w.z);uv.push(...X>Y&&X>Z?[w.z+w.x*.3,w.y]:Y>Z?[w.x,w.z+3]:[w.x+7,w.y]);if(flat||!q)nrm.push(f.x,f.y,f.z);else{v.fromBufferAttribute(q,I[i+k]);nrm.push(v.x,v.y,v.z);}tint.push(...color);how.push(bone,paint,gloss,glow);}
      }
      g.dispose();
    }
    const box=(w,h,d,x,y,z,rx=0,ry=0,rz=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(rx||ry||rz)g.applyMatrix4(m.makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));return g.translate(x,y,z);};
    // The same on both sides.
    const both=(f)=>{for(const s of [-1,1])f(s);};
    // A round bar along x (or up: y; or across: z), r0 at its rear or lower end.
    const bar=(r0,r1,l,x,y,z,k=10,axis='x',open=false)=>{const g=new THREE.CylinderGeometry(r1,r0,l,k,1,open);if(axis==='x')g.rotateZ(-PI/2);if(axis==='z')g.rotateX(PI/2);return g.translate(x,y,z);};
    // A ring round (y, z), from x0 to x1, from r0 out to r1.
    const ring=(r0,r1,x0,x1,y,z,k=20)=>{const g=new THREE.LatheGeometry([[r0,x0],[r1,x0],[r1,x1],[r0,x1],[r0,x0]].map(q=>new THREE.Vector2(...q)),k);return g.rotateZ(-PI/2).translate(0,y,z);};
    // A bar of any section [[z, y], ...] (counter-clockwise, seen from behind: z to the right), from x0 to x1; its rear end shrunk by k.
    function prism(l,x0,x1,k=1,cy=0){
      const g=new THREE.BufferGeometry(),q=[],e=l.length,w=(i,x)=>{const s=x===x0?k:1;return [x,cy+(l[i][1]-cy)*s,l[i][0]*s];},tri=(...t)=>{for(const r of t)q.push(...r);};
      for(let i=0;i<e;i++){const j=(i+1)%e;tri(w(i,x0),w(j,x1),w(j,x0));tri(w(i,x0),w(i,x1),w(j,x1));if(i>1){tri(w(0,x0),w(i-1,x0),w(i,x0));tri(w(0,x1),w(i,x1),w(i-1,x1));}}
      g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));return g;
    }
    const hose=(l,r,k=9,s=6)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(q=>new V(...q))),k,r,s);
    // A tooth on a surface: a blunt pyramid at p along d, w wide, h high, its foot turned to e.
    function tooth(p,d,e,w,h,bone,color,tip,o={}){
      const s=d.clone().cross(e).normalize(),f=(x,y,z)=>[p.x+e.x*x+s.x*y+d.x*z,p.y+e.y*x+s.y*y+d.y*z,p.z+e.z*x+s.z*y+d.z*z],l=[[-1,-1],[1,-1],[1,1],[-1,1]],k=.36,q=[],t=[];
      for(let i=0;i<4;i++){const [x0,y0]=l[i],[x1,y1]=l[(i+1)%4],A0=f(x0*w/2,y0*w/2,-.02),B0=f(x1*w/2,y1*w/2,-.02),C0=f(x1*w*k/2,y1*w*k/2,h),D0=f(x0*w*k/2,y0*w*k/2,h);q.push(...A0,...B0,...C0,...A0,...C0,...D0);if(i>1)t.push(...f(l[0][0]*w*k/2,l[0][1]*w*k/2,h),...f(l[i-1][0]*w*k/2,l[i-1][1]*w*k/2,h),...f(x0*w*k/2,y0*w*k/2,h));}
      for(const [r,c] of [[q,color],[t,tip]]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(r,3));put(g,bone,c,{flat:true,gloss:.7,...o});}
    }
    // Tones kept apart at 270 rows: near-black hollows, dark steel, paler worn edges, orange plates (the rifle's).
    const BLACK=[.03,.032,.037],DARK=[.095,.105,.125],STEEL=[.17,.185,.215],PALE=[.4,.43,.47],BARE=[.62,.66,.7],ORANGE=[.66,.27,.075],RUST=[.27,.13,.06],COPPER=[.62,.29,.12],RUBBER=[.055,.055,.06],SAND=[.82,.72,.42];
    const painted={paint:1,gloss:.18};

    // ----- the head: three rollers in the arms of a hub, a toothed ring round it -----
    put(bar(.6,.5,.42,-1.2,HY,0,12),HEAD,DARK);
    put(ring(.81,.99,-1.5,-1.36,HY,0,20),HEAD,STEEL,{gloss:.4,flat:true});
    // Its rear is striped, so that you see it go round from far behind.
    for(let i=0;i<20;i++){const a=i/20*2*PI,b=(i+1)/20*2*PI,w=(g,q)=>[-1.505,HY+q*sin(g),q*cos(g)],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...w(a,.8),...w(a,1),...w(b,1),...w(a,.8),...w(b,1),...w(b,.8)],3));put(g,HEAD,i%2?BLACK:ORANGE,i%2?{gloss:0}:painted);}
    for(let i=0;i<13;i++){const g=i/13*2*PI,d=new V(0,sin(g),cos(g));tooth(new V(-1.43,HY+d.y*.975,d.z*.975),d,new V(1,0,0),.22,.17,HEAD,PALE,BARE);}
    ROLLS.forEach((r,i)=>{
      const out=new V(0,sin(r.a),cos(r.a)),side=new V(0,cos(r.a),-sin(r.a)),turn=new THREE.Matrix4().makeRotationX(-(r.a-PI/2));
      // The arm that carries it, over its foot; seen from behind these three go round.
      put(box(.5,.17,.46,-1.14,.86,0).applyMatrix4(turn).translate(0,HY,0),HEAD,ORANGE,painted);put(box(.3,.12,.34,-.93,.95,0,0,0,-.5).applyMatrix4(turn).translate(0,HY,0),HEAD,ORANGE,painted);
      both(s=>put(box(.5,.035,.035,-1.14,.945,s*.225).applyMatrix4(turn).translate(0,HY,0),HEAD,BARE,{gloss:.7}));
      put(box(.12,.5,.32,-1.48,.62,0).applyMatrix4(turn).translate(0,HY,0),HEAD,ORANGE,painted);both(s=>put(box(.03,.4,.035,-1.545,.62,s*.15).applyMatrix4(turn).translate(0,HY,0),HEAD,BARE,{gloss:.7}));
      // The roller: a blunt cone in steps, a row of teeth on each, set between those of the row before.
      const L=hypot(...AX),R=u=>max(.06,(FOOT[1]+(NOSE[1]-FOOT[1])*u)*.9),up=new THREE.Matrix4().compose(r.foot,new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),r.dir),one);
      const cone=new THREE.LatheGeometry([[0,-.02],[R(.06)*.8,-.02],[R(.06),.05*L],[R(.3),.3*L],[R(.33)*.86,.33*L],[R(.6),.6*L],[R(.63)*.84,.63*L],[R(1)+.02,L*.97],[0,L*1.0]].map(q=>new THREE.Vector2(...q)),12);
      put(cone,ROLL+i,STEEL,{flat:true,gloss:.5,m:up});
      const e1=side.clone(),e2=r.dir.clone().cross(e1).normalize();
      for(const [u,k,w,h] of [[.15,9,.2,.15],[.45,7,.17,.135],[.76,5,.125,.1]])for(let j=0;j<k;j++){
        const g=(j+(u>.4&&u<.5?.5:0))/k*2*PI,d=e1.clone().multiplyScalar(cos(g)).addScaledVector(e2,sin(g)),n=d.clone().addScaledVector(r.dir,.42).normalize(),p=r.foot.clone().addScaledVector(r.dir,u*L).addScaledVector(d,R(u)-.012),e=r.dir.clone().addScaledVector(n,-r.dir.dot(n)).normalize();
        tooth(p,n,e,w,h,ROLL+i,PALE,BARE,{gloss:.9});}
    });

    // ----- the tracks -----
    both(s=>{
      const z=s*.9;
      for(let i=0;i<PLATES;i++){const u=i/PLATES*LOOP;put(box(.285,.05,.44,0,.02,z),-1,STEEL,{glow:u,gloss:.45});put(box(.055,.045,.44,-.05,.06,z),-1,PALE,{glow:u,gloss:.6});}
      put(box(FLAT,.36,.3,(AXLE.rear+AXLE.fore)/2,AXLE.y,z),FRAME,DARK);put(box(FLAT-.5,.1,.06,(AXLE.rear+AXLE.fore)/2,AXLE.y+.02,z+s*.17),FRAME,STEEL);
      for(const [b,x] of [[REAR,AXLE.rear],[FORE,AXLE.fore]]){put(bar(.29,.29,.34,x,AXLE.y,z,10,'z'),b,DARK,{flat:true});put(bar(.11,.09,.4,x,AXLE.y,z,8,'z'),b,PALE,{gloss:.6});
        for(let i=0;i<5;i++){const g=i/5*2*PI;put(box(.07,.07,.37,x+.19*cos(g),AXLE.y+.19*sin(g),z,0,0,g),b,STEEL);}}
      for(let i=0;i<4;i++)put(bar(.13,.13,.36,AXLE.rear+.5+i*.4,.22,z,8,'z'),FRAME,STEEL,{flat:true});
      // The mudguard over it, bent down behind, its edge worn bare.
      put(box(2.55,.05,.5,-2.78,.86,s*.88),BODY,ORANGE,painted);put(box(.3,.05,.5,-4.15,.79,s*.88,0,0,.5),BODY,ORANGE,painted);
      put(box(2.5,.13,.04,-2.75,.8,s*1.115),BODY,ORANGE,painted);put(box(2.5,.028,.045,-2.75,.878,s*1.118),BODY,BARE,{gloss:.7});put(box(.03,.04,.5,-4.285,.72,s*.88),BODY,BARE,{gloss:.7});
    });

    // ----- the hull: dark steel, orange plates on its sides, slots, worn edges -----
    const hull=[[-.6,.5],[.6,.5],[.6,1.4],[.38,1.66],[-.38,1.66],[-.6,1.4]];
    put(prism(hull,-3.5,-1.86),BODY,STEEL,{flat:true});put(prism(hull,-3.66,-3.5,.9,1.1),BODY,DARK,{flat:true});
    put(bar(.6,.5,.4,-1.68,HY,0,12),BODY,DARK,{flat:true});
    both(s=>{
      put(box(.78,.42,.05,-3.05,1.16,s*.615),BODY,ORANGE,painted);put(box(.62,.42,.05,-2.21,1.16,s*.615),BODY,ORANGE,painted);
      for(const [x,w] of [[-3.05,.78],[-2.21,.62]]){put(box(w,.03,.03,x,1.37,s*.635),BODY,BARE,{gloss:.7});for(const i of [-1,1])put(box(.045,.045,.03,x+i*(w/2-.06),1.29,s*.645),BODY,PALE,{gloss:.6});}
      for(let i=0;i<4;i++)put(box(.42,.04,.02,-2.21,1.02+i*.075,s*.645),BODY,BLACK,{gloss:0});
      // Sloping plates to the roof, and their edges.
      put(box(1.5,.27,.035,-2.7,1.545,s*.5,-s*.7),BODY,ORANGE,painted);put(box(1.62,.03,.03,-2.68,1.668,s*.385),BODY,BARE,{gloss:.7});put(box(1.62,.03,.03,-2.68,1.41,s*.605),BODY,PALE,{gloss:.6});
      // The rams that press the head into the rock.
      put(bar(.08,.08,.6,-2.12,1.52,s*.74,8),BODY,DARK);put(bar(.045,.045,.4,-1.68,1.52,s*.72,7),BODY,BARE,{gloss:1});put(box(.1,.14,.34,-1.6,1.52,s*.62),BODY,STEEL);
      // The head lamps on their arms, clear of the ring.
      put(box(.055,.86,.055,-2.0,1.98,s*.62,-s*.52),BODY,DARK);put(bar(.1,.17,.2,-1.94,2.42,s*.87,10),BODY,ORANGE,painted);put(ring(.13,.18,-1.86,-1.82,2.42,s*.87,10),BODY,PALE,{gloss:.6});put(bar(.14,.14,.02,-1.845,2.42,s*.87,10),BODY,[.1,.09,.07],{glow:2});
    });
    // A grille over the radiator, the exhaust with its lid; on the mudguards a tank with bands and a box of tools.
    put(box(.8,.05,.4,-2.35,1.68,-.1),BODY,DARK);for(let i=0;i<6;i++)put(box(.05,.03,.36,-2.68+i*.13,1.715,-.1),BODY,i%2?BLACK:PALE);
    put(bar(.17,.17,.9,-2.95,1.06,-.88,10),BODY,ORANGE,painted);for(const x of [-3.25,-2.65])put(ring(.165,.185,x-.025,x+.025,1.06,-.88,10),BODY,PALE,{gloss:.6});for(const x of [-3.43,-2.47])put(bar(x<-3?.09:.17,x<-3?.17:.09,.06,x,1.06,-.88,10),BODY,STEEL);
    put(box(.7,.24,.32,-3.0,1.0,.88),BODY,STEEL);put(box(.72,.03,.34,-3.0,1.13,.88),BODY,PALE,{gloss:.5});for(const x of [-3.2,-2.8])put(box(.05,.08,.02,x,1.08,1.05),BODY,BARE,{gloss:.7});
    {const [x,y,z]=HINGE;put(bar(.12,.12,.3,x+.09,1.86,z,9,'y'),BODY,RUST,{gloss:.1});for(const h of [1.72,2.01])put(bar(.135,.135,.035,x+.09,h,z,9,'y'),BODY,PALE,{gloss:.4});put(bar(.07,.07,.32,x+.09,y-.18,z,8,'y',true),BODY,DARK);
      put(ring(0,.068,0,.02,0,0,8),BODY,BLACK,{glow:3,m:new THREE.Matrix4().makeRotationZ(PI/2).setPosition(x+.09,y-.04,z)});put(box(.21,.022,.17,x+.1,y,z),FLAP,PALE,{gloss:.4});}

    // ----- the dynamo at its back -----
    put(bar(.49,.49,.46,-3.86,DY,0,16),BODY,DARK);for(const x of [-3.96,-3.84,-3.72])put(ring(.48,.54,x-.022,x+.022,DY,0,16),BODY,STEEL,{flat:true});
    put(box(.4,.2,.8,-3.86,.68,0),BODY,DARK);both(s=>put(box(.44,.34,.12,-3.86,.8,s*.36),BODY,STEEL));
    // Its face: an orange rim with bolts, copper coils that turn in it, the hub.
    put(ring(.41,.57,-4.16,-4.02,DY,0,18),BODY,ORANGE,{...painted,flat:true});for(const w of [.4,.55])put(ring(w,w+.03,-4.175,-4.15,DY,0,18),BODY,BARE,{gloss:.8,flat:true});
    for(let i=0;i<8;i++){const g=(i+.5)/8*2*PI;put(bar(.03,.03,.05,-4.18,DY+.49*sin(g),.49*cos(g),5),BODY,DARK,{gloss:.7});}
    put(bar(.41,.41,.03,-4.06,DY,0,14),BODY,BLACK,{gloss:0});
    for(let i=0;i<7;i++){const q=new THREE.Matrix4().makeRotationX(i/7*2*PI);put(box(.07,.18,.14,-4.1,.28,0).applyMatrix4(q).translate(0,DY,0),ROTOR,COPPER,{gloss:.7,glow:4});}
    put(bar(.17,.19,.14,-4.14,DY,0,10),ROTOR,STEEL,{gloss:.5});
    // The lever: a third of a turn for each pull. Its grip is the brightest thing on the machine.
    put(bar(.085,.1,.12,-4.25,DY,0,8),CRANK,BARE,{gloss:.8});put(box(.05,.48,.09,-4.29,DY+.22,0),CRANK,PALE,{gloss:.6});
    put(bar(.055,.055,.4,-4.34,DY+.47,0,8,'z'),CRANK,SAND,{gloss:.3});both(s=>put(bar(.068,.068,.035,-4.34,DY+.47,s*.2,8,'z'),CRANK,DARK));
    // The lamp over it, in its cage.
    put(box(.3,.05,.32,-4.02,1.87,0),BODY,STEEL);put(box(.34,.08,.08,-3.72,1.8,0,0,0,.35),BODY,DARK);put(bar(.115,.1,.2,-4.02,1.99,0,9,'y'),BODY,[.05,.05,.05],{glow:1});put(bar(.135,.12,.05,-4.02,2.11,0,9,'y'),BODY,DARK);
    for(let i=0;i<4;i++){const g=(i+.5)/4*2*PI;put(box(.022,.24,.022,-4.02+.13*cos(g),1.99,.13*sin(g)),BODY,DARK);}
    // Cables from the dynamo into the hull, hoses to the rams, a step with a warning edge between the tracks.
    both(s=>{put(hose([[-3.92,1.3,s*.44],[-4.0,1.24,s*.68],[-3.86,1.3,s*.84],[-3.6,1.42,s*.8],[-3.4,1.44,s*.58]],.045,8),BODY,s>0?RUBBER:RUST,{gloss:.15});
      put(hose([[-3.25,1.5,s*.5],[-3.05,1.63,s*.66],[-2.7,1.62,s*.76],[-2.38,1.53,s*.75]],.034,7,5),BODY,RUBBER,{gloss:.15});put(bar(.05,.05,.09,-2.4,1.53,s*.75,6),BODY,PALE,{gloss:.6});});
    put(box(.62,.06,1.24,-4.02,.5,0),BODY,DARK);for(let i=0;i<9;i++)put(box(.05,.09,1.24/9,-4.345,.5,(i-4)*1.24/9),BODY,i%2?BLACK:ORANGE,i%2?{gloss:0}:painted);
    both(s=>put(box(.5,.07,.07,-3.9,.4,s*.5),BODY,DARK));
    return {n:pos.length/3,pos,nrm,tint,how,uv};
  }
  return {HY,DY,RISE,FALL,TURN,BODY,FRAME,HEAD,ROLL,CRANK,ROTOR,FLAP,BONES,AXLE,FLAT,LOOP,HINGE,state,power,tick,lamp,shine,track,matrices,model};
})();

// ---------- the machine in the world ----------
// scene; look: the place's {U, common, lightsGLSL}. All of it is in group, which stays where it is; it has to be seen once before the
// play starts (its shaders). light, and lights[1], the small one at the dynamo: for the rock and all else around.
function drillMachine(scene,look){
  const A=drillArt,P=drillPlace,V=THREE.Vector3,{sin,cos,min,max,hypot,random,sqrt,exp,PI}=Math;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const s=A.state(),bones=A.matrices(s,P.PRE),group=new THREE.Group(),R=(a,b)=>a+(b-a)*random();let front=P.PRE,ear=null;
  const glows=Array.from({length:5},()=>new V()),lampAt=new V();
  const light={at:[0,0,0],colour:[0,0,0],reach:9.5},lamp={at:[0,0,0],colour:[0,0,0],reach:4.6};
  // ----- the machine: one mesh; its parts are moved in the shader -----
  const M=A.model(),g=new THREE.BufferGeometry();
  for(const [k,a,n] of [['position',M.pos,3],['normal',M.nrm,3],['tint',M.tint,3],['how',M.how,4],['uv',M.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
  const own={bones:{value:bones},roll:{value:front},glows:{value:glows},lampAt:{value:lampAt},lampOn:{value:new V()},heat:{value:0},boom:look.U.boom||{value:new THREE.Vector4(0,-500,0,0)}};
  const f=v=>v.toFixed(5),{rear,fore,y,r}=A.AXLE;
  const body=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...look.U,...own},
    vertexShader:`uniform mat4 bones[${A.BONES}];uniform float roll;uniform vec3 glows[5];attribute vec3 tint;attribute vec4 how;varying vec3 p,n,q,c,e;varying vec2 m,u;
      void main(){
        u=uv;q=position;c=tint;m=how.yz;vec3 l=position,k=normal;mat4 B;
        if(how.x<0.){// a plate of a track: drillArt.track
          float u=mod(how.w+roll,${f(A.LOOP)}),a;vec2 at,d;e=vec3(0.);B=bones[${A.FRAME}];
          if(u<${f(A.FLAT)}){at=vec2(${f(rear)}+u,${f(y+r)});d=vec2(1.,0.);}
          else if(u<${f(A.FLAT+PI*r)}){a=(u-${f(A.FLAT)})/${f(r)};at=vec2(${f(fore)},${f(y)})+${f(r)}*vec2(sin(a),cos(a));d=vec2(cos(a),-sin(a));}
          else if(u<${f(2*A.FLAT+PI*r)}){at=vec2(${f(fore+A.FLAT+PI*r)}-u,${f(y-r)});d=vec2(-1.,0.);}
          else{a=(u-${f(2*A.FLAT+PI*r)})/${f(r)};at=vec2(${f(rear)},${f(y)})-${f(r)}*vec2(sin(a),cos(a));d=vec2(-cos(a),sin(a));}
          vec2 o=vec2(-d.y,d.x);l=vec3(at+d*position.x+o*position.y,position.z);k=vec3(d*normal.x+o*normal.y,normal.z);q.x+=how.w;q.y+=.3;
        }else{B=bones[int(how.x+.5)];e=glows[int(how.w+.5)];}
        vec4 w=B*vec4(l,1.);p=w.xyz;n=mat3(B)*k;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:look.common+look.lightsGLSL+`uniform vec4 boom;uniform vec3 lampAt,lampOn;uniform float heat;varying vec3 p,n,q,c,e;varying vec2 m,u;
      void main(){
        vec3 N=normalize(n),E=normalize(cameraPosition-p),R=reflect(-E,N);float g=tex(u*.9).r,h=tex(u*2.3+.4).g,rust=smoothstep(.5,.74,tex(u*.41+.2).g*.7+g*.3);
        // Paint, chipped down to steel and rust; stone dust on what faces up, dirt low down.
        float chip=m.x*smoothstep(.56,.62,tex(u*.75+.1).r*.62+h*.42);
        vec3 a=c*(.7+.6*g);a=mix(a,vec3(.26,.125,.06)*(.6+.8*h),rust*mix(.5,.35,m.x));a=mix(a,vec3(.17,.17,.18)*(.6+.8*h),chip);
        a=mix(a,vec3(.33,.3,.25),smoothstep(.45,1.,N.y)*(.2+.35*g));a*=mix(.5,1.,smoothstep(0.,.9,q.y));
        vec3 l=mix(vec3(.24,.26,.29),vec3(.46,.48,.5),N.y*.5+.5)+lamps(p,N),s=vec3(0.);float k=m.y*(1.-.6*rust)*(1.-chip*.5);
        for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float r=length(d);if(r<lampCol[i].w*1.2)s+=lampCol[i].rgb*(1.-r/(lampCol[i].w*1.2))*pow(max(dot(R,d/r),0.),18.);}
        // Its own lamp on its back, the glow of the rock under its teeth, a blast.
        vec3 d=lampAt-p;float r=length(d);l+=lampOn*max(0.,1.-r/2.6)*max(0.,1.-r/2.6)*(.25+.75*max(0.,dot(N,d/r)));
        l+=vec3(1.5,.75,.3)*heat*smoothstep(-.95,-.25,q.x)*step(q.x,.1);
        d=boom.xyz-p;r=length(d);l+=vec3(3.,1.7,.7)*boom.w*max(0.,1.-r/16.)*(.35+.65*max(0.,dot(N,d/r)));
        gl_FragColor=vec4(haze(a*l+s*k*.8+pow(1.-max(dot(N,E),0.),3.)*.09*(l+.3),p)+e,1.);}`}));
  body.frustumCulled=false;group.add(body);

  // ----- crumbs of rock off the head: thrown back past the machine, they bounce, lie and shrink away -----
  const N=64,rock=new THREE.IcosahedronGeometry(1,0),tint=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);
  {const p=rock.attributes.position,k=new Map();for(let i=0;i<p.count;i++){const q=[0,1,2].map(j=>p.array[i*3+j].toFixed(2)).join();if(!k.has(q))k.set(q,.62+random()*.6);const w=k.get(q);p.setXYZ(i,p.getX(i)*w,p.getY(i)*w,p.getZ(i)*w);}rock.computeVertexNormals();}
  rock.setAttribute('tint',tint);
  const stones=new THREE.InstancedMesh(rock,new THREE.ShaderMaterial({uniforms:look.U,
    vertexShader:'attribute vec3 tint;varying vec3 p,n,c;void main(){vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;n=mat3(instanceMatrix)*normal;c=tint;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:look.common+look.lightsGLSL+'varying vec3 p,n,c;void main(){vec3 N=normalize(n);gl_FragColor=vec4(haze(c*(mix(vec3(.25),vec3(.5),N.y*.5+.5)+lamps(p,N)),p),1.);}'}),N);
  stones.instanceMatrix.setUsage(THREE.DynamicDrawUsage);stones.frustumCulled=false;group.add(stones);
  const bits=Array.from({length:N},()=>({t:9,life:0,p:new V(),v:new V(),q:new THREE.Quaternion(),w:new V(),s:0,rest:false}));let nb=0;
  function crumb(o={}){
    const i=nb++%N,b=bits[i],a=R(-.35*PI,1.35*PI),r=R(1.02,1.3),v=o.v||1;
    b.p.set(front+R(-.75,-.15),P.Y+A.HY+sin(a)*r,P.Z+cos(a)*r);b.v.set(o.ahead?R(1,5):-R(1.2,4.2)*v,sin(a)*R(.2,1.6)+R(0,1.2),cos(a)*R(.2,1.6));
    b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(24);b.s=.035+random()**2*.11;b.t=0;b.life=R(1.6,3.2);b.rest=false;
    const k=R(.6,1.1);tint.setXYZ(i,.6*k,.54*k,.43*k);tint.needsUpdate=true;
  }
  // ----- dust, smoke and sparks: one set of points; what shines covers nothing; each a little nearer than it is, so that no wall cuts it -----
  const D=150,dp=new Float32Array(D*3).fill(-900),dc=new Float32Array(D*4),ds=new Float32Array(D),puffs=Array.from({length:D},()=>({t:9,life:1,v:new V(),s:1,a:0,grow:1,fire:false})),dg=new THREE.BufferGeometry();let np=0;
  for(const [k,a,n] of [['position',dp,3],['tint',dc,4],['size',ds,1]])dg.setAttribute(k,new THREE.BufferAttribute(a,n).setUsage(THREE.DynamicDrawUsage));
  const dust=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:look.U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:'uniform float fine;attribute vec4 tint;attribute float size;varying vec4 c;void main(){c=tint;vec4 e=viewMatrix*vec4(position,1.),f=projectionMatrix*vec4(e.xy,min(-.05,e.z+size*.6),1.);gl_Position=projectionMatrix*e;gl_Position.z=f.z/f.w*gl_Position.w;gl_PointSize=fine*min(120.,max(1.4,193.*size/max(.4,-e.z)));if(c.a>=0.)c.a*=smoothstep(.4,1.8,-e.z);}',
    fragmentShader:'varying vec4 c;void main(){if(c.a<0.){gl_FragColor=vec4(c.rgb,0.);return;}vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.||c.a<.01)discard;float a=c.a*(1.-r)*(1.-r*.4);gl_FragColor=vec4(c.rgb*(1.08-.15*q.y)*a,a);}'}));
  dust.frustumCulled=false;dust.renderOrder=3;group.add(dust);
  function puff(x,y,z,vx,vy,vz,o){
    const i=np++%D,q=puffs[i];dp[i*3]=x;dp[i*3+1]=y;dp[i*3+2]=z;q.v.set(vx,vy,vz);q.t=0;q.life=o.life*R(.7,1.3);q.s=o.size*R(.7,1.3);q.a=o.alpha||0;q.grow=o.grow??1.2;q.fire=!!o.fire;
    const k=R(.85,1.15);dc[i*4]=o.c[0]*k;dc[i*4+1]=o.c[1]*k;dc[i*4+2]=o.c[2]*k;
  }
  const cloud=(k=1,c=[.86,.75,.56])=>{const a=random()*2*PI,r=R(.6,1.45);puff(front+R(-.7,.1),P.Y+A.HY+sin(a)*r,P.Z+cos(a)*r,-R(.8,3.4)*k,sin(a)*.4+.25,cos(a)*.4,{life:1.4,size:.52,alpha:.46,c,grow:1.6});};
  const smoke=(k,dark=.13)=>puff(front+A.HINGE[0]+.1,P.Y+A.HINGE[1],P.Z+A.HINGE[2],-R(.2,.7),R(.7,1.4)*k,R(-.1,.15),{life:1.1,size:.15,alpha:.34*k,c:[dark,dark,dark*1.05],grow:2.6});
  const spark=()=>{const a=random()*2*PI,r=R(.35,1.05);puff(front-.1-.5*r,P.Y+A.HY+sin(a)*r,P.Z+cos(a)*r,-R(1,5),sin(a)*R(1,3.5)+R(0,1),cos(a)*R(1,3.5),{life:.4,size:.03,c:random()<.4?[1.6,1.2,.6]:[1.5,.65,.15],fire:true,grow:0});};

  // ----- what glows: the head lamps' beams in the dust, haloes; and the dark under the machine -----
  const G=[],K=[],C=[];// position; [kind, along or side, strength]; which: glows' number
  const beam=(x,y,z,l,r)=>{const k=12,at=(i,e)=>[x+l*e,y+(.13+r*e)*sin(i/k*2*PI)-.1*e,z+(.13+r*e)*cos(i/k*2*PI)];
    for(let i=0;i<k;i++)for(const [a,e] of [[i,0],[i+1,0],[i+1,1],[i,0],[i+1,1],[i,1]]){G.push(...at(a,e));K.push(0,e,(a/k)*2*PI);C.push(2);}};
  const halo=(x,y,z,w,i)=>{for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){G.push(x,y,z);K.push(w,a,b);C.push(i);}};
  for(const z of [-.86,.86]){beam(-1.82,2.42,z,2.7,.62);halo(-1.8,2.42,z,.55,2);}halo(-4.06,1.99,0,.5,1);halo(-4.12,A.DY,0,.62,4);
  const hg=new THREE.BufferGeometry();for(const [k,a,n] of [['position',G,3],['kind',K,3],['which',C,1]])hg.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
  const halos=new THREE.Mesh(hg,new THREE.ShaderMaterial({uniforms:own,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:`uniform mat4 bones[${A.BONES}];uniform vec3 glows[5];attribute vec3 kind;attribute float which;varying vec3 k,c;varying float a;void main(){vec4 w=bones[0]*vec4(position,1.);c=glows[int(which+.5)];k=kind;a=1.;
      if(kind.x>0.){vec4 e=viewMatrix*w;e.xy+=kind.yz*kind.x;e.z+=.12;gl_Position=projectionMatrix*e;}
      else{vec3 n=mat3(bones[0])*vec3(-.2,sin(kind.z),cos(kind.z));a=abs(dot(normalize(n),normalize(cameraPosition-w.xyz)));gl_Position=projectionMatrix*viewMatrix*w;}}`,
    fragmentShader:'varying vec3 k,c;varying float a;void main(){float f=k.x>0.?pow(max(0.,1.-length(k.yz)),2.2)*.36:a*a*(1.-k.y)*(1.-k.y)*.15;gl_FragColor=vec4(c*f,1.);}'}));
  halos.frustumCulled=false;halos.renderOrder=4;group.add(halos);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(5.4,3.3).rotateX(-PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;void main(){vec2 d=max(vec2(0.),abs(u)-vec2(.74,.55))/vec2(.26,.45);gl_FragColor=vec4(0.,0.,0.,.72*pow(max(0.,1.-length(d)),1.6));}'}));
  shadow.frustumCulled=false;shadow.renderOrder=1;group.add(shadow);
  scene.add(group);

  // ---------- drawn ----------
  const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),sc=new V(),ax=new V();
  function place(){
    A.matrices(s,front,bones);own.roll.value=front;
    const l=A.lamp(s),h=A.shine(s);glows[1].fromArray(l);glows[2].set(1.9,1.6,1.15).multiplyScalar(h);glows[3].set(.9,.3,.06).multiplyScalar(max(s.power*.7,s.kick));glows[4].set(.55,.3,.1).multiplyScalar(max(s.power*(.8+.2*sin(s.t*33)),s.kick*1.3));
    own.heat.value=+eats()*s.power*(.3+.15*sin(s.t*23)*sin(s.t*31));lampAt.set(front-4.3,P.Y+2.03,P.Z);
    light.at[0]=front-2.2;light.at[1]=P.Y+2.45;light.at[2]=P.Z;light.colour[0]=1.85*h;light.colour[1]=1.55*h;light.colour[2]=1.2*h;
    lamp.at[0]=front-4.65;lamp.at[1]=P.Y+2.05;lamp.at[2]=P.Z;const c=s.on&&s.run>.85?.2:.38;for(let i=0;i<3;i++)lamp.colour[i]=l[i]*c;own.lampOn.value.fromArray(lamp.colour).multiplyScalar(1.5);
    shadow.position.set(front-2.6,P.Y+.09,P.Z);
  }
  // (Once it is through there is nothing left to eat, and the crumbs fly out into the open.)
  const eats=()=>front<P.END-.05;
  let owe=[0,0,0,0];
  // Emits n(i) a second of the i-th kind.
  const flow=(i,rate,dt,f)=>{owe[i]+=rate*dt;while(owe[i]>=1){owe[i]--;f();}};
  function fly(dt){
    const w=s.power,near=w>.05&&eats()?w:0;flow(0,26*near,dt,crumb);flow(1,40*near,dt,()=>cloud());flow(2,75*near*near,dt,spark);flow(3,w>.05?9*w:0,dt,()=>smoke(1));
    for(let i=0;i<N;i++){
      const b=bits[i];if(b.t>=b.life){m4.makeScale(0,0,0);stones.setMatrixAt(i,m4);continue;}
      b.t+=dt;
      if(!b.rest){
        b.v.y-=13*dt;b.p.addScaledVector(b.v,dt);const l=b.w.length();if(l>.01)b.q.premultiply(q4.setFromAxisAngle(ax.copy(b.w).divideScalar(l),l*dt));
        // The hole the drill has made, and the floor. (Beside the machine there is room for them.)
        const y=b.p.y-P.Y-1.55,z=b.p.z-P.Z,r=hypot(y,z),top=P.BORE-.08;
        if(r>top&&b.p.x<P.END){const u=y/r,v=z/r,h=b.v.y*u+b.v.z*v;b.p.y-=u*(r-top);b.p.z-=v*(r-top);if(h>0){b.v.y-=1.4*h*u;b.v.z-=1.4*h*v;}}
        if(b.p.y<P.Y+.05){b.p.y=P.Y+.05;if(b.v.y<0)b.v.y*=-.3;b.v.x*=.55;b.v.z*=.55;b.w.multiplyScalar(.5);if(b.v.lengthSq()<.35)b.rest=true;}
        if(b.p.x>front+.5&&eats()){b.p.x=front+.5;b.v.x=0;}
      }
      stones.setMatrixAt(i,m4.compose(b.p,b.q,sc.setScalar(b.s*min(1,(b.life-b.t)/.4))));
    }
    stones.instanceMatrix.needsUpdate=true;
    for(let i=0;i<D;i++){
      const q=puffs[i];if(q.t>=q.life){ds[i]=0;dp[i*3+1]=-900;continue;}
      q.t+=dt;const u=min(1,q.t/q.life);if(q.fire)q.v.y-=9*dt;else q.v.multiplyScalar(exp(-dt*1.3));
      for(let k=0;k<3;k++)dp[i*3+k]+=q.v.getComponent(k)*dt;
      ds[i]=q.s*(1+q.grow*sqrt(u));dc[i*4+3]=q.fire?-1:q.a*min(1,u*6)*(1-u);if(q.fire&&u>.6)ds[i]*=.5;
    }
    for(const k of ['position','tint','size'])dg.attributes[k].needsUpdate=true;
  }
  // What is heard: ear: you (x, y, z, yaw).
  function hear(e){
    if(!ear)return;
    const dx=front-2.4-ear.x,dy=P.Y+1.3-(ear.y+1.5),dz=P.Z-ear.z,d=max(0,hypot(max(0,Math.abs(dx)-2),dy,dz)-.6),pan=typeof creatureEar!=='undefined'?creatureEar.pan(dx,dz,ear.yaw||0,d+2):0;
    say('drillEngine',max(s.power,s.kick*.45*(s.kick>.05)),d,pan,+eats());if(e.start)say('drillStart',d);if(e.stop)say('drillStop',d);
  }
  // Each step of the game. o: front; running; pull: good hits so far (1..3, 0: none or a miss); ear: you, then it is heard too.
  function step(dt,o={}){
    if(o.front!==undefined)front=o.front;ear=o.ear||null;
    const e=A.tick(s,dt,o);
    if(e.cough){for(let i=0;i<5+3*e.cough;i++)smoke(1.1,.07);}
    if(e.stop)for(let i=0;i<10;i++)smoke(.8,.06);
    fly(dt);place();if(dt>0)hear(e);return e;
  }
  // At a given moment, for stills: run 0..1, t: s.
  function set(o){Object.assign(s,A.state(),{t:o.t||0,run:o.run||0,power:min(1,max(0,o.run||0)),on:(o.run||0)>0});s.turn=A.TURN*s.power*s.t;s.spin=16*s.power*s.t;if(o.front!==undefined)front=o.front;place();}
  // The last rock gives way: it falls out in front, and the moon shines on its dust.
  function through(){for(let i=0;i<40;i++)crumb({ahead:random()<.7});for(let i=0;i<26;i++)cloud(random()<.5?-1.2:1,[.50,.63,.90]);if(ear)say('drillThrough',max(0,hypot(front-ear.x,P.Z-ear.z)-2));}
  function reset(){Object.assign(s,A.state());front=P.PRE;for(const b of bits)b.t=9;for(const q of puffs)q.t=9;owe=[0,0,0,0];say('drillEngine',0);fly(0);place();}
  reset();say('drillReady');
  const stats={triangles:M.n/3+N*20+G.length/9+2,calls:5};
  return {group,set,step,through,reset,light,lights:[light,lamp],stats,state:s,bones,crumbs:()=>bits.filter(b=>b.t<b.life).map(b=>b.p),get power(){return s.power;}};
}
