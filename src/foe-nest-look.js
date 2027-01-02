'use strict';
// HOW THE CREATURE NEST LOOKS (foe-nest.js): the same pale skin as the small ones, stretched over a heap of sacs: blue and red veins, wet, thin enough that one sees what turns behind it; dark puckered mouths like buds, that swell, tear open into ragged flaps and show raw flesh. Dead it caves in and goes grey.
// nestLook(scene, level, list): list: [{B: nestBody, S: the state of its nestBrain}] of one part of him. One mesh, one draw call each: what lies on the rock under it, its skin, its mouths (the graphics card moves them). Lit by his own world on the great giant (giantLight), else by the plain day of the small leg. Browser only.
const nestStuff=(()=>{
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    float sunK;void begin(vec3 n){sunK=sunny(n);}
    vec3 nLight(vec3 n,float open){return giantLight(vW,n,open,sunK*smoothstep(-.1,.25,dot(n,sun)+.1));}
    vec3 nThrough(vec3 n){return sunCol*sunK*(.35+.65*max(0.,dot(-n,sun)))+skyCol*.5;}
    vec3 nGloss(vec3 n,vec3 to,float w){vec3 r=reflect(-to,n);float s=max(0.,dot(r,sun));return w*(sunCol*sunK*(1.1*pow(s,90.)+.16*pow(s,14.))+skyCol*(.05+.55*pow(1.-max(0.,dot(n,to)),4.))*smoothstep(-.3,.5,r.y));}
    const float TONE=.38;vec3 finish(vec3 c){return show(air(c,vW));}`;
  const LEG=`varying vec3 vF,vW;const vec3 sun=vec3(.5013,.6016,-.6217),SUNC=vec3(1.22,1.02,.72);vec3 skyAt(float y){return mix(vec3(.17,.145,.105),vec3(.24,.30,.37),y*.5+.5);}void begin(vec3 n){}
    vec3 nLight(vec3 n,float open){return SUNC*max(0.,dot(n,sun))+skyAt(n.y)*open;}vec3 nThrough(vec3 n){return SUNC*(.35+.65*max(0.,dot(-n,sun)))+skyAt(.5)*.5;}
    vec3 nGloss(vec3 n,vec3 to,float w){vec3 r=reflect(-to,n);float s=max(0.,dot(r,sun));return w*(SUNC*(1.1*pow(s,90.)+.16*pow(s,14.))+skyAt(r.y)*(.05+.55*pow(1.-max(0.,dot(n,to)),4.)));}const float TONE=1.;vec3 finish(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
  const NOISE=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
    float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}`;
  // life: [its clock, how deep it breathes in just now -1..1, how it shudders, how far it is dead: 0..1 caved in, 1..2 grey]; mouths: [swells, open, torn, clock]; sacs: [x, y, R, dice].
  const SHARED=`uniform vec4 life;uniform vec4 mouths[5];uniform vec4 sacs[5];
    // What turns behind the skin of sac i: where its middle is, from that of the sac.
    // (It goes round the throat, now this way, now that.)
    vec2 stirs(int i){float t=life.x*.31+sacs[i].w*3.,g=1.-.3*min(1.,life.w),a=t+1.6*sin(t*1.7)+.5*sin(t*4.1),r=sacs[i].z*(.70+.07*sin(t*2.9));return vec2(cos(a),sin(a))*r*g;}
    // A bud is five leaves of skin, shut one over the next: 0 in the seam between two, 1 on the back of a leaf.
    float leaf(float a,float d){return abs(sin(a*2.5+d+.35*sin(a+d*3.)));}
    float fold(float a,float d){return smoothstep(.0,.42,leaf(a,d))*2.-1.+.16*sin(a*17.+d*4.);}`;
  const V=`uniform mat4 here;attribute vec4 q,more;varying vec3 vN,vP;varying vec4 vQ,vM;varying float vO;${SHARED}
    const vec2 C[8]=vec2[8](vec2(1.62,-.42),vec2(1.16,.22),vec2(.90,.92),vec2(.19,1.62),vec2(.09,1.30),vec2(.08,.85),vec2(.10,.3),vec2(.02,-.2));
    const vec2 O[8]=vec2[8](vec2(1.62,-.42),vec2(1.27,.26),vec2(1.26,.72),vec2(1.52,.86),vec2(1.10,.56),vec2(.93,.02),vec2(.74,-.65),vec2(.04,-1.05));
    vec2 cat(vec2 a,vec2 b,vec2 c,vec2 d,float t){return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}
    vec2 line(bool o,float s){float x=s<1.?s*3.:3.+(s-1.)*4.;int i=int(min(6.,floor(x)));float t=x-float(i);int a=max(0,i-1),d=min(7,i+2);return o?cat(O[a],O[i],O[i+1],O[d],t):cat(C[a],C[i],C[i+1],C[d],t);}
    // A mouth: a bud of pleats, twisted shut; open: five ragged flaps, and the throat behind them. a: round it, s: 0 its foot, 1 its lip, 2 down its throat.
    vec3 bud(float a,float s,float r,float dice,vec4 m){
      float e=min(s,1.),sw=m.x,t=m.w,late=.5+.5*sin(a*2.+dice*5.),tw=sin(t*43.+a*2.)*.5+sin(t*31.-a*3.)*.5,o=clamp(max(m.y*1.30-.30*late,m.z*(.24+.34*late)*(1.-.0*s)),0.,1.18),flap=pow(leaf(a,dice),1.15);
      vec2 p=mix(line(false,s),line(true,s),o);float up=smoothstep(.45,1.,s)*(1.-smoothstep(1.,1.35,s));
      p.x+=up*o*(.85*flap-.52);p.y-=up*o*(.30*flap*flap-.12+.34*m.z*late);p.y+=up*(1.-o)*(.16*flap-.08);
      p.x*=1.+(1.-.8*min(1.,o))*.15*smoothstep(.15,.9,e)*fold(a,dice)*(1.-.5*sw);p.y+=(1.-min(1.,o))*.05*e*sin(a*2.+dice*4.);
      float b=sin(3.1416*clamp(e*.86+.06,0.,1.));p.x*=1.+sw*(.40*b+.05*b*sin(a*3.+t*9.)+.018*tw);p.y*=1.+sw*.26*b+.02*sw*tw;
      // (Shut it is twisted, and its tip hangs.)
      float q=a+(1.-min(1.,o))*.38*e*e,lean=.16*e*e*(1.-min(1.,o));return vec3(cos(q)*p.x+lean*sin(dice*7.),sin(q)*p.x-lean,p.y)*r;}
    void main(){vec3 p=position,n=normal;vQ=q;vM=more;vO=0.;float cave=min(1.,life.w);
      if(q.x<.5){int i=int(q.y+.5);vec4 m=mouths[i],s=sacs[i];float d=length(p.xy-s.xy)/s.z,lift=q.w;vP=p;
        // It breathes; the sac under a mouth that swells fills; what lives in it pushes the skin out.
        float by=life.y*(.020+.030*lift)*smoothstep(0.,.25,lift)+m.x*.085*q.z*(1.-.5*d)+life.z*.022*sin(life.x*39.+p.x*9.+p.y*7.)*lift;vec2 w=p.xy-s.xy-stirs(i);by+=.040*q.z*exp(-dot(w,w)/.011)*(1.-cave)*(1.-m.y);p+=n*by;
        // Dead: the air goes out of it, its skin lies in folds over what is left.
        if(cave>0.){float f=sin(p.x*17.+4.*sin(p.y*7.))*sin(p.y*13.+3.*sin(p.x*9.));p.z-=cave*(lift*.5)*(.66+.10*f)*(1.-.25*more.y);p.xy*=1.-.06*cave*lift;n=normalize(n+cave*.55*lift*vec3(cos(p.x*17.+4.*sin(p.y*7.)),cos(p.y*13.+3.*sin(p.x*9.)),0.));}}
      else if(q.x<1.5){int i=int(q.y+.5);vec4 m=mouths[i];vec3 foot=position,mid=vec3(sacs[i].xy,more.z),skin=normal,z=normalize(vec3(mid.xy*.95,1.)),x=normalize(cross(vec3(0.,1.,.01),z)),y=cross(z,x);float r=more.x,s=q.w;vO=clamp(max(m.y,m.z*.45),0.,1.);
        vec3 a=bud(q.z,s,r,more.y,m),b=bud(q.z+.05,s,r,more.y,m)-bud(q.z-.05,s,r,more.y,m),c=bud(q.z,min(2.,s+.03),r,more.y,m)-bud(q.z,max(0.,s-.03),r,more.y,m),k=cross(b,c);k=dot(k,k)>1e-12?normalize(k):vec3(0.,0.,1.);
        float g=1.-smoothstep(.06,.42,s);p=mix(mid+x*a.x+y*a.y+z*a.z,foot,g);n=normalize(mix(x*k.x+y*k.y+z*k.z,skin,g));vP=p;p+=mix(z,skin,g)*(life.y*.035+m.x*.06)+life.z*.02*sin(life.x*39.+p.y*9.);if(cave>0.){float h=mid.z;p-=vec3(0.,0.,cave*.33*mix(h,foot.z,g));p=mix(p,mid-vec3(0.,0.,cave*.36*h),cave*.22*(1.-g));}}
      else vP=p;
      vec4 f=modelMatrix*vec4(p,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*(mat3(modelMatrix)*n);vec4 v=viewMatrix*f;if(q.x>1.5)v.xyz*=.994;/* (what lies on the rock: a little nearer to you, never in it) */gl_Position=projectionMatrix*v;}`;
  const F=env=>env+NOISE+`varying vec3 vN,vP;varying vec4 vQ,vM;varying float vO;uniform mat3 turn;${SHARED}
    // A net of veins: where two fields of noise are even; w: how wide.
    float vein(vec3 p,float w){float a=n3(p)-.5+.25*(n3(p*2.1+7.)-.5);float e=abs(a)/max(w,fwidth(a)*.8);return max(0.,1.-e)*min(1.,w/max(1e-4,fwidth(a)*.8));}
    // One of them, folded up behind the skin: its middle, its three legs drawn in, that stir. p from its middle (m); 0..1.
    float young(vec2 p,float s){p/=1.45;float t=life.x*1.1+s*5.,a=s*2.+.5*sin(t*.31);p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;float d=length(p*vec2(1.,1.2))-.060;for(int i=0;i<3;i++){float g=float(i)*2.094+.22*sin(t+float(i)*2.),k=g+1.5+.35*sin(t*.7+float(i));vec2 b=vec2(cos(g),sin(g))*.135,c=b+vec2(cos(k),sin(k))*.125,v=p-b*clamp(dot(p,b)/dot(b,b),0.,1.),u=c-b,w=p-b-u*clamp(dot(p-b,u)/dot(u,u),0.,1.);d=min(d,min(length(v)-.022,length(w)-.014));}return 1.-smoothstep(-.012,.040,d);}
    void main(){
      vec3 N0=normalize(vN),to=normalize(cameraPosition-vW);float away=distance(vW,cameraPosition),fine=1.-smoothstep(3.,11.,away),dead=life.w,grey=smoothstep(.6,2.,dead);
      // What lies round it on the rock: wet and dark, pale slime run down from it, scratches of small feet.
      if(vQ.x>1.5){if(vQ.w<.97)discard;vec3 p=vP;float a=n3(p*3.1+2.),b=n3(p*9.+5.),c=n3(p*31.),t=vQ.y;float wet=(1.-smoothstep(.34,.86,t+.60*(a-.5)))*.93,run=0.;for(int i=0;i<9;i++){float s=float(i),x=(h3(vec3(s,3.,1.))-.5)*1.7,l=.9+1.3*h3(vec3(s,5.,2.)),y=-.35-p.y,w=.014+.030*h3(vec3(s,7.,3.))*(1.-.6*y/l);if(y>0.&&y<l)run=max(run,smoothstep(0.,.3,y)*(1.-smoothstep(w*.4,w*1.4+fwidth(p.x),abs(p.x-x-.05*sin(p.y*4.+s)-.02*sin(p.y*13.+s*2.))))*(1.-smoothstep(l*.6,l,y)));}
        begin(N0);vec3 l=nLight(N0,1.),col=mix(vec3(.040,.032,.028),vec3(.070,.040,.034),b)*l+nGloss(normalize(N0+.25*(vec3(a,b,c)-.5)),to,.30*wet*(1.-.8*grey));float al=wet*(.75+.35*b);col*=TONE;run*=.55+.45*c;col=mix(col,mix(vec3(.40,.35,.27),vec3(.24,.23,.21),grey)*l*TONE,run*.7);al=max(al,run*.72);al*=1.-smoothstep(.86,1.,t);if(al<.01)discard;gl_FragColor=vec4(finish(col),al);return;}
      bool mouth=vQ.x>.5;int id=int(vQ.y+.5);float veil=mouth?1.:smoothstep(.84,1.04,vM.w);if(veil<.01)discard;vec4 m=mouths[id];vec3 n=N0;if(dot(n,to)<0.)n=-n;vec3 P=vP*(1.+.05*vM.y);
      float dice=sacs[id].w,a=n3(P*4.3+dice),b=n3(P*13.),c=n3(P*41.),d=n3(P*118.);
      float s=vQ.w,in_=mouth?smoothstep(1.02,1.16,s):0.,deep=mouth?smoothstep(1.1,1.95,s):0.,lip=mouth?exp(-(s-1.)*(s-1.)*39.):0.,tip=mouth?smoothstep(.35,1.,min(s,1.)):0.,pleat=mouth?.5+.5*fold(vQ.z,vM.y):.5;
      // The skin: pale as tallow, blotched, pink where it is young and thin.
      vec3 col=mix(vec3(.37,.345,.275),vec3(.585,.555,.45),a*.65+b*.35);col=mix(col,vec3(.245,.215,.185),smoothstep(.46,.74,n3(P*2.6+4.)*.7+b*.3)*.70);
      float thin=mouth?.35+.60*m.x:vM.x*(.75+.5*m.x*vQ.z),hem=mouth?0.:1.-smoothstep(.04,.30,vQ.w);col=mix(col,vec3(.50,.395,.30),thin*.30);
      float v1=vein(P*3.4+vec3(1.,2.,dice),.030),v2=vein(P*8.5+3.,.040)*.8,big=max(v1,v2*(.35+.65*thin));col=mix(col,mix(vec3(.17,.155,.26),vec3(.30,.135,.12),smoothstep(.48,.72,a)),big*(.50+.30*thin)*(1.-in_));
      // Dirt of the rock along its hem; the ropes are tougher, and yellow.
      if(!mouth){col=mix(col,vec3(.52,.40,.335),(1.-vM.y)*smoothstep(.34,.12,vQ.w)*.7);col=mix(col,vec3(.47,.38,.27),vM.y*.5);col=mix(col,vec3(.20,.145,.10)*(.6+.8*b),hem*(.55+.45*smoothstep(.35,.6,a*.6+c*.4)));}
      if(!mouth)col*=.66+.34*smoothstep(1.0,1.35,vM.w);
      // What turns behind it.
      float seen=0.;if(!mouth&&dead<1.){vec2 u=vP.xy-sacs[id].xy-stirs(id);seen=young(u*(1.-.18*m.x),sacs[id].w)*vQ.z*(1.-m.y)*(1.-min(1.,dead));}
      if(mouth){
        // Its bud: bruised and dark towards the tip, in the pleats the most; swollen it is tight and lit through.
        float crease=(1.-pleat)*(1.-pleat)*smoothstep(.10,.75,min(s,1.))*(1.-vO),slit=mouth?smoothstep(.80,1.,min(s,1.)):0.;
        col=mix(col,mix(vec3(.33,.265,.225),vec3(.225,.18,.185),a),tip*(.80-.40*m.x));col=mix(col,vec3(.060,.034,.034),crease*(.94-.25*m.x));col=mix(col,vec3(.075,.040,.040),slit*(1.-vO)*.85);
        // Inside: raw and wet, darker down the throat.
        vec3 raw=mix(vec3(.23,.040,.036),vec3(.37,.115,.082),smoothstep(.45,.7,n3(vec3(vQ.z*2.,s*5.,vM.y*3.))));raw=mix(raw,vec3(.045,.010,.012),deep);float ring=.5+.5*sin(s*46.+3.*b);raw*=.78+.22*ring;col=mix(col,raw,in_);col=mix(col,vec3(.30,.135,.105),lip*vO*.75);
        // Torn: bled out, dark crusts.
        col=mix(col,mix(vec3(.19,.022,.022),vec3(.085,.022,.020),b),m.z*smoothstep(.45,.95,s)*(.55+.45*smoothstep(.3,.6,a)));
        col*=.62+.38*smoothstep(.10,.42,s);seen=m.x*(1.-m.y)*(1.-in_)*smoothstep(.1,.4,s)*(1.-smoothstep(.75,1.,s))*(.35+.65*smoothstep(.25,.75,.5+.5*sin(vQ.z*3.+life.x*7.+s*6.)))*.8;}
      // Small folds and pores; a wet film with drops in it.
      vec3 g=vec3(n3(P*47.+vec3(.5,0.,0.))-n3(P*47.-vec3(.5,0.,0.)),n3(P*47.+vec3(0.,.5,0.))-n3(P*47.-vec3(0.,.5,0.)),n3(P*47.+vec3(0.,0.,.5))-n3(P*47.-vec3(0.,0.,.5)));vec3 big3=vec3(n3(P*11.+vec3(.5,0.,0.))-n3(P*11.-vec3(.5,0.,0.)),n3(P*11.+vec3(0.,.5,0.))-n3(P*11.-vec3(0.,.5,0.)),n3(P*11.+vec3(0.,0.,.5))-n3(P*11.-vec3(0.,0.,.5)));/* (slack folds, seen from some way off, too) */vec3 w=turn*(big3*.34*(1.-in_)+g*.34*fine);n=normalize(n+w*(1.+grey));
      float open=(mouth?mix(1.,.55,tip*(1.-pleat)*(1.-vO)):vM.z)*(1.-.80*deep);
      col=mix(col,vec3(dot(col,vec3(.36,.42,.22)))*mix(vec3(.37,.36,.345),vec3(.20,.195,.185),a),grey*.94);thin*=1.-.9*grey;
      begin(n);vec3 l=nLight(n,open*open)*mix(.55,1.,open),t=nThrough(n)*vec3(.86,.50,.30)*thin*.30*(1.-in_)*(1.-.75*big);
      // (What is behind it takes the light away that comes through, and dulls the skin over it.)
      col*=TONE;vec3 o=col*l*(1.-.66*seen)+t*col*(1.-.92*seen)*mix(.5,1.,open);o=mix(o,o*vec3(.80,.62,.66),seen*.6);
      float film=.8*mix(.25,1.,smoothstep(.35,.65,c*.5+b*.5))*(1.-.85*grey)*(1.-.5*hem);o+=nGloss(normalize(n+.10*(vec3(c,d,b)-.5)),to,film*(mouth?.42+.35*in_*(1.-deep):.34))*mix(.4,1.,open);
      gl_FragColor=vec4(finish(o),veil);}`;
  function material(host,uniforms){
    const common={side:THREE.DoubleSide,transparent:true};if(!host)return new THREE.ShaderMaterial({...common,uniforms:{...uniforms,here:{value:new THREE.Matrix4()}},vertexShader:V.replace('uniform mat4 here;','uniform mat4 here;varying vec3 vF,vW;'),fragmentShader:F(LEG)});
    const U=host.cubes.U,m=host.world.shader({...common,uniforms:{...uniforms,here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},vertexShader:V.replace('uniform mat4 here;','uniform mat4 here;varying vec3 vF,vW;'),fragmentShader:F(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;
  }
  return {material};
})();
function nestLook(scene,level,list){
  const {sin,min,max,abs}=Math,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,M4=THREE.Matrix4,V3=THREE.Vector3,V4=THREE.Vector4,SHOW=120,FRO=new M4(),E=new V3();
  const shapes=nestLook.shapes||(nestLook.shapes=new Map());
  const all=list.map(({B,S})=>{
    const key=B.P.n+' '+B.P.seed,b=shapes.get(key)||shapes.set(key,creatureNestForm.body(B.P)).get(key),g=new THREE.BufferGeometry(),A=(n,a,k)=>{const q=new THREE.BufferAttribute(a,k);g.setAttribute(n,q);return q;};
    const pos=A('position',b.pos.slice(),3),nor=A('normal',b.nor.slice(),3),q=A('q',b.q.slice(),4),more=A('more',b.more.slice(),4);g.setIndex(new THREE.BufferAttribute(b.I,1));
    const U={life:{value:new V4()},mouths:{value:Array.from({length:5},()=>new V4())},sacs:{value:Array.from({length:5},(_,i)=>{const s=B.P.sacs[i%B.P.n];return new V4(s.x,s.y,s.R,s.seed);})},turn:{value:new THREE.Matrix3()}},m=new THREE.Mesh(g,nestStuff.material(host,U));
    m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=-1;m.visible=false;m.name='creature nest';scene.add(m);return {B,S,b,g,pos,nor,q,more,U,m,rev:-1,own:new M4()};
  });
  // It is laid onto his rock: each place of it as high as the rock is under it; its hem close, the rest over the small steps.
  function seat(o){
    const {B,b}=o,k=B.k,P=o.pos.array,N=o.nor.array,Q=o.q.array;for(let i=0;i<b.n;i++){const x=b.pos[i*3],y=b.pos[i*3+1],z=b.pos[i*3+2],what=b.q[i*4],e=.05;
        if(what>1.5){const ok=abs(x)<B.W*.98&&abs(y)<B.W*.98?ask(B,x,y):0;P[i*3+2]=B.relief(x,y,0)+.018/k;Q[i*4+3]=ok>.99?1:0;const a=(B.relief(x+.1,y,.15)-B.relief(x-.1,y,.15))/.2,c=(B.relief(x,y+.1,.15)-B.relief(x,y-.1,.15))/.2,l=Math.hypot(a,c,1);N[i*3]=-a/l;N[i*3+1]=-c/l;N[i*3+2]=1/l;continue;}
        if(what>.5){const s=B.P.sacs[b.q[i*4+1]],h=B.relief(s.x,s.y,1);P[i*3+2]=z+h;o.more.array[i*4+2]=b.more[i*4+2]+h;continue;}P[i*3+2]=z+B.relief(x,y,z);const a=(B.relief(x+e,y,z)-B.relief(x-e,y,z))/(2*e),c=(B.relief(x,y+e,z)-B.relief(x,y-e,z))/(2*e),n0=b.nor[i*3]/b.nor[i*3+2],n1=b.nor[i*3+1]/b.nor[i*3+2],u=n0-a,v=n1-c,l=Math.hypot(u,v,1);N[i*3]=u/l;N[i*3+1]=v/l;N[i*3+2]=1/l;}
    o.more.needsUpdate=o.pos.needsUpdate=o.nor.needsUpdate=o.q.needsUpdate=true;o.own.makeBasis(new V3(...B.X),new V3(...B.Y),new V3(...B.N)).scale(new V3(k,k,k)).setPosition(...B.C);o.rev=B.rev;
  }
  const ask=(B,x,y)=>{const a=(x/B.W+1)/2*(B.G-1),b=(y/B.W+1)/2*(B.G-1),i=Math.floor(a),j=Math.floor(b);return min(B.good[j*B.G+i],B.good[j*B.G+i+1],B.good[(j+1)*B.G+i],B.good[(j+1)*B.G+i+1]);};
  const here=new THREE.Matrix3(),W=new M4();
  function view(camera,fro,on,wait){
    FRO.fromArray(fro);for(const o of all){const {B,S,U,m}=o;if(!B.ready){m.visible=false;continue;}if(o.rev!==B.rev)seat(o);
      E.set(...B.C).applyMatrix4(FRO);m.visible=wait||on&&E.distanceTo(camera.position)<SHOW*B.k;if(!m.visible)continue;m.matrix.multiplyMatrices(FRO,o.own);m.matrixWorldNeedsUpdate=true;
      // (Small folds are told in its own metres: so they turn with it.)
      W.copy(m.matrix);if(m.material.uniforms.here)W.premultiply(m.material.uniforms.here.value);here.setFromMatrix4(W);here.multiplyScalar(1/B.k);U.turn.value.copy(here);
      const a=S.breath*Math.PI*2,br=Math.sin(a-.5*Math.sin(a)),dead=S.st==='dead'?min(1,1-(1-min(1,S.gone/nestRules.DIES))**2.2)+min(1,max(0,S.gone-.6)/nestRules.GREY):0;U.life.value.set(S.clock%2000,S.st==='dead'?0:br*(.75+.35*S.stir),S.shake,dead);
      S.mouths.forEach((M,i)=>U.mouths.value[i].set(M.swell,M.open,M.torn,(S.clock+i*3.7)%2000));}
  }
  function gone(){for(const o of all){scene.remove(o.m);o.g.dispose();o.m.material.dispose();}}
  return {all,view,gone};
}
