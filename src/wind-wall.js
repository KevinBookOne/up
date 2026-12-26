'use strict';
// THE WIND WALL: a big circle of wind one cannot walk out of, round the stone giant (docs/concepts/stone-giant): the old machine in him makes it. It may
// walk, and takes along whoever is in it. From afar there is nothing to see; the grass bends, then it stands before you: dust, torn grass, leaves.
// windRules: how near, how loud, how it is seen, what it does to a body and to what is thrown (pure, Node-tested); windWall: how it looks;
// windPlay: in play, on top of any room that climbs: level.wind, which game.js, bomb.js and rope-stick.js ask (a level without it: nothing).
// Its sound: wind-sound.js. Its room: wind-room.js.
const windRules=(()=>{
  const {min,max,abs,hypot,sin,sqrt,PI}=Math;
  // From the wall inwards (m): HEAR: the wind grows louder, the grass bends; SEE: the wall is there; TOUCH: it shoves you. THICK: so far it tugs at you.
  const HEAR=15,SEE=8,TOUCH=.9,THICK=2.6;
  // HOLD: towards it you go at most so many m/s for each metre that is left: slower and slower, and never through, however fast you came.
  // FREE: the most when it is dying (m/s). HARD: how fast it may slow you (m/s2), if that is enough to stop you in time.
  // CARRY: it keeps you so far off itself as it comes on (m): it takes you along and does not shove.
  const HOLD=2,FREE=30,HARD=90,CARRY=1.4;
  // SHOVE: s of it, FORCE: how fast at most (m/s): about three steps back. TUG: along the wall (m/s2), on the ground and off it.
  const SHOVE=.95,FORCE=7.2,TUG=[13,5];
  // LIFT: stone behind you as it comes on: it lifts you over (m/s; m/s2).
  const LIFT=8,RISE=60;
  // What is thrown: from REACH m on it is blown back (BACK m/s2 at the wall), at most STOP m/s for each metre left; SWIRL: along the wall (m/s), UP: m/s2, OVER: more of
  // that right at the wall: over a stone behind it.
  const REACH=4.5,BACK=36,STOP=7,SWIRL=8,UP=11,OVER=70;
  // DIES: so long until it is still, WAKES: until it is back (s), INSIDE: only once you are so far inside (m). OUT: farther out than this it has nothing to do with it (m).
  const DIES=4,WAKES=2.5,INSIDE=3,OUT=1.5;
  const ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // How fast you may go outwards g m from it, as seen from it; w: its own speed outwards there.
  const limit=(g,w)=>HOLD*(max(0,g)-CARRY*ease(0,.7,-w));
  // The circle: its middle, its radius, how fast it walks; k: how alive (0..1), up: whether it should be.
  const circle=(x,z,r)=>({x,z,r,vx:0,vz:0,k:1,up:true});
  function step(c,dt){c.x+=c.vx*dt;c.z+=c.vz*dt;c.k=c.up?min(1,c.k+dt/WAKES):max(0,c.k-dt/DIES);}
  // Its way: towards (vx, vz) by at most a m/s2.
  function walk(c,vx,vz,dt,a=2.5){const x=vx-c.vx,z=vz-c.vz,l=hypot(x,z),k=l>a*dt?a*dt/l:1;c.vx+=x*k;c.vz+=z*k;}
  const calm=c=>{c.up=false;};
  // Back again; false: the body q is not far enough inside yet.
  const wake=(c,q)=>{if(q&&gap(c,q.x,q.z)<INSIDE)return false;c.up=true;return true;};
  const power=c=>c.k*c.k*(3-2*c.k),gap=(c,x,z)=>c.r-hypot(x-c.x,z-c.z);
  // At g m from it: how loud (0..1), how much of it is seen (0..1).
  const loud=g=>{const k=1-min(1,max(0,g)/HEAR);return g<-HEAR?0:k**1.3;},seen=g=>g<0?ease(-SEE-2,-SEE+.5,g):1-ease(SEE-.5,SEE+2,g);
  // What the wall does to one body: t: s since the shove began (-1: none), gap: how near, stuck: 0..1: stone is behind you and it comes on, far: where you should be by now, was: how fast it let you go outwards.
  const body=()=>({t:-1,gap:1e9,stuck:0,far:null,was:null,push:0});
  // One step of body q {x, z, vx, vy, vz, ground}: changes only its speed. 'shove' as one begins, else null.
  function hold(c,s,q,dt){
    const k=power(c),dx=q.x-c.x,dz=q.z-c.z,d=hypot(dx,dz)||1e-9,g=s.gap=c.r-d;s.push=0;
    if(k<=.001||g<-OUT||g>c.r-1e-6){s.t=-1;s.stuck=0;s.far=s.was=null;return null;}
    // n: outwards; w: the wall's own speed that way; u: yours, as seen from the wall.
    const nx=dx/d,nz=dz/d,w=c.vx*nx+c.vz*nz,u=q.vx*nx+q.vz*nz-w;let said=null;
    if(s.t<0&&g<TOUCH&&k>.8&&u>-.5){s.t=0;said='shove';}
    let most=limit(g,w);
    if(s.t>=0){s.t+=dt;const a=s.t/SHOVE;if(a>=1)s.t=-1;else{const b=ease(0,.2,a)*(1-ease(.7,1,a));most=most*(1-b)-FORCE*sin(PI*a)**2;}}
    most+=(1-k)*FREE;let n=u;
    // (No harder than need be, reckoned from how fast you really went, not from what your legs want.)
    if(u>most){const v=s.was===null?u:min(u,s.was-w);n=min(u,max(most,v-max(HARD,.8*v*abs(v)/max(.02,g))*dt));q.vx+=(n-u)*nx;q.vz+=(n-u)*nz;s.push=u-n;}
    s.was=n+w;
    if(g<THICK){const a=TUG[q.ground?0:1]*(1-max(0,g)/THICK)**2*k*dt;q.vx-=nz*a;q.vz+=nx*a;}
    // It comes on and you do not get away, or a stone presses you into it: up.
    s.stuck=s.far!==null&&(w<-.05&&most+w<.5||g<.4)&&g<s.far-.4*abs(n)*dt-1e-5?min(1,s.stuck+dt*8):max(0,s.stuck-dt*3);
    if(s.stuck>.5&&k>.5){const up=max(LIFT,-1.6*w)+10*max(0,1-g);if(q.vy<up)q.vy=min(up,max(0,q.vy)+RISE*dt);}
    s.far=g-n*dt;return said;
  }
  // Whether it wants you away from where you hold on or hang.
  const tears=(c,s,x,z)=>{const g=gap(c,x,z);if(power(c)<.5||g<-OUT)return false;const d=hypot(x-c.x,z-c.z)||1e-9,w=(c.vx*(x-c.x)+c.vz*(z-c.z))/d;return g<TOUCH||limit(g,w)+w<0;};
  // A thrown thing at (x, z) with speed (u, v, w): its new speed and place {x, z, vx, vy, vz, back: it turns round just now}, or null: nothing.
  function blow(c,x,z,u,v,w,dt){
    const k=power(c),dx=x-c.x,dz=z-c.z,d=hypot(dx,dz)||1e-9,g=c.r-d;if(k<.05||g>REACH||g<-OUT)return null;
    const nx=dx/d,nz=dz/d,e=c.vx*nx+c.vz*nz,a=1-max(0,g)/REACH,was=u*nx+w*nz-e,along=w*nx-u*nz;
    const now=min(was-BACK*a*k*dt,STOP*max(0,g)+(1-k)*FREE),side=along+(SWIRL-along)*a*a*3*k*dt,m=k>.8&&g<.05?(.05-g):0;
    return {x:x-nx*m,z:z-nz*m,vx:(now+e)*nx-side*nz,vy:v+(UP*a+OVER*max(0,1-max(0,g)))*k*dt,vz:(now+e)*nz+side*nx,back:was>2&&now<=2};
  }
  // How far from (x, z) along (dx, dz) (not necessarily level: per unit of its length) the wall is; Infinity: not before you.
  function ahead(c,x,z,dx,dz){
    if(power(c)<.3)return Infinity;const a=x-c.x,b=z-c.z,A=dx*dx+dz*dz,B=a*dx+b*dz,C=a*a+b*b-c.r*c.r;if(C>=0||A<1e-12)return Infinity;
    return (-B+sqrt(B*B-A*C))/A;
  }
  return {HEAR,SEE,TOUCH,THICK,HOLD,FREE,HARD,CARRY,SHOVE,FORCE,LIFT,REACH,BACK,STOP,DIES,WAKES,INSIDE,OUT,ease,circle,step,walk,calm,wake,power,gap,loud,seen,body,hold,tears,blow,ahead};
})();

// ---------- grass in it ----------
// For the grass of any level: put U into its material and glsl before its vertex shader: windLean(q, seed): how far a blade at q (x, z) leans, metres for each metre of its height.
// ring: x, z, radius, how alive (0..1); run: metres the wind has gone (after 256 it starts again: whole waves in them). windWall keeps them; without one: no lean.
const windBend={U:{ring:{value:typeof THREE!=='undefined'?new THREE.Vector4(0,0,1,0):null},run:{value:0}},
  glsl:`uniform vec4 ring;uniform float run;
  vec2 windLean(vec2 q,float seed){
    vec2 d=q-ring.xy;float l=length(d),g=abs(ring.z-l);if(ring.w<=0.||g>${windRules.HEAR.toFixed(1)})return vec2(0.);d/=max(l,.01);
    // Along the wall, and a little away from it, in gusts that run round with it.
    float a=1.-g/${windRules.HEAR.toFixed(1)},s=atan(d.y,d.x)*ring.z,w=.62+.26*sin(s*.42-run*${(14*2*Math.PI/256).toFixed(6)}+seed*.3)+.12*sin(s*1.3-run*${(53*2*Math.PI/256).toFixed(6)}+seed);
    return (vec2(-d.y,d.x)-d*.35*step(l,ring.z))*pow(a,1.35)*(.75+.95*a)*w*ring.w;
  }
`};

// ---------- how it looks (browser only) ----------
// c: the circle (windRules.circle). o: {ground(x, z): how high the ground is there; tiles: {value: a noise texture} (none: the level's), sun: [x, y, z] to the sun, dust: its colour in the light,
// dark: in the shade, leaves: colours}. Only what is near your eye is there: a piece of the wall of some 9 m round, fading out to the sides and up; from afar nothing is drawn at all.
// Dust in three sheets, in wisps, in grains and in rolling clouds at its foot; leaves and torn grass; all of it runs along the wall and a little upwards. view(camera, dt, p); puff(at).
function windWall(scene,c,o={}){
  const R=windRules,V=THREE.Vector3,{sin,cos,min,max,abs,atan2,hypot,PI,floor}=Math,ground=o.ground||(()=>0),U0=windBend.U;
  // WIDE: so far to each side of you (m). ROUND: after so many metres it repeats; SPEED: of the wind (m/s).
  const WIDE=16,ROUND=256,SPEED=13,LOW=17,low=new Float32Array(LOW);
  const U={ring:U0.ring,run:U0.run,tiles:o.tiles||shaders.uniforms.tiles,here:{value:new THREE.Vector4(1,0,0,0)},low:{value:low},push:{value:0},high:{value:1.7},sun:{value:new V(...(o.sun||[.6,.6,.53])).normalize()},dust:{value:new V(...(o.dust||[.87,.80,.655]))},dark:{value:new V(...(o.dark||[.53,.46,.355]))},t:{value:0}};
  let seed=515;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  // here: your bearing (cos, sin), how far along the wall you are, how much of it is seen. s: metres along it from there, h: over the ground, r: outwards from the wall.
  const GLSL=`uniform vec4 ring,here;uniform float run,push,t,high,low[${LOW}];uniform sampler2D tiles;uniform vec3 sun,dust,dark;
    float lowAt(float s){float x=clamp((s+${WIDE}.)*.5,0.,${LOW-1.01});int i=int(x);return mix(low[i],low[i+1],x-float(i));}
    vec3 at(float s,float h,float r){float a=s/ring.z,k=cos(a),n=sin(a);vec2 d=vec2(here.x*k-here.y*n,here.y*k+here.x*n);return vec3(ring.x+d.x*(ring.z+r),lowAt(s)+h,ring.y+d.y*(ring.z+r));}
    vec3 along(float s){float a=s/ring.z,k=cos(a),n=sin(a);return vec3(-here.y*k-here.x*n,0.,here.x*k-here.y*n);}
    // Where one that started at s and goes f times as fast as the wind is now.
    float goes(float s,float f){return mod(s+run*f-here.z+${WIDE}.,${2*WIDE}.)-${WIDE}.;}
    // Up in the air, high m over the ground, you have it round you as well: what flies at h goes up with you, 8 m of it one over the other; fades: where that begins and ends.
    float lift(){return max(0.,high-4.);}float up(float h){return lift()+mod(h-lift(),8.);}float fades(float h){float z=mod(h-lift(),8.);return mix(1.,smoothstep(0.,1.,z)*(1.-smoothstep(7.,8.,z)),min(1.,lift()));}
    // How much of the wall is there for your eye, far m away.
    float near(float far){return here.w*(1.-smoothstep(5.2,11.4,far));}
    // Dust in the light: k: how thick, v: from your eye to it.
    vec3 lit(float k,vec3 v){float s=max(0.,dot(v,sun));return mix(dark,dust,k)*(1.+.22*s*s*s);}
  `;
  const all=new THREE.Group();all.visible=false;scene.add(all);
  const add=(g,vertex,fragment,order,more={})=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:GLSL+vertex,fragmentShader:GLSL+fragment,...more}));m.frustumCulled=false;m.renderOrder=order;all.add(m);return m;};
  const many=(n,corners,id,of)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(corners,3));g.setIndex(id);const a=new Float32Array(n*4),b=new Float32Array(n*4);for(let i=0;i<n;i++){const [x,y]=of(i/n);a.set(x,i*4);b.set(y,i*4);}g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(b,4));g.instanceCount=n;return g;};
  // Eighths of the wind's speed, so that all of it repeats after ROUND metres.
  const speed=(a,b)=>floor(A(a,b)*8)/8,QUAD=[-1,-1,0,1,-1,0,-1,1,0,1,1,0],TWO=[0,1,2,1,3,2];

  // ---------- the sheets, the farthest first ----------
  {
    const p=[],id=[],n=44,m=9;for(const [r,k] of [[1.7,2],[.75,1],[0,0]]){const b=p.length/3;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push((i/n*2-1)*13,11*(j/m)**1.5,r+k*10);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=b+j*(n+1)+i;id.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);
    add(g,`varying vec3 w;varying vec3 q;void main(){float k=floor(position.z/10.+.01),b=max(0.,high-9.);q=vec3(position.x,b+position.y/11.*max(11.-b,high+9.2-b),k);w=at(position.x,q.y-.1,position.z-k*10.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      `varying vec3 w,q;
      void main(){
        vec3 v=w-cameraPosition;float far=length(v),h=q.y,S=q.x+here.z;if(far>12.)discard;v/=far;
        // x: along the stream, y: across it; it climbs as it goes round, more the higher.
        float f=1.+.25*q.z,x=(S-run*f)/${ROUND}.,m=min(h,12.),y=h-.018*m*m-S*${(40/ROUND).toFixed(5)}+q.z*3.7;y+=(texture2D(tiles,vec2(x*8.,h*.06+q.z*.3)).r-.5)*1.5;
        vec4 a=texture2D(tiles,vec2(x*8.,y*.175)),b=texture2D(tiles,vec2(x*24.+.3,y*.45)),c=texture2D(tiles,vec2(x*72.,y*1.35)),e=texture2D(tiles,vec2(x*160.+.6,y*3.1+q.z));float close=1.-smoothstep(1.2,4.5,far);
        float k=a.r*.50+b.r*.31+c.a*.19,thick=smoothstep(.31,.60,k+.12*exp(-h*.7)+close*(.30*(c.r-.45)+.22*(e.r-.45)));
        float body=mix(.95,.36,smoothstep(.8,7.,h))+.45*min(1.,lift()*.25)*smoothstep(3.,8.,h);
        // (Its foot frays out: no line on the grass.)
        float see=near(far+(a.r-.5)*4.2)*smoothstep(.12,.8,far)*smoothstep(0.,.95,h-.7*(b.g-.35));
        float o=clamp((thick*.86+.12)*body*(.78+.22*push)*see,0.,.95);
        // Pale streams and brown ones, side by side.
        gl_FragColor=vec4(lit(clamp(.34+1.5*(a.g-.47)+.9*(b.g-.45)+.045*h+.10*thick+close*(.7*(e.g-.45)+.5*(c.g-.45)),0.,1.),v),o);
      }`,2);
  }
  // ---------- clouds of dust that roll along its foot ----------
  add(many(84,QUAD,TWO,()=>[[A(0,2*WIDE),A(.15,.95),A(-.7,1.6),speed(.4,.75)],[A(.6,1.5),rnd(),A(-1,1),rnd()]]),`attribute vec4 a,b;varying vec3 w;varying vec2 u;varying vec3 q;void main(){float s=goes(a.x,a.w),e=1.-smoothstep(10.,15.,abs(s));vec3 c=at(s,a.y*b.x+.12*sin(t*3.9+b.y*20.),a.z);u=position.xy;
      vec3 v=normalize(c-cameraPosition),x=normalize(vec3(-v.z,0.,v.x)),y=cross(x,v);w=c+(x*u.x*1.35+y*u.y)*b.x*(1.+.3*push);q=vec3(b.y,e,lowAt(s));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    `varying vec3 w;varying vec2 u;varying vec3 q;void main(){float r=dot(u,u);if(r>1.)discard;vec3 v=w-cameraPosition;float far=length(v),n=q.x*6.28+t*2.1*(q.x-.2),k=cos(n),z=sin(n);vec2 g=mat2(k,z,-z,k)*u*.21+q.x*7.;float a=texture2D(tiles,g).r*.62+texture2D(tiles,g*2.9).r*.38,e=smoothstep(.34,.60,a+.16-.34*r)*(1.-r);
      float o=e*.50*near(far)*q.y*smoothstep(0.,.45,w.y-q.z)*smoothstep(.3,1.3,far);if(o<.004)discard;gl_FragColor=vec4(lit(clamp(.34+.40*u.y+1.3*(a-.42),0.,1.),v/far),o);}`,3);
  // ---------- wisps: long curved threads of dust that climb along the wall ----------
  {
    const p=[],id=[],n=16;for(let i=0;i<=n;i++)p.push(i/n,-1,0,i/n,1,0);for(let i=0;i<n;i++)id.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    add(many(88,p,id,i=>{const fine=i>.5;return [[A(0,2*WIDE),A(.1,fine?6.5:5.5),A(-1.2,1.4),speed(1,1.6)],[fine?A(2,5):A(3.5,8),A(.25,1.1),fine?A(.010,.022):A(.10,.34),rnd()]];}),`attribute vec4 a,b;varying vec3 w,q;varying vec2 u;void main(){
        float m=goes(a.x,a.w),z=position.x,s=m+(z-.5)*b.x,h=up(a.y)+(m+${WIDE}.)*.05+(z-.5)*b.x*.06+b.y*1.5*z*z*z+.02*b.x*sin(z*5.5+b.w*30.+t*1.6),r=a.z-.9*push*step(.4,b.w)+.25*sin(z*3.+b.w*20.);
        w=at(s,h,r);vec3 d=normalize(along(s)+vec3(0.,.06+b.y*4.5*z*z/b.x+.11*cos(z*5.5+b.w*30.+t*1.6),0.)),v=w-cameraPosition;float far=length(v);w+=normalize(cross(d,v/far))*position.y*max(b.z,far*.0011);
        u=vec2(z,position.y);q=vec3(b.x,b.w,(1.-smoothstep(9.,14.,abs(s)))*smoothstep(.0,.2,h)*fades(a.y)*(b.z<.05?1.:-1.));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      `varying vec3 w,q;varying vec2 u;void main(){vec3 v=w-cameraPosition;float far=length(v),e=sin(3.14159*u.x),o;e*=e;float side=1.-u.y*u.y;
        if(q.z>0.)o=e*side*.62*(.35+.65*smoothstep(.3,.6,texture2D(tiles,vec2(u.x*q.x*.13+q.y*9.,q.y)).r));
        else{float a=texture2D(tiles,vec2(u.x*q.x*.055+q.y*5.,u.y*.16+q.y*3.)).r*.6+texture2D(tiles,vec2(u.x*q.x*.13+q.y,u.y*.42)).a*.4;o=e*side*smoothstep(.38,.66,a)*.80;}
        o*=near(far*.93)*abs(q.z)*smoothstep(.7,2.6,far);if(o<.004)discard;gl_FragColor=vec4(lit(.93,v/far),o);}`,4);
  }
  // ---------- grains, drawn long as they fly ----------
  add(many(820,QUAD,TWO,()=>[[A(0,2*WIDE),A(0,1)**1.7*6.5,A(-3.4,1.6),speed(.9,1.8)],[A(.05,.26),A(.0035,.009),A(-.05,.22),rnd()]]),`attribute vec4 a,b;varying float k;varying vec2 u;varying vec3 z;void main(){
      float s=goes(a.x,a.w),h=.05+up(a.y)+(s+${WIDE}.)*.05+.12*sin(t*3.+b.w*40.),r=a.z-1.2*push*b.w;vec3 w=at(s,h,r),v=w-cameraPosition,d=normalize(along(s)+vec3(0.,b.z,0.));float far=length(v);z=v/far;
      w+=d*position.x*b.x+normalize(cross(d,z))*position.y*max(b.y,far*.0009);u=position.xy;k=near(far)*(1.-smoothstep(11.,15.,abs(s)))*(a.z<-1.4?.45:.8)*smoothstep(.25,1.,far)*fades(a.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    `varying float k;varying vec2 u;varying vec3 z;void main(){float o=k*(1.-u.x*u.x)*(1.-u.y*u.y);if(o<.01)discard;gl_FragColor=vec4(lit(.75,z),o);}`,5);
  // ---------- leaves and torn grass ----------
  const TONES=o.leaves||[[.40,.50,.14],[.55,.56,.20],[.66,.50,.20],[.58,.34,.14],[.33,.42,.13]];
  {
    const n=210,g=many(n,QUAD,TWO,i=>{const blade=i<.62;return [[A(0,2*WIDE),A(0,1)**1.5*5.2,A(-2.5,1.2),speed(.7,1.25)],[blade?A(.07,.15):A(.045,.085),blade?A(.007,.012):A(.022,.04),rnd(),rnd()]];}),k=new Float32Array(n*3);for(let i=0;i<n;i++)k.set(TONES[floor(rnd()*TONES.length)].map(v=>v*A(.8,1.2)),i*3);g.setAttribute('tone',new THREE.InstancedBufferAttribute(k,3));
    add(g,`attribute vec4 a,b;attribute vec3 tone;varying vec3 c;varying vec2 u;varying float k;void main(){
        float s=goes(a.x,a.w),h=.06+up(a.y)+(s+${WIDE}.)*.045+.35*sin(t*2.3+b.w*30.)*step(.3,a.y),r=a.z-1.*push+.3*sin(t*1.7+b.z*30.);vec3 w=at(s,max(.05,h),r);
        // It tumbles about two axes.
        float n=t*(7.+9.*b.z)+b.w*40.,m=t*(4.+6.*b.w)+b.z*40.;vec3 d=along(s),e=normalize(vec3(-d.z*cos(m),sin(m),d.x*cos(m))),x=normalize(d*cos(n)+cross(e,d)*sin(n)),y=cross(x,e);
        vec3 q=w+x*position.x*b.x+(e*cos(m*.7)+y*sin(m*.7))*position.y*b.y;float far=length(w-cameraPosition);u=position.xy;k=near(far*.92)*(1.-smoothstep(11.,15.,abs(s)))*smoothstep(.2,.6,far)*fades(a.y);
        c=tone*(.62+.62*abs(dot(cross(x,e),sun)));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      `varying vec3 c;varying vec2 u;varying float k;void main(){float w=1.-u.x*u.x;if(abs(u.y)>w||k<.02)discard;gl_FragColor=vec4(c*(abs(u.y)<.16?1.25:1.),min(1.,k*1.6));}`,5);
  }
  // ---------- where something was thrown or shot into it: a small cloud, gone with the wind ----------
  const HITS=5,hits=Array.from({length:HITS},()=>new THREE.Vector4(0,-99,0,9));let next=0;
  const puffs=add(many(HITS*6,QUAD,TWO,()=>[[0,A(-.2,.2),A(-.2,.2),A(.4,1)],[A(.16,.42),rnd(),A(-.3,.3),rnd()]]),`uniform vec4 hits[${HITS}];attribute vec4 a,b;varying vec2 u;varying float k,z;varying vec3 v;void main(){vec4 e=hits[gl_InstanceID/6];float g=e.w;vec2 d=normalize(e.xz-ring.xy);
      vec3 c=e.xyz+vec3(-d.y,.22,d.x)*(1.-exp(-g*3.))*4.2*a.w+vec3(a.z,a.y,b.z)-vec3(d.x,0.,d.y)*g*.8;vec3 w=normalize(c-cameraPosition),x=normalize(vec3(-w.z,0.,w.x));u=position.xy;c+=(x*u.x*(1.+g*2.)+cross(x,w)*u.y)*b.x*(1.+g*2.4);v=w;z=b.y;k=max(0.,1.-g/.9);gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`,
    `varying vec2 u;varying float k,z;varying vec3 v;void main(){float r=dot(u,u);if(r>1.||k<=0.)discard;float a=texture2D(tiles,u*.2+z*9.).r;gl_FragColor=vec4(lit(.55+.3*u.y,v),k*k*(1.-r)*smoothstep(.25,.6,a+.2)*.85);}`,6,{uniforms:{...U,hits:{value:hits}}});
  scene.add(puffs);puffs.visible=true;// (seen from any distance)

  // The first pictures are drawn with all of it, unseen: so nothing has to be made when it appears.
  let warm=4,bearing=null,far=0;
  function view(camera,dt,p){
    const k=R.power(c),x=camera.position.x-c.x,z=camera.position.z-c.z,d=hypot(x,z),g=c.r-d,seen=R.seen(g)>0||R.seen(R.gap(c,p.x,p.z))>0,a=atan2(z,x);
    if(bearing===null)bearing=a;let turn=a-bearing;turn-=2*PI*Math.round(turn/(2*PI));bearing=a;far=(far+turn*c.r)%ROUND;if(far<0)far+=ROUND;
    U0.ring.value.set(c.x,c.z,c.r,k);U.run.value=(U.run.value+dt*SPEED*(.15+.85*k))%ROUND;U.t.value=(U.t.value+dt*(.2+.8*k))%6000;
    for(const h of hits)h.w=min(9,h.w+dt);puffs.visible=warm>0||hits.some(h=>h.w<.9);
    all.visible=warm>0||k>0&&seen;U.here.value.set(d>1e-6?x/d:1,d>1e-6?z/d:0,far,warm>0?0:k*max(R.seen(g),R.seen(R.gap(c,p.x,p.z))));if(warm>0)warm--;
    const w=p.wind||0;U.push.value+=(w-U.push.value)*(1-Math.exp(-dt*7));if(!all.visible)return;
    for(let i=0;i<LOW;i++){const s=(i*2-WIDE)/c.r,e=cos(a+s),n=sin(a+s);low[i]=ground(c.x+e*c.r,c.z+n*c.r);}U.high.value=max(.5,camera.position.y-low[(LOW-1)/2]);
  }
  function puff(at){const h=hits[next++%HITS];h.set(at.x,at.y,at.z,0);}
  return {view,puff,U,group:all,get seen(){return all.visible&&U.here.value.w>0;}};
}

// ---------- in play (game.js: body, hold, update, view, halt) ----------
// On top of any room that climbs. o: {x, z, r: the circle, ground(x, z): the ground's height, and what windWall takes; art: false: nothing is drawn}. level.wind: {circle:
// where it is, how it walks (vx, vz: R.walk), calm(), wake(q), body: what game.js asks, thing, stops, takes: bomb.js and rope-stick.js}. told(event): 'shove', 'back' (something thrown), 'shot'.
function windPlay(scene,p,fight,level,room,o){
  const R=windRules,{min,max,sin,cos,hypot}=Math,C=R.circle(o.x||0,o.z||0,o.r),B=R.body(),space=level.space,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const art=o.art===false?null:windWall(scene,C,o),near=(x,z)=>1/(1+hypot(x-p.x,z-p.z)*.12),told=(e,...a)=>{if(W.told)W.told(e,...a);};
  const climb=room.climb,sticks=()=>room.sticks,out=(x,z)=>{const d=hypot(x-C.x,z-C.z)||1;return [(x-C.x)/d,(z-C.z)/d];};
  const W=level.wind={circle:C,state:B,art,told:null,calm(){if(C.up){R.calm(C);say('windDies');}},wake(q=p){const ok=R.wake(C,q);if(ok)say('windWakes');return ok;},
    body(q,dt){const e=R.hold(C,B,q,dt);if(e){say('windShove',1);told(e);}},
    // q: {x, z}, v: its speed: {vx, vy, vz}, or a vector.
    thing(q,v,dt){
      const flat=v.vx!==undefined,r=R.blow(C,q.x,q.z,flat?v.vx:v.x,flat?v.vy:v.y,flat?v.vz:v.z,dt);if(!r)return;
      if(flat){v.vx=r.vx;v.vy=r.vy;v.vz=r.vz;}else{v.x=r.vx;v.y=r.vy;v.z=r.vz;}q.x=r.x;q.z=r.z;
      if(r.back&&!(q.isVector3)){say('windBack',near(q.x,q.z));if(art)art.puff(q);told('back');}
    },
    stops:(x,z)=>{const g=R.gap(C,x,z);return g<R.REACH*.75&&g>-R.OUT&&R.power(C)>.3;},takes:(x,z)=>{const g=R.gap(C,x,z);return g<.6&&g>-R.OUT&&R.power(C)>.5;}};
  // A shot ends in it: no mark on what is behind.
  const scan=fight.hitScan,at={x:0,y:0,z:0};
  if(scan)fight.hitScan=(ray,far)=>{
    const h=scan(ray,far),a=ray.origin,b=ray.direction,t=R.ahead(C,a.x,a.z,b.x,b.z);if(t>=h.dist||far!==undefined&&t>far)return h;
    if(far===undefined){at.x=a.x+b.x*t;at.y=a.y+b.y*t;at.z=a.z+b.z*t;if(art)art.puff(at);say('windBack',.5*near(at.x,at.z));told('shot');}return {dist:Infinity,what:null};
  };
  // On a rock, a rope, a ledge's edge: it tears you off.
  const holds=()=>climb&&climb.active||sticks()&&sticks().state.rope;
  function tear(){
    if(!holds()||!R.tears(C,B,p.x,p.z))return;
    const s=sticks(),[x,z]=out(p.x,p.z),v=climb&&climb.active?{x:-1.5*x,y:1,z:-1.5*z}:null;if(s&&s.state.rope)s.letGo('wind');if(v)climb.fling(v);
  }
  // Never outside, whatever happened: back in, on top of what stands there.
  function keep(){
    const g=R.gap(C,p.x,p.z);if(g>.1||g<-R.OUT||R.power(C)<.9)return;
    const [nx,nz]=out(p.x,p.z),x=C.x+nx*(C.r-.12),z=C.z+nz*(C.r-.12);let y=p.y;while(space&&y<p.y+16&&space.insideBody(x,y,z,1.8))y+=.12;
    if(y>p.y){p.vy=max(p.vy,1);p.ground=false;}p.x=x;p.y=y;p.z=z;W.kept=(W.kept||0)+1;
  }
  if(typeof windSound!=='undefined'&&typeof audio!=='undefined')windSound.ready();
  let then=performance.now(),sway=0,clock=0;
  return Object.assign(Object.create(room),{wind:W,
    body(dt){tear();return room.body?room.body(dt):false;},
    hold(dt){if(!(climb&&climb.active))W.body(p,dt);room.hold(dt);},
    update(dt){R.step(C,dt);room.update(dt);keep();},
    halt(){room.halt();say('windAir',0);},
    view(camera){
      const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);
      // It shakes you a little; it leans you while it shoves.
      const g=R.gap(C,p.x,p.z),k=R.power(C)*(g>-R.OUT?1:0),[x,z]=out(p.x,p.z),side=x*cos(p.yaw)-z*sin(p.yaw),j=k*max(0,1-g/4)**2;
      sway+=((B.t>=0?1:0)-sway)*(1-Math.exp(-dt*9));camera.rotation.z+=side*.03*sway+.004*j*sin(clock*17)*sin(clock*5.3);camera.position.y+=.007*j*sin(clock*23+1)*sin(clock*7.1);camera.rotation.x+=.0035*j*sin(clock*19+2);
      p.wind=B.t>=0?1:min(1,B.push*8);if(art)art.view(camera,dt,p);
      // Heard from where it is nearest: to the side it is on, duller behind you.
      say('windAir',R.loud(g)*k,side,x*-sin(p.yaw)+z*-cos(p.yaw));
    }});
}
