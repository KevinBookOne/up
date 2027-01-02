'use strict';
// WHAT GROWS AND HANGS IN THE WOUND (?level=veteran), on the long way above all: roots that come down over its edges, small trees on its floors, two old ropes that somebody has left. The numbers: veteran-walls.js (roots, saplings, oldRopes).
const veteranGarden=(()=>{
  const {min,max,hypot,sin,cos,abs}=Math;
  // The floor at (u, v), back metres behind its edge: a place in his part's metres, or null.
  function floor(q,u,v,back){
    const S=journeyRock.at(q),w=S.high(u,v-.5)-back,f=y=>S.at(q.n[0]*w+q.s[0]*u,y,q.n[1]*w+q.s[1]*u,()=>9);let y=v+1.4;if(f(y)<.05)return null;while(y>v-1.6&&f(y)>.01)y-=.02;return y>v-1.6?[q.n[0]*w+q.s[0]*u,y,q.n[1]*w+q.s[1]*u]:null;
  }
  // Roots: lines [u, v, metres before the rock, how thick] ..; they lie on the rock, half in it, each with a few thin ones that leave it. (Only to be seen: a pick goes through them into the rock.)
  // (JERKS: laid: the same a little at a time: a generator; all: one to its end, at once.)
  const all=g=>{for(;;){const r=g.next();if(r.done)return r.value;}},roots=q=>all(laid(q));
  function* laid(q){
    const S=journeyRock.at(q),out=[],lay=(l,i)=>{const soft=giantRoots.soft(l,.35);out.push(soft.map(([u,v,o,r],k)=>{const a=u+.20*sin(v*1.3+i*2)+.09*sin(v*3.1+i),end=k===0||k===soft.length-1;return [...S.place(a,v,(end?-.3:0)+o+.04*sin(v*2.1+i*3)),max(.02,r)];}));};
    for(const [i,l] of (q.roots||[]).entries()){lay(l,i);yield;for(let k=1;k<l.length-1;k++)for(const s of k%2?[1,-1]:[(i%2)*2-1]){const [u,v,,r]=l[k],n=1.6+1.1*abs(sin(i*3.1+k*1.7));lay([[u,v,0,r*.5],[u+s*.5,v-.35*n,.03,r*.38],[u+s*(.75+.4*n*.5),v-.75*n,.02,r*.24],[u+s*(.8+.45*n),v-1.15*n,0,.018]],i+k*.37+s);yield;}}return out;
  }
  // JERKS: their skin: {o: where they are told from, P, N, W, I}: some 6 ms, made before the part is hung in (before; kept until wood asks for it, once), else at once.
  const told=new WeakMap();function* before(q){told.set(q,yield* skin(q));}
  function* skin(q){
    const lines=yield* laid(q),P=[],N=[],W=[],I=[],n=8,o=lines.length?lines[0][0]:[0,0,0],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    for(const l of lines){let s=0,x=[1,0,0];const seed=Math.random();l.forEach((c,i)=>{const a=l[max(0,i-1)],b=l[min(l.length-1,i+1)],t=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),d=x[0]*t[0]+x[1]*t[1]+x[2]*t[2];x=unit(x.map((v,j)=>v-t[j]*d));const y=cross(t,x);if(i)s+=hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
      for(let k=0;k<=n;k++){const g=k/n*Math.PI*2,e=1+.16*sin(g*3+s*1.1+seed*9)+.08*sin(g*5-s*2.3),m=[0,1,2].map(j=>x[j]*cos(g)+y[j]*sin(g));P.push(...m.map((v,j)=>c[j]-o[j]+v*c[3]*e));N.push(...m);W.push(k/n,s,seed);if(i&&k<n){const h=P.length/3-1,w=n+1;I.push(h-w,h-w+1,h,h,h-w+1,h+1);}}});yield;}
    return {o,P:new Float32Array(P),N:new Float32Array(N),W:new Float32Array(W),I};
  }
  // JERKS: its shader alone (veteran-frame-play.js has it made behind the bar).
  const bark=(U,sun={value:new THREE.Vector3()})=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{sun,sunCol:U.sunCol,skyCol:U.skyCol},vertexShader:'attribute vec3 way;varying vec3 n,w;void main(){n=mat3(modelMatrix)*normal;w=way;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform vec3 sun,sunCol,skyCol;varying vec3 n,w;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float f(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}
        void main(){vec3 N=normalize(n);float a=abs(fract(w.x+.5)-.5)*2.,s=f(vec2(a*9.+w.z*40.,w.y*1.7))*.6+f(vec2(a*23.+w.z*90.,w.y*5.))*.4,moss=smoothstep(.45,.75,f(vec2(a*4.,w.y*1.3+w.z*30.))*.7+N.y*.5);vec3 c=mix(mix(vec3(.075,.052,.034),vec3(.30,.215,.14),s),vec3(.085,.125,.035)*(.6+.8*s),moss*.75);
        vec3 l=c*(skyCol*(.62+.38*N.y)+sunCol*max(0.,dot(N,sun))*.55);gl_FragColor=vec4(pow(l/(l+.62)*1.25,vec3(.80)),1.);}`});
  // As one sees them: bark in long strips, darker in its cracks, green on top. -> view(body)
  function wood(scene,q,world){
    const {o,P,N,W,I}=told.get(q)||all(skin(q)),U=world.world.U;told.delete(q);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('way',new THREE.BufferAttribute(W,3));g.setIndex(I);const sun={value:new THREE.Vector3()},m4=new THREE.Matrix4();
    const m=new THREE.Mesh(g,bark(U,sun));
    m.frustumCulled=false;m.visible=false;scene.add(m);
    return body=>{const a=body.S.at;m.visible=body.S.here===body.part(q.part);if(!m.visible)return;m.position.set(o[0]-a.x,o[1]-a.y,o[2]-a.z);sun.value.copy(U.sun.value).transformDirection(m4.copy(world.cubes.U.here.value).invert());};
  }
  // No grass in the dark: is that place (his part's metres) inside him?
  function inside(q){const S=journeyRock.at(q);return (x,y,z)=>{const [u,v,w]=S.uv(x,y,z),e=w-S.base(u,v);return e<-3&&(q.holes||[]).some(h=>h.pts.some((b,i)=>{if(!i)return false;const a=h.pts[i-1],d=b.map((k,j)=>k-a[j]),k=max(0,min(1,((u-a[0])*d[0]+(v-a[1])*d[1]+(e-a[2])*d[2])/(d[0]**2+d[1]**2+d[2]**2)));return hypot(u-a[0]-d[0]*k,v-a[1]-d[1]*k,e-a[2]-d[2]*k)<a[3]+1.6;}));};}
  // Small trees: [u, v, metres behind the floor's edge, kind (0: round, 1: fir, 2: bush), how high (m), how wide its crown (m), tone (above 1: autumn)] -> as giant.plants tells its own (his units), told to stand where they are put (set).
  function saplings(q,parts){const j=parts.indexOf(q.part);return (q.saplings||[]).flatMap(([u,v,back,kind,h,r,tone],i)=>{const at=floor(q,u,v,back);if(!at)return [];const p=[at[0],at[1]-.08,at[2]].map(k=>k/10);
    return [{j,p,kind,h:h/10,r:r/10,tone,tn:tone,lean:[.05*sin(i*2.3)+q.n[0]*.06,0,.05*cos(i*1.7)+q.n[1]*.06],ao:.85,c:[p[0],p[1]+h/16,p[2]],set:true}];});}
  // Old ropes: [u, v, metres of rope]: an old stick is in the rock there, its rope hangs down: E takes it, Shift climbs (rope-stick.js). They are there as soon as one is near enough to see what holds them.
  // sticks: ropeStickRoom's. -> each step.
  function ropes(T,p,level,q){
    const K=journeyRock.at(q),B=level.body,X=T.sticks,NEAR=15,FAR=40,R=typeof stickRules!=='undefined'?stickRules:null,all=(q.oldRopes||[]).map(([u,v,l])=>({u,v,l,at:K.place(u,v,0),s:null,home:null}));if(!X||!R)return {all,step(){}};
    const here=a=>({x:a[0]-B.S.at.x,y:a[1]-B.S.at.y,z:a[2]-B.S.at.z}),st=X.state,off=r=>{const a=r.s.at,h=here(r.home);return hypot(a.x-h.x,a.y-h.y,a.z-h.z);};let wait=0;
    function hang(r){
      const e=R.path(here(K.place(r.u,r.v,2)),{x:-q.n[0],y:0,z:-q.n[1]},X.world).end;if(e.kind!=='stick')return;const g=R.lodge(e.at,e.d,e.n,X.world.F),s={st:'in',chain:stickChain(X.world.F),rope:r.l,most:r.l,age:0,old:true,at:e.at,d:g.d,n:e.n,tail:g.tail,turned:g.turned,tile:e.tile};
      s.chain.lay(s.tail,{x:s.tail.x,y:s.tail.y-r.l*.95,z:s.tail.z});st.sticks.push(s);r.s=s;r.home=[s.at.x+B.S.at.x,s.at.y+B.S.at.y,s.at.z+B.S.at.z];
    }
    return {all,step(dt){
      if((wait-=dt)>0||B.S.wait||B.S.here!==B.part(q.part))return;wait=.25;
      for(const r of all){
        // (Put down elsewhere one tells all places anew, but not the sticks': then it is hung anew.)
        if(r.s&&(!st.sticks.includes(r.s)||r.s.st!=='in'||off(r)>.5)){const i=st.sticks.indexOf(r.s);if(st.rope&&st.rope.s===r.s)continue;if(i>=0)st.sticks.splice(i,1);r.s=null;}
        // (From far away it is taken in: a rope is drawn a picture dot wide at least, from 150 m that is a plank.)
        const h=here(r.at);if(r.s&&hypot(h.x-p.x,h.y-p.y,h.z-p.z)>FAR&&!(st.rope&&st.rope.s===r.s)){st.sticks.splice(st.sticks.indexOf(r.s),1);r.s=null;continue;}
        if(!r.s&&hypot(h.x-p.x,h.z-p.z)<NEAR&&abs(h.y-p.y)<NEAR+2)hang(r);}
    }};
  }
  return {floor,roots,wood,bark,before,inside,saplings,ropes};
})();
if(typeof module!=='undefined')module.exports={veteranGarden};
