'use strict';
// THE SHIELD BEETLE: its stuffs and its light, as text for the graphics card (foe-beetle-body.js; W/beetle2/look/make/draw.js without a browser). ENV: what the place gives: sun, sunCol, skyCol, light(n, open, sun), sunny(n), finish(c).
const beetleGlsl=(()=>{
  const {BONES,GHOSTS}=beetleForms,CASE=beetleForms.CASE;
  const VERT=`attribute vec4 q,tell;attribute float bone;uniform mat4 B[${BONES}],here;uniform vec4 bend;varying vec3 vF,vW,vN,vP,vB;varying vec4 vQ,vT;
    void main(){int i=int(bone+.5);mat4 b=B[i];vec3 p=position,n=normal;if(i==${CASE}||i==${CASE+1}){float k=i==${CASE}?bend.x:bend.y,t=i==${CASE}?bend.z:bend.w,d=max(0.,-p.y-.30);p.z+=k*d*d;p.x+=t*d*d;n.y+=2.*k*d*n.z;n=normalize(n);}
    vec4 a=b*vec4(p,1.),f=modelMatrix*a;vB=a.xyz;vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*mat3(b)*n;vP=p+vec3(bone*1.37,bone*.71,0.);vQ=q;vT=tell;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const SHADE=`attribute float bone;uniform mat4 B[${BONES}];uniform vec4 bend;void main(){int i=int(bone+.5);vec3 p=position;if(i==${CASE}||i==${CASE+1}){float k=i==${CASE}?bend.x:bend.y,t=i==${CASE}?bend.z:bend.w,d=max(0.,-p.y-.30);p.z+=k*d*d;p.x+=t*d*d;}gl_Position=projectionMatrix*viewMatrix*modelMatrix*(B[i]*vec4(p,1.));}`;
  const WVERT=`attribute vec4 q,tell;attribute float bone;uniform mat4 W[${GHOSTS*6}],here;varying vec3 vF,vW,vN;varying vec4 vQ,vT;void main(){vec4 f=modelMatrix*(W[int(bone+.5)]*vec4(position,1.));vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*mat3(W[int(bone+.5)])*normal;vQ=q;vT=tell;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const WSHADE=`attribute vec4 q;attribute float bone;uniform mat4 W[${GHOSTS*6}];varying vec4 vQ;void main(){vQ=q;gl_Position=projectionMatrix*viewMatrix*modelMatrix*(W[int(bone+.5)]*vec4(position,1.));}`;
  const BASE=`precision highp sampler3D;uniform sampler3D noiseMap;uniform sampler2D selfMap;uniform mat4 selfMat;uniform float hot,swell,time,black;uniform vec3 core;uniform vec4 wall;
    vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}
    float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    // Fire, from ember to white: slowly: most of it stays red.
    vec3 fire(float z){vec3 c=mix(vec3(.010,.003,.002),vec3(.30,.022,.003),smoothstep(0.,.35,z));c=mix(c,vec3(1.25,.20,.014),smoothstep(.30,.75,z));c=mix(c,vec3(2.6,.92,.12),smoothstep(.70,1.15,z));return mix(c,vec3(5.,3.1,1.1),smoothstep(1.1,1.9,z));}
    // Its own shadow on itself.
    float bOwn(vec3 n){vec3 s=(selfMat*vec4(vF,1.)).xyz;if(s.x<.0||s.x>1.||s.y<0.||s.y>1.)return 1.;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,sl=1.-abs(dot(n,sun));for(int i=0;i<9;i++){float r=sqrt((float(i)+.5)/9.)*.0062,b=t+float(i)*2.39996;a+=step(s.z-.0045-.009*sl,texture2D(selfMap,s.xy+vec2(cos(b),sin(b))*r).r);}return a/9.;}
    // What it mirrors: the sky, the land, bright where they meet, the lit rock before it.
    vec3 bMirror(vec3 r,float ro){float w=mix(.10,.9,ro),u=smoothstep(-w,w,r.y+.04);vec3 g=vec3(.20,.17,.12)*mix(1.,.25,DARK),s=SKYC*mix(1.35,.85,max(0.,r.y));vec3 c=mix(g,s,u)+SKYC*.55*exp(-pow((r.y-.05)/(.10+w*.4),2.))*(1.-ro*.6);return mix(c,vec3(.62,.47,.31)*SUNC*.32,wall.w*smoothstep(.1,.9,dot(r,-wall.xyz)));}
    // col, ways out, how metal, how rough, how open, sun: what one sees. (No glass, no lacquer: old hard skin and iron.)
    vec3 bLit(vec3 col,vec3 n,vec3 to,float me,float ro,float ao,float k){float nv=max(.05,dot(n,to)),nl=max(0.,dot(n,sun));vec3 h=normalize(sun+to),f0=mix(vec3(.045),col*1.6+.02,me);float nh=max(0.,dot(n,h)),a=ro*ro,d=nh*nh*(a*a-1.)+1.,D=min(9.,a*a/(3.1416*d*d));vec3 F=f0+(1.-f0)*pow(1.-max(0.,dot(h,to)),5.);
      vec3 c=col*(1.-me*.75)*light(n,ao,k)+col*(1.-me*.6)*SUNC*vec3(.62,.47,.31)*.26*wall.w*(.5+.5*dot(n,-wall.xyz))*ao;c+=SUNC*k*nl*D*F*.8;vec3 r=reflect(-to,n);float fz=pow(1.-nv,5.)*(1.-ro)*(1.-ro*.5);c+=bMirror(r,ro)*(f0+(max(vec3(1.-ro),f0)-f0)*fz)*mix(.12,1.,ao)*(1.-.35*ro);return c;}`;
  // The body. heat: how near the fire inside; e: metres to an edge.
  const FRAG=env=>`${env}
    varying vec3 vN,vP,vB;varying vec4 vQ,vT;${BASE}
    void main(){int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),fine=1.-smoothstep(4.,16.,away),near=1.-smoothstep(2.,7.,away),id=floor(vT.x*64.+.5)/64.,ao=vT.y,heat=vT.z,e=vQ.z,inside=step(.8,vT.w);vec3 n=normalize(vN),to=normalize(cameraPosition-vW),P=vP;
      vec4 g1=G(P,1.6),g2=G(P.zxy+id*17.,.52),g3=G(P+id*5.,.17),g4=G(P.yzx,.050),g5=G(P.zxy,.017);g4=mix(vec4(0.,0.,0.,.5),g4,fine);g5=mix(vec4(0.,0.,0.,.5),g5,near);
      float beat=.86+.14*sin(time*7.3)*sin(time*3.1+1.),k=sunny(n)*bOwn(n),me=0.,ro=.5,rub=0.;vec3 col=vec3(.05),nl=n,glow=vec3(0.);
      float d0=length((vB-vec3(0.,-.55,0.))*vec3(1.,.8,1.)),deep=exp(-d0*d0*3.2);/* the fire in its hind body */
      if(s==${0}){
        float run=G(vec3(P.x*3.4,P.y*.35,P.z*3.4),1.1).a,fr=(g3.a-.5)*.5+(g4.a-.5)*.45;
        // Old iron: grey, drawn out lengthwise, brown where water stands (heat: in dents, under laps), rubbed bare on its ribs; the rust lies on it in flakes with a dark edge.
        float grey=G(vec3(P.x*2.,P.y*.5,P.z*2.),.30).a;vec3 a=mix(vec3(.046,.050,.057),vec3(.155,.165,.172),clamp(.5+.9*(grey-.5)+.8*(g4.a-.5)+.5*(g2.a-.5),0.,1.))*(.75+.5*g5.a);
        float edge=.10*smoothstep(.09,.01,e),rm=g1.a*.26+g2.a*.26+run*.26+g3.a*.22+(heat-.45)*.60+edge+(g4.a-.5)*.34+(g5.a-.5)*.20,rust=smoothstep(.485,.535,rm),film=smoothstep(.36,.50,rm)*(1.-rust);vec3 R=mix(vec3(.040,.015,.007),vec3(.168,.064,.025),clamp(g3.a*.8+g4.a*1.0+g5.a*.5-.65,0.,1.));R=mix(R,vec3(.260,.128,.054),smoothstep(.60,.68,g3.a*.35+g4.a*.40+g5.a*.25)*.75);R*=.55+.45*smoothstep(.0,.055,abs(rm-.51));
        float worn=smoothstep(.016,.001,e+.040*(g3.a-.42)+.026*(g4.a-.5)),wide=smoothstep(.10,.0,e+.10*(g2.a-.45)),cut=0.;
        for(int i=0;i<4;i++){float fi=float(i),h=h1(vec2(id*91.+fi,3.)),an=.4+h*2.2;vec2 d=vec2(cos(an),sin(an)),m=vQ.xy-vec2((h1(vec2(id*37.,fi))-.5)*.9,.35-1.2*h1(vec2(id*53.,fi+5.)));float x=abs(dot(m,vec2(-d.y,d.x))+.030*(g2.a-.5)),y=abs(dot(m,d)),L=.07+.17*h;cut=max(cut,(1.-smoothstep(.001,.004+away*.0016,x))*(1.-smoothstep(L*.4,L,y))*min(1.,2.2/(1.+away*.8)));}
        float pit=smoothstep(.70,.80,g4.a*.6+g5.a*.4);
        col=mix(mix(a,vec3(.060,.034,.020),film*.6),R,rust*.94);col=mix(col,vec3(.21,.21,.20)*(.5+.7*g4.a),max(worn*(1.-.45*rust)*.80,cut*.55));col=mix(col,R*.35,pit*.55*rust);col*=1.-.22*wide*(1.-worn)*rust;me=mix(.55,.0,rust)+.25*worn;ro=mix(.50,.92,rust)-.16*worn+.16*(g4.a-.5);nl=normalize(n-(g1.xyz*.10+g2.xyz*.22+g3.xyz*(.30+.16*rust)+g4.xyz*(.20+.40*rust)+g5.xyz*(.08+.25*rust)));
          // Moss: where water stands, under the laps and in the dents, on what looks up.
          float m=smoothstep(.585,.66,g2.a*.36+g3.a*.26+g4.a*.16+g5.a*.08+.13*smoothstep(.08,.005,e)+.13*(1.-ao)+.09*n.y)*(1.-worn);col=mix(col,mix(vec3(.010,.015,.005),vec3(.050,.058,.018),g4.a*.8+g5.a*.7-.3),m*.90*(1.-inside));me*=1.-m;ro=mix(ro,.95,m);nl=normalize(nl-g5.xyz*.5*m-g4.xyz*.3*m);rub=1.-m;float soot=smoothstep(.8,.9,id)*(.55+.45*smoothstep(.35,.6,g1.a*.5+g2.a*.5));col*=mix(1.,.40,soot);me*=1.-.4*soot;
        if(inside>.5){col=mix(col*.55,vec3(.035,.017,.010)*(.6+.8*g3.a),.6);me=.1;ro=.62;}
      }
      else if(s==${1}||s==${6}){   // hard skin, black to dark brown, thin at its edges: there the light comes through; 6: horn, worn pale to its tip
        float tip=s==6?smoothstep(.42,1.02,heat+.30*(g3.a-.5)+.2*(g4.a-.5)):0.,grow=G(vec3(P.x*7.,P.y*1.1,P.z*7.),.30).a;col=mix(vec3(.007,.006,.006),vec3(.030,.021,.016),clamp(g2.a*.8+g3.a*.4-.2,0.,1.));col=mix(col,vec3(.085,.030,.012),smoothstep(.022,.0,e)*.55);
        col=mix(col,mix(vec3(.085,.055,.034),vec3(.300,.245,.175),grow*.9+.35*(g4.a-.5))*(.75+.5*g5.a),tip*.92);col=mix(col,vec3(.15,.125,.10),smoothstep(.63,.72,g4.a*.45+g3.a*.3+grow*.25)*.40*fine);rub=smoothstep(.010,.001,e+.006*(g3.a-.5))*(1.-.92*(s==6?0.:smoothstep(.20,.34,heat)));col=mix(col,vec3(.17,.13,.095),rub*.6);if(s!=6)col*=1.-.55*smoothstep(.012,.002,e)*smoothstep(.25,.4,heat);
        col=mix(col,vec3(.0095,.011,.014)*(.6+.9*g2.a),black*.80*(1.-tip));ro=.34+.26*g3.a+.20*(g4.a-.5)+.10*tip;nl=normalize(n-(g3.xyz*.09+g4.xyz*.10+g2.xyz*.05+g5.xyz*.10));
        // (Light from inside: in blots, most at thin edges, none where it is thick.)
        float thin=smoothstep(.055,.012,e)*smoothstep(.001,.014,e),blot=smoothstep(.40,.72,g2.a*.5+g3.a*.35+g4.a*.15),z=s==6?0.:hot*max(0.,heat-.22)*(.10+.50*blot+.85*thin)*beat;{float w1=smoothstep(.034,.004,abs(g2.a-.5+.10*(g4.a-.5))),w2=smoothstep(.030,.004,abs(g3.a-.5+.10*(g4.a-.5)))*.75,on=s==6?0.:smoothstep(.27,.40,heat)*(1.-smoothstep(.8,.95,heat))*smoothstep(.42,.60,g1.a*.7+.3*g2.a);z+=hot*beat*max(w1,w2)*on*.95;}z*=mix(.25,1.,smoothstep(.002,.018,e));glow=fire(z*.62)*.75+fire(swell*(.4+blot)*heat*1.3)*swell;}
      else if(s==${7}){col=mix(vec3(.060,.055,.050),vec3(.20,.19,.175),g4.a);float r=smoothstep(.45,.62,g2.a*.5+g3.a*.3+(heat-.3)*.4);col=mix(col,vec3(.085,.034,.013)*(.6+.8*g4.a),r*.85);me=.7*(1.-r);ro=.45+.4*r;nl=normalize(n-g4.xyz*.25);}
      else if(s==${4}){// The eye: many small ones, black and wet; deep in it an ember.
        vec2 w=vQ.xy*210.;w.x+=floor(w.y)*.5;vec2 c=fract(w)-.5;float cell=smoothstep(.5,.30,length(c))*fine;nl=normalize(n+(viewMatrix[0].xyz*0.)+g4.xyz*.05);col=vec3(.010,.008,.009)*(.5+cell);ro=.13;float look=pow(max(0.,dot(n,to)),2.2);glow=fire(.12+.52*pow(look,2.5)*(.5+.6*g2.a))*mix(1.,.45+.8*cell,fine)*(.25+.75*hot)*mix(.24,.70,DARK);}
      if(s==${3}){// The seams: soft skin over the fire, with dark crust in it.
        float cr=smoothstep(.44,.60,g3.a*.55+g4.a*.45),vein=smoothstep(.10,.0,abs(g2.a-.5)),z=hot*beat*(.50+.70*(g3.a-.5)+.30*vein-.50*cr)+swell*1.1;glow=fire(max(0.,z));col=vec3(.05,.015,.008);ro=.45;ao=.25;nl=normalize(n-g3.xyz*.3-g4.xyz*.3);}
      if(s==${2}){// THE SOFT END: a tight wet skin, dark red, folds and veins; under it, deeper, the fire: one looks into it.
        // Seen from near it is dark skin, drawn tight over embers: they shine where it is thin; folds and veins are black; it is wet.
        float t=heat;vec3 d1=to*.045,d2=to*.12;float q1=G(P-d1,.26).a*.6+G(P.yzx-d1.yzx,.11).a*.4,q2=G(P-d2,.55).a;
        float v1=abs(G(vec3(P.x,P.y*1.4,P.z)-to*.010,.26).a-.5),v2=abs(G(P.zxy-to.zxy*.008,.13).a-.5),v3=abs(g4.a-.5),vein=max(max(smoothstep(.055,.012,v1),.8*smoothstep(.050,.006,v2)),.45*smoothstep(.06,.0,v3)*fine),into=max(0.,dot(normalize(mix(n,nl,.3)),to));
        float fold=smoothstep(.90,.45,ao),leather=smoothstep(.42,.62,g3.a*.5+g4.a*.35+g5.a*.15),thin=smoothstep(.44,.66,q1*.62+q2*.38+.10*(into-.6))*(1.-.80*vein)*(1.-.75*leather)*(1.-.7*fold);
        col=mix(vec3(.040,.012,.008),vec3(.150,.045,.024),clamp(g2.a*.6+g3.a*.8-.25,0.,1.));col=mix(col,vec3(.018,.008,.007),max(vein*.6,leather*.6));
        float z=(.17+.95*thin*(.55+.45*into))*mix(1.12,.80,smoothstep(.1,.9,t))*beat*hot+swell*(.75+.6*q2)*(1.-.5*vein);
        glow=fire(z)*.85;ro=.34+.26*g3.a+.2*leather*(1.-g5.a);nl=normalize(n-(g3.xyz*.22+g4.xyz*.26+g2.xyz*.10+g5.xyz*.20*near)-g4.xyz*.2*leather);}
      if(dot(nl,to)<.02)nl=normalize(nl+to*(.04-dot(nl,to)));
      vec3 c=bLit(col,nl,to,me,ro,ao,k);
      // Its fire on what is round it: the inner sides of the wing cases, the hind legs, the back.
      vec3 vv=core-vF;float d=length(vv);vec3 w=normalize(vN);float fl=(.20+.80*max(0.,dot(mix(w,nl,.5),mat3(here)*vv/d)))/(.10+d*d*2.2)*hot*beat;if(s!=${2}&&s!=${3})c+=(col*1.1+vec3(.010,.006,.004)+inside*vec3(.045,.022,.012))*vec3(1.55,.36,.045)*fl*mix(.35,1.,ao)*(inside>.5?1.6:.7);
      gl_FragColor=vec4(finish(c+glow),1.);}`;
  // The thin wings: brown glass with dark veins, the light behind them shines through; as they beat each is drawn as so many as one sees in one picture.
  const WFRAG=env=>`${env}
    varying vec3 vN;varying vec4 vQ,vT;uniform float beating,seenW;${BASE}
    void main(){float u=vQ.x,v=vQ.y,g=vQ.z*${GHOSTS}.;vec3 n=normalize(vN),to=normalize(cameraPosition-vW);if(dot(n,to)<0.)n=-n;
      // Veins: a few strong ones that run out from the root and bend, cross veins between.
      vec4 g2=G(vec3(u*1.6,v*.55,vT.x),.30),g3=G(vec3(u*2.4,v*.9,1.),.10);float a=v+.035*(g2.a-.5),ve=9.;for(int i=0;i<6;i++){float f=float(i),y=(.10+.155*f)*(1.-.55*pow(u,1.4)*(1.-f*.12))+.05*f*u*u+.02*sin(u*9.+f*2.);ve=min(ve,abs(a-y)*mix(1.,1.7,u));}float cr=9.;for(int i=0;i<7;i++){float f=float(i);cr=min(cr,abs(u-.18-.115*f-.05*sin(v*5.+f*2.1))+step(.55,h1(vec2(f,floor(v*6.))))*9.);}
      if(v>1.5){float k=sunny(n),h=.5+.5*G(vec3(u*3.,vQ.z*7.+v,time*9.),.5).a;vec3 c=mix(vec3(.30,.20,.12),vec3(.42,.38,.33),h)*(light(n,1.,k)*.5+light(-n,1.,k)*.5)+vec3(1.4,.36,.05)*hot*.03;float al=beating*seenW*.20*h*smoothstep(.0,.35,u)*smoothstep(1.,.86,u)*(1.-.55*g/${GHOSTS}.);if(al<.004)discard;gl_FragColor=vec4(finish(c),al);return;}
      float w=max(fwidth(v)*1.1,.004),vein=max(1.-smoothstep(.010,.010+w+.008,ve),.7*(1.-smoothstep(.0035,.0035+fwidth(u)*1.4+.003,cr)));if(v<0.)vein=1.;float edge=smoothstep(1.,.965,v)*smoothstep(1.,.985,u);
      float k=sunny(n)*mix(bOwn(n),1.,.35);vec3 skin=mix(vec3(.20,.105,.040),vec3(.36,.225,.105),g2.a)*(.75+.5*g3.a),c=skin*(light(n,1.,k)*.55+light(-n,1.,k)*.65);vec3 r=reflect(-to,n);float fz=.04+.7*pow(1.-max(0.,dot(n,to)),4.);c+=bMirror(r,.25)*fz*.8+SUNC*k*pow(max(0.,dot(r,sun)),60.)*.9;
      vec3 film=.5+.5*cos(6.283*(vec3(.0,.33,.67)+1.6*dot(n,to)+u*1.3+g2.a));c+=film*vec3(.10,.09,.08)*SKYC*fz*3.*(1.-DARK);c=mix(c,vec3(.022,.012,.008)*light(n,1.,k)+.4*fz*SKYC*.2,vein*.88);
      vec3 vv=core-vF;float d=length(vv);c+=vec3(1.4,.36,.05)*hot*(skin+.03)*.34*(1.-.75*vein)/(.14+d*d*1.8);
      float al=mix(mix(.34,.50,beating),mix(.95,g<.5?.80:.42,beating),vein)*mix(1.,.6,edge*.0)+fz*.25;float one=mix(g<.5?1.:0.,(g<.5?.40:.215)*(1.-.35*g/${GHOSTS}.),beating);al=clamp(al*one,0.,1.)*seenW;if(al<.004)discard;gl_FragColor=vec4(finish(c),al);}`;
  return {VERT,SHADE,WVERT,WSHADE,FRAG,WFRAG};
})();
if(typeof module!=='undefined')module.exports={beetleGlsl};
