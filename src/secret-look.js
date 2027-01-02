'use strict';
// HOW THE SECRET WAY LOOKS (secret-play.js; browser only). secretDoorArt: a door, or the thin rock at the upper end: his own rock, cut by a net of fine cracks with a little light in them; each piece a real block that flies by itself (brittle-rock.js: brittleForm). secretGlass: the crystals inside. secretStones: what has crumbled from a door and lies below it. secretBoxArt: the box with the bombs.
const SECRET_LIGHT=[.40,.74,.95],SECRET_GLOW=[.42,.60,.95],SECRET_DAY=[1,.76,.48];// (what shines itself; what its light does to the rock round it: his rock is orange, so a greener light would paint it green)
// Their light on his rock, by day, too (as the camp's fire: camp-fire.js; his own lamps are worked out by night only). at: x, y, z in your frame, w: how far it reaches, m; n: how many there are now: none, and it costs nothing.
const secretLight=(()=>{
  const N=5,at={value:Array.from({length:N},()=>typeof THREE!=='undefined'?new THREE.Vector4(0,-1e6,0,1):null)},col={value:Array.from({length:N},()=>typeof THREE!=='undefined'?new THREE.Vector3():null)},n={value:0};
  const HEAD=`uniform vec4 wayAt[${N}];uniform vec3 wayCol[${N}];uniform float wayN;vec3 byWay(vec3 w,vec3 n,vec3 g){vec3 s=vec3(0.);for(int i=0;i<${N};i++){if(float(i)>=wayN)break;vec3 v=wayAt[i].xyz-w;float d2=dot(v,v),r2=wayAt[i].w*wayAt[i].w;if(d2>=r2)continue;vec3 l=v/sqrt(d2);float f=1.-d2/r2;s+=wayCol[i]*f*f*(max(0.,dot(n,l))*.8+.2)*smoothstep(-.3,.3,dot(g,l))/(.55+d2*.30);}return s*mix(1.,.45,smoothstep(0.,.6,night));}\n    `;
  function dress(text){const a='uniform mat4 joints[',b='gl_FragColor=vec4(show(air(seen,vW)+shines';if(![a,b].every(t=>text.includes(t))){console.error('secret way: the shader of his rock has changed');return text;}
    return text.replace(a,()=>HEAD+a).replace(b,()=>'if(wayN>0.)seen+=(col+.006)*byWay(vF,nl,normalize(vG))*mix(.5,1.,open);'+b);}
  return {N,at,col,n,dress,uniforms:()=>({wayAt:at,wayCol:col,wayN:n})};
})();
const giant_=level=>level.world&&level.world.world&&level.body;
const secretLookGLSL=`
  // The net: thin lines between cells of two sizes: x: how near to one (0..1), y: the wide ones.
  vec2 cellAt(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
  float web(vec2 q){vec2 i=floor(q),f=fract(q);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=g+cellAt(i+g)*.9-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
`;
function secretDoorArt(scene,P,light,level,o){
  const T=THREE,N=46,wide=o.look.wide,giant=level.world&&level.world.world&&level.body,looks=!giant&&level.outside&&level.outside.looks;
  // (Closed, it is a wall: its pieces stand hardly out of it, and the cracks between them are as fine as its number says.)
  for(const q of P.pieces){q.crack=Math.max(.004,q.crack*wide*.75);q.lift*=.30+.25*wide;q.lean=q.lean.map(v=>v*(.35+.2*wide));}
  const f=brittleForm(P),g=new T.BufferGeometry(),n=f.P.length/3,base=new T.Matrix4().makeBasis(new T.Vector3(...P.side),new T.Vector3(0,1,0),new T.Vector3(...P.out)).setPosition(...P.at),how=new Float32Array(n*4),forms=!giant&&level.crag&&level.crag.forms;
  if(forms)for(let i=0;i<n;i++){const [x,y,z]=P.world([f.P[i*3],f.P[i*3+1],f.P[i*3+2]]),q=forms(x,y,z);how.set([q.edge+.35,q.id,1,0],i*4);}
  for(const [k,l,m] of [['position',f.P,3],['normal',f.N,3],['q',f.Q,4],['how',how,4]])g.setAttribute(k,new T.Float32BufferAttribute(l,m));g.setIndex(f.I);
  const at=Array.from({length:N},()=>new T.Vector4(0,0,0,0)),turn=Array.from({length:N},()=>new T.Vector4(0,0,0,1)),mid=Array.from({length:N},(_,i)=>{const q=P.pieces[i];return new T.Vector3(...(q?[q.a,q.b,P.front(q.a,q.b)-q.deep*.4]:[0,0,0]));});
  const U={at:{value:at},turn:{value:turn},mid:{value:mid},rest:{value:base.clone()},crackle:{value:new T.Vector4(0,o.look.day||0,o.look.pale,wide)},shine:{value:new T.Vector3(...SECRET_LIGHT)},dice:{value:(P.o.seed||3)*1.37},tone:{value:new T.Vector4(...(o.tone||[0,0,0]),o.tone?1:0)}/* not his rock: a wall of another colour, grey concrete */};
  const lead=`attribute vec4 q;uniform vec4 at[${N}],turn[${N}];uniform vec3 mid[${N}];vec3 spin(vec4 r,vec3 v){return v+2.*cross(r.xyz,cross(r.xyz,v)+r.w*v);}\n`,move=`int i=int(q.x+.5);vec4 a=at[i],r=turn[i];vec3 moved=spin(r,(position-mid[i])*a.w)+mid[i]+a.xyz;`,gone='if(a.w<=.001)gl_Position=vec4(2.,2.,2.,1.);';
  // (crackle: how much light is in the cracks, 0..1, less than 0: daylight, seen from inside; how much daylight falls through to its inner side; how much paler; how wide the net.)
  const net=`uniform vec4 crackle;uniform vec3 shine_;uniform float dice;${secretLookGLSL}
    // Its inner side, where that is seen: the thin rock at the upper end. (brittleForm: all normals look out.)
    float behind(vec3 n_,float cav){return smoothstep(.25,.6,abs(n_.z))*(1.-smoothstep(.07,.30,cav))*crackle.y;}
    // -> how dark (0..1), how much light comes out.
    vec2 cracked(vec3 o_,vec3 n_,float cav,float near,float noise){
      vec2 c=o_.xy+.10*vec2(sin(o_.y*3.1+dice),sin(o_.x*2.7+dice*2.))+(noise-.5)*.16;float face=smoothstep(.35,.75,abs(n_.z)),a=web(c*2.1+dice),b=web(c*5.3+dice*3.),w=.004+.011*crackle.w,some=smoothstep(.30,.62,noise+.25*sin(o_.x*2.3+dice)+.2*sin(o_.y*1.9));
      float l1=(1.-smoothstep(w*.5,w*2.1,a))*(.45+.55*some),l2=(1.-smoothstep(w*.5,w*2.6,b))*some*near*.7,deep=1.-smoothstep(.02,.60,cav);
      float here_=smoothstep(.40,.66,noise*.5+.25+.25*sin(o_.x*1.7+dice*3.)*cos(o_.y*1.3+dice));
      deep*=1.-behind(n_,cav)*.92;
      return vec2(max(deep,max(l1*.85,l2*.6)*face*min(1.,.45+.5*crackle.w)),max(deep*deep*(.10+.55*here_),max(l1*.26,l2*.06)*face*here_)*abs(crackle.x));}
    vec3 lightIn(float k){return (crackle.x<0.?vec3(1.,.76,.46)*1.3:shine_)*k*(.55+.55*k);}
    // (The thin rock from inside: behind its cracks the day stands.)
    vec3 dayIn(vec3 o_,vec3 n_,float cav){float back=behind(n_,cav);if(back<=0.)return vec3(0.);vec2 c=o_.xy+.10*vec2(sin(o_.y*3.1+dice),sin(o_.x*2.7+dice*2.));float a=web(c*2.1+dice),b=web(c*5.3+dice*3.),k=.52+.30*sin(o_.x*2.1+dice)*cos(o_.y*1.7+dice*2.)+.22*sin(o_.x*5.3+o_.y*3.1+dice*4.);k=clamp(k,.04,1.);return vec3(1.,.76,.46)*back*(exp(-a*(95.-50.*k))*1.5*k*k+exp(-a*8.)*.11*k+exp(-b*90.)*.45*k*k*k);}\n`;
  let mat,cast=()=>null;
  if(looks&&looks.stone){
    // In a room of the kit: word for word the room's own rock, told at the place where the piece was before it broke.
    const S=looks.stone,uni={...S.uniforms,...U,shine_:U.shine};delete uni.shine;
    let t=S.fragmentShader;const put=(a,b)=>{if(!t.includes(a))console.error('secret door: the rock of the kit has changed: '+a);t=t.replace(a,()=>b);};
    put('varying vec3 p,nW;varying vec4 h;','varying vec3 p,nW,wp,on,op;varying vec4 h,vQ,vR;vec3 spin(vec4 r,vec3 v){return v+2.*cross(r.xyz,cross(r.xyz,v)+r.w*v);}\n'+net);
    put('vec3 e=cameraPosition-p,V=normalize(e);','vec3 e=cameraPosition-wp,V=normalize(e);');
    put('gl_FragColor=vec4(develop(air(shine(p,N,V,a,rough,metal,h.z*(1.-.25*crack),sunlit(p,normalize(nW))),p)),1.);',
      `vec2 k=cracked(op,on,vQ.y,near,fine.r*.5+mid.r*.5);float face=smoothstep(.05,.5,vQ.y);a=mix(a,a*vec3(1.22,1.16,1.06)+.012,crackle.z*face*(.6+.8*fine.g));a*=1.-.86*k.x;a*=mix(vec3(.72,.66,.60),vec3(1.),max(face,behind(on,vQ.y)));
        N=normalize(spin(vR,N));vec3 G=normalize(spin(vR,normalize(nW)));if(dot(G,e)<0.){G=-G;N=-N;}
        gl_FragColor=vec4(develop(air(shine(wp,N,V,a,rough,metal,mix(.25,1.,max(behind(on,vQ.y),smoothstep(0.,.8,vQ.y))),sunlit(wp,G)),wp)+lightIn(k.y)*(1.-.6*smoothstep(4.,26.,far))+dayIn(op,on,vQ.y)),1.);`);
    mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:uni,fragmentShader:t,vertexShader:lead+`uniform mat4 rest;attribute vec4 how;varying vec3 p,nW,wp,on,op;varying vec4 h,vQ,vR;void main(){${move}
      p=(rest*vec4(position,1.)).xyz;nW=mat3(rest)*normal;h=how;op=position;on=normal;vQ=q;
      // (The piece turns in the door's own frame: told as a turn in the room's.)
      vR=vec4(mat3(rest)*r.xyz,r.w);vec4 v=modelMatrix*vec4(moved,1.);wp=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;${gone}}`});
    const sky=level.outside.sky;if(sky&&sky.cast)cast=e=>{const d=new T.Mesh(e.geometry);d.matrixAutoUpdate=false;d.visible=false;d.caster=sky.cast(d);e.shade=d;return d;};
  }else{
    // (On him: the rust that has run down from his armour there, and the shade under it, as his own rock has them: veteran-armour-look.js: marks.)
    const R=giant&&level.world.cubes.U,rust=!!(R&&R.wMap&&R.wBox&&R.wHome&&R.wOut&&!o.tone),marks=rust?{wMap:R.wMap,wBox:R.wBox,wHome:R.wHome,wOut:R.wOut,bone:{value:o.part?level.body.part(o.part):-9},his:{value:1},homeAt:{value:level.world.giant.uniforms.home.value[o.part?level.body.part(o.part):0]}}:{},told=rust?'varying vec2 vR;varying vec3 vH;':'';
    const mm=mineMaterial(light,level,{uniforms:{oldGrain:{value:mineGrain()},...U,shine_:U.shine,...marks},vertex:lead+told+`${rust?'uniform mat4 rest;uniform vec2 wOut;':''}varying vec4 vQ;void main(){${move}${rust?'vec3 r0=(rest*vec4(position,1.)).xyz;vH=r0;vR=vec2(r0.x*wOut.y-r0.z*wOut.x,r0.y);':''}op=position;on=normal;vQ=q;vec4 v=modelMatrix*vec4(moved,1.);wp=v.xyz;ey=cameraPosition-wp;wn=mat3(modelMatrix)*spin(r,normal);gl_Position=projectionMatrix*viewMatrix*v;${gone}}`,
      paint:told+`${rust?'uniform sampler2D wMap;uniform vec4 wBox,wHome;uniform float bone,his;uniform vec3 homeAt;':''}varying vec4 vQ;uniform vec4 tone;${MINE_GLSL}${net}void paint(out vec3 col,out vec3 N,out float rough,out float ao,out float met,out vec3 glow){vec3 n=normalize(wn);if(dot(n,ey)<0.)n=-n;vec3 w=pow(abs(on)+.01,vec3(4.));w/=w.x+w.y+w.z;float far=length(ey),near=1.-smoothstep(9.,34.,far);vec4 a=gr(op*.21+dice,w),b=gr(op*.63,w),c=gr(op*1.9+.3,w),d=gr(op*5.3,w);
        float m=a.r*.45+b.r*.35+c.r*.20;col=mix(vec3(.040,.029,.019),vec3(.098,.070,.043),smoothstep(.30,.70,m))*(.80+.36*vQ.z)*(.66+.62*d.r);col=mix(col,vec3(.140,.104,.066)*(.7+.5*c.r),smoothstep(.55,.74,b.r*.5+c.r*.5)*(.20+crackle.z));if(tone.w>.5)col=tone.rgb*(.62+.55*m+.22*d.r)*(1.-.30*smoothstep(.52,.70,a.g*.6+b.r*.4));
        float under=1.;${rust?'vec3 hq=vH*.1+homeAt;vec4 h1=grain(hq/90.),h2=grain(hq/vec3(26.,38.,26.)+3.),h3=grain(hq/7.+5.),h4=grain(hq/1.9+1.),run=grain(hq*vec3(1./15.,1./170.,1./15.)+7.);/* (his own first colours at this very place, giant.js: broad lumps, streaks where the rain runs: against their mean) */{vec3 h=mix(vec3(.165,.140,.108),vec3(.250,.190,.122),clamp(.4+(h1.a-.5)*1.4,0.,1.));h=mix(h,vec3(.335,.275,.195),smoothstep(.55,.8,h3.a*.4+h2.a*.6)*.4);h*=.86+.22*h3.a*h4.a+.12*(h4.a-.5);h*=mix(1.,.62,smoothstep(.56,.74,run.a));col*=mix(vec3(1.),h/vec3(.182,.146,.104),his);}if(wHome.w>=0.&&abs(wHome.w-bone)<.4){vec2 t=(vR-wBox.xy)/wBox.zw;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec4 wm=texture2D(wMap,t);if(wm.x<1.1){under=mix(1.,.16,clamp(wm.z,0.,1.));col=mix(col,mix(vec3(.040,.017,.007),vec3(.118,.054,.021),clamp(d.r*.7+c.r*.7-.2,0.,1.)),min(.92,clamp(wm.y*(.62+1.5*mix(a.r-.45,run.a-.40,his)+.9*(c.r-.5)),0.,1.)*1.05));}}}':''}
        float face=smoothstep(.05,.5,vQ.y);vec2 k=cracked(op,on,vQ.y,near,b.r);col*=tone.w>.5?mix(vec3(1.22),vec3(1.),face):mix(vec3(.75,.70,.64),vec3(1.+crackle.z*.5),face);col*=1.-.86*k.x;
        /* (from farther off its finest grain is smaller than a point of the screen: no bumps of that) */N=bent(n,a.r*1.6+b.r*1.1+c.r*.55*(1.-.8*smoothstep(4.,11.,far))+d.r*.18*(1.-smoothstep(1.5,4.5,far))-k.x*.35*(1.-.6*smoothstep(4.,11.,far)),.050*mix(.35,1.,near));rough=.95;met=0.;ao=under*mix(.25,1.,max(behind(on,vQ.y),smoothstep(0.,.8,vQ.y)));glow=lightIn(k.y)*(1.-.6*smoothstep(4.,26.,far))*.8+dayIn(op,on,vQ.y)*.8;}`});mat=mm.mat;cast=mm.cast;
    // (By day his rock near one has twice the light of the sky and less of the sun than a thing that lies on him: rock.js: LIGHT. The door is his rock.)
    if(rust){const was='giantLight(w,Nw,ao*1.15,k)';if(!mat.fragmentShader.includes(was))console.error('secret door: its light has changed: old-mine-look.js');mat.fragmentShader=mat.fragmentShader.replace(was,()=>'giantLight(w,Nw,ao*1.15*mix(1.,mix(2.,1.,smoothstep(0.,.5,night)),his),k*mix(1.,mix(.74,1.,smoothstep(.4,1.,night)),his))');}
  }
  mat.name='secret door';mat.side=T.FrontSide;/* (its pieces are closed blocks: their inner sides would be half of its cost) */const e=new T.Mesh(g,mat);e.frustumCulled=false;e.matrixAutoUpdate=false;e.name='secret door';scene.add(e);cast(e);const fr=new T.Matrix4();let laid='';
  return {mesh:e,tris:f.I.length/3,drop(){scene.remove(e);if(e.shade){e.shade.visible=false;const c=e.shade.caster||e.shade;if(c.parent)c.parent.remove(c);}g.dispose();mat.dispose();},
    // glow: how much light is in its cracks.
    draw(on,fro,glow){const seen=on&&P.state!=='gone';e.visible=seen;if(e.shade)e.shade.visible=seen&&P.state==='whole';if(!seen)return;fr.fromArray(fro).multiply(base);e.matrix.copy(fr);e.matrixWorldNeedsUpdate=true;if(e.shade){e.shade.matrix.copy(fr);e.shade.matrixWorldNeedsUpdate=true;}U.crackle.value.x=glow;
      if(P.state==='whole'&&laid==='whole')return;laid=P.state;P.pieces.forEach((q,i)=>{if(i<N){at[i].set(q.p[0],q.p[1],q.p[2],q.on?q.k??1:0);turn[i].set(...q.q);}});}};
}
// A prism with a broken point, its faces flat: one shape, many of them.
const secretPrism=()=>{const P=[],N=[],K=[],n=6,ring=(r,y,t=0)=>Array.from({length:n},(_,i)=>{const a=(i+t)/n*6.2832,k=1+.22*Math.sin(i*2.4+1);return [Math.cos(a)*r*k,y,Math.sin(a)*r*k];}),a=ring(.17,-.12),b=ring(.20,.62),c=[.03,1,-.02],tri=(p,q,r,k)=>{const u=q.map((v,i)=>v-p[i]),v=r.map((v,i)=>v-p[i]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...m)||1,s=(m[0]*(p[0]+q[0]+r[0])+m[2]*(p[2]+q[2]+r[2])+.1*m[1])<0?-1:1;for(const e of [p,q,r]){P.push(...e);N.push(...m.map(v=>v/l*s));K.push(k);}};
  for(let i=0;i<n;i++){const j=(i+1)%n,h=((i*7)%5)/5;tri(a[i],b[i],b[j],h);tri(a[i],b[j],a[j],h);tri(b[i],c,b[j],((i*3+2)%5)/5);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('dice',new THREE.Float32BufferAttribute(K,1));return g;};
// list: [{at, n, size, dice}] in the door's own metres (secretPath: glass); base: where the door is. -> {draw(on, fro, t), lights: [[x, y, z] in its part's metres, size]..}
function secretGlass(scene,list,P){
  const T=THREE,V=T.Vector3,g=secretPrism(),all=[],up=new V(0,1,0),base=new T.Matrix4().makeBasis(new V(...P.side),up,new V(...P.out)).setPosition(...P.at),q=new T.Quaternion(),m=new T.Matrix4(),hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);};
  const lights=list.map(c=>({at:P.world(c.at.map((v,i)=>v+c.n[i]*.45*c.size)),size:c.size}));
  list.forEach((c,i)=>{const n=new V(...c.n),k=4+Math.round(3*c.size),x=new V().crossVectors(Math.abs(n.y)<.9?up:new V(1,0,0),n).normalize(),y=new V().crossVectors(n,x);for(let j=0;j<k;j++){const r=j?(.05+.12*hash(i,j))*c.size:0,a=j*2.4+c.dice*6,w=n.clone().addScaledVector(x,Math.cos(a)*(j?.25+.55*hash(i,j+20):.1)).addScaledVector(y,Math.sin(a)*(j?.25+.55*hash(i,j+20):.1)).addScaledVector(up,.12).normalize(),s=(j?.16+.26*hash(i,j+40):.46)*c.size;
    all.push({p:new V(...c.at).addScaledVector(x,Math.cos(a)*r).addScaledVector(y,Math.sin(a)*r).addScaledVector(n,-.07-(j?.05*c.size:0)),q:q.setFromUnitVectors(up,w).clone(),s:[s*.62,s,s*.62],d:hash(i,j+60)});}});
  const tone=new Float32Array(all.length);all.forEach((e,i)=>tone[i]=e.d);g.setAttribute('tone',new T.InstancedBufferAttribute(tone,1));
  const U={t:{value:0},shine_:{value:new V(...SECRET_LIGHT)}},mat=new T.ShaderMaterial({uniforms:U,vertexShader:'attribute float dice,tone;varying vec3 n,v,o;varying vec2 d;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);v=cameraPosition-w.xyz;o=position;d=vec2(dice,tone);gl_Position=projectionMatrix*viewMatrix*w;}',
    // Clear at its edges, bright in its heart, dark and full of dirt where it grows out of the rock.
    fragmentShader:`uniform float t;uniform vec3 shine_;varying vec3 n,v,o;varying vec2 d;void main(){vec3 V=normalize(v),N=normalize(n);float e=1.-abs(dot(N,V)),h=smoothstep(-.10,.55,o.y),k=.82+.10*sin(t*.9+d.y*17.)+.05*sin(t*2.3+d.y*40.),f=.45+.75*fract(d.x*3.7+d.y*2.3);
      vec3 c=mix(shine_*vec3(.16,.26,.30),shine_*.95,h*f)+vec3(.55,.66,.62)*pow(e,3.)*.5*h+vec3(.75,.95,.88)*smoothstep(.55,1.,h*f)*.35;c=mix(vec3(.030,.026,.020),c,smoothstep(-.06,.16,o.y));gl_FragColor=vec4(pow(c*k,vec3(.85)),1.);}`});
  const mesh=new T.InstancedMesh(g,mat,all.length);all.forEach((e,i)=>mesh.setMatrixAt(i,m.compose(e.p,e.q,new V(...e.s)).premultiply(base)));mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;scene.add(mesh);
  // Their light in the dust of the air: a soft disc round each.
  const hg=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2);hg.index=quad.index;hg.setAttribute('position',quad.attributes.position);hg.setAttribute('spot',new T.InstancedBufferAttribute(new Float32Array(lights.flatMap(l=>[...l.at,l.size])),4));hg.instanceCount=lights.length;
  const halo=new T.Mesh(hg,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute vec4 spot;varying vec2 u;varying float k;void main(){u=position.xy;vec4 e=viewMatrix*modelMatrix*vec4(spot.xyz,1.);k=smoothstep(.3,1.6,-e.z);e.xy+=position.xy*spot.w*1.5;e.z+=.25;gl_Position=projectionMatrix*e;}',fragmentShader:'uniform float t;uniform vec3 shine_;varying vec2 u;varying float k;void main(){float r=length(u);if(r>1.)discard;gl_FragColor=vec4(shine_*pow(1.-r,2.4)*.34*k,1.);}'}));halo.frustumCulled=false;halo.matrixAutoUpdate=false;halo.renderOrder=3;scene.add(halo);
  return {lights,count:all.length,draw(on,fro,t){mesh.visible=halo.visible=on;if(!on)return;U.t.value=t;for(const e of [mesh,halo]){e.matrix.fromArray(fro);e.matrixWorldNeedsUpdate=true;}},drop(){scene.remove(mesh,halo);g.dispose();hg.dispose();mat.dispose();halo.material.dispose();}};
}
// Light falls out of the hole, for as long as the dust hangs in it: a cone of it, out and down. set(k): how much.
function secretRay(scene,P){
  const T=THREE,g=new T.PlaneGeometry(1,1,1,1),U={k:{value:0},t:{value:0},shine_:{value:new T.Vector3(...SECRET_LIGHT)}},all=new T.Group(),mat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float k,t;uniform vec3 shine_;varying vec2 u;void main(){float a=1.-u.y,s=abs(u.x-.5)*2.,w=.55+.45*sin(u.x*23.+t*.35)*sin(u.x*9.-t*.2);gl_FragColor=vec4(mix(shine_,vec3(1.,.95,.80),.35)*k*pow(1.-a,1.6)*(1.-s*s)*smoothstep(0.,.12,a)*(.45+.55*w)*.30,1.);}'});
  // (Sheets fanned round its middle line.)
  for(let i=0;i<5;i++){const e=new T.Mesh(g,mat),a=(i/4*2-1)*.55;e.geometry=g.clone();const p=e.geometry.attributes.position;for(let j=0;j<4;j++){const x=p.getX(j)*2,y=p.getY(j)+.5,far=(1-y)*5.5,w=P.w*.8+far*.20;p.setXYZ(j,x*w,-far*.34+a*P.h*(1+far*.18),-.5+far);}e.frustumCulled=false;e.renderOrder=4;all.add(e);}
  const base=new T.Matrix4().makeBasis(new T.Vector3(...P.side),new T.Vector3(0,1,0),new T.Vector3(...P.out)).setPosition(...P.at);all.matrixAutoUpdate=false;all.visible=false;scene.add(all);
  return {set(k,fro,t){all.visible=k>.01;if(!all.visible)return;U.k.value=k;U.t.value=t;all.matrix.fromArray(fro).multiply(base);all.matrixWorldNeedsUpdate=true;},drop(){scene.remove(all);mat.dispose();}};
}
// Daylight falls in through the cracks of the outer wall: a narrow shaft of it, full of dust, down to the other side. list: [[from, to] ..] in its part's metres; side: along the wall.
function secretBeams(scene,list,side){
  const T=THREE,P=[],U=[],I=[];for(const [a,b] of list)for(const k of [-1,-.33,.33,1]){const n=P.length/3;for(const [q,e,f] of [[a,.06,.78],[b,.30,.95]])for(const s of [1,-1]){P.push(q[0]+side[0]*k*e,q[1]+s*f,q[2]+side[2]*k*e);U.push(s*.5+.5,q===a?0:1);}I.push(n,n+1,n+2,n+1,n+3,n+2);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const u={t:{value:0},shine_:{value:new T.Vector3(...SECRET_DAY)}};
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;varying float far;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);far=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader:'uniform float t;uniform vec3 shine_;varying vec2 u;varying float far;void main(){float s=abs(u.x-.5)*2.,w=.62+.38*sin(u.x*19.+t*.3+u.y*2.)*sin(u.x*7.-t*.17);gl_FragColor=vec4(shine_*(1.-s*s)*(1.-s*.3)*smoothstep(0.,.10,u.y)*pow(1.-u.y,1.25)*w*.30*smoothstep(.25,1.3,far),1.);}'}));
  m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=4;m.visible=false;scene.add(m);
  return {draw(on,fro,t){m.visible=on;if(!on)return;u.t.value=t;m.matrix.fromArray(fro);m.matrixWorldNeedsUpdate=true;},drop(){scene.remove(m);g.dispose();m.material.dispose();}};
}
// Small stones below it. spots: [[x, y, z, size]..] in its part's metres.
function secretStones(scene,spots,light,level){
  if(!spots.length)return {draw(){},drop(){}};const T=THREE,g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,seen=new Map();for(let i=0;i<p.count;i++){const k=[0,1,2].map(j=>p.array[i*3+j].toFixed(2)).join();if(!seen.has(k))seen.set(k,.66+.5*Math.random());const s=seen.get(k);p.setXYZ(i,p.getX(i)*s*1.2,p.getY(i)*s*.8,p.getZ(i)*s);}g.computeVertexNormals();
  const mm=mineMaterial(light,level,{uniforms:{oldGrain:{value:mineGrain()}},vertex:'void main(){vec3 q=(instanceMatrix*vec4(position,1.)).xyz,n=mat3(instanceMatrix)*normal;op=position*.35+instanceMatrix[3].xyz;on=normal;vec4 v=modelMatrix*vec4(q,1.);wp=v.xyz;ey=cameraPosition-wp;wn=mat3(modelMatrix)*normalize(n);gl_Position=projectionMatrix*viewMatrix*v;}',
    paint:`${MINE_GLSL}void paint(out vec3 col,out vec3 N,out float rough,out float ao,out float met,out vec3 glow){vec3 n=normalize(wn);if(dot(n,ey)<0.)n=-n;vec3 w=pow(abs(on)+.01,vec3(4.));w/=w.x+w.y+w.z;vec4 a=gr(op*.9,w),b=gr(op*3.1,w);col=mix(vec3(.050,.034,.021),vec3(.150,.105,.066),a.r*.5+b.r*.5)*(.55+.9*b.a)*${giant_(level)?'1.3':'1.'};N=bent(n,a.r*1.2+b.r*.6,.05);rough=.95;ao=.55+.45*n.y;met=0.;glow=vec3(0.);}`});
  const m=new T.InstancedMesh(g,mm.mat,spots.length),M=new T.Matrix4();spots.forEach(([x,y,z,s],i)=>m.setMatrixAt(i,M.compose(new T.Vector3(x,y+s*.35,z),new T.Quaternion(Math.random()-.5,Math.random()-.5,Math.random()-.5,1).normalize(),new T.Vector3(s,s*.8,s))));m.frustumCulled=false;m.matrixAutoUpdate=false;scene.add(m);
  return {draw(on,fro){m.visible=on;if(on){m.matrix.fromArray(fro);m.matrixWorldNeedsUpdate=true;}},drop(){scene.remove(m);g.dispose();mm.mat.dispose();}};
}
// The box: old boards, an iron band, a rope for a handle, straw, three iron balls. at: its foot, out: which way it looks. draw(on, fro, n): with n bombs in it.
function secretBoxArt(scene,B,light,level){
  const T=THREE,all=new T.Group(),grain={value:mineGrain()},side=[B.out[2],0,-B.out[0]],base=new T.Matrix4().makeBasis(new T.Vector3(...side),new T.Vector3(0,1,0),new T.Vector3(...B.out)).setPosition(...B.at);
  const P=[],N=[],Q=[],I=[],box=(w,h,d,x,y,z,kind,tilt=0,yaw=0)=>{const g=new T.BoxGeometry(w,h,d).rotateZ(tilt).rotateY(yaw).translate(x,y,z),b=P.length/3,die=Math.random();P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)Q.push(kind,die,w>d?0:1,0);for(const i of g.index.array)I.push(b+i);g.dispose();};
  const W=.78,D=.46,H=.30,j=()=>(Math.random()-.5)*.02;
  for(const s of [1,-1]){for(let i=0;i<2;i++){box(W,.135,.028,j(),.085+i*.145,s*D/2,0,j()*.9);box(.028,.135,D-.03,s*W/2,.085+i*.145,j(),0,0,j());}box(.05,H+.03,.05,s*(W/2-.03),H/2+.01,D/2-.035,0);box(.05,H+.03,.05,s*(W/2-.03),H/2+.01,-D/2+.035,0);}
  for(let i=0;i<3;i++)box(W,.022,D/3-.008,0,.022,-D/3+i*D/3,0);for(const y of [.10,.245])for(const s of [1,-1]){box(W+.045,.030,.008,0,y,s*(D/2+.018),1);box(.008,.030,D+.045,s*(W/2+.018),y,0,1);}
  // Straw.
  for(let i=0;i<70;i++)box(.10+.13*Math.random(),.007,.007,(Math.random()-.5)*(W-.16),.055+.05*Math.random(),(Math.random()-.5)*(D-.12),2,(Math.random()-.5)*.5,Math.random()*3);
  const g=new T.BufferGeometry();for(const [k,l,n] of [['position',P,3],['normal',N,3],['q',Q,4]])g.setAttribute(k,new T.Float32BufferAttribute(l,n));g.setIndex(I);
  const mm=mineMaterial(light,level,{uniforms:{oldGrain:grain},vertex:'attribute vec4 q;varying vec4 vQ;void main(){op=position;on=normal;vQ=q;vec4 v=modelMatrix*vec4(position,1.);wp=v.xyz;ey=cameraPosition-wp;wn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*v;}',
    paint:`varying vec4 vQ;${MINE_GLSL}void paint(out vec3 col,out vec3 N,out float rough,out float ao,out float met,out vec3 glow){vec3 n=normalize(wn);if(dot(n,ey)<0.)n=-n;vec3 w=pow(abs(on)+.01,vec3(4.));w/=w.x+w.y+w.z;int kind=int(vQ.x+.5);glow=vec3(0.);met=0.;ao=smoothstep(-.05,.20,op.y)*.6+.4;
      if(kind==0){vec3 s=vQ.z>.5?op.zyx:op;vec4 a=texture2D(oldGrain,vec2(s.x*.5+vQ.y*3.,s.y*6.+vQ.y*7.)),b=texture2D(oldGrain,vec2(s.x*1.3+vQ.y,s.y*17.+s.z*9.));float r=a.r*.55+b.r*.45;col=mix(vec3(.028,.017,.010),vec3(.120,.078,.045),smoothstep(.28,.68,r))*(.7+.6*vQ.y);col=mix(col,vec3(.115,.100,.082),smoothstep(.55,.75,a.g)*.40);rough=.9;N=bent(n,r*1.2,.02);}
      else if(kind==1){vec4 a=gr(op*2.1,w);col=mix(vec3(.030,.028,.028),vec3(.120,.055,.025),smoothstep(.40,.65,a.r));rough=.6;met=.4;N=bent(n,a.r,.02);}
      else{col=vec3(.17,.125,.052)*(.55+.7*vQ.y);rough=.95;N=n;ao*=.8;}}`});
  const m=new T.Mesh(g,mm.mat);m.frustumCulled=false;all.add(m);const balls=[[-.21,.155,.03],[.03,.16,-.05],[.235,.155,.045]].map(([x,y,z],i)=>{const b=bombArt(.115);b.group.position.set(x,y,z);b.group.rotation.set(.35*(i-1),i*2.1,.25*(1-i));b.set(-1);all.add(b.group);return b;});
  all.matrixAutoUpdate=false;scene.add(all);let bump=0;
  return {bump(){bump=1;},draw(on,fro,n,dt=0){all.visible=on;if(!on)return;bump=Math.max(0,bump-dt*3);all.matrix.fromArray(fro).multiply(base);all.matrixWorldNeedsUpdate=true;balls.forEach((b,i)=>{b.group.visible=i<n;b.group.position.y=.155+.05*Math.sin(Math.min(1,bump)*3.14)*(i===1?1:.5);});},drop(){scene.remove(all);g.dispose();mm.mat.dispose();}};
}
