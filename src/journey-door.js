'use strict';
// THE DOOR AT THE END OF A CLIMB (?level=journey; browser only): the opening itself is in the rock (journey-rock.js); here what is in it: it is dark inside, and far in a warm light burns. Over it an old beam reaches out past the ledge, and from it hangs a lantern:
// from below the ledge hides the door, but the lantern one sees; it swings as he walks.
// journeyDoors(scene, walls, world) -> {view(camera, wall or null, body, dt)}: the door of the wall one is on, told in the frame one is in. world: his (full-room.js: level.world), for its light.
const journeyDoors=(scene,walls,world)=>{
  const V3=THREE.Vector3,D=journeyRock.DOOR,time={value:0},group=new THREE.Group();group.visible=false;scene.add(group);
  // Looked into: a passage some 13 m long behind a sheet that stands 2.6 m in; the light at its end warms its walls.
  const IN=2.6,wide=D.w*2+.8,high=D.h+.6,eye={value:new V3()},pane=new THREE.Mesh(new THREE.PlaneGeometry(wide,high).translate(0,high/2-.25,0),new THREE.ShaderMaterial({uniforms:{eye,time},side:THREE.DoubleSide,vertexShader:'varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 eye;uniform float time;varying vec3 q;
      float lump(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float s=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,k>>2),w=mix(1.-f,f,o);s+=w.x*w.y*w.z*fract(sin(dot(i+o,vec3(12.9,78.2,37.7)))*43758.5);}return s;}
      void main(){float top=${(D.h-D.w).toFixed(2)};if((q.y>top?length(vec2(q.x,q.y-top)):abs(q.x))>${(D.w+.12).toFixed(2)})discard;vec3 d=normalize(q-eye);float s=max(.05,-d.z),L=13.,t=L/s;
      // Where the look meets the round wall of the passage, its floor, or its end.
      vec2 o2=q.xy-vec2(0.,1.45),e2=d.xy;float A=max(1e-6,dot(e2,e2)),B=dot(o2,e2),C=dot(o2,o2)-2.6,h=B*B-A*C;t=min(t,h>0.?max(0.,(-B+sqrt(h))/A):0.);if(d.y<-1e-4)t=min(t,max(0.,-q.y/d.y));vec3 p=q+d*t,lamp=vec3(.1,1.35,-L+2.);
      float r=distance(p,lamp),e=length(cross(lamp-q,d)),burn=.95+.05*sin(time*7.)*sin(time*3.1+1.);vec3 warm=vec3(1.,.56,.22);
      vec3 c=vec3(.010,.007,.005)+warm*burn*(1.1/(1.+r*r*.42))*(.45+.8*lump(p*vec3(1.6,1.6,1.1)))+vec3(1.,.66,.32)*burn*(1.15*exp(-e*e*3.2)+.34*exp(-e*1.15));
      gl_FragColor=vec4(c,1.);}`}));
  pane.position.z=-IN;group.add(pane);

  // ---------- the beam and the lantern ----------
  // OUT: how far the lantern hangs before the door's face (from there it is in sight from below: work of numbers), UP: how high the beam is over the floor.
  const OUT=6.6,UP=4.5,DROP=1.5,U=world.world.U,mats=[],parts=[];
  const box=(w,h,d,x,y,z,c,rx=0,ry=0,rz=0)=>{const g=new THREE.BoxGeometry(w,h,d).toNonIndexed();g.applyMatrix4(new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(1,1,1)));const n=g.attributes.position.count,k=new Float32Array(n*3);for(let i=0;i<n;i++)k.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(k,3));return g;};
  const join=l=>{const g=new THREE.BufferGeometry();for(const k of ['position','normal','color']){const a=new Float32Array(l.reduce((s,q)=>s+q.attributes[k].array.length,0));let o=0;for(const q of l){a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length;}g.setAttribute(k,new THREE.BufferAttribute(a,3));}return g;};
  // Lit by his world (sun or moon, sky) and by the lantern itself.
  const sun={value:new V3()},lampAt={value:new V3()},wood=new THREE.ShaderMaterial({uniforms:{sun,lampAt,time,sunCol:U.sunCol,skyCol:U.skyCol},vertexShader:'attribute vec3 color;varying vec3 n,c,w,o;void main(){n=mat3(modelMatrix)*normal;c=color;o=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:`uniform vec3 sun,lampAt,sunCol,skyCol;varying vec3 n,c,w,o;void main(){vec3 N=normalize(n),l=lampAt-w;float d=length(l),g=.75+.5*fract(sin(dot(floor(o*vec3(24.,24.,3.)),vec3(12.9,78.2,37.7)))*43758.5);
      vec3 a=c*g*(skyCol*(.75+.35*N.y)+sunCol*max(0.,dot(N,sun))*.7+vec3(1.,.55,.20)*2.2*(.35+.65*max(0.,dot(N,l/d)))/(1.+d*d*.8));gl_FragColor=vec4(pow(a/(a+.62)*1.25,vec3(.80)),1.);}`});
  const W=[.24,.155,.09],W2=[.19,.12,.07],I=[.10,.09,.085];
  const beam=new THREE.Mesh(join([box(.26,.30,OUT+2.6,0,0,(OUT-2.2)/2,W,-.035),box(.20,.22,3.4,0,-.98,1.5,W2,-.62),box(.34,.12,.34,0,.17,OUT-.2,I),box(.32,.36,.16,0,.0,OUT-1.6,I)]),wood);beam.position.set(0,UP,0);group.add(beam);
  const hang=new THREE.Group();hang.position.set(0,UP+.14,OUT-.2);group.add(hang);
  const R=.30,H=.62,Y=-DROP,lantern=y=>join([box(.72,.08,.72,0,y-H/2,0,I),box(.80,.09,.80,0,y+H/2,0,I),box(.52,.12,.52,0,y+H/2+.10,0,I),box(.24,.14,.24,0,y+H/2+.22,0,I),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z])=>box(.07,H,.07,x*R,y,z*R,I)),...[0,1,2,3].map(k=>box(k&1?.03:.6,.035,k&1?.6:.03,k===1?R:k===3?-R:0,y,k===0?R:k===2?-R:0,I))]);
  hang.add(new THREE.Mesh(join([box(.045,DROP-.5,.045,0,-(DROP-.5)/2,0,I),lantern(Y)]),wood));
  const fire=new THREE.ShaderMaterial({uniforms:{time},vertexShader:'varying vec3 o;void main(){o=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float time;varying vec3 o;void main(){float r=length(o*vec3(1.6,1.15,1.6)-vec3(0.,-.05,0.));gl_FragColor=vec4(mix(vec3(1.,.93,.70),vec3(.98,.50,.13),smoothstep(.10,.62,r))*(.96+.04*sin(time*6.)*sin(time*2.3)),1.);}'}),glass=new THREE.BoxGeometry(R*1.9,H*.94,R*1.9);
  const flame=new THREE.Mesh(glass,fire);flame.position.y=Y;hang.add(flame);
  // Its glow: soft, and from afar never smaller than a star.
  const glow=(k)=>{const size={value:1},much={value:1},m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{size,much,time},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:'uniform float size;varying vec2 u;void main(){u=position.xy;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*size;v.xyz*=1.-.9/max(1.2,length(v.xyz));gl_Position=projectionMatrix*v;}',
    fragmentShader:'uniform float much,time;varying vec2 u;void main(){float r=length(u);if(r>1.)discard;float e=(1.-r)*(1.-r),g=e*exp(-r*r*5.)*.42+exp(-r*r*70.)*.5;gl_FragColor=vec4(vec3(1.,.60,.27)*g*much*(.96+.04*sin(time*5.)),1.);}'}));m.frustumCulled=false;m.renderOrder=30;m.userData={size,much};return m;};
  const star=glow(),inner=glow();star.position.y=Y;hang.add(star);inner.position.set(0,1.45,.4);group.add(inner);
  // By night (q.lamps: how strong) a small lantern stands on each ledge, too: one sees the next rest from the last, and it lights the rock. All of them shine as his own lamps do (night.js: tech.lights).
  const small=new THREE.Group(),stands=[],mine=[],shine=world.giant.tech&&world.giant.tech.lights,light=(q,a,s,r)=>{if(shine)/* (first of all: he takes the eight nearest, and his large ones are always near) */{const l=[q.part,a.map(v=>v/10),[1,.56,.24],0,r];shine.unshift(l);mine.push({q,l,s,at:a});}};scene.add(small);small.visible=false;
  for(let i=0;i<5;i++){const g=new THREE.Group(),b=new THREE.Mesh(lantern(H/2+.05),wood),f=new THREE.Mesh(glass,fire),k=glow();f.position.y=k.position.y=H/2+.05;g.scale.setScalar(.62);g.add(b,f,k);g.userData=k.userData;small.add(g);stands.push(g);}
  const where=(q,l)=>{const S=journeyRock.at(q),s=l.w+.35,a=S.place(l.u+s,l.v+.35,.45);a[1]=l.v+.03;return a;};
  for(const q of walls){const S=journeyRock.at(q);if(!S.door)continue;const {u,v}=q.door,w=S.door.out+OUT-.2;light(q,[q.n[0]*w+q.s[0]*u,v+UP-DROP+.1,q.n[1]*w+q.s[1]*u],.22,3.6);if(q.lamps)for(const l of q.ledges.slice(0,-1)){const a=where(q,l);light(q,[a[0]+q.n[0]*.7,a[1]+.8,a[2]+q.n[1]*.7],q.lamps,3.4);}}
  const at=new V3(),m=new THREE.Matrix4(),q3=new V3(),swing={x:0,z:0,vx:0,vz:0};
  return {group,OUT,UP,DROP,view(camera,q,body,dt){
    // (They shine only when one is near: from afar and in flight he looks as ever.)
    {const o=body.S.at,e=camera.position;for(const m of mine){const near=body.S.here===body.part(m.q.part)?1-journeyRock.ease(110,210,Math.hypot(m.at[0]-o.x-e.x,m.at[1]-o.y-e.y,m.at[2]-o.z-e.z)):0;m.l[3]+=(m.s*near-m.l[3])*(1-Math.exp(-dt*3));}}
    time.value=(time.value+dt)%1000;const S=q&&journeyRock.at(q),on=!!(S&&S.door&&body.S.here===body.part(q.part));group.visible=on;if(!on){small.visible=false;return;}
    const wind=!!q.door.ring;pane.visible=inner.visible=!wind;beam.position.y=wind?UP+2.2:UP;hang.position.y=beam.position.y+.14;
    const {u,v}=q.door,w=S.door.out,o=body.S.at,[nx,nz]=q.n;group.position.set(nx*w+q.s[0]*u-o.x,v-o.y,nz*w+q.s[1]*u-o.z);group.rotation.y=Math.atan2(nx,nz);
    // It swings with what his steps do.
    const c=body.carry(),ax=c[0]*q.s[0]+c[2]*q.s[1],az=c[0]*nx+c[2]*nz,n=Math.max(1,Math.ceil(dt/.02));for(let i=0;i<n;i++){const h=dt/n;swing.vx+=(-6.2*swing.x-.5*swing.vx+ax*.05)*h;swing.vz+=(-6.2*swing.z-.5*swing.vz+az*.05)*h;swing.x=Math.max(-.9,Math.min(.9,swing.x+swing.vx*h));swing.z=Math.max(-.9,Math.min(.9,swing.z+swing.vz*h));}
    hang.rotation.set(-swing.z-.03*Math.sin(time.value*1.3),0,swing.x+.03*Math.sin(time.value*1.7));group.updateMatrixWorld(true);
    camera.updateMatrixWorld();at.setFromMatrixPosition(camera.matrixWorld);eye.value.copy(at).applyMatrix4(m.copy(pane.matrixWorld).invert());
    lampAt.value.setFromMatrixPosition(flame.matrixWorld);sun.value.copy(U.sun.value).transformDirection(m.copy(world.cubes.U.here.value).invert());
    small.visible=!!q.lamps;if(q.lamps)stands.forEach((g,i)=>{const l=q.ledges[i];g.visible=i<q.ledges.length-1;if(!g.visible)return;const a=where(q,l);g.position.set(a[0]-o.x,a[1]-o.y,a[2]-o.z);g.rotation.y=Math.atan2(nx,nz)+.5;const e=at.distanceTo(g.position);g.userData.size.value=1.3+e*.06;g.userData.much.value=.6+Math.min(.8,e*.02);});
    const d=at.distanceTo(lampAt.value);star.userData.size.value=1.7+d*.085;star.userData.much.value=.75+Math.min(1.1,d*.022);inner.userData.size.value=2.6;inner.userData.much.value=.55;
  }};
};
