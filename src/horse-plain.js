'use strict';
// WHAT YOU SEE OF THE HORSE ROOM (horse-room.js; browser only): the plain and its stones (buildPlain, wind-plain.js) and on it: the foot, its shadow and the column of shade over it, the dust of its landing, the
// prints it leaves, the grass that bends under the horse; far off the giant on his walk (assets/far-giant.js). level.outside: {view(camera, dt, walk, horse), lands(walk), lift(walk)}.
function buildHorsePlain(scene,shared,level){
  const V4=THREE.Vector4,V3=THREE.Vector3,{sin,cos,min,max,hypot,exp,abs,PI,atan2,floor}=Math,F=footRules,L=level,TRAIL=8;
  if(typeof plainNight!=='undefined')plainNight.test(level);// NIGHT (?night=, ?ride: only in the horse room)
  // fall: where it comes down: x, z, how dark, how soft; fallW: sine, cosine of the way its toes point. leg: where it stands: x, z, how long its shadow is, how much of it there is. prints: x, z, sine, cosine.
  // trail: where the horse was, the newest first: x, z, how hard it blows. gust: x, z, how far the ring of its landing has run, how strong.
  const U={fall:{value:new V4(0,0,0,.5)},fallW:{value:new V4(0,1,0,0)},leg:{value:new V4(0,0,80,0)},prints:{value:Array.from({length:3},()=>new V4(1e6,1e6,0,1))},trail:{value:Array.from({length:TRAIL},()=>new V4())},gust:{value:new V4()}};
  // START2: how much of the foot, its cloud, its shadow and its dust is there: less than 1: the morning's mist still has them (start.js).
  const legIs={value:1};
  level.PLAIN={U,glsl:`uniform vec4 fall,fallW,leg,prints[3],trail[${TRAIL}],gust;
    // 1 at the edge of its sole.
    float sole(vec2 q,vec2 c,vec2 w){vec2 d=q-c;d=vec2(d.x*w.y-d.y*w.x,d.x*w.x+d.y*w.y)-vec2(0.,${F.MID.toFixed(1)});vec2 e=abs(d)/vec2(mix(7.2,${(F.WIDE+.4).toFixed(1)},smoothstep(-16.,13.,d.y)),${F.LONG.toFixed(1)});return pow(pow(e.x,2.6)+pow(e.y,2.6),1./2.6);}
    float under(vec2 q){
      float u=1.;if(fall.z>0.)u=1.-fall.z*(1.-smoothstep(1.-fall.w,1.+fall.w*.8,sole(q,fall.xy,fallW.xy)));
      // The leg's own shadow, away from the sun.
      if(leg.w>0.){vec2 d=q-leg.xy,s=-normalize(sun.xz);float a=dot(d,s),b=abs(d.x*s.y-d.y*s.x),w=.5+.022*max(a,0.);u=min(u,1.-.86*leg.w*(1.-smoothstep(6.9-w,6.9+w,b))*smoothstep(-3.,1.,a)*(1.-smoothstep(leg.z-9.,leg.z,a${L.night?'/castLong':''/* NIGHT: a low light, a long shadow */})));}
      return u;}
    float trod(vec2 q){float k=0.,n=(textureLod(tiles,q*.11,0.).r-.45)*.5;for(int i=0;i<3;i++)k=max(k,1.-smoothstep(.84,1.04,sole(q,prints[i].xy,prints[i].zw)+n));return k*(.80+n);}
    vec2 tread(vec2 q){
      vec2 o=vec2(0.);float most=0.;
      if(trail[0].z>0.)for(int i=0;i<${TRAIL-1};i++){vec4 a=trail[i],b=trail[i+1];if(b.z<=0.)break;vec2 u=b.xy-a.xy;float l=dot(u,u),k=l>1e-4?clamp(dot(q-a.xy,u)/l,0.,1.):0.;vec2 d=q-a.xy-u*k;float r=length(d),e=(1.-smoothstep(.4,2.9,r))*mix(a.z,b.z,k);if(e>most){most=e;o=(d/max(r,.12)*.75-(l>1e-4?u/sqrt(l):vec2(0.))*.95)*e;}}
      // Its landing: a ring that runs over the plain; before it: the air it presses out.
      if(gust.w>0.){vec2 d=q-gust.xy;float r=length(d),e=(r-gust.z)/7.;o+=d/max(r,.1)*gust.w*exp(-e*e)*1.5;}
      if(fall.z>.3){vec2 d=q-fall.xy;float r=length(d);o+=d/max(r,.1)*(fall.z-.3)*1.5*(1.-smoothstep(14.,48.,r));}
      return o;}
  `};
  buildPlain(scene,shared,level);
  const {shader,STONE,grad,still,rnd,A}=level.plain.kit,PU=level.plain.U,G=giantLeg,foot=(x,y,z)=>L.footField.at(x,y,z);

  // ---------- the foot ----------
  // Each point: how hollow it lies, how far it is from the edge of its slab, which slab. (giant-leg.js: slab.)
  const body=(()=>{
    const m=caveMesh(L.footField,foot),n=m.pos.length/3,nor=new Float32Array(n*3),sh=new Float32Array(n*3),nrm=grad(foot),noise=caveNoise(20261227),g=new THREE.BufferGeometry();
    for(let i=0;i<n;i++){const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2],q=nrm(x,y,z,.12);nor.set(q,i*3);let o=0;for(const d of [.5,1.3,3])o+=min(1,max(0,foot(x+q[0]*d,y+q[1]*d,z+q[2]*d))/d/.8);
      const leg=hypot(x,z)<10&&y>10.5,s=leg?G.slab(atan2(x,z),y,noise):abs(q[1])>.75?G.slab(x/8+3,z,noise,2):G.slab((abs(q[0])>abs(q[2])?z:x)/8+(q[0]>0?1.7:.4),y*1.15,noise,4);sh.set([o/3,s.edge,s.id],i*3);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('sh',new THREE.BufferAttribute(sh,3));g.setIndex(m.idx);
    const mesh=new THREE.Mesh(g,shader({side:THREE.DoubleSide,forceSinglePass:true,uniforms:{legIs},vertexShader:'attribute vec3 sh;varying vec3 p,n,o,e;varying vec2 s;varying float id;flat varying vec2 way;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normal;way=vec2(modelMatrix[0].x,modelMatrix[2].x);o=position*.86;e=sh;s=sh.xy;id=.4;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:'uniform float legIs;\n'+STONE.replace('varying vec3 p,n,o;','varying vec3 p,n,o,e;').replace('varying float id;','varying float id;flat varying vec2 way;').replace('.5*smoothstep(.60,.72','.16*smoothstep(.60,.72')+`void main(){
        // (Its skin in its own frame, however it stands; then the normal is turned with it.)
        vec3 N=normalize(n),G=N;float up=N.y,far=length(cameraPosition-p),near=1.-smoothstep(50.,150.,far);
        vec3 a=skin(N,up)*(.76+.36*e.z);
        // Beds in the stone; the joint round each slab.
        vec3 w=abs(G)/(abs(G.x)+abs(G.y)+abs(G.z));vec4 m=trit(o*.45,w);
        // (At arm's length: grain.)
        float close=1.-smoothstep(3.,12.,far);if(close>0.){vec4 g=trit(o*1.7+.6,w);a*=1.+close*(.55*(dot(tri(o*1.9+.1,w),vec3(1.))-.9)+.5*(g.r-.45));N=normalize(N+vec3(g.r-.45,g.g-.35,g.a-.45)*.9*close);}
        N=vec3(N.x*way.x+N.z*way.y,N.y,N.z*way.x-N.x*way.y);
        float bed=fract(o.y*.36+m.r*1.1+e.z*2.),j=e.y+(m.g-.32)*.5;a*=1.-.11*(1.-smoothstep(0.,.12,min(bed,1.-bed)))*near;a*=(1.-.66*(1.-smoothstep(-.02,.20,j)))*(1.-.30*(1.-smoothstep(0.,.8,j)));
        // In the leg's shade, on the side away from the sun; close over its shadow.
        vec2 d=p.xz-leg.xy,z=-normalize(sun.xz);float q=dot(d,z),lit=1.-smoothstep(4.6,6.4,q)*(1.-smoothstep(6.,7.6,abs(d.x*z.y-d.y*z.x)))*step(o.y,7.),h=p.y-ground(p.xz);
        vec3 k=day(N,s.x,lit*clouds(p.xz));if(up<-.2)k*=mix(1.,.62,fall.z);k*=mix(.72,1.,smoothstep(0.,3.,h))*(1.+.4*close*(1.-lit*max(0.,dot(N,sun))));
        gl_FragColor=vec4(haze(a*(k+flash(p,N)),p),1.);${L.night?`
        // START2: out of the mist: first a pale shadow, from above down, then stone.
        if(legIs<1.){vec3 v=normalize(p-cameraPosition),air=mix(FARN,FOG,.62)+HALO*pow(max(0.,dot(v,haloTo)),4.);float b=textureLod(tiles,vec2((p.x-p.z)*.011+t*.004,p.y*.016-t*.003),0.).r;
          gl_FragColor=vec4(mix(air,gl_FragColor.rgb,smoothstep(.15,1.,legIs)),smoothstep(0.,.75,legIs*1.75-.55*(1.-clamp(h/60.,0.,1.))-.9*(b-.25)*(1.-legIs)));if(gl_FragColor.a<.004)discard;}`:''}}`}));
    mesh.frustumCulled=false;mesh.rotation.order='YXZ';scene.add(mesh);return mesh;
  })();

  // ---------- soft things: clouds round the leg's top, the dust of its landing: sheets that face you ----------
  const puffs=(n,of,vertex,fragment,order)=>{
    const g=new THREE.InstancedBufferGeometry(),a=new Float32Array(n*4);g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);for(let i=0;i<n;i++)a.set(of(i/n),i*4);g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
    const m=new THREE.Mesh(g,shader({transparent:true,depthWrite:false,uniforms:{hub:{value:new V4()},age:{value:9}},vertexShader:`uniform vec4 hub;uniform float age;attribute vec4 a;varying vec2 u;varying vec3 p;varying float s,k;void main(){vec3 c;float size;u=position.xy;s=a.w;${vertex}
      vec3 v=normalize(c-cameraPosition),x=normalize(vec3(-v.z,0.,v.x));p=c+(x*u.x*1.25+cross(x,v)*u.y)*size;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform float age;varying vec2 u;varying vec3 p;varying float s,k;void main(){float r=dot(u,u);if(r>1.||k<.004)discard;float b=t*(s-.5)*.16+s*6.;mat2 M=mat2(cos(b),sin(b),-sin(b),cos(b));vec2 q=M*u;float n=tex(q*.16+s*9.).r*.6+tex(q*.45+s*5.).r*.4,e=smoothstep(.32,.60,n+.18-.34*r)*(1.-r)*k;${fragment}}`}));
    m.frustumCulled=false;m.renderOrder=order;scene.add(m);return m;};
  const cloud=puffs(46,()=>[A(0,2*PI),A(0,1)**.7,A(-1,1),rnd()],`float b=a.x+t*.05*(a.w+.4);size=5.5+5.*a.w;c=vec3(hub.x+sin(b)*a.y*13.,hub.y+59.5+a.z*5.5+3.*a.y*a.y,hub.z+cos(b)*a.y*13.);k=.88*hub.w;`,
    'gl_FragColor=vec4('+(L.night?'dayHaze':'haze'/* NIGHT */)+'(mix(vec3(.66,.74,.84),vec3(1.,.98,.93),clamp(.55+.5*u.y+.6*(n-.45),0.,1.)),p),e);'+(L.night?'if(night>0.)gl_FragColor.rgb=mix(cloudDark,cloudLit,clamp(.45+.5*u.y+.6*(n-.45),0.,1.));':'')/* NIGHT */,4);
  // (Its dust runs out from under the whole sole, then hangs.)
  const dust=puffs(130,()=>[A(0,2*PI),A(.4,1),rnd(),rnd()],`float g=1.-exp(-age*(1.3+a.z)),f=.62+a.y*.5+g*(.55+1.5*a.w);vec2 q=vec2(sin(a.x)*${F.WIDE.toFixed(1)}*f,cos(a.x)*${F.LONG.toFixed(1)}*f+${F.MID}),w=vec2(fallW.x,fallW.y);c=vec3(hub.x+q.x*w.y+q.y*w.x,0.,hub.z-q.x*w.x+q.y*w.y);size=(1.6+2.2*a.w)*(1.+2.1*g);
      c.y=ground(c.xz)+size*.35+(.8+3.4*a.z*a.z)*g*(1.6-f*.4);k=hub.w*smoothstep(0.,.08,age)*(1.-smoothstep(.7+1.1*a.z,2.6+1.7*a.w,age))*.74*smoothstep(3.,22.,distance(cameraPosition,c));`,
    'gl_FragColor=vec4(haze(mix(vec3(.50,.42,.30),vec3(.92,.84,.66),clamp(.42+.5*u.y+.7*(n-.42),0.,1.)),p),e);',5);
  // Clods and stones it throws up.
  const CLODS=70,clods=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),shader({vertexShader:'varying vec3 p,n;void main(){vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec3 p,n;void main(){gl_FragColor=vec4(haze(vec3(.30,.23,.15)*(WARM*max(0.,dot(n,sun))*spot(p.xz).r+BLUE),p),1.);}'}),CLODS);
  clods.frustumCulled=false;clods.visible=false;scene.add(clods);const bits=[],M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),E=new THREE.Euler(),P3=new V3(),S3=new V3();

  // ---------- the column of shade ----------
  // Something very large hangs over that place: from afar the air there is dark, the darker the nearer it comes.
  const shaft=(()=>{
    const g=new THREE.CylinderGeometry(1,1,1,40,1,true);g.translate(0,.5,0);
    const m=new THREE.Mesh(g,shader({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`varying vec3 p;varying float h,e;void main(){h=position.y;vec2 q=position.xz*vec2(${F.WIDE.toFixed(1)},${F.LONG.toFixed(1)})*(1.+fall.w*.25)+vec2(0.,${F.MID}),w=fallW.xy;p=vec3(fall.x+q.x*w.y+q.y*w.x,0.,fall.y-q.x*w.x+q.y*w.y);p.y=ground(p.xz)+h*46.-.3;
        vec2 n=normalize(position.xz/vec2(${F.WIDE.toFixed(1)},${F.LONG.toFixed(1)}));vec3 N=vec3(n.x*w.y+n.y*w.x,0.,-n.x*w.x+n.y*w.y);e=dot(N.xz,normalize(p.xz-cameraPosition.xz));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:'varying vec3 p;varying float h,e;void main(){float far=length(cameraPosition-p),k=fall.z*pow(1.-h,1.6)*smoothstep(0.,.75,abs(e))*.56*smoothstep(4.,24.,far);if(k<.004)discard;gl_FragColor=vec4(.10,.14,.20,k);}'}));
    m.frustumCulled=false;m.renderOrder=3;scene.add(m);return m;
  })();

  // ---------- far off: the giant ----------
  const giant=farGiant(scene,shader,undefined,undefined,L.night&&plainNight(L));// NIGHT

  // ---------- each picture ----------
  const cast=(a,b)=>{const k=min(1,max(0,(a-b)));return k*k*(3-2*k);};let shed=0,age=99,ring=null,mark=0,prints=0;const trail=[];
  function lands(w){age=0;dust.material.uniforms.hub.value.set(w.at.x,w.at.y,w.at.z,legIs.value);ring={x:w.at.x,z:w.at.z,t:0};
    bits.length=0;for(let i=0;i<CLODS;i++){const a=rnd()*2*PI,s=sin(w.at.a),c=cos(w.at.a),l=sin(a)*F.WIDE*1.04,f=cos(a)*F.LONG*1.04+F.MID,x=w.at.x+l*c+f*s,z=w.at.z-l*s+f*c,v=A(3,11),d=hypot(x-w.at.x,z-w.at.z)||1;bits.push({x,y:L.ground(x,z),z,vx:(x-w.at.x)/d*v,vy:A(4,13),vz:(z-w.at.z)/d*v,s:A(.07,.34)*(i%9?1:1.8),a:rnd()*6,w:A(-9,9)});}
    U.prints.value[prints++%3].set(w.at.x,w.at.z,sin(w.at.a),cos(w.at.a));}
  function lift(){}
  function view(camera,dt,w,horse){
    const q=w.at,K=PU.boom?1:1;body.position.set(q.x,q.y,q.z);body.rotation.y=q.a;cloud.material.uniforms.hub.value.set(q.x,q.y,q.z,legIs.value);
    body.visible=cloud.visible=legIs.value>0;body.material.transparent=legIs.value<1;// START2
    // (Trembling before it lifts.)
    if(!w.up&&w.left<F.WARN){const t=performance.now()/1000;body.position.x+=sin(t*71)*.025;body.position.z+=sin(t*63+1)*.025;}
    // The shadow where it will land; its own once it stands.
    const s=w.up?w.shade:null;if(s&&w.to){U.fall.value.set(w.to.x,w.to.z,s.k*legIs.value,s.soft);U.fallW.value.set(sin(w.to.a),cos(w.to.a),0,0);}else U.fall.value.z=max(0,U.fall.value.z-dt*5);
    shaft.visible=U.fall.value.z>.01&&!!s;shed+=((w.up?0:1)-shed)*(1-exp(-dt*(w.up?2.2:7)));U.leg.value.set(q.x,q.z,80,shed*legIs.value);
    age+=dt;dust.material.uniforms.age.value=age;dust.visible=age<6.5;if(ring){ring.t+=dt;const r=ring.t*62;U.gust.value.set(ring.x,ring.z,r,max(0,1-r/150));if(r>150){ring=null;U.gust.value.w=0;}}
    clods.visible=age<4&&legIs.value>.5;if(clods.visible){bits.forEach((b,i)=>{if(b.y>-90){b.vy-=20.5*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.a+=b.w*dt;const g=L.ground(b.x,b.z);if(b.y<g){b.y=g;b.vy=abs(b.vy)*.25;b.vx*=.5;b.vz*=.5;b.w*=.5;}}
      clods.setMatrixAt(i,M4.compose(P3.set(b.x,b.y,b.z),QT.setFromEuler(E.set(b.a,b.a*.7,0)),S3.setScalar(b.s*max(0,min(1,(4-age)/.6)))));});clods.instanceMatrix.needsUpdate=true;}
    // The grass under the horse, and for a while behind it.
    const h=horse.h,on=horse.state.st!=='none',b=horse.state.born;mark-=dt*(1+h.v*.12);if(on&&mark<=0){mark=.22;trail.unshift({x:h.x,z:h.z,k:.35+.65*min(1,h.v/14)});if(trail.length>TRAIL-1)trail.pop();}
    for(let i=0;i<TRAIL;i++){const e=i?trail[i-1]:on?{x:h.x,z:h.z,k:(.35+.65*min(1,h.v/14))*b}:null,v=U.trail.value[i];if(e){if(i)e.k*=exp(-dt*1.1);v.set(e.x,e.z,e.k,0);}else v.set(0,0,0,0);}
    // The giant.
    giant.view(camera,dt);
  }
  level.outside={view,lands,lift,foot:body,giant,legIs};
}

// ---------- the walking giant, far off ----------
// 10,000 m high, 40 km away: he walks round you. (A sheet 1200 m off, behind the hills.) shader: buildPlain's; at: where he is as it begins (bearing), pace: how fast he goes round you (rad/s).
function farGiant(scene,shader,at=-.42,pace=.0126,dark=null){// (dark: NIGHT)
  const FAR=1200,LONG=12.927;
  const tex=new THREE.TextureLoader().load(far_giant);tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;const step={value:0};
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,.5,0),shader({transparent:true,depthWrite:false,uniforms:{map:{value:tex},step,...(dark?dark.giant.U:{})/* NIGHT */},vertexShader:'varying vec2 u;varying vec3 p;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform sampler2D map;uniform float step;varying vec2 u;varying vec3 p;
      vec4 one(float i){vec2 q=vec2((mod(i,12.)+clamp(u.x,.006,.994))/12.,(1.-floor(i/12.)+clamp(u.y,.004,.996))/2.);vec4 c=texture2D(map,q);return vec4(c.rgb*c.a,c.a);}
      ${dark?dark.giant.GLSL:''/* NIGHT */}
      void main(){float i=floor(step),k=step-i;vec4 c=mix(one(i),one(mod(i+1.,24.)),smoothstep(0.,1.,k));${dark?'if(night>0.||there<1.){gl_FragColor=nightGiant(i,k,c,p);return;}':''/* NIGHT */}if(c.a<.01)discard;c.rgb/=c.a;
        // Air between him and you: more of it low down.
        vec3 v=normalize(p-cameraPosition);c.rgb=mix(c.rgb*vec3(.86,.90,.98),FAR+vec3(.20,.10,-.06)*pow(max(0.,dot(v,sun)),4.),.16+.45*exp(-u.y*7.));gl_FragColor=vec4(c.rgb,c.a);}`}));
  m.frustumCulled=false;m.renderOrder=-8;const H=FAR*Math.tan(14.2*Math.PI/180)*304/258;m.scale.set(H*176/304,H,1);scene.add(m);if(dark)dark.giant.build(m,shader,step);// NIGHT
  const G={m,step,at,t:0,there:dark?dark.giant.U.there:{value:1}/* NIGHT: how much of him is there */,view(camera,dt){G.t+=dt;G.at+=dt*pace;step.value=(G.t/LONG*24)%24;const c=camera.position,a=G.at;m.position.set(c.x-Math.sin(a)*FAR,c.y-14,c.z-Math.cos(a)*FAR);m.rotation.y=a;}};return G;
}
