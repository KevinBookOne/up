'use strict';
// THE SAIL: its stuffs and its light, as text for the graphics card (foe-sail-look.js; W/new/sail/make/draw.js without a browser). ENV: what the place gives: sun, SUNC, SKYC, DARK, light(n, open, sun), sunny(n), finish(c).
// q: metres across and along on it, metres to an edge, stuff; tell: which one, along the limbs 0..1 (s), thickness or side, -; slack: how much of its width the skin has just now (less than 1: it lies in folds).
const sailGlsl=(()=>{
  const S=sailForm.STUFF;
  const VERT=`attribute vec4 q,tell;attribute vec2 slack;uniform mat4 here;varying vec3 vF,vW,vN;varying vec4 vQ,vT;varying vec2 vS;void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;vQ=q;vT=tell;vS=slack;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const SHADE='void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}';
  // red: how strong it flushes; run: how far out along the limbs the red has come (0 knot .. 1 tips); beat: its heart just now; bare: the heart lies open; shut: 1: a bud, or closed round you: dark inside; dead: the blood has gone out of it; inside: 1: you are in it.
  const BASE=`precision highp sampler3D;uniform sampler3D noiseMap;uniform sampler2D selfMap;uniform mat4 selfMat;uniform float red,run,beat,bare,shut,dead,inside,time;uniform vec3 core;
    vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}
    // Its own shadow on itself.
    float own(vec3 n){vec3 s=(selfMat*vec4(vF,1.)).xyz;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,sl=1.-abs(dot(n,sun));for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*.0065,b=t+float(i)*2.39996;a+=step(s.z-.0045-.010*sl,texture2D(selfMap,s.xy+vec2(cos(b),sin(b))*r).r);}return a/14.;}`;
  const FRAG=env=>`${env}
    varying vec3 vN;varying vec4 vQ,vT;varying vec2 vS;${BASE}
    // Lines that branch: where two noises pass through their middle. w: how wide.
    float line(float a,float w){float e=fwidth(a)*1.2,d=abs(a-.5);return .62*(1.-smoothstep(w*.35,w*.8+e+.003,d))+.38*(1.-smoothstep(w*.5,w*2.+e+.016,d));}/* (a fine dark thread, round it a soft stain: it lies under the skin) */
    void main(){int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),fine=1.-smoothstep(5.,18.,away),near=1.-smoothstep(1.5,6.,away),id=vT.x,along=vT.y;vec3 n=normalize(vN),to=normalize(cameraPosition-vW);
      float face=dot(n,to);bool cup=face<0.;if(cup)n=-n;/* (cup: one looks into its open side) */
      vec2 m=vQ.xy;vec3 P=vec3(m,id*13.7),col,nl=n;float ro=.55,thin=0.,ao=1.,wet=0.,k0=sunny(n),k=k0*own(n),flush=0.,vein=0.;vec3 glow=vec3(0.);
      vec4 g1=G(P,.62),g2=G(P.zxy+3.,.21),g3=G(P+7.,.070),g4=G(P.yzx,.024);g3=mix(vec4(0.,0.,0.,.5),g3,fine);g4=mix(vec4(0.,0.,0.,.5),g4,near);
      float wave=smoothstep(run+.06,run-.34,along),front=exp(-pow((along-run)/.13,2.));flush=red*(wave*(.42+.58*beat)+.85*front*step(-.05,run));/* the red that runs out from its middle */
      if(s==${S.SKIN}||s==${S.HEM}){
        // THE SKIN: thin, dry on its back, wet and full of blood in its cup; light comes through it; the veins do not let it through.
        float a=vQ.x/max(.25,along*5.1);/* across: -.5 .. .5 from limb to limb */
        // (Veins come out of the limbs and branch towards the hem.)
        vec3 q=vec3(m.x*1.5+.20*(g1.a-.5)*2.,m.y*.34,id*9.);float gone=smoothstep(.40,.56,G(vec3(m.x*.9,m.y*.8,id*3.+1.),.5).a),gone2=smoothstep(.46,.60,G(vec3(m.x*1.3+5.,m.y*1.1,id*3.+2.),.3).a),big=line(G(q,.40).a,.0045+.0095*(1.-along))*mix(1.,.45+.55*gone,smoothstep(.15,.5,along)),mid=line(G(vec3(m.x*2.1,m.y*.62,id*5.+3.)+.06*g2.xyz,.24).a,.006)*.62*gone2,few=line(G(vec3(m.x*2.,m.y*.9,id*4.)+.03*g3.xyz,.10).a,.010)*.24*fine*(1.-gone2);/* (they run out along it and lose themselves: no closed rings) */vein=max(big,max(mid,few));
        vec3 dry=mix(vec3(.300,.235,.190),vec3(.585,.495,.410),clamp(g1.a*.75+g2.a*.55-.18,0.,1.)),raw=mix(vec3(.390,.275,.235),vec3(.610,.490,.415),clamp(g1.a*.6+g2.a*.6-.12,0.,1.));col=cup?raw:dry;
        // Old marks: pale scars, spots of age; darker near limbs and knot, where it is thicker.
        float limb=smoothstep(.17,.02,(.5-abs(a))*along*3.2),spot=smoothstep(.60,.72,g2.a*.6+g1.a*.4);col=mix(col,vec3(.215,.150,.120),spot*(cup?.20:.50));float scar=line(G(vec3(m.x*.5+m.y*.7,m.y*.15,id*21.),.5).a,.004)*smoothstep(.45,.6,g1.a);col=mix(col,vec3(.52,.42,.34),scar*.7*(cup?.3:1.));
        col=mix(col,vec3(.330,.062,.050),vein*(cup?.84:.50));col=mix(col,vec3(.38,.27,.22),limb*.40);
        // Folds: where it is slack it lies in creases that run along; drawn tight they are gone; fine lines always.
        float sl=clamp((1.-vS.x)*2.6,0.,1.),w=m.x*mix(34.,58.,smoothstep(.2,.9,along))/(.35+along*.9)+3.*g1.a+1.6*g2.a,cr=sin(w)+.45*sin(w*2.3+4.*g2.a),dcr=cos(w)+.6*cos(w*2.3+4.*g2.a);vec3 ax=normalize(cross(vec3(.2,.9,.1),n)+1e-4);
        vec3 tx=dFdx(vF)*dFdy(m.y)-dFdy(vF)*dFdx(m.y);tx=length(tx)>1e-9?normalize(mat3(here)*tx):ax;/* (across it, as it lies now) */
        nl=normalize(n+tx*dcr*(.08+.42*sl)*mix(1.,.35,smoothstep(8.,30.,away))-(g2.xyz*.10+g3.xyz*.16+g4.xyz*.14));col*=1.-(.10+.22*sl)*smoothstep(.2,1.3,cr);
        thin=mix(.92,.30,limb)*(1.-.72*vein)*(1.-.35*spot);if(s==${S.HEM}){thin=.25;col=mix(col,vec3(.30,.20,.15),.6);}
        ao=mix(1.,cup?mix(.16,.55,along):.9,shut)*mix(cup?.62:.9,1.,smoothstep(.0,.35,along));ro=cup?.42:.68;wet=cup?.55:.10;flush*=cup?.62:.34;flush*=.55+.9*vein+.35*limb;
      }
      else if(s==${S.LIMB}||s==${S.KNOT}){
        // LIMBS: pale skin over sinew, ringed, dark in its creases (as the climbing ones have it).
        vec4 b1=G(vec3(vQ.x*3.,vQ.y*2.2,id*7.),.5),b2=G(vec3(vQ.x*1.1,vQ.y*5.2+.25*g1.a,id*3.),.5);float ring=smoothstep(.43,.33,b2.a),fineR=smoothstep(.45,.30,G(vec3(vQ.x*2.,vQ.y*17.,id*5.),.42).a)*fine,side=abs(cos(vT.z*6.283));
        col=mix(vec3(.320,.255,.205),vec3(.640,.560,.460),clamp(b1.a*.75+.35*g2.a+along*.22,0.,1.));col=mix(col,vec3(.205,.135,.110),ring*.62);col=mix(col,vec3(.26,.17,.14),fineR*.32);col=mix(col,vec3(.34,.180,.150),(1.-smoothstep(.0,.34,along))*.34);
        float sinew=smoothstep(.35,.62,G(vec3(vQ.x*9.,vQ.y*.55,id),.55).a);col*=.86+.24*sinew;vein=line(G(vec3(vQ.x*2.6,vQ.y*.9,id*4.),.30).a,.012)*.7;col=mix(col,vec3(.20,.055,.045),vein*.55);
        nl=normalize(n-(b2.xyz*vec3(.32)+b1.xyz*.16+g2.xyz*.12+g3.xyz*.20+g4.xyz*.18));ro=.50;wet=.16;ao=mix(1.,.72,ring)*mix(1.,.62+.38*along,shut);if(s==${S.KNOT}){float z=vT.z;ao=mix(1.,.35,smoothstep(.55,1.,z));col*=mix(1.,.8,z);}thin=.10+.16*along;flush*=.38+.5*g2.a;
      }
      else if(s==${S.CLAW}){col=mix(vec3(.085,.060,.042),vec3(.020,.016,.014),smoothstep(.1,.7,along))*(.7+.6*g3.a);ro=.30;wet=.5;flush=0.;}
      else if(s==${S.LID}){
        // The lids over its heart: wet, thick, dark red at their rims.
        float t=vT.z;col=mix(vec3(.33,.165,.125),vec3(.235,.050,.038),smoothstep(.3,1.,t+.4*(g2.a-.5)));vein=line(G(vec3(m*2.2,id*8.),.16).a,.020);col=mix(col,vec3(.16,.022,.020),vein*.7);float w=m.x*60.+3.*g2.a;nl=normalize(n+vec3(.10*cos(w))-g2.xyz*.15-g3.xyz*.25);ro=.30;wet=.85;ao=mix(.55,1.,t);flush*=.9;thin=.2+.3*t;}
      else{
        // ITS RED MIDDLE: a tight wet sac, light in it as it beats: one looks into it.
        vec3 v=normalize(vF-core)*.5;vec4 h1=G(v+to*.03,.17),h2=G(v.zxy,.060);float ve=max(line(h1.a,.030),.7*line(h2.a,.030)*fine),into=max(0.,face<0.?-face:face);col=mix(vec3(.30,.020,.014),vec3(.52,.060,.036),h1.a);col=mix(col,vec3(.13,.008,.010),ve*.8);nl=normalize(n-h1.xyz*.16-h2.xyz*.14);ro=.20;wet=1.;ao=mix(.30,1.,bare);
        glow=mix(vec3(.95,.035,.016),vec3(1.9,.42,.10),smoothstep(.45,1.2,into*(.45+.75*beat)))*(.16+.80*into*into)*(1.-.62*ve)*(.40+.95*beat)*bare*(.35+red);flush*=.4;}
      if(dot(nl,to)<.02)nl=normalize(nl+to*(.04-dot(nl,to)));
      col=mix(col,vec3(dot(col,vec3(.35,.5,.15)))*vec3(1.02,.98,.90)*.92,dead*.62);
      vec3 l=light(nl,ao,k),back=light(-nl,mix(1.,.55,shut),k0*mix(1.,own(-n),.6)),c=col*l;
      // What shines through it: warm, red where there is blood.
      vec3 pass=mix(vec3(1.,.74,.60),vec3(1.,.50,.40),cup?.70:.30);c+=pow(col+.02,vec3(.9))*pass*back*thin*.50;
      vec3 r=reflect(-to,nl),h=normalize(sun+to);float nv=max(.05,dot(nl,to)),nh=max(0.,dot(nl,h)),a2=ro*ro,d=nh*nh*(a2*a2-1.)+1.,D=min(12.,a2*a2/(3.1416*d*d)),fz=.04+.96*pow(1.-nv,5.);
      c+=(SUNC*k*max(0.,dot(nl,sun))*D*.045+SKYC*ao*fz*(1.-ro)*(.55+.45*r.y))*(.18+wet);
      // Its heart's light on what is round it.
      vec3 vv=core-vF;float e=length(vv);vec3 cn=mat3(here)*vv/max(.01,e);if(s!=${S.HEART})c+=(col*1.3+.02)*vec3(1.15,.12,.060)*bare*(.30+.8*beat)*red*(.25+.75*max(0.,dot(nl,cn)))/(.10+e*e*2.4)*(cup||s!=${S.SKIN}?1.:thin*.45);
      c*=mix(vec3(1.),vec3(1.,.42,.36),min(1.,flush*(1.1+.8*g1.a)));/* (blood in it: the skin itself reddens, its marks stay) */c+=vec3(1.,.105,.060)*flush*(.10+.45*g1.a+.45*g2.a)*mix(.36,.36*(.35+1.5*vein+.5*smoothstep(.40,.62,g1.a*.5+g2.a*.5)),DARK)*(1.-.35*near*(1.-vein));/* (by night it stands in its veins: never one even red) */
      if(inside>0.)c*=mix(1.,.62+.38*smoothstep(1.9,.4,away),inside);
      gl_FragColor=vec4(finish(c+glow),1.);}`;
  // Its shadow on the rock: a net laid on it, each dot asks its shadow map.
  const NET='attribute vec3 w;uniform mat4 here;varying vec3 vF,vW,vN,vU;void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;vU=w;gl_Position=projectionMatrix*viewMatrix*f;}';
  const FALL=env=>env+`varying vec3 vN,vU;uniform sampler2D selfMap;uniform mat4 selfMat;uniform float deep;void main(){vec3 s=(selfMat*vec4(vF,1.)).xyz;float far=max(0.,s.z*deep-6.),a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,w=.0030+.0024*far;for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.)*w,b=t+float(i)*2.39996;a+=step(texture2D(selfMap,s.xy+vec2(cos(b),sin(b))*r).r,s.z-.004);}a/=16.;float e=(1.-smoothstep(.84,.99,max(abs(vU.x),abs(vU.y))))*vU.z;vec3 n=normalize(vN);a*=e*(1.-DARK)*(a>.001?sunny(n):0.)*smoothstep(-.05,.25,dot(n,sun))*exp(-far*.035);if(a<.004)discard;gl_FragColor=vec4(mix(vec3(1.),vec3(.44,.45,.52),a),1.);}`;
  // The shine round its heart, always towards you.
  const GLOWV='uniform vec3 at;uniform float big;varying vec2 q;varying vec3 vF,vW;uniform mat4 here;void main(){q=position.xy;vec4 f=vec4(at,1.),e=viewMatrix*f;float d=length(e.xyz),o=min(d*.6,3.);e.xyz*=1.-o/d;e.xy+=position.xy*big*(1.-o/d);/* (before its limbs, as large as if it were at its heart: no edge where they cross it) */vF=f.xyz;vW=(here*f).xyz;gl_Position=projectionMatrix*e;}',GLOWF=env=>env+'varying vec2 q;uniform float much;void main(){float r=length(q);if(r>1.)discard;gl_FragColor=vec4(vec3(1.,.085,.035)*much*exp(-r*r*4.2)*(1.-smoothstep(.7,1.,r)),1.);}';
  return {VERT,SHADE,FRAG,NET,FALL,GLOWV,GLOWF};
})();
if(typeof module!=='undefined')module.exports={sailGlsl};
