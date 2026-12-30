'use strict';
// HOW HIS CLOCK LOOKS (his-clock.js): old bronze, cast in plates and riveted, brown and green, worn bright where hands and wind reach it; marks of his people round it, rays round its middle; a plate has fallen out, and in there one sees its wheels; the hands: oak, bound with rope and iron, bronze at their ends; roots and leaves over a third of it.
// clockForms(W): its pieces as forms (Node, too); clockLeaves: where leaves grow; clockLook(scene, level, c) -> {view(dt, matrix or null, camera), jolt(k), gone(), free()}. Iron, bronze, timber, rope: old-kit.js; light for the leaves: level-frame.js.
// BONE: 0 what stands still, 1 the long hand, 2 the short one, 3 the catch, 4 the bell, 5 its hammer, 6.. the wheels behind the dial.
const clockForms=(()=>{
  const {sin,cos,abs,min,max,hypot,PI,sqrt,atan2,floor,round,pow}=Math,TAU=2*PI,D=PI/180;
  let made=null;
  function build(){
    if(made)return made;
    const K=oldKit,{S,X,Y,Z,add,sub,mul,unit,cross,hash,noise,v,f,rod,sweep,beam,dome,box,loop,turned}=K,R=clockRules,O=R.ROD,b=K.bag();let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,c)=>a+(c-a)*rnd();
    // What a point tells of itself: which tone, how open it lies, how much rust or green, how much moss.
    const bronze=(id=rnd(),rust=.42,moss=.12,open=.92)=>[id,open,rust,moss],iron=(id=rnd(),rust=.5,moss=.12,open=.9)=>[id,open,rust,moss],oak=(id=rnd(),moss=.3,open=.95)=>[id,open,.36,moss];
    const pol=(r,a,z=0)=>[r*cos(a),r*sin(a),z],mossy=(x,y)=>max(0,min(1,.5+(-x*.62+y*.55)/7.5));/* (it grows from above on the left) */
    // ---------- forms of its own ----------
    // A plate of the dial: from r0 to r1, bearing a0 to a1, its edges bent down.
    function plate(r0,r1,a0,a1,z,t,{nr=5,na=8,dish=.03,gap=.022,stuff=S.BRONZE,dent=.03,s=1}={}){
      const rows=[];for(let i=0;i<=nr+2;i++){const row=[];for(let j=0;j<=na+2;j++){
        const ii=max(0,min(nr,i-1)),jj=max(0,min(na,j-1)),edge=i===0||i===nr+2||j===0||j===na+2,r=r0+gap+(r1-r0-2*gap)*ii/nr,m=(a0+a1)/2,g=gap/r,a=a0+g+(a1-a0-2*g)*jj/na,u=2*ii/nr-1,w=2*jj/na-1,e=min((r1-r0)/2*(1-abs(u)),(a1-a0)/2*r*(1-abs(w)));
        const lift=dish*(1-u*u)*(1-w*w)-dent*pow(max(0,noise(r*1.7*cos(a)+9*s,r*1.7*sin(a),s)-.55)*2.2,1.5)*(1-abs(u))*(1-abs(w));
        row.push({p:pol(r,a,edge?z-.055:z+lift),e:edge?0:min(.4,e),r,a});}rows.push(row);}
      const N=(i,j)=>{const q=(a,c)=>rows[max(0,min(nr+2,a))][max(0,min(na+2,c))].p,n=cross(sub(q(i,j+1),q(i,j-1)),sub(q(i+1,j),q(i-1,j)));return unit(n[2]<0?mul(n,-1):n);};
      const id=rows.map((row,i)=>row.map((q,j)=>{const [x,y]=q.p;return v(b,q.p,N(i,j),[q.a*q.r,q.r,q.e,stuff],[t[0],t[1],min(1,t[2]+.10*(noise(x*.9,y*.35,3)-.5)),min(1,t[3]+.55*mossy(x,y)*noise(x*.8,y*.8,5))]);}));
      for(let i=0;i<nr+2;i++)for(let j=0;j<na+2;j++){f(b,id[i][j],id[i+1][j],id[i+1][j+1]);f(b,id[i][j],id[i+1][j+1],id[i][j+1]);}
    }
    // A flat shape cut out of a plate: l: its outline (left round), z0 to z1, its front a little raised to the middle line.
    function shape(l,z0,z1,stuff,t,{bev=.035,crown=0,mid=null}={}){const n=l.length,c=mid||mul(l.reduce((a,q)=>[a[0]+q[0],a[1]+q[1],0],[0,0,0]),1/n),into=l.map((q,i)=>{const a=l[(i+n-1)%n],e=l[(i+1)%n],d=unit([e[1]-a[1],-(e[0]-a[0]),0]);return [q[0]-d[0]*bev,q[1]-d[1]*bev];}),out=l.map((q,i)=>{const a=l[(i+n-1)%n],e=l[(i+1)%n];return unit([e[1]-a[1],-(e[0]-a[0]),0]);});
      const m=v(b,[c[0],c[1],z1+crown],Z,[c[0],c[1],.3,stuff],t),fr=into.map(q=>v(b,[q[0],q[1],z1],Z,[q[0],q[1],.05,stuff],t));for(let i=0;i<n;i++)f(b,m,fr[i],fr[(i+1)%n]);
      const e0=into.map((q,i)=>v(b,[q[0],q[1],z1],unit([out[i][0],out[i][1],1]),[q[0],q[1],0,stuff],t)),e1=l.map((q,i)=>v(b,[q[0],q[1],z1-bev],unit([out[i][0],out[i][1],1]),[q[0],q[1],0,stuff],t)),s0=l.map((q,i)=>v(b,[q[0],q[1],z1-bev],out[i],[q[0],q[1],.02,stuff],t)),s1=l.map((q,i)=>v(b,[q[0],q[1],z0],out[i],[q[0],q[1],.04,stuff],t));
      for(let i=0;i<n;i++){const j=(i+1)%n;f(b,e0[i],e1[i],e0[j]);f(b,e0[j],e1[i],e1[j]);f(b,s0[i],s1[i],s0[j]);f(b,s0[j],s1[i],s1[j]);}
      const k=v(b,[c[0],c[1],z0],[0,0,-1],[0,0,.3,stuff],t),bk=l.map(q=>v(b,[q[0],q[1],z0],[0,0,-1],[q[0],q[1],.05,stuff],t));for(let i=0;i<n;i++)f(b,k,bk[(i+1)%n],bk[i]);}
    // A ray, a mark: a long ridge from p to q, w wide, h high.
    function ridge(p,q,w0,w1,z,h,t,stuff=S.BRONZE,at=.35){const d=unit([q[0]-p[0],q[1]-p[1],0]),s=[-d[1],d[0],0],L=hypot(q[0]-p[0],q[1]-p[1]),m=[p[0]+d[0]*L*at,p[1]+d[1]*L*at,z+h],a=add([p[0],p[1],z],s,w0),c=add([p[0],p[1],z],s,-w0),e=add([m[0],m[1],z],s,w1),g=add([m[0],m[1],z],s,-w1),o=[q[0],q[1],z],k=[p[0]+d[0]*.02,p[1]+d[1]*.02,z+h*.8];
      const tri=(i,j,l)=>{let n=unit(cross(sub(j,i),sub(l,i)));if(n[2]<0){n=mul(n,-1);[j,l]=[l,j];}const e=q=>q===m||q===k?0:.08,ids=[i,j,l].map(q=>v(b,q,n,[q[0],q[1],e(q),stuff],t));f(b,ids[0],ids[1],ids[2]);};tri(a,e,k);tri(k,e,m);tri(e,o,m);tri(m,o,g);tri(m,g,k);tri(k,g,c);tri(a,k,c);}
    const tube=(l,r,stuff,t,n=7,o)=>rod(b,l,r,n,stuff,t,o);
    // Rope wound round a beam (across y and z), from x0 to x1.
    function bound(x0,x1,h,d,z,t=[A(.3,.7),.9,.4,.2]){const r=.030,n=max(2,round((x1-x0)/(r*1.75)));for(let i=0;i<n;i++){const x=x0+(i+.5)*(x1-x0)/n,H=h+r*.7,W=d+r*.7,s=A(-.015,.015);tube([[x+s,-H,z-W],[x,-H,z+W-.05],[x,-H+.05,z+W],[x,H-.05,z+W],[x-s,H,z+W-.05],[x-s,H,z-W],[x+s,-H,z-W]],r,S.ROPE,[A(.2,.8),.9,.4,.2],6,{caps:false});}}
    // A wheel with teeth, at c, its axis out.
    function cog(c,r,n,w,stuff,t,{hole=.2,arms=5,tooth=.10}={}){const p=[[r-tooth,-w],[r-tooth,w],[r*.80,w],[r*.80,-w]];turned(b,c,Z,[...p,p[0]].map(q=>[q[0],q[1],1]),n*2,stuff,t);for(let i=0;i<n;i++){const a=i/n*TAU;box(b,add(c,pol(r-tooth*.5,a)),pol(1,a),pol(1,a+PI/2),Z,tooth*1.25,TAU*r/n*.46,w*1.9,stuff,t,{chip:.01,seed:i+3});}
      for(let i=0;i<arms;i++){const a=i/arms*TAU;beam(b,add(c,pol(hole*.7,a)),add(c,pol(r*.84,a)),.09,w*1.5,Z,stuff,t);}turned(b,c,Z,[[hole,-w*1.2,1],[hole,w*1.6,1],[0,w*1.7,1]],14,stuff,t);}
    const studs=(l,z,r,h,stuff,t)=>{for(const q of l)dome(b,[q[0],q[1],z],Z,r,h,stuff,t);};

    // ---------- the dial: three rings of plates, dark between them ----------
    b.bone=0;
    const RINGS=[[.80,2.72],[2.72,4.38],[4.38,5.86],[5.86,6.42]],gone=(i,j)=>i===1&&j===10;/* (the plate that has fallen out: bearing -45 to -15 ..) */
    for(const [i,[r0,r1]] of RINGS.entries())for(let j=0;j<12;j++){const w=TAU/12,off=i===1?0:-w/2,a0=j*w+off,a1=a0+w;if(i===1&&(j===10||j===11)){/* its neighbours give it room: GAP */const G=R.GAP;if(j===10)plate(r0,r1,a0,G.a+TAU,0,bronze(A(.1,.9),.5),{s:77});else plate(r0,r1,G.b+TAU,a1,0,bronze(A(.1,.9),.5),{s:78});continue;}
      plate(r0,r1,a0,a1,i===3?.02:0,bronze(A(0,1),i===3?.34:A(.36,.54),.10),{nr:i===3?2:5,na:i===0?6:9,dish:i===3?.02:.035,s:i*12+j,gap:i===3?.012:.020});}
    // (Behind them: a dark ground, but for the gap.)
    for(let j=0;j<24;j++){const a0=j*TAU/24,a1=a0+TAU/24,G=R.GAP,m=(a0+a1)/2,in_=abs(((m-(G.a+G.b)/2+PI*5)%TAU)-PI)<(G.b-G.a)/2+.14;for(const [r0,r1] of in_?[[.6,G.r0],[G.r1,6.5]]:[[.6,6.5]])plate(r0,r1,a0,a1,-.050,iron(.1,.6,.3,.35),{nr:2,na:2,dish:0,dent:0,gap:-.004,stuff:S.DARK});}
    // The marks between the rings: bright bands.
    for(const r of [2.72,4.38])for(let i=0;i<60;i++){const a0=i*TAU/60,a1=a0+TAU/60;if(r===2.72&&a1*1>(R.GAP.a+TAU)&&a0<R.GAP.b+TAU||r===4.38&&a1>(R.GAP.a+TAU)&&a0<R.GAP.b+TAU)continue;const l=[0,1,2].map(k=>pol(r,a0+(a1-a0)*k/2,.012));sweep(b,l,[[-.036,0],[.036,0],[.022,.05],[-.022,.05]],Z,S.BRONZE,bronze(.8,.16,.06));}
    // His people's twelve signs: strokes, cast on. [x0, y0, x1, y1] in a field 1 x 1.
    const SIGNS=[[[-.3,-.5,-.3,.5],[.3,-.5,.3,.5],[-.3,.5,.3,.5]],[[0,-.5,0,.5],[0,.1,-.34,.45],[0,.1,.34,.45]],[[-.32,-.5,0,.5],[0,.5,.32,-.5]],[[-.3,-.5,-.3,.5],[-.3,.5,.3,0],[.3,0,-.3,-.5]],[[0,-.5,0,.5],[-.3,.2,.3,.2],[-.3,-.2,.3,-.2]],[[-.32,.5,.32,-.5],[.32,.5,-.32,-.5]],[[0,-.5,0,.5],[0,.5,.34,.15],[0,-.5,-.34,-.15]],[[-.3,-.5,-.3,.5],[-.3,0,.3,.5],[-.3,0,.3,-.5]],[[-.34,-.3,0,.5],[0,.5,.34,-.3],[-.34,-.3,.34,-.3]],[[-.3,.5,-.3,-.1],[-.3,-.1,.3,-.1],[.3,.5,.3,-.5]],[[0,-.5,0,.2],[0,.2,-.3,.5],[0,.2,.3,.5],[-.3,-.15,.3,-.15]],[[-.3,-.5,-.3,.5],[-.3,.5,.3,.2],[.3,.2,-.3,-.05]]];
    for(let h=0;h<12;h++){const a=PI/2-(h+1)*TAU/12,o=pol(5.10,a),x=pol(1,a-PI/2),y=pol(1,a),W=.86,H=1.0,at=(p,q)=>add(add(o,x,p*W),y,q*H),lost=h===6;/* (one has lost a stroke) */
      SIGNS[h].forEach(([x0,y0,x1,y1],i)=>{if(lost&&i===2)return;const p=at(x0,y0),q=at(x1,y1),d=unit(sub(q,p));sweep(b,[add(p,d,-.05),add(mul(add(p,q),.5),Z,.0),add(q,d,.05)].map(e=>add(e,Z,.015)),[[-.085,0],[.085,0],[.050,.085],[-.050,.085]],Z,S.BRONZE,bronze(A(.7,1),A(.10,.24),.05+.3*mossy(o[0],o[1])));});
      // Between two hours a lozenge with a nail.
      const c=pol(5.10,a-TAU/24);box(b,add(c,Z,.02),unit(pol(1,a-TAU/24+PI/4)),unit(pol(1,a-TAU/24+PI*.75)),Z,.17,.17,.07,S.BRONZE,bronze(.7,.2,.1),{seed:h});}
    // The minutes on the outer ring.
    for(let i=0;i<60;i++){const a=i*TAU/60,k=i%5===0;if(k)ridge(pol(5.92,a),pol(6.36,a),.055,.075,.03,.07,bronze(.9,.14,.05));else dome(b,pol(6.14,a,.03),Z,.038,.035,S.BRONZE,bronze(.8,.2,.05));}
    // The sun round its middle: rays, a long and a short one.
    for(let i=0;i<24;i++){const a=(i+.5)*TAU/24,k=i%2;ridge(pol(1.10,a),pol(k?2.42:2.02,a),.05,k?.115:.085,.02,k?.10:.08,bronze(A(.6,1),A(.14,.3),.04+.2*mossy(cos(a)*2,sin(a)*2)));}
    for(let i=0;i<24;i++){const a=i*TAU/24;if(a>R.GAP.a+TAU-.02&&a<R.GAP.b+TAU+.02)continue;ridge(pol(4.24,a),pol(3.30,a),.045,.07,.02,.055,bronze(A(.5,.9),A(.2,.36),.08));}
    for(let j=0;j<12;j++)for(const r of [2.86,4.24,4.52,5.72]){const a=j*TAU/12+(r<4.3?0:TAU/24)+.055*(r<4.3?1:1)/1;for(const s of [-1,1]){const q=(r<4.3?j*TAU/12:j*TAU/12+TAU/24)+s*.10/r*1.6;if(r<4.3&&q>R.GAP.a+TAU-.05&&q<R.GAP.b+TAU+.05)continue;dome(b,pol(r,q,.012),Z,.042,.034,S.IRON,iron(A(.2,.8),.55,.1));}}
    // ---------- the rim ----------
    turned(b,[0,0,0],Z,[[7.52,-4],[7.52,.20],[7.46,.36,1],[7.30,.46],[7.26,.55,1],[7.16,.56,1],[7.10,.50,1],[6.78,.50,1],[6.72,.56,1],[6.56,.56,1],[6.46,.44],[6.43,.20,1],[6.43,-.12]],132,S.BRONZE,bronze(.45,.46,.30),{wob:.0});
    // (Iron clamps hold it, two nails in each; one is gone.)
    for(let i=0;i<24;i++){const a=(i+.5)*TAU/24;if(i===19)continue;const t=iron(A(.1,.9),A(.45,.8),.15+.4*mossy(cos(a)*7,sin(a)*7)),c=pol(6.94,a);box(b,add(c,Z,.53),pol(1,a),pol(1,a+PI/2),Z,1.06,.30,.10,S.IRON,t,{chip:.06,seed:i+9});box(b,add(pol(7.50,a),Z,.10),pol(1,a),pol(1,a+PI/2),Z,.12,.30,.95,S.IRON,t,{chip:.06,seed:i+40});for(const r of [6.64,7.22])dome(b,pol(r,a,.58),Z,.075,.055,S.IRON,t);}
    for(let i=0;i<72;i++){const a=(i+.5)*TAU/72;if(i%3===1)continue;ridge(pol(7.06,a-.018),pol(6.82,a+.018),.06,.07,.50,.045,bronze(A(.5,1),A(.18,.36),.10));}
    // ---------- what is behind the lost plate: a dark case, its edges torn, three wheels ----------
    {const G=R.GAP,z=-1.15,t=iron(.05,.75,.2,.30),n=6;for(let i=0;i<n;i++){const a0=G.a-.03+(G.b-G.a+.06)*i/n,a1=G.a-.03+(G.b-G.a+.06)*(i+1)/n;const quad=(P,N)=>{const k=P.map(q=>v(b,q,N,[q[0],q[1],.3,S.DARK],t));f(b,k[0],k[1],k[2]);f(b,k[0],k[2],k[3]);};
        quad([pol(G.r0-.02,a0,z),pol(G.r1+.02,a0,z),pol(G.r1+.02,a1,z),pol(G.r0-.02,a1,z)],Z);quad([pol(G.r1+.02,a0,z),pol(G.r1+.02,a0,0),pol(G.r1+.02,a1,0),pol(G.r1+.02,a1,z)],pol(-1,(a0+a1)/2));quad([pol(G.r0-.02,a0,0),pol(G.r0-.02,a0,z),pol(G.r0-.02,a1,z),pol(G.r0-.02,a1,0)],pol(1,(a0+a1)/2));}
      for(const [a,s] of [[G.a-.03,1],[G.b+.03,-1]]){const N=pol(1,a+s*PI/2),P=[pol(G.r0,a,z),pol(G.r1,a,z),pol(G.r1,a,0),pol(G.r0,a,0)],k=P.map(q=>v(b,q,N,[q[0],q[1],.3,S.DARK],t));f(b,k[0],k[1],k[2]);f(b,k[0],k[2],k[3]);}
      // Shards of it still hang at its nails.
      for(const [r,a,w,h,t0] of [[2.95,G.a+.05,.34,.30,.5],[4.12,G.a+.07,.30,.42,-.4],[3.95,G.b-.05,.40,.26,.9],[3.05,G.b-.09,.24,.36,-.7]]){const c=pol(r,a,.03),y=unit(add(pol(1,a+t0),Z,.35)),x=unit(cross(y,Z)),l=[[-w/2,-h/2],[w/2,-h*.4],[w*.34,h*.1],[w*.12,h/2],[-w*.2,h*.22],[-w/2,h*.3]],n=unit(cross(x,y)),tb=bronze(rnd(),.5),q=l.map(([p,e])=>v(b,add(add(c,x,p),y,e),n[2]<0?mul(n,-1):n,[p,e,.01,S.BRONZE],tb));for(let i=1;i<q.length-1;i++)f(b,q[0],q[i],q[i+1]);}}
    // The hub, and the pin that does not turn: on it hangs the catch, in an iron frame.
    turned(b,[0,0,0],Z,[[1.06,-.05],[1.06,.12,1],[.96,.20,1],[.90,.20,1],[.84,.40],[.80,.41,1]],48,S.BRONZE,bronze(.5,.3,.1));for(let i=0;i<12;i++)dome(b,pol(.985,i*TAU/12,.14),Z,.045,.05,S.IRON,iron(.5,.6));
    turned(b,[0,0,0],Z,[[.17,1.38],[.17,O-.14,1],[.0,O-.13]],16,S.IRON,iron(.3,.35));
    {const t=iron(.35,.45,.1);box(b,[0,0,O-.135],X,Y,Z,.20,1.36,.075,S.IRON,t,{chip:.05});for(const s of [-1,1]){box(b,[0,s*.645,O-.06],X,Y,Z,.18,.10,.21,S.IRON,t,{chip:.05,seed:4+s});dome(b,[0,s*.70,O-.02],mul(Y,s),.07,.07,S.BRONZE,bronze(.8,.12));}box(b,[0,0,O-.125],X,Y,Z,.42,.42,.06,S.IRON,t,{chip:.06,seed:8});studs([[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]],O-.095,.030,.025,S.IRON,t);}
    // ---------- the bell's beam: old timber out of the rock, a stay, iron ----------
    {const B=R.BEAM,t=oak(.4,.55);beam(b,[0,B.y,-3],[0,B.y,B.z],B.w*2,B.h*2,Y,S.WOOD,t);beam(b,[1.55,B.y-1.25,-.6],[.12,B.y-.16,1.20],.20,.22,Z,S.WOOD,oak(.6,.4));beam(b,[1.9,B.y-.95,-.3],[1.0,B.y-1.05,.62],.16,.16,Z,S.WOOD,oak(.6,.4));for(const z of [.75,1.86])for(const s of [-1,1])box(b,[s*(B.w+.02),B.y,z],Y,Z,X,.5,.13,.05,S.IRON,iron(rnd(),.7),{chip:.06});box(b,[0,B.y-B.h-.02,1.86],X,Z,Y,.5,.13,.05,S.IRON,iron(rnd(),.7));
      for(const s of [-1,1]){tube([[s*.16,B.y-B.h-.32,1.32],[s*.16,B.y-B.h,1.32]],.035,S.IRON,iron(.4,.6));}
      box(b,[.66,B.y-B.h-.02,1.32],X,Y,Z,1.10,.09,.11,S.IRON,iron(.4,.6),{chip:.05,seed:5});// (its hammer hangs there)
    }
    // ---------- the roots over its rim, thick and thin, one through the other ----------
    const M=R.MAT,twigs=[];
    for(let i=0;i<34;i++){const thick=i<7?A(.115,.175):i<18?A(.065,.10):A(.028,.05),n=20,l=[];let a=A(M.a+.03,M.b-.03),r=A(8.5,9.6),w=A(-.5,.5),h=i<7?A(.50,.60):A(.56,.72);const end=i<18?A(M.r0+.05,M.r0+.5):A(M.r0-.6,M.r0+.6),s=i*7.1;
      for(let k=0;k<n;k++){const u=k/(n-1),q=r+(end-r)*u,turn=a+w*.34*u+.13*sin(u*7+s)*(1-.3*u)+.05*sin(u*17+s*2),over=q>6.3?1:max(0,1-(6.3-q)/.75);l.push(pol(q,max(M.a-.12,min(M.b+.12,turn)),(h-.12*(1-over)*0)*(q>7.7?max(-.4,1-(q-7.7)*.9):1)*(.35+.65*over)+.05*sin(u*11+s)-(i<18?thick*.35:0)));}
      tube(l,u=>thick*(1.15-.75*u)*(1+.12*sin(u*31+s)),S.WOOD,[A(0,.5),A(.55,.95),.30,A(.35,.75)],i<18?9:6);if(i>=7)twigs.push(l);}
    // Long thin ones that hang down over the dial.
    for(let i=0;i<13;i++){const a=A(M.a-.10,M.b+.32),r=A(6.3,6.9),o=pol(r,a,.62),L=A(.9,3.0),l=[];for(let k=0;k<12;k++){const u=k/11;l.push([o[0]+.14*sin(u*5+i)+.25*u*(i%2?1:-1)*.6,o[1]-L*u,k<2?.60-.2*k:max(.07,.36-.4*u)+.03*sin(u*9+i)]);}tube(l,u=>.030*(1.1-.8*u),S.WOOD,[A(.1,.5),.9,.3,.6],5);twigs.push(l);}

    // ---------- the long hand ----------
    b.bone=1;const L=R.LONG,z=L.z,T=L.t;
    turned(b,[0,0,0],Z,[[.80,z-T-.02],[.86,z-T+.04],[.86,z+T-.06,1],[.80,z+T+.02,1],[.64,z+T+.02,1],[.60,z+T-.05,1],[.40,z+T-.05,1],[.36,z+T+.05,1],[.20,z+T+.06,1]],44,S.BRONZE,bronze(.6,.28,.04));studs(Array.from({length:8},(_,i)=>pol(.72,i*TAU/8)),z+T+.02,.045,.04,S.IRON,iron(.5,.5));
    // The crown wheel of the catch: teeth that look out, slanting.
    turned(b,[0,0,0],Z,[[.56,z+T-.06],[.56,z+T-.02,1],[.42,z+T-.02,1],[.42,z+T-.06]],36,S.BRONZE,bronze(.9,.12,.0));for(let i=0;i<12;i++){const a=i*TAU/12;box(b,pol(.49,a,z+T-.04),pol(1,a),unit(add(pol(1,a+PI/2),Z,-.4)),unit(add(Z,pol(1,a+PI/2),.4)),.075,.09,.20,S.BRONZE,bronze(.95,.08,0),{chip:.02,seed:i});}
    // Bronze socket, then oak.
    shape([[.70,-.41],[1.5,-.39],[2.0,-.45],[2.42,-.38],[2.66,-.10],[2.66,.10],[2.42,.38],[2.0,.45],[1.5,.39],[.70,.41]],z-T+.02,z+T+.03,S.BRONZE,bronze(.55,.30,.05),{crown:.03});ridge([.95,0],[2.45,0],.05,.10,z+T+.03,.06,bronze(.95,.1,.02));for(const s of [-1,1])for(const x of [1.15,1.72,2.25])dome(b,[x,s*.26,z+T+.035],Z,.05,.045,S.IRON,iron(rnd(),.5));
    for(const [s,id] of [[-1,.3],[1,.62]])beam(b,[2.35,s*.165,z],[5.12,s*.165,z],.29,T*2-.02,Z,S.WOOD,oak(id,.25));beam(b,[2.3,0,z-.03],[5.15,0,z-.03],.10,T*2-.10,Z,S.WOOD,oak(.05,.3,.6));
    // Bars for the feet and the hands, of iron, through the oak.
    for(const x of [2.95,3.52,4.09,4.66]){tube([[x,-.47,z+.05],[x,.47,z+.05]],.034,S.IRON,iron(rnd(),.55));for(const s of [-1,1])dome(b,[x,s*.47,z+.05],mul(Y,s),.050,.03,S.IRON,iron(rnd(),.5));}
    bound(2.72,2.90,.315,T,z);bound(3.70,3.92,.315,T,z);bound(4.78,4.98,.315,T,z);
    // Its end: a leaf as a spear has it: planks, bronze round it, a small sun on it.
    {const l=[[4.95,-.30],[5.06,-.56],[5.24,-.60],[5.50,-.47],[5.78,-.26],[6.06,0],[5.78,.26],[5.50,.47],[5.24,.60],[5.06,.56],[4.95,.30]];shape(l.map(([x,y])=>[x,y*.93]),z-T+.03,z+T-.01,S.WOOD,oak(.75,.2),{crown:.05,mid:[5.35,0]});sweep(b,[...l,l[0]].map(([x,y])=>[x,y,z]),[[-.055,-T-.01],[.055,-T-.01],[.055,T+.02],[.02,T+.05],[-.02,T+.05],[-.055,T+.02]],Z,S.BRONZE,bronze(.8,.2,.03));
      turned(b,[5.33,0,z+T+.02],Z,[[.24,0],[.24,.05,1],[.17,.06,1],[.17,.0]],24,S.BRONZE,bronze(1,.05,0));dome(b,[5.33,0,z+T+.03],Z,.085,.07,S.BRONZE,bronze(1,.05,0),10);for(let i=0;i<8;i++){const a=i*TAU/8;const c=[5.33,0];ridge([c[0]+.26*cos(a),.26*sin(a)],[c[0]+.40*cos(a),.40*sin(a)],.02,.035,z+T+.02,.035,bronze(1,.05,0));}}
    // Its other end: a moon of bronze.
    beam(b,[-.6,0,z],[-1.45,0,z],.46,T*2-.06,Z,S.BRONZE,bronze(.45,.34,.05));{const l=[];for(let i=0;i<=14;i++){const a=PI*.52+(PI*.96)*i/14;l.push([-1.62+.62*cos(a),.62*sin(a)*1.0]);}for(let i=14;i>=0;i--){const a=PI*.52+(PI*.96)*i/14;l.push([-1.44+.40*cos(a),.44*sin(a)]);}for(let i=0;i<l.length;i++)0;const n=15;for(let i=0;i<n-1;i++){const p=[l[i],l[i+1],l[2*n-2-i],l[2*n-1-i]];shape([p[0],p[1],p[2],p[3]].reverse().map(q=>q),z-T+.03,z+T,S.BRONZE,bronze(.6,.22,.03),{bev:.012});}}
    // ---------- the short hand ----------
    b.bone=2;{const H=R.SHORT,z=H.z,T=H.t;turned(b,[0,0,0],Z,[[.90,z-T],[.93,z-T+.04],[.93,z+T-.05,1],[.84,z+T+.03,1],[.5,z+T+.03]],40,S.BRONZE,bronze(.35,.36,.05));
      shape([[.8,-.30],[1.4,-.25],[1.75,-.33],[2.0,-.24],[2.0,.24],[1.75,.33],[1.4,.25],[.8,.30]],z-T+.01,z+T+.02,S.BRONZE,bronze(.4,.34,.05),{crown:.025});beam(b,[1.9,0,z],[3.02,0,z],.44,T*2-.02,Z,S.WOOD,oak(.5,.25));for(const x of [2.28,2.70])tube([[x,-.34,z+.03],[x,.34,z+.03]],.028,S.IRON,iron(rnd(),.55));bound(2.40,2.56,.225,T,z);
      // A sun at its end.
      turned(b,[3.36,0,z],Z,[[.33,-T],[.33,T,1],[.20,T+.02,1],[.20,-T]],28,S.BRONZE,bronze(.95,.10,.02));turned(b,[3.36,0,z-.05],Z,[[.21,T-.02],[0,T]],16,S.WOOD,oak(.6,.2));for(let i=0;i<12;i++){const a=i*TAU/12;if(abs(a-PI)<.3)continue;box(b,[3.36+.375*cos(a),.375*sin(a),z],pol(1,a),pol(1,a+PI/2),Z,.13,.10,T*1.6,S.BRONZE,bronze(.9,.14,.02),{seed:i,chip:.02});}
      beam(b,[-.7,0,z],[-1.12,0,z],.36,T*2-.04,Z,S.BRONZE,bronze(.4,.34,.05));turned(b,[-1.22,0,z],Z,[[.27,-T],[.27,T,1],[.13,T+.02,1],[.13,-T]],22,S.BRONZE,bronze(.6,.22,.02));}
    // ---------- the catch: it turns round its upright rod (x = 0, z = ROD: its own metres begin there) ----------
    b.bone=3;tube([[0,-.70,0],[0,.70,0]],.042,S.IRON,iron(.5,.12,0),10);for(const s of [-1,1])box(b,[s*.02,s*.49,-.10],X,Y,Z,.06,.10,.17,S.BRONZE,bronze(1,.04,0),{chip:.02});
    // Its bar with two weights: it swings as it is struck.
    beam(b,[-.62,.30,.0],[.62,.30,.0],.075,.055,Y,S.BRONZE,bronze(.9,.06,0));for(const s of [-1,1]){for(let i=0;i<4;i++)box(b,[s*(.30+i*.085),.335,0],X,Y,Z,.022,.03,.06,S.BRONZE,bronze(.9,.06,0),{chip:.01});turned(b,[s*.56,.27,0],[0,-1,0],[[.02,-.02],[.045,.03],[.10,.07],[.105,.25,1],[.06,.28,1],[0,.28]],14,S.IRON,iron(.2,.3,0));}
    // The catch itself: a boss of brass, as on a shield: bright, since it is all that has ever moved.
    turned(b,[0,0,.06],Z,[[.27,-.12],[.31,-.06],[.31,-.01,1],[.265,.02,1],[.255,.02],[.235,.10],[.18,.175],[.10,.215],[.085,.215,1],[.075,.26],[.045,.29],[0,.30]],32,S.BRONZE,[1,1,.0,0]);turned(b,[0,0,.02],[0,0,-1],[[.27,.08],[0,.12]],20,S.BRONZE,bronze(.8,.1,0));for(let i=0;i<10;i++)dome(b,pol(.288,i*TAU/10,.05),Z,.020,.018,S.BRONZE,[1,1,0,0]);
    // ---------- the bell (from its hook down) and its hammer ----------
    b.bone=4;{const B=R.BELL,h=B.y1-B.y0;turned(b,[0,0,0],[0,-1,0],[[0,.0],[.20,.02],[.34,.08],[.42,.18],[.455,.36],[.50,.62],[.58,.88],[.68,1.05],[.76,h,1],[.70,h+.01,1],[.62,1.05],[.52,.86],[.44,.62],[.40,.36],[.30,.2],[0,.16]],40,S.BRONZE,bronze(.7,.30,.05));for(const y of [.34,.92])turned(b,[0,-y,0],[0,-1,0],[[y<.5?.45:.595,-.03],[y<.5?.475:.625,0],[y<.5?.46:.62,.03]],40,S.BRONZE,bronze(1,.08,0));for(let i=0;i<8;i++){const a=i*TAU/8;ridge0([.485*cos(a),-.50,.485*sin(a)],[.555*cos(a),-.84,.555*sin(a)],a);}
      tube([[-.10,.02,0],[-.10,.13,0],[0,.18,0],[.10,.13,0],[.10,.02,0]],.035,S.BRONZE,bronze(.6,.3));}
    function ridge0(p,q,a){const n=[cos(a),0,sin(a)];beam(b,add(p,n,.012),add(q,n,.012),.045,.03,n,S.BRONZE,bronze(1,.1,0));}
    b.bone=5;tube([[0,0,0],[0,-1.30,0]],.032,S.IRON,iron(.4,.5));box(b,[-.04,-1.33,0],X,Y,Z,.36,.19,.19,S.IRON,iron(.2,.4),{chip:.07});tube([[0,.0,-.16],[0,.0,.16]],.055,S.IRON,iron(.5,.6));
    // ---------- the wheels ----------
    const G=R.GAP,g=(G.a+G.b)/2,WHEELS=[{at:pol(3.35,g-.10,-.62),r:.86,n:22,k:-1.6},{at:pol(4.18,g+.24,-.80),r:.62,n:16,k:2.2},{at:pol(2.66,g+.30,-.86),r:.56,n:14,k:2.5}];
    WHEELS.forEach((q,i)=>{b.bone=6+i;cog([0,0,0],q.r,q.n,.075,i===1?S.IRON:S.BRONZE,i===1?iron(.4,.4,0,.8):bronze(.8,.16,0,.8));});
    b.bone=0;for(const q of WHEELS)tube([[q.at[0],q.at[1],-1.2],[q.at[0],q.at[1],q.at[2]+.22]],.07,S.IRON,iron(.4,.4,0,.7),9);
    return made={b,BONES:6+WHEELS.length,WHEELS,twigs,triangles:b.I.length/3};
  }
  return {build};
})();
// Where leaves grow: [x, y, z, the way they look (3), turned, size, dice]: over the roots, along what hangs down, out of the rim's joints, a few alone on the dial.
function clockLeaves(){
  const R=clockRules,M=R.MAT,{sin,cos,PI,hypot,min,max,atan2,sqrt}=Math,F=clockForms.build(),l=[];let seed=77123;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  const put=(x,y,z,n,s)=>{const q=hypot(...n);l.push([x,y,z,n[0]/q,n[1]/q,n[2]/q,A(-.9,.9),s,rnd()]);};
  // (In heaps, not evenly: between them one sees the roots, and there a pick goes in.)
  for(let i=0;i<30;i++){const a=A(M.a-.10,M.b+.16),r=A(M.r0,8.9),w=A(.18,.55),n=12+rnd()*30|0;for(let k=0;k<n;k++){const u=A(0,2*PI),q=w*sqrt(rnd()),x=r*cos(a)+q*cos(u),y=r*sin(a)+q*sin(u)*.9;put(x,y,.60+.32*sqrt(max(0,1-(q/w)**2))+A(-.06,.05),[cos(u)*q/w*.8+A(-.35,.35),.55+A(-.35,.35),1],A(.075,.15));}}
  for(const t of F.twigs)for(let k=1;k<t.length;k++){const n=rnd()<.8?2+rnd()*3|0:0;for(let i=0;i<n;i++){const u=rnd(),q=[0,1,2].map(j=>t[k-1][j]*(1-u)+t[k][j]*u);put(q[0]+A(-.09,.09),q[1]+A(-.07,.05),q[2]+A(.02,.10),[A(-.7,.7),A(-.1,.9),1],A(.055,.115));}}
  for(let i=0;i<46;i++){const a=PI*.5+A(-.9,1.9)*(rnd()<.8?1:1.6),r=A(6.45,7.5),n=2+rnd()*7|0;for(let k=0;k<n;k++)put(r*cos(a)+A(-.12,.12),r*sin(a)+A(-.12,.12),.57+A(0,.07),[A(-.5,.5),A(.1,.9),1],A(.05,.10));}
  for(let i=0;i<150;i++){const z=A(-1,2.15),s=rnd()<.6?A(-.24,.24):(rnd()<.5?-.25:.25);put(s,R.BEAM.y+R.BEAM.h+A(-.05,.06)-(Math.abs(s)>.24?A(0,.4):0),z,[s*2,1,A(.1,.9)],A(.05,.11));}
  // (Shuffled: fewer of them are fewer everywhere.)
  for(let i=l.length-1;i>0;i--){const j=rnd()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]];}return l;
}
// One of them in the picture. c: his-clock.js: hang().
function clockLook(scene,level,c){
  const {sin,cos,min,max,abs,PI,exp}=Math,R=clockRules,F=clockForms.build(),kit=clockLook.kit||(clockLook.kit=oldKit.skin({bones:F.BONES,ropes:1,name:'his clock'})),geo=clockLook.geo||(clockLook.geo=kit.geometry(F.b)),own=kit.uniforms(),H=kit.hang(scene,level,geo,own),B=own.bones.value,M=new THREE.Matrix4(),Q=new THREE.Matrix4();
  // ---------- the leaves ----------
  const L=levelLight(level),all=clockLook.leaves||(clockLook.leaves=clockLeaves()),n=Math.round(all.length*min(1,c.n.grown/.8)),g=new THREE.InstancedBufferGeometry();
  {// An ivy leaf: five points, folded along its middle; x across, y along.
    const P=[[0,0,0],[.30,-.10,.05],[.52,.22,.10],[.30,.34,.05],[.40,.68,.08],[.16,.70,.03],[0,1.05,-.04],[-.16,.70,.03],[-.40,.68,.08],[-.30,.34,.05],[-.52,.22,.10],[-.30,-.10,.05],[0,.42,-.02]],I=[];for(let i=0;i<12;i++)I.push(12,i,(i+1)%12);
    g.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));g.setIndex(I);const at=new Float32Array(n*4),to=new Float32Array(n*4),dice=new Float32Array(n);for(let i=0;i<n;i++){const q=all[i];at.set([q[0],q[1],q[2],q[7]],i*4);to.set([q[3],q[4],q[5],q[6]],i*4);dice[i]=q[8];}
    g.setAttribute('at',new THREE.InstancedBufferAttribute(at,4));g.setAttribute('to',new THREE.InstancedBufferAttribute(to,4));g.setAttribute('dice',new THREE.InstancedBufferAttribute(dice,1));g.instanceCount=n;}
  const wind={value:new THREE.Vector4(0,0,0,0)},U={...L.U,wind},PLACE=`attribute vec4 at,to;attribute float dice;uniform vec4 wind;varying vec3 vP,vN,vL;varying float vD;
    void main(){vec3 n=normalize(to.xyz),d=vec3(sin(to.w),-cos(to.w),0.),y=normalize(d-n*dot(d,n)),x=cross(y,n);float a=wind.x*(1.7+dice)+dice*40.,s=(.16+.55*wind.y)*(.5+.5*dice);y=normalize(y+n*s*(sin(a)+.4*sin(a*2.3+1.))+x*s*.7*sin(a*.8+2.));n=normalize(cross(x,y));x=cross(y,n);
      vec3 q=position*at.w*1.35;vL=position;vD=dice;vec4 p=modelMatrix*vec4(at.xyz+x*q.x+y*q.y+n*q.z,1.);vP=p.xyz;vN=normalize(mat3(modelMatrix)*(n+x*position.x*.6));gl_Position=projectionMatrix*viewMatrix*p;}`;
  const mat=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:PLACE,fragmentShader:L.glsl+`varying vec3 vP,vN,vL;varying float vD;
    void main(){vec3 v=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,v)<0.)N=-N;float rib=min(abs(vL.x),min(abs(vL.y-.36-abs(vL.x)*.55),abs(vL.y-.12-abs(vL.x)*.2))),e=1.-smoothstep(.0,.035,rib);
      vec3 a=mix(vec3(.030,.062,.016),vec3(.085,.135,.030),fract(vD*7.3));a=mix(a,vec3(.21,.17,.035),step(.88,vD)*.8);a=mix(a,vec3(.15,.060,.022),step(.955,vD));a=mix(a,a*1.9+.015,e*.55);a*=.75+.5*smoothstep(-.1,.9,vL.y);
      gl_FragColor=vec4(lit(vP,N,v,a*1.25,.55,.85),1.);}`});
  const leaves=new THREE.Mesh(g,mat);leaves.frustumCulled=false;leaves.matrixAutoUpdate=false;leaves.visible=false;leaves.name='his clock: leaves';scene.add(leaves);if(L.cast)L.cast(leaves,PLACE,U,leaves);
  let t=0,shock=0;const Z=(m,a)=>m.makeRotationZ(a);
  return {H,own,leaves,
    jolt(k){shock=max(shock,k);},
    view(dt,A,camera){
      H.put(A);leaves.visible=!!A&&n>0;if(!A)return;t+=dt*(1+shock*5);shock*=exp(-dt*3.2);wind.value.set(t%2000,shock,0,0);if(L.step)L.step(camera);leaves.matrix.copy(A);leaves.matrixWorldNeedsUpdate=true;
      const C=c.C;Z(B[1],C.long);Z(B[2],C.short);B[3].makeTranslation(0,0,R.ROD).multiply(M.makeRotationY(C.verge*.6)).multiply(Q.makeRotationX(-.10*Math.max(0,C.kick)));C.kick*=exp(-dt*9);
      B[4].makeTranslation(0,R.BELL.y1,R.BELL.z).multiply(Z(M,C.bell));
      const u=C.ham>0?1-C.ham/.34:1,rest=.10,up=1.05,hit=-.03,a=C.ham>0?(u<.72?rest+(up-rest)*(u/.72)*(2-u/.72):up+(hit-up)*((u-.72)/.28)**2):C.since<1.4?rest+(hit-rest)*exp(-C.since*7)+.16*exp(-C.since*3)*sin(C.since*9)*min(1,C.since*5):rest;
      // (The bell swings back against it and pushes it aside.)
      const push=C.ham>0?-9:hit+C.bell*.86;
      B[5].makeTranslation(1.06,R.BEAM.y-R.BEAM.h-.06,R.BELL.z).multiply(Z(M,max(a,push)));
      F.WHEELS.forEach((q,i)=>B[6+i].makeTranslation(...q.at).multiply(Z(M,C.turned*q.k)));
    },
    gone(){H.put(null);leaves.visible=false;},free(){scene.remove(H.mesh);scene.remove(leaves);g.dispose();mat.dispose();}};
}
if(typeof module!=='undefined')module.exports={clockForms,clockLeaves,clockLook};
