'use strict';
// THE WORN EDGES OF HIS HIP (?level=veteran&part=hip; browser only): the rock there is dark brown, so one could not see from below where one can stand. Where one steps the stone is trodden: along the brink of each floor it is pale and bare, a little dust lies behind it, and faint streaks have run down from it. It lies in his own light: where the low sun reaches it, it shines, but never burns out; in the shade it is still the palest there is. And along the three ways the holds of those who climbed here before are rubbed pale, a hand's reach apart.
// hipEdges(level, q): hangs itself round level.demo, as giantBolts does. The places: veteran-part-hip-edges.js (made from the wall's numbers).
function hipEdges(level,q){
  const E=typeof veteranPartBase!=='undefined'&&veteranPartBase.hipEdges;if(!E)return;const demo=level.demo;
  level.demo=(scene,p,fight)=>{
    const base=demo(scene,p,fight);if(!level.world)return base;
    const {world,cubes}=level.world,U=cubes.U,body=level.body,part=body.part(q.part),{g,O}=hipEdges.told.get(q)||[...hipEdges.form(q)].pop();/* JERKS: made beforehand, or now */hipEdges.told.delete(q);
    const m=hipEdges.stuff(level);const mesh=new THREE.Mesh(g,m);mesh.name='hip edges';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.renderOrder=1;scene.add(mesh);const T=new THREE.Matrix4().makeTranslation(...O);
    return Object.assign(Object.create(base),{edges:mesh,view(camera){base.view(camera);const e=body.near.parts.get(part);mesh.visible=!!(e&&e.back&&body.S.here===part);if(!mesh.visible)return;mesh.matrix.copy(e.back).multiply(T);mesh.matrixWorldNeedsUpdate=true;}});
  };
}
// JERKS: its form, some 8 ms: made a little at a time before the part is hung in (before), else at once. form: a generator; what it yields last is {g, O: where it is told from}.
// JERKS: its shader alone: veteran-frame-play.js has it made behind the bar (drawn with for the first time it takes the card 80 to 260 ms).
hipEdges.stuff=level=>{
    const {world,cubes}=level.world,U=cubes.U;
    const m=world.shader({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,uniforms:{here:U.here,eyeW:U.eyeW},
      vertexShader:'attribute vec3 edge;uniform mat4 here;varying vec3 vW,vN,vE,vQ;void main(){vE=edge;vQ=position;vec4 f=modelMatrix*vec4(position,1.);vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;/* (5 cm nearer to the eye than it lies, as on his shin: else the rock comes through between its rows, with a hard line) */vec3 e=cameraPosition-f.xyz;f.xyz+=e*min(.06,.05/length(e));gl_Position=projectionMatrix*viewMatrix*f;}',
      fragmentShader:`varying vec3 vW,vN,vE,vQ;void main(){
        float far=distance(vW,cameraPosition),s=vE.y,big=grain(vec3(s*.23,vQ.y*.06,3.)).a,mid=grain(vQ*1.15).a,fine=grain(vQ*6.3).a,sand=grain(vQ*21.).a;
        // A hold: a hollow, rubbed pale by hands and boots, and the scratches of picks in it.
        if(vE.x>15.){vec2 p=vec2(vE.x-20.,vE.z);float r=length(p*vec2(1.15,1.)),a=smoothstep(.95,.10,r+.75*(mid-.5)+.35*(fine-.5))*.85,cut=0.;for(int i=0;i<4;i++){float h=fract(sin(vE.y*12.99+float(i)*78.2)*43758.5),k=fract(h*57.3),w=1.15+1.1*(h-.5);vec2 c=vec2(h-.5,k-.5)*1.05,d=vec2(cos(w),sin(w)),m=p-c;float t=clamp(dot(m,d),-.18-.2*k,.18+.2*h),e=length(m-d*t);cut=max(cut,smoothstep(.050+far*.004,.012,e)*(.55+.45*k));}
          a=max(a,cut*.9*smoothstep(1.,.8,max(abs(p.x),abs(p.y))))*mix(1.,.5,smoothstep(25.,90.,far));if(a<.02)discard;vec3 n=normalize(vN);vec3 l=giantLight(vW,n,.95,shadowed(vW+n*2.+sun*4.,3.))+skyCol*.34;gl_FragColor=vec4(show(air(mix(vec3(.36,.225,.13),vec3(.72,.50,.31),cut)*(.7+.6*fine)*l,vW)),min(1.,a));return;}
        float x=vE.x+.16*(mid-.5)+.07*(fine-.5),px=far*.0011;
        // Its brink: trodden bare, here a hand wide, there two feet; the lip itself the palest.
        float wide=mix(.10,.30,smoothstep(.30,.68,big))+px,bare=smoothstep(wide,wide*.35,x>0.?x*.62:-x)*smoothstep(.16,.44,fine*.45+mid*.55+.10),lip=smoothstep(.055+px,.012,abs(x));
        // Dust that ran down from it, in streaks; it gets less and less.
        float line=grain(vec3(s*1.9,vQ.y*.10,7.)).a*.62+grain(vec3(s*6.7,vQ.y*.22,1.)).a*.38,reach=.30+1.65*smoothstep(.30,.70,grain(vec3(s*.83,5.,11.)).a),run=step(x,0.)*smoothstep(.40,.74,line+.06*(1.+x))*smoothstep(-reach,-.08,x)*.40;
        float dust=step(0.,x)*smoothstep(.55,.1,x)*(.30+.45*mid),a=max(max(bare*.92,lip*.95),max(run,dust))*vE.z*smoothstep(.54,.36,vE.x)*mix(1.,.55,smoothstep(35.,140.,far));if(a<.02)discard;
        vec3 n=normalize(vN),e=normalize(cameraPosition-vW);if(dot(n,e)<0.&&vE.x<.05)n=normalize(n+e*.6);float seen=shadowed(vW+n*2.+sun*4.,3.);vec3 l=giantLight(vW,n,.95,seen)+skyCol*.22;
        // (The colours of his shin's edges: the rock's own, paler; darker stone where the sun lies on it, else it burns out: never brighter than some 80 % of white.)
        vec3 c=mix(vec3(.24,.185,.122),vec3(.33,.265,.182),max(lip,bare*.75))*(.20+.62*fine+.44*mid+.54*sand)*mix(1.,.56,seen*smoothstep(-.05,.45,dot(n,sun))),o=show(air(c*l,vW));o*=min(1.,(.66+.14*fine)/max(.01,dot(o,vec3(.21,.72,.07))));gl_FragColor=vec4(o,min(1.,a));}`});
    m.fragmentShader=giantCubes.eyes(m.fragmentShader);m.name='hip edges';return m;
};
hipEdges.told=new WeakMap();hipEdges.before=function*(q){let r;for(r of hipEdges.form(q))yield;hipEdges.told.set(q,r);};
hipEdges.form=function*(q){
  const E=veteranPartBase.hipEdges,R=E.rows.length,P=[],K=[],I=[];let along=0;
  for(const l of E.strips){const n=l.length/3/R;let a=0,b=0,c=0;for(let i=0;i<n;i++){/* (Its ends run out into nothing, and so does its lower end where the band stops higher up: there the places below lie all on one.) */let last=R-1;while(last>0&&!l[(i*R+last)*3]&&!l[(i*R+last)*3+1]&&!l[(i*R+last)*3+2])last--;for(let r=0;r<R;r++){const j=(i*R+r)*3;a+=l[j];b+=l[j+1];c+=l[j+2];const u=E.o[0]+a/100,v=E.o[1]+b/100,w=E.o[2]+c/100,at=P.length/3;P.push(q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u);K.push(E.rows[r],along+i*E.step,last<R-1&&r>=last?0:Math.min(1,Math.min(i,n-1-i)*E.step*1.7));if(i&&r<R-1)I.push(at-R,at,at+1,at-R,at+1,at-R+1);}}along+=n*E.step+7;yield;}
  const lips=P.length;
  // The holds: nine places each. (edge: 20 + aside, which one, up: -1 .. 1.)
  {const [u,v,w]=E.o,o=[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u];E.marks.forEach((l,m)=>{const at=P.length/3;let a=0,b=0,c=0;for(let i=0;i<9;i++){a+=l[i*3];b+=l[i*3+1];c+=l[i*3+2];P.push(o[0]+a/100,o[1]+b/100,o[2]+c/100);K.push(20+i%3-1,m,(i/3|0)-1);}for(const i of [0,1,3,4])I.push(at+i,at+i+1,at+i+4,at+i,at+i+4,at+i+3);});}
  const O=[P[0],P[1],P[2]].map(Math.round);for(let i=0;i<P.length;i++)P[i]-=O[i%3];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('edge',new THREE.BufferAttribute(new Float32Array(K),3));g.setIndex(I);yield;g.computeVertexNormals();yield;
  // (Each triangle looks away from him.)
  {const N=g.attributes.normal.array;for(let i=0;i<lips;i+=3)if(N[i]*q.n[0]+N[i+2]*q.n[1]+N[i+1]*.3<0){N[i]*=-1;N[i+1]*=-1;N[i+2]*=-1;}}
  yield {g,O};
};
