'use strict';
// THE BRONZE MOUTH (?level=mouth; &mouth=1 on ?level=veteran): a great cannon hit him long ago and stayed; his rock and roots have closed round it. His own warmth lights it, and it spits burning pieces of him: one way only, always the same, in a rhythm. One passes between two shots.
// bronzeMouth(level, list, o): hangs them into a level, beside whatever stands there, as giantBolts does (veteran-bolts.js): once, before the play begins, after giantFoes, giantBolts, tornArmour. How it looks: bronze-mouth-look.js, sounds: bronze-mouth-sound.js, its room: bronze-mouth-room.js.
//   list: plain numbers (bronzeRules.NUMBERS: least, most, first): {u, v: where it sticks in him, in the wall's own numbers (aside, up; m); turn: which way along the wall it looks (degrees: 0 right, 90 up, 180 left, -90 down); far: how far it throws (m); every: so long from shot to shot (s); at: where in its time it begins (0..1), for several beside each other; quiet: so long a bomb in its mouth keeps it quiet (s); size; wall: its id if not the first one};
//     or {x, y, z, n: [x, z]}: a place on the rock and the way out of it (a level that stands still).
// level.mouths: {all, set(list): others, at once (the level editor), fits(entry) -> '' or why it cannot be there, way(entry): where its pieces fly}.
// Nothing beats it, bullets ring off. A bomb in its mouth: quiet for a while. Its own smoke and the black, burnt place where it always strikes tell where not to hang.
// bronzeRules: its form as far as it is solid, where it throws, when, whom it hits (pure, Node-tested: bronze-mouth-tests.js). Its own metres: x along the wall to the right, y up, z out of it, 0 at the rock where it sticks.
const bronzeRules=(()=>{
  const {sin,cos,abs,min,max,hypot,sqrt,exp,PI,floor}=Math;
  const mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  const NUMBERS={turn:[-180,180,-160],far:[7,20,12],every:[3.4,9,5],at:[0,1,0],quiet:[8,60,20],size:[.7,1.3,1]};
  const read=q=>{const o={};for(const k in NUMBERS){const [a,b,c]=NUMBERS[k],v=+q[k];o[k]=q[k]===undefined||q[k]===null||!isFinite(v)?c:max(a,min(b,v));}return o;};

  // ---------- when ----------
  // SIGN: its fire goes white and it draws back: so long before each shot, always (s). SPEED: of what it throws (m/s), FALL: how it sinks on its way (m/s2): slow and heavy. LAG: so long after one of his moves its time begins anew; SPARE: his next move is at least so far off when the piece strikes; CALM: s after a fall in which it spares you. WAKES: so long its fire takes to come back after a bomb. LONG: a piece that strikes nothing is gone after that (s).
  const SIGN=1.25,SPEED=9.5,FALL=3.2,LAG=.9,SPARE=.35,CALM=2,WAKES=2.6,LONG=3.4;
  // ---------- whom it hits ----------
  // SIZE: of the piece (half as thick; m), BODY: half as thick is who hangs there; BURST: so far round the place where it breaks (the burnt place is a little wider: who is out of the black is safe). KNOCK along its way, OFF the wall, LIFT up (m/s): one can catch the wall again for about a second.
  const SIZE=.60,BODY=.34,BURST=1.45,KNOCK=2.6,OFF=1.7,LIFT=2.3;
  // Metres from a place to who hangs or stands there (P: his middle; he is upright).
  const gap=(c,P)=>hypot(c[0]-P[0],c[1]-max(P[1]-.70,min(P[1]+.55,c[1])),c[2]-P[2])-BODY;

  // ---------- its form ----------
  // MOUTH: from where it sticks to its lips (m, along its barrel), BACK: so far it goes on behind; STAND: so far off the rock its middle lies; GLIDE: so far off the rock it aims there: so its pieces come in low over the wall, there where one hangs.
  const MOUTH=3.75,BACK=1.6,STAND=1.75,GLIDE=.40;
  // n: its numbers, out(x, y): how far the rock stands out there. -> {n, k, A: where it sticks, X, U, D: across, over, along its barrel, M: its lips, v: how fast a piece leaves, e: its way along the wall}
  function lay(n,out){
    const a=n.turn*PI/180,e=[cos(a),sin(a)],k=n.size,mid=l=>l.sort((a,b)=>a-b)[l.length>>1],at=s=>out(e[0]*s,e[1]*s);
    const foot=mid([at(0),at(-1.2*k),at(1.2*k),out(-e[1]*k,e[0]*k),out(e[1]*k,-e[0]*k)]),low=mid([.40,.50,.60,.70,.80].map(s=>at(n.far*s)));
    const P=[e[0]*n.far,e[1]*n.far,low+GLIDE],rise=max(0,max(at(2*k),at(3*k),at(4*k))+1.45*k-foot-STAND*k*.8),A=[0,0,foot+STAND*k+min(2,rise)];let D=unit([e[0],e[1],0]),M,v;
    for(let i=0;i<9;i++){M=plus(A,D,MOUTH*k);const up=out(M[0],M[1])+1.55*k-M[2];if(up>0){A[2]+=up;M[2]+=up;}/* (its lips free of the rock) */const T=far(P,M)/SPEED;v=[(P[0]-M[0])/T,(P[1]-M[1])/T+.5*FALL*T,(P[2]-M[2])/T];D=unit(v);}
    const X=unit(cross(abs(D[1])>.93?[0,0,1]:[0,1,0],D)),U=cross(D,X);return {n,k,A,X,U,D,M,v:D.map(q=>q*hypot(...v)),e,foot};
  }
  const path=(L,t)=>[L.M[0]+L.v[0]*t,L.M[1]+L.v[1]*t-.5*FALL*t*t,L.M[2]+L.v[2]*t],going=(L,t)=>unit([L.v[0],L.v[1]-FALL*t,L.v[2]]);
  // Where it strikes: rock(place): metres to all that is solid, without the mouth itself. -> {T: after so long (s), to, hits: false: nothing}
  function strikes(L,rock){
    const r=SIZE*L.k*.72,s=hypot(...L.v);let t=.05;for(let i=0;i<400&&t<LONG;i++){const d=rock(path(L,t))-r;if(d<.02)return {T:t,to:path(L,t),hits:true};t+=max(.006,d*.8/(s+FALL*t));}
    return {T:LONG,to:path(L,LONG),hits:false};
  }
  // His rock has closed round it: a hump, told from its middle A: how thick it is that way (d: unit). It ends at the barrel (front), swells over it like a brow, runs out on the wall.
  const hash=(x,y,z)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(z),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const f=c=>mix(mix(hash(i,j,k+c),hash(i+1,j,k+c),u),mix(hash(i,j+1,k+c),hash(i+1,j+1,k+c),u),v);return mix(f(0),f(1),w);};
  function hump(L,d,fine=true){
    const c=dot(d,L.D),s=sqrt(max(0,1-c*c)),top=max(0,d[1]),q=max(0,d[2]),w=1.86+.42*top+.12*q,f=c>0?1.02+.62*top+.10*q:2.75,b=1/hypot(c/f,s/w)*(1+.75*ease(.10,-.62,d[2])),x=d[0]*1.9+L.A[2],y=d[1]*1.9+7,z=d[2]*1.9+3;
    let r=b*(1+.34*(noise(x,y,z)-.5)+.16*(noise(x*2.3+5,y*2.3,z*2.3)-.5));if(fine){const g=1-abs(noise(x*1.25+9,y*1.25,z*1.25)-.5)*2;r-=.20*ease(.90,.985,g)*min(1,b*.5);r+=.075*(noise(x*5.2,y*5.2,z*5.2)-.5);}return r*L.k;
  }
  // (The same from a table: it is asked for thousands of times a second. a: round the barrel, th: from where it looks.)
  const NA=160,NT=80;
  function thick(L,a,c,s){
    if(!L.table){const t=L.table=new Float32Array((NA+1)*(NT+1));for(let j=0;j<=NT;j++)for(let i=0;i<=NA;i++){const b=i/NA*2*PI,q=j/NT*PI,x=cos(b)*sin(q),y=sin(b)*sin(q),z=cos(q);t[j*(NA+1)+i]=hump(L,[0,1,2].map(g=>L.X[g]*x+L.U[g]*y+L.D[g]*z));}}
    const u=(a<0?a+2*PI:a)/(2*PI)*NA,v=Math.atan2(s,c)/PI*NT,i=min(NA-1,floor(u)),j=min(NT-1,floor(v)),f=u-i,g=v-j,o=j*(NA+1)+i,t=L.table;return (t[o]*(1-f)+t[o+1]*f)*(1-g)+(t[o+NA+1]*(1-f)+t[o+NA+2]*f)*g;
  }
  // Metres to it, in its own metres. what: 'bronze' or 'stone' (his rock round it).
  let what='stone';
  function solid(L,x,y,z){
    what='stone';const p=[x-L.A[0],y-L.A[1],z-L.A[2]],k=L.k,l=sqrt(p[0]*p[0]+p[1]*p[1]+p[2]*p[2])||1e-6;if(l>6*k)return l-5*k;
    const a=dot(p,L.D)/k,b=dot(p,L.X)/k,c=dot(p,L.U)/k,r=sqrt(b*b+c*c),R=a<3.0?1.0:a<3.72?mix(.95,1.22,(a-3)/.72):1.20,e=r-R,g=max(a-3.84,-BACK-a),m=(e>0&&g>0?hypot(e,g):max(e,g))*k*.86,h=(l-thick(L,Math.atan2(c,b),a,r))*.62;
    if(m<h){what='bronze';return m;}return h;
  }
  // Is that place in its mouth (a bomb)? wide: or right before it, as it goes off.
  function inMouth(L,P,wide){const p=plus(P,L.A,-1),a=dot(p,L.D)/L.k,r=hypot(dot(p,L.X),dot(p,L.U))/L.k;return wide?a>2.4&&a<5.4&&r<1.35:a>2.2&&a<4.25&&r<1.12;}
  // Where a ray (unit d) first strikes it: {t, what} or null.
  function struck(L,o,d,most=90){
    const p=plus(o,L.A,-1),b=dot(p,d),q=b*b-dot(p,p)+30*L.k*L.k;if(q<0)return null;const w=sqrt(q);if(w<b)return null;
    for(let t=max(0,-b-w),i=0;t<min(most,w-b)&&i<300;i++){const e=solid(L,o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(e<.03)return {t,what};t+=max(.03,e*.95);}
    return null;
  }

  // ---------- one of them ----------
  // st: 'rests' (its fire is low; t: since its last shot), 'sign', 'quiet' (a bomb), 'wakes'. fly: what is in the air: {t, T, to, hits}. n: shots so far.
  const make=n=>({n,st:'rests',t:n.at*(n.every-SIGN),fly:[],shots:0,signs:0,hits:0,bursts:0,events:[]});
  const say=(S,type,o)=>S.events.push({type,...o});
  // From his move on: so its time begins anew, for each of them always the same (at).
  const first=n=>n.every-SIGN-LAG-n.at*n.every*.5;
  // e: {L: how it lies, calm: s until his next move, move: he moves, strike(): where a piece strikes now (strikes), you: your middle or null (nobody there), spares: you are just falling, or have (CALM): it hits you not, clear(a, b): nothing solid between, far: nobody is near enough to see it}.
  function step(S,dt,e){
    const n=S.n,L=e.L;if(S.fly.length)flies(S,dt,e);S.t+=dt;
    if(S.st==='quiet'){if(S.t>=n.quiet){S.st='wakes';S.t=0;say(S,'wakes',{at:L.M});}return;}
    if(S.st==='wakes'){if(S.t>=WAKES){S.st='rests';S.t=n.every-SIGN-.5;}return;}
    if(S.st==='sign'){
      if(e.move){S.st='rests';S.t=first(n);say(S,'off',{at:L.M});return;}// (he moves, sooner than one could know: it chokes)
      if(S.t>=SIGN){const s=e.strike();S.st='rests';S.t=0;S.shots++;S.fly.push({t:0,...s});say(S,'shot',{at:L.M,dir:L.D,to:s.to,T:s.T});}return;
    }
    if(e.move){S.t=min(S.t,first(n));return;}
    if(S.t<n.every-SIGN)return;
    // (Who has just fallen into its line gets time to go.)
    const s=e.strike();if(e.far||!(e.calm>SIGN+(s.hits?s.T:.5)+SPARE)||e.spares&&e.you&&inLine(L,s,e.you)){S.t=n.every-SIGN;return;}
    S.st='sign';S.t=0;S.signs++;say(S,'sign',{at:L.M});
  }
  // Is he in its line, or where it strikes?
  function inLine(L,s,P,more=.5){if(s.hits&&gap(s.to,P)<BURST*L.k+more)return true;const n=24;for(let i=0;i<=n;i++)if(gap(path(L,s.T*i/n),P)<SIZE*L.k+more+.15)return true;return false;}
  function flies(S,dt,e){
    const L=e.L;for(const q of [...S.fly]){
      const t0=q.t,end=q.t+dt>=q.T,t1=min(q.T,q.t+dt);q.t+=dt;let hit=false;
      if(e.you&&!e.spares&&!e.move)for(let i=1;i<=4&&!hit;i++){const c=path(L,t0+(t1-t0)*i/4);if(gap(c,e.you)<SIZE*L.k){hit=true;S.hits++;say(S,'hit',{at:c,dir:going(L,t1)});}}
      if(!hit&&!end)continue;S.fly.splice(S.fly.indexOf(q),1);if(hit)continue;if(!q.hits)continue;
      S.bursts++;say(S,'burst',{at:q.to,dir:going(L,q.T)});
      if(e.you&&!e.spares&&!e.move&&gap(q.to,e.you)<BURST*L.k&&e.clear(q.to,e.you)){S.hits++;const d=plus(e.you,q.to,-1);say(S,'hit',{at:e.you,dir:unit(plus(unit([d[0],0,d[2]]),going(L,q.T),.6)),burst:true});}
    }
  }
  // A bomb in its mouth. -> false: it has only just swallowed one.
  function gulp(S,at){if(S.st==='quiet'&&S.t<.6)return false;S.st='quiet';S.t=0;say(S,'gulp',{at});return true;}
  // How hot its fire is as one sees it: 0 dark .. .3 red .. 2 white. (It breathes; while it rests it grows a little from shot to shot: so one can count along.)
  function heat(S){
    const n=S.n,t=S.t,rest=max(.1,n.every-SIGN);if(S.st==='quiet')return .0;if(S.st==='wakes')return .30*ease(.2,WAKES,t)*(.55+.45*sin(t*21)*sin(t*7.3));
    if(S.st==='sign')return .38+1.65*ease(.0,SIGN*.92,t);return .22+.16*ease(0,1,t/rest)+.05*sin(t*2.6)+(S.shots?1.5*exp(-t*2.2):0);
  }
  return {NUMBERS,read,SIGN,SPEED,FALL,LAG,SPARE,CALM,WAKES,LONG,SIZE,BODY,BURST,KNOCK,OFF,LIFT,MOUTH,BACK,STAND,GLIDE,gap,lay,path,going,strikes,hump,solid,inMouth,struck,make,step,first,inLine,gulp,heat,mix,ease,dot,plus,cross,unit,far,noise,hash,get what(){return what;}};
})();

// ==================== in a level ====================
// It hangs itself round level.demo, level.surface, level.mayEdge, level.foes; on the walking giant they are one more solid beside what is there (near.js: S.more).
// In shared files one line each, marked // MOUTH: index.html, level.js, world.js, veteran.js (the trial word).
function bronzeMouth(level,list,o={}){
  if(level.mouths){level.mouths.set([...level.mouths.list,...list]);return level.mouths;}
  const R=bronzeRules,{hypot,min,max,abs,sin,cos,PI,exp,random}=Math,{dot,plus,cross,unit}=R;
  // ---------- where each stands, in his part's metres: at: the rock where it sticks, X, Y, Z: its own ways ----------
  function build(q,i){
    const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],J=w?journeyRock.at(w):null,Z=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),X=cross([0,1,0],Z),n=R.read(q),b={i,q,n,S:R.make(n),X,Y:[0,1,0],Z,at:J?[w.n[0]*J.high(q.u,q.v)+w.s[0]*q.u,q.v,w.n[1]*J.high(q.u,q.v)+w.s[1]*q.u]:[q.x,q.y,q.z],part:w?w.part:null,mine:-2};
    b.own=P=>{const d=[P[0]-b.at[0],P[1]-b.at[1],P[2]-b.at[2]];return [dot(d,X),d[1],dot(d,Z)];};b.world=([x,y,z])=>[b.at[0]+X[0]*x+Z[0]*z,b.at[1]+y,b.at[2]+X[2]*x+Z[2]*z];b.into=v=>[dot(v,X),v[1],dot(v,Z)];b.away=v=>[X[0]*v[0]+Z[0]*v[2],v[1],X[2]*v[0]+Z[2]*v[2]];
    // How far the rock stands out there. (On the giant his smooth face as it is told from outside; what is really there is asked for as it shoots.)
    b.told=(x,y)=>{if(J){const P=b.world([x,y,0]),u=P[0]*w.s[0]+P[2]*w.s[1];return J.high(u,P[1])-J.high(q.u,q.v);}return march(b,x,y,level.stone);};
    b.L=R.lay(n,b.told);b.big=(R.MOUTH+3)*n.size;return b;
  }
  function march(b,x,y,F){let z=7;for(let k=0;k<90&&z>-8;k++){const d=F(...b.world([x,y,z]));if(d<.01)break;z-=max(.02,d*.7);}return z;}
  let all=[],body=null,near=null,p=null,room=null,was=null,scene=null,chips=null,sparks=null,none=()=>{};
  const S={rung:0,rings:0,hit:0,gulps:0,shake:0,rest:0,fell:false,told:0,went:0};
  const say=(k,v=1,at=null,b=null,o2)=>{if(typeof audio!=='undefined'&&audio.part&&typeof mouthSound!=='undefined')audio.part(mouthSound.next(k),{...heard(v,at,FAR[k]),rate:mouthSound.RATE,...o2});};
  // (FAR: so many metres farther off it is half as loud; the shot of so great a cannon carries.)
  const FAR={shot:40};
  function heard(v,at,far=16){if(!at||!p)return {v,pan:0};const q=here(at),d=[q.x-p.x,q.y-p.y-1.6,q.z-p.z],l=hypot(...d)||1;return {v:v/(1+max(0,l-5)/far),pan:l<2?0:(d[0]*cos(p.yaw)-d[2]*sin(p.yaw))/l};}
  const on=b=>!body||body.S.here===b.mine&&!body.S.wait,at=q=>body?[q.x+body.S.at.x,q.y+body.S.at.y,q.z+body.S.at.z]:[q.x,q.y,q.z],here=P=>body?{x:P[0]-body.S.at.x,y:P[1]-body.S.at.y,z:P[2]-body.S.at.z}:{x:P[0],y:P[1],z:P[2]};
  // ---------- what is solid ----------
  let hot=null;
  // Metres to the nearest of them on the part you are on; hot: what it was.
  function F(x,y,z,most=1e9){
    let d=most;for(const b of all){if(!on(b))continue;const a=x-b.at[0],c=y-b.at[1],e=z-b.at[2],l=hypot(a,c,e)-b.big;if(l>=d)continue;if(l>2.5){d=min(d,l);continue;}const t=R.solid(b.L,a*b.X[0]+e*b.X[2],c,a*b.Z[0]+e*b.Z[2]);if(t<d){d=t;hot={b,what:R.what};}}
    return d;
  }
  // Metres to his rock and what else is solid there, without the mouths.
  const rocks=(x,y,z)=>{if(!body)return level.stone(x,y,z);const q=near.parts.get(body.S.here);if(!q)return 8;const d=near.own(q,x,y,z);return was&&was.part===body.S.here?min(d,was.F(x,y,z,d)):d;};
  // What of them is at a place of yours, or null: none, or his rock is nearer.
  function whose(q,most=.16){const P=at(q);hot=null;const d=F(P[0],P[1],P[2],most),h=hot;return h&&d<most&&!(rocks(P[0],P[1],P[2])<d-.02)?h:null;}
  level.more=level.more||[];level.more.push(F);// (a level that stands still asks these itself: bronze-mouth-room.js)
  const surface=level.surface,may=level.mayEdge;
  level.surface=(q,n)=>{const w=p?whose(q):null;return w?w.what==='bronze'?{kind:'bronze',tile:-1,lean:n.y<-.3}:{kind:'stone',tile:-1,lean:n.y<-.3}:surface(q,n);};
  level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;const w=p?whose({x,y:y-.05,z},.2):null;return !w||w.what!=='bronze';};
  const grad=(P,e=.2)=>{const [x,y,z]=P;return unit([rocks(x+e,y,z)-rocks(x-e,y,z),rocks(x,y+e,z)-rocks(x,y-e,z),rocks(x,y,z+e)-rocks(x,y,z-e)]);};
  const clear=(b,a,c)=>{const A=b.world(a),C=b.world(c),d=plus(C,A,-1),l=hypot(...d);for(let t=.3;t<l-.5;){const e=rocks(A[0]+d[0]/l*t,A[1]+d[1]/l*t,A[2]+d[2]/l*t);if(e<.02)return false;t+=max(.08,e*.8);}return true;};
  // Where a piece strikes now: asked anew only if it was not in rock, or he has made new rock there. (It is his own rock: it stands still under it.)
  function strike(b,anew=false){if(!b.hits||anew||!b.hits.hits){const s=R.strikes(b.L,P=>rocks(...b.world(P)));if(b.look&&s.hits&&!(b.hits&&b.hits.hits))b.look.burnt(s);b.hits=s;}return b.hits;}

  // ---------- each step ----------
  const M=()=>body?body.jolts.M:room.giant?room.giant.M:room.course?room.course.M:null;
  function calm(tell){if(o.calm)return o.calm();if(tell)return tell.on?0:max(0,-tell.t);if(body)return body.S.walk.rate>0&&!body.S.calm?body.jolts.until():Infinity;const C=room.course;return C?C.due??0:Infinity;}
  const danger=()=>all.some(b=>b.line&&(b.S.st==='sign'||b.S.fly.length));(level.busy=level.busy||[]).push(danger);
  let puts=null,clock=0;
  function step(dt){
    clock+=dt;S.shake*=exp(-dt*5);S.rings=max(0,S.rings-dt);S.went=max(0,S.went-dt);
    const s=room.climb.state,m=s.mode,hangs=m==='hang'||room.climb.active&&s.footed,stands=p.ground&&m==='free';
    if(!hangs&&!stands){if(p.vy<-6||m==='save'||m==='scrape')S.fell=true;}
    if(S.fell){S.rest=R.CALM;if(hangs||stands)S.fell=false;}else S.rest=max(0,S.rest-dt);
    if(body&&(near.S.puts||0)!==puts){puts=near.S.puts||0;S.rest=R.CALM;for(const b of all)b.hits=null;}
    const tell=M()?M().tell():null,c=calm(tell),P=at({x:p.x,y:p.y+(p.crouch?.6:1.05),z:p.z}),air=!!room.pouch&&room.pouch.state.air,safe=!!level.safe&&level.safe();
    for(const b of all){
      if(!on(b)){b.line=false;continue;}const q=b.own(P),e=b.e=b.e||{L:b.L,strike:()=>strike(b),clear:(a,c)=>clear(b,a,c)};
      e.you=q;e.calm=c;e.move=!!(tell&&tell.on);e.spares=S.rest>0||safe;e.far=hypot(...q)>95;R.step(b.S,dt,e);b.line=!!b.hits&&hypot(...q)<b.n.far+5&&R.inLine(b.L,b.hits,q);
      if(air)for(const a of [...air]){const w=b.own(at(a));if(R.inMouth(b.L,w)||a.t>bombRules.FUSE-dt*1.5&&R.inMouth(b.L,w,true)){if(R.gulp(b.S,w)){air.splice(air.indexOf(a),1);S.gulps++;}}}
      for(const v of b.S.events.splice(0))tells(b,v);
    }
  }
  function bits(P,n,k,o2){if(!chips)return;const q=here(P);chips.chips(q,n,k,o2);chips.dust(q,n,Math.ceil(k/3),{size:.18,life:1.6});}
  const EMBER=()=>random()<.4?[1.6,.62,.14]:random()<.5?[.30,.16,.09]:[.10,.075,.06],dist=P=>{const q=here(P);return hypot(q.x-p.x,q.y-p.y-1,q.z-p.z);};
  function tells(b,v){
    const W=v.at?b.world(v.at):b.world(b.L.M);
    if(v.type==='sign'){say('sign',1,W);S.told++;}
    else if(v.type==='shot'){say('shot',1,W);say('flies',.8,W,b,{wait:.12});S.shake=max(S.shake,.9/(1+dist(W)*.16));}
    else if(v.type==='burst'){const n=grad(W,.3);say('burst',1,W);S.shake=max(S.shake,1.5/(1+dist(W)*.3));bits(W,{x:n[0],y:n[1],z:n[2]},24,{size:.07,life:1.4,speed:2.4});for(let i=0;i<14;i++)if(chips)chips.chips(here(W),{x:n[0],y:n[1],z:n[2]},1,{size:.03+.05*random(),life:.8+.7*random(),speed:2+2.4*random(),tint:EMBER()});}
    else if(v.type==='hit'){S.hit++;say('hit',1);if(!v.burst)say('burst',.7,W);knock(b,b.away(v.dir));S.shake=1.5;for(let i=0;i<10;i++)if(chips)chips.chips(here(W),{x:0,y:0,z:0},1,{size:.03+.04*random(),life:.9,speed:2.2,tint:EMBER()});}
    else if(v.type==='off')say('off',.8,W);
    else if(v.type==='gulp'){S.went=6;say('gulp',1,W);say('choke',1,W,b,{wait:.42});S.shake=max(S.shake,.5/(1+dist(W)*.1));}
    else if(v.type==='wakes')say('wakes',.9,W);
    if(b.look)b.look.tell(v);
  }
  // Thrown off the wall: along the piece's way, a little out and up; he can catch it again.
  function knock(b,D){
    const g=grad(at({x:p.x,y:p.y+1,z:p.z}),.3),l=hypot(g[0],g[2])||1,n=[g[0]/l,g[2]/l],k=min(0,D[0]*n[0]+D[2]*n[1]),x=(D[0]-n[0]*k)*R.KNOCK+n[0]*R.OFF,z=(D[2]-n[1]*k)*R.KNOCK+n[1]*R.OFF;
    if(room.sticks&&room.sticks.swinging&&room.sticks.letGo)room.sticks.letGo('hit');
    if(room.climb.active)room.climb.fling({x,y:R.LIFT,z});else Object.assign(p,{vx:x,vy:R.LIFT,vz:z,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});
    for(const h of room.climb.state.hands)h.cool=0;S.fell=true;S.rest=R.CALM;
  }
  // ---------- bullets ring off, and so does a pick on the bronze ----------
  function rayHits(a,d){let best=null;const A=at({x:a[0],y:a[1],z:a[2]});for(const b of all){if(!on(b))continue;const h=R.struck(b.L,b.own(A),b.into(d));if(h&&h.what==='bronze'&&h.t<(best?best.dist:Infinity))best={dist:max(0,h.t-.06),what:h.what,foe:b,shut:true,mouth:true,at:[0,1,2].map(i=>A[i]+d[i]*h.t)};}return best;}
  function shot(h,how){
    if(how==='pick'){if(typeof audio!=='undefined'&&audio.climbBounce)audio.climbBounce();if(sparks)sparks(here(h.at),1);return false;}
    S.rung++;S.rings=5;none();say('ping',max(.5,heard(1,h.at).v),null);if(sparks)sparks(here(h.at),3);return false;
  }
  // ---------- the play ----------
  function dress(){for(const b of all)if(!b.look&&scene&&typeof mouthLook!=='undefined'&&(level.world||level.outside))b.look=mouthLook(scene,level,b,{rocks,march:(x,y)=>march(b,x,y,rocks)});}
  function mines(){for(const b of all)b.mine=body?body.part(b.part):-2;}
  const demo=level.demo;level.demo=(sc,q,fight)=>{
    room=demo(sc,q,fight);p=q;scene=sc;body=level.body||null;const base=room;
    if(typeof mouthSound!=='undefined'&&typeof audio!=='undefined')mouthSound.ready();
    if(body){near=body.near;was=near.S.more||null;let end=null;near.S.more={get part(){return body.S.here;},get next(){return !was?end:was.part===body.S.here?was.next:was;},set next(m){if(was)was.next=m;else end=m;}/* (what was there before stays, and more may be hung on behind) */,F:(x,y,z,most=1e9)=>{const d=was&&was.part===body.S.here?min(most,was.F(x,y,z,most)):most;return min(d,F(x,y,z,d));}};}
    mines();const v3=typeof THREE!=='undefined'?new THREE.Vector3():null;sparks=fight&&fight.spark?(q,n)=>{for(let i=0;i<n;i++)fight.spark(v3.set(q.x,q.y,q.z),'rock',14);}:null;none=()=>{if(fight&&fight.state)fight.state.hit=0;};dress();
    for(let r=base;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips){chips=r.fx;break;}
    const other=level.foes;level.foes={rayHit(a,d){const x=other?other.rayHit(a,d):null,y=rayHits(a,d);return y&&(!x||y.dist<x.dist)?y:x;},shoot:(h,how)=>h.mouth?shot(h,how):other.shoot(h,how)};
    // (Three lines: the first times it gives its sign near you; as you have shot at it; as it has swallowed a bomb.)
    const own=level.hints.length-5,part=level.part;level.hints.splice(own,0,'It fires one way only. Cross its line right after a shot','Bullets do nothing to it'+(room.pouch?'. A bomb in its mouth keeps it quiet for a while':'')/* (on the Veteran one has no bombs) */,'It has swallowed the bomb: quiet for a while. Go');
    const signs=()=>S.told<4&&all.some(b=>on(b)&&b.S.st==='sign'&&b.e&&b.e.you&&hypot(...b.e.you)<30);level.part=a=>S.went>0?own+2:S.rings>0?own+1:signs()?own:part(a);
    let last=typeof performance!=='undefined'?performance.now():0,t0=0;
    return Object.assign(Object.create(base),{mouths:level.mouths,update(dt){base.update(dt);step(dt);},
      key(code){if(code==='Minus')for(const b of all){b.S=R.make(b.n);}return base.key(code);},
      view(camera){base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-last)/1000);last=now;t0+=dt;if(S.shake>.01){const k=S.shake,t=t0*43;camera.position.x+=sin(t)*k*.024;camera.position.y+=sin(t*1.31+1)*k*.030;camera.rotation.z+=sin(t*.9)*k*.011;}
        for(const b of all){const here_=on(b);if(here_)strike(b);if(b.look)b.look.view(camera,dt,body?near.parts.get(b.mine):null,here_);}}});
  };
  const api={get all(){return all;},get list(){return all.map(b=>b.q);},S,F,rocks,whose,step,strike,on,lay:q=>build(q,-1).L,
    set(l){for(const b of all)if(b.look)b.look.gone();all=l.map(build);if(p){mines();dress();}},
    // Where its pieces fly: places in his part's metres; hits: does the last lie in rock.
    way(q){const b=build(q,-1),s=R.strikes(b.L,P=>rocks(...b.world(P)));return {hits:s.hits,T:s.T,way:Array.from({length:17},(_,i)=>b.world(R.path(b.L,s.T*i/16)))};},
    // '' it can stand there; 'air': its pieces strike nothing, they fly off him; 'near': they strike right before its lips.
    fits(q){const b=build(q,-1),s=R.strikes(b.L,P=>rocks(...b.world(P)));return !s.hits?'air':s.T*R.SPEED<3*b.n.size?'near':'';}};
  level.mouths=api;api.set(list);return api;
}
if(typeof module!=='undefined')module.exports={bronzeRules,bronzeMouth};
