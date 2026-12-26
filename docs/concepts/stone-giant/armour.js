// His old armour: scales of iron hung in long rows round what is round of him, and black slabs like fortress walls where a blow would land. Then it kept the enemy out, now it keeps the climber out: pickaxes bounce off it.
// His left leg cannot be climbed: a ring without a gap closes it over the ankle. On his right leg every side is closed somewhere; where the armour was torn away lies bare rock, and that way winds round the leg over all four sides: from the foot through two gaps to the knee, through two more to the hip (armour-check.js proves both).
// For a level: giantArmour0.at('shinL',[x,y,z]) -> the plate at this place of the part (seen from its joint, his own units) or null: rock. giantArmour0.plates: all of them as plain numbers; giantArmour0.pins: stumps to stand on in the gaps.
// For the picture: giantArmour(THREE,{kind,body,tech}) (giant.js does it: stoneGiant().armour): kind('M'), '-' for none; or ask('M') and work(ms) every picture; shade: for a shadow map of one's own (scene.js).
// Each piece belongs to one part and leaves its joints free. His rock is pressed flat under it, what grew there goes. One draw, one more for his shadow; all in his own units (1000 high).
const giantArmours=[{id:'M',name:'Scales and walls',line:'Rows of iron scales, and black slabs with the signs of his people where a blow would land; lights still burn in them.'}];

// ==================== 1. the plates as numbers ====================
// Round a part: a: degrees, 0 his front, 90 his left, 180 behind, 270 his right; y: along the part, from its joint. A plate: {part, a0, a1, y0, y1, wall: 1 a slab, else scales, ...how it looks}.
const giantArmour0=(()=>{
  const {sin,cos,abs,max,min,floor,hypot,PI,round,atan2,SQRT2}=Math,D=PI/180,node=typeof module!=='undefined'&&typeof giantShapes==='undefined'?require('./giant.js'):null,W=node?node.giantWalk:giantWalk,shapes=node?node.giantShapes:giantShapes,Z=W.SIZE;
  // How far his skin is from the middle of a part, as giantShapes plans it, made smooth.
  const inside=(o,x,y,z)=>{if(o.rock){const [a,b,c]=o.rock,[h,i,j]=o.half,e=o.corner||4;if(abs(x-a)>h||abs(y-b)>i||abs(z-c)>j)return 1;/* LIGHT: only its sign is asked for */return abs((x-a)/h)**e+abs((y-b)/i)**e+abs((z-c)/j)**e-1;}
    if(!o.tube||o.even)return 1;const v=o.tube==='down'?-y:o.tube==='up'?y:z,w=o.tube==='ahead'?y:z,R=o.ring;if(v<R[0][0]||v>R[R.length-1][0])return 1;let i=1;while(i<R.length-1&&v>R[i][0])i++;const a=R[i-1],b=R[i],k=(v-a[0])/(b[0]-a[0]),s=k*k*(3-2*k),m=j=>a[j]+(b[j]-a[j])*s,q=[0,m(1),m(2),m(3),m(4),m(5)];if(abs(x-q[1])>q[3]||abs(w-q[2])>q[4])return 1;/* LIGHT */return abs((x-q[1])/q[3])**q[5]+abs((w-q[2])/q[4])**q[5]-1;};
  const AN=120,YN=128,Y0=-250,YS=3,made={};
  const table=part=>made[part]||(made[part]=(()=>{const m=/R$/.test(part)?-1:1,S=shapes(Z,m)[part.replace(/[LR]$/,'')].filter(o=>o.rock||o.tube);let T=new Float32Array(AN*YN);
    for(let j=0;j<YN;j++)for(let i=0;i<AN;i++){const s=sin(i*3*D),c=cos(i*3*D),y=Y0+j*YS;let r=0;for(const o of S){let t=130;while(t>r&&inside(o,s*t,y,c*t)>0)t-=4;if(t<=r)continue;for(let h=2;h>.05;h/=2)t+=inside(o,s*(t+h),y,c*(t+h))<0?h:0;r=max(r,t);}T[j*AN+i]=r;}
    for(let n=0;n<2;n++){const Q=new Float32Array(T.length);for(let j=0;j<YN;j++)for(let i=0;i<AN;i++){let s=0,w=0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const v=T[max(0,min(YN-1,j+b))*AN+(i+a+AN)%AN];if(v>0){s+=v;w++;}}Q[j*AN+i]=w?s/w:0;}T=Q;}return T;})());
  const skin=(part,a,y)=>{const T=table(part),u=((a/3)%AN+AN)%AN,v=max(0,min(YN-1.001,(y-Y0)/YS)),i=floor(u),j=floor(v),f=u-i,g=v-j,k=(i+1)%AN;return (T[j*AN+i]*(1-f)+T[j*AN+k]*f)*(1-g)+(T[j*AN+AN+i]*(1-f)+T[j*AN+AN+k]*f)*g;};
  const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;},wave=(x,k)=>{const i=floor(x),f=x-i,s=f*f*(3-2*f);return hash(i,k,7)*(1-s)+hash(i+1,k,7)*s-.5;};

  // What of his machines, lamps and wounds stays free: [part, angle, height, how far round it]. Every plate leaves these out.
  const KEEP=[['shinL',90,0,39],['shinL',114,-92,17],['shinL',29,-184,9.5],['shinL',50,-122,9.5],['shinL',13,-56,9.5],['shinL',18,-112,14],['thighL',112,-148,17],['thighL',22,-172,9.5],['thighL',34,-114,9.5],['thighL',25,-54,9.5],['thighR',270,0,38],['thighR',330,-76,23],['footR',270,0,24],
    ['pelvis',72,34,10],['pelvis',88,74,10],['pelvis',222,46,22],['pelvis',255,-15,44],['foreR',270,0,26],['armL',70,8,48],['armL',55,-80,9]];
  // Outline of a plate: below 0 inside, else how far outside (units). u: towards greater angles from its middle, v: up from its middle (after its tilt and its turn). all: the holes shot through it, too.
  // Its upper and lower edge are curves: top, low: [at u<0, in the middle, at u>0]: how much lower, or higher, than y1 or y0 it runs there; steps: [from, to (parts of its half width), how much lower].
  const bow=(l,t)=>l?l[1]+(l[2]-l[0])/2*t+((l[0]+l[2])/2-l[1])*t*t:0,hi=(p,u)=>{let h=p.H+bow(p.top,u/p.W);for(const [a,b,d] of p.steps)if(u>a*p.W&&u<b*p.W)h=min(h,p.H-d);return h;},lo=(p,u)=>-p.H+bow(p.low,u/p.W);
  const local=(p,a,y)=>{const d=((a-p.am)%360+540)%360-180,u=d*D*p.Rm,v=y-p.ym-p.tilt*u;return p.turn?[u*p.co+v*p.si,v*p.co-u*p.si]:[u,v];};
  const setup=(p,i)=>{p.id=i;p.am=(p.a0+p.a1)/2;p.ym=(p.y0+p.y1)/2;p.Rm=skin(p.part,p.am,p.ym)*.5+.25*(skin(p.part,p.a0,p.ym)+skin(p.part,p.a1,p.ym));p.W=(p.a1-p.a0)/2*D*p.Rm;p.H=(p.y1-p.y0)/2;p.tilt=p.tilt||0;p.turn=p.turn||0;p.co=cos(p.turn);p.si=sin(p.turn);p.pad=p.turn?p.W*.6:14;p.cut=p.cut||[0,0,0,0];p.side=/thigh|shin/.test(p.part)?(/L$/.test(p.part)?270:90):null;for(const n of ['bites','holes','steps','torn','gone'])p[n]=p[n]||[];
    p.keep=KEEP.filter(k=>k[0]===p.part).map(([,a,y,r])=>[...local(p,a,y),r]).filter(([u,v,r])=>abs(u)<p.W+r&&abs(v)<p.H+r);return p;};
  const rag=(u,v,[x,y,r,k=.25],n)=>{const a=atan2(v-y,u-x);return r*(1+k*(1.3*wave((a+PI)*1.6,n)+1.1*wave((a+PI)*4.1,n+3)))-hypot(u-x,v-y);};   // a torn hole: its rim is not round
  const edge=(p,u,v,all)=>{const x=abs(u)-p.W,up=v-p.H-bow(p.top,u/p.W),y=max(up,lo(p,u)-v),c=p.cut[(u>0?1:0)+(v>0?2:0)];let d=max(x,y,c?(x+y+c)/SQRT2:-1e9);if(d>8)return d;for(const [a,b,h] of p.steps)d=max(d,min(v-p.H+h,u-a*p.W,b*p.W-u));
    // (torn: along one side; the fourth number: in steps so high, as a wall breaks along its courses)
    for(const [s,k,f=9,q] of p.torn){const t=s==='l'?x-(u>0?0:9e9):s==='r'?x-(u<0?0:9e9):s==='t'?up:lo(p,u)-v,w=(s==='l'||s==='r'?v:u)/f,e=q?floor(w*2)/2:w,m=k*(.55+1.3*wave(e,p.id*5+s.charCodeAt(0))+.5*wave(e*2.7,p.id+9));d=max(d,t+(q?round(m/q)*q:m));}
    for(const b of p.bites)d=max(d,rag(u,v,b,p.id*7));for(const [a,b,c,e] of p.gone){const q=v-bow(p.top,u/p.W)*(v+p.H)/(2*p.H);d=max(d,min(u-a-5*wave(q/6,p.id),b-u-5*wave(q/6,p.id+4),q-c,e-q));}for(const k of p.keep)d=max(d,k[2]-hypot(u-k[0],v-k[1]));if(all)for(const h of p.holes)d=max(d,rag(u,v,h,p.id*11));return d;};

  const both=(p,L)=>L.map(o=>({part:p,...o})),P=(a0,a1,y0,y1,o={})=>({a0,a1,y0,y1,...o});
  // His left leg takes the blows: slabs and scales close it all round from over the ankle to the middle of the shin, nobody climbs it (above: gaps in front, inside and behind). The way goes up his right leg, through gaps inside (90), behind (180), outside (268), in front (345); the wheels at that ankle and hip stay free.
  // top, low: see bow; tilt: how much higher per unit; torn: [side: l greater angles, r smaller, t, b; how deep, how long a bite, (walls) in steps of]; bites, holes: [u, v, how wide, how ragged]; gone: whole rows torn out: [u from, to, v from, to];
  // turn, lean: it hangs, turned in its plane, away from him towards u, v. A slab: sign: at which height (v) the signs of his people run round it; crown: battlements; steps: see hi; cut: corners broken off.
  const plates=[...both('shinL',[P(112,351,-195,-42,{tilt:-.02,top:[-10,0,-24],torn:[['r',7,16],['t',5,20],['b',8,18]],gone:[[-78,-22,20,46]]}),P(36,126,-109,-42,{top:[-14,0,-4],torn:[['r',7,14],['b',11,16],['t',4,14]]}),
      P(-46,46,-26,33,{top:[-10,0,-10],torn:[['b',9,12]]}),P(-36,6,-126,-82,{turn:-.45,torn:[['b',10,12]],lean:[-16,16,.4,-.92,.32]}),
      P(336,408,-199,-128,{wall:1,crown:1,sign:2,cut:[14,0,3,0],steps:[[-1.1,-.45,10]]}),P(46,128,-201,-112,{wall:1,crown:1,sign:16,cut:[0,18,0,3],steps:[[.35,1.1,13]],torn:[['t',3,14,4.4]]})]),
    ...both('thighL',[P(296,527,-206,-48,{tilt:-.02,top:[-22,0,-22],torn:[['l',8,16],['r',6,16],['t',6,22],['b',5,16]],holes:[[-15,-12,28,.3]],gone:[[52,104,-52,-26]]}),P(512,606,-194,-140,{top:[-6,0,-14],torn:[['l',7,14],['t',9,16]]}),P(218,310,-123,-50,{top:[-16,0,-4],torn:[['r',7,14],['b',12,16]],bites:[[8,38,14,.45]]}),
      P(324,373,-198,-92,{wall:1,crown:1,sign:12,cut:[20,9,3,3],steps:[[-1.1,-.4,13]],torn:[['t',3,14,4.4]]}),P(428,487,-68,8,{wall:1,crown:1,sign:4,cut:[14,14,3,3],torn:[['t',5,12,4.4]]})]),
    ...both('shinR',[P(112,222,-193,-138,{top:[-4,0,-6],torn:[['r',7,14],['t',9,16],['b',6,14]]}),P(207,334,-196,-42,{top:[-22,0,-8],torn:[['r',6,16],['t',6,20],['b',8,18]],holes:[[20,-28,9,.4]],gone:[[-44,14,14,40]]}),P(386,424,-194,-135,{torn:[['l',7,14],['t',6,16],['b',6,14]]}),
      P(386,512,-113,-40,{tilt:.02,top:[-6,0,-14],torn:[['l',8,16],['b',13,24],['t',5,18]],bites:[[14,40,16,.45]]}),
      P(313,403,-198,-45,{wall:1,crown:1,sign:-34,cut:[20,24,3,3],steps:[[-1.1,-.3,15],[.55,1.1,7]],holes:[[-14,20,10.5,.3]],torn:[['t',3,14,4.4]]}),P(-43,43,-29,31,{wall:1,sign:-4,cut:[22,22,12,12],bites:[[34,32,13,.4]]})]),
    ...both('thighR',[P(6,247,-206,-46,{tilt:.02,top:[-20,0,-24],torn:[['l',8,16],['r',7,16],['t',6,22],['b',6,16]],bites:[[-26,72,24,.45]],holes:[[10,-30,9,.4]],gone:[[46,108,-14,12]]}),P(292,410,-206,-148,{top:[-14,0,-4],torn:[['r',7,14],['t',9,18]]}),P(231,320,-121,-42,{top:[-6,0,-14],torn:[['l',7,14],['b',12,16]]})]),
    ...both('foreL',[P(12,196,-138,-58,{top:[-10,0,-14],torn:[['b',9,16],['l',4,12],['r',4,12]],gone:[[-20,24,-6,8]]})]),...both('foreR',[P(166,350,-138,-58,{top:[-14,0,-10],torn:[['b',9,16],['l',4,12],['r',4,12]],bites:[[20,-26,10,.4]]})]),
    ...both('armL',[P(8,198,-154,-98,{top:[-8,0,-8],torn:[['b',6,14],['t',6,12]]})]),...both('armR',[P(184,354,-132,-30,{torn:[['b',9,16],['l',5,12],['r',5,12]],gone:[[-10,40,-30,-14]]}),P(196,344,-42,16,{wall:1,crown:1,sign:0,cut:[9,9,5,5],steps:[[.35,1.1,8]]})])];
  plates.forEach(setup);
  // Where a plate is gone its pins are left, thick as towers: [part, angle, height, how]. Here one can stand.
  const pins=Object.entries({shinL:[[2,-76],[32,-92],[-8,-54,1],[32,-50]],thighL:[[250,-200],[288,-198],[270,-178,1],[252,-160],[286,-158],[170,-110],[214,-108],[192,-84,1],[172,-66],[212,-62]],shinR:[[66,-186],[108,-184],[88,-164,1],[68,-144],[106,-142],[156,-98],[204,-96],[180,-72,1],[158,-54],[202,-50]],thighR:[[250,-200],[284,-198],[268,-178,1],[250,-158],[284,-156],[324,-112],[0,-108],[350,-86,1],[2,-60]]}).flatMap(([p,l])=>l.map(([a,y,bend=0])=>[p,a,y,{bend}]));
  // Which plate is at this place of a part? null: bare rock (holes shot through count as rock, too).
  const at=(part,q)=>{const a=atan2(q[0],q[2])/D,y=q[1];for(const p of plates)if(p.part===part&&y>p.y0-p.pad&&y<p.y1+p.pad){const [u,v]=local(p,a,y);if(edge(p,u,v,true)<0)return p;}return null;};
  return {plates,pins,at,edge,local,skin,hi,lo,bow,wave,KEEP};
})();

// ==================== 2. the plates as he wears them ====================
const giantArmour=(THREE,{kind='-',body,tech})=>{
  const {sin,cos,abs,max,min,floor,round,hypot,sqrt,PI,atan2,ceil}=Math,D=PI/180,TAU=2*PI,A0=giantArmour0,{edge,local,skin,hi,lo,bow}=A0,PARTS=giantWalk.PARTS,J=PARTS.length,partOf=n=>PARTS.indexOf(n);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,neg=a=>[-a[0],-a[1],-a[2]];
  let seed=5;const rnd=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const HOME=body.uniforms.home.value.map(v=>[v.x,v.y,v.z]),PELVIS=partOf('pelvis'),RA=body.mesh.geometry.attributes,pos=RA.position.array,inf=RA.info.array,UP3=[0,1,0];
  // What it is made of. His own people's: iron (the scales; edge: round the slabs), slate, bronze (rivets, rails, signs). enemy: a bolt; bark, leaf, moss: what grows over it.
  const IRON=0,EDGE=1,SLATE=2,BRONZE=3,ENEMY=4,BARK=5,LEAF=6,MOSS=7;

  // His rock's points, part by part, and how much sky they see (so that a plate is as light or dark as the rock beside it).
  let pointsOf=null,skyOf=null;const sort=()=>{if(pointsOf)return;const n=RA.position.count,m=new Int32Array(J);for(let i=0;i<n;i++)m[inf[i*4]]++;pointsOf=PARTS.map((_,k)=>new Int32Array(m[k]));m.fill(0);skyOf=PARTS.map(()=>null);for(let i=0;i<n;i++){const j=inf[i*4];pointsOf[j][m[j]++]=i;}};
  const SA=24,SY=32,sky=(part,a,y)=>{const j=partOf(part);if(!skyOf[j]){const S=new Float32Array(SA*SY),W=new Float32Array(SA*SY);for(const i of pointsOf[j]){if(inf[i*4+1]<.6)continue;const k=(round(atan2(pos[i*3],pos[i*3+2])/D/15)+SA)%SA+SA*max(0,min(SY-1,round((pos[i*3+1]+250)/10)));S[k]+=inf[i*4+3];W[k]++;}skyOf[j]=S.map((s,k)=>W[k]?s/W[k]:-1);}
    const u=((a/15)%SA+SA)%SA,v=max(0,min(SY-1.01,(y+250)/10)),i=floor(u),l=floor(v);let s=0,w=0;for(const [p,q,f] of [[i,l,(1-u+i)*(1-v+l)],[i+1,l,(u-i)*(1-v+l)],[i,l+1,(1-u+i)*(v-l)],[i+1,l+1,(u-i)*(v-l)]]){const x=skyOf[j][q*SA+p%SA];if(x>=0){s+=x*f;w+=f;}}return w>.01?s/w:.7;};

  // Where his rock stands out farther than planned, a plate goes round it: how far, made smooth.
  let swell={};const bulge=(part,a,y)=>{let T=swell[part];if(!T){T=new Float32Array(60*48);for(let q=0,l0=pointsOf[partOf(part)];q<l0.length;q+=3){const i=l0[q],x=pos[i*3],yy=pos[i*3+1],z=pos[i*3+2],b=((round(atan2(x,z)/D/6)%60)+60)%60,l=round((yy+240)/6);if(l<0||l>47)continue;const d=hypot(x,z)-skin(part,b*6,yy);if(d>T[l*60+b])T[l*60+b]=min(d,16);}
      for(let n=0;n<3;n++){const Q=new Float32Array(T.length);for(let l=0;l<48;l++)for(let b=0;b<60;b++){let s=0;for(let f=-1;f<2;f++)for(let g=-1;g<2;g++)s+=T[max(0,min(47,l+f))*60+(b+g+60)%60];Q[l*60+b]=s/9;}T=Q;}swell[part]=T;}
    const u=((a/6)%60+60)%60,v=max(0,min(46.99,(y+240)/6)),i=floor(u),l=floor(v),f=u-i,g=v-l,k=(i+1)%60;return max(0,((T[l*60+i]*(1-f)+T[l*60+k]*f)*(1-g)+(T[l*60+60+i]*(1-f)+T[l*60+60+k]*f)*g)-3.4)*.95;};

  // ---------- putting it together ----------
  const maker=()=>{const P=[],N=[],I=[],T=[],X=[];return {P,N,I,T,X,covers:[],
    // One point: where, which way it looks, its stuff, [across, along, how far from an edge] for the pattern, tone: its plate's own number, open: 0 deep in a gap .. 1, s: how much sky.
    v(part,p,n,stuff,t,tone,open=1,s=.8){P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);I.push(part,open,tone,s);T.push(stuff,t[0],t[1],t[2]);return P.length/3-1;},
    f(a,b,c){X.push(a,b,c);}};};
  const index=part=>part==='pelvis'?J:partOf(part),DIR=a=>[sin(a*D),0,cos(a*D)];   // (the core's red veins on his hips are for rock only: J is the hips once more)
  // The place a plate takes over his rock. R(a,y): how far out his skin is there; off: how far the plate's outer side is from it; lift(u,v): how far it is bent up (or in).
  const place=(p,{R=(a,y)=>skin(p.part,a,y),off=0,lift=()=>0,tone=rnd(),flat}={})=>{const ang=(u,v)=>p.am+(u*p.co-v*p.si)/p.Rm/D,high=(u,v)=>p.ym+u*p.si+v*p.co+p.tilt*(u*p.co-v*p.si),S=(u,v,o=off)=>{const a=ang(u,v),y=high(u,v),r=R(a,y)+o+lift(u,v);return [r*sin(a*D),y,r*cos(a*D)];};
    return {p,R,off,lift,tone,ang,high,S,j:index(p.part),sky:(u,v)=>sky(p.part,ang(u,v),high(u,v)),normal(u,v){if(flat)return flat(ang(u,v),high(u,v));const e=.6,q=S(u-e,v),w=S(u+e,v),g=S(u,v-e),h=S(u,v+e);return unit(cross(plus(w,q,-1),plus(h,g,-1)));}};};
  // The slab itself (zero: from which height its pattern counts): cut out along edge() in steps of res, with its thickness, and a strip of its inner side for where one sees it stand off the rock.
  const sheet=(b,s,{thick,res=2.6,stuff,zero=0})=>{const {p,S,normal,off,tone,j}=s,put=(u,v,d)=>b.v(j,S(u,v),normal(u,v),stuff,[u,v-zero,-d],tone,1,s.sky(u,v)),nx=ceil(p.W/res)*2,ny=ceil(2*p.H/res),dx=2*p.W/nx,dy=2*p.H/ny,w=nx+3,G=new Float32Array(w*(ny+3)),id=new Int32Array(G.length).fill(-1),cuts=new Map(),U=k=>-p.W+(k%w-1)*dx,V=k=>-p.H+(floor(k/w)-1)*dy;
    for(let k=0;k<G.length;k++)G[k]=edge(p,U(k),V(k),true)+1e-5;
    const rim=[],node=k=>id[k]<0?id[k]=put(U(k),V(k),G[k]):id[k],cut=(k,m)=>{const key=k<m?k*1e5+m:m*1e5+k;let c=cuts.get(key);if(!c){const t=G[k]/(G[k]-G[m]),u=mix(U(k),U(m),t),v=mix(V(k),V(m),t);c=[put(u,v,0),u,v];cuts.set(key,c);}return c;};
    for(let l=0;l<ny+2;l++)for(let i=0;i<w-1;i++){const q=[l*w+i,l*w+i+1,(l+1)*w+i+1,(l+1)*w+i],n=q.reduce((s,k)=>s+(G[k]<0?1:0),0);if(!n)continue;if(n===4){const [a,c,d,e]=q.map(node);if((i+l)&1){b.f(a,c,d);b.f(a,d,e);}else{b.f(a,c,e);b.f(c,d,e);}continue;}
      const poly=[];let out=null,back=null;for(let s=0;s<4;s++){const k=q[s],m=q[(s+1)%4];if(G[k]<0)poly.push(node(k));if((G[k]<0)!==(G[m]<0)){const c=cut(k,m);poly.push(c[0]);if(G[k]<0)out=c;else back=c;if(out&&back){rim.push([out,back]);out=back=null;}}}
      for(let s=1;s<poly.length-1;s++)b.f(poly[0],poly[s],poly[s+1]);}
    for(const [e,g] of rim){const du=g[1]-e[1],dv=g[2]-e[2],l=hypot(du,dv);if(l<1e-4)continue;const nu=dv/l,nv=-du/l,m=[(e[1]+g[1])/2,(e[2]+g[2])/2],o=unit(plus(S(m[0]+nu*.5,m[1]+nv*.5),S(m[0]-nu*.5,m[1]-nv*.5),-1)),q=neg(normal(m[0],m[1])),k=s.sky(...m),low=off-thick,
      a=[e,g].map(c=>[b.v(j,S(c[1],c[2]),o,stuff,[c[1],c[2],.1],tone,1,k),b.v(j,S(c[1],c[2],low),o,stuff,[c[1],c[2],.6],tone,.7,k)]),i=[e,g].map(c=>[b.v(j,S(c[1],c[2],low),q,stuff,[c[1],c[2],3],tone,.5,k),b.v(j,S(c[1]-nu*6,c[2]-nv*6,low),q,stuff,[c[1],c[2],3],tone,.05,k)]);for(const r of [a,i]){b.f(r[0][0],r[0][1],r[1][0]);b.f(r[1][0],r[0][1],r[1][1]);}}
    b.covers.push({p,R:s.R,top:(u,v)=>off+min(0,s.lift(u,v))-thick,out:(u,v)=>off+max(0,s.lift(u,v))});return s;};
  // A bar along a line [u, v] on a plate, w wide, h high; broken where the plate is.
  const bar=(b,s,l,w,h,stuff,{tone=rnd(),gap=.4,o=0,step=5}={})=>{const run=[],pts=[];for(let i=1;i<l.length;i++){const [a,c]=[l[i-1],l[i]],n=max(1,ceil(hypot(c[0]-a[0],c[1]-a[1])/step));for(let k=i>1?1:0;k<=n;k++)pts.push([mix(a[0],c[0],k/n),mix(a[1],c[1],k/n)]);}
    let now=[];for(const q of pts){if(edge(s.p,q[0],q[1],true)<-gap)now.push(q);else{if(now.length>1)run.push(now);now=[];}}if(now.length>1)run.push(now);
    for(const r of run){let long=0;const ring=r.map((q,i)=>{const a=r[max(0,i-1)],c=r[min(r.length-1,i+1)],l=hypot(c[0]-a[0],c[1]-a[1])||1,x=-(c[1]-a[1])/l,y=(c[0]-a[0])/l,at=(k,z)=>s.S(q[0]+x*k*w/2,q[1]+y*k*w/2,s.off+o+z);return {p:[at(1,-.3),at(.72,h),at(-.72,h),at(-1,-.3),at(0,h)],n:s.normal(q[0],q[1]),x:unit(plus(at(1,0),at(-1,0),-1)),q};}),
      col=ring.map((g,i)=>{if(i)long+=hypot(...plus(g.p[1],ring[i-1].p[1],-1));const k=s.sky(...g.q),V=(z,n,d)=>b.v(s.j,g.p[z],n,stuff,[long,z,d],tone,1,k),n1=unit(plus(g.x,g.n,.5)),n2=unit(plus(neg(g.x),g.n,.5));return [V(0,n1,.9),V(1,n1,.1),V(1,g.n,.05),V(4,g.n,w*.36),V(2,g.n,.05),V(2,n2,.1),V(3,n2,.9)];});
      for(let i=1;i<col.length;i++){const a=col[i-1],c=col[i];for(const k of [0,2,3,5]){b.f(a[k],a[k+1],c[k]);b.f(c[k],a[k+1],c[k+1]);}}
      for(const [g,f] of [[ring[0],1],[ring[ring.length-1],-1]]){const n=unit(cross(g.n,g.x)).map(v=>v*f),i=g.p.slice(0,4).map(p=>b.v(s.j,p,n,stuff,[0,0,.4],tone,1,.7));b.f(i[0],i[1],i[2]);b.f(i[0],i[2],i[3]);}}};
  // A head (of a rivet, a pin): foot r wide, h high, n corners, in the frame x, y, N at c.
  const knob=(b,j,c,x,y,N,r,h,n,stuff,tone,k,a0=0,low=-.4)=>{const g=[[],[]],at=(a,q,z)=>plus(plus(plus(c,x,cos(a)*q),y,sin(a)*q),N,z);for(let i=0;i<n;i++){const a=a0+i/n*TAU,e=unit(plus(plus(x.map(v=>v*cos(a)),y,sin(a)),N,.45));g[0].push(b.v(j,at(a,r,low),e,stuff,[i,0,.8],tone,.8,k));g[1].push(b.v(j,at(a,r*.62,h),unit(plus(e,N,1)),stuff,[i,1,.2],tone,1,k));}
    const t=b.v(j,plus(c,N,h*1.12),N,stuff,[0,0,.3],tone,1,k);for(let i=0;i<n;i++){const e=(i+1)%n;b.f(g[0][i],g[0][e],g[1][i]);b.f(g[1][i],g[0][e],g[1][e]);b.f(g[1][i],g[1][e],t);}};
  const heads=(b,s,l,r,h,stuff,{tone=rnd(),n=6,o=0}={})=>{for(const [u,v] of l){if(edge(s.p,u,v,true)>-r*1.1)continue;const N=s.normal(u,v),x=unit(cross(UP3,N));knob(b,s.j,s.S(u,v,s.off+o),x,cross(N,x),N,r,h,n,stuff,tone,s.sky(u,v),rnd(0,6));}};
  // A pipe along points, r(0..1) thick.
  const pipe=(b,j,l,r,n,stuff,tone,k=.7,d=()=>2)=>{let x=null,long=0;const rows=l.map((p,i)=>{const t=unit(plus(l[min(l.length-1,i+1)],l[max(0,i-1)],-1));x=x?unit(plus(x,t,-dot(x,t))):unit(cross(abs(t[1])>.9?[1,0,0]:UP3,t));const y=cross(t,x),f=i/(l.length-1),q=r(f);if(i)long+=hypot(...plus(p,l[i-1],-1));return Array.from({length:n},(_,m)=>{const a=m/n*TAU,e=plus(x.map(v=>v*cos(a)),y,sin(a));return b.v(j,plus(p,e,q),e,stuff,[a*q,long,d(f)],tone,1,k);});});
    for(let i=1;i<rows.length;i++)for(let m=0;m<n;m++){const e=(m+1)%n;b.f(rows[i-1][m],rows[i-1][e],rows[i][m]);b.f(rows[i][m],rows[i-1][e],rows[i][e]);}
    for(const [q,f] of [[0,0],[rows.length-1,1]]){const e0=unit(plus(l[q],l[f?q-1:1],-1)),ring=l[q],o=rows[q].map((v,m)=>b.v(j,[b.P[v*3],b.P[v*3+1],b.P[v*3+2]],e0,stuff,[m,0,.1],tone,1,k)),c=b.v(j,ring,e0,stuff,[0,0,1],tone,1,k);for(let m=0;m<n;m++){const e=(m+1)%n;f?b.f(o[m],o[e],c):b.f(o[e],o[m],c);}}};
  // A block w x h x d (x, y, z of the frame), its patterns one unit to one.
  const block=(b,j,c,x,y,z,w,h,d,stuff,tone,k,open=1)=>{for(const [n,u,v,a,e,o] of [[z,x,y,w,h,d],[neg(z),neg(x),y,w,h,d],[x,neg(z),y,d,h,w],[neg(x),z,y,d,h,w],[y,x,neg(z),w,d,h],[neg(y),x,z,w,d,h]]){const m=plus(c,n,o/2),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,l])=>b.v(j,plus(plus(m,u,i*a/2),v,l*e/2),n,stuff,[i*a/2,l*e/2,0],tone,open,k)),t=b.v(j,m,n,stuff,[0,0,min(a,e)/2],tone,open,k);for(let i=0;i<4;i++)b.f(q[i],q[(i+1)%4],t);}};
  const onRock=(part,a,y,o)=>{const r=skin(part,a,y)+o;return [r*sin(a*D),y,r*cos(a*D)];};
  // Pins that once held a plate: a foot ring, a stump; some are bent. Here one can stand.
  const pin=(b,part,a,y,{r=1.9,long=9,bend=0,stuff=EDGE}={})=>{const j=index(part),n=DIR(a),t=[n[2],0,-n[0]],c=onRock(part,a,y,-1),k=sky(part,a,y),tone=rnd();knob(b,j,c,t,UP3,n,r*2.1,2.6,8,stuff,tone,k,rnd(0,6),-3);pipe(b,j,[0,.35,.7,1].map(q=>plus(plus(plus(c,n,long*q),UP3,-bend*q*q*4),t,bend*q*q*2)),()=>r,7,stuff,tone,k,q=>q>.9?.1:2);};
  // The enemy's bolt, stuck in a plate.
  const bolt=(b,part,a,y,to,long,r=3.4)=>{const j=index(part),n=DIR(a),t=[n[2],0,-n[0]],d=unit(plus(plus(n.map(v=>v*to[2]),t,to[0]),UP3,to[1])),c=onRock(part,a,y,-3),k=min(1,sky(part,a,y)+.15),tone=rnd(),q=[0,.10,.12,.5,.52,.58,.60,.84,.86,.93,1];pipe(b,j,q.map(s=>plus(c,d,s*long)),s=>r*(s<.11?.8:s>.51&&s<.59?1.25:s>.85?(s>.95?.55:1.15):1),12,ENEMY,tone,k,()=>3);
    const x=unit(cross(d,UP3)),z=cross(d,x);for(let i=0;i<4;i++){const e=i*TAU/4+.5,o=plus(x.map(v=>v*cos(e)),z,sin(e)),h=i===1?.35:1,at=(s,m)=>plus(plus(c,d,s*long),o,r*m),g=[at(.70,.9),at(.76,1+1.5*h),at(.92,1+1.6*h),at(.90,.9)],m=cross(d,o);for(const f of [1,-1]){const w=g.map(p=>b.v(j,plus(p,m,f*.35),m.map(v=>v*f),ENEMY,[1,1,.6],tone,1,k));b.f(w[0],w[1],w[2]);b.f(w[0],w[2],w[3]);}}};
  const crest=(s,u)=>{if(abs(u)>s.p.W)return null;for(let v=s.p.H;v>-s.p.H;v-=1.2)if(edge(s.p,u,v,true)<-.3)return v;return null;};   // where its upper edge is
  // Moss that has grown over the upper edge and creeps down: a soft skin with a ragged hem.
  const moss=(b,s,u0,u1,deep)=>{const n=ceil((u1-u0)/2.2),tone=rnd(),q=rnd(0,90);let last=null;for(let i=0;i<=n;i++){const u=mix(u0,u1,i/n),v0=crest(s,u),e=min(i,n-i)/n*5;if(v0===null||last&&abs(v0-last.v)>9){last=null;continue;}const l=deep*min(1,e)*(.25+1.5*max(0,A0.wave(u/7,q|0)+.45)),row=[];
      for(let k=0;k<6;k++){const v=v0+1-(l+1)*max(0,k-1)/4,c=s.S(u,v,s.off+(k?.5+1.5*sin(min(1,k/3.2)*PI)*min(1,e):-5)),m=s.normal(u,min(v,v0-1));row.push(b.v(s.j,c,unit(plus(m,UP3,k<2?1.6:.35)),MOSS,[u,v,1-max(0,k-1)/4],tone,1,s.sky(u,v)));}
      if(last)for(let k=1;k<6;k++){b.f(last.row[k-1],last.row[k],row[k-1]);b.f(row[k-1],last.row[k],row[k]);}last={row,v:v0};}};
  // Vines over the upper edge of a plate, between u0 and u1: ribbons down its outer side, then free.
  const vines=(b,s,u0,u1,n,long)=>{for(let i=0;i<n;i++){const u=mix(u0,u1,rnd()),v0=crest(s,u),l=long*rnd(.35,1)*(.5+.5*sin((i+.5)/n*PI)),w=rnd(.7,1.7),tone=rnd(),m=max(4,ceil(l/5)),q=rnd(0,6),rows=[];if(v0===null)continue;let r=0;
      for(let k=0;k<=m;k++){const v=v0+1.2-l*k/m,x=u+sin(k*.8+q)*1.4*k/m,a=s.ang(x,v),y=s.high(x,v),g=s.S(x,min(v,v0),s.off+.8),h=hypot(g[0],g[2]),n=DIR(a),t=[n[2],0,-n[0]];r=k===0?h-3:edge(s.p,x,v,true)<.4||k===1?h:max(r-.15,skin(s.p.part,a,y)+3.5);const z=w*(1-.55*k/m),c=[r*n[0],y,r*n[2]],e=sky(s.p.part,a,y);rows.push([-1,1].map(f=>b.v(s.j,plus(c,t,f*z),unit(plus(n,UP3,.25)),LEAF,[f*z,l*k/m,1-k/m],tone,1,e)));}
      for(let k=1;k<rows.length;k++){const [a,c]=rows[k-1],[d,e]=rows[k];b.f(a,d,c);b.f(c,d,e);}}};
  // Roots that came down over a plate, looking for a gap.
  const roots=(b,s,u,n,long)=>{for(let i=0;i<n;i++){let x=u+rnd(-4,4),y=(crest(s,u)??s.p.H)+2,d=rnd(-.5,.5);const h0=y-2;const pts=[],m=ceil(long*rnd(.5,1)/3.2);for(let k=0;k<=m;k++){if(edge(s.p,x,min(y,h0-1),true)>.3&&k>1)break;pts.push(s.S(x,min(y,h0+3),s.off+(k?.25:-3)+.5*sin(k*1.7+i)));d=d*.8+rnd(-.35,.35);x+=d*3.2;y-=3.2*(1-abs(d)*.4);}const r=rnd(.45,1.15);if(pts.length>3)pipe(b,s.j,pts,q=>r*(1-.75*q),5,BARK,rnd(),.7);}};
  // Places along a line.
  const every=(l,step)=>{const out=[];let left=step/2;for(let i=1;i<l.length;i++){const [a,c]=[l[i-1],l[i]],d=hypot(c[0]-a[0],c[1]-a[1]);let s=left;while(s<d){out.push([mix(a[0],c[0],s/d),mix(a[1],c[1],s/d)]);s+=step;}left=s-d;}return out;};
  // How a plate is bent: where it hangs, away from him; round each shot, inwards.
  const bent=p=>(u,v)=>{let l=0;for(const [x,y,r] of p.holes){const q=max(0,hypot(u-x,v-y)-r);if(q<9)l-=3.2*Math.exp(-q/2);}if(p.lean){const [x,y,a,c,k]=p.lean;l+=max(0,(u-x)*a+(v-y)*c)*k;}return l;};
  // Where the legs pass each other there is little room: a plate lies closer there.
  const inner=(p,a=p.am)=>p.side?ease(80,40,abs(((a-p.side)%360+540)%360-180)):0,small=p=>/arm|fore/.test(p.part);

  const BOLTS=[['shinL',14,-166,[.25,.35,.9],48],['shinL',100,-146,[.2,.3,.9],56,3.8],['shinL',352,-140,[-.4,.45,.8],38,2.8],['shinR',236,-86,[.3,.35,.9],50],['thighL',352,-182,[-.2,.5,.85],40,2.8],['thighR',196,-168,[.2,.3,.9],50],['armR',300,-84,[.3,.4,.85],34,2.4]];

  // A slab: a wall of black stone. Eight faces round a limb, flat and leaning in, each up to the middle of its corners.
  const slab=(b,p)=>{const F=8,cs=(a,k)=>cos((a-k*360/F)*D);seed=p.id*271+3;const m=small(p),far=(k,y)=>{let d=0;for(let i=-30;i<=30;i+=5)d=max(d,skin(p.part,k*360/F+i,y)*cos(i*D));return d;},
      W=Array.from({length:F},(_,k)=>{const q=[0,.25,.5,.75,1].map(t=>far(k,mix(p.y0,p.y1,t)));return q.map((d,i)=>max(d,((q[i-1]??d)+(q[i+1]??d))/2));}),wall=(k,t)=>{const x=max(0,min(3.999,t*4)),i=floor(x);return mix(W[k][i],W[k][i+1],x-i);},   // how far each face is from the middle, from its foot to its top
      near=(a,y)=>{let r=1e9,f=0;const t=max(-.2,min(1.2,(y-p.y0)/(p.y1-p.y0)));for(let k=0;k<F;k++){const c=cs(a,k);if(c<.5)continue;const v=(wall(k,t)-2.2*(t-.5))/c;if(v<r){r=v;f=k;}}return [r,f];},
      s=sheet(b,place(p,{R:(a,y)=>near(a,y)[0]-1.6*inner(p,a),off:m?6.5:9,lift:bent(p),flat:a=>{let n=[0,0,0];const f=near(a,p.ym)[1];for(const k of [f,(f+1)%F,(f+F-1)%F])if(near(a,p.ym)[0]*cs(a,k)>wall(k,.5)-.3)n=plus(n,DIR(k*360/F));return unit(plus(n,UP3,.05));}}),{thick:m?5:8,stuff:SLATE,res:3,zero:p.sign}),
      h=p.H,w=p.W,q=m?.65:1,cutAt=k=>max(p.cut[k>0?1:0],2),ends=[-w,w,...p.steps.flatMap(([a,c])=>[a*w,c*w])].filter(x=>abs(x)<=w).sort((a,c)=>a-c),edge1=(l,wide,high)=>{bar(b,s,l,wide*q,high*q,EDGE,{tone:s.tone});heads(b,s,every(l,m?6.5:9.4),m?.8:1.3,m?.8:1.1,BRONZE,{o:high*q-.1});};
    // Its edges, in one piece round it; bands over its corners; battlements.
    const foot=[];for(const k of [-1,1])foot.push(...(k<0?[[-w+2,-h+cutAt(-1)+1],[-w+cutAt(-1)+1,-h+2.3*q]]:[[w-cutAt(1)-1,-h+2.3*q],[w-2,-h+cutAt(1)+1]]));edge1(foot,5,2.6);for(const k of [-1,1]){const c=p.cut[k>0?3:2];edge1([[k*(w-2.2*q),-h+cutAt(k)],[k*(w-2.2*q),hi(p,k*(w-2))-max(c,1)]],4.4,2.2);}
    const stand=(u,v,wide,high,deep,stuff,o=0,tone=s.tone,top=hi(p,u))=>{const n=s.normal(u,min(v,top-.5)),x=unit(cross(UP3,n));block(b,s.j,plus(s.S(u,min(v,top),s.off-deep/2+o),UP3,max(0,v-top)),x,cross(n,x),n,wide,high,deep,stuff,tone,s.sky(u,min(v,top)));};
    for(let i=1;i<ends.length;i++){const a=ends[i-1]+(i===1?p.cut[2]:0),c=ends[i]-(i===ends.length-1?p.cut[3]:0);if(c-a<4)continue;const t=hi(p,(a+c)/2),n=max(1,round((c-a)/(m?6.5:8.4))),st=(c-a)/n;edge1([[a,t-1.6*q],[c,t-1.6*q]],3.4,2);
      if(p.crown)for(let k=0;k<n;k++){const u=a+(k+.5)*st;if(edge(p,u,t-1.5,true)>-1||rnd()<.14)continue;const hh=(m?3.2:4.8)*(rnd()<.2?rnd(.35,.7):1);stand(u,t+hh/2-.2,st*.58,hh,m?3:4.6,SLATE);if(hh>(m?3:4.7))stand(u,t+hh,st*.64,.8,m?3.4:5.2,EDGE);}}
    for(let k=0;k<F;k++){const x=(((k+.5)*360/F-p.am)%360+540)%360-180,u=x*D*p.Rm;if(abs(u)<w-8)bar(b,s,[[u,-h+4],[u,hi(p,u)-3]],m?2.4:3.6,m?1:1.5,EDGE,{tone:s.tone});}
    if(!m){moss(b,s,-w*.95,-w*rnd(.1,.5),rnd(7,13));moss(b,s,w*rnd(-.1,.2),w*.8,rnd(7,12));vines(b,s,-w*.85,-w*.85+w*rnd(.4,.9),12,42);vines(b,s,w*.1,w*.8,10,32);for(let i=0;i<2;i++)roots(b,s,rnd(-.75,.75)*w,5,64);}else moss(b,s,-w*.6,w*.3,5);};

  // Scales: each a plate of iron hung on a rail, the upper row over the lower. The rows run with the upper and the lower edge of the whole; under a slab (walls) there are none.
  const cloth=function*(b,p,walls){seed=p.id*199+11;const m=small(p),s=place(p,{R:(a,y)=>skin(p.part,a,y)+bulge(p.part,a,y)*.8*(1-.7*inner(p,a))-inner(p,a),off:p.turn?4:0,lift:bent(p)}),o=1-inner(p)*.4,w=m?9.5:12.5,step=m?6.8:8.8,long=step*1.62,rows=ceil(2*p.H/step),n=ceil(2*p.W/w),dw=2*p.W/n,row=(u,r)=>{const k=r/rows;return p.H-r*step+bow(p.top,u/p.W)*(1-k)+bow(p.low,u/p.W)*k;},
      whole={...p,torn:[],bites:[],holes:[],gone:[],keep:[]},hid=(u,v)=>walls.some(q=>{const e=local(q,s.ang(u,v),s.high(u,v));return edge(q,e[0],e[1],false)<-11;});b.covers.push({p,R:s.R,top:()=>p.turn?0:1.2,out:()=>6});
    for(let r=0;r<rows;r++){yield;for(let i=-1;i<=n;i++){const u=-p.W+(i+.5+(r%2)*.5)*dw,v=row(u,r),v1=v-step*.6;if(abs(u)>p.W+1)continue;const x=max(-p.W,min(p.W,u)),y=max(-p.H+.1,v1);if(hid(x,y))continue;
        const luck=rnd();if(edge(p,x,y,true)>-.5||luck<.035){   // gone: its pin is left
          if(r&&edge(whole,x,y,false)<-2&&!(i%2)&&edge({...whole,keep:p.keep},x,v-1,false)<-2){const N=s.normal(x,v-1),t=unit(cross(UP3,N));knob(b,s.j,s.S(x,v-1,1.1),t,cross(N,t),N,1.1,2.4,5,BRONZE,rnd(),s.sky(x,v-1));}continue;}
        // No two alike: some have slipped down, some hang on one pin, some are bent.
        const slid=luck<.075?rnd(1.8,5.5):0,hangs=luck>.075&&luck<.105,curl=luck>.105&&luck<.175?rnd(2.5,7):0,sd=rnd()<.5?1:-1,turn=hangs?sd*rnd(.35,.75):slid?rnd(-.20,.20):rnd(-.055,.055),tip=(hangs||slid?rnd(1.5,4):0)+rnd(2.3,4.1)*o,tone=rnd(),c=s.normal(u,v1),t=unit(cross(UP3,c)),up=cross(c,t),k=s.sky(u,v1),hw=dw*rnd(.50,.555),L=long*rnd(.90,1.08),id=[];
        const at=(x,z,e=0)=>{const y=z*L,a=x*hw*(z>.88?1-(z-.88)*2.1:1);return s.S(u+(a*cos(turn)+y*sin(turn)),v+2-slid-y*cos(turn)+a*sin(turn),s.off+.9*o+tip*z+(1-x*x)*.8+(abs(x)<.01?.75:0)+curl*max(0,z*1.2+x*sd*.6-.75)**1.6-e);};
        for(const z of [0,.35,.66,.88,1])id.push([-1,-.5,0,.5,1].map(x=>b.v(s.j,at(x,z),unit(plus(plus(c,t,x*.20+(x===0?0:x>0?.16:-.16)),up,.16+tip*.02)),IRON,[x*hw,-z*L,min((1-abs(x))*hw,(1-z)*L)+.05],tone,z<.3?.35:1,k)));
        for(let q=1;q<5;q++)for(let e=1;e<5;e++){const [a,d,f,g]=[id[q-1][e-1],id[q-1][e],id[q][e-1],id[q][e]];b.f(a,f,d);b.f(d,f,g);}
        const line=[[-1,.35],[-1,.66],[-1,.88],[-1,1],[-.5,1],[0,1],[.5,1],[1,1],[1,.88],[1,.66],[1,.35]];for(let q=1;q<line.length;q++){const [a,d]=[line[q-1],line[q]],P=[at(...a),at(...d),at(...a,1.5),at(...d,1.5)],f=unit(cross(plus(P[2],P[0],-1),plus(P[1],P[0],-1))),g=P.map((x,i)=>b.v(s.j,x,f,IRON,[0,-9,i<2?.05:.8],tone,1,k));b.f(g[0],g[2],g[1]);b.f(g[1],g[2],g[3]);}}
      // The rails, seen where the scales are gone.
      if(r){const l=[];for(let i=0;i<=24;i++){const u=mix(-p.W+2,p.W-2,i/24);l.push([u,row(u,r)-1]);}bar(b,{...s,p:whole},l,1.8,1.5,BRONZE,{o:-.4,gap:1,step:9});}}
    if(!m){const W=p.W,n=max(1,round(W/36));for(let i=-n;i<n;i++)if(rnd()<.75)moss(b,s,W*(i/n+.02),W*(i+rnd(.5,.95))/n,rnd(5,11));for(let i=0;i<n;i++){const u=rnd(-.9,.7)*W;vines(b,s,u,u+26,11,40);roots(b,s,rnd(-.85,.85)*W,4,56);}}else moss(b,s,-p.W*.7,p.W*.2,5);};

  const KINDS={*M(b){const all=A0.plates;for(const p of all){yield;if(p.wall)slab(b,p);else yield* cloth(b,p,all.filter(q=>q.wall&&q.part===p.part));}yield;for(const l of A0.pins)pin(b,...l);for(const l of BOLTS)bolt(b,...l);}};

  // ==================== 3. how it looks ====================
  const own={heat:{value:1},fire:{value:new THREE.Vector3(1,.36,.055)}},uniforms={...body.uniforms,...own,joints:{value:[...body.joints,body.joints[PELVIS]]},home:{value:[...body.uniforms.home.value,body.uniforms.home.value[PELVIS]]}};if(!uniforms.lamps)uniforms.lamps={value:.45};
  const VERT=`attribute vec4 info,plate,lamp;uniform mat4 joints[${J+1}],turned;uniform vec3 home[${J+1}];varying vec3 vW,vN,vL,vP;varying vec4 vI,vT,vLamp;varying mat3 vJ;
    void main(){int j=int(info.x+.5);mat4 M=turned*joints[j];vJ=mat3(joints[j]);vP=position+home[j];vI=info;vT=plate;vLamp=lamp;vec4 w=M*vec4(position,1.);vL=normal;vN=mat3(M)*normal;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const GLSL=`uniform float heat;uniform vec3 fire;varying vec4 vT;vec3 shine,tint;float gloss,sunny;   // sunny: how much sun comes here (its shadow is looked up once only)
    float thin(float d,float w){float f=max(fwidth(d),1e-4);return (1.-smoothstep(w-f*.5,w+f*.7,d))*min(1.,w/f+.1);}
    float hash1(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.7)))*43758.5);}
    // One sign of his people, as on his core: how far to its nearest line.
    float carved(vec2 p,float k){vec3 h=fract(k*vec3(.3719,.6173,.8431)+vec3(.1,.5,.2));float d=length(p-vec2(.30,(h.y-.5)*.6))-.03;
      if(h.x>.35)d=min(d,abs(length(p-vec2(0.,h.y>.5?.12:-.12))-.20));if(h.y>.3)d=min(d,max(abs(p.x-(h.z-.5)*.3),abs(p.y)-.40));if(h.z>.4)d=min(d,max(abs(p.y+(h.x-.5)*.6),abs(p.x)-.28));if(h.x<.5)d=min(d,max(abs(p.x+p.y*.8)*.78,abs(p.y)-.36));return d;}
    void headSkin(inout vec3 col,inout vec3 nl,vec3 n,inout float open){
      shine=vec3(0.);gloss=0.;tint=vec3(.6);int s=int(vT.x+.5);float u=vT.y,v=vT.z,e=vT.w,id=vI.z;
      const mat3 T=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);vec4 e0=grain(vP/3.3+1.),e1=grain(T*vP/.47+4.),e2=grain(vP.zxy/.14+7.);vec3 at=T*vP+e0.xyz*.9;vec4 b=grain(at/22.+2.),c=grain(at/5.),d=grain(at/1.4),run=grain(vP*vec3(1./5.,1./80.,1./5.)+3.);float fray=(e1.a-.5)*.34+(e2.a-.5)*.22,px=fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z),afar=smoothstep(.7,3.,px);   // afar: seen from the hill, through all that air: more light and dark between metal, stone and rock
      if(s==${LEAF}){vec4 q=grain(vec3(u*1.5+id*40.,v*.55,id*9.)),g=grain(vec3(u*3.1+id*40.,v*1.7,id*5.));if(q.a*.6+g.a*.4<.36+.12*abs(u)+.16*(1.-e))discard;col=mix(vec3(.028,.055,.017),vec3(.105,.140,.040),clamp(q.a*.8+g.a*.5-.25,0.,1.));nl=normalize(n+vec3(q.x,q.y+.2,q.z)*.8);return;}
      if(s==${MOSS}){vec4 q=grain(vec3(u*.9+id*40.,v*.5,id*9.)),g=grain(vP/.8+3.);if(q.a*.55+g.a*.45<.62-.80*e)discard;col=mix(vec3(.058,.090,.024),vec3(.030,.054,.019),smoothstep(.40,.62,g.a*.6+c.a*.4))*(.65+.8*e1.a);nl=normalize(n-g.xyz*.35-e1.xyz*.4);return;}
      if(s==${BARK}){float g=grain(vec3(u/1.1,v/7.,3.)).a;col=mix(vec3(.050,.038,.027),vec3(.150,.120,.090),g)*(.7+.6*d.a);nl=normalize(n-d.xyz*.25);col=mix(col,vec3(.07,.10,.03),smoothstep(.2,.8,n.y)*.6);return;}
      if(s==${ENEMY}){float rust=smoothstep(.52,.70,grain(vec3(u/2.2,v/30.,5.)).a*.6+b.a*.4);col=mix(vec3(.27,.275,.26),vec3(.45,.44,.39),smoothstep(.3,.7,c.a*.6+d.a*.4));col=mix(col,vec3(.20,.105,.05),rust*.75);col*=.75+.5*e1.a;col*=1.-.7*thin(abs(fract(v/17.)-.5)*17.,.30);nl=normalize(n-(c.xyz*.10+e0.xyz*.10+e1.xyz*.10));gloss=.35*(1.-rust);float g=smoothstep(.55,.72,b.a*.5+c.a*.5+.30*max(0.,n.y)+fray*.4);col=mix(col,vec3(.080,.105,.035),g*.9);gloss*=1.-g;return;}
      float side=smoothstep(.75,.3,abs(n.y)),green=smoothstep(.47,.63,run.a*.55+b.a*.35+.1*id+fray*.5)*mix(.4,1.,side),worn=smoothstep(1.5,.2,e+1.6*(c.a-.45)+1.2*(e1.a-.5)),grow=smoothstep(.66,.80,b.a*.40+c.a*.50+fray*.8+.34*max(0.,n.y)+.16*smoothstep(4.,.5,e)+.02);
      if(s==${SLATE}){   // black stone, once polished: courses of blocks, chipped; signs with metal in them; here and there a slit where a light still burns
        float row=floor(v/4.4+id*5.),x=u/9.+.5*mod(row,2.)+.21*sin(row*7.),sx=(.5-abs(fract(x)-.5))*9.,sy=(.5-abs(fract(v/4.4+id*5.)-.5))*4.4,j=min(sx,sy)+.5*(d.a-.5)+.3*(e1.a-.5),mine=hash1(vec3(floor(x),row,floor(id*97.))),seam=thin(j,.17);
        float chip=max(smoothstep(.62,.70,c.a*.5+d.a*.25+b.a*.25+.10*smoothstep(1.6,.2,j)),worn*.6);
        col=mix(vec3(.026,.030,.034),vec3(.072,.079,.086),clamp(mine*.55+.55*(c.a*.5+b.a*.5)-.05,0.,1.))*(.75+.5*e1.a);col=mix(col,vec3(.135,.132,.122)*(.7+.6*e2.a),chip*.55);float lime=smoothstep(.60,.78,run.a*.8+c.a*.2+fray*.3)*side;col=mix(col,vec3(.17,.175,.165)*(.7+.6*e1.a),lime*.42);col*=1.-.75*seam;
        gloss=.62*(1.-.8*chip)*(1.-seam)*(1.-.6*lime);tint=vec3(.42,.46,.52);nl=normalize(n-(c.xyz*.05+e0.xyz*.05+e1.xyz*(.06+.14*chip)+e2.xyz*(.05+.12*chip))-T[0]*(mine-.5)*.05);
        if(e>4.5&&abs(v)<10.){float f=floor(u/9.+.5);vec2 g=vec2(u-f*9.,v)/9.;float l=abs(g.y)<.55?carved(g*vec2(1.,-1.),f*7.+floor(id*53.))*9.:9.;l=min(l,abs(abs(v)-6.6)-.22);l=min(l,max(abs(abs(v)-8.6)-.7,abs(fract(u/2.4)-.5)*2.4-.5));float cut=smoothstep(.62,.30,l+.5*(d.a-.5)),gold=cut*smoothstep(.38,.54,b.a*.5+c.a*.5);col=mix(col,vec3(.010),cut*.9);col=mix(col,mix(vec3(.20,.125,.050),vec3(.44,.29,.12),d.a),gold);gloss=mix(gloss,.95,gold);tint=mix(tint,vec3(.95,.66,.36),gold);}
        if(e>6.5&&abs(v)>12.){vec2 g=vec2(fract(u/9.)-.5,fract(v/13.2)-.5)*vec2(9.,13.2);float on=hash1(vec3(floor(u/9.),floor(v/13.2),floor(id*31.))),far=max(1.,px*.55),q=max(abs(g.x)-.5*far,abs(g.y)-1.7*max(1.,px*.2));if(on>.45){float f=smoothstep(.5,-.1,q);col=mix(col,vec3(.006),smoothstep(1.1,.4,q));gloss*=1.-f;if(on>.70)shine=fire*vec3(1.,.95,.9)*heat*f*(.55+.8*d.a)/pow(far,1.2);}}
        col*=1.-.35*afar;}
      else if(s==${IRON}||s==${EDGE}){   // iron: pale where the wind rubs it, brown where water stands
        float own=s==${IRON}?1.:0.,rust=smoothstep(.53,.71,b.a*.50+run.a*.15+c.a*.15+.20*id+fray*.6+.08*smoothstep(-6.,-14.,v));col=mix(vec3(.070,.082,.096),vec3(.190,.212,.236),clamp(id*.8+.5*(c.a-.4),0.,1.))*(.72+.56*e1.a);col=mix(col,mix(vec3(.070,.032,.015),vec3(.175,.080,.034),d.a),rust*.62);float rivet=own*(1.-smoothstep(.42,.62,length(vec2(abs(u)-3.4,v+7.2))))*(1.-smoothstep(.4,1.2,px));worn=smoothstep(.9,.1,e+1.1*(c.a-.42)+.8*(e1.a-.5));col=mix(col,vec3(.40,.41,.40)*mix(.62,1.,own),worn*mix(.42,.7,own));col=mix(col,vec3(.40,.26,.11),rivet*.8);col*=1.-.5*own*(1.-smoothstep(.0,.35,abs(length(vec2(abs(u)-3.4,v+7.2))-.85)))*(1.-smoothstep(.3,.8,px));col*=mix(.66+.80*afar,mix(.45,1.,smoothstep(-2.,-8.,v))*(1.+.20*afar),own);
        nl=normalize(n-(c.xyz*.10+e0.xyz*.08+e1.xyz*.12+e2.xyz*.08));gloss=(1.-.8*rust)*mix(.60,.72,own);tint=vec3(.60,.66,.74);grow*=.62;
        if(own<.5){float j=(.5-abs(fract(u/10.5+id)-.5))*10.5,seam=thin(j,.13),dot1=(1.-smoothstep(.20,.32,length(vec2(j-.8,mod(e,.9)-.45))))*(1.-smoothstep(.2,.6,px));col*=(1.-.7*seam)*(.80+.4*hash1(vec3(floor(u/10.5+id),id,1.)));col=mix(col,col*1.7,dot1);gloss*=1.-seam;}}   // (the edges of the slabs: beaten together from pieces)
      else{   // bronze: rivets, rails
        col=mix(vec3(.034,.024,.014),vec3(.120,.074,.034),smoothstep(.3,.7,c.a*.6+d.a*.4))*(.75+.5*e1.a);col=mix(col,vec3(.055,.110,.090)*(.7+.6*e1.a),green*.7);col=mix(col*1.2,vec3(.30,.185,.080)*(.5+.9*e1.a),.4*(1.-green));col=mix(col,vec3(.38,.245,.105)*(.6+.8*e2.a),smoothstep(.55,.0,e+1.2*(c.a-.42)+.8*(e1.a-.5))*.8);col*=.74;nl=normalize(n-(c.xyz*.10+e0.xyz*.09+e1.xyz*.16));gloss=(1.-.7*green)*.7;tint=vec3(.95,.64,.34);}
      vec3 moss=mix(vec3(.062,.092,.027),vec3(.030,.054,.019),smoothstep(.42,.60,e1.a*.6+d.a*.4))*(.7+.7*e2.a);col=mix(col,moss,grow);gloss*=1.-grow;shine*=1.-grow;nl=normalize(mix(nl,normalize(n-e1.xyz*.3-e2.xyz*.3),grow));
    }
    void headLight(inout vec3 seen,inout vec3 shines,vec3 col,vec3 N,float sky){
      if(gloss>.02){vec3 V=normalize(cameraPosition-vW),R=reflect(-V,N);float f=pow(1.-max(0.,dot(N,V)),5.),up=smoothstep(-.35,.55,R.y),sp=max(0.,dot(R,sun));seen+=gloss*(mix(vec3(.13,.12,.08)*day,skyCol*mix(1.5,.75,up),up)*mix(tint*.30,vec3(.7),f)*sky*.75+tint*sunCol*sunny*(.055*pow(sp,5.)+.42*pow(sp,28.)));}
      shines+=shine;}\n`;
  // The light is his rock's own (giant.js, and the night's in it); what comes before it there, the look of rock, is left out here.
  const src=body.mesh.material.fragmentShader.replace(`uniform mat4 joints[${J}],turned;`,'uniform mat4 turned;varying mat3 vJ;').replace('mat3(joints[int(vI.x+.5)])','vJ'),A=src.indexOf('void main(){'),B=src.indexOf('#ifdef HEAD   // HEAD: metal');
  const mat=new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,defines:{LAMPS:1},vertexShader:VERT,fragmentShader:'#define HEAD\n'+src.slice(0,A)+GLSL+'void main(){vec3 q=vP,n=normalize(vL),nl=n,col=vec3(.1);float open=vI.y,tone=.5,crack=0.;vec4 c=grain(q/7.+5.);sunny=sunlight(vW,normalize(vN));\n'+src.slice(B).replace('sunlight(vW,normalize(vN))','sunny')});
  const none=new THREE.BufferGeometry();for(const [n,k] of [['position',3],['normal',3],['info',4],['plate',4],['lamp',4]])none.setAttribute(n,new THREE.BufferAttribute(new Float32Array(3*k),k));none.setIndex([0,1,2]);
  const mesh=new THREE.Mesh(none,mat),shade=new THREE.Mesh(none,new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,vertexShader:VERT,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}));mesh.frustumCulled=shade.frustumCulled=false;mesh.renderOrder=-2;body.group.add(mesh);   // (first: the rock under it is then not painted at all)

  // ==================== 4. from one design to another ====================
  const wood=body.group.children.find(c=>{const a=c.geometry&&c.geometry.attributes;return a&&a.spot&&a.up&&!a.aim;}),SP=wood&&wood.geometry.attributes.spot,UP=wood&&wood.geometry.attributes.up,ready={};let now=null,run=null,lights=null;
  const build=function*(id){sort();const b=maker();yield* KINDS[id](b);yield;
    // His rock under a plate: pressed below it (or, where it was hollow, drawn up to it, so that no sky shows between them), and dark. In the shadow under a lower edge it is darker, too; else everything stays.
    const at=[],put=[],by={};for(const c of b.covers)(by[c.p.part]=by[c.p.part]||[]).push(c);
    const under=(l,x,y,z,far)=>{const a=atan2(x,z)/D;let best=null,low=1e9;under.dim=1;for(const c of l){const p=c.p;if(y<p.y0-p.pad-12||y>p.y1+p.pad+8)continue;const [u,v]=local(p,a,y);if(abs(u)>p.W+4||v>p.H+4||v<-p.H-14)continue;const e=edge(p,u,v,false);if(e<far){const h=c.R(a,y)+c.top(u,v);if(h<low){low=h;best=[c,u,v,e,a,h];}}else if(v<0&&abs(u)<p.W&&e<11)under.dim=min(under.dim,mix(.3,1,ease(0,11,e-1)));}return best;};
    for(const n in by){let c0=0;for(const i of pointsOf[partOf(n)]){if(c0++%60000===0)yield;const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],f=under(by[n],x,y,z,-.4);if(!f){if(under.dim<1){at.push(i);put.push(x,z,inf[i*4+1]*under.dim);}continue;}
      const [c,u,v,e,,h]=f,r=hypot(x,z),l=h-1.6,k=max(min(r,l),l-2.5-11*(1-ease(0,6,-e)))/r;at.push(i);put.push(x*k,z*k,min(inf[i*4+1],c.p.holes.length&&edge(c.p,u,v,true)>=0?.45:mix(.5,.03,ease(0,4,-e))));}}
    const was=new Float32Array(at.length*3);at.forEach((i,k)=>{was[k*3]=pos[i*3];was[k*3+1]=pos[i*3+2];was[k*3+2]=inf[i*4+1];});yield;
    const gone=[];if(wood)for(let i=0,S=SP.array;i<S.length;i+=4){const n=PARTS[S[i+3]];if(by[n]&&under(by[n],S[i],S[i+1],S[i+2],.6))gone.push(i+1,UP.array[i+1]);}
    // Where nothing may stand (more-trees.js asks). What hangs before a plate stays (-.5: along something that hangs).
    const clear=Object.keys(by).map(n=>({part:partOf(n),has:(p,far=0)=>{const f=under(by[n],p[0],p[1],p[2],max(-.4,far));return !!f&&(far!==-.5||hypot(p[0],p[2])<f[0].R(f[4],p[1])+f[0].out(f[1],f[2])+.4);}}));
    const g=new THREE.BufferGeometry();for(const [n,a,k] of [['position',b.P,3],['normal',b.N,3],['info',b.I,4],['plate',b.T,4]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));g.setAttribute('lamp',new THREE.BufferAttribute(new Uint8Array(b.P.length/3*4),4,true));g.setIndex(new THREE.BufferAttribute(new Uint32Array(b.X),1));
    return {g,at,put,was,gone,clear,triangles:b.X.length/3};};
  // The light of his machines' lamps on it, laid on as tech.js does it on his rock.
  const shine=()=>{lights=tech?tech.lights:[];if(!now)return;const {position:{array:P},normal:{array:N},info:{array:I},lamp}=now.g.attributes,out=lamp.array,L=lights.map(([p,q,c,k,far])=>({q:plus(q,HOME[partOf(p)]),c:c.map(v=>v*k),far}));out.fill(0);
    for(let i=0,n=P.length/3;i<n;i++){const h=HOME[I[i*4]===J?PELVIS:I[i*4]],p=[P[i*3]+h[0],P[i*3+1]+h[1],P[i*3+2]+h[2]];let R=0,G=0,B=0;for(const l of L){const x=l.q[0]-p[0],y=l.q[1]-p[1],z=l.q[2]-p[2],d2=x*x+y*y+z*z;if(d2>l.far*l.far)continue;const d=sqrt(d2)||1,f=(1-d/l.far)**2/(1+d2/(l.far*l.far*.25))*(.22+.78*max(0,(x*N[i*3]+y*N[i*3+1]+z*N[i*3+2])/d));R+=l.c[0]*f;G+=l.c[1]*f;B+=l.c[2]*f;}if(R>0){out[i*4]=min(255,R*127);out[i*4+1]=min(255,G*127);out[i*4+2]=min(255,B*127);}}lamp.needsUpdate=true;};
  // Where nothing grows: what his machines leave free (tech.js) and what his armour leaves free, together.
  const plants=body.plants,free=plants&&plants.free;let machines=plants&&plants.stats&&plants.stats.clear||null;if(free)plants.free=l=>{machines=l||[];free([...machines,...now?now.clear:[]]);};
  const wear=(k,on)=>{k.at.forEach((i,n)=>{const l=on?k.put:k.was;pos[i*3]=l[n*3];pos[i*3+2]=l[n*3+1];inf[i*4+1]=l[n*3+2];});for(let n=0;n<k.gone.length;n+=2)UP.array[k.gone[n]]=on?-1:k.gone[n+1];};
  const choose=id=>{if(!KINDS[id])id='-';if(now)wear(now,false);now=null;if(id!=='-'){for(const r=run&&run.id===id?run.it:build(id);!ready[id];){if(typeof giantLight!=='undefined')giantLight.tick();/* LIGHT */const s=r.next();if(s.done)ready[id]=s.value;}now=ready[id];wear(now,true);}
    run=null;RA.position.needsUpdate=RA.info.needsUpdate=true;if(UP)UP.needsUpdate=true;if(free&&(now||machines))machines||!tech?plants.free(machines):tech.kind(tech.id);/* (then tech.js tells what its machines leave free) */mesh.geometry=shade.geometry=now?now.g:none;mesh.visible=shade.visible=!!now;api.id=id;api.triangles=now?now.triangles:0;api.plates=now?A0.plates:[];shine();};
  const api={id:'-',mesh,shade,uniforms:own,triangles:0,plates:[],at:(part,p)=>now?A0.at(part,p):null,kind:choose,ask(id){if(id==='-'||ready[id]||!KINDS[id])choose(id);else{if(now)choose('-');run={id,it:build(id)};}},   // (his rock is bare while the next one is made)
    work(ms=5){if(!run){if(tech&&lights!==tech.lights)shine();return false;}const end=performance.now()+max(ms,10),id=run.id;let s;do s=run.it.next();while(!s.done&&performance.now()<end);if(s.done){ready[id]=s.value;choose(id);}return true;}};
  choose(kind);return api;
};
if(typeof module!=='undefined')module.exports={giantArmours,giantArmour0};
