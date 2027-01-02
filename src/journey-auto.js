'use strict';
// AUTOPLAY in the journey (key P; auto-climb.js climbs, auto-bots.js: the other two): what its climber is told of the way. Nothing is fixed here: it feels the rock of the climb it is on, metre by metre, as it is just now (does a pick hold there, how steep is it),
// and looks for a way over it from where you are to the next ledge (journey-walls.js); so it finds its way in a climb it has never seen. Is there none, but rock again farther up, then only his DOWN gets one there: it jumps with him (Space) and flies up. Not even that: stuck() says where.
// What is no climbing it does by itself (own): the door at the end, a ring of wind, the dark in between.
// wayFinder: pure (Node-tested). o: {cell(i, j): one square metre of the wall, i: m aside, j: m up: {ok: a pick holds, bad: how close to where none does, 0..1}, mid(j): the middle of the way there, half: so far aside it may go}.
function wayFinder(o){
  // GAP: from one hold to the next over a bad place at most: one bad metre (m). LIFT: so high above where one stood his DOWN carries the picks: the feet 11.5 m, and what one reaches from there (m), CLEAR: and so much of a gap it is only worth it.
  const {abs,hypot,max,min,round,floor,ceil}=Math,GAP=2.05,LIFT=13,CLEAR=2,STEPS=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const l=hypot(a,b);if(l&&l<GAP)STEPS.push([a,b,l]);}
  const id=(i,j)=>i*8192+j;
  // from: [[i, j] ..]: where a hand can be at once; to(i, j): is it there? up, down: so far it looks (m). -> [[i, j] ..] the way, or null; seen: all that can be reached.
  function find(from,to,{up=34,down=7}={}){
    const j0=min(...from.map(q=>q[1])),best=new Map(),heap=[],push=(c,i,j,k)=>{heap.push([c,i,j,k]);let n=heap.length-1;while(n){const m=(n-1)>>1;if(heap[m][0]<=heap[n][0])break;[heap[m],heap[n]]=[heap[n],heap[m]];n=m;}},pop=()=>{const r=heap[0],e=heap.pop();if(heap.length){heap[0]=e;let n=0;for(;;){let m=n*2+1;if(m>=heap.length)break;if(m+1<heap.length&&heap[m+1][0]<heap[m][0])m++;if(heap[n][0]<=heap[m][0])break;[heap[m],heap[n]]=[heap[n],heap[m]];n=m;}}return r;};
    for(const [i,j] of from)if(o.cell(i,j).ok)push(0,i,j,null);let end=null;
    while(heap.length){const [c,i,j,k]=pop(),n=id(i,j);if(best.has(n))continue;const me={i,j,k,c};best.set(n,me);if(to(i,j)){end=me;break;}
      for(const [a,b,l] of STEPS){const x=i+a,y=j+b;if(y<j0-down||y>j0+up||abs(x-o.mid(y))>o.half+1||best.has(id(x,y)))continue;const q=o.cell(x,y);if(!q.ok)continue;push(c+l*(1+2.5*(q.bad||0)+(b<0?.8:0)+(l>1.5?.4:0)),x,y,me);}}
    if(!end)return {way:null,seen:best};const way=[];for(let e=end;e;e=e.k)way.push([e.i,e.j]);return {way:way.reverse(),seen:best};
  }
  // From a to b straight over the wall: does a pick hold all along (one bad metre may be in it)?
  function free([a,b],[c,d]){const n=ceil(hypot(c-a,d-b)*1.5);let bad=0;for(let k=1;k<n;k++){if(o.cell(round(a+(c-a)*k/n),round(b+(d-b)*k/n)).ok)bad=0;else if(++bad>1)return false;}return true;}
  // Rock again farther up, over a gap nobody gets across, from a ledge {u, v, w}: [i, j: its lowest hold], or null.
  function lift(e){let b=null;for(let i=ceil(e.u-e.w);i<=e.u+e.w;i++){let gap=0;for(let j=round(e.v)+2;j<=e.v+LIFT;j++){if(!o.cell(i,j).ok){gap++;continue;}if(gap>=CLEAR&&o.cell(i,j+1).ok){if(!b||j<b[1]||j===b[1]&&abs(i-e.u)<abs(b[0]-e.u))b=[i,j];break;}if(gap<CLEAR)gap=0;}}return b;}
  return {find,free,lift,GAP,LIFT};
}

// o: {p, S: journey.js's state, body, climb, ring: ring-play.js's}.
function journeyAuto(level,o){
  const {p,S,body,ring,climb}=o,B=body.S,J=body.jolts,M=J.M,near=body.near,X=climbRules,{abs,hypot,max,min,atan2,round,floor}=Math;
  // The climb one is on, or null: between two, in the dark, in the air of a ring, at his shoulder.
  const wall=()=>S.to===null&&!B.wait&&!ring.flies&&S.wall&&!S.wall.flat&&B.here===body.part(S.wall.part)?S.wall:null,there=q=>[q.x+B.at.x,q.y+B.at.y,q.z+B.at.z],uv=(q,a)=>journeyRock.at(q).uv(...there(a));
  // A place told by its own metres on him: the frame may move on under it.
  const spot=(a,more)=>Object.defineProperties({...more},{x:{enumerable:true,get:()=>a[0]-B.at.x},y:{enumerable:true,get:()=>a[1]-B.at.y},z:{enumerable:true,get:()=>a[2]-B.at.z}});
  // ---------- the rock, felt ----------
  const known=new Map(),W=giantSkin.wide(0),NOT={ok:false,bad:1};
  function feel(q){
    let k=known.get(q.id);if(k)return k;const K=journeyRock.at(q),cells=new Map(),[nx,nz]=q.n;
    function cell(i,j){
      const n=i*8192+j;let c=cells.get(n);if(c)return c;const a=K.place(i,j,3.4),m=K.place(i,j,0);
      // (Not made yet: as it is drawn.)
      if(!near.made({part:B.here,cubes:[[floor(m[0]/W),floor(m[1]/W),floor(m[2]/W)]]}))return {ok:K.shut(i,j)<-.5,bad:0};
      const x=a[0]-B.at.x,y=a[1]-B.at.y,z=a[2]-B.at.z,F=body.F;let t=0,d=1;for(let s=0;s<34&&t<8;s++){d=F(x-nx*t,y,z-nz*t);if(d<.03)break;t+=max(.05,min(.8,d*.9));}
      if(d>=.03)c=NOT;else{const X1=x-nx*t,Z1=z-nz*t,h=.14,g=[F(X1+h,y,Z1)-F(X1-h,y,Z1),F(X1,y+h,Z1)-F(X1,y-h,Z1),F(X1,y,Z1+h)-F(X1,y,Z1-h)],l=hypot(...g)||1,s=level.surface({x:X1,y,z:Z1},{x:g[0]/l,y:g[1]/l,z:g[2]/l}),ny=g[1]/l;/* (floor: too flat for a pick (climb.js FLAT): one walks up it. steep: hardly.) */c={ok:X.strikes(s.kind)==='stick'&&ny>-.7,floor:ny>=X.FLAT,steep:ny<.6,bad:0,at:[X1+B.at.x+nx*.2,y+B.at.y,Z1+B.at.z+nz*.2]};}
      cells.set(n,c);return c;
    }
    // (Beside a place where nothing holds: rather not.)
    const near1=(i,j)=>{const c=cell(i,j);if(!c.ok||c.seen)return c;let b=0;for(const [a,e] of [[1,0],[-1,0],[2,0],[-2,0],[0,1],[0,-1]])if(!cell(i+a,j+e).ok)b+=abs(a)>1?.2:.4;if(c.at)c.seen=true;c.bad=min(1,b+(c.floor?c.steep?.8:.3:0));return c;};
    const l=[...q.below||[],...q.ledges].sort((a,b)=>a.v-b.v).map((e,i,m)=>{const at=K.place(e.u,e.v+.5,min(1.3,e.d*.5));at[1]=e.v;return {u:e.u,v:e.v,w:max(.8,e.w-.7),i,last:e.u===q.door.u&&e.v===q.door.v||i===m.length-1,at};});
    known.set(q.id,k={K,rests:l,cell,find:wayFinder({cell:near1,mid:K.at0,half:q.half})});return k;
  }
  const told=e=>e.goal||(e.goal=spot(e.at,{w:e.w,kind:'ledge',i:e.i,last:e.last}));
  const rest=()=>{const q=wall();if(!q||!p.ground)return null;const [u,v]=uv(q,p);return feel(q).rests.find(e=>abs(v-e.v)<1&&abs(u-e.u)<e.w+1.2)||null;};
  // ---------- the way ----------
  // no: stuck: what it says; lift: the ledge from where his DOWN carries one on: {e, i, j}.
  const A={no:'',lift:null,way:null};let asked=-9,aim=null,from='';
  // (Asked at every step: looked for anew twice a second, or as one has come to stand somewhere else.)
  function goal(a,k=0){
    const q=wall();if(!q)return null;const e=rest(),t=M.S.t,key=q.id+'|'+k+'|'+(p.ground?e?e.i:'g':'w');if(key===from&&abs(t-asked)<.5)return aim;asked=t;from=key;const n=search(q,a,k);if(!(aim&&n&&aim.i===n.i))aim=n;return aim;
  }
  function search(q,a,k){
    const R=feel(q),[u,v]=uv(q,a),stands=p.ground,low=v+(stands?1.3:.35),I=round(u),H=round(v),hands=[];
    for(let i=-1;i<=1;i++)for(let j=stands?1:0;j<=3;j++)hands.push([I+i,H+j]);
    // (Nothing at hand that holds, at the edge of the iron: first to the nearest that does.)
    let aside=null;if(!hands.some(([i,j])=>R.cell(i,j).ok)){let b=7;for(let i=-6;i<=6;i++)for(let j=-3;j<=5;j++){const d=hypot(i,j-1.5);if(d<b&&R.cell(I+i,H+j).ok&&R.cell(I+i,H+j+1).ok){b=d;aside=[I+i,H+j];}}if(aside)hands.push(aside);}
    // The lowest ledge over you that can be reached; where that was tried in vain (k), the next one, if it is not much higher; else that one again.
    const over=R.rests.filter(e=>e.v>low),got=[];for(const c of over){if(got.length&&(got.length>k||c.v-got[0][1].v>12)||c.v-v>45)break;const f=R.find.find(hands,(i,j)=>abs(i-c.u)<=c.w&&j>=c.v-2.4&&j<=c.v-.4,{up:max(8,c.v-v+3)});if(f.way)got.push([f,c]);else if(!got.length)A.seen=f.seen;}
    const [r,e]=got.length?got[min(k,got.length-1)]:[null,null];
    A.way=r&&r.way;A.no='';A.lift=null;
    if(!r){const here=rest(),b=here&&!B.quiet/* CALM: from his hip up he throws nobody up */&&R.find.lift(here);if(b)A.lift={e:here,i:b[0],j:b[1]};else if(over.length){let top=v;if(A.seen)for(const c of A.seen.values())top=max(top,c.j);A.no=`stuck ${Math.max(0,round(top-q.ledges[0].v))} m up: nothing to hold on to above`;}return null;}
    if(aside){const c=R.cell(...aside);return spot(c.at||R.K.place(...aside,.2),{w:1,no:true,i:'n'+aside});}
    // As far on as one gets straight, at most some metres: then it looks again.
    let m=0;for(let i=1;i<r.way.length;i++){const w=r.way[i];if(hypot(w[0]-u,w[1]-v-1.2)>6.5||!R.find.free(r.way[0],w))break;m=i;}
    if(m>=r.way.length-1)return told(e);const [i,j]=r.way[max(1,m)],c=R.cell(i,j);return spot(c.at||R.K.place(i,j,.2),{w:1.4,no:true,i:'w'+i+','+j});
  }
  // ---------- when he moves ----------
  const coming=()=>{const j=M.jolts(.1).find(j=>j.wait<j.warn);if(!j)return null;const l=hypot(...j.dv)||1;return {name:j.name,wait:j.wait,on:j.wait<=0,pull:j.dv.map(v=>-v/l)};};
  function left(){if(B.calm||!(B.walk.rate>0))return Infinity;const w=coming();if(w)return w.on?0:w.wait;return hypot(...M.S.v)>.3?0:J.until();}
  // ---------- what is no climbing ----------
  // The way on at the end of a climb, and at his shoulder: into the ring, or through the door.
  const gate=()=>{const w=ring.list&&ring.list.find(w=>w.q.step===S.step);if(w){const a=w.q.at();return {x:a[0],y:a[1],z:a[2]};}const q=S.wall;return spot(journeyRock.at(q).place(q.door.u,q.door.v+1.4,-4));};
  const lets=function*(k){for(const i of [0,1])if(k.s.hands[i].st==='stuck')yield*k.loose(i);};
  // On foot to q, round whatever stands on the ledge: from step to step (D m) over where there is floor and room. -> places [spot ..], or null: there is no such way. (Straight at the knee's ring one stays hooked on the rock beside it from half of the ledge.)
  function*across(q){
    const D=.35,N=26,list=[[0,0,p.y,null]],seen=new Set([0]),X=p.x,Z=p.z,ox=B.at.x,oy=B.at.y,oz=B.at.z;
    for(let n=0;n<list.length&&n<1800;n++){const c=list[n],[i,j,y]=c;if(n%60===59)yield;
      if(hypot(q.x+B.at.x-ox-X-i*D,q.z+B.at.z-oz-Z-j*D)<.5){const l=[];for(let e=c;e;e=e[3])l.push(spot([X+e[0]*D+ox,e[2]+oy,Z+e[1]*D+oz]));return l.reverse();}
      for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b,k=u*100+v;if(abs(u)>N||abs(v)>N||seen.has(k))continue;const x=X+u*D-B.at.x+ox,z=Z+v*D-B.at.z+oz,f=level.floorAt(x,z,y-B.at.y+oy,.35)+B.at.y-oy;
        if(!(abs(f-y)<.36)||level.insideBody(x,f+oy-B.at.y+.03,z,1.8))continue;seen.add(k);list.push([u,v,f,c]);}}
    return null;
  }
  function*on(k){
    // (Holding on until he stands: else he throws one off on the way to the door.)
    const calm=()=>left()>2.2;if(!calm()){if(!k.firm())yield*k.hold();yield*k.rest(calm);if(!calm())return;}
    k.C.say='on';yield*lets(k);const was=S.step;k.look(()=>{const q=gate();return [atan2(p.x-q.x,p.z-q.z),0];});
    const way=(yield*across(gate()))||[];let i=0,far=1e9,slow=0,air=0;
    // (No headway: a step too high to walk up, as the stone under a ring: it jumps.)
    for(let t=0;t<7&&S.step===was&&S.to===null&&!ring.flies&&!B.wait&&(p.ground||air>0);t+=k.C.dt){while(i<way.length-1&&hypot(way[i].x-p.x,way[i].z-p.z)<.3){i++;far=1e9;}const q=way[i]||gate(),d=hypot(q.x-p.x,q.z-p.z);air-=k.C.dt;
      if(d<far-.05){far=d;slow=0;}else if((slow+=k.C.dt)>.3&&p.ground){k.key('Space');slow=0;far=1e9;air=1.2;}k.walk(q.x-p.x,q.z-p.z);yield;}k.still();
  }
  // Past a place where nothing holds: it holds on through FORWARD until he goes DOWN, jumps with him (carry.js: at the right moment one flies high), and takes the rock over the gap.
  function*lifted(k){
    const L=A.lift,q=wall();if(!L||!q)return;const R=feel(q),n=q.n,x=()=>spot(R.K.place(L.i,L.e.v+.5,min(1.2,1)));k.C.say='wait';const down=()=>body.sign().name==='down'&&!coming()&&hypot(...M.S.v)<.3;
    if(!down()){if(!k.firm()){const a=x();if(hypot(a.x-p.x,a.z-p.z)>.5)yield*k.step(a.x,a.z,.3,1.5);yield*k.hold();}yield*k.rest(down);if(!down())return;}
    k.still();k.look(()=>[atan2(n[0],n[1]),.9]);for(let t=0;t<7&&!(M.S.heave>.5);t+=k.C.dt)yield;
    // (Space lets go of the picks, too; only with an edge in reach it would climb onto that.)
    if(k.s.ledge)yield*lets(k);k.key('Space');for(let t=0;t<.3&&(p.ground||k.s.mode!=='free');t+=k.C.dt)yield;
    k.C.say='fly';const rib=(q.belts||[]).find(b=>b.rib&&abs(b.from-L.e.v)<1);if(rib){yield*ribbed(k,q,R,rib);A.lift=null;return;}// LIFT
    const top=L.j-1.9;while(!p.ground&&k.s.mode==='free'&&p.y+B.at.y<top&&p.vy>.6)yield;A.lift=null;
  }
  // LIFT: where the throw does not carry one over the edge, but onto the iron rib that stands free before it: out or in, and aside, until it is over its back; then up it, onto the ledge.
  function*ribbed(k,q,R,b){
    const n=q.n,s=q.s,bones=b.rib.pts.map(([a,h,o])=>{const w=R.K.plain(a,h)+o;return spot([n[0]*w+s[0]*a,h,n[1]*w+s[1]*a]);}),on=bones[2],over=R.rests.find(e=>abs(e.v-b.v1)<.5);
    for(let t=0;t<4&&!p.ground&&k.s.mode==='free';t+=k.C.dt){
      const x=on.x-p.x,z=on.z-p.z,out=x*n[0]+z*n[1]-(p.vx*n[0]+p.vz*n[1])*.25,far=x*s[0]+z*s[1],i=t>.75&&abs(out)>.25?Math.sign(out):0,j=t>.4&&abs(far)>.7?Math.sign(far):0;
      if(i||j)k.walk(n[0]*i+s[0]*j,n[1]*i+s[1]*j);else k.still();yield;}
    k.still();if(!p.ground||p.y+B.at.y<b.from+4)return;
    let m=0;bones.forEach((c,i)=>{if(hypot(c.x-p.x,c.z-p.z)<hypot(bones[m].x-p.x,bones[m].z-p.z))m=i;});
    for(const c of [...bones.slice(m+1),...over?[told(over)]:[]]){k.look(()=>[atan2(p.x-c.x,p.z-c.z),.1]);yield*k.step(c.x,c.z,.3,2);}
  }
  // Up a slope, on its feet: along its way, as far as that is ground. (A pick still in the edge under it comes out first: over a slope nothing is in reach. Where walking gets it nowhere it climbs, for a while: idle.)
  let idle=-99;
  const slope=()=>{const q=wall(),w=A.way;if(!q||!w||!p.ground&&climb.state.mode!=='hang'||M.S.t-idle<20)return null;const R=feel(q),[u,v]=uv(q,p);/* (The way begins as high as a hand reaches.) */let k=-1,b=3.7;for(const [n,c] of w.entries()){const d=hypot(c[0]-u,c[1]-v-.4);if(d<b){b=d;k=n;}}if(k<0)return null;let to=null;for(let n=b>1.2?k:k+1;n<w.length&&n<k+7;n++){const c=R.cell(...w[n]);if(!c.floor||!c.at)break;to=c;}return to;};
  function*strolls(k){
    const c=slope();if(!c)return;k.C.say='walk';const q=spot(c.at),far=()=>hypot(q.x-p.x,q.z-p.z),d=far(),jump=()=>{k.key('Space');air=.9;};let air=0,best=d,slow=0;k.look(()=>[atan2(p.x-q.x,p.z-q.z),.1]);
    // (Hanging under its edge, where no pick holds further up: a jump. Without headway: one too.)
    if(p.ground)yield*lets(k);else jump();
    for(let t=0;t<2.5&&(p.ground||air>0)&&(k.s.mode==='free'||air>.6)&&far()>.35;t+=k.C.dt){air-=k.C.dt;if(far()<best-.05){best=far();slow=0;}else if((slow+=k.C.dt)>.3&&p.ground&&k.s.mode==='free'){jump();slow=0;}k.walk(q.x-p.x,q.z-p.z);yield;}
    k.still();if(far()>d-.3)idle=M.S.t;asked=-9;yield;
  }
  // Flung up past the last ledge, or tired with a ledge right under it: down again: it lets go, and keeps to the wall.
  function*drops(k){k.C.say='down';yield*lets(k);for(let t=0;t<4&&!p.ground;t+=k.C.dt){const n=wall()&&wall().n;if(!n)break;k.walk(-n[0],-n[1]);yield;}k.still();}
  // On its feet over the last ledge (he threw it up there): back down to it.
  const beyond=()=>{const q=wall();if(!q||!p.ground)return null;const l=feel(q).rests,e=l[l.length-1];return uv(q,p)[1]>e.v+1.2?e:null;};
  function*returns(k){const e=beyond();if(!e)return;k.C.say='down';yield*lets(k);const at=()=>told(e);k.look(()=>{const q=at();return [atan2(p.x-q.x,p.z-q.z),-.5];});
    for(let t=0;t<3&&left()>.4;t+=k.C.dt){const q=at(),n=wall()&&wall().n;if(!n||p.ground&&!beyond())break;if(hypot(q.x-p.x,q.z-p.z)>.3)k.walk(q.x-p.x,q.z-p.z);else k.walk(n[0],n[1]);yield;}k.still();yield;}
  function*waits(k){k.still();yield;}
  let lost=null;
  return {
    coming,now(){const q=M.tell();return q&&q.on?{name:q.name,pull:q.to}:null;},left,stand:()=>8,task:()=>null,next(){},done:()=>S.done,goal,
    at(){const e=rest();return e?told(e):null;},
    // (No keys that travel, for the one that taps anything: 2, 3, T.)
    mash:['KeyE','KeyQ','KeyG','KeyR','KeyF','Digit1','Digit4'],
    wall(){const q=wall(),d=body.F(p.x,p.y+1,p.z);if(d<1.6||!q){const g=level.normal(p.x,p.y+1,p.z,.4),l=hypot(g[0],g[2]);if(l>.2)return {x:g[0]/l,z:g[2]/l};}return q?{x:q.n[0],z:q.n[1]}:{x:0,z:1};},
    near(a){const q=wall();if(!q)return 0;const [u,v]=uv(q,a);return max(0,1.4+journeyRock.at(q).shut(u,v));},
    own(){if(S.done)return null;if(S.to!==null||B.wait||ring.flies)return waits;if(!p.ground){const q=wall();if(q&&climb.state.mode==='hang'&&!coming()){const l=feel(q).rests,e=l[l.length-1];const [u,v]=uv(q,p);if(v>e.v+1.2||climb.state.stam<48&&l.some(r=>v>r.v+.15&&v<r.v+4&&abs(u-r.u)<r.w+.4))return drops;if(climb.state.stam>30&&left()>3&&(goal(p),slope()))return strolls;}return null;}if(!wall())return S.wall&&!S.wall.flat?null:on;const e=rest();if(e&&e.last)return on;if(!e&&left()>1&&beyond())return returns;if(A.lift&&A.lift.e===e)return lifted;const m=climb.state.mode;if(m==='free'&&(!e||left()>2)||m==='hang'&&climb.state.footed&&!coming()&&left()>3){goal(p);if(slope())return strolls;}return null;},
    // (Told only after 5 s without a way: in the air, or at the edge of the iron, it has none for a moment.)
    stuck(){if(!A.no){lost=null;return '';}if(lost===null)lost=M.S.t;return M.S.t-lost>5?A.no:'';},state:A,feel,across,
  };
}
if(typeof module!=='undefined')module.exports={journeyAuto,wayFinder};
