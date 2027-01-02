'use strict';
// THE SHAPE OF THE CREATURE NEST (foe-nest.js): a heap of swollen skin over a crack in his rock. Each mouth sits on a sac of its own; ropes of skin hold it to the rock, with webs between them as the small ones have between their legs.
// creatureNestForm: plan(mouths, seed): where its sacs, mouths and ropes are; high(plan, x, y): how high the skin stands over the rock there (m); body(plan): all its triangles in its own metres (x aside, y up, z out of the rock). Pure (Node-tested).
const creatureNestForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,exp,atan2,round}=Math,TAU=2*PI;
  const ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);},smax=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return max(a,b)+h*h*k*.25;},near=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d;};
  const dice=seed=>{let s=(seed*7919+13)>>>0;return (a=0,b=1)=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return a+(b-a)*s/4294967296;};};
  // ACROSS: its skin reaches so far from its middle, webs and ropes not counted (m, size 1). LIP: a mouth that stands open is so many times as wide as the bud is thick.
  // FOOT: the skin of its bud begins so far from its middle (of its thickness).
  const ACROSS=.86,LIP=1.62,FOOT=1.62,KEPT=new Map();
  // LEAN: so much a mouth looks aside, for each metre from the middle.
  const LEAN=.95;
  function plan(n=4,seed=1){
    const key=n+' '+seed;if(KEPT.has(key))return KEPT.get(key);const A=dice(seed+n*31),a0=A(0,TAU),far={3:.36,4:.43,5:.50}[n],sacs=[];
    for(let i=0;i<n;i++){const a=a0+i*TAU/n+A(-.24,.24),r=far+A(-.06,.06),x=cos(a)*r,y=sin(a)*r*1.04,l=hypot(x*LEAN,y*LEAN,1),big=i===0?1.12:A(.84,1.06);sacs.push({x,y,R:.45*big,H:A(.42,.52)*big,r:.158*(.5+.5*big),d:[x*LEAN/l,y*LEAN/l,1/l],seed:A(0,9)});}
    // (Those below hang a little: longer ropes, lower down.)
    const ropes=[],m=10;for(let i=0;i<m;i++){const a=(i+A(-.34,.34))*TAU/m,down=abs(sin(a)),thick=A();/* (no two alike: a few thick ones carry it, thin ones between) */ropes.push({a,L:.98+.50*thick*A(.6,1)+.14*down*A(),w:.030+.050*thick,bend:A(-.30,.30)});}
    const P={n,seed,sacs,ropes,far};KEPT.set(key,P);return P;
  }
  // So far out the skin reaches in this direction: to the end of a rope, or to the hem of the web between two.
  const hem=(P,a)=>{let L=.80+.04*sin(a*3+P.seed)+.02*sin(a*7+P.seed*3);for(const q of P.ropes){const d=near(a,q.a);L=max(L,.80+(q.L-.80)*exp(-((abs(d)/(.07+1.6*q.w))**.95)));}return L;};
  // (Each hangs in its skin: above long and slack, below round and full.)
  const sac=(q,x,y)=>{const v=y-q.y,r=hypot(x-q.x,v*(v>0?.80:1.06))/q.R;return r>=1?0:q.H*(1-r**2.4)**.75;},lumps=(P,x,y)=>.5*sin(x*8.1+P.seed*2+2.2*sin(y*4.3))*sin(y*7.3+P.seed+1.7*sin(x*5.1))+.32*sin(x*15+y*9+P.seed*5)*sin(y*17-x*6);
  function high(P,x,y){
    const r=hypot(x,y),a=atan2(y,x),L=hem(P,a),s=r/L;let h=0;const mid=r/.60;h=mid<1?.37*(1-mid**2.4)**.7:0;for(const q of P.sacs)h=smax(h,sac(q,x,y),.22);h+=.055*lumps(P,x,y)*ease(.05,.30,h);
    // The skirt: thin skin down to the rock, drawn tight over the ropes, slack between them.
    let skirt=s<1?.20*(1-s)**1.35:0,rope=0;for(const q of P.ropes){const d=near(a,q.a+q.bend*(1-s)**2),w=q.w*(1.5-1.15*min(1,s)),k=exp(-((d*r/w)**2));rope=max(rope,k*(.25+9*q.w)*.085*(1-min(1,s))**.8);}
    h=smax(h,skirt,.14)+rope*ease(.34,.72,r);
    return h;
  }
  // kinds (q.x): 0 skin: [0, which sac, how much its, how high it stands 0..1]; 1 a mouth: [1, which, angle, along: 0 its foot .. 1 its lip .. 2 down its throat]; 2 the rock under it: [2, how far out, angle, is it on the rock].
  // more: skin: [how thin, on a rope, how open to the sky, how far from the next mouth, of its foot]; mouth: [how thick, dice, how high its middle is, 1]. pos and nor of a mouth: where its foot meets the skin (the shader makes the rest: it moves).
  const PER=15,OUT=60,MA=60,MS=27,SA=56,SR=12;
  // The rows of its skin: close together over each rope, wide in the webs.
  const rows=P=>{const l=P.ropes.map(q=>q.a).sort((a,b)=>a-b),o=[];l.forEach((a,i)=>{const b=i+1<l.length?l[i+1]:l[0]+TAU;for(let k=0;k<PER;k++){const t=k/PER;o.push(a+(b-a)*(t-.62*sin(TAU*t)/TAU));}});return o;};
  // (Asked for over and over, for its slopes and its shade: from a net of 2 cm, made once.)
  function net(P){const N=181,W=1.8,d=2*W/(N-1),t=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)t[j*N+i]=high(P,i*d-W,j*d-W);return (x,y)=>{const a=max(0,min(N-1.001,(x+W)/d)),b=max(0,min(N-1.001,(y+W)/d)),i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i;return (t[k]*(1-u)+t[k+1]*u)*(1-v)+(t[k+N]*(1-u)+t[k+N+1]*u)*v;};}
  function body(P){
    const soft=net(P);
    const pos=[],nor=[],q=[],more=[],I=[],grid=(o,w,h,turn)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=o+j*(w+1)+i;if(turn)I.push(k,k+w+1,k+1,k+1,k+w+1,k+w+2);else I.push(k,k+1,k+w+1,k+1,k+w+2,k+w+1);}};
    // First what lies on the rock: it is drawn first, all else over it.
    for(let j=0;j<=SR;j++)for(let i=0;i<=SA;i++){const a=i/SA*TAU,t=j/SR,r=.45+t*(1.05+.75*max(0,-sin(a))**1.5);pos.push(cos(a)*r,sin(a)*r,0);nor.push(0,0,1);q.push(2,t,a,1);more.push(0,0,1,0);}grid(0,SA,SR,true);
    // Its mouths before its skin: that is laid over the foot of each, thinner and thinner, so no seam is seen.
    P.sacs.forEach((S,m)=>{const o=pos.length/3,z=high(P,S.x,S.y)-.03;for(let j=0;j<=MS;j++)for(let i=0;i<=MA;i++){const a=i/MA*TAU,x=S.x+cos(a)*S.r*FOOT*1.12,y=S.y+sin(a)*S.r*FOOT*1.12,e=.02,u=(soft(x+e,y)-soft(x-e,y))/(2*e),v=(soft(x,y+e)-soft(x,y-e))/(2*e),l=hypot(u,v,1);pos.push(x,y,high(P,x,y)-.016);nor.push(-u/l,-v/l,1/l);q.push(1,m,a,j/MS*2);more.push(S.r,S.seed,z,1);}grid(o,MA,MS);});
    const o=pos.length/3,A=rows(P),ROUND=A.length;for(let j=0;j<=OUT;j++)for(let i=0;i<=ROUND;i++){
      const a=A[i%ROUND],L=hem(P,a),s=(j/OUT)**.86,r=s*L,x=cos(a)*r,y=sin(a)*r;let h=high(P,x,y);h-=.05*ease(.90,1,s);/* (its hem grows into the rock) */
      const e=.02,hx=(soft(x+e,y)-soft(x-e,y))/(2*e),hy=(soft(x,y+e)-soft(x,y-e))/(2*e),l=hypot(hx,hy,1);let b=0,best=0;P.sacs.forEach((q,k)=>{const w=sac(q,x,y);if(w>best){best=w;b=k;}});const S=P.sacs[b],w=ease(1,.72,hypot(x-S.x,y-S.y)/S.R);
      // How open it lies: lower than what is round it: dark.
      let round=0;for(let k=0;k<8;k++)round+=soft(x+cos(k*.785)*.13,y+sin(k*.785)*.13)/8;const open=max(.18,min(1,1-(round-soft(x,y))*6.5-(.10*ease(.10,0,h))));
      let rope=0;for(const q of P.ropes)rope=max(rope,exp(-((near(a,q.a+q.bend*(1-s)**2)*r/q.w)**2)));rope*=ease(.45,.7,r);const flank=w*(1-ease(.0,.5,1-hypot(x-S.x,y-S.y)/S.R));
      pos.push(x,y,h);nor.push(-hx/l,-hy/l,1/l);q.push(0,b,w,max(0,min(1,h/.5)));let m=9;for(const q of P.sacs)m=min(m,hypot(x-q.x,y-q.y)/q.r/FOOT);more.push(max(.25,.55*w+.4*flank,.9*ease(.66,.85,r)*(1-rope)),rope,open,m);}
    grid(o,ROUND,OUT,true);
    return {pos:new Float32Array(pos),nor:new Float32Array(nor),q:new Float32Array(q),more:new Float32Array(more),I:new Uint32Array(I),stain:(SA+1)*(SR+1),skin:(ROUND+1)*(OUT+1),n:pos.length/3};
  }
  return {ACROSS,LIP,FOOT,plan,hem,sac,high,body,ease,dice,OUT,MA,MS,SA,SR};
})();
if(typeof module!=='undefined')module.exports={creatureNestForm};
