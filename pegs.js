'use strict';
// The wooden pegs' meshes (one each, so each can glow, crack, shake and go) with their highlight outlines,
// for Level 1 (throat-room.js, stone-room.js). Local frame: x across, y up, z out of the wall (0 at the wall
// face, the peg's length g.len, 1.5 m if not given, at the end). Old dark wood with chunky grain along
// the beam, end-grain rings on the end, a worn lighter top; crack (0..1) opens dark splits and darkens
// it; glow (0..1) tints it toward the highlight colour.
function buildPegArt(scene,shared,U,common,lightsGLSL,pegs){
  const {atan2}=Math;
  const geos=new Map(),geoOf=L=>{if(!geos.has(L))geos.set(L,new THREE.BoxGeometry(.5,.5,L).translate(0,0,L/2));return geos.get(L);};
  const woodVert=`varying vec3 p,nrm,lp;
    void main(){lp=position;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;nrm=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const woodFrag=common+lightsGLSL+`
    uniform float glow,crack,hot,plen;
    varying vec3 p,nrm,lp;
    float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
    void main(){
      vec3 N=normalize(nrm);
      float along=lp.z,across=abs(lp.x)>.249?lp.y:lp.x;
      vec3 wood;
      if(lp.z>plen-.001){
        // The end: rings round the heart.
        float r=length(lp.xy+vec2(.04,-.03));
        float ring=step(.5,fract(r*9.));
        wood=mix(vec3(.32,.21,.12),vec3(.46,.33,.19),ring);
      }else{
        float g=fract(across*6.+sin(along*2.3+across*11.)*.35);
        float band=step(.62,g);
        wood=mix(vec3(.30,.19,.105),vec3(.20,.125,.07),band);
        wood*=.88+.24*hash(vec2(floor(across*6.),floor(along*3.)));
        if(N.y>.5)wood*=1.18;
        // Darker where it goes into the wall.
        wood*=.65+.35*smoothstep(0.,.35,along);
      }
      // Cracks: jagged splits across the beam, opening with crack.
      float zig=abs(fract(along*1.6+.25*sin(across*23.+along*4.))-.5);
      float split=step(zig,.035*crack)*step(.01,crack);
      wood*=1.-.25*crack;
      wood=mix(wood,vec3(.03,.02,.015),split);
      vec3 amb=mix(vec3(.19,.21,.17),vec3(.46,.5,.41),N.y*.5+.5)*(.86+.24*smoothstep(0.,30.,p.y));
      vec3 c=wood*(amb+lamps(p,N));
      vec3 hi=vec3(1.,.86,.45);
      c=mix(c,hi*(.55+.45*hot),glow*.42);
      gl_FragColor=vec4(haze(c,p),1.);
    }`;
  // The outline: the peg's box grown by about 2 pixels at any distance, back faces only, in the highlight
  // colour; it shows round the peg's silhouette.
  const lineVert=`uniform float pixelScale,plen;
    void main(){
      vec4 e=modelViewMatrix*vec4(position,1.);
      float w=2.2*max(.05,-e.z)*.038/(projectionMatrix[1][1]*pixelScale);
      vec3 q=position+sign(position-vec3(0.,0.,plen*.5))*w;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
    }`;
  const lineFrag=`uniform float hot,t;
    void main(){vec3 c=mix(vec3(.95,.72,.32),vec3(1.,.97,.75),hot);gl_FragColor=vec4(c*(.85+.15*sin(t*12.)*hot),1.);}`;
  return pegs.map(g=>{
    const L=g.len||1.5,geo=geoOf(L),plen={value:L};
    const u={glow:{value:0},crack:{value:0},hot:{value:0}};
    const mesh=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:{...U,...u,plen},vertexShader:woodVert,fragmentShader:woodFrag}));
    mesh.position.set(g.base.x,g.base.y,g.base.z);mesh.rotation.y=atan2(g.n.x,g.n.z);
    const line=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:{pixelScale:shared.pixelScale,t:shared.t,hot:u.hot,plen},
      vertexShader:lineVert,fragmentShader:lineFrag,side:THREE.BackSide}));
    line.visible=false;mesh.add(line);
    scene.add(mesh);
    return {mesh,line,u,home:mesh.position.clone()};
  });
}
