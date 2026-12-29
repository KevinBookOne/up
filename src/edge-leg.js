'use strict';
// THE ROOM OF BORDERS (?level=edges): a piece of the giant's leg that stands still, some 60 m of it, high over the clouds. One way winds up round it, over all four sides, from the ledge you start on to a hole high over it.
// edgeLeg: its shape and all that is on it, by bearing (degrees: 0 the front, -z; 90 its right side, +x) and height (m): the way, the rests, the armour; pure. edgeLevel: the room.
// The play: edge-room.js. What one sees: edge-look.js.
const edgeLeg=(()=>{
  const {abs,min,max,hypot,atan2,sin,cos,floor,ceil,round,PI,pow}=Math,deg=PI/180;
  // M: metres of rock for one degree, about.
  const M=.235;
  const ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},hash=(a,b=0,c=0)=>{const x=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-floor(x);};
  // A leg, not a pillar. How far his skin is from the axis at a bearing (degrees) and a height: the edge of the shin before (his walls bend round it), a hollow beside it, the calf behind and outside, a sinew on the left with a hollow
  // before it; narrow at the ankle, a waist under the knee, and the knee over all of it, that leans out. BUMPS: [bearing, height, half as wide, half as high (m), how far out].
  const off=(f,c)=>f-c-360*round((f-c)/360),bell=(x,w)=>exp(-x*x/w/w),{exp}=Math;
  const BUMPS=[[206,15,4.6,5.5,2],[60,48,5,4,1.7],[198,47,5,4.4,1.6],[88,24,6,5,.8],[281,17,5,6,.9],[140,38,6,5,.9],[20,31,5,6,.7],[246,49,5,4,1]];
  function radius(f,y){
    const s=abs(sin(f*deg))/11.7,c=abs(cos(f*deg))/12.4;let r=1/pow(pow(s,2.6)+pow(c,2.6),1/2.6);
    r+=-1.7*(1-ease(-16,13,y))-1.15*bell(y-34,9)+2.6*ease(41,60,y);
    r+=1.9/(1+(off(f,-17)/12)**2)*(.55+.45*ease(-6,6,y))-.8*bell(off(f,19),12)*ease(-4,4,y);
    r+=1.9*bell(off(f,174),46)*bell(y-17,13)+1.1*bell(off(f,92),30)*bell(y-11,10)+1.15*bell(off(f,303),13)*bell(y-24,24)-1.05*bell(off(f,262),26)*bell(y-27,14)+1.5*bell(off(f,-8),42)*bell(y-57,9);
    for(const [a,b,w,h,o] of BUMPS){const v=(y-b)/h;if(v>-2.4&&v<2.4){const u=off(f,a)*M/w;if(u>-2.4&&u<2.4)r+=o*exp(-u*u-v*v);}}
    return r;
  }
  // One height of it, worked out for each half degree: (x, z) -> metres to the plain skin.
  const N1=720;
  function round_(y){
    const R=new Float32Array(N1+1),S=new Float32Array(N1+1);let lo=1e9,hi=0;for(let i=0;i<=N1;i++){R[i]=radius(i/2,y);lo=min(lo,R[i]);hi=max(hi,R[i]);}
    for(let i=0;i<=N1;i++){const a=(R[(i+2)%N1]-R[(i+N1-2)%N1])/(4*deg)/2*2/R[i]/1,b=(radius(i/2,y+.3)-radius(i/2,y-.3))/.6;S[i]=1/hypot(1,a,b);}
    return {lo,hi,at(r,f){const u=((f*2%N1)+N1)%N1,i=floor(u),k=u-i;return (r-(R[i]*(1-k)+R[i+1]*k))*(S[i]*(1-k)+S[i+1]*k);}};
  }
  // Anywhere: metres to it.
  function column(x,y,z){const f=atan2(x,-z)/deg,r=hypot(x,z),q=radius(f,y),a=(radius(f+1,y)-radius(f-1,y))/(2*deg)/q,b=(radius(f,y+.3)-radius(f,y-.3))/.6;return (r-q)/hypot(1,a,b);}
  // A place `off` m out from the plain skin (level: his armour stands upright).
  function on(f,y,o=0){
    const r=radius(f,y),s=sin(f*deg),c=-cos(f*deg),a=(radius(f+1,y)-radius(f-1,y))/(2*deg)/r,l=hypot(1,a),nx=(s-a*-c)/l,nz=(c-a*s)/l;
    return {x:r*s+nx*o,y,z:r*c+nz*o,nx,nz};
  }

  // ---------- his armour ----------
  // Scales of iron in rows, and black walls like a fortress. [from, to (bearing), from, to (height)]; crown: [from, to]: there one can walk behind its battlements.
  // T: how far each stands out (m); WS, HS: how wide one scale is, how far one row is from the next.
  const T={scales:.44,wall:.56},WS=1.9,HS=1.34,DEEPER=2.2,PLATES=[
    {kind:'wall',id:0,f0:-41,f1:8,y0:3.7,y1:37,crown:[-41,-8],drop:3.4,bites:[[-42.5,3.2,3.3],[9,28.6,2.3],[8.5,3.4,1.3]],holes:[[-29,21.6,1.75]]},
    {kind:'wall',id:1,f0:112,f1:168,y0:20.3,y1:27,crown:[112,168],bites:[[169,19.8,1.7]],holes:[]},
    {kind:'scales',f0:-62,f1:-13,y0:-12,y1:3.2},{kind:'scales',f0:27.5,f1:76,y0:-12,y1:9.6},{kind:'scales',f0:7,f1:97.5,y0:19.6,y1:39.8,holes:[[63,31,1.6]]},
    {kind:'scales',f0:74,f1:188,y0:-12,y1:10.4},{kind:'scales',f0:96.5,f1:174.5,y0:30.4,y1:48,holes:[[128,41,1.4]]},{kind:'scales',f0:98,f1:111.6,y0:21.6,y1:22.6,smooth:true,hs:.5},
    {kind:'scales',f0:186,f1:262,y0:-12,y1:5},{kind:'scales',f0:230,f1:320,y0:-12,y1:28.4,holes:[[272,13,1.8]]},{kind:'scales',f0:224,f1:311,y0:40.2,y1:57},{kind:'scales',f0:-14,f1:28,y0:-12,y1:-4.4},{kind:'scales',f0:0,f1:360,y0:57.4,y1:63}];
  // bites, holes: [bearing, height, how wide (m)]. How far a place is outside of a wall's outline (m); a wall's upper edge right of its crown is broken, and lower.
  function outline(p,f,y){
    const c=(p.f0+p.f1)/2;f-=360*round((f-c)/360);const x=max(p.f0-f,f-p.f1)*M,k=p.drop?ease(p.crown[1],p.crown[1]+3,f):0,top=p.y1-k*((p.drop||0)+.9*floor(hash(floor((f+400)/4.1),7)*3)*.5);
    let d=max(x,y-top,p.y0-y,(max(p.f0-f,f-p.f1)*M+p.y0-y+1.5)*.7);
    // Corners that are gone, a hole that was shot through it: ragged.
    for(const l of [p.bites,p.holes])for(const [a,b,r] of l||[]){const u=(f-a)*M,v=y-b,t=atan2(v,u);if(abs(u)<r*1.5&&abs(v)<r*1.5)d=max(d,r*(1+.14*sin(t*3+a)+.09*sin(t*7+b)+.05*sin(t*13))-hypot(u,v));}
    return d;
  }
  // The scales, each by itself: {f, y: its middle, id, of: its plate}. The rows' ends are torn.
  const SCALES=[];
  for(const [n,p] of PLATES.entries()){
    if(p.kind!=='scales')continue;const all=p.f1-p.f0>=360,step=all?360/round(360*M/WS):WS/M,hs=p.hs||HS,rows=round((p.y1-p.y0)/hs);
    for(let j=0;j<rows;j++){const y=p.y0+(j+.5)*hs+(HS-hs)/2,tear=(k)=>all?0:.9*(hash(j,n,k)-.2)*WS/M;
      for(let i=0,f=p.f0+(j&1?.5:0)*step;f<p.f1-(all?.01:0)+(all?0:step*.5);i++,f+=step){if(!all&&(f-step*.5<p.f0-.55*step+tear(1)*.5||f+step*.5>p.f1+.55*step-tear(2)*.5))continue;if((p.holes||[]).some(([a,b,r])=>hypot((f-a)*M,y-b)<r))continue;SCALES.push({f,y,id:hash(i,j,n+3),of:n});}}
  }

  // ---------- where one rests, and the way ----------
  // f, y: where you stand, w: half as wide, d: how far out (m). kind: 'ledge' (cut into the rock), 'bulge' (a boulder he has grown round), 'pin': an iron stump that held a plate, 'crown': behind the battlements.
  const RESTS=[
    {kind:'start',f:2,y:0,w:3.3,d:2.7,h:3.4},{kind:'ledge',f:54,y:13.2,w:1.5,d:1.9,h:3.4},{kind:'bulge',f:120,y:15.3,w:1.6,d:1.4},{kind:'crown',f:169,y:27,w:2,d:1.2},{kind:'ledge',f:233,y:33.3,w:1.5,d:1.9,h:3.4},
    {kind:'crown',f:324,y:37,w:2,d:1.2}];
  // A shelf of rock where one steps onto the walk behind the battlements.
  const SHELVES=[{kind:'ledge',f:170.5,y:26.98,w:1.3,d:1.75,h:2.6},{kind:'ledge',f:-43.6,y:36.98,w:1.3,d:1.75,h:2.6}];
  for(const q of RESTS)q.h=q.h||2.6;
  // The hole: its floor, how wide and high, how deep it goes in; the brow over it stands out farther than its sill, so that one sees its light from below.
  const HOLE={f:-21,y:43.6,w:1.3,h:2.6,deep:6.2,sill:.75,brow:2};
  // The way, as edgeRules.climb takes it; more: the walk behind the battlements, and the short cut: straight up between the plates, over a fallen scale.
  const WAY=[[0,1.2,3.6],[10,4.4,3],[17,9.6,3.2],[29,13,3.4],[49,14.5,4.4],[85,14.8,4.4],[120,15.3,4.4],[150,16.2,4.2],[166,20,3.4],[174,26,2.8],[178,30,2.8],[196,33.6,3.6],[231,34.4,5],[266,34.5,5],[297,35.4,4.8],[318,38.4,3],[332,40.2,2.8],[339,44.6,2.8]],
    MORE=[[[104,17,3],[105,22,2.4],[108,28,2]],[[108,28.2,1.9],[172,28.2,1.9]],[[319,38,2.4],[352,38.4,2]],[[13,12,3.4],[13,17,3.6]]];

  // ---------- the armour as a map: for each half degree and eighth of a metre how far it is to the next plate ----------
  const NU=720,Y0=-14,CY=.125,NY=632,CU=.5;
  function map(){
    const D=new Float32Array(NU*NY).fill(9),K=new Uint8Array(NU*NY),UP=new Float32Array(NU*NY),FLAT=new Float32Array(NU*NY);
    const put=(f0,f1,y0,y1,fn,kind)=>{for(let j=max(0,floor((y0-1.6-Y0)/CY));j<=min(NY-1,ceil((y1+1.6-Y0)/CY));j++)for(let i=floor((f0-1.6/M)/CU);i<=ceil((f1+1.6/M)/CU);i++){const q=j*NU+((i%NU)+NU)%NU,d=fn(i*CU,Y0+j*CY);if(d<D[q]){D[q]=d;K[q]=kind;}}};
    for(const [n,p] of PLATES.entries())if(p.kind==='wall')put(p.f0,p.f1,p.y0,p.y1,(f,y)=>outline(p,f,y),n+1);
    const hw=WS/2+.06,hh=HS/2+.12;for(const s of SCALES)put(s.f-hw/M,s.f+hw/M,s.y-hh,s.y+hh,(f,y)=>max(abs(f-s.f)*M-hw,abs(y-s.y)-hh),s.of+1);
    // Over a plate's upper edge the rock comes out to meet it, so that nobody stands on it; not at a crown.
    for(let i=0;i<NU;i++){let k=0,g=0;for(let j=0;j<NY;j++){const q=j*NU+i;if(D[q]<0){const p=PLATES[K[q]-1],w=crowned(p,i*CU);k=w?0:1;g=w?1.6:0;}else{k=max(0,k-CY/3);g=max(0,g-CY/3);}UP[q]=k;FLAT[q]=min(1,g);}
      // (smooth: the rock swells out to its lower edge, too: a leap from below goes up over it.)
      k=0;for(let j=NY-1;j>=0;j--){const q=j*NU+i;k=D[q]<0?+!!PLATES[K[q]-1].smooth:max(0,k-CY/2.6);if(D[q]>=0)UP[q]=max(UP[q],k);}}
    return {D,K,UP,FLAT};
  }
  const crowned=(p,f)=>{if(!p.crown)return false;f-=360*round((f-(p.f0+p.f1)/2)/360);return f>p.crown[0]&&f<p.crown[1];};
  // The battlements on a crown: every P m one, so wide, high and deep (m), with a roof as steep as CAP: nobody stands on them.
  const TEETH={P:1.7,W:.95,H:.42,D:.52,CAP:2};
  const tooth=(p,f)=>{f-=360*round((f-(p.f0+p.f1)/2)/360);const x=(f-p.crown[0])*M,n=(p.crown[1]-p.crown[0])*M;if(x<0||x>n)return 9;const k=round(n/TEETH.P),w=n/k,e=((x%w)+w)%w;return abs(e-w/2)-TEETH.W/2;};
  return {M,deg,ease,hash,column,radius,round:round_,on,T,WS,HS,DEEPER,PLATES,SCALES,RESTS,SHELVES,HOLE,WAY,MORE,NU,NY,Y0,CY,CU,TEETH,outline,map,crowned,tooth};
})();

function edgeLevel(){
  const {abs,min,max,hypot,atan2,sin,cos,floor,round,PI}=Math,L=edgeLeg,{deg,M,ease,RESTS,HOLE,PLATES,T}=L,{smin,smax}=caveMath,noise=caveNoise(20261226),SIGHT=4000;
  const BOX={x0:-19,x1:19,y0:-12,y1:62,z0:-19,z1:19,cell:.25},MAP=L.map(),turn=f=>f-360*round(f/360);
  // The armour at a bearing and a height: metres to the next plate (less than 0: on one), which one it is, how much the rock comes out over it, how flat it is behind a walk.
  const A={d:9,of:-1,up:0,flat:0};
  function armour(f,y){
    const u=(((f/L.CU)%L.NU)+L.NU)%L.NU,v=max(0,min(L.NY-1.001,(max(y,-10)-L.Y0)/L.CY)),i=floor(u),j=floor(v),a=u-i,b=v-j,i1=(i+1)%L.NU,p=j*L.NU,q=p+L.NU,m=(g)=>(g[p+i]*(1-a)+g[p+i1]*a)*(1-b)+(g[q+i]*(1-a)+g[q+i1]*a)*b;
    A.d=m(MAP.D);A.up=m(MAP.UP);A.flat=m(MAP.FLAT);A.of=MAP.K[(b>.5?q:p)+(a>.5?i1:i)]-1;return A;
  }
  // His rock: large soft faces (edge-rock.js). boulder: how far it is to the seam between two of them (m), which one it is (0..1), how far it stands out there.
  const faces=edgeRock.forms({seed:4}),boulder=(f,y,x,z)=>faces(x,y,z);
  // How far the bare rock stands out of the plain skin.
  function relief(x,y,z){return faces(x,y,z).out+.10+.30*noise(x*.10+4,y*.08,z*.10)+.045*noise(x*.8+3,y*.7,z*.8);}
  // The same roughly, for each degree and half metre, the most of it round there: for places farther off, so that the distance grows evenly the farther out one is.
  const RY=round((BOX.y1-BOX.y0)*2)+1,ROUGH=new Float32Array(360*RY);
  {const l=new Float32Array(360*RY);for(let j=0;j<RY;j++)for(let i=0;i<360;i++){const y=BOX.y0+j/2,o=L.on(i,y);l[j*360+i]=relief(o.x,y,o.z,i);}
    for(let j=0;j<RY;j++)for(let i=0;i<360;i++){let m=0;for(let b=max(0,j-1);b<=min(RY-1,j+1);b++)for(let a=i-2;a<=i+2;a++)m=max(m,l[b*360+(a+360)%360]);ROUGH[j*360+i]=m;}}
  function rough(y){const v=max(0,min(RY-1.001,(y-BOX.y0)*2)),j=floor(v),b=v-j;return f=>{const u=((f%360)+360)%360,i=floor(u)%360,a=u-floor(u),k=(i+1)%360,p=j*360,q=p+360;return (ROUGH[p+i]*(1-a)+ROUGH[p+k]*a)*(1-b)+(ROUGH[q+i]*(1-a)+ROUGH[q+k]*a)*b;};}
  // How far a plate stands out: at a crown it leans out to carry the walk.
  const thick=(p,f,y)=>p.kind==='wall'?T.wall+(p.crown&&y>p.y1-2.6&&L.crowned(p,f)?(L.DEEPER-T.wall)*ease(p.y1-2.5,p.y1-.7,y)*edgeOf(p,f):0):T.scales;
  // (Its ends come back to the wall.)
  const edgeOf=(p,f)=>{f-=360*round((f-(p.f0+p.f1)/2)/360);return ease(0,.8,(f-p.crown[0])*M+.4)*ease(0,.8,(p.crown[1]-f)*M+.4);};
  const cuts=[...RESTS.filter(q=>q.kind!=='pin'&&q.kind!=='crown'),...L.SHELVES];
  // How far each column of the grid is from the axis, and its bearing.
  const SIDE=round((BOX.x1-BOX.x0)/BOX.cell)+1,RR=new Float32Array(SIDE*SIDE),FF=new Float32Array(SIDE*SIDE);for(let k=0,i=0;k<SIDE;k++)for(let l=0;l<SIDE;l++,i++){const x=BOX.x0+l*BOX.cell,z=BOX.z0+k*BOX.cell;RR[i]=hypot(x,z);FF[i]=atan2(x,-z)/deg;}
  function layer(y){
    const skin=L.round(y),far=rough(y),rests=cuts.filter(q=>y>q.y-q.h-1.7&&y<q.y+1.4),hole=y>HOLE.y-3&&y<HOLE.y+HOLE.h+4.5,crowns=PLATES.filter(p=>p.crown&&y>p.y1-.4&&y<p.y1+1.5);
    // Farther off only its plain distance, less what stands out there: OUT: [bearing, half as wide (m), how far].
    const OUT=[...rests.map(q=>[q.f,q.w*1.5+2.6,q.d+.8]),...crowns.map(p=>[(p.crown[0]+p.crown[1])/2,(p.crown[1]-p.crown[0])/2*M+2,L.DEEPER+.3])];if(hole)OUT.push([HOLE.f,6,HOLE.brow+.8]);
    const off=(f,col)=>{let o=far(f);for(const q of OUT)if(abs(turn(f-q[0]))*M<q[1]*1.25)o=max(o,q[2]);return min(5,(col-o)*.86);};
    return (x,z,i)=>{
      const r=RR[i];if(r>skin.hi+4.6)return off(FF[i],r-skin.hi);if(r<skin.lo-2.2&&!hole||r<skin.lo-8)return max(-4,(r-skin.lo)*.8);
      const f=FF[i],col=skin.at(r,f);if(col>4.4)return off(f,col);if(col<-1.7&&!hole||col<-8)return max(-4,col);const a=armour(f,y),bare=ease(-.2,2.6,a.d)*(1-a.flat),p=a.d<1.4&&a.of>=0?PLATES[a.of]:null,up=a.up;let out=0;if(bare>0&&col>-1.25){const e=col>.3?far(f):0,k=col>.3?ease(e+.12,e+.6,col):0;if(k<1)out=relief(x,y,z,f)*(1-k);out=(out+e*k)*bare;}if(up>0)out=smax(out,(p?T[p.kind]:T.scales)*1.02*up-.5*(1-up),.35*(1-up)+.01);
      let d=(col-out)*.86;
      // The hole's brow and its sill.
      let hx=0;if(hole){hx=turn(f-HOLE.f)*deg*r;const by=y-HOLE.y;d=smin(d,(col-HOLE.brow*(1-min(1,(hx/3.4)**2))*ease(HOLE.h-1.5,HOLE.h-.1,by)*ease(4,.9,by-HOLE.h)-.1*noise(x*1.1,y*1.1,z*1.1))*.7,.3);}
      if(col<3.6)for(const q of rests){
        const t=turn(f-q.f)*deg;if(abs(t)>1.1||abs(t)*r>q.w*1.5+1)continue;
        if(q.kind==='bulge'){
          const n=noise(x*.55+q.y,y*.55,z*.55),A1=q.d+.5,B=1.75+.4*noise(q.y,q.f,1),u=col+.3+.26*n,v=y-q.y+.95+.3*noise(x*.5,y*.4+q.f,z*.5),s=r*sin(t),W=q.w*1.12,k0=hypot(u/A1,v/B,s/W),k1=hypot(u/A1/A1,v/B/B,s/W/W)||1;
          d=smin(d,smax(k0*(k0-1)/k1*.9,y-q.y-.05*noise(x*1.2,q.y,z*1.2),.2),.18);continue;}
        d=edgeRock.ledge(d,col,r*sin(t),y-q.y-.03*noise(x*1.1,q.y,z*1.1),q);
        // (Room for the head over it.)
      }
      if(hole){
        const by=y-HOLE.y,s=abs(hx)/(HOLE.w+.25);
        // The sill one climbs onto.
        d=smin(d,smax((col-HOLE.sill*max(0,1-s**4*.5)*ease(-1.5,-.1,by))*.8,max(by-.05*noise(x*1.3,1,z*1.3),abs(hx)-HOLE.w-.7),.12),.12);
        // The way in: an arch, that goes on rising a little into a small round room.
        const inn=-col,fl=.06*max(0,inn),g=.12*noise(x*1.4,y*1.4,z*1.4),h=hypot(max(0,abs(hx)-HOLE.w*.45)/.62,max(0,by-fl-HOLE.h*.55)/1.35)-1,arch=max(h*.62,-(by-fl)*.9,inn-HOLE.deep,col-3.2),room=max(hypot(hx,(by-fl-1.1),(inn-HOLE.deep+.6)*1.1)-2.1,-(by-fl)*.9);
        d=smax(d,-(smin(arch,room,.4)+g),.14);
      }
      // So far his bare rock; now what he wears.
      own=d;
      if(p){const t=thick(p,f,y);d=smin(d,smax(col-t,a.d,.1)*.92,.04);}
      for(const c of crowns){const e=L.tooth(c,f);if(e<.5&&col<3){const o=L.DEEPER*edgeOf(c,f)-L.TEETH.D/2,q=abs(col-o)-L.TEETH.D/2;d=min(d,max(q,e,(y-c.y1-L.TEETH.H+q*L.TEETH.CAP)*.45)*.95);}}
      return d;
    };
  }
  // Two grids at once: what he is all in all, and his bare rock alone (for the picture: his armour is drawn by itself).
  let own=0,n=0;const N3=['x','y','z'].map(k=>round((BOX[k+'1']-BOX[k+'0'])/BOX.cell)+1),bare=new Float32Array(N3[0]*N3[1]*N3[2]),field=caveField(y=>{const f=layer(y);let i=0;return (x,z)=>{own=NaN;const d=f(x,z,i++);bare[n++]=own===own?own:d;return d;};},BOX),rock=field.at,skin=caveGrid(bare,...N3,BOX);
  function normalOf(F,x,y,z,e){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const normal=(x,y,z,e=.1)=>normalOf(rock,x,y,z,e);
  // The rock at a bearing (degrees) and height, from outside: {x, y, z, n}.
  function wallAt(f,y){const s=sin(f*deg),c=-cos(f*deg);let r=18.6,d;while((d=rock(s*r,y,c*r))>.002&&r>4)r-=max(.004,d*.75);return {x:s*r,y,z:c*r,n:normal(s*r,y,c*r)};}
  // The iron stumps: out of the rock, a little up.
  const PINS=RESTS.filter(q=>q.kind==='pin');
  for(const q of PINS){const o=L.on(q.f,q.y);Object.assign(q,{R:.42,long:1.75,a:[o.x-o.nx*.6,q.y-.42-.07,o.z-o.nz*.6],n:[o.nx,o.nz]});}
  function pin(q,x,y,z){const [a,b,c]=q.a,k=max(0,min(1,((x-a)*q.n[0]+(z-c)*q.n[1])/(q.long+.6))),e=k*(q.long+.6),d=hypot(x-a-q.n[0]*e,y-b-.07*k,z-c-q.n[1]*e)-q.R;return max(d,(x-a)*q.n[0]+(z-c)*q.n[1]-q.long-.6);}
  // All that is solid.
  function F(x,y,z){let d=rock(x,y,z);if(d>0)for(const q of PINS)if(abs(y-q.y)<3&&hypot(x-q.a[0],z-q.a[2])<5)d=min(d,pin(q,x,y,z)*.95);return hypot(x,z)>18.9?max(d,min(6,hypot(x,z)-17.5)):d;}
  const onPin=(q,e=.12)=>PINS.some(t=>abs(q.y-t.y)<2&&hypot(q.x-t.a[0],q.z-t.a[2])<3.4&&pin(t,q.x,q.y,q.z)<min(e,rock(q.x,q.y,q.z)));
  // What a pick meets there: iron and black stone throw it back.
  const surface=(q,n)=>{const f=atan2(q.x,-q.z)/deg,a=armour(f,q.y),c=L.column(q.x,q.y,q.z),p=a.of>=0?PLATES[a.of]:null;
    const iron=p&&(a.d<.1&&c>T[p.kind]*.35||p.crown&&q.y>p.y1-.35&&q.y<p.y1+1&&L.crowned(p,f)&&c>.35)||onPin(q);return {kind:iron?'bronze':'stone',tile:-1,lean:n.y<-.3};};
  const kit=caveKit(F,{top:60,bottom:-400}),W=kit.movement;
  // For the climbing only what is meant to be stood on is a ledge: no crumb of rock, no battlement: Space there would put you on a place one slips off.
  function footing(x,z,y){
    const f=atan2(x,-z)/deg,near=(q,w,h=.7)=>abs(y-q.y)<h&&abs(turn(f-q.f))*M<w;
    return PLATES.some(p=>p.crown&&abs(y-p.y1)<.3&&f-360*round((f-(p.f0+p.f1)/2)/360)>p.crown[0]-2&&f-360*round((f-(p.f0+p.f1)/2)/360)<p.crown[1]+2)||cuts.some(q=>near(q,q.w+.5))||PINS.some(q=>near(q,.8,.6))||near(HOLE,2.6,1);
  }
  const space={...kit,floorAt(x,z,y,step){const g=kit.floorAt(x,z,y,step);return g>-1e3&&!footing(x,z,g)?-Infinity:g;}};
  // Where you stand on a rest, facing the rock.
  function stand(q,k=.4){
    const o=L.on(q.f,q.y),l=[];for(let e=.3;e<3.4;e+=.04){const x=o.x+o.nx*e,z=o.z+o.nz*e,g=kit.floorAt(x,z,q.y+.3);if(abs(g-q.y)<.4&&!kit.insideBody(x,g,z,1.8,kit.R))l.push(e);else if(l.length)break;}
    const e=l.length?l[floor((l.length-1)*k)]:1,x=o.x+o.nx*e,z=o.z+o.nz*e;return {x,z,y:l.length?kit.floorAt(x,z,q.y+.3):q.y,yaw:atan2(o.nx,o.nz),pitch:.25,room:l.length*.04,f:q.f};
  }
  const LEDGES=RESTS.map(q=>stand(q,q.kind==='pin'?.62:q.kind==='start'?.8:.45)),h=L.on(HOLE.f,HOLE.y,HOLE.sill-.1),START=LEDGES[0];Object.assign(START,{yaw:START.yaw-.16,pitch:1.12});
  LEDGES.push({...stand({f:HOLE.f,y:HOLE.y}),x:h.x-h.nx*.6,z:h.z-h.nz*.6});
  const inn=L.on(HOLE.f,HOLE.y,-3.6),climb=edgeRules.climb({way:L.WAY,more:L.MORE,metres:M,start:START,out:{x:inn.x,y:HOLE.y+.4,z:inn.z,r:1.5},low:-17,calm:(f,y)=>calm(f,y),holds});
  // Bare rock before the hands and the eyes, about upright, and no bulge under them that would keep the body off it.
  function holds(f,y){
    if(armour(f,y).d<.7||armour(f,y+.8).d<.5)return false;const r=[-1.1,-.5,0,.4,.8].map(e=>{const w=wallAt(f,y+e);return [hypot(w.x,w.z),w.n[1]];}),[a,b,c,d,e]=r;
    return abs(c[1])<.5&&abs(d[1])<.5&&abs(e[1])<.6&&max(a[0],b[0])-c[0]<.28&&abs(e[0]-c[0])<.45&&!L.RESTS.some(q=>abs(turn(q.f-f))*M<(q.w||1)+.6&&y>q.y&&y<q.y+3);
  }
  const calm=stormy();
  // Where the storm blows: bare rock past the border, in pieces of some size: metres to the nearest such place, for each 2 degrees and half metre.
  function stormy(){
    const NU=180,NV=124,Y0=-4,DU=2*M,DV=.5,D=new Float32Array(NU*NV).fill(99),seen=new Uint8Array(NU*NV);
    const open=(i,j)=>armour(i*2,Y0+j*DV).d>.25&&climb.beyond(i*2,Y0+j*DV)>.3;
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){if(seen[j*NU+i]||!open(i,j))continue;const l=[[i,j]];seen[j*NU+i]=1;for(let k=0;k<l.length;k++){const [a,b]=l[k];for(const [x,y] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){const u=(x+NU)%NU;if(y<0||y>=NV||seen[y*NU+u]||!open(u,y))continue;seen[y*NU+u]=1;l.push([u,y]);}}
      // (A strip between the way and a plate is none.)
      const far=l.filter(([a,b])=>climb.beyond(a*2,Y0+b*DV)>3.5);if(far.length>30){const G=new Uint8Array(NU*NV);let ring=far;for(const [a,b] of far)G[b*NU+a]=1;for(let n=0;n<8;n++){const next=[];for(const [a,b] of ring)for(const [x,y] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){const u=(x+NU)%NU;if(y<0||y>=NV||G[y*NU+u]||!open(u,y))continue;G[y*NU+u]=1;next.push([u,y]);}ring=next;}for(let k=0;k<G.length;k++)if(G[k])D[k]=0;}}
    const e=hypot(DU,DV);for(let n=0;n<2;n++)for(const s of [1,-1])for(let b=0;b<NV;b++)for(let a=0;a<NU*2;a++){const j=s>0?b:NV-1-b,i=((s>0?a:-a)%NU+NU)%NU,q=j*NU+i,p=(j-s)*NU,u=(i-s+NU)%NU,w=(i+s+NU)%NU;let d=min(D[q],D[j*NU+u]+DU);if(j-s>=0&&j-s<NV)d=min(d,D[p+i]+DV,D[p+u]+e,D[p+w]+e);D[q]=d;}
    return (f,y)=>{const u=((f/2)%NU+NU)%NU,v=max(0,min(NV-1.001,(y-Y0)/DV)),i=floor(u),j=floor(v),a=u-i,b=v-j,k=(i+1)%NU;return (D[j*NU+i]*(1-a)+D[j*NU+k]*a)*(1-b)+(D[j*NU+NU+i]*(1-a)+D[j*NU+NU+k]*a)*b;};
  }
  let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'];
  const level={
    name:'edges',revolver:true,title:'BORDERS',goal:'Find the way to the light',note:'Test room: one climb on the giant, and what ends it: armour, a storm, and one way out.',
    live:false,bloomLuma:true,kit:[],egg:null,start:START,sight:SIGHT,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space,noCrystals:true,
    TOP:60,LAND:1e9,TIRE:.25,BOX,LEDGES,RESTS,PINS,HOLE,field,rock,skin,boulder,thick,F,normal,wallAt,stand,noise,rand,armour,relief,pinAt:pin,onPin,crownEnd:edgeOf,borders:climb,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],surface,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-400,kit.floorAt(x,z,1)),walkable:()=>false,move:W.move,floor:W.floor,rise:W.rise,cap:W.cap,slope:W.slope,settle:W.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // TIRE: hanging costs a quarter of what it costs elsewhere: as on the walking giant (carry.js: TIRE), whose moves take the rest.
    // The first is the room's one line (edge-room.js); the last five are the arms' (climbRoom).
    hints:['','Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:p=>{if(!p.ground)return -1;let b=-1,d=2.4;LEDGES.forEach((q,i)=>{const e=hypot(p.x-q.x,p.z-q.z);if(abs(p.y-q.y)<.6&&e<(i?2.2:4)&&(e<d||b<0)){b=i;d=e;}});return b;},
    demo:(scene,p,fight)=>edgeRoom(scene,p,fight,level),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,shared,renderer)=>buildEdgeScene(scene,shared,renderer,level),
  };
  return level;
}
