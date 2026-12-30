'use strict';
// HOW THE SIEGE LADDERS LOOK (siege-ladders.js). ladderForm(L, hook): poles, rungs, what is left of the boards, the ropes that tie them, the iron hooks that hold them to him, as triangles in the ladder's own metres; ladderForm.step(half): half of a cracked step (pure: Node-tested). ladderArt(scene, ladders, light, level): draws them all (browser only): draw(camera).
// Each point: its place, its way out, q: how far along its piece (m), round it (m) or across it, to its end (m), KIND; tell: dice, how much sky it sees, how pale, moss (less than 0: rust that ran down from a hook).
const ladderForm=(()=>{
  const {sin,cos,abs,max,min,floor,round,hypot,PI,sqrt}=Math,TAU=PI*2,KIND={WOOD:0,ROPE:1,IRON:2,LEAF:3};
  const hash=(a,b,c=0)=>{const s=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-floor(s);},unit=v=>{const l=hypot(...v)||1;return v.map(a=>a/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),mix=(a,b,t)=>a+(b-a)*t;
  function bag(){const o={P:[],N:[],Q:[],T:[],I:[]};o.v=(p,n,q,t)=>{o.P.push(...p);o.N.push(...n);o.Q.push(...q);o.T.push(...t);return o.P.length/3-1;};o.f=(a,b,c)=>o.I.push(a,b,c);return o;}
  // A round piece along places l, r(t): how thick; flat: hewn: its section is a blunt square; its ends are closed, rough where torn.
  function rod(o,l,r,{n=8,kind=0,tell:tell0=[.5,1,0,0],flat=0,torn=0}={}){
    const told=i=>typeof tell0==='function'?tell0(l[i]):tell0,tell=told(0);let x=null,far=0,last=null;const all=l.slice(1).reduce((s,p,i)=>s+hypot(...sub(p,l[i])),0);l.forEach((p,i)=>{const d=unit(sub(l[min(l.length-1,i+1)],l[max(0,i-1)])),x0=x||unit(cross(abs(d[1])>.8?[0,0,1]:[0,1,0],d));x=unit(sub(x0,d.map(v=>v*(x0[0]*d[0]+x0[1]*d[1]+x0[2]*d[2]))));const y=cross(d,x),R=typeof r==='function'?r(i/(l.length-1)):r;if(i)far+=hypot(...sub(p,l[i-1]));const c=[];
      for(let m=0;m<=n;m++){const a=m/n*TAU+PI/n,k=1+flat*(1/max(abs(cos(a)),abs(sin(a)))-1.2),e=add(x.map(v=>v*cos(a)),y,sin(a)),tell=told(i),q=torn&&(i===l.length-1)?add(add(p,e,R*k),d,torn*(hash(m%n,tell[0]*99,5)-.35)):add(p,e,R*k);c.push(o.v(q,e,[far,a*R,min(far,all-far),kind],tell));}
      if(last)for(let m=0;m<n;m++){o.f(last[m],last[m+1],c[m]);o.f(c[m],last[m+1],c[m+1]);}
      if(i===0||i===l.length-1){const s=i?1:-1,q=o.v(add(p,d,i&&torn?-torn*.2:0),d.map(v=>v*s),[far,0,0,kind],tell),w=c.map(k=>o.v(o.P.slice(k*3,k*3+3),d.map(v=>v*s),[far,R,0,kind],tell));for(let m=0;m<n;m++)s>0?o.f(w[m],w[m+1],q):o.f(w[m+1],w[m],q);}
      last=c;});}
  // A board: from b0 to b1, its middle at a (a function of b), half as wide w, its face at c, thick t; its ends are ragged.
  function board(o,b0,b1,a,w,c,t,tell,ends=[.03,.03],pale=null){
    const n=max(1,round((b1-b0)/.5)),rows=[];for(let i=0;i<=n;i++){const b=mix(b0,b1,i/n),row=[];for(let m=0;m<=4;m++){const u=m/4*2-1,e=(i===0?-ends[0]*hash(m,tell[0]*77,1):i===n?ends[1]*hash(m,tell[0]*77,2):0),y=b+e,x=a(b)+u*w+(abs(u)===1?.012*(hash(i,m,tell[0]*31)-.5):0),z=c+.006*(1-u*u)+.008*sin(b*1.3+tell[0]*20);row.push([x,y,z]);}rows.push(row);}
    const T=b=>pale?[tell[0],tell[1],pale(b),tell[3]]:tell,put=(row,nrm,dz,side)=>row.map((p,m)=>o.v([p[0],p[1],p[2]+dz],nrm,[p[1],side===undefined?(m/4*2-1)*w:w,min(p[1]-b0,b1-p[1]),KIND.WOOD],T(p[1])));
    const A=rows.map(r=>put(r,[0,0,1],0)),B=rows.map(r=>put(r,[0,0,-1],-t));for(let i=0;i<n;i++)for(let m=0;m<4;m++){o.f(A[i][m],A[i][m+1],A[i+1][m]);o.f(A[i+1][m],A[i][m+1],A[i+1][m+1]);o.f(B[i][m],B[i+1][m],B[i][m+1]);o.f(B[i+1][m],B[i+1][m+1],B[i][m+1]);}
    for(const [m,s] of [[0,-1],[4,1]]){let q=null;for(let i=0;i<=n;i++){const p=rows[i][m],x=[o.v(p,[s,0,0],[p[1],0,.1,0],T(p[1])),o.v([p[0],p[1],p[2]-t],[s,0,0],[p[1],t,.1,0],T(p[1]))];if(q){s>0?(o.f(q[0],q[1],x[0]),o.f(q[1],x[1],x[0])):(o.f(q[0],x[0],q[1]),o.f(q[1],x[0],x[1]));}q=x;}}
    for(const [i,s] of [[0,-1],[n,1]]){let q=null;for(let m=0;m<=4;m++){const p=rows[i][m],x=[o.v(p,[0,s,0],[p[0],0,0,0],T(p[1])),o.v([p[0],p[1],p[2]-t],[0,s,0],[p[0],t,0,0],T(p[1]))];if(q){s>0?(o.f(q[0],x[0],q[1]),o.f(q[1],x[0],x[1])):(o.f(q[0],q[1],x[0]),o.f(q[1],x[1],x[0]));}q=x;}}
  }
  // Rope wound round something at c, turns times, its radius r; across: the way it lies.
  function wind(o,c,r,turns,axis,seed,thick=.0105,high=.021){const x=unit(cross(abs(axis[1])>.8?[0,0,1]:[0,1,0],axis)),y=cross(axis,x),l=[],n=round(turns*9);for(let i=0;i<=n;i++){const a=i/9*TAU,k=r*(1+.05*(hash(i,seed)-.5));l.push(add(add(add(c,x,cos(a)*k),y,sin(a)*k),axis,(i/n-.5)*turns*high));}rod(o,l,thick,{n:4,kind:KIND.ROPE,tell:[hash(seed,3),.8,0,0]});}
  // hook(a, b): how far behind the ladder his rock is there (m, its own metres), to drive a hook into.
  function form(L,hook=()=>.14){
    const o=bag(),R=ladderRules,s=(L.o.seed||7)*1.7,D=k=>hash(s,k,3),top=L.long+R.HORN,bend=(side,b)=>.018*sin(b*.9+side*2+s)+.010*sin(b*2.3+s*3);
    // The hooks: [side, height, how far behind it his rock is]; rust runs down from them.
    const every=max(1,round((L.long-1)/2.6)),hooks=[];for(let i=0;i<=every;i++)for(const side of [-1,1]){const b=mix(.7,L.long-.35,i/every)+.2*(hash(i,side,s)-.5),z=hook(side*R.WIDE+bend(side,b),b);if(z<=2.4)hooks.push([side,b,z,i]);}
    const rust=(side,b)=>{let k=0;for(const [m,h] of hooks)if(m===side){const d=h-b;k=max(k,d<-.12?0:d<.05?1:max(0,1-d/(.30+.45*hash(h,m,3))));}return k;};
    for(const side of [-1,1]){const l=[],n=max(6,round(L.long*4.5)),end=top-.28*D(side+5);for(let i=0;i<=n;i++){const b=mix(-.12,end,i/n);l.push([side*R.WIDE+bend(side,b),b,.07+.6*bend(side+3,b)]);}rod(o,l,t=>R.POLE*(1.06-.16*t)*(1+.05*sin(t*L.long*3.1+side)),{n:9,flat:.45,torn:side*D(9)>.3?.16:.03,tell:p=>{const k=rust(side,p[1]);return [D(side+11),1,0,k>.02?-k:.35];}});
      // An iron shoe at its foot.
      rod(o,[[side*R.WIDE+bend(side,0),-.16,.07],[side*R.WIDE+bend(side,.16),.10,.07]],R.POLE*1.12,{n:9,flat:.45,kind:KIND.IRON,tell:[D(12),.8,0,0]});}
    // What is left of the boards behind the rungs: grey, worm-eaten, their ends torn; one hangs by a single nail.
    const W=R.BOARD;L.boards.forEach(([side,b0,b1],i)=>{const h=k=>hash(b0*7,side,s+k),w=W/2-.02-.05*h(1),lean=i%3===2?.10*(h(2)-.5)*2:.03*(h(2)-.5),mid=side*(W/2+.004)-.02*side*h(3);board(o,b0,b1,b=>mid+lean*(b-b1),w,-.010-.012*h(4),.034,[h(5),.75,.12*h(6),.5],[.05+.12*h(7),.05+.14*h(8)]);});
    // Rungs: round, worn in the middle; tied with rope where they cross the poles.
    for(const q of L.steps){const b=L.rung(q.k),t=.05*(hash(q.k,s)-.5);if(!q.weak){const x=R.WIDE+.10+.05*hash(q.k,s,2),l=[-1,-.55,0,.55,1].map(u=>[u*x,b+u*t+.006*sin(q.k*3+u*4),.10+.012*(1-u*u)]);rod(o,l,u=>R.RUNG*(.88+.30*hash(q.k,s,6)-.16*(1-(2*u-1)**2)),{n:8,flat:.25,tell:[hash(q.k,s,5),1,.05,.15]});}
      for(const side of [-1,1])if(q.weak||hash(q.k,side,s)<.86)wind(o,[side*R.WIDE+bend(side,b),b+side*t,.085],.094,3.6+(q.k%2),unit([side*.55,.83,.1]),q.k*5+side+s);}
    // Hooks: from the poles back into his rock; each has a ring of rope; a chain link.
    for(const [side,b,z,i] of hooks){const a=side*R.WIDE+bend(side,b);rod(o,[[a+side*.10,b+.05,.20],[a+side*.13,b+.02,.10],[a+side*.13,b,-.02],[a+side*.13,b-.02,-z-.25]],.020,{n:6,kind:KIND.IRON,tell:[hash(i,side,2),.6,0,0]});rod(o,[[a+side*.13,b-.02,-z+.02],[a+side*.13,b-.02,-z-.05]],.062,{n:7,kind:KIND.IRON,tell:[hash(i,side,5),.5,0,0]});wind(o,[a+side*.02,b+.01,.075],.106,4.2,[0,1,0],i*7+side+s);}
    // Here and there a little green has come up along a pole.
    for(let i=0;i<round(L.long*1.2);i++){const side=hash(i,s,40)<.5?-1:1,b=L.long*hash(i,s,41)**1.4,a=side*(R.WIDE+.03);for(let k=0;k<5;k++){const g=.045+.05*hash(i,k,42),d=unit([side*(.3+hash(i,k,43)),.5*(hash(i,k,44)-.6),.7]),x=unit(cross(d,[0,1,0])),n=unit(cross(x,d)),c=[a+.05*(hash(i,k,45)-.5),b+.12*k*.5,.10+.05*hash(i,k,46)],l=[[-1,0],[1,0],[1,1],[-1,1]].map(([m,y])=>o.v(add(add(c,d,g*y),x,g*.5*m),n[1]<0?n.map(v=>-v):n,[m,y,.3,KIND.LEAF],[hash(i*5,k,s),.9,0,y]));o.f(l[0],l[1],l[2]);o.f(l[0],l[2],l[3]);}}
    return o;
  }
  // Half of a cracked step, side -1 or 1, its middle at 0: a pale rung, split. The two together are the whole step.
  form.step=side=>{const o=bag(),R=ladderRules,l=[1,.5,.03].map(u=>[side*u*(R.WIDE+.12),.012*side*(1-u),.10]);rod(o,l,u=>R.RUNG*(1-.12*u),{n:9,flat:.25,torn:.16,tell:[.3+.2*side,1,1,0]});return o;};
  return Object.assign(form,{KIND});
})();

// The look of old timber, rope and iron: ladderPaint: void ladderLook(out colour, out bump, out rough, out open), for whoever builds with the same (siege-ladders-look.js: ladderArt).
const ladderPaint=`varying vec3 wp,wn,o,ax,ay,az,ey;varying vec4 vQ,vT;uniform float clock;
      float laR(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
      float laN(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(laR(i),laR(i+vec3(1,0,0)),f.x),mix(laR(i+vec3(0,1,0)),laR(i+vec3(1,1,0)),f.x),f.y),mix(mix(laR(i+vec3(0,0,1)),laR(i+vec3(1,0,1)),f.x),mix(laR(i+vec3(0,1,1)),laR(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void ladderLook(out vec3 col,out vec3 bump,out float rough,out float ao){
        int k=int(vQ.w+.5);float id=vT.x,far=length(ey),fine=1.-smoothstep(3.,13.,far),s=vQ.x+id*17.,r=vQ.y;ao=vT.y;rough=.85;bump=vec3(0.);
        if(k==3){float x=abs(vQ.x),y=vQ.y,w=pow(max(0.,sin(3.1416*pow(y,.56))),.8);if(x>w)discard;col=mix(vec3(.012,.024,.007),vec3(.050,.068,.018),fract(id*7.3)*.7+.3*y);rough=.6;return;}
        if(k==1){float t=sin((s*62.+r*70.)),g=laN(vec3(s*90.,r*120.,id*9.));col=mix(vec3(.020,.014,.008),vec3(.115,.084,.047),(.5+.5*t)*.6+.4*g);col*=.45+.7*laN(vec3(s*7.,r*9.,id*5.));bump=ay*cos(s*62.+r*70.)*.5;rough=.95;return;}
        if(k==2){float a=laN(vec3(o*13.)+id*7.),b=laN(o*43.);col=mix(vec3(.030,.031,.034),vec3(.085,.085,.088),b);col=mix(col,mix(vec3(.045,.018,.008),vec3(.130,.055,.022),b),smoothstep(.32,.62,a)*.9);bump=vec3(a-.5,b-.5,0.)*.7;rough=.7;return;}
        // Timber that has hung in the weather for ages: silver grey, brown where it was sheltered, black where it is wet; each piece from another tree: its own colour, its own threads.
        float own1=fract(id*7.31),own2=fract(id*13.7),own3=fract(id*23.9),tight=mix(80.,190.,own1),wob=.030*laN(vec3(s*2.3,r*5.,id*3.))+.010*laN(vec3(s*9.,r*14.,id*5.)),t1=laN(vec3(s*2.6,(r+wob)*tight,id*31.)),t2=laN(vec3(s*7.,(r+wob)*tight*2.7,id*17.)),big=laN(vec3(s*1.4,r*9.,id*11.)),dirt=laN(vec3(s*5.1,r*17.,id*13.)),band=laN(vec3(s*.9,r*22.,id*19.)),mid=1.-smoothstep(1.1,3.6,far),hair=1.-smoothstep(.7,2.6,far),t3=mix(.5,laN(vec3(s*21.,(r+wob)*520.,id*7.)),hair),t4=mix(.5,laN(o*120.),hair),
          deep=.35+.65*band,th=.5+((mix(.5,t1,.30+.70*fine)-.5)*.62+(mix(.5,t2,mid)-.5)*.46+(t3-.5)*.30)*deep;th*=.78+.44*t4;
        vec3 grey=mix(vec3(.030,.029,.028),vec3(.142,.137,.127),smoothstep(.10,.90,th)),brown=mix(vec3(.017,.012,.008),vec3(.080,.060,.041),smoothstep(.10,.90,th));col=mix(grey,brown,smoothstep(.42,.74,big*.62+.42*own2));col*=mix(.55,1.30,own3)*(.50+.80*dirt);col=mix(col,vec3(dot(col,vec3(.3,.6,.1)))*vec3(.72,.76,.80),smoothstep(.55,.80,laN(vec3(s*2.1+9.,r*4.,id*2.)))*.55);
        // Splits run with the threads, long and thin; a knot now and then, the threads dark round it.
        float thin=smoothstep(.045+far*.012,.0,abs(laN(vec3(s*2.6+7.,(r+wob)*70.,id*29.))-.5))*smoothstep(.54,.70,laN(vec3(s*4.1,r*17.,id*37.)))*(1.-smoothstep(1.1,3.6,far));
        float line=abs(laN(vec3(s*.55,(r+wob)*13.,id*41.))-.5),split=smoothstep(.020+far*.0015,.0,line)*smoothstep(.46,.60,laN(vec3(s*.8+4.,r*3.,id*23.)));
        vec2 kn=vec2(s/.9,r/.10);vec2 ki=floor(kn);float kd=length((kn-ki-.5)*vec2(5.,1.9))+.25*t1,knot=step(laR(vec3(ki,id*50.)),.10)*(1.-smoothstep(.55,1.0,kd));col=mix(col,vec3(.012,.007,.004)*(.6+.9*fract(kd*2.4)),knot*.8);
        // Pale: dry and rotten through, no grey on it any more; it shows its threads, long splits, and where it will break.
        float pale=vT.z,high=th*.007;if(pale>.3){vec3 dry=mix(vec3(.135,.102,.060),vec3(.335,.272,.180),smoothstep(.10,.90,th));dry*=.72+.5*dirt;float l2=abs(laN(vec3(s*.7+9.,(r+wob*1.6)*12.,id*3.))-.5),cr=smoothstep(.024,.0,l2)*smoothstep(.36,.50,laN(vec3(s*1.1,r*3.,id*7.)));dry*=1.-.85*cr;dry=mix(dry,vec3(.050,.030,.015),smoothstep(.055,.0,vQ.z+.03*(t1-.5))*.8);col=mix(col,dry,pale);high-=cr*.010;split*=1.-.5*pale;}
        split=max(split,thin*.75);col*=1.-.88*split;high-=split*.016;high-=knot*.004*kd;
        float m=smoothstep(.60,.76,laN(o*5.+id)*.5+laN(o*19.)*.3+.24*max(wn.y,0.)+max(vT.w,0.)*.26)*(1.-pale);col=mix(col,mix(vec3(.007,.013,.004),vec3(.036,.046,.013),laN(o*60.)),m*.9);
        // Rust has run down from the iron.
        float ru=clamp(-vT.w,0.,1.);if(ru>0.){float run=laN(vec3(s*1.3,r*34.,id*8.)),a=smoothstep(.38,1.05,ru*(.35+1.1*run));col=mix(col,mix(vec3(.022,.009,.004),vec3(.092,.036,.014),laN(o*37.)*.6+.4*th),a*.72);}
        col*=1.-.45*smoothstep(.05,.0,vQ.z)*(1.-pale);ao*=1.-.4*split;
        // How its threads stand: from the height, as the screen sees it.
        vec3 dx=dFdx(wp),dy=dFdy(wp),nn=normalize(wn),r1=cross(dy,nn),r2=cross(nn,dx);float det=dot(dx,r1);vec3 g=(dFdx(high)*r1+dFdy(high)*r2)/(abs(det)<1e-9?1e-9:det);bump=-clamp(g,-1.6,1.6)*fine;
      }`;
function ladderArt(scene,ladders,light,level){
  const T=THREE,M4=T.Matrix4,V=T.Vector3,W=level.world&&level.world.world&&level.body?level.world:null,sky=!W&&level.outside&&level.outside.sky||null;
  const buffer=F=>{const g=new T.BufferGeometry();for(const [k,l,n] of [['position',F.P,3],['normal',F.N,3],['q',F.Q,4],['tell',F.T,4]])g.setAttribute(k,new T.Float32BufferAttribute(l,n));g.setIndex(F.I);return g;};
  const vert=`attribute vec4 q,tell;uniform float clock;varying vec3 wp,wn,o,ax,ay,az,ey;varying vec4 vQ,vT;void main(){vec3 p=position;if(q.w>2.5){float a=clock*1.7+p.y*2.3+tell.x*7.;p.x+=.012*sin(a)*tell.w;p.z+=.014*cos(a*.8)*tell.w;}
      #ifdef USE_INSTANCING
        mat4 M=modelMatrix*instanceMatrix;
      #else
        mat4 M=modelMatrix;
      #endif
      o=position;vQ=q;vT=tell;vec4 v=M*vec4(p,1.);wp=v.xyz;ey=cameraPosition-wp;mat3 m=mat3(M);wn=m*normal;ax=m[0];ay=normalize(m*vec3(normal.z,0.,-normal.x)+m*vec3(0.,normal.z,0.)*.001+1e-5);az=m[2];gl_Position=projectionMatrix*viewMatrix*v;}`;
  let mat;if(W){
    const {world,cubes}=W,U=cubes.U;mat=world.shader({side:T.DoubleSide,uniforms:{here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat,time:world.U.time,clock:light.time},vertexShader:vert,fragmentShader:ladderPaint+`uniform sampler2D nearMap;uniform mat4 nearMat,here;
      float woodSun(vec3 f,vec3 w,vec3 nf,vec3 nw){float s=shadowed(w+nw*4.+sun*5.,3.);if(s<.01)return s;vec3 q=(nearMat*vec4(f+nf*.05,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.2/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0005,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
      void main(){vec3 col,bump;float rough,ao;ladderLook(col,bump,rough,ao);vec3 n=normalize(wn),e=normalize(ey);if(dot(n,e)<0.)n=-n;vec3 N=normalize(n+(bump-n*dot(bump,n))*.8);mat3 H=mat3(here);vec3 w=(here*vec4(wp,1.)).xyz,nw=normalize(H*n),Nw=normalize(H*N);float k=woodSun(wp,w,n,nw);gl_FragColor=vec4(show(air(col*1.15*giantLight(w,Nw,ao*1.1,k),w)),1.);}`});mat.fragmentShader=giantCubes.eyes(mat.fragmentShader);
  }else mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.U,clock:light.time},vertexShader:vert,fragmentShader:light.glsl+ladderPaint+`void main(){vec3 col,bump;float rough,ao;ladderLook(col,bump,rough,ao);col=mix(vec3(dot(col,vec3(.30,.55,.15))),col,.62)*vec3(.60,.62,.66);rough=max(rough,.93);/* (the rooms' evening sun is warm and strong: so it is as grey there as on him) */vec3 n=normalize(wn),v=normalize(ey);if(dot(n,v)<0.)n=-n;n=normalize(n+(bump-n*dot(bump,n))*.8);gl_FragColor=vec4(lit(wp,n,v,col,rough,ao),1.);}`});
  mat.side=T.DoubleSide;mat.name='siege ladder';
  const shades=W&&W.cubes.shades,plain=shades&&new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`void main(){vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*p;}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
  const put=e=>{e.frustumCulled=false;e.matrixAutoUpdate=false;e.visible=false;e.name='siege ladder';scene.add(e);if(sky)e.isInstancedMesh?sky.many&&sky.many(e):sky.cast(e);if(shades){const s=e.isInstancedMesh?new T.InstancedMesh(e.geometry,plain,e.instanceMatrix.count):new T.Mesh(e.geometry,plain);if(e.isInstancedMesh)s.instanceMatrix=e.instanceMatrix;s.frustumCulled=false;s.matrixAutoUpdate=false;s.visible=false;shades.add(s);e.shade=s;}return e;};
  // The hooks reach to where his rock is, as far as that can be told now.
  const reach=L=>(a,b)=>{const H=L.H,F=H.still?(level.stone||H.F):null;if(!F)return .16;for(let c=.0;c<2.5;c+=.05)if(F(...L.world([a,b,-c]))<.02)return c;return 9;};
  const whole=ladders.map(L=>put(new T.Mesh(buffer(ladderForm(L,reach(L))),mat))),N=Math.max(1,ladders.reduce((n,L)=>n+L.steps.filter(q=>q.weak).length,0)),halves=[-1,1].map(s=>put(new T.InstancedMesh(buffer(ladderForm.step(s)),mat,N+4)));for(const h of halves)h.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const base=ladders.map(L=>new M4().makeBasis(new V(...L.A),new V(...L.B),new V(...L.O)).scale(new V(L.size,L.size,L.size)).setPosition(...L.at)),fr=new M4(),m=new M4(),r=new M4(),e=new T.Euler();
  function draw(){
    const count=[0,0],set=(side,a)=>{const h=halves[side<0?0:1],i=count[side<0?0:1]++;if(i<h.instanceMatrix.count)h.setMatrixAt(i,a);};
    ladders.forEach((L,i)=>{const on=L.H.on(),w=whole[i];w.visible=on;if(w.shade)w.shade.visible=on;if(!on)return;fr.fromArray(L.H.fro).multiply(base[i]);w.matrix.copy(fr);w.matrixWorldNeedsUpdate=true;if(w.shade){w.shade.matrix.copy(fr);w.shade.matrixWorldNeedsUpdate=true;}
      for(const q of L.steps)if(q.weak&&q.st!=='gone'){const k=q.st==='creaks'?Math.min(1,q.t/ladderRules.WARN):0,t=light.time.value;for(const s of [-1,1]){e.set(0,0,s*k*.10+k*.025*Math.sin(t*61+s));r.makeRotationFromEuler(e).setPosition(0,L.rung(q.k)-.05*k,.02*k);set(s,m.multiplyMatrices(fr,r));}}
      for(const b of L.bits){e.set(b.pitch,0,b.roll);r.makeRotationFromEuler(e).setPosition(b.a-b.s*.3,b.b,b.c);set(b.s,m.multiplyMatrices(fr,r));}});
    halves.forEach((h,i)=>{h.count=Math.min(count[i],h.instanceMatrix.count);h.visible=h.count>0;h.instanceMatrix.needsUpdate=true;if(h.shade){h.shade.count=h.count;h.shade.visible=h.visible;}});
  }
  return {draw,mat,whole,halves,tris:whole.reduce((n,w)=>n+w.geometry.index.count/3,0)};
}
if(typeof module!=='undefined')module.exports={ladderForm,ladderPaint};
