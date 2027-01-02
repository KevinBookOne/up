// More on his trunk (chest with the shoulders' tops and the foot of the neck, pelvis, and the stones that curve in round the core): see "MORE" in giant.js.
// He was made for a war that is long over. Two scars are left of it: a shot in the middle of his chest, aimed at the core (a melted bowl, cracks run out from it), and one long straight cut across his back.
// All else is ten thousand years of weather: layers that break off in ledges, a slab that has slipped and its heap below, blocks stuck in the split, outcrops at the edges of his shoulders,
// crags at the top and the foot of his back, crumbling rims with splinters round the open waist. Kept free for his machines (tech.js): the outer tops of both shoulders, the middle of his back.
{const all=()=>{   // (KEEP: all: its own text, for kept.js and the workers)
giantMore.push({name:'trunk',seed:202,rocks({rnd,ground,stone,carve,lump,tree}){
  const {sin,cos,hypot,PI,min,max}=Math,D=PI/180,C='chest',P='pelvis',Y=[0,1,0],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],neg=a=>a.map(v=>-v),unit=a=>{const l=hypot(...a);return a.map(v=>v/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],any=k=>[rnd(-k,k),rnd(-k,k),rnd(-k,k)];
  // What stands here already, so that the next stone lies on it: [part, planes].
  const mine=[],put=(part,planes,middle,o)=>{mine.push([part,planes]);stone(part,{planes,middle,...o});};
  const cast=(part,from,dir)=>{const d=unit(dir);let hit=ground(part,from,d);for(const [q,pl] of mine){if(q!==part)continue;let a=0,b=1e9,n;for(const [m,l] of pl){const k=dot(m,d),r=l-dot(m,from);if(k<-1e-6){if(r/k>a){a=r/k;n=m;}}else if(k>1e-6)b=min(b,r/k);else if(r<0)b=-1;if(b<a)break;}if(n&&a<b&&(!hit||a<hit.d))hit={p:add(from,d,a),n,d:a};}return hit;};
  // The plain rock as you see it from outside, looking along -look.
  const on=(part,p,look)=>{const N=unit(look),g=ground(part,add(p,N,140),neg(N));return g&&g.d<150?g:null;};
  // One slab. at: a place on the rock, out: away from it, up: across its layers; w, h: half as wide, half as thick; over, deep: how far it stands out and goes in; cut: how many broken corners; bend: how much its face is folded.
  // Only its face and its top are weathered: its other sides get darker the deeper they lie, so that it grows out of the rock. free: it stands alone, weathered all round.
  function slab(part,{at,out,up=Y,w,h,over,deep=8,cut=2,bend=.22,loose=.09,free=0,peak=0,fine,worn}){   // peak: its end is pointed
    const o=unit(out),u=unit(add(up,o,-dot(up,o))),s=cross(u,o),pl=[],face=add(at,o,over),x0=rnd(-.4,.4)*w,wall=(n,p,k)=>{n=unit(add(n,any(loose)));pl.push([n,dot(n,p),k]);};
    for(const k of [1,-1])wall(add(o,s,k*bend*rnd(.5,1.5)),add(face,s,x0),1);
    if(peak)for(const k of [1,-1])wall(add(o,u,k*peak*rnd(.6,1.4)),add(face,s,x0),1);
    wall(u,add(at,u,h),1);wall(neg(u),add(at,u,-h),0);for(const k of [1,-1])wall(s.map(v=>v*k),add(at,s,k*w),free);wall(neg(o),add(at,o,-deep),free);
    for(let i=0;i<cut;i++){const a=rnd()<.5?1:-1,b=rnd()<.62?1:-1,f=rnd()<.7?rnd(.3,1.1):0,n=unit([a/w,b/h,f/max(over,3)]);pl.push([add(add(o.map(v=>v*n[2]),s,n[0]),u,n[1]),0,1]);const q=pl[pl.length-1];q[1]=dot(q[0],at)+Math.abs(n[0])*w+Math.abs(n[1])*h+n[2]*over-min(w,h,over+deep)*rnd(.25,.8);}
    const m=min(w,h,(over+deep)/2);put(part,pl,add(at,o,(over-deep)/2),{fine:fine||max(3.7,min(8,m*1.65)),worn:worn||max(.25,min(1.5,m*.09)),rough:min(1.2,.2+m/12),chips:m>5?2:1,skin:[o,dot(o,at)]});
  }
  const lay=(part,p,look,o)=>{const g=on(part,p,look);if(g)slab(part,{at:g.p,out:add(unit(look),g.n,.6),...o});return g;};
  // A small stone: half sizes, how many faces. Its lower side is darker.
  function rock(part,p,h,faces){const pl=[],a=rnd(0,6),c=cos(a),s=sin(a),m=min(...h);for(let i=0;i<faces;i++){const y=1-2*(i+.5)/faces,q=Math.sqrt(1-y*y),e=unit(add([q*cos(i*2.4),y,q*sin(i*2.4)],any(.36))).map((t,k)=>t/h[k]**.6),n=unit(e),d=hypot(...n.map((v,k)=>v*h[k])),v=[n[0]*c+n[2]*s,n[1],n[2]*c-n[0]*s];pl.push([v,d*rnd(.76,1.02)+dot(v,p),v[1]>-.3?1:0]);}
    put(part,pl,p,{fine:max(3.4,m*1.3),worn:max(.15,m*.045),rough:min(1,.15+m/14),chips:0});}
  // Layers: from the place `at` on, seen from outside along -look; up: across the layers. each: [how thick, how far it stands out, from, to (along them)].
  function beds(part,{at,look,up,each,gap=.14,wide=[9,18],out=.55}){const N=unit(look),b=unit(add(up,N,-dot(up,N))),s=cross(b,N);let h=0;
    for(const [t,over,u0,u1] of each){for(let u=u0+rnd(0,5);u<u1;){const w=min(rnd(...wide),(u1-u)/2+4),mid=u+w;u+=2*w+1;if(rnd()<gap)continue;const g=on(part,add(add(at,s,mid),b,h+t/2),N);
        if(g&&dot(g.n,N)>.25)slab(part,{at:g.p,out:add(N.map(v=>v*out),g.n,1-out),up:add(b,any(.06)),w,h:t/2,over:over*rnd(.6,1.3),deep:9});}h+=t+.4;}}
  // A ridge of layers that all lean the same way: each stands out most in its middle and dies away to the sides, some farther out than the one above, some less. Their tops carry green, below them it is dark:
  // without the sun (his back) that is all that shows its shape. each: [where its middle is, how thick, how far out, half wide, how far it goes on to the left and to the right of the picture].
  function ridge(part,top,look,up,each){let y=top;const m=look[2]<0?-1:1,b=unit(up);for(const [x,t,over,w,l,r] of each){y-=t/2;
      const go=(dx,w,over,h,drop=0)=>lay(part,[x+dx,y-b[0]*dx+t/2-h-drop,0],look,{up:add(up,any(.05)),w,h,over,deep:10,cut:t>20?4:3,bend:over>12?.5:.3,loose:t>20?.11:.07});
      go(rnd(-2,2),w,over*rnd(.9,1.1),t/2*rnd(.95,1.1));for(const [k,far] of [[-1,l],[1,r]]){let u=w*.85;while(u<far){const q=min(rnd(8,17)*(.75+t/30),(far-u)/2+5),f=1-u/(far+16);go(m*k*(u+q),q,max(3,over*.72*f*rnd(.8,1.2)),t/2*rnd(.55,1),rnd(0,3));u+=2*q+rnd(0,3);}}y-=t/2+.4;}}
  // Fallen stones, small ones and broken blocks: they lie where it is flat enough. at: from above; wide: how far to the side and to the front; low: how far down they may lie.
  function scree(part,{at,wide,n,size:[a,b],low=30,flat=.62}){for(let i=0,k=0;k<n&&i<n*3;i++){const r=Math.sqrt(rnd()),q=rnd(0,2*PI),g=cast(part,[at[0]+wide[0]*r*cos(q),at[1],at[2]+wide[1]*r*sin(q)],[0,-1,0]);if(!g||g.d>low||g.n[1]<flat||part===P&&g.p[1]<15-(g.p[2]-60)*.4)continue;   // (P: his thigh comes up in the crack there)
      const m=a*(b/a)**(rnd()**2),h=[m*rnd(.9,1.35),m*rnd(.65,.95),m*rnd(.8,1.15)];k++;
      if(m<3.6)rock(part,add(g.p,Y,h[1]*rnd(.25,.6)),h,9);else{const q=rnd(0,6);slab(part,{at:add(g.p,Y,h[1]*rnd(.1,.5)),out:[sin(q),rnd(-.15,.15),cos(q)],up:add(add(Y,g.n),any(.35)),w:h[0]*1.1,h:h[1],over:h[2],deep:h[2],free:1,cut:4,bend:.35,loose:.16});}}}

  // ==================== the shot in his chest (first of all: what the weather did lies over it) ====================
  // The shot: a ball of rock is gone from the big slab in the middle of his chest. at: its middle, wide: the bowl's half width, deep. Cracks: [in which direction (degrees), how far they run].
  const hole=(()=>{const o=unit([-.04,.10,1]),g=ground(C,add([-5,116,80],o,60),neg(o)),wide=22,deep=12.5,R=(wide*wide+deep*deep)/(2*deep),u=unit(add(Y,o,-dot(Y,o))),s=cross(u,o);return {o,u,s,R,wide,deep,p:g.p,c:add(g.p,o,R-deep)};})();
  const cracks=[[8,66],[55,44],[136,66],[184,50],[219,66],[327,58]].map(([a,l],i)=>[a*D,l,i]);
  const inHole=p=>{const q=add(p,hole.p,-1),h=dot(q,hole.o),x=dot(q,hole.s),y=dot(q,hole.u);return [h,x,y,hypot(x,y)];};
  const crack=(x,y,r,more=0)=>{let best=0;if(r<hole.wide-2)return 0;for(const [a,l,i] of cracks){if(r>l||x*cos(a)+y*sin(a)<0||Math.abs(y*cos(a)-x*sin(a))>12)continue;const t=a+(9*(lump(r/8,i*3,2)-.5)+4*(lump(r/3,i*3,5)-.5))/r,e=x*cos(t)+y*sin(t);if(e<0)continue;const w=2.9*(1-r/l)**.6*(.8+.4*lump(r/5,i*3,1))+more,k=1-Math.abs(y*cos(t)-x*sin(t))/w;if(k>best)best=k;}return best;};
  carve(C,{near:p=>{if(p[2]<0)return 0;const [h,x,y,r]=inHole(p);return h<-16||h>12?0:r<66&&h>-10&&crack(x,y,r,1)>0?2.6:r<hole.wide+4?4:0;},
    to:(p,n)=>{if(p[2]<0)return null;const [h,x,y,r]=inHole(p);if(h<-22||h>16||r>66)return null;let q=p,open;const d=add(p,hole.c,-1),l=hypot(...d),warp=add(add(d,hole.s,3.5*(lump(y/8,h/10,3)-.5)+.05*x),hole.u,3.5*(lump(x/8,h/10,9)-.5)),R=hole.R*(1+.10*(lump(x/11,y/11,4)-.5))*l/hypot(...warp);if(l<R){q=add(hole.c,d,R/l);open=.40;}
      const k=h>-14&&l>=R?crack(x,y,r)*max(0,min(1,(dot(n,hole.o)-.4)/.35)):0;if(k>0){q=add(q,hole.o,-7*k**.7*min(1,(l-R)/3));open=min(open??1,.7-.7*k);}return q===p?null:[q,open];}});
  // Its rim has broken up, most of all where the shot came in from.
  for(const [a,r,w,h,over] of [[64,27,8,4.5,6],[92,27,5,3.5,4],[-32,26,6,4,4]]){const p=add(add(hole.p,hole.s,cos(a*D)*r),hole.u,sin(a*D)*r),g=on(C,p,hole.o);if(g)slab(C,{at:g.p,out:add(hole.o,add(hole.s.map(v=>v*cos(a*D)),hole.u,sin(a*D)),.35),up:add(hole.u.map(v=>v*sin(a*D)),hole.s,cos(a*D)),w,h,over,deep:7,cut:3,bend:.3});}

  // ==================== the chest, front ====================
  // Layers come out of his right shoulder and run down to the split; they break off, and go on beyond it.
  const down=[.20,1,.16];
  beds(C,{at:[-52,120,0],look:[-.18,0,1],up:down,each:[[15,9,-40,-4],[7,15,-46,2],[17,11,-52,8],[6,14,-46,16]]});
  beds(C,{at:[-46,95,0],look:[-.2,.1,1],up:down,each:[[8,11,-14,14]],gap:0});   // the roof of a cave in the crack below
  for(const [x,y,w,h,o] of [[26,131,7,6,3],[27,112,8,9,7],[24,98,6,5,3]])slab(C,{at:[x,y,76],out:[rnd(-.2,.2),.2,1],up:[rnd(-.5,.5),1,.2],w,h,over:o,deep:14,cut:4});   // stuck in the split
  // The left side of his chest has slid: the broken edge it left, the slab that hangs, the heap on the ledge below.
  beds(C,{at:[72,137,0],look:[.25,.1,1],up:[-.12,1,.1],each:[[11,8,-40,26],[7,15,-30,20]],gap:.1});
  lay(C,[71,109,0],[.24,0,1],{out:[.26,-.24,1],up:[.27,1,0],w:25,h:16,over:11,deep:3,cut:3,bend:.12,fine:6.5});lay(C,[95,102,0],[.4,0,1],{up:[-.25,1,0],w:8,h:12,over:7,cut:3});
  scree(C,{at:[76,89,61],wide:[28,8],n:18,size:[2.6,8.5],flat:.5});scree(C,{at:[-18,92,70],wide:[32,6],n:9,size:[2.2,5]});scree(C,{at:[-52,118,80],wide:[34,9],n:10,size:[2.2,5]});
  // A pillar that has parted from his right side.
  lay(C,[-86,103,0],[-.4,0,1],{up:[.12,1,.1],w:10,h:22,over:13,cut:4,bend:.4});lay(C,[-79,76,0],[-.35,0,1],{up:[-.2,1,.2],w:12,h:8,over:12,cut:3,bend:.35});

  // ==================== the shoulders ====================
  // His left: layers that dip into him, broken into steps. His right: a crag that leans, slabs against it. Both at the edges: the plateaus themselves stay free.
  const dip=[.34,1,-.28];
  for(const [x,y,z,yaw,w,h,o,d] of [[78,199,-41,.1,17,6,12,9],[88,205,-46,.4,10,5,8,7],[102,186,-40,.5,11,7,9,8],[82,193,25,.35,14,5,9,10],[97,187,31,.6,9,4.5,7,8]])slab(C,{at:[x,y,z],out:[sin(yaw),0,cos(yaw)],up:dip,w,h,over:o,deep:d,free:1,cut:3});
  scree(C,{at:[97,240,28],wide:[17,10],n:12,size:[2.6,6.5],low:75});
  for(const [x,y,z,yaw,w,h,o,d,ux] of [[-74,203,-43,.3,14,15,10,9,.28],[-90,195,-44,.9,10,10,8,8,-.3],[-94,192,20,.3,13,7,8,9,.4],[-86,190,30,-.1,10,8,7,8,.15]])slab(C,{at:[x,y,z],out:[sin(yaw),.1,cos(yaw)],up:[ux,1,.12],w,h,over:o,deep:d,free:1,cut:4,bend:.35});
  scree(C,{at:[-95,240,28],wide:[17,10],n:12,size:[2.6,6.5],low:75});

  // ==================== the back ====================
  // A crag below the neck, one at the foot of his back; between them the middle stays free, and the layers go on only at both sides. Beside it a slab has slipped.
  const back=[0,.06,-1];
  ridge(C,189,back,[.20,1,-.30],[[16,9,10,13,50,8],[8,23,24,17,34,30],[-2,6,12,12,16,44]]);
  ridge(C,97,back,[.20,1,-.30],[[6,21,22,18,12,30],[2,6,11,12,0,46],[-2,12,16,13,14,30],[0,8,9,10,0,12]]);
  beds(C,{at:[-62,122,0],look:[-.25,.1,-1],up:[.20,1,-.3],each:[[8,9,-24,22],[19,14,-20,20],[6,8,-26,16]]});
  lay(C,[62,126,0],[.2,0,-1],{out:[.2,-.26,-1],up:[.34,1,0],w:23,h:15,over:11,deep:3,cut:3,bend:.12,fine:6.5});
  // The cut: a straight line over the plain rock, from his right side down to the rim. It goes through every crag there; only what fell later lies over it.
  const cut=(()=>{const A=[-94,126],B=[62,50],l=hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],z=k=>{const g=on(C,[A[0]+d[0]*l*k,A[1]+d[1]*l*k,0],[0,0,-1]);return g?-g.p[2]:60;},a=z(.05),b=z(.5),c=z(.95);return {A,d,l,high:k=>a*(1-k)*(1-2*k)+4*b*k*(1-k)+c*k*(2*k-1)};})();
  const inCut=p=>{const x=p[0]-cut.A[0],y=p[1]-cut.A[1],k=(x*cut.d[0]+y*cut.d[1])/cut.l,e=Math.abs(y*cut.d[0]-x*cut.d[1]);return [k,e];},blade=(k,e)=>{const t=10.5*max(0,min(1,7*k,7*(1-k)))**.5;return cut.high(k)+2-t+t*(e/(3.6*(.85+.3*lump(k*30,2,3))))**1.5;};
  carve(C,{near:p=>{if(p[2]>0)return 0;const [k,e]=inCut(p);return k>-.02&&k<1.02&&e<5.5&&-p[2]>cut.high(k)-11?3:0;},
    to:p=>{if(p[2]>0)return null;const [k,e]=inCut(p);if(k<0||k>1||e>9)return null;const f=blade(k,e);return -p[2]>f?[[p[0],p[1],-f],min(1,.25+.2*e)]:null;}});
  scree(C,{at:[62,126,-68],wide:[34,12],n:12,size:[2.4,6.5]});scree(C,{at:[-62,118,-72],wide:[30,12],n:12,size:[2.4,6.5]});

  // ==================== the pelvis ====================
  scree(P,{at:[-10,34,65],wide:[40,11],n:16,size:[2.4,6.5],low:24});scree(P,{at:[60,38,67],wide:[23,10],n:26,size:[2.6,9.5],low:26.5});   // what fell from the chest
  beds(P,{at:[46,-2,0],look:[.1,0,1],up:[-.12,1,.15],each:[[13,9,-24,18]]});
  lay(P,[-36,13,0],[-.1,0,1],{up:[.15,1,.15],w:13,h:7,over:8,cut:4,bend:.35});
  ridge(P,34,back,[.18,1,-.30],[[2,8,10,12,16,16],[-4,26,20,17,24,34],[-6,7,10,12,0,26],[-2,15,13,13,14,0]]);
  lay(P,[100,28,4],[1,0,.15],{up:[0,1,.25],w:16,h:8,over:6,cut:3});lay(P,[-100,29,-10],[-1,0,-.1],{up:[0,1,-.3],w:14,h:11,over:6,cut:4});

  // ==================== the rims round the core ====================
  // Teeth: broken stones that hang from the chest's rim and stand on the hips' rim, close together in groups, big ones between small ones. round: where round him (0: his front, 90: his left); in: how far in from his outside.
  const half={chest:[84,60,24],pelvis:[80,56,96]},tooth=(part,round,into,w,over,lean=0)=>{const up=part===P,[a,b,y]=half[part],q=round*D,x=sin(q)*a*into,z=cos(q)*b*into,g=ground(part,[x,up?y+80:y-90,z],[0,up?-1:1,0]);if(!g||(up?g.p[1]>62:g.p[1]<40))return;
    const o=unit([sin(q)/a,0,cos(q)/b]),s=[o[2],0,-o[0]];slab(part,{at:g.p,out:add(add([0,up?1:-1,0],o,.16),s,lean),up:o,w,h:w*rnd(.45,.7),over,deep:7,cut:1,bend:1.4,peak:1.2,free:1,loose:.14,worn:.3,fine:max(3.4,w*.8)});};
  const teeth=(part,l)=>{for(const [round,into,w,over,lean] of l){tooth(part,round,into,w,over,lean);if(rnd()<.7)tooth(part,round+(rnd()<.5?1:-1)*(w*1.3+2),into+rnd(-.05,.05),w*rnd(.45,.65),min(10,over*rnd(.4,.7)),rnd(-.3,.3));}};
  teeth(C,[[-38,.96,8,18,.12],[-14,1.02,9,20,-.25],[21,.98,9,25,.2],[-54,.95,5,13],[104,.93,5.5,15],[154,.95,6,17,-.15],[-152,.95,5,13,.1],[-100,.93,5.5,15]]);
  teeth(P,[[71,.97,6,15,.1],[106,.95,5.5,11,.12],[124,.93,7.5,22,-.1],[139,.93,5,14,.15],[155,.92,6.5,14],[-66,.97,5.5,14,-.1],[-98,.92,5.5,15]]);
  // Shells that peel off the backs of the long stones.
  for(const [part,x,y,lx,lz,w,h,tilt] of [[C,0,44,.1,-1,9,13,.24],[C,-40,40,-.6,-1,8,14,.3],[C,60,38,.9,-.9,7,12,.26],[C,-70,52,-1,.2,7,13,.22],[C,74,44,1,.12,7,12,.25],[P,0,76,.05,-1,9,15,.22],[P,-30,64,-.5,-1,8,13,.3],[P,-58,72,-1,-.6,8,16,.24],[P,-70,62,-1,.25,7,14,.26],[P,78,58,1,.1,7,14,.22]]){const N=unit([lx,0,lz]),g=on(part,[x*.6,y,0],N);
    if(g)slab(part,{at:g.p,out:add(add(N,g.n,.4),Y,part===C?tilt:-tilt),up:add(Y,any(.15)),w,h,over:4.5,deep:2,cut:4,bend:.25,fine:5});}

  // Where something would grow: on the ledges (more-trees.js decides what it looks like).
  const root=add(add(hole.c,unit(add(hole.o,hole.u,.75)),-hole.R),Y,.5);tree(C,root,unit([0,.6,1]),{kind:'old',high:24});   // the oldest one grows where the shot went in
  for(const [part,x,y,z,kind,high] of [[C,44,165,76,'dead',7],[C,74,142,84,'grove'],[C,-62,150,74,'bush'],[C,84,232,24,'grove'],[C,4,182,-88,'dead',8],[C,-60,150,-98,'grove'],[C,52,150,-86,'bush'],[C,10,92,-90,'bush'],[P,58,30,72,'dead',6],[P,-36,40,74,'bush'],[P,108,50,4,'grove',4],[P,-4,50,-90,'grove',4]]){
    const g=cast(part,[x,y,z],[0,-1,0]);if(g&&g.n[1]>.35)tree(part,g.p,g.n,{kind,...(high?{high}:{})});}
}});
};(giantMore.source=giantMore.source||[]).push(all);all();}
