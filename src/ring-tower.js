'use strict';
// THE BROKEN TOWER of the wind ring's room (ring-room.js): a column of rock 158 m high in the middle of the plain, with a hole right through it (the EYE), an arch to a needle beside it, and on its top what is left of a watch of the
// giant's people: a paved round floor, a broken wall, rows of cut black stones round its neck. Its rock in metres: pure (Node-tested). What is seen of it: ring-plain.js.
// y 0: the ground of the plain, x 0, z 0: its middle. F(x, y, z): metres to it. fields: {box, field ..}: its rock on grids: the column, the arch, its top (finer). BLOCKS: the cut stones.
// ground(x, z): the plain's height.
function ringTower(ground=()=>0){
  const {min,max,abs,hypot,sin,cos,atan2,floor,round,exp,PI}=Math,{smin,smax}=caveMath,noise=caveNoise(5150),ease=(a,b,x)=>{const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k);},bell=(x,m,w)=>exp(-(((x-m)/w)**2));
  // EYE: the hole, along z: its middle, half as wide, half as high. ARCH: beside it at x > 0: the middle under it, half as wide, how high; the needle on its far foot. HORN: a rock on its top to walk up on. FAR: more such arches with their needles, out on the plain: x, z: the middle under the bow, a: turned by so much (rad), k: so many times as large.
  const TOP=158,EYE={x:0,y:99,w:9.5,h:15.5},ARCH={x:43,y:20,w:24,h:44,thick:4.4,tip:93},HORN={x:-10.4,z:-8.6,high:5,flat:3},FAR=[{x:356,z:-350,a:1.80,k:1.25},{x:150,z:-318,a:2.35,k:.80},{x:-262,z:-96,a:1.0,k:.95}].map(q=>({...q,s:sin(q.a),c:cos(q.a)}));
  // How far its skin lies from its middle at height y.
  const wide=y=>17.9+17*exp(-max(-6,y)/20)-1.4*bell(y,58,20)+3.6*bell(y,100,24)+1.9*ease(136,150,y);
  const lean=y=>{const k=sin(PI*min(1,max(0,y/TOP)));return [2.6*k*sin(y*.021+.6),2.4*k*sin(y*.017+2.2)];};
  // It is split from top to bottom into N slabs, each broken off at its own heights (some TALL m apart), farther out or in, by up to OUT m; thin beds, tall cracks, lumps. a: bearing (rad).
  const N=15,TALL=17,OUT=5.6,dice=(i,j)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v);};
  // Where among the slabs: s: slabs round it, so far.
  const among=(a,y)=>(a/(2*PI)+1)*N+.34*sin(y*.031+a*3);
  function piece(i,y,a){const k=((i%N)+N)%N,v=y/TALL/(.7+.7*dice(k,3))+7*dice(k,1)+.10*sin(a*9+k),j=floor(v),g=v-j,p=dice(k,j+20),q=dice(k,j+21);return [(p+(q-p)*ease(.93,1,g)-.5)*OUT+1.3*(g-.5),g];}
  function slabs(a,y){const s=among(a,y),i=floor(s),f=s-i,k=ease(.88,1,f),p=piece(i,y,a),q=k>0?piece(i+1,y,a):p;return p[0]*(1-k)+q[0]*k-1.9*exp(-(((f-.94)/.05)**2))-.8*exp(-(((p[1]-.965)/.03)**2));}
  // How deep in a crack between them a place lies (0..1): dark.
  function split(x,y,z){const [a,b]=lean(y);if(hypot(x-a,z-b)<wide(y)-4.5)return 0;const t=atan2(x-a,z-b)+.045*noise(x*.09,y*.05,z*.09),Y=y+1.1*noise(x*.07,y*.07,z*.07),s=among(t,Y),f=s-floor(s),g=piece(floor(s),Y,t)[1];return min(1,exp(-(((f-.94)/.045)**2))+.8*exp(-(((g-.965)/.028)**2)));}
  function skin(x,y,z,t){
    const c=noise(x*.085,y*.022,z*.085),crack=max(0,1-abs(c)*6),bed=y/2.7+1.3*noise(x*.05,y*.03,z*.05),f=bed-floor(bed);
    return slabs(t+.045*noise(x*.09,y*.05,z*.09),y+1.1*noise(x*.07,y*.07,z*.07))+.45*(ease(0,.7,f)-ease(.8,1,f))-1.5*crack*crack+1.4*noise(x*.055,y*.03,z*.055)+.8*noise(x*.16,y*.11,z*.16)+.45*noise(x*.37,y*.3,z*.37);
  }
  // (Metres for each part of k = hypot(a, b), an ellipse's measure, there.)
  const per=(a,b,q,k)=>k<1e-4?q.w:k/hypot(a/q.w,b/q.h);
  const eye=(x,y,z)=>{const a=(x-EYE.x)/EYE.w,b=(y-EYE.y)/EYE.h,k=hypot(a,b);return (k-1)*per(a,b,EYE,k)*(k<1?.8:1)+1.1*noise(x*.12,y*.1,z*.07)-.5;};
  const top=(x,z)=>{const r=hypot(x,z),q=hypot(x-HORN.x,z-HORN.z);return TOP+(1.1*noise(x*.09,1,z*.09)-.5)*ease(12.4,16,r)+HORN.high*(1-min(1,max(0,(q-HORN.flat)/7.2)))**1.12+.22*noise(x*.5,4,z*.5)*ease(HORN.flat,HORN.flat+1,q)*(1-ease(8,10,q));};
  function column(x,y,z){
    const [a,b]=lean(y),r=hypot(x-a,z-b),w=wide(y);
    // (Far from its skin: no need to ask how rough that is.)
    if(r>w+8)return abs(y-EYE.y)<EYE.h&&abs(x)<EYE.w?max(r-w-6,-eye(x,y,z)):r-w-6;if(r<w-9.5&&(abs(y-EYE.y)>EYE.h+7||abs(x)>EYE.w+7))return r-w+7.5;
    let d=(r-w-(1-.74*ease(TOP-16,TOP-7,y))*skin(x,y,z,atan2(x-a,z-b)))*.74;
    if(abs(y-EYE.y)<EYE.h+9&&abs(x)<EYE.w+9)d=smax(d,-eye(x,y,z),2.4);return d;
  }
  function arch(x,y,z){
    const a=(x-ARCH.x)/ARCH.w,b=max(0,y-ARCH.y)/ARCH.h,k=hypot(a,b),g=y>ARCH.y?(k-1)*per(a,b,ARCH,k):(abs(a)-1)*ARCH.w,t=ARCH.x+ARCH.w+2.4*sin(y*.03),wide=2+7.6*(1-ease(-10,ARCH.tip+6,y))+5*exp(-max(0,y)/8),rough=min(hypot(g,z*.82)-ARCH.thick-1.5*ease(30,0,y),max(hypot(x-t,z-1.2*sin(y*.05))-wide,y-ARCH.tip));if(rough>9)return (rough-5)*.72;
    const n=2.2*noise(x*.07+3,y*.05,z*.07)+1*noise(x*.17,y*.15,z*.17)+.4*noise(x*.4,y*.4,z*.4),bed=.7*sin(y*.8+2*noise(x*.05,y*.05,z*.05));
    const bow=hypot(g,z*.82)-ARCH.thick-1.5*ease(30,0,y)-.8*n-.4*bed;
    const needle=smax(hypot(x-t,z-1.2*sin(y*.05))-wide-1.1*n-.5*bed,y-ARCH.tip-1.5*n,2);
    return smin(bow,needle,4)*.72;
  }
  const A={x0:-46,x1:46,y0:-6,y1:TOP-3,z0:-46,z1:46,cell:1},B={x0:12,x1:88,y0:-6,y1:104,z0:-19,z1:19,cell:1},C={x0:-24,x1:24,y0:TOP-6,y1:TOP+7.5,z0:-24,z1:24,cell:.5};
  const near=(b,m)=>y=>(x,z)=>b(x,y,z);
  const fields=[{box:A,field:caveField(near(column),A)},{box:B,field:caveField(near(arch),B)},{box:C,field:caveField(y=>(x,z)=>smax(column(x,min(y,TOP+2),z),(y-top(x,z))*.8,.5),C)}];

  // ---------- the cut stones ----------
  // {x, y, z: its middle, a: which way its face looks (bearing), h: half its size along, up, deep, tip: how far it has tipped over, sign: one is cut in its face, lie: it lies about}.
  let seed=909;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  const BLOCKS=[],put=(x,y,z,a,h,o={})=>BLOCKS.push({x,y,z,a,h,tip:0,sign:0,s:sin(a),c:cos(a),id:rnd(),...o}),deg=PI/180,far=(a,b)=>abs(a-b-360*round((a-b)/360));
  // Round its neck: rows of them, set in the rock; about half are still there. NECK: from, to (m), RIM: how far out.
  const NECK=[TOP-17.4,TOP-1.2],RIM=20.6,ROW=1.62,rows=round((NECK[1]-NECK[0])/ROW);
  for(let j=0;j<rows;j++){const n=46;for(let i=0;i<n;i++){
    const f=(i+(j%2)/2)/n*360,y=NECK[0]+(j+.5)*ROW,a=f*deg,k=.62+.55*noise(sin(a)*2.1,y*.10,cos(a)*2.1)+.25*noise(sin(a)*6,y*.3,cos(a)*6)-.35*ease(rows-3,rows,j)*(rnd()<.6?1:0)-.55*ease(3,0,j)-(far(f,75)<24?.5:0);if(k<.42)continue;
    const r=RIM+R(-.10,.10)+(k<.55?R(-.1,.25):0);put(r*sin(a),y,r*cos(a),a,[2*PI*RIM/n/2-.035,ROW/2-.03,1.1],{sign:j===5?1+i:j===4||j===6?-1:0,tip:k<.55?R(-.05,.02):0});}}
  // The wall round the floor: three courses, broken down; none where the rings throw you, nor at the rock.
  for(let i=0;i<48;i++){const f=i/48*360,a=f*deg;if(far(f,0)<34||far(f,226)<50)continue;const left=max(0,1.9+2.4*noise(sin(a)*2.6+5,0,cos(a)*2.6));
    for(let j=0;j<3&&j<left;j++)put(16.4*sin(a+(j%2)*.065),TOP+.42+j*.84,16.4*cos(a+(j%2)*.065),a+R(-.03,.03),[1.03-.04*rnd(),.41,.52],{sign:j===1&&i%3===0?1+i:0});}
  // Those that fell: on the floor, and round its foot.
  for(const [f,r,a,t] of [[62,12.6,.5,.0],[98,11.4,2.2,.06],[118,13.6,1.1,0],[262,12.2,.4,.1],[285,13.4,2.6,0],[310,11.8,1.7,0]])put(r*sin(f*deg),TOP+.36,r*cos(f*deg),a,[.95,.40,.50],{tip:t,lie:1});
  const FALLEN=[[24,58,2.6],[41,49,1.8],[-28,55,2.2],[-52,50,1.7],[-39,64,2.9],[8,66,2.1],[62,-49,2.4],[-70,-52,2.2],[150,54,2.6],[195,60,2]];
  // Out of its neck, down on the grass: half sunk, aslant.
  for(let i=0;i<34;i++){const a=R(0,2*PI),d=36+30*rnd()**1.4,x=d*sin(a),z=d*cos(a);if(hypot(x-ARCH.x,z)<30||hypot(x-ARCH.x-ARCH.w,z)<16)continue;put(x,ground(x,z)+R(-.25,.5),z,R(0,6.3),[1.35*R(.6,1),.78,1.1*R(.7,1)],{tip:R(-.55,.55),lie:1,sign:rnd()<.3?1+i:0});}
  // Metres to one.
  function block(q,x,y,z){const X=x-q.x,Z=z-q.z,u=X*q.c-Z*q.s,d=X*q.s+Z*q.c,v=y-q.y,t=q.tip,w=d-v*t,e=v+d*t,a=abs(u)-q.h[0]+.05,b=abs(e)-q.h[1]+.05,c=abs(w)-q.h[2]+.05;return hypot(max(a,0),max(b,0),max(c,0))+min(0,max(a,b,c))-.05;}
  const CELL=4,OVER=2.5,cells=new Map(),key=(i,j,k)=>(i+64)*16384+(j+64)*128+k;
  for(const q of BLOCKS){const r=hypot(q.h[0],q.h[2])+OVER,h=q.h[1]+OVER;for(let i=floor((q.x-r)/CELL);i<=floor((q.x+r)/CELL);i++)for(let j=floor((q.z-r)/CELL);j<=floor((q.z+r)/CELL);j++)for(let k=floor((q.y-h)/CELL);k<=floor((q.y+h)/CELL);k++){const o=key(i,j,k);if(!cells.has(o))cells.set(o,[]);cells.get(o).push(q);}}
  const LOW=NECK[0]-4,cl=(v,a,b)=>v<a?a+.01:v>b?b-.01:v;

  // ---------- all of it ----------
  function F(x,y,z){
    let d=1e9;
    for(const {box:b,field} of fields){const X=cl(x,b.x0,b.x1),Y=cl(y,b.y0,b.y1),Z=cl(z,b.z0,b.z1),o=hypot(x-X,y-Y,z-Z);if(o>=d)continue;const e=o>14?o:o>0?hypot(o,max(0,field.at(X,Y,Z))):field.at(x,y,z);if(e<d)d=e;}
    for(const q of FAR){const a=x-q.x,c=z-q.z,o=hypot(a,c)-62*q.k;if(o>12){if(o<d)d=o;continue;}
      const X=(a*q.c-c*q.s)/q.k+ARCH.x,Z=(a*q.s+c*q.c)/q.k,Y=(y-ground(q.x,q.z)+3)/q.k,u=cl(X,B.x0,B.x1),v=cl(Y,B.y0,B.y1),w=cl(Z,B.z0,B.z1),r=hypot(X-u,Y-v,Z-w),e=(r>0?hypot(r,max(0,fields[1].field.at(u,v,w))):fields[1].field.at(X,Y,Z))*q.k;if(e<d)d=e;}
    if(y<9&&d>-.6&&d<9&&hypot(x,z)<76){const l=cells.get(key(floor(x/CELL),floor(z/CELL),floor(y/CELL)));if(l)for(const q of l){const e=block(q,x,y,z);if(e<d)d=e;}if(d>OVER)d=min(d,max(OVER,y-7));}
    if(y>LOW&&d>-.6&&d<9){const l=cells.get(key(floor(x/CELL),floor(z/CELL),floor(y/CELL)));if(l){for(const q of l){const e=block(q,x,y,z);if(e<d)d=e;}}if(d>OVER&&(!l||d>OVER))d=min(d,max(OVER,hypot(x,z)-RIM-1.3,LOW+2-y,y-TOP-3));}
    return d;
  }
  return {TOP,EYE,ARCH,FAR,HORN,NECK,RIM,A,B,C,fields,BLOCKS,FALLEN,F,top,wide,lean,split,block};
}
