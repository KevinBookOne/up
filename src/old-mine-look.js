'use strict';
// HOW THE OLD MINE LOOKS AND MOVES (old-mine.js). mineForm(seed): its iron as triangles, 1.4 m across, in its own metres (x aside, y up, z out of the wall), each point with the bone it hangs on; mineLife(M): its springs: shutters, horns, the wheel round its lamp, the pawl, the chain, how it trembles on its claws (both pure: Node-tested); mineArt(scene, light, level): add(M), remove(M): draws them, and what has grown over them, and the rust that ran down his rock (browser only).
// Bones: 0 its foot and claws, 1 the shell, 2 3 the shutters, 4 the wheel, 5 the pawl, 6 .. 13 the horns, 14 .. 20 the chain's links.
// Each point: its place, its way out, q: two numbers of its own, how worn, KIND; tell: dice, how much sky it sees, moss, how far it sways.
const MINE_KIND={SHELL:0,IRON:1,BRONZE:2,LEAD:3,GLASS:4,SCAB:5,LEAF:6,ROOT:7,DARK:8,SPARE:9};
const mineTools=(()=>{
  const {sin,cos,abs,max,min,floor,hypot,PI,sqrt}=Math;
  const hash=(a,b,c=0)=>{const s=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-floor(s);},ease=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  function noise(x,y,s=0){const i=floor(x),j=floor(y),u=ease(0,1,x-i),v=ease(0,1,y-j);return (hash(i,j,s)*(1-u)+hash(i+1,j,s)*u)*(1-v)+(hash(i,j+1,s)*(1-u)+hash(i+1,j+1,s)*u)*v;}
  const unit=v=>{const l=hypot(...v)||1;return v.map(a=>a/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),mix=(a,b,k)=>a+(b-a)*k;
  // A frame: its middle, its three ways; z along `way`.
  function frame(o,way,up=[0,0,1]){const z=unit(way);let x=cross(up,z);if(hypot(...x)<.05)x=cross([0,1,0],z);x=unit(x);return {o,x,y:cross(z,x),z};}
  const at=(f,[a,b,c])=>[0,1,2].map(i=>f.o[i]+f.x[i]*a+f.y[i]*b+f.z[i]*c),way=(f,[a,b,c])=>[0,1,2].map(i=>f.x[i]*a+f.y[i]*b+f.z[i]*c),PLAIN={o:[0,0,0],x:[1,0,0],y:[0,1,0],z:[0,0,1]};
  function mesh(){
    const o={P:[],N:[],Q:[],T:[],B:[],I:[]};
    const v=(p,n,q,t,b=0)=>{o.P.push(...p);o.N.push(...n);o.Q.push(...q);o.T.push(...t);o.B.push(b);return o.P.length/3-1;},tri=(a,b,c)=>o.I.push(a,b,c);
    // Turned about z: pieces: each a smooth line [[r, z, how worn, how open]..]; where two pieces meet is an edge. bump(angle, r, z): how far out the skin stands there.
    function lathe(f,pieces,n,{kind,bone=0,bump=null,dice=.5,moss=0,from=0,to=2*PI,open=1}){
      for(const l of pieces){const m=l.length,N2=[];for(let j=0;j<m;j++){let x=0,y=0;for(const [a,b] of [[j-1,j],[j,j+1]])if(a>=0&&b<m){const dr=l[b][0]-l[a][0],dz=l[b][1]-l[a][1],k=hypot(dr,dz)||1;x+=dz/k;y-=dr/k;}const k=hypot(x,y)||1;N2.push([x/k,y/k]);}
        const row=[];for(let i=0;i<=n;i++){const g=from+(to-from)*i/n,c=cos(g),s=sin(g),r=[];for(let j=0;j<m;j++){const [R,z,w=0,ao=1]=l[j],[nr,nz]=N2[j];let h=0,dg=0,dl=0;if(bump){h=bump(g,R,z);const e=.012;dg=(bump(g+e/max(.05,R),R,z)-h)/e;dl=(bump(g,R-nz*e,z+nr*e)-h)/e;}
            const p=[(R+nr*h)*c,(R+nr*h)*s,z+nz*h],q=unit([nr*c+s*dg+nz*dl*c,nr*s-c*dg+nz*dl*s,nz-nr*dl]);r.push(v(at(f,p),way(f,q),[g,z,w,kind],[dice,ao*open,moss,0],bone));}row.push(r);}
        for(let i=1;i<=n;i++)for(let j=1;j<m;j++){const a=row[i-1][j-1],b=row[i][j-1],c=row[i-1][j],d=row[i][j];tri(a,b,d);tri(a,d,c);}}
    }
    // Along points, its cut an egg of a x b (functions of 0..1 along it); flat: its cut has corners. side: which way `a` goes.
    function pipe(pts,a,b,{kind,bone=0,n=8,dice=.5,ao=1,moss=0,wear=0,side=[0,0,1],flat=false,cap=true,sway=0}){
      const m=pts.length;let S=unit(side);const rows=[],T=pts.map((p,i)=>unit(sub(pts[min(m-1,i+1)],pts[max(0,i-1)])));
      const ring=(p,t,ka,kb)=>{S=unit(sub(S,t.map(q=>q*(S[0]*t[0]+S[1]*t[1]+S[2]*t[2]))));const U=cross(t,S),r=[];const put=(g,ng)=>{const c=cos(g),s=sin(g),k=flat?1/max(abs(c),abs(s)):1,nc=cos(ng),ns=sin(ng);return v([0,1,2].map(i=>p[i]+S[i]*ka*c*k+U[i]*kb*s*k),unit([0,1,2].map(i=>S[i]*nc/(flat?1:max(ka,1e-4))*(flat?1:kb)+U[i]*ns)),[g/2/PI,0,wear,kind],[dice,ao,moss,0],bone);};
        // (Flat: each side has its own corners.)
        if(flat)for(let k=0;k<4;k++){const g=k*PI/2;r.push(put(g-PI/4,g),put(g+PI/4,g));}else for(let i=0;i<=n;i++){const g=i/n*2*PI;r.push(put(g,g));}return r;};
      pts.forEach((p,i)=>{const t=i/(m-1),r=ring(p,T[i],a(t),b(t));for(const k of r){o.Q[k*4+1]=t;o.T[k*4+3]=sway*t;}rows.push(r);});
      for(let i=1;i<m;i++){const l=rows[i-1].length,step=flat?2:1;for(let k=0;k+1<l;k+=step){const e=rows[i-1][k],f=rows[i-1][k+1],g=rows[i][k],h=rows[i][k+1];tri(e,f,h);tri(e,h,g);}}
      if(cap)for(const [i,s] of [[0,-1],[m-1,1]]){const c=v(pts[i],T[i].map(q=>q*s),[0,i?1:0,wear,kind],[dice,ao,moss,sway*(i?1:0)],bone),r=rows[i];for(let k=0;k+1<r.length;k++)s>0?tri(c,r[k],r[k+1]):tri(c,r[k+1],r[k]);}
    }
    // A head of a bolt: six sides, its top a little round.
    function bolt(p,n,r,h,{kind=MINE_KIND.IRON,bone=0,dice=.5,ao=1,turn=0,wear=.4}={}){
      const f=frame(p,n),K=6;const top=v(at(f,[0,0,h]),f.z,[0,0,wear,kind],[dice,ao,0,0],bone);for(let k=0;k<K;k++){const g=turn+k/K*2*PI,e=turn+(k+1)/K*2*PI,m=(g+e)/2,A=[cos(g)*r,sin(g)*r],B=[cos(e)*r,sin(e)*r],w=way(f,[cos(m),sin(m),0]),l=[[...A,0],[...B,0],[...B,h*.78],[...A,h*.78]].map((q,i)=>v(at(f,q),i>1?unit(add(w,f.z,.35)):w,[k,0,i>1?1:.1,kind],[dice,i>1?ao:ao*.45,0,0],bone));tri(l[0],l[1],l[2]);tri(l[0],l[2],l[3]);
        const a=v(at(f,[A[0]*.86,A[1]*.86,h]),f.z,[0,0,wear,kind],[dice,ao,0,0],bone),b=v(at(f,[B[0]*.86,B[1]*.86,h]),f.z,[0,0,wear,kind],[dice,ao,0,0],bone);tri(l[3],l[2],b);tri(l[3],b,a);tri(a,b,top);}
    }
    return {o,v,tri,lathe,pipe,bolt};
  }
  return {hash,ease,noise,unit,cross,sub,add,mix,frame,at,way,PLAIN,mesh};
})();
const mineForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot}=Math,{hash,ease,noise,unit,add,mix,frame,mesh,PLAIN}=mineTools,K=MINE_KIND,LEAN=.93,HORNS=8,LINKS=7,LINK=.088;
  // The shell's outline from its foot up to the plate its lamp sits in: [r, z]. top(r): how high it stands at that distance from its middle.
  const BELLY=[[.555,.00],[.590,.06],[.606,.13],[.610,.20],[.604,.238]],DOME=[[.604,.322],[.590,.375],[.556,.430],[.502,.482],[.436,.524],[.372,.550],[.338,.558]];
  function top(r){if(r>=.67)return -1;if(r>=.604)return .315;for(let i=1;i<DOME.length;i++)if(r>=DOME[i][0]){const [a,b]=DOME[i-1],[c,d]=DOME[i];return b+(d-b)*(a-r)/(a-c);}return .56;}
  const angle=i=>(i+.5)/HORNS*2*PI,horn=i=>{const g=angle(i),s=sin(LEAN),c=cos(LEAN);return {o:[cos(g)*.505,sin(g)*.505,.478],way:[cos(g)*s,sin(g)*s,c]};};
  function form(seed=3){
    const m=mesh(),D=k=>hash(seed,k,3),lost=Math.floor(D(1)*HORNS),dents=Array.from({length:5},(_,i)=>[D(i+10)*2*PI,.10+.38*D(i+20),.05+.07*D(i+30),.012+.022*D(i+40)]);
    // ---------- 0: the foot, a thick ring on his rock, and six forged claws that go into it ----------
    m.lathe(PLAIN,[[[.735,-.22,0,.3],[.735,.018,.2,.5]],[[.735,.018,.7,.6],[.722,.036,.9,.8],[.640,.040,.2,.5],[.560,.040,0,.25]]],64,{kind:K.IRON,dice:.31,bump:(g,r,z)=>-.012*noise(g*5,z*9,seed)*(r>.7?1:.3)});
    for(let i=0;i<6;i++){const g=(i+.5+.16*(D(i+50)-.5))/6*2*PI,c=cos(g),s=sin(g),b=.9+.2*D(i+60),L=[[.600,.055],[.690,.092],[.785,.106],[.872,.080],[.925,.012],[.945,-.080],[.950,-.200]].map(([r,z],k)=>{const w=(D(i*7+k+70)-.5)*.014;return [c*r*(k>3?1+.02*(b-1):1)-s*w,s*r+c*w,z];});
      // (Beaten flat, a ridge along its back; it is pinned to the foot.)
      m.pipe(L,t=>.030-.012*t,t=>mix(.056,.018,t**1.6)*b,{kind:K.IRON,n:8,dice:.2+.1*i,wear:.55,ao:.9,side:[0,0,1]});
      for(const q of [-1,1]){const f=[c*.655-s*.062*q,s*.655+c*.062*q,.060];m.pipe([add(f,[0,0,-.03]),add(f,[0,0,.062])],()=>.030,()=>.013,{kind:K.IRON,flat:true,dice:.6,wear:.4,ao:.8,side:[c,s,0]});}
      m.pipe([[c*.655-s*.095,s*.655+c*.095,.098],[c*.655+s*.095,s*.655-c*.095,.098]],()=>.015,()=>.015,{kind:K.IRON,n:7,dice:.7,wear:.6,ao:.9});}
    // ---------- 1: the shell: a belly, a thick seam with bolts, a dome with eight ribs, all cast in one war's haste ----------
    const skin=(g,r,z)=>{let h=.006*(noise(g*4,z*11,seed+1)-.5)+.004*(noise(g*13,z*30,seed+2)-.5);for(const [a,b,w,t] of dents){const e=((g-a+9*PI)%(2*PI)-PI)*r,f=(z-b)*1.1,q=(e*e+f*f)/(w*w);if(q<5)h-=t*Math.exp(-q*1.6);}return h;};
    m.lathe(PLAIN,[BELLY.map(([r,z],j)=>[r,z,.1,[.25,.45,.8,.85,.45][j]])],112,{kind:K.SHELL,bone:1,dice:.42,bump:skin});
    m.lathe(PLAIN,[[[.604,.238,0,.4],[.655,.240,.2,.6]],[[.655,.240,.6,.7],[.668,.250,.8,.85],[.668,.274,.5,.9]],[[.664,.274,.1,.35],[.664,.284,.1,.35]],[[.668,.284,.5,.9],[.668,.308,.8,1],[.656,.318,.8,1]],[[.656,.318,.4,1],[.604,.322,.1,.55]]],96,{kind:K.SHELL,bone:1,dice:.47,bump:(g,r,z)=>.004*(noise(g*9,z*20,seed+4)-.5)});
    m.lathe(PLAIN,[DOME.map(([r,z],j)=>[r,z,.12,[.55,.85,.95,1,1,.95,.6][j]])],160,{kind:K.SHELL,bone:1,dice:.42,bump:skin});
    // Eight straps of iron over the dome, between the horns, each held by three rivets: it was made in haste, and to hold.
    for(let i=0;i<HORNS;i++){const g=i/HORNS*2*PI+.02*(D(i+190)-.5),c=cos(g),s=sin(g),P=[[.612,.318],[.603,.345],[.590,.379],[.556,.434],[.502,.486],[.436,.528],[.372,.554],[.346,.560]].map(([r,z])=>[c*r,s*r,z]);m.pipe(P,()=>.0125,t=>.026-.006*t,{kind:K.IRON,bone:1,flat:true,dice:D(i+200),wear:.45,ao:.95,side:[c*.6,s*.6,.8]});
      for(const [r,z,x,y] of [[.578,.404,.72,.69],[.505,.487,.5,.86],[.410,.541,.36,.93]])m.bolt([c*(r+x*.010),s*(r+x*.010),z+y*.010],[c*x,s*x,y],.0125,.011,{bone:1,dice:D(i+210),turn:D(i+220)*6,wear:.7});}
    for(let i=0;i<16;i++){if(D(i+90)<.12)continue;const g=(i+.5)/16*2*PI;m.bolt([cos(g)*.634,sin(g)*.634,.318],[0,0,1],.021,.024,{bone:1,dice:D(i+110),turn:D(i+130)*6,ao:.95});}
    // The plate with the lamp: a rim, a trench in which the wheel turns, a socket, the glass, the guard over it.
    m.lathe(PLAIN,[[[.338,.558,.3,.5],[.338,.592,.9,1]],[[.338,.592,.8,1],[.318,.594,.8,1]],[[.318,.594,.5,.8],[.318,.560,0,.25]],[[.318,.560,0,.25],[.200,.560,0,.2]]],64,{kind:K.IRON,bone:1,dice:.55});
    m.lathe(PLAIN,[[[.206,.555,0,.3],[.206,.626,.5,.8]],[[.206,.626,.8,1],[.197,.636,1,1],[.182,.636,.8,.9]],[[.182,.636,.3,.6],[.178,.560,0,.2],[.0,.545,0,.12]]],48,{kind:K.BRONZE,bone:1,dice:.35});
    m.lathe(PLAIN,[[[.150,.590],[.149,.625],[.140,.662],[.118,.697],[.084,.722],[.044,.736],[.0,.740]].map(q=>[...q,0,1])],36,{kind:K.GLASS,bone:1,dice:.5});
    for(let i=0;i<4;i++){const g=(i+.5)/4*2*PI,c=cos(g),s=sin(g),P=[[.194,.628],[.197,.690],[.180,.738],[.140,.778],[.080,.800],[.0,.806]].map(([r,z])=>[c*r,s*r,z+(D(i+150)-.5)*.02*ease(.19,.05,r)]);m.pipe(P,()=>.0125,()=>.0125,{kind:K.BRONZE,bone:1,n:7,dice:.2*i,wear:.7,cap:false});m.bolt([c*.196,s*.196,.634],[0,0,1],.017,.012,{kind:K.BRONZE,bone:1,wear:.7});}
    m.pipe(Array.from({length:25},(_,i)=>{const g=i/24*2*PI;return [cos(g)*.168,sin(g)*.168,.754];}),()=>.010,()=>.010,{kind:K.BRONZE,bone:1,n:6,dice:.8,wear:.6,cap:false});m.bolt([0,0,.800],[0,0,1],.026,.018,{kind:K.BRONZE,bone:1,wear:.8});
    // ---------- 2, 3: the shutters: two halves of an iron lid over the glass; they swing back into the socket ----------
    // (Told as they lie when shut; their axle: x, at z .600.)
    for(const s of [1,-1]){const R=.166,n=10,k=14,g=[];for(const r of [R,R-.009])for(let i=0;i<=n;i++){const a=i/n*1.50-.012,l=[];for(let j=0;j<=k;j++){const b=(j/k*2-1)*1.36,q=[sin(b),cos(b)*sin(a)*s,cos(b)*cos(a)],d=r===R?1:-1;l.push(m.v([q[0]*r,q[1]*r,.600+q[2]*r],q.map(v=>v*d),[a,b,i===0||j===0||j===k?1:.15,r===R?K.IRON:K.DARK],[.25,.9,0,0],s>0?2:3));}g.push(l);}
      const quad=(a,b,c,d,f)=>f?(m.tri(a,b,d),m.tri(a,d,c)):(m.tri(a,d,b),m.tri(a,c,d));for(let i=0;i<n;i++)for(let j=0;j<k;j++){quad(g[i][j],g[i][j+1],g[i+1][j],g[i+1][j+1],s<0);const o=n+1+i;quad(g[o][j],g[o][j+1],g[o+1][j],g[o+1][j+1],s>0);}for(let j=0;j<k;j++)quad(g[0][j],g[0][j+1],g[n+1][j],g[n+1][j+1],s>0);}
    // ---------- 4, 5: the wheel in the trench, twenty slanting teeth, and the pawl that lets it go on by one ----------
    m.lathe(PLAIN,[[[.268,.566,0,.4],[.268,.604,.6,.9]],[[.268,.604,.7,1],[.222,.604,.7,1]],[[.222,.604,.6,.8],[.222,.566,0,.3]]],60,{kind:K.BRONZE,bone:4,dice:.66});
    for(let i=0;i<20;i++){const g=i/20*2*PI,e=g+.24,A=[cos(g)*.262,sin(g)*.262],B=[cos(g)*.302,sin(g)*.302],C=[cos(e)*.262,sin(e)*.262],z0=.572,z1=.600,up=[0,0,1],n1=unit([sin(g),-cos(g),0]),n2=unit([C[1]-B[1],B[0]-C[0],0]),q=[0,0,.9,K.BRONZE],t=[.66,.9,0,0],V=(p,z,n)=>m.v([...p,z],n,q,t,4);let a=V(A,z1,up),b=V(B,z1,up),c=V(C,z1,up);m.tri(a,b,c);for(const [p,r,n] of [[A,B,n1],[B,C,n2]]){const e0=V(p,z0,n),f0=V(r,z0,n),e1=V(p,z1,n),f1=V(r,z1,n);m.tri(e0,f0,f1);m.tri(e0,f1,e1);}}
    {const g=1.05,c=cos(g),s=sin(g),q=(r,d,z)=>[c*r-s*d,s*r+c*d,z];m.pipe([q(.330,-.105,.612),q(.322,-.055,.622),q(.310,-.012,.612),q(.300,.006,.594)],t=>.013,t=>.017-.008*t,{kind:K.IRON,bone:5,n:6,dice:.9,wear:.9,side:[0,0,1]});m.bolt(q(.330,-.105,.606),[0,0,1],.022,.030,{bone:1,wear:.7});}
    // ---------- 6 .. 13: the horns: a collar bolted to the dome, the horn that slides in it, blunt, of lead ----------
    for(let i=0;i<HORNS;i++){const h=horn(i),f=frame(h.o,h.way),b=6+i,d=D(i+170);
      m.lathe(f,[[[.098,-.045,0,.35],[.098,.012,.6,.8]],[[.098,.012,.8,.9],[.090,.020,.9,1],[.070,.022,.4,.8]],[[.070,.022,.7,.7],[.066,.052,.8,1],[.056,.054,.5,.7],[.052,.020,0,.3]]],22,{kind:K.BRONZE,bone:1,dice:d});
      for(let k=0;k<4;k++){const g=k*PI/2+.4,p=mineTools.at(f,[cos(g)*.083,sin(g)*.083,.018]);m.bolt(p,h.way,.0125,.012,{bone:1,turn:d*5});}
      // (One is gone, long ago: a stump, bent aside.)
      if(i===lost){m.pipe([[0,0,-.03],[0,0,.05],[.016,.006,.085],[.042,.012,.108]].map(p=>mineTools.at(f,p)),t=>.044-.012*t,t=>.044-.016*t,{kind:K.IRON,bone:b,n:9,dice:d,wear:.6});continue;}
      m.lathe(f,[[[.050,-.12,0,.4],[.050,.046,.1,.6]],[[.050,.046,.5,.7],[.0545,.050,.8,.9],[.0545,.072,.7,.9],[.049,.077,.5,.8]],[[.049,.077,.1,.7],[.041,.130,.1,1],[.031,.190,.15,1],[.022,.240,.3,1]],[[.022,.240,.7,1],[.012,.252,.8,1],[.0,.254,.9,1]]],14,{kind:K.LEAD,bone:b,dice:d,bump:(g,r,z)=>.003*(noise(g*3,z*40,i)-.5)});}
    // ---------- 14 .. 20: what is left of its chain: links told round their own upper end, hanging down ----------
    {const g=-PI*.5+.5*(D(5)-.5),c=cos(g),s=sin(g);m.pipe(Array.from({length:9},(_,i)=>{const a=(i/8-.5)*PI*1.1;return [c*(.668+.052*cos(a)),s*(.668+.052*cos(a)),.279+.050*sin(a)];}),()=>.013,()=>.013,{kind:K.IRON,bone:1,n:7,dice:.4,wear:.5});form.hang=[c*.716,s*.716,.279];
      for(let i=0;i<LINKS;i++){const P=[],h=LINK*.5,w=.026;for(let k=0;k<=18;k++){const a=k/18*2*PI,x=cos(a)*w,y=sin(a)*w;P.push(i%2?[x,y+(y>0?h:-h)*.78-h,0]:[0,y+(y>0?h:-h)*.78-h,x]);}m.pipe(P,()=>.0085,()=>.0085,{kind:K.IRON,bone:14+i,n:6,dice:.1*i,wear:.12,ao:.8,cap:false,side:i%2?[0,0,1]:[1,0,0]});}
      form.hangs=[...form.hang];}
    return {...m.o,lost,hang:form.hangs};
  }
  return Object.assign(form,{top,horn,HORNS,LINKS,LINK,LEAN});
})();

// ---------- its life: springs with weight, worked out in small steps, told by the rules' events ----------
// draw(dt, {tug: what he pulls at it, in its own three ways, down: the way down, in its own}) ; bones(): 21 x 16 numbers; S.lit: how bright its lamp is, 0..1.3.
function mineLife(M){
  const {sin,cos,exp,min,max,abs,PI}=Math,F=mineForm,H=F.HORNS,N=F.LINKS,T=2*PI/20;let seed=(M.o.seed||3)*97+5;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const spring=(x=0)=>({x,v:0,to:x}),S={lid:spring(),horn:Array.from({length:H},()=>spring()),wheel:spring(),pawl:spring(),tip:spring(),tap:spring(),out:spring(),lit:0,flash:0,t:0,clock:0,grow:1,due:[],links:Array.from({length:N},()=>({a:0,b:0,va:0,vb:0}))};
  const later=(s,f)=>S.due.push({t:s,f}),order=Array.from({length:H},(_,i)=>i).sort(()=>rnd()-.5),kick=(k)=>{const a=rnd()*6.283;S.tip.v+=cos(a)*k;S.tap.v+=sin(a)*k;S.out.v+=k*.6*rnd();};
  // Is it awake, does its spring run off?
  const awake=()=>S.awake;
  function on(e){
    if(e.type==='wake'&&!e.again){S.awake=true;kick(.55);later(.05,()=>{S.lid.to=1;kick(.35);});order.forEach((i,k)=>later(.13+.045*k,()=>{S.horn[i].to=1;kick(.30);}));later(.16,()=>S.flash=max(S.flash,.7));}
    else if(e.type==='wake'){S.awake=true;S.lid.to=1;for(const h of S.horn)h.to=1;kick(.4);}
    else if(e.type==='tick'){S.wheel.to+=T;S.pawl.v+=17;S.flash=1;kick(.10+.34*e.k);for(const h of S.horn)h.v+=.7+1.3*e.k;}
    else if(e.type==='fuse'){S.off=true;S.flash=1;kick(1.1);for(const h of S.horn){h.to=1.42;h.v+=5;}}
    else if(e.type==='calm'){S.awake=false;later(.15,()=>S.lid.to=0);order.forEach((i,k)=>later(.12+.07*k,()=>{S.horn[i].to=0;}));}
    else if(e.type==='struck'){S.flash=1.3;kick(2.2);}
    else if(e.type==='sits'){Object.assign(S,{awake:false,off:false,flash:0,lit:0,due:[]});for(const s of [S.lid,S.pawl,...S.horn])Object.assign(s,{x:0,v:0,to:0});if(!e.quiet)kick(1.6);}
  }
  // k: how stiff, c: how much it is held back; it strikes against its ends lo, hi and comes off them again.
  function move(s,k,c,dt,lo=-9e9,hi=9e9,back=.35){s.v+=((s.to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt;if(s.x>hi){s.x=hi;if(s.v>0)s.v*=-back;}if(s.x<lo){s.x=lo;if(s.v<0)s.v*=-back;}}
  function draw(dt,o={}){
    const n=max(1,Math.ceil(dt*400)),h=dt/n,tug=o.tug||[0,0,0],down=o.down||[0,-1,0];
    for(let i=0;i<n;i++){
      S.t+=h;S.clock+=h;for(const d of S.due)d.t-=h;const go=S.due.filter(d=>d.t<=0);if(go.length){S.due=S.due.filter(d=>d.t>0);for(const d of go)d.f();}
      if(S.off){S.wheel.to-=h*21;S.tip.v+=(rnd()-.5)*55*h*8;S.tap.v+=(rnd()-.5)*55*h*8;S.pawl.v+=(rnd()<h*32?14:0);}
      // (Its shutters spring open against a stop; shut they fall more slowly, rust in the axle.)
      if(S.lid.to>S.lid.x)move(S.lid,620,11,h,0,1,.42);else move(S.lid,60,9,h,0,1,.25);
      for(const q of S.horn){if(q.to>=q.x||q.v>0)move(q,900,26,h,-.05,1.6);else move(q,40,14,h,-.05,1.6);}
      if(S.off)S.wheel.v=-21,S.wheel.x-=21*h,S.wheel.to=S.wheel.x;else move(S.wheel,5200,62,h);
      move(S.pawl,2600,46,h,-.02,1,.3);move(S.tip,2100,24,h);move(S.tap,2100,24,h);move(S.out,2600,30,h,-.004,.03);
      // The chain: each link follows the one above it, down is where he pulls; it rattles as the shell trembles.
      {let pa=S.tip.x*2.2,pb=S.tap.x*2.2;const g=[down[0]*9.8+tug[0]*.34,down[1]*9.8+tug[1]*.34,down[2]*9.8+tug[2]*.34],l=Math.hypot(g[0],g[1])||1,A=Math.atan2(g[0],-g[1]),B=max(0,min(1.2,Math.atan2(g[2],l)))+.06,G=min(2.5,l/9.8);for(const q of S.links){const w=52;q.va+=(-w*.8*G*sin(q.a-A)-w*1.6*(q.a-pa)-2.6*q.va)*h;q.vb+=(-w*(q.b-B)*.8-w*1.6*(q.b-pb)-2.8*q.vb)*h;q.a+=q.va*h;q.b+=q.vb*h;pa=q.a;pb=q.b;if(q.b<.02){q.b=.02;q.vb*=-.3;}}}
      S.flash*=exp(-h*(S.off?0:7.5));
    }
    const open=max(0,min(1,S.lid.x));S.lit=S.off?(.80+.30*abs(sin(S.clock*47)))*open:max(S.flash,S.awake?.10:.05)*max(.04,open);return S;
  }
  // The matrices, column after column.
  const B=new Float32Array(21*16);
  function set(i,r,t){const k=i*16;B[k]=r[0];B[k+1]=r[1];B[k+2]=r[2];B[k+4]=r[3];B[k+5]=r[4];B[k+6]=r[5];B[k+8]=r[6];B[k+9]=r[7];B[k+10]=r[8];B[k+12]=t[0];B[k+13]=t[1];B[k+14]=t[2];B[k+15]=1;}
  const I=[1,0,0,0,1,0,0,0,1],mul=(a,b)=>{const o=[];for(let c=0;c<3;c++)for(let r=0;r<3;r++)o.push(a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2]);return o;},turn=(a,p)=>[a[0]*p[0]+a[3]*p[1]+a[6]*p[2],a[1]*p[0]+a[4]*p[1]+a[7]*p[2],a[2]*p[0]+a[5]*p[1]+a[8]*p[2]],
    RX=a=>{const c=cos(a),s=sin(a);return [1,0,0,0,c,s,0,-s,c];},RY=a=>{const c=cos(a),s=sin(a);return [c,0,-s,0,1,0,s,0,c];},RZ=a=>{const c=cos(a),s=sin(a);return [c,s,0,-s,c,0,0,0,1];};
  function bones(hang){
    set(0,I,[0,0,0]);
    // The shell trembles on its foot: about a point low in it.
    const R=mul(RX(S.tip.x*.7),RY(S.tap.x*.7)),low=[0,0,.05],a=turn(R,low),t=[low[0]-a[0],low[1]-a[1],low[2]-a[2]+S.out.x],on=(r,p)=>{const m=mul(R,r),q=turn(R,p);return [m,[q[0]+t[0],q[1]+t[1],q[2]+t[2]]];},about=(r,c)=>{const q=turn(r,c);return on(r,[c[0]-q[0],c[1]-q[1],c[2]-q[2]]);};
    set(1,R,t);const lid=1.52*S.lid.x;set(2,...about(RX(-lid),[0,0,.600]));set(3,...about(RX(lid),[0,0,.600]));set(4,...on(RZ(S.wheel.x),[0,0,0]));
    {const g=1.05,c=[cos(g)*.330+sin(g)*.105,sin(g)*.330-cos(g)*.105,.61];set(5,...about(RZ(-.34*max(0,S.pawl.x)),c));}
    for(let i=0;i<H;i++){const w=F.horn(i).way,d=(S.horn[i].x-1)*.115;set(6+i,...on(I,w.map(v=>v*d)));}
    let p=turn(R,hang).map((v,i)=>v+t[i]);S.links.forEach((q,i)=>{const r=mul(RZ(q.a),RX(-q.b));set(14+i,r,p);const d=turn(r,[0,-F.LINK*.86,0]);p=p.map((v,k)=>v+d[k]);});
    return B;
  }
  return {S,on,draw,bones,kick,awake};
}

// ==================== browser only ====================
// One picture of noise for all of this: r: soft, over all sizes, g: ridges, b: pits, a: fine. It repeats without a seam.
function mineGrain(){
  if(mineGrain.map)return mineGrain.map;const N=256,D=new Uint8Array(N*N*4),{floor,min,max,abs,sqrt}=Math;let s=99171;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
  const lat=k=>{const l=new Float32Array(k*k).map(rnd);return (x,y)=>{const u=x*k,v=y*k,i=floor(u),j=floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(m,n)=>l[((n%k)+k)%k*k+((m%k)+k)%k];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b;};},L=[4,8,16,32,64,128].map(lat),L2=[5,11,23,47].map(lat),K=26,C=Array.from({length:K*K},()=>[rnd(),rnd(),rnd()]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;let f=0,w=.5,g=0,h=.5;for(const l of L){f+=w*l(u,v);w*=.52;}for(const l of L2){g+=h*(1-abs(2*l(u,v)-1));h*=.5;}let d=9;const i=floor(u*K),j=floor(v*K);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=C[((j+b+K)%K)*K+(i+a+K)%K],X=(i+a+c[0])/K-u,Y=(j+b+c[1])/K-v,r=sqrt(X*X+Y*Y)*K/(.25+.75*c[2]);if(r<d)d=r;}
    const o=(y*N+x)*4;D[o]=255*max(0,min(1,(f-.5)*1.9+.5));D[o+1]=255*max(0,min(1,g));D[o+2]=255*min(1,d);D[o+3]=255*(L[5](u,v)*.6+.4*rnd());}
  const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return mineGrain.map=t;
}
// A material in this level's own light: on the walking giant his sun, its shadows, his night; in the kit's rooms their evening; else a plain light (level-frame.js). o: {uniforms, vertex: sets wp, wn, ey and its own, paint: GLSL `void paint(out vec3 col, out vec3 N, out float rough, out float ao, out float met, out vec3 glow)`}. {mat, cast(mesh)}.
function mineMaterial(light,level,o){
  const T=THREE,W=level.world,giant=W&&W.world&&level.body?W:null,sky=!giant&&level.outside&&level.outside.sky||null,vary='varying vec3 wp,wn,ey,op,on;\n';let mat,cast=()=>null;
  if(giant){
    const {world,cubes}=giant,U=cubes.U,head=`uniform sampler2D nearMap;uniform mat4 nearMat,here;
      float mineSun(vec3 f,vec3 w,vec3 nf,vec3 nw){float s=shadowed(w+nw*4.+sun*5.,3.);if(s<.01)return s;vec3 q=(nearMat*vec4(f+nf*.05,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.2/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0004,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}\n`;
    mat=world.shader({side:T.DoubleSide,uniforms:{here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat,time:world.U.time,...o.uniforms},vertexShader:vary+o.vertex,fragmentShader:head+vary+o.paint+`void main(){vec3 col,N0,glow;float rough,ao,met;paint(col,N0,rough,ao,met,glow);col*=1.7;vec3 n=normalize(wn),e=normalize(ey);if(dot(n,e)<0.)n=-n;mat3 H=mat3(here);vec3 w=(here*vec4(wp,1.)).xyz,nw=normalize(H*n),Nw=normalize(H*N0);float k=mineSun(wp,w,n,nw);vec3 r=reflect(-normalize(H*e),Nw);
      vec3 c=col*giantLight(w,Nw,ao*1.15,k)+(1.-rough)*(nightKey(w.y)*pow(max(0.,dot(r,sun)),20.)*k*.30+skyCol*.10*(.5+.5*r.y)*ao);gl_FragColor=vec4(show(air(c,w)+glow),1.);}`});
    // (Not the uniforms of level-frame.js: its sun is told in another frame.)
    mat.fragmentShader=giantCubes.eyes(mat.fragmentShader);
    const lit=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
    cast=e=>{if(!cubes.shades)return null;const s=new T.Mesh(e.geometry,lit);s.frustumCulled=false;s.matrixAutoUpdate=false;s.visible=false;cubes.shades.add(s);e.shade=s;return s;};
  }else{
    mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.U,...o.uniforms},vertexShader:vary+o.vertex,fragmentShader:light.glsl+vary+o.paint+`void main(){vec3 col,N,glow;float rough,ao,met;paint(col,N,rough,ao,met,glow);vec3 v=normalize(ey),g=normalize(wn);if(dot(g,v)<0.)g=-g;${sky?'vec3 c=shine(wp,N,v,col,clamp(rough,.12,1.),met,ao,sunlit(wp,g));gl_FragColor=vec4(develop(air(c,wp)+glow),1.);':'gl_FragColor=vec4(lit(wp,N,v,col,rough,ao)+glow*.6,1.);'}}`});
    // (A stand-in throws the shadow: so that can be there or not by itself.)
    if(sky&&sky.cast)cast=e=>{const d=new T.Mesh(e.geometry);d.matrixAutoUpdate=false;d.visible=false;d.caster=sky.cast(d);e.shade=d;return d;};
  }
  return {mat,cast};
}
const MINE_GLSL=`uniform sampler2D oldGrain;
  vec4 gr(vec3 p,vec3 k){return texture2D(oldGrain,p.zy)*k.x+texture2D(oldGrain,p.xz)*k.y+texture2D(oldGrain,p.xy)*k.z;}
  // The skin's own way out, bent by how its height h changes from one point of the picture to the next.
  vec3 bent(vec3 n,float h,float k){vec3 a=dFdx(wp),b=dFdy(wp),r=cross(b,n),s=cross(n,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*s);return normalize(max(abs(d),1e-9)*n-g*k);}`;
function mineArt(scene,light,level){
  const T=THREE,V=T.Vector3,{min,max,hypot,sin,cos,abs,PI,floor}=Math,{noise,hash,ease,unit,sub,add,mesh,mix,PLAIN}=mineTools,K=MINE_KIND,grain={value:mineGrain()};
  const geo=(o,bones)=>{const g=new T.BufferGeometry();for(const [k,l,n] of [['position',o.P,3],['normal',o.N,3],['q',o.Q,4],['tell',o.T,4],...bones?[['bone',o.B,1]]:[]])g.setAttribute(k,new T.Float32BufferAttribute(l,n));g.setIndex(o.I);return g;};
  // Three sorts of them; each is made once.
  const sorts=new Map(),sort=s=>{const k=1+((s*5)%3);if(!sorts.has(k)){const f=mineForm(k*11+2);sorts.set(k,{f,g:geo(f,true)});}return sorts.get(k);};
  const vertex=b=>`attribute vec4 q,tell;${b?'attribute float bone;uniform mat4 bones[21];':''}uniform float clock;varying vec4 vQ,vT;
    void main(){vec3 p=position,n=normal;${b?'mat4 B=bones[int(bone+.5)];p=(B*vec4(p,1.)).xyz;n=mat3(B)*n;':'if(tell.w>0.){float s=tell.w*tell.w,a=clock*1.5+p.x*2.3+tell.x*5.;p.x+=s*.05*sin(a);p.z+=s*.05*(.6+.5*sin(a*.8+1.));if(q.w>5.5&&q.w<6.5)p.z+=.02*sin(clock*3.3+tell.x*30.)*q.y;}'}
      op=position;on=normal;vQ=q;vT=tell;vec4 v=modelMatrix*vec4(p,1.);wp=v.xyz;ey=cameraPosition-wp;wn=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*v;}`;
  // ---------- the iron ----------
  const paint=`uniform float seed,lampOn,heat,rocky;uniform vec3 low;varying vec4 vQ,vT;${MINE_GLSL}
    void paint(out vec3 col,out vec3 N,out float rough,out float ao,out float met,out vec3 glow){
      int k=int(vQ.w+.5);vec3 n=normalize(wn);if(dot(n,ey)<0.)n=-n;vec3 p=op+seed*.37,w=pow(abs(on),vec3(4.));w/=w.x+w.y+w.z;float far=length(ey),near=1.-smoothstep(7.,26.,far),close=1.-smoothstep(1.6,7.,far),wear=max(0.,vQ.z),burnt=max(0.,-vQ.z);
      ao=vT.y;rough=.8;met=0.;glow=vec3(0.);N=n;vec4 a=gr(p*.55,w),b=gr(p*1.7+.3,w),c=gr(p*5.1+.7,w),d=gr(p*13.+.1,w);float hang=dot(on,-low),h=0.,kh=.010;
      if(k==6){// a leaf of ivy
        float x=abs(vQ.x),y=vQ.y,f=pow(max(0.,sin(3.1416*pow(y,.56))),.8)*(.86+.14*cos(y*19.));if(x>f)discard;col=mix(vec3(.010,.020,.006),vec3(.036,.054,.014),fract(vT.x*7.3)*.7+.3*y);col=mix(col,vec3(.070,.040,.011),step(.88,fract(vT.x*13.7))*.8);col*=.70+.5*smoothstep(0.,.5,x);col=mix(col,vec3(.055,.066,.026),(1.-smoothstep(.02,.07,x))*.7);rough=.55;return;}
      if(k==7){col=mix(vec3(.018,.012,.008),vec3(.070,.050,.031),b.r*.7+.4*c.g)*(.55+.6*d.r);h=c.g*.5+b.r;kh=.012;N=bent(n,h,kh*near);rough=.93;return;}
      if(k==5){// lime and dirt that has grown over it: his rock, paler, with moss
        float m=b.r*.55+c.r*.45;col=mix(vec3(.062,.045,.029),vec3(.205,.153,.098),smoothstep(.28,.72,m));col*=.62+.60*d.r;col*=1.-.55*smoothstep(.55,.80,c.g)*near;h=a.r*2.2+b.r*1.3+c.r*.5+d.r*.16;kh=.045;N=bent(n,h,kh*mix(.35,1.,near));
        float rust=smoothstep(.50,.72,a.r*.5+b.g*.3+.35*vT.z);col=mix(col,vec3(.066,.027,.011)*(.6+.8*c.r),rust*.62);col=mix(col,mix(vec3(.026,.013,.007),vec3(.085,.036,.014),m),(1.-rocky)*.85);
        float g=smoothstep(.46,.62,a.r*.38+b.r*.26+.34*max(hang,0.)+.10*c.r+.05)*(1.-smoothstep(.01,.12,burnt));vec3 G=mix(vec3(.007,.013,.003),vec3(.042,.053,.012),clamp(c.r*.9+d.r*.7-.35,0.,1.));col=mix(col,G,g*.94);N=normalize(mix(N,N+vec3(d.r-.5,d.a-.5,c.a-.5)*1.1,g*near));
        // (What its blast has left: scorched, black in the middle.)
        burnt=smoothstep(.10,.75,burnt+(b.r-.5)*.5);col=mix(col,vec3(.0066,.0057,.0052)*(.45+1.1*d.r),burnt*.96);glow=vec3(1.1,.20,.03)*heat*burnt*smoothstep(.72,.88,c.g)*smoothstep(.45,.65,b.g);rough=.95;return;}
      if(k==8){col=vec3(.010,.007,.006);rough=.9;ao*=.4;glow=vec3(1.4,.10,.03)*lampOn*.25;return;}
      if(k==4){// red glass, pressed in rings, dull with age; behind it the light
        float r=length(op.xy),ring=abs(fract(r*46.)-.5)*2.,dirt=smoothstep(.45,.75,b.r*.6+c.r*.4+.25*smoothstep(.09,.15,r));N=normalize(n+vec3(op.xy/max(r,.01),0.)*(fract(r*46.)-.5)*.5*near);vec3 v=normalize(ey);float f=pow(max(dot(n,v),0.),1.6);
        col=mix(vec3(.060,.006,.004),vec3(.045,.030,.020),dirt*.7);rough=.16+.5*dirt;met=0.;vec3 hot=mix(vec3(.70,.006,.002),vec3(4.4,.26,.06),pow(f,3.)*smoothstep(.25,1.05,lampOn));glow=hot*lampOn*(.22+1.05*f)*(.66+.50*ring)*(1.-.60*dirt);return;}
      // Iron. Black where the scale still sits, brown in large patches where water stands and runs; rubbed bright only on what stands out.
      float worn=wear*smoothstep(.42,.60,b.r*.6+c.r*.4)*.8+smoothstep(.9,1.,wear)*.15,damp=smoothstep(.35,-.75,hang)*.10+(1.-ao)*.16+smoothstep(.42,.05,op.z)*.08,m=a.r*.26+b.r*.42+c.r*.32;
      vec3 iron=mix(vec3(.010,.0125,.018),vec3(.036,.040,.048),b.r)*(.80+.40*c.r),R=mix(vec3(.010,.0060,.0045),vec3(.028,.0145,.0092),clamp(c.r*.7+b.r*.5-.1,0.,1.));R=mix(R,vec3(.058,.025,.0105),smoothstep(.56,.76,b.r*.65+c.r*.35)*.55);
      float rust=smoothstep(.55,.63,m+damp-.05*float(k==2)),pits=1.-smoothstep(.16,.40,b.b);
      if(k==2){iron=mix(vec3(.034,.022,.010),vec3(.115,.071,.028),b.r*.7+c.r*.3);R=mix(vec3(.018,.026,.020),vec3(.040,.066,.050),c.r);R=mix(R,vec3(.022,.014,.008),smoothstep(.40,.60,a.r));}
      if(k==3){iron=mix(vec3(.036,.037,.041),vec3(.092,.092,.094),b.r*.7+c.r*.3);R=mix(vec3(.030,.021,.015),vec3(.066,.045,.031),c.r);rust*=.7;}
      col=mix(iron,R,rust*.94);met=(1.-rust)*(k==3?.35:.55);rough=mix(.50+.18*b.r,.93,rust);
      if(k==0){// what is left of the red band round its belly and the marks on its dome: war paint, flaked off
        float g=atan(op.y,op.x),band=smoothstep(.085,.095,op.z)*(1.-smoothstep(.195,.205,op.z)),z=length(op.xy),bar=step(.5,fract(g*2.5465+.25))*smoothstep(.392,.398,z)*(1.-smoothstep(.470,.476,z))*step(.33,op.z),old=smoothstep(.50,.44,m+.5*damp+.12*(c.r-.5)+.10*pits);vec3 P=mix(vec3(.060,.014,.009),vec3(.040,.013,.010),b.r)*(.6+.6*c.r);if(bar>.5)P=vec3(.110,.085,.050)*(.45+.7*c.r);float on_=max(band,bar)*old;col=mix(col,P,on_*.90);met*=1.-on_;rough=mix(rough,.62,on_);h+=on_*.12;
        // rust runs down from the seam and the collars
        float run=smoothstep(.52,.74,texture2D(oldGrain,vec2(g*1.6+seed,op.z*.22)).r*.75+.25*c.r);col=mix(col,vec3(.064,.025,.010)*(.6+.8*c.r),run*.5*(1.-worn));}
      col*=1.-.50*pits*near*(.4+.6*rust);h+=-pits*.55+c.r*.30*rust+rust*.35+b.r*.5+d.r*.06;kh=.0042;N=bent(n,h,kh*mix(.3,1.,near));
      col=mix(col,vec3(.200,.203,.208)*(k==2?vec3(1.30,.88,.46):vec3(1.))*(.6+.5*c.r),worn*(k==3?.30:.50));met=mix(met,.8,worn*.7);rough=mix(rough,.42,worn*.6);
      col*=mix(.50,1.,ao)*(.88+.24*mix(.5,d.r,close));
      // Moss and lichen where it looks up.
      float g=smoothstep(.60,.74,a.r*.42+b.r*.26+.30*max(hang,0.)+.16*(1.-ao)+.06*c.r+.10*vT.z)*step(burnt,0.);col=mix(col,mix(vec3(.007,.013,.003),vec3(.040,.050,.012),clamp(c.r+d.r*.6-.35,0.,1.)),g*.92);rough=mix(rough,.96,g);met*=1.-g;float li=smoothstep(.72,.78,gr(p*1.3+.5,w).r)*(1.-g);col=mix(col,vec3(.070,.076,.054)*(.6+.7*c.r),li*.5);met*=1.-li;
      // The light of its own lamp on what stands round it.
      {vec3 to=vec3(0.,0.,.78)-op;float l=length(to);glow+=col*vec3(9.,.60,.20)*lampOn*max(0.,dot(on,to/l)*.75+.25)*exp(-l*5.2)*2.2;}
      // Torn by the blast: burnt blue and black, its torn ends hot for a while.
      if(burnt>0.){col=mix(col,mix(vec3(.007,.0075,.010),vec3(.026,.022,.022),b.r)*(.6+.6*d.r),.88);met*=.5;rough=.62+.25*c.r;glow=(vec3(1.,.16,.02)*1.5+vec3(1.,.5,.12)*burnt*burnt)*heat*burnt*burnt*burnt*(.45+.8*c.r);return;}
      // (Its spring runs off: the seams grow hot.)
      glow+=vec3(2.6,.55,.10)*heat*(1.-smoothstep(.0,.012,abs(op.z-.279)))*step(.64,length(op.xy));
    }`;
  const base={oldGrain:grain,clock:light.time},one=()=>({...base,seed:{value:0},lampOn:{value:0},heat:{value:0},rocky:{value:1},low:{value:new V(0,-1,0)},bones:{value:null}});
  const group=new T.Group();group.name='old mines';scene.add(group);
  const put=(g,m,cast)=>{const e=new T.Mesh(g,m);e.frustumCulled=false;e.matrixAutoUpdate=false;e.visible=false;e.name='old mine';scene.add(e);if(cast)cast(e);return e;},show=(e,on)=>{if(!e)return;e.visible=on;if(e.shade)e.shade.visible=on;},set=(e,x)=>{if(!e)return;e.matrix.copy(x);e.matrixWorldNeedsUpdate=true;if(e.shade){e.shade.matrix.copy(x);e.shade.matrixWorldNeedsUpdate=true;}};
  // The rust that ran down his rock, soot: they only make it darker.
  const stainMat=new T.ShaderMaterial({uniforms:{oldGrain:grain,soot:{value:0}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.ZeroFactor,
    vertexShader:'attribute vec4 q;varying vec4 u;void main(){u=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D oldGrain;varying vec4 u;void main(){vec2 p=u.xy;float r=length(p),e=u.z,n=texture2D(oldGrain,p*.42+e).r,m=texture2D(oldGrain,p*1.7+e).r,s=texture2D(oldGrain,vec2(p.x*1.15+e+.03*sin(p.y*4.),p.y*.10+e)).r,f=texture2D(oldGrain,vec2(p.x*3.7+e,p.y*.22)).r;
      // Round it: damp and rust; below: streaks, from its foot down.
      float a=(1.-smoothstep(.70,1.22,r+(n-.5)*.7))*.85,under=smoothstep(.15,-.45,p.y)*(1.-smoothstep(.45,.98,abs(p.x)+(m-.5)*.2)),run=under*smoothstep(.42,.66,s*.62+f*.38+.10)*(1.-smoothstep(-.6,-2.7,p.y+(n-.5)*1.2)*1.)*smoothstep(-2.75,-.7,p.y+(s-.5)*1.3);
      a=max(a*(.55+.55*m),run*.92)*u.w;vec3 c=mix(vec3(.62,.36,.20),vec3(.30,.15,.085),smoothstep(.3,.9,a));gl_FragColor=vec4(mix(vec3(1.),c,a),1.);}`});
  const all=[],join=M=>{const s=sort(M.o.seed||3),U=one();U.seed.value=(M.o.seed||3)*.731%7;const mm=mineMaterial(light,level,{uniforms:U,vertex:vertex(true),paint}),L=mineLife(M);mm.mat.name='old mine';U.bones.value=L.bones(s.f.hang);
    const A={M,U,L,f:s.f,mat:mm.mat,cast:mm.cast,iron:put(s.g,mm.mat,mm.cast),over:null,stain:null,wreck:null,halo:haloOf()};M.art=A;all.push(A);return A;},remove=M=>{const A=M.art,i=all.indexOf(A);if(i<0)return;all.splice(i,1);for(const e of [A.iron,A.over,A.stain,A.wreck,A.halo]){if(!e)continue;scene.remove(e);if(e!==A.iron)e.geometry.dispose();if(e.shade){e.shade.visible=false;const c=e.shade.caster||e.shade;if(c.parent)c.parent.remove(c);}}A.mat.dispose();A.halo.material.dispose();};
  const wide=mineMaterial(light,level,{uniforms:{...base,seed:{value:1.3},lampOn:{value:0},heat:{value:0},rocky:{value:1},low:{value:new V(0,-1,0)}},vertex:vertex(false),paint}),rusty=mineMaterial(light,level,{uniforms:{...base,seed:{value:2.1},lampOn:{value:0},heat:{value:0},rocky:{value:0},low:{value:new V(0,-1,0)}},vertex:vertex(false),paint});
  const burnt=mineMaterial(light,level,{uniforms:{...base,seed:{value:.7},lampOn:{value:0},heat:{value:0},rocky:{value:1},low:{value:new V(0,-1,0)}},vertex:vertex(false),paint});
  // (Sits it elsewhere, the same thing gets another form.)
  const swap=(e,g,make)=>{if(!e)return make();e.geometry.dispose();e.geometry=g;if(e.shade){e.shade.geometry=g;if(e.shade.caster)e.shade.caster.geometry=g;}return e;};
  // A red shine in the air before its lamp as it blinks: seen from far off, by day as by night.
  const haloOf=()=>{const e=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{k:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=position.xy;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);float r=max(length(modelMatrix[0].xyz)*.62,-v.z*.030);v.xy+=position.xy*r;v.z+=min(.25,-v.z*.3);gl_Position=projectionMatrix*v;}',fragmentShader:'uniform float k;varying vec2 u;void main(){float r=length(u);if(r>1.)discard;float g=pow(1.-r,3.)*.75+.9*exp(-r*r*46.);gl_FragColor=vec4(vec3(1.,.10,.035)*g*k,1.);}'}));e.frustumCulled=false;e.matrixAutoUpdate=false;e.visible=false;e.renderOrder=32;scene.add(e);return e;};
  // ---------- what has grown over it, made for the place where it sits ----------
  function seat(M,F){
    const A=M.art,seed=M.o.seed||3,m=mesh(),D=k=>hash(seed,k,7),k=M.size,mine=M.F;
    // How high the rock (or the plate) stands before the mine's own floor, at a, b: from 1 m out inwards; null: nothing there.
    const from=(a,b,hi=1.1)=>{let c=hi;for(let i=0;i<60;i++){const d=F(...M.world([a,b,c]))/k;if(d<.010)return c;c-=max(.012,min(.4,d*.85));if(c<-1.1)return null;}return c;};
    const bare=!!M.plate,cover=g=>{const n=noise(cos(g)*1.3+seed,sin(g)*1.3+seed*.7,5),u=.5+.5*sin(g+.5*(D(1)-.5));const e=.26*(noise(cos(g)*4.3+seed,sin(g)*4.3,8)-.5)+.17*(noise(cos(g)*11+3,sin(g)*11+seed,9)-.5);return bare?max(.04,.14+.2*n*u+e*.5):max(.05,min(1,ease(.30,.80,n*.62+u*.50)*(.50+.40*D(2))+e));};
    // Broken stones in it: each cell of them higher or lower than the next, cracks between.
    const stones=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;for(let p=i-1;p<=i+1;p++)for(let q=j-1;q<=j+1;q++){const d=hypot(p+hash(p,q,seed+1)-x,q+hash(p,q,seed+2)-y);if(d<a){b=a;a=d;id=hash(p,q,seed+3);}else if(d<b)b=d;}return .075*(id-.35)-.055*(1-ease(.0,.16,b-a));};
    // The scab: a ring from the rock up over the foot, here and there over the seam onto the dome.
    {const G=132,R=16,rows=[];for(let i=0;i<=G;i++){const g=i/G*2*PI,c=cos(g),s=sin(g),v=cover(g%(2*PI-1e-6)),r0=.84+.13*noise(c*2+3,s*2+seed,9)+.10*noise(c*8,s*8+seed,4)+.34*v,r1=mix(.725,.505,ease(.12,.95,v)),top=mix(.02,mineForm.top(max(.51,r1))+.012,ease(.10,.75,v)),row=[],e0=from(c*r0,s*r0),z0=(e0===null?-.12:max(-.45,e0))-.035;
        for(let j=0;j<=R;j++){const t=j/R,r=mix(r0,r1,t),y=from(c*r,s*r),z1=y===null?-.12:max(-.45,y),in_=ease(0,.14,t)*(1-ease(.90,1,t)),lump=((noise(c*r*5+seed,s*r*5+7,11)-.4)*.10+stones(c*r*5.2+20,s*r*5.2+20)+.030*(noise(c*r*19,s*r*19,6)-.5))*in_*(bare?.3:1),up=(.035*sin(t*PI)+v*.05*sin(min(1,t*1.25)*PI))*(bare?.3:1);let z=mix(z0,top,ease(.10,.92,t));z=max(z,z1*(1-t)+top*t-.1)+lump+up;if(t===1)z=top-.03;row.push([c*r,s*r,z,v]);}rows.push(row);}
      const id=rows.map((row,i)=>row.map((q,j)=>{const a=rows[i===0?G-1:i-1][j],b=rows[i===G?1:i+1][j],c=row[max(0,j-1)],d=row[min(R,j+1)],x=sub(b.slice(0,3),a.slice(0,3)),y=sub(c.slice(0,3),d.slice(0,3)),n=unit(mineTools.cross(y,x));return m.v(q.slice(0,3),n[2]<-.2?n.map(v=>-v):n,[q[0],q[1],0,K.SCAB],[D(3),.55+.45*ease(0,.6,j/R),q[3],0]);}));
      for(let i=1;i<=G;i++)for(let j=1;j<=R;j++){m.tri(id[i-1][j-1],id[i][j-1],id[i][j]);m.tri(id[i-1][j-1],id[i][j],id[i-1][j]);}}
    // Two roots that hold it, over foot and seam.
    const lie=(a,b)=>{const r=hypot(a,b),y=from(a,b),z=y===null?-.2:y;return max(z,r<.67?mineForm.top(r):r<.74?.04:-9);};
    if(!bare)for(let i=0;i<2;i++){const g=(i?2.75:.55)+.5*(D(i+9)-.5),h=g+(i?-1:1)*(1.05+.3*D(i+11)),A0=[cos(g)*1.45,sin(g)*1.45],B0=[cos(h)*1.35,sin(h)*1.35],n=22,P=[];for(let j=0;j<=n;j++){const t=j/n,w=(.10*sin(t*7+i*2)+.035*sin(t*19+i))*(1-abs(2*t-1)),a=mix(A0[0],B0[0],t)-w*sin(g),b=mix(A0[1],B0[1],t)+w*cos(g),z=lie(a,b);P.push([a,b,z]);}
      // (Tight over what stands out, not down into each hollow.)
      for(let q=0;q<5;q++)for(let j=1;j<n;j++)P[j][2]=max(P[j][2],(P[j-1][2]+P[j+1][2])/2-.004);for(const [j,z] of [[0,.16],[1,.05],[n,.16],[n-1,.05]])P[j][2]-=z;const r=.019+.011*D(i+13);m.pipe(P.map(q=>[q[0],q[1],q[2]+r*.6]),t=>r*(1-.45*t),t=>r*(1.15-.5*t),{kind:K.ROOT,n:7,dice:D(i+15),ao:.85});
      for(let j=0;j<3;j++){const s=P[4+j*6],a=g+(D(i*5+j+20)-.5)*2.4,q=[];for(let t=0;t<=6;t++){const x=s[0]+cos(a)*t*.055,y=s[1]+sin(a)*t*.055-.004*t*t;q.push([x,y,lie(x,y)+.012]);}m.pipe(q,t=>r*.42*(1-.7*t),t=>r*.42*(1-.7*t),{kind:K.ROOT,n:5,dice:D(j+30),ao:.85});}}
    // Ivy down over it from above, a few strings.
    for(let i=0;i<(bare?2:6);i++){const a0=(i%2?1:-1)*(.16+.50*D(i+40)),b0=sqrt0(.86*.86-a0*a0)+.06,long=.22+.60*D(i+50)**1.4,n=max(4,Math.round(long/.065)),P=[];for(let j=0;j<=n;j++){const t=j/n,a=a0+.07*sin(t*6+i)*t,b=b0-long*t;P.push([a,b,lie(a,b)+.03+.05*sin(t*8+i)**2]);}for(let j=1;j<n;j++)P[j][2]=max(P[j][2],(P[j-1][2]+P[j+1][2])/2-.01);m.pipe(P,()=>.006,()=>.006,{kind:K.ROOT,n:4,dice:.3,ao:.8,cap:false,sway:.8});
      for(let j=0;j<=n;j++)for(const s of [-1,1]){if(hash(i,j,s+seed)<.24||hypot(P[j][0],P[j][1])<.36)continue;const p=P[j],t=j/n,g=.042+.040*hash(j,i,s),d=unit([s*(.8+.4*hash(i,j)),-.5-.6*hash(j,i,4),.10]),x=unit(mineTools.cross(d,[0,0,1])),n0=unit([d[0]*.4,.35,1]),L=[[-1,0],[1,0],[1,1],[-1,1]].map(([u,y])=>m.v([0,1,2].map(c=>p[c]+(c===2?.015+.02-.03*y*y:0)+d[c]*g*y+x[c]*g*.52*u),n0,[u,y,0,K.LEAF],[hash(i*7,j,s),.9,0,.8*t]));m.tri(L[0],L[1],L[2]);m.tri(L[0],L[2],L[3]);}}
    const w=bare?rusty:wide,g=geo(m.o),cloth=drape(from,[-1.35,1.35,-2.75,1.35],[18,28],(seed*.37)%1,bare?.55:1);A.over=swap(A.over,g,()=>put(g,w.mat,w.cast));A.over.material=w.mat;A.stain=swap(A.stain,cloth,()=>put(cloth,stainMat));A.stain.renderOrder=1;A.bare=bare;
    if(!bare){const g=geo(ruin(from,seed));A.wreck=swap(A.wreck,g,()=>{const e=put(g,burnt.mat,burnt.cast);e.onBeforeRender=()=>{burnt.mat.uniforms.heat.value=e.hot||0;burnt.mat.uniformsNeedUpdate=true;};return e;});}A.L.on({type:'sits',quiet:true});
    // (Down, in its own ways.)
    A.down=[M.side,M.up,M.out].map(q=>-q[1]);A.U.low.value.set(...A.down);A.from=from;
  }
  const sqrt0=x=>Math.sqrt(max(0,x));
  // What it leaves behind: a burnt hollow with a rim of broken rock, and in it what was held too fast to be thrown: claws bent outwards, two torn pieces of its foot, two of its belly.
  function ruin(from,seed){
    const m=mesh(),D=k=>hash(seed,k,13),high=(a,b)=>{const y=from(a,b);return y===null?-.12:max(-.5,min(.5,y));},G=96,R=12,rows=[];
    for(let i=0;i<=G;i++){const g=(i%G)/G*2*PI,c=cos(g),s=sin(g),low=.75+.5*noise(c*1.4+seed,s*1.4,21),r1=.62+.13*noise(c*2.2,s*2.2+seed,22),r2=r1+.30+.22*noise(c*3+seed,s*3,23),row=[];
      for(let j=0;j<=R;j++){const t=j/R,r=t<.55?mix(.004,r1,t/.55):mix(r1,r2,(t-.55)/.45),bell=ease(0,.55,t)*(1-ease(.55,1,t)),i0=Math.floor(c*r*4.6+30),j0=Math.floor(s*r*4.6+30);
        // (Broken in lumps: each of them stands a little higher or lower than the next.)
        let a=9,b=9,id=0;for(let p=i0-1;p<=i0+1;p++)for(let q=j0-1;q<=j0+1;q++){const d=hypot(p+hash(p,q,seed+1)-(c*r*4.6+30),q+hash(p,q,seed+2)-(s*r*4.6+30));if(d<a){b=a;a=d;id=hash(p,q,seed+3);}else if(d<b)b=d;}
        row.push([c*r,s*r,high(c*r,s*r)+mix(.014,-.035,ease(.45,1,t))+(.200*low+(.13*(id-.4)-.05*(1-ease(0,.16,b-a)))+.03*(noise(c*r*17,s*r*17,6)-.5))*bell,r]);}rows.push(row);}
    const id=rows.map((row,i)=>row.map((q,j)=>{const a=rows[i===0?G-1:i-1][j],b=rows[i===G?1:i+1][j],c=row[max(0,j-1)],d=row[min(R,j+1)],n=unit(mineTools.cross(sub(d.slice(0,3),c.slice(0,3)),sub(b.slice(0,3),a.slice(0,3))));return m.v(q.slice(0,3),n[2]<0?n.map(v=>-v):n,[q[0],q[1],-max(.02,1.25-1.05*q[3]),K.SCAB],[D(3),.45+.5*ease(.2,.6,j/R),0,0]);}));
    for(let i=1;i<=G;i++)for(let j=1;j<=R;j++){m.tri(id[i-1][j-1],id[i][j],id[i][j-1]);m.tri(id[i-1][j-1],id[i-1][j],id[i][j]);}
    const iron={kind:K.IRON,ao:.6,wear:-.35};
    for(let i=0;i<6;i++){if(D(i+20)<.28)continue;const g=(i+.5+.2*(D(i+30)-.5))/6*2*PI,c=cos(g),s=sin(g),up=.10+.26*D(i+40),w=(D(i+50)-.5)*.30,z0=high(c*.9,s*.9)+.05,P=[[.985,-.20],[.975,.0],[.925,.105],[.855,.165+up*.15],[.800,.205+up*.50],[.775,.225+up*1.05]].map(([r,z],k)=>{const u=w*(k/5)**2;return [c*r-s*u,s*r+c*u,z0+z];});
      m.pipe(P,t=>.020-.007*t,t=>mix(.030,.050,ease(0,.5,t))*(t>.95?.35:t>.75?.8:1),{...iron,flat:true,dice:D(i+60),wear:-.30-.5*D(i+70),side:[c*.4,s*.4,1]});}
    // (Its foot: a flat ring of iron, torn into pieces, their ends bent up from the rock.)
    for(let i=0;i<2;i++){const g0=(i?3.5:.5)+D(i+80)*1.2,long=(i?1.0:1.7)+.5*D(i+82),n=16,P=[];for(let j=0;j<=n;j++){const t=j/n,g=g0+long*t,e=(i?1-t:t)**2.4,r=.70+.13*e+.02*sin(t*9),z=high(cos(g)*r,sin(g)*r)+.055+(.16+.22*D(i+84))*e;P.push([cos(g)*r,sin(g)*r,z]);}m.pipe(P,()=>.013,t=>.062*(1-.35*ease(.8,1,i?1-t:t)),{...iron,flat:true,dice:.3+i*.3,wear:-.45,side:[.05,.05,1]});}
    // (Its belly: two plates, torn off along the seam, leaning outwards.)
    for(let i=0;i<2;i++){const g0=(i?4.6:1.9)+D(i+90)*1.4,w=(i?.34:.52)+.14*D(i+92),nu=9,nv=6,l=[];for(const k of [0,1])for(let a=0;a<=nv;a++)for(let b=0;b<=nu;b++){const u=b/nu*2-1,v=a/nv,rag=(noise(u*4+i*9,3,seed)-.35)*.13,g=g0+u*w*(1-.35*v*v),r=.585+.10*v+.27*v*v+rag*v*.5-k*.016,z=high(cos(g0)*.6,sin(g0)*.6)-.05+(.30+rag)*v*(1-.22*v)-k*.012;l.push(m.v([cos(g)*r,sin(g)*r,z],unit([cos(g)*(k?-1:1)*.75,sin(g)*(k?-1:1)*.75,(k?1:-1)*(.25+.6*v)]),[g,z,-.12-.75*v**3,K.IRON],[.4+.2*i,.65,0,0]));}
      const at=(k,a,b)=>l[k*(nu+1)*(nv+1)+a*(nu+1)+b],quad=(a,b,c,d)=>{m.tri(a,b,d);m.tri(a,d,c);};for(let a=0;a<nv;a++)for(let b=0;b<nu;b++)for(const k of [0,1])quad(at(k,a,b),at(k,a,b+1),at(k,a+1,b),at(k,a+1,b+1));for(let b=0;b<nu;b++)quad(at(0,nv,b),at(0,nv,b+1),at(1,nv,b),at(1,nv,b+1));for(const b of [0,nu])for(let a=0;a<nv;a++)quad(at(0,a,b),at(0,a+1,b),at(1,a,b),at(1,a+1,b));}
    return m.o;
  }
  // A cloth laid over the rock there; not over an edge.
  function drape(from,[x0,x1,y0,y1],[nx,ny],e,k){const P=[],Q=[],I=[],ok=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=mix(x0,x1,i/nx),b=mix(y0,y1,j/ny),z=from(a,b);ok.push(z!==null&&abs(z)<.95);P.push(a,b,(z||0)+.016);Q.push(a,b,e,k);}
    const W=nx+1;for(let j=1;j<=ny;j++)for(let i=1;i<=nx;i++){const l=[(j-1)*W+i-1,(j-1)*W+i,j*W+i-1,j*W+i],z=l.map(q=>P[q*3+2]);if(!l.every(q=>ok[q])||max(...z)-min(...z)>.42)continue;I.push(l[0],l[1],l[3],l[0],l[3],l[2]);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('q',new T.Float32BufferAttribute(Q,4));g.setIndex(I);return g;}
  // ---------- each picture ----------
  const m4=new T.Matrix4(),fr=new T.Matrix4(),x=new V(),y=new V(),z=new V(),slots=light.slots(3),eye=new V();
  function view(camera,dt,W){
    eye.setFromMatrixPosition(camera.matrixWorld);const T3=W?W.tug():[0,0,0],lit=[];
    for(const A of all){const M=A.M,H=M.H,on=M.seated&&H.on(),there=on&&M.state!=='gone';A.L.draw(dt,{tug:[M.side,M.up,M.out].map(q=>q[0]*T3[0]+q[1]*T3[1]+q[2]*T3[2]),down:A.down});
      show(A.iron,there);A.halo.visible=there&&A.L.S.lit>.06;show(A.over,there&&M.state!=='comes');show(A.stain,on&&!(M.plate&&M.plate.P.state==='gone'));show(A.wreck,on&&M.state==='gone'&&!M.plate);if(A.wreck)A.wreck.hot=M.state==='gone'?1.15*Math.exp(-M.t*.55):0;if(!on)continue;
      const come=M.state==='comes'?1-ease(0,1,M.t/mineRules.COMES):0,sits=e=>set(e,fr.fromArray(H.fro).multiply(m4));m4.makeBasis(x.set(...M.side).multiplyScalar(M.size),y.set(...M.up).multiplyScalar(M.size),z.set(...M.out).multiplyScalar(M.size)).setPosition(...M.at);for(const e of [A.stain,A.wreck,A.over])sits(e);if(come)m4.setPosition(...M.world([0,come*5,come*.8]));sits(A.iron);if(come)continue;
      if(there){A.L.bones(A.f.hang);const S=A.L.S;A.U.lampOn.value=S.lit;A.halo.material.uniforms.k.value=min(1.2,S.lit)*.62;A.halo.matrix.copy(fr).setPosition(...frameAt(H.fro,M.world([0,0,.78])));A.halo.matrixWorldNeedsUpdate=true;A.U.heat.value=S.off?ease(.2,1,M.t/mineRules.FUSE):0;const q=frameAt(H.fro,M.world([0,0,1.45])),d=hypot(q[0]-eye.x,q[1]-eye.y,q[2]-eye.z);if(S.lit>.01)lit.push([d,q,S.lit,M]);}}
    lit.sort((a,b)=>a[0]-b[0]);for(let i=0;i<3;i++){const l=lit[i];if(!l){slots.set(i,null);continue;}const k=l[2]*1.6;slots.set(i,l[1],6*l[3].size,[k*1.55,k*.12,k*.04],l[3].part&&{part:l[3].part,at:l[3].world([0,0,1.45])});}
  }
  return {add:join,remove,seat,view,on(M,e){if(M.art)M.art.L.on(e);},gone(M){M.art.L.S.off=false;M.art.L.S.flash=0;},drape,all,stainMat,grain};
}
if(typeof module!=='undefined')module.exports={mineForm,mineLife,mineTools,MINE_KIND};
