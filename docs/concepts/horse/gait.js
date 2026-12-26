// How a horse is built inside and how it goes: one skeleton and one gait for all four (horses.js puts a body on it). Metres, seconds; it looks along +z, its left is +x.
// A hoof on the ground is nailed to its spot in the world until it leaves it; the body moves over it and the leg is bent to fit. So it cannot slide, whatever speed or turn.
const horseGait=(()=>{
  const {sin,cos,atan2,acos,PI,abs,max,min,hypot,floor,sqrt,exp}=Math,TAU=2*PI,cl=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},mod=(a,b)=>((a%b)+b)%b,near=(a,b,r,dt)=>a+(b-a)*(1-exp(-r*dt));

  // ---------- the bones: where each joint is as it stands (1.6 m at the withers) ----------
  const REST={pelvis:[0,1.30,-.34],loin:[0,1.33,-.08],chest:[0,1.30,.20],neck1:[0,1.27,.60],neck2:[0,1.49,.80],neck3:[0,1.69,.95],head:[0,1.86,1.06],
    tail1:[0,1.43,-.77],tail2:[0,1.33,-.87],tail3:[0,1.16,-.92],tail4:[0,.98,-.94],tail5:[0,.80,-.95]};
  const UP={loin:'root',pelvis:'loin',chest:'loin',neck1:'chest',neck2:'neck1',neck3:'neck2',head:'neck3',tail1:'pelvis',tail2:'tail1',tail3:'tail2',tail4:'tail3',tail5:'tail4'};
  for(const [L,m] of [['L',1],['R',-1]]){
    const put=(n,up,x,y,z)=>{REST[n+L]=[x*m,y,z];UP[n+L]=up==='chest'||up==='pelvis'||up==='head'?up:up+L;};
    put('ear','head',.052,1.955,1.045);
    put('blade','chest',.115,1.40,.46);put('arm','blade',.165,1.085,.70);put('fore','arm',.150,.905,.475);put('shank','fore',.135,.480,.505);put('past','shank',.130,.170,.500);put('hoof','past',.130,.085,.560);
    put('thigh','pelvis',.140,1.215,-.500);put('gaskin','thigh',.165,.935,-.325);put('hock','gaskin',.130,.560,-.640);put('hpast','hock',.125,.175,-.645);put('hhoof','hpast',.125,.085,-.590);
  }
  const NAMES=['pelvis','loin','chest','neck1','neck2','neck3','head','tail1','tail2','tail3','tail4','tail5',...['L','R'].flatMap(L=>['ear','blade','arm','fore','shank','past','hoof','thigh','gaskin','hock','hpast','hhoof'].map(n=>n+L))],AT=Object.fromEntries(NAMES.map((n,i)=>[n,i]));

  // ---------- turning: quaternions [x,y,z,w] ----------
  const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  const qx=a=>[sin(a/2),0,0,cos(a/2)],qy=a=>[0,sin(a/2),0,cos(a/2)],qz=a=>[0,0,sin(a/2),cos(a/2)],qi=q=>[-q[0],-q[1],-q[2],q[3]];
  const spin=(q,v)=>{const [x,y,z,w]=q,a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return [v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a];};
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];

  // ---------- the gaits: speed (m/s), strides a second, share of a stride that a hoof stands, when each comes down (share of a stride): hind left, hind right, fore left, fore right ----------
  // Walk: four even beats, each hind just before the fore of its side. Trot: crosswise in pairs. Canter: three beats. Gallop: hind, hind, fore, fore, then all four in the air, gathered under it.
  const GAITS=[
    {name:'walk',  v:1.65,f:.95,duty:.62,at:[0,.50,.25,.75]},
    {name:'trot',  v:3.9, f:1.38,duty:.42,at:[0,.50,.50,1.0]},
    {name:'canter',v:7.5, f:1.68,duty:.33,at:[0,.24,.30,.55]},
    {name:'gallop',v:15,  f:2.30,duty:.215,at:[0,.125,.325,.480]}];
  const LEGS=[{h:1,L:'L',m:1},{h:1,L:'R',m:-1},{h:0,L:'L',m:1},{h:0,L:'R',m:-1}];

  // The way of a hoof through the air, from where it leaves the ground (0) to where it lands (1). [when, how far of the way, how high (m), how far the hoof is tipped (toe down, radians), how much the knee is folded]
  // At a gallop the foreleg folds until the hoof is near the elbow, then reaches; the hind leg kicks up behind, then swings far under the belly.
  const FLY={
    walk0:[[0,0,0,.75,.2],[.25,.16,.13,1.35,1.0],[.5,.50,.12,.95,.95],[.78,.93,.055,.05,.25],[1,1,0,-.06,.04]],
    walk1:[[0,0,0,.70],[.25,.15,.10,1.05],[.5,.50,.085,.55],[.78,.91,.05,.10],[1,1,0,-.05]],
    run0:[[0,0,0,.95,.12],[.16,.06,.24,1.75,.9],[.36,.32,.46,2.45,1.70],[.56,.68,.45,1.80,1.50],[.76,1.03,.31,.55,.62],[.90,1.10,.12,.02,.10],[1,1,0,-.08,.02]],
    run1:[[0,0,0,1.05],[.16,.02,.24,1.75],[.36,.26,.38,1.65],[.56,.62,.30,.95],[.76,.99,.20,.30],[.90,1.10,.09,0],[1,1,0,-.06]]};
  // A smooth line through the points: value i of the key list at time s.
  const line=(k,s,i)=>{let j=0;while(j<k.length-2&&s>k[j+1][0])j++;const a=k[max(0,j-1)],b=k[j],c=k[j+1],d=k[min(k.length-1,j+2)],h=c[0]-b[0],u=(s-b[0])/h,t0=j?(c[i]-a[i])/(c[0]-a[0]):(c[i]-b[i])/h,t1=j<k.length-2?(d[i]-b[i])/(d[0]-b[0]):(c[i]-b[i])/h,u2=u*u,u3=u2*u;
    return (2*u3-3*u2+1)*b[i]+(u3-2*u2+u)*h*t0+(3*u2-2*u3)*c[i]+(u3-u2)*h*t1;};

  // own: what sets one horse apart: quick (strides), heavy (how deep the body sinks, how long it stands on a hoof), float (longer in the air), stiff (how little the back bends), pull (how fast it gathers speed, m/s2), nod.
  const make=(own={})=>{
    const O={quick:1,heavy:1,float:1,stiff:1,pull:6,nod:1,alive:1,seed:1,...own};
    let sd=O.seed*7919;const rnd=(a=0,b=1)=>{sd=Math.imul(sd^sd>>>15,2246822519)+0x9e3779b9|0;const t=Math.imul(sd^sd>>>13,3266489917);return a+(b-a)*(((t^t>>>16)>>>0)/4294967296);};
    const rel=(a,b)=>sub(REST[b],REST[a]),pose=NAMES.map(n=>[...REST[n],0,0,0,1]);
    const S={x:0,z:0,y:0,yaw:0,speed:0,turn:0,phase:0,time:0,f:1,duty:.6,run:0,go:0,name:'stand',lean:0,slope:0,ground:()=>0,pose,beats:[],
      heave:0,pitch:0,bend:0,look:[0,0],ask:[0,0],lookAt:2,ear:[0,0],earTo:[0,0],earAt:1,hip:0,hipTo:0,hipAt:4,wild:0,snort:0,jolt:0,joltV:0};
    const home=l=>[(l.h?.125:.130)*l.m,l.h?-.560:.610];   // where a hoof stands under it (middle of the sole): hind, fore
    const feet=LEGS.map(l=>{const [x,z]=home(l);return {...l,down:true,at:[x,0,z],yaw:0,s:0,from:[x,0,z],tip:0,fold:0,since:9,left:0,load:.5,to:[x,z],air:.4,ph:0};});
    const toBody=(p)=>{const dx=p[0]-S.x,dz=p[2]-S.z,c=cos(S.yaw),s=sin(S.yaw);return [dx*c-dz*s,p[1]-S.y,dx*s+dz*c];},toWorld=p=>{const c=cos(S.yaw),s=sin(S.yaw);return [S.x+p[0]*c+p[2]*s,S.y+p[1],S.z-p[0]*s+p[2]*c];};
    const settle=()=>{S.y=S.ground(S.x,S.z);for(const f of feet){const [x,z]=home(f),w=toWorld([x,0,z]);w[1]=S.ground(w[0],w[2]);Object.assign(f,{down:true,at:w,yaw:S.yaw,tip:0,fold:0,since:9});}};

    // The gait at a speed: a mixture of the two nearest.
    const at=[...GAITS[0].at];const choose=(v,dt)=>{let i=0;while(i<2&&v>GAITS[i+1].v)i++;const a=GAITS[i],b=GAITS[i+1],k=cl((v-a.v)/(b.v-a.v)),e=ease(.25,.75,k);
      const lead=k>.5?b:a;S.f=v<a.v?a.f*mix(.72,1,cl(v/a.v)):mix(a.f,b.f,k)*(v>15?v/15*.5+.5:1);S.f*=O.quick;S.duty=mix(a.duty,b.duty,k);S.duty*=mix(1,O.heavy>1?1.12:O.float>1?.90:1,cl(v/8));S.run=ease(4,8.5,v);S.name=v<.25?'stand':lead.name;
      // As fast as this the stance would be longer than the leg can reach: then it takes quicker strides.
      const longest=1.46;if(v*S.duty/S.f>longest)S.duty=longest*S.f/v;
      for(let j=0;j<4;j++)at[j]=near(at[j],mix(a.at[j],b.at[j],e),v<.5?20:6,dt);};

    // ---------- one leg: hip or shoulder and hoof are given, the joints between follow; each bends only the way it can ----------
    const len=(a,b)=>hypot(REST[b][1]-REST[a][1],REST[b][2]-REST[a][2]),ang=(a,b)=>atan2(REST[b][2]-REST[a][2],-(REST[b][1]-REST[a][1]));   // angle of a bone: 0 hangs straight down, + its lower end forward
    const F={arm:len('armL','foreL'),fore:len('foreL','shankL'),shank:len('shankL','pastL'),past:len('pastL','hoofL'),aArm:ang('armL','foreL'),aFore:ang('foreL','shankL'),aShank:ang('shankL','pastL'),aPast:ang('pastL','hoofL')};
    const H={thigh:len('thighL','gaskinL'),gaskin:len('gaskinL','hockL'),shank:len('hockL','hpastL'),past:len('hpastL','hhoofL'),aThigh:ang('thighL','gaskinL'),aGaskin:ang('gaskinL','hockL'),aShank:ang('hockL','hpastL'),aPast:ang('hpastL','hhoofL')};
    const HOOF=.085;   // how high the joint in the hoof is over the ground
    const set=(n,p,q)=>{const o=pose[AT[n]];o[0]=p[0];o[1]=p[1];o[2]=p[2];o[3]=q[0];o[4]=q[1];o[5]=q[2];o[6]=q[3];};
    const two=(d,a,b)=>acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1));   // the angle at the top of a triangle with sides a, d and b across
    const bend=u=>{const s=H.aThigh-H.aGaskin+u,k=H.aShank-H.aGaskin+u*.92-.05*u*u,x=H.thigh*sin(s)+H.shank*sin(k),y=H.thigh*cos(s)+H.gaskin+H.shank*cos(k);return [s,k,x,y,hypot(x,y)];},LONGEST=bend(-.62)[4];   // stifle and hock: u: how much both are bent
    const leg=(f,q)=>{   // q: hoof {p: middle of the sole, tip, yaw, past: how the pastern leans}, all seen from the horse
      const h=f.h,L=f.L,N=h?H:F,top=h?'thigh':'arm';
      // The hoof turns over its toe; the fetlock sits behind and above it and sinks as the weight comes on.
      const toe=.062,Y=qy(q.yaw),front=spin(Y,[0,0,toe]),place=(ap,tip)=>{const turn=qm(Y,qx(tip)),joint=tip>0?add(add(q.p,front),spin(turn,[0,HOOF,-toe])):add(sub(q.p,front),spin(turn,[0,HOOF,toe]));return {turn,joint,fet:add(joint,spin(Y,[0,cos(ap)*N.past,-sin(ap)*N.past]))};};
      const top1=pose[AT['thigh'+L]],c=pose[AT.chest],cq=c.slice(3);let root=top1.slice(0,3),blade,tip=q.tip,ap=q.past,at=place(ap,tip),slip=0;
      const most=(h?LONGEST:N.arm+sqrt(N.fore**2+N.shank**2+2*N.fore*N.shank*cos(q.fold)))*.9985,hang=()=>{   // the shoulder blade lies on the ribs without a joint: it swings with the leg, and slides up as the leg is loaded
        const r=add(c,spin(cq,rel('chest','blade'+L))),reach=cl((at.fet[2]-r[2]-.05)/.8,-1,1);r[1]+=.018*f.load*S.run*O.heavy-.01*S.run-slip;blade=qm(cq,qx(-reach*.23+.02));set('blade'+L,r,blade);root=add(r,spin(blade,rel('blade'+L,'arm'+L)));};
      const far=()=>{if(!h)hang();return hypot(at.fet[0]-root[0],at.fet[1]-root[1],at.fet[2]-root[2])-most;};let over=far();
      // Too far for the leg as it stands: first the pastern stretches, then the heel rises more, then the shoulder gives way; one that is in the air is simply drawn in.
      if(over>0&&f.down){const half=(lo,hi,go)=>{go(hi);if(far()>0)return;for(let i=0;i<14;i++){const m=(lo+hi)/2;go(m);if(far()>0)lo=m;else hi=m;}go(hi);};const J=at.joint,v=sub(root,J),line=-atan2(v[2]*cos(q.yaw)+v[0]*sin(q.yaw),v[1]);half(0,1,e=>{ap=mix(q.past,line,e);at=place(ap,tip);});
        if(far()>0){const t0=max(0,tip);half(0,1,e=>{tip=mix(t0,1.45,e);at=place(ap,tip);});}if(far()>0&&!h)half(0,.07,e=>{slip=e;});over=max(0,far());}
      else if(over>0){const v=sub(root,at.fet),l=hypot(...v);q.p=add(q.p,v.map(e=>e/l*over));at=place(ap,tip);if(!h)hang();over=max(0,far());}
      f.over=max(0,over);const {joint,turn,fet}=at;
      const dx=fet[0]-root[0],dy=root[1]-fet[1],roll=atan2(dx,dy),dn=hypot(dx,dy),dz=fet[2]-root[2],D=hypot(dn,dz),to=atan2(dz,dn);   // in the plane through the joint and the hoof
      const qr=qz(roll),part=(n,p,a,rest)=>{const w=qm(qr,qx(-(a-rest)));set(n+L,p,w);return w;},end=(p,a,l)=>add(p,spin(qr,[0,-cos(a)*l,sin(a)*l]));
      if(!h){
        const fold=q.fold,low=sqrt(N.fore**2+N.shank**2+2*N.fore*N.shank*cos(fold)),d=cl(D,abs(N.arm-low)+.01,(N.arm+low)*.9995),a=to-two(d,N.arm,low),e=end(root,a,N.arm),below=to+two(d,low,N.arm),b=below+atan2(N.shank*sin(fold),N.fore+N.shank*cos(fold));   // the elbow points back, the knee forward
        part('arm',root,a,N.aArm);part('fore',e,b,N.aFore);const k=end(e,b,N.fore);part('shank',k,b-fold,N.aShank);f.elbow=a;f.knee=fold;f.fet=end(k,b-fold,N.shank);
      }else{   // stifle and hock are tied to each other by sinews: they bend together
        const shape=bend;let lo=-.62,hi=1.75;const d=cl(D,shape(hi)[4],shape(lo)[4]);for(let i=0;i<22;i++){const u=(lo+hi)/2;if(shape(u)[4]>d)lo=u;else hi=u;}const [s,k,x,y]=shape(lo),g=to-atan2(x,y);
        part('thigh',root,g+s,N.aThigh);const st=end(root,g+s,N.thigh);part('gaskin',st,g,N.aGaskin);const ho=end(st,g,N.gaskin);part('hock',ho,g+k,N.aShank);f.elbow=s;f.knee=k;f.fet=end(ho,g+k,N.shank);
      }
      const real=f.fet,v=sub(joint,real),qh=Y;   // pastern: from the fetlock to the hoof, wherever the leg could reach
      const pa=atan2(v[2]*cos(q.yaw)+v[0]*sin(q.yaw),-v[1]);set((h?'hpast':'past')+L,real,qm(qh,qx(-(pa-N.aPast))));set((h?'hhoof':'hoof')+L,joint,turn);
    };

    // ---------- the whole horse for the moment it is in ----------
    const place=(n,q)=>{const u=UP[n],r=u==='root'?null:pose[AT[u]],p=add(r,spin(r.slice(3),rel(u,n)));const w=qm(r.slice(3),q);set(n,p,w);return w;};
    const build=()=>{
      const p=S.phase*TAU,r=S.run,go=S.go,walk=go*(1-r),t=S.time,b=sin(t*TAU*(.22+.5*S.wild)),br=(.004+.006*S.wild)*O.alive*b,fast=ease(8,15,S.speed);
      // Gallop: the croup sinks and the withers rise as the hind legs push, the withers sink over the forelegs; highest when all four are off the ground. The back is round while they gather, long as they stretch.
      const w=c=>cos(p-c*TAU),trot=ease(2.4,3.6,S.speed)*(1-ease(5,7.5,S.speed));
      const heave=r*(.052*O.float*w(.85)-.012*O.heavy)+walk*(.012*cos(2*p-.35*TAU))*(1-trot)+trot*.035*cos(2*p-.98*TAU)-.02*fast+S.heave+br*.6;
      const pitch=r*(.058*w(.15)+.018+.012*cos(2*p-.2*TAU))+walk*.012*sin(2*p+.6)*(1-trot)+S.pitch,bend=(r*(.27*w(.93)-.03))/O.stiff+S.bend;
      const roll=S.lean+walk*.022*cos(p-.80*TAU)*(1-trot)+r*.018*w(.4)+S.hip*.035,sway=walk*(1-trot)*.018*cos(p-.80*TAU)+S.hip*.030,twist=walk*.045*sin(p)*(1-trot);
      const rootAt=[sway,REST.loin[1]+heave,REST.loin[2]+r*.02*w(.35)],rq=qm(qz(roll),qx(-pitch-S.slope));
      const q=qm(rq,qx(bend*.22));set('loin',rootAt,q);
      {const pq=qm(qm(q,qy(-S.turn*.10+twist)),qm(qz(-S.hip*.05),qx(-bend*.86)));const c=pose[AT.loin];set('pelvis',add(c,spin(qm(q,qx(-bend*.40)),rel('loin','pelvis'))),pq);
        for(const L of ['L','R'])set('thigh'+L,add(pose[AT.pelvis],spin(pq,rel('pelvis','thigh'+L))),pq);}
      const cq=place('chest',qm(qy(S.turn*.09-twist*.5),qx(bend*.16)));
      // The neck balances: it goes down and forward over the forelegs and comes back up as they leave the ground. It bends to where it looks and into a turn.
      const nodW=walk*(1-trot)*(.052*cos(2*p-.58*TAU)),nodR=r*(.115*w(.60)+.02*cos(2*p)),stretch=r*.26+fast*.17,nod=(nodW+nodR)*O.nod+stretch+S.look[1]*.5-walk*0+.06*walk,yaw=S.look[0]*.30+S.turn*.17*(1-S.go*.3);
      place('neck1',qm(qy(yaw),qx(nod*.62-pitch*-.5)));place('neck2',qm(qy(yaw),qx(nod*.34)));place('neck3',qm(qy(yaw),qx(nod*.10-r*.05)));
      place('head',qm(qy(S.look[0]*.28+S.turn*.08),qm(qx(-nod*.55-pitch*.35-r*.10*w(.62)-stretch*.28+S.look[1]*.55+S.snort*.16),qz(S.look[2]||0))));
      for(const [i,L,m] of [[0,'L',1],[1,'R',-1]]){const e=S.ear[i];place('ear'+L,qm(qy(m*(.18-e*1.9)),qm(qz(-m*(.10+.22*max(0,-e+.2))),qx(.10-r*.12-fast*.08-max(0,e)*.55))));}
      for(let i=1;i<=5;i++)place('tail'+i,[0,0,0,1]);   // horses.js lets it hang and blow
      const show=f=>{
        let P,tip,fold,past,yw;const run=r;f.load=0;
        if(f.down){const pb=toBody(f.at);P=pb;yw=mod(f.yaw-S.yaw+PI,TAU)-PI;
          const u=S.go>.02?f.u:.4,ld=S.go>.02?sin(PI*cl(u))**.8:.55;f.load=ld;
          const off=ease(.70,1,u)*S.go;tip=off*mix(.70,.95,run)*(f.h?1.08:1);past=mix(.62,mix(.62,1.12,run)*(1-.0),ld)*(1-off)+off*(.30-tip*.35);fold=f.h?0:(.02+off*.12*1);}
        else{const s=f.s,ka=f.h?FLY.walk1:FLY.walk0,kb=f.h?FLY.run1:FLY.run0,v=i=>mix(line(ka,s,i),line(kb,s,i),f.run);
          const way=v(1),x=mix(f.from[0],f.to[0],ease(.05,.9,s)),z=mix(f.from[2],f.to[1],way),y=mix(f.from[1],f.toY||0,ease(.1,.95,s));
          P=[x-f.m*.0,y+v(2)*f.lift,z];tip=v(3)*mix(1,f.lift>.8?1:f.lift/.8,1-f.run);if(s<.5)tip=max(tip,0);yw=0;yw=mix(f.yawFrom,0,ease(0,.8,s));fold=f.h?0:max(.02,v(4)*mix(1,cl(f.lift,.4,1),1-f.run));
          const curl=ease(.02,.3,s)*(1-ease(.62,.98,s));past=mix(mix(.0,.62,ease(.3,1,s)),-tip*.82,curl)*1-(1-ease(0,.12,s))*tip*.35+(1-ease(0,.12,s))*.30;}
        f.P=P;f.tip=tip;leg(f,{p:P,tip,fold,past,yaw:yw});};
      for(const f of feet){show(f);if(f.down&&f.over>.003){lift(f);if(go<.02){f.run=0;f.lift=.62;}show(f);}}   // what the leg cannot hold any longer leaves the ground

    };

    // ---------- time goes on ----------
    const lift=(f)=>{f.down=false;f.s=0;f.from=toBody(f.at);f.yawFrom=mod(f.yaw-S.yaw+PI,TAU)-PI;f.run=S.run;f.left=0;};
    // Never further than the leg can reach from where its joint is now.
    const within=f=>{const r=pose[AT[(f.h?'thigh':'arm')+f.L]],w=toWorld([f.to[0],0,f.to[1]]);f.toY=S.ground(w[0],w[2])-S.y;const R=(f.h?LONGEST+H.past:F.arm+F.fore+F.shank+F.past)*.985,v=r[1]-f.toY-HOOF,m=sqrt(max(.04,R*R-v*v)),dx=f.to[0]-r[0],dz=f.to[1]-r[2],l=hypot(dx,dz);if(l>m)f.to=[r[0]+dx*m/l,r[2]+dz*m/l];};
    const land=(f)=>{const w=toWorld([f.to[0],0,f.to[1]]);w[1]=S.ground(w[0],w[2]);f.at=w;f.yaw=S.yaw;f.down=true;f.s=0;f.u=0;f.since=0;S.beats.push({at:w,hind:f.h,left:f.m>0,force:cl(S.speed/14)});S.joltV-=(.10+.25*S.run)*O.heavy*(S.go>.5?1:.3);};
    const step=(dt,{speed=0,turn=0,instant=false}={})=>{
      dt=min(dt,.05);S.time+=dt;S.beats.length=0;
      const dv=speed-S.speed,pull=(dv>0?O.pull*mix(1,.55,cl(S.speed/16)):O.pull*1.25)*dt;S.speed=instant?speed:S.speed+max(-pull,min(pull,dv));if(S.speed<.02&&speed===0)S.speed=0;
      const most=mix(1.5,.75,cl(S.speed/14)),tw=turn*most;S.rate=near(S.rate||0,tw,5,dt);S.turn=near(S.turn,S.rate/most,5,dt);S.lean=near(S.lean,-S.rate*S.speed/9.81*.55,6,dt);
      S.yaw+=S.rate*dt*(S.speed>.1||abs(turn)<.01?1:.6);S.x+=sin(S.yaw)*S.speed*dt;S.z+=cos(S.yaw)*S.speed*dt;{const a=S.ground(S.x+sin(S.yaw)*.58,S.z+cos(S.yaw)*.58),b=S.ground(S.x-sin(S.yaw)*.56,S.z-cos(S.yaw)*.56);S.y=near(S.y,(a+b)/2-.12*abs(a-b),22,dt);S.slope=near(S.slope||0,atan2(a-b,1.14),16,dt);}
      const moves=S.speed>.25||speed>.25;S.go=near(S.go,cl(S.speed/1.2),7,dt);choose(S.speed,dt);S.wild=near(S.wild,cl(S.speed/15),S.speed>8?.35:.12,dt);
      if(moves&&S.speed>.05){
        S.phase+=S.f*dt;const c=cos(S.yaw);
        feet.forEach((f,i)=>{const ph=mod(S.phase-at[i],1),st=S.duty/S.f*S.speed,[hx,hz]=home(f);   // st: how far the body goes while the hoof stands
          const pull=f.h?mix(-.02,.08,S.run):mix(.02,-.02,S.run);f.to=[hx*mix(1,.62,S.run)-S.lean*.25+S.rate*(hz)*S.duty/S.f*.35,hz+pull+st*(f.h?mix(.47,.40,S.run):mix(.48,.42,S.run))];f.lift=S.speed<4?mix(.75,1.1,cl(S.speed/4)):1;f.run=near(f.run??0,S.run,10,dt);
          within(f);
          if(f.down){f.since+=dt;f.u=cl(ph/S.duty);if(ph>=S.duty&&ph<.97&&f.since>.05||f.over>.004&&f.u>.4)lift(f);}
          else{const s=cl((ph-S.duty)/(1-S.duty));if(ph<S.duty&&f.s>.45)land(f);else f.s=max(f.s,ph<S.duty?f.s+dt*3:s);}});
      }else{   // Standing: a hoof that is not under it takes a small step, one after the other. It also steps round on the spot.
        const busy=feet.some(f=>!f.down);let worst=null,far=.055;for(const f of feet){f.u=.4;f.since+=dt;if(!f.down){f.s=min(1,f.s+dt/.42);if(f.s>=1)land(f);continue;}const [x,z]=home(f),b=toBody(f.at),d=hypot(b[0]-x,b[2]-z)+abs(mod(f.yaw-S.yaw+PI,TAU)-PI)*.12;if(d>far){far=d;worst=f;}}
        for(const f of feet)if(!f.down){f.to=home(f);const w=toWorld([f.to[0],0,f.to[1]]);f.toY=S.ground(w[0],w[2])-S.y;}
        if(!busy&&worst){lift(worst);worst.run=0;worst.lift=.62;}
      }
      // Standing: it breathes, rests a hip, looks round, turns its ears, each on its own; at a run it looks ahead with its ears half back.
      const calm=1-S.go;
      if(S.time>S.lookAt){S.lookAt=S.time+rnd(2.2,5.5);S.ask=calm>.5?[rnd()<.3?0:rnd(-1.5,1.5),rnd()<.25?rnd(.3,.75):rnd(-.18,.16),rnd(-.05,.05)]:[rnd(-.12,.12),0,0];}
      if(S.time>S.earAt){S.earAt=S.time+rnd(.5,2.4);S.earTo=[rnd()<.5?0:rnd(-.1,.75),rnd()<.5?0:rnd(-.1,.75)];}
      if(S.time>S.hipAt){S.hipAt=S.time+rnd(5,11);S.hipTo=calm>.5&&rnd()<.75?(S.hipTo>0?-1:1):0;}
      for(let i=0;i<3;i++)S.look[i]=near(S.look[i]||0,O.alive*(i<2||calm>.5?S.ask[i]||0:0)*(i===1?calm:1)+(i===0?S.turn*.5:0),2.1,dt);for(let i=0;i<2;i++)S.ear[i]=near(S.ear[i],(S.earTo[i]*(1-S.run*.6)+S.run*.25)*O.alive,11,dt);S.hip=near(S.hip,S.hipTo*calm*O.alive,1.4,dt);
      // The jolt of each hoof goes through the body.
      S.joltV+=(-S.jolt*380-S.joltV*22)*dt;S.jolt+=S.joltV*dt;S.heave=cl(S.jolt*.35,-.03,.03);
      build();return S;
    };
    settle();build();
    return {S,feet,step,build,settle,toWorld,toBody,spin,own:O,bone:n=>pose[AT[n]]};
  };
  return {make,NAMES,AT,REST,UP,GAITS,LEGS,spin,qm,qx,qy,qz,qi,rel:(a,b)=>sub(REST[b],REST[a])};
})();
if(typeof module!=='undefined')module.exports={horseGait};
