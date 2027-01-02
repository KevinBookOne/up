'use strict';
// HOW HIS TORN ARMOUR LOOKS (veteran-armour.js). tornArmour.build(A): all of it as triangles, a little at a time (a generator, pure: Node-tested); tornArmour.marks: what the armour left on his bare rock, told to his rock's own shader (giant/rock.js);
// tornArmour.look(scene, level, A, o): puts it all on the page (browser only): iron, earth and leaves in some pieces each, so that what is not seen is not drawn, and the plates that hang free, each for itself.
// Each point: its place (metres of his part, from A's own middle), its way out, q: x, y on the thing itself, metres to its edge, KIND; tell: its own number, how much sky it sees, rust, moss.
Object.assign(tornArmour,(()=>{
  const {sin,cos,abs,max,min,floor,round,ceil,hypot,exp,pow,sqrt,atan2,PI}=Math,{mix,ease,hash,noise,dice,add,sub,dot,cross,unit}=tornArmour.maths,mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],TAU=PI*2;
  const KIND={IRON:0,DARK:1,BRONZE:3,BARK:5,LEAF:6,MOSS:7,EARTH:8,GRASS:9};
  class Bag{constructor(){this.P=[];this.N=[];this.Q=[];this.T=[];this.I=[];}
    v(p,n,q,t){const P=this.P;P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.Q.push(q[0],q[1],q[2],q[3]);this.T.push(t[0],t[1],t[2],t[3]);return P.length/3-1;}
    f(a,b,c){this.I.push(a,b,c);}
    get tris(){return this.I.length/3;}}
  // ---------- shapes: all told in u, v, w ----------
  // A flat strip along places, w half as wide, h high, its upper edges broken: [[place, way out] ..].
  function ribbon(b,l,w,h,t,e=.05){let last=null,s=0;l.forEach(([p,n],i)=>{const d=unit(sub(l[min(l.length-1,i+1)][0],l[max(0,i-1)][0])),x=unit(cross(n,d)),X=mul(x,-1);if(i)s+=hypot(...sub(p,l[i-1][0]));const at=(a,c)=>add(add(p,x,a),n,c),q=(a,c,N,k,y)=>b.v(at(a,c),N,[y,s,k,KIND.DARK],t),nl=unit(add(X,n,.25)),nr=unit(add(x,n,.25));
      const r=[q(-w,-.12,nl,.3,-w),q(-w*.90,h,nl,.02,-w),q(-w*.90,h,n,.02,-w),q(0,h*1.04,n,w*.6,0),q(w*.90,h,n,.02,w),q(w*.90,h,nr,.02,w),q(w,-.12,nr,.3,w)];if(last)for(const k of [0,2,3,5]){b.f(last[k],r[k],last[k+1]);b.f(last[k+1],r[k],r[k+1]);}
      if(i===0||i===l.length-1){const N=mul(d,i?1:-1),c=[at(-w,-.12),at(-w*.9,h),at(w*.9,h),at(w,-.12)].map(P=>b.v(P,N,[0,s,.04,KIND.DARK],t));b.f(c[0],c[1],c[2]);b.f(c[0],c[2],c[3]);}last=r;});}
  function rod(b,l,r,n,kind,t){let x=null,long=0,last=null;l.forEach((p,i)=>{const d=unit(sub(l[min(l.length-1,i+1)],l[max(0,i-1)]));x=x?unit(add(x,d,-dot(x,d))):unit(cross(abs(d[1])>.9?[1,0,0]:[0,1,0],d));const y=cross(d,x),q=typeof r==='function'?r(i/(l.length-1)):r;if(i)long+=hypot(...sub(p,l[i-1]));const o=[];for(let m=0;m<=n;m++){const a=m/n*TAU,e=add(mul(x,cos(a)),y,sin(a));o.push(b.v(add(p,e,q),e,[a*q,long,.6,kind],t));}if(last)for(let m=0;m<n;m++){b.f(last[m],last[m+1],o[m]);b.f(o[m],last[m+1],o[m+1]);}last=o;});}
  function dome(b,c,z,r,h,t){const x=unit(cross(abs(z[1])>.9?[1,0,0]:[0,1,0],z)),y=cross(z,x),n=7,R=[[1,-.1],[.86,.55]].map(([q,k])=>{const o=[];for(let m=0;m<n;m++){const a=m/n*TAU,e=add(mul(x,cos(a)),y,sin(a));o.push(b.v(add(add(c,e,r*q),z,h*k),unit(add(mul(e,k<0?1:.8),z,k<0?.2:.75)),[q,k,k<0?.05:.4,KIND.BRONZE],t));}return o;}),top=b.v(add(c,z,h),z,[0,1,.4,KIND.BRONZE],t);for(let m=0;m<n;m++){const e=(m+1)%n;b.f(R[0][m],R[0][e],R[1][m]);b.f(R[1][m],R[0][e],R[1][e]);b.f(R[1][m],R[1][e],top);}}
  function leaf(b,c,d,n,s,t,kind=6){const x=unit(cross(d,n)),q=[[-.5,0],[.5,0],[.5,1],[-.5,1]].map(([a,k])=>b.v(add(add(add(c,x,a*s*.8),d,k*s),n,-k*k*s*.18),unit(add(n,x,a*.7)),[a,k,1,kind],t));b.f(q[0],q[1],q[2]);b.f(q[0],q[2],q[3]);}
  // A cushion of moss along places, out: which way is out; it hangs over by deep, thins out to a ragged hem.
  function cushion(b,l,out,deep,fat,seed){const id=hash(seed,3,9),rows=l.map((p,i)=>{const e=min(1,min(i,l.length-1-i)/2.5),h=deep*(.35+1.1*noise(i*.55,seed,51))*max(.25,e),f=fat*(.55+.9*noise(i*.4,seed,52))*max(.2,e),row=[];for(let k=0;k<=5;k++){const t=k/5,q=add(add(p,out,t<.35?mix(-1.6*fat,f*.7,t/.35):f*(.7+.3*sin((t-.35)*3))*(1-.55*ease(.7,1,t))),[0,1,0],t<.45?f*sin(t/.45*PI*.5)*.9:f*.9-h*pow((t-.45)/.55,1.15));row.push(b.v(q,unit(add(mul(out,.25+t),[0,1,0],1.1-t)),[i*.4,k*.42,k<3?1.4:(5-k)*.6,KIND.MOSS],[id,.95,0,1]));}return row;});for(let i=1;i<rows.length;i++)for(let k=1;k<6;k++){b.f(rows[i-1][k-1],rows[i][k-1],rows[i-1][k]);b.f(rows[i-1][k],rows[i][k-1],rows[i][k]);}}

  // ---------- one plate ----------
  // f: {at(x, y): place, W, H, low(x), edge(x, y), cut(x, y): metres into what is left of it (less than 0: gone), under(place): how far out lies what is behind it there, or null: nothing (it hangs free), thick, nx, ny, corner: [side, height, radius]}.
  // (JERKS: a generator: a great plate takes 20 to 40 ms: a yield after each few rows; its order, and so each number, stays.)
  function* plate(b,R,f,t,own){
    const {W,H,nx,ny,thick}=f,m=nx+1,G=[],STEP=max(1,round(60/m)),[cs,ch,cr]=f.corner||[1,0,0],bx=cs*W,by=H*(ch*2-1);
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let x=mix(-W,W,i/nx),y=mix(H,f.low(x),j/ny);if(cr>0){const d=hypot(x-bx,y-by),r=cr*(1+.35*(noise(atan2(y-by,x-bx)*2.2,own,13)-.5));if(d<r){const k=(r+d/r*.6)/max(.3,d),X=bx+(x-bx)*k;if(abs(X)<W){x=X;y=by+(y-by)*k;}else x=bx-cs*r;}}G.push({x,y,p:f.at(x,y),c:f.cut(x,y),e:max(.02,f.edge(x,y)),F:-1,B:-1});if(i===nx&&j%STEP===0)yield;}
    const g=(i,j)=>G[max(0,min(ny,j))*m+max(0,min(nx,i))].p;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){G[j*m+i].n=unit(cross(sub(g(i,j+1),g(i,j-1)),sub(g(i+1,j),g(i-1,j))));if(i===nx&&j%16===15)yield;}
    // How much of the sun the plates over it keep away there: seen from afar, where no fine shadow is drawn. (Told at every other point.)
    if(f.shade){for(let j=0;j<=ny;j+=2)for(let i=0;i<=nx;i+=2){G[j*m+i].s=f.shade(G[j*m+i].p);if(i+2>nx&&j%4===0)yield;}for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)if(j&1||i&1){const l=[];for(const a of j&1?[-1,1]:[0])for(const c of i&1?[-1,1]:[0])l.push(G[min(ny-ny%2,j+a)*m+min(nx-nx%2,i+c)].s);G[j*m+i].s=l.reduce((a,b)=>a+b)/l.length;}}
    // (Moss and earth where it goes down into his rock.)
    const tell=q=>{const k=f.sunk?f.sunk(q.p):0,l=ease(-.05,-1,q.y/H),d=q.s||0;return [t[0],1,max(0,min(1,t[2]+.2*k+.26*l+.12*d)),max(0,min(1,t[3]+.6*k+.34*l*l+.10*d))];},front=q=>q.F<0?q.F=b.v(q.p,q.n,[q.x,q.y,min(q.e,max(.02,q.c)),KIND.IRON+.4*(q.s||0)],tell(q)):q.F,back=q=>q.B<0?q.B=b.v(add(q.p,q.n,-thick),mul(q.n,-1),[q.x,q.y,.4,KIND.IRON],[t[0],f.backs?.75:.35,min(1,t[2]+.25),0]):q.B;
    const between=(p,q)=>{const k=p.c/(p.c-q.c),o=(a,b)=>a+(b-a)*k;return {x:o(p.x,q.x),y:o(p.y,q.y),p:[0,1,2].map(i=>o(p.p[i],q.p[i])),n:unit([0,1,2].map(i=>o(p.n[i],q.n[i]))),s:o(p.s||0,q.s||0),far:p.c>20||q.c<-20,c:0,e:.02,F:-1,B:-1};},cuts=[];
    const tri=l=>{const n=l.filter(q=>q.c>0).length;if(!n)return;const o=[];for(let i=0;i<3;i++){const p=l[i],q=l[(i+1)%3];if(p.c>0)o.push(p);if(p.c>0!==q.c>0){const e=between(p,q);o.push(e);}}for(let i=2;i<o.length;i++){b.f(front(o[0]),front(o[i-1]),front(o[i]));if(f.backs)b.f(back(o[0]),back(o[i]),back(o[i-1]));}if(n<3){const e=o.filter(q=>q.c===0);if(e.length===2){const i=o.indexOf(e[0]);cuts.push(o[(i+1)%o.length]===e[1]?e:[e[1],e[0]]);}}};
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=G[j*m+i],c=G[j*m+i+1],d=G[(j+1)*m+i],e=G[(j+1)*m+i+1];tri([a,c,e]);tri([a,e,d]);if(i===nx-1&&j%8===7)yield;}
    // Its rim: where it ends of itself, and where it was torn: there one sees how thick it is, and behind it what has gathered there: earth, roots.
    const rim=(p,q,torn,o1,o2)=>{const o=unit(cross(p.n,sub(q.p,p.p))),z=[p,q].map((s,i)=>[b.v(s.p,(i?o2:o1)||o,[s.x,s.y,.02,KIND.IRON],[t[0],1,t[2],t[3]*.4]),b.v(add(s.p,s.n,-thick),(i?o2:o1)||o,[s.x,s.y,.16,KIND.IRON],[t[0],.7,min(1,t[2]+(torn?.15:0)),0])]);b.f(z[0][0],z[0][1],z[1][0]);b.f(z[1][0],z[0][1],z[1][1]);return o;};
    yield;let nth=0;for(const [p0,q0] of cuts){if(++nth%12===0)yield;
      // (Between two points of it small teeth, bent this way and that.)
      const o0=unit(cross(p0.n,sub(q0.p,p0.p))),way=s=>f.way?f.way(s.p):o0,mid=f.way?[.33,.67].map(k=>{const e=(P,Q)=>P.map((v,i)=>v+(Q[i]-v)*k),a=e(p0.p,q0.p),t=.26*max(0,noise(a[0]*2.7,a[1]*2.7+a[2],83)-.3),n=unit(e(p0.n,q0.n));return {x:mix(p0.x,q0.x,k),y:mix(p0.y,q0.y,k),p:add(add(a,o0,t),n,.35*(noise(a[0]*1.9+5,a[1]*1.9,84)-.5)*min(1,t*9)),n,c:0,e:.02,F:-1,B:-1};}):[],line=[p0,...mid,q0];for(let i=1;i<line.length;i++){rim(line[i-1],line[i],true,way(line[i-1]),way(line[i]));if(i>1)b.f(front(p0),front(line[i-1]),front(line[i]));}
      if(!f.under||p0.far)continue;const [p,q]=[p0,q0],s=[p,q].map(s=>{const o=way(s),a=add(add(s.p,s.n,-thick*.9),o,-.22),w=f.under(a),r=[a];for(let k=1;k<=3;k++){const c=[...a];c[2]=a[2]-(a[2]-w+.5)*k/3;const e=.55*(noise(c[0]*.9+c[2]*.4,c[1]*.9,81)-.35)*(k<3?1:.4)-.06*k;c[0]+=o[0]*e;c[1]+=o[1]*e;r.push(c);}return r;}),N=[p,q].map(s=>unit(add(way(s),[0,.25,.2])));
      const V=s.map((r,i)=>r.map((c,k)=>b.v(c,N[i],[c[0]*.8+c[1]*.6,c[2],2,KIND.EARTH],[t[0],[.45,.8,1,1][k],0,.95])));for(let k=1;k<4;k++){b.f(V[0][k-1],V[0][k],V[1][k-1]);b.f(V[1][k-1],V[0][k],V[1][k]);}}
    const ring=[];for(let i=0;i<nx;i++)ring.push(i);for(let j=0;j<ny;j++)ring.push(j*m+nx);for(let i=nx;i>0;i--)ring.push(ny*m+i);for(let j=ny;j>0;j--)ring.push(j*m);for(let k=0;k<ring.length;k++){let p=G[ring[k]],q=G[ring[(k+1)%ring.length]];if(p.c<=0&&q.c<=0)continue;if(p.c<=0)p=between(q,p);else if(q.c<=0)q=between(p,q);rim(p,q,false);if(k%60===59)yield;}yield;
    // Bands of iron on it, beaten from pieces: round its edge, down its middle, across; great rivets, here and there one is gone.
    const on=(x,y)=>{const p=f.at(x,y);return [p,unit(cross(sub(f.at(x,y-.7),f.at(x,y+.7)),sub(f.at(x+.7,y),f.at(x-.7,y))))];},good=(x,y)=>min(f.edge(x,y),f.cut(x,y))>.22,band=(l,w,h,id)=>{let Q=[],s=0;const T=[id,1,.02+.2*hash(own,4,12),t[3]],end=()=>{if(Q.length>2)ribbon(b,Q,w,h,T);Q=[];};for(const [x,y] of l){if(good(x,y)){const q=on(x,y);Q.push(q);if((s+=1.6)>3.3){s=0;if(hash(x*9,y*9+own,14)>.10&&R)dome(R,add(q[0],q[1],h+.01),q[1],(w>1.2*k?.50:.43)*k,.36*k,[hash(x*7,own,15),1,.25,.2+.5*t[3]]);}}else end();}end();};
    const k=f.bands||1.05,D=1.6,c=[];for(let y=H-k;y>f.low(W-k)+k;y-=D)c.push([-W+k,y]);for(let x=-W+k;x<=W-k;x+=D)c.push([x,f.low(x)+k*1.1]);for(let y=f.low(W-k)+k;y<H-k;y+=D)c.push([W-k,y]);band(c,k*.92,.40,hash(own,5,12));yield;{const l=[];for(let x=-W+k;x<=W-k;x+=D)l.push([x,H-k]);band(l,k*.92,.40,hash(own,6,12));}{const l=[];for(let y=H-2.4;y>-H+2;y-=D)l.push([0,y]);band(l,k*1.3,.36,hash(own,7,12));}
    for(const y of [H*.34,-H*.32]){const l=[];for(let x=-W+2.2;x<=W-2.2;x+=D)l.push([x,y-.006*x*x]);band(l,k*.7,.28,hash(own,y|0,12));yield;}
  }

  // ---------- all of it ----------
  function* build(A){
    const {S,q,L,mid}=A,O=[mid[0],mid[1],S.base(mid[0],mid[1])].map(round),bags={},r=dice(19+(A.o.seed||1)),PIECE=[60,56],sun=(s=>s.map(v=>v/hypot(s[0],s[1],1e-6)))(A.o.sun||[.42,.50,.62]);// (sun: aside, up, out: where the sun stands: a metre along his skin each)
    // In pieces, by place; kind: iron, rivet, green.
    const bag=(kind,u,v)=>{const id=kind+' '+floor((u-mid[0])/PIECE[0]+.5)+' '+floor((v-mid[1])/PIECE[1]+.5);return bags[id]||(bags[id]=Object.assign(new Bag,{kind,id}));},top=(u,v,skip)=>A.most(u,v,skip)[0],place=(p,x,y,o=0)=>{const [u,v]=p.uv(x,y);return [u,v,p.out(x,y)+o];},seen=(u,v)=>max(A.rock(u,v),top(u,v));
    for(const p of L){let near=99;for(let a=-1;a<=1;a+=.2)for(let c=-1;c<=1;c+=.2)near=min(near,S.shut(...p.uv(a*p.W,c*p.H)));const fine=near<3,by=L.filter(o=>o!==p&&abs(o.u-p.u)<o.W+p.W+5&&abs(o.v-p.v)<o.H+p.H+5);
      // (What lies wholly in the rock or in the wound is left out: cut.)
      yield;yield* plate(bag('iron',p.u,p.v),bag('rivet',p.u,p.v),{W:p.W,H:p.H,nx:round(p.W*2/(fine?.95:2.1)),ny:round(p.H*2/(fine?1.0:2.3)),thick:A.THICK,low:p.low,edge:p.edge,corner:p.torn,at:(x,y)=>place(p,x,y),
        cut(x,y){const [u,v]=p.uv(x,y),b=S.shut(u,v);return b<4||p.hangs?b:A.ends(u,v,p.far)?-99:min(b,1.5+p.out(x,y)-A.rock(u,v));},way:([u,v])=>[...S.inward(u,v),0],shade([u,v,w]){let k=0;for(const d of [.9,2.2,4.2]){const a=u+sun[0]*d,c=v+sun[1]*d,h=w+sun[2]*d;for(const o of by){const [x,y]=o.loc(a,c);if(abs(x)<o.W&&abs(y)<o.H&&o.edge(x,y)>0)k=max(k,min(1,(o.out(x,y)-h+.35)/.7));}}return max(0,k);},sunk:([u,v,w])=>p.hangs||S.shut(u,v)<15?0:1-ease(.2,3.4,w-A.rock(u,v)),
        under:([u,v,w])=>{let k=S.base(u,v)-.3;for(const o of L){if(o===p||abs(o.u-u)>38||abs(o.v-v)>40)continue;const [x,y]=o.loc(u,v);if(abs(x)<o.W&&abs(y)<o.H&&o.edge(x,y)>0){const e=o.out(x,y);if(e<w-.1)k=max(k,e-.3);}}return k;}},[p.id*.9,1,-.02+.26*hash(p.n,3,12),.30+.42*p.moss],p.n);yield;}
    // ---------- earth: it slid in behind the upper edges and lies there, held together by roots; where nobody comes ----------
    const seats=[];function earth(p,x0,x1,deep,seed){const b=bag('green',p.u,p.v+p.H),n=ceil((x1-x0)/1.1),m=5,rows=[],under=[];for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),e=min(1,min(i,n-i)/3),[u,v,w]=place(p,x,p.H-.2,.25),row=[];let back=max(A.rock(u,v+2.5),top(u,v+2.5,p));if(back>w+3)back=w-1;back=min(back,w-1.2);const span=min(deep,w-back+1),hi=(.9+1.9*noise(x*.16,seed,16))*e;
        for(let k=0;k<=m;k++){const t=k/m,o=w+.35*e-(span*mix(.25,1,sqrt(e))+.35)*t,y=v-.55*(1-t)*(1-e)-1.1*(1-e)+.10+hi*sin(min(1,t*1.15)*PI*.5)+(noise(x*.7,k*.8,seed)-.5)*.45*e+span*.30*t*e-(k===0?.9:0);row.push([u+(noise(x,k,seed+3)-.5)*.4,y,o+(k===0?.1:0)]);}
        rows.push(row);under.push(row.map((q,k)=>{const t=k/m;return [q[0],q[1]-(.25+(1.2+2.6*noise(x*.33,k*.5,seed+8))*sin(PI*min(1,t*.8+.15)))*mix(.15,1,e),q[2]-(k===0?.25:0)];}));if(i%4===2&&e>.8)seats.push([row[2],p,x]);}
      const id=rows.map((q,i)=>q.map((c,k)=>{const N=unit(cross(sub(q[max(0,k-1)],q[min(m,k+1)]),sub(rows[min(n,i+1)][k],rows[max(0,i-1)][k])));return b.v(c,N[1]<0?mul(N,-1):N,[i*1.1,k*.9,2,KIND.EARTH],[hash(seed,1,17),.95,0,1]);})),lo=under.map((q,i)=>q.map((c,k)=>b.v(c,unit([0,-1,.3*(1-k/m)]),[i*1.1,k*.9,2,KIND.EARTH],[hash(seed,2,17),.45,0,.2])));
      for(let i=1;i<=n;i++){for(let k=1;k<=m;k++){b.f(id[i-1][k-1],id[i][k-1],id[i-1][k]);b.f(id[i-1][k],id[i][k-1],id[i][k]);b.f(lo[i-1][k-1],lo[i-1][k],lo[i][k-1]);b.f(lo[i-1][k],lo[i][k],lo[i][k-1]);}for(const k of [0,m]){b.f(id[i-1][k],id[i][k],lo[i-1][k]);b.f(lo[i-1][k],id[i][k],lo[i][k]);}}
      for(let i=1;i<n;i++)for(let k=1;k<4;k++)if(hash(i,k,seed)<.6)for(let a=0;a<4;a++)leaf(b,add(rows[i][k],[r(-.6,.6),-.06,r(-.6,.6)]),unit([r(-.4,.4),1,r(-.4,.5)]),unit([r(-1,1),.1,r(-1,1)]),r(.45,1.1),[r(),1,0,0],KIND.GRASS);
      const hem=rows.map(q=>add(q[1],[0,.15,0]));if(hem.length>4)cushion(b,hem,[0,0,1],2.2+3.2*hash(seed,2,17),.62,seed);}
    for(const [i,p] of L.entries()){for(let k=0;k<2;k++){const a=[-.96,.05][k]+r(0,.1),z=a+r(.75,.95),x0=a*p.W,x1=min(z,.97)*p.W,free=[];
        // (Only where no other plate lies over it, never where one climbs beside it: a shelf one sees is one to stand on.)
        for(let x=x0;x<=x1;x+=.8){const [u,v,w]=place(p,x,p.H-.4);free.push(S.shut(u,v)>13&&top(u,v+.8,p)<w-.2&&w>A.rock(u,v)+.3);}let s=0;while(s<free.length&&!free[s])s++;let e=s;while(e<free.length&&free[e])e++;if((e-s)*.8>3.6)earth(p,x0+s*.8,x0+(e-1)*.8,p.sunk?11:6,i*10+k);}yield;}
    // ---------- trees: small, crooked from the wind ----------
    function tree(c,h,seed){const b=bag('green',c[0],c[1]),q=dice(seed),id=q(),l=[add(c,[0,-.7,0])],tips=[];let d=unit([q(-.35,.35),1,.35*q(.3,1)]);for(let i=0;i<6;i++){d=unit(add(d,[q(-.22,.22),.18,q(-.05,.12)]));l.push(add(l[l.length-1],d,h*.115));}const R=.028*h+.04;rod(b,l,k=>R*(1-.62*k)*(k<.1?1.35:1),6,KIND.BARK,[id,.9,0,.35]);
      for(let i=0;i<9;i++){const at=l[2+floor(q(0,4.99))],a=q(0,6.28),n=[at];let g=unit([cos(a)*.9,q(.15,.9),sin(a)*.9]);for(let k=0;k<3;k++){g=unit(add(g,[q(-.2,.2),q(-.02,.22),q(-.2,.2)]));n.push(add(n[n.length-1],g,h*q(.075,.125)));}rod(b,n,k=>R*.42*(1-.8*k)+.012,4,KIND.BARK,[id,.9,0,.2]);tips.push(n[3],n[2]);}tips.push(l[6],l[5]);
      for(const t of tips){const R2=h*q(.095,.145);for(let i=0;i<24;i++){const n=unit([q(-1,1),q(-.55,1),q(-1,1)]);leaf(b,add(t,[n[0]*R2,n[1]*R2*.72,n[2]*R2]),unit([q(-1,1),q(-.7,.4),q(-1,1)]),unit(add(n,[0,.5,0])),q(.36,.72)*(.6+h*.055),[q(0,.8),.55+.45*max(0,n[1]*.6+.4),0,0]);}}}
    {let n=0;const stood=[];seats.sort((a,z)=>hash(round(a[2]*9),a[1].n,18)-hash(round(z[2]*9),z[1].n,18));for(const [c] of seats){if(n>=(A.o.trees??16))break;if(stood.some(q=>hypot(...sub(q,c))<9))continue;stood.push(c);tree(c,7+5.5*hash(n,1,19),n+40);n++;yield;}}
    // ---------- roots: old and thick; they lie over the plates and hold them; none comes into the wound: one would think it is a hold ----------
    const over=(u,v)=>seen(u,v)+.08,smooth=(u,v)=>(over(u-.8,v)+over(u+.8,v)+over(u,v+.8)+over(u,v-.8)+over(u,v)*2)/6;
    function* root(l,r0,seed,arms){const r=dice(seed),pts=[];for(let i=0;i<l.length-1;i++){const [a,c]=[l[i],l[i+1]],n=max(2,ceil(hypot(c[0]-a[0],c[1]-a[1])/1.2));for(let k=0;k<n;k++){const t=k/n,q=pts.length*1.33;pts.push([mix(a[0],c[0],t)+(noise(q*.10,seed,61)-.5)*5.2*min(1.2,r0+.25)+(noise(q*.31,seed,64)-.5)*1.1*r0,mix(a[1],c[1],t)+(noise(q*.12,seed,62)-.5)*r0*2.4]);}}pts.push(l[l.length-1]);
      let e=pts.findIndex(([u,v])=>S.shut(u,v)<2.5);if(e>=0)pts.length=e;const N=pts.length;if(N<5)return;const low=[];for(const [i,[u,v]] of pts.entries()){low.push(smooth(u,v)+r0*(1-.8*i/(N-1))*.45);if(i%16===15)yield;}const o=[...low];
      // (It lies on what is under it, and where there is nothing it hangs over the gap in a soft bow.)
      for(let n=0;n<40;n++)for(let i=1;i<N-1;i++)o[i]=max(low[i],(o[i-1]+o[i+1])/2);for(let n=0;n<7;n++){const q=[...o];for(let i=1;i<N-1;i++)o[i]=max(low[i]-.12*r0,(q[i-1]+q[i]*1.2+q[i+1])/3.2);}
      const P=pts.map(([u,v],i)=>{const f=min(1,max(0,o[i]-low[i])/1.6);return [u+f*(noise(i*.35,seed,66)-.5)*1.5,v-f*.7+f*(noise(i*.4,seed,67)-.5)*1.1,o[i]+f*(noise(i*.45,seed,68)-.5)*.9];}),T=[];for(let i=0;i<N-1;i++){const [a,b,c,d]=[P[max(0,i-1)],P[i],P[i+1],P[min(N-1,i+2)]];for(const t of [0,.5])T.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));}T.push(P[N-1]);
      rod(bag('green',...P[N>>1]),T,k=>r0*pow(1-.93*k,1.15)*(.80+.55*noise(k*13,seed,63)+.22*noise(k*41,seed,65))+.03,8,KIND.BARK,[r(),.9,0,.45]);yield;
      for(let a=0;a<arms;a++){const i=floor(r(.15,.8)*N),k=i/N,to=r()<.5?-1:1,n=round(r(4,11)),q=[pts[i]];let an=r(.5,1.1)*to;for(let j=0;j<n;j++){const c=q[q.length-1];an*=.86;q.push([c[0]+sin(an)*1.4,c[1]-cos(an)*1.4]);}yield* root(q,r0*(1-.85*k)*.55,seed*7+a,r0>.35&&a<2?1:0);}}
    for(const [l,t] of A.o.roots||[]){yield* root(l,t,round(l[0][0]*7+t*10),5);yield;}
    // ---------- ivy: mats of it creep down from the upper edges; vines over the lower ones ----------
    const near=L.filter(p=>hypot(p.u-mid[0],(p.v-mid[1])*.9)<100),IVY=A.o.ivy??90;for(let i=0;i<IVY;i++){const p=near[floor(r(0,near.length))],cx=r(-1,1)*p.W,cy=p.H-r(-.5,1)*r(2,22),R1=r(1.6,5.2),R2=R1*r(1.2,3.2),m=min(420,round(R1*R2*8)),b=bag('green',...p.uv(cx,cy));for(let k=0;k<m;k++){const a=r(0,6.283),q=pow(r(),.62),x=cx+cos(a)*R1*q+(noise(k*.13,i,95)-.5)*2,y=cy+sin(a)*R2*q;if(p.edge(x,y)<.05)continue;const c=place(p,x,y,.10+.42*(1-q)*r());if(S.shut(c[0],c[1])<.5||top(c[0],c[1],p)>c[2]+.2||A.rock(c[0],c[1])>c[2])continue;leaf(b,c,unit([r(-.8,.8),-1,r(-.05,.45)]),unit([r(-.55,.55),r(0,.7),1]),r(.6,1.2),[r(0,.9),.62+.38*r(),0,0]);if(k%100===99)yield;}yield;}
    function vine(u,v,Lg,seed){const r=dice(seed),pts=[],own=r(),b=bag('green',u,v);let x=u,last=null;for(let s=0;s<=Lg;s+=.6){const y=v-s;x+=(noise(s*.35,seed,41)-.5)*.45;if(S.shut(x,y)<.3)break;let o=seen(x,y)+.25;if(last!==null)o=max(o,last-.2);last=o;pts.push([x,y,o+.05*sin(s*2+seed)]);}if(pts.length<4)return;rod(b,pts,k=>.055*(1-.7*k)+.012,3,KIND.BARK,[own,.9,0,.5]);for(let i=1;i<pts.length;i++)for(let k=0;k<4;k++){const f=r(),p=[0,1,2].map(j=>mix(pts[i-1][j],pts[i][j],f)),n=unit([r(-.7,.7),r(-.1,.7),1]),d=unit([r(-1,1),r(-1,.25),r(-.1,.5)]);leaf(b,add(p,n,.05),d,n,.6*r(.6,1.25),[r(),r(.7,1),0,0]);}}
    for(let i=0;i<(A.o.vines??110);i++){const p=near[floor(r(0,near.length))],x=r(-.9,.9)*p.W,[u,v]=r()<.5?p.uv(x,p.low(x)+1.4):p.uv(x,p.H-.6);vine(u,v+.6,r(3,14),i+300);if(i%2)yield;}
    // Moss on the torn edge, where it looks up: under the wound and in its bays.
    {const P=q.outline,N=P.length;for(let i=0;i<N;i++){const a=P[i],c=P[(i+1)%N],n=S.inward((a[0]+c[0])/2,(a[1]+c[1])/2);if(n[1]<.45)continue;const l=[],m=ceil(hypot(c[0]-a[0],c[1]-a[1])/.6);for(let k=0;k<=m;k++){let u=mix(a[0],c[0],k/m),v=mix(a[1],c[1],k/m);for(let e=0;e<4;e++){const d=S.shut(u,v)-.35,[x,y]=S.inward(u,v);u+=x*d;v+=y*d;}l.push([u,v,top(u,v)-.1]);}if(l.length>4&&hash(i,3,77)<.75){cushion(bag('green',a[0],a[1]),l,[0,0,1],1.1+1.6*hash(i,1,77),.38,i+500);yield;}}}
    yield;
    // ---------- the plates that hang free ----------
    const free=[];for(const [i,s] of [...A.slabs,...A.hangs].entries()){const b=new Bag,at=(x,y)=>[0,1,2].map(k=>s.at[k]+s.x[k]*x+s.y[k]*y+s.z[k]*(.5*A.THICK*.8-.008*x*x)),own=60+i,low=x=>-s.H*(1-.16*pow(abs(x)/s.W,2.4)),[sx,sy,sl]=s.slit||[0,0,0],edge=(x,y)=>min(s.W-abs(x)-.18*noise(y*.8,own,9),s.H-y-.2*noise(x*.8,own,10),(y-low(x))*.93),slit=(x,y)=>{if(!sl)return 9;const k=(y-sy)/sl;return abs(k)>.5?hypot(x-sx,(abs(k)-.5)*sl)-.02:abs(x-sx-.16*(noise(y*1.7,own,91)-.5))-.13*(.35+.65*cos(k*PI))*(.6+.8*noise(y*2.3,own,92));};
      yield* plate(b,b,{W:s.W,H:s.H,nx:round(s.W*2/(sl?.16:.6)),ny:round(s.H*2/(sl?.28:.7)),thick:A.THICK*.8,low,edge,cut:slit,at,backs:true,bands:s.W>4?.7:.45},[.35+.4*hash(i,2,60),1,.22,.62],own);
      // Moss on its head, vines over its face; at its hinge roots hold it.
      const hem=[];for(let x=-s.W+.5;x<=s.W-.4;x+=.55)hem.push(at(x,s.H-.25));if(hem.length>4)cushion(b,hem,unit(add(s.z,[0,.1,0])),s.kind==='hang'?2.6:1.4,.34,own);yield;const n=round(s.W*1.6);for(let k=0;k<n;k++){if(k%3===2)yield;const x0=mix(-s.W+.6,s.W-.6,(k+.5)/n),l=[],Lg=r(.25,.62)*s.H*2;if(sl&&abs(x0-sx)<.7)continue;for(let y=0;y<=Lg;y+=.5)l.push(add(at(x0+.3*sin(y*.8+k),s.H-.3-y),s.z,.16));if(l.length<4)continue;rod(b,l,.035,3,KIND.BARK,[r(),.9,0,.4]);for(const c of l)for(let e=0;e<4;e++)leaf(b,add(c,[r(-.1,.1),r(-.3,.3),r(0,.15)]),unit([r(-1,1),r(-1,.2),r(-.1,.4)]),unit([r(-.6,.6),r(0,.6),1]),r(.28,.6),[r(),1,0,0]);}
      const [a,c]=s.pin=s.kind==='hang'?at(0,s.H-.8):at(s.W-.3,s.H*.5);if(s.kind==='hang')for(let k=0;k<4;k++){// (Four old roots have grown over it and the edge above: by them it hangs.)
        const u1=a+[-3.4,-1.2,1,3.6][k]*1.3,l=[];let v1=c;while(v1<c+30&&S.shut(u1,v1)<1.6)v1+=.3;const far=v1+3+k%2*2,n=9;for(let e=0;e<=n;e++){const t=e/n,y=c+(far-c)*t,g=(v1-c)/(far-c),i=min(1,t/g),u=mix(a+(k-1.5)*.55,u1,i)+.35*sin(e*1.3+k)*sin(PI*i),z=t<g?mix(s.pin[2]+.45,top(u1,v1)+.25,i)-.6*sin(PI*i):top(u,y)+.2;l.push([u,y,z>-1e8?z:l[l.length-1][2]]);}rod(bag('green',a,c+8),l,x=>(k%2?.16:.24)*(1-.4*x),7,KIND.BARK,[r(),.9,0,.5]);}
      else for(let k=0;k<2;k++){const h=[a-.2,c-k*s.H*.42],l=[];for(let e=0;e<=5;e++){const t=e/5,u=h[0]+3.2*t,v=h[1]+1.6*t*t+.25*sin(e*2+k),z=mix(at(s.W-.5,s.H*.5-k*s.H*.42)[2]+.3,top(u,v)+.15,ease(.1,.6,t));l.push([u,v,z>-1e8?z:s.pin[2]]);}rod(b,l,k=>.23*(1-.45*k)*min(1,.25+k*3),7,KIND.BARK,[r(),.9,0,.5]);}
      free.push({...s,bag:b});yield;}
    return {O,pieces:Object.values(bags),free};
  }

  // ---------- what it left on his bare rock ----------
  // A picture over the wound, each dot some decimetres: metres to the edge (more than 0: under the armour), rust that ran down from it, how dark it is under it, how much one still sees that a plate lay there. SIZE: [aside, up, shift, how wide a hole is]: the rows of its rivets.
  // (Under the armour no rust is told, but how far out his smooth surface is: less BASE.)
  const SIZE=[7.5,9.2,905,.17],DOT=.3,BASE=640,UNDER=1.2;
  function* mark(A){const {S,q}=A,X=[floor(q.mid-q.half-16),floor(S.LOW-16)],W=ceil((q.half*2+32)/DOT),H=ceil((S.TOP-S.LOW+32)/DOT),F=new Float32Array(W*H),D=new Float32Array(W*H*4),keep=[...(q.beds||[]).map(b=>[b[0],b[1],b[2]+1.2])];for(let j=0;j<H;j++){for(let i=0;i<W;i++)F[j*W+i]=S.shut(X[0]+(i+.5)*DOT,X[1]+(j+.5)*DOT);if(j%12===11)yield;}
    for(let i=0;i<W;i++){const u=X[0]+(i+.5)*DOT,n1=noise(u/.75,3,31),n2=noise(u/2.1,5,32),long=4+44*pow(n1*.5+n2*.5,2)*2;let t=99,own=0;for(let j=H-1;j>=0;j--){const f=F[j*W+i],v=X[1]+(j+.5)*DOT,k=(j*W+i)*4;if(f>-.3){t=0;own=.35+.75*noise(u/1.1,v/9,33);}else t+=DOT;let free=1;for(const [a,b,c] of keep)free=min(free,ease(c-1,c,hypot(u-a,v-b)));
        D[k]=max(-60,min(60,f));D[k+1]=f>1.1?S.base(u,v)-BASE:free*min(1.2,own*exp(-t/long)*(.30+1.3*ease(.34,.60,n1*.6+n2*.4)));D[k+2]=ease(-2.6,1.2,f);D[k+3]=free*(f>1?.9:max(0,.34+.66*noise(u/11,v/13,35)));}if(i%8===7)yield;}
    return {W,H,D,box:[...X,W*DOT,H*DOT]};}
  // In his rock's shader (rock.js: dress): what comes before it, and what comes in it once its own colour is known.
  const marks={size:SIZE,uniforms:()=>({wMap:{value:null},wBox:{value:new THREE.Vector4(0,0,1,1)},wHome:{value:new THREE.Vector4(0,0,0,-1)},wOut:{value:new THREE.Vector2()}}),
    head:`uniform sampler2D wMap;uniform vec4 wBox,wHome;uniform vec2 wOut;float wDark=1.;\n`,
    // (wOut: its way out, x and z of his part. Under the armour nothing of him is drawn: far away, where he is told coarsely, he would stick out of it.)
    text:`if(wHome.w>=0.&&abs(vI.x-wHome.w)<.4){vec3 q0=(vP-wHome.xyz)*10.;vec3 wp=vec3(q0.x*wOut.y-q0.z*wOut.x,q0.y,dot(q0.xz,wOut));vec2 wt=(wp.xy-wBox.xy)/wBox.zw;if(wt.x>0.&&wt.x<1.&&wt.y>0.&&wt.y<1.&&wp.z>550.){vec4 wm=texture2D(wMap,wt);if(wm.x>1.7&&wp.z<wm.y+LEVEL)wm=vec4(-40.,0.,0.,-9.);/* (deeper than that he is hollow: the way inside: all of it is drawn, and there no plate has left anything) */else if(wm.x>1.7&&wm.x<12.5)discard;float face=smoothstep(.10,.45,dot(vG.xz,wOut));
        wDark=mix(1.,.16,clamp(wm.z,0.,1.));float n1=h1.a-.5,n2=h2.a-.5,n3=b.a-.5,on=step(.02,wm.a),sat=clamp(wm.a+n1*1.3*on+n3*1.5*on,0.,1.)*face;
        // Where a plate sat no rain and no moss came: a little paler, and bare.
        float g0=dot(rock,vec3(.35,.45,.2));rock=mix(rock*.90,rock*vec3(1.06,1.,.93)+vec3(1.,.86,.68)*g0*.05,sat*.75);moss*=1.-.45*sat;
        // The lines on which its rows lay: only here and there still to be seen.
        float rowAt=(wp.y+SHIFT)/UP,row=fract(rowAt+n1*.22+n2*.05),some=smoothstep(.52,.70,c.a*.45+b.a*.55)*sat,line=smoothstep(0.,.02,row)*(1.-smoothstep(.03,.16,row))*some;rock*=1.-.34*line;
        // The holes of its rivets, in rows, each with rust round it and a run of it below.
        float ry=floor(rowAt),rw=fract(rowAt),ux=(wp.x+mod(ry,2.)*.5*SIDE)/SIDE,cx=floor(ux);vec2 h=vec2((fract(ux)-.5)*SIDE,(rw-.42)*UP);float own=fract(sin(dot(vec2(cx,ry),vec2(127.1,311.7)))*43758.5);
        h+=(vec2(fract(own*17.),fract(own*31.))-.5)*.6;float hr=length(h)*(1.+.25*n2),there=step(.30,own)*smoothstep(.08,.30,wm.a+n3*.6)*face,px=max(.02,midFar*dotAt*1.2);
        float hole=(1.-smoothstep(HOLE-px,HOLE+px,hr))*there*min(1.,HOLE/px*1.2),ring=(1.-smoothstep(HOLE*1.1,HOLE*(2.+1.2*own),hr+.12*n2))*there;
        float runs=there*step(h.y,0.)*(1.-smoothstep(.5,.6+3.4*own,-h.y))*(1.-smoothstep(HOLE*.4,HOLE*1.3+.10,abs(h.x+.10*sin(wp.y*2.3+own*9.)+.12*n2)));
        vec3 rust=mix(vec3(.085,.036,.015),vec3(.25,.115,.045),clamp(h2.a*.7+l1*.7-.1,0.,1.));
        float st=clamp(wm.y*(.62+1.5*(run.a-.40)+.9*n2+.5*n1),0.,1.)*face;
        rock=mix(rock,rust*(.55+1.1*l1),clamp(st*1.05+ring*.50+runs*.55,0.,.92));moss*=1.-.6*st;rock=mix(rock,vec3(.006,.005,.004),hole);
      }}\n      `.replace(/SIDE/g,SIZE[0].toFixed(2)).replace(/UP/g,SIZE[1].toFixed(2)).replace(/SHIFT/g,SIZE[2].toFixed(1)).replace(/HOLE/g,SIZE[3].toFixed(3)).replace(/LEVEL/g,(BASE-UNDER).toFixed(1)),
    // (Into his rock's shader: [what is there, what comes in its place].)
    dress(text){const bad=[];for(const [a,b] of [['vec3 col=mix(rock,green,moss*.93);',marks.text+'vec3 col=mix(rock,green,moss*.93);'],['vec3 light=sunCol','sky*=wDark;vec3 light=sunCol']]){if(!text.includes(a))bad.push(a);text=text.replace(a,()=>b);}if(bad.length)console.error('armour: his rock shader has changed: '+bad.join(' | '));return text;}};
  return {build,mark,marks,KIND};
})());

// ==================== the picture ====================
// -> {step(dt), view(camera, body, part), S: {done, ms: what making it took, tris}}. Made while the page loads, some ms of each picture.
tornArmour.look=(scene,level,A,o)=>{
  const T=THREE,{world,cubes,giant,parts}=level.world,U=cubes.U,{q}=A,part=parts.indexOf(q.part),{sin,min,max,abs,hypot}=Math,S={done:false,ms:0,most:0,tris:0,bits:0};
  const [nx,nz]=q.n,[sx,sz]=q.s,to=(u,v,w)=>[nx*w+sx*u,v,nz*w+sz*u];
  // ---------- the look: one for all of it ----------
  const vert=`attribute vec4 q,tell;uniform mat4 here;uniform float time;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;void main(){vec4 f=modelMatrix*vec4(position,1.);if(q.w>5.5&&(q.w<6.5||q.w>8.5)){float a=time*1.3+position.y*.35+tell.x*4.;f.xyz+=vec3(sin(a),.3*sin(a*1.7),cos(a*.8))*.05*q.y;}
      vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;vP=position;vQ=q;vT=tell;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const frag=`uniform sampler2D colorMap,rockNormal,nearMap;uniform mat4 nearMat;uniform float dotAt;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;
      ${giantRock.BARK}
      float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      vec4 G(vec3 p,float s,float w){return textureLod(grainMap,p/(s*16.),max(0.,log2(w*4./s)));}
      vec3 gx,gy;vec4 scan(vec3 q,vec3 w,float s){vec3 X=gx*s,Y=gy*s;q*=s;vec4 r=vec4(0.);
        if(w.x>.08){vec2 n=textureGrad(rockNormal,q.zy,X.zy,Y.zy).xy-.5;r+=vec4(0.,n.y,n.x,dot(textureGrad(colorMap,q.zy,X.zy,Y.zy).rgb,vec3(.4)))*w.x;}
        if(w.y>.08){vec2 n=textureGrad(rockNormal,q.xz,X.xz,Y.xz).xy-.5;r+=vec4(n.x,0.,n.y,dot(textureGrad(colorMap,q.xz,X.xz,Y.xz).rgb,vec3(.4)))*w.y;}
        if(w.z>.08){vec2 n=textureGrad(rockNormal,q.xy,X.xy,Y.xy).xy-.5;r+=vec4(n.x,n.y,0.,dot(textureGrad(colorMap,q.xy,X.xy,Y.xy).rgb,vec3(.4)))*w.z;}return r;}
      float sunny(vec3 n,float baked){float s=shadowed(vW+n*4.+sun*5.,3.);if(s<.01)return s;vec3 q=(nearMat*vec4(vF+n*.10,1.)).xyz;vec2 e=smoothstep(vec2(.5),vec2(.42),abs(q.xy-.5));if(e.x*e.y<=0.||q.z>1.)return s*baked;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.2/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0005,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*mix(baked,a/8.,e.x*e.y);}
      void main(){int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),w=away*dotAt,id=vT.x,open=vT.y,e=vQ.z;vec3 n=normalize(vN),to=normalize(cameraPosition-vW);
        if(s==6||s==9){vec2 p=vec2(vQ.x*2.,vQ.y);float rib=s==9?.16*(1.-p.y):.50*pow(max(0.,sin(3.1416*pow(p.y,.72))),.75)*(1.+.10*sin(p.y*34.+id*30.));if(abs(p.x)>rib*2.*(1.+w*1.5))discard;if(dot(n,to)<0.)n=-n;vec3 c=mix(vec3(.022,.045,.012),vec3(.088,.118,.032),fract(id*7.3)*.75+.25*p.y);c=mix(c,vec3(.17,.145,.040),step(.90,fract(id*13.7))*.8);c*=.75+.35*smoothstep(.0,.10,abs(p.x));if(s==9)c=mix(vec3(.030,.050,.014),vec3(.115,.122,.046),p.y*.7+.3*fract(id*5.));
          float k=sunny(n,1.);vec3 l=nightKey(vW.y)*k*(.70*max(0.,dot(n,sun))+.40*pow(max(0.,dot(-to,sun))*.5+.5,2.))+giantLight(vW,n,open*1.2,0.);gl_FragColor=vec4(show(air(c*l,vW)),1.);return;}
        float mid=1.-smoothstep(120.,190.,away),hither=1.-smoothstep(14.,34.,away);vec4 t1=vec4(0.,0.,0.,.42),t2=vec4(0.,0.,0.,.42),g3=G(vP,.50,w),g4=vec4(0.,0.,0.,.5);
        if(mid>0.){vec3 ax=pow(abs(n),vec3(4.));ax/=ax.x+ax.y+ax.z;gx=dFdx(vP);gy=dFdy(vP);float o=max(0.,log2(w*150.)),i0=floor(o),f0=smoothstep(.35,.65,o-i0),z=exp2(-i0)*.42;vec4 a=f0<.99?scan(vP,ax,z):vec4(0.);if(f0>.01)a=mix(a,scan(vP,ax,z*.5),f0);t1=mix(t1,a,mid);if(hither>0.)t2=scan(vP+1.7,ax,1.5);g4=mix(g4,G(vP.yzx,.13,w),mid);}
        vec4 g1=G(vP+id*31.+g3.xyz*2.6,7.,w),g2=G(vP.zxy+id*17.+g3.xyz*.8,1.9,w);// (g3: so that no square dot of the grain is seen)
        float gloss=0.;vec3 tint=vec3(.6),col=vec3(.1),nl=n;float fr=(g3.a-.5)*.5+(g4.a-.5)*.3,up=n.y;
        if(s<2){float own=s==0?1.:0.,run=textureLod(grainMap,vec3(vP.x/2.2,vP.y/26.,vP.z/2.2)/4.+.3,0.).a,wet=textureLod(grainMap,vec3(vP.x/1.5,vP.y/30.,vP.z/1.5)/4.+.7+g3.xyz*.012,0.).a,old=fract(id*7.31);
          // Iron, beaten: grey and blue; brown where water stands and runs; bright where it is rubbed or cut.
          vec3 a=mix(vec3(.040,.046,.054),vec3(.150,.163,.178),clamp(old*.62+.95*(g2.a-.5)+.7*(g1.a-.5)+.12,0.,1.))*mix(.62,1.08,old);a=mix(a,vec3(.050,.054,.060),(1.-own)*.72);a*=(.55+.62*g3.a+.45*t1.w)*mix(1.,.56,own);
          // (Water runs down in streaks: dark, and brown under each seam and rivet; along every rim it eats deepest.)
          float seam=own*smoothstep(1.7,.1,e+1.1*(g2.a-.5)),streak=smoothstep(.46,.76,wet+.35*(g2.a-.5))*smoothstep(.42,.66,run+.5*(g1.a-.5));a*=1.-.55*streak*own;
          float rust=smoothstep(.49,.68,g1.a*.34+g2.a*.26+run*.40+(vT.z-.30)*.62+fr*.35+.17*seam+.13*streak);vec3 R=mix(vec3(.052,.026,.014),vec3(.158,.080,.040),clamp(g3.a*.8+t1.w*.9-.25,0.,1.));R=mix(R,vec3(.215,.125,.066),smoothstep(.60,.74,g2.a)*.4);col=mix(a,R,rust*.84);
          float worn=own>.5?smoothstep(.17,.02,e+.30*(g2.a-.40)+.18*(g3.a-.5)):.7*smoothstep(.07,.01,e+.16*(g2.a-.40)+.08*(g3.a-.5)),cut=0.;
          if(own>.5&&away<130.){vec2 q=vQ.xy;for(int i=0;i<2;i++){float fi=float(i),h=h1(vec2(id*91.+fi,3.)),an=.5+h*1.6;vec2 d=vec2(cos(an),sin(an)),m=q-vec2((h1(vec2(id*37.,fi))-.5)*3.4,-1.5-4.2*h1(vec2(id*53.,fi+5.)));float x=abs(dot(m,vec2(-d.y,d.x)))+.03*(g3.a-.5),y=abs(dot(m,d)),L=.5+1.3*h;if(h>.68)cut=max(cut,(1.-smoothstep(.015+w*.3,.06+w*.7,x))*(1.-smoothstep(L*.6,L,y)));}}
          col=mix(col,vec3(.30,.305,.30)*(.60+.75*t1.w+.25*g4.a),max(worn*(1.-.62*rust)*mix(.42,.66,own),cut*.36));
          gloss=mix(.30,.36,1.-own)*(1.-.86*rust)+.20*worn;tint=vec3(.62,.67,.74);nl=normalize(n-(g2.xyz*.10+g3.xyz*(.14+.10*rust)+g4.xyz*(.05+.12*rust))+t1.xyz*(.30+.9*rust));}
        else if(s==3){col=mix(vec3(.050,.034,.018),vec3(.170,.108,.048),g3.a*.8+t1.w*.5)*(.7+.6*g2.a);float gr=smoothstep(.46,.66,g1.a*.4+g2.a*.6);col=mix(col,vec3(.060,.125,.098)*(.6+.9*g3.a),gr*.72);col=mix(col,vec3(.46,.31,.135)*(.7+.5*t1.w),smoothstep(.30,.0,e+.35*(g3.a-.4))*.75);gloss=(1.-.75*gr)*.8;tint=vec3(.95,.64,.34);nl=normalize(n-(g3.xyz*.14+g4.xyz*.08));}
        else if(s==5){vec3 g;float k=bark(vec3(vQ.x*3.,vQ.y*3.,id*9.),max(w*3.,.02),g);col=mix(vec3(.022,.016,.011),vec3(.140,.106,.075),clamp(k*.62+t1.w*.55-.05,0.,1.))*(.75+.5*g2.a);nl=normalize(n-(g-dot(g,n)*n)*.65+t1.xyz*.6);float m=smoothstep(.50,.72,up*.45+g2.a*.6+g1.a*.2+(vT.w-.4)*.5);col=mix(col,mix(vec3(.030,.050,.013),vec3(.082,.100,.032),g3.a),m*.85);}
        else if(s==7){if(e<1.&&g3.a*.50+g4.a*.22+g2.a*.28<.62-.62*e)discard;float b=clamp(.5+1.5*(g3.a-.5)+1.3*(g4.a-.5),0.,1.);col=mix(vec3(.018,.032,.009),vec3(.090,.108,.032),b*.75+.30*(g2.a-.3))*(.72+.5*g1.a);col=mix(col,vec3(.125,.108,.048)*(.5+.8*b),smoothstep(.56,.70,g1.a*.5+g2.a*.5)*.7);nl=normalize(n-g2.xyz*.45-g3.xyz*.75-g4.xyz*.45);}
        else{col=mix(vec3(.050,.034,.021),vec3(.165,.118,.074),clamp(t1.w*1.1+.5*(g2.a-.5),0.,1.))*(.6+.7*g3.a);nl=normalize(n+t1.xyz*1.8-g3.xyz*.4-g2.xyz*.3);float m=smoothstep(.44,.60,up*.40+g2.a*.45+g1.a*.30+(vT.w-.9)*.3);col=mix(col,mix(vec3(.022,.038,.011),vec3(.086,.100,.032),g3.a*.6+g4.a*.4),m*.92);nl=normalize(mix(nl,n-g3.xyz*.7-g4.xyz*.4,m*.8));}
        // Moss on what looks up, and where the wind does not come.
        if(s<4){float m=smoothstep(.55,.70,g1.a*.40+g2.a*.38+fr*.45+.30*max(0.,up)+(vT.w-.35)*.55);vec3 M=mix(vec3(.020,.034,.010),vec3(.078,.092,.030),clamp(g3.a*.7+g4.a*.5-.1,0.,1.))*(.7+.6*g2.a);col=mix(col,M,m*.95);gloss*=1.-m;nl=normalize(mix(nl,normalize(n-g3.xyz*.5-g4.xyz*.35),m));}
        col*=mix(1.,.46+1.30*t2.w,hither);nl=normalize(nl+t2.xyz*.75*hither);if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);
        float k=sunny(n,s==0?1.-clamp(vQ.w/.4,0.,1.)*.9:1.),sk=mix(.10,1.,open)*mix(1.55,1.15,smoothstep(60.,400.,away));vec3 c=col*giantLight(vW,nl,sk,k*mix(.5,1.,open)),r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.),ry=smoothstep(-.35,.6,r.y),sp=max(0.,dot(r,sun));
        c+=gloss*(mix(vec3(.12,.11,.08)*day,skyCol*1.05,ry)*mix(tint*.22,vec3(.55),fz)*sk*.55+tint*nightKey(vW.y)*k*(.045*pow(sp,5.)+.30*pow(sp,30.)));gl_FragColor=vec4(show(air(c,vW)),1.);}`;
  const mat=world.shader({side:T.DoubleSide,uniforms:{here:U.here,eyeW:U.eyeW,colorMap:U.colorMap,rockNormal:U.rockNormal,nearMap:U.nearMap,nearMat:U.nearMat,dotAt:U.dotAt,time:world.U.time},vertexShader:vert,fragmentShader:frag});mat.fragmentShader=giantCubes.eyes(mat.fragmentShader);mat.name='armour';if(!scene)return mat;/* JERKS: only its shader is wanted */
  const lit=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute vec4 q;varying vec4 vQ;void main(){vQ=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec4 vQ;void main(){if(vQ.w>5.5&&vQ.w<6.5){vec2 p=vec2(vQ.x*2.,vQ.y);if(abs(p.x)>pow(max(0.,sin(3.1416*p.y)),.75))discard;}if(vQ.w>6.5&&vQ.w<7.5&&vQ.z<.35)discard;gl_FragColor=vec4(1.);}'});
  // ---------- its pieces ----------
  const root=new T.Group(),shade=new T.Group(),O=A.O=[Math.round(A.mid[0]),Math.round(A.mid[1]),Math.round(A.S.base(...A.mid))],P0=to(...O);root.matrixAutoUpdate=shade.matrixAutoUpdate=false;root.visible=shade.visible=false;root.name='armour';scene.add(root);cubes.shades.add(shade);
  const geometry=function*(b,m){const n=b.P.length/3,p=new Float32Array(n*3),N=new Int8Array(n*4),t=new Uint8Array(n*4),g=new T.BufferGeometry();for(let i=0;i<n;i++){const k=i*3,a=to(b.P[k]-m[0],b.P[k+1]-m[1],b.P[k+2]-m[2]),c=to(b.N[k],b.N[k+1],b.N[k+2]);for(let j=0;j<3;j++){p[k+j]=a[j];N[i*4+j]=c[j]*127;}for(let j=0;j<4;j++)t[i*4+j]=max(0,min(255,b.T[i*4+j]*255));if(i%6000===5999)yield;}
    yield;const Q=new Float32Array(b.Q);yield;const I=n>65535?new Uint32Array(b.I):new Uint16Array(b.I);yield;
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('q',new T.BufferAttribute(Q,4));g.setAttribute('tell',new T.BufferAttribute(t,4,true));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return g;};
  /* (JERKS: both are generators: a piece has up to 60,000 points) */const put=function*(b,m,cast){const g=yield* geometry(b,m),o=new T.Mesh(g,mat),s=cast?new T.Mesh(g,lit):null;for(const e of [o,s])if(e){e.position.set(...to(m[0]-O[0],m[1]-O[1],m[2]-O[2]));e.updateMatrix();}o.renderOrder=-2;/* (before his rock: what it hides is not painted) */root.add(o);if(s)shade.add(s);S.tris+=b.tris;return {o,s};};
  // (One small piece at once: so its shader is made with all the others, behind the bar.)
  {const b={P:[0,0,0,0,0,0,0,0,0],N:[0,0,1,0,0,1,0,0,1],Q:new Array(12).fill(0),T:new Array(12).fill(0),I:[0,1,2],tris:1};for(const _ of put(b,O,true));}
  // What it left on his rock.
  const own1=o.marks||U;/* FRAME: marks: each part's own; the frame tells his rock those of the part one is on */{const h=giant.uniforms.home.value[part];if(own1.wHome)own1.wHome.value.set(h.x,h.y,h.z,-1);if(own1.wOut)own1.wOut.value.set(nx,nz);}
  const swings=[];
  const work=(function*(){
    if(A.fill)yield* A.fill();// FRAME
    const m=yield* tornArmour.mark(A),d=new Uint16Array(m.D.length),half=T.DataUtils.toHalfFloat;for(let i=0;i<d.length;i++){d[i]=half(m.D[i]);if(i%40000===39999)yield;}const t=new T.DataTexture(d,m.W,m.H,T.RGBAFormat,T.HalfFloatType);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;own1.wMap.value=t;own1.wBox.value.set(...m.box);own1.wHome.value.w=part;yield;
    const all=yield* tornArmour.build(A);yield;for(const b of all.pieces){yield* put(b,O,b.kind!=='rivet');yield;}
    for(const f of all.free){const e=yield* put(f.bag,f.pin,true);if(f.kind==='hang')swings.push({f,e,a:.03,v:0,b:0,w:0,own:swings.length*1.7,base:e.o.quaternion.clone(),rest:0});yield;}
  })();
  function run(ms){if(S.done)return;const t0=performance.now();let t=t0;for(;;){const r=work.next(),n=performance.now();S.most=max(S.most,n-t);t=n;S.bits++;if(r.done){S.done=true;break;}if(n-t0>ms)break;}S.ms+=performance.now()-t0;}
  // ---------- the ones that swing ----------
  const M=new T.Matrix4(),Q1=new T.Quaternion(),Q2=new T.Quaternion(),Z=new T.Vector3(...to(0,0,1)),X=new T.Vector3(...to(1,0,0)),say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};let body=null,time=0;
  function step(dt){
    run(body&&body.S.wait?14:4);if(!body||!swings.length)return;time+=dt;const D=body.jolts&&body.S.walk.rate>0?body.jolts.M.S.drag:null,side=D?D[0]*sx+D[2]*sz:0,out=D?D[0]*nx+D[2]*nz:0;
    // A plate as high as a house swings slowly: his steps push it, the wind keeps it from ever being quite still.
    for(const s of swings){const g=13/(s.f.H*1.35);for(let left=min(.1,dt);left>1e-5;){const t=min(left,1/60);left-=t;s.v+=(-g*sin(s.a)-.10*s.v+side*.0065+.010*sin(time*.61+s.own))*t;s.a+=s.v*t;s.w+=(-g*1.3*s.b-.35*s.w+out*.004)*t;s.b=max(-.03,min(.16,s.b+s.w*t));}
      Q1.setFromAxisAngle(Z,s.a);Q2.setFromAxisAngle(X,-s.b);s.e.o.quaternion.copy(Q2).multiply(Q1);s.e.o.updateMatrix();if(s.e.s){s.e.s.quaternion.copy(s.e.o.quaternion);s.e.s.updateMatrix();}
      s.rest-=dt;if(abs(s.v)>.09&&s.rest<0){s.rest=2.5;say('pegCreak',.25);}}
  }
  function view(camera,b,mine){body=b;run(b.S.wait?14:2);const n=b.near.parts.get(mine),on=!!(n&&n.back&&n.e);root.visible=shade.visible=on;if(!on)return;M.copy(n.back).multiply(new T.Matrix4().makeTranslation(...P0));root.matrix.copy(M);shade.matrix.copy(M);root.matrixWorldNeedsUpdate=shade.matrixWorldNeedsUpdate=true;}
  return {step,view,S,root,shade,mat,swings,run};
};
if(typeof module!=='undefined')module.exports={tornArmour};
