'use strict';
// THE WAR BANNER: high on him, on a yard of old timber, hangs a great banner of his own side, rolled up since the war and tied by one cord. A shot at the cord's knot: it slips, sticks a moment (it has not been opened for so long), tears loose, and fourteen metres of heavy cloth roll down and stop with a jerk. Picks hold in it, from both sides; they tear it slowly, down to the next seam: that holds. It swings with him.
// bannerRules: the numbers, how thick the roll is, how it falls; bannerCloth(o): one banner: its cloth, its roll, its yard: how all of it moves, where a ray meets it, what a pick does to it (pure, Node-tested: tests/war-banner-tests.js).
// warBanner(level, list, o): hangs any number of them into a level: after its bolts and armour, before its demo is made. How they look: war-banner-look.js, how they sound: war-banner-sound.js, the test room: war-banner-room.js.
// On his armour (BANNERPLATE): its iron, its belts, its rivets: war-banner-iron.js; on bare rock nothing of that is asked.
// list: {u, v: where the yard's root is (the wall's own metres), turn: how it stands off the wall (degrees; 0: along it, 90: straight out), wide, long: the cloth (m), out: how far before the wall it hangs (m), wear: how torn it is (0..1), seed, wall: its id}. o: {place(q, u, v, out), out(q, u, v), again: s until it is rolled up again by itself once nobody is near (0: never), key}.
const bannerRules=(()=>{
  const {min,max,sqrt,PI,hypot}=Math;
  // THICK: one turn of the roll lies so far over the next (m), CORE: the spar in it; HANG: so much hangs free while it is tied (m); TAIL: so much hangs under the spar when it is open.
  // SLIP, STICK: s from the shot until it sticks, and until it tears loose; FALL: how much of the weight drives the roll, AIR: what holds it back; JERK: how much of its speed it bounces with.
  const THICK=.024,CORE=.065,HANG=.34,TAIL=.95,SLIP=.24,STICK=.34,G=13.5,FALL=.60,AIR=.030,JERK=.42,RISE=2.0;
  // HIT: a shot counts so near to the knot (m); SEAM: from one sewn seam to the next (m): there a rip ends; TEAR: how fast a firm pick tears it (m/s) with both picks in it, ONE: by one alone, JOLT: so much more for each m/s2 he pulls; LIGHT: a light one.
  const HIT=.55,SEAM=1.75,TEAR=.022,ONE=.045,JOLT=.012,FASTEST=.42,LIGHT=.16,GRAB=.06,CUT=.15,TENT=.065;/* TENT: so far a pick draws it out to him (m), CUT: so long a heavy strike tears it at once (m) */
  const radius=(s,L)=>sqrt(CORE*CORE+max(0,L-s)*THICK/PI),angle=(s,S,L)=>2*PI/THICK*(radius(S,L)-radius(s,L));
  // How fast a pick tears: how many hold it, how hard he pulls (m/s2), light: it only slides.
  const tears=(n,pull,light)=>light?LIGHT:min(FASTEST,(n>1?TEAR:ONE)+JOLT*max(0,pull-1.5));
  // The seam under b (m from the yard).
  const seam=b=>(Math.floor(b/SEAM+1e-6)+1)*SEAM;
  // How long it takes to come down (s from the shot to the jerk).
  function falls(long,dt=1/240){let s=HANG+.5,v=0,t=SLIP+STICK;while(s<long-TAIL){v+=(G*FALL-AIR*v*v)*dt;s+=v*dt;t+=dt;}return {t,v};}
  const NUMBERS={turn:[-90,90,70],wide:[2.6,6,4.6],long:[7,18,14.2],out:[.6,3,.75],wear:[0,1,.5],seed:[1,99,1]},own=e=>{const o={};for(const k in NUMBERS){const v=+(e[k]??NaN);o[k]=v===v?min(NUMBERS[k][1],max(NUMBERS[k][0],v)):NUMBERS[k][2];}return o;};
  return {THICK,CORE,HANG,TAIL,SLIP,STICK,G,FALL,AIR,JERK,RISE,HIT,SEAM,TEAR,ONE,JOLT,FASTEST,LIGHT,GRAB,CUT,TENT,radius,angle,tears,seam,falls,NUMBERS,own};
})();

// In its own metres: x along the yard (0: its middle), y up, z: the side its sign looks to; the yard's axis is y 0.
// o: {wide, long, rock(x, y, z) -> metres to his rock there (much: none near), arm: it is held at one end only (x < 0), seed}.
// S: st: 'rolled', 'slips', 'sticks', 'falls', 'open', 'rises'; s: how much of it hangs free (m), v: how fast that grows; t: s in this state; dip: how far the yard gives (m).
// P: the net's places, NX x NY; at(a, b, q): the cloth's surface at a (m aside), b (m from the yard): {p, n, x, y}; ray(o, d, far): {t, a, b, p, n (to where the ray comes from)} or null.
// step(dt, {pull: [x,y,z] what acts on it (m/s2), air: [x,y,z] how the air goes (m/s), grips: [{a, b, m: how heavy, back: he hangs behind it}], ties: [{a, b, to: [x,y,z], r}]: held no farther from there than r, men: [{p: [x,y,z] his feet, h}]}).
// events: {e: 'cut', 'slip', 'stick', 'loose', 'turn', 'jerk', 'tied', v}.
function bannerCloth(o){
  const R=bannerRules,{min,max,sqrt,hypot,abs,sin,cos,exp,floor,ceil,round,PI}=Math,W=o.wide||4.6,L=o.long||14.2,SPAN=3,NX=max(3,round(W/.80))*SPAN+1,NY=round(L/.30)+1,N=NX*NY,DX=W/(NX-1),DY=L/(NY-1),SPAR=round((L-R.TAIL)/DY),Ls=SPAR*DY,GATHER=.86,rock=o.rock||null;
  let seed=(o.seed||1)*7919+17;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  const P=new Float32Array(N*3),Q=new Float32Array(N*3)/* the step before */,V=new Float32Array(N*3),M=new Float32Array(N)/* 1 / how heavy */,free=new Uint8Array(N),C=new Float32Array(N*4)/* his rock near it: a plane */,D=new Float32Array(N).fill(-1),NRM=new Float32Array(N*3);
  const S={st:'rolled',s:R.HANG,v:0,t:0,dip:0,dipV:0,tilt:.02,tiltV:0,turned:0,load:0,events:[],clock:0,rest:0,shut:0},X0=new Float32Array(NX),YD=new Float32Array(NX),BOW=new Float32Array(NX),GU=new Float32Array(NX+NY),lead=A(0,1)<.5?1:-1,FOLD=Array.from({length:NX},()=>A(-1,1));
  // The roll: its two ends; each: place, the place before.
  const E=[[-W*.47,0,0],[W*.47,0,0]].map(p=>({p:p.slice(),q:p.slice(),v:[0,0,0]}));
  for(let i=0;i<NX;i++)X0[i]=(i/(NX-1)-.5)*W*GATHER;
  // How the yard hangs there: held at one end it gives most at the other, held at both in the middle.
  const bow=x=>o.arm?((x+W/2)/W)**1.5:max(0,cos(x/W*PI*.86)),yard=x=>-S.dip*bow(x);
  for(let i=0;i<NX;i++)BOW[i]=bow(X0[i]);const LOOP=.21;// (the cloth's edge hangs so far under the yard's axis, in loops of rope)
  const top=(i,q)=>{q[0]=X0[i];const m=i%SPAN;q[1]=-S.dip*BOW[i]-LOOP-(m?.10:0);q[2]=m?(i%(SPAN*2)<SPAN?1:-1)*.12:0;return q;},T=[0,0,0];
  const say=(e,v=0)=>S.events.push({e,v});
  // So much hangs free at x: it comes down a little askew.
  const at_=x=>S.s+S.tilt*x/(W/2);
  // ---------- the roll ----------
  const ax=[0,0,0],dn=[0,0,0],bk=[0,0,0],c0=[0,0,0];
  // The roll's own ways: ax: along it, dn: the way the cloth comes down to it, bk: to its back, where the cloth leaves it.
  function frame(){
    for(let k=0;k<3;k++){ax[k]=E[1].p[k]-E[0].p[k];c0[k]=(E[0].p[k]+E[1].p[k])/2;}let l=hypot(...ax)||1;for(let k=0;k<3;k++)ax[k]/=l;
    dn[0]=c0[0];dn[1]=c0[1]-yard(0)+LOOP;dn[2]=c0[2];const r=R.radius(S.s,L);dn[2]-=r;/* (it hangs before the cloth) */l=dn[0]*ax[0]+dn[1]*ax[1]+dn[2]*ax[2];for(let k=0;k<3;k++)dn[k]-=ax[k]*l;l=hypot(...dn);if(l<.05||dn[1]>-.02*l){dn[0]=0;dn[1]=-1;dn[2]=0;l=1;}for(let k=0;k<3;k++)dn[k]/=l;
    // (out of the cloth to the front: ax x -dn)
    const ux=-dn[0],uy=-dn[1],uz=-dn[2];bk[0]=-(ax[1]*uz-ax[2]*uy);bk[1]=-(ax[2]*ux-ax[0]*uz);bk[2]=-(ax[0]*uy-ax[1]*ux);
  }
  // A place in the roll: x aside, s: how far along the cloth.
  function rolled(x,s,q){const Sx=at_(x),r=R.radius(max(s,Sx),L),f=R.angle(max(s,Sx),Sx,L),c=-cos(f),d=sin(f),k=x*.94;for(let i=0;i<3;i++)q[i]=c0[i]+ax[i]*k+(-bk[i]*c+dn[i]*d)*r;return q;}
  function lay(){// all as it hangs while it is tied
    for(const e of E){e.p[1]=-LOOP-S.s-R.radius(S.s,L)*0;e.p[2]=R.radius(S.s,L);e.v.fill(0);e.q=e.p.slice();}
    frame();for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=(j*NX+i)*3,x=(i/(NX-1)-.5)*W;free[j*NX+i]=0;if(j*DY>at_(x))rolled(x,j*DY,T);else{top(i,T);T[1]-=j*DY;}P[n]=Q[n]=T[0];P[n+1]=Q[n+1]=T[1];P[n+2]=Q[n+2]=T[2];V[n]=V[n+1]=V[n+2]=0;}
  }
  // ---------- one small step ----------
  const near=new Float32Array(3);
  function pair(a,b,rest,both){// no longer than rest (both: nor shorter)
    const i=a*3,j=b*3,x=P[j]-P[i],y=P[j+1]-P[i+1],z=P[j+2]-P[i+2],d2=x*x+y*y+z*z;if(!both&&d2<=rest*rest)return;const w=M[a]+M[b];if(!w)return;const d=sqrt(d2)||1e-6,k=(d-rest)/d/w;
    P[i]+=x*k*M[a];P[i+1]+=y*k*M[a];P[i+2]+=z*k*M[a];P[j]-=x*k*M[b];P[j+1]-=y*k*M[b];P[j+2]-=z*k*M[b];
  }
  function stiff(a,b,rest,k0){// not much nearer than rest: it does not like to be bent
    const i=a*3,j=b*3,x=P[j]-P[i],y=P[j+1]-P[i+1],z=P[j+2]-P[i+2],d2=x*x+y*y+z*z;if(d2>=rest*rest)return;const w=M[a]+M[b];if(!w)return;const d=sqrt(d2)||1e-6,k=(d-rest)/d/w*k0;
    P[i]+=x*k*M[a];P[i+1]+=y*k*M[a];P[i+2]+=z*k*M[a];P[j]-=x*k*M[b];P[j+1]-=y*k*M[b];P[j+2]-=z*k*M[b];
  }
  function slack(a,b,rest,k0){// softly drawn together, not farther apart than rest
    const i=a*3,j=b*3,x=P[j]-P[i],y=P[j+1]-P[i+1],z=P[j+2]-P[i+2],d2=x*x+y*y+z*z;if(d2<=rest*rest)return;const w=M[a]+M[b];if(!w)return;const d=sqrt(d2),k=(d-rest)/d/w*k0;
    P[i]+=x*k*M[a];P[i+1]+=y*k*M[a];P[i+2]+=z*k*M[a];P[j]-=x*k*M[b];P[j+1]-=y*k*M[b];P[j+2]-=z*k*M[b];
  }
  let turn=0;
  function normals(rows){
    for(let j=0;j<rows;j++)for(let i=0;i<NX;i++){const n=(j*NX+i)*3,l=(j*NX+max(0,i-1))*3,r=(j*NX+min(NX-1,i+1))*3,u=(max(0,j-1)*NX+i)*3,d=(min(NY-1,j+1)*NX+i)*3,ax=P[r]-P[l],ay=P[r+1]-P[l+1],az=P[r+2]-P[l+2],bx=P[u]-P[d],by=P[u+1]-P[d+1],bz=P[u+2]-P[d+2];
      const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,k=sqrt(x*x+y*y+z*z)||1;NRM[n]=x/k;NRM[n+1]=y/k;NRM[n+2]=z/k;}
  }
  function small(h,w){
    const pull=w.pull,air=w.air,open=S.st==='open',rows=open?NY:min(NY,ceil((S.s+abs(S.tilt))/DY)+1);
    // What hangs free, and how heavy each place is.
    for(let j=0;j<rows;j++)for(let i=0;i<NX;i++){const n=j*NX+i,x=(i/(NX-1)-.5)*W,f=j>0&&(open||j*DY<=at_(x))?1:j===0&&i%SPAN?1:0;
      if(f&&!free[n]){const b=n*3;V[b]*=.5;V[b+1]*=.5;V[b+2]*=.5;}free[n]=f;M[n]=f?(open&&j===SPAR&&i%SPAN===0?1/22:open&&(i===0||i===NX-1)?1/1.6:1):0;}
    for(let j=rows;j<NY;j++)for(let i=0;i<NX;i++){free[j*NX+i]=0;M[j*NX+i]=0;}
    for(const q of w.spots)for(const [n,k] of q.l)if(M[n])M[n]=1/(1/M[n]+k*q.m);
    if(S.clock%2===0)normals(rows);S.clock++;
    // How it wants to move: its weight, what he pulls, the air.
    const gx=pull[0],gy=pull[1]-R.G,gz=pull[2],rub=exp(-.22*h);for(let i=0;i<NX;i++){YD[i]=-S.dip*BOW[i];GU[i]=sin(S.air*.83+i*.4);}for(let j=0;j<rows;j++)GU[NX+j]=sin(S.air*1.9-j*.37);
    for(let j=0;j<rows;j++)for(let i=0;i<NX;i++){const n=j*NX+i,b=n*3;if(!free[n])continue;
      let x=V[b]+gx*h,y=V[b+1]+gy*h,z=V[b+2]+gz*h;
      // (The air: it stands against its face, and slips along it.)
      const e=.5+.5*GU[i]*GU[NX+j],ux=air[0]*(.7+.6*e),uy=air[1],uz=air[2]*(.7+.6*e),nx=NRM[b],ny=NRM[b+1],nz=NRM[b+2],r=(x-ux)*nx+(y-uy)*ny+(z-uz)*nz,c=(.20+.16*abs(r))*h*min(1,M[n]*1.2),k=c/(1+c)*r;x-=nx*k;y-=ny*k;z-=nz*k;x*=rub;y*=rub;z*=rub;
      const v=x*x+y*y+z*z;if(v>676){const f=26/sqrt(v);x*=f;y*=f;z*=f;}
      Q[b]=P[b];Q[b+1]=P[b+1];Q[b+2]=P[b+2];P[b]+=x*h;P[b+1]+=y*h;P[b+2]+=z*h;}
    // Whoever hangs there: his picks draw it out towards him and down, his feet press it in below.
    for(const q of w.spots)for(const [n,k] of q.l){if(!free[n])continue;const e=k*M[n]*h*h,b=n*3;P[b]+=q.f[0]*e;P[b+1]+=q.f[1]*e;P[b+2]+=q.f[2]*e;}
    // The top, in its loops.
    for(let i=0;i<NX;i+=SPAN){top(i,T);const b=i*3;P[b]=T[0];P[b+1]=T[1];P[b+2]=T[2];Q[b]=T[0];Q[b+1]=T[1];Q[b+2]=T[2];}
    if(!open){
      // The roll: heavy; it hangs by the cloth.
      const rub=exp(-(.35+.03*S.s)*h);for(const [m,e] of E.entries()){for(let k=0;k<3;k++){e.v[k]=(e.v[k]+(k===0?gx*.6:k===1?gy:gz*.6)*h)*rub;e.q[k]=e.p[k];e.p[k]+=e.v[k]*h;}
        const x=(m?1:-1)*W*.47,len=at_(x),r=R.radius(S.s,L);for(let q=0;q<2;q++){const y0=yard(x)-LOOP,dx=e.p[0]-x,dy=e.p[1]-y0,dz=e.p[2]-r,d=hypot(dx,dy,dz)||1e-6,k=d>len?(len-d)/d:0;e.p[0]+=dx*k;e.p[1]+=dy*k;e.p[2]+=dz*k;if(e.p[1]>y0-len*.6)e.p[1]=y0-len*.6;}
        if(rock){const d=rock(e.p[0],e.p[1],e.p[2]);if(d<r+.03&&d>-1.2){const g=slope(e.p[0],e.p[1],e.p[2]);for(let k=0;k<3;k++)e.p[k]+=g[k]*(r+.03-d);}}}
      {const a=E[0].p,b=E[1].p,d=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,k=(d-W*.94)/d/2;for(let q=0;q<3;q++){const v=(b[q]-a[q])*k;a[q]+=v;b[q]-=v;}}
      for(const e of E)for(let k=0;k<3;k++)e.v[k]=(e.p[k]-e.q[k])/h;
      frame();for(let j=max(0,floor((S.s-abs(S.tilt))/DY));j<NY;j++)for(let i=0;i<NX;i++){const n=j*NX+i;if(free[n]||j===0)continue;const b=n*3;rolled((i/(NX-1)-.5)*W,j*DY,T);for(let k=0;k<3;k++){V[b+k]=max(-14,min(14,(T[k]-P[b+k])/h));Q[b+k]=P[b+k]=T[k];}}
    }
    // What it is made of: threads that do not stretch; it does not like to be bent.
    for(let k=0;k<2;k++){
      for(let j=1;j<rows;j++)for(let i=0;i<NX;i++){const n=j*NX+i;if(!free[n])continue;
        // (No farther from the yard than it is long.)
        if(j>1){const b=n*3,x=P[b]-X0[i],y=P[b+1]-YD[i]+LOOP,z=P[b+2],m=j*DY,d2=x*x+y*y+z*z;if(d2>m*m){const q=m/sqrt(d2);P[b]=X0[i]+x*q;P[b+1]=YD[i]-LOOP+y*q;P[b+2]=z*q;}}
        pair(n-NX,n,DY);}
      for(let j=0;j<rows;j++){const r=(j+turn)%2;for(let m=0;m<NX-1;m++){const i=r?NX-2-m:m;const n=j*NX+i;pair(n,n+1,DX);if(!k)stiff(n,n+1,DX*.985,.55);/* (nor shorter: so it goes into folds) */}}
      const dg=hypot(DX,DY)*1.03;/* (what only bends or leans it: once is enough) */if(!k){for(let j=1;j<rows;j++)for(let i=0;i<NX-1;i++){pair((j-1)*NX+i,j*NX+i+1,dg);pair((j-1)*NX+i+1,j*NX+i,dg);}
      for(let j=0;j<rows;j++)for(let i=0;i<NX-2;i++)stiff(j*NX+i,j*NX+i+2,DX*1.42,.10);
      // (It has hung in folds before: it falls into them again; not the same all over.)
      for(let j=1;j<rows;j++)if(!open||j!==SPAR)for(let i=0,m=0;i+SPAN<NX;i+=SPAN,m++)slack(j*NX+i,j*NX+i+SPAN,DX*SPAN*(.80+.13*FOLD[m]*sin(j*.21+FOLD[m+1]*9)+.05*sin(j*.47+m*2.1)),.22);
      // (The spar: stiff, sewn on in as many places as the yard has loops.)
      if(open){const r=SPAR*NX,c=DX*SPAN*GATHER*1.03,m=(NX-1)/SPAN;for(let l=1;l<=m;l=l<m&&l*2>m?m:l*2)for(let i=0;i+l<=m;i++)pair(r+i*SPAN,r+(i+l)*SPAN,c*l,true);}
      for(let j=2;j<rows;j++)for(let i=0;i<NX;i++)stiff((j-2)*NX+i,j*NX+i,DY*1.80,.45);}
      // What holds it elsewhere: somebody with his other pick in the rock.
      for(const g of w.ties||[]){const q=lin(g.a,g.b),x=q.p[0]-g.to[0],y=q.p[1]-g.to[1],z=q.p[2]-g.to[2],d=hypot(x,y,z);if(d<=g.r)continue;const e=(g.r-d)/d;let s=0;for(const [n,k] of q.c)if(M[n])s+=k*k;if(s<1e-6)continue;for(const [n,k] of q.c)if(M[n]){const m=k/s*e;P[n*3]+=x*m;P[n*3+1]+=y*m;P[n*3+2]+=z*m;}}
    }
    turn++;
    // His rock: each place knows the piece of rock nearest to it, and looks anew now and then.
    if(rock)for(let j=1;j<rows;j++)for(let i=0;i<NX;i++){const n=j*NX+i;if(!free[n])continue;const b=n*3,x=P[b],y=P[b+1],z=P[b+2];
      if(D[n]<0||(n*7+turn)%16===0||D[n]<.5&&(n+turn)%4===0){const d=rock(x,y,z);if(d>(rock.far||3))D[n]=3;else{const g=slope(x,y,z);C[n*4]=g[0];C[n*4+1]=g[1];C[n*4+2]=g[2];C[n*4+3]=g[0]*x+g[1]*y+g[2]*z-d;D[n]=max(0,d);}}
      if(D[n]>=3)continue;const c=n*4,pad=.055+(w.pad?w.pad(j*DY,(i/(NX-1)-.5)*W):0),d=C[c]*x+C[c+1]*y+C[c+2]*z-C[c+3];if(d<pad&&d>-1.5){const k=pad-d;P[b]+=C[c]*k;P[b+1]+=C[c+1]*k;P[b+2]+=C[c+2]*k;
        // (It rubs on it.)
        const vx=P[b]-Q[b],vy=P[b+1]-Q[b+1],vz=P[b+2]-Q[b+2],s=vx*C[c]+vy*C[c+1]+vz*C[c+2],f=.25;P[b]-=(vx-s*C[c])*f;P[b+1]-=(vy-s*C[c+1])*f;P[b+2]-=(vz-s*C[c+2])*f;}}
    // Somebody in its way.
    for(const m of w.men||[]){const r=.40,lo=m.p[1]+.3,hi=m.p[1]+(m.h||1.8)-.25;for(let j=1;j<rows;j++)for(let i=0;i<NX;i++){const n=j*NX+i;if(!free[n])continue;const b=n*3,y=P[b+1];if(y<lo-r||y>hi+r)continue;const cy=max(lo,min(hi,y)),x=P[b]-m.p[0],z=P[b+2]-m.p[2],e=y-cy,d=hypot(x,e,z);if(d<r&&d>1e-4){const k=min(.02,r-d)/d;P[b]+=x*k;P[b+1]+=e*k;P[b+2]+=z*k;}}}
    for(let j=0;j<rows;j++)for(let i=0;i<NX;i++){const n=j*NX+i;if(!free[n])continue;const b=n*3;V[b]=(P[b]-Q[b])/h;V[b+1]=(P[b+1]-Q[b+1])/h;V[b+2]=(P[b+2]-Q[b+2])/h;}
  }
  function slope(x,y,z,e=.12){if(rock.slope){const g=rock.slope(x,y,z,near);if(g)return g;}/* BANNERPLATE: (asked there just before) */const a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;near[0]=a/l;near[1]=b/l;near[2]=c/l;return near;}
  // ---------- what happens to it ----------
  function run(h,w){
    S.t+=h;const st=S.st;
    if(st==='slips'){const k=min(1,S.t/R.SLIP);S.s=R.HANG+.46*k*k;S.tilt=.02+lead*.16*k;if(k>=1){S.st='sticks';S.t=0;say('stick',1);}}
    else if(st==='sticks'){S.s=R.HANG+.46+.03*sin(S.t*31)*exp(-S.t*7)+.05*S.t;if(S.t>=R.STICK){S.st='falls';S.t=0;S.v=.8;say('loose',1);}}
    else if(st==='falls'){
      S.v+=(R.G*R.FALL-R.AIR*S.v*S.v)*h;S.s+=S.v*h;const r=R.radius(S.s,L);S.turned+=S.v/r*h;if(S.turned>2*PI){S.turned-=2*PI;say('turn',S.v);}
      S.tiltV+=(-14*S.tilt+lead*2.2*sin(S.s*1.1)-1.6*S.tiltV)*h;S.tilt+=S.tiltV*h;
      if(S.s>=Ls){S.s=Ls;opened(S.v);}
    }else if(st==='rises'){
      S.v=min(R.RISE,S.v+1.5*h);const e=max(.25,min(1,(S.s-R.HANG)/1.2));S.s-=S.v*e*h;S.tilt*=exp(-h*1.2);const r=R.radius(S.s,L);S.turned+=S.v*e/r*h;if(S.turned>2*PI){S.turned-=2*PI;say('wound',S.v);}
      if(S.s<=R.HANG){S.s=R.HANG;S.st='rolled';S.t=0;S.v=0;S.tilt=.02;say('tied',1);}
    }
    // The yard gives under what hangs on it.
    let load=2.2;for(const g of w.grips||[])load+=6.5*g.m*(o.arm?.55+max(-.4,g.a/W):1);const want=.012*load*max(.2,1-w.pull[1]/R.G)*(o.arm?1.6:.7);S.dipV+=((want-S.dip)*95-S.dipV*3.4)*h;S.dip+=S.dipV*h;S.dip=max(-.12,min(.55,S.dip));
  }
  // The roll is at its end: the spar stops with a jerk, bounces, and what was round it whips on.
  function opened(v){
    S.st='open';S.t=0;S.tiltV=0;const up=v*R.JERK;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=(j*NX+i)*3,k=j/SPAR,e=(i/(NX-1)-.5)*2;if(j<SPAR){V[n+2]+=v*.06*k;V[n+1]*=.3;}else if(j===SPAR){V[n]=0;V[n+1]=up*(1+.25*lead*e);V[n+2]=-v*.20;}else{V[n+1]=-v*.5;V[n+2]=v*.55;}}
    S.dipV+=v*.20;S.tilt=0;say('jerk',v);
  }
  S.air=0;
  // The net's places round a, b (m), each with its share (all together 1).
  function patch(a,b,r){const l=[];let all=0;const x=(a/W+.5)*(NX-1),y=b/DY,ri=ceil(r*2/DX),rj=ceil(r*2/DY);for(let j=max(1,floor(y)-rj);j<=min(NY-1,ceil(y)+rj);j++)for(let i=max(0,floor(x)-ri);i<=min(NX-1,ceil(x)+ri);i++){const d=((i-x)*DX)**2+((j-y)*DY)**2,k=exp(-d/(r*r));if(k<.05)continue;l.push([j*NX+i,k]);all+=k;}for(const q of l)q[1]/=all||1;return l;}
  // grips: {a, b, m: how much of him hangs there (1: all), n: [x,y,z]: from the cloth to him}.
  // (HIM: his weight, in weights of one place of the net. LEAN: so hard he leans out from it, his feet below against it: both together push nothing: without cloth at his feet he hangs straight down.)
  const HIM=230,LEAN=1300,FEET=1.42;
  function spots(l){const o=[];if(!l||!l.length)return o;let a=0,b=0,m=0;const n=[0,0,0];for(const g of l){const v=g.n||[0,0,g.back?-1:1];a+=g.a*g.m;b+=g.b*g.m;m+=g.m;for(let k=0;k<3;k++)n[k]+=v[k]*g.m;}if(!(m>0))return o;
    const y=b/m+FEET,out=LEAN*max(0,min(1,(L-.35-y)/.8));for(const g of l){const v=g.n||[0,0,g.back?-1:1];o.push({l:patch(g.a,g.b,.24),m:HIM*g.m,f:[v[0]*out*g.m,0,v[2]*out*g.m]});}
    if(out>0)o.push({l:patch(a/m,y,.34),m:HIM*.25,f:[-n[0]*out,0,-n[2]*out]});return o;}
  function step(dt,w={}){
    const o_={pull:w.pull||[0,0,0],air:w.air||[0,0,0],grips:w.grips,ties:w.ties,men:w.men,pad:w.pad,spots:spots(w.grips)},n=max(1,ceil(dt*200-.01)),h=dt/n;for(let i=0;i<n;i++){S.air+=h;run(h,o_);small(h,o_);}
  }
  // ---------- the shot ----------
  // The knot: under the roll's middle, on the side its sign looks to.
  const knot=()=>{const r=R.radius(S.s,L);return [c0[0]+ax[0]*.12,c0[1]-r*.55-.10,c0[2]+r*.85+.06];};
  function cut(){if(S.st!=='rolled')return false;S.st='slips';S.t=0;S.v=0;S.turned=0;say('cut',1);return true;}
  function shotAt(a,d,far=60,k=1){if(S.st!=='rolled')return Infinity;const c=knot(),x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2],t=x*d[0]+y*d[1]+z*d[2];return t>0&&t<far&&hypot(x-d[0]*t,y-d[1]*t,z-d[2]*t)<R.HIT*k?t:Infinity;}
  function rollUp(){if(S.st!=='open')return false;for(const [m,e] of E.entries()){const n=(SPAR*NX+(m?NX-1:0))*3;for(let k=0;k<3;k++){e.p[k]=e.q[k]=P[n+k];e.v[k]=V[n+k];}}S.st='rises';S.t=0;S.v=0;S.s=Ls;S.turned=0;S.tilt=0;return true;}
  // (Somebody has taken hold of it as it went up: it comes down again.)
  function drop(){if(S.st==='rises'){S.st='falls';S.t=0;S.v=.4;S.turned=0;}}
  function anew(){Object.assign(S,{st:'rolled',s:R.HANG,v:0,t:0,tilt:.02,tiltV:0,turned:0,dip:.03,dipV:0});S.events.length=0;D.fill(-1);lay();}
  // ---------- its surface: smooth through the net (a cubic B-spline; its rim runs through the net's rim), as the picture draws it ----------
  const w4=(u,a,d)=>{const v=1-u;a[0]=v*v*v/6;a[1]=(3*u*u*u-6*u*u+4)/6;a[2]=(-3*u*u*u+3*u*u+3*u+1)/6;a[3]=u*u*u/6;d[0]=-v*v/2;d[1]=(3*u*u-4*u)/2;d[2]=(-3*u*u+2*u+1)/2;d[3]=u*u/2;},wa=[0,0,0,0],da=[0,0,0,0],wb=[0,0,0,0],db=[0,0,0,0];
  const cell=(i,j,k)=>P[(j*NX+i)*3+k],along=(i,j,k)=>i<0?2*cell(0,j,k)-cell(1,j,k):i>NX-1?2*cell(NX-1,j,k)-cell(NX-2,j,k):cell(i,j,k),net=(i,j,k)=>j<0?2*along(i,0,k)-along(i,1,k):j>NY-1?2*along(i,NY-1,k)-along(i,NY-2,k):along(i,j,k);
  function at(a,b,q={}){
    const x=max(0,min(NX-1-1e-6,(a/W+.5)*(NX-1))),y=max(0,min(NY-1-1e-6,b/DY)),i=floor(x),j=floor(y);w4(x-i,wa,da);w4(y-j,wb,db);const p=[0,0,0],u=[0,0,0],v=[0,0,0];
    for(let m=0;m<4;m++)for(let l=0;l<4;l++)for(let k=0;k<3;k++){const c=net(i+l-1,j+m-1,k);p[k]+=c*wa[l]*wb[m];u[k]+=c*da[l]*wb[m];v[k]+=c*wa[l]*db[m];}
    const n=[-(u[1]*v[2]-u[2]*v[1]),-(u[2]*v[0]-u[0]*v[2]),-(u[0]*v[1]-u[1]*v[0])],l=hypot(...n)||1;q.p=p;q.n=n.map(e=>e/l);q.x=u;q.y=v;return q;
  }
  // (The net itself, straight between its places: whom a tie holds.)
  function lin(a,b){const x=max(0,min(NX-1.001,(a/W+.5)*(NX-1))),y=max(0,min(NY-1.001,b/DY)),i=floor(x),j=floor(y),u=x-i,v=y-j,c=[[j*NX+i,(1-u)*(1-v)],[j*NX+i+1,u*(1-v)],[(j+1)*NX+i,(1-u)*v],[(j+1)*NX+i+1,u*v]],p=[0,0,0];for(const [n,k] of c)for(let q=0;q<3;q++)p[q]+=P[n*3+q]*k;return {p,c};}
  // Where a ray meets it: only what hangs free.
  const box=[0,0,0,0,0,0];let boxed=-1;
  function bounds(){if(boxed===S.clock)return;boxed=S.clock;for(let k=0;k<3;k++){box[k]=1e9;box[k+3]=-1e9;}for(let n=0;n<N*3;n+=3)for(let k=0;k<3;k++){const v=P[n+k];if(v<box[k])box[k]=v;if(v>box[k+3])box[k+3]=v;}}
  function ray(O,d,far=60){
    bounds();let t0=0,t1=far;for(let k=0;k<3;k++){const v=abs(d[k])<1e-9?1e-9:d[k],a=(box[k]-.1-O[k])/v,b=(box[k+3]+.1-O[k])/v;t0=max(t0,min(a,b));t1=min(t1,max(a,b));}if(t0>t1)return null;
    let best=far,A_=0,B_=0,hit=false;const tri=(a,b,c,f)=>{const ex=P[b]-P[a],ey=P[b+1]-P[a+1],ez=P[b+2]-P[a+2],fx=P[c]-P[a],fy=P[c+1]-P[a+1],fz=P[c+2]-P[a+2],hx=d[1]*fz-d[2]*fy,hy=d[2]*fx-d[0]*fz,hz=d[0]*fy-d[1]*fx,g=ex*hx+ey*hy+ez*hz;if(abs(g)<1e-9)return;const sx=O[0]-P[a],sy=O[1]-P[a+1],sz=O[2]-P[a+2],u=(sx*hx+sy*hy+sz*hz)/g;if(u<0||u>1)return;const qx=sy*ez-sz*ey,qy=sz*ex-sx*ez,qz=sx*ey-sy*ex,v=(d[0]*qx+d[1]*qy+d[2]*qz)/g;if(v<0||u+v>1)return;const t=(fx*qx+fy*qy+fz*qz)/g;if(t>.01&&t<best){best=t;hit=true;f(u,v);}};
    const last=S.st==='open'?NY-1:min(NY-1,floor(S.s/DY));for(let j=0;j<last;j++)for(let i=0;i<NX-1;i++){const a=(j*NX+i)*3,b=a+3,c=a+NX*3,e=c+3;tri(a,b,c,(u,v)=>{A_=i+u;B_=j+v;});tri(e,c,b,(u,v)=>{A_=i+1-u;B_=j+1-v;});}
    if(!hit)return null;const a=(A_/(NX-1)-.5)*W,b=B_*DY,q=at(a,b),s=q.n[0]*d[0]+q.n[1]*d[1]+q.n[2]*d[2]>0?-1:1;q.t=max(.01,(q.p[0]-O[0])*d[0]+(q.p[1]-O[1])*d[1]+(q.p[2]-O[2])*d[2]);q.a=a;q.b=b;q.front=s>0;q.n=q.n.map(v=>v*s);return q;
  }
  // The yard: where a ray meets its wood: {t, x: along it, n, p} or null; bark(x, n): a place on it.
  const X_=[-W/2-.6,W/2+.6],BARK=.15,bark=(x,n)=>{if(!n[3])return [x,yard(x)+n[1]*BARK,n[2]*BARK];const r=R.radius(S.s,L);return [x,c0[1]+n[1]*r,c0[2]+n[2]*r];};/* (n[3]: not the yard: the roll while it is tied) */
  function wood(O,d,far=60){const y0=O[1]+S.dip*.4,a=d[1]*d[1]+d[2]*d[2],b=y0*d[1]+O[2]*d[2],c=y0*y0+O[2]*O[2]-BARK*BARK,q=b*b-a*c;if(q<0||a<1e-6)return null;const t=(-b-sqrt(q))/a,x=O[0]+d[0]*t;if(!(t>.02&&t<far)||x<X_[0]||x>X_[1])return null;const n=[0,(y0+d[1]*t)/BARK,(O[2]+d[2]*t)/BARK];return {t,x,n,p:bark(x,n)};}
  function roll(O,d,far=60){if(S.st!=='rolled')return null;const g=R.radius(S.s,L),y0=O[1]-c0[1],z0=O[2]-c0[2],a=d[1]*d[1]+d[2]*d[2],b=y0*d[1]+z0*d[2],q=b*b-a*(y0*y0+z0*z0-g*g);if(q<0||a<1e-6)return null;const t=(-b-sqrt(q))/a,x=O[0]+d[0]*t;if(!(t>.02&&t<far)||abs(x)>W*.47)return null;const n=[0,(y0+d[1]*t)/g,(z0+d[2]*t)/g,1];return {t,x,n,p:bark(x,n)};}
  // Something strikes it there: v: how hard, along d.
  function push(a,b,d,v){const q=lin(a,b);for(const [n,k] of q.c)if(M[n]){V[n*3]+=d[0]*v*k;V[n*3+1]+=d[1]*v*k;V[n*3+2]+=d[2]*v*k;}}
  lay();
  return Object.assign(S,{o,W,L,NX,NY,DX,DY,SPAR,Ls,P,V,E,LOOP,GATHER,SPAN,step,cut,shotAt,knot,rollUp,drop,anew,at,ray,push,wood,roll,bark,yard,bow,free,frame:()=>({ax,dn,bk,c:c0}),bounds:()=>{bounds();return box;}});
}

// ==================== in a level ====================
function warBanner(level,list,o={}){
  const B=level.banners=level.banners||{list:[],play:null,o:{}};B.list.push(...list);Object.assign(B.o,o);if(B.hung)return level;B.hung=true;
  // Nothing grows where it hangs along his wall.
  B.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];
  const demo=level.demo;level.demo=(scene,p,fight)=>bannerPlay(scene,p,fight,level,B.o,demo(scene,p,fight));
  // What a pick meets: the cloth, if that is nearer than his rock.
  {const ray=level.rayHit;level.rayHit=(r,hit={})=>{const h=ray(r,hit)||hit;return B.play?B.play.meets(r,h):h;};}
  {const surface=level.surface;level.surface=(q,n)=>{const w=B.play&&B.play.whose(q);return w?{kind:w.wood?'wood':'cloth',tile:-1,lean:false}:surface(q,n);};}
  // From the cloth (or a pick beside it) one comes at a ledge from its side, often along its rim: there only a place counts that carries one all round, not the last hand's breadth of it.
  {const may=level.mayEdge;level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;if(!B.play||!B.play.list.some(b=>b.ready&&b.away<2.5))return true;for(let k=0;k<6;k++){const a=k*Math.PI/3,f=level.floorAt(x+Math.cos(a)*.22,z+Math.sin(a)*.22,y+.4);if(!(f>y-.16))return false;}return true;};}
  // His moves: whoever hangs by the cloth swings with it: his rock does not drag him. (full-room.js, giant-room.js: before the climbing begins.)
  const NO=[0,0,0],held=()=>!!B.play&&B.play.held();B.holds=m=>{const {drag,blow,heave,front}=m;m.drag=()=>held()?NO:drag();m.blow=()=>held()?NO:blow();if(heave)m.heave=()=>held()?0:heave();m.front=()=>!!B.play&&B.play.all()||!!front&&front();};
  B.set=l=>{B.list=l.slice();if(B.play)B.play.make();};B.fits=e=>B.play?B.play.fits(e):'';return level;
}
// (To try it on him: ?level=veteran&banner=1; ?level=journey&climb=knee&banner=1, also hip, core, head.)
warBanner.try=(level,n,id)=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],l=q.camps?q.camps[0]:q.ledges[0],own=v=>q.camps?l.u:journeyRock.at(q).at0(v),tries=[0,1].map(k=>[17,19,15,21,24,28].flatMap(v=>[2,-3,6,-7,10].map(u=>({u:own(l.v+v+k*3)+u+(k?9:0),v:l.v+v+k*3,turn:k?55:0,out:k?.7:1.1,wall:q.id,seed:3+k*4}))));return warBanner(level,tries.slice(0,n).map(t=>t[0]),{tries:tries.slice(0,n)});};

// ---------- in the game: where they hang, what they do to you, what you do to them (browser only) ----------
function bannerPlay(scene,p,fight,level,o,room){
  const R=bannerRules,{sin,cos,min,max,hypot,abs,random,exp,PI}=Math,climb=room.climb,C_=()=>climb.state,body=level.body||null,near=body&&body.near,K=level.space,B=level.banners,NO=[0,0,0],say=(k,v,q,a)=>{if(typeof bannerSound!=='undefined')bannerSound.say(k,v,q,p,a);},M_=()=>body?body.jolts.M:room.course&&room.course.M||null;
  const place=o.place||((q,u,v,out)=>journeyRock.at(q).place(u,v,out||0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]),along=o.along||(q=>[q.s[0],0,q.s[1]]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  let all=[],shine=null;
  function hang(e){
    const q=B.wall(e),n=R.own(e),H=levelFrame(level,q&&q.part),arm=abs(n.turn)>=25,a=n.turn*PI/180,N=outward(q,e.u,e.v),s=along(q,e.u,e.v),root=place(q,e.u,e.v,0);
    let X=[0,1,2].map(k=>s[k]*cos(a)*(a<0?-1:1)+N[k]*abs(sin(a)));const l=hypot(...X);X=X.map(v=>v/l);let Z=[-X[2],0,X[0]];
    // (Along the wall its sign looks away from him; on an arm to the side one comes from.)
    const flip=!arm&&dot(Z,N)<0;if(flip){X=X.map(v=>-v);Z=Z.map(v=>-v);}
    const out=arm?[0,1,2].map(k=>X[k]*(n.out+n.wide/2)):N.map(v=>v*n.out),O=[root[0]+out[0],root[1],root[2]+out[2]];
    const part=(x,y,z)=>[O[0]+X[0]*x+Z[0]*z,O[1]+y,O[2]+X[2]*x+Z[2]*z],b={e,n,H,arm,O,X,Z,N,root:root.slice(),part,wear:null,look:null,grips:[],idle:0,ready:false,seen:0};
    b.own=v=>{const x=v[0]-O[0],y=v[1]-O[1],z=v[2]-O[2];return [x*X[0]+z*X[2],y,x*Z[0]+z*Z[2]];};b.way=v=>[v[0]*X[0]+v[2]*X[2],v[1],v[0]*Z[0]+v[2]*Z[2]];b.back=v=>[v[0]*X[0]+v[2]*Z[0],v[1],v[0]*X[2]+v[2]*Z[2]];
    b.at=(x,y,z)=>{const d=H.F(x,y,z);if(!b.I)return d;const f=b.I.F(q.s[0]*x+q.s[1]*z,y,q.n[0]*x+q.n[1]*z);b.iron=f<d;return b.iron?f:d;};b.q=q;/* BANNERPLATE: his rock, and the iron that lies on it there */
    b.F=(x,y,z)=>b.at(O[0]+X[0]*x+Z[0]*z,O[1]+y,O[2]+X[2]*x+Z[2]*z);
    b.C=bannerCloth({wide:n.wide,long:n.long,arm,seed:n.seed,rock:b.F});b.wear=typeof bannerWear!=='undefined'?bannerWear(b.C,n.wear,n.seed):{gone:()=>false,firm:(a,b)=>[a,b],rip(){},hole(){},begin(){},rips:[]};
    b.to=v=>b.own(frameAt(H.to,v));b.from=v=>frameAt(H.fro,part(...v));b.turnTo=v=>b.way(frameWay(H.to,v));b.turnFrom=v=>frameWay(H.fro,b.back(v));return b;
  }
  // ---------- on his armour ---------- BANNERPLATE
  // What iron there is where it hangs, swings and is stayed; told once his rock is there. null: none: then all is as on bare rock.
  const WIDER=4,his=b=>!o.place&&typeof bannerIron!=='undefined'&&!!b.q;
  function iron(b){
    if(b.I!==undefined)return b.I;b.I=null;if(!his(b))return null;const K=journeyRock.at(b.q),{n,arm,X,root}=b,at=K.uv(...root),l=arm?[0,n.out+n.wide]:[-n.wide/2,n.wide/2],u=l.map(k=>K.uv(root[0]+X[0]*k,root[1],root[2]+X[2]*k)[0]);
    b.uv=K.uv;b.box=[min(at[0],...u)-WIDER,max(at[0],...u)+WIDER,at[1]-n.long-1.5,at[1]+(arm?4.6:1)];b.told=bannerIron.mark(b.q,b.box);b.I=bannerIron.near(b.q,b.box);if(b.I){b.F.far=bannerIron.REACH-.01;/* (farther than that it is not told) */const g=[0,0,0];
      // (Which way the iron looks, all at once: six questions less. near: where that place was asked last; on rock: null, as ever.)
      b.F.slope=(x,y,z,near)=>{if(!b.iron||!b.I)return null;const {O,X,Z,q,N}=b,wx=O[0]+X[0]*x+Z[0]*z,wz=O[2]+X[2]*x+Z[2]*z;b.I.slope(q.s[0]*wx+q.s[1]*wz,O[1]+y,q.n[0]*wx+q.n[1]*wz,g);const a=q.s[0]*g[0]+q.n[0]*g[2],c=q.s[1]*g[0]+q.n[1]*g[2];near[0]=a*X[0]+c*X[2];near[1]=g[1];near[2]=a*Z[0]+c*Z[2];return near;};}return b.I;
  }
  // A foot of iron on the plate, at a place of its own metres: {p, n: which way the plate looks, r, lo, hi}; null: bare rock there.
  function foot(b,at,r){
    if(!b.I)return null;const [u,v]=b.uv(...b.part(...at)),f=b.I.foot(u,v,r);if(!f)return null;const {n:N,s:A}=b.q,k=(u,v,w)=>[N[0]*w+A[0]*u,v,N[1]*w+A[1]*u];return {p:b.own(k(u,v,f.w)),n:b.way(k(...f.n)),r,lo:f.lo,hi:f.hi};
  }
  // His armour has come off there, or lies there again, or is told only now (the level editor): those hang themselves up anew. -> is there one?
  const moved=()=>all.some(b=>his(b)&&b.told!==undefined&&bannerIron.mark(b.q,b.box)!==b.told);
  let old=[],shown=0;
  function make(){for(const b of all)if(b.look){b.look.gone();old.push(b.look);}all=B.list.map(hang);if(shine){const m=shine.mesh;scene.remove(m);old.push({free(){m.geometry.dispose();m.material.dispose();}});}shown=0;shine=typeof shotShine!=='undefined'&&all.length?shotShine(scene,all.length):null;}
  // Where the rock really is there: the wall's own numbers know it only roughly. (Along the wall: from where it stands out most behind the yard.)
  function seat(b){
    const {H,N,X,O,root,arm,n}=b;if(!H.made(root,4))return false;const at=x=>{for(let k=6;k>-5;k-=.05){const v=H.F(root[0]+X[0]*x+N[0]*k,root[1],root[2]+X[2]*x+N[2]*k);if(v>=H.FAR-.01)continue;if(v<.03)return k;}return null;};
    iron(b);const w=b.I?bannerIron.stand(b.q,b.e.u,b.e.v,n.wide,arm,bannerIron.lean(b.q,X)):null;/* BANNERPLATE: from the plate, if one lies there: that is farther out than his rock */
    let k=null;for(const x of arm?[0]:[-.5,-.25,0,.25,.5].map(e=>e*(n.wide+1))){const q=at(x);if(q!==null&&(k===null||q>k))k=q;}if(w!==null&&k!==null)k=max(k,w-b.uv(...root)[2]);/* BANNERPLATE */if(k===null)return false;for(let i=0;i<3;i+=2){O[i]+=N[i]*k;root[i]+=N[i]*k;}return true;
  }
  // May one hang there? '' yes; 'rock': there is none to hold its yard; 'room': the cloth would hang into rock; 'far': his rock is not made there yet.
  function fits(e){
    const b=hang(e);b.H.turn();if(!b.H.made(b.O,3)||!o.place&&!seat(b))return 'far';const {F,arm,n}=b,W=n.wide;if(arm){let x=-W/2;while(x>-W/2-4&&F(x,0,0)>.02)x-=.05;if(x<=-W/2-4)return 'rock';}else for(const x of [-W*.38,W*.38]){let z=0;while(z>-4&&F(x,-.1,z)>.02)z-=.05;if(z<=-4)return 'rock';}
    let deep=0,m=0;for(let y=0;y>-n.long;y-=.7)for(const x of [-.45,-.15,.15,.45]){m++;if(F(x*W,y,.1)<0)deep++;}return deep>m*.12||[-.45,0,.45].some(x=>F(x*W,0,0)<.18)?'room':'';
  }
  // His rock is there: what holds the yard is made to fit it.
  function fit(b){
    const {C,arm,F,n}=b,W=C.W,FAR=b.H.FAR-.01;if(!o.place&&!b.seated&&!(b.seated=seat(b)))return false;if(!b.H.made(b.O,3))return false;const f={};
    if(arm){let x=-W/2;while(x>-W/2-5&&F(x,0,0)>.02)x-=.05;f.face=-W/2-x;f.root=f.face+.9;
      // Its stay: up to his rock over the root.
      let best=null;for(const y of [3.4,2.8,4,2.2]){let k=0;while(k<7&&F(-W/2+2-k,y,0)>.05)k+=.05;if(k<6.9&&F(-W/2+2-k,y,0)<.3){best=[-W/2+2-k,y,0];break;}}f.stay=best;
      const g=foot(b,[-W/2-n.out,0,0],.62);if(g){f.foot=g;f.face=n.out;f.root=n.out+.3;}if(best){const g=foot(b,best,.26);if(g){f.stay=[0,1,2].map(k=>g.p[k]+g.n[k]*(g.hi+.02));f.held=g;}}/* BANNERPLATE: into a plate: bolted */}
    else{f.irons=[];for(const x of [-W*.38,W*.38]){let z=0;while(z>-4&&F(x,-.1,z)>.02)z-=.04;f.irons.push([x,min(4,-z)]);}
      if(b.I)f.feet=f.irons.map(([x])=>[-.19,-1.11].map(y=>foot(b,[x,y,0],.27)));/* BANNERPLATE */}
    b.form=f;b.base=typeof THREE!=='undefined'?new THREE.Matrix4().set(b.X[0],0,b.Z[0],b.O[0],0,1,0,b.O[1],b.X[2],0,b.Z[2],b.O[2],0,0,0,1):null;if(typeof bannerLook!=='undefined'&&typeof document!=='undefined')b.look=bannerLook(scene,level,b);b.ready=true;return true;
  }
  // ---------- where a ray meets a cloth ----------
  const FARTHEST=40;
  function cloth(a,d,far=FARTHEST,only=null){// a, d: yours; -> {b, a, b_, t, p, n: yours} or null
    let best=null;for(const b of all){if(only&&b!==only||!b.ready||!b.H.on())continue;const o0=b.to(a),v=b.turnTo(d),y=b.C.wood(o0,v,far),z=b.C.roll(o0,v,far);for(const e of [y,z])if(e&&(!best||e.t<best.t))best={b,a:e.x,s:-1,t:e.t,front:e.n[2]>=0,p:e.p,wood:e.n};
      let h=b.C.ray(o0,v,far);if(!h||best&&h.t>=best.t)continue;const f=b.wear.firm(h.a,h.b,.06);if(!f)continue;// (a hole: what is behind it?)
      if(f[0]!==h.a||f[1]!==h.b)h=Object.assign(b.C.at(f[0],f[1]),{a:f[0],b:f[1],t:h.t,front:h.front});best={b,a:h.a,s:h.b,t:h.t,front:h.front,p:h.p};}
    return best;
  }
  // Its face there, taken large: not each small fold. (side: 1: its sign's side.)
  function face(b,a,s,side){const C=b.C,l=C.at(max(-C.W/2,a-.5),s).p,r=C.at(min(C.W/2,a+.5),s).p,u=C.at(a,max(0,s-.55)).p,d=C.at(a,min(C.L,s+.55)).p,x=[0,1,2].map(k=>r[k]-l[k]),y=[0,1,2].map(k=>u[k]-d[k]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],m=hypot(...n)||1;return n.map(v=>v/m*side);}
  const HANGS=.42;// (never told steeper than this: one can always strike at it)
  function meets(r,h){const a=[r.origin.x,r.origin.y,r.origin.z],d=[r.direction.x,r.direction.y,r.direction.z],q=cloth(a,d,min(h.dist??FARTHEST,6));if(!q||q.t>=h.dist)return h;const n=b_n(q,d);h.dist=q.t;h.nx=n[0];h.ny=n[1];h.nz=n[2];last=q;return h;}
  function b_n(q,d){let n=q.b.turnFrom(q.wood||face(q.b,q.a,q.s,q.front?1:-1));if(q.wood)n=hither(n,[-d[0],0,-d[2]]);const y=max(-HANGS,min(HANGS,n[1])),l=hypot(n[0],n[2])||1e-6,k=Math.sqrt(1-y*y)/l;return [n[0]*k,y,n[2]*k];}
  // (Round wood: struck from below, a little past its lowest line, it looks away from him: he stays on his side all the same, and is not taken round to the other one. v: whither he is.)
  const hither=(n,v)=>n[0]*v[0]+n[2]*v[2]<0?[-n[0],n[1],-n[2]]:n;
  let last=null;const NO3=[0,0,0];
  // The cloth at a place of yours, within e: {b, a, s, front} or null.
  function whose(q,e=.30,n=null){if(last){const w=last.b.from(last.p);if(hypot(w[0]-q.x,w[1]-q.y,w[2]-q.z)<.12)return last;}
    for(const b of all){if(!b.ready||!b.H.on())continue;const v=b.to([q.x,q.y,q.z]),x=b.C.bounds();if(v[0]<x[0]-e||v[0]>x[3]+e||v[1]<x[1]-e||v[1]>x[4]+e||v[2]<x[2]-e||v[2]>x[5]+e)continue;const m=n?b.turnTo([n.x,0,n.z]):[0,0,1],o0=[v[0]+m[0]*e,v[1]+m[1]*e,v[2]+m[2]*e],h=b.C.ray(o0,m.map(k=>-k),e*2);if(h&&!b.wear.gone(h.a,h.b))return {b,a:h.a,s:h.b,t:h.t,front:h.front,p:h.p};}return null;}
  // ---------- who hangs on it ----------
  const hands=()=>C_().hands.filter(h=>h.st==='stuck'),V3=(q,v)=>{q.x=v[0];q.y=v[1];q.z=v[2];};let rides=false,rest=[0,0,0],blocked=0,pulls=0;
  function look(){for(const h of C_().hands){
      if(h.st!=='stuck'){if(h.cloth){healed(h);}h.cloth=null;h.bit=null;continue;}
      if(h.bit!==h.at){if(h.cloth)healed(h);h.bit=h.at;const w=whose(h.at,.30,h.n);h.cloth=w?{b:w.b,a:w.a,s:w.s,from:w.s,front:w.front,wood:w.wood||null,put:null,t:0}:null;}
      else if(h.cloth&&h.cloth.put&&!h.cloth.wood){// (the climbing itself has moved it: a light pick creeps, one who falls is braked.)
        const g=h.cloth,d=hypot(h.at.x-g.put[0],h.at.y-g.put[1],h.at.z-g.put[2]);if(d>1e-5){const o=g.out||NO3,w=whose({x:h.at.x-o[0],y:h.at.y-o[1],z:h.at.z-o[2]},.45,h.n);/* (from the cloth itself, not from the tip of its tent) */if(w&&w.b===g.b){g.a+=(w.a-g.a)*.3;g.s=max(g.s,min(w.s,g.s+max(0,g.put[1]-h.at.y)*1.15));/* (no farther along it than he has gone down) */}else g.lost=true;}}}}
  // A pick is out: the rip it has torn stays.
  function healed(h){const g=h.cloth;if(g&&g.wood){h.cloth=null;return;}if(g&&g.s-g.from>.02)g.b.wear.rip(g.a,g.from,g.s+.02);else if(g)g.b.wear.hole(g.a,g.s,.012);h.cloth=null;}
  function tear(dt){const l=hands(),n=l.filter(h=>h.cloth).length;for(const h of l){const g=h.cloth;if(!g)continue;g.t+=dt;if(g.lost){climb.loosen(k=>k===h);continue;}if(g.wood){if(g.wood[3]&&g.b.C.st!=='rolled')climb.loosen(k=>k===h);continue;}if(g.b.C.st==='rises')g.b.C.drop();if(g.b.C.st!=='open'&&g.s>g.b.C.s-.12){climb.loosen(k=>k===h);continue;}
      const end=R.seam(g.from+.06)-.03;if(h.deep&&g.t<.30&&!g.cut){/* the heavy blow itself: a hand long */const to=min(end,g.from+R.CUT);g.s+=(to-g.s)*(1-exp(-dt*16));if(to-g.s<.004||g.t+dt>=.30)g.cut=true;}
      else if(h.deep&&C_().mode==='hang'&&!C_().footed){const v=R.tears(l.length,pulls,false),was=g.s;if(g.s<end){g.s=min(end,g.s+v*dt);if((g.tick=(g.tick||0)+g.s-was)>.035){g.tick=0;say('tear',min(1,.35+v*2),h.at);threads(h,1);}}}
      else if(g.put&&(g.tick=(g.tick||0)+dt)>.09&&C_().mode!=='hang'){g.tick=0;say('rip',1,h.at);threads(h,3);}
      if(g.s>g.b.C.L-.25||g.b.wear.gone(g.a,g.s+.03)&&g.s-g.from>.1&&C_().mode!=='hang')climb.loosen(k=>k===h);}}
  function grips(b){const l=hands(),mine=l.filter(h=>h.cloth&&h.cloth.b===b&&!h.cloth.wood);b.grips=mine.map(h=>({a:h.cloth.a,b:h.cloth.s,m:1/l.length,back:!h.cloth.front,n:face(h.cloth.b,h.cloth.a,h.cloth.s,h.cloth.front?1:-1),h}));
    // Whoever has the other pick in the rock, stands, or cannot go along holds it to him.
    const fixed=l.length>mine.length||C_().footed||blocked>0,eye=b.to([p.x,p.y+1.35,p.z]);b.ties=fixed?b.grips.map(g=>({a:g.a,b:g.b,to:eye,r:1.25})):null;
    // (Behind it he has room: the cloth keeps off the rock there.)
    const behind=b.grips.filter(g=>g.back);b.pad=behind.length?(y,x)=>{let k=0;for(const g of behind)k=max(k,1-hypot(y-g.b-.4,x-g.a)/1.9);return 1.05*max(0,k);}:null;}
  function carry(dt){
    const l=hands();rides=l.some(h=>h.cloth);if(!rides){rest.fill(0);return;}const k=1/l.length;let x=0,y=0,z=0;
    for(const h of l){const g=h.cloth;if(!g)continue;const q=g.wood?{p:g.b.C.bark(g.a,g.wood)}:g.b.C.at(g.a,g.s),n=g.wood?hither(g.b.turnFrom(g.wood),[h.n.x,0,h.n.z]):g.b.turnFrom(face(g.b,g.a,g.s,g.front?1:-1));g.k=(g.k||0)+((C_().mode==='hang'?1:0)-(g.k||0))*(1-exp(-dt*9));const e_=g.wood?0:R.TENT*g.k*(g.front?1:-1),w=g.b.from(g.wood?q.p:[0,1,2].map(i=>q.p[i]+q.n[i]*e_)),m=hypot(n[0],n[2]);
      if(g.put){x+=(w[0]-h.at.x)*k;y+=(w[1]-h.at.y)*k;z+=(w[2]-h.at.z)*k;}V3(h.at,w);g.put=w;g.out=g.wood?NO3:g.b.turnFrom(q.n.map(v=>v*e_));if(m>.2){const e=1-exp(-dt*6);h.n.x+=(n[0]/m-h.n.x)*e;h.n.z+=(n[2]/m-h.n.z)*e;const c=hypot(h.n.x,h.n.z)||1;h.n.x/=c;h.n.z/=c;}h.ny=max(-HANGS,min(HANGS,n[1]));}
    if(C_().footed||C_().mode==='mantle'){rest.fill(0);return;}
    // (His body follows a little later: he is heavy, and the eye does not tremble with each fold.)
    rest[0]+=x;rest[1]+=y;rest[2]+=z;const e=1-exp(-dt*16),d=rest.map(v=>v*e);for(let i=0;i<3;i++)rest[i]-=d[i];
    const X=p.x,Y=p.y,Zz=p.z,was=K.insideBody(X,Y,Zz,1.8);p.x+=d[0];p.y+=d[1];p.z+=d[2];blocked=max(0,blocked-dt);if(!was&&K.insideBody(p.x,p.y,p.z,1.8)){p.y=Y;if(K.insideBody(p.x,p.y,p.z,1.8)){p.x=X;p.z=Zz;p.y=Y+d[1];if(K.insideBody(p.x,p.y,p.z,1.8))p.y=Y;}blocked=.35;}
    // (Too far from a pick: it is out.)
    const eye=p.y+1.5;climb.loosen(h=>h.cloth&&hypot(h.at.x-p.x,h.at.y-eye,h.at.z-p.z)>2.25);
  }
  // ---------- from it onto a ledge ----------
  // The ledge he has been shown stays in reach while the cloth sways and gives under him, STAYS m lower, too: at the very edge of his reach it came and went, and Space, meant for the ledge, was a leap off it.
  // And up there he has just arrived: what he stood on before, far below, does not count (carry.js, feet: p.fresh): else he is thrown off at once, in the middle of a move. FRESH: s longer than elsewhere till that can happen: as he lifts his foot nobody gets a step nearer to the wall, for 2 s, and only then can one take hold of it.
  const STAYS=.4,ELSEWHERE=1.2,FRESH=2.5;let led=null,came=false;const stood=[NaN,0,0];
  // (Under the brow the way up is not free: then from a little farther out, OUT m: he leans out and goes up round it. from: where that is.)
  const OUT=[0,.12,.24,.36];
  function still(){
    if(!led)return null;const X=p.x,Z=p.z,l=hypot(X-led.x,Z-led.z)||1,ax=(X-led.x)/l,az=(Z-led.z)/l;let q=null;
    for(const k of OUT){p.x=X+ax*k;p.z=Z+az*k;if(k&&K.insideBody(p.x,p.y,p.z,1.8))break;q=climb.ledge(climbRules.MANTLE+STAYS,(x,z)=>hypot(x-led.x,z-led.z)<.6);if(q){q.from=[p.x,p.z];break;}}
    p.x=X;p.z=Z;return q;
  }
  function reach(){
    const s=C_();if(s.mode==='free'||s.mode==='mantle'){led=null;if(s.mode==='free'&&p.ground){if(came&&!(hypot(p.x-stood[0],p.y-stood[1],p.z-stood[2])<ELSEWHERE))p.fresh=FRESH;came=false;stood[0]=p.x;stood[1]=p.y;stood[2]=p.z;}return;}
    if(!rides){led=null;return;}came=true;if(s.ledge)led=s.ledge;else if(led){s.ledge=still();if(!s.ledge)led=null;}
  }
  {const jump=climb.jump;climb.jump=()=>{const s=C_();if(rides&&led&&s.mode!=='free'&&s.mode!=='mantle'&&!climb.ledge()){const q=still();if(q){[p.x,p.z]=q.from;return climb.climbOn(q);}}return jump();};}
  // ---------- the shot ----------
  const other=level.foes;
  level.foes=Object.assign(Object.create(other||null),{
    rayHit(a,d){let h=other?other.rayHit(a,d):null;all.forEach((b,i)=>{if(!b.ready||!b.H.on())return;const t=b.C.shotAt(b.to(a),b.turnTo(d));if(t<(h?h.dist:Infinity))h={dist:t,foe:b,banner:b};});return h;},
    shoot(h,how){if(!h.banner)return other.shoot(h,how);return open(h.banner);}});
  function open(b){if(!b.C.cut())return false;b.idle=0;return true;}
  // A bullet goes through the cloth: a small hole, and it shakes.
  function shot(r){const a=[r.origin.x,r.origin.y,r.origin.z],d=[r.direction.x,r.direction.y,r.direction.z],q=cloth(a,d,60);if(!q||q.t>level.rayDistance(r))return;q.b.wear.hole(q.a,q.s,.024);q.b.C.push(q.a,q.s,q.b.turnTo(d),5);const w=q.b.from(q.p);say('hit',1,{x:w[0],y:w[1],z:w[2]});if(f0)f0.dust({x:w[0],y:w[1],z:w[2]},{x:-d[0],z:-d[2]},5,{size:.05,tint:DUST});}
  // ---------- what one sees and hears of it ----------
  const f0=room.chips||room.fx,DUST=[.55,.46,.36],RED=[.42,.07,.05];let chips0=()=>{};
  if(f0){const {chips,dust,mark,scratch}=f0;chips0=chips;const on=q=>q&&!!whose(q,.16);
    f0.chips=(q,n,c,k)=>{if(!(k&&k.tint)&&on(q))return;chips(q,n,c,k);};f0.dust=(q,n,c,k)=>{if(!(k&&k.tint)&&on(q))return;dust(q,n,c,k);};f0.scratch=(i,a,b,n)=>{if(!on(b))scratch(i,a,b,n);};f0.mark=(e,d)=>{const q=d&&d.at;if(q&&(d.kind==='cloth'||on(q)))return;mark(e,d);};}
  const dusty=(q,n,c,k)=>{if(f0)f0.dust(q,n,c,{size:.06,life:1.6,tint:DUST,...k});},threads=(h,n)=>{if(f0)chips0(h.at,h.n,n,{size:.010,life:1.1,speed:.5,tint:RED});};
  // climb-room.js: a pick strikes it.
  function struck(d,quick){const q=d.at;say(quick?'slash':'bite',d.deep?1:.75,q);if(f0){dusty(q,d.n,3,{size:.05});chips0(q,d.n,5,{size:.010,life:1,speed:.9,tint:RED});}const w=whose(q,.3,d.n);if(w){w.b.C.push(w.a,w.s,w.b.turnTo([-d.n.x,0,-d.n.z]),!rides?9:d.deep?4.5:2);/* (whoever comes to it brings his whole weight along) */if(quick)w.b.wear.rip(w.a,w.s-.02,w.s+.16);}}
  const along_=(b,n,f)=>{const l=[];for(let i=0;i<n;i++)l.push(f((i+.5)/n));return l;};
  function tells(b){for(const {e,v} of b.C.events.splice(0)){
      const c=b.from([0,-b.C.s,0]),at={x:c[0],y:c[1],z:c[2]},n=b.turnFrom([0,0,1]),N={x:n[0],z:n[2]},d=hypot(c[0]-p.x,c[1]-p.y-1.5,c[2]-p.z),shake=(k,r)=>{if(room.shake)room.shake.k=max(room.shake.k||0,k*max(0,1-d/r));},puff=(m,k,y=-b.C.s)=>{for(let i=0;i<m;i++){const w=b.from([(random()-.5)*b.C.W,y+random()*.3,.2]);dusty({x:w[0],y:w[1],z:w[2]},N,2,k);}};
      if(e==='cut'){say('cut',1,at);puff(9,{size:.07});}else if(e==='slip')0;else if(e==='stick'){say('stick',1,at);puff(8,{size:.06});}else if(e==='loose'){say('loose',1,at);puff(20,{size:.08,life:2.2});}
      else if(e==='turn'){say('turn',min(1.2,v/9),at);puff(7,{size:.07,life:2});}else if(e==='jerk'){say('jerk',1,at);if(typeof giantNoise!=='undefined'&&giantNoise.make)giantNoise.make(at,.5);/* (noise.js: who listens hears it; without that file: nothing) */shake(1.6,30);for(let k=0;k<9;k++)puff(9,{size:.07,life:2.4},-b.C.L*(k+.5)/9);}else if(e==='wound')say('wound',.5,at);else if(e==='tied'){say('tied',.7,at);b.wear.begin();}}}
  // ---------- each step ----------
  let clock=0,warmed=1;const PULL=.62,WIND=.42,ROOM=2.4;/* (nearer than this somebody is at it: at its foot one stands 4 m off) */
  function step(dt){
    if(body&&body.S.wait)return;clock+=dt;const M=M_(),S=M?M.S:null,drag=S?S.drag:NO,v=S?S.v:NO,on=[];
    // (To try it: the first of many places that is a good one.)
    if(o.tries&&(o.next=(o.next||0)-dt)>0)return;
    if(o.tries&&all[0].H.turn()&&all[0].H.on()){o.next=.25;const l=o.tries.map(t=>{let good=null,far=false;for(const e of t){const w=fits(e);if(!w){good=e;break;}far=far||w==='far';}return good||(far?null:t[0]);});if(l.every(Boolean)){console.log('banner: hangs at',JSON.stringify(l));o.tries=null;B.list=l;make();}else return;}
    for(const b of all){b.H.turn();if(!b.H.on())continue;if(!b.ready&&!fit(b))continue;on.push(b);}
    look();pulls=S?hypot(...drag)*.5:0;tear(dt);
    for(const b of on){grips(b);const C=b.C,q=b.to([p.x,p.y,p.z]),x=C.bounds(),far=hypot(max(0,x[0]-q[0],q[0]-x[3]),max(0,x[1]-q[1]-1,q[1]-x[4]),max(0,x[2]-q[2],q[2]-x[5])),mine=b.grips.length>0;b.away=far;
      // (Far off it moves in fewer steps; out of sight it waits.)
      if(far>140){tells(b);continue;}b.late=(b.late||0)+dt;if(!mine&&far>45&&C.st==='open'&&(b.skip=!b.skip))continue;const h=min(.05,b.late);b.late=0;
      const g=b.turnTo([0,-R.G,0]),d=b.turnTo([drag[0],drag[1],drag[2]]),pull=[0,1,2].map(k=>max(-20,min(20,d[k]*PULL))+(k===1?g[1]+R.G:g[k]));if(mine)pull[1]=min(R.G*.45,pull[1]);
      const gust=.55+.45*sin(clock*.43+b.n.seed)*sin(clock*.19+1),w=b.turnTo([-v[0]*WIND,-v[1]*WIND*.6,-v[2]*WIND]),air=[w[0]+.3*sin(clock*.6),w[1],w[2]+.9*gust*sin(clock*.37+b.n.seed*2)+.25].map(k=>max(-8,min(8,k)));
      C.step(h,{pull,air,grips:b.grips,ties:b.ties,pad:b.pad,men:!mine&&far<1?[{p:q,h:1.8}]:null});b.pull=pull;tells(b);
      const wide=abs(C.V[(C.SPAR*C.NX+4)*3+2]);if(C.st==='open'){b.flap=(b.flap||0)*exp(-dt*3)+wide*dt*3;}
      // In a room it is rolled up again by itself, once nobody is on it or near.
      if(o.again>0&&C.st==='open'){b.idle=mine||far<ROOM?0:b.idle+dt;if(b.idle>o.again)up(b);}}
    carry(dt);
  }
  function up(b){if(b.C.rollUp()){b.idle=0;say('rise',.6,(c=>({x:c[0],y:c[1],z:c[2]}))(b.from([0,-1,0])));}}
  function anew(){for(const b of all){b.C.anew();b.wear.begin();b.idle=0;}}
  // ---------- each picture ----------
  let then=performance.now();const A=typeof THREE!=='undefined'?new THREE.Matrix4():null,F4=A&&new THREE.Matrix4();
  function view(camera){room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;const l=C_().hands;
    // BANNERPLATE: while one builds (edit/play.js) no step goes: there each hangs itself up as it is looked at, one a picture, and stays rolled up. (It was not seen there at all before.)
    const builds=!!(level.calm||level.stirs);if(builds)for(const b of all)if(!b.ready&&b.H.turn()&&b.H.on()&&fit(b))break;
    all.forEach((b,i)=>{const on=b.ready&&b.H.turn()&&b.look&&(builds||b.away<400);if(!b.look){if(shine)shine.set(i,[0,-1e4,0],.3,0);return;}if(!on){b.look.view(dt,null);if(shine)shine.set(i,[0,-1e4,0],.3,0);return;}
      A.copy(b.base).premultiply(F4.fromArray(b.H.fro));const mine=l.map(h=>h.st==='stuck'&&h.cloth&&h.cloth.b===b?h.cloth:null);b.look.view(dt,A,{pull:b.pull,live:mine.map(g=>g&&!g.wood&&g.s-g.from>.02?[g.a,g.from,g.s+.02]:null),picks:mine.map(g=>g&&!g.wood?{a:g.a,b:g.s,k:(g.k||0)*(g.front?1:-1)}:null)});
      if(shine){const c=b.from(b.C.knot());shine.set(i,c,.24,b.C.st==='rolled'?1:0);}});
    if(shine)shine.view(camera,clock);
    if(old.length&&++shown>20&&all.every(b=>b.look||!b.H.near)){for(const l of old)l.free();old=[];}
    // (Its sounds are made ahead, one at a time, while all is quiet: none has to be made as it falls.)
    if(typeof bannerSound!=='undefined'&&(warmed-=dt)<0&&all.some(b=>b.ready&&b.away<90&&(b.C.st==='rolled'||b.C.st==='open'&&!b.grips.length)))warmed=bannerSound.warm()?.3:1e9;
    if(typeof bannerSound!=='undefined')bannerSound.hum(all.filter(b=>b.ready&&b.H.on()).map(b=>({v:min(1,(b.flap||0)*.16+(b.C.st==='open'?.05:0)),q:(c=>({x:c[0],y:c[1],z:c[2]}))(b.from([0,-min(b.C.s,max(1,-b.to([p.x,p.y,p.z])[1])),0]))})),p);}
  make();
  const api={make,moved/* BANNERPLATE */,fits,open,up,anew,meets,whose,struck,shot,fit,get rides(){return rides;},held:()=>hands().some(h=>h.deep&&h.cloth)&&!C_().footed};
  Object.defineProperty(api,'list',{get:()=>all});api.all=()=>{const l=hands();return l.length>0&&l.every(h=>h.cloth);};B.play=api;
  return Object.assign(Object.create(room),{banners:api,body(dt){step(dt);reach();const r=room.body(dt);reach();return r;},key(code){if(code==='Minus'){anew();p.fresh=FRESH;/* (put down anew: he has just arrived, too) */}if(o.key&&code===o.key){for(const b of all)if(b.C.st==='open'&&!b.grips.length)up(b);return 'eat';}return room.key(code);},view,halt(){room.halt();if(typeof bannerSound!=='undefined')bannerSound.halt();}});
}
if(typeof module!=='undefined')module.exports={bannerRules,bannerCloth,warBanner};
