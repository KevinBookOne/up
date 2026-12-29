'use strict';
// THE MOUNTAIN WITH THE HOLE, at the edge of the plain (horse-room.js), where the journey begins (start.js). The hole is the one at the end of the tutorial, seen from outside: the arch, the ledge and the
// tunnel of drillPlace (drill-place.js), and in it the drill (drill-art.js) as it has just stopped: its two lamps are the only warm light on the mountain.
// mouthRules: where it all is, how the camera flies, what the climber does, when (pure, Node-tested: tests/start-hole-tests.js); startHill: the mountain's rock (pure); startHole: what is seen of it, and the scene of
// some 10 s: a climber comes past the drill to the ledge's edge, hooks both pickaxes over it and lets themselves down; the camera becomes their eyes; they climb down, drop onto the grass and turn round.
// All is told from the ledge's edge: o: out of the mountain, h: up from the ledge's floor, u: along the mountain (to the right for one who looks out of it: +x). (Metres.)
const mouthRules=(()=>{
  const {min,max,abs,hypot,sin,cos,atan2,sqrt,exp,PI}=Math,P=drillPlace,cl=(v,a=0,b=1)=>max(a,min(b,v)),soft=(a,b,v)=>{const k=cl((v-a)/(b-a));return k*k*(3-2*k);},ease=(a,b,v)=>{const k=cl((v-a)/(b-a));return k*k*k*(k*(k*6-15)+10);};
  // X, Z: where the ledge's edge is in the plain; HIGH: its floor over the grass; LANE: the climber's way past the drill (u).
  const X=0,Z=266,HIGH=4.4,LANE=2.35;
  // Into the plain's metres and out of them. (o runs against z, u with x.) floor: the height of the ledge's floor.
  const world=(floor,o,h,u,q={})=>{q.x=X+u;q.y=floor+h;q.z=Z-o;return q;};
  // In the tutorial's metres: P.open(..).
  const there=(o,h,u)=>[P.LEDGE+o,P.Y+h,P.Z+u];

  // ---------- the times (s) ----------
  // WALK: from behind the drill to the edge; TURNS: the climber turns their back to the open; EYES: from when to when the camera goes into their head.
  // GRIPS: hand (0 left, 1 right), when its pick bites, how far down (m; 0: over the edge), beside LANE; OUT: when it comes out again. FALL: both let go; ROUND: they turn round; LENGTH: it is over.
  const WALK=[.25,3.1],TURNS=[2.95,3.6],EYES=[4.35,5.3],GRIPS=[[1,3.66,0,-.27],[0,4.1,0,.27],[1,5.95,.95,-.25],[0,6.5,1.3,.26]],OUT=[5.6,6.15,6.95,6.95],FALL=6.95,ROUND=[7.2,8.7],LENGTH=9.6,GRAVITY=20.5,EYE=1.68,WIDE=[60,70];
  // A line through [t, a, b, ..] without a corner; v0, v1: how fast at its ends (none: it stands).
  function line(K,v0=[],v1=[]){
    const n=K.length,D=K[0].length-1,M=[];
    for(let q=0;q<D;q++){
      const a=[],b=[],c=[],d=[],m=[],Y=i=>K[i][q+1];b[0]=b[n-1]=1;c[0]=a[n-1]=0;d[0]=v0[q]||0;d[n-1]=v1[q]||0;
      for(let i=1;i<n-1;i++){const h=K[i][0]-K[i-1][0],k=K[i+1][0]-K[i][0];a[i]=1/h;c[i]=1/k;b[i]=2*(1/h+1/k);d[i]=3*((Y(i)-Y(i-1))/h/h+(Y(i+1)-Y(i))/k/k);}
      for(let i=1;i<n;i++){const w=a[i]/b[i-1];b[i]-=w*c[i-1];d[i]-=w*d[i-1];}m[n-1]=d[n-1]/b[n-1];for(let i=n-2;i>=0;i--)m[i]=(d[i]-c[i]*m[i+1])/b[i];M.push(m);
    }
    return (t,o=[])=>{t=cl(t,K[0][0],K[n-1][0]);let i=0;while(i<n-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],s=(t-K[i][0])/h,v=s*s,w=v*s;for(let q=0;q<D;q++)o[q]=K[i][q+1]*(2*w-3*v+1)+h*M[q][i]*(w-2*v+s)+K[i+1][q+1]*(3*v-2*w)+h*M[q][i+1]*(w-v);return o;};
  }
  // From one to the next, still at each: feet.
  const hops=K=>t=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],k=soft(a[0],b[0],t);return a.slice(1).map((v,q)=>v+(b[q+1]-v)*k);};
  return {X,Z,HIGH,LANE,world,there,WALK,TURNS,EYES,GRIPS,OUT,FALL,ROUND,LENGTH,GRAVITY,EYE,WIDE,cl,soft,ease,line,hops};
})();

// ---------- the rock ----------
// The mountain is a wall: face(u, h): how far out it stands at each place, kept on a grid (finer at the hole), so what is seen is what one touches. Round the hole a small field of its own (a tunnel is no wall).
// {F(x, y, z): metres to it, positive in the open; far(x, z): to its outline, cheap; FOOT; keeps(x, z): nothing else should lie here; ..}
function startHill({ground,noise=caveNoise(20261228)}){
  const H=mouthRules,P=drillPlace,{min,max,abs,hypot,floor,sqrt}=Math,{smin,smax}=caveMath,{soft,cl}=H,FLOOR=ground(H.X+H.LANE,H.Z-3)+H.HIGH;
  // ---------- the wall ----------
  // Its crest (h): 60 to 120 m high, lower at its far ends.
  const crest=u=>max(14,(82+27*noise(u*.0085,11,0)+15*(1-2*abs(noise(u*.017,12,3)))+(6*noise(u*.06,13,1)+2.4*noise(u*.17,14,2))*(1-.7*soft(120,320,abs(u))))*(1-.8*soft(420,820,abs(u))));
  // Where, how they lean, how wide, how deep (m).
  const GULLIES=[[-47,.20,7,14],[79,-.14,9,12],[-150,.1,12,13],[190,-.1,14,14]];
  const steps=v=>{const i=floor(v);return i+soft(.70,1,v-i);};
  function face(u,h){
    const a=abs(u),n=(1-soft(9,26,a))*(1-soft(9,24,h)),w=1-n;
    // Calm where the hole is: upright, the ledge stands out a little, a brow over the arch.
    const calm=-1.35-.10*h+1.75*(1-soft(-.5,1.1,h))+.5*soft(7,9.5,h)*(1-soft(10,14,h))+.35*noise(u*.3,h*.3,7);
    if(!w)return calm;
    // Else: great bays and buttresses; two gullies, one to each side of the hole, with what came down them in a cone at their feet; a shoulder to the right that stands out up to a third of the height, a rib to the left.
    let b=10*noise(u*.0125,1,.3)+5.5*noise(u*.036,2,h*.013)+30*soft(150,760,a)-.15*h-.45*max(0,h-46);
    let cone=0;for(const [c,lean,wide,deep] of GULLIES){const m=c+h*lean,q=(u-m)/(wide+max(0,h)*.10);if(q*q<6){b-=deep*Math.exp(-q*q)*soft(-6,16,h);}cone=max(cone,8.5-(hypot(u-c,5)-5)*.52+1.7*noise(u*.17,h*.12,15)-(h+H.HIGH+1)*.95);}
    b+=9.5*soft(15,27,u)*(1-soft(42,58,u))*(1-soft(20,34,h+4*noise(u*.09,21,1)))+6*soft(-34,-27,u)*(1-soft(-22,-13,u))*(1-soft(40,60,h));
    // Beds of rock, of uneven thickness, that step back one over the other here and there; lumps, cracks; at its foot fallen rock.
    const S=1.1+2.6*noise(u*.021,h*.026,5),v=u*.021+1.3*noise(u*.013,3,.4),t=h/8.6+v+.75*noise(u*.012,h*.055,17);if(S>0)b-=S*(steps(t)-steps(v));
    b+=2.1*noise(u*.11,h*.085,4)+.8*noise(u*.34,h*.30,6);
    const c=abs(noise(u*.085,h*.014,9));b-=1.5*max(0,1-c/.16)*(1-soft(160,320,a));
    const low=h+H.HIGH;if(low<7){const e=2.2+1.6*noise(u*.09,8,1);cone=max(cone,(e-low)*1.05)+.8*max(0,noise(u*.42,low*.4,8))*soft(5,1,low);}b+=cone;
    return calm*n+b*w;
  }
  // The grid: lines in u and h, closer at the hole. HOLE: the rectangle the small field stands in for.
  const HOLE={u:10.2,h0:-6.4,h1:11},lines=l=>{const r=[l[0][0]];for(let i=0;i<l.length-1;i++){const [a,,]=l[i],[b,s]=l[i+1],n=Math.round((b-a)/s);for(let k=1;k<=n;k++)r.push(a+(b-a)*k/n);}return r;};
  const half=lines([[0],[HOLE.u,.85],[45,1.2],[150,2.1],[400,4.2],[840,8.5]]),U=[...half.slice(1).reverse().map(v=>-v),...half],V=lines([[-11],[HOLE.h0,1.15],[HOLE.h1,.87],[32,1.6],[70,2.8],[135,4]]),NU=U.length,NV=V.length,B=new Float32Array(NU*NV),top=new Float32Array(NU);
  for(let i=0;i<NU;i++){top[i]=crest(U[i]);for(let j=0;j<NV;j++)B[j*NU+i]=face(U[i],min(V[j],top[i]));}
  // Where a value lies between the lines: [which, how far on].
  const find=l=>{const n=l.length,K=512,a=l[0],s=K/(l[n-1]-a),near=new Uint16Array(K+1);for(let k=0,i=0;k<=K;k++){while(i<n-2&&l[i+1]<=a+k/s)i++;near[k]=i;}return v=>{v=max(a,min(l[n-1]-1e-6,v));let i=near[(v-a)*s|0];while(l[i+1]<=v)i++;return i+(v-l[i])/(l[i+1]-l[i]);};},iu=find(U),iv=find(V);
  // Of two triangles, as they are drawn. In g: how far it stands out there, and its slopes along u and h.
  const g=[0,0,0];
  function wall(u,h){
    const s=iu(u),t=iv(h),i=s|0,j=t|0,a=s-i,b=t-j,q=j*NU+i,A=B[q],D=B[q+NU+1],du=U[i+1]-U[i],dh=V[j+1]-V[j];
    if(a>b){const C=B[q+1];g[0]=A+(C-A)*a+(D-C)*b;g[1]=(C-A)/du;g[2]=(D-C)/dh;}else{const C=B[q+NU];g[0]=A+(C-A)*b+(D-C)*a;g[1]=(D-C)/du;g[2]=(C-A)/dh;}return g[0];
  }
  // Metres out of the wall. Near it: by its slope there; farther off less, as something may stand out beside. Over the crest it is open.
  function out(o,h,u){
    const d=o-wall(u,h),k=1/sqrt(1+g[1]*g[1]+g[2]*g[2]),e=d<=.3?0:soft(.3,1.6,d),m=d*(k+(.34-k)*e);if(h<50)return m;
    const i=iu(u),a=i|0,t=(h-top[a]-(top[a+1]-top[a])*(i-a))*.8;return t>m?t:m;
  }

  // ---------- the hole ----------
  // The end of the tunnel as the tutorial leaves it: drilled through (its tip at P.OUT), the last rock fallen out. Behind the drill it has come down (BACK).
  const BACK=-8.3,BOX={x0:-10.4,x1:4,y0:-7,y1:11.6,z0:-10.8,z1:10.8,cell:.3},NX=Math.round((BOX.x1-BOX.x0)/BOX.cell)+1,NY=Math.round((BOX.y1-BOX.y0)/BOX.cell)+1,NZ=Math.round((BOX.z1-BOX.z0)/BOX.cell)+1,F=new Float32Array(NX*NY*NZ);
  function tunnel(o,h,u){
    if(abs(u)>8.6||h>9.2||h<-1.8)return -3;
    // (Its plain shape first: well inside or well outside of it nothing has to be worked out.)
    const k=cl((o+9.8)/8.4),s=k*k*(3-2*k),a=1.9+5*s,b=3.1+4.4*s,e=max(1-hypot(u/a,max(0,h-b*.3)/(b*.7)),1-hypot(u/2.3,max(0,h-1.3)/2.4))*min(a,b*.7)*.8;if(e<-1.1)return -3;if(e>1.5&&h>2.2&&o>BACK+2.8)return e-.6;
    const [x,y,z]=H.there(o,h,u);let d=P.open(x,y,z,P.OUT,false,true);
    if(o<-5)d=min(d,(o-BACK-.35*noise(5,h*.6,u*.6)-.2*noise(8,h*1.6,u*1.6)-.5*max(0,1.6-h))*.85);
    return smin(d,(h+1.15)*.9,.4);
  }
  // (Fine unevenness of its own; gone where the grid begins.)
  // (And where the climber goes down the rock draws back under the ledge's lip, so that the pickaxes hang free over its edge.)
  const rough=(o,h,u)=>(1-soft(7.6,10,abs(u)))*(1-soft(8.4,10.6,h))*soft(-6.2,-4.6,h)*(.26*noise(u*.62,h*.62,o*.62+3)+.11*noise(u*1.5,h*1.5,o*1.5))*(1-.7*under(h,u))-.62*under(h,u),under=(h,u)=>(1-soft(.7,1.9,abs(u-H.LANE)))*soft(-4.7,-3.2,h)*(1-soft(-.5,-.3,h));
  for(let j=0,i=0;j<NY;j++)for(let k=0;k<NZ;k++){
    const h=BOX.y0+j*BOX.cell,u=BOX.z0+k*BOX.cell,b=wall(u,h),s=1/sqrt(1+g[1]*g[1]+g[2]*g[2]);
    for(let l=0;l<NX;l++,i++){const o=BOX.x0+l*BOX.cell;let d=o-b;d*=s+(.34-s)*(d<=.3?0:soft(.3,1.6,d));if(d<2.6){if(d>-1)d-=rough(o,h,u);if(o>-9.6){const t=tunnel(o,h,u);d=smax(d,t,.3);}}F[i]=cl(d,-3,2.6);}
  }
  const field=caveGrid(F,NX,NY,NZ,BOX);
  // The drill, a box with a pointed end; solid.
  const machine=(o,h,u)=>P.machine(...H.there(o,h,u),P.OUT);
  // Metres to the rock (drill: with the drill), told from the ledge.
  function rock(o,h,u,drill=false){
    let d;if(abs(u)<HOLE.u&&h>HOLE.h0&&h<HOLE.h1&&o<BOX.x1-.05)d=o<BOX.x0+.05?-3:field.at(o,h,u);else d=out(o,h,u);
    return drill&&o<1&&abs(u)<4&&h<6?min(d,machine(o,h,u)):d;
  }
  const at=(x,y,z)=>rock(H.Z-z,y-FLOOR,x-H.X,true);
  // Its outline: how far out it stands at most, over some metres of u.
  const line=new Float32Array(NU);{const most=U.map((_,i)=>{let m=-99;for(let j=0;j<NV;j++)m=max(m,B[j*NU+i]);return m;});for(let i=0;i<NU;i++){let m=-99;for(let k=0;k<NU;k++)if(abs(U[k]-U[i])<26)m=max(m,most[k]);line[i]=m;}}
  const far=(x,z)=>{const u=x-H.X,i=iu(u)|0;return (H.Z-z-max(line[i],line[i+1],1))*.85;};
  // The height one stands at, from h down.
  function floorAt(o,u,h=6){let y=h,d=rock(o,y,u),n=0;while(d>.004&&n++<400){y-=max(.004,d*.7);if(y<ground(H.X+u,H.Z-o)-FLOOR)break;d=rock(o,y,u);}return max(y,ground(H.X+u,H.Z-o)-FLOOR);}
  // Where the rock begins for who comes from outside at h: o.
  function faceAt(h,u,o=3.9){let d=rock(o,h,u),n=0;while(d>.003&&n++<400){o-=max(.003,d*.7);d=rock(o,h,u);}return o;}
  // Blocks that lie before it, most of them under the gullies: [kind, x, z, size, turn, how deep in the ground] for the plain's own stones (horse-room.js: stone).
  const blocks=[];{let q=4711;const R=(a,b)=>{q=Math.imul(1664525,q)+1013904223>>>0;return a+(b-a)*q/4294967296;};for(let i=0;i<44;i++){const c=i<26?GULLIES[i%2][0]+R(-19,19):R(-130,130),big=i%5===0;if(abs(c)<15)continue;const o=wall(c,-H.HIGH+.8)+R(big?1:.5,big?9:14),z=H.Z-max(o,2);blocks.push([Math.floor(R(0,4)),H.X+c,z,big?R(2.6,4.6):R(.7,2.1),R(0,6.3),R(.38,.7)]);}}
  const FO=3.4,FU=H.LANE-.2,FOOT={...H.world(FLOOR,FO,0,FU),y:ground(H.X+FU,H.Z-FO),yaw:0,pitch:.045},MOUTH={...H.world(FLOOR,0,0,0),yaw:0,wide:14,high:7.5};
  return {F:at,far,FOOT,MOUTH,FLOOR,FO,FU,blocks,keeps:(x,z)=>abs(x-H.X-3)<13&&z>H.Z-44||z>H.Z-1-max(0,line[iu(x-H.X)|0]),
    U,V,B,NU,NV,top,HOLE,field,BOX,wall:(u,h)=>wall(u,h),slopes:g,rock,floorAt,faceAt,crest,at,high:u=>top[iu(u)|0],cell:(u,h)=>[iu(u),iv(h)]};
}

// ---------- the scene (pure) ----------
// view(t): where the camera is, which way it looks ({x, y, z, yaw, pitch, fov, own: 0..1: how far it is in the climber's head}); body(t): the climber: head, how they stand, feet; grips: where their picks bite.
function mouthScene(hill,ground){
  const H=mouthRules,{min,max,abs,hypot,sin,cos,atan2,sqrt,floor,PI}=Math,{cl,soft,ease,line,hops,LANE,FALL,GRAVITY,EYE}=H,grass=(o,u)=>ground(H.X+u,H.Z-o)-hill.FLOOR;
  const grips=H.GRIPS.map(([i,t,down,side],n)=>{const u=LANE+side;let o=-.42,h;if(down)o=hill.faceAt(h=-down,u);else h=hill.floorAt(o,u,1)-.03;return {i,t,out:H.OUT[n],o,h,u};}),EDGE=(grips[0].h+grips[1].h)/2,stand=hill.FOOT.y-hill.FLOOR;
  // ---------- their head: from when they stand at the edge ----------
  // They bend down, let themselves over the edge until they hang by both pickaxes, their eyes under it; go lower and lower; let go, land, and step back from the rock as they turn round.
  const top=hill.floorAt(-.62,LANE,2),off=(h,k=.5)=>hill.faceAt(h,LANE)+k,H1=EDGE-.46,H2=EDGE-.76,H3=EDGE-1.12,H4=-1.62,LANDS=FALL+sqrt(2*(H4-EYE-stand)/GRAVITY),O4=off(H4,.56);
  const hang=line([[H.WALK[1]-.1,-.60,top+1.60],[3.4,-.74,top+1.12],[3.75,-.50,top+.76],[4.08,-.01,EDGE+.36],[4.5,.22,EDGE-.27],[5.0,.25,H1],[5.4,.25,H1],[5.92,off(H2,.5),H2],[6.1,off(H2,.5),H2],[6.46,off(H3,.52),H3],[6.62,off(H3,.52),H3],[FALL,O4,H4]]),step=line([[FALL,O4,LANE],[LANDS,1.35,LANE],[H.ROUND[0]+.6,1.75,LANE-.02],[H.ROUND[1],hill.FO,hill.FU]]);
  const v=[0,0,0];
  function eye(t){
    if(t<=FALL){hang(t,v);const o=v[0],h=v[1];return [o,h,LANE];}
    step(t,v);const o=v[0],u=v[1],s=t-LANDS,g=grass(o,u)+(stand-grass(hill.FO,hill.FU))*soft(LANDS,H.ROUND[1],t);if(s<0)return [o,H4-GRAVITY*(t-FALL)**2/2,u];
    // (The knees give: a spring, no more.)
    const hit=GRAVITY*(LANDS-FALL);return [o,g+EYE-hit*s*Math.exp(-s*10)*.62*(1-soft(1.2,1.6,s)),u];
  }
  // Which way they look: yaw (PI: into the rock, 0: out over the plain), pitch.
  const gaze=line([[4.3,PI-.24,.44],[5.45,PI-.20,.46],[5.85,PI-.10,-.12],[6.0,PI-.06,-.34],[6.35,PI+.04,-.30],[6.6,PI+.05,-.40],[7.0,PI-.02,-.60],[7.3,PI-.10,-.40],[H.ROUND[1],0,hill.FOOT.pitch]]);

  // ---------- the camera ----------
  // Low over the grass towards the lamps, up from below to their back, into their head.
  // (From the climber's side: so the drill's flank, its orange plates and stripes, stand behind them.)
  const V0=[-13,0,-1.7],over=(o,u,k)=>grass(o,u)+k;
  const way=line([[0,37,over(37,10.6,2.3),10.6],[1.1,23.6,over(23.6,9.6,1.95),9.6],[2.2,12.6,over(12.6,9.0,2.2),9.0],[3.1,5.9,-1.15,8.3],[3.9,3.1,.30,6.3],[4.6,1.62,.62,3.75],[H.EYES[1],.25,H1,LANE]],V0);
  const aim=line([[0,-3,1.4,.4],[1.6,-3,1.4,.4],[2.6,-2.7,1.2,.8],[3.3,-2.2,.85,1.1],[4.1,-1.9,.50,1.2],[4.8,-2.0,.35,1.5],[H.EYES[1],-2.4,.4,LANE-.8]]);
  const p=[0,0,0],q=[0,0,0];
  function view(t,r={}){
    t=cl(t,0,H.LENGTH);const own=ease(...H.EYES,t);let o,h,u,yaw,pitch;gaze(t,q);
    if(own<1){
      way(t,p);[o,h,u]=p;const e=eye(t);const g0=q[0],g1=q[1];aim(t,q);const a=q[0]-o,b=q[1]-h,c=q[2]-u;yaw=atan2(-c,a);if(yaw<0)yaw+=2*PI;pitch=atan2(b,hypot(a,c));
      const k=soft(H.EYES[0]+.25,H.EYES[1],t);o+=(e[0]-o)*own;h+=(e[1]-h)*own;u+=(e[2]-u)*own;yaw+=(g0-yaw)*k;pitch+=(g1-pitch)*k;
    }else{[o,h,u]=eye(t);yaw=q[0];pitch=q[1];}
    H.world(hill.FLOOR,o,h,u,r);r.yaw=yaw;r.pitch=pitch;r.fov=H.WIDE[0]+(H.WIDE[1]-H.WIDE[0])*soft(3.0,H.EYES[1],t);r.own=own;return r;
  }

  // ---------- the climber ----------
  // The way past the drill, by metres; they walk along it, step for step.
  const WAY=[[-7.0,1.5],[-6.4,2.05],[-5.2,LANE],[-.62,LANE]],LONG=[0];for(let i=1;i<WAY.length;i++)LONG.push(LONG[i-1]+hypot(WAY[i][0]-WAY[i-1][0],WAY[i][1]-WAY[i-1][1]));
  const track=line(WAY.map((w,i)=>[LONG[i],...w])),ALL=LONG[LONG.length-1],[W0,W1]=H.WALK,gone=t=>{const k=cl((t-W0)/(W1-W0));return ALL*(k<.82?k/.91:(k-(k-.82)**2/.36)/.91);},STEP=.76;
  const along=(d,side)=>{const a=track(cl(d,0,ALL)),b=track(cl(d+.05,0,ALL+.0)),c=track(cl(d-.05,0,ALL)),x=b[0]-c[0],z=b[1]-c[1],l=hypot(x,z)||1;return {o:a[0]+min(0,d)-z/l*side,u:a[1]+x/l*side,f:atan2(z,x)};};
  // head: [o, h], lean: how far they bend forward (rad), face: which way they face (0: out).
  const bend=line([[W1-.3,.10],[3.4,.95],[3.75,1.15],[4.08,.66],[4.5,.20],[5.4,.12]]);
  // The feet once they have turned: [o, h] each; first the right one goes down over the edge.
  const wallAt=h=>hill.faceAt(h,LANE)+.06,feet=[hops([[3.72,-.44,top+.07],[4.0,.12,-.45],[4.36,wallAt(-1.35),-1.35],[4.8,wallAt(-1.82),-1.82],[9,wallAt(-1.82),-1.82]]),hops([[3.5,-.40,top+.07],[3.78,.16,-.40],[4.14,wallAt(-1.15),-1.15],[4.55,wallAt(-1.62),-1.62],[9,wallAt(-1.62),-1.62]])];
  function body(t){
    const d=gone(t),on=soft(W1-.12,W1+.12,t),a=along(d,0),r={d,turned:ease(...H.TURNS,t)};r.face=a.f*(1-r.turned)+PI*r.turned;r.lean=bend(t)[0];
    const fl=hill.floorAt(a.o,a.u,2),pace=cl(min(t-W0,W1-t)*4),bob=.022*cos(d/STEP*2*PI)*pace,h=hang(t);r.head=[a.o+.07+(h[0]-a.o-.07)*on,fl+1.63+bob+(h[1]-fl-1.63-bob)*on,a.u+(LANE-a.u)*on];
    // Each foot stands while the body goes over it, then swings on.
    r.feet=[0,1].map(i=>{
      const c=d/(2*STEP)+i/2,n=floor(c),f=c-n,D=k=>2*STEP*(k+.3-i/2),s=f<.6?0:(f-.6)/.4,e=s*s*(3-2*s),w=along(min(D(n)+(D(n+1)-D(n))*e,ALL-.02+.1*i),i?-.1:.1),g=[w.o,hill.floorAt(w.o,w.u,1.5)+.07+.13*sin(PI*s)*pace,w.u];
      const k=soft(3.0+i*.12,3.5+i*.05,t),z=feet[i](t);return [g[0]+(z[0]-g[0])*k,g[1]+(z[1]-g[1])*k+.10*sin(PI*k),g[2]+(LANE+(i?-.13:.13)-g[2])*k];});
    r.swing=sin(d/STEP*PI)*pace*(1-r.turned);return r;
  }
  const from={...view(0),v:[V0[2],0,-V0[0]]};delete from.own;
  return {LENGTH:H.LENGTH,LANDS,EDGE,grips,eye,view,body,from,stand};
}

// ---------- what is seen (browser only) ----------
// o: {scene, level (its plain built; level.hill: startHill's), camera, night: plainNight's or null, layer: where the game draws hands (fight.layer), fx: chips where a pick bites (climbFx's) or none, say(sound, ..)}.
// The mountain, the drill and its light stay; the climber, the hands go when it is done. step(dt): once a picture until done; end(): at once.
function startHole({scene,level,camera,night=null,layer=null,fx=null,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);}}){
  if(fx&&!(fx.update&&fx.chips))fx=null;// (room.chips it is, not room.fx)
  const V=THREE.Vector3,V4=THREE.Vector4,M4=THREE.Matrix4,H=mouthRules,P=drillPlace,hill=level.hill,S=mouthScene(hill,level.ground),{min,max,abs,sin,cos,hypot,PI}=Math,{cl,soft}=H,{FLOOR}=hill,L=level.look,kit=level.plain.kit,has=w=>L.common.includes(w);

  // ---------- light: the drill's two lamps ----------
  // lampGlow: near them, round about; lampBeam: ahead of them, out over the ledge's edge down onto the grass. (All after haze(): the night is made in there.)
  const at=[-.87,.87].map(u=>{const q=H.world(FLOOR,P.OUT-1.8-P.LEDGE,2.42,u);return new V(q.x,q.y,q.z);}),own={lamps:{value:at}}/* what they throw on your hands (hand-light.js) */,_=level.lamps_=at.map(q=>({at:new V4(q.x,q.y,q.z-.25,13),colour:new V(.80,.56,.32),low:FLOOR})),EDGE=(at[0].y-FLOOR+.2)/(at[0].z-H.Z-.3);
  const LIGHT=`uniform vec3 lamps_[2];
    float lampOn(){return (.93+.05*sin(t*2.1)*sin(t*13.)+.02*sin(t*47.))*${has('uniform float night')||has('float night')?'mix(.35,1.,night)':'1.'};}
    vec3 lampGlow(vec3 p,vec3 N){vec3 l=vec3(0.);for(int i=0;i<2;i++){vec3 d=lamps_[i]-p;d.z-=.25;float r=length(d),a=max(0.,1.-r/13.);l+=vec3(1.,.74,.44)*a*a*(.16+.84*max(0.,dot(N,d/r)))*1.5/(.6+r*.28);}return l*lampOn();}
    vec3 lampBeam(vec3 p,vec3 N){vec3 l=vec3(0.);for(int i=0;i<2;i++){vec3 d=lamps_[i]-p;float r=length(d);d/=r;float out_=lamps_[i].z-p.z;if(out_<.1)continue;
      float c=dot(-d,normalize(vec3(i==0?-.10:.10,-.30,-1.))),low=(lamps_[i].y-p.y)/out_;l+=vec3(1.,.70,.40)*smoothstep(.76,.985,c)*(.3+.7*max(0.,dot(N,d)))*(1.-smoothstep(${(EDGE-.05).toFixed(3)},${(EDGE+.09).toFixed(3)},low))*3.1/(1.+r*r*.012)*(1.-smoothstep(30.,62.,r));}return l*lampOn();}
    ${has('plainLight')?'':'vec3 plainLight(vec3 p,vec3 N,float open,float seen){return WARM*1.12*max(0.,dot(N,sun))*seen*clouds(p.xz)+(BLUE*(1.16+.30*N.y)+vec3(.34,.35,.18)*max(0.,.7-N.y*.6))*(.42+.58*open);}'}
  `,LU={lamps_:own.lamps},shader=o=>kit.shader({...o,uniforms:{...LU,...o.uniforms},vertexShader:o.vertexShader,fragmentShader:LIGHT+o.fragmentShader});
  // The plain's own ground, grass and stones get the beams too: what they know of bombs (flash) knows of the lamps as well.
  const FIRE='vec3 flash(vec3 p,vec3 N){return ',lend=s=>s.replace(FIRE,LIGHT.split('\n').filter(l=>!/plainLight|lampGlow/.test(l)).join('\n')+FIRE+`${has('nightFire()')?'nightFire()*':''}lampBeam(p,N)+`);
  for(const m of scene.children){const q=m.material;if(q&&q.fragmentShader&&q.vertexShader.includes(FIRE)&&q.uniforms.shade){q.vertexShader=lend(q.vertexShader);q.fragmentShader=lend(q.fragmentShader);q.uniforms.lamps_=own.lamps;q.needsUpdate=true;}}

  // ---------- the mountain ----------
  const group=new THREE.Group();group.matrixAutoUpdate=false;scene.add(group);
  const face=shader({side:THREE.DoubleSide,defines:{MOSS:'(.95*smoothstep(.40,.62,trit(o*.05+.6,w).r)*(1.-s.y))'},
    vertexShader:'attribute vec2 sh;varying vec3 p,n,o;varying vec2 s;varying float id;void main(){p=position;o=p*.62;n=normal;s=sh;id=.3;gl_Position=deep(projectionMatrix*viewMatrix*vec4(p,1.));}',
    fragmentShader:kit.STONE.replace('.5*smoothstep(.60,.72','.10*smoothstep(.60,.72')+`void main(){vec3 N=normalize(n),G=N;float far=length(cameraPosition-p),near=1.-smoothstep(4.,26.,far);
      vec3 w=abs(G)/(abs(G.x)+abs(G.y)+abs(G.z)),a=skin(N,G.y);
      // Beds, one paler than the next; dark streaks where water comes down.
      float bed=tex(vec2(p.x*.0031+.2,(p.y+.155*p.x)*.033+tex(p.xy*.006).r*.34)).r,run=tex(vec2(p.x*.047+p.z*.03,p.y*.0052)).g;a*=.78+.46*smoothstep(.30,.70,bed);a*=1.-.38*smoothstep(.42,.62,run)*(1.-abs(G.y))*(1.-s.y);
      vec4 m=trit(p*.055+.3,w);a*=.80+.44*m.r;N=normalize(N+vec3(m.r-.45,m.g-.4,m.a-.45)*.55);
      // Grass where it is flat enough.
      float flat_=smoothstep(.66,.84,G.y+(m.g-.4)*.35)*(1.-s.y)*smoothstep(8.,13.,max(abs(p.x-${H.X.toFixed(1)}),p.y-${FLOOR.toFixed(1)}));a=mix(a,vec3(.27,.335,.115)*(.45+1.1*tex(p.xz*.4).r),flat_*.8);
      // Where the drill has been: broken, pale, no moss.
      if(s.y>.01){vec4 r=trit(p*.23,w),f=trit(p*.9+.4,w);vec3 b=mix(vec3(.36,.31,.25),vec3(.74,.65,.51),smoothstep(.34,.60,r.r*.55+f.r*.45))*(.30+1.5*dot(tri(p*.42,w),vec3(.333)));b*=(1.-.5*(1.-smoothstep(0.,.09,r.b)))*(1.-.35*(1.-smoothstep(0.,.08,f.b)));a=mix(a,b,s.y*.9);N=normalize(N+vec3(f.r-.45,f.g-.35,f.a-.45)*.9*s.y);}
      // (At arm's length: grain.)
      if(near>0.){vec4 g=trit(p*1.9+.6,w),f=trit(p*6.3+.2,w);a*=1.+near*(.8*(g.r-.45)+.9*(dot(tri(p*1.6+.1,w),vec3(.333))-.30)+.5*(f.r-.45));N=normalize(N+(vec3(g.r-.45,g.g-.35,g.a-.45)*1.1+vec3(f.r-.45,f.g-.35,f.a-.45)*.6)*near);}
      a*=.55+.45*s.x;
      gl_FragColor=vec4(haze(a*plainLight(p,N,s.x,smoothstep(.15,.5,s.x)),p)+a*(lampGlow(p,N)+lampBeam(p,N)),1.);}`});
  const add=(pos,nor,sh,idx)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('sh',new THREE.BufferAttribute(sh,2));g.setIndex(idx);const m=new THREE.Mesh(g,face);m.matrixAutoUpdate=false;group.add(m);return m;};
  let open=null;
  {// The wall: its grid as it is, without the rectangle of the hole.
    const {U,V:VV,B,NU,NV,top,HOLE}=hill,n=NU*NV,pos=new Float32Array(n*3),nor=new Float32Array(n*3),sh=new Float32Array(n*2),idx=[];
    for(let j=0,k=0;j<NV;j++)for(let i=0;i<NU;i++,k++){
      const y=min(VV[j],top[i]),b=B[k],i0=max(0,i-1),i1=min(NU-1,i+1),j0=max(0,j-1),j1=min(NV-1,j+1),bu=(B[j*NU+i1]-B[j*NU+i0])/(U[i1]-U[i0]),dh=min(VV[j1],top[i])-min(VV[j0],top[i]),bh=dh>.01?(B[j1*NU+i]-B[j0*NU+i])/dh:-1.5,l=hypot(1,bu,bh);
      pos[k*3]=H.X+U[i];pos[k*3+1]=FLOOR+y;pos[k*3+2]=H.Z-b;nor[k*3]=-bu/l;nor[k*3+1]=-bh/l;nor[k*3+2]=-1/l;
      // (How hollow it lies: against what is some metres round it.)
      let s=0,c=0;for(const [a,d] of [[-3,0],[3,0],[0,-2],[0,2],[-2,2],[2,2]]){const q=min(NU-1,max(0,i+a)),r=min(NV-1,max(0,j+d));s+=B[r*NU+q];c++;}const w=max(1,(U[min(NU-1,i+3)]-U[max(0,i-3)])/2);sh[k*2]=cl(.74+(b-s/c)/w*.62,.12,1);
      if(i&&j&&!(VV[j-1]>=top[i]&&VV[j-1]>=top[i-1])&&!(U[i-1]>-HOLE.u-.01&&U[i]<HOLE.u+.01&&VV[j-1]>HOLE.h0-.01&&VV[j]<HOLE.h1+.01)){const a=k-NU-1,b=k-NU,c=k,d=k-1;idx.push(a,b,c,a,c,d);}
    }
    add(pos,nor,sh,n>65535?idx:new THREE.Uint16BufferAttribute(idx,1));
    open=(u,h)=>{const [s,t]=hill.cell(u,h),i=s|0,j=t|0,a=s-i,b=t-j,q=(j*NU+i)*2,r=q+NU*2;return (sh[q]*(1-a)+sh[q+2]*a)*(1-b)+(sh[r]*(1-a)+sh[r+2]*a)*b;};
  }
  {// The hole.
    const m=caveMesh(hill.field,hill.field.at),n=m.pos.length/3,pos=new Float32Array(n*3),nor=new Float32Array(n*3),sh=new Float32Array(n*2),F=hill.field.at,E=.14;
    for(let i=0;i<n;i++){const o=m.pos[i*3],h=m.pos[i*3+1],u=m.pos[i*3+2],a=F(o+E,h,u)-F(o-E,h,u),b=F(o,h+E,u)-F(o,h-E,u),c=F(o,h,u+E)-F(o,h,u-E),l=hypot(a,b,c)||1;
      pos[i*3]=H.X+u;pos[i*3+1]=FLOOR+h;pos[i*3+2]=H.Z-o;nor[i*3]=c/l;nor[i*3+1]=b/l;nor[i*3+2]=-a/l;
      let s=0;for(const d of [.3,.8,1.8])s+=cl(F(o+a/l*d,h+b/l*d,u+c/l*d)/d/.8);const deep=soft(-.6,-5.5,o)*(h>-.6?1:0),d=hill.wall(u,h)-o,q=soft(.15,1.1,d);sh[i*2]=cl(open(u,h)*(1-q)+q*s/3*(1-.82*deep),.05,1);sh[i*2+1]=q*soft(-1.1,-.4,h);}
    // (Its faces were wound for its own axes; ours are mirrored once: u is x, o runs against z.)
    add(pos,nor,sh,m.idx);
  }
  // Its shadow by day on the grass before it, and the bare strip along its foot: into the plain's map (r: sun, g: no grass, a: sky).
  {const tex=level.plain.U.shade,N=level.DOTS||1024,W=level.SIDE||256,map=tex.value.image.data,sun=level.plain.U.sun.value,Q=16,n=N/Q,cell=W/N,row0=Math.floor(((H.Z-150)/W+.5)*n),lit=new Float32Array((n+1)*(n-row0+1)).fill(1);
    for(let j=row0;j<=n;j++)for(let i=0;i<=n;i++){const x=(i/n-.5)*W,z=(j/n-.5)*W;if(z>H.Z+30)break;let s=1;for(let k=1;k<16;k++){const f=k*12,o=H.Z-z-sun.z*f,u=x+sun.x*f,h=level.ground(x,z)+sun.y*f-FLOOR;if(o>40)continue;const T=hill.high(u);if(h<T-2&&o<hill.wall(u,min(h,130))){s=0;break;}}lit[(j-row0)*(n+1)+i]=s;}
    // (By squares: most are all in the sun.)
    for(let j0=0;j0<n-row0;j0++)for(let i0=0;i0<n;i0++){const q=j0*(n+1)+i0,a=lit[q],b=lit[q+1],c=lit[q+n+1],d=lit[q+n+2];if(a+b+c+d===4)continue;
      for(let y=0;y<Q;y++)for(let x=0,k=(((row0+j0)*Q+y)*N+i0*Q)*4;x<Q;x++,k+=4){const u=x/Q,v=y/Q,s=(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v;if(s<.8)map[k]=min(map[k],255*soft(.2,.8,s));}}
    // (Along its foot, from the grass in until one is well under the rock.)
    for(let i=0;i<N;i++){const x=((i+.5)/N-.5)*W,o=max(hill.wall(x-H.X,level.ground(x,H.Z-4)+.5-FLOOR),abs(x-H.X)<9?1:-99)+3.4;let deep=0;for(let j=Math.floor(((H.Z-o)/W+.5)*N);j<N&&deep<3;j++){
      const z=((j+.5)/N-.5)*W,d=hill.rock(H.Z-z,level.ground(x,z)+.5-FLOOR,x-H.X),k=(j*N+i)*4;deep=d<-.6?deep+1:0;if(d<=2.6){map[k+1]=max(map[k+1],255*cl(1.25-d/.9));map[k+3]=min(map[k+3],255*cl(.35+.65*d/2.4));}}}
    tex.value.needsUpdate=true;}

  // ---------- the drill, as the tutorial leaves it ----------
  // (heat: its teeth are still warm from the rock.)
  let heat=null;
  const T=new M4().set(0,0,1,H.X-P.Z, 0,1,0,FLOOR-P.Y, -1,0,0,H.Z+P.LEDGE, 0,0,0,1),home=new THREE.Group();home.matrixAutoUpdate=false;home.matrix.copy(T);group.add(home);
  {const red=H.world(FLOOR,P.OUT-4.65-P.LEDGE,2.05,0),look={U:{...L.U,...LU,lampPos:{value:[...at,new V(red.x,red.y,red.z)]},lampCol:{value:[...at.map(()=>new V4(1.2,.9,.55,6)),new V4(.5,.04,.02,3.4)]}},common:L.common+LIGHT+'const int NL=3;uniform vec3 lampPos[NL];uniform vec4 lampCol[NL];',lightsGLSL:''};
    // (It stands still: its engine's sounds need not be worked out.)
    const A=typeof audio!=='undefined'?audio:{},ready=A.drillReady;if(ready)A.drillReady=()=>{};
    const D=drillMachine(home,{...look,lightsGLSL:'vec3 lamps(vec3 p,vec3 N){return vec3(0.);}'}),[body,stones,dust,halos]=D.group.children,G=body.material,u=G.uniforms;D.set({front:P.OUT,run:0,t:1.2});if(ready)A.drillReady=ready;
    // (Its body and haloes are placed by its bones alone: they are told in the plain's metres. Its light: that of the plain, and its own after it.)
    for(const b of D.bones)b.premultiply(T);u.lampAt.value.applyMatrix4(T);stones.visible=dust.visible=false;heat=u.heat;for(const g of [u.glows.value[2]])g.set(3.2,2.6,1.75);
    let f=G.fragmentShader;const swap=(a,b)=>{const g=f.replace(a,b);if(g===f)throw Error('the drill has another shader: '+a);f=g;};
    swap('uniform vec4 boom;uniform vec3 lampAt','uniform vec3 lampAt');swap(/vec3 l=mix\(.*?\)\+lamps\(p,N\),s=vec3\(0\.\);/,'float in_=1.-smoothstep(.5,7.5,p.z-'+H.Z.toFixed(1)+');vec3 l=plainLight(p,N,.2+.6*in_,in_*.6),fire=lampGlow(p,N)*.8+vec3(1.10,.86,.58)*(.62+.38*N.y)*lampOn(),s=vec3(0.);');swap('l+=lampOn*','fire+=lampOn*');swap('l+=vec3(1.5,.75,.3)*heat','fire+=vec3(1.5,.55,.2)*heat');
    swap(/gl_FragColor=vec4\(haze\(.*\)\+e,1\.\);/,'gl_FragColor=vec4(haze(a*l+pow(1.-max(dot(N,E),0.),3.)*.09*l,p)+a*fire+s*k*.5+e,1.);');G.fragmentShader=f.replace(/lampOn\*/g,'lampRed*').replace('lampAt,lampOn;','lampAt,lampRed;');u.lampRed=u.lampOn;for(const m of [body,halos])m.matrixAutoUpdate=false;}
  // The light itself: two cones out into the night, thin; a glow round each lamp that one sees from far off; a little smoke over the exhaust, lit by them.
  {const pos=[],k=[],id=[],n=20,R=7;at.forEach((c,i)=>{const d=new V(i?.10:-.10,-.17,-1).normalize(),x=new V(0,1,0).cross(d).normalize(),y=d.clone().cross(x),b=pos.length/3;for(let r=0;r<=R;r++)for(let j=0;j<=n;j++){const f=(r/R)**1.6,l=f*26,w=.12+l*.15,a=j/n*2*PI;pos.push(c.x+d.x*l+(x.x*cos(a)+y.x*sin(a))*w,c.y+d.y*l+(x.y*cos(a)+y.y*sin(a))*w,c.z+d.z*l+(x.z*cos(a)+y.z*sin(a))*w);k.push(x.x*cos(a)+y.x*sin(a),x.y*cos(a)+y.y*sin(a),x.z*cos(a)+y.z*sin(a),f);}
      for(let r=0;r<R;r++)for(let j=0;j<n;j++){const a=b+r*(n+1)+j;id.push(a,a+1,a+n+2,a,a+n+2,a+n+1);}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('k',new THREE.Float32BufferAttribute(k,4));g.setIndex(id);
    const cone=new THREE.Mesh(g,shader({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'attribute vec4 k;varying vec4 e;varying vec3 p;void main(){p=position;e=k;gl_Position=deep(projectionMatrix*viewMatrix*vec4(p,1.));}',
      fragmentShader:'varying vec4 e;varying vec3 p;void main(){float a=abs(dot(normalize(e.xyz),normalize(cameraPosition-p)));a=smoothstep(0.,1.,a);a*=a;float n=tex(p.xz*.05+t*vec2(.004,.002)+p.y*.07).r;gl_FragColor=vec4(vec3(1.,.80,.52)*a*(1.-e.w)*(1.-e.w)*(.5+n)*.13*smoothstep(.4,3.,length(cameraPosition-p))*lampOn(),1.);}'}));cone.renderOrder=4;cone.frustumCulled=false;group.add(cone);
    const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));q.setIndex([0,1,2,1,3,2]);const pipe=H.world(FLOOR,P.OUT-2.72-P.LEDGE,2.40,.3),a=[...at.flatMap(c=>[c.x,c.y,c.z-.1,-1]),...Array.from({length:9},(_,i)=>[pipe.x,pipe.y,pipe.z,i/9]).flat()];q.setAttribute('a',new THREE.InstancedBufferAttribute(new Float32Array(a),4));q.instanceCount=11;
    const soft_=new THREE.Mesh(q,shader({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      vertexShader:`attribute vec4 a;varying vec2 u;varying vec3 p;varying float s,k;void main(){u=position.xy;s=a.w;vec3 c=a.xyz;float r=length(c-cameraPosition),size;if(s<0.){size=.42+r*.015;k=1.;c+=normalize(cameraPosition-c)*.3;}else{float g=fract(t*.11+s);k=smoothstep(0.,.12,g)*(1.-g)*(1.-g);size=.10+1.05*g;c+=vec3(.5*sin(s*40.)*g-.25*g,2.6*g,-.7*g*g+.3*sin(t*.6+s*9.)*g);}
        vec3 v=normalize(c-cameraPosition),x=normalize(vec3(-v.z,0.,v.x));p=c+(x*u.x+cross(x,v)*u.y)*size;gl_Position=deep(projectionMatrix*viewMatrix*vec4(p,1.));}`,
      fragmentShader:`varying vec2 u;varying vec3 p;varying float s,k;void main(){float r=dot(u,u);if(r>1.)discard;if(s<0.){float g=pow(1.-sqrt(r),2.6);gl_FragColor=vec4(vec3(1.,.74,.42)*g*.75*lampOn(),0.);return;}
        float n=tex(u*.17+vec2(s*7.,s*3.-t*.02)).r,a=smoothstep(.30,.66,n+.2-.3*r)*(1.-r)*k*.55;gl_FragColor=vec4((haze(vec3(.42,.42,.44),p)+vec3(1.1,.85,.58)*lampGlow(p,vec3(0.,0.,1.)))*a,a);}`}));soft_.renderOrder=5;soft_.frustumCulled=false;group.add(soft_);}

  // ---------- the climber ----------
  // Made of the same things one sees of oneself in the game: the pickaxes with the fists on them, the sleeves (pickaxe.build); a hood, a pack. One mesh, its parts moved in the shader.
  const [PICK,FORE,ARM,CHEST,HEAD,HIP,THIGH,SHIN,FOOT,BONES]=[0,2,4,6,7,8,9,11,13,15],SIZE=Math.tan(35*PI/180)/Math.tan(27.5*PI/180),bones=Array.from({length:BONES},()=>new M4()),me={bones:{value:bones},near:{value:1},skin:typeof pickLook!=='undefined'&&pickLook.there()?pickLook.skin():{value:null}};
  const climber=(()=>{
    const pos=[],nor=[],tint=[],bone=[],flat=[]/* PICK: where on the pickaxes' skin, or none */,c=new THREE.Color(),v=new V(),SLEEVE=0x80848c,GLOVE=0x404349,HEM=0x2a2c30,CLOTH=0x4c5058,DARK=0x23262b,TAPE=0xc4622a,LEG=0x3a3d44;
    const put=(g,b,hex,flip=false)=>{c.set(max(0,hex)).convertLinearToSRGB();const p=g.attributes.position,q=g.attributes.normal,I=g.index?g.index.array:p.array.map((_,i)=>i).slice(0,p.count);for(const i of I){v.fromBufferAttribute(p,i);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i);nor.push(v.x,v.y,v.z);tint.push(c.r,c.g,c.b);bone.push(b);if(g.attributes.uv&&hex===SKIN)flat.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));else flat.push(-1,-1);}g.dispose();},SKIN=-1,worn=pickaxe.LOOK==='worn'&&typeof pickLook!=='undefined'&&pickLook.there();
    if(worn)for(const i of [0,1])put(pickLook.shape(i).clone(),PICK+i,SKIN);// (PICK: pick-look.js)
    pickaxe.build(q=>{if(/^pick|^cuff$|^hem$/.test(q.name)&&!/chalk/.test(q.name)&&q.color!==0xe9e7e0)for(const i of [0,1]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.normals,3));g.setIndex([...q.indices]);if(/^cuff|^hem/.test(q.name)){if(q.positions.length<30)continue;g.scale(1.35,1.35,1.35);put(g,FORE+i,q.color);}else put(g,PICK+i,q.color);}return new THREE.Object3D();});
    const cyl=(r0,r1,l,x=0,y=0,z=0,k=10,sz=1)=>new THREE.CylinderGeometry(r1,r0,l,k,1).scale(1,1,sz).translate(x,y+l/2,z),ball=(r,x,y,z,sx=1,sy=1,sz=1)=>new THREE.IcosahedronGeometry(r,2).scale(sx,sy,sz).translate(x,y,z),box=(w,h,d,x,y,z,rx=0)=>new THREE.BoxGeometry(w,h,d).rotateX(rx).translate(x,y,z);
    for(const i of [0,1]){
      // (Each limb along its bone's y, from its lower end up.)
      put(cyl(.041,.050,.13,0,0,0,8),FORE+i,SLEEVE);put(cyl(.047,.059,.07,0,.11,0,8),FORE+i,SLEEVE);put(cyl(.052,.066,.10,0,.165,0,8),FORE+i,SLEEVE);put(cyl(.049,.049,.035,0,.0,0,8),FORE+i,HEM);
      put(ball(.069,0,.005,0),ARM+i,SLEEVE);put(box(.082,.085,.06,0,.0,.035),ARM+i,CLOTH);put(cyl(.060,.066,.09,0,.05,0,8),ARM+i,SLEEVE);put(cyl(.058,.074,.10,0,.125,0,8),ARM+i,SLEEVE);put(cyl(.066,.080,.09,0,.205,0,8),ARM+i,SLEEVE);put(ball(.082,0,.285,0),ARM+i,CLOTH);
      put(cyl(.066,.088,.45,0,0,0,10),THIGH+i,LEG);put(ball(.068,0,0,-.005),THIGH+i,LEG);put(box(.10,.11,.05,0,-.01,-.055),THIGH+i,DARK);put(cyl(.052,.066,.42),SHIN+i,LEG);put(cyl(.062,.066,.17,0,-.02,0),SHIN+i,DARK);
      put(box(.095,.085,.25,0,-.03,-.055),FOOT+i,DARK);put(box(.085,.05,.10,0,.025,-.01),FOOT+i,DARK);put(box(.10,.022,.265,0,-.075,-.055),FOOT+i,0x151618);
    }
    put(cyl(.150,.172,.13,0,-.10,0,12,.74),HIP,LEG);put(cyl(.168,.166,.045,0,.02,0,12,.76),HIP,0x17181b);
    put(cyl(.158,.190,.36,0,.04,0,12,.72),CHEST,CLOTH);put(cyl(.190,.115,.13,0,.40,0,12,.74),CHEST,CLOTH);put(cyl(.166,.162,.05,0,.02,0,12,.76),CHEST,HEM);put(ball(.10,0,.54,-.005,1.15,.62,1.05),CHEST,CLOTH);
    // The pack (the parachute), its straps, a roll on top.
    put(box(.27,.33,.13,0,.30,.185),CHEST,DARK);put(box(.21,.13,.05,0,.22,.265),CHEST,HEM);put(box(.275,.028,.135,0,.36,.187),CHEST,TAPE);put(new THREE.CylinderGeometry(.062,.062,.33,10).rotateZ(PI/2).translate(0,.505,.175),CHEST,TAPE);for(const x of [-.11,.11]){put(new THREE.CylinderGeometry(.064,.064,.025,10).rotateZ(PI/2).translate(x,.505,.175),CHEST,0x17181b);put(box(.042,.34,.02,x,.36,-.128,-.10),CHEST,DARK);}
    // The hood; in it only the dark.
    put(ball(.135,0,.005,.012,.94,1.10,1.06),HEAD,CLOTH);put(ball(.115,0,-.065,.035,1.05,.9,1.),HEAD,CLOTH);put(ball(.103,0,-.018,-.066,.86,1.02,.84),HEAD,0x050506);
    const g=new THREE.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['normal',nor,3],['tint',tint,3],['bone',bone,1],['flat2',flat,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
    const m=new THREE.Mesh(g,shader({side:THREE.DoubleSide,uniforms:me,vertexShader:`uniform mat4 bones[${BONES}];attribute vec3 tint;attribute float bone;attribute vec2 flat2;varying vec2 w2;varying vec3 p,n,c,q;varying float b;void main(){w2=flat2;mat4 B=bones[int(bone+.5)];vec4 w=B*vec4(position,1.);q=position*3.+bone;b=bone;p=w.xyz;n=mat3(B)*normal;c=tint;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:`uniform float near;uniform sampler2D skin;varying vec2 w2;varying vec3 p,n,c,q;varying float b;void main(){
        // (As the camera comes into their head, what is not the hands thins out.)
        if(b>1.5&&near<1.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>near)discard;
        vec3 N=normalize(n),E=normalize(cameraPosition-p);if(dot(N,E)<0.)N=-N;float g=tex(q.xy*.31+q.z*.2).r,f=tex(q.xy*1.7+q.zz).g;vec3 a=(w2.x<-.5?c:texture2D(skin,w2).rgb)*.62*(.62+.5*g+.25*f);float in_=1.-smoothstep(.5,7.5,p.z-${H.Z.toFixed(1)});
        vec3 d=normalize(lamps_[0]+lamps_[1]-2.*p);float rim=pow(1.-max(0.,dot(N,E)),2.5)*max(0.,dot(N,d)+.35);
        gl_FragColor=vec4((haze(a*plainLight(p,N,.3+.7*in_,in_),p)+a*(lampGlow(p,N)*.5+lampBeam(p,N)*.35)+vec3(.9,.62,.34)*rim*.22*lampOn())*mix(b<1.5?.95:.6,1.,near),1.);}`}));m.frustumCulled=false;m.matrixAutoUpdate=false;group.add(m);return m;
  })();
  // A limb from a to b, in two pieces, its joint towards pole. A piece: along its y, from its lower end.
  const A=new V(),B=new V(),J=new V(),X=new V(),Y=new V(),Z=new V(),W=new V(),one=new V(1,1,1);
  const piece=(m,low,high,front)=>{Y.copy(high).sub(low).normalize();Z.copy(front).multiplyScalar(-1);Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);m.makeBasis(X,Y,Z).setPosition(low);};
  function limb(up,low,a,b,l1,l2,pole,front){const d=W.copy(b).sub(a),D=min(d.length(),(l1+l2)*.995),k=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(max(0,l1*l1-k*k));d.normalize();J.copy(pole).addScaledVector(d,-pole.dot(d)).normalize().multiplyScalar(h).addScaledVector(d,k).add(a);const e=B.copy(d).multiplyScalar(D).add(a);piece(up,J,a,front);piece(low,e,J,front);return J;}
  const QA=new THREE.Quaternion(),QB=new THREE.Quaternion(),QY=new THREE.Quaternion(),E3=new THREE.Euler(0,0,0,'YXZ'),hipAt=new V(),headAt=new V(),fwd=new V(),side=new V(),right=new V(),sh=new V(),hand=new V(),spot=new V(),TIP=new V(),wrist=new V(),flip=[new M4().makeScale(-SIZE,SIZE,SIZE),new M4().makeScale(SIZE,SIZE,SIZE)],R=new M4(),place=(q,v)=>{const w=H.world(FLOOR,q[0],q[1],q[2]);return v.set(w.x,w.y,w.z);};
  // How a pick lies: in the rock (as climbArms has it, for a wall that looks out over the plain), carried, raised. turn: the body's.
  const LEAN=.45,PLANTED=[0,1].map(i=>new THREE.Quaternion().setFromRotationMatrix(new M4().makeBasis(new V(-1,0,0),new V(0,1,0),new V(0,0,-1))).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0,0,1),i?LEAN:-LEAN)));
  const poses={carry:[-1.15,.12,.05],raise:[.55,.05,.1]},tilt=(k,i,turn,o)=>o.setFromEuler(E3.set(poses[k][0],poses[k][1]*(i?1:-1),poses[k][2]*(i?-1:1))).premultiply(turn);
  function stand(t){
    const b=S.body(t),yaw=-b.face;QY.setFromEuler(E3.set(0,yaw,0));fwd.set(0,0,-1).applyQuaternion(QY);right.set(1,0,0).applyQuaternion(QY);QA.setFromEuler(E3.set(-b.lean,yaw,0));
    place(b.head,headAt);hipAt.set(0,-.735,.02).applyQuaternion(QA).add(headAt);bones[CHEST].compose(hipAt,QA,one);bones[HIP].compose(hipAt,QY,one);QB.setFromEuler(E3.set(-b.lean*.45+(b.turned>.5?.12:0),yaw,0));bones[HEAD].compose(headAt,QB,one);
    const chest=QA.clone(),turn=QY.clone();
    for(const i of [0,1]){
      const s=i?1:-1;sh.set(s*.205,.455,.0).applyQuaternion(chest).add(hipAt);
      // The hand: at the side, swinging; up; into the rock.
      const g=S.grips.find(g=>g.i===i),up=soft(g.t-.50,g.t-.14,t),down=cl((t-g.t+.12)/.12)**2;
      hand.set(s*.07,-.44,-.17+b.swing*s*.17).applyQuaternion(turn).add(sh);tilt('carry',i,turn,QA);QA.slerp(tilt('raise',i,turn,QB),up);spot.set(s*.05,.30,-.10).applyQuaternion(turn).add(sh);hand.lerp(spot,up);
      if(down>0){pickaxe.blade(.07,TIP).multiplyScalar(SIZE);TIP.x*=s;TIP.applyQuaternion(PLANTED[i]);place([g.o,g.h,g.u],spot).sub(TIP);hand.lerp(spot,down);QA.slerp(PLANTED[i],down);}
      bones[PICK+i].compose(hand,QA,one).multiply(flip[i]);wrist.set(.012,-.09,.03).applyMatrix4(bones[PICK+i]);
      side.copy(right).multiplyScalar(s*(.7-.38*down)).addScaledVector(fwd,-.35);side.y-=.8;limb(bones[ARM+i],bones[FORE+i],sh,wrist,.31,.31,side,fwd);
      // The leg.
      A.set(s*.092,-.03,0).applyQuaternion(turn).add(hipAt);place(b.feet[i],spot);side.copy(fwd).addScaledVector(right,s*.25);limb(bones[THIGH+i],bones[SHIN+i],A.clone(),spot,.46,.44,side,fwd);
      bones[FOOT+i].compose(spot,turn,one);
    }
  }

  // ---------- one's own hands ----------
  // The game's (climbArms), in a layer of their own as there; told by the same states a hand has in play.
  const arms=layer?climbArms(layer):null,state={hands:[climbRules.hand(),climbRules.hand()],warn:false,carry:null,gun:{t:0,hand:-1}},still={dx:0,dy:0,landed:0,ground:true,speed:0,stride:0,clock:0},WIND=.24;
  const roots=on=>{if(arms&&!on)for(const a of arms.arms)a.root.visible=false;};// (on: climb.js says which one is seen)
  function hands(t,dt){
    for(const h of state.hands){const i=state.hands.indexOf(h);let st='free';for(const g of S.grips){if(g.i!==i)continue;if(t>=g.t&&t<g.out){st='stuck';H.world(FLOOR,g.o,g.h,g.u,h.at);h.n={x:0,z:-1};h.deep=true;}else if(t>=g.t-WIND&&t<g.t){st='wind';h.t=t-g.t+WIND;h.hit=WIND;}}h.st=st;}
    still.clock+=dt;still.ground=t>S.LANDS;arms.step(state,still,dt);still.landed=0;arms.pose(state,camera);
  }

  // ---------- each picture ----------
  // (Before it begins they stand behind the drill already: the film flies over this plain in its last seconds.)
  const r={},told=new Set();let t=0;roots(false);stand(0);
  const once=(k,when,f)=>{if(t>=when&&!told.has(k)){told.add(k);f();}};
  function step(dt){
    if(G.done)return;const was=t;t=min(S.LENGTH,t+dt);
    S.view(t,r);camera.position.set(r.x,r.y,r.z);camera.rotation.set(r.pitch,r.yaw,0,'YXZ');if(abs(camera.fov-r.fov)>1e-4){camera.fov=r.fov;camera.updateProjectionMatrix();}
    heat.value=.6*(1-.55*t/S.LENGTH);
    // The climber, until one looks out of their eyes.
    const mine=t>=H.EYES[1]-.10;climber.visible=!mine;if(!mine){stand(t);me.near.value=soft(.30,.95,camera.position.distanceTo(headAt));}
    if(arms){if(t>H.EYES[0])hands(t,dt);roots(mine);}
    for(const g of S.grips)once('g'+g.t,g.t,()=>{const q=H.world(FLOOR,g.o,g.h,g.u),n={x:0,y:0,z:-1};say('climbCrack',true);if(fx){fx.chips(q,n,12);fx.dust(q,n,4);if(fx.mark)fx.mark('bite',{at:q,n,ny:0,deep:true,i:g.i});}});
    once('land',S.LANDS,()=>{still.landed=5;say('foot',.95);});
    if(fx){fx.update(dt);fx.draw();}
    if(t>=S.LENGTH)end();
  }
  // All of the climber goes; the view is the one one plays with.
  function end(){
    if(G.done)return;G.done=true;climber.visible=false;group.remove(climber);climber.geometry.dispose();if(arms)for(const a of arms.arms)layer.remove(a.root);
    S.view(S.LENGTH,r);camera.position.set(r.x,r.y,r.z);camera.rotation.set(r.pitch,r.yaw,0,'YXZ');camera.fov=r.fov;camera.updateProjectionMatrix();
  }
  const G={MOUTH:hill.MOUTH,FOOT:hill.FOOT,from:S.from,LENGTH:S.LENGTH,done:false,step,end,scene:S,group,climber,arms,get t(){return t;},
    // For checks: as it is at s.
    at(s){t=max(0,s-1.4);told.clear();for(let i=0;i<84&&t<s-1e-6;i++)step(min(1/60,s-t));t=s;told.clear();for(const g of S.grips)if(g.t<s)told.add('g'+g.t);if(s>S.LANDS)told.add('land');step(0);}};
  return G;
}
if(typeof module!=='undefined')module.exports={mouthRules,startHill,mouthScene};
