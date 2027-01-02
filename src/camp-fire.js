'use strict';
// THE CAMP FIRE (?level=veteran): a small fireplace on the floor of a camp: blackened stones, wood laid ready, cold ash, a pot, a rolled blanket: others have rested here. E lights it, and only a fire that burns saves the way.
// fireRules: how it is lit (pure, Node-tested). campFires: how it looks (browser only); veteran-camps.js has them made, veteran.js plays.
const fireRules=(()=>{
  const {hypot,abs}=Math;
  // STRIKES: when the pick meets the stone, CATCH: the kindling burns, LIGHT: the logs do: it is lit (s after E). REACH: so near to its middle one has to stand, HIGH: and so little over or under it (m).
  // AWAY: who has gone so far meanwhile (m), or has had no floor under him for so long (AIR, s), has not lit it. SAID: s the words stand.
  const STRIKES=[.24,.54],CATCH=.64,LIGHT=1.1,REACH=1.8,HIGH=1.2,AWAY=.8,AIR=.12,SAID=2;
  // i: which one is being lit (-1: none), t: s since E, n: strikes so far.
  const make=()=>({i:-1,t:0,n:0,air:0,caught:false,from:[0,0,0]});
  // The nearest fire to one who stands at `at`: its number, or -1. fires: [[x, y, z] or null ..], all in the metres of his part.
  function near(fires,at,reach=REACH){let b=reach,k=-1;fires.forEach((f,i)=>{if(!f||abs(f[1]-at[1])>HIGH)return;const d=hypot(f[0]-at[0],f[2]-at[2]);if(d<b){b=d;k=i;}});return k;}
  const begin=(S,i,at)=>S.i<0&&i>=0?(Object.assign(S,{i,t:0,n:0,air:0,caught:false,from:[...at]}),true):false;
  // One step. stands: on the ground; free: both hands are his own, nothing carries him away. -> 'strike', 'catch', 'lit', 'out' (broken off) or null.
  function step(S,dt,{at,stands,free}){
    if(S.i<0)return null;S.air=stands?0:S.air+dt;if(!free||S.air>AIR||hypot(...at.map((v,j)=>v-S.from[j]))>AWAY){S.i=-1;return 'out';}
    S.t+=dt;if(S.n<STRIKES.length&&S.t>=STRIKES[S.n]-1e-9){S.n++;return 'strike';}if(!S.caught&&S.t>=CATCH-1e-9){S.caught=true;return 'catch';}
    if(S.t>=LIGHT-1e-9){S.i=-1;return 'lit';}return null;
  }
  // Does a fire lit at camp i become the place where one starts again? (Not one that lies more than `next` m under the last one: from there one would only lose way. It burns all the same.)
  const saves=(camps,last,i,next)=>last<0||camps[i].v>=camps[last].v-next;
  // The hands meanwhile (climb.js: climbArms, own): [pose, how stiff, how damped]. i: 1 the right one, that strikes. t: s since E.
  const UP=[.22,-.17,-.44,.42,.52,.18],DOWN=[.10,-.20,-.66,-1.18,.22,.04],HELD=[.21,-.36,-.50,-.42,.50,.10],REST=[.30,-.43,-.50,-.30,.62,.04];
  const hand=(i,t)=>{if(!i)return [t<CATCH?HELD:REST,300,30];if(t>CATCH)return [REST,240,28];return STRIKES.some(s=>t>s-.07&&t<s+.05)?[DOWN,4200,110]:[UP,1300,60];};
  return {STRIKES,CATCH,LIGHT,REACH,HIGH,AWAY,AIR,SAID,make,near,begin,step,saves,hand};
})();

// Its light on the rock near you (giant/rock.js: the fine cubes): the nearest fires: x, y, z in your frame (his foot is moved far too fast for places told a picture too late), w: how strong it burns (less than 0: not at all). By day, too: night.js lights him with lamps only by night. And round it the moss is trodden down.
const fireLight=(()=>{
  const N=3,at={value:Array.from({length:N},()=>typeof THREE!=='undefined'?new THREE.Vector4(0,-1e6,0,0):null)},WARM='vec3(1.,.43,.115)';
  // (col: the rock's own colour, nl: which way each of its lumps looks, vG: the rock itself; all in metres.)
  const HEAD=`uniform vec4 campFire[${N}];vec3 byFire(vec3 w,vec3 n,vec3 g){float s=0.;for(int i=0;i<${N};i++){if(campFire[i].w<=0.)continue;vec3 v=(campFire[i].xyz-w);float d2=dot(v,v);if(d2>144.)continue;vec3 l=v/sqrt(d2);float f=1.-d2/144.;s+=campFire[i].w*f*f*(max(0.,dot(n,l))*.85+.15)*smoothstep(-.25,.35,dot(g,l))/(.30+d2*.62);}return ${WARM}*s*mix(1.45,.42,smoothstep(0.,.6,night));}
    vec2 trodden(vec3 w,float n){vec2 m=vec2(1.,0.);for(int i=0;i<${N};i++)if(campFire[i].w!=0.){vec3 v=(campFire[i].xyz-w);float d=length(v*vec3(1.,.8,1.))+n;m=vec2(min(m.x,smoothstep(1.05,2.0,d)),max(m.y,1.-smoothstep(.55,1.20,d)));}return m;}\n    `;
  function dress(text){const a='uniform mat4 joints[',b='gl_FragColor=vec4(show(air(seen,vW)+shines',m='float moss=smoothstep(.505';if(![a,b,m].every(t=>text.includes(t))){console.error('camp fire: the shader of his rock has changed');return text;}
    return text.replace(a,()=>HEAD+a).replace(m,()=>'vec2 trod=trodden(vF,(b.a-.5)*1.1+(h1.a-.5)*.8+(h2.a-.5)*.5);rock=mix(rock,vec3(.020,.018,.016)*(.5+l1),trod.y*.93);float moss=trod.x*'+m.slice(11)).replace(b,()=>'seen+=(col+.004)*byFire(vF,nl,normalize(vG))*mix(.5,1.,open);'+b);}
  return {N,at,WARM,dress,uniforms:()=>({campFire:at})};
})();

// Where it stands: fireSeat(S: journeyRock.at(q), q, {u, v, side}: a camp).
// On the floor beside the place where one is set down, EDGE m and more from where it goes down; and the straight way to it lies on the floor, CLEAR m from the edge, from where one starts again and from everywhere one comes up over the edge: whoever sees it may simply go there. (It stood close at the brink once: at the garden the straight way led over a bay in the edge.) From below one sees its rag, out at the brink, its smoke and its light.
// -> {at, u, w, brink: metres from its middle straight out to the edge, to: which side of him it lies on (1, -1), floor(a, b): how high the floor is a metres aside, b metres farther out, from its middle's height, or null}. c.side: on which side of him rather (metres aside; 1.7).
const fireSeat=(S,q,c,anew=false)=>{
  const {max,min,hypot,sin,cos,abs,PI}=Math,[nx,nz]=q.n,[sx,sz]=q.s,RING=.44;
  const none=()=>9,F=(u,v,w)=>S.at(nx*w+sx*u,v,nz*w+sz*u,none),flat=!S.at||q.flat,ground=(u,w)=>{if(flat)return c.v;let y=c.v+1.15;if(!(F(u,y,w)>.05))return null;for(let i=0;i<90&&y>c.v-.7;i++){const d=F(u,y,w);if(d<.012)return y;y-=max(.012,min(.25,d*.8));}return null;};
  const side=c.side??1.7,home=S.high(c.u,c.v+.6)+1.25,EDGE=1.5,CLEAR=.5,NEAR=1.25,FAR=3.6,WALL=.6,COME=2.5,D=.15,at=fireSeat.KNOWN[c.u.toFixed(2)+' '+c.v.toFixed(2)];let best=null;
  if(!flat&&at&&!anew){const u=c.u+at[0]*D,w=home+at[1]*D,y=ground(u,w);if(y!==null&&abs(y-c.v)<.5)best={u,w,y};}
  if(!flat&&!best){
    // The camp's floor, a place each D m: 1 floor, 0 rock in the way, -1 it goes down there. i: aside, j: farther out, from where one is set down.
    const N=36,known=new Int8Array((2*N+1)**2).fill(9),what=(i,j)=>{if(abs(i)>N||abs(j)>N)return 0;const k=(i+N)*(2*N+1)+j+N;if(known[k]===9){const u=c.u+i*D,w=home+j*D,y=ground(u,w);known[k]=y===null?F(u,c.v+1.15,w)>.05?-1:0:abs(y-c.v)<.5?1:y>c.v?0:-1;}return known[k];};
    // How far it is to such a place (metres, at most `most`).
    const away=(i,j,kind,most)=>{let b=most;const n=Math.ceil(most/D);for(let x=-n;x<=n;x++)for(let y=-n;y<=n;y++){const d=hypot(x,y)*D;if(d<b&&what(i+x,j+y)===kind)b=d;}return b;},free=new Map(),edge=(i,j)=>{const k=i*1000+j;let d=free.get(k);if(d===undefined)free.set(k,d=away(i,j,-1,EDGE+.5));return d;};
    // All of it one can walk to from there; and where one comes up over its edge (COME: so far from there).
    const all=[],seen=new Set(),todo=[[0,0]],from=[[0,0]];while(todo.length){const [i,j]=todo.pop(),k=i*1000+j;if(seen.has(k)||hypot(i,j)*D>FAR||what(i,j)!==1)continue;seen.add(k);all.push([i,j]);if(edge(i,j)<.32&&hypot(i,j)*D<=COME)from.push([i,j]);todo.push([i+1,j],[i-1,j],[i,j+1],[i,j-1]);}
    // How bad the straight way to (i, j) is from all of them: over the edge from a single one is worse than all the rest; too near it: the fewer the better.
    const wrong=(i,j)=>{let n=0,m=0;for(const [a,b] of from){const l=hypot(i-a,j-b)*D;let k=0;for(let t=0;t<l-1&&k<1;t+=.1){const x=Math.round(a+(i-a)*t/l),y=Math.round(b+(j-b)*t/l);if(what(x,y)!==1||t>.6&&edge(x,y)<.2)k=1;else if(t>1&&edge(x,y)<CLEAR)k=.5;}if(k===1)n++;else if(k)m++;}return n*100+m/from.length*40;};
    const list=[];for(const [i,j] of all){const far=hypot(i,j)*D;if(far<NEAR||away(i,j,0,WALL)<WALL)continue;const e=edge(i,j);/* (rather on the side it is meant to be, not far off, and not farther from the brink than it must) */list.push([(e<EDGE?10+(EDGE-e)*8:0)+abs(far-1.7)*.25+(i*side<0?.25:0)+max(0,e-EDGE-.2)*.3,i,j]);}
    list.sort((a,b)=>a[0]-b[0]);for(const [k0,i,j] of list){if(best&&k0>=best.k)break;const u=c.u+i*D,w=home+j*D,y=ground(u,w);if(y===null)continue;let bad=0,off=0;for(let n=0;n<10;n++){const g=n/10*2*PI,f=ground(u+cos(g)*RING,w+sin(g)*RING);if(f===null)off++;else bad=max(bad,abs(f-y));}
      let k=k0+bad*3+off*.7;if(best&&k>=best.k)continue;k+=wrong(i,j);if(!best||k<best.k)best={k,u,w,y,i,j};}
  }
  if(best){let b=0;for(;b<4;b+=.05)if(ground(best.u,best.w+b+.05)===null)break;best.brink=b;}
  if(!best){const u=c.u+side,p=S.place(u,c.v+.6,.95),w=p[0]*nx+p[2]*nz;best={u,w,y:ground(u,w)??c.v,brink:.6};}
  const {u,w,y}=best,to=u<c.u?-1:1,G=.2,known=new Map(),ray=(a,b)=>{const f=ground(u+a,w+b);return f===null?null:f-y;},knot=(i,j)=>{const k=i*256+j;let f=known.get(k);if(f===undefined)known.set(k,f=ray(i*G,j*G));return f;};
  // (Its height every .2 m, soft in between; at the brink, where one of those places has no floor, as it is.)
  const floor=(a,b)=>{const i=Math.floor(a/G),j=Math.floor(b/G),x=a/G-i,z=b/G-j,p=knot(i,j),q=knot(i+1,j),r=knot(i,j+1),s=knot(i+1,j+1);return p===null||q===null||r===null||s===null?ray(a,b):(p*(1-x)+q*x)*(1-z)+(r*(1-x)+s*x)*z;};return {u,w,found:[best.i,best.j],brink:best.brink,at:[nx*w+sx*u,y,nz*w+sz*u],to,floor};
};
// The places it has found for the camps of part 1, so that nobody waits for the search (1 to 2 s for all five): 'u v' of a camp -> [aside, farther out], in steps of .15 m from where one is set down. A camp that is moved, or a new one, is searched anew. (After a change of the rock, or of the rule: tests/fire-tests.js says what belongs here.)
fireSeat.KNOWN={'315.00 -540.00':[11,1]/* his foot */,'296.00 -495.20':[-8,-3]/* the garden */,'335.00 -494.90':[7,-8]/* the bolts */,'300.50 -452.90':[13,-2]/* the high garden */,'315.00 -440.00':[15,6]/* the top */};

// JERKS: what stands at a camp, as a mesh: some 10 ms each: made a little at a time before its part is hung in (campFires.before: a generator; veteran-frame-play.js), else at once. campStones(q) -> build(o: its seat, seed): a generator, a yield between two things.
const campStones=q=>{
  const V3=THREE.Vector3,{max,min,hypot,sin,cos,abs,floor,PI,sqrt}=Math,[nx,nz]=q.n,[sx,sz]=q.s,ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);},RING=.44;
  // All of it is told from the fire's middle on the floor, along the axes of his part. kind: what it is (0 stone, 1 wood, 3 ash, 4 iron, 5 wool, 6 cloth in the wind, 7 straw), then three numbers of its own.
  const ball=(()=>{const t=(1+sqrt(5))/2,P=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>p.map(v=>v/hypot(1,t)));let I=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
    for(let n=0;n<2;n++){const m=new Map(),J=[],mid=(a,b)=>{const k=a<b?a*4096+b:b*4096+a;let i=m.get(k);if(i===undefined){const c=P[a].map((v,j)=>v+P[b][j]),l=hypot(...c);i=P.push(c.map(v=>v/l))-1;m.set(k,i);}return i;};for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i],I[i+1],I[i+2]],x=mid(a,b),y=mid(b,c),z=mid(c,a);J.push(a,x,z,b,y,x,c,z,y,x,y,z);}I=J;}return {P,I};})();
  return function* build(o,seed){
    let s=seed;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),P=[],C=[],K=[],I=[],L=(a,b)=>[sx*a+nx*b,sz*a+nz*b],on=(a,b,no=0)=>o.floor(a,b)??no;
    const add=(ps,is,c,kind)=>{const n=P.length/3,own=typeof kind==='function';for(let i=0;i<ps.length;i++){const p=ps[i],k=own?kind(i,p):kind;P.push(p[0],p[1],p[2]);C.push(c[0],c[1],c[2]);K.push(k[0],k[1],k[2],k[3]);}for(const i of is)I.push(n+i);};
    // Broken stone: a ball with lumps, and flat where planes have cut it. soot: black on the side to the fire.
    function stone(a,b,y,rx,ry,rz,pale,soot){
      const g=[R(0,9),R(0,9),R(0,9)],cuts=Array.from({length:11},()=>{const t=R(0,2*PI),u=R(-.8,.95),h=sqrt(1-u*u);return [h*cos(t),u,h*sin(t),R(.56,.86)];}),yaw=R(0,2*PI),lean=R(-.25,.25),cy=cos(yaw),sy=sin(yaw),cl=cos(lean),sl=sin(lean),[X,Z]=L(a,b),wave=(p,k,j)=>sin(p[0]*k+g[j])*sin(p[1]*k*1.13+g[(j+1)%3])+sin(p[2]*k*.93+g[(j+2)%3])*.6;
      const ps=ball.P.map(d=>{const r=1+.17*wave(d,1.9,0)+.07*wave(d,4.3,1)+.03*wave(d,9.7,2);let a0=d[0]*r,a1=d[1]*r,a2=d[2]*r;for(const c of cuts){const e=(a0*c[0]+a1*c[1]+a2*c[2]-c[3])*.97;if(e>0){a0-=c[0]*e;a1-=c[1]*e;a2-=c[2]*e;}}a0*=rx;a1*=ry;a2*=rz;const x=a0*cl-a1*sl,h=a0*sl+a1*cl;return [X+x*cy+a2*sy,y+h,Z-x*sy+a2*cy];});
      const tone=R(0,1),c=pale?[.30+.09*tone,.28+.08*tone,.235+.065*tone]:[.185+.09*tone,.165+.075*tone,.135+.06*tone];
      add(ps,ball.I,c,(i,p)=>{const l=hypot(X,Z)||1,in1=-((p[0]-X)*X+(p[2]-Z)*Z)/l/max(rx,rz);return [0,pale?1:0,0,soot*ease(-.75,.55,in1+(p[1]-y)/ry*.25)];});
    }
    // A tube through points [x, y, z, r]; way(i, g): how far its skin is from the middle there. split: that side of it is cut flat and pale.
    function tube(l,n,col,kind,{caps=true,cut=null,rough=.1}={}){
      const ps=[],ks=[],is=[],seed=R(0,40);let far=0,x=[.31,.2,.93];l.forEach((c,i)=>{const a=l[max(0,i-1)],b=l[min(l.length-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],m=hypot(...t)||1;t.forEach((v,j)=>t[j]=v/m);let d=x[0]*t[0]+x[1]*t[1]+x[2]*t[2];x=x.map((v,j)=>v-t[j]*d);d=hypot(...x)||1;x=x.map(v=>v/d);const y=[t[1]*x[2]-t[2]*x[1],t[2]*x[0]-t[0]*x[2],t[0]*x[1]-t[1]*x[0]];if(i)far+=hypot(c[0]-l[i-1][0],c[1]-l[i-1][1],c[2]-l[i-1][2]);
        for(let k=0;k<=n;k++){const g=k/n*2*PI;let r=c[3]*(1+rough*sin(g*2+far*9+seed)+rough*.6*sin(g*5-far*21+seed*2)),flat=0;if(cut!==null){const e=cos(g-cut),h=c[3]*.18;if(r*e>h){r=h/e;flat=1;}}ps.push([0,1,2].map(j=>c[j]+(x[j]*cos(g)+y[j]*sin(g))*r));ks.push([kind,far+seed,k/n,flat]);if(i&&k<n){const o=ps.length-1,w=n+1;is.push(o-w,o-w+1,o,o,o-w+1,o+1);}}});
      if(caps)for(const e of [0,l.length-1]){const o=ps.length;ps.push(l[e].slice(0,3));ks.push([kind,seed,0,2]);for(let k=0;k<=n;k++){ps.push(ps[e*(n+1)+k]);ks.push([kind,seed,1,2]);}for(let k=0;k<n;k++)is.push(...e?[o,o+1+k,o+2+k]:[o,o+2+k,o+1+k]);}
      add(ps,is,col,i=>ks[i]);
    }
    const line=(a,b,r0,r1,n=6,bend=.02)=>{const j=[R(-bend,bend),R(-bend,bend),R(-bend,bend)];return Array.from({length:n},(_,i)=>{const k=i/(n-1),e=sin(k*PI);return [...a.map((v,m)=>v+(b[m]-v)*k+j[m]*e),r0+(r1-r0)*k];});};

    // THE RING: eleven stones, one beside the other, one has rolled a little out of it.
    const N=11,lone=floor(R(0,N));for(let i=0;i<N;i++){const g=(i+R(-.16,.16))/N*2*PI,r=RING*R(.96,1.10)+(i===lone?.12:0),a=cos(g)*r,b=sin(g)*r,e=R(.105,.150),h=R(.075,.125);stone(a,b,on(a,b,-.03)+h*.55,e,h,e*R(.75,1),false,1);if(i%3===2)yield;}
    // Pale ones at the brink, where one sees them from below.
    const E=o.brink,far=o.to;for(const [a,b] of [[-.72,-.10],[-.40,-.04],[.18,-.05],[.50,-.12],[.98,-.10],[1.22,-.22]]){const x=a*far+R(-.06,.06),w=min(E-.10,E+b),f=o.floor(x,w);if(f===null||hypot(x,w)<RING+.14)continue;const r=R(.085,.15);stone(x,w,f+r*.4,r*1.15,r*.8,r,true,0);yield;}
    // ASH, cold, and the floor black round it.
    {const ps=[],is=[],n=22,m=7;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const r=j/m*.50,g=i/n*2*PI,a=cos(g)*r,b=sin(g)*r,f=o.floor(a,b),[X,Z]=L(a,b);ps.push([X,(f===null?-1:f)+.020+.035*(1-ease(.1,.44,r)),Z]);if(j&&i<n){const k=ps.length-1,w=n+1;is.push(k-w,k-w+1,k,k,k-w+1,k+1);}}add(ps,is,[.30,.285,.265],(i,p)=>[3,hypot(p[0],p[2]),p[1]<-.9?1:0,0]);}yield;
    // WOOD, laid ready: two below, two across them, three that lean together; split ones among them. Kindling in the middle, and dry grass.
    const bark=()=>{const t=R(0,1);return [.125+.075*t,.095+.058*t,.070+.045*t];},log=(a0,b0,y0,a1,b1,y1,r,cut)=>{const [x0,z0]=L(a0,b0),[x1,z1]=L(a1,b1);tube(line([x0,y0,z0],[x1,y1,z1],r*1.05,r*.92,6,.018),11,bark(),1,{cut:cut?R(0,6.28):null,rough:.09});},b0=.035;
    log(-.31,-.13,b0+.04,.30,-.10,b0+.05,.050,true);log(-.29,.12,b0+.05,.32,.15,b0+.04,.056,false);log(-.13,-.31,b0+.145,-.15,.29,b0+.14,.044,false);log(.15,-.30,b0+.14,.12,.31,b0+.15,.047,true);
    log(-.33,.09,b0+.10,.07,-.05,b0+.40,.034,false);log(.29,.22,b0+.12,-.06,-.02,b0+.47,.041,true);log(.17,-.31,b0+.12,-.03,.06,b0+.36,.030,false);log(-.08,.35,b0+.14,.03,-.07,b0+.42,.026,false);log(-.27,-.19,b0+.13,.10,.06,b0+.33,.022,false);log(.33,-.04,b0+.13,-.07,.03,b0+.30,.019,false);yield;
    for(let i=0;i<17;i++){const g=R(0,2*PI),r=R(.10,.24),h=R(0,2*PI),e=R(0,.07),[x0,z0]=[cos(g)*r,sin(g)*r],[x1,z1]=[cos(h)*e,sin(h)*e];tube(line([x0,b0+R(.02,.12),z0],[x1,b0+R(.20,.36),z1],R(.0055,.009),.004,4,.02),5,[.21,.155,.10],1,{caps:false,rough:.05});}yield;
    for(let i=0;i<46;i++){const g=R(0,2*PI),r=R(.02,.13),a=g+R(-1.2,1.2),l=R(.08,.19),x=cos(g)*r,z=sin(g)*r,y=b0+R(.02,.13),w=.0028,e=[x+cos(a)*l*.7,y+R(.01,.10),z+sin(a)*l*.7];add([[x-w,y,z+w],[x+w,y,z-w],e],[0,1,2],[.50,.42,.22],[7,0,0,0]);}
    // Two burnt ends that lie at its edge.
    for(const g of [R(.5,1.4)*far,R(3.4,4.2)*far]){const r=RING+.02,a=cos(g)*r,b=sin(g)*r,[X,Z]=L(a,b),[U,W]=L(cos(g+.5)*(r-.24),sin(g+.5)*(r-.24));tube(line([X,on(a,b)+.09,Z],[U,.05,W],.026,.020,4,.01),8,[.035,.032,.030],1,{rough:.16});}
    yield;
    // THE POT, black, at the side of the wall; THE BLANKET, rolled, with two straps.
    const find=(l)=>l.find(([a,b])=>{const f=o.floor(a,b);return f!==null&&abs(f)<.3&&[[.16,0],[-.16,0],[0,.16],[0,-.16]].every(([x,y])=>{const g=o.floor(a+x,b+y);return g!==null&&abs(g-f)<.12;});});
    const pot=find([[.62*far,-.42],[.35*far,-.72],[-.35*far,-.72],[.75*far,-.05],[-.7*far,-.3]]);if(pot){const [a,b]=pot,[X,Z]=L(a,b),y=on(a,b)-.005,l=[[0,.012],[.075,.004],[.115,.020],[.142,.060],[.150,.105],[.142,.150],[.122,.180],[.118,.196],[.136,.206],[.138,.216],[.124,.216],[.110,.196],[.126,.150],[.130,.10],[.10,.045],[0,.034]],n=20,ps=[],is=[];
      l.forEach(([r,h],j)=>{for(let i=0;i<=n;i++){const g=i/n*2*PI;ps.push([X+cos(g)*r*1.02,y+h*1.05+cos(g+1)*r*.03,Z+sin(g)*r]);if(j&&i<n){const k=ps.length-1,w=n+1;is.push(k-w,k,k-w+1,k,k+1,k-w+1);}}});add(ps,is,[.052,.046,.041],i=>[4,l[floor(i/(n+1))][1],l[floor(i/(n+1))][0]<.13&&floor(i/(n+1))>9?1:0,0]);
      const h=[];for(let i=0;i<=10;i++){const g=i/10*PI,t=.55;h.push([X+cos(g)*.137,y+.20+sin(g)*.155*cos(t),Z+sin(g)*.155*sin(t),.0055]);}tube(h,6,[.06,.052,.046],4,{caps:false,rough:.02});}
    yield;const bed=[[-.15*far,-1.02],[-.55*far,-.86],[.75*far,-.80],[.2*far,-.95],[-.95*far,-.2],[1.05*far,-.3]].find(([a,b])=>[-.3,-.15,0,.15,.3].every(e=>{const f=o.floor(a+e,b),g=o.floor(a+e,b-.13);return f!==null&&g!==null&&abs(f)<.3&&abs(g-f)<.13;}));if(bed){
      const [a,b]=bed,w=.31,y0=on(a-w,b),y1=on(a+w,b),r=.128,[x0,z0]=L(a-w,b-.02),[x1,z1]=L(a+w,b+.03),l=Array.from({length:15},(_,i)=>{const k=i/14;return [x0+(x1-x0)*k,y0+(y1-y0)*k+r*.88+.008*sin(k*9),z0+(z1-z0)*k,r*(1-.10*(abs(k-.27)<.05||abs(k-.75)<.05)+.03*sin(k*23))];});tube(l,20,[.255,.215,.155],5,{rough:.06});
      for(const k of [.27,.75]){const i=[0,1,2].map(j=>[x0,y0+r*.88,z0][j]+([x1,y1+r*.88,z1][j]-[x0,y0+r*.88,z0][j])*k),d=[(x1-x0)*.028,0,(z1-z0)*.028];tube([[i[0]-d[0],i[1],i[2]-d[2],r*.96],[i[0]-d[0],i[1],i[2]-d[2],r*1.03],[i[0]+d[0],i[1],i[2]+d[2],r*1.03],[i[0]+d[0],i[1],i[2]+d[2],r*.96]],20,[.075,.048,.030],4,{caps:false,rough:.028});}}
    yield;
    // A RAG ON A STICK, wedged in at the brink, leaning out over it: that one sees from far below, by day and by night.
    {const out=a=>{let b=0;while(b<4&&o.floor(a,b+.05)!==null)b+=.05;return b;},a=[.80*far,.4*far,0].find(a=>o.floor(a,0)!==null&&out(a)>.3)??0,e=out(a),b=e-(e>1.1?.42:.16),f=o.floor(a,b)??o.floor(a,b-.25)??0,b1=o.floor(a,b)===null?b-.25:b,[X,Z]=L(a,b1),[TX,TZ]=L(a+.16*far,e+.52),top=[TX,f+1.62,TZ];for(const [c,d] of [[-.13,-.05],[.12,-.09],[.02,.12]]){const g=o.floor(a+c,b1+d);if(g!==null)stone(a+c,b1+d,g+.05,R(.09,.12),R(.075,.10),R(.08,.11),true,0);}
      tube(line([X,f-.04,Z],top,.024,.014,8,.05),8,[.235,.190,.135],1,{rough:.12});const t0=[top[0]+(X-top[0])*.045,top[1]-.075,top[2]+(Z-top[2])*.045];
      add(ball.P.map(d=>[t0[0]+d[0]*.036,t0[1]+d[1]*.042,t0[2]+d[2]*.036]),ball.I,[.56,.50,.39],[6,0,0,-1]);
      for(const [long,wide,ph,tone] of [[1.28,.135,0,1],[.80,.085,2.1,.86]]){const ps=[],ks=[],is=[],m=16,n=4;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const l=j/m*long,x=(i/n*2-1);ps.push([t0[0],t0[1]-l,t0[2]]);ks.push([6,l,x*wide*min(1,.35+l*5),ph+long]);if(j&&i<n){const k=ps.length-1,w=n+1;is.push(k-w,k-w+1,k,k,k-w+1,k+1);}}add(ps,is,[.60*tone,.555*tone,.45*tone],i=>ks[i]);}}yield;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('tone',new THREE.BufferAttribute(new Float32Array(C),3));g.setAttribute('kind',new THREE.BufferAttribute(new Float32Array(K),4));g.setIndex(I);yield;g.computeVertexNormals();g.boundingSphere=new THREE.Sphere(new V3(0,.8,0),max(3,E+2));return g;
  }
};
// campFires(scene, q, world) -> {all: [{at: its middle on the floor, in the metres of his part, lit, grow ..}], view(camera, body, dt, lit: a Set), strike(i), kindle(i), out(i), warm(camera position) -> 0..1}. q: the wall (its camps: {u, v, side: metres aside of where one is set down}); world: level.world (full-room.js).
// Each is two draws: what stands there (one mesh), and flames, sparks, smoke and its light seen from afar (another one, only while it burns). Farther than FAR: a point of light.
const campFires=(scene,q,world)=>{
  const told=!scene?[]/* JERKS: only its two shaders are wanted */:campFires.told.get(q)||[...campFires.each(q)].filter(Boolean);campFires.told.delete(q);/* JERKS: [its seat, its mesh] of each camp: made beforehand, or now */
  const V3=THREE.Vector3,V4=THREE.Vector4,{max,min,hypot,exp,sin,cos,abs,floor,PI,sqrt,atan2}=Math,S=journeyRock.at(q),[nx,nz]=q.n,[sx,sz]=q.s,ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  // FAR: farther away it is a point of light (m). TALL: how high it burns, RING: from the middle to the stones, SMOKE: how high one sees its smoke (m), RISE: how fast that goes up (m/s). LIGHT, WIDE: by night (night.js: his lamps): how strong, how far (his units).
  const FAR=120,TALL=1.12,RING=.44,SMOKE=26,RISE=1.7,AGES=14,LIGHT=.22,WIDE=2.6,own=world.cubes.U;

  // ---------- how it is drawn ----------
  const W=world.world,near=o=>{const m=W.shader(o);m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;},time={value:0},lean={value:new V4()},wind={value:new V3()},drift={value:Array.from({length:AGES},()=>new THREE.Vector2())},eyes={here:own.here,eyeW:own.eyeW,nearMap:own.nearMap,nearMat:own.nearMat,colorMap:own.colorMap};
  const things=()=>near({side:THREE.DoubleSide,uniforms:{...eyes,time,wind,burn:{value:0},grow:{value:0},glow:{value:1},seed:{value:0}},
    vertexShader:`attribute vec3 tone;attribute vec4 kind;uniform mat4 here;uniform float time;uniform vec3 wind;varying vec3 vO,vN,vC,vF,vW;varying vec4 vK;
      void main(){vec3 p=position,n=normal;vK=kind;
        // The rag: it hangs from its knot, along the wind, and beats.
        if(kind.x>5.5&&kind.x<6.5&&kind.w>=0.){float l=kind.y,ph=kind.w*3.;p.y+=l;vec3 a=wind,s=normalize(vec3(-wind.z,.0,wind.x)+1e-4);float k=length(wind),b=sin(time*(2.6+k*2.6)-l*4.6+ph)*(.05+.03*k)*min(1.,l*1.6)+sin(time*(5.3+k*5.)-l*9.+ph*2.)*(.012+.012*k)*min(1.,l*2.);
          vec3 d=normalize(vec3(a.x,-1.+.28*min(k,2.),a.z));p+=d*l+s*b;vec3 side=normalize(mix(s,normalize(vec3(a.x,.0,a.z)+1e-4),.35+.3*sin(time*.9+ph+l*2.)));p+=side*kind.z;n=normalize(cross(side,d+s*cos(time*(2.6+k*2.6)-l*4.6+ph)*.35));}
        vO=p;vN=n;vC=tone;vec4 f=modelMatrix*vec4(p,1.);vF=f.xyz;vW=(here*f).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform mat4 here,nearMat;uniform sampler2D nearMap,colorMap;uniform float burn,grow,glow,seed,time;varying vec3 vO,vN,vC,vF,vW;varying vec4 vK;
      // Sun: his large shadow, and that of the rock near you (giant/look.js: nearSun).
      float sunAtIt(vec3 n){float s=shadowed(vW+n*.4+sun*4.,3.);vec3 q=(nearMat*vec4(vF+vN*.04,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*1.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0009,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
      vec3 scanned(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture2D(colorMap,p.zy*s).rgb*w.x+texture2D(colorMap,p.xz*s).rgb*w.y+texture2D(colorMap,p.xy*s).rgb*w.z;}
      void main(){vec3 n=normalize(vN);if(!gl_FrontFacing&&vK.x>5.5)n=-n;vec3 o=vO,col=vC,hot=vec3(0.);float r=length(o.xz),k=vK.x,open=1.,gloss=0.;vec3 q=o+seed;vec4 a=grain(q*14.),b=grain(q*47.),c=grain(q*130.);
        // How it breathes: slowly brighter here, then there.
        float breath=.5+.5*sin(time*1.15+a.a*9.+seed*3.),gusty=.75+.25*sin(time*.6+seed)+.35*(glow-1.);
        if(k<.5){float l=dot(scanned(q,n,1.9),vec3(.36));col*=(.42+1.75*l)*(.78+.44*b.a);vec3 g=a.xyz*.10+b.xyz*.16+c.xyz*.10;n=normalize(n-(g-dot(g,n)*n));col=mix(col,vec3(.013,.012,.011)*(.7+.9*c.a),clamp(vK.w*(.80+.75*(a.a-.35)),0.,1.)*.96);open=mix(.55,1.,smoothstep(-.02,.13,o.y));if(vK.y>.5)col=mix(col,col*vec3(.72,.74,.62),smoothstep(.55,.72,a.a)*.6);}
        else if(k<1.5){vec3 s=vec3(vK.z*7.,vK.y*3.,3.+vK.y);vec4 e=grain(s*vec3(2.,1.,1.)),f=grain(s*vec3(6.,2.5,1.));float skin=e.a*.6+f.a*.4,pale=smoothstep(.35,.65,vK.w);
          float rift=smoothstep(.02,.16,abs(f.a-.5))*.6+.4*smoothstep(.0,.12,abs(e.a-.5));vec3 bark=vC*(.25+1.05*rift)*(.55+.9*skin);bark=mix(bark,vec3(.17,.18,.13)*(.6+.8*b.a),smoothstep(.62,.74,a.a)*.5);vec4 h=grain(vec3(vK.z*40.,vK.y*2.4,9.));vec3 wood=vec3(.42,.305,.185)*(.62+.62*h.a)*(.85+.3*a.a);
          if(vK.w>1.5){float w=vK.z*9.+a.a*1.2;wood=vec3(.40,.29,.175)*(.70+.35*abs(fract(w)-.5)*2.)*(.8+.4*b.a)*mix(.55,1.,smoothstep(1.,.86,vK.z));}
          col=mix(bark,wood,pale);n=normalize(n-(b.xyz-dot(b.xyz,n)*n)*.10-(f.xyz-dot(f.xyz,n)*n)*.12*(1.-pale));
          // Burnt: black, cracked into small squares, and in the cracks it glows.
          float ch=burn*smoothstep(.40,.13,r+.22*(a.a-.5)+max(0.,o.y-.30)*.55);vec4 m=grain(q*vec3(58.,44.,58.));float crack=1.-smoothstep(.0,.085,abs(m.a-.5)),deep=smoothstep(.34,.08,r)*smoothstep(.42,.05,o.y);
          col=mix(col,vec3(.016,.0145,.013)*(.6+1.2*m.a),smoothstep(.1,.75,ch));col=mix(col,vec3(.33,.32,.30),smoothstep(.56,.72,b.a)*smoothstep(.75,1.,ch)*deep*.55);
          hot=(vec3(1.,.20,.022)*crack*(.35+1.1*breath)+vec3(1.,.36,.06)*deep*smoothstep(.40,.68,a.a*.6+m.a*.4)*(.5+.9*breath))*smoothstep(.55,1.,ch)*gusty*2.1;open=mix(.40,1.,smoothstep(.02,.30,o.y+max(0.,r-.25)*.6));}
        else if(k<3.5){float e=r+.30*(a.a-.5)+.16*(b.a-.5)+.07*(c.a-.5);if(vK.z>.02||smoothstep(.66,.44,e)*1.06-.05<fract(sin(dot(floor(o.xz*430.),vec2(12.9898,78.233)))*43758.5453))discard;float cold=smoothstep(.43,.24,e);vec3 ash=mix(vec3(.115,.108,.10),vec3(.30,.29,.272),smoothstep(.30,.75,a.a*.4+b.a*.6))*(.7+.6*c.a),coal=vec3(.026,.0235,.022)*(.6+c.a);
          vec4 y=grain(q*61.+3.);float bits=smoothstep(.57,.70,y.a*.65+b.a*.35)*.8;col=mix(coal,mix(ash,coal,bits),cold*.92);n=normalize(n-b.xyz*.16-c.xyz*.10);
          float bed=burn*smoothstep(.36,.10,r+.2*(a.a-.5));col=mix(col,vec3(.05,.045,.04),bed*.7);float g=smoothstep(.36,.66,grain(q*19.+5.).a*.65+b.a*.35);hot=mix(vec3(.9,.10,.010),vec3(1.,.50,.12),g*breath)*g*(.45+.9*breath)*bed*gusty*2.6;open=.55;}
        else if(k<4.5){col*=.7+.6*a.a;col=mix(col,vec3(.11,.055,.028),smoothstep(.62,.78,b.a*.6+a.a*.4)*.6);n=normalize(n-b.xyz*.05-c.xyz*.03);gloss=.55;if(vK.z>.5)open=.4;}
        else if(k<5.5){float w=vK.z*150.,e=fract(vK.y*3.1+.18),band=smoothstep(.012,.0,abs(e-.5)-.085)*.94,thin=smoothstep(.006,.0,abs(abs(e-.5)-.135)-.012)*.8;if(vK.w>1.5){float t=vK.z*5.5;col=vC*mix(.62,.40+.50*smoothstep(.04,.36,abs(fract(t+a.a*.35+atan(o.y-.12,o.x+o.z)*.159)-.5)),smoothstep(5.,2.,length(vW-eyeW)))*(.7+.6*b.a);}else{col=mix(mix(vC,vec3(.155,.032,.026),band),vec3(.05,.055,.075),thin);vec4 z=grain(vec3(vK.z*9.,vK.y*34.,seed));col*=(.80+.22*sin(vK.y*620.)*sin(w)*smoothstep(3.5,1.2,length(vW-eyeW)))*(.72+.56*z.a)*(.75+.5*b.a);n=normalize(n-(z.xyz-dot(z.xyz,n)*n)*.16);}n=normalize(n-a.xyz*.14-b.xyz*.10);}
        else if(k<6.5){float l=vK.y;if(vK.w>=0.){float end=vK.w>2.?.80:1.28;if(l>end-.16*grain(vec3(vK.z*160.,2.,seed)).a-.02)discard;if(grain(vec3(vK.z*30.,l*16.,seed+4.)).a>.80&&l>.25)discard;}
          col*=.72+.40*a.a+.22*(c.a-.5);col=mix(col,vec3(.33,.10,.065),smoothstep(.02,.0,abs(l-.70*step(vK.w,2.)-.40*step(2.,vK.w))-.035)*.75);col=mix(col,vec3(.24,.20,.14),smoothstep(.60,.75,grain(q*6.+9.).a)*.5);gloss=-1.;}
        else {col*=.7+.6*b.a;if(burn>.5&&r<.3)col=vec3(.015);}
        col*=k<.5?.62:k<1.5?.50:k<3.5?.42:k<6.5&&k>5.5?.31:.62;
        vec3 N=normalize(mat3(here)*n);float seen=sunAtIt(normalize(mat3(here)*normalize(vN)));
        vec3 light=nightKey(vW.y)*max(gloss<0.?.38*abs(dot(N,sun)):0.,dot(N,sun))*seen+mix(vec3(.17,.17,.10)*day,skyCol,N.y*.5+.5)*.8*mix(mix(3.6,2.1,smoothstep(.35,.8,N.y)),1.,smoothstep(0.,.5,night))*open;
        if(night>0.)light+=nightCore(vW,N,0.)+nightBeam(vW,N)+nightDusk(N)*.8+nightNear(vW,N)+nightLamps(vW,N)*.35;
        // Its own light.
        vec3 v=vec3(0.,.12+.34*grow,0.)-o;float d2=dot(v,v),to=dot(n,v/sqrt(d2));light+=${fireLight.WARM}*glow*grow*(gloss<0.?.45+.4*abs(to):.14+.86*max(0.,to))*mix(1.,open,.5)*1.15/(.045+d2)*mix(1.,.6,smoothstep(0.,.6,night));
        vec3 see=col*light+hot;if(gloss>0.){vec3 e=normalize(eyeW-vW),h=normalize(e+sun);see+=(sunCol*seen*pow(max(0.,dot(N,h)),38.)*.35+skyCol*.10*pow(1.-max(0.,dot(N,e)),3.)+${fireLight.WARM}*grow*glow*pow(max(0.,dot(n,normalize(v/sqrt(d2)+normalize(mat3(transpose(here))*e)))),24.)*1.2)*gloss;}
        gl_FragColor=vec4(show(air(see,vW)),1.);}`});

  // FLAMES, SPARKS, SMOKE, and what one sees of it from afar: quads that turn to you, in one draw. a: what it is (0 smoke, 1 light from afar, 2 flames, 3 sparks from the pick, 4 sparks of the fire), three dice.
  const RUNG=26,quads=(()=>{const P=[],A=[],I=[];let s=4711;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296),quad=(k,...d)=>{const n=P.length/3;P.push(-1,-1,0,1,-1,0,-1,1,0,1,1,0);for(let i=0;i<4;i++)A.push(k,...d);I.push(n,n+1,n+2,n+1,n+3,n+2);};quad(1,0,0,0);
    for(let i=0;i<=RUNG;i++){const n=P.length/3;P.push(-1,i/RUNG,0,1,i/RUNG,0);A.push(0,0,0,0,0,0,0,0);if(i)I.push(n-2,n-1,n,n-1,n+1,n);}quad(2,0,0,0);for(let i=0;i<34;i++)quad(3,rnd(),rnd(),rnd());for(let i=0;i<46;i++)quad(4,rnd(),rnd(),rnd());
    const at=new THREE.BufferAttribute(new Float32Array(P),3),a=new THREE.BufferAttribute(new Float32Array(A),4),index=new THREE.BufferAttribute(new Uint16Array(I),1);return ()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',at);g.setAttribute('a',a);g.setIndex(index);return g;};})();
  const burning=()=>near({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{...eyes,time,lean,drift,eyeL:{value:new V3()},grow:{value:0},glow:{value:1},smoke:{value:0},seed:{value:0},burst:{value:0},star:{value:new THREE.Vector2(1,0)},hit:{value:new V4(0,0,0,9)}},
    vertexShader:`attribute vec4 a;uniform float time,grow,smoke,seed,burst;uniform vec4 lean,hit;uniform vec3 eyeL;uniform vec2 star,drift[${AGES}];varying vec2 u;varying vec3 vO,vW;varying vec4 vA;uniform mat4 here;
      void main(){u=position.xy;vA=a;vec3 p=vec3(0.),X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float far=length(eyeL-vec3(0.,.4,0.));bool no=false;
        if(a.x<.5){float t=position.y,y=.42+${SMOKE.toFixed(1)}*pow(t,1.35),age=y/${RISE.toFixed(2)};float i=min(age/.9,${AGES-1}.001),j=floor(i);vec2 d=mix(drift[int(j)],drift[int(min(j+1.,${AGES-1}.))],i-j);p=vec3(d.x,y,d.y);p.x+=(sin(y*1.1-time*1.9+seed)*.05+sin(y*.37-time*.6)*.06)*y;p.z+=(cos(y*.9-time*1.6+seed)*.05+cos(y*.31-time*.5)*.05)*y;p.xz+=lean.xz*min(y,1.)*.6;
          float w=(.16+.085*y)*(.6+.4*smoke)+far*.0022;vec3 v=normalize(eyeL-p),s=cross(vec3(0.,1.,0.),v);float l=length(s);s=mix(X,s/max(l,1e-3),smoothstep(.15,.45,l));p+=s*u.x*w;vA=vec4(0.,y,w,smoothstep(.10,.35,l));no=smoke<=.003;}
        else if(a.x<1.5){p=vec3(0.,.42,0.)+(X*u.x+Y*u.y)*star.x;p+=normalize(eyeL-p)*min(.5,far*.3);no=star.y<=.001;}
        else if(a.x<2.5){float R=${(TALL*.74).toFixed(3)},d=max(far,R*1.12);vec3 c=vec3(lean.x*.32,${(TALL*.56).toFixed(3)},lean.z*.32);p=c+(X*u.x+Y*u.y)*R*d/sqrt(d*d-R*R);vA.y=1.+max(0.,far-26.)*.022;p*=vA.y;no=grow<=.003;}
        else if(a.x<3.5){float L=.22+.45*a.y*a.y,t=hit.w;vec3 e=normalize(vec3(-hit.x,.0,-hit.z)+1e-4),s=vec3(-e.z,0.,e.x),v=e*(-.5+2.9*a.z)+s*(a.w-.5)*3.4+vec3(0.,.4+2.9*fract(a.y*7.3+a.w*3.1),0.);vec3 q0=hit.xyz+v*t-vec3(0.,4.6*t*t,0.),q1=hit.xyz+v*max(0.,t-.032)-vec3(0.,4.6*max(0.,t-.032)*max(0.,t-.032),0.);if(q0.y<.02)q0.y=.02;
          vec3 w=q0-q1+vec3(0.,1e-4,0.),m=normalize(cross(w,eyeL-q0))*max(.0055,far*.0017);p=mix(q1,q0,u.y*.5+.5)+m*u.x+normalize(w)*u.y*.004;vA.w=1.-t/L;no=t>=L;}
        else{float L=1.3+2.1*a.y,t=mod(time*(.85+.3*a.z)+a.w*L*7.,L),k=t/L,g=a.z*6.283+seed,on=step(fract(a.w*13.7+a.y*5.1+floor((time*(.85+.3*a.z)+a.w*L*7.)/L)*.618),(.30+burst*.7)*min(1.,grow));float r=.05+.16*a.w+.16*t;
          p=vec3(cos(g+t*(1.+2.*a.y))*r,.28+(1.25+1.1*a.y)*t-.10*t*t,sin(g+t*(1.+2.*a.y))*r);p.x+=sin(t*7.+g)*.04*t;p.z+=cos(t*6.+g*2.)*.04*t;p.xz+=lean.xz*t*(.8+.5*t)+drift[1]*t*.5;float s=max(.0075*(1.-.5*k),far*.0013);p+=X*u.x*s+Y*u.y*s*1.35;vA.w=(1.-k)*(1.-k)*(.7+.3*sin(time*31.+g*9.));no=on<.5||far>45.;}
        vO=p;vec4 f=modelMatrix*vec4(p,1.);vW=(here*f).xyz;gl_Position=no?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform mat4 here;uniform float time,grow,glow,smoke,seed;uniform vec4 lean;uniform vec3 eyeL;uniform vec2 star;varying vec2 u;varying vec3 vO,vW;varying vec4 vA;
      // One look through the flames. Told as if they stood straight; they bend and duck by taking the place from elsewhere. f: more than 0: it burns there; torn by two sizes of noise that rise, the finer one faster; higher up they are torn more, until only tongues are left.
      vec4 flames(){vec3 o=eyeL/vA.y,d=normalize(vO-eyeL),c=vec3(lean.x*.32,${(TALL*.56).toFixed(3)},lean.z*.32);float R=${(TALL*.74).toFixed(3)},b=dot(o-c,d),h=b*b-dot(o-c,o-c)+R*R;if(h<=0.)return vec4(0.);h=sqrt(h);float t0=max(0.,-b-h),t1=-b+h;if(d.y<-1e-4)t1=min(t1,(.0-o.y)/d.y);if(t1<=t0)return vec4(0.);
        float N=length(eyeL)>14.?14.:30.,st=(t1-t0)/N,j=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00583)))),H=${TALL.toFixed(2)}*max(.05,grow)*(1.-lean.w),tr=1.;vec3 s=vec3(0.);
        for(float i=0.;i<30.;i++){if(i>=N||tr<.04)break;vec3 p=o+d*(t0+(i+j)*st);float e=max(p.y,0.);p.xz-=lean.xz*e*(.35+.75*e);float y=e/H;if(y>1.5)continue;
          vec3 w=vec3(p.x*4.2,e*2.1-time*3.9,p.z*4.2)+seed;vec4 a=grain(w);p.xz+=a.xz*.030*(.25+y)*min(1.,H*1.6);vec4 g=grain(vec3(p.x*11.5,e*3.3-time*6.2,p.z*11.5)+seed*1.7),m=grain(vec3(p.x*27.,e*8.-time*13.,p.z*27.)+seed*2.3);
          // Three hearts, not one: it comes out between the logs.
          vec2 q=p.xz*(1.+.12*sin(seed));float r=min(length(q-vec2(.06,.03)),min(length(q+vec2(.11,-.05))+.05,length(q-vec2(-.02,-.12))+.06)),wide=(.235*(1.-.50*y)+.015)*(.35+.65*min(1.,grow*1.3));
          // (What tears off above goes out at once.)
          float f=.60*(1.-r/wide)+(a.a-.5)*1.20*(.35+1.05*y)+(g.a-.5)*1.25*(.55+.6*y)+(m.a-.5)*.52-.60*y*y-.20*y-1.8*max(0.,y-.92)+.07;if(f<=0.)continue;
          float D=smoothstep(0.,.16,f)*mix(.30,1.,smoothstep(.04,.26,e)),heat=clamp(f*1.25+.30*(1.-y)-.20*y,0.,1.4)*smoothstep(-.05,.10,e+.03);
          vec3 k=mix(vec3(1.0,.21,.014),vec3(1.10,.40,.035),smoothstep(.05,.38,heat));k=mix(k,vec3(1.25,.72,.16),smoothstep(.34,.66,heat));k=mix(k,vec3(1.35,1.08,.60),smoothstep(.62,1.05,heat));
          float dn=D*st*(5.5+6.5*smoothstep(.2,.8,heat));s+=tr*k*dn*(1.05+1.7*smoothstep(.45,1.10,heat));tr*=exp(-dn*(.85-.25*smoothstep(.4,1.,heat)+.4*smoothstep(.6,1.1,y)));}
        s=1.-exp(-s*1.05);return vec4(s*min(1.,grow*8.),(1.-tr)*.92*min(1.,grow*8.));}
      void main(){vec4 c=vec4(0.);
        if(vA.x<.5){float y=vA.y,x=u.x,t=(y-.42)/${SMOKE.toFixed(1)},g=y-time*${RISE.toFixed(2)};vec4 n1=grain(vec3(x*vA.z*1.3+seed,g*.75,seed*2.)),n2=grain(vec3(x*vA.z*3.6,g*2.0,seed+4.+time*.2));
          float X=x+(n1.x*.16+n2.x*.05)*smoothstep(.4,3.,y),c1=.42*(grain(vec3(3.,g*.55,seed)).a-.5)*2.,c2=.42*(grain(vec3(11.,g*.62,seed)).a-.5)*2.,W1=.17+.10*n1.a;float d1=exp(-(X-c1)*(X-c1)/(W1*W1)),d2=exp(-(X-c2)*(X-c2)/(W1*W1*.55))*.7,A=min(1.,d1+d2)*pow(max(0.,1.-x*x),1.2)*smoothstep(.22,.74,n1.a*.45+n2.a*.35+.22*d1)*smoothstep(.6,2.2,y)*pow(max(0.,1.-t),1.15)*smoke*vA.w*mix(.62,.50,smoothstep(2.,10.,y))*(1.-smoothstep(${FAR-35}.,${FAR}.,length(eyeL)));if(A<.004)discard;
          vec3 l=vec3(.58,.585,.595)*(skyCol*1.15+nightKey(vW.y)*.30*day);if(night>0.)l+=vec3(.4)*nightNear(vW,vec3(0.,1.,0.));l+=vec3(1.,.40,.12)*grow*glow*.55*exp(-y*1.1);c=vec4(show(l)*A,A);}
        else if(vA.x<1.5){float r=length(u);if(r>1.)discard;float e=(1.-r)*(1.-r),g=e*exp(-r*r*5.)*.40+exp(-r*r*60.)*.55;c=vec4(vec3(1.,.55,.21)*g*star.y,g*star.y*.45);}
        else if(vA.x<2.5)c=flames();
        else if(vA.x<3.5){float e=max(0.,1.-abs(u.x)*1.1)*smoothstep(1.,.4,abs(u.y));c=vec4(mix(vec3(1.,.48,.10),vec3(1.4,1.25,.95),vA.w)*e*min(1.,vA.w*2.6)*1.25,0.);c.a=max(c.r,c.g)*.4;}
        else{float r=length(u);if(r>1.)discard;float e=exp(-r*r*2.6)-.07,w=vA.w;c=vec4(mix(vec3(.95,.16,.02),vec3(1.,.74,.32),smoothstep(.2,.8,w))*e*min(1.,w*2.2)*1.25,0.);c.a=e*.5*min(1.,w*2.);}
        if(max(c.a,max(c.r,c.g))<.003)discard;gl_FragColor=c;}`});

  if(!scene)return [things(),burning()];
  // ---------- all of them ----------
  const lights=world.giant.tech&&world.giant.tech.lights,shine=l=>{if(lights&&!lights.includes(l))lights.unshift(l);},dull=l=>{const i=lights?lights.indexOf(l):-1;if(i>=0)lights.splice(i,1);};
  const all=(q.fires===false?[]:q.camps).map((c,i)=>{const [o,stones]=told[i],m=new THREE.Mesh(stones,things()),f=new THREE.Mesh(quads(),burning()),s=((c.u*.37+c.v*.21)%7+7)%7+1;
    m.material.uniforms.seed.value=f.material.uniforms.seed.value=s;m.visible=f.visible=false;f.frustumCulled=false;f.renderOrder=29;scene.add(m,f);
    // lit: it burns; grow: how high it burns just now (1: as ever); burn: how far its wood has burnt; smoke, puff: s of smoke left after it was broken off; hit: s since the last strike.
    return {c,o,at:o.at,m,f,lit:false,t:0,grow:0,v:0,burn:0,smoke:0,puff:0,spark:[0,0,0],hit:9,n:0,glow:1,l:[q.part,[(o.at[0]+nx*.4)/10,(o.at[1]+.75)/10,(o.at[2]+nz*.4)/10],[1,.56,.24],0,WIDE]};});
  const eye=new V3(),v3=new V3(),m4=new THREE.Matrix4(),sway={x:0,z:0,vx:0,vz:0,d:0,vd:0,burst:0},parcels=[[0,0,0]];let clock=0;
  // What the air does to them: he moves on, the air stays: the flames lie back, sink, and stand up again, higher for a moment; the smoke is left behind. v: how fast he goes (m/s), pull: what he does to all that is on him (m/s2).
  function air(v,pull,dt){
    const n=max(1,Math.ceil(dt/.012)),h=dt/n,l=hypot(v[0],v[2]),T=.9*l/(l+3.2),tx=(l?-v[0]/l*T:0)+pull[0]*.006+sx*.05*sin(clock*.7)+sx*.04*sin(clock*1.9+1),tz=(l?-v[2]/l*T:0)+pull[2]*.006+sz*.05*sin(clock*.7)+nz*.04*sin(clock*1.3),td=max(-.30,min(.62,.055*l+(v[1]>0?.085:.045)*v[1]));
    for(let i=0;i<n;i++){sway.vx+=(150*(tx-sway.x)-9*sway.vx)*h;sway.vz+=(150*(tz-sway.z)-9*sway.vz)*h;sway.vd+=(120*(td-sway.d)-7.5*sway.vd)*h;sway.x+=sway.vx*h;sway.z+=sway.vz*h;sway.d+=sway.vd*h;}
    sway.burst+=(min(1,hypot(...v)/5)-sway.burst)*(1-exp(-dt*(l>1?9:1.1)));lean.value.set(sway.x,0,sway.z,max(-.45,min(.7,sway.d)));
    // The breeze along his wall; the smoke of the last seconds, [x, z, s old] each.
    const gust=.30+.14*sin(clock*.37)+.09*sin(clock*.91+2),bx=(sx*gust+nx*.13)*1.5,bz=(sz*gust+nz*.13)*1.5;wind.value.set(bx*.42+sway.x*1.5,0,bz*.42+sway.z*1.5);
    for(const q of parcels){const k=min(1,.35+q[2]*.2);q[0]+=(bx*k-v[0]*.55*k)*dt;q[1]+=(bz*k-v[2]*.55*k)*dt;q[2]+=dt;}if(parcels[0][2]>.45)parcels.unshift([0,0,0]);while(parcels.length>2&&parcels[parcels.length-1][2]>AGES*.9+1.5)parcels.pop();
    let j=0;for(let i=0;i<AGES;i++){const a=i*.9;while(j<parcels.length-1&&parcels[j][2]<a)j++;const q=parcels[j],o=j?parcels[j-1]:[0,0,0],k=q[2]>o[2]?max(0,min(1.6,(a-o[2])/(q[2]-o[2]))):0;drift.value[i].set(o[0]+(q[0]-o[0])*k,o[1]+(q[1]-o[1])*k);}
  }
  function view(camera,body,dt,lit){
    const B=body.S,o=B.at,here=B.here===body.part(q.part);clock+=dt;time.value=(time.value+dt)%600;if(here)air(body.jolts.M.S.v,body.carry(),dt);camera.updateMatrixWorld();eye.setFromMatrixPosition(camera.matrixWorld);
    const by=[];for(const [i,a] of all.entries()){
      const was=a.lit;a.lit=lit.has(i);if(a.lit&&!was){a.t=0;a.v=a.quiet?0:5.5;if(a.quiet||a.grow<.02){a.grow=1;a.burn=1;a.smoke=1;}shine(a.l);}else if(!a.lit&&was){a.puff=0;dull(a.l);if(!a.busy)a.grow=a.burn=a.smoke=0;}a.t+=dt;
      // It grows: small in the kindling, then all at once a little too high, and settles.
      const to=a.lit?1:a.busy?.20:0,n=max(1,Math.ceil(dt/.02)),h=dt/n;for(let j=0;j<n;j++){a.v+=((a.lit?46:120)*(to-a.grow)-(a.lit?7.6:21)*a.v)*h;a.grow=max(0,a.grow+a.v*h);}if(!to&&a.grow<.004)a.grow=a.v=0;
      a.burn+=(max(a.burn,a.lit?1:a.busy?.25:0)-a.burn)*(1-exp(-dt*(a.lit?1.6:4)));a.puff=max(0,a.puff-dt);a.smoke+=((a.lit?.85+.35*exp(-a.t*.5):a.busy?.35:a.puff>0?.5:0)-a.smoke)*(1-exp(-dt*(a.lit?.8:1.6)));a.hit+=dt;
      const x=time.value+i*3.7,flash=.55*exp(-a.hit*26);a.glow=1+.045*sin(x*11.3)*sin(x*4.7)+.035*sin(x*23.1+i)+.25*sway.vd*-.02-.18*max(0,sway.d);
      const d=here?hypot(a.at[0]-o.x-eye.x,a.at[1]-o.y-eye.y,a.at[2]-o.z-eye.z):1e9,fire=a.grow>.003||a.smoke>.004||a.hit<.6;a.m.visible=here&&d<FAR;a.f.visible=here&&fire;if(!here)continue;
      const X=a.at[0]-o.x,Y=a.at[1]-o.y,Z=a.at[2]-o.z;a.m.position.set(X,Y,Z);a.f.position.set(X,Y,Z);const U=a.m.material.uniforms,V=a.f.material.uniforms;U.burn.value=a.burn;U.grow.value=a.grow+flash;V.grow.value=a.grow;U.glow.value=V.glow.value=a.glow;
      if(a.f.visible){V.eyeL.value.set(eye.x-X,eye.y-Y,eye.z-Z);V.smoke.value=a.smoke;V.burst.value=min(1,sway.burst+max(0,a.v)*.12);V.hit.value.set(...a.spark,a.hit);V.star.value.set(.75+d*.040,a.grow*a.glow*(.16+.55*ease(18,90,d)));a.f.geometry.setDrawRange(0,d<FAR?Infinity:6);}
      if(d<60)by.push([d,a,X,Y,Z,a.grow+flash]);a.l[3]=a.lit?LIGHT*min(1.15,a.grow)*a.glow*(1-ease(90,170,d)):0;}
    by.sort((a,b)=>a[0]-b[0]);for(let i=0;i<fireLight.N;i++){const e=by[i],w=fireLight.at.value[i];if(!e){w.set(0,-1e6,0,0);continue;}v3.set(e[2]+sway.x*.3+nx*.05,e[3]+.30+.30*min(1,e[5]),e[4]+sway.z*.3+nz*.05);w.set(v3.x,v3.y,v3.z,e[5]>.01?3.3*min(1.25,e[5])*e[1].glow*(1-ease(40,60,e[0]))+1e-4:-1);}
  }
  return {all,view,FAR,sway,
    // Nothing grows there: x, y, z in the metres of his part.
    bare(x,y,z){for(const {at:a} of all){const d=(a[0]-x)**2+(a[2]-z)**2;if(d<1.6&&abs(a[1]-y)<1.2&&d<1.05+.5*sin(x*7)*cos(z*5))return true;}return false;},
    // The pick meets a stone of the ring, on the side where he stands (from: in the metres of his part).
    strike(i,from){const a=all[i],x=from[0]-a.at[0],z=from[2]-a.at[2],l=hypot(x,z)||1;a.spark=[x/l*(RING-.10),.17,z/l*(RING-.10)];a.hit=0;a.n++;},
    kindle(i){all[i].busy=true;all[i].v=1.6;},out(i){const a=all[i];if(a.busy)a.puff=1.4;a.busy=false;},done(i){all[i].busy=false;},
    // How much of their light falls on one who is there: 0..1.
    warm(c){let s=0;for(const a of all)if(a.grow>.01&&a.f.visible){const V=a.f.position,d2=(V.x-c.x)**2+(V.y+.5-c.y)**2+(V.z-c.z)**2;s+=1.9*min(1.2,a.grow)*a.glow/(1+d2*.55)*(1-ease(5,9,sqrt(d2)));}return min(1,s);}};
};
// JERKS: each: a part's camps one after another, a little at a time; before(q): the same, kept until campFires asks for it (once: what has been drawn is thrown away as one leaves).
campFires.told=new WeakMap();
campFires.each=function*(q){const {floor}=Math,S=journeyRock.at(q),build=campStones(q),l=q.fires===false?[]:q.camps;for(let i=0;i<l.length;i++){const c=l[i],o=fireSeat(S,q,c),seed=(floor(c.u*37)+floor(c.v*91)+977*i)|0;yield;yield [o,yield* build(o,seed)];}};
campFires.before=function*(q){const l=[];for(const a of campFires.each(q)){if(a)l.push(a);yield;}campFires.told.set(q,l);};

// ---------- lighting them ----------
// campHearth(T, p, level, q, fires: campFires, {lit: a Set of those that burn, save(i): it has just been lit}) -> {S: the one being lit (fireRules), key(code) -> true: it was for a fire, step(dt), crouch(camera), burns(): how it is heard, halt(), off(): all taken back}. T: the play under it (journey.js).
// Also here: the sign near one, the hands, the view that goes to it, no grass in it, and that autoplay lights them.
function campHearth(T,p,level,q,fires,{lit,save}){
  const X=fireRules,S=X.make(),J=T.journey,B=level.body.S,{hypot,exp,min,max,atan2,sin,cos,round,PI}=Math,at=fires.all.map(a=>a.at),say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},back=[];
  const feet=()=>[p.x+B.at.x,p.y+B.at.y,p.z+B.at.z],there=()=>!B.wait&&J.to===null&&B.here===level.body.part(q.part),free=()=>there()&&T.climb.state.mode==='free',aside=a=>{const f=feet(),x=a[0]-f[0],z=a[2]-f[2],l=hypot(x,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l*min(1,l/1.5);};
  // The fire he could light here, or -1. (Not while he holds on to the wall.)
  const dark=reach=>X.near(at.map((a,i)=>lit.has(i)?null:a),feet(),reach),unlit=()=>S.i>=0||!p.ground||!free()?-1:dark(X.REACH);
  // E: only at a fire that does not burn yet; else it is the rope's.
  function key(code){if(code!=='KeyE')return false;if(S.i>=0)return true;const i=unlit();if(i<0)return false;X.begin(S,i,feet());T.climb.halt();return true;}
  // He crouches before it, looks at it, strikes the pick on a stone, twice; the grass catches, then the wood: only then his way is saved.
  let low=0;function step(dt){
    if(S.i>=0){const i=S.i,a=at[i],f=feet(),e=X.step(S,dt,{at:f,stands:!!p.ground,free:free()}),pan=aside(a);
      if(e==='strike'){fires.strike(i,f);say('fire','strike',.8+.1*S.n,pan);}else if(e==='catch'){fires.kindle(i);say('fire','kindle',.9,pan);}else if(e==='out'){fires.out(i);if(S.caught)say('fire','fizz',.8,pan);}else if(e==='lit'){save(i);fires.done(i);say('fire','whoof',.85,pan);}
      // (The view goes to the fire as a head turns; the mouse is still his.)
      if(S.i>=0){const x=a[0]-f[0],z=a[2]-f[2],k=1-exp(-dt*9*min(1,S.t/.14)),turn=atan2(-x,-z)-p.yaw;p.yaw+=(turn-2*PI*round(turn/2/PI))*k;p.pitch+=(atan2(.12+a[1]-f[1]-1.25,max(.5,hypot(x,z)))-p.pitch)*k;}}
    low+=((S.i>=0?1:0)-low)*(1-exp(-dt*(S.i>=0?13:5)));
  }
  function crouch(camera){if(low<.002)return;const k=low*low*(3-2*low);camera.position.y-=.42*k;camera.position.x-=sin(p.yaw)*.24*k;camera.position.z-=cos(p.yaw)*.24*k;}
  function burns(){let d=1e9,b=null;const f=feet();for(const a of fires.all)if(a.lit){const l=hypot(...a.at.map((v,j)=>v-f[j]));if(l<d){d=l;b=a;}}say('fireBurn',b&&!B.wait&&typeof fireSound!=='undefined'?fireSound.heard(d):0,b?aside(b.at):0);}
  // What is hung into the level.
  const hang=(o,k,v)=>{const was=o[k];o[k]=v;back.push(()=>{if(o[k]===v)o[k]=was;});return was;};
  hang(level,'fires',fires);if(typeof fireSound!=='undefined')fireSound.ready();if(T.arms)hang(T.arms,'own',i=>S.i>=0?X.hand(i,S.t):null);
  if(typeof giantGap!=='undefined'){const was=hang(giantGap,'bare',(n,x,y,z)=>n===q.part&&fires.bare(x*10,y*10,z*10)||was(n,x,y,z));}if(level.bare){const was=hang(level,'bare',(n,x,y,z,...a)=>n===q.part&&fires.bare(x,y,z)||was(n,x,y,z,...a));}
  // The sign, before those of the arms (climb-room.js: the last five).
  if(at.length){const own=level.hints.length-5;level.hints.splice(own,0,'<kbd>E</kbd> light the fire');const part=hang(level,'part',(...a)=>unlit()>=0?own:part(...a)),urgent=hang(level,'urgent',()=>unlit()>=0||!!urgent&&urgent());}
  // AUTOPLAY (P, journey-auto.js), whichever climber it is: where it stands beside a fire that does not burn yet, it goes there and lights it, as a player does: by the key.
  const A=level.auto;if(A&&A.own&&at.length){
    let no=-1,since=0;/* (It may still hold on to the wall beside it.) */const by=()=>S.i<0&&p.ground&&there()?dark(4):-1;function*lights(k){
      const i=by();if(i<0)return;const a=at[i],q={get x(){return a[0]-B.at.x;},get y(){return a[1]-B.at.y;},get z(){return a[2]-B.at.z;}},far=q=>hypot(q.x-p.x,q.z-p.z);no=i;since=J.t;k.C.say='walk';
      for(const h of [0,1])if(k.s.hands[h].st==='stuck')yield*k.loose(h);k.look(()=>[atan2(p.x-q.x,p.z-q.z),-.5]);
      const way=(yield*A.across(q))||[];let n=0;for(let t=0;t<6&&p.ground&&far(q)>1.35&&A.left()>.9;t+=k.C.dt){while(n<way.length-1&&far(way[n])<.3)n++;const w=way[n]||q;k.walk(w.x-p.x,w.z-p.z);yield;}
      k.still();if(p.ground&&far(q)<X.REACH&&A.left()>X.LIGHT+.3){k.key('KeyE');for(let t=0;t<X.LIGHT+.5&&S.i>=0;t+=k.C.dt)yield;}yield;
    }
    // (Not while he is about to move; and not the same one again at once.)
    const was=hang(A,'own',()=>{const i=A.left()>3.2?by():-1;return i>=0&&(i!==no||J.t-since>9)?lights:was();});}
  return {S,key,step,crouch,burns,unlit,halt(){say('fireBurn',0);},off(){say('fireBurn',0);for(const f of back.reverse())f();}};
}
if(typeof module!=='undefined')module.exports={fireRules};
