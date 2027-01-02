'use strict';
const shaders = (() => {
  const stoneMap=uri=>{
    const tex=new THREE.TextureLoader().load(uri);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.anisotropy=4;
    return {value:tex};
  };
  const uniforms = {
    colorMap:stoneMap(rock_diff), surfaceMap:stoneMap(rock_arm), rockNormal:stoneMap(rock_nor_gl),
    t:{value:0}, tiles:{value:world.map}, pixelScale:{value:1}, fine:{value:1},
    // Light thrown up onto models and weapons from below, and the haze they fade into with distance:
    // the Caldera's lava; a level may set its own.
    partBounce:{value:new THREE.Vector3(1,.225,.047)}, partHaze:{value:new THREE.Vector3(.78,.13,.045)},
    // NIGHT: the light on the hands and what they hold (plain-night.js; 1: as ever).
    handLight:{value:new THREE.Vector3(1,1,1)},
    // Where the sky is, seen from you (what shines in the pickaxes' steel: pick-look.js).
    handUp:{value:new THREE.Vector3(0,1,0)},
    // How far the world is, for what is in the rock (pick-look.js); set by composite.
    rockDepth:{value:null}, rockRange:{value:new THREE.Vector2(.1,1000)}
  };
  const vert = `
    attribute vec4 props;
    varying vec3 p;
    varying vec4 data;
    void main(){
      p=position;
      data=props;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }
  `;
  const shared = `
    varying vec3 p;
    varying vec4 data;
    uniform sampler2D tiles;
    uniform float t;
    vec4 tex(vec2 uv){ return texture2D(tiles,uv); }
    float sat(float v){return clamp(v,0.,1.);}
    vec3 haze(vec3 col){
      float d=length(cameraPosition-p);
      float low=exp(-max(0.,p.y)*.23);
      float f=1.-exp(-d*(.019+.012*low)*smoothstep(0.,25.,d));
      vec3 fog=mix(vec3(.188,.083,.076),vec3(.81,.19,.054),low);
      return mix(col,fog,f);
    }
    vec3 magma(float heat){
      vec3 c=mix(vec3(.089,.042,.026),vec3(.74,.035,.003),smoothstep(.05,.4,heat));
      c=mix(c,vec3(1.28,.24,.009),smoothstep(.33,.57,heat));
      c=mix(c,vec3(1.4,.58,.064),smoothstep(.55,.84,heat));
      return mix(c,vec3(1.35,1.,.53),smoothstep(.8,1.12,heat));
    }
  `;
  const stone = `
    // Blend scanned rock in three projection planes, including tangent-space normals.
    uniform sampler2D colorMap, surfaceMap, rockNormal;
    vec3 sampleRock(sampler2D map,vec3 q,vec3 w){
      return texture2D(map,q.zy).rgb*w.x+texture2D(map,q.xz).rgb*w.y+texture2D(map,q.xy).rgb*w.z;
    }
    vec4 triplanar(vec3 q,vec3 n){
      vec3 w=pow(abs(n),vec3(5.));
      w/=max(.0001,dot(w,vec3(1.)));
      return tex(q.zy)*w.x+tex(q.xz)*w.y+tex(q.xy)*w.z;
    }
    void main(){
      vec3 eye=normalize(cameraPosition-p);
      vec3 dx=dFdx(p),dy=dFdy(p);
      vec3 n=normalize(cross(dx,dy));
      vec3 q=p*vec3(.132,.213,.132);
      q+=texture2D(tiles,(p.xz+p.y*.31)*.095).rga*.14;
      vec4 rough=triplanar(q,n);
      vec4 grain=triplanar(q*4.85,n);
      vec3 weights=pow(abs(n),vec3(6.));
      weights/=dot(weights,vec3(1.));
      vec3 uv3=p*.276+rough.rga*.056;
      vec3 albedo=sampleRock(colorMap,uv3,weights);
      vec3 surface=sampleRock(surfaceMap,uv3,weights);
      vec2 rx=texture2D(rockNormal,uv3.zy).xy-.5;
      vec2 ry=texture2D(rockNormal,uv3.xz).xy-.5;
      vec2 rz=texture2D(rockNormal,uv3.xy).xy-.5;
      vec3 detail=vec3(0.,rx.y,rx.x)*weights.x+vec3(ry.x,0.,ry.y)*weights.y+vec3(rz,0.)*weights.z;
      vec3 N=normalize(n+detail*2.5);
      float ao=(.47+.44*rough.g+.32*grain.r)*data.y*surface.r;
      float cracks=1.-smoothstep(.26,.7,surface.r);
      float up=max(0.,N.y);
      albedo=mix(albedo,vec3(albedo.g),.74)*vec3(1.24,1.32,1.42);
      vec3 key=normalize(vec3(-.48,.67,-.34));
      float cold=max(dot(key,N),0.);
      vec3 base=albedo*(vec3(.20,.145,.175)+vec3(.49,.53,.68)*cold+vec3(.15,.12,.135)*up);
      float fres=pow(1.-abs(dot(eye,N)),3.);
      float spec=pow(max(0.,dot(reflect(-eye,N),key)),13.);
      base+=vec3(.32,.30,.27)*((spec*.92+fres*.44)*(1.18-surface.g))*up;
      float fire=exp(-max(p.y,0.)*.49);
      float edge=exp(-max(0.,data.x)*1.8);
      float flicker=.85+.25*tex(p.xz*.12+vec2(t*.043,0.)).r;
      float facing=.55-.45*N.y;
      float bounce=fire*(.1+2.55*facing)*(.32+.68*edge)*flicker;
      bounce+=.14*(1.-up)*(.6+.6*rough.g);
      base+=vec3(.71,.136,.024)*bounce*(.24+.48*grain.r+fres*.78+albedo.r*1.45);
      base*=ao;
      base+=vec3(.69,.08,.006)*cracks*edge*sat(1.2-p.y*.68)*smoothstep(.37,.7,grain.g);
      #ifdef PILLAR
        // Intersecting streams turn around the neck and diverge at the flared roots.
        float a=data.z,v=data.w,osc=v*7.6;
        float e=(rough.g-.5)*.22+(grain.r-.5)*.09+(albedo.r-.23)*.22;
        float f1=abs(sin(a-.49*cos(osc+.17)-.105*sin(osc*2.4)+e));
        float f2=abs(sin(a+.48*cos(osc+.55)+.12*sin(osc*2.8)+e));
        float f3=abs(sin(a*2.-.63*sin(osc*1.8)+1.3+e));
        float dist=min(f1-.094,min(f2-.047,f3*.42-.023));
        float w=dist-e*.44+.034*(1.-surface.r);
        if(data.x>.5)w=(abs(a)-.69)*.75+e*2.;
        vec2 uv=vec2(a*.63,p.y*.10+t*.28);
        vec4 ripples=tex(uv+rough.r*.032);
        float stream=.54+.48*(ripples.g-.38)+.22*(tex(uv*vec2(4.4,2.1)).r-.4);
        stream+=.18*smoothstep(.01,.105,-w);
        stream+=.32*(tex(uv*vec2(4.,.58)+.049*ripples.g).g-.47);
        if(data.x>.5)stream+=.34*(ripples.r-.6)+.11*sin(a*13.+ripples.g*3.);
        else stream+=.16+.49*(tex(uv*vec2(7.,3.)).r-.5);
        vec3 lava=magma(stream);
        float glow=exp(-max(w,0.)*7.);
        base+=vec3(.85,.094,.009)*glow*(.11+rough.g*.28+albedo.g*1.4)*surface.r;
        base+=vec3(.75,.085,0.)*exp(-max(w,0.)*28.)*surface.r;
        base=mix(base,lava,1.-smoothstep(-.015,.012,w));
      #endif
      gl_FragColor=vec4(haze(base),1.);
    }
  `;
  const lake = `
    void main(){
      vec2 q=p.xz*.086;
      vec2 drift=vec2(.016,.011)*t;
      vec2 twist=tex(q*.62+drift*.4).rg-.5;
      vec4 a=tex(q+twist*.35+drift);
      vec4 b=tex(q*2.3+twist*.58-drift);
      vec4 c=tex(q*9.+twist*.6+drift.yx);
      vec4 d=tex(q*25.+twist-drift);
      float h=.59+.49*(a.r-.5)+.26*(b.g-.5)+.19*(c.r-.5)+.14*(d.g-.5);
      h+=.28*(1.-smoothstep(0.,.28,a.b))+.16*(1.-smoothstep(0.,.18,b.b));
      float crust=smoothstep(.41,.56,a.g*.54+b.r*.35+c.r*.11+.14*(a.b-.3));
      h-=crust*(.39+.18*c.g);
      vec3 lava=magma(h)+vec3(.09,.016,.001)*crust;
      lava+=vec3(1.,.24,.017)*smoothstep(.71,.87,d.r)*.47;
      gl_FragColor=vec4(haze(lava),1.);
    }
  `;
  const dustVert=`
    attribute vec4 props;
    uniform float t, pixelScale, fine;
    varying float life;
    varying float heat;
    void main(){
      float u=fract(props.x+t*props.y);
      heat=props.z;
      life=sin(u*3.14159)*(.78+.22*sin(props.x*251.+t*4.));
      vec3 p=position;
      p.y+=u*props.w;
      p.x+=u*(sin(t*1.1+props.x*30.)+.75);
      p.z+=u*cos(t*.82+props.x*71.);
      vec4 v=viewMatrix*vec4(p,1.);
      life*=1.-smoothstep(12.,38.,-v.z);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(pixelScale*(1.+heat*3.)/max(1.,-v.z),fine,14.*fine);
    }
  `;
  const dustFrag=`
    varying float life,heat;
    void main(){
      vec2 uv=gl_PointCoord-.5;
      float r=length(uv*vec2(1.14,.76));
      float opacity=life*(1.-smoothstep(.0,.47,r));
      gl_FragColor=vec4(mix(vec3(.96,.14,.002),vec3(1.,.74,.22),heat*heat),opacity);
    }
  `;
  // Mip levels of the rendered scene provide progressively wider haloes.
  const post = `
    uniform sampler2D frame,depth,front;
    uniform float t,fine;
    uniform vec2 range;
    uniform vec3 handLight;// NIGHT
    varying vec2 vUv;
    // Metres to what is seen there.
    float away(ivec2 q){float z=texelFetch(depth,q,0).r*2.-1.;return 2.*range.x*range.y/(range.y+range.x-z*(range.y-range.x));}
    // A big pixel, n small ones wide from a on: what its middle one shows, evened out over all of them that lie as far off, so that
    // a thin crack is a fainter line and not dashes; what lies before or behind it does not mix in.
    vec3 block(ivec2 a,int n,float d){
      vec3 c=vec3(0.);float w=0.;
      for(int y=0;y<n;y++)for(int x=0;x<n;x++){ivec2 q=a+ivec2(x,y);if(abs(away(q)-d)<.05+.04*d){c+=texelFetch(frame,q,0).rgb;w++;}}
      return w>0.?c/w:texelFetch(frame,a+n/2,0).rgb;
    }
    // The world: big pixels near, finer ones farther off (picture.js).
    vec3 world(ivec2 q){
      int k=int(fine+.5);if(k<2)return texelFetch(frame,q,0).rgb;
      ivec2 a=q/k*k;float d=away(a+k/2);
      if(d<(k>3?${pictureRules.NEAR.toFixed(1)}:${pictureRules.STEP.toFixed(1)}))return block(a,k,d);
      if(k>3){a=q/(k/2)*(k/2);d=away(a+k/4);if(d<${pictureRules.MID.toFixed(1)})return block(a,k/2,d);}
      return texelFetch(frame,q,0).rgb;
    }
    vec3 glow(vec2 uv,float level){
      vec3 c=textureLod(frame,uv,level).rgb;
      #ifdef LUMA
        return c*smoothstep(.5,1.,max(c.r,c.g));
      #else
        return c*smoothstep(.38,.98,c.r);
      #endif
    }
    void main(){
      vec2 uv=vUv;
      vec3 c=world(ivec2(gl_FragCoord.xy));vec4 hand=texture2D(front,uv);
      float up=log2(fine);
      vec3 bloom=glow(uv,2.+up)*.14+glow(uv,3.5+up)*.20+glow(uv,5.+up)*.38+glow(uv,6.8+up)*.46;
      c=c*(1.-hand.a)+hand.rgb*handLight;/* NIGHT */
      #ifdef DARKHANDS
        bloom*=1.-.8*hand.a;// MINE (a bright sky behind them does not lie over the hands like fog)
      #endif
      c+=bloom*vec3(.63,.51,.34)*(1.-c*.64);
      // (The edges a little darker, as in a cave; under his open sky it would be a dark ring round the picture.)
      #ifndef OPEN
        vec2 r=(uv-.5)*2.;c*=1.-.21*dot(r,r);
      #endif
      c=(c-.055)*1.075+.047;
      c=mix(c,vec3(dot(c,vec3(.30,.58,.12))),.069);
      float grain=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
      c+=(grain-.5)*.024;
      gl_FragColor=vec4(c,1.);
    }
  `;
  const material=(frag,defines={})=>new THREE.ShaderMaterial({
    uniforms,defines,vertexShader:vert,fragmentShader:shared+frag,side:THREE.DoubleSide
  });
  function build(scene,renderer){
    if(world.buildScene)return world.buildScene(scene,uniforms,renderer);
    scene.add(new THREE.Mesh(caldera.rock,material(stone)));
    scene.add(new THREE.Mesh(caldera.flow,material(stone,{PILLAR:1})));
    const plane=new THREE.PlaneGeometry(78,78).rotateX(-Math.PI/2);
    scene.add(new THREE.Mesh(plane,material(lake)));
    const pos=[],params=[],random=caldera.rand;
    for(let i=0;i<4100;i++){
      let x=random()*50-25,z=random()*50-25;
      const local=i%3===0;
      if(local){
        const [cx,cz,r]=caldera.solids[i%caldera.solids.length+Math.floor(i/33)%3];
        const a=random()*Math.PI*2;
        x=cx+r*2.3*Math.cos(a);z=cz+r*2.3*Math.sin(a);
      }
      pos.push(x,0,z);
      params.push(random(),.055+random()*.21,random(),local?random()*5:2+random()*13);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('props',new THREE.Float32BufferAttribute(params,4));
    const sparks=new THREE.Points(geo,new THREE.ShaderMaterial({
      uniforms,vertexShader:dustVert,fragmentShader:dustFrag,
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
    }));
    sparks.frustumCulled=false;
    scene.add(sparks);
  }
  // front: the hands' picture; camera: for how far things are.
  let last=null;
  function composite(frame,front,camera){
    const screen=new THREE.Scene();uniforms.rockDepth.value=frame.depthTexture;uniforms.rockRange.value.set(camera.near,camera.far);// PICK
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
      uniforms:{frame:{value:frame.texture},depth:{value:frame.depthTexture},front:{value:front.texture},range:{value:new THREE.Vector2(camera.near,camera.far)},fine:uniforms.fine,handLight:uniforms.handLight/* NIGHT */,t:uniforms.t},depthTest:false,depthWrite:false,
      // Bloom keys on red in the Caldera's lava light; on the brighter of red and green elsewhere.
      defines:{...(world.bloomLuma?{LUMA:1}:{}),...(world.sight?{OPEN:1}:{}),...(world.darkHands?{DARKHANDS:1}:{})/* MINE */},
      vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader:post
    }));
    mesh.frustumCulled=false;
    screen.add(mesh);last=screen;
    return screen;
  }
  return {uniforms,build,composite,get screen(){return last;}/* AHEAD: full-room.js */};
})();
