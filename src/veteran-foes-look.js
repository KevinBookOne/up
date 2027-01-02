'use strict';
// HOW THE SMALL THREE-LEGGED ONES LOOK ON HIM (veteran-foes.js; ?level=veteran only: nowhere else is this file loaded, and there they stay as creature.js draws them): pale old skin with his dust in its folds, veins and pores, thin webs that let the sun through, horn claws that stand on the rock, a wet mouth in the middle; shot, they burst into wet round pieces and threads, which fall on his rock, stick there for a moment and dry up.
// Pose, size, place, time are creature.js's and veteran-foes.js's: here is only the skin over them, bent on the graphics card.
// smallForm: its triangles (pure). smallLook.herd(scene, pack, o): a herd, in place of foeCrowd (climb-foes.js); .view(o): the one that sits on your view, in place of latchModel's (latch.js); .burst(scene, H, o): what is left of one (in his part's metres: it stays on him as he walks).
const smallForm=(()=>{
  const {sin,cos,abs,max,min,PI,pow,exp,floor,hypot}=Math,ease=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t);},hill=(x,w)=>exp(-((x/w)**2));
  const hash=(x,y,n)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(n,1274126177);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  // HORN: from here on a leg is claw. WEB: how far along the legs the skin between them reaches, and how much less in the middle (creature.js).
  const HORN=.815,WEB=[.56,.14];
  // How thick a leg is, as in creature.js, with joints one can see: a root that goes under the skin of the body, a knee, an ankle, a cuff of skin round the claw.
  const thick=t=>{if(t>HORN){const k=(t-HORN)/(1-HORN);return .0158*pow(1-k,.66)+.0008;}
    let r=.062*(1-.42*t)*pow(1-ease(.45,1,t),.85)+.0075;r*=.84+.16*ease(0,.14,t);r*=1+.14*hill(t-.25,.10)+.20*hill(t-.475,.045)-.13*hill(t-.39,.05)-.13*hill(t-.57,.06)+.22*hill(t-.745,.030)+.20*hill(t-.800,.012);return r*(1-.24*(1-ease(.44,.58,t)));};
  const ROWS=[0,.05,.1,.15,.2,.25,.3,.345,.385,.42,.45,.475,.5,.53,.55,.57,.595,.63,.665,.695,.72,.745,.77,.788,.80,.81,.8151,.835,.86,.89,.92,.945,.967,.985,.995,1],RING=14,ACROSS=20,OUT=[0,.14,.28,.42,.56,.69,.80,.89,.95,.985,1];
  // k: [which stuff, which leg or web, which side], q: what the shader bends it by, e: [how the radius changes, a lump].
  class Bag{constructor(){this.K=[];this.Q=[];this.E=[];this.I=[];}v(k,q,e=[0,0]){this.K.push(...k);this.Q.push(...q);this.E.push(...e);return this.K.length/3-1;}
    grid(a,nu,nv,turn){for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const p=a+i*(nv+1)+j,q=p+1,r=p+nv+1,s=r+1;this.I.push(...turn?[p,q,r,q,s,r]:[p,r,q,q,r,s]);}}}
  function leg(b,i,kind=0){const a=b.K.length/3;ROWS.forEach((t,n)=>{for(let j=0;j<=RING;j++){const f=j/RING*2*PI,l=1+(t<HORN&&t>.58?.10*(hash(n>>1,j%RING>>1,i+3)-.5):0),r=thick(t),d=(thick(min(1,t+.004))-thick(max(0,t-.004)))/(min(1,t+.004)-max(0,t-.004));
      // (The claw is higher than wide: it cuts.)
      const c=t>HORN?1+.30*abs(cos(f))-.18*abs(sin(f)):1;b.v([kind,i,0],[t,cos(f),sin(f),r*l*c],[t>=1?-9:d*(t>HORN&&t<HORN+.01?0:1),0]);}});b.grid(a,ROWS.length-1,RING,false);}
  // A web: two skins, one on each side, which meet at its free edge.
  function web(b,i){for(const side of [1,-1]){const a=b.K.length/3;for(let u=0;u<=ACROSS;u++)for(const w of OUT)b.v([1,i,side],[u/ACROSS,w,0,0]);b.grid(a,ACROSS,OUT.length-1,side>0);}}
  function ball(b,kind,nu,nv){const a=b.K.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const t=i/nu*PI,f=j/nv*2*PI;b.v([kind,0,0],[sin(t)*cos(f),cos(t),sin(t)*sin(f),0]);}b.grid(a,nu,nv,false);}
  const body=()=>{const b=new Bag();for(let i=0;i<3;i++)leg(b,i);for(let i=0;i<3;i++)web(b,i);ball(b,2,18,24);return b;};
  const limb=()=>{const b=new Bag();leg(b,0,3);return b;},lump=()=>{const b=new Bag();ball(b,4,12,16);return b;};
  const thread=()=>{const b=new Bag();for(let i=0;i<=14;i++)for(let j=0;j<=6;j++){const f=j/6*2*PI;b.v([5,0,0],[i/14,cos(f),sin(f),0]);}b.grid(0,14,6,false);return b;};
  return {body,limb,lump,thread,thick,HORN,WEB,ROWS,RING,ease,hash};
})();

const smallLook=(()=>{
  const F=smallForm,f1=v=>Number(v).toFixed(5);
  // ---------- the stuffs, drawn per pixel ----------
  // His world's light, as on the slime snail (slime-snail-look.js); the near rock's own shadow only near you.
  const HEAD=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vG;flat varying vec4 vI;
    float sunny(vec3 n,float away){float s=shadowed(vW+n*4.+sun*30.,3.);if(s<.01||away>26.)return s;vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/6.;}
    #define LIT mix(.47,.75,night)
    float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    // Cells: how far from the nearest edge between two, and which one.
    vec2 cells(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=g+.15+.7*vec2(h1(i+g),h1(i+g+57.))-f;float d=dot(o,o);if(d<a){b=a;a=d;id=h1(i+g+13.);}else if(d<b)b=d;}return vec2(sqrt(b)-sqrt(a),id);}
    // A skin that is not even: h: how high it is here (m).
    vec3 rough(vec3 n,float h){vec3 x=dFdx(vW),y=dFdy(vW),a=cross(y,n),b=cross(n,x);float d=dot(x,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);g*=min(1.,.65*abs(d)/max(length(g),1e-9));/* (a step narrower than a dot of the picture would be a black speck) */return normalize(abs(d)*n-g+1e-9*n);}
    // What a wet skin throws back: k: sun there, w: how wet.
    vec3 gloss(vec3 n,vec3 to,float k,float open,float w){vec3 r=reflect(-to,n);float f=pow(1.-max(0.,dot(n,to)),4.),y=smoothstep(-.3,.7,r.y),s=max(0.,dot(r,sun));return w*((.045+.6*f)*mix(vec3(.16,.14,.11)*day,skyCol*1.9,y)*open+nightKey(vW.y)*k*(1.1*pow(s,140.)+.16*pow(s,20.)));}
    const vec3 BLOOD=vec3(.20,.018,.014),DUST=vec3(.330,.262,.180);
    `;
  const SKIN=HEAD+`
    void main(){vec3 N=normalize(vN),to=normalize(cameraPosition-vW);float away=distance(vW,cameraPosition),fine=1.-smoothstep(5.,15.,away),near=1.-smoothstep(1.2,4.,away),kind=vI.x,t=vQ.x;if(dot(N,to)<-.25&&kind<.5)N=-N;
      vec3 P=vP+vI.y*vec3(3.1,1.7,2.3);vec4 g1=grain(P*5.),g2=grain(P*17.+3.),g3=vec4(0.,0.,0.,.5),g4=g3;if(fine>0.)g3=mix(g3,grain(P*52.),fine);if(near>0.)g4=mix(g4,grain(P*170.),near);
      float h=0.,wet=.16,vein=0.,horn=0.,thin=0.,open=1.,flush=vG.x,taut=vG.w,joint=0.;
      // Old skin: bone, ochre and grey in large soft patches, liver spots.
      vec3 col=mix(vec3(.690,.620,.500),vec3(.540,.455,.345),smoothstep(.36,.66,g1.a*.65+g2.a*.35));col=mix(col,vec3(.600,.570,.510),smoothstep(.50,.72,grain(P*3.1+9.).a)*.6);
      col=mix(col,vec3(.250,.155,.105),smoothstep(.61,.71,g2.a*.72+g3.a*.28)*.55*fine);col*=.80+.40*g3.a;
      if(kind<.5){
        // A leg: folds round its joints, deep where it bends, veins along it, a cuff of skin, then horn.
        float up=vQ.y;joint=max(max(exp(-pow((t-.475)/.060,2.)),.85*exp(-pow((t-.07)/.06,2.))),.9*exp(-pow((t-.755)/.042,2.)));
        float a=t*88.+g2.a*5.+g1.a*3.,ring=pow(abs(sin(a)),.7),deep=(joint*(1.-.35*up)+.14)*(1.-taut);
        float turn=atan(vQ.z,vQ.y)*.47746+.42*sin(t*8.+vI.y*3.+vQ.w*2.)+1.3*(g1.a-.5)+.35*(g2.a-.5),v=abs(fract(turn)-.5),v2=abs(fract(turn*2.+t*3.1)-.5);vein=max(1.-smoothstep(.022,.085,v),.6*(1.-smoothstep(.03,.10,v2))*smoothstep(.45,.6,g1.a))*(1.-smoothstep(.60,.76,t));
        horn=smoothstep(-.004,.004,t-${f1(F.HORN)}-.010*(g3.a-.5));
        h+=.0016*deep*ring*fine+.0011*vein;col*=1.-.50*deep*(1.-ring)*fine;
        col=mix(col,col*vec3(.50,.40,.36),joint*.85);col=mix(col,vec3(.150,.088,.062),smoothstep(.58,.81,t)*.80);
        if(horn>0.){float k=(t-${f1(F.HORN)})/${f1(1-F.HORN)},line=grain(vec3(k*2.5,vQ.yz*6.)+vI.y).a,year=sin(k*44.+g2.a*3.);vec3 c=mix(vec3(.105,.066,.038),vec3(.020,.015,.012),smoothstep(-.05,.38,k+.25*(line-.5)));c*=.7+.6*line;c=mix(c,vec3(.19,.15,.10),.35*smoothstep(.80,1.,k)*g3.a);
          col=mix(col,c,horn);h=mix(h,.0005*year*fine*(1.-k)+.0006*line*fine,horn);wet=mix(wet,.55,horn);}
        thin=.10*(1.-horn);open=mix(1.,.72,joint)*(.80+.20*up);}
      else if(kind<1.5){
        // The skin between two legs: vessels that run out from the middle and branch, finer ones between them, small folds across.
        float u=t,w=vQ.y,x=u+.055*(g1.a-.5)+.030*(g2.a-.5);thin=vG.z;
        float a=abs(fract(x*5.)-.5),b=abs(fract(x*10.+.25+.35*(g1.a-.5))-.5),line=1.-smoothstep(.016+.045*(1.-w),.050+.085*(1.-w),a);
        float twig=(1.-smoothstep(.020,.075,b))*smoothstep(.30,.55,w)*.75;vec2 c=vec2(1.,0.);if(fine>0.)c=cells(vP.xz*46.+g2.xy*.55+vI.y);float net=(1.-smoothstep(.02,.13,c.x))*fine*.42*smoothstep(.12,.4,w);
        vein=max(max(line,twig),net)*(1.-smoothstep(.90,.99,w))*smoothstep(.02,.20,thin);
        float fold=sin(w*52.+g1.a*9.+u*3.)*.5+.5,slack=1.-taut;h+=(.0009*fold*slack*(.35+.65*(1.-thin))+.0008*max(line,twig)+.0003*c.x)*fine;
        vec3 web=mix(vec3(.640,.490,.370),vec3(.540,.375,.280),g1.a);web*=.78+.44*g3.a;col=mix(col,web,smoothstep(.15,.8,thin)*.85);col*=1.-.16*(1.-fold)*fine*slack;
        // Its free edge: thicker, paler, worn.
        float rim=smoothstep(.90,.96,w);col=mix(col,vec3(.560,.460,.340)*(.7+.6*g3.a),rim*.75);thin*=1.-.75*rim;
        wet=mix(.30,.14,w);open=.70+.30*smoothstep(0.,.35,w);}
      else{
        // The middle: folds that run together, and in it, on both sides, its mouth: three lips, closed asleep; awake it opens, wet and red, with small teeth.
        vec2 m=vQ.xz;float r=length(m),f=atan(m.y,m.x),mo=vI.z,sd=9.,on=0.;
        for(int i=0;i<3;i++){float b=1.0472+float(i)*2.0944;vec2 d=vec2(cos(b),sin(b));float l=dot(m,d),L=.60+.16*mo,a=abs(dot(m,vec2(-d.y,d.x))),wide=(.018+.235*mo)*max(0.,1.-l/L);float e=l<0.?length(m)-.02-.20*mo:l>L?length(m-d*L):a-wide;if(e<sd){sd=e;on=l;}}
        sd+=.020*(g3.a-.5);float face=1.-smoothstep(.62,.80,r),star=sin(f*13.+g2.a*7.+g1.a*4.)*.5+.5,lip=(1.-smoothstep(.10,.24,sd))*face,in_=(1.-smoothstep(-.012,.014,sd))*face;
        h+=.0026*star*(1.-lip)*smoothstep(.10,.3,r)*(1.-smoothstep(.55,.95,r))*(1.-taut)*fine;col*=1.-.38*(1.-star)*(1.-lip)*(1.-smoothstep(.55,.95,r))*fine;
        h+=.0045*lip*(1.-smoothstep(.0,.10,abs(sd-.085)));vec3 red=mix(vec3(.235,.080,.056),vec3(.300,.135,.095),g3.a);col=mix(col,red,lip*.80);wet=mix(wet,1.1,lip);
        float tooth=abs(fract(on*13.+.5*step(0.,dot(m,vec2(.37,.93))))-.5)*2.,bite=step(-.085*mo*tooth,sd)*in_*smoothstep(.2,.5,mo);
        col=mix(col,mix(vec3(.090,.010,.009),vec3(.006,.002,.002),smoothstep(0.,.16,-sd)),in_);open=mix(open,.35,in_*(1.-bite));col=mix(col,vec3(.46,.38,.23),bite);h-=.006*in_*(1.-bite);wet=mix(wet,1.3,in_);thin=.05;}
      {float a=smoothstep(2.,8.,away);col*=mix(.85,(1.66-.50*horn)*mix(.72,1.,smoothstep(.03,.22,dot(N,to))),a);}// (From afar one has to see it coming, on bright rock too: paler there, and dark at its edges.)
      // Veins: dark and bluish under it; red as the leg swings (creature.js: the flush), and all of them as it bursts.
      vec3 blue=mix(vec3(.100,.082,.092),vec3(.165,.060,.050),thin*.7);col=mix(col,blue,vein*.72*(1.-horn));
      float red=flush*(.16+.84*vein)*(1.-horn);col=mix(col,vec3(.36,.030,.022),red*.85);
      // Pores, and the small cells of old leather.
      if(near>0.&&horn<1.){vec2 c=cells(kind<.5?vec2(t*64.,atan(vQ.z,vQ.y)*3.2)+g2.xy*.4:vP.xz*120.+g2.xy*.4);h+=.00045*smoothstep(0.,.35,c.x)*near*(1.-horn)*(1.-.6*thin);float pore=smoothstep(.36,.22,g4.a)*near;h-=.00015*pore*(1.-horn);col*=1.-.16*pore*(1.-horn)*(1.-thin);col*=.88+.24*mix(.5,c.y,near);}
      // His dust: on what looks up, in the folds, most at the feet.
      vec3 n=rough(N,h);n=normalize(n-(g2.xyz*.05+g3.xyz*.07*fine+g4.xyz*.06*near)*(1.-.5*horn));if(dot(n,to)<0.)n=normalize(n-to*dot(n,to)*1.02);
      float dust=smoothstep(.50,.78,g1.a*.34+g2.a*.34+g3.a*.20+.16*max(0.,N.y)+(kind<.5?.22*smoothstep(.45,.85,t):.02)+.14*joint)*(1.-min(1.,wet*.8))*(1.-.6*horn);col=mix(col,DUST*(.75+.5*g4.a),dust*.60);wet*=1.-.8*dust;
      // The light: his world's; darker below it and near the rock; through the thin skin comes the sun from behind.
      float low=mix(.38,1.,smoothstep(.0,.16,vG.y+.10*max(0.,N.y)));open*=mix(1.,low,smoothstep(.6,-.4,dot(N,normalize(vec3(0.,1.,0.)))));
      float seen=sunny(N,away),k=seen*smoothstep(-.1,.25,dot(N,sun)+.1);vec3 key=nightKey(vW.y),c=col*giantLight(vW,n,open,k)*(1.+(1.-k)*mix(1.5,.95,smoothstep(2.,8.,away))*day)/* (in his shade it stays pale: one has to see it there, too) */;
      float through=max(0.,-dot(n,sun))*seen;vec3 warm=mix(vec3(.62,.235,.105),vec3(.20,.018,.012),max(vein*.85,red));
      c+=key*through*thin*thin*warm*(.75+.5*g3.a)*1.05;c+=warm*skyCol*.22*thin;c+=col*key*seen*.16*pow(max(0.,1.-abs(dot(n,to))),2.)*(1.-horn);
      c+=vec3(.16,.008,.005)*red*vein*(1.-night*.7);c+=gloss(n,to,k,open,wet);
      gl_FragColor=vec4(show(air(c*LIT,vW)),1.);}`;
  // What is left of one: flesh, torn skin, threads. vI: [which, seed, how much skin is on it, how wet].
  const FLESH=HEAD+`
    void main(){vec3 N=normalize(vN),to=normalize(cameraPosition-vW);float away=distance(vW,cameraPosition),fine=1.-smoothstep(5.,15.,away);if(dot(N,to)<-.25)N=-N;vec3 P=vP+vI.y*vec3(3.1,1.7,2.3);vec4 g1=grain(P*14.),g2=grain(P*46.+3.),g3=vec4(0.,0.,0.,.5);if(fine>0.)g3=mix(g3,grain(P*130.),fine);
      float wet=vI.w,fib=sin(P.x*240.+g1.a*13.+g2.a*5.)*.5+.5;
      vec3 col=mix(vec3(.330,.042,.028),vec3(.150,.017,.014),smoothstep(.3,.7,g1.a))*(.62+.5*fract(vI.y*3.7));col=mix(col,vec3(.440,.170,.110),.45*fib*smoothstep(.4,.6,g2.a));col=mix(col,vec3(.40,.28,.16),smoothstep(.64,.74,g2.a*.6+g1.a*.4)*.7);
      float skin=vI.x>4.5?0.:smoothstep(.46,.54,vI.z+.5*(vQ.y*.55+.45*(g1.a-.5)*2.)+.0*g2.a);if(vI.z>.5&&vI.x<4.5)skin*=1.-smoothstep(.50,.72,length(vQ.xz)+.9*(g1.a-.5)+.35*(g2.a-.5));/* (a shred: torn all round, its own flesh shows there) */vec3 pale=mix(vec3(.500,.405,.290),vec3(.350,.250,.170),g1.a)*(.75+.5*g3.a);pale=mix(pale,vec3(.290,.060,.040),.75*smoothstep(.48,.62,g2.a*.55+g1.a*.45));float edge=skin*(1.-skin)*4.;col=mix(col,pale,skin);col=mix(col,BLOOD,edge*.6);
      if(vI.x>4.5)col=mix(vec3(.250,.045,.030),vec3(.34,.19,.12),g1.a);
      vec3 n=normalize(N-g1.xyz*.16-g2.xyz*.14-g3.xyz*.08*fine);if(dot(n,to)<0.)n=normalize(n-to*dot(n,to)*1.02);
      float seen=sunny(N,away),k=seen*smoothstep(-.1,.25,dot(N,sun)+.1);vec3 key=nightKey(vW.y),c=col*giantLight(vW,n,.85,k);c+=vec3(.42,.06,.035)*key*seen*vG.z*(.25*pow(max(0.,1.-abs(dot(n,to))),2.)+.35*max(0.,-dot(n,sun)));c+=gloss(n,to,k,.9,mix(1.25,.5,skin)*wet);
      gl_FragColor=vec4(show(air(c*LIT,vW)),1.);}`;
  // ---------- how it is bent ----------
  // own: from where it is drawn to your frame (the one on your view is drawn before a camera of its own).
  const S=.72,COMMON=`attribute vec4 q;attribute vec2 e;uniform mat4 here,own;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vG;flat varying vec4 vI;const float S=${f1(S)};
    void put(vec3 p,vec3 n){vec4 f=modelMatrix*vec4(p,1.);vec4 g=own*f;vF=g.xyz;vW=(here*g).xyz;vN=mat3(here)*(mat3(own)*normalize(mat3(modelMatrix)*n));gl_Position=projectionMatrix*viewMatrix*f;}
    vec3 perp(vec3 v){return normalize(cross(v,abs(v.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.)));}
    // A leg's middle line, as creature.js bends it; its claw arches a little and comes down steeply: it stands on its point.
    vec3 bend(vec3 a,vec3 b,vec3 c,vec3 u,float s,float t){vec3 k=b-(a+c)*.5;float l=length(k),r=1.-t,x=(t-.47)/.11,y=clamp((t-.76)/.24,0.,1.);if(l>1e-5)k/=l;return a*r*r+b*2.*t*r+c*t*t+k*.035*s*exp(-x*x)+u*.175*s*y*y*(1.-y);}
    vec3 along(vec3 a,vec3 b,vec3 c,vec3 u,float s,float t){return (bend(a,b,c,u,s,min(1.,t+.004))-bend(a,b,c,u,s,max(0.,t-.004)))/(min(1.,t+.004)-max(0.,t-.004));}
    void tube(vec3 a,vec3 b,vec3 c,vec3 u,float s,out vec3 p,out vec3 n){float t=q.x;vec3 z=cross(c-a,b-a);if(dot(z,z)<1e-10)z=cross(c-a,u);if(dot(z,z)<1e-10)z=vec3(1.,0.,0.);z=normalize(z);vec3 D=along(a,b,c,u,s,t),d=normalize(D+1e-7),m=normalize(cross(z,d)),o=m*q.y+z*q.z;p=bend(a,b,c,u,s,t)+o*q.w*s;n=normalize(o-d*e.x*s/max(length(D),.05));}
    `;
  const BODY=COMMON+`attribute vec4 hub,kneeA,footA,kneeB,footB,kneeC,footC,up,back,ground,rock;uniform vec2 wide;
    vec4 K(int i){return i==0?kneeA:i==1?kneeB:kneeC;}vec4 T(int i){return i==0?footA:i==1?footB:footC;}
    float hill(float x,float w){x/=w;return exp(-x*x);}
    float thick(float v){return (.062*(1.-.42*v)*pow(1.-smoothstep(.45,1.,v),.85)+.0075)*(.84+.16*smoothstep(0.,.14,v))*(1.+.14*hill(v-.25,.10)+.20*hill(v-.475,.045)-.13*hill(v-.39,.05)-.13*hill(v-.57,.06));}
    // Which way is up on a leg there: the same for both webs beside it.
    vec3 crest(int i,float v,vec3 U){float s=S*hub.w;vec3 d=normalize(along(hub.xyz,K(i).xyz,T(i).xyz,U,s,v)+1e-7),m=U-d*dot(U,d);return length(m)>.05?normalize(m):perp(d);}
    vec3 M;float H,near;
    // The web: a sheet between two legs, hanging and in soft folds when it is slack (creature.js). Near a leg it thickens and lies round it as its skin; where the web ends it goes under the skin of the leg. near: how much of this is leg.
    vec3 pane(int A,int B,float u,float w,float side){float s=S*hub.w,k=max(0.,sin(3.14159*u)),v=w*(wide.x-wide.y*pow(k,1.5));vec3 U=up.xyz,a=bend(hub.xyz,K(A).xyz,T(A).xyz,U,s,v),b=bend(hub.xyz,K(B).xyz,T(B).xyz,U,s,v),d=b-a,m=cross(d,bend(hub.xyz,K(A).xyz,T(A).xyz,U,s,min(1.,v+.02))-a);
      float l=length(m),far=length(d);m=l>1e-9?m/l:U;if(dot(m,U)<0.)m=-m;M=m;
      float slack=(1.-smoothstep(.25,.9,far/max(v*.8*s,.05*s)))*(1.-footA.w),f=(.004+.017*slack)*(sin(u*9.425+rock.w)+.45*sin(u*18.85+w*2.5+rock.w*1.7))*k*w,r=thick(v)*s,x=u*far/r,y=(1.-u)*far/r;
      float end=smoothstep(.62,1.,w),wa=exp(-mix(.98,2.8,end)*x*x),wb=exp(-mix(.98,2.8,end)*y*y),fil=mix(.96,.95,end)*max(wa,wb),rim=.0034*exp(-pow((w-.95)/.05,2.));near=max(wa,wb);H=max(fil*r,s*(.0020+rim)*step(w,.999));
      M=m=normalize(mix(m,wa>wb?crest(A,v,U):crest(B,v,U),near));
      return a+d*u+m*(s*f+side*H)-U*s*.016*k*w;}
    void main(){int i=int(position.y+.5),j=i==2?0:i+1;float s=S*hub.w,kind=position.x,mo=back.w;vec3 p,n;vI=vec4(kind,rock.w,mo,hub.w);vQ=q;vG=vec4(0.,1.,0.,footA.w);float a=float(i)*2.0944;vec3 A=vec3(cos(a),0.,sin(a)),B=vec3(-sin(a),0.,cos(a));
      if(kind<.5){tube(hub.xyz,K(i).xyz,T(i).xyz,up.xyz,s,p,n);vQ.w=float(i);vP=A*q.x*.8+(vec3(0.,1.,0.)*q.y+B*q.z)*q.w;vG.x=K(i).w;}
      else if(kind<1.5){float u=q.x,w=max(.03,q.y),z=position.z,du=u<.5?.02:-.02,dw=w<.5?.03:-.03;p=pane(i,j,u,q.y,z);float h=H,leg=near;vec3 m=M,o=pane(i,j,u,w,z);n=cross(pane(i,j,u+du,w,z)-o,pane(i,j,u,w+dw,z)-o);n/=max(length(n),1e-12);if(dot(n,m)*z<0.)n=-n;n=normalize(mix(n,m*z,leg*leg));
        float v=q.y*(wide.x-wide.y*pow(max(0.,sin(3.14159*u)),1.5)),b=a+2.0944;vP=mix(A,vec3(cos(b),0.,sin(b)),u)*v*.8+vec3(0.,z*h/s,0.);vQ=vec4(u,q.y,z,float(i));vG.x=mix(K(i).w,K(j).w,u);vG.z=1.-smoothstep(.004,.030,h/s);}
      // The middle: a low mound, drawn out a little to each leg; its mouth sinks in as it opens.
      else{vec3 x=cross(up.xyz,back.xyz),d=x*q.x+back.xyz*q.z;float l=min(1.,length(d)),r=0.,flat_=0.;if(l>1e-4)for(int c=0;c<3;c++){vec3 g=K(c).xyz-hub.xyz;float far=max(length(g),1e-5);g-=up.xyz*dot(g,up.xyz);float lie=length(g)/far;flat_+=lie/3.;r=max(r,lie*lie*pow(max(0.,dot(d/l,g/max(far*lie,1e-5))),5.));}
        float R=(mix(.046,.082,smoothstep(.55,.92,flat_))+.065*r)*up.w*.8,hi=.078*up.w*.8,g=exp(-3.*l*l*l*l),y=q.y<0.?-1.:1.;p=hub.xyz+(d*R+up.xyz*y*(hi*(g-.0498)/.95-.006*mo*exp(-l*l*12.)))*s;n=up.xyz*y+d*(12.*l*l*g*hi/R);vP=vec3(q.x*R,y*g*.07,q.z*R);vQ.xz=q.xz*R/.115;vG.x=max(kneeA.w,max(kneeB.w,kneeC.w))*.6;}
      vG.y=dot(p-ground.xyz,rock.xyz)/max(hub.w,.05);put(p,n);}`;
  // A torn-off leg: three places it hangs on; a lump, a shred, a drop, a stain: a ball, pressed flat and bent; a thread between two of them.
  const LIMB=COMMON+`attribute vec4 a,b,c;void main(){vec3 p,n,u=b.xyz-(a.xyz+c.xyz)*.5;u=length(u)>1e-4?normalize(u):vec3(0.,1.,0.);tube(a.xyz,b.xyz,c.xyz,u,S*a.w,p,n);vI=vec4(0.,b.w,0.,1.);vQ=vec4(q.xyz,0.);vG=vec4(.25,1.,0.,0.);vP=vec3(q.x*.8,q.y*q.w,q.z*q.w);put(p,n);}`;
  const LUMP=COMMON+`attribute vec4 a,b,c,d;vec3 by(vec3 v){return v+2.*cross(b.xyz,cross(b.xyz,v)+b.w*v);}
    vec3 at(vec3 o){float f=1.+.26*sin(o.x*2.7+c.w*9.)*sin(o.y*3.1+c.w*5.)+.17*sin(o.z*5.3+c.w*3.+o.x*3.);vec3 p=o*f*vec3(a.w,c.x,c.y);p.y+=d.x*(p.x*p.x+.4*p.z*p.z)/max(a.w,1e-4);return p;}
    void main(){vec3 o=q.xyz,x=perp(o),y=cross(o,x),p=at(o),n=cross(at(normalize(o+x*.07))-p,at(normalize(o+y*.07))-p);if(dot(n,o)<0.)n=-n;vI=vec4(4.,c.w,d.y,d.z);vQ=vec4(o,0.);vG=vec4(0.,1.,smoothstep(.05,.004,c.x),0.);vP=p;put(a.xyz+by(p),by(normalize(n+1e-12)));}`;
  const THREAD=COMMON+`attribute vec4 a,b,c;vec3 on(float t){return mix(a.xyz,b.xyz,t)+c.xyz*t*(1.-t)*4.;}void main(){float t=q.x;vec3 d=normalize(on(t+.02)-on(t-.02)+1e-7),x=perp(d),y=cross(d,x),o=x*q.y+y*q.z;float r=max(a.w*(.30+.70*pow(abs(t*2.-1.),1.6))*(1.+.35*sin(t*31.+c.w*7.)),distance(a.xyz,(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz)*.0014*step(1e-5,a.w));/* (never thinner than a dot of the picture: else it breaks up) */vI=vec4(5.,c.w,0.,b.w);vQ=q;vG=vec4(0.,1.,1.,0.);vP=vec3(t*.4,q.y*r,q.z*r);put(on(t)+o*r,o);}`;
  // Its shadow on the rock: under the body, along each leg, darkest where a claw stands. In the sun it falls aside.
  const SHADE={v:`attribute vec4 hub,kneeA,footA,kneeB,footB,kneeC,footC,ground,rock;uniform vec3 sunF;varying vec2 u;flat varying vec2 h0,a0,b0,c0;flat varying vec4 vS;varying float far;
      void main(){vec3 n=rock.xyz,x=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),y=cross(n,x),g=ground.xyz;float s=.72*hub.w,R=1.20*s;vec3 l=sunF/max(.45,dot(sunF,n));
        #define ON(p) (vec2(dot(p-g,x),dot(p-g,y))-vec2(dot(l,x),dot(l,y))*max(0.,dot(p-g,n))*step(0.,dot(sunF,n)))
        h0=ON(hub.xyz);a0=ON(footA.xyz);b0=ON(footB.xyz);c0=ON(footC.xyz);vS=vec4(s,ground.w,max(0.,dot(hub.xyz-g,n)),0.);vec2 m=h0*.4;u=position.xy*2.*(R+.1)+m;vec4 e=modelViewMatrix*vec4(g+n*.022+x*u.x+y*u.y,1.);far=length(e.xyz);e.xyz*=1.-min(.5,.05/far);gl_Position=projectionMatrix*e*step(.001,ground.w);}/* (5 cm nearer to you than it lies, however far off: over the rock's bumps, under the body) */`,
    f:`varying vec2 u;flat varying vec2 h0,a0,b0,c0;flat varying vec4 vS;varying float far;
      float leg(vec2 p,vec2 a,vec2 b,float s){vec2 d=b-a;float k=clamp(dot(p-a,d)/max(dot(d,d),1e-5),0.,1.),r=length(p-a-d*k),w=mix(.16,.035,k)*s;return max((1.-smoothstep(w*.2,w*1.5+.02,r))*mix(.60,.95,k*k),.50*(1.-smoothstep(0.,w+.13*s+.02,r)));}
      void main(){float s=vS.x,d=max(leg(u,h0,a0,s),max(leg(u,h0,b0,s),leg(u,h0,c0,s)));d=max(d,.62*(1.-smoothstep(.10*s,(.42+vS.z)*s,length(u-h0))));d*=vS.y;if(d<.01)discard;gl_FragColor=vec4(.026,.020,.015,d*.80*(1.-smoothstep(26.,36.,far)));}`};
  // ---------- what all of them share ----------
  const shapes={},geometry=id=>{if(shapes[id])return shapes[id];const b=F[id](),g=shapes[id]=new THREE.BufferGeometry();for(const [k,a,n] of [['position',b.K,3],['q',b.Q,4],['e',b.E,2]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(b.I);return g;};
  function many(id,names,max){const s=geometry(id),g=new THREE.InstancedBufferGeometry(),n=names.length,data=new Float32Array(max*n*4),buf=new THREE.InstancedInterleavedBuffer(data,n*4,1).setUsage(THREE.DynamicDrawUsage);g.setIndex(s.index);for(const k of ['position','q','e'])g.setAttribute(k,s.attributes[k]);names.forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(buf,4,i*4)));g.instanceCount=1;return {g,data,buf,send(k){g.instanceCount=Math.max(1,k);buf.clearUpdateRanges();buf.addUpdateRange(0,Math.max(1,k)*n*4);buf.needsUpdate=true;}};}
  const IN=['hub','kneeA','footA','kneeB','footB','kneeC','footC','up','back','ground','rock'],SIZE=IN.length*4;
  function stuff(host,vertexShader,fragmentShader,more={}){const U=host.cubes.U,m=host.world.shader({side:THREE.DoubleSide,uniforms:{here:U.here,own:{value:new THREE.Matrix4()},eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat,wide:{value:new THREE.Vector2(...F.WEB)},...more},vertexShader,fragmentShader});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;}
  const host=level=>({world:level.world.world,cubes:level.world.cubes});
  // How far its mouth is open, told by what it does.
  const mouth=c=>{const t=c.t||0;switch(c.st){case 'warn':return .35+.25*Math.sin(t*9);case 'aggro':return .30+.12*Math.sin(t*7+c.id);case 'crouch':return .5+2*Math.min(.25,t);case 'leap':return 1;case 'dead':return .9;case 'fall':return .7;case 'lie':return .4;default:return .04+.04*Math.sin(t*1.7+c.id*2);}};

  // ---------- a herd ----------
  // As foeCrowd (climb-foes.js), number by number; but the whole creature is one draw, and its shadow one.
  function herd(scene,pack,level){
    const V=THREE.Vector3,{sin,min,max,abs,hypot}=Math,G=pack.gait,LIFT=G.LIFT-.006,WIDE=1.1,H=host(level),frame=new THREE.Group(),A=many('body',IN,pack.list.length),data=A.data,sunF={value:new V(0,1,0)};
    const body=new THREE.Mesh(A.g,stuff(H,BODY,SKIN));body.name='small ones';
    const sg=new THREE.InstancedBufferGeometry(),plane=new THREE.PlaneGeometry(1,1);sg.setIndex(plane.index);sg.setAttribute('position',plane.attributes.position);for(const k of IN)if(k!=='up'&&k!=='back')sg.setAttribute(k,A.g.attributes[k]);sg.instanceCount=1;
    const shade=new THREE.Mesh(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{sunF},vertexShader:SHADE.v,fragmentShader:SHADE.f}));shade.name='small ones, shadow';
    for(const m of [body,shade]){m.frustumCulled=false;frame.add(m);}scene.add(frame);
    const X=new V(),Y=new V(),Z=new V(),E=new V(),M=new THREE.Matrix4(),RISE=G.TALL-G.LOW,open=new Map();
    function seen(c,camera){const k=camera.projectionMatrix.elements,x=1/k[0],y=1/k[5];E.fromArray(pack.where(c)).applyMatrix4(camera.matrixWorldInverse);return E.z<WIDE&&abs(E.x)<-E.z*x+WIDE*hypot(1,x)&&abs(E.y)<-E.z*y+WIDE*hypot(1,y);}
    let shown=0;
    function draw(camera=null){
      if(camera){camera.updateMatrixWorld();camera.matrixWorldInverse.copy(camera.matrixWorld).invert();}
      sunF.value.copy(H.world.U.sun.value).transformDirection(M.copy(H.cubes.U.here.value).invert());let o=0;
      for(const c of pack.list){
        if(c.st==='off'||c.st==='on'||camera&&!seen(c,camera))continue;
        const q=pack.pose(c),size=max(.02,c.size),sore=.6*pack.sore(c),dead=c.st==='dead'?min(1,max(...q.glow)):0;
        Y.fromArray(q.up).normalize();Z.fromArray(q.f).multiplyScalar(-1);Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);
        const O=[0,1,2].map(i=>q.hub[i]-Y.getComponent(i)*q.h),h=[0,LIFT+(q.h-LIFT)*size,0],tall=q.taut??min(1,max(0,(q.h-LIFT-G.LOW)/RISE));
        const put=(k,a,w)=>{const [x,y,z]=a;data[k]=O[0]+X.x*x+Y.x*y+Z.x*z;data[k+1]=O[1]+X.y*x+Y.y*y+Z.y*z;data[k+2]=O[2]+X.z*x+Y.z*y+Z.z*z;data[k+3]=w;};
        put(o,h,size);
        for(let i=0;i<3;i++){
          const [a,b,d]=[0,1,2].map(j=>q.feet[i][j]-O[j]),foot=[(a*X.x+b*X.y+d*X.z)*size,LIFT+(a*Y.x+b*Y.y+d*Y.z-LIFT)*size,(a*Z.x+b*Z.y+d*Z.z)*size],l=G.legCurve(h,foot,[0,-1],q.air===i,q.s,tall);
          put(o+4+i*8,l[1],max(q.glow[i]||0,sore));put(o+8+i*8,l[2],dead);
        }
        // (Its mouth opens and shuts, it does not jump.)
        const was=open.get(c.id)??0,mo=was+(mouth(c)-was)*.18;open.set(c.id,mo);const w=c.air||c.st==='link'?0:c.st==='sleep'?.55:1;
        data.set([Y.x,Y.y,Y.z,1.25*(c.st==='sleep'?1+.05*sin(performance.now()*.0017+c.id*2):1),Z.x,Z.y,Z.z,mo,c.pos[0],c.pos[1],c.pos[2],w,c.n[0],c.n[1],c.n[2],c.id*1.37+.4],o+28);o+=SIZE;
      }
      // (One of no size at the least: the first picture makes the shaders ready.)
      shown=o/SIZE;if(!shown)data.fill(0,0,SIZE);A.send(shown);sg.instanceCount=max(1,shown);
    }
    return {bodies:[{frame}],draw,meshes:[body,shade],get shown(){return shown;},gone(){scene.remove(frame);}};
  }

  // ---------- on your view ----------
  // The same body before your eyes, belly to you: its mouth works on the glass. pose(w, map, feet): w: latch.js's walker, map: its view, feet: others than its own. camera: so that his world's light falls on it as on the rock.
  function view(level,camera,o){
    const H=host(level),A=many('body',IN,1),m=stuff(H,BODY,SKIN);m.uniforms.wide.value.set(o.webEdge,o.webEdge*o.webDip);const mesh=new THREE.Mesh(A.g,m);mesh.frustumCulled=false;mesh.name='small one on you';
    const size=o.r0/(.062*S),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};let t=0;
    return {mesh,pose(w,map,feet){
      const d=A.data,hub=map(w.x,w.y,o.hubH),up=unit(sub(map(w.x,w.y,o.hubH+.01),hub)),seed=(mesh.id%17)*.61+.4;t+=1/60;d.set([...hub,size],0);
      for(let i=0;i<3;i++){const f=feet?feet(i):latchRules.foot(w,i),tip=map(...f),a=w.x+(f[0]-w.x)*.4,b=w.y+(f[1]-w.y)*.4,l=Math.atan2(f[1]-w.y,f[0]-w.x)+Math.PI/2,c=o.curl*Math.hypot(f[0]-w.x,f[1]-w.y);d.set([...map(a+Math.cos(l)*c,b+Math.sin(l)*c,o.kneeH+f[2]*.7),feet?.5:0],4+i*8);d.set([...tip,0],8+i*8);}
      let b=sub(map(w.x+Math.cos(w.th)*.01,w.y+Math.sin(w.th)*.01,o.hubH),hub);const k=b.reduce((s,v,i)=>s+v*up[i],0);b=unit(b.map((v,i)=>v-up[i]*k));
      d.set([...up,1.25,...b,feet?1:.55+.40*Math.sin(t*6.5+seed),0,0,0,0,0,0,1,seed],28);d[36]=hub[0]+up[0]*9;d[37]=hub[1]+up[1]*9;d[38]=hub[2]+up[2]*9;d[40]=-up[0];d[41]=-up[1];d[42]=-up[2];A.send(1);
      camera.updateMatrixWorld();m.uniforms.own.value.copy(camera.matrixWorld);}};
  }

  // ---------- what is left of one ----------
  // In his part's metres: pieces fly, meet his rock, stick to it wet, slide a little and dry up. F: how far his rock is; down: which way is down there. Its luck is its own: the game's stays as it was.
  function burst(scene,H,level){
    const {max,min,hypot,sin,cos,sqrt,exp,PI}=Math,host_=host(level),MAX={limb:18,lump:220,thread:60},frame=new THREE.Group(),A={limb:many('limb',['a','b','c'],MAX.limb),lump:many('lump',['a','b','c','d'],MAX.lump),thread:many('thread',['a','b','c'],MAX.thread)},vs={limb:LIMB,lump:LUMP,thread:THREAD};
    frame.matrixAutoUpdate=false;frame.name='small ones, pieces';for(const k in A){const m=new THREE.Mesh(A[k].g,stuff(host_,vs[k],k==='limb'?SKIN:FLESH));m.material.transparent=true;m.renderOrder=1;/* (after the beds, veteran-foes.js: what lies flat in one is not under its dark) */m.frustumCulled=false;m.name=k;frame.add(m);}scene.add(frame);
    let seed=77;const r=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(48271,seed)>>>0&0x7fffffff)/0x7fffffff),lumps=[],limbs=[],threads=[];let made=0;
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],any=()=>unit([r(-1),r(-1),r(-1)]);
    const way=(n,e=.03)=>unit([H.F(n[0]+e,n[1],n[2])-H.F(n[0]-e,n[1],n[2]),H.F(n[0],n[1]+e,n[2])-H.F(n[0],n[1]-e,n[2]),H.F(n[0],n[1],n[2]+e)-H.F(n[0],n[1],n[2]-e)]);
    // The turn that lays y on n, turned about it by a.
    const lay=(n,a)=>{const w=1+n[1],q=w<1e-4?[1,0,0,0]:[n[2],0,-n[0],w],l=hypot(...q),[x,y,z,c]=q.map(v=>v/l),s=sin(a/2),k=cos(a/2);return [x*k-z*s,y*k+c*s,z*k+x*s,c*k-y*s];};
    const turnBy=(q,w,dt)=>{const l=hypot(...w);if(l<.01)return q;const s=sin(l*dt/2)/l,c=cos(l*dt/2),[a,b,d]=w.map(v=>v*s),[x,y,z,k]=q;return unit([c*x+a*k+b*z-d*y,c*y+b*k+d*x-a*z,c*z+d*k+a*y-b*x,c*k-a*x-b*y-d*z]);};
    const piece=(p,v,s,o)=>{if(lumps.length>=MAX.lump)lumps.shift();const q={p:p.slice(),v,s,q:any().concat(0),w:any().map(x=>x*r(2,11)),t:0,life:r(2.8,4.4),n:null,bend:0,skin:0,wet:1,hop:!o.drop&&r()<.35,seed:r(0,9),flat:0,...o};q.q=unit([...any(),r(-1)]);lumps.push(q);return q;};
    // e: {at, feet, n, size} as foePack's burst; far: how far off you: fewer then.
    function pop(e,far=0){
      const k=max(.35,min(1,10/max(far,1)))*(lumps.length>120?.5:1),S0=e.size||1,n=e.n||[0,0,0],out=(v,up=.5)=>{const d=any(),c=dot(d,n),back=e.n&&r()<.66;return add(back?d.map((x,i)=>x-n[i]*(c+.75)):d.map((x,i)=>x+n[i]*(c<0?-1.6*c:0)+n[i]*.25),[0,1,0],up*(back?.5:1)).map(x=>x*v);},near=[];
      for(let i=round(9*k);i-->0;){const s=r(.030,.058)*S0;near.push(piece(add(e.at,any(),.06),out(r(1.1,2.9)),[s,s*r(.6,.95),s*r(.7,1.1)],{skin:r(-.15,.35)}));}
      for(let i=round(8*k);i-->0;){const s=r(.045,.095)*S0;near.push(piece(add(e.at,any(),.08),out(r(1.2,3.2)),[s,s*r(.10,.17),s*r(.5,.85)],{skin:.62,bend:r(.35,.9)*(r()<.5?-1:1),drag:1.6}));}
      for(let i=round(26*k);i-->0;){const s=r(.006,.016)*S0;piece(add(e.at,any(),.05),out(r(1.6,4.6)),[s,s,s],{skin:-1,drop:true,life:r(2,3.6)});}
      const legs=(e.feet||[]).map(f=>{if(limbs.length>=MAX.limb)limbs.shift();const d=f.map((v,i)=>v-e.at[i]),l=hypot(...d)||1,u=d.map(v=>v/l),L=.50*S0,o=add(add(u.map(v=>v*r(1,1.9)),n,r(.9,1.7)),[0,1,0],r(.5,1.4)),a=add(e.at,u,.05),c=f.slice(),b=add(add(a,c).map(v=>v/2),n,.16);
        const q={P:[a,b,c],V:[add(o,any(),1.0),add(o,any(),.8),add(o,any(),2.2)],L:[L*.52,L*.56,L*.86],t:0,life:r(3.4,4.6),s:S0,seed:r(0,9),on:[0,0,0],grip:r()<.7?r(.9,2.6):0,held:0};limbs.push(q);return q;});
      // Threads: from piece to piece, as long as they hold; and from its legs to what was its middle.
      const tie=(a,b)=>{if(threads.length>=MAX.thread)threads.shift();threads.push({a,b,t:0,r:r(.0035,.0075)*S0,long:r(.45,1.05),seed:r(0,9),cut:0,side:any()});};
      for(let i=0;i<near.length-1&&i<round(11*k);i++)tie(near[i],near[(i*3+1)%near.length]);for(const q of legs)if(near.length)tie({p:q.P[0]},near[floor(r(0,near.length))]);
    }
    const {round,floor}=Math;
    function hurt(at,n=[0,0,0]){for(let i=0;i<9;i++){const s=r(.006,.014),d=any();piece(at,add(d.map(v=>v*r(.8,2.4)),n,1),[s,s,s],{skin:-1,drop:true,life:r(1.2,2.4)});}}
    function step(dt,down){
      const g=down.map(v=>v*9.8);
      for(let i=lumps.length;i-->0;){const q=lumps[i];q.t+=dt;if(q.t>q.life){lumps.splice(i,1);continue;}
        if(q.n){   // on his rock: it slides, slower and slower
          q.slow=(q.slow??r(.05,.30))*exp(-dt*1.5);const c=dot(down,q.n),s=down.map((v,j)=>v-q.n[j]*c);q.p=add(q.p,s,q.slow*dt);q.flat=min(1,q.flat+dt*7);if(q.slow>.02&&(q.look=(q.look||0)+dt)>.1){q.look=0;const d=H.F(...q.p);if(d<1){const n=way(q.p);q.p=add(q.p,n,q.off-d);q.n=n;}}continue;}
        const k=exp(-dt*(q.drag||.3));q.v=q.v.map((v,j)=>v*k+g[j]*dt);q.p=add(q.p,q.v,dt);q.q=turnBy(q.q,q.w,dt);const d=H.F(...q.p),R=min(...q.s)*.8+.004;
        if(d<R){const n=way(q.p),c=dot(q.v,n);q.p=add(q.p,n,R-d);if(q.hop&&!q.hit&&c<-1.2){q.hit=1;q.v=add(q.v,n,-1.25*c).map(v=>v*.45);q.w=q.w.map(v=>v*.5);}else{q.n=n;q.off=q.drop?.002:q.s[1]*.45;q.from=q.q;q.to=lay(n,r(0,6.28));q.life=max(q.life,q.t+1.6);}}}
      for(let i=limbs.length;i-->0;){const q=limbs[i];q.t+=dt;if(q.t>q.life){limbs.splice(i,1);continue;}
        for(let j=0;j<3;j++){const v=q.V[j],p=q.P[j],o=p.slice();if(j===2&&q.held>q.t){q['o'+j]=o;v.fill(0);continue;}for(let m=0;m<3;m++){v[m]=v[m]*exp(-dt*(q.on[j]?7:.25))+g[m]*dt*(q.on[j]?.25:1);p[m]+=v[m]*dt;}q['o'+j]=o;}
        for(let m=0;m<4;m++){for(const [a,b,l,soft] of [[0,1,q.L[0],1],[1,2,q.L[1],1],[0,2,q.L[2],.15]]){const A_=q.P[a],B=q.P[b],d=[B[0]-A_[0],B[1]-A_[1],B[2]-A_[2]],e=hypot(...d)||1e-4,k=(e-l)/e*.5*soft;const h=b===2&&q.held>q.t;for(let j=0;j<3;j++){A_[j]+=d[j]*k*(h?2:1);if(!h)B[j]-=d[j]*k;}}
          for(let j=0;j<3;j++){const R=[.040,.030,.008][j]*q.s,d=H.F(...q.P[j]);if(d<R){const n=way(q.P[j]);for(let m=0;m<3;m++)q.P[j][m]+=n[m]*(R-d);q.on[j]=1;if(j===2&&q.grip&&!q.held)q.held=q.t+q.grip;}}}
        for(let j=0;j<3;j++)for(let m=0;m<3;m++)q.V[j][m]=(q.P[j][m]-q['o'+j][m])/max(dt,1e-4)*.985;}
      for(let i=threads.length;i-->0;){const q=threads[i];q.t+=dt;const d=hypot(...q.a.p.map((v,j)=>v-q.b.p[j]));if(!q.cut&&(d>q.long||q.t>2.6))q.cut=q.t;if(q.cut&&q.t>q.cut+.22||q.a.t>q.a.life||q.b.t>q.b.life)threads.splice(i,1);}
    }
    // each picture: dt: s since the last; fro: his part -> your frame, down: in his part; wait: behind the dark at the start one of each, of no size: the card makes its shaders.
    function draw(dt,fro,down,wait){
      for(let t=min(dt,.1);t>1e-6;t-=1/60)step(min(t,1/60),down);const n=lumps.length+limbs.length+threads.length;frame.visible=wait||n>0||made<2;if(!frame.visible)return;if(made<2||wait){made++;if(!n)for(const k in A)A[k].data.fill(0,0,16);}
      frame.matrix.fromArray(fro);frame.matrixWorldNeedsUpdate=true;
      lumps.forEach((q,i)=>{const u=min(1,(q.life-q.t)/.7),f=q.flat*q.flat*(3-2*q.flat),z=u*u*(3-2*u),s=q.s,quick=q.n?0:min(2.2,hypot(...q.v)*.35);let t=q.q;if(q.n)t=unit(q.from.map((v,j)=>v*(1-f)+q.to[j]*f*(dot4(q.from,q.to)<0?-1:1)));else if(q.drop)t=lay(unit(q.v),0);
        const X=q.drop?q.n?1+1.5*f:1:1+.42*f,Y=q.drop?q.n?1-.74*f:1+quick:1-(q.bend?.30:.60)*f;A.lump.data.set([...q.p,s[0]*X*(.35+.65*z),...t,s[1]*Y*z,s[2]*X*(.35+.65*z),0,q.seed,q.bend*(1-.75*f),q.skin,1-.6*min(1,q.t/q.life)**3,0],i*16);});
      limbs.forEach((q,i)=>{const z=min(1,(q.life-q.t)/.6);A.limb.data.set([...q.P[0],q.s*z,...q.P[1],q.seed,...q.P[2],0],i*12);});
      threads.forEach((q,i)=>{const a=q.a.p,b=q.b.p,d=hypot(...a.map((v,j)=>v-b[j])),c=q.cut?max(0,1-(q.t-q.cut)/.22):1,sag=max(0,q.long-d)*.28;A.thread.data.set([...a,q.r*c*min(1,.25/max(d,.08)+.3),...b,1,...down.map((v,j)=>v*sag+q.side[j]*sag*.5),q.seed],i*12);});
      A.lump.send(lumps.length);A.limb.send(limbs.length);A.thread.send(threads.length);
    }
    const dot4=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];
    return {pop,hurt,draw,frame,clear(){lumps.length=limbs.length=threads.length=0;},get count(){return lumps.length+limbs.length+threads.length;},gone(){scene.remove(frame);}};
  }
  return {herd,view,burst};
})();
if(typeof module!=='undefined')module.exports={smallForm,smallLook};
