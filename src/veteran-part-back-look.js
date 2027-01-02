'use strict';
// THE EMBERS IN HIS BACK (?level=veteran&part=back; browser only): what burns in him shows through the cracks of the rock: brightest in the hollow in the middle, less and less from there on, gone at the edge. Never a flame, never a stream: old embers behind stone; with each of his steps they breathe a little brighter.
// backEmbers(level, q): hangs itself round level.demo, as giantBolts does. q.fire: {u, v, wide, high}: the hollow and how far its glow reaches; q.smoke: [[u, v, metres before his smooth surface] ..]: the way of its smoke.
function backEmbers(level,q){
  const {max,min,floor,hypot,abs,exp,ceil}=Math,demo=level.demo;
  // Nothing grows where it is hot: no grass (look.js, air.js: bare), no vines (journey-vines.js: beds).
  const F0=q.fire,bare=level.bare,HOT=[[F0.u,F0.v,11],[F0.u,F0.v+11,6],...(F0.bare||[])];(q.beds=q.beds||[]).push(...HOT);level.bare=(part,x,y,z,...a)=>part===q.part&&HOT.some(([u,v,r])=>hypot(x*q.s[0]+z*q.s[1]-u,y-v)<r)?true:bare?bare(part,x,y,z,...a):0;
  if(typeof giantGap!=='undefined'){const was=giantGap.bare;giantGap.bare=(n,x,y,z)=>n===q.part&&HOT.some(([u,v,r])=>hypot((x*q.s[0]+z*q.s[1])*10-u,y*10-v)<r)||was(n,x,y,z);}// (meadow.js)
  level.demo=(scene,p,fight)=>{
    const base=demo(scene,p,fight);if(!level.world)return base;
    const S=journeyRock.at(q),body=level.body,part=body.part(q.part),{P,H,I,E:edge,o}=backEmbers.told.get(q)||[...backEmbers.form(q)].pop()/* JERKS: made beforehand, or now */,g=new THREE.BufferGeometry(),time={value:0},beat={value:0},eye={value:new THREE.Vector3()};backEmbers.told.delete(q);
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('hot',new THREE.BufferAttribute(new Float32Array(H),3));g.setAttribute('edge',new THREE.BufferAttribute(new Float32Array(edge),2));g.setIndex(I);
    const NOISE='float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float f(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}';
    const glow=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{time,beat},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
      vertexShader:'attribute vec3 hot;attribute vec2 edge;varying vec3 q;varying vec2 g;varying float d;void main(){q=hot;g=edge;vec4 v=modelViewMatrix*vec4(position,1.);d=length(v.xyz);gl_Position=projectionMatrix*v;}',
      fragmentShader:`uniform float time,beat;varying vec3 q;varying vec2 g;varying float d;${NOISE}
        // Metres to the nearest crack: the seams between stones, each of another size.
        float seam(vec2 p,float s){p/=s;vec2 i=floor(p),e=p-i;float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(float(x),float(y)),r=c+.5+.42*(vec2(h(i+c),h(i+c+37.))*2.-1.)-e;float l=dot(r,r);if(l<a){b=a;a=l;}else if(l<b)b=l;}return (sqrt(b)-sqrt(a))*s*.5;}
        void main(){
          // (A floor's edge: broken pieces of ember under it, and the stone round them a little warm.)
          if(g.y>.01){float n=f(vec2(q.x*.62+3.,q.y*.2)),on=smoothstep(.34,.60,n),e=g.x+.17+.16*(f(vec2(q.x*1.7,4.))-.5)+.05*(f(vec2(q.x*7.,2.))-.5),px=d*.0011,w=(.014+.030*f(vec2(q.x*2.3,8.)))*on;
            float line=smoothstep(w+px,w*.25,abs(e))*min(1.,w/(px+.004))*(.35+.9*f(q.xy*15.)),warm=exp(-abs(g.x)*(g.x>0.?6.:2.6))*(.30+.70*on)*(.75+.5*f(q.xy*2.1)),far=1.-.55*smoothstep(25.,80.,d),slow=.82+.18*sin(time*.5+n*17.);
            gl_FragColor=vec4((vec3(.95,.17,.03)*line*.85+vec3(.80,.085,.020)*warm*.075)*g.y*far*slow*(.85+.3*beat),1.);return;}
          float hot=q.z*(.80+.35*beat);if(hot<.02)discard;vec2 p=q.xy+vec2(f(q.xy*.7),f(q.xy*.7+9.))*1.5+vec2(f(q.xy*3.1),f(q.xy*3.1+5.))*.30;float lump=f(q.xy*.43+3.),grit=f(q.xy*17.)*.6+f(q.xy*41.)*.4,slow=.72+.28*sin(time*.55+lump*19.);
          float big=seam(p,3.1),small=seam(p+7.,1.05),open=smoothstep(.16,.62,hot+lump*.35-.12),fine=smoothstep(.45,.95,hot+lump*.30-.10),px=d*.0011;
          float w1=(.012+.075*hot)*open*(.35+1.1*f(q.xy*1.9+2.)),w2=.030*fine*(.3+1.1*f(q.xy*2.7));
          float c=smoothstep(w1+px,w1*.25,big)*step(.004,w1)*min(1.,w1/(px+.004))+smoothstep(w2+px,w2*.2,small)*step(.003,w2)*min(1.,w2/(px+.004))*.75;
          // (Round a crack the stone itself is warm: a breath of red, soon gone.)
          float warm=exp(-big*5.5)*open*.10+exp(-small*9.)*fine*.07+hot*hot*(.035+.20*smoothstep(18.,75.,d));/* (from afar one cannot see the cracks: there it is a dull glow) */
          float coal=c*slow*(.18+1.15*grit*grit);vec3 a=mix(vec3(.62,.035,.006),vec3(1.25,.36,.075),smoothstep(.35,1.05,coal*(.5+.7*hot)))*coal*(.35+.75*hot)+vec3(.80,.085,.020)*warm*(.6+.4*slow);
          gl_FragColor=vec4(a,1.);}`}));
    glow.frustumCulled=false;glow.visible=false;glow.renderOrder=4;scene.add(glow);
    // Its smoke: thin, slow, up the crack.
    const way=q.smoke||[],N=way.length>1?16:0,puffs=[];for(let i=0;i<N;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{much:{value:0},red:{value:0},size:{value:1},seed:{value:i*3.7},time},transparent:true,depthWrite:false,vertexShader:'uniform float size;varying vec2 u;void main(){u=position.xy;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*size;gl_Position=projectionMatrix*v;}',
      fragmentShader:`uniform float much,red,seed,time;varying vec2 u;${NOISE}void main(){float r=length(u);if(r>1.)discard;float n=f(u*1.7+seed+vec2(0.,-time*.10))*.6+f(u*3.9-seed+vec2(time*.05,-time*.16))*.4;gl_FragColor=vec4(mix(vec3(.050,.050,.062),vec3(.30,.060,.028),red),much*(1.-r*r)*smoothstep(.28,.85,n));}`}));m.frustumCulled=false;m.renderOrder=6;m.visible=false;scene.add(m);puffs.push(m);}
    const line=way.map(([u,v,e])=>{const w=S.base(u,v)+e;return [q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u];}),W=new THREE.Vector3(),E=new THREE.Vector3();
    // Its light on the rock round it: some of the lamps his own machines have, too (tech.js: lights).
    const lights=level.world.world.giant.tech&&level.world.world.giant.tech.lights,mine=(q.fire.lights||[]).map(([u,v,e,k,far])=>{const w=S.base(u,v)+e;return {k,l:[q.part,[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u].map(a=>a/10),[1,.20,.045],k,far/10]};});if(lights)lights.unshift(...mine.map(m=>m.l));
    // One's own light, small and warm, so that one sees the rock right before one (the same as on his shoulder: veteran-part-shoulder-look.js, but weaker: here it burns). k: how strong, back: so far behind one's back (m), up: over one's feet; STAND: for whoever stands on a floor: its wall is farther off.
    const BELT={k:.11,far:9.5,back:1.7,up:1.9},STAND={k:.2,back:-.2,up:2.3},own=[q.part,[0,-1e5,0],[1,.66,.38],0,BELT.far/10];if(lights)lights.unshift(own);
    let then=performance.now(),stands=0;
    return Object.assign(Object.create(base),{embers:{glow,points:P.length/3,own,BELT,STAND},view(camera){base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;time.value=(time.value+dt)%1000;const a=body.S.at,here=glow.visible=body.S.here===part;for(const m of puffs)m.visible=here;own[3]=0;if(!here)return;
      stands+=((p.ground?1:0)-stands)*(1-exp(-dt*4));{const mix=n=>BELT[n]+(STAND[n]-BELT[n])*stands,b=mix('back');own[1]=[p.x+a.x+q.n[0]*b,p.y+a.y+mix('up'),p.z+a.z+q.n[1]*b].map(v=>v/10);own[3]=mix('k')*(.97+.03*Math.sin(time.value*2.1)*Math.sin(time.value*.83));}
      glow.position.set(o[0]-a.x,o[1]-a.y,o[2]-a.z);const s=body.sign&&body.sign(),to=s&&s.on&&s.name==='down'?1:0;beat.value+=(to-beat.value)*(1-exp(-dt*(to?5:.9)));for(const m of mine)m.l[3]=m.k*(.85+.30*beat.value+.06*Math.sin(time.value*1.9+m.k*50));
      camera.updateMatrixWorld();E.setFromMatrixPosition(camera.matrixWorld);puffs.forEach((m,i)=>{const t=(i/N+time.value*.021)%1,x=t*(line.length-1),n=min(line.length-2,floor(x)),k=x-n,A=line[n],B=line[n+1];m.position.set(A[0]+(B[0]-A[0])*k-a.x+.7*Math.sin(i*2.4+time.value*.23),A[1]+(B[1]-A[1])*k-a.y,A[2]+(B[2]-A[2])*k-a.z);m.material.uniforms.size.value=1.4+3.6*t;m.material.uniforms.red.value=max(0,1-t*2.2);m.material.uniforms.much.value=.34*min(1,t*9)*(1-t)*min(1,max(0,E.distanceTo(m.getWorldPosition(W))-1.2)*.35);/* (never before one's eyes: one must see the next hold) */});}});
  };
}
// JERKS: some 90 ms: made a little at a time before the part is hung in (before), else at once. form: a generator; what it yields last is what it has made.
backEmbers.told=new WeakMap();backEmbers.before=function*(q){let r;for(r of backEmbers.form(q))yield;backEmbers.told.set(q,r);};
// The skin that glows: where the rock lies deeper than what is round it, nearer to the fire the more. STEP: how fine it is (m). -> {P: places, H: [aside, up, how hot] each, I}
backEmbers.form=function*(q){
  const {max,min,floor,hypot,abs,exp,ceil}=Math,S=journeyRock.at(q);
  const STEP=.34,B=1.02,F=q.fire,U0=floor(q.mid-q.half),V0=floor(S.LOW),nu=ceil(2*q.half/B)+1,nv=ceil((S.TOP-S.LOW)/B)+1,Z=new Float32Array(nu*nv);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){Z[j*nu+i]=S.shut(U0+i*B,V0+j*B)<-.4?S.high(U0+i*B,V0+j*B):NaN;if(i===nu-1)yield;}
  const hot=(i,j)=>{const z=Z[j*nu+i];if(z!==z)return 0;let s=0,n=0;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const y=j+b,x=i+a;if(x<0||y<0||x>=nu||y>=nv)continue;const e=Z[y*nu+x];if(e===e){s+=e;n++;}}
    const d=hypot((U0+i*B-F.u)/F.wide,(V0+j*B-F.v)/F.high),near=exp(-d*d*1.1),deep=max(0,min(1,(s/n-z)*.55+.02));return min(1,near*(.30+.9*deep)+.55*deep*exp(-d*.55));};
  const T=new Float32Array(nu*nv);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){T[j*nu+i]=hot(i,j);if(i===nu-1&&j%8===7)yield;}
  const P=[],H=[],I=[],seen=new Map(),o=S.place(F.u,F.v,0),k=B/STEP,at=(a,b)=>{const id=b*4096+a;let n=seen.get(id);if(n!==undefined)return n;const u=U0+a*STEP,v=V0+b*STEP,x=a/k,y=b/k,i=min(nu-2,floor(x)),j=min(nv-2,floor(y)),e=x-i,f=y-j,h=(T[j*nu+i]*(1-e)+T[j*nu+i+1]*e)*(1-f)+(T[(j+1)*nu+i]*(1-e)+T[(j+1)*nu+i+1]*e)*f,p=S.place(u,v,.035);n=P.length/3;seen.set(id,n);P.push(p[0]-o[0],p[1]-o[1],p[2]-o[2]);H.push(u-F.u,v-F.v,S.shut(u,v)<-.5?h:0);return n;},w=n=>P[n*3]*q.n[0]+P[n*3+2]*q.n[1];
  for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){if(i%20===0)yield;if(max(T[j*nu+i],T[j*nu+i+1],T[(j+1)*nu+i],T[(j+1)*nu+i+1])<.05)continue;for(let b=0;b<3;b++)for(let a=0;a<3;a++){const A=at(i*3+a,j*3+b),C=at(i*3+a+1,j*3+b),D=at(i*3+a,j*3+b+1),E=at(i*3+a+1,j*3+b+1),l=[w(A),w(C),w(D),w(E)];if(max(...l)-min(...l)>.62)continue;/* (not from one floor's edge to the next) */I.push(A,C,E,A,E,D);}}
  // The EDGES of his floors: a strip on the stone right under each, from its brink on (where the floor turns down), so that one sees from below where one can stand. E: [metres from the brink (below it: less than 0), how much], for all that is no edge 0.
  const K=new Float32Array(P.length/3*2),E=[...K],ROWS=[0,-.16,-.38,-.72,-1.2],RIM=.3/* (so far onto the floor itself) */;
  for(const l of q.ledges){const L=l.pts;if(!L||L.length<2)continue;const a=L[0][0],b=L[L.length-1][0],n=ceil((b-a)/.3);let was=-1,w1=0;for(let i=0;i<=n;i++){const u=a+(b-a)*i/n;let k=0;while(k<L.length-2&&u>L[k+1][0])k++;const f=(u-L[k][0])/(L[k+1][0]-L[k][0]),v=L[k][1]+(L[k+1][1]-L[k][1])*f,deep=L[k][2]+(L[k+1][2]-L[k][2])*f,much=min(1,max(0,deep-.35)*1.6)*min(1,(u-a)*.9,(b-u)*.9),at=P.length/3;let ok=much>.02&&S.shut(u,v)<-.5&&S.shut(u,v-2)<-.5,e0=0,in0=0,w0=0,rim=0;
    // (Its brink: a floor is where the stone comes forward by more than it goes down: to the end of that.)
    if(ok){const W=[];for(let j=0;j<18;j++)W.push(S.high(u,v+.3-.1*j));let m=0;for(let j=1;j<17;j++)if(W[j+1]-W[j]>W[m+1]-W[m])m=j;let e=m+1,b=m;while(e<17&&W[e+1]-W[e]>.1)e++;while(b>0&&W[b]-W[b-1]>.1)b--;ok=W[e]-W[b]>.35;e0=.3-.1*e;in0=e0+.1;w0=W[e];rim=W[e-1];}
    if(!ok){was=-1;continue;}const part=w0-rim>.001?min(1,RIM/(w0-rim)):0,top=[e0+(in0-e0)*part,min(RIM,w0-rim)];
    for(const [e,far] of [top,...ROWS.map(e=>[e0+e,e])]){const p=S.place(u,v+e,.04);P.push(p[0]-o[0],p[1]-o[1],p[2]-o[2]);H.push(u-F.u,v+e-F.v,0);E.push(far,much);}
    if(was>=0&&abs(w0-w1)<1/* (not straight across where a piece broke out of it: the cleft) */)for(let r=0;r<ROWS.length;r++)I.push(was+r,at+r,at+r+1,was+r,at+r+1,was+r+1);was=at;w1=w0;if(i%8===7)yield;}}
  yield {P,H,I,E,o};
};
