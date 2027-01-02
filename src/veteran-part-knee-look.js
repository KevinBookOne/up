'use strict';
// THE WORN EDGES OF HIS KNEE (?level=veteran&part=knee; browser only; the same sign as on his shin and his hip: pale, trodden stone = one can stand there): in the high sun all of the rock is of one colour, so one could not see from below where a floor is. The brink of each is trodden stone: the rock's own colour, paler, uneven, with gaps; dust has run down from it, and right under it lies a thin dark line of damp earth, so that it stands out in the sun, too.
// kneeEdges(level, q): hangs itself round level.demo, as giantBolts does. The places: veteran-part-knee-edges.js (made from the wall's numbers).
function kneeEdges(level,q){
  const E=typeof veteranPartBase!=='undefined'&&veteranPartBase.kneeEdges;if(!E)return;const demo=level.demo;
  level.demo=(scene,p,fight)=>{
    const base=demo(scene,p,fight);if(!level.world)return base;
    const {world,cubes}=level.world,U=cubes.U,body=level.body,part=body.part(q.part),{g,O}=kneeEdges.told.get(q)||[...kneeEdges.form(q)].pop();/* JERKS: made beforehand, or now */kneeEdges.told.delete(q);
    // (Drawn a finger's breadth nearer to the eye than it lies, else it dips in and out of the rock between its rows, with a hard line.)
    const m=kneeEdges.stuff(level);const mesh=new THREE.Mesh(g,m);mesh.name='knee edges';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.renderOrder=1;scene.add(mesh);const T=new THREE.Matrix4().makeTranslation(...O);
    return Object.assign(Object.create(base),{edges:mesh,view(camera){base.view(camera);const e=body.near.parts.get(part);mesh.visible=!!(e&&e.back&&body.S.here===part);if(!mesh.visible)return;mesh.matrix.copy(e.back).multiply(T);mesh.matrixWorldNeedsUpdate=true;}});
  };
}
// JERKS: its form, some 8 ms: made a little at a time before the part is hung in (before), else at once. form: a generator; what it yields last is {g, O: where it is told from}.
// JERKS: its shader alone: veteran-frame-play.js has it made behind the bar (drawn with for the first time it takes the card 80 to 260 ms).
kneeEdges.stuff=level=>{
    const {world,cubes}=level.world,U=cubes.U;
    const m=world.shader({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,uniforms:{here:U.here,eyeW:U.eyeW},
      vertexShader:'attribute vec3 edge;uniform mat4 here;varying vec3 vW,vN,vE,vQ;void main(){vE=edge;vQ=position;vec4 f=modelMatrix*vec4(position,1.);vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;vec3 e=cameraPosition-f.xyz;f.xyz+=e*min(.06,.05/length(e));gl_Position=projectionMatrix*viewMatrix*f;}',
      fragmentShader:`varying vec3 vW,vN,vE,vQ;void main(){
        float far=distance(vW,cameraPosition),s=vE.y,big=grain(vec3(s*.23,vQ.y*.06,3.)).a,some=grain(vec3(s*.83,vQ.y*.15,5.)).a,mid=grain(vQ*1.15).a,fine=grain(vQ*6.3).a,sand=grain(vQ*21.).a,x=vE.x+.14*(mid-.5)+.10*(fine-.5)+.05*(sand-.5),px=far*.0011;
        // Its brink: trodden bare, here a hand wide, there a foot, here and there not at all; the lip itself the palest. On the floor it is gone half a metre from the brink, before the strip ends.
        float wide=mix(.07,.24,smoothstep(.30,.68,big))+px,gaps=smoothstep(.40,.50,some+.22*(fine-.5)),bare=smoothstep(wide,wide*.25,x>0.?x*.9:-x*.62)*smoothstep(.16,.44,fine*.45+mid*.55+.10),lip=smoothstep(.06+px,.012,abs(x)),floors=smoothstep(.44,.08,vE.x);
        // Dust that ran down from it, in streaks; it gets less and less.
        float line=grain(vec3(s*1.9,vQ.y*.10,7.)).a*.62+grain(vec3(s*6.7,vQ.y*.22,1.)).a*.38,run=step(x,0.)*smoothstep(.47,.66,line+.10*(1.+x))*smoothstep(-1.95,-.15,x)*.55;
        float damp=smoothstep(-.42-.25*big,-.26,x)*smoothstep(-.12-px,-.20-px,x)*(.55+.45*mid)*(1.-bare),a=max(max(max(bare*.88,lip*.92)*gaps,run),damp*.72)*vE.z*floors*mix(1.,.62,smoothstep(45.,150.,far));if(a<.02)discard;
        vec3 n=normalize(vN),e=normalize(cameraPosition-vW);if(dot(n,e)<0.&&vE.x<.05)n=normalize(n+e*.6);float seen=shadowed(vW+n*2.+sun*4.,3.);vec3 l=giantLight(vW,n,.95,seen)+skyCol*.22;
        // (The rock's own colour, paler: in the sun as on the shin, in the shade a step darker than there, for his knee's shade is deeper; darker stone where the sun lies on it, else it burns out: never brighter than some 80 % of white.)
        vec3 c=mix(vec3(.17,.131,.086),vec3(.235,.189,.130),max(lip,bare*.75))*(.20+.62*fine+.44*mid+.54*sand)*mix(1.,.79,seen*smoothstep(-.05,.45,dot(n,sun)));c=mix(c,vec3(.10,.075,.05),damp);vec3 o=show(air(c*l,vW));o*=min(1.,(.66+.14*fine)/max(.01,dot(o,vec3(.21,.72,.07))));gl_FragColor=vec4(o,min(1.,a));}`});
    m.fragmentShader=giantCubes.eyes(m.fragmentShader);m.name='knee edges';return m;
};
kneeEdges.told=new WeakMap();kneeEdges.before=function*(q){let r;for(r of kneeEdges.form(q))yield;kneeEdges.told.set(q,r);};
kneeEdges.form=function*(q){
  const E=veteranPartBase.kneeEdges,R=E.rows.length,P=[],K=[],I=[];let along=0;
  // (No triangle across the air: where the rock under a brink goes far back, or a boulder stands before it, the strip ends.)
  for(const l of E.strips){const n=l.length/3/R,Q=[];let a=0,b=0,c=0;for(let i=0;i<n;i++){let whole=true;for(let r=0;r<R;r++){const j=(i*R+r)*3;a+=l[j];b+=l[j+1];c+=l[j+2];const u=E.o[0]+a/100,v=E.o[1]+b/100,w=E.o[2]+c/100,at=P.length/3,q0=Q[Q.length-1],q1=Q[Q.length-R],q2=Q[Q.length-R-1];P.push(q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u);K.push(E.rows[r],along+i*E.step,Math.min(1,.15+Math.min(i,n-1-i)*.35));
    if(r&&E.rows[r]<0&&Math.abs(w-q0.w)>.3+1.3*Math.abs(v-q0.v))whole=false;Q.push({w,v,whole});if(i&&r){if([Q[Q.length-1],q0,q1,q2].every(k=>k.whole)&&Math.abs(w-q1.w)<.8)I.push(at-R-1,at-1,at,at-R-1,at,at-R);}}}along+=n*E.step+7;yield;}
  const O=[P[0],P[1],P[2]].map(Math.round);for(let i=0;i<P.length;i++)P[i]-=O[i%3];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('edge',new THREE.BufferAttribute(new Float32Array(K),3));g.setIndex(I);yield;g.computeVertexNormals();yield;
  // (Each triangle looks away from him.)
  {const N=g.attributes.normal.array;for(let i=0;i<N.length;i+=3)if(N[i]*q.n[0]+N[i+2]*q.n[1]+N[i+1]*.3<0){N[i]*=-1;N[i+1]*=-1;N[i+2]*=-1;}}
  yield {g,O};
};
