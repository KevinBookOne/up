'use strict';
// THE STORM BEYOND THE IRON (?level=journey; browser only): bare rock goes on there, but the wind of his walk tears over it: dust, long streaks, torn leaves, all the time and all the way up, seen from the start on, denser the nearer one comes. What it does to a body: edge.js.
// journeyStorm(scene, walls, world, cubes) -> {view(wall or null, body, eye, dt)}. Its places are found by the graphics card; how far out the rock lies there is read from a small picture of it (measured on the fine rock as one comes near: near.F).
const journeyStorm=(scene,walls,world,cubes)=>{
  const {min,max,abs,ceil,floor,hypot}=Math,JR=journeyRock,U=cubes.U,half=THREE.DataUtils.toHalfFloat,V2=THREE.Vector2;
  // WIDE: so far beyond the iron it is seen (m); STEP: a dot of the picture for so many metres; COUNT: streaks, leaves, clouds of dust.
  const WIDE=19,STEP=1.6,COUNT=[3000,750,900],N=COUNT[0]+COUNT[1]+COUNT[2],NU=ceil(WIDE/STEP)+1,sets=new Map();let seed=917;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const time={value:0},geometry=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const a=new Float32Array(N*4),b=new Float32Array(N*4);
    for(let i=0;i<N;i++){const k=i<COUNT[0]?0:i<COUNT[0]+COUNT[1]?1:2;a.set([k,rnd()<.5?0:1,rnd(),rnd()],i*4);b.set([rnd(),rnd(),rnd(),rnd()],i*4);}g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(b,4));g.instanceCount=N;return g;})();
  function make(q){
    const S=JR.at(q),L=S.HI-S.LO,NV=ceil(L/STEP)+1,W0=S.base(S.at0((S.LO+S.HI)/2),(S.LO+S.HI)/2),D=new Uint16Array(NU*2*NV*4),done=new Uint8Array(NU*2*NV),at=new Float32Array(NU*2*NV*3);
    // For each side, each height, each step outwards: how far out the rock is (less W0), and where the iron ends there.
    for(let j=0;j<NV;j++)for(let s=0;s<2;s++)for(let i=0;i<NU;i++){const v=S.LO+j*STEP,to=s?1:-1,edge=S.at0(v)+to*(q.half+S.WIDE-.6),u=edge+to*i*STEP,k=(j*NU*2+s*NU+i),w=S.base(u,v);at.set([u,v,w],k*3);D.set([half(w-W0+.9),half(edge),0,half(1)],k*4);}
    const map=new THREE.DataTexture(D,NU*2,NV,THREE.RGBAFormat,THREE.HalfFloatType);map.minFilter=map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
    // The wind of his way: he goes to +z, it goes to his rear: along the wall that is to this side.
    const blow=q.s[1]>.05?-1:q.s[1]<-.05?1:-1;
    const m=world.shader({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:time,map:{value:map},here:U.here,eyeW:U.eyeW,eyeAt:U.eyeAt,n:{value:new V2(...q.n)},s:{value:new V2(...q.s)},size:{value:new THREE.Vector4(S.LO,L,W0,blow)},rows:{value:NV}/* (told, not written into the shader: else each climb had one of its own, and coming to it stopped the picture for some .2 s) */},
      vertexShader:`attribute vec4 a,b;uniform float t;uniform sampler2D map;uniform mat4 here;uniform vec3 eyeAt;uniform vec2 n,s;uniform vec4 size;uniform float rows;varying vec2 q;varying vec4 h;varying float kind,far,much;varying vec3 vW;
        // side, metres beyond the iron, height -> its place, off the rock by o.
        vec3 spot(float side,float e,float v,float o){float x=(clamp(e/${STEP.toFixed(2)},0.,${(NU-1).toFixed(1)})+.5+side*${NU.toFixed(1)})/${(NU*2).toFixed(1)},y=((v-size.x)/${STEP.toFixed(2)}+.5)/rows;vec4 r=texture2D(map,vec2(x,y));float u=r.y+(side*2.-1.)*e,w=r.x+size.z+o;return vec3(n.x*w+s.x*u,v,n.y*w+s.y*u);}
        void main(){q=position.xy;kind=a.x;h=b;
          float go=kind<.5?1.:kind<1.5?.78:.5,life=t*(.62+.30*b.x)*go+a.z*17.,k=fract(life),turn=floor(life),r=fract(sin(turn*12.9+a.w*78.2)*43758.5);
          // Across the bare rock, with the wind, a little up, in waves.
          float side=a.y,with=(side*2.-1.)*size.w,e0=with>0.?0.:${WIDE.toFixed(1)},e=e0+with*k*${WIDE.toFixed(1)},v=size.x+4.+fract(a.w+r*.37)*(size.y-14.)+k*${(WIDE*.42).toFixed(1)}+sin(t*1.7+a.w*40.+k*5.)*1.1,o=kind<.5?.15+1.1*b.y*b.y:kind<1.5?.2+1.7*b.y:.4+.7*b.y;o+=.5*sin(k*9.+b.z*20.);
          vec3 p=spot(side,e,v,o),p2=spot(side,e+with*.5,v+.21,o),d=normalize(p2-p);vec4 f=modelMatrix*vec4(p,1.);vec3 g=mat3(modelMatrix)*d,E=eyeAt-f.xyz;far=length(E);E/=far;vec3 S=normalize(cross(g,E)+1e-5);
          // (Denser and stronger the nearer it is to you; a hint of it all the way up.)
          float near=1.-smoothstep(10.,46.,far);much=smoothstep(0.,.12,k)*(1.-smoothstep(.80,1.,k))*smoothstep(0.,2.2,e)*(.70+.30*near)*(1.-smoothstep(120.,170.,far));float gust=.72+.28*sin(t*1.1+v*.05)*sin(t*.63+1.);much*=gust;if(b.w>.68+.32*near)much=0.;
          // (From far off they lie close together in the picture: fainter there, or it is a white fur.)
          much*=1.-.72*smoothstep(28.,75.,far);
          vec3 x=f.xyz;
          if(kind<.5)x+=g*q.x*(.8+1.7*b.x)*(1.+.012*far)+S*q.y*max(.014+.016*b.z,far*.0019);
          else if(kind<1.5){float c=t*(9.+7.*b.y)+b.w*40.,l=t*(6.+5.*b.w)+b.y*30.;vec3 X=normalize(g*cos(c)+S*sin(c)*cos(l)+E*sin(c)*sin(l)),Y=normalize(cross(X,S*cos(l)-E*sin(l))+1e-4);x+=(X*q.x+Y*q.y*.55)*max(.09+.09*b.x,far*.0046);}
          else x+=g*q.x*(2.2+2.6*b.x)+S*q.y*(1.1+1.3*b.x);
          if(much<.004)x=vec3(0.,-9999.,0.);vW=(here*vec4(x,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(x,1.);}`,
      fragmentShader:`varying vec2 q;varying vec4 h;varying float kind,far,much;varying vec3 vW;
        float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float lump(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
        void main(){vec3 l=nightKey(vW.y)*.42+skyCol*.95;if(night>0.)l+=nightGlow(vW,vec3(0.,1.,0.))*.9+moonCol*.16*night;vec3 c;float a;
          if(kind<.5){a=much*(1.-q.y*q.y)*smoothstep(-1.,.5,q.x)*(1.-smoothstep(.7,1.,q.x))*.95;c=mix(vec3(1.05,.95,.80),vec3(.10,.075,.045),step(.38,h.w)*(1.-night));}
          else if(kind<1.5){float w=1.-q.x*q.x;if(abs(q.y)>w)discard;a=min(1.,much*2.4);c=mix(mix(vec3(.10,.13,.035),vec3(.24,.16,.045),step(.35,h.w)),vec3(.19,.075,.025),step(.7,h.w))*(abs(q.y)<.16?1.4:1.);}
          else{float r=dot(q,q);if(r>1.)discard;float m=lump(q*1.7+h.xy*30.)*.62+lump(q*4.1+h.zw*30.)*.38;a=min(1.,much*(1.45-.65*night))*(1.-r)*(1.-r)*smoothstep(.20,.60,m)*.86;c=mix(vec3(.78,.70,.58),vec3(.20,.145,.085),step(.42,h.w)*(1.-night));}
          if(a<.006)discard;gl_FragColor=vec4(show(air(c*l,vW)),a);}`});
    m.fragmentShader=giantCubes.eyes(m.fragmentShader);const mesh=new THREE.Mesh(geometry,m);mesh.frustumCulled=false;mesh.renderOrder=6;mesh.visible=false;scene.add(mesh);return {q,S,mesh,map,D,done,at,NV,W0,next:0,left:done.length};
  }
  const get=q=>{let s=sets.get(q.id);if(!s)sets.set(q.id,s=make(q));return s;};let last=null;
  // Where the fine rock is there, it is measured, some places at each picture: from outside in to the rock.
  function measure(s,body,eye){
    if(!s.left)return;const B=body.S,near=body.near,R=min(near.S.far[1]-3,40);if(R<12)return;const {n}=s.q,[sx,sz]=s.q.s;let work=0,some=false;
    for(let i=0;i<140&&work<5;i++){const k=s.next=(s.next+1)%s.done.length;if(s.done[k])continue;const u=s.at[k*3],v=s.at[k*3+1],w0=s.at[k*3+2],px=n[0]*w0+sx*u-B.at.x,py=v-B.at.y,pz=n[1]*w0+sz*u-B.at.z;if(hypot(px-eye.x,py-eye.y,pz-eye.z)>R)continue;work++;
      let o=9;for(let c=0;c<22&&o>-10;c++){const d=body.F(px+n[0]*o,py,pz+n[1]*o);if(d<.12)break;o-=max(.12,min(3,d*.85));}s.done[k]=1;s.left--;s.D[k*4]=half(w0+max(-9,o)-s.W0);some=true;}
    if(some)s.map.needsUpdate=true;
  }
  return {sets,view(q,body,eye,dt){time.value=(time.value+dt)%3600;const on=q&&!q.flat&&body.S.here===body.part(q.part)?get(q):null;if(last&&last!==on)last.mesh.visible=false;last=on;if(!on)return;on.mesh.visible=true;on.mesh.position.set(-body.S.at.x,-body.S.at.y,-body.S.at.z);if(!body.S.wait)measure(on,body,eye);}};
};
