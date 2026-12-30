'use strict';
// HOW THE GRABBING VINES HAVE GROWN (grab-vines-look.js): old creepers on a piece of rock: a few thick trunks as old as the vineyard's, twisted, some round each other; younger stems that wind round them and over one another; thin runners; loops that hang free, ends that dangle; fine roots that hold on in the grooves of the rock; thorns of horn, dry leaves, torn tendrils.
// Everything in the patch's own metres: [u, v: aside and up in it, w: out of the rock]. Pure, Node-tested (tests/grab-vines-tests.js).
// vineGrow.ground(o: {MX, MY: how far from its middle, step, height(u, v, near) -> w or null}): {row(): one row more, true: done; g(u, v): how far out the rock is there, n(u, v): its way out, hollow(u, v): over 0: a groove}.
// vineGrow.plan(o: {W, H, ground, seed, down: [u, v]: which way is down}): {step(): a little more of it, true: done; stems: [{p: [u, v, w, ..], r: [..], n: points, old: 0 young .. 1 old, free: [0..1: how loosely it hangs there], dice, kind: 'stem', 'root', 'curl'}], thorns, leaves, shade: {nu, nv, a: 0..1 how dark it is on the rock there}, runs: where the arms lie: run(u, v, a, L, r): one more, over all that is there}.
const vineGrow=(()=>{
  const {min,max,hypot,sin,cos,floor,ceil,abs,PI,atan2,round,exp,sqrt}=Math,CELL=.05;
  function ground(o){
    const {MX,MY,step}=o,nx=ceil(MX*2/step)+1,ny=ceil(MY*2/step)+1,G=new Float32Array(nx*ny).fill(NaN);let row_=0;
    function row(){
      if(row_>=ny)return true;const j=row_++,v=-MY+2*MY*j/(ny-1);for(let i=0;i<nx;i++){const u=-MX+2*MX*i/(nx-1),b=i?G[j*nx+i-1]:j?G[(j-1)*nx+i]:NaN,w=o.height(u,v,b);G[j*nx+i]=w===null?NaN:w;}
      if(row_<ny)return false;
      // (Where there is none: as beside it.)
      for(let k=0;k<6;k++)for(let q=0;q<nx*ny;q++)if(!(G[q]===G[q])){let s=0,n=0;for(const d of [-1,1,-nx,nx]){const w=G[q+d];if(w===w){s+=w;n++;}}if(n)G[q]=s/n;}for(let q=0;q<nx*ny;q++)if(!(G[q]===G[q]))G[q]=0;return true;
    }
    function g(u,v){const x=max(0,min(nx-1.001,(u+MX)/(2*MX)*(nx-1))),y=max(0,min(ny-1.001,(v+MY)/(2*MY)*(ny-1))),i=floor(x),j=floor(y),a=x-i,b=y-j,q=j*nx+i;return (G[q]*(1-a)+G[q+1]*a)*(1-b)+(G[q+nx]*(1-a)+G[q+nx+1]*a)*b;}
    const n=(u,v,e=.14)=>{const x=(g(u-e,v)-g(u+e,v))/(2*e),y=(g(u,v-e)-g(u,v+e))/(2*e),l=hypot(x,y,1);return [x/l,y/l,1/l];},hollow=(u,v,e=.22)=>(g(u+e,v)+g(u-e,v)+g(u,v+e)+g(u,v-e))/4-g(u,v);
    return {nx,ny,MX,MY,row,g,n,hollow,at:(i,j)=>[-MX+2*MX*i/(nx-1),-MY+2*MY*j/(ny-1),G[j*nx+i]],get done(){return row_>=ny;}};
  }
  function plan(o){
    const {W,H,ground:R,down}=o;let seed=(o.seed||5)*31+7;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd(),pick=l=>l[floor(rnd()*l.length)];
    const {MX,MY}=R,nu=ceil(MX*2/CELL)+1,nv=ceil(MY*2/CELL)+1,T=new Float32Array(nu*nv).fill(-9),D=new Float32Array(nu*nv),stems=[],thorns=[],leaves=[],cell=(u,v)=>{const i=round((u+MX)/CELL),j=round((v+MY)/CELL);return i<0||j<0||i>=nu||j>=nv?-1:j*nu+i;},top=(u,v)=>{const c=cell(u,v);return max(R.g(u,v),c<0?-9:T[c]);};
    // A slow wandering, another for each stem.
    const wander=()=>{const a=A(0,99),b=A(.8,1.5),c=A(2.2,3.6),e=A(0,9);return s=>.65*sin(s*b+a)+.35*sin(s*c+e);},fall=atan2(down[1],down[0]);
    // What lies there now lies on the rock: its height, its shade.
    function lay(p,r,n){for(let i=0;i<n;i++){const u=p[i*3],v=p[i*3+1],w=p[i*3+2],q=r[i],k=ceil((q+.10)/CELL),gap=max(0,w-q-R.g(u,v)),dark=exp(-gap/.16);for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++){const x=u+a*CELL,y=v+b*CELL,c=cell(x,y);if(c<0)continue;const d=hypot(a*CELL,b*CELL);if(d<q+.012)T[c]=max(T[c],w+sqrt(max(0,q*q-d*d))*.8);D[c]=max(D[c],dark*min(1,q/.028)*max(0,1-max(0,d-q*.6)/(.055+q*.7)));}}}
    // One stem over the rock and over all that is there. q: {u, v, a: which way, L, r0, r1: thick, thin, turn: how much it winds, cling: how much it seeks the grooves, bridge: how taut it goes over what is in its way, aim: where it wants to in the end, stay: 1: it turns back at the edge}.
    function run(q){
      const ds=q.r0>.04?.075:q.r0>.014?.065:.05,n=max(6,ceil(q.L/ds)),p=new Float32Array(n*3),r=new Float32Array(n),h=new Float32Array(n),wan=wander(),kn=A(0,9),knot=q.r0>.04?.42:q.r0>.012?.24:.13;let u=q.u,v=q.v,a=q.a,next=A(.05,knot),bend=0,fat=0;
      for(let i=0;i<n;i++){
        const x=i/(n-1);r[i]=(q.r0+(q.r1-q.r0)*x**.8)*(1+.10*sin(i*ds*9+kn)+.05*sin(i*ds*23+kn*3));fat*=.45;if((next-=ds)<=0){next=knot*A(.6,1.5);bend=(rnd()-.5)*(q.r0>.04?.45:1.15);fat=A(.10,.34);}r[i]*=1+fat;p[i*3]=u;p[i*3+1]=v;h[i]=top(u,v)+r[i]*(q.sunk??.72);
        let da=wan(i*ds)*q.turn+(q.aim===undefined?0:sin(q.aim-a)*1.5);if(q.cling){const e=.16,l=R.hollow(u+cos(a+.8)*e,v+sin(a+.8)*e),m=R.hollow(u+cos(a-.8)*e,v+sin(a-.8)*e);da+=max(-2.4,min(2.4,(l-m)*q.cling));}
        // (At the edge it comes back; an old one may go on for a while.)
        const over=max(abs(u)/W,abs(v)/H)-(q.stay??1);if(over>0&&q.stay!==0){const t=atan2(-v,-u);da+=max(-5,min(5,sin(t-a)*6*(1+over*3)));}
        a+=da*ds+bend*.6;bend*=.4;u+=cos(a)*ds;v+=sin(a)*ds;u=max(-MX+.05,min(MX-.05,u));v=max(-MY+.05,min(MY-.05,v));}
      const w0=q.w0??R.g(q.u,q.v)-r[0]*2.4-.01;if(q.w0===undefined){r[0]*=.35;r[1]*=.85;}for(let i=0;i<n;i++)p[i*3+2]=h[i]=i<3?w0+(h[i]-w0)*i/3:h[i];for(let k=0;k<(q.bridge??7);k++)for(let i=1;i<n-1;i++)p[i*3+2]=max(h[i],(p[i*3-1]+p[i*3+5])/2);
      const free=new Float32Array(n);for(let i=0;i<n;i++)free[i]=min(1,max(0,p[i*3+2]-r[i]-R.g(p[i*3],p[i*3+1]))*4);free[0]=0;
      return {p,r,n,free,ds,old:q.old||0,dice:rnd(),kind:q.kind||'stem'};
    }
    const add=s=>{stems.push(s);lay(s.p,s.r,s.n);return s;};
    // Round another: from its point i0 on, so many turns a metre.
    function round_(t,i0,i1,r0,r1,per,old){const st=max(1,round(.055/t.ds*1)),m=[],sg=rnd()<.5?-1:1,ph=A(0,6.28),fine=t.ds>.06?2:1,n=(i1-i0)*fine+1,p=new Float32Array(n*3),r=new Float32Array(n),free=new Float32Array(n);
      for(let k=0;k<n;k++){const e=i0+k/fine,i=min(t.n-2,floor(e)),f=e-i,x=k/(n-1),c=[0,1,2].map(j=>t.p[i*3+j]*(1-f)+t.p[i*3+3+j]*f),d=[0,1,2].map(j=>t.p[i*3+3+j]-t.p[i*3+j]),l=hypot(...d)||1,T_=[d[0]/l,d[1]/l,d[2]/l],X=norm([T_[1],-T_[0],0]),Y=[T_[1]*X[2]-T_[2]*X[1],T_[2]*X[0]-T_[0]*X[2],T_[0]*X[1]-T_[1]*X[0]],g=ph+sg*e*t.ds*per*6.283+.5*sin(e*.6);
        r[k]=(r0+(r1-r0)*x)*(1+.08*sin(e*1.9));const R_=(t.r[i]*(1-f)+t.r[i+1]*f)*.86+r[k]*.9;for(let j=0;j<3;j++)p[k*3+j]=c[j]+(X[j]*cos(g)+Y[j]*sin(g))*R_;p[k*3+2]=max(p[k*3+2],R.g(p[k*3],p[k*3+1])+r[k]*.3);free[k]=t.free[i]*.8;}
      return {p,r,n,free,ds:t.ds/fine*1.2,old,dice:rnd(),kind:'stem'};}
    const norm=v=>{const l=hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l];};
    // From here to there through the air: it hangs.
    function loop(a,b,sag,out,r){const d=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])+sag*1.7,n=max(7,ceil(d/.055)),p=new Float32Array(n*3),R_=new Float32Array(n),free=new Float32Array(n),w=wander();for(let i=0;i<n;i++){const x=i/(n-1),k=4*x*(1-x);p[i*3]=a[0]+(b[0]-a[0])*x+down[0]*sag*k+.05*w(x*4)*k;p[i*3+1]=a[1]+(b[1]-a[1])*x+down[1]*sag*k+.04*w(x*4+7)*k;p[i*3+2]=max(R.g(p[i*3],p[i*3+1])+r,a[2]+(b[2]-a[2])*x+out*k);R_[i]=r*(1-.25*k)*(1+.1*sin(i*1.3));free[i]=.15+.85*k;}return {p,r:R_,n,free,ds:d/(n-1),old:.3,dice:rnd(),kind:'stem'};}
    // An end that hangs down from there, and curls.
    function hang(a,L,r){const n=max(7,ceil(L/.05)),p=new Float32Array(n*3),R_=new Float32Array(n),free=new Float32Array(n),w=wander(),out=A(.06,.18),cu=A(5,11)*(rnd()<.5?-1:1),from=A(.6,.85);let u=a[0],v=a[1],z=a[2],an=0;for(let i=0;i<n;i++){const x=i/(n-1);p[i*3]=u;p[i*3+1]=v;p[i*3+2]=max(z,R.g(u,v)+r*.8);R_[i]=r*(1-.8*x)+.0022;free[i]=min(1,.1+x*1.2);if(x>from)an+=cu*(L/n)*1.8*(x-from)/(1-from)*5;const g=fall+an+w(x*3)*.35;u+=cos(g)*L/n;v+=sin(g)*L/n;z+=out*L/n*(1-x*.8);}return {p,r:R_,n,free,ds:L/n,old:.15,dice:rnd(),kind:'stem'};}
    // A tendril: a spring of thin wood, torn off.
    function curl(a,n0){const n=ceil(A(16,34)),p=new Float32Array(n*3),R_=new Float32Array(n),free=new Float32Array(n),ax=norm([A(-1,1),A(-1,1),A(.2,1)]),X=norm([ax[1],-ax[0],0]),Y=[ax[1]*X[2]-ax[2]*X[1],ax[2]*X[0]-ax[0]*X[2],ax[0]*X[1]-ax[1]*X[0]],ra=A(.012,.028),pi=A(.008,.018),st=floor(n*A(.2,.4));for(let i=0;i<n;i++){const k=min(1,i/st),g=max(0,i-st)*.75,q=ra*min(1,max(0,i-st)/6)*(1-.4*i/n);for(let j=0;j<3;j++)p[i*3+j]=a[j]+ax[j]*(i<st?i*.012:st*.012+(i-st)*pi)+(X[j]*cos(g)+Y[j]*sin(g))*q;R_[i]=.0034*(1-.6*i/n);free[i]=.4+.6*i/n;}return {p,r:R_,n,free,ds:.018,old:0,dice:rnd(),kind:'curl'};}
    // A place where not much has grown yet: the barest of a few.
    const bare=(k=.95,n=7)=>{let b=null,m=9;for(let i=0;i<n;i++){const u=A(-W,W)*k,v=A(-H,H)*k;let d=0;for(let j=0;j<12;j++){const c=cell(u+.32*cos(j*2.4)*sqrt(j/11),v+.32*sin(j*2.4)*sqrt(j/11));if(c>=0)d+=D[c];}if(d<m){m=d;b=[u,v];}}return b;};
    const point=(s,i)=>[s.p[i*3],s.p[i*3+1],s.p[i*3+2]],inside=(k=1)=>[A(-W,W)*k,A(-H,H)*k],full=W*H*4/37;// (37 m2: the patch in the test room)
    const trunks=[],mid=[];
    // Where what comes next begins: most of it from what is older.
    const born=(l,k)=>{const s=pick(l),i=min(s.n-2,floor(s.n*A(...k)));return [s.p[i*3],s.p[i*3+1],atan2(s.p[i*3+4]-s.p[i*3+1],s.p[i*3+3]-s.p[i*3]),s.p[i*3+2]];};
    const jobs=[];const many=(n,f)=>{for(let i=0;i<max(1,round(n));i++)jobs.push(()=>f(i));};
    // Old trunks: up through all of it, from under it; two of them wound round each other.
    // (Every third of them is very old: as thick as a leg, half sunk in the rock (sunk): seen from afar, not in one's way.)
    many(max(3,W*2.6),i=>{const n=max(3,round(W*2.6)),u=-W*.86+W*1.72*(i+A(.2,.8))/n,s=add(run({u,v:-H-A(.1,.55),a:PI/2+A(-.45,.45),aim:PI/2+A(-.35,.35),L:H*2*A(.75,1.18)+.4,...i%3===1?{r0:A(.100,.128),r1:A(.052,.070),sunk:.22}:{r0:A(.050,.092),r1:A(.022,.040)},turn:1.25,cling:9,bridge:9,stay:1.12,old:A(.75,1)}));trunks.push(s);});
    many(max(2,W*1.4),i=>{const [u,v]=[A(-W,W)*.8,H*A(.55,1.05)];trunks.push(add(run({u,v,a:fall+A(-.6,.6),aim:fall+A(-.4,.4),L:H*A(.7,1.3),r0:A(.034,.058),r1:A(.012,.022),turn:1.5,cling:9,bridge:9,stay:1.05,old:A(.6,.95)})));});
    many(max(1,W*.5),()=>{const s=pick(trunks),r=A(.022,.036),t=round_(s,1,s.n-2-floor(rnd()*s.n*.3),r,r*.6,A(1.1,1.9),A(.5,.8));mid.push(add(t));});
    // Younger ones: from the old ones, or from a groove, across.
    many(100*full,i=>{let [u,v,a,w0]=rnd()<.5?born(rnd()<.75||mid.length<9?trunks:mid,[.05,.8]):[...bare(),PI/2+A(-1.2,1.2)];a+=(rnd()<.5?-1:1)*A(.35,1.2);mid.push(add(run({u,v,a,w0,L:A(1.1,3.4),r0:A(.012,.028),r1:A(.004,.009),turn:A(1.6,3.0),cling:6,bridge:5,old:A(.15,.55)})));});
    many(24*full,()=>{const s=pick(rnd()<.5?trunks:mid);if(s.n<14)return;const i0=floor(rnd()*(s.n-12)),i1=min(s.n-2,i0+ceil(A(.6,1.9)/s.ds)),r=A(.006,.013);add(round_(s,i0,i1,r,r*.45,A(2.4,4.6),A(.05,.4)));});
    many(190*full,()=>{let [u,v,a,w0]=rnd()<.62?born(mid,[.1,.9]):[...bare(1.02),A(0,6.28)];a+=(rnd()<.5?-1:1)*A(.4,1.4);add(run({u,v,a,w0,L:A(.5,1.9),r0:A(.0048,.0100),r1:.0022,turn:A(2.4,5.2),cling:4,bridge:3,stay:1.1,old:A(0,.3)}));});
    // Loops, and ends that hang.
    many(22*full,()=>{const s=pick(rnd()<.5?trunks:mid),t=pick(rnd()<.6?trunks:mid);let best=null;for(let k=0;k<9;k++){const a=point(s,floor(rnd()*(s.n-1))),b=point(t,floor(rnd()*(t.n-1))),d=hypot(a[0]-b[0],a[1]-b[1]);if(d>.35&&d<1.25&&(!best||rnd()<.4))best=[a,b,d];}if(best)add(loop(best[0],best[1],best[2]*A(.22,.55),A(.05,.24),A(.006,.017)));});
    many(26*full,()=>{const s=pick(rnd()<.4?trunks:mid);add(hang(point(s,floor(s.n*A(.3,.97))),A(.25,.95),A(.0045,.011)));});
    // Fine roots: from the undersides into the grooves.
    many(230*full,()=>{const s=pick(rnd()<.7?trunks:mid),i=1+floor(rnd()*(s.n-2)),a=atan2(s.p[i*3+4]-s.p[i*3+1],s.p[i*3+3]-s.p[i*3])+(rnd()<.5?-1:1)*A(.5,1.5);const t=run({u:s.p[i*3],v:s.p[i*3+1],a,L:A(.12,.46),r0:A(.0026,.0056),r1:.0011,turn:5,cling:14,bridge:0,stay:0,kind:'root'});for(let j=0;j<t.n;j++){const x=j/(t.n-1),g=R.g(t.p[j*3],t.p[j*3+1])+t.r[j]*.4;t.p[j*3+2]=g+(s.p[i*3+2]-g)*max(0,1-x*4.5);t.free[j]=0;}stems.push(t);});
    many(44*full,()=>{const s=pick(mid);add(curl(point(s,floor(rnd()*(s.n-1)))));});
    // Thorns: horn: many small ones, few large; they lean back towards the root. Dry leaves, where they have stayed.
    jobs.push(()=>{
      for(const s of stems){if(s.kind!=='stem')continue;const L=s.n*s.ds,big=s.r[0];const each=(per,f)=>{for(let k=0;k<L*per;k++)if(rnd()<.92)f(1+floor(rnd()*(s.n-3)));};
        if(big>.011)each(big>.04?2.4:2.0,i=>thorns.push({s,i,g:A(.15,2.99),L:A(.034,.076)*min(1.2,.55+s.r[i]*14),r:A(.0074,.0125),lean:A(.35,.75),dice:rnd()}));
        each(big>.04?9:big>.0125?17:big>.006?13:5,i=>thorns.push({s,i,g:A(0,6.28),L:A(.007,.020)*(.7+min(.8,s.r[i]*22)),r:A(.0022,.0042),lean:A(.2,.9),dice:rnd()}));}
      const l=stems.filter(s=>s.kind==='stem'&&s.r[0]<.03);for(let k=0;k<300*full;k++){const s=pick(l),i=1+floor(rnd()*(s.n-2));leaves.push({p:point(s,i),free:s.free[i],size:A(.036,.082)*(rnd()<.12?1.35:1),turn:A(0,6.28),tilt:A(-.5,1.1),roll:A(-1,1),curl:A(.3,1.3),dice:rnd()});}});
    let at=0;
    return {stems,thorns,leaves,T,D,nu,nv,CELL,MX,MY,ground:R,rnd,down,step(n=1){for(let k=0;k<n&&at<jobs.length;k++)jobs[at++]();return at>=jobs.length;},get jobs(){return jobs.length;},
      // The way an arm lies: from its root, over what is there; the last of it curls up off the rock.
      // (An arm is the free end of a longer one: that comes out of the tangle and ends there in a knot.)
      arm(u,v,a,L,r){const w0=max(R.g(u,v)+r*.55,min(top(u,v),R.g(u,v)+.10)),m=run({u,v,a:a+PI+A(-.6,.6),w0,L:A(.7,1.7),r0:r*1.25,r1:r*.5,turn:A(1.5,2.6),cling:6,bridge:5,stay:1.05,old:A(.35,.6)});m.r[0]*=.80;m.r[1]*=1.15;add(m);return run({u,v,a,w0,L,r0:r,r1:r*.3,turn:A(1.8,3.6),cling:5,bridge:5,old:.4});},top,
      shade(){const n=nu*nv,a=new Float32Array(D),b=new Float32Array(n);for(let k=0;k<2;k++){for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=j*nu+i;b[q]=(a[q]*2+a[i?q-1:q]+a[i<nu-1?q+1:q]+a[j?q-nu:q]+a[j<nv-1?q+nu:q])/6;}a.set(b);}return a;}};
  }
  return {ground,plan,CELL};
})();
if(typeof module!=='undefined')module.exports={vineGrow};
