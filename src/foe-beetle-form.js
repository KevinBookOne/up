'use strict';
// THE SHIELD BEETLE'S FORM (pure): beetleForms.bomb: {J: where its joints are, body(): Bag, wings(): Bag}. The owner chose it out of three (29 December: "I like look 2 the most"): round and heavy, fire inside. Tools and frame: foe-beetle-kit.js. As it stands at rest, the body's own frame; each part is told from its joint.
// BONES: 0 trunk, 1 neck shield, 2 head, 3 4 jaws, 5 6 left feeler and its club, 7 8 right, 9 10 wing cases, 11..14 rings of the hind body, 15 the soft hot end, 16.. six legs of five: hip, thigh, shin, foot, claw (front left, front right, middle left ..). Of the wings: 3 each (root, middle, tip), GHOSTS times over, first the left ones.
const beetleForms=(()=>{
  const K=beetleKit,{TAU,add,sub,mul,dot,cross,unit,mix,mix3,clamp,ease,hash,noise,line,Bag,steps,skin,shell,limb,tube,bow,thorn,knob}=K,{IRON,HORN,HOT,SEAM,EYE,STEEL,TIP,NAIL,WING}=K.STUFF,{sin,cos,abs,max,min,PI,hypot,sqrt,pow,floor,exp,sign}=Math;
  const BONES=46,GHOSTS=6,TRUNK=0,PRO=1,HEAD=2,JAW=3,ANT=5,CASE=9,RING=11,END=15,LEG=16,gauss=(x,w)=>exp(-x*x/(w*w)),SIDES=[-1,1];
  // From here on this part, told in the body's frame, hangs on that bone.
  const on=(b,bone,at=[0,0,0])=>{b.bone=bone;b.at=at;};class Body extends Bag{constructor(){super();this.at=[0,0,0];}v(p,n,q,t){return super.v(sub(p,this.at),n,q,t);}}
  const pw=(x,k)=>sign(x)*pow(abs(x),k);
  // ---------- parts ----------
  // The wing cases: half(t), top(t): half as wide, how high, t of the way down; base(t): how low its edge; laps: where one plate lies over the next; more(u, t): added, metres; box: how square across.
  function cases(b,c,peg){
    for(const s of SIDES){on(b,CASE+(s>0?1:0),[s*peg[0],peg[1],peg[2]]);
      const PHI=PI/2+c.under,laps=[0,...c.laps,1],vs=[];for(let i=1;i<laps.length;i++){const a=laps[i-1]+(i>1?.006:0),z=laps[i]-(i<laps.length-1?.004:0),n=Math.max(3,Math.round((z-a)*c.rows));for(let k=0;k<=n;k++)vs.push(mix(a,z,i===laps.length-1?1-pow(1-k/n,1.5):k/n));}
      const saw=t=>{for(let i=1;i<laps.length;i++)if(t<=laps[i]&&i<laps.length)return i===laps.length-1?(c.laps.length?.35:0)*ease(0,1,(t-laps[i-1])/(laps[i]-laps[i-1])*0):pow(clamp((t-laps[i-1])/(laps[i]-laps[i-1])),1.4);return 0;};
      const f=(u,t)=>{const h=c.half(t),z=c.top(t),phi=u*PHI,q=1+c.lap*saw(t)+(c.dents?-c.dents(u+(s>0?0:3),t):0),mo=c.more?c.more(u,t,s):0;let x,y=c.y-c.L*t,w;
        if(phi<PI/2){x=c.gap+h*q*pow(sin(phi),c.box);w=z*q*pow(cos(phi),c.box*.86);x+=mo*sin(phi);w+=mo*cos(phi);}else{const k=phi-PI/2;x=c.gap+h*q*(1-.9*(1-cos(k*1.25)));w=-c.lip*sin(k*1.4);}
        if(c.tail)y-=c.tail*pow(1-u,2)*ease(.7,1,t);
        const edge=min((1-u)*PHI*h+.004,...laps.slice(1).map((l,i)=>l<t?9:(l-t)*c.L+.004),u<.02?c.suture??.02:u*PHI*h+(c.suture??.02)),under=laps.slice(1,-1).some(l=>t>l&&t<l+.05)?1:0;
        return [[s*x,y,w+c.base(t)],s*u*(c.even||PHI*(h*.7+.12)),y,edge,,c.rust+(under?.25:0)+(c.dents?c.dents(u+(s>0?0:3),t)*1.6:0)-mo*7];};
      shell(b,f,c.cols,vs,g=>c.thick*(.55+.45*clamp((g[3]??1)/.05)),{stuff:c.stuff,inner:c.inner??c.stuff,t:[c.dice??.35+.3*hash(s+5,1),1,c.rust,0],mid:[0,c.y-c.L*.4,-.1],fine:.003});
      // Rivets: a row before each lap, and along the side.
      const nail=(u,t,r)=>{const [p]=f(u,t),q=.01,n=unit(cross(sub(f(u+q,t)[0],f(u-q,t)[0]),sub(f(u,min(1,t+q))[0],f(u,max(0,t-q))[0]))),o=n[2]*2+n[0]*s*2+.2<0?mul(n,-1):n;knob(b,p,o,r,r*.62,{t:[hash(u*90,t*90,2),1,c.rust+.1,0],n:6});};
      if(c.nails){for(const l of c.laps)for(let i=0;i<c.nails;i++)nail((i+.6)/(c.nails+.35)*.93,l-.035,c.nail);for(let i=0;i<c.sideNails;i++)nail(.86,.05+.80*(i+.5)/c.sideNails,c.nail*.85);}}
  }
  // The neck shield: half, top along v (0 front .. 1 back), corners that come forward, more(a, v): sculpture.
  function shield(b,c,at){
    on(b,PRO,at);const f=(u,v)=>{const a=(u*2-1)*c.wide,h=c.half(v),z=c.top(v),m=c.more?c.more(a,v):0,q=1+m,A=min(abs(a),PI/2),k=abs(a)-A,y=c.y-c.L*v+(c.corner||0)*pow(abs(sin(A)),7)*pow(1-v,2)-(c.bay||0)*pow(cos(A),2)*(1-v)*(1-v)+(c.back||0)*pow(cos(A),2)*v*v*-1;
        return [[sign(a)*h*q*(pow(sin(A),c.box)-.55*(1-cos(k*1.3))),y,(c.base||0)+z*q*pow(cos(A),c.box*.86)-.16*sin(k*1.3)],a*h*.8,y,min((1-abs(a)/c.wide)*c.wide*h,v*c.L,(1-v)*c.L)+.004,,c.rust+.12*ease(.12,.02,v)-m*1.5];};
    shell(b,f,c.cols||26,[0,.04,.10,.17,.27,.38,.5,.63,.77,.88,.95,1],c.thick,{stuff:c.stuff,t:[c.dice??.5,1,c.rust,0],mid:[0,c.y-c.L/2,-.1],fine:.003});
    if(c.nails)for(let i=0;i<c.nails;i++){const u=.10+.80*i/(c.nails-1),[p]=f(u,.93),n=unit(sub(p,[0,p[1],-.05]));knob(b,p,n,.017,.011,{t:[hash(i,8),1,c.rust+.1,0],n:6});}
    // Under it: the neck, dark.
    skin(b,(u,v)=>{const a=u*TAU,q=pow(sin(clamp(v*.96+.02)*PI),.24),y=c.y-(c.in??.05)-c.L*.98*v;return [[pw(cos(a),.8)*c.half(v)*.84*q,y,-.04+pw(sin(a),.8)*(sin(a)>0?c.top(v)*.80:c.deep||.24)*q],a*.2,y,.06+.05*abs(sin(a*4))];},14,7,{wrap:true,mid:[0,c.y-c.L/2,-.04],t:[.3,1,.15,0]});
  }
  // The trunk under the wing cases: breast plates below, folded skin above.
  function trunk(b,c){on(b,TRUNK);skin(b,(u,v)=>{const a=u*TAU,y=mix(c.y1,c.y0,v),q=pow(sin(clamp(v*.94+.03)*PI),.22),s=sin(a),k=s<0?.018*pow((v*3)%1,2)-.02*gauss(abs(cos(a))-.05,.12):.012*sin(v*21+1.3*sin(a*2));return [[pw(cos(a),.75)*(c.rx+k)*q,y,(c.z||0)+pw(s,.75)*((s>0?c.up:c.down)+k)*q],a*.3,y,s<0?min((v*3)%1,1-(v*3)%1)*.25+.004:.04,,s>0?.45*ease(.4,1,v):.2];},16,11,{wrap:true,mid:[0,(c.y0+c.y1)/2,c.z||0],t:[.4,1,.2,0]});}
  // The hind body: rings of hard skin, one over the next, between them seams that glow. rx, up, down: along its length from the joint (metres back).
  function rings(b,c,J){
    const n=J.ring.length-1;for(let i=0;i<n;i++){const o=J.ring[i],y0=o[1],y1=J.ring[i+1][1],L=y0-y1,front=i?.035:.05;on(b,RING+i,o);const r=y=>{const d=J.ring[0][1]-y;return [c.rx(d),c.up(d),c.down(d)];},Z=y=>c.z(J.ring[0][1]-y);
      const f=(u,v)=>{const a=u*TAU,y=mix(y0+front,y1+c.slit,v),[x,h,d]=r(y),s=sin(a),k=c.over*pow(v,1.6)-.012*(1-ease(0,.35,v))+(c.bump?c.bump(a,v,i):0);return [[pw(cos(a),c.box||.85)*(x+k),y-(c.scallop||0)*pow(v,3)*(.5+.5*cos(a*2))+(c.rag||0)*pow(v,3)*(noise(cos(a)*2.6+9+i*5,sin(a)*2.6+9,31)+.6*noise(cos(a)*7+9+i*5,sin(a)*7+9,32)-.8),Z(y)+pw(s,c.box||.85)*((s>0?h:d)+k)],a*(x+.1),y,min(1-v,v*1.2+.02)*L+.004,,c.heat+.5*ease(.55,1,v)];};
      shell(b,f,c.cols,[0,.25,.6,.84,1],c.thick,{wrap:true,deep:1,stuff:c.stuff??HORN,t:[.2+i*.17,1,c.heat,0],mid:[0,(y0+y1)/2,Z((y0+y1)/2)],rims:[0,0,1,0]});
      // The seam behind it.
      skin(b,(u,v)=>{const a=u*TAU,y=mix(y1+c.slit+.035,y1-.075,v),[x,h,d]=r(y),s=sin(a),k=-c.deep+.010*sin(a*17+i)*sin(v*PI);return [[pw(cos(a),c.box||.85)*(x+k),y,Z(y)+pw(s,c.box||.85)*((s>0?h:d)+k)],a*(x+.1),y,.2,,1];},c.cols,2,{wrap:true,stuff:SEAM,t:[.5,1,1,0],mid:[0,y1,Z(y1)]});}
  }
  // The soft end: a skin that swells, in folds, from its joint back; bars: dark hard bars in it.
  function end(b,c,J){
    const o=J.ring[J.ring.length-1];on(b,END,o);
    skin(b,(u,v)=>{const a=u*TAU,y=.05-(c.L+.05)*v,t=v,q=c.form(t),fold=c.fold*sin(t*c.folds*PI*2-.4*cos(a*2))*ease(0,.15,t)*ease(1,.8,t),w=.012*(noise(cos(a)*3+7,sin(a)*3+t*7,5)-.5)*2*ease(1,.9,t);return [[pw(cos(a),.92)*(q*c.rx+fold*q+w*q),o[1]+y,o[2]+c.drop*t*t+pw(sin(a),.92)*(q*c.rz+fold*q+w*q)],a*c.rx,y,.02+.2*q,,t];},c.cols||22,(c.rows||14),{wrap:true,stuff:HOT,t:[.5,1,0,0],mid:[0,o[1]-c.L*.4,o[2]]});
    // Hard bars across it, above and below, thinner to its end.
    for(const [t,from,to,w] of c.bars||[]){const y=.05-(c.L+.05)*t,q=c.form(t);shell(b,(u,v)=>{const a=mix(from,to,u)*TAU,k=pow(sin(clamp(u*.96+.02)*PI),.5),yy=y+(v-.5)*w*k,qq=c.form(clamp((.05-yy)/(c.L+.05))),r=.010+.012*sin(v*PI);return [[pw(cos(a),.92)*(qq*c.rx+r),o[1]+yy,o[2]+c.drop*t*t+pw(sin(a),.92)*(qq*c.rz+r)],a*c.rx,yy,min(v,1-v)*w+.004,,.8];},12,2,.014,{deep:0,stuff:HORN,t:[.6,1,.8,0],mid:[0,o[1]+y,o[2]]});}
    if(c.vent)tube(b,[[0,o[1]-c.L*.90,o[2]+c.drop*.85],[0,o[1]-c.L*1.0,o[2]+c.drop],[0,o[1]-c.L*1.05-.01,o[2]+c.drop*1.05]],t=>c.vent*(1-.25*t),12,{stuff:HORN,t:[.6,1,.9,0],heat:()=>1});
  }
  // A leg, i: 0 front, 1 middle, 2 hind; its pieces lie along +y from joint to joint, z: the side the knee points to.
  function legs(b,c,J){
    for(let i=0;i<3;i++)for(const s of SIDES){const L=J.legs[i],q=c.legs[i],n=LEG+(i*2+(s>0?1:0))*5,F=c.fat*(q.fat||1),dice=.2+.2*i+.1*(s>0);b.at=[0,0,0];const T=[dice,1,.12,0];
      {const h=line([0,F*1.05],[.5,F*1.22],[1,F*.8]);b.bone=n;limb(b,F*1.9,t=>[h(t),h(t)],9,[0,.08,.25,.5,.75,.92,1],{t:T,k:.4,e:.3});}
      b.bone=n+1;const th=line([0,F*.62],[.14,F*.80],[.45,F*q.thigh],[.82,F*.74],[1,F*.66]);limb(b,L.a,t=>[th(t),th(t)*.74],8,7,{t:T,k:.07,e:.07,more:(t,a)=>F*(.10*pow(abs(cos(a*1.5+.4)),6)-.02)});
      if(q.knee)for(const k of [-1,1])thorn(b,[k*F*.42,L.a*.965,F*.30],unit([k*.5,.5,.8]),F*.55,F*.22,[0,.01,0],5,2,{t:T,heat:()=>.25});
      // (The thorns under the thigh, against which the shin shuts.)
      for(let k=0;k<(q.under||0);k++)thorn(b,[0,L.a*(.35+.14*k),-F*.62*q.thigh],[0,.35,-1],F*(.55-.08*k),F*.17,[0,.02,0],4,2,{t:T,heat:()=>.3});
      b.bone=n+2;const sh=line([0,F*.66],[.10,F*.70],[.30,F*.52],[.75,F*q.shin],[.93,F*q.shin*1.12],[1,F*.6]);limb(b,L.c,t=>[sh(t)*q.flat,sh(t),0,(q.curve||0)*sin(t*PI)],8,[0,.03,.10,.28,.5,.72,.9,.97,1],{t:T,k:.07,e:.05,more:(t,a)=>F*(.09*pow(abs(cos(a*2)),5))});
      for(const [t,l,w] of q.teeth)thorn(b,[0,L.c*t,sh(t)*.72+(q.curve||0)*sin(t*PI)],unit([0,.55,1]),l,w,[0,l*.35,-l*.02],5,2,{t:T,flat:.7,up:[1,0,0],heat:h=>.2+.6*h});
      for(const [t,l] of q.hairs||[])for(const k of [-1,1])thorn(b,[k*sh(t)*q.flat*.8,L.c*t,sh(t)*.35],unit([k*.8,.8,.3]),l,F*.10,[0,.01,0],4,1,{t:T,heat:()=>.3});
      for(const k of [-1,1])thorn(b,[k*F*.35*q.flat,L.c*.97,-F*.25],unit([k*.35,1,-.35]),F*1.1,F*.17,[0,0,.01],5,2,{t:T,heat:h=>.2+.6*h});
      // The foot: small beads, each widest at its end; the last one long, with two hooks.
      const bead=(bone,L,n,r)=>{b.bone=bone;const vs=[0];for(let k=0;k<n;k++)vs.push((k+.70)/n,(k+.93)/n,...(k<n-1?[(k+1.001)/n]:[1]));limb(b,L,t=>{const h=min(.999,t)*n%1,q=t>.999?1:h,w=r*(.74+.34*pow(ease(0,.85,q),1.3));return [w,w*.8];},6,vs,{t:T,k:.02,e:.02});};
      bead(n+3,L.t,3,F*.34);bead(n+4,L.u,2,F*.27);for(const k of [-1,1])thorn(b,[k*F*.12,L.u*.96,0],unit([k*.62,1,.12]),c.claw,F*.20,[k*-.006,-.012,-c.claw*.62],5,3,{t:T,heat:h=>.15+.75*h});}
  }
  // A feeler, from its joint along +y: its stem, and its whip: a string of beads.
  function feelers(b,c,J){for(const s of SIDES){const n=ANT+(s>0?2:0);b.at=[0,0,0];b.bone=n;const T=[.5,1,.15,0];tube(b,bow([0,-.01,0],[0,c.stem*.5,.02],[0,c.stem,0],4),t=>c.r*(1.15-.35*t+.25*gauss(t-.95,.08)),6,{t:T});b.bone=n+1;
      const l=bow([0,0,0],[0,c.whip*.5,.05],[s*.05,c.whip,-.02],c.beads*3);tube(b,l,t=>c.r*(1-.5*t)*(.62+.5*pow(sin(((t*c.beads)%1)*PI),.7)),6,{t:T});}}
  // The thin wings: root, middle, tip (three joints, two folds), GHOSTS times over. chord(t): [front edge, back edge], t of its whole length. Q: [along 0..1, across 0..1, ghost, stuff].
  function wings(c,J){
    const b=new Bag(),L=J.wing.L,all=L[0]+L[1]+L[2];
    for(const s of SIDES)for(let g=0;g<GHOSTS;g++){let x0=0;for(let p=0;p<3;p++){b.bone=((s>0?GHOSTS:0)+g)*3+p;const l=L[p],nx=[3,2,3][p],ny=4,o=b.B.length;
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const t=(x0+l*i/nx)/all,[a,z]=c.chord(t),q=j/ny,y=mix(a,z,q),h=.020*sin(q*PI*2.5)*(1-t*.5)-.05*q*q*.4;b.v([s*l*i/nx,y,h],[0,0,1],[t,q,g/GHOSTS,WING],[hash(p,g),1,0,s]);}
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i;b.f(a,a+1,a+nx+2);b.f(a,a+nx+2,a+nx+1);}
      // Its front vein, a rod.
      const v0=b.B.length;for(let i=0;i<=nx;i++){const t=(x0+l*i/nx)/all,[a]=c.chord(t),r=c.vein*(1-t*.85)+.002;for(let m=0;m<3;m++){const w=m*TAU/3+.4;b.v([s*l*i/nx,a+cos(w)*r,sin(w)*r],[0,cos(w),sin(w)],[t,-.05,g/GHOSTS,WING],[.5,1,0,s]);}}for(let i=0;i<nx;i++)for(let m=0;m<3;m++){const e=(m+1)%3,a=v0+i*3;b.f(a+m,a+e,a+3+e);b.f(a+m,a+3+e,a+3+m);}
      x0+=l;}
      // What lies between this pose and the next: the air it has swept: from its middle line to that of the next (across: 2).
      if(g<GHOSTS-1){let x0=0;for(let p=0;p<3;p++){const l=L[p],nx=3,o=b.B.length;for(let e=0;e<2;e++)for(let i=0;i<=nx;i++){b.bone=((s>0?GHOSTS:0)+g+e)*3+p;const t=(x0+l*i/nx)/all,[a,z]=c.chord(t);b.v([s*l*i/nx,mix(a,z,.42),0],[0,0,1],[t,2+e,g/GHOSTS,WING],[.5,1,0,s]);}for(let i=0;i<nx;i++){const a=o+i;b.f(a,a+1,a+nx+2);b.f(a,a+nx+2,a+nx+1);}x0+=l;}}
    }
    return b;
  }
  const big1=J=>({...J,wing:{...J.wing}});// (its joints once more, for the movement: those are made smaller below)
  const both=(q,s)=>[q[0]*s,q[1],q[2]];
  // ==================== round and heavy; its hind body swollen, embers between hard black rings: one sees that it will burst ====================
  const bomb=(()=>{
    const J={size:1.0,pro:[0,.36,0],head:[0,.74,-.07],jaw:[.125,1.02,-.13],ant:[.20,.94,-.10],stem:.11,elbow:-.7,peg:[.18,.33,.27],ring:[[0,-.12,-.03],[0,-.36,-.05],[0,-.60,-.07],[0,-.82,-.09],[0,-1.00,-.11]],
      legs:[{hip:[.24,.56,-.22],a:.38,c:.40,t:.13,u:.15,on:PRO},{hip:[.33,.12,-.27],a:.46,c:.46,t:.15,u:.16,on:TRUNK},{hip:[.30,-.10,-.28],a:.50,c:.52,t:.16,u:.17,on:TRUNK}],wing:{at:[.28,.20,.19],L:[.98,.46,.48],mean:.30,wide:1.12},
      tip:[0,1.44,-.15],aim:[0,1,0],sink:.40,floor:-.40,end:[0,-1.24,-.14],bulk:1.7};
    const burn=[[.40,.30,.08,.16],[.70,.62,.08,.14],[.20,.72,.06,.12],[3.3,.24,.07,.14],[3.62,.52,.09,.16],[3.25,.78,.05,.10]];
    const CASES={y:.38,L:.98,gap:.012,under:.36,lip:.09,box:.90,lap:.05,laps:[.46],rows:13,cols:13,thick:.058,stuff:IRON,dice:.92,rust:.44,nails:5,sideNails:4,nail:.021,half:line([0,.44],[.2,.57],[.5,.625],[.75,.585],[.92,.42],[1,.12]),top:line([0,.32],[.22,.47],[.5,.51],[.75,.46],[.92,.33],[1,.12]),base:t=>-.05-.06*t*t,
      dents:(u,t)=>burn.reduce((s,[a,b,d,w])=>s+d*exp(-(((u-a)*.62)**2+(t-b)**2)/(w*w)),0)+.035*(noise(u*3.6,t*4,12)-.5),more:(u,t,s)=>.010*(noise(u*9+s*4,t*11,16)-.5)+.020*pow(noise(u*11+s*7,t*13,19),4)};
    const SH={y:.86,L:.52,wide:1.95,box:.88,cols:22,thick:.058,stuff:IRON,dice:.92,rust:.44,nails:0,corner:.10,bay:.03,back:.04,base:.0,in:.03,half:line([0,.35],[.3,.50],[.62,.585],[1,.55]),top:line([0,.13],[.25,.33],[.6,.46],[1,.42]),
      more:(a,v)=>.10*gauss(v-.03,.05)-.05*gauss(v-.16,.06)+.06*gauss(v-.96,.05)-.05*gauss(v-.84,.06)+.13*gauss(v-.48,.12)*gauss(abs(a)-.35,.17)+.15*gauss(v-.55,.12)*gauss(abs(a)-1.0,.18)+.09*gauss(v-.70,.10)*gauss(a,.14)-.05*gauss(v-.35,.15)*gauss(a,.15)+.05*(noise(a*4+9,v*6,14)-.5)};
    function body(){
      const b=new Body();trunk(b,{y0:.42,y1:-.24,rx:.45,up:.28,down:.33,z:-.02});cases(b,CASES,J.peg);shield(b,{...SH,deep:.30},J.pro);
      // The rings: hard, black, with warts; they no longer reach round it: the skin between them is stretched, one sees the fire.
      rings(b,{rx:line([0,.45],[.24,.545],[.48,.585],[.70,.52],[.88,.41]),up:line([0,.27],[.24,.36],[.48,.40],[.70,.36],[.88,.28]),down:line([0,.32],[.24,.42],[.48,.47],[.70,.42],[.88,.32]),z:d=>-.03-.09*d,slit:.026,over:.026,thick:.036,deep:.020,cols:24,box:.95,heat:.36,scallop:-.02,rag:.085,bump:(a,v,i)=>.034*pow(noise(cos(a)*3.4+7+i*3,sin(a)*3.4+7+v*1.5,41),2.5)*sin(v*PI)-.018*gauss(v-.25,.12)+.016*(noise(cos(a)*8+9+i,sin(a)*8+v*3+9,42)-.5)},J);
      end(b,{L:.27,rx:.375,rz:.33,drop:-.05,form:line([0,.98],[.25,1.06],[.55,.95],[.8,.66],[.95,.34],[1,.03]),fold:.040,folds:2.2,bars:[[.40,.03,.47,.075],[.40,.53,.97,.075]],vent:.065,cols:22,rows:13},J);
      legs(b,{fat:.112,claw:.15,legs:[{thigh:1.12,shin:.90,flat:.62,fat:.98,knee:1,teeth:[[.50,.09,.034],[.85,.13,.044]]},{thigh:1.05,shin:.76,flat:.8,knee:1,teeth:[[.6,.06,.02],[.86,.08,.024]],hairs:[[.4,.05],[.7,.06]]},{thigh:1.12,shin:.76,flat:.8,knee:1,under:2,curve:.02,teeth:[[.5,.06,.02],[.80,.08,.024]],hairs:[[.35,.05],[.65,.06]]}]},J);
      // Head: a ram's block, with two short thick tusks for jaws.
      on(b,HEAD,J.head);const hw=line([0,.27],[.35,.315],[.7,.27],[1,.19]),hh=line([0,.15],[.35,.17],[.7,.125],[1,.07]);
      skin(b,(u,v)=>{const a=u*TAU,q=K.round(v,.18,.12),y=mix(.68,1.10,v),s=sin(a),r=(s>0?1:0)*(.055*gauss(cos(a),.16)*ease(.25,.6,v)+.030*gauss(v-.80,.08)-.030*gauss(abs(cos(a))-.42,.16)*gauss(v-.62,.18))+.045*pow(noise(cos(a)*5+5,v*8,21),3);return [[pw(cos(a),.66)*(hw(v)+r)*q,y,-.08-.05*v+pw(s,.66)*(hh(v)*(s>0?1:.95)+r*1.5)*q],a*.2,y,.03+.1*abs(cos(a)),,.18];},18,10,{wrap:true,mid:[0,.88,-.09],t:[.45,1,.18,0]});
      for(const s of SIDES){tube(b,bow([s*.11,.74,.09],[s*.41,.90,.115],[s*.23,1.12,-.03],5),t=>.062*pow(sin(clamp(t*.9+.08)*PI),.6),6,{t:[.6,1,.2,0],flat:.75});knob(b,[s*.292,.93,-.050],unit([s*1,.55,.0]),.054,.044,{stuff:EYE,n:9,rings:[[1,-.2],[.90,.40],[.55,.82]],t:[.5,1,1,0]});knob(b,[s*.235,1.06,-.075],unit([s*.7,.9,.1]),.030,.026,{stuff:EYE,n:7,rings:[[1,-.2],[.72,.62]],t:[.5,1,1,0]});
        for(const [x,l] of [[.05,.12],[.12,.10]])tube(b,bow([s*x,1.04,-.22],[s*(x+.03),1.12,-.28],[s*(x+.01),1.06+l*.5,-.28-l*.6],3),t=>.016*(1-.35*t+.3*sin(t*9)),4,{t:[.3,1,.2,0]});
        on(b,JAW+(s>0?1:0),both(J.jaw,s));tube(b,bow([s*.13,.97,-.13],[s*.235,1.27,-.16],[s*.018,1.44,-.15],9),t=>.092*pow(1-t*.985,.60),9,{t:[.4,1,.2,0],flat:.85,stuff:TIP,heat:t=>.15+.95*t,up:[0,0,1],keel:(t,a)=>.10*sin(t*40)*pow(1-t,2)});
        for(const k of [.42,.66]){const p=bow([s*.13,.97,-.13],[s*.235,1.27,-.16],[s*.018,1.44,-.15],20)[Math.round(k*20)];thorn(b,add(p,[-s*.055*(1-k*.5),0,0]),unit([-s*1,.45,.1]),.060,.026,[0,.01,0],5,2,{heat:t=>.5+.4*t});}on(b,HEAD,J.head);}
      feelers(b,{stem:J.stem,r:.022,beads:6,whip:.34},J);return b;
    }
    const chord=t=>[.045-.05*t+.11*sin(t*2.2)*t-.16*pow(max(0,t-.70)/.30,3.2),-.17-.46*pow(sin(clamp(t*1.12+.04)*PI*.72),.8)+.36*pow(max(0,t-.66)/.34,3)];
    return {name:'bomb',J:big1(J),body,wings:()=>wings({chord,vein:.018},J)};
  })();
  // SIZE: so large they are: from the head to the soft end some 2 m.
  const SIZE=.84,big=q=>typeof q==='number'?q*SIZE:Array.isArray(q)?q.map(big):Object.fromEntries(Object.entries(q).map(([k,v])=>[k,k==='on'?v:big(v)]));for(const F of [bomb]){const J=F.J;for(const k of ['pro','head','jaw','ant','stem','peg','ring','legs','tip','sink','floor','end'])J[k]=big(J[k]);J.wing.at=big(J.wing.at);J.wing.L=big(J.wing.L);J.SIZE=SIZE;for(const [k,from] of [['body',F.body],['wings',F.wings]])F[k]=()=>{const b=from();if(k==='wings'){for(let i=0;i<b.P.length;i++)b.P[i]*=SIZE;return b;}for(let i=0;i<b.P.length;i++)b.P[i]*=SIZE;for(let i=0;i<b.Q.length;i++)if(i%4<3)b.Q[i]*=SIZE;return b;};}
  return {SIZE,BONES,GHOSTS,TRUNK,PRO,HEAD,JAW,ANT,CASE,RING,END,LEG,bomb};
})();
if(typeof module!=='undefined')module.exports={beetleForms};
