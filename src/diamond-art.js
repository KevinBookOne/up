'use strict';
// HOW THE BIG DIAMOND LOOKS (diamond.js): five stones, each with its own setting in the ground, its cracks and its hole; your two hands on it;
// the white plate that takes it. diamondShape(q, o): the setting's corners as they lie, and how far each goes as you pull, as the hole breaks open, with the
// beat, as it shakes (pure but for THREE's vectors, Node-tested); diamondStone(look): the stone's planes and corners; diamondArt: the browser side: all made
// at load, then only moved by uniforms. Light is followed through a stone from face to face (GEM).
const diamondLooks=(()=>{
  const {sin,cos,PI,min,max,abs,floor,sqrt,hypot,atan2}=Math,v3=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
  const axes=d=>{const x=d.clone().cross(abs(d.y)<.9?v3(0,1,0):v3(1,0,0)).normalize();return [x,d.clone().cross(x).normalize()];};
  // Planes: round: n of them, up: how far they face up (degrees from the level), through the point r out and y high.
  const round=(n,up,r,y,turn=0)=>Array.from({length:n},(_,i)=>{const a=(i+turn)/n*2*PI,u=up*PI/180;return [v3(cos(u)*sin(a),sin(u),cos(u)*cos(a)),cos(u)*r+sin(u)*y];}),plane=(x,y,z,d)=>[v3(x,y,z).normalize(),d];
  const MOSS=[.27,.4,.12],DIRT=[.33,.225,.13],ROCK=[.6,.57,.5],SLAB=[.78,.77,.72];
  // planes; body: the colour that is left of light in it; optic: [how it bends light, how rough, how deep its colour, fire]; tip: how it leans to you in your hands; plug: how wide
  // the hole is while it is in; under: the light from below, lamp: the light it gives; glow, glint: how many glints, their colour; crack: how much of its cracks is open from the start, their
  // light; bits: what flies as it comes out; draw(P, m): its setting (P: a pen, m: {pull, open, beat, jig: each 0 or 1}).
  const LOOKS={
    // A clear brilliant in broken rock; light comes up all round it.
    ice:{gain:1.9,tip:.28,r:.345,plug:.2,under:[.55,.62,.7],lamp:[.75,.85,.95],
      planes:()=>[plane(0,1,0,.135),...round(8,58,.215,.135,.5),...round(8,36,.335,.02),...round(16,20,.345,.0,.5),...round(16,0,.35,0,.5),...round(8,-41,.345,-.02),...round(8,-52,.2,-.17,.5)],body:[.93,.97,.985],optic:[2.1,0,1.2,.07],
      glints:.95,glint:[1,1,1],cracks:{n:11,long:1.25,from:.24,dark:[.07,.06,.05],glow:[.85,.95,1],dim:.25,flash:.75},rays:1,dust:[.7,.67,.58],bits:{n:26,size:.05,tint:[ROCK,[.4,.36,.3],[.45,.42,.36]]},
      draw(P,m){
        const {H,R,O,mouth}=P;P.soil(.56,[.36,.33,.24]);P.hole(26,(i,j)=>({r:.05*(H(i,j)-.5),c:P.tone(j<2?[.4,.33,.22]:[.45,.44,.42],.4,i,j),h:[.1,.4,0]}),[.05,.075,.1]);
        // Plates of rock, pushed up round it.
        const n=9;for(let i=0;i<n;i++){const a=(i+.35*H(i,1))/n*2*PI,long=R(.2,.34,i,2)*(cos(a)>.5?.72:1),half=R(.12,.165,i,3),th=R(.05,.085,i,4),tilt=R(.42,.74,i,5)*(1-.45*m.open)+.05*m.jig,r=.345+.06*H(i,12)+long*cos(tilt)+(.06+.08*H(i,6))*m.open,q=P.spot(a,r,-.02-.03*m.open);P.more=[0,0,i*2,0];
          const M=new THREE.Matrix4().makeRotationY(a+O.way).multiply(new THREE.Matrix4().makeRotationX(tilt)).setPosition(q),e=[[-half*.72,-long],[half*.6,-long*R(.85,1.05,i,7)],[half,-long*.4],[half*R(.7,1,i,8),0],[-half,.02],[-half*1.05,-long*.5]],T=e.map(([u,w],k)=>v3(u,R(-.008,.012,i,k,9),w)),B=e.map(([u,w])=>v3(u*.86,-th,w*.92)),s=P.shape(M);
          for(let k=1;k<5;k++)s.tri(T[0],T[k],T[k+1],P.tone(H(i,11)<.5&&k>1?mix(SLAB,MOSS,.8):SLAB,.2,i,k),[.12,.3,0]);for(let k=0;k<6;k++)s.quad(T[k],T[(k+1)%6],B[(k+1)%6],B[k],P.tone([.3,.29,.27],.35,i,k),[.05,.35,0]);for(let k=1;k<5;k++)s.tri(B[0],B[k],B[k+1],[.2,.18,.15],[0,.3,0]);}
      }},
    // A raw one, honey yellow, held by roots.
    raw:{gain:1.5,tip:.2,r:.36,plug:.21,under:[.75,.42,.08],lamp:[.95,.55,.12],
      // (Each side of the rough double pyramid in three steps, its corners broken off: many clear faces; the ones round its middle keep their raw skin.)
      planes:()=>{const o=[],S=[[1,.05],[-.05,1],[-1,-.08],[.07,-1]];let k=0;for(const y of [1,-1])for(const [x,z] of S){k++;const w=.012*sin(k*5.1);o.push(plane(x,y*.86,z,.262+w),plane(x+.12*z,y*1.42,z-.12*x,.281+w*.6),plane(x-.1*z,y*.5,z+.1*x,.306+w*.5));}
        for(const [x,z] of S){const a=x+z,b=z-x;o.push(plane(a*.8,.8,b*.8,.292+.008*sin(a*9+b)),plane(a*.8,-.78,b*.8,.3+.008*sin(b*7)));}
        return [...o,plane(.12,1,.1,.352),plane(-.1,-1,.05,.352),plane(1,.12,1.05,.332),plane(-1,-.06,1,.322),plane(1,-.1,-.92,.328),plane(-1,.2,-1,.332),plane(1,.02,.12,.343),plane(-.1,.05,1,.348),plane(-1,.1,.1,.343),plane(.02,-.08,-1,.345)];},body:[1,.77,.2],optic:[2.2,.015,1.9,.045],defines:{SKIN:1},
      glints:1,glint:[1,.93,.7],cracks:{n:11,long:1.25,from:.1,dark:[.07,.045,.025],glow:[1,.55,.12],dim:0,flash:.8},dust:[.5,.38,.25],bits:{n:34,size:.05,tint:[DIRT,[.28,.19,.11],[.42,.31,.19]]},
      draw(P,m){
        const {H,R,spot}=P,lerp=(a,b,k)=>a+(b-a)*k;P.soil(.66,[.24,.165,.095]);P.hole(24,(i,j)=>({r:.07*(H(i,j)-.5),c:P.tone(j<4?DIRT:[.3,.22,.15],.45,i,j)}),[.1,.05,.008]);
        P.bank(24,[[-.01,-.05],[.0,.05],[.09,.115],[.2,.09],[.34,.03],[.46,-.03]],(i,j)=>j>3?mix(DIRT,MOSS,.6):H(i,j,5)<.12?[.5,.45,.36]:DIRT,[0,.5,0]);
        // Roots over it, like fingers; they tear, spring back and hang.
        const n=9;for(let i=0;i<n;i++){const a=(i+.5*H(i,1))/n*2*PI,front=cos(a)>.55?.75:1,off=.25*m.pull+.75*m.open,thick=R(.034,.054,i,3),far=R(.75,1.25,i,4),turn=R(-.35,.35,i,5),pts=[],jolt=.02*m.jig;P.more=[1.5,.5*H(i,2),i*2.4,0];
          for(let k=0;k<=9;k++){const t=k/9,b=a+turn*(1-t)+.14*sin(t*7+i);let r,y;
            if(t<.62){const u=t/.62;r=lerp(far,.36+.05*off,u);y=-.03+.15*u**1.6+.035*sin(u*9+i)*(1-u);}
            else{const u=(t-.62)/.38,g=[lerp(.36,.2*front+.03,u),lerp(.12,.30+.09*front,sin(u*PI/2))],w=[lerp(.41,.5+.1*H(i,8),u),lerp(.12,.05+.3*H(i,7),u)+.05*sin(u*3)];r=lerp(g[0],w[0],off);y=lerp(g[1],w[1],off);}
            pts.push(spot(b+jolt*t,r+jolt*t,y+thick*.5));}
          P.tube(pts,t=>thick*(1-.72*t),t=>mix([.5,.36,.21],[.86,.66,.4],t),[.05,.35,0],6,14,i+1);
          if(i%2)P.tube([pts[4],pts[4].clone().lerp(pts[5],.6).add(v3(.03,.05,.03)),spot(a+.5,.55,.02),spot(a+.62,.72,-.03)],t=>thick*.5*(1-.6*t),()=>[.36,.25,.15],[0,.35,0],5,6,i+20);}
      }},
    // A red one that beats; the ground round it is alive.
    heart:{gain:1.25,tip:.42,r:.36,plug:.2,under:[.7,.04,.03],lamp:[1.3,.12,.08],beats:true,
      planes:()=>{const o=[plane(0,1,0,.15)];for(let i=0;i<3;i++){const a=i/3*2*PI+PI,t=(d,up,r,y)=>round(1,up,r,y,(a+d)/(2*PI))[0];for(const d of [-.24,.24])o.push(t(d,0,.29,0),t(d,46,.285,.02),t(d,-40,.285,-.02),t(d*.8,-56,.17,-.17));o.push(t(0,64,.19,.13));for(const d of [PI/3])o.push(t(d,0,.375,0),t(d,34,.37,.015),t(d,-36,.37,-.015),t(d,60,.26,.12),t(d,-55,.2,-.18));}return o;},body:[.95,.05,.06],optic:[1.9,0,4.2,0],defines:{HEART:1},core:[1.9,.3,.14],
      glints:.75,glint:[1,.75,.7],cracks:{n:11,long:1.25,from:.05,dark:[.09,.01,.012],glow:[1,.1,.04],dim:.35,flash:.65},dust:[.5,.22,.18],bits:{n:30,size:.04,tint:[[.6,.06,.05],[.42,.05,.05],[.3,.2,.12]]},
      draw(P,m){
        const {H,R,O,spot,mouth}=P,b=m.beat,F=[.36,.07,.07];P.soil(.62,[.25,.09,.07],[.35,.5,0]);
        P.more=[0,0,0,3];P.hole(26,(i,j)=>({r:.02*(H(i,j)-.5),c:P.tone(j%2?F:[.36,.06,.07],.3,i,j),h:[.7,.2,0]}),[.13,.008,.004]);
        const w=1+.1*b;P.bank(26,[[-.045,-.09],[-.035*w,.03],[.03,.10*w],[.10,.115*w],[.17,.075],[.25,.03],[.34,-.02]],(i,j)=>j<2?[.5,.09,.09]:i%2?F:[.28,.06,.055],[.75,.18,-.35],.14);
        // Veins: the beat runs out along them.
        const n=11;for(let i=0;i<n;i++){const a=(i+.6*H(i,1))/n*2*PI,far=R(.8,1.5,i,2),th=R(.02,.036,i,3)*(1+.12*b),line=(a0,r0,r1,wob)=>Array.from({length:9},(_,k)=>{const t=k/8;return spot(a0+wob*sin(t*4+i)*t,r0+(r1-r0)*t,th*.25*(1-t));}),p=line(a,mouth(a)+.2,far,.3);
          P.tube(p,t=>th*(1-.75*t),()=>[.62,.07,.06],[.6,.15,-1.1],5,10,i+1);const q=p[4],[r1,a1]=[hypot(q.x-O.x,q.z-O.z),atan2(q.x-O.x,q.z-O.z)-O.way],s=i%2?1:-1;P.tube(line(a1,r1,r1+far*.38,.45*s).map((x,k)=>k?x:q),t=>th*.55*(1-.8*t),()=>[.55,.06,.05],[.6,.15,-1.1],4,8,i+40);}
      }},
    // A green one, cut with corners, on a ring of old stone with signs.
    seal:{gain:1.25,tip:.42,r:.35,plug:.33,under:[.1,.4,.16],lamp:[.15,.85,.4],
      planes:()=>[plane(0,1,0,.16),...round(8,50,.25,.15),...round(8,33,.31,.10),...round(8,16,.335,.05),...round(8,0,.343,0),...round(8,-26,.335,-.03),...round(8,-42,.28,-.13),...round(8,-60,.16,-.25)],body:[.13,.86,.36],optic:[1.7,0,3.6,0],
      glints:.7,glint:[.85,1,.88],cracks:{n:8,long:1.25,from:.02,dark:[.07,.06,.04],glow:[1,.2,.05],dim:0,flash:.7},dust:[.72,.66,.53],bits:{n:24,size:.045,tint:[[.7,.62,.48],[.5,.45,.36],DIRT]},
      draw(P,m){
        const {H,O,spot,quad}=P,ST=[.54,.5,.4];P.soil(.76,[.3,.27,.17]);
        P.hole(24,(i,j)=>{const k=floor((i+(j%2?1:0))/3);return {r:.018*(H(k,j)-.5),c:P.tone(j%2?[.56,.5,.4]:[.5,.45,.36],.4,k,j),h:[.05,.4,0]};},[.012,.085,.035]);
        // Eight blocks, each with a sign; the signs go from gold to red, one after another.
        const oct=(a,r)=>{const k=PI/4,q=((a+k/2)%k+k)%k-k/2;return r*cos(PI/8)/cos(q);};
        for(let i=0;i<8;i++)for(const [r0,r1,h,g] of [[.345,.52,.135,.02],[.5,.68,.065,.035]]){
          const a=i/8*2*PI,A=a-PI/8+g,B=a+PI/8-g,down=(.035*H(i,1)+.02)*m.open*(r0<.4?1:.5)+.01*m.jig,push=.035*m.open*H(i,2),lean=(H(i,3)-.5)*.09*m.open,at=(b,r,y)=>{const q=spot(b,oct(b,r)+push);q.y=O.y+y*(1+.12*(H(i,r1*9)-.5))-down+lean*(r-r0)*3+(b-a)*lean;return q;};
          const y=h,c=P.tone(ST,.2,i,h),M=[A,a,B],z=.018;P.more=[0,0,i*2,0];
          for(let k=0;k<2;k++){const [p,q]=[M[k],M[k+1]];quad(at(p,r0+z,y),at(q,r0+z,y),at(q,r1-z,y),at(p,r1-z,y),H(i,k,h*50)<.3?mix(c,MOSS,.55):c,[.06,.3,0]);quad(at(p,r0,y-z),at(q,r0,y-z),at(q,r0+z,y),at(p,r0+z,y),c.map(v=>v*1.12),[.1,.3,0]);quad(at(p,r1-z,y),at(q,r1-z,y),at(q,r1,y-z),at(p,r1,y-z),c.map(v=>v*1.12),[.1,.3,0]);
            quad(at(p,r0,y-z),at(q,r0,y-z),at(q,r0,-.12),at(p,r0,-.12),c.map(v=>v*.72),[0,.35,0]);quad(at(p,r1,y-z),at(q,r1,y-z),at(q,r1,-.12),at(p,r1,-.12),c.map(v=>v*.85),[0,.35,0]);}
          for(const b of [A,B])quad(at(b,r0,y-z),at(b,r1,y-z),at(b,r1,-.12),at(b,r0,-.12),c.map(v=>v*.6),[0,.35,0]);
          if(r0<.4){// The sign: 5 x 5 small squares, the same left and right.
            P.more=[9,i*.95,i,2];
            for(let u=0;u<5;u++)for(let w=0;w<5;w++){const s=abs(u-2);if(H(i*17+s,w,5)<.42&&!(s===0&&w===2))continue;const e=.0135,rr=.435+(w-2)*.029,b=(u-2)*.029/rr,q=(du,dw)=>at(a+b+du*e/rr,rr+dw*e,y+.004);quad(q(-1,-1),q(1,-1),q(1,1),q(-1,1),mix([1.65,1.12,.22],[1.65,.11,.045],m.pull),[0,.1,1]);}}}
      }},
    // A dark one; something in it looks at you.
    eye:{gain:1.1,tip:.55,r:.35,plug:.2,under:[.3,.06,.5],lamp:[.55,.16,.95],eye:true,
      planes:()=>[plane(0,1,0,.17),...round(6,40,.275,.145),...round(6,24,.335,.05,.5),...round(12,0,.345,0,.5),...round(6,-34,.34,-.02,.5),...round(6,-50,.25,-.15)],body:[.46,.2,.66],optic:[1.5,0,3.4,0],defines:{EYE:1,EYER:'.135',EYEY:'(-.015)'},
      glints:.7,glint:[.9,.75,1],cracks:{n:11,long:1.5,from:.35,dark:[.02,.012,.03],glow:[.62,.2,1],dim:.75,flash:.25},dust:[.3,.24,.36],bits:{n:28,size:.04,tint:[[.12,.09,.16],[.2,.12,.28],[.08,.07,.09]]},
      draw(P,m){
        const {H,R,O,spot}=P;P.soil(.78,[.10,.08,.12],[.15,.6,0]);P.hole(22,(i,j)=>({r:.10*(H(i,j)-.5),c:P.tone([.13,.1,.17],.7,i,j),h:[.9,.2,H(i,j,6)<.06?.8:0]}),[.05,.012,.095]);
        // Black thorns of glass, away from it.
        const n=19;for(let i=0;i<n;i++){const a=(i+.55*H(i,1))/n*2*PI,near=max(0,cos(a)),h=R(.2,.46,i,2)*(1-.62*near**1.5),w=R(.045,.08,i,3)*(1-.25*near),lean=R(.45,.95,i,4)+.22*m.open+.04*m.jig,r=.35+R(.02,.2,i,5)+.05*m.open,q=spot(a,r,-.05),b=a+R(-.35,.35,i,6)+O.way,d=v3(sin(b)*sin(lean),cos(lean),cos(b)*sin(lean)),[X,Y]=axes(d),k=5;P.more=[0,0,i*3,0];
          const ring=(s,o)=>Array.from({length:k},(_,j)=>{const b=j/k*2*PI+i;return q.clone().addScaledVector(d,o).addScaledVector(X,s*cos(b)*R(.75,1.2,i,j)).addScaledVector(Y,s*sin(b)*R(.75,1.2,i,j));}),A=ring(w,0),B=ring(w*.72,h*.6),T=q.clone().addScaledVector(d,h+.05);
          for(let j=0;j<k;j++){const o=(j+1)%k,c=P.tone([.15,.11,.2],.9,i,j);P.quad(A[j],A[o],B[o],B[j],c,[1,.12,0]);P.tri(B[j],B[o],T,mix(c,[.42,.25,.6],.35),[1,.12,.12]);}}
      }}};
  return {LOOKS,v3,mix,axes};
})();

// The setting of the diamond q. o: {ground(x,z): its height, light(x,z): [hollow, daylight, sun] there}.
// {solid, flat (what lies on the ground): {pos: as it lies, pull, open, beat, jig: how far each corner goes then, tint, late (its colour once pulled), how: [shine, grain, light of its own; below 0: it runs outward with the beat],
// rest: where the grain sticks, sh: its light, more: [gain, wait, phase, kind]}, cracks: {pos, side, meta: [how far along, how long, when, how wide], layer}}.
function diamondShape(q,{ground,light}){
  const {LOOKS,v3,axes}=diamondLooks,L=LOOKS[q.look],D=diamondRules,{sin,cos,PI,min,max,abs,floor,hypot,exp,atan2}=Math,O={x:q.x,y:q.y,z:q.z,way:q.way},key=q.key;
  const H=(a,b=0,c=0)=>{const s=sin(a*127.1+b*311.7+c*74.7+key*13.37)*43758.5453;return s-floor(s);},R=(p,w,...k)=>p+(w-p)*H(...k),lerp=(a,b,k)=>a+(b-a)*k;
  const dir=a=>[sin(a+O.way),cos(a+O.way)],spot=(a,r,y=0)=>{const [x,z]=dir(a),X=O.x+x*r,Z=O.z+z*r;return v3(X,ground(X,Z)+y,Z);};
  const DEEP=[0,.05,.12,.22,.36,.55,.8,1.1,1.45,1.85,2.3];
  // All of it for the state m.
  function lay(o){
    const m={pull:0,open:0,beat:0,jig:0,...o},own=()=>({pos:[],tint:[],how:[],rest:[],more:[]}),solid=own(),flat=own();let b=solid;const pit=lerp(L.plug,q.cut?.335:D.WIDE,D.ease(m.open));
    const put=(p,c,h,r)=>{b.pos.push(p.x,p.y,p.z);b.tint.push(...c);b.how.push(...h);b.rest.push(r.x,r.y,r.z);b.more.push(...P.more);};
    const tri=(a,o,c,col,h=[0,.2,0],ra=a,rb=o,rc=c)=>{put(a,col,h,ra);put(o,col,h,rb);put(c,col,h,rc);},quad=(a,o,c,d,col,h,r=[a,o,c,d])=>{tri(a,o,c,col,h,r[0],r[1],r[2]);tri(a,c,d,col,h,r[0],r[2],r[3]);};
    const tone=(c,k,...h)=>{const w=1-k/2+k*H(...h);return c.map(x=>x*w);},mouth=a=>D.edge(q,a,pit),shaft=(a,d)=>lerp(mouth(a)*1.03,D.edge(q,a,D.WIDE)*(1+.42*D.ease(d/1.2)),D.ease(d/.3));
    const P={more:[0,0,0,0],H,R,O,spot,mouth,tri,quad,tone,
      // A body of points p, moved by M; its grain moves with it.
      shape:M=>{const w=p=>p.clone().applyMatrix4(M);return {quad:(a,o,c,d,col,h)=>quad(w(a),w(o),w(c),w(d),col,h,[a,o,c,d]),tri:(a,o,c,col,h)=>tri(w(a),w(o),w(c),col,h,a,o,c)};},
      tube:(...a)=>diamondTube(quad,tone,...a),
      // wall(i, j): {r: in or out (m), c: colour, h: how} of its face there; n round; glow: the faint light from far below.
      hole(n,wall,glow){
        const was=P.more,at=(i,j)=>{const a=i/n*2*PI,d=DEEP[j],w=wall(((i%n)+n)%n,j),[x,z]=dir(a),r=shaft(a,d)+(w.r||0),X=O.x+x*r,Z=O.z+z*r;return v3(X,(j?O.y:ground(X,Z))-.012-d,Z);};
        for(let j=0;j<DEEP.length-1;j++)for(let i=0;i<n;i++){const w=wall(i,j),g=D.ease((DEEP[j]-.2)/.9),l=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];P.more=was;quad(...l,w.c,w.h||[0,.35,0]);
          if(g>0){P.more=[0,0,i,was[3]===3?4:1];quad(...l.map(p=>p.clone().add(v3((O.x-p.x)*.004,0,(O.z-p.z)*.004))),glow.map(x=>2.2*x*g*(.35+.65*H(i,j,3))*exp(DEEP[j]*2.3)),[0,.5,.9]);}}
        P.more=[0,0,0,0];for(let i=0;i<n;i++)tri(at(i,DEEP.length-1),at(i+1,DEEP.length-1),v3(O.x,O.y-DEEP[DEEP.length-1]-.05,O.z),[0,0,0],[0,0,1]);
      },
      // A bank round the hole: prof: [out from the edge (m), up], from inside to outside; wob: how uneven.
      bank(n,prof,col,how,wob=.25){
        const at=(i,j)=>{const k=((i%n)+n)%n,a=i/n*2*PI,[o,y]=prof[j],u=1+wob*(H(k,j)-.5)*2,p=spot(a,mouth(a)+o*(j?u:1));p.y+=y*u;return p;};
        for(let j=0;j<prof.length-1;j++)for(let i=0;i<n;i++)quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),tone(col(i,j),.22,i,j),how);
      },
      // A patch on the ground from the hole's edge to about r; its rim frays into the moss, grain by grain.
      soil(r,c,how=[0,.5,0],n=44,k=.12){
        b=flat;for(let i=0;i<n;i++){const f=(i,u)=>{const o=i%n,a=i/n*2*PI,e=mouth(a)*.96,w=1+k*(sin(a*2+key)*.6+sin(a*5+key*3)*.5)+.1*(H(o,41)-.5);return spot(a,e+(r*w-e)*u,.008);};for(const [u,v] of [[0,.4],[.4,.74]])quad(f(i,u),f(i+1,u),f(i+1,v),f(i,v),tone(c,.24,i,u),how);
          const [A,B,C,E]=[f(i,.74),f(i+1,.74),f(i+1,1.2),f(i,1.2)],w=tone(c,.24,i,3),h0=[0,how[1],how[2]],h1=[-1,how[1],how[2]];for(const [p,h] of [[A,h0],[B,h0],[C,h1],[A,h0],[C,h1],[E,h1]])put(p,w,h,p);}
        b=solid;}};
    L.draw(P,m);return {solid,flat};
  }
  const now={as:lay({}),pull:lay({pull:1}),open:lay({pull:1,open:1}),beat:lay({beat:1}),jig:lay({jig:1})},less=(a,b)=>Float32Array.from(a,(v,i)=>v-b[i]),out={};
  for(const k of ['solid','flat']){
    const a=now.as[k],n=a.pos.length/3,sh=new Float32Array(n*3),tint=[Float32Array.from(a.tint),Float32Array.from(now.pull[k].tint)];
    // Their light: the place's, less and less down the hole.
    for(let i=0;i<n;i++){const d=max(0,O.y-.02-a.pos[i*3+1]),l=light(a.pos[i*3],a.pos[i*3+2]),u=exp(-d*3.2),w=exp(-d*2.3);for(let j=0;j<3;j++){sh[i*3+j]=l[j]*u;tint[0][i*3+j]*=w;tint[1][i*3+j]*=w;}}
    out[k]={pos:Float32Array.from(a.pos),pull:less(now.pull[k].pos,a.pos),open:less(now.open[k].pos,now.pull[k].pos),beat:less(now.beat[k].pos,a.pos),jig:less(now.jig[k].pos,a.pos),tint:tint[0],late:tint[1],how:Float32Array.from(a.how),rest:Float32Array.from(a.rest),sh,more:Float32Array.from(a.more)};
  }
  return Object.assign(out,{cracks:cracks()});
  // Cracks: from the edge outward, with branches; each a strip in three layers: soft, dark, its light.
  function cracks(){
    const list=[],C=L.cracks,run=(a,r,w,l,s0,id,deep)=>{
      const p=[[a,r]],c={p,w,l,s0,at:[0]};let s=0,t=R(-.3,.3,id,1);
      while(s<l){const d=R(.07,.15,id,p.length);t+=(H(id,p.length,2)-.5);t*=.75;const [A,B]=p[p.length-1],x=B*sin(A)+d*sin(A+t),z=B*cos(A)+d*cos(A+t);p.push([atan2(x,z),hypot(x,z)]);s+=d;c.at.push(s);if(deep&&H(id,p.length,5)<.42)run(p[p.length-1][0],p[p.length-1][1],w*.55,l*.38,s0+s,id*31+p.length,0);}
      list.push(c);};
    for(let i=0;i<C.n;i++)run((i+.6*H(i,77))/C.n*2*PI,.1,R(.022,.04,i,3),C.long*R(.6,1.15,i,4),0,i+3,1);
    const o={pos:[],side:[],meta:[],layer:[],sh:[]};
    for(const c of list)for(let i=0;i<c.p.length-1;i++){
      if(c.p[i][1]<L.plug*.8)continue;const A=spot(...c.p[i],.004),B=spot(...c.p[i+1],.004),d=B.clone().sub(A).setY(0).normalize(),x=v3(d.z,0,-d.x);
      [[1.5,0],[1,.003],[.45,.006]].forEach(([k,y],n)=>{for(const [e,s] of [[0,1],[0,-1],[1,-1],[0,1],[1,-1],[1,1]]){const p=e?B:A,l=light(p.x,p.z);o.pos.push(p.x,p.y+y,p.z);o.side.push(x.x*s*k,0,x.z*s*k);o.meta.push(c.at[i+e],c.l,c.s0,c.w);o.layer.push(n);o.sh.push(...l);}});
    }
    return o;
  }
}
// A tube through points, r(t) thick, col(t), how: laid with quad.
function diamondTube(quad,tone,pts,r,col,how,n=5,k=pts.length-1,id=0){
  const {v3,axes}=diamondLooks,{sin,cos,PI,min,floor}=Math;let x=null,A=null;
  for(let i=0;i<=k;i++){
    const t=i/k,u=t*(pts.length-1),j=min(pts.length-2,floor(u)),p=pts[j].clone().lerp(pts[j+1],u-j),d=pts[min(pts.length-1,j+1)].clone().sub(pts[j]).normalize();if(!x)x=axes(d)[0];x.addScaledVector(d,-x.dot(d)).normalize();
    const y=d.clone().cross(x),q=r(t),B=Array.from({length:n},(_,m)=>{const a=m/n*2*PI;return p.clone().addScaledVector(x,q*cos(a)).addScaledVector(y,q*sin(a));});
    if(A)for(let m=0;m<n;m++){const o=(m+1)%n;quad(A[m],A[o],B[o],B[m],tone(col(t),.22,i,m,id),typeof how==='function'?how(t):how,[[m,i-1],[m+1,i-1],[m+1,i],[m,i]].map(([a,b])=>v3(a*.05+id,b*.08,id*.37)));}A=B;
  }
}
// The stone of a look: {faces: [{n, d, p: its corners}], corners, lies: {turn, up}: how it lies on the ground, on its widest lower face, its top to you, its middle so high}: a body bounded by planes.
function diamondStone(look){
  const {LOOKS,v3,axes}=diamondLooks,pl=LOOKS[look].planes(),faces=[],corners=[];
  pl.forEach(([n,d],i)=>{
    const [x,y]=axes(n),o=n.clone().multiplyScalar(d);let p=[[-3,-3],[3,-3],[3,3],[-3,3]].map(([a,b])=>o.clone().addScaledVector(x,a).addScaledVector(y,b));
    pl.forEach(([m,e],j)=>{if(j===i||p.length<3)return;const q=[];p.forEach((a,k)=>{const b=p[(k+1)%p.length],u=m.dot(a)-e,w=m.dot(b)-e;if(u<=1e-7)q.push(a);if(u<-1e-7&&w>1e-7||u>1e-7&&w<-1e-7)q.push(a.clone().lerp(b,u/(u-w)));});p=q;});
    if(p.length>2)faces.push({n,d,p});
  });
  for(const f of faces)for(const q of f.p)if(!corners.some(w=>w.distanceTo(q)<.015))corners.push(q);
  // (Its widest face that looks down to one side; a little into the ground.)
  const wide=f=>f.p.slice(2).reduce((s,q,i)=>s+f.p[i+1].clone().sub(f.p[0]).cross(q.clone().sub(f.p[0])).length()/2,0),f=faces.filter(f=>f.n.y<-.4&&f.n.y>-.97).reduce((a,b)=>wide(b)>wide(a)?b:a);
  const turn=new THREE.Quaternion().setFromUnitVectors(f.n,v3(0,-1,0)).multiply(new THREE.Quaternion()),lies={turn:new THREE.Quaternion().setFromAxisAngle(v3(0,1,0),-Math.atan2(f.n.x,f.n.z)).multiply(turn),up:f.d-.015};
  return {faces,corners,lies};
}
// The holes, cut out of the rock's own drawing (buildCaveScene takes them as level.pits): {uniforms, glsl, main}.
function diamondPits(list){
  const n=list.length;
  return {uniforms:{pits:{value:list.map(q=>new THREE.Vector4(q.x,q.z,0,q.y))},pitTurn:{value:list.map(q=>new THREE.Vector3(q.way,q.key,q.cut?1:0))}},
    glsl:`uniform vec4 pits[${n}];uniform vec3 pitTurn[${n}];
      bool inPit(vec3 p){for(int i=0;i<${n};i++){vec4 o=pits[i];vec2 q=p.xz-o.xy;float d=length(q);if(d>o.z*1.3||p.y>o.w+.6)continue;float a=atan(q.x,q.y)-pitTurn[i].x,k=pitTurn[i].y,K=.78539816;
        if(pitTurn[i].z>.5){float w=mod(a+K*.5,K)-K*.5;if(d<o.z*.9238795/cos(w))return true;}else if(d<o.z*(1.+.07*sin(a*3.+k)+.05*sin(a*5.+2.*k)+.035*sin(a*9.+k)))return true;}return false;}
      `,main:'if(inPit(p))discard;'};
}
// Your two hands and arms: {pos, tint, how, rest, part: 0 glove, 1 forearm (from the wrist along z, FORE long), 2 upper arm (from the elbow, UPPER long); 3..5: the left ones}.
const diamondArms=(()=>{
  const FORE=.42,UPPER=.46,{sin,abs}=Math;
  function shape(){
    const {v3}=diamondLooks,o={pos:[],tint:[],how:[],rest:[],part:[]};let part=0;
    const GLOVE=[.27,.28,.31],KNUCKLE=[.52,.54,.58],SLEEVE=[.46,.48,.53],HEM=[.17,.18,.19],BELT=[.25,.17,.11],BRASS=[.7,.52,.24],PAD=[.3,.31,.35],SOFT=[.05,.2,0];
    const tone=(c,k,...h)=>{const s=sin(h[0]*127.1+(h[1]||0)*311.7+(h[2]||0)*74.7)*43758.5453,w=1-k/2+k*(s-Math.floor(s));return c.map(v=>v*w);};
    const put=(p,c,h,r)=>{o.pos.push(p.x,p.y,p.z);o.tint.push(...c);o.how.push(...h);o.rest.push(r.x,r.y,r.z);o.part.push(part);};
    const quad=(a,b,c,d,col,h,r=[a,b,c,d])=>{for(const i of [0,1,2,0,2,3])put([a,b,c,d][i],col,h,r[i]);};
    const block=(x,y,z,w,h,d,col,how=SOFT)=>{const q=[-1,1].flatMap(i=>[-1,1].flatMap(j=>[-1,1].map(k=>v3(x+i*w/2,y+j*h/2,z+k*d/2))));for(const [f,b] of [[[0,1,3,2],.9],[[4,5,7,6],.95],[[0,1,5,4],.8],[[2,3,7,6],1.05],[[0,2,6,4],.92],[[1,3,7,5],1]])quad(...f.map(i=>q[i]),col.map(c=>c*b),how);};
    const tube=(z0,z1,r,col,k=1,n=8,id=0)=>diamondTube(quad,tone,[v3(0,0,z0),v3(0,0,z1)],r,col,SOFT,n,k,id);
    // The glove: palm at the stone's side, thumb over it, fingers under it.
    block(.022,-.012,.004,.036,.1,.1,GLOVE);block(-.005,.044,.012,.062,.022,.06,GLOVE);
    for(let i=0;i<4;i++){const z=-.04+.0265*i;block(-.004,-.066,z,.062,.026,.0225,KNUCKLE);block(-.05,-.05,z,.042,.022,.021,KNUCKLE);}
    block(-.052,.052,-.006,.05,.02,.026,KNUCKLE);
    // The forearm: cuff, hem, a sleeve in folds, a strap with a buckle.
    part=1;tube(-.02,.055,t=>.045+.006*t,()=>GLOVE,1,8,1);tube(.05,.07,()=>.054,()=>HEM,1,8,2);
    tube(.066,FORE+.01,t=>.046+.017*t+.0042*(1.1-t)*sin(t*31)+.004*sin(t*13+1),t=>tone(SLEEVE,.2,Math.round(t*13),7),13,8,3);
    tube(.128,.162,()=>.0565,()=>BELT,1,8,4);tube(.176,.189,()=>.0555,()=>BELT,1,8,5);block(0,.056,.145,.034,.012,.044,BRASS,[.5,.2,0]);block(0,.061,.145,.018,.006,.026,HEM);
    // The upper arm: the elbow with its patch, the sleeve on to the shoulder.
    part=2;tube(-.03,UPPER+.12,t=>.065+.016*t+.005*(1-t)*sin(t*40),t=>tone(SLEEVE,.2,Math.round(t*12),9),12,8,6);block(0,.03,.0,.085,.085,.09,PAD);
    const n=o.part.length;for(const k in o)if(k==='part')for(let i=0;i<n;i++)o.part.push(o.part[i]+3);else o[k].push(...o[k]);
    return o;
  }
  // The elbow of an arm from the shoulder s to the wrist w ([x,y,z] vectors), bent to the side of pole; long: how far both parts are drawn out.
  function elbow(s,w,pole){
    const d=s.clone().sub(w),l=d.length(),long=Math.max(1,l/(FORE+UPPER)/.985),a=FORE*long,b=UPPER*long;d.divideScalar(l||1);
    const x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x)),o=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return {at:w.clone().addScaledVector(d,x).addScaledVector(o,h),long};
  }
  return {FORE,UPPER,shape,elbow};
})();

// ---------- the browser side ----------
// list: the diamonds, slots: where in the level's lights each has its two (its own, its hole's). step(dt); draw(camera, hands): hands: diamondRules.hands' S. at(q): where its middle is now.
function diamondArt(scene,level,list,slots){
  const V=THREE.Vector3,Q=THREE.Quaternion,M4=THREE.Matrix4,{sin,cos,PI,min,max,abs,exp,hypot}=Math,{LOOKS,v3,mix}=diamondLooks,D=diamondRules,{ease,clamp}=D,L=level.look,U=L.U,group=new THREE.Group();scene.add(group);
  const NG=min(8,U.lampPos.value.length),clock={value:0},beat={value:0},wave={value:0};
  // The heart's beat: twice, then a rest.
  const lub=t=>{const p=((t*1.35)%1+1)%1,b=(c,w)=>exp(-(((p-c)/w)**2));return b(.12,.07)+.75*b(.36,.08);};
  const attribute=(g,k,a,n=3)=>g.setAttribute(k,new THREE.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),n));
  const add=(g,m,order=0)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;group.add(o);return o;};
  // Held, it is nearer than all rock (front: 1).
  const FRONT='if(front>.5)gl_Position.z=(gl_Position.z/gl_Position.w*.01-.985)*gl_Position.w;';

  // ---------- what a setting, its cracks and your hands are drawn with ----------
  const FACE=L.common+L.lightsGLSL+L.daylight+`uniform vec4 pit;uniform float beat,wave,lamp;varying vec3 p,c,h,q,s;
    void main(){vec3 E=normalize(cameraPosition-p),N=normalize(cross(dFdx(p),dFdy(p))),a=c;if(dot(N,E)<0.)N=-N;
      #ifdef CRACK
        if(length(p.xz-pit.xy)<pit.z*.93)discard;
      #endif
      float z=fract(sin(dot(floor(q*42.),vec3(12.9,78.2,37.7)))*43758.5);if(h.x<0.&&fract(z*17.3)<-h.x*1.25-.05)discard;a*=1.-h.y*.5+h.y*z;
      vec3 l=lit(p,N,s),r=reflect(-E,N);float k=pow(max(dot(r,normalize(vec3(-.3,.9,.2))),0.),9.)*(.25+.75*s.y);
      float g=h.z<0.?-h.z*lamp*(.25*beat+wave*pow(max(0.,sin(length(p.xz-pit.xy)*4.-t*8.2)),4.)):h.z;
      gl_FragColor=vec4(haze(a*.6*l*(1.-min(1.,g))+c*g+vec3(.6,.62,.6)*k*max(h.x,0.),p),1.);}`;
  // (What lies on the ground is drawn a little nearer than it is.)
  const NEARER='vec4 e=viewMatrix*vec4(p,1.);e.xyz*=1.-.035/length(e.xyz);vec4 f=projectionMatrix*e;gl_Position.z=f.z/f.w*gl_Position.w;',NONE={value:0};
  const SETTING=`attribute vec3 dPull,dOpen,dBeat,dJig,tint,late,how,rest,sh;attribute vec4 more;uniform float pull,wide,beat,shake,clock,lamp;uniform vec3 O;varying vec3 p,c,h,q,s;
    void main(){
      float w=clamp(pull*more.x-more.y,0.,1.);w=w*w*(3.-2.*w);p=position+dPull*w+dOpen*wide+dBeat*beat+dJig*shake*sin(clock*66.+more.z);c=mix(tint,late,w);h=how;q=rest;s=sh;
      // 1: light from below, 2: a sign, 3: a gullet, 4: the light in that.
      if(more.w>2.5){vec2 o=p.xz-O.xz;float d=O.y-p.y;p.xz+=normalize(o+1e-5)*.035*lamp*sin(d*26.-clock*5.)*smoothstep(0.,.2,d);}
      if(more.w>3.5||more.w>.5&&more.w<1.5)c*=lamp*(.85+.15*sin(clock*5.+more.z));else if(more.w>1.5&&more.w<2.5)c*=(.75+.25*sin(clock*3.+more.z))*(.2+.8*lamp);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);`;
  const CRACK=`attribute vec3 side,sh;attribute vec4 meta;attribute float layer;uniform float k,glow;uniform vec3 dark,shine;varying vec3 p,c,h,q,s;
    void main(){
      float end=min(meta.y,k*2.2-meta.z),w=end<=0.?0.:meta.w*pow(max(0.,1.-meta.x/max(end,.001)),.7)*(.35+.65*clamp(k*1.6,0.,1.));if(layer>1.5&&glow<.01)w=0.;
      p=position+side*w;q=p;s=sh;c=layer<.5?dark*2.4:layer<1.5?dark:shine*glow;h=layer<.5?vec3(0.,.6,0.):layer<1.5?vec3(0.,.4,0.):vec3(0.,.2,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);`;
  const floor=(x,z,y)=>{const f=level.floorAt(x,z,y+.6);return f>y-.6?f:y;};
  // Heights and light of the ground round a stone, looked up once.
  function patch(q){
    const N=45,S=.1,n=23,C=.2,g=new Float32Array(N*N),l=new Float32Array(n*n*3);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++)g[j*N+i]=floor(q.x+(i-22)*S,q.z+(j-22)*S,q.y);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=q.x+(i-11)*C,z=q.z+(j-11)*C;l.set(L.shade(x,floor(x,z,q.y)+.05,z,[0,1,0]),(j*n+i)*3);}
    const at=(a,n,s,m,k,x,z)=>{const u=clamp((x-q.x)/s+(n-1)/2,0,n-1.001),w=clamp((z-q.z)/s+(n-1)/2,0,n-1.001),i=u|0,j=w|0,f=(i,j)=>a[(j*n+i)*m+k];return (f(i,j)*(1-u+i)+f(i+1,j)*(u-i))*(1-w+j)+(f(i,j+1)*(1-u+i)+f(i+1,j+1)*(u-i))*(w-j);};
    return {ground:(x,z)=>at(g,N,S,1,0,x,z),light:(x,z)=>[0,1,2].map(k=>at(l,n,C,3,k,x,z))};
  }
  function setting(q){
    const o=patch(q),s=diamondShape(q,o),K=LOOKS[q.look],own={pit:{value:new THREE.Vector4(q.x,q.z,K.plug,0)},O:{value:v3(q.x,q.y,q.z)},pull:{value:0},wide:{value:0},shake:{value:0},lamp:{value:1},k:{value:0},glow:{value:0},dark:{value:v3(...K.cracks.dark)},shine:{value:v3(...K.cracks.glow)},clock,beat:K.beats?beat:NONE,wave:K.beats?wave:NONE};
    const uniforms={...U,...own},mat=(vert,near,defines={})=>new THREE.ShaderMaterial({uniforms,defines,side:THREE.DoubleSide,vertexShader:vert+(near?NEARER:'')+'}',fragmentShader:FACE});
    for(const [k,near] of [['solid',0],['flat',1]]){const g=new THREE.BufferGeometry(),a=s[k];for(const [n,l,m] of [['position',a.pos],['dPull',a.pull],['dOpen',a.open],['dBeat',a.beat],['dJig',a.jig],['tint',a.tint],['late',a.late],['how',a.how],['rest',a.rest],['sh',a.sh],['more',a.more,4]])attribute(g,n,l,m);add(g,mat(SETTING,near));}
    {const g=new THREE.BufferGeometry(),a=s.cracks;attribute(g,'position',a.pos);attribute(g,'side',a.side);attribute(g,'meta',a.meta,4);attribute(g,'layer',a.layer,1);attribute(g,'sh',a.sh);add(g,mat(CRACK,1,{CRACK:1}),1);}
    return {u:own,light:o.light};
  }

  // ---------- light only: rays out of the gaps and out of the hole, motes in them ----------
  const RAYS=`attribute vec4 a,b;uniform vec4 pit;uniform float clock,much;uniform vec3 O,tint;varying vec3 c;
    void main(){vec3 x=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),p;
      if(b.w<.5){float f=a.x+.2*sin(clock*.7+a.w*40.),h=a.z*(.8+.2*sin(clock*2.3+a.w*70.));p=O+vec3(sin(f),0.,cos(f))*pit.z*a.y+vec3(0.,b.y>0.?h*b.y:.06*b.y,0.)+x*b.x*(.02+.037*a.w);c=tint*b.z*(.3+.7*fract(a.w*7.3));}
      else{float u=fract(clock*(.25+.25*a.w)+a.y),f=a.x+clock*.3;p=O+vec3(sin(f),0.,cos(f))*pit.z*(1.+.6*a.z)+vec3(0.,.05+u*.9,0.)+(x*b.x+y*b.y)*.007;c=tint*2.*sin(3.14159*u);}
      c*=much;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,PLAIN='varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}',GLOW={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide};
  const beams=(()=>{const g=new THREE.BufferGeometry(),a=[],b=[],H=(i,k)=>{const s=sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s);};
    for(let i=0;i<22;i++){const A=[i/22*2*PI,1.02+.35*H(i,1),.35+.6*H(i,2),H(i,3)];for(const s of [-1,1])for(const t of [[0,.16,1],[s,.16,0],[0,1,0],[0,.16,1],[s,.16,0],[0,-1,0]]){a.push(...A);b.push(...t,0);}}
    for(let i=0;i<16;i++){const A=[H(i,7)*2*PI,H(i,6),H(i,8),H(i,5)];for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){a.push(...A);b.push(x,y,1,1);}}
    attribute(g,'position',new Float32Array(a.length/4*3));attribute(g,'a',a,4);attribute(g,'b',b,4);return g;})();

  // ---------- the stone ----------
  const GEM=`uniform vec4 pl[NP];uniform mat4 M,Mi;uniform vec3 body,under,core,gaze,sg;uniform vec4 look;uniform float beat,lid,gain;varying vec3 q,p,n;
    vec3 env(vec3 d){
      vec3 c=mix(vec3(.05,.08,.025),vec3(.16,.125,.085),smoothstep(-.75,.05,d.y));c=mix(c,vec3(.5,.54,.5),smoothstep(.2,.8,d.y));
      // (The cave has bright and dark sides: that makes the faces differ.)
      float a=atan(d.z,d.x);c*=.4+1.25*step(.52,fract(a*1.4324+d.y*.9))+.5*step(.7,fract(a*2.228-d.y*2.1));
      c+=vec3(3.4,3.1,2.5)*smoothstep(.90,.95,dot(d,SUNDIR));
      for(int i=0;i<${NG};i++){vec3 l=lampPos[i]-p;float r=length(l);if(r>1.6)c+=lampCol[i].rgb*pow(max(dot(d,l/r),0.),60.)*1.3;}
      return c*gain+under*smoothstep(-.3,-.85,d.y);}
    vec3 inside(vec3 o,vec3 d,float ior){
      vec3 sum=vec3(0.),att=vec3(1.);
      for(int b=0;b<6;b++){
        float T=9.;vec3 N=vec3(0.,1.,0.);for(int i=0;i<NP;i++){float v=dot(pl[i].xyz,d);if(v>1e-5){float s=(pl[i].w-dot(pl[i].xyz,o))/v;if(s<T){T=s;N=pl[i].xyz;}}}T=max(T,0.);
        #ifdef EYE
          {vec3 m=o-vec3(0.,EYEY,0.);float B=dot(m,d),C=dot(m,m)-EYER*EYER,D=B*B-C;if(D>0.){float s=-B-sqrt(D);if(s>0.&&s<T){vec3 k=(m+d*s)/EYER,u=normalize(cross(vec3(0.,1.,0.),gaze)),w=cross(gaze,u);float z=dot(k,gaze),x=dot(k,u),y=dot(k,w),r=length(vec2(x,y));
            vec3 e=vec3(.10,.03,.14)*(.5+.5*z);if(z>0.&&r<.74){float ray=fract(sin(floor(atan(y,x)*9.)*12.9)*437.5);e=mix(vec3(1.5,.95,.12),vec3(.95,.22,.02),smoothstep(.2,.72,r))*(.7+.5*ray);if(abs(x)<.17*(1.-y*y*2.6))e=vec3(.01,0.,.015);if(r>.66)e*=.25;}
            if(abs(y)>lid*(1.-.55*x*x))e=vec3(.13,.05,.19)*(.6+.4*k.y);sum+=att*exp(-(1.-body)*s*look.z*.35)*e;return sum;}}}
        #endif
        #ifdef HEART
          {float s=clamp(-dot(o-vec3(0.,.02,0.),d),0.,T);vec3 k=o+d*s-vec3(0.,.02,0.);float w=dot(k,k);sum+=att*core*(exp(-w*150.)*(.4+1.25*beat)+exp(-w*28.)*(.10+.24*beat));}
        #endif
        o+=d*T;att*=exp(-(1.-body)*T*look.z);vec3 r=refract(d,-N,ior);float F=1.;
        if(dot(r,r)>0.){float r0=(ior-1.)/(ior+1.);r0*=r0;F=r0+(1.-r0)*pow(1.-max(0.,dot(r,N)),5.);sum+=att*(1.-F)*env(normalize(mat3(M)*r));}
        att*=F;if(max(att.r,max(att.g,att.b))<.03)break;d=reflect(d,N);
      }
      return sum+att*.12*body;}
    void main(){
      vec3 e=normalize(mat3(Mi)*(p-cameraPosition)),N=normalize(n),W=normalize(mat3(M)*N);
      float rub=fract(sin(dot(floor(q*44.),vec3(12.9,78.2,37.7)))*43758.5),rub2=fract(rub*91.7);
      float worn=look.y;
      #ifdef SKIN
        if(abs(N.y)<.3)worn=.34;
      #endif
      vec3 K=normalize(N+(vec3(rub,rub2,fract(rub*37.1))-.5)*worn*.35),d=normalize(refract(e,K,1./look.x)),o=q-N*1e-4,c;
      if(look.w>0.){c.r=inside(o,normalize(refract(e,K,1./(look.x-look.w))),look.x-look.w).r;c.g=inside(o,d,look.x).g;c.b=inside(o,normalize(refract(e,K,1./(look.x+look.w))),look.x+look.w).b;}else c=inside(o,d,look.x);
      float F=.12+.88*pow(1.-max(0.,-dot(e,N)),5.);c=mix(c,min(env(normalize(mat3(M)*reflect(e,K))),vec3(1.4)),F);
      // A worn skin, where it has one.
      vec3 skin=body*(.62+.5*rub)*lit(p,W,sg);c=mix(c,skin,worn);
      // Its edges catch the light.
      float g=9.;for(int i=0;i<NP;i++){float k=dot(pl[i].xyz,N);if(k<.9995)g=min(g,(pl[i].w-dot(pl[i].xyz,q))/sqrt(1.-k*k));}
      c+=(.12+.55*max(0.,W.y))*(body*.6+.4)*(1.-smoothstep(.004,.0075,g))*(.45+.55*sg.y+.6*sg.z);
      gl_FragColor=vec4(haze(1.35*(1.-exp(-c*1.15)),p),1.);}`;
  const GLINT=`attribute vec3 k,own,corner;uniform mat4 M;uniform vec3 view,tint,fist[2];uniform float clock,front,many,low;varying vec3 c;
    void main(){float l=dot(normalize(position),view)<.05?0.:pow(max(0.,sin(dot(k,view)*17.+own.x+clock*own.y)),22.)*many;vec4 w=M*vec4(position,1.);
      if(l<.06||w.y<low||distance(w.xyz,fist[0])<.17||distance(w.xyz,fist[1])<.17)l=0.;
      vec4 e=viewMatrix*w;e.z+=.045;float s=own.z*l;e.xy+=corner.xy*(corner.z<.5?vec2(s,.0042):corner.z<1.5?vec2(.0042,s*1.25):vec2(.01))*step(.001,l);c=tint*min(1.,l*1.4);gl_Position=projectionMatrix*e;${FRONT}}`;
  const cut={};
  function gem(q){
    const K=LOOKS[q.look],s=cut[q.look]||(cut[q.look]=(()=>{
      const {faces,corners,lies}=diamondStone(q.look),pos=[],nor=[],g=new THREE.BufferGeometry(),h=new THREE.BufferGeometry(),a={position:[],k:[],own:[],corner:[]},H=(i,k)=>{const s=sin(i*127.1+k*311.7+q.key*13.37)*43758.5453;return s-Math.floor(s);};
      for(const f of faces)for(let i=1;i<f.p.length-1;i++)for(const w of [f.p[0],f.p[i],f.p[i+1]]){pos.push(w.x,w.y,w.z);nor.push(f.n.x,f.n.y,f.n.z);}attribute(g,'position',pos);attribute(g,'nrm',nor);
      corners.forEach((w,i)=>{const k=v3(H(i,1)-.5,H(i,2)-.5,H(i,3)-.5).normalize(),o=[H(i,4)*6.3,.5+H(i,5)*1.2,.035+.075*H(i,6)];for(const z of [0,1,2])for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){a.position.push(w.x,w.y,w.z);a.k.push(k.x,k.y,k.z);a.own.push(...o);a.corner.push(x,y,z);}});
      for(const k in a)attribute(h,k,a[k]);return {g,h,lies,planes:faces.map(f=>new THREE.Vector4(f.n.x,f.n.y,f.n.z,f.d))};})());
    const own={M:{value:new M4()},front:{value:0}},u={...U,...own,pl:{value:s.planes},Mi:{value:new M4()},body:{value:v3(...K.body)},under:{value:v3(0,0,0)},core:{value:v3(...(K.core||[0,0,0]))},gaze:{value:v3(0,0,1)},sg:{value:v3(1,1,0)},look:{value:new THREE.Vector4(...K.optic)},beat:K.beats?beat:NONE,lid:{value:1},gain:{value:1}};
    add(s.g,new THREE.ShaderMaterial({uniforms:u,defines:{NP:s.planes.length,...K.defines},vertexShader:'uniform mat4 M;uniform float front;attribute vec3 nrm;varying vec3 q,p,n;void main(){q=position;n=nrm;p=(M*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);'+FRONT+'}',fragmentShader:L.common+L.lightsGLSL+L.daylight+GEM}));
    const v={...own,view:{value:v3(0,1,0)},tint:{value:v3(...K.glint)},fist:{value:[v3(0,-99,0),v3(0,-99,0)]},clock,many:{value:K.glints},low:{value:-99}};add(s.h,new THREE.ShaderMaterial({uniforms:v,...GLOW,vertexShader:GLINT,fragmentShader:PLAIN}),6);
    return {u,v,lies:s.lies};
  }

  // Its shadow, where it was put down.
  const flat=new THREE.PlaneGeometry(1,1).rotateX(-PI/2),dusk=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 e=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;e.xyz*=1.-.12/length(e.xyz);vec4 f=projectionMatrix*e;gl_Position.z=f.z/f.w*gl_Position.w;}',
    fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.02,.02,.015,.72*(1.-smoothstep(.25,1.,length(u))));}'});

  // ---------- your hands ----------
  const arms=(()=>{
    const a=diamondArms.shape(),g=new THREE.BufferGeometry(),B=Array.from({length:6},()=>new M4());for(const [k,l,n] of [['position',a.pos],['tint',a.tint],['how',a.how],['rest',a.rest],['part',a.part,1]])attribute(g,k,l,n);
    const u={B:{value:B},front:{value:0},sg:{value:v3(1,.5,0)},pit:{value:new THREE.Vector4()},beat:NONE,wave:NONE,lamp:NONE};
    const m=add(g,new THREE.ShaderMaterial({uniforms:{...U,...u},side:THREE.DoubleSide,vertexShader:`attribute vec3 tint,how,rest;attribute float part;uniform mat4 B[6];uniform float front;uniform vec3 sg;varying vec3 p,c,h,q,s;void main(){p=(B[int(part+.5)]*vec4(position,1.)).xyz;c=tint;h=how;q=rest;s=sg;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);${FRONT}}`,fragmentShader:FACE}));
    return {m,u,B,fist:[v3(0,-99,0),v3(0,-99,0)]};
  })();
  const O=v3(0,0,0),A=new V(),Y=new V(),Z=new V(),C=new V(),W=new V(),S=new V(),P=new V(),E=new V();
  // The hand at the stone's side s (-1 left, 1 right); grab: 0 out of view .. 1 on it; lean: how far your shoulders come forward.
  function hand(i,at,r,X,up,back,cam,grab,lean){
    const s=i?-1:1,o=.62,k=ease(grab),g=arms.fist[i].copy(at).addScaledVector(X,s*(r*.83+.02+.06*(1-k))).addScaledVector(up,-.02).addScaledVector(back,r*.6);
    g.lerp(S.set(s*.42,-.8,.45).applyMatrix4(cam.matrixWorld),1-k);
    A.copy(X).multiplyScalar(s*cos(o)).addScaledVector(back,sin(o));C.copy(back).multiplyScalar(cos(o)).addScaledVector(X,-s*sin(o));
    const M=arms.B[i*3].makeBasis(A,up,C).scale(E.setScalar(1.3)).setPosition(g);
    W.set(.03,-.018,.05).applyMatrix4(M);S.set(s*.25,-.36+.06*lean,-.34*lean).applyMatrix4(cam.matrixWorld);P.set(s*.8,-.5,.15).transformDirection(cam.matrixWorld);
    const e=diamondArms.elbow(S,W,P);
    for(const [n,a,b,z] of [[1,W,e.at,e.long],[2,e.at,S,e.long]]){Z.subVectors(b,a).normalize();Y.copy(up).addScaledVector(Z,-up.dot(Z)).normalize();A.crossVectors(Y,Z);arms.B[i*3+n].makeBasis(A,Y,Z.multiplyScalar(z)).setPosition(a);}
  }

  // ---------- each picture ----------
  const state=new Map(list.map((q,i)=>{const K=LOOKS[q.look],s=setting(q),g=gem(q),rays={O:s.u.O,pit:s.u.pit,clock,much:{value:0},tint:{value:v3(...(K.rays?[.34,.38,.42]:mix(K.under,[.4,.4,.4],.12).map(v=>v*.7)))}};add(beams,new THREE.ShaderMaterial({uniforms:rays,...GLOW,vertexShader:RAYS,fragmentShader:PLAIN}),6);
    return [q,{K,s,g,rays,i,dark:add(flat,dusk,-1),at:v3(...q.at),turn:new Q(),out:0,sg:s.light(q.x,q.z),was:''}];}));
  const right=new V(),up=new V(),back=new V(),X=new V(),upright=new V(),turnIn=new Q(),turnOut=new Q(),q0=new Q(),E3=new THREE.Euler(),one=new V(1,1,1),T=new V(),H=new V(),B=new V();
  let grab=0,mine=null,shown=2,lean=0;
  const lamp=(i,x,y,z,c,k,r)=>{U.lampPos.value[i].set(x,y,z);U.lampCol.value[i].set(c[0]*k,c[1]*k,c[2]*k,k>.004?r:.001);};
  function step(dt,S){
    clock.value+=dt;const b=lub(clock.value);beat.value=b;
    grab=clamp(grab+(S.busy?dt/.2:-dt/.22));lean=clamp(lean+(S.pulls?dt/.3:-dt/.3));if(S.q)mine=S.q;
  }
  // How far out of the ground and into your hands it is: 0..1.
  const inHands=q=>q.st==='held'?1:q.st==='out'?ease(q.t/D.OUT):q.st==='lift'?ease(q.t/D.LIFT):q.st==='lay'?1-ease(q.t/D.LAY):0;
  function draw(camera,S){
    camera.updateMatrixWorld(true);camera.matrixWorld.extractBasis(right,up,back);const eye=camera.position,t=clock.value,look=Math.asin(clamp(-back.y,-1,1));
    // Where you hold it, before the eye: lower as you look level, nearer to its place as you look down; looking up you leave it below.
    const low=clamp((-look-.35)/.7),hy=-.52+.15*ease(low)-.3*max(0,look);
    for(const [q,s] of state){
      const {K,g}=s,m=D.mood(q),u=s.s.u,o=inHands(q),hold=q.st!=='in'&&q.st!=='down'&&q.st!=='home',tug=[.016*m.shake*sin(t*64),m.up+.012*m.shake*sin(t*77+1),-.03*D.heave(m.pull)*(q.st==='in')];
      u.pull.value=m.pull;u.wide.value=m.open;u.shake.value=m.shake;u.lamp.value=m.light;u.pit.value.z=K.plug+((q.cut?.335:D.WIDE)-K.plug)*ease(m.open);
      u.k.value=K.cracks.from+(1-K.cracks.from)*m.crack;u.glow.value=(K.cracks.dim*m.light+K.cracks.flash*m.flash)*(1+.12*sin(t*2.7+q.key));
      if(K.beats)wave.value=1.15*(1-.6*m.open);if(level.pits)level.pits.uniforms.pits.value[s.i].z=u.pit.value.z;
      s.rays.much.value=(.75+.25*sin(t*3+q.key))*(1.25+.8*m.flash)*m.light*(K.rays?1:.75*m.open);
      // The stone: between its place and your hands.
      const b=K.beats?beat.value:0;
      if(q.st==='in'){B.set(q.x,q.y+q.high+tug[1],q.z).addScaledVector(right,tug[0]).addScaledVector(back,-tug[2]);turnIn.setFromEuler(E3.set(.10+tug[2]*1.6,q.way,-.09-tug[0]*2.2,'YXZ'));}
      else{
        // (On a goal it stands upright; as it is locked in it comes up from how it lay.)
        const w=q.st==='lay'?q.to:q.st==='down'||q.st==='home'?q.at:q.from;B.set(...w);turnIn.setFromEuler(E3.set(.07,q.st==='out'?q.way:q.yaw,-.05,'YXZ'));
        if(q.st!=='out'){const k=q.st==='home'?ease(q.t/D.SEAT):0;turnOut.setFromAxisAngle(Y.set(0,1,0),q.yaw).multiply(g.lies.turn);if(q.st==='home')turnIn.setFromAxisAngle(Y,q.yaw);turnIn.slerp(turnOut,1-k);B.y+=(g.lies.up-D.SIT)*(1-k);}
      }
      if(o>0){
        H.set(.012*sin(t*2.3),hy+.01*sin(t*4.1),-1.02).applyMatrix4(camera.matrixWorld);turnOut.copy(camera.quaternion).multiply(q0.setFromEuler(E3.set(K.tip+.05*sin(t*2.1),.12*sin(t*1.7),.05*sin(t*2.7),'XYZ')));
        B.lerp(H,o);B.y+=.16*sin(PI*o);turnIn.slerp(turnOut,o);
      }
      s.at.copy(B);s.turn.copy(turnIn);s.out=hold?o:q.st==='in'?0:1;
      const G=g.u,front=hold&&o>.55?1:0;G.M.value.compose(B,turnIn,T.setScalar(1+.04*b));G.Mi.value.copy(G.M.value).invert();G.front.value=front;
      // (What light there is where it is: looked for only while it moves.)
      const where=q.st==='in'?'':hold?'x':q.at.join();if(where!==s.was||hold){s.was=where;s.sg=q.st==='in'?s.s.light(q.x,q.z):L.shade(B.x,max(B.y,q.y+.2),B.z,[0,1,0]);}G.sg.value.set(...s.sg);
      const deep=q.st==='in'?1:q.st==='out'?1-ease(o*1.3):0;G.gain.value=1+(K.gain-1)*(1-deep);G.under.value.set(...K.under).multiplyScalar(.25+.95*deep+.6*m.flash*deep);
      T.copy(eye).applyMatrix4(G.Mi.value).sub(H.set(0,-.015,0)).normalize();g.v.view.value.copy(T);g.v.low.value=q.st==='in'?q.y+.03:-99;
      if(K.eye){G.gaze.value.copy(T).add(H.set(.16*sin(t*1.3)*(sin(t*2.9)>0?1:0),.05*sin(t*3.7),0)).normalize();G.lid.value=1-D.bump((t+1.2)%4.3,.2,.06);}
      s.dark.visible=q.st==='down'||q.st==='home'||shown>0;
      if(s.dark.visible&&(s.dark.scale.x<1||s.dark.position.x!==q.at[0]||s.dark.position.z!==q.at[2])){
        // As steep as the ground there.
        const [x,,z]=q.at,b=q.at[1]-D.SIT,f=(a,c)=>{const y=level.floorAt(x+a,z+c,b+.6);return Math.abs(y-b)<.4?y:b;},e=.32,[l,r,n,o]=q.st==='home'?[b,b,b,b]:[f(-e,0),f(e,0),f(0,-e),f(0,e)];
        s.dark.position.set(x,(l+r+n+o)/4+(q.st==='home'?.035:.012),z);s.dark.quaternion.setFromUnitVectors(Y.set(0,1,0),B.set(l-r,2*e,n-o).normalize());s.dark.scale.setScalar(shown>0?.001:1.05);
      }
      // Its light, its hole's.
      const kb=.55+.45*(K.beats?b*1.6:1);lamp(slots+s.i*2,B.x,B.y+.14,B.z,K.lamp,kb*1.15,3.3);lamp(slots+s.i*2+1,q.x,q.y+.3,q.z,K.under,(.95*m.open*m.light*(.9+.1*sin(t*5+q.key))+1.1*m.flash)*(q.st==='in'&&m.pull<.01?0:1),2.9);
    }
    // Your hands: on the stone, or letting go of it.
    arms.m.visible=grab>0&&!!mine||shown>0;for(const f of arms.fist)f.y=grab>0?f.y:-99;
    if(grab>0&&mine){
      const s=state.get(mine),o=s.out;X.copy(right);upright.set(0,1,0).lerp(up,(mine.st==='in'?0:o)*.85).normalize();Z.crossVectors(X,upright).normalize();upright.crossVectors(Z,X);const b=Z.clone();
      for(const i of [0,1])hand(i,s.at,s.K.r,X,upright,b,camera,grab,ease(lean));arms.u.front.value=s.g.u.front.value;arms.u.sg.value.set(...s.sg);
      for(const i of [0,1])s.g.v.fist.value[i].copy(arms.fist[i]);
    }else if(mine)for(const f of state.get(mine).g.v.fist.value)f.set(0,-99,0);
    if(shown)shown--;
  }
  return {step,draw,group,state,arms,clock,at:q=>state.get(q).at,get beat(){return beat.value;},get grab(){return grab;}};
}

// The place that takes them (diamondGoal): a plain white plate in the ground with a line of soft light, as the safe room's things look; five round marks, each lit once its stone is there.
function diamondPlate(scene,level,g,slot){
  const {PI,sin,cos,exp}=Math,V=THREE.Vector3,L=level.look,U=L.U,R=g.r,pos=[],nor=[],col=[],lit=[];
  const add=(q,c,k,s=-1)=>{const h=q.index?q.toNonIndexed():q,P=h.attributes.position,N=h.attributes.normal;for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i));col.push(...c);lit.push(k,s);}};
  const WHITE=[.76,.78,.79],GREY=[.4,.43,.46],LIGHT=[.86,.95,1],ring=(a,b,y,n=56)=>new THREE.RingGeometry(a,b,n,1).rotateX(-PI/2).translate(0,y,0);
  // From outside in: a grey foot, the white rim, the line of light, the plate; the marks.
  add(new THREE.CylinderGeometry(R+.16,R+.22,.3,56,1,true).translate(0,-.09,0),GREY,0);add(ring(R+.06,R+.16,.06),WHITE,0);add(ring(R,R+.06,.052),LIGHT,1);add(new THREE.CylinderGeometry(R,R,.04,56).translate(0,.035,0),WHITE,0);
  for(let i=0;i<5;i++){const [x,,z]=diamondRules.seat({...g,x:0,y:0,z:0},i);add(ring(.27,.3,.058,32).translate(x,0,z),LIGHT,.35,i);add(ring(.11,.27,.0575,32).translate(x,0,z),[.62,.65,.67],0);add(ring(0,.11,.0575,24).translate(x,0,z),[.2,.22,.24],0);}
  const q=new THREE.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['normal',nor,3],['tint',col,3],['lit',lit,2]])q.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
  const u={full:{value:[0,0,0,0,0]},glow:{value:1},sg:{value:new V(1,.5,0)}},m=new THREE.Mesh(q,new THREE.ShaderMaterial({uniforms:{...U,...u},side:THREE.DoubleSide,
    vertexShader:'attribute vec3 tint;attribute vec2 lit;uniform float full[5];varying vec3 p,n,c;varying float k;void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normal;c=tint;k=lit.y<-.5?lit.x:lit.x+.65*full[int(lit.y+.5)];gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:L.common+L.lightsGLSL+L.daylight+`uniform vec3 sg;uniform float glow;varying vec3 p,n,c;varying float k;void main(){vec3 N=normalize(n),E=normalize(cameraPosition-p);if(dot(N,E)<0.)N=-N;
      float s=pow(max(dot(reflect(-E,N),normalize(vec3(-.3,.9,.2))),0.),14.)*.3;gl_FragColor=vec4(haze(mix(c*(.25+.62*lit(p,N,sg))+s,c*1.12*glow,min(1.,k)),p),1.);}`}));
  m.frustumCulled=false;m.position.set(g.x,g.y,g.z);scene.add(m);u.sg.value.set(...L.shade(g.x,g.y+.2,g.z,[0,1,0]));
  // The light that stands over it.
  const halo=new THREE.Mesh(new THREE.CylinderGeometry(R+.05,R+.03,1.1,48,1,true).translate(0,.6,0),new THREE.ShaderMaterial({uniforms:{k:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    vertexShader:'varying float h;varying vec3 n,v;void main(){h=uv.y;vec4 e=modelViewMatrix*vec4(position,1.);v=-e.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*e;}',fragmentShader:'uniform float k;varying float h;varying vec3 n,v;void main(){float a=1.-h,e=abs(dot(normalize(n),normalize(v)));e*=e;gl_FragColor=vec4(vec3(.17,.21,.24)*a*a*a*k*e,1.);}'}));halo.frustumCulled=false;halo.position.copy(m.position);halo.renderOrder=5;scene.add(halo);
  let flash=0,t=0;
  return {mesh:m,halo,bring(){flash=1;},step(dt){
    t+=dt;flash*=exp(-dt*2.2);const k=.85+.1*sin(t*1.6)+1.3*flash;u.glow.value=k;halo.material.uniforms.k.value=k;
    u.full.value=u.full.value.map((v,i)=>v+((g.has.length>i?1:0)-v)*(1-exp(-dt*7)));
    if(slot!==undefined){U.lampPos.value[slot].set(g.x,g.y+.9,g.z);U.lampCol.value[slot].set(.5*k,.58*k,.64*k,4.6);}
  }};
}
