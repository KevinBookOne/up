'use strict';
// HOW THE SIEGE ARM LOOKS (siege-arm.js; browser only but for siegeArmForm): grey timber driven into his rock, two posts and a beam against which the arm strikes, wound with sacking; between the posts a thick skein of twisted rope, bronze at its ends: that is what pulls; the arm, once broken and splinted, its wide spoon; the rope that holds it, a strip of red cloth on it, round an iron block to a drum with a toothed wheel, and on that a stone that swings with his steps and winds it. Over there the pale places. One mesh, drawn at once. (Timber, iron, bronze, hemp: old-kit.js.)
// siegeArmForm(b): its triangles; b: one of siegeArm's. siegeArmLook(scene, level, b, S): one of them in a level.
const siegeArmForm=(()=>{
  const K=oldKit,{S,X,Y,Z,TAU,add,sub,cross,unit,mul,hash,noise,bag,v,f:face,rod,sweep,beam,dome,box,loop,turned,hawser,wood,iron,bronze}=K,{sin,cos,max,min,round,hypot,abs,PI,floor}=Math,F=siegeRules,BONE={fixed:0,top:1,arm:2,drum:3,weight:4,jaw:5,rag:6,count:7},SCAR=21,CHIP=22,RED=23,BALL=24;
  function form(b_){
    const b=bag(),on=(bone,g)=>{b.bone=bone;g();b.bone=0;},deck=b_.deck,seed=(b_.i*37+round(abs(b_.at[1])*3))|0,h=(i,n=1)=>hash(i,seed,n),rockAt=(x,y)=>b_.out(x,y,4),{AXLE,POST:Q,BAR,BOARDS:D,DRUM,BLOCK,SIDE,SPOON}=F;
    const nails=(l,n,r=.024)=>{for(const p of l)dome(b,p,n,r,r*.8,S.DARK,iron(.4,.7),6);};
    // ---------- what stands: driven into him ----------
    if(deck){
      for(const [i,u] of F.BEAMS.entries()){const w=.24+.2*h(i,2),z1=2.02+.18*h(i,3);beam(b,[u,-.60,-3.2],[u+.03,-.61,z1],.30,.34,Y,S.WOOD,wood(w),{torn:.30,seed:seed+i});beam(b,[u,-3.1,min(-1.2,rockAt(u,-3.1)-.4)],[u,-.74,1.10],.24,.26,Z,S.WOOD,wood(w+.25),{seed:seed+i+5});
        beam(b,[u,-.60,1.28],[u,-.60,1.48],.36,.40,Y,S.IRON,iron(.4,.65));nails([[u+.18,-.50,1.38],[u+.18,-.72,1.38]],X,.036);
        // His rock broken and wedged in round each.
        for(let k=0;k<8;k++){const a=k/8*TAU+u,q=.30+.22*h(k,i+5),x=u+cos(a)*q,y=-.60+sin(a)*q,z=rockAt(x,y),m=unit([cos(a)*.75,sin(a)*.75,.75]),x1=unit(cross([.3,1,.1],m));if(y>-.2)continue;box(b,[x,y,z-.05],x1,unit(cross(m,x1)),m,.26+.28*h(k,1),.20+.22*h(k,2),.30+.26*h(k,3),S.ROCK,[h(k,4),.8,.2,0],{chip:.22,bev:.05,seed:k+i*3+seed});}}
      // Boards, each its own; a round hole sawn into them for the spoon.
      const m=round((D[1]-D[0])/.27),w=(D[1]-D[0])/m;for(let i=0;i<m;i++){const x=D[0]+(i+.5)*w,g=h(i,6),e=h(i,1),z0=D[2]-.25*g,z1=D[3]-.02-.30*e*e,q=max(abs(x)-w*.35,0),c=q<1?(1-q*q)**.5:0,y=-.055+(h(i,8)-.5)*.010,t=wood(h(i,7),.44),put=(a,c,s)=>{if(c-a>.12)beam(b,[x+(g-.5)*.02,y,a],[x+(e-.5)*.03,y+(h(i,9)-.5)*.008,c],w-.022,.10,Y,S.WOOD,t,{torn:.05+.15*g,seed:seed+20+i+s});};
        if(c>.05){put(z0,-c,0);put(c,z1,1);}else put(z0,z1,0);for(const z of [-.82,.82])if(z*z+x*x>1.12)for(const k of [-.06,.06])nails([[x+k,-.004,z]],Y,.018);}
      // The bed under the spoon.
      for(let i=0;i<5;i++)beam(b,[-.95+i*.47,-.34,-1.15],[-.95+i*.47,-.345,1.15],.40,.09,Y,S.WOOD,wood(.2+.1*(i%3),.5),{torn:.08,seed:seed+60+i});
    }
    for(const s of [-1,1]){beam(b,[-2.25,-.27,s*Q.z],[6.8,-.275,s*Q.z],.30,.32,Y,S.WOOD,wood(.35+.12*s),{torn:.16,seed:seed+70+s});for(const x of [-1.9,3.4,6.25])beam(b,[x-.07,-.27,s*Q.z],[x+.07,-.27,s*Q.z],.335,.355,Y,S.IRON,iron(.45,.65));}
    // Old stones that were still to be thrown.
    for(const [i,q] of F.STONES.entries())ball(b,q,q[3]*1.06,[.35+.2*i,.8,.35,.12],seed+i,26,15);
    // The posts, their stays, the beam: they give together as it strikes (top).
    on(BONE.top,()=>{
      for(const s of [-1,1]){
        const z=s*Q.z;beam(b,[Q.x,-.44,z],[Q.x-.02,Q.top+(s>0?.12:-.05),z],Q.w*2,Q.d*2,Z,S.WOOD,wood(.5+.18*s,.3),{torn:s>0?.42:.12,seed:seed+80+s});for(const y of [.05,1.72,3.32,4.95])beam(b,[Q.x,y,z],[Q.x,y+.13,z],Q.w*2+.045,Q.d*2+.045,Z,S.IRON,iron(.42,.62));for(const y of [.115,1.785,3.385,5.015])nails([[Q.x-.09,y,z+s*(Q.d+.02)],[Q.x+.09,y,z+s*(Q.d+.02)]],[0,0,s],.030);
        beam(b,[4.24,4.70,z],[6.5,-.22,z],.24,.28,Z,S.WOOD,wood(.3+.1*s,.4),{seed:seed+84+s});beam(b,[4.08,1.82,z],[3.10,-.16,z],.20,.22,Z,S.WOOD,wood(.55,.4),{seed:seed+88+s});
        // An iron shoe where the front stay meets the post, a rope round it.
        beam(b,[4.12,4.52,z],[4.42,4.50,z],.36,.36,Y,S.IRON,iron(.5,.7));for(let k=0;k<4;k++){const y=.42+.075*k,l=[];for(let j=0;j<=14;j++){const a=j/14*TAU,c=max(abs(cos(a)),abs(sin(a)));l.push([6.18-.44*(y-.42)+cos(a)*.17/c**.7,y+.05*sin(a),z+sin(a)*.19/c**.7]);}rod(b,l,.032,6,S.ROPE,[.4,1,0,0],{caps:false});}
        // The ends of the skein: bronze, a bar across it, teeth to hold what was wound.
        turned(b,[AXLE[0],AXLE[1],s*(Q.z+Q.d)],[0,0,s],[[.46,0,1],[.47,.03],[.45,.10,1],[.36,.12],[.33,.20],[.20,.24,1],[0,.24,1]],24,S.BRONZE,bronze,{wob:.02,seed:seed+s});for(let k=0;k<14;k++){const a=k/14*TAU;box(b,[AXLE[0]+cos(a)*.475,AXLE[1]+sin(a)*.475,s*(Q.z+Q.d+.05)],[cos(a),sin(a),0],[-sin(a),cos(a),0],Z,.07,.085,.085,S.BRONZE,bronze,{chip:.06,seed:k});}
        beam(b,[AXLE[0]-.30,AXLE[1]-.16,s*(Q.z+Q.d+.25)],[AXLE[0]+.30,AXLE[1]+.16,s*(Q.z+Q.d+.25)],.09,.07,Z,S.IRON,iron(.5,.5));
      }
      // The skein: rope upon rope, twisted.
      for(const s of [-1,1])for(let k=0;k<34;k++){const ring=k<20?0:k<30?1:2,n=[20,10,4][ring],a=(k-[0,20,30][ring])/n*TAU+ring*.3,r=[.325,.235,.12][ring],l=[];for(let j=0;j<=5;j++){const u=j/5,q=r*(1-.34*sin(u*PI/2)),e=a+s*1.25*u;l.push([AXLE[0]+cos(e)*q*(1+.03*h(k,3)),AXLE[1]+sin(e)*q,s*(.70-.56*u)]);}rod(b,l,.046,6,S.ROPE,[.25+.35*h(k,2),1,ring?.1:0,0],{caps:false});}
      // The beam; round its middle old sacking, bound: here the arm strikes.
      beam(b,[BAR[0],BAR[1],-1.28],[BAR[0]+.02,BAR[1]-.01,1.24],.36,.38,Y,S.WOOD,wood(.62,.3),{torn:.22,seed:seed+90});for(const z of [-1.0,-.60,.60,1.0])beam(b,[BAR[0],BAR[1],z-.05],[BAR[0],BAR[1],z+.05],.40,.42,Y,S.IRON,iron(.45,.6));
      turned(b,[BAR[0]-.03,BAR[1]-.02,-.47],Z,[[.22,0,1],[.31,.03],[.345,.22],[.33,.44],[.35,.62],[.31,.90],[.22,.94,1]],18,S.CLOTH,[.4,1,.3,0],{wob:.18,seed:seed+2});for(const z of [-.36,-.20,-.17,.05,.24,.28,.40]){const l=[];for(let j=0;j<=16;j++){const a=j/16*TAU,q=.345+.012*sin(a*3+z*30);l.push([BAR[0]-.03+cos(a)*q,BAR[1]-.02+sin(a)*q,z+.02*sin(a+z*9)]);}rod(b,l,.016,5,S.ROPE,[.4,1,0,0],{caps:false});}
      for(const [z,l,w] of [[-.30,.55,.09],[.12,.38,.07],[.34,.68,.08]])sweep(b,[[BAR[0]-.30,BAR[1]-.20,z],[BAR[0]-.33,BAR[1]-.20-l*.5,z+.02],[BAR[0]-.31,BAR[1]-.20-l,z+.05]],[[-w,-.004],[w,-.004],[w,.004],[-w,.004]],X,S.CLOTH,[.4,1,.3,0],{torn:.14,seed:seed+l*40|0});
    });
    // ---------- the arm, told as it lies tight ----------
    on(BONE.arm,()=>{
      const dir=unit([-cos(F.LEAN),-sin(F.LEAN),0]),up=[-dir[1]*-1,0,0],n=[-sin(F.LEAN),cos(F.LEAN),0],P=(r,a=0,z=0)=>[AXLE[0]+dir[0]*r+n[0]*a,AXLE[1]+dir[1]*r+n[1]*a,z],L=F.LONG;
      beam(b,P(-F.BUTT),P(2.05),.30,.35,n,S.WOOD,wood(.58,.3),{torn:.10,seed:seed+100});beam(b,P(1.55,.008),P(L+.16,.004),.27,.31,n,S.WOOD,wood(.42,.3),{seed:seed+101});
      // Once it broke: two splints, bound with rope and iron.
      for(const s of [-1,1])beam(b,P(1.05,.03*s,s*.175),P(2.42,-.02*s,s*.172),.055,.22,n,S.WOOD,wood(.75,.3),{torn:.12,seed:seed+103+s});
      const wrap=(r,hw,hh,t=.026,more=0)=>{const l=[];for(let j=0;j<=16;j++){const a=j/16*TAU,c=max(abs(cos(a)),abs(sin(a)));l.push(P(r+more*j/16,sin(a)*hh/c**.72,cos(a)*hw/c**.72));}rod(b,l,t,6,S.ROPE,[.32+.2*hash(r*91,3),1,0,0],{caps:false});};
      for(const r0 of [1.18,1.88])for(let k=0;k<7;k++)wrap(r0+k*.050,.225,.205,.027,.045);for(let k=-3;k<=3;k++)wrap(k*.062,.185,.215,.034);
      for(const [r,w] of [[.52,.12],[2.36,.10],[F.YOKE,.13],[3.72,.09]])beam(b,P(r-w/2),P(r+w/2),.335-.02*(r>2),.385-.03*(r>2),n,S.IRON,iron(.45,.6));nails([P(.52,.21,.07),P(.52,.21,-.07),P(2.36,.19,0),P(F.YOKE,.19,.06),P(F.YOKE,.19,-.06),P(3.72,.18,0)],n,.030);
      // The iron at which the rope pulls: a pin through the arm, an eye at its end.
      rod(b,[P(F.YOKE,-.02,-.24),P(F.YOKE,-.02,F.SIDE+.02)],.036,9,S.DARK,iron(.5,.55));loop(b,P(F.YOKE,-.075,F.SIDE),X,Y,.085,.085,.026,S.DARK,iron(.5,.4),14,7);dome(b,P(F.YOKE,-.02,F.SIDE+.02),Z,.055,.04,S.DARK,iron(.45),8);
      // The spoon: staves and iron, wide, its rim worn; two straps under it, out to the arm.
      const q=SPOON,o=[0,0,0];turned(b,o,Y,[[.60,q.under-.02],[.88,q.under+.02],[q.out,-.06],[q.out+.02,-.03,1]],30,S.WOOD,wood(.42,.40),{wob:.014,seed:seed+7});turned(b,o,Y,[[q.out,-.045],[q.lip-.012,-.026],[q.lip,-.008,1],[q.lip-.004,.006],[q.out+.01,q.rim-.02],[q.out-.03,q.rim+.008],[q.in+.02,q.rim+.012],[q.in-.004,q.rim-.004],[q.in-.006,q.rim-.075,1]],40,S.IRON,iron(.42,.40),{wob:.012,seed:seed+9});
      // (Its side: staves; its floor: planks; under it two more across them.)
      for(let k=0;k<22;k++){const a=(k+.5)/22*TAU,c=[cos(a),0,sin(a)];beam(b,[c[0]*(q.in+.03),q.under,c[2]*(q.in+.03)],[c[0]*(q.in+.035),q.rim-.03,c[2]*(q.in+.035)],.222,.075+.012*h(k,41),c,S.WOOD,wood(h(k,42),.40),{seed:seed+k});}
      for(let k=0;k<6;k++){const z=-.665+k*.266,l=(q.in*q.in-max(0,abs(z)-.08)**2)**.5-.01;beam(b,[-l,q.floor-.036-.006*h(k,43),z],[l,q.floor-.036-.006*h(k,44),z],.250,.072,Y,S.WOOD,wood(.2+.6*h(k,45),.38),{seed:seed+k+3});}for(const x of [-.42,.42])beam(b,[x,q.under-.035,-.78],[x,q.under-.035,.78],.17,.07,Y,S.WOOD,wood(.4,.4),{seed:seed+44});
      for(let k=0;k<12;k++){const a=k/12*TAU+.13;if(abs(a)<.25||abs(a-TAU)<.25)continue;dome(b,[cos(a)*(q.out+.075),q.rim-.075,sin(a)*(q.out+.075)],[cos(a)*.55,.83,sin(a)*.55],.024,.020,S.DARK,iron(.4,.5),6);dome(b,[cos(a)*(q.in-.006),q.rim-.04,sin(a)*(q.in-.006)],[-cos(a),0,-sin(a)],.018,.014,S.DARK,iron(.4,.5),6);}
      
      for(const s of [-1,1]){const l=[P(3.35,-.10,s*.155),P(3.95,-.16,s*.17),[.98,-.10,s*.22],[.80,q.under-.02,s*.30],[.2,q.under-.055,s*.34],[-.62,q.under-.05,s*.30]];sweep(b,l,[[-.045,-.014],[.045,-.014],[.045,.014],[-.045,.014]],Z,S.IRON,iron(.5,.65),{seed:seed+s});nails([P(3.45,-.10,s*.175),P(3.7,-.12,s*.178)],[0,0,s],.026);}
      // The arm's end lies on the rim, an iron tongue over it.
      beam(b,P(L-.30,.165),P(L+.17,.165),.20,.022,n,S.IRON,iron(.5,.5));nails([P(L-.2,.18,.05),P(L-.2,.18,-.05),P(L+.02,.18,0)],n,.026);
      // Scratched by all it has thrown: a few chips of pale stone still lie in it.
      for(let k=0;k<7;k++){const a=k*2.4+.4,r=.25+.42*h(k,31);box(b,[cos(a)*r,q.floor+.012,sin(a)*r],unit([cos(k),.1,sin(k)]),Y,unit(cross(Y,unit([cos(k),0,sin(k)]))),.05+.05*h(k,32),.030,.04+.04*h(k,33),CHIP,[h(k,34),.9,.2,0],{chip:.3,bev:.008,seed:k});}
    });
    // ---------- what winds it ----------
    for(const z of [-.82,.82])box(b,[DRUM[0],DRUM[1]-.22,z],X,Y,Z,.34,.62,.20,S.WOOD,wood(.4,.4),{chip:.05,seed:seed+z*9|0});for(const z of [-.82,.82])beam(b,[DRUM[0]-.19,DRUM[1]+.03,z],[DRUM[0]+.19,DRUM[1]+.03,z],.215,.14,Y,S.IRON,iron(.45,.6));
    on(BONE.drum,()=>{
      const p=[DRUM[0],DRUM[1],0];turned(b,[p[0],p[1],-.66],Z,[[0,0,1],[F.ROLL,0,1],[F.ROLL+.006,.05],[F.ROLL,1.60],[.11,1.62,1],[.10,2.62,1],[0,2.62,1]],16,S.WOOD,wood(.45,.35),{wob:.05,seed:seed+11});for(let k=0;k<6;k++){const z=F.SIDE-.17+k*.064,l=[];for(let j=0;j<=16;j++){const a=j/16*TAU;l.push([p[0]+cos(a)*(F.ROLL+.035),p[1]+sin(a)*(F.ROLL+.035),z+.05*j/16]);}rod(b,l,.036,6,S.ROPE,[.4,1,0,0],{caps:false});}
      // The toothed wheel.
      turned(b,[p[0],p[1],1.085],Z,[[.09,0,1],[.36,0,1],[.375,.012],[.375,.078],[.36,.09,1],[.30,.09,1],[.29,.062,1],[.15,.062,1],[.14,.10,1],[.09,.10,1]],32,S.DARK,iron(.42,.33),{wob:.01,seed:seed+12});for(let k=0;k<18;k++){const a=k/18*TAU;box(b,[p[0]+cos(a)*.395,p[1]+sin(a)*.395,1.13],unit([cos(a+.35),sin(a+.35),0]),unit([-sin(a+.35),cos(a+.35),0]),Z,.115,.062,.078,S.DARK,iron(.5,.3),{chip:.04,seed:k});}for(let k=0;k<4;k++){const a=k/4*TAU+.3;beam(b,[p[0]+cos(a)*.10,p[1]+sin(a)*.10,1.185],[p[0]+cos(a)*.33,p[1]+sin(a)*.33,1.172],.075,.05,Z,S.IRON,iron(.4,.45));}
    });
    // The tooth that holds it.
    rod(b,[[DRUM[0]-.74,.36,1.13],[DRUM[0]-.52,.50,1.13],[DRUM[0]-.33,.68,1.13]],u=>.045-.018*u,7,S.DARK,iron(.5,.5));box(b,[DRUM[0]-.76,.17,1.13],X,Y,Z,.14,.42,.16,S.WOOD,wood(.35,.4),{seed:seed+14});
    on(BONE.weight,()=>{
      const p=[DRUM[0],DRUM[1],F.WEIGHT+.02];for(const s of [-1,1])beam(b,[p[0],p[1]+.12,p[2]+s*.10],[p[0],p[1]-1.62,p[2]+s*.10],.075,.028,Z,S.IRON,iron(.45,.65));turned(b,[p[0],p[1],p[2]-.16],Z,[[.125,0,1],[.135,.02],[.135,.07,1],[.115,.075,1],[.115,.25,1],[.135,.255,1],[.135,.30],[.125,.32,1],[.06,.325,1],[.05,.36,1],[0,.36,1]],16,S.DARK,iron(.45,.28),{wob:.03,seed:seed+19});
      box(b,[p[0],p[1]-1.98,p[2]],X,Y,Z,.62,.72,.50,S.STONE,[.42,.85,.4,.42],{chip:.10,bev:.05,seed:seed+15});for(const s of [-1,1]){beam(b,[p[0]+s*.18,p[1]-1.58,p[2]-.27],[p[0]+s*.18,p[1]-1.58,p[2]+.27],.07,.022,Y,S.IRON,iron(.4,.7));for(const z of [-1,1])beam(b,[p[0]+s*.18,p[1]-1.57,p[2]+z*.268],[p[0]+s*.18,p[1]-2.38,p[2]+z*.268],.07,.022,Z,S.IRON,iron(.4,.7));}
      box(b,[p[0],p[1]-1.6,p[2]],X,Y,Z,.20,.12,.30,S.IRON,iron(.45,.6),{chip:.03,seed:seed+16});
    });
    // The block the rope runs round, and the iron jaw that holds it.
    {const p=[BLOCK[0],BLOCK[1]-.10,SIDE];box(b,[p[0]+.02,.022,p[2]],X,Y,Z,.46,.045,.30,S.IRON,iron(.45,.6),{chip:.02,seed:seed+17});nails([[p[0]-.16,.045,p[2]-.10],[p[0]+.20,.045,p[2]-.10],[p[0]-.16,.045,p[2]+.10],[p[0]+.20,.045,p[2]+.10]],Y,.026);for(const s of [-1,1])box(b,[p[0],.13,p[2]+s*.085],X,Y,Z,.22,.22,.035,S.DARK,iron(.5,.5),{chip:.02,seed:seed+18+s});turned(b,[p[0],.13,p[2]-.068],Z,[[.03,0,1],[.095,0,1],[.075,.05],[.075,.086],[.095,.136,1],[.03,.136,1]],16,S.BRONZE,bronze);rod(b,[[p[0],.13,p[2]-.13],[p[0],.13,p[2]+.13]],.022,7,S.DARK,iron(.5));
      on(BONE.jaw,()=>{rod(b,[[p[0]-.13,.10,p[2]],[p[0]-.10,.27,p[2]],[p[0]+.02,.33,p[2]],[p[0]+.13,.29,p[2]]],u=>.034-.014*u,8,S.DARK,iron(.55,.35));rod(b,[[p[0]-.13,.10,p[2]-.12],[p[0]-.13,.10,p[2]+.12]],.026,8,S.DARK,iron(.5));});}
    // The strip of red cloth on the rope (0: where it is tied, its rope along y).
    on(BONE.rag,()=>{turned(b,[0,-.045,0],Y,[[.050,0,1],[.066,.012],[.066,.078],[.050,.09,1]],10,RED,[.4,1,.9,0],{wob:.2,seed:seed+4});for(const [a,l,w] of [[.3,.42,.052],[1.3,.31,.042]]){const o=[cos(a),0,sin(a)],l1=[];for(let j=0;j<=6;j++){const u=j/6;l1.push(add(mul(o,.05+.10*sin(u*2.2)+.03*sin(u*9)),[0,.01-l*u,0]));}sweep(b,l1,[[-w,-.003],[w,-.003],[w*.8,.003],[-w*.8,.003]],o,RED,[.4,1,.9,0],{torn:.12,seed:seed+a*9|0});}});
    // ---------- over there: where its stones have struck ----------
    for(const [i,q] of b_.land.flatMap(l=>l.scars).entries())pale(b,b_,q,i+seed);
    hawser(b,BONE.count,0,34,13);hawser(b,BONE.count+1,1,14,11);return b;
  }
  // One of its stones: broken out of his rock and struck roughly round: flat faces with worn edges, a corner gone, never smooth. (n, m: so many corners round it and down it.)
  function ball(b,c,r,t,seed,n=30,m=18){
    const cuts=[];for(let i=0;i<15;i++){const y=1-2*(i+.5)/15,a=i*2.399+seed*1.7,k=Math.sqrt(1-y*y);cuts.push([...unit([k*cos(a)+.5*(hash(i,seed,21)-.5),y+.5*(hash(i,seed,22)-.5),k*sin(a)+.5*(hash(i,seed,23)-.5)]),i===3?.66:.78+.24*hash(i,seed,24)]);}
    const long=[1+.18*(hash(seed,1,25)-.5),1+.18*(hash(seed,2,25)-.5),1+.18*(hash(seed,3,25)-.5)],far=d=>{let k=1.10;for(const p of cuts){const q=d[0]*p[0]+d[1]*p[1]+d[2]*p[2];if(q>.2)k=min(k,p[3]/q);}return r*(k+.09*(noise(d[0]*3.1+seed,d[1]*3.1+d[2]*2.3+9,3)-.5)+.05*(noise(d[0]*8+seed,d[2]*8+d[1]*6+5,4)-.5));},at=d=>{const k=far(d);return [c[0]+d[0]*k*long[0],c[1]+d[1]*k*long[1],c[2]+d[2]*k*long[2]];};
    const rows=[];for(let j=0;j<=m;j++){const e=j/m*PI,row=[];for(let i=0;i<=n;i++){const a=(i%n)/n*TAU,d=[sin(e)*cos(a),cos(e),sin(e)*sin(a)],x=unit(cross(abs(d[1])>.9?[1,0,0]:[0,1,0],d)),y=cross(d,x),h=.07,P=at(d);let N=cross(sub(at(unit(add(d,x,h))),at(unit(add(d,x,-h)))),sub(at(unit(add(d,y,h))),at(unit(add(d,y,-h)))));N=unit(N);if(N[0]*d[0]+N[1]*d[1]+N[2]*d[2]<0)N=N.map(q=>-q);row.push(v(b,P,N,[a*r,e*r,.3,BALL],t));}rows.push(row);}
    for(let j=1;j<=m;j++)for(let i=0;i<n;i++){face(b,rows[j-1][i],rows[j-1][i+1],rows[j][i]);face(b,rows[j][i],rows[j-1][i+1],rows[j][i+1]);}}
  // A pale place: a skin close over his rock, broken fresh again and again; a stone that is stuck there, splinters.
  function pale(b,m,q,seed){
    const k=m.k,own=P=>m.own(P),N=q.N,A=unit(cross(abs(N[1])>.9?[1,0,0]:[0,1,0],N)),C=cross(N,A),R=16,W=44,rows=[],to=(x,y,most=1.3)=>{const o=add(add(q.P,A,x),C,y);let t=-most,was=t;for(;t<most;){const d=m.rock(...add(o,N,-t));if(d<.012){for(let k=0;k<11&&d<-.02;k++){const e=(was+t)/2;if(m.rock(...add(o,N,-e))<0)t=e;else was=e;}return add(o,N,-t);}was=t;t+=max(.012,min(d*.6,.2));}return null;};
    // (Told in the machine's own metres: the ways of its axes too.)
    const way=n=>{const a=[n[0]*m.X[0]+n[2]*m.X[2],n[1],n[0]*m.Z[0]+n[2]*m.Z[2]];return unit(a);};
    for(let j=0;j<=R;j++){const row=[];for(let i=0;i<=W;i++){const a=i%W/W*TAU,r=j/R*q.r*1.15,x=cos(a)*r,y=sin(a)*r,P=to(x,y),e=.09;let n=N;if(P){n=unit([m.rock(P[0]+e,P[1],P[2])-m.rock(P[0]-e,P[1],P[2]),m.rock(P[0],P[1]+e,P[2])-m.rock(P[0],P[1]-e,P[2]),m.rock(P[0],P[1],P[2]+e)-m.rock(P[0],P[1],P[2]-e)]);}row.push(P?{i:v(b,own(add(P,n,m.far?.10:.030)),way(n),[x,y,j/R,SCAR],[hash(seed,1),.95,.3,0]),P}:null);}rows.push(row);}
    const near=(a,c)=>a&&c&&hypot(a.P[0]-c.P[0],a.P[1]-c.P[1],a.P[2]-c.P[2])<.75;for(let j=1;j<=R;j++)for(let i=0;i<W;i++){const a=rows[j-1][i],c=rows[j-1][i+1],d=rows[j][i],e=rows[j][i+1];if(near(a,c)&&near(a,d)&&near(c,d))face(b,a.i,c.i,d.i);if(near(d,c)&&near(c,e)&&near(d,e))face(b,d.i,c.i,e.i);}
    for(let i=0;i<16;i++){const a=i*2.4+seed,r=q.r*(.25+.75*hash(i,seed,7)),P=to(cos(a)*r,sin(a)*r);if(!P)continue;const s=(.06+.11*hash(i,seed,8)**2)/k,x=unit(way(add(A,C,hash(i,seed,9)-.5))),n=way(N);{const m=unit(add(n,x,(hash(i,seed,11)-.5)*1.2)),y=unit(cross(m,x));box(b,own(add(P,N,-.25*s*k)),unit(cross(y,m)),y,m,s*(1.3+hash(i,seed,12)),s,s*1.1,CHIP,[hash(i,seed,4),.9,.2,0],{chip:.34,bev:s*.10,seed:i+seed});}}
    // One of its stones is stuck there, a third of it in his rock: broken rock lies pressed up round it.
    if(q.r>1.3*k)for(const [x,y,r] of [[.50,-.42,.30]]){const P=to(x*q.r*.8,y*q.r*.8);if(!P)continue;ball(b,own(add(P,N,(m.far?.10:0)+.03)),r,[.75,.8,.3,.1],seed+4,38,24);
      for(let i=0;i<15;i++){const a=i/15*TAU+hash(i,seed,31)*.35,e=(1.02+.40*hash(i,seed,32)**2)*r*k,p=to(x*q.r*.8+cos(a)*e,y*q.r*.8+sin(a)*e);if(!p)continue;const s=(.035+.06*hash(i,seed,33))/k,u=unit(way(add(mul(A,cos(a)),C,sin(a)))),w=unit(add(way(N),u,.5+.5*hash(i,seed,34))),y2=unit(cross(w,u));box(b,own(add(p,N,m.far?.10:.01)),unit(cross(y2,w)),y2,w,s*(.9+.8*hash(i,seed,35)),s*1.5,s*.8,CHIP,[hash(i,seed,36),.9,.2,0],{chip:.36,bev:s*.10,seed:i+seed+50});}}
  }
  return Object.assign(form,{BONE,SCAR,CHIP,RED,BALL});
})();

// ==================== one of them, each picture ====================
function siegeArmLook(scene,level,b,S){
  const F=siegeRules,{BONE,SCAR,CHIP,RED,BALL}=siegeArmForm,{sin,cos,exp,min,max,abs,hypot,PI}=Math,V3=THREE.Vector3,M4=THREE.Matrix4,form=siegeArmForm(Object.assign(b,{far:!!level.world})),skin=oldKit.skin({bones:BONE.count,ropes:2,thick:.046,name:'siege arm'}),own=skin.uniforms(),M=own.bones.value,hung=skin.hang(scene,level,skin.geometry(form),own);
  // (The pale places lie on his rock as it is drawn, not in it: seen from the eye, they stand a little before it. The great giant's rock is drawn rougher than it is solid.)
  if(level.world){const m=hung.mesh.material,at='gl_Position=projectionMatrix*viewMatrix*f;';if(!m.vertexShader.includes(at))throw Error('siege arm: old-kit.js has changed');m.uniforms.itsX={value:new V3(...b.X)};m.uniforms.itsZ={value:new V3(...b.Z)};
    // (Its light, too, is that of the face of his rock, not of what lies under it; and the grain of all that is broken stone runs along his axes, not along the machine's: else it is drawn out into streaks.)
    m.vertexShader='uniform vec3 itsX,itsZ;'+m.vertexShader.replace(at,`{vec4 e=viewMatrix*f;if(abs(vQ.w-${SCAR}.)<.5){e.xyz*=1.-min(.5/max(length(e.xyz),.01),.25);vec3 o=normalize(mat3(modelMatrix)*N)*.5;vF+=o;vW+=mat3(here)*o;}if(vQ.w>20.5&&abs(vQ.w-${RED}.)>.5)vP=itsX*position.x+vec3(0.,position.y,0.)+itsZ*position.z;gl_Position=projectionMatrix*e;}`);}
  // (Two more kinds of stuff: pale stone, broken again and again, its edge ragged; splinters of it.)
  {const m=hung.mesh.material,at='else if(s==20){';if(!m.fragmentShader.includes(at))throw Error('siege arm: old-kit.js has changed');
    m.fragmentShader=m.fragmentShader.replace(at,`else if(s==${SCAR}||s==${CHIP}){
        // Struck again and again: pale in the middle, where it is freshest; cracks run out from there; at its edge it is his rock again.
        float r=s==${SCAR}?vQ.z:0.,rag=(g2.a-.5)*1.1+(g3.a-.5)*.7+(g1.a-.5)*.7,q=r+rag*.62;if(s==${SCAR}&&q>${level.world?'.60':'.86'})discard;/* (his own rock is paler than that of the room: there only what is fresh is drawn) */
        float fresh=s==${SCAR}?smoothstep(${level.world?'.95,.40':'.84,.18'},q):.75,a=atan(vQ.y,vQ.x),ray=smoothstep(.10,.0,abs(G(vec3(cos(a)*2.4,sin(a)*2.4,id*7.+r*.5),.9,.02).a-.5))*smoothstep(.12,.45,r),fine=1.-smoothstep(.012,.05,w),pit=smoothstep(.57,.66,g2.a*.55+g3.a*.45)*fine;/* (from afar it is simply pale) */
        vec3 his=mix(vec3(.17,.100,.052),vec3(.45,.30,.170),clamp(g2.a*.65+t1.w*1.1-.18,0.,1.))*(.55+.8*g3.a);
        col=mix(his,mix(vec3(.36,.27,.18),vec3(.54,.465,.365),clamp(.55+(g3.a-.5)*1.3+(t1.w-.42)*1.5,0.,1.))*(.70+.45*g4.a),fresh);col*=1.-.55*pit*fresh;col*=1.-.60*ray*(1.-.4*fresh)*fine;col*=mix(1.40,${level.world?'1.25':'1.'},fine);nl=normalize(n+t1.xyz*2.6-g3.xyz*.95-g2.xyz*.85-g4.xyz*.45);}
      // Its stones: his own rock, struck round: rough, cracked, a little moss in the hollows, pale where they struck.
      else if(s==${BALL}){float fine=1.-smoothstep(.012,.05,w),c1=smoothstep(.030,.006,abs(G(vP+id*5.,.62,.02).a-.5)),c2=smoothstep(.022,.004,abs(G(vP.zxy+id*9.,.27,.01).a-.5))*.6,crack=max(c1,c2)*fine,pale=smoothstep(.55,.74,g2.a*.55+g3.a*.45)*.45;
        col=mix(vec3(.17,.110,.062),vec3(.46,.325,.195),clamp(g2.a*.7+t1.w*1.1-.20,0.,1.))*(.55+.8*g3.a);col=mix(col,vec3(.50,.41,.30)*(.60+.5*g4.a),pale);col=mix(col,vec3(.13,.15,.055)*(.6+.8*g4.a),smoothstep(.60,.74,g1.a)*smoothstep(.0,.6,n.y)*.55);col*=1.-.72*crack;nl=normalize(n+t1.xyz*2.8-g3.xyz*1.1-g2.xyz*1.0-g4.xyz*.5);}
      else if(s==${RED}){float k=1.-smoothstep(.0012,.005,w),v2=sin(vQ.x*700.)*sin(vQ.y*700.)*k;col=mix(vec3(.13,.018,.012),vec3(.46,.075,.045),clamp(.5+1.1*(g2.a-.5)+.9*(g3.a-.5)+.2*v2,0.,1.));nl=normalize(n-g3.xyz*.45-g2.xyz*.35);}
      `+at);}
  const base=new M4().makeBasis(new V3(...b.X),new V3(0,1,0),new V3(...b.Z)).scale(new V3(b.k,b.k,b.k)).setPosition(...b.at),A=new M4(),T=new M4(),T2=new M4(),top=new M4(),x=new V3(),y=new V3(),z=new V3(),turnAt=(m,p,a)=>m.makeTranslation(p[0],p[1],p[2]||0).multiply(T2.makeRotationZ(a)).multiply(T2.makeTranslation(-p[0],-p[1],-(p[2]||0)));
  let clock=0,jaw=0,then=performance.now();
  function view(camera,part,on){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;if(level.world&&(!part||!part.e||!on)){hung.put(null);return;}A.copy(base);if(part)A.premultiply(part.back);clock+=dt;
    const m=b.m,d=m.d,k=b.shake;
    // The frame gives as it is struck, forward and back; the arm turns in it.
    turnAt(top,[5.2,-.3],-.012*k*cos(clock*38)*min(1,k)-.004*k);M[BONE.fixed].identity();M[BONE.top].copy(top);turnAt(T,F.AXLE,-d);M[BONE.arm].copy(top).multiply(T);
    // The rope from the arm to the block, and on to the drum: tight, or it hangs and whips.
    const [yx,yy]=F.yoke(d),ye=new V3(yx-.045*cos(d)*0,yy-.06,F.SIDE).applyMatrix4(top),B=[F.BLOCK[0]+.02,F.BLOCK[1]+.05,F.SIDE],len=hypot(ye.x-B[0],ye.y-B[1]),sl=b.rope.slack,wh=b.rope.whip,hum=m.st==='set'?wh*.03*sin(clock*120):0,t=clock*17;
    own.ra.value[0].set(ye.x,ye.y,ye.z,.5);own.rb.value[0].set(B[0],B[1],B[2],0);own.rw.value[0].set(sl*(.10*len+.10*sin(t))+hum,-sl*.09*len+hum*.3,sl*(.10+.05*len)*(1+.5*sin(t*.63+1)),1);own.ce.value[0]=.6;
    const D=[F.DRUM[0]-.06,F.DRUM[1]+F.ROLL+.03,F.SIDE];own.ra.value[1].set(B[0]+.03,B[1]-.10,B[2],.5);own.rb.value[1].set(...D,0);own.rw.value[1].set(0,-.10*sl+hum*.5,.05*sl*sin(t*.8),1);own.ce.value[1]=.5;
    // The drum turns with it; the stone swings; the jaw lets go.
    M[BONE.drum].copy(turnAt(T,F.DRUM,-(len-F.yoke(0)[1])/F.ROLL));M[BONE.weight].copy(turnAt(T,F.DRUM,b.weight.a));jaw+=((m.st==='set'?0:1)-jaw)*(1-exp(-dt*(m.st==='set'?26:18)));M[BONE.jaw].copy(turnAt(T,[F.BLOCK[0]-.13,.10],jaw*1.15));
    // The red cloth sits on the rope.
    {const u=.46,w=own.rw.value[0],g=4*u*(1-u);y.set(ye.x-B[0],ye.y-B[1],ye.z-B[2]).normalize();z.set(0,0,1);x.crossVectors(y,z).normalize();z.crossVectors(x,y);M[BONE.rag].makeBasis(x,y,z).setPosition(B[0]+(ye.x-B[0])*u+w.x*g,B[1]+(ye.y-B[1])*u+w.y*g,B[2]+(ye.z-B[2])*u+w.z*g).multiply(T.makeRotationX(.12*sin(clock*1.7)+sl*.5*sin(clock*9)));}
    hung.put(A);
  }
  return {view,skin,mesh:hung.mesh,own,triangles:form.I.length/3,corners:form.P.length/3};
}
if(typeof module!=='undefined')module.exports={siegeArmForm};
