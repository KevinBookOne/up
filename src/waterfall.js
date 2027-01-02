'use strict';
// HIS WATERFALL: the rain he has gathered runs out of a crack in him and down his rock, a band as wide as a gate. In it one is pressed down: a firm pick holds, but nobody climbs up in it, only slowly aside. As he puts his foot down it stops: then one can cross, and sees what is behind it.
// fallRules: its numbers, his moves in it (tap), its course over the rock (course), what it does to a body (pure, Node-tested). waterfall(level, list, o): hangs them into a level, before its play begins and after all else that sticks in him (as giantFoes, veteran-foes.js). fallPlay: in the game. How it looks and sounds: waterfall-look.js, waterfall-sound.js; its test room: waterfall-room.js.
//   list: plain numbers (fallRules.NUMBERS: least, most, first): {u, v: the middle of its crack, in the wall's own numbers (aside, up); wide, long (m); strong: how much water; stop: so long it stays away once his foot is down (s); tilt: how the crack leans (degrees); hollow: the floor of the hollow behind it, so far under the crack (m; 0: none); wall: its id, if it is not the first one}.
//   o.place(q, u, v) -> [x, y, z] in his part's metres on the face, o.out(q, u, v) -> its way out: for a wall that journey-rock.js does not know; o.taught: how often each hint is said (3).
// level.falls: {set(list): another list, at once (the level editor), fits(entry) -> '' or why it cannot be there, water}.
const fallRules=(()=>{
  const {min,max,hypot,abs,sin,cos,exp,sqrt,floor,ceil,round,PI,atan2}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  /* BIGFALL: RESTS: where the steps of a wide one are, for each that had to make room for something (waterfall.beside) */const RESTS=new Map(),spot=e=>[e.u,e.v,e.wide,e.long,e.tilt,e.hollow].join(' ');
  const NUMBERS={wide:[1.6,30,3.4],long:[6,150,24],strong:[.5,3,1],/* BIGFALL (were 6, 45, 1.5; hollow 30) */stop:[1,6,2.2],tilt:[-25,25,9],hollow:[0,120,0],costs:[20,120,85],calm:[0,1,1]/* BIGFALL: calm places in a wide one: 1: as many as it takes, 0: none */},own=e=>{const o={};for(const k in NUMBERS){const [a,b,f]=NUMBERS[k],v=+(e[k]??f);o[k]=max(a,min(b,v===v?v:f));}if(o.hollow&&(o.hollow<4.5||o.hollow>o.long-1||o.wide<2.4))o.hollow=0;o.calm=round(o.calm);if(o.calm&&o.wide>6){const n=e.rests??RESTS.get(spot(e));if(n)o.rests=n;}return o;};
  // The water: G: its weight (m/s2), AIR, ROCK: how fast it gets in the air and down his rock (m/s); OUT: how it leaves the crack (out, down: m/s); THICK: so far its middle is from the rock (m); PULL: it clings: so it is drawn back to the rock, within NEAR m (m/s2). RUNS: how fast it runs over a ledge (m/s); FLAT: on ground so broad it runs out (m).
  const G=13,AIR=11.5,ROCK=6.2,OUT=[1.15,.35],THICK=.07,PULL=2.4,NEAR=1.15,MOST=10,RUNS=1.05,FLAT=2.0;
  // THE CLOCK OF THE WATER (tau): it goes as fast as the water goes down him. He goes down under it: the water hangs in the air, and its clock stands nearly still; he goes up into it: it runs. HEAVY: how much of his pull (m/s2) makes 1 of it in a second, CALM: how soon it runs evenly again (1/s).
  const HEAVY=7.2,CALM=2.2,SLOW=-.12,QUICK=2.1;
  // Shut: over so long the last of it leaves the crack; open: over so long the first (s of its clock). WRAP: its clock begins anew (what is drawn repeats after that).
  const SHUTS=.34,OPENS=.26,WRAP=1024;
  // TORN: what is out as he goes down leaves the rock everywhere at once and falls apart into rain: from .. to so long after he has begun (s).
  const TORN=[.20,.95];
  // When does the crack give water: cuts: [[shut, open] ..] by its clock. -> 0..1 for the water that came out at T.
  const gives=(cuts,T)=>{let k=1;for(const [a,b] of cuts)k*=1-ease(a,a+SHUTS,T)*(1-ease(b,b+OPENS,T));return k;};
  // step(dt, him): him: {pull: what acts on you, up is more than 0 (m/s2), down: the DOWN that is on, or null}. -> .dry: s until it opens again (0: it runs).
  function tap(stop=NUMBERS.stop[2]){
    const S={tau:100,r:1,cuts:[],shut:false,left:0,had:null,loose:0,since:9,torn:0,at:-1e6};
    S.step=(dt,him)=>{
      S.r=max(SLOW,min(QUICK,S.r+dt*(-(him.pull||0)/HEAVY+(1-S.r)*CALM)));S.tau+=dt*S.r;
      // (Thrown up in the cracks of him, it does not come out, and what is out leaves the rock.)
      if(him.down&&him.down!==S.had){S.had=him.down;if(!S.shut){S.shut=true;S.since=0;S.at=S.tau;S.cuts.push([S.tau,1e9]);while(S.cuts.length>2)S.cuts.shift();}}
      if(S.shut){if(him.down)S.left=stop;else if((S.left-=dt)<=0){S.shut=false;S.left=0;S.cuts[S.cuts.length-1][1]=S.tau;}}
      S.since+=dt;S.torn=ease(TORN[0],TORN[1],S.since);
      const l=max(0,min(1,(.75-S.r)/.6));S.loose+=(l-S.loose)*(1-exp(-dt*(l>S.loose?9:2.6)));
      if(S.tau>WRAP){S.tau-=WRAP;S.at-=WRAP;for(const c of S.cuts){c[0]-=WRAP;if(c[1]<1e8)c[1]-=WRAP;}}
    };
    S.gives=T=>gives(S.cuts,T)*(T<S.at+.1?1-S.torn:1);return S;
  }

  // BIGFALL: a big one: wider than 6 m (w: 0..1 at 30 m), longer than 45 m (l: 0..1 at 150 m). Up to there all is as it always was. So much water goes faster; its net has wider meshes, its wet rock too. SPAN: who crosses it pays the price of a whole one for each so many metres.
  const SPAN=6,big=(q,rough)=>{const w=max(0,(q.wide-6)/24),l=max(0,(q.long-45)/105),on=w>0||l>0;return {on,w,l,strands:w>0?41+round((q.wide-6)*2.5):max(9,round(q.wide/STRAND)+1),row:ROW+.45*l,air:AIR+12.5*l**.6,rock:ROCK+8.8*l**.6,most:MOST+14*l,down:.26+.45*l,aside:.27+.38*w,edge:1.25+2.2*max(w,l*.6)};};
  // (rough: while a bar is drawn: a third of its strands and rows: there in a moment.)
  // (How dense it is, as the picture and the price have it: a wide one is a mass.)
  const body=(q,Z=big(q))=>Z.on?min(1.6,q.strong)+.9*max(Z.w,.6*Z.l):min(1.5,q.strong);
  const rough=Z=>({...Z,on:true,rough:true,strands:max(12,round(Z.strands*.45)),row:Z.row*1.9,down:Z.down*2,aside:Z.aside*2});
  // ---------- BIGFALL: wider than 6 m it is several streams, and between them calm lanes ----------
  // GAP: so much rock looks through between two of them (m); OPEN: under the crack it is one, from .. to so far down they part (m); STEPS: in each lane a place to stand, every so many metres, all of them nearly at one height: from one to the next one crosses while it stands still. (1.2 m of each and more are calm: no water reaches him there: C.at.)
  // lanes(own) -> [{x: aside of the crack's middle, g: how wide (m)}], from one side to the other. The thickest stream is in the middle (the hollow is behind it), no stream is wider than LANE less GAP.
  const GAP=1.55,OPEN=[1.3,5.2],STEPS=10,LANE=6.5;
  function lanes(q){if(q.wide<=6)return [];const W=q.wide/2,l=[];
    if(!q.hollow&&q.wide<9.5)l.push({x:-W+.58*(q.wide-GAP)+GAP/2,g:GAP});
    else{const m=q.wide<9.5?1.9:2+.2*min(1,(W-4.75)/10),r=W-m,n=ceil(r/LANE),g=min(GAP,r-.5),s=(r-n*g)/n;for(const t of [-1,1])for(let i=0,x=m;i<n;i++){l.push({x:t*(x+g/2),g});x+=g+s*(n<2?1:i%2?.9:1.1);}}
    return l.sort((a,b)=>a.x-b.x);}
  // Where a lane is D metres under the crack: it winds its way; at a step the water parts around it. (Without calm places: narrow, now open, now shut.)
  // (downs: how far down the steps of a lane are; kink: under each of them it goes on so far aside (m), now here, now there.)
  const KINK=.42,known=new WeakMap(),downs=(q,i)=>{let K=known.get(q);if(!K)known.set(q,K=[]);if(K[i])return K[i];const t=Math.tan(q.tilt*PI/180),l=K[i]=[],from=max(5.5,4+q.wide/2*abs(t)),at=q.hollow?q.hollow-STEPS*floor((q.hollow-from)/STEPS):from+1;for(let D=at;D<q.long-3;D+=STEPS)l.push(D+(q.hollow&&abs(D-q.hollow)<1?.5:1.3)*sin(D*1.7+i*2.1));return l;};
  const kink=(q,D,i)=>{let x=0,n=i;for(const d of downs(q,i)){if(D<d+.3)break;x=mix(x,(n++%2?1:-1)*KINK*(.75+.25*sin(d*3.1+i)),ease(d+.3,d+2.9,D));}return x;};
  const winds=(q,D,i)=>(.85*sin(D*.115+q.wide)+(.42*sin(D*.31+i*1.3)+min(1,(q.wide-6)/16)*(.25*sin(D*.31+i*1.3)+.28*sin(D*.57+i*2.3)+.85*sin(D*.125+i*2.9))+kink(q,D,i)))*(q.hollow?1-exp(-(((D-q.hollow+1.2)/7)**2)):1);
  // rests: how far down the steps of a lane are: every 8 m, never more than 9 m apart; or as waterfall.beside has laid them: 'lane:metres ..' (and '-lane': no nose under the crack). (The lane itself winds as ever: downs.)
  const EACH=8,lain=new WeakMap(),rests=(q,i)=>{let K=lain.get(q);if(!K){lain.set(q,K=lanes(q).map(()=>[]));if(q.rests){for(const s of q.rests.split(' ')){const [a,d]=s.split(':');if(d!==undefined)K[+a].push(+d);}}
      else{const from=max(5.5,4+q.wide/2*abs(Math.tan(q.tilt*PI/180))),at=q.hollow?q.hollow-EACH*floor((q.hollow-from)/EACH):from+1;for(const [n,l] of K.entries())for(let D=at;D<q.long-3;D+=EACH)l.push(round((D+.5*sin(D*1.7+n*2.1))*100)/100);}}return K[i]||[];};
  const noses=q=>{const no=q.rests?q.rests.split(' '):[];return lanes(q).filter((a,i)=>!no.includes('-'+i));};
  const steps=q=>{if(!q.calm||q.wide<=6)return [];const l=[];for(const [i,a] of lanes(q).entries())for(const d of rests(q,i))l.push({i,D:d,x:a.x+winds(q,d,i)});return l.sort((a,b)=>a.D-b.D);};
  // How much water there is at a place of it, 0..1: its outer sides are veils and threads; in its streams are places where his rock looks through. x: aside (m), D: under the crack (m), o: to its outer side (m).
  const grain=(x,y)=>{const a=floor(x),b=floor(y),u=ease(0,1,x-a),v=ease(0,1,y-b),h=(i,j)=>{const s=sin(i*127.1+j*311.7)*43758.5453;return s-floor(s);};return mix(mix(h(a,b),h(a+1,b),u),mix(h(a,b+1),h(a+1,b+1),u),v);};
  const veil=(q,x,D,o)=>{const k=ease(2,8,D),s=ease(.2,.3+.13*q.wide**.75,o),f=ease(.34,.60,grain(x*1.45+q.wide,D*.05)),h=ease(.64,.78,grain(x*.52+17,D*.085+q.wide)*.7+grain(x*1.3,D*.19+5)*.3);return 1-k*(1-mix(f*.75,1,s)*(1-.9*h));};
  // ways(own) -> {of(i, N): which stream a strand belongs to, and where in it (0..1); at(strand, D) -> [aside, metres to its stream's nearer edge, half open .. 1: parted]}.
  function ways(q,N){const L=lanes(q),W=q.wide/2,ST=steps(q),n=L.length,xs=Array.from({length:N},(_,i)=>-W+q.wide*i/(N-1)),of=xs.map(x=>L.filter(a=>a.x<x).length),first=[],last=[];of.forEach((s,i)=>{if(first[s]===undefined)first[s]=i;last[s]=i;});
    const at1=(k,D)=>L[k].x+winds(q,D,k),gap=(k,D)=>{const a=L[k];if(!q.calm)return max(.05,a.g*(.34+.42*sin(D*.23+k*2.3)+.2*sin(D*.61+k)));let g=a.g+.52*(1-ease(6,10,D))+1.9*max(0,abs(winds(q,D+.7,k)-winds(q,D-.7,k))/1.4-.14)+.10*ease(50,90,D);for(const s of ST)if(s.i===k&&abs(D-s.D)<5)g+=.3*exp(-(((D-s.D+.8)/(D>s.D?2.6:1.9))**2));return g;};
    // (Its outer edges are never one straight line: threads leave it and come back.)
    const inn=(t,D)=>(.16-.07*min(1,(q.wide-6)/9))*(1+sin(D*.29+t*2+q.wide)+.6*sin(D*.83+t))*2;
    const thick=Array.from({length:n+1},(_,s)=>{const m=abs(s-n/2)/max(1,n/2);return n<2?(s?.82:1):1-.12*m**1.5;});/* (the middle one is the thickest) */
    const edges=(s,D)=>[s?at1(s-1,D)+gap(s-1,D)/2:-W+inn(-1,D),s<n?at1(s,D)-gap(s,D)/2:W-inn(1,D)];
    return {of,n,lanes:L,thick,edges,part:D=>ease(OPEN[0],OPEN[1],D),at(i,D){const s=of[i],k=ease(OPEN[0],OPEN[1],D),f=(i-first[s])/max(1,last[s]-first[s]),[a,b]=edges(s,D),x=a+(b-a)*f;return [mix(xs[i],x,k),mix(W-abs(xs[i]),max(0,min(f,1-f)*(b-a)),k),k];}};}

  // ---------- its course ----------
  // Each strand of it is one drop that is followed: it flies, strikes the rock, slides on it as fast as rock lets water go, breaks on a ledge, runs over its edge, flies on.
  // o: {F(x,y,z): metres to the rock, FAR, own, made([x,y,z]): is his rock made there (else it waits: his parts are made as one comes near), at(x): [x,y,z] on the face, x m aside of the crack's middle, on its edge; out(x): the way out there}. next(): follows one more of them; .ready when all are done; .wait: his rock is not made there yet.
  // STRANDS: one each so many metres; ROW: the net has a row each so many metres of way; BACK: it comes from so deep in the crack.
  const STRAND=.15,ROW=.30,BACK=.75,TALL=.25;
  function course(o){
    const {F,own:q}=o,Z=o.rough?rough(big(q)):big(q),V=Z.w?ways(q,Z.strands):null/* BIGFALL: its streams */,slow=Z.on||o.slow/* BIGFALL: a little at a time */,FAR=o.FAR??1e3,N=Z.strands,C={N,big:Z,each:Z.row,own:q,lines:[],hits:[],ready:false,none:false,wait:false,rows:0,P:null,A:null,B:null,O:null};let top=0,g=[0,0,0];
    const grad=p=>{const e=.07;g=unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);return g;};
    // (Its two edges carry less water: they are slower, and end sooner.)
    function follow(i){
      const x=-q.wide/2+q.wide*i/(N-1),n=o.out(x),a=o.at(x),mid=1-(2*x/q.wide)**2,b=o.at(x+.5),t=(b[2]-a[2])*n[0]-(b[0]-a[0])*n[2]<0?-1:1/* (some walls count to the left, some to the right) */,side=[-n[2]*t,0,n[0]*t],L={x,n,side,p:[],age:[],free:[],foam:[],v:[],on:[]};let p=add(a,n,.05),v=[n[0]*(OUT[0]*(.72+.28*mid)),-OUT[1],n[2]*(OUT[0]*(.72+.28*mid))];
      let d=F(...p);if(d>=FAR*.99||o.made&&!o.made([a[0],a[1]-q.long*.5,a[2]]))return null;for(let k=0;k<30&&d<THICK*.6;k++){p=add(p,n,.05);d=F(...p);}
      const p0=p,end=a[1]-q.long*(1-.10*(1-mid));let free=0,foam=0,been=.2,last=-9,flat=0;const dt=1/120;
      for(let t=0,s=0;t<Z.most;t+=dt,s++){
        if(s%2===0){L.p.push(p);L.age.push(t);L.free.push(free);L.foam.push(foam);L.v.push(len(v));L.on.push(been);}
        d=F(...p);if(d>=FAR*.99&&o.made&&!o.made([a[0],p[1],a[2]]))return null;const w=len(v),on=d<THICK*1.6,K=G/(on?Z.rock*Z.rock:Z.air*Z.air);
        v[1]-=G*dt;for(let j=0;j<3;j++)v[j]-=v[j]*w*K*dt;
        if(d<NEAR){grad(p);
          if(!on)for(let j=0;j<3;j++)v[j]-=g[j]*PULL*dt;
          if(d<THICK){
            const c=dot(v,g);p=add(p,g,(THICK-d)*.6);
            if(c<0){
              v=add(v,g,-c);const hard=-c;
              // (It breaks: most of its way out goes into spray.)
              {const w=v[0]*n[0]+v[2]*n[2],k=w>RUNS?(w-RUNS)*.9:0;v[0]-=n[0]*k;v[2]-=n[2]*k;}
              if(hard>1.3&&t-last>.10){last=t;L.hit=p.slice();C.hits.push({p:p.slice(),n:g.slice(),out:n,side,power:hard,age:t,x,v:v.slice(),flat:g[1]});foam=min(1,foam+.10+hard*.075);}
              // (What strikes a ledge runs off it to all sides, most of it over its edge.)
              const h=hypot(g[0],g[2]),ox=n[0]+(h>.05?g[0]/h*.7:0)+side[0]*x/q.wide*.5,oz=n[2]+(h>.05?g[2]/h*.7:0)+side[2]*x/q.wide*.5,l=hypot(ox,oz)||1,k=min(RUNS,hard*.12)*ease(.25,.8,g[1]);v[0]+=ox/l*k;v[2]+=oz/l*k;}
            if(g[1]>.6){const h=hypot(v[0],v[2]),k=(h<RUNS?4.5:-9)*dt;v[0]+=n[0]*k;v[2]+=n[2]*k;foam=min(1,foam+dt*.9);}
          }}
        // (It keeps its place in the band: bumps lead it aside, but never across its neighbour.)
        {const c=v[0]*side[0]+v[2]*side[2],r=sub(p,p0),e=dot(r,side)-(V?V.at(i,a[1]-p[1]+w*.44/* (it swings round only after a while: so it looks ahead) */)[0]-x:0),k=V?c*(1-exp(-dt*6))+e*13*dt:c*(1-exp(-dt*3.2))+e*3.4*dt;v[0]-=side[0]*k;v[2]-=side[2]*k;}
        free=on?0:free+dt;been=on?min(1,been+dt*9):max(0,been-dt*7);foam=max(0,min(1,foam+dt*(on?-.05+.10*w/ROCK:.34)));
        p=add(p,v,dt);flat=on&&g[1]>.6?flat+hypot(v[0],v[2])*dt:max(0,flat-dt*4);/* (A ledge high up it runs over, and falls on; lower down it stays there.) */const most=p[1]>end+9?FLAT*2.2:FLAT;if(p[1]<end||flat>most){L.pool=flat>most;break;}
      }
      return L;
    }
    // The net: rows by the way that each strand has gone, evened out between neighbours, never in the rock.
    function* weave(){
      const R=max(...C.lines.map(l=>{let s=0;l.s=[0];for(let i=1;i<l.p.length;i++)l.s.push(s+=len(sub(l.p[i],l.p[i-1])));return s;})),B=3,M=C.rows=B+ceil(R/Z.row)+1,n=M*N,at=Z.on?(yield,even(M,B)):null,P=C.P=new Float32Array(n*3),A=C.A=new Float32Array(n*4),E=C.B=new Float32Array(n*4),O=C.O=new Float32Array(n*3);C.back=B;
      for(let i=0;i<N;i++){const l=C.lines[i],long=l.s[l.s.length-1];let k=0;for(let j=0;j<M;j++){
        const m=j*N+i,s=at?at[m]:(j-B)*ROW;let p,age,free=0,foam=0,v,on=1;
        if(s<0){const w=(j-B)/B;/* in the crack */p=add(add(l.p[0],l.n,w*BACK),[0,1,0],-w*.10);age=w*BACK/OUT[0];v=OUT[0];}
        else{const e=min(s,long);while(k<l.s.length-2&&l.s[k+1]<e)k++;const f=max(0,min(1,(e-l.s[k])/(l.s[k+1]-l.s[k]||1)));p=l.p[k].map((q,c)=>mix(q,l.p[k+1][c],f));[age,free,foam,v,on]=['age','free','foam','v','on'].map(c=>mix(l[c][k],l[c][k+1],f));if(s>long){p[1]-=s-long;age+=(s-long)/max(2,v);}}
        P.set(p,m*3);A.set([l.x,age,free,foam],m*4);E.set([0,v,s>long-1.2?max(0,(long-s)/1.2):1,on],m*4);O.set(l.n,m*3);}if(slow&&i%8===7)yield;}
      const D=(m,i)=>V?C.lines[i].p[0][1]-P[m*3+1]:0,own1=(m,i,w)=>V&&V.of[i]!==V.of[w]&&D(m,i)>2?i:w;/* BIGFALL: across a lane nobody is a neighbour */
      for(let r=0;r<3;r++){const Q=P.slice(),a=A.slice();for(let j=0;j<M;j++)for(let i=0;i<N;i++){const m=j*N+i,u=j*N+own1(m,i,max(0,i-1)),w=j*N+own1(m,i,min(N-1,i+1));for(let c=0;c<3;c++)P[m*3+c]=Q[m*3+c]*.5+(Q[u*3+c]+Q[w*3+c])*.25;for(let c=0;c<4;c++)A[m*4+c]=a[m*4+c]*.5+(a[u*4+c]+a[w*4+c])*.25;}if(slow)yield;}
      if(Z.on){yield* calm(A,M);}/* BIGFALL */
      for(let j=B;j<M;j++)for(let i=0;i<N;i++){const m=(j*N+i)*3;for(let r=0;r<3;r++){const p=[P[m],P[m+1],P[m+2]],d=F(...p);if(d>=THICK*.8)break;const n=grad(p);for(let c=0;c<3;c++)P[m+c]+=n[c]*(THICK*.85-d);}if(slow&&i===N-1&&j%5===0)yield;}
      // (How far a place of the band is from its nearer edge (m); where neighbours are torn apart, less of it.)
      for(let j=0;j<M;j++)for(let i=0;i<N;i++){const m=j*N+i;E[m*4]=V?V.at(i,D(m,i))[1]:q.wide/2-abs(A[m*4]);const w=V&&i<N-1&&V.of[i]!==V.of[i+1]?m-1:i<N-1?m+1:m-1,d=hypot(P[m*3]-P[w*3],P[m*3+1]-P[w*3+1],P[m*3+2]-P[w*3+2]);E[m*4+2]*=Z.w?1-ease(.9,2.4,d):1-ease(.45,1.1,d);
        // BIGFALL: far down a long one is no body of water any more: rags, threads and drops; the streams at the sides are thinner.
        if(Z.on){const D=C.lines[i].p[0][1]-P[m*3+1],far=Z.l*ease(38,135,D);if(V){const core=ease(.25,1.2,E[m*4])*ease(3,10,D)*V.thick[V.of[i]]*min(1,Z.w*5);/* (the middle of a stream is a mass, also far down and seen from afar) */E[m*4+2]*=mix(1,V.thick[V.of[i]],ease(3,12,D))*mix(veil(q,A[m*4],D,q.wide/2-abs(A[m*4])),1,.55+.30*core)*(1+.80*core);}E[m*4+2]*=1-(.38-.16*Z.w)*far;A[m*4+3]=min(1,A[m*4+3]+.45*far);if(V&&D>3){let b=0;for(const k of [V.of[i]-1,V.of[i]])if(k>=0&&k<V.n)for(const d of rests(q,k)){const y=D-d-.2;if(y>-.5&&y<7)b=max(b,ease(-.5,.3,y)*exp(-max(0,y)*.5)*(1-ease(.6,2.6,E[m*4])));}A[m*4+3]=min(1,A[m*4+3]+.6*b);}}}
      // By height, for whoever is in it: where each strand is there, how old, and is water drawn there (more than 0: seen; waterfall-look.js: cover, its mean); broad: so much of it is drawn at that height, all in all (m).
      top=max(...C.lines.map(l=>l.p[0][1]));const low=min(...C.lines.map(l=>l.p[l.p.length-1][1])),H=C.tall=ceil((top-low)/TALL)+1,T=C.T=new Float32Array(H*N*4);C.top=top;C.low=low;
      for(let i=0;i<N;i++){let j=0;for(let h=0;h<H;h++){const y=top-h*TALL;while(j<M-2&&P[((j+1)*N+i)*3+1]>y)j++;const a=(j*N+i)*3,b=a+N*3,f=max(0,min(1,(P[a+1]-y)/(P[a+1]-P[b+1]||1)));const l=C.lines[i],u=a/3*4,w=b/3*4,at=(Q,c)=>mix(Q[u+c],Q[w+c],f);T.set([mix(P[a],P[b],f),mix(P[a+2],P[b+2],f),at(A,1),y>l.p[0][1]+.05||y<l.p[l.p.length-1][1]?-1:seen(at(E,0),at(E,2),at(A,2),at(A,3),body(q))],(h*N+i)*4);}}
      C.broad=new Float32Array(H);for(let h=0;h<H;h++)for(let i=0;i<N-1;i++){const a=(h*N+i)*4,u=T[a+3],v=T[a+7];if(u>0||v>0)C.broad[h]+=hypot(T[a]-T[a+4],T[a+1]-T[a+5])*((v>0?1:u/(u-v))-(u>0?0:u/(u-v)));}
      {const b=C.broad.slice(),n=round(2/TALL);for(let h=0;h<H;h++){let s=0,k=0;for(let j=max(0,h-n);j<=min(H-1,h+n);j++)if(b[j]>.2){s+=b[j];k++;}C.broad[h]=k?s/k:0;}}/* (over two metres up and down: he sinks as he goes) */
      C.of=V?V.of:null;C.ways=V;/* BIGFALL */
      C.woven=true;C.row=0;lay();
    }
    // BIGFALL: the rows of a long one: each strand goes its own way, over more ledges or fewer: so that a row stays one row, all look again and again where the middle one of them is, and hurry or wait a little. -> how far down its way each place of the net is (m).
    function even(M,B){const s=new Float64Array(M*N),L=C.lines,k=new Int32Array(N),yAt=(i,e)=>{const l=L[i],n=l.s.length;if(e<=0)return l.p[0][1];if(e>=l.s[n-1])return l.p[n-1][1]-(e-l.s[n-1]);let a=k[i];while(a>0&&l.s[a]>e)a--;while(a<n-2&&l.s[a+1]<e)a++;k[i]=a;const f=(e-l.s[a])/(l.s[a+1]-l.s[a]||1);return l.p[a][1]*(1-f)+l.p[a+1][1]*f;};
      const ys=new Float64Array(N);for(let j=0;j<M;j++)for(let i=0;i<N;i++)if(j<=B)s[j*N+i]=(j-B)*Z.row;
      for(let j=B+1;j<M;j++){for(let i=0;i<N;i++)ys[i]=yAt(i,s[(j-1)*N+i]+Z.row)-L[i].p[0][1];const Y=ys.slice().sort()[N>>1];for(let i=0;i<N;i++){const a=s[(j-1)*N+i],y=Y+L[i].p[0][1];let lo=a+Z.row*.45,hi=a+Z.row*1.8;if(yAt(i,lo)<=y)s[j*N+i]=lo;else if(yAt(i,hi)>=y)s[j*N+i]=hi;else{for(let n=0;n<9;n++){const e=(lo+hi)/2;if(yAt(i,e)>y)lo=e;else hi=e;}s[j*N+i]=(lo+hi)/2;}}}
      return s;}
    // (And what is beside each other left the crack at nearly the same time: else the masses in it would be torn into stripes. Over about 2 m.)
    function* calm(A,M){const r=max(3,round(1.1/(q.wide/(N-1)))),v=new Float64Array(N+1);for(let t=0;t<2;t++){for(let j=0;j<M;j++)for(const c of [1,3]){for(let i=0;i<N;i++)v[i+1]=v[i]+A[(j*N+i)*4+c];for(let i=0;i<N;i++){const a=max(0,i-r),b=min(N-1,i+r);A[(j*N+i)*4+c]=(v[b+1]-v[a])/(b-a+1);}}yield;}}
    // THE WET ROCK under it and beside it: a net of its own, let down onto the rock from before it: a row each DOWN metres, a place each ASIDE; so far (EDGE) beyond the band. Where a ledge stands out, the rows lie on its edge. Q: [aside, height, is it wet there (0..1), 0].
    const DOWN=Z.down,ASIDE=Z.aside,EDGE=Z.edge/* BIGFALL (were .26, .27, 1.25) */,COLS=C.cols=ceil((q.wide+EDGE*2)/ASIDE)+1,COME=2.8;let base=null;
    function lay(){const foot=C.lines.filter(l=>l.pool&&l.hit)/* BIGFALL (.hit) */,end=foot.length>(Z.on?N*.8:2)?min(...foot.map(l=>l.hit[1]))+.05:C.low+.3,ROWS=max(2,ceil((top+.15-end)/DOWN)+1);C.skin={cols:COLS,rows:ROWS,end,P:new Float32Array(ROWS*COLS*3),N:new Float32Array(ROWS*COLS*3),Q:new Float32Array(ROWS*COLS*4),W:new Float32Array(ROWS*COLS)};base=Array.from({length:COLS},(_,c)=>{const x=-q.wide/2-EDGE+c*ASIDE;return {x,p:o.at(x),n:o.out(x)};});}
    const down=(b,w,y)=>[b.p[0]+b.n[0]*w,y,b.p[2]+b.n[2]*w];
    function wet(j){const k=C.skin,y=top+.15-j*DOWN;for(let c=0;c<COLS;c++){const b=base[c],m=j*COLS+c;let w=COME,d=1;for(let i=0;i<60&&w>-2.2;i++){d=F(...down(b,w,y));if(d<.004)break;w-=max(.006,min(.6,d*.85));}k.W[m]=w;k.Q.set([b.x,y,w>-1.1&&w<COME-.05?1:0,0],m*4);k.P.set(down(b,w,y),m*3);}
      // (A ledge between this row and the one over it: both to its edge.)
      if(j)for(let c=0;c<COLS;c++){const m=j*COLS+c,u=m-COLS,w0=k.W[u],w1=k.W[m];if(w1-w0<.22)continue;const b=base[c],e=mix(w0,w1,.5);let a=y+DOWN,z=y;for(let i=0;i<7;i++){const h=(a+z)/2;if(F(...down(b,e,h))>.004)a=h;else z=h;}k.P[u*3+1]=a+.012;k.P[m*3+1]=z+.012;}
      const r=j-1;if(Z.on){const y0=C.top+.15-j*DOWN,f=ease(0,2.5+9*Z.l,y0-k.end);for(let c=0;c<COLS;c++)k.Q[(j*COLS+c)*4+2]*=f;}if(r>=0)dress(r);if(j===k.rows-1)dress(j);}
    function dress(j){const k=C.skin;for(let c=0;c<COLS;c++){const m=(j*COLS+c)*3,p=[k.P[m],k.P[m+1],k.P[m+2]],n=grad(p);k.P.set(add(p,n,.022+max(0,-F(...p))),m);k.N.set(n,m);}}
    // (Where it ends it fades: never a hard edge.)
    function soften(){const k=C.skin,q=k.Q,R=k.rows;for(let r=0;r<5;r++){const a=q.slice();for(let j=0;j<R;j++)for(let i=0;i<COLS;i++){const m=(j*COLS+i)*4+2;let s=0,l=1;for(const [y,x] of [[-1,0],[1,0],[0,-1],[0,1]]){const v=j+y<0||j+y>=R||i+x<0||i+x>=COLS?a[m]:a[m+(y*COLS+x)*4];s+=v;l=min(l,v);}q[m]=r<1?min(a[m],l):min(a[m],a[m]*.3+s*.175);}}}
    // THE POOL at its foot, where the ground is so broad that it runs out: white water that goes out from where it strikes, let down onto the ground: rings of places [aside, ahead (m from its middle), how far, is there ground].
    const RINGS=9,ROUND=30,WIDE=2.7;function pool(){C.pools=[];/* BIGFALL: one for each stream that comes down on ground */const all=C.lines.map((l,i)=>[l,V?V.of[i]:0]).filter(([l])=>l.pool&&l.hit);for(let s=0;s<=(V?V.n:0);s++)pool1(all.filter(a=>a[1]===s).map(a=>a[0]));C.pools.sort((a,b)=>b.age-a.age);C.pool=C.pools[0]||null;}
    function pool1(l){if(l.length<3)return;const wide=V?max(1.6,...l.map(a=>abs((a.hit[0]-l[0].hit[0])*a.side[0]+(a.hit[2]-l[0].hit[2])*a.side[2])))*1.15:q.wide;const c=[0,1,2].map(i=>l.reduce((s,q)=>s+q.hit[i],0)/l.length),age=l.reduce((s,q)=>s+q.age[q.age.length-1]-1.6,0)/l.length,n=C.lines[N>>1].n,side=C.lines[N>>1].side,P=new Float32Array((RINGS+1)*ROUND*3),Q=new Float32Array((RINGS+1)*ROUND*4),M_=new Float32Array((RINGS+1)*ROUND*3);
      for(let j=0,m=0;j<=RINGS;j++)for(let i=0;i<ROUND;i++,m++){const w=i/ROUND*2*PI,s=WIDE*j/RINGS,x=cos(w)*s*(wide/3.4*.75+.35),z=sin(w)*s;let p=[c[0]+side[0]*x+n[0]*z,c[1]+.9,c[2]+side[2]*x+n[2]*z],d=F(...p),ok=d>.02?1:0;for(let t=0;t<1.7&&d>.012;){const k=max(.01,d*.8);p[1]-=k;t+=k;d=F(...p);}if(d>.03||p[1]<c[1]-.55)ok=0;const g_=grad(p);if(g_[1]<.45)ok*=.3;P.set([p[0],p[1]+.035,p[2]],m*3);M_.set(g_,m*3);Q.set([x,z,s/WIDE,ok],m*4);}
      C.pools.push({P,Q,N:M_,rings:RINGS,round:ROUND,age,c});}
    C.next=()=>{if(C.ready||C.none)return true;const l=follow(C.lines.length);C.wait=!l;if(!l)return false;C.lines.push(l);if(C.lines.length===N)for(const _ of weave());return C.ready;};
    {const f=C.next;C.next=()=>{if(!C.woven||C.ready)return f();for(let i=0;i<2&&C.row<C.skin.rows;i++)wet(C.row++);if(C.row>=C.skin.rows){soften();pool();C.ready=true;}return C.ready;};}
    // BIGFALL: a big one grows for so many ms at a time: next(ms); by the clock on the wall (the page's own may stand still).
    if(slow){const grow=function*(){for(let i=0;i<N;i++){const l=follow(i);if(!l){C.none=true;return;}C.lines.push(l);yield;}yield* weave();while(C.row<C.skin.rows){wet(C.row++);yield;}soften();yield;pool();C.ready=true;}();C.next=(ms=3)=>{const end=Date.now()+ms;while(!C.ready&&!C.none&&!grow.next().done&&Date.now()<end);return C.ready;};}
    // Of a place at height y: how far the water that one sees is from it (m, seen from over it; behind it, between it and the rock: BEHIND times as far), how old it is there; out: one is beside it, so far; broad: how much of it there is at that height (m): {d, age, out, broad, i: the strand nearest to it}; null: none there.
    const Q={d:0,age:0,out:0,broad:0,i:0};
    C.at=(x,y,z)=>{if(!C.ready||y>top+.1||y<C.low)return null;const h=max(0,min(C.tall-1,round((top-y)/TALL)))*N*4,T=C.T;let b=1e9,I=0,K=0,end=false;for(let i=0;i<N-1;i++){const a=h+i*4,u=T[a+3],v=T[a+7];if(u<=0&&v<=0)continue;
        const ax=T[a],az=T[a+1],ux=T[a+4]-ax,uz=T[a+5]-az,l=ux*ux+uz*uz,from=u>0?0:u/(u-v),to=v>0?1:u/(u-v),k=max(from,min(to,((x-ax)*ux+(z-az)*uz)/(l||1))),e=(x-ax-ux*k)**2+(z-az-uz*k)**2;if(e<b){b=e;I=i;K=k;end=k<=from&&(from>0||i===0||T[a-1]<=0)||k>=to&&(to<1||i===N-2||T[a+11]<=0);}}
      if(b>1e8)return null;const a=h+I*4,L=C.lines[I],dx=x-mix(T[a],T[a+4],K),dz=z-mix(T[a+1],T[a+5],K),o=dx*L.n[0]+dz*L.n[2];Q.age=mix(T[a+2],T[a+6],K);Q.out=end?abs(dx*L.side[0]+dz*L.side[2]):0;Q.d=(end?abs(o):sqrt(b))*(o<0?BEHIND:1);Q.broad=C.broad[h/N/4];Q.i=K>.5?I+1:I;return Q;};
    return C;
  }

  // THE SHELF (the level editor): one new waterfall, and the editor hangs all of a wall anew: a course that is there already is taken again, if it has the same numbers and the rock along it is the same. course(key, q: its wall (rev, pits), e, H: his frame, make(h)): the one that lies there, or a new one; h.H: the frame that is asked now. done(C): it is finished: what the rock is like along it. tidy(keys): of all that is not in the list the newest SPARE stay (undo, a bar drawn back).
  const SPARE=6;function shelf(){
    const M=new Map(),near=(q,e,own)=>{const w=own.wide/2+big(own).edge+.3,up=w*abs(Math.tan(own.tilt*PI/180))+1;return JSON.stringify((q.pits||[]).filter(([u,v,a=1,b=1])=>abs(u-e.u)<w+a*1.6&&v<e.v+up+b*1.6&&v>e.v-own.long-up-b*1.6));}/* (the holes in his rock that it, or the wet rock beside it, runs over) */;
    const marks=(C,F)=>{const q=C.own,far=max(.5,sqrt(q.wide*q.long/1500)),a=max(1,round(far/(q.wide/(C.N-1)))),b=max(1,round(far/C.each)),l=[];for(let j=C.back;j<C.rows;j+=b)for(let i=0;i<C.N;i+=a){const k=(j*C.N+i)*3,p=[C.P[k],C.P[k+1],C.P[k+2]];l.push([p,F(...p)]);}return l;};
    return {get size(){return M.size;},
      course(key,q,e,own,H,make){const rev=q.rev||0,pits=near(q,e,own),had=M.get(key);
        if(had&&!had.C.none&&(had.rev===rev||had.marks&&had.pits===pits)){const was=had.h.H;had.h.H=H;if(had.rev===rev||had.marks.every(([p,d])=>abs(had.F(...p)-d)<.004)){had.rev=rev;M.delete(key);M.set(key,had);return had.C;}had.h.H=was;}
        const h={H},[C,F]=make(h);M.delete(key);M.set(key,{C,F,h,rev,pits,q,marks:null});return C;},
      done(C){for(const s of M.values())if(s.C===C&&!s.marks&&(s.q.rev||0)===s.rev)s.marks=marks(C,s.F);},
      tidy(keys){const l=[...M.keys()].filter(k=>!keys.includes(k));for(const k of l.slice(0,max(0,l.length-SPARE)))M.delete(k);}};}

  // Is water drawn at a place of the net (more than 0: yes)? edge: m from its edge, there: is it whole there, free, foam: as the net has them: what the look makes of it on the mean.
  const seen=(edge,there,free,foam,strong)=>min((edge-.06)*1.5,.245-(-.05+.03*foam+.09*ease(.12,1.1,free)+.1*(1-strong))+(ease(-.1,.36,edge)*there-1)*.42);

  // ---------- what it does to you ----------
  // It reaches you: SKIN: so near to you it must be (m), from there to MISS less and less; beside it: as far as your shoulder is in it (SHOULDER: m from your middle). HEAD, CHEST: these it must meet (m over your feet).
  const SKIN=.50,MISS=.78,BEHIND=1.7,SHOULDER=[.05,.30],HEAD=1.55,CHEST=1.0;
  // PRESS: hanging in it you sink until your arms are straight (m/s); ASIDE: so much of your usual speed aside is left.
  // What it costs to fight through it: `costs` of 100 strength for the whole band, WADE of that for the way aside (each piece of it once, measured by how much water there is at his height, no more than EVEN a second: as he goes), STAND of it for each second, moving or not. Out of it nothing, from the first moment; what is not paid then is forgotten a third of a second later. What the hanging itself takes is part of that price (up to AHEAD of it at a time): so it is nearly the same at every height, slow or quick. The first TOUCH s are free. Without strength it washes you off. SLIP: every so many seconds one of the picks slides down SLIDE m.
  // In the air: WEIGHT: it throws you down (m/s2), no faster than FALLS (m/s), AWAY: and off the rock (m/s2), HOLDS: and takes your way aside from you (1/s): nobody leaps through it. On your feet: WALK, JUMP: so much is left of them.
  const PRESS=1.5,ASIDE=.30,WADE=.82,STAND=.040,EVEN=.38,AHEAD=.10,TOUCH=.6,SLIP=.8,SLIDE=.08,WEIGHT=48,FALLS=8.5,AWAY=5,HOLDS=9,WALK=.5,JUMP=.42;
  // How much of it falls on a body with its feet at p: 0..1. c: its course, t: its tap.
  function on(c,t,p){let k=0;for(const [h,w] of [[HEAD,.6],[CHEST,.4]]){const q=c.at(p[0],p[1]+h,p[2]);if(q&&q.d<MISS&&q.out<SHOULDER[1])k+=w*(1-ease(SKIN,MISS,q.d))*(1-ease(SHOULDER[0],SHOULDER[1],q.out))*t.gives(t.tau-q.age);}return k*max(0,min(1.2,.35+.65*t.r))*min(1.2,.6+.4*c.own.strong);}
  // k: how much it is on you, S.owed: what of the way is not paid yet (of 1), way: so far aside in this step (m), spent: what the hanging itself took.
  const pays=(own,k,S,way,dt,spent=0,broad=own.wide)=>{const W=min(SPAN,own.wide);S.owed=max(-AHEAD,S.owed+WADE*way/max(W*.5,min(W,broad+.3))/* BIGFALL */-spent/own.costs);const x=max(0,min(S.owed,EVEN*dt));S.owed-=x;return own.costs*(STAND*dt*k+x);};
  // A body in the air, one step. n: the way out [x, z].
  function throws(p,k,n,dt){if(k<.05)return;const to=-FALLS*k,a=-n[1]*p.vx+n[0]*p.vz,h=a*(1-exp(-HOLDS*k*dt));p.vx+=n[1]*h;p.vz-=n[0]*h;if(p.vy>to)p.vy=max(to,p.vy-WEIGHT*k*dt);p.vx+=n[0]*AWAY*k*dt;p.vz+=n[1]*AWAY*k*dt;}

  // ---------- what is cut into the rock ----------
  // CRACK: how high (m) in its middle, how deep; HOLLOW: half as wide (the band hides it), how high, how deep. cut(own, x, y, w) -> metres to what is cut away (less than 0: air), at a place x m aside of the crack's middle, y m over it, w m out of his smooth face.
  const CRACK={H:.80,D:1.25},HOLLOW={W:q=>min(1.65,q.wide*.43),H:2.55,D:2.7};
  const jag=x=>.10*sin(x*2.3+1.1)+.06*sin(x*5.1+.4),lip=(q,x)=>x*Math.tan(q.tilt*PI/180)+jag(x);
  function cut(q,x,y,w){
    let d=9;const W=q.wide/2+.28,k=1-(x/W)**2;
    if(y>-W&&y<W+1.2){const b=y-lip(q,x)+.10,h=CRACK.H*sqrt(max(0,k))*(1+.22*sin(x*3.3+2));d=max(abs(x)-W,-b-w*.10,(b-h)*.9,-w-CRACK.D);}
    if(q.hollow){const b=y+q.hollow,W=HOLLOW.W(q),a=x/W,r=HOLLOW.H*(1-.16*a*a)+.10*sin(x*2.7+w*1.9),D=HOLLOW.D*(1-.18*a*a);d=min(d,max(abs(x)-W-.14*sin(b*2.1+1),-b,(b-r)*.9,-w-D));}
    return d;
  }
  return {NUMBERS,own,G,AIR,ROCK,OUT,THICK,MOST,HEAVY,CALM,SLOW,QUICK,SHUTS,OPENS,WRAP,TORN,gives,tap,STRAND,ROW,BACK,course,big,SPAN,RESTS,spot,rests,noses,EACH,lanes,steps,ways,winds,veil,body,GAP,STEPS,/* BIGFALL */SKIN,MISS,HEAD,CHEST,PRESS,ASIDE,WADE,STAND,EVEN,AHEAD,TOUCH,SLIP,SLIDE,shelf,SPARE,pays,WEIGHT,FALLS,AWAY,HOLDS,WALK,JUMP,on,throws,CRACK,HOLLOW,lip,cut,add,sub,dot,cross,len,unit,mix,ease};
})();

function waterfall(level,list,o={}){
  const {min}=Math,R=fallRules,S=level.falls=level.falls||{list:[],o,play:null,hung:false},wall=S.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];S.list.push(...list);S.o=o;
  // Nothing grows where it runs (look.js, air.js, journey-vines.js: bare, beds).
  if(level.walls){const all=list.map(e=>[wall(e),e,R.own(e)]);for(const [q,e,w] of all)for(let y=0;y<w.long;y+=1.2)for(let x=-w.wide/2;x<=w.wide/2+.1;x+=min(2,w.wide/3)/* BIGFALL (min) */)(q.beds=q.beds||[]).push([e.u+x,e.v-y,1.1]);
    const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,e,w] of all)if(q.part===part&&y<e.v+1&&y>e.v-w.long&&Math.abs(x*q.s[0]+z*q.s[1]-e.u)<w.wide/2+.6)return true;return bare?bare(part,x,y,z,...a):0;};}
  if(S.hung)return level;S.hung=true;
  const demo=level.demo;level.demo=(scene,p,fight)=>fallPlay(scene,p,fight,level,S.o,demo(scene,p,fight));
  // (climb.js: water.)
  S.water=side=>S.play?S.play.water(side):null;
  S.fits=e=>S.play?S.play.fits(e):'';S.set=l=>{S.list=l.slice();if(S.play)S.play.make();};return level;
}
// (The crack and the hollow, for a wall that is a sheet of numbers (journey-rock.js: bumps, veteran-rock.js: pits): put them in before anything has asked for that wall.)
waterfall.bumps=list=>list.flatMap(e=>{const w=fallRules.own(e),H=fallRules.HOLLOW,l=[];if(w.wide>6){/* BIGFALL: a broken lip: larger bites, each of another size */const n=Math.round(w.wide/1.1);for(let i=0;i<=n;i++){const r=k=>{const a=Math.sin(i*k+w.wide)*43758.5;return a-Math.floor(a);},s=.75+.75*r(12.9898),x=(i/n-.5)*w.wide;l.push([e.u+x,e.v+fallRules.lip(w,x)+.10+.32*s,.62*(.85+.3*r(4.1)),.36*s,-1.15-.5*r(7.7)]);}
  if(w.calm)for(const a of fallRules.noses(w))l.push([e.u+a.x,e.v+fallRules.lip(w,a.x)-2.1,...waterfall.NOSE]);for(const s of fallRules.steps(w))l.push(...waterfall.STEP.map(([x,y,a,b,o])=>[e.u+s.x+x,e.v-s.D+y,a,b,o]));}else for(let x=-w.wide/2;x<=w.wide/2+.01;x+=.55)l.push([e.u+x,e.v+fallRules.lip(w,x)+.32,.42,.34,-1.1]);if(w.hollow)for(const x of [-.6,0,.6])l.push([e.u+x,e.v-w.hollow+1.2,.8,.95,-H.D*.62]);return l;});

// BIGFALL: the rough one that follows a bar in the level editor: {f: in sight, grow: still on its way}; wipe(): away with it.
waterfall.sketch={f:null,grow:null,born:0};waterfall.wipe=()=>{const K=waterfall.sketch;if(K.f&&K.f.look)K.f.look.gone();K.f=K.grow=null;};
// BIGFALL: a place to stand in a calm lane: [aside, up, half as wide, half as high, out] of its floor.
waterfall.STEP=[[-.5,-.34,.60,.30,.95],[.5,-.34,.60,.30,.95],[0,.85,1.10,.80,-1.0]];waterfall.NOSE=[.62,1.0,.55];
// WHAT STANDS BESIDE IT: a step (and the nose under the crack that parts the water) must not move the rock under or beside another thing of the map by more than MOVES m. So each thing has its own room: half as wide, half as high (ROOM; or what its numbers say); a waterfall, a rope: all the way down.
// A step without room slides along its lane to the nearest free place, never farther than APART m from the last one if there is a free one. What is put down later wins: the step makes room.
// beside(things): before his rock is made (veteran-map.js: put; edit/play.js): then fallRules.own tells all who ask the same: rock, water, editor. lay(e, things) -> {rests: the words for own, n: steps, of: so many it would have alone}.
waterfall.MOVES=.05;waterfall.APART=9;waterfall.ROOM={camps:2.2,bird:1.5,bow:1.5,thief:1.2,crystals:.5,bolts:1.3,flower:1.2};
waterfall.room=t=>{if(!Number.isFinite(t.u)||!Number.isFinite(t.v)||!t.u&&!t.v)return null;
  // (Armour taken off is bare rock; where it was put on, no step would be seen.)
  if(t.id==='armour'){if(t.how!=='on'||typeof t.path!=='string')return null;const p=t.path.split(' ').map(s=>s.split(',').map(Number)).filter(q=>q.length===2&&q.every(Number.isFinite)).map(([x,y])=>[t.u+x/100,t.v+y/100]);return p.length>2?{p}:null;}
  const down=t.id==='fall'?+t.long||24:t.id==='lava-fall'?(+t.above||2)+(+t.drop||8):t.id==='ropes'?+t.l||10:0,S=(waterfall.ROOM[t.id]||.9)*(t.id==='bolts'?1:+t.size||1);let w=+t.wide>0?t.wide/2:down?.3:S,h=down?0:+t.high>0?t.high/2:t.n>0&&t.rise>0?t.n*t.rise/2:t.id==='rock-crack'?(+t.long||6)/2:Math.max(S,String(t.id).startsWith('rock-')?w*.6:0);
  if(!down&&Math.abs(t.turn||0)>25)w=h=Math.max(w,h);return {a:t.u-w,b:t.u+w,c:t.v-down-h,d:t.v+h};};
waterfall.free=(u,v,bumps,rooms)=>{for(const r of rooms){if(r.p){for(const x of [u-.6,u,u+.6]){let io=false;for(let i=0,j=r.p.length-1;i<r.p.length;j=i++){const [a,b]=r.p[i],[c,d]=r.p[j];if(b>v!==d>v&&x<(c-a)*(v-b)/(d-b)+a)io=!io;}if(io)return false;}continue;}
    let m=0;for(const [x,y,ru,rv,o] of bumps){const X=u+x,Y=v+y,dx=Math.max(0,r.a-X,X-r.b)/ru,dy=Math.max(0,r.c-Y,Y-r.d)/rv,q=dx*dx+dy*dy;if(q<7)m+=Math.abs(o)*Math.exp(-q);}if(m>waterfall.MOVES)return false;}return true;};
waterfall.lay=(e,things)=>{const R=fallRules,q=R.own({...e,rests:''}),rooms=things.filter(t=>t!==e&&t.k!==e.k).map(waterfall.room).filter(Boolean),L=R.lanes(q),out=[];let n=0,of=0,same=true;
  for(const [i,a] of L.entries()){const own=R.rests(q,i),free=D=>waterfall.free(e.u+a.x+R.winds(q,D,i),e.v-D,waterfall.STEP,rooms),end=q.long-3,first=own[0]-1;of+=own.length;
    if(!waterfall.free(e.u+a.x,e.v+R.lip(q,a.x)-2.1,[[0,0,...waterfall.NOSE]],rooms)){out.push('-'+i);same=false;}
    let last=null,k=0;for(;;){while(k<own.length&&last!==null&&own[k]<last+5)k++;let want=k<own.length?own[k]:last===null?1e9:last+R.EACH;if(want>=end)break;const lo=last===null?first:last+4.5,hi=Math.min(end,last===null?want+4:last+waterfall.APART);want=Math.min(want,hi);let D=free(want)?want:null;
      if(D===null){same=false;for(let s=.25;D===null&&(want-s>=lo||want+s<=hi);s+=.25)for(const x of [want-s,want+s])if(D===null&&x>=lo&&x<=hi&&free(x))D=x;for(let x=hi+.25;D===null&&x<end;x+=.25)if(free(x))D=x;if(D===null)break;}
      last=Math.round(D*100)/100;out.push(i+':'+last);n++;}}
  return {rests:same?'':out.join(' ')||'-',n,of};};
waterfall.beside=things=>{for(const e of things)if(e.id==='fall'&&e.wide>6&&e.calm!==0){const {rests}=waterfall.lay(e,things),k=fallRules.spot(e);if(rests)fallRules.RESTS.set(k,rests);else fallRules.RESTS.delete(k);}};

// To try it out on the great giant (&fall=1 .. 3: so many of them): on the quick way between the first bolts; farther up on it; under the top. On another wall: here beside the way, there across it.
waterfall.TRY=q=>{if(q.camps)return [[11.9,24,2.6,22],[12,67,2.6,22],[8,96,3,22]].map(([x,y,wide,long])=>({u:q.camps[0].u+x,v:q.camps[0].v+y,wide,long,wall:q.id}));
  const mid=v=>{const w=q.way;let i=1;while(i<w.length-1&&v>w[i][1])i++;const [a,b]=[w[i-1],w[i]];return a[0]+(b[0]-a[0])*Math.max(0,Math.min(1,(v-a[1])/(b[1]-a[1])));};return [[-3.6,30,3,28],[2.6,54,2.6,20],[-3,76,3,24]].map(([x,y,wide,long])=>({u:mid(q.ledges[0].v+y)+x,v:q.ledges[0].v+y,wide,long,wall:q.id}));};
// What the address asks for: null, or the list; its cracks are cut into those walls, before anything asks for their shape (journey.js: tripLevel).
waterfall.asked=walls=>{if(typeof location==='undefined')return null;const m=/[?&]fall=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(!m)return null;const q=walls.find(w=>c&&w.id===c[1])||walls[0],l=waterfall.TRY(q).slice(0,+m[1]),to=q.camps?'pits':'bumps';q[to]=[...q[to]||[],...waterfall.bumps(l)];return l;};

// ---------- in the game (browser only, but for what it draws and plays: fall-tests.js) ----------
function fallPlay(scene,p,fight,level,o,room){
  const R=fallRules,{sin,cos,min,max,hypot,abs,exp,random,PI}=Math,S=level.falls,climb=room.climb,C=()=>climb.state,body=level.body||null,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]);
  // ---------- one for each of the list ----------
  let falls=[],keys=new Map();const shelves=fallPlay.shelves=fallPlay.shelves||new WeakMap()/* (each wall's own: it goes with its rock) */;
  function make(){
    for(const f of falls)if(f.look)f.look.gone();keys=new Map();
    falls=S.list.map(e=>one(e));for(const [s,l] of keys)s.tidy(l);const K=waterfall.sketch;if(K.f&&!falls.some(f=>f.e.k===K.f.e.k))waterfall.wipe();
  }
  function one(e,rough=false){const q=S.wall(e),own=R.own(e),H=levelFrame(level,q?q.part:null),own1=q&&!H.still&&(level.edit||R.big(own).on)?journeyRock.at(q):null/* BIGFALL: a big one asks the shape of his wall itself: all the way down it, wherever you are, whether his rock is made there or not */,F=own1&&own1.at?(x,y,z)=>own1.at(x,y,z,()=>H.F(x,y,z)):H.still?level.rock||H.F:H.F,out=x=>outward(q,e.u+x,e.v);
      let shelf=null,key='';if(own1&&own1.at&&level.edit&&!rough){shelf=shelves.get(own1);if(!shelf)shelves.set(own1,shelf=R.shelf());keys.set(shelf,[...keys.get(shelf)||[],key=JSON.stringify([e.u,e.v,own])]);}
      const follow=F=>R.course({F,FAR:own1?1e9:H.FAR,own,rough,slow:!!own1,made:H.still||own1?null:p=>H.made(p,.1),at:x=>{const a=place(q,e.u+x,e.v+R.lip(own,x)),n=out(x);
        // (Out of the crack that is cut there, on his smooth face.)
        return R.add(a,n,.02);},out});
      const f={e,own,H,F,q,born:++waterfall.sketch.born,t:R.tap(own.stop),n:out(0),k:0,near:1e3,more:max(0,own.wide-6)/2/* BIGFALL: so much further out from its middle is its edge */,shelf,C:shelf?shelf.course(key,q,e,own,H,h=>{const F=(x,y,z)=>own1.at(x,y,z,()=>h.H.F(x,y,z));return [follow(F),F];}):follow(F),look:null};
      const a=place(q,e.u,e.v);f.O=a;f.floor=own.hollow?R.add(place(q,e.u,e.v-own.hollow),f.n,-R.HOLLOW.D*.5):null;if(f.floor)f.floor[1]=e.v-own.hollow;return f;}
  const spot=f=>frameAt(f.H.to,[p.x,p.y,p.z]);
  // ---------- what it costs ----------
  // Strength runs out of him from the first moment, steadily; with every bit of way aside still more; his picks slip a little; at nothing it washes him off. (On his feet it costs him nothing, and he gets his breath back; in the hollow behind it, too.)
  const STOOD=.25,debt={owed:0};let feet=0,last=null,had=100,lo=null,hi=0,slipIn=R.SLIP,slides=null,hand=0,wet=0,gone=0,along=0,was=[0,0,0];
  function price(dt){// (once a step)
    const s=C(),f=api.at,k=api.now;
    if(!f||k<.12){
      // Out of it nothing is taken, from the first moment on (the owner, 1 January 2027: "it only drains when I am in it"): what is not paid yet is forgotten.
      had=s.stam;if((gone+=dt)>.3){debt.owed=0;lo=null;}if(gone>1)wet=0;/* (a ledge throws it clear of him for a moment: then it goes on where it was) */slipIn=R.SLIP*.6;slides=null;return;}
    // ON HIS FEET in it (the owner, 1 January 2027: "when I am on the ground, it doesn't drain me, and I can recover also"): nothing is taken, and he gets his breath back. (It still holds his steps: weigh.)
    // (After STOOD s: a foot that only brushes a ledge on the way through is no rest.)
    feet=s.footed||p.ground&&!climb.active?feet+dt:0;if(feet>STOOD){debt.owed=0;had=s.stam;lo=null;wet=0;gone=0;slipIn=R.SLIP*.6;slides=null;return;}
    if(feet>0&&s.stam>had)s.stam=had;
    last=f.own;wet+=dt;const again=gone>0;gone=0;/* (what he went while it did not reach him costs nothing) */
    // u: how far along the band he is from where he came in; way: the new piece of it in this step.
    const q=spot(f),c=f.C.at(q[0],q[1]+R.CHEST,q[2])||f.C.at(q[0],q[1]+R.HEAD,q[2]),side=f.C.lines[c?c.i:f.C.N>>1].side,u=lo===null?0:again?along:along+(q[0]-was[0])*side[0]+(q[2]-was[2])*side[2]/* (along the water, piece by piece: also round a bend of his leg) */,way=lo===null?0:max(0,u-hi,lo-u);if(k>.3){if(lo===null)lo=hi=u;lo=min(lo,u);hi=max(hi,u);}along=u;was=[q[0],q[1],q[2]];
    const x=min(s.stam,R.pays(last,R.ease(.2,.75,k),debt,k>.3?way:0,wet<R.TOUCH?0:dt,max(0,had-s.stam),c?c.broad:last.wide));s.stam-=x;s.used+=x;api.took+=x;had=s.stam;if(!climb.active)return;
    if(k>.35&&s.stam<=1e-6){const n=frameWay(f.H.fro,f.n);climb.fling({x:n[0]*1.8,y:-3.5,z:n[2]*1.8});api.washed++;slides=null;say('pickSlip');if(room.shake)room.shake.k=max(room.shake.k,1.6);return;}
    if(s.footed||s.mode!=='hang'||k<.5)return;
    if(slides){const h=s.hands[slides.i],v=min(slides.left,dt*R.SLIDE/.14);if(h.st!=='stuck'||v<=0){slides=null;return;}slides.left-=v;h.at.y-=v;const e=f.H.F(...frameAt(f.H.to,[h.at.x,h.at.y,h.at.z]));if(abs(e)<.2){h.at.x-=h.n.x*e;h.at.z-=h.n.z*e;}/* (its n is level: no y) */}
    else if((slipIn-=dt)<0){slipIn=R.SLIP*(.8+.4*random());hand=1-hand;const i=s.hands[hand].st==='stuck'?hand:1-hand;if(s.hands[i].st==='stuck'){slides={i,left:R.SLIDE};api.slips++;if(typeof fallSound!=='undefined')say('part',fallSound.next('slip'),{v:.8,pan:i?.3:-.3,rate:fallSound.RATE});if(room.shake)room.shake.k=max(room.shake.k,.8);}}
  }
  // ---------- each step ----------
  const him={pull:0,down:null},api={k:0,now:0/* how much of it is on him in this very step (k: softened) */,took:0/* of his strength, all in all */,dry:false,behind:false,washed:0,slips:0};let load=null;
  // BIGFALL: while one builds (the level editor) nobody takes a step: then they grow, and run, from here: so he sees the water he is making. grows: one of them is not there yet.
  // While a bar is drawn: draws(e): a rough one of it at once; when one is there, the newest numbers are next; it stays in sight till the fine one is there, also if all is hung up anew meanwhile (waterfall.sketch: one for all).
  let next=null,asked=0;const bare={add(o){scene.children.push(o);o.parent=scene;},remove(o){o.removeFromParent();}}/* (not by scene.add: the editor would take it away with the old one) */;
  function draws(e){next={...e};asked=++waterfall.sketch.born;}
  function sketches(){const K=waterfall.sketch,end=Date.now()+5;if(next&&!K.grow){K.grow=one(next,true);K.grow.born=asked;next=null;}const g=K.grow;if(!g)return;g.H.turn();do g.C.next(5);while(!g.C.ready&&!g.C.none&&Date.now()<end);if(g.C.none){K.grow=null;return;}if(!g.C.ready)return;g.look=fallLook(bare,level,g);if(K.f)K.f.look.gone();K.f=g;K.grow=null;}
  const sketched=f=>{const K=waterfall.sketch;return !!K.f&&K.f.e.k===f.e.k;};
  // The fine one is there: every rough one of it that was asked for before the fine one was begun goes, also one that is still on its way (it came after it, stayed, and hid the fine one). One asked for later stays: the hand is on the bar.
  const settles=f=>{const K=waterfall.sketch,old=(e,born)=>e.k===f.e.k&&born<f.born;if(next&&old(next,asked))next=null;if(K.grow&&old(K.grow.e,K.grow.born))K.grow=null;if(K.f&&old(K.f.e,K.f.born)&&!next&&!K.grow)waterfall.wipe();};
  let stepped=0;const grows=()=>!!next||!!waterfall.sketch.grow||falls.some(f=>!f.C.ready&&!f.C.none||f.C.ready&&!f.look);
  function runs(dt){if(Date.now()-stepped<400||!level.edit)return;if(typeof fallLook!=='undefined')sketches();{const f=waterfall.sketch.f;if(f)f.t.step(Math.min(dt,.05),{pull:0,down:null});}let n=0;for(const f of falls){f.t.step(Math.min(dt,.05),{pull:0,down:null});f.H.turn();if(!f.C.ready&&!n++){const end=Date.now()+5;do f.C.next(5);while(!f.C.ready&&!f.C.none&&!f.C.wait&&Date.now()<end);}}}
  function step(dt){
    stepped=Date.now();let many=0;
    if(body&&body.S.wait)return;const M0=body?body.jolts.M:room.course&&room.course.M,M=M0&&M0.his?M0.his()/* CALM: from his hip up, too, it stops as he puts his foot down */:M0;him.pull=M?M.S.drag[1]:0;him.down=M?M.S.moves.find(m=>m.m.heave>0&&m.t0<=M.S.t&&M.S.t-m.t0<m.m.lands)||null:null;
    let k=0;api.dry=api.behind=false;api.at=null;
    for(const f of falls){
      f.t.step(dt,him);if(!f.H.turn()){f.k=0;continue;}if(!f.C.ready){if(!f.C.big.on&&!level.edit||!many++)f.C.next(3);continue;}
      const a=spot(f);f.near=hypot(a[0]-f.O[0],max(0,a[1]-f.O[1],f.C.low-a[1]-1),a[2]-f.O[2]);f.k=f.near<9+f.more?min(1,R.on(f.C,f.t,a)):0;if(f.k>k){k=f.k;api.at=f;}
      if(f.near<7+f.more){const q=f.C.at(a[0],a[1]+1.2,a[2]),age=q?q.age:0;if(f.t.gives(f.t.tau-age)<.1&&f.t.since>.6)api.dry=true;}
      if(f.floor&&abs(a[1]-f.floor[1])<1.2&&hypot(a[0]-f.floor[0],a[2]-f.floor[2])<1.25)api.behind=true;
    }
    api.now=k;api.k+=(k-api.k)*(1-exp(-dt*(k>api.k?16:7)));
    // On your feet it is hard to walk in it.
    if(p.ground&&!climb.active&&api.k>.2){load=load||{walk:1,jump:1};load.walk=1-(1-R.WALK)*api.k;load.jump=1-(1-R.JUMP)*api.k;if(!p.load)p.load=load;}else if(p.load===load&&load)p.load=null;
    if(api.k>.15){const s=room.shake;if(s)s.k=max(s.k,.32*api.k);}
    price(dt);over(dt);
  }
  // It washes the snails' slime away (slime-snail.js), place after place down its course.
  let washes=0,at=0;function wash(dt){const s=level.snails;if(!s||!s.wash||(washes-=dt)>0)return;washes=.12;for(const f of falls)if(f.C.ready&&f.H.on()&&!f.t.shut){const C=f.C,j=at++%C.rows,m=(j*C.N+(f.more?at*7%C.N/* BIGFALL: now here, now there */:C.N>>1))*3;s.wash([C.P[m],C.P[m+1],C.P[m+2]],min(3,f.own.wide/2));}}
  // (side: does he hold a key aside? Where a knob of the rock holds him then, he is let up over it a little: it presses him down again at once. Without that he hung there with A held until it washed him off.)
  const water={press:0,aside:1},knob={side:0,x:0,z:0,held:0,lift:0};
  function over(dt){const q=knob,on=hypot(p.x-q.x,p.z-q.z);q.x=p.x;q.z=p.z;q.lift=max(-1,q.lift-dt);const n=C().n;/* (a pick ahead of him: it is the rock that holds him, not his arm) */if(!q.side||!n||api.k<.2||on>dt*.12||!C().hands.some(h=>h.st==='stuck'&&((h.at.x-p.x)*n.z-(h.at.z-p.z)*n.x)*q.side>.35))q.held=0;else if((q.held+=dt)>.3&&q.lift<=-.6){q.lift=.4;q.held=0;}q.side=0;}
  api.water=(side=0)=>{if(api.k<.2)return null;knob.side=side;water.press=knob.lift>0?-.8:R.PRESS*api.k;water.aside=1-(1-R.ASIDE)*api.k;return water;};
  function air(dt){if(p.ground||climb.active||!api.at)return;const n=frameWay(api.at.H.fro,api.at.n);R.throws(p,api.k,[n[0],n[2]],dt);}
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=[0,0,0];let hint=-1,left=0,rest=0,washed=0;
  level.hints.splice(own,0,'The water presses you down and drains you: go aside, out of it','It has stopped: now you can cross','Washed off: wait until it stops, then cross');
  const tell=(i,s)=>{if(told[i]++<TAUGHT){hint=i;left=s;}};if(TAUGHT<99){level.part=q=>left>0?own+hint:part(q);level.urgent=()=>left>0||!!urgent&&urgent();}
  function hints(dt){left=max(0,left-dt);rest=max(0,rest-dt);if(api.washed>washed){washed=api.washed;tell(2,3.4);rest=6;}if(rest)return;if(api.k>.5&&climb.active){tell(0,2.6);rest=8;}else if(api.dry&&climb.active){tell(1,2.4);rest=8;}}
  // His arms tremble in it, the more the less strength is left (the hands' own picture moves by some millimetres).
  let shook=0,clock=0;function tremble(dt){const L=fight.layer;if(!L||!L.position)return;const k=climb.active?api.k:0;shook+=(k-shook)*(1-exp(-dt*8));if(shook<.02){if(shook>0){shook=0;L.position.set(0,0,0);}return;}clock+=dt;const a=shook*(.0016+.0056*(1-C().stam/100)**1.5);L.position.set(a*(sin(clock*71)+.6*sin(clock*113+1)),a*(sin(clock*83+2)+.6*sin(clock*127)),0);}
  let then=performance.now();make();const lens=typeof fallLens!=='undefined'?fallLens(fight.layer):null;
  Object.defineProperty(api,'falls',{get:()=>falls});Object.assign(api,{make,him,grows,draws,
    // Can one be there? '' yes; 'rock': no rock at its crack; 'far': his rock is not made there yet.
    fits(e){const q=S.wall(e),f=falls.find(f=>f.q===q)||{H:levelFrame(level,q?q.part:null)};f.H.turn();const a=place(q,e.u,e.v),d=f.H.F(...a);return d>=f.H.FAR*.9?'far':abs(d)>2.5?'rock':'';}});
  S.play=api;const sound=typeof fallSounds!=='undefined'?fallSounds(p,say):null;
  return Object.assign(Object.create(room),{falls:api,body(dt){step(dt);wash(dt);return room.body(dt);},drag(dt){if(room.drag)room.drag(dt);air(dt);},
    update(dt){room.update(dt);hints(dt);if(sound)sound.warm();runs(dt);/* BIGFALL */},
    halt(){room.halt();if(sound)sound.halt();},
    view(camera){room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;for(const f of falls){if(f.C.ready&&!f.look&&typeof fallLook!=='undefined'){(f.shelf&&f.shelf.done(f.C),f.look=fallLook(scene,level,f));}if(f.look||f.C.none)settles(f);if(f.look)f.look.view(camera,dt,f.H.on()&&!sketched(f),him,body?body.jolts.M:room.course&&room.course.M);}{const f=waterfall.sketch.f;if(f){f.H.turn();f.look.view(camera,dt,f.H.on(),him,body?body.jolts.M:null);}}if(lens)lens.view(camera,dt,api);tremble(dt);if(sound)sound.hum(falls,api,camera);}});
}
if(typeof module!=='undefined')module.exports={fallRules,waterfall};
