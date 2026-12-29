'use strict';
// HOW THE TWO PICKAXES LOOK (weapon.js, pickaxe.build): the finished model of assets/pick-look.js (made by tests/record/ways/pick-look.js from pickaxe-forms.js): black all over, square and hard, bare steel where it strikes, a red cloth band.
// pickLook.mesh(side, world): one mesh, one drawing; side: 0 the left one (told as a right one, too: climbArms mirrors it), 1 the right one; world: it stands in the world (the rack), not in the hands' layer.
// It is lit as the hands are, from the upper left of the view, and by what is round you: the sky and the ground (partHaze, partBounce). up: where the sky is, seen from you (handUp: told by whoever places the hands).
const pickLook=(()=>{
  const there=()=>typeof pick_look!=='undefined'&&typeof shaders!=='undefined',geos=new Map(),maps=new Map();
  const read=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer);};
  // For any model saved in this form, not only the pickaxes (data: pick_look or one like it: {size, unit, sides: [{at, nor, uv, idx, part: which moving piece each point belongs to, or none}..], map}).
  // geometry(data, i): {position, normal, uv, index (, part)} of one of them, once for all that show it. (Also for the climber in the film: start-hole.js.)
  function geometry(data,i){
    const q=data.sides[i];if(geos.has(q))return geos.get(q);const at=read(q.at,Int16Array),nor=read(q.nor,Int8Array),uv=read(q.uv,Uint16Array),[w,h]=data.size,g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.BufferAttribute(a,k));
    A('position',Float32Array.from(at,v=>v/data.unit),3);A('normal',Float32Array.from(nor,v=>v/127),3);A('uv',Float32Array.from(uv,(v,j)=>v/32/(j%2?h:w)),2);if(q.part)A('part',Float32Array.from(read(q.part,Uint8Array)),1);
    g.setIndex(new THREE.BufferAttribute(read(q.idx,Uint16Array),1));geos.set(q,g);return g;
  }
  // Its skin: above the colours, below: r metal, g rough, b how open (0: deep in a corner).
  function paint(data){let m=maps.get(data);if(!m){const t=new THREE.TextureLoader().load(data.map);t.flipY=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;maps.set(data,m={value:t});}return m;}
  const shape=side=>geometry(pick_look,side),skin=()=>paint(pick_look);
  // rock: what is in the rock is not seen (only the blade: BLADE; not hand nor hammer): the world is drawn before the hands, so its depth is known. uniforms.bite: 0: not in it .. 1: it holds.
  const BLADE=[-.046,.30];// (before the head: z, y in its own frame)
  // moves: so many pieces that move by themselves: uniforms.moves.value: a matrix each (0: nothing moves).
  function stuff({data=pick_look,world=false,moves=0,rock=false}={}){
    const U=shaders.uniforms;return new THREE.ShaderMaterial({defines:{...moves?{MOVES:moves}:{},...rock?{ROCK:1}:{}},uniforms:{...rock?{rock:U.rockDepth,range:U.rockRange,bite:{value:0}}:{},skin:paint(data),bounce:U.partBounce,haze:U.partHaze,here:world?{value:new THREE.Vector3(1,1,1)}:U.handLight,up:world?{value:new THREE.Vector3(0,1,0)}:U.handUp,...moves?{moves:{value:Array.from({length:moves},()=>new THREE.Matrix4())}}:{}},
      vertexShader:`varying vec3 n,v;varying vec2 u;
      #ifdef ROCK
      varying vec3 b;varying vec4 s;
      #endif
      #ifdef MOVES
      attribute float part;uniform mat4 moves[MOVES];
      #endif
      void main(){vec4 p=vec4(position,1.);vec3 q=normal;
        #ifdef MOVES
        mat4 M=moves[int(part+.5)];p=M*p;q=mat3(M)*q;
        #endif
        vec4 e=modelViewMatrix*p;v=-e.xyz;n=normalMatrix*q;u=uv;gl_Position=projectionMatrix*e;
        #ifdef ROCK
        b=position;s=gl_Position;
        #endif
      }`,
      fragmentShader:`
      varying vec3 n,v;varying vec2 u;uniform sampler2D skin;uniform vec3 bounce,haze,up,here;
      // What one sees that way: the sky above, the ground below; r: how blurred.
      vec3 around(vec3 R,float r){float k=dot(R,mat3(viewMatrix)*up),s=mix(.16,.95,r);vec3 sky=pow(haze*here+.10,vec3(1.6))*1.35+vec3(.10,.11,.14),low=pow(bounce*here+.04,vec3(1.8))*.9;return mix(low,sky,smoothstep(-s,s,k))*(1.+.55*(1.-r)*exp(-pow((k-.12)/.22,2.)));}
      #ifdef ROCK
      varying vec3 b;varying vec4 s;uniform sampler2D rock;uniform vec2 range;uniform float bite;
      #endif
      void main(){
        #ifdef ROCK
        // out: how far before the rock it is there (m). As it comes loose the rock lets go of it: more and more of it is seen again.
        float out_=9.;if(bite>0.&&b.z<${BLADE[0]}&&b.y>${BLADE[1].toFixed(2)}){out_=range.x*range.y/(range.y-(range.y-range.x)*texture2D(rock,s.xy/s.w*.5+.5).r)-v.z+(1.-bite)*(1.-bite)*.8;if(out_<0.)discard;}
        #endif
        vec3 q=texture2D(skin,u+vec2(0.,.5),-.5).rgb,a=pow(texture2D(skin,u,-.5).rgb,vec3(2.2)),N=normalize(n),V=normalize(v),R=reflect(-V,N),L=normalize(vec3(-.42,.80,.42)),H=normalize(L+V);
        float m=q.r,r=max(.08,q.g),ao=q.b,nv=clamp(dot(N,V),.12,1.),nl=max(0.,dot(N,L)),nh=max(0.,dot(N,H)),A=r*r,D=A*A/(3.14159*pow(nh*nh*(A*A-1.)+1.,2.)),shade=smoothstep(.12,.62,ao);
        vec3 f0=mix(vec3(.04),a,m),F=f0+(max(vec3(1.-r),f0)-f0)*pow(1.-nv,5.),sun=vec3(1.62,1.52,1.38)*shade;
        vec3 c=a*(1.-m)*(around(N,1.)*.95*ao+sun*nl)+sun*nl*min(6.,D)*.25*(f0+(1.-f0)*.02)+around(R,r)*F*mix(ao,1.,.25)*mix(.40,1.+.30*m,smoothstep(.10,.45,nv));
        c+=around(R,1.)*pow(1.-nv,3.)*.09*ao;// (a thin light round its rim, so that it stands off the rock behind it)
        #ifdef ROCK
        c=mix(c*vec3(.34,.32,.30)+vec3(.030,.026,.020),c,smoothstep(-.004,.030,out_));// (in the shade of its hole, dusty)
        #endif
        c*=1.12;c=c*(1.+c*.12)/(1.+c*.42);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);
      }`});
  }
  // (Each hand its own: one may be in the rock, the other not. mesh.bite: {value}, see above.)
  const own=[];
  function mesh(side,world=false){const m=new THREE.Mesh(shape(side),world?stuff({world}):own[side]=own[side]||stuff({rock:!!shaders.uniforms.rockDepth}));m.name='pickLook';m.bite=m.material.uniforms.bite||null;return m;}
  return {there,shape,skin,mesh,geometry,paint,stuff};
})();
