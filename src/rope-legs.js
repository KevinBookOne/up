'use strict';
// YOUR LEGS ON A ROPE (rope-ride.js; browser only): they hang, are drawn up, fly before you and brace themselves; and your trunk, for who looks down at himself. (The arms: rope-hang.js.)
// ropeLegs(layer) -> legs(r, camera, dt), each picture; r: the ride, or null. layer: that of the hands (combat.js), whose view is narrower than the game's: all is told in metres as the game's eye sees them, and set right by the group's scale. The limb itself: whole-arm.js.
function ropeLegs(layer){
  const V=THREE.Vector3,{sin,cos,sqrt,max,min,PI,abs}=Math,inv=new THREE.Quaternion(),turn=new THREE.Quaternion(),F=new V(),Rg=new V(),UP=new V(0,1,0),t=new V(),y=new V(),x=new V(),v=new V(),pole=new V(),M=new THREE.Matrix4();
  // The leg: thigh, knee, calf, the boot's shaft.
  const LEG=(s,a,l)=>{const b=s-l;return b<0?(.084-.022*min(1,s/l)**1.3)*sqrt(max(0,1-max(0,1-s/.07)**2)):b<.175?.060+.008*sin(b/.175*PI):.061-.010*min(1,(b-.18)/.2)+(b<.20?.004:0);};
  // The trunk: from between the legs up to the breast: wide and flat. (Who looks down at himself hangs there whole.)
  const BODY=(s,a)=>{const u=max(0,1-s/.12),w=.150+.022*min(1,s/.6),d=.104+.012*min(1,s/.6);const x=cos(a)/w,y=sin(a)/d;return sqrt(max(0,1-u*u)/(x*x+y*y));},trunk=wholeArm.limb(2,BODY,{sides:22,one:15,two:9,soft:.14}),low=new V(),mid=new V(),top=new V();
  const root=new THREE.Group(),legs=[0,1].map(()=>wholeArm.limb(1,LEG,{soft:.12})),boots=[0,1].map(()=>wholeArm.boot());root.visible=false;root.add(...legs.map(l=>l.mesh),...boots,trunk.mesh);layer.add(root);
  const feet=[0,1].map(i=>({f:{x:.05,v:0},u:{x:-.80,v:0},s:{x:i?.11:-.11,v:0}})),hip=new V(),knee=new V(),ank=new V(),toe=new V();
  let shown=false,after=0,clock=0;const pull=(q,to,k,c,dt)=>{for(let l=min(dt,.1);l>1e-6;){const h=min(l,1/120);l-=h;q.v+=((to-q.x)*k-q.v*c)*h;q.x+=q.v*h;}};
  function go(r,camera,dt=1/60){
    clock+=dt;after=r?.35:max(0,after-dt);if(!r&&after<=0){if(shown){shown=false;root.visible=false;}return;}
    if(!shown){shown=true;root.visible=true;for(const [i,q] of feet.entries()){q.f.x=.05;q.u.x=-.78;q.s.x=i?.11:-.11;q.f.v=q.u.v=q.s.v=0;}}
    camera.updateMatrixWorld();camera.getWorldQuaternion(inv).invert();turn.copy(inv).invert();const wide=wholeArm.wider(camera);root.scale.set(1/wide,1/wide,1);
    const speed=r?abs(r.h.v):0,k=min(1,speed/14),b=r?r.beat:0;if(r){F.set(...r.fwd);F.y=0;F.normalize();}else if(F.lengthSq()<.5)F.set(0,0,-1).applyQuaternion(turn).setY(0).normalize();Rg.crossVectors(F,UP);
    // ---------- the legs ----------
    // Hanging: they dangle. As it starts they trail; then the knees come up and they fly before you, one lower than the other; at the brake they swing forward; over ground they reach for it.
    {const fast=min(1,max(0,(speed-2)/7)),br=r?r.brake*min(1,speed/3):0,near=r&&r.foot>0?1:0,tuck=r&&r.h.slides?fast*(.62+.38*(br||0)):0,land=near*(1-.5*fast),o=r?r.o:[0,0,0],ahead=o[0]*F.x+o[2]*F.z,over=o[0]*Rg.x+o[2]*Rg.z,gone=!r,sees=camera.rotation.x<-.35;/* (only who looks down sees it) */trunk.mesh.visible=!gone&&sees;
      // (Its breast turns with the head and stays behind the eyes; its hips go with the legs. Always bent the same way: so its front stays in front.)
      if(r&&sees){const f=-.12-ahead*.35,at=(q,y,f,c)=>q.copy(UP).multiplyScalar(y).addScaledVector(F,f).addScaledVector(x,c).applyQuaternion(inv);x.crossVectors(UP,v.set(1,0,0).applyQuaternion(turn)).setY(0).normalize();trunk.set(at(low,-.835-.02*tuck,f,0),at(mid,-.47,f*.52,-.152),at(top,-.08,0,-.245));}
      for(const [i,q] of feet.entries()){const m=i?1:-1,w=sin(clock*(9+3*i)+i*2)*k*k*.035,to=[gone?.02:.04+.10*m*(1-tuck)+(.50+.07*m)*tuck+.16*br+ahead*1.5*(1-tuck*.6)+w,gone?-1.1:-.80+(.30-.05*m)*tuck+.12*br-.10*land+w*.6+.04*sin(b*.8+i),(.105+.025*tuck)*m-over*.35+w*.4];
        pull(q.f,to[0],62,6.4,dt);pull(q.u,to[1],78,8.5,dt);pull(q.s,to[2],70,7.5,dt);
        hip.copy(Rg).multiplyScalar(m*.095).addScaledVector(UP,-.70-.02*tuck).addScaledVector(F,-.10-ahead*.35);ank.copy(hip).addScaledVector(F,q.f.x).addScaledVector(UP,q.u.x+.02).addScaledVector(Rg,q.s.x-m*.095);
        v.subVectors(ank,hip);let D=v.length();const A=.43;if(D>.845){ank.copy(hip).addScaledVector(v,.845/D);v.subVectors(ank,hip);D=.845;}v.divideScalar(D);pole.copy(F).addScaledVector(UP,.55).addScaledVector(Rg,m*.22);pole.addScaledVector(v,-pole.dot(v)).normalize();knee.copy(hip).addScaledVector(v,D/2).addScaledVector(pole,sqrt(max(0,A*A-D*D/4)));
        // (The boot: across the shin, its toe up as the legs come forward.)
        toe.subVectors(ank,knee).normalize();x.copy(F).addScaledVector(Rg,m*.16);x.addScaledVector(toe,-x.dot(toe)*(.75+.2*tuck)).normalize();y.copy(toe).negate().addScaledVector(x,toe.dot(x)).normalize();t.crossVectors(y,x).negate();
        M.makeBasis(t.crossVectors(x,y).normalize(),y,v.copy(x).negate());boots[i].quaternion.setFromRotationMatrix(M).premultiply(inv);
        hip.applyQuaternion(inv);knee.applyQuaternion(inv);ank.applyQuaternion(inv);boots[i].position.copy(ank);legs[i].set(hip,knee,ank);}
    }
  }
  go.parts={root,trunk};return go;
}

// WHAT FLIES: sparks off the iron, and the dust that stands in the air as you rush through it: short bright strokes, drawn along the way they go past your eyes. ropeFlies(scene) -> {spark(P, to, n, hot), mote(P), step(dt), view(camera, dt)}: P {x,y,z}, to: which way, m/s.
function ropeFlies(scene){
  const N=190,{random,min,max,hypot}=Math,a=new Float32Array(N*12),b=new Float32Array(N*12),q=new Float32Array(N*8),c=new Float32Array(N*16),list=Array.from({length:N},()=>({on:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,t:0,T:1,hot:true,k:1})),g=new THREE.BufferGeometry(),idx=[];let next=0,last=null,live=0;
  for(let i=0;i<N;i++){idx.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);for(let j=0;j<4;j++){q[i*8+j*2]=j%2?1:-1;q[i*8+j*2+1]=j>1?1:0;}}for(const [n,x,s] of [['position',a,3],['tail',b,3],['q',q,2],['tint',c,4]])g.setAttribute(n,new THREE.BufferAttribute(x,s).setUsage(THREE.DynamicDrawUsage));g.setIndex(idx);
  const px={value:.002},mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{px},vertexShader:`attribute vec3 tail;attribute vec2 q;attribute vec4 tint;uniform float px;varying vec4 k;varying float u;void main(){vec4 A=viewMatrix*vec4(position,1.),B=viewMatrix*vec4(tail,1.);if(A.z>-.10){gl_Position=vec4(2.,2.,2.,1.);return;}if(B.z>-.08)B=mix(A,B,(A.z+.08)/(A.z-B.z));vec2 d=A.xy/-A.z-B.xy/-B.z;float l=length(d);d=l>1e-5?d/l:vec2(1.,0.);vec4 P=mix(A,B,q.y);float w=max(tint.w,px*-P.z);P.xy+=(vec2(-d.y,d.x)*q.x+d*(1.-2.*q.y)*.6)*w;k=vec4(tint.rgb,1.);u=q.y;gl_Position=projectionMatrix*P;}`,
    fragmentShader:'varying vec4 k;varying float u;void main(){gl_FragColor=vec4(k.rgb*(1.-.75*u),1.);}'}));mesh.frustumCulled=false;mesh.renderOrder=6;mesh.visible=false;scene.add(mesh);
  const put=(P,v,o)=>{const s=list[next];next=(next+1)%N;Object.assign(s,{on:true,x:P.x,y:P.y,z:P.z,vx:v[0],vy:v[1],vz:v[2],t:0,...o});};
  function spark(P,to,n=1,k=1){for(let i=0;i<n;i++){const r=()=>random()-.5,w=2.2+hypot(...to)*.14;/* (they have the speed of the iron they come from, and are thrown to all sides) */put({x:P.x+r()*.02,y:P.y-.01,z:P.z+r()*.02},[to[0]*(.72+.36*random())+r()*w,to[1]*(.72+.36*random())+r()*w+.5*random(),to[2]*(.72+.36*random())+r()*w],{hot:true,T:.14+.40*random()**1.5,k:k*(.6+.6*random())});}}
  const mote=P=>put(P,[0,-.05,0],{hot:false,T:1.1,k:.5+.5*random()});
  function step(dt){for(const s of list){if(!s.on)continue;s.t+=dt;if(s.t>=s.T){s.on=false;continue;}if(s.hot){const d=Math.exp(-dt*1.1);s.vx*=d;s.vz*=d;s.vy=s.vy*d-12*dt;}s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;}}
  function view(camera,dt){
    const e=camera.position,v=last&&dt>0?[(e.x-last[0])/dt,(e.y-last[1])/dt,(e.z-last[2])/dt]:[0,0,0];last=[e.x,e.y,e.z];if(hypot(...v)>40)v.fill(0);px.value=2*Math.tan(camera.fov*Math.PI/360)/720*.55;let n=0;
    for(const s of list){if(!s.on)continue;const u=s.t/s.T,T=s.hot?.012:.013,x=s.x-(s.vx-v[0])*T,y=s.y-(s.vy-v[1])*T,z=s.z-(s.vz-v[2])*T,far=hypot(s.x-e.x,s.y-e.y,s.z-e.z),k=s.hot?s.k*(1-u)**.6*min(1,max(0,far-.22)/.25)/* (none right before your eyes) */:s.k*.13*min(1,u*8)*min(1,max(0,far-.8)/1.4),w=s.hot?.0011*(1-.4*u):.0016,r=s.hot?[3.2*k,(2.3-1.5*u)*k,(1.1-1.0*u)*k]:[.95*k,.82*k,.66*k];
      for(let j=0;j<4;j++){const i=(n*4+j)*3,m=(n*4+j)*4;a[i]=s.x;a[i+1]=s.y;a[i+2]=s.z;b[i]=x;b[i+1]=y;b[i+2]=z;c[m]=r[0];c[m+1]=r[1];c[m+2]=r[2];c[m+3]=w;}n++;}
    live=n;mesh.visible=n>0;g.setDrawRange(0,n*6);if(n)for(const k of ['position','tail','tint'])g.attributes[k].needsUpdate=true;
  }
  return {spark,mote,step,view,mesh,get live(){return live;},clear(){for(const s of list)s.on=false;}};
}
