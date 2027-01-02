'use strict';
// THE OLD MINE BLOWS UP (old-mine.js; browser only): a flash, fire that is torn to smoke, dust that runs out along the rock, sparks, pieces of its iron that spin and stick in the rock, stones, soot, and a thin smoke from the place for a while.
// mineBlast(scene, light, level, H) -> {boom(at, out, M), step(dt), view(camera, dt, on), clear(), dust(at, out, n, o), stones(at, out, n, o)}: one for each part of him: all of it lives in that part's metres (H: levelFrame), so it goes with him.
function mineBlast(scene,light,level,H,tone=1/* SECRET: how bright its stones are */){
  const T=THREE,V=T.Vector3,{random,min,max,hypot,exp,sin,cos,PI,abs,floor,sqrt}=Math,{unit,cross,hash,ease,mix}=mineTools,grain={value:mineGrain()},A=(a,b)=>a+(b-a)*random();
  const all=new T.Group();all.matrixAutoUpdate=false;all.name='mine blast';scene.add(all);const sky=level.outside&&level.outside.sky,giant=level.world&&level.world.world&&level.body;
  const F=(x,y,z)=>H.F(x,y,z),slope=(x,y,z)=>{const e=.12;return unit([F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)]);};
  // ---------- smoke, fire, dust: soft balls that turn to the eye, eaten away from their rims ----------
  const NP=420,puffs=Array.from({length:NP},()=>({t:9,life:0})),pa=new Float32Array(NP*4),pb=new Float32Array(NP*4),pc=new Float32Array(NP*2),pw=new Float32Array(NP*4);let np=0;
  const pg=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2);pg.index=quad.index;pg.setAttribute('position',quad.attributes.position);for(const [k,a,n] of [['at',pa,4],['look',pb,4],['dice',pc,2],['wall',pw,4]])pg.setAttribute(k,new T.InstancedBufferAttribute(a,n).setUsage(T.DynamicDrawUsage));
  const day=giant?'vec3 day(vec3 N,vec3 p){return skyCol*(.80+.35*N.y)+sunCol*.62*max(0.,dot(N,sun)*.6+.4)+fires(p,N)*1.4;}':sky?'vec3 day(vec3 N,vec3 p){return ambient(N)*1.5+SUNLIGHT*.30*max(0.,dot(N,sunAt)*.62+.38)+lamps(p,N)*.8;}':'vec3 day(vec3 N,vec3 p){return mix(vec3(.34,.33,.31),vec3(.80,.80,.76),N.y*.5+.5)+fires(p,N)*1.4;}';
  const smoke=new T.Mesh(pg,new T.ShaderMaterial({uniforms:{...light.U,oldGrain:grain},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec4 at,look,wall;attribute vec2 dice;varying vec2 u,g,soft;varying vec4 k;varying vec3 wp,X,Y,Z;void main(){k=look;float a=dice.x*6.283+dice.y,c=cos(a),s=sin(a);u=position.xy;g=vec2(c*u.x-s*u.y,s*u.x+c*u.y)*.27+dice.x*7.3;
      vec4 w=modelMatrix*vec4(at.xyz,1.),v=viewMatrix*w;X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);Z=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);wp=w.xyz;float r=at.w,far=-v.z;
      // (soft: how far this corner is before the wall, so that smoke never ends at it in a line; and from near by it is without grain.)
      soft=vec2(wall.w<-9e3?9.:dot(wp+(X*position.x+Y*position.y)*r-(modelMatrix*vec4(wall.xyz*wall.w,1.)).xyz,mat3(modelMatrix)*wall.xyz),smoothstep(1.5,8.,far));v.xy+=position.xy*r;gl_Position=projectionMatrix*v;
      // (Drawn a little before where it is: so no rock cuts a hard line into it. Right before the eye it thins out.)
      vec4 q=projectionMatrix*vec4(v.xy,v.z+min(r*.8,max(0.,far-.5)),1.);gl_Position.z=q.z/q.w*gl_Position.w;k.y*=smoothstep(.2,1.3,far);if(look.y<=.002)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:light.glsl+`uniform sampler2D oldGrain;varying vec2 u,g,soft;varying vec4 k;varying vec3 wp,X,Y,Z;${day}
      // k: heat, how thick it is, how far eaten away, pale (dust 1 .. smoke 0).
      void main(){float r=length(u);if(r>1.)discard;vec4 a=texture2D(oldGrain,g),b=texture2D(oldGrain,g*2.7+.3+k.z*.05),e=texture2D(oldGrain,g+vec2(.012,0.)),f=texture2D(oldGrain,g+vec2(0.,.012));float n=a.r*.62+b.r*.26+a.g*.16,body=1.-r*r,d=smoothstep(.0,.50,body*1.15+(n-.54)*(1.7+.7*k.w)-k.z*1.45),A=d*k.y*smoothstep(0.,.25,1.-r)*smoothstep(-.30,.55,soft.x);if(A<.004)discard;n=mix(.5,n,.45+.55*soft.y);
        vec2 l=u*.85+(vec2(a.r-e.r,a.r-f.r))*(2.+3.*soft.y);vec3 N=normalize(X*l.x+Y*l.y+Z*sqrt(max(.05,1.-dot(l,l)*.8)));vec3 c=mix(mix(vec3(.040,.034,.030),vec3(.150,.128,.110),n),mix(vec3(.300,.235,.165),vec3(.500,.410,.300),n),k.w)*day(N,wp)*mix(vec3(1.),vec3(1.16,1.,.80),k.w);
        // Fire: white where it is thick and new, then yellow, red, black.
        float h=k.x*clamp(body*.75+n*1.1-.18,0.,1.35);vec3 fire=vec3(1.,.30,.045)*smoothstep(.10,.55,h)*3.2+vec3(1.,.62,.20)*smoothstep(.45,.95,h)*6.5+vec3(1.,.92,.75)*smoothstep(.85,1.3,h)*11.;
        vec3 s=seen(c*(1.-.6*min(1.,k.x))+fire,wp);gl_FragColor=vec4(s*A,A*(1.-.35*min(1.,k.x)));}`}));
  smoke.frustumCulled=false;smoke.renderOrder=33;all.add(smoke);
  const nowall=[0,0,0,-1e4];
  // o: {v: way and speed, size: [from, to], life, heat, cool: s, thick, pale, drag, rise, wait, wall: [its way out, how far along it: m]}
  function puff(at,o){const i=np++%NP,q=puffs[i];Object.assign(q,{t:-(o.wait||0),life:o.life,p:[...at],v:[...o.v],size:o.size,heat:o.heat||0,cool:o.cool||.3,thick:o.thick??.8,pale:o.pale??.2,drag:o.drag??3,rise:o.rise??.3,flat:o.flat||null});q.wall=o.wall||nowall;q.spin=A(-.5,.5);return q;}
  // ---------- sparks: streaks along their way ----------
  const NS=170,sparks=Array.from({length:NS},()=>({t:9,life:0,p:[0,0,0],v:[0,0,0]})),sa=new Float32Array(NS*4),sb=new Float32Array(NS*3);let ns=0;const sg=new T.InstancedBufferGeometry();sg.index=quad.index;sg.setAttribute('position',quad.attributes.position);for(const [k,a,n] of [['at',sa,4],['vel',sb,3]])sg.setAttribute(k,new T.InstancedBufferAttribute(a,n).setUsage(T.DynamicDrawUsage));
  const fire=new T.Mesh(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec4 at;attribute vec3 vel;varying vec2 u;varying float h;void main(){u=position.xy;h=at.w;vec4 a=modelViewMatrix*vec4(at.xyz,1.),b=modelViewMatrix*vec4(at.xyz-vel*.030,1.);vec2 d=a.xy-b.xy;float l=length(d);d=l>1e-4?d/l:vec2(0.,1.);vec4 v=mix(b,a,position.y*.5+.5);float w=max(.008,-v.z*.0014)*(.5+.5*h);v.xy+=vec2(-d.y,d.x)*position.x*w+d*position.y*w;gl_Position=h>.01?projectionMatrix*v:vec4(2.,2.,2.,1.);}`,
    fragmentShader:'varying vec2 u;varying float h;void main(){float a=(1.-u.x*u.x)*smoothstep(-1.,.6,u.y);gl_FragColor=vec4((vec3(1.,.36,.06)*min(1.,h*1.8)+vec3(.5,.55,.35)*smoothstep(.45,1.,h))*a*1.35,a);}'}));
  fire.frustumCulled=false;fire.renderOrder=34;all.add(fire);
  function spark(at,v,life){const q=sparks[ns++%NS];q.t=0;q.life=life;q.p=[...at];q.v=[...v];}
  // ---------- what is thrown: torn plates of its shell, its horns, stones ----------
  const lump=(()=>{const g=new T.IcosahedronGeometry(1,1),P=g.attributes.position,seen_=new Map();for(let i=0;i<P.count;i++){const k=[0,1,2].map(j=>P.array[i*3+j].toFixed(2)).join();if(!seen_.has(k))seen_.set(k,.62+.55*random());const s=seen_.get(k);P.setXYZ(i,P.getX(i)*s*1.15,P.getY(i)*s*.8,P.getZ(i)*s);}g.computeVertexNormals();return g;})();
  // A piece of the shell: bent, thick, its rim torn.
  const plate=(()=>{const N=11,P=[],I=[],ring=[],rim=Array.from({length:N},(_,i)=>.62+.5*hash(i,3)),z=(x,y)=>-.42*(x*x+y*y*.8)+.05*sin(x*9+y*5);for(const d of [0,-.13]){const c=P.length/3;P.push(0,0,z(0,0)+d);for(const k of [.55,1])for(let i=0;i<N;i++){const a=i/N*2*PI,r=rim[i]*k,x=cos(a)*r*1.15,y=sin(a)*r*.8;P.push(x,y,z(x,y)+d);}ring.push(c);for(let i=0;i<N;i++){const e=(i+1)%N,a=c+1+i,b=c+1+e,p=c+1+N+i,q=c+1+N+e;I.push(c,a,b,a,p,q,a,q,b);}}for(let i=0;i<N;i++){const e=(i+1)%N,a=ring[0]+1+N+i,b=ring[0]+1+N+e,c=ring[1]+1+N+i,d=ring[1]+1+N+e;I.push(a,c,d,a,d,b);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const f=g.toNonIndexed();f.computeVertexNormals();return f;})();
  const horn=(()=>{const g=new T.LatheGeometry([[.001,-1],[.36,-.98],[.36,-.30],[.42,-.27],[.42,-.12],[.34,-.06],[.15,.95],[.001,1.02]].map(q=>new T.Vector2(...q)),12);return g.toNonIndexed();})();
  const kinds=[['lump',lump,64,1],['plate',plate,30,0],['horn',horn,14,0]].map(([name,g,N,stone])=>{
    const heat=new T.InstancedBufferAttribute(new Float32Array(N*2),2).setUsage(T.DynamicDrawUsage);g.setAttribute('hot',heat);const mm=mineMaterial(light,level,{uniforms:{oldGrain:grain},vertex:`attribute vec2 hot;varying vec2 hh;void main(){hh=hot;vec3 p=(instanceMatrix*vec4(position,1.)).xyz,n=mat3(instanceMatrix)*normal;op=position;on=normal;vec4 v=modelMatrix*vec4(p,1.);wp=v.xyz;ey=cameraPosition-wp;wn=mat3(modelMatrix)*normalize(n);gl_Position=projectionMatrix*viewMatrix*v;}`,
      paint:`varying vec2 hh;${MINE_GLSL}void paint(out vec3 col,out vec3 N,out float rough,out float ao,out float met,out vec3 glow){vec3 n=normalize(wn);if(dot(n,ey)<0.)n=-n;vec3 w=pow(abs(on)+.01,vec3(4.));w/=w.x+w.y+w.z;vec4 a=gr(op*.4+hh.y,w),b=gr(op*1.3+hh.y,w);ao=.9;glow=vec3(0.);
        ${stone?'col=mix(vec3(.120,.090,.060),vec3(.330,.250,.165),a.r*.6+b.r*.4)*(.6+.8*b.a)*'+tone.toFixed(2)+';rough=.95;met=0.;':'float r=smoothstep(.42,.60,a.r*.6+b.r*.4),e=smoothstep(.55,1.05,length(op.xy));col=mix(vec3(.050,.050,.054),vec3(.110,.046,.018),r)*(.5+.9*b.r);col=mix(col,vec3(.36,.34,.32),e*.35*(1.-r));rough=mix(.45,.9,r);met=(1.-r)*.7;glow=(vec3(1.,.22,.03)*2.6*e+vec3(1.,.5,.12)*2.*e*e)*hh.x*(.4+.9*b.r);'}N=bent(n,a.r*1.5+b.r*.7,.06);}`});
    const m=new T.InstancedMesh(g,mm.mat,N);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;all.add(m);return {name,m,N,heat,stone,next:0,l:Array.from({length:N},()=>({t:9,life:0,p:new V(),v:new V(),q:new T.Quaternion(),w:new V(),s:new V(1,1,1),trail:0,rest:0}))};});
  function toss(kind,at,v,s,life,o={}){const K=kinds[kind],i=K.next++%K.N,b=K.l[i];b.t=-(o.wait||0);b.life=life;b.p.set(...at);b.v.set(...v);b.q.set(A(-1,1),A(-1,1),A(-1,1),A(-1,1)).normalize();b.w.set(A(-1,1),A(-1,1),A(-1,1)).multiplyScalar(o.spin??16);b.s.set(...s);b.trail=o.trail||0;b.rest=0;b.hot=o.hot||0;b.stick=!!o.stick;K.heat.setX(i,0);K.heat.setY(i,random()*7);}
  // ---------- the flash, and its light on all that is round it ----------
  const flash=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{k:{value:0},turn:{value:0}},transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,vertexShader:'uniform float turn;varying vec2 u;void main(){float c=cos(turn),s=sin(turn);u=vec2(c*position.x-s*position.y,s*position.x+c*position.y);vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);float r=length(modelMatrix[0].xyz);v.xy+=position.xy*r;v.z+=min(1.2,max(0.,-v.z-.4));gl_Position=projectionMatrix*v;}',
    fragmentShader:'uniform float k;varying vec2 u;void main(){float r=length(u);if(r>1.)discard;float a=atan(u.y,u.x),ray=.55+.45*pow(abs(sin(a*2.5+1.)*cos(a*3.5)),1.5),g=pow(1.-r,2.6)*1.5+pow(max(0.,1.-r/(.35+.6*ray)),2.)*1.6;gl_FragColor=vec4(vec3(1.,.74,.44)*g*k,1.);}'}));
  flash.frustumCulled=false;flash.visible=false;flash.renderOrder=35;all.add(flash);
  const slots=light.slots(2),lights=[{t:99},{t:99}];let nl=0,burn=9;
  // ---------- soot on the rock, and what still glows in it ----------
  const scars=[],soot=new T.ShaderMaterial({uniforms:{oldGrain:grain},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.ZeroFactor,vertexShader:'attribute vec4 q;varying vec4 u;void main(){u=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D oldGrain;varying vec4 u;void main(){float r=length(u.xy),a=atan(u.y,u.x),n=texture2D(oldGrain,u.xy*.33+u.z).r,m=texture2D(oldGrain,u.xy*1.3+u.z).r,ray=texture2D(oldGrain,vec2(a*.95,r*.05+u.z)).r;float d=(1.-smoothstep(.25,1.,r/(1.05+1.15*ray)+(n-.5)*.5))*(.80+.35*m),core=1.-smoothstep(.15,.75,r+(m-.5)*.4);gl_FragColor=vec4(mix(vec3(1.),mix(vec3(.20,.17,.15),vec3(.045,.038,.034),core),clamp(d,0.,1.)*u.w),1.);}`}),
    glowMat=()=>new T.ShaderMaterial({uniforms:{oldGrain:grain,k:{value:1}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,blending:T.AdditiveBlending,vertexShader:'attribute vec4 q;varying vec4 u;void main(){u=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform sampler2D oldGrain;uniform float k;varying vec4 u;void main(){float r=length(u.xy),m=texture2D(oldGrain,u.xy*1.1+u.z).g,n=texture2D(oldGrain,u.xy*.6+u.z).r,c=smoothstep(.70,.90,m)*(1.-smoothstep(.15,.95,r+(n-.5)*.6)),h=c*k*(.6+.8*n);gl_FragColor=vec4(vec3(1.,.26,.04)*h*1.3+vec3(1.,.7,.3)*max(0.,h-.6),1.);}`});
  // Laid on the rock as it is once all that was torn away is gone.
  function scar(e){
    const n=e.out,h=hypot(n[0],n[2])||1,s=[n[2]/h,0,-n[0]/h],u=cross(n,s),N=22,R=1.9*e.size,P=[],Q=[],I=[],ok=[];
    for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const a=(i/N*2-1)*R,b=(j/N*2-1)*R,q=[0,1,2].map(k=>e.at[k]+s[k]*a+u[k]*b+n[k]*1.1);let c=0,d=9;for(let k=0;k<44&&c<2.6;k++){d=F(q[0]-n[0]*c,q[1]-n[1]*c,q[2]-n[2]*c);if(d<.012)break;c+=max(.014,min(.4,d*.85));}ok.push(d<.02?c:-1);c-=.018;P.push(q[0]-n[0]*c,q[1]-n[1]*c,q[2]-n[2]*c);Q.push(a/e.size,b/e.size,e.dice,1);}
    const W=N+1;for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const l=[(j-1)*W+i-1,(j-1)*W+i,j*W+i-1,j*W+i],z=l.map(q=>ok[q]);if(z.some(v=>v<0)||max(...z)-min(...z)>.5*e.size)continue;I.push(l[0],l[1],l[3],l[0],l[3],l[2]);}
    if(!I.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('q',new T.Float32BufferAttribute(Q,4));g.setIndex(I);const a=new T.Mesh(g,soot),b=new T.Mesh(g,glowMat());for(const m of [a,b]){m.frustumCulled=false;m.renderOrder=2;all.add(m);}scars.push({a,b,t:0,M:e.M,g});if(scars.length>12)wipe(scars.shift());
  }
  const wipe=s=>{all.remove(s.a,s.b);s.g.dispose();s.b.material.dispose();};
  // ---------- it bursts ----------
  const later=[],sources=[];
  function boom(at,out,M){
    const z=M?M.size:1,n=unit(out),h=hypot(n[0],n[2])||1,s=[n[2]/h,0,-n[0]/h],u=cross(n,s),go=(a,b,c)=>[0,1,2].map(i=>s[i]*a+u[i]*b+n[i]*c),from=(k=.3)=>at.map(v=>v+A(-k,k)*z);
    const wall=[...n,at[0]*n[0]+at[1]*n[1]+at[2]*n[2]-.30*z],puffed=(q,o)=>puff(q,{...o,wall});
    const dome=(low=.12)=>{const g=random()*2*PI,c=low+(1-low)*random(),r=sqrt(max(0,1-c*c));return [cos(g)*r,sin(g)*r,c];};
    burn=0;flash.position.set(...at.map((v,i)=>v+n[i]*.5));flash.material.uniforms.turn.value=random()*6;flash.scale.setScalar(6.8*z);lights[nl++%2]={t:0,at:at.map((v,i)=>v+n[i]*1.1),z};
    for(let i=0;i<18;i++){const d=dome(),v=A(3.5,11)*z;puffed(from(.25),{v:go(d[0]*v,d[1]*v,d[2]*v),size:[A(.45,.7)*z,A(1.0,1.6)*z],life:A(.8,1.5),heat:A(1.0,1.35),cool:A(.16,.34),thick:.95,pale:.05,drag:6.5,rise:1.1});}
    for(let i=0;i<30;i++){const d=dome(.05),v=A(1.5,8)*z;puffed(from(.4),{v:go(d[0]*v,d[1]*v,d[2]*v),size:[A(.4,.8)*z,A(.9,2.3)*z],life:A(1.5,4.0),heat:A(.3,.8),cool:A(.08,.2),thick:A(.45,.85),pale:A(.02,.36),drag:3.3,rise:A(.35,1.35),wait:A(0,.06)});}
    // (Fingers: they shoot out ahead of the rest, thin at their ends.)
    for(let j=0;j<7;j++){const d=dome(.0),k=A(9,19)*z;for(let i=0;i<6;i++){const v=k*(1-i*.13);puffed(at.map(v=>v+A(-.1,.1)),{v:go(d[0]*v,d[1]*v,d[2]*v+.8),size:[(.16+.05*i)*z,(.34+.13*i)*z],life:A(.7,1.3)+i*.12,heat:i>3?.8:.25,cool:.14,thick:.8,pale:.16,drag:5.2,rise:-.8});}}
    for(let i=0;i<32;i++){const g=(i+random())/32*2*PI,v=A(7,15)*z;puffed(at.map((v,k)=>v-n[k]*.25*z+go(cos(g)*.4,sin(g)*.4,0)[k]),{v:go(cos(g)*v,sin(g)*v,.4),size:[A(.25,.45)*z,A(.75,1.35)*z],life:A(1.6,3.4),thick:A(.45,.75),pale:A(.75,1),drag:5.4,rise:-.15});}
    for(let i=0;i<78;i++){const d=dome(-.05),v=A(6,26);spark(from(.2),go(d[0]*v,d[1]*v,d[2]*v),A(.25,1.15));}
    for(let i=0;i<17;i++){const d=dome(.02),v=A(7,21),k=A(.07,.19)*z;toss(1,from(.3),go(d[0]*v,d[1]*v+1.5,d[2]*v),[k,k*A(.7,1.2),k],A(5,8),{hot:A(.5,1.1),trail:i<6?.55:0,stick:random()<.6,spin:26});}
    for(let i=0;i<5;i++){const d=dome(.1),v=A(8,17);toss(2,from(.3),go(d[0]*v,d[1]*v+2,d[2]*v),[.10*z,.13*z,.10*z],A(5,8),{hot:.6,trail:i<2?.5:0,stick:random()<.5,spin:22});}
    stones(at,out,20,{speed:9,size:.10*z});sources.push({at:at.map((v,i)=>v-n[i]*.2*z),n,t:0,z});if(sources.length>6)sources.shift();if(!(M&&M.plate))later.push({t:.30,at,out:n,size:z,dice:random(),M});
  }
  // o: {speed, size, spread}: stones that come loose there; dust that comes with them.
  function stones(at,out,n,o={}){for(let i=0;i<n;i++){const v=[A(-1,1),A(-.6,1),A(-1,1)],l=(o.speed||5)*A(.25,1),k=(o.size||.08)*A(.4,1.5);toss(0,at.map(q=>q+A(-1,1)*(o.spread||.35)),v.map((q,j)=>q*l*.7+out[j]*l),[k,k*A(.7,1),k*A(.7,1.1)],A(2.4,4.5),{spin:14});}}
  function dust(at,out,n,o={}){for(let i=0;i<n;i++)puff(at.map(q=>q+A(-1,1)*(o.spread||.4)),{v:[0,1,2].map(j=>out[j]*(o.speed||1.2)*random()+A(-.4,.4)*(o.speed||1.2)+(j===1?o.up||0:0)),size:(o.size||[.2,.7]).map(v=>v*A(.7,1.3)),life:(o.life||1.5)*A(.7,1.3),thick:(o.thick||.45)*A(.7,1.2),pale:o.pale??.9,drag:o.drag??2.6,rise:o.rise??-.25,wait:(o.wait||0)*random()});}
  // ---------- each step ----------
  const q4=new T.Quaternion(),ax=new V();
  function step(dt){
    burn+=dt;for(const l of lights)l.t+=dt;for(let i=later.length;i--;)if((later[i].t-=dt)<=0)scar(later.splice(i,1)[0]);
    for(let i=scars.length;i--;){const s=scars[i];s.t+=dt;s.b.material.uniforms.k.value=max(0,1.25*exp(-s.t*.62)-.05);s.b.visible=s.t<5;if(s.M&&s.M.state!=='gone'){wipe(s);scars.splice(i,1);}}
    for(let i=sources.length;i--;){const s=sources[i];s.t+=dt;s.due=(s.due||0)-dt;if(s.t>16)sources.splice(i,1);else if(s.due<=0){s.due=.10+.03*s.t;const k=s.t<4?1-s.t*.12:.52*(16-s.t)/12;puff(s.at.map(v=>v+A(-.35,.35)*s.z),{v:s.n.map((v,j)=>v*A(.2,.6)+A(-.15,.15)+(j===1?.5:0)),size:[.18*s.z,A(.6,1.0)*s.z],life:A(1.6,2.8),thick:.30*k,pale:A(.1,.35),drag:1.2,rise:A(.5,.9)});}}
    for(const q of puffs){if(q.t>=q.life)continue;q.t+=dt;if(q.t<0)continue;const k=exp(-q.drag*dt);for(let j=0;j<3;j++){q.v[j]*=k;q.p[j]+=q.v[j]*dt;}q.p[1]+=q.rise*dt*min(1,q.t*1.5);}
    for(const q of sparks){if(q.t>=q.life)continue;q.t+=dt;const k=exp(-1.5*dt);q.v[1]-=11*dt;for(let j=0;j<3;j++){q.v[j]*=k;q.p[j]+=q.v[j]*dt;}if(q.t>.05&&F(...q.p)<.02){const g=slope(...q.p),d=q.v[0]*g[0]+q.v[1]*g[1]+q.v[2]*g[2];if(d<0)for(let j=0;j<3;j++)q.v[j]=(q.v[j]-1.5*d*g[j])*.55;}}
    for(const K of kinds)for(let i=0;i<K.N;i++){const b=K.l[i];if(b.t>=b.life)continue;b.t+=dt;if(b.t<0||b.rest)continue;b.v.y-=16*dt;b.p.addScaledVector(b.v,dt);const w=b.w.length();if(w>.01)b.q.premultiply(q4.setFromAxisAngle(ax.copy(b.w).divideScalar(w),w*dt));
      if(b.trail>b.t&&(b.puff=(b.puff||0)-dt)<=0){b.puff=.045;puff([b.p.x,b.p.y,b.p.z],{v:[b.v.x*.08,b.v.y*.08,b.v.z*.08],size:[.05,A(.16,.30)],life:A(.5,1.0),thick:.5*(1-b.t/b.trail),pale:.15,heat:b.t<.12?.7:0,cool:.06,drag:3,rise:.2});}
      const {x,y,z}=b.p,d=F(x,y,z),r=b.s.x*.6;if(d<r&&b.t>.04){const g=slope(x,y,z),vn=b.v.x*g[0]+b.v.y*g[1]+b.v.z*g[2];b.p.x+=g[0]*min(.3,r-d);b.p.y+=g[1]*min(.3,r-d);b.p.z+=g[2]*min(.3,r-d);
        if(vn<0){const hard=-vn;if(b.stick&&hard>5){b.rest=1;b.p.set(x-g[0]*r*.5,y-g[1]*r*.5,z-g[2]*r*.5);dust([x,y,z],g,2,{size:[.08,.35],life:.7,speed:1});for(let k=0;k<5;k++)spark([x,y,z],g.map(v=>v*A(1,5)+A(-2.5,2.5)),A(.12,.4));if(api.struck)api.struck([x,y,z],hard);continue;}
          b.v.x-=1.4*vn*g[0];b.v.y-=1.4*vn*g[1];b.v.z-=1.4*vn*g[2];b.v.multiplyScalar(.62);b.w.multiplyScalar(.6);if(b.v.lengthSq()<.6&&g[1]>.6)b.rest=1;}}}
  }
  // ---------- each picture ----------
  const m4=new T.Matrix4(),s3=new V(),order=puffs.map((_,i)=>i),eye=new V(),inv=new T.Matrix4();
  function view(camera,dt,on){
    all.visible=on;if(!on){for(const i of [0,1])slots.set(i,null);return;}all.matrix.fromArray(H.fro);all.matrixWorldNeedsUpdate=true;eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv.fromArray(H.to));
    // (From the farthest to the nearest: else what lies behind is painted over what lies before.)
    for(const q of puffs)q.far=q.t<q.life&&q.t>=0?(q.p[0]-eye.x)**2+(q.p[1]-eye.y)**2+(q.p[2]-eye.z)**2:-1;order.sort((a,b)=>puffs[b].far-puffs[a].far);let n=0;
    for(const i of order){const q=puffs[i];if(q.far<0)break;const t=q.t/q.life,o=n*4,g=1-exp(-q.t*4.2),r=mix(q.size[0],q.size[1],min(1,g*.72+t*.4));pa[o]=q.p[0];pa[o+1]=q.p[1];pa[o+2]=q.p[2];pa[o+3]=r;pb[o]=q.heat*exp(-q.t/q.cool);pb[o+1]=q.thick*min(1,q.t/.035+.25)*(1-ease(.62,1,t));pb[o+2]=t*.22+t*t*.72;pb[o+3]=q.pale;q.dice=q.dice||random();pc[n*2]=q.dice;pc[n*2+1]=q.spin*q.t;pw.set(q.wall,o);n++;}
    pg.instanceCount=n;smoke.visible=n>0;for(const k of ['at','look','dice','wall'])pg.attributes[k].needsUpdate=true;
    let m=0;for(const q of sparks){if(q.t>=q.life)continue;const o=m*4;sa[o]=q.p[0];sa[o+1]=q.p[1];sa[o+2]=q.p[2];sa[o+3]=max(.02,1-q.t/q.life);sb[m*3]=q.v[0];sb[m*3+1]=q.v[1];sb[m*3+2]=q.v[2];m++;}sg.instanceCount=m;fire.visible=m>0;sg.attributes.at.needsUpdate=sg.attributes.vel.needsUpdate=true;
    for(const K of kinds){let any=false;for(let i=0;i<K.N;i++){const b=K.l[i];if(b.t>=b.life||b.t<0){m4.makeScale(0,0,0);K.m.setMatrixAt(i,m4);continue;}any=true;K.m.setMatrixAt(i,m4.compose(b.p,b.q,s3.copy(b.s).multiplyScalar(min(1,(b.life-b.t)/.7))));K.heat.setX(i,(b.hot||0)*exp(-b.t*1.3));}K.m.visible=any;if(any){K.m.instanceMatrix.needsUpdate=true;K.heat.needsUpdate=true;}}
    const f=burn<.16?exp(-burn*22):0;flash.visible=f>.02;flash.material.uniforms.k.value=f*1.7;
    lights.forEach((l,i)=>{if(l.t>1.6){slots.set(i,null);return;}const a=26*exp(-l.t*15)+4.2*exp(-l.t*3.4)*(1-l.t/1.6);slots.set(i,frameAt(H.fro,l.at),(13+4*exp(-l.t*6))*l.z,[a,a*.52*(.35+.65*exp(-l.t*5)),a*.20*(.2+.8*exp(-l.t*9))],H.part&&{part:H.part,at:l.at});});
  }
  function clear(){for(const q of puffs)q.t=q.life=0;for(const q of sparks)q.t=q.life=0;for(const K of kinds)for(const b of K.l)b.t=b.life=0;for(const s of scars.splice(0))wipe(s);later.length=sources.length=0;burn=9;for(const l of lights)l.t=99;}
  // SECRET: all its shaders are made once before it is needed (else the first blast waits half a second for them): drawn for one picture, with nothing to see of it. (Two rags of nothing keep those of the soot.)
  const rag=new T.BufferGeometry();rag.setAttribute('position',new T.Float32BufferAttribute(9,3));rag.setAttribute('q',new T.Float32BufferAttribute(12,4));const rags=[soot,glowMat()].map(m=>{const e=new T.Mesh(rag,m);e.visible=false;e.frustumCulled=false;all.add(e);return e;});
  function ahead(on){for(const e of rags)e.visible=on;if(!on)return;all.visible=true;smoke.visible=fire.visible=flash.visible=true;flash.material.uniforms.k.value=0;pb.fill(0);sa.fill(0);pg.instanceCount=sg.instanceCount=1;for(const g of [pg.attributes.look,sg.attributes.at])g.needsUpdate=true;for(const K of kinds)K.m.visible=true;}
  clear();const api={ahead,boom,step,view,clear,dust,stones,puff,spark,toss,puffs,scars,struck:null};return api;
}
if(typeof module!=='undefined')module.exports={mineBlast};
