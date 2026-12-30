'use strict';
// THE FALSE STONE: a creature that looks like a good hold. It lies on him, shut like a boulder. Whoever looks twice sees it: it breathes, nothing grows on it, a fine line runs round it and over it; and at each DOWN of his it ducks. Strike a pick into it: it wakes, gets up and walks off with the pick in its back. It does nothing else to anybody.
// falseStoneRules: its numbers, its times, its shell as something solid; falseStonePatch: the rock it lies on and walks over; falseStoneWalker: what it does, step by step; falseStoneBones: where each piece of it is then (all four pure, Node-tested: tests/false-stone-tests.js).
// falseStone(level, list, o): hangs them into a level, before its play begins and after all else that sticks in him (as giantFoes, veteran-foes.js). One global; how it looks and sounds: false-stone-look.js, false-stone-sound.js; its test room: false-stone-room.js.
//   list, as many as one likes, in the wall's own numbers: {u, v: where it lies (aside, up); wall: its id, if it is not the first one; and falseStoneRules.NUMBERS: least, most, step, first}.
//   o.place(q, u, v) -> [x, y, z] in his part's metres near the face, o.out(q, u, v) -> its way out: for a wall that journey-rock.js does not know; o.taught: how often each hint is said (3).
// level.stones: {set(list): another list, at once (the level editor), fits(entry) -> '' or why it cannot be there, herds, list}.
// Its own metres: x to its right, y to its head, z out of its back; 0: the middle of its lower rim. (A larger one: these are longer: k.)
const falseStoneRules=(()=>{
  const {min,max,hypot,abs,sqrt,sin,cos,PI,exp,floor}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  // For the level editor: name: [least, most, step, first, word].
  const NUMBERS={turn:[-180,180,5,0,'which way its head looks (0: up)'],size:[.75,1.35,.05,1,'how large'],goes:[2,8,.5,5,'how far it walks (m)'],to:[-180,180,5,90,'which way it walks (0: up, 90: to the right)'],speed:[.3,1,.05,.6,'how fast (m a second)'],keeps:[1,3.4,.2,3.2,'how long it has the pick, until the cord brings it back (s)'],home:[0,120,5,30,'after so long it goes back to its place (s; 0: never)'],real:[0,1,1,0,'1: a real stone: it never moves, moss grows on it']};
  const own=e=>{const o={};for(const k in NUMBERS){const [a,b,,f]=NUMBERS[k],v=+(e[k]??f);o[k]=max(a,min(b,v===v?v:f));}return o;};
  // SIGN: from the strike until it goes off with the pick (s): so long one can still take it out.
  // The pick hangs on its red cord: own.keeps s later that is out at its end and brings it back, FLY: [least, s for each metre, most] on its way. BACK: never, by nothing, is a hand longer without its pick (s). PULL: so near (m) a click with the empty hand does it at once. SNAP: so long one sees that (s; the hand has it at once).
  // FEET: so long one stands on it until it wakes (s).
  const SIGN=1.0,BACK=4,FLY=[.30,.05,.5],PULL=4,SNAP=.14,FEET=.35;
  // LIES: so high its rim is over the rock as it lies (m: under it), STANDS, LOW: as it presses itself on while he moves. DUCK: so much deeper it goes at his DOWN.
  const LIES=-.165,STANDS=.25,LOW=.06,DUCK=.055;
  // Its steps: STEP s in the air, LIFT m high; TURN: how fast it turns (rad/s). SHAKES, THROWS: s of its shaking, and when in it the pick flies. SETTLES: s until it lies again.
  const STEP=.32,LIFT=.15,TURN=.86,SHAKES=1.25,THROWS=.50,SETTLES=2.5;
  // Its legs: SH: where they come out of the body, FOLD: the elbow, WRIST: the wrist, drawn in; HOME: where its feet stand; UPPER, LOWER: how long the two pieces are (m). In front to the right, in front to the left, behind to the right, behind to the left.
  const LEGS=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([s,f])=>({s,f,sh:[.34*s,f>0?.40:-.44,.15],fold:[.45*s,f>0?.33:-.40,.11],wrist:[.38*s,f>0?.10:-.16,.07],home:[(f>0?.93:.91)*s,f>0?.60:-.64]})),UPPER=.47,LOWER=.51;
  // HEAD: where its skull begins, drawn in; OUT: so far it comes out (m).
  // BACKWARD: so far it turns its head to look back (rad). CLAWS: so far inside its edge the foot is whose claws one sees (m).
  const HEAD=[0,.36,.13],OUT=.50,BACKWARD=1.45,CLAWS=.15;

  // ---------- its shell ----------
  const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const m=(a,b,t)=>a+(b-a)*t;return m(m(m(hash(i,j,k),hash(i+1,j,k),u),m(hash(i,j+1,k),hash(i+1,j+1,k),u),v),m(m(hash(i,j,k+1),hash(i+1,j,k+1),u),m(hash(i,j+1,k+1),hash(i+1,j+1,k+1),u),v),w)*2-1;};
  const smax=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25;};
  // A boulder: some planes he was broken along, their edges worn. KINDS different ones. WIDE, LONG, HIGH: half as wide, half as long, how high (m).
  const KINDS=3,WIDE=.68,LONG=.82,HIGH=.66,kinds=[];
  function planes(kind){
    if(kinds[kind])return kinds[kind];let s=4711+kind*977;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),P=[],n=(f,e)=>[cos(f)*cos(e),sin(f)*cos(e),sin(e)],r=f=>1/Math.pow(Math.pow(abs(cos(f))/WIDE,2.7)+Math.pow(abs(sin(f))/LONG,2.7),1/2.7),put=(f,e,k,z)=>{const q=n(f,e),p=[cos(f)*r(f)*k,sin(f)*r(f)*k,z];P.push([...q,dot(q,p)]);};
    const N=8,f0=R(0,1);for(let i=0;i<N;i++)put((i+f0+R(-.22,.22))/N*2*PI,R(.10,.34),R(.97,1.03),.06);
    const M=7,g0=R(0,1);for(let i=0;i<M;i++)put((i+g0+R(-.25,.25))/M*2*PI,R(.62,.92),R(.80,.88),R(.44,.52));
    // (Its top is nearly flat: that is what makes it a good hold.)
    {const q=unit([R(-.10,.10),R(-.12,.06),1]);P.push([...q,HIGH*q[2]]);}{const f=R(0,6.28),q=n(f,1.25);P.push([...q,dot(q,[cos(f)*.36,sin(f)*.36,HIGH-.015])]);}
    return kinds[kind]=P;
  }
  // Metres to it (less than 0: inside), its lower end open: it goes on down into the rock.
  function shell(kind,x,y,z){const P=planes(kind);let d=-9;for(let i=0;i<P.length;i++){const q=P[i],e=q[0]*x+q[1]*y+q[2]*z-q[3];d=d<-8?e:smax(d,e,.045);}return d+.022*noise(x*2.6+kind*7,y*2.6,z*2.6+3)+.009*noise(x*7.3,y*7.3+kind*5,z*7.3);}
  // The same as a net of distances, for hands, feet and shots: read in between.
  const CELL=.06,LO=[-1.02,-1.14,-.42],NUM=[35,39,23],HI=LO.map((v,i)=>v+(NUM[i]-1)*CELL),nets=[];
  function solid(kind,x,y,z){
    let N=nets[kind];if(!N){N=nets[kind]=new Float32Array(NUM[0]*NUM[1]*NUM[2]);for(let k=0,n=0;k<NUM[2];k++)for(let j=0;j<NUM[1];j++)for(let i=0;i<NUM[0];i++){const c=LO[2]+k*CELL;N[n++]=max(shell(kind,LO[0]+i*CELL,LO[1]+j*CELL,c),-.34-c);}}
    const a=cl(x,LO[0],HI[0]),b=cl(y,LO[1],HI[1]),c=cl(z,LO[2],HI[2]);
    const u=(a-LO[0])/CELL,v=(b-LO[1])/CELL,w=(c-LO[2])/CELL,i=min(NUM[0]-2,u|0),j=min(NUM[1]-2,v|0),k=min(NUM[2]-2,w|0),f=u-i,g=v-j,h=w-k,X=NUM[0],Y=X*NUM[1],p=k*Y+j*X+i,q=p+Y;
    const m=(N[p]*(1-f)+N[p+1]*f)*(1-g)+(N[p+X]*(1-f)+N[p+X+1]*f)*g,n=(N[q]*(1-f)+N[q+1]*f)*(1-g)+(N[q+X]*(1-f)+N[q+X+1]*f)*g,d=m*(1-h)+n*h;
    // (Outside the net: at least so far, and without a step at its edge: else a body beside it is taken to be in it.)
    return a===x&&b===y&&c===z?d:hypot(a-x,b-y,c-z,max(0,d));
  }
  // ---------- where it breaks: the pieces of its shell. They fit so well that one sees a fine line and no more. ----------
  // 0 front, 1 middle, 2 rear, 3..6 on its elbows (as LEGS), 7 before its face. cut(i, p): less than 0: this piece has that place. JOINT: half of the line's width (m).
  const JOINT=.0055,MIDDLE=[[0,.44,.30],[0,-.01,.32],[0,-.50,.29],...LEGS.map(l=>[.50*l.s,l.f>0?.33:-.40,.13]),[0,.72,.14]],rag=(x,y,z)=>.030*noise(x*4.1+9,y*4.1,z*4.1)+.013*noise(x*11,y*11+4,z*11);
  const lump=(x,y,z,c,r)=>{let a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2];a*=a;b*=b;d*=d;return (sqrt(sqrt(a*a+b*b+d*d))-1)*min(r[0],r[1],r[2]);},KNEE=[.27,.205,.30],FACE=[.215,.150,.27];
  function cut(i,x,y,z){
    const j=rag(x,y,z),knee=n=>lump(x,y,z,[.64*LEGS[n].s,LEGS[n].f>0?.34:-.40,.04],KNEE)+j*.8,face=()=>lump(x,y,z,[0,.80,.03],FACE)+j*.7;
    if(i>2&&i<7)return max(knee(i-3),-z);if(i===7)return max(face(),-z);
    let d=-z;for(let n=0;n<4;n++)if(LEGS[n].f*y>-.15)d=max(d,-knee(n));if(y>.3)d=max(d,-face());
    const a=y-.27-.17*x-j,b=-y-.27+.13*x+j;return max(d,i===0?-a:i===2?-b:max(a,b));
  }
  // The two long seams alone, metres to each with a sign: for the cracks of the real ones.
  const seams=(x,y,z)=>{const j=rag(x,y,z);return [y-.27-.17*x-j,y+.27-.13*x-j];};
  const piece=(kind,i,x,y,z)=>max(shell(kind,x,y,z),cut(i,x,y,z)+JOINT);
  return {add,sub,dot,cross,len,unit,mix,mix3,cl,ease,NUMBERS,own,SIGN,BACK,FLY,PULL,SNAP,FEET,LIES,STANDS,LOW,DUCK,STEP,LIFT,TURN,SHAKES,THROWS,SETTLES,LEGS,UPPER,LOWER,HEAD,OUT,BACKWARD,CLAWS,KINDS,WIDE,LONG,HIGH,noise,hash,shell,solid,cut,piece,seams,JOINT,MIDDLE};
})();

// ---------- the rock it lies on and walks over ----------
// Told as heights over a plane that lies on the rock there: a: to the right (m), b: up. o: {F(x, y, z): metres to his rock (FAR where it is not made), FAR, at: [x, y, z] near the face, out: its way out, goes, to: how far and which way it walks (m, rad: 0 up, + to the right), k: how large it is}.
// find(n): n rows more; ready, none (there is no rock), wait (it is not made yet). place(a, b, w): in his part's metres; h(a, b): how high the rock is; lie(a, b, e): {w: how high it lies there, n: how the ground leans}; e: 0 it lies, sunk between the lumps, .. 1 it stands over them; up(a, b): the rock's way out at one place; A, B: its two beds [a, b].
function falseStonePatch(o){
  const R=falseStoneRules,{add,sub,dot,cross,unit,mix,mix3,ease}=R,{min,max,abs,sin,cos,ceil,exp,hypot}=Math,F=o.F,FAR=o.FAR??1e3,k=o.k||1,G=.11*k,UP=[0,1,0],A=[0,0],B=[sin(o.to)*o.goes,cos(o.to)*o.goes],M=1.55*k;
  const P={ready:false,none:false,wait:false,A,B,k,G,O:null,X:null,Y:null,N:null};let a0,b0,nu,nv,H,S,T,ok,row=0;
  const grad=(p,e)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  function down(p,n,most){let t=0;for(let i=0;i<90&&t<most;i++){const f=F(p[0]-n[0]*t,p[1]-n[1]*t,p[2]-n[2]*t);if(f>=FAR-.01)return NaN;if(f<.003)return t;t+=max(.008,f*.8);}return Infinity;}
  // First the plane: on the rock in the middle of its way, leaning as the rock does there over some metres.
  function begin(){
    const n0=unit(o.out);let p=null;for(const h of [6,4,2.5,1.4]){const q=add(o.at,n0,h);if(F(...q)<.2)continue;const d=down(q,n0,h+6);if(d!==d){P.wait=true;return false;}if(d<Infinity){p=add(q,n0,-d);break;}}if(!p){P.none=true;return false;}
    let n=[0,0,0];const X0=unit(cross(abs(n0[1])>.95?[0,0,1]:UP,n0)),Y0=cross(n0,X0);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const q=add(add(add(p,X0,i*.45*k+B[0]*.5*(i+2)/4),Y0,j*.45*k+B[1]*.5*(j+2)/4),n0,1.2),d=down(q,n0,3.4);if(d===d&&d<Infinity)n=add(n,grad(add(q,n0,-d),.4));}
    P.N=unit(n);if(dot(P.N,n0)<.3)P.N=n0;P.X=unit(cross(abs(P.N[1])>.95?[0,0,1]:UP,P.N));P.Y=cross(P.N,P.X);P.O=p;
    a0=min(0,B[0])-M;b0=min(0,B[1])-M;nu=ceil((max(0,B[0])+M-a0)/G)+1;nv=ceil((max(0,B[1])+M-b0)/G)+1;H=new Float32Array(nu*nv);ok=new Uint8Array(nu*nv);return true;
  }
  const place=(a,b,w=0)=>[0,1,2].map(i=>P.O[i]+P.X[i]*a+P.Y[i]*b+P.N[i]*w);
  function find(n=4){
    P.wait=false;if(P.ready||P.none)return P.ready;if(!P.O&&!begin())return false;
    while(n-->0&&row<nv){for(let i=0;i<nu;i++){const a=a0+i*G,b=b0+row*G,j=row*nu+i;let d=Infinity,h=0;for(h of [1.6,2.8,.8]){const q=place(a,b,h);if(F(...q)>.05){d=down(q,P.N,h+4.8);if(d!==d){P.wait=true;return false;}if(d<Infinity)break;}}ok[j]=d<Infinity?1:0;H[j]=ok[j]?h-d:NaN;}row++;}
    if(row<nv)return false;
    // (Where there is none: as the nearest.)
    for(let n=0;n<60;n++){let bad=0;const was=H.slice();for(let i=0;i<H.length;i++)if(was[i]!==was[i]){let s=0,m=0;for(const e of [i-1,i+1,i-nu,i+nu])if(was[e]===was[e]&&was[e]!==undefined){s+=was[e];m++;}if(m)H[i]=s/m-.05;else bad++;}if(!bad)break;}
    // S: the same, soft: how the whole of it lies; T: so much stands out of that under its belly.
    const blur=(V,r)=>{const m=ceil(r*2.2/G),w=[];for(let i=-m;i<=m;i++)w.push(exp(-((i*G/r)**2)/2));const go=(V,dx,dy)=>{const o=new Float32Array(V.length);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let s=0,q=0;for(let e=-m;e<=m;e++){const x=max(0,min(nu-1,i+e*dx)),y=max(0,min(nv-1,j+e*dy));s+=V[y*nu+x]*w[e+m];q+=w[e+m];}o[j*nu+i]=s/q;}return o;};return go(go(V,1,0),0,1);};
    S=blur(H,.34*k);T=new Float32Array(H.length);const m=ceil(.5*k/G);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let t=0;for(let y=-m;y<=m;y++)for(let x=-m;x<=m;x++){if(x*x+y*y>m*m)continue;const e=max(0,min(nv-1,j+y))*nu+max(0,min(nu-1,i+x));t=max(t,H[e]-S[j*nu+i]-.18*(hypot(x,y)/m)**2*k);}T[j*nu+i]=t;}
    T=blur(T,.22*k);Object.assign(P,{grid:{a0,b0,nu,nv,H,ok}});P.ready=true;return true;
  }
  const at=(V,a,b)=>{const x=max(0,min(nu-1.001,(a-a0)/G)),y=max(0,min(nv-1.001,(b-b0)/G)),i=x|0,j=y|0,u=x-i,v=y-j,e=j*nu+i;return (V[e]*(1-u)+V[e+1]*u)*(1-v)+(V[e+nu]*(1-u)+V[e+nu+1]*u)*v;};
  const lean=(V,a,b,e)=>unit(add(add(P.N,P.X,-(at(V,a+e,b)-at(V,a-e,b))/(2*e)),P.Y,-(at(V,a,b+e)-at(V,a,b-e))/(2*e)));
  const h=(a,b)=>at(H,a,b),up=(a,b,e=.13*k)=>lean(H,a,b,e),lie=(a,b,e=1)=>({w:at(S,a,b)+at(T,a,b)*(.95*e-.23),n:lean(S,a,b,.3*k)}),into=p=>{const d=sub(p,P.O);return [dot(d,P.X),dot(d,P.Y),dot(d,P.N)];};
  // Exactly where a foot meets the rock there: [place, metres it may be wrong].
  function touch(a,b){const w=h(a,b),q=place(a,b,w+.35),d=down(q,P.N,.8);if(!(d<.8))return [place(a,b,w),.3];const p=add(q,P.N,-d);return [p,abs(d-.35)];}
  // Does it lie and walk well? 'rock': there is none under a part of it, 'edge': its way goes over a step or a sharp edge.
  function fits(){let bad=0,step=0;const L=hypot(...B)||1;for(let s=-.5;s<=L+.5;s+=.12)for(let e=-.8;e<=.81;e+=.16){const u=s/L,a=B[0]*u+B[1]/L*e*k,b=B[1]*u-B[0]/L*e*k,x=Math.round((a-a0)/G),y=Math.round((b-b0)/G);if(x<0||y<0||x>=nu||y>=nv)continue;if(!ok[y*nu+x])bad++;else if(max(abs(h(a+.22*k,b)-h(a-.22*k,b)),abs(h(a,b+.22*k)-h(a,b-.22*k)))>.62*k)step++;}
    // (And its two beds: neither may its rim stand off the rock there, nor the rock stick up into it.)
    let off=0;if(bad<=12)for(const [a,b] of [A,B]){const l=lie(a,b,0),n=l.n,z=dot(n,P.N);for(let i=0;i<48;i++){const r=(i&1?.68:.80)*k,x=cos(i/24*Math.PI)*r,y=sin(i/24*Math.PI)*r,g=l.w+R.LIES*k-(dot(n,P.X)*x+dot(n,P.Y)*y)/z-h(a+x,b+y);if(g>.09*k||g<-.62*k)off+=g>.20*k?4:1;}}
    // (And over its way: no rock that hangs into it.)
    let low=0;if(bad<=12)for(let s=0;s<=L+.01;s+=.25)for(const e of [-.45,0,.45]){const u=min(1,s/L),a=B[0]*u+B[1]/L*e*k,b=B[1]*u-B[0]/L*e*k;if(F(...place(a,b,lie(a,b).w+.50*k))<.16*k)low++;}
    return bad>12?'rock':step>14||off>3||low>1?'edge':'';}
  return Object.assign(P,{find,place,into,h,up,lie,touch,fits});
}

// ---------- what it does ----------
// o: {patch, own: its numbers, kind, seed, free(c): true: it may be there, nobody is in its way; else how far he is from it (m)}.
// c: {st: 'off' (its rock is not made), 'lies', 'wakes', 'walks', 'shakes', 'settles'; t: s in it; a, b, th: where it is, which way its head looks; O, X, Y, N: how its shell lies; up, pitch, roll, yaw: springs; open: how far its pieces stand apart; legs; out: 0 its head is in .. 1 out; picks: [{hand, ..}] in its back; at: which bed it goes to}.
// strike(what): 'pick' (one sticks in it), 'blow', 'shot', 'feet'; off(): the picks it has are gone. events: {type, ..}: 'stirs', 'step', 'rises', 'goes' (now it takes the pick with it), 'shakes', 'throws', 'digs', 'down', 'lies', 'ducks', 'bends' (a blow while it walks), 'grips'.
function falseStoneWalker(o){
  const R=falseStoneRules,{add,sub,dot,cross,unit,mix,mix3,ease,cl,len}=R,{min,max,abs,sin,cos,exp,PI,hypot,atan2,ceil,sqrt}=Math,P=o.patch,k=P.k,q=o.own,events=[],TAU=2*PI;
  let seed=(o.seed||1)*7919+13;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),S=x=>({x,v:0}),sp=(s,to,f,z,h)=>{const w=TAU*f;s.v+=(w*w*(to-s.x)-2*z*w*s.v)*h;s.x+=s.v*h;};
  const c={st:'off',t:0,a:0,b:0,th:q.turn*PI/180,v:0,va:0,vb:0,w:0,k,kind:o.kind||0,real:q.real>.5,up:S(R.LIES),pitch:S(0),roll:S(0),yaw:S(0),sx:S(0),sy:S(0),sag:S(0),open:S(0),bend:S(0),arch:S(0),twist:S(0),duck:S(0),out:S(0),hy:S(0),hp:S(0),hr:S(0),lid:S(0),tail:S(0),breath:0,phase:rnd(),puff:0,visor:0,picks:[],kept:0,at:0,idle:0,block:0,clock:rnd()*20,blink:3,look:[0,0],gaze:0,O:[0,0,0],X:[1,0,0],Y:[0,1,0],N:[0,0,1],legs:null,threw:false,went:false,fright:0,hurry:0,tries:0,gives:false,from:[0,0],looked:false,close:0,back:0,peek:{st:'waits',i:0,t:2.4,k:0,at:null,n:null}};
  const tell=(type,d)=>{if(events.length>60)events.shift();events.push({type,c,...d});};
  // ---------- how its shell lies ----------
  function stand(){
    const g=P.lie(c.a,c.b,ease(R.LIES,R.STANDS*.8,c.up.x)),n=g.n,f=add(P.X.map(v=>v*sin(c.th+c.yaw.x)),P.Y,cos(c.th+c.yaw.x));let Y=unit(sub(f,n.map(v=>v*dot(f,n)))),X=cross(Y,n),N=n;const p=c.pitch.x,r=c.roll.x;
    {const y=add(Y.map(v=>v*cos(p)),N,sin(p)),m=add(N.map(v=>v*cos(p)),Y,-sin(p));Y=y;N=m;}{const x=add(X.map(v=>v*cos(r)),N,-sin(r)),m=add(N.map(v=>v*cos(r)),X,sin(r));X=x;N=m;}
    // (Its weight pulls it down along him.)
    const D=[n[0]*n[1],n[1]*n[1]-1,n[2]*n[1]],up=c.up.x-c.duck.x+.014*c.breath*(1-c.puff);c.O=P.place(c.a,c.b,g.w).map((v,i)=>v+(n[i]*up+X[i]*c.sx.x+Y[i]*c.sy.x+D[i]*c.sag.x)*k);c.X=X;c.Y=Y;c.N=N;c.n=n;
  }
  const out=(p,s=k)=>[0,1,2].map(i=>c.O[i]+(c.X[i]*p[0]+c.Y[i]*p[1]+c.N[i]*p[2])*s),into=p=>{const d=sub(p,c.O);return [dot(d,c.X)/k,dot(d,c.Y)/k,dot(d,c.N)/k];};
  // ---------- its feet ----------
  // Where this foot wants to stand if it lies at a, b, th: the evenest place near by: [a, b, how it stands].
  const SPOTS=[[0,0],[.11,0],[-.11,0],[0,.12],[0,-.12],[.09,.1],[-.09,-.1],[.09,-.1],[-.09,.1]];
  const homeOf=(l,a=c.a,b=c.b,th=c.th)=>[a+(l.d.home[0]*cos(th)+l.d.home[1]*sin(th))*k,b+(l.d.home[1]*cos(th)-l.d.home[0]*sin(th))*k];
  function hold(a,b){let best=null,m=1e9;for(const [x,y] of SPOTS){const u=a+x*k,v=b+y*k,n=P.up(u,v),t=P.touch(u,v),e=(1-dot(n,P.lie(u,v).n))*2.2+hypot(x,y)*1.3+t[1]*3;if(e<m){m=e;best=[u,v,n,t[0]];}}return best;}
  c.legs=R.LEGS.map((d,i)=>({d,i,st:'in',t:0,T:.3,from:null,to:null,at:[0,0,0],ab:[0,0],n:[0,0,1],air:0,s:0,curl:S(0),tilt:0,hit:0}));
  function send(l,a,b,T=R.STEP){const h=hold(a,b);Object.assign(l,{from:l.at.slice(),fn:l.n.slice(),to:h[3],tn:h[2],ab:[h[0],h[1]],rest:hypot(h[0]-a,h[1]-b)/k,t:0,T,st:l.st==='in'?'comes':'air',high:R.LIFT});
    // (As high as what is in its way needs.)
    const p=P.into(l.from);for(const e of [.25,.4,.55,.7]){const a=mix(p[0],l.ab[0],e),b=mix(p[1],l.ab[1],e),w=mix(p[2],P.h(l.ab[0],l.ab[1]),e);l.high=max(l.high,(P.h(a,b)-w)/k+.10);}l.high=min(.45,l.high);}
  const foldAt=l=>out(l.d.wrist);
  function legs(dt){
    for(const l of c.legs){
      sp(l.curl,l.st==='down'?1:l.st==='in'?.9:-.35,6,.42,dt);
      if(l.st==='in'){l.at=foldAt(l);l.n=c.N;l.air=0;l.s=0;l.peep=0;const q=c.peek;if(q.k>0&&q.i===l.i){l.peep=q.k;l.at=mix3(l.at,q.at,q.k);l.n=unit(mix3(c.N,q.n,q.k));}continue;}l.peep=0;
      if(l.st==='down'){l.hit=max(0,l.hit-dt*5);l.s=1;continue;}
      l.t=min(1,l.t+dt/l.T);const t=l.t;
      if(l.st==='goes'){const e=ease(0,1,t),f=foldAt(l);l.s=1-e;l.at=add(mix3(l.from,f,e),c.N,.10*k*sin(PI*e));l.n=unit(mix3(l.fn,c.N,e));l.air=sin(PI*e);if(t>=1){l.st='in';l.air=0;}continue;}
      // Up with a pull, over, and down with its weight.
      const from=l.st==='comes'?foldAt(l):l.from,e=ease(.12,.86,t),a=t<.40?ease(0,.40,t):1-((t-.40)/.60)**2.2;if(l.st==='comes')l.s=ease(0,.8,t);l.air=a;l.at=add(mix3(from,l.to,e),l.st==='comes'?unit(add(c.n,c.N)):c.n,l.high*k*a);l.n=unit(mix3(l.st==='comes'?c.N:l.fn,l.tn,ease(.3,.9,t)));l.tilt=t<.45?.75*sin(PI*min(1,t/.45)):-.30*sin(PI*(t-.45)/.55);
      if(t>=1){l.at=l.to;l.n=l.tn;l.st='down';l.air=0;l.tilt=0;l.hit=1;l.s=1;const s=l.d.s,f=l.d.f;c.up.v-=.20;c.roll.v+=s*.30;c.pitch.v-=f*.22;tell('step',{at:l.to,n:l.tn,i:l.i});}
    }
  }
  // Which foot goes next: the one that is farthest from where it ought to be; never two neighbours at once.
  const off=l=>{const h=homeOf(l);return hypot(l.ab[0]-h[0],l.ab[1]-h[1])/k;};
  function steps(){
    const air=c.legs.filter(l=>l.st==='air'||l.st==='comes');if(air.length>1)return;
    const go=c.v/k+abs(c.w)*.9,late=max(0,...c.legs.map(l=>l.st==='down'?off(l):0)),T=R.STEP*(c.hurry>0?.8:1)*cl(1.25-.35*(go/.6),.85,1.2)*(late>.42?.86:1),least=go>.05?.15:.12;let b=null,m=least;
    for(const l of c.legs){if(l.st!=='down')continue;if(air[0]&&(air[0].d.s===l.d.s||air[0].d.f===l.d.f))continue;const e=off(l)-(go>.05?0:min(.16,l.rest||0));/* (at rest it does not mind that the best hold lay a little aside) */
      // (The one across from it may follow it closely; it is better so when it is far behind.)
      if(air[0]&&air[0].t<(e>.34?.34:.60))continue;if(e>m){m=e;b=l;}}
    // (Another one needs it more, and only waits for this pair to land.)
    if(!b||air[0]&&late>m+.05)return;const turn=c.w*T*2.1,th=c.th+turn,h=homeOf(b,c.a+c.va*T*2.3,c.b+c.vb*T*2.3,th);send(b,h[0],h[1],T);
  }
  // ---------- each step ----------
  const go=st=>{c.st=st;c.t=0;};
  function start(){const lay=q.turn*PI/180;for(const s of ['up','pitch','roll','yaw','sx','sy','sag','open','bend','arch','twist','duck','out','hy','hp','hr','lid','tail'])c[s].x=c[s].v=0;c.up.x=R.LIES;Object.assign(c,{st:'lies',t:0,a:P.A[0],b:P.A[1],th:lay,v:0,va:0,vb:0,w:0,at:0,picks:[],kept:0,idle:0,block:0,threw:false,went:false,fright:0,hurry:0,tries:0,gives:false,puff:0,visor:0,looked:false,back:0});Object.assign(c.peek,{st:'waits',t:2.0+2.5*rnd(),k:0});for(const l of c.legs)Object.assign(l,{st:'in',t:0,s:0,air:0,tilt:0,peep:0});c.legs.forEach(l=>{l.curl.x=.9;l.curl.v=0;});stand();for(const l of c.legs){l.at=foldAt(l);l.n=c.N;}}
  // The times of its waking: when each foot comes out, when its front and its rear rise (s).
  const COMES=[.24,.33,.50,.58];
  function wake(why){if(c.st!=='lies'||c.real)return false;go('wakes');c.why=why;c.went=false;c.woke=[0,0,0,0];tell('stirs',{why});return true;}
  function update(dt,you=null,him={}){
    if(c.st==='off'){if(P.ready){start();}else return;}
    const n=max(1,ceil(dt*160-1e-6));for(let i=0;i<n;i++)step(dt/n,you,him);
  }
  function step(h,you,him){
    c.clock+=h;const quiet=c.st==='lies',calm=!him.on;
    // It breathes: slowly as it lies: in, a while, out, a while.
    const was=c.phase%1;c.phase+=h/(quiet?4.6:c.st==='walks'?1.7:1.3);{const p=c.phase%1;if(quiet&&!c.real&&was<.38&&p>=.38&&rnd()<.75)tell('trickles');c.breath=ease(0,.36,p)*(1-ease(.46,.90,p));}
    if(c.real){stand();return;}
    // (While he moves it stays where it is, and holds on. At his DOWN it ducks, wherever it is: whoever watches finds it out.)
    const down=him.on&&him.name==='down';if(down&&!c.down)tell('ducks');c.down=down;sp(c.duck,down?R.DUCK*(quiet?1:2.2):0,down?5.5:1.6,down?.5:.9,h);
    let up=R.LIES,pitch=0,roll=0,out_=0,open=0,lid=0,arch=0;
    if(c.st==='wakes'){
      // (Struck while he moves: it waits with that.)
      if(calm||c.t>.14)c.t+=calm?h:h*.25;const t=c.t;
      up=t<.12?R.LIES-.012:t<.30?R.LIES-.03:t<.62?.05:t<.80?.16:R.STANDS;pitch=t<.30?-.02:t<.60?.17:t<.86?-.09:0;roll=t>.22&&t<.5?.035:t>=.5&&t<.72?-.04:0;out_=t<.26?0:t<.62?.20:t<.80?.55:1;open=t<.10?0:t<.62?.7:1;lid=t<.22?0:t<.5?.45:1;arch=t<.3?0:t<.62?-.10:0;
      c.legs.forEach((l,i)=>{if(!c.woke[i]&&t>=COMES[i]){c.woke[i]=1;const p=homeOf(l);send(l,p[0],p[1],.27);l.st='comes';}});
      if(t>=.40&&!c.rose){c.rose=true;tell('rises');}if(t>=R.SIGN&&!c.went&&calm){c.went=true;tell('goes');}if(t>=R.SIGN+.12&&calm){c.rose=false;c.kept=0;c.at=1-c.at;c.from=[c.a,c.b];c.looked=false;c.back=0;go('walks');}
    }else if(c.st==='walks'){
      c.t+=h;const G=c.at?P.B:P.A,da=G[0]-c.a,db=G[1]-c.b,far=hypot(da,db),to=far>.05?atan2(da,db):c.th;let e=to-c.th;e-=TAU*Math.round(e/TAU);const near=c.block>0;/* (somebody is in its way: it stands and looks) */
      up=R.STANDS;open=1;lid=1;out_=1;
      let w=calm&&far>.10?cl(e*2.6,-R.TURN,R.TURN):0,v=calm&&!near?q.speed*(c.hurry>0?1.35:1)*max(0,cos(e))**2*(abs(e)<1?1:0)*cl(far/.35,.25,1):0;const lag=max(...c.legs.map(l=>l.st==='down'?off(l):0));{const f=cl((.66-lag)/.30);v*=f;w*=f;}
      // (Once, when it is some steps away, it stands still, turns half round and looks back at you over its shoulder; then it goes on.)
      if(!c.looked&&calm&&!near&&you&&you.eye&&abs(e)<.35&&hypot(c.a-c.from[0],c.b-c.from[1])>.75*k&&len(sub(you.mid,c.O))<9){c.looked=true;c.back=2.85;c.blink=2.0;c.gaze=0;c.side=into(you.eye)[0]<0?-1:1;tell('looks');}
      if(c.back>0){c.back-=h;if(c.back>.4){v=0;w=c.back>1.6?c.side*R.TURN:0;}}
      if(!calm){up=R.LOW;if(!c.gripped){c.gripped=true;tell('grips');}out_=.55;}else c.gripped=false;
      // (Whoever is close to it: it draws back from him, sideways, too, while it turns.)
      let pa=0,pb=0;if(calm&&you&&you.gap<.9*k){const y=P.into(you.mid),x=c.a-y[0],z=c.b-y[1],l=hypot(x,z)||1,m=cl((.9*k-you.gap)*1.1,0,.42);pa=x/l*m;pb=z/l*m;}
      const ta=sin(c.th)*v+pa,tb=cos(c.th)*v+pb,m=1.4*h,x=ta-c.va,z=tb-c.vb,l=hypot(x,z);if(l<=m*(l>.5?2:1)){c.va=ta;c.vb=tb;}else{c.va+=x/l*m;c.vb+=z/l*m;}c.v=hypot(c.va,c.vb);c.w+=cl(w-c.w,-5*h,3.2*h);
      // (It goes by pushing: faster while a leg swings.)
      const sw=c.legs.find(l=>l.st==='air'),go_=sw?.70+.62*sin(PI*sw.t):.62,
        // (May it: there is room; or it is not nearer to him by it than it was: away from him it may always go.)
        ok=undo=>{if(!o.free)return true;stand();const g=o.free(c);if(g===true)return true;const keep=[c.a,c.b,c.th];undo();stand();const g0=o.free(c);[c.a,c.b,c.th]=keep;return g0!==true&&g>=g0-1e-5;};let held=false;
      if(c.v>.004){const a=c.a,b=c.b;c.a+=c.va*go_*h;c.b+=c.vb*go_*h;if(!ok(()=>{c.a=a;c.b=b;})){c.a=a;c.b=b;held=v>.05;c.va=c.vb=c.v=0;}}
      if(abs(c.w)>.004){const t=c.th;c.th+=c.w*h;if(!ok(()=>{c.th=t;})){c.th=t;c.w=0;}}
      if(c.block>0)c.block-=h;else if(held){c.block=1.1;c.gaze=0;c.tries++;
        // (Three times: it goes back where it came from. There, too: then it lies down where it is.)
        if(c.tries%3===0){if(c.tries>5&&!c.picks.length)c.gives=true;else c.at=1-c.at;}}
      if(c.hurry>0)c.hurry-=h;steps();
      if(c.picks.length){if(calm&&c.fright>0&&c.t>.05){c.threw=false;c.fright=0;c.back=0;go('shakes');tell('shakes');}}
      else if(c.fright>0){c.fright=0;c.hurry=2.5;c.up.v-=1.1;c.pitch.v+=.8;tell('bends');}
      c.close=far<.45*k?c.close+h:0;if(calm&&(far<.10||c.close>4||c.gives)&&c.v<.12&&!c.picks.length&&c.legs.every(l=>l.st==='down')){c.gives=false;c.tries=0;go('settles');c.sank=[0,0,0,0];tell('digs');}
    }else if(c.st==='shakes'){
      // It gathers itself, low; then the whole of it shakes, its front, its middle and its rear one after the other.
      c.t+=h;const t=c.t,s=ease(.26,.36,t)*(1-ease(.70,1.02,t)),w=TAU*6.2*t;up=t<.26?.12:t<.9?.22:R.STANDS;pitch=t<.26?-.05:0;open=1.25;lid=t<.9?.25:1;out_=t<.26?.55:t<.95?.7:1;
      c.v=c.va=c.vb=c.w=0;sp(c.twist,0,4,.5,h);roll=0;c.shake=[s*.24*sin(w),s*.24*sin(w-1.0),s*.24*sin(w-2.0),s*.10*cos(w)];
      if(t>=R.THROWS&&!c.threw){c.threw=true;tell('throws');}if(t>=R.SHAKES){c.shake=null;c.hurry=1.2;go('walks');}steps();
    }else if(c.st==='settles'){
      // It lies down as a hen does: low, a few turns to and fro into its bed, the legs in one after the other; then the last hand's breadth, with all its weight.
      if(calm)c.t+=h;const t=c.t,r=ease(.45,.7,t)*(1-ease(1.45,1.75,t));up=t<.45?.10:t<1.55?mix(.03,-.055,ease(.5,1.5,t)):R.LIES;pitch=t<.35?-.05:t<.8?.04:0;c.yaw.x=.105*r*sin(TAU*2.1*(t-.45));open=1-ease(1.5,1.9,t);lid=1-ease(1.0,1.8,t);out_=1-ease(.7,1.35,t);roll=.05*r*sin(TAU*2.1*(t-.45)+1.2);
      c.v=c.va=c.vb=c.w=0;[1.25,.60,1.45,.85].forEach((s,i)=>{const l=c.legs[i];if(!c.sank[i]&&t>=s){c.sank[i]=1;Object.assign(l,{from:l.at.slice(),fn:l.n.slice(),t:0,T:.34,st:'goes'});}});
      if(t>1.62&&!c.fell&&c.up.x<R.LIES+.012){c.fell=true;tell('lies');}
      if(t>=R.SETTLES&&c.legs.every(l=>l.st==='in')){c.fell=false;c.idle=0;c.yaw.x=c.yaw.v=0;go('lies');}
    }else if(quiet){
      c.t+=h;c.idle+=h;c.v=c.va=c.vb=c.w=0;
      // After a while, when nobody is near, it goes back to its own place.
      if(q.home>0&&c.at===1&&c.idle>q.home&&calm&&(!you||len(sub(you.mid,c.O))>6)){wake('home');}
    }
    if(c.st!=='shakes')c.shake=null;
    // Now and then, as it lies, the claws of one foot creep out from under its edge; then they are drawn in at once. (Only when somebody is near enough to see it.)
    {const q=c.peek;if(!quiet||him.on){q.k=max(0,q.k-h/.09);if(q.st!=='waits'){q.st='waits';q.t=3+4*rnd();}}
      else if((q.t-=h)<=0||q.st==='waits'){
        if(q.st==='waits'){const by=you&&len(sub(you.mid,c.O))<7;if(!by)q.t=max(q.t,1.6);else if(q.t<=0){q.st='creeps';q.t=1.3;q.i=rnd()*4|0;const l=R.LEGS[q.i],y=l.f>0?.37:-.43,z=-R.LIES+.01;let r=1.1;while(r>.3&&R.shell(c.kind,l.s*r,y,z)>0)r-=.01;const g=P.into(out([l.s*(r-R.CLAWS),y+.03*l.f,z])),t=P.touch(g[0],g[1]);q.at=add(t[0],P.up(g[0],g[1]),.012*k);q.n=P.up(g[0],g[1]);}}
        else if(q.st==='creeps'){q.st='out';q.t=1.1+1.9*rnd();}else if(q.st==='out'){q.st='in';q.t=.15;tell('claws',{at:q.at,n:q.n});}else{q.st='waits';q.t=7+8*rnd();}}
      if(quiet&&!him.on)q.k=q.st==='creeps'?ease(0,1,1-q.t/1.3):q.st==='out'?1:q.st==='in'?max(0,q.t/.15)**2:0;}
    // Its weight: it sinks, leans over the legs that stand, and swings a little past it.
    const air=c.legs.find(l=>l.st==='air'),lean=air?sin(PI*air.t):0,awake=c.legs.some(l=>l.st==='down')?1:0;
    sp(c.up,up,c.st==='wakes'?3.1:c.st==='settles'?2.4:2.7,c.st==='settles'?.8:.46,h);sp(c.pitch,pitch+(air?-.035*air.d.f*lean:0),2.8,.42,h);sp(c.roll,roll+(air?-.060*air.d.s*lean:0),2.6,.40,h);
    sp(c.sx,air?-.050*air.d.s*lean:0,2.2,.6,h);sp(c.sy,0,2.2,.6,h);sp(c.sag,awake?.045:0,1.8,.4,h);if(c.st!=='settles')sp(c.yaw,air?-.035*air.d.s*air.d.f*lean:0,2.4,.5,h);
    sp(c.open,open,4.2,.45,h);sp(c.bend,cl(c.w*.22,-.22,.22)+(c.back>.4?.20*c.side:0),2.4,.6,h);sp(c.arch,arch+.02*sin(c.clock*2.3)*awake,2.6,.45,h);if(c.st!=='shakes')sp(c.twist,air?.045*air.d.s*air.d.f*lean:0,2.6,.45,h);
    c.puff+=((quiet?0:1)-c.puff)*(1-exp(-h*5));
    // ---------- its head ----------
    // Quick small turns, and then it holds still, as animals look. First back at what sticks in it, then at you, then where it goes.
    if((c.gaze-=h)<=0){
      const t=c.st==='wakes'?c.t:9;c.gaze=.45+rnd()*1.1;let y=0,p=0;const eye=you&&you.eye?into(you.eye):null,to=eye?sub(eye,[0,1.1,.25]):null,d=to?len(to):99,at=to?[atan2(-to[0],max(.15,to[1])),atan2(to[2],hypot(to[0],to[1]))]:null;
      if(t<9){y=(c.picks[0]?-Math.sign(c.picks[0].at[0]||1):1)*.6;p=.35;c.gaze=.35;}
      else if(c.back>.4&&at){y=cl(at[0],-R.BACKWARD,R.BACKWARD);p=.26;c.gaze=.12;}
      else if(c.st==='walks'&&at&&d<5&&(c.t<1.1||c.block>0||rnd()<.30)){y=cl(at[0],-1,1);p=cl(at[1],-.2,.6);c.gaze=.7+rnd()*.7;}
      else if(c.st==='walks'){y=(rnd()-.5)*.7+cl(c.w,-1,1)*.35*-1;p=-.10+(rnd()-.5)*.30;}
      c.look=[y,p];}
    if(c.back>.4)out_=1.35;sp(c.out,out_,3.0,.55,h);const still=c.st==='shakes'?.2:1;sp(c.hy,c.look[0]*still*cl(c.out.x),4.2,.62,h);sp(c.hp,(c.look[1]*still-.6*c.pitch.x-.10)*cl(c.out.x),4.0,.6,h);sp(c.hr,(-c.roll.x*.8+.18*c.look[0])*cl(c.out.x),3.5,.6,h);sp(c.tail,-c.w*.4+.16*sin(c.clock*1.9),1.7,.35,h);
    c.visor=ease(.10,.62,c.out.x);
    if((c.blink-=h)<=0)c.blink=rnd()<.22?.32:2+rnd()*3.4;const b=c.blink<.16&&lid>.4?sin(PI*c.blink/.16):0;sp(c.lid,lid*(1-b),b?14:5,.8,h);
    legs(h);stand();
  }
  // A pick sticks in it, a blow, a shot, somebody's feet. -> true: something comes of it.
  function strike(why,push=0){
    if(c.real||c.st==='off')return false;c.up.v-=push||(why==='shot'?.5:.32);c.roll.v+=(rnd()-.5)*.5;
    if(c.st==='lies')return wake(why);if((why==='shot'||why==='blow')&&c.st!=='settles'){c.fright=1;return true;}
    if(why==='pick'&&c.st==='walks'){c.went=true;tell('goes');}return true;
  }
  return {c,patch:P,own:q,events,update,strike,start,stand,out,into,off(){c.picks.length=0;},F:(x,y,z,most=1e9)=>{if(c.st==='off')return most;const a=x-c.O[0],b=y-c.O[1],d=z-c.O[2],r=hypot(a,b,d);if(r>2.1*k)return min(most,r-1.12*k);const e=R.solid(c.kind,(a*c.X[0]+b*c.X[1]+d*c.X[2])/k,(a*c.Y[0]+b*c.Y[1]+d*c.Y[2])/k,(a*c.N[0]+b*c.N[1]+d*c.N[2])/k)*k*.92;return e<most?e:most;}};
}

// ---------- where each piece of it is ----------
// BONES matrices of 16 numbers, one after the other, in his part's metres seen from c.O (so the numbers stay small): 0..2 its back, front to rear; 3..6 the stones on its elbows; 7 the one before its face; 8 head; 9 tail; 10.. for each leg: upper, lower, foot, toes.
const falseStoneBones=(()=>{
  const R=falseStoneRules,{add,sub,dot,cross,unit,mix,mix3,ease,cl,len}=R,{sin,cos,max,min,sqrt,PI,hypot}=Math,BONES=26;
  // A frame: [x, y, z, o]: three ways and a place, each [x, y, z].
  const of=(f,p)=>[0,1,2].map(i=>f[3][i]+f[0][i]*p[0]+f[1][i]*p[1]+f[2][i]*p[2]),way=(f,p)=>[0,1,2].map(i=>f[0][i]*p[0]+f[1][i]*p[1]+f[2][i]*p[2]),mul=(a,b)=>[way(a,b[0]),way(a,b[1]),way(a,b[2]),of(a,b[3])];
  const rx=(a,o=[0,0,0])=>[[1,0,0],[0,cos(a),sin(a)],[0,-sin(a),cos(a)],o],ry=(a,o=[0,0,0])=>[[cos(a),0,-sin(a)],[0,1,0],[sin(a),0,cos(a)],o],rz=(a,o=[0,0,0])=>[[cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1],o],move=o=>[[1,0,0],[0,1,0],[0,0,1],o];
  const about=(f,p)=>mul(mul(move(p),f),move(p.map(v=>-v))),put=(A,i,f,s=[1,1,1])=>{const n=i*16;for(let j=0;j<3;j++){A[n+j]=f[0][j]*s[0];A[n+4+j]=f[1][j]*s[1];A[n+8+j]=f[2][j]*s[2];A[n+12+j]=f[3][j];}A[n+3]=A[n+7]=A[n+11]=0;A[n+15]=1;};
  // The hinge of an elbow: from shoulder, elbow, wrist: y along the upper piece, z to its outer side.
  const hinge=(S,E,W)=>{const o=sub(E,mix3(S,W,.5)),frame=(a,b)=>{const y=unit(sub(b,a)),z=unit(sub(o,y.map(v=>v*dot(o,y))));return [cross(y,z),y,z,a];},z=unit(o),x=unit(cross(sub(W,S),z));return {up:frame(S,E),lo:frame(E,W),knee:[x,cross(z,x),z,E]};};
  const inv=f=>{const t=[0,1,2].map(i=>[f[0][i],f[1][i],f[2][i]]);return [...t,t[0].map((_,i)=>-(t[0][i]*f[3][0]+t[1][i]*f[3][1]+t[2][i]*f[3][2]))];};
  // (The stone on it, shut: its outside looks aside, its upper end goes to the shoulder as the elbow comes up.)
  const REST=R.LEGS.map(l=>{const z=unit([l.s,0,.12]),y=unit(sub([0,0,-1],z.map(v=>v*-z[2])));return inv([cross(y,z),y,z,l.fold]);}),SHUT=R.LEGS.map((l,i)=>inv(REST[i]));
  // One of the three pieces of its back, in its shell's metres.
  function plate(c,i){
    const g=max(0,c.open.x)*.016+(.0105-.0035*cl(c.open.x))*c.breath,s=c.shake||[0,0,0,0],e=c.arch.x,b=c.bend.x;
    if(i===1)return mul(move([0,0,g*.8]),ry(s[1]));const f=i?-1:1,piv=[0,.27*f,.16];return mul(move([0,g*f*1.15,g*.35]),about(mul(mul(rz(-b*f*.6+s[3]*f),rx(e*f+(c.puff>.01?.02*Math.sin(c.clock*2.3+i)*c.puff:0))),ry(s[i]+c.twist.x*f)),piv));
  }
  const shellOf=(c)=>[c.X.map(v=>v*c.k),c.Y.map(v=>v*c.k),c.N.map(v=>v*c.k),[0,0,0]];
  function pose(c,A){
    const M=shellOf(c),P=[0,1,2].map(i=>mul(M,plate(c,i)));P.forEach((f,i)=>put(A,i,f));
    // The head: out of the front piece, and what lay before its face goes up onto it as a helmet does.
    const e=max(-.04,c.out.x),H=mul(P[0],mul(move([0,R.HEAD[1]+R.OUT*e,R.HEAD[2]+.02*e+.30*max(0,e-1)]),mul(rz(c.hy.x),mul(rx(c.hp.x),ry(c.hr.x)))));put(A,8,H);
    const v=c.visor,m=[0,mix(.39,.035,v)+.05*sin(PI*v),mix(-.03,.118,v)+.13*sin(PI*v)];put(A,7,mul(H,mul(move(m),mul(rx(1.36*v),move([0,-.75,-.10])))));
    const t=ease(.2,1,c.out.x),T=mul(P[2],mul(move([0,-.58-.10*t,.10]),mul(rz(c.tail.x+c.bend.x*.8),rx(.16+.05*sin(c.clock*1.3)))));put(A,9,T,[.55+.45*t,.25+.75*t,.55+.45*t]);
    c.legs.forEach((l,i)=>{
      const d=l.d,k=c.k,p=P[d.f>0?0:2],Sh=of(p,d.sh),s=l.s,sf=max(s,l.peep||0),g=sub(l.at,c.O),n=l.n,o=unit(add(c.X.map(v=>v*d.s),c.Y,d.f*.55)),fy=unit(sub(o,n.map(v=>v*dot(o,n))));
      // The foot: as the rock leans; its toes hang as it is lifted; drawn in it lies flat against the body, looking ahead.
      const y=unit(mix3(c.Y.map(v=>v*d.f),fy,ease(0,.7,sf))),x=cross(y,n);let f=[unit(x),unit(cross(n,x)),n,g];f=mul(f,rx(-l.tilt));const wrist=of(f,[0,-.045*k,.095*k]),W=mix3(of(p,d.wrist),wrist,ease(0,.35,sf));
      // The elbow: up and out.
      const D=sub(W,Sh),L=max(.05*k,min(len(D),(R.UPPER+R.LOWER-.01)*k)),u=unit(D),a=(R.UPPER*R.UPPER-R.LOWER*R.LOWER+(L/k)**2)/(2*L/k)*k,h=sqrt(max(0,(R.UPPER*k)**2-a*a)),pole=add(add(c.N.map(v=>v*1.05),c.X,d.s*.42),c.Y,-d.f*.12),q=unit(sub(pole,u.map(v=>v*dot(pole,u)))),bent=add(add(Sh,u,a),q,h),e0=ease(.05,.95,s),aside=of(p,[d.fold[0]+.24*d.s,d.fold[1],d.fold[2]+.03]),E=mix3(mix3(of(p,d.fold),aside,e0),mix3(aside,bent,e0),e0),J=hinge(Sh,E,W);
      const lu=len(sub(E,Sh))/k/R.UPPER,ll=len(sub(W,E))/k/R.LOWER,z=.45+.55*ease(.05,.7,s);put(A,10+i*4,J.up.map((v,j)=>j<3?v.map(w=>w*k):v),[z,lu,z]);put(A,11+i*4,J.lo.map((v,j)=>j<3?v.map(w=>w*k):v),[z,ll,z]);
      {const a=mul(p,SHUT[i]),e=e0*e0*(3-2*e0),z=unit(mix3(unit(a[2]),J.knee[2],e)),x0=mix3(unit(a[0]),J.knee[0],e),x=unit(sub(x0,z.map(v=>v*dot(x0,z)))),q=[x,cross(z,x),z].map(v=>v.map(w=>w*k));put(A,3+i,mul([...q,E],REST[i]));}
      const fk=[f[0].map(v=>v*k),f[1].map(v=>v*k),f[2].map(v=>v*k),g];const zf=.45+.55*ease(.05,.7,sf);put(A,12+i*4,fk,[zf,zf,zf]);put(A,13+i*4,mul(fk,mul(move([0,.055,.035]),rx(-.34*(1-l.curl.x)))),[zf,zf,zf]);
    });
    return A;
  }
  return {BONES,pose,plate,shellOf,mul,of,way,inv,move,rx,ry,rz};
})();

function falseStone(level,list,o={}){
  // Nothing grows where it lies and where it walks (look.js, journey-vines.js: bare, beds; giant-grow.js: bareAt).
  const R=falseStoneRules,S=level.stones=level.stones||{list:[],play:null},wall=S.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall)||level.walls[0]:level.walls[0];S.o=S.o||o;
  const bare=[];for(const e of list){const n=R.own(e),q=wall(e),a=n.to*Math.PI/180;if(n.real>.5)continue;for(let s=0;s<=n.goes+.01;s+=.5)bare.push([q,e.u+Math.sin(a)*s,e.v+Math.cos(a)*s,(s<.3||s>n.goes-.3?1.05:.6)*n.size]);}S.list.push(...list);
  if(level.walls){for(const [q,u,v,r] of bare)(q.beds=q.beds||[]).push([u,v,r]);
    const was=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,u,v,r] of bare)if(q.part===part&&Math.abs(y-v)<r&&Math.hypot(x*q.s[0]+z*q.s[1]-u,y-v)<r)return true;return was?was(part,x,y,z,...a):0;};}
  else{const at=bare.map(([q,u,v,r])=>[...o.place(q,u,v),r]),was=level.bareAt;level.bareAt=(x,y,z)=>at.some(b=>Math.hypot(x-b[0],y-b[1],z-b[2])<b[3])||!!was&&was(x,y,z);}
  if(S.hung)return level;S.hung=true;
  S.fits=e=>S.play?S.play.fits(e):'';S.set=l=>{S.list=l.slice();if(S.play)S.play.make();};
  const demo=level.demo;level.demo=(scene,p,fight)=>falseStonePlay(scene,p,fight,level,S.o,demo(scene,p,fight));return level;
}
// (To try it on him: ?level=veteran&stone=1; ?level=journey&climb=knee&stone=1, also hip, core, head; stone=2: two of them.)
falseStone.TRY={foot:[[-.7,7,75],[-2.2,11.5,-70]],knee:[[2.9,7,75],[1.3,11.5,-70]],hip:[[-1.7,7,75],[.5,5.6,-70]],core:[[-1.1,3,75],[2,11.5,-70]],head:[[-.9,7,75],[-2.4,11.5,-70]],scar:[[2.8,5.6,-70],[-1.1,13.4,75]]};// [aside, up from where one starts, which way it walks]: good rock there (looked for in Node)
falseStone.try=(level,n,id)=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],l=q.camps?q.camps[0]:q.ledges[0],u=q.camps?l.u:journeyRock.at(q).at0(l.v);return falseStone(level,(falseStone.TRY[q.id]||[[0,6,75],[0,13,-70]]).slice(0,n).map(([a,b,to])=>({u:u+a,v:l.v+b,turn:20,to,goes:4,wall:q.id})));};

// ---------- in the game: where they are, what they do to you, what you do to them (browser only) ----------
function falseStonePlay(scene,p,fight,level,o,room){
  const R=falseStoneRules,{sin,cos,min,max,hypot,abs,random,exp,atan2,PI}=Math,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,K=level.space,S=level.stones,V3=THREE.Vector3,M4=THREE.Matrix4,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]],pt=q=>({x:q[0],y:q[1],z:q[2]});
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]);
  // ---------- one herd for each part of him. to: your frame -> his part's metres, fro: back. (On the small leg both are the same: there it is he who stands still.) ----------
  let herds=[];
  function make(){
    for(const H of herds)if(H.look)H.look.gone();lost.forEach((l,i)=>give(i));const all=new Map();for(const e of S.list){const q=S.wall(e),k=q&&body?body.part(q.part):null;if(!all.has(k))all.set(k,[]);all.get(k).push([q,e]);}let n0=0;
    herds=[...all].map(([n,es])=>{
      const H={n,own:null,to:I,fro:I,on:n===null},F=n===null?(x,y,z)=>bareF(x,y,z):(x,y,z)=>H.own?near.own(H.own,x,y,z):giantSkin.FAR;
      H.list=es.map(([q,e])=>{const own=R.own(e),i=n0++,kind=(Math.round(abs(e.u*3.7+e.v*5.3))+i)%R.KINDS,P=falseStonePatch({F,FAR:n===null?1e3:giantSkin.FAR,at:place(q,e.u,e.v),out:outward(q,e.u,e.v),goes:own.real>.5?.01:own.goes,to:own.to*PI/180,k:own.size});return Object.assign(falseStoneWalker({patch:P,own,kind,seed:i+1,free:c=>free(H,c)}),{H,was:null,feet:0});});
      H.rock=F;H.F=(x,y,z,most=1e9)=>{let d=most;for(const w of H.list)d=w.F(x,y,z,d);return d;};H.look=typeof falseStoneLook!=='undefined'?falseStoneLook(scene,level,H):null;return H;});
    // (On the small leg all rock is there from the first moment: so are they.)
    if(!near)for(const H of herds)for(const w of H.list){w.patch.find(1e4);w.update(0,null,him);w.events.length=0;}
    if(near){near.S.also=(near.S.also||[]).filter(m=>!m.stone);for(const H of herds)near.S.also.push({stone:true,part:H.n,F:H.F});}
  }
  // (The rock without them: they find their way on it.)
  let alone=false;const bareF=(x,y,z)=>{alone=true;const d=level.F(x,y,z);alone=false;return d;};
  if(!near&&level.F){const was=level.F.more;level.F.more=(x,y,z,d)=>{if(was)d=was(x,y,z,d);if(!alone)for(const H of herds)d=H.F(x,y,z,d);return d;};}
  function turn(H){if(H.n===null)return true;const q=near.parts.get(H.n);H.own=q||null;H.on=!!(q&&q.e);if(H.on){H.to=q.at.elements;H.fro=q.back.elements;}return H.on;}
  // The stone at a place of yours: {H, w} or null: none, or the rock is nearer.
  function whose(q,e=.12){for(const H of herds){if(!H.on)continue;const a=spot(H.to,[q.x,q.y,q.z]);for(const w of H.list){const d=w.F(a[0],a[1],a[2],e);if(d<e&&H.rock(...a)>d-.03)return {H,w};}}return null;}
  {const surface=level.surface;level.surface=(q,n)=>herds.length&&whose(q,.10)?{kind:'stone',tile:-1,lean:n.y<-.3}:surface(q,n);}
  // ---------- nobody is pushed: it does not go nearer to you than ROOM (whoever is nearer already, as it gets up: not much nearer than he is) ----------
  const ROOM=.95,gap=(H,w)=>{let d=2;for(const [h,r] of [[.35,0],[.8,0],[1.25,0],[p.eye||1.68,.05]]){const a=spot(H.to,[p.x,p.y+h,p.z]);d=min(d,w.F(a[0],a[1],a[2],2)-r);}return d;};
  let gap0=new Map();function free(H,c){if(!H.on)return true;const w=H.list.find(w=>w.c===c);if(rider&&rider.w===w)return true;const g=gap(H,w);return g>=max(.34,min(ROOM,(w.near??ROOM)-.25))||g;}// (true: there is room; else how much there is)
  // ---------- your picks ----------
  // THE CORD: each pick hangs on one, red, from its shaft to your wrist (false-stone-cord.js). So none is ever gone: when the cord is out at its end it tears the pick loose and brings it back into the hand; a click with the empty hand does that at once; and whoever falls, begins anew, or is carried by anything else, has both in that very moment (aid).
  // lost: for each hand null, or {w: the stone that has it, st: 'in' its back or 'flies' back along the cord, t: s since it was lost, ..}. That hand is empty (st: 'gone'; climb.js): it can hold the gun meanwhile. snaps: a pick that is back already, seen flying in for R.SNAP s more. came: s since each came back.
  const lost=[null,null],meshes=[null,null],snaps=[null,null],came=[9,9];let hands=null,fov=70;
  function mesh(i){if(!meshes[i]&&typeof pickaxe!=='undefined'){const a=pickaxe.build(buildPart,i,true),g=new THREE.Group();for(const m of a.pick){m.frustumCulled=false;g.add(m);}g.matrixAutoUpdate=false;g.visible=false;scene.add(g);meshes[i]=g;}return meshes[i];}
  // How the pick of a hand lies in the world, sticking there (as pickaxe.apply does it before your eyes).
  const LEAN=.45,B4=new M4(),Q4=new M4(),x3=new V3(),y3=new V3(),z3=new V3(),t3=new V3();
  function planted(h,i){const a=room.arms.arms[i],size=Math.tan(fov*PI/360)/Math.tan(27.5*PI/180),deep=max(0,a.deep.x-.02/size),m=i?1:-1;z3.set(h.n.x,0,h.n.z).normalize();y3.set(0,1,0);x3.crossVectors(y3,z3);const M=new M4().makeBasis(x3,y3,z3);M.setPosition(h.at.x-z3.x*.02,h.at.y,h.at.z-z3.z*.02);M.multiply(B4.makeScale(m*size,size,size)).multiply(B4.makeRotationZ(LEAN)).multiply(B4.makeRotationX(-a.off));pickaxe.blade(deep,t3);return M.multiply(B4.makeTranslation(-t3.x,-t3.y,-t3.z));}
  // The piece of its back a pick sticks in, as a matrix in your frame.
  const which=w=>{const y=w[1];return y>.27+.17*w[0]?0:y<-.27+.13*w[0]?2:1;};
  function plateAt(w,j,M=new M4()){const f=falseStoneBones.mul(falseStoneBones.shellOf(w.c),falseStoneBones.plate(w.c,j));M.set(f[0][0],f[1][0],f[2][0],f[3][0]+w.c.O[0],f[0][1],f[1][1],f[2][1],f[3][1]+w.c.O[1],f[0][2],f[1][2],f[2][2],f[3][2]+w.c.O[2],0,0,0,1);return M.premultiply(Q4.fromArray(w.H.fro));}
  function lose(i,w){
    const h=C().hands[i],m=mesh(i);if(!m)return;const M=planted(h,i),j=which(w.into(spot(w.H.to,[h.at.x,h.at.y,h.at.z])));lost[i]={w,st:'in',t:0,plate:j,M:plateAt(w,j).invert().multiply(M),out:.5};snaps[i]=null;m.matrix.copy(M);m.visible=true;w.c.picks=[...w.c.picks.filter(q=>q.hand!==i),{hand:i,at:w.into(spot(w.H.to,[h.at.x,h.at.y,h.at.z]))}];
    const other=C().hands[1-i];climb.loosen(k=>k===h);h.st='gone';h.fs=null;other.cool=0;hear('rips',h.at);if(room.shake)room.shake.k=max(room.shake.k,1.2);tell(2+i,3);
    if(lost[1-i])give(1-i,'falls');/* (never both: from the ground one can strike both into them: the one lost first is back at once) */
  }
  // Where the pick of that hand is now.
  const M9=new M4(),pos=new V3(),quat=new THREE.Quaternion(),size3=new V3(),v9=new V3(),I3=new V3(1,1,1);
  const whereIs=i=>{const l=lost[i];return l.st==='in'?plateAt(l.w,l.plate,M9).multiply(l.M):M9.copy(meshes[i].matrix);},leaves=i=>{const w=lost[i].w;w.c.picks=w.c.picks.filter(q=>q.hand!==i);};
  const from=i=>{whereIs(i).decompose(pos,quat,size3);return {s:0,from:pos.clone(),q:quat.clone(),k:abs(size3.x)};};
  // It is yours again. how: 'flown' (it is there), 'pull' (a click), 'falls' (you hang by nothing, or by something else), 'anew' (nothing is seen or heard of it).
  function give(i,how='anew'){
    const l=lost[i];if(!l)return;const h=C().hands[i],seen=how==='pull'||how==='falls';if(seen){snaps[i]={...from(i),T:R.SNAP};hear('snaps',pos);if(l.st==='in')breaks(i);}else if(meshes[i])meshes[i].visible=false;
    lost[i]=null;came[i]=how==='anew'?9:0;l.w.c.picks=l.w.c.picks.filter(q=>q.hand!==i);h.tug=null;if(h.st==='gone'){const want=h.want;climbRules.rest(h,how==='falls'?0:.06);h.want=want&&how!=='pull';}if(how==='flown')lands();}
  function lands(){hear('caught',{x:p.x,y:p.y+1.4,z:p.z});if(room.shake)room.shake.k=max(room.shake.k,.6);tell(4,1.6);}
  // It comes out of its back: chips, and the beast feels it.
  function breaks(i){const w=lost[i].w,n=way(w.H.fro,w.c.n),q={x:n[0],y:n[1],z:n[2]};dust(pos,q,5);chips(pos,q,7,{speed:2.2});if(w.c.st==='walks')w.strike('blow',.2);}
  // The cord brings it: it is torn loose, and flies back along it.
  function tears(i,how='tears'){const l=lost[i];if(!l||l.st!=='in')return;Object.assign(l,from(i),{st:'flies'});l.T=min(R.FLY[2],R.FLY[0]+R.FLY[1]*l.from.distanceTo(v9.set(p.x,p.y+1.3,p.z)));leaves(i);breaks(i);hear(how,pos);}
  function throws(w){for(const i of [0,1])if(lost[i]&&lost[i].w===w)tears(i,'throws');w.off();}
  // May that hand pull it back by a click? (Near enough; from the eye.)
  function reach(i){const l=lost[i];if(!l||l.st!=='in'||!meshes[i])return false;pos.setFromMatrixPosition(whereIs(i));return hypot(pos.x-p.x,pos.y-p.y-(p.eye||1.68),pos.z-p.z)<=R.PULL;}
  // Whoever hangs by nothing, slides down, or is held or carried by something else, has both at once.
  let hung=false,air=0;const borne=()=>p.onRope||p.hooked||p.onBubble||p.sliding||p.skid||climb.bubble&&climb.bubble()||C().hands.some(h=>h.st==='bomb'||h.st==='rope')||hypot(p.vx,p.vy,p.vz)>9;
  function aid(dt){
    const s=C();if(s.hands!==hands){hands=s.hands;for(const i of [0,1]){give(i);snaps[i]=null;if(meshes[i])meshes[i].visible=false;}hung=false;}/* (set down anew) */
    const loose=s.mode==='free'&&!p.ground;air=loose?air+dt:0;if((lost[0]||lost[1])&&(loose&&(hung||air>.1||p.vy<-1.2)||s.mode==='save'||s.mode==='scrape'||borne()))for(const i of [0,1])give(i,'falls');
    if(s.mode!=='free')hung=true;else if(p.ground)hung=false;s.lent=!!(lost[0]||lost[1]);/* (climb.js) */
  }
  function picks(dt){
    for(const [i,h] of C().hands.entries()){
      came[i]+=dt;const q=snaps[i];if(q&&(q.s+=dt)>=q.T){snaps[i]=null;if(meshes[i])meshes[i].visible=false;if(!lost[i])lands();}
      const l=lost[i];if(!l)continue;if(h.st==='free'||h.st==='wind'){const want=h.want;climbRules.rest(h,0);h.st='gone';h.want=want;}l.t+=dt;
      if(l.st==='in'){if(!l.taut&&l.t>l.w.own.keeps-.75){l.taut=true;hear('taut',{x:p.x,y:p.y+1.4,z:p.z});}if(l.t>=l.w.own.keeps)tears(i);}else if((l.s+=dt)>=l.T-1e-9){give(i,'flown');continue;}
      if(l.t>=R.BACK-.02)give(i,'flown');
    }
  }
  // What one sees of it: the pick in its back, or on its way; the cord; the hand that holds it. fist: where that hand is, and how it lies (in the camera's own space).
  const cord=typeof falseStoneCord!=='undefined'?falseStoneCord(scene):null,sign=typeof falseStoneSign!=='undefined'&&typeof screenHud!=='undefined'?falseStoneSign():null,TUG=[.215,-.165,-.50,-.32,.42,.10],wrist=new V3(),shaft=new V3(),eye=new V3(),q9=new THREE.Quaternion();
  function seen(camera,dt){
    if(!cord)return;camera.updateMatrixWorld();eye.setFromMatrixPosition(camera.matrixWorld);const wide=Math.tan(camera.fov*PI/360)/Math.tan(27.5*PI/180);
    for(const i of [0,1]){
      const l=lost[i],k=snaps[i],m=meshes[i],h=C().hands[i],a=room.arms.arms[i],s=i?1:-1,cuff=a.axe.group&&a.axe.group.children.find(o=>o.isGroup);cord.band(i,cuff,!!(l||k));if(!l&&!k){cord.show(i,null);continue;}
      // (The hands are drawn with a narrower view than the world: the same place on the screen, as far away.)
      const own=cuff&&a.root.visible&&h.st==='gone'||!l&&a.root.visible;if(own)cuff.localToWorld(wrist.set(0,.013,0));else wrist.set(.20*s,-.33,-.5);wrist.x*=wide;wrist.y*=wide;wrist.applyMatrix4(camera.matrixWorld);
      const fly=k||l.st==='flies'&&l;
      if(fly){
        // Its shaft first, as the cord draws it, faster and faster; in the hand it lies as it is held there.
        const u=min(1,fly.s/fly.T),e=k?u:u*u*(1.6-.6*u);v9.copy(fly.from).lerp(wrist,e);v9.y+=k?0:.22*sin(PI*e);const z=fly.k*(1-.3*e);
        shaft.copy(fly.from).sub(wrist).normalize();q9.setFromUnitVectors(eye.clone().set(0,1,0),shaft);quat.copy(fly.q).slerp(q9,min(1,u*3.5));m.matrix.compose(v9,quat,size3.set(i?z:-z,z,z));eye.setFromMatrixPosition(camera.matrixWorld);
      }else m.matrix.copy(whereIs(i));
      m.visible=true;shaft.set(0,-.15,0).applyMatrix4(m.matrix);
      // It runs out: slack at first, then less and less; for its last half second it is as tight as a string, and pulls at the hand.
      const far=wrist.distanceTo(shaft),left=l&&l.st==='in'?max(0,1-l.t/(l.w.own.keeps-.55)):0,tight=l&&l.st==='in'?1-left:0;l&&(l.out+=((fly?.35:left)-l.out)*min(1,dt*9));
      cord.show(i,wrist,shaft,(l?l.out:.1)*(.10+.24*far),l&&l.taut&&!fly?.010+.012*sin(l.t*31)**2:fly?.05*(1-min(1,fly.s/fly.T)):0,eye);
      if(l){v9.copy(shaft).applyMatrix4(M9.copy(camera.matrixWorld).invert()).normalize();const d=.02+.07*tight*tight+(fly?-.05:0);h.tug=[(TUG[0]+v9.x*s*d),TUG[1]+max(-.04,v9.y*d),TUG[2]+min(.02,v9.z*d),TUG[3]-.12*tight,TUG[4],TUG[5]];}
    }
  }
  // ---------- who is on it ----------
  let rider=null;const lies=c=>({O:c.O.slice(),X:c.X.slice(),Y:c.Y.slice(),N:c.N.slice()});
  function goes(w,A,q){const c=w.c,a=spot(w.H.to,q),v=R.sub(a,A.O),x=R.dot(v,A.X),y=R.dot(v,A.Y),z=R.dot(v,A.N);return spot(w.H.fro,[0,1,2].map(i=>c.O[i]+c.X[i]*x+c.Y[i]*y+c.N[i]*z));}
  function veers(w,A,q){const c=w.c,a=way(w.H.to,q),x=R.dot(a,A.X),y=R.dot(a,A.Y),z=R.dot(a,A.N);return way(w.H.fro,[0,1,2].map(i=>c.X[i]*x+c.Y[i]*y+c.N[i]*z));}
  function mount(){const s=C(),m=s.mantle,f=m?whose({x:m.x,y:m.y-.05,z:m.z},.25):p.ground?whose({x:p.x,y:p.y-.05,z:p.z},.22):null;rider=f&&!f.w.c.real?{w:f.w,A:lies(f.w.c),lift:!!m}:null;}
  function carry(dt){
    for(const [i,h] of C().hands.entries())if(h.st==='stuck'&&h.fs&&h.fsA){const q=goes(h.fs,h.fsA,[h.at.x,h.at.y,h.at.z]),n=veers(h.fs,h.fsA,[h.n.x,0,h.n.z]),l=hypot(n[0],n[2]);h.at.x=q[0];h.at.y=q[1];h.at.z=q[2];if(l>.2){h.n.x=n[0]/l;h.n.z=n[2]/l;}}
    if(!rider)return;const {w,A,lift}=rider,q=goes(w,A,[p.x,p.y,p.z]),x=p.x,y=p.y,z=p.z;[p.x,p.y,p.z]=q;if(K.insideBody(p.x,p.y,p.z,1.8)&&!K.insideBody(x,y,z,1.8)){p.x=x;p.y=y;p.z=z;}
    const m=C().mantle;if(lift&&m){const r=goes(w,A,[m.x,m.y,m.z]);m.x=r[0];m.y=r[1];m.z=r[2];}else if(!lift){const f=K.floorAt(p.x,p.z,p.y,.2);if(abs(f-p.y)<.15)p.y=f;}
    w.feet+=lift?0:dt;if(w.c.st==='lies'&&w.feet>R.FEET)w.strike('feet');
  }
  // It gets up, or leans over, and there is a body beside it: that gives way little by little, out along its flank. (Else the rock's own rule sets it out of there at once, half a metre down.)
  function eases(dt){
    if(rider)return;for(const H of herds){if(!H.on)continue;for(const w of H.list){if(w.c.real||w.c.st==='off'||w.c.st==='lies'||(gap0.get(w)??9)>.7)continue;
      let d=9,q=null;for(const h of [.4,.75,1.1,1.45,1.75]){const a=spot(H.to,[p.x,p.y+h,p.z]),e=w.F(a[0],a[1],a[2],2);if(e<d){d=e;q=a;}}if(d>.42)continue;
      const e=.05,g=way(H.fro,[w.F(q[0]+e,q[1],q[2])-w.F(q[0]-e,q[1],q[2]),w.F(q[0],q[1]+e,q[2])-w.F(q[0],q[1]-e,q[2]),w.F(q[0],q[1],q[2]+e)-w.F(q[0],q[1],q[2]-e)]),l=hypot(g[0],g[2]);if(l<.02)continue;const s=min(.42-d,2.6*dt),x=p.x+g[0]/l*s,z=p.z+g[2]/l*s;if(!K.insideBody(x,p.y,z,1.8,.29)||K.insideBody(p.x,p.y,p.z,1.8,.29)){p.x=x;p.z=z;}}}
  }
  function slide(w){const n=way(w.H.fro,w.c.n),l=hypot(n[0],n[2])||1;climb.fling({x:n[0]/l*2.2,y:1.4,z:n[2]/l*2.2});for(const h of C().hands)h.cool=0;}
  // ---------- each step ----------
  const him={on:false,name:''};let puts=near?near.S.puts||0:0,anew=false,clock=0;
  function step(dt){
    aid(0);
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;if(anew){anew=false;home();}}else if(!near&&anew){anew=false;home();}
    if(body&&body.S.wait)return;clock+=dt;const M=body?body.jolts.M:room.course&&room.course.M,T=M&&M.tell();him.on=!!M&&M.S.moves.some(q=>q.t0<=M.S.t);him.name=T&&T.on?T.name:him.on?him.name:'';
    for(const H of herds)turn(H);
    // (A pick that has just gone in: is it in one of them?)
    for(const h of C().hands){if(h.st!=='stuck'){h.fs=h.fsAt=null;continue;}if(h.fsAt!==h.at){h.fsAt=h.at;const f=whose(h.at,.10);h.fs=f&&!f.w.c.real?f.w:null;if(h.fs){dust(h.at,{x:h.n.x,z:h.n.z},4);h.fs.strike('pick',h.deep?.5:.3);tell(C().hands.indexOf(h),R.SIGN+.1);}}if(h.fs)h.fsA=lies(h.fs.c);}
    // (It draws him away from the pick he hangs by: before that one comes out of the rock, it tears the other out of his hand.)
    for(const i of [0,1]){const h=C().hands[i],q=C().hands[1-i];if(h.st==='stuck'&&h.fs&&h.fs.c.st==='wakes'&&!h.fs.c.went&&q.st==='stuck'&&!q.fs&&hypot(q.at.x-p.x,q.at.y-p.y-climbRules.EYE,q.at.z-p.z)>climbRules.REACH+.12){h.fs.c.went=true;event(h.fs,{type:'goes'});}}
    mount();gap0.clear();for(const H of herds)if(H.on)for(const w of H.list)if(!w.c.real){const g=w.c.st==='off'?2:gap(H,w);gap0.set(w,g);w.near=w.c.st==='walks'||w.c.st==='shakes'?max(w.near??g,g):g;}
    let one=true;for(const H of herds){if(!H.on)continue;const you={gap:9,eye:spot(H.to,[p.x,p.y+(p.eye||1.68),p.z]),mid:spot(H.to,[p.x,p.y+1,p.z])};
      for(const w of H.list){if(w.c.st==='off'&&one&&!w.patch.none){w.patch.find(3);if(!w.patch.wait)one=false;/* (one after the other, a little in each picture) */}if(w.c.real&&w.c.st==='lies'&&w.still)continue;you.gap=gap0.get(w)??9;w.update(dt,you,him);w.still=w.c.st!=='off';if(!rider||rider.w!==w)w.feet=0;for(const e of w.events.splice(0))event(w,e);}}
    carry(dt);eases(dt);picks(dt);aid(dt);
  }
  function home(){for(const i of [0,1])give(i);for(const H of herds)for(const w of H.list)if(w.c.st!=='off'){w.start();w.events.length=0;}}
  // ---------- what is seen and heard as it does something ----------
  const f0=room.chips||room.fx;/* (the climbing's own; under the bombs it is called chips: bomb-room.js) */
  const dust=(q,n,k)=>{if(f0)f0.dust(q,n,k,{tint:[.50,.44,.34]});},chips=(q,n,k,a)=>{if(f0)f0.chips(q,n,k,a);};
  // From the line round it: q: how many places, k: how much.
  function rim(w,q,k,up=.06){const c=w.c;for(let i=0;i<q;i++){const a=(i+random())/q*2*PI,e=spot(w.H.fro,w.out([cos(a)*.70,sin(a)*.84,up-c.up.x*.8])),n=way(w.H.fro,R.add(R.add(c.X.map(v=>v*cos(a)),c.Y,sin(a)),c.N,.5));if(random()<k)dust(pt(e),pt(n),2);if(random()<k*.5)chips(pt(e),pt(n),1,{speed:1.1,life:.9,size:.02});}}
  // Grains and a little dust run out of its seams as it breathes.
  function trickle(w){const c=w.c,to=w.H.fro;{const o=spot(to,c.O);if(hypot(o[0]-p.x,o[1]-p.y,o[2]-p.z)>14)return false;}for(let j=0;j<4;j++){const x=(random()-.5)*.9,y=j%2?-.27+.13*x:.27+.17*x;let z=.75;while(z>.1&&R.shell(c.kind,x,y,z)>0)z-=.02;const e=pt(spot(to,w.out([x,y,z+.01])));chips(e,{x:0,y:-1,z:0},1+(random()<.5),{speed:.25,life:.9,size:.011});if(j<1)dust(e,{x:0,y:-1,z:0},1);}return true;}
  function event(w,e){
    const c=w.c,at=e.at?spot(w.H.fro,e.at):spot(w.H.fro,c.O),q=pt(at);
    if(e.type==='stirs')rim(w,14,.8);else if(e.type==='rises')rim(w,18,1);else if(e.type==='lies')rim(w,22,1);else if(e.type==='digs')rim(w,10,.7);else if(e.type==='ducks')rim(w,12,.6);else if(e.type==='trickles'){if(!trickle(w))return;}else if(e.type==='claws'){const n=pt(way(w.H.fro,e.n));dust(q,n,1);chips(q,n,3,{speed:.5,life:.7,size:.012});}
    else if(e.type==='step'){const n=pt(way(w.H.fro,e.n));dust(q,n,2);if(random()<.6)chips(q,n,2,{speed:.9,life:.8,size:.018});}
    else if(e.type==='goes'){for(const [i,h] of C().hands.entries())if(h.st==='stuck'&&h.fs===w)lose(i,w);if(rider&&rider.w===w)slide(w);}
    else if(e.type==='throws')throws(w);
    hear(e.type,q);
  }
  // ---------- a shot, a blow ----------
  const other=level.foes,ray0=new THREE.Ray();
  function hit(H,w,a,d,most){const c=w.c;if(c.st==='off'||c.real)return Infinity;const v=R.sub(c.O,a),k=R.dot(v,d);if(k<-1.6*c.k||R.len(R.sub(v,d.map(x=>x*k)))>1.6*c.k)return Infinity;let t=max(0,k-1.6*c.k);for(let i=0;i<60&&t<most&&t<k+1.6*c.k;i++){const q=R.add(a,d,t),f=w.F(...q);if(f<.01)return t;t+=max(.01,f*.85);}return Infinity;}
  level.foes={rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const H of herds)if(H.on)for(const w of H.list){const p0=spot(H.to,a),v=way(H.to,d),t=max(0,hit(H,w,p0,v,b?b.dist:80)-.05);if(t<(b?b.dist:80))b={dist:t,foe:w,stone:true,shut:true,at:spot(H.fro,R.add(p0,v,t+.03))};}return b;},
    shoot(h,how){if(!h.stone)return other.shoot(h,how);const w=h.foe,q=pt(h.at),g=level.normal?level.normal(q.x,q.y,q.z):[0,0,1];chips(q,pt(g),how==='pick'?8:16,{speed:2.6});dust(q,pt(g),4);hear(how==='pick'?'blow':'shot',q);w.strike(how==='pick'?'blow':'shot');fight.state.hit=0;return false;}};
  // (No hole and no scratch of the rock's on it: it takes them along.)
  if(f0){const {mark,scratch}=f0,on=q=>!!q&&!!whose(q,.14);if(mark)f0.mark=(e,d)=>{if(!on(d&&d.at))mark(e,d);};if(scratch)f0.scratch=(i,a,b,n)=>{if(!on(b))scratch(i,a,b,n);};}
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=[0,0,0,0,0];let hint=-1,left=0;const KEY=['LMB','RMB'];
  level.hints.splice(own,0,...KEY.map(k=>`It lives! <kbd>${k}</kbd>: pull your pickaxe out`),...KEY.map(k=>`Click <kbd>${k}</kbd>: pull your pickaxe back · it also comes by itself`),'You have both again');
  const away=()=>lost[0]?0:lost[1]?1:-1,tell=(i,s)=>{if(told[i]++<TAUGHT){hint=i;left=s;}},tells=()=>away()>=0&&told[2]+told[3]<=TAUGHT*2;level.part=q=>tells()?own+2+away():left>0?own+hint:part(q);level.urgent=()=>left>0||tells()||!!urgent&&urgent();
  // ---------- your arms: near one of them your elbows are bent and low, and they give ----------
  const arm={t:0,k:0},own2=[0,1].map(()=>({s:new V3(),was:null})),e3=new V3();
  if(room.arms){const was=room.arms.bend;room.arms.bend=(P,i,h,Q)=>{if(was)was(P,i,h,Q);const o=own2[i];if(!o.was)o.was=P.shoulder;if(arm.t<.004||h.st!=='stuck'){P.shoulder=o.was;return;}
    const m=i?1:-1,l=hypot(h.n.x,h.n.z)||1,nx=h.n.x/l,nz=h.n.z/l,put=(v,a,b,c)=>{v.set(nz*m*a+nx*c,b,-nx*m*a+nz*c).applyQuaternion(Q);v.x*=m;return v;},a=.018*sin(clock*1.7+i*2)+(h.fs?.05*cl2(h.fs.c.up.v):0),b=.016*sin(clock*1.3+i)-(h.fs?.05*cl2(h.fs.c.up.v):0);
    P.elbow.lerp(put(e3,.05+a,-.60+b,.03),arm.t);P.shoulder=o.s.copy(o.was).lerp(put(e3,.15,-.42,0),arm.t);P.bones=[.40,.52];};}
  const cl2=v=>max(-1,min(1,v));
  // ---------- heard: from its side, less far off ----------
  let warm=.6;const loud=q=>1/(1+(hypot(q.x-p.x,q.y-p.y-1.4,q.z-p.z)/6)**2),side=q=>{const x=q.x-p.x,z=q.z-p.z,l=hypot(x,q.y-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};
  function hear(e,q,v=1){if(typeof falseStoneSound==='undefined')return;const N=falseStoneSound,w=N.WHEN[e];if(w)say('part',N.next(w[0]),{v:v*w[1]*max(loud(q),N.FAR[w[0]]||0),pan:side(q),rate:N.RATE});}
  let then=performance.now();make();
  const api={get herds(){return herds;},get all(){return herds.flatMap(H=>H.list);},him,make,whose,lost,snaps,give,reach,plateAt,sign,get rider(){return rider;},
    // Can one lie there? '' yes; 'rock': there is none under a part of it or of its way; 'edge': its way goes over a step; 'far': his rock is not made there yet.
    fits(e){const q=S.wall(e),n=q&&body?body.part(q.part):null,P0=n===null?null:near.parts.get(n),own=R.own(e),F=n===null?bareF:(x,y,z)=>P0?near.own(P0,x,y,z):giantSkin.FAR,P=falseStonePatch({F,FAR:n===null?1e3:giantSkin.FAR,at:place(q,e.u,e.v),out:outward(q,e.u,e.v),goes:own.real>.5?.01:own.goes,to:own.to*PI/180,k:own.size});while(!P.ready&&!P.none){P.find(60);if(P.wait)return 'far';}return P.none?'rock':P.fits();}};
  S.play=api;
  return Object.assign(Object.create(room),{stones:api,body(dt){step(dt);const r=room.body(dt);aid(0);return r;},key(code){if(code==='Minus')anew=true;return room.key(code);},
    // An empty hand pulls the cord. (Pressed while the pick is on its way, or too far: it strikes as soon as it is there.)
    mouse(b,down){const i=b===0?0:b===2?1:-1,h=i>=0&&lost[i]&&C().hands[i];if(h&&down&&(h.st==='gone'||h.st==='gun'&&!C().gun.held)){if(h.st==='gun')climb.holster();if(reach(i))give(i,'pull');else h.want=true;return true;}return room.mouse(b,down);},
    update(dt){room.update(dt);aid(0);left=max(0,left-dt);if(sign)sign.draw([0,1].map(i=>{const l=lost[i];return l?{k:min(1,l.t/(l.w.own.keeps+.42)),click:reach(i)}:came[i]<.45?{back:came[i]}:null;}));const close=herds.some(H=>H.on&&H.list.some(w=>!w.c.real&&w.c.st!=='off'&&R.len(R.sub(spot(H.to,[p.x,p.y+1.4,p.z]),w.c.O))<6))||lost.some(Boolean);arm.t+=((close?1:0)-arm.t)*min(1,dt*3);if(typeof falseStoneSound!=='undefined'&&clock>warm)warm=falseStoneSound.warm()?clock+.1:Infinity;},
    view(camera){fov=camera.fov;for(const a of room.arms.arms)for(const m of a.axe.pick)m.visible=!lost[a.i]&&!snaps[a.i];room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;seen(camera,dt);for(const H of herds){const on=turn(H);if(H.look)H.look.view(camera,dt,on);}}});
}
if(typeof module!=='undefined')module.exports={falseStoneRules,falseStonePatch,falseStoneWalker,falseStoneBones,falseStone};
