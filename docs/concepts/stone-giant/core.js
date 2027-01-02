// The core in his open waist: it holds his two halves together. Six versions (giantCores), changed at run time with kind('B').
// giantGap: how chest and hips end, so that there is nothing between them. giantCore(THREE,{kind,look}) -> {group,set(pose,time),kind,...}: put the group into his; set it with each pose. All in his own units (1000 high).
const giantCores=[
  {id:'A',name:'As drawn',line:'A lump of glowing red stone with black cracks, floating alone.'},
  {id:'B',name:'Rings',line:'A small bright core inside three broken stone rings with carved signs.'},
  {id:'C',name:'Shards',line:'The stones of his missing waist float round the core and breathe.'},
  {id:'D',name:'Crystal',line:'A long red crystal, tied to chest and hips by threads of light.'},
  {id:'E',name:'Old machine',line:'A ball of dark plates that opens a little with every step.'},
  {id:'F',name:'Machine and stones',line:'The old machine, with the stones of his waist floating round it.'}];

// ==================== 1. the gap ====================
const giantGap=(all=>{const g=all();return Object.assign(g,{source:all,own:g.bare});})(()=>{
  const {sin,cos,atan2,hypot,abs,max,min,PI}=Math,D=PI/180,add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a);return a.map(v=>v/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  // A vault: its corners at the height y0, hollowed by hx (seen from the front) and hz (from the side); side 1: up into the chest, -1: down into the hips. rx, rz: his half width and depth there; front: how high its front rim is in the middle, and how much more at its corners; gate: a second low place: where round him, how much lower.
  const vault=(side,y0,hx,hz,rx,rz,front,gate)=>{const Q=.6,soft=k=>{k=max(0,min(1,k));return k*k*(3-2*k);},f=(x,z)=>{const h=y0+side*(hx*(1-(x/rx)**2)+hz*(1-(z/rz)**2))+(gate?gate[1]*soft(1.6-abs(atan2(x/rx,z/rz)/D-gate[0])/22)*soft(hypot(x/rx,z/rz)*2.5):0);return h+(front[0]+front[1]*(x/rx)**2-h)*soft((z/rz+.05)/.6);},top=y0+side*(hx+hz+Q*Q*hx);
    return {side,f,top,rx,rz,
      // One slab's end: flat, along the vault where the slab stands; and a piece broken off its rim.
      planes(p,rnd){const through=(n,x,z,d)=>[n,n[0]*x+n[1]*f(x,z)+n[2]*z+d,1],[x,,z]=p,X=x*Q,Z=z*Q,gx=(f(X+1,Z)-f(X-1,Z))/2,gz=(f(X,Z+1)-f(X,Z-1))/2,out=unit([x/rx**2,0,z/rz**2]),t=rnd(-1.1,1.1);
        const main=through(unit([side*gx+rnd(-.08,.08),-side,side*gz+rnd(-.08,.08)]),X,Z,rnd(-3,3));return side*(p[1]-y0)<58?[main,through(unit([out[0]-t*out[2],-side*rnd(1.3,2.6),out[2]+t*out[0]]),x,z,-rnd(2,9))]:[main];},
      // The dark kernel behind the slabs follows the vault; its last ring closes to a point.
      bed(p,last){if(last){p[0]=p[2]=0;p[1]=top+side*18;}else p[1]=side*max(side*p[1],side*f(p[0],p[2])+17);}};};
  const chest=vault(1,22,26,20,86,62,[72,-60]),hips=vault(-1,100,26,32,88,60,[18,24],[128,-26]);

  // ---------- the hands that hold the core: a few long stones that grow from both rims and bend in, tip to tip, open to the front ----------
  // Each: where round him it stands (0: front, 90: his left), how much it leans on its way, where its tip ends (height), how wide it begins and ends (half), and 1: whole, 0: its tip broken off, between: cracked through there.
  const UP=[[83,-3,699,27,11,1],[127,9,703,29,13,.40],[-172,-5,717,30,17,0],[-121,-9,702,28,12,1],[-79,2,701,27,11,1]],DOWN=[[90,-2,675,21,10,1],[177,3,671,24,12,.42],[-150,3,662,24,15,0],[-114,-4,677,25,12,1],[-78,0,671,25,12,1]];
  function fingers(part,list){let k=part==='chest'?5:23;const rnd=(a=-1,b=1)=>{k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
    const up=part==='chest',home=up?687:565,out=[];
    // The middle line, from inside the rock to the tip: [height, half width there, half depth]; every stone lies on it.
    const line=up?[[776,92,67],[738,86,61],[699,72,53]]:[[588,90,66],[632,88,62],[677,72,53]],at=(a,y)=>{const [A,B,C]=line,u=(y-A[0])/(C[0]-A[0]),m=(B[0]-A[0])/(C[0]-A[0]),q=i=>{const l=(u-m)*(u-1)/((0-m)*(0-1)),n=u*(u-1)/(m*(m-1)),r=u*(u-m)/(1-m);return A[i]*l+B[i]*n+C[i]*r;},s=sin(a),c=cos(a),r=((abs(s)/q(1))**2.5+(abs(c)/q(2))**2.5)**(-1/2.5);return [s*r,y,c*r];};
    list.forEach(([deg,lean,tip,w0,w1,kind],i)=>{const n=kind>0&&kind<1?2:1,broken=!kind;const a0=deg*D,a1=a0+lean*D,y0=line[0][0],K=n===2?[0,kind,1]:[0,1],bow=rnd(-.05,.05),P=u=>at(a0+(a1-a0)*u+bow*sin(PI*u),y0+(tip-y0)*u),wide=u=>w0+(w1-w0)*u**1.15,thick=u=>19-11.5*u**.85;
      const frame=u=>{const T=unit(add(P(min(1,u+.05)),P(max(0,u-.05)),-1)),p=P(u),O0=unit([p[0]/line[1][1]**2,0,p[2]/line[1][2]**2]),O=unit(add(O0,T,-dot(O0,T)));return {p,T,O,S:cross(T,O)};},cuts=K.map(u=>{const {p,T}=frame(u),e=unit(add(T,[rnd(),rnd(),rnd()],.22));return [e,dot(e,p)];});
      for(let j=0;j<n;j++){const u0=K[j],u1=K[j+1],A=frame(u0),B=frame(u1),M=frame((u0+u1)/2),last=j===n-1,pl=[],wall=(n,p,s=1)=>{const e=unit(n);pl.push([e,dot(e,p),s]);},tilt=()=>[rnd()*.07,rnd()*.07,rnd()*.07];
        for(const u of [u0+(u1-u0)*.12,(u0+u1)/2,u1-(u1-u0)*.1]){const G=frame(u);wall(add(G.O,tilt()),add(G.p,G.O,thick(u)*rnd(.95,1.05)));}   // its back, bent
        wall(add(M.O.map(v=>-v),tilt()),add(M.p,M.O,-thick((u0+u1)/2)*.95));   // its inner side
        for(const s of [1,-1]){const a=add(A.p,A.S,s*wide(u0)),b=add(B.p,B.S,s*wide(u1)),E=unit(add(b,a,-1)),q=M.S.map(v=>v*s),nn=add(q,E,-dot(q,E)),mid=add(add([0,0,0],a,.5),b,.5);wall(add(nn,tilt()),mid);
          for(const o of [1,-1]){const u=(u0+u1)/2,c=add(mid,M.O,o*thick(u));wall(add(add(unit(nn),M.O,o*rnd(.9,1.3)),tilt()),add(c,unit(nn),-wide(u)*rnd(.22,.42)));}}
        const [e0,d0]=cuts[j],[e1,d1]=cuts[j+1];pl.push([e0.map(v=>-v),-d0-(j?.9:0),0]);
        if(!last)pl.push([e1,d1-.9,0]);
        else if(broken){wall(add(B.T,add([0,0,0],B.S,rnd(.5,.8)*(i%2?1:-1))),B.p);wall(add(add(B.T,B.S,-rnd(.7,1.1)*(i%2?1:-1)),B.O,.4),add(B.p,B.T,2));}   // broken off
        else{const h=i%2?1:-1;wall(add(B.T,tilt()),B.p);wall(add(B.T,B.S,h*rnd(.9,1.3)),add(B.p,B.S,h*wide(u1)*.35));wall(add(B.T,B.S,-h*rnd(1.6,2.4)),add(B.p,B.S,-h*wide(u1)*.7));wall(add(B.T,B.O,rnd(1.1,1.6)),add(B.p,B.O,thick(u1)*.35));wall(add(B.T,B.O,-rnd(.8,1.2)),add(B.p,B.O,-thick(u1)*.6));}   // a worn point, askew
        out.push({seed:(up?3100:3700)+i*37+j*11,planes:pl.map(([n,d,s])=>[n,d-n[1]*home,s]),middle:add(M.p,[0,-home,0]),fine:5,worn:1.6,rough:.95,chips:last?1:2});}});
    return out;}
  return {chest,hips,
    shapes(s){s.waist=[];   // draws: what these parts once took of the common chance; it is still taken, so that the rest of him stays stone by stone the same
      s.chest[0]={...s.chest[0],vault:chest,draws:844,rough:1.4,chips:0,ring:[[34,0,0,84,60,2.6],[58,0,0,92,66,2.7],[86,0,0,105,75,2.8],[112,0,0,118,81,3],[134,0,-2,122,80,3],[170,0,-6,98,62,2.7],[202,0,-6,50,42,2.5]],rows:[[84,8,0],[113,7,38],[143,5,-32],[177,6,30]]};
      s.pelvis[0]={...s.pelvis[0],vault:hips,draws:686,rough:1.4,chips:0,ring:[[-84,0,2,60,52,2.6],[-56,0,0,90,64,2.8],[-16,0,0,113,76,3],[12,0,0,111,75,3],[32,0,0,103,70,2.9],[60,0,0,93,64,2.8],[100,0,0,80,56,2.7]],rows:[[-64,6,30],[-24,7,0],[32,8,0]]};
      s.chest.push({rock:[4,chest.top+11,-3],half:[25,17,21],corner:2.6,faces:15},...fingers('chest',UP));s.pelvis.push({rock:[-5,hips.top-11,4],half:[26,17,21],corner:2.6,faces:15},...fingers('pelvis',DOWN));
      // The thighs begin lower, so that no swing brings them up through the bowl.
      s.thigh[0]={...s.thigh[0],rock:[0,-20,0],half:[50,44,56]};s.thigh[1]={...s.thigh[1],ring:s.thigh[1].ring.map((r,i)=>i?r:[8,...r.slice(1)])};return s;},
    // What hung from his waist hangs higher now; the long fall of water passes beside the core, not before it.
    hangs:l=>l.map(([p,o,...r])=>p==='chest'?[p,r[0]>200?[106,o[1],58]:[o[0],Math.max(o[1],96),o[2]*.96],...r]:[p,o,...r]),
    // No trees grow in there.
    bare:(part,x,y,z)=>part==='pelvis'&&y>-12&&(x/78)**2+(z/56)**2<1,
    // On his rock: the core's light, which fades with distance, and red veins from the rims into the cracks. rest: where he stands still (his rims: chest 742, hips 618).
    glsl:`uniform vec4 coreAt;
    float coreNear(vec3 rest,float j){return j<.5?exp(-abs(618.-rest.y)/(30.+60.*night)):abs(j-2.)<.5?exp(-abs(rest.y-742.)/(30.+42.*night)):0.;}   // NIGHT: in the dark it is seen in cracks much farther off
    // 1 on the faces that look at the core from near: nothing grows there.
    float coreBare(vec3 rest,vec3 n,float j){vec3 d=vec3(0.,688.,0.)-rest;float r=length(d);return (j<.5||abs(j-2.)<.5)?smoothstep(180.,140.,r)*smoothstep(-.45,.0,dot(n,d)/r):0.;}
    // c: his rock as it is lit without the core, col: its own colour. Daylight comes in where the waist was; the core's red is strongest right over (or under) it and fades to the sides, deepest in the cracks.
    vec3 coreOnRock(vec3 c,vec3 col,vec3 w,vec3 N,vec3 rest,float j,float open,float crack,mat4 him){mat3 M=mat3(him);float big=length(M[0]);vec3 R=normalize(N*M),e=((him*vec4(coreAt.xyz,1.)).xyz-w)*M/(big*big);
      float m=length(e),near=coreNear(rest,j),deep=(1.-open)*(1.-open),face=max(0.,dot(R,e/m)),over=exp(-dot(e.xz,e.xz)/2200.),lit=pow(face,3.)*(.14+over)/(1.+m*m/9000.)*mix(.4,1.,open),light=smoothstep(230.,90.,m)*(.35+.65*face)*mix(.15,1.,open),edge=0.;if(night>0.){lit*=1.-smoothstep(0.,.35,night);over*=1.-.6*night;float up=j<.5?R.y:abs(j-2.)<.5?-R.y:-1.,away=j<.5?618.-rest.y:rest.y-742.;edge=night*pow(max(0.,up*.9+.1),2.)*exp(-max(0.,away)/50.)*(.35+.65*open);}   // NIGHT: the red air round the waist colours the edges below and above it; the light itself is nightCore
      
      vec4 g=grain(rest*vec3(.040,.016,.040)+9.);float fine=night>0.?mix(1.,.30+.70*smoothstep(80.,1100.,length(cameraPosition-w)),min(1.,night*3.)):1.;   // NIGHT: from near the glowing veins are thin
      float line=abs(g.a-.5+.09*(grain(rest/5.).a-.5))/max(.3,length(g.xyz-dot(g.xyz,R)*R)),vein=max(min(1.,near*(deep*1.1+crack*.45*smoothstep(.12,.5,near))),smoothstep(.022*fine,.006*fine,line)*smoothstep(.10,.75,near)*.36);
      float rough=1.;if(night>0.&&deep+vein>.01){float q=grain(rest/2.6+2.).a*.55+grain(rest/.71+5.).a*.45;rough=mix(1.,.12+1.7*q*q+.42*(1.-deep),smoothstep(0.,.5,night));}   // NIGHT: from near, too, what glows in there is rock
      return mix(c+col*vec3(.32,.30,.25)*light*day,c*.15,min(1.,vein*1.9))+coreAt.w*(col*vec3(4.4,.26,.10)*(lit+edge*.24)*(.35+1.3*grain(rest/7.+5.).a)+vec3(.6,.012,.006)*rough/* NIGHT */*deep*over*smoothstep(150.,60.,m)+vec3(1.5,.030,.014)*vein*vein*rough);}
    `};
});   // (KEEP: source: its own text, for kept.js and the workers)

// ==================== 2. the core ====================
const giantCore=(THREE,{kind='A',look,big=false}={})=>{   // big: he is thousands of metres high: finer grain on all of it
  const {sin,cos,PI,abs,max,min,floor,hypot,round,sign}=Math,W=giantWalk,GO=W.GO,TAU=2*PI,D=PI/180,BITS=44,ENDS=12,V3=THREE.Vector3;
  const ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a);return a.map(v=>v/l);},minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  let seed=5;const rnd=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
  const lump=(x,y,z)=>{const X=floor(x),Y=floor(y),Z=floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),l=(a,b,k)=>a+(b-a)*k,h=(i,j,k)=>hash(X+i,Y+j,Z+k);return l(l(l(h(0,0,0),h(1,0,0),u),l(h(0,1,0),h(1,1,0),u),v),l(l(h(0,0,1),h(1,0,1),u),l(h(0,1,1),h(1,1,1),u),v),w);};

  // ---------- building: points, triangles, and for each point: its bit (a bit moves as one), what it is made of, three more numbers ----------
  const ROCK=0,EMBER=1,CRYSTAL=2,PLATE=3,CARVED=4;
  const maker=()=>{const pos=[],nor=[],info=[],more=[],idx=[];return {
    add(bit,stuff,P,F,M=()=>[0,0,0],N){const b=pos.length/3;
      if(!N){let vol=0;for(const [i,j,k] of F)vol+=dot(P[i],cross(P[j],P[k]));if(vol<0)F=F.map(([i,j,k])=>[i,k,j]);N=P.map(()=>[0,0,0]);for(const f of F){const n=cross(minus(P[f[1]],P[f[0]]),minus(P[f[2]],P[f[0]]));for(const i of f)for(let q=0;q<3;q++)N[i][q]+=n[q];}N=N.map(n=>unit(n.map(v=>v+1e-9)));}
      P.forEach((p,i)=>{pos.push(...p);nor.push(...N[i]);info.push(bit,stuff);more.push(...M(i,p));});for(const f of F)idx.push(...f.map(i=>i+b));},
    done(){const g=new THREE.BufferGeometry(),a=(n,v,k)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(v),k));a('position',pos,3);a('normal',nor,3);a('info',info,2);a('more',more,3);g.setIndex(idx);return g;}};};
  const icos={},ico=n=>icos[n]||(icos[n]=(()=>{const a=new THREE.IcosahedronGeometry(1,n).attributes.position,key=new Map(),P=[],F=[];for(let i=0;i<a.count;i++){const p=[a.getX(i),a.getY(i),a.getZ(i)],k=((round(p[0]*1e4)+1e4)*20001+round(p[1]*1e4)+1e4)*20001+round(p[2]*1e4);let j=key.get(k);if(j===undefined){key.set(k,j=P.length);P.push(p);}i%3?F[F.length-1].push(j):F.push([j]);}return {P,F};})());
  // A worn stone: the space behind planes [normal, distance], edges the rounder the smaller k; fine: how many points.
  const stone=(planes,{fine=9,k=18,rough=1,at=[0,0,0]}={})=>{const {P,F}=ico(fine),o=rnd(0,99);return {F,P:P.map(d=>{const r=planes.reduce((s,[n,l])=>s+max(0,dot(n,d)/l)**k,0)**(-1/k),p=d.map(v=>v*r),q=r+rough*(3*(lump(p[0]/9+o,p[1]/9,p[2]/9)-.5)+1.2*(lump(p[0]/3,p[1]/3+o,p[2]/3)-.5));return d.map((v,i)=>v*q+at[i]);})};};
  const sides=(n,half,wild=.16)=>Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),a=i*2.39996+rnd(0,.5),d=unit([q*cos(a)+rnd(-wild,wild),y+rnd(-wild,wild),q*sin(a)+rnd(-wild,wild)]);return [d,hypot(...d.map((v,j)=>v*half[j]))*rnd(.88,1.04)];});
  // Closed rings of points in a row, and a lid at both ends.
  const sweep=rows=>{const m=rows[0].length,P=rows.flat(),F=[];for(let i=0;i<rows.length-1;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;F.push([a,b,a+m],[b,b+m,a+m]);}
    for(const [r,o] of [[rows[0],0],[rows[rows.length-1],(rows.length-1)*m]]){const c=P.length;P.push([0,1,2].map(q=>r.reduce((s,p)=>s+p[q],0)/m));for(let j=0;j<m;j++)F.push(o?[o+j,o+(j+1)%m,c]:[(j+1)%m,j,c]);}return {P,F};};

  // ---------- time: what the walk gives ----------
  // 1 as a foot lands, then slowly down to 0; one beat a step.
  const beat=t=>{const u=((t/W.STEP)%1+1)%1;return u<.13?ease(0,.13,u):(1-(u-.13)/.87)**2.2;};
  // The middle of the gap at the time t, and how far he is before or behind an even walk.
  const middle=t=>{const p=W.pose(t,undefined,true/* LIGHT */),c=p.at.chest,h=p.at.pelvis,a=W.spin(c.slice(3),[0,112,0]),b=W.spin(h.slice(3),[0,3,0]);return {at:[0,1,2].map(i=>(c[i]+a[i])*.49+(h[i]+b[i])*.51+(i===2?p.s-GO*t:0)),c,h};};
  const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),e1=new THREE.Euler(),v1=new V3(),v2=new V3(),m1=new THREE.Matrix4(),turn=(x,y,z,o='YXZ')=>q1.setFromEuler(e1.set(x,y,z,o)),place=(m,x,y,z,q,s=1)=>m.compose(v1.set(x,y,z),q,v2.set(s,s,s));

  // ---------- the six: build() makes the bits, move() puts them; glow: half width, half height, strength; fit: how much smaller all of it, so that it stays clear of the long stones; up: how far above the middle it hangs, so that his front rim hides little of it from below ----------
  const KINDS={
    A:{up:12,glow:[92,76,.95],build(g){
      // An oval lump of ember; black cracks run through it aslant, as in the drawing: the borders between long slanting pieces, here wide, there closed.
      const s=stone(sides(19,[50,34,41],.2),{fine:52,k:19,rough:1.3}),slant=unit([.62,.78,.1]),cell=Array.from({length:22},(_,i)=>{const y=1-2*(i+.5)/22,q=Math.sqrt(1-y*y),a=i*2.39996+.9;return [50*q*cos(a),34*y,41*q*sin(a)].map(v=>v+rnd(-7,7));});
      const crack=[],own=cell.map(()=>rnd(-1,1));s.P=s.P.map(p=>{const w=p.map((v,i)=>v+5*(lump(p[0]/8+i*7,p[1]/8,p[2]/8)-.5)+2.2*(lump(p[0]/2.6+i*7,p[1]/2.6,p[2]/2.6)-.5)),d=[[1e9,0],[1e9,0]];cell.forEach((c,i)=>{const e=minus(w,c),l=dot(e,slant),r=Math.sqrt(max(0,dot(e,e)-l*l*.78));if(r<d[0][0]){d[1]=d[0];d[0]=[r,i];}else if(r<d[1][0])d[1]=[r,i];});   // the nearest two
       
        const wide=5.6*ease(.20,.62,lump(p[0]/15+3,p[1]/15,p[2]/15)),gap=d[1][0]-d[0][0],f=(wide-gap)/3;crack.push([f,own[d[0][1]]*.7,-.07]);
        const up=own[d[0][1]]*.9-3.6*ease(-.15,.9,f)+.8*ease(6,2,gap),n=unit(p);return p.map((v,i)=>v+n[i]*up);});
      g.add(0,EMBER,s.P,s.F,i=>crack[i]);},
      move(b,t,w){place(b[0],0,0,0,turn(.05*sin(w+1),.16*sin(w),.07*sin(w-.8)),1+.02*beat(t));}},
    B:{up:9,fit:.74,glow:[72,72,.9],build(g){const s=stone(sides(13,[16,18,16]),{fine:10,k:22,rough:.5});g.add(0,EMBER,s.P,s.F,()=>[-2,0,.36]);
      // Each ring turns about its own upright line by half a turn a stride. One half of it is the other one turned round, so after a stride it looks the same again.
      [[60,8.5,5,[[-88,-50],[-48.4,14],[40,88]]],[45,7,4.2,[[-88,-12],[8,52],[53.6,88]]],[32,5,3.4,[[-60,-6],[-4,88]]]].forEach(([R,wide,thick,arcs],r)=>{for(const [a0,a1] of arcs){
        const n=round((a1-a0)*D*R/1.6),m=28,rows=[],more=[];for(let i=0;i<=n;i++){const row=[];for(let j=0;j<m;j++){const u=j/m*TAU,p=(v,e)=>sign(v)*abs(v)**(2/e),x=thick*p(cos(u),7),z=wide*p(sin(u),7),end=i===0?1:i===n?-1:0,a=(a0+(a1-a0)*i/n)*D+end*(lump(x/4+a0,z/4,r)*.9)*4.5/R;
            const q=.93-.9*max(0,lump(a*R/8+r*9,x/5,z/5)-.62)*(.3+abs(z)/wide),l=R+x*q;row.push([l*cos(a),l*sin(a),z*q]);more.push([a*R,z/wide,x/thick]);}rows.push(row);}
        const s=sweep(rows);for(const k of [1,-1])g.add(r+1,CARVED,s.P.map(p=>[p[0]*k,p[1],p[2]*k]),s.F,i=>more[i]||[0,2,0]);}});
      for(const [r,R,a,h] of [[1,60,27,4.2],[1,61,20,2.6],[2,45,-2,2.4]]){const s=stone(sides(12,[h,h*1.3,h*1.2]),{fine:4,rough:.3,at:[R*cos(a*D),R*sin(a*D),0]});for(const k of [1,-1])g.add(r,ROCK,s.P.map(p=>[p[0]*k,p[1],p[2]*k]),s.F);}},
      move(b,t,w){place(b[0],0,0,0,turn(.2*sin(w),w,.1),1+.05*beat(t));[[.10,.22,1],[-.2,1.30,-1],[.25,-.75,1]].forEach(([x,z,k],i)=>{turn(x+.05*sin(w+i),0,z+.06*sin(w-.5+i));q2.setFromAxisAngle(v1.set(0,1,0),k*w/2+[.5,1.1,.2][i]);place(b[i+1],0,0,0,q1.multiply(q2));});}},
    C:{up:4,glow:[84,74,.9],build(g){const pl=sides(12,[22.5,26.5,20.5],.34),hot=pl.map(()=>rnd(-2.2,2.2)),s=stone(pl,{fine:26,k:70,rough:.55});g.add(0,EMBER,s.P,s.F,(i,p)=>[-2,hot[pl.reduce((b,[n,l],j)=>dot(n,p)/l>b[0]?[dot(n,p)/l,j]:b,[0,0])[1]],.08]);
      // What is left of his waist: [where round him (0: front, 90: his left), how high, how far out sideways, how big]. At the sides and behind they hang between the long stones of his rims.
      this.at=[];for(const [a,y,r,h] of [[20,24,56,11],[-16,35,50,8],[-36,25,65,10.5],[108,21,42,9],[152,39,43,7.5],[-161,13,54,9],[63,-11,54,8.5],[-42,-17,57,9],[131,-15,59,9.5],[-104,8,49,7.5],[8,-37,52,8.5],[-30,-41,60,12],[46,-34,52,9.5],[-108,-31,41,9.5],[142,-38,44,8.5]]){
        const s=stone([...sides(11,[h*rnd(1,1.3),h*rnd(.8,1.05),h*rnd(.85,1.1)],.38)],{fine:11,k:28,rough:1.1});this.at.push([r*sin(a*D),y,r*.76*cos(a*D)]);g.add(this.at.length,ROCK,s.P,s.F);}
      for(const [a,y,r] of [[94,-15,45],[59,-22,41],[176,-2,47],[155,-16,45],[-64,-11,47],[-121,26,40],[-160,-25,45],[60,18,52]]){const h=rnd(2,4.2),s=stone(sides(12,[h,h*rnd(.7,1.2),h]),{fine:4,rough:.25});this.at.push([r*sin(a*D),y,r*.76*cos(a*D)]);g.add(this.at.length,ROCK,s.P,s.F);}},
      // They come in as his weight comes down and drift out again; each a little later than the one before, and later than the core.
      move(b,t,w,{lag}){place(b[0],0,0,0,turn(.1*sin(w),.35*sin(w-.5),.12*sin(w+1)),1+.03*beat(t));this.at.forEach(([x,y,z],i)=>{const late=(i*.37)%1*.5,far=1.06-.12*beat(t-late-.1)+.02*sin(w*1+i),d=lag((i*.37)%1),p=i*2.1;place(b[i+1],x*far+d[0],y*(1+.05*sin(w+i))+d[1]-2.2*beat(t-late)+1.2*sin(w+p),z*far+d[2],turn(.10*sin(w+p),.12*sin(w+p*1.7),.10*cos(w+p)));});}},
    D:{up:0,fit:.88,glow:[60,92,.72],threads:1,build(g){
      // A six-sided crystal: flat sides, two points; more: how long, how near an edge, how thick.
      const crystal=(bit,L,r,lo,hi)=>{const c=Array.from({length:6},(_,i)=>{const a=(i+rnd(-.16,.16))/6*TAU,k=rnd(.88,1.12)*r;return [k*cos(a),k*sin(a)];}),ring=(y,k)=>c.map(([x,z])=>[x*k,y,z*k]),A=ring(lo*L,.92),B=ring(hi*L,.78),up=[rnd(-.2,.2)*r,L,rnd(-.2,.2)*r],dn=[rnd(-.2,.2)*r,-L,rnd(-.2,.2)*r];
        const face=(P,E)=>{let n=unit(cross(minus(P[1],P[0]),minus(P[2],P[0])));const m=P.reduce((s,p)=>[s[0]+p[0],0,s[2]+p[2]],[0,0,0]);const F=P.length===4?[[0,1,2],[0,2,3]]:[[0,1,2]];if(n[0]*m[0]+n[2]*m[2]<0)n=n.map(v=>-v);g.add(bit,CRYSTAL,P,F.map(f=>dot(cross(minus(P[f[1]],P[f[0]]),minus(P[f[2]],P[f[0]])),n)<0?[f[0],f[2],f[1]]:f),i=>[L,E[i],r],P.map(()=>n));};
        for(let i=0;i<6;i++){const j=(i+1)%6;face([A[i],A[j],B[j],B[i]],[-1,1,1,-1]);face([B[i],B[j],up],[-1,1,0]);face([A[i],A[j],dn],[-1,1,0]);}};
      crystal(0,62,17,-.44,.52);this.by=[[12,-12,6,.10,.05,43,11],[-12,10,5,-.09,.08,39,10.5],[-3,-8,-13,-.04,-.12,46,11],[8,16,-9,.12,-.10,31,9],[-8,-22,11,-.13,.12,25,8]];this.long=[62,...this.by.map(b=>b[5])];this.by.forEach(([,,,,,L,r],i)=>crystal(i+1,L,r,-.4,.45));
      // The rock it once grew in still clings to its side.
      for(const [x,y,z,h] of [[16,3,9,8],[20,-5,1,6.5],[9,-3,17,6],[-16,-7,-4,8],[-12,-14,-10,6]]){const s=stone(sides(14,[h,h*1.2,h],.3),{fine:10,k:24,rough:.8,at:[x,y,z]});g.add(0,ROCK,s.P,s.F);}},
      move(b,t,w){place(b[0],0,0,0,turn(.03*sin(w),.35*sin(w-.4),.035*sin(w+1)));m1.copy(b[0]);this.by.forEach(([x,y,z,rz,rx],i)=>{place(b[i+1],x,y,z,turn(rx,0,-rz));b[i+1].premultiply(m1);});}},
    E:{up:8,fit:.95,glow:[84,80,.85],build(g){const N=8,R=40,s=stone(sides(30,[28,28,28]),{fine:16,k:16,rough:1});g.add(0,EMBER,s.P,s.F,()=>[-2,0,.30]);
      // A belt with signs; above and below it eight blades each, laid aslant like an iris, and a lid. more: from the pole to the belt (-1..1), across (-1..1), how deep inside.
      const shell=(p,a,r,k=1)=>[r*sin(p)*sin(a),k*r*cos(p),r*sin(p)*cos(a)],P0=19*D,P1=81*D,lay=p=>.75*(P1-p),A=[-1,-.96,-.92,-.6,-.2,.2,.6,.92,.96,1],V=[-1,-.98,-.94,...Array.from({length:17},(_,i)=>-.88+i*.11),.94,.98,1];
      const rows=[],more=[];for(const v of V){const p=P0+(P1-P0)*(v+1)/2,wide=PI/N-.45/(R*sin(p)),row=[];for(const k of [1,-1])for(const u0 of A){const u=u0*k,low=k>0&&(abs(u)>.99||abs(v)>.99)?1.4:0;row.push(shell(p,lay(p)+u*wide,k>0?R-low:R-6));more.push([v,u,k>0?0:1]);}rows.push(row);}
      const blade=sweep(rows);for(const k of [1,-1])for(let i=0;i<N;i++)g.add((k>0?1:1+N)+i,PLATE,blade.P.map(([x,y,z])=>[x,k*y,z]),blade.F,i=>more[i]||[1,1,.5]);
      const turned=(bit,prof,kind,k)=>{const n=96,P=[],F=[],M=[],m=prof.length;prof.forEach(([p,r,deep],j)=>{for(let i=0;i<n;i++){P.push(shell(p,i/n*TAU,r,k));M.push([kind,kind>5?i/n*32:i/n,deep||(kind>5?0:p*R/14*3)]);F.push([j*n+i,j*n+(i+1)%n,(j+1)%m*n+i],[j*n+(i+1)%n,(j+1)%m*n+(i+1)%n,(j+1)%m*n+i]);}});g.add(bit,PLATE,P,F,i=>M[i]);};
      const d=x=>x/R;turned(2*N+1,[[PI/2-d(5.4),R-6,10],[PI/2-d(5.4),R+.6,0],[PI/2-d(4.6),R+2,0],[PI/2-d(4),R+2,0],[PI/2+d(4),R+2,0],[PI/2+d(4.6),R+2,0],[PI/2+d(5.4),R+.6,0],[PI/2+d(5.4),R-6,10]],6,1);
      for(const k of [1,-1])turned(2*N+(k>0?2:3),[[.001,R],[d(5),R],[d(5.6),R-1.4],[d(7),R-1.4],[d(7.6),R],[d(11),R],[d(11.8),R-1.4],[d(11.8),R-6,10],[.001,R-6,10]],3,k);},
      // Belt and blades turn slowly against each other, by one blade a stride: then all looks the same again.
      move(b,t,w){const N=8,k=.26+.74*beat(t-.10),q=1/N;place(b[0],0,0,0,turn(0,w,0),1+.05*k);place(b[2*N+1],0,0,0,turn(0,-w*q,0));
        for(const s of [1,-1]){for(let i=0;i<N;i++)b[(s>0?1:1+N)+i].makeRotationY(i/N*TAU+w*q*s).multiply(m1.makeTranslation(0,s*(1.+3.4*k),1.4+5.6*k)).multiply(m1.makeRotationZ(s*.16*k)).multiply(m1.makeRotationX(s*.10*k));place(b[2*N+(s>0?2:3)],0,s*(.4+3.6*k),0,turn(0,w*q*s,0));}},heat:t=>.92+.45*beat(t-.10)}};

  // F, the owner's choice: the machine of E, SMALL times as big, in place of the ember of C; C's stones as they are, their bits behind the machine's.
  const MACHINE=20,SMALL=.68;
  KINDS.F={up:5,glow:[84,76,.95],heat:KINDS.E.heat,
    build(g){seed=67*77;KINDS.C.build.call(this,{add:(bit,...o)=>bit&&g.add(bit+MACHINE-1,...o)});KINDS.E.build.call(this,g);},
    move(b,t,w,o){KINDS.E.move(b,t,w);m1.makeScale(SMALL,SMALL,SMALL);for(let i=0;i<MACHINE;i++)b[i].premultiply(m1);KINDS.C.move.call(this,[spare,...b.slice(MACHINE)],t,w,o);}};
  const spare=new THREE.Matrix4();

  // ---------- drawing: all bits in one draw, the glow (and the threads) in a second ----------
  const bits=Array.from({length:BITS},()=>new THREE.Matrix4()),ends=Array.from({length:2*ENDS},()=>new THREE.Vector4()),own={coreAt:{value:new THREE.Vector4(0,665,0,1)}},group=new THREE.Group();
  const uniforms={...look.uniforms,...own,bits:{value:bits},ends:{value:ends},whole:{value:null},size:{value:new V3(80,70,1)},phase:{value:0}};
  const vertex=`attribute vec2 info;attribute vec3 more;uniform mat4 bits[${BITS}],whole;varying vec3 vW,vL,vP,vQ,vM;varying vec2 vI;void main(){vec4 q=bits[int(info.x+.5)]*vec4(position,1.),w=whole*q;vW=w.xyz;vQ=q.xyz;vP=position;vL=normal;vM=more;vI=info;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const mat=new THREE.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:'#define HIM\n'+look.glsl+`uniform mat4 bits[${BITS}],whole;uniform vec4 coreAt;varying vec3 vW,vL,vP,vQ,vM;varying vec2 vI;
    vec3 fire(float h){h=max(h,0.);return vec3(1.55,.030,.014)*h*h+vec3(1.5,.30,.07)*pow(max(0.,h-.95),2.);}
    // One carved sign in its field (-.5 .. .5): how far to its nearest line.
    float carved(vec2 p,float k){vec3 h=fract(k*vec3(.3719,.6173,.8431)+vec3(.1,.5,.2));float d=length(p-vec2(.30,(h.y-.5)*.6))-.03;
      if(h.x>.35)d=min(d,abs(length(p-vec2(0.,h.y>.5?.12:-.12))-.20));if(h.y>.3)d=min(d,max(abs(p.x-(h.z-.5)*.3),abs(p.y)-.40));if(h.z>.4)d=min(d,max(abs(p.y+(h.x-.5)*.6),abs(p.x)-.28));if(h.x<.5)d=min(d,max(abs(p.x+p.y*.8)*.78,abs(p.y)-.36));return d;}
    // Broken pieces in space: how far to the border between the nearest two.
    float splits(vec3 p){vec3 i=floor(p),f=p-i;float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),q=i+g,h=fract(sin(vec3(dot(q,vec3(127.1,311.7,74.7)),dot(q,vec3(269.5,183.3,246.1)),dot(q,vec3(113.5,271.9,124.6))))*43758.5453);float d=length(g+h-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
    void main(){
      mat3 T=mat3(bits[int(vI.x+.5)]);float heat=coreAt.w,stuff=floor(vI.y+.5);vec3 p=vP,n=normalize(vL),V=normalize(cameraPosition-vW),e=vec3(0.),col=vec3(.03);if(stuff==4.&&p.x<0.)p.xz=-p.xz;
      vec4 a=grain(p/24.+(stuff==0.?vI.x*2.3:0.)),b=grain(p/8.+2.),c=grain(p/2.6+5.),d=grain(p/.8+1.);vec3 bump=a.xyz*.15+b.xyz*.35+c.xyz*.45+d.xyz*.25;${big?'vec4 e1=grain(p.yzx/.27+2.),e2=grain(p.zxy/.09+6.);bump+=e1.xyz*.30+e2.xyz*.25;d.a=clamp(d.a+(e1.a-.5)*.7+(e2.a-.5)*.5,0.,1.);c.a=clamp(c.a+(e1.a-.5)*.25,0.,1.);':''}if(stuff==4.&&vP.x<0.)bump.xz=-bump.xz;bump-=dot(bump,n)*n;
      vec3 nl=normalize(n-bump*(stuff==2.?.03:stuff==3.?.16:.62)),Q=normalize(T*nl),N=normalize(mat3(whole)*Q),G=normalize(mat3(whole)*(T*n));
      float r=length(vQ),sky=.7,gloss=0.,red=max(0.,dot(Q,-vQ/r)*.85+.15)/(1.+r*r/1500.);   // red: the fire's light on what floats round it
      if(stuff==0.){   // his own rock, with a little moss
        float lay=p.y+vI.x*5.+6.*a.a+5.*b.a,ls=fract(lay/9.);col=mix(vec3(.150,.127,.098),vec3(.250,.190,.122),clamp(a.a*1.4-.2,0.,1.));col=mix(col,vec3(.32,.262,.185),smoothstep(.55,.8,c.a*.4+b.a*.6)*.4);col*=(.66+.45*c.a*d.a+.18*d.a)*(.80+.2*smoothstep(0.,.1,ls));col*=.88;
        float g=smoothstep(.46,.64,dot(N,normalize(vec3(0.,1.,.3)))*.8+.6*(b.a-.5)+.5*(a.a-.5)+.3*(c.a-.5)${big?'+.45*(e1.a-.5)+.25*(e2.a-.5)':''});col=mix(col,${big?'mix(mix(vec3(.062,.092,.027),vec3(.100,.116,.040),c.a),vec3(.030,.054,.019),smoothstep(.42,.60,e1.a*.6+d.a*.4))*(.7+.7*e2.a)':'mix(vec3(.055,.092,.020),vec3(.165,.200,.045),c.a)*(.62+.76*d.a)'},g*.93);red*=.8;
      }else if(stuff==1.){   // smouldering stone. vM: above 0 in a black crack, each piece's own heat, how much hotter all of it is
        float f=vM.x+(c.a-.5)*.45+(d.a-.5)*.35,dark=smoothstep(.0,.22,f),face=max(0.,dot(G,V)),x=splits(p/7.5+b.xyz*.25),fine=(abs(vM.y)>1.?.4:1.)*smoothstep(.09,.02,x)*smoothstep(.46,.62,a.a*.5+b.a*.5);red=0.;
        float h=.70+.17*vM.y+vM.z+.60*(a.a-.5)+.75*(b.a-.5)+.55*(c.a-.5)+.30*(d.a-.5)+.22*smoothstep(-1.,-.05,f);h*=mix(.50,1.06,face)*(1.-.5*fine);
        e=fire(h*sqrt(heat))*(1.-dark);col=mix(vec3(.26,.020,.014)*(.5+c.a),vec3(.026,.021,.020)*(.4+c.a+.5*d.a),dark);
      }else if(stuff==2.){   // crystal: you look into it, at its far sides and at a thread of fire along its middle
        vec3 o=vP,w=normalize((-V*mat3(whole))*T),i=refract(w,n,.58);float t=-dot(o.xz,i.xz)/max(1e-3,dot(i.xz,i.xz)),far=length(o.xz+i.xz*t),y=(o.y+i.y*t)/vM.x,own=fract(dot(n,vec3(13.7,7.1,9.3))*3.7),end=1e3,back=0.;
        for(int j=0;j<6;j++){float q=(float(j)+.5)*1.0472;vec2 m=vec2(cos(q),sin(q));float k=dot(i.xz,m);if(k>0.){float l=(vM.z*.80-dot(o.xz,m))/k;if(l<end){end=l;back=float(j);}}}
        vec3 z=o+i*max(end,0.);vec4 in1=grain((o+i*vM.z*.4)/9.),in2=grain(z/vec3(5.,15.,5.)+3.);float far2=fract(back*.381+.2+step(vM.x*.5,abs(z.y))*.37),core=exp(-far*far/(vM.z*vM.z*.010))*smoothstep(1.,.6,abs(y)),halo=exp(-far*far/(vM.z*vM.z*.22)),edge=smoothstep(.93,1.,abs(vM.y));
        float grow=grain(vec3(own*7.+vI.x,o.y*1.3,1.)).a,main=vI.x<.5?1.:.5,body=(.015+.62*step(.55,far2)*far2+.16*own+.22*smoothstep(.05,.0,abs(in1.a-.5))+.8*max(0.,in2.a-.52))*(.55+.8*grow);e=vec3(1.,.006,.005)*body*heat+vec3(.22,.003,.002)*halo*halo*heat+vec3(3.2,.30,.12)*core*heat*(.1+1.3*in1.a)*main+vec3(1.1,.06,.04)*edge*(.2+.8*c.a)*heat*.55;red=0.;
        float fr=.02+.7*pow(1.-max(0.,dot(G,V)),4.);vec3 R=reflect(-V,normalize(N+vec3(0.,(grow-.5)*.12,0.)));e+=fr*mix(vec3(.2,.22,.12)*day,skyCol*1.4,smoothstep(-.2,.5,R.y))+sunCol*pow(max(0.,dot(R,sun)),120.)*4.*sunlight(vW,G);col=vec3(.05,.003,.002);
      }else if(stuff==3.){   // old dark plates; thin lines of light sunk into them
        float line=9.,belt=step(5.,vM.x),lid=step(2.,vM.x)*(1.-belt),in0=0.;
        if(vM.x<1.5){float y=vM.x*22.7,x=vM.y*(16.5*cos((1.-vM.x)*.54)-.4);line=abs(abs(x)-(16.5*cos((1.-vM.x)*.54)-3.6));line=max(line,abs(y)-19.);line=min(line,max(abs(y-19.),abs(x)-10.5));line=min(line,abs(length(vec2(x,y-10.))-4.6));line=min(line,abs(length(vec2(x,y-10.))-.8));line=min(line,max(abs(x),abs(y+4.)-9.4));in0=vM.z;}
        else if(lid>.5){float k=vM.z*14./3.;line=min(abs(k-2.6),max(abs(fract(vM.y*8.)-.5)*k*.78,abs(k-9.6)-1.2));in0=step(5.,vM.z);}
        else{float k=mod(floor(vM.y),4.),z=vP.y;line=min(carved(vec2(fract(vM.y)-.5,z/7.6),k+3.)*7.6,abs(abs(z)-4.4));in0=step(5.,vM.z);}
        col=mix(vec3(.012,.015,.018),vec3(.032,.034,.036),smoothstep(.35,.75,a.a*.5+b.a*.5))*(.6+.5*c.a+.35*d.a);float rim=vM.x<1.5?max(smoothstep(.90,.97,abs(vM.y)),smoothstep(.93,.98,abs(vM.x))):0.;col=mix(col,vec3(.155,.135,.11),rim*smoothstep(.30,.6,c.a*.6+b.a*.4)*.8);col*=1.-.4*smoothstep(.045,.0,abs(b.a-.5))*smoothstep(.45,.6,a.a);col=mix(col,vec3(.085,.080,.068)*(.6+.6*d.a),smoothstep(.65,1.,N.y*.7+.8*(b.a-.4))*.40);gloss=.20;
        if(in0<.4){float cut=smoothstep(.62,.28,line);col*=1.-.85*smoothstep(1.2,.5,line);e=fire(1.05)*heat*cut*(.5+.7*smoothstep(.3,.6,b.a));red=0.;}else red=2.4/(1.+r*r/2600.);e+=vec3(1.5,.035,.015)*heat*smoothstep(0.,1.,in0)*.9;
      }else{   // the rings: his rock, cut smooth long ago; signs on their outer and inner sides, light still in them
        col=mix(vec3(.105,.092,.078),vec3(.205,.165,.118),clamp(a.a*1.4-.2,0.,1.))*(.6+.45*c.a+.25*d.a);float on=step(.80,abs(vM.z))*step(abs(vM.y),1.2),y=vM.y*4.6,k=floor(vM.x/7.5),x=vM.x-(k+.5)*7.5;
        float line=min(carved(vec2(x,y)/7.8,k+17.*sign(vM.z))*7.8,abs(abs(vM.y)-.80)*7.),cut=on*smoothstep(.72,.30,line);col*=1.-.8*on*smoothstep(1.3,.5,line);e=fire(1.05)*heat*cut*smoothstep(.22,.42,a.a*.6+b.a*.4);red*=.42;
        col=mix(col,vec3(${big?'.070,.098,.030':'.12,.155,.035'})*(.6+.8*d.a),smoothstep(.55,.8,N.y*.8+.5*(b.a-.5)+.4*(a.a-.5))*.75);
      }
      float sh=sunlight(vW,G);vec3 l=sunCol*max(0.,dot(N,sun))*sh+mix(vec3(.17,.17,.10)*day,skyCol,N.y*.5+.5)*sky;/* NIGHT */vec3 c1=col*l,own=e+(col+.02)*vec3(11.,.45,.18)*heat*red*mix(1.,.5,night)/* NIGHT */;
      c1+=gloss*sunCol*sh*pow(max(0.,dot(N,normalize(sun+V))),28.)*(.2+.5*c.a);
      float hz=haze(vW);${big?'float fr=smoothstep(700.,1500.,length(cameraPosition-vW)/length(whole[0].xyz));own=own*(1.+1.3*fr)+vec3(.16,.008,.006)*fr*heat*(stuff==0.||stuff==4.?.4:1.);':''}gl_FragColor=vec4(show(air(c1,vW)*(1.-.85*min(1.,own.r*1.6*(1.-hz)))+own*pow(1.-hz,.3)),1.);}`});   // own: its fire, which gets farther through haze than rock does
  const mesh=new THREE.Mesh(new THREE.BufferGeometry(),mat);uniforms.whole.value=mesh.matrixWorld;
  // For his shadow: the same bits, from the sun.
  const shade=new THREE.Mesh(mesh.geometry,new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,vertexShader:vertex,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}));
  // The glow: a soft red veil that faces you, round the core. It also takes light away from what is behind it: only so it stays red before a bright sky. more numbers: -1: the veil; else which thread.
  const glow=(()=>{const g=new THREE.BufferGeometry(),p=[-1,-1,-1,1,-1,-1,1,1,-1,-1,1,-1],id=[0,1,2,0,2,3],n=18;for(let i=0;i<ENDS;i++)for(let j=0;j<=n;j++){const b=p.length/3;p.push(j/n,-1,i,j/n,1,i);if(j<n)id.push(b,b+1,b+2,b+1,b+3,b+2);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);
    return new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      vertexShader:`uniform vec3 size;uniform vec4 ends[${2*ENDS}];uniform float phase;varying vec3 vU,vW;varying float vF;void main(){float big=length(modelMatrix[0].xyz);vU=position;vW=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vF=${big?'smoothstep(700.,1500.,length(cameraPosition-vW)/big)':'0.'};if(position.z<-.5){vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*size.xy*big*(1.+.25*vF);gl_Position=projectionMatrix*v;return;}
        int i=int(position.z+.5);vec4 E=ends[i];float u=position.x;vec3 o=ends[i+${ENDS}].xyz,c=vec3(mix(o.xz,E.xz,.22),mix(o.y,E.y,.5)).xzy,q=mix(mix(o,c,u),mix(c,E.xyz,u),u);q.xz+=vec2(sin(phase+u*5.+E.w),cos(phase+u*4.+E.w*2.))*2.6*u*(1.-u);
        vec3 w=(modelMatrix*vec4(q,1.)).xyz,k=normalize(mat3(modelMatrix)*(E.xyz-o)),side=normalize(cross(k,cameraPosition-w));w+=side*position.y*max(2.1*big,length(cameraPosition-w)*.0015);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader:'#define HIM\n'+look.glsl+`uniform vec3 size;uniform vec4 coreAt;uniform float phase;varying vec3 vU,vW;varying float vF;void main(){float h=coreAt.w*(1.+.7*vF),far=pow(1.-haze(vW),.3);   // vF: from far away it glows more, so that you see it before all else
        if(vU.z<-.5){float r=length(vU.xy),g=max(0.,1.-r);g=g*g*(.55+1.3*g)*size.z*h*(1.-.72*smoothstep(0.,.6,night));/* NIGHT: there the red air is night.js's */g=min(g,1.)*far;gl_FragColor=vec4(vec3(.98,.10,.05)*g,g*.80);return;}
        float x=abs(vU.y),line=smoothstep(.42,.12,x),soft=(1.-x)*(1.-x)*.45,run=.65+.35*sin(vU.x*9.-phase*4.+vU.z*2.4),a=far*(line+soft)*run*min(1.,h)*smoothstep(0.,.06,vU.x);gl_FragColor=vec4(mix(vec3(.95,.08,.04),vec3(1.,.36,.24),line)*a,a*.85);}`}));})();
  // Before a bright sky the veil alone would look milky: this sheet, just behind him, takes green and blue from what lies beyond him (sky, land), never from his own rock.
  const tint=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,
    vertexShader:'uniform vec3 size;varying vec2 vU;varying vec3 vW;void main(){float big=length(modelMatrix[0].xyz);vU=position.xy;vW=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*size.xy*big*1.1;float far=v.z-240.*big;v.xyz*=far/v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader:'#define HIM\n'+look.glsl+'uniform vec3 size;uniform vec4 coreAt;varying vec2 vU;varying vec3 vW;void main(){float k=smoothstep(1.,.25,length(vU))*min(1.,size.z*(.6+.2*coreAt.w))*pow(1.-haze(vW),.3);gl_FragColor=vec4(mix(vec3(1.),vec3(.97,.30,.27),k),1.);}'}));
  for(const m of [mesh,glow,shade,tint])m.frustumCulled=false;tint.renderOrder=14;glow.renderOrder=15;group.add(mesh,tint,glow);

  const ready={},threads=Array.from({length:ENDS},(_,i)=>{const up=i<6,v=up?giantGap.chest:giantGap.hips;return {bit:i%6,up,part:up?'chest':'pelvis',end:(x,z)=>{const l=min(1,.72/hypot(x/v.rx,z/v.rz));x*=l;z*=l;return [x,v.f(x,z)+v.side*4,z];}};});let now;
  const choose=id=>{now=KINDS[id]||KINDS.A;seed=id.charCodeAt(0)*77;if(!ready[id]){const g=maker();now.build(g);ready[id]=g.done();}mesh.geometry=shade.geometry=ready[id];uniforms.size.value.set(...now.glow);glow.geometry.setDrawRange(0,now.threads?Infinity:6);api.id=id;};
  const set=(pose,t)=>{const w=TAU*t/W.STRIDE,here=[.35,.6].map(l=>middle(t-l)),s=pose.s-GO*t,at=[0,1,2].map(i=>(here[0].at[i]+here[1].at[i])/2);
    // It hangs in the middle, and comes a little late.
    group.position.set(at[0],at[1]+now.up+1.6*sin(2*w+1),at[2]-s);const {c,h}=here[1];group.quaternion.set(...c.slice(3)).slerp(q1.set(...h.slice(3)),.5);group.scale.setScalar(now.fit||1);group.updateMatrix();
    uniforms.phase.value=w;own.coreAt.value.set(group.position.x,group.position.y,group.position.z,now.heat?now.heat(t):.86+.36*beat(t));
    const later=[];now.move(bits,t,w,{lag:k=>{const i=round(k*3);return later[i]||(later[i]=middle(t-.6-i*.12).at.map((v,j)=>v-at[j]));}});
    if(now.threads){m1.copy(group.matrix).invert();threads.forEach(({bit,up,part,end},i)=>{   // from each tip on, spreading a little
      const L=now.long[bit]*(up?1:-1),o=v2.set(0,L*.97,0).applyMatrix4(bits[bit]),j=pose.at[part],p=end(o.x*2.3+(bit?0:6),o.z*2.3+(bit?0:-5)),q=W.spin(j.slice(3),p);ends[i+ENDS].set(o.x,o.y,o.z,0);v1.set(j[0]+q[0],j[1]+q[1],j[2]+q[2]).applyMatrix4(m1);ends[i].set(v1.x,v1.y,v1.z,i*1.7);});}};
  const api={group,set,kind:choose,shade,uniforms:own,bits,mesh};choose(kind);return api;
};
if(typeof module!=='undefined')module.exports={giantCores,giantGap};
