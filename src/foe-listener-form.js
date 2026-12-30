'use strict';
// THE LISTENER'S BODY (foe-listener.js), pure (Node-tested): an old, gaunt, heavy beast of the caves in him: long arms with hooks to hang by, a blunt head, skin grown over where its eyes were, and two great torn ears.
// Told in its own metres: x aside (+ its right), y to its head, z out of its back; 0: the middle of its body.
// solid(): its skin as triangles, worked out from round forms that melt into each other (surface nets), fine at head and hands; hair(): those of them that have hair; ears(): two thin sheets; hooks(): claws and teeth.
// BONES: 0 hind part, 1 chest, 2 neck, 3 head, 4 jaw, 5 6 right ear (foot, tip), 7 8 left, 9..11 right arm (upper, lower, hand), 12..14 left, 15..17 right leg, 18..20 left. pose(o): one matrix for each, from how it stands.
const listenerForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,exp,floor,acos,atan2}=Math,BONES=21;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  // Where its joints are, as it is drawn (right side; the left one is the same, mirrored).
  const WAIST=[0,-.18,0],NECK=[0,.66,.10],HEAD=[0,1.05,.07],JAW=[0,1.19,-.13],EAR=[.165,1.13,.17];
  const ARM=[[.42,.46,.04],[.98,.34,.02],[1.50,.62,-.02]],LEG=[[.27,-.84,-.02],[.78,-.72,.02],[1.12,-1.14,-.02]],PALM=unit([.52,.82,-.12]),SOLE=unit([.62,-.76,-.12]);
  // Which way its limbs bend: elbows and knees stand out from the rock, as those of all that crawl.
  const ELBOW=unit([.75,-.35,.8]),KNEE=unit([.7,.35,.8]),EARS=1.24;

  // ---------- its forms ----------
  // g: which part it belongs to: 0 trunk and head, 1..3 arm, 4..6 leg, 7 jaw. k: how softly it melts into what is there already.
  const E=(g,c,r,k=.08)=>({g,k,c,b:max(...r),d(p){const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],a=hypot(x/r[0],y/r[1],z/r[2]),b=hypot(x/r[0]/r[0],y/r[1]/r[1],z/r[2]/r[2]);return b<1e-6?-min(...r):a*(a-1)/b;}});
  const C=(g,a,b,ra,rb,k=.08)=>{const v=sub(b,a),l=dot(v,v);return {g,k,c:mul(add(a,b),.5),b:sqrt(l)/2+max(ra,rb),d(p){const w=sub(p,a),t=max(0,min(1,dot(w,v)/l));return hypot(w[0]-v[0]*t,w[1]-v[1]*t,w[2]-v[2]*t)-(ra+(rb-ra)*t);}};};
  const both=f=>[f(1),f(-1)],F=[];
  // Trunk: a deep chest, a hump of old muscle over the shoulders, a drawn-in belly; the bones show: spine, shoulder blades, hips.
  F.push(C(0,[0,-.86,.0],[0,-.18,-.01],.33,.32),E(0,[0,-.82,.03],[.37,.40,.33],.1),E(0,[0,.24,.02],[.47,.60,.43],.14),E(0,[0,.46,.22],[.42,.38,.27],.12),E(0,[0,.02,-.10],[.38,.50,.34],.1));
  for(const s of [1,-1])F.push(E(0,[s*.36,.46,.07],[.26,.30,.27],.12),E(0,[s*.21,.40,.41],[.11,.25,.075],.07),E(0,[s*.24,-.80,.25],[.10,.15,.08],.07),E(0,[s*.25,-.86,.0],[.24,.27,.25],.1),E(0,[s*.40,.16,-.02],[.13,.34,.24],.12));
  for(let i=0;i<11;i++){const y=-1.02+i*.165,z=i<4?.315+.012*i:i<6?.33+.03*(i-3):.45-.012*(i-6)**2;F.push(E(0,[0,y,z],[.040,.055,.055],.05));}
  F.push(C(0,[0,.55,.13],[0,1.00,.07],.315,.225,.12),E(0,[0,.80,-.10],[.20,.30,.15],.1));
  // Head: broad and low, a heavy brow, two slanting hollows where its eyes were, the lids grown shut in them to one seam; a blunt muzzle, a leaf of skin over its nose, heavy lips.
  F.push(E(0,[0,1.17,.05],[.255,.255,.215],.1),E(0,[0,1.325,.140],[.215,.125,.080],.06));for(const s of [1,-1])F.push(E(0,[s*.175,1.22,-.04],[.125,.21,.145],.07),E(0,[s*.112,1.53,-.070],[.086,.150,.092],.045),C(0,[s*.040,1.475,.150],[s*.215,1.335,.150],.036,.046,.035),E(0,[s*.155,1.13,.17],[.105,.10,.10],.07),C(0,[s*.030,1.735,.018],[s*.085,1.545,.062],.017,.024,.022),C(0,[s*.115,1.60,.000],[s*.175,1.43,.020],.014,.022,.03));
  F.push(C(0,[0,1.30,.0],[0,1.64,-.045],.170,.105,.07),E(0,[0,1.700,-.040],[.098,.056,.058],.035),E(0,[0,1.735,.004],[.060,.030,.040],.03),C(0,[0,1.42,.120],[0,1.63,.050],.044,.030,.05),E(0,[0,1.690,.040],[.040,.045,.040],.03));
  const HOLLOW=both(s=>C(0,[s*.072,1.530,.098],[s*.200,1.420,.118],.034,.044)),LID=both(s=>C(0,[s*.085,1.528,.052],[s*.190,1.428,.066],.009,.010,.02)),NOSE=both(s=>C(0,[s*.030,1.762,-.050],[s*.082,1.735,-.022],.010,.015));
  // Jaw.
  for(const s of [1,-1])F.push(C(7,[s*.135,1.20,-.150],[s*.060,1.61,-.185],.070,.054,.05));F.push(E(7,[0,1.635,-.190],[.092,.062,.056],.05),E(7,[0,1.42,-.195],[.125,.21,.055],.05));
  // The mouth: a cut that goes far back, wider inside.
  const CUT=p=>{const z=-.128-.020*ease(1.35,1.68,p[1])+.02*abs(p[0]),q=max(abs(p[2]-z)-.0125,1.335-p[1],abs(p[0])-.24),i=MOUTH.d(p);return min(q,i);},MOUTH=E(0,[0,1.50,-.132],[.092,.170,.030]);
  // Arms and legs: long, sinewy; hands like hooks.
  const limb=(s,[a,b,c],w,g)=>{const m=v=>[v[0]*s,v[1],v[2]];F.push(C(g,m(a),m(b),w[0],w[1],.12),C(g+1,m(b),m(c),w[2],w[3],.05),E(g,m(add(mix3(a,b,.42),[0,-.02,-.03])),w[4],.08),E(g+1,m(add(mix3(b,c,.3),[.01,0,-.02])),w[5],.06),E(g+1,m(add(b,[.02,-.02,.03])),[.085,.085,.075],.05));};
  const HOOKS=[];
  function hand(s,wrist,way,g,n,w,l,size){
    const m=v=>[v[0]*s,v[1],v[2]],z=[0,0,1],x=unit(cross(way,z)),up=cross(x,way),at=(a,b,c)=>m(add(add(add(wrist,x,a),way,b),up,c));F.push(C(g,at(0,-.02,0),at(0,l*.62,-.01),.092*size,.092*size,.06),E(g,at(0,l*.55,-.005),[.11*size,.11*size,.065*size],.05));
    for(let i=0;i<n;i++){const t=n>1?i/(n-1)*2-1:0,a=t*w,b=l*(.95-.16*t*t),c=t*.42,f=(d,h)=>at(a+sin(c)*d,b+cos(c)*d,h);F.push(C(g,at(a*.55,l*.45,0),f(.05*size,.045*size),.044*size,.041*size,.03),C(g,f(.05*size,.045*size),f(.185*size,-.005),.040*size,.034*size,.022),E(g,f(.05*size,.055*size),[.049*size,.050*size,.043*size],.02));
      HOOKS.push({g,s,a:f(.155*size,.012),d:unit(sub(f(1,-.42),f(0,0))),down:m(mul(up,-1)),l:(.34-.04*t*t)*size,r:.042*size,bend:.95,broken:s<0&&i===1&&g===3});}
    // (A thumb, set apart.)
    if(g===3){const f=(d,h)=>at(-s*0-.10-d*.75,l*.30+d*.62,h);F.push(C(g,at(-.03,l*.25,0),f(.13,.02),.052,.042,.03));HOOKS.push({g,s,a:f(.11,.015),d:unit(sub(f(1,-.45),f(0,0))),down:m(mul(up,-1)),l:.22,r:.034,bend:1});}
  }
  for(const s of [1,-1]){limb(s,ARM,[.210,.145,.150,.112,[.21,.155,.170],[.20,.135,.135]],1);limb(s,LEG,[.225,.140,.130,.098,[.21,.175,.19],[.16,.150,.115]],4);hand(s,ARM[2],PALM,3,4,.112,.20,1.16);hand(s,LEG[2],SOLE,6,4,.098,.17,1.02);}

  const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
  // Metres to its skin (of the forms in l).
  function skin(p,l=F){let d=9;for(const f of l)d=smin(d,f.d(p),f.k);
    if(p[1]>1.28&&p[2]>-.05&&p[2]<.25)for(const i of [0,1]){d=smax(d,-HOLLOW[i].d(p),.045);d=smin(d,LID[i].d(p),.02);}if(p[1]>1.68)for(const i of [0,1])d=smax(d,-NOSE[i].d(p),.018);if(p[1]>1.28&&abs(p[2]+.14)<.1)d=smax(d,-CUT(p),.014);return d;}
  // Whose skin it is there: [bone, how much] at most four. The trunk bends along its length, the jaw hangs under the cut.
  function weights(p,l=F){
    const D=new Array(8*2).fill(9),side=q=>q.c[0]<0?8:0;for(const f of l){const i=f.g===0||f.g===7?f.g:f.g+side(f),d=f.d(p);if(d<D[i])D[i]=d;}
    const m=min(...D),w=new Map(),put=(b,v)=>{if(v>.004)w.set(b,(w.get(b)||0)+v);},T=.036;
    for(let i=0;i<16;i++){if(D[i]>8)continue;const v=exp(-(D[i]-m)/T);if(v<.004)continue;const g=i&7,left=i>7;
      if(g===0||g===7){const y=p[1],a=ease(-.62,.22,y),b=ease(.52,.88,y),c=ease(.90,1.16,y),z=-.128-.020*ease(1.35,1.68,y)+.02*abs(p[0]),j=y>1.12?ease(1.15,1.33,y)*(p[2]<z?1:0)*(y>1.335?1:ease(z+.03,z-.05,p[2])):0;put(0,v*(1-a));put(1,v*a*(1-b));put(2,v*b*(1-c));put(3,v*c*(1-j));put(4,v*c*j);}
      else put((g<4?8+g:11+g)+(left?3:0),v);}
    const s=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),t=s.reduce((a,q)=>a+q[1],0);return s.map(q=>[q[0],q[1]/t]);
  }

  // ---------- skin into triangles ----------
  // P: places, N: ways out, B, W: bones and how much, H: [which way the hair lies, how long], L: [what it is made of, how open to the sky, how bare, a die]
  // Made of: 0 hide, 1 horn (claws, teeth), 2 inside its mouth, 3 inside an ear, 4 its back.
  class Bag{constructor(){for(const k of 'PNBWHLI')this[k]=[];}get n(){return this.P.length/3;}
    put(p,n,w,h,l){this.P.push(...p);this.N.push(...n);for(let i=0;i<4;i++){this.B.push(w[i]?w[i][0]:0);this.W.push(w[i]?w[i][1]:0);}this.H.push(...h);this.L.push(...l);return this.n-1;}}
  const way=(p,l,e=.004)=>unit([skin([p[0]+e,p[1],p[2]],l)-skin([p[0]-e,p[1],p[2]],l),skin([p[0],p[1]+e,p[2]],l)-skin([p[0],p[1]-e,p[2]],l),skin([p[0],p[1],p[2]+e],l)-skin([p[0],p[1],p[2]-e],l)]);
  // Which way its hair lies at p, and how long it is; how bare the skin is: face, hands, elbows, knees.
  function hair(p,n){
    const x=abs(p[0]),y=p[1],s=p[0]<0?-1:1,out=x>.46?(y>-.1?(x<.98?sub(ARM[1],ARM[0]):sub(ARM[2],ARM[1])):(x<.78?sub(LEG[1],LEG[0]):sub(LEG[2],LEG[1]))):null,d=out?unit([out[0]*s,out[1],out[2]-.25]):unit([s*.25*x/.4,-1,-.12]);
    const face=ease(1.10,1.34,y),far=y>-.1?ease(1.50,1.76,x):ease(1.10,1.36,x),up=.5+.5*n[2],mane=ease(.35,.62,y)*(1-ease(1.02,1.24,y))*ease(-.6,.4,n[2]),joint=max(1-ease(.05,.13,len(sub([x,y,p[2]],add(ARM[1],[0,-.02,.05])))),1-ease(.05,.12,len(sub([x,y,p[2]],add(LEG[1],[0,.02,.05])))));
    const bare=min(1,max(face,far,joint*.9,.55*(1-ease(-.95,-.2,n[2])))),l=(.046+.024*up+.060*mane)*(1-ease(.25,.8,bare))*(out?.72:1);return {d:unit(sub(d,mul(n,dot(d,n)))),l,bare};
  }
  // The skin within a box, by a net of G m; fine boxes are cut out of the coarse one (LAP: so far they lie over one another).
  function net(o,box,G,skip=()=>false,keep=()=>true){
    const [x0,x1,y0,y1,z0,z1]=box,NX=Math.ceil((x1-x0)/G)+1,NY=Math.ceil((y1-y0)/G)+1,NZ=Math.ceil((z1-z0)/G)+1,V=new Float32Array(NX*NY*NZ).fill(9),K=4,at=(i,j,k)=>(k*NY+j)*NX+i,near=new Map();
    // (In blocks: far from the skin nothing is worked out; near it only the forms that reach there.)
    for(let c=0;c<NZ;c+=K)for(let b=0;b<NY;b+=K)for(let a=0;a<NX;a+=K){const m=[x0+(a+K/2)*G,y0+(b+K/2)*G,z0+(c+K/2)*G],r=K*G*.9,d=skin(m);if(abs(d)>r+.06){for(let k=c;k<min(NZ,c+K);k++)for(let j=b;j<min(NY,b+K);j++)for(let i=a;i<min(NX,a+K);i++)V[at(i,j,k)]=d>0?1:-1;continue;}
      const l=F.filter(f=>f.d(m)<d+r*2+.12);near.set((c/K*128+b/K)*128+a/K,l);for(let k=c;k<min(NZ,c+K);k++)for(let j=b;j<min(NY,b+K);j++)for(let i=a;i<min(NX,a+K);i++)V[at(i,j,k)]=skin([x0+i*G,y0+j*G,z0+k*G],l);}
    const id=new Int32Array(NX*NY*NZ).fill(-1);
    for(let k=0;k<NZ-1;k++)for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){
      let s=0,n=0,x=0,y=0,z=0;const v=[];for(let q=0;q<8;q++){const e=V[at(i+(q&1),j+(q>>1&1),k+(q>>2&1))];v.push(e);if(e<0)s++;}if(!s||s===8)continue;
      for(let q=0;q<8;q++)for(const b of [1,2,4]){const r=q|b;if(r===q||v[q]<0===v[r]<0)continue;const t=v[q]/(v[q]-v[r]);x+=(q&1)+(b===1?t:0);y+=(q>>1&1)+(b===2?t:0);z+=(q>>2&1)+(b===4?t:0);n++;}
      let p=[x0+(i+x/n)*G,y0+(j+y/n)*G,z0+(k+z/n)*G];if(skip(p)||!keep(p))continue;const l=near.get((floor(k/K)*128+floor(j/K))*128+floor(i/K))||F,m=way(p,l);p=add(p,m,-max(-G*.5,min(G*.5,skin(p,l))));
      let open=0;for(const h of [.04,.09,.16])open+=max(0,min(1,skin(add(p,m,h),l)/h))/3;const q=hair(p,m),inside=p[1]>1.345&&abs(p[0])<.13&&MOUTH.d(p)<.012?2:0;
      id[at(i,j,k)]=o.put(p,m,weights(p,l),[...q.d,inside?0:q.l],[inside,open*open*.9+.1,inside?1:q.bare,hash(i,j,k)]);}
    const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;if(flip)o.I.push(a,c,b,b,c,d);else o.I.push(a,b,c,b,d,c);};
    for(let k=1;k<NZ-1;k++)for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const v=V[at(i,j,k)]<0,g=(a,b,c)=>id[at(i-a,j-b,k-c)];
      if(v!==V[at(i+1,j,k)]<0)quad(g(0,1,1),g(0,0,1),g(0,1,0),g(0,0,0),!v);if(v!==V[at(i,j+1,k)]<0)quad(g(1,0,1),g(1,0,0),g(0,0,1),g(0,0,0),!v);if(v!==V[at(i,j,k+1)]<0)quad(g(1,1,0),g(0,1,0),g(1,0,0),g(0,0,0),!v);}
  }
  const HAND=[1.30,2.16,.42,1.36,-.26,.22],FOOT=[.94,1.66,-1.80,-.98,-.26,.22],FACE=[0,.48,1.02,1.88,-.38,.34],LAP=.075,inBox=(p,b,l)=>p[0]>b[0]+l&&p[0]<b[1]-l&&p[1]>b[2]+l&&p[1]<b[3]-l&&p[2]>b[4]+l&&p[2]<b[5]-l;
  // fine: 1: as it is drawn in the game; less: coarser (tests).
  function solid(fine=1){
    // (Its right half; the left one is its mirror image. The first cells lie across the middle: their corners belong to both.)
    const o=new Bag(),half=(b,G,skip)=>net(o,[-G/2,...b.slice(1)],G,skip);half([0,2.2,-1.42,1.14,-.60,.70],.050/fine,p=>p[1]>1.02+LAP||inBox(p,HAND,LAP)||inBox(p,FOOT,LAP));half(FACE,.021/fine);net(o,HAND,.026/fine);net(o,FOOT,.026/fine);
    const n=o.n,t=o.I.length,to=new Int32Array(n);
    for(let i=0;i<n;i++){const g=(k,m)=>o[k].slice(i*m,i*m+m),P=g('P',3);if(P[0]<.0035){o.P[i*3]=0;to[i]=i;continue;}const N=g('N',3),B=g('B',4),W=g('W',4),H=g('H',4);to[i]=o.put([-P[0],P[1],P[2]],[-N[0],N[1],N[2]],B.map((b,j)=>[b>=9?b+3:b,W[j]]),[-H[0],H[1],H[2],H[3]],g('L',4));}
    for(let i=0;i<t;i+=3)o.I.push(to[o.I[i]],to[o.I[i+2]],to[o.I[i+1]]);
    // (Nothing is stretched across its open mouth: what the net has joined there is taken out.)
    const jaw=i=>{let w=0;for(let j=0;j<4;j++)if(o.B[i*4+j]===4)w+=o.W[i*4+j];return w;},I=[];for(let i=0;i<o.I.length;i+=3){const q=[o.I[i],o.I[i+1],o.I[i+2]],w=q.map(jaw);if(max(...w)-min(...w)>.55&&q.every(k=>o.P[k*3+1]>1.352))continue;I.push(...q);}o.I=I;return o;
  }

  // ---------- claws, teeth ----------
  // A hook: from a the way d, bent towards `down`, l m long, r thick at its foot.
  function hook(o,{a,d,down,l,r,bend=1,broken},w){const M=9,K=8,s=unit(cross(d,down)),n0=o.n;let p=a.slice(),f=d.slice();const L=broken?.55:1;for(let j=0;j<=M;j++){const t=j/M*L,c=r*(1-t)**.75*(1+.12*(j===0))+.0015,g=unit(cross(s,f));for(let i=0;i<K;i++){const q=i/K*2*PI,n=add(mul(s,cos(q)*.8),g,sin(q));o.put(add(add(p,s,cos(q)*c*.8),g,sin(q)*c),unit(n),w,[0,0,1,0],[1,min(1,.35+t),t,hash(i,j,a[0]*99)]);}f=unit(add(f,down,bend*l/M*7.5));p=add(p,f,l/M*L);}
    for(let j=0;j<M;j++)for(let i=0;i<K;i++){const A=n0+j*K+i,B=n0+j*K+(i+1)%K;o.I.push(A,A+K,B,B,A+K,B+K);}const e=n0+M*K;for(let i=1;i<K-1;i++)o.I.push(e,e+i+1,e+i);}
  function hooks(){
    const o=new Bag();for(const h of HOOKS)hook(o,h,[[(h.g===3?11:17)+(h.s<0?3:0),1]]);
    // Teeth: long yellow ones in front, short ones behind; one is broken, one is gone.
    for(const s of [1,-1]){const T=(b,x,y,z,l,r,down,more={})=>hook(o,{a:[s*x,y,z],d:unit([s*.06,.12,down]),down:[0,-1,0],l,r,bend:.35,...more},[[b,1]]);
      T(3,.066,1.660,-.105,.125,.0165,-1,{broken:s<0});T(3,.036,1.690,-.112,.055,.010,-1);T(3,.088,1.605,-.112,.050,.011,-1);T(3,.100,1.550,-.112,.044,.011,-1);if(s>0)T(3,.108,1.495,-.112,.038,.011,-1);
      T(4,.056,1.640,-.168,.100,.0145,1);T(4,.026,1.660,-.166,.045,.009,1);if(s<0)T(4,.078,1.585,-.162,.042,.010,1);T(4,.090,1.530,-.160,.038,.010,1);}
    return o;
  }

  // ---------- its ears ----------
  // Each a deep leaf of thin skin, as long as your arm is: ribs across its inside, its rim turned out, torn in old fights. u: -1..1 across, v: 0..1 from its foot to its tip.
  // EAX: along it, EAN: the way it is open, as drawn; rim(v): half as wide there; torn(u, v): metres to a tear (less than 0: gone).
  const EAX=unit([.42,-.10,.90]),EAN=unit(sub([.30,1,0],mul(EAX,dot([.30,1,0],EAX)))),EAW=cross(EAN,EAX),HALF=.56;
  const wide=v=>.41*Math.pow(max(0,sin(PI*min(1,Math.pow(.10+.90*v,.80)))),.78)*(1-.22*v);
  function ear(o,s){
    const NU=15,NV=22,b=s>0?5:7,sheet=back=>{const n0=o.n;for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){
        const u=i/NU*2-1,v=1-(1-j/NV)**1.35,q=at(u,v),e=.01,A=sub(at(u+e,v),at(u-e,v)),B=sub(at(u,min(1,v+e)),at(u,max(0,v-e)));let n=len(A)>1e-4?unit(cross(B,A)):EAN;if(back)n=mul(n,-1);
        const w=ease(.30,.80,v),m=x=>[x[0]*s,x[1],x[2]];o.put(m(add(q,n,back?.004+.028*(1-v)*(1-u*u):0)),m(n),[[b,1-w],[b+1,w]],[u,v,s,0],[back?4:3,mix(.35,1,ease(.0,.5,v)),1,(1-abs(u))*wide(v)]);}
      for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=n0+j*(NU+1)+i,c=a+NU+1;if(back===s>0)o.I.push(a,a+1,c,a+1,c+1,c);else o.I.push(a,c,a+1,a+1,c,c+1);}};
    function at(u,v){const w=wide(v),k=1-.45*v,deep=.20*k*(1-u*u)-.05*v*v,curl=.035*u*u*u*u*(1-v*.5),x=u*w*(1-.10*u*u),lean=.05*sin(v*PI)*(u>0?1:0);return add(add(add(EAR,EAX,v*EARS-.04),EAW,x+lean*u),EAN,-deep+curl+.10*v*v);}
    sheet(false);sheet(true);
  }
  function ears(){const o=new Bag();ear(o,1);ear(o,-1);return o;}

  // ---------- how it stands ----------
  // A turn: three columns; by a rad about x, y or z; the one that turns the ways a, b (upright to each other) into c, d.
  const ONE=[[1,0,0],[0,1,0],[0,0,1]],rx=a=>[[1,0,0],[0,cos(a),sin(a)],[0,-sin(a),cos(a)]],ry=a=>[[cos(a),0,-sin(a)],[0,1,0],[sin(a),0,cos(a)]],rz=a=>[[cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1]],on=(R,v)=>[R[0][0]*v[0]+R[1][0]*v[1]+R[2][0]*v[2],R[0][1]*v[0]+R[1][1]*v[1]+R[2][1]*v[2],R[0][2]*v[0]+R[1][2]*v[1]+R[2][2]*v[2]],then=(A,B)=>B.map(c=>on(A,c)),frame=(a,b)=>{const x=unit(a),y=unit(sub(b,mul(x,dot(b,x))));return [x,y,cross(x,y)];};
  const turns=(a,b,c,d)=>{const A=frame(a,b),B=frame(c,d);return [0,1,2].map(i=>add(add(mul(B[0],A[0][i]),B[1],A[1][i]),B[2],A[2][i]));};
  // One joint: R about its place p0, which is now at p1.
  const J=(R,p0,p1)=>({R,at:v=>add(p1,on(R,sub(v,p0))),p0,p1});
  // Two bones from S that reach for T and bend towards `pole`: where the joint between them is, and where they end (T, if they are long enough).
  function reach(S,T,a,b,pole){let d=sub(T,S),l=len(d);const most=(a+b)*.992;if(l>most){T=add(S,d,most/l);d=sub(T,S);l=most;}l=max(l,abs(a-b)+.02);const x=unit(d),p=unit(sub(pole,mul(x,dot(pole,x)))),k=max(-1,min(1,(a*a+l*l-b*b)/(2*a*l)));return {E:add(add(S,x,a*k),p,a*sqrt(1-k*k)),T};}
  const REST={ears:[{},{}],limbs:[]};
  // o: arch: + its back hunched, side: its chest turned aside, roll; look: [aside (+ its right), up out of the rock] of its head (rad), tilt; jaw: 0..1; swell: breath 0..1 (only in the shader);
  //   ears: [right, left]: {up: 0 laid back along its neck .. 1 stands, to: the way it opens [x, y, z] in its body's frame, curl: rad its tip hangs back, turn: a twitch, rad};
  //   limbs: [right arm, left arm, right leg, left leg]: {at: where its hand is [x, y, z] (its own frame), n: the way out of the rock there, f: the way its fingers point}: null: as drawn.
  function pose(o={}){
    const M=new Float32Array(BONES*16),put=(i,{R,p0,p1})=>{const t=sub(p1,on(R,p0));M.set([...R[0],0,...R[1],0,...R[2],0,...t,1],i*16);},{arch=0,side=0,roll=0,look=[0,0],tilt=0,jaw=0}=o;
    const chest=J(then(rz(-side*.5),then(rx(-arch*.45),ry(roll*.5))),WAIST,add(WAIST,[0,0,arch*.10])),hind=J(then(rz(side*.5),then(rx(arch*.75),ry(-roll*.5))),WAIST,chest.p1);put(1,chest);put(0,hind);
    const [a,e]=look,neck=J(then(chest.R,then(rz(-a*.45),rx(e*.45))),NECK,chest.at(NECK)),head=J(then(neck.R,then(rz(-a*.55),then(rx(e*.55),ry(tilt)))),HEAD,neck.at(HEAD));put(2,neck);put(3,head);
    const jawed=J(then(head.R,rx(-jaw*.62)),JAW,head.at(JAW));put(4,jawed);
    // Ears: laid back they lie flat along the neck, their inside to the hide; they turn as they rise, and standing they open to what they hear.
    [1,-1].forEach((s,i)=>{const q=(o.ears||REST.ears)[i]||{},up=q.up??1,m=v=>[v[0]*s,v[1],v[2]],P=m(EAR),R0=head.R,inv=v=>[dot(R0[0],v),dot(R0[1],v),dot(R0[2],v)],to=q.to?unit(inv(q.to)):[0,1,0];
      // (It cannot open backwards through its own head: at most a little past the side.)
      const lying=unit([s*.40,-.90,-.10]),stands=unit(add([s*.56,.04,.86],[to[0]*.30,to[1]*.18,min(0,to[2])*.2])),L=unit(mix3(lying,stands,up)),open=mix3([s*.35,.25,.9],[to[0]*1.1+s*.12,to[1]+.25,to[2]*.8],ease(.05,.7,up)),f0=unit(sub(open,mul(L,dot(open,L)))),fold=(1-ease(.06,.62,up))*2.75*s,f=add(mul(f0,cos(fold)),cross(L,f0),sin(fold));
      const R1=turns(m(EAX),m(EAN),L,f),tw=q.turn||0,R=then(R0,then(turns([1,0,0],[0,1,0],[1,0,0],[0,1,0]),R1)),spun=tw?then(R,turns(m(EAX),m(EAN),m(EAX),add(mul(m(EAN),cos(tw)),cross(m(EAX),m(EAN)),sin(tw)))):R,foot=J(spun,P,head.at(P)),half=add(P,m(EAX),HALF),c=q.curl??.12,A=m(EAX),N=m(EAN);
      put(5+i*2,foot);put(6+i*2,J(then(spun,turns(A,N,add(mul(A,cos(c)),N,-sin(c)),add(mul(N,cos(c)),A,sin(c)))),half,foot.at(half)));});
    const ends=[];
    for(let i=0;i<4;i++){const s=i%2?-1:1,arm=i<2,q=(o.limbs||[])[i],m=v=>[v[0]*s,v[1],v[2]],[a0,b0,c0]=(arm?ARM:LEG).map(m),body=arm?chest:hind,S=body.at(a0),k=[9,12,15,18][i],palm=m(arm?PALM:SOLE);
      const T=q&&q.at?q.at:body.at(c0),pole=on(body.R,m(arm?ELBOW:KNEE)),r=reach(S,T,len(sub(b0,a0)),len(sub(c0,b0)),pole),p0=m(arm?ELBOW:KNEE);
      const n=q&&q.n||on(body.R,[0,0,1]),f=q&&q.f||on(body.R,palm),H=turns([0,0,1],palm,n,f);
      // (The hand is turned against the upper arm: half of that turn is in the forearm, else the wrist is wrung.)
      const ax=unit(sub(r.T,r.E)),flat=v=>{const w=sub(v,mul(ax,dot(v,ax)));return len(w)>.05?unit(w):null;},p1=flat(pole),h1=flat(on(H,p0));let half=pole;if(p1&&h1){const w=Math.atan2(dot(cross(p1,h1),ax),dot(p1,h1)),a=w*.5;if(pose.wrung)pose.wrung(i,w,ax);half=add(mul(p1,cos(a)),cross(ax,p1),sin(a));}
      put(k,J(turns(sub(b0,a0),p0,sub(r.E,S),pole),a0,S));put(k+1,J(turns(sub(c0,b0),p0,ax,half),b0,r.E));put(k+2,J(H,c0,r.T));
      // (easy: which way its fingers would point there if nothing in the wrist were turned.)
      const A0=turns(sub(c0,b0),p0,ax,pole),n0=on(A0,[0,0,1]),x=cross(n0,n),sn=len(x),f0=on(A0,palm),turned=sn>.02?turns(n0,cross(x,n0),n,cross(x,n)):null,g=turned?on(turned,f0):f0,flat2=sub(g,mul(n,dot(g,n)));ends.push({S,E:r.E,T:r.T,easy:len(flat2)>.1?unit(flat2):null});}
    pose.head=head;pose.neck=neck;pose.chest=chest;pose.hind=hind;pose.ends=ends;return M;
  }
  return {EAX,EAN,EAW,BONES,ARM,LEG,HEAD,NECK,EAR,EARS,WAIST,PALM,SOLE,F,skin,weights,hair,solid,hooks,ears,pose,hash,add,sub,mul,dot,cross,len,unit,mix,mix3,ease,Bag};
})();
if(typeof module!=='undefined')module.exports={listenerForm};
