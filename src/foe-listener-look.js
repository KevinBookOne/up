'use strict';
// HOW THE LISTENER LOOKS (foe-listener.js; its body: foe-listener-form.js): bare grey skin, old scars, a worn coat of coarse hair on its back, ears so thin that the sun shines through them. Hands and feet hold on to the real rock; its ears and its head go where its attention is: that is all there is to see of how loud one is.
// listenerStuff: what it is painted with; listenerLimbs: where its hands and feet are (pure); listenerLook(scene, level, H): draws a den: each one mesh, its hair (the same skin again and again, each a little farther out), its shadow on the rock, what lies round its hole, dust. Lit by his world where he is the great giant (giantLight), else by the small leg's own sun. Browser only, but for the limbs.
const listenerStuff=(()=>{
  const F=typeof listenerForm!=='undefined'?listenerForm:null,BONES=21,SHELLS=20;
  // Soft lumps in a cube that goes on for ever: which way they rise, and how high.
  let map=null;const noise=()=>{if(map)return map;const N=32,{hash}=F,H=new Float32Array(N*N*N),d=new Uint8Array(N*N*N*4),at=(x,y,z)=>H[((z+N)%N*N+(y+N)%N)*N+(x+N)%N],cell=(c,s)=>{const g=N/c,V=(i,j,k)=>hash((i+c)%c+s*31,(j+c)%c,(k+c)%c);return (x,y,z)=>{const i=x/g|0,j=y/g|0,k=z/g|0,e=t=>t*t*(3-2*t),u=e(x/g-i),v=e(y/g-j),w=e(z/g-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(V(i,j,k),V(i+1,j,k),u),m(V(i,j+1,k),V(i+1,j+1,k),u),v),m(m(V(i,j,k+1),V(i+1,j,k+1),u),m(V(i,j+1,k+1),V(i+1,j+1,k+1),u),v),w);};},a=cell(8,1),b=cell(16,2);
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++)H[i]=a(x,y,z)*.66+b(x,y,z)*.34;
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const q=[at(x+1,y,z)-at(x-1,y,z),at(x,y+1,z)-at(x,y-1,z),at(x,y,z+1)-at(x,y,z-1)];for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,127.5+q[j]*230));d[i*4+3]=H[i]*255;}
    map=new THREE.Data3DTexture(d,N,N,N);map.wrapS=map.wrapT=map.wrapR=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;};
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    #define SUNC sunCol
    #define SKYC skyCol
    #define DARK night
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}`;
  const LEG=`varying vec3 vF,vW;const vec3 sun=vec3(.5013,.6016,-.6217);uniform float seen;const vec3 SUNC=vec3(1.30,1.08,.76),SKYC=vec3(.27,.33,.40);const float DARK=0.;
    float sunny(vec3 n){return seen;}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.19,.16,.115),SKYC,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}`;
  // (hair 1: the coat, `layer` 0..1 from the skin to its tips, each layer the skin once more, farther out, and lying over to where the hair lies.)
  const EAR3=k=>F?F[k].map(v=>v.toFixed(4)).join():'0.,0.,1.';
  const VERT=`attribute vec4 bone,much,hair,tell;uniform mat4 B[${BONES}],here,den;uniform float swell,wind,time,thick;uniform vec4 leaf;varying vec3 vF,vW,vN,vP,vD,vC;varying vec4 vT;varying float vL,vH;varying vec2 vE;
    void main(){mat4 b=B[int(bone.x+.5)]*much.x+B[int(bone.y+.5)]*much.y+B[int(bone.z+.5)]*much.z+B[int(bone.w+.5)]*much.w;vec3 p=position,n=normal;vT=tell;vP=position;vE=hair.xy;vC=hair.xyz;vL=0.;vH=tell.x<.5?hair.w:0.;
      if(tell.x<.5){float lung=smoothstep(-1.0,-.3,p.y)*(1.-smoothstep(.5,.9,p.y))*(1.-smoothstep(.40,.62,abs(p.x)));p+=n*swell*.045*lung;}
      // (An ear, leaf: how far each is folded, right, left; how much its skin flutters; how much it shivers. Folded it is narrow, and flat, in long pleats; its rim and its tip move in the wind.)
      if(tell.x>2.5&&tell.x<4.5){float s=hair.z,u=hair.x,v=hair.y,f=s>0.?leaf.x:leaf.y;vec3 X=vec3(${EAR3('EAX')}),N=vec3(${EAR3('EAN')}),W=vec3(${EAR3('EAW')}),E=vec3(${EAR3('EAR')});X.x*=s;N.x*=s;W.x*=s;E.x*=s;vec3 r=p-E;float a=dot(r,W),h=dot(r,N),l=dot(r,X),b=smoothstep(.02,.30,v),e=smoothstep(.30,1.,abs(u))*smoothstep(.06,.40,v)+.8*smoothstep(.72,1.,v),t=time+s*3.1;
        a*=1.-.58*f*b;h=mix(h,h*.22+.035*cos(u*7.5)*b,f);h+=e*(1.-.75*f)*(leaf.z*(.55*sin(t*7.3+v*6.+u*1.7)+.30*sin(t*17.+v*13.-u*3.)+.15*sin(t*31.+v*21.+u*5.))+leaf.w*sin(t*96.+v*9.+u*4.));l-=.06*f*v;p=E+W*a+N*h+X*l;n=normalize(mix(n,N*sign(dot(n,N)+1e-4),f*.7)+W*f*.45*sin(u*7.5)*b);}
      #ifdef COAT
      vL=(float(gl_InstanceID)+1.)/thick;p+=(n*vL*.80+hair.xyz*(.25*vL+1.0*vL*vL)+vec3(sin(time*1.7+p.y*5.+p.x*3.),0.,cos(time*1.3+p.y*4.))*wind*.05*vL)*hair.w;
      #endif
      vec4 f=modelMatrix*(b*vec4(p,1.));vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*mat3(b)*n;vD=(den*f).xyz;gl_Position=projectionMatrix*viewMatrix*f;}`;
  // den: your frame -> its hole's: x aside, y up, z out of its mouth, for one of size 1; denSun: the sun there. Inside it is dark; the sun comes in only through the mouth.
  const FRAG=env=>`precision highp sampler3D;${env}
    uniform sampler3D noiseMap;uniform float time,flush,thick,cave;uniform vec4 leaf;uniform vec3 denSun;varying vec3 vN,vP,vD,vC;varying vec4 vT;varying float vL,vH;varying vec2 vE;
    vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}
    float cut(vec3 p,vec3 a,vec3 b,float w){vec3 d=b-a;float k=clamp(dot(p-a,d)/dot(d,d),0.,1.);return 1.-smoothstep(w*.4,w,length(p-a-d*k)*(1.+1.6*pow(abs(k*2.-1.),3.)));}
    void main(){
      int s=int(vT.x+.5);vec3 n=normalize(vN),to=normalize(cameraPosition-vW),P=vP;float away=distance(vW,cameraPosition),fine=1.-smoothstep(5.,20.,away);
      float in_=cave*smoothstep(.25,-1.7,vD.z)*(1.-smoothstep(1.7,2.4,length(vD.xy))),open=vT.y*mix(1.,.16,in_),let_=1.;if(vD.z<0.&&in_>0.){let_=0.;if(denSun.z>.03){vec2 h=vD.xy-denSun.xy*(vD.z/denSun.z);let_=mix(1.,1.-smoothstep(.86,1.06,length(h/vec2(1.50,1.00))),cave);}else let_=1.-cave;}
      float k=sunny(n)*let_;
      // ---------- ears ----------
      if(s==3||s==4){
        float u=vE.x,v=vE.y,side=vC.z,e=vT.w,half_=e/(1.-abs(u)+.002);vec4 g=G(vec3(u*2.,v*5.,side),.5),h=G(vec3(u*6.,v*16.,side),.6);
        // (Its rim is worn, never cut: fine nicks and a fringe of hairs. Old wounds: a long slit in the left one, a small one and a hole in the right one.)
        float tear=.016*G(vec3(v*7.,u*4.,side),.35).a+.014*smoothstep(.35,.75,G(vec3(v*46.,u*21.,side+3.),.35).a);
        if(side<0.){if(u>0.)tear=max(tear,.17-6.5*abs(v-.60-.16*(1.-u)-.018*sin(u*8.)));}else{if(u<0.)tear=max(tear,.075-4.2*abs(v-.47+.05*u));vec2 o=vec2((u-.24)*.33,(v-.63)*1.15);if(length(o)-.006*sin(atan(o.y,o.x)*3.+1.)<.017)discard;}
        if(e<tear)discard;
        // Veins: three from its foot, each its own crooked way, with twigs that leave them now here, now there and grow thin; between them a fine net.
        float wob=G(vec3(u*1.1,v*1.7,side*2.),.6).a-.5,vein=0.,px=fwidth(v)*1.3;for(int i=0;i<3;i++){float f=float(i)-1.,c=f*(.10+.42*v*(1.-.35*v))+.95*(G(vec3(v*1.25,f*2.7,side*1.3),.50).a-.5)*smoothstep(0.,.5,v)+.16*(G(vec3(v*5.,f*5.1,side*4.),.50).a-.5),d=abs(u-c),r=.0058*(1.-.85*v)*(f==0.?1.:.75)+.0006;
          vein=max(vein,(1.-smoothstep(r*.3,r*1.4+px,d*half_))*min(1.,r*1.6/(r+px)));float g2=G(vec3(u*2.1+f*3.,v*2.3,side*7.),.55).a,t=v*(6.5+f)+f*1.9-d*(3.1+.8*f)+2.6*(g2-.5)+(u>c?.43:0.),b=abs(fract(t)-.5)/7.,w=.0030*(1.-smoothstep(.02,.42,d))*(1.-.6*v);
          vein=max(vein,(1.-smoothstep(w*.3,w*1.2+px,b))*(1.-smoothstep(.16,.44,d))*smoothstep(.30,.62,G(vec3(floor(t)*1.7,f*2.3,side*3.),.9).a+.12)*.70*min(1.,.0036/(.0016+px)));}
        float net=1.-smoothstep(.0,.045,abs(G(vec3(u*2.4,v*4.2,side*5.),.42).a-.5));vein=max(vein,net*.26*fine);
        // How thick it is: at its foot like leather, towards its rim nearly nothing.
        float thick_=(mix(2.3,.24,smoothstep(.0,.62,v))+.45*(1.-smoothstep(.0,.5,abs(u)))*(1.-v))*mix(.62,1.,smoothstep(.0,.09,e))*(.78+.44*g.a)+vein*(.55-.25*v);
        vec3 c=s==3?mix(vec3(.145,.103,.087),vec3(.222,.163,.138),g.a):mix(vec3(.112,.089,.073),vec3(.196,.162,.132),h.a*.6+g.a*.5);c=mix(c,vec3(.120,.060,.058),vein*(s==3?.50:.22));if(s==4)c*=.80+.40*G(vec3(u*30.,v*9.,side),.5).a;
        if(dot(n,to)<0.)n=-n;n=normalize(n+.13*h.xyz*fine+.05*vec3(0.,cos(v*40.+u*u*5.),0.));
        float back=max(0.,-dot(n,sun));vec3 l=light(n,open*mix(.45,1.,smoothstep(0.,.5,v)),k),through=exp(-thick_*vec3(1.45,2.15,2.45))*(1.-.86*(side>0.?leaf.x:leaf.y));
        c=c*l+(SUNC*(back*.90+.03)*k*.60+SKYC*.12*open)*through*vec3(.92,.80,.70);
        gl_FragColor=vec4(finish(c),1.);return;}
      vec4 g1=G(P,.60),g2=G(P.zxy+3.1,.19),g3=G(P+1.7,.060),g4=G(P.yzx,.022);g4=mix(vec4(0.,0.,0.,.5),g4,fine);
      // Where its hair lies: streaks along it. (Which way: in steps, else the streaks run into wide scales where it turns.)
      vec3 lie=normalize(vC+1e-4),way=normalize(floor(lie*2.5+.5)+1e-4);
      #ifdef COAT
      vec4 s1=G(P,.0190),s2=G(P+5.3,.0050),s3=G(P*vec3(1.,.8,1.)+2.7,.060);/* (each hair a thread that stands on the skin: no streaks needed) */
      #else
      vec3 Q=P-way*dot(P,way)*.86;vec4 s1=G(Q,.026),s2=G(Q+5.3,.0085);
      #endif
      #ifdef COAT
      {float w=vL/(.55+.62*s1.a+.36*s3.a),keep=s2.a+.10*(s1.a-.5),need=mix(.33,.66,w*w*.35+w*.65);if(w>1.||keep<need||vH<.006)discard;
        // (Each hair has its own grey; whole tufts only a little; green and dust where things lie on it.)
        float grey=clamp(.30+1.5*(G(P+8.1,.0105).a-.5)+.75*(g2.a-.5)+.55*(s3.a-.5),0.,1.);vec3 root=vec3(.036,.029,.024),tip=mix(vec3(.105,.084,.065),vec3(.300,.258,.205),grey*grey*.8+grey*.2);tip=mix(tip,vec3(.105,.120,.062),smoothstep(.58,.76,g1.a*.6+g2.a*.4+.08*max(0.,n.y))*.45);
        vec3 c=mix(root,tip,w*w*.4+w*.6),nl=normalize(n+s1.xyz*.22+s2.xyz*.42*fine+lie*.12);float l1=.40+.60*w;gl_FragColor=vec4(finish(c*light(nl,open*l1,k*mix(.5,1.,w))*1.12+c*SUNC*k*.14*pow(1.-max(0.,dot(n,to)),3.)*w),1.);return;}
      #endif
      vec3 c,nl=n,tint=vec3(.6);float gloss=0.;
      if(s==1){   // horn: claws dark, pale and worn at their tips; teeth old and yellow
        float tooth=step(1.40,P.y)*step(abs(P.x),.2),t=vT.z,st=G(vec3(P.x*9.,P.y*3.,P.z*9.),.10).a;c=mix(mix(vec3(.050,.042,.036),vec3(.335,.285,.215),smoothstep(.25,.95,t+.3*(st-.5))),mix(vec3(.30,.215,.11),vec3(.60,.52,.36),smoothstep(.0,.6,t+.4*(st-.5))),tooth);c*=.72+.5*st;gloss=.55;nl=normalize(n+g3.xyz*.14);tint=vec3(.8,.75,.66);}
      else if(s==2){c=mix(vec3(.085,.020,.018),vec3(.24,.070,.055),g2.a)*(.7+.5*g3.a);gloss=.75;nl=normalize(n+g3.xyz*.25);open*=.45;k*=.55;tint=vec3(.9,.7,.65);}
      else{
        // Skin: grey-brown, blotched, in fine folds; on face and hands folds that run across.
        float bare=vT.z,face=smoothstep(1.12,1.34,P.y);vec4 f1=G(vec3(P.x*1.3,P.y*3.6,P.z*2.2),.105),f2=G(vec3(P.x*2.2,P.y*5.2,P.z*3.)+7.,.085);f1.xyz*=vec3(1.3,3.6,2.2)*.4;f2.xyz*=vec3(2.2,5.2,3.)*.3;
        vec3 skin=mix(vec3(.128,.100,.084),vec3(.215,.172,.145),clamp(g1.a*.55+g2.a*.75-.12,0.,1.));float paw=smoothstep(.95,1.5,abs(P.x))*(1.-face);skin=mix(skin,vec3(.070,.058,.052)*(.8+.5*g2.a),paw*.85);skin=mix(skin,vec3(.215,.140,.115),face*.45*smoothstep(1.42,1.72,P.y));skin*=1.-.22*face;skin=mix(skin,vec3(.075,.060,.053),smoothstep(.50,.80,g2.a*.6+g1.a*.45)*.30);
        float fold=smoothstep(.50,.30,f1.a)*.55+smoothstep(.46,.28,f2.a)*.40;skin*=1.-fold*mix(.45,.75,face);
        // (Where its eyes were: dark, and a seam; old scars run over brow, muzzle and shoulder.)
        float hollow=smoothstep(.075,.02,length((vec3(abs(P.x),P.yz)-vec3(.135,1.475,.085))*vec3(.8,.85,1.)));skin*=1.-.55*hollow;vec3 m=vec3(abs(P.x),P.yz);float seam=cut(m,vec3(.082,1.530,.066),vec3(.192,1.426,.082),.009);skin=mix(skin,vec3(.045,.030,.028),seam*.85);
        float scar=max(max(cut(P,vec3(-.05,1.30,.21),vec3(-.215,1.52,.10),.014),cut(P,vec3(.015,1.66,.06),vec3(.115,1.40,.13),.011)),max(cut(P,vec3(-.42,.62,.30),vec3(-.20,.30,.46),.017),cut(P,vec3(-.47,.55,.26),vec3(-.30,.20,.42),.013)));skin=mix(skin,vec3(.47,.36,.32),scar*.75);
        // Under the hair, and from far off in its place: its streaks.
        float coat=(1.-bare)*smoothstep(.004,.03,vH);vec3 hair=mix(vec3(.060,.048,.038),mix(vec3(.150,.118,.090),vec3(.315,.268,.212),clamp(g2.a*.9+g1.a*.8-.42,0.,1.)),smoothstep(.36,.64,s1.a*.6+s2.a*.4));c=mix(skin,hair*mix(.62,1.,smoothstep(12.,26.,away)),coat);
        // Dust of the hole on all that looks up.
        c=mix(c,vec3(.36,.31,.24)*(.7+.6*g3.a),smoothstep(.45,.95,n.y)*.30*smoothstep(.35,.6,g2.a));
        nl=normalize(n+g3.xyz*.16*(1.-coat)+(f1.xyz*.55+f2.xyz*.40)*mix(.45,1.,face)*(1.-coat)+g4.xyz*.12*(1.-coat)+(s1.xyz*.30+s2.xyz*.30)*coat+g2.xyz*.10);gloss=mix(.20,.03,coat)+.35*face*smoothstep(1.66,1.74,P.y);tint=vec3(.75,.68,.62);}
      if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);
      vec3 l=light(nl,open,k),r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.);c=c*l+(s==0?c*vec3(.55,.18,.10)*SUNC*k*.22*smoothstep(-.45,.1,dot(n,sun))*(1.-smoothstep(.1,.5,dot(n,sun))):vec3(0.));
      c+=gloss*(mix(vec3(.10,.09,.07),SKYC,smoothstep(-.35,.6,r.y))*mix(tint*.16,vec3(.45),fz)*open*.6+tint*SUNC*k*(.05*pow(max(0.,dot(r,sun)),6.)+.26*pow(max(0.,dot(r,sun)),30.)));
      gl_FragColor=vec4(finish(c),1.);}`;
  const one=()=>({time:{value:0},swell:{value:0},wind:{value:1},leaf:{value:new THREE.Vector4(0,0,.01,0)},cave:{value:1},flush:{value:0},thick:{value:SHELLS},B:{value:new Float32Array(BONES*16)},den:{value:new THREE.Matrix4()},denSun:{value:new THREE.Vector3(0,.6,.8)},seen:{value:1},noiseMap:{value:noise()}});
  // host: {world, cubes}: the great giant's; null: the small leg.
  // day: a room's own light in place of the small leg's: {sun, sunCol, skyCol, low} (level.daylight; BELL)
  const v3=v=>`vec3(${v.map(e=>e.toFixed(4)).join()})`,lit=q=>LEG.replace('vec3(.5013,.6016,-.6217)',v3(q.sun)).replace('vec3(1.30,1.08,.76)',v3(q.sunCol)).replace('vec3(.27,.33,.40)',v3(q.skyCol)).replace('vec3(.19,.16,.115)',v3(q.low)).replace('vec3(.50,.60,.68)','vec3(.62,.44,.40)');
  function material(host,o={}){
    const {day,...more}=o,u=one(),common={side:THREE.FrontSide,...more};let m;
    if(host){const U=host.cubes.U;m=host.world.shader({...common,uniforms:{...u,here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},vertexShader:VERT,fragmentShader:FRAG(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);}
    else m=new THREE.ShaderMaterial({...common,uniforms:{...u,here:{value:new THREE.Matrix4()}},vertexShader:VERT,fragmentShader:FRAG(o.day?lit(o.day):LEG)});
    return m;
  }
  // Its skin, claws and ears in one; its coat: only the triangles that have hair, drawn SHELLS times.
  let made=null;function shapes(){
    if(made)return made;const P=[],N=[],B=[],W=[],H=[],L=[],I=[],C=[];
    for(const b of [F.solid(),F.hooks(),F.ears()]){const n=P.length/3;for(const [a,l] of [[P,b.P],[N,b.N],[B,b.B],[W,b.W],[H,b.H],[L,b.L]])for(const v of l)a.push(v);for(let i=0;i<b.I.length;i+=3){const t=[b.I[i]+n,b.I[i+1]+n,b.I[i+2]+n];I.push(...t);if(t.every(k=>L[k*4]<.5)&&t.some(k=>H[k*4+3]>.008))C.push(...t);}}
    const g=new THREE.BufferGeometry(),c=new THREE.InstancedBufferGeometry();for(const [k,a,n] of [['position',P,3],['normal',N,3],['bone',B,4],['much',W,4],['hair',H,4],['tell',L,4]]){const q=new THREE.BufferAttribute(new Float32Array(a),n);g.setAttribute(k,q);c.setAttribute(k,q);}
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(I),1));c.setIndex(new THREE.BufferAttribute(new Uint16Array(C),1));c.instanceCount=SHELLS;return made={skin:g,coat:c,corners:P.length/3,triangles:I.length/3,hairy:C.length/3};
  }
  return {LEG,noise,material,shapes,SHELLS,BONES,v3};
})();

// ---------- hands and feet ----------
// Where its four limbs are: they stay where they hold, and step after when it has moved on. H: its den; c: the creature. step(dt) -> [right arm, left arm, right leg, left leg]: {at, n, f} in its own metres (listenerForm.pose), planted: how many hold; o.on(i, place): one comes down there.
function listenerLimbs(H,c,o={}){
  const R=listenerRules,{add,sub,mul,dot,cross,unit,mix3,len,ease}=R,{min,max,sin,PI,exp}=Math,B=c.big,HOMES=[[.70,1.02],[-.70,1.02],[.68,-1.02],[-.68,-1.02]],L=HOMES.map((h,i)=>({h,p:null,n:null,a:null,an:null,b:null,bn:null,k:1,T:.2,free:null}));let was='',from=c.p.slice(),air=0;
  const place=(h,p,f,u,ahead=0)=>{const x=cross(f,u),q=add(add(p,x,h[0]*B),f,h[1]*B+ahead),e=H.under(q,u,1.5*c.size,.9)||H.under(add(q,x,-h[0]*B*.35),u,1.7*c.size,1.3);return e||{p:add(q,u,-c.cling*.8),n:u.slice(),none:true};};
  // In its hole: hands over the rim, feet on the floor.
  function inside(i){const s=c.seat,k=i%2?-1:1,lying=c.st==='sleeps'||c.st==='lies',fx=cross(s.f,s.u);let wide=.42;const put=w=>i<2?add(add(s.m,s.n,w),s.s,(lying?s.to*.30-k*.54:-k*.74)*B):lying?add(add(s.p,fx,k*wide*B),s.f,-.62*B):add(add(s.p,s.n,w),s.s,-k*.55*B),find=w=>H.under(add(put(w),[0,1,0],i<2?-.35*c.size:0),[0,1,0],i<2?.95*c.size:1.3,.45);let q=put(-1.02*B),e=null;if(i<2)for(const w of [.12,0,-.12,-.24,-.36]){q=put(w*c.size);if(e=find(w*c.size))break;}else for(wide of lying?[.42,.28,.14,0,-.15,-.3]:[0]){q=put(-1.02*B);if(e=find(-1.02*B))break;}return e?{p:e.p,n:i<2?unit(add(e.n,s.n,.35)):e.n}:{p:add(q,[0,1,0],R.HOLE.FLOOR*c.size),n:[0,1,0]};}
  function step(dt){
    const den=c.st==='sleeps'||c.st==='rises'||c.perched||c.st==='lies'&&(c.t>R.LIES*.72||c.line&&c.line.back),fly=c.st==='leaps',x=cross(c.f,c.u),speed=dt>0?len(sub(c.p,from))/dt:0,way=speed>.05?unit(sub(c.p,from)):[0,0,0];from=c.p.slice();
    if(fly){air=c.t/c.line.T;const l=c.line;for(let i=0;i<4;i++){const q=L[i],s=i%2?-1:1,front=i<2;
        // It pushes off with its hind feet, stretches, and its hands reach for the place first.
        const mid=front?[s*.50,1.30-.25*sin(air*PI),-.20]:[s*.50,-1.45+.85*ease(.25,.7,air),-.15-.25*sin(air*PI)],w=add(add(add(c.p,x,mid[0]*B),c.f,mid[1]*B),c.u,mid[2]*B);
        if(air>.5&&!q.to){const g=sub(l.q,l.a),f=unit(sub(g,mul(l.n,dot(g,l.n))));q.to=place(q.h,l.q,len(f)>.1?f:c.f,l.n);}
        if(!front&&air<.16&&q.p){continue;}const goal=q.to&&air>(front?.58:.76)?mix3(w,q.to.p,ease(front?.58:.76,front?.97:1,air)):w;q.p=q.p?mix3(q.p,goal,1-exp(-dt*26)):goal;q.n=q.to&&air>.7?q.to.n:c.u.slice();q.k=1;q.f=null;}
      was=c.st;return out(x);}
    if(was==='leaps')for(const q of L){const e=place(q.h,c.p,c.f,c.u);Object.assign(q,{p:e.p,n:e.n,k:1,to:null});}was=c.st;
    const fast=c.st==='runs'?.10:c.st==='homes'?.20:c.st==='lies'?.28:.18,far=c.st==='runs'?.75:c.st==='homes'?.46:.38;
    const round=c.st==='homes'?c.goes/(R.GAIT*c.size):null;
    for(let i=0;i<4;i++){const q=L[i],e=den?inside(i):null;
      if(!q.p){const g=e||place(q.h,c.p,c.f,c.u);q.p=g.p;q.n=g.n;q.k=1;continue;}
      if(q.k<1){q.k=min(1,q.k+dt/q.T);const k=ease(.06,.90,q.k);/* (up, over, and down on it hard) */q.p=add(mix3(q.a,q.b,k),q.bn,sin(min(1,q.k*1.06)**.8*PI)*(c.st==='homes'?.27:.20)*c.size);q.n=unit(mix3(q.an,q.bn,k));if(q.k>=1&&o.on)o.on(i,q);continue;}
      // (It climbs home: each paw in its turn.)
      if(round!==null&&!den){const n=Math.floor(round-R.STEPS[i]);if(q.beat===undefined)q.beat=n;if(n!==q.beat){q.beat=n;const T=.21*c.size,b=place(q.h,c.p,c.f,c.u,(R.HOME*T+R.GAIT*.36*c.size)*max(0,dot(way,c.f)));Object.assign(q,{a:q.p.slice(),an:q.n.slice(),b:b.p,bn:b.n,k:0,T});continue;}}else q.beat=undefined;
      const other=L[i^1],across=L[3-i],g=e||place(q.h,c.p,c.f,c.u),d=len(sub(g.p,q.p));if(d>(round!==null&&!den?1.05:far)*c.size&&(c.st==='runs'?other.k>=1:other.k>=1&&L.filter(q=>q.k<1).length<2&&(across.k<.5||across.k>=1)||d>1.7*c.size)){const n=e||place(q.h,c.p,c.f,c.u,min(.5,speed*q.T*.9+far*.45)*max(0,dot(way,c.f)));Object.assign(q,{a:q.p.slice(),an:q.n.slice(),b:n.p,bn:n.n,k:0,T:fast});}
    }
    return out(x);
  }
  // (Told in its own metres; the fingers: on along its body for the hands, up and out for the feet; over the rim they hang down.)
  function out(x){const own=v=>[dot(v,x),dot(v,c.f),dot(v,c.u)],den=(c.st==='sleeps'||c.st==='rises'||c.perched)&&c.seat;return L.map((q,i)=>{const s=i%2?-1:1,g=api.ends&&api.ends[i].easy;let w=i<2?(den?add(mul(c.seat.n,.75),[0,-1,0],.55):add(mul(c.f,1),x,s*.28)):add(mul(c.f,den?-.6:.25),x,s);/* (Its fingers point where it is easy for the wrist as it puts the paw down; there it stays, and turns only slowly.) */if(g){const e=unit(add(add(mul(x,g[0]),c.f,g[1]),c.u,g[2])),to=den?unit(add(unit(w),e,i<2?.35:1.4)):e;q.w=!q.w||q.k<1||!q.p?to:unit(mix3(q.w,to,.02));w=q.w;}
    return {at:mul(own(add(sub(q.p,c.p),q.n,.075*c.size)),1/B),n:own(q.n),f:own(unit(w))};});}
  const api={step,L,ends:null,home(){for(const q of L)q.p=q.w=null;}};return api;
}

// ---------- its hole in the great giant's rock ----------
// His near rock (look.js) is made as if there were no hole: each dot of it that lies in one is left out, and the hole's own walls are drawn, in the same rock. So a hole can be anywhere, and nothing of him has to be made anew. (What hands and feet find: near.js, S.less.)
// listenerHoles(scene, host, H, own): own: the rock as it is made, without holes. -> view(): each picture. MANY: so many at once, the nearest.
function listenerHoles(scene,host,H,own){
  const R=listenerRules,{add,sub,mul,dot,unit,ease}=R,{sin,cos,min,max,PI,hypot}=Math,MANY=4,M4=THREE.Matrix4,cubes=host.cubes,C=cubes.dens||(cubes.dens={at:{value:Array.from({length:MANY},()=>new M4())},n:{value:0},all:[]}),{W,H:HIGH,DEEP,FLOOR}=R.HOLE,X=new M4();
  // (dens: your frame -> each hole's own: x aside, y up, z out of its mouth, for one of size 1. holed: R.dig once more.)
  const GLSL=`uniform mat4 dens[${MANY}];uniform float denN;bool holed(vec3 f){for(int i=0;i<${MANY};i++){if(float(i)>=denN)break;vec3 q=(dens[i]*vec4(f,1.)).xyz;float w=q.z,s=q.x,v=q.y;if(abs(v)>1.9||w<-4.||w>2.2||abs(s)>2.6)continue;
      float r=.075*sin(s*2.3+v*1.9+1.3*sin(w*1.1+v))+.050*sin(v*4.7-s*3.1+w*2.3)+.022*sin(s*9.1+w*6.3+2.*sin(v*5.)),k=1.-.20*smoothstep(-.2,-2.8,w)+.16*smoothstep(-.5,.5,w),a=(length(vec2(s/(${W}*k),(v+.05)/(${HIGH}*k)))-1.)*${(HIGH*.86).toFixed(4)}*k+r,b=${FLOOR}-.10*smoothstep(0.,.6,w)+r*.4-v;if(max(max(a,b),-(w+${DEEP.toFixed(2)})+r)<0.)return true;}return false;}
    void main(){`;
  const open=m=>{if(!m||m.userData.holed||!/varying vec3[^;]*\bvF\b/.test(m.fragmentShader))return;m.userData.holed=true;m.uniforms.dens=C.at;m.uniforms.denN=C.n;m.fragmentShader=m.fragmentShader.replace('void main(){',()=>GLSL+'if(holed(vF))discard;');m.needsUpdate=true;};
  for(const m of [cubes.mat,cubes.fast&&cubes.fast.mat,cubes.fast&&cubes.fast.depth])open(m);if(!cubes.fast)cubes.shades.traverse(o=>open(o.material));
  // The walls of one: rings from before its mouth to its end, each corner where the hollow ends that way. What of them stands out of the rock is left out.
  function walls(c){
    const s=c.seat,k=c.size,N=56,M=34,P=[],Q=[],B=[],G=[],J=[],Z=[],I=[],O=s.m.map(Math.round),at=(w,a,v)=>add(add(add(s.m,s.n,w*k),s.s,a*k),[0,1,0],v*k),way=(w,a,v)=>{const e=.02,n=unit([R.dig(w,a-e,v)-R.dig(w,a+e,v),R.dig(w,a,v-e)-R.dig(w,a,v+e),R.dig(w-e,a,v)-R.dig(w+e,a,v)]);return unit(add(add(mul(s.s,n[0]),[0,1,0],n[1]),s.n,n[2]));};
    const put=(w,a,v)=>{const p=at(w,a,v),n=way(w,a,v),deep=ease(.3,-2.4,w);P.push(...sub(p,O));Q.push(...n);B.push(...n);G.push(0);J.push(1-.80*deep*(.75+.25*max(0,-n[1])),.45,.85-.70*deep,0);Z.push(own(...p));};
    for(let j=0;j<=M;j++){/* (the last ring lies in the rock: a point, and it is closed) */const w=1.1-(DEEP+1.27)*(j/M)**.9;for(let i=0;i<N;i++){const f=i/N*2*PI,x=cos(f),y=sin(f);let lo=0,hi=2.4;if(R.dig(w,0,-.05)>=0)hi=0;else for(let q=0;q<18;q++){const m=(lo+hi)/2;if(R.dig(w,x*m,-.05+y*m)<0)lo=m;else hi=m;}put(w,x*hi,-.05+y*hi);}}
    for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;I.push(a,a+N,b,b,a+N,b+N);}
    const g=new THREE.BufferGeometry();for(const [n,a,z] of [['position',P,3],['normal',Q,3],['base',B,3],['gap',G,1],['info',J,4],['made',Z,1]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,z));g.setIndex(I);
    const home=host.world.giant.uniforms.home.value[H.n],m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...cubes.U,ring:{value:new THREE.Vector4(-10,1e4,0,80)},lie:{value:1e5},spot:{value:new THREE.Vector3(home.x+O[0]/10,home.y+O[1]/10,home.z+O[2]/10)},bone:{value:H.n}},
      vertexShader:cubes.vertex.replace('void main(){','attribute float made;varying float vMade;void main(){vMade=made;'),fragmentShader:cubes.text2.replace('void main(){','varying float vMade;void main(){if(vMade>.035)discard;')}),o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.name='listener hole';o.org=O;scene.add(o);return o;
  }
  cubes.text2=cubes.text2||cubes.mat.fragmentShader.replace(/uniform mat4 dens[\s\S]*?if\(holed\(vF\)\)discard;/,'void main(){');
  const mine=H.list.map(c=>({c,o:null,m:new M4(),far:1e9}));C.all.push(...mine);
  function view(E,on){
    for(const q of mine){const s=q.c.seat;q.on=on&&!!s;if(q.o)q.o.visible=q.on;if(!q.on)continue;if(!q.o)q.o=walls(q.c);const k=1/q.c.size;q.o.matrix.fromArray(H.fro).multiply(X.makeTranslation(...q.o.org));X.set(s.s[0]*k,s.s[1]*k,s.s[2]*k,-dot(s.s,s.m)*k,0,k,0,-s.m[1]*k,s.n[0]*k,s.n[1]*k,s.n[2]*k,-dot(s.n,s.m)*k,0,0,0,1);q.m.fromArray(H.to).premultiply(X);const p=q.o.matrix.elements;q.far=hypot(p[12]-E.x,p[13]-E.y,p[14]-E.z);}
    // (All dens of all walls: the nearest ones.)
    const l=C.all.filter(q=>q.on).sort((a,b)=>a.far-b.far).slice(0,MANY);C.n.value=l.length;l.forEach((q,i)=>C.at.value[i].copy(q.m));
  }
  return {view,mine};
}

// ---------- one den ----------
function listenerLook(scene,level,H){
  const R=listenerRules,F=listenerForm,S=listenerStuff,{sin,cos,min,max,abs,hypot,exp,PI,floor,atan2}=Math,{add,sub,mul,dot,cross,unit,mix,mix3,ease,len}=R,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,M4=THREE.Matrix4,V3=THREE.Vector3,Y=[0,1,0],SHOW=150,DAY=!host&&level.daylight||null/* BELL */,SUN=DAY?DAY.sun:[.5013,.6016,-.6217],TINT=DAY&&DAY.tint?'*'+S.v3(DAY.tint):''/* BELL: nest and rubbed rock in that light */;
  const X=new M4(),FRO=new M4(),v0=new V3(),rnd=Math.random,shape=S.shapes();
  const mesh=(g,m,order=0)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=order;o.visible=false;scene.add(o);return o;};
  // (Its shadow on the great giant is his own near rock's: the same map, one more thing in it.)
  const depth=host?new THREE.ShaderMaterial({uniforms:{B:{value:null}},vertexShader:`attribute vec4 bone,much;uniform mat4 B[${S.BONES}];void main(){mat4 b=B[int(bone.x+.5)]*much.x+B[int(bone.y+.5)]*much.y+B[int(bone.z+.5)]*much.z+B[int(bone.w+.5)]*much.w;gl_Position=projectionMatrix*modelViewMatrix*(b*vec4(position,1.));}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}):null;
  const cast=B=>{if(!host||!host.cubes.shades)return null;const m=depth.clone();m.uniforms.B.value=B;const s=new THREE.Mesh(shape.skin,m);s.frustumCulled=false;s.matrixAutoUpdate=false;s.visible=false;host.cubes.shades.add(s);return s;};
  const dens=H.list.map((c,i)=>{
    const m=S.material(host,{day:DAY}),w=S.material(host,{day:DAY,defines:{COAT:1}});for(const k of ['time','swell','wind','leaf','cave','B','den','denSun','seen'])w.uniforms[k]=m.uniforms[k];const o=mesh(shape.skin,m),coat=new THREE.InstancedBufferGeometry();for(const k in shape.coat.attributes)coat.setAttribute(k,shape.coat.attributes[k]);coat.setIndex(shape.coat.index);coat.instanceCount=S.SHELLS;const q=mesh(coat,w,1);o.name='listener';q.name='listener coat';
    // What its body does by itself: twitches, breath, where it looks: each eased towards what it should be. (s: how it stands just now.)
    return {c,m,w,o,q,coat,twin:cast(m.uniforms.B.value),limbs:listenerLimbs(H,c,{on:(k,l)=>{if(c.st==='homes'||c.st==='runs')crumble(l.p,l.n,c.st==='runs'?5:2);}}),t:i*2.7,lit:1,look:0,s:{arch:.25,side:0,aside:0,up:-.22,tilt:0,push:0,down:0,ears:[{x:0,y:1,z:.3,turn:0,curl:.45},{x:0,y:1,z:.3,turn:0,curl:.42}]},tw:[0,0],next:[1.5,2.2],scan:[0,0],scanAt:0,swell:0,push:0,bed:null};});

  // ---------- its shadow on the rock ----------
  // A net laid on the rock; what of the sun and of the sky its body keeps from each place is worked out there from thirteen rounded sticks: trunk, neck, head, ears, limbs.
  const NET=27,WIDE=3.7,STICKS=14;
  const net=()=>{const n=NET,g=new THREE.BufferGeometry(),P=new THREE.BufferAttribute(new Float32Array(n*n*3),3),Q=new THREE.BufferAttribute(new Float32Array(n*n*3),3),W=new THREE.BufferAttribute(new Float32Array(n*n),1),I=[];for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const e=j*n+i;I.push(e,e+1,e+n,e+1,e+n+1,e+n);}g.setAttribute('position',P);g.setAttribute('normal',Q);g.setAttribute('w',W);g.setIndex(I);
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{A:{value:Array.from({length:STICKS},()=>new THREE.Vector4())},Z:{value:Array.from({length:STICKS},()=>new THREE.Vector4())},sun:{value:new V3(...SUN)},day:{value:1}},
      vertexShader:'attribute float w;varying vec3 p,n;varying float k;void main(){p=position;n=normal;k=w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform vec4 A[${STICKS}],Z[${STICKS}];uniform vec3 sun;uniform float day;varying vec3 p,n;varying float k;
        void main(){if(k<.02)discard;float s=1.,a=1.;vec3 q=p+n*.03;for(int i=0;i<${STICKS};i++){vec3 u=A[i].xyz,v=Z[i].xyz-u,w=q-u;float r=A[i].w,B=dot(sun,v),C=dot(v,v),D=dot(sun,w),E=dot(v,w),m=C-B*B,t=clamp(m>1e-5?(E-B*D)/m:0.,0.,1.),h=max(0.,B*t-D);t=clamp((E+B*h)/C,0.,1.);vec3 c=w+sun*h-v*t;float d=length(c),soft=.03+.055*h;s*=1.-day*step(.01,h)*(1.-smoothstep(r-soft,r+soft*1.2,d));
            t=clamp(E/C,0.,1.);d=max(0.,length(w-v*t)-r);a*=1.-.55*exp(-d*6.5)*(.4+.6*max(0.,dot(n,normalize(v*t-w))));}
          float dark=(1.-s)*.62+(1.-a)*.55*(1.-.5*(1.-s));dark*=k;if(dark<.01)discard;gl_FragColor=vec4(.032,.030,.036,dark);}`});
    return {P,Q,W,D:new Float32Array(NET*NET),m,o:mesh(g,m,-1),at:null,row:NET,done:false,n:null,org:[0,0,0]};};
  const nets=dens.map(()=>[net(),net()]);
  // Lay it at a place, a few rows a picture.
  function lay(N,p,n,rows){
    if(!N.at||len(sub(p,N.at))>.5||dot(n,N.n)<.9){N.at=p.slice();N.n=n.slice();N.row=0;N.done=false;const s=abs(n[1])>.9?[1,0,0]:unit(cross(Y,n));N.s=s;N.t=cross(n,s);N.org=p.map(Math.round);N.o.visible=false;}
    for(let r=0;r<rows&&N.row<NET;r++,N.row++)for(let i=0;i<NET;i++){const x=(i/(NET-1)*2-1),y=(N.row/(NET-1)*2-1),q=add(add(add(N.at,N.s,x*WIDE),N.t,y*WIDE),N.n,1.1),d=H.F(...q)>.03?H.rock(q,mul(N.n,-1),3.4):Infinity,ok=d<3.4,g=ok?add(q,N.n,-d):N.at,m=ok?H.slope(g,.14):N.n,w=add(g,m,.02),k=N.row*NET+i,e=max(abs(x),abs(y));N.P.setXYZ(k,w[0]-N.org[0],w[1]-N.org[1],w[2]-N.org[2]);N.Q.setXYZ(k,...m);N.W.setX(k,ok&&dot(m,N.n)>.05?1-ease(.8,1,e):0);N.D[k]=ok?d:99;}
    // (Where the rock leaps, at the edge of a bulge, a cell would hang in the air: none of its corners has any shadow.)
    if(N.row>=NET&&!N.done){const D=N.D,most=3*WIDE*2/(NET-1);for(let j=0;j<NET;j++)for(let i=0;i<NET;i++){const k=j*NET+i,d=D[k];let bad=d>9;for(let v=-1;v<2&&!bad;v++)for(let u=-1;u<2;u++){const a=i+u,b=j+v;if(a>=0&&b>=0&&a<NET&&b<NET&&abs(D[b*NET+a]-d)>most){bad=true;break;}}if(bad)N.W.setX(k,0);}N.done=true;N.P.needsUpdate=N.Q.needsUpdate=N.W.needsUpdate=true;}
  }
  let sunHis=SUN;const holes=host?listenerHoles(scene,host,H,H.made0||H.F):null;
  function shade(q,N,day){N.o.visible=N.done;if(!N.done)return;const u=N.m.uniforms;q.sticks.forEach(([a,b,r],i)=>{u.A.value[i].set(a[0]-N.org[0],a[1]-N.org[1],a[2]-N.org[2],r);u.Z.value[i].set(b[0]-N.org[0],b[1]-N.org[1],b[2]-N.org[2],0);});u.sun.value.set(...sunHis);u.day.value=day;N.o.matrix.copy(FRO).multiply(X.makeTranslation(...N.org));}

  // ---------- round its hole: the rock is rubbed smooth and dark where it goes in and out, scratched all about, and pale dirt has run down from the rim ----------
  function bed(q){
    const c=q.c,s=c.seat,k=c.size,n=33,P=[],A=[],I=[],O=s.m.map(Math.round);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*3.3,y=(j/(n-1))*6.6-4.4,g=add(add(add(s.m,s.s,-x*k),Y,y*k),s.n,2.2),d=H.F(...g)>.03?H.rock(g,mul(s.n,-1),3.9):Infinity,ok=d<3.9;P.push(...sub(add(g,s.n,-(ok?d:2.2)+.03),O));/* (its last number: how far outside the mouth, m) */A.push(x,y,ok?R.dig(0,-x,y)+2:0);}
    for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const e=j*n+i;if([e,e+1,e+n,e+n+1].every(v=>A[v*3+2]>0)&&abs(P[e*3]*s.n[0]+P[e*3+2]*s.n[2]-P[(e+n+1)*3]*s.n[0]-P[(e+n+1)*3+2]*s.n[2])<.8*k)I.push(e,e+1,e+n,e+1,e+n+1,e+n);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('a',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);
    const o=mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{day:{value:1}},vertexShader:'attribute vec3 a;varying vec3 v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float day;varying vec3 v;float h(float n){return fract(sin(n*78.233)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
        float line(vec2 p,vec2 a,vec2 b,float w){vec2 d=b-a;float k=clamp(dot(p-a,d)/dot(d,d),0.,1.),r=length(p-a-d*k),e=max(fwidth(r),.002),t=w*(1.-.75*abs(k*2.-1.));return (1.-smoothstep(t,t+e,r))*min(1.,w/e*1.6);}
        void main(){vec2 q=v.xy;float r=length(q/vec2(1.62,1.12)),rough=no(q*2.6)*.6+no(q*7.)*.4,a=(1.-smoothstep(1.05,1.75,r+(rough-.5)*.7))*.50;vec3 c=vec3(.050,.040,.032);
          // Four claws side by side, again and again, mostly below and beside.
          float s=0.;for(int i=0;i<13;i++){float n=float(i),w=-1.57+(h(n+3.)-.5)*4.6,d=1.06+.34*h(n+20.),t=w+(h(n+40.)-.5)*1.1,l=.16+.26*h(n+60.);vec2 o=vec2(cos(w)*1.62,sin(w)*1.12)*d,e=vec2(cos(t),sin(t)),x=vec2(-e.y,e.x)*.085;for(int j=0;j<4;j++){float k=float(j)-1.5;s=max(s,line(q,o+x*k-e*l*(1.-.12*abs(k)),o+x*k*1.12+e*l*(.8+.3*h(n*4.+float(j))),.015));}}
          c=mix(c,vec3(.40,.345,.27)*day,s*.9);a=max(a,s*.46);
          float p=0.;for(int i=0;i<11;i++){float n=float(i)+100.,x=(h(n)-.5)*2.3,l=.5+2.7*h(n+10.)*h(n+20.),y=-.98-.10*h(n+50.)-q.y,k=clamp(y/l,0.,1.),w=(.025+.055*h(n+30.))*(1.-.55*k);if(y>0.&&y<l+.05)p=max(p,(1.-smoothstep(w*.35,w*1.35+fwidth(q.x),abs(q.x-x-.06*sin(q.y*3.+n))))*(1.-smoothstep(l*.7,l,y)));}
          p*=.35+.65*smoothstep(.2,.6,no(q*vec2(17.,7.)));c=mix(c,vec3(.50,.46,.38)*day,p*.85);a=max(a,p*.40);a*=smoothstep(2.06,2.30,v.z);if(a<.01)discard;gl_FragColor=vec4(c${TINT},a);}`}),-2);o.name='listener bed';o.org=O;return o;
  }

  // ---------- its nest: old dry stuff over the floor of the hole, trodden flat where it lies ----------
  function nest(q){
    const c=q.c,s=c.seat,k=c.size,n=25,m=31,P=[],A=[],I=[],O=s.m.map(Math.round);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*1.75,w=.42-(j/(m-1))*3.4,g=add(add(add(s.m,s.n,w*k),s.s,x*k),Y,.1*k),e=H.F(...g)>.02?H.rock(g,[0,-1,0],1.5*k):Infinity,ok=e<1.5*k,h=(.035+.07*ease(.45,1.1,hypot(x/1.35,(w+1.15)/1.7))*(1-ease(1.1,1.35,hypot(x/1.35,(w+1.15)/1.7)))+.03*F.hash(i,j,3))*k;const low=(R.HOLE.FLOOR+.1)*-k;P.push(...sub(add(g,Y,-(ok&&abs(e-low)<.34*k?e:low)+h),O));/* (its last number: how far from the walls, m; less than 0: no floor there) */A.push(x,w,ok&&abs(e-low)<.34*k?-R.dig(min(w,-.02),x,R.HOLE.FLOOR+.22):-.5);}
    for(let j=0;j<m-1;j++)for(let i=0;i<n-1;i++){const e=j*n+i;I.push(e,e+1,e+n,e+1,e+n+1,e+n);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('a',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);g.computeVertexNormals();
    const o=mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:true,side:THREE.DoubleSide,uniforms:{day:{value:1},sun:{value:0}},vertexShader:'attribute vec3 a;varying vec3 v,n;void main(){v=a;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float day,sun;varying vec3 v,n;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
        void main(){vec2 q=v.xy;float e=max(-v.z,q.y-.02)+(no(q*5.)-.5)*.16+(no(q*23.)-.5)*.14;if(e>0.)discard;float t=0.,b=0.;
          // Stalks, thin sticks, hair: many short strokes over one another.
          for(int i=0;i<9;i++){float n=float(i),w=no(q*1.6+n*7.)*6.3+n*1.7;vec2 d=vec2(cos(w),sin(w)),u=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)));u.y+=.05*sin(u.x*4.+n);vec2 c=vec2(floor(u.x/.30+h2(vec2(floor(u.y/.017),n))),floor(u.y/.017));float r=h2(c+n*3.1),k=smoothstep(.5,.15,abs(fract(u.y/.017)-.5))*step(.52,r);if(k>.3){t=.35+.65*fract(r*17.);b=k;}}
          vec3 c=mix(vec3(.055,.042,.030),mix(vec3(.15,.11,.070),vec3(.30,.235,.15),t),b*.85)*(.6+.6*no(q*2.3));float deep=smoothstep(.3,-2.2,q.y);c*=mix(1.,.28,deep)*(.62+.75*sun*smoothstep(-1.2,.1,q.y))*day;gl_FragColor=vec4(pow(c,vec3(1./1.65))${TINT},1.);}`}),-1);o.name='listener nest';o.org=O;return o;
  }

  // ---------- dust and crumbs ----------
  const N=180,bits=[],puff=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const [a,b,c]=[0,1,2].map(()=>new THREE.InstancedBufferAttribute(new Float32Array(N*4),4));g.setAttribute('a',a);g.setAttribute('b',b);g.setAttribute('c',c);g.instanceCount=0;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{noiseMap:{value:S.noise()},day:{value:new V3(1,1,1)}},
      vertexShader:'attribute vec4 a,b,c;varying vec2 q;varying vec4 k,l;void main(){q=position.xy;k=b;l=c;vec4 e=modelViewMatrix*vec4(a.xyz,1.);float s=sin(b.y*6.+b.z*.4),d=cos(b.y*6.+b.z*.4);e.xy+=mat2(d,s,-s,d)*position.xy*a.w;gl_Position=projectionMatrix*e;}',
      fragmentShader:`precision highp sampler3D;uniform sampler3D noiseMap;uniform vec3 day;varying vec2 q;varying vec4 k,l;void main(){float r=length(q);if(r>1.)discard;
        if(l.a>.5){if(r>.72+.25*sin(atan(q.y,q.x)*3.+k.y*9.))discard;gl_FragColor=vec4(l.rgb*day*(.75+.35*q.y),k.x);return;}
        float n=texture(noiseMap,vec3(q*.16+k.y*3.7,k.y+k.z*.05)).a*.6+texture(noiseMap,vec3(q*.42+k.y*1.7,k.y*2.+k.z*.08)).a*.4,a=(1.-smoothstep(.20,.95,r+(n-.5)*1.5))*k.x;if(a<.01)discard;gl_FragColor=vec4(l.rgb*day*(.80+.30*q.y+.3*(n-.5)),a);}`});
    const o=mesh(g,m,5);o.name='listener dust';return {o,g,m,a,b,c};})();
  const bit=o=>{if(bits.length>=N-4)bits.shift();bits.push({v:[0,0,0],r:.2,grow:0,a:.5,life:1,t:0,c:[.58,.50,.39],g:0,drag:2,hard:0,s:rnd()*9,...o});},some=k=>[(rnd()-.5)*2*k,(rnd()-.5)*2*k,(rnd()-.5)*2*k];
  function crumble(p,n,k,v=1){for(let i=0;i<k;i++)bit({p:add(p,some(.12)),v:add(mul(n,(.5+1.4*rnd())*v),some(.8*v)),r:.014+.032*rnd()*rnd(),a:1,life:1.4,g:15,drag:.2,hard:1,c:rnd()<.5?[.44,.38,.29]:[.32,.27,.21]});if(rnd()<.7)bit({p:p.slice(),v:add(mul(n,.5*v),some(.2)),r:.09,grow:.45,a:.28,life:.9,g:.3});}
  function burst(p,n,k){for(let i=0;i<15*k;i++)bit({p:add(p,some(.5)),v:add(mul(n,.8+2.2*rnd()),some(2.2)),r:.20+.22*rnd(),grow:1.2+.9*rnd(),a:.40,life:1+.9*rnd(),drag:2.6,g:.5});for(let i=0;i<26*k;i++)bit({p:add(p,some(.7)),v:add(mul(n,1.5+4*rnd()),some(3)),r:.02+.055*rnd()*rnd(),a:1,life:1.6,g:17,drag:.2,hard:1,c:rnd()<.5?[.46,.39,.30]:[.33,.28,.21]});}
  function on(e){
    const c=e.c,q=dens[H.list.indexOf(c)];
    if(e.type==='lands')burst(e.at,e.n,1);else if(e.type==='leaps')burst(add(c.p,c.u,-c.cling),c.u,.45);else if(e.type==='rises'){for(let i=0;i<5;i++)crumble(add(add(c.seat.m,c.seat.s,(rnd()-.5)*2.2),Y,-.8*c.size),c.seat.n,3,.7);}
    else if(e.type==='struck'&&e.at){const n=e.n||unit(sub(e.at,c.p));for(let i=0;i<9;i++)bit({p:e.at.slice(),v:add(mul(n,1+2*rnd()),some(1)),r:.07+.07*rnd(),grow:.7,a:.45,life:.7,c:[.40,.34,.27]});for(let i=0;i<14;i++)bit({p:e.at.slice(),v:add(mul(n,1.5+2*rnd()),some(1.4)),r:.012+.02*rnd(),a:.9,life:.8,g:8,drag:1.5,hard:1,c:[.22,.18,.14]});if(q){q.tw[0]=q.tw[1]=1;}}
    else if(e.type==='breath'){/* dust off the rim before its nose */const s=c.seat,p=add(add(c.p,c.f,c.big*1.75),c.u,-.12*c.big);for(let i=0;i<4;i++)bit({p:add(p,some(.10)),v:add(mul(s.n,.45+.3*rnd()),[0,-.25,0]),r:.07,grow:.30,a:.20,life:1.3,drag:1.6,wait:1.9+.1*i});}
    else if(e.type==='beat'&&q){q.push=1;}
  }

  // ---------- how it stands just now ----------
  const calm=(v,to,k,dt)=>v+(to-v)*(1-exp(-dt*k));
  function stance(q,dt,clock){
    const c=q.c,s=q.s,x=cross(c.f,c.u),own=v=>[dot(v,x),dot(v,c.f),dot(v,c.u)],sleeps=c.st==='sleeps',den=sleeps||c.st==='lies',up=c.st==='listens'||c.st==='homes';q.t+=dt;
    // Where it hears something: as its own body sees it.
    let to=[0,1,0];if(c.heard){const h=add(add(c.p,c.f,c.big*1.2),c.u,.1),d=sub(c.st==='signs'&&c.line?c.line.q:c.heard,h);to=len(d)>.4?unit(own(d)):[0,1,0];}
    // It listens round: its head goes in short jerks, and stops; each ear has its own way.
    if((q.scanAt-=dt)<=0){q.scanAt=.45+.75*rnd();q.scan=up?[(rnd()-.5)*1.7,(rnd()-.3)*.7]:[0,0];}
    const aside=max(-1.25,min(1.25,atan2(to[0],to[1])+(up?q.scan[0]:0))),high=max(-.55,min(.95,atan2(to[2],hypot(to[0],to[1])||1e-3)+(up?q.scan[1]:0))),k=c.head,quick=c.st==='listens'?16:9;
    s.aside=calm(s.aside,aside*k*(c.perched?.8:1),quick,dt);s.up=calm(s.up,mix(den&&!c.perched?-.20:-.10,high*.8+.10,k),quick,dt);s.tilt=calm(s.tilt,(up?q.scan[0]*.35:0)*k+(sleeps?.06:0),6,dt);
    for(let i=0;i<2;i++){const e=s.ears[i],g=i?-1:1;q.next[i]-=dt;if(q.next[i]<=0){q.next[i]=(c.step||up?.5:2.6)+rnd()*(up?1.1:3.5);q.tw[i]=(sleeps&&!c.step?.55:.8)*(.6+.8*rnd());}q.tw[i]*=exp(-dt*(sleeps?5:7));
      const w=up?[to[0]+g*(.5+.7*sin(q.t*1.1+i*2)),to[1]+.4*sin(q.t*.8+i),to[2]+.3]:to;e.x=calm(e.x,w[0],12,dt);e.y=calm(e.y,w[1],12,dt);e.z=calm(e.z,w[2],12,dt);e.turn=.55*q.tw[i]*sin(q.t*34+i)+(c.st==='signs'?.05*sin(q.t*70+i*2):0);e.curl=calm(e.curl,mix(.50,c.st==='leaps'?.55:.10,c.ears),9,dt);}
    const gait=c.goes/(R.GAIT*c.size)*2*PI;
    const sign=c.st==='signs'?ease(0,.55,c.t):0,hit=c.st==='listens'&&c.t<1?exp(-c.t*8):0;q.push*=exp(-dt*9);
    s.arch=calm(s.arch,sleeps?.30:c.st==='signs'?.45+.35*sign:c.st==='leaps'?-.35:c.st==='runs'?.25+.40*sin(c.goes*2.7):c.st==='homes'?.20+.09*sin(gait*2+.6):c.perched?.1:.28,c.st==='leaps'||c.st==='runs'?22:8,dt)+hit*.05;s.side=calm(s.side,c.st==='homes'?.17*sin(gait+.5):0,10,dt);s.roll=calm(s.roll||0,c.st==='homes'?.13*sin(gait+2.1):0,10,dt);
    // Its breath: slow and deep asleep; it holds it as it listens.
    const b=c.breath/R.BREATH,deep=sleeps&&!c.step?(b<.42?ease(0,.42,b):1-ease(.42,.86,b)):c.step||c.st==='listens'?.55:.5+.35*sin(q.t*5);q.swell=calm(q.swell,deep*(sleeps?1:.6),sleeps&&!c.step?8:5,dt);
    const back=c.st==='signs'?.26*sign+.05*q.push:0,low=(c.st==='signs'&&!c.perched?.16*sign:0)+hit*.22+(c.st==='homes'?.055+.055*cos(gait*2-.4):0);s.push=calm(s.push,back,14,dt);s.down=calm(s.down,low,hit?40:10,dt);
    const shake=c.st==='signs'?.012*sign*sin(q.t*88):0,p=add(add(add(c.p,c.f,-s.push*c.size),c.u,-s.down*c.size+(sleeps?.012*q.swell:0)),x,shake),L=q.limbs.step(dt),off=own(mul(sub(p,c.p),1/c.big));for(const l of L)l.at=sub(l.at,off);
    const ears=s.ears.map((e,i)=>({up:max(0,min(1,c.ears+(sleeps&&!c.step?.26*q.tw[i]:0)))*(c.st==='leaps'?.45:1),to:[e.x,e.y,e.z],turn:e.turn,curl:e.curl})),M=F.pose({arch:s.arch,side:s.side,roll:s.roll,look:[s.aside,s.up],tilt:s.tilt,jaw:-.085+c.jaw*1.05+(c.st==='signs'?.10*q.push:0),ears,limbs:L});q.limbs.ends=F.pose.ends;
    // (How far each is folded, how its thin skin moves: wind, speed, and the shiver of the sign.)
    {const f=i=>1-ease(.06,.60,ears[i].up),fast=c.st==='leaps'?.085:c.st==='runs'?.045:.013+.012*(H.gust||0);q.flut=calm(q.flut||0,sleeps&&!c.step?.006:fast,7,dt);q.m.uniforms.leaf.value.set(f(0),f(1),q.flut,.0055*sign+.004*max(q.tw[0],q.tw[1]));}
    q.m.uniforms.B.value.set(M);q.p=p;
    // The sticks that throw its shadow, in his metres.
    const B=c.big,w=v=>add(add(add(p,x,v[0]*B),c.f,v[1]*B),c.u,v[2]*B),J=F.pose,at=(j,v)=>w(j.at(v)),st=[];st.push([at(J.hind,[0,-.80,0]),at(J.hind,[0,-.15,0]),.37*B],[at(J.chest,[0,-.1,0]),at(J.chest,[0,.45,.08]),.45*B],[at(J.neck,[0,.66,.08]),at(J.head,[0,1.2,.03]),.27*B],[at(J.head,[0,1.2,.03]),at(J.head,[0,1.6,-.06]),.14*B]);
    for(const i of [5,7]){const o=i*16,o2=(i+1)*16,g=i===5?1:-1,e=F.EAR,a=[e[0]*g,e[1],e[2]],tip=[a[0]+.42*g*F.EARS,a[1]-.1*F.EARS,a[2]+.90*F.EARS],T=(o,v)=>[M[o]*v[0]+M[o+4]*v[1]+M[o+8]*v[2]+M[o+12],M[o+1]*v[0]+M[o+5]*v[1]+M[o+9]*v[2]+M[o+13],M[o+2]*v[0]+M[o+6]*v[1]+M[o+10]*v[2]+M[o+14]];st.push([w(mix3(T(o,a),T(o2,tip),.25)),w(mix3(T(o,a),T(o2,tip),.85)),.21*B]);}
    for(const [i,e] of J.ends.entries())st.push([w(e.S),w(e.E),(i<2?.165:.175)*B],[w(e.E),w(e.T),(i<2?.115:.10)*B]);q.sticks=st;
  }
  const sunAt=(p,n)=>{const a=add(p,n,.5);for(let t=0,i=0;t<18&&i<40;i++){const f=H.F(...add(a,sunHis,t));if(f<.04)return 0;t+=max(.15,min(f,2)*.8);}return 1;};

  // ---------- each picture ----------
  function view(camera,dt,on,clock){
    const wait=!!(level.body&&level.body.S.wait);if(!on&&!wait){for(const q of dens){q.o.visible=q.q.visible=false;if(q.twin)q.twin.visible=false;if(q.bed)q.bed.visible=q.nest.visible=false;}for(const l of nets)for(const n of l)n.o.visible=false;puff.o.visible=false;if(holes)holes.view(camera.position,false);return;}
    if(holes)holes.view(camera.position,on);FRO.fromArray(H.fro);const night=host&&host.world.night?host.world.night.k:0,day=1-night,E=camera.position;if(host){const s=v0.copy(host.world.U.sun.value);X.copy(host.cubes.U.here.value).multiply(FRO).invert();s.transformDirection(X);sunHis=[s.x,s.y,s.z];}
    dens.forEach((q,i)=>{
      const c=q.c,show=c.st!=='off'&&c.seat;q.o.visible=q.q.visible=!!show||wait;if(q.twin)q.twin.visible=!!show;if(!show)return;stance(q,dt,clock);
      const b=c.big,x=cross(c.f,c.u),p=q.p,m=q.o.matrix.set(x[0]*b,c.f[0]*b,c.u[0]*b,p[0],x[1]*b,c.f[1]*b,c.u[1]*b,p[1],x[2]*b,c.f[2]*b,c.u[2]*b,p[2],0,0,0,1).premultiply(FRO),far=v0.setFromMatrixPosition(m).distanceTo(E);q.q.matrix.copy(m);if(q.twin)q.twin.matrix.copy(m);
      // (Near: its whole coat; farther off fewer layers; then only its streaks.)
      const layers=far>30?0:far>16?5:far>9?10:far>4.5?S.SHELLS:S.SHELLS*1.8;q.o.visible=far<SHOW;q.q.visible=q.o.visible&&layers>0;q.coat.instanceCount=max(1,layers);q.w.uniforms.thick.value=max(1,layers);
      const u=q.m.uniforms,s=c.seat,k=1/c.size;u.time.value=q.t;u.swell.value=q.swell;u.wind.value=.6+.5*(H.gust||0);
      // (Its hole's own frame, from yours.)
      X.set(s.s[0]*k,s.s[1]*k,s.s[2]*k,-dot(s.s,s.m)*k,0,k,0,-s.m[1]*k,s.n[0]*k,s.n[1]*k,s.n[2]*k,-dot(s.n,s.m)*k,0,0,0,1);u.den.value.fromArray(H.to).premultiply(X);u.denSun.value.set(dot(s.s,sunHis),sunHis[1],dot(s.n,sunHis));
      if(!host){if((q.look-=dt)<=0){q.look=.12;const d=dot(sub(c.p,s.m),s.n);q.lit=sunAt(d<.6?add(s.m,s.n,.7):c.p,d<.6?s.n:c.u);}u.seen.value+=(q.lit-u.seen.value)*min(1,dt*7);}
      // (How much of the sky one sees from where it lies: a hole that is turned aside is open on one side. cave: 1: only through its mouth.)
      if(!q.bed){q.bed=bed(q);q.nest=nest(q);let n=0,all=0;const p=add(s.p,Y,.35*c.size);for(let i=0;i<48;i++){const z=1-(i+.5)/48*1.5,r=Math.sqrt(1-min(1,z*z)),a=i*2.39996,d=[r*cos(a),z,r*sin(a)];if(dot(d,s.n)<-.3)continue;all++;let t=.3,ok=true;for(let j=0;j<40&&t<7;j++){const f=H.F(...add(p,d,t));if(f<.03){ok=false;break;}t+=max(.08,min(f,1.5)*.9);}if(ok)n++;}u.cave.value=1-ease(.34,.62,n/all);q.sky=n/all;}q.nest.visible=far<SHOW;q.nest.matrix.copy(FRO).multiply(X.makeTranslation(...q.nest.org));q.nest.material.uniforms.day.value=1-.80*night;q.nest.material.uniforms.sun.value=max(0,dot(s.n,sunHis))*day;q.bed.visible=far<SHOW;q.bed.matrix.copy(FRO).multiply(X.makeTranslation(...q.bed.org));q.bed.material.uniforms.day.value=1-.72*night;
      const [a,z]=nets[i],on_=!['sleeps','rises'].includes(c.st)&&!c.perched&&!(c.st==='lies'&&c.t>1.1),l=c.line,fly=c.st==='leaps';if(on_&&!fly)lay(a,add(c.p,c.u,-c.cling),c.u,NET);if(on_)shade(q,a,fly?day*(1-ease(.2,.6,c.t/l.T)):day);else a.o.visible=false;
      if((c.st==='signs'||fly)&&l&&l.q){lay(z,add(l.q,l.n,-c.cling),l.n,c.st==='signs'?2:4);if(fly)shade(q,z,day);else z.o.visible=false;}else z.o.visible=false;
      if(c.st==='listens'&&c.t<.05&&z.done){const t=nets[i][0];nets[i][0]=z;nets[i][1]=t;t.o.visible=false;shade(q,z,day);}/* (it has landed on the one that was laid ahead) */
    });
    // (Dust that touches its body is thin there: a flat cloud would cut it with a hard line.)
    const clear=q=>{let k=1;for(const c of H.list){if(c.st==='off')continue;const B=c.big,d=sub(q.p,c.p),t=max(-1.3*B,min(1.5*B,dot(d,c.f))),l=len(sub(d,mul(c.f,t)))-.5*B;if(l<q.r)k=min(k,ease(.3,1,l/q.r));}return k;};
    let n=0;const O=H.list[0].spot.at.map(Math.round);for(let i=0;i<bits.length;){const q=bits[i];if(q.wait>0){q.wait-=dt;i++;continue;}q.t+=dt;if(q.t>q.life){bits.splice(i,1);continue;}const k=exp(-q.drag*dt);for(let j=0;j<3;j++){q.v[j]*=k;q.p[j]+=q.v[j]*dt;}q.v[1]-=q.g*dt;q.r+=q.grow*dt*exp(-q.t*1.5);const u=q.t/q.life;
      if(n<N){puff.a.setXYZW(n,q.p[0]-O[0],q.p[1]-O[1],q.p[2]-O[2],q.r);puff.b.setXYZW(n,q.a*(q.hard?min(1,(1-u)*5):(1-u)*min(1,q.t*14)*clear(q)),q.s,q.t,0);puff.c.setXYZW(n,q.c[0],q.c[1],q.c[2],q.hard);n++;}i++;}
    if(wait&&!n){puff.a.setXYZW(0,0,0,0,1e-4);puff.b.setXYZW(0,.01,0,0,0);n=1;}puff.g.instanceCount=n;puff.o.visible=n>0;puff.a.needsUpdate=puff.b.needsUpdate=puff.c.needsUpdate=true;puff.o.matrix.copy(FRO).multiply(X.makeTranslation(...O));const d=1-.80*night;puff.m.uniforms.day.value.set(d,d*(1-.05*night),d*(1+.10*night));
  }
  return {view,on,dens,nets,bits,shape};
}
if(typeof module!=='undefined')module.exports={listenerStuff,listenerLimbs,listenerLook};
