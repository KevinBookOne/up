// The living map: one picture of the land by day and one by night, what grows and cracks, how far each dot is, and the giant's walk as a small film. All mixed here, dot by dot.
(()=>{'use strict';
const $=q=>document.querySelector(q),stage=$('#stage'),cv=$('#map'),ov=$('#air'),{sin,cos,PI,min,max,abs,hypot,pow,exp,floor,sqrt,atan2}=Math,TAU=2*PI,cl=x=>x<0?0:x>1?1:x,ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
const ask=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion: reduce)').matches||ask.has('calm');
// ---------- the eye (the same as in the painter's) ----------
const P22=22*PI/180,S=sin(P22),C=cos(P22),E=[0,120+7000*S,-4000+7000*C],F=1.32,HOR=.43,RING=1031,Rh=LAND.ring;
const see=(x,y,z)=>{const dy=y-E[1],dz=z-E[2],fw=-dz*C-dy*S,up=dy*C-dz*S;return [.5+F*(x-E[0])/fw,HOR-F*up/fw*16/9,fw];};
const high=u=>{const k=((u%1)+1)%1*240,i=floor(k),f=k-i;return Rh[i%240]*(1-f)+Rh[(i+1)%240]*f;},onRing=(u,r=RING)=>[r*sin(u*TAU),high(u),-4000-r*cos(u*TAU)];
const boxOf=u=>{const p=onRing(u),M=[p[0]-E[0],p[1]+475-E[1],p[2]-E[2]],fw=-M[2]*C-M[1]*S,up=M[1]*C-M[2]*S,fp=-(p[2]-E[2])*C-(p[1]-E[1])*S;return {p,cx:M[0]/fw,cy:up/fw,hw:330/fp,hh:545/fp};};
// ---------- state: how far each of the four changes has come ----------
const [CITY,TREE,TEMPLE]=[LAND.city,LAND.tree,LAND.temple].map(v=>v.split(',').map(Number));
const GAPS=LAND.gaps.map(g=>g.map(p=>see(...p).slice(0,2)).sort((a,b)=>a[0]-b[0]).flat().map(v=>v.toFixed(5)).join(','));
const KEYS=['giant','city','tree','flood'],beaten={},at={giant:0,city:0,tree:0,flood:0},LAST={giant:2600,city:3000,tree:3600,flood:3200};let final=0,u0=.655,u=u0,shake=0,lastStep=-1,hits=[],begun=performance.now();
// ---------- drawing ----------
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl){stage.classList.add('plain');window.MAP={set(){},ready:true};return;}
const VS='#version 300 es\nin vec2 p;out vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`#version 300 es
precision highp float;precision highp int;in vec2 q;out vec4 o;
uniform sampler2D day,night,more,deep,him;uniform vec4 ch;uniform float T,fin,lean,bend,still;uniform vec3 G;uniform vec4 B;uniform vec4 hit[4];uniform float ringH[24];uniform vec2 res;uniform vec4 fall;uniform vec3 cave;
const float S=${S.toFixed(6)},C=${C.toFixed(6)},F=1.32,HOR=.43;const vec3 E=vec3(0.,${E[1].toFixed(2)},${E[2].toFixed(2)});
const vec3 CITY=vec3(${LAND.city}),TREE=vec3(${LAND.tree}),TEMPLE=vec3(${LAND.temple}),SUN=normalize(vec3(-.80,.44,.44));
float h1(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float sq(float x){return x*x;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .55*vn(p)+.28*vn(p*2.1+7.)+.17*vn(p*4.3+3.);}
float far1(ivec2 i){i=clamp(i,ivec2(0),textureSize(deep,0)-1);vec3 a=texelFetch(deep,i,0).rgb*255.;return 4000.+floor(a.r+.5)*32.+floor(a.g/8.+.5);}
float far(vec2 u){vec2 s=vec2(textureSize(deep,0))*u-.5;ivec2 i=ivec2(floor(s));vec2 f=s-vec2(i);float a=far1(i),b=far1(i+ivec2(1,0)),c=far1(i+ivec2(0,1)),d=far1(i+1),m=min(min(a,b),min(c,d)),M=max(max(a,b),max(c,d));if(M-m<60.)return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);return f.x<.5?(f.y<.5?a:c):(f.y<.5?b:d);}
// 1 where the scene is further away than z (soft over a few dots)
float free_(vec2 u,float z,float w){vec2 s=vec2(textureSize(deep,0))*u-.5;ivec2 i=ivec2(floor(s));vec2 f=s-vec2(i);vec4 a=vec4(far1(i),far1(i+ivec2(1,0)),far1(i+ivec2(0,1)),far1(i+1));a=smoothstep(z-w,z+w,a);return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);}
vec3 ray(vec2 u){float X=(u.x-.5)/F,Y=(HOR-u.y)*.5625/F;return vec3(X,-S+Y*C,-C-Y*S);}
vec4 inBox(vec2 u,vec4 b){vec2 t=(u-b.xy)/b.zw;vec2 e=smoothstep(vec2(0.),vec2(.05),t)*smoothstep(vec2(1.),vec2(.95),t);return vec4(t,e.x*e.y,0.);}
vec3 piece(vec2 t,vec4 b){vec2 m=.5/vec2(textureSize(more,0));return texture(more,clamp(b.xy+t*b.zw,b.xy+m,b.xy+b.zw-m)).rgb;}
float ringAt(float a){float k=fract(a/6.2831853)*24.;int i=int(k);return mix(ringH[i%24],ringH[(i+1)%24],fract(k));}
// how deep a dot lies in the flood (soft over a few dots of the depth picture, so that its edge has no steps)
float under(vec2 u,float ry,float lev){vec2 s=vec2(textureSize(deep,0))*u-.5;ivec2 i=ivec2(floor(s));vec2 f=s-vec2(i);vec4 a=E.y+ry*vec4(far1(i),far1(i+ivec2(1,0)),far1(i+ivec2(0,1)),far1(i+1));a=smoothstep(lev+9.,lev-9.,a)*smoothstep(5.,12.,a);f=f*f*(3.-2.*f);return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);}
// many small bugs, all sizes and directions: how light each dot is, and their eyes
vec2 swarm(vec2 p,float t){float l=0.,e=0.;p+=26.*(vec2(vn(p/47.+vec2(t*.13,0.)),vn(p/47.+vec2(9.,t*.11)))-.5);for(int k=0;k<2;k++){mat2 m=k==0?mat2(.82,.57,-.57,.82):mat2(-.42,.91,-.91,-.42);vec2 g=m*p/(k==0?31.:22.)+float(k)*7.3+vec2(0.,t*(k==0?.16:-.12)),i=floor(g),f=fract(g)-.5;float h=h1(i),a=h*6.28+sin(t*(1.+h)+h*30.)*.9;f-=(vec2(h1(i+3.),h1(i+8.))-.5)*.5+.08*vec2(sin(t*2.1+h*40.),cos(t*1.7+h*60.));f*=1.+.9*h1(i+21.);float d=length(f),b=smoothstep(.24,.06,length(f-vec2(-.06,-.07)));
  float s=abs(fract((atan(f.y,f.x)+a)/2.0944)-.5),leg=smoothstep(.09,.03,(.5-s)*d*2.1)*smoothstep(.50,.34,d)*smoothstep(.10,.2,d);l=max(l,max(b*(.35+.65*h),leg*.30)*(k==0?1.:.6));if(h>.90)e=max(e,smoothstep(.15,.05,length(f-vec2(.02,.02)))*(.5+.5*sin(t*1.7+h*200.)));}return vec2(l,e);}
void main(){vec2 u=q;
  // the tower leans and shakes, the tree bends
  {float y=clamp((.450-u.y)/.29,0.,1.),w=smoothstep(.130,.180,u.x)*smoothstep(.285,.246,u.x);u.x-=lean*y*y*w;}
  {float y=clamp((.462-u.y)/.30,0.,1.),w=smoothstep(.66,.72,u.x)*smoothstep(.93,.89,u.x)*smoothstep(.10,.16,u.y);u.x-=bend*pow(y,1.6)*w;u.y+=abs(bend)*.35*y*y*w;}
  float z=far(u);vec3 r=ray(u),P=E+r*z;if(z>12100.){float k=-E.y/min(r.y,-.03);P=E+r*min(k,40000.);}
  float n0=fb(P.xz/170.),n1=vn(P.xz/46.);vec2 c2=P.xz-CITY.xz,t2=P.xz-TEMPLE.xz,r2=P.xz-TREE.xz;float cd=length(c2),td=length(t2),rd=length(r2),R=length(P.xz-vec2(0.,-4000.)),ang=atan(P.x,-4000.-P.z);
  // ---------- what the land looks like now ----------
  vec3 d=texture(day,u).rgb,n=texture(night,u).rgb;
  {vec4 b=inBox(u,vec4(${LAND.boxes.city}));if(b.z>0.&&ch.z>0.){float o=clamp((P.y-60.)/900.,0.,1.)*.78+.20*n1,k=smoothstep(0.,.07,ch.z*1.10-o-.02)*b.z;d=mix(d,piece(b.xy,vec4(${LAND.at.cityD})),k);n=mix(n,piece(b.xy,vec4(${LAND.at.cityN})),k);}}
  {vec4 b=inBox(u,vec4(${LAND.boxes.temple}));if(b.z>0.){float o=clamp((P.y-30.)/420.,0.,1.)*.70+.25*n1,k=smoothstep(0.,.07,ch.z*1.10-o-.02)*b.z,c=smoothstep(.45,.62,ch.x+.12*(n1-.5)+.05*(1.-u.y))*b.z;
    vec3 D0=d,N0=n,D1=piece(b.xy,vec4(${LAND.at.templeVD})),N1=piece(b.xy,vec4(${LAND.at.templeVN}));if(c>0.){D0=mix(D0,piece(b.xy,vec4(${LAND.at.templeCD})),c);N0=mix(N0,piece(b.xy,vec4(${LAND.at.templeCN})),c);D1=mix(D1,piece(b.xy,vec4(${LAND.at.templeVCD})),c);N1=mix(N1,piece(b.xy,vec4(${LAND.at.templeVCN})),c);}d=mix(D0,D1,k);n=mix(N0,N1,k);}}
  // the dark runs out from the tower over the land
  float front=pow(ch.y,1.7)*10500.-250.,dark=ch.y>=1.?1.:ch.y<=0.?0.:1.-smoothstep(front-500.,front+80.,cd+340.*(n0-.5)+(u.y<.3?(.3-u.y)*3000.:0.));
  vec3 c=mix(d,n,dark);float gd=ch.y>=1.?1.:ch.y<=0.?0.:1.-smoothstep(front-500.,front+80.,length(G.xz-CITY.xz));
  bool sea=P.y<4.;float land=smoothstep(2150.,1950.,R);
  // ---------- the flood ----------
  if(ch.w>0.){float door=length(P.xz-vec2(-290.,-2230.)),s=pow(ch.w,1.25)*4700.,here=1.-smoothstep(s-260.,s,door+500.*(n0-.5));
    float sw=smoothstep(2.20,2.40,abs(ang)+.25*(n0-.5)),lane=1.-smoothstep(70.,150.,abs(R-1031.)+90.*(n1-.5)),city=1.-smoothstep(430.,580.,length((c2+vec2(70.,-50.))*vec2(1.,.92))+130.*(n0-.5)),tr=1.-smoothstep(180.,330.,rd+160.*(n0-.5)),ton=smoothstep(.56,.63,fb(P.xz/420.+3.));
    float lev=-20.;lev=max(lev,sw*(74.+16.*n1));lev=max(lev,lane*(84.+14.*n1));lev=max(lev,city*(122.+34.*n1));lev=max(lev,tr*(112.+50.*n1+120.*smoothstep(.60,.75,vn(vec2(P.x/16.,P.y/120.)))));lev=max(lev,ton*86.*step(560.,R));lev*=smoothstep(2040.,1960.,R+60.*n1);
    float k=here*under(u,r.y,lev)*smoothstep(470.,560.,R);
    vec2 sw2=swarm(P.xz+vec2(0.,P.y*1.5),T);vec2 wq=P.xz+vec2(T*9.,-T*14.);float r0=fb(wq/vec2(120.,170.)),roll=clamp((fb((wq+vec2(-9.,12.))/vec2(120.,170.))-r0)*9.+.42,0.,1.);vec3 b=mix(vec3(.046,.038,.042),vec3(.014,.018,.030),dark)*(.5+1.0*roll)+sw2.x*mix(vec3(.50,.39,.30),vec3(.15,.21,.34),dark)*(.14+1.1*roll*roll)+pow(roll,3.)*mix(vec3(.13,.092,.066),vec3(.026,.046,.085),dark)+sw2.y*vec3(.20,.90,.52)*.8;
    b=mix(b,c*vec3(.35,.30,.30),.5*smoothstep(.95,.35,k));
    c=mix(c,b,k*.95);
    // living bridges over the city's gaps
    float br=0.;for(int i=0;i<4;i++){vec4 a=${GAPS.map((g,i)=>(i<3?`i==${i}?`:'')+`vec4(${g})`).join(':')};float t=(u.x-a.x)/(a.z-a.x);if(t>0.&&t<1.){float y=mix(a.y,a.w,t)+.022*t*(1.-t)*2.+.0007*sin(u.x*700.+T);float w=.0009+.0016*vn(vec2(u.x*620.+T*1.3,float(i)*9.))*vn(vec2(u.x*1500.-T*2.,float(i)))+.0009*pow(abs(t-.5)*2.,4.);br=max(br,(1.-smoothstep(w,w+.0009,abs(u.y-y)))*step(t,smoothstep(.55+.08*float(i),.85+.05*float(i),ch.w)*1.02));}}c=mix(c,vec3(.022,.024,.030)+.05*vn(u*vec2(1400.,900.)+T*2.)*(1.-dark),br*.96);}
  // ---------- his way: dashes, an arrow ----------
  {float a=ang;vec3 Q=P;for(int i=0;i<2;i++){float h=ringAt(a)+6.;Q=E+r*((h-E.y)/r.y);a=atan(Q.x,-4000.-Q.z);}float zq=(ringAt(a)+6.-E.y)/r.y,Rq=length(Q.xz-vec2(0.,-4000.)),e=abs(Rq-1031.),f=fract(a/6.2831853*40.+.25),w=fwidth(Rq)+.6;float dash=(1.-smoothstep(9.5-w*.5,9.5+w,e))*smoothstep(.16,.20,f)*smoothstep(.84,.80,f);
    float A=0.;for(int k=0;k<3;k++){float a0=k==0?1.72:k==1?3.95:5.62,s=(mod(a-a0+3.14159,6.2831853)-3.14159)*1031.;vec2 v=vec2(s,Rq-1031.);float m=abs(v.y)*1.15+v.x;A=max(A,(1.-smoothstep(13.-w,13.+w,abs(m-42.)))*step(abs(v.y),78.)*step(-80.,v.x));if(abs(s)<60.)dash*=step(v.x,-14.)*.0+1.;}
    float on=max(dash*.74,A*.95)*free_(u,zq-22.,16.);c=mix(c,mix(vec3(1.,.90,.68),vec3(.74,.84,1.),dark),on*mix(.86,.62,dark));}
  float he=0.;   // where he stands before the land
  // ---------- the giant ----------
  {vec3 k=P-(G+vec3(0.,475.,0.));vec3 Rs=normalize(vec3(SUN.z,0.,-SUN.x)),Us=cross(SUN,Rs);float back=-dot(k,SUN);vec2 t=vec2(dot(k,Rs)/660.+.5,.5-dot(k,Us)/1090.);if(back>-60.&&all(greaterThan(t,vec2(.01)))&&all(lessThan(t,vec2(.99)))&&P.y<700.){float w=.005+back*.000007,a=0.;for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)a+=texture(him,vec2((2.+clamp(t.x+float(i)*w,.004,.996))/3.,(1.+clamp(t.y+float(j)*w*.6,.004,.996))/2.)).g;a=smoothstep(.06,.94,a/25.);a*=1.-smoothstep(260.,1100.,back)*.62;float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*vec3(.43,.42,.50)+vec3(.030,.026,.040),a*(1.-dark)*(sea?.35:.78)*smoothstep(.10,.34,l));}
    float fd=length((P.xz-G.xz)*vec2(1.,1.2));c*=1.-.42*(1.-smoothstep(40.,170.,fd))*step(P.y,G.y+60.);}
  // dust from his steps
  for(int i=0;i<4;i++){vec4 h=hit[i];if(h.w<=0.)continue;float e=length(P.xz-h.xy),w=h.z*620.,k=exp(-sq((e-w)/(34.+h.z*60.)))*(1.-h.z)*(1.-smoothstep(40.,140.,P.y-60.))*step(6.,P.y),p=exp(-sq(e/(90.+h.z*120.)))*pow(1.-h.z,2.);c=mix(c,mix(vec3(.93,.80,.60),vec3(.30,.37,.50),dark),clamp((k*.55+p*.35)*h.w*(.5+n1),0.,.8));}
  {vec2 X=vec2((u.x-.5)/F,(HOR-u.y)*.5625/F),t=vec2((X.x-B.x)/B.z*.5+.5,.5-(X.y-B.y)/B.w*.5);if(all(greaterThan(t,vec2(.004)))&&all(lessThan(t,vec2(.996)))){float a=texture(him,vec2(t.x/3.,(1.+t.y)/2.)).g;a=smoothstep(.22,.80,a);if(a>.003){
      float zg=(G.z-E.z)/r.z,hh=E.y+r.y*zg-G.y,vis=free_(u,zg-105.,30.);vec2 px=vec2(1./720.,0.),py=vec2(0.,1./792.),d0=vec2(t.x/3.,t.y/2.),n0_=vec2((1.+t.x)/3.,t.y/2.);vec3 D=texture(him,d0).rgb,N=texture(him,n0_).rgb;D+=.45*(D-.25*(texture(him,d0+px).rgb+texture(him,d0-px).rgb+texture(him,d0+py).rgb+texture(him,d0-py).rgb))*smoothstep(.6,1.,a);N+=.45*(N-.25*(texture(him,n0_+px).rgb+texture(him,n0_-px).rgb+texture(him,n0_+py).rgb+texture(him,n0_-py).rgb))*smoothstep(.6,1.,a);vec3 V=texture(him,vec2((2.+t.x)/3.,t.y/2.)).rgb;
      float ga=smoothstep(.25,.75,texture(him,vec2((1.+t.x)/3.,(1.+t.y)/2.)).g)*smoothstep(0.,.08,ch.z*1.12-clamp(hh/1000.,0.,1.)*.75-.20*vn(t*vec2(14.,22.)));
      vec3 Vn=V*vec3(.20,.28,.36)+vec3(.0,.01,.03);N=N*1.22+vec3(.006,.010,.018);vec3 g=mix(mix(D,V,ga),mix(N,Vn,ga),gd);
      // the bugs come up his legs
      if(ch.w>.5){float rise=smoothstep(.5,1.,ch.w)*250.,q2=vn(vec2(t.x*26.+3.*vn(t*9.),t.y*5.+T*.10))*.75+.25*vn(t*vec2(60.,40.)+vec2(0.,T*.5)),k=smoothstep(0.,16.,rise*(.10+1.45*q2*q2+.35*q2)-max(hh,0.)+26.*(vn(t*vec2(90.,130.)+vec2(0.,T))-.5));vec2 w=swarm(vec2(t.x*660.,t.y*1090.+T*22.),T);g=mix(g,mix(vec3(.050,.043,.046),vec3(.012,.016,.026),gd)+w.x*mix(vec3(.34,.27,.22),vec3(.12,.16,.25),gd)+w.y*vec3(.22,.95,.55)*.85,k*.95);}
      // pairs of eyes, when the lamps are out
      if(gd>.5)for(int i=0;i<9;i++){float fi=float(i),ph=T*.22+fi*.37,k=floor(ph),f=fract(ph);vec2 e=vec2(.5+.20*(h1(vec2(k,fi))-.5)*2.,.20+.62*h1(vec2(fi,k+9.)));vec2 v=(t-e)*vec2(330.,545.);v.x=abs(v.x)-5.5;float s=smoothstep(3.6,1.6,length(v*vec2(1.,1.25)))*smoothstep(0.,.12,f)*smoothstep(1.,.85,f)*step(.06,abs(fract(f*3.1)-.5)+.0);g+=s*vec3(1.,.86,.35)*1.1*still;}
      he=a*vis;c=mix(c,g,he);}}}
  // ---------- the waterfall from its branch ----------
  {float y=(u.y-fall.y)/(fall.w-fall.y);if(y>0.&&y<1.1){float w=.0021+.0026*pow(min(y,1.),.7),x=(u.x-mix(fall.x,fall.z,y))/w;float l=vn(vec2(x*3.+9.,y*5.-T*1.5))*.6+vn(vec2(x*7.,y*11.-T*2.6))*.5;float a=smoothstep(.30,.75,l)*smoothstep(1.,.45,abs(x))*step(y,1.)*(.9-.25*y),m=exp(-sq((y-1.)/.10)-sq(x/3.2))*.40*(.7+.5*vn(vec2(x*2.,y*9.-T*.6)));c=mix(c,mix(vec3(1.,.95,.86),vec3(.42,.58,.80),dark),clamp(a*.80*free_(u,fall.z*0.+${see(1286,265,-3903)[2].toFixed(0)}.-50.,20.)+m,0.,.9));}}
  // ---------- light in the cave ----------
  {vec2 e=(u-cave.xy)*vec2(1.,.5625);float f=.90+.10*sin(T*5.1)*sin(T*2.3)*still;c+=vec3(1.,.52,.16)*(exp(-dot(e,e)*26000.)*(.10+.30*dark)*f+fin*f*(exp(-dot(e,e)*9000.)*.62+exp(-dot(e,e)*900.)*.20));}
  // ---------- sea, haze, stars, moon ----------
  vec3 c0=c;{float away=smoothstep(1900.,2500.,R+260.*(n0-.5)),m=fb(P.xz/vec2(1500.,800.)+vec2(T*.012,T*.004)),m2=fb(P.xz/vec2(620.,360.)+vec2(-T*.016,2.));float a=away*step(P.y,70.)*smoothstep(.44,.80,m*.62+m2*.42)*mix(.34,.20,smoothstep(.55,.95,u.y));c=mix(c,mix(mix(vec3(1.,.90,.74),vec3(.88,.87,.92),u.x),vec3(.30,.39,.56),dark),a);
    if(sea&&R>1980.){float w=pow(vn(P.xz/vec2(15.,34.)+vec2(T*.30,0.))*vn(P.xz/vec2(10.,23.)-vec2(0.,T*.22)),9.),pth=mix(smoothstep(.62,.0,abs(u.x-.02-.30*(1.-u.y))*1.9),.35*smoothstep(.25,.0,abs(u.x-.93)),dark);c+=w*pth*mix(vec3(1.,.84,.6),vec3(.45,.6,.9),dark)*2.2*smoothstep(11000.,6000.,z)*still;}
    vec2 M=vec2(.931,.078),e=(u-M)*vec2(1.,.5625);float md=length(e),disc=1.-smoothstep(.0168,.0176,md);
    if(disc>0.){vec2 v=e/.0172;float h=sqrt(max(0.,1.-dot(v,v))),sh=.98-.17*smoothstep(.36,.68,fb(v*1.2+11.3))-.10*fb(v*3.6+2.),edge=smoothstep(-.25,.75,dot(vec3(v.x,-v.y,h),normalize(vec3(-.45,.35,.8))));c=mix(c,mix(vec3(1.,.97,.90),vec3(.90,.95,1.)*1.06,dark)*sh*mix(.80,1.,edge),disc*mix(.62,1.,dark));}
    c+=dark*vec3(.55,.68,.95)*(exp(-md*52.)*.42+exp(-md*15.)*.10)*(1.-disc);
    if(dark>0.){float gl=exp(-sq((u.x-M.x)/(.014+.05*abs(u.y-.1))))*smoothstep(.13,.20,u.y)*smoothstep(.62,.25,u.y)*away;c+=dark*gl*vec3(.55,.68,.95)*(.10+.75*pow(vn(P.xz/vec2(60.,90.)+vec2(0.,T*.25)),3.));
      vec2 g=u*vec2(190.,107.),id=floor(g),f=fract(g)-.5;float s=h1(id),t=smoothstep(.30,.02,u.y);vec2 w=(vec2(h1(id+5.),h1(id+9.))-.5)*.7;c+=dark*t*(1.-disc)*step(.90,s)*smoothstep(.11*(s-.55)*2.2,0.,length(f-w))*(.65+.35*sin(T*(1.+s)+s*90.)*still)*vec3(.85,.92,1.)*smoothstep(8600.,9800.,z);}}
  c=mix(c,c0,he*(1.-.10*smoothstep(4200.,7800.,z)));
  c*=1.-.20*smoothstep(.55,1.05,length((u-.5)*vec2(1.05,.95))*1.35);
  o=vec4(c+(h1(gl_FragCoord.xy)-.5)/255.,1.);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x;},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(pr));stage.classList.add('plain');return;}gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U={};for(let i=0,n=gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(pr,i).name;U[a.replace('[0]','')]=gl.getUniformLocation(pr,a);}
const tex=(unit,name,near)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,near?gl.NEAREST:gl.LINEAR],[gl.TEXTURE_MIN_FILTER,near===0?gl.LINEAR_MIPMAP_LINEAR:near?gl.NEAREST:gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.uniform1i(U[name],unit);return {put:i=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);if(near===0)gl.generateMipmap(gl.TEXTURE_2D);}};};
const X={day:tex(0,'day',0),night:tex(1,'night',0),more:tex(2,'more'),deep:tex(3,'deep',1),him:tex(4,'him')};
const picture=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s;});
const fl=see(...LAND.water.top),ff=see(...LAND.water.foot),cave=see(12,110,-3540);gl.uniform4f(U.fall,fl[0],fl[1],ff[0],ff[1]);gl.uniform3f(U.cave,cave[0],cave[1],cave[2]);gl.uniform1fv(U.ringH,[...Array(24).keys()].map(i=>Rh[i*10]));gl.uniform1f(U.still,calm?0:1);
// ---------- small things in the air: seeds, falling stones, lights on the trails ----------
const ax=ov.getContext('2d'),dot=(r,g,b)=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),G=x.createRadialGradient(16,16,0,16,16,16);G.addColorStop(0,`rgba(255,255,245,1)`);G.addColorStop(.18,`rgba(${r},${g},${b},.9)`);G.addColorStop(.5,`rgba(${r},${g},${b},.22)`);G.addColorStop(1,`rgba(${r},${g},${b},0)`);x.fillStyle=G;x.fillRect(0,0,32,32);return c;},D={seed:dot(190,255,130),warm:dot(255,170,70),crumb:dot(214,190,150)};
let rs=7;const rnd=(a=0,b=1)=>{rs=rs*16807%2147483647;return a+(b-a)*rs/2147483647;};
const seeds=[...Array(170).keys()].map(i=>{const a=see(TREE[0]+rnd(-230,230),rnd(620,900),TREE[2]+rnd(-60,60)),k=i%3,to=k===0?see(CITY[0]+rnd(-120,120),rnd(80,820),CITY[2]+rnd(0,200)):k===1?see(TEMPLE[0]+rnd(-200,200),rnd(60,380),TEMPLE[2]+rnd(0,160)):null;return {a,to,o:rnd(0,.30),l:rnd(.44,.62),h:rnd(.05,.17),s:rnd(.5,1.25),p:rnd(0,9),x:rnd(-.5,.5),y:rnd(.05,.95)};});
const trails=Object.values(LAND.trails).map(t=>t.map(p=>see(p[0],p[1]+10,p[2])));let crumbs=[];
function crumble(power){if(calm)return;const put=(x,y,w,n)=>{for(let i=0;i<n;i++)crumbs.push({x:x+rnd(-w,w),y:y+rnd(-.01,.01),vx:rnd(-.006,.006),vy:rnd(0,.02),t:0,l:rnd(.7,1.5),s:rnd(.35,.9)});};put(.206,.25,.016,10*power|0);put(.435,.62,.045,9*power|0);put(.787,.25,.07,6*power|0);}
function air(t,dt){const W=ov.width,H=ov.height;ax.clearRect(0,0,W,H);ax.globalCompositeOperation='lighter';const k=at.tree,b=boxOf(u),put=(i,x,y,r,a)=>{if(a<=.01)return;ax.globalAlpha=min(1,a);ax.drawImage(i,x*W-r,y*H-r,r*2,r*2);};
  if(k>0&&k<1&&beaten.tree)for(const s of seeds){const q=(k-s.o)/s.l;if(q<=0||q>=1)continue;const to=s.to||[.5+F*(b.cx+s.x*b.hw),HOR-F*(b.cy-(s.y*2-1)*b.hh*.8)*16/9],e=q*q*(3-2*q),x=s.a[0]+(to[0]-s.a[0])*e+.004*sin(q*9+s.p),y=s.a[1]+(to[1]-s.a[1])*e-s.h*4*q*(1-q)+.006*sin(q*13+s.p),f=min(1,q*8)*min(1,(1-q)*9);put(D.seed,x,y,W/2560*(9+9*s.s),f);for(let j=1;j<5;j++){const q2=max(0,q-.012*j),e2=q2*q2*(3-2*q2);put(D.seed,s.a[0]+(to[0]-s.a[0])*e2+.004*sin(q2*9+s.p),s.a[1]+(to[1]-s.a[1])*e2-s.h*4*q2*(1-q2)+.006*sin(q2*13+s.p),W/2560*(7+6*s.s)*(1-j*.15),f*.30*(1-j*.2));}}
  // afterwards some of them stay in the air
  if(k>=1&&!calm)for(let i=0;i<26;i++){const s=seeds[i],p=t*.012*(.6+s.s*.5)+s.p;put(D.seed,.14+.72*((s.p*.37+p*.35)%1),.16+.5*((i*.137)%1)+.02*sin(p*7+i),W/2560*(4+4*s.s),.35+.25*sin(t*1.3+i));}
  if(final>0)for(const [i,l] of trails.entries())for(let j=0;j<9;j++){const q=1-((t*.055+j/9+i*.31)%1),n=q*(l.length-1),m=min(l.length-2,floor(n)),f=n-m,x=l[m][0]+(l[m+1][0]-l[m][0])*f,y=l[m][1]+(l[m+1][1]-l[m][1])*f;put(D.warm,x,y,W/2560*13,final*min(1,(1-q)*6)*min(1,q*9)*.95);put(D.warm,x,y,W/2560*34,final*.16);}
  ax.globalCompositeOperation='source-over';crumbs=crumbs.filter(c=>c.t<c.l);for(const c of crumbs){c.t+=dt;c.vy+=.11*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;put(D.crumb,c.x,c.y,W/2560*(3+4*c.s),(1-c.t/c.l)*.9);}ax.globalAlpha=1;}
// ---------- his film ----------
const film=document.createElement('video');film.muted=true;film.loop=true;film.playsInline=true;film.preload='auto';let fresh=false,have=false;const NF=WALK.frames,FPS=WALK.fps;
const takeFrame=time=>{const i=floor(time*FPS+.25);u=(i%NF)/NF;X.him.put(film);have=true;const s=floor(u*20-.02);if(s!==lastStep){if(lastStep>=0&&!calm&&at.giant>.3){stepDown(s);}lastStep=s;}};
function stepDown(s){const p=onRing((s+.55)/20,RING+(s%2?50:-50));hits.unshift({x:p[0],z:p[2],t:0,w:beaten.giant?1:.5});hits.length=min(hits.length,4);shake=1;crumble(1);}
const watch=()=>{if(film.requestVideoFrameCallback){const f=(n,m)=>{takeFrame(m.mediaTime);fresh=true;film.requestVideoFrameCallback(f);};film.requestVideoFrameCallback(f);}else watch.old=true;};
// ---------- every picture ----------
let last=0,need=true,size=[0,0];
function fit(){const r=cv.getBoundingClientRect(),k=min(devicePixelRatio||1,2),w=min(2560,Math.round(r.width*k)),h=Math.round(w*9/16);if(size[0]!==w||size[1]!==h){size=[w,h];cv.width=ov.width=w;cv.height=ov.height=h;gl.viewport(0,0,w,h);need=true;}}
function step(now){const t=(now-begun)/1000,dt=min(.05,(now-last)/1000||.016);last=now;if(watch.old&&film.readyState>1)takeFrame(film.currentTime);
  for(const k of KEYS){const to=beaten[k]?1:0;if(at[k]!==to){need=true;at[k]=calm?to:to?min(1,at[k]+dt*1000/LAST[k]):max(0,at[k]-dt*1.4);}}
  const all=KEYS.every(k=>beaten[k]&&at[k]>=1)?1:0;if(final!==all){need=true;final=calm?all:all?min(1,final+dt/1.6):max(0,final-dt*2);}
  if(calm&&!need){requestAnimationFrame(step);return;}need=false;
  shake*=exp(-dt*2.1);for(const h of hits)h.t+=dt/1.5;hits=hits.filter(h=>h.t<1);
  const g=ease(0,.5,at.giant),p=onRing(u),near=(q,w)=>exp(-pow(hypot(p[0]-q[0],p[2]-q[2])/w,2)),sc=.35+.9*near(CITY,900),st=.3+.8*near(TREE,1000);
  const lean=g*(.0092+shake*sc*.0035*sin(t*31)),bend=(calm?0:.0007*sin(t*.55))+g*(-.0105-.018*near(TREE,760)+shake*st*.006*sin(t*9)+(calm?0:.0016*sin(t*.9)));
  const b=boxOf(u);gl.uniform4f(U.B,b.cx,b.cy,b.hw,b.hh);gl.uniform3f(U.G,p[0],p[1],p[2]);gl.uniform4f(U.ch,at.giant,at.city,at.tree<.34?0:(at.tree-.34)/.66,at.flood);gl.uniform1f(U.T,calm?3:t%3600);gl.uniform1f(U.fin,final);gl.uniform1f(U.lean,lean);gl.uniform1f(U.bend,bend);
  const H=new Float32Array(16);hits.forEach((h,i)=>H.set([h.x,h.z,h.t,h.w],i*4));gl.uniform4fv(U.hit,H);gl.drawArrays(gl.TRIANGLES,0,3);air(t,dt);MAP.frames++;requestAnimationFrame(step);}
const MAP=window.MAP={frames:0,ready:false,at,beaten,film,
  set(k,on,now){if(!!beaten[k]===!!on)return;beaten[k]=!!on;need=true;if(now)at[k]=on?1:0;if(on&&k==='giant'&&!now&&!calm)stepDown(max(0,lastStep));},
  // for the pictures: everything at once, he stands at v (0..1 of his round)
  async pose(v){if(v!=null){film.pause();film.currentTime=(Math.round(v*NF)+.4)/FPS;await new Promise(r=>film.addEventListener('seeked',r,{once:true}));takeFrame(film.currentTime);need=true;}},finish(){final=KEYS.every(k=>beaten[k])?1:0;hits=[];shake=0;crumbs=[];need=true;}};
(async()=>{const bin=atob(WALK.data),a=new Uint8Array(bin.length);for(let i=0;i<a.length;i++)a[i]=bin.charCodeAt(i);film.src=URL.createObjectURL(new Blob([a],{type:WALK.type}));WALK.data=null;
  const [d,n,m,z]=await Promise.all([LAND.day,LAND.night,LAND.more,LAND.deep].map(picture));X.day.put(d);X.night.put(n);X.more.put(m);X.deep.put(z);
  await new Promise(r=>{if(film.readyState>1)r();else{film.addEventListener('loadeddata',r,{once:true});film.load();}});watch();film.currentTime=u0*NF/FPS;await new Promise(r=>film.addEventListener('seeked',r,{once:true}));takeFrame(film.currentTime);if(!calm&&!ask.has('still'))film.play().catch(()=>{});
  fit();addEventListener('resize',fit);new ResizeObserver(fit).observe(cv);requestAnimationFrame(t=>{last=t;step(t);stage.classList.add('on');MAP.ready=true;});})().catch(e=>{console.error(e);stage.classList.add('plain');});
})();
