'use strict';
// NIGHT ON THE PLAIN (wind-plain.js, horse-plain.js), and how it turns into day while one rides to the giant. One number k drives all of it: 1 deep night, 0 the day as it always was (nothing of this is worked out then: all of it stands behind if(night>0.)).
// The night is the giant's own (docs/concepts/stone-giant/night.js at k 1). The dawn: first a pale strip on the horizon beside him, then colour in the clouds, then the first sun on the high grass, mist lifts, fireflies are gone; at 0 the sun stands where it stands by day.
// plainNightRules: the numbers (pure, Node-tested). plainNight(level): {set(k), k, at(d), follow(d, dt), jump(), raise(..)}; the level says level.night=true before its scene is made: only then its shaders know of the night.
// For rock of one's own: uniforms level.look.U, GLSL level.look.common, and then one line: gl_FragColor=vec4(haze(colour*plainLight(place, normal, open, seen),place),1.); haze() makes the night, so it comes last; what shines by itself is added after it.
const plainNightRules=(()=>{
  const {min,max,PI,sin,cos}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  // FULL, DAY: m from the edge of his sole: from there on deep night, day. PACE: k changes by no more than this in a second. HAND: here the light is nobody's: the moon hands it to the sun.
  const FULL=460,DAY=60,PACE=.12,HAND=.53;
  // BESIDE: how far beside him the sun comes up (degrees, to the side where it stands by day). MOON: how far on his other side the moon stands. FIX: from here on the dawn stays where it is.
  const BESIDE=24,MOON=30,FIX=.75;
  const T={
    k:     [0,              .15,            .28,            .38,            .45,            .53,            .60,            .70,            .82,            1],
    // How high sun and moon stand (degrees); the light of the one or the other; the sky's light on all things (1: as by day).
    sun:   [36.86,          25,             14,             7.5,            3.6,            -.5,            -5,             -10,            -15,            -20],
    moon:  [-14,            -8,             -3,             0,              2,              4.5,            6.5,            9,              11.5,           13],
    key:   [[1.42,1.27,.98],[1.45,1.20,.84],[1.40,1.00,.58],[1.12,.66,.32], [.56,.27,.11],  [0,0,0],        [.06,.08,.12],  [.20,.27,.40],  [.31,.43,.61],  [.37,.52,.73]],
    sky:   [[1,1,1],        [.94,.91,.94],  [.80,.75,.82],  [.72,.66,.74],  [.67,.60,.71],  [.62,.575,.72], [.51,.52,.665],  [.375,.41,.54],[.335,.37,.495],[.315,.35,.475]],
    // What the strip of the dawn throws on the plain, before the sun is up.
    glow:  [[0,0,0],        [0,0,0],        [.03,.02,.01],  [.16,.10,.06],  [.36,.23,.19],  [.40,.27,.29],  [.24,.20,.27],  [0,0,0],        [0,0,0],        [0,0,0]],
    // The air far off, towards the light; the sky above and lower down; the strip on the horizon, how strong, how high it reaches; the rose belt opposite.
    far:   [[.66,.77,.86],  [.70,.74,.78],  [.68,.63,.65],  [.56,.48,.54],  [.43,.39,.48],  [.32,.32,.43],  [.245,.27,.37], [.19,.225,.31], [.165,.20,.28], [.155,.19,.265]],
    halo:  [[.20,.10,-.06], [.26,.14,0],    [.34,.18,.04],  [.40,.20,.06],  [.34,.15,.05],  [.16,.08,.05],  [.05,.04,.04],  [.03,.035,.045],[.06,.07,.09],  [.075,.09,.115]],
    top:   [[.24,.49,.83],  [.26,.47,.76],  [.27,.41,.64],  [.24,.33,.53],  [.20,.27,.45],  [.165,.225,.385],[.13,.175,.30],[.105,.14,.225],[.095,.125,.19],[.09,.115,.17]],
    low:   [[.60,.77,.93],  [.66,.74,.84],  [.68,.64,.70],  [.58,.51,.60],  [.46,.44,.56],  [.36,.37,.51],  [.27,.30,.43],  [.21,.245,.35], [.19,.225,.31], [.185,.215,.30]],
    strip: [[1,.90,.70],    [1,.86,.58],    [1,.77,.46],    [1,.66,.32],    [1,.57,.27],    [.95,.53,.33],  [.84,.60,.48],  [.68,.66,.62],  [.34,.38,.45],  [.2,.24,.32]],
    long:  [0,              .20,            .60,            .95,            1,              1,              1,              .98,            .36,            0],
    wide:  [.24,            .22,            .19,            .165,           .15,            .135,           .12,            .095,           .07,            .06],
    belt:  [[0,0,0],        [0,0,0],        [.05,.01,.01],  [.12,.04,.05],  [.13,.045,.065],[.085,.03,.05], [.03,.01,.02],  [0,0,0],        [0,0,0],        [0,0,0]],
    // The sun's own colour; the clouds in the light, towards the dawn, in the shade; the mountains' share of the light.
    disc:  [[1,.72,.40],    [1,.70,.38],    [1,.64,.30],    [1,.54,.22],    [1,.44,.16],    [.9,.34,.12],   [.6,.2,.1],     [.3,.1,.05],    [0,0,0],        [0,0,0]],
    lit:   [[.99,.96,.90],  [.99,.93,.84],  [.95,.79,.66],  [.82,.58,.52],  [.66,.43,.46],  [.48,.35,.42],  [.355,.32,.41], [.31,.345,.44], [.34,.405,.52], [.37,.45,.565]],
    dawn:  [[.99,.96,.90],  [1,.93,.80],    [1,.82,.58],    [1,.66,.42],    [1,.53,.36],    [.86,.44,.38],  [.60,.38,.42],  [.35,.35,.43],  [.34,.405,.52], [.37,.45,.565]],
    shade: [[.70,.77,.85],  [.67,.69,.77],  [.57,.53,.63],  [.43,.39,.51],  [.33,.32,.44],  [.255,.265,.375],[.20,.225,.32],[.165,.195,.275],[.15,.18,.25], [.145,.17,.235]],
    rock:  [[1,1,1],        [.95,.90,.87],  [.80,.68,.66],  [.60,.50,.53],  [.46,.42,.49],  [.35,.36,.46],  [.27,.30,.41],  [.21,.25,.35],  [.185,.225,.31],[.18,.215,.295]],
    // Mist: how thick, how high up (m), how it thins upwards (m); its colour. How much is there of the stars, the moon, the fireflies, his lamps; how the blades shine.
    mist:  [0,              0,              .010,           .021,           .027,           .031,           .033,           .034,           .034,           .034],
    lies:  [2.4,            1.6,            .5,             -.25,           -.6,            -.85,           -.95,           -1,             -1,             -1],
    thins: [2.6,            2.2,            1.6,            1.15,           .95,            .85,            .8,             .75,            .72,            .72],
    fog:   [[.90,.90,.88],  [.92,.88,.80],  [.92,.80,.70],  [.80,.63,.60],  [.60,.49,.55],  [.42,.40,.51],  [.34,.365,.475],[.29,.335,.445],[.275,.33,.435],[.27,.33,.44]],
    stars: [0,              0,              0,              0,              0,              .03,            .16,            .50,            .88,            1],
    face:  [0,              0,              0,              .05,            .18,            .36,            .58,            .84,            .98,            1],
    flies: [0,              0,              0,              0,              0,              .10,            .42,            .85,            1,              1],
    lamps: [0,              .02,            .18,            .45,            .66,            .84,            .94,            1,              1,              1],
    shine: [0,              .05,            .16,            .30,            .34,            .30,            .40,            .55,            .62,            .62]};
  // One number for each k, one after the other without a corner, and never beyond its neighbours (as in the giant's night.js).
  const curve=(xs,ys)=>{const n=xs.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));m.push(d[0]);for(let i=1;i<n-1;i++)m.push(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));m.push(d[n-2]);
    return x=>{x=cl(x,xs[0],xs[n-1]);let i=0;while(i<n-2&&x>xs[i+1])i++;const h=xs[i+1]-xs[i],t=(x-xs[i])/h,u=t*t,v=u*t;return ys[i]*(2*v-3*u+1)+h*m[i]*(v-2*u+t)+ys[i+1]*(3*u-2*v)+h*m[i+1]*(v-u);};};
  const C={};for(const n in T)if(n!=='k')C[n]=Array.isArray(T[n][0])?[0,1,2].map(q=>curve(T.k,T[n].map(v=>v[q]))):[curve(T.k,T[n])];
  const value=(n,k)=>C[n].length>1?C[n].map(f=>f(k)):C[n][0](k);
  // k for d metres to the edge of his sole. next: one step from k towards that: slowly, and never back to night.
  const at=d=>cl((d-DAY)/(FULL-DAY)),next=(k,d,dt)=>min(k,max(at(d),k-PACE*dt));
  // Where the sun stands (round the sky, up; rad): it comes up at `rise` and goes to where it stands by day (home), the short way round.
  const turn=a=>a-2*PI*Math.round(a/(2*PI));
  function sunAt(k,rise,home){const u=1-ease(0,.50,k);return {a:rise+turn(home-rise)*u,h:value('sun',k)*PI/180};}
  const way=(a,h)=>[sin(a)*cos(h),sin(h),cos(a)*cos(h)];
  return {FULL,DAY,PACE,HAND,BESIDE,MOON,FIX,T,value,at,next,sunAt,way,turn,ease,cl};
})();

function plainNight(level){
  if(level.night&&level.night.set)return level.night;
  if(!level.night){console.warn('plainNight: level.night=true comes before the scene is made: it stays day');return {k:0,set(){},at(){return 0;},follow(){return 0;},jump(){},raise(){}};}
  const R=plainNightRules,{min,max,sin,cos,hypot,atan2,exp,PI,floor,ceil}=Math,{ease,value}=R,V2=THREE.Vector2,V3=THREE.Vector3,V4=THREE.Vector4,deg=PI/180,v3=(...a)=>({value:new V3(...a)}),n1=v=>({value:v}),SIDE=level.SIDE||256;
  // HALF: half the moon (degrees, as wide as over the giant). STRIPS: the shadows are worked out in so many pieces, one a picture. POLE: square to the galaxy's band.
  const HALF=2.35,STRIPS=16,POLE=[.62,.42,.66];
  let seed=907;const rnd=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};// (its own: nothing else on the plain moves its place for it)
  const own={night:n1(0),WARM:v3(1.42,1.27,.98),DIM:v3(1,1,1),FARN:v3(),HALO:v3(),haloTo:v3(0,0,1),SHINE:v3(),EMBER:v3(),MIST:{value:new V4()},FOG:v3(),castMap:n1(null),castDay:n1(1),castLong:n1(1),sunUp:v3(0,1,0),moonUp:v3(0,1,0),
    skyTop:v3(),skyLow:v3(),STRIP:{value:new V4()},stripWide:n1(.1),BELT:v3(),DISC:v3(),cloudLit:v3(),cloudDawn:v3(),cloudDark:v3(),cloudTo:{value:new V2()},rockDim:v3(1,1,1),moonFace:n1(null),moonShow:n1(0)};
  const giantU={map2:n1(null),lampsOn:n1(1),there:n1(1)};
  let k=0,U=null,shared=null,home=null,day=null,rise=null,moonA=null,dirty=STRIPS,cast=null,things=null,clock=0,all=true,wall=null,jumped=true;

  // ---------- what the shaders are told ----------
  // shone: whether sun or moon come to a place on the ground, now: by day the plain's own map (s).
  const UNI=`uniform float night,castDay,castLong;uniform vec3 WARM,DIM,FARN,HALO,haloTo,SHINE,EMBER,FOG,cloudLit,cloudDark;uniform vec4 MIST;uniform sampler2D castMap;
    float shone(vec2 q,float s){return night>0.?mix(textureLod(castMap,clamp(q/${SIDE}.+.5,.001,.999),0.).r,s,castDay):s;}`;
  // nightHaze: all things end in it: by night eyes see less colour, everything is darker, and mist lies in the hollows.
  const AIR=`float nightFire(){return night>0.?1./DIM.g:1.;}
    // What the bright strip of the dawn throws on things before the sun is up, from its side.
    vec3 nightGlow(vec3 N){return EMBER*(.55+.45*dot(N,haloTo));}
    vec3 nightHaze(vec3 c,vec3 p){
      float l=dot(c,vec3(.25,.55,.20)),m=max(c.r,max(c.g,c.b));c=mix(c,l*vec3(.86,1.,1.22),smoothstep(.25,.75,night)*.66*(1.-smoothstep(1.2,2.4,m)))*DIM;
      vec3 v=p-cameraPosition;float d=length(v);v/=max(d,.01);float a=pow(max(0.,dot(v,haloTo)),4.);c=mix(c,FARN+HALO*a,1.-exp(-max(0.,d-6.)*.0019));
      if(MIST.x>0.){float e=exp(-(cameraPosition.y-MIST.y)/MIST.z),b=exp(-(p.y-MIST.y)/MIST.z),y=cameraPosition.y-p.y,q=MIST.x*d*(abs(y)>.001?(b-e)*MIST.z/y:e);
        q*=.25+1.5*smoothstep(.36,.62,textureLod(tiles,p.xz*.0075+t*vec2(.0011,.0006),0.).r);c=mix(c,FOG+HALO*a*1.3,(1.-exp(-min(q,4.)))*.90);}
      return c;}
    // The blades shine where the wind lays them over: silver by the moon, gold by the first sun; in waves. h: how far up the blade.
    vec3 nightSheen(vec2 q,float h){float w=textureLod(tiles,q*.021-t*vec2(.035,.02),0.).r,b=textureLod(tiles,q*.19,0.).r;return SHINE*h*(1.05-.55*h)*(.16+1.5*smoothstep(.44,.64,w))*(.5+b);}
    // All the light on rock: N: its normal, open: how much of the sky it sees (0..1), seen: 1 where sun or moon come to it. (As STONE's day() in wind-plain.js.)
    vec3 plainLight(vec3 p,vec3 N,float open,float seen){return WARM*1.12*max(0.,dot(N,sun))*seen+(vec3(.50,.58,.66)*(1.16+.30*N.y)+vec3(.34,.35,.18)*max(0.,.7-N.y*.6))*(.42+.58*open)+(night>0.?nightGlow(N):vec3(0.));}`;
  // The same clouds and mountains as by day (wind-plain.js), in the light of the hour; the strip, the moon.
  const HEAVEN=`uniform vec3 skyTop,skyLow,BELT,DISC,cloudDawn,rockDim,sunUp,moonUp;uniform vec4 STRIP;uniform float stripWide,moonShow;uniform vec2 cloudTo;uniform sampler2D moonFace;
    float nTex(vec2 u){return textureLod(tiles,u,0.).r;}
    float nTop(float a,int i){float k=i==0?3.:4.,s=i==0?.13:.71,r=nTex(vec2(a*k,s))*.62+nTex(vec2(a*k*3.,s+.31))*.26+textureLod(tiles,vec2(a*k*9.,s+.57),0.).g*.12;return i==0?.050+.155*pow(r,1.8):.030+.060*r;}
    // u, f: where in the clouds' picture that is, and their heaps there; how much of a cloud there is.
    float nCloud(vec3 v,out vec2 u,out vec2 f){vec2 q=v.xz/(v.y+.10);u=q*.052+t*vec2(.0005,.0002);f.y=nTex(u*.55+.2);f.x=nTex(u)*.52+nTex(u*2.7+.4)*.26+nTex(u*7.1+.7)*.14+f.y*.35;return smoothstep(.66,.80,f.x)*smoothstep(.015,.07,v.y);}`;
  const SKY=HEAVEN+`
    vec3 nightSky(vec3 v){
      float h=v.y,e=dot(v.xz/max(length(v.xz),1e-4),normalize(sunUp.xz))*.5+.5,s=max(0.,dot(v,sunUp)),m=max(0.,dot(v,moonUp));vec3 air=FARN+HALO*pow(max(0.,dot(v,haloTo)),4.);
      vec3 c=mix(skyLow,skyTop,pow(smoothstep(0.,.8,h),.7));c=mix(air,c,smoothstep(-.02,.16,h));
      // The strip: brightest low down where the sun will come, and thinner round the sky.
      float b=STRIP.w*(.10+.90*pow(e,5.))*exp(-max(0.,h-.05)/(stripWide*(.35+.65*e)));c=mix(c,STRIP.rgb,min(1.,b*.92));{float x=(h-.21)/.10;c+=BELT*(1.-e)*exp(-x*x);}
      // The galaxy, faint, with dark lanes; the moon and the light round it.
      {float x=dot(v,normalize(vec3(${POLE.join()})))/.21,g=exp(-x*x);if(g>.02&&night>.6){vec2 q=v.xz/(1.+abs(v.y))*1.3;float n=nTex(q*.9+.3)*.6+nTex(q*2.6)*.4;c+=vec3(.070,.080,.125)*g*smoothstep(.34,.66,n)*smoothstep(.10,.45,h)*smoothstep(.60,1.,night);}}
      c+=DISC*(.12*pow(s,7.)+.25*pow(s,90.)+1.6*smoothstep(.9992,.9996,s));
      c+=vec3(.62,.80,1.05)*moonShow*(.055*pow(m,14.)+.10*pow(m,90.)+.24*pow(m,900.));
      if(m>.99&&moonShow>0.){vec3 r=normalize(cross(vec3(0.,1.,0.),moonUp)),u=cross(moonUp,r);vec2 q=vec2(-dot(v,r),dot(v,u))/${Math.tan(HALF*deg).toFixed(5)};float l=length(q),w=fwidth(l)*1.2;if(l<1.+w)c=mix(c,mix(c,textureGrad(moonFace,q*.4925+.5,dFdx(q)*.5,dFdy(q)*.5).rgb*vec3(.93,.97,1.02),min(1.,.12+moonShow)*smoothstep(0.,.12,moonShow)),1.-smoothstep(1.-w,1.+w*.3,l));}
      if(h>.015){
        vec2 u,f;float a=nCloud(v,u,f);vec2 z=u+cloudTo*.012;float g=nTex(z)*.52+nTex(z*2.7+.4)*.26+f.y*.35;vec3 L=mix(cloudLit,cloudDawn,smoothstep(.45,1.,e)*smoothstep(.75,.10,h));
        c=mix(c,mix(cloudDark,L,clamp(.62+(f.x-g-.06)*4.2,0.,1.)),a*mix(.93,.86,min(1.,night*2.)));
        vec2 q=v.xz/(h+.10);c=mix(c,L,smoothstep(.5,.9,nTex(q*vec2(.05,.16)+.3)*.7+nTex(q*vec2(.11,.5))*.4)*mix(.16,.26,min(1.,night*3.))*smoothstep(.1,.4,h));}
      float a=atan(v.x,v.z)/6.2831853+.5,k=h/length(v.xz);
      for(int i=0;i<2;i++){float top=nTop(a,i);if(k<top){float g=tex(vec2(a*(i==0?17.:23.)+k*2.6,k*4.2-a*5.)).r*.6+tex(vec2(a*47.-k*7.,k*11.)).r*.4,o=1.-k/top,j=smoothstep(.40,.60,g+.10*o);
        vec3 z=i==0?mix(vec3(.36,.46,.60),vec3(.66,.66,.64),j):mix(vec3(.30,.43,.40),vec3(.50,.58,.42),j);if(i==0)z=mix(z,vec3(.95,.96,.98),smoothstep(.088,.112,k+.10*(g-.5))*(.5+.5*j));
        c=mix(z*rockDim,air+STRIP.rgb*STRIP.w*.22*pow(e,6.),(i==0?.52:.46)+.32*o*o);}}
      return c;}`;

  // ---------- the giant, far off: his night on the same pictures; the beam of his eye ----------
  // rim: how far over the mist's edge a place of his sheet is (u: 0..1 on it; also far beside it): the same for him and for the mist that takes him. gone: 0: he is there .. 1: all of him is gone.
  const RIM=`float rim(vec2 u,float gone){float x=textureLod(tiles,vec2(u.x*.055+t*.0016,u.y*.05-t*.0012),0.).r*.62+textureLod(tiles,vec2(u.x*.17-t*.003,u.y*.16),0.).r*.38;return u.y+(x-.45)*.75-(gone*1.75-.42);}`;
  const giant={U:giantU,GLSL:RIM+`uniform sampler2D map2;uniform float lampsOn,there;
      vec4 dark1(float i){vec2 q=vec2((mod(i,12.)+clamp(u.x,.006,.994))/12.,(1.-floor(i/12.)+clamp(u.y,.004,.996))/2.);vec4 c=texture2D(map2,q);return vec4(c.rgb*c.a,c.a);}
      // c: his day, times a. By night: his rock dark before the sky, his lamps and his core as bright as they are.
      // there: 1: he stands there; towards 0 the morning's mist (the bank, below) swallows him, from his feet to his head, and above it he pales into the sky.
      vec4 nightGiant(float i,float k,vec4 c,vec3 p){
        float w=min(1.,night*8.);vec3 v=normalize(p-cameraPosition),air=mix(FAR+vec3(.20,.10,-.06)*pow(max(0.,dot(v,sun)),4.),FARN+HALO*pow(max(0.,dot(v,haloTo)),4.),w);
        vec4 n=mix(dark1(i),dark1(mod(i+1.,24.)),smoothstep(0.,1.,k));c.rgb*=mix(vec3(1.),DIM,.9*w)*(1.-.48*smoothstep(.10,.34,night));float hot=n.a>.01?smoothstep(.10,.32,(n.r-n.b)/n.a):0.,f=smoothstep(.10,.27,night);n.rgb=mix(n.rgb,vec3(.13,.13,.16)*n.a,hot*(1.-lampsOn)*.85);c=mix(c,n,f);if(c.a<.01)discard;c.rgb/=c.a;
        c.rgb=mix(c.rgb*mix(vec3(.86,.90,.98),vec3(1.08,1.08,1.12),f),air,(.16+.45*exp(-u.y*7.))*(1.-.75*hot*lampsOn));
        if(there<1.){f=1.-there;float o=smoothstep(0.,.55,f);c.rgb=mix(c.rgb,air,.62*o);c.a*=smoothstep(-.14,.24,rim(u,f))*(1.-.72*o)*(1.-smoothstep(.80,.97,f));if(c.a<.004)discard;}
        return c;}`,
    build(m,shader,step){
      const t=new THREE.TextureLoader().load(far_giant_night);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;giantU.map2.value=t;
      // The beam: a sheet from his eye, wider and fainter as it goes; he looks slowly up and down with it: one sees from afar that he is awake.
      const at={value:new V4()},b=new THREE.Mesh(new THREE.PlaneGeometry(1,1,12,1).translate(.5,0,0),shader({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{at,lampsOn:giantU.lampsOn,there:giantU.there},
        vertexShader:'uniform vec4 at;varying vec2 e;void main(){e=vec2(position.x,position.y*2.);float w=mix(.006,.075,position.x)*e.y,c=cos(at.z),s=sin(at.z);vec2 q=at.xy+vec2(-position.x*.62*c-w*s,position.x*.62*s-w*c)*vec2(1.72727,1.);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(q.x-.5,q.y,0.,1.);}',
        fragmentShader:'uniform float lampsOn,there;varying vec2 e;void main(){float a=exp(-e.y*e.y*4.)*(1.-e.y*e.y)*(1.-e.x)*(1.-e.x)*(.35+.65*exp(-e.x*5.))*smoothstep(0.,.03,e.x);gl_FragColor=vec4(vec3(1.,.66,.30)*a*.42*there*smoothstep(.55,1.,lampsOn),1.);}'}));
      b.frustumCulled=false;b.renderOrder=-7;m.add(b);
      // The bank of mist that takes him: 640 m off, before the hills at the horizon, some 40 degrees to each side of him, about as high as what is already gone of him (his head pales away over it); when all of him is gone it thins out and sinks. bank: how much is gone, how thick it is, where he stands round the sky.
      const R0=640,bank={value:new V3()},q=new THREE.Mesh(new THREE.PlaneGeometry(1,1,48,10),shader({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{bank},
        vertexShader:`uniform vec3 bank;varying vec2 u,o;varying vec3 p;varying float g;void main(){float a=position.x*1.52,b=bank.z-a;p=cameraPosition+vec3(sin(b)*${R0}.,mix(-46.,300.,position.y+.5),cos(b)*${R0}.);g=ground(p.xz);u=vec2(tan(a)*5.79+.5,((p.y-cameraPosition.y)*${(1200/R0).toFixed(4)}+14.)/357.);o=vec2(a/.76,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader:RIM+`uniform vec3 bank;varying vec2 u,o;varying vec3 p;varying float g;void main(){
          float r=rim(u,bank.x)+.55*o.x*o.x,n=textureLod(tiles,vec2(u.x*.045-t*.0022,u.y*.21+t*.0008),0.).r*.6+textureLod(tiles,vec2(u.x*.15+t*.0035,u.y*.55),0.).r*.4,e=1.-smoothstep(-.34,.16,r),k=e*bank.y*smoothstep(1.,.55,abs(o.x)+(n-.45)*.5)*smoothstep(0.,16.,p.y-g)*smoothstep(300.,215.,p.y)*(.78+.6*(n-.45));if(k<.004)discard;
          vec3 v=normalize(p-cameraPosition);float a=pow(max(0.,dot(v,haloTo)),4.);vec3 low=mix(FARN,FOG,.62)+HALO*a,top=FOG+HALO*(.45+a*1.2);gl_FragColor=vec4(mix(low,top,clamp(smoothstep(-.55,.05,r)*.8+(n-.45)*1.3,0.,1.)),min(.94,k));}`}));
      q.frustumCulled=false;q.renderOrder=-6;m.parent.add(q);let sunk=0;
      giant.mist=(dt,at)=>{const f=1-giantU.there.value;sunk=R.cl(sunk+(f>=1?dt/6:-dt/2));const s=ease(0,1,sunk);bank.value.set(min(f,.62+.12*f)-.5*s,ease(0,.16,f)*(1-.3*ease(.5,1,f))*(1-s),at);q.visible=bank.value.y>.003||all;if(jumped)sunk=f>=1?1:0;jumped=false;};
      giant.eye=()=>{const i=floor(step.value)%24,f=step.value-floor(step.value),a=far_giant_eye[i],c=far_giant_eye[(i+1)%24];at.value.set(a[0]+(c[0]-a[0])*f,a[1]+(c[1]-a[1])*f,.10+.16*sin(clock*.23)+.07*sin(clock*.61+1),0);b.visible=k>.3||all;};}};

  // ---------- stars, fireflies, the map of what throws a shadow ----------
  // Every star is a point of its own, at its own place in the sky (as in the giant's night.js): few bright ones, many faint, more along the galaxy. None before a mountain or a cloud.
  function stars(shader){
    const N=9000,p=[],l=[],v=new V3(),pole=new V3(...POLE).normalize();for(let i=0;i<N;){v.set(rnd(-1,1),rnd(0,1),rnd(-1,1));const r=v.length();if(r>1||r<.05)continue;v.divideScalar(r);if(v.y<.03||rnd()>.34+.66*exp(-((v.dot(pole)/.20)**2)))continue;const b=.030*rnd()**-.80*(i<10?2:1),t=rnd();p.push(v.x,v.y,v.z);l.push(min(b,3.2),t<.60?rnd(0,.35):t<.85?rnd(.35,.6):rnd(.6,1));i++;}
    const g=new THREE.BufferGeometry(),U1={dots:n1(1),show:n1(0)};g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('look',new THREE.Float32BufferAttribute(l,2));
    const m=new THREE.Points(g,shader({uniforms:U1,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,/* (not 'transparent': then they would come after the grass) */
      vertexShader:HEAVEN+`attribute vec2 look;uniform float dots,show,fine;varying vec3 c;void main(){vec3 d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*d*1000.,1.);float b=look.x*show*mix(.10,1.,smoothstep(.02,.32,d.y))*(1.-.6*smoothstep(.955,.9985,dot(d,moonUp)));b=max(0.,b-.05*(1.-show));
        if(b>.002){float a=atan(d.x,d.z)/6.2831853+.5,k=d.y/length(d.xz);vec2 u,f;b*=smoothstep(0.,.02,k-max(nTop(a,0),nTop(a,1)))*(1.-nCloud(d,u,f))*step(dot(d,moonUp),${cos(HALF*deg).toFixed(6)});}
        c=(look.y<.5?mix(vec3(.72,.84,1.),vec3(1.,.98,.95),look.y*2.):mix(vec3(1.,.98,.95),vec3(1.,.74,.50),look.y*2.-1.))*b;gl_PointSize=(1.28+.95*min(1.5,sqrt(look.x)))*dots*4.*fine;if(b<=.002)gl_Position=vec4(0.,0.,3.,1.);}`,
      fragmentShader:'varying vec3 c;void main(){vec2 u=(gl_PointCoord-.5)*2.;float r=dot(u,u);if(r>1.)discard;gl_FragColor=vec4(pow(1.-exp(-c*exp(-r*7.)*(1.-r)*2.),vec3(1./1.7)),1.);}'}));
    m.frustumCulled=false;m.renderOrder=-8.5;return {m,U:U1};
  }
  // Fireflies: a few, always round you, over the grass: each glows up, wanders a little, goes out. Greener than his lamps.
  function flies(shader){
    const N=120,BOX=64,g=new THREE.InstancedBufferGeometry(),a=new Float32Array(N*4),U1={glow:n1(0)};for(let i=0;i<N*4;i++)a[i]=i%4<2?rnd()*BOX:rnd();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=N;
    const m=new THREE.Mesh(g,shader({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U1,vertexShader:`uniform float glow;attribute vec4 a;varying vec2 u;varying float k;void main(){u=position.xy;float s=a.w*6.2832,w=t*(.35+.3*a.z);vec2 q=mod(a.xy-cameraPosition.xz,${BOX}.)-${BOX/2}.+cameraPosition.xz+vec2(sin(w+s),cos(w*.83+s*2.))*1.1;
        vec3 c=vec3(q.x,ground(q)+.35+1.5*a.z*a.z+.22*sin(w*1.7+s*3.),q.y),v=cameraPosition-c;float d=length(v);v/=max(d,.01);k=glow*smoothstep(.15,.85,sin(t*(.55+.6*a.w)+s*5.))*(1.-smoothstep(${BOX/2-10}.,${BOX/2}.,d))*smoothstep(.5,2.5,d);vec3 x=normalize(vec3(v.z,0.,-v.x));c+=(x*u.x+cross(v,x)*u.y)*(.10+d*.0036);gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);if(k<.004)gl_Position=vec4(0.,0.,3.,1.);}`,
      fragmentShader:'varying vec2 u;varying float k;void main(){float r=dot(u,u);if(r>1.)discard;gl_FragColor=vec4((vec3(.62,.95,.30)*exp(-r*5.)*.55+vec3(.9,1.,.6)*exp(-r*60.))*(1.-r)*k,1.);}'}));
    m.frustumCulled=false;m.renderOrder=6;return {m,U:U1,N};
  }
  // How high something stands over the ground, everywhere on the plain; from it, whenever sun or moon have moved: what they reach. (By day the plain has its own map, worked out once, finer.)
  function shadows(N){
    const half=THREE.DataUtils.toHalfFloat,data=new Uint16Array(N*N),tall=new THREE.DataTexture(data,N,N,THREE.RedFormat,THREE.HalfFloatType);tall.magFilter=tall.minFilter=THREE.LinearFilter;tall.unpackAlignment=2;tall.needsUpdate=true;
    // In this rectangle; top(x, z): how high the thing is over the ground there.
    const raise=(x0,z0,x1,z1,top)=>{const at=v=>floor((v/SIDE+.5)*N);for(let j=max(0,at(z0));j<=min(N-1,at(z1));j++)for(let i=max(0,at(x0));i<=min(N-1,at(x1));i++){const o=j*N+i,h=half(max(0,top(((i+.5)/N-.5)*SIDE,((j+.5)/N-.5)*SIDE)));if(h>data[o])data[o]=h;}tall.needsUpdate=true;dirty=STRIPS;};
    for(const q of level.STONES)raise(q.x-q.reach,q.z-q.reach,q.x+q.reach,q.z+q.reach,(x,z)=>{const g=level.ground(x,z);let y=g+q.s*level.KINDS[q.k].box.y1*1.7;for(let i=0;i<24&&y>g;i++){const d=level.rock(x,y,z);if(d<.03)break;y-=max(.04,d*.9);}return y-g;});
    const T=new THREE.WebGLRenderTarget(N,N,{depthBuffer:false,format:THREE.RedFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),S=new THREE.Scene(),C=new THREE.Camera(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tall:{value:tall},to:U.sun},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
      // The ground itself throws shadows too: the first sun comes to the crests, then into the hollows.
      fragmentShader:`uniform sampler2D tall;uniform vec3 to;varying vec2 u;${level.GROUND}void main(){vec2 q=u*${(SIDE/2).toFixed(1)},s=to.xz/length(to.xz);float y=ground(q)+.06,r=max(.02,to.y/length(to.xz)),lit=1.;
        for(int i=1;i<=40;i++){float f=float(i),d=.28*f*(1.+.13*f);vec2 p=q+s*d;float o=y+d*r-ground(p)-texture2D(tall,p/${SIDE}.+.5).r,w=.05+.035*d;lit=min(lit,smoothstep(-w,w,o+w*.55));if(lit<.004)break;}gl_FragColor=vec4(lit,0.,0.,1.);}`}));q.frustumCulled=false;S.add(q);T.scissorTest=true;own.castMap.value=T.texture;
    // One piece of it (or all at once).
    let next=0;const work=(renderer,whole)=>{const was=renderer.getRenderTarget(),h=ceil(N/STRIPS);T.scissor.set(0,whole?0:next*h,N,whole?N:h);renderer.setRenderTarget(T);renderer.render(S,C);renderer.setRenderTarget(was);next=whole?0:(next+1)%STRIPS;dirty-=whole?STRIPS:1;};
    return {raise,work,list:[S,C]};
  }

  // ---------- its hooks in wind-plain.js: the uniforms, then what is made, then each picture ----------
  function lend(u,s){Object.assign(u,own);home=u.sun.value.clone();u.sun={value:home.clone()};U=u;shared=s;// (Its face comes a moment later than the first picture, and that one stays behind the start card: a pale disc so long, or the moon would be a black hole.)
    const pale=new THREE.DataTexture(new Uint8Array([198,200,202,255]),1,1);pale.needsUpdate=true;own.moonFace.value=pale;const t=new THREE.TextureLoader().load(far_moon,()=>{own.moonFace.value=t;pale.dispose();});t.minFilter=THREE.LinearMipmapLinearFilter;}
  function build(scene,shader,N){day={bounce:shared.partBounce.value.clone(),haze:shared.partHaze.value.clone(),home:atan2(home.x,home.z)};things={stars:stars(shader),flies:flies(shader)};scene.add(things.stars.m,things.flies.m);cast=shadows(N);api.raise=cast.raise;put();}
  // Where the giant stands round the sky, seen from you; the dawn on the one side of him, the moon on the other.
  const his=()=>{const g=level.outside&&level.outside.giant;return g?atan2(-sin(g.at),-cos(g.at)):PI;};
  function put(){
    const set=(u,n,a=1)=>{const v=value(n,k);u.value.set(v[0]*a,v[1]*a,v[2]*a);};own.night.value=k;
    if(k===0){own.WARM.value.set(1.42,1.27,.98);own.DIM.value.set(1,1,1);U.sun.value.copy(home);own.castDay.value=own.castLong.value=1;own.MIST.value.x=0;shared.partBounce.value.copy(day.bounce);shared.partHaze.value.copy(day.haze);shared.handLight.value.set(1,1,1);giantU.lampsOn.value=things.stars.U.show.value=0;tint(null);return;}
    if(rise===null||moonA===null||k>R.FIX){const a=his(),s=R.turn(day.home-a)<0?-deg:deg;if(rise===null||k>R.FIX)rise=a+s*R.BESIDE;if(moonA===null)moonA=a-s*R.MOON;}
    const s=R.sunAt(k,rise,day.home),sun=own.sunUp.value.set(...R.way(s.a,s.h)),moon=own.moonUp.value.set(...R.way(moonA,value('moon',k)*deg));sun.lerp(home,1-ease(0,.06,k)).normalize();
    // The one light that throws shadows (never quite level: its shadows would have no end).
    const to=U.sun.value,x=to.x,y=to.y,z=to.z,low=sin(3*deg);to.copy(k>R.HAND?moon:sun);if(to.y<low)to.setY(low).normalize();if(hypot(to.x-x,to.y-y,to.z-z)>1e-5)dirty=STRIPS;
    set(own.DIM,'sky');const K=value('key',k),d=own.DIM.value;own.WARM.value.set(K[0]/d.x,K[1]/d.y,K[2]/d.z);own.SHINE.value.copy(own.WARM.value).multiplyScalar(value('shine',k));const W=value('glow',k);own.EMBER.value.set(W[0]/d.x,W[1]/d.y,W[2]/d.z);
    set(own.FARN,'far');set(own.HALO,'halo');own.haloTo.value.copy(k>.70?moon:sun);own.MIST.value.set(value('mist',k),value('lies',k),value('thins',k),0);set(own.FOG,'fog');
    own.castDay.value=1-ease(.03,.14,k);own.castLong.value=min(7,home.y/hypot(home.x,home.z)*hypot(to.x,to.z)/to.y);
    const p=value('strip',k);own.STRIP.value.set(p[0],p[1],p[2],value('long',k));own.stripWide.value=value('wide',k);set(own.skyTop,'top');set(own.skyLow,'low');set(own.BELT,'belt');set(own.DISC,'disc',ease(-6,2,value('sun',k)));set(own.cloudLit,'lit');set(own.cloudDawn,'dawn');set(own.cloudDark,'shade');set(own.rockDim,'rock');
    const c=ease(.50,.70,k);own.cloudTo.value.set(sun.x+(moon.x-sun.x)*c,sun.z+(moon.z-sun.z)*c);own.moonShow.value=value('face',k);giantU.lampsOn.value=value('lamps',k);things.stars.U.show.value=value('stars',k);things.flies.U.glow.value=value('flies',k);
    shared.partBounce.value.copy(day.bounce).multiply(d);shared.partHaze.value.copy(own.FARN.value);shared.handLight.value.set(d.x**.85,d.y**.85,d.z**.85);tint(d);
  }
  // The wall of wind has two colours of its own (wind-wall.js).
  function tint(d){const a=level.wind&&level.wind.art,u=a&&a.U;if(!u)return;if(!wall)wall={dust:u.dust.value.clone(),dark:u.dark.value.clone()};for(const n of ['dust','dark']){u[n].value.copy(wall[n]);if(d)u[n].value.multiply(d);}}
  function set(v){v=R.cl(v);if(v===k)return;if(v===1)moonA=null;k=v;if(things)put();}
  function view(camera,dt){
    clock+=dt;const renderer=api.renderer||(typeof game!=='undefined'&&game?game.renderer:null);
    // (The first picture: only now he has his place. And all that will ever be seen is drawn once, so that nothing stops later.)
    if(all)rise=moonA=null;if(k>0&&(all||k>R.FIX))put();
    things.stars.m.visible=things.stars.U.show.value>0||all;things.flies.m.geometry.instanceCount=k>.45?things.flies.N:0;if(giant.eye){giant.eye();giant.mist(dt,his());}
    if(renderer){things.stars.U.dots.value=max(.6,renderer.domElement.height/1080)/U.fine.value;if((all||k>0&&dirty>0)&&!(typeof giantFast!=='undefined'&&giantFast.making()<1)/* AHEAD: behind the bar, while the shaders are made, no picture at all: this one stood 5 s in their line */){cast.work(renderer,all);all=false;}}
  }
  const api={UNI,AIR,SKY,U:own,giant,lend,build,view,set,at:R.at,follow(d,dt){set(R.next(k,d,dt));return k;},jump(){all=jumped=true;dirty=STRIPS;},raise(){},renderer:null,rules:R,get casts(){return cast.list;}/* AHEAD: veteran-part-ride.js */,get k(){return k;},get things(){return things;}};
  return level.night=api;
}
// ?level=horse&night=1 .. 0: this hour; ?level=horse&ride: from the far end of the plain at night to his foot, which waits for you.
plainNight.test=level=>{
  if(level.name!=='horse'||typeof location==='undefined'||typeof far_giant_night==='undefined')return;const q=new URLSearchParams(location.search),ride=q.has('ride');if(!q.has('night')&&!ride)return;
  level.night=true;const n=plainNight(level),k=ride?1:Math.max(0,Math.min(1,+q.get('night')||0)),build=n.build,view=n.view;n.build=(...a)=>{build(...a);n.set(k);};if(!ride)return;
  // (The plain is a little too small for the whole way: its metres count for 1.12. The giant stands behind the foot, a little to its right; near it the mist has swallowed him.)
  const w=level.walk;Object.assign(level.start,{x:52,z:272,y:level.ground(52,272),yaw:.19});
  n.view=(camera,dt)=>{const c=camera.position,d=w.rules.beside(w.at,c.x,c.z),g=level.outside.giant;if(!w.up&&(n.k>.02||d>40))w.t=0;g.at=Math.atan2(c.x-w.at.x,c.z-w.at.z)-.13;g.there.value=Math.max(0,Math.min(1,(d-90)/210));n.follow(d*1.12,dt);view(camera,dt);};
};
