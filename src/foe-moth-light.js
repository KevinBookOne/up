'use strict';
// THE MOTH'S FUR, IRON AND WINGS (foe-moth-look.js), as text for the graphics card. ENV: what the place gives: SUNC, SKYC, DARK, sun, light(n, open, sun), sunny(n), finish(c): on the great giant his world's own, on the small leg its own sun.
// Nothing on it shines by itself. Its hair is its skin again and again, each time a little farther out; its wings are painted (mothForm.paint, assets/foe-moth-paint.js), thin: the sun comes through, and lies on them like on old silk.
const mothGlsl=(()=>{
  const BONES=typeof mothForm!=='undefined'?mothForm.BONES:29;
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/6.;}
    #define SUNC sunCol
    #define SKYC skyCol
    #define DARK night
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}`;
  const LEG=`varying vec3 vF,vW;const vec3 sun=vec3(.5013,.6016,-.6217);uniform float seen;const vec3 SUNC=vec3(1.30,1.08,.76),SKYC=vec3(.27,.33,.40);const float DARK=0.;
    float sunny(vec3 n){return seen;}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.19,.16,.115),SKYC,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}`;
  // How a wing bends (mothMoves.bent: the same words). b: [its tip, its hind edge, how far it is drawn together, how crumpled].
  const BEND=`vec3 bend(vec2 p,vec4 b,float hind){float Y=hind>.5?mix(-.02,p.y,b.z):p.y,l=p.x*(hind>.5?-.05:.36)+.05-Y;return vec3(p.x,Y,b.x*p.x*p.x+b.y*p.x*max(0.,l)*1.6+.055*sin(clamp(l*4.,0.,1.)*3.1416)*(1.-.6*p.x)+b.w*(sin(p.x*9.+p.y*13.)*.045+sin(p.x*17.-p.y*21.+1.)*.022)*p.x*3.);}`;
  const COMMON=`precision highp sampler3D;uniform sampler3D noiseMap;uniform sampler2D selfMap;uniform mat4 selfMat;uniform float time;
    vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}
    float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
    // Its own shadow on itself.
    float own(vec3 n,float soft){vec3 s=(selfMat*vec4(vF,1.)).xyz;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,b=.0022+.0045*(1.-abs(dot(n,sun)));for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*soft,w=t+float(i)*2.39996;a+=step(s.z-b,texture2D(selfMap,s.xy+vec2(cos(w),sin(w))*r).r);}return a/6.;}`;
  // ---------- body: fur, helmet, eyes, legs ----------
  // (COAT: the hair: layer after layer, gl_InstanceID; blow: which way the air lays it, in its own ways.)
  const VERT=`attribute vec3 bone;attribute vec4 q,hair;uniform mat4 B[${BONES}],here;uniform float layer,thick;uniform vec3 blow;varying vec3 vF,vW,vN,vP,vD;varying vec4 vQ;varying float vL,vH,vB;
    void main(){mat4 b=B[int(bone.x+.5)]*(1.-bone.z)+B[int(bone.y+.5)]*bone.z;vec3 p=position;vP=position;vQ=q;vB=bone.x;vH=q.w<.5?hair.w:0.;vL=0.;if(q.w>5.5)vL=q.y;
      #ifdef COAT
      vL=(float(gl_InstanceID)+layer+1.)/thick;
      #endif
      vec4 a=b*vec4(p,1.);vec3 n=mat3(b)*normal,d=mat3(b)*hair.xyz;
      if(q.w>5.5)a.xyz+=blow*q.y*q.y*hair.w*1.25;
      #ifdef COAT
      a.xyz+=(n*vL*.62+d*(.30*vL+.62*vL*vL)+(blow-n*min(0.,dot(blow,n)))*vL*vL)*hair.w;
      #endif
      vec4 f=modelMatrix*a;vF=f.xyz;vW=(here*f).xyz;mat3 r=mat3(here)*mat3(modelMatrix);vN=r*n;vD=q.w<.5||q.w>5.5?r*d:hair.xyz;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const SHADE=`attribute vec3 bone;uniform mat4 B[${BONES}];void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*((B[int(bone.x+.5)]*(1.-bone.z)+B[int(bone.y+.5)]*bone.z)*vec4(position,1.));}`;
  const FRAG=env=>`${env}
    varying vec3 vN,vP,vD;varying vec4 vQ;varying float vL,vH,vB;uniform float dusty,hurt,thick;${COMMON}
    // What its fur is coloured like, there: breast grey with two dark straps, a pale ruff; hind body in dull rust with dark rings; legs dark with pale rings.
    vec3 fur(vec4 g1,vec4 g2){vec3 P=vP,pale=vec3(.275,.232,.176),grey=vec3(.150,.122,.093),dark=vec3(.046,.036,.029),rust=vec3(.142,.092,.057),c;int b=int(vB+.5);
      if(b==0){float s=abs(P.x);c=mix(grey,pale,smoothstep(.45,.62,g1.a)*.45);float strap=smoothstep(.022,.008,abs(s-.052-.10*max(0.,P.y))+.018*(g2.a-.5))*step(0.,P.z);c=mix(c,dark,strap*.75*smoothstep(-.16,-.08,P.y));c=mix(c,pale*1.08,smoothstep(.105,.165,P.y+.03*(g2.a-.5))*.85);c=mix(c,grey*.75,smoothstep(.0,-.08,P.z)*.4);}
      else if(b==1)c=mix(pale,grey,.35+.5*g2.a);
      else if(b<7){float y=(-P.y-.115)/.118,f=fract(y);c=mix(grey*1.05,rust,smoothstep(.30,.62,g1.a+.25*abs(P.x)/.1));c=mix(c,dark,smoothstep(.45,.86,f+.22*(g2.a-.5))*(1.-smoothstep(.90,1.,f))*.80);c=mix(c,pale*.9,smoothstep(.10,.0,f)*.5);c=mix(c,dark*1.4,smoothstep(4.1,4.8,y)*.6);c=mix(c,grey*.8,smoothstep(.0,-.09,P.z)*.5);}
      else c=mix(dark*1.9,grey*1.15,smoothstep(.45,.65,fract(P.y*9.+.3*g2.a)));
      return c*(.78+.44*g2.a)*(1.-.45*hurt*smoothstep(.45,.6,g1.a));}
    void main(){int s=int(vQ.w+.5);vec3 n=normalize(vN),to=normalize(cameraPosition-vW),P=vP;float away=distance(vW,cameraPosition),fine=1.-smoothstep(3.,11.,away),open=vQ.z;if(dot(n,to)<0.&&(s==4||s==6))n=-n;
      vec4 g1=G(P+3.1,.150),g2=G(P.zxy+1.7,.048);
      if(s==0||s==6){   // fur (6: a lock of long hair)
        vec3 lie=normalize(vD+1e-5);float w=vL,h=1.;
        #ifdef COAT
        if(vH<.004)discard;
        {vec3 px=fwidth(P);float size=max(.0026,exp2(ceil(log2(max(.0026,max(px.x,max(px.y,px.z))*1.15)/.0026)))*.0026);vec3 c=P/size,i=floor(c);h=h3(i);vec3 o=fract(c)-.5+.35*(vec3(h3(i+7.),h3(i+13.),h3(i+29.))-.5);float tuft=.62+.76*(g2.a-.12),len=(.45+.75*h)*tuft;if(vL>len)discard;w=vL/len;float r=.60*(1.-.72*w*w);if(length(o)>r)discard;}
        #else
        w=.12;if(s==6){w=vL;float x=(vQ.x*.5+.5)*5.,i=floor(x);h=h3(vec3(i,floor(vP.yz*90.)));if(abs(fract(x)-.5)>.5-.30*w*w||w>.62+.45*h)discard;w=.25+.75*w;}
        #endif
        vec3 c=fur(g1,g2)*mix(.30,1.16,w*w*.35+w*.65)*(.72+.56*h);c=mix(c,vec3(.41,.36,.28)*(.8+.4*h),dusty*smoothstep(.1,.9,n.y+.3*(g1.a-.5))*w*.55);
        float k=sunny(n)*own(n,.010),o1=open*mix(.38,1.,w);vec3 nl=normalize(n+lie*.18+g2.xyz*.25);
        float tl=dot(lie,sun),sh=sqrt(max(0.,1.-tl*tl)),tv=dot(lie,to),sv=sqrt(max(0.,1.-tv*tv)),sp=pow(max(0.,sh*sv-tl*tv),14.);
        vec3 l=c*light(nl,o1,k*mix(.45,1.,w))+c*SUNC*k*(.22*sh*w+.55*sp*w)*step(-.25,dot(n,sun));
        // (The sun behind it: a bright edge.)
        l+=mix(c,vec3(.5,.42,.30),.4)*SUNC*sunny(n)*pow(1.-max(0.,dot(n,to)),2.5)*pow(max(0.,-dot(to,sun)*.6+.4),2.)*w*.75;gl_FragColor=vec4(finish(l),1.);return;}
      #ifdef COAT
      discard;
      #endif
      vec3 nl=n,c,glow=vec3(0.),tint=vec3(.6);float gloss=.1,rough=.6;vec4 g3=G(P+5.,.016),g4=mix(vec4(0.,0.,0.,.5),G(P.yzx,.0062),fine);
      if(s==1||s==5){   // the helmet: old iron, brown and grey, worn bare where it was held and struck; split on its left side
        float a=vQ.x,h=vQ.y;bool plate=h>-.02;float band=vD.x;
        if(plate){float u=a+1.18,v=h-.50,jag=.10*(g2.a-.5)+.07*(g3.a-.5),e=length(vec2(u*.95,v*1.7))-.135-jag*1.1,cr=abs(u*.35+v*.9+.10*sin(v*17.)+.12*(g2.a-.5))-.016*smoothstep(.62,.10,abs(u-.25)*1.1+abs(v)*.5);if(min(e,band>.6?1.:cr)<0.)discard;band=max(band,smoothstep(.05,.0,min(e,cr))*.9);}
        float run=G(vec3(P.x*2.6,P.y*2.6,P.z*.5),.06).a,rm=g1.a*.34+g2.a*.28+run*.30+(g3.a-.5)*.42+(g4.a-.5)*.25-.10*step(1.5,band)+.05*(1.-band),rust=smoothstep(.33,.50,rm+.16*(g3.a-.5));
        vec3 iron=mix(vec3(.040,.039,.038),vec3(.135,.132,.124),clamp(.45+.9*(g2.a-.5)+.9*(g4.a-.5)+.4*(g3.a-.5),0.,1.)),R=mix(vec3(.030,.015,.010),vec3(.115,.054,.028),clamp(g3.a*1.0+g4.a*.8-.42+.5*(g2.a-.5),0.,1.));R=mix(R,vec3(.175,.092,.046),smoothstep(.56,.68,g3.a*.5+g4.a*.5)*.55);
        c=mix(iron,R,rust*.92);float edge=smoothstep(.55,.95,band)*(1.-step(1.6,band)),worn=clamp(edge*(.35+.9*(g3.a-.35))+smoothstep(.64,.70,g2.a*.6+g4.a*.4)*.5,0.,1.)*(1.-.5*rust);c=mix(c,vec3(.33,.325,.30)*(.6+.8*g4.a),worn*.65);
        // (Dark in the corners beside the bands and round the rivets; dust and a little moss on its top.)
        c*=1.-.55*smoothstep(.02,.30,band)*(1.-smoothstep(.30,.75,band));c=mix(c,vec3(.36,.31,.235),dusty*smoothstep(.35,.95,n.y)*.45*smoothstep(.35,.6,g1.a+.2*(g3.a-.5)));c=mix(c,vec3(.050,.058,.022)*(.6+.9*g3.a),smoothstep(.60,.68,g1.a*.6+g2.a*.4)*.6);
        gloss=mix(.34,.04,rust)+.22*worn;rough=mix(.46,.9,rust);tint=vec3(.60,.60,.58);nl=normalize(n-g2.xyz*.14-g3.xyz*(.16+.20*rust)-g4.xyz*(.10+.28*rust));if(s==5){c*=.35;gloss*=.2;}}
      else if(s==2){   // its eyes: great, black and brown, of many small ones; deep in them a dull ring that looks at you
        vec2 w=vQ.xy*vec2(74.,58.);w.x+=.5*mod(floor(w.y),2.);vec2 f=fract(w)-.5;float cell=smoothstep(.5,.28,length(f))*fine;float look=max(0.,dot(n,to));c=mix(vec3(.008,.006,.005),vec3(.040,.022,.012),smoothstep(.55,.98,look)*(.6+.5*g1.a))*(.55+.75*cell);c=mix(c,vec3(.004),smoothstep(.93,.985,look));gloss=.42;rough=.13;tint=vec3(.55,.52,.50);nl=normalize(n+vec3(f*.16*fine,0.).xzy);}
      else if(s==3){c=mix(vec3(.022,.016,.013),vec3(.090,.060,.040),g2.a*.8+g3.a*.3-.1);c=mix(c,vec3(.22,.18,.13),dusty*.35*smoothstep(.45,.65,g3.a));gloss=.55;rough=.35;nl=normalize(n-g3.xyz*.15);tint=vec3(.6,.55,.5);}
      else if(s==4){   // a feeler's comb: thin teeth on a stalk
        float x=vQ.x,y=vQ.y,row=y*46.-abs(x)*2.2,px=fwidth(row),tooth=smoothstep(.30+px*.6,.30-px*.6,abs(fract(row)-.5)),keep=mix(tooth,.52,smoothstep(.35,.9,px)),worn=step(.12,h3(vec3(floor(row),sign(x)*3.,1.)))+step(abs(x),.45);if(keep*min(1.,worn)*(1.-smoothstep(.93,1.,abs(x)+.12*(h3(vec3(floor(row),x>0.?1.:2.,5.))-.5)))<fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*.9+.05)discard;
        c=mix(vec3(.105,.066,.036),vec3(.260,.190,.115),abs(x));gloss=.08;float k=sunny(n)*own(n,.004);gl_FragColor=vec4(finish(c*(light(n,1.,k)*.6+light(-n,1.,k)*.45)),1.);return;}
      if(dot(nl,to)<.03)nl=normalize(nl+to*(.05-dot(nl,to)));
      float k=sunny(n)*own(n,.006),nv=max(0.,dot(nl,to)),fz=pow(1.-nv,5.),e=2./(rough*rough+.02);vec3 r=reflect(-to,nl),hv=normalize(sun+to);
      vec3 l=c*light(nl,open*(s==5?.25:1.),k)+gloss*(mix(vec3(.10,.09,.07),SKYC,smoothstep(-.35,.5,r.y))*mix(tint*.30,vec3(.7),fz)*open*.75+tint*SUNC*k*pow(max(0.,dot(nl,hv)),e*2.)*(.10+.045*e));
      gl_FragColor=vec4(finish(l+glow),1.);}`;
  // ---------- wings ----------
  // V: how each is bent; only: 0 both sides, 1 or -1: that side alone (one that has come off), 2 or -2: all but that one, of which a stump is left.
  const WVERT=`attribute vec4 w;uniform mat4 W[4],here;uniform vec4 V[4];uniform float only;varying vec3 vF,vW,vN,vX,vY;varying vec4 vw;varying vec2 vp;${BEND}
    void main(){int g=int(w.x+.5);float hind=w.x>1.5?1.:0.,side=mod(w.x+.1,2.)<1.?1.:-1.;vec4 b=V[g];vec2 p=position.xy;vec3 a=bend(p,b,hind),x=normalize(bend(p+vec2(.01,0.),b,hind)-a),y=normalize(bend(p+vec2(0.,.01),b,hind)-a),n=normalize(cross(x,y));a+=n*position.z+(hind>.5?vec3(0.,0.,-.006):vec3(0.));
      if((only==1.||only==-1.)&&side!=only)a*=0.;mat4 m=modelMatrix*W[g];vec4 f=m*vec4(a,1.);vF=f.xyz;vW=(here*f).xyz;mat3 r=mat3(here)*mat3(m);vN=r*(x*normal.x+y*normal.y+n*normal.z);vX=r*x;vY=r*y;vw=w;vp=p;gl_Position=projectionMatrix*viewMatrix*f;}`;
  // (Is there skin? holes: [wing, x, y, how large] where bullets went through; rag: how torn, right and left; stump: how much of a lost one is left.)
  const SKIN=`uniform sampler2D paintA,paintB;uniform vec4 holes[4];uniform vec2 rag;uniform float only;
    float skin(vec4 w,vec2 p,float n1,float n2){float side=mod(w.x+.1,2.)<1.?1.:-1.,hind=w.x>1.5?1.:0.;vec4 b=texture2D(paintB,w.yz);float s=side>0.?b.g:b.b,u=p.x/(hind>.5?.64:.98);
      float r=side>0.?rag.x:rag.y;if(r>0.){float t=abs(fract(p.y*5.5-p.x*2.1+n1*.7+hind*.37)-.5)*2.;s=min(s,smoothstep(-.02,.02,(1.-u)*1.05+t*.55*(1.-r*.35)-r*.62*(.55+.9*n1)-.06*(n2-.5)));}
      for(int i=0;i<4;i++){vec4 h=holes[i];if(h.w>0.&&abs(h.x-w.x)<.5)s=min(s,smoothstep(-.004,.004,length((p-h.yz)*vec2(.8,1.15))-h.w*(.65+.8*n1)));}
      if((only==2.||only==-2.)&&side==sign(only))s=min(s,smoothstep(-.02,.02,.13+.16*n1*n1+.05*(n2-.5)-u));
      if(only==1.||only==-1.)s=min(s,smoothstep(-.02,.02,u-.06-.12*n1));return s;}`;
  const WFRAG=env=>`${env}
    varying vec3 vN,vX,vY;varying vec4 vw;varying vec2 vp;uniform float dusty;${COMMON}${SKIN}
    void main(){float away=distance(vW,cameraPosition),fine=1.-smoothstep(1.5,7.,away);vec3 P=vec3(vp,vw.x*.7);vec4 g1=G(P,.11),g2=G(P,.030);
      if(skin(vw,vp,g1.a,g2.a)<.5)discard;
      vec3 n=normalize(vN),to=normalize(cameraPosition-vW);float side=mod(vw.x+.1,2.)<1.?1.:-1.,top=dot(n,to)*side>0.?1.:0.;/* (a mirror turns the way out round) */vec3 nd=n;if(dot(n,to)<0.)n=-n;
      vec4 A=texture2D(paintA,vw.yz);float e=1./1024.;float h0=texture2D(paintB,vw.yz).r,hx=texture2D(paintB,vw.yz+vec2(e*1.5,0.)).r-h0,hy=texture2D(paintB,vw.yz+vec2(0.,e*1.5)).r-h0;
      vec3 c=A.rgb*A.rgb;float thick=h0;
      // Its scales, row on row: seen from near; each lies a little differently.
      vec2 q=vp*vec2(640.,520.);q.x+=.5*mod(floor(q.y),2.);vec2 i=floor(q),f=fract(q);float d=h3(vec3(i,vw.x)),gap=smoothstep(.0,.28,f.y)*smoothstep(.0,.16,min(f.x,1.-f.x)),px=fwidth(q.y),near=1.-smoothstep(.35,1.1,px);c*=mix(1.,(.70+.60*d)*(.72+.34*gap),near);
      c=top>.5?c:mix(c,vec3(dot(c,vec3(.4,.4,.2)))*vec3(1.20,1.08,.90)+.018,.62);if(vw.w>.5){c=mix(c,vec3(.060,.045,.034),.55);thick=1.;}
      c=mix(c,vec3(.36,.315,.24),dusty*top*.30*smoothstep(.40,.65,g1.a*.6+g2.a*.4));
      float grain=dot(vec2(hx,hy),vec2(1.));n=normalize(n-(normalize(vX)*hx+normalize(vY)*hy)*1.1*(top>.5?1.:-1.)+(g2.xyz*.10+(d-.5)*.16*near*normalize(vX)));if(dot(n,to)<.03)n=normalize(n+to*(.05-dot(n,to)));
      float lit=sunny(n),k=lit*own(n,.0055),kb=lit*mix(own(-n,.0055),1.,.25),nv=max(0.,dot(n,to));
      vec3 l=c*light(n,1.,k);
      // The sun behind it: it comes through, warm, most where it is worn thin; ribs stay dark.
      vec3 through=exp(-(thick*1.45+.10)*vec3(1.20,1.70,2.30));l+=(c*1.15+vec3(.040,.027,.015))*through*(SUNC*max(0.,dot(-n,sun))*kb*1.9+SKYC*.30);
      // Old silk: a wide soft shine that runs over it as it turns, more along than across.
      vec3 hv=normalize(sun+to),tx=normalize(vX);float a1=dot(hv,tx),a2=max(0.,dot(hv,n)),sheen=exp(-(a1*a1*5.+(1.-a2)*16.))*(1.-.6*thick*.5);l+=mix(vec3(.55,.52,.46),c*3.,.45)*SUNC*k*sheen*.40*(.7+.6*d);l+=mix(vec3(.5),c*2.5,.5)*SKYC*pow(1.-nv,3.)*.42;
      gl_FragColor=vec4(finish(l),1.);}`;
  const WSHADE=`attribute vec4 w;uniform mat4 W[4];uniform vec4 V[4];uniform float only;varying vec4 vw;varying vec2 vp;${BEND}void main(){int g=int(w.x+.5);float side=mod(w.x+.1,2.)<1.?1.:-1.;vec3 a=bend(position.xy,V[g],w.x>1.5?1.:0.);if((only==1.||only==-1.)&&side!=only)a*=0.;vw=w;vp=position.xy;gl_Position=projectionMatrix*viewMatrix*modelMatrix*(W[g]*vec4(a,1.));}`;
  const WDARK=`varying vec4 vw;varying vec2 vp;${SKIN}void main(){if(skin(vw,vp,.5,.5)<.5)discard;gl_FragColor=vec4(1.);}`;
  return {HIM,LEG,VERT,FRAG,SHADE,WVERT,WFRAG,WSHADE,WDARK,SHELLS:16};
})();
if(typeof module!=='undefined')module.exports={mothGlsl};
