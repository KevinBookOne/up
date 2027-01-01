'use strict';
// THE IRON TICK (?level=tick; &tick=1 on ?level=veteran, journey): a war machine of the enemy that climbed up on him in the war and never went home. It walks over his rock on four hooks and looks for you; it presses itself to the rock, its slit opens, three short arrows fly, one after the other.
// ironTick(level, list, o): hangs it into a level, beside whatever stands there, as giantBolts does (veteran-bolts.js): call it once, after giantFoes, giantBolts, tornArmour. How it looks: foe-tick-look.js, sounds: foe-tick-sound.js, its room: foe-tick-room.js.
//   list: {u, v} in the wall's own numbers (journey-rock.js), wall: its id if not the first one; or {x, y, z, n: [x, z]}: a place on the rock and the way out of it (a level that stands still). Its own numbers: tickRules.OWN.
//   o.again: s after which a new one comes (its room); else a beaten one stays beaten. level.ticks.set(list): another list, at once (the level editor).
// After its third arrow it is spent: it lies pressed to the rock for some seconds, its slit glows out, and the old cracks in its hooks glow: that is when and where to strike. An arrow of it shot out of the air goes back to it: no more arrows, and it is dazed for longer.
// Bullets ring off. Two of its hooks broken with the pick, and it falls off him. Nobody has to: whoever keeps out of the arrows' line gets past it.
// tickRules: how it walks, when it does what, whom it hits, how it is stopped (pure, Node-tested: foe-tick-tests.js). Its own metres: x along the wall to the right, y up, z out of it, 0 at its place on the rock.
const tickRules=(()=>{
  const {sin,cos,abs,min,max,hypot,sqrt,exp,PI,atan2,asin,floor}=Math;
  const mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],wrap=a=>a-2*PI*Math.round(a/(2*PI)),clamp=(v,a,b)=>max(a,min(b,v));
  // ---------- its form, as far as the rules need it ----------
  // Told in the units of its model (foe-tick-look.js), BIG metres each (times its size): z ahead, y away from the rock, x to its left. A leg: from its hip up to the knee (THIGH), a hook down into the rock (HOOK); FOOT: where that stands, seen from its middle (x, z). CUT: there a hook breaks, of its length.
  const BIG=1.5,HULL=[1.30,.98,1.68],HIP=[[.98,.05,.85],[-.98,.05,.85],[1,.05,-.85],[-1,.05,-.85]],FOOT=[[2.15,1.55],[-2.15,1.55],[2.05,-1.75],[-2.05,-1.75]],THIGH=1.35,HOOK=2.15,CUT=.7857,SNOUT=[0,.24,1.30],OUT=.42,BORE=[[-.23,.09],[.23,.09],[0,-.17]],LIPS=.62,SLIT=[0,.76,1.72];
  // HIGH: its middle over the rock as it walks, LOW: pressed to it.
  const HIGH=1.12,LOW=.68;
  // ---------- how it walks ----------
  // One hook at a time: it strains (PULL s) until it comes out of the rock, swings (SWING s), hangs over its place and is struck in. Only then the next one, after GAP. The body hangs between its hooks and is drawn after them: a spring that gives. STRIDE: so far in four steps, TURN: so far round (rad). LIFT: how high a hook is swung. ORDER: which leg after which.
  const PULL=.15,SWING=.43,GAP=.05,STRIDE=1.05,TURN=1.7,LIFT=.62,ORDER=[0,3,1,2];
  // ---------- when ----------
  // SIGN: it presses itself to the rock, its slit opens, orange: so long before the first arrow, always (s). ARROWS: so many, one every EACH s. It aims at the place where you were as the sign came, with all three (one who hangs comes only .7 m aside without striking anew: whatever crept after him would find him). FIX: so long before the first arrow it clicks fast.
  const SIGN=1,ARROWS=3,EACH=.62,FIX=.25;
  // NEAR: whoever is nearer than that to its middle (m) its barrels cannot reach: it draws back from him. (From there on it turns and shoots at him as at any other.) ASIDE, STEEP: so far its barrels turn beside straight ahead, and up and down (rad).
  const NEAR=3.3,ASIDE=.42,STEEP=.62;
  // After a fall, or a hit, none for CALM s, and only at one who has held on or stood for HELD s. SPARE: his next move is at least so long after the last arrow is there (s).
  const CALM=2,HELD=.35,SPARE=.3;
  // An arrow: it flies straight, and can be shot in the air: whoever aims no farther beside it than SHOT m (or SHOTS of the way there) has hit it. WIDE: so near to the middle line of a body it hits (m).
  const SHOT=.36,SHOTS=.024,WIDE=.34;
  // What a hit does: along the arrow's way, out of the wall, up (m/s): one can catch the wall again for about a second.
  const KNOCK=3.0,OFF=1.35,LIFTS=2.6;
  // ---------- how it is stopped ----------
  // HOLDS: so many strikes of the pick break a hook; BREAKS: so many broken hooks, and it falls. REEL: struck, it shudders so long (s). FLEES: a hook gone, it draws back from you so long, faster.
  const HOLDS=2,BREAKS=2,REEL=.75,FLEES=2.8;
  // SPENT: after its last arrow it lies still so long (s; while he moves that does not count: then nobody can strike). DAZED: so long if one of its arrows was shot down. YET: struck once, it lies there at least so long still: one strike leads to the next. HURT: a hook gone, it hangs there so long at least before it draws back.
  const SPENT=9.5,DAZED=12,YET=3,HURT=7;
  // Its own numbers, one by one: least, most, first. turn: which way it looks (degrees, 0: up, + to the right); roam: so far round its place it walks (m, 0: it stays); size; speed: how quick its steps are; wind: s from the last arrow until it can shoot again; fly: how fast an arrow is (m/s); sight: how far it sees (m).
  const OWN={turn:[-180,180,0],roam:[0,12,5],size:[.7,1.3,1],speed:[.6,1.6,1],wind:[2.5,15,5],fly:[6,20,11],sight:[12,45,32]},own=q=>{const o={};for(const k in OWN){const [a,b,c]=OWN[k],v=+q[k];o[k]=q[k]===undefined||!isFinite(v)?c:clamp(v,a,b);}return o;};

  // ---------- one of them ----------
  // h(x, y): how far out the rock stands there (m), null: there is none. from: [x, y]: it comes from there (a new one); else it stands at its place.
  // st: 'comes', 'walks' (winds up, walks about), 'aims' (turns to you), 'sign', 'fires', 'near' (you are too near: it draws back), 'spent' (left: s it still lies there), 'reels' (struck), 'flees', 'falls', 'gone'. P: where its hooks want to have it; c: where its middle is, a: which way it looks (0: along x), g: how the rock leans under it; pitch, roll, high: springs; feet: {at, st: 'stands', 'pulls', 'swings', off: broken, hits}; darts: arrows in the air.
  function make(q,h,from=null){
    const o=own(q),B=BIG*o.size,S={q,o,B,h,st:from?'comes':'walks',t:0,clock:0,P:{x:0,y:0,a:PI/2-o.turn*PI/180},home:[0,0],c:[0,0,0],v:[0,0,0],a:0,va:0,g:[0,0],pitch:0,vp:0,roll:0,vr:0,high:HIGH,vh:0,feet:[],gap:0,turnOf:0,goal:[0,0],head:0,wait:.6,load:1.5,seen:false,lost:9,look:0,set:0,open:0,out:0,yaw:0,tilt:0,kick:0,aim:null,shot:0,left:0,darts:[],hug:0,off:0,seed:1+(floor(abs((q.u||q.x||0)*37+(q.v||q.y||0)*91))%9973),last:-1,stall:0,events:[],stats:{signs:0,shots:0,hits:0,downs:0,steps:0}};
    if(from){S.P.x=from[0];S.P.y=from[1];S.P.a=atan2(-from[1],-from[0]);}S.a=S.head=S.P.a;S.goal=[S.P.x,S.P.y];
    S.feet=FOOT.map((f,i)=>{const p=spot(S,S.P,i);return {i,at:p,from:p,to:p,st:'stands',t:0,off:false,hits:0};});ground(S,1);const m=mean(S);S.c=[m.x,m.y,rest(S)];return S;
  }
  const rnd=S=>(S.seed=(S.seed*48271)%2147483647)/2147483647,say=(S,type,o)=>S.events.push({type,...o});
  const rock=(S,x,y)=>{const z=S.h(x,y);return z===null?S.base||0:z;};
  // Where hook i stands if its middle is at P: a place on the rock. on: so far ahead of that [x, y].
  function spot(S,P,i,on=[0,0]){let k=0;const [fx,fz]=FOOT[i],B=S.B,c=cos(P.a),s=sin(P.a),w=.10*sin(i*2.1+P.x*3.7),x=P.x+(-s*fx+c*(fz+w))*B+on[0],y=P.y+(c*fx+s*(fz+w))*B+on[1],m=rock(S,P.x,P.y);/* (over an edge: nearer) */for(;;k++){const u=mix(x,P.x,k*.2),v=mix(y,P.y,k*.2),z=rock(S,u,v);if(k>=3||abs(z-m)<1.3*B)return [u,v,z];}}
  // Where a hook is just now.
  function footAt(S,f){
    if(f.st==='stands')return f.at;if(f.st==='pulls'){const k=f.t/PULL;return [f.at[0],f.at[1],f.at[2]+.05*S.B*k*k];}
    const q=min(1,f.t/SWING),k=ease(0,.84,q),up=q<.66?sin(q/.66*PI/2):1-((q-.66)/.34)**2,p=mix3(f.from,f.to,k);p[2]=max(p[2],rock(S,p[0],p[1])*ease(0,.2,q)+p[2]*(1-ease(0,.2,q)))+up*LIFT*S.B;return p;
  }
  // Where its hooks hold its middle: {x, y, a}.
  function mean(S){
    let n=0,x=0,y=0,mx=0,my=0;const l=[];for(const f of S.feet){if(f.off)continue;const k=f.st==='swings'?.62*ease(0,1,f.t/SWING):0,p=[mix(f.at[0],f.to[0],k),mix(f.at[1],f.to[1],k)],[fx,fz]=FOOT[f.i];l.push([p,fx,fz]);n++;x+=p[0];y+=p[1];mx+=fx;my+=fz;}
    if(!n)return {x:S.c[0],y:S.c[1],a:S.a};x/=n;y/=n;mx/=n;my/=n;let A=0,C=0;for(const [p,fx,fz] of l){const u=p[0]-x,v=p[1]-y,e=fz-my,w=fx-mx;/* (a = 0: ahead is x, left is y) */C+=e*u+w*v;A+=e*v-w*u;}const a=atan2(A,C),c=cos(a),s=sin(a);
    return {x:x-(-s*mx+c*my)*S.B,y:y-(c*mx+s*my)*S.B,a};
  }
  // How the rock leans under it; how high its middle lies there.
  function ground(S,k){const B=S.B,c=S.c[2]||S.c[0]||S.c[1]?S.c:[S.P.x,S.P.y,0],r=1.5*B,a=(rock(S,c[0]+r,c[1])-rock(S,c[0]-r,c[1]))/(2*r),b=(rock(S,c[0],c[1]+r)-rock(S,c[0],c[1]-r))/(2*r);S.g[0]+=(clamp(a,-.75,.75)-S.g[0])*k;S.g[1]+=(clamp(b,-.75,.75)-S.g[1])*k;}
  function rest(S){const B=S.B,[x,y]=S.c[2]===0&&!S.c[0]&&!S.c[1]?[S.P.x,S.P.y]:S.c;let n=0,z=0;for(const f of S.feet)if(!f.off){n++;z+=mix(f.at[2],f.to[2],f.st==='swings'?.6*f.t/SWING:0);}const m=rock(S,x,y);z=n?(z/n+m)/2:m;let top=m;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])top=max(top,rock(S,x+u*B,y+v*B));return max(z+S.high*B,top+.46*B);}
  // Its own ways as it lies now: X to its left, Y away from the rock, Z ahead.
  function frame(S){
    if(S.axes)return S.axes;const Y0=unit([-S.g[0],-S.g[1],1]),f=[cos(S.a),sin(S.a),0],Z0=unit(plus(f,Y0,-dot(f,Y0))),X0=cross(Y0,Z0),p=S.pitch,r=S.roll,Z=plus([0,0,0],Z0,cos(p)),Z1=plus(Z,Y0,sin(p)),Y1=plus(plus([0,0,0],Y0,cos(p)),Z0,-sin(p)),X=plus(plus([0,0,0],X0,cos(r)),Y1,sin(r)),Y=plus(plus([0,0,0],Y1,cos(r)),X0,-sin(r));return {X,Y,Z:Z1};
  }
  const place=(S,m,A=frame(S))=>[0,1,2].map(i=>S.c[i]+(A.X[i]*m[0]+A.Y[i]*m[1]+A.Z[i]*m[2])*S.B),inside=(S,p,A=frame(S))=>{const d=plus(p,S.c,-1);return [dot(d,A.X)/S.B,dot(d,A.Y)/S.B,dot(d,A.Z)/S.B];};
  // Its barrels: the way they look, and where the mouth of one is.
  function barrel(S,i=2){const A=frame(S),y=S.yaw,t=S.tilt,D=[0,1,2].map(k=>A.Z[k]*cos(t)*cos(y)+A.X[k]*cos(t)*sin(y)+A.Y[k]*sin(t)),X=unit(cross(A.Y,D)),Y=cross(D,X),o=place(S,[SNOUT[0],SNOUT[1],SNOUT[2]+OUT*S.out-.20*S.kick],A),[a,b]=BORE[i];return {D,X,Y,o,mouth:[0,1,2].map(k=>o[k]+(X[k]*a+Y[k]*b+D[k]*LIPS)*S.B)};}
  // The knee of leg i whose hook stands at p: bent away from the rock.
  function knee(S,i,p,A=frame(S)){const B=S.B,H=place(S,HIP[i],A),d=plus(p,H,-1),a=THIGH*B,b=HOOK*B,l=min(a+b-.02,max(b-a+.02,hypot(...d))),u=unit(d),x=(a*a-b*b+l*l)/(2*l),q=sqrt(max(0,a*a-x*x)),v=unit(plus(A.Y,u,-dot(A.Y,u)));return {H,K:plus(plus(H,u,x),v,q)};}

  // ---------- each step ----------
  const go=(S,st)=>{S.st=st;S.t=0;S.set=0;},hands=S=>S.feet.filter(f=>!f.off).length;
  // May it stand there? Rock under all of it, that does not lean too much, with no step or edge in it that its legs could not make good. (Told against the slant it has there.)
  const LEANS=1,BUMP=.80;function good(S,x,y){const B=S.B,r=2.35*B,m=S.h(x,y),z=[];if(m===null)return false;let c=0,u=0,v=0;for(let i=0;i<8;i++){const t=i*PI/4,q=S.h(x+cos(t)*r,y+sin(t)*r);if(q===null)return false;z.push(q);c+=q/8;u+=q*cos(t)/4;v+=q*sin(t)/4;}return hypot(u,v)<LEANS*r&&abs(m-c)<BUMP*B&&z.every((q,i)=>abs(q-c-u*cos(i*PI/4)-v*sin(i*PI/4))<BUMP*B);}
  const way=(S,x,y)=>{const a=S.P.x,b=S.P.y,l=hypot(x-a,y-b),n=max(1,Math.ceil(l/.9));for(let i=1;i<=n;i++)if(!good(S,mix(a,x,i/n),mix(b,y,i/n)))return false;return true;};
  // Somewhere else within its bounds; off: away from there ([x, y]).
  function wander(S,away=null){
    const r=S.o.roam;if(r<.3)return false;for(let k=0;k<10;k++){let x,y;if(away){const a=atan2(S.P.y-away[1],S.P.x-away[0])+(rnd(S)-.5)*(.5+k*.35),l=S.B*(1.6+1.4*rnd(S));x=S.P.x+cos(a)*l;y=S.P.y+sin(a)*l;}else{const a=rnd(S)*2*PI,l=r*sqrt(rnd(S));x=S.home[0]+cos(a)*l;y=S.home[1]+sin(a)*l;if(hypot(x-S.P.x,y-S.P.y)<min(1.5*S.B,r*.6))continue;}
      if(hypot(x-S.home[0],y-S.home[1])>r+.01||S.you&&hypot(x-S.you[0],y-S.you[1])<3.6*S.B||!way(S,x,y))continue;S.goal=[x,y];return true;}return false;
  }
  // Would its shell at P come nearer than r to somebody? (Told on the wall: an oval.)
  const crowds=(S,P,you,r)=>{if(!you)return false;const u=you[0]-P.x,v=you[1]-P.y,c=cos(P.a),s=sin(P.a),z=(u*c+v*s)/(HULL[2]*S.B+r),x=(-u*s+v*c)/(HULL[0]*S.B+r);return z*z+x*x<1;};
  // The next hook: which, and where it goes.
  function next(S,e){
    const P=S.P,B=S.B,dx=S.goal[0]-P.x,dy=S.goal[1]-P.y,D=hypot(dx,dy),da=wrap(S.head-P.a),goes=D>.12*B,turns=abs(da)>.09,n=hands(S);let N={x:P.x,y:P.y,a:P.a},f=null,on=[0,0];
    if(goes||turns){
      const l=goes?min(D,STRIDE*B/4):0,ux=dx/(D||1),uy=dy/(D||1);N={x:P.x+ux*l,y:P.y+uy*l,a:P.a+(turns?clamp(da,-TURN/4,TURN/4):0)};
      if(crowds(S,N,e.at,.75)&&!crowds(S,P,e.at,.2)){N={...N,x:P.x,y:P.y};if(crowds(S,N,e.at,.75)){S.stall++;S.gap=.35;return;}}
      for(let k=0;k<4&&!f;k++){const i=ORDER[S.turnOf=(S.turnOf+1)%4];if(!S.feet[i].off)f=S.feet[i];}
      const m=min(max(0,D-l),STRIDE*B*.375)*(N.x!==P.x||N.y!==P.y?1:0);on=[ux*m,uy*m];const w={...N,a:N.a+clamp(wrap(S.head-N.a),-TURN*.375,TURN*.375)};S.P=N;f.to=spot(S,w,f.i,on);
    }else{let b=.30*B;for(const g of S.feet){if(g.off)continue;const p=spot(S,P,g.i),d=hypot(p[0]-g.at[0],p[1]-g.at[1]);if(d>b){b=d;f=g;}}if(!f)return;f.to=spot(S,P,f.i);}
    // (Never onto you, nor so far that its leg does not get there.)
    if(e.at){const d=[f.to[0]-e.at[0],f.to[1]-e.at[1]],l=hypot(...d);if(l<1.15){const k=l>.05?1.15/l:0,x=k?e.at[0]+d[0]*k:e.at[0]+1.15,y=k?e.at[1]+d[1]*k:e.at[1];f.to=[x,y,rock(S,x,y)];}}
    f.from=f.at;f.st='pulls';f.t=0;S.stats.steps++;S.roll+=0;S.vr+=(f.i%2?-1:1)*-.35;S.vp+=(f.i<2?-1:1)*.22;if(n<4)S.vh-=.35;
  }
  function gait(S,dt,e,pace){
    let f=S.feet.find(f=>f.st!=='stands');const T=dt*S.o.speed*pace*(S.hug>.3&&f?1.9:1);
    if(f){f.t+=T;
      if(f.st==='pulls'&&f.t>=PULL){f.st='swings';f.t=0;S.vr+=(f.i%2?-1:1)*.75;S.vp+=(f.i<2?-1:1)*-.5;S.vh+=.5;say(S,'pull',{at:f.at,i:f.i});}
      else if(f.st==='swings'&&f.t>=SWING){f.st='stands';f.at=f.to;f.t=0;S.gap=GAP;S.vh-=1.1;S.vr+=(f.i%2?-1:1)*-.55;S.vp+=(f.i<2?-1:1)*.40;say(S,'foot',{at:f.at,i:f.i});}
      return;}
    if((S.gap-=T)<=0&&!(S.hug>.3)&&!e.move)next(S,e);
  }
  // Springs: its middle hangs between the hooks and comes after them, a little too far, and back.
  function hang(S,dt,e){
    const was=[S.c,S.a,S.v],m=mean(S),B=S.B,sit=S.st==='sign'||S.st==='fires'||S.st==='spent'?1:S.hug,W=6.4,Z=.52,to=mix(HIGH,LOW,sit),w=sit?17:7.5;S.vh+=((to-S.high)*w*w-2*(sit?.55:.42)*w*S.vh)*dt;S.high+=S.vh*dt;S.high=max(LOW-.06,S.high);ground(S,1-exp(-dt*5));
    m.x=mix(S.P.x,m.x,.6);m.y=mix(S.P.y,m.y,.6);/* (half after its hooks, half after where it wants to be: else it staggers) */const v=[...S.v],c=[...S.c],z=rest(S);v[0]+=((m.x-c[0])*W*W-2*Z*W*v[0])*dt;v[1]+=((m.y-.05*B-c[1])*W*W-2*Z*W*v[1])*dt;v[2]+=((z-c[2])*169-2*.7*13*v[2])*dt;for(let i=0;i<3;i++)c[i]+=v[i]*dt;
    S.va+=(wrap(m.a-S.a)*W*W-2*Z*W*S.va)*dt;S.a+=S.va*dt;S.c=c;S.v=v;
    // A broken hook: there it hangs lower. (toward: which corner.)
    let p=S.st==='sign'||S.st==='fires'?-.05:S.st==='spent'?-.11:0/* (its head sinks) */,r=0;for(const f of S.feet){if(!f.off)continue;p+=(f.i<2?-1:1)*.13;r+=(f.i%2?1:-1)*-.15;}
    S.vp+=((p-S.pitch)*64-2*.32*8*S.vp)*dt;S.pitch=clamp(S.pitch+S.vp*dt,-.5,.5);S.vr+=((r-S.roll)*64-2*.30*8*S.vr)*dt;S.roll=clamp(S.roll+S.vr*dt,-.5,.5);
    // (It never swings into somebody.)
    S.axes=null;if(e.at){const g=skin(S,...e.at);if(g<.40&&g<(S.gapWas??9)-1e-4){[S.c,S.a]=was;S.v=[0,0,0];S.va=0;}S.gapWas=skin(S,...e.at);}
  }
  // dt; e: {you: your middle or null (nobody to shoot at), at: your middle wherever you are, line: [hip, shoulder] of you, air, holds, sees(from, to), calm: s until his next move (0: he moves), move, rest: s without an attack, busy: another danger is at you, rock(p): metres to what an arrow strikes, lands(p, d): what that is}.
  function step(S,dt,e){
    S.t+=dt;S.clock+=dt;S.axes=null;S.you=e.at||null;arrows(S,dt,e);S.kick*=exp(-dt*9);
    if(S.st==='gone')return;if(S.st==='falls')return falls(S,dt);
    const you=e.you,d=you?far(you,S.c):1e9,R=S.o,eye=place(S,SLIT);if((S.look-=dt)<=0){S.look=.1;S.seen=!!you&&d<R.sight&&e.sees(eye,you);}if(!you)S.seen=false;S.lost=S.seen?0:S.lost+dt;S.load=max(0,S.load-dt);
    // He moves, or is about to: it draws itself to the rock and holds on.
    const hug=e.move||e.calm<.45?1:0;S.hug+=clamp(hug-S.hug,-dt*2.2,dt*6);
    const near=!!e.at&&far(e.at,S.c)<NEAR*(.55+.45*S.o.size),to=you?atan2(you[1]-S.c[1],you[0]-S.c[0]):S.head;let pace=1;
    if(S.st==='comes'){S.head=atan2(-S.P.y,-S.P.x);S.goal=[0,0];pace=1.45;if(hypot(S.P.x,S.P.y)<.15*S.B){S.wait=.8;go(S,'walks');}}
    else if(S.st==='walks'){
      if(near&&S.seen)go(S,'near');else if(S.seen&&S.load<.9)go(S,'aims');
      else{const D=hypot(S.goal[0]-S.P.x,S.goal[1]-S.P.y);if(D>.4*S.B)S.head=atan2(S.goal[1]-S.P.y,S.goal[0]-S.P.x);else if(S.seen)S.head=to;if(D<.13*S.B&&(S.wait-=dt)<=0){S.wait=1+1.6*rnd(S);wander(S);}}
    }
    else if(S.st==='near'){S.head=to;pace=.92;if(!near||S.lost>1.4)go(S,'aims');else if((S.wait-=dt)<=0){S.wait=1.4;wander(S,e.at);}}
    else if(S.st==='flees'){pace=1.45;S.head=to;if(S.t>FLEES)go(S,near?'near':'aims');}
    else if(S.st==='reels'){pace=0;if(S.t>REEL){go(S,S.left>0?'spent':near?'near':'aims');S.wait=.3;}}
    else if(S.st==='spent'){pace=0;if(!e.move&&(S.left-=dt)<=0){S.left=0;S.wait=0;S.goal=[S.P.x,S.P.y];const hurt=(S.fled||0)!==S.off;S.fled=S.off;go(S,hurt?'flees':'walks');wander(S,hurt?e.at:null);say(S,'shut',{at:eye});}}
    else if(S.st==='aims'){
      const q=!!you&&points(S,you);S.goal=[S.P.x,S.P.y];S.head=q?S.P.a:to;/* (as soon as its barrels reach him it stands: else it steps round after him without end) */pace=1.5;if(near)go(S,'near');else if(S.lost>1.3||!you&&S.t>2)go(S,'walks');
      else{const still=S.feet.every(f=>f.st==='stands'),T=SIGN+EACH*(ARROWS-1)+d/R.fly,ok=q&&still&&S.seen&&S.load<=0&&!e.move&&e.rest<=0&&!e.busy&&e.holds>HELD&&e.calm>T+SPARE;S.set=ok?S.set+dt:0;
        if(S.set>.12){S.aim={at:[...you]};S.shot=0;S.stats.signs++;S.vh-=2.2;go(S,'sign');say(S,'sign',{at:eye});}}
    }
    else if(S.st==='sign'||S.st==='fires'){
      const n=S.shot,at=SIGN+n*EACH;pace=0;
      if(e.move&&!n){S.aim=null;S.load=.6;go(S,'aims');say(S,'off',{});}// (he moves, sooner than one could know: it does not shoot)
      else if(n>=ARROWS){if(S.t>at-EACH+.55)spent(S,SPENT);}
      else{
        if(S.t<SIGN-FIX)S.fixed=false;else if(!S.fixed){S.fixed=true;say(S,'fix',{at:eye});}
        if(S.t>=at)fire(S,e,n);}
    }
    // Its barrels and its slit.
    const fires=S.st==='sign'||S.st==='fires',lies=S.st==='spent'||S.st==='reels'&&S.left>0,o=fires||lies?1:S.st==='aims'&&S.seen?.16:0;S.open+=clamp(o-S.open,-dt*2.6,dt*(S.open<.2?4:3.4));S.out+=clamp((fires&&S.t>.22||S.st==='fires'||lies?1:0)-S.out,-dt*1.8,dt*3.2);
    const q=fires&&S.aim?aims(S,S.aim.at):S.st==='aims'&&you?aims(S,you):[0,0],k=1-exp(-dt*(fires?13:5));S.yaw+=(clamp(q[0],-ASIDE,ASIDE)-S.yaw)*k;S.tilt+=(clamp(q[1],-STEEP,STEEP)-S.tilt)*k;
    gait(S,dt,e,pace);hang(S,dt,e);
  }
  // Nothing more in its barrels (or one of its own arrows came back): it lies there.
  function spent(S,s){S.aim=null;S.load=max(S.load,S.o.wind);S.left=max(S.left,s);S.goal=[S.P.x,S.P.y];go(S,'spent');say(S,'spent',{at:place(S,SLIT)});}
  // How its barrels have to stand for a place: [aside, up]. points: they get there.
  function aims(S,p,low=0){const A=frame(S),o=place(S,[SNOUT[0],SNOUT[1]-low,SNOUT[2]+OUT*S.out],A),d=unit(plus(p,o,-1));return [atan2(dot(d,A.X),dot(d,A.Z)),asin(clamp(dot(d,A.Y),-1,1))];}
  const points=(S,p)=>{const [a,b]=aims(S,p,max(0,S.high-LOW))/* (as it will lie when it shoots: pressed to the rock) */;return abs(a)<ASIDE*.9&&abs(b)<STEEP*.9;};
  function fire(S,e,n){
    const o=barrel(S,n).mouth,d=unit(plus(S.aim.at,o,-1));S.st='fires';S.shot=n+1;S.kick=1;S.vp+=1.35;S.v=plus(S.v,d,-1.15);S.vh+=.4;S.stats.shots++;S.darts.push({i:n,p:o,d,v:S.o.fly*.55,t:0,from:o,s:0});say(S,'shot',{at:o,dir:d,i:n});
  }
  // Metres between the line of a body [a, b] and a piece of the arrow's way [p, q].
  function gap(a,b,p,q){let m=1e9;for(let i=0;i<=4;i++){const x=mix3(p,q,i/4),e=plus(b,a,-1),k=clamp(dot(plus(x,a,-1),e)/(dot(e,e)||1),0,1);m=min(m,far(x,plus(a,e,k)));}return m;}
  function arrows(S,dt,e){
    for(const w of [...S.darts]){
      w.t+=dt;w.v=min(S.o.fly,w.v+S.o.fly*4*dt);const l=w.v*dt,q=plus(w.p,w.d,l);let end=null;
      if(e.line&&!(e.rest>0)&&!e.move&&gap(...e.line,w.p,q)<WIDE)end='hit';else if(e.rock&&e.rock(plus(q,w.d,.55*S.B))<.02)end='land';else if(w.s>S.o.sight*1.7)end='lost';
      w.s+=l;w.p=q;if(!end)continue;S.darts.splice(S.darts.indexOf(w),1);if(end==='hit'){S.stats.hits++;say(S,'hit',{at:q,dir:w.d,i:w.i});}else if(end==='land'){const at=plus(q,w.d,.5*S.B);say(S,'land',{at,dir:w.d,i:w.i,...e.lands?e.lands(at,w.d):{in:'rock',n:[0,0,1]}});}else say(S,'lost',{});
    }
  }
  // Where a bullet's way (o, unit d) meets one of its arrows: {t, w} or null.
  function meetsArrow(S,o,d){let b=null;for(const w of S.darts){const m=plus(w.p,w.d,-.05*S.B),t=dot(plus(m,o,-1),d);if(t<.3)continue;const g=far(plus(o,d,t),m);if(g<max(SHOT,t*SHOTS)&&(!b||t<b.t))b={t,w};}return b;}
  function down(S,w){const i=S.darts.indexOf(w);if(i<0)return false;S.darts.splice(i,1);S.stats.downs++;const live=S.st!=='falls'&&S.st!=='gone';say(S,'down',{at:w.p,dir:w.d,v:w.v,i:w.i,to:live?place(S,SLIT):null});if(live&&S.st!=='reels'){S.vp-=1.6;S.vh+=1.2;spent(S,DAZED);}return true;}

  // HANGS: both its hooks gone it hangs by what is left, and everything holds its breath (s); then that slips, for SLIPS s, and it falls. LANDS: so long after that the blow comes up from below.
  const HANGS=.8,SLIPS=1.05,LANDS=1.75;
  // ---------- struck ----------
  // How far a way (o, unit d) goes until it passes a line [a, b] no farther off than r; Infinity: it does not.
  function meets(o,d,a,b,r){const e=plus(b,a,-1),w=plus(o,a,-1),A=dot(e,e),B=dot(e,d),C=dot(e,w),D=dot(d,w),q=A-B*B;let s=q>1e-6?clamp((C-B*D)/q,0,1):0;const t=max(0,dot(plus(plus(a,e,s),o,-1),d)),p=plus(o,d,t);s=clamp(dot(plus(p,a,-1),e)/A,0,1);return far(p,plus(a,e,s))<r?t:Infinity;}
  // The line of hook i: its knee, its bow, its point.
  function hook(S,i){const f=S.feet[i],p=footAt(S,f),{K}=knee(S,i,p),A=frame(S),B=S.B;return [K,plus(mix3(K,p,.52),A.Y,.20*B),p];}
  // Metres to its shell.
  function skin(S,x,y,z){
    const B=S.B,q=inside(S,[x,y,z]),l=hypot(...q);if(l>4)return (l-3.2)*B;const h=q[1]<0?q[1]*.5:q[1],a=HULL,k0=hypot(q[0]/a[0],h/a[1],q[2]/a[2]),k1=hypot(q[0]/a[0]/a[0],h/a[1]/a[1],q[2]/a[2]/a[2]);let d=k0<1e-3?-.9:k0*(k0-1)/k1;
    const u=abs(q[0])-.66,v=abs(h-.44)-.46,w=abs(q[2]-1.45)-.36,m=max(u,v,w),b=m<0?m:hypot(max(u,0),max(v,0),max(w,0));return min(d,b)*B;
  }
  // Where a way (o, unit d) first strikes it: {t, what: 'hook' (i), 'leg' or 'shell'} or null. pick: a hand's reach: the hooks are easier to find.
  function struck(S,o,d,pick=false,most=90){
    if(S.st==='gone'||S.st==='falls'&&S.t>1.5+HANGS)return null;const m=plus(S.c,o,-1),k=dot(m,d);if(k<-4.5*S.B||far(plus(o,d,max(0,k)),S.c)>4.4*S.B)return null;let b=null;const take=(t,what,i)=>{if(t<most&&(!b||t<b.t))b={t,what,i};};
    for(const f of S.feet){const [K,M,p]=hook(S,f.i),{H}=knee(S,f.i,p);take(meets(o,d,H,K,.17*S.B),'leg',f.i);if(f.off){take(meets(o,d,K,M,.14*S.B),'leg',f.i);continue;}take(meets(o,d,K,M,(pick?.24:.17)*S.B),pick?'hook':'leg',f.i);take(meets(o,d,M,p,(pick?.30:.15)*S.B)-(pick?.12:0),'hook',f.i);}
    for(let t=max(0,k-3*S.B),i=0;i<60&&t<k+3*S.B;i++){const e=skin(S,...plus(o,d,t));if(e<.02){take(t,'shell',-1);break;}t+=max(.02,e*.9);}
    return b;
  }
  // Where hook i is weak: there it cracks, and breaks.
  function weak(S,i,p){const {K}=knee(S,i,p),d=unit(plus(p,K,-1)),h=plus(frame(S).Y,plus(K,S.c,-1),.4/S.B),y=unit(plus(h,d,-dot(h,d)));return plus(mix3(K,p,CUT),y,.30*sin(CUT*PI)*(1-.3*CUT)*S.B);}
  // The pick on a hook: 'cracks', 'breaks', 'falls' (that was enough), or '': nothing.
  function strike(S,i){
    const f=S.feet[i];if(!f||f.off||S.st==='falls'||S.st==='gone')return '';f.hits++;const A=footAt(S,f),cut=weak(S,i,A),side=(i%2?1:-1);S.vr+=side*-1.1;S.vp+=(i<2?-1:1)*1.0;S.vh+=.9;S.aim=null;S.load=max(S.load,1.2);
    if(f.hits<HOLDS){S.left=max(S.left,YET);go(S,'reels');say(S,'cracks',{at:A,cut,i});return 'cracks';}
    f.off=true;f.st='stands';f.at=A;S.off++;S.vh-=2.4;say(S,'breaks',{at:A,cut,i});if(S.off<BREAKS){S.left=max(S.left,HURT);go(S,'reels');return 'breaks';}
    // It loses its hold: what is left of it tears through the rock, it swings out over them, and falls.
    go(S,'falls');S.fled=S.off;S.axes=frame(S);const l=S.feet.filter(f=>!f.off).map(f=>f.st==='stands'?f.at:f.to),p=l.reduce((a,q)=>plus(a,q,1/l.length),[0,0,0]);S.fall={p,v:0,w:.25,s:[0,0,0],k:null,free:false};say(S,'loses',{at:S.c});return 'falls';
  }
  const turned=(v,k,w)=>{const c=cos(w),s=sin(w),d=dot(v,k)*(1-c),x=cross(k,v);return [0,1,2].map(i=>v[i]*c+x[i]*s+k[i]*d);};
  function falls(S,dt){
    const F=S.fall,ax=F.axes=F.axes||S.axes||frame(S);S.open=max(0,S.open-dt*.7);S.hug=0;S.out=max(0,S.out-dt);const T=S.t-HANGS;
    if(T<0){S.c=plus(S.c,[.03*sin(S.t*58)*exp(-S.t*5),-.30,.10],dt/HANGS);if((F.rasp=(F.rasp||.12)-dt)<=0){F.rasp=.16;for(const f of S.feet)if(!f.off)say(S,'rasps',{at:f.at});}}
    else if(!F.free){
      // (Its middle turns down round the hooks that still hold, and away from the rock; they slip, faster and faster.)
      const r=plus(S.c,F.p,-1),l=hypot(...r)||1,down=[0,-1,.55],k=unit(cross(r,down));F.k=F.k||k;const s=hypot(...cross(mul(r,1/l),unit(down)));F.w+=dt*(2.2+4.2*s);const w=F.w*dt;F.v+=dt*(.8+5*T);const g=[0,-F.v*dt,0];F.p=plus(F.p,g);const c=plus(F.p,turned(r,k,w));F.s=mul(plus(c,S.c,-1),1/dt);S.c=c;for(const a of ['X','Y','Z'])ax[a]=turned(ax[a],k,w);F.k=k;
      for(const f of S.feet)if(!f.off)f.at=plus(f.at,g);const top=rock(S,S.c[0],S.c[1])+.55*S.B;if(S.c[2]<top)S.c[2]=top;if((F.rasp=(F.rasp||0)-dt)<=0){F.rasp=.05;for(const f of S.feet)if(!f.off)say(S,'rasps',{at:f.at});}
      if(T>SLIPS){F.free=true;F.s=[F.s[0]*.6,F.s[1],max(2.6,F.s[2]*.6+1.8)];F.w=max(1.5,min(2.8,F.w));say(S,'drops',{at:S.c,from:S.feet.filter(f=>!f.off).map(f=>f.at)});}
    }else{F.s[1]-=11*dt;S.c=plus(S.c,F.s,dt);for(const a of ['X','Y','Z'])ax[a]=turned(ax[a],F.k,F.w*dt);if(!F.down&&T>SLIPS+LANDS){F.down=true;say(S,'below',{at:S.c});}if(S.t>6.5+HANGS){go(S,'gone');say(S,'gone',{});}}
    S.axes=ax;
  }
  const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  // As at the beginning; from: a new one comes from there.
  function again(S,from=null){const n=make(S.q,S.h,from),{events}=S;for(const k of Object.keys(S))delete S[k];Object.assign(S,n,{events});}
  // One more solid at the end of the list of all that sticks in him (near.js: S.more, next); what is there stays. (veteran-layers.js makes that list anew out of copies: nobody finds his own entry in it again.)
  function joins(S,part,F){const e={part,F};let m=S.more;if(!m){S.more=e;return;}while(m.next)m=m.next;m.next=e;}
  // What is said to you, each line only as it is new, SAID s, then gone: 0: it aims at you (the first `told` times), 1: you are at one of its hooks (as you come to it, three times at most; gone as you leave it; never again once you have broken one), 2: your bullet rang off (twice), 3: it is spent (the first `told` times, unless you are at a hook already), 4: it has lost its hold. now: which one, or -1. An aim goes before all else.
  const SAID=4.5;
  function lines(told=3){
    const L={now:-1,left:0,n:[0,0,0,0,0],step(dt,{aims,near,broken,rung,lies=false,beaten=0}){
      const show=i=>{L.now=i;L.left=SAID;L.n[i]++;};if((L.left-=dt)<=0||L.now===1&&(!near||broken))L.now=-1;
      if(near&&!was.near)wants=true;if(!near||broken)wants=false;
      if(beaten>was.beaten)show(4);else if(aims&&!was.aims&&L.n[0]<told)show(0);else if(lies&&!was.lies&&L.n[3]<told&&!near)show(3);else if(L.now!==0&&wants&&L.n[1]<3){show(1);wants=false;}else if(L.now<0&&!aims&&rung>was.rung&&L.n[2]<2)show(2);
      was={aims,near,rung,lies,beaten};return L.now;}};let was={aims:false,near:false,rung:0,lies:false,beaten:0},wants=false;return L;
  }
  return {joins,lines,weak,HANGS,SLIPS,LANDS,SAID,BIG,HULL,HIP,FOOT,THIGH,HOOK,CUT,SNOUT,OUT,BORE,LIPS,SLIT,HIGH,LOW,PULL,SWING,STRIDE,TURN,SIGN,ARROWS,EACH,FIX,NEAR,ASIDE,STEEP,CALM,HELD,SPARE,SHOT,WIDE,KNOCK,OFF,LIFTS,HOLDS,BREAKS,REEL,FLEES,SPENT,DAZED,YET,HURT,OWN,own,make,step,footAt,frame,place,inside,barrel,knee,hook,skin,struck,strike,meetsArrow,down,again,good,way,spot,mean,mix,mix3,ease,dot,plus,mul,cross,unit,far,clamp,wrap};
})();

// ==================== in a level ====================
// It hangs itself round level.demo, level.surface, level.mayEdge; on the walking giant its shell is one more solid beside what is there (near.js: S.more).
// In shared files one line each, marked // TICK: level.js, world.js, index.html, veteran.js, journey.js (the trial word).
function ironTick(level,list,o={}){
  const R=tickRules,{hypot,min,max,abs,sin,cos,PI,random}=Math,{dot,plus,cross,unit}=R,CELL=.3;
  // Where each one's place is, in his part's metres: at: on the rock, X, Y, Z: its own ways. h(x, y): how far out the rock stands there.
  function one(q,i){
    const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],J=w?journeyRock.at(w):null,n=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),X=cross([0,1,0],n),b={i,q,X,Y:[0,1,0],Z:n,at:[q.x,q.y,q.z],part:w?w.part:null,memo:new Map()};
    // (Of his great shape: about where the rock is, until the fine cubes are there.)
    const plain=J?(x,y)=>J.high(q.u+x,q.v+y):null;if(J){const l=[];for(const e of [-3,-1.5,0,1.5,3])for(const f of [-3,0,3])l.push(plain(e,f));l.sort((a,c)=>a-c);const g=l[l.length>>1];b.high=(x,y)=>plain(x,y)-g;b.at=[w.n[0]*g+w.s[0]*q.u,q.v,w.n[1]*g+w.s[1]*q.u];}else b.high=()=>0;
    b.own=P=>{const d=[P[0]-b.at[0],P[1]-b.at[1],P[2]-b.at[2]];return [dot(d,X),d[1],dot(d,n)];};b.world=([x,y,z])=>[b.at[0]+X[0]*x+n[0]*z,b.at[1]+y,b.at[2]+X[2]*x+n[2]*z];b.into=v=>[dot(v,X),v[1],dot(v,n)];b.away=v=>[X[0]*v[0]+n[0]*v[2],v[1],X[2]*v[0]+n[2]*v[2]];
    // From outside in, until there is rock. (undefined: it is not made there yet.)
    const probe=(x,y)=>{const top=b.high(x,y)+6;let z=top;for(let k=0;k<90&&z>top-14;k++){const d=rocks(...b.world([x,y,z]));if(d>=NONE)return undefined;if(d<.012)return z;z-=max(.02,min(1,d*.75));}return null;};
    const node=(i,j)=>{const k=i*4096+j;let z=b.memo.get(k);if(z===undefined&&!b.memo.has(k)){z=rocks?probe(i*CELL,j*CELL):undefined;if(z===undefined)return b.high(i*CELL,j*CELL);b.memo.set(k,z);}return z;};
    b.h=(x,y)=>{const i=Math.floor(x/CELL),j=Math.floor(y/CELL),u=x/CELL-i,v=y/CELL-j,a=node(i,j),c=node(i+1,j),e=node(i,j+1),f=node(i+1,j+1);if(a===null||c===null||e===null||f===null)return null;return (a*(1-u)+c*u)*(1-v)+(e*(1-u)+f*u)*v;};
    return b;
  }
  let all=[];const S={fx:null,rings:0,rung:0,shake:0,rest:0,holds:0,fell:false,told:0,broken:0,beaten:0,hit:0,downs:0,on:0,list:list.slice()},NONE=7.5;
  let body=null,p=null,room=null,mine=-2,near=null,mute=false,rocks=null,scene_=null,sparks=null,shows=null;
  const on=()=>!body||body.S.here===mine&&!body.S.wait,at=q=>body?[q.x+body.S.at.x,q.y+body.S.at.y,q.z+body.S.at.z]:[q.x,q.y,q.z],here=P=>body?{x:P[0]-body.S.at.x,y:P[1]-body.S.at.y,z:P[2]-body.S.at.z}:{x:P[0],y:P[1],z:P[2]};
  // ---------- heard: from its side, less far off ----------
  function heard(v,P){if(!P||!p)return {v,pan:0};const q=here(P),d=[q.x-p.x,q.y-p.y-1.6,q.z-p.z],l=hypot(...d)||1;return {v:v/(1+max(0,l-5)/17),pan:l<2?0:(d[0]*cos(p.yaw)-d[2]*sin(p.yaw))/l};}
  const say=(k,v=1,P=null,o)=>{if(typeof audio!=='undefined'&&audio.part&&typeof tickSound!=='undefined')audio.part(tickSound.next(k),{...heard(v,P),rate:tickSound.RATE,...o});};
  // ---------- what is solid: its shell ----------
  function F(x,y,z,most=1e9){let d=most;for(const b of all){const T=b.S;if(!T||T.st==='falls'||T.st==='gone')continue;const q=b.own([x,y,z]),l=R.far(q,T.c)-3*T.B;if(l>=d)continue;d=min(d,l>1?l:R.skin(T,...q));}return d;}
  function whose(q,most=.16){if(!on())return null;const P=at(q);for(const b of all)if(b.S&&b.S.st!=='falls'&&b.S.st!=='gone'){const e=R.skin(b.S,...b.own(P));if(e<most&&!(rocks&&rocks(...P)<e-.02))return b;}return null;}
  level.more=level.more||[];level.more.push(F);// (a level that stands still asks this itself: foe-tick-room.js)
  const surface=level.surface,may=level.mayEdge;level.surface=(q,n)=>whose(q)?{kind:'bronze',tile:-1,lean:n.y<-.3}:surface(q,n);level.mayEdge=(x,y,z)=>!(may&&!may(x,y,z))&&!whose({x,y:y-.05,z},.3);
  // rocks: metres to the bare rock of him, and what else sticks in it (without these here).
  const solid=()=>rocks=rocks||(body?(x,y,z)=>{const q=near.parts.get(mine);if(!q)return 99;const d=near.own(q,x,y,z);let e=d;mute=true;for(let m=near.S.more;m;m=m.next)if(m.part===mine)e=min(e,m.F(x,y,z,e));mute=false;return e;/* (all that sticks in him there, but for their own shells: those are silent as long) */}:level.stone);
  const G=[0,0,0],grad=(P,e=.15,f=rocks)=>{const [x,y,z]=P;G[0]=f(x+e,y,z)-f(x-e,y,z);G[1]=f(x,y+e,z)-f(x,y-e,z);G[2]=f(x,y,z+e)-f(x,y,z-e);return unit(G);};
  const march=(a,d,most)=>{for(let t=0;t<most;){const e=rocks(a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t);if(e<.02)return t;t+=max(.05,min(4,e*.85));}return Infinity;},sees=(b,from,to)=>{const A=b.world(from),d=plus(b.world(to),A,-1),l=hypot(...d);return march(A,d.map(v=>v/l),l-.45)===Infinity;};
  // ---------- each step ----------
  const M=()=>body?body.jolts.M:room.giant?room.giant.M:room.course?room.course.M:null;
  function calm(tell){if(o.calm)return o.calm();if(tell)return tell.on?0:max(0,-tell.t);if(body)return body.S.walk.rate>0&&!body.S.calm?body.jolts.until():Infinity;const C=room.course;return C?C.due??0:Infinity;}
  const threat=()=>all.some(b=>b.S&&(b.S.st==='sign'||b.S.st==='fires'||b.S.darts.length)),others=()=>(level.busy||[]).some(f=>f!==threat&&f())||!!(room.cover&&room.cover.onYou&&room.cover.onYou())||!!(room.herds&&room.herds.some(H=>H.pack.list.some(c=>c.st==='crouch'||c.st==='leap')));(level.busy=level.busy||[]).push(threat);
  function you(dt){
    const s=room.climb.state,m=s.mode,hangs=m==='hang'||room.climb.active&&s.footed,stands=p.ground&&m==='free',swings=!!(room.sticks&&room.sticks.swinging),glides=!!(room.chute&&room.chute.open);
    if(!hangs&&!stands){if(p.vy<-6||m==='save'||m==='scrape')S.fell=true;S.holds=0;}else S.holds+=dt;if(S.fell){S.rest=R.CALM;if(hangs||stands)S.fell=false;}else S.rest=max(0,S.rest-dt);
    const h=p.crouch?1.1:1.65;return {P:at({x:p.x,y:p.y+(p.crouch?.6:1.05),z:p.z}),line:[at({x:p.x,y:p.y+h*.57,z:p.z}),at({x:p.x,y:p.y+h*.70,z:p.z})]/* (his chest only: what passes his legs or his head has missed him; else one step aside does not save him from an arrow out of a steep line) */,air:!hangs&&!stands,on:(hangs||stands)&&!swings&&!glides};
  }
  let puts=null;
  function step(dt){
    S.shake*=Math.exp(-dt*5);S.rings=max(0,S.rings-dt);if(!on())return;solid();if(body&&(near.S.puts||0)!==puts){puts=near.S.puts||0;S.rest=R.CALM;S.holds=0;}
    const y=you(dt),m=M(),tell=m?m.tell():null,c=calm(tell),other=others();
    for(const b of all){
      if(!b.S){b.S=R.make(b.q,b.h,b.comes&&b.q.from||null);b.comes=false;b.S.base=0;if(b.look)b.look.begin();}
      const T=b.S,e=b.e=b.e||{sees:(a,c)=>sees(b,a,c),rock:q=>rocks(...b.world(q)),lands:(q,d)=>{const P=b.world(q),n=grad(P,.3),s=surface(here(P),{x:n[0],y:n[1],z:n[2]});return {in:s.kind==='bronze'?'iron':s.kind==='wood'?'wood':'rock',n:b.into(n)};}};
      e.at=b.own(y.P);e.line=y.line.map(b.own);e.you=y.on?e.at:null;e.holds=S.holds;e.calm=c;e.move=tell&&tell.on?tell.q:null;e.rest=S.rest;e.busy=other||all.some(a=>a!==b&&a.S&&(a.S.st==='sign'||a.S.st==='fires'||a.S.darts.length));R.step(T,dt,e);
      for(const v of T.events.splice(0))tells(b,v);
      if(o.again&&T.st==='gone'&&T.t>o.again-7.3&&hypot(e.at[0]-(b.q.from||[0,0])[0],e.at[1]-(b.q.from||[0,0])[1])>8){b.S=null;b.comes=true;}
    }
    // Nobody stands on it: it shakes, and one slides off.
    const w=p.ground?whose({x:p.x,y:p.y-.05,z:p.z},.25):null;S.on=w?S.on+dt:0;if(w&&S.on>.45){S.on=0;const g=grad(at({x:p.x,y:p.y+.8,z:p.z}),.3),l=hypot(g[0],g[2])||1;w.S.vr+=2.2;w.S.vh+=1.6;say('shrug',.8,w.world(w.S.c));Object.assign(p,{vx:g[0]/l*2.6+(random()-.5),vy:2.2,vz:g[2]/l*2.6,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});}
  }
  // (The climbing room's chips and dust: a room built on it may have an fx of its own.)
  const chipsOf=r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;};
  function bits(P,D,n,k,o){const f=S.fx;if(!f)return;const q=here(P),m={x:D[0],y:D[1],z:D[2]};if(n)f.chips(q,m,n,o);if(k)f.dust(q,m,k,{size:.18,life:1.4});}
  const NEARBY=P=>{const q=here(P);return hypot(q.x-p.x,q.y-p.y-1,q.z-p.z);},IRON=()=>random()<.5?[.20,.20,.21]:[.30,.17,.09],FRESH=()=>{const k=.45+.25*random();return [k,k*.97,k*.92];};
  function tells(b,v){
    const T=b.S,P=b.world(v.at||T.c),D=v.dir?b.away(v.dir):null,n=v.n?b.away(v.n):b.Z,d=NEARBY(P);
    if(v.type==='pull'){say('pull',.55,P,{pitch:.94+.12*random()});if(d<26)bits(P,b.Z,3,1,{size:.04,life:1.1,speed:1.2});}
    else if(v.type==='foot'){say('foot',.9,P,{pitch:.93+.14*random()});if(d<26)bits(P,b.Z,5,2,{size:.045,life:1.1,speed:1.8});S.shake=max(S.shake,.30/(1+d*.22));}
    else if(v.type==='sign'){say('sign',1,P);S.told++;S.shake=max(S.shake,.35/(1+d*.12));}
    else if(v.type==='fix')say('fix',.9,P);
    else if(v.type==='shot'){say('shot',1,P,{pitch:.97+.05*v.i});S.shake=max(S.shake,.8/(1+d*.10));}
    else if(v.type==='down'){S.downs++;say('down',1,P);if(v.to){say('land',.8,b.world(v.to),{wait:.16});S.shake=max(S.shake,.5);}if(sparks)sparks(here(P));}
    else if(v.type==='spent'){say('spent',1,P);S.shake=max(S.shake,.4/(1+d*.12));}
    else if(v.type==='hit'){S.hit++;knock(b,D);say('hit',1);S.shake=1.4;}
    else if(v.type==='land'){say(v.in==='iron'?'ping':'land',1,P);if(v.in==='rock')bits(P,n,22,5,{size:.06,life:1.3,speed:3.2});else if(sparks)sparks(here(P));bits(P,n,8,0,{size:.03,life:1.1,speed:3,tint:IRON()});S.shake=max(S.shake,1.1/(1+d*.3));}
    else if(v.type==='shut')say('shut',.7,P);
    else if(v.type==='cracks'){say('crack',1,P);bits(P,b.Z,10,4,{size:.04,life:1.1,speed:2.4});bits(b.world(v.cut),b.Z,8,0,{size:.03,life:1.2,speed:2.2,tint:FRESH()});S.shake=max(S.shake,.6);}
    else if(v.type==='breaks'){S.broken++;say('break',1,P);bits(P,b.Z,18,6,{size:.05,life:1.3,speed:3.2});for(const t of [IRON(),FRESH(),FRESH()])bits(b.world(v.cut),b.Z,8,0,{size:.045,life:1.5,speed:3.2,tint:t});S.shake=max(S.shake,1.1);}
    else if(v.type==='loses'){S.beaten++;say('loses',1,P,{wait:R.HANGS});S.shake=max(S.shake,1.3);}
    else if(v.type==='rasps'){if(d<30)bits(P,b.Z,2,1,{size:.05,life:1.2,speed:2.2});}
    else if(v.type==='drops'){say('falls',1,null,{wait:R.LANDS});S.shake=max(S.shake,1.2);for(const q of v.from||[])bits(b.world(q),b.Z,26,8,{size:.09,life:1.9,speed:3.4});}
    // (It comes down far below: he himself feels it, and dust runs off his wall round you.)
    else if(v.type==='below'){S.shake=max(S.shake,1.5);const q=b.own(at({x:p.x,y:p.y,z:p.z}));for(let i=0;i<7;i++){const x=q[0]+(random()-.5)*7,y=q[1]+1.5+random()*4,z=b.h(x,y);if(z!==null)bits(b.world([x,y,z+.1]),b.Z,3,2,{size:.05,life:1.5,speed:.7});}}
    if(b.look)b.look.tell(v);
  }
  // Knocked off the wall: along the arrow's way, a little out and up; one can catch it again.
  function knock(b,D){
    const g=grad(at({x:p.x,y:p.y+1,z:p.z}),.3),l=hypot(g[0],g[2])||1,n=[g[0]/l,g[2]/l],k=min(0,D[0]*n[0]+D[2]*n[1]),x=(D[0]-n[0]*k)*R.KNOCK+n[0]*R.OFF,z=(D[2]-n[1]*k)*R.KNOCK+n[1]*R.OFF;
    if(room.sticks&&room.sticks.swinging&&room.sticks.letGo)room.sticks.letGo('hit');
    if(room.climb.active)room.climb.fling({x,y:R.LIFTS,z});else Object.assign(p,{vx:x,vy:R.LIFTS,vz:z,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});
    for(const h of room.climb.state.hands)h.cool=0;S.fell=true;S.rest=R.CALM;
  }
  // ---------- the pick: on its hooks; bullets: they ring off it, but break its arrows ----------
  let other=null;
  function rayHits(a,d){
    let best=null;if(!on())return null;const A=at({x:a[0],y:a[1],z:a[2]});
    for(const b of all){
      const T=b.S;if(!T||T.st==='gone')continue;const oA=b.own(A),oD=b.into(d),w=R.meetsArrow(T,oA,oD),h=R.struck(T,oA,oD,false),near=R.struck(T,oA,oD,true,2.6);let hit=null;
      if(w&&!(h&&h.t<w.t-1))hit={dist:max(0,w.t-.1),what:'arrow',w:w.w};else if(near&&near.what==='hook')hit={dist:max(0,near.t-.08),what:'hook',i:near.i};else if(h)hit={dist:max(0,h.t-.07),what:h.what,i:h.i};
      if(hit&&hit.dist<(best?best.dist:Infinity))best={...hit,foe:b,shut:true,tick:true,at:[0,1,2].map(i=>A[i]+d[i]*hit.dist)};
    }
    return best;
  }
  // -> true: something is broken.
  function strikes(h,how){
    const q=here(h.at),b=h.foe,T=b.S,n=b.Z;
    if(h.what==='arrow')return R.down(T,h.w)&&(T.events.length&&T.events.splice(0).forEach(v=>tells(b,v)),true);
    if(how==='pick'){if(h.what==='hook'&&R.strike(T,h.i)){if(shows)shows.few(q);T.events.splice(0).forEach(v=>tells(b,v));return false;}if(typeof audio!=='undefined'&&audio.climbBounce)audio.climbBounce();if(shows)shows.few(q);return false;}
    // A bullet: sparks, a short ring, no mark on the crosshair: it did nothing. And what does is said.
    S.rung++;S.rings=5;if(shows)shows.none();say('ping',1,h.at,{v:max(.5,heard(1,h.at).v),pitch:.92+.16*random()});if(b.look)b.look.tell({type:'rings',at:b.own(h.at)});return false;
  }
  // ---------- the play ----------
  const LINES=['Its slit opens: it aims at you. Out of its line, or shoot an arrow','Strike a hook: twice, and it breaks. Two broken: it falls','Bullets do nothing to it. Shoot its arrows, break two of its hooks','It is spent, its hooks glow: go and strike one','It has lost its hold. The way is free'],demo=level.demo;
  const joined=new Set();
  function raise(){
    for(const b of all)if(b.look)b.look.gone();all=S.list.map(one);for(const b of all){b.S=null;if(scene_&&typeof tickLook!=='undefined'&&(level.world||level.outside))b.look=tickLook(scene_,level,b);}
    if(body&&all[0]){mine=body.part(all[0].part);const n=mine;if(!joined.has(n)){joined.add(n);R.joins(near.S,n,(x,y,z,most=1e9)=>mine===n&&!mute?F(x,y,z,most):most);}}
  }
  level.demo=(scene,q,fight)=>{
    room=demo(scene,q,fight);p=q;scene_=scene;body=level.body||null;near=body&&body.near;const base=room;if(typeof tickSound!=='undefined'&&typeof audio!=='undefined')tickSound.ready();raise();
    const v3=typeof THREE!=='undefined'?new THREE.Vector3():null;sparks=fight&&fight.spark?q=>{for(let i=0;i<3;i++)fight.spark(v3.set(q.x,q.y,q.z),'rock',16);}:null;shows={few:q=>sparks&&fight.spark(v3.set(q.x,q.y,q.z),'rock',14),none:()=>{if(fight&&fight.state)fight.state.hit=0;}};S.fx=chipsOf(base);
    other=level.foes;level.foes={rayHit(a,d){const x=other?other.rayHit(a,d):null,y=rayHits(a,d);return y&&(!x||y.dist<x.dist)?y:x;},shoot:(h,how)=>h.tick?strikes(h,how):other.shoot(h,how)};
    // (Three lines, each only as it is new: R.lines.)
    const own=level.hints.length-5,part=level.part;level.hints.splice(own,0,...LINES);const says=R.lines(o.told),atHook=()=>on()&&all.some(b=>{const T=b.S;if(!T||T.st==='falls'||T.st==='gone'||T.st==='comes')return false;const q=b.own(at({x:p.x,y:p.y+1.2,z:p.z}));return T.feet.some(f=>!f.off&&R.far(f.at,q)<2.3);});
    level.part=a=>says.now>=0?own+says.now:part(a);const urgent=level.urgent;level.urgent=()=>!!(urgent&&urgent())||says.now>=0;/* (before the gun's own line, too: else nobody who shoots at it reads what does nothing) */
    let last=typeof performance!=='undefined'?performance.now():0,clock=0;
    return Object.assign(Object.create(base),{ticks:level.ticks,update(dt){base.update(dt);step(dt);says.step(dt,{aims:on()&&threat(),near:atHook(),broken:S.broken>0,rung:S.rung,lies:on()&&all.some(b=>b.S&&b.S.st==='spent'),beaten:S.beaten});},
      key(code){if(code==='Minus')for(const b of all){b.S=null;b.comes=false;}return base.key(code);},
      halt(){if(base.halt)base.halt();if(typeof audio!=='undefined'&&audio.partLoop)audio.partLoop('tick',null,0);},
      view(camera){base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-last)/1000);last=now;clock+=dt;if(S.shake>.01){const k=S.shake,t=clock*47;camera.position.x+=sin(t)*k*.02;camera.position.y+=sin(t*1.31+1)*k*.026;camera.rotation.z+=sin(t*.9)*k*.010;}
        // (The nearest arrow in the air is heard: it hisses, higher as it comes near.)
        if(typeof audio!=='undefined'&&audio.partLoop&&typeof tickSound!=='undefined'){let n=null,l=1e9;if(on())for(const b of all)if(b.S)for(const w of b.S.darts){const P=b.world(w.p),q=here(P),e=hypot(q.x-p.x,q.y-p.y-1.5,q.z-p.z);if(e<l){l=e;n=P;}}const h=n?heard(1,n):{v:0,pan:0};audio.partLoop('tick',tickSound.next('fly'),n?1.5/(1+l/5):0,h.pan,n?1.25-min(.35,l*.02):1,tickSound.RATE);}
        const part=body?near.parts.get(mine):null,shown=body?on()||body.S.here>=0:true;for(const b of all)if(b.look)b.look.view(camera,dt,part,shown);}});
  };
  // ---------- for the level editor ----------
  // May one stand there? '' yes; 'rock': there is none under a part of it; 'edge': a step or an edge is in it; 'far': his rock is not made there yet.
  function fits(q){solid();const b=one(q,0),o=R.own(q),T={B:R.BIG*o.size,h:b.h},h=b.h(0,0);if(body&&!b.memo.size)return 'far';if(h===null)return 'rock';for(let i=0;i<8;i++)if(b.h(Math.cos(i*PI/4)*2.35*T.B,Math.sin(i*PI/4)*2.35*T.B)===null)return 'rock';return R.good(T,0,0)?'':'edge';}
  return level.ticks={get all(){return all;},S,F,whose,step,rayHits,strikes,fits,get rocks(){return solid();},set(l){S.list=l.slice();if(room)raise();}};
}
// To try it on him: ?level=veteran&tick=1, ?level=journey&climb=knee&tick=1 (also foot, hip, core, head): above the first ledge or camp of that climb, at the nearest place inside its edge where it can stand.
ironTick.at=(level,id)=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],c=q.camps?q.camps[0]:q.ledges&&q.ledges[0];if(!c)return null;const J=journeyRock.at(q);let b=null;for(let v=c.v+11;v<=c.v+34;v+=1.5)for(let u=c.u-24;u<=c.u+24;u+=1.5){if(J.shut(u,v)>-2.5)continue;const g=J.high(u,v);if(!tickRules.good({B:tickRules.BIG,h:(x,y)=>J.high(u+x,v+y)-g},0,0))continue;const s=Math.abs(v-c.v-16)+Math.abs(Math.abs(u-c.u)-8)*.6;if(!b||s<b.s)b={s,u,v};}return b?{u:b.u,v:b.v,wall:q.id,roam:4}:null;};
if(typeof module!=='undefined')module.exports={tickRules,ironTick};
