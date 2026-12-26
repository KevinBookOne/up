'use strict';
// What GROWS on the stone giant: woods of 20 to 60 m on his shoulders, feet, knees, forearms, hips and ledges; a dozen ancient trees of 150 to 350 m; roots and creepers that hang from his edges, bushes in the cracks, a few dead white trunks.
// giantPlants(THREE,o): giant.js calls it and says there what o is (see PLANTS). Back: meshes (into his group), shades (for a shadow map of one's own: scene.js), woods(i): do my woods stand at his point i (then the small old trees keep away),
// live(t,camera,height): once a picture, before it is drawn: which trees are seen and how near, how far the crowns lag behind his step. All lengths are his own (1 is 10 m for the big one).
// How: a crown is a heap of leafy balls. Each ball is a six-sided shield that always faces you, bulges towards you and is lit as a ball; a tree far off is one ball (or one pointed shield, for a conifer), nearer its small balls grow out of it, so nothing jumps.
// All of them lie in one table (book); each picture gets only a list of the numbers of those in sight: 4 draws, and one more for each shadow map.
const giantPlants=(THREE,o)=>{
  const {sin,cos,PI,abs,max,min,floor,hypot,round,sqrt,atan2}=Math,TAU=2*PI,{pos,nor,info,idx,rest,PARTS,size,big:BIG,uniforms:U,joints:J}=o,V3=THREE.Vector3,UP=[0,1,0];
  let seed=90125;const rnd=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];},plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);},shake=k=>[rnd(-k,k),rnd(-k,k),rnd(-k,k)];

  // ==================== 1. his rock as the graphics card draws it (the same grain, the same relief as in giant.js) ====================
  const G=(()=>{const d=U.grainMap.value.image.data,g=new Float32Array(64**3),f=THREE.DataUtils.fromHalfFloat;for(let i=0;i<g.length;i++)g[i]=f(d[i*4+3]);return g;})();
  const grain=(x,y,z)=>{x=x*4-.5;y=y*4-.5;z=z*4-.5;const X=floor(x),Y=floor(y),Z=floor(z),u=x-X,v=y-Y,w=z-Z,a=X&63,b=X+1&63,c=(Y&63)<<6,d=(Y+1&63)<<6,e=(Z&63)<<12,f=(Z+1&63)<<12,U=1-u,V=1-v;
    return ((G[e|c|a]*U+G[e|c|b]*u)*V+(G[e|d|a]*U+G[e|d|b]*u)*v)*(1-w)+((G[f|c|a]*U+G[f|c|b]*u)*V+(G[f|d|a]*U+G[f|d|b]*u)*v)*w;};
  const tight=PARTS.map((n,i)=>i>=PARTS.indexOf('indexL')||/^hand/.test(n)?3:n==='head'?2:1);
  const relief=(x,y,z,s,k)=>{x*=k;y*=k;z*=k;const a=grain(x/15+11,y/44+11,z/15+11),b=grain(x/6.3+3,y/6.3+3,z/6.3+3),c=grain(x/3.4+8,y/2.2+8,z/3.4+8),w=grain(x/33+s*9,y/33+s*9,z/33+s*9),r=abs(2*a-1),h=(x*.42*sin(s*41)+y+z*.42*cos(s*57)+15*w+2.5*b)/(6.5+4*(s*7-floor(s*7))),f=h-floor(h),up=ease(0,.72,f)-ease(.80,1,f),led=1.5*ease(.35,.65,grain(x/21+4,y/21+4,z/21+4));return (4.2*(r-.45)+1.9*(b-.5)+.6*(c-.5)+led*(up-.5))/k;};
  const lift=BIG?(x,y,z,j,open,s)=>{const h=rest[PARTS[j]];return relief(x+h[0],y+h[1],z+h[2],s,tight[j])*(.35+.65*open);}:()=>0;
  // Where his point i really is.
  const N=pos.length/3,D=new Float32Array(N*3),known=new Uint8Array(N),real=i=>{const k=i*3;if(!known[i]){known[i]=1;const l=lift(pos[k],pos[k+1],pos[k+2],info[i*4],info[i*4+1],info[i*4+2]);for(let q=0;q<3;q++)D[k+q]=pos[k+q]+nor[k+q]*l;}return k;};
  const onto=(a,b,c,u,v)=>{const A=real(a),B=real(b),C=real(c),w=1-u-v;return [0,1,2].map(q=>D[A+q]*w+D[B+q]*u+D[C+q]*v);};
  // giant.js has cut every triangle in four: first all the middle ones, then three corners for each. WHOLE: how many there were before; bits(t): where in idx the pieces of number t begin.
  const WHOLE=idx.length/(BIG?12:3),bits=t=>BIG?[t*3,WHOLE*3+t*9,WHOLE*3+t*9+3,WHOLE*3+t*9+6]:[t*3],ends=t=>BIG?[idx[WHOLE*3+t*9],idx[WHOLE*3+t*9+4],idx[WHOLE*3+t*9+8]]:[idx[t*3],idx[t*3+1],idx[t*3+2]];
  // Where a short line first meets the rock of a part: the triangles lie sorted in boxes of 12.
  const BOX=12,SLOTS=1<<17,slot=(j,x,y,z)=>(Math.imul(j+1,73856093)^Math.imul(x,19349663)^Math.imul(y,83492791)^Math.imul(z,49979693))>>>0&SLOTS-1;let boxes;
  let holds=[];   // [part, place]: only the rock within 75 of these is sorted
  const sorted=()=>{const start=new Uint32Array(SLOTS+1),by=PARTS.map(n=>holds.filter(h=>h[0]===n).map(h=>h[1])),each=f=>{for(let t=0;t<WHOLE;t++){const A=idx[t*3],l=by[info[A*4]],k=A*3;if(!l.length||!l.some(p=>{const x=p[0]-pos[k],y=p[1]-pos[k+1],z=p[2]-pos[k+2];return x*x+y*y+z*z<5600;}))continue;const [a0,b0,c0]=ends(t),a=a0*3,b=b0*3,c=c0*3,j=info[A*4],x0=floor((min(pos[a],pos[b],pos[c])-3)/BOX),x1=floor((max(pos[a],pos[b],pos[c])+3)/BOX),y0=floor((min(pos[a+1],pos[b+1],pos[c+1])-3)/BOX),y1=floor((max(pos[a+1],pos[b+1],pos[c+1])+3)/BOX),z0=floor((min(pos[a+2],pos[b+2],pos[c+2])-3)/BOX),z1=floor((max(pos[a+2],pos[b+2],pos[c+2])+3)/BOX);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)f(slot(j,x,y,z),t);}};
    each(s=>start[s+1]++);for(let i=0;i<SLOTS;i++)start[i+1]+=start[i];const fill=start.slice(),list=new Uint32Array(start[SLOTS]);each((s,t)=>{list[fill[s]++]=t;});return {start,list};};
  function touch(part,from,dir,far){boxes=boxes||sorted();const j=PARTS.indexOf(part),[dx,dy,dz]=unit(dir),[ox,oy,oz]=from,seen=new Set();let d=far,at=-1;
    for(let s=0;s<=far;s+=4){const k=slot(j,floor((ox+dx*s)/BOX),floor((oy+dy*s)/BOX),floor((oz+dz*s)/BOX));if(seen.has(k))continue;seen.add(k);for(let i=boxes.start[k];i<boxes.start[k+1];i++){const whole=boxes.list[i];if(info[idx[whole*3]*4]!==j)continue;for(const o of bits(whole)){const t=o/3,a=real(idx[t*3]),b=real(idx[t*3+1]),c=real(idx[t*3+2]),ax=D[a],ay=D[a+1],az=D[a+2],ux=D[b]-ax,uy=D[b+1]-ay,uz=D[b+2]-az,vx=D[c]-ax,vy=D[c+1]-ay,vz=D[c+2]-az,
        px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx,q=ux*px+uy*py+uz*pz;if(abs(q)<1e-9)continue;const tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)/q;if(u<0||u>1)continue;const sx=ty*uz-tz*uy,sy=tz*ux-tx*uz,sz=tx*uy-ty*ux,v=(dx*sx+dy*sy+dz*sz)/q;if(v<0||u+v>1)continue;const e=(vx*sx+vy*sy+vz*sz)/q;if(e>0&&e<d){d=e;at=t;}}}}
    if(at<0)return null;const n=[0,0,0];for(let i=0;i<3;i++)for(let q=0;q<3;q++)n[q]+=nor[idx[at*3+i]*3+q];return {p:[ox+dx*d,oy+dy*d,oz+dz*d],n:unit(n),d};}

  // The same for a long line, through all of a part (its triangles lie in a few runs).
  const runs=PARTS.map(()=>[]);{let j=-1;for(let t=0;t<WHOLE;t++){const k=info[idx[t*3]*4];if(k!==j){if(j>=0)runs[j][runs[j].length-1][1]=t;runs[k].push([t,WHOLE]);j=k;}}}
  const ground=(part,from,dir)=>{const d=unit(dir);let best=1e9;for(const [s,e] of runs[PARTS.indexOf(part)])for(let t=s;t<e;t++){const l=ends(t),A=l[0]*3,B=l[1]*3,C=l[2]*3,ax=pos[A],ay=pos[A+1],az=pos[A+2],u=[pos[B]-ax,pos[B+1]-ay,pos[B+2]-az],v=[pos[C]-ax,pos[C+1]-ay,pos[C+2]-az],p=cross(d,v),q=dot(u,p);if(abs(q)<1e-9)continue;const w=[from[0]-ax,from[1]-ay,from[2]-az],a=dot(w,p)/q;if(a<0||a>1)continue;const x=cross(w,u),b=dot(d,x)/q;if(b<0||a+b>1)continue;const f=dot(v,x)/q;if(f>0&&f<best)best=f;}return best<1e9?plus(from,d,best):null;};

  // ==================== 2. where what grows ====================
  const BARE=PARTS.map(n=>/^(head|hand|index|middle|ring|little|thumb)/.test(n)),HEART=[0,688,0];
  // Round the core all stays bare. x, y, z: as he stands still.
  const heart=(j,x,y,z,n)=>{if(j!==0&&j!==2)return false;const d=[-x,HEART[1]-y,-z],r=hypot(...d);return r<108||r<175&&dot(n,d)/r>-.35;};
  // Where trees were once kept away for his machines. They grow there now, each with its own chance (so that all others stay as they were), and free(), below, hides what stands in the hollows of the machines he wears.
  const MACHINES=o.free||[[140,868,-4,45],[-140,868,-4,45],[0,790,-84,45],[68,308,64,30],[-68,308,64,30]],machine=(x,y,z,by=0)=>MACHINES.some(m=>(x-m[0])**2+(y-m[1])**2+(z-m[2])**2<(m[3]+by)**2);
  // How much the rock is green (as in wood, giant.js), and how much of that is wood: 0 none, .5 its edge, 1 deep in it.
  const green=(x,y,z,ny,nz)=>(ny+nz*.3)*.958*1.08+.42*(grain(x/90,y/90,z/90)-.5)+.42*(grain(x/26+3,y/38+3,z/26+3)-.5)+.30*(grain(x/7+5,y/7+5,z/7+5)-.5);
  const PLACES=[[104,872,0,64,.30],[-104,872,0,60,.24],[68,40,70,95,.24],[-68,40,70,95,.24],[70,300,46,44,.22],[-70,322,46,40,.20],[230,500,0,70,.16],[-230,500,0,70,.12],[0,570,40,90,.10],[0,800,-70,90,.10]];   // his shoulders, feet, knees, forearms, hips, back: [x, y, z, how far round, how much more]
  const wooded=(x,y,z)=>{let k=.5+1.5*(grain(x/34+21,y/34+21,z/34+21)-.5)+.75*(grain(x/13+13,y/13+13,z/13+13)-.5)-.05;for(const p of PLACES){const a=x-p[0],b=y-p[1],c=z-p[2],d=(a*a+b*b+c*c)/(p[3]*p[3]);if(d<2.56)k+=p[4]*(1-ease(.6,1.6,sqrt(d)));}return k;};
  // Does the next part roll over this place at some moment of his walk? (Its shapes from giantShapes, his walk from giantWalk.) Nothing grows there.
  const crushed=(()=>{const near={pelvis:['thighL','thighR'],chest:['armL','armR'],armL:['chest','foreL'],foreL:['armL'],thighL:['pelvis','shinL'],shinL:['thighL','footL'],footL:['shinL','toesL'],toesL:['footL']},flip=n=>n.replace(/L$/,'R'),all={},shapes=[1,-1].map(m=>{const s=giantShapes(giantWalk.SIZE,m);return typeof giantGap==='undefined'?s:giantGap.shapes(s);});
    for(const n in near){all[n]=near[n];if(/L$/.test(n))all[flip(n)]=near[n].map(flip);}
    const poses=Array.from({length:8},(_,i)=>giantWalk.pose(i*giantWalk.STRIDE/8).at),links=PARTS.map(n=>(all[n]||[]).map(k=>({solid:shapes[/R$/.test(k)?1:0][k.replace(/[LR]$/,'')],ways:poses.map(p=>{const a=p[n],b=p[k],back=[-b[3],-b[4],-b[5],b[6]],o=giantWalk.spin(back,[a[0]-b[0],a[1]-b[1],a[2]-b[2]]),e=[[1,0,0],[0,1,0],[0,0,1]].map(v=>giantWalk.spin(back,giantWalk.spin(a.slice(3),v)));return [...o,...e.flat()];})})));
    return (j,p,by=0)=>{for(const {solid,ways} of links[j])for(const w of ways){const x=w[0]+w[3]*p[0]+w[6]*p[1]+w[9]*p[2],y=w[1]+w[4]*p[0]+w[7]*p[1]+w[10]*p[2],z=w[2]+w[5]*p[0]+w[8]*p[1]+w[11]*p[2];
      for(const s of solid){if(s.tube){const R=s.ring,v=s.tube==='down'?-y:s.tube==='up'?y:z,q=s.tube==='ahead'?y:z;if(abs(x)>75||v<R[0][0]||v>R[R.length-1][0])continue;let i=1;while(i<R.length-1&&v>R[i][0])i++;const k=(v-R[i-1][0])/(R[i][0]-R[i-1][0]),m=c=>R[i-1][c]+(R[i][c]-R[i-1][c])*k;if((abs(x-m(1))/(m(3)+by))**2.8+(abs(q-m(2))/(m(4)+by))**2.8<1)return true;}
        else if(s.rock&&((x-s.rock[0])/(s.half[0]+by))**2+((y-s.rock[1])/(s.half[1]+by))**2+((z-s.rock[2])/(s.half[2]+by))**2<1)return true;}}return false;};})();
  const trees=[],hangs=[],bark={p:[],n:[],g:[],s:[],i:[]},groups=new Map();
  // trees: {j,p,h: high,r: crown's half width,kind: 0 round, 1 conifer, 2 bush,tone,lean,ao}
  const plant=(j,p,h,kind,o={})=>trees.push({j,p,h,kind,r:kind===1?h*rnd(.15,.21):kind===2?h*.6:h*rnd(.30,.42),tone:rnd(),lean:[0,0,0],...o});
  {const faces=[],of=[],high=[],kinds=[],FOUR=BIG?4:1,spot=(f,h,k)=>{of.push(f);high.push(h);kinds.push(k);};
    for(let w=0;w<WHOLE;w++){const t=w*3,a=idx[t],b=idx[t+1],c=idx[t+2],j=info[a*4];if(BARE[j])continue;const A=a*3,B=b*3,C=c*3,ny=(nor[A+1]+nor[B+1]+nor[C+1])/3,open=(info[a*4+1]+info[b*4+1]+info[c*4+1])/3;if(ny<-.6||open<.42)continue;
      let up=a,low=a;if(pos[B+1]>pos[up*3+1])up=b;if(pos[C+1]>pos[up*3+1])up=c;if(pos[B+1]<pos[low*3+1])low=b;if(pos[C+1]<pos[low*3+1])low=c;const bend=nor[up*3+1]-nor[low*3+1],rim=ny>.18&&ny<.52&&bend>.09&&open>.6,under=ny<-.05&&bend>.14&&open>.6,crack=ny>-.05&&open<.74;if(ny<.24&&!rim&&!under&&!crack)continue;
      const h=rest[PARTS[j]],x=(pos[A]+pos[B]+pos[C])/3,y=(pos[A+1]+pos[B+1]+pos[C+1])/3,z=(pos[A+2]+pos[B+2]+pos[C+2])/3,X=x+h[0],Y=y+h[1],Z=z+h[2],nz=(nor[A+2]+nor[B+2]+nor[C+2])/3,n=[(nor[A]+nor[B]+nor[C])/3,ny,nz];if(heart(j,X,Y,Z,n)||o.bare(PARTS[j],[x,y,z]))continue;
      const ux=pos[B]-pos[A],uy=pos[B+1]-pos[A+1],uz=pos[B+2]-pos[A+2],vx=pos[C]-pos[A],vy=pos[C+1]-pos[A+1],vz=pos[C+2]-pos[A+2],area=hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2*FOUR,g=green(X,Y,Z,ny,nz)+(ny>.3?ease(.97,.6,open)*.25:0),face={w,j,n,open,m:.4};   // (denser in the hollows)
      // Curtains: where the rock turns over from flat to steep (creepers, moss), and from steep to hanging over (roots).
      if(rim||under){const w=grain(X/24+60,Y/24+60,Z/24+60),k=rim?ease(.45,.62,w)*ease(.28,.6,g):ease(.52,.66,w)*.45;if(rnd()<area*k*.20)hangs.push({j,t,n,rim,w,Y});if(rim&&rnd()<area*.05*ease(.4,.7,g))hangs.push({j,t,n,rim,w:0,Y});}
      if(crack&&rnd()<area*.11*ease(.52,.66,grain(X/9+90,Y/9+90,Z/9+90))*ease(.0,.4,g+.1))spot(face,rnd(.6,1)+rnd()**2*1.2,2);   // bushes in the cracks
      if(ny<.24||g<.50)continue;const m=face.m=min(1,wooded(X,Y,Z)+(ny>.3?ease(.97,.6,open)*.25:0))*ease(.46,.66,g);
      if(m<.42){if(rnd()<area*.008*ease(.5,.7,g))spot(face,rnd(1.3,2.9),rnd()<.5?1:0);continue;}   // a tree by itself in a meadow
      let k=floor(area*.6*(m<.68?ease(.46,.62,grain(X/5+15,Y/5+15,Z/5+15)+(m-.42)*.4):1)+rnd());if(!k)continue;const s=grain(X/17+31,Y/17+31,Z/17+31),kin=grain(X/21+47,Y/21+47,Z/21+47)+(m<.6?.05:0)-(open<.8?.06:0);
      for(;k>0;k--){const kind=kin+rnd(-.16,.16)>.53?1:0;spot(face,(1.7+4.4*ease(.42,.95,m)*(.45+1.1*s))*rnd(.72,1.18)*(rnd()<.05?1.3:1)*(kind?1.12:1),kind);}}
    // The tall ones take their place first; each keeps its distance.
    const M=1048576,CELL=4,order=new Float64Array(of.length),heads=new Int32Array(1<<17).fill(-1),next=new Int32Array(of.length),kept=new Float32Array(of.length*4),key=(x,y,z)=>(Math.imul(x,19349663)^Math.imul(y,83492791)^Math.imul(z,49979693))>>>0&131071;let count=0;for(let i=0;i<of.length;i++)order[i]=round(-high[i]*4096)*M+i;order.sort();
    for(const v0 of order){const at=(v0%M+M)%M,{w:whole,j,n,open,m}=of[at],h=high[at],kind=kinds[at],piece=BIG?floor(rnd(0,4)):0,i0=piece?WHOLE*3+whole*9+piece*3-3:whole*3,a=idx[i0],b=idx[i0+1],c=idx[i0+2];let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v;}const w=1-u-v,H=rest[PARTS[j]],x=pos[a*3]*w+pos[b*3]*u+pos[c*3]*v+H[0],y=pos[a*3+1]*w+pos[b*3+1]*u+pos[c*3+1]*v+H[1],z=pos[a*3+2]*w+pos[b*3+2]*u+pos[c*3+2]*v+H[2],r=kind===1?h*.18:h*.36,X=floor(x/CELL),Y=floor(y/CELL),Z=floor(z/CELL);let free=true;
      for(let i=-1;i<2&&free;i++)for(let k=-1;k<2&&free;k++)for(let l=-1;l<2&&free;l++)for(let e=heads[key(X+i,Y+k,Z+l)];e>=0;e=next[e]){const o=e*4,dx=kept[o]-x,dy=kept[o+1]-y,dz=kept[o+2]-z,d=(kept[o+3]+r)*.84;if(dx*dx+dy*dy+dz*dz<d*d){free=false;break;}}const extra=free&&h>1.4&&machine(x,y,z,rnd(-12,3)),was=seed;if(!free||crushed(j,[x-H[0],y-H[1]+h*.6,z-H[2]],-1))continue;
      const e=key(X,Y,Z),p=onto(a,b,c,u,v),edge=1-ease(.45,.75,m),o=count*4;next[count]=heads[e];heads[e]=count++;kept[o]=x;kept[o+1]=y;kept[o+2]=z;kept[o+3]=r;
      plant(j,plus(p,UP,-.12*h*(1-n[1])-.1),h,kind,{lean:[n[0]*.35*(1-n[1])+edge*rnd(-.05,.12),0,n[2]*.35*(1-n[1])-edge*rnd(.05,.32)],ao:.55+.45*open,tone:kind===2?rnd(.2,.7):max(0,min(.98,.5+1.5*(grain(x/11+70,y/11+70,z/11+70)-.5)+rnd(-.22,.22))),fall:kind===0&&(rnd()<.002||rnd()<.6&&grain(x/8+5,y/8+80,z/8+5)>.81)});if(extra)seed=was;}}

  // ---------- wood of the ancient ones: a limb along a line of points [x,y,z,half thickness], gnarled ----------
  // tone: 0 old bark, 1 dead and white, .4 roots.
  const dark=[];   // [j, place, half width]: only for the shadow map: their wood throws shadows too
  const logs=[];   // (every limb of the ancient ones, [part, line of x y z radius]: src/giant/roots.js makes them climbable)
  const limb=(j,line,sides,tone,high,foot)=>{logs.push([j,line]);const b=bark,o0=b.p.length/3,n=line.length;let t=unit(plus(line[1],line[0],-1)),u=unit(cross(t,abs(t[1])>.9?[1,0,0]:UP)),along=0;const twist=rnd(-.5,.5),own=rnd(0,50),ph=rnd(0,6);
    for(let i=0;i<n;i++){const T=unit(plus(line[min(n-1,i+1)],line[max(0,i-1)],-1));u=unit(plus(u,T,-dot(u,T)));const v=cross(T,u),r=line[i][3];if(i){const d=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1],line[i][2]-line[i-1][2]),n=min(4,Math.ceil(d/max(.5,r*1.3)));along+=d;if(r>.22)for(let k=0;k<n;k++)dark.push([j,[0,1,2].map(q=>line[i-1][q]+(line[i][q]-line[i-1][q])*(k+.5)/n),r*1.1]);}
      for(let k=0;k<=sides;k++){const a=k/sides*TAU,c=cos(a),s=sin(a),g=1+(sides>5?.20*sin(3*a+ph+along*twist*.4)+.10*sin(5*a-along*twist*.3+own):0)+(i===n-1?-.6:0),d=[u[0]*c+v[0]*s,u[1]*c+v[1]*s,u[2]*c+v[2]*s];b.p.push(line[i][0]+d[0]*r*g,line[i][1]+d[1]*r*g,line[i][2]+d[2]*r*g);b.n.push(...d);b.g.push(c*r*1.5+own,s*r*1.5+own,along*.22,j);b.s.push(tone,max(0,line[i][1]-foot),high,min(1,r));}}
    for(let i=0;i<n-1;i++)for(let k=0;k<sides;k++){const a=o0+i*(sides+1)+k,c=a+sides+1;b.i.push(a,a+1,c,a+1,c+1,c);}};
  // A line that grows: from p along d, n steps, len long in all; bend(i) is added to its way; it wanders by crook.
  const grow=(p,d,n,len,r0,r1,bend,crook)=>{const l=[[...p,r0]];let w=shake(1);for(let i=0;i<n;i++){w=unit(plus(w,shake(1.3)));d=unit(plus(plus(d,bend(i)),w,crook));p=plus(p,d,len/n);l.push([...p,r0+(r1-r0)*((i+1)/n)**.8]);}l.d=d;return l;};
  const balls=[];   // the leaves of the ancient ones: [j, p, half width, tone, height above the root, normal, sky, its tree, 1: seen only from near]
  // One ancient tree. n: how the rock looks where it stands: out of a wall it first grows sideways, then up. Its boughs carry heaps no bigger than the trees of the woods, and young trees of their own: that is how one sees how big it is.
  function old(part,p,n,{high=26,wide=1,autumn=0,tone=.4}={}){const j=PARTS.indexOf(part),was=seed;seed=Math.imul(round(p[0])*73+round(p[1])*179+round(p[2])*283+j*997,2654435761);   // (each has its own chance: none changes another)
    const H=high,wall=n[1]<.62,flat=unit([n[0]+1e-6,0,n[2]]),id=p.join(),r0=H*rnd(.076,.090),foot=p[1];
    const trunk=grow(plus(p,n,-r0*1.3),unit(plus(n.map(v=>v*(wall?1.1:.35)),UP,wall?.25:.8)),10,H*.46,r0,r0*.60,i=>[0,wall?(i<3?.02:.24+.05*i):.10,0],.36);trunk.forEach((q,i)=>q[3]*=1+1.2*Math.exp(-i*.95));limb(j,trunk,14,0,H,foot);
    // Where one can rest on it: a broad mossy shelf in its fork, and one where it leaves the rock.
    const shelf=([x,y,z],r)=>{const b=bark,o0=b.p.length/3,S=16,own=rnd(0,9),ring=[[.30,-.78],[.85,-.30],[1.10,-.04],[.95,.13],[.5,.19],[.01,.20]];ring.forEach(([w,h],i)=>{for(let k=0;k<=S;k++){const a=k/S*TAU,e=1+.22*sin(2*a+own)+.12*sin(5*a+own*3+i*.5),X=cos(a)*w*e,Z=sin(a)*w*e,out=i<3?.9:.12;b.p.push(x+X*r,y+h*r,z+Z*r);b.n.push(...unit([cos(a)*out,i<1?-.7:i<2?-.3:i<3?.35:1,sin(a)*out]));b.g.push(X*r*1.2+own,Z*r*1.2+own,h*r*.8,j);b.s.push(.2,max(0,y-foot),H,1);}});for(let i=0;i<ring.length-1;i++)for(let k=0;k<S;k++){const a=o0+i*(S+1)+k,c=a+S+1;b.i.push(a,c,a+1,a+1,c,c+1);}
      for(let k=0;k<9;k++){const a=k/9*TAU+rnd(-.2,.2),c=cos(a),z1=sin(a);hangs.push({j,at:[x+c*r*.98,y+r*.02,z+z1*r*.98],n:[c,0,z1],rim:true,w:k%3?0:.6,l:rnd(.5,k%3?1.3:3)*r*.5,wide:r*rnd(.6,1),high:y-foot,H});}};
    shelf(trunk[10],trunk[10][3]*2.3);if(wall)shelf(plus(trunk[3],flat,trunk[3][3]*.5),trunk[3][3]*2.2);
    const guests=(line,k,n)=>{for(let i=0;i<n;i++){const q=line[min(line.length-1,floor(rnd(k,line.length)))];plant(j,[q[0]+rnd(-.4,.4)*q[3],q[1]+q[3]*.72,q[2]+rnd(-.4,.4)*q[3]],rnd(1,2.4),rnd()<.45?1:0,{ao:.75,tone:rnd(.2,.8)});}};guests(trunk,3,3);
    const pad=(c,a)=>{const s=rnd(.8,1.25),t=rnd(0,TAU),A=a*s,B=a/s,th=a*rnd(.34,.52),tn=tone+rnd(-.12,.12),lobe=floor(rnd(2,5)),skew=rnd(0,TAU);
      for(const [R,near] of [[1.75,0],[.80,1]]){const m=round(A*B/(R*R)*(near?1.7:1.5))+4;for(let i=0;i<m;i++){const q=sqrt(rnd()),f=rnd(0,TAU),e=1+.30*sin(lobe*f+skew),x=cos(f)*q*A*e,z=sin(f)*q*B*e,X=x*cos(t)-z*sin(t),Z=x*sin(t)+z*cos(t),dome=1-q*q,low=rnd()<.24,lump3=grain((c[0]+X)/2.6+9,c[1]/3,(c[2]+Z)/2.6),y=th*(low?-.30*dome:dome*rnd(.5,.9)+.75*(lump3-.42))-a*.20*q*q;
        balls.push([j,[c[0]+X,c[1]+y,c[2]+Z],R*(near?rnd(.62,1.5):rnd(.7,1.25))*(1-.2*q),autumn?1+rnd():max(0,min(.98,tn+rnd(-.20,.20)+(lump3-.5)*.5)),c[1]+y-foot,unit([X/a*.7,low?-.5:.4+.7*dome,Z/a*.7]),low?.34:.55+.45*dome,id,near]);}}
      for(let i=floor(rnd(1,4));i>0;i--){const f=rnd(0,TAU);hangs.push({j,at:[c[0]+cos(f)*A*.75,c[1]-a*.12,c[2]+sin(f)*B*.75],n:[cos(f),0,sin(f)],rim:true,w:.6,l:rnd(2,8)*H/27,wide:rnd(1.4,3.2),high:c[1]-foot,H});}};
    const boughs=[[4,.60],[5,.78],[6,.80],[7,.72],[8,.64],[9,.56],[10,.46],[10,.40]],a0=rnd(0,TAU);boughs.forEach(([k,l],b)=>{let a=a0+b*2.4+rnd(-.35,.35),d=[cos(a),0,sin(a)];if(wall&&dot(d,flat)<-.05)d=unit(plus(d,flat,-1.7*dot(d,flat)+.25));const s=trunk[k],L=H*l*wide*rnd(.82,1.12),r=s[3]*.64,up=(wall?.42:.16)+.13*b,way=up=>grow(s,unit(plus(d,UP,up)),9,L,r,r*.20,i=>[d[0]*.10,i<3?(wall?.04:-.05):i<6?.02:.12,d[2]*.10],.34);let line=way(up);for(let i=1;i<5&&line[9][1]<s[1]+L*.20;i++)line=way(up+i*.22);   // (none hangs before the place where one stands)
      limb(j,line,9,0,H,foot);guests(line,2,2);
      pad(plus(line[9],UP,H*.01),H*rnd(.15,.21));if(L>H*.4)pad(plus(line[6],UP,H*.03),H*rnd(.12,.17));
      for(const [q,m] of [[3,1],[5,-1],[6,1],[7,-1]]){if(rnd()<(q===3?.5:.2))continue;const e=line[q],t=m*rnd(.7,1.3)*(b%2?1:-1),v=[d[0]*cos(t)-d[2]*sin(t),0,d[0]*sin(t)+d[2]*cos(t)];if(wall&&dot(v,flat)<-.35)continue;const w=grow(e,unit(plus(v,UP,rnd(.1,.6))),6,L*rnd(.32,.52),e[3]*.7,e[3]*.18,()=>[0,.05,0],.36);limb(j,w,6,0,H,foot);pad(plus(w[6],UP,H*.01),H*rnd(.10,.16));}});
    // Roots: they grip the rock, creep over it downhill and round its edges, and hang where it ends.
    const T1=unit(cross(n,abs(n[1])>.9?[1,0,0]:UP)),T2=cross(n,T1),count=20;for(let i=0;i<count;i++){const f=(i+rnd(-.4,.4))/count*TAU,e=plus(T1.map(v=>v*cos(f)),T2,sin(f)),big=i%3===0,len=floor(rnd(big?13:6,big?26:15)),r=r0*(big?rnd(.30,.46):rnd(.10,.22)),step=H*.036;let nn=n,q=plus(plus(p,n,r0*.30),e,r0*.8),d=unit(plus(plus(e,n,-.35),[0,-.15,0])),air=0;const line=[[...plus(p,n,r0*.9),r*.9],[...q,r]];
      for(let k=1;k<=len&&air<6;k++){const t=plus(q,d,step),hit=touch(part,plus(t,nn,step*1.6),nn.map(v=>-v),step*4.2)||touch(part,plus(t,d,step*.5),unit(plus(nn.map(v=>-v),d,-.9)),step*3),R=r*(1-k/(len+1))**.7+.04;
        if(hit){nn=unit(plus(nn,hit.n,1.6));q=plus(hit.p,hit.n,R*.25);air=0;d=plus(plus(d,[0,-.26,0]),shake(.55));d=unit(plus(d,nn,-dot(d,nn)));}else{const far=touch(part,t,nn.map(v=>-v),step*10);if(far){const e=plus(far.p,t,-1);d=unit(plus(d,unit(e),.9));q=plus(q,d,step);line.push([...q,R]);continue;}   // it bends towards the rock
          air++;q=plus(q,d,step);d=air<3?unit(plus(plus(d.map(v=>v*.6),nn,-.55),[0,-.5,0])):unit(plus([d[0]*.5,d[1]*.5-1,d[2]*.5],shake(.25)));}line.push([...q,R]);}if(line.length>3)limb(j,line,big?7:5,.4,0,foot);}
    seed=was;
  }
  const dead=(part,p,n,{high=6}={})=>{const j=PARTS.indexOf(part),r=high*.050,t=grow(plus(p,UP,-.5),unit(plus(UP,n,.35)),6,high,r,r*.3,()=>[0,.08,0],.13);limb(j,t,5,1,high,p[1]);for(let i=0;i<6;i++){const k=2+i%5,a=i*2.4+rnd(),b=grow(t[min(k,5)],unit([cos(a),rnd(.3,.9),sin(a)]),3,high*rnd(.16,.34),r*.42,r*.12,()=>[0,.12,0],.25);limb(j,b,4,1,high,p[1]);}};
  const grove=(part,p,n,{high=5}={})=>{const j=PARTS.indexOf(part),T=unit(cross(n,abs(n[1])>.9?[1,0,0]:UP)),B=cross(n,T),kind=rnd()<.5?1:0;for(let i=0;i<34;i++){const q=sqrt((i+.5)/34)*high*2.4,a=i*2.4,h=touch(part,plus(plus(plus(p,T,cos(a)*q),B,sin(a)*q),n,high*1.6),n.map(v=>-v),high*3.4);if(!h||h.n[1]<.2)continue;plant(j,plus(h.p,UP,-.3),high*rnd(.55,1)*(1-.45*q/(high*2.4)),rnd()<.8?kind:1-kind,{ao:.9,lean:[h.n[0]*.2,0,h.n[2]*.2]});}};
  const bush=(part,p,n,{high=1.6}={})=>{for(let i=0;i<5;i++)plant(PARTS.indexOf(part),plus(p,[rnd(-1,1)*high,-.2,rnd(-1,1)*high]),high*rnd(.6,1.1),2,{ao:.8});};

  // ---------- his landmarks: [part, from where, in which direction the rock is looked for, how high, how broad] ----------
  const places=!BIG?[]:[
    ['chest',[86,250,4],[0,-1,0],34,{wide:.95,tone:.42}],            // on the left shoulder, between neck and machine: seen from the hill
    ['chest',[-74,110,-150],[0,-.1,1],33,{tone:.35}],                 // out of the back
    ['foreL',[90,34,-16],[-1,-.25,.1],27,{tone:.6}],                  // over the bend of the left elbow
    ['shinR',[-110,22,6],[1,-.12,.05],27,{tone:.5}],                  // at the right knee, outside
    ['footL',[47,60,82],[0,-1,0],31,{wide:1.1,tone:.45}],             // on the left foot: seen from the camp
    ['pelvis',[-128,58,34],[1,-.35,-.15],25,{tone:.55}],              // on the right of the hips
    ['armR',[-80,-52,46],[1,-.2,-.5],22,{tone:.7}],                   // out of the right upper arm
    ['chest',[-76,250,-36],[0,-1,0],22,{wide:1.15,autumn:1}],         // the red one, behind the right shoulder
    ['footR',[-20,60,84],[0,-1,0],29,{wide:1.15,tone:.5}],            // on the right foot, over his toes
    ['foreR',[-30,-64,90],[.1,-.15,-1],20,{tone:.6}],                 // on the right forearm
    ['shinL',[40,-96,-110],[-.1,-.1,1],24,{tone:.4}],                 // out of the left calf
    ['chest',[74,92,-140],[-.05,-.15,1],19,{tone:.65}]                // a small one, lower on the back
  ].flatMap(([part,from,dir,high,more])=>{const p=ground(part,from,dir);return p&&!o.wishes.some(w=>w.part===part&&(w.kind||'old')==='old'&&hypot(...plus(w.p,p,-1))<70)?[{part,p,d:unit(dir),high,more}]:[];});   // (where another part wishes for an old one, in a crater or a cut, that one stands)
  holds=places.map(w=>[w.part,w.p]).concat(o.wishes.map(w=>[w.part,w.p]));
  for(const w of places){const q=touch(w.part,plus(w.p,w.d,-9),w.d,18);if(q)old(w.part,q.p,q.n,{high:w.high,...w.more});}
  for(const w of o.wishes){const h=w.high>60?w.high/10:w.high,q=touch(w.part,plus(w.p,w.n,9),w.n.map(v=>-v),18)||w,k=h?{high:h}:{};({old,dead,grove,bush}[w.kind]||old)(w.part,q.p,q.n,{...k,...(w.wide?{wide:w.wide}:{})});}

  // ==================== 3. the table: three rows of four numbers for each leafy ball, then for each tree ====================
  // ball: x y z, half width | joint + 64 * kind (0 a round tree far off, 1 a conifer far off, 2 a ball seen from near, 3 always, 4 only from far), tone (above 1: autumn), height above its root, how high its tree is | which way the crown looks there, how much sky it sees.
  // tree: x y z, high | joint + 64 * (0 round, 1 conifer), tone, half width, its sky | which way it leans, its own number.
  const W=2046;let book=new Float32Array(1<<22),rows=0;const row=(a,b,c,d,e,f,g,h,i,j,k,l)=>{if((rows+1)*12>book.length){const b=new Float32Array(book.length*2);b.set(book);book=b;}const o=rows++*12,B=book;B[o]=a;B[o+1]=b;B[o+2]=c;B[o+3]=d;B[o+4]=e;B[o+5]=f;B[o+6]=g;B[o+7]=h;B[o+8]=i;B[o+9]=j;B[o+10]=k;B[o+11]=l;},group=(j,p,cell=52)=>{const k=[j,...p.map(v=>floor(v/cell))].join();let g=groups.get(k);if(!g)groups.set(k,g={j,trees:[],balls:[],lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],high:0});return g;},room=(g,p,r)=>{for(let i=0;i<3;i++){g.lo[i]=min(g.lo[i],p[i]-r);g.hi[i]=max(g.hi[i],p[i]+r);}};
  // Fifty dead trunks at the edges of the woods.
  if(BIG){const edge=trees.filter(t=>t.kind===1&&t.h>2.2&&t.h<4.5);for(let i=0;i<54&&edge.length;i++){const t=edge[floor(rnd(0,edge.length))];if(t.kind===9)continue;t.kind=9;dead(PARTS[t.j],t.p,UP,{high:t.h*rnd(1.1,1.7)});}}
  for(const t of trees){if(t.kind===9)continue;const g=group(t.j,t.p);g.trees.push(t);g.high=max(g.high,t.h);room(g,plus(t.p,UP,t.h*.5),t.h*.8);}
  for(const b of balls){let g=groups.get(b[7]);if(!g)groups.set(b[7],g={j:b[0],trees:[],balls:[],lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],high:11});g.balls.push(b);room(g,b[1],b[2]*1.3);}
  const lots=[...groups.values()];for(const g of lots){g.far=[rows];
    for(const t of g.trees){const c=plus(plus(t.p,UP,t.kind===1?t.h*.5:t.kind===2?t.h*.35:t.h*.62),t.lean,t.h*.5);t.c=c;t.tn=t.fall?1+rnd():t.tone;t.rows=[rows];row(...c,t.kind===1?t.r:t.kind===2?t.h*.62:t.r,t.j+64*(t.kind===2?0:t.kind),t.tn,t.kind===2?0:t.h*.6,t.h,t.lean[0]*.5,1,t.lean[2]*.5,t.ao);}
    for(const b of g.balls)b[9]=-1;for(const b of g.balls){const [j,p,r,tone,up,n,ao,,near]=b;if(near)continue;b[9]=rows;row(...p,r,j+256,tone,up*.42,11,...n,ao);}g.far.push(rows);
    g.near=[rows];for(const b of g.balls){const [j,p,r,tone,up,n,ao,,near]=b;if(!near)continue;b[9]=rows;row(...p,r,j+128,tone,up*.42,11,...n,ao);}
    for(const t of g.trees)if(t.kind!==1){const a0=rnd(0,6),n=t.kind?5:11;for(let i=0;i<n;i++){const a=a0+i*2.4,e=i===0?.95:i<5?.55+rnd(-.15,.15):-.15+rnd(-.25,.2),q=sqrt(1-e*e)*(i===0?0:1),d=[cos(a)*q,e,sin(a)*q],r=t.r*rnd(.30,.52)*(t.kind?1.15:1);t.rows.push(rows);row(...plus(t.c,[d[0]*t.r*.80,d[1]*t.h*.26,d[2]*t.r*.80]),r,t.j+128,t.tn<1?max(0,min(.98,t.tn+rnd(-.10,.10))):t.tn,t.kind?0:t.h*(.62+.2*e),t.h,...unit(plus(d,UP,.25)),t.ao*(.80+.2*e));}}g.near.push(rows);
    g.stem=[rows];for(const t of g.trees)if(t.kind<2)t.rows.push(rows),row(...t.p,t.h,t.j+64*t.kind,t.tn,t.r,t.ao,...t.lean,rnd());g.stem.push(rows);
    g.at=new V3().fromArray(g.lo).add(new V3().fromArray(g.hi)).multiplyScalar(.5);g.wide=.5*hypot(...g.hi.map((v,i)=>v-g.lo[i]));}
  const night=[rows];for(const w of dark){const [j,p,r]=w;w[3]=rows;row(...p,r,j+192,0,0,11,0,1,0,1);}night.push(rows);
  const texels=Math.ceil(rows*3/W),sheet=new Float32Array(W*texels*4);sheet.set(book.subarray(0,rows*12));const map=new THREE.DataTexture(sheet,W,texels,THREE.RGBAFormat,THREE.FloatType);map.needsUpdate=true;

  // ==================== 4. how it looks ====================
  // How far each part's crowns lag behind his step, and swing after it: once for his whole round (18 s of the small one's time), from his walk alone.
  const ROUND=360,lags=new Float32Array(ROUND*J*3),lag=PARTS.map(()=>new V3());{const T=giantWalk.LOOP,at=[];for(let i=0;i<ROUND;i++){const p=giantWalk.pose(i*T/ROUND);at.push(PARTS.map(n=>{const q=p.at[n],m=giantWalk.spin(q.slice(3),/^(arm|fore|thigh|shin)/.test(n)?[0,-90,0]:/^foot/.test(n)?[0,0,50]:/^chest/.test(n)?[0,150,0]:[0,0,0]);return [q[0]+m[0],q[1]+m[1],q[2]+m[2]];}));}
    const h=T/ROUND,S=4,pull=(i,j)=>[0,1,2].map(q=>(at[(i+S)%ROUND][j][q]-2*at[i%ROUND][j][q]+at[(i-S+ROUND)%ROUND][j][q])/(S*h)**2),swing=Array.from({length:10},(_,k)=>Math.exp(-k*.30)*cos(k*.62));
    const all=at.map((_,i)=>PARTS.map((_,j)=>pull(i,j)));for(let i=0;i<ROUND;i++)for(let j=0;j<J;j++){const a=[0,0,0];swing.forEach((s,k)=>{const p=all[(i-S-k*3+ROUND*2)%ROUND][j];for(let q=0;q<3;q++)a[q]-=p[q]*s*.30;});const l=hypot(...a),m=.17/(l+230);for(let q=0;q<3;q++)lags[(i*J+j)*3+q]=a[q]*m;}}
  const own={...U,book:{value:map},lag:{value:lag},eye:{value:1000}},still=o.glsl.replace(/gl_FragCoord/g,'vec4(0.)').replace(/\bfwidth\(/g,'abs(');   // (the light and air of his world, for the points)
  const LIT=U.shadeMap?`float lit0(vec3 p,float wide){vec3 f=(fineMat*vec4(p,1.)).xyz,q=(shadeMat*vec4(p,1.)).xyz;bool fine=f.x>.01&&f.x<.99&&f.y>.01&&f.y<.99&&f.z<1.;if(fine)q=f;else if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.)return 1.;float s=0.;for(int i=0;i<5;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/5.)*wide/4096.;vec2 u=q.xy+vec2(cos(a),sin(a))*r;s+=step(q.z,fine?texture2D(fineMap,u).r:texture2D(shadeMap,u).r);}return s/5.;}float lit(vec3 p,float wide){return night>0.?lit0(p,wide)*smoothstep(0.,1.,(p.y-duskLine.x)/duskLine.y):lit0(p,wide);}/* NIGHT */`:'float lit(vec3 p,float wide){return 1.;}';
  const POINT=(shade)=>`#define HIM\nuniform mat4 joints[${J}];uniform vec3 lag[${J}];uniform float eye;uniform highp sampler2D book;${shade?'uniform float time;':still+(U.time&&/uniform float time/.test(still)?'':'uniform float time;')+LIT}
    // Wind, slow for the big ones, and what is left of his last step. up: how high above its root, high: how high the whole tree.
    vec3 sway(vec3 w,float up,float high,int j){float a=dot(w,vec3(.0021,.0010,.0017)),s=1./(1.+.10*high);return up*(vec3(.012,0.,-.008)*sin(time*2.*s+a)+vec3(.007,0.,.010)*cos(time*3.3*s+a*2.3)+lag[j]);}
    struct Ball{vec3 w;float R,K,cone,kind,tone,ao;vec3 n,seed;};
    ivec2 cell(float id){int i=int(id+.5)*3;return ivec2(i%${W},i/${W});}
    // Its corner: position is where on the shield (z: how far it bulges).
    Ball ball(float id,vec3 corner){ivec2 at=cell(id);vec4 A=texelFetch(book,at,0),B=texelFetch(book,at+ivec2(1,0),0),C=texelFetch(book,at+ivec2(2,0),0);Ball b;b.kind=floor(B.x/64.);int j=int(B.x-64.*b.kind+.5);mat4 M=modelMatrix*joints[j];b.K=length(M[1].xyz);vec3 up=M[1].xyz/b.K,c=(M*vec4(A.xyz,1.)).xyz;c+=sway(c,B.z,B.w,j)*b.K;
      float own=fract(dot(A.xyz,vec3(7.13,3.71,5.37)));${shade?'float g=0.;':'float g=smoothstep(15.,32.,B.w*b.K*eye/distance(c,cameraPosition)*(.8+.4*own));'}
      b.R=A.w*(b.kind<.5?mix(1.,.72,g):b.kind<1.5?1.-g:b.kind<2.5?g:b.kind<3.5?1.:mix(1.,.80,g));b.tone=B.y;b.ao=C.w*(b.kind>3.5?mix(1.,.45,g):1.);b.n=mat3(M)*C.xyz/b.K;b.seed=A.xyz+own*40.;
      vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),Z=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);b.cone=0.;float tall=1.;
      if(b.kind>.5&&b.kind<1.5){vec3 u=up-Z*dot(up,Z);float l=length(u);if(l>.05){Y=u/l;X=cross(Y,Z);}b.cone=smoothstep(.25,.7,l);tall=mix(1.,B.w*.5/A.w*l,b.cone);}
      b.w=c+(X*corner.x+Y*corner.y*tall+Z*corner.z)*b.R*b.K;return b;}\n`;
  const add=(m,order)=>{m.frustumCulled=false;m.renderOrder=order;return m;},list=(geometry,n)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(max(1,n)),1);a.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('id',a);return a;};
  const most=k=>lots.reduce((s,g)=>s+g[k][1]-g[k][0],0),material=(o)=>new THREE.ShaderMaterial({uniforms:own,...o});

  // ---------- leaves ----------
  const gLeaf=new THREE.InstancedBufferGeometry(),R6=1.12;gLeaf.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.55,...[0,1,2,3,4,5].flatMap(i=>[cos(i/6*TAU)*R6*1.0,sin(i/6*TAU)*R6,-.10])],3));gLeaf.setIndex([1,2,3,4,5,6].flatMap(i=>[0,i,i%6+1]));const idLeaf=list(gLeaf,most('far')+most('near'));
  const leaves=add(new THREE.Mesh(gLeaf,material({alphaToCoverage:true,vertexShader:POINT()+`attribute float id;varying vec2 vC;varying vec3 vS,vO,vA,vT,vShine;varying vec4 vI;
    void main(){Ball b=ball(id,position);vShine=night>0.?nightGlow(b.w,b.n)*(.4+.6*b.ao):vec3(0.);/* NIGHT */vC=position.xy;vS=b.seed;vO=b.n;float s=lit(b.w+sun*b.R*b.K*.95,4.),far=1.-haze(b.w);vA=air(vec3(0.),b.w);vI=vec4(b.R,b.cone,s*mix(.55,1.,b.ao),b.ao);
      vec3 c=b.kind>.5&&b.kind<1.5?mix(vec3(.013,.030,.014),vec3(.036,.062,.021),b.tone):mix(vec3(.017,.036,.011),vec3(.068,.092,.023),b.tone*b.tone*.6+b.tone*.4);if(b.tone>1.)c=mix(vec3(.070,.025,.012),vec3(.088,.060,.018),fract(b.tone));vT=c*far;gl_Position=b.R<.001?vec4(0.,0.,2.,1.):projectionMatrix*viewMatrix*vec4(b.w,1.);}`,
    fragmentShader:'#define HIM\n'+o.glsl+`varying vec2 vC;varying vec3 vS,vO,vA,vT,vShine;varying vec4 vI;
    void main(){vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),Z=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
      float r=length(vC);vec3 n=vC.x*X+vC.y*Y+sqrt(max(0.,1.-r*r))*Z,P=vS+(vC.x*X+vC.y*Y+(.8-.8*r*r)*Z)*vI.x;vec4 h=grain(vS*3.+n*1.7),g=grain(P/.56),f=grain(P/.21+5.),l=grain(P/.075+3.);   // the crown's own bulges (they stay when it is far), heaps of twigs, leaves
      float e=1.-r+(h.a-.5)*1.5+(g.a-.5)*1.05+(f.a-.5)*.80+(l.a-.5)*.60-.17;if(vI.y>0.){float y=vC.y*.5+.5,w=(1.-y)*(.70+.30*fract(-y*7.+vS.x));e=mix(e,w-abs(vC.x)+(f.a-.5)*.35,vI.y);n=normalize(mix(n,vC.x/max(w,.1)*X*.8+Z*.6+vec3(0.,.35,0.),vI.y));}
      float a=clamp(e/max(fwidth(e),.004)+.5,0.,1.);if(a<.1)discard;
      vec3 N=normalize(mix(n,vO,.55)-h.xyz*.30-g.xyz*.24-f.xyz*.24-l.xyz*.20);float deep=smoothstep(.30,.70,h.a*.20+g.a*.27+f.a*.26+l.a*.27),d=dot(N,sun),under=vI.w*smoothstep(-.9,.9,N.y+.35*n.y);
      vec3 light=sunCol*vI.z*(max(0.,d*.80+.20)+.30*pow(max(0.,-dot(Z,sun)),2.)*(1.-.6*deep))+(skyCol*(.40+.40*N.y)+vec3(.035,.045,.015)*day)*under+(night>0.?vShine*(.35+.65*under):vec3(0.));/* NIGHT */
      gl_FragColor=vec4(show(vT*mix(vec3(.26,.30,.34),vec3(1.50,1.40,1.10),deep)*light+vA),a);}`})),1);

  // ---------- stems, and the branches of the conifers from near ----------
  const gStem=new THREE.InstancedBufferGeometry();{const p=[],n=[],q=[],id=[],S=5;for(const y of [0,.5,1])for(let k=0;k<=S;k++){const a=k/S*TAU;p.push(cos(a),y,sin(a));n.push(cos(a),0,sin(a));q.push(0,0);}for(let i=0;i<2;i++)for(let k=0;k<S;k++){const a=i*(S+1)+k,b=a+S+1;id.push(a,b,a+1,a+1,b,b+1);}
    const T=7,M=12;for(let t=0;t<T;t++){const y=.13+.80*(t/T),wide=(1-y)**.85*1.06,b=p.length/3;p.push(0,min(1,y+.19),0);n.push(0,1,0);q.push(1,0);for(let k=0;k<M;k++){const a=(k+t*.37)/M*TAU,s=k%2?1:.62,dy=k%2?-.045:.012;p.push(cos(a)*wide*s,y+dy,sin(a)*wide*s);n.push(cos(a)*.8,.6,sin(a)*.8);q.push(1,k%2?1:.55);}for(let k=0;k<M;k++)id.push(b,b+1+(k+1)%M,b+1+k);}
    gStem.setAttribute('position',new THREE.Float32BufferAttribute(p,3));gStem.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));gStem.setAttribute('what',new THREE.Float32BufferAttribute(q,2));gStem.setIndex(id);}
  const idStem=list(gStem,most('stem')),stems=add(new THREE.Mesh(gStem,material({side:THREE.DoubleSide,vertexShader:POINT()+`attribute float id;attribute vec2 what;varying vec3 vP,vN,vA,vT,vShine;varying vec3 vI;
    void main(){ivec2 at=cell(id);vec4 A=texelFetch(book,at,0),B=texelFetch(book,at+ivec2(1,0),0),C=texelFetch(book,at+ivec2(2,0),0);float kind=floor(B.x/64.),h=A.w,own=fract(dot(A.xyz,vec3(7.13,3.71,5.37)));int j=int(B.x-64.*kind+.5);mat4 M=modelMatrix*joints[j];float K=length(M[1].xyz);vec3 c=(M*vec4(A.xyz,1.)).xyz;
      float g=smoothstep(15.,30.,h*K*eye/distance(c,cameraPosition)),y=position.y,on=what.x>.5?kind:1.,wood=h*.020*(1.-.65*y);float t=C.w*6.28;mat2 T=mat2(cos(t),sin(t),-sin(t),cos(t));vec3 p=what.x>.5?vec3(T*position.xz*B.z*1.12,0.).xzy:vec3(position.xz*wood*(1.+.6*smoothstep(.12,0.,y)),0.).xzy;p.y=y*h*(kind<.5?.66:.97);p.xz+=C.xz*y*y*h*.9;
      vec3 w=(M*vec4(A.xyz+p*(on*step(.001,g))*mix(.7,1.,g),1.)).xyz;w+=sway(c,p.y,h,j)*K;vN=mat3(M)*normal/K;vP=A.xyz+p;vI=vec3(what,lit(w+sun*K*(what.x>.5?.25*B.z:.2),4.)*mix(.5,1.,B.w));vA=air(vec3(0.),w);vShine=night>0.?nightGlow(w,normalize(vN)):vec3(0.);/* NIGHT */vT=(what.x>.5?mix(vec3(.020,.043,.019),vec3(.055,.088,.029),B.y)*mix(.35,1.25,what.y)*mix(.65,1.1,y):mix(vec3(.075,.060,.045),vec3(.13,.115,.095),own)*mix(.35,1.,B.w))*(1.-haze(w));gl_Position=g<.001?vec4(0.,0.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:'#define HIM\n'+o.glsl+`varying vec3 vP,vN,vA,vT,vShine;varying vec3 vI;void main(){vec4 f=grain(vP/.15),g=grain(vP/.42+3.);if(vI.x>.5&&f.a*.6+g.a*.4<.10+.42*vI.y)discard;vec3 n=normalize(vN);if(!gl_FrontFacing&&vI.x<.5)n=-n;n=normalize(n-f.xyz*.25-g.xyz*.2);
      gl_FragColor=vec4(show(vT*(.45+1.1*f.a)*(sunCol*vI.z*max(0.,dot(n,sun)*.8+.2)+skyCol*(.42+.36*n.y)+(night>0.?vShine:vec3(0.)))+vA),1.);}`})),1);

  // ---------- the wood of the ancient ones, their roots, the dead ----------
  const gWood=new THREE.BufferGeometry();gWood.setAttribute('position',new THREE.Float32BufferAttribute(bark.p,3));gWood.setAttribute('normal',new THREE.Float32BufferAttribute(bark.n,3));gWood.setAttribute('grainy',new THREE.Float32BufferAttribute(bark.g,4));gWood.setAttribute('sort',new THREE.Float32BufferAttribute(bark.s,4));gWood.setIndex(bark.i);
  const wood=add(new THREE.Mesh(gWood,material({side:THREE.DoubleSide,vertexShader:POINT()+`attribute vec4 grainy,sort;varying vec3 vW,vN,vG,vL;varying vec2 vI;void main(){int j=int(grainy.w+.5);mat4 M=modelMatrix*joints[j];float K=length(M[1].xyz);vec4 w=M*vec4(position,1.);w.xyz+=sway(w.xyz,sort.y*.42,sort.z,j)*K*step(.01,sort.z);vW=w.xyz;vN=mat3(M)*normal;vL=normal;vG=grainy.xyz;vI=vec2(sort.x,sort.w);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:'#define HIM\n'+o.glsl+`varying vec3 vW,vN,vG,vL;varying vec2 vI;void main(){vec4 a=grain(vG*vec3(1.6,1.6,1.3)),b=grain(vG*vec3(4.6,4.6,3.6)+4.),c=grain(vG*vec3(12.,12.,14.)+2.);vec3 n=normalize(normalize(vN)-a.xyz*.34-b.xyz*.32-c.xyz*.26);float groove=smoothstep(.25,.62,a.a*.45+b.a*.35+c.a*.2);
      vec3 k=mix(vec3(.038,.029,.021),vec3(.150,.126,.098),groove);k=mix(k,k*vec3(1.05,.95,.82),vI.x);if(vI.x>.8)k=mix(vec3(.30,.28,.25),vec3(.47,.44,.39),groove);else k=mix(k,vec3(.052,.080,.020)*(.35+1.2*b.a),smoothstep(.45,.75,normalize(vL).y*.62+a.a*.40+b.a*.30)*.9);
      gl_FragColor=vec4(show(air(k*(sunCol*max(0.,dot(n,sun))*sunlight(vW,normalize(vN))+skyCol*(.40+.30*n.y)*mix(.5,1.,groove)+(night>0.?nightGlow(vW,n):vec3(0.))/* NIGHT */),vW)),1.);}`})),1);

  // ---------- what hangs: sheets of creepers, moss and roots, each of many strings of their own length ----------
  const gHang=new THREE.InstancedBufferGeometry();{const p=[],id=[],n=7;for(let i=0;i<=n;i++)for(let k=0;k<3;k++)p.push(k-1,i/n,k===1?.16:0);for(let i=0;i<n;i++)for(let k=0;k<2;k++){const a=i*3+k;id.push(a,a+3,a+1,a+1,a+3,a+4);}gHang.setAttribute('position',new THREE.Float32BufferAttribute(p,3));gHang.setIndex(id);
    const from=[],how=[],rest4=[];for(const h of hangs){const a=h.t===undefined?0:idx[h.t],b=h.t===undefined?0:idx[h.t+1],c=h.t===undefined?0:idx[h.t+2],u=rnd(.1,.6),q=h.at||plus(onto(a,b,c,u,(1-u)*rnd(.2,.8)),h.n,.15),moss=h.rim&&!h.w,top=h.Y===undefined?99:h.Y-4,l=min(top,h.l||(moss?rnd(.7,2.2):(h.rim?rnd(4,9)+rnd()**3*13:rnd(3,8)+rnd()**4*14)*(.6+1.4*ease(.5,.75,h.w)))),wide=h.wide||(moss?rnd(1.8,3.8):rnd(2.2,5.5)*(l>12?1.3:1));if(l<.6)continue;
      from.push(...q,h.j);how.push(atan2(h.n[0],h.n[2]),l,wide*.5,(moss?2:h.rim?0:1)+rnd(0,.98));rest4.push(h.high||0,h.H||0,rnd(0,40),h.at?.5:min(1,.55+.45*h.n[1]+.3));}
    gHang.setAttribute('from',new THREE.InstancedBufferAttribute(new Float32Array(from),4));gHang.setAttribute('how',new THREE.InstancedBufferAttribute(new Float32Array(how),4));gHang.setAttribute('rest',new THREE.InstancedBufferAttribute(new Float32Array(rest4),4));gHang.instanceCount=from.length/4;}
  const curtains=add(new THREE.Mesh(gHang,material({side:THREE.DoubleSide,alphaToCoverage:true,vertexShader:POINT()+`attribute vec4 from,how,rest;varying vec3 vA,vT,vN;varying vec4 vU;varying vec2 vS;void main(){int j=int(from.w+.5);mat4 M=modelMatrix*joints[j];float K=length(M[1].xyz),kind=floor(how.w),own=fract(how.w),v=position.y,L=how.y;vec3 out0=vec3(sin(how.x),0.,cos(how.x)),side=vec3(out0.z,0.,-out0.x);
      vec3 p=(M*vec4(from.xyz+side*position.x*how.z+out0*(.25+how.z*position.z+.10*L*v*(1.-v)),1.)).xyz,down=normalize(mix(-M[1].xyz/K,vec3(0.,-1.,0.),.55));p+=sway(p,rest.x*.42,rest.y,j)*K*step(.01,rest.y);
      p+=down*L*v*K+(vec3(sin(time*.55+own*9.+p.x*.004),0.,cos(time*.47+own*7.+p.z*.004))*.035*v*v+lag[j]*-.0+lag[j]*v*v*1.4)*L*K;vU=vec4(position.x*how.z,v*L,L,rest.z);vS=vec2(kind,position.x);vN=normalize(mat3(M)*(out0+side*position.x*.7+vec3(0.,.25,0.)));float far=1.-haze(p);vA=air(vec3(0.),p);float s=lit(p+vN*K*.9+sun*K*.5,4.);
      vec3 c=kind<.5?mix(vec3(.026,.050,.013),vec3(.072,.098,.024),own):kind<1.5?mix(vec3(.060,.048,.034),vec3(.110,.092,.062),own):mix(vec3(.040,.068,.016),vec3(.092,.118,.030),own);vec3 n=normalize(vN);vT=c*far*(sunCol*s*max(0.,dot(n,sun)*.75+.25)+skyCol*(.45+.2*n.y)*rest.w+(night>0.?nightGlow(p,n):vec3(0.))/* NIGHT */);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'#define HIM\n'+o.glsl+`varying vec3 vA,vT,vN;varying vec4 vU;varying vec2 vS;void main(){float x=vU.x+vU.w,v=vU.y,L=vU.z;vec4 q=grain(vec3(x/2.,v/2.6,vU.w+11.));x+=(q.a-.5)*.9;vec4 a=grain(vec3(x/.55,v/9.,vU.w)),b=grain(vec3(x/.13,v/4.,vU.w+3.)),l=grain(vec3(x/.12,v/.13,vU.w+7.));float own=grain(vec3(x/.62,vU.w,2.)).a*.6+grain(vec3(x/.13,vU.w,5.)).a*.4,end=L*(.12+1.25*own*smoothstep(.0,.35,1.-abs(vU.x)/max(.01,.5*L+1.)));
      float strand=a.a*.50+b.a*.50+(vS.x>.5&&vS.x<1.5?(l.a-.5)*.12:(l.a-.5)*.62),e=strand-(vS.x>1.5?.36:vS.x>.5?.52:.44)-.35*smoothstep(.45,1.,abs(vS.y)+.5*(q.a-.5))-.22*smoothstep(.55,1.,v/max(end,.01))-.6*step(end,v);
      float al=clamp(e/max(fwidth(e),.012)+.5,0.,1.);if(al<.1)discard;gl_FragColor=vec4(show(vT*(.35+1.3*smoothstep(.35,.75,b.a*.5+l.a*.5))*(1.-.25*v/L)+vA),al);}`})),1);

  // ---------- their shadow: every far tree and every ball of the ancient ones, as shields that face the sun ----------
  const gShade=new THREE.InstancedBufferGeometry();gShade.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));gShade.setIndex([0,1,2,0,2,3]);{const id=[];for(const g of lots)for(let i=g.far[0];i<g.far[1];i++)id.push(i);for(let i=night[0];i<night[1];i++)id.push(i);gShade.setAttribute('id',new THREE.InstancedBufferAttribute(new Float32Array(id),1));}
  const shade=add(new THREE.Mesh(gShade,material({vertexShader:POINT(1)+'attribute float id;varying vec3 vC;varying vec3 vS;void main(){Ball b=ball(id,position);vC=vec3(position.xy,b.cone);vS=b.seed+position*b.R*1.2;gl_Position=projectionMatrix*viewMatrix*vec4(b.w,1.);}',
    fragmentShader:'precision highp sampler3D;uniform sampler3D grainMap;varying vec3 vC;varying vec3 vS;void main(){float g=texture(grainMap,vS/16.).a-.5,e=mix(1.02-length(vC.xy)+g*.8,(1.-vC.y)*.5-abs(vC.x)+g*.2,vC.z);if(e<0.)discard;gl_FragColor=vec4(1.);}'})),0);shade.matrixAutoUpdate=false;

  // ==================== 5. once a picture ====================
  const eyes=new THREE.Frustum(),both=new THREE.Matrix4(),ball=new THREE.Sphere(),slow=giantSized(size).slow,stats={};
  const lagTurn=new THREE.Matrix3(),lotAt=PARTS.map(()=>new THREE.Matrix4());let told=[],oldest=0,toldAs=[];   // LIGHT: which lots were seen in the last picture and how near; as long as that stays, so do the lists
  function live(t=0,cam,height=1440){shade.matrix.copy(U.turned.value);shade.matrixWorldNeedsUpdate=true;
    const u=(((t*slow/giantWalk.LOOP)%1+1)%1)*ROUND,i=floor(u)%ROUND,k=(i+1)%ROUND,f=u-floor(u),turn=U.turned.value;lagTurn.setFromMatrix4(turn);for(let j=0;j<J;j++){const a=(i*J+j)*3,b=(k*J+j)*3;lag[j].set(lags[a]+(lags[b]-lags[a])*f,lags[a+1]+(lags[b+1]-lags[a+1])*f,lags[a+2]+(lags[b+2]-lags[a+2])*f).applyMatrix3(lagTurn).multiplyScalar(1/size);}
    let n=0,m=0;const A=idLeaf.array,B=idStem.array,eye=own.eye.value=cam?cam.projectionMatrix.elements[5]*height/2:1;if(cam)eyes.setFromProjectionMatrix(both.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const lost=U.him&&U.him.value.w>.9;
    for(let j=0;j<J;j++)lotAt[j].multiplyMatrices(turn,U.joints.value[j]);/* LIGHT: once for each part, not for each lot */const seen=[];for(const g of lots){ball.center.copy(g.at).applyMatrix4(lotAt[g.j]);ball.radius=g.wide*size;if(cam&&!eyes.intersectsSphere(ball)||lost&&ball.center.y>780*size)continue;g.far1=cam?ball.center.distanceTo(cam.position)-ball.radius:1e9;seen.push(g);}
    // LIGHT: the same lots, each as near as before (and sorted within the last half second): nothing to do.
    let same=cam&&seen.length===told.length&&++oldest<30,state=(g)=>(g.far1<100?2:0)+(g.high*size*eye*1.05/max(1,g.far1)>15?1:0);for(let i=0;same&&i<seen.length;i++)same=seen[i]===told[i]&&state(seen[i])===toldAs[i];if(same)return;told=cam?seen.slice():[];toldAs=told.map(state);oldest=0;
    seen.sort((a,b)=>a.far1-b.far1);   // the nearest first: they hide the others before those are painted
    stats.close=[0,0];   // (so many of them stand within 100 m of the eye)
    for(const g of seen){if(g.far1<100)stats.close=null;else if(!stats.close)stats.close=[n,m];if(g.high*size*eye*1.05/max(1,g.far1)>15){for(let q=g.near[0];q<g.near[1];q++)A[n++]=q;for(let q=g.stem[0];q<g.stem[1];q++)B[m++]=q;}for(let q=g.far[0];q<g.far[1];q++)A[n++]=q;}
    gLeaf.instanceCount=n;gStem.instanceCount=m;leaves.visible=n>0;stems.visible=m>0;for(const [a,c] of [[idLeaf,n],[idStem,m]]){a.clearUpdateRanges();a.addUpdateRange(0,c);a.needsUpdate=c>0;}stats.leaves=n;stats.stems=m;if(!stats.close)stats.close=[n,m];}
  live(0);
  stats.trees=trees.length;stats.rows=rows;stats.balls=balls.length;stats.hangs=gHang.instanceCount;stats.wood=bark.i.length/3;stats.shade=gShade.attributes.id.count;stats.lots=lots.length;
  const woods=i=>{const h=rest[PARTS[info[i*4]]],k=i*3,x=pos[k]+h[0],y=pos[k+1]+h[1],z=pos[k+2]+h[2];return !BARE[info[i*4]]&&wooded(x,y,z)>.40;};   // (nothing small where the woods stand)
  // Where his machines sit nothing grows (tech.js calls this whenever he puts others on). list: {part: its number, has(p, how much wider, how far before it): is this place in there?}. What stands in there is hidden, what would hang into it is cut short.
  const hidden=[],lengths=gHang.attributes.how.array.slice(),whole=gWood.index.array.slice();
  function free(list=[]){stats.clear=list;const at=PARTS.map((_,j)=>list.filter(h=>h.part===j)),has=(j,...a)=>at[j].some(h=>h.has(...a)),hide=q=>{const o=q*12+3;if(sheet[o]){hidden.push(o,sheet[o]);sheet[o]=0;}};
    for(let i=0;i<hidden.length;i+=2)sheet[hidden[i]]=hidden[i+1];hidden.length=0;
    for(const t of trees)if(t.rows&&at[t.j].length&&(has(t.j,t.p,.3)||has(t.j,t.c,-1.5)))t.rows.forEach(hide);for(const b of balls)if(b[9]>=0&&at[b[0]].length&&has(b[0],b[1],b[2]*.5,40))hide(b[9]);for(const w of dark)if(at[w[0]].length&&has(w[0],w[1],0,40))hide(w[3]);
    const F=gHang.attributes.from.array,H=gHang.attributes.how.array;H.set(lengths);for(let i=0;i<H.length;i+=4){const j=F[i+3];if(!at[j].length)continue;const p=[F[i],F[i+1],F[i+2]],l=lengths[i+1];if(has(j,p,.6)){H[i+1]=0;continue;}for(let k=1;k<9;k++)if(has(j,[p[0],p[1]-l*k/8,p[2]],-.5)){H[i+1]=min(l,1.6+l*(k-1)/8);break;}}
    const X=gWood.index.array,G=gWood.attributes.grainy.array,P=gWood.attributes.position.array,seen=new Int8Array(P.length/3),inside=i=>{if(!seen[i]){const j=G[i*4+3];seen[i]=at[j].length&&has(j,[P[i*3],P[i*3+1],P[i*3+2]],.3,34)?1:-1;}return seen[i]>0;};X.set(whole);for(let i=0;i<X.length;i+=3)if(inside(X[i])||inside(X[i+1])||inside(X[i+2]))X[i+1]=X[i+2]=X[i];
    map.needsUpdate=true;gHang.attributes.how.needsUpdate=gWood.index.needsUpdate=true;stats.hidden=hidden.length/2;}
  return {meshes:[leaves,stems,wood,curtains],shades:[shade],live,woods,free,stats,trees,logs,wood,balls,lots,own/* MIDDLE: for src/giant/trees.js, which draws them as trees */};
};
