'use strict';
// HOW THE LEDGE KEEPER LOOKS (foe-keeper.js; his body: foe-keeper-form.js, his movement: foe-keeper-moves.js): old dark stone, washed out by rain, moss where water stands, rusty iron that is bright only where it rubs; deep in his helmet two dull embers: they glow up before he comes and blaze while he is open. A shot into his back splits it. Two picture calls for each of him: he with his shield, and the hollow he stands in.
// Closed, his shield IS the wall: one sees the rock itself, with a thin broken seam and a worn sign in it (keeperHollow). As he breaks loose the shield takes over, painted with the very rock it stood in (keeperRock), then that crust falls off its iron.
const keeperPaint=`varying vec3 vP,vN,vW,vH;varying float vB;uniform float wake,clock,crust,cut;uniform vec2 split;uniform sampler2D wall;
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
    // (His back splits where a shot goes in: split.x: how many cracks, split.y: how hot the last one still is.)
    if(vB>.5&&vB<1.5&&vP.z<.02&&split.x>.01){float s=0.;for(int i=0;i<4;i++){float j=float(i),o=clamp(split.x-j,0.,1.);if(o<=0.)break;float t=.6+j*2.1;vec2 n=vec2(cos(t),sin(t));float d=abs(dot(vP.xy-vec2(.07*sin(j*5.+1.),.06+.05*cos(j*3.)),n)+.10*(n3(vec3(vP.xy*9.,j))-.5)+.03*(n3(vec3(vP.xy*31.,j))-.5)),l=abs(dot(vP.xy,vec2(-n.y,n.x)))/(.10+.34*o);s=max(s,(1.-smoothstep(.004,.020*(1.2-l),d))*step(l,1.));}
      c*=1.-.93*s;glow+=s*split.y*1.1;}
    if(vH.x<.5){}else if(vH.x<1.5){
      float r=smoothstep(.34,.62,a*.6+b*.45);c=mix(vec3(.040,.038,.037),vec3(.120,.050,.021),r);c=mix(c,vec3(.180,.082,.031),smoothstep(.62,.80,b)*.6);c=mix(c,vec3(.20,.195,.19),smoothstep(.20,.75,e)*.65*(1.-.6*r));c*=1.-.5*smoothstep(.1,.6,-e);bump*=1.-.4*(1.-r);rough=mix(.42,.94,r);}
    else{c=vec3(.03,.015,.008);bump*=0.;rough=.6;glow=wake*(.62+.14*sin(clock*2.3+vP.x*9.));}
    // (His shield was cut from the rock he stands in: its colour, its cracks; cut: that rock is known (keeperRock), else one like it. Over its iron too, as long as he hides: crust.)
    if(vB>12.5&&vP.z>-.03&&vH.x<1.5){vec3 r;if(cut>.5){vec3 t=texture2D(wall,vec2(.5+vP.x*${(keeperRules.SIZE/2.1).toFixed(4)},vP.y*${(keeperRules.SIZE/3.42).toFixed(4)})).rgb;r=t*t;}
      else{r=mix(vec3(.085,.048,.027),vec3(.255,.160,.088),smoothstep(.28,.72,a*.6+b*.4));r=mix(r,vec3(.32,.225,.135),smoothstep(.55,.8,b)*.5);r*=1.-.5*smoothstep(.66,.84,g);r=mix(r,vec3(.070,.085,.025),smoothstep(.60,.72,f3(q*.6+11.))*.45);float k=abs(n3(vP*vec3(3.1,4.3,1.)+4.)-.5);r*=1.-.55*(1.-smoothstep(.0,.022,k));}
      float on=vH.x<.5?mix(.80,1.,crust):smoothstep(.0,.18,crust*1.2-n3(vP*11.)),low=1.-(vH.x<.5?.62:.30)*smoothstep(.05,.60,-e);c=mix(c,r*low,on);rough=mix(rough,.97,on);bump*=1.-.5*on;ao=mix(ao,1.,.5*on*crust);}
    // (No sun gets into cracks, under his arms, least of all into the hollows of his helmet.)
    c*=mix(vB>1.5&&vB<2.5?.10:.40,1.,smoothstep(.30,.95,ao));
  }`;
// THE HOLLOW he stands in, its mouth as his shield is, a little wider: that dark seam is what one can find. A skin over the rock; in it one looks into a hole (worked out per pixel: where the line of sight meets its walls). As he stirs, light from his eyes falls into it: one sees it in the seam.
function keeperHollow(light,group,b){
  const T=THREE,{max,min}=Math,R=keeperRules,W=21,V=31,STEP=.115,own={shut:{value:1},eye:{value:new T.Vector3()},base:{value:0},skin:{value:0},glow:{value:0},to:{value:group.matrix}},pos=new Float32Array(W*V*3),geo=new T.BufferGeometry(),idx=[];for(let j=0;j<V-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i;idx.push(a,a+1,a+W,a+1,a+W+1,a+W);}geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(idx);
  const mat=new T.ShaderMaterial({uniforms:{...light.U,...own},side:T.DoubleSide,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:`varying vec3 vQ;void main(){vQ=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
    fragmentShader:light.glsl+`varying vec3 vQ;uniform vec3 eye;uniform float base,skin,glow,shut;uniform mat4 to;
    float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){const vec3 B=vec3(${(R.WIDTH+.06).toFixed(3)},${(R.HIGH+.07).toFixed(3)},1.45);float y=vQ.y-base,X=abs(vQ.x),u=max(0.,1.-(y+.10)/${(R.WAIST+.10).toFixed(3)}),w=B.x*(1.-pow(u,1.9)),e=max((X-w)*(u>0.?1./length(vec2(1.,.93*pow(u,.9))):1.),y-B.y+.20*abs(sin(3.1416*min(X,${R.WIDTH.toFixed(3)})/${R.WIDTH.toFixed(3)})))+.055*(n3(vec3(vQ.xy*4.3,1.))-.5)+.03*(n3(vec3(vQ.xy*13.,4.))-.5);if(e>0.)discard;
      // (Shut: the rock itself, and what gives him away: a thin seam, here and there lost, and the worn sign of the watch.)
      if(shut>.5){vec2 b=vec2(vQ.x,y)/${keeperRules.SIZE.toFixed(2)};float v=b.y-1.26,r=min(abs(length(vec2(b.x,v))-.30)-.020,max(abs(b.x)-.017,abs(v)-.46));for(int i=-1;i<2;i++)r=min(r,max(abs(b.x-.15*float(i))-.016,abs(v+.64)-.085));r+=.020*(n3(vec3(b*19.,2.))-.5);
        float worn=smoothstep(.30,.62,n3(vec3(b*5.3,6.))),seam=smoothstep(-.046,-.034,e)*(1.-smoothstep(-.022,-.010,e)),lost=.30+.70*smoothstep(.34,.58,n3(vec3(vQ.xy*2.3,9.))),A=max(seam*lost*.85,(1.-smoothstep(-.012,.012,r))*(.22+.43*worn)),hot=glow*smoothstep(-.10,-.028,e);A=max(A,min(1.,hot*.9));if(A<.02)discard;
        gl_FragColor=vec4(vec3(.085,.048,.030)+vec3(1.,.40,.11)*hot,A);return;}
      // (From its mouth on to the wall the line of sight meets first: sides, roof, floor, back.)
      vec3 d=normalize(vQ-eye),p=vec3(clamp(vQ.x,-B.x+.002,B.x-.002),clamp(y,.002,B.y-.002),0.),q=vec3((d.x>0.?B.x-p.x:-B.x-p.x)/(abs(d.x)<1e-4?1e-4:d.x),(d.y>0.?B.y-p.y:-p.y)/(abs(d.y)<1e-4?1e-4:d.y),d.z<-1e-3?-B.z/d.z:1e3);float t=min(q.x,min(q.y,q.z));t=max(t,0.);vec3 H=vQ+d*t,g=t==q.x?vec3(-sign(d.x),0.,0.):t==q.y?vec3(0.,-sign(d.y),0.):vec3(0.,0.,1.);
      float deep=max(0.,vQ.z-H.z),s=n3(H*5.)*.6+n3(H*14.)*.4;g=normalize(g+.75*(vec3(n3(H*7.+3.),n3(H*7.+9.),n3(H*7.+17.))-.5));vec3 c=mix(vec3(.050,.045,.040),vec3(.115,.102,.088),s)*mix(.45,.10,min(1.,deep*1.1));mat3 m=mat3(to);
      gl_FragColor=vec4(lit((to*vec4(H,1.)).xyz,normalize(m*g),normalize(m*-d),c,.97,(.16*exp(-deep*3.5)+.012)*smoothstep(.0,-.10,e)+.03)+vec3(1.,.40,.11)*glow*(.35+.65*s)*exp(-pow((y-2.1)*.55,2.))*(.35+.65*exp(-deep*1.3)),1.);}`}),mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.name='his hollow';group.add(mesh);
  const inv=new T.Matrix4();let st=null,todo=0;
  return {begin(){st=null;todo=0;mesh.visible=false;},gone(){mat.dispose();geo.dispose();},
    felt:()=>todo>=W*V,
    view(camera,dt,S,shut){
      own.shut.value=shut?1:0;mat.depthWrite=!shut;if(st!==S){st=S;todo=0;own.base.value=S.y;own.skin.value=S.skin;}
      // (The skin of the rock is felt out a little in each picture: else it would be all at once.)
      if(todo<W*V){for(let n=0;n<36&&todo<W*V;n++,todo++){const x=(todo%W-(W-1)/2)*STEP,y=(todo/W|0)*STEP,z=S.face(x,max(.12,y));pos[todo*3]=x;pos[todo*3+1]=S.y+y;pos[todo*3+2]=(Number.isFinite(z)?max(S.skin-.6,min(S.skin+.35,z)):S.skin)+.045;}geo.getAttribute('position').needsUpdate=true;}
      mesh.visible=todo>=W*V;if(mesh.visible)own.eye.value.copy(camera.position).applyMatrix4(inv.copy(group.matrix).invert());
      const g=R.inside(S)?S.st==='sign'?.5+1.1*min(1,S.t/S.signs):S.st==='hides'?S.stir*S.stir*.30*(.6+.4*Math.sin(S.clock*2.1)):.2:0;own.glow.value+=(g-own.glow.value)*min(1,dt*9);}};
}
// THE ROCK HE WAS CUT FROM: once, before he is ever seen, a picture of the wall just there, as the game itself draws it; from it, turned back through the light of the place, the colour of the stone: so his shield is that piece of wall, cracks, moss and all, wherever he stands, and is lit like any stone when he carries it out. Where that cannot be had (false), his own paint does.
function keeperRock(light,group,own){
  const T=THREE,W=2.1,H=3.42,X=512,Y=832;let to=null;
  return {done:false,begin(){this.done=false;own.cut.value=0;},gone(){if(to)to.dispose();to=null;},
    take(scene,S){this.done=true;const r=typeof game!=='undefined'&&game&&game.renderer;if(!r||!r.readRenderTargetPixels)return false;
      const shot=new T.WebGLRenderTarget(X,Y),cam=new T.OrthographicCamera(-W/2,W/2,H,0,.02,2.6),was=r.getRenderTarget(),auto=r.autoClear,px=new Uint8Array(64);cam.matrixAutoUpdate=cam.matrixWorldAutoUpdate=false;cam.matrixWorld.copy(group.matrix).multiply(new T.Matrix4().makeTranslation(S.door[0],S.y,S.skin+.9));cam.matrix.copy(cam.matrixWorld);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      to=to||new T.WebGLRenderTarget(X,Y,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:4});let ok=false;
      try{r.autoClear=true;r.setRenderTarget(shot);r.render(scene,cam);r.readRenderTargetPixels(shot,X/2-2,Y/2-2,4,4,px);ok=px.reduce((a,v,i)=>a+(i%4<3?v:0),0)>48*6;
        if(ok){const m=new T.ShaderMaterial({uniforms:{...light.U,shot:{value:shot.texture},to:{value:group.matrix},at:{value:new T.Vector3(S.door[0],S.y,S.skin+.02)}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
            fragmentShader:light.glsl+`varying vec2 vU;uniform sampler2D shot;uniform mat4 to;uniform vec3 at;void main(){vec3 k=max(texture2D(shot,vU).rgb,vec3(.006)),p=(to*vec4(at.x+(vU.x-.5)*${W.toFixed(2)},at.y+vU.y*${H.toFixed(2)},at.z,1.)).xyz,N=normalize(mat3(to)*vec3(0.,0.,1.)),a=vec3(.2);for(int i=0;i<7;i++)a=clamp(a*pow(k/max(lit(p,N,N,a,.97,1.),vec3(.006)),vec3(1.3)),vec3(.004),vec3(.95));gl_FragColor=vec4(sqrt(a),1.);}`}),q=new T.Mesh(new T.PlaneGeometry(2,2),m),s=new T.Scene();q.frustumCulled=false;s.add(q);r.setRenderTarget(to);r.render(s,cam);m.dispose();q.geometry.dispose();}}
      finally{r.setRenderTarget(was);r.autoClear=auto;shot.dispose();}
      own.wall.value=ok?to.texture:null;own.cut.value=ok?1:0;return ok;}};
}
function keeperLook(scene,level,b){
  const T=THREE,light=levelLight(level),moves=keeperMoves(),M=keeperForm.solid();let geo=keeperLook.geo;
  if(!geo){geo=keeperLook.geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(M.pos,3));geo.setAttribute('normal',new T.BufferAttribute(M.nor,3));geo.setAttribute('how',new T.BufferAttribute(M.how,3));geo.setAttribute('bone',new T.BufferAttribute(M.bone,1));geo.setIndex(new T.BufferAttribute(M.idx,1));}
  const own={bones:{value:Array.from({length:keeperForm.BONES},()=>new T.Matrix4())},wake:{value:0},clock:{value:0},split:{value:new T.Vector2()},crust:{value:1},cut:{value:0},wall:{value:null},pull:{value:0},nBack:{value:new T.Matrix4()},nEye:{value:new T.Vector3()},nRim:{value:new T.Vector2()}},U={...light.U,...own};
  // pull: behind the skin of the rock he is drawn as so much nearer (m, only for what hides what), and seen through the mouth of his niche alone.
  const vertex=(n,niche)=>`${niche?'uniform float pull;':''}attribute vec3 how;attribute float bone;uniform mat4 bones[${n}];varying vec3 vP,vN,vW,vH;varying float vB;void main(){mat4 B=bones[int(bone+.5)];vP=position;vH=how;vB=bone;vec4 w=modelMatrix*B*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*(mat3(B)*normal);${niche?'vec4 v=viewMatrix*w;gl_Position=projectionMatrix*v;if(pull>.001){vec4 q=projectionMatrix*vec4(v.xyz*(1.-min(.8,pull/max(.01,length(v.xyz)))),1.);gl_Position.z=q.z/q.w*gl_Position.w;}':'gl_Position=projectionMatrix*viewMatrix*w;'}}`,vert=vertex(keeperForm.BONES);
  let frag;const mat=new T.ShaderMaterial({uniforms:U,vertexShader:vertex(keeperForm.BONES,true),fragmentShader:frag=light.glsl+keeperPaint+`uniform float pull;uniform mat4 nBack;uniform vec3 nEye;uniform vec2 nRim;void main(){if(pull>.001){vec3 P=(nBack*vec4(vW,1.)).xyz;if(P.z<nRim.y+.04){vec3 D=P-nEye;vec2 m=nEye.xy+D.xy*((nRim.y+.04-nEye.z)/D.z);m.y-=nRim.x;float X=abs(m.x),u=max(0.,1.-(m.y+.10)/${(keeperRules.WAIST+.10).toFixed(3)});if(X>${(keeperRules.WIDTH+.03).toFixed(3)}*(1.-pow(u,1.9))||m.y>${(keeperRules.HIGH+.04).toFixed(3)}-.20*abs(sin(3.1416*min(X,${keeperRules.WIDTH.toFixed(3)})/${keeperRules.WIDTH.toFixed(3)})))discard;}}vec3 N=normalize(vN),c,bump;float rough,ao,glow;keeperLook(N,c,bump,rough,ao,glow);vec3 n=normalize(N+(bump-N*dot(bump,N)));vec3 v=normalize(cameraPosition-vW);gl_FragColor=vec4(lit(vW,n,v,c,rough,ao)+vec3(1.,.42,.12)*glow,1.);}`,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,mat),group=new T.Group();group.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.name='ledge keeper';group.add(mesh);scene.add(group);let shadow=null;if(light.cast)shadow=light.cast(mesh,vert,U,{get matrix(){return group.matrix;},get visible(){return group.visible&&mesh.visible;}});
  const cover=keeperHollow(light,group,b),place=new T.Matrix4().makeBasis(new T.Vector3(...b.X),new T.Vector3(0,1,0),new T.Vector3(...b.Z)).setPosition(...b.at);let hot=0,cracks=0;group.visible=false;const rock=keeperRock(light,group,own);
  return {mesh,moves,
    begin(){moves.first=true;hot=cracks=0;own.crust.value=1;rock.begin();cover.begin();},tell(v){if(v.type==='push'&&v.back){cracks=Math.min(4,cracks+1);hot=1;}if(v.type==='hides')cracks=0;},gone(){scene.remove(group);mat.dispose();cover.gone();rock.gone();},
    view(camera,dt,part,on){
      const S=b.S;if(!S||!on||b.part&&!part){group.visible=false;return;}group.visible=true;if(part&&part.back)group.matrix.multiplyMatrices(part.back,place);else group.matrix.copy(place);group.matrixWorldNeedsUpdate=true;light.tick('keeper',dt);light.step();
      const C=own.crust,home=S.st==='hides'&&!S.found;C.value=Math.max(0,Math.min(1,C.value+(home?dt/1.2:S.st==='sign'?-dt*.25:S.st==='enters'?0:-dt/.30)));const shut=home&&C.value>=1;
      cover.view(camera,dt,S,shut);if(shut&&!rock.done&&cover.felt()){group.visible=false;rock.take(scene,S);group.visible=true;}mesh.visible=!S.gone&&!shut;if(S.gone||shut){if(shut)moves.step(S,dt);return;}
      hot*=Math.exp(-dt*2.2);own.split.value.set(own.split.value.x+(cracks-own.split.value.x)*Math.min(1,dt*22),hot);
      {const k=S.skin+1-S.z;own.pull.value=S.st!=='falls'&&k>0&&Math.abs(S.x)<1.2?Math.min(3,k*1.5):0;if(own.pull.value){own.nBack.value.copy(group.matrix).invert();own.nEye.value.copy(camera.position).applyMatrix4(own.nBack.value);own.nRim.value.set(S.y,S.skin);}}
      moves.step(S,dt);own.clock.value+=dt;own.wake.value=moves.wake;for(let i=0;i<own.bones.value.length;i++)own.bones.value[i].fromArray(moves.bones,i*16);
    }};
}
