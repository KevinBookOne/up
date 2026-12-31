'use strict';
// THE FLOATING PIECES: blocks of his broken crown, stone and bronze, that hang in the air round his head, held by what is left of his old power: a dull light deep in their cracks. One stands on them, or hangs on their sides; they sink under a weight and come up again, slow and heavy, and turn a little to and fro, as if they still wanted back to where they broke off.
// Each of his steps throws you from one to the next: jump as he comes DOWN on his foot (carry.js: feet; nothing is added to it here): without the step one does not get there. While he lifts his foot and goes FORWARD one holds on: by a pick in the tine that stands on the block, or in its lee.
// pieceRules: the numbers; pieceShape: the form of a kind as a field, metres to it (the picture is made of the same field: floating-pieces-look.js); pieceBody: how one hangs and moves: all pure (Node-tested). floatingPieces(level, list, o): hangs them round a level (?level=pieces, ?level=veteran, journey); piecesPlay: who goes with them, what one hears. A place: floating-pieces-room.js.
const pieceRules=(()=>{
  const {min,max,abs,hypot}=Math;
  // The numbers of one: [least, most, first]. u, v: where on his wall (m), out: its middle so far before the wall (m), turn: its outer side away from him, turned by so much (degrees), sink: so far it goes down under one who stands on it (m), sways: so far it turns to and fro (degrees), kind: KINDS.
  const NUMBERS={out:[-3,40,8],turn:[-180,180,0],size:[.8,1.6,1],sink:[0,1.2,.45],sways:[0,60,14],seed:[0,99,1],still:[0,1,0]};
  // The kinds. L: half as long (m); H: how high the block is; tines: what stands on it: u: where along it, w: half as wide at its foot, h: how high it was, off: how much of it is left, cap: its bronze point is still on.
  const KINDS={tine:{L:2.9,H:2.5,seed:3,tines:[{u:.15,w:1.05,h:4.4,off:.74}]},pair:{L:4.1,H:2.7,seed:8,tines:[{u:-2.35,w:1.0,h:4.6,off:1,cap:true},{u:2.55,w:1.05,h:4.4,off:.50}]},stump:{L:2.35,H:2.2,seed:14,tines:[{u:.65,w:1.0,h:4.4,off:.46}]}};
  const own=e=>{const q={};for(const k in NUMBERS){const [a,b,f]=NUMBERS[k];q[k]=max(a,min(b,e[k]===undefined?f:+e[k]));}q.kind=KINDS[e.kind]?e.kind:'tine';return q;};
  // How it hangs. BEAT: how fast it comes back (1/s): a swing takes some three seconds, CALM: how soon it is still. LAG: so much of his own moves it is late (it hangs in the air, not on him). HIT: so much of a landing it takes over (m/s), at most MOST. BREATH: up and down by itself (m). LEAN: degrees for each metre one stands off its middle, at most TIP.
  const BEAT=1.95,CALM=.30,LAG=.13,HIT=.085,MOST=1.9,BREATH=.11,LEAN=.85,TIP=2.6,FAR=1.6;
  // What is left of the power draws at whoever comes flying to one, too: from NEAR_ m on, by DRAWS m/s2 at most, towards the middle of its deck: about half as hard as he steers himself.
  const NEAR_=6.5,DRAWS=10;
  // From one to the next (m): so far aside, from where one jumps to the middle of the next deck, and so much higher, one gets with his step and the jump at the right moment (walking; running 5 m farther); without it only NEAR far, or LOW high. (tests: measured with the body.)
  const REACH={aside:[8.5,11.5],up:[2.5,5],NEAR:7,LOW:4.4};
  // Is b a good next one after a? '' yes; 'near': one gets there without his step; 'far': one does not get there with it. a, b: the middles of their decks.
  const next=(a,b)=>{const s=hypot(a[0]-b[0],a[2]-b[2]),h=b[1]-a[1];return s>REACH.aside[1]+1||h>8?'far':h<REACH.up[0]&&s<REACH.aside[0]+2||s<REACH.NEAR&&h<LOW_?'near':'';},LOW_=REACH.LOW;
  return {NUMBERS,KINDS,own,BEAT,CALM,LAG,HIT,MOST,BREATH,LEAN,TIP,FAR,NEAR_,DRAWS,REACH,next};
})();

// ---------- the form ----------
// In its own metres: x along the crown, y up (0: the deck one stands on, behind the tines), z out of the crown. It is a piece of a ring, RING m in radius. -> {F(x, y, z), field, R: how far it reaches from its middle, broken(x, y, z): how near the break is (0..1), split(x, y, z): whether it lies in the great crack, deep(x, y, z): how deep in it (m), bronze(x, y, z), tine(i, y): {u, w: where its middle is, a, b: half as wide, half as deep}, D: its numbers}
const pieceShape=(()=>{
  const {min,max,abs,hypot,sin,cos,atan2,floor,PI,exp}=Math,RING=13,OUT=1.35,IN=2.35,CELL=.10,made={},ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  const smax=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25;},smin=(a,b,k)=>-smax(-a,-b,k),mix=(a,b,t)=>a+(b-a)*t;
  function make(kind){
    const D=pieceRules.KINDS[kind],noise=caveNoise(20261240+D.seed);let s=D.seed*7919+11;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd(),L=D.L,H=D.H;
    // Where it broke: planes [nx, ny, nz, how far out], some at each end, the others under it.
    const plane=(x,y,z,d)=>{const l=hypot(x,y,z);return [x/l,y/l,z/l,d];},cut=[];
    for(const e of [-1,1])for(let i=0;i<4;i++){const a=plane(e,A(-.62,.30),A(-.75,.75),0),px=e*(L-A(0,.35)),py=-H*A(.1,.75),pz=A(-1.6,.8);a[3]=a[0]*px+a[1]*py+a[2]*pz;cut.push(a);}
    for(let i=0;i<7;i++){const f=i/7*2*PI+A(-.3,.3),a=plane(cos(f)*A(.35,1.0),-1,sin(f)*A(.35,1.1),0),px=cos(f)*L*.42,pz=-.5+sin(f)*.9,py=-H-A(.05,.55);a[3]=a[0]*px+a[1]*py+a[2]*pz;cut.push(a);}
    // The great crack: from one end into the block, narrower and narrower.
    const e0=rnd()<.5?-1:1,C={e:e0,n:plane(.18*e0,A(-.25,.25),1,0),x:e0*L,z:A(-.75,-.25)};
    const plan=(x,z)=>{const r=hypot(x,z+RING);return [atan2(x,z+RING)*RING,r-RING];};
    // A tine: like the head of a spear: wider over its foot, then to a point.
    const tine=(i,y)=>{const t=D.tines[i],k=max(0,min(1,y/t.h));return {u:t.u+.05*sin(y*1.3+i),w:.78+.095*y,a:t.w*(.80+1.05*k*(1-k))*(1-k**2.6)+.13,b:mix(.56,.17,k)};};
    // Metres to the breaks, less than 0: inside of all of them. It breaks in shells, with sharp edges between them.
    function breaks(x,y,z,rough=true){let d=-99;for(const c of cut){const e=x*c[0]+y*c[1]+z*c[2]-c[3];d=d<-90?e:smax(d,e,.10);}if(!rough||d<-.85||d>.85)return d;const k=1-ease(.35,.85,abs(d));/* (none far off: so that it runs into the plain form) */
      return d+k*(.30*(abs(noise(x*.72+3,y*.72,z*.72))-.22)+.15*(abs(noise(x*1.7,y*1.7+9,z*1.7))-.2)+.05*noise(x*3.7,y*3.7,z*3.7+2)+.028*sin(y*6.1+2.2*noise(x*.6,y*.5,z*.6)+x*.4));}
    const crack=(x,y,z)=>{const long=max(0,(C.x-x)*C.e/(L*1.05));/* (over 1: past its end) */return {d:abs((x-C.x)*C.n[0]+(y+1)*C.n[1]+(z-C.z)*C.n[2]+.16*noise(x*1.1,y*1.1,3)+.05*noise(x*3.1,y*3.1,7)),w:.125*(1-long)-2.5*max(0,y+.02)};};
    // As it was made: the wall with its deck, a cornice, the tines.
    function dressed(x,y,z,rough=true){
      const [u,w]=plan(x,z),n0=rough?noise(u*.55,y*.6,w*.55+4):0,worn=.10+.26*max(0,n0),face=OUT+.15*ease(-.62,-.50,y)-.05*ease(-.30,-.06,y);
      let d=smax(smax(w-face,-IN-w,worn),y-(rough?.045*noise(x*.6,2,z*.6)+.02*noise(x*2,5,z*2):0),worn);
      for(let i=0;i<D.tines.length;i++){const t=D.tines[i];if(y<-.4)continue;const Y=min(y,t.h+.1),q=tine(i,Y),a=abs(u-q.u),ridge=q.b*(1-.42*min(1,a/q.a)),k=.88;
        let e=smax(smax((a-q.a)*k,(w-q.w-ridge)*k,.07),(q.w-q.b*.95-w)*k,.10);
        // Its point is broken off, aslant; round its foot it is thicker.
        if(!t.cap)e=smax(e,(Y-t.h*t.off+(u-q.u)*.60*(i?-1:1)+(w-q.w)*.5+(rough?.34*(abs(noise(u*1.3,y*1.3,w*1.3+i*5))-.2):0))*.78,.05);else e=smax(e,Y-t.h,.05);if(Y<y)e=hypot(max(0,e),y-Y);
        d=smin(d,e,.16);}
      return rough?d+.022*noise(u*1.7,y*1.7,w*1.7):d;
    }
    const exact=(x,y,z)=>{const a=dressed(x,y,z);let d=smax(a,breaks(x,y,z)*.9,.05);const c=crack(x,y,z);return smax(d,(c.w-c.d)*.9,.04);},plain=(x,y,z)=>max(dressed(x,y,z,false),breaks(x,y,z,false)*.9);
    // (Far from its skin the plain form will do, looked at in every GAP-th place only: that is most of it.)
    const X=L+1.15,top=max(...D.tines.map(t=>t.cap?t.h+.25:t.h*t.off+.7)),GAP=4,n=v=>Math.ceil(v/CELL/GAP)*GAP+1,NX=n(2*X),NY=n(H+1.35+top+.3),NZ=n(IN+1+OUT+1.05),B={x0:-X,y0:-H-1.35,z0:-IN-1,x1:-X+(NX-1)*CELL,y1:-H-1.35+(NY-1)*CELL,z1:-IN-1+(NZ-1)*CELL,cell:CELL},V=new Float32Array(NX*NY*NZ);
    {const cx=(NX-1)/GAP+1,cy=(NY-1)/GAP+1,cz=(NZ-1)/GAP+1,W=new Float32Array(cx*cy*cz),G=CELL*GAP;for(let j=0,i=0;j<cy;j++)for(let k=0;k<cz;k++)for(let l=0;l<cx;l++)W[i++]=plain(B.x0+l*G,B.y0+j*G,B.z0+k*G);
      const rough=caveGrid(W,cx,cy,cz,{...B,cell:G}).at;for(let j=0,i=0;j<NY;j++)for(let k=0;k<NZ;k++)for(let l=0;l<NX;l++){const x=B.x0+l*CELL,y=B.y0+j*CELL,z=B.z0+k*CELL,d=rough(x,y,z);V[i++]=d>.85||d<-.95?d:exact(x,y,z);}}
    const field=caveGrid(V,NX,NY,NZ,B),at=field.at;
    const F=(x,y,z)=>{const a=max(B.x0-x,0,x-B.x1),b=max(B.y0-y,0,y-B.y1),c=max(B.z0-z,0,z-B.z1),o=a*a+b*b+c*c,e=at(x,y,z);return o?Math.sqrt(o+e*e):e;};
    const R=hypot(X,max(H+1.35,top),IN+.6);
    const bronze=(x,y,z)=>{const [u,w]=plan(x,z);if(y<-.70&&y>-1.42)return w>OUT-.25;for(let i=0;i<D.tines.length;i++){const t=D.tines[i],q=tine(i,y);if(y>.1&&abs(u-q.u)<q.a+.2){if(t.cap&&y>t.h*.70)return true;return w>q.w-.02&&(abs(u-q.u)>q.a-.20||y<.42);}}return false;};
    return {kind,D,F,field,R,tine,plan,bronze,noise,cut,C,RING,OUT,IN,top,middle:[0,-.6,-.4],broken:(x,y,z)=>ease(-.95,.02,breaks(x,y,z,false)),fresh:(x,y,z)=>ease(-.10,.03,breaks(x,y,z,true)-dressed(x,y,z)),split:(x,y,z)=>{const c=crack(x,y,z);return c.w>0?1-ease(c.w,c.w+.07,c.d):0;},deep:(x,y,z)=>max(0,-smax(dressed(x,y,z),breaks(x,y,z)*.9,.05))};
  }
  return kind=>made[kind]||(made[kind]=make(kind));
})();

// ---------- how one hangs ----------
// o: its numbers (pieceRules.own), at: where it hangs (its deck's middle; metres of his part), yaw: which way its outer side looks (rad, 0: +z). -> S: O: where it is now, X, Y, Z: its own ways there; step(dt, {drag: what pulls at all that is on him (m/s2), load: where one stands or hangs on it, in its own metres, or null}); hit(v, q): somebody lands on it, v m/s fast, at q (its own metres).
function pieceBody(o,at,yaw){
  const R=pieceRules,{sin,cos,min,max,hypot,exp,PI}=Math,deg=PI/180,k=o.size,w2=R.BEAT*R.BEAT/k,rub=2*R.CALM*Math.sqrt(w2),P=o.seed*1.7;
  const S={O:at.slice(),X:[1,0,0],Y:[0,1,0],Z:[0,0,1],d:[0,0,0],v:[0,0,0],a:0,b:0,va:0,vb:0,turn:0,vt:0,load:0,t:P*3,clock:0};
  function lies(){
    const t=yaw+S.turn,c=cos(t),s=sin(t),h=o.still?0:R.BREATH*sin(S.t*2*PI/7.3)+.03*sin(S.t*2*PI/2.9+P),a=S.a,b=S.b;for(let i=0;i<3;i++)S.O[i]=at[i]+S.d[i]+(i===1?h:0);
    // (Its lean is small: a: over its length, b: over its depth.)
    S.Y[0]=-a*c+b*s;S.Y[1]=1;S.Y[2]=a*s+b*c;let l=hypot(...S.Y);for(let i=0;i<3;i++)S.Y[i]/=l;const x=[c,0,-s],q=x[0]*S.Y[0]+x[2]*S.Y[2];for(let i=0;i<3;i++)S.X[i]=x[i]-S.Y[i]*q;l=hypot(...S.X);for(let i=0;i<3;i++)S.X[i]/=l;
    const {X,Y,Z}=S;Z[0]=X[1]*Y[2]-X[2]*Y[1];Z[1]=X[2]*Y[0]-X[0]*Y[2];Z[2]=X[0]*Y[1]-X[1]*Y[0];
  }
  function step(dt,i={}){
    if(o.still)return;for(let left=dt;left>1e-6;){const h=min(left,1/60);left-=h;S.t+=h;S.clock+=h;const f=i.drag||[0,0,0],l=i.load;S.load+=((l?1:0)-S.load)*(1-exp(-h*3.2));
      for(let n=0;n<3;n++){const pull=max(-30,min(30,f[n]))*R.LAG-(n===1?w2*o.sink*S.load:0);S.v[n]+=(pull-w2*S.d[n]-rub*S.v[n])*h;S.d[n]=max(-R.FAR,min(R.FAR,S.d[n]+S.v[n]*h));}
      const m=R.TIP*deg,A=l?max(-m,min(m,-l[0]*R.LEAN*deg)):0,B=l?max(-m,min(m,-(l[2]+.4)*R.LEAN*deg)):0;S.va+=((A-S.a)*w2*1.3-rub*S.va)*h;S.vb+=((B-S.b)*w2*1.3-rub*S.vb)*h;S.a+=S.va*h;S.b+=S.vb*h;
      // To and fro, some forty seconds; his moves nudge it.
      const to=o.sways*deg*sin(S.t*2*PI/41);S.vt+=((to-S.turn)*.55-.62*S.vt+(f[0]*sin(P*2.3)+f[2]*cos(P*1.9))*.0045)*h;S.turn+=S.vt*h;}
    lies();
  }
  const hit=(v,q)=>{const j=min(R.MOST,v*R.HIT)/k;S.v[1]-=j;S.va-=(q[0])*j*.030;S.vb-=(q[2]+.4)*j*.030;return j;};
  const own=q=>{const a=q[0]-S.O[0],b=q[1]-S.O[1],c=q[2]-S.O[2];return [(a*S.X[0]+b*S.X[1]+c*S.X[2])/k,(a*S.Y[0]+b*S.Y[1]+c*S.Y[2])/k,(a*S.Z[0]+b*S.Z[1]+c*S.Z[2])/k];},back=q=>[0,1,2].map(i=>S.O[i]+(S.X[i]*q[0]+S.Y[i]*q[1]+S.Z[i]*q[2])*k),way=v=>[0,1,2].map(i=>S.X[i]*v[0]+S.Y[i]*v[1]+S.Z[i]*v[2]),to=v=>[v[0]*S.X[0]+v[1]*S.X[1]+v[2]*S.X[2],v[0]*S.Y[0]+v[1]*S.Y[1]+v[2]*S.Y[2],v[0]*S.Z[0]+v[1]*S.Z[1]+v[2]*S.Z[2]];
  const home=()=>{S.d.fill(0);S.v.fill(0);S.a=S.b=S.va=S.vb=S.vt=S.load=0;S.t=P*3;S.turn=o.sways*deg*sin(S.t*2*PI/41);lies();};home();
  return {S,k,step,hit,own,back,way,to,home,at,yaw};
}

// ---------- round a level ----------
// list: [{u, v, out, turn, size, kind, sink, sways, seed, wall}, ..]: u, v: the middle of its deck, in the wall's own numbers. o, only for rooms without walls: place(q, u, v, out) -> metres of his part, out(q, u, v) -> the way off the wall there. level.floats: set(list): another list, at once; fits(entry): '' it hangs well, 'rock': it would hang in rock, 'far': his rock is not made there yet; next(i, j): pieceRules.next of two of them.
function floatingPieces(level,list,o={}){
  const B=level.floats=level.floats||{list:[],play:null,o:{}};B.list.push(...list);Object.assign(B.o,o);if(B.hung)return level;B.hung=true;
  B.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];
  const demo=level.demo;level.demo=(scene,p,fight)=>piecesPlay(scene,p,fight,level,B.o,demo(scene,p,fight));
  // Its bronze holds no pick.
  {const surface=level.surface;level.surface=(q,n)=>{const w=B.play&&B.play.whose(q,.16);return !w?surface(q,n):w.b.shape.bronze(...w.at)?{kind:'bronze',tile:-1,lean:n.y<-.3}:{kind:'stone',tile:-1,lean:n.y<-.3};};}
  // His moves: a piece hangs in the air, not on him: whoever has a firm pick in one is not dragged; he goes with it. (level.grips: full-room.js and the frame of the Veteran ask it, one part at a time; giant-room.js: its own room.)
  const NO=[0,0,0],held=()=>!!B.play&&B.play.held();B.holds=m=>{const {drag,blow,heave}=m;m.drag=()=>held()?NO:drag();m.blow=()=>held()?NO:blow();if(heave)m.heave=()=>held()?0:heave();};
  (level.grips=level.grips||[]).push(B.holds);
  // (Does one stand on one? Under it the rock may be smooth: journey.js.)
  Object.defineProperty(B,'stands',{enumerable:true,get:()=>!!B.play&&B.play.under()});
  B.set=l=>{B.list=l.slice();if(B.play)B.play.make();};B.fits=e=>B.play?B.play.fits(e):'';B.next=(i,j)=>B.play?B.play.next(i,j):'';return level;
}
// (To try it on him: ?level=veteran&part=foot&pieces=1: from his first camp to the right and up. q: its wall.)
floatingPieces.TRY=[{x:8,y:3.7,out:9.5,kind:'tine',seed:3,turn:4},{x:16.3,y:7.5,out:10.4,kind:'stump',seed:21,turn:10},{x:24.6,y:11.3,out:10.4,kind:'pair',seed:8,turn:21},{x:32.2,y:15,out:9.6,kind:'tine',seed:33,turn:28}];// (turn: his foot bends: each lies along the way that leads to it, else one comes down beside its point)
floatingPieces.try=(level,q)=>floatingPieces(level,floatingPieces.TRY.map(({x,y,...e})=>({...e,u:q.camps[0].u+x,v:q.camps[0].v+y,wall:q.id})));

// ---------- in the game: where they are, who goes with them (Node, too, but for look and sound) ----------
function piecesPlay(scene,p,fight,level,o,room){
  const R=pieceRules,{sin,cos,min,max,hypot,abs,atan2,exp,random,PI}=Math,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,K=level.space,B=level.floats,say=(k,v,q)=>{if(typeof pieceSound!=='undefined')pieceSound.say(k,v,q,p);},M_=()=>body?body.jolts.M:room.course&&room.course.M||null;
  const place=o.place||((q,u,v,out)=>journeyRock.at(q).place(u,v,out)),outward=o.out||(q=>[q.n[0],0,q.n[1]]);
  let all=[],look=null,rides=null;
  function hang(e){
    const q=B.wall(e),n=R.own(e),H=levelFrame(level,q&&q.part),at=place(q,e.u,e.v,n.out),w=outward(q,e.u,e.v),shape=pieceShape(n.kind),b={e,n,H,shape,k:n.size,far:1e9,glow:.5,flare:0,body:pieceBody(n,at,atan2(w[0],w[2])+n.turn*PI/180)};
    b.S=b.body.S;b.reach=shape.R*n.size+1.2;
    // Metres to it, from a place of his part.
    b.F=(x,y,z)=>{const O=b.S.O,a=x-O[0],c=y-O[1]-.3,d=z-O[2],r=Math.sqrt(a*a+c*c+d*d);if(r>b.reach+1.5)return r-b.reach;const v=b.body.own([x,y,z]);return shape.F(v[0],v[1],v[2])*b.k;};
    b.to=v=>b.body.own(frameAt(H.to,v));b.from=v=>frameAt(H.fro,b.body.back(v));b.turnFrom=v=>frameWay(H.fro,b.body.way(v));return b;
  }
  function make(){if(look){look.gone();look=null;}rides=null;all=B.list.map(hang);solid();if(typeof piecesLook!=='undefined'&&typeof document!=='undefined'&&scene)look=piecesLook(scene,level,all);}
  // May one hang there?
  function fits(e){const b=hang(e);b.H.turn();const O=b.S.O;if(!b.H.made(O,3))return 'far';const r=b.shape.R*b.k;for(const [x,y,z] of [[0,0,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]){const f=b.H.F(O[0]+x*r*.6,O[1]+y*r*.5,O[2]+z*r*.6);if(f<r*.45+.8)return 'rock';}return '';}
  const deck=b=>b.from([0,0,-.9]);
  // ---------- they are solid ----------
  const fAll=(x,y,z,d)=>{for(const b of all){const f=b.F(x,y,z);if(f<d)d=f;}return d;};let hung=false;
  function solid(){if(near){close();return;}if(hung)return;hung=true;if(level.more)level.more.push(fAll);else if(level.setMore){const f=level.rock;level.rock=(x,y,z)=>fAll(x,y,z,f(x,y,z));level.setMore(fAll);}}
  // (near.js: S.more: a list of all that sticks in him, one entry for each part of him. Each part that has pieces gets one more at its end, and keeps it.)
  function close(){
    for(const n of new Set(all.map(b=>b.H.n))){let z=null,m=near.S.more;while(m&&!(m.floats&&m.part===n)){z=m;m=m.next;}if(m)continue;
      const e={part:n,floats:true,F(x,y,z,d=1e9){for(const b of all)if(b.H.n===n){const f=b.F(x,y,z);if(f<d)d=f;}return d;}};if(z)z.next=e;else near.S.more=e;}
  }
  // ---------- who is on one ----------
  // The piece at a place of yours, within e: {b, at: its own metres} or null.
  function whose(q,e=.2){for(const b of all){if(!b.H.on())continue;const a=frameAt(b.H.to,[q.x,q.y,q.z]);if(b.F(a[0],a[1],a[2])<e)return {b,at:b.body.own(a)};}return null;}
  // Is one under his feet, at this very moment? (journey.js slides everybody off who stands over his iron, in the same step in which he lands: `stood` comes too late for that.)
  const under=()=>!!whose({x:p.x,y:p.y-.05,z:p.z},.28);
  const hands=()=>C().hands.filter(h=>h.st==='stuck');let was={vy:0,ground:true},stood=null;
  function mark(){for(const h of C().hands){if(h.st!=='stuck'){h.float=h.bitten=null;}else if(h.bitten!==h.at){h.bitten=h.at;h.float=whose(h.at,.2);}}}
  function mount(){
    const l=hands(),mine=l.filter(h=>h.float),f=p.ground?whose({x:p.x,y:p.y-.05,z:p.z},.28):null,m=C().mantle,on=m?(m.float===undefined?m.float=whose({x:m.x,y:m.y-.05,z:m.z},.3):m.float):null,w=mine[0]&&mine[0].float||f||on;rides=null;if(!w)return;
    const b=w.b,S=b.S;rides={b,A:{O:S.O.slice(),X:S.X.slice(),Y:S.Y.slice(),Z:S.Z.slice()},picks:mine.filter(h=>h.float.b===b),feet:!!f&&f.b===b,lift:on&&on.b===b?m:null,k:mine.length?mine.length/l.length:1};
  }
  // A place, a way of yours that goes with it: from how it lay (A) to how it lies.
  const goes=(b,A,q)=>{const a=frameAt(b.H.to,q),v=[a[0]-A.O[0],a[1]-A.O[1],a[2]-A.O[2]],d=n=>v[0]*n[0]+v[1]*n[1]+v[2]*n[2],x=d(A.X),y=d(A.Y),z=d(A.Z),S=b.S;return frameAt(b.H.fro,[0,1,2].map(i=>S.O[i]+S.X[i]*x+S.Y[i]*y+S.Z[i]*z));};
  const veers=(b,A,q)=>{const v=frameWay(b.H.to,q),d=n=>v[0]*n[0]+v[1]*n[1]+v[2]*n[2],x=d(A.X),y=d(A.Y),z=d(A.Z),S=b.S;return frameWay(b.H.fro,[0,1,2].map(i=>S.X[i]*x+S.Y[i]*y+S.Z[i]*z));};
  function carry(){
    if(!rides)return;const {b,A,picks,feet,lift,k}=rides,q=goes(b,A,[p.x,p.y,p.z]),t=veers(b,A,[-sin(p.yaw),0,-cos(p.yaw)]);let e=atan2(-t[0],-t[2])-p.yaw;e-=2*PI*Math.round(e/(2*PI));
    for(const h of picks){const a=goes(b,A,[h.at.x,h.at.y,h.at.z]),n=veers(b,A,[h.n.x,0,h.n.z]),l=hypot(n[0],n[2]);h.at.x=a[0];h.at.y=a[1];h.at.z=a[2];if(l>.2){h.n.x=n[0]/l;h.n.z=n[2]/l;}}
    if(lift){const a=goes(b,A,[lift.x,lift.y,lift.z]);lift.x=a[0];lift.y=a[1];lift.z=a[2];}
    const x=p.x,y=p.y,z=p.z,free=!K.insideBody(x,y,z,1.8);p.x+=(q[0]-x)*k;p.y+=(q[1]-y)*k;p.z+=(q[2]-z)*k;if(free&&K.insideBody(p.x,p.y,p.z,1.8)&&!feet){p.x=x;p.y=y;p.z=z;}if(abs(e)<.1)p.yaw+=e*k;
    if(feet){const f=K.floorAt(p.x,p.z,p.y,.2);if(abs(f-p.y)<.2)p.y=f;}
  }
  // In the air, thrown by his step: the nearest deck ahead draws a little.
  let from=null;
  function draws(dt){
    if(p.ground||climb.active||!p.fling||p.borne/* (without the jump he only lifts you a little: that is not helped) */||p.vy>4){if(rides)from=rides.b;return;}let n=null,m=R.NEAR_;for(const b of all){if(b===from&&p.vy>-1||!b.H.on()||b.far>16)continue;const c=b.from(b.n.kind==='pair'?[-.1,0,-.9]:[-.1,0,-1.0]),x=c[0]-p.x,z=c[2]-p.z,l=hypot(x,z),y=p.y-c[1];if(l<m&&y>-.3&&y<13&&x*p.vx+z*p.vz>-1){m=l;n=[x,z,y];}}
    if(!n)return;const [x,z,y]=n,t=max(.22,(p.vy+Math.sqrt(p.vy*p.vy+41*max(0,y)))/20.5),k=min(1,7/(hypot(x,z)/t||1)),a=x/t*k-p.vx,c=z/t*k-p.vz,l=hypot(a,c),h=min(l,R.DRAWS*dt*min(1,(R.NEAR_-m)/2+.25));if(l>1e-6){p.vx+=a/l*h;p.vz+=c/l*h;}
  }
  const held=()=>hands().some(h=>h.deep&&h.float);
  // ---------- what one sees and hears of it ----------
  const f0=room.chips||room.fx,DUST=[.52,.47,.40];
  // (The marks of the picks stay where they are in the world: a piece moves on, so there are none on it.)
  if(f0&&f0.mark){const {mark,scratch}=f0;f0.mark=(e,d)=>{const q=d&&d.at;if(q&&whose(q,.2))return;mark(e,d);};if(scratch)f0.scratch=(i,a,b,n)=>{if(!whose(b,.2))scratch(i,a,b,n);};}
  const dust=(b,n,k={})=>{if(!f0)return;for(let i=0;i<n;i++){const L=b.shape.D.L,q=b.from([(random()*2-1)*L*.8,-b.shape.D.H*(.3+.8*random()),-2+random()*3.2]);f0.dust({x:q[0],y:q[1],z:q[2]},{x:0,z:0},1,{size:.12,life:2.4,tint:DUST,...k});}},grit=(b,n)=>{if(!f0)return;for(let i=0;i<n;i++){const L=b.shape.D.L,q=b.from([(random()*2-1)*L*.8,-b.shape.D.H*.8,-1.6+random()*2.6]);f0.chips({x:q[0],y:q[1],z:q[2]},{x:0,z:0},1,{size:.03+.05*random(),life:2.2,speed:.4,tint:[.40,.36,.30]});}};
  function lands(b,v){
    const q=b.to([p.x,p.y,p.z]),j=b.body.hit(v,q),c=deck(b);b.flare=max(b.flare,min(.5,v*.03));say('sag',min(1.1,.25+v*.045),{x:p.x,y:p.y,z:p.z});if(v>7){say('grind',min(1,v*.05),{x:c[0],y:c[1]-2,z:c[2]});dust(b,min(26,v*1.5|0));grit(b,min(14,v*.8|0));if(f0)f0.dust({x:p.x,y:p.y+.05,z:p.z},{x:0,z:0},min(10,v*.6|0),{size:.10,life:1.4,tint:DUST});if(room.shake)room.shake.k=max(room.shake.k||0,min(1.8,v*.09));}
    if(typeof giantNoise!=='undefined'&&giantNoise.make&&v>9)giantNoise.make({x:p.x,y:p.y,z:p.z},min(1,v*.04));return j;
  }
  // ---------- each step ----------
  let clock=0,told=null;
  function step(dt){
    if(body&&body.S.wait)return;clock+=dt;const M=M_(),S=M&&M.S,drag=S?S.drag:[0,0,0],q=M?M.tell():null,down=q&&q.name==='down'?q:null;
    for(const b of all){b.H.turn();if(!b.H.on()){b.far=1e9;continue;}const a=frameAt(b.H.to,[p.x,p.y+.9,p.z]);b.far=hypot(a[0]-b.S.O[0],a[1]-b.S.O[1],a[2]-b.S.O[2]);}
    mark();mount();
    const v=was.vy,fresh=p.ground&&!was.ground;was.vy=p.vy;was.ground=p.ground;
    for(const b of all){if(!b.H.on()||b.far>260)continue;const mine=rides&&rides.b===b?rides:null;let load=null;if(mine){const h=mine.picks[0],a=mine.feet||!h?[p.x,p.y,p.z]:[h.at.x,h.at.y,h.at.z];load=b.to(a);if(fresh&&mine.feet&&v<-2.5)lands(b,-v);}
      b.body.step(dt,{drag:frameWay(b.H.to,drag),load});
      // The light in it: it breathes; it swells before he comes down, and is brightest as he does.
      const near_=down&&!down.on?down.near:0;if(down&&down.on&&told!==down.q)b.flare=1;b.flare*=exp(-dt*1.15);b.glow+=((.50+.09*sin(clock*.8+b.n.seed)+.55*near_*near_)-b.glow)*(1-exp(-dt*6));}
    if(down&&down.on&&told!==down.q){told=down.q;const b=rides&&rides.b||all.filter(b=>b.H.on()).sort((a,b)=>a.far-b.far)[0];if(b&&b.far<60){const c=deck(b);say('heave',1,{x:c[0],y:c[1]-1,z:c[2]});for(const e of all)if(e.H.on()&&e.far<70){dust(e,5);grit(e,3);}}}
    if(down&&!down.on&&down.near>.02){if(warned!==down.q){warned=down.q;const b=all.filter(b=>b.H.on()).sort((a,b)=>a.far-b.far)[0];if(b&&b.far<60){const c=deck(b);say('swell',1,{x:c[0],y:c[1],z:c[2]});}}}
    carry();draws(dt);stood=rides&&rides.feet?rides.b:null;
  }
  let warned=null;
  // ---------- each picture ----------
  let then=typeof performance!=='undefined'?performance.now():0;
  function view(camera){room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;if(look)look.view(camera,dt);if(typeof pieceSound!=='undefined')pieceSound.hum(all.filter(b=>b.H.on()&&b.far<40).sort((a,b)=>a.far-b.far).slice(0,2).map(b=>{const c=b.from([0,-1.4,-.5]);return {v:.35+.65*min(1,b.glow+b.flare*.6),q:{x:c[0],y:c[1],z:c[2]}};}),p);}
  make();
  const api={make,fits,whose,under,held,deck,lands,next:(i,j)=>R.next(deck(all[i]),deck(all[j])),get list(){return all;},get rides(){return rides;},get stood(){return stood;}};B.play=api;
  return Object.assign(Object.create(room),{floats:api,body(dt){step(dt);return room.body(dt);},key(code){if(code==='Minus')for(const b of all)b.body.home();return room.key(code);},view,halt(){room.halt();if(typeof pieceSound!=='undefined')pieceSound.halt();},off(){all.length=0;rides=stood=null;if(look){look.gone();look=null;}if(typeof pieceSound!=='undefined')pieceSound.halt();}});
}
if(typeof module!=='undefined')module.exports={pieceRules,pieceShape,pieceBody,floatingPieces};
