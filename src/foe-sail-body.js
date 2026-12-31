'use strict';
// THE SAIL, ITS BODY (pure, Node-tested): a knot, three long limbs, and a skin between them that is a real cloth: it fills with air, folds, flaps, hangs limp. (Its rules: foe-sail.js; light and stuffs: foe-sail-light.js; how it is drawn: foe-sail-look.js.)
// sailKit: numbers and ways. sailForm: how it is made (metres): LONG: a limb; angle(o, curl, s): how far a limb leans from its axis at s (0 knot .. 1 tip): o: 0 shut like a bud, 1 wide, 1.4 turned over; curl: tips drawn in.
// sailBody(seed): one of them, alive: .lead(where its rules want it), .step(dt), .form(): its triangles now. The rules lead only the knot, the axis and how open it is; limbs and skin follow by their own weight, by the air and by what they touch.
const sailKit=(()=>{
  const {min,max,hypot,sin,cos,floor,sqrt}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],clamp=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);};
  const hash=(x,y=0,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // A way (unit) turned towards another, by no more than a rad.
  function turned(f,to,a){const k=clamp(dot(f,to),-1,1),g=Math.acos(k);if(g<=a||g<1e-4)return to.slice();let s=sub(to,mul(f,k));if(len(s)<1e-4)s=Math.abs(f[1])<.9?cross(f,[0,1,0]):cross(f,[1,0,0]);return unit(add(mul(f,cos(a)),unit(s),sin(a)));}
  return {add,sub,mul,dot,cross,len,unit,mix,mix3,clamp,ease,hash,noise,turned,hypot};
})();

const sailForm=(()=>{
  const {sin,pow,exp,PI}=Math,{mix,noise}=sailKit,LONG=3.5,K=12,NU=14,NV=12,RING=14;
  const angle=(o,curl,s)=>mix(.34-.62*s,1.12+.50*s-curl*1.5*pow(s,2.2),o)+.05*sin(s*7)*o;
  // How thick a limb is: two knuckles, a thin point.
  const fat=s=>(.215*pow(1-s,.62)+.019)*(1+.17*exp(-pow((s-.46)/.07,2))+.11*exp(-pow((s-.74)/.05,2)));
  // How far out the skin reaches along the limbs, at a across from one limb to the next: its hem is hollowed.
  const hem=a=>.955-.22*pow(sin(a*PI),.85),torn=(i,a)=>.030*(noise(a*9+i*31,3,7)-.5)*sin(a*PI)*2+(i===1?-.10*exp(-pow((a-.63)/.045,2)):i===2?-.07*exp(-pow((a-.30)/.035,2)):0);/* (two old tears) */
  return {LONG,K,NU,NV,RING,ROOT:.12,angle,fat,hem:(i,a)=>hem(a)+torn(i,a),STUFF:{LIMB:0,SKIN:1,HEART:2,LID:3,CLAW:4,HEM:5,KNOT:6}};
})();

function sailBody(seed=1){
  const {add,sub,mul,dot,cross,len,unit,mix,mix3,clamp,ease,hash,noise}=sailKit,{sin,cos,min,max,sqrt,exp,PI,abs,pow,ceil}=Math,F=sailForm,{LONG,K,NU,NV,ROOT,angle,fat}=F,SEG=LONG/K,U1=NU+1,V1=NV+1,W1=U1*V1;
  const lp=new Float64Array(9*(K+1)),lv=new Float64Array(9*(K+1)),lt=new Float64Array(9*(K+1)),lt0=new Float64Array(9*(K+1)),cp=new Float64Array(9*W1),cv=new Float64Array(9*W1),co=new Float64Array(9*W1),cn=new Float64Array(9*W1);
  // ---------- the skin's own measure: as it lies between the limbs, wide open, and a tenth more: so it can fill ----------
  const SV=[],s0=[],free=new Uint8Array(3*W1);for(let v=0;v<=NV;v++)SV.push(v/NV);
  const curve=(o,curl)=>{const l=[[ROOT,0]];let r=ROOT,z=0;for(let k=0;k<K;k++){const a=angle(o,curl,(k+.5)/K);r+=sin(a)*SEG;z+=cos(a)*SEG;l.push([r,z]);}return l;};
  const REST={},SLACK=1.10,cons=[],slack=t=>1.12-.16*t**5;/* (its hem is a cord, drawn a little tight: it holds the skin out) */{
    const l=curve(1,.1),at=s=>{const q=min(K-.001,s*K),k=q|0;return [mix(l[k][0],l[k+1][0],q-k),mix(l[k][1],l[k+1][1],q-k)];},p0=[];
    for(let i=0;i<3;i++)for(let v=0;v<=NV;v++)for(let u=0;u<=NU;u++){const a=u/NU,s=.035+SV[v]*(F.hem(i,a)-.035),[r,z]=at(s),q=[r*cos(i*2*PI/3),r*sin(i*2*PI/3),z],e=[r*cos((i+1)*2*PI/3),r*sin((i+1)*2*PI/3),z];s0.push(s);p0.push(mix3(q,e,a));free[i*W1+v*U1+u]=u>0&&u<NU&&v>0?1:0;}
    // [a, b, length, kind]: across, along, aslant; every second one: only never shorter than so much (it does not fold like paper).
    const tie=(a,b,k,kind)=>cons.push([a,b,len(sub(p0[a],p0[b]))*k,kind]);
    for(let i=0;i<3;i++)for(let v=0;v<=NV;v++)for(let u=0;u<=NU;u++){const a=i*W1+v*U1+u;if(u<NU&&v>0)tie(a,a+1,slack(v/NV),0);if(v<NV&&u>0&&u<NU)tie(a,a+U1,1.0,2);if(u<NU&&v<NV){if((u+v)&1)tie(a,a+U1+1,1.06,0);else tie(a+1,a+U1,1.06,0);}if(u<NU-1&&v>1)tie(a,a+2,SLACK*.62,1);if(v<NV-1&&u>0&&u<NU)tie(a,a+2*U1,.70,1);}
    REST.p0=p0;}
  const M=cons.length,ca=new Int32Array(M),cb=new Int32Array(M),cl=new Float64Array(M),ck=new Uint8Array(M),wa=new Float64Array(M),wb=new Float64Array(M);{let n=0;for(const [a,b,l,k] of cons){const x=free[a],y=free[b];if(!x&&!y)continue;ca[n]=a*3;cb[n]=b*3;cl[n]=l;ck[n]=k;wa[n]=x/(x+y);wb[n]=y/(x+y);n++;}cons.length=n;}
  // ---------- where it is led ----------
  // p: its knot, a: its axis (the way its limbs point), x: where limb 0 leaves it; o, curl: how open; fill: it blows its skin up (m/s2, away from its open side); stiff: 1 alive .. 0 limp; hold: null or three places its claws hold on to; wind: the air; tense 0..1: how hard its limbs are held; ball: {p, r}: the climber's head, wrapped round it; rock(x, y, z): metres to the rock, n: its way out there: only while it touches it.
  const B={p:[0,0,0],a:[0,0,1],x:[1,0,0],o:0,curl:.12,fill:0,stiff:1,hold:null,wind:[0,0,0],ball:null,tense:0,rock:null,n:[0,0,1],bare:0,pulse:0,g:9.8,clock:hash(seed,3)*50,v:[0,0,0],calm:0};
  const now={p:[0,0,0],a:[0,0,1],x:[1,0,0]},to={p:[0,0,0],a:[0,0,1],x:[1,0,0],o:0,curl:.12};
  B.lead=q=>{Object.assign(B,q);const x=sub(B.x,mul(B.a,dot(B.x,B.a)));if(len(x)>.05)B.x=unit(x);else B.x=unit(cross(B.a,abs(B.a[1])<.9?[0,1,0]:[1,0,0]));};
  function aim(P,A,X,o,curl){const Y=cross(A,X),l=curve(o,curl),w=o<.3?1:max(0,1-(o-.3)*2);
    for(let i=0;i<3;i++)for(let k=0;k<=K;k++){const s=k/K,q=i*2*PI/3+(.10*sin(s*3+i)*s+.05*sin(B.clock*2.1+i*2.3)*s)*(1-w),c=cos(q),d=sin(q),[r,z]=l[k],j=(i*(K+1)+k)*3;for(let m=0;m<3;m++)lt[j+m]=P[m]+(X[m]*c+Y[m]*d)*r+A[m]*z;}}
  // Where the skin holds on to limbs and knot.
  function seams(vel,h){for(let i=0;i<3;i++){const A=i*(K+1),D=(i+1)%3*(K+1);
    for(let v=0;v<=NV;v++)for(const [u,L] of [[0,A],[NU,D]]){const n=i*W1+v*U1+u,q=min(K-.001,s0[n]*K),k=q|0,f=q-k,j=(L+k)*3,e=n*3;for(let m=0;m<3;m++)cp[e+m]=lp[j+m]*(1-f)+lp[j+3+m]*f;}
    for(let u=1;u<NU;u++){const a=u/NU,e=(i*W1+u)*3,p=(i*W1)*3,q=(i*W1+NU)*3;let x=mix(cp[p],cp[q],a),y=mix(cp[p+1],cp[q+1],a),z=mix(cp[p+2],cp[q+2],a);const k=.45*sin(a*PI);cp[e]=x+(x-now.p[0])*k;cp[e+1]=y+(y-now.p[1])*k;cp[e+2]=z+(z-now.p[2])*k;}}}
  // The skin's ways out: away from its open side.
  function ways(){for(let i=0;i<3;i++)for(let v=0;v<=NV;v++)for(let u=0;u<=NU;u++){const n=i*W1+v*U1+u,a=(u<NU?n+1:n)*3,b=(u>0?n-1:n)*3,c=(v<NV?n+U1:n)*3,d=(v>0?n-U1:n)*3,x1=cp[a]-cp[b],y1=cp[a+1]-cp[b+1],z1=cp[a+2]-cp[b+2],x2=cp[c]-cp[d],y2=cp[c+1]-cp[d+1],z2=cp[c+2]-cp[d+2];let x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;const l=sqrt(x*x+y*y+z*z)||1;cn[n*3]=x/l;cn[n*3+1]=y/l;cn[n*3+2]=z/l;}}
  function sub_(h){
    const st=B.stiff,g=B.g,w=B.wind,t=B.clock;lt0.set(lt);aim(now.p,now.a,now.x,to.o,to.curl);
    // ---------- limbs: each joint swings about where it is wanted, the farther out the softer ----------
    for(let i=0;i<3;i++){const L=i*(K+1)*3;for(let k=0;k<=K;k++){const j=L+k*3,s=k/K;if(k<1){for(let m=0;m<3;m++){lv[j+m]=(lt[j+m]-lp[j+m])/h;lp[j+m]=lt[j+m];}continue;}
        const om=(64*pow(1-s,1.2)+12)*(1+.9*B.tense)*(st<1?mix(k<3?.5:.10,1,st):1),z=st<1?mix(.12,.36,st):.36+.34*B.tense,c=1/(1+2*z*om*h+om*om*h*h),rx=w[0]-lv[j],ry=w[1]-lv[j+1],rz=w[2]-lv[j+2],dr=.30*s*sqrt(rx*rx+ry*ry+rz*rz)*h,dk=dr/(1+dr);
        for(let m=0;m<3;m++){const T=lt[j+m],vT=clamp((T-lt0[j+m])/h,-60,60);let v=lv[j+m]+((m===0?rx:m===1?ry:rz)*dk);if(m===1)v-=g*h*(1-st)*(st<1?1:0);const e=lp[j+m]-T,vr=(v-vT-h*om*om*e)*c;lv[j+m]=lp[j+m];lp[j+m]=T+e+h*vr;}}
      // (lv holds the old places here.) Its bones keep their length.
      const hold=B.hold&&B.hold[i];if(hold)for(let m=0;m<3;m++)lp[L+K*3+m]=hold[m];
      for(let it=0;it<(hold?6:2);it++)for(let q=0;q<K;q++){const k=hold&&it&1?K-1-q:q,a=L+k*3,b=a+3,x=lp[b]-lp[a],y=lp[b+1]-lp[a+1],z=lp[b+2]-lp[a+2],d=sqrt(x*x+y*y+z*z)||1e-6,f=(d-SEG)/d,ka=k<1?0:hold?(k+1===K?1:.5):.12,kb=hold&&k+1===K?0:1-ka;lp[a]+=x*f*ka;lp[a+1]+=y*f*ka;lp[a+2]+=z*f*ka;lp[b]-=x*f*kb;lp[b+1]-=y*f*kb;lp[b+2]-=z*f*kb;}
      if(B.ball)for(let k=2;k<=K;k++){const j=L+k*3;out(lp,j,B.ball.p,B.ball.r+fat(k/K));}
      if(B.rock)for(let k=1;k<=K;k++){const j=L+k*3,f=B.rock(lp[j],lp[j+1],lp[j+2])-fat(k/K)*.8;if(f<0)for(let m=0;m<3;m++)lp[j+m]-=B.n[m]*f;}
      for(let k=1;k<=K;k++){const j=L+k*3;for(let m=0;m<3;m++){const old=lv[j+m];lv[j+m]=clamp((lp[j+m]-old)/h,-60,60);}}
    }
    // ---------- skin ----------
    ways();const fill=B.fill,tuck=max(0,1-to.o/.42)*st*(1-B.tense),P=now.p,A=now.a,sp=sqrt(w[0]*w[0]+w[1]*w[1]+w[2]*w[2]),gust=.35+.10*(sp+len(B.v));
    for(let n=0;n<3*W1;n++){if(!free[n])continue;const e=n*3,x=cp[e],y=cp[e+1],z=cp[e+2];
      // The air it meets: never quite even: that makes it flap.
      const q=t*5.3,wx=w[0]+gust*(sin(x*2.1+q)+sin(z*3.7-q*1.7+y)),wy=w[1]+gust*(sin(y*2.4-q*1.3)+sin(x*3.1+q*1.9)),wz=w[2]+gust*(sin(z*2.2+q*1.1)+sin(y*3.3-q*2.1+x));
      const nx=cn[e],ny=cn[e+1],nz=cn[e+2];let vx=cv[e],vy=cv[e+1],vz=cv[e+2];const wn=(wx-vx)*nx+(wy-vy)*ny+(wz-vz)*nz,f=wn*(1-exp(-1.5*abs(wn)*h))+fill*h;
      vx+=nx*f;vy+=ny*f-g*h;vz+=nz*f;
      if(tuck>0){const rx=x-P[0],ry=y-P[1],rz=z-P[2],k=rx*A[0]+ry*A[1]+rz*A[2],c=22*tuck*h;vx-=(rx-A[0]*k)*c;vy-=(ry-A[1]*k)*c;vz-=(rz-A[2]*k)*c;}
      co[e]=x;co[e+1]=y;co[e+2]=z;cp[e]=x+vx*h;cp[e+1]=y+vy*h;cp[e+2]=z+vz*h;}
    seams();const N=cons.length;
    for(let it=0;it<6;it++){const back=it&1;for(let i=0;i<N;i++){const c=back?N-1-i:i,a=ca[c],b=cb[c],x=cp[b]-cp[a],y=cp[b+1]-cp[a+1],z=cp[b+2]-cp[a+2],d2=x*x+y*y+z*z,l=cl[c];const k=ck[c];if(k===1?d2>=l*l||it%3>0:k===0&&d2<=l*l&&d2>l*l*.72)continue;/* (a skin: it holds against pulling, it gives way to pushing; along the limbs it has threads that hold both ways) */const d=sqrt(d2)||1e-6,f=(k===1?.35:d2>l*l?1:k===2?.5:.12)*(d-l)/d,p=f*wa[c],q=f*wb[c];cp[a]+=x*p;cp[a+1]+=y*p;cp[a+2]+=z*p;cp[b]-=x*q;cp[b+1]-=y*q;cp[b+2]-=z*q;}}
    const ball=B.ball,rock=B.rock,R=B.n,keep=1-.35*h*(st<1?1:1.6);
    for(let n=0;n<3*W1;n++){if(!free[n])continue;const e=n*3;if(ball)out(cp,e,ball.p,ball.r);if(rock){const f=rock(cp[e],cp[e+1],cp[e+2])-.035;if(f<0){cp[e]-=R[0]*f;cp[e+1]-=R[1]*f;cp[e+2]-=R[2]*f;}}
      for(let m=0;m<3;m++)cv[e+m]=clamp((cp[e+m]-co[e+m])/h,-45,45)*keep;}
  }
  function out(a,e,c,r){const x=a[e]-c[0],y=a[e+1]-c[1],z=a[e+2]-c[2],d=sqrt(x*x+y*y+z*z);if(d<r&&d>1e-6){const k=r/d;a[e]=c[0]+x*k;a[e+1]=c[1]+y*k;a[e+2]=c[2]+z*k;}}
  // calm: it hangs asleep: half as finely.
  B.step=(dt,calm=false)=>{
    if(!(dt>0))return;const n=min(6,max(1,ceil(dt*(calm?45:115)))),h=min(dt,.05)/n,p0=now.p.slice(),a0=now.a.slice(),x0=now.x.slice(),o0=to.o,c0=to.curl;B.v=mul(sub(B.p,p0),1/max(dt,1e-3));
    for(let i=1;i<=n;i++){const k=i/n;now.p=mix3(p0,B.p,k);now.a=unit(mix3(a0,B.a,k));let x=mix3(x0,B.x,k);x=sub(x,mul(now.a,dot(x,now.a)));now.x=len(x)>.05?unit(x):B.x;to.o=mix(o0,B.o,k);to.curl=mix(c0,B.curl,k);B.clock+=h;sub_(h);}
  };
  // Set down somewhere else, at once: at rest there.
  B.set=(n=50)=>{now.p=B.p.slice();now.a=B.a.slice();now.x=B.x.slice();to.o=B.o;to.curl=B.curl;aim(now.p,now.a,now.x,to.o,to.curl);lp.set(lt);lv.fill(0);cv.fill(0);seams();for(let i=0;i<3;i++)for(let v=1;v<=NV;v++)for(let u=1;u<NU;u++){const n=i*W1+v*U1+u,e=n*3,a=u/NU,k=.35*sin(a*PI)*(1-min(1,to.o)),y=mix3(B.limb(i,s0[n]),B.limb((i+1)%3,s0[n]),a),r=sub(y,now.p),d=dot(r,now.a);for(let m=0;m<3;m++)cp[e+m]=y[m]-(r[m]-now.a[m]*d)*k;}ways();for(let i=0;i<n;i++)B.step(1/60);};
  // Struck by a ball that does not go through: a dent, a wave runs out from it.
  B.dent=(at,d,k=1)=>{for(let n=0;n<3*W1;n++){if(!free[n])continue;const e=n*3,r=Math.hypot(cp[e]-at[0],cp[e+1]-at[1],cp[e+2]-at[2]);if(r<.8){const q=13*k*(1-r/.8)**2;for(let m=0;m<3;m++)cv[e+m]+=d[m]*q;}}for(let i=0;i<9*(K+1);i+=3){if(i%((K+1)*3)<6)continue;const r=Math.hypot(lp[i]-at[0],lp[i+1]-at[1],lp[i+2]-at[2]);if(r<.9){const q=9*k*(1-r/.9);for(let m=0;m<3;m++)lv[i+m]+=d[m]*q;}}};
  // A place on limb i at s; the heart (its middle, how large it is just now).
  B.limb=(i,s)=>{const q=min(K-.001,s*K),k=q|0,f=q-k,j=(i*(K+1)+k)*3;return [0,1,2].map(m=>lp[j+m]*(1-f)+lp[j+3+m]*f);};
  B.heart=()=>add(now.p,now.a,.14+.15*B.bare);
  B.now=now;B.skin=cp;B.ok=()=>{for(let i=0;i<cp.length;i++)if(!(abs(cp[i])<1e7))return false;for(let i=0;i<lp.length;i++)if(!(abs(lp[i])<1e7))return false;return true;};
  // The skin is as wide open as it can be? (Longest tie against its own length.)
  B.strain=()=>{let m=0;for(let c=0;c<cons.length;c++)if(ck[c]!==1){const a=ca[c],b=cb[c];m=max(m,Math.hypot(cp[a]-cp[b],cp[a+1]-cp[b+1],cp[a+2]-cp[b+2])/cl[c]);}return m;};
  // Where a ray (unit d) meets it: {t, n, what: 'limb' | 'skin' | 'heart'} or null. r: the heart's.
  // r: how large the heart is to a ball (0: it lies hidden): only through its open side.
  B.ray=(o,d,r=0)=>{
    let t=Infinity,n=null,what='';{const w=sub(o,now.p),k=dot(w,d);if(dot(w,w)-k*k>(LONG+.6)**2)return null;}
    const egg=(c,R)=>{const w=sub(o,c),b=dot(w,d),e=dot(w,w)-R*R,q=b*b-e;return q>=0&&b<0?max(0,-b-sqrt(q)):Infinity;};
    {const k=egg(now.p,.28);if(k<t){t=k;n=unit(sub(add(o,d,t),now.p));what='limb';}}
    for(let i=0;i<3;i++)for(let k=0;k<K;k++){const j=(i*(K+1)+k)*3,a=[lp[j],lp[j+1],lp[j+2]],e=sub([lp[j+3],lp[j+4],lp[j+5]],a),w=sub(o,a),E=dot(e,e),b=dot(d,e),c=dot(d,w),f=dot(e,w),D=E-b*b,u=D>1e-9?clamp((f-b*c)/D):0,T=b*u-c;if(!(T>0)||T>t)continue;const p=add(o,d,T),q=add(a,e,u);if(len(sub(p,q))<fat((k+u)/K)){t=T;n=unit(sub(p,q));what='limb';}}
    for(let i=0;i<3;i++)for(let v=0;v<NV;v++)for(let u=0;u<NU;u++){const a=i*W1+v*U1+u;for(const [p,q,s] of [[a,a+1,a+U1],[a+1,a+U1+1,a+U1]]){const x=p*3,y=q*3,z=s*3,e=[cp[y]-cp[x],cp[y+1]-cp[x+1],cp[y+2]-cp[x+2]],f=[cp[z]-cp[x],cp[z+1]-cp[x+1],cp[z+2]-cp[x+2]],h=cross(d,f),k=dot(e,h);if(abs(k)<1e-10)continue;const w=[o[0]-cp[x],o[1]-cp[x+1],o[2]-cp[x+2]],U=dot(w,h)/k;if(U<0||U>1)continue;const g=cross(w,e),V=dot(d,g)/k;if(V<0||U+V>1)continue;const T=dot(f,g)/k;if(T>0&&T<t){t=T;n=unit(cross(e,f));if(dot(n,d)>0)n=mul(n,-1);what='skin';}}}
    // (What is close round it does not hide it: whoever sees it red before him hits it.)
    if(r>0&&dot(d,now.a)<-.25){const c=B.heart(),k=egg(c,r);if(k<Infinity&&t>k-.55){t=k;n=unit(sub(add(o,d,k),c));what='heart';}}
    return t<Infinity?{t,n,what}:null;
  };

  // ---------- its triangles ----------
  // The skin twice as fine as it is reckoned, limbs, knot, heart, lids, claws, the cord in its hem. P, N: new at each form(); Q: [across, along: metres on it, metres to an edge, stuff], T: [which 0..1, along the limbs 0..1, thickness, -]: made once; S: how slack the skin is just now, across and along.
  const S=F.STUFF,fu=NU*2,fv=NV*2,FU=fu+1,FV=fv+1,RN=F.RING,LR=K*2+1,HB=5,PQ=[],TT=[],II=[],own={};
  const vert=(q,t)=>{PQ.push(...q);TT.push(...t);return PQ.length/4-1;},grid=(o,m,n,flip=false)=>{for(let j=0;j<n-1;j++)for(let i=0;i<m-1;i++){const a=o+j*m+i;if(flip)II.push(a,a+1,a+m,a+1,a+m+1,a+m);else II.push(a,a+m,a+1,a+1,a+m,a+m+1);}};
  own.skin=0;for(let i=0;i<3;i++){const o=PQ.length/4;for(let v=0;v<FV;v++)for(let u=0;u<FU;u++){const a=u/fu,h=F.hem(i,a),s=.035+v/fv*(h-.035);vert([(a-.5)*s*LONG*1.7,s*LONG,min((1-v/fv)*h*LONG,9),S.SKIN],[.2+i*.3,s,min(a,1-a)*2,0]);}grid(o,FU,FV,true);}
  own.limb=PQ.length/4;for(let i=0;i<3;i++){const o=PQ.length/4;for(let k=0;k<LR;k++)for(let m=0;m<=RN;m++){const s=k/(LR-1),a=m/RN*2*PI;vert([a*.16,s*LONG,.4,S.LIMB],[.3+i*.2,s,a/(2*PI),0]);}grid(o,RN+1,LR,true);}
  own.claw=PQ.length/4;for(let i=0;i<3;i++){const o=PQ.length/4;for(let k=0;k<6;k++)for(let m=0;m<=7;m++)vert([m*.02,k*.05,.05,S.CLAW],[.3+i*.2,k/5,0,0]);grid(o,8,6,true);}
  own.hem=PQ.length/4;for(let i=0;i<3;i++){const o=PQ.length/4;for(let u=0;u<FU;u++)for(let m=0;m<=HB;m++)vert([u/fu*4,m*.02,.02,S.HEM],[.2+i*.3,F.hem(i,u/fu),0,0]);grid(o,HB+1,FU,true);}
  const KN=[11,19];own.knot=PQ.length/4;for(let j=0;j<KN[0];j++)for(let m=0;m<KN[1];m++)vert([m/(KN[1]-1)*1.3,j/(KN[0]-1)*.6,.3,S.KNOT],[.7,0,j/(KN[0]-1),0]);grid(own.knot,KN[1],KN[0],true);
  const HE=[13,20];own.heart=PQ.length/4;for(let j=0;j<HE[0];j++)for(let m=0;m<HE[1];m++)vert([m/(HE[1]-1)*1.6,j/(HE[0]-1)*.8,.3,S.HEART],[.5,0,j/(HE[0]-1),0]);grid(own.heart,HE[1],HE[0],true);
  const LI=[7,9];own.lid=PQ.length/4;for(let i=0;i<3;i++){const o=PQ.length/4;for(let j=0;j<LI[0];j++)for(let m=0;m<LI[1];m++){const e=abs(m/(LI[1]-1)*2-1);vert([(m/(LI[1]-1)-.5)*.42,j/(LI[0]-1)*.40,min((1-e)*.2,(1-j/(LI[0]-1))*.4),S.LID],[.4+i*.1,0,j/(LI[0]-1),0]);}grid(o,LI[1],LI[0]);}
  const VN=PQ.length/4,PP=new Float32Array(VN*3),NN=new Float32Array(VN*3),SS=new Float32Array(VN*2);
  // (What never changes: the round of a limb, its bumps, how thick the cord in its hem is.)
  const RC=[],RS=[],BUMP=new Float64Array(3*LR*(RN+1)),CORD=new Float64Array(3*FU);for(let m=0;m<=RN;m++){RC.push(cos(m/RN*2*PI));RS.push(sin(m/RN*2*PI));}for(let i=0;i<3;i++){for(let k=0;k<LR;k++)for(let m=0;m<=RN;m++){const s=k/(LR-1),a=m/RN*2*PI;BUMP[(i*LR+k)*(RN+1)+m]=1+.07*sin(a*3+s*9)*(1-s)+.10*(noise(s*14+i*7,a*1.3,5)-.5);}for(let u=0;u<FU;u++)CORD[i*FU+u]=.013+.008*noise(u*.7,i,3);}
  const tmp=new Float64Array(FU*FV*3);
  const LOOSE=new Float64Array(3*W1);for(let n=0;n<3*W1;n++)if(n%U1<NU){const r=len(sub(REST.p0[n],REST.p0[n+1]))*SLACK;LOOSE[n]=r>.01?1/r:0;}
  function sheet(i,o){
    // (Between its joints it is round: each new place from the four nearest.)
    const B0=i*W1*3,R=U1*3,T=FU*3;for(let v=0;v<=NV;v++)for(let u=0;u<NU;u++){const e=(v*2*FU+u*2)*3,b=B0+v*R+u*3,a=u?b-3:b,c=b+3,d=u<NU-1?b+6:c;for(let m=0;m<3;m++){tmp[e+m]=cp[b+m];tmp[e+3+m]=(9*(cp[b+m]+cp[c+m])-cp[a+m]-cp[d+m])*.0625;}if(u===NU-1)for(let m=0;m<3;m++)tmp[e+6+m]=cp[c+m];}
    for(let v=0;v<NV;v++){const e=(v*2+1)*T,a=v*2*T,b=a+2*T,c=v?a-2*T:a,d=v<NV-1?b+2*T:b;for(let k=0;k<T;k++)tmp[e+k]=(9*(tmp[a+k]+tmp[b+k])-tmp[c+k]-tmp[d+k])*.0625;}
    for(let v=0,n=0;v<FV;v++){const up=v<fv?T:0,dn=v>0?T:0;for(let u=0;u<FU;u++,n++){const e=n*3,a=u<fu?e+3:e,b=u>0?e-3:e,c=e+up,d=e-dn,x1=tmp[a]-tmp[b],y1=tmp[a+1]-tmp[b+1],z1=tmp[a+2]-tmp[b+2],x2=tmp[c]-tmp[d],y2=tmp[c+1]-tmp[d+1],z2=tmp[c+2]-tmp[d+2],x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2,l=1/(sqrt(x*x+y*y+z*z)||1),w=(o+n)*3;PP[w]=tmp[e];PP[w+1]=tmp[e+1];PP[w+2]=tmp[e+2];NN[w]=x*l;NN[w+1]=y*l;NN[w+2]=z*l;}}
    // How slack it is, across: told for each of its own meshes.
    for(let v=0;v<=NV;v++)for(let u=0;u<=NU;u++){const n=i*W1+v*U1+min(u,NU-1),j=n*3,q=LOOSE[n],x=cp[j]-cp[j+3],y=cp[j+1]-cp[j+4],z=cp[j+2]-cp[j+5],k=q?min(1,sqrt(x*x+y*y+z*z)*q):1,t=(o+v*2*FU+u*2)*2;SS[t]=k;SS[t+1]=1;if(u<NU){SS[t+2]=k;SS[t+3]=1;}if(v<NV){SS[t+FU*2]=k;SS[t+FU*2+1]=1;if(u<NU){SS[t+FU*2+2]=k;SS[t+FU*2+3]=1;}}}
  }
  const cat=(a,b,c,d,f,m)=>{const g=f*f,h=g*f;return .5*(2*lp[b+m]+(-lp[a+m]+lp[c+m])*f+(2*lp[a+m]-5*lp[b+m]+4*lp[c+m]-lp[d+m])*g+(-lp[a+m]+3*lp[b+m]-3*lp[c+m]+lp[d+m])*h);};
  // org: from where it is told (so that its numbers stay small).
  B.form=(org=null)=>{
    const {p:P,a:A,x:X}=now,Y=cross(A,X),put=(w,p,n)=>{w*=3;PP[w]=p[0];PP[w+1]=p[1];PP[w+2]=p[2];NN[w]=n[0];NN[w+1]=n[1];NN[w+2]=n[2];};
    for(let i=0;i<3;i++)sheet(i,own.skin+i*FU*FV);
    // Limbs: rings along them; x: towards the skin on both sides of it, there it is a little broader.
    for(let i=0;i<3;i++){const L=i*(K+1)*3,l=[];for(let k=0;k<LR;k++){const c=k>>1,j=min(c,K-1),f=c>K-1?1:(k&1)*.5,a=L+max(0,j-1)*3,b=L+j*3,d=L+(j+1)*3,e=L+min(K,j+2)*3;l.push([cat(a,b,d,e,f,0),cat(a,b,d,e,f,1),cat(a,b,d,e,f,2)]);}
      const q=i*2*PI/3;let x=add(mul(X,-sin(q)),Y,cos(q)),d;for(let k=0;k<LR;k++){const s=k/(LR-1);d=unit(sub(l[min(LR-1,k+1)],l[max(0,k-1)]));x=unit(add(x,d,-dot(x,d)));const y=cross(d,x),r=fat(s);
        const w=1.22*(1-.4*s),q0=l[k],[x0,x1,x2]=x,[y0,y1,y2]=y;for(let m=0,o=(i*LR+k)*(RN+1);m<=RN;m++,o++){const c=RC[m],e=RS[m],rr=r*BUMP[o],u=c*rr*w,v=e*rr*.94,a=c/w,b=e*w,z=1/sqrt(a*a+b*b),j=(own.limb+o)*3;PP[j]=q0[0]+x0*u+y0*v;PP[j+1]=q0[1]+x1*u+y1*v;PP[j+2]=q0[2]+x2*u+y2*v;NN[j]=(x0*a+y0*b)*z;NN[j+1]=(x1*a+y1*b)*z;NN[j+2]=(x2*a+y2*b)*z;}}
      // Its claw: a hook, bent in towards the axis.
      const inw=unit(sub(sub(add(P,A,LONG*.6),l[LR-1]),mul(d,dot(sub(add(P,A,LONG*.6),l[LR-1]),d))));for(let k=0;k<6;k++){const t=k/5,c=add(add(l[LR-1],d,-.05+.21*sin(t*1.5)),inw,.14*(1-cos(t*1.6))),e=unit(add(mul(d,cos(t*1.5)),inw,sin(t*1.5))),g=unit(cross(e,inw)),h=cross(g,e),r=.024*pow(1-t,.7)+.0015;for(let m=0;m<=7;m++){const a=m/7*2*PI,n=add(mul(g,cos(a)),h,sin(a));put(own.claw+(i*6+k)*8+m,add(c,n,r),n);}}
      // The cord in its hem.
      const o=own.skin+i*FU*FV+(FV-1)*FU;for(let u=0;u<FU;u++){const g=j=>{const w=(o+j)*3;return [PP[w],PP[w+1],PP[w+2]];},c=g(u),e=unit(sub(g(min(FU-1,u+1)),g(max(0,u-1)))),w=(o+u)*3,n0=[NN[w],NN[w+1],NN[w+2]],n=unit(add(n0,e,-dot(n0,e))),b=cross(e,n),r=CORD[i*FU+u];for(let m=0;m<=HB;m++){const a=m/HB*2*PI,q=add(mul(n,cos(a)),b,sin(a));put(own.hem+(i*FU+u)*(HB+1)+m,add(c,q,r),q);}}
    }
    // The knot, low, three lobes; the heart in the cup before it; three lids over it.
    const at=(x,y,z)=>add(add(add(P,X,x),Y,y),A,z),way=(x,y,z)=>unit(add(add(mul(X,x),Y,y),A,z));
    for(let j=0;j<KN[0];j++)for(let m=0;m<KN[1];m++){const a=j/(KN[0]-1)*PI,q=m/(KN[1]-1)*2*PI,r=.275*(1+.13*cos(q*3)+.05*sin(q*7+a*5)),z=-cos(a);put(own.knot+j*KN[1]+m,at(sin(a)*cos(q)*r,sin(a)*sin(q)*r,z*(z<0?.235:.12)-.018),way(sin(a)*cos(q),sin(a)*sin(q),z*1.3));}
    const b=B.bare,hr=.11+.20*b+.045*B.pulse*b,hz=.025+.20*b;for(let j=0;j<HE[0];j++)for(let m=0;m<HE[1];m++){const a=j/(HE[0]-1)*PI,q=m/(HE[1]-1)*2*PI,z=-cos(a),r=hr*(1+.09*sin(q*3+2+a*2)*sin(a)+.06*sin(q*5-a*4)*sin(a)+.05*cos(a*5));put(own.heart+j*HE[1]+m,at(sin(a)*cos(q)*r,sin(a)*sin(q)*r,hz+z*r*.92),way(sin(a)*cos(q),sin(a)*sin(q),z));}
    // (A lid's bow is the same for all three: reckoned once.)
    const nL=LI[0],mL=LI[1],n6=6,L=mix(.305,.47,b),bowed=[];for(let j=0;j<nL;j++){const t=j/(nL-1);let r=.26,z=0;for(let k=0;k<n6;k++){const u=(k+.5)/n6*t,w=mix(2.05+1.0*u,mix(1.30,.72,min(1,to.o))-.45*u,b);r+=cos(w)*L*t/n6;z+=sin(w)*L*t/n6;}bowed.push([r,z,min(.25*(1-.75*t*t),max(.004,r)*1.62),t]);}
    for(let i=0;i<3;i++){const q=(i+.5)*2*PI/3,c=cos(q),d=sin(q),g=[];for(let j=0;j<nL;j++){const [r,z,wide,t]=bowed[j];for(let m=0;m<mL;m++){const e=m/(mL-1)*2-1,wd=wide*e,rr=r-.05*e*e*b*.5;g.push(at(c*rr-d*wd,d*rr+c*wd,z+.02*sin(e*7+i)*t*b));}}
      for(let j=0;j<nL;j++)for(let m=0;m<mL;m++){const x=sub(g[j*mL+min(mL-1,m+1)],g[j*mL+max(0,m-1)]),y=sub(g[min(nL-1,j+1)*mL+m],g[max(0,j-1)*mL+m]);put(own.lid+(i*nL+j)*mL+m,g[j*mL+m],unit(cross(x,y)));}}
    if(org)for(let i=0;i<PP.length;i+=3){PP[i]-=org[0];PP[i+1]-=org[1];PP[i+2]-=org[2];}
    return B;
  };
  return Object.assign(B,{P:PP,N:NN,S:SS,Q:PQ,T:TT,I:II});
}
if(typeof module!=='undefined'){module.exports={sailKit,sailForm,sailBody};}
