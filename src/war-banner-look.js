'use strict';
// HOW THE WAR BANNER LOOKS (war-banner.js; browser only but for bannerWear and bannerForm): madder-red cloth, woven coarse, sewn together of eight pieces, a border of gold teeth; on it the sign of his side: a standing stone that carries the sun on its raised arms. What lay inside the roll has kept its colour; what lay outside is bleached and mouldy. The sun shines through the single cloth, not through the sign, which lies double on it.
// bannerWear(C, wear, seed): what is gone of it: old tears and holes, the rips of the picks, bullet holes: a picture of the cloth, 0 whole .. 255 gone (128: the edge), for the rules (gone(a, b)) and for the shader.
// bannerForm(C, o): the yard, its irons, the spar, the seal at the knot, in the banner's own metres (forms and surface: old-kit.js).
// bannerLook(scene, level, b): all of one banner: view(camera, dt, matrix or null).
const bannerWear=(()=>{
  const {min,max,abs,sin,cos,hypot,floor,round,pow,PI}=Math;
  return function(C,wear=.5,seed=1){
    const W=C.W,L=C.L,w=256,h=768,D=new Uint8Array(w*h),old=new Uint8Array(w*h),EDGE=.09;let k=seed*48271%2147483647;const rnd=()=>(k=k*48271%2147483647)/2147483647,A=(a,b)=>a+(b-a)*rnd();
    const hash=(x,n)=>{const v=sin(x*127.1+n*311.7+seed*17.3)*43758.5453;return v-floor(v);},noise=(x,n)=>{const i=floor(x),f=x-i,u=f*f*(3-2*f);return hash(i,n)*(1-u)+hash(i+1,n)*u;},n2=(x,y,n)=>{const j=floor(y),f=y-j,u=f*f*(3-2*f);return noise(x+j*13.7,n)*(1-u)+noise(x+j*13.7+13.7,n)*u;};
    const S={w,h,D,changed:true,rips:[]},X=a=>(a/W+.5)*(w-1),Y=b=>b/L*(h-1),Ai=i=>(i/(w-1)-.5)*W,Bi=j=>j/(h-1)*L;
    // d(a, b): metres into what is gone (less than 0: whole), within a, b +- r.
    function paint(a0,a1,b0,b1,d){for(let j=max(0,floor(Y(b0)));j<=min(h-1,Y(b1)+1);j++)for(let i=max(0,floor(X(a0)));i<=min(w-1,X(a1)+1);i++){const v=max(0,min(255,round(128+d(Ai(i),Bi(j))/EDGE*127)));if(v>D[j*w+i])D[j*w+i]=v;}S.changed=true;}
    // Its rim: frayed all along, bitten out in some places; its lower end in tongues.
    const bite=[0,1].map(()=>Array.from({length:round(2+7*wear)},()=>({b:A(.9,L-1.2),d:A(.05,.42)*wear+.04,h:A(.12,.6)})));
    const rim=(m,b)=>{let e=.012+wear*(.05*noise(b*2.3,m)+.07*pow(noise(b*.8,m+4),3)+.02*noise(b*11,m+7));for(const q of bite[m]){const u=(b-q.b)/q.h;e=max(e,q.d*(1-u*u)*(.75+.5*noise(b*7,m+9)));}return e;};
    const tail=a=>{const t=.5+.5*sin(a*2.7+seed)*.7+.5*(noise(a*1.7,20)-.5);return .06+wear*(1.30*pow(max(0,t),1.8)+.16*noise(a*6,21));};
    function begin(){
      D.fill(0);S.rips.length=0;for(let j=0;j<h;j++){const b=Bi(j),e0=rim(0,b),e1=rim(1,b);for(let i=0;i<w;i++){const a=Ai(i),d=max(e0-(a+W/2),e1-(W/2-a),b>L-1.9?min(tail(a),.92+.5*noise(a*2,22))-(L-b):-1);D[j*w+i]=max(0,min(255,round(128+d/EDGE*127)));}}
      // Holes: moth, sparks, arrows; two long old tears.
      const n=round(16*wear);for(let q=0;q<n;q++){const a=A(-.44,.44)*W,b=A(1.2,L-1.4),r=.03+.13*pow(rnd(),2.2),s=A(.7,2.4);paint(a-r*2-.1,a+r*2+.1,b-(r*2+.1)*s,b+(r*2+.1)*s,(x,y)=>r*(.75+.6*n2(x*9,y*9,30+q))-hypot(x-a,(y-b)/s));}
      for(let q=0;q<round(4*wear);q++)slit(A(-.38,.38)*W,A(1.6,L-3.6),A(.5,1.5),.05+.05*rnd(),40+q);
      old.set(D);
    }
    // A slit from b on, l m down; wide: at its widest.
    function slit(a,b,l,wide,n){const r=x=>a+.05*(noise(x*2.1,n)-.5)*min(1,(x-b)/.3);paint(a-wide-.1,a+wide+.1,b-.06,b+l+.06,(x,y)=>{const t=(y-b)/max(.02,l),o=t<0||t>1?0:sin(PI*pow(t,.75))**.8;return wide*o*(.7+.6*n2(x*5,y*8,n+3))-abs(x-r(y))-(t<0?-t*l:t>1?(t-1)*l:0);});}
    function rip(a,b0,b1){if(b1-b0<.02)return;const l=b1-b0;S.rips.push([a,b0,b1]);slit(a,b0,l,min(.055,.014+.05*l),60+S.rips.length);}
    // A bullet hole.
    function hole(a,b,r=.022){paint(a-.12,a+.12,b-.12,b+.12,(x,y)=>r*(.8+.6*n2(x*30,y*30,90))-hypot(x-a,y-b));}
    const gone=(a,b)=>{if(abs(a)>W/2||b<0||b>L)return true;const x=X(a),y=Y(b),i=min(w-2,floor(x)),j=min(h-2,floor(y)),u=x-i,v=y-j;return (D[j*w+i]*(1-u)+D[j*w+i+1]*u)*(1-v)+(D[(j+1)*w+i]*(1-u)+D[(j+1)*w+i+1]*u)*v>126;};
    // The nearest place that holds, within r: [a, b] or null.
    function firm(a,b,r=.34){const ok=(x,y)=>!gone(x,y)&&!gone(x,y+.05)&&!gone(x+.02,y)&&!gone(x-.02,y);if(ok(a,b))return [a,b];for(let d=.05;d<=r;d+=.05)for(let q=0;q<10;q++){const g=q/10*2*PI+.3,x=a+cos(g)*d,y=b+sin(g)*d;if(ok(x,y))return [x,y];}return null;}
    begin();return Object.assign(S,{begin,rip,hole,gone,firm,mend(){D.set(old);S.rips.length=0;S.changed=true;}});
  };
})();

const bannerForm=(()=>{
  const BONE={yard:0,rock:1,spar:2,seal:3,count:4};
  // root: how far the yard goes on behind the cloth, into his rock (m; arm); irons: [[x, how far back to his rock, how far up] ..] (else); stay: where its stay is fastened, [x, y, z].
  return Object.assign(function(C,o){
    const K=oldKit,{S,X,Y,Z,TAU,add,mul,unit,sub,cross,hash,bag,rod,beam,dome,box,loop,turned,hawser,wood,iron,bronze}=K,{sin,cos,PI,max,min,abs,hypot}=Math,b=bag(),W=C.W,on=(bone,g)=>{b.bone=bone;g();b.bone=0;},neg=v=>mul(v,-1),seed=C.o.seed|0;
    const wob=(x,k=1)=>[x,.018*sin(x*1.7+seed)*k,.022*sin(x*1.1+seed*2)*k],x0=C.o.arm?-W/2-(o.root||1):-W/2-.55,x1=W/2+.62,thick=x=>.155-.045*max(0,(x-x0)/(x1-x0));
    on(BONE.yard,()=>{
      // The yard: a young tree, its bark long gone, split, bound with iron.
      const n=26,l=Array.from({length:n+1},(_,i)=>wob(x0+(x1-x0)*i/n));rod(b,l,u=>thick(x0+(x1-x0)*u)*(1+.05*sin(u*41+seed)),14,S.WOOD,wood(.55,.5));
      for(const [x,w] of [[-W*.5+.02,.13],[-W*.17,.10],[W*.21,.11],[W*.5-.04,.15]]){const c=wob(x);turned(b,add(c,X,-w/2),X,[[thick(x)*.96,0,1],[thick(x)+.016,.006],[thick(x)+.016,w-.006],[thick(x)*.96,w,1]],16,S.IRON,iron(.4+.2*hash(x*9,seed),.68),{wob:.05,seed:seed+x*7|0});for(let k=0;k<3;k++){const a=k*TAU/3+.6,d=[0,cos(a),sin(a)];dome(b,add(c,d,thick(x)+.014),d,.022,.018,S.DARK,iron(.4,.6),6);}}
      // At its end his side's sign, small, in bronze: the sun on a stone.
      {const c=wob(x1),t=thick(x1);turned(b,add(c,X,-.10),X,[[t*.95,0,1],[t+.03,.01],[t+.03,.13,1],[t*.7,.18],[.055,.24],[.06,.40],[.038,.44,1]],14,S.BRONZE,bronze,{wob:.03,seed});const m=add(c,X,.51),r=.17,l=[];for(let i=0;i<=22;i++){const a=i/22*TAU;l.push(add(add(m,X,cos(a)*r),Y,sin(a)*r));}rod(b,l,.034,8,S.BRONZE,bronze,{caps:false});dome(b,add(m,Z,0),Z,.062,.05,S.BRONZE,bronze,9);dome(b,m,neg(Z),.062,.05,S.BRONZE,bronze,9);for(const a of [.5,1.57,2.64,-1.57]){const d=[cos(a),sin(a),0];rod(b,[add(m,d,.05),add(m,d,r)],.012,5,S.BRONZE,bronze,{caps:false});}}
      // The loops it hangs in: rope, twice round.
      const m=(C.NX-1)/C.SPAN;for(let k=0;k<=m;k++){const x=(k/m-.5)*W*C.GATHER,c=wob(x),t=thick(x);for(const e of [-.028,.03]){const l=[];for(let j=0;j<=20;j++){const a=j/20*TAU,s=sin(a),y=s<0?s*(C.LOOP+.055):s*(t+.022),z=cos(a)*(s<0?(t+.024)*(1-.72*pow_(-s,1.6)):t+.024);l.push([x+e+.02*sin(a+k)+(s<0?-e*.5*-s:0),c[1]+y,c[2]+z]);}rod(b,l,.019,6,S.ROPE,[.35+.2*hash(k,seed),1,0,0],{caps:false});}
        for(let j=0;j<1;j++){const a=1.2+k,p=[x+.05,c[1]+t+.03,c[2]+.02];rod(b,[p,add(p,[.05,.02,.05]),add(p,[.09,-.05,.12])],.012,5,S.ROPE,[.4,1,0,0]);}}
    });
    // BANNERPLATE: a foot of iron on one of his plates: as thick as it must be to lie on all that is under it, a belt, a rivet; round its rim rivets of bronze, as his armour has them. -> the middle of its face.
    const foot=(g,n,thick=.07)=>{const top=g.hi+thick,r=g.r,a=abs(g.n[1])>.9?X:Y,x=unit(cross(a,g.n)),y=cross(g.n,x);turned(b,g.p,g.n,[[r,g.lo-.12,1],[r*1.015,top-.05],[r*.94,top,1],[0,top,1]],22,S.IRON,iron(.42,.66),{wob:.035,seed:seed+6});for(let k=0;k<n;k++){const e=k/n*TAU+.35,c=add(add(add(g.p,g.n,top-.006),x,cos(e)*r*.76),y,sin(e)*r*.76);dome(b,c,g.n,r*.135+.012,r*.085+.016,S.BRONZE,bronze,9);}return add(g.p,g.n,top);};
    on(BONE.rock,()=>{
      if(C.o.arm&&o.foot){// BANNERPLATE: into his armour: a foot, a sleeve the yard is stuck in, four ribs from one to the other.
        const g=o.foot,top=foot(g,8),s=max(.3,g.n[0]),x0=-W/2-o.face+(g.hi+.07)/s,long=.24+.2*hypot(g.n[1],g.n[2])/s,c=wob(x0);turned(b,[x0-.25,c[1],c[2]],X,[[.20,0,1],[.20,.25+long-.10],[.232,.25+long-.08],[.232,.25+long-.01],[.215,.25+long],[.16,.25+long,1]],16,S.IRON,iron(.4,.72),{wob:.04,seed:seed+2});
        for(let k=0;k<4;k++){const a=k*TAU/4+.5,d=[0,cos(a),sin(a)],out=unit(add(d,g.n,-(d[1]*g.n[1]+d[2]*g.n[2]))),p=add(top,out,g.r*.60),q=add([x0+long-.13,c[1],c[2]],d,.195);if(hypot(...sub(q,p))<.12)continue;beam(b,add(p,g.n,-.05),q,.055,.085,unit(cross(unit(sub(q,p)),unit(cross(g.n,out)))),S.IRON,iron(.5,.7),{seed:seed+k});}
      }else if(C.o.arm){// Where it goes into him: a wedged iron shoe, his rock burst round it.
        const x=-W/2-(o.face||.7),c=wob(x);for(let k=0;k<8;k++){const a=k/8*TAU+.3,q=.27+.12*hash(k,seed,5),p=[x-.17-.1*hash(k,3,seed),c[1]+sin(a)*q,c[2]+cos(a)*q],m=unit([.8,sin(a)*.6,cos(a)*.6]),x2=unit(cross([.3,1,.1],m));box(b,p,x2,unit(cross(m,x2)),m,.15+.15*hash(k,1,seed),.12+.14*hash(k,2,seed),.18+.16*hash(k,4,seed),S.ROCK,[hash(k,6,seed),.55,.2,0],{chip:.34,bev:.05,seed:k+seed*3});}
        for(const a of [.5,2.2,3.9,5.5]){const d=[0,cos(a),sin(a)];beam(b,add(add(c,d,.19),X,-.35),add(add(c,d,.165),X,.42),.05,.10,d,S.WOOD,wood(.3+.1*a),{torn:.08,seed:seed+a*9|0});}
        turned(b,[x+.02,c[1],c[2]],X,[[.17,0,1],[.215,.01],[.215,.13],[.17,.15,1]],16,S.IRON,iron(.4,.75),{wob:.06,seed:seed+2});
      }else for(const [i,[x,d,u]] of (o.irons||[]).entries()){const feet=o.feet&&o.feet[i]||[];/* BANNERPLATE */// Two irons out of his rock, a hook in front that the yard lies in.
        const t=thick(x)+.03,c=wob(x);beam(b,[x,-t-.03,min(-d-.5,feet[0]?feet[0].p[2]-.3:0)],[x,-t-.03,t+.06],.085,.11,Y,S.IRON,iron(.4,.7),{seed:seed+x*5|0});const l=[];for(let j=0;j<=9;j++){const a=-PI/2+j/9*PI*.86;l.push([x,c[1]+sin(a)*(t+.03),c[2]+cos(a)*(t+.03)]);}rod(b,l,.036,7,S.IRON,iron(.45,.6));dome(b,l[9],[0,.8,.3],.05,.06,S.DARK,iron(.4,.6),7);
        beam(b,[x,-t-.95,min(-d-.4,feet[1]?feet[1].p[2]-.3:0)],[x,-t-.05,-t*.6],.06,.08,Z,S.IRON,iron(.5,.75),{seed:3});for(const [j,y] of [-t-.03,-t-.95*(d>.9?1:.9)].entries()){if(feet[j]){foot(feet[j],5,.05);continue;}/* BANNERPLATE */turned(b,[x,y,-d-.03],Z,[[.17,0,1],[.18,.02],[.17,.05,1],[.05,.06],[0,.075,1]],10,S.IRON,iron(.45,.75),{wob:.08,seed:seed+4});for(let k=0;k<4;k++){const a=k*TAU/4+.7;dome(b,[x+cos(a)*.125,y+sin(a)*.125,-d+.01],Z,.024,.02,S.DARK,iron(.4,.6),6);}}
      }
      if(o.stay){if(o.held)foot(o.held,5,.04);/* BANNERPLATE */const p=o.stay,d=unit(sub([W*.42,.1,0],p));turned(b,add(p,d,-.12),d,[[.13,0,1],[.14,.03],[.12,.06,1],[.035,.07],[.035,.18,1]],9,S.IRON,iron(.4,.75),{wob:.08,seed:5});loop(b,add(p,d,.12),d,unit(cross(d,X)),.075,.055,.017,S.DARK,iron(.4,.6),12,6);}
    });
    on(BONE.spar,()=>{const l=[];for(let i=0;i<=18;i++){const x=(i/18-.5)*(W*C.GATHER+.62);l.push([x,.012*sin(x*2.3),.014*sin(x*1.7+1)]);}rod(b,l,u=>.058*(1+.06*sin(u*33)),10,S.WOOD,wood(.35,.3));for(const s of [-1,1]){const e=(W*C.GATHER+.62)/2*s;turned(b,[e-s*.09,0,0],[s,0,0],[[.058,0,1],[.075,.008],[.075,.09],[.05,.10],[.062,.13],[.085,.18],[.078,.24],[.04,.29],[0,.30,1]],12,S.BRONZE,bronze,{wob:.02,seed:2});}
      const m=(C.NX-1)/C.SPAN;for(let k=0;k<=m;k++)for(const e of [-.02,.02])loop(b,[(k/m-.5)*W*C.GATHER+e,0,-.02],Y,Z,.072,.095,.014,S.ROPE,[.4,1,0,0],12,5);});
    // The seal over the knot: a disc of bronze as large as two hands, his sign on it; round it the knot.
    on(BONE.seal,()=>{const n0=b.P.length;turned(b,[0,0,-.02],Z,[[0,0,1],[.150,.0,1],[.158,.012],[.150,.028],[.130,.030],[.122,.018,1],[.05,.018],[.046,.034],[0,.040,1]],22,S.BRONZE,[.6,1,.30,.0],{wob:.02,seed:3});beam(b,[0,-.045,.006],[0,-.125,.006],.03,.02,Z,S.BRONZE,bronze);for(const s of [-1,1])beam(b,[s*.012,-.06,.006],[s*.075,-.005,.006],.02,.018,Z,S.BRONZE,bronze);
      for(let k=0;k<4;k++){const a=k*PI/4+.2,l=[];for(let j=0;j<=26;j++){const u=j/26*TAU;l.push([cos(a)*cos(u)*.10-sin(a)*sin(u)*.045,.165+sin(a)*cos(u)*.055+cos(a)*sin(u)*.045,-.01+.05*sin(u*2+k)]);}rod(b,l,.024,10,S.ROPE,[.4,1,0,0],{caps:false});}
      for(const s of [-1,1])rod(b,[[s*.03,.12,-.03],[s*.07,-.02,-.045],[s*.09,-.20,-.03],[s*.075,-.34,-.02]],u=>.021-.004*u,6,S.ROPE,[.45,1,0,0]);for(let i=n0;i<b.P.length;i++)b.P[i]*=1.45;});
    if(o.stay)hawser(b,BONE.count,0,46,9);
    return b;
  },{BONE});
  function pow_(a,k){return Math.pow(a,k);}
})();

// ==================== the cloth's surface ====================
const bannerCloths=(()=>{
  const f=v=>Number(v).toFixed(4),R=bannerRules;
  // Where a point of it is: the net, smooth (a cubic B-spline: the same as C.at); in the roll: worked out from the roll itself.
  const PLACE=C=>`attribute vec2 ab;uniform sampler2D net;uniform vec4 roll;uniform vec3 rC,rA,rD,rB;uniform vec4 pick[2];varying vec2 vC;varying vec3 vA,vB;varying float vR;
    const int NX=${C.NX},NY=${C.NY};
    vec3 ce(int i,int j){return texelFetch(net,ivec2(i,j),0).xyz;}
    vec3 al(int i,int j){return i<0?2.*ce(0,j)-ce(1,j):i>NX-1?2.*ce(NX-1,j)-ce(NX-2,j):ce(i,j);}
    vec3 nt(int i,int j){return j<0?2.*al(i,0)-al(i,1):j>NY-1?2.*al(i,NY-1)-al(i,NY-2):al(i,j);}
    void w4(float u,out vec4 a,out vec4 d){float v=1.-u;a=vec4(v*v*v,3.*u*u*u-6.*u*u+4.,-3.*u*u*u+3.*u*u+3.*u+1.,u*u*u)/6.;d=vec4(-v*v,3.*u*u-4.*u,-3.*u*u+2.*u+1.,u*u)/2.;}
    void spline(vec2 q,out vec3 P,out vec3 A,out vec3 B){float x=clamp((q.x/${f(C.W)}+.5)*float(NX-1),0.,float(NX-1)-1e-4),y=clamp(q.y/${f(C.DY)},0.,float(NY-1)-1e-4);int i=int(x),j=int(y);vec4 a,da,b,db;w4(x-float(i),a,da);w4(y-float(j),b,db);P=A=B=vec3(0.);
      for(int m=0;m<4;m++){vec3 p=vec3(0.),d=vec3(0.);for(int l=0;l<4;l++){vec3 c=nt(i+l-1,j+m-1);p+=c*a[l];d+=c*da[l];}P+=p*b[m];A+=d*b[m];B+=p*db[m];}A/=${f(C.DX)};B/=${f(C.DY)};}
    float rad(float s){return sqrt(${f(R.CORE*R.CORE)}+max(0.,${f(C.L)}-s)*${f(R.THICK/Math.PI)});}
    // Where a pick hangs in it, it is drawn out like a tent, and folds run up from the bite. (pick: where, how hard; less than 0: from behind.)
    float tent(vec2 q){float z=0.;for(int i=0;i<2;i++){vec4 k=pick[i];if(abs(k.z)<.01)continue;vec2 e=q-k.xy;float l=length(e),t=atan(e.x,-e.y),up=smoothstep(2.7,.3,abs(t));z+=k.z*(${f(R.TENT)}*exp(-l*8.)+.030*sin(t*9.+1.3+float(i)*2.)*exp(-l*1.5)*smoothstep(.03,.17,l)*(.22+.78*up));}return z;}
    // roll: how much hangs free, how askew, 1: open.
    void place(out vec3 P,out vec3 N){
      vC=ab;vR=0.;vec3 A,B;float S=roll.x+roll.y*ab.x,s=ab.y;
      if(roll.z>.5||s<S-.5)spline(ab,P,A,B);
      else{float r=rad(max(s,S)),g=${f(2*Math.PI/R.THICK)}*(rad(S)-r),c=cos(g),d=sin(g),b=min(1.,1.-smoothstep(0.,6.3,g));
        // (A soft old roll: lumpy, drawn in where the cord went round it; its layers have slipped a little at the ends.)
        r*=1.+b*(.035*sin(ab.x*3.1+g)+.030*sin(ab.x*7.7-g*2.+1.)-.10*(exp(-pow(ab.x*9.,2.))+exp(-pow((abs(ab.x)-${f(C.W*.36)})*9.,2.))));
        vec3 Q=rC+rA*(ab.x*.94+.02*sin(g*1.7))+(rB*c+rD*d)*r;if(s<S)Q=rC+rA*ab.x*.94+rB*rad(S)-rD*(S-s);float k=smoothstep(S-.5,S,s);
        if(k<1.){spline(ab,P,A,B);P=mix(P,Q,k);A=mix(A,rA,k);B=mix(B,rD,k);}else{P=Q;A=rA;B=-rB*d+rD*c;}vR=step(S,s)*(1.+g);}
      // Small folds where it is drawn together.
      float e=max(0.,1.-length(A)),h=min(.016,.10*sqrt(e))*(1.-step(.5,vR));N=normalize(cross(B,A));float w=sin(ab.x*21.+2.*sin(ab.y*.9+ab.x)+ab.y*.6);P+=N*h*w;A+=N*h*21.*cos(ab.x*21.+2.*sin(ab.y*.9+ab.x)+ab.y*.6);
      if(vR<.5&&abs(pick[0].z)+abs(pick[1].z)>.01){const float e=.028;P+=N*tent(ab);A+=N*(tent(ab+vec2(e,0.))-tent(ab-vec2(e,0.)))/(2.*e);B+=N*(tent(ab+vec2(0.,e))-tent(ab-vec2(0.,e)))/(2.*e);}
      vA=normalize(A);vB=normalize(B);N=normalize(cross(B,A));}`;
  // What is gone of it, and what it looks like.
  const HEAD=C=>`uniform sampler2D cutMap;uniform vec4 live[2],pick[2];varying vec2 vC;varying vec3 vA,vB;varying float vR;
    float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
    // 0: whole .. .5: the edge .. 1: gone. (live: the rips that are being torn just now.)
    float cut(vec2 q){vec2 u=vec2((q.x/${f(C.W)}+.5)*255./256.+.5/256.,q.y/${f(C.L)}*767./768.+.5/768.);float c=texture2D(cutMap,u).r;for(int i=0;i<2;i++){vec4 r=live[i];if(r.w<.5)continue;float l=max(.02,r.z-r.y),t=(q.y-r.y)/l,o=t<0.||t>1.?0.:pow(sin(3.1416*pow(t,.6)),.8),w=min(.055,.012+.05*l)*o*(.75+.5*no(q*vec2(9.,14.)));c=max(c,.5+(w-abs(q.x-r.x)-max(0.,max(-t,t-1.))*l)/.18);}return c;}
    bool gone(vec2 q){float c0=cut(q),c=c0+.10*(no(q*46.)-.5)+.05*(no(q*vec2(170.,40.))-.5);if(c<.5)return false;
      // Single threads still hang across, or down from the edge. (y: from where each comes.)
      float o=max(0.,c0-.5),y=q.y-(.35+1.5*no(q*vec2(2.,7.)))*o*o-.006*sin(q.x*90.+q.y*40.)*min(1.,o*8.);
      return !(c<.80&&fract(y*31.+2.*no(vec2(q.x,y)*3.))<.075&&no(vec2(floor(y*31.),3.+floor(q.x*3.)))>.60||c<.72&&fract(q.x*37.+1.5*no(q.yx*2.))<.09&&no(vec2(floor(q.x*37.),8.))>.6);}`;
  const BODY=C=>{const W=C.W,L=C.L,y0=4.15,s=Math.min(1,(L-3.4)/10.8);return `
    // The sign: metres to its edge, less than 0: in it.
    float bar(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r0,r1,h);}
    float un(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
    float sign_(vec2 q){q=vec2(abs(q.x),q.y-${f(y0*s)})/${f(s)};float r=length(q),d=min(abs(r-.90)-.125,r-.27);
      // (short rays between the ring and its middle)
      float a=atan(q.x,-q.y),k=1.0472;a=abs(mod(a+k*.5,k)-k*.5);d=min(d,max(abs(r-.52)-.115,r*sin(a)-.035));
      // the stone: narrow above, broad below; its arms go up round the sun
      float t=clamp((q.y-1.50)/3.9,0.,1.),b=max(q.x-mix(.20,.40,t*t*.6+t*.4),max(1.42-q.y+q.x*.5,q.y-5.35));
      float m=un(bar(q,vec2(.12,2.55),vec2(.95,2.02),.17,.13),un(bar(q,vec2(.95,2.02),vec2(1.42,1.10),.13,.10),bar(q,vec2(1.42,1.10),vec2(1.44,.28),.10,.055),.12),.12);b=un(b,m,.22);
      // its cracks: three
      b=max(b,-(abs(q.y-3.35-q.x*.55)-.028));b=max(b,-(abs(q.y-3.75-q.x*.30)-.020));b=max(b,-(abs(q.y-4.60+q.x*.42)-.030));
      // what it stands on: two steps
      b=min(b,max(q.x-.78,abs(q.y-5.62)-.13));b=min(b,max(q.x-1.18,abs(q.y-5.98)-.13));return min(d,b)*${f(s)};}
    // The border: x: metres in from the rim, y: along it: two gold lines, between them teeth like mountains.
    float teeth(float x,float y){float z=abs(fract(y/.42)-.5)*2.,d=max((x-.27)-.17*z,.265-x)*.8;d=min(d,abs(x-.215)-.016);return min(d,abs(x-.505)-.016);}
    float border(vec2 q){float d=teeth(${f(W/2)}-abs(q.x),q.y);d=q.y<${f(L-R.TAIL-.05)}&&q.y>.95?d:1.;float in_=abs(q.x)-${f(W/2-.60)};float u=max(teeth(q.y-.42,q.x+.21),in_),l=max(teeth(${f(L-R.TAIL-.12)}-q.y,q.x),in_);return min(d,min(u,l));}
    float gold_(vec2 q){return min(sign_(q),border(q));}
    float nn_y(vec3 n,bool front){return front?n.y:-n.y;}
    // Pieces of other cloth, sewn on where it was torn: middle, half as large, turn.
    float patch_(vec2 q,vec4 r,float g){vec2 p=q-r.xy;float c=cos(g),s=sin(g);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p=abs(p)-r.zw;return max(p.x,p.y);}
  `;};
  // nl: its face there, col, thru: what light comes through, rough, met.
  const PAINT=C=>{const W=C.W,L=C.L,sd=(C.o.seed|0)*3.7,a=(n,k)=>{const v=Math.sin(n*91.7+sd)*43758.5;return (v-Math.floor(v)-.5)*k;};return `
      if(gone(vC))discard;vec2 q=vC;float away=distance(vW,cameraPosition),w=away*dotAt;vec3 to=normalize(cameraPosition-vW),n=normalize(vN);bool front=dot(n,to)>0.;/* (its face: the side its sign looks to) */vec3 A=normalize(vA),B=normalize(vB);
      float near_=1.-smoothstep(.0011,.0042,w),mid=1.-smoothstep(.006,.022,w),c=cut(q),fray=smoothstep(.16,.50,c);
      vec4 g1=G(vec3(q*vec2(1.,.6),1.7+${f(sd)}),1.5,w),g2=G(vec3(q*vec2(1.,.45),5.1+${f(sd)}),.42,w),g3=G(vec3(q,9.4),.11,w),g4=G(vec3(q.yx*vec2(.25,1.),3.3),.9,w);
      // Eight pieces, sewn together; each dyed for itself.
      float pc=floor(q.y/${f(R.SEAM)}),sy=q.y-(floor(q.y/${f(R.SEAM)}+.5))*${f(R.SEAM)},seam=1.-smoothstep(.016,.028,abs(sy)),die=h1(pc*7.3+${f(sd)}),tone=clamp(.45+.55*(g1.a-.5)+.7*(g2.a-.5)+.45*(g3.a-.5)+.35*(die-.5),0.,1.);
      vec3 fresh=mix(vec3(.080,.0060,.0080),vec3(.262,.019,.015),tone),pale=mix(vec3(.135,.076,.050),vec3(.345,.232,.150),tone);
      // How much light and rain it has had: the yard's end always; what lay outside in the roll, on its back.
      float r0=sqrt(${f(R.CORE*R.CORE)}+max(0.,${f(L)}-q.y)*${f(R.THICK/Math.PI)}),ro=sqrt(${f(R.CORE*R.CORE)}+${f((L-R.HANG)*R.THICK/Math.PI)}),turn=${f(1/R.THICK)}*(ro-r0),out_=smoothstep(.55,.15,q.y);if(!front)out_=max(out_,1.-smoothstep(.90,1.12,turn+.10*(g2.a-.5)));
      // Where water came into the roll it has left the same stain in every turn, weaker the deeper.
      float ph=turn*6.2832,st=0.;for(int i=0;i<4;i++){float k=float(i),x=(h1(k*3.1+${f(sd)})-.5)*${f(W*.9)},f0=h1(k*5.7+${f(sd)})*6.28,dp=2.5+3.5*h1(k*9.1);vec2 e=vec2((q.x-x)/(.20+.30*h1(k*2.3)),(mod(ph-f0+3.1416,6.2832)-3.1416)*r0/(.16+.18*h1(k*4.9)));float m=length(e)+.7*(g2.a-.5)+.5*(g1.a-.5);st=max(st,(smoothstep(1.05,.55,m)*.55+.5*smoothstep(.16,.0,abs(m-.95)))*exp(-max(0.,turn)/dp));}
      float run_=no(vec2(q.x*7.+${f(sd)},q.y*.55))*.6+no(vec2(q.x*19.,q.y*1.3))*.4,rub=smoothstep(.46,.72,run_*.55+g1.a*.30+g2.a*.25);
      vec3 col=mix(fresh,pale,out_*.88);col=mix(col,vec3(.235,.066,.036)*(.75+.5*tone),rub*.42*(1.-out_));col*=.80+.40*g3.a;col=mix(col,col*vec3(.44,.38,.36),st*.8);col=mix(col,vec3(.036,.034,.022),smoothstep(.56,.74,g1.a*.55+g2.a*.45+out_*.10)*(.25+.60*out_));if(vR>.5&&vR<7.5){/* (moss has grown on what looked up) */float up_=max(0.,nn_y(n,front));col=mix(col,mix(vec3(.026,.034,.016),vec3(.078,.083,.036),g3.a),smoothstep(.54,.62,g2.a*.42+g1.a*.26+up_*.33+.16*(g3.a-.5)+.05*(no(q*60.)-.5)));}
      // Patches of other cloth.
      float p1=patch_(q,vec4(${f(a(1,W*.6))},${f(L*.60+a(2,1.6))},${f(.26+Math.abs(a(3,.3)))},${f(.34+Math.abs(a(4,.3)))}),${f(a(5,.5))}),p2=patch_(q,vec4(${f(a(6,W*.7))},${f(L*.80+a(7,1.2))},.21,.27),${f(a(8,.6))}),p3=patch_(q,vec4(${f(a(9,W*.75))},${f(L*.16+a(10,.6))},.19,.24),${f(a(11,.6))}),pa=min(p1,min(p2,p3)),on=smoothstep(.004,-.004,pa+.012*(g3.a-.5));
      vec3 oc=p1<p2&&p1<p3?mix(vec3(.10,.058,.030),vec3(.235,.150,.082),tone):p2<p3?mix(vec3(.045,.010,.014),vec3(.120,.026,.030),tone):mix(vec3(.060,.052,.046),vec3(.175,.150,.125),tone);col=mix(col,oc,on);
      // Gold: thread laid side by side and sewn down, on a second cloth; on the back only its stitches.
      float d=gold_(q)+.010*(g3.a-.5)+.006*(no(q*90.)-.5),gd=front?smoothstep(.004,-.004,d)*(1.-on):0.,bald=smoothstep(.54,.70,g2.a*.42+g1.a*.30+g3.a*.28+.05*c),lay=sin((q.x*.82+q.y*.57)*520.),coil=sin((q.x*.57-q.y*.82)*86.);
      vec3 gc=mix(vec3(.215,.112,.022),vec3(.76,.49,.135),clamp(.48+.6*(g2.a-.5)+.7*(g3.a-.5)+.18*lay*near_+.05*coil*mid,0.,1.));gc=mix(gc,vec3(.27,.165,.085)*(.75+.5*g3.a),bald*.75);col=mix(col,gc,gd);float line=smoothstep(.022,.006,abs(d))*(1.-on);col*=1.-(front?.52:.30)*line*mid;
      float back_=front?0.:smoothstep(.0,-.02,d)*(1.-on);col=mix(col,mix(col*.80,vec3(.21,.125,.055)*(.8+.5*g3.a),.5*smoothstep(-.2,.4,coil*mid)),back_);
      // Woven: coarse yarn, over and under, a slanting line in it.
      float wa=q.x*1080.,we=q.y*930.,tw=sin(wa)*sin(we)*.6+.4*sin((q.x+q.y)*430.);col*=1.+.30*tw*near_*(1.-.6*gd);float slub=smoothstep(.70,.80,no(vec2(q.x*9.,q.y*230.)))*mid;col*=1.+.16*slub;
      // Seams, hem, stitches.
      float rim=${f(W/2)}-abs(q.x),hem=smoothstep(.060,.050,rim)*step(.02,rim),sew=max(max(smoothstep(.0035,.0010,abs(abs(sy)-.020)),smoothstep(.0035,.0010,abs(rim-.056))),smoothstep(.006,.002,abs(pa+.022))),dash=step(.42,fract((sew>0.&&abs(abs(sy)-.020)<.004?q.x:q.y)*34.));col=mix(col,vec3(.34,.26,.17),sew*dash*mid*.75);col*=1.-.38*mid*max(smoothstep(.012,.0,abs(abs(sy)-.030)),smoothstep(.012,.0,abs(pa)));
      // Its torn edges: threads that have lost their dye.
      float th=.5+.5*sin(q.x*520.+3.*g3.a)*sin(q.y*470.);col=mix(col,mix(col*.45,vec3(.33,.205,.145),th*mix(.45,1.,near_)*.8),fray*.85);
      col*=mix(1.,.62,smoothstep(${f(L*.72)},${f(L)},q.y+1.2*(g1.a-.5))*.7);
      // Its face: yarn, creases, folds that run up from a pick that hangs in it.
      float crease=0.;{float y=q.y+.05*g4.a;crease=(1.-smoothstep(.0,.020,abs(fract(y*1.37)-.5)*.73))*.5*mid;}
      vec2 bump=vec2(cos(wa)*sin(we),sin(wa)*cos(we))*.34*near_*(1.-.5*gd)+vec2(g2.x,g2.y)*.30+vec2(g3.x,g3.y)*.34*mid+vec2(g4.y,g4.x*.2)*.55+vec2(0.,1.)*crease*.30+vec2(0.,1.)*seam*sign(sy)*.55*smoothstep(.006,.024,abs(sy))*mid;
      if(gd>.01||line>.01){float e=.004+w;bump+=vec2(gold_(q+vec2(e,0.))-gold_(q-vec2(e,0.)),gold_(q+vec2(0.,e))-gold_(q-vec2(0.,e)))/(2.*e)*line*.9*mid+vec2(.82,.57)*cos((q.x*.82+q.y*.57)*520.)*.22*near_*gd+vec2(.57,-.82)*cos((q.x*.57-q.y*.82)*86.)*.09*mid*gd;}
      for(int i=0;i<2;i++){vec4 k=pick[i];k.z=abs(k.z);if(k.z<.01)continue;vec2 e=q-k.xy;float l=length(e),t=atan(e.x,-e.y);float up=smoothstep(1.9,.2,abs(t));bump+=vec2(-e.y,e.x)/max(l,.02)*sin(t*13.+2.*sin(l*5.))*.80*k.z*exp(-l*1.1)*smoothstep(.02,.10,l)*(.35+.65*up);}
      vec3 nn=front?n:-n;vec3 nl=normalize(nn-(A*bump.x+B*bump.y)*.9);if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);
      // How much light comes through it.
      float thin=(1.-smoothstep(.0,-.02,d)*(1.-on)*.84)*(1.-.75*max(seam,hem))*(1.-.80*on)*(1.-.45*st)*step(vR,.5);thin*=.74+.75*(g2.a-.5)+.60*(g1.a-.5)+.35*(g3.a-.5)+.22*tw*near_;thin=max(0.,thin);vec3 thru=mix(vec3(.54,.050,.028),vec3(.62,.27,.13),max(max(out_*.7,fray*.6),rub*.10))*max(0.,thin);thru=mix(thru,thru.r*vec3(1.35,.62,.16),gd*(1.-.5*bald));
      float met=.50*gd*(1.-bald),rough=mix(.86,.42,gd*(1.-bald)),open_1=vR>.5?.72:mix(1.,.80,crease);`;};
  const BIG=C=>`varying vec3 vF,vW,vN;uniform sampler2D nearMap;uniform mat4 nearMat;uniform float dotAt;vec4 G(vec3 p,float s,float w){return textureLod(grainMap,p/(s*16.),max(0.,log2(w*4./s)));}`+HEAD(C)+BODY(C)+`
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12+sun*.0,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/12.;}
    void main(){${PAINT(C)}
      float lit_=dot(nn,sun),k=lit_>0.?sunny(nn):0.,k2=lit_<0.?sunny(-nn):0.;vec3 cc=col*giantLight(vW,nl,open_1,k)*mix(1.,1.12,smoothstep(.3,.0,night)),r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),4.),sp=max(0.,dot(r,sun));
      cc+=met*vec3(1.,.70,.34)*(skyCol*.22*smoothstep(-.35,.6,r.y)+sunCol*k*.30*pow(sp,14.))+col*fz*skyCol*.35;
      cc+=thru*giantLight(vW,-nl,1.,k2)*(.34+.5*pow(max(0.,dot(-to,sun)),6.));gl_FragColor=vec4(show(air(cc,vW)),1.);}`;
  const ROOM=C=>`varying vec3 vF,vW,vN;uniform float dotAt;vec4 G(vec3 p,float s,float w){return textureLod(grainMap,p/(s*16.),max(0.,log2(w*4./s)));}`+HEAD(C)+BODY(C)+`
    void main(){${PAINT(C)}
      float day=sunlit(vW,nn),d2=sunlit(vW,-nn);vec3 cc=shine(vW,nl,to,col*.78,rough,met,open_1,day);cc+=col*pow(1.-max(0.,dot(nl,to)),4.)*dome(reflect(-to,nl),1.)*.35;
      float slant=mix(.50,1.,smoothstep(.10,.80,abs(dot(nl,to))));/* (seen aslant one looks through more of it) */cc+=thru*slant*(SUNLIGHT*pow(max(0.,dot(-nl,sunAt)),1.4)*d2*(.062+.17*pow(max(0.,dot(-to,sunAt)),6.))+ambient(-nl)*.10);gl_FragColor=vec4(develop(air(cc,vW)),1.);}`;
  return {PLACE,HEAD,BIG,ROOM};
})();

// ==================== one of them, in each picture ====================
// b: {C: bannerCloth, wear: bannerWear, form: bannerForm's o, base: Matrix4: its own metres -> his part's (or the room's)}.
function bannerLook(scene,level,b){
  const C=b.C,R=bannerRules,{min,max,abs,sin,cos,hypot,exp,round,PI}=Math,V3=THREE.Vector3,V4=THREE.Vector4,M4=THREE.Matrix4,{BONE}=bannerForm,K=oldKit;
  // ---------- timber, iron, bronze, the stay ----------
  // (One kit for all of them: its grain is made once.)
  const kit=bannerLook.kit=bannerLook.kit||K.skin({bones:BONE.count,ropes:1,thick:.026,name:'war banner: yard'}),own=kit.uniforms(),M=own.bones.value,hung=kit.hang(scene,level,kit.geometry(bannerForm(C,b.form)),own);if(!b.form.stay)own.rw.value[0].w=-1;
  // ---------- the cord: one piece round yard and roll, three times; cut, its two halves hang from the yard ----------
  const N=46,HANGS=20/* of its places: so much hangs on when it is cut */,SIDES=6,cords=[0,1].map(()=>({p:Array.from({length:N},()=>[0,0,0]),q:Array.from({length:N},()=>[0,0,0]),rest:[]})),cg=(()=>{const P=[],Nn=[],Q=[],T=[],B=[],I=[];for(let c=0;c<2;c++)for(let i=0;i<N;i++)for(let j=0;j<=SIDES;j++){P.push(0,0,0);Nn.push(0,0,1);Q.push(j/SIDES*2*PI*.03,i*.14,.6,K.S.ROPE);T.push(.4,1,0,0);B.push(BONE.rock,0);if(i&&j<SIDES){const a=(c*N+i-1)*(SIDES+1)+j,d=a+SIDES+1;I.push(a,a+1,d,d,a+1,d+1);}}return kit.geometry({P,N:Nn,Q,T,K:B,I});})(),cord=kit.hang(scene,level,cg,own);cg.attributes.position.setUsage(THREE.DynamicDrawUsage);cg.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  let whole=1,flies=0,seal={p:[0,0,0],v:[0,0,0],a:0,w:0,on:true};
  // Where it lies while all is tied: half c, u: 0 at the yard's end .. 1 at the knot.
  // (belt: once round yard and roll, drawn tight: 64 places [y, z], from over the yard on, first down before the roll.)
  const belt=[];
  function tight(){const F=C.frame(),r=R.radius(C.s,C.L)*1.05+.02,t=.175,A=[C.yard(0),0,t],B=[F.c[1],F.c[2],r],l=[];for(let i=0;i<=72;i++){const g=i/72*2*PI,y=cos(g),z=sin(g),q=A[0]*y+A[1]*z+A[2]>B[0]*y+B[1]*z+B[2]?A:B;l.push([q[0]+q[2]*y,q[1]+q[2]*z]);}
    const s_=[0];for(let i=1;i<l.length;i++)s_.push(s_[i-1]+hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const all=s_[72];for(let i=0,k=0;i<64;i++){const d=i/64*all;while(k<71&&s_[k+1]<d)k++;const f=(d-s_[k])/((s_[k+1]-s_[k])||1);belt[i]=[l[k][0]+(l[k+1][0]-l[k][0])*f,l[k][1]+(l[k+1][1]-l[k][1])*f];}}
  function tied(c,i,q){const s=c?1:-1,x0=C.W*.47,x1=C.W*.36,u=i/(N-1),ring=(x,g)=>{const f=((g%1)+1)%1*64,k=f|0,a=belt[k],b=belt[(k+1)%64],e=f-k;return [x,a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e];};
    let p;if(u<.42){const e=u/.42;p=ring(x0*s+(x1-x0)*s*e,e*1.42);}else if(u<.62){const e=(u-.42)/.2,a=ring(x1*s,.42),z=ring(.06*s,.42);p=[a[0]+(z[0]-a[0])*e,a[1]+(z[1]-a[1])*e-.05*sin(e*PI),a[2]+(z[2]-a[2])*e];}else{const e=(u-.62)/.38;p=ring(.06*s,.42+e*s*.97);}
    q[0]=p[0];q[1]=p[1];q[2]=p[2];}
  function laid(){tight();cords.forEach((c,k)=>{for(let i=0;i<N;i++){tied(k,i,c.p[i]);c.q[i]=c.p[i].slice();}});cords.forEach(c=>{c.rest=c.p.map((p,i)=>i?hypot(p[0]-c.p[i-1][0],p[1]-c.p[i-1][1],p[2]-c.p[i-1][2]):0);});}
  function cutNow(){flies=1e-6;cords.forEach((c,k)=>{const s=k?1:-1;for(let i=0;i<N;i++){const u=i/(N-1),v=u*u*5;/* (it was drawn tight: it springs away) */c.q[i]=[c.p[i][0]-s*(.012+.02*sin(i*1.3))*v,c.p[i][1]-.012*v*sin(i*.9+k),c.p[i][2]-.030*v*(1+.4*sin(i*2.1))];}});const F=C.knot();seal={p:F,v:[.6,1.2,3.4],a:0,w:9,on:true,fly:true};}
  function whip(dt,pull){const h=min(.02,dt),n=max(1,Math.ceil(dt/.0125));for(let m=0;m<n;m++){const e=dt/n;cords.forEach((c,k)=>{const s=k?1:-1;for(let i=2;i<=HANGS;i++){const p=c.p[i],q=c.q[i];for(let j=0;j<3;j++){const v=(p[j]-q[j])*(1-1.1*e);q[j]=p[j];p[j]+=v+((j===1?-R.G:0)+(pull?pull[j]*.8:0))*e*e;}
        // (Beside the cloth, not through it: it hangs at its rim.)
        const x=C.W*.5+.03;if(p[1]<-.4&&abs(p[2])<.35&&p[0]*s<x)p[0]+=s*min(.02,x-p[0]*s);if(p[1]>-.25&&hypot(p[1],p[2])<.17){const l=hypot(p[1],p[2])||1;p[1]*=.17/l;p[2]*=.17/l;}}
      let far=0;for(let i=1;i<=HANGS;i++){far+=c.rest[i];const a=c.p[0],b=c.p[i],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=hypot(x,y,z);if(d>far){const g=far/d;b[0]=a[0]+x*g;b[1]=a[1]+y*g;b[2]=a[2]+z*g;}}
      for(let r=0;r<6;r++)for(let i=1;i<=HANGS;i++){const a=c.p[i-1],b=c.p[i],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=hypot(x,y,z)||1e-6;if(d<=c.rest[i])continue;const w=i<=2?1:.5,g=(d-c.rest[i])/d;b[0]-=x*g*w;b[1]-=y*g*w;b[2]-=z*g*w;if(i>2){a[0]+=x*g*.5;a[1]+=y*g*.5;a[2]+=z*g*.5;}}});}}
  const bx=new V3(),by=new V3(),bt=new V3();
  function tube(){const P=cg.attributes.position,Q=cg.attributes.normal;cords.forEach((c,k)=>{bx.set(1,.2,.1);for(let i=0;i<N;i++){const a=c.p[max(0,i-1)],d=c.p[min(N-1,i+1)];bt.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]).normalize();bx.addScaledVector(bt,-bx.dot(bt)).normalize();by.crossVectors(bt,bx);const r=(flies?i<=HANGS:i/(N-1)<whole||whole>=1)?.030*(i>HANGS-2&&flies?.6:1):0;for(let j=0;j<=SIDES;j++){const g=j/SIDES*2*PI,x=bx.x*cos(g)+by.x*sin(g),y=bx.y*cos(g)+by.y*sin(g),z=bx.z*cos(g)+by.z*sin(g),n=(k*N+i)*(SIDES+1)+j;Q.setXYZ(n,x,y,z);P.setXYZ(n,c.p[i][0]+x*r,c.p[i][1]+y*r,c.p[i][2]+z*r);}}});P.needsUpdate=Q.needsUpdate=true;}
  // ---------- the cloth ----------
  const NA=112,NB=round(C.L/.052),geo=(()=>{const g=new THREE.BufferGeometry(),ab=[],I=[];for(let j=0;j<=NB;j++)for(let i=0;i<=NA;i++){ab.push((i/NA-.5)*C.W,j/NB*C.L);if(i&&j){const a=(j-1)*(NA+1)+i-1;I.push(a,a+NA+1,a+1,a+1,a+NA+1,a+NA+2);}}g.setAttribute('ab',new THREE.Float32BufferAttribute(ab,2));g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(ab.length/2*3),3));g.setIndex(I);return g;})();
  const D=new Float32Array(C.NX*C.NY*4),net=new THREE.DataTexture(D,C.NX,C.NY,THREE.RGBAFormat,THREE.FloatType);net.minFilter=net.magFilter=THREE.NearestFilter;net.needsUpdate=true;
  const wear=new THREE.DataTexture(b.wear.D,b.wear.w,b.wear.h,THREE.RedFormat,THREE.UnsignedByteType);wear.minFilter=wear.magFilter=THREE.LinearFilter;wear.unpackAlignment=1;wear.needsUpdate=true;
  const U={net:{value:net},cutMap:{value:wear},roll:{value:new V4()},rC:{value:new V3()},rA:{value:new V3(1,0,0)},rD:{value:new V3(0,-1,0)},rB:{value:new V3(0,0,-1)},live:{value:[new V4(),new V4()]},pick:{value:[new V4(),new V4()]}},Q=bannerCloths,vert=Q.PLACE(C);
  const depth=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:vert+'void main(){vec3 P,N;place(P,N);gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}',fragmentShader:Q.HEAD(C)+'void main(){if(cut(vC)>.5)discard;gl_FragColor=vec4(1.);}'});
  let skin;
  if(level.world){const {world,cubes}=level.world,G=cubes.U;skin=world.shader({side:THREE.DoubleSide,uniforms:{...U,here:G.here,eyeW:G.eyeW,nearMap:G.nearMap,nearMat:G.nearMat,dotAt:G.dotAt},vertexShader:vert+'uniform mat4 here;varying vec3 vF,vW,vN;void main(){vec3 P,N;place(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=f.xyz;vW=(here*f).xyz;mat3 m=mat3(here)*mat3(modelMatrix);vN=m*N;vA=m*vA;vB=m*vB;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:Q.BIG(C)});skin.fragmentShader=giantCubes.eyes(skin.fragmentShader);}
  else{const sky=level.outside.sky;skin=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...sky.U,...U,grainMap:{value:kit.grain()},dotAt:level.outside.dotAt},vertexShader:vert+'varying vec3 vF,vW,vN;void main(){vec3 P,N;place(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=vW=f.xyz;mat3 m=mat3(modelMatrix);vN=m*N;vA=m*vA;vB=m*vB;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:'precision highp sampler3D;uniform sampler3D grainMap;\n'+sky.glsl.replace('SUNLIGHT=vec3(4.9,2.55,1.08)','SUNLIGHT=vec3(3.1,1.72,.82)')+Q.ROOM(C)});}
  const mesh=new THREE.Mesh(geo,skin);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.name='war banner: cloth';scene.add(mesh);let twin=null,house=null;/* (house: where the shadows' forms are kept) */
  if(level.world){twin=new THREE.Mesh(geo,depth);twin.frustumCulled=false;twin.matrixAutoUpdate=false;house=level.world.cubes.shades;house.add(twin);}else{const c=level.outside.sky.cast(mesh);c.material=depth;house=c.parent;}
  // ---------- each picture ----------
  const T=new M4(),X=new V3(),Y=new V3(),Z=new V3();laid();tube();let shown=true;
  function view(dt,A,o={}){
    shown=!!A;hung.put(A);cord.put(A);mesh.visible=shown;if(twin)twin.visible=shown;if(!A)return;
    const P=C.P,F=C.frame();for(let i=0,n=C.NX*C.NY;i<n;i++){D[i*4]=P[i*3];D[i*4+1]=P[i*3+1];D[i*4+2]=P[i*3+2];}net.needsUpdate=true;if(b.wear.changed){b.wear.changed=false;wear.needsUpdate=true;}
    U.roll.value.set(C.s,C.tilt/(C.W/2),C.st==='open'?1:0,0);U.rC.value.set(...F.c);U.rA.value.set(...F.ax);U.rD.value.set(...F.dn);U.rB.value.set(...F.bk);
    // The yard gives: round its root, or as a whole.
    if(C.o.arm)M[BONE.yard].makeTranslation(-C.W/2-.7,0,0).multiply(T.makeRotationZ(-C.dip/(C.W+.7))).multiply(T.makeTranslation(C.W/2+.7,0,0));else M[BONE.yard].makeTranslation(0,-C.dip*.6,0);M[BONE.rock].identity();
    if(b.form.stay){const g=M[BONE.yard].elements,x=C.W*.42;own.ra.value[0].set(...b.form.stay,.5);own.rb.value[0].set(g[0]*x+g[12],g[1]*x+g[13]+.14,0,0);own.rw.value[0].set(0,-.05-.5*max(0,-C.dip),.02,1);own.ce.value[0]=.5;}
    // The spar: in the roll its core, then what hangs in the cloth.
    {const e=C.st==='open'?[0,C.NX-1].map(i=>{const n=(C.SPAR*C.NX+i)*3;return [P[n],P[n+1],P[n+2]];}):C.E.map(q=>q.p);X.set(e[1][0]-e[0][0],e[1][1]-e[0][1],e[1][2]-e[0][2]).normalize();Y.set(0,1,0).addScaledVector(X,-X.y).normalize();Z.crossVectors(X,Y);const o_=C.st==='open'?.075:0;M[BONE.spar].makeBasis(X,Y,Z).multiply(T.makeRotationX(C.st==='falls'?-C.s*9:0)).setPosition((e[0][0]+e[1][0])/2+Z.x*o_,(e[0][1]+e[1][1])/2+Z.y*o_,(e[0][2]+e[1][2])/2+Z.z*o_);}
    if(C.st==='rolled'){flies=0;whole=min(1,whole+dt*1.1);laid();tube();const k=C.knot();M[BONE.seal].makeRotationX(.10+.02*sin(C.air*2)).setPosition(...k);if(whole<.98)M[BONE.seal].makeScale(1e-4,1e-4,1e-4);}
    else{if(!flies&&C.st!=='rises')cutNow();
      if(C.st==='rises'){whole=0;flies=0;tube();M[BONE.seal].makeScale(1e-4,1e-4,1e-4);}
      else{flies+=dt;whip(dt,o.pull);tube();const s=seal;s.v[1]-=R.G*dt;for(let i=0;i<3;i++)s.p[i]+=s.v[i]*dt;s.a+=s.w*dt;if(s.p[1]<-60)M[BONE.seal].makeScale(1e-4,1e-4,1e-4);else M[BONE.seal].makeRotationX(s.a).multiply(T.makeRotationZ(s.a*.3)).setPosition(...s.p);}}
    for(let i=0;i<2;i++){const r=o.live&&o.live[i],g=o.picks&&o.picks[i],p=U.pick.value[i];if(r)U.live.value[i].set(r[0],r[1],r[2],1);else U.live.value[i].w=0;if(g){p.x=g.a;p.y=g.b;p.z=g.k;}else p.z*=exp(-dt*7);}
    for(const m of [mesh,twin])if(m){m.matrix.copy(A);m.matrixWorldNeedsUpdate=true;}
  }
  return {view,mesh,U,own,triangles:geo.index.count/3,meshes:[mesh,hung.mesh,cord.mesh],
    // Taken away: its shadows, too. free(): what it holds of the card's memory: a little later, when another one is there that needs the same shaders: else they are built anew.
    gone(){const l=this.meshes;for(const q of house?house.children.slice():[])if(l.some(m=>m.geometry===q.geometry))house.remove(q);for(const m of l)scene.remove(m);},
    free(){for(const m of this.meshes){m.geometry.dispose();m.material.dispose();}depth.dispose();net.dispose();wear.dispose();}};
}
if(typeof module!=='undefined')module.exports={bannerWear,bannerForm,bannerCloths};
