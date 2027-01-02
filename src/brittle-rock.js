'use strict';
// BRITTLE ROCK: a place in him that is cracked through and holds only by its own weight. A pick holds in it as in any rock; a blast near by (level.blasts: a mine, a beetle) breaks it into its pieces, they fall down the giant, and behind it is a way.
// brittleRules: the numbers; brittlePlug(o): one of them: its solid, its pieces, how they fall (pure, Node-tested: tests/old-mine-tests.js). brittleRock(level, list, o): sets them into any level (level-frame.js, level-solid.js). Call it before oldMines, so that a mine may sit on it.
// list: plain numbers, any number: {u, v (as o.place knows them) or at: [x, y, z] and out: [x, 0, z]: the middle of it, on the rock's face, w, h: half as wide, half as high (m), turn: about the upright, away from the wall's own way out (degrees), seed, wall: its id}. o: {place, again: s until it is whole again, only while nobody is near (0: never), key}.
// (MOST: pieces at most; PIECE: how large they are, from, to (m2).)
const brittleRules={W:1.7,H:2.0,OUT:.24,FILL:1.5,ROOF:1.2,P:2.6,MOST:44,PIECE:[.10,.75],G:15,LIFE:7,COMES:1.6,NEAR:5,RUN:.045};
// o: {at, out, w, h, seed, rims: how high his rock stands round about it (m), or nothing: even}. F(x, y, z, most): metres to it. burst([x, y, z]): the blast; step(dt, {rock(x, y, z), clear(F)}); S.state: 'whole' 'bursts' 'gone' 'comes'. pieces: {a, b: their middle on its face, r: how large, poly: their outline, p, q: where each is now (place, quaternion)}. events: 'bursts', 'falls' {at}, 'whole'.
function brittlePlug(o){
  const R=o.rules?{...brittleRules,...o.rules}:brittleRules/* SECRET: a door has its own numbers */,{abs,min,max,hypot,pow,sqrt,sin,cos,exp,PI}=Math,w=o.w||R.W,h=o.h||R.H,out=o.out,side=[out[2],0,-out[0]],at=o.at;let seed=(o.seed||5)*7919+29;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  // Its outline: 0 in the middle .. 1 at its rim; front: how far it stands out there.
  const g=(a,b)=>pow(pow(abs(a/w),R.P)+pow(abs(b/h),R.P),1/R.P),rims=o.rims||[0],flat=rims.reduce((a,b)=>a+b,0)/rims.length,
    // (At its rim it is as high as his rock there: rims: that, round about, from its right side on; so it lies in the wall, not on it.)
    base=(a,b,k)=>{if(rims.length<2)return flat;const t=((Math.atan2(b/h,a/w)/(2*PI)+1)%1)*rims.length,i=Math.floor(t),u=t-i,e=rims[i%rims.length]*(1-u)+rims[(i+1)%rims.length]*u;return flat+(e-flat)*min(1,k)**1.6;},front=(a,b)=>{const k=g(a,b);return base(a,b,k)+R.OUT*(1-min(1,k)**2)+.02;},reach=hypot(w,h)+R.FILL+.4;
  const S={state:'whole',t:0,events:[],solid:true};
  const world=([a,b,c])=>[at[0]+side[0]*a+out[0]*c,at[1]+b,at[2]+side[2]*a+out[2]*c],own=([x,y,z])=>{x-=at[0];y-=at[1];z-=at[2];return [x*side[0]+z*side[2],y,x*out[0]+z*out[2]];};
  // From its face back into the wall; its upper side falls away to the front, so that nobody stands on it.
  function form(x,y,z,most){
    const far=hypot(x-at[0],y-at[1],z-at[2])-reach;if(far>=most)return most;if(far>1.5)return min(most,far);
    let [a,b,c]=own([x,y,z]);const f=front(a,b),deep=max(0,f-c);if(b>0)b=max(0,b-deep*R.ROOF*.5)+max(0,0);const k=max(.02,g(a,b)),ga=pow(abs(a/w)/k,R.P-1)/w,gb=pow(abs(b/h)/k,R.P-1)/h,e=(k-1)/hypot(ga,gb)*.86,d=(c-f)*.92,back=-R.FILL-c,z1=max(d,back);return min(most,e<=0&&z1<=0?max(e,z1):hypot(max(e,0),max(z1,0)));
  }
  const F=(x,y,z,most=1e3)=>S.solid?form(x,y,z,most):most;
  // ---------- its pieces: split again and again, each time across the longer way, as rock breaks: long ones, corners, splinters; no two cracks go through each other ----------
  const area=l=>{let a=0;for(let i=0;i<l.length;i++){const p=l[i],q=l[(i+1)%l.length];a+=p[0]*q[1]-q[0]*p[1];}return abs(a)/2;},mid=l=>{let x=0,y=0;for(const p of l){x+=p[0];y+=p[1];}return [x/l.length,y/l.length];};
  function split(l){
    const m=mid(l);let xx=0,xy=0,yy=0;for(const p of l){const x=p[0]-m[0],y=p[1]-m[1];xx+=x*x;xy+=x*y;yy+=y*y;}const long=.5*Math.atan2(2*xy,xx-yy),g=long+A(-.62,.62),n=[cos(g),sin(g)],half=sqrt(max(xx,yy)/l.length),o=[m[0]+n[0]*A(-.5,.5)*half,m[1]+n[1]*A(-.5,.5)*half],r=[[],[]];
    for(let j=0;j<l.length;j++){const p=l[j],q=l[(j+1)%l.length],d=(p[0]-o[0])*n[0]+(p[1]-o[1])*n[1],e=(q[0]-o[0])*n[0]+(q[1]-o[1])*n[1];r[d<=0?0:1].push(p);if(d<=0!==e<=0){const t=d/(d-e),x=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];r[0].push(x);r[1].push(x);}}return r;
  }
  const rim=Array.from({length:52},(_,j)=>{const t=j/52*2*PI,c=cos(t),s=sin(t),q=1/pow(pow(abs(c/w),R.P)+pow(abs(s/h),R.P),1/R.P),e=o.rag?o.rag(t)/* SECRET: as ragged as it wants */:1-.05*rnd()-.07*abs(sin(t*5+(o.seed||5)));return [c*q*e,s*q*e];}),want=()=>R.PIECE[0]+(R.PIECE[1]-R.PIECE[0])*rnd()**1.5;let parts=[{l:rim,want:0}];
  while(parts.length<R.MOST){let b=null;for(const q of parts){const a=area(q.l)/max(q.want,.05);if(area(q.l)>q.want&&(!b||a>b.a))b={q,a};}if(!b)break;parts=parts.filter(q=>q!==b.q);for(const l of split(b.q.l))if(l.length>2)parts.push({l,want:want()});}
  const pieces=parts.map(({l},i)=>{l=l.filter((p,j)=>{const q=l[(j+1)%l.length];return hypot(p[0]-q[0],p[1]-q[1])>.025;});const [x,y]=mid(l.length?l:[[0,0]]),r=l.reduce((m,p)=>max(m,hypot(p[0]-x,p[1]-y)),0);
    return {i,a:x,b:y,r,poly:l,deep:A(.30,.62),lift:A(-.10,.09),lean:[A(-.20,.20),A(-.20,.20)],crack:A(.009,.036),p:[0,0,0],q:[0,0,0,1],v:[0,0,0],w:[0,0,0],wait:0,t:0,on:true};}).filter(q=>q.poly.length>2&&q.r>.06);pieces.forEach((q,i)=>q.i=i);
  function whole(){S.state='whole';S.t=0;S.solid=true;for(const q of pieces)Object.assign(q,{p:[0,0,0],q:[0,0,0,1],v:[0,0,0],w:[0,0,0],on:true,k:1,t:0,hits:0});}
  // It is told in its own ways: aside, up, out.
  function burst(from,hard=1){
    if(S.state!=='whole')return false;const f=from?own(from):[0,-h*.3,.4];S.state='bursts';S.t=0;S.solid=false;S.events.push({type:'bursts',at:world([0,0,.2])});
    for(const q of pieces){const d=[q.a-f[0],q.b-f[1]],l=hypot(...d)||1,near=1/(1+(l/1.5)**2),v=(2.2+7.5*near)*hard*A(.75,1.25);q.wait=l*R.RUN+A(0,.05);q.v=[d[0]/l*v*.75+A(-.6,.6),d[1]/l*v*.55+A(.2,1.6),(2.4+5.5*near)*A(.7,1.3)];const s=(3+9*near)/max(.5,q.r*2.2);q.w=[A(-1,1)*s,A(-1,1)*s,A(-1,1)*s];q.t=0;q.hits=0;q.k=1;}
    return true;
  }
  const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  function step(dt,env={}){
    S.t+=dt;
    if(S.state==='bursts'){let any=false;for(const q of pieces){if(!q.on)continue;any=true;if((q.wait-=dt)>0)continue;q.t+=dt;q.v[1]-=R.G*dt;for(let i=0;i<3;i++)q.p[i]+=q.v[i]*dt;const l=hypot(...q.w),a=l*dt/2;if(l>1e-4){const s=sin(a)/l;q.q=mul([q.w[0]*s,q.w[1]*s,q.w[2]*s,cos(a)],q.q);const m=hypot(...q.q);q.q=q.q.map(v=>v/m);}
        if(env.rock&&q.t>.12&&q.hits<4){const c=world([q.a+q.p[0],q.b+q.p[1],q.p[2]]),d=env.rock(...c),r=q.r*.55;if(d<r){const e=.15,n=[env.rock(c[0]+e,c[1],c[2])-env.rock(c[0]-e,c[1],c[2]),env.rock(c[0],c[1]+e,c[2])-env.rock(c[0],c[1]-e,c[2]),env.rock(c[0],c[1],c[2]+e)-env.rock(c[0],c[1],c[2]-e)],k=hypot(...n)||1,m=[(n[0]*side[0]+n[2]*side[2])/k,n[1]/k,(n[0]*out[0]+n[2]*out[2])/k],vn=q.v[0]*m[0]+q.v[1]*m[1]+q.v[2]*m[2];for(let i=0;i<3;i++)q.p[i]+=m[i]*min(.25,r-d);
            if(vn<0){for(let i=0;i<3;i++)q.v[i]=(q.v[i]-1.35*vn*m[i])*.66;q.w=q.w.map(v=>v*.6+A(-1.5,1.5));if(vn<-2.5){q.hits++;S.events.push({type:'falls',at:c,v:min(1,-vn/9)*min(1,q.r*1.8)});}}}}
        if(q.t>R.LIFE*.55)q.k=max(0,1-(q.t-R.LIFE*.55)/.8);if(q.k<=0||q.p[1]<-90)q.on=false;}
      if(!any||S.t>R.LIFE+1){S.state='gone';S.t=0;for(const q of pieces)q.on=false;}}
    // (Whole again: its pieces come up from below, one after the other: only where one tries things out.)
    else if(S.state==='comes'){const all=S.t/R.COMES;for(const q of pieces){const t=max(0,min(1,all*1.5-.5*(q.b+h)/(2*h))),k=t*t*(3-2*t);q.on=t>0;q.k=.3+.7*k;q.p=[0,-(1-k)*2.6,(1-k)*1.6];const a=(1-k)*1.6;q.q=[sin(a/2),0,0,cos(a/2)];}if(all>=1){if(env.clear&&!env.clear(form)){S.state='gone';S.t=0;for(const q of pieces)q.on=false;return;}whole();S.events.push({type:'whole',at:world([0,0,.2])});}}
  }
  const behind=(p,m=.8)=>{const [a,b,c]=own(p);return abs(a)<w+m&&b<h+m+1&&b>-h-m-1.8&&c<1.4&&c>-8;};
  whole();return Object.assign(S,{o,w,h,at,out,side,g,front,world,own,form,F,pieces,burst,step,whole,behind,comes(){S.state='comes';S.t=0;}});
}

// ==================== in a level ====================
function brittleRock(level,list,o={}){
  const wall=e=>e.wall?level.walls.find(w=>w.id===e.wall):level.walls&&level.walls[0],place=o.place||((q,u,v,w)=>[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u]);
  // His rock round about it, as it was before: looked at from outside, in its own way out; where there is a hole or an edge: as beside it.
  const rock=o.rock||((q,u,v)=>journeyRock.at(q).high(u,v));
  function rimsOf(e,q,at,out,w,h){
    const N=28,l=[],P=brittleRules.P,stone=e.at?level.stone||level.rock:null;if(!stone&&typeof journeyRock==='undefined'&&!o.rock)return null;
    for(let i=0;i<N;i++){const t=i/N*2*Math.PI,k=1/Math.pow(Math.pow(Math.abs(Math.cos(t)),P)+Math.pow(Math.abs(Math.sin(t)),P),1/P),a=Math.cos(t)*k*w,b=Math.sin(t)*k*h;let c=null;
      if(stone){let z=2.5;for(let j=0;j<60;j++){const d=stone(at[0]+out[2]*a+out[0]*z,at[1]+b,at[2]-out[0]*a+out[2]*z);if(d<.02){c=z;break;}z-=Math.max(.02,Math.min(.5,d*.85));if(z<-1.1)break;}}
      else{const near=out[2]*q.n[0]-out[0]*q.n[1],along=out[2]*q.s[0]-out[0]*q.s[1];c=rock(q,e.u+a*along,e.v+b)-rock(q,e.u,e.v)-(e.out_||0)-a*near;}
      l.push(c!==null&&Math.abs(c)<1.05?c:null);}
    if(l.every(v=>v===null))return null;return l.map((v,i)=>{if(v!==null)return v;for(let k=1;k<N;k++){const a=l[(i+k)%N],b=l[(i-k+N)%N];if(a!==null)return a;if(b!==null)return b;}return 0;}).map((v,i,l)=>(l[(i+N-1)%N]+2*v+l[(i+1)%N])/4);
  }
  const make=(e,i)=>{const q=e.at?null:wall(e),n=e.out||[q.n[0],0,q.n[1]],t=(e.turn||0)*Math.PI/180,out=[n[0]*Math.cos(t)+n[2]*Math.sin(t),0,n[2]*Math.cos(t)-n[0]*Math.sin(t)],at=e.at||place(q,e.u,e.v,(typeof journeyRock!=='undefined'&&!o.place?journeyRock.at(q).high(e.u,e.v):0)+(e.out_||0));const rims=rimsOf(e,q,at,out,e.w||brittleRules.W,e.h||brittleRules.H);return Object.assign(brittlePlug({...e,at,out,rims,seed:e.seed||i*3+5}),{entry:e,no:i,part:q?q.part:e.part||null,again:e.again??o.again??0});},plugs=list.map(make);
  // level.brittle: {list, set(list): others, at once}. (One solid for each part of him that has a wall: so others may come later.)
  level.brittle={list:plugs,make};level.blasts=level.blasts||[];const parts=[...new Set([...plugs.map(P=>P.part),...(level.walls||[]).map(q=>q.part)])],S=levelSolid(level,parts.map(part=>({part,F:(x,y,z,d)=>{for(const P of plugs)if(P.part===part)d=P.F(x,y,z,d);return d;},kind:'stone'}))),demo=level.demo;
  level.demo=(scene,p,fight)=>{const room=demo(scene,p,fight);S.attach();return brittlePlay(scene,p,fight,level,plugs,o,room);};return level;
}
brittleRock.TRY=[{u:314.6,v:-527.4,w:1.5,h:1.7}];
function brittlePlay(scene,p,fight,level,plugs,o,room){
  const R=brittleRules,{hypot,min,max,random}=Math,light=levelLight(level),sound=typeof mineSound!=='undefined'?mineSound.voice(p):null,say=(k,v,at,q)=>{if(sound)sound.say(k,v,at,q);},shake=k=>{if(room.shake)room.shake.k=max(room.shake.k||0,k);};
  const join=P=>{P.H=levelFrame(level,P.part);P.art=typeof mineMaterial!=='undefined'?brittleArt(scene,P,light,level):{draw(){},drop(){}};};plugs.forEach(join);
  level.brittle.set=l=>{for(const P of plugs.splice(0))P.art.drop();l.forEach((e,i)=>{const P=level.brittle.make(e,i);plugs.push(P);join(P);});};
  const fx=P=>{const M=level.mines&&level.mines.list.find(M=>M.part===P.part);return M&&M.P&&M.P.blast||null;};
  // Whatever bursts near by: r metres from it to the rim of the rock are enough.
  level.blasts.push(q=>{for(const P of plugs){if(P.state!=='whole'||!P.H.on())continue;const a=frameAt(P.H.to,[q.at.x,q.at.y,q.at.z]),[x,y,z]=P.own(a),k=max(1e-6,P.g(x,y)),far=k>1?hypot(x,y)*(1-1/k):0;if(far<(q.r||2)&&Math.abs(z)<3.2){P.burst(a);
      // (Who holds on to it has nothing left to hold on to.)
      if(room.climb&&room.climb.loosen)room.climb.loosen(h=>{const b=frameAt(P.H.to,[h.at.x,h.at.y,h.at.z]);return P.form(...b,1)<.12;});}}});
  const clear=P=>F=>{for(const h of [.2,.7,1.2,1.7]){const q=frameAt(P.H.to,[p.x,p.y+h,p.z]);if(F(q[0],q[1],q[2],1)<.35)return false;}return true;};
  function update(dt){
    room.update(dt);if(level.body&&level.body.S.wait)return;
    for(const P of plugs){P.H.turn();if(!P.H.on()&&P.state!=='gone')continue;P.step(dt,{rock:P.H.F,clear:clear(P)});
      for(const e of P.events.splice(0)){const at=frameAt(P.H.fro,e.at),far=hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z),f=fx(P);
        if(e.type==='bursts'){say('stones',1,at);shake(3/(1+.15*far));if(f){for(let i=0;i<26;i++){const a=(random()*2-1)*P.w*.9,b=(random()*2-1)*P.h*.9;f.dust(P.world([a,b,.1]),P.out,1,{size:[.5,1.5],speed:3.4,life:2.4,thick:.6,pale:1,wait:.12});}f.stones(P.world([0,0,.2]),P.out,34,{speed:6,size:.10,spread:P.w*.8});}}
        else if(e.type==='falls'){if(e.v>.25)say('rock',e.v,at);if(f&&e.v>.3)f.dust(e.at,P.out,1,{size:[.25,.9],life:1.3,pale:1,thick:.24});}
        else if(e.type==='whole'){say('sits',.4,at);if(f)f.dust(P.world([0,-P.h*.8,.3]),P.out,8,{size:[.3,.9],spread:P.w*.7,pale:1});}}
      if(P.state==='gone'&&P.again>0&&P.t>P.again){const q=frameAt(P.H.to,[p.x,p.y+.9,p.z]);if(!P.behind(q,1.5)&&hypot(q[0]-P.at[0],q[1]-P.at[1],q[2]-P.at[2])>max(P.w,P.h)+R.NEAR)P.comes();}}
  }
  function all(){for(const P of plugs){const q=frameAt(P.H.to,[p.x,p.y+.9,p.z]);if(P.behind(q)){if(P.state!=='whole'){P.state='gone';P.t=0;P.again=P.again||.5;}}else P.whole();}}
  function key(code){const mine=!!o.key&&code===o.key,r=room.key(code);if(mine||code==='Minus')all();return mine?'eat':r;}
  function view(camera){room.view(camera);for(const P of plugs)P.art.draw(P.H.on(),P.H.fro);}
  return Object.assign(Object.create(room),{update,key,view});
}
// How it looks: each piece a block with broken edges; between them dark cracks, crumbs and roots of grass; paler and drier than his rock, so one can tell it from 15 m. Browser only, but for brittleForm(P).
function brittleForm(P){
  const {noise,unit,cross,sub,hash,ease,mix}=mineTools,o={P:[],N:[],Q:[],I:[]},v=(p,n,q)=>{o.P.push(...p);o.N.push(...n);o.Q.push(...q);return o.P.length/3-1;},seed=P.o.seed||5,{max,min,hypot}=Math;
  P.pieces.forEach((q,i)=>{
    const bend=([x,y])=>[x+.13*(noise(x*1.9+7,y*1.9,seed+4)-.5)+.06*(noise(x*5.5,y*5.5+3,seed+5)-.5),y+.13*(noise(x*1.9,y*1.9+5,seed+6)-.5)+.06*(noise(x*5.5+9,y*5.5,seed+7)-.5)],c=bend([q.a,q.b]),planes=Array.from({length:5},(_,k)=>{const g=hash(i,k,seed+9)*6.283,t=.10+.42*hash(i,k,seed+10);return [Math.cos(g)*t,Math.sin(g)*t,.015+.11*hash(i,k,seed+11)*q.r];}),
      // Its face: a few planes, as rock cleaves; none of them quite even.
      F=(a,b)=>{let h=.09;for(const [x,y,o] of planes)h=min(h,o+x*(a-c[0])+y*(b-c[1]));return P.front(a,b)+q.lift+max(-.16,h)+q.lean[0]*.5*(a-c[0])+q.lean[1]*.5*(b-c[1])+.14*(noise(a*1.3+4,b*1.3,seed)-.5)+.035*(noise(a*4.7,b*4.7+9,seed+i)-.5);},way=(a,b)=>{const e=.022;return unit([F(a-e,b)-F(a+e,b),F(a,b-e)-F(a,b+e),2*e]);};
    // Its outline in finer steps, a little crooked.
    const l=[];q.poly.forEach((p,j)=>{const e=q.poly[(j+1)%q.poly.length],d=hypot(e[0]-p[0],e[1]-p[1]),n=max(1,Math.round(d/.13));for(let k=0;k<n;k++){const t=k/n;l.push(bend([p[0]+(e[0]-p[0])*t,p[1]+(e[1]-p[1])*t]));}});
    const ccw=l.reduce((s,p,j)=>{const e=l[(j+1)%l.length];return s+p[0]*e[1]-e[0]*p[1];},0)>0;/* SECRET: every face is wound so that one sees it from outside: a look may leave out the inner sides */
    const n=l.length,ring=(k,dc,rough,cav)=>l.map((p,j)=>{const x=c[0]+(p[0]-c[0])*k,y=c[1]+(p[1]-c[1])*k,w=rough*(hash(i*31+j,k*7,seed)-.5);return [x+w,y+w*.7,F(x,y)+dc+w*.6,cav];}),gap=1-q.crack/max(.1,q.r),R=[ring(gap,-q.deep,.05,.05),ring(gap*1.0,-.16,.03,.12),ring(gap,-.045,.022,.45),ring(gap-.045/max(.12,q.r),-.002,.018,1),ring(.84,0,.012,1),ring(.62,0,.02,1),ring(.38,0,.02,1),ring(.17,0,.01,1)],mid=[...c,F(...c),1],pos=[...R.flat(),mid];
    // Each face its own way out: broken, not melted.
    const tri=(a,b,d,turn=false)=>{const die=hash(a+i*77,b,2);if(ccw===turn)[b,d]=[d,b];const A=pos[a],B=pos[b],D=pos[d],m=unit(cross(sub(B.slice(0,3),A.slice(0,3)),sub(D.slice(0,3),A.slice(0,3)))),cx=(A[0]+B[0]+D[0])/3-c[0],cy=(A[1]+B[1]+D[1])/3-c[1],s=m[2]*1.0+(cx*m[0]+cy*m[1])*2>=0?1:-1,w=m.map(x=>x*s),top=min(a,b,d)>=3*n;o.I.push(...[A,B,D].map(p=>v(p.slice(0,3),top?way(p[0],p[1]):w,[i,p[3],hash(i,3,seed),die])));};
    for(let r=1;r<R.length;r++)for(let j=0;j<n;j++){const e=(j+1)%n,a=(r-1)*n;tri(a+j,a+e,a+n+e);tri(a+j,a+n+e,a+n+j);}const a=(R.length-1)*n;for(let j=0;j<n;j++)tri(a+j,a+(j+1)%n,R.length*n);
    // (Its back: a blunt point.)
    const b=pos.push([...c,F(...c)-q.deep-.18,.05])-1;for(let j=0;j<n;j++)tri(j,(j+1)%n,b,true);
  });return o;
}
function brittleArt(scene,P,light,level){
  const T=THREE,o=brittleForm(P),N=46,g=new T.BufferGeometry();for(const [k,l,n] of [['position',o.P,3],['normal',o.N,3],['q',o.Q,4]])g.setAttribute(k,new T.Float32BufferAttribute(l,n));g.setIndex(o.I);
  const at=Array.from({length:N},()=>new T.Vector4(0,0,0,0)),turn=Array.from({length:N},()=>new T.Vector4(0,0,0,1)),mid=Array.from({length:N},(_,i)=>{const q=P.pieces[i];return new T.Vector3(...(q?[q.a,q.b,P.front(q.a,q.b)-q.deep*.4]:[0,0,0]));});
  const mm=mineMaterial(light,level,{uniforms:{oldGrain:{value:mineGrain()},at:{value:at},turn:{value:turn},mid:{value:mid}},vertex:`attribute vec4 q;uniform vec4 at[${N}],turn[${N}];uniform vec3 mid[${N}];varying vec4 vQ;vec3 spin(vec4 r,vec3 v){return v+2.*cross(r.xyz,cross(r.xyz,v)+r.w*v);}
      void main(){int i=int(q.x+.5);vec4 a=at[i],r=turn[i];vec3 p=spin(r,(position-mid[i])*a.w)+mid[i]+a.xyz,n=spin(r,normal);op=position;on=normal;vQ=q;vec4 v=modelMatrix*vec4(p,1.);wp=v.xyz;ey=cameraPosition-wp;wn=mat3(modelMatrix)*n;gl_Position=a.w>.001?projectionMatrix*viewMatrix*v:vec4(2.,2.,2.,1.);}`,
    paint:`varying vec4 vQ;${MINE_GLSL}void paint(out vec3 col,out vec3 N,out float rough,out float ao,out float met,out vec3 glow){vec3 n=normalize(wn);if(dot(n,ey)<0.)n=-n;vec3 w=pow(abs(on)+.01,vec3(4.));w/=w.x+w.y+w.z;float near=1.-smoothstep(9.,34.,length(ey));vec4 a=gr(op*.21+vQ.z,w),b=gr(op*.63,w),c=gr(op*1.9+.3,w),d=gr(op*5.3,w);
      float m=a.r*.45+b.r*.35+c.r*.20;col=mix(vec3(.046,.031,.018),vec3(.112,.074,.041),smoothstep(.30,.70,m))*(.76+.46*vQ.z)*(.66+.62*d.r);col=mix(col,vec3(.140,.098,.060)*(.7+.5*c.r),smoothstep(.55,.74,b.r*.5+c.r*.5)*.38);
      // Fine cracks run on through the pieces; the wide ones between them are full of earth.
      float k=smoothstep(.80,.90,gr(op*.34+.2,w).g),e=1.-smoothstep(.10,.75,vQ.y+(c.r-.5)*.35);col*=1.-.60*k*near;col=mix(col,vec3(.018,.012,.008)*(.6+.8*c.r),e*.92);float g=smoothstep(.56,.72,a.r*.4+b.r*.3+.26*max(on.y,0.))*smoothstep(.25,.7,vQ.y);col=mix(col,vec3(.026,.036,.009)*(.4+1.1*c.r),g*.55);
      N=bent(n,a.r*1.6+b.r*1.1+c.r*.55+d.r*.18-k*.5,.050*mix(.35,1.,near));rough=.95;met=0.;ao=mix(.22,1.,smoothstep(0.,.8,vQ.y));glow=vec3(0.);}`});
  mm.mat.name='brittle rock';const e=new T.Mesh(g,mm.mat);e.frustumCulled=false;e.matrixAutoUpdate=false;e.name='brittle rock';scene.add(e);mm.cast(e);
  const base=new T.Matrix4().makeBasis(new T.Vector3(...P.side),new T.Vector3(0,1,0),new T.Vector3(...P.out)).setPosition(...P.at),fr=new T.Matrix4();
  return {mesh:e,tris:o.I.length/3,drop(){scene.remove(e);if(e.shade){e.shade.visible=false;const c=e.shade.caster||e.shade;if(c.parent)c.parent.remove(c);}g.dispose();mm.mat.dispose();},draw(on,fro){const seen=on&&P.state!=='gone';e.visible=seen;if(e.shade)e.shade.visible=seen&&P.state==='whole';if(!seen)return;fr.fromArray(fro).multiply(base);e.matrix.copy(fr);e.matrixWorldNeedsUpdate=true;if(e.shade){e.shade.matrix.copy(fr);e.shade.matrixWorldNeedsUpdate=true;}
    P.pieces.forEach((q,i)=>{if(i<N){at[i].set(q.p[0],q.p[1],q.p[2],q.on?q.k??1:0);turn[i].set(...q.q);}});}};
}
if(typeof module!=='undefined')module.exports={brittleRules,brittlePlug,brittleRock,brittleForm};
