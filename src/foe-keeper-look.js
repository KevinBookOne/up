'use strict';
// HOW THE LEDGE KEEPER LOOKS (foe-keeper.js; his body: foe-keeper-form.js, his movement: foe-keeper-moves.js): old dark stone, washed out by rain, moss where water stands, rusty iron that is bright only where it rubs; deep in his helmet two dull embers: they glow up as he wakes. One picture call for each of him.
const keeperPaint=`varying vec3 vP,vN,vW,vH;varying float vB;uniform float wake,clock;
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float f3(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*9.1)*.08;}
  void keeperLook(vec3 N,out vec3 c,out vec3 bump,out float rough,out float ao,out float glow){
    vec3 q=vP*7.+vB*13.7;float a=f3(q),b=f3(q*3.7+5.),g=n3(q*21.),e=vH.z;ao=vH.y;glow=0.;
    vec2 k=vec2(.012,0.);vec3 w=vP*46.+vB*9.;float m=n3(w)+.6*n3(w*2.3);bump=vec3(n3(w+vec3(.6,0,0))+.6*n3(w*2.3+vec3(.6,0,0))-m,n3(w+vec3(0,.6,0))+.6*n3(w*2.3+vec3(0,.6,0))-m,n3(w+vec3(0,0,.6))+.6*n3(w*2.3+vec3(0,0,.6))-m)*.34;
    if(vH.x<.5){
      c=mix(vec3(.052,.049,.045),vec3(.128,.118,.103),smoothstep(.25,.75,a));c=mix(c,vec3(.098,.076,.056),smoothstep(.52,.75,b)*.45);
      // (Rain washed streaks down him; pits; edges worn pale; cracks and corners dark.)
      float run=n3(vec3(vP.x*26.+vB,vP.y*2.2,vP.z*26.));c*=1.-.42*smoothstep(.50,.80,run)*(1.-abs(N.y));c*=1.-.45*smoothstep(.70,.86,g);c=mix(c,vec3(.225,.208,.182),smoothstep(.12,.70,e)*.60*(.4+.8*b));c*=1.-.62*smoothstep(.05,.60,-e);
      // (Lichen in pale rings, moss where water stands.)
      float l=smoothstep(.62,.70,f3(q*1.7+31.));c=mix(c,vec3(.175,.184,.142),l*.50);float moss=smoothstep(.30,.75,N.y+.55*(a-.5)+.20*(1.-ao))*smoothstep(.40,.58,b+.14*N.y);c=mix(c,mix(vec3(.030,.044,.014),vec3(.078,.090,.027),g),moss*.82);bump*=1.+moss;rough=.96;}
    else if(vH.x<1.5){
      float r=smoothstep(.34,.62,a*.6+b*.45);c=mix(vec3(.040,.038,.037),vec3(.120,.050,.021),r);c=mix(c,vec3(.180,.082,.031),smoothstep(.62,.80,b)*.6);c=mix(c,vec3(.20,.195,.19),smoothstep(.20,.75,e)*.65*(1.-.6*r));c*=1.-.5*smoothstep(.1,.6,-e);bump*=1.-.4*(1.-r);rough=mix(.42,.94,r);}
    else{c=vec3(.03,.015,.008);bump*=0.;rough=.6;glow=wake*(.62+.14*sin(clock*2.3+vP.x*9.));}
    // (No sun gets into cracks, under his arms, least of all into the hollows of his helmet.)
    c*=mix(vB>1.5&&vB<2.5?.10:.40,1.,smoothstep(.30,.95,ao));
  }`;
function keeperLook(scene,level,b){
  const T=THREE,light=levelLight(level),moves=keeperMoves(),M=keeperForm.solid();let geo=keeperLook.geo;
  if(!geo){geo=keeperLook.geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(M.pos,3));geo.setAttribute('normal',new T.BufferAttribute(M.nor,3));geo.setAttribute('how',new T.BufferAttribute(M.how,3));geo.setAttribute('bone',new T.BufferAttribute(M.bone,1));geo.setIndex(new T.BufferAttribute(M.idx,1));}
  const own={bones:{value:Array.from({length:keeperForm.BONES},()=>new T.Matrix4())},wake:{value:0},clock:{value:0}},U={...light.U,...own};
  const vert=`attribute vec3 how;attribute float bone;uniform mat4 bones[${keeperForm.BONES}];varying vec3 vP,vN,vW,vH;varying float vB;void main(){mat4 B=bones[int(bone+.5)];vP=position;vH=how;vB=bone;vec4 w=modelMatrix*B*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*(mat3(B)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const mat=new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader:light.glsl+keeperPaint+`void main(){vec3 N=normalize(vN),c,bump;float rough,ao,glow;keeperLook(N,c,bump,rough,ao,glow);vec3 n=normalize(N+(bump-N*dot(bump,N)));vec3 v=normalize(cameraPosition-vW);gl_FragColor=vec4(lit(vW,n,v,c,rough,ao)+vec3(1.,.42,.12)*glow,1.);}`,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,mat),group=new T.Group();group.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.name='ledge keeper';group.add(mesh);scene.add(group);let shadow=null;if(light.cast)shadow=light.cast(mesh,vert,U,group);
  const place=new T.Matrix4().makeBasis(new T.Vector3(...b.X),new T.Vector3(0,1,0),new T.Vector3(...b.Z)).setPosition(...b.at);let still=0,shown=false;group.visible=false;
  return {mesh,moves,
    begin(){moves.first=true;still=0;},tell(){still=0;},gone(){scene.remove(group);mat.dispose();},
    view(camera,dt,part,on){
      const S=b.S;if(!S||S.gone||!on||b.part&&!part){group.visible=false;return;}group.visible=true;if(part&&part.back)group.matrix.multiplyMatrices(part.back,place);else group.matrix.copy(place);group.matrixWorldNeedsUpdate=true;light.tick('keeper',dt);light.step();
      // (At his ease nothing moves: nothing is worked out.)
      if(S.st==='stands'){still+=dt;if(still>2.5&&!moves.first)return;}else still=0;
      moves.step(S,dt);own.clock.value+=dt;own.wake.value=moves.wake;for(let i=0;i<own.bones.value.length;i++)own.bones.value[i].fromArray(moves.bones,i*16);
    }};
}
