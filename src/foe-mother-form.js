'use strict';
// THE NEST MOTHER'S BODY (foe-mother.js), pure (Node-tested): a broad old shield over her forepart, grooved and scarred, eight eyes in it, one of them clouded; two great jaws with folded fangs, two feelers; a heavy hind part, full of folds, with a spear of the old war broken off and grown in; eight thick legs, one of them grown anew after a wound, thinner and paler.
// solid(): her skin as triangles, each piece in its own metres (y along it, z its upper side); hairs(): the long single hairs that stand out of her coat; BONES: 0 forepart, 1 hind part, 2 3 jaws (right, left), 4 5 fangs, 6..11 feelers of three pieces, 12.. eight legs of five: thigh, knee, shin, foot, toes. pose(w): where each piece is (matrices), from a motherWalker.
const motherForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,pow,floor,exp,atan2}=Math,R=motherRules,{add,sub,mul,dot,unit,cross,mix,mix3,ease}=R,TAU=2*PI,BONES=52;
  // Made of: 0 hide with hair, 1 horn, 2 an eye, 3 wood, 4 rope and cloth.
  const HIDE=0,HORN=1,EYE=2,WOOD=3,CLOTH=4;
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // P: places, N: ways out, H: [which way the hair lies, how long it is], T: [made of, how open to the sky, which one 0..1, how bare], B: bone.
  class Bag{constructor(){for(const k of 'PNHTBI')this[k]=[];this.bone=0;}get n(){return this.B.length;}
    v(p,n,h,l,t){this.P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.H.push(h[0],h[1],h[2],l);this.T.push(t[0],t[1],t[2],t[3]);this.B.push(this.bone);return this.B.length-1;}
    // A sheet: f(u, v) -> place, u, v 0..1; tell(u, v, p, n) -> [hair's way, its length, [made of, open, which, bare]].
    sheet(nu,nv,f,tell,flip=1){const n0=this.n,e=1e-3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),a=sub(f(u+e,v),f(u-e,v)),b=sub(f(u,min(1,v+e)),f(u,max(0,v-e))),c=cross(a,b),n=len(c)>1e-12?unit(c).map(w=>w*flip):[0,0,1],[h,l,t]=tell(u,v,p,n);this.v(p,n,h,l,t);}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=n0+j*(nu+1)+i,b=a+nu+1;if(flip>0)this.I.push(a,a+1,b,a+1,b+1,b);else this.I.push(a,b,a+1,a+1,b,b+1);}}}
  const len=R.len,flat=(d,n)=>{const w=sub(d,mul(n,dot(d,n)));return len(w)>.03?unit(w):[0,1,0];};
  // A round piece along +y from 0 to L, closed at both ends: r(v) -> [half as wide, half as high], mid(v) -> [aside, out] of its middle.
  function limb(b,L,nu,nv,r,o={}){
    const id=o.id??.5,mid=o.mid||(()=>[0,0]),mat=o.mat??HIDE,hair=o.hair??(()=>.13),open=o.open??1,bare=o.bare||(()=>0);
    // (v runs over the first cap, the piece, the second cap.)
    const C=.16,at=(u,v)=>{const a=u*TAU;let y,k=1,q;if(v<C){const e=(1-v/C)*PI/2;q=0;k=cos(e);y=-sin(e)*r(0)[0]*.8;}else if(v>1-C){const e=(v-1+C)/C*PI/2;q=1;k=cos(e);y=L+sin(e)*r(1)[0]*.8;}else{q=(v-C)/(1-2*C);y=q*L;}const [w,h]=r(q),[x,z]=mid(q);return [x+cos(a)*w*max(.004,k),y,z+sin(a)*h*max(.004,k)];};
    b.sheet(nu,nv,at,(u,v,p,n)=>{const q=max(0,min(1,(v-C)/(1-2*C)));return [flat([0,1,0],n),hair(q,u),[mat,open*(.62+.38*sin(u*TAU)*.5+.19),id,bare(q,u)]];},-1);
  }
  const knob=(v,c,w,h)=>h*exp(-(((v-c)/w)**2));

  // ---------- her forepart ----------
  const PIT=[0,-.38],SCARS=[[-1.02,1.02,-.06,-.50],[-.62,1.30,-.30,.10],[.50,.35,1.05,-.25]];
  // From above, round: angle 0: her front.
  const rim=a=>{const c=cos(a),s=sin(a),f=ease(.10,.95,c),x=s*(1.44-.36*f),y=c*(c>0?1.66:1.60);const q=pow(pow(abs(s),2.6)+pow(abs(c),2.6),-1/2.6);return [x*mix(1,q,.7),y*mix(1,q,.55)];};
  const scar=(x,y)=>{let d=9;for(const [a,b,c,e] of SCARS){const u=c-a,v=e-b,k=max(0,min(1,((x-a)*u+(y-b)*v)/(u*u+v*v))),w=.028*sin(k*17+a*9);d=min(d,hypot(x-a-u*k+w,y-b-v*k-w)/(.55+.45*sin(PI*min(1,.12+k*.8))));}return d;};
  function shield(x,y,r){// how high the shield is there (r: 0 its middle .. 1 its rim)
    const dx=x-PIT[0],dy=y-PIT[1],q=hypot(dx,dy),a=abs(atan2(dx,dy));let g=0;for(const c of [.72,1.28,1.84,2.45])g=max(g,exp(-(((a-c)*q/.075)**2)));const d=scar(x,y);
    return .72*(1-pow(r,2.5))+.20*exp(-((x/.60)**2))*ease(-.2,.9,y)*(1-pow(r,7))-.20*exp(-((dx/.13)**2+(dy/.30)**2))-.075*g*ease(.18,.5,q)*(1-pow(r,3))+.035*(noise(x*3.1+9,y*3.1,3)-.5)-.055*exp(-((d/.055)**2))+.030*exp(-(((d-.12)/.05)**2));
  }
  function fore(b){
    b.bone=0;const at=(u,v)=>{const a=u*TAU,[ox,oy]=rim(a);if(v<=.66){const r=max(.004,pow(v/.66,.82)),x=ox*r,y=oy*r;return [x,y,shield(x,y,r)];}
      // (Under its rim: the hollow where the legs come out, and her breast.)
      const e=(v-.66)/.34,r=1-.06*sin(PI*min(1,e*2.2))-.94*pow(e,1.15),x=ox*r,y=oy*r;return [x,y,-.10*ease(0,.22,e)-.58*pow(ease(.05,.75,e),.8)];};
    b.sheet(96,44,at,(u,v,p,n)=>{const a=u*TAU,top=v<.66,s=top?scar(p[0],p[1]):9,bald=max(top?1-ease(.05,.15,s):0,0),edge=ease(.56,.66,v)*(1-ease(.66,.74,v)),front=ease(.55,.95,cos(a))*ease(.35,.6,v);
      // (Hair runs from the pit to the rim, in front down over her brow.)
      const d=flat(top?[p[0]-PIT[0],p[1]-PIT[1],-.35]:[p[0],p[1],.2],n);return [d,(top?.085+.05*edge+.07*front:.17)*(1-.9*bald),[HIDE,top?1:mix(.75,.22,ease(.66,.85,v)),.35,bald]];});
    // Where the legs come out: a short thick stump each.
    for(const l of R.LEGS){const h=l.hip,a=[h[0]*.42,h[1]*.62,-.30],d=sub(h,a),L=len(d),y=unit(d),x=unit(cross(y,[0,0,1])),z=cross(x,y),w=[.44,.46,.42,.46][l.i];
      b.sheet(14,8,(u,v)=>{const t=u*TAU,e=v<.75?1:cos((v-.75)/.25*PI/2),q=v<.75?v/.75:1+(v-.75)/.25*.42,r=w*(1+.10*sin(PI*v))*max(.01,e);return add(add(add(a,y,L*q),x,cos(t)*r),z,sin(t)*r);},(u,v,p,n)=>[flat(y,n),.13,[HIDE,.42+.35*max(0,n[2]),.42,0]],-1);}
    // Her brow: heavy, its outer ends low; under it the two great eyes.
    const lump=(c,r,t,h=.11,tilt=0)=>b.sheet(16,10,(u,v)=>{const a=u*TAU,e=max(1e-3,min(PI-1e-3,v*PI)),x=cos(a)*sin(e)*r[0],z=cos(e)*r[2];return [c[0]+x*cos(tilt)-z*sin(tilt),c[1]+sin(a)*sin(e)*r[1],c[2]+z*cos(tilt)+x*sin(tilt)];},(u,v,p,n)=>[flat([p[0]*.3,1,-.2],n),h,t],-1);
    for(const s of [1,-1]){lump([.37*s,1.42,.62],[.32,.25,.13],[HIDE,.95,.3,0],.13,-s*.24);lump([.66*s,1.00,.62],[.21,.22,.15],[HIDE,.95,.3,0],.09,-s*.2);lump([.30*s,1.58,.06],[.42,.16,.14],[HIDE,.6,.3,0],.12);}
    // Eyes: [place, how large, which]. The left great one is clouded: the old cut runs over it.
    for(const [c,r,q] of [[[.335,1.555,.41],.225,1],[[-.335,1.555,.41],.225,0],[[.64,1.13,.66],.155,1],[[-.64,1.13,.66],.155,1],[[.165,1.715,.115],.088,1],[[-.165,1.715,.115],.088,1],[[.475,1.640,.130],.082,1],[[-.475,1.640,.130],.082,1]])
      b.sheet(20,14,(u,v)=>{const a=u*TAU,e=max(1e-3,min(PI-1e-3,v*PI));return [c[0]+r*cos(a)*sin(e),c[1]+r*sin(a)*sin(e),c[2]+r*cos(e)];},(u,v,p,n)=>[n,r,[EYE,1,q,0]],-1);
  }
  // Her jaws: thick, bulging in front; along their inner edge a brush of red hair. The fang is a piece of its own.
  function jaws(b){for(const m of [0,1]){const s=m?-1:1;b.bone=2+m;limb(b,1.42,22,20,v=>[.375*(1-.10*v)+.05*sin(PI*v)-.05*ease(.85,1,v),.43+.09*sin(PI*min(1,v*1.5))-.08*v],{id:.62,mid:v=>[0,.05*sin(PI*v)],hair:(v,u)=>.10+.07*sin(PI*v)+(v>.72?.10*(cos(u*TAU)*-s>0?1:.3):0),bare:v=>.35*ease(.80,1,v)});
    b.bone=4+m;const L=1.12,M=14,K=10;b.sheet(K,M,(u,v)=>{const a=u*TAU,r=.140*pow(1-v,.62)*(1+.25*exp(-v*12))+.004,z=-.42*v*v,y=L*v*(1-.10*v*v);return [cos(a)*r,y,z+sin(a)*r*1.15];},(u,v,p,n)=>[[0,1,0],0,[HORN,.75,v,0]],-1);}}
  const FEEL=[1.20,1.00,.92];
  function feelers(b){for(const m of [0,1])for(let j=0;j<3;j++){b.bone=6+m*3+j;const L=FEEL[j],r=[.205,.19,.165][j];limb(b,L,12,12,v=>[r*(1-.12*v)+knob(v,j<2?.92:.0,.16,.03)*(j<2?1:0)-(j===2?.09*ease(.6,1,v):0),r*(1.05-.12*v)-(j===2?.09*ease(.6,1,v):0)],{id:.55+.1*j,hair:()=>.12,bare:()=>0});}}

  // ---------- her hind part ----------
  const LONG=R.BACK[0]+R.HIND[1];
  // u round it (.25: up), v from the waist to the end.
  const hindAt=(u,v)=>{const a=u*TAU,q=max(.002,min(.998,v)),f=pow(sin(PI*pow(q,1.17)),.60),s=sin(a),c=cos(a),y=.05-LONG*q;let w=R.HIND[0]*f,h=s>0?2.02*f:1.36*pow(f,.85);
    const x=c*w*(1+.05*s),z=s*h+.04;// folds that run round it, a long hollow down its middle, four pairs of dents where the muscles hold inside, old dents
    let d=0;const top=max(0,s);d+=.050*sin(q*31+1.6*noise(c*2+3,q*5,5))*(1-top*.55)*f*pow(abs(c)*.6+.4,2);d-=.075*top*exp(-((x/.17)**2))*f;for(const [px,py] of [[.52,-1.35],[.66,-2.15],[.62,-2.95],[.46,-3.65]])d-=.10*top*exp(-(((abs(x)-px)/.15)**2+((y-py)/.17)**2));
    d+=.16*(noise(c*2.1+5,q*4.2+s*1.7,7)-.5)*f;d-=.16*top*exp(-(((x+.95)/.42)**2+((y+3.0)/.60)**2));const l=hypot(c/max(.3,w),s/max(.3,h))||1;return [x+c/max(.3,w)/l*d,y,z+s/max(.3,h)/l*d];};
  // Bald places: an old burn on her left flank, the seam of a cut.
  const SEAM=[[.35,-1.0],[.95,-1.9],[1.15,-3.1]],bald=(x,y,z)=>{if(z<0)return 0;let d=9;for(let i=1;i<3;i++){const [a,b]=SEAM[i-1],[c,e]=SEAM[i],u=c-a,v=e-b,k=max(0,min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));d=min(d,hypot(x-a-u*k+.03*sin(y*13),y-b-v*k));}return max(1-ease(.05,.13,d),.95*(1-ease(.45,1.0,hypot((x+1.0)/.62,(y+3.0)/.85)+.35*(noise(x*4,y*4,9)-.5))));};
  function hind(b){
    b.bone=1;b.sheet(72,60,hindAt,(u,v,p,n)=>{const s=sin(u*TAU),e=bald(p[0],p[1],p[2]);return [flat([p[0]*.10,-1,-.15],n),(.17+.10*ease(.3,.9,v)+.06*max(0,s))*(1-.95*e),[HIDE,s>-.2?1:mix(1,.30,ease(-.2,-.9,s)),.18,e]];});
    // The waist; her spinnerets.
    b.sheet(18,8,(u,v)=>{const a=u*TAU,r=.36+.10*sin(PI*v);return [cos(a)*r,.52-.95*v,sin(a)*r-.02];},(u,v,p,n)=>[flat([0,-1,0],n),.10,[HIDE,.5,.3,.2]]);
    const stub=(p,d,L,r)=>{const y=unit(d),x=unit(cross(y,[.1,.2,1])),z=cross(x,y);b.sheet(10,9,(u,v)=>{const a=u*TAU,q=r*(v<.8?1-.35*v:(1-.28)*cos((v-.8)/.2*PI/2))+.003;return add(add(add(p,y,L*v),x,cos(a)*q),z,sin(a)*q);},(u,v,w,n)=>[flat(y,n),.09,[HIDE,.8,.5,.25]],-1);};
    for(const s of [1,-1]){stub([.24*s,-LONG+.35,.10],[.32*s,-1,.12],.86,.15);stub([.13*s,-LONG+.30,-.18],[.15*s,-1,-.30],.52,.13);}
  }
  // The spear that broke off in her, long ago: the hide has grown up round it; a rest of the rope that hung on it. And the stump of another one.
  function spears(b){
    b.bone=1;const shaft=(p,d,L,r)=>{const y=unit(d),x=unit(cross(y,[.3,1,.1])),z=cross(x,y);b.sheet(10,12,(u,v)=>{const a=u*TAU,q=v>.96?.35:1,j=L*v-(v>.9?.16*hash(u*10,3,41)*(v>.95?1:0):0);return add(add(add(p,y,j),x,cos(a)*r*q),z,sin(a)*r*q);},(u,v,w,n)=>[y,0,[WOOD,1,v,0]],-1);
      // (The wall of hide round its foot.)
      b.sheet(18,7,(u,v)=>{const a=u*TAU,q=r*(1.05+2.6*v),h=.30-.24*pow(v,.8)+.03*sin(a*5+1);return add(add(add(p,y,h),x,cos(a)*q),z,sin(a)*q);},(u,v,w,n)=>[flat(mul(y,-1),n),.03+.09*v,[HIDE,.9,.3,1-v]],-1);return {x,y,z};};
    const p=[.90,-2.65,1.58],f=shaft(p,[.42,-.34,1],1.28,.062);
    for(let i=0;i<3;i++)b.sheet(18,6,(u,v)=>{const a=u*TAU,t=v*TAU,q=.062+.030*(1+cos(t));return add(add(add(p,f.y,.66+i*.062+.022*sin(t)+.02*sin(a+i)),f.x,cos(a)*q),f.z,sin(a)*q);},(u,v,w,n)=>[f.x,0,[CLOTH,.9,.3+.2*i,0]]);
    // (What is left of a small flag, stiff with dust.)
    b.sheet(8,9,(u,v)=>{const w=.20*(1-.35*v)*(1+.3*sin(u*9+v*4)*v);return add(add(add(p,f.y,.74-.10*u),[0,-1,-.32],.95*v+.06),f.x,(u-.5)*w*2+.07*sin(v*7));},(u,v,w,n)=>[f.x,0,[CLOTH,.95,.9,v]]);
    shaft([-1.05,-1.65,1.36],[-.5,.25,1],.44,.055);
  }
  // ---------- her legs ----------
  function legs(b){R.LEGS.forEach((l,n)=>{const [a,c,d,e]=l.A,anew=n===6?.74:1,w=[1.10,1.12,1.06,1.16][l.i]*anew,id=.2+.09*n,o=12+n*5;
    b.bone=o;limb(b,a,16,18,v=>[w*(.300+.115*sin(PI*pow(v,.8))-.02*v),w*(.330+.150*sin(PI*pow(v,.75))-.01*v)],{id,hair:v=>.13+.03*v,mid:v=>[0,.05*sin(PI*v)]});
    b.bone=o+1;limb(b,R.KNEE,16,12,v=>[w*(.335+.03*sin(PI*v)),w*(.375+.055*sin(PI*v))],{id:id+.02,hair:()=>.15});
    b.bone=o+2;limb(b,c,16,16,v=>[w*(.335-.055*v+.035*sin(PI*v)),w*(.365-.075*v+.04*sin(PI*v))],{id:id+.04,hair:v=>.15+.03*sin(PI*v)});
    b.bone=o+3;limb(b,d,14,14,v=>[w*(.255-.060*v),w*(.270-.065*v)],{id:id+.06,hair:()=>.13});
    // (Toes: broad below, a pad of close hair; two hooks.)
    b.bone=o+4;limb(b,e,14,14,v=>[w*(.185+.03*v-.05*ease(.75,1,v)),w*(.175-.02*v)],{id:id+.08,hair:v=>.11+.03*v});
    for(const s of [1,-1])b.sheet(8,10,(u,v)=>{const a=u*TAU,r=.055*w*pow(1-v,.7)+.003,q=v*.44*w;return [s*(.075+.05*v)*w+cos(a)*r,e-.04+q*(1-.35*v),.06-.34*q*v*1.9+sin(a)*r];},(u,v,p,m)=>[[0,1,0],0,[HORN,.9,v,0]],-1);});}
  let made=null;const solid=()=>{if(made)return made;const b=new Bag();fore(b);jaws(b);feelers(b);hind(b);legs(b);spears(b);return made=b;};

  // ---------- the long single hairs ----------
  // Each: three narrow pairs along it. They stand out of the coat, thickest on the legs' upper sides, at the end of her hind part and round her jaws.
  function hairs(N=7200){
    const b=solid(),L=[],sum=[];let all=0;const g=(k,i,m)=>b[k].slice(i*m,i*m+m);
    for(let i=0;i<b.I.length;i+=3){const t=[b.I[i],b.I[i+1],b.I[i+2]];if(b.T[t[0]*4]!==HIDE||t.some(k=>b.T[k*4+3]>.4))continue;const [p,q,r]=t.map(k=>g('P',k,3)),n=g('N',t[0],3),B=b.B[t[0]],s=len(cross(sub(q,p),sub(r,p)))/2;let w=1;if(B===1)w=(.42+.9*ease(-2.6,-4.8,p[1]))*(n[2]>-.3?1:.2);else if(B===0)w=p[2]<-.15?.5:.55+1.1*ease(1.0,1.6,p[1]);else if(B<4)w=2.4;else if(B<12)w=2.6;else w=(B-12)%5===4?3.2:1.9;all+=s*w;L.push(t);sum.push(all);}
    const o=new Bag();for(let i=0;i<N;i++){const r=hash(i,1,91)*all;let a=0,z=sum.length-1;while(a<z){const m=a+z>>1;if(sum[m]<r)a=m+1;else z=m;}const t=L[a];let u=hash(i,2,91),v=hash(i,3,91);if(u+v>1){u=1-u;v=1-v;}const m=(k,c)=>{const A=g(k,t[0],c),B=g(k,t[1],c),C=g(k,t[2],c);return A.map((x,j)=>x*(1-u-v)+B[j]*u+C[j]*v);},p=m('P',3),n=unit(m('N',3)),h=m('H',4),B=b.B[t[0]],big=B===1?.62:B===0?.40:B<4?.42:B<12?.34:[.62,.50,.60,.46,.24][(B-12)%5],l=big*(.45+.95*hash(i,4,91)**1.6),d=unit(add(add(add(mul(n,.75+.5*hash(i,5,91)),[h[0],h[1],h[2]],.85),[1,0,0],.5*(hash(i,6,91)-.5)),[0,0,1],.4*(hash(i,7,91)-.5)));
      const x=unit(cross(d,[hash(i,8,91)-.5,hash(i,9,91)-.5,hash(i,10,91)-.5])),w=.0034+.0042*hash(i,11,91)**1.5,droop=[h[0]*.35,h[1]*.35,h[2]*.35];o.bone=B;const n0=o.n;for(let j=0;j<3;j++){const e=j/2,c=add(add(p,d,l*e),droop,l*e*e);for(const s of [-1,1])o.v(add(c,x,s*w*(1-.92*e)),unit(add(add(n,x,s*.3),d,.2)),[d[0],d[1],d[2]],e*l,[5,min(1,m('T',4)[1]),hash(i,12,91),e]);}o.I.push(n0,n0+1,n0+2,n0+1,n0+3,n0+2,n0+2,n0+3,n0+4,n0+3,n0+5,n0+4);}
    return o;
  }

  // ---------- her nest ----------
  // (motherRules.SACS: the silk balls with her young, in its middle.) RING: half as wide and long as the nest is (m, size 1).
  const {SACS}=R,RING=[3.15,4.0];
  // G: motherGround, seat: motherWalker's. A wreath of old wood, roots, broken shafts, rope, each piece laid on the rock; a lining of silk; the sacs; threads from it to the rock all round. Told in the metres of his part, less O.
  function nest(G,seat,k,O,dice=1){
    const b=new Bag(),{at,n,f}=seat,x=cross(f,n),put=(u,v,h)=>{const q=add(add(at,x,u*k),f,v*k),e=G.under(q,n,4*k,2.6*k);return e?{p:sub(add(e.p,n,h*k),O),n:e.n}:null;},r=(i,j)=>hash(i,j,dice*31+7);b.bone=0;
    // The lining: a flat cup.
    const M=84,J=22,grid=[];for(let j=0;j<=J;j++)for(let i=0;i<=M;i++){const a=i/M*TAU,q=j/J*1.10,w=1+.07*(noise(cos(a)*2+5,sin(a)*2+5,3)-.5),u=cos(a)*RING[0]*q*w,v=sin(a)*RING[1]*q*w,h=.13+.20*ease(.50,.92,q)-.30*ease(.97,1.10,q)+.09*noise(u*2.2+9,v*2.2+9,4)+.05*noise(u*6+3,v*6,8);grid.push(put(u,v,h));}
    const n0=b.n;for(const [i,e] of grid.entries()){const j=i/(M+1)|0;b.v(e?e.p:[0,0,0],e?e.n:n,[0,1,0],0,[6,.55+.45*ease(.3,1,j/J),noise(i*.7,j,5),j/J]);}for(let j=0;j<J;j++)for(let i=0;i<M;i++){const a=j*(M+1)+i,c=a+M+1;if([a,a+1,c,c+1].every(q=>grid[q]))b.I.push(a,a+1,c,a+1,c+1,c);}
    // Sticks and shafts, round and round.
    for(let i=0;i<420;i++){const t=r(i,1)*TAU,q=i<330?.86+.32*r(i,2)+.10*(r(i,3)-.5):.45+.45*r(i,2),L=(.8+1.7*r(i,4)**1.4),bend=(r(i,5)-.5)*.9,kind=r(i,6),rope=kind<.10,straight=kind>.86,w=rope?.045:straight?.052:.024+.075*r(i,7)**2.2,h=(.10+.30*exp(-(((q-1)/.12)**2)))*(.35+.75*r(i,8)),N=7,line=[];
      const c0=[cos(t)*RING[0]*q,sin(t)*RING[1]*q],d=unit([-sin(t)*RING[0],cos(t)*RING[1],0]),dir=[d[0]*cos(bend)-d[1]*sin(bend),d[0]*sin(bend)+d[1]*cos(bend)];
      for(let j=0;j<=N;j++){const s=(j/N-.5)*L,in_=straight?0:-.10*s*s+(rope?.10*sin(j*1.3+i):.05*sin(j*1.9+i)),e=put(c0[0]+dir[0]*s+cos(t)*in_,c0[1]+dir[1]*s+sin(t)*in_,h+(straight?.05:.07*sin(j*.9+i)*r(i,9)));if(!e){line.length=0;break;}line.push(e);}if(line.length<N+1)continue;if(straight){const a=line[0].p,z=line[N].p;line.forEach((e,j)=>{e.p=add(mix3(a,z,j/N),e.n,.05*k);});}
      const n1=b.n,K=6;line.forEach((e,j)=>{const y=unit(sub(line[min(N,j+1)].p,line[max(0,j-1)].p)),z=unit(sub(e.n,mul(y,dot(e.n,y)))),s=cross(y,z),g=w*k*(rope?1+.12*(j%2):straight?1:(1-.55*j/N)*(1+.25*r(i*9+j,10)));for(let m=0;m<=K;m++){const a=m/K*TAU,o=add(mul(s,cos(a)),z,sin(a));b.v(add(e.p,o,g),o,y,0,[rope?CLOTH:WOOD,(.45+.55*max(0,sin(a)))*(.5+.5*ease(.05,.35,h)),r(i,11),j/N]);}});
      for(let j=0;j<N;j++)for(let m=0;m<K;m++){const a=n1+j*(K+1)+m,c=a+K+1;b.I.push(a,a+1,c,a+1,c+1,c);}}
    // Her young, each ball wound round and round.
    for(const [i,[u,v,g]] of SACS.entries()){const e=put(u,v,g*.62);if(!e)continue;const y=f,z=n,s=x;b.sheet(28,18,(a,c)=>{const A=a*TAU,E=max(1e-3,min(PI-1e-3,c*PI)),q=g*k*(1+.05*noise(a*9+i,c*7,6)+.018*sin(c*60+a*TAU*2));return add(add(add(e.p,s,cos(A)*sin(E)*q),y,sin(A)*sin(E)*q*1.08),z,cos(E)*q*.92);},(a,c,p,m)=>[y,0,[7,.35+.65*ease(-.6,.5,dot(m,z)),r(i,20),c]],-1);}
    // Threads: from the wreath, and from the sacs, out to the rock.
    for(let i=0;i<120;i++){const t=r(i,12)*TAU,q0=i<90?.98:.35,q1=q0+(i<90?.35+1.0*r(i,13)**1.5:.6),t1=t+(r(i,14)-.5)*.35,a=put(cos(t)*RING[0]*q0,sin(t)*RING[1]*q0,i<90?.34:.75),z=put(cos(t1)*RING[0]*q1,sin(t1)*RING[1]*q1,.02);if(!a||!z)continue;const y=unit(sub(z.p,a.p)),w=(.007+.007*r(i,15))*k,N=4,mid=mix3(a.p,z.p,.5);
      // (Not through a hump of the rock.)
      if(G.F(...add(mid,O))<.03)continue;for(const s of [unit(cross(y,n)),unit(cross(y,x))]){const n1=b.n;for(let j=0;j<=N;j++){const e=j/N,p=add(mix3(a.p,z.p,e),n,-.10*k*sin(PI*e)*r(i,16));for(const m of [-1,1])b.v(add(p,s,m*w),unit(add(n,s,.4*m)),y,0,[8,.9,r(i,17),e]);}for(let j=0;j<N;j++){const c=n1+j*2;b.I.push(c,c+1,c+2,c+1,c+3,c+2);}}}
    return b;
  }

  // ---------- where each piece is ----------
  // Column by column: x, y (along the piece), z (its upper side), its place. s: so much longer than it was drawn.
  const frame=(o,i,p,y,n,k,s=1)=>{const x=unit(cross(y,n)),z=cross(x,y);o.set([x[0]*k,x[1]*k,x[2]*k,0,y[0]*k*s,y[1]*k*s,y[2]*k*s,0,z[0]*k,z[1]*k,z[2]*k,0,p[0],p[1],p[2],1],i*16);};
  function pose(w,out=new Float32Array(BONES*16)){
    const {c,k,A,B}=w,way=v=>add(add(mul(A.X,v[0]),A.Y,v[1]),A.N,v[2]),t=c.clock,rear=c.rear,e=ease(0,1,c.up);
    frame(out,0,A.o,A.Y,A.N,k);
    // (Breath: her hind part swells and sinks; at its middle by .1 m.)
    {const l=c.lung,s=1+.035*l,h=1+.060*l,X=mul(B.X,k*s),Y=mul(B.Y,k*(1+.018*l)),Z=mul(B.N,k*h);out.set([...X,0,...Y,0,...Z,0,...B.o,1],16);}
    for(const m of [0,1]){const s=m?-1:1,chew=c.st==='sleeps'?0:.05*sin(t*1.3+m*1.7),base=w.out([.375*s,1.36,-.16],A),d=unit(way(mix3([.05*s,.86,-.52+.10*(1-e)],[.34*s,.96,.16],rear).map((v,i)=>v+(i===2?chew:0)))),n=unit(add(A.N,A.Y,.35));frame(out,2+m,base,d,n,k);
      const tip=add(base,d,1.44*k),f=unit(way(mix3([-.62*s,-.42,-.30],[-.10*s,.42,-.90],ease(.1,.9,rear)))),g=unit(way(mix3([-.2*s,.55,.75],[0,.9,.35],rear)));frame(out,4+m,add(tip,way([0,0,-.10]),k),f,g,k);
      // A feeler: over the rock before her, tapping.
      const q=way,hip=w.out([.78*s,1.26,-.30],A),down=max(.7,min(2.0,(c.high||1.5)-.45)),tap=c.feel*(.5+.5*sin(t*4.1+m*2.4))+.04*sin(t*.9+m*2),x=(.92+.22*c.feel*sin(t*1.7+m*3))*s,y=1.26+mix(1.35,1.65,e)+.35*c.feel*sin(t*1.23+m*1.9)+.5*rear,z=-.30-down+(.55*tap*(1-rear)+1.7*rear),foot=w.out([x,y,z],A),L=FEEL.map(v=>v*k);
      const ankle=add(add(foot,A.N,L[2]*.80),q([s*.12,-1,0]),L[2]*.42),v=sub(ankle,hip),D=min(L[0]+L[1]-.03*k,max(.3*k,len(v))),u=unit(v),h=(L[0]*L[0]+D*D-L[1]*L[1])/(2*L[0]*D),up=unit(sub(add(A.N,q([s*.5,0,0])),mul(u,dot(add(A.N,q([s*.5,0,0])),u)))),knee=add(add(hip,u,L[0]*h),up,L[0]*sqrt(max(0,1-h*h)));
      [[hip,knee],[knee,ankle],[ankle,foot]].forEach(([a,z],j)=>{const v=sub(z,a);frame(out,6+m*3+j,a,unit(v),A.N,k,len(v)/L[j]);});}
    for(let i=0;i<8;i++){const j=w.joints(i),l=R.LEGS[i],L=[l.A[0],R.KNEE,l.A[1],l.A[2],l.A[3]];for(let m=0;m<5;m++){const v=sub(j[m+1],j[m]);frame(out,12+i*5+m,j[m],unit(v),A.N,k,len(v)/(L[m]*k));}}
    return out;
  }
  return {HIDE,HORN,EYE,WOOD,CLOTH,BONES,hash,noise,Bag,limb,solid,hairs,nest,SACS,RING,pose,shield,LONG};
})();
if(typeof module!=='undefined')module.exports={motherForm};
