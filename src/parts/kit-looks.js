'use strict';
// THE SURFACES OF HIS PARTS (kit-art.js), as at his hip (wheel-scene.js, from which they are taken): metal(o): rust, smooth plate, wood, steel, gold, rope, lamp, moss, leather, cut stone, by the number in how.x (partForms.LOOK; behind the point half its tone: .5: as it is), with bare worn edges (how.y); stone: his rock, and where it is dressed smooth (how.w). Browser only.
function partLooks(U,glsl){
  const metal=(o={})=>new THREE.ShaderMaterial({uniforms:{...U,moss:{value:o.moss??0},low:{value:o.low??0}},defines:o.many?{MANY:1}:{},
    vertexShader:`attribute vec4 how;varying vec3 p,q,nW,nL;varying vec4 h;varying vec2 w;
      void main(){q=position;nL=normal;h=how;w=uv;
      #ifdef USE_INSTANCING
        vec4 a=modelMatrix*instanceMatrix*vec4(position,1.);nW=mat3(modelMatrix)*mat3(instanceMatrix)*normal;h.w=fract(h.w+float(gl_InstanceID)*.377);
      #else
        vec4 a=modelMatrix*vec4(position,1.);nW=mat3(modelMatrix)*normal;
      #endif
      
      p=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}`,
    fragmentShader:glsl+`uniform sampler2D colorMap,rockNormal;uniform float moss,low;varying vec3 p,q,nW,nL;varying vec4 h;varying vec2 w;
      vec4 trit(vec3 v,vec3 k){return tex(v.zy)*k.x+tex(v.xz)*k.y+tex(v.xy)*k.z;}
      float grit(vec3 v,vec3 k){return dot(texture2D(colorMap,v.zy).rgb*k.x+texture2D(colorMap,v.xz).rgb*k.y+texture2D(colorMap,v.xy).rgb*k.z,vec3(.62));}
      vec3 pits(vec3 v,vec3 k){vec2 a=texture2D(rockNormal,v.zy).xy-.5,b=texture2D(rockNormal,v.xz).xy-.5,c=texture2D(rockNormal,v.xy).xy-.5;return vec3(0.,a.y,a.x)*k.x+vec3(b.x,0.,b.y)*k.y+vec3(c,0.)*k.z;}
      void main(){
        vec3 N=normalize(nW),L=normalize(nL),k=pow(abs(L),vec3(5.));k/=k.x+k.y+k.z;vec3 e=cameraPosition-p,v=normalize(e),s=q+h.w*17.3;float far=length(e),near=1.-smoothstep(10.,34.,far),close=1.-smoothstep(1.5,7.,far);int kind=int(floor(h.x+.01));float tone=fract(h.x+.01)*2.;
        vec4 a=trit(s*.071,k),b=trit(s*.31,k),c=trit(s*1.13+.37,k),d=trit(s*3.7+.11,k);
        vec3 T=normalize(cross(vec3(0.,1.,.003),N)),B=cross(N,T),col;float rough,met,ao=h.z,edge=h.y*smoothstep(.22,.55,h.z),rel=1.;
        // Moss and what the rain leaves: on what looks up and lies still.
        float up=max(N.y,0.),green=moss*smoothstep(.60,.72,a.r*.44+b.r*.34+up*.30+(1.-ao)*.30-.03)*(kind==2?.35:1.);
        float wear=trit(vec3(s.x*.16,s.y*1.27,s.z*1.27),k).r;
        if(kind==0||kind==1){
          // Rust: dark scale, brown, bright where it flakes; on the smooth plates it only runs down from the edges.
          float m=a.r*.36+b.r*.36+c.r*.28,fl=smoothstep(.40,.62,b.g*.5+c.r*.5),run=smoothstep(.50,.70,trit(vec3(s.x*.9,s.y*.12,s.z*.9),k).r*.7+a.g*.35);
          vec3 r=mix(vec3(.034,.022,.017),vec3(.110,.055,.029),smoothstep(.34,.60,m));r=mix(r,vec3(.225,.098,.036),smoothstep(.54,.74,m+.12*(c.g-.4))*.85);r=mix(r,vec3(.27,.19,.12),smoothstep(.66,.80,b.r*.6+d.r*.4)*.45);r*=.72+.56*d.r;float g0=grit(s*.42,k),g1=grit(s*1.55+.3,k);r*=mix(1.,.34+1.22*g0,.85)*mix(1.,.42+1.10*g1,near);r=mix(r,r*vec3(1.30,1.02,.72),smoothstep(.52,.72,g1+.25*(c.r-.47))*.5*near);
          if(kind==0){
            // Scales of rust: here they have come off, darker and deeper; their rims are ragged.
            float off=smoothstep(.485,.535,b.r*.55+c.r*.33+d.r*.12);r*=mix(1.28,.70,off);r*=1.-.45*near*(1.-smoothstep(.0,.030,abs(off-.5)*.06+abs(b.r*.55+c.r*.33+d.r*.12-.51)));col=r;rough=.86-.14*fl;met=.10;
            float paint=smoothstep(.60,.68,a.g*.55+b.r*.45+.06*h.w);col=mix(col,vec3(.040,.062,.050)*(.7+.6*c.r),paint*.55);
            float bare=smoothstep(.34,.90,edge*(1.10-.95*smoothstep(.36,.60,c.r*.45+b.r*.35+wear*.2))+edge*.10);col=mix(col,vec3(.31,.255,.205)*(.45+.55*d.g+.35*wear),bare*.70);met=mix(met,.75,bare*.6);rough=mix(rough,.46,bare*.7);
          }else{
            col=mix(vec3(.018,.033,.029),vec3(.034,.060,.050),smoothstep(.3,.7,b.r))*(.86+.28*d.r);col=mix(col,vec3(.055,.135,.105),smoothstep(.60,.76,a.r*.5+c.g*.5+(1.-ao)*.12)*.55);rough=.30+.22*b.r+.10*d.g;met=.62;
            col=mix(col,r*.85,run*(.42+.30*(1.-ao)));rough=mix(rough,.8,run*.5);met=mix(met,.1,run*.6);float bare=smoothstep(.35,.9,edge*(1.1-.7*c.r));col=mix(col,vec3(.36,.38,.34),bare*.5);rel=.35;
          }
        }else if(kind==2){
          // Old boards, silver on top, brown in the cracks.
          vec4 g=tex(vec2(w.x*.055+h.w*7.7,w.y*1.55+h.w*3.1)),f=tex(vec2(w.x*.021+h.w*5.1,w.y*.62+h.w));float gr=g.r*.62+f.r*.38;col=mix(vec3(.085,.052,.031),vec3(.300,.205,.125),smoothstep(.28,.66,gr));col=mix(col,vec3(.300,.265,.220)*(.75+.5*gr),.52*smoothstep(.45,.7,f.g+.25*up));col*=1.-.72*smoothstep(.60,.72,tex(vec2(w.x*.034+h.w*2.9,w.y*2.6+h.w*9.)).g)*near;col*=.80+.35*fract(h.w*7.13);col=mix(col,col*vec3(1.25,1.12,.95),edge*.5);col*=vec3(.66,.68,.72);rough=.84;met=0.;
        }else if(kind==3){col=vec3(.50,.45,.38)*(.62+.5*tex(vec2(w.x*.04,w.y*3.1+h.w)).r);col=mix(col,vec3(.16,.075,.035),smoothstep(.52,.70,b.r*.6+c.r*.4)*.75);rough=.34+.25*c.r;met=.9;rel=.4;
        }else if(kind==8){
          // Leather: dark, greasy, creased; no bare edges.
          float f=trit(vec3(s.x*.5,s.y*2.4,s.z*.5),k).r;col=mix(vec3(.022,.024,.012),vec3(.078,.062,.030),smoothstep(.3,.7,b.r*.5+c.r*.5))*(.6+.7*f);col*=1.-.5*near*smoothstep(.55,.72,c.g*.5+d.r*.5);rough=.46+.25*c.r;met=0.;rel=.6;
        }else if(kind==10){
          float y=q.y;col=mix(vec3(.060,.066,.076),vec3(.170,.176,.190),smoothstep(.3,.7,b.r*.6+c.r*.4))*(.72+.5*fract(h.w*5.7));float run=smoothstep(.52,.70,trit(vec3(s.x*.8,s.y*.10,s.z*.8),k).r*.7+a.g*.35);col=mix(col,vec3(.135,.062,.028),run*.65);col=mix(col,vec3(.34,.33,.32),smoothstep(.4,.9,edge*(1.1-.8*c.r))*.6);rough=.52+.2*c.r;met=.55*(1.-run);rel=.5;
        }else if(kind==9){
          // Cut black stone, as in the walls of his armour.
          float g0=grit(s*.55,k),g1=grit(s*1.7+.4,k);col=mix(vec3(.030,.033,.037),vec3(.088,.090,.092),smoothstep(.3,.7,b.r*.5+c.r*.5))*(.35+1.1*g0)*(.5+.95*g1);col=mix(col,vec3(.20,.195,.185),smoothstep(.3,.9,edge*(1.1-.9*c.r))*.55);rough=.80;met=0.;
        }else if(kind==7){col=mix(vec3(.030,.050,.012),vec3(.120,.150,.036),d.r*.6+.4*fract(h.w*7.));rough=.95;met=0.;rel=.2;
        }else if(kind==4){col=vec3(.86,.50,.14)*(.6+.6*c.r);col=mix(col,vec3(.10,.07,.04),smoothstep(.56,.72,b.r*.5+d.r*.5)*.8);rough=.36+.3*d.r;met=.9;rel=.3;
          // (Old bronze: brown where hands do not reach, green where the rain runs down.)
          col=mix(col,vec3(.36,.19,.075)*(.6+.7*c.r),smoothstep(.40,.60,a.r*.55+b.r*.45)*.62*(1.-.6*edge));float rain=smoothstep(.54,.72,trit(vec3(s.x*.8,s.y*.10,s.z*.8),k).r*.7+b.g*.35);col=mix(col,vec3(.055,.135,.100)*(.7+.6*d.r),rain*.55);met*=1.-.5*rain;rough=mix(rough,.8,rain*.6);
        }else if(kind==12){
          // PENDULUM: a thick old hawser: strands, the yarns in them, laid the other way; tar and dirt between.
          float ph=w.x*46.+w.y*18.85,f=sin(ph)*.5+.5,yn=w.y*36.-w.x*19.,yl=abs(fract(yn)-.5)*2.,yd=fract(sin(floor(yn)*12.98)*43758.5);
          float g=tex(vec2(w.x*2.3+h.w,w.y*5.)).r;col=mix(vec3(.082,.056,.034),vec3(.262,.188,.112),clamp(.15+.85*g+.25*(yd-.5)*near,0.,1.));col*=mix(1.,(.80+.34*yd)*(1.-.42*smoothstep(.55,1.,yl)),near);col*=.26+.74*smoothstep(.02,.50,f);col=mix(col,vec3(.040,.032,.023),smoothstep(.50,.72,a.r*.5+b.g*.5)*.62);rough=.95;met=0.;rel=.35;N=normalize(N+T*cos(ph)*.16+B*(yl-.5)*.30*close);
        }else if(kind==5){float f=sin(w.x*46.+w.y*18.85)*.5+.5,g=tex(vec2(w.x*1.7+w.y*2.,w.y*3.+h.w)).r;f=mix(.62,f,near);col=mix(vec3(.085,.056,.032),vec3(.245,.172,.098),smoothstep(.0,.85,f)*(.45+.8*g));rough=.93;met=0.;N=normalize(N+T*(f-.5)*.5);
        }else if(kind==11){
          // Old cloth, once red (CAROUSEL): bleached, darker where it hangs in folds, frayed threads.
          float f=trit(vec3(s.x*.7,s.y*.16,s.z*.7),k).r,g=trit(s*vec3(3.1,9.,3.1),k).r;col=mix(vec3(.024,.004,.004),vec3(.094,.014,.012),smoothstep(.28,.66,f))*(.50+.70*g);col=mix(col,vec3(.12,.075,.055),.30*smoothstep(.50,.76,b.g*.6+c.r*.4));rough=.95;met=0.;rel=.3;
        }else{vec3 c6=vec3(5.2,2.05,.50)*h.w*(.90+.07*sin(t*6.1)+.03*sin(t*15.7));gl_FragColor=vec4(develop(c6*(1.-.45*c.g)),1.);return;}
        col*=tone;vec3 pit=(kind==0||kind==8||kind==1||kind==9)?pits(s*.62,k)*1.5*near+pits(s*2.1+.2,k)*1.5*close:vec3(0.);N=normalize(N+rel*(pit+(T*(b.r-.47)+B*(b.a-.42))*.34+(T*(c.g-.33)+B*(c.r-.47))*.42*near+(T*(d.r-.47)+B*(d.g-.33))*.36*close));
        if(green>0.){float g=trit(s*2.3,k).r;col=mix(col,mix(vec3(.030,.050,.012),vec3(.115,.135,.030),g),green*.94);rough=mix(rough,.95,green);met*=1.-green;}
        gl_FragColor=vec4(develop(air(shine(p,N,v,col,clamp(rough,.12,1.),met,ao,sunlit(p,normalize(nW))),p)),1.);
      }`});
  const stone=new THREE.ShaderMaterial({uniforms:U,vertexShader:'attribute vec4 how;varying vec3 p,nW;varying vec4 h;void main(){p=position;nW=normal;h=how;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:glsl+`uniform sampler2D colorMap,rockNormal;varying vec3 p,nW;varying vec4 h;
      vec3 tri(vec3 v,vec3 w){return texture2D(colorMap,v.zy).rgb*w.x+texture2D(colorMap,v.xz).rgb*w.y+texture2D(colorMap,v.xy).rgb*w.z;}
      vec3 bumps(vec3 v,vec3 w){vec2 a=texture2D(rockNormal,v.zy).xy-.5,b=texture2D(rockNormal,v.xz).xy-.5,c=texture2D(rockNormal,v.xy).xy-.5;return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c,0.)*w.z;}
      vec4 trit(vec3 v,vec3 w){return tex(v.zy)*w.x+tex(v.xz)*w.y+tex(v.xy)*w.z;}
      void main(){
        vec3 N=normalize(nW),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;vec3 e=cameraPosition-p,V=normalize(e);float far=length(e),near=1.-smoothstep(16.,60.,far),close=1.-smoothstep(2.5,10.,far);
        // The stone of the borders' room (edge-look.js), in this light: warm, paler and darker beds, the grain of a real rock; from afar the same rock again, four times as large.
        vec4 big=trit(p*.031,w),mid=trit(p*.13,w),fine=trit(p*.55+.3,w);vec3 X=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-4,0.,0.)),B=cross(N,X);float wide=smoothstep(9.,46.,far),huge=smoothstep(60.,220.,far);
        float bed=p.y*mix(.72,.20,huge)+big.r*5.+tex(p.xz*.021+p.y*.004).g*3.,layer=fract(bed),id=fract(sin(floor(bed)*12.98)*43758.5);
        vec3 a=mix(vec3(.47,.40,.315),vec3(.66,.565,.44),smoothstep(.25,.75,big.g*.55+mid.r*.4));a=mix(a,vec3(.52,.47,.41),.55*smoothstep(.45,.7,big.b*.5+mid.g*.4));a*=.86+.24*id;a*=.90+.22*fract(h.y*5.7);
        a*=.40+1.22*dot(tri(p*.31,w),vec3(.55));a*=mix(1.,.62+1.30*dot(tri(p*.083+.37,w),vec3(.55)),wide);a*=mix(1.,.62+1.30*dot(tri(p*.021+.11,w),vec3(.55)),huge);a*=.80+.40*dot(tri(p*1.1+.3,w),vec3(.333));
        a*=1.-.24*(1.-smoothstep(0.,.08,min(layer,1.-layer)))*near*smoothstep(.36,.6,mid.r+fine.g*.4);
        N=normalize(N+(X*(mid.r-.47)+B*(mid.a-.4))*1.25+(X*(fine.g-.32)+B*(fine.r-.47))*.75*near);
        if(close>0.){vec4 g=trit(p*1.05+.6,w);a*=1.+close*.42*(dot(tri(p*2.1+.1,w),vec3(3.))-1.);N=normalize(N+(X*(g.g-.32)+B*(g.r-.47))*.5*close+bumps(p*1.3+.4,w)*1.1*close);}
        N=normalize(N+bumps(p*.36,w)*mix(1.3,2.1,near)+bumps(p*.083+.37,w)*2.0*wide+bumps(p*.021+.11,w)*2.4*huge);
        float crack=1.-smoothstep(0.,.07,trit(p*.16+.2+.05*mid.rga,w).b),thin=1.-smoothstep(0.,.05,trit(p*.47+.7,w).b);a*=1.-(.30*crack+.12*thin*near);
        float e2=h.x+(mid.g-.32)*.8+(fine.r-.47)*.2,some=smoothstep(.36,.56,mid.r*.6+big.g*.4),joint=1.-smoothstep(.0,.26,e2);a*=1.-.50*joint*some;
        // Moss and lichen where it is damp and looks up; rust that has run down from the iron.
        float moss=(.30+.70*smoothstep(.34,.58,fine.g*.6+mid.a*.5))*smoothstep(.58,.80,mid.g*.35+fine.a*.38+max(0.,nW.y)*.58+big.a*.14);
        float spot=smoothstep(.60,.68,trit(p*.33+.15,w).r+(fine.r-.47)*.3);
        a=pow(a*1.42,vec3(2.2))*.80;a=mix(a,mix(vec3(.030,.046,.012),vec3(.110,.125,.032),fine.r),moss*.80);a=mix(a,mix(vec3(.17,.155,.075),vec3(.20,.085,.022),step(.6,big.a+.2*mid.r)),spot*.32*near);
        float wet=smoothstep(.56,.76,tex(vec2(p.x+p.z,p.y*.05)*.29).r*.7+big.r*.35)*(1.-max(nW.y,0.));a=mix(a,a*vec3(.62,.42,.28),wet*.55);
        // Dressed smooth, dark green, in slabs of all sizes, a worn band of iron round it: no pick holds there. (h.w: .5 at its rim, so many metres in.)
        float sl=smoothstep(.485,.515,h.w),rough=.93,metal=0.;
        if(sl>0.){
          vec2 q=p.xy/vec2(2.7,1.65);float row=floor(q.y);q.x+=fract(sin(row*7.31)*91.7)*.8;float wide=.32+.36*fract(sin(dot(floor(q),vec2(3.1,9.7)))*517.3);vec2 f=fract(q);float right_=step(wide,f.x);f.x=mix(f.x/wide,(f.x-wide)/(1.-wide),right_);vec2 cell=vec2(floor(q.x)*2.+right_,row),m=vec2(mix(wide,1.-wide,right_)*2.7,1.65);
          vec2 j=min(f,1.-f)*m;float gap=min(j.x,j.y)+(fine.g-.32)*.018,id2=fract(sin(dot(cell,vec2(12.98,78.23)))*43758.5),cut=1.-smoothstep(.012,.026,gap),bev=smoothstep(.075,.03,gap)*(1.-cut);vec4 v=trit(vec3(p.x*.9,p.y*.13,p.z*.9)+id2*7.,w);
          vec3 g=mix(vec3(.012,.024,.020),vec3(.030,.054,.044),smoothstep(.3,.7,mid.r*.6+fine.r*.4))*(.62+.75*id2);g=mix(g,vec3(.050,.032,.016),smoothstep(.55,.74,v.r)*.55);g*=1.-.5*smoothstep(.55,.72,trit(p*.47+.7,w).r)*near;g+=vec3(.028,.042,.034)*bev*smoothstep(.35,.7,fine.r+mid.g*.4);
          float green=smoothstep(.40,.62,mid.g*.5+fine.a*.35+.25*smoothstep(.12,.0,gap));g=mix(g,vec3(.040,.058,.014)*(.5+fine.r),green*.55);g*=1.-.85*cut;
          vec3 M=normalize(nW+(X*(id2-.5)+B*(fract(id2*7.3)-.5))*.07+(X*(fine.g-.32)+B*(fine.r-.47))*.10+(X*sign(f.x-.5)*step(j.x,j.y)+B*sign(f.y-.5)*step(j.y,j.x))*bev*.35);rough=.32+.25*mid.r+.3*green;metal=.22;
          float band=1.-smoothstep(.235,.25,h.w-.5),e3=abs(h.w-.5-.12);if(band>0.){float t2=dot(p.xy,vec2(1.)),riv=smoothstep(.040,.030,length(vec2(fract(t2/.42)-.5,0.)*.42+vec2(0.,e3)));vec3 i=mix(vec3(.030,.026,.022),vec3(.075,.060,.046),smoothstep(.3,.7,fine.r*.6+mid.g*.4));i=mix(i,vec3(.15,.068,.028),smoothstep(.54,.70,mid.r*.5+fine.g*.7)*.5);i+=vec3(.12,.10,.08)*(smoothstep(.095,.112,e3)*(1.-smoothstep(.115,.125,e3))+riv*.7);g=mix(g,i,band);rough=mix(rough,.48,band);metal=mix(metal,.6,band);M=normalize(mix(M,nW+(X*(fine.g-.32)+B*(fine.r-.47))*.3,band));}
          N=normalize(mix(N,M,sl));a=mix(a,g,sl);rough=mix(.93,rough,sl);metal*=sl;}
        gl_FragColor=vec4(develop(air(shine(p,N,V,a,rough,metal,h.z*(1.-.25*crack),sunlit(p,normalize(nW))),p)),1.);
      }`});
  return {metal,stone};
}
