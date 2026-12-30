'use strict';
// HOW AN ARM OF THE GRABBING VINES MOVES (grab-vines-look.js; the rules only say when, and where its tip is to be: grab-vines.js). It is a rope of old wood with muscles: every piece of it is drawn towards where it should be by a spring, the nearer to the tip the softer; it does not stretch, it does not go into the rock, it has weight. So it overshoots, trails behind, settles.
// rest: it lies over the others and breathes; its tip follows you. sign: sap is pumped into it from the root, it swells, tears itself off the rock piece by piece, rises winding like a snake, its tip searches in ever smaller rounds, draws back, trembles. lash: a whip, the root first, the tip last. slap: it hits the rock, springs back, lies limp, is drawn home. hold: once round the pick, tight, taut to the root; it heaves. cut: the stump jerks back, the piece falls.
// No two are alike: each has its own length, winding, side and pace.
// In the patch's metres (grab-vines-grow.js). vineMove.limb(o: {bed: {p, n}: how it lies, root: [u, v, w], out: [x, y, z]: the way off the rock there, down: [u, v], g(u, v): the rock, r: how thick at the root, die: () -> 0..1}): {step(dt, s), X: its N+1 points, P: M rings [x, y, z] each, F: the ring's side, T: its way, fat: how thick each is (1: as it has grown), sap: 0..1 in each, stand: how far its thorns stand up, open: how far the feelers at its tip are, off: points that have just come off the rock, jolt(x, y, z, k)}.
// s: {st, t: what the rules say it does, and since when (s), tip, aim: patch points or null, hold: {at, along} what it has, turn: 0..1 it has noticed you, you: where you are, wake: 0..1, cut: 0..1: so much of it is there}.
// vineMove.piece(l, from): what was cut off, from ring `from` on: {step(dt), P, F, T, fat, sap, gone}.
const vineMove=(()=>{
  const {min,max,hypot,sin,cos,floor,ceil,abs,PI,exp,sqrt}=Math,N=22,M=56,ease=k=>(k=max(0,min(1,k)),k*k*(3-2*k)),bump=x=>exp(-x*x),mix=(a,b,k)=>a+(b-a)*k;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=v=>{const l=hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  // Rings from the points: drawn through softly; their sides carried along, so that nothing twists.
  function rings(X,P,F,T,first){
    const last=X.length/3-1;for(let k=0;k<M;k++){const e=k/(M-1)*last,i=min(last-1,floor(e)),f=e-i,a=max(0,i-1)*3,b=i*3,c=(i+1)*3,d=min(last,i+2)*3;for(let j=0;j<3;j++){const p0=X[a+j],p1=X[b+j],p2=X[c+j],p3=X[d+j];P[k*3+j]=.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f);}}
    turnings(P,F,T,first);
  }
  function turnings(P,F,T,first){
    let n=first;for(let k=0;k<M;k++){const a=max(0,k-1)*3,b=min(M-1,k+1)*3,t=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],l=hypot(...t);if(l>1e-5)for(let j=0;j<3;j++)T[k*3+j]=t[j]/l;else for(let j=0;j<3;j++)T[k*3+j]=k?T[k*3-3+j]:[0,1,0][j];const x=T[k*3],y=T[k*3+1],z=T[k*3+2],d=n[0]*x+n[1]*y+n[2]*z;let m=[n[0]-x*d,n[1]-y*d,n[2]-z*d];const q=hypot(...m);m=q>1e-4?[m[0]/q,m[1]/q,m[2]/q]:unit(cross(abs(x)<.8?[1,0,0]:[0,1,0],[x,y,z]));F[k*3]=m[0];F[k*3+1]=m[1];F[k*3+2]=m[2];n=m;}
  }
  function limb(o){
    const {root,out,g}=o,die=o.die,A=(a,b)=>a+(b-a)*die(),D=[o.down[0],o.down[1],0],B=new Float32Array(3*(N+1)),X=new Float64Array(3*(N+1)),V=new Float64Array(3*(N+1)),Y=new Float64Array(3*(N+1)),G=new Float64Array(3*(N+1)),P=new Float32Array(3*M),F=new Float32Array(3*M),T=new Float32Array(3*M),fat=new Float32Array(M).fill(1),sap=new Float32Array(M),off=[];
    // Its own ways. W: how wide it winds, waves: how often, pace: how fast, side: which way; seeks: rounds a second; lazy: how late its tip comes.
    const me={W:A(.055,.15),waves:A(.75,1.7),pace:A(.75,1.35),side:die()<.5?-1:1,seeks:A(1.1,2.1),lazy:A(.7,1.25),bow:A(.12,.36),ph:A(0,6.28),breath:A(.55,1.1),lift:A(.05,.13)};
    {const p=o.bed.p,n=o.bed.n;for(let k=0;k<=N;k++){const e=k/N*(n-1),i=min(n-2,floor(e)),f=e-i,x=k/N;for(let j=0;j<3;j++)B[k*3+j]=p[i*3+j]*(1-f)+p[i*3+3+j]*f;
      // (Its last quarter is off the rock: that much of it is awake, always.)
      const q=max(0,(x-.74)/.26);B[k*3+2]+=q*q*(.07+me.lift);}X.set(B);}
    let L0=0;for(let k=0;k<N;k++)L0+=hypot(B[k*3+3]-B[k*3],B[k*3+4]-B[k*3+1],B[k*3+5]-B[k*3+2]);let L=L0,clock=A(0,50),was='rest',standV=0,quake=0,stuck=new Float32Array(N+1).fill(1);
    const bedDir=unit([B[9]-B[0],B[10]-B[1],B[11]-B[2]]),S={X,P,F,T,fat,sap,stand:.12,open:.1,off,me,L0};let from=null,slack=0,wide=me.W;// (wide: how far it winds just now: so wide that all its length has room)
    const put=(k,x,y,z)=>{Y[k*3]=x;Y[k*3+1]=y;Y[k*3+2]=z;};
    // Risen: from the root out and over to its tip, winding. x: 0 the root .. 1; tip: where it is to be; k: how much it draws itself together.
    function risen(x,tip,k,t,q){
      const d=sub(tip,root),l=hypot(...d)||.1,e=[d[0]/l,d[1]/l,d[2]/l],s=unit(cross(e,out)),y=1-x,c1=[0,1,2].map(j=>root[j]+out[j]*(.16+me.bow)+bedDir[j]*.16),c2=[0,1,2].map(j=>tip[j]-e[j]*.30*l+out[j]*(.14+.10*k)-D[j]*.10),a=y*y*y,b=3*y*y*x,c=3*y*x*x,f=x*x*x,w=sin(PI*min(1,x*1.04))**.8*wide*(1+.25*k),g1=6.283*(me.waves*x-t*me.pace*.55)*me.side+me.ph;
      for(let j=0;j<3;j++)q[j]=root[j]*a+c1[j]*b+c2[j]*c+tip[j]*f+s[j]*w*sin(g1)+out[j]*w*.55*cos(g1*1.1+.7);return q;}
    const Q=[0,0,0],R_=[0,0,0];
    function aims(s,h){
      const t=s.t,st=s.st,tip=s.tip;let soft=8,tipsoft=5,zeta=.55,grav=0,lock=null,want=L0;
      if(st==='warn'&&tip&&s.aim){
        const away=unit(sub(tip,s.aim)),k=ease((t-.74)/.2),rho=.13*(1-ease((t-.30)/.42))*ease(t/.25),w=6.283*me.seeks*t*me.side+me.ph,y=unit(cross(away,out)),q=[0,1,2].map(j=>tip[j]+(y[j]*cos(w)+out[j]*.7*sin(w*1.21))*rho+away[j]*.13*k+out[j]*.05*k);
        for(let i=0;i<=N;i++){const x=i/N,m=ease((t*2.5-x*.93)/1.0);risen(x,q,k,t,Q);if(m>.05&&stuck[i]){stuck[i]=0;V[i*3]+=out[0]*.7;V[i*3+1]+=out[1]*.7;V[i*3+2]+=.5+.5*x;if(i%2)off.push([X[i*3],X[i*3+1],X[i*3+2]]);}put(i,mix(B[i*3],Q[0],m),mix(B[i*3+1],Q[1],m),mix(B[i*3+2],Q[2],m));}
        soft=17;tipsoft=11/me.lazy;zeta=.50;want=0;quake=.0006+.0030*k+.0010*ease(t/.3);
      }else if(st==='lash'&&tip){
        const k=min(1,t/.14);if(!from){from=new Float64Array(X);}const d=sub(tip,root),e=unit(d),y=unit(cross(e,out));
        for(let i=0;i<=N;i++){const x=i/N,m=ease(k*1.75-x*.75),z=sin(PI*x)*(1-k),wv=z*me.side*.20*sin(PI*(1.7*x-2.4*k));for(let j=0;j<3;j++)Q[j]=root[j]+d[j]*x+out[j]*(z*.24+.02)+y[j]*wv;put(i,mix(from[i*3],Q[0],m),mix(from[i*3+1],Q[1],m),mix(from[i*3+2],Q[2],m));}
        soft=90;tipsoft=90;zeta=.9;lock=tip;want=0;quake=0;
      }else if(st==='hold'&&s.hold){
        const at=s.hold.at,d=sub(at,root),e=unit(d),y=unit(cross(e,out)),beat=(t*1.35+me.ph)%1,hv=exp(-beat*4.5),am=.026*hv+.03*exp(-t*7);let w=0;for(let i=0;i<=N;i++){const x=i/N,z=sin(PI*x);w=sin(t*52)*am+(.012+.045*(1-hv))*sin(6.283*me.waves*x+me.ph);put(i,root[0]+d[0]*x+y[0]*w*z+D[0]*.02*z*(1-hv),root[1]+d[1]*x+y[1]*w*z+D[1]*.02*z*(1-hv),root[2]+d[2]*x+y[2]*w*z+out[2]*.03*z);}
        soft=46;tipsoft=46;zeta=.55;lock=at;want=0;quake=.0012*hv;
      }else{
        // At home, or on its way there. (Limp at first after a blow that met only rock.)
        const limp=st==='slap'?1:st==='back'?1-ease(t/.4):st==='cut'?max(0,1-t*1.6):0;soft=mix(9.5,4.2,limp)*(st==='cut'?1.3:1);tipsoft=mix(5.2/me.lazy,2.4,limp);zeta=mix(.42,.30,limp);grav=limp*4.5;want=L0*(st==='cut'?mix(.8,1,min(1,t/3)):1);quake=st==='cut'?.004*exp(-t*2.2):0;
        // It goes home winding, not like a pole: big slow waves that run out to its tip and die away.
        slack*=exp(-h*1.15);const side=unit(cross(bedDir,out)),turn=s.turn||0,br=.005+.004*(s.wake||0);for(let i=0;i<=N;i++){const x=i/N,f=max(0,(x-.55)/.45),z=clock*me.breath;let bx=B[i*3]+br*(.4+2.4*f)*sin(z+x*5+me.ph),by=B[i*3+1]+br*(.4+2*f)*sin(z*.83+x*4+me.ph*2),bz=B[i*3+2]+br*(.5+1.4*f)*(1+sin(z*1.21+x*3.3));
          // Its tip lifts and follows you, slowly.
          if(f>0&&turn>.02&&s.you){const v=unit(sub(s.you,[bx,by,bz])),q=f*f*turn;bx+=v[0]*q*.17+q*.035*sin(clock*1.7*me.pace+me.ph);by+=v[1]*q*.17+q*.035*sin(clock*1.33*me.pace+2);bz+=q*(.10+.10*max(0,v[2]));}
          if(slack>.02){const a=slack*sin(PI*min(1,x*.62+.05)),c=6.283*me.waves*.9*x-clock*4.2*me.pace*me.side+me.ph,p=a*.27*sin(c),q=a*.13*(1+cos(c*.83+1));bx+=side[0]*p;by+=side[1]*p;bz+=side[2]*p+q;}
          put(i,bx,by,bz);if(st==='rest'||st==='back'&&t>.3)stuck[i]=1;}
      }
      // As long as the way it is to go; and it winds the wider, the more of it there is.
      if(!want){for(let i=0;i<N;i++)want+=hypot(Y[i*3+3]-Y[i*3],Y[i*3+4]-Y[i*3+1],Y[i*3+5]-Y[i*3+2]);if(st==='warn')wide+=(max(.05,min(.34,wide+(L0*.94-want)*.35))-wide)*(1-exp(-h*9));}else wide+=(me.W-wide)*(1-exp(-h*2));
      L+=(want-L)*(1-exp(-h*(st==='lash'||st==='hold'?60:st==='warn'?12:7)));
      return {soft,tipsoft,zeta,grav,lock};
    }
    function step(dt,s){
      if(s.st!==was){if(s.st==='slap'||s.st==='back'||s.st==='cut')slack=max(slack,s.st==='cut'?.6:1);if(s.st==='slap')for(let i=1;i<=N;i++){const x=i/N;for(let j=0;j<3;j++)V[i*3+j]*=.12;V[i*3+2]+=1.1*x*x;}
        if(s.st==='cut'){const d=unit(sub(root,[X[N*3],X[N*3+1],X[N*3+2]]));for(let i=1;i<=N;i++){const x=i/N;V[i*3]+=d[0]*2.4*x;V[i*3+1]+=d[1]*2.4*x;V[i*3+2]+=1.8*x;}}
        if(s.st==='hold')for(let i=1;i<N;i++)V[i*3+2]+=.8*sin(PI*i/N);if(s.st!=='lash')from=null;was=s.st;}
      // (At rest coarser steps will do.)
      const calm=s.st==='rest',n=max(1,min(14,ceil(dt*(calm?42:120)-1e-6))),h=dt/n,ties=calm?2:4;s={...s,t:s.t-dt};
      for(let q=0;q<n;q++){
        clock+=h;s.t+=h;const a=aims(s,h),l=L/N;
        for(let i=1;i<=N;i++){const x=i/N,w=mix(a.soft,a.tipsoft,x*x),c=2*a.zeta*w;for(let j=0;j<3;j++){const k=i*3+j;G[k]=X[k];V[k]+=((Y[k]-X[k])*w*w-V[k]*c+D[j]*a.grav*x)*h;X[k]+=V[k]*h;}
          if(quake>0)for(let j=0;j<3;j++)X[i*3+j]+=quake*x*sin(clock*(61+j*9)+i*.55+j*2);}
        X[0]=root[0];X[1]=root[1];X[2]=root[2];if(a.lock)for(let j=0;j<3;j++)X[N*3+j]=a.lock[j];
        // It does not stretch (and hardly shrinks).
        for(let it=0;it<ties;it++)for(let i=0;i<N;i++){const p=i*3,dx=X[p+3]-X[p],dy=X[p+4]-X[p+1],dz=X[p+5]-X[p+2],d=hypot(dx,dy,dz)||1e-6,e=(d>l?.9:.18)*(d-l)/d*.5,wa=i===0?0:1,wb=a.lock&&i===N-1?0:1,m=wa+wb?2/(wa+wb):0;X[p]+=dx*e*wa*m;X[p+1]+=dy*e*wa*m;X[p+2]+=dz*e*wa*m;X[p+3]-=dx*e*wb*m;X[p+4]-=dy*e*wb*m;X[p+5]-=dz*e*wb*m;}
        // (Wood: it bends in long curves, never in a corner.)
        for(let it=0;it<2;it++)for(let i=1;i<N;i++)for(let j=0;j<3;j++){const p=i*3+j;X[p]+=((X[p-3]+X[p+3])*.5-X[p])*(i<3?.12:.22);}
        for(let i=1;i<=N;i++){const x=i/N,w=g(X[i*3],X[i*3+1])+o.r*(1-.7*x)*.8;if(X[i*3+2]<w){X[i*3+2]=w;}for(let j=0;j<3;j++)V[i*3+j]=max(-14,min(14,(X[i*3+j]-G[i*3+j])/h));}
      }
      // Sap: pumped up from the root; it swells as it goes by, and stays full. What it has it milks.
      const up=s.t*1.42,st=s.st,k1=1-exp(-dt*9),k2=1-exp(-dt*3.2);for(let k=0;k<M;k++){const x=k/(M-1);let f=1,q=0;if(st==='warn'){const m=ease((up-x)/.22);f=1+.20*m+.42*bump((x-up+.10)/.13);q=m*(.34+.66*ease((s.t-.36)/.46));}else if(st==='lash'){f=1.10;q=1;}else if(st==='hold'){const b=1-(s.t*1.35+.35)%1*1.25;f=1.12+.26*bump((x-b)/.10);q=.75+.25*bump((x-b)/.2);}fat[k]+=(f-fat[k])*(st==='warn'||st==='hold'?1-exp(-dt*22):k1);sap[k]+=(q-sap[k])*(q>sap[k]?1-exp(-dt*16):k2);}
      const want=st==='warn'?ease((s.t-.22)/.45)*1.05:st==='lash'?.35:st==='hold'?.9:.12+.12*(s.turn||0);standV+=((want-S.stand)*240-standV*17)*dt;S.stand=max(0,min(1.25,S.stand+standV*min(dt,.03)));S.open+=((st==='warn'?.25+.75*ease((s.t-.3)/.35):st==='lash'?0:st==='hold'?-.2:.10+.45*(s.turn||0))-S.open)*(1-exp(-dt*(st==='lash'?40:7)));
      rings(X,P,F,T,unit([out[0]+.01,out[1],out[2]]));
      // Once round what it has, and tight.
      if(st==='hold'&&s.hold){const A_=unit(s.hold.along),d=sub(root,s.hold.at),q=dot(d,A_),e1=unit([d[0]-A_[0]*q,d[1]-A_[1]*q,d[2]-A_[2]*q]),e2=cross(A_,e1),gr=ease(s.t/.11),ra=.030+.075*(1-ease(s.t/.17))+.006*sin(min(1,s.t/.3)*PI*2),far=hypot(...d),x0=max(.4,1-.46/(far+.46));for(let k=0;k<M;k++){const x=k/(M-1);if(x<x0){const y=x/x0;const e=y*N,i=min(N-1,floor(e)),f=e-i;for(let j=0;j<3;j++)P[k*3+j]=X[i*3+j]*(1-f)+X[i*3+3+j]*f+(y>.8?e1[j]*ra*(y-.8)/.2:0);continue;}const f=(x-x0)/(1-x0),an=f*6.283*1.35*gr;for(let j=0;j<3;j++)P[k*3+j]=s.hold.at[j]+(e1[j]*cos(an)+e2[j]*sin(an))*(ra+.012*max(0,f-.75))+A_[j]*(f-.4)*.085;}turnings(P,F,T,unit([out[0]+.01,out[1],out[2]]));}
      S.cut=s.cut??1;return S;
    }
    S.step=step;S.jolt=(x,y,z,k)=>{for(let i=1;i<=N;i++){const d=hypot(X[i*3]-x,X[i*3+1]-y,X[i*3+2]-z),q=k*exp(-d*1.6)*(.4+i/N);if(q<.01)continue;V[i*3]+=(X[i*3]-x)/(d+.2)*q*.9;V[i*3+1]+=(X[i*3+1]-y)/(d+.2)*q*.9;V[i*3+2]+=q*1.3;}};
    step(1/60,{st:'rest',t:0,tip:null,aim:null,turn:0,wake:0});return S;
  }
  // What was cut off: it falls, turning, bends as it falls, and dries up.
  function piece(l,from,down,die){
    const n=9,X=new Float64Array(3*(n+1)),V=new Float64Array(3*(n+1)),P=new Float32Array(3*M),F=new Float32Array(3*M),T=new Float32Array(3*M),fat=new Float32Array(M),sap=new Float32Array(M),S={P,F,T,fat,sap,stand:l.stand,open:l.open,t:0,gone:false,cut:1,from};
    for(let k=0;k<=n;k++){const i=min(M-1,from+floor((M-1-from)*k/n));for(let j=0;j<3;j++)X[k*3+j]=l.P[i*3+j];}const len=[];for(let k=0;k<n;k++)len.push(max(.01,hypot(X[k*3+3]-X[k*3],X[k*3+4]-X[k*3+1],X[k*3+5]-X[k*3+2])));
    const r=[0,1,2].map(()=>(die()-.5)*1.6);for(let k=0;k<=n;k++){const y=k/n-.5;V[k*3]=r[0]+r[1]*3*y;V[k*3+1]=r[2]*.8+.6;V[k*3+2]=1.1+die()*.5+r[2]*2.4*y;}const s0=Float32Array.from(l.sap),f0=Float32Array.from(l.fat);
    S.step=dt=>{S.t+=dt;const m=max(1,min(10,ceil(dt*120))),h=dt/m;for(let q=0;q<m;q++){const O=Float64Array.from(X);for(let k=0;k<=n;k++){V[k*3]+=down[0]*9.2*h;V[k*3+1]+=down[1]*9.2*h;for(let j=0;j<3;j++){V[k*3+j]*=1-.35*h;X[k*3+j]+=V[k*3+j]*h;}}for(let it=0;it<5;it++)for(let k=0;k<n;k++){const p=k*3,dx=X[p+3]-X[p],dy=X[p+4]-X[p+1],dz=X[p+5]-X[p+2],d=hypot(dx,dy,dz)||1e-6,e=(d-len[k])/d*.5;X[p]+=dx*e;X[p+1]+=dy*e;X[p+2]+=dz*e;X[p+3]-=dx*e;X[p+4]-=dy*e;X[p+5]-=dz*e;}for(let k=0;k<X.length;k++)V[k]=(X[k]-O[k])/h;}
      // (Its rings: those before the cut lie all in one place, thin as nothing.)
      const Z=new Float32Array(3*M),A_=new Float32Array(3*M),B_=new Float32Array(3*M);rings(X,Z,A_,B_,[.1,.2,1]);for(let k=0;k<M;k++){const e=k<from?0:round_((k-from)/(M-1-from)*(M-1));for(let j=0;j<3;j++){P[k*3+j]=Z[e*3+j];F[k*3+j]=A_[e*3+j];T[k*3+j]=B_[e*3+j];}fat[k]=k<from?0:f0[k]*(k===from?.55:1)*(1-.25*min(1,S.t/2));sap[k]=s0[k]*exp(-S.t*2.5);}S.stand=max(.05,S.stand-dt*.8);S.open=max(0,S.open-dt);S.gone=S.t>3.4;return S;};
    const round_=Math.round;S.step(1/240);return S;
  }
  return {N,M,limb,piece,ease};
})();
if(typeof module!=='undefined')module.exports={vineMove};
