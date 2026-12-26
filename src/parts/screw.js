'use strict';
// THE GREAT SCREW IN HIS SPINE (?level=part-screw): it winds you upwards, if you hold on to what stands still.
// screwRules: how it turns at any time t; its thread, the shaft's wall, the scrapers as numbers (metres to the nearest) and as triangles. partRooms.screw: the room. Pure (Node-tested: tests/parts/screw.js).
// Its axle is the upright through x 0, z 0; the shaft is open to +z. A place: r (m from the axle), f (rad): 0 to the right, a quarter: to the front. Seen from the front its near side goes from left to right, then into the shaft; whoever stands on it stays as high as he was.
// Whoever holds on to the wall is lifted: there the thread rises by PITCH each turn. The thread is oiled: up along it, against its turning, one gets on only slowly (SLOW), and it is low in there: no hopping. Its first turn is solid down to the floor.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
var screwRules=(()=>{
  const {min,max,abs,sin,cos,hypot,atan2,sqrt,floor,round,ceil,PI}=Math,TAU=2*PI,D=PI/180;
  const ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // CORE: its core; RIM: the thread's edge; WALL: the shaft's; LIP: how near the stone comes to it at the ledges (m from the axle). PITCH: so much higher each turn; C: each rad.
  // EDGE, ROOT: how thick the thread is at its edge and at the core. It is told by the height s along it, s 0 lies BASE m under the floor: there it begins, at the bearing START of the screw; it ends at s TOP.
  // BAND, STRIP: the rough brown edge a pick holds in: how wide on top, how high outside.
  const CORE=1.5,RIM=3.5,WALL=3.65,LIP=3.57,PITCH=4.2,C=PITCH/TAU,EDGE=1.95,ROOT=2.08,BASE=1.9,TOP=33.2,START=246*D,BAND=.32,STRIP=.4,SLOW=.6,OIL=17*(4.65-SLOW)/SLOW;
  // Broken out of the thread long ago: from, to (m of height along it). The end that comes after is worn down by SUNK m, over WORN m, so it slides in under your feet.
  const HOLES=[[10.65,11.13],[24.25,24.73]],WORN=.7,SUNK=.58;

  // ---------- how it turns ----------
  // ON s one way, W rad/s fast; it stands; BACK s the other way, by LOSS rad (he bends); it stands. WARN: it groans so long before it turns back.
  // All in all once round, no more, no less: so it always comes to a stand in the same place, and one can learn it.
  const ON=10.6,HALT=1.1,BACK=2,LOSS=.8,REST=.9,SOFT=1.2,SOFT2=.7,WARN=1.2,ALL=ON+HALT+BACK+REST,NET=TAU,GAIN=NET+LOSS,W=GAIN/(ON-SOFT);
  // From rest to speed 1 and back to rest within T s, r s for each: how far.
  const run=(t,T,r)=>{const up=t=>{const k=min(1,max(0,t/r));return r*(k*k*k-k*k*k*k/2)+max(0,t-r);};return t<=0?0:t>=T?T-r:up(min(t,T-r))+(t>T-r?r/2-up(T-t):0);};
  // (FIRST s of its round are over as one comes in: the first stop comes soon.)
  const FIRST=4.2,when=t=>{t+=FIRST;const n=floor(t/ALL);return {n,s:t-n*ALL};};
  // How far it has turned (rad).
  function turn(t){const {n,s}=when(t);return n*NET+W*run(s,ON,SOFT)-LOSS*run(s-ON-HALT,BACK,SOFT2)/(BACK-SOFT2);}
  // What it does: 'on', 'halt', 'back', 'rest'; left: s until the next.
  function doing(t){const {s}=when(t);return s<ON?{name:'on',left:ON-s}:s<ON+HALT?{name:'halt',left:ON+HALT-s}:s<ON+HALT+BACK?{name:'back',left:ON+HALT+BACK-s}:{name:'rest',left:ALL-s};}
  // The thread's top at the bearing f, the turn nearest to the height y (the one below it, with under): m.
  const level=(f,y,a,under)=>{const s=C*(f+a-START)-BASE,k=(y-s)/PITCH;return s+PITCH*(under?floor(k+1e-9):round(k));};

  // ---------- the thread ----------
  // Its parts: from, to (m of height along it), solid: down to the floor, worn: how far its first end is worn down.
  const PARTS=[{a:0,b:PITCH,solid:true},{a:PITCH,b:HOLES[0][0]},{a:HOLES[0][1],b:HOLES[1][0],worn:true},{a:HOLES[1][1],b:TOP,worn:true}],FOOT=-.3,HEAD=34;
  const STEEP=C*(1+SUNK/WORN),dip=(p,s)=>p.worn?SUNK*(1-min(1,max(0,(s-p.a)/WORN))):0,thick=r=>ROOT+(EDGE-ROOT)*min(1,max(0,(r-CORE)/(RIM-CORE)));
  const corner=(a,b,r)=>hypot(max(a+r,0),max(b+r,0))+min(0,max(a+r,b+r))-r;
  // Metres to it, in its own frame, between the radii i and o; i beyond the core: its rough edge alone. (Angle and height decide: at each bearing the turn below and the one above; a wound floor is nearer than it is high: SLANT.)
  function thread(x,y,z,i,o){
    y+=BASE;const rim=i>CORE,r=hypot(x,z);if(r>o+4)return r-o;let g=atan2(z,x)-START;g-=TAU*floor(g/TAU);const s0=C*g,q=max(CORE,min(RIM,r)),slant=q/hypot(q,C),k0=floor((y-s0)/PITCH);let d=max(1,r-o);if(d>1)d=min(d,3);
    for(let k=k0-1;k<=k0+2;k++){
      const s=s0+k*PITCH;
      for(const p of PARTS){
        const e=max(p.a-s,s-p.b);if(e>1.6||p.solid&&k>1)continue;
        // Past its end: across to the end's face.
        let R=r,off=0,at=s;if(e>0){const w=e/C;off=w<PI/2?r*sin(w):r;R=w<PI/2?r*cos(w):0;at=s<p.a?p.a:p.b;}
        const v=y-at+dip(p,at),O=rim?o:RIM-.02,low=rim?(-STRIP-(y-at)-dip(p,at))*slant*.9:p.solid?FOOT-y:(-thick(R)-y+at)*slant*.97,u=corner(max(R-O,i-R),max(v*(p.worn&&at<p.a+WORN+.2?q/hypot(q,C+(STEEP-C)*(1-ease(p.a+WORN-.2,p.a+WORN+.2,at))):slant),low),.04),h=off>0?hypot(off,max(0,u)):max(u,-min(-e/C,1)*r);if(h<d)d=h;
      }
    }
    return d;
  }

  // ---------- triangles ----------
  // (Each face has its own points: hard edges. quad: a b c d; the edge's shine at each: 0..1.)
  function skin(){const o={pos:[],idx:[],edge:[]};o.quad=(a,b,c,d,e=[0,0,0,0])=>{const n=o.pos.length/3;o.pos.push(...a,...b,...c,...d);o.edge.push(...e);o.idx.push(n,n+1,n+2,n,n+2,n+3);};
    // Rows of points: a face that is smooth along itself.
    o.sheet=(rows,flip,shine=()=>0)=>{const n=o.pos.length/3,w=rows[0].length;rows.forEach((l,i)=>l.forEach((q,j)=>{o.pos.push(...q);o.edge.push(shine(i,j));}));for(let i=1;i<rows.length;i++)for(let j=1;j<w;j++){const a=n+(i-1)*w+j-1,b=a+1,c=a+w,d=c+1;flip?o.idx.push(a,c,b,b,c,d):o.idx.push(a,b,c,b,d,c);}};return o;}
  const spot=(r,g,y)=>[r*cos(g),y,r*sin(g)];
  // The thread in triangles; dy: its frame's middle, by s; what: 'top' (what one stands on), 'body' (below, outside, its ends), 'edge' (the rough edge).
  function threadSkin(what,dy){
    const S=skin(),B=.05,i=CORE-.02,m=RIM-BAND,o=RIM-.02;
    for(const p of PARTS){
      const n=max(2,ceil((p.b-p.a)/C/(5*D))),l=Array.from({length:n+1},(_,k)=>p.a+(p.b-p.a)*k/n);if(p.worn)for(let k=1;k<6;k++)l.push(p.a+WORN*k/6);l.sort((a,b)=>a-b);
      const g=s=>START+s/C,top=s=>s-dip(p,s)-dy,low=(s,r)=>p.solid?FOOT-dy:s-thick(r)-dy,edge=s=>.35+.65*abs(sin(s*7.3)*cos(s*2.1)),row=f=>l.map(f),ends=p.solid?[]:p.a===PITCH?[p.b]:[p.a,p.b];
      if(what==='top')S.sheet(row(s=>[i,(i+m)/2,m].map(r=>spot(r,g(s),top(s)))),false,(a,j)=>j===2?.5:0);
      if(what==='body'){
        S.sheet(row(s=>[spot(o,g(s),top(s)-STRIP),spot(o,g(s),low(s,o))]),false,(a,j)=>j?.5:0);if(!p.solid)S.sheet(row(s=>[i,(i+o)/2,o].map(r=>spot(r,g(s),low(s,r)))),true,(a,j)=>j===2?.5:0);
        if(p.solid){const G=g(p.b);S.quad(...[[i,p.b-thick(i)-dy],[o,p.b-thick(o)-dy],[o,FOOT-dy],[i,FOOT-dy]].map(q=>spot(q[0],G,q[1])));}
        else for(const s of ends){const G=g(s);S.quad(spot(i,G,top(s)),spot(m,G,top(s)),spot(m,G,low(s,m)),spot(i,G,low(s,i)),[.8,.8,.2,.2]);S.quad(spot(m,G,top(s)-STRIP),spot(o,G,top(s)-STRIP),spot(o,G,low(s,o)),spot(m,G,low(s,m)));}
      }
      if(what==='edge'){
        S.sheet(row(s=>[m,RIM-B].map(r=>spot(r,g(s),top(s)))),false,(a,j)=>j?edge(l[a]):.15);S.sheet(row(s=>[spot(RIM-B,g(s),top(s)),spot(RIM,g(s),top(s)-B)]),false,a=>edge(l[a]));
        S.sheet(row(s=>[spot(RIM,g(s),top(s)-B),spot(RIM,g(s),top(s)-STRIP)]),false,(a,j)=>j?.1:edge(l[a])*.6);S.sheet(row(s=>[spot(RIM,g(s),top(s)-STRIP),spot(RIM-.04,g(s),top(s)-STRIP)]),true);
        for(const s of ends){const G=g(s);S.quad(spot(m,G,top(s)),spot(RIM,G,top(s)-.02),spot(RIM,G,top(s)-STRIP),spot(m,G,top(s)-STRIP),[.9,.9,.3,.3]);}
      }
    }
    return S;
  }
  // Every triangle looks out of its form.
  const outwards=(S,d)=>{const P=S.pos,I=S.idx,at=i=>[P[3*i],P[3*i+1],P[3*i+2]];for(let i=0;i<I.length;i+=3){const a=at(I[i]),b=at(I[i+1]),c=at(I[i+2]),u=b.map((v,k)=>v-a[k]),w=c.map((v,k)=>v-a[k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...n);if(l<1e-6)continue;const m=a.map((v,k)=>(v+b[k]+c[k])/3),o=k=>d(...m.map((v,j)=>v+n[j]/l*k));if(o(.05)<o(-.05)){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t;}}return S;};
  const own=(d,reach,size,skin,o)=>({own:{d,reach,size,skin:()=>outwards(skin(),d)},...o}),MID=15;
  const tall=hypot(RIM,HEAD-MID+1),PIT=FOOT-BASE;
  const whole=(x,y,z)=>thread(x,y+MID,z,CORE-.3,RIM);
  const THREAD=own(whole,tall,[7,30,7],()=>threadSkin('body',MID+BASE),{at:[0,MID,0],kind:'plate',hold:false});
  const FLOOR=own(whole,tall,[7,30,7],()=>threadSkin('top',MID+BASE),{at:[0,MID,0],kind:'steel',tone:.62,hold:false,ghost:true});
  const RIMS=own((x,y,z)=>thread(x,y+MID,z,RIM-BAND,RIM),tall,[7,30,7],()=>threadSkin('edge',MID+BASE),{at:[0,MID,0],kind:'rust',hold:true});
  const COREF=own((x,y,z)=>{const r=hypot(x,z)-CORE,h=abs(y)-(HEAD-PIT)/2;return r>0||h>0?hypot(max(r,0),max(h,0)):max(r,h);},hypot(CORE,(HEAD-PIT)/2),[3,34,3],()=>{const S=skin(),h=(HEAD-PIT)/2,n=40;S.sheet(Array.from({length:n+1},(_,k)=>[-h,-h/3,h/3,h].map(y=>spot(CORE,k/n*TAU,y)).reverse()),false);return S;},{at:[0,(HEAD+PIT)/2,0],kind:'plate',hold:false});
  // Five upright straps on the core, riveted: by them one sees it turn. (A pick holds there; it takes you round.)
  const STRAPS=Array.from({length:5},(_,k)=>{const g=k*TAU/5+.3;return {box:[.12,HEAD-PIT,.34],at:[(CORE+.01)*cos(g),(HEAD+PIT)/2,(CORE+.01)*sin(g)],turn:[0,-g,0],kind:'rust',hold:true};});

  // ---------- the shaft ----------
  // Old timbers stand in grooves of its wall: only there a pick holds. f: where, a, b: from, to (m).
  // Three rows, each with gaps too wide for the arm; at every height there are two to choose from. With the turning: let go, and it carries you on to the next row, to the left; against it: let go as it turns back.
  // The lower half: long ones, to learn it; the upper half: short ones, over from one to the next twice in each round.
  const GROOVES=[...[[-1,3.2],[4.8,8.4],[10.1,14.9],[16.4,19.5],[20.9,23.6],[24.8,28]].map(q=>[-54,...q]),...[[1.8,6],[7.8,12],[15.6,18.4],[19.8,22.6],[24,27.2]].map(q=>[-94,...q]),...[[-.6,3.4],[5.2,9.4],[11,16.2],[16.9,20.4],[22,24.7],[26.3,28.6]].map(q=>[-134,...q])].map(([f,a,b])=>({f:f*D,a,b})),WIDE=.42,DEEP=.10,BEHIND=4.5,ROOF=33,FRONT=[-.62,-.03];
  // Smooth plates bent round the thread, from the scraper's side (right) to the other; its front edges lie at z FRONT.
  function lining(x,y,z){
    const r=hypot(x,z),ring=max(WALL-r,r-BEHIND),e=z-(x>0?FRONT[0]:FRONT[1]),h=max(PIT-y,y-ROOF);let d=corner(ring,max(e,h),.12);
    if(r>WALL-1.5&&d<1.5)for(const g of GROOVES){if(y<g.a-1.5||y>g.b+1.5)continue;const c=cos(g.f),s=sin(g.f),u=x*c+z*s,v=-x*s+z*c;if(u<0)continue;const slot=max(abs(v)-WIDE-.02,u-WALL-.4,g.a-.02-y,y-g.b-.02);if(-slot>d)d=-slot;}
    return d;
  }
  function liningSkin(dy){
    const S=skin(),ys=[...new Set([PIT,ROOF,...GROOVES.flatMap(g=>[g.a-.02,g.b+.02])])].sort((a,b)=>a-b),f1=Math.asin(FRONT[0]/WALL),f0=-PI-Math.asin(FRONT[1]/WALL),w=Math.asin((WIDE+.02)/WALL),IN=WALL+.4;
    for(let i=1;i<ys.length;i++){
      const a=ys[i-1],b=ys[i],on=GROOVES.filter(g=>g.a<(a+b)/2&&g.b>(a+b)/2).sort((p,q)=>p.f-q.f),panel=(p,q)=>{const n=max(1,ceil((q-p)/(6*D)));S.sheet(Array.from({length:n+1},(_,k)=>{const g=p+(q-p)*k/n;return [spot(WALL,g,a-dy),spot(WALL,g,b-dy)];}),true,k=>(k===0||k===n)?.8:0);};
      let was=f0;for(const g of on){panel(was,g.f-w);for(const s of [-1,1]){const p=g.f+s*w,c=cos(g.f),n=sin(g.f),v=s*(WIDE+.02),q=(u,y)=>[u*c-v*n,y-dy,u*n+v*c],l=[q(WALL-.01,a),q(IN,a),q(IN,b),q(WALL-.01,b)];s<0?S.quad(l[0],l[3],l[2],l[1]):S.quad(...l);}was=g.f+w;}
      panel(was,f1);
      // Its two front edges.
      for(const [x,z,s] of [[1,FRONT[0],1],[-1,FRONT[1],-1]]){const p=x*sqrt(WALL*WALL-z*z),q=x*sqrt(BEHIND*BEHIND-z*z),l=[[p,a-dy,z],[q,a-dy,z],[q,b-dy,z],[p,b-dy,z]];s>0?S.quad(...l,[.8,.2,.2,.8]):S.quad(l[1],l[0],l[3],l[2],[.2,.8,.8,.2]);}
    }
    for(const g of GROOVES)for(const [y,up] of [[g.a-.02,1],[g.b+.02,-1]]){const c=cos(g.f),s=sin(g.f),q=(u,v)=>[u*c-v*s,y-dy,u*s+v*c],e=WIDE+.02,l=[q(WALL-.02,-e),q(WALL-.02,e),q(IN,e),q(IN,-e)];up>0?S.quad(...l):S.quad(l[3],l[2],l[1],l[0]);}
    return S;
  }
  const half=(ROOF-PIT)/2,LINING=own((x,y,z)=>lining(x,y+MID,z),hypot(BEHIND,ROOF-MID+.5),[9,33,5],()=>liningSkin(MID),{at:[0,MID,0],kind:'plate',hold:false});
  // Each: two old beams side by side, one a little shorter, iron straps over both, rope round their ends. (The straps go by as one is lifted: one sees it.)
  const TIMBERS=GROOVES.flatMap((g,i)=>{
    const c=cos(g.f),n=sin(g.f),at=(r,y,v)=>[r*c-v*n,y,r*n+v*c],turn=[0,-g.f,0],r=WALL+DEEP,l=[],L=g.b-g.a,m=(g.a+g.b)/2,k=i%2?1:-1;
    l.push({box:[.28,L,.41],at:at(r+.14,m,-.205*k),turn,kind:'wood',hold:true},{box:[.28,L-.24,.41],at:at(r+.16,m-.06,.205*k),turn,kind:'wood',hold:true});
    const q=max(2,round(L/1.15)),d=(L-.7)/(q-1);l.push({box:[.06,.085,.86],at:at(r+.012,g.a+.35,0),turn,kind:'rust',hold:true,repeat:[q,0,d,0]});
    for(const y of [g.a+.12,g.b-.34])l.push({box:[.07,.15,.45],at:at(r+.012,y,-.205*k),turn,kind:'rope',hold:true});return l;});
  // Stone or planks round the screw at a ledge: a slab x0..x1, z0..z1, y: its top, h thick, with the screw's round cut out of it.
  function slab(x0,x1,z0,z1,y,h,kind){
    const a=(x1-x0)/2,c=(z1-z0)/2,X=(x0+x1)/2,Z=(z0+z1)/2,R=hypot(a,h/2,c),d=(x,v,z)=>max(corner(max(abs(x)-a,abs(z)-c),abs(v)-h/2,.04),LIP-hypot(x+X,z+Z));
    const make=()=>{const S=skin(),n=x0*x1<0?48:20,l=[];
      if(x0*x1<0){for(let k=0;k<=n;k++){const g=k/n*PI,p=cos(g),q=sin(g),t=min((p>0?x1:x0)/(p||1e-9),z1/(q||1e-9));l.push([[LIP*p,LIP*q],[p*t,q*t]]);}for(const [p,q] of [[x1,z1],[x0,z1]]){const g=atan2(q,p),i=l.findIndex((_,k)=>k/n*PI>=g);l.splice(i,0,[[LIP*cos(g),LIP*sin(g)],[p,q]]);}}
      else for(let k=0;k<=n;k++){const z=z0+(z1-z0)*k/n,s=x0>=0?1:-1;l.push([[s*sqrt(max(0,LIP*LIP-z*z)),z],[s>0?x1:x0,z]]);}
      const to=(q,v)=>[q[0]-X,v,q[1]-Z],m=x0*x1<0||x0>=0,t=h/2;
      S.sheet(l.map(q=>[to(q[0],t),to(q[1],t)]),!m?true:false,(_,j)=>j?0:.6);S.sheet(l.map(q=>[to(q[0],-t),to(q[1],-t)]),m);S.sheet(l.map(q=>[to(q[0],-t),to(q[0],t)]),!m?true:false,(_,j)=>j?.8:0);S.sheet(l.map(q=>[to(q[1],-t),to(q[1],t)]),m);
      for(const i of [0,l.length-1]){const q=l[i],f=[to(q[0],-t),to(q[1],-t),to(q[1],t),to(q[0],t)];(i===0)===m?S.quad(f[1],f[0],f[3],f[2]):S.quad(...f);}return S;};
    return own(d,R,[2*a,h,2*c],make,{at:[X,y-h/2,Z],kind,hold:true});
  }

  // ---------- the scrapers ----------
  // One on each turn, at the shaft's right edge: a door of brass that stands on the thread, slantwise, from HINGE in to the core. It comes out of a slit in the rock, along its own length (OUT m), and goes up as fast as the thread rises there.
  // Whoever is carried against one slides outwards along it, into the open. While the screw stands and turns back it is drawn in: then the way into the shaft is free. TALL: too high to jump over. N of them, one goes on for ever.
  const HINGE=[3.72,-.03],INNER=[1.30,1.0],LONG=hypot(HINGE[0]-INNER[0],HINGE[1]-INNER[1]),U=[(INNER[0]-HINGE[0])/LONG,(INNER[1]-HINGE[1])/LONG],V=[U[1],-U[0]],TALL=1.96,THIN=.08,N=9,OUT=LONG+.06,HALF=14.35,GOAL=25.4,GO=.8;
  // The blade's own frame: its hinge; x, z as the room's. How high the thread is under it, a m from the hinge.
  const under=a=>C*atan2(HINGE[1]+U[1]*a,HINGE[0]+U[0]*a)-C*atan2(HINGE[1],HINGE[0]);
  // How thick, half: a share at its foot; at its end it runs to a point: whoever stands in its way goes to one side or the other.
  const wide=(v,a)=>(THIN+.12*max(0,1-max(0,v)/.35)**2)*min(1,.12+max(0,LONG-a)/.45);
  function blade(x,y,z){
    const a=x*U[0]+z*U[1],b=x*V[0]+z*V[1],q=max(0,min(LONG,a)),v=y-under(q),e=max(-a,a-LONG),h=max(.03-v,v-TALL)*.93;return corner(max(e,h),(abs(b)-wide(v,q))*.9,.03);
  }
  function bladeSkin(){
    const S=skin(),at=(a,b,v)=>[a*U[0]+b*V[0],under(a)+v,a*U[1]+b*V[1]],l=[...Array.from({length:10},(_,k)=>(LONG-.45)*k/9),LONG-.3,LONG-.15,LONG],P=[.03,.08,.15,.25,.35,TALL*.5,TALL-.12,TALL];
    for(const s of [1,-1])S.sheet(l.map(a=>P.map(v=>at(a,s*wide(v,a),v))),s<0,(i,j)=>j<2||i===l.length-1?1:j>5?.7:.12);
    S.sheet(l.map(a=>[at(a,wide(TALL,a),TALL),at(a,-wide(TALL,a),TALL)]),false,()=>.8);S.sheet(l.map(a=>[at(a,wide(.03,a),.03),at(a,-wide(.03,a),.03)]),true,()=>.8);
    for(const a of [0,LONG])S.sheet(P.map(v=>[at(a,wide(v,a),v),at(a,-wide(v,a),v)]),a>0,()=>.6);
    return S;
  }
  const BLADE=[own(blade,hypot(LONG,TALL+.7),[2.7,2,.2],bladeSkin,{kind:'gold',hold:false})];
  // How far they are drawn in, all together: 0: across the thread, 1: in the rock. (It goes as the screw comes to a stand, and is back as it runs again.)
  const open=t=>{const {n,s}=when(t);return !n&&s<2?0:s<2?1-ease(.4,.9+GO,s):ease(ON-.3,ON-.3+GO,s);};
  // The height of the k-th at the turn a: with the thread under its hinge. in: drawn in as long as it is below the floor, and over the ledge at the end.
  const LAST=N*PITCH;
  function scraper(k,a){let y=C*(atan2(HINGE[1],HINGE[0])+a-START)-BASE+k*PITCH;y-=LAST*floor((y+3)/LAST);return {y,in:max(1-ease(.1,.7,y),ease(GOAL+2.2,GOAL+3,y))};}
  return {D,TAU,ease,OIL,FIRST,CORE,RIM,WALL,LIP,PITCH,C,EDGE,ROOT,TOP,START,BAND,HOLES,WORN,PARTS,W,ON,HALT,BACK,LOSS,REST,SOFT,WARN,ALL,NET,turn,when,doing,level,thread,thick,dip,SLOW,STRIP,SUNK,open,THREAD,FLOOR,RIMS,COREF,STRAPS,GROOVES,WIDE,DEEP,FRONT,ROOF,LINING,TIMBERS,lining,slab,HINGE,INNER,LONG,U,V,TALL,N,OUT,GO,HALF,GOAL,BASE,under,blade,BLADE,scraper};
})();

partRooms.screw=(()=>{
  const R=screwRules,{PI,min,max,abs,floor,hypot,sin,cos}=Math,{HALF,GOAL}=R,{atan2,round}=Math,ids=Array.from({length:R.N},(_,k)=>'scraper'+k);
  // Lamps on the core, two each turn, over the thread: they go round with it.
  const glow=[];for(let s=R.BASE+.9;s<R.TOP-1;s+=R.PITCH/2){const g=R.START+s/R.C;glow.push({lamp:.09,at:[(R.CORE+.14)*cos(g),s-R.BASE+1.62,(R.CORE+.14)*sin(g)]});}
  return {
    title:'THE SCREW IN HIS SPINE',goal:'Let it wind you up to the lamp',hint:'Hold on to the still wood: the thread lifts you',walks:false,ready:true,rules:R,tires:.15,
    ledges:[{x:0,y:0,z:6.8,w:20,d:6,h:2},{x:-7.3,y:0,z:1.6,w:5.4,d:5,h:2},{x:7.3,y:0,z:1.6,w:5.4,d:5,h:2},{x:-7.1,y:HALF,z:1.6,w:4.9,d:4,h:1.2},{x:7.1,y:GOAL,z:1.8,w:4.9,d:4.2,h:1.2}],
    wall:{x0:-10,x1:10,y1:35,holes:[{x0:-4.4,x1:4.4,y0:-2.3,y1:R.ROOF,d:4.9}],smooth:[{x0:-14,x1:14,y0:-14,y1:42}],rough:[]},
    rests:[{x:1.6,y:0,z:6.6,yaw:.05,pitch:.2},{x:-6.2,y:HALF,z:1.8,yaw:-PI/2,pitch:.05,r:2.4}],
    end:{x:5.6,y:GOAL,z:1.9,r:1.8},
    // (Into the shaft falls only what the lamps on the core give: here where they pass.)
    lamps:[1,6,11,16.5,21,25.5].map((y,i)=>({x:-.9+.9*(i%3),y:y+1,z:-1.75,far:5.5})),
    bodies:[
      {id:'screw',forms:[R.THREAD,R.FLOOR,R.RIMS,R.COREF,...R.STRAPS,...glow]},
      {id:'shaft',forms:[R.LINING,...R.TIMBERS,R.slab(-4.75,4.75,0,4.1,0,2,'stone'),R.slab(-4.75,-1.5,.12,2.9,HALF,.4,'wood'),R.slab(1.5,4.75,.32,3.1,GOAL,.4,'wood')]},
      ...ids.map(id=>({id,forms:R.BLADE})),
    ],
    start(M){M.any.told='';M.b.shaft={x:0,y:0,z:0};this.place(M);},
    // Where all is at M.t.
    place(M){
      const a=M.any.a=R.turn(M.t),o=R.open(M.t);M.b.screw={x:0,y:0,z:0,turn:[0,1,0],a};
      ids.forEach((id,k)=>{const q=R.scraper(k,a),l=R.OUT*max(o,q.in),was=M.b[id];M.b[id]={x:R.HINGE[0]-R.U[0]*l,y:q.y,z:R.HINGE[1]-R.U[1]*l,jump:!!was&&abs(was.y-q.y)>1};});
    },
    step(M,dt,you){
      const A=M.any,a0=A.a;this.place(M);
      // The oil: on his feet, up along the thread (against its turning), nobody gets on faster than SLOW; nor by hopping: whoever jumps off it has no more hold there than it gave him.
      M.push=null;if(you){if(you.stands==='screw')A.oily=true;else if(you.ground||you.hangs)A.oily=false;
        const r=hypot(you.x,you.z)||1;if(A.oily&&r<R.RIM+.1){const x=-you.z/r,z=you.x/r,v=you.vx*x+you.vz*z+(A.a-a0)/dt*r,k=you.ground?R.OIL*v:40*(v-R.SLOW);if(k>0)M.push=[-x*k,0,-z*k];}}
      // Heard: how fast it goes; it groans before it stops, the doors go, it turns back.
      const w=(A.a-a0)/dt,{name,left}=R.doing(M.t),n=floor(M.t/R.ALL),key=name==='on'&&left<R.WARN?'groan':name==='on'&&R.ON-left<.5?'':name==='on'?'shut':name;
      M.say('turn',min(1,abs(w)/R.W)*.7,[0,you?you.y+1:0,0]);
      if(key!==A.told){A.told=key;const door=[3.2,you?you.y+1:0,0];if(key==='groan')M.say('groan',.9,[0,(you?you.y:0)+6,0]);if(key==='shut'&&M.t>1)M.say('clack',.8,door);if(key==='halt'){M.say('stop',.8);M.say('clack',.6,{at:door,pitch:.8});}if(key==='back')M.say('groan',.7,{at:[0,(you?you.y:0)-4,0],pitch:.7});if(key==='rest')M.say('stop',.5);
        // (So heavy a thing does not stop without a blow: one feels it, and it dusts.)
        if(you&&(key==='halt'||key==='rest')){const near=hypot(you.x,you.z)<R.RIM+1.2;if(near&&M.shake)M.shake(key==='halt'?.55:.3);if(M.dust)for(const f of near?[you.x*.3-.8,you.x*.3+.9]:[-1.5,1.5])M.dust([f,you.y+3.2,near?you.z*.6:3.6],key==='halt'?8:4);}}
      if(name==='on'&&(A.tick=(A.tick||0)-dt)<=0){A.tick=1.1;M.say('tick',.3,[0,(you?you.y:0)+3,0]);}
    },
    // One line, only until he has done it once: the door, the wood, over with the turning, over as it turns back.
    line(M,you){
      const A=M.any,o=R.open(M.t);if(!you||A.knows)return '';const on=you.on.find(q=>q.body==='shaft'),r=hypot(you.x,you.z),inn=you.z<-.3&&r<R.WALL,row=on?round(atan2(on.z,on.x)/R.D/40+1.35):0;
      if(on){if(A.row!==undefined&&A.row!==row){A.over=(A.over||0)+1;if(A.over>2)A.knows=true;}A.row=row;const top=R.GROOVES.find(g=>abs(atan2(on.z,on.x)-g.f)<.2&&on.y>g.a-.1&&on.y<g.b+.1);
        return top&&on.y>top.b-1?(R.doing(M.t).name==='on'?'Let go: it carries you on to the next wood':'It turns back: let go, and it carries you back over'):'It lifts you: grip higher in time';}
      if(inn)return 'Hold on to the still wood: the thread lifts you';if(you.y>5.5)return '';
      return o>.6?'Now: in, past the brass door':you.stands==='screw'?'The brass door sweeps you off':'The brass door opens when the screw stops';
    },
    say:['groan','turn','stop','tick','clack'],
  };
})();
if(typeof module!=='undefined')module.exports={screwRules,partRooms};
