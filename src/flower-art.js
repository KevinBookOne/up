'use strict';
// How the man-eating flower looks (flower.js): the jug, the lash trap and the bloom, chosen by the owner from docs/concepts/flower.
// Each head is worked out once in four poses, corner by corner the same (shut, half open, open, at you), in its own frame; the graphics card
// goes between them and puts the head where it is; the stem bends along points it is given; the foot stands still.
// The form is round and thick: petals like lenses, thin at their edge; asleep the same petals lie over each other as a bud. What is finer than
// a finger (veins, hairs, torn edges, bark, cracks of a tooth, wet and dry) is drawn for each dot of the picture (FLESH below).
// flowerShape(look): head and stem; flowerMouth(look): the mouth from within, open and shut; flowerFoot(q, ground): the foot (all pure,
// Node-tested); flowerFrame(q): where the head is and the way of the stem; flowerArt(scene, level, list): the meshes.
const flowerParts=(()=>{
  const V=THREE.Vector3,{sin,cos,PI,min,max,abs,floor,sqrt,atan2,atan,exp}=Math,Y=new V(0,1,0),D=PI/180,hypot=(x,y,z=0)=>sqrt(x*x+y*y+z*z);
  const v3=(x,y,z)=>new V(x,y,z),to=(a,b,k)=>a.clone().lerp(b,k),lerp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),dim=(c,k)=>c.map(v=>v*k);
  const clamp=(v,a=0,b=1)=>max(a,min(b,v)),ease=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
  const BLACK=[.012,.004,.006],TOOTH=[.95,.9,.72],SLIME=[.62,.68,.26];
  // What a surface is (its dots are drawn so): a petal's inside and its back, a leaf, wet flesh, a tooth, slime, a root, earth, the stem, the jug's skin, horn, the mouth from within, the trap's flesh.
  const KIND={petal:1,back:2,leaf:3,flesh:4,tooth:5,slime:6,root:7,earth:8,stem:9,skin:10,horn:11,mouth:12,trap:13};
  // A frame: o its root, f where it faces, u up, s to the right as you look at it.
  const frame=(o,f,up=Y)=>{f=f.clone().normalize();const s=up.clone().cross(f).normalize();return {o:o.clone(),f,s,u:f.clone().cross(s)};};
  const pt=(H,x,y,z)=>H.o.clone().addScaledVector(H.s,x).addScaledVector(H.u,y).addScaledVector(H.f,z);
  // A smooth line through [[..], ..], t: 0..1.
  const through=l=>t=>{const n=l.length-1,x=clamp(t)*n,i=min(n-1,floor(x)),k=x-i,a=l[max(0,i-1)],b=l[i],c=l[i+1],d=l[min(n,i+2)];return b.map((v,m)=>v+.5*k*(c[m]-a[m]+k*(2*a[m]-5*v+4*c[m]-d[m]+k*(3*(v-c[m])+d[m]-a[m]))));};

  // ---------- the pen: it writes round surfaces down, in the frame of what it draws: [right, up, ahead] ----------
  // Each corner: pos, nor (its way out, how open it lies to the light), tin: colour, how: [wet, -, glow], skin: [across -1..1, along 0..1, KIND, dice], more: [part (0 head, 1 a thread of slime, 2 stem, 3.. a foot), how far it sways (m), when].
  // idx: its triangles, far: the same with every second corner, for afar. down: where down is.
  // (only: of a pose whose corners are all told already, only what differs: 'place': where they are and their ways out; 'shade': and how open they lie, and their colour.)
  const CAP=6e3,RING=.09;// (from one of the stem's rings to the next, m, about)
  function pen(seed,down=[0,-1,0],only=''){
    let pos=new Float32Array(3*CAP),nor=new Float32Array(4*CAP),tin=new Float32Array(only==='place'?0:3*CAP),how=new Float32Array(only?0:3*CAP),skin=new Float32Array(only?0:4*CAP),more=new Float32Array(only?0:3*CAP),idx=new Uint32Array(only?0:6*CAP),far=new Uint32Array(only?0:3*CAP),n0=0,ni=0,nf=0,cap=CAP;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
    const more2=(a,m)=>{const b=new a.constructor(m);b.set(a);return b;},room=m=>{if(n0+m<=cap)return;cap=max(cap*2,n0+m);pos=more2(pos,3*cap);nor=more2(nor,4*cap);if(shade)tin=more2(tin,3*cap);if(whole){how=more2(how,3*cap);skin=more2(skin,4*cap);more=more2(more,3*cap);idx=more2(idx,6*cap);far=more2(far,3*cap);}};
    const whole=!only,shade=only!=='place',P={get pos(){return pos.subarray(0,n0*3);},get nor(){return nor.subarray(0,n0*4);},get tin(){return tin.subarray(0,n0*3);},get how(){return how.subarray(0,n0*3);},get skin(){return skin.subarray(0,n0*4);},get more(){return more.subarray(0,n0*3);},get idx(){return idx.subarray(0,ni);},get far(){return far.subarray(0,nf);},rnd,R,down,part:0,sway:null,tone:(c,k=.2)=>{const b=1-k/2+rnd()*k;return c.map(v=>v*b);}};
    // A surface f(u, v, i, j) -> [x, y, z], NU by NV (both even). o: kind, col, how, ao: fixed or told for (u, v); uv(u, v): its skin; wrap: v goes round; flip: its way out is the other; near: only from near; stem: told as [ring, angle, radius].
    const grid=P.grid=(f,NU,NV,o)=>{
      const b=n0,w=NV+1,n=(NU+1)*w,sd=o.seed===undefined?rnd():o.seed,Q=new Float64Array(n*3),fn=x=>typeof x==='function',sg=o.flip?-1:1,C=o.col,A=o.ao,Hw=o.how||[.2,0,0],C1=fn(C),each=C1&&C.length>1,H1=fn(Hw),A1=fn(A);let c=C;
      room(n);let p3=b*3,p4=b*4;n0+=n;
      for(let i=0,m=0;i<=NU;i++)for(let j=0;j<=NV;j++,m+=3,p3+=3,p4+=4){
        const u=i/NU,v=j/NV,q=f(u,v,i,j);pos[p3]=q[0];pos[p3+1]=q[1];pos[p3+2]=q[2];
        if(shade){if(C1&&(each||!j))c=C(u,v);tin[p3]=c[0];tin[p3+1]=c[1];tin[p3+2]=c[2];}
        if(whole){const h=H1?Hw(u,v):Hw,w=P.sway?P.sway(q):null;how[p3]=h[0];how[p3+1]=h[1];how[p3+2]=h[2];if(o.uv){const s=o.uv(u,v);skin[p4]=s[0];skin[p4+1]=s[1];}else{skin[p4]=v*2-1;skin[p4+1]=u;}skin[p4+2]=o.kind;skin[p4+3]=sd;more[p3]=P.part;if(w){more[p3+1]=w[0];more[p3+2]=w[1];}}
        if(o.stem){Q[m]=q[0]*RING;Q[m+1]=q[2]*cos(q[1]);Q[m+2]=q[2]*sin(q[1]);}else{Q[m]=q[0];Q[m+1]=q[1];Q[m+2]=q[2];}
      }
      // Its way out: across its own lines; where they all meet in one point: as the row beside it, together.
      const N=new Float64Array(n*3);let bare=null;
      for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){
        const m=(i*w+j)*3,a=(min(NU,i+1)*w+j)*3,c=(max(0,i-1)*w+j)*3,d=(i*w+(j<NV?j+1:o.wrap?1:NV))*3,e=(i*w+(j?j-1:o.wrap?NV-1:0))*3,ux=Q[a]-Q[c],uy=Q[a+1]-Q[c+1],uz=Q[a+2]-Q[c+2],vx=Q[d]-Q[e],vy=Q[d+1]-Q[e+1],vz=Q[d+2]-Q[e+2];
        const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=hypot(x,y,z);if(l<1e-10){(bare=bare||[]).push([i,j]);continue;}N[m]=x/l*sg;N[m+1]=y/l*sg;N[m+2]=z/l*sg;
      }
      if(bare)for(const [i,j] of bare){const k=i<NU/2?i+1:i-1,l=[0,0,0];for(let g=0;g<=NV;g++)for(let c=0;c<3;c++)l[c]+=N[(k*w+g)*3+c];const u=unit(l);for(let c=0;c<3;c++)N[(i*w+j)*3+c]=u[c];}
      p4=b*4;for(let i=0,m=0;i<=NU;i++)for(let j=0;j<=NV;j++,m+=3,p4+=4){
        let x=N[m],y=N[m+1],z=N[m+2];if(o.stem){const a=pos[(b+i*w+j)*3+1],c=cos(a),s=sin(a),r=y*c+z*s;z=z*c-y*s;y=z;z=r;}
        nor[p4]=x;nor[p4+1]=y;nor[p4+2]=z;nor[p4+3]=!shade?1:A1?A(i/NU,j/NV):A===undefined?1:A;
      }
      const lay=(l,t,k)=>{for(let i=0;i<NU;i+=t)for(let j=0;j<NV;j+=t){const a=b+i*w+j,c=a+t*w,d=a+t,e=c+t;if(o.flip){l[k++]=a;l[k++]=d;l[k++]=c;l[k++]=d;l[k++]=e;l[k++]=c;}else{l[k++]=a;l[k++]=c;l[k++]=d;l[k++]=d;l[k++]=c;l[k++]=e;}}return k;};
      if(!whole)return;ni=lay(idx,1,ni);if(!o.near)nf=lay(far,2,nf);
    };
    // A tube along at(t), rad(t) thick.
    P.tube=(at,rad,NU,NV,o)=>{
      const c=[],X=[],Z=[];let x=null;for(let i=0;i<=NU;i++)c.push(at(i/NU));
      for(let i=0;i<=NU;i++){const d=unit(sub(c[min(NU,i+1)],c[max(0,i-1)]));if(!x)x=abs(d[1])<.9?cross(d,[0,1,0]):cross(d,[1,0,0]);x=unit(add(x,d,-dot(x,d)));X.push(x);Z.push(cross(d,x));}
      grid((u,v,i)=>{const a=v*2*PI,r=rad(u,a),k=r*cos(a),l=r*sin(a),p=c[i],e=X[i],g=Z[i];return [p[0]+e[0]*k+g[0]*l,p[1]+e[1]*k+g[1]*l,p[2]+e[2]*k+g[2]*l];},NU,NV,{wrap:true,flip:true,...o});
    };
    // A tooth: it stands in its gum with a brown root (the first fifth), its middle pushed by bow. grown: how much of it is out.
    P.tooth=(a,b,r,o={},grown=1)=>{const d=unit(sub(b,a)),a1=add(a,d,-r*.9),e=add(a,sub(b,a),grown),bow=o.bow||[0,0,0];r*=.25+.75*grown;
      P.tube(t=>{const k=t*(1-t)*4;return [lerp(a1[0],e[0],t)+bow[0]*k,lerp(a1[1],e[1],t)+bow[1]*k,lerp(a1[2],e[2],t)+bow[2]*k];},t=>r*(t<.2?lerp(2.1,1.16,ease(0,.2,t)):t<.3?lerp(1.16,1,(t-.2)*10):max(.03,(1-((t-.3)/.7)**1.5)**.8)),o.NU||10,o.NV||8,{kind:KIND.tooth,col:o.col||TOOTH,how:o.how||[.75,0,.06],ao:t=>o.dark===undefined?.45+.55*ease(0,.4,t):o.dark*(.45+.55*ease(0,.4,t)),near:o.near,uv:(u,v)=>[v*2-1,u]});};
    P.ball=(c,s,o)=>grid((u,v)=>{const a=u*PI,b=v*2*PI;return [c[0]+s[0]*sin(a)*sin(b),c[1]+s[1]*sin(a)*cos(b),c[2]-s[2]*cos(a)];},o.NU||6,o.NV||8,{wrap:true,...o});
    // A petal or leaf along a line {r, z, T} (out from the middle, ahead, its way: 0 straight ahead, 90 degrees outwards), at the angle a. q: w(t): half its width (m), cap: the widest angle it may take, cup: its edges bend in, rib: its middle stands out, lay: one edge over its neighbour's, the other under, th: how thick, wave: its edges go up and down; inn, out: colours; ao(t, v, back); kinds.
    P.petal=(L,q)=>{
      const n=L.r.length-1,NV=q.NV||8,sd=rnd(),wa=q.wave||0,p1=rnd()*6.3,p2=rnd()*6.3,at=(i,v,sg)=>{
        const t=i/n,T=L.T[i],r=L.r[i],W=q.w(t),b=q.a+(q.skew||0)*t*t+v*min(W/max(r,.03),q.cap||9),v2=v*v,lens=sqrt(max(0,1-v2)),th=(q.th||.02)*(1-.62*t)*lens;
        const off=(q.cup||0)*v2*W-(q.rib||0)*(1-abs(v))*W+(q.lay||0)*v*(1-.3*t)+wa*v2*t*sin(t*(v>0?11:9)+(v>0?p1:p2))+sg*th*.5-(sg<0?(q.th||.02)*.55*(1-t)*exp(-v2*22):0),c=cos(T),s=sin(T),R=r-c*off;
        return [sin(b)*R,cos(b)*R,L.z[i]+s*off];};
      for(const back of [0,1])grid((u,v,i)=>at(i,v*2-1,back?-1:1),n,NV,{kind:back?q.kinds?q.kinds[1]:KIND.back:q.kinds?q.kinds[0]:KIND.petal,seed:sd,flip:!back,col:u=>back?q.out(u):q.inn(u),how:back?q.ho||[.22,0,0]:q.hi||(u=>[lerp(.95,.28,ease(.05,.6,u)),0,0]),ao:(u,v)=>q.ao?q.ao(u,v*2-1,back):1,near:q.near});
    };
    return P;
  }
  // ---------- lines of petals ----------
  // Along its way from (r, z) on: L long, turning from T0 to T1 (rad), its tip by `curl` more.
  function grown(r,z,L,T0,T1,n,curl=0){const o={r:[r],z:[z],T:[]};for(let i=0;i<=n;i++){const t=i/n;o.T.push(T0+(T1-T0)*t**1.1+curl*ease(.66,1,t));}for(let i=1;i<=n;i++){const m=(o.T[i]+o.T[i-1])/2;o.r.push(o.r[i-1]+sin(m)*L/n);o.z.push(o.z[i-1]+cos(m)*L/n);}return o;}
  // Half-way between two of them: turned half as far, half as much longer.
  function between(a,b,k=.5){const n=a.r.length-1,o={r:[lerp(a.r[0],b.r[0],k)],z:[lerp(a.z[0],b.z[0],k)],T:a.T.map((v,i)=>lerp(v,b.T[i],k))},d=(l,i)=>hypot(l.r[i]-l.r[i-1],l.z[i]-l.z[i-1]);for(let i=1;i<=n;i++){const m=(o.T[i]+o.T[i-1])/2,s=lerp(d(a,i),d(b,i),k);o.r.push(max(.004,o.r[i-1]+sin(m)*s));o.z.push(o.z[i-1]+cos(m)*s);}return o;}
  // The bud: how wide it is, all the way up; its petals lie on it from s0 to s1 (m along it), `up` over it, the tip bent off by `flare`.
  const bud=(()=>{
    const f=through([[.13,-.08],[.235,.00],[.335,.14],[.395,.32],[.405,.52],[.365,.72],[.285,.90],[.175,1.05],[.07,1.16],[.004,1.235]]),M=90,l=[];let s=0;for(let i=0;i<=M;i++){const [r,z]=f(i/M);if(i)s+=hypot(r-l[i-1][0],z-l[i-1][1]);l.push([r,z,s]);}
    const at=s=>{let a=0,b=M;while(b-a>1){const m=a+b>>1;if(l[m][2]>s)b=m;else a=m;}const k=(s-l[a][2])/(l[b][2]-l[a][2]||1);return [lerp(l[a][0],l[b][0],k),lerp(l[a][1],l[b][1],k),atan2(l[b][0]-l[a][0],l[b][1]-l[a][1])];};
    return {long:s,at,line(s0,s1,up,flare,n){const o={r:[],z:[],T:[],s:[]};for(let i=0;i<=n;i++){const t=i/n,s=lerp(s0,s1,t),[r,z,T]=at(s),e=up+flare*ease(.55,1,t)*t;o.r.push(max(.004,r+cos(T)*e));o.z.push(z-sin(T)*e);o.s.push(s);}for(let i=0;i<=n;i++){const a=max(0,i-1),b=min(n,i+1);o.T.push(atan2(o.r[b]-o.r[a],o.z[b]-o.z[a]));}return o;}};
  })();

  // ---------- where the head is ----------
  // w: the world as one of them sees it: B its foot, T to you, P to the right as you look at it, E your eye. at(x, h, z): from its foot: to the
  // right, up, to you. Each: f(w): its frame's roots, ways and ups asleep, awake and at you; way(w, H, g): its stem, as six points, the same three.
  const upright=(f,T)=>{const h=hypot(f.x,f.z),y=f.y;return h<1e-4?T.clone().multiplyScalar(-Math.sign(y)):v3(-f.x/h*y,h,-f.z/h*y).normalize();};
  function world(B,turn,E,over=1){
    const T=v3(sin(turn),0,cos(turn)),P=Y.clone().cross(T),w={B,T,P,E};
    w.at=(x,h,z)=>B.clone().addScaledVector(P,x).addScaledVector(T,z).addScaledVector(Y,h);
    // From o to the eye, turned x to its right and y up; a point a metres before your eyes, x to the right, y up of them (over: as much nearer).
    w.aside=(o,x,y)=>{const d=E.clone().sub(o).normalize();return d.addScaledVector(P,x).addScaledVector(Y,y).normalize();};
    const n=E.clone().sub(w.at(0,1.75,.5)).normalize(),u=upright(n,T);
    w.near=(a,x,y)=>E.clone().addScaledVector(n,-a*over).addScaledVector(P,x*over).addScaledVector(u,y*over);
    w.up=(f,x=0)=>upright(f,T).addScaledVector(P,x);
    return w;
  }
  const arch=(w,s)=>[w.at(0,-.1,-.2),w.at(-.5*s,.85,-.3),w.at(-.85*s,1.6,.05),w.at(-.6*s,1.95,.6)];
  const Lf=.95,Lb=1.5,RIM=.5,TILT=atan((Lb-Lf)/2/RIM);
  // Slime that runs from a to b: two halves, each on its own end; they meet half-way while it opens, then hang down torn (flowerArt tells them when).
  // at(asleep, half, open, torn): as the heads have it; len: how long a torn end hangs.
  function thread(p,at,a,b,sag,r,len,col){
    const dn=p.down,mid=[0,1,2].map(i=>(a[i]+b[i])/2+dn[i]*sag);p.part=1;
    for(const [e,l] of [[a,len],[b,len*.6]]){const when=p.rnd(),c=t=>{const k=t*t*.35+t*.65,run=add(add(e,sub(mid,e),t),dn,-sag*(t-k)*.9),hang=add(e,dn,l*t);return at(add(e,dn,.02*t),run,run,hang);};
      p.tube(c,t=>at(0,r*(1.25-.80*sin(t*PI/2)**.6),r*(.95-.60*sin(t*PI/2)**.5),r*(1-.72*ease(0,.5,t)+(t>.72?1.5*sin((t-.72)/.28*PI)**.8:0))*(t>.999?.05:1)),12,6,{kind:KIND.slime,col,seed:when,how:[1,0,.05],near:true});}
    p.part=0;
  }
  // Spittle: from c down, a drop at its end; it swings.
  function drip(p,c,l,r,k,g){const dn=p.down;l*=g;p.sway=q=>[.10*l*clamp(dot(sub(q,c),dn)/(l||1)),k*2.1];p.tube(t=>add(c,dn,-r+(l+r*3)*t),t=>t>.999||t<.001?r*.1:r*(t<.68?lerp(1.3,.42,ease(0,.4,t)):.42+1.5*sin((t-.68)/.32*PI)**.8),14,8,{kind:KIND.slime,col:SLIME,how:[1,0,.05]});p.sway=null;}
  // A head's back: from its stem (rs thick at zs) to ze, `wide` there; [out, ahead] between: how it swells.
  const calyx=(p,pr,col,o={})=>{const f=through(pr);p.grid((u,v)=>{const [r,z]=f(u),a=v*2*PI,k=r*(1+.05*u*cos(a*7));return [sin(a)*k,cos(a)*k,z];},10,16,{wrap:true,kind:KIND.stem,col,how:[.25,0,0],ao:u=>.85-.35*u,uv:(u,v)=>[v*2-1,u],...o});};

  const LOOKS={
    // A jug with a hinged lid: teeth all the way down, and it drools.
    jug:{r:[.11,.07],cols:[[.34,.42,.12],[.6,.3,.12]],leaf:[.36,.5,.15],leaves:8,
      f(w){
        const lean=N=>N.clone().multiplyScalar(cos(TILT)).addScaledVector(upright(N,w.T),sin(TILT)),c=w.near(1.45,.16,-.24),J=lean(w.aside(c,-.12,.12)),J1=lean(w.aside(w.at(0,1.65,.5),-.14,.3));
        return {o:[w.at(.1,1.75,.25),w.at(0,.62,.1),c.addScaledVector(J,-(Lf+Lb)/2)],f:[v3(0,-.86,0).addScaledVector(w.T,.42).addScaledVector(w.P,.16),J1,J],up:[w.T.clone().negate(),w.up(J1),w.up(J)],side:.9};
      },
      way(w,H,s){const e=z=>pt(H,0,0,z);return [[w.at(0,-.1,-.35),w.at(-.22,.9,-.6),w.at(-.15,1.75,-.45),w.at(.02,2.12,-.02),e(-.09),e(.03)],[w.at(0,-.1,-.45),w.at(-.27,.14,-.52),w.at(-.42,.45,-.5),w.at(-.4,.82,-.42),w.at(-.16,.6,-.2),e(.03)],[...arch(w,s),e(-.27),e(.03)]];},
      head(p,at,g){
        const G=[.56,.62,.17],RED=[.66,.085,.06],CR=[.93,.66,.30],{grid,tooth,rnd}=p,K=KIND,prof=through([[.055],[.20],[.37],[.50],[.555],[.545],[.475],[.405],[.385],[.41],[RIM]]),rr=t=>prof(t)[0];
        const wall=(t,a,m=0)=>{const r=max(.008,rr(t)-m);return [sin(a)*r,cos(a)*r,t*lerp(Lf,Lb,.5+.5*cos(a))];},on=(u,v)=>[v*2-1,u];
        // Its belly, thick and ribbed; within: flesh in rings, darker and darker down.
        grid((u,v)=>{const a=v*2*PI;return wall(u,a,.014*cos(a*8)*sin(u*PI)-.01*sin(u*19+a));},24,32,{wrap:true,kind:K.skin,col:u=>mix(u<.45?mix([.30,.36,.10],G,u/.45):mix(G,[.76,.52,.20],(u-.45)/.55),[.5,.1,.08],.12),how:[.5,0,0],ao:(u,v)=>.55+.45*ease(.02,.3,u),uv:on});
        grid((u,v)=>{const a=v*2*PI;return wall(1-u*.985,a,.035+.022*sin(u*44+sin(a*3)*.9)*(1-u*.5)+.010*sin(a*9+u*7));},36,32,{wrap:true,kind:K.flesh,col:u=>mix([.64,.085,.07],BLACK,ease(0,.62,u)),how:u=>[1-.6*u,0,0],ao:u=>1-.9*ease(0,.7,u),uv:(u,v)=>[v*2-1,u*1.6]});
        // Two wings down its front, torn and hairy.
        for(const a of [PI-.42,PI+.42])grid((u,v)=>{const x=v*2-1,t=.12+.86*u,h=(.02+.115*sin(PI*min(1,u*1.05+.05)))*(1-abs(x)),b=a+x*.024+(1-abs(x))*.05*sin(u*13+a);return wall(t,b,-h);},20,6,{kind:K.leaf,col:(u,v)=>mix([.50,.46,.15],[.55,.12,.07],(1-abs(v*2-1))**.8),how:[.25,0,0],ao:(u,v)=>.55+.45*(1-abs(v*2-1)),uv:(u,v)=>[(1-abs(v*2-1))*.97*(v<.5?-1:1),.1+.8*u]});
        // The rim: a fat ribbed lip, hooks on its inside, more of them farther down.
        const w0=wall(1,0),w1=wall(1,PI),c=mix(w0,w1,.5),S=[1,0,0],fr=unit(sub(w1,w0)),n0=unit(cross(S,fr)),nr=n0[2]<0?dim(n0,-1):n0;
        const from=a=>{const d=sub(wall(1,a),c),l=hypot(...d);return [dim(d,1/l),l];},LP=(i,j)=>{const b=j*2*PI,[d,l]=from(i*2*PI);return add(add(c,d,l+.015+(.105+.012*sin(i*2*PI*5))*cos(b)),nr,.088*sin(b)+.02+.016*sin(i*2*PI*3));};
        grid((u,v)=>LP(u,v),56,12,{wrap:true,flip:true,kind:K.flesh,seed:2,col:mix(RED,CR,.25),how:[1,0,0],ao:(u,v)=>.55+.45*max(0,sin(v*2*PI)*.6+.4),uv:(u,v)=>[v*2-1,u]});
        for(let i=0;i<12;i++){const [d,l]=from((i+.5+.22*(rnd()-.5))/12*2*PI),b=add(add(c,d,l-.06),nr,.045),k=.85+.3*rnd();tooth(b,add(add(b,d,at(-.13,-.13,-.24)*k),nr,.13),at(.034,.034,.042)*k,{bow:dim(nr,.045)},g);}
        for(const [t,m,l,q] of [[.9,11,.15,.55],[.78,9,.15,.2]])for(let i=0;i<m;i++){const a=(i+q)/m*2*PI,b=wall(t,a,.045);tooth(b,add(add(b,[sin(a),cos(a),0],-l),[0,0,1],-l*.5),.032,{col:dim(TOOTH,(t-.62)*2.5),NU:8,NV:6,dark:t>.8?.7:.4,near:true},g);}
        // The lid: thick, a green skin over red flesh.
        const h=add(w0,nr,.1),LL=hypot(...sub(w1,w0))+.2,lids=w=>{const ld=add(dim(fr,cos(w)),nr,sin(w)),ln=add(dim(nr,cos(w)),fr,-sin(w));
        return {ld,ln,lid:(u,v,e=0)=>{const x=v*2-1,q=.64*max(0,1-abs(2*u-1)**2.3)**.5+.03,f=sqrt(max(0,1-x*x*x*x))*sqrt(max(0,sin(PI*min(1,u*.97+.03))));return add(add(add(h,ld,u*LL-.05),S,x*q*(1+.03*sin(u*17))),ln,.2*(1-x*x*.8)*sin(PI*min(1,u+.04))+.012*sin(u*15)*x*x+e*(.35+.65*f));}};},{ld,ln,lid}=lids(at(-.06,1.72,1.42)),wide=lids(at(-.06,1.72,1.72)).lid;
        grid((u,v)=>lid(u,v,.034),14,14,{flip:false,kind:K.skin,seed:.31,col:u=>mix(G,[.75,.3,.12],u*.7),how:[.5,0,0],ao:.95,uv:on});grid((u,v)=>lid(u,v,-.022),14,14,{flip:true,kind:K.trap,seed:.6,col:u=>mix([.42,.03,.05],[.78,.13,.09],u),how:[1,0,0],ao:(u,v)=>.55+.45*abs(v*2-1),uv:on});
        grid((u,v)=>{const a=u<.5?[u*2,0]:[2-u*2,1],b=(v-.5)*PI,s=a[1]?1:-1,e=lid(a[0],a[1],.006+.028*sin(b));return add(e,S,s*.016*cos(b));},28,4,{kind:K.skin,seed:.5,col:CR,how:[.6,0,0],uv:(u,v)=>[v*2-1,u]});
        for(let i=0;i<11;i++){const u=.2+.8*sin(i/10*PI)**.8*.93,v=i/10,b=lid(u,.06+.88*v,-.01),k=.8+.4*rnd();tooth(b,add(add(b,ln,-.2*k),ld,-.05),.038*k,{bow:dim(ld,.02)},g);}
        for(const [v,l,q] of [[.22,.34,0],[.5,.2,1],[.8,.26,2]])drip(p,add(lid(.86-.5*abs(v-.5),v),ln,-.03),l,.015,q,g);
        for(const [i,l,q] of [[13,.2,3],[16.4,.34,4]])drip(p,LP(i/30,.14),l,.018,q,g);
        for(const [v,i] of [[.3,.38],[.62,.58],[.45,.47]]){const a=wide(.74,v,-.02),[d,l]=from(i*2*PI);thread(p,at4(p),a,add(add(c,d,l-.06),nr,.07),.05,.012,.2+.1*rnd(),SLIME);}
      }},
    // Two lobes on a hinge, long lashes on both, sticky threads between them.
    lashes:{r:[.12,.085],cols:[[.24,.4,.12],[.42,.55,.18]],leaf:[.3,.52,.16],leaves:9,
      f(w){const c1=w.at(0,1.78,.55),c2=w.near(1.62,0,0),f1=w.aside(c1,.3,.1),f2=w.aside(c2,-.1,0);
        return {o:[w.at(.1,1.2,.55),c1,c2],f:[w.T.clone().multiplyScalar(.8).addScaledVector(Y,-.62).addScaledVector(w.P,.12),f1,f2],up:[Y,w.up(f1,.42),w.up(f2,.3)]};},
      way(w,H,s){const b=pt(H,0,-.05,-.4),e=pt(H,0,0,-.08);return [[w.at(0,-.1,-.2),w.at(-.12,.9,-.42),w.at(-.05,1.75,-.25),w.at(.05,1.86,.12),b.clone().addScaledVector(Y,.1),e],[w.at(0,-.1,-.2),w.at(.22,.6,-.3),w.at(.1,1.2,-.35),w.at(-.02,1.65,-.12),b,e],[...arch(w,s),b,e]];},
      head(p,at,g){
        const {grid,tooth,rnd}=p,K=KIND,W0=.95,gap=at(1,0,0),on=(u,v)=>[u*2-1,v];
        // (y: along its edge, v: from the hinge out: each lobe a fan, wider than the hinge is long.)
        const lobe=(WD,pa,pb)=>(sd,y,v,off=0)=>{const q=1-.24*abs(y)**3,f0=y*78*D,w=WD*q*cos(f0);let x=.05*(1-v*gap),z=.2*y*y,ps=pa*D;for(let i=0;i<8;i++){const f=min(1,max(0,v*8-i));if(f<=0)break;ps=(pa+(pb-pa)*(i+f/2)/8)*D;x+=sin(ps)*w/8*f;z+=cos(ps)*w/8*f;}return [sd*(x-cos(ps)*off),W0*lerp(.4*y,q*sin(f0),v**.8),z+sin(ps)*off];},half=lobe(at(.95,1.04,1.04),at(66,80,72),at(-66,34,14)),wide=lobe(at(.95,1.04,1.04),at(66,80,80),at(-66,34,34));
        // How thick it is: fleshy in its middle, a round lip at its edge.
        const fat=(y,v)=>-.022-.075*sin(PI*min(1,v*.9+.1))*(1-.5*y*y),dent=(y,v)=>(.012*sin(v*9+y*4)*sin(y*7)+.016*cos(y*15+v*2)*(1-.5*v))*sin(PI*v);
        for(const sd of [-1,1]){
          grid((u,v)=>half(sd,u*2-1,v,dent(u*2-1,v)),20,14,{kind:K.trap,seed:.2+sd*.1,flip:sd>0,col:(u,v)=>mix(mix([.16,.010,.03],[.74,.105,.105],ease(.02,.70,v)),[.84,.60,.26],ease(.88,1,v)),how:(u,v)=>[1-.35*v,0,0],ao:(u,v)=>at(.35,.3+.7*ease(0,.6,v),.3+.7*ease(0,.6,v)),uv:on});
          grid((u,v)=>half(sd,u*2-1,v,fat(u*2-1,v)),20,14,{kind:K.skin,seed:.7+sd*.1,flip:sd<0,col:(u,v)=>mix([.22,.38,.11],[.54,.60,.20],v*v),how:[.45,0,0],ao:(u,v)=>.5+.5*ease(0,.4,v),uv:on});
          grid((u,v)=>{const y=u*2-1,b=v*PI,e=half(sd,y,1,lerp(dent(y,1),fat(y,1),v)),o=unit(sub(half(sd,y,1),half(sd,y,.9)));return add(e,o,.020*sin(b));},20,4,{kind:K.skin,seed:.4,flip:sd>0,col:[.84,.74,.32],how:[.6,0,0],uv:(u,v)=>[v*2-1,u]});
          // Lashes: they grow out of the lip, then curl in.
          for(let i=0;i<11;i++){const y=(i+(sd>0?.5:.32))/10.9*1.84-.92,a=half(sd,y,1,-.02),d=unit(sub(a,half(sd,y,.86,-.02))),t1=add(add(add(a,d,.52*(1-.35*y*y)*at(.75,1,1)),[0,0,1],at(.05,.16,.16)),[0,1,0],y*.22),t=at(t1,t1,[a[0]-sd*.46*(1-.4*y*y),a[1]-y*.16,a[2]+.16]),bow=add(dim(d,.045),[0,0,1],at(.06,-.05,-.05)),k=.85+.3*rnd();
            p.sway=q=>[.03*min(1,hypot(...sub(q,a))/.5),i+sd];const e=add(a,sub(t,a),k);p.tube(s=>add(mix(add(a,d,-.03),e,s),bow,s*(1-s)*4),s=>.034*(s<.16?lerp(1.55,.92,ease(0,.16,s)):max(.03,.92*clamp((1-s)/.84)**.75)),12,6,{kind:K.horn,col:[.84,.78,.34],how:[.5,0,.05],ao:s=>.6+.4*ease(0,.3,s)});p.sway=null;}
          for(const [y,v] of [[.46,.5],[-.46,.5],[0,.66]])p.tube(s=>half(sd,y+.02*s*s,v,-.01+.25*s),s=>.020*max(0,1-s)**.7*(s<.15?1+1.3*(1-s/.15)**2:1)*(.3+.7*g)+.001,8,6,{kind:K.horn,col:[.42,.02,.05],how:[.8,0,.1],near:true});
        }
        // The hinge: a thick green rib; the cushion it hangs on.
        grid((u,v)=>{const y=u*2-1,a=(v-.5)*PI*1.25,r=.10*(1+.12*sin(y*23))*(1-.3*y*y);return [r*sin(a),y*W0*.44,.2*y*y-r*cos(a)+.01];},20,8,{kind:K.stem,col:[.36,.46,.15],how:[.35,0,0],ao:.8,flip:false,uv:(u,v)=>[v*2-1,u]});
        calyx(p,[[.088,-.42],[.095,-.30],[.15,-.19],[.19,-.10],[.13,-.02]],[.34,.46,.15]);
        for(const [y0,y1,v0,v1,m] of [[.62,.4,.8,.7,.1],[.2,.42,.74,.86,.16],[-.2,-.05,.88,.7,.2],[-.5,-.62,.72,.84,.14],[.02,.12,.55,.6,.07]])thread(p,at4(p),wide(-1,y0,v0,.01),wide(1,y1,v1,.01),m*at(.2,1,.8),.014,.16+.14*rnd(),[.88,.62,.34]);
      }},
    // Rings of petals round rings of teeth; feelers come out of its throat.
    bloom:{r:[.11,.08],cols:[[.24,.38,.12],[.42,.52,.18]],leaf:[.3,.5,.14],leaves:8,thorns:true,
      f(w){const c1=w.at(0,1.8,.55),c2=w.near(1.6,.12,-.05),f1=w.aside(c1,-.14,.06),f2=w.aside(c2,.08,0);
        return {o:[w.at(.12,1.35,.62),c1,c2],f:[w.T.clone().multiplyScalar(.62).addScaledVector(Y,-.72).addScaledVector(w.P,.14),f1,f2],up:[Y,w.up(f1),w.up(f2)]};},
      way(w,H,s,g){const d=.22+.3*g,b=pt(H,0,-.05,-.23-d),e=pt(H,0,0,.05-d);return [[w.at(0,-.1,-.2),w.at(-.1,1,-.4),w.at(-.05,1.95,-.2),w.at(.06,2.12,.2),b.clone().addScaledVector(Y,.05),e],[w.at(0,-.1,-.2),w.at(-.2,.6,-.3),w.at(-.1,1.2,-.4),w.at(.02,1.7,-.12),b,e],[...arch(w,s),b,e]];},
      head(p,_,g){
        const pose=p.pose,at=(a,h,o,s=o)=>[a,h,o,s][pose],{grid,tooth,R,rnd}=p,K=KIND,es=at(.42,.86,1),dp=at(.19,.40,.47);
        // Three rings, each petal [how many, how far from the middle, long, wide, its way at its root and at its tip (degrees), colour within at root and tip, how far ahead its root is].
        const ROWS=[[13,.37,1.0,.235,62,112,[.42,.022,.10],[.95,.27,.34],-.10],[10,.35,.76,.215,46,92,[.36,.016,.07],[.93,.20,.22],-.02],[8,.35,.48,.165,24,70,[.34,.012,.035],[.90,.40,.15],.055]],GA=137.508*D,all=[];
        // They stand as the leaves of every plant do: each a golden angle on from the one before, the first ones outermost; open, they spread evenly.
        let k=0;ROWS.forEach(([n,r0,len,wd,a0,a1,c0,c1,z],q)=>{
          const own=Array.from({length:n},(_,i)=>({k:k+i,ab:(k+i)*GA%(2*PI)})).sort((a,b)=>a.ab-b.ab),off=own.reduce((s,o,i)=>s+o.ab-i/n*2*PI,0)/n;k+=n;
          own.forEach((o,i)=>{const j=R(-1,1),s1=q===0?.66+.036*o.k:q===1?1.18+(bud.long-.01-1.18)*(o.k-13)/9:1.0+.04*(o.k-23);
            all.push({...o,q,i,ao:i/n*2*PI+off+R(-.05,.05),len:len*(1+.07*R(-1,1)),wd:wd*(1+.09*R(-1,1)),t0:(a0+j*3)*D,t1:(a1+j*9)*D,r0,z,c0,c1,s0:.10,s1,up:.055-.0056*o.k,curl:R(-.1,.55)});});});
        const wo=e=>t=>e.wd*1.70*(t+.10)**.5*max(0,1-t)**.52,wb=e=>{const w=e.q?.235:.25;return t=>w*1.5*(t+.22)**.42*max(0,1-t)**.45;};
        const tops=all.slice().sort((a,b)=>a.k-b.k),N=e=>e.q===2?12:14;
        // How open a place lies: asleep: near the edge of one that lies over it, it is in its shade; open: on those farther in and on the neighbour's edge.
        const inBud=(e,a,s,r)=>{let o=1;for(const f of tops){if(f.k>=e.k)break;const d=abs(turned(a-f.ab))*r,t=(s-f.s0)/(f.s1-f.s0);if(d>.45||t>1.15)continue;const x=t<1?max(0,d-wb(f)(max(0,t))):hypot(d,s-f.s1);o*=.42+.58*ease(-.005,.085,x);}return max(.2,o);};
        const inBloom=(e,a,r)=>{let o=1;for(const f of all){if(f===e||!(f.q>e.q&&f.q<=e.q+1||f.q===e.q&&turned(f.ao-e.ao)<0))continue;const d=abs(turned(a-f.ao))*r,t=(r-f.r0)/(f.len*.95);if(t<0||t>1.12||d>.5)continue;const x=t<1?max(0,d-wo(f)(t)):hypot(d,(t-1)*f.len);o*=.55+.45*ease(0,.10,x);}return max(.25,o);};
        for(const e of all){
          const n=N(e),B=bud.line(e.s0,e.s1,e.up,e.q===2?0:.045+.02*(e.k%3),n),strike=pose===3,O=grown(e.r0,e.z,e.len,e.t0-(strike?14*D:0),e.t1-(strike?66*D:0),n,strike?0:e.curl),line=pose===0?B:pose===1?between(B,O):O,w0=wb(e),w1=wo(e),kw=pose===0?0:pose===1?.5:1,lo=max(.35,e.q*.2+.35);
          const tip=e.q===2?[.9,.5,.3]:[1,.74,.52],red=mix([.80,.135,.235],[.72,.10,.17],e.k/22);
          p.sway=w=>[.045*min(1,hypot(...w)),e.i*1.9+e.q];
          p.petal(line,{a:lerp(e.ab,e.ao,kw),w:t=>lerp(w0(t),w1(t),kw),cap:at(1.12,.9,.75),skew:at(.10,.05,0)*(e.k%2?1:-1),cup:at(.03,.2,.24),rib:at(0,.05,.09),lay:at(.006,.02,.034),th:at(.020,.026,.030),wave:at(.012,.03,.045),NV:8,
            inn:u=>mix(e.c0,e.c1,ease(.02,.95,u)**1.15),
            out:u=>mix(mix(mix([.30,.36,.12],red,ease(.0,.42,u)),tip,ease(.76,.97,u)),mix(mix([.34,.30,.11],[.62,.10,.17],ease(0,.3,u)),[.82,.30,.32],u),g),
            ao:(u,v,back)=>{const i=min(n,Math.round(u*n));if(pose===0)return back?inBud(e,e.ab+v*min(wb(e)(u)/max(B.r[i],.03),1.12),B.s[i],B.r[i]):.3;const r=line.r[i];return back?.55+.35*u:inBloom(e,lerp(e.ab,e.ao,kw)+v*min(w1(u)/max(r,.03),.75),pose===1?O.r[i]:r)*lerp(.30,1,ease(0,.5,u));}});
        }
        p.sway=null;
        // Its green sepals: over the bud's foot, bent back when it is open.
        for(let i=0;i<7;i++){const a=(i+.25+R(-.1,.1))/7*2*PI,l=R(.9,1.15),n=10,B=bud.line(.02,.50*l,.078,.11,n),O=grown(.30,-.17,.50*l,80*D,118*D,n,.5),line=pose===0?B:pose===1?between(B,O):O;
          p.petal(line,{a,w:t=>.165*(t+.22)**.35*max(0,1-t)**.62*1.5,cap:1,cup:.10,rib:.10,th:.022,wave:.03,NV:6,kinds:[K.leaf,K.leaf],inn:u=>mix([.27,.38,.12],[.36,.50,.16],u),out:u=>mix([.26,.38,.11],[.38,.50,.17],u),hi:[.3,0,0],ho:[.3,0,0],ao:(u,v,b)=>b?.7+.3*u:.6});}
        calyx(p,at([[.088,-.46],[.092,-.36],[.115,-.25],[.155,-.15],[.20,-.06],[.235,.01]],[[.088,-.62],[.10,-.47],[.15,-.33],[.23,-.21],[.31,-.11],[.34,-.04]],[[.088,-.76],[.10,-.60],[.16,-.43],[.25,-.28],[.34,-.16],[.38,-.06]]),[.32,.43,.14]);
        // The lip and its throat: folds of wet flesh, narrower and darker down to black.
        const lip=through([[.50,.01],[.515,.06],[.49,.115],[.44,.125],[.405,.09]]);
        grid((u,v)=>{const a=v*2*PI,five=1+.07*cos(a*5)*ease(0,.5,u)+.012*sin(a*17);if(u<.2){const [r,z]=lip(u/.2);return [sin(a)*r*es*five,cos(a)*r*es*five,z*lerp(.5,1,es)];}const t=(u-.2)/.8,r=max(.0,(.405*(1-.74*t**.85)+.030*sin(t*26+1)*(1-t)))*(t>.999?0:1);return [sin(a)*r*es*five,cos(a)*r*es*five,.09*lerp(.5,1,es)-dp*t];},30,30,{wrap:true,kind:K.flesh,seed:.13,col:u=>mix([.60,.055,.085],BLACK,ease(.16,.72,u)),how:u=>[1-.5*u,0,0],ao:u=>u<.2?.8:1-.92*ease(.2,.75,u),uv:(u,v)=>[v*2-1,u]});
        for(let i=0;i<17;i++){const a=(i+.5+R(-.16,.16))/17*2*PI,d=[sin(a),cos(a),0],k=R(.74,1.2),b=add([0,0,at(.06,.115,.115)],d,.465*es),e=add([0,0,at(.16,.40,.43)*(.45+.55*k)],d,at(.10,.20,.245,.20)+(i%2?.03:0));tooth(b,e,.033*k*at(.5,1,1),{bow:dim(d,at(.01,.075,.085)),NU:12},g);}
        const ring=(t,n,l,r,turn,dark)=>{for(let i=0;i<n;i++){const a=(i+turn)/n*2*PI,rr=.405*(1-.74*t**.85)*es*(1+.07*cos(a*5))*.97,d=[sin(a),cos(a),0],b=[d[0]*rr,d[1]*rr,.09*lerp(.5,1,es)-dp*t];tooth(b,add(add(b,d,-l*es),[0,0,1],l*.5),r*at(.5,1,1),{col:dim(TOOTH,dark),dark,NU:8,NV:6,near:true,bow:[0,0,l*.15]},g);}};ring(.16,10,.14,.032,.5,.75);ring(.42,8,.11,.027,0,.4);
        // The feelers: a bead of sticky sap on each.
        for(let i=0;i<5;i++){const a=(i+.5)/5*2*PI+.3,d=[sin(a),cos(a),0],q=at(.3,.9,1,1.25),e=add(add([0,0,.1+.42*q],d,at(.06,.26,.30,.26)),p.down,.06*g),f=through([add([0,0,.1-dp*.6],d,.08*es),add([0,0,.02],d,.09*es),add([0,0,.1+.24*q],d,.13*lerp(.5,1,es)),e]);
          p.sway=w=>[.07*clamp((w[2]+.1)/(.2+.42*q))**2,i*2.1];p.tube(f,t=>.021-.010*t,14,6,{kind:K.horn,seed:.9,col:t=>mix([.40,.04,.08],[.94,.60,.20],t),how:[.7,0,.06],ao:t=>.3+.7*ease(.2,.7,t)});p.ball(e,[.023,.023,.034].map(v=>v*lerp(.5,1,g)),{kind:K.slime,col:[.80,.40,.07],how:[1,0,.08],NU:8,NV:10});p.sway=null;}
        // Slime from tooth to tooth.
        for(const [i,j] of [[0,6],[2,11],[4,9],[7,14],[12,16],[1,8]]){const c=i=>{const a=(i+.5)/17*2*PI,d=[sin(a),cos(a),0];return add([0,0,at(.1,.20,.20)],d,at(.18,.40,.43));};thread(p,at4(p),c(i),c(j),.05,.012,.14+.12*rnd(),SLIME);}
      }}};
  function turned(a){while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;}
  // at() for a thread: asleep, half, open, torn.
  function at4(p){return (a,b,c,d)=>[a,b,c,d][p.pose];}
  return {V,Y,D,PI,v3,to,lerp,mix,dim,add,sub,dot,cross,unit,clamp,ease,BLACK,TOOTH,SLIME,KIND,RING,frame,pt,through,pen,world,upright,thread,LOOKS};
})();

// ---------- worked out once ----------
// RINGS: the points the stem is given by. shape: {asleep, half, open, strike: corners in the head's own frame, asleepN ..: their ways out and how open they lie there,
// tintA, tintB: their colours shut and open, how, skin, more, index: triangles, far: those for afar, head: so many corners are the head's}.
// The stem's corners come after the head's: [ring, angle, radius] in place of a point.
const flowerShape=(()=>{
  const RINGS=26;
  function made(look){
    const {v3,world,frame,pen,mix,lerp,clamp,ease,KIND,RING,LOOKS}=flowerParts,{PI,cos,sin,max}=Math,L=LOOKS[look],w=d=>world(v3(0,0,0),0,v3(0,1.68,d)),A=L.f(w(4.15)),B=L.f(w(3)),H1=frame(A.o[1],A.f[1],A.up[1]),H2=frame(B.o[2],B.f[2],B.up[2]);
    const P=[(a,b)=>a,(a,b)=>typeof a==='number'?(a+b)/2:mix(a,b,.5),(a,b)=>b,(a,b,c)=>c].map((at,i)=>{const H=i<3?H1:H2,p=pen(11,[-H.s.y,-H.u.y,-H.f.y],['shade','place','','place'][i]);p.pose=i;L.head(p,at,[.15,.6,1,1][i]);return p;});
    // The stem: sinews twisted round each other, below thick and barky; thorns that grow out of it, bent back.
    const s=P[2],n=s.pos.length/3;for(const p of P){p.part=2;p.sway=null;
      const thick=i=>lerp(L.r[0],L.r[1],clamp(i/RINGS))*(1+1.15*Math.exp(-i*.75)),form=(i,a)=>1+.13*cos(a*3+i*.42)*(1-.6*i/RINGS)+.07*cos(a*5-i*.61)+.045*sin(i*1.35)*ease(3,8,i);
      p.grid((u,v)=>{const i=u*RINGS,a=v*2*PI;return [i,a,thick(i)*form(i,a)];},RINGS*2,16,{stem:true,wrap:true,flip:true,kind:KIND.stem,seed:.37,col:(u,v)=>mix(mix([.30,.235,.13],L.cols[0],ease(.06,.42,u)),L.cols[1],ease(.35,1,u)*.55),how:[.3,0,0],ao:(u,v)=>(.62+.38*ease(0,.10,u))*(.72+.28*clamp(.5+2*(form(u*RINGS,v*2*PI)-1))),uv:(u,v)=>[v*2-1,u]});
      if(L.thorns)for(let t=3;t<22;t+=1.6){const a0=t*1.9+p.rnd(),i0=t+p.rnd(),l=.085+.05*p.rnd(),r0=thick(i0)*.9,w=.030+.008*p.rnd();
        p.grid((h,v)=>{const a=v*2*PI,rad=w*(Math.exp(-h*9)*.9+max(.02,(1-h)**.9*.55)),c=i0-.55*h*h*l/RING,r=r0+l*h;return [c+rad*cos(a)*1.25/RING,a0+rad*sin(a)/max(r0,.03),r+.010*Math.exp(-h*9)*cos(a*2)];},8,8,{stem:true,wrap:true,flip:false,kind:KIND.horn,near:false,seed:.2+.1*p.rnd(),col:h=>mix([.34,.40,.15],[.58,.13,.07],ease(.08,.5,h)),how:[.55,0,.03],ao:h=>.6+.4*ease(0,.3,h)});}
    }
    for(const p of [P[1],P[3]])for(let i=3;i<p.nor.length;i+=4)p.nor[i]=s.nor[i];
    const F=l=>l.slice(),[a,h,o,k]=P,ix=s.idx,I=n=>new (s.pos.length/3>65535?Uint32Array:Uint16Array)(n);
    return {look,head:n,asleep:F(a.pos),half:F(h.pos),open:F(o.pos),strike:F(k.pos),asleepN:F(a.nor),halfN:F(h.nor),openN:F(o.nor),strikeN:F(k.nor),tintA:F(a.tin),tintB:F(o.tin),how:F(o.how),skin:F(o.skin),more:F(o.more),index:I(ix),far:I(s.far)};
  }
  return Object.assign(look=>made.kept[look]||(made.kept[look]=made(look)),{RINGS,kept:made.kept={}});
})();
// The foot of q: a low heap of earth and moss, roots that run over the floor there and go into it, leaves; ground(x, z): its height.
// dry: the same, corner by corner, as it hangs when the flower is put to sleep by shots.
function flowerFoot(q,ground){
  const {pen,mix,dim,lerp,clamp,ease,add,sub,unit,cross,KIND,LOOKS}=flowerParts,{sin,cos,PI,min,max,sqrt,abs,floor}=Math,L=LOOKS[q.look];
  // (Its floor is asked for in a net of 9 by 9 places, .42 m apart; between them: as they lie. Where a ledge ends the roots hang down over its edge, a wall they go into.)
  const M=9,C=.42,G=Array.from({length:M*M},(_,i)=>{const y=ground(q.x+(i%M-4)*C,q.z+(floor(i/M)-4)*C);return y>q.y-.8?min(y,q.y+.8):q.y-.8;});
  const on=(x,z)=>{const a=clamp((x-q.x)/C+4,0,M-1.001),b=clamp((z-q.z)/C+4,0,M-1.001),i=floor(a),j=floor(b),u=a-i,v=b-j,g=(m,n)=>G[n*M+m];return lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),v);};
  const make=dry=>{
    const p=pen(q.seed*31+5),{R,rnd}=p;p.part=3;
    // The heap: flat in its middle, its rim under the floor.
    const bumps=Array.from({length:5},()=>[R(.5,1),R(0,6.3)]),heap=(x,z)=>{const d=Math.hypot(x,z),a=Math.atan2(z,x),e=.93*(1+.10*sin(a*3+bumps[0][1])+.07*sin(a*5+bumps[1][1])+.04*sin(a*9+bumps[2][1]));return .19*(1-ease(.25,1,d/e))+.025*sin(x*9+bumps[3][1])*sin(z*8+bumps[4][1])*(1-ease(.5,.95,d/e))-.055*ease(.72,1,d/e);};
    p.grid((u,v)=>{const a=v*2*PI,r=u*1.06,x=cos(a)*r,z=sin(a)*r;return [q.x+x,max(q.y-.04-.34*ease(.30,1,r),on(q.x+x,q.z+z))+heap(x,z),q.z+z];},12,26,{wrap:true,flip:true,kind:KIND.earth,col:[.245,.19,.115],how:[.12,0,0],ao:u=>.50+.5*ease(.2,.95,u),uv:(u,v)=>[cos(v*2*PI)*u,sin(v*2*PI)*u]});
    // Roots: out of the heap, along the floor, half sunk in, then down into it.
    const root=(a,r0,l,w,bend)=>{const d1=R(0,6),d2=R(0,6),c=t=>{const e=a+bend*t+.10*sin(t*7+d1),d=r0+l*t,x=cos(e)*d,z=sin(e)*d,rise=.05*sin(t*PI*.9)+.028*sin(t*13+d2)*(1-t)*t*3;return [q.x+x,on(q.x+x,q.z+z)+max(0,heap(x,z))+rise-w*.35-.05*(1-ease(0,.16,t))-.16*ease(.78,1,t),q.z+z];};
      p.tube(c,(t,b)=>w*(1-.72*t)*(1+.16*cos(b*3+t*9)+.10*sin(t*23+d1))*(t>.999?.05:1),22,8,{kind:KIND.root,col:t=>mix([.38,.28,.165],[.33,.245,.15],t),how:[.15,0,0],ao:t=>.62+.38*ease(0,.4,t),uv:(u,v)=>[v*2-1,u*l]});};
    for(let i=0;i<7;i++){const a=i/7*2*PI+R(-.25,.25),l=R(.85,1.2),b=R(-.5,.5);root(a,.16,l,R(.062,.085),b);if(i%2===0)root(a+b*.42+.08,.16+l*.4,l*R(.4,.55),.032,R(.5,.9)*(i%4?1:-1));}
    // Leaves: up, over and down again, their tips curled.
    for(let i=0;i<L.leaves;i++){const a=(i+.5)/L.leaves*2*PI+R(-.2,.2),r0=.5*.42,d=[cos(a),0,sin(a)],s=[-sin(a),0,cos(a)],len=R(.95,1.35),w=R(.155,.21)*(dry?.72:1),e0=(dry?R(30,45):R(50,72))*PI/180,e1=(dry?R(60,85):R(42,70))*PI/180,roll=R(.5,1.5)*(dry?1.6:1),turn=R(-.5,.5),tone=.85+.3*rnd(),when=rnd()*6,pw=R(0,6),n=14;
      let x=q.x+cos(a)*r0,z=q.z+sin(a)*r0,y=max(q.y-.03,on(x,z))+.10;const line=[[x,y,z]],el=[],side=[s];for(let k=0;k<=n;k++){const t=k/n;el.push(e0-(e0+e1)*t**1.05-roll*ease(.74,1,t));}
      for(let k=1;k<=n;k++){const e=(el[k]+el[k-1])/2,c=line[k-1],l=len/n,g=turn*(k/n)**2,f=[d[0]*cos(g)+s[0]*sin(g),0,d[2]*cos(g)+s[2]*sin(g)],P=[c[0]+f[0]*cos(e)*l,c[1]+sin(e)*l,c[2]+f[2]*cos(e)*l];const X=P[0]-q.x,Z=P[2]-q.z;P[1]=max(P[1],on(P[0],P[2])+max(0,heap(X,Z))+.022+.01*rnd());line.push(P);side.push([-f[2],0,f[0]]);}
      const base=line[0],sd=rnd();p.sway=c=>[dry?0:.03*min(1,Math.hypot(...sub(c,base))),when];
      for(const up of [1,0])p.grid((u,v,k)=>{const x=v*2-1,c=line[k],t=unit(sub(line[min(n,k+1)],line[max(0,k-1)])),S=side[k],N=unit(cross(S,t)),W=w*1.75*(u+.05)**.5*max(0,1-u)**.62,fold=(dry?.9:.42)*abs(x)*W*(1-.5*u),th=.016*(1-.6*u)*sqrt(max(0,1-x*x)),wave=.03*x*x*sin(u*13+(x>0?pw:pw+2))*u;return add(add(c,S,x*W*(dry?.86:1)),N,fold+wave+(up?th*.4:-th*.6-.012*(1-u)*Math.exp(-x*x*20)));},n,6,{kind:KIND.leaf,seed:sd,flip:!!up,col:u=>dim(mix(dim(L.leaf,.62),L.leaf,ease(0,.7,u)),tone*(up?1:.86)),how:[.34,0,0],ao:u=>(up?.42:.34)+(up?.58:.4)*ease(0,.5,u)});
      p.sway=null;}
    return p;
  };
  const p=make(false);p.dry=make(true);return p;
}
// Its mouth from within, before your eyes ([right, up, ahead], m): {open, half, shut: corners, openN ..: their ways out, tin, how, skin}, three for each triangle. Through what is still open you see out.
function flowerMouth(look){
  const {lerp,mix,dim,add,sub,unit,ease,pen,thread,TOOTH,SLIME,KIND}=flowerParts,{sin,cos,PI,max,abs}=Math,K=KIND,GLOW=u=>[.8,.2,.30+.50*u],FLESH=[[.05,.006,.014],[.42,.03,.06],[1,.42,.2]];
  const flesh=u=>mix(mix(FLESH[0],FLESH[1],u**1.6),FLESH[2],max(0,u-.68)*2.2),BITE={how:[.9,.1,.16],NU:8,NV:6},mid=z=>[0,0,z],toward=(b,c)=>unit(sub(c,b));
  // (Every sheet is a little wider than the widest picture.)
  // Slime from side to side: thick where it clings, thin in its middle, in it a few drops; as the mouth shuts it hangs lower and lower; some of it (snaps) tears: each half falls back to its own end.
  const strings=(p,g,l,round)=>{for(const [a,b,z,snaps] of l){const P=round(.05+.47*g),A=[...P(a),z],B=[...P(b),z],wide=Math.hypot(...sub(B,A)),sag=.10+.16*p.rnd()+.16*(1-g),d1=.30+.3*p.rnd(),d2=.72+.15*p.rnd(),torn=snaps?ease(1,.5,g):0,m=add(mix(A,B,.5),p.down,sag);
    for(const [e,l] of [[A,.26],[B,.17]])p.tube(t=>{const k=1-(1-t)**2,run=add(mix(e,mix(A,B,.5),t),p.down,sag*k),hang=add(add(e,p.down,l*t),[1,0,0],.02*sin(t*5+a));return mix(run,hang,torn);},t=>(.0015+.0100*(1-t)**2.4+.0062*Math.exp(-(((t-d1)/.045)**2))+.0045*Math.exp(-(((t-d2)/.035)**2))+(snaps?.0090*Math.exp(-(((t-.95)/.05)**2))*torn:0))*(t>.999&&torn>.5?.1:1),22,6,{kind:K.slime,col:[.60,.60,.36],how:[1,0,.14]});}};
  const make={
    // Petals round you, their points to the middle.
    bloom(p,g){for(let q=0;q<2;q++)for(let i=0;i<9;i++){
      const a=(i+q*.5)/9*2*PI+p.R(-.05,.05),r1=.46*g*(q?1.1:.8)*p.R(.75,1.25),z1=q?.86:.78,ha=PI/9*1.25,f=(u,v)=>{const x=v*2-1,r=lerp(1.9,r1,u**.8),b=a+x*ha*Math.min(1,(1-u**4)*1.02);return [sin(b)*r,cos(b)*r,.12+(z1-.12)*sin(u*PI/2)+.07*x*x*u-.035*(1-abs(x))**1.5*u+.012*sin(u*19+x*3)*(1-u)];};
      p.grid(f,16,8,{kind:K.mouth,flip:true,col:u=>dim(flesh(u),q?1:.8),how:u=>GLOW(.25+.6*u),ao:(u,v)=>q?1:.75});
      if(!q)continue;for(const s of [0,1])for(const u of [.62,.74,.85]){const b=f(u,s?.96:.04);p.tooth(b,add(add(b,toward(b,mid(z1-.12)),.13),[0,0,1],-.03),.020,BITE);}
      const b=f(.97,.5);p.tooth(b,add(b,toward(b,mid(z1)),.10),.024,BITE);}
      strings(p,g,[[1.15,5.05,.80,0],[1.75,4.30,.84,0],[.45,4.75,.79,1],[5.75,1.50,.82,1],[2.15,3.85,.86,0],[.15,2.60,.77,1]],r=>a=>[sin(a)*r,cos(a)*r]);},
    // Out of the jug: its wall, the ribbed rim, and the lid that comes down.
    jug(p,g){
      const RX=.84,RY=.5,ell=(a,k,z)=>[sin(a)*RX*k,cos(a)*RY*k,z];
      p.grid((u,v)=>ell(v*2*PI,lerp(2.6,1.05,u**.7)*(1+.035*sin(u*38)),lerp(.05,.8,u)),24,40,{wrap:true,flip:true,kind:K.mouth,col:u=>dim(flesh(u*.8),.9),how:u=>GLOW(.25)});
      p.grid((u,v)=>{const b=v*2*PI;return ell(u*2*PI,1.04+.13*cos(b),.84+.08*sin(b));},56,10,{wrap:true,flip:true,kind:K.flesh,seed:2,col:mix([.66,.085,.06],[.93,.66,.30],.25),how:[1,.1,.25],uv:(u,v)=>[v*2-1,u]});
      for(let i=0;i<14;i++){const a=(i+.5)/14*2*PI;p.tooth(ell(a,.97,.82),ell(a,.68,.8),.032,BITE);}
      const w=1.75*g,h=[0,RY*1.02,.93],d=[0,-cos(w),sin(w)],nn=[0,sin(w),cos(w)],lid=(u,v,e=0)=>{const x=v*2-1,q=1.02*max(0,1-abs(2*u-1)**2.6)**.5;return add(add(add(h,d,u*1.12),[1,0,0],x*q),nn,.12*sin(PI*u)*(1-x*x)+e);};
      p.grid((u,v)=>lid(u,v),14,14,{kind:K.trap,flip:true,seed:.6,col:u=>mix([.42,.03,.05],[.78,.13,.09],u),how:[1,.15,.25]});p.grid((u,v)=>lid(u,v,.05),14,14,{kind:K.skin,col:[.5,.5,.16],how:[.3,.2,0]});
      for(let i=0;i<13;i++){const v=(i+.5)/13,b=lid(.16+.8*sin(v*PI)**.7,.05+.9*v);p.tooth(b,add(b,nn,-.17),.034,BITE);}
      for(const [v,x,snaps] of [[.24,-.42,0],[.40,-.10,1],[.66,.30,0],[.80,.52,1]]){const A=lid(.90-.5*abs(v-.5),v,-.02),B=[x,-RY*.86*max(.3,1-x*x)**.5,.80],k=ease(1,.5,g)*snaps;for(const [e,o,l] of [[A,B,.22],[B,A,.08]])p.tube(t=>mix(add(mix(e,mix(A,B,.5),t),[1,0,0],.05*t*t*(o[0]-e[0])),add(e,p.down,l*t),k),t=>.0015+.0095*(1-t)**2.4+.0058*Math.exp(-(((t-.55)/.05)**2)),18,6,{kind:K.slime,col:[.60,.60,.36],how:[1,0,.14]});}
    },
    // The two lobes from left and right; their lashes cross.
    lashes(p,g){for(const s of [-1,1]){
      const edge=y=>.6*g*(1-.25*(y/.8)**2),f=(u,v)=>{const y=(v*2-1)*1.25,k=sin(u*PI/2);return [s*lerp(2.1,edge(y)+.01,u**.85),y*lerp(1.25,1,u),lerp(.02,.82,k)+.05*sin(v*PI)+.02*sin(u*11+v*5)*sin(u*PI)];};
      p.grid(f,18,16,{kind:K.trap,seed:.3+s*.1,flip:s<0,col:(u,v)=>mix(mix(FLESH[0],[.90,.24,.17],u**1.5),[.84,.62,.26],ease(.93,1,u)),how:GLOW(.15),uv:(u,v)=>[v*2-1,u]});
      for(let i=0;i<9;i++){const y=(i+(s>0?.5:0))/8.5*1.9-.95,b=[s*(edge(y)+.03),y,.84];p.tube(t=>add(mix(b,[s*(edge(y)-.42),y+.03*s,.9],t),[0,0,1],.2*t*(1-t)),t=>.030*(t<.16?lerp(1.5,.95,t/.16):max(.03,.95*max(0,(1-t)/.84)**.75)),10,6,{kind:K.horn,col:[.84,.78,.34],how:[.5,.1,.25]});}
    }}};
  const poses=[1,.5,0].map(g=>{const p=pen(5,[0,-1,0],g<1?'place':'');make[look](p,g);return p;}),ix=poses[0].idx,wide=(l,n)=>{const o=new Float32Array(ix.length*n);for(let i=0;i<ix.length;i++)for(let k=0;k<n;k++)o[i*n+k]=l[ix[i]*n+k];return o;},[a,b,c]=poses;
  return {open:wide(a.pos,3),half:wide(b.pos,3),shut:wide(c.pos,3),openN:wide(a.nor,4),halfN:wide(b.nor,4),shutN:wide(c.nor,4),tin:wide(a.tin,3),how:wide(a.how,3),skin:wide(a.skin,4)};
}

// ---------- where it is now ----------
// (q.aim: the eyes it looks at.) {H: the head's frame, line: the stem's 27 points, across: the way its first side looks there}.
const flowerFrame=(()=>{
  const {RINGS}=flowerShape,N=v=>v.clone().normalize();let line=null,across=null;
  return function(q){
    const {V,v3,world,frame,LOOKS}=flowerParts,{sin,PI,max,min}=Math,L=LOOKS[q.look],m=flowerRules.sway(q),B=v3(q.x,q.y,q.z);
    // What it shoots at: those eyes, but no farther than it reaches.
    const c=flowerRules.place(q),E=q.aim?v3(...q.aim):v3(q.x+sin(q.turn)*4,q.y+1.7,q.z+Math.cos(q.turn)*4),far=E.distanceTo(v3(...c)),most=flowerRules.REACH+.5;if(far>most)E.sub(v3(...c)).multiplyScalar(most/far).add(v3(...c));
    const w=world(B,q.turn,E,q.over),K=L.f(w),b=l=>{const o=l[0].clone().lerp(l[1],q.a);return q.b?o.lerp(l[2],q.b):o;};
    const o=b(K.o).addScaledVector(w.P,m.shift[0]).addScaledVector(flowerParts.Y,m.shift[1]).addScaledVector(w.T,m.shift[2]),f=b(K.f.map(N)).addScaledVector(w.P,(K.side||0)*sin(PI*max(0,min(1,q.a)))).addScaledVector(flowerParts.Y,m.nod),H=frame(o,f,b(K.up.map(N)).addScaledVector(w.P,m.roll));
    if(q.wall)flowerWall.head(q,H,w.E);// FLOWERWALL: out of a wall (flower-wall.js)
    const way=L.way(w,H,q.side,max(0,min(1,q.o))),pts=way[0].map((_,i)=>b(way.map(l=>l[i]))),curve=new THREE.CatmullRomCurve3(pts,false,'centripetal');
    if(q.wall)flowerWall.stem(q,pts);// FLOWERWALL
    line=Array.from({length:RINGS+1},(_,i)=>curve.getPoint(i/RINGS));across=[];
    let x=null;for(let i=0;i<=RINGS;i++){const d=line[min(RINGS,i+1)].clone().sub(line[max(0,i-1)]).normalize();if(!x)x=d.clone().cross(Math.abs(d.y)<.9?flowerParts.Y:v3(1,0,0)).normalize();x=x.clone().addScaledVector(d,-x.dot(d)).normalize();across.push(x);}
    if(q.wall)flowerWall.put(q,H,line,across);// FLOWERWALL
    return {H,line,across,bud:m.bud,lump:m.lump};
  };
})();

// ---------- its skin, dot by dot ----------
// What each KIND of surface is made of; the colour it is given is only where it begins. k: [across, along, kind, dice], oo: how open it lies, how dry (withered) it is.
// Light: l = the cave's dim light + lamps(p, N); on the giant rooms-on-him.js gives lamps() and haze() its own sun, sky and picture.
const flowerSkin={
  // A small picture of noise that repeats: which way it falls (r, g), another one, finer (b), how high it is (a).
  grain(){
    if(this.map)return this.map;
    const N=128,H=new Float32Array(N*N),B=new Float32Array(N*N),d=new Uint8Array(N*N*4),hash=(x,y,s)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
    for(const [c,a,b] of [[8,.46,.10],[16,.28,.22],[32,.17,.38],[64,.09,.30]]){const V=Array.from({length:c*c},(_,i)=>hash(i%c,i/c|0,c)),W=Array.from({length:c*c},(_,i)=>hash(i%c,i/c|0,c+1)),g=N/c;
      for(let y=0,i=0;y<N;y++){const v=y/g,j=v|0,q=v-j,w=q*q*(3-2*q),r0=j*c,r1=(j+1)%c*c;for(let x=0;x<N;x++,i++){const u=x/g,k=u|0,p=u-k,e=p*p*(3-2*p),n=(k+1)%c,m=T=>{const s=T[r0+k]+(T[r0+n]-T[r0+k])*e;return s+(T[r1+k]+(T[r1+n]-T[r1+k])*e-s)*w;};H[i]+=a*m(V);B[i]+=b*m(W);}}}
    for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const at=(a,b)=>H[(b+N)%N*N+(a+N)%N],c=v=>Math.max(0,Math.min(255,v));d[i*4]=c(127.5+(at(x+1,y)-at(x-1,y))*900);d[i*4+1]=c(127.5+(at(x,y+1)-at(x,y-1))*900);d[i*4+2]=c(((B[i]-.5)*1.7+.5)*255);d[i*4+3]=c(((H[i]-.5)*1.7+.5)*255);}
    const t=this.map=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t;
  },
  fragment:`uniform float lit,front;uniform sampler2D grain;varying vec3 p,c,h,nn,r;varying vec4 k;varying vec2 oo;
    vec4 G(vec2 u){vec4 v=texture2D(grain,u);return vec4(v.xy*2.-1.,v.zw);}
    vec4 Gd(vec2 u,vec2 a,vec2 b){vec4 v=textureGrad(grain,u,a,b);return vec4(v.xy*2.-1.,v.zw);}// (the same inside an if: a, b: how it runs across the screen)
    vec3 full(vec3 N){return mix(vec3(.3,.29,.28),vec3(.62,.6,.58),N.y*.5+.5)+lamps(p,N)*1.15;}
    // A petal: how wide it is there (m, half); its veins: they fan out from the root, and fork.
    float wideAt(float u){return .36*sqrt(u+.10)*pow(max(0.,1.-u),.50);}
    float line(float x,float w){return 1.-smoothstep(w*.35,w,abs(x));}
    float veins(float v,float u,float W,float s){
      float a=abs(v),b=a*(1.+.25*u*u)-.10*u*a,f1=abs(fract(b*3.5+.5)-.5)/3.5*W,f2=abs(fract(b*7.+.5)-.5)/7.*W,f3=abs(fract(b*14.+.5)-.5)/14.*W;
      return max(line(a*W,.0105*(1.15-u)),max(.62*line(f1,.0052),max(.42*line(f2,.0036)*smoothstep(.18,.34,u),.26*line(f3,.0028)*smoothstep(.42,.60,u))));}
    // A leaf's: a rib in its middle, ribs that leave it in pairs, bent forward.
    float ribs(float v,float u,float s){float a=abs(v),x=u*11.-a*(1.5-.4*u)-a*a*.5+(v>0.?.35:0.)+s*3.;return max(line(a,.085*(1.1-u)+.012),.62*line(abs(fract(x)-.5),.085)*smoothstep(.02,.10,a)*(1.-.5*a));}
    void main(){
      float K=floor(k.z+.5),away=front>.5?.8:length(cameraPosition-p),fine=1.-smoothstep(3.,9.,away),mid=1.-smoothstep(8.,24.,away),s=k.w,dry=oo.y,wet=h.x,hair=0.,thin=0.,x=k.x,u=k.y,ao=oo.x;
      vec3 E=front>.5?normalize(-r):normalize(cameraPosition-p),N=normalize(nn),a=c;
      // Along it and across it, on its skin.
      vec3 d1=dFdx(p),d2=dFdy(p);vec2 e1=dFdx(k.xy),e2=dFdy(k.xy);if(!gl_FrontFacing)N=-N;float px=max(length(d1),length(d2));vec3 q2=cross(d2,N),q1=cross(N,d1),Tx=normalize(q2*e1.x+q1*e2.x+1e-9),Ty=normalize(q2*e1.y+q1*e2.y+1e-9);vec2 b=vec2(0.);
      if(K<2.5){
        // A PETAL, its inside (1) and its back (2): silky, dark and wet to its root, its edge thin, here and there torn, with fine hairs.
        float W=wideAt(u),e=(1.-abs(x))*W;vec4 g1=G(vec2(x*.33+s*3.7,u*.8+s*9.1)),g2=G(vec2(x*1.1+s,u*.55+s*5.)),g3=fine>.01?Gd(vec2(x*2.3,u*6.3)+s,e1*vec2(2.3,6.3),e2*vec2(2.3,6.3)):vec4(0.);
        // (Only near its edge is there anything to tear.)
        vec4 te=vec4(0.,0.,.5,.5);float lack=-1.;if(e<.10+.05*dry){vec2 o1=vec2(e1.y*.36,0.),o2=vec2(e2.y*.36,0.);te=Gd(vec2(u*.36+s*7.3+(x>0.?.47:0.),s*3.1),o1,o2);float tip=smoothstep(.42,.90,u),sd=x>0.?.37:0.,at=.66+.26*fract(s*7.3+sd*2.1),slit=step(.52,fract(s*13.7+sd))*pow(max(0.,1.-abs(u-at-e*.10)*26.),1.6);/* (a few are split at the tip: a narrow notch) */
          float cut=.011+.004*te.a+.0035*Gd(vec2(u*2.3+s*5.,sd+s),o1*6.4,o2*6.4).b+tip*(.022*smoothstep(.50,.95,te.a)+.050*slit)+dry*.045*smoothstep(.35,.8,te.b);lack=cut*min(1.,W*6.5+.04)-e;
          if(lack>0.){float y=u*170.+(x>0.?1.:-1.)*lack*260.*(te.b-.35)+te.a*5.;if(px>.0019||lack>.012*fract(floor(y)*.618+s)||abs(fract(y)-.5)>max(.11,px*85.))discard;hair=1.2;a=mix(a,vec3(.95,.72,.62),.45);}}
        float w0=x+(g1.a-.5)*.09,v0=veins(w0,u,W,s),root=1.-smoothstep(.02,.42,u+(g2.a-.5)*.22);
        b=vec2(veins(w0+.012,u,W,s)-v0,0.)*(K<1.5?-.55:.75)*mid+g1.xy*.16+g3.xy*.14*fine+g2.xy*.07;
        a*=.80+.26*g2.a+.20*g1.a;
        if(K<1.5){a=mix(a,c*vec3(.50,.30,.42),v0*.50*mid*(.55+.6*g1.b));a*=1.-.38*root;if(u<.52)a=mix(a,c*vec3(.40,.16,.25),smoothstep(.66,.76,Gd(vec2(x*.9+s*2.,u*2.3+s),e1*vec2(.9,2.3),e2*vec2(.9,2.3)).b)*(1.-smoothstep(.22,.52,u))*.75*mid);a=mix(a,min(a*1.18+vec3(.05,.03,.035),1.),smoothstep(.55,1.,u)*g2.b*.6);wet=max(wet*.9,root);}
        else{a=mix(a,a*vec3(.72,.55,.58),v0*.55*mid);a=mix(a,a*.82,g1.b*.5);wet=.20;hair=max(hair,.35);}
        float rim=1.-smoothstep(0.,.016,-lack);a=mix(a,mix(c,vec3(.42,.17,.10),.72)*(.7+.5*te.b),rim*.70);
        hair+=.55;thin=(.55+.45*u)*(1.-.45*v0);
      }else if(K<3.5){
        // A LEAF: a rib in its middle, pairs of ribs, its edge toothed, its tip brown.
        float e=1.-abs(x);vec4 g1=G(vec2(x*.4+s*3.,u*1.3+s*7.)),g2=G(vec2(x*1.7,u*6.)+s),te=G(vec2(u*1.9+s*5.+(x>0.?.4:0.),s*2.3));float saw=.045*abs(fract(u*15.+te.a)-.5)*2.,cut=.02+saw+.26*smoothstep(.72,.86,te.a)*smoothstep(.1,.3,u)+dry*.20*te.b;if(e<cut&&abs(x)<.99||e<.012)discard;if(smoothstep(.80,.84,g1.b)*step(.3,u)>.5)discard;
        float v0=ribs(x,u,s);b=vec2(ribs(x+.03,u,s)-v0,ribs(x,u+.012,s)-v0)*-.5*mid+g1.xy*.22+g2.xy*.18*fine;
        a*=.72+.34*g1.a+.24*g2.b;a=mix(a,c*vec3(1.35,1.22,1.05)+.03,v0*.62*mid);float br=max(1.-smoothstep(0.,.09,e-cut),smoothstep(.80,1.02,u+(g1.a-.5)*.3));a=mix(a,vec3(.33,.225,.10)*(.6+.7*g2.b),clamp(br*.75+.8*smoothstep(.74,.80,g1.a*.6+g1.b*.4),0.,.85));
        wet=max(wet,.30)*(1.-br);hair+=.25;thin=.55*(1.-.5*v0);
      }else if(K<4.5){
        // WET FLESH: folds and small lumps, full of blood.
        vec4 g1=G(vec2(x*2.,u*1.1)+s),g2=G(vec2(x*7.,u*3.7)+s*3.);float ri=s>1.5?sin(u*6.28318*44.+g1.a*.7):0.;b=g1.xy*.38+g2.xy*.24*mid;if(s>1.5){b.y+=cos(u*6.28318*44.+g1.a*.7)*.55*mid;a=mix(c*vec3(.72,.34,.30),c*vec3(1.22,1.25,1.2),smoothstep(-.5,.7,ri));}
        a*=.66+.46*g1.a+.22*g2.b;float v0=line(g1.b-.5,.055);a=mix(a,c*vec3(.45,.18,.30),v0*.55*mid);hair=0.;
      }else if(K<5.5){
        // A TOOTH: out of its gum with a brown root; yellowed, with long fine cracks; its tip smooth.
        vec4 g1=G(vec2(x*1.1+s*5.,u*.55+s*3.)),g2=G(vec2(x*5.,u*.9)+s*7.);float gum=1.-smoothstep(.19,.225,u+(g1.a-.5)*.07),up=smoothstep(.20,.72,u);
        vec3 ivory=mix(mix(vec3(.30,.17,.085),c*vec3(.82,.72,.56),up),c*1.02,smoothstep(.45,.95,u));ivory*=.80+.30*g1.a;ivory=mix(ivory,ivory*vec3(.50,.38,.28),line(g2.a-.5,.075)*(1.-.7*u)*.8*fine);
        vec3 flesh=vec3(.60,.085,.10)*(.65+.6*g1.b)*min(1.,dot(c,vec3(.45)));a=mix(ivory,flesh,gum);a*=1.-.45*(1.-smoothstep(.0,.035,abs(u-.225)))*(1.-gum);b=mix(g2.xy*vec2(.20,.05)*fine,g1.xy*.35,gum);wet=mix(.42,1.,gum);
      }else if(K<6.5){
        // SLIME: clear and thick: the light goes through it.
        float f=pow(1.-max(dot(N,E),0.),2.);a=mix(c*.62,c*1.25+.10,f);wet=1.25;thin=.9;
      }else if(K<7.5){
        // A ROOT: fibres along it, split; earth on what looks up.
        vec4 g1=G(vec2(x*.9+s*3.,u*1.6+s)),g2=G(vec2(x*3.,u*3.1)+s*5.),g3=G(vec2(x*2.,u*19.)+s);float cr=line(g2.a-.5,.10)*(.4+.6*g1.b);b=vec2(g2.x*.55,g2.y*.16)*mid+g1.xy*.30;a*=.55+.55*g1.a+.45*g2.b;a=mix(a,a*.30,cr*mid);a=mix(a,vec3(.20,.175,.095)*(.6+.8*g3.b),smoothstep(.45,.95,N.y+(g1.b-.5)*.9)*.62);hair+=.2*g3.b;
      }else if(K<8.5){
        // EARTH, with moss; its rim crumbles away on the floor.
        float d=length(k.xy);vec2 m=k.xy;vec4 g1=G(m*.85+s),g2=G(m*3.1+s),g3=G(m*9.7+s);if(d>.94-.44*g1.a-.20*g2.b+.06)discard;b=g1.xy*.35+g2.xy*.55*mid+g3.xy*.55*fine;float mo=smoothstep(.43,.60,g1.b*.55+g2.a*.45);a*=.50+.50*g2.b+.50*g3.a;a=mix(a,vec3(.195,.270,.085)*(.45+.6*g2.a+.6*g3.b),mo*.85);a=mix(a,vec3(.42,.37,.28)*(.7+.5*g3.a),smoothstep(.79,.84,g3.b)*(1.-mo)*fine);hair+=mo*.35;wet*=.5;
      }else if(K<9.5){
        // THE STEM: sinews, twisted, under a thin green skin; below bark has grown over it, split.
        float tw=x+u*2.2,old=1.-smoothstep(.10,.52,u);vec4 g1=G(vec2(tw*1.,u*2.1)+s),g2=G(vec2(tw*4.,u*3.)+s*3.),g3=G(vec2(tw*6.,u*17.)+s);float cr=line(g1.b-.5+.2*(g2.a-.5),.085)*(.35+.65*old),si=sin(tw*3.14159*9.+g1.a*2.5);
        b=vec2(g2.x*.45+cos(tw*3.14159*9.+g1.a*2.5)*.20,g2.y*.12)*mid+g1.xy*.26+g3.xy*.16*fine;a*=.64+.34*g1.a+.34*g2.b;a=mix(a,a*vec3(1.28,1.24,1.1),smoothstep(.2,1.,si)*.5*(1.-old*.6));a=mix(a,c*vec3(.34,.27,.24),cr*.8*mid);a=mix(a,vec3(.40,.16,.12)*(.6+.6*g2.b),smoothstep(.60,.80,g1.a)*.5*(1.-old));hair+=.35;wet*=1.-.6*old;
      }else if(K<10.5){
        // THE JUG'S SKIN (and the trap's back): leathery, blotched with dark red, a net of veins under it.
        vec4 g1=G(vec2(x*1.5+s,u*1.2+s*3.)),g2=G(vec2(x*4.,u*3.1)+s),g3=G(vec2(x*13.,u*9.)+s);float bl=smoothstep(.60,.72,g1.a*.62+g2.b*.38),v0=max(line(g2.a-.5,.05),.6*line(g3.a-.5,.06)*fine);b=g1.xy*.24+g2.xy*.26*mid+g3.xy*.20*fine;
        a*=.74+.30*g1.b+.24*g3.b;a=mix(a,c*vec3(1.2,1.1,.8),v0*.30*mid);a=mix(a,vec3(.43,.085,.07)*(.65+.6*g3.a),bl*.82);hair+=.40;thin=.25;
      }else if(K<11.5){
        // HORN: thorns, lashes, feelers.
        vec4 g1=G(vec2(x*1.3,u*.8)+s*9.),g2=G(vec2(x*4.,u*5.)+s);b=vec2(g1.x*.3,g2.y*.12)*mid;a*=.74+.34*g1.a+.2*g2.b;a=mix(a,min(a*1.35+.05,1.),smoothstep(.72,1.,u)*.6);a*=1.-.22*smoothstep(.3,.5,abs(fract(u*9.+g1.a*.4)-.5))*fine;thin=.35;
      }else if(K<12.5){
        // ITS MOUTH FROM WITHIN: the last light comes through its flesh: where it is thin it is red, its veins are dark.
        vec4 g1=G(vec2(x*.5+s*3.,u*.9+s*5.)),g2=G(vec2(x*2.1,u*3.3)+s);float W=.42*(1.15-u*.75),w0=x+(g1.a-.5)*.22,v0=max(veins(w0,1.-u*.8,W*1.6,s),.55*line(g2.a-.5,.06));b=vec2(veins(w0+.02,1.-u*.8,W*1.6,s)-v0,0.)*.5+g1.xy*.45+g2.xy*.30;a*=(.55+.75*g1.a+.25*g2.b)*(1.-.72*v0);a*=1.-.35*pow(1.-abs(x),6.);wet=1.;
      }else{
        // THE TRAP'S FLESH: full of small glands, each with a drop on it.
        vec4 g1=G(vec2(x*1.2,u*1.1)+s),g2=G(vec2(x*5.,u*4.3)+s*3.);vec2 m=vec2(x*21.,u*17.);m.x+=.5*mod(floor(m.y),2.);vec2 f=fract(m)-.5,i=floor(m);f-=(vec2(fract(sin(dot(i,vec2(12.9,78.2)))*437.5),fract(sin(dot(i,vec2(39.3,11.1)))*437.5))-.5)*.5;float d=length(f),gl=(1.-smoothstep(.10,.21,d))*step(.25,fract(dot(i,vec2(.37,.61))));
        b=g1.xy*.30+g2.xy*.22*mid+normalize(f+1e-4)*gl*smoothstep(.02,.17,d)*.95*mid;a*=.68+.38*g1.a+.24*g2.b;a=mix(a,c*vec3(.50,.20,.30),line(g1.b-.5,.05)*.45*mid);a=mix(a,vec3(.45,.035,.07),gl*.55*mid*(1.-smoothstep(.86,.95,u)));wet=max(wet,.5+.6*gl);thin=.3;
      }
      // Put to sleep by shots it withers: brown, dull and wrinkled.
      if(dry>.001){vec4 g1=G(vec2(x*1.3,u*3.2)+s*3.);float y=dot(a,vec3(.35,.5,.15));vec3 w=mix(vec3(.25,.145,.085),vec3(.50,.36,.215),clamp(y*1.25+.5*(g1.b-.45),0.,1.))*(.62+.5*g1.a);a=mix(a,mix(w,a*.72,K<2.5?.20:K>6.5&&K<8.5?.9:.12),dry*(K>4.5&&K<5.5?.35:.92));wet*=1.-.80*dry;b+=g1.xy*.6*dry;thin*=1.-.5*dry;}
      vec3 n=normalize(N-Tx*b.x-Ty*b.y);if(dot(n,E)<0.)n=normalize(n-E*dot(n,E)*1.02);vec3 R=reflect(-E,n);float ne=max(dot(n,E),0.);
      // What falls on it, and what shines through it from behind.
      vec3 l=full(n)*(.16+.84*ao);if(thin>.20)l+=full(-N)*thin*.34*(.3+.7*ao)*vec3(1.,.80,.72);l=1.3*(1.-exp(-l/1.15));
      vec3 sh=vec3(0.);for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float w=length(d);if(w<lampCol[i].w*1.2){float q=dot(R,d/w);if(q>.6)sh+=lampCol[i].rgb*(1.-w/(lampCol[i].w*1.2))*(pow(q,12.)*.55+pow(q,90.)*1.9*wet);}}
      float up=max(dot(R,normalize(vec3(-.3,.9,.2))),0.);sh+=vec3(.5,.55,.6)*pow(up,9.)*.45;sh+=vec3(.5,.55,.6)*pow(up,70.)*.9*wet;
      float fr=.05+.60*pow(1.-ne,4.);vec3 ot=sh*wet*(.30+.55*c);if(wet>.15)ot+=(mix(vec3(.3,.29,.28),vec3(.62,.6,.58),R.y*.5+.5)*.65+l*.45)*fr*wet*.42;
      // Fine hairs catch the light at its edge.
      float hf=hair*pow(1.-ne,2.6);if(hf>.015)ot+=l*(.20+.55*c)*hf*(.35+.9*Gd(vec2(x*8.,u*31.),e1*vec2(8.,31.),e2*vec2(8.,31.)).a)*.75;
      vec3 o=mix(a*l,c*(.35+.9*a/max(c,vec3(.02))),h.z)+ot*(.25+.75*ao);
      #if NL==0
      o=pow(max(o,vec3(0.)),vec3(.80))*.98;// (No lamps: it stands on the giant, by day: his picture makes what is dark much darker than the cave's.)
      #endif
      gl_FragColor=vec4(haze(o,p)*lit,1.);
    }`};

// ---------- the browser side ----------
// draw(q, gone): one of them as it is now (gone: you are in its mouth: only its foot); mouth(look or null, camera, open 0..1, clock); balls(q):
// what of it can be hit: [x,y,z,r], the head first.
function flowerArt(scene,level,list){
  const V=THREE.Vector3,look=level.look,{RINGS}=flowerShape,{min,max}=Math,group=new THREE.Group(),MANY=max(1,list.length),FAR=8;scene.add(group);
  const bytes=l=>{const a=new Uint8Array(l.length);for(let i=0;i<a.length;i++)a[i]=max(0,min(255,l[i]/1.3*255));return a;},signed=l=>{const a=new Int8Array(l.length);for(let i=0;i<a.length;i++)a[i]=Math.round(max(-1,min(1,l[i]))*127);return a;};
  const A=(l,n)=>new THREE.BufferAttribute(l,n),F32=l=>l instanceof Float32Array?l:new Float32Array(l);
  // Its triangles in bundles of 48 that stay together, the greatest key first.
  const front=(ix,key)=>{const N=144,l=[];for(let c=0;c<ix.length;c+=N){let sum=0,m=0;for(let i=c;i<min(ix.length,c+N);i+=12){sum+=key(ix[i]);m++;}l.push([sum/m,c]);}l.sort((a,b)=>b[0]-a[0]);const o=new ix.constructor(ix.length);let w=0;for(const [,c] of l){const q=ix.subarray(c,min(ix.length,c+N));o.set(q,w);w+=q.length;}return o;};
  const geometry=o=>{const g=new THREE.BufferGeometry();for(const [k,l] of [['position',o.open],['p0',o.asleep],['pm',o.half],['p2',o.strike]])g.setAttribute(k,A(F32(l),3));for(const [k,l] of [['n1',o.openN],['n0',o.asleepN],['nm',o.halfN],['n2',o.strikeN]])g.setAttribute(k,new THREE.BufferAttribute(signed(l),4,true));
    for(const k of ['tintA','tintB','how'])g.setAttribute(k,new THREE.BufferAttribute(bytes(o[k]),3,true));g.setAttribute('skin',A(F32(o.skin),4));g.setAttribute('more',A(F32(o.more),3));
    // (The triangles for near by, and behind them those for afar: the same corners.)
    // A head has them twice: shut, its outer petals first; open, what lies nearest to you first: so what is hidden is not painted.
    if(o.index){const n=o.index.length,two=!!o.head,at=two?2*n:n,i=new o.index.constructor(at+(o.far?o.far.length:0)),off=v=>o.more[v*3]>1.5?-9:0;if(two){i.set(front(o.index,v=>off(v)||o.asleep[v*3]**2+o.asleep[v*3+1]**2));i.set(front(o.index,v=>off(v)||o.open[v*3+2]),n);}else i.set(o.index);if(o.far)i.set(o.far,at);g.setIndex(new THREE.BufferAttribute(i,1));g.near=n;g.far=at;g.all=i.length;g.setDrawRange(0,n);}return g;};
  // O: how open, B: how far at you, S: shut again, U: how much of its sleep is left, F: how thick its head is of what it ate, L: what goes down its stem (where, how thick), T: s since it opened (its slime tears), W: how withered (each: for the feet); front: before all else (the mouth round you), lit: its light.
  const vertexShader=`attribute vec3 p0,pm,p2,tintA,tintB,how,more;attribute vec4 n0,n1,nm,n2,skin;uniform mat4 H;uniform float O,B,S,U,F,T,front,clock,W[${MANY}];uniform vec2 L;uniform vec3 C[${RINGS+1}],X[${RINGS+1}];varying vec3 p,c,h,nn,r;varying vec4 k;varying vec2 oo;
      void main(){
        float w=clamp(O,0.,1.);c=mix(tintA,tintB,w)*1.3;h=how*1.3;r=position;p=position;k=skin;nn=n1.xyz;oo=vec2(n1.w,W[0]);
        if(more.x<1.5){
          float a=(1.-O)*(1.-2.*O),b=4.*O*(1.-O),e=O*(2.*O-1.),B1=B;bool slime=more.x>.5;if(slime)B1=smoothstep(.0,.30,T-.25-2.1*skin.w);
          vec3 q=mix(mix(p0*a+pm*b+position*e,p2,B1),p0,S);vec4 m=mix(mix(n0*a+nm*b+n1*e,n2,B1),n0,S);
          if(slime)q*=1.-step(.25,B);q*=1.+.17*F;
          // Withered: it shrinks, its petals hang from each other.
          float d=W[0]*(1.-w);if(d>0.){q*=1.-.10*d;q.xy*=1.-.10*d+.045*d*sin(q.z*21.+skin.w*40.+skin.x*3.);if(skin.z<2.5)q+=vec3(normalize(q.xy+1e-4),-.35)*d*(.04+.20*fract(skin.w*7.3))*skin.y*skin.y*skin.y;}
          q+=vec3(sin(clock*4.5+more.z),.5*sin(clock*6.+more.z),.4*cos(clock*5.+more.z))*more.y*w;r=q;p=(H*vec4(q,1.)).xyz;nn=mat3(H)*m.xyz;oo.x=clamp(m.w,0.,1.);
        }else if(more.x<2.5){
          int i=int(clamp(position.x,0.,${RINGS}.-.001)),j=i+1;float f=position.x-float(i);vec3 P0=C[max(i-1,0)],P1=C[i],P2=C[j],P3=C[min(j+1,${RINGS})],c1=(P2-P0)*.5,c2=P0-2.5*P1+2.*P2-.5*P3,c3=1.5*(P1-P2)+.5*(P3-P0),d=normalize(c1+f*(2.*c2+f*3.*c3)),x=mix(X[i],X[j],f);x=normalize(x-d*dot(x,d));vec3 y=cross(d,x),o=x*cos(position.y)+y*sin(position.y),t=y*cos(position.y)-x*sin(position.y);
          p=P1+f*(c1+f*(c2+f*c3))+o*position.z*(1.+1.5*L.y*exp(-pow((position.x-L.x)/2.1,2.)))*(1.-.14*W[0]*(.6+.4*sin(position.x*2.3)));nn=d*n1.x+t*n1.y+o*n1.z;
        }else{int i=int(more.x-2.5);float d=W[i];p=mix(position,p0,d);nn=mix(n1,n0,d).xyz;oo=vec2(n1.w,d);p+=vec3(sin(clock*1.3+more.z),0.,cos(clock*1.1+more.z))*more.y*(1.-d);}
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(front>.5)gl_Position.z=(gl_Position.z/gl_Position.w*.01-.985)*gl_Position.w;
      }`,fragmentShader=(look?look.common+look.lightsGLSL:'')+flowerSkin.fragment;
  const zero=()=>Array.from({length:RINGS+1},()=>new V()),grain=flowerSkin.grain();
  const add=(g,front=0)=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...(look?look.U:{}),H:{value:new THREE.Matrix4()},O:{value:0},B:{value:0},S:{value:0},U:{value:0},F:{value:0},T:{value:9},W:{value:new Float32Array(MANY)},L:{value:new THREE.Vector2()},C:{value:zero()},X:{value:zero()},clock:{value:0},front:{value:front},lit:{value:1},grain:{value:grain}},side:THREE.DoubleSide,vertexShader,fragmentShader}));m.frustumCulled=false;group.add(m);return m;};
  // One mesh each, the same corners for each look; one for all the feet; one mouth for each look.
  const kept={},of=l=>kept[l]||(kept[l]=geometry(flowerShape(l))),body=new Map(list.map(q=>[q,add(of(q.look))])),at=new Map(),head=new V(),seen=new THREE.Frustum(),eye=new THREE.Matrix4(),ball=new THREE.Sphere(new V(),3.2);// (ball: its head and all of its stem)
  // From afar every second corner is enough.
  for(const m of body.values())m.onBeforeRender=(_,__,camera)=>{const u=m.material.uniforms,g=m.geometry;head.setFromMatrixPosition(u.H.value);if(u.fro)head.applyMatrix4(u.fro.value);const e=camera.matrixWorld.elements,far=Math.hypot(e[12]-head.x,e[13]-head.y,e[14]-head.z)>FAR;ball.center.copy(head);if(!seen.setFromProjectionMatrix(eye.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsSphere(ball)){g.setDrawRange(0,0);return;}g.setDrawRange(far?g.far:u.O.value>.45?g.near:0,far?g.all-g.far:g.near);};
  let feet=null;if(list.length){const P=list.map(q=>flowerFoot(q,(x,z)=>level.floorAt(x,z,q.y+1)));let n=0;const all=(f,k)=>{const l=P.map(p=>f(p)[k]),o=new Float32Array(l.reduce((s,a)=>s+a.length,0));let n=0;for(const a of l){o.set(a,n);n+=a.length;}return o;},I=p=>p,Dy=p=>p.dry,pos=all(I,'pos'),dry=all(Dy,'pos'),nor=all(I,'nor'),index=[],far=[],more=[];P.forEach((p,i)=>{for(const v of p.idx)index.push(v+n);for(const v of p.far)far.push(v+n);n+=p.pos.length/3;for(let j=0;j<p.more.length;j+=3)more.push(3+i,p.more[j+1],p.more[j+2]);});
    feet=add(geometry({open:pos,asleep:dry,half:pos,strike:pos,openN:nor,asleepN:all(Dy,'nor'),halfN:nor,strikeN:nor,tintA:all(I,'tin'),tintB:all(I,'tin'),how:all(I,'how'),skin:all(I,'skin'),more,index:new Uint32Array(index),far:new Uint32Array(far)}));
    feet.onBeforeRender=(_,__,camera)=>{const u=feet.material.uniforms,e=camera.matrixWorld.elements,g=feet.geometry;let d=1e9;for(const q of list){head.set(q.x,q.y,q.z);if(u.fro)head.applyMatrix4(u.fro.value);d=min(d,Math.hypot(e[12]-head.x,e[13]-head.y,e[14]-head.z));}const a=d>FAR;g.setDrawRange(a?g.far:0,a?g.all-g.far:g.near);};}
  const mouths={};for(const l of new Set(list.map(q=>q.look))){const m=flowerMouth(l),n=m.open.length;mouths[l]=add(geometry({open:m.open,asleep:m.shut,half:m.half,strike:m.shut,openN:m.openN,asleepN:m.shutN,halfN:m.halfN,strikeN:m.shutN,tintA:m.tin,tintB:m.tin,how:m.how,skin:m.skin,more:new Float32Array(n)}),1);}
  let first=2;const since=new Map(),{DEEP,STIR,DROOP}=flowerRules;
  // How withered: a little with each shot; in its deep sleep quite; as it stirs the sap comes back.
  const wilt=q=>q.deep>0?flowerRules.ease(flowerRules.clamp(min((DEEP-q.deep)/1.6+.25,q.deep/STIR))):.25*flowerRules.clamp(q.tired/DROOP);
  function draw(q,gone=false){
    const m=body.get(q),u=m.material.uniforms,F=flowerFrame(q),{s,u:up,f,o}=F.H;at.set(q,F);if(!(q.o>.22)||!since.has(q))since.set(q,q.clock);
    u.H.value.makeBasis(s,up,f).setPosition(o);u.O.value=q.o;u.B.value=q.b;u.S.value=q.snap;u.U.value=F.bud;u.F.value=q.fat;u.L.value.set(F.lump[0]*RINGS,F.lump[1]);u.C.value=F.line;u.X.value=F.across;u.clock.value=q.clock;u.T.value=q.clock-since.get(q);const w=u.W.value[0]=wilt(q);if(feet){const v=feet.material.uniforms;v.W.value[list.indexOf(q)]=w;v.clock.value=q.clock;}m.visible=!gone;
  }
  const right=new V(),upward=new V(),ahead=new V();
  // (The first frames draw every mouth once, as small as nothing: later none makes the picture wait.)
  function mouth(l,camera,open,clock){
    if(first)first--;
    for(const k in mouths){
      const m=mouths[k],u=m.material.uniforms;m.visible=k===l||first>0;if(k!==l){u.H.value.makeScale(0,0,0);continue;}
      camera.updateMatrixWorld();camera.matrixWorld.extractBasis(right,upward,ahead);u.H.value.makeBasis(right,upward,ahead.negate()).setPosition(camera.position);u.O.value=open;u.clock.value=clock;u.lit.value=min(1,.1+open*1.9);
    }
  }
  // Head, stem, foot. (Before the first frame: about there.)
  function balls(q){
    const F=at.get(q),c=q.wall?flowerWall.back(q,flowerRules.place(q))/* FLOWERWALL */:flowerRules.place(q);if(!F)return [[...c,.6]];
    const o=F.H.o.clone().addScaledVector(F.H.f,q.look==='jug'?.75:.35*(1-min(1,q.o))+.05);return [[o.x,o.y,o.z,q.o>.5?.72:.52],...[4,9,14,19,23].map(i=>[F.line[i].x,F.line[i].y,F.line[i].z,.17]),[q.x,q.y+.2,q.z,.35]];
  }
  return {draw,mouth,balls,group,mouths,body,corners:list.reduce((n,q)=>n+flowerShape(q.look).index.length,0)};
}
