'use strict';
// HIS ROCK AT YOUR SIZE (?level=full). His mesh is made for looking at from kilometres away: triangles 15 to 60 m wide, pushed out by a relief on the graphics card.
// Near you this makes the same surface again, finer: a field (metres to the nearest rock, below 0 in it) in cubes round you, from which both the drawing and
// the climbing (caveKit, cave.js) are made. All of it follows from the place alone: the same place always has the same rock.
// giantSkin.make(G): the pure part, runs in Node, in a worker and here. G: the heights of his grain (giant.js: giantGrain), 64 x 64 x 64.
//   .relief: as on the graphics card. .rock(d,x,y,z,..): the finer layers on a far distance d. .cube(job): one cube: {V: its field, or null: nothing near, mesh..}.
// giantSkin.index(o): his triangles sorted by place, so that a cube finds its own; .near(part,box) -> what cube() wants.
// Lengths: metres, seen from the part's joint (his own units are 10 m). q: his own units, as he stands still, as in his shader.
const giantSkin=(()=>{const all=()=>{
  // CELLS a side of a cube; CELL: how fine, by level (m): level 0 near you, for hands and feet; the others only to be seen (3, 4: middle.js, out to some 400 m). FAR: so far from the rock it is still told (m).
  const CELLS=64,CELL=[.25,.5,1,2,4],FAR=8,TRI=28;   // TRI: numbers for a triangle: 3 x (place, normal, open, tone, sky), its stone
  const wide=l=>CELLS*CELL[l],step=l=>l>2?l>3?2:4:8,round=l=>FAR+step(l)*CELL[l]*1.9;   // step: so many cells between two places where the far surface is measured

  function make(G){
    const {floor,abs,min,max,sqrt,hypot,ceil}=Math;
    // His grain: soft lumps, 0..1; the same numbers as the texture on the graphics card gives.
    const grain=(x,y,z)=>{x=x*4-.5;y=y*4-.5;z=z*4-.5;const X=floor(x),Y=floor(y),Z=floor(z),u=x-X,v=y-Y,w=z-Z,a=X&63,b=X+1&63,c=(Y&63)<<6,d=(Y+1&63)<<6,e=(Z&63)<<12,f=(Z+1&63)<<12,U=1-u,V=1-v;
      return ((G[e|c|a]*U+G[e|c|b]*u)*V+(G[e|d|a]*U+G[e|d|b]*u)*v)*(1-w)+((G[f|c|a]*U+G[f|c|b]*u)*V+(G[f|d|a]*U+G[f|d|b]*u)*v)*w;};
    const ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
    // The relief that giant.js pushes out (its RELIEF), in his units.
    const relief=(x,y,z,s,k)=>{x*=k;y*=k;z*=k;const a=grain(x/15+11,y/44+11,z/15+11),b=grain(x/6.3+3,y/6.3+3,z/6.3+3),c=grain(x/3.4+8,y/2.2+8,z/3.4+8),w=grain(x/33+s*9,y/33+s*9,z/33+s*9),r=abs(2*a-1),h=(x*.42*Math.sin(s*41)+y+z*.42*Math.cos(s*57)+15*w+2.5*b)/(6.5+4*(s*7-floor(s*7))),f=h-floor(h),up=ease(0,.72,f)-ease(.80,1,f),led=1.5*ease(.35,.65,grain(x/21+4,y/21+4,z/21+4));return (4.2*(r-.45)+1.9*(b-.5)+.6*(c-.5)+led*(up-.5))/k;};

    // ---------- the finer layers ----------
    const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
    const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
    // Blocks the rock has broken into, jx x jy x jz m, each standing out by up to 1 more or less than its neighbours. B.h: how far it stands out here (0..1): a block's top is a sharp edge, but under it
    // the rock leans out softly, so that one who climbs up does not hang under a roof; B.e: how far from the nearest crack (m, roughly).
    // c: where the eight blocks round the last place are kept (points come in rows, most ask for the same ones).
    const B={h:0,e:0},near2=new Float64Array(8),up8=new Float64Array(8),kept=()=>({i:1e9,j:0,k:0,x:new Float64Array(8),y:new Float64Array(8),z:new Float64Array(8),q:new Float64Array(8)}),BIG=kept(),SMALL=kept();
    function blocks(x,y,z,jx,jy,jz,s,tall,c){
      const X=x/jx+s,Y=y/jy-s,Z=z/jz+s*.37,i=floor(X-.5),j=floor(Y-.5),k=floor(Z-.5),size=(jx+jy+jz)/3;let a=9,b=9;
      if(c.i!==i||c.j!==j||c.k!==k){c.i=i;c.j=j;c.k=k;for(let n=0;n<8;n++){const I=i+(n&1),J=j+(n>>1&1),K=k+(n>>2),h=hash(I,J,K);c.x[n]=I+.2+.6*h;c.y[n]=J+.2+.6*(h*57.3%1);c.z[n]=K+.2+.6*(h*917.7%1);c.q[n]=h*1311.7%1;}}
      for(let n=0;n<8;n++){const u=c.x[n]-X,v=c.y[n]-Y,w=c.z[n]-Z,d=sqrt(u*u+v*v+w*w);near2[n]=d;up8[n]=v;if(d<a){b=a;a=d;}else if(d<b)b=d;}
      let h=0;for(let n=0;n<8;n++){const e=(near2[n]-a)*size*.7,q0=c.q[n];if(q0-e*.8/tall<=h)continue;const v=up8[n]/(near2[n]+.05),q=q0-e*(v>0?v>.5?.8:2.6-3.6*v:2.6-3.4*v)/tall;if(q>h)h=q;}
      B.h=h;B.e=(b-a)*size*.7;
    }
    // Ledges: the rock lies in layers P m thick; each stands out over the one below it by up to D m, here more, there not at all. S: how high in the layers.
    // Back: the distance d with them on it. The top of each is a floor, its face leans out a little.
    function ledges(d,x,z,S,P,D,wide,lo,hi,s){
      const k=floor(S/P),v=S-k*P,up=D*ease(lo,hi,grain(x/wide+s,k*.731+s,z/wide)),low=D*ease(lo,hi,grain(x/wide+s,(k-1)*.731+s,z/wide)),r=v/P;
      return min(d-up*r*sqrt(r),smax(d-low,v,.3));
    }
    // d: metres to the far surface; x, y, z: where; hx, hy, hz: his joint as he stands still (his units); tone: its stone's own number; ny: how much it looks up; k: how close the hands' own scale is wanted (0: far cubes leave the smallest out).
    // low: how high over the sole of a foot: there it has steps all round, 2.5 m apart, however deep it stands in the ground.
    function rock(d,x,y,z,hx,hy,hz,tone,ny,fine,low=1e9,C=0){   // C: how wide its cells are, where that is more than a metre: what is smaller than two of them is left out
      const qx=hx+x*.1,qy=hy+y*.1,qz=hz+z*.1;
      const b=grain(qx/26+3,qy/38+3,qz/26+3),c=grain(qx/7+5,qy/7+5,qz/7+5),zone=grain(qx/11+40,qy/11+40,qz/11+40),flat=ease(.5,.88,ny);
      // How high in its layers: they lean as on the graphics card, only less.
      const S=10*((qx*.42*Math.sin(tone*41)+qz*.42*Math.cos(tone*57))*.5+qy+5*b+1.2*c)+1.2*grain(x/9,y/9,z/9);
      // Big soft forms, then hard ones.
      const m=grain(x/17+7,y/21+7,z/17+7),n=grain(x/6.1+2,y/7.3+2,z/6.1+2);
      d-=(1.9*(m-.5)+1.1*(abs(2*n-1)-.45))*(1-.55*flat);
      d=ledges(d,x,z,S,27,2.7*(1-.7*flat),19,.32,.54,3.3);
      d=ledges(d,x,z,S+3.1*tone,8.3,1.7*(1-.75*flat),12,.31,.47,8.8);
      if(low<150&&C<2)d=ledges(d,x,z,low+1.6*grain(x/19+5,.5,z/19+5),2.5,1.15*(1-.7*flat)*ease(150,125,low),9,.12,.34,15.5);
      // Broken into blocks, more here, less there; a crack round each.
      const k=ease(.34,.62,zone)*(1-.5*flat);
      if(k>.01&&C<4){blocks(x,y+.12*x,z,5.2,7.4,5.2,1.7,1.3,BIG);d-=k*(1.3*(B.h-.6)-.32*(1-ease(0,.5,B.e)));}
      // Chimneys: long cracks one can get into.
      const g=abs(grain(x/38+9,y/95+9,z/38+9)-.5)*38*.62;if(g<2.2)d+=2.1*(1-ease(.35,1.5,g))*(1-flat);
      if(fine>0){
        blocks(x,y,z,1.45,1.15,1.45,5.1,.3,SMALL);d-=fine*(.30*(B.h-.6)*(.5+.5*(1-k))-.08*(1-ease(0,.16,B.e)));
        d-=fine*.17*(grain(x/.83,y/.83,z/.83)-.5);
      }
      return d;
    }
    const REACH=[8.1,2.9],THIN=.9,SHELL=.3;   // so far at most rock() moves the surface: out, in (m)

    // ---------- distances ----------
    // From (x,y,z) to triangle t of T: R.d how far, R.s which side (its sign, and how squarely), R.u, R.v where on it.
    const R={d:0,s:0,u:0,v:0};
    function reach(T,t,x,y,z){
      const ax=T[t],ay=T[t+1],az=T[t+2],ex=T[t+9]-ax,ey=T[t+10]-ay,ez=T[t+11]-az,fx=T[t+18]-ax,fy=T[t+19]-ay,fz=T[t+20]-az,px=x-ax,py=y-ay,pz=z-az;
      const a=ex*ex+ey*ey+ez*ez,b=ex*fx+ey*fy+ez*fz,c=fx*fx+fy*fy+fz*fz,d=ex*px+ey*py+ez*pz,e=fx*px+fy*py+fz*pz,D=a*c-b*b;let u=(c*d-b*e)/D,v=(a*e-b*d)/D;
      if(!(u>=0&&v>=0&&u+v<=1)){
        // Outside: the nearest of the three sides.
        let best=1e30,U=0,W=0;
        let k=max(0,min(1,d/a)),q=(ex*k-px)**2+(ey*k-py)**2+(ez*k-pz)**2;if(q<best){best=q;U=k;W=0;}
        k=max(0,min(1,e/c));q=(fx*k-px)**2+(fy*k-py)**2+(fz*k-pz)**2;if(q<best){best=q;U=0;W=k;}
        k=max(0,min(1,((fx-ex)*(px-ex)+(fy-ey)*(py-ey)+(fz-ez)*(pz-ez))/(a+c-2*b)));q=(ex+(fx-ex)*k-px)**2+(ey+(fy-ey)*k-py)**2+(ez+(fz-ez)*k-pz)**2;if(q<best){U=1-k;W=k;}
        u=U;v=W;
      }
      const dx=px-ex*u-fx*v,dy=py-ey*u-fy*v,dz=pz-ez*u-fz*v,l=sqrt(dx*dx+dy*dy+dz*dz),nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx;
      R.d=l;R.s=(dx*nx+dy*ny+dz*nz)/((sqrt(nx*nx+ny*ny+nz*nz)||1)*(l||1));R.u=u;R.v=v;
    }
    // A round limb: from a (radius ra) to b (rb). P: 8 numbers.
    function limb(P,o,x,y,z){const ex=P[o+4]-P[o],ey=P[o+5]-P[o+1],ez=P[o+6]-P[o+2],px=x-P[o],py=y-P[o+1],pz=z-P[o+2],k=max(0,min(1,(ex*px+ey*py+ez*pz)/(ex*ex+ey*ey+ez*ez)));return sqrt((px-ex*k)**2+(py-ey*k)**2+(pz-ez*k)**2)-(P[o+3]+(P[o+7]-P[o+3])*k);}

    // How far it is to a shell: the nearest of some of the triangles M (their numbers; null: all); never told as more than `most` m. (One whose box is farther off than the nearest so far is not asked.)
    const off=(a,b,c,v)=>{const l=a<b?a<c?a:c:b<c?b:c,h=a>b?a>c?a:c:b>c?b:c;return v<l?l-v:v>h?v-h:0;};
    const NONE=[],Y=new Float64Array(27);
    function shell(M,l,x,y,z,most=FAR){let d=most*most;for(let q=0,n=l?l.length:M.length/9;q<n;q++){const t=l?l[q]:q*9,a=off(M[t],M[t+3],M[t+6],x),b=off(M[t+1],M[t+4],M[t+7],y),c=off(M[t+2],M[t+5],M[t+8],z);if(a*a+b*b+c*c>=d)continue;for(let k=0;k<3;k++){Y[k*9]=M[t+k*3];Y[k*9+1]=M[t+k*3+1];Y[k*9+2]=M[t+k*3+2];}reach(Y,0,x,y,z);if(R.d*R.d<d)d=R.d*R.d;}return sqrt(d);}

    // ---------- one cube ----------
    // job: {level, at: [its corner, m], home: [his joint, his units], sole: how high the sole is there, if it is a foot's (m), T: triangles near it (TRI numbers each), deep: the stones its middle lies in, sheets: those that are only a sheet (index: about), limbs: roots, trunks (8 numbers each), metal: triangles of his machines (9 each, metal.js): shells, SHELL m thick to either side}.
    // Back: {V: (CELLS+3)^3 distances from one cell before its corner on, or null with only air (or only rock) in it, pos, nor, base, gap, info, idx: its face}.
    // base, gap: the way out of the far surface and how far this point is from it: so it can sink back into it with distance.
    const N=CELLS+3,NN=N*N,O=N+2,OO=O*O,near=new Float32Array(O*OO);   // (made with a cell more all round, O: so that side by side they come out quite the same)
    function cube(job){
      const wall=job.wall?journeyRock.at(job.wall):null;   // JOURNEY: here his rock is a wall made for climbing (journey-rock.js)
      const {level,at,home:[hx,hy,hz],T}=job,C=CELL[level],L=step(level),W=C*L,n=CELLS/L+3,nn=n*n,x0=at[0]-2*C,y0=at[1]-2*C,z0=at[2]-2*C,sole=job.sole??-1e9,limbs=job.limbs&&job.limbs.length?job.limbs:null,fine=level?level>1?0:.5:1;
      // Coarse first: every 8th cell (of the far levels every 4th, every 2nd), from one step before the corner: how far each stone is, and its nearest triangle.
      const lx=at[0]-W,ly=at[1]-W,lz=at[2]-W,stones=new Map(),far=FAR+W*.9;
      for(let t=0;t<T.length;t+=TRI){
        let s=stones.get(T[t+27]);if(!s){stones.set(T[t+27],s={d:new Float32Array(n*nn).fill(far),t:new Int32Array(n*nn).fill(-1),q:new Float32Array(n*nn),tone:T[t+7]});}
        const i0=max(0,ceil((min(T[t],T[t+9],T[t+18])-far-lx)/W)),i1=min(n-1,floor((max(T[t],T[t+9],T[t+18])+far-lx)/W)),j0=max(0,ceil((min(T[t+1],T[t+10],T[t+19])-far-ly)/W)),j1=min(n-1,floor((max(T[t+1],T[t+10],T[t+19])+far-ly)/W)),k0=max(0,ceil((min(T[t+2],T[t+11],T[t+20])-far-lz)/W)),k1=min(n-1,floor((max(T[t+2],T[t+11],T[t+20])+far-lz)/W));
        for(let j=j0;j<=j1;j++)for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){const o=j*nn+k*n+i,was=abs(s.d[o]);reach(T,t,lx+i*W,ly+j*W,lz+k*W);
          // (On an edge both sides are as near: the one that is seen more squarely knows which side it is.)
          if(R.d<was-1e-3||R.d<was+1e-3&&abs(R.s)>s.q[o]){s.d[o]=R.s<0?-R.d:R.d;s.t[o]=t;s.q[o]=abs(R.s);}}
      }
      const metal=job.metal&&job.metal.length?job.metal:null;if(!stones.size&&!limbs&&!metal&&!wall)return {V:null,inside:false};
      // Where a stone is too far away to be told: outside or inside, as most corners round that room are; if none is near enough, as the cube's middle is (job.deep: the stones it lies in). But where that middle is known to lie in no stone it is never rock, whatever the corners say.
      // (Before, all went by the corners: his thigh is an open tube at the knee, the corners at its rim see it from within, and 32 m of plain air before it became rock, 50 m away from him: whoever climbed at the knee was in it.)
      const MID=(n>>1)*(nn+n+1);
      const list=[...stones.values()],room=[];for(const [r,s] of stones){s.deep=!!job.deep&&job.deep.includes(r);
        // (A sheet, two faces back to back, has no inside: it is THIN m thick to either side.)
        s.sheet=!!job.sheets&&job.sheets.includes(r);if(s.sheet)for(let q=0;q<n*nn;q++)s.d[q]=abs(s.d[q])-THIN;}
      for(const s of list)if(!s.sheet)for(let q0=0;q0<n*nn;q0++){if(s.t[q0]!==-1)continue;let vote=0;room.length=0;room.push(q0);s.t[q0]=-2;
        for(let h=0;h<room.length;h++){const q=room[h],i=q%n,k=(q/n|0)%n,j=q/nn|0,to=p=>{if(s.t[p]===-1){s.t[p]=-2;room.push(p);}else if(s.t[p]>=0)vote+=s.d[p]<0?-1:1;};if(i)to(q-1);if(i<n-1)to(q+1);if(k)to(q-n);if(k<n-1)to(q+n);if(j)to(q-nn);if(j<n-1)to(q+nn);}
        if((vote<0||!vote&&s.deep)&&!(job.deep&&!s.deep&&room.includes(MID)))for(const q of room)s.d[q]=-s.d[q];}
      const best={s:null,d:0};
      // The far surface at a point: metres, and which stone (best).
      function plain(x,y,z){
        const a=(x-lx)/W,b=(y-ly)/W,c=(z-lz)/W,i=max(0,min(n-2,floor(a))),j=max(0,min(n-2,floor(b))),k=max(0,min(n-2,floor(c))),u=a-i,v=b-j,w=c-k,o=j*nn+k*n+i;let d=1e9;best.s=null;
        for(const s of list){const D=s.d,e=((D[o]*(1-u)+D[o+1]*u)*(1-w)+(D[o+n]*(1-u)+D[o+n+1]*u)*w)*(1-v)+((D[o+nn]*(1-u)+D[o+nn+1]*u)*(1-w)+(D[o+nn+n]*(1-u)+D[o+nn+n+1]*u)*w)*v;if(!best.s){d=e;best.s=s;}else{if(e<d)best.s=s;d=smin(d,e,2.5);}}
        return best.d=d;
      }
      // How much the far surface looks up here.
      const upness=(x,y,z)=>max(-1,min(1,(plain(x,y+W*.4,z)-plain(x,y-W*.4,z))/(W*.8)));
      let plates=null;const field1=(x,y,z,ny,own)=>{
        const d=plain(x,y,z);let f=d<REACH[0]+.5&&d>-REACH[1]-.5?rock(d,x,y,z,hx,hy,hz,best.s?best.s.tone:.5,ny,fine,y-sole,level>2?C:0):d>0?d-REACH[0]*.9:d+REACH[1]*.9;
        if(own)for(const o of own){const l=limb(limbs,o,x,y,z);if(l<4)f=smin(f,l<1.2&&limbs[o+3]>1?l-.10*(grain(x/.9,y/3.1,z/.9)-.5)-.22*(grain(x/2.3+4,y/4+4,z/2.3+4)-.5):l,.45);}
        if(metal)f=min(f,shell(metal,plates,x,y,z,2+SHELL)-SHELL);return f;};   // (2: what lies farther off is in no list: never told as farther than that)
      const field=wall?(x,y,z,ny,own)=>wall.at(x,y,z,()=>field1(x,y,z,ny,own)):field1;   // JOURNEY
      // Then every 4th cell in full, and the cells themselves only where the face may be.
      const Q=4,m=CELLS/Q+1+1,mm=m*m,K=new Float32Array(m*mm),U=new Float32Array(m*mm),S=C*Q;
      // Which limbs reach into each block of Q cells (and a cell more).
      const bark=limbs?new Array(m*mm):null;if(limbs)for(let o=0;o<limbs.length;o+=8){const g=max(limbs[o+3],limbs[o+7])+2.2+C,at=(k,q)=>[max(0,floor((min(limbs[o+k],limbs[o+k+4])-g-q)/S)),min(m-1,floor((max(limbs[o+k],limbs[o+k+4])+g-q)/S))],[i0,i1]=at(0,x0),[j0,j1]=at(1,y0),[k0,k1]=at(2,z0);for(let j=j0;j<=j1;j++)for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){const q=j*mm+k*m+i;(bark[q]=bark[q]||[]).push(o);}}
      // (corners at the nodes 0, 4 .. of the grid that starts two cells before the cube's corner)
      // (Of his machines each block, and its first corner, asks only what is within 2 m and a cell of it.)
      const near2=metal?new Array(m*mm):null;if(metal)for(let t=0;t<metal.length;t+=9){const g=2+C,at=(k,q)=>[max(0,floor((min(metal[t+k],metal[t+k+3],metal[t+k+6])-g-q)/S)),min(m-1,floor((max(metal[t+k],metal[t+k+3],metal[t+k+6])+g-q)/S))],[i0,i1]=at(0,x0),[j0,j1]=at(1,y0),[k0,k1]=at(2,z0);for(let j=j0;j<=j1;j++)for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){if(shell(metal,[t],x0+(i+.5)*S,y0+(j+.5)*S,z0+(k+.5)*S)>g+S)continue;const q=j*mm+k*m+i;(near2[q]=near2[q]||[]).push(t);}}
      let lo=1e9,hi=-1e9;for(let j=0,o=0;j<m;j++)for(let k=0;k<m;k++)for(let i=0;i<m;i++,o++){const x=x0+i*S,y=y0+j*S,z=z0+k*S;U[o]=list.length?upness(x,y,z):0;plates=near2&&near2[o]||NONE;const f=K[o]=field(x,y,z,U[o],bark&&bark[o]);if(f<lo)lo=f;if(f>hi)hi=f;}
      const slack=S*1.25+(level?.8:.55);if(lo>slack&&!(bark&&bark.some(q=>q))&&!(near2&&near2.some(q=>q))||hi<-slack)return {V:null,inside:hi<0};
      const V=near;
      for(let bj=0;bj<m-1;bj++)for(let bk=0;bk<m-1;bk++)for(let bi=0;bi<m-1;bi++){
        const o=bj*mm+bk*m+bi,a=K[o],b=K[o+1],c=K[o+m],d=K[o+m+1],e=K[o+mm],f=K[o+mm+1],g=K[o+mm+m],h=K[o+mm+m+1],l=min(a,b,c,d,e,f,g,h),H=max(a,b,c,d,e,f,g,h),own=bark&&bark[o],tin=near2&&near2[o],full=l<slack&&H>-slack||(own||tin)&&H>-slack,ny=(U[o]+U[o+1]+U[o+m]+U[o+m+1]+U[o+mm]+U[o+mm+1]+U[o+mm+m]+U[o+mm+m+1])/8;
        plates=tin||NONE;const i1=min(O,bi*Q+Q),j1=min(O,bj*Q+Q),k1=min(O,bk*Q+Q);
        for(let j=bj*Q;j<j1;j++)for(let k=bk*Q;k<k1;k++)for(let i=bi*Q,q=j*OO+k*O+i;i<i1;i++,q++){
          if(full){V[q]=field(x0+i*C,y0+j*C,z0+k*C,ny,own);continue;}
          const u=(i-bi*Q)/Q,v=(j-bj*Q)/Q,w=(k-bk*Q)/Q;V[q]=((a*(1-u)+b*u)*(1-w)+(c*(1-u)+d*u)*w)*(1-v)+((e*(1-u)+f*u)*(1-w)+(g*(1-u)+h*u)*w)*v;
        }
      }
      // Where it changes faster than a metre a metre (the edges of ledges and blocks) it is no distance: made one again, near the face.
      const out=new Float32Array(N*NN);
      for(let j=0,o=0;j<N;j++)for(let k=0;k<N;k++)for(let i=0,q=(j+1)*OO+(k+1)*O+1;i<N;i++,q++,o++){const f=V[q];if(f>1.6||f<-1.2){out[o]=f;continue;}
        const a=V[q+1]-V[q-1],b=V[q+OO]-V[q-OO],c=V[q+O]-V[q-O],g=sqrt(a*a+b*b+c*c)/(2*C);out[o]=g>1?f/g:f;}
      return {V:out,...face(out,job,plain,list,{lx,ly,lz,W,n,nn,bark,m,mm,Q,metal,near2})};
    }

    // ---------- its face as triangles: a point in every cell the rock's skin goes through; cubes side by side share theirs ----------
    const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],OFF=[0,1,N,N+1,NN,NN+1,NN+N,NN+N+1],id=new Int32Array(N*NN);
    function face(V,job,plain,list,{lx,ly,lz,W,n,nn,bark,m:bm,mm:bmm,Q,metal,near2}){
      const C=CELL[job.level],[X,Y,Z]=job.at,{T,limbs}=job,pos=[],nor=[],base=[],gap=[],info=[],idx=[],v=new Float32Array(8);id.fill(-1);
      for(let j=0;j<N-2;j++)for(let k=0;k<N-2;k++)for(let i=0,q=j*NN+k*N;i<N-2;i++,q++){
        let m=0;for(let c=0;c<8;c++){v[c]=V[q+OFF[c]];if(v[c]<0)m|=1<<c;}if(m===0||m===255)continue;
        let x=0,y=0,z=0,s=0;for(const [a,d] of E)if((v[a]<0)!==(v[d]<0)){const t=v[a]/(v[a]-v[d]);x+=(a&1)+((d&1)-(a&1))*t;z+=(a>>1&1)+((d>>1&1)-(a>>1&1))*t;y+=(a>>2)+((d>>2)-(a>>2))*t;s++;}
        x/=s;y/=s;z/=s;
        // Which way the skin looks: the slope of the field in this cell.
        const a=(v[0]*(1-z)+v[2]*z)*(1-y)+(v[4]*(1-z)+v[6]*z)*y,b=(v[1]*(1-z)+v[3]*z)*(1-y)+(v[5]*(1-z)+v[7]*z)*y,c=(v[0]*(1-x)+v[1]*x)*(1-z)+(v[2]*(1-x)+v[3]*x)*z,d=(v[4]*(1-x)+v[5]*x)*(1-z)+(v[6]*(1-x)+v[7]*x)*z,e=(v[0]*(1-x)+v[1]*x)*(1-y)+(v[4]*(1-x)+v[5]*x)*y,f=(v[2]*(1-x)+v[3]*x)*(1-y)+(v[6]*(1-x)+v[7]*x)*y,l=hypot(b-a,d-c,f-e)||1;
        id[q]=pos.length/3;x=(i-1+x)*C;y=(j-1+y)*C;z=(k-1+z)*C;pos.push(x,y,z);nor.push((b-a)/l,(d-c)/l,(f-e)/l);
        // The far surface there: exactly, from the triangles nearest to the coarse corners round it.
        const px=X+x,py=Y+y,pz=Z+z,I=max(0,min(n-2,floor((px-lx)/W))),J=max(0,min(n-2,floor((py-ly)/W))),K=max(0,min(n-2,floor((pz-lz)/W))),o=J*nn+K*n+I;let bd=1e9,bt=-1,bu=0,bv=0;
        for(const s of list){let sd=1e9,sq=0,st=-1,su=0,sv=0;for(let c=0;c<8;c++){const t=s.t[o+(c&1)+(c>>1&1)*n+(c>>2)*nn];if(t<0||t===st)continue;reach(T,t,px,py,pz);const A=abs(sd);if(R.d<A-1e-3||R.d<A+1e-3&&abs(R.s)>sq){sd=R.s<0?-R.d:R.d;sq=abs(R.s);st=t;su=R.u;sv=R.v;}}if(s.sheet)sd=abs(sd)-THIN;if(st>=0&&sd<bd){bd=sd;bt=st;bu=su;bv=sv;}}
        let wood=0;const own=bark&&bark[floor((j+1)/Q)*bmm+floor((k+1)/Q)*bm+floor((i+1)/Q)];if(metal){const l=near2[floor((j+1)/Q)*bmm+floor((k+1)/Q)*bm+floor((i+1)/Q)];if(l&&shell(metal,l,px,py,pz,2)<SHELL+C*.6)wood=2;}if(own)for(const o of own)if(limb(limbs,o,px,py,pz)<.28)wood=1;
        if(bt<0){base.push(nor[nor.length-3],nor[nor.length-2],nor[nor.length-1]);gap.push(0);info.push(1,.5,.8,wood);continue;}
        const w=1-bu-bv,t=bt,g=o=>T[t+o]*w+T[t+9+o]*bu+T[t+18+o]*bv,nx=g(3),ny=g(4),nz=g(5),h=hypot(nx,ny,nz)||1;
        // (gap: along base; where that looks aside from the way to the nearest place, a longer way.)
        base.push(nx/h,ny/h,nz/h);gap.push(max(-9,min(9,bd)));info.push(g(6),g(7),g(8),wood);
      }
      const quad=(a,c,d,e,flip)=>{if(a<0||c<0||d<0||e<0)return;flip?idx.push(a,d,c,a,e,d):idx.push(a,c,d,a,d,e);};
      for(let j=1;j<N-2;j++)for(let k=1;k<N-2;k++)for(let i=1,q=j*NN+k*N+1;i<N-2;i++,q++){const s=V[q]<0;
        if(s!==V[q+1]<0)quad(id[q-NN-N],id[q-NN],id[q],id[q-N],s);
        if(s!==V[q+N]<0)quad(id[q-NN-1],id[q-1],id[q],id[q-NN],s);
        if(s!==V[q+NN]<0)quad(id[q-N-1],id[q-N],id[q],id[q-1],s);}
      const F=a=>new Float32Array(a);return {pos:F(pos),nor:F(nor),base:F(base),gap:F(gap),info:F(info),idx:pos.length/3>65535?new Uint32Array(idx):new Uint16Array(idx)};
    }
    return {grain,relief,rock,reach,R,limb,cube,REACH};
  }

  // ---------- his triangles by place ----------
  // o: {parts: names, home: [[x,y,z]..] (his units), pos, nor, info, idx: his mesh (giant.js), relief: make(G).relief; real(i): where point i really is, skip(i): not this one, if not as for his body}. Each part's triangles by cubes of BOX m; points are pushed out as on the graphics card when they are first asked for.
  function index(o){
    const {floor,min,max,hypot,abs}=Math,BOX=64,{pos,nor,info,idx,home,parts}=o,n=pos.length/3,D=new Float32Array(n*3),known=new Uint8Array(n),stone=new Int32Array(n);
    const tight=parts.map((p,i)=>i>=parts.indexOf('indexL')||/^hand/.test(p)?3:p==='head'?2:1);
    // Which stone each point belongs to: points joined by triangles.
    for(let i=0;i<n;i++)stone[i]=i;
    // (weld: his head has its points once for each face: those at one place are one.)
    if(o.weld){const M=new Map();for(let i=0;i<n;i++){const k=(Math.round(pos[i*3]*500)*2097152+Math.round(pos[i*3+1]*500))*2097152+Math.round(pos[i*3+2]*500),j=M.get(k);if(j===undefined)M.set(k,i);else stone[i]=j;}}
    const root=i=>{while(stone[i]!==i)i=stone[i]=stone[stone[i]];return i;};
    for(let i=0;i<idx.length;i+=3){const a=root(idx[i]),b=root(idx[i+1]),c=root(idx[i+2]),m=min(a,b,c);stone[a]=stone[b]=stone[c]=m;}for(let i=0;i<n;i++)stone[i]=root(i);
    const real=o.real||(i=>{const j=info[i*4],h=home[j],k=i*3,l=o.relief(pos[k]+h[0],pos[k+1]+h[1],pos[k+2]+h[2],info[i*4+2],tight[j])*(.35+.65*info[i*4+1]);return [pos[k]+nor[k]*l,pos[k+1]+nor[k+1]*l,pos[k+2]+nor[k+2]*l];});
    const place=i=>{if(!known[i]){known[i]=1;const p=real(i);for(let k=0;k<3;k++)D[i*3+k]=p[k]*10;}return i*3;};
    // KEEP: by cubes. A triangle lies in a dozen of them: all those lists together were 40 million numbers and most of the work, and only those near you are ever asked for. So each triangle is put down once, at its first cube, and a cube's list is gathered when it is first asked for (cell): from that cube and the two before it each way. WIDE ones, that go on for more than two (one in a hundred), lie in each of their cubes.
    // rows, part by part: b: its room in cubes (least x y z, most x y z, how many more one of its own goes on, x y z, 2 at most), ny, nz; list, more: the triangles by their first cube, and how many cubes each goes on (x, y, z: two bits each), start: where a cube's begin; wide, from: the same for the wide ones. cells: which cubes there are, in the order in which they were met; 0: not gathered yet.
    const key=(j,x,y,z)=>(((j*64+x+32)*128+y+64)*64+z+32),cells=parts.map(()=>new Map()),PAD=3.5,s=10/BOX,T=idx.length/3,WIDE=2;   // PAD: his units; so far the relief may move a point
    const rows=parts.map(()=>null);{const Q=new Int32Array(6),pack=new Uint32Array(T),LEFT=4294967295,far=7,own=parts.map(()=>[1e9,1e9,1e9,-1e9,-1e9,-1e9,0,0,0]);
      const span=t=>{const i=t*3,a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;for(let k=0;k<3;k++){const u=pos[a+k],v=pos[b+k],w=pos[c+k];Q[k]=floor((min(u,v,w)-PAD)*s);Q[k+3]=floor((max(u,v,w)+PAD)*s);}};
      for(let t=0,i=0;t<T;t++,i+=3){if(o.skip&&o.skip(idx[i])){pack[t]=LEFT;continue;}const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ax=pos[a],ay=pos[a+1],az=pos[a+2],bx=pos[b],by=pos[b+1],bz=pos[b+2],cx=pos[c],cy=pos[c+1],cz=pos[c+2],
          x=floor(((ax<bx?ax<cx?ax:cx:bx<cx?bx:cx)-PAD)*s),y=floor(((ay<by?ay<cy?ay:cy:by<cy?by:cy)-PAD)*s),z=floor(((az<bz?az<cz?az:cz:bz<cz?bz:cz)-PAD)*s),X=floor(((ax>bx?ax>cx?ax:cx:bx>cx?bx:cx)+PAD)*s),Y=floor(((ay>by?ay>cy?ay:cy:by>cy?by:cy)+PAD)*s),Z=floor(((az>bz?az>cz?az:cz:bz>cz?bz:cz)+PAD)*s),e=X-x,f=Y-y,g=Z-z,w=own[info[idx[i]*4]];
        if(x<w[0])w[0]=x;if(y<w[1])w[1]=y;if(z<w[2])w[2]=z;if(X>w[3])w[3]=X;if(Y>w[4])w[4]=Y;if(Z>w[5])w[5]=Z;const big=e>WIDE||f>WIDE||g>WIDE;if(!big){if(e>w[6])w[6]=e;if(f>w[7])w[7]=f;if(g>w[8])w[8]=g;}
        pack[t]=(x+64<<24|y+128<<16|z+64<<9|(big?far:g<<4|f<<2|e))>>>0;}
      own.forEach((b,j)=>{if(b[0]<1e9){const ny=b[4]-b[1]+1,nz=b[5]-b[2]+1,m=(b[3]-b[0]+1)*ny*nz;rows[j]={b,ny,nz,start:new Uint32Array(m+1),from:new Uint32Array(m+1),met:new Uint8Array(m),list:null,more:null,wide:null};}});
      // (far: a wide one: as if it went on for 3 in x, which none of the others does.)
      const first=(r,p)=>(((p>>>24)-64-r.b[0])*r.ny+(p>>>16&255)-128-r.b[1])*r.nz+(p>>>9&127)-64-r.b[2],had=new Uint32Array(65536),of=new Uint8Array(65536);/* (most lie in the same cubes as one shortly before: those are all there already) */
      const all=(r,f)=>{const {b,ny,nz}=r;for(let x=Q[0];x<=Q[3];x++)for(let y=Q[1];y<=Q[4];y++)for(let z=Q[2],q=((x-b[0])*ny+y-b[1])*nz+z-b[2];z<=Q[5];z++,q++)f(q,x,y,z);};
      for(let t=0;t<T;t++){const p=pack[t];if(p===LEFT)continue;const j=info[idx[t*3]*4],r=rows[j],big=(p&63)===far;if(big)span(t);else{r.start[first(r,p)+1]++;const h=Math.imul(p,0x9E3779B1)>>>16;if(had[h]===p&&of[h]===j+1)continue;had[h]=p;of[h]=j+1;Q[3]=(Q[0]=(p>>>24)-64)+(p&3);Q[4]=(Q[1]=(p>>>16&255)-128)+(p>>>2&3);Q[5]=(Q[2]=(p>>>9&127)-64)+(p>>>4&3);}
        all(r,(q,x,y,z)=>{if(big)r.from[q+1]++;if(!r.met[q]){r.met[q]=1;cells[j].set(key(0,x,y,z),0);}});}
      const next=rows.map(r=>{if(!r)return null;for(const l of [r.start,r.from])for(let q=1;q<l.length;q++)l[q]+=l[q-1];const n=r.start[r.start.length-1];r.list=new Uint32Array(n);r.more=new Uint8Array(n);r.wide=new Uint32Array(r.from[r.from.length-1]);r.met=null;return [r.start.slice(),r.from.slice()];});
      for(let t=0;t<T;t++){const p=pack[t];if(p===LEFT)continue;const j=info[idx[t*3]*4],r=rows[j],[a,b]=next[j];if((p&63)===far){span(t);all(r,q=>{r.wide[b[q]++]=t;});}else{const k=a[first(r,p)]++;r.list[k]=t;r.more[k]=p&63;}}}
    let bag=new Uint32Array(8192);
    const cell=(j,q)=>{let c=cells[j].get(q);if(c!==0)return c;const {b,ny,nz,start,list,more,from,wide}=rows[j],x=floor(q/8192)-32,y=floor(q/64)%128-64,z=q%64-32;let n=0;
      for(let X=max(b[0],x-b[6]);X<=x;X++)for(let Y=max(b[1],y-b[7]);Y<=y;Y++)for(let Z=max(b[2],z-b[8]);Z<=z;Z++){const r=((X-b[0])*ny+Y-b[1])*nz+Z-b[2],end=start[r+1],dx=x-X,dy=y-Y,dz=z-Z;let e=start[r];if(n+end-e>bag.length){const o=bag;bag=new Uint32Array((n+end-e)*2);bag.set(o);}
        for(;e<end;e++){const v=more[e];if((v&3)>=dx&&(v>>2&3)>=dy&&v>>4>=dz)bag[n++]=list[e]*3;}}
      const r=((x-b[0])*ny+y-b[1])*nz+z-b[2],w=wide.subarray(from[r],from[r+1]);c=new Uint32Array(n+w.length);c.set(bag.subarray(0,n));for(const t of w)c[n++]=t*3;
      cells[j].set(q,c.sort());return c;};
    const seen=new Uint32Array(idx.length/3);let turn=0;
    // Each stone's room (m), by part.
    const rooms=parts.map(()=>new Map()),met=new Uint8Array(n);for(let i=0;i<idx.length;i++){const v=idx[i];if(met[v])continue;met[v]=1;const M=rooms[info[v*4]],r=stone[v];let b=M.get(r);if(!b)M.set(r,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9]);for(let k=0;k<3;k++){const c=pos[v*3+k]*10;if(c-PAD*10<b[k])b[k]=c-PAD*10;if(c+PAD*10>b[k+3])b[k+3]=c+PAD*10;}}
    // Sheets: stones without any room in them, only two faces back to back.
    const sheets=new Set(),full=new Float64Array(n);for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;full[stone[idx[i]]]+=(pos[a]*(pos[b+1]*pos[c+2]-pos[b+2]*pos[c+1])-pos[a+1]*(pos[b]*pos[c+2]-pos[b+2]*pos[c])+pos[a+2]*(pos[b]*pos[c+1]-pos[b+1]*pos[c]))/6;}
    for(const m of rooms)for(const [r,b] of m)if(abs(full[r])*1e3<(b[3]-b[0])*(b[4]-b[1])*(b[5]-b[2])*.01)sheets.add(r);
    // The triangles of a part within r of the box [x0,y0,z0]..[x0+w ..] (m), TRI numbers each.
    function near(part,[x0,y0,z0],w,r){
      const l=[];turn++;const lo=v=>floor((v-r)/BOX),hi=v=>floor((v+w+r)/BOX);
      for(let x=lo(x0);x<=hi(x0);x++)for(let y=lo(y0);y<=hi(y0);y++)for(let z=lo(z0);z<=hi(z0);z++){const c=x>-33&&x<32&&z>-33&&z<32&&y>-65&&y<64?cell(part,key(0,x,y,z)):null;if(c)for(const i of c){if(seen[i/3]===turn)continue;seen[i/3]=turn;const a=place(idx[i]),b=place(idx[i+1]),d=place(idx[i+2]);
        let ok=true;for(let k=0;k<3&&ok;k++){const v=k?k>1?z0:y0:x0;ok=min(D[a+k],D[b+k],D[d+k])<v+w+r&&max(D[a+k],D[b+k],D[d+k])>v-r;}if(!ok)continue;
        for(let q=0;q<3;q++){const p=idx[i+q];for(let k=0;k<3;k++)l.push(D[p*3+k]);for(let k=0;k<3;k++)l.push(nor[p*3+k]);l.push(info[p*4+1],info[p*4+2],info[p*4+3]);}l.push(root(idx[i]));}}
      return new Float32Array(l);
    }
    // The stones a box's middle lies in: from there up, such a stone's skin is crossed an odd number of times.
    function deep(part,[x0,y0,z0],w){
      const x=x0+w*.5013,y=y0+w*.4987,z=z0+w*.5009,X=floor(x/BOX),Z=floor(z/BOX);let l=null;if(X<-32||X>31||Z<-32||Z>31)return [];
      for(const [r,b] of rooms[part])if(x>b[0]&&x<b[3]&&y>b[1]&&y<b[4]&&z>b[2]&&z<b[5]&&!sheets.has(r))(l=l||new Map()).set(r,0);if(!l)return [];turn++;
      // (KEEP: from rows: all that stands over that cube, without the lists of those cubes: up to a hundred of them would be gathered for it.)
      const over=i=>{const r=root(idx[i]);if(!l.has(r))return;
        const a=place(idx[i]),b=place(idx[i+1]),d=place(idx[i+2]),ax=D[a]-x,az=D[a+2]-z,bx=D[b]-x,bz=D[b+2]-z,dx=D[d]-x,dz=D[d+2]-z,u=bx*dz-bz*dx,v=dx*az-dz*ax,q=ax*bz-az*bx;
        if((u<0||v<0||q<0)&&(u>0||v>0||q>0))return;const s=u+v+q;if(s&&(D[a+1]*u+D[b+1]*v+D[d+1]*q)/s>y)l.set(r,l.get(r)+1);};
      if(!rows[part])return [];const {b,ny,nz,start,list,more,from,wide}=rows[part],low=max(-64,floor(y/BOX)),top=min(63,b[4]),at=(x,y,z)=>((x-b[0])*ny+y-b[1])*nz+z-b[2];
      if(X<b[0]||X>b[3]||Z<b[2]||Z>b[5])return [];
      for(let x=max(b[0],X-b[6]);x<=X;x++)for(let y=max(b[1],low-b[7]);y<=top;y++)for(let z=max(b[2],Z-b[8]);z<=Z;z++){const q=at(x,y,z),dx=X-x,dy=low-y,dz=Z-z;for(let e=start[q],n=start[q+1];e<n;e++){const v=more[e];if((v&3)>=dx&&(v>>2&3)>=dy&&v>>4>=dz)over(list[e]*3);}}
      for(let y=max(low,b[1]);y<=top;y++){const q=at(X,y,Z);for(let e=from[q],n=from[q+1];e<n;e++){const t=wide[e];if(seen[t]===turn)continue;seen[t]=turn;over(t*3);}}
      return [...l].filter(q=>q[1]&1).map(q=>q[0]);
    }
    // What a cube is made from: {T, deep, sheets}; T null: it is full, deep in a stone of which nothing is near.
    function about(part,at,w,r){const T=near(part,at,w,r),l=deep(part,at,w);for(const q of l){let has=false;for(let t=27;t<T.length&&!has;t+=TRI)has=T[t]===q;if(!has)return {T:null,deep:l};}const s=new Set();for(let t=27;t<T.length;t+=TRI)if(sheets.has(T[t]))s.add(T[t]);return {T,deep:l,sheets:s.size?[...s]:null};}
    // FAST: the same bit by bit (a coarse cube takes many milliseconds): bits(..) -> f(until: performance.now()): null while there is more to do, then what about() tells.
    let seen2=null,turn2=0;const bits=(part,[x0,y0,z0],w,r)=>{const l=[],box=[],lo=v=>floor((v-r)/BOX),hi=v=>floor((v+w+r)/BOX),s=new Set();let n=0,turn=0;for(let x=lo(x0);x<=hi(x0);x++)for(let y=lo(y0);y<=hi(y0);y++)for(let z=lo(z0);z<=hi(z0);z++)if(x>-33&&x<32&&z>-33&&z<32&&y>-65&&y<64){const q=key(0,x,y,z);if(cells[part].has(q))box.push(q);}
      return until=>{if(!seen2)seen2=new Uint32Array(idx.length/3);if(!turn)turn=++turn2;else if(turn!==turn2){turn=++turn2;n=0;l.length=0;s.clear();}/* (another one came in between) */
        while(n<box.length){if(performance.now()>until)return null;for(const i of cell(part,box[n++])/* KEEP: gathered bit by bit too */){if(seen2[i/3]===turn)continue;seen2[i/3]=turn;const a=place(idx[i]),b=place(idx[i+1]),d=place(idx[i+2]);let ok=true;for(let k=0;k<3&&ok;k++){const v=k?k>1?z0:y0:x0;ok=min(D[a+k],D[b+k],D[d+k])<v+w+r&&max(D[a+k],D[b+k],D[d+k])>v-r;}if(!ok)continue;
          for(let q=0;q<3;q++){const p=idx[i+q];l.push(D[p*3],D[p*3+1],D[p*3+2],nor[p*3],nor[p*3+1],nor[p*3+2],info[p*4+1],info[p*4+2],info[p*4+3]);}const o=root(idx[i]);l.push(o);s.add(o);}}
        const q=deep(part,[x0,y0,z0],w);for(const o of q)if(!s.has(o))return {T:null,deep:q};const e=[...s].filter(o=>sheets.has(o));return {T:new Float32Array(l),deep:q,sheets:e.length?e:null};};};
    // KEEP: gathers the lists that near(part, place, w, r) will ask for, one after the other, until then (performance.now()), one in any case: are they all there? (near.js: no picture has to gather many at once.)
    const ahead=(part,[x0,y0,z0],w,r,until)=>{const lo=v=>floor((v-r)/BOX),hi=v=>floor((v+w+r)/BOX),M=cells[part];let n=0;for(let x=max(-32,lo(x0));x<=min(31,hi(x0));x++)for(let y=max(-64,lo(y0));y<=min(63,hi(y0));y++)for(let z=max(-32,lo(z0));z<=min(31,hi(z0));z++){const q=key(0,x,y,z);if(M.get(q)!==0)continue;if(n++&&performance.now()>until)return false;cell(part,q);}return true;};
    return {near,deep,about,bits,ahead,sheets,place,D,root,cells,BOX,part:n=>parts.indexOf(n)};
  }
  // His head is a mesh of its own (head.js): two indexes as one; head: the number of that part.
  const both=(a,b,head)=>({BOX:a.BOX,cells:a.cells.map((c,i)=>i===head?b.cells[i]:c),near:(n,...r)=>(n===head?b:a).near(n,...r),about:(n,...r)=>(n===head?b:a).about(n,...r),bits:(n,...r)=>(n===head?b:a).bits(n,...r)/* FAST */,ahead:(n,...r)=>(n===head?b:a).ahead(n,...r)/* KEEP */});
  return {CELLS,CELL,FAR,TRI,wide,round,make,index,both};
};return {...all(),source:all.toString()};})();   // (source: for the workers, near.js)
// How far from a place p on his far surface (part n, his units) the fine rock begins, looked for from outside along the way d (unit): his units, 0 if it is not told. (For what stands on him: trees.js.)
const giantSeat=(pure,index,home,parts)=>{const {abs,max}=Math,TOP=7,DOWN=-8,R=pure.R,G=giantSkin.TRI;
  return (n,p,d)=>{const x=p[0]*10,y=p[1]*10,z=p[2]*10,T=index.near(n,[x-1,y-1,z-1],2,11),h=home[n],sole=/^foot/.test(parts[n])?-720:/^toes/.test(parts[n])?-200:-1e9;if(!T.length)return null;
    const f=s=>{const X=x+d[0]*s,Y=y+d[1]*s,Z=z+d[2]*s;let b=1e9,q=0,t0=0;for(let t=0;t<T.length;t+=G){pure.reach(T,t,X,Y,Z);const a=abs(b);if(R.d<a-1e-3||R.d<a+1e-3&&abs(R.s)>q){b=R.s<0?-R.d:R.d;q=abs(R.s);t0=t;}}return pure.rock(b,X,Y,Z,h[0],h[1],h[2],T[t0+7],(T[t0+4]+T[t0+13]+T[t0+22])/3,0,Y-sole);};
    let s=TOP;for(let i=0;i<14;i++){const v=f(s);if(v<.05)return i?s/10:0;s-=max(.12,v*.8);if(s<DOWN)return null;}return s/10;};};
if(typeof module!=='undefined')module.exports={giantSkin};
