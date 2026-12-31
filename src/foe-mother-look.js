'use strict';
// HOW THE NEST MOTHER LOOKS (foe-mother.js; her body: foe-mother-form.js): a coat of coarse hair, umber and grey with age, paler round each joint, long single hairs over it; bald seams where she was wounded; eyes like dark amber that open one after the other. Under her the nest: old wood, rope, silk, and the pale balls with her young.
// motherStuff: what she is painted with; motherLook(scene, level, c): draws one: her skin with the long hairs, her coat (the same skin again and again, each a little farther out), the nest, and her shadow on the rock. Lit by his world where he is the great giant (giantLight), else by the small leg's own sun. Browser only.
const motherStuff=(()=>{
  const F=typeof motherForm!=='undefined'?motherForm:null,BONES=52,SHELLS=18;
  // Soft lumps in a cube that goes on for ever: which way they rise, and how high.
  let map=null;const noise=()=>{if(map)return map;const N=32,{hash}=F,H=new Float32Array(N*N*N),d=new Uint8Array(N*N*N*4),at=(x,y,z)=>H[((z+N)%N*N+(y+N)%N)*N+(x+N)%N],cell=(c,s)=>{const g=N/c,V=(i,j,k)=>hash((i+c)%c+s*31,(j+c)%c,(k+c)%c);return (x,y,z)=>{const i=x/g|0,j=y/g|0,k=z/g|0,e=t=>t*t*(3-2*t),u=e(x/g-i),v=e(y/g-j),w=e(z/g-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(V(i,j,k),V(i+1,j,k),u),m(V(i,j+1,k),V(i+1,j+1,k),u),v),m(m(V(i,j,k+1),V(i+1,j,k+1),u),m(V(i,j+1,k+1),V(i+1,j+1,k+1),u),v),w);};},a=cell(8,1),b=cell(16,2);
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++)H[i]=a(x,y,z)*.66+b(x,y,z)*.34;
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const q=[at(x+1,y,z)-at(x-1,y,z),at(x,y+1,z)-at(x,y-1,z),at(x,y,z+1)-at(x,y,z-1)];for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,127.5+q[j]*230));d[i*4+3]=H[i]*255;}
    map=new THREE.Data3DTexture(d,N,N,N);map.wrapS=map.wrapT=map.wrapR=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;};
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);float g=clamp(1.-dot(n,sun),0.,1.);vec3 q=(nearMat*vec4(vF+n*(.16+.30*g)+sun*.12*g,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0008-.0010*g,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    #define SUNC sunCol
    #define SKYC skyCol
    #define DARK night
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}`;
  const LEG=`varying vec3 vF,vW;const vec3 sun=vec3(.5013,.6016,-.6217);uniform float seen;const vec3 SUNC=vec3(1.30,1.08,.76),SKYC=vec3(.27,.33,.40);const float DARK=0.;
    float sunny(vec3 n){return seen;}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.19,.16,.115),SKYC,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}`;
  // What of her stands between a place and the sun: J: her legs, each four places (w: how thick), E: her two parts and her jaws, as eggs (place, half axes turned to a ball of 1). own: the leg one is on, 9: none.
  const SHADE=`uniform vec4 J[32];uniform mat4 E[2];uniform vec3 sunP;
    vec2 pass(vec3 p,vec3 d,vec3 a,vec3 b){vec3 u=b-a,w=p-a;float B=dot(d,u),C=dot(u,u),D=dot(d,w),Q=dot(u,w),n=C-B*B,t=clamp(n>1e-5?(Q-B*D)/n:Q/C,0.,1.),s=max(B*t-D,0.);return vec2(length(w+d*s-u*t),s);}
    float ball(vec3 p,mat4 e){return length((e*vec4(p,1.)).xyz);}
    float through(vec3 p,mat4 e,float soft){vec3 a=(e*vec4(p,1.)).xyz,b=(e*vec4(sunP,0.)).xyz;float t=max(0.,-dot(a,b)/dot(b,b));return 1.-smoothstep(1.-soft*.5,1.+soft,length(a+b*t));}
    float legs(vec3 p,int own,float soft){float s=0.;for(int i=0;i<8;i++){if(i==own)continue;for(int j=0;j<3;j++){vec4 a=J[i*4+j],b=J[i*4+j+1];vec2 q=pass(p,sunP,a.xyz,b.xyz);float r=mix(a.w,b.w,.5),w=soft+.035*q.y;s=max(s,(1.-smoothstep(r-w,r+w,q.x))*clamp(r/w,0.,1.));}}return s;}`;
  const VERT=`attribute vec4 hair,tell;attribute float bone;uniform mat4 B[${BONES}],here;uniform float thick,time,bristle;uniform vec3 tug;uniform vec4 ground;${SHADE}
    varying vec3 vF,vW,vN,vP,vC;varying vec4 vT;varying float vL,vH,vK,vS,vO;
    void main(){int m=int(bone+.5);mat4 b=B[m];vec3 p=position;vP=p;vC=hair.xyz;vT=tell;vH=tell.x<.5?hair.w:0.;vL=0.;
      vK=m==0?0.:m==1?1.:m<12?2.:3.+mod(bone-12.,5.);
      #ifdef COAT
      vL=(float(gl_InstanceID)+1.)/thick;p+=(normal*vL*(.72+.45*bristle)+hair.xyz*(.25*vL+(.95-.6*bristle)*vL*vL))*hair.w*(1.+.25*bristle);
      #endif
      vec4 q=b*vec4(p,1.);vec3 n=normalize(mat3(b)*normal);
      // (The long hairs, and the ends of the coat: they give way to how she goes and to how he goes, and stand up as she wakes.)
      float loose=tell.x>4.5&&tell.x<5.5?hair.w:vL*vL*vH;q.xyz+=loose*(tug+vec3(sin(time*1.9+q.y*1.7),sin(time*1.4+q.x*1.3),cos(time*1.7+q.z*1.9))*.10+(tell.x>4.5&&tell.x<5.5?normalize(mat3(b)*hair.xyz):n)*bristle*.45);
      vec3 s=q.xyz+n*.24;int own=m>11?(m-12)/5:9;vS=1.-legs(s,own,.10);if(m!=1)vS*=1.-through(s,E[1],.22);else vS*=smoothstep(-.12,.16,dot(n,sunP));if(m>11)vS*=1.-through(s,E[0],.22);
      // How much of the sky it sees: less near the rock, under her body.
      float up=dot(q.xyz-ground.xyz,vec3(E[0][0][3],E[0][1][3],E[0][2][3]));vO=mix(.30,1.,smoothstep(-.1,2.3,up+dot(n,sunP)*.3));
      vec4 f=modelMatrix*q;vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const TOOLS=`uniform sampler3D noiseMap;vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}`;
  // Her coat's colour at a place of a piece: g: large blotches, m: finer ones. (Her hind part: a pale mark on each side of a dark middle, again and again; her shield: pale rays; each piece of a leg paler where it ends; all of it grey with age on what looks up.)
  const COLOUR=`vec3 coat(float kind,vec3 P,float g,float m,float up){
      vec3 dark=vec3(.074,.049,.033),warm=vec3(.185,.116,.064),pale=vec3(.400,.318,.222),grey=vec3(.335,.312,.276);float a=abs(P.x);
      float k=smoothstep(.28,.72,g*.55+m*.6);vec3 c=mix(dark,warm,k);
      if(kind<.5){float r=atan(a,P.y+.38),s=length(vec2(a,P.y+.38));float ray=pow(.5+.5*cos(r*11.2+.4),2.5)*smoothstep(.3,.7,s);c=mix(c,pale,.50*ray*(1.-.35*k));c=mix(c,dark*.8,(1.-smoothstep(.0,.20,a))*smoothstep(-.1,.6,P.y)*.6);}
      else if(kind<1.5){float y=P.y+.55*a+.10*(g-.5),w=pow(.5+.5*sin(y*6.1),3.)*smoothstep(.14,.34,a)*(1.-smoothstep(.75,1.35,a))*smoothstep(-5.,-4.2,P.y);c=mix(c,dark*.72,(1.-smoothstep(.12,.55,a))*.75);c=mix(c,pale,.62*w*smoothstep(.0,.6,P.z));}
      else if(kind<2.5){c=mix(c,vec3(.270,.135,.066),.55+.3*m);}
      else{float e=kind<3.5?P.y/2.7:kind<4.5?.45:kind<5.5?P.y/2.3:kind<6.5?P.y/1.75:.3;c=mix(c,pale,.62*(1.-smoothstep(.02,.15,1.-e)));if(kind>3.5&&kind<4.5)c=mix(c,mix(warm,pale,.4),.65);if(kind>6.5)c=mix(c,dark*.6,.7);}
      return mix(c,grey,clamp(up,0.,1.)*smoothstep(.42,.66,m*.7+g*.3)*.62);}`;
  const FRAG=env=>`precision highp sampler3D;${env}
    uniform float time,open_,bristle,thick,far_;varying vec3 vN,vP,vC;varying vec4 vT;varying float vL,vH,vK,vS,vO;${TOOLS}${COLOUR}
    void main(){
      int s=int(vT.x+.5);vec3 n=normalize(vN),to=normalize(cameraPosition-vW);float away=distance(vW,cameraPosition),fine=1.-smoothstep(9.,34.,away);vec3 P=vP+vK*3.7+vT.z*5.;
      if(!gl_FrontFacing&&s>2&&s!=6)n=-n;float open=vT.y*vO,k=sunny(n)*vS;vec4 g1=G(P,.95),g2=G(P.zxy+3.1,.27);
      vec3 lie=normalize(vC+1e-4),way=normalize(floor(lie*2.5+.5)+1e-4);float upward=.62*max(0.,n.y)+.30*smoothstep(.2,1.,vP.z)*step(vK,1.5);
      #ifdef COAT
      {vec4 s1=G(P,.060),s2=G(P+5.3,.0145),s3=G(P+2.7,.19);float w=vL/(.52+.60*s1.a+.42*s3.a),keep=s2.a+.12*(s1.a-.5),need=mix(.34,.68,w*w*.35+w*.65);keep=mix(keep,.62-.10*w,smoothstep(26.,70.,away));if(w>1.||keep<need||vH<.012)discard;
        vec3 tip=coat(vK,vP,g1.a,g2.a*.6+s3.a*.4,upward)*(.72+.75*G(P+8.1,.031).a),root=tip*.20;tip=mix(tip,vec3(.150,.165,.085)*(.7+.6*s1.a),smoothstep(.60,.76,g1.a*.55+s3.a*.45+.10*max(0.,n.y))*.55*step(vK,1.5));/* (green where the rain stays on her) */
        vec3 c=mix(root,tip,w*w*.35+w*.65),nl=normalize(n+s1.xyz*.30+s2.xyz*.34*fine+lie*.14);float l1=.36+.64*w;
        // (Against the sun the ends of her coat shine.)
        float edge=pow(1.-max(0.,dot(n,to)),2.5),back=pow(max(0.,-dot(to,sun)),2.);vec3 q=c*light(nl,open*l1,k*mix(.42,1.,w))*1.18+(c*.35+tip*.25)*SUNC*k*w*edge*(.30+1.5*back);gl_FragColor=vec4(finish(q),1.);return;}
      #endif
      vec4 g3=G(P+1.7,.085),g4=G(P.yzx,.026);g4=mix(vec4(0.,0.,0.,.5),g4,fine);vec3 c,nl=n,tint=vec3(.6),glow=vec3(0.);float gloss=0.;
      if(s==0){   // her hide: seen where the hair is short, and as the ground of it
        vec3 Q=P-way*dot(P,way)*.86;vec4 s1=G(Q,.075),s2=G(Q+5.3,.024);float bare=vT.w,coated=1.-smoothstep(.15,.7,bare);
        vec3 fur=coat(vK,vP,g1.a,g2.a*.6+g3.a*.4,upward)*(.38+.62*smoothstep(.3,.7,s1.a*.6+s2.a*.4)),skin=mix(vec3(.205,.135,.105),vec3(.40,.285,.225),clamp(g2.a*.8+g3.a*.6-.25,0.,1.))*(.72+.5*g4.a);skin=mix(skin,vec3(.13,.085,.075),smoothstep(.55,.75,g1.a)*.5);
        // (From near one sees between the hairs: dark.)
        c=mix(skin,fur*mix(.42,1.,smoothstep(14.,40.,away)),coated);nl=normalize(n+(s1.xyz*.32+s2.xyz*.28)*coated+(g3.xyz*.34+g4.xyz*.20)*(1.-coated)+g2.xyz*.10);gloss=.20*(1.-coated);tint=vec3(.8,.66,.58);}
      else if(s==5){float e=vT.w,h=vT.z;c=mix(coat(vK,vP,.35,h,upward)*.55,mix(vec3(.13,.086,.052),vec3(.33,.26,.18),h*h),e*.8);open*=.6+.4*e;gloss=.10;tint=vec3(.9,.78,.6);glow=c*SUNC*k*.55*pow(max(0.,-dot(to,sun)),2.)*(.3+e);}
      else if(s==1){float t=vT.z,st=G(vec3(P.x*7.,P.y*2.,P.z*7.),.16).a;c=mix(vec3(.030,.021,.019),vec3(.115,.050,.028),smoothstep(.1,.75,t)*(.6+.5*st));c=mix(c,vec3(.30,.235,.17),smoothstep(.45,.62,st)*.22);gloss=.85;nl=normalize(n+g3.xyz*.10);tint=vec3(.85,.78,.70);}
      else if(s==2){   // an eye: dark, wet, dull amber far inside; as she sleeps two lids of hide lie over it
        float r=vH+0.;vec3 d=normalize(vC);float late=vP.z<.25?.55:abs(vP.x)>.5?.30:0.,o=clamp(open_*1.55-late,0.,1.),line=mix(-.30,1.05,o),low=mix(-.30,-1.05,o);bool lid=d.z>line||d.z<low;
        if(lid){float e=min(abs(d.z-line),abs(d.z-low));c=mix(vec3(.070,.046,.034),vec3(.165,.110,.078),g3.a)*(.55+.45*smoothstep(.0,.10,e));nl=normalize(n+g3.xyz*.3);gloss=.12;}
        else{float f=pow(max(0.,dot(n,to)),1.8);bool blind=vT.z<.5;c=mix(vec3(.012,.008,.006),blind?vec3(.34,.36,.35):vec3(.42,.185,.030),f*(blind?.8:.75));if(!blind){float pupil=1.-smoothstep(.10,.32,length(cross(n,to)));c=mix(c,vec3(.010,.006,.004),pupil*.85);}glow=(blind?vec3(.05,.055,.055):vec3(.62,.27,.035))*f*(.16+.55*DARK)*o;gloss=1.7;tint=vec3(.9,.92,1.);nl=n;}}
      else if(s==3){vec4 w1=G(vec3(vP.x*3.,vP.y*3.,vP.z*3.)+vT.z*9.,.12);float old=vT.z;c=mix(vec3(.115,.082,.055),vec3(.335,.275,.205),clamp(w1.a*.7+old*.6-.15,0.,1.))*(.70+.55*g4.a);c=mix(c,vec3(.115,.130,.055),smoothstep(.58,.74,g2.a+.06*n.y)*.55);nl=normalize(n+g3.xyz*.30+g4.xyz*.25);}
      else if(s==4){vec4 w1=G(vP,.035);c=mix(vec3(.23,.18,.12),vec3(.135,.060,.042),step(.80,vT.z))*(.55+.8*w1.a)*(.75+.4*g2.a);nl=normalize(n+w1.xyz*.5);}
      // The nest: silk, grey with dust; its threads; the balls with her young: thin, something stirs in them.
      else if(s==6){// (Trodden down: earth, old hair, broken stalks; over it silk in torn films and strands that run every way.)
        vec4 a=G(vP,.30),b=G(vP.yzx*vec3(1.,3.2,1.),.045),d=G(vP.zxy*vec3(3.4,1.,1.),.05),e=G(vP,.09);float worn=vT.w+.55*(e.a-.5)+.35*(a.a-.5);if(worn>1.02)discard;
        float strand=max(smoothstep(.60,.68,b.a),smoothstep(.61,.69,d.a)),film=smoothstep(.46,.62,a.a*.55+e.a*.5);c=mix(vec3(.052,.040,.029),vec3(.165,.125,.085),clamp(e.a*.8+g2.a*.6-.25,0.,1.));c=mix(c,vec3(.335,.305,.250)*(.65+.5*e.a),film*.55);c=mix(c,vec3(.52,.49,.42),strand*(.25+.5*film));nl=normalize(n+a.xyz*.45+e.xyz*.55+(b.xyz+d.xyz)*.30*fine);open*=.55+.45*e.a;}
      else if(s==8){c=vec3(.72,.70,.64);glow=vec3(.8,.75,.62)*SUNC*k*.25*pow(max(0.,1.-abs(dot(normalize(vC),normalize(to+sun)))),6.);if(fract(sin(floor(vT.w*4.+vT.z*31.)*12.9)*437.5)<.0)discard;}
      else{vec4 a=G(vP,.10),b=G(vec3(vP.x*1.6,vP.y*1.6,vP.z*1.6),.040);float wound=.5+.5*sin(vT.w*92.+a.a*7.);c=mix(vec3(.54,.49,.40),vec3(.80,.77,.68),wound*.5+b.a*.5);nl=normalize(n+a.xyz*.22+b.xyz*.20*fine);
        // (Light goes into it: warm; and dark small bodies lie in there, that move a little now and then.)
        float in_=smoothstep(.56,.70,G(vec3(vP*1.)+.04*vec3(sin(time*.7+vT.z*9.),sin(time*.9+vT.z*5.),0.),.42).a),thin=pow(max(0.,dot(n,to)),1.5);c=mix(c,c*vec3(.42,.32,.26),in_*thin*.75);glow=vec3(.42,.25,.11)*SUNC*k*(.25+.5*max(0.,-dot(n,sun)))*(1.-.7*in_);gloss=.10;}
      if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);
      vec3 l=light(nl,open,k),r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.);c=c*l*1.10+glow;
      c+=gloss*(mix(vec3(.10,.09,.07),SKYC,smoothstep(-.35,.6,r.y))*mix(tint*.16,vec3(.5),fz)*open*.7+tint*SUNC*k*(.05*pow(max(0.,dot(r,sun)),6.)+.55*pow(max(0.,dot(r,sun)),60.)));
      gl_FragColor=vec4(finish(c),1.);}`;
  const one=()=>({time:{value:0},open_:{value:0},bristle:{value:0},thick:{value:SHELLS},far_:{value:0},tug:{value:new THREE.Vector3()},ground:{value:new THREE.Vector4()},sunP:{value:new THREE.Vector3(.5013,.6016,-.6217)},J:{value:Array.from({length:32},()=>new THREE.Vector4())},E:{value:[new THREE.Matrix4(),new THREE.Matrix4()]},B:{value:new Float32Array(BONES*16)},seen:{value:1},noiseMap:{value:noise()}});
  // host: {world, cubes}: the great giant's; null: the small leg. u: values shared by all her meshes.
  function material(host,u,o={}){
    const common={side:THREE.DoubleSide,...o};let m;
    if(host){const U=host.cubes.U;m=host.world.shader({...common,uniforms:{...u,here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},vertexShader:VERT,fragmentShader:FRAG(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);}
    else m=new THREE.ShaderMaterial({...common,uniforms:{...u,here:{value:new THREE.Matrix4()}},vertexShader:VERT,fragmentShader:FRAG(LEG)});
    return m;
  }
  const buffers=(b,g=new THREE.BufferGeometry())=>{for(const [k,a,n] of [['position',b.P,3],['normal',b.N,3],['hair',b.H,4],['tell',b.T,4],['bone',b.B,1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(new THREE.BufferAttribute(new (b.B.length>65535?Uint32Array:Uint16Array)(b.I),1));return g;};
  // Her skin with horn, eyes and long hairs; her coat: only the triangles that have hair.
  let made=null;function shapes(){
    if(made)return made;const a=F.solid(),h=F.hairs(),b=new F.Bag();for(const q of [a,h]){const n=b.B.length;for(const k of 'PNHTB')for(const v of q[k])b[k].push(v);for(const i of q.I)b.I.push(i+n);}
    const skin=buffers(b),coat=new THREE.InstancedBufferGeometry();for(const k in skin.attributes)coat.setAttribute(k,skin.attributes[k]);const C=[];for(let i=0;i<a.I.length;i+=3){const t=[a.I[i],a.I[i+1],a.I[i+2]];if(a.T[t[0]*4]===0&&t.some(q=>a.H[q*4+3]>.02))C.push(...t);}
    coat.setIndex(new THREE.BufferAttribute(new Uint32Array(C),1));coat.instanceCount=SHELLS;return made={skin,coat,corners:b.B.length,triangles:b.I.length/3,hairy:C.length/3};
  }
  return {LEG,SHADE,TOOLS,noise,material,buffers,shapes,one,SHELLS,BONES};
})();

// c: {w: her walker, to, fro: your frame -> his part's metres and back, e: her entry}. view(camera, dt, on), gone().
function motherLook(scene,level,c){
  const R=motherRules,S=motherStuff,F=motherForm,{min,max,exp,hypot,sin,round,abs}=Math,{add,sub,mul,dot,unit}=R,M4=THREE.Matrix4,w=c.w,k=w.k,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,SHOW=240,SUN=[.5013,.6016,-.6217];
  const u=S.one(),shapes=S.shapes(),FRO=new M4(),X=new M4(),v0=new THREE.Vector3(),mesh=(g,o)=>{const m=new THREE.Mesh(g,S.material(host,u,o));m.frustumCulled=false;m.matrixAutoUpdate=false;scene.add(m);return m;};
  const skin=mesh(shapes.skin),coatG=new THREE.InstancedBufferGeometry();for(const a in shapes.coat.attributes)coatG.setAttribute(a,shapes.coat.attributes[a]);coatG.setIndex(shapes.coat.index);coatG.instanceCount=S.SHELLS;const coat=mesh(coatG,{defines:{COAT:1},side:THREE.FrontSide});skin.name='nest mother';coat.name='nest mother, coat';
  // (Her places are told from here: so numbers stay small.)
  const O=w.c.p.map(round);let nest=null,nestU=null;
  function build(){if(nest||!w.seat)return;const b=F.nest(w.G,w.seat,k,O,(c.e.u||0)*7+1);nestU={...u,B:{value:new Float32Array(S.BONES*16)}};const B=nestU.B.value;for(let i=0;i<S.BONES;i++)B[i*16]=B[i*16+5]=B[i*16+10]=B[i*16+15]=1;nest=new THREE.Mesh(S.buffers(b),S.material(host,nestU));nest.frustumCulled=false;nest.matrixAutoUpdate=false;nest.name='nest';scene.add(nest);}
  // On the great giant she throws a shadow as his near rock does (look.js: shades).
  let twin=null;if(host&&host.cubes.shades){twin=new THREE.Mesh(shapes.skin,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{B:u.B},vertexShader:`attribute vec4 hair;attribute float bone;uniform mat4 B[${S.BONES}];void main(){gl_Position=projectionMatrix*modelViewMatrix*(B[int(bone+.5)]*vec4(position+normal*hair.w*.4,1.));}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}));twin.frustumCulled=false;twin.matrixAutoUpdate=false;host.cubes.shades.add(twin);}
  // ---------- her shadow on the rock: the rock once more, only dark ----------
  // (The small leg: its own mesh. The great giant: his world has real shadows; here a sheet round the nest, for what is dark close under her.)
  const dark=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{...u,at:{value:new M4()},rays:{value:host?0:1},day:{value:1},nestM:{value:new M4()},size:{value:k}},
    vertexShader:`uniform mat4 at;${host?'':'attribute vec3 sh;'}varying vec3 vP,vN,vS;void main(){vP=(at*vec4(position,1.)).xyz;vN=normal;vS=${host?'vec3(1.,1.,0.)':'sh'};gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`precision highp sampler3D;${S.TOOLS}${S.SHADE}uniform float rays,day,size,time;uniform mat4 nestM;varying vec3 vP,vN,vS;
      void main(){float d0=ball(vP,E[0]),d1=ball(vP,E[1]);vec3 q=(nestM*vec4(vP,1.)).xyz;float r=length(q.xy/vec2(3.15,4.0));if(min(d0,d1)>9.&&r>3.)discard;
        // Dark close under her: her two parts, each leg where it stands.
        float a=.86*(1.-smoothstep(1.0,2.15,d1)),b=.80*(1.-smoothstep(1.0,2.5,d0));float o=1.-(1.-a)*(1.-b);for(int i=0;i<8;i++){vec4 t=J[i*4+3],s=J[i*4+2];float d=length(vP-t.xyz);o=1.-(1.-o)*(1.-.62*(1.-smoothstep(.10,1.05*size,d)));vec3 u=s.xyz-t.xyz;float e=clamp(dot(vP-t.xyz,u)/dot(u,u),0.,1.);o=1.-(1.-o)*(1.-.30*(1.-smoothstep(.2,1.5*size,length(vP-t.xyz-u*e))));}
        // What stands between here and the sun; only where the sun would reach.
        float sun_=vS.z*max(0.,dot(normalize(vN),sunP))*rays*day,s=0.;if(sun_>.01){s=max(legs(vP,9,.05),max(through(vP,E[0],.10),through(vP,E[1],.10)));s*=sun_*1.6/(sun_*1.6+.62);}
        // The nest: the rock under it and round it is dark, rubbed bare; a film of old silk, streaks of pale dirt under it.
        float n1=G(vP,.9).a*.6+G(vP,.25).a*.4,ring=.60*(1.-smoothstep(.95,1.30+.35*n1,r)),film=(1.-smoothstep(1.05,2.1,r+.7*(n1-.5)))*smoothstep(.50,.60,G(vP*vec3(1.,.35,1.),.14).a)*.42;
        float A=1.-(1.-o)*(1.-s)*(1.-ring);vec3 c=vec3(.42,.40,.35)*film*(1.-A)*day;A=1.-(1.-A)*(1.-film*.8);if(A<.012)discard;gl_FragColor=vec4(c,A);}`});
  let sheet=null;function shadow(){
    if(sheet||!w.seat)return;if(host){const s=w.seat,P=[],N=[],I=[],n=34,m=40,x=s.x;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const q=add(add(s.at,x,(i/n-.5)*15*k),s.f,(j/m-.5)*18*k),e=w.G.under(q,s.n,5*k,4*k);P.push(...(e?sub(add(e.p,e.n,.03),O):[0,1e5,0]));N.push(...(e?e.n:[0,1,0]));}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1,t=[a,a+1,b,b+1];if(t.some(q=>P[q*3+1]>1e4))continue;I.push(a,a+1,b,a+1,b+1,b);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);sheet=new THREE.Mesh(g,dark);sheet.own=true;}
    else{let leg=null;scene.traverse(o=>{if(o.geometry&&o.geometry.attributes.slab&&(!leg||o.geometry.attributes.slab.count>leg.geometry.attributes.slab.count)&&o.geometry.attributes.slab.count===(level.sceneStats||{}).corners)leg=o;});if(!leg){sheet={visible:false};return;}sheet=new THREE.Mesh(leg.geometry,dark);dark.uniforms.at.value.makeTranslation(-O[0],-O[1],-O[2]);}
    sheet.frustumCulled=false;sheet.matrixAutoUpdate=false;sheet.renderOrder=-1;sheet.name='nest mother, shadow';scene.add(sheet);const s=w.seat,r=sub(s.at,O);dark.uniforms.nestM.value.set(s.x[0]/k,s.x[1]/k,s.x[2]/k,-dot(s.x,r)/k,s.f[0]/k,s.f[1]/k,s.f[2]/k,-dot(s.f,r)/k,s.n[0]/k,s.n[1]/k,s.n[2]/k,-dot(s.n,r)/k,0,0,0,1);
  }
  // Does the sun reach her? (On the small leg.)
  const sunAt=()=>{let n=0;const l=[w.out([0,0,1.2],w.A),w.out([0,-2.6,2.3],w.B),w.out([1.6,-2.6,1.2],w.B),w.out([-1.6,-2.6,1.2],w.B)];for(const p of l){let q=.4,ok=1;while(q<26){const e=level.rock(p[0]+SUN[0]*q,p[1]+SUN[1]*q,p[2]+SUN[2]*q);if(e<.02){ok=0;break;}q+=max(.2,e*.9);}n+=ok;}return n/l.length;};
  let t=0,look=0,lit=1,moved=0;const pull=[0,0,0],was=[0,0,0],last=[0,0,0],egg=new M4(),B=u.B.value;
  // An egg of hers (place, half axes in the metres of a part) as a ball of 1: what turns a place (less O) into its metres. (Its last row: which way is out of the rock: for the light under her.)
  function ball(m,o,q,h){const r=sub(w.out(q,o),O),s=h.map(v=>1/(v*k));m.set(o.X[0]*s[0],o.X[1]*s[0],o.X[2]*s[0],-dot(o.X,r)*s[0],o.Y[0]*s[1],o.Y[1]*s[1],o.Y[2]*s[1],-dot(o.Y,r)*s[1],o.N[0]*s[2],o.N[1]*s[2],o.N[2]*s[2],-dot(o.N,r)*s[2],w.c.n[0],w.c.n[1],w.c.n[2],1);}
  function view(camera,dt,on){
    if(w.c.st==='off')return;build();shadow();t+=dt;FRO.fromArray(c.fro);const o=w.A.o,at=v0.set(...o).applyMatrix4(FRO),far=at.distanceTo(camera.position),show=on&&far<SHOW;for(const m of [skin,coat,nest,sheet,twin])if(m)m.visible=show;if(!show)return;if(twin)twin.visible=far<70;
    F.pose(w,B);for(let i=0;i<S.BONES;i++)for(let j=0;j<3;j++)B[i*16+12+j]-=O[j];skin.matrix.copy(FRO).multiply(X.makeTranslation(...O));coat.matrix.copy(skin.matrix);if(nest)nest.matrix.copy(skin.matrix);if(sheet&&sheet.own)sheet.matrix.copy(skin.matrix);if(twin)twin.matrix.copy(skin.matrix);
    // (Far off fewer layers are enough.)
    const n=far<14?S.SHELLS:far<30?12:far<70?7:4;coatG.instanceCount=n;u.thick.value=n;u.time.value=t;u.open_.value=w.c.eyes;u.bristle.value=w.c.hair;
    for(let i=0;i<8;i++){const j=w.joints(i);[[0,.40],[2,.40],[3,.27],[5,.16]].forEach(([a,r],m)=>{const q=j[a];u.J.value[i*4+m].set(q[0]-O[0],q[1]-O[1],q[2]-O[2],r*k);});}
    ball(u.E.value[0],w.A,[0,0,0],[R.FORE[0]*1.02,R.FORE[1]*1.08,.78]);ball(u.E.value[1],w.B,[0,-R.BACK[0],R.BACK[1]],R.HIND);{const g=sub(w.c.p,O);u.ground.value.set(g[0],g[1],g[2],0);}
    // Her hair gives way to how she goes, and to how he goes.
    {const T=level.ride&&level.ride.tug?level.ride.tug():null,f=T||[0,0,0],m=c.to,h=[m[0]*f[0]+m[4]*f[1]+m[8]*f[2],m[1]*f[0]+m[5]*f[1]+m[9]*f[2],m[2]*f[0]+m[6]*f[1]+m[10]*f[2]],l=hypot(...h),q=l>30?30/l:1,e=1-exp(-dt*5);for(let i=0;i<3;i++){const v=dt>0&&t>.2?max(-6,min(6,(o[i]-last[i])/dt)):0;last[i]=o[i];pull[i]+=((h[i]*q*.030-v*.16-(i===1?.22:0))-pull[i])*e;}u.tug.value.set(...pull);}
    if(!host){if((look-=dt)<=0){look=.3;lit=sunAt();}u.seen.value+=(lit-u.seen.value)*min(1,dt*3);dark.uniforms.day.value=1;}
    else{const s=host.world.sun||(host.world.U&&host.world.U.sun&&host.world.U.sun.value);if(s){const m=c.to;u.sunP.value.set(m[0]*s.x+m[4]*s.y+m[8]*s.z,m[1]*s.x+m[5]*s.y+m[9]*s.z,m[2]*s.x+m[6]*s.y+m[10]*s.z).normalize();}const night=host.world.night?host.world.night.k:0;dark.uniforms.day.value=1-.7*night;}
    if(twin){const d=hypot(o[0]-was[0],o[1]-was[1],o[2]-was[2]);moved+=dt;if(moved>.05&&(d>.02||w.legs.some(q=>q.t<1)||w.c.act)){moved=0;was[0]=o[0];was[1]=o[1];was[2]=o[2];host.cubes.S.stamp=(host.cubes.S.stamp||0)+1;}}
  }
  return {skin,coat,view,uniforms:u,get nest(){return nest;},get sheet(){return sheet;},gone(){for(const m of [skin,coat,nest,sheet])if(m&&m.isMesh)scene.remove(m);if(nest)nest.geometry.dispose();if(sheet&&sheet.own)sheet.geometry.dispose();for(const m of [skin.material,coat.material,dark,nest&&nest.material])if(m)m.dispose();if(twin){host.cubes.shades.remove(twin);twin.material.dispose();}}};
}
