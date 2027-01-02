// The stone giant's footprints: a valley at every step, in the shape of his sole (giantShapes), exactly where the foot stood (giantWalk).
// prints(THREE,{walk,way}): walk = giantSized(size), way: s in metres -> [x,z,turn], as for his pose.
//   update(t,way,round): call it once a picture, before he is drawn. round: {long, from, loop}: after how many metres of the way his oldest prints come again; loop: his way closes there.
//   at(x,z): {y: how high the ground is there, in: inside a print (1) .. outside (0), water: how high the water stands there, or null, print}; numbers only, no graphics card, as things stood at the last update: the game can ask it anywhere (prints-check.js).
//   sink(m): how deep the left (1) or right (-1) foot has pressed the ground down now. glsl, show(...): for the picture (scene.js).
// Three kinds of picture data: the shape (two feet, baked once: fresh, and worn down by rain), what each print is like now (uniforms), and a map that says which print is near a spot.
// All shapes are in his own sizes: 1 is 10 m when he is 10,000 m high.
const prints=(THREE,{walk:W,way:first=s=>[0,s,0],river=null}={})=>{
  const {sin,cos,PI,abs,max,min,floor,exp,hypot,round,sqrt}=Math,Z=giantWalk.SIZE,K=W.size,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,mod=(s,l)=>((s%l)+l)%l;
  const FRESH=36,OLD=40,ALL=FRESH+OLD,DEEP=9.3,LIE=300;   // how many of his last steps stay, how many very old ones at most; how deep his sole sinks in
  // The piece of ground a print changes: a box with round corners about the sole. From its edge on the plain is as it was.
  const HX=100,HZ=146,MZ=48,CORNER=45,DOT=.5,NX=2*HX/DOT,NZ=2*HZ/DOT,edge=(x,z)=>{const a=abs(x)-HX+CORNER,b=abs(z)-HZ+CORNER;return hypot(max(a,0),max(b,0))+min(max(a,b),0)-CORNER;};
  const hash=(x,z,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
  const soft=(x,z,s)=>{const i=floor(x),j=floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hash(i,j,s),hash(i+1,j,s),u),mix(hash(i,j+1,s),hash(i+1,j+1,s),u),v);},rough=(x,z,s)=>soft(x,z,s)*.55+soft(x*2.1,z*2.1,s+1)*.29+soft(x*4.3,z*4.3,s+2)*.16;

  // ---------- the shape ----------
  // The underside of his left foot: how high above the sole's plane it is over each spot of the line z.
  const shape=giantShapes(Z,1),tube=shape.foot.find(o=>o.tube).ring,line=z=>{let r=null;for(let i=1;i<tube.length;i++){const a=tube[i-1],b=tube[i];if(z>=a[0]&&z<=b[0])r=a.map((v,j)=>mix(v,b[j],(z-a[0])/(b[0]-a[0])));}
    if(r&&z<-36)r[3]*=(1-((-36-z)/37)**2.6)**(1/2.6);   // round at the heel
    const waist=6*exp(-(((z-10)/27)**2)),t=[];for(let i=0;i<shape.toes.length;i+=2){const b=shape.toes[i],e=shape.toes[i+1],w=b.half[0]*.85,z1=Z.ball[0]+e.rock[2]+e.half[2]-2.5,q=w*.86;if(z>56)t.push([b.rock[0]*1.05,w-q,max(0,z-z1+q,(80-z)*.62),q]);}
    return x=>{let y=99;if(r){const q=(x<0?abs(x-r[1])+waist:abs(x-r[1]))/r[3];if(q<1)y=r[2]-r[4]*(1-q**r[5])**(1/r[5])+Z.ankle;}
      // The toes: long rounded blocks, each with a wall of earth between it and the next.
      for(const [c,w,f,q] of t){const d=hypot(max(0,abs(x-c)-w),f)-q;if(d<30)y=min(y,max(0,(d+1)*2.1));}return max(0,y);};};
  const n=NX*NZ,at0=(i,j)=>j*NX+i,X=i=>(i+.5)*DOT-HX,Y=j=>(j+.5)*DOT-HZ+MZ,low=new Float32Array(n);for(let j=0;j<NZ;j++){const u=line(Y(j));for(let i=0;i<NX;i++)low[at0(i,j)]=u(X(i));}
  // Earth does not stand steeper than this (67 degrees): what does, slides down.
  const calm=(h,s=2.4*DOT,t=s*1.414)=>{for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const o=at0(i,j);h[o]=min(h[o],h[o-1]+s,h[o-NX]+s,h[o-NX-1]+t,h[o-NX+1]+t);}for(let j=NZ-2;j>0;j--)for(let i=NX-2;i>0;i--){const o=at0(i,j);h[o]=min(h[o],h[o+1]+s,h[o+NX]+s,h[o+NX+1]+t,h[o+NX-1]+t);}};calm(low);
  // How far each spot is from the print's edge (outside +), exactly.
  const far=(()=>{const m=max(NX,NZ),v=new Int32Array(m+1),z=new Float64Array(m+2),f=new Float64Array(m),row=(g,o,s,c)=>{let k=0;v[0]=0;z[0]=-1e9;z[1]=1e9;for(let q=0;q<c;q++)f[q]=g[o+q*s];for(let q=1;q<c;q++){let p;while((p=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]))<=z[k])k--;v[++k]=q;z[k]=p;z[k+1]=1e9;}k=0;for(let q=0;q<c;q++){while(z[k+1]<q)k++;const e=q-v[k];g[o+q*s]=e*e+f[v[k]];}};
    const [A,B]=[true,false].map(inn=>{const g=new Float32Array(n);for(let k=0;k<n;k++)g[k]=(low[k]<DEEP)===inn?0:1e8;for(let i=0;i<NX;i++)row(g,i,NX,NZ);for(let j=0;j<NZ;j++)row(g,j*NX,1,NX);return g;});return A.map((q,i)=>(sqrt(q)-sqrt(B[i]))*DOT);})();
  const spot=(a,x,z)=>a[at0(cl(floor((x+HX)/DOT),0,NX-1),cl(floor((z-MZ+HZ)/DOT),0,NZ-1))],out=(x,z)=>{const a=spot(far,x+2,z)-spot(far,x-2,z),b=spot(far,x,z+2)-spot(far,x,z-2),l=hypot(a,b)||1;return [a/l,b/l];};
  const rims=[];for(let j=2;j<NZ-2;j+=2)for(let i=2;i<NX-2;i+=2)if(abs(far[at0(i,j)])<.6)rims.push([X(i),Y(j)]);
  const bake=seed=>{const H=new Float32Array(n),soil=new Float32Array(n),split=new Float32Array(n);let k0=seed*7919;const rnd=(a=0,b=1)=>a+(b-a)*hash(k0++,seed,5),some=()=>rims[floor(rnd()*rims.length)];
    // Cracks that run out from it and branch.
    const crack=(x,z,a,long,wide)=>{for(let s=0;s<long;s+=2){const w=max(.45,wide*(1-s/long)),u=x+sin(a)*2,v=z+cos(a)*2;for(let q=max(0,floor((min(z,v)-MZ+HZ-w)/DOT));q<=min(NZ-1,(max(z,v)-MZ+HZ+w)/DOT);q++)for(let p=max(0,floor((min(x,u)+HX-w)/DOT));p<=min(NX-1,(max(x,u)+HX+w)/DOT);p++){
          const c=cl(((X(p)-x)*(u-x)+(Y(q)-z)*(v-z))/4),d=hypot(X(p)-x-(u-x)*c,Y(q)-z-(v-z)*c);split[at0(p,q)]=max(split[at0(p,q)],(1-ease(w*.35,w,d))*cl(.35+w));}
        x=u;z=v;a+=rnd(-.42,.42);if(s>5&&rnd()<.10)crack(x,z,a+rnd(.5,.9)*(rnd()<.5?-1:1),(long-s)*.6,w*.7);}};
    for(let i=0,b=[];i<400&&b.length<17;i++){const p=some();if(b.some(q=>hypot(q[0]-p[0],q[1]-p[1])<17))continue;b.push(p);const [u,v]=out(...p);crack(p[0]-u*2,p[1]-v*2,Math.atan2(u,v)+rnd(-.5,.5),rnd(13,40),rnd(.9,1.7));}
    // Pieces of the wall that have slid in: where, how wide.
    const slides=[];for(let i=0;i<300&&slides.length<5;i++){const p=some(),r=rnd(7,15);if(p[1]>86||slides.some(q=>hypot(q[0]-p[0],q[1]-p[1])<40))continue;slides.push([...p,r,...out(...p)]);}
    // A field of broken plates. In P: the nearest one's middle, its chance, how near its edge, which way out is there.
    const P=new Float64Array(6),plate=(x,z,c,s)=>{const i=floor(x/c),j=floor(z/c);let a=1e9,b=1e9,u=0,v=0,h=0;for(let q=j-1;q<=j+1;q++)for(let p=i-1;p<=i+1;p++){const e=(p+.12+.76*hash(p,q,s))*c-x,f=(q+.12+.76*hash(p,q,s+1))*c-z,d=e*e+f*f;if(d<a){b=a;a=d;u=e+x;v=f+z;h=p*7919+q;}else if(d<b)b=d;}
      P[0]=u;P[1]=v;P[2]=hash(h,3,s+2);P[3]=sqrt(b)-sqrt(a);const e=spot(far,u+2,v)-spot(far,u-2,v),f=spot(far,u,v+2)-spot(far,u,v-2),l=sqrt(e*e+f*f)||1;P[4]=e/l;P[5]=f/l;};
    let m=0,wide=0,mid=0,fine=0;   // m: bare earth; three sizes of chance
    // Outside: the rim that was pushed up, highest at his heel and beside the ball. In some stretches the turf only swells and hangs over, in others the ground is broken into plates that tilt up to it.
    const outside=(x,z,d,o)=>{const torn=ease(.40,.58,soft(x/34,z/34,seed+70)),tall=(3.7+2.1*ease(.30,.70,wide))*(1-.22*ease(150,166,z))*(1+.15*ease(-40,-60,z)+.12*ease(20,55,x)),x0=max(0,d-2.6)/(7+5*wide);let a=tall*ease(-3,2.6,d)*exp(-x0*sqrt(sqrt(x0)));if(d>=34)return a;
      const reach=14+18*soft(x/30,z/30,seed+75),near=ease(-1,3,d)*(1-ease(reach*.5,reach,d))*mix(.22,1,torn);
      if(near>0){plate(x+(mid-.5)*7,z+(fine-.5)*3,16,seed+30);const h=P[2],up=(.05+.40*h*h)*ease(24,4,spot(far,P[0],P[1]))*(h>.25?1:-.8),t=cl((x-P[0])*P[4]+(z-P[1])*P[5],-9,9),w=.35+1.2*mid*torn,g=1-ease(w*.2,w,P[3]);a+=near*((h-.45)*1.6-up*t-g*1.6);m=max(m,g*near*1.2);}
      const q=(1-ease(5,5+7*torn,d))*ease(-2,1,d);if(q>0){plate(x+(fine-.5)*2,z,4.8,seed+40);const h=P[2],g=1-ease(.1,.8,P[3]);a+=q*((h-.5)*1.4-.25*((h*7.3)%1-.3)*((x-P[0])*P[4]+(z-P[1])*P[5])-.5*g);m=max(m,q*g);}
      // Long cracks along the edge, where the ground wants to slide in; between them and the print it has sunk a little.
      const part=ease(.50,.60,soft(x/31,z/31,seed+55));if(part>0){const ring=d+(rough(x/21,z/21,seed+50)-.5)*14,g=max(1-ease(.2,1.1,abs(ring-10)),1-ease(.15,.8,abs(ring-21)))*part;a-=g*2.2+part*1.1*ease(3,6,d)*(1-ease(9,10,ring));m=max(m,g);}
      // Bare earth: the crest, and tongues of it thrown out over the grass.
      m=max(m,split[o],ease(4,.8,d+(fine-.5)*7-(mid-.4)*7),ease(.47,.58,mid*.6+fine*.4+(1-d/24)*.26-.07)*ease(27,13,d));return a-split[o]*2.4*ease(-1,3,d)+(fine-.5)*.8*near;};
    // Inside: his sole's own cast. Deepest under heel and ball, a rise under the arch, a ridge where the toes push off, thin ridges from the gaps between the slabs of his sole.
    const bell=(z,a,w)=>{const q=(z-a)/w;return exp(-q*q);},gap=v=>1-ease(.3,1.7,abs(v)),floorAt=(x,z,L)=>{const sole=ease(3.5,0,L);let b=L-DEEP;
      if(sole>0){const press=1.7*bell(z,-38,24)+1.5*bell(z,72,20)+1.0*ease(104,128,z)+.7*ease(112,126,z)*ease(-20,-40,x)-2.8*bell(z,14,30)*(.75-.007*x)-2.6*bell(z,98+4*sin(x/14),4.2)*(.7+.6*mid),
        seam=max(gap(z+20+3*sin(x/17)),gap(z-31-4*sin(x/13+1)),gap(x-7-5*sin(z/19))*ease(46,30,z),gap(abs(x+3*sin(z/9))-24)*ease(31,38,z)*ease(94,86,z));b-=sole*(press-seam*1.5*ease(.42,.60,mid)+(wide-.5)*1.2+(mid-.5)*1.1+(fine-.5)*.7);}
      const wall=ease(.2,2,L)*ease(2,-1,L-DEEP);if(wall>0){const h=2.1,q=b/h+mid*1.6,f=floor(q);b=mix(b,(f+ease(.45,1,q-f)-mid*1.6)*h,.75*wall*ease(.35,.55,wide))+wall*(rough(x/2.4,z/2.4,seed+60)-.5)*1.5;}return b;};   // benches in the wall
    const slide=(y,x,z,D)=>{for(let i=0;i<slides.length;i++){const s=slides[i],u=x-s[0],v=z-s[1],r=s[2],in1=-(u*s[3]+v*s[4]),along=u*s[4]-v*s[3],p=hypot(along*.62,in1*1.15)+(mid-.5)*r*1.1+(fine-.5)*r*.35;
        if(p<r&&D>-r*.7){const q=ease(r,r*.9,p);y=mix(y,min(y,max(-1-.45*(in1+r*.9)+(mid-.5)*3,-DEEP)),q);m=max(m,q);}const l=hypot(along*.8,(in1-r*1.0)*.9)/(r*1.25)+(mid-.5)*.5;if(l<1&&D<0)y+=(1-l*l)**2*3.6*(.5+fine)*ease(0,-3,D);}return y;};
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const o=at0(i,j),x=X(i),z=Y(j),e=edge(x,z-MZ);if(e>-1)continue;const D=far[o],fade=ease(-1,-14,e);wide=rough(x/42,z/42,seed);mid=rough(x/13,z/13,seed+9);fine=rough(x/4,z/4,seed+20);m=0;
      const d=D+(mid-.5)*4.5*ease(-6,2,D);let y;if(D<9){const a=d>-3?outside(x,z,d,o):0,b=floorAt(x,z,low[o]),h=cl(.5-(b-a)/2.4);y=mix(a,b,h)-h*(1-h)*.72;}else y=outside(x,z,d,o);if(abs(D)<34)y=slide(y,x,z,D);H[o]=y*fade;soil[o]=cl(max(m,D<-.5?1:0))*ease(-2,-8,e);}calm(H);
    const slopes=h=>{const g=new Float32Array(n*2);for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const o=at0(i,j);g[o*2]=(h[o+1]-h[o-1])/(2*DOT);g[o*2+1]=(h[o+NX]-h[o-NX])/(2*DOT);}return g;},tilt=slopes(H);
    for(let o=0;o<n;o++)soil[o]=max(soil[o],ease(.55,1.0,hypot(tilt[o*2],tilt[o*2+1])));   // steep ground holds no grass
    // Worn by rain: the same, blurred, lower.
    let worn=H.map(v=>v>0?v*.72:v);const R=4,blur=(a,s,c,rows,step)=>{const w=new Float32Array(n);for(let r=0;r<rows;r++){const o=r*step;let t=a[o]*(R+1);for(let q=1;q<=R;q++)t+=a[o+q*s];for(let q=0;q<c;q++){w[o+q*s]=t/(2*R+1);t+=a[o+min(c-1,q+R+1)*s]-a[o+max(0,q-R)*s];}}return w;};for(let k=0;k<3;k++)worn=blur(blur(worn,1,NX,NZ,NX),NX,NZ,NX,1);
    // How high the ground around stands, seen from each spot, in eight directions (its slope): for shade and for the light of the sky. Half as fine.
    const M=NX/2,N=NZ/2,seen=[0,1].map(()=>new Uint8Array(M*N*4)),go=[1.2,2.2,3.6,5.5,8,11.5,16,22,30,42],sight=(T,c,di,dj)=>{for(let j=0;j<N;j++)for(let i=0;i<M;i++){const h=H[at0(i*2+1,j*2+1)];let s=0;for(let k=0;k<10;k++){const a=i*2+1+di[k],b=j*2+1+dj[k];if(a<0||b<0||a>=NX||b>=NZ)break;const e=(H[b*NX+a]-h)/go[k];if(e>s)s=e;}T[(j*M+i)*4+c]=min(255,round(s*127.5));}};
    if(THREE)for(let q=0;q<8;q++)sight(seen[q>>2],q&3,go.map(g=>round(sin(q*PI/4)*g/DOT)),go.map(g=>round(cos(q*PI/4)*g/DOT)));
    // What lies about: slabs of turf, thrust up along the edge or fallen over, clods, and blocks that rolled down to the wall's foot. [x, z, size, turned; how tilted, how thick, how high the ground is there, turf 1 or earth 0].
    // None hangs on a steep wall.
    const lie=new Float32Array(LIE*8),steep=(x,z)=>{const o=at0(cl(floor((x+HX)/DOT),0,NX-1),cl(floor((z-MZ+HZ)/DOT),0,NZ-1))*2;return hypot(tilt[o],tilt[o+1]);};
    for(let i=0;i<LIE;i++){const big=i<16,kind=i<LIE*.42?0:i<LIE*.80?1:2,q=rnd(),size=big?rnd(6,9.5):kind===0?mix(1.6,6.2,q*q*q):kind===1?mix(.5,2.0,q*q):mix(.7,3.4,q*q*q);let x,z,u,v;
      for(let k=0;k<12;k++){const p=some(),g=rough(p[0]/30,p[1]/30,seed+90)>.5||rnd()<.35,d=big?rnd(3,6.5):kind===0?rnd(1,g?12:5):kind===1?(rnd()<.6?rnd(2,20):-rnd(6,16)):-rnd(6,24);[u,v]=out(...p);x=p[0]+u*d+rnd(-3,3);z=p[1]+v*d+rnd(-3,3);if(steep(x,z)<(kind?.55:.8))break;}
      lie.set([x,z,size,Math.atan2(u,v)+rnd(-.5,.5),big?rnd(.45,.95):kind===0?(rnd()<.78?rnd(.15,.8):-rnd(.3,1.1)):rnd(-1,1),big?rnd(.2,.3):kind===0?rnd(.22,.42):rnd(.5,.9),spot(H,x,z),kind===0&&rnd()<.8?1:kind===1&&rnd()<.35?1:0],i*8);}
    return {H,worn,soil,D:far,tilt,wear:slopes(worn),seen,lie};};
  if(W.only)return [1,2].map(bake);/* KEEP: all that a worker is asked for */const feet=THREE&&typeof keptShapes!=='undefined'&&keptShapes.take('prints',[])||[1,2].map(bake),KINDS=feet.length;

  // ---------- what each print is like now ----------
  // One print: where [x, z, turn], left 1 or right -1, which shape, how far it is pressed in at the heel and at the toes, how worn, how high its water stands (his sizes), how green, fresh or very old, how deep all in all.
  const river1=river||(()=>1e9),land=j=>j*W.STEP,list=[],wet=new Map();let now=0,path=first,era=null,old=[];
  const heel=k=>ease(0,.27,k),toes=k=>ease(.09,.33,k);
  const step=(j,t)=>{const age=t-land(j),k=age/W.STRIDE,m=mod(j,2)?-1:1,s=j*W.LENGTH+W.LEAD,[x,z,a]=path(s),hx=Z.hip[0]*m*K,p={x:x+cos(a)*hx,z:z-sin(a)*hx,a,m,kind:mod(floor(j/2),KINDS),heel:heel(k),toes:toes(k),age,worn:.9*ease(14,190,age),green:ease(45,200,age),dry:ease(9,70,age),deep:1-ease(32*W.STEP,35*W.STEP,age),fresh:1,step:j,water:mix(-12.2,-5.2,cl((age-11)/170)**.55)};if(age<11)p.water=-20;
    // One that has hit the river fills up at once.
    const zz=mod(p.z,6553.6*K);let w=wet.get(j);if(!w||abs(w[0]-p.x)>2*K||abs(w[1]-zz)>2*K){let d=1e9;for(let v=-60;v<=150;v+=15)for(const u of [-50,0,50])d=min(d,river1(p.x+(u*cos(a)+v*sin(a))*K,p.z+(-u*sin(a)+v*cos(a))*K));if(wet.size>900)wet.clear();wet.set(j,w=[p.x,zz,d<9*K?1:0]);}p.flood=w[2];if(p.flood)p.water=mix(-12,-.9,ease(W.STRIDE*.6,W.STRIDE*.6+26,age));return p;};
  // The very old ones: he has always walked here. Beside and under his new ones, grown over, most of them ponds.
  const ancient=(i,n)=>{const h=q=>hash(mod(i,n),n,q),m=h(1)<.5?-1:1,s=era.from+(i+.2*(h(2)-.5))*era.long/n,[x,z,a]=path(s),side=(mod(mod(i,n),2)?-1:1)*mix(70,238,h(3))*K,wet=h(4)<.68;return {x:x+cos(a)*side,z:z-sin(a)*side,a:a+(h(5)-.5)*.22,m,kind:floor(h(6)*KINDS)%KINDS,heel:1,toes:1,age:1e6,worn:1,green:1,dry:1,deep:mix(.26,.46,h(7)),fresh:0,step:null,flood:0,water:wet?-mix(4.4,5.4,h(8))*mix(.26,.46,h(7)):-30};};
  const inside=(p,x,z)=>{const c=cos(p.a),s=sin(p.a),a=x-p.x,b=z-p.z;return [(a*c-b*s)/K*p.m,(a*s+b*c)/K-MZ];};
  const read=(h,u,v)=>{const a=cl((u+HX)/DOT-.5,0,NX-1.001),b=cl((v+HZ)/DOT-.5,0,NZ-1.001),i=floor(a),j=floor(b),f=a-i,g=b-j,o=j*NX+i;return mix(mix(h[o],h[o+1],f),mix(h[o+NX],h[o+NX+1],f),g);};
  const power=(p,v)=>mix(p.heel,p.toes,ease(-20,100,v+MZ))*p.deep;
  const at=(x,z)=>{let y=0,water=null,inn=0,which=null,most=0;for(const p of [...old,...list]){const [u,v]=inside(p,x,z);if(edge(u,v)>0)continue;const f=feet[p.kind],w=power(p,v);let h=mix(read(f.H,u,v),read(f.worn,u,v),p.worn)*w;if(p.flood&&h>0)h*=ease(4.5*K,11*K,river1(x,z));const d=read(f.D,u,v),k=cl(.5-d/2)*w/p.deep;y=y*mix(1,ease(0,4,d),p.fresh*w)+h;if(k>most){most=k;inn=k;which=p;water=p.water*K;}}
    y*=K;if(water!==null&&y>water)water=null;return {y,in:inn,water,print:which};};
  const sink=(m,t=now)=>{const j=2*floor(t/W.STRIDE+(m>0?0:.5))-(m>0?0:1),k=(t-land(j))/W.STRIDE;return DEEP*heel(k)*(1-ease(giantWalk.STANCE,giantWalk.STANCE+.055,k));};
  let pic=null;const update=(t,way=path,round1=null,cam=null)=>{path=way;now=t;era=round1||{long:6553.6*K,from:0};const j=floor(t/W.STEP);list.length=0;for(let i=0;i<FRESH;i++)list.push(step(j-i,t));
    const n=max(1,round(era.long/(430*K))),gap=era.long/n,i0=round((j*W.LENGTH+W.LEAD-era.from)/gap),half=min(era.loop?floor(n/2):99,OLD/2-1,floor(9800*K/gap));old=[];for(let i=-half;i<=half;i++)if(!era.loop||2*half<n||i<half)old.push(ancient(i0+i,n));if(pic)pic(cam);};

  // ---------- the picture ----------
  const CLOSE=10,CELL=25.6*K,GRID=768,f1=v=>Number(v).toFixed(4);   // the map of what is near: 256 m to a dot, 196 km wide
  // vertex: for a vertex shader (there no size of a dot on the screen is known): the text of float river(vec2).
  const head=vertex=>`${vertex||''}uniform highp sampler2DArray tile;uniform sampler2DArray seen;uniform sampler2D spots;uniform highp sampler2D pNow;uniform vec3 pWin;
    vec4 pn(int i,int k){return texelFetch(pNow,ivec2(k,i),0);}
    vec2 spotsAt(vec2 p){vec2 o=abs(p-pWin.xy);return max(o.x,o.y)>pWin.z?vec2(0.):texelFetch(spots,ivec2(mod(floor(p/${f1(CELL)}),${GRID}.)),0).rg*255.;}
    vec2 toPrint(int i,vec2 p){vec4 a=pn(i,0);vec2 q=p-a.xy;return vec2(q.x*a.z-q.y*a.w,q.x*a.w+q.y*a.z)/${f1(K)}*vec2(pn(i,2).y,1.)-vec2(0.,${MZ}.);}
    float edgeOf(vec2 l){vec2 o=abs(l)-vec2(${HX-CORNER}.,${HZ-CORNER}.);return length(max(o,0.))+min(max(o.x,o.y),0.)-${CORNER}.;}
    bool hole(vec2 p){vec2 s=spotsAt(p);return s.x>.5&&edgeOf(toPrint(int(s.x-.5),p))<-4.||s.y>.5&&edgeOf(toPrint(int(s.y-.5),p))<-4.;}   // here the plain is left out: a print's own ground lies there
    // What the prints do to this spot: height, slope, bare earth, how far from an edge (0 in it .. 1: 330 m), sun and sky that reach it, water, what grows.
    float dH,dSoil,dFar,dLit,dSky,dWet,dGreen,dDry,dTree,dFresh,dMud;vec2 dG,dU,dV,dOut;vec3 dAt;vec4 dTurn;
    vec4 look8(float a,out vec4 far){vec4 w=vec4(0.);far=vec4(0.);a=mod(a/.78539816,8.);for(int k=0;k<4;k++){float d=abs(a-float(k));w[k]=max(0.,1.-min(d,8.-d));d=abs(a-float(k)-4.);far[k]=max(0.,1.-min(d,8.-d));}return w;}
    vec2 local(vec2 v,vec4 t){return vec2((v.x*t.x-v.y*t.y)*t.z,v.x*t.y+v.y*t.x);}
    float wallTo(vec2 way,vec3 at,vec4 t,float blur){vec2 v=local(way,t);vec4 b,a=look8(atan(v.x,v.y),b);return 2.*(dot(textureLod(seen,at,blur),a)+dot(textureLod(seen,at+vec3(0.,0.,1.),blur),b));}   // how high (slope) the ground stands that way
    void one(int i,vec2 p){vec2 l=toPrint(i,p);float e=edgeOf(l);if(e>0.)return;vec4 A=pn(i,0),B=pn(i,1),C=pn(i,2),D=pn(i,3),t=vec4(A.zw,C.y,1.);vec2 u=(l+vec2(${HX}.,${HZ}.))/vec2(${2*HX}.,${2*HZ}.);
      ${vertex?'vec4 f=textureLod(tile,vec3(u,C.x*2.),0.),g=textureLod(tile,vec3(u,C.x*2.+1.),0.);':`vec2 U=local(dU,t)/vec2(${2*HX*K}.,${2*HZ*K}.),V=local(dV,t)/vec2(${2*HX*K}.,${2*HZ*K}.);vec4 f=textureGrad(tile,vec3(u,C.x*2.),U,V),g=textureGrad(tile,vec3(u,C.x*2.+1.),U,V);`}
      float w=mix(B.x,B.y,smoothstep(-20.,100.,l.y+${MZ}.))*B.w,h=mix(f.x,g.x,B.z)*w,in1=clamp(1.-g.w*3.,0.,1.);if(D.z>.5&&h>0.)h*=smoothstep(45.,110.,river(p));vec2 s=mix(f.yz,g.yz,B.z)*w;s.x*=C.y;
      float keep=mix(1.,smoothstep(0.,.12,g.w),D.y*w);dH=dH*keep+h*${f1(K)};dG=dG*keep+vec2(s.x*A.z+s.y*A.w,-s.x*A.w+s.y*A.z);
      float hi=w*(1.-.35*B.z);vec3 q=vec3(u,C.x*2.);
      #ifdef EARTH
      bool wet=h*${f1(K)}<C.z;float up=wet?hi*clamp((4.*w-C.z/${f1(K)})/(14.*w+.01),0.,1.):hi;dLit*=smoothstep(-.07,.05,${f1(1)}*sun.y/length(sun.xz)-wallTo(sun.xz,q,t,wet?3.:B.z*2.6)*up);float m=dot(textureLod(seen,q,wet?4.:B.z*2.)+textureLod(seen,q+vec3(0.,0.,1.),wet?4.:B.z*2.),vec4(.25))*up;dSky*=1./(1.+.9*m+1.5*m*m);
      #endif
      vec2 o=sign(l)*max(abs(l)-vec2(24.,88.),0.);o/=max(length(o),.01);o.x*=C.y;
      if(D.y>.5){dSoil=f.w*smoothstep(.0,.45,w);dFar=mix(1.,g.w,smoothstep(0.,.5,w));dGreen=C.w;dDry=D.x;dFresh=1.;dOut=vec2(o.x*A.z+o.y*A.w,-o.x*A.w+o.y*A.z);}
      else dTree=max(dTree,smoothstep(.0,.05,g.w)*(1.-smoothstep(.22,.85,g.w)));   // a ring of old woods about a clearing or a pond in the shape of his foot
      if(D.y>.5&&g.w<.5||h*${f1(K)}<dWet-1.&&dWet<-1e3||dWet<-1e3){if(g.w<.45){dWet=C.z;dAt=q;dTurn=vec4(t.xyz,hi*clamp((4.*w-C.z/${f1(K)})/(14.*w+.01),0.,1.));dMud=D.y>.5?1.-smoothstep(40.,150.,D.w):0.;}}}
    void dent(vec2 p){dH=dSoil=dTree=dFresh=dGreen=dMud=0.;dFar=dLit=dSky=1.;dWet=-1e4;dG=dOut=vec2(0.);dDry=1.;dAt=vec3(0.);dTurn=vec4(1.,0.,1.,0.);${vertex?'':'dU=dFdx(p);dV=dFdy(p);'}vec2 s=spotsAt(p);if(s.y>.5)one(int(s.y-.5),p);if(s.x>.5)one(int(s.x-.5),p);}
  `;
  const only=s=>`\n#ifdef EARTH\n${s}\n#endif\n`;
  // What the skin of the land (scene.js) takes in: the lie of the ground and its woods; its earth; the light of the sky; its water.
  const glsl={head,lie:only('dent(p);k.xy+=dG;k.z*=dLit;k.w=max(k.w*mix(1.,smoothstep(.22,.80,dFar+(grain(vec3(p/210.,3.1)).a-.5)*.7),dFresh),max(dTree,dFresh*dGreen*.8*smoothstep(.0,.12,dFar))*step(dWet,dH-1.)*smoothstep(.34,.60,grain(vec3(p/260.,8.1)).a*.7+grain(vec3(p/70.,8.1)).a*.3+.16*dTree));'),
    earth:only(`float deep=max(0.,-w.y),wetEarth=0.;{
      vec4 A=grain(vec3(p.x/61.,w.y/40.,p.y/61.)),B=grain(vec3(p.x/17.,w.y/11.,p.y/17.)),C1=grain(vec3(p.x/4.6,w.y/3.4,p.y/4.6)),D1=grain(vec3(p.x/1.3,w.y/1.,p.y/1.3));float up=1./sqrt(1.+dot(k.xy,k.xy)),lay=w.y+(A.a-.5)*15.+(a.a-.5)*16.;
      // Beaten down: the grass around is dark and torn, the woods lie flat, pointing away.
      float hurt=dFresh*(1.-smoothstep(.30,.95,dFar+(c.a-.5)*.55))*(1.-dGreen);g*=1.-.34*hurt;
      vec2 L=vec2(dot(p,dOut),dot(p,vec2(-dOut.y,dOut.x)));L.y+=(c.a-.5)*26.+(d.a-.5)*9.;vec4 T=grain(vec3(L.x/15.,L.y/2.9,2.2+c.a*1.5));float fell=dFresh*texture2D(skinTex,p/65536.).w*smoothstep(.10,.30,dFar)*(1.-smoothstep(.62,.92,dFar+(c.a-.5)*.4))*(1.-dGreen*.8);g=mix(g,mix(vec3(.050,.062,.026),vec3(.155,.125,.078),smoothstep(.48,.74,T.a+.3*(e.a-.5))),fell*.5);
      // The earth in layers: black on top, then loam, clay, grey marl.
      float band=grain(vec3(lay/13.,A.a*.6,3.)).a*.65+grain(vec3(lay/4.1,A.a*.5,7.)).a*.35;vec3 e1=mix(vec3(.118,.064,.030),vec3(.270,.155,.072),smoothstep(.35,.65,band));e1=mix(vec3(.078,.053,.032),e1,smoothstep(3.,15.,deep+(B.a-.5)*8.+12.*smoothstep(8.,40.,w.y)*A.a));e1=mix(e1,mix(vec3(.150,.135,.112),vec3(.215,.180,.130),band),smoothstep(58.,82.,deep+(A.a-.5)*30.)*.75);
      e1*=(.62+.42*B.a+.34*C1.a)*mix(1.28,1.,smoothstep(.45,.85,up));   // a fresh cut is brighter
      wetEarth=smoothstep(30.,80.,deep+(A.a-.5)*50.)*(1.-dDry);e1*=mix(1.12,.60,wetEarth)*mix(1.,1.16,dDry);
      float bare=smoothstep(.30,.62,dSoil+(B.a-.5)*.5+(C1.a-.5)*.3);float grown=smoothstep(.0,.30,dGreen*1.25-.12-(A.a*.5+B.a*.35+(1.-up)*.8)*.75+.12*smoothstep(-90.,0.,w.y));bare*=1.-grown*.88;
      g=mix(g,e1,bare);float reed=(1.-dFresh)*step(dWet,dH)*smoothstep(7.,1.,dH-dWet);g=mix(g,vec3(.135,.140,.048)*(.6+.8*d.a),reed*.8);
      n=normalize(n-(A.xyz*.16+B.xyz*.26+C1.xyz*.24+D1.xyz*.16)*bare*vec3(1.,.4,1.));wetEarth*=bare;water*=step(-3.,w.y)*(1.-smoothstep(.2,.6,dSoil));}`),
    sky:only('under*=dSky;'),
    pond:only(`{vec3 r=reflect(-v,n);col+=sunCol*(.10*pow(max(dot(r,sun),0.),14.)*s+.0)*wetEarth+heaven(vec3(r.x,abs(r.y),r.z))*wetEarth*.10*pow(1.-max(0.,dot(n,v)),3.)*dSky;col+=g*sunCol*.10*(1.-dSky)*k.z*dSoil;
      float d0=dWet-dH;if(d0>-.6){vec4 q1=grain(vec3(p/37.+w0*9.,time*.05)),q2=grain(vec3(p/9.-w0*20.,time*.09));vec3 N=normalize(vec3((q1.x+q2.x)*.012,1.,(q1.y+q2.y)*.012)),R=reflect(-v,N);float up=R.y/max(.001,length(R.xz)),wall=wallTo(R.xz,dAt,dTurn,3.5)*dTurn.w*1.3,see=smoothstep(-.05,.05,up-wall);
        vec3 m=mix(heaven(vec3(R.x,max(.04,R.y),R.z)),mix(vec3(.10,.075,.048),vec3(.050,.066,.026),max(dGreen,1.-dFresh))*1.3*day/* NIGHT */,1.-see),bed=mix(mix(vec3(.060,.075,.040),vec3(.012,.034,.036),smoothstep(0.,14.,d0)),vec3(.095,.068,.038),dMud)*(skyCol*.6+sunCol*.5*s);float F=.03+.97*pow(1.-max(0.,dot(N,v)),4.);
        col=mix(col,mix(bed,m,max(F,.10)),smoothstep(-.6,1.6,d0+(d.a-.5)*1.2)*(.55+.45*smoothstep(0.,9.,d0)));if(night>0.)col+=nightGlint(R,w)*see*step(0.,d0);/* NIGHT */}}`)};
  // The shapes as pictures, and what each print is like now: scene.js puts these with its own uniforms.
  const grid=new Uint8Array(GRID*GRID*2),state=new Float32Array(ALL*16),uniforms=(()=>{if(!THREE)return null;const half=THREE.DataUtils.toHalfFloat,px=new Uint16Array(NX*NZ*4*2*KINDS),eyes=new Uint8Array(NX*NZ*2*KINDS);feet.forEach((f,q)=>{[[f.H,f.tilt],[f.worn,f.wear]].forEach(([h,g],w)=>{let o=(q*2+w)*n*4;for(let k=0;k<n;k++){px[o++]=half(h[k]);px[o++]=half(g[k*2]);px[o++]=half(g[k*2+1]);px[o++]=half(w?cl(f.D[k]/33):f.soil[k]);}});f.seen.forEach((s,w)=>eyes.set(s,(q*2+w)*NX*NZ));});
    const array=(d,w,h,n,type,o)=>{const t=new THREE.DataArrayTexture(d,w,h,n);t.format=THREE.RGBAFormat;t.type=type;t.magFilter=t.minFilter=THREE.LinearFilter;t.unpackAlignment=4;Object.assign(t,o);t.needsUpdate=true;return t;};
    const spots=new THREE.DataTexture(grid,GRID,GRID,THREE.RGFormat,THREE.UnsignedByteType);spots.magFilter=spots.minFilter=THREE.NearestFilter;spots.unpackAlignment=1;spots.needsUpdate=true;
    return {tile:{value:array(px,NX,NZ,2*KINDS,THREE.HalfFloatType,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:8})},seen:{value:array(eyes,NX/2,NZ/2,2*KINDS,THREE.UnsignedByteType,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter})},spots:{value:spots},lies:{value:(()=>{const d=new Float32Array(LIE*8*KINDS);feet.forEach((f,q)=>d.set(f.lie,q*LIE*8));const t=new THREE.DataTexture(d,LIE*2,KINDS,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t;})()},near:{value:new Float32Array(CLOSE)},pNow:{value:(()=>{const t=new THREE.DataTexture(state,4,ALL,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t;})()},pWin:{value:new THREE.Vector3(0,0,0)}};})();
  // shader: scene.js's own (its light and air); skin: the skin of the land; land: how high the plain is without prints, metres to its texture's side. Three draws: prints from near, prints from afar, clods and slabs.
  const show=({shader,skin,river,group,side=65536})=>{const V=uniforms;
    // The ground of a print: a net over its box, ten metres to a mesh from near, twenty from afar, there wider and wider the farther it is (its dots draw together, so nothing jumps).
    const LIFT=`uniform sampler2D tallTex;uniform float far;attribute float which;varying vec3 vW;void main(){int i=int(which+.5);vec4 A=pn(i,0);vec3 q=position;if(far>0.){float s=max(0.,log2(length(vec3(A.x,0.,A.y)-cameraPosition)*far/${f1(1300*K)})),n=min(floor(s),2.),c=2.*exp2(n);q=mix(floor(q/c)*c,floor(q/c*.5)*c*2.,smoothstep(.5,.9,s-n));}vec2 l=vec2(q.x*pn(i,2).y,q.z+${MZ}.)*${f1(K)};vec2 p=A.xy+vec2(l.x*A.z+l.y*A.w,-l.x*A.w+l.y*A.z);dent(p);vW=vec3(p.x,textureLod(tallTex,p/${side}.,0.).r+max(dH,dWet),p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
    const nets=[1,2].map(c=>{const nx=round((HX+4)/c),nz=round((HZ+6)/c),p=[],id=[],no=new Map(),v=(i,j)=>{const k=(j+nz)*(2*nx+1)+i+nx;if(!no.has(k)){no.set(k,p.length/3);p.push(i*c,0,j*c);}return no.get(k);},C=c>1?16:c;
      for(let j=-nz;j<nz;j++)for(let i=-nx;i<nx;i++){const a=floor(i*c/C)*C,b=floor(j*c/C)*C,x=cl(0,a,a+C),z=cl(0,b,b+C);if(edge(x,z)>-.2)continue;const q=v(i,j),e=v(i+1,j),d=v(i,j+1),f=v(i+1,j+1);id.push(q,d,e,e,d,f);}
      const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);const w=new THREE.InstancedBufferAttribute(new Float32Array(ALL),1);w.setUsage(THREE.DynamicDrawUsage);g.setAttribute('which',w);
      const m=new THREE.Mesh(g,shader({side:THREE.DoubleSide,uniforms:{far:{value:c>1?1:0}},vertexShader:head(river)+LIFT,fragmentShader:'#define EARTH\n'+skin+'varying vec3 vW;void main(){gl_FragColor=vec4(show(air(skin(vW),vW)),1.);}'}));m.frustumCulled=false;m.renderOrder=4;group.add(m);return m;});
    // LIGHT: far off LIFT draws the dots together to 4, then 8 of their steps; there only the meshes that are left are drawn (the others have no width): the same picture with a 4th, a 16th of the triangles.
    for(const w of [4,8]){const g0=nets[1].geometry,P=g0.attributes.position.array,I=g0.index.array,id=[];for(let i=0;i<I.length;i+=6){const f=I[i+5]*3;if(P[f]%w===0&&P[f+2]%w===0)for(let k=0;k<6;k++)id.push(I[i+k]);}
      const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',g0.attributes.position);g.setIndex(id);const a=new THREE.InstancedBufferAttribute(new Float32Array(ALL),1);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('which',a);const m=new THREE.Mesh(g,nets[1].material);m.frustumCulled=false;m.renderOrder=4;group.add(m);nets.push(m);}
    // Slabs and clods: one stone with seven sides, each time stretched, turned and dented in its own way, on up to CLOSE prints.
    const lies=(()=>{const p=[],id=[],S=7;[[.95,1],[1,.35],[.80,-.5],[.42,-1]].forEach(([r,y])=>{for(let i=0;i<S;i++)p.push(sin(i/S*2*PI)*r,y,cos(i/S*2*PI)*r);});for(let j=0;j<3;j++)for(let i=0;i<S;i++){const a=j*S+i,b=j*S+(i+1)%S;id.push(a,a+S,b,b,a+S,b+S);}for(let i=1;i<S-1;i++)id.push(0,i,i+1);
      const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);const m=new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:'#define EARTH\nuniform vec3 sun;\n'+head(river)+`uniform sampler2D lies,tallTex;uniform float near[${CLOSE}];varying vec3 vW,vL,vT;varying float vS;
        void main(){int k=gl_InstanceID%${LIE},i=int(near[gl_InstanceID/${LIE}]+.5);vec4 A=pn(i,0),B=pn(i,1),C=pn(i,2),a=texelFetch(lies,ivec2(k*2,int(C.x+.5)),0),b=texelFetch(lies,ivec2(k*2+1,int(C.x+.5)),0);float n=float(k),w=mix(B.x,B.y,smoothstep(-20.,100.,a.y))*B.w,old=B.z;
        vec3 q=position;float r=1.+.42*sin(n*7.1+atan(q.x,q.z)*2.+q.y)*sin(n*3.7+q.x*2.6);q.xz*=r;q.y+=(.35*sin(n*5.3+q.x*2.)+.25*sin(n*2.9+q.z*2.4))*(position.y>.9?.6:1.);q.x*=.62+.38*sin(n*1.7);vT=vec3(position.y,b.w,n);
        q*=vec3(1.,b.y,1.)*a.z*.5*smoothstep(.25,.75,w)*(1.-.35*old);float c=cos(b.x),s=sin(b.x);q.yz=vec2(q.y*c+q.z*-s,q.y*s+q.z*c);c=cos(a.w);s=sin(a.w);q.xz=vec2(q.x*c+q.z*s,-q.x*s+q.z*c);vL=position*a.z*${f1(K)};
        vec2 l=vec2((a.x+q.x)*C.y,a.y+q.z)*${f1(K)},o=vec2(a.x*C.y,a.y)*${f1(K)};vec2 p=A.xy+vec2(l.x*A.z+l.y*A.w,-l.x*A.w+l.y*A.z),p0=A.xy+vec2(o.x*A.z+o.y*A.w,-o.x*A.w+o.y*A.z);dent(p0);vS=mix(dLit,1.,.25)*mix(dSky,1.,.4);
        vW=vec3(p.x,textureLod(tallTex,p0/${side}.,0.).r+dH+(q.y-a.z*b.y*(.04+.5*old))*${f1(K)},p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
        fragmentShader:`varying vec3 vW,vL,vT;varying float vS;void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(n,cameraPosition-vW)<0.)n=-n;vec4 a=grain(vL/19.+vT.z),b=grain(vL/5.+vT.z*.3),c=grain(vL/1.6),w=grain(vec3(vW.xz/128.,6.5));n=normalize(n-(a.xyz*.35+b.xyz*.32+c.xyz*.2));
        float turf=vT.y*smoothstep(.72,.90,vT.x+(b.a-.5)*.5);vec3 e=mix(mix(vec3(.078,.053,.032),vec3(.105,.062,.032),a.a),vec3(.225,.138,.070),smoothstep(.45,.75,b.a*.5+a.a*.5)*.8)*(.62+.5*b.a+.35*c.a),g=mix(vec3(.080,.112,.028),vec3(.165,.178,.052),w.a*.6+b.a*.4)*(.66+.4*c.a);
        gl_FragColor=vec4(show(air(mix(e,g,turf)*(sunCol*max(0.,dot(n,sun))*vS*shadowed(vW+vec3(0.,3.,0.),6.)+skyCol*(.38+.2*n.y)*vS),vW)),1.);}`}));m.frustumCulled=false;m.renderOrder=3;group.add(m);return m;})();
    const ball=new THREE.Sphere(new THREE.Vector3(),180*K),view=new THREE.Frustum(),M=new THREE.Matrix4();let here=[];
    pic=cam=>{const all=[...list,...old];all.forEach((p,i)=>state.set([p.x,p.z,cos(p.a),sin(p.a),p.heel,p.toes,p.worn,p.deep,p.kind,p.m,p.water*K,p.green,p.dry,p.fresh,p.flood,p.age],i*16));V.pNow.value.needsUpdate=true;
      const cx=round((cam?cam.position.x:0)/CELL)*CELL,cz=round((cam?cam.position.z:0)/CELL)*CELL;V.pWin.value.set(cx,cz,GRID*CELL/2-CELL);
      let same=here.length===all.length*2+2&&here[0]===cx&&here[1]===cz;for(let i=0;same&&i<all.length;i++)same=abs(all[i].x-here[i*2+2])<2&&abs(all[i].z-here[i*2+3])<2;if(!same){here=[cx,cz,...all.flatMap(p=>[p.x,p.z])];grid.fill(0);all.forEach((p,i)=>{if(max(abs(p.x-cx),abs(p.z-cz))>GRID*CELL/2-300*K)return;const r=180*K,c=CELL*.71/K;for(let b=floor((p.z-r)/CELL);b<=(p.z+r)/CELL;b++)for(let a=floor((p.x-r)/CELL);a<=(p.x+r)/CELL;a++){const [u,v]=inside(p,(a+.5)*CELL,(b+.5)*CELL);if(edge(u,v)<c)grid[(mod(b,GRID)*GRID+mod(a,GRID))*2+(p.fresh?0:1)]=i+1;}});V.spots.value.needsUpdate=true;}
      if(!cam)return;view.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const coarse=nets[1].material.uniforms.far.value=cam.userData.coarse||1;/* LIGHT: how much larger a dot of this picture is than one of 1440 rows at 40 degrees */const l=nets.map(()=>[]);all.forEach((p,i)=>{const c=48*K,x=p.x+sin(p.a)*c,z=p.z+cos(p.a)*c,d=hypot(x-cam.position.x,z-cam.position.z,cam.position.y);ball.center.set(x,0,z);if(p.heel>0&&d<9700*K&&view.intersectsSphere(ball))l[d<520*K?0:1+min(2,floor(max(0,Math.log2(hypot(p.x-cam.position.x,p.z-cam.position.z,cam.position.y)*coarse/(1300*K)))))/* LIGHT */].push(i);});
      nets.forEach((m,q)=>{const a=m.geometry.attributes.which;a.array.set(l[q]);a.needsUpdate=true;m.geometry.instanceCount=l[q].length;m.visible=l[q].length>0;});
      const c=l.flat()/* LIGHT */.filter(i=>all[i].fresh&&all[i].worn<.85&&all[i].heel>.1).map(i=>[hypot(all[i].x-cam.position.x,all[i].z-cam.position.z),i]).filter(e=>e[0]<1500*K).sort((a,b)=>a[0]-b[0]).slice(0,CLOSE);c.forEach((e,q)=>V.near.value[q]=e[1]);lies.geometry.instanceCount=c.length*LIE;lies.visible=c.length>0;};
    return [...nets,lies];};
  return {update,at,sink,feet,show,glsl,uniforms,list:()=>[...list,...old],size:{HX,HZ,MZ,DEEP}};
};
if(typeof module!=='undefined')module.exports={prints};
