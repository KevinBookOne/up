'use strict';
// HIS LAVA: out of the deep cracks of his wound it runs down over the rock: slow, thick, with a black crust on it that breaks again and again. One simple rule: black holds, red burns.
// lavaRules: its numbers, its course over the real rock, how hot it is where and when, what it does to who touches it (pure, Node-tested). lava(level, list, o): hangs it into a level, before its play begins and after all else that sticks in him (as waterfall.js). lavaPlay: in the game. How it looks and sounds: lava-look.js, lava-sound.js; its test room: lava-room.js.
//   list: plain numbers (lavaRules.NUMBERS: least, most, first), for the level editor: {form: 'river' (it always runs) | 'wave' (now and then a wave comes down it: cross it in between) | 'tongue' (it runs over an edge, cools, and is new rock to climb) | 'air' (a pool: the hot air over it throws you up) | 'fall' (it pours without end: over a brink, free through the air, into a pool that runs over; one goes behind it), u, v: where it comes out (a pool: its middle), in the wall's own numbers; wide, long, .. (m); wall: its id, if it is not the first one}.
//   o.place(q, u, v) -> [x, y, z] on the face, o.out(q, u, v) -> its way out: for a wall that journey-rock.js does not know; o.taught: how often each hint is said (3).
const lavaRules=(()=>{
  const {min,max,hypot,abs,sin,cos,exp,sqrt,floor,ceil,round,PI}=Math;
  const ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k;
  // What the level editor may set: [least, most, first].
  const NUMBERS={
    river:{wide:[.8,6,2.2],long:[2,50,12],thick:[.08,.5,.24],fast:[.05,.6,.20],arms:[0,3,0]},
    wave:{wide:[1.4,5,2.6],long:[4,30,12],thick:[.1,.5,.30],every:[9,40,17],run:[1.5,8,3.4]},
    tongue:{wide:[.9,2,1.25],long:[2,14,8],above:[.8,8,3.6],every:[6,30,11]},
    air:{wide:[2,6,3.2],high:[2,8,4],jump:[5,16,11]},
    fall:{wide:[1.6,4.5,2.6],above:[2,12,5],drop:[4,12,7]}};
  const first=e=>{const o={thick:.24,fast:.2,...e};for(const [k,v] of Object.entries(NUMBERS[e.form]||{}))if(e[k]===undefined)o[k]=v[2];if(o.form==='fall'){o.long=o.above+o.drop+3;o.thick=e.thick||.34;o.fast=e.fast||.55;}if(o.form==='tongue'){o.down=o.long;o.long=o.above+o.down+1.4;}return o;};

  // ---------- its course over the rock ----------
  // course(F, e, p0, out): F(x, y, z): metres to the rock; e: {wide, long, thick, fast}; p0: where it comes out, out: the way out of the rock there. A generator: it works a little at a time; in the end it gives
  //   C: {n: rows, DS: metres from one to the next, c, t, o, a: each row's middle, way down, way out of the rock, way aside (x, y, z one after the other), W: half as wide, Y: how far its crust has come there (m, more where it runs fast), ends: 'long' | 'air' (the rock goes back under it: it falls), lava: {cols, P, N, T, A, B}, skin: {cols, P, N, Q}: for the look}.
  const DS=.12,COLS=19,SK=.17;
  function* course(F,e,p0,out,o={}){
    const grad=(p,h)=>unit([F(p[0]+h,p[1],p[2])-F(p[0]-h,p[1],p[2]),F(p[0],p[1]+h,p[2])-F(p[0],p[1]-h,p[2]),F(p[0],p[1],p[2]+h)-F(p[0],p[1],p[2]-h)]);
    // Onto the rock first.
    let p=add(p0,out,1.2);for(let i=0;i<40;i++){const d=F(...p);if(d<.01)break;p=add(p,out,-max(.01,d*.7));}
    const most=max(6,round(e.long/DS)+1),L=[];let n=unit(out),t=[0,-1,0],ends='long',air=0,stub=0,land=-1;/* land: a fall that met no floor but the steep rock: from there on it runs down it as a thin trickle, and cools */const TRAIL=o.trail??4.6;const sway=(p0[0]*1.3+p0[1]*.7)%6.28;// (It winds a little, as all that is thick.)
    // (A floor: there is room on it for a pool; a mere nub of the steep rock is none: there it goes on down as a trickle.)
    const roomy=p=>{let n=0;for(let i=0;i<8;i++){const X=p[0]+sin(i*PI/4)*.6,Z=p[2]+cos(i*PI/4)*.6;let y=p[1]+.5;if(F(X,y,Z)<.02)continue;while(y>p[1]-.5){const d=F(X,y,Z);if(d<.02){n++;break;}y-=max(.02,d*.8);}}return n>=3;};
    for(let j=0;j<most||o.flat&&j<420&&(air||land>=0);j++){
      if(land>=0&&!air&&(j-land)*DS>TRAIL)break;
      // Over an edge it falls: a thick thread, until there is rock again.
      if(air){const d=F(...p);t=unit(add(t,[0,-1,0],.3));L.push({p,n,t,steep:1,air});p=add(p,t,DS);air+=DS;if(F(...p)<.06){const far=air;air=0;if(o.flat){if(grad(add(p,[0,1,0],.10),.16)[1]>.52&&roomy(p)){ends='pool';break;}land=j;n=grad(add(p,n,.2),.3);p=add(p,n,.10);}if(o.stout)ends='foot';continue;}if(air>(o.fall??7)){ends='air';break;}if(j%8===7)yield;continue;}
      // (A tongue stands where it has landed: it runs no farther.)
      if(ends==='foot'&&++stub>5)break;
      // (Smooth: it is thick, and fills what is small.)
      const g=grad(add(p,n,.22),.34);n=unit(add(n,g,.45));let w=add([0,-1,0],n,n[1]);const steep=len(w);
      // (On a level place it goes on outwards.)
      if(steep<.25){const h=unit([n[0]*.3+out[0],0,n[2]*.3+out[2]]);w=add(w,add(h,n,-dot(h,n)),.5);}
      {const a=cross(n,unit(w));w=add(unit(w),a,o.side?o.side*(j*DS<2.6?.95-.25*j*DS:.3*sin(j*DS*.5)):(o.wind??.30)*sin(j*DS*.50+sway)*min(1,j*DS/3));}
      t=unit(add(t,w,.42));t=unit(add(t,n,-dot(t,n)*.9));L.push({p,n,t,steep,air:0,land:land>=0?(j-land)*DS:-1});/* (the trickle comes to a floor: there it stands) */if(land>=0&&(j-land)*DS>.5&&g[1]>.70&&roomy(p)){ends='pool';break;}
      p=add(p,t,DS);const d=F(...p);if(d<0)p=add(p,n,min(.2,-d));else if(d>.10)p=add(p,n,-min(.06,(d-.10)*.5));
      if(t[1]<-.3&&(F(...p)>.42||g[1]<-.42&&n[1]<-.12))/* (the rock goes back under it, or hangs over) */{air=DS;n=unit([n[0],max(0,n[1])*.3,n[2]]);}if(j%8===7)yield;
    }
    const N=L.length,C={n:N,DS,e,ends,flat:o.flat||0,long:(N-1)*DS,c:new Float32Array(N*3),t:new Float32Array(N*3),o:new Float32Array(N*3),a:new Float32Array(N*3),W:new Float32Array(N),Y:new Float32Array(N),bend:new Float32Array(N),air:new Float32Array(N),lands:new Float32Array(N)},seed=(p0[0]*3.1+p0[1]*1.7)%7;
    const soft=(k,r)=>(j)=>{const s=[0,0,0];let w=0;for(let i=-r;i<=r;i++){const q=L[max(0,min(N-1,j+i))][k],f=r+1-abs(i);for(let c=0;c<3;c++)s[c]+=q[c]*f;w+=f;}return s.map(v=>v/w);},sp=soft('p',4),sn=soft('n',5);
    const M=[];for(let j=0;j<N;j++)M.push({p:sp(j),n:unit(sn(j))});
    for(let j=0;j<N;j++){const q=M[j],t=unit(add(M[min(N-1,j+1)].p,M[max(0,j-1)].p,-1)),n=unit(add(q.n,t,-dot(q.n,t))),a=cross(n,t),s=j*DS;
      C.c.set(q.p,j*3);C.t.set(t,j*3);C.o.set(n,j*3);C.a.set(a,j*3);
      // (Falling it draws together; where it lands it lies broad.)
      C.air[j]=L[j].air;if(j===N-1)C.cold=ends==='air'&&o.flat?[C.long-3.4,C.long+2.2]:ends==='air'||ends==='pool'||o.stout?[1e5,1e6]:land>=0?[land*DS+.5,C.long*.98]:[C.long*(1-(o.cold??.42)),C.long*.93];let free=0,lands=0;for(let b=-7;b<=7;b++){const q=L[max(0,min(N-1,j+b))];if(q.air)free+=1/15;}for(let b=1;b<12;b++)if(j>=b&&L[j-b].air&&!L[j].air)lands=max(lands,1-b/12);
      /* (on steep rock it does not spread as on a floor: only its middle goes on, as a thin trickle; its sides have frayed out before: miss) */if(L[j].land>=0)lands*=.35;const thin=(L[j].land>=0?mix(.50,.38,ease(0,2.2,L[j].land)):1)*mix(1,o.flat?.90:o.stout?.95:.46,ease(.15,.95,free)*ease(0,1.6,.4+L[j].air))*(1+(L[j].land>=0?0:.45)*lands),mouth=thin*mix(o.mouth??.3,1,ease(0,1.8,s)),toe=ends==='long'&&(!o.open||land>=0)?sqrt(max(.02,1-ease(C.long-1.5,C.long,s)**2)):1;C.W[j]=e.wide/2*mouth*toe*(1+.13*sin(s*.95+seed)+.07*sin(s*2.3+seed*2));
      C.lands[j]=lands;C.Y[j]=j?C.Y[j-1]+DS/(.45+.55*max(0,-t[1])+min(1.1,L[j].air*.5)):0;}
    // tail: from where to where its falling end frays out into strands and drops, and is gone (m along it): only where nothing lies below.
    C.tail=ends==='air'&&o.flat?[max(C.long*.35,C.long-4.2),C.long]:[1e6,1e7];
    // miss: from where on, to its left and to its right (m from its middle), it misses the floor it falls on: there it frays out too.
    C.miss=[-1e3,1e3];C.foot=C.long;if(land>=0&&o.flat){C.foot=land*DS;const w=e.wide/2*.46;C.miss=[-w,w];}else if(ends==='pool'&&o.flat){const q=(N-1)*3,w=C.W[N-1]+.15;for(const s of [-1,1])for(let x=.1;x<w;x+=.1){const X=C.c[q]+C.a[q]*x*s,Z=C.c[q+2]+C.a[q+2]*x*s;let y=C.c[q+1]+.45;for(let i=0;i<40&&C.c[q+1]-y<.8;i++){const d=F(X,y,Z);if(d<.02)break;y-=max(.02,d*.8);}if(C.c[q+1]-y>=.8){C.miss[s<0?0:1]=s*(x-.05);break;}}}
    for(let j=1;j<N-1;j++){const a=[C.t[j*3+3]-C.t[j*3-3],C.t[j*3+4]-C.t[j*3-2],C.t[j*3+5]-C.t[j*3-1]];C.bend[j]=-dot(a,[C.o[j*3],C.o[j*3+1],C.o[j*3+2]])/(2*DS);}
    yield;
    // How high the rock itself stands in each place aside of the middle (m, along its way out): the lava lies in it, what is higher stands out of it.
    const far=max(...C.W)+(o.glow??2.3),half=ceil(far/SK),K=half*2+1,H=new Float32Array(N*K),at=(j,x,h)=>{const q=j*3;return [C.c[q]+C.a[q]*x+C.o[q]*h,C.c[q+1]+C.a[q+1]*x+C.o[q+1]*h,C.c[q+2]+C.a[q+2]*x+C.o[q+2]*h];};
    const ray=(j,x)=>{if(C.air[j]>.5)return -1.5;let h=1.3;for(let i=0;i<30;i++){const d=F(...at(j,x,h));if(d<.012)break;h-=max(.012,d*.8);if(h<-1.5)break;}return max(-1.5,h);};
    for(let j=0;j<N;j++){for(let i=0;i<K;i++)H[j*K+i]=ray(j,(i-half)*SK);if(j%2)yield;}
    // It fills the small hollows: the same, soft.
    let R=H.slice();for(let k=0;k<3;k++){const Q=new Float32Array(N*K);for(let j=0;j<N;j++)for(let i=0;i<K;i++){let s=0,w=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const jj=max(0,min(N-1,j+b)),ii=max(0,min(K-1,i+a)),f=1/(1+a*a+b*b);s+=max(-.35,min(.6,R[jj*K+ii]))*f;w+=f;}Q[j*K+i]=s/w;}R=Q;}
    yield;
    const pick=(G,j,x)=>{const u=max(0,min(K-1.001,x/SK+half)),i=floor(u),k=u-i;return G[j*K+i]*(1-k)+G[j*K+i+1]*k;};
    C.rise=(j,x)=>pick(R,j,x);C.rock=(j,x)=>pick(H,j,x);
    // The lava itself: P: where it lies with nothing on it, N: its way out, T: its way down, A: aside (m), along (m), how far its crust has come, how thick it is over the rock; B: -1..1 over its width, bend, half its width, how high its back stands there (0..1).
    // (Where it cools it lies thinner and thinner, and ends in the rock.)
    const cold=j=>1-.8*ease(C.cold[0],C.cold[1],j*DS);
    const V=N*COLS,A={cols:COLS,P:new Float32Array(V*3),N:new Float32Array(V*3),T:new Float32Array(V*3),O:new Float32Array(V*3),A:new Float32Array(V*4),B:new Float32Array(V*4)};
    for(let j=0;j<N;j++)for(let i=0;i<COLS;i++){const v=j*COLS+i,w=C.W[j],fr=ease(.05,.9,C.air[j]),g=(i/(COLS-1)*2-1)*1.06,a=(i/(COLS-1)*2-1)*PI,/* (falling it is round: its edges meet behind it) */u=mix(g,sin(a*.5)*.999*(abs(a)>PI*.5?1:1),fr),x=mix(u*w,sin(a)*w*(o.stout?lumps(j*DS,a):1),fr),prof=mix(abs(g)<1?(1-g*g)**.42*ease(-.3,1.2,j*DS)*cold(j):0,0,fr),lump=o.stout?lumps(j*DS,a):1,low=mix(-.16*ease(.72,1.06,abs(g)),cos(a)*w*lump*(o.flat?o.flat*(1+.25*sin(x*5.3+j*DS*.4)):o.stout?1:.82),fr),h=mix(C.rise(j,x),0,fr)+low;A.P.set(at(j,x,h),v*3);A.T.set([C.t[j*3],C.t[j*3+1],C.t[j*3+2]],v*3);A.O.set([C.o[j*3],C.o[j*3+1],C.o[j*3+2]],v*3);A.A.set([x,j*DS,C.Y[j],C.air[j]||-C.lands[j]],v*4);A.B.set([u,C.bend[j],w,prof],v*4);}
    for(let j=0;j<N;j++)for(let i=0;i<COLS;i++){const f=(j,i)=>{const v=j*COLS+i,h=e.thick*A.B[v*4+3];return [A.P[v*3]+A.O[v*3]*h,A.P[v*3+1]+A.O[v*3+1]*h,A.P[v*3+2]+A.O[v*3+2]*h];},a=add(f(j,min(COLS-1,i+1)),f(j,max(0,i-1)),-1),b=add(f(min(N-1,j+1),i),f(max(0,j-1),i),-1);A.N.set(unit(cross(b,a)),(j*COLS+i)*3);}
    C.lava=A;yield;
    // The rock round it, and how much of its light comes there. Q: aside (m), along (m), how far from its rim (m), how much light.
    const S={cols:K,P:new Float32Array(N*K*3),N:new Float32Array(N*K*3),Q:new Float32Array(N*K*4)};
    for(let j=0;j<N;j++){for(let i=0;i<K;i++){const v=j*K+i,x=(i-half)*SK,h=H[v],P=at(j,x,h),g=h>-1.45?grad(P,.07):[0,0,0];S.P.set(P,v*3);S.N.set(g,v*3);let E=0;
        if(h>-1.45)for(let b=-27;b<=27;b+=3){const jj=j+b;if(jj<0||jj>=N)continue;for(const u of [-.66,0,.66]){const w=C.W[jj],l=at(jj,u*w,C.rise(jj,u*w)+e.thick),d=add(l,P,-1),r=len(d)+.02,f=max(0,dot(g,d)/r)*.9+.10,k=max(.12,-dot(d,[C.o[jj*3],C.o[jj*3+1],C.o[jj*3+2]])/r);E+=f*k*(w*.66*3*DS)/(PI*(r*r+.05));}}
        let leap=0;for(const [b,a] of [[0,-1],[0,1],[-1,0],[1,0],[0,-2],[0,2]]){const k=H[max(0,min(N-1,j+b))*K+max(0,min(K-1,i+a))];leap=max(leap,abs(k-h)/(hypot(a,b)));}
        S.Q.set([x,j*DS,abs(x)-C.W[j],min(4,E)*(1-ease(half-4,half,abs(i-half)))*(1-ease(.34,.75,leap))*ease(0,6,j)*(h>-1.3?1:0)*(1-ease(-.7,-.05,(j=>{let f=-9;for(let b=0;b<=6;b++)if(j+b<N&&C.air[j+b]){f=-b*DS;break;}return f;})(j)))],v*4);}yield;}
    C.skin=S;C.at=at;yield;if(!o.armed)C.mouth=mouth(F,C,e.wide*.50+.25);return C;
  }
  // The pillows of a tongue: how thick it is there, as a share of its half width. s: along it (m), a: round it (0: in front).
  const lumps=(s,a)=>.98+.15*sin(s*2.05+1.9*sin(s*.77)+.5*sin(a))+.07*sin(s*5.1+1.4*sin(a+1)+2*sin(s*1.3))+.10*sin(2*a+s*.45)+.055*sin(5*a-s*.9+1.5*sin(s*1.1));
  // mouth(F, C, w): the rock round the crack it comes out of: a net of cols x rows places. Q: aside, up (m from its middle).
  function mouth(F,C,w){
    const cols=27,rows=19,sx=(w+.75)/13,sy=.95/9,P=new Float32Array(cols*rows*3),Q=new Float32Array(cols*rows*2),N=new Float32Array(cols*rows*3),j=0,at=(x,y,h)=>[0,1,2].map(c=>C.c[c]+C.a[c]*x-C.t[c]*y+C.o[c]*h);
    for(let b=0;b<rows;b++)for(let a=0;a<cols;a++){const x=(a-13)*sx,y=(b-9)*sy,v=b*cols+a;let h=1;for(let i=0;i<26;i++){const d=F(...at(x,y,h));if(d<.01)break;h-=max(.01,d*.8);if(h<-1.2)break;}P.set(at(x,y,max(-1.2,h)+.012),v*3);Q.set([x,y],v*2);N.set([C.o[0],C.o[1],C.o[2]],v*3);}
    return {cols,rows,P,Q,N,w};
  }
  // drops(high, e): what a fall would do there, told from his face alone: high(u, v): how far out it is. {free: so far it falls free (m; its whole way, if nothing is below), floor: it lands on a floor}. (Its own brink and hollow: lava.bumps.)
  // HOLLOW: the hollow behind a fall: so high that a whole person who hangs there by both picks has air before them from head to foot (tool/behind.js): down: its middle under the brink, high and wide (more than the half curtain): how far it goes, deep; nose: how far the brink stands out (m).
  const HOLLOW={nose:1.3,down:2.5,wide:2.4,high:2.3,deep:2.6,room:4.6};/* room: so far it has to fall for somebody to hang behind it (m) */
  function drops(high,e){const y=e.v-e.above,K=HOLLOW,lip=max(high(e.u,y),high(e.u,y+.5))+K.nose-.15,w=d=>high(e.u,y-d)-(d<K.down+K.high*2.6?K.deep*exp(-(((K.down-d)/K.high)**2)):0);for(let d=.9;d<=e.drop*1.7;d+=.15)if(w(d)>lip-.5)return {free:d,floor:high(e.u,y-d)-high(e.u,y-d+.45)>.55};return {free:e.drop*1.7,floor:false,none:true};}
  // low(high, e, was): true: it comes down so near under its brink that nobody can hang behind it: then no hollow is cut there (e.low, kept on the map). was: where it stood until now, whose own brink and hollow are still in the rock that is asked.
  function low(high,e,was){const K=HOLLOW,g=(a,b)=>{const q=a*a+b*b;return q<7?exp(-q):0;},y=was&&was.v-was.above,w=was&&was.wide/2,bare=was?(u,v)=>high(u,v)-K.nose*g((u-was.u)/(w+.5),(v-y-.55)/.75)+(was.low?0:K.deep*g((u-was.u)/(w+K.wide),(v-y+K.down)/K.high)):high;return drops(bare,e).free<K.room;}
  // behind(high, e): is there room for a whole person who hangs behind it (HANDS m from their hands to their feet), on the way from one side to the other? The most room there is at the best height (m from body to lava; under .30 it burns), told from his face alone, with the brink and the hollow it will have.
  const HANDS=1.95,BODY=.55;
  function behind(high,e,shut=()=>-9){/* shut: more than 0: iron: no hollow is cut into it */const K=HOLLOW,y=e.v-e.above,w=e.wide/2,g=(a,b)=>{const q=a*a+b*b;return q<7?exp(-q):0;},face=(x,d)=>high(e.u+x,y-d)+(shut(e.u+x,y-d)>0?0:K.nose*g(x/(w+.5),(d+.55)/.75)-K.deep*g(x/(w+K.wide),(K.down-d)/K.high));
    // (As the course goes: it clings to the brink, draws in under it a little, and falls where the rock goes back faster.)
    let o=face(0,-1.4),from=-1;for(let d=-1.4;d<2.5;d+=.08){const f=face(0,d),lean=1/hypot(1,(face(0,d+.1)-face(0,d-.1))/.2);if(o<f+.02)o=f+.02;else if((o-f)*lean>.10)o-=min(.04,((o-f)*lean-.10)*.33);if((o-f)*lean>.42){from=d;break;}}
    if(from<-.9)return 0;for(let d=from+.5;d<4.2;d+=.15)if(face(0,d)>o-.05)return 0;
    let best=0;for(let hands=max(1.2,from+.9);hands<=2.7;hands+=.3){let least=9;for(let x=-2.7;x<=2.71;x+=.45){let r=-1e9;for(let h=0;h<=HANDS;h+=.28)r=max(r,face(x,hands+h));least=min(least,hypot(max(0,abs(x)-w*.95),max(0,o-r-BODY-w*.24-.05)));}best=max(best,least);}return best;}
  const all=g=>{for(;;){const q=g.next();if(q.done)return q.value;}};
  // near(C, x, y, z): the nearest place of its course: {j: row, s: how far along (m), x: aside (m), h: over the rock's soft face (m)}, or null: farther than `most` away.
  function near(C,x,y,z,most=3){
    let b=-1,d=most*most;const c=C.c;for(let j=0;j<C.n;j+=3){const q=j*3,e=(c[q]-x)**2+(c[q+1]-y)**2+(c[q+2]-z)**2;if(e<d){d=e;b=j;}}if(b<0)return null;
    for(let j=max(0,b-2);j<=min(C.n-1,b+2);j++){const q=j*3,e=(c[q]-x)**2+(c[q+1]-y)**2+(c[q+2]-z)**2;if(e<d){d=e;b=j;}}
    const q=b*3,v=[x-c[q],y-c[q+1],z-c[q+2]],u=dot(v,[C.a[q],C.a[q+1],C.a[q+2]]);return {j:b,s:b*C.DS+dot(v,[C.t[q],C.t[q+1],C.t[q+2]]),x:u,h:dot(v,[C.o[q],C.o[q+1],C.o[q+2]])-C.rise(b,u)};
  }

  // ---------- A: the wave ----------
  // warn: so long before it one hears it, and the crack above grows bright; fast: so fast its head runs (m/s); run: so long it runs in each place; cool: so long its crust cannot be held then (s).
  const WAVE={warn:3.0,fast:3.1,cool:3.4,low:.20};
  // a: since its head came by there (s). hot: 1: it runs .. 0: black, it holds; high: how high it stands.
  const waveHot=(e,a)=>a<0?0:a<e.run?1:max(0,1-(a-e.run)/WAVE.cool),waveHigh=(e,a)=>a<0?WAVE.low:a<e.run?sqrt(min(1,.02+a*WAVE.fast/.9))*(1+.30*exp(-a*1.5)):mix(1,WAVE.low,ease(0,2.6,a-e.run));
  // wave(e) -> {S: {t: since its head left the crack (s; less than 0: so long until it does), n: how many}, step(dt), a(s): since its head came by, so far along; hot(s), high(s), glow: how bright the crack is (0..1), safe(s): so long one can still be there (s)}.
  function wave(e,t0){
    const S={t:t0??-WAVE.warn-1.2,n:0},W={S,e,step(dt){S.t+=dt;if(S.t>=e.every-WAVE.warn-.001){S.t-=e.every;S.n++;}},
      a:s=>{const a=S.t-s/WAVE.fast;return a<0&&S.n?a+e.every:a;},hot:s=>waveHot(e,W.a(s)),high:s=>waveHigh(e,W.a(s)),
      // (Behind a head that has gone by, the next one is all there is to fear.)
      safe:s=>{const a=S.t-s/WAVE.fast;return a<0?-a:a<e.run+WAVE.cool?0:e.every-a;},get glow(){return S.t<0?ease(-WAVE.warn,-.2,S.t):S.t<e.run?1:max(.06,1-ease(0,WAVE.cool+2,S.t-e.run));},get roar(){return S.t<0?ease(-WAVE.warn,-.3,S.t)*.7:S.t<e.run+1?1:max(0,1-(S.t-e.run-1)/2);}};
    return W;
  }

  // ---------- B: new rock ----------
  // Out of its crack it runs to the edge and over it, hangs down, cools: a tongue of black rock. By itself it grows in pushes, PUSHES of them; who shoots the plug of old crust out of its crack has all of it at once.
  // FAST: how fast new lava runs down what is there (m/s), GROW: how fast the tongue grows (m/s), SHOT: .. after a shot; HOT: so long it stays hot in each place, COOL: until it holds (s); LOOSE: so long it stands when nobody is near, if it is to come down again (e.again: s).
  const TONGUE={PUSHES:3,FAST:3.4,GROW:1.15,SHOT:2.6,HOT:.7,COOL:3.2,WARN:2.4,K:24,STUB:.35};
  // tongue(e, C) -> {S: {t, grown: so far down it reaches (m along its course), runs: how far the new lava has come, or -1, full, fell}, step(dt, near: is somebody at it), shoot(), hot(s), size(s): 0..1 how thick it is there, born: when the lava last came by: for the shader, plug: is the old crust in its crack}.
  function tongue(e,C){
    const Q=TONGUE,lip=max(0,C.air.findIndex(v=>v>0))*DS,end=C.long,stub=min(end,lip+Q.STUB),push=(end-stub)/Q.PUSHES,born=new Float32Array(Q.K).fill(-1e3),S={t:0,grown:stub,lip,end,runs:-1,to:0,wait:2.5,full:false,since:0,fell:-1,shot:false,plug:true,pushes:0,told:''},T={S,born,e,C};
    const at=s=>{const k=max(0,min(Q.K-1.001,s/end*(Q.K-1))),i=floor(k);return mix(born[i],born[i+1],k-i);};
    T.hot=s=>{const a=S.t-at(s);return a<Q.HOT?(a<0?0:1):max(0,1-(a-Q.HOT)/Q.COOL);};T.size=s=>s>=S.grown?0:sqrt(min(1,(S.grown-s)/.55));
    const go=all=>{S.runs=0;S.to=all?end:min(end,S.grown+push);S.shot=all;S.pushes++;S.told=all?'burst':'push';};
    T.shoot=()=>{if(!S.plug||S.fell>=0)return false;S.plug=false;if(!S.full)go(true);return true;};
    // (glow: how bright its crack is; roar: how loud it is.)
    T.step=(dt,near)=>{S.t+=dt;S.told='';
      if(S.fell>=0){S.fell+=dt;if(S.fell>2.6){S.fell=-1;S.grown=stub;S.full=false;S.plug=true;S.wait=3.5;S.pushes=0;born.fill(-1e3);}return;}
      if(S.runs>=0){const was=S.runs,v=was<S.grown-.01?Q.FAST:S.shot?Q.SHOT:Q.GROW;S.runs=min(S.to,was+v*dt);if(S.runs>S.grown)S.grown=S.runs;for(let i=0;i<Q.K;i++){const s=i*end/(Q.K-1);if(s>=was-.001&&s<=S.runs+.001||s>S.grown)born[i]=S.t;}
        if(S.runs>=S.to){S.runs=-1;S.wait=e.every;if(S.grown>=end-.01){S.full=true;S.since=0;S.told='full';}}}
      else if(!S.full){if((S.wait-=dt)<=0)go(false);}
      else if(e.again){S.since=near?0:S.since+dt;if(S.since>e.again){S.fell=0;S.told='breaks';}}};
    Object.defineProperty(T,'glow',{get:()=>S.fell>=0?.1:S.runs>=0?1:S.full?.14:.16+.84*ease(Q.WARN,.2,S.wait)});Object.defineProperty(T,'roar',{get:()=>S.runs>=0?1:S.full||S.fell>=0?0:ease(Q.WARN,.3,S.wait)*.7});
    return T;
  }

  // ---------- C: hot air ----------
  // As his step throws who stands on him: a little one, or with Space a high one (e.high, e.jump: m). It pushes for PUSH s, from so far over the pool (UP, m); a jump counts from EARLY s before until LATE s after.
  const AIR={UP:1.9,PUSH:.20,EARLY:.35,LATE:.30,G:20.5};
  // air(e) -> {S, step(dt, q: {r: how far from its middle, y: how high over the pool, vy, free: in the air, space: is the key down, pressed: s since it was}) -> null, or how fast he goes up now (m/s)}.
  function air(e){
    const S={on:false,t:0,to:0,big:false,n:0,last:9,y0:0},R0=e.wide/2+.15;
    return {S,e,R:R0,step(dt,q){S.last+=dt;S.told='';
      if(S.on){S.t+=dt;if(!q.free){S.on=false;return null;}
        if(!S.big&&S.t<AIR.LATE&&(q.space||q.pressed<AIR.EARLY)){S.big=true;S.left=AIR.PUSH*.6;S.told='big';}
        if(S.left>0){const k=min(1,dt/S.left);S.left-=dt;return q.vy+(sqrt(2*AIR.G*max(.05,(S.big?e.jump:e.high)-q.y))-q.vy)*k;}
        if(S.t>AIR.LATE){S.on=false;S.last=0;}return null;}
      if(q.free&&q.r<R0&&q.y<AIR.UP&&q.y>-1.5&&q.vy<3&&S.last>.2){S.on=true;S.t=0;S.left=AIR.PUSH;S.n++;S.big=q.space||q.pressed<AIR.EARLY;S.told=S.big?'big':'throw';return q.vy;}
      return null;}};
  }

  // pool(F, e, O): a pool: O: its middle, on its face; a round net of places, with how deep the rock lies under each (m; less than 0: it stands out of it).
  // (e.drape: what a fall lands in: it lies on the floor that is there, as far as that goes: to where the rock rises out of it or breaks off; there its edge is round and low, and a lip of it hangs over. R: how far it reaches, to each side.)
  function pool(F,e,O){
    const rings=14,round_=44,r=e.wide/2+.55,n=(rings+1)*round_,P=new Float32Array(n*3),Q=new Float32Array(n*3);
    if(e.drape){
      const floor=(X,Z,y,up,down)=>{let h=y+up;if(F(X,h,Z)<.02)return Infinity;for(let i=0;i<60&&y-h<down;i++){const d=F(X,h,Z);if(d<.015)return h;h-=max(.012,d*.8);}return -Infinity;}/* (rock: up; nothing: down) */,y0=floor(O[0],O[2],O[1]+.1,.5,1.6),base=Number.isFinite(y0)?y0:O[1]-.35,top=min(O[1],base+.34),R=new Float32Array(round_),EDGE=new Uint8Array(round_),H=Array.from({length:round_},()=>[base]),ST=.08;
      for(let i=0;i<round_;i++){const a=i/round_*2*PI,x=sin(a),z=cos(a),l=H[i];let h=base;for(let k=1;k*ST<=r;k++){const f=floor(O[0]+x*k*ST,O[2]+z*k*ST,h,.30,.34);if(f<h-.09||f<base-.35){/* (steep: the edge of its ledge; it is no cloth that hangs down there) */EDGE[i]=1;break;}if(f>top+.04)break;h=f;l.push(h);R[i]=k*ST;}}
      // (No tongues of one ray: its outline is soft.)
      for(let k=0;k<2;k++)for(let m=0;m<round_*2;m++){const i=m%round_,j=(i+1)%round_;R[j]=min(R[j],R[i]+.17);const a=round_-1-i,b=(a-1+round_)%round_;R[b]=min(R[b],R[a]+.17);}
      let mean=0;for(const v of R)mean+=max(.12,v)/round_;
      for(let j=0;j<=rings;j++)for(let i=0;i<round_;i++){const a=i/round_*2*PI,k=(j/rings)**.8,f=k*max(.12,R[i]),v=(j*round_+i)*3,l=H[i],m=min(l.length-1,f/ST),b=Math.floor(m),h=l[b]+((l[min(l.length-1,b+1)]-l[b])*(m-b)),lip=j===rings&&EDGE[i]&&R[i]>=(l.length-1)*ST-.01,x=sin(a)*(f+(lip?.07:0)),z=cos(a)*(f+(lip?.07:0)),thick=max(.05,min(.34,top-h+.05))*sqrt(max(0,1-k**7)),y=lip?h-.10-.22*(.5+.5*sin(i*2.4)*sin(i*.9+1)):h+.015+thick;P.set([O[0]+x,y,O[2]+z],v);Q.set([x,z,max(-.1,min(1,lip?.30:(1-k)*1.1+.10))],v);}
      return {pool:true,O:[O[0],top,O[2]],r:min(e.wide/2,mean),R,rings,round:round_,P,Q,e};}
    for(let j=0;j<=rings;j++)for(let i=0;i<round_;i++){const a=i/round_*2*PI,k=(j/rings)**.8*r,x=k*sin(a),z=k*cos(a),v=(j*round_+i)*3;let y=O[1],X=O[0]+x,Z=O[2]+z,deep=max(-1,min(1,F(X,y+.02,Z)));P.set([X,y,Z],v);Q.set([X-O[0],Z-O[2],deep],v);}
    return {pool:true,O,r:e.wide/2,rings,round:round_,P,Q,e};
  }

  // ---------- what it does ----------
  // AHEAD: so long before a wave is there one feels it (s); HOT: from here on it burns; NEAR: so far off one feels it (m); COST: energy a second for who touches it; SLIP: so fast the pick slides in it (m/s), OUT: so long it holds (s).
  const BURN={AHEAD:1.7,HOT:.10,NEAR:1.5,COST:38,SLIP:.55,OUT:.85};
  return {HOLLOW,behind,low,NUMBERS,WAVE,BURN,TONGUE,AIR,DS,COLS,first,drops,course,mouth,lumps,all,near,wave,waveHot,waveHigh,tongue,air,pool,ease,add,dot,cross,len,unit,mix};
})();

// ---------- into a level ----------
function lava(level,list,o={}){
  const R=lavaRules,S=level.lava=level.lava||{list:[],o,play:null,hung:false},wall=S.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];S.list.push(...list);S.o=o;
  // Nothing grows where it runs.
  if(level.walls){const all=list.map(e=>[wall(e),R.first(e)]);for(const [q,e] of all)for(let y=-1;y<(e.long||3);y+=1.2)for(let x=-e.wide/2-.6;x<=e.wide/2+.7;x+=.9)(q.beds=q.beds||[]).push([e.u+x,e.v-y,1.1]);
    const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,e] of all)if(q.part===part&&y<e.v+1.5&&y>e.v-(e.long||3)-1&&Math.abs(x*q.s[0]+z*q.s[1]-e.u)<e.wide/2+1.6)return true;return bare?bare(part,x,y,z,...a):0;};}
  S.solid=S.solid||[];S.solids=S.solids||new Set();
  // Tongues are rock: what stands and climbs feels them (one solid for each part of him that has one).
  const parts=[...new Set(list.filter(e=>e.form==='tongue').map(e=>{const q=wall(e);return q?q.part:null;}))].filter(k=>!S.solids.has(k)),shoots=parts.length&&!S.solids.size;for(const k of parts)S.solids.add(k);if(parts.length&&typeof levelSolid!=='undefined')S.solid.push(levelSolid(level,parts.map(part=>({part,F:(x,y,z,most)=>S.play?S.play.solid(part,x,y,z,most):most,kind:'stone',edge:true}))));
  // The plug of old crust: one shoots it.
  if(shoots){const other=level.foes,none={rayHit:()=>null,shoot:()=>false};level.foes={...(other||none),rayHit(a,d){let b=(other||none).rayHit(a,d);if(S.play)for(const f of S.play.flows){const t=S.play.plug(f,a,d);if(t!==null&&t<(b?b.dist:Infinity))b={dist:t,foe:f,lava:f,shut:true};}return b;},shoot(h,how){return h.lava?S.play.shot(h.lava,how):(other||none).shoot(h,how);}};}
  if(S.hung)return level;S.hung=true;
  const demo=level.demo;level.demo=(scene,p,fight)=>{const r=lavaPlay(scene,p,fight,level,S.o,demo(scene,p,fight));for(const q of S.solid)q.attach();return r;};
  // warm(eye) -> 0..1: how much of its light falls on your hands (hand-light.js, as the camp fire's): of all that hangs here, also of the kinds under it (before). glow: [[x, y, z, how strong] ..], where its two lights are in this picture.
  S.glow=[];S.warm=c=>{let s=0;for(let q=S;q;q=q.before)for(const [x,y,z,k] of q.glow||[]){const d=Math.hypot(x-c.x,y-c.y,z-c.z);s+=1.6*k/(1+d*d*.45)*(1-lavaRules.ease(5,9,d));}return Math.min(1,s);};
  S.set=l=>{S.list=l.slice();if(S.play)S.play.make();};return level;
}

// What of his rock is shaped for them: [u, v, half as wide, half as high, out (+) or in (-)], as giantBolts.bumps and waterfall.bumps: put them in before anything has asked for that wall. A fall: a nose it runs over, under it the hollow one goes through (not where it comes down too soon: low); a tongue: a nose it hangs from.
lava.bumps=list=>list.flatMap(raw=>{const form={'lava-fall':'fall','lava-rock':'tongue'}[raw.id]||raw.form;if(form!=='fall'&&form!=='tongue')return [];const e=lavaRules.first({...raw,form}),y=e.v-e.above,w=e.wide/2;
  return (form==='fall'?[[e.u,y+.55,w+.5,.75,lavaRules.HOLLOW.nose],...raw.low?[]:[[e.u,y-lavaRules.HOLLOW.down,w+lavaRules.HOLLOW.wide,lavaRules.HOLLOW.high,-lavaRules.HOLLOW.deep]]]:[[e.u,y+.50,w+.35,.70,1.15],[e.u,y-1.5,w+.9,1.25,-.75]]).map(b=>[...b,true]);/* (true: a flat wall of the level editor leaves it as it is) */});
// For the level editor (veteran-map.js: HANG): each of the four by itself.
const lavaHang=Object.fromEntries([['lava-wave','wave'],['lava-rock','tongue'],['lava-air','air'],['lava-fall','fall']].map(([id,form])=>[id,{here:()=>typeof lavaRules!=='undefined'&&typeof levelSolid!=='undefined',on(level,l){/* EDITOR: each kind is a layer of its own there, and is played by itself: in one and the same level.lava only the first kind of them ever ran. before: the one under it; tag: its own loops of sound */const before=level.lava;level.lava=null;lava(level,l.map(e=>({...e,form})));level.lava.before=before||null;level.lava.tag='-'+form;return level;}}]));

// To try it out on his back (?level=veteran&part=back&lava=1: the stream out of his wound; 2: and the four beside it). Without that word nothing of it is there. Before anything has asked for that wall: two of them shape its rock. Where: on open rock 7 m and more from his three ways and 8 m from a camp, where it lies on the rock and ends well (tool/seek.js looked for it, tool/onback.js measures it). The fall comes down on the first terrace: who crosses there goes behind it; the new rock leads from there up to the rib. [form, u, v from the middle of his back, its numbers]
lava.TRY=[[['river',-9,80,{wide:2.6,thick:.34,long:17,arms:2}]],[['fall',-1,46,{wide:2.2,above:3,drop:6}],['wave',-8,28,{wide:2.4,long:10}],['tongue',-8,46,{above:3.6,long:12}],['air',5,35,{}]]];
lava.asked=()=>{if(typeof location==='undefined'||typeof veteranPart==='undefined'||!veteranPart.back)return null;const m=/[?&]lava=([12])/.exec(location.search);if(!m)return null;const q=veteranPart.back[0],c=q.camps[0],l=lava.TRY.slice(0,+m[1]).flat().map(([form,u,v,o])=>({form,u:c.u+u,v:c.v+v,...o,wall:q.id})),was=q.hang;q.pits=[...q.pits||[],...lava.bumps(l)];q.hang=(level,w)=>{if(was)was(level,w);lava(level,l);};return l;};
lava.asked();

// ---------- in the game ----------
function lavaPlay(scene,p,fight,level,o,room){
  const R=lavaRules,B=R.BURN,S=level.lava,{min,max,hypot,exp,abs,sin,sqrt,floor,random}=Math,climb=room.climb,C=()=>climb.state,body=level.body||null,say=(k,...a)=>{if(k==='partLoop'&&S.tag)a[0]+=S.tag;if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]),L=levelLight(level),see=typeof lavaFlow!=='undefined';
  let flows=[],clock=0;
  // near: 0..1: how close the heat is; burn: 0..1: it burns him, as he sees it; now: the same in this very step; hot: how hot each pick is; touched, flung, thrown, back: how often.
  const api={near:0,burn:0,now:0,hot:[0,0],touched:0,flung:0,thrown:0,back:0,shots:0,flows,at:null};
  // ---------- each of the list ----------
  const fresh=(e,q,O,n,own={})=>({e,q,O,n,own,H:levelFrame(level,q?q.part:null),C:null,look:null,g:null,wave:e.form==='wave'?R.wave(e):null,tongue:null,air:e.form==='air'?R.air(e):null,pool:e.form==='air'||e.form==='pool',part:q?q.part:null,d:1e3});
  function make(){
    for(const f of flows)if(f.look)f.look.gone();flows.length=0;if(typeof lavaGlow!=='undefined')lavaGlow.put(S,[]);
    for(const raw of S.list){const e=R.first(raw),q=S.wall(e),n=outward(q,e.u,e.v);flows.push(fresh(e,q,R.add(place(q,e.u,e.v,e),n,e.fixed?e.out||0:0),n,{...e.own,...e.form==='tongue'?{stout:true,fall:e.down,mouth:.5,wind:.12}:e.form==='wave'?{mouth:.5,wind:.16}:e.form==='fall'?{flat:.24,fall:e.drop*1.7,mouth:.55,wind:.10,open:true}:{}}));}
    for(let i=0;i<flows.length;i++)if(flows[i].H.still)build(flows[i],1e9);
  }
  // Its course over the real rock, as soon as that is there: a little in each picture.
  function build(f,ms){
    if(f.look||f.ready)return true;const F=f.H.still?level.stone||f.H.F:f.H.F,down=f.pool?1:f.e.long;
    if(!f.g&&!f.C){if(!f.H.still&&(!f.H.on()||!f.H.made(f.O,2)||!f.H.made(R.add(f.O,[0,-1,0],down*.9),2)||!f.H.made(R.add(f.O,[0,-1,0],down*.45),2)))return false;
      // (A pool of its own lies on the ledge that is there, so far out from the rock.)
      if(f.air&&!f.e.fixed){const a=R.add(f.O,f.n,f.e.out??2.2);a[1]+=1.2;for(let i=0;i<60;i++){const d=F(...a);if(d<.02||f.O[1]-a[1]>3)break;a[1]-=max(.02,d*.8);}a[1]+=.10;f.O=a;f.e={...f.e,drape:true};}
      if(f.pool){f.C=R.pool(F,f.e,f.O);}else f.g=R.course(F,f.e,f.O,f.n,f.own);}
    const t=performance.now();while(f.g&&performance.now()-t<ms){const r=f.g.next();if(r.done){f.C=r.value;f.g=null;if(f.e.form==='tongue')f.tongue=R.tongue(f.e,f.C);
      // Its arms leave it where it runs, to one side and to the other.
      for(let k=0;k<(f.e.arms||0);k++){const c=f.C,j=Math.round(c.n*[.30,.52,.18][k]),x=(k%2?1:-1)*c.W[j]*.55;if(c.air[j])continue;const w=max(.7,f.e.wide*.40);flows.push(fresh({...f.e,form:'river',arms:0,wide:w,long:f.e.long*[.34,.26,.3][k],thick:f.e.thick*.7},f.q,c.at(j,x,c.rise(j,x)),[c.o[j*3],c.o[j*3+1],c.o[j*3+2]],{armed:true,mouth:.8,wind:.55,side:k%2?1:-1}));if(f.H.still)build(flows[flows.length-1],1e9);}}}
    if(f.C){f.ready=true;if(f.e.form==='fall'&&!f.lands)below(f,F);if(see)f.look=f.pool?lavaPool(scene,level,f,L):lavaFlow(scene,level,f,L);return true;}return false;
  }
  // What a fall lands in: a pool, round where it strikes; and out of it, where the rock falls away, it runs over and down, and cools.
  function below(f,F){
    f.lands=true;const c=f.C;if(c.ends!=='pool')return;const k=(c.n-1)*3,a=[c.a[k],0,c.a[k+2]],up=f.e.level??.35,O=[c.c[k],c.c[k+1]+up,c.c[k+2]],wide=f.e.pool||f.e.wide+1.9,ends=flows.length,P=fresh({form:'pool',wide,drape:true,u:f.e.u,v:O[1],hit:[a[0],a[2],f.e.wide*.42]},f.q,O,f.n);P.of=f;flows.push(P);
    // (Outwards first, then to both sides.)
    const n=[f.n[0],0,f.n[2]],high=(x,z)=>{let y=O[1]+.4;for(let i=0;i<40&&O[1]-y<2;i++){const d=F(x,y,z);if(d<.02)break;y-=max(.02,d*.8);}return y;};let out=null;
    for(const [s,b] of [[0,1],[.6,.8],[-.6,.8],[.95,.3],[-.95,.3]]){const w=[n[0]*b+a[0]*s,0,n[2]*b+a[2]*s];for(let r=wide*.35;r<wide/2+2.4;r+=.15){const y=high(O[0]+w[0]*r,O[2]+w[2]*r);if(y>O[1]+.10)break;if(y<O[1]-.7){out={w,p:[O[0]+w[0]*(r-.1),O[1]-.22,O[2]+w[2]*(r-.1)]};break;}}if(out)break;}
    if(out){const q=fresh({form:'river',u:f.e.u,v:out.p[1],wide:max(.9,f.e.wide*.5),long:f.e.over??6,thick:.2,fast:.3,arms:0},f.q,out.p,out.w,{armed:true,mouth:.9,wind:.3,cold:.6});q.of=f;flows.push(q);}
    if(f.H.still)for(let i=ends;i<flows.length;i++)build(flows[i],1e9);
  }
  // How hot it is there, now: s: along a course.
  const hotAt=(f,s)=>f.wave?f.wave.hot(s):f.tongue?s>f.tongue.S.grown||f.tongue.S.fell>=0?0:f.tongue.hot(s):1-R.ease(f.C.cold[0],f.C.cold[1],s);
  // touch(f, q): a place in its own metres -> {hot, d: how far to it (m), s} or null.
  function touch(f,q){
    if(f.pool){const x=q[0]-f.C.O[0],z=q[2]-f.C.O[2],r=hypot(x,z),y=q[1]-f.C.O[1],R=f.C.R?min(f.C.R[((Math.round(Math.atan2(x,z)/6.28318*f.C.round)%f.C.round)+f.C.round)%f.C.round],f.e.wide/2):f.C.r;return {hot:1,d:hypot(max(0,r-R),max(0,y,-y-.6)),s:0};}/* (who hangs under its ledge does not stand in it) */
    const n=R.near(f.C,q[0],q[1],q[2],3.2);if(!n)return null;const j=n.j,hot=hotAt(f,n.s);let d;
    if(f.C.air[j]){const k=j*3,x=q[0]-f.C.c[k],y=q[1]-f.C.c[k+1],z=q[2]-f.C.c[k+2];if(f.C.flat){const u=x*f.C.a[k]+z*f.C.a[k+2],h=x*f.C.o[k]+z*f.C.o[k+2];d=hypot(max(0,abs(u)-f.C.W[j]*1.05),max(0,abs(h)-f.C.W[j]*f.C.flat-.05),y*.3);}else d=max(0,hypot(x,y*.3,z)-f.C.W[j]*(f.tongue?f.tongue.size(n.s):1));}else{const high=f.wave?f.wave.high(n.s):1;/* (there is rock between it and who hangs under its brink: he does not burn through that) */d=hypot(max(0,abs(n.x)-f.C.W[j]*.96),max(0,n.h-f.C.e.thick*high,-n.h-.35));}
    return {hot,d,s:n.s,j};
  }
  // ---------- new rock: metres to it ----------
  api.solid=(part,x,y,z,most)=>{for(const f of flows){if(!f.tongue||f.part!==part||f.tongue.S.fell>=0)continue;const c=f.C,T=f.tongue,a=T.S.lip/R.DS|0,b=min(c.n-1,T.S.grown/R.DS|0);if(b<=a)continue;
      if(!f.box||f.boxed!==b){f.boxed=b;const l=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let j=a;j<=b;j++)for(let k=0;k<3;k++){l[k]=min(l[k],c.c[j*3+k]);l[k+3]=max(l[k+3],c.c[j*3+k]);}f.box=l;}
      const q=f.box,far=hypot(max(0,q[0]-x,x-q[3]),max(0,q[1]-y,y-q[4]),max(0,q[2]-z,z-q[5]))-f.e.wide*.75;if(far>=most)continue;if(far>.7){most=far;continue;}/* (never more than it is: who is not near needs no more) */
      let d=1e9,m=a;for(let j=a;j<=b;j+=2){const k=j*3,e=hypot(x-c.c[k],y-c.c[k+1],z-c.c[k+2]);if(e<d){d=e;m=j;}}
      let g=1e9;for(let j=max(a,m-5);j<=min(b,m+5);j++){const k=j*3,X=x-c.c[k],Y=y-c.c[k+1],Z=z-c.c[k+2],s=j*R.DS,w=c.W[j]*T.size(s);if(w<.02)continue;const u=X*c.a[k]+Y*c.a[k+1]+Z*c.a[k+2],h=X*c.o[k]+Y*c.o[k+1]+Z*c.o[k+2],v=X*c.t[k]+Y*c.t[k+1]+Z*c.t[k+2];const r=hypot(u,h)-w*R.lumps(s,Math.atan2(u,h))*(c.air[j]>.5?1:.5+c.air[j]),e=max(0,abs(v)-R.DS*.52);g=min(g,r>0||e>0?hypot(max(0,r),e):r);}
      most=min(most,g);}return most;};
  // ---------- the plug ----------
  const PLUG=.62;api.plugAt=f=>{const k=5*3,c=f.C;return [0,1,2].map(i=>c.c[k+i]+c.o[k+i]*.25);};
  api.plug=(f,a,d)=>{if(!f.tongue||!f.tongue.S.plug||f.tongue.S.full||f.tongue.S.fell>=0||!f.H.on())return null;const q=frameAt(f.H.to,a),w=frameWay(f.H.to,d),m=api.plugAt(f),v=[m[0]-q[0],m[1]-q[1],m[2]-q[2]],t=R.dot(v,w);if(t<0)return null;const e=hypot(v[0]-w[0]*t,v[1]-w[1]*t,v[2]-w[2]*t);return e<PLUG?t-sqrt(PLUG*PLUG-e*e):null;};
  api.shot=(f,how)=>{const a=frameAt(f.H.fro,api.plugAt(f));fight.spark(new THREE.Vector3(...a),'rock',18);if(how==='pick')return false;if(f.tongue.shoot()){api.shots++;heard('bursts',f,api.plugAt(f));const n=frameWay(f.H.fro,f.n);if(room.fx)for(let i=0;i<3;i++)room.fx.chips({x:a[0]+n[0]*.2,y:a[1],z:a[2]+n[2]*.2},{x:n[0],z:n[2]},12,{speed:3.2,life:1.5,size:.06,tint:[.05,.045,.045]});return true;}return false;};
  // ---------- each step ----------
  const held=[0,0];let pressed=9,sore=0,safe=null,flung=null;
  const sound=typeof lavaSounds!=='undefined'?lavaSounds(p,say):null,heard=(what,f,at,v=1)=>{if(sound)sound.once(what,frameAt(f.H.fro,at),v);};
  function step(dt){
    if(body&&body.S.wait)return;pressed+=dt;let near=0,burn=0,what=null;const s=C(),him=[p.x,p.y,p.z];
    for(const f of flows){
      if(!f.H.turn()){f.d=1e3;continue;}if(!f.C){continue;}
      const a=frameAt(f.H.to,[him[0],him[1]+1.1,him[2]]);
      if(f.wave){const was=f.wave.S.t;f.wave.step(dt);if(was<0&&f.wave.S.t>=0)heard('comes',f,f.O,1);}
      if(f.tongue){const T=f.tongue,q=f.C,m=[0,1,2].map(k=>q.c[(q.n>>1)*3+k]);f.close=hypot(a[0]-m[0],a[2]-m[2])<3.2||climb.active&&hypot(a[0]-m[0],a[1]-m[1],a[2]-m[2])<9;T.step(dt,f.close);if(T.S.told){const k=min(q.n-1,T.S.grown/R.DS|0)*3;if(T.S.told==='push'||T.S.told==='burst')heard('comes',f,f.O,.8);if(T.S.told==='breaks'){heard('breaks',f,m);}if(T.S.told==='full')heard('ticks',f,[q.c[k],q.c[k+1],q.c[k+2]]);}}
      const t=touch(f,a);f.d=t?t.d:1e3;
      if(t&&t.hot>B.HOT){const k=t.hot*(1-R.ease(.25,B.NEAR,t.d));if(k>near)near=k;}
      // (A wave is felt before it is there: its heat goes ahead of it.)
      if(t&&f.wave&&f.wave.S.n&&t.hot<=B.HOT){const k=(1-R.ease(.2,B.AHEAD,f.wave.safe(t.s)))*(1-R.ease(.25,B.NEAR,t.d));if(k>near)near=k;}
      // His body in it.
      if(!f.air)for(const y of f.pool?[.05]:[.25,.9,1.5]){const g=touch(f,frameAt(f.H.to,[him[0],him[1]+y,him[2]]));if(g&&g.hot>B.HOT&&g.d<.30){burn=max(burn,g.hot);what=f;}}
      else{const q=f.C,x=him[0],r=frameAt(f.H.to,him),n={r:hypot(r[0]-q.O[0],r[2]-q.O[2]),y:r[1]-q.O[1],vy:p.vy,free:!p.ground&&!climb.active,space:typeof game!=='undefined'&&!!game&&!!game.keys&&game.keys.has('Space'),pressed};f.q=f.q;f.airAt=n;}
    }
    // His picks in it: they glow, slide, and come out.
    s.hands.forEach((h,i)=>{let hot=0,f=null;if(h.st==='stuck')for(const e of flows){if(!e.C||!e.H.on())continue;const t=touch(e,frameAt(e.H.to,[h.at.x,h.at.y,h.at.z]));if(t&&t.hot>B.HOT&&t.d<.22&&t.hot>hot){hot=t.hot;f=e;}}
      if(hot){if(!held[i]){api.touched++;heard('sizzle',f,frameAt(f.H.to,[h.at.x,h.at.y,h.at.z]));}held[i]+=dt;burn=max(burn,hot);what=what||f;api.hot[i]=min(1,api.hot[i]+dt*3.5);
        const v=B.SLIP*dt*min(1,held[i]*3);h.at.y-=v;const F=f.H.still?level.rock||f.H.F:f.H.F,e=F(...frameAt(f.H.to,[h.at.x,h.at.y,h.at.z]));if(abs(e)<.2){h.at.x-=h.n.x*e;h.at.z-=h.n.z*e;}
        if(held[i]>B.OUT){climb.loosen(q=>q===h);held[i]=0;say('pickSlip');}}
      else{held[i]=0;api.hot[i]=max(0,api.hot[i]-dt*.45);}});
    api.now=burn;if(burn){const x=min(s.stam,B.COST*burn*dt);s.stam-=x;s.used+=x;if(room.shake)room.shake.k=max(room.shake.k,.35);
      if(s.stam<=1e-6&&climb.active){const n=what?frameWay(what.H.fro,what.n):[0,0,1];climb.fling({x:n[0]*3.2,y:1.2,z:n[2]*3.2});api.flung++;say('pickSlip');}}
    // On his feet, or in the air: he starts back from it, to where he stood last, out of a pool in a high leap. (Far from there: away from where it is hottest.)
    if(p.ground&&!burn&&near<.75){safe=[p.x,p.y,p.z];}
    sore-=dt;if(sore>.12&&!climb.active&&flung)/* (his own push is stronger than his legs) */{p.vx=flung[0];p.vz=flung[1];}
    if(burn&&!climb.active&&what&&!what.air&&sore<0){sore=.55;const c=what.C,q=frameAt(what.H.to,him),up=safe?max(0,safe[1]-p.y):0;let vx,vz,vy=what.pool?8:2.8;
      if(safe&&up<4.5&&hypot(safe[0]-p.x,safe[2]-p.z)<7){const x=safe[0]-p.x,z=safe[2]-p.z,d=hypot(x,z)||1;if(what.pool||up>.5)vy=max(vy,sqrt(2*20.5*(up+.9)));const T=(vy+sqrt(max(0,vy*vy-2*20.5*(safe[1]-p.y))))/20.5,k=what.pool||up>.5?min(8,d/T):max(3.5,min(5.5,d/T));vx=x/d*k;vz=z/d*k;}
      else{let v;if(what.pool)v=[q[0]-c.O[0],0,q[2]-c.O[2]];else{let b=0,d=1e9;for(let j=0;j<c.n;j+=3){const e=hypot(q[0]-c.c[j*3],q[1]+.9-c.c[j*3+1],q[2]-c.c[j*3+2]);if(e<d){d=e;b=j;}}v=[q[0]-c.c[b*3]+c.o[b*3],0,q[2]-c.c[b*3+2]+c.o[b*3+2]];}const l=hypot(v[0],v[2])||1,w=frameWay(what.H.fro,[v[0]/l,0,v[2]/l]);vx=w[0]*4.2;vz=w[2]*4.2;}
      p.vx=vx;p.vz=vz;p.vy=vy;flung=[vx,vz];p.ground=false;p.fling=p.ropeFling=true;p.sliding=p.skid=false;const x=min(s.stam,what.pool?25:12);s.stam-=x;s.used+=x;api.back++;heard('sizzle',what,what.pool?c.O:q);if(room.shake)room.shake.k=max(room.shake.k,1);}
    api.near+=(near-api.near)*(1-exp(-dt*(near>api.near?7:3)));api.burn+=((burn?1:0)-api.burn)*(1-exp(-dt*(burn?14:4)));
  }
  // (After the body's own free step.)
  function drag(dt){for(const f of flows)if(f.air&&f.C&&f.airAt&&f.H.on()){const n=f.airAt,r=frameAt(f.H.to,[p.x,p.y,p.z]);n.r=hypot(r[0]-f.C.O[0],r[2]-f.C.O[2]);n.y=r[1]-f.C.O[1];n.vy=p.vy;n.free=!p.ground&&!climb.active;const v=f.air.step(dt,n);if(f.air.S.told){api.thrown++;heard(f.air.S.told==='big'?'bigair':'air',f,f.C.O);if(room.shake)room.shake.k=max(room.shake.k,f.air.S.told==='big'?1.5:1);p.fling=p.ropeFling=true;p.sliding=p.skid=false;}if(v!==null){p.vy=v;p.ground=false;p.fling=p.ropeFling=true;if(n.y<.12)p.y+=.12-n.y;}}}
  // ---------- each picture ----------
  // Is it in sight: how far off its nearest place is (m), or -1. (A ball round all of it, with what flies up from it.)
  const view=typeof THREE!=='undefined'?{F:new THREE.Frustum(),M:new THREE.Matrix4(),S:new THREE.Sphere(),n:-1}:null;
  function sight(f,camera){
    if(!f.ball){const c=f.C;if(c.pool){const up=f.air?(f.e.jump||4)+1:2.5;f.ball={at:[c.O[0],c.O[1]+up/2,c.O[2]],r:Math.hypot(c.r+.6,up/2)};}else{const l=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let j=0;j<c.n;j++)for(let k=0;k<3;k++){const v=c.c[j*3+k];l[k]=min(l[k],v);l[k+3]=max(l[k+3],v);}f.ball={at:[0,1,2].map(k=>(l[k]+l[k+3])/2),r:hypot(l[3]-l[0],l[4]-l[1],l[5]-l[2])/2+f.e.wide/2+2.6};}}
    const q=frameAt(f.H.fro,f.ball.at);view.S.center.set(...q);view.S.radius=f.ball.r;if(!view.F.intersectsSphere(view.S))return -1;return max(0,hypot(q[0]-camera.position.x,q[1]-camera.position.y,q[2]-camera.position.z)-f.ball.r);
  }
  // Two lights for all of it: each goes along the lava beside you, where it is nearest: so they light the rock before you, and your hands.
  const lamps=L.slots(2),at=[null,null];
  function shine(camera){const e=camera.position,l=[];
    if(body&&typeof lavaGlow!=='undefined'){const G=[];for(const f of flows){const c=f.C;if(!c||!c.flat||f.pool||!f.H.on())continue;let a=0;while(a<c.n&&!(c.air[a]>.1))a++;let b=a;while(b<c.n-1&&c.air[b+1]>0)b++;if(b-a<4)continue;const at=j=>frameAt(f.H.fro,[c.c[j*3],c.c[j*3+1],c.c[j*3+2]]);G.push({a:at(a),b:at(min(b,c.tail[0]/R.DS|0)),k:(.55+.45*c.W[a+(b-a>>1)])*(1+.05*sin(clock*5.3)+.04*sin(clock*8.9))});}lavaGlow.put(S,G,[e.x,e.y,e.z]);}
    for(const f of flows){if(!f.C||!f.H.on())continue;const c=f.C,q=frameAt(f.H.to,[e.x,e.y,e.z]);if(f.pool){l.push({f,j:0,d:hypot(c.O[0]-q[0],c.O[1]-q[1],c.O[2]-q[2]),h:1,P:[c.O[0],c.O[1]+.9,c.O[2]],w:1.2});continue;}
      for(const k of [0,1]){let b=-1,d=1e9;for(let j=4;j<c.n;j+=4){if(k&&abs(j-l[l.length-1].j)<40)continue;const h=hotAt(f,j*R.DS);if(h<.05)continue;const i=j*3,s=hypot(c.c[i]-q[0],c.c[i+1]-q[1],c.c[i+2]-q[2])+(1-h)*6;if(s<d){d=s;b=j;}}if(b<0)break;const i=b*3;l.push({f,j:b,d,h:hotAt(f,b*R.DS),P:(s=>[0,1,2].map(n=>c.c[i+n]+c.o[i+n]*s))(c.flat&&c.air[b]>.3?/* (behind it its light is behind it, too) */((q[0]-c.c[i])*c.o[i]+(q[2]-c.c[i+2])*c.o[i+2]<0?-.95:1.25):1.1+(c.air[b]?c.W[b]:0)),w:min(1.2,.35+c.W[b]*.6)});}}
    S.glow=[];l.sort((a,b)=>a.d-b.d);for(let i=0;i<2;i++){const q=l[i];if(!q||q.d>34){lamps.set(i,null);at[i]=null;continue;}const P=q.P,a=at[i];if(a&&a.f===q.f&&hypot(a.p[0]-P[0],a.p[1]-P[1],a.p[2]-P[2])<4)for(let c=0;c<3;c++)P[c]=a.p[c]+(P[c]-a.p[c])*.12;const g=q.h*q.w*(1+.06*sin(clock*5.3+i*2)+.05*sin(clock*8.9+i));at[i]={f:q.f,p:P};S.glow.push([...frameAt(q.f.H.fro,P),q.h*q.w]);const k=q.f.H.still?(o.power??1):1;lamps.set(i,frameAt(q.f.H.fro,P),q.f.H.still?11:4.2,[4.4*g*k,.98*g*k,.14*g*k],q.f.H.still?undefined:{part:q.f.part,at:P});}}
  make();let then=performance.now();const lens=typeof lavaLens!=='undefined'?lavaLens(fight.layer):null,picks=see?lavaPicks(scene,level):null,sign=see&&typeof shotShine!=='undefined'?shotShine(scene,max(1,S.list.length)):null;
  Object.assign(api,{make,step,hotAt,touch});S.play=api;
  return Object.assign(Object.create(room),{lava:api,body(dt){step(dt);return room.body(dt);},drag(dt){if(room.drag)room.drag(dt);drag(dt);},
    key(code){if(code==='Space')pressed=0;return room.key(code);},update(dt){room.update(dt);if(sound)sound.warm();},halt(){room.halt();if(sound)sound.halt();},
    view(camera){room.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;if(view){camera.updateMatrixWorld();view.F.setFromProjectionMatrix(view.M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));}
      for(let i=0;i<flows.length;i++){const f=flows[i],on=f.H.turn()!==false;if(on&&!f.look)build(f,2.5);if(f.look){const far=on?sight(f,camera):-1;f.look.view(camera,dt,far>=0,far);}}
      flows.forEach((f,i)=>{if(sign&&i<S.list.length){const T=f.tongue,k=T&&T.S.plug&&!T.S.full&&T.S.fell<0&&T.S.runs<0&&f.H.on()?1:0;sign.set(i,k?frameAt(f.H.fro,api.plugAt(f)):[0,-1e4,0],.42,k);}});if(sign)sign.view(camera,clock);
      shine(camera);if(lens)lens.view(camera,dt,api);if(picks)picks.view(camera,dt,api,C().hands);if(sound)sound.hum(flows,api,hotAt,dt);}});
}
if(typeof module!=='undefined')module.exports={lavaRules,lava};
