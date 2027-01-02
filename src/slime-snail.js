'use strict';
// THE SLIME SNAIL: as long as a cart, slow, up and across his rock. Behind it lies its slime: as long as that shines, no pick holds in it and no foot. It dries from its far end on: dull first (then it holds again), then gone. Its shell is hard: one can hang on it and be carried. A shot: it draws in and stands still for a while.
// snailRules: its numbers, its shell as something solid; snailWay: its way over the rock, and the slime on it; snailHerd: the snails on one of his parts, told in that part's metres (all pure, Node-tested).
// slimeSnail(level, list, o): hangs them into a level, before its play begins and after all else that sticks in him (as giantFoes, veteran-foes.js). One global; how it looks and sounds: slime-snail-look.js, slime-snail-sound.js; its test room: slime-snail-room.js.
//   list: plain numbers (snailRules.NUMBERS: least, most, first): {u, v: the middle of its round, in the wall's own numbers (aside, up); turn: how that round leans (degrees); wide, high: the round (m); size: of the snail; speed (m/s); wet: so long its slime shines (s); still: so long it stands still after a shot (s); slime: how wide its slime is, so many times as wide as ever (SLIME); at: where on its round it begins (0..1); back: 1: the other way round; wall: its id, if it is not the first one}.
//     way: [[aside, up], ..] from u, v: a round of its own instead of wide and high: closed, no bend narrower than 2 m, two lanes never nearer than 2.4 m (times size).
//   o.place(q, u, v) -> [x, y, z] in his part's metres near the face, o.out(q, u, v) -> its way out: for a wall that journey-rock.js does not know; o.taught: how often each hint is said (3).
// level.snails: {set(list): another list, at once (the level editor), fits(entry) -> '' or why it cannot be there, holds, wash(place, r), herds}.
const snailRules=(()=>{
  const {min,max,hypot,abs,sin,cos,exp,PI,sqrt,floor,ceil}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  // NUMBERS: what each of them may have of its own: [least, most, first]. (speed: m/s; a climber makes 1.1.) HELD: so much of that as he moves: nothing shakes it off, it only presses itself on; ACC: how soon it gets there (m/s2).
  const NUMBERS={turn:[-180,180,0],wide:[4.5,20,6.5],high:[4.5,30,12],size:[.6,1.5,1],speed:[.15,1,.5],wet:[5,45,18],still:[2,20,8],slime:[.5,4,1],at:[0,1,0],back:[0,1,0]},own=e=>{const o={};for(const k in NUMBERS){const [a,b,f]=NUMBERS[k],v=+(e[k]??f);o[k]=max(a,min(b,v===v?v:f));}return o;};
  const HELD=.35,ACC=.7;
  // Its slime: as long as it shines (its own number wet, 18 s) nothing holds in it; DULL s more until nothing of it is left. HALF: so far it goes to both sides (m): one long reach of the arm gets over it.
  const DULL=7,HALF=.48;
  // SLIME: its own number slime: so many times as wide. It comes out from under the foot as wide as that is, and runs out to both sides in SPREAD s, farther down than up. 1: all as ever.
  const SPREAD=1.8;
  // A pick in it: HOLDS s it holds, then it slides, RUN m/s2 faster and faster, and after OUT m it is out. By no other hold you go down with it, as without strength (climb.js, scrape), until a pick meets dry rock. FEET: so long one stands on it (s).
  const HOLDS=.6,RUN=2.6,FASTEST=1.5,OUT=.34,CREEP=.035,FEET=.6;
  // A shot anywhere on it, a blow at its soft body: IN: so long until it is drawn in (s): eyes first, then the body, and last its shell sinks onto the rock (from FALLS s on, for SINKS s); (its own number still, 8 s: so long it stands still, all in all) COMES: so long until it is out again (s): the shell first, the eyes last.
  const IN=.95,FALLS=.20,SINKS=.62,COMES=3.4;
  // Its body, from its nose (0) to the end of its tail (m): SHELL: the middle of its shell; SHRINK: so short it is, drawn in. LIFT: so high it carries the shell over the rock, PRESS: so hard it sits on it, drawn in, HUG: pressed down as he moves (m); LEAN: drawn in it also leans over, to its right and ahead, until the whole mouth of the shell lies on the rock (rad).
  const LONG=3.45,SHELL=1.62,SHRINK=.45,LIFT=.37,PRESS=.12,HUG=.07,LEAN=[.33,-.05];
  // The weight of its shell: SAG: so far it leans down where the rock is steep (rad), HANGS: and so far it hangs lower (m); ROCKS: it rocks a little with each pull of the foot (rad).
  const SAG=.13,HANGS=.06,ROCKS=.022;
  // SEES: from here on its eyes turn to you (m), SHY: so near its head the eyes draw in (m).
  const SEES=7,SHY=1.25;

  // ---------- its shell ----------
  // A tube that grows as it winds round its axis A (to its right, up and back: from outside one sees the spiral), TURNS times; its mouth is in front, open downwards. GROWS: how much wider with each radian; R0: how thick at the mouth, D: how far from the axis, DEEP: how far under the tip (m).
  // Its own metres: x to its right, y ahead, z out of the rock; 0: the middle of its foot.
  // END: so far past the last full turn its mouth comes down, straighter and straighter, wider and wider (rad): only so does it sit tight on the rock when it has drawn in.
  const END=1.45,A=unit([.64,-.52,.50]),TURNS=4.3,GROWS=.120,R0=.60,D=.49,DEEP=.92,E1=unit(sub([0,1,0],A.map(v=>v*A[1]))),E2=(()=>{const e=cross(A,E1);return e[2]<0?e:e.map(v=>-v);})(),PHASE=Math.atan2(E1[2],-E2[2])-END/2;/* (so that its mouth looks at the rock as straight as it can) */
  const raw=t=>{const g=exp(GROWS*t),c=cos(t+PHASE),s=sin(t+PHASE);return [0,1,2].map(i=>g*(D*(c*E1[i]+s*E2[i])-DEEP*A[i]));},wide=t=>R0*(t>0?1+.09*t/END+.05*(t/END)**2:exp(GROWS*t)),FROM=-2*PI*TURNS;
  const spiral=raw,tail=[raw(0)];for(let i=1,N=24;i<=N;i++){const t=(i-.5)/N*END,u=t-t*t/2/END,e=1e-3,v=sub(spiral(u+e),spiral(u-e)).map(q=>q/2/e);tail.push(add(tail[i-1],v,END/N));}
  const line=t=>{if(t<=0)return spiral(t);const k=min(23.999,t/END*24),i=floor(k);return tail[i].map((v,j)=>mix(v,tail[i+1][j],k-i));};
  // (Its place over the foot: its middle over the middle, its lowest point at 0.)
  const S0=(()=>{const lo=[9,9,9],hi=[-9,-9,-9];for(let t=FROM;t<=END;t+=.05){const c=line(t),r=wide(t);for(let i=0;i<3;i++){if(i<2||t<0)lo[i]=min(lo[i],c[i]-r);hi[i]=max(hi[i],c[i]+r);}}return {off:[-(lo[0]+hi[0])/2-.17,-(lo[1]+hi[1])/2+.02,-lo[2]],size:sub(hi,lo)};})();
  const middle=t=>add(line(t),S0.off),BALLS=(()=>{const l=[];for(let t=END;t>=FROM;t-=.16){const c=middle(t);l.push([c[0],c[1],c[2],wide(t),t]);}return l;})();
  // Metres to it: a net of true distances, read in between; each knot is measured when it is first asked for.
  // PAD: so far it reaches beyond the shell (m). Outside of it only the way to the net is known, and PAD*.8: that has to be more than a body keeps from rock (.35 m: cave.js), also for the smallest snail (.6): else the air round the net is as good as solid: one stood on it, hung under it, was pushed about by it (it was .16).
  const CELL=.07,PAD=.79,LO=[0,1,2].map(i=>min(...BALLS.map(b=>b[i]-b[3]))-PAD),NUM=[0,1,2].map(i=>ceil((max(...BALLS.map(b=>b[i]+b[3]))+PAD-LO[i])/CELL)+1),HI=LO.map((v,i)=>v+(NUM[i]-1)*CELL);let net=null;
  // (Solid as far as its mouth, and not beyond: there balls would stand out of it: the last piece of the tube is made of discs, with smaller balls in it.)
  const DISCS=(()=>{const l=[];for(let t=END;t>-.2;t-=.055){const c=middle(t),a=middle(min(END,t+.02)),b=middle(t-.02);l.push([...c,wide(t)*(1+.10*ease(END-.30,END,t)**2)-.02,...unit(sub(a,b))]);}return l;})(),LIP=DISCS[0],MOUTHWARD=t=>{const a=middle(t),b=middle(END);return len(sub(b,a));},SOLID=BALLS.map(b=>b[4]>-.4?[b[0],b[1],b[2],min(b[3],MOUTHWARD(b[4]))]:b).filter(b=>b[3]>.02);
  const exact=(x,y,z)=>{let d=9;for(let i=0;i<SOLID.length;i++){const b=SOLID[i],e=sqrt((x-b[0])**2+(y-b[1])**2+(z-b[2])**2)-b[3];if(e<d)d=e;}for(const c of DISCS){const u=x-c[0],v=y-c[1],w=z-c[2],h=u*c[4]+v*c[5]+w*c[6],q=sqrt(max(0,u*u+v*v+w*w-h*h))-c[3];let e=sqrt((q>0?q*q:0)+h*h)-.02;if(abs(h)<.045){const o=(x-LIP[0])*LIP[4]+(y-LIP[1])*LIP[5]+(z-LIP[2])*LIP[6]-.02;e=min(e,q>0||o>0?hypot(max(0,q),max(0,o)):max(q,o));}if(e<d)d=e;}return d;};
  const knot=p=>{if(net[p]===net[p])return;const i=p%NUM[0],j=floor(p/NUM[0])%NUM[1],k=floor(p/NUM[0]/NUM[1]);net[p]=exact(LO[0]+i*CELL,LO[1]+j*CELL,LO[2]+k*CELL);};
  function shell(x,y,z){
    if(!net)net=new Float32Array(NUM[0]*NUM[1]*NUM[2]).fill(NaN);
    const a=x<LO[0]?LO[0]:x>HI[0]?HI[0]:x,b=y<LO[1]?LO[1]:y>HI[1]?HI[1]:y,c=z<LO[2]?LO[2]:z>HI[2]?HI[2]:z,out=a!==x||b!==y||c!==z;if(out)return sqrt((a-x)**2+(b-y)**2+(c-z)**2)+PAD*.8;
    const u=(a-LO[0])/CELL,v=(b-LO[1])/CELL,w=(c-LO[2])/CELL,i=min(NUM[0]-2,u|0),j=min(NUM[1]-2,v|0),k=min(NUM[2]-2,w|0),f=u-i,g=v-j,h=w-k,X=NUM[0],Y=X*NUM[1],p=k*Y+j*X+i,q=p+Y;
    // (A knot that is not measured yet makes the sum NaN: then all eight are, and it is read again.)
    for(let t=0;;t++){const m=(net[p]*(1-f)+net[p+1]*f)*(1-g)+(net[p+X]*(1-f)+net[p+X+1]*f)*g,n=(net[q]*(1-f)+net[q+1]*f)*(1-g)+(net[q+X]*(1-f)+net[q+X+1]*f)*g,d=m*(1-h)+n*h;if(d===d||t)return d;for(const e of [p,q])for(const c of [e,e+1,e+X,e+X+1])knot(c);}
  }
  // How low it lies, drawn in: leaning over so its turns just meet the rock.
  // MOUTH: where the middle of its mouth is then: [to its right, ahead] of the middle of the shell: there its body lies under it.
  const [LOW,MOUTH]=(()=>{const a=hypot(...LEAN),ux=LEAN[0]/a,uy=LEAN[1]/a,C=cos(a),D=sin(a),m=middle(END),d=(m[0]*ux+m[1]*uy)*(C-1)+m[2]*D;let lo=9;for(const b of BALLS)if(b[4]<END-1)lo=min(lo,b[2]*C-(b[0]*ux+b[1]*uy)*D-b[3]);return [-lo-PRESS,[m[0]+ux*d,m[1]+uy*d]];})();
  // Its soft body: how thick it is, a m behind its nose: half as wide, how high (m).
  const WIDTH=[[0,.13],[.14,.24],[.45,.31],[.9,.42],[1.5,.52],[2.1,.50],[2.7,.33],[3.2,.13],[LONG,.02]],HIGH=[[0,.17],[.14,.29],[.45,.35],[.9,.47],[1.4,.72],[2.0,.60],[2.7,.27],[3.2,.10],[LONG,.015]];
  const along=(T,a)=>{let i=1;while(i<T.length-1&&T[i][0]<a)i++;const k=max(0,min(1,(a-T[i-1][0])/(T[i][0]-T[i-1][0])));return mix(T[i-1][1],T[i][1],k*k*(3-2*k)*.5+k*.5);},half=a=>along(WIDTH,a),high=a=>along(HIGH,a);
  // Where a m behind its nose is, seen from the middle of its shell, along the way (m): in: 0 out .. 1 drawn in.
  const reach=(a,in_)=>(SHELL-a)*(1-(1-SHRINK)*in_);
  // The round it goes, if none is told: [[aside, up], ..] from its middle: a soft oval, a little uneven, no two quite alike.
  function round(e){
    const o=own(e),a=o.turn*PI/180,c=cos(a),s=sin(a),l=[];if(e.way&&e.way.length>3)for(const q of e.way)l.push([+q[0],+q[1]]);
    else{const W=o.wide/2,H=o.high/2,n=max(8,Math.round((W+H)*3.1/1.7)),z=(e.u||0)*.37+(e.v||0)*.71;for(let i=0;i<n;i++){const t=i/n*2*PI,x=cos(t),y=sin(t),k=1/Math.pow(Math.pow(abs(x),2.5)+Math.pow(abs(y),2.5),1/2.5)*(1+.035*sin(t*2+z)+.03*sin(t*3+z*2));l.push([x*k*W,y*k*H]);}}
    if(o.back>.5)l.reverse();return l.map(([x,y])=>[(e.u||0)+x*c-y*s,(e.v||0)+x*s+y*c]);
  }
  return {add,sub,dot,cross,len,unit,mix,mix3,ease,NUMBERS,own,round,HELD,ACC,DULL,HALF,SPREAD,HOLDS,RUN,FASTEST,OUT,CREEP,FEET,IN,FALLS,SINKS,COMES,SAG,HANGS,ROCKS,LONG,SHELL,SHRINK,LIFT,PRESS,HUG,LEAN,LOW,MOUTH,SEES,SHY,A,E1,E2,TURNS,GROWS,R0,FROM,END,PHASE,BALLS,SIZE:S0.size,middle,wide,shell,exact,half,high,reach};
})();

// ITS WAY over the rock: rows across it, STEP m apart, each with COLS places on the rock. Found once, a few rows at a time, as the rock is made; the slime lies on it, the foot goes over it, its shadow falls on it.
// o: {F(x, y, z): metres to his rock (FAR where it is not made), FAR, way: [{at: [x, y, z] near the face, out: [x, y, z]}, ..] closed, size, wet}.
// find(n): n rows more; ready: all are there. length (m); at(s, o): the way at s m: {p: on the rock, n: out of it, t: ahead, x: to its right, lift: so much the rock stands out under a shell}; P, H, ok: the rows' places, how far out each lies, whether there is rock.
// born: when each row was laid (s, by the herd's clock); BARE: never, UNDER: it is under the foot just now. slick(p, clock): the wet slime at a place: {row, aside, age} or null.
function snailWay(o){
  const R=snailRules,{add,sub,dot,cross,unit,mix,mix3,len}=R,{min,max,abs,floor,round,hypot}=Math,F=o.F,FAR=o.FAR??1e3,K=o.size||1,WET=o.wet||18,STEP=.15,
    // SLIME: TIMES: how wide; HALF: half as wide, once it has run out, FOOT: as it comes out from under the foot, MOST: nowhere farther than that (tongues, and what has sunk down). Wide slime needs more places across, .3 m apart at most; the snail itself is told by the old ones (BASE).
    TIMES=o.slime||1,PLAIN=TIMES===1,HALF=R.HALF*K*TIMES,FOOT=min(HALF,R.HALF*K),MORE=HALF-FOOT,MOST=HALF+MORE*.45+.1,BASE=[0,.22,.44,.62,.80].map(v=>v*K),
    SIDE=(()=>{const far=[1.05,1.45,1.95,2.5].map(v=>v*K);if(TIMES<=1)return [...BASE,...far];const l=[0];for(const b of [...BASE.slice(1),...MOST>BASE[4]?[MOST]:[]]){const a=l[l.length-1],n=Math.ceil((b-a)/.3-1e-6);for(let i=1;i<=n;i++)l.push(i===n?b:a+(b-a)*i/n);}return l.concat(far.filter(v=>v>l[l.length-1]+.1));})(),COLS=SIDE.length*2-1,OFF=Array.from({length:COLS},(_,i)=>{const k=i-SIDE.length+1;return (k<0?-1:1)*SIDE[abs(k)];}),OLD=OFF.map(v=>BASE.includes(abs(v))||TIMES<=1),BARE=-1e6,UNDER=1e6;
  // The way as it is told: a soft line through its points.
  const G=o.way,M=G.length,line=[],round3=(a,b,c,d,t)=>[0,1,2].map(i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t));
  {const fine=[];for(let i=0;i<M;i++){const q=k=>G[(i+k+M)%M],n=24;for(let k=0;k<n;k++)fine.push({p:round3(q(-1).at,q(0).at,q(1).at,q(2).at,k/n),o:unit(round3(q(-1).out,q(0).out,q(1).out,q(2).out,k/n))});}
    let all=0;const l=fine.map((f,i)=>{const d=len(sub(fine[(i+1)%fine.length].p,f.p));all+=d;return d;}),N=round(all/STEP);let i=0,done=0;for(let k=0;k<N;k++){const s=k/N*all;while(done+l[i]<s&&i<fine.length-1){done+=l[i];i++;}const t=l[i]?(s-done)/l[i]:0,a=fine[i],b=fine[(i+1)%fine.length];line.push({p:mix3(a.p,b.p,t),o:unit(mix3(a.o,b.o,t))});}}
  const N=line.length,W={N,COLS,OFF,STEP,ready:false,none:false,length:0,P:new Float32Array(N*COLS*3),H:new Float32Array(N*COLS),ok:new Uint8Array(N*COLS),born:new Float32Array(N).fill(BARE),BARE,UNDER,changed:0,line,PLAIN,FOOT,HALF,wide:TIMES>1,END:SIDE[SIDE.length-1],/* SLIME: C: how far aside each place really is (in a bend the rows end where they meet); rim: of each row: how far its slime goes to the left, to the right, and how much of that it has run already (0..1); other: of each place: on which row of another lane it lies, too, and how far aside there */C:new Float32Array(N*COLS),rim:PLAIN?null:new Float32Array(N*4).fill(1),other:TIMES>1?new Float32Array(N*COLS*2):null},on=i=>((i%N)+N)%N;
  const grad=(p,e)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  // From a against n (unit) to the rock: m, Infinity: none; NaN: it is not made yet.
  // (SLIME: fine: a step that went into the rock is taken back: wide slime lies on it to the centimetre.)
  function down(a,n,most,fine){let t=0,t0=0;const at=t=>F(a[0]-n[0]*t,a[1]-n[1]*t,a[2]-n[2]*t);for(let i=0;i<80&&t<most;i++){const f=at(t);if(f>=FAR-.01)return NaN;if(f<.004){if(fine&&f<-.006)for(let k=0;k<9;k++){const m=(t0+t)/2;if(at(m)<0)t=m;else t0=m;}return t;}t0=t;t+=max(.01,f*.8);}return Infinity;}
  let phase=0,at=0,gaps=0,col=0;
  // (A place where there is no rock: straight from the last one to the next.)
  function bridge(){for(let i=0;i<N;i++){const q=line[i];if(q.c)continue;let a=i,b=i;while(!line[on(a)].c||line[on(a)].gap)a--;while(!line[on(b)].c||line[on(b)].gap)b++;const k=(i-a)/(b-a),A=line[on(a)],B=line[on(b)];q.c=mix3(A.c,B.c,k);q.g=unit(mix3(A.g,B.g,k));q.gap=true;}}
  // First the middle of each row and how the rock leans there; then the soft line and its ways; then the places across.
  // (wait: his rock is not made there yet.)
  function find(n=6){
    W.wait=false;let left=n*17;/* (so many places: wide rows have more of them) */
    while(left>0&&!W.ready){
      if(phase===0){left-=17;const q=line[at];let d=Infinity;for(const h of [7,5,3,1.8]){const a=add(q.p,q.o,h);if(F(...a)<.2)continue;d=down(a,q.o,h+6);if(d===d&&d<Infinity){d-=h;break;}}if(d!==d){W.wait=true;return false;}if(d===Infinity){q.c=null;gaps++;}else{q.c=add(q.p,q.o,-d);q.g=grad(q.c,.5);}if(++at===N){if(gaps>N*.12){W.none=true;return false;}if(gaps)bridge();at=0;phase=1;soft();if(TIMES>1)meets();}}
      else if(phase===2){lanes(at);left-=COLS;if(++at===N){W.ready=true;W.changed++;}}
      else{const q=line[at],b=q.bend;for(;col<COLS;col++){if(left--<=0)return false;const i=col;let c=OFF[i];if(TIMES>1)c=Math.sign(c)*min(abs(c),max(.5,q.cut[c>0?1:0]));else if(b&&c*b>0)c=Math.sign(c)*min(abs(c),max(.5,.86/abs(b)));const a0=add(q.p,q.x,c);let d=Infinity,h=1.1;for(h of [1.1,2,3.2])if(F(...add(a0,q.n,h))>.05){d=down(add(a0,q.n,h),q.n,h+1.9,TIMES>1);break;}if(d!==d){W.wait=true;return false;}const ok=d<Infinity,z=ok?h-d:-.4,k=at*COLS+i,p=add(a0,q.n,z);W.P.set(p,k*3);W.H[k]=z;W.ok[k]=ok?1:0;W.C[k]=c;}
        col=0;if(TIMES>1)ends(at);if(++at===N){shells();if(!PLAIN)rims();if(TIMES>1){phase=2;at=0;}else{W.ready=true;W.changed++;}}}
    }return W.ready;
  }
  const around=(i,r,f)=>{const s=[0,0,0];let w=0;for(let k=-r;k<=r;k++){const v=f(line[on(i+k)]),g=1-abs(k)/(r+1);for(let j=0;j<3;j++)s[j]+=v[j]*g;w+=g;}return s.map(v=>v/w);};
  function soft(){
    const p=line.map((_,i)=>around(i,4,q=>q.c)),n=line.map((_,i)=>unit(around(i,6,q=>q.g)));let s=0;
    line.forEach((q,i)=>{q.p=p[i];q.s=s;s+=len(sub(p[on(i+1)],p[i]));});W.length=s;
    line.forEach((q,i)=>{const t=sub(p[on(i+2)],p[on(i-2)]);q.n=n[i];q.x=unit(cross(t,q.n));q.t=unit(cross(q.n,q.x));});
    // (bend: how sharply it turns, 1/m, + to its right: there the rows would lie over one another.)
    line.forEach((q,i)=>{const a=line[on(i-5)],b=line[on(i+5)],l=len(sub(b.p,a.p));q.bend=l>.1?dot(sub(b.t,a.t),q.x)/l:0;});
  }
  // ---------- SLIME: wider, or narrower, than ever ----------
  // In a bend, and where the rock turns, the rows meet: there each of them ends: so no place lies in two of them. (cut: how far that is, to the left, to the right.)
  function meets(){for(let i=0;i<N;i++){const q=line[i];q.cut=[1e3,1e3];for(let k=-12;k<=12;k++){if(!k)continue;const e=line[on(i+k)],w=dot(q.x,e.t);if(abs(w)<1e-6)continue;const c=dot(sub(e.p,q.p),e.t)/w,s=c>0?1:0;q.cut[s]=min(q.cut[s],abs(c)*.99);}}}
  // How far it can run at row i: as far as there is rock without a step (STEEP: so much up or down for each metre aside), and to the rim of his armour (o.shut: metres into it).
  const STEEP=3.2,shut=o.shut;
  function ends(i){const q=line[i],near=!!shut&&shut(...q.p)>-MOST-1.5,mid=SIDE.length-1;for(const s of [0,1]){let e=1e3;const d=s?1:-1;for(let g=mid+d,a=i*COLS+mid;g>=0&&g<COLS;g+=d){const b=i*COLS+g,c0=abs(W.C[a]),w=abs(W.C[b])-c0;if(w<1e-4||c0>MOST)break;if(!W.ok[b]||abs(W.H[b]-W.H[a])>STEEP*w){e=max(FOOT,c0);break;}
      if(near){const z=k=>shut(mix(W.P[a*3],W.P[b*3],k),mix(W.P[a*3+1],W.P[b*3+1],k),mix(W.P[a*3+2],W.P[b*3+2],k));if(z(1)>-.02){let u=0,v=1;for(let k=0;k<7;k++){const m=(u+v)/2;if(z(m)>-.02)v=m;else u=m;}e=c0+w*u;break;}}a=b;}
    W.rim[i*4+s]=e;}}
  // Its rims: not even; where the rock is steep it has sunk down, in tongues; round each corner of a hindrance. (Told once: the look and the picks have the same.)
  function rims(){
    const h=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-floor(v);},wave=(w,s)=>{const n=max(3,round(W.length/w));return q=>{const x=q.s/W.length*n,i=floor(x),f=x-i,k=f*f*(3-2*f);return mix(h(i%n,s),h((i+1)%n,s),k)*2-1;};},E=W.rim;
    // (turn: on the inner side of a bend about as tight as it is wide it stays short of where the rows meet, and that in one smooth line; in a tighter one, or a crease, the slime of both sides meets and covers all.)
    const soft=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return min(a,b)-h*h*k/4;},turn=TIMES>1?[0,1].map(s=>{const M=max(4,round(.9*K/STEP)),l=line.map(q=>{const c=q.cut[s],x=max(0,min(1,(c/HALF-.42)/.18));return min(MOST*2,c*.82+(1-x)*3*HALF);}),near=f=>(v,i,l)=>{const r=[];for(let k=-M;k<=M;k++)r.push(l[on(i+k)]);return f(r);};return l.map(near(r=>min(...r))).map(near(r=>r.reduce((a,b)=>a+b,0)/r.length));}):[];
    for(const s of [0,1]){const a=wave(.45,s+1),b=wave(2.3,s+3),c=wave(.65,s+5),t=wave(1.4,s+7);for(let i=0;i<N;i++){const q=line[i],down=s?-q.x[1]:q.x[1],lim=TIMES>1?E[i*4+s]:1e3;E[i*4+s]=min(lim,soft(MOST-.03,turn[s]?turn[s][i]:1e3,.6*K),HALF+.05*K*min(1,TIMES)*a(q)+MORE*(.16*b(q)+.02*c(q)+.13*down+.42*max(0,down)*max(0,t(q))**2));}
      for(let k=0;k<2;k++){for(let i=0;i<N;i++)E[i*4+s]=min(E[i*4+s],E[on(i-1)*4+s]+STEP*2.5);for(let i=N-1;i>=0;i--)E[i*4+s]=min(E[i*4+s],E[on(i+1)*4+s]+STEP*2.5);}}
  }
  // Two lanes nearer than it is wide: of each place at row i: where it lies on the other one, too (the nearest): [row, aside], 1e3: on none. So the look draws it once.
  function lanes(i){const q=line[i],D=(2*W.END+.5)**2,l=[];for(let j=0;j<N;j++){const g=abs(i-j);if(min(g,N-g)<4)continue;const e=line[j].p;if((e[0]-q.p[0])**2+(e[1]-q.p[1])**2+(e[2]-q.p[2])**2<D)l.push(j);}
    for(let c=0;c<COLS;c++){const k=i*COLS+c,p=[W.P[k*3],W.P[k*3+1],W.P[k*3+2]];let row=i,x=1e3;for(const j of l){const A=line[j],B=line[on(j+1)],v=sub(p,A.p),u=dot(v,A.t);if(u<0||u>1)continue;const w=sub(p,B.p),e=dot(w,B.t);if(e>=0)continue;const f=u/(u-e),y=mix(dot(v,A.x),dot(w,B.x),f),s=y>0?1:0;if(abs(y)>=min(W.END,abs(x))||abs(y)>mix(A.cut[s],B.cut[s],f)+.03||abs(dot(v,A.n))>2)continue;x=y;row=j+f;}
      // (Counted on over the seam: from the place before it.)
      const o=i&&abs(W.other[(k-COLS)*2+1])<1e3?W.other[(k-COLS)*2]:c&&abs(W.other[k*2-1])<1e3?W.other[k*2-2]:row;if(x<1e3)row+=N*round((o-row)/N);W.other[k*2]=row;W.other[k*2+1]=x;}}
  // So far it goes at row i, to the side of c, just now.
  const reach=(i,c)=>{if(!W.rim)return HALF;const e=W.rim[i*4+(c>0?1:0)];return e<FOOT?e:FOOT+(e-FOOT)*W.rim[i*4+2];};
  // It runs out to the sides: in SPREAD s at the earliest, and only as the foot goes on: behind its tail it grows over a body's length, rounded. (whole: as it lies at the beginning.)
  function runs(tail,clock,speed,whole){if(TIMES<=1)return;const L=R.LONG*K,D=L+speed*R.SPREAD*1.3+1.7*K;let n=0;rows(tail-D,D,(r,d)=>{const b=W.born[r];if(b===BARE||b===UNDER)return;const t=min(1,(clock-b)/R.SPREAD),u=min(1,(D-d)/L),v=min(1-(1-t)**2,u*u*(3-2*u)),k=r*4+2,w=v>.985?1:whole?v:max(W.rim[k],v);if(w!==W.rim[k]){W.rim[k]=w;n++;}});if(n)W.changed++;}
  // The wet slime at a place, by the same rims and the same net as one sees it: between which two rows the place lies, how far aside, and is that net there? (Of several lanes the wettest.)
  function wets(p,clock,more){
    const far=(MOST+1)**2,ahead=i=>{const q=line[i].p,t=line[i].t,x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2];return x*x+y*y+z*z<far?x*t[0]+y*t[1]+z*t[2]:NaN;};let best=null,a=ahead(0);
    for(let i=0;i<N;i++){const j=i+1===N?0:i+1,b=ahead(j),a0=a;a=b;if(!(a0>=0&&b<0))continue;const k=a0/(a0-b),r=k<.5?i:j,born=W.born[r],age=clock-born;if(born===UNDER||!(age<WET)||best&&best.age<=age)continue;
      const A=line[i],B=line[j],v=sub(p,A.p),w=sub(p,B.p),c=mix(dot(v,A.x),dot(w,B.x),k),s=c>0?1:0;if(TIMES>1&&abs(c)>mix(A.cut[s],B.cut[s],k)+.01||abs(c)>=mix(reach(i,c),reach(j,c),k)+more)continue;
      const C=m=>mix(W.C[i*COLS+m],W.C[j*COLS+m],k),H=m=>mix(W.H[i*COLS+m],W.H[j*COLS+m],k);let m=1;while(m<COLS-1&&C(m)<c)m++;if(!W.ok[i*COLS+m]||!W.ok[i*COLS+m-1]||!W.ok[j*COLS+m]||!W.ok[j*COLS+m-1])continue;
      const e=C(m)-C(m-1),f=e>1e-4?max(0,min(1,(c-C(m-1))/e)):0,d=mix(dot(v,A.n),dot(w,B.n),k)-mix(H(m-1),H(m),f);/* (Over a crack it hangs as a film: what lies under that is as slippery.) */if(d<0?d>-.9:d<1&&d/hypot(1,e>1e-4?(H(m)-H(m-1))/e:0)<.25)best={row:r,aside:c,age};}
    return best;
  }
  // Under the shell: how it lies there, over whatever stands out.
  function shells(){
    // (Not on the highest bump: three quarters of what is under it lie lower: a small one it takes in with its mouth.)
    const top=line.map((q,i)=>{const l=[];for(let k=-4;k<=4;k++)for(let c=0;c<COLS;c++){if(abs(OFF[c])>.65*K||!OLD[c])continue;const j=(on(i+k)*COLS+c)*3;l.push(dot([W.P[j]-q.p[0],W.P[j+1]-q.p[1],W.P[j+2]-q.p[2]],q.n));}l.sort((a,b)=>a-b);return l[floor(l.length*.75)];});
    line.forEach((q,i)=>{let s=0,w=0;for(let k=-6;k<=6;k++){const g=1-abs(k)/7;s+=top[on(i+k)]*g;w+=g;}q.lift=max(0,s/w);});
    line.forEach((q,i)=>{const a=line[on(i-6)],b=line[on(i+6)];q.N=unit(around(i,6,q=>q.n));const t=sub(b.p,a.p);q.X=unit(cross(t,q.N));q.T=unit(cross(q.N,q.X));});
  }
  const A={p:[0,0,0],n:[0,0,0],t:[0,0,0],x:[0,0,0],lift:0,row:0,k:0};
  function where(s){s=((s%W.length)+W.length)%W.length;let a=0,b=N-1;while(a<b){const m=(a+b+1)>>1;if(line[m].s<=s)a=m;else b=m-1;}const e=a===N-1?W.length:line[a+1].s;return [a,min(1,(s-line[a].s)/max(1e-6,e-line[a].s))];}
  // big: as the shell lies (over a wider piece of it).
  function at_(s,big=false,o=A){const [i,k]=where(s),a=line[i],b=line[on(i+1)];for(let j=0;j<3;j++){o.p[j]=mix(a.p[j],b.p[j],k);o.n[j]=mix(big?a.N[j]:a.n[j],big?b.N[j]:b.n[j],k);o.t[j]=mix(big?a.T[j]:a.t[j],big?b.T[j]:b.t[j],k);}o.n=unit(o.n);o.x=unit(cross(o.t,o.n));o.t=cross(o.n,o.x);o.lift=mix(a.lift,b.lift,k);o.row=i;o.k=k;return o;}
  // How far out the rock lies c m to its right, seen from the soft line, at row i + k.
  function rock(i,k,c){let j=1;while(j<COLS-1&&OFF[j]<c)j++;const u=max(0,min(1,(c-OFF[j-1])/(OFF[j]-OFF[j-1]))),h=r=>mix(W.H[r*COLS+j-1],W.H[r*COLS+j],u);return mix(h(i),h(on(i+1)),k);}
  // From s0 on (m, along the way) for l m: f(row).
  function rows(s0,l,f){const [i]=where(s0);let done=0;for(let k=1;k<N&&done<=l;k++){const r=on(i+k),d=((line[r].s-s0)%W.length+W.length)%W.length;if(d>l)break;done=d;f(r,d);}}
  function slick(p,clock,half=R.HALF*K){
    if(!PLAIN)return wets(p,clock,half-R.HALF*K);/* SLIME */
    let b=null,m=.45*.45+half*half;for(let i=0;i<N;i++){const e=clock-W.born[i];if(!(e<WET)||W.born[i]===UNDER)continue;const q=line[i],x=p[0]-q.p[0],y=p[1]-q.p[1],z=p[2]-q.p[2],d=x*x+y*y+z*z;if(d<m){m=d;b=i;}}
    if(b===null)return null;const q=line[b],v=sub(p,q.p),c=dot(v,q.x);return abs(c)<half&&abs(dot(v,q.t))<STEP*1.6&&abs(dot(v,q.n)-rock(b,0,c))<.25?{row:b,aside:c,age:clock-W.born[b]}:null;
  }
  // Does it lie well? 'rock': a piece of it hangs over nothing; 'edge': it goes over a sharp edge or a step, which its foot would cut through; 'bend': it turns too sharply. (Told once it is found.)
  function fits(){let bad=0,sharp=0,edge=0;for(let i=0;i<N;i++){if(line[i].gap)bad++;if(abs(dot(sub(line[i].c,line[i].p),line[i].n))>.36*K)edge++;let m=0;for(let c=0;c<COLS;c++)if(abs(OFF[c])<.7*K&&OLD[c]&&!W.ok[i*COLS+c])m++;if(m>1)bad++;if(abs(line[i].bend)>.8/K)sharp++;}return bad>2?'rock':edge>3?'edge':sharp>8?'bend':'';}
  // Washed away: all slime within r of p (a fall of water: idea 12), or all of it.
  function wash(p,r){let n=0;for(let i=0;i<N;i++)if(W.born[i]!==BARE&&W.born[i]!==UNDER&&(!p||len(sub(p,line[i].p))<r)){W.born[i]=BARE;n++;}if(n)W.changed++;return n;}
  return Object.assign(W,{find,at:at_,where,rock,rows,slick,runs,reach,wash,fits,near:p=>{let d=1e9;for(const q of line)d=min(d,len(sub(p,q.c||q.p)));return d;}});
}

// The snails on one of his parts. o: {F, FAR, spots: [{way, at: 0..1}], free(c): may it be as it now stands (nobody and no pick in its way)}.
// update(dt, you: {eye: [x, y, z]} or null, him: {on: he moves}). list: {st: 'off' (its rock is not made), 'crawls', 'in', 'comes', t, s: how far it has come (m), v, in: 0 out .. 1 drawn in, low: the same of its shell: 1: it lies on the rock, hug, eyes: 0 in .. 1 out, turn, nod: where its head looks (rad), O, X, Y, Z: its shell's place and ways, waits: s that something has been in its way}; events: {type, c, ..}: 'in', 'comes', 'crawls', 'waits', 'struck', 'lies' (its shell has sunk onto the rock).
function snailHerd(o){
  const R=snailRules,{add,sub,dot,cross,len,unit,mix,ease}=R,{min,max,abs,hypot,exp,sqrt,floor,pow}=Math,free=o.free||(()=>true),S={clock:0},events=[],tell=(type,c,d)=>events.push({type,c,...d});
  const list=o.spots.map((q,id)=>({id,spot:q,W:snailWay({F:o.F,FAR:o.FAR,way:q.way,size:(q.own||{}).size,wet:(q.own||{}).wet,slime:(q.own||{}).slime,shut:q.shut}),own:q.own||R.own({}),k:(q.own||R.own({})).size,st:'off',t:0,s:0,v:0,in:0,low:0,hug:0,eyes:1,turn:0,nod:0,waits:0,told:false,O:[0,0,0],X:[1,0,0],Y:[0,1,0],Z:[0,0,1],B:[],seed:id*2.7}));
  // How it stands: its shell, and three thick pieces of its body before, under and behind it.
  const q0={p:[0,0,0],n:[0,0,0],t:[0,0,0],x:[0,0,0]},PIECES=[.10,.62,1.15,2.15,2.75,3.25];
  function stand(c){
    const K=c.k,q=c.W.at(c.s,true,q0),l=c.low,h=q.lift*(1-.6*l)+(mix(R.LIFT,R.LOW,l)-R.HUG*c.hug*(1-l))*K,g=1-.6*l,w=c.s*5.2/K,gx=-q.x[1],gy=-q.t[1]/* (which way is down, for it) */,lx=R.LEAN[0]*l+(R.SAG*gx+R.ROCKS*Math.sin(w))*g,ly=R.LEAN[1]*l+(R.SAG*gy+R.ROCKS*.8*Math.sin(w+1.3))*g,a=hypot(lx,ly)||1e-9,ux=lx/a,uy=ly/a,C=Math.cos(a)-1,D=Math.sin(a),e=R.HANGS*K*(1-l);
    for(let i=0;i<3;i++){const d=q.x[i]*ux+q.t[i]*uy;c.O[i]=q.p[i]+q.n[i]*h+(q.x[i]*gx+q.t[i]*gy)*e;c.X[i]=q.x[i]+d*ux*C-q.n[i]*ux*D;c.Y[i]=q.t[i]+d*uy*C-q.n[i]*uy*D;c.Z[i]=q.n[i]*(1+C)+d*D;}
    PIECES.forEach((a,i)=>{const e=c.W.at(c.s+R.reach(a,c.in)*K,false,q0),r=R.half(a)*.86*(1-.5*c.in),b=c.B[i]||(c.B[i]=[0,0,0,0]);for(let j=0;j<3;j++)b[j]=e.p[j]+e.n[j]*(R.high(a)-r+.03)*K;b[3]=r*K;});
  }
  // Metres to it: a place of his part; most: what is as far off as that is not asked for. what: 'shell' or 'body'.
  let what='shell';
  function far(c,x,y,z,most=1e9){
    if(c.st==='off')return most;const a=x-c.O[0],b=y-c.O[1],e=z-c.O[2],K=c.k,r=sqrt(a*a+b*b+e*e)-2.6*K;if(r>=most)return most;if(r>1.5)return r;
    let d=R.shell((a*c.X[0]+b*c.X[1]+e*c.X[2])/K,(a*c.Y[0]+b*c.Y[1]+e*c.Y[2])/K,(a*c.Z[0]+b*c.Z[1]+e*c.Z[2])/K)*K;what='shell';
    if(c.in<.7)for(let i=1;i<c.B.length;i++){const p=c.B[i-1],q=c.B[i],ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=x-p[0],vy=y-p[1],vz=z-p[2],k=max(0,min(1,(ux*vx+uy*vy+uz*vz)/(ux*ux+uy*uy+uz*uz+1e-9))),ax=vx-ux*k,ay=vy-uy*k,az=vz-uz*k,f=sqrt(ax*ax+ay*ay+az*az)-p[3]-(q[3]-p[3])*k;if(f<d){d=f;what='body';}}
    return d<most?d:most;
  }
  const F=(x,y,z,most=1e9)=>{let d=most;for(const c of list)d=far(c,x,y,z,d);return d;};
  // Which one is at a place (within e m), and what of it: {c, what, d} or null.
  function whose(p,e=.16){let b=null;for(const c of list){const d=far(c,p[0],p[1],p[2],b?b.d:e);if(d<(b?b.d:e))b={c,d,what};}return b;}
  // ---------- each step ----------
  const go=(c,st,d)=>{c.st=st;c.t=0;tell(st,c,d);},start=c=>{Object.assign(c,{st:'crawls',t:0,s:c.W.length*c.own.at,v:c.own.speed*.5,in:0,low:0,hug:0,eyes:1,waits:0,told:false});c.under=null;c.W.born.fill(c.W.BARE);if(c.W.rim)for(let i=2;i<c.W.rim.length;i+=4)c.W.rim[i]=1;c.W.changed++;/* (all of it, also what is under its foot) */cover(c,true);stand(c);};
  // The slime comes out from under its tail; what is under its foot is not laid yet. (whole: at the start: as if it had come this way for a while.)
  function cover(c,whole=false){
    const W=c.W,tail=c.s+R.reach(R.LONG,c.in)*c.k+.12,nose=c.s+R.reach(1.25,c.in)*c.k;if(whole){const v=c.own.speed*.8,T=min(c.own.wet+R.DULL,W.length*.8/v);W.rows(tail-v*T,v*T,(r,d)=>{W.born[r]=S.clock-T+d/v;});}
    const was=c.under||[],now=[];W.rows(tail,nose-tail,r=>now.push(r));// (SLIME: wide, it is there beside the foot, too: what still lies there stays as it is until the foot has gone over it.)
    const lies=(r,s)=>W.wide&&S.clock-W.born[r]<s,runs=(r,k)=>{if(W.rim)W.rim[r*4+2]=k;};
    for(const r of was)if(!now.includes(r)){if(!lies(r,c.own.wet))runs(r,0);W.born[r]=S.clock;W.changed++;}for(const r of now)if(W.born[r]!==W.UNDER&&!lies(r,c.own.wet+R.DULL)){W.born[r]=W.UNDER;runs(r,0);W.changed++;}c.under=now;
    W.runs(tail,S.clock,c.own.speed,whole);
  }
  function step(c,dt,you,him){
    if(c.st==='off'){if(!c.W.none&&c.W.find(3))start(c);return;}
    c.t+=dt;c.hug+=((him.on?1:0)-c.hug)*(1-exp(-dt*(him.on?14:4)));
    const was=[c.s,c.in,c.low];
    if(c.st==='in'){c.v=0;c.in=max(c.in,ease(0,1,pow(min(1,c.t/R.IN),.62)));const y=(c.t-R.FALLS)/R.SINKS;c.low=min(c.low+dt*3.6,max(c.sunk||0,y<=0?0:y<1?y*y:1-.05*exp(-8*(y-1))*Math.sin(11*(y-1))));if(c.low>.98&&!c.lies){c.lies=true;tell('lies',c);}if(c.t>=c.own.still&&!him.on)go(c,'comes');}
    else if(c.st==='comes'){c.v=0;c.in=1-ease(R.COMES*.2,R.COMES,c.t);c.low=1-ease(0,R.COMES*.4,c.t);if(c.t>=R.COMES){c.in=c.low=0;go(c,'crawls');}}
    else{const to=c.waits>0?0:c.own.speed*(him.on?R.HELD:1)*(1+.10*Math.sin(S.clock*2.1+c.seed));c.v=to>c.v?min(to,c.v+R.ACC*dt):max(to,c.v-R.ACC*2.5*dt);c.s+=c.v*dt;if(c.s>=c.W.length)c.s-=c.W.length;}
    stand(c);
    // (Somebody is under its shell: it does not sink any further.)
    if(c.st==='in'&&c.low>was[2]&&!free(c)){c.low=was[2];stand(c);}
    // Somebody is in its way: it stops, feels for him, and waits; whoever hangs on it and has no room there: the same.
    if(c.st!=='in'&&(c.s!==was[0]||c.in<was[1]||c.low<was[2]&&c.st==='comes')&&!free(c)){c.s=was[0];c.in=was[1];c.low=was[2];if(c.st==='comes')c.t-=dt;stand(c);c.v=0;if(!c.told){c.told=true;tell('waits',c);}c.waits=.35;}
    else if(c.waits>0&&(c.waits-=dt)<=0)c.told=false;
    cover(c);
    // Its eyes: they look at you, they draw in if you come too near, or if he moves.
    let shy=1,tu=.22*Math.sin(S.clock*.53+c.seed)+.10*Math.sin(S.clock*1.31),no=.1*Math.sin(S.clock*.71+c.seed*2);
    if(you&&c.st!=='in'){const h=c.B[0],d=len(sub(you.eye,h));if(d<R.SEES*c.k){const v=sub(you.eye,h),k=ease(R.SEES*c.k,(R.SEES-2.5)*c.k,d);tu=mix(tu,max(-.9,min(.9,Math.atan2(dot(v,c.X),max(.3,dot(v,c.Y))))),k*.8);no=mix(no,ease(.3,3,dot(v,c.Z)/max(.5,d)*3)*.7,k);}shy=ease(R.SHY*.55*c.k,R.SHY*1.5*c.k,d);}
    const eyes=c.st==='in'?0:c.st==='comes'?ease(.6,1,c.t/R.COMES):min(shy*.85+.15,him.on?.62:1,c.waits>0?.7:1);c.eyes+=(eyes-c.eyes)*(1-exp(-dt*(c.st==='in'?16:eyes<c.eyes?7:2.4)));c.turn+=(tu-c.turn)*(1-exp(-dt*2));c.nod+=(no-c.nod)*(1-exp(-dt*2));
  }
  function update(dt,you,him){S.clock+=dt;for(const c of list)step(c,dt,you,him);}
  // Struck: how: 'gun', 'pick' (a quick blow); what: 'shell', 'body'. -> true: it draws in. (A shot anywhere; a blow only at its soft body.)
  function strike(c,how,part,d){const yes=how==='gun'||part==='body';tell('struck',c,{how,what:part,...d});if(yes){if(c.st==='in')c.t=min(c.t,R.FALLS+R.SINKS*1.6);else{c.sunk=c.low;c.lies=false;go(c,'in',d);}}return yes;}
  // Where a ray (unit d) meets one: {dist, foe, what, at, out: its way out there} or null.
  function rayHit(a,d,most=60){
    let b=null;for(const c of list){if(c.st==='off')continue;const v=sub(c.O,a),k=dot(v,d),w0=2.7*c.k+.2;if(k<-w0||len(sub(v,d.map(w=>w*k)))>w0)continue;let t=max(0,k-w0);for(let i=0;i<70&&t<(b?b.dist:most)&&t<k+w0;i++){const p=add(a,d,t),f=far(c,...p);if(f<.012){const w=what,e=.05,n=unit([far(c,p[0]+e,p[1],p[2])-far(c,p[0]-e,p[1],p[2]),far(c,p[0],p[1]+e,p[2])-far(c,p[0],p[1]-e,p[2]),far(c,p[0],p[1],p[2]+e)-far(c,p[0],p[1],p[2]-e)]);b={dist:t,foe:c,what:w,at:p,out:n};break;}t+=max(.012,f*.85);}}
    return b;
  }
  const slick=(p,half)=>{for(const c of list){if(c.st==='off')continue;const q=c.W.slick(p,S.clock,half);if(q)return {...q,c};}return null;};
  // As at the beginning.
  function home(){for(const c of list)if(c.st!=='off'){c.under=null;start(c);}events.length=0;}
  return {list,events,stats:S,update,far,F,whose,strike,rayHit,slick,home,stand,wash(p,r){let n=0;for(const c of list)n+=c.W.wash(p,r);return n;}};
}

function slimeSnail(level,list,o={}){
  // Nothing grows on its round: it eats all of it (look.js, air.js, journey-vines.js: bare, beds; giant-grow.js: barren).
  const R=snailRules,S=level.snails=level.snails||{list:[],holds:null,F:null,play:null},wall=S.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0],lane=e=>{const l=R.round(e),n0=R.own(e),r=n0.slime>1?Math.max(1.05*n0.size,R.HALF*n0.size*n0.slime+.15)/* SLIME: nor in wide slime */:1.05*n0.size,q=[];l.forEach((a,i)=>{const b=l[(i+1)%l.length],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.8);for(let k=0;k<n;k++)q.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,r]);});return q;};
  const lanes=list.map(e=>[wall(e),lane(e)]);S.list.push(...list);S.o=o;S.lanes=(S.lanes||[]).concat(lanes);
  if(level.walls){for(const [q,l] of lanes)(q.beds=q.beds||[]).push(...l);
    const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,l] of lanes)if(q.part===part){const u=x*q.s[0]+z*q.s[1];for(const b of l)if(Math.abs(y-b[1])<b[2]&&Math.hypot(u-b[0],y-b[1])<b[2])return true;}return bare?bare(part,x,y,z,...a):0;};}
  else{const at=lanes.flatMap(([q,l])=>l.map(b=>[...o.place(q,b[0],b[1]),b[2]])),no=level.barren;level.barren=(x,y,z)=>at.some(b=>Math.hypot(x-b[0],(y>b[1]?Math.max(0,y-b[1]-.7):y-b[1]),z-b[2])<b[3])||!!no&&no(x,y,z);}
  if(S.hung)return level;S.hung=true;
  const demo=level.demo;level.demo=(scene,p,fight)=>snailPlay(scene,p,fight,level,o,demo(scene,p,fight));
  // His moves: a firm pick in a shell holds, whatever he does: it sits fast. (full-room.js, giant-room.js: before the climbing begins.)
  // (What a pick meets: asked for from the beginning on. crumble: its mark says: this will not hold for long.)
  {const surface=level.surface;level.surface=(q,n)=>{if(!S.play)return surface(q,n);const w=S.play.surface(q,n);if(w)return w;const s=surface(q,n);return s.kind==='stone'&&S.play.slick(q)?{...s,kind:'crumble'}:s;};}
  const NO=[0,0,0],held=()=>!!S.play&&S.play.held();S.holds=m=>{const {drag,blow,heave,front}=m;m.drag=()=>held()?NO:drag();m.blow=()=>held()?NO:blow();if(heave)m.heave=()=>held()?0:heave();m.front=()=>!!S.play&&S.play.all()||!!front&&front();};
  S.fits=e=>S.play?S.play.fits(e):'';S.set=l=>{S.list=l.slice();if(S.play)S.play.make();};S.wash=(p,r)=>S.play?S.play.wash(p,r):0;return level;
}
// (To try it on him: ?level=veteran&snail=1; ?level=journey&climb=knee&snail=1, also hip, core, head; snail=2: two of them.)
slimeSnail.try=(level,n,id)=>{const w=typeof location!=='undefined'&&/[?&]slime=([\d.]+)/.exec(location.search)/* SLIME */,slime=w?+w[1]:1,q=level.walls.find(w=>w.id===id)||level.walls[0],l=q.camps?q.camps[0]:q.ledges[0],V=q.camps?[6,20]:[11,26],u=(v,a,b)=>q.camps?l.u+a:journeyRock.at(q).at0(v)+b;return slimeSnail(level,[{u:u(l.v+V[0],1,-1),v:l.v+V[0],wide:6.5,high:9,turn:q.camps?20:14,at:.6,wall:q.id},{u:u(l.v+V[1],10,2),v:l.v+V[1],wide:6.5,high:9,turn:q.camps?0:-20,size:.8,back:1,wall:q.id}].slice(0,n).map(e=>({...e,slime})));};

// ---------- in the game: where they are, what they do to you, what you do to them (browser only) ----------
function snailPlay(scene,p,fight,level,o,room){
  const R=snailRules,{sin,cos,min,max,hypot,abs,random,exp,atan2}=Math,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,K=level.space,S=level.snails,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},Y=[0,1,0];
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]);
  // ---------- one herd for each part of him. H.to: your frame -> his part's metres, H.fro: back. (On the small leg both are the same: there it is he who stands still.) ----------
  // (SLIME: metres into his armour: none of it lies there.)
  const edge=q=>{if(!q||o.place||typeof journeyRock==='undefined')return null;const S=journeyRock.at(q);return S.shut&&S.uv?(x,y,z)=>{const [u,v]=S.uv(x,y,z);return max(S.shut(u,v),S.belts&&S.belts.length?S.belted(v):-9);}:null;};
  let herds=[];
  function make(){
    for(const H of herds)if(H.look)H.look.gone();const all=new Map();for(const e of S.list){const q=S.wall(e),k=q&&body?body.part(q.part):null;if(!all.has(k))all.set(k,[]);all.get(k).push([q,e]);}
    herds=[...all].map(([n,es])=>{
      const H={n,own:null,to:I,fro:I,on:n===null},wide=n!==null?giantSkin.wide(0):0,F=n===null?level.bareF||level.F:(x,y,z)=>H.own?near.own(H.own,x,y,z):giantSkin.FAR;
      Object.assign(H,snailHerd({F,FAR:n===null?1e3:giantSkin.FAR,free:c=>free(H,c),spots:es.map(([q,e])=>({own:R.own(e),shut:edge(q),way:R.round(e).map(([u,v])=>({at:place(q,u,v),out:outward(q,u,v)}))}))}));
      H.rock=F;H.look=typeof snailLook!=='undefined'?snailLook(scene,level,H):null;return H;});
    solid();
  }
  function turn(H){if(H.n===null)return true;const q=near.parts.get(H.n);H.own=q||null;H.on=!!(q&&q.e);if(H.on){H.to=q.at.elements;H.fro=q.back.elements;}return H.on;}
  // They are solid: near.js: S.more: what sticks in him; on the small leg: more (giant-leg.js).
  // Between it and the rock there are gaps too narrow for a body; who falls into one is inside of both, and cave.js (settle) throws him half a metre to the next free place at once. Near a snail he is first eased out of it, EASY m a step at most, the way both push him; only if that has not helped for PATIENT steps he goes to that place, and slowly (below). Who hangs is held, who stands can walk: they are only eased.
  const EASY=.05,PATIENT=40;let tight=0;
  function eased(p,ox,oy,oz){
    const h=p.crouch||p.sliding?1.25:1.8;if(p.slim||!herds.some(H=>H.on&&H.list.some(c=>(c.gap??1)<.6))||!K.insideBody(p.x,p.y,p.z,h)||!K.insideBody(ox,oy,oz,h)){tight=0;return false;}
    K.pushOut(p.x,p.z,p.y+K.STEP,p.y+h,.35);if(!K.insideBody(K.pos[0],p.y,K.pos[1],h)){tight=0;return false;}
    if(++tight>PATIENT&&from&&!p.ground)return false;
    let x=0,y=0,z=0;const g=[0,0,0];for(const e of [.36,.72,1.08,h-.35]){const d=K.F(p.x,p.y+e,p.z);if(d>.34)continue;const q=K.grad(p.x,p.y+e,p.z,.1);for(let i=0;i<3;i++)g[i]=q[i];const w=.34-d;x+=g[0]*w;y+=g[1]*w;z+=g[2]*w;}
    const l=hypot(x,y,z)||1,k=min(EASY,l)/l;p.x+=x*k;p.y+=min(0,y*k)+max(0,y*k)*.5;p.z+=z*k;return true;
  }
  // Pushed aside, off the steep side of its shell for one, nobody comes further in one step than his own speed takes him and PUSH m/s more: he slides off it in a few pictures (cave.js puts him beside it at once, up to .5 m away).
  // from: where this step of his own began, and how fast he was; null: something else moves him: his picks.
  const PUSH=2.8;let from=null,beat=1/120;const speed=p=>hypot(p.vx,p.vy,p.vz);
  function slowly(p){
    const o=from;from=null;if(!o||!herds.some(H=>H.on&&H.list.some(c=>(c.gap??1)<.6)))return;
    // (On his feet only the way aside counts: a step up onto a ledge stays one.)
    const a=p.x-o.x,b=p.ground?0:p.y-o.y,c=p.z-o.z,l=hypot(a,b,c),k=(max(o.v,speed(p))+PUSH)*beat/(l||1);if(k<1){p.x=o.x+a*k;p.z=o.z+c*k;if(!p.ground)p.y=o.y+b*k;}
  }
  for(const o of [K.movement,level])if(o&&typeof o.settle==='function'){const {settle,move}=o;o.settle=function(p,ox,oy,oz){if(!eased(p,ox,oy,oz))settle.call(this,p,ox,oy,oz);slowly(p);};if(move)o.move=function(p,...a){from={x:p.x,y:p.y,z:p.z,v:speed(p)};return move.call(this,p,...a);};}
  function solid(){
    if(!near){if(!level.rockOnly){const f=level.rockOnly=level.rock;level.rock=(x,y,z)=>{let d=f(x,y,z);for(const H of herds)d=H.F(x,y,z,d);return d;};}/* (the eye keeps out of it, too: carry.js, carryEye) */if(level.setMore)level.setMore((x,y,z,d)=>{for(const H of herds)d=H.F(x,y,z,d);return d;});return;}
    close();
  }
  // (near.js: S.more: a list of all that sticks in him, on any part: bolts, armour, ladders, plates (level-solid.js). Each part that has snails gets one entry at its end, and keeps it: so nothing else on him goes away as one comes near.)
  function close(){
    for(const n of new Set(herds.map(H=>H.n))){let z=null,m=near.S.more;while(m&&!(m.snails&&m.part===n)){z=m;m=m.next;}if(m)continue;
      const e={part:n,snails:true,F(x,y,z,d=1e9){for(const H of herds)if(H.on&&H.n===n)d=H.F(x,y,z,d);return d;}};if(z)z.next=e;else near.S.more=e;}
  }
  // ---------- who is on it ----------
  // Of a place of yours: {H, c, what} of the snail there, or null: none, or the rock is nearer.
  function whose(q,e=.16){for(const H of herds){if(!H.on)continue;const a=spot(H.to,[q.x,q.y,q.z]),w=H.whose(a,e);if(w&&H.rock(...a)>w.d-.03)return {H,c:w.c,what:w.what};}return null;}
  const hands=()=>C().hands.filter(h=>h.st==='stuck');
  function look(){for(const h of C().hands){if(h.st!=='stuck'){h.snail=h.bitten=null;h.wet=h.ran=h.runs=0;}else if(h.bitten!==h.at){h.bitten=h.at;h.wet=h.ran=h.runs=0;h.snail=whose(h.at,.12);if(h.snail){grips(h);}else if(slick(h.at)){hear('dip',h.at);drops(h.at,h.n,9);}}}}
  const under=()=>p.ground?whose({x:p.x,y:p.y-.05,z:p.z},.25):null,snail=h=>h.snail&&h.snail.what==='shell';
  // A place of yours goes with it: from how its shell lay (A) to how it lies.
  const lies=c=>({O:c.O.slice(),X:c.X.slice(),Y:c.Y.slice(),Z:c.Z.slice()}),now={O:null};
  function goes(H,A,c,q){const a=spot(H.to,q),v=R.sub(a,A.O),x=R.dot(v,A.X),y=R.dot(v,A.Y),z=R.dot(v,A.Z);return spot(H.fro,[0,1,2].map(i=>c.O[i]+c.X[i]*x+c.Y[i]*y+c.Z[i]*z));}
  function veers(H,A,c,q){const a=way(H.to,q),x=R.dot(a,A.X),y=R.dot(a,A.Y),z=R.dot(a,A.Z);return way(H.fro,[0,1,2].map(i=>c.X[i]*x+c.Y[i]*y+c.Z[i]*z));}
  // rides: {H, c, A, picks, feet, lift}: who goes with it just now.
  let rides=null,wait=0;
  function mount(){
    const l=hands().filter(h=>h.snail),f=under(),m=C().mantle,on=m&&(m.snail===undefined?m.snail=whose({x:m.x,y:m.y-.05,z:m.z},.3):m.snail),w=l[0]&&l[0].snail||f||on||null;rides=w?{H:w.H,c:w.c,A:lies(w.c),picks:l.filter(h=>h.snail.c===w.c),feet:!!f&&f.c===w.c,lift:on&&on.c===w.c?m:null,k:0}:null;
    // (Of what he holds, so much goes with it: by one pick in the shell and one in the rock, half.)
    if(rides)rides.k=rides.picks.length?rides.picks.length/hands().length:rides.feet||rides.lift?1:0;
  }
  function shifted(){const {H,c,A,k}=rides,at=[p.x,p.y+.9,p.z],q=goes(H,A,c,at);return [(q[0]-at[0])*k,(q[1]-at[1])*k,(q[2]-at[2])*k];}
  // How near it is to a body with its feet there (m, 1: farther).
  const gap=(H,c,x,y,z)=>{let d=1;for(const h of [.37,.73,1.09,1.45]){const a=spot(H.to,[x,y+h,z]);d=min(d,H.far(c,a[0],a[1],a[2],1));}return d;},ROOM=.33;/* (a little more than he keeps from the rock: cave.js, FOOT: nearer, and he would be thrown out of it at once) */
  // May it lie as it does now? Not nearer to you than ROOM, nor over your picks; and whoever goes with it must have room there, too.
  function free(H,c){
    if(!H.on||C().mode==='mantle'&&!(rides&&rides.lift))return true;const a=spot(H.to,[p.x,p.y+.9,p.z]);if(len2(a,c.O)>25*c.k*c.k+9)return true;
    // (Who goes with it hangs close to it anyway: for him only the rock counts.)
    if(rides&&rides.c===c&&rides.H===H){const d=shifted();if(!blocked&&K.insideBody(p.x+d[0],p.y+d[1]+.004,p.z+d[2],1.8,.27))return false;}
    else{const g=gap(H,c,p.x,p.y,p.z);if(g<ROOM&&g<(c.gap??1)-1e-4)return false;}
    for(const h of hands())if(!h.snail){const q=spot(H.to,[h.at.x+h.n.x*.10,h.at.y,h.at.z+h.n.z*.10]);if(H.far(c,q[0],q[1],q[2],1)<.03)return false;}return true;
  }
  const len2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;let blocked=false;
  function carry(dt){
    if(!rides)return;const {H,c,A,picks,feet,lift}=rides,d=shifted(),turned=veers(H,A,c,[-sin(p.yaw),0,-cos(p.yaw)]),yaw=atan2(-turned[0],-turned[2]);let e=yaw-p.yaw;e-=2*Math.PI*Math.round(e/(2*Math.PI));
    for(const h of picks){const q=goes(H,A,c,[h.at.x,h.at.y,h.at.z]),n=veers(H,A,c,[h.n.x*sqrt1(h.ny),h.ny,h.n.z*sqrt1(h.ny)]),l=hypot(n[0],n[2]);h.at.x=q[0];h.at.y=q[1];h.at.z=q[2];if(l>.2){h.n.x=n[0]/l;h.n.z=n[2]/l;}h.ny=n[1];}
    if(lift){const q=goes(H,A,c,[lift.x,lift.y,lift.z]);[lift.x,lift.y,lift.z]=q;}
    const x=p.x,y=p.y,z=p.z;p.x+=d[0];p.y+=d[1];p.z+=d[2];if(K.insideBody(p.x,p.y,p.z,1.8)&&!K.insideBody(x,y,z,1.8)){p.x=x;p.y=y;p.z=z;}
    if(feet){const f=K.floorAt(p.x,p.z,p.y,.2);if(abs(f-p.y)<.15)p.y=f;}if(abs(e)<.1)p.yaw+=e*rides.k;
  }
  const sqrt1=y=>Math.sqrt(max(0,1-y*y));
  // ---------- its slime ----------
  const slick=(q,half)=>{for(const H of herds)if(H.on){const w=H.slick(spot(H.to,[q.x,q.y,q.z]),half);if(w)return {...w,H};}return null;};
  // Down along the rock, d m: false: there is none any more.
  const ray=new THREE.Ray(),hit={};function creep(h,d){ray.origin.set(h.at.x+h.n.x*.4,h.at.y-d,h.at.z+h.n.z*.4);ray.direction.set(-h.n.x,0,-h.n.z);level.rayHit(ray,hit);if(!(hit.dist<.9)||abs(hit.ny)>.8)return false;h.at.x=ray.origin.x+ray.direction.x*hit.dist;h.at.z=ray.origin.z+ray.direction.z*hit.dist;h.at.y-=d;return true;}
  // slides: you go down by your picks alone, in its slime: as without strength (climb.js), until one of them meets dry rock.
  let slides=false,slid=0,stood=0,streak=0;
  function slip(dt){
    const s=C(),l=hands();let wet=0;for(const h of l){h.slimy=!h.snail&&slick(h.at);if(h.slimy){h.wet+=dt;wet++;}else h.wet=0;}
    if(slides){
      if(s.mode!=='scrape'||s.stam<=0){slides=false;return;}slid+=max(0,s.sv)*dt;const dry=l.find(h=>!h.slimy);if((streak-=dt)<=0&&l[0]){streak=.07;drops(l[0].at,l[0].n,2);}
      if(dry){slides=false;s.mode='hang';s.sv=0;s.v.x=s.v.y=s.v.z=0;for(const h of l)h.wet=h.ran=h.runs=0;hear('bites',dry.at);if(room.shake)room.shake.k=max(room.shake.k,1);if(f0){f0.chips(dry.at,dry.n,12);f0.dust(dry.at,dry.n,5);}}
      return;
    }
    if(!wet||s.mode!=='hang')return;const holds=l.filter(h=>!h.slimy||h.wet<R.HOLDS);
    // (It gives a little from the first moment on: one sees it.)
    for(const h of l)if(h.slimy&&h.wet<R.HOLDS)creep(h,R.CREEP*dt);
    if(holds.length||s.footed){for(const h of l)if(h.slimy&&h.wet>=R.HOLDS){if(!h.runs){h.runs=.1;hear('slides',h.at);}h.runs=min(R.FASTEST,h.runs+R.RUN*dt);h.ran+=h.runs*dt;if(!creep(h,h.runs*dt)||h.ran>R.OUT){const q={...h.at},n={...h.n};climb.loosen(k=>k===h);hear('slips',q);drops(q,n,7);tell(0,2.6);}}}
    else{slides=true;slid=0;s.limit=null;s.mode='scrape';s.sv=.3;s.scrapes++;hear('slides',l[0].at);tell(0,2.6);if(room.shake)room.shake.k=max(room.shake.k,1);}
  }
  // On its feet nobody stands on it: out, and down.
  function feet(dt){
    const w=p.ground&&!climb.active&&!under()?slick({x:p.x,y:p.y,z:p.z}):null;if(!w){stood=0;return;}if(!stood)hear('dip',p);stood+=dt;if(stood<R.FEET)return;stood=0;const n=way(w.H.fro,w.c.W.line[w.row].n),l=hypot(n[0],n[2])||1;hear('slides',p);tell(0,2.6);
    Object.assign(p,{ground:false,grace:0,fling:true,ropeFling:true,skid:false,sliding:false});p.y+=.02;p.vx=n[0]/l*2.4;p.vz=n[2]/l*2.4;p.vy=min(p.vy,-.6);
  }
  // ---------- what a pick meets, the handgun ----------
  const surface=(q,n)=>{const w=whose(q,.10);return !w?null:w.what==='shell'?{kind:'shell',tile:-1,lean:n.y<-.3}:{kind:'gone',tile:-1,lean:false};};
  const other=level.foes;
  level.foes={
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const H of herds)if(H.on){const h=H.rayHit(spot(H.to,a),way(H.to,d));if(h){h.dist=max(0,h.dist-.05);if(!b||h.dist<b.dist)b={...h,herd:H,snail:true,shut:h.what==='shell'};}}return b;},
    shoot(h,how){if(!h.snail)return other.shoot(h,how);const yes=h.herd.strike(h.foe,how==='pick'?'pick':'gun',h.what,{at:h.at,n:h.out});fight.state.hit=0;if(yes)tell(1,2.4);return false;}};
  // (Marks and chips: in slime drops, no glow; in the shell pale chips.)
  const f0=room.chips||room.fx/* (the climbing's own; under the bombs it is called chips: bomb-room.js) */;function drops(q,n,k){if(!f0)return;for(let i=0;i<k;i++)chips0(q,n,1,{size:.014+.016*random(),speed:.9+.9*random(),life:.9,tint:random()<.5?[.62,.68,.52]:[.80,.86,.74]});}
  let chips0=()=>{};if(f0){const {chips,dust,mark,scratch}=f0,slimy=q=>!!q&&!!slick(q),old=()=>random()<.5?[.70,.63,.50]:[.40,.29,.18];chips0=chips;
    f0.chips=(q,n,c,k)=>{if(k&&k.tint)return chips(q,n,c,k);const w=whose(q,.14);if(w)return chips(q,n,c,{size:.02,...k,tint:old()});if(slimy(q))return drops(q,n,Math.ceil(c/2));chips(q,n,c,k);};
    f0.dust=(q,n,c,k)=>{if(k&&k.tint||!slimy(q)&&!whose(q,.14))dust(q,n,c,k);};f0.scratch=(i,a,b,n)=>{if(!slimy(b)&&!whose(b,.12))scratch(i,a,b,n);};
    f0.mark=(e,d)=>{const q=d&&d.at,w=q&&whose(q,.14);if(e==='whiff'&&w&&w.what==='body'){const a=spot(w.H.to,[q.x,q.y,q.z]);w.H.strike(w.c,'pick','body',{at:a,n:w.c.Z.slice()});return;}if(w||q&&slimy(q))return;mark(e,d);};}
  function grips(h){hear('grip',h.at);if(f0)f0.chips(h.at,h.n,9);if(h.snail.what==='body')climb.loosen(k=>k===h);}
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=[0,0];let hint=-1,left=0;
  level.hints.splice(own,0,'It shines: wet slime, no pick holds in it. Where it is dull it holds again','It has drawn in: for a while it stands still');
  const tell=(i,s)=>{if(told[i]++<TAUGHT){hint=i;left=s;}};level.part=q=>left>0?own+hint:part(q);level.urgent=()=>left>0||!!urgent&&urgent();
  // ---------- each step ----------
  const him={on:false};let puts=near?near.S.puts||0:0,anew=false,clock=0;
  function step(dt){
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;slides=false;if(anew){anew=false;for(const H of herds)H.home();}}else if(!near&&anew){anew=false;slides=false;for(const H of herds)H.home();}
    beat=dt;from=null;if(body&&body.S.wait)return;clock+=dt;const M=body?body.jolts.M:room.course&&room.course.M;him.on=!!M&&M.S.moves.some(q=>q.t0<=M.S.t);
    for(const H of herds)turn(H);if(near)close();look();mount();blocked=K.insideBody(p.x,p.y,p.z,1.8,.27);for(const H of herds)if(H.on)for(const c of H.list)c.gap=c.st==='off'?1:gap(H,c,p.x,p.y,p.z);
    for(const H of herds){if(!H.on)continue;H.update(dt,{eye:spot(H.to,[p.x,p.y+(p.eye||1.68),p.z])},him);
      for(const e of H.events.splice(0)){const q=spot(H.fro,e.at||e.c.O),n=e.n?way(H.fro,e.n):[0,1,0];if(e.type==='struck'&&f0&&e.at){const a={x:q[0],y:q[1],z:q[2]},m={x:n[0],y:n[1],z:n[2]};if(e.what==='shell')chips0(a,m,e.how==='gun'?26:10,{size:.03,life:1.1,speed:3,tint:[.72,.65,.52]});else drops(a,m,14);}hear(e.type==='struck'?(e.what==='shell'?e.how==='gun'?'shot':'knock':'flesh'):e.type,{x:q[0],y:q[1],z:q[2]},e);}}
    carry(dt);slip(dt);feet(dt);
  }
  // ---------- heard: from its side, less far off ----------
  let warm=.6;const loud=q=>1/(1+(hypot(q.x-p.x,q.y-p.y-1.4,q.z-p.z)/7)**2),side=q=>{const x=q.x-p.x,z=q.z-p.z,l=hypot(x,q.y-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};
  function hear(e,q){if(typeof snailSound==='undefined')return;const N=snailSound,w=N.WHEN[e];if(w)say('part',N.next(w[0]),{v:w[1]*max(loud(q),N.FAR[w[0]]||0),pan:side(q),rate:N.RATE});}
  function hum(){if(typeof snailSound==='undefined')return;const N=snailSound;herds.forEach((H,h)=>H.list.forEach((c,i)=>{const on=H.on&&c.st==='crawls',q=on?spot(H.fro,c.O):null,a=on?{x:q[0],y:q[1],z:q[2]}:null;say('partLoop','snail'+h+'/'+i,N.loop(),on?.5*loud(a)*min(1,c.v/.4):0,on?side(a):0,.8+.3*min(1,c.v/.5),N.RATE);}));say('partLoop','slide',N.slide(),slides?min(1,.35+C().sv*.25):0,0,.85+.12*C().sv,N.RATE);}
  let then=performance.now();make();
  const api={get herds(){return herds;},him,make,slick,whose,surface,get slides(){return slides;},get slid(){return slid;},get rides(){return rides;},
    held:()=>{const l=hands();return l.some(h=>h.deep&&snail(h))&&!C().footed;},all:()=>{const l=hands();return l.length>0&&l.every(snail);},
    wash(q,r){let n=0;for(const H of herds)if(H.on)n+=H.wash(spot(H.to,q),r);return n;},
    // Can a round lie there? '' yes; 'rock': there is none under a part of it; 'edge': it goes over an edge or a step; 'bend': it turns too sharply; 'far': his rock is not made there yet.
    fits(e){const q=S.wall(e),n=q&&body?body.part(q.part):null,H=herds.find(H=>H.n===n),P=n===null?null:near.parts.get(n),F=n===null?level.bareF||level.F:(x,y,z)=>P?near.own(P,x,y,z):giantSkin.FAR,W=snailWay({F,FAR:n===null?1e3:giantSkin.FAR,way:R.round(e).map(([u,v])=>({at:place(q,u,v),out:outward(q,u,v)})),size:R.own(e).size});while(!W.ready&&!W.none){W.find(40);if(W.wait)return 'far';}return W.none?'rock':W.fits();}};
  S.play=api;
  return Object.assign(Object.create(room),{snails:api,body(dt){step(dt);return room.body(dt);},key(code){if(code==='Minus')anew=true;return room.key(code);},
    update(dt){room.update(dt);left=max(0,left-dt);if(typeof snailSound!=='undefined'&&clock>warm)warm=snailSound.warm()?clock+.1:Infinity;},
    halt(){room.halt();if(typeof snailSound!=='undefined'){herds.forEach((H,h)=>H.list.forEach((c,i)=>say('partLoop','snail'+h+'/'+i,null,0)));say('partLoop','slide',null,0);}},
    view(camera){room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;hum();for(const H of herds){const on=turn(H);if(H.look)H.look.view(camera,dt,on);}}});
}
if(typeof module!=='undefined')module.exports={snailRules,snailWay,snailHerd,slimeSnail};
