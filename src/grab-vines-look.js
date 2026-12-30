'use strict';
// HOW THE GRABBING VINES LOOK (grab-vines.js; browser only): very old creepers. Trunks as thick as an arm, twisted, with bark that has split along its fibres; younger stems, dark as dried wine, wound round them and each other; loops, hanging ends, torn tendrils, fine roots in the grooves; dull, only here and there still wet; dry leaves; thorns of dark horn, bent back. (How they have grown: grab-vines-grow.js.) The harmless vines (journey-vines.js, parts/kit-grow.js) are thin, green and full of leaves.
// THE SIGN: an arm fills with sap: it swells, under its skin the veins shine through, dull and cold red, its thorns stand up; it tears itself off the rock and winds up beside your pick, searching. (How it moves: grab-vines-move.js.) Never brighter than what is round it by day.
// In the fire (grabRules.when): leaves first; they writhe, curl up, turn to coal; a few black threads and the soot stay, and glow a while.
// All of it is told in the patch's own metres (u, v, w: out of the rock). grabArt(scene, P: grabPatch, light: levelLight): {begin(): its rock is there now, draw(on, fro: from its metres to your frame, eye, dt, pull: [u, v, w] what he pulls at it), at(u, v): a place on the rock, off: places where bark has just come off, jolt(p, k)}. Four drawings: the shade and soot on the rock, the stems, the arms, what was cut off. grabCoil(layer): what one sees of it round one's own pick.
const grabLook=(()=>{
  const R=grabRules,f=v=>v.toFixed(3);
  // THIN: nothing gets thinner than about a dot of the picture; as a shadow: than about a dot of the shadow's.
  const THIN='\n#ifdef SHADOW\n#define THIN .004\n#else\n#define THIN (far*.00075)\n#endif\n';
  // Shared: where the fire is there; dice and noise.
  const HEAD=`uniform vec4 fire;uniform vec2 tilt;uniform float grown,clock;
    float when_(vec2 q){vec2 d=q-fire.xy;d=vec2(d.x*tilt.x-d.y*tilt.y,d.x*tilt.y+d.y*tilt.x);return length(vec2(d.x/${f(R.SIDE)},d.y<0.?d.y/${f(R.DOWN)}:d.y/${f(R.UP)}));}
    // s since the fire came there; under 0: not yet.
    float burns(vec2 q){return fire.z<-9.?-99.:fire.z-when_(q);}
    float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
    float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
    // What glows in coal: brightest as the flames go down, then slowly out.
    float coal(float k){return k<.3?0.:smoothstep(.3,1.6,k)*(k<${f(R.BURN)}?1.:max(0.,1.-(k-${f(R.BURN)})/${f(R.GLOW)}));}
    vec3 ember(float h){return mix(vec3(.9,.10,.012),vec3(2.4,1.05,.24),h*h)*h;}`;
  // h: round it (rad), along it (m), how thick (m), what it is (0 bark, 1 horn, 2 leaf, 3 root); m: how loose, dice, how open it lies, 0..1 along; e: sap, how old, 1: one that never wakes, how far it looks out of the rock; q: where in the patch.
  const OUT=`varying vec3 wp,wn,q;varying vec4 h,m,e;`;
  // What the fire does to a point c of a stem, x: 0..1 along it, and how thick it is then.
  const FIRE=`void scorch(inout vec3 c,inout float thick,float k,float x,float dice,float loose){float w=smoothstep(-.6,.5,k)*(1.-smoothstep(1.4,3.,k));c.z+=w*.07*sin(clock*21.+dice*43.+x*9.)*(.3+loose)+smoothstep(.2,2.2,k)*.09*x;c.xy+=vec2(tilt.y,tilt.x)*smoothstep(.4,2.6,k)*.15*x*x;thick*=mix(1.,step(dice,.30)*.45,smoothstep(.7,${f(R.BURN*.85)},k));}`;
  const STEM=THIN+`attribute vec3 off;attribute vec4 how,put;uniform vec4 hits[4];uniform vec3 swing;uniform float wake;`+OUT+HEAD+FIRE+`
    void main(){
      vec3 c=position,o=off,n=normal;float loose=put.x,dice=put.y,kd=floor(how.w+.001),s=how.y,k=burns(c.xy),live=1.-smoothstep(0.,1.2,k),ph=dice*37.+(kd>.5?0.:s*1.6);
      // They stir: slowly, each in its own time; what hangs loose, most.
      float amp=(.0022+.022*loose*loose)*(1.+1.3*wake)*live;c+=amp*vec3(sin(clock*(.50+.5*dice)+ph),.6*sin(clock*(.38+.4*dice)+ph*1.3),.7*sin(clock*(.45+.5*dice)+ph*.7));
      c+=swing*loose*loose*(.7+.6*dice);
      // A blow close by goes through all of it.
      for(int i=0;i<4;i++){float d=distance(c,hits[i].xyz),t=hits[i].w-d/6.5;if(t>0.&&t<1.6){float a=exp(-d*1.05)*exp(-t*4.6)*(.30+loose);c+=(vec3(normalize(c.xy-hits[i].xy+.001)*.55,1.)*sin(t*(24.+12.*dice)))*a*.036*live;}}
      float thick=1.;scorch(c,thick,k,put.w,dice,loose);// (What the fire has left stays until they grow anew.)
      thick*=grown>=1.||k>1.?1.:smoothstep(put.w*.8,put.w*.8+.2,grown*1.02);
      if(kd>1.5&&kd<2.5){thick*=1.-smoothstep(-.4,.35,k);// (a leaf: it trembles, and burns first)
        float w=sin(clock*(1.6+dice*2.)+dice*40.)*(.06+.22*loose);o=o+cross(vec3(0.,0.,1.),o)*w;}
      vec4 v=modelMatrix*vec4(c,1.);float far=length(cameraPosition-v.xyz);if(kd<.5||kd>2.5)thick*=max(1.,THIN/max(how.z,.0008));
      v=modelMatrix*vec4(c+o*thick,1.);wp=v.xyz;wn=mat3(modelMatrix)*n;q=c+o;h=vec4(how.xyz,kd);m=put;e=vec4(0.,fract(how.w)*1.02,1.,n.z);gl_Position=projectionMatrix*viewMatrix*v;}`;
  // An arm: its points come out of a picture (bones): three rows for each: where and how fat; its side and its sap; its way; the last two columns: stand, open, -, how thick; dice, how long, how old, gone.
  const ARM=THIN+`attribute vec4 id,pa;uniform highp sampler2D bones;uniform vec2 down;`+OUT+HEAD+FIRE+`
    vec4 B(float k,float r){return texelFetch(bones,ivec2(int(k+.5),int(id.x*3.+r+.5)),0);}
    void main(){
      float kd=id.w,x=id.y/${f(vineMove.M-1)},th=id.z;vec4 p=B(id.y,0.),b=B(id.y,1.),t=B(id.y,2.),g=B(${f(vineMove.M)},0.),g2=B(${f(vineMove.M+1)},0.);vec3 P=p.xyz,X=b.xyz,T=t.xyz,Y=cross(T,X),o,n;
      float dice=g2.x,k=burns(P.xy),r=(g.w*(1.-.76*pow(x,1.15)+.45*exp(-x*22.)+.13*pow(.5+.5*sin(x*(29.+17.*fract(dice*5.))+dice*7.),6.))+.0026)*p.w*smoothstep(-.016,.026,x),sap=b.w,what=0.,s=x*g2.y,live=step(.02,p.w)*(1.-g2.w),thick=1.;scorch(P,thick,k,x,dice*.3,.6);r*=thick;vec4 hh=vec4(th,s,r,0.);
      vec3 D=cos(th)*X+sin(th)*Y;
      if(kd<.5){float fl=1.+.12*sin(2.*th+x*13.+dice*9.)+.08*sin(3.*th-x*19.)+.05*sin(5.*th+x*31.),df=.24*cos(2.*th+x*13.+dice*9.)+.24*cos(3.*th-x*19.);o=D*r*fl;n=normalize(D-(cos(th)*Y-sin(th)*X)*df*.8);}
      else if(kd<1.5||kd>3.5&&kd<4.5){// a thorn: laid back along it, or standing up; a hair root
        float up=kd<1.5?g.x*(.75+.5*pa.w*60.):.55,f=pa.x,L=pa.z*(kd<1.5?.72+.28*min(1.,g.x+.2):1.);vec3 A=normalize(mix(-T*.95+D*.30,D*.96-T*.20,clamp(up,0.,1.15))),S=normalize(cross(T,D)),C=cross(A,S),W=cos(pa.y)*S+sin(pa.y)*C;
        o=D*r*.86+(A*f-T*f*f*(kd<1.5?.34:-.5))*L*live*thick+W*pa.w*pow(1.-f,.75)*live;n=normalize(W+A*.25);what=kd<1.5?1.:3.;hh=vec4(kd<1.5?f:pa.y,kd<1.5?dice:f*L,pa.w,what);}
      else if(kd<2.5){// a dry leaf that is still on it
        vec3 dn=normalize(vec3(down,0.)*.9+D*.55+T*.2*sin(clock*2.+pa.w*30.)),sd=normalize(cross(dn,D+vec3(0.,0.,.01)));o=D*r+(dn*(.15+pa.y)+sd*pa.x*.5+D*(.3*pa.x*pa.x+.35*pa.y*pa.y))*pa.z*live*(1.-smoothstep(-.4,.3,k));n=normalize(cross(sd,dn)+D*.2);what=2.;hh=vec4(pa.x,pa.y,pa.z,2.);}
      else if(kd<3.5){// a thin one, wound round it
        float a=pa.z+x*(16.+9.*fract(dice*7.)),ra=pa.y*(1.-.6*x);vec3 E=cos(a)*X+sin(a)*Y,G=cross(T,E),W=cos(pa.x)*E+sin(pa.x)*normalize(T*.75-G*.65);o=E*(r+ra*.55)+W*ra*live*thick;n=W;hh=vec4(pa.x,s*1.3,ra,0.);sap*=.4;}
      else{// a feeler at its tip
        float f=pa.x,L=pa.w,op=clamp(g.y,-.25,1.),a=pa.z;vec3 E=cos(a)*X+sin(a)*Y,d=normalize(T*1.25+E*(.12+.70*max(0.,op))),c2=normalize(E-d*dot(E,d)),at=vec3(0.),dd=d;for(int i=0;i<6;i++){float u=(float(i)+.5)/6.*f,an=mix(8.5,1.5,max(0.,op))*u*u*1.5+.42*op*sin(clock*2.7+a*3.+dice*9.+u*4.);dd=d*cos(an)+c2*sin(an);at+=dd*L*f/6.;}
        vec3 S=normalize(cross(dd,E)),C=cross(S,dd),W=cos(pa.y)*S+sin(pa.y)*C;float ra=.0050*(1.-.78*f);o=(at+W*ra)*live*thick;n=W;hh=vec4(pa.y,s+f*L,ra,0.);}
      float gr=grown>=1.?1.:smoothstep(x*.8,x*.8+.2,grown*1.02);vec4 v=modelMatrix*vec4(P,1.);float far=length(cameraPosition-v.xyz);if(kd<.5)o*=max(1.,THIN/max(r,.0008));
      v=modelMatrix*vec4(P+o*gr*(live>.5?1.:.0),1.);wp=v.xyz;wn=mat3(modelMatrix)*n;q=P+o;h=hh;m=vec4(.5,fract(dice*3.7+(kd>.5?pa.z*13.:0.)),mix(.72,1.,smoothstep(.05,.30,P.z)),x);e=vec4(sap*(1.-smoothstep(-.2,.5,k)),kd>2.5&&kd<3.5?.1:g2.z,0.,n.z);gl_Position=projectionMatrix*viewMatrix*v;}`;
  // Bark, horn, dry leaf, root.
  const frag=light=>light.glsl+HEAD+OUT+`
    vec3 bump(vec3 p,vec3 N,float b,float k){vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(b)*r1+dFdy(b)*r2);return normalize(abs(det)*N-k*g+N*1e-9);}
    void main(){
      vec3 N=normalize(wn),v=normalize(cameraPosition-wp),a;float far=length(cameraPosition-wp),k=burns(q.xy),kd=h.w,rough=.94,near_=1.-smoothstep(2.5,11.,far),line=0.,sp=clamp(e.x,0.,1.),red=smoothstep(.40,.92,sp);
      float ao=m.z*mix(1.,mix(.40,1.,smoothstep(-.95,.50,e.w)),1.-.55*m.x);vec3 d3=vec3(m.y*31.,m.y*17.,m.y*7.);
      if(kd>1.5&&kd<2.5){
        // A dry leaf: curled, torn, brown; some still dark red.
        float x=h.x,y=h.y,w=.95*pow(max(0.,sin(3.1416*pow(clamp(y,0.,1.),.70))),.85)*(1.+.20*sin(y*21.+m.y*9.)*y);if(abs(x)>w)discard;float z=n3(vec3(x*3.1,y*4.3,m.y*40.));if(z>.80)discard;if(!gl_FrontFacing)N=-N;
        float ve=max(1.-smoothstep(.02,.07,abs(x)),.7*(1.-smoothstep(.04,.13,abs(fract(y*5.5-abs(x)*1.9+.2)-.5))))*near_;a=mix(vec3(.150,.082,.036),vec3(.055,.026,.017),smoothstep(.25,.75,n3(vec3(x*5.,y*6.,m.y*70.))));a=mix(a,vec3(.060,.014,.012),step(.70,m.y)*.7);a*=1.+.55*ve;a=mix(a,vec3(.03,.018,.014),smoothstep(w-.22,w,abs(x))*.7);rough=.86;N=bump(wp,N,ve+z*.6,.0022);
      }else if(kd>.5&&kd<1.5){
        // Horn: nearly black, amber where it is thin; fine rings.
        float f=h.x,z=n3(vec3(f*22.,m.y*50.,h.y*9.));a=mix(vec3(.046,.030,.024),vec3(.022,.015,.013),smoothstep(0.,.35,f));a=mix(a,vec3(.235,.125,.062),smoothstep(.55,1.,f)*.75);a*=.75+.5*z;rough=.46+.2*z;ao=max(ao,.8);
      }else{
        // Bark: fibres along it, split where it is old; what has dried is grey, what is young is dark wine.
        float s=h.y,tw=h.x+s*2.6*(m.y-.5);vec3 cs=vec3(cos(tw),sin(tw),0.)*h.z;float f1=n3(vec3(cs.xy*100.,s*10.)+d3),f2=n3(vec3(cs.xy*240.,s*27.)+d3.yxz),ri=1.-abs(2.*n3(vec3(cs.xy*46.,s*5.5)+d3*1.7)-1.),old=clamp(e.y,0.,1.),cr=smoothstep(.76,.97,ri)*mix(.42,1.,old),dot_=max(length(dFdx(wp)),length(dFdy(wp)));// (Grain finer than the picture's dots is left out: else it would look woven.)
        vec4 see=1.-smoothstep(vec4(.26),vec4(.85),dot_*vec4(100.,240.,560.,30.));float f3=see.z>0.?n3(vec3(cs.xy*560.,s*48.)+d3):.5;f2=mix(.5,f2,see.y);
        N=bump(wp,N,.55*f1*see.x+.36*f2+.20*(f3-.5)*see.z-1.1*cr*see.w,.0050*min(1.,h.z*42.+.2));
        vec3 y1=mix(vec3(.0110,.0058,.0080),vec3(.040,.0165,.0205),smoothstep(.25,.85,f1*.6+f2*.4)),o1=mix(vec3(.0165,.0130,.0135),vec3(.062,.049,.046),smoothstep(.28,.85,f1*.6+f2*.4));
        a=mix(y1,o1,smoothstep(.08,.72,old+.35*(f1-.5)));// Some of them are dark red: so one sees what this is, from afar most of all.
        float off_=smoothstep(2.,6.,far);a=mix(a,mix(vec3(.0085,.0024,.0036),vec3(.043,.0088,.0118),smoothstep(.25,.85,f1*.6+f2*.4))*(1.+2.1*off_),e.z*smoothstep(.70,.82,m.y+.14*off_)*(1.-smoothstep(.50,.68,old))*.92);
        a*=(1.-.78*cr)*(1.+.9*(f3-.5)*see.z);a=mix(a,vec3(.105,.090,.082),smoothstep(.60,.80,n3(vec3(cs.xy*58.,s*2.8)+d3*2.3))*old*.42);
        if(kd>2.5)a=mix(vec3(.034,.024,.021),vec3(.080,.060,.048),f1);
        // Dust lies on what looks up; here and there it is still wet.
        a=mix(a,vec3(.150,.112,.080),.24*smoothstep(.25,.95,N.y)*f1*(1.-sp));float wet=smoothstep(.62,.78,n3(q*2.4+d3*.1))*(1.-.45*old)*(1.-step(2.5,kd));rough=mix(.95,.46,wet*.85);a*=1.-.38*wet;
        // Full of sap: first it only swells and gets dark and wet; then the red comes, its veins.
        a*=1.-.55*smoothstep(0.,.32,sp)*(1.-red);rough=mix(rough,.66,smoothstep(0.,.32,sp)*.6);
        a=mix(a,vec3(.021,.0062,.0105)*(.35+1.3*f1)*(1.-.6*cr),red*.65);rough=mix(rough,.74,sp*.7);float vn=n3(vec3(cs.xy*60.,s*12.)+d3*3.1);line=1.-smoothstep(.008,.055,abs(vn-.5));}
      a=mix(a,vec3(.012,.010,.010),smoothstep(-.1,1.1,k));rough=mix(rough,.95,smoothstep(0.,1.,k));
      vec3 c=lit(wp,N,v,a,rough,ao);
      // The light in it comes from inside: strongest where one looks straight in, along the veins; dull and cold.
      if(sp>.01){float nv=max(dot(N,v),0.);float night=1.-smoothstep(.05,.24,max(c.r,max(c.g,c.b)));// (in the dark more of it is seen)
        c=c*(1.-.10*sp)+mix(vec3(.23,.015,.085),vec3(.25,.017,.040),night)*(kd>.5?.10*(1.-h.x):.018*nv+.24*night*nv*nv+(1.-.45*night)*line*(.35+.65*nv)*.85)*(red+.30*night*sp)*(.84+.16*sin(clock*8.-m.w*15.));}
      float el=coal(k)*smoothstep(.35,.75,n3(vec3(h.y*26.,h.x*2.,clock*.35)+d3));c+=ember(el)*(.75+.25*sin(clock*7.+m.y*50.));
      gl_FragColor=vec4(c,1.);}`;
  // The rock under them: their shade lies on it, and dirt; soot, once they are burned.
  const SKIN={vertexShader:`attribute vec2 dark;`+`varying vec3 wp,wn,q;varying vec2 u;void main(){q=position;u=dark;vec4 v=modelMatrix*vec4(position,1.);wp=v.xyz;wn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*v;}`,
    fragmentShader:light=>light.glsl+HEAD+`varying vec3 wp,wn,q;varying vec2 u;uniform vec2 half_;uniform sampler2D shade;
      float web(vec2 p){float a=0.;for(int i=0;i<3;i++){vec2 w=p*(1.+float(i)*.9)+float(i)*7.3;w+=.55*vec2(n3(vec3(w*1.7,1.)),n3(vec3(w*1.7+9.,2.)));float r=abs(n3(vec3(w*2.1,3.))-.5);a=max(a,(1.-smoothstep(.006,.024,r))*(1.-.22*float(i)));}return a;}
      void main(){
        float k=burns(q.xy),rim=min(half_.x-abs(q.x),half_.y-abs(q.y)),n=n3(vec3(q.xy*2.3,5.))*.6+n3(vec3(q.xy*6.1,7.))*.4,in_=smoothstep(-.05,.75,rim+(n-.5)*.9),g=grown>=1.?1.:smoothstep(n*.8,n*.8+.2,grown),d=texture2D(shade,u).r*g;
        float s=smoothstep(-.1,1.3,k),al=min(.86,d*.80+.10*in_*n*g);vec3 N=normalize(wn),v=normalize(cameraPosition-wp),a=mix(vec3(.016,.012,.010),vec3(.050,.036,.026),n*(1.-d));
        // Soot: black, thickest in the middle; its cracks glow.
        a=mix(a,vec3(.010,.009,.009)*(.6+.8*n),s);al=mix(al,in_*(.90+.09*n),s);if(al<.012)discard;vec3 c=lit(wp+N*.02,N,v,a,.97,.8);c*=1.-.45*s;if(k>-.5){float w=web(q.xy*2.1),e=coal(k)*smoothstep(.62,1.,w+.35*n3(vec3(q.xy*9.,clock*.12))-.18)*smoothstep(.46,.72,n3(vec3(q.xy*1.3,11.))*.75+n3(vec3(q.xy*3.7,2.))*.35);c+=ember(e*.85)*(.7+.3*sin(clock*3.1+q.x*5.+q.y*3.));c+=vec3(1.5,.42,.07)*smoothstep(-.35,.05,k)*(1.-smoothstep(.05,.7,k))*(.4+.6*w)*in_;al=max(al,smoothstep(-.35,.05,k)*(1.-smoothstep(.05,.7,k))*in_*.6);}
        gl_FragColor=vec4(c,clamp(al,0.,1.));}`};
  return {HEAD,STEM,ARM,frag,SKIN};
})();

function grabArt(scene,P,light){
  const R=grabRules,{N,M,limb,piece}=vineMove,V4=THREE.Vector4,V3=THREE.Vector3,{sin,cos,min,max,hypot,floor,ceil,PI,abs,round}=Math,O=P.o.at,FAR=90,root=new THREE.Group(),basis=new THREE.Matrix4(),[ct,st]=P.tilt,PARTS=2;
  // From the patch's metres into those of what it grows on.
  basis.makeBasis(new V3(P.s[0]*ct,st,P.s[2]*ct),new V3(-P.s[0]*st,ct,-P.s[2]*st),new V3(P.n[0],0,P.n[2])).setPosition(...O);root.matrixAutoUpdate=false;root.name='grab-vines';scene.add(root);
  const down=[-st,-ct],W4=M+2,n=P.arms?P.arms.length:0,hits=[0,1,2,3].map(()=>new V4(0,0,0,99));
  const U={...light.U,fire:{value:new V4(0,0,-99,0)},tilt:{value:new THREE.Vector2(ct,st)},grown:{value:1},clock:light.time,half_:{value:new THREE.Vector2(P.W+.35,P.H+.35)},hits:{value:hits},swing:{value:new V3()},wake:{value:0},down:{value:new THREE.Vector2(...down)},bones:{value:null},shade:{value:null}},skin={vertexShader:grabLook.SKIN.vertexShader,fragmentShader:grabLook.SKIN.fragmentShader(light)};
  const flesh=new THREE.ShaderMaterial({uniforms:U,vertexShader:grabLook.STEM,fragmentShader:grabLook.frag(light),side:THREE.DoubleSide}),limbs=new THREE.ShaderMaterial({uniforms:U,vertexShader:grabLook.ARM,fragmentShader:grabLook.frag(light),side:THREE.DoubleSide}),film=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...skin});
  let fine=null,job=null,made=false,ground=null,plan=null,arms=[],bones=null,rows=0;const pieces=[],off=[];
  // Corners, written one after another into arrays that grow.
  function writer(list){const a=list.map(([,s])=>({s,b:new Float32Array(4096*s)}));let at=0,I=new Uint32Array(24576),k=0;return {get at(){return at;},get count(){return k;},add(...v){for(let i=0;i<a.length;i++){const q=a[i],s=q.s,o=at*s;if(o+s>q.b.length){const b=new Float32Array(q.b.length*2);b.set(q.b);q.b=b;}for(let j=0;j<s;j++)q.b[o+j]=v[i][j];}return at++;},tri(x,y,z){if(k+3>I.length){const b=new Uint32Array(I.length*2);b.set(I);I=b;}I[k++]=x;I[k++]=y;I[k++]=z;},
    done(){const g=new THREE.BufferGeometry();list.forEach(([name,s],i)=>g.setAttribute(name,new THREE.BufferAttribute(a[i].b.slice(0,at*s),s)));g.setIndex(new THREE.BufferAttribute(I.slice(0,k),1));return g;}};}
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l];};
  // The frame at each point of a stem: its side X, carried along.
  function frames(s){const n=s.n,p=s.p,F=[];let X=[.3,.2,1];for(let i=0;i<n;i++){const a=max(0,i-1)*3,b=min(n-1,i+1)*3,T=unit([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]]),d=X[0]*T[0]+X[1]*T[1]+X[2]*T[2];X=[X[0]-T[0]*d,X[1]-T[1]*d,X[2]-T[2]*d];if(hypot(...X)<.05)X=cross(T,abs(T[0])<.8?[1,0,0]:[0,1,0]);X=unit(X);F.push([X,cross(T,X),T]);}return F;}
  function tube(K,s,sides){
    const F=s.F,old=min(.98,s.old),kd=s.kind==='root'?3:0;let b0=0;const flute=s.r[0]>.018?1:.4;
    for(let i=0;i<s.n;i++){const c=[s.p[i*3],s.p[i*3+1],s.p[i*3+2]],[X,Y]=F[i],r=i===s.n-1?s.r[i]*.3:s.r[i],l=i*s.ds,x=i/(s.n-1),b1=K.at,under=plan.top(c[0],c[1])-(c[2]+r),ao=min(1,.62+.38*min(1,max(0,c[2]-r-ground.g(c[0],c[1]))*5))*(under>.02?.62:1);
      for(let j=0;j<=sides;j++){const g=j/sides*2*PI,q=flute*(.4+.6*old),f=1+q*(.115*sin(2*g+l*4.6+s.dice*9)+.085*sin(3*g-l*6.8+s.dice*5)+.05*sin(5*g+l*11)),df=q*(.23*cos(2*g+l*4.6+s.dice*9)+.255*cos(3*g-l*6.8+s.dice*5)+.25*cos(5*g+l*11)),a=cos(g),b=sin(g),D=[X[0]*a+Y[0]*b,X[1]*a+Y[1]*b,X[2]*a+Y[2]*b],E=[Y[0]*a-X[0]*b,Y[1]*a-X[1]*b,Y[2]*a-X[2]*b];
        K.add(c,D.map(v=>v*r*f),unit([D[0]-E[0]*df/f,D[1]-E[1]*df/f,D[2]-E[2]*df/f]),[g,l,r,kd+old],[s.free[i],s.dice,ao,x]);}
      if(i)for(let j=0;j<sides;j++){K.tri(b0+j,b0+j+1,b1+j);K.tri(b0+j+1,b1+j+1,b1+j);}b0=b1;}
  }
  function horn(K,t){const s=t.s,i=t.i,[X,Y,T]=s.F[i],c=[s.p[i*3],s.p[i*3+1],s.p[i*3+2]];let g=t.g,D=null;for(let k=0;k<4;k++){D=[0,1,2].map(j=>X[j]*cos(g)+Y[j]*sin(g));if(D[2]>-.25)break;g+=2.1;}
    const A=unit([0,1,2].map(j=>D[j]*.95-T[j]*t.lean)),S=unit(cross(T,D)),C=cross(A,S),big=t.L>.024,m=big?5:2,sd=big?5:3;let b0=0;for(let a=0;a<=m;a++){const f=a/m,b1=K.at,rr=t.r*(1-f)**.75,z=f*f*t.L*.38;for(let j=0;j<=sd;j++){const h=j/sd*2*PI,W=[0,1,2].map(q=>S[q]*cos(h)+C[q]*sin(h));K.add(c,[0,1,2].map(q=>D[q]*s.r[i]*.88+A[q]*f*t.L-T[q]*z+W[q]*rr),unit([W[0]+A[0]*.3,W[1]+A[1]*.3,W[2]+A[2]*.3]),[f,t.dice,t.r,1],[s.free[i],s.dice,1,i/(s.n-1)]);}if(a)for(let j=0;j<sd;j++){K.tri(b0+j,b0+j+1,b1+j);K.tri(b0+j+1,b1+j+1,b1+j);}b0=b1;}}
  function leaf(K,l){const y=unit([down[0]*cos(l.tilt)+sin(l.turn)*.55,down[1]*cos(l.tilt)+cos(l.turn)*.4,.25+.5*sin(l.tilt)]),z=unit(cross(cross(y,[sin(l.roll),.1,1]),y)),x=cross(y,z),b=K.at,A=3,B=5;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=i/A*2-1,e=j/B,up=l.curl*(.42*a*a*(1-.3*e)+.55*e*e),o=[0,1,2].map(q=>(x[q]*a*.5+y[q]*(e+.22)+z[q]*(up-.1))*l.size),n=unit([0,1,2].map(q=>z[q]-x[q]*a*l.curl*1.1-y[q]*e*l.curl*.9));K.add(l.p,o,n,[a,e,l.size,2],[max(.3,l.free),l.dice,.95,.5]);if(i&&j){const c=b+j*(A+1)+i;K.tri(c-A-2,c-A-1,c-1);K.tri(c-A-1,c,c-1);}}}
  // The rock, how they have grown on it, their corners: a little of it at a time.
  function* build(){
    const F=P.o.F,H=P.o.FAR??8,here=(u,v,near)=>{let e=near===near?near+.8:3,d=F(...P.place(u,v,e));if(d<0&&near===near){e=3;d=F(...P.place(u,v,e));}for(let i=0;i<60&&e>-4;i++){if(d>=H-.01)return null;if(d<.012)return e;e-=max(.012,d*.85);d=F(...P.place(u,v,e));}return null;};
    ground=vineGrow.ground({MX:P.W+.7,MY:P.H+.8,step:.2,height:here});while(!ground.row())yield;
    plan=vineGrow.plan({W:P.W,H:P.H,ground,seed:P.o.seed,down});while(!plan.step(2))yield;
    // The arms lie over all that: those the rules know.
    arms=P.arms.map((q,i)=>{const a=P.uv(q.root),g=ground.g(a[0],a[1]),die=plan.rnd,thick=.024+.020*die(),bed=plan.arm(a[0],a[1],q.a+(die()-.5)*1.2,q.L*(.95+.75*die()),thick*.8);return {q,thick,die,dice:die(),old:.12+.45*die(),gone:0,cutAt:1,was:'rest',age:0,l:limb({bed,root:[bed.p[0],bed.p[1],bed.p[2]],out:ground.n(a[0],a[1]),down,g:ground.g,r:thick,die})};});
    const K=writer([['position',3],['off',3],['normal',3],['how',4],['put',4]]);let k=0;
    const early=plan.stems.filter(s=>s.kind==='stem'),late=plan.stems.filter(s=>s.kind!=='stem');let coarse=0;for(const s of plan.stems)s.F=frames(s);
    for(const s of [...early,null,...late]){if(!s){for(const l of plan.leaves)leaf(K,l);coarse=K.count;continue;}tube(K,s,s.kind==='root'?3:s.kind==='curl'?3:s.r[0]>.032?12:s.r[0]>.0125?7:s.r[0]>.0062?5:4);if(++k%6===0)yield;}
    for(const t of plan.thorns){horn(K,t);if(++k%120===0)yield;}yield;
    const stems=new THREE.Mesh(K.done(),flesh);yield;fine=[stems.geometry,coarse,K.count];
    // (Its shadow: without thorns and roots.)
    const dark=new THREE.BufferGeometry();for(const n in stems.geometry.attributes)dark.setAttribute(n,stems.geometry.attributes[n]);dark.setIndex(stems.geometry.index);dark.setDrawRange(0,coarse);
    // Their shade on the rock.
    {const d=plan.shade(),b=new Uint8Array(d.length);for(let i=0;i<d.length;i++)b[i]=min(255,d[i]*330);const t=new THREE.DataTexture(b,plan.nu,plan.nv,THREE.RedFormat,THREE.UnsignedByteType);t.magFilter=t.minFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;U.shade.value=t;}
    const G=writer([['position',3],['normal',3],['dark',2]]);for(let j=0;j<ground.ny;j++)for(let i=0;i<ground.nx;i++){const [u,v,w]=ground.at(i,j),m=ground.n(u,v);G.add([u+m[0]*.02,v+m[1]*.02,w+m[2]*.02],m,[((u+plan.MX)/plan.CELL+.5)/plan.nu,((v+plan.MY)/plan.CELL+.5)/plan.nv]);if(i&&j){const c=j*ground.nx+i;G.tri(c-ground.nx-1,c-ground.nx,c-1);G.tri(c-ground.nx,c,c-1);}}
    const under=new THREE.Mesh(G.done(),film);yield;
    // The arms: each with its own thorns, hairs, leaves; two more for what is cut off.
    rows=arms.length+PARTS;bones=new Float32Array(W4*rows*3*4);const t=new THREE.DataTexture(bones,W4,rows*3,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.needsUpdate=true;U.bones.value=t;
    const Q=writer([['position',3],['id',4],['pa',4]]),die=plan.rnd,A=(a,b)=>a+(b-a)*die(),Z=[0,0,0],SD=12;
    for(let a=0;a<rows;a++){
      let b0=0;for(let i=0;i<M;i++){const b1=Q.at;for(let j=0;j<=SD;j++)Q.add(Z,[a,i,j/SD*2*PI,0],Z4);if(i)for(let j=0;j<SD;j++){Q.tri(b0+j,b0+j+1,b1+j);Q.tri(b0+j+1,b1+j+1,b1+j);}b0=b1;}
      const spike=(ring,th,L,r,kind,m,sd)=>{let b0=0;for(let i=0;i<=m;i++){const b1=Q.at;for(let j=0;j<=sd;j++)Q.add(Z,[a,ring,th,kind],[i/m,j/sd*2*PI,L,r]);if(i)for(let j=0;j<sd;j++){Q.tri(b0+j,b0+j+1,b1+j);Q.tri(b0+j+1,b1+j+1,b1+j);}b0=b1;}};
      for(let i=round(A(11,17));i>0;i--)spike(round(A(4,M*.88)),A(0,6.28),A(.042,.088)*(die()<.3?1.25:.9),A(.0080,.0132),1,5,6);for(let i=round(A(34,52));i>0;i--)spike(round(A(2,M*.97)),A(0,6.28),A(.008,.021),A(.0022,.0042),1,2,4);for(let i=26;i>0;i--)spike(round(A(1,M*.7)),A(3.6,5.8),A(.016,.055),A(.0010,.0019),4,3,3);for(let i=11;i>0;i--)spike(round(A(1,4)),A(0,6.28),A(.09,.21),A(.0036,.0068),4,5,4);
      for(let w=die()<.45?2:1;w>0;w--){const ra=A(.0055,.0105),ph=A(0,6.28),e=round(M*A(.5,.95));let b0=0;for(let i=1;i<e;i++){const b1=Q.at;for(let j=0;j<=5;j++)Q.add(Z,[a,i,0,3],[j/5*2*PI,ra*(i>e-4?(e-i)/4:1),ph,0]);if(i>1)for(let j=0;j<5;j++){Q.tri(b0+j,b0+j+1,b1+j);Q.tri(b0+j+1,b1+j+1,b1+j);}b0=b1;}}
      for(let w=0;w<3;w++){const an=w*2.1+A(-.4,.4),L=A(.10,.19);let b0=0;for(let i=0;i<=9;i++){const b1=Q.at;for(let j=0;j<=4;j++)Q.add(Z,[a,M-1,0,5],[i/9,j/4*2*PI,an,L]);if(i)for(let j=0;j<4;j++){Q.tri(b0+j,b0+j+1,b1+j);Q.tri(b0+j+1,b1+j+1,b1+j);}b0=b1;}}
      for(let w=round(A(1,4));w>0;w--){const ring=round(A(4,M*.8)),th=A(0,3.1),z=A(.035,.07),d=die(),b=Q.at;for(let j=0;j<=4;j++)for(let i=0;i<=2;i++){Q.add(Z,[a,ring,th,2],[i-1,j/4,z,d]);if(i&&j){const c=b+j*3+i;Q.tri(c-4,c-3,c-1);Q.tri(c-3,c,c-1);}}}
      if(a%3===2)yield;
    }
    const moving=new THREE.Mesh(Q.done(),limbs);for(const e of [under,stems,moving]){e.frustumCulled=false;e.matrixAutoUpdate=false;root.add(e);}under.renderOrder=-1;
    // (They throw their shadow, where the level has one.)
    if(light.cast){light.cast({geometry:dark},grabLook.STEM,U,root);light.cast(moving,grabLook.ARM,U,root);}
    for(let i=0;i<arms.length;i++)write(i,arms[i].l,arms[i]);for(let i=0;i<PARTS;i++)hide(arms.length+i);t.needsUpdate=true;made=true;
  }
  const Z4=[0,0,0,0];
  // An arm's points into the picture.
  function write(row,l,a){const w=W4*4,o=row*3*w,{P:p,F,T,fat,sap}=l,c=a.cut??1;for(let k=0;k<M;k++){const q=o+k*4,x=k/(M-1),b=k*3;bones[q]=p[b];bones[q+1]=p[b+1];bones[q+2]=p[b+2];bones[q+3]=x>c?0:fat[k]*(c<1?min(1,(c-x)*14+.45):1);bones[q+w]=F[b];bones[q+w+1]=F[b+1];bones[q+w+2]=F[b+2];bones[q+w+3]=sap[k];bones[q+2*w]=T[b];bones[q+2*w+1]=T[b+1];bones[q+2*w+2]=T[b+2];}
    const q=o+M*4;bones[q]=l.stand;bones[q+1]=l.open;bones[q+2]=0;bones[q+3]=a.thick;bones[q+4]=a.dice;bones[q+5]=l.L0||1.5;bones[q+6]=a.old;bones[q+7]=a.gone;}
  const hide=row=>{bones.fill(0,row*3*W4*4,(row+1)*3*W4*4);bones[(row*3*W4+M+1)*4+3]=1;};
  const uv=p=>P.uv(p),way=v=>{const a=v[0]*P.s[0]+v[2]*P.s[2];return [a*ct+v[1]*st,v[1]*ct-a*st,v[0]*P.n[0]+v[2]*P.n[2]];},age=[99,99],pull=[0,0,0],sway=[0,0,0],swayV=[0,0,0];let turn=0,next=0;
  function jolt(p,k=1){hits[next].set(p[0],p[1],p[2],0);next=(next+1)%4;for(const a of arms)if(a.l)a.l.jolt(p[0],p[1],p[2],k);}
  function move(dt,near){
    for(const h of hits)h.w+=dt;turn++;U.wake.value+=(P.wake-U.wake.value)*min(1,dt*2);
    for(let j=0;j<3;j++){swayV[j]+=((-pull[j]*.022-sway[j])*42-swayV[j]*3.2)*dt;sway[j]=max(-.22,min(.22,sway[j]+swayV[j]*dt));}U.swing.value.set(...sway);
    // Whoever strikes near them is felt by all of them.
    const you=P.you;if(you)you.picks.forEach((k,i)=>{const g=k?k.age:99;if(g<age[i]-.001&&g<.2){const a=uv(k.at);if(abs(a[0])<P.W+1&&abs(a[1])<P.H+1)jolt(a,1.5);}age[i]=k?g:99;});
    const at=you?uv(you.at):null,T=U.bones.value;let new_=false;
    arms.forEach((a,i)=>{
      const q=a.q,calm=q.st==='rest'||q.st==='burnt',every=calm?near<7?2:near<16?4:12:1;a.age+=dt;if((turn+i)%every)return;const d=min(.12,a.age);a.age=0;
      if(q.st==='slap'&&a.was!=='slap')jolt(uv(q.aim),.8);
      if(q.st==='cut'&&a.was!=='cut'){a.cutAt=max(.22,min(.8,a.struck??.34));a.struck=undefined;const s=pieces.length<PARTS?pieces.length:0,b=piece(a.l,round(a.cutAt*(M-1)),down,plan.rnd);pieces[s]={l:b,row:arms.length+s,thick:a.thick,dice:a.dice,old:a.old,gone:0};}
      a.was=q.st;a.cut=q.st==='cut'?(q.t<R.CUT-2?a.cutAt:a.cutAt+(1-a.cutAt)*max(0,min(1,(q.t-R.CUT+2)/2))):1;a.gone=q.st==='burnt'&&q.t>3?1:0;if(a.gone){write(i,a.l,a);new_=true;return;}
      a.l.step(d,{st:q.st==='burnt'?'rest':q.st,t:q.t,tip:q.tip?uv(q.tip):null,aim:q.aim?uv(q.aim):null,hold:q.st==='hold'&&P.limb?{at:uv(P.limb.at),along:way(P.limb.along)}:null,turn:q.turn,you:at,wake:P.wake});
      write(i,a.l,a);new_=true;if(a.l.off.length){for(const p of a.l.off.splice(0))off.push(P.place(...p));}
      // Where it is seen, there it can be struck.
      if(near<6){const X=a.l.X,l=q.line&&q.line.length===N+1?q.line:(q.line=Array.from({length:N+1},()=>[0,0,0]));for(let k=0;k<=N;k++){const e=P.place(X[k*3],X[k*3+1],X[k*3+2]);l[k][0]=e[0];l[k][1]=e[1];l[k][2]=e[2];}}
    });
    for(const b of pieces)if(!b.gone){b.l.step(dt);if(b.l.gone){b.gone=1;hide(b.row);}else write(b.row,b.l,b);new_=true;}
    if(new_)T.needsUpdate=true;
  }
  return {root,off,jolt,get made(){return made;},get arms(){return arms;},
    begin(){job=build();if(P.host&&P.host.still)while(!job.next().done);},
    // A place on the rock, from the patch's middle, in its host's metres, and the way out there. (For the flames: oil-lamps-look.js.)
    at(u,v){const w=ground.g(u,v),p=P.place(u,v,w),m=ground.n(u,v),q=P.place(m[0],m[1],m[2]);return [p[0]-O[0],p[1]-O[1],p[2]-O[2],q[0]-O[0],q[1]-O[1],q[2]-O[2]];},
    // Where along an arm a pick has met it (0 its root .. 1).
    struck(q,p){const a=arms.find(a=>a.q===q);if(!a||!q.line)return;let b=0,m=9;q.line.forEach((l,k)=>{const d=hypot(l[0]-p[0],l[1]-p[1],l[2]-p[2]);if(d<m){m=d;b=k;}});a.struck=b/N;},
    // pull_: what he pulls at it, in its host's metres.
    draw(on,fro,eye,dt=1/60,pull_=null){
      if(on&&job&&!made){const t=performance.now();for(let i=0;i<40&&!made;i++){if(job.next().done)break;if((i+1)%4===0&&performance.now()-t>2.5)break;}}root.visible=on&&made;if(!root.visible)return;
      root.matrix.fromArray(fro).multiply(basis);root.matrixWorldNeedsUpdate=true;const d=eye.distanceTo(new V3().setFromMatrixPosition(root.matrix));if(d>FAR){root.visible=false;return;}
      // (From afar without the thorns and the roots.)
      fine[0].setDrawRange(0,d-P.H>15?fine[1]:fine[2]);U.grown.value=P.grown;const f=P.fire;U.fire.value.set(f?f.a:0,f?f.b:0,f?f.t:-99,0);if(pull_){const w=way(pull_);for(let j=0;j<3;j++)pull[j]=w[j];}move(min(.1,dt),max(0,d-P.H));
    }};
}

// What winds round one's own pick: once and a half round its shaft under the head, thorns and all, in the layer of the hands (climb.js: climbArms); it creeps up, and draws tight.
function grabCoil(layer){
  const {sin,cos,min,max,PI,hypot}=Math,n=64,S=8,TURNS=1.55,p=[],m=[],h=[],I=[],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=v=>{const l=hypot(...v)||1;return v.map(x=>x/l);};
  // Its line: from the rock (behind the head, above) down to the shaft, round it, its end off. RX, RZ: the shaft.
  const RX=.0245,RZ=.0305,line=e=>{const a=e*TURNS*2*PI-1.9,l=max(0,.20-e)/.20,o=max(0,e-.88)/.12,k=1+l*l*2.2+o*1.3;return [cos(a)*RX*k,.240-.100*e+l*l*.085,sin(a)*RZ*k-l*l*.17];},rad=e=>(.0132*(1-.66*e)+.0012)*min(1,.12+e*14);let b0=0;
  const add=(c,o,q,k)=>{p.push(...c);m.push(...o);h.push(...q,k);return p.length/3-1;};
  for(let i=0;i<=n;i++){const e=i/n,c=line(e),t=un(line(min(1,e+.01)).map((v,j)=>v-line(max(0,e-.01))[j])),x=un(cr(t,[0,1,.05])),y=cr(t,x),b1=p.length/3;for(let j=0;j<=S;j++){const g=j/S*2*PI,o=[0,1,2].map(q=>x[q]*cos(g)+y[q]*sin(g)),f=1+.12*sin(2*g+e*30)+.08*sin(3*g-e*41);add(c,o.map(v=>v*rad(e)*f),[g,e,0],0);}if(i)for(let j=0;j<S;j++)I.push(b0+j,b1+j,b0+j+1,b0+j+1,b1+j,b1+j+1);b0=b1;
    if(i>4&&i<n-3&&i%4===1){const big=i%12===5,L=big?.031:.0125,r=big?.0052:.0026,g=i*2.4,D=[0,1,2].map(q=>x[q]*cos(g)+y[q]*sin(g)),R0=un([c[0],0,c[2]]);if(D[0]*R0[0]+D[2]*R0[2]>-.2){const A=un(D.map((v,q)=>v-t[q]*.45)),s=un(cr(t,D)),w=cr(A,s),z=p.length/3;for(let a=0;a<=3;a++)for(let j=0;j<=4;j++){const u=a/3,v=j/4*2*PI;add(c,[0,1,2].map(q=>D[q]*rad(e)*.8+A[q]*u*L-t[q]*u*u*L*.35+(s[q]*cos(v)+w[q]*sin(v))*r*(1-u)**.8),[v,e,u],1);if(a&&j){const k=z+a*5+j;I.push(k-6,k-1,k-5,k-5,k-1,k);}}}}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('off',new THREE.Float32BufferAttribute(m,3));geo.setAttribute('how',new THREE.Float32BufferAttribute(h,4));geo.setIndex(I);geo.computeBoundingSphere();
  const G=typeof shaders==='undefined'?null:shaders.uniforms,U={k:{value:0},tight:{value:0},clock:{value:0},haze:G?G.partHaze:{value:new THREE.Vector3(.7,.7,.75)},bounce:G?G.partBounce:{value:new THREE.Vector3(.5,.3,.18)},up:G?G.handUp:{value:new THREE.Vector3(0,1,0)}},mesh=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,
    vertexShader:`attribute vec3 off;attribute vec4 how;uniform float k,tight,clock;varying vec3 vn,vp;varying vec4 h;void main(){h=how;float on=smoothstep(how.y*.82,how.y*.82+.18,k*1.02),b=1.-fract(clock*1.35)*1.2,y=(how.y-b)/.11,sw=1.+.26*exp(-y*y);vec3 c=position;c.xz*=1.+(1.-tight)*1.1+.02*sin(clock*47.+how.y*9.)*tight;vec3 q=c+off*on*(how.w>.5?1.:sw);vn=normalMatrix*normalize(off);vec4 v=modelViewMatrix*vec4(q,1.);vp=v.xyz;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform float clock,k;uniform vec3 haze,bounce,up;varying vec3 vn,vp;varying vec4 h;float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
      void main(){if(h.y*.82>k*1.02)discard;vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;vec3 cs=vec3(cos(h.x),sin(h.x),0.);float f1=n3(vec3(cs.xy*1.6,h.y*24.)),f2=n3(vec3(cs.xy*3.4,h.y*70.)+7.),b=.6*f1+.4*f2;vec3 dx=dFdx(vp),dy=dFdy(vp),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);if(h.w<.5)n=normalize(abs(det)*n-.0016*sign(det)*(dFdx(b)*r1+dFdy(b)*r2)+n*1e-12);
        vec3 l=vec3(.12)+1.55*max(0.,dot(n,normalize(vec3(-.4,.8,.5))))+.75*mix(bounce,haze,dot(n,up)*.5+.5);vec3 a=mix(vec3(.024,.0085,.011),vec3(.115,.036,.040),smoothstep(.25,.8,b));if(h.w>.5)a=mix(vec3(.040,.026,.021),vec3(.24,.13,.065),smoothstep(.4,1.,h.z));
        float vn_=n3(vec3(cs.xy*2.2,h.y*30.)+3.),line=1.-smoothstep(.015,.085,abs(vn_-.5));vec3 c=a*l+(h.w>.5?vec3(0.):vec3(.060,.004,.024)*(.25+line)*(.8+.2*sin(clock*8.-h.y*14.)));gl_FragColor=vec4(pow(c,vec3(.62)),1.);}`}));
  mesh.frustumCulled=false;mesh.visible=false;let k=0,was=0,on=null,tight=0,tv=0,then=0;
  return {mesh,draw(arms,i,t,clock){
    const dt=max(0,min(.05,clock-then));then=clock;if(i>=0)was=i;k=i>=0?min(1,t/.16):max(0,k-dt*7);const a=i>=0?min(1,max(0,(t-.05)/.12)):0;tv+=((a-tight)*900-tv*34)*dt;tight=max(0,min(1.12,tight+tv*dt));const A=k>0&&arms&&arms.arms&&arms.arms[was];mesh.visible=!!A;if(!A)return;if(on!==A){on=A;A.axe.group.add(mesh);}
    U.k.value=k;U.tight.value=tight;U.clock.value=clock;}};
}
