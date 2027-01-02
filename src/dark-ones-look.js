'use strict';
// HOW THE DARK ONES LOOK (dark-ones.js): starved, black, naked skin over ribs and joints; arms longer than the body, four long fingers on each with old worn claws; a flat head, notched ears, two large round eyes that throw back whatever little light there is.
// darkForm: body(): its triangles in its own metres (x to its right, y ahead, z out of the rock), with the bones each corner hangs on; pose(c, L, dt): where the bones are just now, from where it stands (two bones to each limb, found from its feet) (all pure, Node-tested).
// darkLook(scene, level, H): draws a pack: all bodies in one call, their eyes, what lies dark under them, and their cracks, one call each. Browser only.
const darkForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,floor,exp,sign,acos}=Math,R=darkRules,{add,sub,dot,cross,unit,mix,mix3,ease,len,flat}=R;
  // Its bones as it is made: shoulder, elbow, wrist; hip, knee, ankle (its right side), neck, eyes.
  const S=[.072,.150,.004],E=[.200,.102,.092],W=[.285,.238,-.080],I=[.058,-.190,.004],K=[.212,-.138,.106],A=[.272,-.264,-.080],N=[0,.196,.012],EYE=[.0315,.3345,.0225],EAR=[.040,.262,.044],WRIST=.034;
  const smin=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return min(a,b)-h*h*k*.25;};
  // (sqrt, not hypot: that is ten times as slow, and this is asked a million times.)
  const rod=(x,y,z,a,b,r0,r1,belly=0)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=x-a[0],vy=y-a[1],vz=z-a[2],t=max(0,min(1,(ux*vx+uy*vy+uz*vz)/(ux*ux+uy*uy+uz*uz)));const x1=vx-ux*t,y1=vy-uy*t,z1=vz-uz*t;return sqrt(x1*x1+y1*y1+z1*z1)-(r0+(r1-r0)*t+(belly?belly*sin(PI*min(1,t*1.5)):0));};
  const egg=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=sqrt(a*a+b*b+d*d),k1=sqrt(a*a/r[0]/r[0]+b*b/r[1]/r[1]+d*d/r[2]/r[2]);return k1?k0*(k0-1)/k1:-r[0];};
  // ---------- metres to its skin ----------
  function trunk(x0,y,z){
    const x=abs(x0);let d=smin(rod(x,y,z,[0,-.178,0],[0,-.03,.016],.047,.031),egg(x,y,z,[0,.105,.002],[.071,.118,.054]),.05);
    d=smin(d,rod(x,y,z,[.024,-.185,.012],[.050,-.196,.006],.036,.028),.03);              // its hips
    d=smin(d,rod(x,y,z,[.022,.060,.050],[.066,.152,.040],.012,.016),.022);                 // shoulder blades: they stand up under the skin
    d=smin(d,rod(x,y,z,[0,.17,.012],[0,.262,.018],.036,.031),.035);                        // neck
    d=smin(d,egg(x,y,z,[0,.288,.020],[.050,.058,.038]),.022);                              // skull
    d=smin(d,rod(x,y,z,[0,.312,.002],[0,.356,-.007],.026,.0155),.02);                      // snout
    d=smin(d,rod(x,y,z,[.026,.288,-.012],[.008,.346,-.017],.011,.009),.012);               // jaw
    d=smin(d,rod(x,y,z,[.012,.334,.042],[.047,.306,.040],.0085,.0095),.014);               // brows
    // The eyes lie in deep rings.
    d=max(d,.0215-hypot(x-EYE[0]-.002,y-EYE[1]-.007,z-EYE[2]));
    // Backbone and ribs, as in the starved.
    if(z>0&&y<.24&&y>-.24)d-=.0068*exp(-((x/.013)**2))*(.35+.65*(.5+.5*cos(y*2*PI/.034)));
    const rib=ease(-.035,.02,y)*(1-ease(.13,.19,y))*ease(.022,.045,x);if(rib>0)d+=.0036*rib*sin((y+x*.55-z*.25)*2*PI/.029);
    return d;
  }
  // Sinews, and the bone that stands out at elbow and knee; a heel.
  const E2=[.216,.084,.103],E3=[.150,.128,.040],E4=[.232,.150,.040],K2=[.221,-.118,.121],K3=[.150,-.176,.066],K4=[.232,-.186,.045],A2=[.268,-.290,-.078];
  const arm=(x,y,z)=>smin(smin(rod(x,y,z,S,E,.027,.0125,.003),rod(x,y,z,S,E3,.020,.0185),.02),rod(x,y,z,E,E2,.0125,.0062),.014),fore=(x,y,z)=>smin(rod(x,y,z,E,W,.0128,.0092),rod(x,y,z,E,E4,.0110,.0145),.018),
    thigh=(x,y,z)=>smin(smin(rod(x,y,z,I,K,.034,.0140),rod(x,y,z,I,K3,.026,.0225),.02),rod(x,y,z,K,K2,.0145,.0085),.016),shin=(x,y,z)=>smin(smin(rod(x,y,z,K,A,.0140,.0092),rod(x,y,z,K,K4,.0125,.0165),.018),rod(x,y,z,A,A2,.0098,.0072),.01);
  function skin(x,y,z){const a=abs(x);let d=trunk(x,y,z);if(y>-.01)d=smin(d,smin(arm(a,y,z),fore(a,y,z),.016),.036);if(y<-.02)d=smin(d,smin(thigh(a,y,z),shin(a,y,z),.018),.038);return d;}
  // A hand: 0 under its wrist, on the rock; four long fingers, a thumb set back, claws.
  const FINGERS=[[-.72,.060],[-.24,.080],[.20,.078],[.66,.062]].map(([a,l])=>({a,l,b:[sin(a)*.026,.034+cos(a)*.020,.021]})).concat([{a:1.75,l:.046,b:[.019,.014,.020]}]);
  for(const f of FINGERS){const s=sin(f.a),c=cos(f.a);f.m=[f.b[0]+s*f.l*.46,f.b[1]+c*f.l*.46,.031];f.e=[f.b[0]+s*f.l*.86,f.b[1]+c*f.l*.86,.0125];f.c=[f.b[0]+s*(f.l*.86+.017),f.b[1]+c*(f.l*.86+.017),.004];f.c2=[f.b[0]+s*(f.l*.86+.027),f.b[1]+c*(f.l*.86+.027),-.012];}
  function hand(x,y,z){let d=smin(egg(x,y,z,[0,.026,.022],[.024,.033,.0115]),rod(x,y,z,[0,-.012,WRIST+.012],[0,.012,.027],.0105,.011),.014);for(const f of FINGERS){let q=min(rod(x,y,z,f.b,f.m,.0072,.0062),hypot(x-f.m[0],y-f.m[1],z-f.m[2])-.0076);q=smin(q,rod(x,y,z,f.m,f.e,.0062,.0050),.004);d=smin(d,q,.010);}return d;}
  function claws(x,y,z){let d=9;for(const f of FINGERS)d=min(d,smin(rod(x,y,z,f.e,f.c,.0048,.0036),rod(x,y,z,f.c,f.c2,.0036,.0010),.003));return d;}
  // ---------- a skin of triangles over a shape f(x, y, z): one corner in each cell it goes through (surface nets) ----------
  function net(f,lo,hi,h){
    const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),X=n[0],Y=n[1],Z=n[2],V=new Float32Array(X*Y*Z),id=new Int32Array(X*Y*Z).fill(-1),P=[],I=[],at=(i,j,k)=>(k*Y+j)*X+i;
    // (Far off the skin only every fourth place is asked.)
    for(let k=0;k<Z;k+=4)for(let j=0;j<Y;j+=4)for(let i=0;i<X;i+=4){const d=f(lo[0]+(i+1.5)*h,lo[1]+(j+1.5)*h,lo[2]+(k+1.5)*h),far=abs(d)>h*4.2;for(let c=k;c<min(Z,k+4);c++)for(let b=j;b<min(Y,j+4);b++)for(let a=i;a<min(X,i+4);a++)V[at(a,b,c)]=far?d:f(lo[0]+a*h,lo[1]+b*h,lo[2]+c*h);}
    for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
      let m=0;for(let c=0;c<8;c++)if(V[at(i+(c&1),j+(c>>1&1),k+(c>>2))]<0)m++;if(!m||m===8)continue;let x=0,y=0,z=0,w=0;
      for(let a=0;a<8;a++)for(let e=0;e<3;e++){const b=a|1<<e;if(b===a)continue;const u=V[at(i+(a&1),j+(a>>1&1),k+(a>>2))],v=V[at(i+(b&1),j+(b>>1&1),k+(b>>2))];if(u<0===v<0)continue;const t=u/(u-v);x+=(a&1)+(e===0?t:0);y+=(a>>1&1)+(e===1?t:0);z+=(a>>2)+(e===2?t:0);w++;}
      id[at(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/w)*h,lo[1]+(j+y/w)*h,lo[2]+(k+z/w)*h);}
    for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const s=V[at(i,j,k)]<0;for(let e=0;e<3;e++){const b=[i,j,k];b[e]++;if(s===V[at(...b)]<0)continue;const u=(e+1)%3,v=(e+2)%3,q=[[0,0],[-1,0],[-1,-1],[0,-1]].map(([a,c])=>{const w=[i,j,k];w[u]+=a;w[v]+=c;return id[at(...w)];});if(q.some(v=>v<0))continue;if(s)I.push(q[0],q[1],q[2],q[0],q[2],q[3]);else I.push(q[0],q[2],q[1],q[0],q[3],q[2]);}}
    const G=[],e=h*.5;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],d=f(x,y,z),g=unit([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]),k=max(-h*.5,min(h*.5,d));P[i]=x-g[0]*k;P[i+1]=y-g[1]*k;P[i+2]=z-g[2]*k;G.push(...g);}
    return {P,G,I};
  }
  // ---------- all of it ----------
  // BONES: 0 hips, 1 chest, 2 head, 3..6 upper limbs (fore left, fore right, hind left, hind right), 7..10 lower, 11..14 hands, 15, 16 ears.
  // P: corners, N: ways out, B, W: four bones and how much of each, Q: [what: 0 skin, 1 eye, 2 ear, 3 claw; how pale it is worn; eye: its height; hand: how far out on a finger], I.
  const BONES=17;let made=null;
  function body(){
    if(made)return made;const P=[],G=[],B=[],W4=[],Q=[],I=[],put=(m,f)=>{const o=P.length/3;for(let i=0;i<m.P.length;i+=3){const p=[m.P[i],m.P[i+1],m.P[i+2]],[b,w,q]=f(p,i/3);P.push(...p);G.push(m.G[i],m.G[i+1],m.G[i+2]);while(b.length<4){b.push(0);w.push(0);}const s=w.reduce((a,v)=>a+v,0)||1;B.push(...b.slice(0,4));W4.push(...w.slice(0,4).map(v=>v/s));Q.push(...q);}for(const i of m.I)I.push(i+o);};
    put(net(skin,[-.325,-.300,-.115],[.325,.385,.150],.0078),([x,y,z])=>{
      const a=abs(x),r=x>0?1:0,dt=trunk(x,y,z),df=min(arm(a,y,z),fore(a,y,z)),dh=min(thigh(a,y,z),shin(a,y,z)),front=df<dh,dl=front?df:dh,up=front?arm(a,y,z):thigh(a,y,z),lo=front?fore(a,y,z):shin(a,y,z),limb=front?0:2,
        kl=ease(-.022,.026,dt-dl)*ease(front?.062:.050,front?.112:.104,a),kk=ease(-.010,.010,up-lo),head=ease(.172,.232,y)*(1-kl),chest=ease(-.115,.055,y),knob=front?hypot(a-E[0],y-E[1],z-E[2]):hypot(a-K[0],y-K[1],z-K[2]);
      const w=[[0,(1-kl)*(1-head)*(1-chest)],[1,(1-kl)*(1-head)*chest],[2,(1-kl)*head],[3+limb+r,kl*(1-kk)],[7+limb+r,kl*kk]].sort((a,b)=>b[1]-a[1]);
      // (Worn pale: elbows, knees, the ridge of the back, its snout.)
      const pale=max(.7*(1-ease(.008,.030,knob)),.55*exp(-((a/.012)**2))*ease(.02,.05,z)*(y<.2?1:0),.5*ease(.335,.366,y));return [w.map(v=>v[0]),w.map(v=>v[1]),[0,pale,0,0]];});
    const g=net((x,y,z)=>min(hand(x,y,z),claws(x,y,z)),[-.075,-.03,-.022],[.075,.135,.062],.0046);for(let h=0;h<4;h++){put(g,p=>[[11+h],[1],[claws(...p)<hand(...p)-.0004&&p[2]<.016?3:0,.55*ease(.02,.1,p[1]),0,ease(.045,.125,hypot(p[0],p[1]))]]);}
    // Eyes: balls in their rings.
    for(const s of [-1,1]){const m={P:[],G:[],I:[]},A=14,C=10;for(let j=0;j<=C;j++)for(let i=0;i<=A;i++){const u=i/A*2*PI,v=j/C*PI,d=[sin(v)*cos(u),cos(v),sin(v)*sin(u)];m.P.push(s*EYE[0]+d[0]*.0200,EYE[1]+d[1]*.0200,EYE[2]+d[2]*.0200);m.G.push(...d);if(i<A&&j<C){const a=j*(A+1)+i;m.I.push(a,a+1,a+A+1,a+1,a+A+2,a+A+1);}}
      // (Where on the ball: seen from in front, a little outwards.)
      put(m,(p,i)=>{const d=[m.G[i*3],m.G[i*3+1],m.G[i*3+2]],f=unit([s*.30,1,.10]);return [[2],[1],[1,dot(d,f),d[2],0]];});}
    // Ears: thin, torn, one more than the other.
    for(const s of [-1,1]){const m={P:[],G:[],I:[]},U=9,V=5,up=unit([s*.62,-.40,.68]),x=unit(cross(up,[0,1,.2])),n=cross(x,up);for(let j=0;j<=U;j++)for(let i=0;i<=V;i++){const v=j/U,u=i/V*2-1,w=.024*sin(PI*min(1,.30+v*.72))*(1-v*.35)-(s>0&&abs(v-.62)<.13&&u>0?.010*(1-abs(v-.62)/.13):0)-(s<0&&abs(v-.4)<.1&&u<0?.008*(1-abs(v-.4)/.1):0),h=.082*v,bow=.010*(1-u*u)*(1-v)+.012*v*v;
        const p=[0,1,2].map(k=>[s*EAR[0],EAR[1],EAR[2]][k]+up[k]*h+x[k]*u*w-n[k]*bow);m.P.push(...p);m.G.push(...unit(add(n,x,u*.7)));if(i<V&&j<U){const a=j*(V+1)+i;m.I.push(a,a+1,a+V+1,a+1,a+V+2,a+V+1);}}
      put(m,(p,i)=>[[s>0?16:15],[1],[2,0,floor(i/6)/9,0]]);}
    return made={P,N:G,B,W:W4,Q,I};
  }
  // ---------- how it stands ----------
  // The rest of a bone: its joint, its way, the side it bends to.
  const frame=(a,b,c)=>{const x=unit(sub(b,a)),m=unit(cross(sub(b,a),sub(c,b)));return {o:a,x,m,b:cross(m,x)};},mir=v=>[-v[0],v[1],v[2]];
  const REST=[];for(let i=0;i<4;i++){const [a,b,c]=i<2?[S,E,W]:[I,K,A],l=i&1?[a,b,c]:[a,b,c].map(mir);REST.push({j:l,up:frame(l[0],l[1],l[2]),lo:{...frame(l[0],l[1],l[2]),o:l[1],x:unit(sub(l[2],l[1]))}});const q=REST[i];q.lo.b=cross(q.lo.m,q.lo.x);q.l1=len(sub(l[1],l[0]));q.l2=len(sub(l[2],l[1]));}
  // M (3 rows of 4, in T from o on): turns frame A (as made) to frame B (as it is): p -> B.o + k * (B * A' * (p - A.o)).
  function lay(T,o,A,Bx,Bb,Bm,Bo,k){for(let r=0;r<3;r++){let t=Bo[r];for(let c=0;c<3;c++){const v=(Bx[r]*A.x[c]+Bb[r]*A.b[c]+Bm[r]*A.m[c])*k;T[o+r*4+c]=v;t-=v*A.o[c];}T[o+r*4+3]=t;}}
  const by=(T,o,p)=>[0,1,2].map(r=>T[o+r*4]*p[0]+T[o+r*4+1]*p[1]+T[o+r*4+2]*p[2]+T[o+r*4+3]);
  const spin=(v,a,t)=>{const c=cos(t),s=sin(t),x=cross(a,v),d=dot(a,v)*(1-c);return [0,1,2].map(i=>v[i]*c+x[i]*s+a[i]*d);};
  // What of its bearing goes on from picture to picture: how its back is bent, its head turned.
  const life=c=>({d:c.d.slice(),bend:0,pitch:0,v:0,look:null,to:null,hold:0,tilt:0,tilts:0,ear:0,n:c.n.slice(),t:c.seed*3});
  // T: the bones' numbers (BONES * 12) for c, O: from where they are told; grab: {p, n} the pick its hands are on, or null. -> {eyes: [[place, way], ..], at: its middle, up}.
  function pose(c,L,dt,T,O,grab){
    L.t+=dt;const k=c.k,ex=r=>1-exp(-dt*r),n=L.n=unit(mix3(L.n,c.n,ex(18)));
    // Its hind part follows its fore part, a little later; it sits back as it starts, and dips as it stops.
    L.d=flat(mix3(L.d,c.d,ex(9)),n)||c.d;const d=flat(c.d,n)||c.d,x0=cross(d,n),turn=max(-.7,min(.7,-dot(L.d,x0)*1.2)),acc=(c.v-L.v)/max(dt,1e-3);L.v=c.v;L.pitch+=(max(-.16,min(.16,acc*.010))-L.pitch)*ex(11);
    const breath=sin(L.t*(c.st==='sign'?17:c.v>.5?13:7.5)),step=c.v>.2?sin(L.t*c.v*13):0;
    // It braces itself against the pick: three pulls, each harder.
    let pull=0;if(c.st==='sign'){const t=c.t/R.SIGN;for(const [a,h] of [[.24,.45],[.54,.7],[.88,1]])pull=max(pull,h*exp(-(((t-a)/(t<a?.11:.055))**2)));}
    const hop=c.hop>0?sin(PI*(1-c.hop))*.12:0,high=c.high+(breath*.0022+hop)*k+step*.004*k+(c.air?0:0),y1=unit(add(d,n,L.pitch+(c.st==='sign'?.10-.24*pull:0))),z1=cross(x0,y1);let o=add(add(c.p,n,high+pull*.035*k),d,-pull*.060*k);
    let X=x0,Y=y1,Z=z1;if(c.st==='knocked'){const a=unit([.4,.7,.3]);X=spin(X,a,c.spin);Y=spin(Y,a,c.spin);Z=spin(Z,a,c.spin);}
    const o0=sub(o,O),I3={o:[0,0,0],x:[1,0,0],b:[0,1,0],m:[0,0,1]};
    // Chest; hips: bent aside and a little down; it breathes.
    lay(T,12,{...I3,o:[0,.02,0]},X.map(v=>v*(1+.018*breath)),Y,Z.map(v=>v*(1+.03*breath)),add(o0,Y,.02*k),k);
    const Yh=spin(Y,Z,turn*.8),Xh=cross(Yh,Z);lay(T,0,{...I3,o:[0,-.02,.012]},Xh,Yh,Z,add(add(o0,Y,-.02*k),Z,.012*k),k);
    // Its head: it looks in small quick turns, and holds still between them; it tilts it.
    const nk=add(by(T,12,N),O);if(c.see){if((L.hold-=dt)<=0||!L.to){L.hold=.10+.5*((L.t*7.3)%1);L.to=unit(sub(c.see,nk));if(c.v<.2&&(L.t*3.1)%1<.4)L.tilts=(((L.t*5.7)%1)-.5)*1.1;}}else{L.to=null;L.tilts=0;}
    let to=L.to&&c.st!=='flee'?L.to:unit(add(d,n,.10));{const f=dot(to,Y);if(f<.12)to=unit(add(add(to,Y,-f),Y,.12*1.02+.02));const u=dot(to,Z);if(u<-.25)to=unit(add(to,Z,-.25-u));}
    if(grab)to=unit(mix3(to,unit(sub(grab.p,nk)),.30));L.look=L.look?unit(mix3(L.look,to,ex(17))):to;L.tilt+=(L.tilts-L.tilt)*ex(12);
    let Yk=L.look,Xk=unit(cross(Yk,mix3(Z,n,.4))),Zk=cross(Xk,Yk);Xk=spin(Xk,Yk,L.tilt);Zk=cross(Xk,Yk);lay(T,24,{...I3,o:N},Xk,Yk,Zk,sub(nk,O),k);
    // Ears: up as it listens, flat as it runs; now and then one twitches.
    const flatten=c.st==='flee'||c.st==='back'?1:c.st==='sign'?.55:0;L.ear+=(flatten-L.ear)*ex(14);
    for(const i of [0,1]){const s=i?1:-1,e=[s*EAR[0],EAR[1],EAR[2]],tw=max(0,sin(L.t*1.7+i*2+c.seed)-.96)*9*sin(L.t*40),a=L.ear*1.0+tw*.35,Ya=spin(Yk,Xk,a),Za=spin(Zk,Xk,a);lay(T,(15+i)*12,{...I3,o:e},Xk,Ya,Za,by(T,24,e),k);}
    // Its limbs: from where they begin to where they stand.
    const reach=[];
    for(let i=0;i<4;i++){const q=REST[i],f=c.feet[i],s=i&1?1:-1,a=add(by(T,i<2?12:0,q.j[0]),O),fn=f.n,out=c.st==='knocked';
      let up=fn,w=add(f.p,fn,(WRIST+.012)*k+f.lift),yh=i<2?unit(add(d,X,s*.38)):unit(add(d,X,s*1.05)),curl=f.t<1?sin(PI*f.t)*.9:0;
      if(out){w=add(add(a,X,s*(.20+.05*sin(L.t*19+i*1.7))*k),Y,(i<2?.18:-.18)*k+.05*sin(L.t*23+i)*k);w=add(w,Z,-.10*k);up=Z;curl=.6;yh=unit(add(Y,X,s*.6));}
      else if(c.out<1&&c.st!=='back'){/* (as it comes out its hands lie on the rim) */const h=ease(.10+.07*(i%2)+(i>1?.45:0),.30+.07*(i%2)+(i>1?.45:0),c.t/R.OUT);w=add(w,n,-(1-h)*.30*k);}
      if(grab&&i<2){const far=i?.055:.150,side=unit(add(cross(grab.n,d),d,.1)),at=add(add(grab.p,grab.n,far*1+.02),side,s*.016*k);w=mix3(w,add(at,d,-.050*k),ease(0,.14,c.t));yh=unit(add(sub(at,w),d,.3));up=unit(add(n,X,-s*.4));curl=1.25;}
      yh=flat(yh,up)||yh;const l1=q.l1*k,l2=q.l2*k,v=sub(w,a);let D=len(v);const most=(l1+l2)*.985;if(D>most){w=add(a,v,most/D);D=most;}if(D<abs(l1-l2)*1.05)D=abs(l1-l2)*1.05;const dir=unit(sub(w,a)),ca=max(-1,min(1,(l1*l1+D*D-l2*l2)/(2*l1*D))),sa=sqrt(1-ca*ca);
      let pole=add(add(Z.map(v=>v*1.0),X,s*.62),Y,i<2?-.30:.34);pole=flat(pole,dir)||Z;const el=add(add(a,dir,l1*ca),pole,l1*sa),x1=unit(sub(el,a)),x2=unit(sub(w,el));let m=cross(x1,x2);m=len(m)>1e-3?unit(m):unit(cross(x1,pole));if(dot(m,cross(dir,pole))>0)m=m.map(v=>-v);
      // (Which way round it was made: so that it never turns inside out.)
      lay(T,(3+i)*12,q.up,x1,cross(m,x1),m,sub(a,O),k);lay(T,(7+i)*12,q.lo,x2,cross(m,x2),m,sub(el,O),k);
      // The hand: 0 of its own metres is under the wrist.
      const xh=cross(yh,up),droop=f.t<1&&!grab?sin(PI*f.t)*.7:0,yy=droop?unit(add(yh,up,-droop)):yh,zz=cross(xh,yy);lay(T,(11+i)*12,I3,xh.map(v=>v*s),yy,zz,sub(add(w,zz,-(WRIST+.012)*k),O),k);T[(11+i)*12+3]+=0;reach.push(curl);}
    const eyes=[-1,1].map(s=>[add(by(T,24,[s*EYE[0],EYE[1]+.018,EYE[2]+.002]),O),unit(add(add(Yk,Xk,s*.30),Zk,.10))]);
    return {eyes,at:o,up:n,curl:reach,pull};
  }
  return {BONES,REST,EYE,body,pose,life,skin,hand,claws,net,by};
})();

// ---------- the light, the stuffs ----------
// Lit by the world where it lives: on the great giant his own (scene.js, night.js), on the small leg what its room says (level.darkNight: dark-ones-room.js), else plain day.
const darkStuff=(()=>{
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    float lit_=-1.;float seen(vec3 n){if(lit_<0.)lit_=sunny(n);return lit_;}
    vec3 dLight(vec3 n,float open){return giantLight(vW,n,open,seen(n)*smoothstep(-.1,.25,dot(n,sun)+.1));}
    vec3 dWet(vec3 n,vec3 to){vec3 r=reflect(-to,n);return sunCol*seen(n)*1.5*pow(max(0.,dot(r,sun)),70.)+giantLight(vW,r,1.,0.)*.9*pow(smoothstep(.35,1.,r.y),2.);}
    vec3 dGloss(vec3 n,vec3 to,float w){vec3 r=reflect(-to,n);float s=max(0.,dot(r,sun));return w*(sunCol*seen(n)*(.9*pow(s,40.)+.10*pow(s,8.))+skyCol*.10*pow(1.-max(0.,dot(n,to)),3.));}
    vec3 finish(vec3 c){return show(air(c,vW));}
    #define EYE_G (.10*smoothstep(.40,.74,night))
    #define EYE_K 90.
    #define WET .30
`;
  const LEG=N=>`varying vec3 vF,vW;${N?N.GLSL:''}
    
    // EYE_G, EYE_K: how much better an eye used to the dark sees little light, and where that ends; WET: how much of the sky its wet skin gives back (by the night's own scale; else by day).
    #define EYE_G ${N?'4.0':'.10'}
    #define EYE_K 90.
    #define WET ${N?'1.':'.30'}
    ${N?'vec3 dLight(vec3 n,float open){return dnLight(vW,n,open,1.);}vec3 dGloss(vec3 n,vec3 to,float w){return w*dnGloss(vW,n,to);}vec3 dWet(vec3 n,vec3 to){vec3 r=reflect(-to,n);float i=dnIn(vW);vec3 c=vec3(.52,.66,.95)*1.5*pow(max(0.,dot(r,dnMoon)),60.)+vec3(.150,.192,.282)*1.5*pow(smoothstep(.35,1.,r.y),2.)+vec3(1.6,1.2,.75)*i*pow(max(0.,dot(r,dnTo)),50.);if(dnFlash.w>.004){vec3 v=dnFlash.xyz-vW;float d=length(v);c+=vec3(3.,1.8,.8)*dnFlash.w*pow(max(0.,dot(r,v/d)),40.)/(1.+d*d*.06);}return c;}vec3 finish(vec3 c){return dnAir(c,distance(vW,cameraPosition));}'
    :'const vec3 sun=vec3(.5013,.6016,-.6217);vec3 dLight(vec3 n,float open){return vec3(1.22,1.02,.72)*max(0.,dot(n,sun))+mix(vec3(.17,.145,.105),vec3(.24,.30,.37),n.y*.5+.5)*open;}vec3 dGloss(vec3 n,vec3 to,float w){float s=max(0.,dot(reflect(-to,n),sun));return w*vec3(1.2,1.,.7)*pow(s,40.);}vec3 dWet(vec3 n,vec3 to){return dGloss(n,to,1.);}vec3 finish(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}'}`;
  const NOISE=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
    float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}`;
  const B=darkForm.BONES,WIDE=B*3+2,HOLD=`uniform highp sampler2D bones;uniform mat4 here;`;
  // (Skinned: each corner by up to four bones; its fingers bend with `curl`.)
  const BODY_V=`precision highp sampler2D;${HOLD}attribute vec4 bone,part,q;attribute float which;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vL;varying mat3 vM;varying float vH;
    void main(){int w=int(which+.5);vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int i=0;i<4;i++){if(part[i]<=0.)continue;int o=int(bone[i]+.5)*3;a+=part[i]*texelFetch(bones,ivec2(o,w),0);b+=part[i]*texelFetch(bones,ivec2(o+1,w),0);c+=part[i]*texelFetch(bones,ivec2(o+2,w),0);}
      vec3 p=position,n=normal;int h=int(bone.x+.5)-11;if(h>=0&&h<4){float k=texelFetch(bones,ivec2(${B*3},w),0)[h]*q.w;float s=sin(k*1.3),d=cos(k*1.3),y=p.y-.045,z=p.z-.024;if(y>0.){p.y=.045+y*d+z*s*.0;p.z=.024+z*d-y*s*.85;}}
      vec4 v=vec4(p,1.);vec4 f=modelMatrix*vec4(dot(a,v),dot(b,v),dot(c,v),1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*(mat3(modelMatrix)*vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n)));vM=mat3(here)*mat3(modelMatrix)*transpose(mat3(a.xyz,b.xyz,c.xyz));vH=h>=0&&h<4?1.:0.;vP=position;vQ=q;vL=texelFetch(bones,ivec2(${B*3+1},w),0);gl_Position=projectionMatrix*viewMatrix*f;}`;
  // vL: [how far out of its crack, how wide its eyes, how shut, dice].
  // LIT: how much of it one sees from near (2.5 m and less; from 8 m on it is a black shadow, as ever): 1: ribs, fingers and face are read; .55: only just.
  const LIT=1.00;
  const BODY_F=env=>env+NOISE+`varying vec3 vN,vP;varying vec4 vQ,vL;varying mat3 vM;varying float vH;uniform float glint;
    void main(){vec3 n=normalize(vN),to=normalize(cameraPosition-vW);if(dot(n,to)<0.)n=-n;float away=distance(vW,cameraPosition),fine=1.-smoothstep(2.,8.,away),what=vH>.5?(vQ.x>1.5?3.:0.):vQ.x;vec3 col;float w=.55,open=1.;
      if(what>.5&&what<1.5){   // an eye: nearly all pupil; it throws the light back
        float lid=mix(.34,1.0,vL.y*vL.y)*(1.-vL.z),h=vQ.z>0.?vQ.z*1.45:-vQ.z*.95;if(h>lid){col=vec3(.030,.028,.027)*(.7+.6*n3(vP*400.));gl_FragColor=vec4(finish(col*dLight(n,1.)),1.);return;}
        float d=vQ.y,pup=smoothstep(.60-.12*vL.y,.68-.12*vL.y,d),rim=smoothstep(.40,.60,d)*(1.-pup);vec3 g=mix(vec3(.50,.45,.15),vec3(.96,.92,.58),smoothstep(.62,.84,d)*(.82+.18*n3(vP*300.)));
        col=rim*vec3(.16,.11,.035)*(dLight(n,1.)+.05)+pup*g*(.58+.42*vL.y)*glint*(.78+.22*max(0.,dot(normalize(vN),to)));col+=dGloss(n,to,.7);gl_FragColor=vec4(finish(col),1.);return;}
      float near=(1.-smoothstep(2.5,8.,away))*${LIT.toFixed(2)};vec3 dig=vec3(0.);float hole=0.,film=.5;vec3 P=vP*(1.+.06*vL.w);float a=n3(P*38.+vL.w*9.),b=n3(P*120.),c=n3(P*vec3(420.,300.,420.));
      if(what>2.5){col=mix(vec3(.105,.092,.070),vec3(.045,.038,.032),a*.7+.3*b);w=.9;}
      else if(what>1.5){col=mix(vec3(.022,.018,.017),vec3(.040,.030,.026),a);w=.35;}
      else{
        // Black skin: dull soot in its folds, a thin grease where it is stretched; grey and scaly where it rubs on the rock.
        float pale=clamp(vQ.y*1.15+(a-.5)*.5*step(.05,vQ.y),0.,1.),scar=smoothstep(.71,.76,n3(P*vec3(26.,9.,26.)+vL.w*3.));
        col=mix(vec3(.0125,.0118,.0125),vec3(.0285,.0262,.0250),a*.75+.25*b);col=mix(col,vec3(.090,.078,.064)*(.6+.8*c),pale*.72);col=mix(col,vec3(.055,.044,.040),scar*.6);w=.62*(1.-pale*.7)*(.5+b);open=.70+.30*a;
        // From near: what is under the skin. Ribs and backbone, folds round the eyes, its mouth; sinews on the back of a hand, creases on the fingers. (dig: which way the skin leans, in its own axes; hole: how deep in a fold.)
        if(near>.01){vec3 q=vP;float X=abs(q.x),S=sign(q.x);
          if(vH<.5){float on=1.-smoothstep(.062,.080,X),rib=smoothstep(-.030,.020,q.y)*(1.-smoothstep(.13,.18,q.y))*smoothstep(.016,.032,X)*on,f=(q.y+X*.55-q.z*.25)*216.66;dig-=vec3(.55*S,1.,-.25)*rib*.62*cos(f);hole=max(hole,rib*(.5+.5*sin(f)));
            float back=smoothstep(.0,.03,q.z)*(1.-smoothstep(.006,.015,X))*step(abs(q.y),.235),e=q.y*184.8;dig.y+=back*.40*sin(e);hole=max(hole,back*(.5-.5*cos(e))*.45);
            vec3 v=vec3(X,q.y,q.z)-vec3(.0315,.3345,.0225);float d=length(v),r=smoothstep(.0205,.024,d)*(1.-smoothstep(.026,.038,d))*step(.24,q.y);vec3 o=v/max(d,.001);o.x*=S;dig-=o*r*.60*cos(d*1000.+3.*a);hole=max(hole,max(r*(.5+.5*sin(d*1000.+3.*a))*.6,1.-smoothstep(.0190,.0225,d)));
            float m=q.z+.0105+.05*max(0.,q.y-.335)+.0012*sin(q.y*620.),k=smoothstep(.285,.300,q.y);hole=max(hole,k*(1.-smoothstep(.0008,.0030,abs(m))));dig.z+=k*.9*(smoothstep(.0,.0035,m)-smoothstep(.0035,.008,m));}
          else{float r=length(q.xy),t=atan(q.x,q.y+.004),w=smoothstep(.008,.022,r)*(1.-smoothstep(.050,.064,r))*smoothstep(.014,.024,q.z);vec4 u=(vec4(t)-vec4(-.66,-.22,.19,.62))/.12,y=exp(-u*u);dig-=vec3(cos(t),-sin(t),0.)*w*dot(y*u,vec4(-1.15));hole=max(hole,w*(1.-min(1.,dot(y,vec4(1.))))*.75);
            float j=smoothstep(.052,.062,r)*step(what,.5);dig.xy-=q.xy/max(r,.001)*j*.38*cos(r*1150.+4.*a);hole=max(hole,j*.55*(.5+.5*sin(r*1150.+4.*a)));}
          dig*=min(1.,near);film=smoothstep(.34,.70,n3(vP*vec3(46.,30.,46.)+vL.w*7.))*(1.-hole*.8);}
        vec3 g=vec3(n3(P*210.+vec3(.6,0.,0.))-n3(P*210.-vec3(.6,0.,0.)),n3(P*210.+vec3(0.,.6,0.))-n3(P*210.-vec3(0.,.6,0.)),n3(P*210.+vec3(0.,0.,.6))-n3(P*210.-vec3(0.,0.,.6)));n=normalize(n+vM*(dig+g*.30*fine));}
      vec3 l=dLight(n,open);
      // (Fine down along its edge takes the light: so one sees its shape against the dark.)
      float edge=pow(1.-max(0.,dot(n,to)),3.2);
      // (From near: the cold sky along its edges, most on what looks up; wet, narrow glints, torn by its pores, that wander as it moves; none of it in its folds. Then what an eye used to the dark makes of it: little light is seen better, much light stays as it is: so lamp, fire and flash fall on its form and never make it grey.)
      vec3 wet=vec3(0.);float dry=1.-.88*hole,F=1.-max(0.,dot(n,to));
      if(near>.01&&(what<.5||what>1.5&&what<2.5)){if(what>.5)col*=.55+.9*smoothstep(.25,.75,n3(vP*vec3(70.,170.,70.)));col*=mix(1.,dry*1.25,min(1.,near));w*=mix(1.,dry,min(1.,near));edge*=dry;wet=near*WET*dry*(l/(1.+2.5*l.g)*.66*pow(F,3.2)*(.25+.75*smoothstep(-.5,.6,n.y))*(.40+1.2*b)+(.20+film)*dWet(n,to)*(.22+.60*pow(F,4.))*(.20+1.6*c));}
      vec3 o=wet+col*l+dGloss(n,to,w*.30)+l*edge*.030*(what<.5?1.:.4);if(what>1.5&&what<2.5)o+=l*vec3(.05,.018,.010)*.5;if(near>.01&&what<3.5){float y=dot(o,vec3(.3,.5,.2));o*=1.+near*EYE_G/(1.+EYE_K*y);}gl_FragColor=vec4(finish(o),1.);}`;
  // Their eyes from afar: a soft glint each, never smaller than one can see. one: [place, how bright], way: where it looks.
  const EYES_V=`attribute vec4 one;attribute vec4 way;varying vec2 u;varying float k,s;
    void main(){u=position.xy;vec3 p=(modelMatrix*vec4(one.xyz,1.)).xyz,to=cameraPosition-p;float far=length(to);to/=max(.01,far);vec3 d=normalize(mat3(modelMatrix)*way.xyz);float f=smoothstep(.10,.75,dot(d,to));k=one.w*f*(1.-smoothstep(44.,60.,far));s=smoothstep(3.5,9.,far);
      float r=max(.052*way.w,far*.0105);p+=to*min(.045,far*.3);vec4 v=viewMatrix*vec4(p,1.);v.xy+=position.xy*r;gl_Position=k>.004?projectionMatrix*v:vec4(2.,2.,2.,1.);}`;
  const EYES_F=`varying vec2 u;varying float k,s;uniform float glint;void main(){float r=length(u);if(r>1.)discard;float core=(1.-smoothstep(.13,.30,r))*s,h=pow(1.-r,3.);vec3 c=mix(vec3(.46,.40,.14),vec3(.92,.90,.60),core)*(core*.95+h*mix(.16,.30,s))*k*glint;gl_FragColor=vec4(c,(core*.8+h*.06)*k);}`;
  // The crack they come from: torn open, its edge worn and greasy from their going in and out; old scratches round it.
  const HOLE_F=env=>env+NOISE+`varying vec3 vN;varying vec4 vQ;varying float vS;
    void main(){if(vQ.w<.98)discard;vec2 q=vQ.xy;float s=vS,a=n3(vec3(q*3.1,s))-.5,b=n3(vec3(q*9.,s+4.))-.5,c=n3(vec3(q*31.,s+7.))-.5;float y=q.y+.03*a,x=q.x+.10*a*(.6+abs(y))+.05*sin(y*5.+s*3.)+.022*b;
      float t=1.-pow(abs(y)/.66,2.),w=(t>0.?.125*pow(t,.85):-.02)+.020*b+.010*c,d=abs(x)-w;
      // (Two thin cracks run on from it.)
      float r=max(0.,1.-abs(q.y)/1.12),thin=abs(q.x+.16*a+.05*b+.05*sin(q.y*5.+s*3.))-.012*r*smoothstep(.5,.7,abs(q.y)+.2);d=min(d,thin+.004);
      float black=1.-smoothstep(-.012,.010,d),lip=(1.-smoothstep(.0,.075,d))*(1.-black),dirt=(1.-smoothstep(.02,.42,d+.12*a))*.50,down=smoothstep(.0,-.3,q.y)*(1.-smoothstep(.02,.16,abs(q.x+.06*a)))*(1.-smoothstep(.55,1.05,-q.y))*.45;
      float sc=0.;for(int i=0;i<9;i++){float e=float(i),g=h3(vec3(e,s,1.))*6.283,m=.24+.28*h3(vec3(e,s,2.));vec2 o=vec2(cos(g)*m*.8,sin(g)*m*1.25),v=normalize(vec2(cos(g+.5*h3(vec3(e,s,3.))),sin(g+.5*h3(vec3(e,s,3.)))));for(int j=-1;j<3;j++){vec2 z=q-o-vec2(-v.y,v.x)*float(j)*.021;float l=dot(z,v),h=abs(dot(z,vec2(-v.y,v.x)));sc=max(sc,(1.-smoothstep(.0015,.0045+fwidth(h),h))*(1.-smoothstep(.05,.09+.05*h3(vec3(e,s,4.)),abs(l))));}}
      vec3 n=normalize(vN),to=normalize(cameraPosition-vW);vec3 l=dLight(n,1.),col=vec3(.030,.026,.024)*l;float al=max(dirt,down);col=mix(col,vec3(.115,.100,.082)*l+dGloss(n,to,.30),lip*.8);al=max(al,lip*.80);col=mix(col,vec3(.42,.38,.31)*l,sc*.6*(1.-black));al=max(al,sc*.55);
      // Black, and yet not a painted one: its far side takes a little of the light.
      float wall=smoothstep(-.055,-.005,d)*smoothstep(-.02,.05,x);col=mix(col,vec3(.045,.040,.034)*l*wall*.6,black);al=max(al,black);al*=1.-smoothstep(.62,.70,abs(q.x))*(1.-black);al*=1.-smoothstep(1.0,1.12,abs(q.y));if(al<.01)discard;gl_FragColor=vec4(finish(col),al);}`;
  const HOLE_V=`uniform mat4 here;attribute vec4 q;attribute float dice;varying vec3 vF,vW,vN;varying vec4 vQ;varying float vS;void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*(mat3(modelMatrix)*normal);vQ=q;vS=dice;gl_Position=projectionMatrix*viewMatrix*f;}`;
  // What lies dark under each: a soft patch on the rock.
  const SHADE_V=`attribute vec4 one;attribute vec4 way;varying vec2 u;varying float k;void main(){vec3 n=normalize(way.xyz),x=normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n)),y=cross(n,x);u=position.xy;k=one.w;vec3 p=one.xyz+(x*u.x+y*u.y)*way.w;gl_Position=k>.01?projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`,SHADE_F=`varying vec2 u;varying float k;void main(){float r=length(u);if(r>1.)discard;gl_FragColor=vec4(0.,0.,0.,k*.62*pow(1.-r,1.4));}`;
  function material(what,host,night,more={},o={}){
    const V={body:BODY_V,hole:HOLE_V,eyes:EYES_V,shade:SHADE_V}[what],Fr={body:BODY_F,hole:HOLE_F,eyes:()=>EYES_F,shade:()=>SHADE_F}[what],common={side:THREE.DoubleSide,...o};let m;
    if(what==='eyes'||what==='shade')return new THREE.ShaderMaterial({...common,uniforms:more,vertexShader:V,fragmentShader:Fr()});
    if(host){const U=host.cubes.U;m=host.world.shader({...common,uniforms:{...more,here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},vertexShader:V,fragmentShader:Fr(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);}
    else m=new THREE.ShaderMaterial({...common,uniforms:{...more,...(night?night.U:{}),here:{value:new THREE.Matrix4()}},vertexShader:V,fragmentShader:Fr(LEG(night))});
    return m;
  }
  return {WIDE,material};
})();

// ---------- one pack ----------
function darkLook(scene,level,H){
  const F=darkForm,R=darkRules,S=darkStuff,{add,cross,unit,flat}=R,{min,max,abs,floor}=Math,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,night=level.darkNight||null,n=H.list.length,M4=THREE.Matrix4,SHOW=75;
  const FRO=new M4(),X=new M4(),V=new THREE.Vector3(),all=[],glint={value:1},data=new Float32Array(S.WIDE*4*max(1,n)),bones=new THREE.DataTexture(data,S.WIDE,max(1,n),THREE.RGBAFormat,THREE.FloatType);bones.needsUpdate=true;
  const mesh=(g,m,order,name)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=order;o.visible=false;o.name=name;scene.add(o);all.push(o);return o;};
  const shape=darkLook.shape||(darkLook.shape=(()=>{const b=F.body(),A=(a,k)=>new THREE.BufferAttribute(new Float32Array(a),k);return {position:A(b.P,3),normal:A(b.N,3),bone:A(b.B,4),part:A(b.W,4),q:A(b.Q,4),index:new THREE.BufferAttribute(new Uint16Array(b.I),1)};})());
  const inst=(shape,what,n)=>{const g=new THREE.InstancedBufferGeometry();for(const k in shape)if(k==='index')g.setIndex(shape.index);else g.setAttribute(k,shape[k]);const o={};for(const k in what){o[k]=new THREE.InstancedBufferAttribute(new Float32Array(max(1,n)*what[k]),what[k]);o[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,o[k]);}g.instanceCount=0;return {g,...o};};
  const quad=(()=>{const q=new THREE.PlaneGeometry(2,2);return {position:q.attributes.position,index:q.index};})(),B=inst(shape,{which:1},n),E=inst(quad,{one:4,way:4},n*2),D=inst(quad,{one:4,way:4},n);
  const add2={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
  const bodies=mesh(B.g,S.material('body',host,night,{bones:{value:bones},glint}),0,'dark ones'),eyes=mesh(E.g,S.material('eyes',host,night,{glint},add2),6,'dark eyes'),shade=mesh(D.g,S.material('shade',host,night,{},{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-40}),1,'dark under them');
  // Their cracks: a sheet each, that lies on the rock, found a row at a time.
  const NX=17,NY=29,WX=.72,WY=1.14,N=NX*NY,hg=new THREE.BufferGeometry(),hp=new THREE.BufferAttribute(new Float32Array(H.nests.length*N*3),3),hn=new THREE.BufferAttribute(new Float32Array(H.nests.length*N*3),3),hq=new THREE.BufferAttribute(new Float32Array(H.nests.length*N*4),4),hd=new THREE.BufferAttribute(new Float32Array(H.nests.length*N),1);
  {const I=[];H.nests.forEach((w,b)=>{for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const k=b*N+j*NX+i;I.push(k,k+1,k+NX,k+1,k+NX+1,k+NX);}for(let i=0;i<N;i++)hd.array[b*N+i]=(w.id*7.13+3)%11;});hg.setIndex(I);hg.setAttribute('position',hp);hg.setAttribute('normal',hn);hg.setAttribute('q',hq);hg.setAttribute('dice',hd);}
  const holes=mesh(hg,S.material('hole',host,night,{},{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),-1,'dark cracks'),rows=H.nests.map(()=>0);let O=null;
  function lay(most){H.nests.forEach((w,b)=>{if(!w.p||rows[b]>=NY)return;const u=flat(H.up,w.n)||flat([1,0,0],w.n),x0=cross(u,w.n),a=w.own.turn*Math.PI/180,k=w.own.size,y=u.map((v,i)=>v*Math.cos(a)+x0[i]*Math.sin(a)),x=cross(y,w.n);
      for(;most>0&&rows[b]<NY;most--){const j=rows[b]++,v=(j/(NY-1)*2-1)*WY;for(let i=0;i<NX;i++){const h=(i/(NX-1)*2-1)*WX,q0=add(add(add(w.p,x,h*k),y,v*k),w.n,.12),s=H.snap(q0,4,.09),m=b*N+j*NX+i,far=!s||R.len(R.sub(s.p,q0))>.75*k;const p=far?w.p:add(s.p,s.n,.022);hp.array.set(p.map((v,t)=>v-O[t]),m*3);hn.array.set(far?w.n:s.n,m*3);hq.array.set([h,v,0,far?0:1],m*4);}}
      hp.needsUpdate=hn.needsUpdate=hq.needsUpdate=true;});}
  const lives=H.list.map(c=>F.life(c)),T=new Float32Array(F.BONES*12);
  function view(camera,dt,on){
    const wait=!!(level.body&&level.body.S.wait);if(!O){const w=H.nests.find(w=>w.p);O=(w?w.p:H.nests[0]?H.nests[0].at:[0,0,0]).map(Math.round);}
    FRO.fromArray(H.fro);X.makeTranslation(...O).premultiply(FRO);lay(wait?60:2);let m=0;const cam=camera.position,near=on&&H.nests.length>0;
    H.list.forEach((c,i)=>{
      if(c.st==='off'||c.st==='gone'||!on)return;V.set(...c.p).applyMatrix4(FRO);const far=V.distanceTo(cam);if(far>SHOW)return;const L=lives[i],q=c.st==='sign'?H.pickOf(c):null,s=F.pose(c,L,dt,T,O,q),o=m*S.WIDE*4;data.set(T,o);data.set(s.curl,o+F.BONES*12);data.set([c.out,c.wide,c.blink,(c.seed*3.7)%1],o+F.BONES*12+4);
      B.which.array[m]=m;const open=max(0,1-c.blink)*min(1.25,c.wide),peep=c.st==='home',sees=peep?(c.peeps?.55:0):c.st==='knocked'?0:1;
      s.eyes.forEach(([p,w],e)=>{let a=p,d=w;
        // (In its crack: its eyes are just behind the edge: they are drawn before it.)
        if(peep||c.out<.35){const k=peep?0:c.out/.35,u=flat(H.up,c.n)||c.d,x=cross(u,c.n),z=add(add(add(c.hole,c.n,.05),x,(e?1:-1)*.032*c.k),u,.03*((c.seed*5)%1-.5));a=R.mix3(z,p,k);if(c.see)d=unit(R.mix3(unit(R.sub(c.see,z)),w,k));}
        E.one.array.set([a[0]-O[0],a[1]-O[1],a[2]-O[2],open*sees],(m*2+e)*4);E.way.array.set([...d,c.k],(m*2+e)*4);});
      const k=c.st==='knocked'||c.out<.4?0:min(1,(c.out-.4)*2)*max(0,1-c.high*2.6);D.one.array.set([...add(c.p,c.n,.035).map((v,t)=>v-O[t]),k],m*4);D.way.array.set([...c.n,.40*c.k],m*4);m++;});
    const show=wait||m>0;B.g.instanceCount=D.g.instanceCount=max(wait?1:0,m);E.g.instanceCount=max(wait?1:0,m*2);bodies.visible=eyes.visible=shade.visible=show;holes.visible=wait||near;if(m){bones.needsUpdate=true;B.which.needsUpdate=E.one.needsUpdate=E.way.needsUpdate=D.one.needsUpdate=D.way.needsUpdate=true;}
    // (How much light there is for their eyes to throw back: a little always; from the flash of a gun all of it.)
    glint.value=H.glint;for(const o of all)o.matrix.copy(X);
  }
  function gone(){for(const o of all){scene.remove(o);o.geometry.dispose();o.material.dispose();}bones.dispose();}
  return {view,gone,bodies,lives};
}
if(typeof module!=='undefined')module.exports={darkForm,darkLook};
