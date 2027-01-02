'use strict';
// THE KIT FOR HIS PARTS (?level=part-NAME; CONTRACT.md): partRooms.NAME is a mechanism (src/parts/NAME.js), the kit does the rest.
// partShape(room, say): its forms as numbers: metres to the nearest, whose it is, whether a pick holds; steps the mechanism, STEP s at a time, and says where a place in a body goes meanwhile. partRock(room): the wall behind it, its ledges and holes. Pure (runs in Node).
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const partForms=(()=>{
  const {min,max,abs,hypot,atan2,round,cos,sin,PI,sqrt}=Math;
  // What holds, unless the form says it itself; and the number of its look (kit-looks.js).
  const HOLDS={rust:true,wood:true,rope:true,moss:true,stone:true,leather:true,plate:false,steel:false,gold:false,lamp:false,hawser:true/* PENDULUM */,cloth:false/* CAROUSEL */},LOOK={rust:0,plate:1,wood:2,steel:3,gold:4,rope:5,lamp:6,moss:7,leather:8,stone:9,hawser:12,cloth:11};
  // Round the x axis, or along it: e: metres to the outline, w: metres past the end.
  const thick=(e,w)=>e>0||w>0?hypot(max(e,0),max(w,0)):max(e,w);
  function seg(x,y,ax,ay,bx,by){const u=bx-ax,v=by-ay,k=max(0,min(1,((x-ax)*u+(y-ay)*v)/(u*u+v*v||1)));return hypot(x-ax-u*k,y-ay-v*k);}
  // Of each: d(x,y,z): metres in its own frame, reach: how far it goes from there, size: its three measures.
  const MAKE={
    box([w,h,d],f){const a=w/2,b=h/2,c=d/2,r=f.round??min(.05,.3*min(a,b,c));return {d(x,y,z){const u=abs(x)-a+r,v=abs(y)-b+r,q=abs(z)-c+r;return hypot(max(u,0),max(v,0),max(q,0))+min(0,max(u,v,q))-r;},reach:hypot(a,b,c),size:[w,h,d]};},
    rod([r,l]){return {d:(x,y,z)=>thick(hypot(y,z)-r,abs(x)-l/2),reach:hypot(r,l/2),size:[l,2*r,2*r]};},
    ring([i,o,t]){const m=(i+o)/2,h=(o-i)/2;return {d:(x,y,z)=>thick(abs(hypot(y,z)-m)-h,abs(x)-t/2),reach:hypot(o,t/2),size:[t,o-i,2*o]};},
    // The first tooth points up (y), the next ones towards z. wide: [half at the root, half at the tip] of a tooth (m); inner: how wide it is open in the middle.
    cog([root,tip,t,n,inner],f){
      const S=2*PI/n,[a,b]=f.wide||[.27*S*root,.15*S*tip],hole=inner||0,l=hypot(tip-root,a-b),nx=(a-b)/l,ny=(tip-root)/l;
      return {wide:[a,b],d(x,y,z){const r=hypot(y,z),g=atan2(z,y),k=g-S*round(g/S),u=r*cos(k),v=abs(r*sin(k)),side=(u-root)*nx+(v-a)*ny,top=u-tip;
        let e=r-root;if(r>root*.9){const q=side>0||top>0?min(seg(u,v,root,a,tip,b),v<b?abs(top):9):max(side,top);e=min(e,side>0||top>0?q:max(q,root*.9-u));}if(hole)e=max(e,hole-r);return thick(e,abs(x)-t/2);},reach:hypot(tip,t/2),size:[t,tip-hole,2*tip]};
    },
    // bend: how far it is bent round the upright (rad): its middle stays, its two ends go back (-z); less than 0: forward.
    plate([w,h,d],f){
      const B=f.bend||0;if(abs(B)<.01)return MAKE.box([w,h,d],f);const s=B<0?-1:1,Q=abs(B)/2,R=w/abs(B),r=min(.04,.3*min(h,d));
      return {R,d(x,y,z){z*=s;x=abs(x);const c=z+R,g=atan2(x,c),v=abs(y)-h/2+r;let u,q;if(g<=Q){u=-1;q=hypot(x,c)-R;}else{const C=cos(Q),S=sin(Q);u=x*C-c*S;q=x*S+c*C-R;}u=u<0?-1:u+r;q=abs(q)-d/2+r;return hypot(max(u,0),max(v,0),max(q,0))+min(0,max(v,q,u))-r;},reach:hypot(w/2,h/2,d)+abs(R*(1-cos(min(PI,Q)))),size:[w,h,d]};
    },
    // A turned shell: its outline [[along x, how wide], ..], as thick as `thick` (a bell, a bucket, a pipe).
    turned(l,f){const t=(f.thick||.1)/2;return {d(x,y,z){const r=hypot(y,z);let e=1e9;for(let i=1;i<l.length;i++)e=min(e,seg(x,r,l[i-1][0],l[i-1][1],l[i][0],l[i][1]));return e-t;},reach:max(...l.map(q=>hypot(...q)))+t,size:[9,9,9]};},
    // A net of old ropes that lies flat, w (x) and d (z) wide: for the hands and the feet a thin mat.
    net([w,d],f){const q=MAKE.box([w,.09,d],{round:.04});return {...q,size:[w,.09,d]};},
    // One's own: d(x,y,z) as here, reach, size; skin(): its triangles (kit-art.js).
    own(q){return {d:q.d,reach:q.reach,size:q.size};},
    lamp(r){return {d:(x,y,z)=>hypot(x,y,z)-r,reach:r,size:[2*r,2*r,2*r]};},
  };
  const euler=([a,b,c])=>{const A=cos(a),B=sin(a),C=cos(b),D=sin(b),E=cos(c),F=sin(c);return [C*E,-C*F,D, A*F+B*E*D,A*E-B*F*D,-B*C, B*F-A*E*D,B*E+A*F*D,A*C];};// (rows; as THREE.Euler 'XYZ')
  function form(f){
    const what=Object.keys(MAKE).find(k=>f[k]);if(!what&&!f.rope)throw new Error('no such form: '+JSON.stringify(f));
    const kind=what==='lamp'?'lamp':f.kind||(f.rope||what==='net'?'rope':'rust');if(!(kind in LOOK))throw new Error('no such kind: '+kind);
    const q=what?MAKE[what](f[what],f):{reach:0,size:[9,0,0]},s=[...q.size].sort((a,b)=>a-b);
    // repeat [n, dx, dy, dz]: n of them, each so much further: c, reach: the middle of the row and how far it goes from there.
    const at=f.at||[0,0,0],e=f.repeat,n=e?e[0]:1,D=e?e.slice(1):[0,0,0],l=hypot(...D),own=q.reach;if(e)q.reach+=l*(n-1)/2;
    // thin: one can close one's hand round it: a pick holds from every side, also from below.
    return {...q,what:what||'rope',src:f,kind,look:LOOK[kind],hold:f.hold??HOLDS[kind],at,n,D,own,L2:l*l,c:at.map((v,i)=>v+D[i]*(n-1)/2),slip:f.slip||0,links:f.links||0,tone:max(.1,min(1.9,f.tone??1)),m:euler(f.turn||[0,0,0]),r:f.r||.06,rope:f.rope||'',ghost:!!f.ghost,edge:f.edge??!f.rope,solid:f.solid??(!f.rope||(f.r||.06)>=.25),seen:f.seen!==false,thin:!!f.rope||(f.thin??(s[1]<=.5&&what!=='turned'))};
  }
  return {HOLDS,LOOK,MAKE,form,euler};
})();

function partShape(room,say=()=>{}){
  const {min,max,abs,hypot,sqrt,cos,sin}=Math,STEP=1/120,FAST=2;
  // b: the bodies as the mechanism sets them; rope: points [x,y,z] of each rope, in the room's metres (not the body's); run: how far a rope has run through, from its first point to its last (m).
  const M={t:0,b:{},rope:{},run:{},any:{},push:null,walk:null,say,loose(){},knock(){},slack(){},toss(){},shake(){},dust(){},home(){}},B=[],by={},ROPES=[];
  for(const q of room.bodies||[]){
    const forms=q.forms.map(partForms.form),solid=forms.filter(f=>!f.rope&&!f.ghost),b={id:q.id,i:B.length,drag:q.drag!==false,soft:q.soft||0/* CAROUSEL: so slowly the view takes up its turning (s) */,tows:!!q.tows/* PENDULUM */,forms,solid,reach:max(0,...solid.map(f=>hypot(...f.c)+f.reach)),T:[0,0,0],m:[1,0,0,0,1,0,0,0,1],T0:[0,0,0],m0:[1,0,0,0,1,0,0,0,1],p1:[0,0,0],q1:[0,0,0,1],p2:[0,0,0],q2:[0,0,0,1],gone:false,off:0,jumped:false,spin:0};
    if(by[q.id])throw new Error('two bodies are called '+q.id);B.push(b);by[q.id]=b;
    for(const f of forms)if(f.rope)ROPES.push({f,b,name:f.rope,r:f.r,P1:[],P2:[],P:[],P0:[],run1:0,run2:0,run:0,run0:0,mid:[0,0,0],reach:-1,i:0,k:0});
  }
  // ---------- where they are ----------
  const S={lost:0,why:'',near:0,body:null,form:null,rope:null};
  function read(first){
    for(const b of B){
      const q=M.b[b.id];if(!q){b.gone=true;continue;}const p=[q.x||0,q.y||0,q.z||0];let u;
      if(q.q)u=[...q.q];else{const [x,y,z]=q.turn||[1,0,0],l=hypot(x,y,z)||1,a=(q.a||0)/2,s=sin(a)/l;u=[x*s,y*s,z*s,cos(a)];}
      if(![q.x??0,q.y??0,q.z??0,q.a??0,...p,...u].every(Number.isFinite)){S.lost++;S.why=S.why||'a number of '+b.id+' is lost';continue;}
      b.gone=!!q.gone;b.p1=b.p2;b.q1=b.q2;b.p2=p;b.q2=u;if(first||q.jump||hypot(p[0]-b.p1[0],p[1]-b.p1[1],p[2]-b.p1[2])>FAST){b.p1=p;b.q1=u;b.jumped=true;q.jump=false;}
    }
    for(const r of ROPES){const l=M.rope[r.name],ok=l&&l.length>1&&l.every(q=>Number.isFinite(q[0]+q[1]+q[2]));if(l&&!ok&&l.length>1){S.lost++;S.why=S.why||'a number of the rope '+r.name+' is lost';}r.P1=first?[]:r.P2;r.P2=ok?l.map(q=>[q[0],q[1],q[2]]):[];r.run1=r.run2;r.run2=M.run[r.name]||0;if(first)r.run1=r.run2;}
  }
  // Between two steps: k of the way.
  function place(k){
    for(const b of B){
      b.T0=b.T;b.m0=b.m;const p=b.p1,q=b.p2,a=b.q1,c=b.q2,s=a[0]*c[0]+a[1]*c[1]+a[2]*c[2]+a[3]*c[3]<0?-1:1;b.T=[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k];
      let x=a[0]+(s*c[0]-a[0])*k,y=a[1]+(s*c[1]-a[1])*k,z=a[2]+(s*c[2]-a[2])*k,w=a[3]+(s*c[3]-a[3])*k;const l=1/(hypot(x,y,z,w)||1);x*=l;y*=l;z*=l;w*=l;
      b.m=[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)];
      if(b.jumped){b.T0=b.T;b.m0=b.m;}
      // How far it has turned round the upright (rad), for who looks out from it.
      const m=b.m,n=b.m0;b.spin=((m[0]*n[6]+m[1]*n[7]+m[2]*n[8])-(m[6]*n[0]+m[7]*n[1]+m[8]*n[2]))/2;
    }
    for(const r of ROPES){r.P0=r.P;r.run0=r.run;r.run=r.run1+(r.run2-r.run1)*k;const a=r.P1,c=r.P2;r.P=a.length===c.length?c.map((q,i)=>[a[i][0]+(q[0]-a[i][0])*k,a[i][1]+(q[1]-a[i][1])*k,a[i][2]+(q[2]-a[i][2])*k]):c;if(r.P0.length<2)r.P0=r.P;
      if(r.P.length<2){r.reach=-1;continue;}let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(const [x,y,z] of r.P){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}r.lo=[x0,y0,z0];r.hi=[x1,y1,z1];r.reach=r.r;}
    if(N.on)gather();
  }
  let rest=0;
  // dt goes by; you: what the player does to it. (At 30 or 240 pictures a second the mechanism takes the same steps.)
  function advance(dt,you){
    for(const b of B){b.jumped=false;if(b.off>0)b.off-=dt;}rest+=dt;while(rest>=STEP-1e-9){rest-=STEP;M.t+=STEP;if(room.step)room.step(M,STEP,you);read();if(you.used)you.used();}place(max(0,min(1,rest/STEP)));
  }
  // The mechanism has set its places anew (back): there they are, nobody goes along.
  function again(){read(true);place(1);place(1);for(const b of B){b.jumped=true;b.off=0;}}
  function start(){M.t=0;M.b={};M.rope={};M.run={};M.any={};M.push=null;rest=0;S.lost=0;S.why='';if(room.start)room.start(M);read(true);place(1);place(1);for(const b of B)b.jumped=true;}

  // ---------- how far to them ----------
  const toRope=(r,P,x,y,z)=>{let d=1e18,at=0,k0=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],l=u*u+v*v+w*w,k=l?max(0,min(1,((x-a[0])*u+(y-a[1])*v+(z-a[2])*w)/l)):0,e=x-a[0]-u*k,f=y-a[1]-v*k,g=z-a[2]-w*k,q=e*e+f*f+g*g;if(q<d){d=q;at=i-1;k0=k;}}r.i=at;r.k=k0;return sqrt(d)-r.r;};
  // What is near him: by far the most questions are about places within ROUND of his middle: then only these forms count, and nothing is told to be farther than CAP.
  const ROUND=3.6,CAP=1.2,N={x:0,y:0,z:0,on:false,l:[]};
  function focus(x,y,z){N.x=x;N.y=y;N.z=z;gather();}
  function gather(){
    const l=N.l,far=ROUND+CAP,{x,y,z}=N;let n=0;N.on=true;const next=()=>l[n]||(l[n]={});
    for(const b of B){
      if(b.gone||b.off>0||!b.solid.length)continue;const T=b.T,m=b.m,e=x-T[0],f=y-T[1],g=z-T[2],o=far+b.reach;if(e*e+f*f+g*g>o*o)continue;
      for(const q of b.solid){const k=q.m;for(let i=0;i<q.n;i++){
        const u=q.at[0]+i*q.D[0],v=q.at[1]+i*q.D[1],w=q.at[2]+i*q.D[2],X=T[0]+m[0]*u+m[1]*v+m[2]*w,Y=T[1]+m[3]*u+m[4]*v+m[5]*w,Z=T[2]+m[6]*u+m[7]*v+m[8]*w,c=far+q.own;if((x-X)**2+(y-Y)**2+(z-Z)**2>c*c)continue;
        const s=next();n++;s.b=b;s.f=q;s.r=null;s.x=X;s.y=Y;s.z=Z;s.reach=q.own;for(let a=0;a<3;a++)for(let c=0;c<3;c++)s['m'+a+c]=m[a*3]*k[c]+m[a*3+1]*k[3+c]+m[a*3+2]*k[6+c];}}
    }
    for(const r of ROPES){if(r.reach<0||r.b.gone||r.b.off>0||r.f.ghost)continue;const a=r.lo,b=r.hi,o=far+r.r;if(x<a[0]-o||x>b[0]+o||y<a[1]-o||y>b[1]+o||z<a[2]-o||z>b[2]+o)continue;
      for(let i=1;i<r.P.length;i++){const p=r.P[i-1],q=r.P[i],h=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])/2+r.r,X=(p[0]+q[0])/2,Y=(p[1]+q[1])/2,Z=(p[2]+q[2])/2,c=far+h;if((x-X)**2+(y-Y)**2+(z-Z)**2>c*c)continue;const s=next();n++;s.b=r.b;s.f=r.f;s.r=r;s.x=X;s.y=Y;s.z=Z;s.reach=h;s.i=i-1;}}
    N.n=n;
  }
  function round_(x,y,z,d,body){
    if(d>CAP)d=CAP;const l=N.l;for(let i=0;i<N.n;i++){
      const s=l[i],u=x-s.x,v=y-s.y,w=z-s.z,c=d+s.reach;if(c<=0||u*u+v*v+w*w>=c*c)continue;let h;
      if(s.r){if(body&&!s.f.solid)continue;const p=s.r.P[s.i],q=s.r.P[s.i+1],e=q[0]-p[0],f=q[1]-p[1],g=q[2]-p[2],m=e*e+f*f+g*g,a=x-p[0],b=y-p[1],o=z-p[2],k=m?max(0,min(1,(a*e+b*f+o*g)/m)):0;h=hypot(a-e*k,b-f*k,o-g*k)-s.r.r;}
      else h=s.f.d(s.m00*u+s.m10*v+s.m20*w,s.m01*u+s.m11*v+s.m21*w,s.m02*u+s.m12*v+s.m22*w);
      if(h<d){d=h;S.body=s.b;S.form=s.f;S.rope=s.r;}}
    return d;
  }
  // The nearest of them, if nearer than d; whose it is: S.body, S.form (S.rope). body: only what is in a body's way: not the ropes, one parts them (solid: the thick ones are).
  function F(x,y,z,d=1e9,body=false){
    if(N.on&&(x-N.x)**2+(y-N.y)**2+(z-N.z)**2<ROUND*ROUND)return round_(x,y,z,d,body);
    for(let i=0;i<B.length;i++){
      const b=B[i];if(b.gone||b.off>0||!b.solid.length)continue;const T=b.T,e=x-T[0],f=y-T[1],g=z-T[2],o=d+b.reach;if(o<=0||e*e+f*f+g*g>=o*o)continue;
      const m=b.m,X=m[0]*e+m[3]*f+m[6]*g,Y=m[1]*e+m[4]*f+m[7]*g,Z=m[2]*e+m[5]*f+m[8]*g;
      for(let j=0;j<b.solid.length;j++){const q=b.solid[j];let u=X-q.c[0],v=Y-q.c[1],w=Z-q.c[2];const c=d+q.reach;if(c<=0||u*u+v*v+w*w>=c*c)continue;const n=q.m;let two=0;
        // (Of many the two next to it.)
        if(q.n>1){u=X-q.at[0];v=Y-q.at[1];w=Z-q.at[2];const k=(u*q.D[0]+v*q.D[1]+w*q.D[2])/q.L2,e=max(0,min(q.n-1,Math.floor(k)));u-=e*q.D[0];v-=e*q.D[1];w-=e*q.D[2];two=k>e&&e<q.n-1?1:0;}
        for(let e=0;e<=two;e++){if(e){u-=q.D[0];v-=q.D[1];w-=q.D[2];}const h=q.d(n[0]*u+n[3]*v+n[6]*w,n[1]*u+n[4]*v+n[7]*w,n[2]*u+n[5]*v+n[8]*w);if(h<d){d=h;S.body=b;S.form=q;S.rope=null;}}}
    }
    for(let i=0;i<ROPES.length;i++){const r=ROPES[i];if(r.reach<0||body&&!r.f.solid||r.b.gone||r.b.off>0||r.f.ghost)continue;const l=r.lo,q=r.hi,e=x<l[0]?l[0]-x:x>q[0]?x-q[0]:0,f=y<l[1]?l[1]-y:y>q[1]?y-q[1]:0,g=z<l[2]?l[2]-z:z>q[2]?z-q[2]:0,o=d+r.r;if(o<=0||e*e+f*f+g*g>=o*o)continue;const h=toRope(r,r.P,x,y,z);if(h<d){d=h;S.body=r.b;S.form=r.f;S.rope=r;}}
    return d;
  }
  // One body alone, in its own metres (how open its corners lie: kit-art.js).
  const alone=b=>(X,Y,Z)=>{let d=4;for(const q of b.solid)for(let i=0;i<q.n;i++){const u=X-q.at[0]-i*q.D[0],v=Y-q.at[1]-i*q.D[1],w=Z-q.at[2]-i*q.D[2],n=q.m,c=d+q.reach;if(u*u+v*v+w*w>=c*c)continue;d=min(d,q.d(n[0]*u+n[3]*v+n[6]*w,n[1]*u+n[4]*v+n[7]*w,n[2]*u+n[5]*v+n[8]*w));}return d;};
  // The form that is nearest to a place: {b, f, r: its rope} or null, none within `far`; S.near: how far.
  function whose(x,y,z,far=.3,body=false){S.body=S.rope=null;S.near=F(x,y,z,far,body);if(S.rope)toRope(S.rope,S.rope.P,x,y,z);return S.body?{b:S.body,f:S.form,r:S.rope}:null;}

  // ---------- going along ----------
  // q {x,y,z} went with w (whose) from the last place() to this one: moves it. false: it is off the rope's end.
  // (On a rope: the same part of it and the same share of that part; does the rope run through (M.run), so far along it.)
  function go(q,w){
    if(w.r){
      const r=w.r;if(r.P0.length<2||r.P.length<2)return false;toRope(r,r.P0,q.x,q.y,q.z);const a=r.P0[r.i],b=r.P0[r.i+1],k=r.k,P=r.P,run=r.run-r.run0;
      const dx=q.x-a[0]-(b[0]-a[0])*k,dy=q.y-a[1]-(b[1]-a[1])*k,dz=q.z-a[2]-(b[2]-a[2])*k,on=(c,e,h)=>{q.x=c[0]+(e[0]-c[0])*h+dx;q.y=c[1]+(e[1]-c[1])*h+dy;q.z=c[2]+(e[2]-c[2])*h+dz;return true;};
      if(!run&&P.length===r.P0.length)return on(P[r.i],P[r.i+1],k);
      let s=0;for(let i=0;i<r.i;i++)s+=hypot(r.P0[i+1][0]-r.P0[i][0],r.P0[i+1][1]-r.P0[i][1],r.P0[i+1][2]-r.P0[i][2]);s+=k*hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])+run;if(s<-.02)return false;
      for(let i=1;i<P.length;i++){const c=P[i-1],e=P[i],l=hypot(e[0]-c[0],e[1]-c[1],e[2]-c[2]);if(s<=l+(i===P.length-1?.05:0))return on(c,e,l?min(1,max(0,s/l)):0);s-=l;}
      return false;
    }
    const {m0:n,m,T0,T}=w.b,x=q.x-T0[0],y=q.y-T0[1],z=q.z-T0[2],X=n[0]*x+n[3]*y+n[6]*z,Y=n[1]*x+n[4]*y+n[7]*z,Z=n[2]*x+n[5]*y+n[8]*z;q.x=T[0]+m[0]*X+m[1]*Y+m[2]*Z;q.y=T[1]+m[3]*X+m[4]*Y+m[5]*Z;q.z=T[2]+m[6]*X+m[7]*Y+m[8]*Z;return true;
  }
  // A pick in a form that slips: down along the rope, d metres (it does not go past its end). -> how far it came.
  function slide(q,w,d){
    if(!w.r){const a=axis(w),l=hypot(...a)||1,k=(a[1]>0?-1:1)*d/l;if(!w.f.thin||abs(a[1])<.05*l)q.y-=d;else{q.x+=a[0]*k;q.y+=a[1]*k;q.z+=a[2]*k;}return d;}
    const r=w.r,P=r.P;if(P.length<2)return 0;toRope(r,P,q.x,q.y,q.z);let i=r.i,k=r.k,left=d;const x=q.x-P[i][0]-(P[i+1][0]-P[i][0])*k,y=q.y-P[i][1]-(P[i+1][1]-P[i][1])*k,z=q.z-P[i][2]-(P[i+1][2]-P[i][2])*k,s=P[P.length-1][1]<=P[0][1]?1:-1;
    while(left>1e-9){const a=P[i],b=P[i+1],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1e-9,room=(s>0?1-k:k)*l;if(room>=left){k+=s*left/l;left=0;}else{left-=room;if(s>0?i+2>=P.length:i===0){k=s>0?1:0;break;}i+=s;k=s>0?0:1;}}
    const a=P[i],b=P[i+1];q.x=a[0]+(b[0]-a[0])*k+x;q.y=a[1]+(b[1]-a[1])*k+y;q.z=a[2]+(b[2]-a[2])*k+z;return d-left;
  }
  // A direction goes along.
  function way(v,w){const {m0:n,m}=w.b,X=n[0]*v.x+n[3]*v.y+n[6]*v.z,Y=n[1]*v.x+n[4]*v.y+n[7]*v.z,Z=n[2]*v.x+n[5]*v.y+n[8]*v.z;v.x=m[0]*X+m[1]*Y+m[2]*Z;v.y=m[3]*X+m[4]*Y+m[5]*Z;v.z=m[6]*X+m[7]*Y+m[8]*Z;return v;}
  // A place in a body's own metres, in the room's: [x,y,z]; and back.
  const world=(id,[x,y,z])=>{const {m,T}=by[id];return [T[0]+m[0]*x+m[1]*y+m[2]*z,T[1]+m[3]*x+m[4]*y+m[5]*z,T[2]+m[6]*x+m[7]*y+m[8]*z];};
  const own=(id,[a,b,c])=>{const {m,T}=by[id],x=a-T[0],y=b-T[1],z=c-T[2];return [m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z];};
  M.world=world;M.own=own;
  // Which way a long thin form runs, now: [x,y,z].
  function axis(w){if(w.r){const P=w.r.P,a=P[w.r.i]||P[0],b=P[w.r.i+1]||P[1];return [b[0]-a[0],b[1]-a[1],b[2]-a[2]];}const s=w.f.size,i=s[0]>=s[1]&&s[0]>=s[2]?0:s[1]>=s[2]?1:2,n=w.f.m,a=[n[i],n[3+i],n[6+i]],m=w.b.m;return [m[0]*a[0]+m[1]*a[1]+m[2]*a[2],m[3]*a[0]+m[4]*a[1]+m[5]*a[2],m[6]*a[0]+m[7]*a[1]+m[8]*a[2]];}
  return {M,S,B,by,ROPES,STEP,start,again,focus,near:()=>N.n,advance,F,alone,whose,go,slide,way,world,own,axis};
}

// ---------- the rock ----------
// The wall's face lies at z 0 (nowhere farther out, up to .8 m farther in), its ledges stand out of it. wall: {x0,x1,y0,y1, holes:[{x0,x1,y0,y1,d}], smooth:[{x0,x1,y0,y1}], rough:[..]}: rectangles, d: how deep; calm: 0..1: so much flatter; rough given: only there a pick holds in the wall (not on ledges, they always do).
function partRock(room){
  const {min,max,abs,hypot}=Math,W={x0:-12,x1:12,y1:24,holes:[],smooth:[],...room.wall},ledges=room.ledges||[],forms=edgeRock.forms({size:4.4,out:.42,tilt:.10,soft:1.35,seed:room.seed||9}),noise=caveNoise(777);
  const low=min(0,...ledges.map(q=>q.y-(q.h||1))),far=max(1.4,...ledges.map(q=>q.z+q.d/2)),deep=max(room.carve?room.carve.deep:0/* SECRET: a way inside the rock */,...W.holes.map(q=>q.d||2)),y0=W.y0??low-9;
  const box={x0:W.x0-3,x1:W.x1+3,y0,y1:W.y1+5,z0:-deep-1.6,z1:far+1.2,cell:.25};for(const k of ['x','y','z'])box[k+'1']=box[k+'0']+Math.ceil((box[k+'1']-box[k+'0'])/box.cell)*box.cell;
  const B=(x,y,z,a,b,c,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r,w=abs(z)-c+r;return hypot(max(u,0),max(v,0),max(w,0))+min(0,max(u,v,w))-r;};
  // sunk: how far inside of what is dressed smooth (m), less than 0: outside. wild: how much of the rock's own faces there is: smooth parts are flat.
  const inside=(l,x,y)=>l.reduce((m,q)=>max(m,min(x-q.x0,q.x1-x,y-q.y0,q.y1-y)),-9),sunk=(x,y)=>W.rough?-inside(W.rough,x,y):inside(W.smooth,x,y),wild=(x,y)=>(1-(W.calm||0))*max(0,min(1,-sunk(x,y)/.3));
  const face=(x,y)=>min(0,(forms(x,y,0).out*1.15-.30+.06*noise(x*.9,y*.8,0)+.03*noise(x*2.3,y*2.6,5))*wild(x,y));
  // The ledges: their middle, half their measures; each has a slab on top, exactly as wide and as high as it says.
  const L=ledges.map(q=>{const h=q.h||1,back=q.z-q.d/2<.8?min(-1,q.z-q.d/2):q.z-q.d/2,front=q.z+q.d/2;return {x:q.x,y:q.y,h,a:q.w/2,z:(back+front)/2,c:(front-back)/2,t:min(h,.42)/2};}),slab=(l,x,y,z)=>B(x-l.x,y-l.y+l.t,z-l.z,l.a,l.t,l.c,.05);
  function F(x,y,z){
    let d=z+.12;if(d<1.6&&d>-1.6)d=(z-face(x,y))*.95;
    for(const h of W.holes){const e=B(x-(h.x0+h.x1)/2,y-(h.y0+h.y1)/2,z+(h.d||2)/2-1,(h.x1-h.x0)/2,(h.y1-h.y0)/2,(h.d||2)/2+1,.12);if(-e>d)d=-e;}
    for(const l of L){const e=B(x-l.x,y-l.y+l.h/2,z-l.z,l.a,l.h/2,l.c,min(.3,l.h*.3));if(e<d+.6){
      // (Under its slab it is rough, stands back a little, and runs back into the wall.)
      const under=(l.y-l.h-y+.62*l.h*max(0,min(1,(z-.2)/max(.6,l.z+l.c-.2))))*.85,g=e<1.2&&e>-1.2?max(e,under,y-l.y+.02)+.10+.07*noise(x*1.1,y*1.2,z*1.1)+.03*noise(x*2.7,y*2.7,z*2.7):e;if(g<d)d=g;const t=slab(l,x,y,z);if(t<d)d=t;}}
    if(room.carve&&d<1.3){const e=-room.carve(x,y,z);if(e>d)d=e;}// SECRET
    return room.cut?room.cut(x,y,z,d):d;// LAVA: a room may cut into it, or add to it
  }
  // (The grid is coarse: near a slab the slab itself counts.)
  const fine=(x,y,z,d)=>{for(const l of L)if(y<l.y+.4&&y>l.y-.8&&abs(x-l.x)<l.a+.4&&abs(z-l.z)<l.c+.4){const e=slab(l,x,y,z);if(e<d)d=e;}return d;};
  let G=null;const field=()=>G||(G=caveField(y=>(x,z)=>F(x,y,z),box));
  const at=(x,y,z)=>x>box.x0&&x<box.x1&&y>box.y0&&y<box.y1&&z>box.z0&&z<box.z1?fine(x,y,z,field().at(x,y,z)):z>=box.z1?max(z-far,1):F(x,y,z);
  // Smooth there: no pick holds.
  const slick=(x,y,z,wide=0)=>{if(z>.35||room.carve&&z<-.9/* SECRET: inside, all holds */||ledges.some(q=>abs(x-q.x)<q.w/2+.1&&y<q.y+.1&&y>q.y-(q.h||1)-.1&&z>.08))return false;return sunk(x,y)>=-wide;};
  return {F,at,face,forms,slick,sunk,box,W,far,ledges,get field(){return field();}};
}
if(typeof module!=='undefined')module.exports={partForms,partShape,partRock,partRooms};
