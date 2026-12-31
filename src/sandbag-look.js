'use strict';
// THE SANDBAG LIFT, how it looks and sounds (its rules and forms: sandbag-lift.js; boards and iron are the kit's): the bag of old sailcloth in its sling of ropes, that sinks together as it empties, its holes, the sand that runs, the dust, the great rope. The same in its room and on the walking giant.
// sandTones: the sounds, plain arithmetic on samples, no files (pure); sandCloth(): the bag as triangles (pure); sandShows(scene, M, room, {level, him}) -> {view(camera, dt), halt()} (browser): all told in the machine's own metres.
const sandTones=(()=>{
  const {sin,cos,exp,PI,min,max,round,tan,tanh,sqrt}=Math,RATE=24000;let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),made={},swell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz; struck: a body with the tones l [[Hz, how loud, how long (s)], ..].
  function air(o,f,q,v){let a=0,b=0;const k=1/q;for(let i=0;i<o.length;i++){const t=i/RATE,g=tan(PI*min(.45*RATE,f(t))/RATE),c=1/(1+g*(g+k)),x=rnd()*2-1-b,y=c*(a+g*x),l=b+g*y;a=2*y-a;b=2*l-b;o[i]+=y*k*v(t);}}
  function struck(o,t0,l,v=1){const j=round(t0*RATE);for(const [f,a,d] of l){const w=2*PI*f*R(.985,1.015)/RATE,p=rnd()*6.28;for(let i=0;j+i<o.length&&i<d*6*RATE;i++)o[j+i]+=v*a*sin(w*i+p)*exp(-i/RATE/d)*min(1,i/50);}}
  // Grains: many short dry ticks.
  function grains(o,n,f0,f1,v){for(let g=0;g<n;g++){const j=Math.floor(rnd()*(o.length-400)),w=2*PI*R(f0,f1)/RATE,a=v(j/RATE)*R(.15,1)**2,d=R(.0006,.0022)*RATE;for(let i=0;i<d*5;i++)o[j+i]+=a*sin(w*i)*exp(-i/d);}}
  const OAK=[[104,1,.12],[158,.8,.09],[241,.5,.06],[377,.28,.04],[610,.14,.02]],IRON=[[163,.7,.12],[264,.5,.09],[401,.35,.06],[590,.2,.04]];
  // seconds, how loud (the rms of its loudest 50 ms), how it is made; loop: its end runs into its beginning.
  const MAKE={
    // A bullet goes into wet sand: a blow without any ring, a slap of cloth, some grains.
    thup:[.55,.13,o=>{let p=0;for(let i=0;i<o.length;i++){const t=i/RATE;p+=2*PI*(74+120*exp(-t/.014))/RATE;o[i]+=1.1*sin(p)*exp(-t/.050);}air(o,t=>420+1500*exp(-t/.010),.7,t=>1.5*exp(-t/.020));grains(o,120,2200,4800,t=>.16*exp(-t/.16));}],
    // It runs: a dense dry hiss of grains on cloth and air, a little uneven.
    run:[2.6,.055,o=>{air(o,t=>3100+260*sin(t*2*PI/1.1),.55,t=>.8+.14*sin(t*7.3)+.10*sin(t*17.1));air(o,()=>1150,.7,t=>.34+.08*sin(t*5.1));grains(o,5200,2600,6200,()=>.30);},true],
    // The bin lets go: a load of damp sand falls into the bag.
    pour:[2.1,.085,o=>{air(o,t=>900+500*t,.6,t=>swell(t,.18,2.05));air(o,()=>2600,.6,t=>.5*swell(t,.3,2.0));let p=0;for(let i=0;i<o.length;i++){const t=i/RATE;p+=2*PI*(58+5*sin(t*9))/RATE;o[i]+=.35*sin(p)*swell(t,.25,1.9);}grains(o,2600,1500,4200,t=>.25*swell(t,.2,2));}],
    // A ton of oak against its ropes.
    slam:[1.0,.15,o=>{struck(o,.004,OAK,1.1);struck(o,.045,OAK,.5);struck(o,.012,IRON,.5);let p=0;for(let i=0;i<o.length;i++){const t=i/RATE;p+=2*PI*(52+58*exp(-t/.04))/RATE;o[i]+=1.1*sin(p)*exp(-t/.15);}air(o,t=>260+1500*exp(-t/.025),.7,t=>1.1*exp(-t/.05));}],
  };
  function get(k){if(made[k])return made[k];const [s,v,f,loop]=MAKE[k],m=round(.05*RATE),n=round(.4*RATE);let o=new Float32Array(round((s+(loop?.4:0))*RATE));f(o);if(loop){const l=o.length-n,q=o.slice(0,l);for(let i=0;i<n;i++){const c=i/n;q[i]=o[i]*sqrt(c)+o[l+i]*sqrt(1-c);}o=q;}let e=0,top=0;for(let i=0;i<o.length;i++){e+=o[i]*o[i];if(i>=m)e-=o[i-m]*o[i-m];top=max(top,e);}const g=v/(sqrt(top/m)||1),L=o.length;for(let i=0;i<L;i++)o[i]=v*3.4*tanh(o[i]*g/(v*3.4))*(loop?1:min(1,i/48,(L-1-i)/360));return made[k]=o;}
  return {RATE,MAKE,get};
})();

// The bag as a mesh that is laid anew as the sand in it sinks: {P, N, how, idx, lay(s)}. how: [0 cloth, 1 rope; a: round it (rad); h: 0 bottom .. 1 neck; how open it lies].
const sandCloth=()=>{
  const {sin,cos,hypot,PI,max,min,abs}=Math,B=sandBag,NA=72,NH=38,FR=4,P=[],N=[],H=[],I=[],TAU=2*PI;
  const add=(k,a,h)=>{P.push(0,0,0);N.push(0,1,0);H.push(k,a,h,1);return P.length/3-1;};
  // The cloth: rows from the bottom to the neck, and the frill over it.
  const hs=[];for(let j=0;j<=NH;j++){const k=j/NH;hs.push(.5*k+.5*(1-cos(PI*k*.5)**1.2)*1);}for(let j=1;j<=FR;j++)hs.push(1+j/FR);
  const rows=hs.length,W=NA+1;for(let j=0;j<rows;j++)for(let i=0;i<=NA;i++)add(0,i/NA*TAU,hs[j]);for(let j=1;j<rows;j++)for(let i=0;i<NA;i++){const a=(j-1)*W+i;I.push(a,a+1,a+W+1,a,a+W+1,a+W);}
  // Its ropes: six from the neck round its belly to the bottom, two round about, the turns at its neck, three up to the hook.
  const ropes=[],S=6;function rope(n,at,r){const first=P.length/3;for(let i=0;i<n;i++)for(let j=0;j<=S;j++)add(1,i*.07,j/S);for(let i=1;i<n;i++)for(let j=0;j<S;j++){const a=first+(i-1)*(S+1)+j;I.push(a,a+S+1,a+S+2,a,a+S+2,a+1);}ropes.push({first,n,at,r});}
  const on=(a,h,s,o)=>{const r=B.wide(a,h,s)+o;return [sin(a)*r,-B.NECK-B.long(s)*(1-h),cos(a)*r];};
  for(let k=0;k<6;k++)rope(26,(u,s)=>on(k*PI/3,max(.012,1.0-.985*u),s,.016),.021);
  for(const h of [.30,.63])rope(49,(u,s)=>on(u*TAU,h-.012*cos(u*TAU*6),s,.030),.021);
  rope(64,(u,s)=>{const a=u*TAU*3.2,r=.165+.012*sin(u*40);return [sin(a)*r,-B.NECK-.07+.13*u,cos(a)*r];},.024);
  for(let k=0;k<3;k++)rope(9,(u,s)=>{const a=k*TAU/3+.4,r=.16*(1-u)+.012;return [sin(a)*r,(-B.NECK+.05)*(1-u)-.02*u,cos(a)*r];},.024);
  const p=new Float32Array(P),n=new Float32Array(N),how=new Float32Array(H);
  function lay(s){
    const L=B.long(s);for(let j=0;j<rows;j++){const h=hs[j],over=h>1,e=over?h-1:0,y=over?-B.NECK+.24*e:-B.NECK-L*(1-h),env=over?1:B.round(h,s)*1.13;
      for(let i=0;i<=NA;i++){const a=i/NA*TAU,o=(j*W+i)*3,r=over?.15+(.13*e**.8)*(1+.45*sin(a*9)+.25*sin(a*4+1)):max(.004,B.wide(a,h,s));p[o]=sin(a)*r;p[o+1]=y+(over?.05*e*sin(a*5+2):0);p[o+2]=cos(a)*r;how[(j*W+i)*4+3]=over?.75:min(1,max(.25,.35+.65*(r/max(.05,env)-.55)/.45));}}
    // Which way the cloth looks: from its neighbours.
    for(let j=0;j<rows;j++)for(let i=0;i<=NA;i++){const o=(j*W+i)*3,l=(j*W+(i?i-1:NA-1))*3,r=(j*W+(i<NA?i+1:1))*3,d=(max(0,j-1)*W+i)*3,u=(min(rows-1,j+1)*W+i)*3,ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[u]-p[d],by=p[u+1]-p[d+1],bz=p[u+2]-p[d+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const m=hypot(x,y,z);if(m<1e-9||j===0){x=0;y=-1;z=0;}else{x/=m;y/=m;z/=m;}n[o]=x;n[o+1]=y;n[o+2]=z;}
    for(const {first,n:c,at,r} of ropes){let q=[],x=null;for(let i=0;i<c;i++)q.push(at(i/(c-1),s));for(let i=0;i<c;i++){const a=q[max(0,i-1)],b=q[min(c-1,i+1)];let t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...t)||1;t=t.map(v=>v/l);x=x||(abs(t[1])>.9?[1,0,0]:[0,1,0]);const d=x[0]*t[0]+x[1]*t[1]+x[2]*t[2];x=x.map((v,k)=>v-t[k]*d);l=hypot(...x)||1;x=x.map(v=>v/l);const y=[t[1]*x[2]-t[2]*x[1],t[2]*x[0]-t[0]*x[2],t[0]*x[1]-t[1]*x[0]];
      for(let j=0;j<=S;j++){const f=j/S*TAU,C=cos(f),D=sin(f),o=(first+i*(S+1)+j)*3;for(let k=0;k<3;k++){const v=x[k]*C+y[k]*D;p[o+k]=q[i][k]+v*r;n[o+k]=v;}}}}
  }
  lay(1);return {P:p,N:n,how,idx:I,lay,rows,W};
};

const sandShows=(scene,M,room,{level,him=false}={})=>{
  const g3=THREE,{min,max,exp,hypot,random,sin,cos,PI,floor}=Math,V3=g3.Vector3,M4=g3.Matrix4,B=sandBag,NAME=['bag'];let mach=null,X=null,made=null,clock=0,near=true;const inv=new M4(),ear=new V3(),way=new V3(),own=new M4(),back=new M4(),key='sand'+(sandShows.n=(sandShows.n||0)+1);
  // Where its bodies are in this very picture (the kit draws them between two steps).
  function find(){if(him){for(const L of level.sandbags.each)for(const m of L.m.machines)if(m.room===room){mach=m;X=L.X;}}else{mach=level.room.machines.find(m=>m.room===room);X=level.X;}own.makeRotationY(Math.atan2(mach.s,mach.c)).setPosition(...mach.at);back.copy(own).invert();}
  // ---------- light: two worlds, one word: vec3 look_(place, normal, colour, how open) ----------
  const NOISE=`float h1_(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1_(i),h1_(i+vec2(1.,0.)),f.x),mix(h1_(i+vec2(0.,1.)),h1_(i+vec2(1.,1.)),f.x),f.y);}\n`;
  function world_(){
    if(him){const W=level.world,U={here:W.cubes.U.here,eyeW:W.cubes.U.eyeW};return {
      make(o){const m=W.world.shader({...o,uniforms:{...U,...o.uniforms},fragmentShader:'uniform mat4 here;\n'+NOISE+`vec3 look_(vec3 p,vec3 N,vec3 a,float ao){vec3 w=(here*vec4(p,1.)).xyz,n=mat3(here)*N;float s=shadowed(w+n*4.+sun*5.,3.);return show(air(a*giantLight(w,n,ao,s)*1.12,w));}
        vec3 soft_(vec3 p,vec3 a){vec3 w=(here*vec4(p,1.)).xyz;return show(air(a*(sunCol*.62*shadowed(w+sun*5.,3.)+skyCol*.75),w));}\n`+o.fragmentShader});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;},
      cast(mesh){const s=W.cubes.shades;if(!s)return null;const e=new g3.Mesh(mesh.geometry,new g3.ShaderMaterial({side:g3.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}));e.frustumCulled=false;e.matrixAutoUpdate=false;s.add(e);return e;},
      metal:()=>{const L=level.sandbags.each.find(l=>l.X===X);return L&&L.look?L.look.mat:null;}};}
    const sky=level.outside.sky;return {
      make:o=>new g3.ShaderMaterial({...o,uniforms:{...sky.U,...o.uniforms},fragmentShader:sky.glsl+NOISE+`vec3 look_(vec3 p,vec3 N,vec3 a,float ao){return develop(air(shine(p,N,normalize(cameraPosition-p),a,.96,0.,ao,sunlit(p,N)),p));}
        vec3 soft_(vec3 p,vec3 a){vec4 c=sunMat*vec4(p+sunAt*.12,1.);float d=c.x<.002||c.y<.002||c.x>.998||c.y>.998?1.:step(c.z-.0003,texture2D(sunMap,c.xy).r),s=max(dot(normalize(p-cameraPosition),sunAt),0.);return develop(air(a*(ambient(vec3(0.,1.,0.))*1.5+SUNLIGHT*d*(.36+.5*s*s*s)+lamps(p,vec3(0.,1.,0.))),p));}\n`+o.fragmentShader}),
      cast(mesh){return sky.cast(mesh);},metal:()=>level.outside.looks.metal({})};
  }
  // ---------- made as soon as the light is there ----------
  function make(){
    if(him?!level.world||!level.sandbags:!level.outside||!level.outside.sky)return null;find();const W=world_(),o={};
    // THE BAG.
    const c=sandCloth(),g=new g3.BufferGeometry();for(const [k,a,n] of [['position',c.P,3],['normal',c.N,3],['how',c.how,4]])g.setAttribute(k,new g3.BufferAttribute(a,n).setUsage(g3.DynamicDrawUsage));g.setIndex(c.idx);
    const holes=Array.from({length:sandRules.HOLES},()=>new g3.Vector4(0,0,0,0)),fill={value:1};
    const cloth=W.make({side:g3.DoubleSide,uniforms:{holes:{value:holes},fill,tall:{value:B.LONG}},vertexShader:'attribute vec4 how;varying vec3 vP,vN;varying vec4 vH;varying float vR;void main(){vec4 a=modelMatrix*vec4(position,1.);vP=a.xyz;vN=mat3(modelMatrix)*normal;vH=how;vR=length(position.xz);gl_Position=projectionMatrix*viewMatrix*a;}',
      fragmentShader:`uniform vec4 holes[${sandRules.HOLES}];uniform float fill,tall;varying vec3 vP,vN;varying vec4 vH;varying float vR;
      float box_(vec2 p,vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}
      void main(){
        vec3 N=normalize(gl_FrontFacing?vN:-vN);float far=length(cameraPosition-vP),near=1.-smoothstep(2.,9.,far),close=1.-smoothstep(1.,4.5,far),ao=vH.w;vec3 c;
        if(vH.x>.5){// Old rope.
          float f=.5+.5*sin(vH.y*560.+vH.z*6.283);c=mix(vec3(.030,.020,.011),vec3(.150,.105,.056),mix(.6,smoothstep(0.,.9,f),near)*(.7+.5*vn(vec2(vH.y*90.,vH.z*3.))));ao=.9;
        }else{
          // Sailcloth: u, v: metres round it and up it, as it is full; seams, patches, a mark, a hundred years of rain.
          float a=vH.y,h=vH.z,u=a*.66,v=h*2.05;vec2 q=vec2(u,v);float big=vn(q*2.1+3.),mid=vn(q*7.3),low=vn(vec2(u*9.,v*.9)),fine=vn(q*31.);
          c=mix(vec3(.066,.041,.019),vec3(.150,.099,.049),big*.55+mid*.45);c*=.80+.34*fine;c=mix(c,c*vec3(.62,.55,.50),smoothstep(.52,.80,low)*.75);c*=mix(1.,.50,smoothstep(.20,.0,h)*(.6+.6*mid));
          // The weave.
          float w=(.5+.5*sin(u*640.))*(.5+.5*sin(v*640.+3.14*floor(u*640./6.283)));c*=mix(1.,.62+.62*w,close*.8);c*=mix(1.,.86+.28*vn(vec2(u*240.,v*22.))*vn(vec2(u*22.,v*240.))*2.,near);
          // Two seams from top to bottom, sewn by hand.
          for(int i=0;i<2;i++){float d=(a-(i==0?1.57:4.45))*max(.2,vR)+.006*sin(v*9.);float s=smoothstep(.020,.008,abs(d)),t=smoothstep(.008,.004,abs(d-.016*sign(sin(v*130.))))*step(.2,sin(v*130.+1.));c*=1.-.5*s*near;c=mix(c,vec3(.21,.155,.090),t*.6*near);}
          // Patches: leather, darker cloth.
          vec4 P[3];P[0]=vec4(2.50,.42,.17,.13);P[1]=vec4(5.30,.24,.14,.17);P[2]=vec4(.55,.60,.13,.10);
          for(int i=0;i<3;i++){vec2 d=vec2((a-P[i].x)*max(.2,vR),(h-P[i].y)*2.05);d=mat2(.99,.12,-.12,.99)*d;d+=.012*(vec2(vn(q*14.),vn(q*14.+9.))-.5);float e=box_(d,P[i].zw);if(e<.02){vec3 k=i==1?vec3(.050,.027,.013):vec3(.115,.090,.058);k*=.7+.6*vn(q*18.+float(i)*7.);c=mix(c,k,smoothstep(.004,-.004,e));c*=1.-.45*smoothstep(.014,.0,abs(e-.004))*near;float st=smoothstep(.007,.003,abs(e+.016))*step(.0,sin((d.x+d.y)*150.));c=mix(c,vec3(.22,.165,.10),st*.7*near);}}
          // His side's store mark, nearly washed out: a tower between two bars.
          {vec2 d=vec2((a-3.60)*max(.2,vR),(h-.63)*2.05);float m=min(min(box_(d-vec2(0.,.0),vec2(.045,.085)),box_(d-vec2(0.,.095),vec2(.070,.018))),min(box_(d-vec2(-.13,0.),vec2(.014,.11)),box_(d-vec2(.13,0.),vec2(.014,.11))));c=mix(c,vec3(.016,.011,.008),smoothstep(.004,-.004,m)*smoothstep(.30,.62,vn(q*26.))*.75);}
          // It is drawn in under its sling; dark there.
          ao*=1.-.38*pow(max(0.,cos(a*6.)),20.)*step(h,.99);
          // THE HOLES: torn on downwards as the sand sinks; inside it is dark; sand on their lower lip. Shut: a dark damp plug.
          for(int i=0;i<${sandRules.HOLES};i++){vec4 H=holes[i];if(H.w==0.)continue;float da=a-H.x;da-=6.2832*floor(da/6.2832+.5);vec2 d=vec2(da*max(.2,vR),0.);float y=clamp(h,H.z,H.y);d.y=(h-y)*tall;d+=.010*(vec2(vn(q*70.+H.x),vn(q*70.+5.))-.5);float l=length(d),t=clamp((H.y-y)/max(.001,H.y-H.z),0.,1.),r=H.w>0.?mix(.016,.034,t)*(H.y-H.z>.03?1.:1.1):.05;
            if(H.w>0.){float in_=smoothstep(r+.003,r-.003,l);c*=1.-.45*smoothstep(r+.10,r,l)*(1.-in_);c=mix(c,vec3(.24,.18,.11),smoothstep(r+.013,r+.004,l)*(1.-in_)*(.35+.65*vn(vec2(atan(d.y,d.x)*7.,H.x*9.)))*near);c=mix(c,vec3(.012,.008,.005),in_);ao=mix(ao,.5,in_);
              // (Dust on the cloth below it.)
              c=mix(c,vec3(.24,.155,.075),.45*smoothstep(.09,.0,abs(d.x)-.02)*smoothstep(0.,-.02,h-H.z)*smoothstep(-.34,-.02,h-H.z)*vn(vec2(u*40.,v*5.)));}
            else c=mix(c,vec3(.030,.018,.009)*(.7+.6*fine),.85*smoothstep(r+.05,r*.4,l+.03*mid));}
        }
        gl_FragColor=vec4(look_(vP,N,c,clamp(ao,.1,1.)),1.);}`});
    o.bag=new g3.Mesh(g,cloth);o.bag.frustumCulled=false;o.bag.matrixAutoUpdate=false;o.bag.name='sandbag';scene.add(o.bag);o.shade=W.cast(o.bag);o.cloth=c;o.g=g;o.holes=holes;o.fill=fill;o.laid=1;o.long=cloth.uniforms.tall;
    // THE ROPE.
    const r={P:Array.from({length:25},()=>[0,0,0]),r:.055,run:0,b:{gone:false},f:{look:5,tone:1.15}};o.rope=partArt.ropes([r]);o.line=r;o.mesh=new g3.Mesh(o.rope.g,W.metal());o.mesh.frustumCulled=false;scene.add(o.mesh);o.meshShade=W.cast(o.mesh);
    // THE SAND: grains drawn long by their speed, each a small sheet that falls by itself (its whole way is reckoned on the graphics card).
    const N=o.N=5200,q=new g3.PlaneGeometry(2,2),f=new g3.InstancedBufferGeometry();f.index=q.index;f.setAttribute('position',q.attributes.position);o.a=new g3.InstancedBufferAttribute(new Float32Array(N*4).fill(-99),4);o.v=new g3.InstancedBufferAttribute(new Float32Array(N*4),4);for(const [k,b] of [['from',o.a],['vel',o.v]]){b.setUsage(g3.DynamicDrawUsage);f.setAttribute(k,b);}f.instanceCount=N;o.at=0;o.t={value:0};
    // Air holds the grains back: they never fall faster than FALL; the finer, the sooner.
    const sand=W.make({transparent:true,depthWrite:false,side:g3.DoubleSide,blending:g3.NormalBlending,uniforms:{now:o.t,eye_:{value:new V3()}},vertexShader:`attribute vec4 from,vel;uniform float now;uniform vec3 eye_;varying vec3 vP;varying vec2 vU;varying float vK,vD;
      void main(){float age=now-from.w,dice=fract(from.w*917.3+vel.x*31.7+vel.z*17.1),d2=fract(dice*57.31);vU=position.xy;vD=dice;vK=0.;vP=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);if(age<0.||age>vel.w)return;
        float k=1.25+.7*d2,e=exp(-k*age);vec3 T=vec3(0.,-(9.6-2.6*d2),0.),c=from.xyz+T*age+(vel.xyz-T)*(1.-e)/k,s=T+(vel.xyz-T)*e;c.xz+=vec2(sin(dice*40.+age*2.1),cos(dice*70.+age*1.7))*.055*age*age;
        vec3 w=(modelMatrix*vec4(c,1.)).xyz,a=mat3(modelMatrix)*s;float v=length(a);a/=max(v,.01);vec3 to=eye_-w;float far=length(to);vec3 side=normalize(cross(a,to));
        float wide=max((.0075+.0105*dice)*(1.+1.3*age),far*.00125),half_=.045+v*.019;w+=a*position.y*half_+side*position.x*wide;vP=w;vK=(1.-smoothstep(.45,1.,age/vel.w))*smoothstep(.12,.5,far)*mix(1.,.62,smoothstep(.0,1.2,age));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader:'varying vec3 vP;varying vec2 vU;varying float vK,vD;void main(){float a=(1.-vU.x*vU.x)*(1.-pow(abs(vU.y),3.))*vK;if(a<.02)discard;gl_FragColor=vec4(soft_(vP,mix(vec3(.215,.116,.036),vec3(.43,.255,.090),vD)*(.92+.16*vU.x)),a);}'});
    o.sand=new g3.Mesh(f,sand);o.sand.frustumCulled=false;o.sand.renderOrder=6;scene.add(o.sand);
    // THE DUST.
    const D=o.D=130,b=new g3.InstancedBufferGeometry();b.index=q.index;b.setAttribute('position',q.attributes.position);o.da=new g3.InstancedBufferAttribute(new Float32Array(D*4),4);o.dh=new g3.InstancedBufferAttribute(new Float32Array(D*2),2);for(const [k,w] of [['at',o.da],['how',o.dh]]){w.setUsage(g3.DynamicDrawUsage);b.setAttribute(k,w);}b.instanceCount=D;
    const dust=W.make({transparent:true,depthWrite:false,vertexShader:'attribute vec4 at;attribute vec2 how;varying vec3 vP;varying vec2 vU,vH;varying float vF;void main(){vU=position.xy;vH=how;vec3 c=(modelMatrix*vec4(at.xyz,1.)).xyz;vP=c;vec4 v=viewMatrix*vec4(c,1.);vF=smoothstep(.4,1.8,-v.z);v.xy+=position.xy*at.w;gl_Position=how.x>.001?projectionMatrix*v:vec4(2.,2.,2.,1.);}',
      fragmentShader:'varying vec3 vP;varying vec2 vU,vH;varying float vF;void main(){float r=length(vU),n=vn(vU*1.6+vH.y*37.)*.6+vn(vU*4.1+vH.y*91.)*.4,a=vH.x*vF*(1.-smoothstep(.05,1.,r+(.5-n)*.95));if(a<.004)discard;gl_FragColor=vec4(soft_(vP+vec3(vU*.1,0.),vec3(.34,.212,.100)),a);}'});
    o.dust=new g3.Mesh(b,dust);o.dust.frustumCulled=false;o.dust.renderOrder=7;scene.add(o.dust);o.P=Array.from({length:D},()=>({t:9,T:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1,k:.1,d:random()}));o.turn=0;o.prev=[];o.rest=0;o.wet=0;
    if(typeof audio!=='undefined'&&audio.part)for(const k in sandTones.MAKE)sandTones.get(k);return o;
  }
  const grain=(o,p,v,born,life)=>{const i=o.at++%o.N*4;o.a.array.set([p[0],p[1],p[2],born],i);o.v.array.set([v[0],v[1],v[2],life],i);};
  const puff=(o,p,v,s,k,T)=>{Object.assign(o.P[o.turn++%o.D],{t:0,T,x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2],s,k});};
  // ---------- each picture ----------
  function view(camera,dt,root){
    if(!made){made=make();if(!made)return;}
    const o=made,A=M.any,q=A.q;clock=o.t.value=o.t.value+dt;if(clock>600)o.t.value=0;/* (grains of before: gone at once, only then) */if(root)inv.copy(root.matrixWorld).invert();else inv.identity();ear.setFromMatrixPosition(camera.matrixWorld);o.sand.material.uniforms.eye_.value.copy(ear);ear.applyMatrix4(inv);camera.getWorldDirection(way).transformDirection(inv);
    // The bag where the kit has it; laid anew when it has sunk in a little.
    const w=X.by[mach.pre+'bag'],m=w.m,T=w.T;o.bag.matrix.set(m[0],m[1],m[2],T[0],m[3],m[4],m[5],T[1],m[6],m[7],m[8],T[2],0,0,0,1).premultiply(back);o.bag.matrixWorldNeedsUpdate=true;if(root)o.bag.updateMatrixWorld(true);
    if(Math.abs(q.sand-o.laid)>.004||q.sand!==o.laid&&(q.sand===0||q.sand===1)){o.laid=q.sand;o.cloth.lay(q.sand);for(const k of ['position','normal','how'])o.g.attributes[k].needsUpdate=true;}
    o.fill.value=q.sand;o.long.value=B.long(q.sand);for(let i=0;i<o.holes.length;i++){const h=q.holes[i];if(h)o.holes[i].set(h.a,h.h,B.low(h,q.sand),h.shut?-1:1);else o.holes[i].w=0;}
    const l=X.ROPES.find(r=>r.name===mach.pre+'main');if(l&&l.P.length===25){l.P.forEach((p,i)=>{const v=mach.in(p);o.line.P[i][0]=v[0];o.line.P[i][1]=v[1];o.line.P[i][2]=v[2];});o.rope.lay();}if(him){for(const [e,s] of [[o.bag,o.shade],[o.mesh,o.meshShade]])if(s){s.visible=root.visible;s.matrix.multiplyMatrices(root.matrixWorld,e===o.bag?o.bag.matrix:o.line.I||(o.line.I=new M4()));s.matrixWorldNeedsUpdate=true;}}
    // ---------- it runs ----------
    const e=o.bag.matrix.elements,out=(p,k=1)=>[e[0]*p[0]+e[4]*p[1]+e[8]*p[2]+e[12]*k,e[1]*p[0]+e[5]*p[1]+e[9]*p[2]+e[13]*k,e[2]*p[0]+e[6]*p[1]+e[10]*p[2]+e[14]*k],now=o.t.value,v0=q.v,dv=[];
    const RATE=860;q.holes.forEach((h,i)=>{
      if(h.shut||q.sand<=0){o.prev[i]=null;return;}const y=B.low(h,q.sand),p=B.place(h.a,y,q.sand),at=out(p),n=out([sin(h.a),0,cos(h.a)],0),was=o.prev[i]&&o.prev[i].h===h?o.prev[i].at:at,c=RATE*dt*(h.t<.35?1.7:1)*min(1,q.sand*8)+(o.rest||0),k=min(400,floor(c));o.rest=c-floor(c);o.prev[i]={h,at};
      // (The sand's weight over the hole drives it out.)
      const s=.75+1.0*sqrt_(max(0,B.level(q.sand)-y+.1))+(h.t<.35?1.3*(1-h.t/.35):0);for(let j=0;j<k;j++){const u=(j+random())/k,a=random()*6.283,b=random()*.022,z=.10+.22*random()*random();grain(o,[was[0]+(at[0]-was[0])*u+cos(a)*b,was[1]+(at[1]-was[1])*u+sin(a)*b,was[2]+(at[2]-was[2])*u+sin(a*3)*b*.6],[n[0]*s*(1+.24*(random()-.5))+cos(a)*z,v0+.15+sin(a)*z*1.2,n[2]*s*(1+.24*(random()-.5))+sin(a*1.7)*z],now-dt*(1-u),2.0+.7*random());}
      dv.push([at,n,s]);});
    o.wet+=dt*17*dv.length;while(o.wet>=1){o.wet--;const [at,n,s]=dv[floor(random()*dv.length)],u=.15+1.5*random(),r=.10*u;puff(o,[at[0]+n[0]*s*u*.62+(random()-.5)*r,at[1]+v0*u*.5-3.6*u*u,at[2]+n[2]*s*u*.62+(random()-.5)*r],[n[0]*.35+(random()-.5)*.5,v0*.35-2.2*u,n[2]*.35+(random()-.5)*.5],.16+.26*u,.10+.05*random(),1.0+.8*random());}
    // The bin fills it.
    if(q.fill){const a=room.spout,b=room.mouth,n=floor(1400*dt*(q.sand<.9?1:.3)+random());for(let j=0;j<n;j++){const x=(random()-.5)*.30,u=random();grain(o,[a[0]+x,a[1]-.02*random(),a[2]+(random()-.5)*.08],[(b[0]-a[0]-x*.6)/.36,-1.0+.3*random(),(b[2]-a[2])/.36+.2*(random()-.5)],now-dt*u,.36);}if(random()<dt*14)puff(o,[b[0]+(random()-.5)*.5,b[1]+.1,b[2]+(random()-.5)*.5],[(random()-.5)*.7,.3,(random()-.5)*.7],.3,.13,1.2);}
    for(const [what,at] of A.puffs.splice(0)){const p=out(B.place(at.a,at.h,q.sand)),n=out([sin(at.a),0,cos(at.a)],0);for(let j=0;j<12;j++){const s=.6+2.2*random();puff(o,p.map((v,i)=>v+n[i]*.06),[n[0]*s+(random()-.5)*1.4,v0+(random()-.2)*1.3,n[2]*s+(random()-.5)*1.4],.10+.16*random(),.30,.5+.6*random());}for(let j=0;j<70;j++){const s=1+3.2*random();grain(o,p,[n[0]*s+(random()-.5)*2.2,v0+(random()-.25)*2.6,n[2]*s+(random()-.5)*2.2],now-random()*dt,.7+.6*random());}}
    o.a.needsUpdate=o.v.needsUpdate=true;
    o.P.forEach((p,j)=>{p.t+=dt;const u=p.t/p.T;if(u>=1){o.dh.array[j*2]=0;return;}const k=exp(-dt*1.7);p.vx*=k;p.vy*=k;p.vz*=k;p.vy-=.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;o.da.array.set([p.x,p.y,p.z,p.s*(1+2.2*Math.sqrt(u))],j*4);o.dh.array[j*2]=p.k*min(1,u*9)*(1-u);o.dh.array[j*2+1]=p.d;});o.da.needsUpdate=o.dh.needsUpdate=true;
    // ---------- heard: from its side, softer farther off ----------
    const yaw=Math.atan2(-way.x,-way.z),hear=(at,r)=>{const x=at[0]-ear.x,y=at[1]-ear.y,z=at[2]-ear.z,d=hypot(x,y,z);return [.10+.90/(1+(d/r)**2),(x*cos(yaw)-z*sin(yaw))/(hypot(x,z)||1)*min(1,hypot(x,z)/2)];};
    if(typeof audio!=='undefined'&&audio.part){for(const [name,v,at,pitch] of A.loud.splice(0)){const [k,pan]=hear(at,16);audio.part(sandTones.get(name),{v:v*k,pan,pitch,rate:sandTones.RATE});}
      const [k,pan]=hear(room.middle(M),7);audio.partLoop(key,sandTones.get('run'),q.flow?k*(q.flow>1?.95:.62)*min(1,q.sand*8):0,pan,q.flow>1?1.06:.94,sandTones.RATE);}else A.loud.length=0;
  }
  const sqrt_=Math.sqrt;
  return {view,halt(){if(typeof audio!=='undefined'&&audio.partLoop)audio.partLoop(key,null,0);},get made(){return made;}};
};
if(typeof module!=='undefined')module.exports={sandTones,sandCloth};
