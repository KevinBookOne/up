'use strict';
// THE POP: how every enemy dies (docs/concepts/burst, A, the owner's pick): it swells like a balloon and bursts; its legs fly off, scraps of
// skin flutter down. Only to be seen: it hurts nobody, and nothing of it stays.
// The enemies' own code calls swellFoe(q), lets them swell (burstRules.swell) and then calls popFoe(q); game.js makes the one burstFx of a level.
// burstRules: times, how many pieces; burstPool: the pieces in flight (both pure, Node-tested); burstFx: the browser side.
const burstRules=(()=>{
  const {min,max,hypot}=Math;
  // SWELL: s it swells, TO: how wide it is then; BIG: the same for a big one. CROWD: when several die at once each waits up to so much longer (s).
  const SWELL=.2,TO=1.75,BIG={SWELL:.3,TO:1.4},CROWD=.28;
  // PIECES of a small one near you; FAR: from here on fewer (m); MANY: more bursts than this within a second: fewer each; LEAST: this share at least.
  const PIECES={leg:3,scrap:26,drop:14,ring:22},FAR=9,MANY=6,LEAST=.16;
  // How big it is u (0..1) into it: slowly, then fast.
  const swell=(u,to=TO)=>1+(to-1)*min(1,max(0,u))**2;
  const share=(d,n)=>max(LEAST,min(1,FAR/max(d,1e-3))*min(1,MANY/max(n,1)));
  // v, that would go into the rock (n: the way out of it) or at your eye (from: the level way from it to the burst, d: how far): turned aside.
  function aside(v,n,from,d){
    if(n){const k=v[0]*n[0]+v[1]*n[1]+v[2]*n[2];if(k<.2)for(let i=0;i<3;i++)v[i]+=n[i]*(.2-1.7*k);}
    if(from&&d<4){const k=v[0]*from[0]+v[1]*from[1]+v[2]*from[2];if(k<.5)for(let i=0;i<3;i++)v[i]+=from[i]*(.5-k);}
    return v;
  }
  // One more to be heard at t, with those at `times`: how many near it in time already; -1: too many, or one at the very same moment.
  const TOGETHER=.026,VOICES=9;
  function voice(times,t){let n=0;for(const s of times){const d=Math.abs(s-t);if(d<TOGETHER)return -1;if(d<.15)n++;}return n<VOICES?n:-1;}
  return {SWELL,TO,BIG,CROWD,PIECES,FAR,MANY,LEAST,TOGETHER,VOICES,swell,share,aside,voice};
})();

// max pieces of one shape: none is ever made anew; when all fly, the oldest gives way. add(o): p, v, s (size), c (colour), life; wait: s until it
// is there; q: how it is turned, w: how it spins; g: gravity, drag; floor: the ground's height under it (null: none), hop: how it bounces, rest: how high
// it lies, long: half its length along its own x: it tips over until it lies flat; fade: s it shrinks at its end; glow: light of its own; lit: how light it is there. step(dt); write(a): 16 numbers for each that is
// seen: p, long; turn; high, wide, glow, -; colour, lit. How many.
function burstPool(max){
  const N=31,A=new Float32Array(max*N),{exp,hypot,sin,cos,abs,min}=Math;let n=0,old=0;
  // p 0-2, v 3-5, q 6-9, w 10-12, s 13-15, c 16-18, t 19, life 20, g 21, drag 22, floor 23, hop 24, rest 25, fade 26, glow 27, lit 28, lies 29, long 30
  function add(o){
    const i=(n<max?n++:(old=(old+1)%max))*N,q=o.q,w=o.w,f=o.floor;
    A[i]=o.p[0];A[i+1]=o.p[1];A[i+2]=o.p[2];A[i+3]=o.v[0];A[i+4]=o.v[1];A[i+5]=o.v[2];
    if(q){A[i+6]=q[0];A[i+7]=q[1];A[i+8]=q[2];A[i+9]=q[3];}else{A[i+6]=A[i+7]=A[i+8]=0;A[i+9]=1;}
    A[i+10]=w?w[0]:0;A[i+11]=w?w[1]:0;A[i+12]=w?w[2]:0;A[i+13]=o.s[0];A[i+14]=o.s[1];A[i+15]=o.s[2];A[i+16]=o.c[0];A[i+17]=o.c[1];A[i+18]=o.c[2];
    A[i+19]=-(o.wait||0);A[i+20]=o.life;A[i+21]=o.g??9.8;A[i+22]=o.drag||0;A[i+23]=f===null||f===undefined||!(f>-1e4)?-1e9:f;A[i+24]=o.hop||0;A[i+25]=o.rest||0;A[i+26]=o.fade||.35;A[i+27]=o.glow||0;A[i+28]=o.lit??1;A[i+29]=0;A[i+30]=o.long||0;
  }
  // Turned about (x,y,z) (unit) by a.
  function turn(i,x,y,z,a){
    const s=sin(a/2),c=cos(a/2),X=A[i+6],Y=A[i+7],Z=A[i+8],W=A[i+9];x*=s;y*=s;z*=s;const q0=c*X+x*W+y*Z-z*Y,q1=c*Y+y*W+z*X-x*Z,q2=c*Z+z*W+x*Y-y*X,q3=c*W-x*X-y*Y-z*Z,m=1/hypot(q0,q1,q2,q3);
    A[i+6]=q0*m;A[i+7]=q1*m;A[i+8]=q2*m;A[i+9]=q3*m;
  }
  function step(dt){
    for(let k=0;k<n;k++){
      const i=k*N;let t=A[i+19]+=dt;
      if(t>=A[i+20]){n--;A.copyWithin(i,n*N,n*N+N);k--;continue;}
      if(t<=0||A[i+29])continue;const h=min(dt,t),d=A[i+22]?exp(-A[i+22]*h):1;
      A[i+3]*=d;A[i+4]=A[i+4]*d-A[i+21]*h;A[i+5]*=d;A[i]+=A[i+3]*h;A[i+1]+=A[i+4]*h;A[i+2]+=A[i+5]*h;
      const x=A[i+10],y=A[i+11],z=A[i+12],l=hypot(x,y,z),r=A[i+30];if(l>.01)turn(i,x/l,y/l,z/l,l*h);
      // (up: how steep it stands.)
      const up=r?2*(A[i+6]*A[i+7]+A[i+9]*A[i+8]):0,f=A[i+23]+A[i+25]+r*abs(up);
      if(A[i+1]<f){A[i+1]=f;if(A[i+4]>.9)continue;if(A[i+4]>-.9){
        if(!r||abs(up)<.03){A[i+29]=1;continue;}
        // It tips over.
        A[i+3]*=1-min(1,8*h);A[i+5]*=1-min(1,8*h);A[i+4]=-.3;for(let j=10;j<13;j++)A[i+j]=0;const a=1-2*(A[i+7]**2+A[i+8]**2),b=2*(A[i+6]*A[i+8]-A[i+9]*A[i+7]),m=hypot(a,b);turn(i,m>1e-3?-b/m:1,0,m>1e-3?a/m:0,-(up>0?1:-1)*min(abs(up),h*(1.5+7*(1-abs(up)))));
      }else{A[i+4]*=-A[i+24];A[i+3]*=.6;A[i+5]*=.6;for(let j=10;j<13;j++)A[i+j]*=.55;}}
    }
  }
  function write(a){
    let o=0;for(let k=0;k<n;k++){
      const i=k*N,t=A[i+19];if(t<0)continue;const u=min(1,(A[i+20]-t)/A[i+26]);
      a[o]=A[i];a[o+1]=A[i+1];a[o+2]=A[i+2];a[o+3]=A[i+13]*u;a[o+4]=A[i+6];a[o+5]=A[i+7];a[o+6]=A[i+8];a[o+7]=A[i+9];a[o+8]=A[i+14]*u;a[o+9]=A[i+15]*u;a[o+10]=A[i+27];a[o+11]=0;
      a[o+12]=A[i+16];a[o+13]=A[i+17];a[o+14]=A[i+18];a[o+15]=A[i+28];o+=16;
    }
    return o/16;
  }
  return {add,step,write,clear(){n=0;},get count(){return n;},A,N};
}

// What a burst throws out, into pools {leg, scrap, bit (drops), ring, flash}. q: {at: its middle, feet: the ends of the legs it still has, size: 1 for a small
// one, n: the way out of the rock it is on, if that is no floor, lit, skin: its colour, wait: s until then, line: a long body, from its head on: it bursts along all of
// it}. floor(x,z,y): the ground there; eye; many: bursts within the last second.
function burstOut(pools,q,{floor=()=>null,eye=null,many=1,rand=Math.random}={}){
  const B=burstRules,{sin,cos,sqrt,hypot,max,min,round,PI}=Math,R=(a,b)=>a+(b-a)*rand(),S=q.size||1,at=q.at,lit=q.lit??1,wait=q.wait||0;
  const SKIN=q.skin||[.86,.83,.79],RED=[.74,.13,.12],tone=c=>{const k=.92+.16*rand();return [c[0]*k,c[1]*k,c[2]*k];};
  const from=eye?[at[0]-eye[0],at[1]-eye[1],at[2]-eye[2]]:null,d=from?hypot(...from):0;if(from){const l=hypot(from[0],from[2])||1;from[0]/=l;from[1]=0;from[2]/=l;}
  const wall=q.n&&q.n[1]<.45?q.n:null,k=B.share(d,many)*(q.part||1),fast=sqrt(S);
  const out=(up,v)=>{let x=R(-1,1),y=R(-1,1),z=R(-1,1),l=hypot(x,y,z)||1;x/=l;y=y/l+up;z/=l;l=hypot(x,y,z)||1;return B.aside([x/l*v,y/l*v,z/l*v],wall,from,d);};
  const turn=()=>{const a=[R(-1,1),R(-1,1),R(-1,1),R(-1,1)],l=hypot(...a)||1;return a.map(v=>v/l);},spin=v=>[R(-1,1)*v,R(-1,1)*v,R(-1,1)*v];
  // The ground: under it and on four sides, no more.
  const y0=at[1]+.5,F=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([x,z])=>floor(at[0]+x*1.1*S,at[2]+z*1.1*S,y0)),under=v=>{const l=hypot(v[0],v[2]);return F[l<.8?0:Math.abs(v[0])>Math.abs(v[2])?v[0]>0?1:2:v[2]>0?3:4];};
  const w=.36*S*(.5+.5*k);pools.flash.add({p:at,v:[0,0,0],s:[w,w,w],c:[1,.95,.85],life:.08,wait,g:0,fade:.06,glow:1,q:turn()});
  const rings=round(B.PIECES.ring*k);for(let i=0;i<rings;i++){const a=(i+rand()*.4)/rings*2*PI,v=7*fast;pools.ring.add({p:at,v:[cos(a)*v,.15,sin(a)*v],q:[0,sin((PI/2-a)/2),0,cos((PI/2-a)/2)],s:[.078*S,.018*S,.018*S],c:[1,.93,.8],glow:1,life:.2,wait,g:0,drag:5,fade:.2});}
  const own=q.skin&&q.skin.own?0:1;/* WORM: it throws its own wet pieces (worm-art.js: spill) */for(let i=round(B.PIECES.scrap*k)*own;i-->0;){const v=out(.35,R(2.5,6)*fast),s=R(.09,.2)*S**.8;pools.scrap.add({p:at,v,q:turn(),w:spin(11),s:[s,s,s],c:tone(rand()<.35?RED:SKIN),life:R(1.3,2.2),wait,g:4.2,drag:2.6,floor:under(v),hop:.05,rest:.015,lit});}
  for(let i=round(B.PIECES.drop*k)*own;i-->0;){const v=out(.3,R(2,5)*fast),s=R(.02,.04)*S**.8;pools.bit.add({p:at,v,s:[s,s,s],c:tone(RED),life:R(.7,1.2),wait,floor:under(v),hop:.35,rest:s*.45,lit,q:turn()});}
  // Its legs, each off its own way.
  for(const f of q.feet||[]){
    const e=[f[0]-at[0],f[1]-at[1],f[2]-at[2]],l=max(.3,hypot(...e)),u=e.map(v=>v/l),v=B.aside([u[0]*2.7*fast+R(-.4,.4),max(0,u[1])*2.7*fast+3.6*fast*R(.62,.95),u[2]*2.7*fast+R(-.4,.4)],wall,from,d);
    // (Turned from along x to along u.)
    const w=1+u[0],h=w<1e-4?[0,0,1,0]:[0,-u[2],u[1],w],m=hypot(...h);
    pools.leg.add({p:[0,1,2].map(i=>at[i]+u[i]*(.05+l/2)),v,q:h.map(v=>v/m),w:spin(13),s:[l,min(l*1.1,.5+.35*l),min(l*1.1,.5+.35*l)],long:l/2,c:SKIN,life:R(1.9,2.3),wait,floor:floor(at[0]+v[0]*.45,at[2]+v[2]*.45,y0),hop:.4,rest:.06*S,lit});
  }
}

// ---------- the browser side ----------
// One for each level. pop(q): burstOut's q; view(camera, dt) once a frame. level.look: the light of its rock.
function burstFx(scene,level){
  const V=THREE.Vector3,MAX={leg:150,scrap:1500,bit:1000,ring:700,flash:40},{hypot,min,max}=Math,look=level.look,pools={},meshes=[],recent=[],heard=[],right=[1,0,0];let clock=0,made=0;
  const geo={
    leg(){const o=[],S=[[0,0,.13],[.22,.09,.12],[.46,.13,.1],[.7,.05,.065],[1,-.16,.008]],r=(i,k)=>{const [x,y,w]=S[i],a=k/6*2*Math.PI;return [x,y+w*Math.cos(a),w*Math.sin(a)];};
      for(let i=0;i<4;i++)for(let k=0;k<6;k++)o.push(r(i,k),r(i,k+1),r(i+1,k+1),r(i,k),r(i+1,k+1),r(i+1,k));for(let k=0;k<6;k++)o.push([-.02,0,0],r(0,k),r(0,k+1));return o.flatMap(([x,y,z])=>[x-.5,y,z]);},
    scrap:()=>[-.5,0,-.4,.5,.06,-.3,.1,0,.6,.5,.06,-.3,.7,0,.35,.1,0,.6],bit:()=>[...new THREE.IcosahedronGeometry(1,0).attributes.position.array],flash:()=>[...new THREE.IcosahedronGeometry(1,1).attributes.position.array],ring:()=>[...new THREE.BoxGeometry(1,1,1).toNonIndexed().attributes.position.array]};
  for(const id in MAX){
    pools[id]=burstPool(MAX[id]);const g=new THREE.InstancedBufferGeometry(),data=new Float32Array(MAX[id]*16),b=new THREE.InstancedInterleavedBuffer(data,16,1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position',new THREE.Float32BufferAttribute(geo[id](),3));['place','turn','more','tint'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=1;
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:look.U,side:THREE.DoubleSide,
      vertexShader:`attribute vec4 place,turn,more,tint;varying vec3 p,q,c;varying vec2 h;void main(){vec3 a=position*vec3(place.w,more.x,more.y);a+=2.*cross(turn.xyz,cross(turn.xyz,a)+turn.w*a);p=place.xyz+a;q=position*.7+place.w*9.;h=vec2(more.z,tint.w);
        c=${id==='leg'?'position.x<-.5?vec3(.62,.1,.1):mix(tint.rgb,vec3(.36,.32,.33),clamp((position.x-.12)*2.4,0.,1.))':'tint.rgb'};gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:look.common+look.lightsGLSL+`varying vec3 p,q,c;varying vec2 h;
        void main(){vec3 E=normalize(cameraPosition-p),N=normalize(cross(dFdx(p),dFdy(p))),a=c;if(dot(N,E)<0.)N=-N;a*=.9+.2*fract(sin(dot(floor(q*21.),vec3(12.9,78.2,37.7)))*43758.5);
          vec3 l=(mix(vec3(.42,.42,.43),vec3(.8,.8,.79),N.y*.5+.5)+lamps(p,N)*.4)*h.y,r=reflect(-E,N);float s=pow(max(dot(r,normalize(vec3(-.3,.9,.2))),0.),9.);
          gl_FragColor=vec4(mix(haze(a*l+vec3(.5,.52,.5)*s*${id==='bit'?'.4':id==='leg'?'.15':'0.'}*h.y,p),a*(.75+.35*max(N.y,0.)),h.x),1.);}`}));
    m.frustumCulled=false;scene.add(m);meshes.push({id,m,g,b,data});
  }
  const eye=[0,1e4,0],floor=(x,z,y)=>{const f=level.floorAt(x,z,y);return f>-1e4&&f<1e4?f:null;};
  const near=()=>{while(recent.length&&clock-recent[0]>1)recent.shift();return recent.length;};
  // One is heard from its swelling on (q: {at, size, until: s until it bursts}): how loud and from which side. Of many at once only some.
  function hear({at,size=1,until=0}){
    if(typeof audio==='undefined'||!audio.pop)return;const t=clock+until,x=at[0]-eye[0],y=at[1]-eye[1],z=at[2]-eye[2],d=hypot(x,y,z)||1;while(heard.length&&heard[0]<clock-.3)heard.shift();
    const n=burstRules.voice(heard,t);if(n<0)return;heard.push(t);heard.sort((a,b)=>a-b);
    audio.pop(min(1,2.2/(1+d*.22))/(1+.06*n),size>1.5,max(-.8,min(.8,.8*(x*right[0]+y*right[1]+z*right[2])/d)),until);
  }
  const later=[];
  function pop(q){
    if(!q||!q.at)return;if(q.wait>0){later.push({...q,wait:0,when:clock+q.wait});return;}recent.push(clock);const o={floor,eye,many:near()};
    // A long body bursts from its head on, one piece of it after another.
    if(q.line){const l=q.line;l.forEach((at,i)=>{burstOut(pools,{...q,line:null,at,feet:[],part:.6,wait:i*.035},o);});}else burstOut(pools,q,o);
  }
  function view(camera,dt=0){
    clock+=dt;if(camera){camera.getWorldPosition(E).toArray(eye);for(let i=0;i<3;i++)right[i]=camera.matrixWorld.elements[i];}for(let i=later.length;i-->0;)if(later[i].when<=clock)pop(later.splice(i,1)[0]);
    for(let t=min(dt,.1);t>1e-6;t-=1/60)for(const id in pools)pools[id].step(min(t,1/60));
    // (The first pictures have one of each in them, of no size: the graphics card makes its shaders then.)
    if(made<2)made++;
    for(const {id,m,g,b,data} of meshes){const n=pools[id].write(data);if(!n&&made<2)data.fill(0,0,16);g.instanceCount=max(1,n);m.visible=n>0||made<2;if(m.visible){b.clearUpdateRanges();b.addUpdateRange(0,max(1,n)*16);b.needsUpdate=true;}}
  }
  const E=new V();
  return {pop,hear,view,pools,meshes,clear(){for(const id in pools)pools[id].clear();recent.length=later.length=heard.length=0;},get count(){return Object.values(pools).reduce((n,q)=>n+q.count,0);}};
}
// From wherever an enemy starts to swell (q: {at, size, until: s until it bursts}: heard), and as it bursts (q: burstOut's: seen).
const swellFoe=q=>{if(typeof game!=='undefined'&&game&&game.burst)game.burst.hear(q);};
const popFoe=q=>{if(typeof game!=='undefined'&&game&&game.burst)game.burst.pop(q);};
