'use strict';
// HOW THE FALSE STONE LOOKS (false-stone.js). Shut, it is a boulder of his own rock. It breaks open along the lines one could have seen: three pieces of its back, one on each elbow, one before its face; between them comes out what lives in there: old, broad, slow, with a skin like dry leather full of grit, and small dark eyes.
// falseStoneForm: its triangles (pure): build(kind) -> {P, N: a place and its way out, told from bone S[0], P2: the same place told from bone S[1], S: [bone, other bone, how much of the other, what it is: 0 stone, 1 skin, 2 horn, 3 eye], T: where in the stuff it is (x, y, z), and how open it lies there, E: [how far from the line round its piece (m), 0: broken face inside .. 1: weathered outside], I}; lies(b, i, A): where corner i is, with the bones A (falseStoneBones.pose).
// falseStoneLook(scene, level, H): draws a herd: each is one mesh; one more lies on the rock under it: its bed, its shadow. Lit by his world where he is the great giant, else by the small leg's own sun. Browser only.
const falseStoneForm=(()=>{
  const R=falseStoneRules,{add,sub,dot,cross,unit,mix,ease,cl,noise}=R,{sin,cos,abs,max,min,PI,hypot,sqrt,pow,exp,sign,tan}=Math;
  class Bag{constructor(){this.P=[];this.N=[];this.P2=[];this.S=[];this.T=[];this.E=[];this.I=[];}
    v(p,n,b=0,o={}){this.P.push(...p);this.N.push(...n);this.P2.push(...(o.p2||p));this.S.push(b,o.b2??b,o.w||0,o.kind||0);this.T.push(...(o.t||p),o.open??1);this.E.push(o.edge??1,o.face??1);return this.P.length/3-1;}}
  const table=(T,x)=>{let i=1;while(i<T.length-1&&T[i][0]<x)i++;const a=T[i-1],b=T[i],k=cl((x-a[0])/(b[0]-a[0])),s=k*k*(3-2*k)*.6+k*.4;return a.map((v,j)=>j?mix(v,b[j],s):x);};
  // A net of rows x rings: at(j, i) -> place; put(place, way out, j, i) -> corner. (closed: the last ring is the first one.)
  function net(b,rows,ring,at,put,flip=false){
    const o=b.P.length/3,m=ring+1,g=[];for(let j=0;j<=rows;j++)for(let i=0;i<=ring;i++)g.push(at(j,i%ring));
    const q=(j,i)=>g[max(0,min(rows,j))*m+((i%ring)+ring)%ring];for(let j=0;j<=rows;j++)for(let i=0;i<=ring;i++){const u=sub(q(j,i+1),q(j,i-1)),v=sub(q(j+1,i),q(j-1,i));let n=cross(u,v);if(hypot(...n)<1e-9)n=j<rows/2?sub(q(0,0),q(2,0)):sub(q(rows,0),q(rows-2,0));n=unit(n);if(flip)n=n.map(v=>-v);put(q(j,i),n,j,i);}
    for(let j=0;j<rows;j++)for(let i=0;i<ring;i++){const a=o+j*m+i,c=a+1,d=a+m,e=d+1;if(flip)b.I.push(a,d,c,c,d,e);else b.I.push(a,c,d,c,e,d);}
  }
  // One piece of its shell: seen from its middle, as far as it goes on each way.
  function piece(b,kind,i,n){
    const f=(x,y,z)=>R.piece(kind,i,x,y,z),c=R.MIDDLE[i],at=d=>{let t=.02,q=0;for(let s=0;s<40;s++){q=f(c[0]+d[0]*t,c[1]+d[1]*t,c[2]+d[2]*t);if(q>-.002)break;t+=max(.012,-q*.8);}let a=max(0,t-.05),e=t;for(let s=0;s<7;s++){const m=(a+e)/2;if(f(c[0]+d[0]*m,c[1]+d[1]*m,c[2]+d[2]*m)>0)e=m;else a=m;}return [c[0]+d[0]*a,c[1]+d[1]*a,c[2]+d[2]*a];};
    const bone=i;for(let s=0;s<6;s++){const o=b.P.length/3,m=n+1;for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const u=tan((x/n*2-1)*PI/4),v=tan((y/n*2-1)*PI/4),d=unit([[1,u,v],[-1,-u,v],[-u,1,v],[u,-1,v],[-v,u,1],[v,u,-1]][s]),p=at(d),e=.007,g=f(...p),N=unit([f(p[0]+e,p[1],p[2])-g,f(p[0],p[1]+e,p[2])-g,f(p[0],p[1],p[2]+e)-g]),h=R.shell(kind,...p),line=-R.cut(i,...p);
        const face=ease(-.040,-.010,h);b.v(p,N,bone,{edge:face>.5?max(0,line):0,face,open:mix(.62,1,face)*mix(.62,1,ease(0,.16,p[2]))});}
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=o+y*m+x,c=a+1,d=a+m,e=d+1;b.I.push(a,c,d,c,e,d);}}
  }
  // A small stone grown into its skin: at p, out along n, so large.
  function grit(b,bone,p,n,r,die){const X=unit(cross(abs(n[1])<.9?[0,1,0]:[1,0,0],n)),Y=cross(n,X),K=8,o=b.P.length/3,hang=die*19;for(let j=0;j<=3;j++)for(let i=0;i<=K;i++){const f=(i%K)/K*2*PI,e=[.0,.55,.95,1.05][3-j],h=[.66,.52,.12,-.3][3-j],w=r*e*(1+.42*noise(cos(f)*1.3+hang,sin(f)*1.3,die*7+j*.4)),q=add(add(add(p,X,cos(f)*w*(.8+.5*((hang*7)%1))),Y,sin(f)*w*1.15),n,h*r*(1+.35*noise(cos(f)*1.5+hang,sin(f)*1.5,2)));b.v(q,unit(add(add(n,X,cos(f)*e*.9),Y,sin(f)*e*.9)),bone,{t:q.map(v=>v+die*3),open:j<1?.45:1,edge:.3,face:.58});}
    for(let j=0;j<3;j++)for(let i=0;i<K;i++){const a=o+j*(K+1)+i,c=a+1,d=a+K+1,e=d+1;b.I.push(a,c,d,c,e,d);}}
  // Its head, in its own metres: 0: where the skull begins, y to its nose. Rows: [y, half as wide, its top, its underside].
  const SKULL=[[-.07,.130,.080,-.105],[.00,.158,.094,-.112],[.08,.182,.096,-.112],[.15,.176,.078,-.104],[.21,.150,.050,-.095],[.26,.112,.020,-.083],[.295,.064,-.012,-.070],[.312,.0,-.040,-.042]],EYE=[.153,.158,.026],BALL=.043,LIPS=y=>-.050-.022*ease(.17,.05,y)+.010*ease(.22,.31,y);
  function build(kind,fine=1){
    const b=new Bag(),big=Math.round(22*fine),small=Math.round(14*fine);for(let i=0;i<8;i++)piece(b,kind,i,i<3?big:small);b.stone=b.I.length;
    // ---------- its trunk: between the shell and the rock; its belly hangs a little under the rim ----------
    const TR=[[-.70,.05,.02],[-.60,.27,.12],[-.42,.42,.17],[-.1,.50,.19],[.25,.48,.185],[.48,.38,.17],[.62,.24,.14],[.70,.05,.03]],rows=34,ring=30;
    net(b,rows,ring,(j,i)=>{const y=mix(-.70,.70,j/rows),[,w,h]=table(TR,y),f=i/ring*2*PI,c=cos(f),s=sin(f),fold=1+.028*sin(y*42+.6*noise(c*2,y*3,1)*3)*(s<.2?1:.3)+.03*noise(c*2.2,y*5,s*2);return [w*sign(c)*pow(abs(c),.75)*fold,y,.125+h*(s>0?1+1.05*ease(.62,.30,abs(y)):1)*sign(s)*pow(abs(s),.8)*fold];/* (high enough to be seen in the gaps of its back) */},(p,n,j,i)=>{const y=p[1],a=y<0?ease(-.16,-.38,y):ease(.16,.38,y);b.v(p,n,1,{b2:y<0?2:0,w:a,kind:1,open:.30+.35*ease(.1,-.05,p[2])});},true);
    // ---------- its neck: from the front piece to the skull ----------
    {const NR=16,NN=20,OFF=[0,R.HEAD[1]+R.OUT,R.HEAD[2]+.02];net(b,NR,NN,(j,i)=>{const s=j/NR,f=i/NN*2*PI,y=mix(.44,.84,s),w=mix(.215,.142,ease(0,.9,s))*(1+.035*sin(s*30)*(1-s*.4)),h=mix(.165,.100,ease(0,.95,s))*(1+.05*sin(s*30+.5)*(sin(f)<.3?1:.35)*(1-s*.5));return [w*cos(f),y,.135+h*sin(f)-.012*sin(s*PI)*(sin(f)<0?1:0)];},(p,n,j)=>{const s=j/NR;b.v(p,n,0,{p2:sub(p,OFF),b2:8,w:ease(.12,.85,s),kind:1,t:[p[0]*1.1,p[1]+2,p[2]],open:.45+.45*s});},true);}
    // ---------- its head ----------
    {const HR=38,HN=44,at=(j,i)=>{const y=mix(-.07,.312,pow(j/HR,.86)),[,w,t,u]=table(SKULL,y),f=i/HN*2*PI,c=cos(f),s=sin(f),m=(t+u)/2,h=(t-u)/2;let x=w*sign(c)*pow(abs(c),.72),z=m+h*sign(s)*pow(abs(s),.82);const lip=LIPS(y),jaw=ease(.01,-.012,z-lip)*ease(.03,.10,y);x*=1-.075*jaw;const g=ease(.020,.004,abs(z-lip))*ease(.05,.11,y)*.006;x-=sign(x)*g;
        // Round each eye a thick rim; over it a brow.
        for(const q of [-1,1]){const d=hypot(x-EYE[0]*q,y-EYE[1],z-EYE[2]);const o=.013*exp(-(((d-.052)/.014)**2))*(z>EYE[2]?1:.7)+.012*exp(-(((z-.066)/.016)**2)-((y-.135)/.055)**2)*(abs(x)>.08?1:0);if(x*q>0)x+=q*o;}
        const r=.006*noise(x*16,y*16,z*16);return [x*(1+r*4),y,z+r];};
      net(b,HR,HN,at,(p,n)=>{const d=min(hypot(p[0]-EYE[0],p[1]-EYE[1],p[2]-EYE[2]),hypot(p[0]+EYE[0],p[1]-EYE[1],p[2]-EYE[2]));b.v(p,n,8,{kind:1,t:[p[0],p[1]+4,p[2]],open:mix(.5,1,ease(-.06,.06,p[1]))*mix(.45,1,ease(.030,.052,d)),edge:p[2]-LIPS(p[1]),face:ease(.04,.09,p[1])});},true);
      for(const q of [-1,1]){const K=14;net(b,K,18,(j,i)=>{const a=j/K*PI,f=i/18*2*PI;return [EYE[0]*q-.004*q+BALL*sin(a)*cos(f),EYE[1]+BALL*sin(a)*sin(f),EYE[2]+BALL*cos(a)];},(p,n)=>{const o=unit([p[0]-EYE[0]*q+.004*q,p[1]-EYE[1],p[2]-EYE[2]]);b.v(p,o,8,{kind:3,t:[o[0]*q,o[1],o[2]]});},true);}
      for(const [x,y,z,r,d] of [[.150,.045,.030,.030,.1],[-.152,.05,.02,.027,.3],[.165,.0,-.03,.024,.5],[-.160,-.005,-.045,.028,.7],[.165,.03,-.02,.02,.9]])grit(b,8,[x,y,z],unit([x,0,z*1.5+.02]),r,d);}
    // ---------- its tail ----------
    {const K=16;net(b,K,14,(j,i)=>{const s=j/K,f=i/14*2*PI,r=mix(.150,.022,pow(s,.85))*(1+.05*sin(s*40));return [r*cos(f)*1.15,-.50*s+.06,r*sin(f)*.85];},(p,n,j)=>b.v(p,n,9,{kind:1,t:[p[0],p[1]-3,p[2]],open:.5+.5*j/K}));for(let i=0;i<6;i++)grit(b,9,[(i%2?1:-1)*.045*(1-i/8),-.03-.075*i,.105-.014*i],[0,0,1],.042-.0045*i,i*.13);}
    // ---------- its legs ----------
    const LEG=[[-.14,.150,.135],[.05,.152,.152],[.22,.126,.138],[.39,.112,.122],[.49,.116,.124],[.62,.124,.116],[.78,.104,.096],[.93,.082,.080],[1.02,.078,.074]],L=R.UPPER+R.LOWER;
    R.LEGS.forEach((l,q)=>{
      const U=10+q*4,rows=30,ring=18,die=q*5.3;
      net(b,rows,ring,(j,i)=>{const s=mix(-.14,L+.03,j/rows),[,w,h]=table(LEG,s),f=i/ring*2*PI,wr=.05*exp(-(((s-R.UPPER)/.09)**2))*sin(s*95)*(sin(f)<.2?1:.2),r=1+wr+.045*noise(cos(f)*1.7+die,s*7,sin(f)*1.7);return [w*cos(f)*r,s,h*sin(f)*r];},(p,n)=>b.v(p,n,U,{b2:U+1,p2:[p[0],p[1]-R.UPPER,p[2]],w:ease(R.UPPER-.12,R.UPPER+.12,p[1]),kind:1,t:[p[0]+die,p[1],p[2]],open:.45+.55*ease(-.02,.3,p[1])}),true);
      for(let i=0;i<14;i++){const s=[.17,.28,.62,.72,.67,.80,.89,.21,.33,.65,.76,.70,.85,.92][i],low=s>R.UPPER,[,w,h]=table(LEG,s),f=PI/2+[-.5,.6,.35,-.45,1.1,.1,-.8,.2,-.2,-.9,.7,-.05,.9,.4][i];grit(b,low?U+1:U,[w*.93*cos(f),low?s-R.UPPER:s,h*.93*sin(f)],unit([cos(f),0,sin(f)]),[.030,.024,.034,.028,.022,.026,.018,.017,.020,.021,.018,.015,.016,.014][i],die+i*.17);}
      // Its foot: a pad, the heel, four toes that grip, each with a claw that goes into the rock.
      const F=U+2,ball=(c,r,o)=>net(b,10,16,(j,i)=>{const a=j/10*PI,f=i/16*2*PI,k=1+.07*noise(cos(f)*2+die,sin(f)*2,a*2);return [c[0]+r[0]*sin(a)*cos(f)*k,c[1]+r[1]*sin(a)*sin(f)*k,c[2]+r[2]*cos(a)];},(p,n)=>b.v(p,n,F,{kind:1,t:[p[0]+die,p[1]+7,p[2]],open:.55+.45*ease(0,.06,p[2]),...o}),true);
      ball([0,-.045,.092],[.080,.080,.078]);ball([0,.0,.040],[.128,.130,.062]);
      [-1.02,-.36,.32,.96].forEach((a,t)=>{
        const len=[.120,.138,.136,.114][t],ca=cos(a),sa=sin(a),base=[sa*.072,ca*.058-.055,.004],K=11,line=u=>{const y=len*u,z=.018*sin(PI*min(1,u*1.05))-.040*u*u;return [base[0]+sa*y,base[1]+ca*y,z];},rad=u=>(.050-.017*u)*(1+.09*sin(u*17))*(u>.94?.8:1);
        const tube=(line,rad,K,N,o)=>net(b,K,N,(j,i)=>{const u=j/K,c=line(u),d=unit(sub(line(min(1,u+.03)),line(max(0,u-.03)))),x=[ca,-sa,0],z=cross(x,d),f=i/N*2*PI,r=rad(u)*(j===K?.02:1);return add(add(c,x,cos(f)*r),z,sin(f)*r*.92);},(p,n)=>b.v(p,n,F+1,{t:[p[0]+die,p[1]+9,p[2]],open:.75,...o}),true);
        tube(line,rad,K,10,{kind:1});const e=line(1),claw=u=>[e[0]+sa*(.074*sin(u*1.35)-.014),e[1]+ca*(.074*sin(u*1.35)-.014),e[2]+.016-.074*(1-cos(u*1.45))*1.05];tube(claw,u=>.0235*pow(1-u,.72)+.0015,7,8,{kind:2});grit(b,F+1,[base[0]+sa*len*.42,base[1]+ca*len*.42,.045],[0,0,1],.026,die+t*.21);});
    });
    return b;
  }
  // Where corner i is (as the shader below does it): for checks and pictures without a browser.
  function lies(b,i,A){
    const j=i*3,m=(n,p,w)=>[0,1,2].map(r=>A[n*16+r]*p[0]+A[n*16+4+r]*p[1]+A[n*16+8+r]*p[2]+w*A[n*16+12+r]),p=[b.P[j],b.P[j+1],b.P[j+2]],n=[b.N[j],b.N[j+1],b.N[j+2]],w=b.S[i*4+2],B=b.S[i*4],C=b.S[i*4+1];let q=m(B,p,1),g=m(B,n,0);if(w>0){const h=m(C,[b.P2[j],b.P2[j+1],b.P2[j+2]],1),e=m(C,n,0);q=q.map((v,r)=>mix(v,h[r],w));g=g.map((v,r)=>mix(v,e[r],w));}return {p:q,n:unit(g)};
  }
  // A real stone: the same boulder, whole; cracked where the living one has its seams, so that nobody tells them by that.
  function whole(kind){const b=new Bag(),c=[0,0,.25],n=30;for(let s=0;s<6;s++){const o=b.P.length/3,m=n+1;for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const u=tan((x/n*2-1)*PI/4),v=tan((y/n*2-1)*PI/4),d=unit([[1,u,v],[-1,-u,v],[-u,1,v],[u,-1,v],[-v,u,1],[v,u,-1]][s]),f=(x,y,z)=>max(R.shell(kind,x,y,z),-.1-z);let a=0,e=1.6;for(let i=0;i<16;i++){const q=(a+e)/2;if(f(c[0]+d[0]*q,c[1]+d[1]*q,c[2]+d[2]*q)>0)e=q;else a=q;}const p=add(c,d,a),h=.007,g=f(...p);const [edge,face]=R.seams(...p);/* (signed, so that the line between two corners is where it is) */b.v(p,unit([f(p[0]+h,p[1],p[2])-g,f(p[0],p[1]+h,p[2])-g,f(p[0],p[1],p[2]+h)-g]),0,{edge,face,open:mix(.6,1,ease(0,.2,p[2]))});}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=o+y*m+x,c=a+1,d=a+m,e=d+1;b.I.push(a,c,d,c,e,d);}}return b;}
  return {Bag,build,whole,lies,EYE,BALL,LIPS};
})();

// ---------- the stuffs, and the light on them ----------
const falseStoneStuff=typeof THREE==='undefined'?null:(()=>{
  // LEG: the small leg: his stone there and its light, word for word as giant-art.js has them, so that nobody sees a difference.
  const LEG=look=>look.common+look.world+`
    uniform sampler2D colorMap;uniform vec2 lit;uniform float tone;
    vec3 tri(vec3 v,vec3 w){return texture2D(colorMap,v.zy).rgb*w.x+texture2D(colorMap,v.xz).rgb*w.y+texture2D(colorMap,v.xy).rgb*w.z;}
    vec4 trit(vec3 v,vec3 w){return tex(v.zy)*w.x+tex(v.xz)*w.y+tex(v.xy)*w.z;}
    // His rock at q (its own metres), l: its way out there in those, N: in the world.
    vec3 stoneAt(vec3 q,vec3 l,inout vec3 N,float far,float moss_){
      vec3 w=pow(abs(l),vec3(4.));w/=w.x+w.y+w.z;float near=1.-smoothstep(12.,40.,far);vec4 big=trit(q*.043,w),mid=trit(q*.17,w),fine=trit(q*.62+.3,w);
      float bed=q.y*(.8+1.1*fract(tone*7.3))+big.r*4.4+(tone-.5)*5.+dot(q.xz,vec2(tone-.5,fract(tone*3.7)-.5))*1.1,layer=fract(bed);
      vec3 a=mix(vec3(.45,.415,.36),vec3(.61,.52,.40),smoothstep(.2,.8,big.g*.5+tone*.6));a*=.84+.22*fract(sin(floor(bed)*12.98+tone*7.)*43758.5);
      a*=.36+1.25*dot(tri(q*.36,w),vec3(.55));a*=.78+.44*dot(tri(q*1.2+.3,w),vec3(.333));a*=1.-.22*(1.-smoothstep(0.,.07,min(layer,1.-layer)))*near*smoothstep(.36,.6,mid.r+fine.g*.4);
      vec3 T=normalize(cross(vec3(0.,1.,.001),N)),B=cross(N,T),n0=N;N=normalize(N+(T*(mid.r-.47)+B*(mid.a-.4))*1.3+(T*(fine.g-.32)+B*(fine.r-.47))*.8*near);
      float close=1.-smoothstep(3.,11.,far);if(close>0.){vec4 g=trit(q*1.1+.6,w),h=trit(q*.8+.15,w);a*=1.+close*.16*(dot(tri(q*2.6+.1,w),vec3(3.))-1.);N=normalize(N+(T*(g.g-.32)+B*(g.r-.47))*.55*close);float spot=smoothstep(.63,.69,h.r+(g.r-.47)*.25);a=mix(a,mix(vec3(.25,.26,.18),vec3(.31,.26,.14),step(.62,tone)),spot*.4*close);
        vec3 z=tri(q*7.3+.2,w);a*=1.+close*.30*(dot(z,vec3(1.1))-1.);}
      float crack=1.-smoothstep(0.,.075,trit(q*.21+.2,w).b);a*=1.-.5*crack*near;
      float moss=moss_*smoothstep(.5,.68,trit(q*.35,w).r*.52+fine.a*.36+max(n0.y,0.)*.42+.06);return mix(a*2.35,vec3(.25,.34,.11)*(.6+.8*trit(q*1.5,w).r),moss*.95);}
    float sunny(vec3 p){return lit.y*cloudy(p+O,1.);}
    // a: a colour, N: as rough as it is, n: as it really is, open: how much sky it has, day: how much of the sun.
    vec3 lightOn(vec3 a,vec3 N,vec3 n,float open,float day,float far){float close=1.-smoothstep(3.,11.,far),c=.7+.3*min(1.,day*1.4);
      vec3 l=mix(vec3(1.0,.9,.68),vec3(.98,1.04,1.08),N.y*.5+.5)*mix(.5,1.,lit.x)*open*c*max(.40/* (straight down: never black) */,1.+close*(.75*dot(N,normalize(n*.7+vec3(-.25,.8,.3)))-.3))+vec3(1.6,1.32,.92)*max(0.,dot(N,sun))*day*(1.-.52*close);
      vec3 q=a*l;float top=max(q.r,max(q.g,q.b))-.42;if(top>0.)q*=(.42+top/(1.+1.5*top))/(.42+top);return q;}
    vec3 glint(vec3 N,vec3 to,float day,float open,float k){vec3 r=reflect(-to,N);float f=pow(1.-max(0.,dot(N,to)),4.);return k*((.03+.5*f)*mix(vec3(.22,.19,.13),vec3(.55,.62,.70),smoothstep(-.3,.6,r.y))*open+vec3(1.6,1.3,.9)*day*.5*pow(max(0.,dot(r,sun)),26.));}
    vec3 finish(vec3 c,float far){return air(c,far);}`;
  // HIM: the great giant: his world's own light (scene.js, night.js), told in the same words as LEG. (His stone is drawn by his own shader: stoneOnHim.)
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;uniform vec2 lit;uniform vec3 sunF;varying vec3 vW;
    float sunny(vec3 q0){vec3 n=normalize(vN);float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(p+n*.02,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    vec4 trit(vec3 v,vec3 w){v*=.5;return vec4(grain(v).a,grain(v.yzx+.3).a,grain(v.zxy+.6).a,grain(v.zyx+.9).a);}vec4 tex(vec2 v){return trit(vec3(v,.37)*2.,vec3(0.));}
    vec3 lightOn(vec3 a,vec3 N,vec3 n,float open,float day,float far){return a*.62*giantLight(vW,N,open,day);}
    vec3 glint(vec3 N,vec3 to,float day,float open,float k){vec3 r=reflect(-to,N);float f=pow(1.-max(0.,dot(N,to)),4.);return k*((.03+.5*f)*mix(vec3(.09,.08,.055),skyCol*1.3,smoothstep(-.3,.6,r.y))*open+sunCol*day*.35*pow(max(0.,dot(r,sun)),26.));}
    vec3 finish(vec3 c,float far){return show(air(c,vW));}`;
  const VERT=`attribute vec3 p2;attribute vec4 s,tt;attribute vec2 e;uniform mat4 B[${falseStoneBones.BONES}];uniform vec4 ground;uniform vec3 shift;varying vec3 p,vN,vL,vT;varying vec4 vS;varying float vH,vO;
    #ifdef ONHIM
    uniform mat4 here;varying vec3 vW;
    #endif
    void main(){mat4 a=B[int(s.x+.5)];vec4 q=a*vec4(position,1.);vec3 n=mat3(a)*normal;if(s.z>0.){mat4 b=B[int(s.y+.5)];q=mix(q,b*vec4(p2,1.),s.z);n=mix(n,mat3(b)*normal,s.z);}
      vH=dot(ground,q);vec4 f=modelMatrix*vec4(q.xyz,1.);p=f.xyz;vN=normalize(mat3(modelMatrix)*n);vL=normal;vT=tt.xyz+shift*step(s.w,.5);vS=vec4(s.w,tt.w,e);vO=step(s.x,2.5);
      #ifdef ONHIM
      vW=(here*f).xyz;vN=normalize(mat3(here)*mat3(modelMatrix)*n);
      #endif
      gl_Position=projectionMatrix*viewMatrix*f;}`;
  const FRAG=env=>`varying vec3 p,vN,vL,vT;varying vec4 vS;varying float vH,vO;`+env+`
    uniform vec4 hull;uniform float lid,wet,real,seed;
    float h1(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
    // Cells: how far from the edge between two, and which one.
    vec2 cells(vec3 q){vec3 i=floor(q),f=fract(q);float a=9.,b=9.,id=0.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 g=vec3(float(x),float(y),float(z)),o=g+.12+.76*vec3(h1(i+g),h1(i+g+57.),h1(i+g+113.))-f;float d=dot(o,o);if(d<a){b=a;a=d;id=h1(i+g+13.);}else if(d<b)b=d;}return vec2(sqrt(b)-sqrt(a),id);}
    vec3 bump(vec3 N,float h,float k){vec3 x=dFdx(HERE),y=dFdy(HERE),a=cross(y,N),b=cross(N,x);float d=dot(x,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g*k);}
    // How much of the sun its own back takes from a place.
    // The cracks of a real stone, where the living one has its seams: old, ragged, broken off here and there. e: metres to the two of them. -> 1: none.
    float worn(vec3 q,vec2 e){vec4 g=tex(q.xy*2.3+q.z),h=tex(q.yx*.55+q.z*.4+.3);float d=min(abs(e.x+(g.r-.47)*.05),abs(e.y+(g.g-.32)*.05));return mix(1.,smoothstep(.001,.007+.010*h.g,d),smoothstep(.36,.52,h.r));}
    float under(vec3 q){vec3 v=hull.xyz-q;float t=dot(v,SUNF);if(t<0.)return 0.;return 1.-smoothstep(hull.w*.70,hull.w*1.05,length(v-SUNF*t));}
    void main(){
      vec3 n=normalize(vN),N=n,to=normalize(EYE-HERE),col=vec3(0.),extra=vec3(0.);float far=length(EYE-HERE),fine=1.-smoothstep(3.,10.,far),open=vS.y,day=sunny(p)*(1.-under(p)*.70*(1.-vO));
      // (Right over the rock it is darker.)
      open*=mix(1.,.52+.48*smoothstep(-.03,.18,vH),step(real,.5));
      #ifdef ONHIM
      if(vS.x<.5)discard;
      #else
      if(vS.x<.5){
        col=stoneAt(vT,vL,N,far,real);
        // Where it breaks open: fresh and dark, with earth in it. Along the line: a dark hair, dirt beside it.
        float face=mix(smoothstep(.35,.75,vS.w),1.,real),line=mix(mix(1.,smoothstep(.0,.020,vS.z),face),worn(vT,vS.zw),real);vec3 earth=vec3(.330,.262,.188)*(.45+1.05*trit(vT*1.7,abs(vL)/(abs(vL.x)+abs(vL.y)+abs(vL.z))).r);
        col=mix(earth,col,face);col*=mix(mix(.40,.34,real),1.,line);open*=mix(.80,1.,face);
      }else
      #endif
      if(vS.x<1.5){
        // Old leather: large flat scales with grit between them, smaller where it bends; dust on all that stands up.
        vec3 q=vT;vec4 g=trit(q*.9+.2,vec3(.4,.3,.3)),g2=trit(q*2.7+.5,vec3(.3,.3,.4));vec2 c=cells(q*34.+(g.rgb-.5)*1.9),c2=cells(q*83.+3.);float s=smoothstep(.0,.26,c.x),s2=smoothstep(.0,.45,c2.x),h=s*.62+s2*.38*(.4+.6*s);
        col=mix(vec3(.150,.117,.085),mix(vec3(.225,.180,.130),vec3(.350,.290,.212),clamp(c.y*.45+g.r*1.1-.25,0.,1.)),s*.70+.30*s2);col*=.80+.5*g2.g;
        // (Dust from the rock lies on it.)
        col=mix(col,vec3(.40,.345,.265),smoothstep(.45,.85,n.y*.5+g.a*.7+s*.15)*.42);
        N=bump(n,h*.0050+g2.r*.004,fine);open*=.74+.26*s;extra=glint(N,to,day,open,.30*(.4+.6*s));
        // Its head: the line of its mouth, two nostrils.
        if(vT.y>3.7&&vT.y<4.5){float m=(1.-smoothstep(.0018,.0052,abs(vS.z)))*vS.w;vec2 z=vec2(abs(vT.x)-.034,vT.z+.006);float nose=1.-smoothstep(.006,.011,length(z*vec2(1.,1.4)));nose*=step(4.262,vT.y);col*=1.-.88*max(m,nose);open*=1.-.6*max(m,nose);
          float lip=exp(-pow((vS.z-.010)/.007,2.))*vS.w;col=mix(col,vec3(.300,.250,.190),lip*.5);}
      }else if(vS.x<2.5){vec4 g=trit(vT*3.,vec3(.4,.3,.3));col=mix(vec3(.050,.042,.034),vec3(.170,.145,.110),smoothstep(.4,.8,g.r))*(.8+.4*g.a);N=bump(n,g.g*.004,fine);extra=glint(N,to,day,open,.9);}
      else{
        // An eye: dark amber, the pupil lies flat; the lid comes down over it.
        vec3 q=normalize(vT),e=normalize(vec3(.80,.56,.18));float d=acos(clamp(dot(q,e),-1.,1.)),cut=mix(-1.2,.62,lid)-.30*pow(1.-max(0.,dot(q,e)),2.);
        if(q.z>cut){col=vec3(.150,.116,.084)*(.75+.5*trit(vT*.4,vec3(.4,.3,.3)).r);float w=sin((q.z-cut)*26.);col*=.8+.25*w;N=bump(n,w*.0015,fine);col*=mix(.45,1.,smoothstep(0.,.09,q.z-cut));}
        else{vec3 T=normalize(cross(vec3(0.,0.,1.),e)),U=cross(e,T);float x=dot(q,T),y=dot(q,U),pup=smoothstep(.13,.09,length(vec2(max(0.,abs(x)-.24),y*1.25)));float ray=.75+.35*sin(atan(y,x)*23.+3.*sin(atan(y,x)*7.));
          col=mix(vec3(.30,.150,.030)*ray,vec3(.055,.030,.012),smoothstep(.42,.72,d));col=mix(col,vec3(.006),pup);col*=1.-.65*smoothstep(.12,.0,cut-q.z);extra=glint(n,to,day,1.,2.6)+vec3(.9)*smoothstep(.975,.99,dot(reflect(-to,n),normalize(vec3(-.3,.8,.2)+sun*.6)))*.6;}
      }
      gl_FragColor=vec4(finish(lightOn(col,N,n,open,day,far)+extra,far),1.);}`;
  // THE ROCK UNDER IT: where it lies the rock is bare: a hollow of dark damp earth, small roots, a pale rim of dirt; and its shadow, wherever it is. (Colours times how thick, then how thick.) at: [a, b] on its patch; bed: A and B, from: where it is, as far as its rim: [a, b, which way, k], high: how far its rim is over the rock.
  const BED=env=>`varying vec3 p,vN;`+env+`
    varying vec2 at;varying float thin;uniform vec4 beds,from,hull;uniform vec2 high,laid;uniform float seed,rim[32];
    float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
    // How far a place is out of its outline (m).
    float edge(vec2 q,float th){float c=cos(th),s=sin(th);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)/from.w;float a=fract(atan(q.y,q.x)/6.28319)*32.,i=floor(a);return (length(q)-mix(rim[int(i)],rim[int(mod(i+1.,32.))],a-i))*from.w;}
    float under(vec3 q){vec3 v=hull.xyz-q;float t=dot(v,SUNF);if(t<0.)return 0.;return 1.-smoothstep(hull.w*.62,hull.w*1.12,length(v-SUNF*t));}
    vec4 two(vec2 v){return .5*(tex(v)+tex(mat2(.80,.60,-.60,.80)*v*1.13+.37));}// (its weave is not seen)
    void main(){vec3 n=normalize(vN);float far=length(EYE-HERE);vec4 g=two(at*.55),g2=two(at*1.9+.3),g3=two(at*5.3+.6);
      vec4 o=vec4(0.);vec3 col=vec3(0.);float k=0.;
      for(int i=0;i<2;i++){vec2 q=at-(i==0?beds.xy:beds.zw);float d=edge(q,i==0?laid.x:laid.y)+.05+(g.r-.5)*.12+(g2.g-.4)*.06,in_=1.-smoothstep(-.10,.0,d),rim=smoothstep(-.10,.01,d)*(1.-smoothstep(.03,.20,d));
        vec3 e=mix(vec3(.175,.134,.094),vec3(.400,.316,.224),smoothstep(.15,.85,g2.r*.7+g3.g*.6));
        // (A hollow: its upper rim keeps the light off, on the lower one it lies.)
        {float y=q.y/from.w,r=smoothstep(-.34,-.03,d);e*=mix(.86,y>0.?.50:1.30,r*min(1.,abs(y)*1.6));e*=1.-.35*smoothstep(.50,.62,g3.a)*smoothstep(-.02,-.2,d);}
        // Pale roots, thin as threads.
        float r1=abs(sin(q.x*13.+sin(q.y*7.+g.g*5.)*1.7+g2.a*2.)),r2=abs(sin(q.y*11.+sin(q.x*9.+g.r*5.)*1.6));e=mix(e,vec3(.34,.27,.18),(1.-smoothstep(.02,.07,min(r1,r2)))*smoothstep(.45,.6,g.a)*.7);
        vec3 c=mix(e,vec3(.47,.405,.300)*(.7+.6*g3.r),rim);float a=max(in_*.94,rim*(.35+.5*g2.a));col=mix(col,c,a);k=max(k,a);}
      vec3 N=normalize(n+(g2.rgb-.45)*.5);vec3 c=lightOn(col,N,n,.8,sunny(p),far);
      // Its shadow: close by, and where it keeps the sun off.
      float d=edge(at-from.xy,from.z),up=max(0.,high.x),near=(1.-smoothstep(-.04-.3*up,.05+.55*up,d))*(1.-.45*smoothstep(.1,.5,up))*mix(.55,1.,smoothstep(.0,.12,up)),line=(1.-smoothstep(.004,.026,abs(d-.004)+.020*g3.r))*(1.-smoothstep(.0,.10,up)),dark=max(max(near*.62,line*.80),under(p)*.50*lit.y*smoothstep(.0,.25,up+.05));
      float t=smoothstep(0.,1.,thin);k*=t;dark*=t;float A=1.-(1.-k)*(1.-dark);if(A<.004)discard;gl_FragColor=vec4(finish(c,far)*k*(1.-dark),A);}`;
  const BEDV=`attribute vec3 ab;varying vec3 p,vN;varying vec2 at;varying float thin;
    #ifdef ONHIM
    uniform mat4 here;varying vec3 vW;
    #endif
    void main(){vec4 f=modelMatrix*vec4(position,1.);p=f.xyz;vN=normalize(mat3(modelMatrix)*normal);at=ab.xy;thin=ab.z;
    #ifdef ONHIM
    vW=(here*f).xyz;vN=normalize(mat3(here)*vN);
    #endif
    gl_Position=projectionMatrix*viewMatrix*f;}`;
  const V4=THREE.Vector4,V3=THREE.Vector3,V2=THREE.Vector2;
  const NAMES='\n#ifdef ONHIM\n#define HERE vW\n#define EYE eyeW\n#define SUNF sunF\n#else\n#define HERE p\n#define EYE cameraPosition\n#define SUNF sun\n#endif\n';
  // His own rock (look.js, rock.js), for the stones of its back: told where in the stone a place is, not where on him (it takes its look along as it walks); without moss; dark where it breaks open.
  function stoneOnHim(host,part,U){
    const C=host.cubes,bad=[],put=(t,a,b)=>{if(!t.includes(a))bad.push(a);return t.replace(a,()=>b);};let f=C.text(false);
    f=put(f,'uniform mat4 joints[','varying vec3 vNl;varying vec4 vD;uniform float real;uniform mat4 joints[');f=put(f,'smoothstep(.505,.575,grow)','real*smoothstep(.505,.575,grow)');/* (its moss: with or without the camp fire's word before it: camp-fire.js) */f=put(f,'vec3 w=pow(abs(G),vec3(4.));','vec3 w=pow(abs(normalize(vNl)),vec3(4.));');
    f=put(f,'rock=mix(rock,rock*vec3(1.16,1.02,.84)','{float face=mix(smoothstep(.35,.75,vD.y),1.,real);rock=mix(vec3(.052,.038,.026)*(.5+1.2*l1),rock,face)*mix(.38,1.,mix(mix(1.,smoothstep(.0,.020,vD.x),face),1.,real));}rock=mix(rock,rock*vec3(1.16,1.02,.84)');
    if(bad.length)console.error('false stone: his rock shader has changed: '+bad.join(' | '));
    const h=host.world.giant.uniforms.home.value[part];return new THREE.ShaderMaterial({uniforms:{...C.U,...U,ring:{value:new V4(-1,150,0,0)},lie:{value:300},spot:{value:new V3(h.x,h.y,h.z)},bone:{value:part}},
      vertexShader:`attribute vec3 p2;attribute vec4 s,tt;attribute vec2 e;uniform mat4 B[${falseStoneBones.BONES}],here;uniform vec4 ground;uniform vec3 shift,spot,at0;uniform float bone,tone,real;varying vec3 vW,vN,vL,vP,vG,vF,vC,vNl;varying vec4 vI,vD;varying float vK,vS,vO;
        void main(){mat4 a=B[int(s.x+.5)];vec4 q=a*vec4(position,1.);vec3 n=normalize(mat3(a)*normal);float h=dot(ground,q);vec4 f=modelMatrix*vec4(q.xyz,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*n;vL=vG=n;vNl=normal;vC=tt.xyz+shift;vP=spot+at0*.1+vC*.1;vK=1.;vS=0.;vO=0.;vD=vec4(e,0.,0.);
          float open=tt.w*mix(1.,.40+.60*smoothstep(-.03,.22,h),step(real,.5));vI=vec4(bone,open*.92,tone,.12+.62*open);gl_Position=projectionMatrix*viewMatrix*f;}`,fragmentShader:giantCubes.eyes(f)});
  }
  // Its outline where it goes into the rock: how far from its middle, 32 ways round (m).
  const rimOf=kind=>{const R=falseStoneRules,o=new Float32Array(32);for(let i=0;i<32;i++){const f=i/32*2*Math.PI;let r=1.1;while(r>.3&&R.shell(kind,Math.cos(f)*r,Math.sin(f)*r,-R.LIES)>0)r-=.004;o[i]=r;}return o;};
  // host: {world, cubes}: the great giant's; null: the small leg.
  function materials(level,w,host,part){
    const k=w.c.k,U={B:{value:new Float32Array(falseStoneBones.BONES*16)},ground:{value:new V4()},shift:{value:new V3(w.c.kind*3.1,3+w.c.kind*7,1)},hull:{value:new V4()},lid:{value:0},real:{value:w.c.real?1:0},seed:{value:w.c.kind},wet:{value:0},lit:{value:new V2(.9,1)},tone:{value:.55+.13*w.c.kind},beds:{value:new V4()},from:{value:new V4()},high:{value:new V2()},laid:{value:new V2(w.c.th,w.own.to*Math.PI/180)},sunF:{value:new V3(.5,.6,-.62)},at0:{value:new V3()},rim:{value:rimOf(w.c.kind)}};
    const bed={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2};
    if(!host){const u={...level.look.U,...U},env=NAMES+LEG(level.look);return {U,body:new THREE.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:FRAG(env)}),bed:new THREE.ShaderMaterial({uniforms:u,vertexShader:BEDV,fragmentShader:BED(env),...bed}),stone:null};}
    const C=host.cubes.U,u={...U,here:C.here,eyeW:C.eyeW,nearMap:C.nearMap,nearMat:C.nearMat},make=(v,f,o={})=>{const m=host.world.shader({...o,uniforms:u,vertexShader:'#define ONHIM\n'+v,fragmentShader:'#define ONHIM\n'+NAMES+f(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;};
    return {U,body:make(VERT,FRAG),bed:make(BEDV,BED,bed),stone:stoneOnHim(host,part,U)};
  }
  // sort: 0: only what is stone, 1: only what is not; else all of it.
  const geometry=(b,sort)=>{const g=new THREE.BufferGeometry(),I=sort===undefined?b.I:[];if(sort!==undefined)for(let i=0;i<b.I.length;i+=3)if((b.S[b.I[i]*4+3]>.5?1:0)===sort)I.push(b.I[i],b.I[i+1],b.I[i+2]);for(const [k,a,n] of [['position',b.P,3],['normal',b.N,3],['p2',b.P2,3],['s',b.S,4],['tt',b.T,4],['e',b.E,2]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(new THREE.BufferAttribute(b.P.length/3>65535?new Uint32Array(I):new Uint16Array(I),1));return g;};
  return {materials,geometry};
})();

// ---------- one herd ----------
function falseStoneLook(scene,level,H){
  const R=falseStoneRules,F=falseStoneForm,B=falseStoneBones,S=falseStoneStuff,M4=THREE.Matrix4,V3=THREE.Vector3,{min,max}=Math,shapes=falseStoneLook.shapes||(falseStoneLook.shapes={}),FRO=new M4(),X=new M4(),M2=new M4(),v0=new V3(),SHOW=140,all=[],host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null;
  const shape=(c,sort)=>{const k=(c.real?'r':'')+c.kind+(sort??''),b=(c.real?'R':'B')+c.kind,T=falseStoneLook.forms||(falseStoneLook.forms={});return shapes[k]||(shapes[k]=S.geometry(T[b]||(T[b]=c.real?F.whole(c.kind):F.build(c.kind)),sort));};
  const add=(g,m,order,name)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=order;o.visible=false;o.name=name;scene.add(o);all.push(o);return o;};
  const shine=typeof shotShine!=='undefined'?shotShine(scene,H.list.length):null;
  const list=H.list.map(w=>{const m=S.materials(level,w,host,H.n);return {w,m,U:m.U,body:host&&w.c.real?null:add(shape(w.c,host?1:undefined),m.body,0,'false stone'),stone:m.stone?add(shape(w.c,0),m.stone,0,'false stone back'):null,bed:null,look:0,lit:null};});
  // The net that lies on his rock along its way.
  function lay(q){
    const P=q.w.patch,{a0,b0,nu,nv,H:h,ok}=P.grid,k=P.k,[bx,by]=P.B,L=Math.hypot(bx,by)||1,on=(a,b)=>{const t=max(0,min(1,(a*bx+b*by)/L/L));return Math.hypot(a-bx*t,b-by*t)<1.75*k;},p=[],n=[],ab=[],id=[],at=new Int32Array(nu*nv).fill(-1);
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=a0+i*P.G,b=b0+j*P.G;if(!on(a,b)||!ok[j*nu+i])continue;const o=P.up(a,b),e=R.sub(P.place(a,b,h[j*nu+i]),P.O);at[j*nu+i]=p.length/3;p.push(e[0]+o[0]*.022,e[1]+o[1]*.022,e[2]+o[2]*.022);n.push(...o);ab.push(a,b,0);}
    // (Thin towards its edge, wherever that is: its shadow ends softly.)
    {let f=[];const D=new Int16Array(nu*nv).fill(-1),W=7;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=j*nu+i;if(at[q]<0)continue;if(!i||!j||i===nu-1||j===nv-1||at[q-1]<0||at[q+1]<0||at[q-nu]<0||at[q+nu]<0){D[q]=0;f.push(q);}}
      for(let d=1;d<=W;d++){const g=[];for(const q of f)for(const e of [1,-1,nu,-nu])if(at[q+e]>=0&&D[q+e]<0){D[q+e]=d;g.push(q+e);}f=g;}for(let q=0;q<nu*nv;q++)if(at[q]>=0)ab[at[q]*3+2]=(D[q]<0?W:D[q])/W;}
    for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=at[j*nu+i],b=at[j*nu+i+1],c=at[(j+1)*nu+i],d=at[(j+1)*nu+i+1];if(a>=0&&b>=0&&c>=0&&d>=0)id.push(a,b,c,b,d,c);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('ab',new THREE.Float32BufferAttribute(ab,3));g.setIndex(id);q.bed=add(g,q.m.bed,1,'false stone bed');q.U.beds.value.set(...P.A,...(q.w.c.real?P.A:P.B));/* (a real one has the same ring round it: nobody tells them by that) */
  }
  function view(camera,dt,on){
    FRO.fromArray(H.fro);const E=camera.position;let sun=null;if(host){sun=v0.copy(host.world.U.sun.value).transformDirection(M2.copy(host.cubes.U.here.value).invert()).toArray();}
    for(const [i,q] of list.entries()){
      const c=q.w.c,P=q.w.patch,here=c.st!=='off';if(here&&!q.bed)lay(q);let far=1e9;if(here)far=v0.set(...c.O).applyMatrix4(FRO).distanceTo(E);const show=on&&here&&far<SHOW;for(const o of [q.body,q.stone,q.bed])if(o)o.visible=show;
      if(shine)shine.set(i,here?[v0.x,v0.y,v0.z]:[0,-1e4,0],.7*c.k,show&&far<60&&c.picks.length?.8:0);if(!show)continue;
      const U=q.U,A=U.B.value,n=c.n||c.N;if(c.real){if(!q.set){q.set=true;B.shellOf(c).forEach((f,j)=>{for(let r=0;r<3;r++)A[j*4+r]=f[r];});A[15]=1;}}else B.pose(c,A);
      const at=X.makeTranslation(...c.O).premultiply(FRO);if(q.body)q.body.matrix.copy(at);if(q.stone){q.stone.matrix.copy(at);U.at0.value.set(...P.O);}q.bed.matrix.copy(FRO).multiply(X.makeTranslation(...P.O));
      const g=P.lie(c.a,c.b,0),o=P.place(c.a,c.b,g.w),d=R.dot(R.sub(c.O,o),n);U.ground.value.set(n[0],n[1],n[2],d);U.lid.value=max(0,min(1,c.lid.x));
      v0.set(...R.add(c.O,c.N,.36*c.k)).applyMatrix4(FRO);U.hull.value.set(v0.x,v0.y,v0.z,.66*c.k);U.from.value.set(c.a,c.b,c.th+c.yaw.x,c.k);U.high.value.set(d/c.k-R.LIES-.01,0);if(c.st==='lies'||c.st==='settles')U.laid.value[c.at?'y':'x']=c.th;
      if(sun){U.sunF.value.set(...sun);continue;}
      if((q.look-=dt)<=0){q.look=.15;const w=way3(c.O,n),s=level.look.shade?level.look.shade(...w[0],w[1]):[.9,.4,1];if(!q.lit){q.lit=[s[0],s[2]];U.lit.value.set(s[0],s[2]);}else{q.lit[0]=s[0];q.lit[1]=s[2];}}
      const e=min(1,dt*5);U.lit.value.x+=(q.lit[0]-U.lit.value.x)*e;U.lit.value.y+=(q.lit[1]-U.lit.value.y)*e;
    }
    if(shine)shine.view(camera,performance.now()/1000);
  }
  const way3=(O,n)=>[R.add(O,n,.75),n];
  function gone(){const kept=new Set(Object.values(shapes));for(const o of all){scene.remove(o);if(!kept.has(o.geometry))o.geometry.dispose();o.material.dispose();}if(shine)scene.remove(shine.mesh);}
  return {view,gone,list};
}
if(typeof module!=='undefined')module.exports={falseStoneForm,falseStoneLook};
