'use strict';
// HOW THE THIEF BIRD LOOKS (thief.js; its body: thief-shape.js): the bird, one draw, its bones a small picture of numbers, new each frame; its shadow, that runs over his rock before it comes; its nest: sticks, old spear shafts driven into the rock, and among them what shone: bronze, a broken blade; the crystals it has or drops; black feathers.
// nestForm: the nest's triangles (pure). thiefLook(scene, level, H): draws the birds of one part of him. Lit by his world where he is the great giant, else by the small leg's own sun (as slime-snail-look.js). Browser only.
const nestForm=(()=>{
  const {sin,cos,PI,min,max,abs,hypot,sqrt}=Math,{add,sub,mul,dot,unit,cross,mix,mix3}=thiefRules;
  // Q: [along 0..1, round -1..1, what: 0 wood, 1 lining, 2 bronze, 3 iron, 4 a shaft, dice]. r, h: how wide, how high it is (m); out: so far its middle stands out from the rock.
  function make(){
    const P=[],N=[],Q=[],I=[],{r:RR,h:HH,out:OUT}=thiefRules.NEST;let seed=909;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd(),pt=(p,n,q)=>{P.push(...p);N.push(...n);Q.push(...q);return P.length/3-1;};
    // A bent stick through these places, so thick at each.
    function stick(l,thick,what,sides=5){const n=l.length,o=P.length/3,d=rnd();for(let i=0;i<n;i++){const t=unit(sub(l[min(n-1,i+1)],l[max(0,i-1)])),x=unit(cross(t,abs(t[1])<.9?[0,1,0]:[1,0,0])),y=cross(t,x),w=thick*(typeof what==='number'&&what===0?1-.55*i/(n-1):1);for(let j=0;j<=sides;j++){const a=j/sides*2*PI,e=add(mul(x,cos(a)),y,sin(a));pt(add(l[i],e,w),e,[i/(n-1),j/sides*2-1,what,d]);}}
      for(let i=1;i<n;i++)for(let j=0;j<sides;j++){const a=o+(i-1)*(sides+1)+j,b=a+sides+1;I.push(a,a+1,b,a+1,b+1,b);}
      for(const [i,s] of [[0,-1],[n-1,1]]){const t=mul(unit(sub(l[min(n-1,i+1)],l[max(0,i-1)])),s),c=pt(l[i],t,[i?1:0,0,what,d]),b=o+i*(sides+1);for(let j=0;j<sides;j++)s>0?I.push(c,b+j,b+j+1):I.push(c,b+j+1,b+j);}}
    // Its wall: sticks laid round, crossing, sticking out; the lower ones coarser.
    for(let i=0;i<190;i++){const k=i/190,a=A(0,2*PI),y=mix(-.13,.17,k)+A(-.03,.03),r=RR*mix(.62,.86,sqrt(k))+A(-.06,.05),l=A(.26,.62)*(1-.25*k),turn=PI/2+A(-.42,.42),tilt=A(-.22,.24),bend=A(.02,.09),q=[];
      for(let j=0;j<=4;j++){const u=j/4-.5,d=[cos(a)*cos(turn)-sin(a)*sin(turn),0,sin(a)*cos(turn)+cos(a)*sin(turn)],p=[cos(a)*r+d[0]*u*l,y+tilt*u*l,sin(a)*r+d[2]*u*l],c=1-bend*(1-4*u*u);q.push([p[0]*c+A(-.008,.008),p[1]+A(-.008,.008),p[2]*c+A(-.008,.008)]);}stick(q,A(.0065,.0145)*(1.25-.5*k),0);}
    // Some lie under it, straight across, back to the rock.
    for(let i=0;i<16;i++){const x=A(-.34,.34),y=-.15+A(-.03,.03);stick([[x,y,-OUT+.03],[x+A(-.05,.05),y+A(-.02,.02),-.12],[x+A(-.1,.1),y+A(0,.03),.16],[x+A(-.16,.16),y+A(.01,.07),A(.30,.44)]],A(.010,.017),0);}
    // What carries it: three old shafts, once shot at him; they are still in him.
    for(const [x,y,t,l,b] of [[-.25,-.20,.10,.92,.02],[.05,-.235,-.06,1.02,.03],[.29,-.19,-.16,.86,.015]]){const q=[];for(let j=0;j<=6;j++){const u=j/6;q.push([x+t*u*l,y+.05*u-b*4*u*(1-u)*-.4,-OUT-.10+u*l]);}stick(q,.0185,4,8);const e=q[q.length-1];/* (the end broke off: a splinter stands up) */stick([e,add(e,[.012,.012,.06])],.007,4,4);stick([add(e,[-.008,-.006,0]),add(e,[-.012,-.012,.045])],.006,4,4);}
    // Inside: moss, hair, down, trodden into a bowl.
    {const n=22,m=8,o=P.length/3,R=RR*.80;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*2*PI,k=j/m,w=R*k*(1+.05*sin(a*5+k*3)),y=mix(-.055,.155,k**2.4)+.014*sin(a*7+k*9)+.010*sin(a*13-k*17),z=[cos(a)*w,y,sin(a)*w];pt(z,unit([-cos(a)*k*1.4,1,-sin(a)*k*1.4]),[k,a/PI-1,1,.5]);}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i,b=a+n+1;I.push(a,a+1,b,a+1,b+1,b);}
      const u=P.length/3;for(let j=0;j<=5;j++)for(let i=0;i<=n;i++){const a=i/n*2*PI,k=j/5,w=RR*mix(.72,.30,k);pt([cos(a)*w,mix(.11,-.17,sin(k*PI/2)),sin(a)*w],unit([cos(a),-k*1.4,sin(a)]),[1,a/PI-1,1,.1]);}for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=u+j*(n+1)+i,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1);}}
    // What shone, too: a buckle, two nails, a ring, a coin, half a blade.
    const hoop=(c,x,y,r,t,what,sx=1)=>{const o=P.length/3,z=cross(x,y),n=16,m=6,d=rnd();for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=i/n*2*PI,b=j/m*2*PI,e=add(mul(x,cos(a)*sx),y,sin(a)),q=add(add(c,e,r),add(mul(e,cos(b)),z,sin(b)),t);pt(q,unit(add(mul(e,cos(b)),z,sin(b))),[i/n,b/PI-1,what,d]);}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=o+i*(m+1)+j,b=a+m+1;I.push(a,b,a+1,a+1,b,b+1);}};
    hoop([.17,.075,.19],unit([1,.25,.1]),unit([-.1,.35,1]),.040,.0065,2,1.35);hoop([-.24,.115,.10],unit([.9,.5,0]),unit([0,.35,.9]),.030,.0050,2);hoop([.02,.015,-.20],unit([1,.1,0]),unit([0,.6,.8]),.052,.0075,3);
    for(const [a,b] of [[[-.10,.035,.22],[-.21,.085,.27]],[[.26,.115,-.02],[.33,.165,.07]]]){stick([a,mix3(a,b,.5),b],.0062,2,6);const d=unit(sub(b,a)),x=unit(cross(d,[0,1,0])),y=cross(d,x),c=pt(add(b,d,.007),d,[1,0,2,.3]),o=P.length/3;for(let i=0;i<=8;i++){const t=i/8*2*PI;pt(add(add(b,x,cos(t)*.017),y,sin(t)*.017),unit(add(d,x,cos(t)*.4)),[1,i/4-1,2,.3]);}for(let i=0;i<8;i++)I.push(c,o+i,o+i+1);}
    {const c=[-.13,.045,-.10],n=unit([.3,1,.35]),x=unit(cross(n,[0,0,1])),y=cross(n,x),o=pt(add(c,n,.004),n,[0,0,2,.7]);for(let i=0;i<=14;i++){const t=i/14*2*PI;pt(add(add(c,x,cos(t)*.027),y,sin(t)*.027),n,[1,i/7-1,2,.7]);}for(let i=0;i<14;i++)I.push(o,o+1+i,o+2+i);}
    {const a=[.05,.045,.05],d=unit([.55,.16,-.80]),n=unit(add([.1,1,.1],d,-dot([.1,1,.1],d))),x=cross(n,d),o=P.length/3;[[0,.020],[.06,.021],[.16,.019],[.205,.012],[.215,-.006]].forEach(([l,w],i)=>{for(const v of [-1,0,1])pt(add(add(add(a,d,l+(v===1?.012*(i===4):0)),x,v*max(.004,w)),n,v?0:.0045),unit(add(n,x,v*.35)),[l/.215,v,3,.2]);});for(let i=0;i<4;i++)for(let j=0;j<2;j++){const p=o+i*3+j;I.push(p,p+3,p+1,p+1,p+3,p+4);}}
    return {P,N,Q,I};
  }
  // Where the crystals lie in it: [place, which way up].
  const LIE=[[[.06,.18,.34],[.25,.7,1.0]],[[-.23,.19,.25],[-.8,.8,.8]],[[.28,.19,.16],[1,.9,.5]],[[-.03,.24,.03],[-.15,1,.25]],[[-.28,.20,-.06],[-1,1,.1]],[[.15,.25,-.10],[.5,1,-.3]],[[-.12,.27,-.14],[-.4,1,-.4]],[[.30,.24,-.12],[1,1,-.2]]];// (They lean out over its rim: one has to see them from below.)
  return {make,LIE};
})();

// ---------- the light, the stuffs ----------
// NOISE, HIM, LEG: as in slime-snail-look.js: a small block of noise that repeats (xyz: which way it falls, a: how high); the light of the great giant's world (scene.js, night.js), or that of the small leg (giant-art.js).
const thiefStuff=(()=>{
  let map=null;const hash=(x,y,n=0)=>{let h=Math.imul(Math.floor(x),374761393)^Math.imul(Math.floor(y),668265263)^Math.imul(Math.floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=()=>{if(map)return map;const N=32,H=new Float32Array(N*N*N),d=new Uint8Array(N*N*N*4),at=(x,y,z)=>H[((z+N)%N*N+(y+N)%N)*N+(x+N)%N],cell=(c,s)=>{const g=N/c,V=(i,j,k)=>hash((i+c)%c+s*31,(j+c)%c,(k+c)%c);return (x,y,z)=>{const i=x/g|0,j=y/g|0,k=z/g|0,e=t=>t*t*(3-2*t),u=e(x/g-i),v=e(y/g-j),w=e(z/g-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(V(i,j,k),V(i+1,j,k),u),m(V(i,j+1,k),V(i+1,j+1,k),u),v),m(m(V(i,j,k+1),V(i+1,j,k+1),u),m(V(i,j+1,k+1),V(i+1,j+1,k+1),u),v),w);};},a=cell(8,1),b=cell(16,2);
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++)H[i]=a(x,y,z)*.66+b(x,y,z)*.34;
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const q=[at(x+1,y,z)-at(x-1,y,z),at(x,y+1,z)-at(x,y-1,z),at(x,y,z+1)-at(x,y,z-1)];for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,127.5+q[j]*230));d[i*4+3]=H[i]*255;}
    map=new THREE.Data3DTexture(d,N,N,N);map.wrapS=map.wrapT=map.wrapR=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;};
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    #define SUNC sunCol
    #define SKYC skyCol
    #define DARK night
    #define LIT mix(.47,.75,night)
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}`;
  const LEG=`varying vec3 vF,vW;const vec3 sun=vec3(.5013,.6016,-.6217);uniform float seen;const vec3 SUNC=vec3(1.22,1.02,.72),SKYC=vec3(.24,.30,.37);const float DARK=0.,LIT=1.;
    float sunny(vec3 n){return seen;}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.17,.145,.105),SKYC,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}`;
  const HEAD=env=>`precision highp sampler3D;${env}
    uniform sampler3D noiseMap;varying vec3 vN,vP;varying vec4 vQ;
    vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}
    float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    vec3 sky(vec3 r){return mix(vec3(.16,.14,.11),SKYC*2.1,smoothstep(-.3,.7,r.y));}`;
  const K=thiefShape.KINDS;
  // ---------- the bird ----------
  // bb0: [bone, bone, how much of the other, how long its feather is], bb1: [u, v, what, dice], bb2, bb3: colours, bb4: [root, 1: it turns with the shut wing | 2: its throat].
  const BIRD_V=`uniform highp sampler2D bbBones;uniform mat4 here;uniform float bbT,bbWind;uniform vec4 bbGem;attribute vec4 bb0,bb1,bb2,bb3,bb4;varying vec3 vF,vW,vN,vP,bTop,bLow;varying vec4 vQ;varying vec2 bX;varying float bG;
    vec3 bone(int k,vec3 v,float w){vec4 q=vec4(v,w);return vec3(dot(texelFetch(bbBones,ivec2(0,k),0),q),dot(texelFetch(bbBones,ivec2(1,k),0),q),dot(texelFetch(bbBones,ivec2(2,k),0),q));}
    void main(){
      int a=int(bb0.x+.5),b=int(bb0.y+.5);vec3 p=position,n=normal;float what=bb1.z,u=bb1.x;
      if(abs(what-${K.QUILL}.)<.5){   // a long feather bends up under its load, more to its tip; its tip trembles
        vec4 e=texelFetch(bbBones,ivec2(3,a),0);float s=p.x<0.?-1.:1.,x=abs(p.x),k=x/bb0.w,w=k*k;p.y+=e.x*w*bb0.w+e.z*bbWind*w*(.0060*sin(bbT*41.+float(a)*2.4)+.0040*sin(bbT*67.+float(a)*5.1))+p.z*e.y*w*1.6;n=normalize(n-vec3(s*2.*e.x*k,0.,e.y*w*1.6));
      }else if(abs(what-${K.CLOTH}.)<.5){p.x+=.010*u*sin(bbT*11.+u*3.);p.z-=.004*u*sin(bbT*7.);}
      if(bb4.w>.5&&bb4.w<1.5){float t=mix(texelFetch(bbBones,ivec2(3,a),0).w,texelFetch(bbBones,ivec2(3,b),0).w,bb0.z),c=cos(t),s=sin(t);vec3 d=p-bb4.xyz;p=bb4.xyz+vec3(d.x*c-d.z*s,d.y,d.x*s+d.z*c);n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);p+=n*bbWind*.0022*u*sin(bbT*37.+bb1.w*40.);}
      else if(bb4.w>1.5){float f=texelFetch(bbBones,ivec2(3,a),0).w,l=length(p-bb4.xyz);p+=n*l*f*(.50+.25*sin(bb1.w*30.));}
      vec3 q=bone(a,p,1.),m=bone(a,n,0.);if(bb0.z>.002){q=mix(q,bone(b,p,1.),bb0.z);m=mix(m,bone(b,n,0.),bb0.z);}
      vec4 f=modelMatrix*vec4(q,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*normalize(mat3(modelMatrix)*m);vP=position;vQ=bb1;bTop=bb2.rgb;bLow=bb3.rgb;bX=vec2(bb2.w,bb3.w);
      // (The crystal it carries lights it from below.)
      vec3 g=bbGem.xyz-q;float d2=dot(g,g);bG=bbGem.w*(.25+.75*max(0.,dot(normalize(m),g)/sqrt(d2+1e-6)))*.016/(d2+.012);
      gl_Position=projectionMatrix*viewMatrix*f;}`;
  const BIRD=env=>HEAD(env)+`uniform float bbBlink;uniform vec3 eyeF;varying vec3 bTop,bLow;varying vec2 bX;varying float bG;
    void main(){
      vec3 N=normalize(vN),V=normalize(cameraPosition-vW),c=bTop,add=vec3(0.);float u=vQ.x,v=vQ.y,s=vQ.w,av=abs(v),under=dot(N,V)<0.?1.:0.,far=distance(vW,cameraPosition),open=bX.y,blue=bX.x,thin=0.,gloss=0.,tight=24.;int k=int(vQ.z+.5);
      if(k==${K.QUILL}){
        if(under>.5){N=-N;c=bLow;blue*=.12;}thin=.55;
        // Barbs that run out aslant from the shaft; the shaft; its edge worn pale and split here and there.
        float q=u*8.+av*.42,f=q*30.,fine=1.-smoothstep(.25,.7,fwidth(f)),cell=floor(q*2.4+s*7.),h=h1(vec3(cell,s*31.,v>0.?1.:2.)),cut=fract(q*2.4+s*7.);
        if(far<26.){if(h>.84&&av>mix(.98,.45,(h-.84)*6.)&&cut<.13+.2*(av-.45)&&u>.22)discard;if(u>.91&&h1(vec3(floor((v+u*.4)*8.),s*17.,3.))>.74&&u>.94+.05*h1(vec3(floor((v+u*.4)*8.),s*7.,5.)))discard;}
        c*=.80+.42*texture(noiseMap,vec3(u*.9,v*.22,s*7.)).a;c*=1.+.20*fine*sin(f*6.2832);c=mix(c,c*1.7+vec3(.016,.013,.010),.55*smoothstep(.78,1.,max(av,(u-.82)*5.)));
        float px=max(fwidth(v),.001),shaft=1.-smoothstep(.040,.040+px*1.5,av);c=mix(c,under>.5?vec3(.13,.115,.095):vec3(.050,.046,.045),shaft*.8*(1.-.55*u));c*=mix(.45,1.,smoothstep(0.,.40,u));
        // (Each of its two sides lies aslant: so it catches the light in two halves.)
        N=normalize(N+normalize(cross(N,normalize(dFdx(vF)*dFdy(v)-dFdy(vF)*dFdx(v)+1e-7)))*0.);gloss=blue*(.75+.35*fine*sin(f*6.2832))*(1.-shaft);tight=16.;
      }else if(k==${K.DOWNY}){
        if(under>.5){N=-N;blue*=.3;}thin=.10;float q=u*7.+av*.8,f=q*4.,fine=1.-smoothstep(.25,.7,fwidth(f));c*=1.+.18*fine*sin(f*6.2832);
        c=mix(c,c*1.35+.004,.5*smoothstep(.70,1.,max(av,(u-.68)*3.2)));c*=mix(.42,1.,smoothstep(0.,.55,u));if(far<9.&&av>.68+.30*h1(vec3(floor(q*3.+s*9.),v>0.?1.:2.,s*31.))&&u<.97)discard;c*=1.-.35*(1.-smoothstep(.04,.04+max(fwidth(v),.002)*2.,av))*(1.-u);gloss=blue*smoothstep(.15,.6,u);
      }else if(k==${K.HORN}){
        float n=G(vP*vec3(60.,60.,14.),.35).a,m=G(vP*vec3(160.,160.,50.),.35).a;c*=.70+.55*n+.35*(m-.5);c=mix(c,vec3(.10,.095,.09),.45*smoothstep(.60,.78,n));gloss=.55;blue=.0;tight=38.;
      }else if(k==${K.EYE}){
        // Pale, with a sharp dark rim; over it a hard lid, and a second, thin one that wipes across.
        float r=u,p=.72,i=1.18;vec3 iris=mix(vec3(.46,.41,.26),vec3(.20,.20,.16),smoothstep(p,i,r))*(.70+.6*texture(noiseMap,vec3(atan(v,sqrt(max(0.,r*r*.7-v*v))+.001)*.5,r*.25,s)).a);c=mix(vec3(.006),iris,smoothstep(p-.03,p+.04,r));c=mix(c,vec3(.012),smoothstep(i-.12,i,r));
        float lid=mix(.50,-1.02,bbBlink);if(v>lid||v<-.84){c=vec3(.030,.029,.031)*(.8+.4*G(vP*260.,.5).a);c*=.6+.4*smoothstep(0.,.07,abs(v-lid));}else{vec3 R=reflect(-V,N);add=sky(R)*(.030+.30*pow(1.-max(0.,dot(N,V)),5.))+vec3(.95,.95,.90)*smoothstep(.975,.992,dot(R,normalize(vec3(.35,.8,.25)+sun*.5)))*(1.-.75*DARK)+iris*.10*DARK*step(p,r)*step(r,i);}
      }else if(k==${K.BRONZE}){vec3 R=reflect(-V,N);float n=G(vP*70.,.4).a;c*=.6+.7*n;add=c*(sky(R)*1.6+SUNC*2.*pow(max(0.,dot(R,sun)),20.));
      }else if(k==${K.SCALE}){float n=G(vP*vec3(110.,110.,80.),.4).a;c*=.60+.8*smoothstep(.3,.65,n);gloss=.22;blue=0.;
      }else if(k==${K.CLOTH}){c*=.7+.5*G(vP*90.,.4).a;thin=.4;}
      else{if(under>.5)N=-N;c*=.75+.5*G(vP*50.,.4).a;}
      c*=mix(.45,1.,open);float K0=sunny(N);vec3 l=light(N,open,K0);
      // What shines on it: the sky lies on black feathers as on coal, violet where one looks straight at them, blue, then green along them; the sun runs over them in a streak.
      vec3 r=reflect(-V,N);float nv=max(0.,dot(N,V)),fr=pow(1.-nv,4.),sp=pow(max(0.,dot(N,normalize(V+sun))),tight);vec3 hue=mix(vec3(.62,.60,.62),mix(vec3(.16,.42,.52),vec3(.36,.26,.86),smoothstep(.25,.85,nv)),step(.001,blue)*.85);
      vec3 o=c*l+c*SUNC*K0*thin*2.2*max(0.,-dot(N,sun))+hue*(sky(r)*(.055+.22*fr)*open+SUNC*K0*sp*.26)*gloss+add*mix(.5,1.,open)+vec3(.10,.42,1.)*bG*(.10+c*2.5);
      gl_FragColor=vec4(finish(o*LIT),1.);}`;
  // ---------- the nest ----------
  const PLAIN_V=`attribute vec4 q;uniform mat4 here;varying vec3 vF,vW,vN,vP;varying vec4 vQ;void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*normalize(mat3(modelMatrix)*normal);vP=position;vQ=q;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const NEST=env=>HEAD(env)+`uniform vec4 bbGem;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW),c,add=vec3(0.);if(dot(N,V)<0.)N=-N;float u=vQ.x,v=vQ.y,s=vQ.w,open=1.;int k=int(vQ.z+.5);vec4 g=G(vP*vec3(1.,1.,1.)+s*9.,.05),b=G(vP+s*3.,.30);
      // (Deep in it and under it is little light.)
      float r=length(vP.xz);open=mix(.48,1.,smoothstep(-.20,.14,vP.y))*mix(.55,1.,smoothstep(.18,.40,r+max(0.,vP.y)));
      if(k==0){float f=texture(noiseMap,vec3(v*.9,u*.55,s*5.)).a;c=mix(mix(vec3(.075,.058,.044),vec3(.150,.128,.105),f),vec3(.215,.200,.175),smoothstep(.55,.95,h1(vec3(floor(s*97.),3.,1.)))*(.5+.5*f));c=mix(c,vec3(.085,.100,.045),.55*smoothstep(.55,.72,b.a)*smoothstep(-.2,.6,N.y));N=normalize(N-g.xyz*.25);}
      else if(k==1){c=mix(vec3(.050,.045,.030),vec3(.115,.105,.062),g.a)*(.6+.7*b.a);c=mix(c,vec3(.02,.02,.024),smoothstep(.60,.70,b.a)*.8);N=normalize(N-g.xyz*.9-b.xyz*.3);open*=mix(.55,1.,u);}
      else if(k==4){float f=texture(noiseMap,vec3(v*1.4,u*.35,s*5.)).a;c=mix(vec3(.105,.090,.075),vec3(.205,.185,.160),f);c*=1.-.45*smoothstep(.62,.75,b.a);N=normalize(N-g.xyz*.2);open*=.85;}
      else{vec3 R=reflect(-V,normalize(N-g.xyz*.22));if(k==2){c=mix(vec3(.33,.215,.095),vec3(.10,.15,.115),.75*smoothstep(.48,.66,g.a*.6+b.a*.4));add=c*(sky(R)*1.3+SUNC*2.2*pow(max(0.,dot(R,sun)),18.));}else{c=mix(vec3(.16,.155,.15),vec3(.17,.080,.040),smoothstep(.42,.62,b.a*.5+g.a*.5));add=c*(sky(R)*1.1+SUNC*1.6*pow(max(0.,dot(R,sun)),22.));}open=max(open,.7);}
      float K0=sunny(N);vec3 d=bbGem.xyz-vP;float d2=dot(d,d);vec3 o=c*light(N,open,K0*mix(.35,1.,open))+add*open+vec3(.10,.42,1.)*bbGem.w*.012/(d2+.010)*(.12+c*3.);gl_FragColor=vec4(finish(o*LIT),1.);}`;
  // ---------- a black feather that falls ----------
  const LOOSE_V=`attribute vec4 q;uniform mat4 here;varying vec3 vF,vW,vN,vP;varying vec4 vQ;void main(){mat4 M=modelMatrix*instanceMatrix;vec4 f=M*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*normalize(mat3(M)*normal);vP=position;vQ=q;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const LOOSE=env=>HEAD(env)+`void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float u=vQ.x,v=vQ.y,q=u*7.+abs(v)*.6;vec3 c=mix(vec3(.030,.029,.034),vec3(.075,.070,.070),smoothstep(.35,0.,u))*(1.+.25*sin(q*24.));c=mix(c,vec3(.20,.18,.15),1.-smoothstep(.05,.10,abs(v)));float K0=sunny(N);vec3 r=reflect(-V,N);
      vec3 o=c*light(N,1.,K0)+vec3(.22,.28,.55)*(sky(r)*.06+SUNC*K0*pow(max(0.,dot(N,normalize(V+sun))),12.)*.28);gl_FragColor=vec4(finish(o*LIT),1.);}`;
  const one=()=>({seen:{value:1},noiseMap:{value:noise()}}),WHAT={bird:[BIRD_V,BIRD],nest:[PLAIN_V,NEST],loose:[LOOSE_V,LOOSE]};
  // host: {world, cubes}: the great giant's; null: the small leg.
  function material(what,host,more={}){
    const u={...one(),...more},[v,f]=WHAT[what],common={side:THREE.DoubleSide};let m;
    if(host){const U=host.cubes.U;m=host.world.shader({...common,uniforms:{...u,here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},vertexShader:v,fragmentShader:f(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);}
    else m=new THREE.ShaderMaterial({...common,uniforms:{...u,here:{value:new THREE.Matrix4()}},vertexShader:v,fragmentShader:f(LEG)});
    return m;
  }
  return {noise,material};
})();

// ---------- the birds of one part of him ----------
// H: {list: [bird (thief.js) ..], fro: 16 numbers, his part's metres -> your frame, rock(x,y,z)}.
function thiefLook(scene,level,H){
  const R=thiefRules,SH=thiefShape,{add,sub,mul,dot,unit,cross,mix,cl,ease}=R,{min,max,abs,sin,cos,random,hypot,PI}=Math,M4=THREE.Matrix4,V3=THREE.Vector3,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,FRO=new M4(),X=new M4(),v0=new V3(),v1=new V3(),q0=new THREE.Quaternion(),UPV=new V3(0,1,0),all=[],n=H.list.length;
  const put=(m,name,order=0)=>{m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=order;m.visible=false;m.name=name;scene.add(m);all.push(m);return m;};
  // (All of them share one form each: a bird has only its own bones.)
  const F=thiefLook.forms||(thiefLook.forms=(()=>{
    const B=SH.make(),g=new THREE.BufferGeometry(),b=new THREE.InterleavedBuffer(B.data,SH.COLS);[['position',3,0],['normal',3,3],['bb0',4,6],['bb1',4,10],['bb2',4,14],['bb3',4,18],['bb4',4,22]].forEach(([k,c,o])=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,c,o)));g.setIndex(new THREE.BufferAttribute(B.index,1));
    const N=nestForm.make(),e=new THREE.BufferGeometry();for(const [k,a,c] of [['position',N.P,3],['normal',N.N,3],['q',N.Q,4]])e.setAttribute(k,new THREE.Float32BufferAttribute(a,c));e.setIndex(N.I);
    // A loose feather, bent, .1 m long.
    const P=[],O=[],Q=[],I=[];for(let i=0;i<=6;i++){const u=i/6,w=.013*min(1,u*6)*Math.sqrt(max(0,1-max(0,(u-.72)/.28)**2));for(const v of [-1,0,1]){P.push(v*w,.012*sin(u*2.4)-.004*abs(v),(u-.5)*.11);O.push(v*.3,1,0);Q.push(u,v,0,0);}if(i)for(const j of [0,1]){const a=(i-1)*3+j;I.push(a,a+3,a+1,a+1,a+3,a+4);}}
    const l=new THREE.BufferGeometry();l.setAttribute('position',new THREE.Float32BufferAttribute(P,3));l.setAttribute('normal',new THREE.Float32BufferAttribute(O,3));l.setAttribute('q',new THREE.Float32BufferAttribute(Q,4));l.setIndex(I);return {bird:g,nest:e,loose:l};})());
  const birds=H.list.map(T=>{const bones=new Float32Array(SH.BONES*16),tex=new THREE.DataTexture(bones,4,SH.BONES,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;
    const u={bbBones:{value:tex},bbT:{value:0},bbWind:{value:0},bbBlink:{value:0},bbGem:{value:new THREE.Vector4(0,-.26,-.04,0)},eyeF:{value:new V3()}},m=thiefStuff.material('bird',host,u),w={bbGem:{value:new THREE.Vector4(0,.12,0,0)}},nm=thiefStuff.material('nest',host,w);
    return {T,bones,tex,u:m.uniforms,nu:nm.uniforms,mesh:put(new THREE.Mesh(F.bird,m),'thief bird'),nest:put(new THREE.Mesh(F.nest,nm),'thief nest'),own:null,t:random()*9,lit:1,look:0};});
  const shine=typeof shotShine!=='undefined'?shotShine(scene,n):null;if(shine)all.push(shine.mesh);
  // ---------- the crystals: in its claws, in the air, in the nest: all of them one draw; their halos and what trails behind them another ----------
  const LIE=nestForm.LIE,MOST=n*(LIE.length+4),BIG=1.7/* so much larger than one in the hand are those in the nest */,GLEAM=18/* lights in the trail of one that flies, a twentieth of a second apart */,GEM=.150,art=crystalArt(GEM),cg=art.group.children[0].geometry,cm=new THREE.ShaderMaterial({vertexShader:'attribute vec2 how;varying vec3 n,v,lp;varying float y;varying float hw;void main(){mat4 M=modelViewMatrix*instanceMatrix;vec4 e=M*vec4(position,1.);v=-e.xyz;n=mat3(M)*normal;y=position.y;lp=position;hw=how.x;gl_Position=projectionMatrix*e;}',
    fragmentShader:'varying vec3 n,v,lp;varying float hw;void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;float f=.55+.45*dot(N,normalize(vec3(-.4,.8,.45))),rim=pow(1.-max(dot(N,V),0.),2.);vec3 c=mix(vec3(.13,.36,.62),vec3(.55,.84,.98),f*f)*(.75+.2*hw)+vec3(.45,.8,1.)*rim*.5+vec3(.3,.6,.85)*.12*hw;vec3 r=reflect(-V,N);c+=vec3(.8,.95,1.)*pow(max(0.,dot(r,normalize(vec3(.3,.8,.5)))),24.)*.6;gl_FragColor=vec4(c,1.);}'}),
    ig=cg.clone(),how=new THREE.InstancedBufferAttribute(new Float32Array(MOST*2),2).setUsage(THREE.DynamicDrawUsage);ig.setAttribute('how',how);const stones=put(new THREE.InstancedMesh(ig,cm,MOST),'thief crystals');stones.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const HALO=MOST+n*(4*GLEAM+2),sg=new THREE.InstancedBufferGeometry(),plane=new THREE.PlaneGeometry(2,2),at=new THREE.InstancedBufferAttribute(new Float32Array(HALO*4),4).setUsage(THREE.DynamicDrawUsage),be=new THREE.InstancedBufferAttribute(new Float32Array(HALO*2),2).setUsage(THREE.DynamicDrawUsage);sg.setIndex(plane.index);sg.setAttribute('position',plane.attributes.position);sg.setAttribute('at',at);sg.setAttribute('be',be);
  const halo=put(new THREE.Mesh(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{day:{value:1}},
    // at: its middle, how wide; be: how bright, and: 1: only a trail; less than .5: a wider star from afar, and sooner: the nest's. (Never smaller than one can see: it is what one shoots after.)
    vertexShader:'attribute vec4 at;attribute vec2 be;varying vec2 u;varying float k,s,tr,d;void main(){u=position.xy;k=be.x;tr=be.y;vec4 e=viewMatrix*vec4(at.xyz,1.);d=length(e.xyz);s=max(at.w,d*(tr>.5?.006:.019*(1.+5.*tr)));e.xy+=position.xy*s;e.xyz*=1.-.16/max(.5,d);gl_Position=k>.003?projectionMatrix*e:vec4(2.,2.,2.,1.);}',
    fragmentShader:'uniform float day;varying vec2 u;varying float k,s,tr,d;void main(){float r=length(u);if(r>1.)discard;float a=pow(1.-r,2.)*.75;if(tr>.5){gl_FragColor=vec4(vec3(.22,.55,1.)*a*k,a*k*.35);return;}vec2 q=abs(u)*s/d/(1.+8.*tr);float far=smoothstep(7.-8.*tr,16.-14.*tr,d),c=exp(-dot(q,q)/(.0030*.0030))*far,ray=(exp(-q.y*q.y/(.0012*.0012))*exp(-q.x/.0065)+exp(-q.x*q.x/(.0012*.0012))*exp(-q.y/.0065))*.45*far;vec3 o=vec3(.30,.66,1.)*a*mix(1.,.7,day)+mix(vec3(.24,.60,1.),vec3(.88,.97,1.),c)*(c+ray);gl_FragColor=vec4(o*k,(a*.35+min(1.,c+ray)*.8)*k);}'})),'thief halos',3);
  // ---------- feathers ----------
  const MANY=64,loose=put(new THREE.InstancedMesh(F.loose,thiefStuff.material('loose',host),MANY),'thief feathers');loose.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const fly=[];
  // They fly off with the blow, then they sink, swinging from side to side.
  function feathers(p,v,k,slow){for(let i=0;i<k;i++){if(fly.length>=MANY)fly.shift();const e=unit([random()-.5,random()-.3,random()-.5]);fly.push({p:add(p,e,.12*random()+.05),v:add(mul(v,.5),e,1.4+2.2*random()),t:0,life:(slow?6:4)+3*random(),sink:slow?.55:1,a:random()*6.3,b:random()*6.3,w:3+2.5*random(),spin:(random()-.5)*7,s:.75+1.1*random()**2,turn:random()*6.3});}}
  const E=new THREE.Euler();
  function drift(dt){
    let k=0;for(const f of fly){f.t+=dt;const c=1-Math.exp(-dt*3.4),to=[sin(f.t*f.w+f.a)*.95,(-.80+.35*cos(2*(f.t*f.w+f.a)))*f.sink,cos(f.t*f.w*.7+f.b)*.55];for(let i=0;i<3;i++)f.v[i]+=(to[i]-f.v[i])*c;f.p=add(f.p,f.v,dt);if(H.rock(...f.p)<.03)f.life=min(f.life,f.t+.6),f.v=[0,0,0],f.p=add(f.p,[0,1,0],0);f.turn+=f.spin*dt*Math.exp(-f.t);
      const z=min(1,(f.life-f.t)/.5)*f.s;if(z<=0)continue;q0.setFromEuler(E.set(.9*cos(f.t*f.w+f.a),f.turn+f.b,.8*sin(f.t*f.w+f.a)));loose.setMatrixAt(k++,X.compose(v0.set(...f.p),q0,v1.setScalar(z)));}
    for(let i=fly.length;i--;)if(fly[i].t>=fly[i].life)fly.splice(i,1);loose.count=k;loose.visible=k>0;if(k)loose.instanceMatrix.needsUpdate=true;loose.matrix.copy(FRO);
  }
  // ---------- its shadow ----------
  // Each place of a net laid through its wings is looked for along the light, down to his rock: so it bends over all that stands out.
  const NX=17,NZ=9,NN=NX*NZ,shades=birds.map(()=>{const g=new THREE.BufferGeometry(),P=new THREE.BufferAttribute(new Float32Array(NN*3),3).setUsage(THREE.DynamicDrawUsage),Q=new THREE.BufferAttribute(new Float32Array(NN*3),3).setUsage(THREE.DynamicDrawUsage),I=[];g.setAttribute('position',P);g.setAttribute('q',Q);for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){const a=j*NX+i;I.push(a,a+1,a+NX,a+1,a+NX+1,a+NX);}g.setIndex(I);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{k:{value:0},soft:{value:.1},fold:{value:0},drawn:{value:0}},
      vertexShader:'attribute vec3 q;varying vec3 u;void main(){u=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      // u.x: aside, u.y: ahead (its own metres), u.z: is there rock? Wings with open fingers, a wedge of a tail, a head.
      fragmentShader:'uniform float k,soft,fold,drawn;varying vec3 u;float seg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 d=b-a,e=p-a;float h=clamp(dot(e,d)/dot(d,d),0.,1.);return length(e-d*h)-mix(r0,r1,h);}void main(){if(u.z<.98)discard;vec2 p=vec2(abs(u.x),u.y);float w=1.05*(1.-.72*fold)*(1.-.45*drawn);vec2 e=vec2(w*.42,.10+.10*drawn),t=vec2(w,-.06-.35*fold-.25*drawn);float d=min(seg(p,vec2(0.,.10),vec2(0.,-.16),.12,.06),seg(p,vec2(0.,.22),vec2(0.,.40),.055,.018));d=min(d,seg(p,vec2(0.,-.22),vec2(0.,-.52),.045,.11));d=min(d,seg(p,vec2(.04,.02),e+vec2(0.,-.10),.16,.15));d=min(d,seg(p,e+vec2(0.,-.10),t,.15,.075+.02*sin(p.x*60.)));float a=1.-smoothstep(-soft*.7,soft,d);if(a<.01)discard;gl_FragColor=vec4(.006,.008,.014,a*k);}'}));return put(m,'thief shadow',1);});
  const there=S=>S.st!=='off'&&S.st!=='dead';
  const LEGSUN=[.5013,.6016,-.6217];
  function shadow(i,q,sun,day){
    const m=shades[i],S=q.T.S,u=m.material.uniforms;m.visible=false;if(day<.05||!there(S))return;const D=mul(sun,-1);let d0=0;{let p=S.place;for(let j=0;j<22&&d0<26;j++){const f=H.rock(...p);if(f<.05)break;d0+=max(.1,f*.9);p=add(S.place,D,d0);}if(d0>=26)return;}
    // (Is it in the light itself?)
    if(q.lit<.03)return;const P=m.geometry.attributes.position,Q=m.geometry.attributes.q,lift=.75*S.A*SH.stroke(S.phase)[1]+S.lift*.6,k=S.own;let near=false;
    for(let j=0;j<NZ;j++)for(let c=0;c<NX;c++){const x=(c/(NX-1)*2-1)*1.25,z=.55-(j/(NZ-1))*1.25,w=j*NX+c,z0=q.T.own.size;let p=add(add(add(S.place,S.X,x*z0),S.Z,z*z0),S.Y,abs(x)*lift*z0*.6),t=max(0,d0-1.6),ok=0,b=add(p,D,t);for(let s=0;s<16;s++){const f=H.rock(...b);if(f<.02){ok=1;break;}t+=max(.02,f*.92);if(t>d0+9)break;b=add(p,D,t);}b=add(b,D,-.035);P.setXYZ(w,...b);Q.setXYZ(w,x,z,ok);near=near||ok>0;}
    if(!near)return;P.needsUpdate=Q.needsUpdate=true;m.matrix.copy(FRO);u.soft.value=.03+.018*d0;u.k.value=.62*day*q.lit*ease(26,12,d0);u.fold.value=S.fold;u.drawn.value=S.tuck;m.visible=u.k.value>.01;
  }
  // Does the sun reach that place?
  const sunAt=(p,sun)=>{for(let t=.3;t<22;){const f=H.rock(...add(p,sun,t));if(f<.02)return 0;t+=max(.2,f*.8);}return 1;};
  // ---------- one picture ----------
  const trail=new Map(),SHOW=170;
  function view(camera,dt,on){
    const wait=!!(level.body&&level.body.S.wait);FRO.fromArray(H.fro);const night=host&&host.world.night?host.world.night.k:0,day=1-night,C=camera.position;let sun=LEGSUN,s=0,h=0;if(host){v0.copy(host.world.U.sun.value);X.copy(host.cubes.U.here.value).multiply(FRO).invert();v0.transformDirection(X);sun=[v0.x,v0.y,v0.z];}
    const gem=(p,up,turn,size,glow,g)=>{if(s>=MOST)return;v0.set(...up).normalize();q0.setFromUnitVectors(UPV,v0);X.compose(v1.set(...p),q0,v0.setScalar(size)).multiply(M0.makeRotationY(turn)).premultiply(FRO);stones.setMatrixAt(s,X);how.setXY(s++,glow,0);v1.applyMatrix4(FRO);spark(v1,.26*size*g,1,0);},spark=(p,w,k,t)=>{if(h>=HALO)return;at.setXYZW(h,p.x,p.y,p.z,w);be.setXY(h++,k,t);};
    birds.forEach((q,i)=>{
      const T=q.T,S=T.S,k=T.own.size,here=on&&there(S);q.t+=dt;let far=1e9;if(here){v0.set(...S.place).applyMatrix4(FRO);far=v0.distanceTo(C);}q.mesh.visible=wait||here&&far<SHOW;q.nest.visible=wait||on&&!!S.nest;if(shine)shine.set(i,here?[v0.x,v0.y,v0.z]:[0,-1e4,0],.34*k,!here||!T.alive()?0:!S.sits&&S.loot?.5*ease(3,8,far):S.st==='warns'?.35:0);
      if(!here){q.mesh.matrix.makeScale(1e-4,1e-4,1e-4).setPosition(C.x,C.y-3,C.z);shades[i].visible=false;}if(!on||!S.nest){q.nest.matrix.makeScale(1e-4,1e-4,1e-4).setPosition(C.x,C.y-3,C.z);return;}
      // The nest.
      {const n=S.nest;q.nest.matrix.set(n.X[0]*k,n.Y[0]*k,n.Z[0]*k,n.c[0],n.X[1]*k,n.Y[1]*k,n.Z[1]*k,n.c[1],n.X[2]*k,n.Y[2]*k,n.Z[2]*k,n.c[2],0,0,0,1).premultiply(FRO);if((q.look-=dt)<=0){q.look=.25;q.litN=host?1:sunAt(add(n.c,n.Y,.2),sun);q.litB=host?1:sunAt(S.place,sun);}
        q.nu.seen.value+=((q.litN??1)-q.nu.seen.value)*min(1,dt*6);const w=min(LIE.length,S.hoard);q.nu.bbGem.value.set(0,.13,0,w?.6+.25*w+.08*sin(q.t*2):0);for(let j=0;j<w;j++){const [p,u]=LIE[j],o=e=>[0,1,2].map(i=>n.X[i]*e[0]+n.Y[i]*e[1]+n.Z[i]*e[2]);gem(add(n.c,o(p),k),o(u),j*1.7,BIG*k,1.3+.4*sin(q.t*2+j),.8);}
        // (One light over all of them, before the rim: that is what one sees from far below.)
        if(w){v1.set(...add(add(n.c,n.Z,.62*k),n.Y,.10*k)).applyMatrix4(FRO);spark(v1,(.95+.10*w)*k*(1+.06*sin(q.t*2.3)),.84+.10*sin(q.t*2.3),.4);}}
      if(here){q.lit+=((q.litB??1)-q.lit)*min(1,dt*7);q.u.seen.value=q.lit;shadow(i,q,sun,day);
      if(q.mesh.visible){SH.pose(T.pose(),q.bones);q.tex.needsUpdate=true;q.mesh.matrix.set(S.X[0]*k,S.Y[0]*k,S.Z[0]*k,S.place[0],S.X[1]*k,S.Y[1]*k,S.Z[1]*k,S.place[1],S.X[2]*k,S.Y[2]*k,S.Z[2]*k,S.place[2],0,0,0,1).premultiply(FRO);
        q.u.bbT.value=q.t%600;q.u.bbWind.value=S.sits?.12:cl(hypot(...S.vel)/9,.25,1);q.u.bbBlink.value=sin(PI*S.blink);const c=SH.inFeet();q.u.bbGem.value.set(c[0],c[1],c[2],S.loot?1+.15*sin(q.t*7):0);}}
      // What it carries, what falls, and behind it a trail of light that goes out at once.
      const go=[];if(S.loot){const p=T.foot();gem(p,add(S.Z,S.Y,.25),q.t*.4,1.25*k,1.5+.4*sin(q.t*5),1.5);go.push(['b'+i,p]);}
      S.gems.forEach((g,j)=>{const c=cos(g.turn),z=sin(g.turn);gem(g.at,[z*.8,c,z*.4],g.turn*.7,1.1,2,1.7);go.push([g,g.at]);});
      for(const [key,p] of go){const l=trail.get(key)||[];l.used=q.t;trail.set(key,l);if(!l.length||q.t-l[0][3]>.05)l.unshift([...p,q.t]);while(l.length&&q.t-l[l.length-1][3]>.05*GLEAM)l.pop();for(const e of l){const z=1-(q.t-e[3])/(.05*GLEAM);v0.set(e[0],e[1],e[2]).applyMatrix4(FRO);spark(v0,.20*z,.60*z,1);}}
      for(const [key,l] of trail)if(l.used!==q.t&&!go.some(g=>g[0]===key))trail.delete(key);});
    stones.count=s;stones.visible=s>0||wait;if(wait&&!s){stones.count=1;stones.setMatrixAt(0,X.makeScale(0,0,0));}stones.instanceMatrix.needsUpdate=how.needsUpdate=true;sg.instanceCount=h;halo.visible=h>0;at.needsUpdate=be.needsUpdate=true;halo.material.uniforms.day.value=day;drift(dt);if(wait){loose.visible=true;loose.count=max(1,loose.count);}
    if(shine)shine.view(camera,birds[0]?birds[0].t:0);
  }
  const M0=new M4();
  function gone(){for(const o of all){scene.remove(o);if(!Object.values(F).includes(o.geometry))o.geometry.dispose();o.material.dispose();}for(const q of birds)q.tex.dispose();}
  return {view,gone,birds,feathers,shades,stones};
}
if(typeof module!=='undefined')module.exports={nestForm,thiefLook};
