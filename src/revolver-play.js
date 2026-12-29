'use strict';
// THE PLAYER: turns a set of movements (revolver-moves.js: numbers over time) and what the rules say (climb.js: S.gun) into a posed model (revolver-look.js).
// It knows nothing of one set's own. What makes it bear being broken off: whenever a movement ends or is cut, the next one begins from where all things are just now, and what is left of the difference dies away within `soft` seconds, never faster than a hand.
// The hammer is not in the movements: it follows the rules (g.pull), the drum with it; let go before, it sinks softly.
// revolverPlay(layer) -> {root, step(S,i,dt), wear(other numbers), show(track,t,state), cam, tucked, told: called with each movement that begins}
const revolverPlay=layer=>{
  const {min,max,abs,sin,cos,tanh,hypot,round,floor,exp,PI,random}=Math,V=THREE.Vector3,Q=THREE.Quaternion,cl=x=>max(0,min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x);},F=revolverLook.FIT,D5=PI*.4;
  const M=revolverLook.build(),root=new THREE.Group(),sway=new THREE.Group(),all=new THREE.Group(),left=new THREE.Group(),PIV=new V(.137,-.16,-.30),L=M.L;
  const size=new THREE.Group(),[vx,vy,vz,vs]=F.view||[.137,-.112,-.370,1];size.scale.setScalar(vs);size.position.set(vx-vs*.137,vy+vs*.112,vz+vs*.370);// (FIT.view: how large all of it is drawn, and where the hand that holds it (R in revolver-moves.js) comes to lie)
  layer.add(root);root.add(size);size.add(sway);sway.add(all);all.position.copy(PIV).negate();sway.position.copy(PIV);root.visible=false;all.add(M.gun,M.hand,M.cuff,M.fore,M.upper,M.elbow,M.carried,left);
  left.scale.x=-1;left.add(L.hand,L.cuff,L.fore,L.upper,L.elbow);// (the left hand: the right one in a mirror: its numbers are told as the right one's)
  for(const g of [M.gun,M.hand,L.hand])g.rotation.order='YXZ';const RIGHT=[M.gun,M.hand,M.cuff,M.fore,M.upper,M.elbow];
  const flame=revolverFire.flame();flame.position.set(...F.muzzle);M.gun.add(flame);// (revolver-fire.js)
  const U=M.mat.uniforms,bounce=new V();U.bounce={value:bounce};
  // ---------- numbers over time ----------
  // A channel: [[t, value, how], ..]; how it comes to that key: s soft (as if left out), l even, i ever faster, o ever slower, b a little beyond and back.
  const EASE={s:sm,l:x=>x,i:x=>x*x,o:x=>1-(1-x)*(1-x),b:x=>{const c=1.9,y=x-1;return 1+(c+1)*y*y*y+c*y*y;}};
  const place=v=>typeof v==='string'?PLACE[v]():typeof v==='function'?v(api):v;
  function at(K,t){if(t<=K[0][0])return place(K[0][1]);for(let i=1;i<K.length;i++)if(t<K[i][0]){const a=place(K[i-1][1]),b=place(K[i][1]),k=EASE[K[i][2]||'s']((t-K[i-1][0])/(K[i][0]-K[i-1][0]));return typeof a==='number'?a+(b-a)*k:a.map((x,j)=>x+(b[j]-x)*k);}return place(K[K.length-1][1]);}
  const e=new THREE.Euler(0,0,0,'YXZ'),q0=new Q(),m0=new THREE.Matrix4(),m1=new THREE.Matrix4(),v0=new V(),v1=new V(),X=new V(1,0,0),MIR=new THREE.Matrix4().makeScale(-1,1,1);
  const rot=(a,o)=>o.setFromEuler(e.set(a[3],a[4],a[5],'YXZ'));
  // where a thumb can go, in its hand's frame: G on the grip, P beside the first finger (they hold something), B on the bullet that is carried
  const LATCH=[-.0205,.0225,.0010],KNOB=-.1345,GRIP=[[0,'G']],spot=new V(),PLACE={
    // K: the right one on the latch, on the left behind the drum
    K:()=>{M.hand.updateMatrix();M.gun.updateMatrix();return spot.fromArray(LATCH).applyMatrix4(M.gun.matrix).applyMatrix4(m1.copy(M.hand.matrix).invert()).toArray();},
    G:()=>[-.0265,-.0120,-.0290],P:()=>[-.0110,-.0060,-.0500],W:()=>[-.0300,.0100,-.0250],B:()=>{M.carried.updateMatrixWorld();spot.set(0,.001,.007);L.hand.worldToLocal(M.carried.localToWorld(spot));return spot.toArray();}};
  // ---------- state ----------
  const SC=['spin','slip','gate','rod','turn','grip','idx','k0','k1','lg','li'],st={name:'rest',t:0,base:0,ch:[1,1,1,1,1],n:1,idle:0,flash:0,lw:0,ham:0,hk:0,pn:0,tov:0,tense:0,keep:null},shown={hp:new V(),hq:new Q(),gp:new V(),gq:new Q(),th:new V(),lp:new V(),lq:new Q(),lt:new V(),s:{},on:false},off={hp:new V(),hq:new Q(),gp:new V(),gq:new Q(),th:new V(),s:{},T:.001,t:9};
  for(const c of SC){off.s[c]=0;shown.s[c]=0;}
  let set=revolverMoves,was={hand:-1,shots:0,ammo:5,dries:0,snaps:0,eases:0,pull:0,t:0},side=1;const now={p:null,s:{}},cam={pitch:0,roll:0,y:0},parts=[];
  const track=()=>set.moves[st.name]||set.moves.rest;
  // what the numbers say at t of the movement that runs (nothing added)
  function sample(t){const K=track(),R=set.moves.rest,g=c=>at(K[c]||R[c],t);now.p=g('p');now.b=g('b');for(const c of SC)if(c[0]!=='k')now.s[c]=g(c);const k=g('cam');now.s.k0=k[0];now.s.k1=k[1];now.s.turn*=st.n;now.s.gate*=st.gk;}
  const hp=new V(),hq=new Q(),rp=new V(),rq=new Q(),guard=new V().fromArray(F.guard);
  // the gun in the hand, told by where its guard is: turned by `spin` round the finger, `slip` to the side on it
  const held=(d,q)=>{q.setFromAxisAngle(X,now.s.spin);d.set(now.s.slip,0,0);};
  function start(name,o={}){
    if(api.told)api.told(name,o.t||0);
    settle();Object.assign(st,{name,t:o.t||0,n:o.n?o.n():1,last:-1});if(name!=='rest')st.idle=0;st.gk=/^(shut|up|snap|pop)$/.test(name)&&(shown.s.gate||0)<.5?0:1;// (what shuts the drum has nothing to shut if it had not come out yet)
   
    st.cap=name==='down'&&shown.on&&shown.hp.y<-.142?shown.hp.y:9;// (he begins to load while it is still low: it does not come up first)
    const T=name==='draw'&&shown.on?.10:set.soft[name]??.07;sample(st.t);
    off.t=0;hp.fromArray(now.p);rot(now.p,hq);off.hp.copy(shown.hp).sub(hp);off.hq.copy(shown.hq).multiply(hq.invert());
    held(rp,rq);v0.copy(guard).applyQuaternion(shown.gq).add(shown.gp).sub(shown.hp).applyQuaternion(q0.copy(shown.hq).invert()).sub(guard);off.gp.copy(v0).sub(rp);off.gq.copy(q0.multiply(shown.gq)).multiply(rq.invert());
    off.T=max(T,off.hp.length()/2.6,2*Math.acos(min(1,abs(off.hq.w)))/22,off.gp.length()/2.6);// (never faster than a hand)
    for(const c of SC)off.s[c]=(shown.s[c]??0)-now.s[c];off.th.copy(shown.th).sub(v0.fromArray(at(track().rt||GRIP,st.t)));if(!shown.on)off.t=9;st.fix=left.visible;if(!left.visible)st.lo=9;
  }
  // the drum stays where it has come to: the movement's turns are counted in
  function settle(){const n=round(shown.s.turn||0);st.base+=n;shown.s.turn-=n;}
  const where=(c,b=st.base)=>((c+b)%5+5)%5,topOf=b=>[0,1,2,3,4].find(c=>where(c,b)===0);
  // how many fifths until a full chamber is under the hammer; until the first of the longest row of empty ones is where bullets go in; until the next empty one is there
  const toLive=()=>{for(let n=1;n<=5;n++)if(st.ch[topOf(st.base+n)]===1)return n;return 1;};
  function firstEmpty(){let b=0,len=-1;for(let c=0;c<5;c++){let l=0;while(l<5&&st.ch[(c-l+10)%5]!==1)l++;if(l>len){len=l;b=c;}}return b;}
  function toEmpty(){const n=((F.slot-where(firstEmpty()))%5+5)%5;return n>2?n-5:n;}
  const nextEmpty=()=>{for(let n=1;n<5;n++)if(st.ch[[0,1,2,3,4].find(c=>where(c,st.base+n)===F.slot)]!==1)return n;return 1;},slotChamber=()=>[0,1,2,3,4].find(c=>where(c)===F.slot);
  // ---------- what the rules say has happened ----------
  function hear(g,busy){
    const L0=climbRules.REVOLVER.LOAD,H=climbRules.REVOLVER.HAMMER,loads=g.load>0&&g.load<=L0+1e-6,seen=()=>st.name==='open'||st.name==='load';
    if(g.hand>=0&&(was.hand<0||g.t<was.t)){/* (the time in his hand began anew: put away and drawn between two pictures) */if(!(shown.on&&g.hand===side)){shown.on=false;side=g.hand;}st.ham=st.hk=st.tov=0;start('draw');}
    else if(g.hand<0&&was.hand>=0){keep();start('away');}
    else if(g.hand>=0){
      if(g.shots>was.shots){st.base+=st.pn;st.pn=0;st.hk=st.tov=st.ham=0;settle();const c=topOf(st.base);if(st.ch[c]!==1){const d=st.ch.indexOf(1);if(d>=0)st.ch[d]=st.ch[c];}st.ch[c]=2;st.flash=1;flame.rotation.z=random()*PI;start(g.ammo>0?'shot':'last');}
      else if(g.ammo>was.ammo){settle();if(seen()){st.ch[slotChamber()]=1;if(loads)start(g.both?'load':'wait',{n:g.both?nextEmpty:null});else start('shut');}
        else{for(let c=0;c<5;c++)if(st.ch[c]===2)st.ch[c]=0;st.ch[firstEmpty()]=1;if(loads){if(g.both)start('load',{n:toEmpty});else start('wait');}else start('up');}}
      else if(loads&&!seen()&&st.name!=='down'&&st.name!=='wait')start(g.both?'open':'down',{n:g.both?toEmpty:null});
      // (He has just come to stand, or `both` was told a picture late: in sight after all.)
      else if(loads&&g.both&&st.name==='down'&&st.t<.1)start('open',{t:st.t,n:toEmpty});
      else if((g.snaps||0)>was.snaps){const s=seen()||st.name==='shut';keep();start(s?'snap':'pop');}
      // (he has to grip, or stands no longer: what is still to be done is done out of sight)
      else if(loads&&seen()&&!g.both){keep();start('down',{t:L0-g.load});}
      if((g.dries||0)>was.dries){st.hk=st.tov=st.ham=0;st.base+=st.pn;st.pn=0;start('dry');}
    }
    // the hammer: back while F is held, the drum with it; let go: softly down again (the drum goes on to its next chamber if it was more than half there)
    if(g.pull>0){if(!(was.pull>0)){st.tov=0;settle();st.pn=toLive();}st.hk=EASE[set.haul||'s'](cl(1-g.pull/H));st.ham=st.hk;}
    else if((g.eases||0)>was.eases&&st.pn){if(st.hk>.5){st.base+=st.pn;st.tov=(st.hk-1)*st.pn;}else st.tov=st.hk*st.pn;st.hk=0;st.pn=0;}
    // (whatever happened: there are as many full ones as the rules say)
    for(let n=st.ch.filter(c=>c===1).length;n!==g.ammo&&n>=0&&n<=5&&g.ammo<=5;){if(n<g.ammo){st.ch[st.ch.findIndex(c=>c!==1)]=1;n++;}else{st.ch[[4,3,2,1,0].find(c=>st.ch[c]===1&&where(c)!==0)??st.ch.indexOf(1)]=0;n--;}st.mended=(st.mended||0)+1;}
    Object.assign(was,{hand:g.hand,shots:g.shots,ammo:g.ammo,dries:g.dries||0,snaps:g.snaps||0,eases:g.eases||0,pull:g.pull,t:g.t});
    st.tucked=!!g.both&&seen()||st.name==='shut'&&st.t<(set.back||.24)&&!busy;
  }
  // ---------- what falls: the empty ones. And the bullet between the left fingers when he is broken off: it goes away with the hand ----------
  function fly(mesh,m4,v,w,life=1.6){m4.decompose(mesh.position,mesh.quaternion,mesh.scale);all.add(mesh);parts.push({mesh,v:new V(...v),w:new V(...w),life});}
  const inAll=o=>{o.updateMatrixWorld(true);return new THREE.Matrix4().copy(all.matrixWorld).invert().multiply(o.matrixWorld);};
  // shells: every fired one, shaken out; one: only one, through the gate (as the drum is turned past it); push: the one the rod pushes out there
  function shells(how){M.gun.updateMatrixWorld(true);const T=set.toss,W=T.turn??30,r=()=>random()-.5,g=slotChamber();let i=0;for(let n=0;n<5;n++){const c=(g+n)%5;if(st.ch[c]!==2||how==='push'&&n)continue;st.ch[c]=0;const from=how==='shells'?M.chamber[c]:M.chamber[g],a=q0.setFromRotationMatrix(inAll(M.drum)),t=T[how]||T,b=v0.set(...t.along).applyQuaternion(a);fly(M.shell(),inAll(from),[b.x+t.v[0]+r()*t.wild,b.y+t.v[1]+r()*t.wild+i*.05,b.z+t.v[2]+r()*t.wild],[r()*W,r()*W,r()*W]);i++;if(how!=='shells')break;}}
  function keep(){st.keep=null;if(st.b>=1&&st.b<2.9&&M.carried.visible){L.hand.updateMatrixWorld(true);st.keep=new THREE.Matrix4().copy(L.hand.matrixWorld).invert().multiply(M.carried.matrixWorld);}st.b=0;}
  const G9=new V(0,-9.8,0),down=new V();
  // ---------- one picture ----------
  const lag={x:0,v:0},lap={x:0,v:0},land={x:0,v:0},spring=(s,to,k,c,h)=>{s.v+=(-(s.x-to)*k-s.v*c)*h;s.x+=s.v*h;};
  function body(i,dt,shake){
    lag.v+=1.5*tanh(i.dx*.0037);lap.v+=1.5*tanh(i.dy*.0037);if(i.landed)land.v-=min(9,i.landed)*.05;const n=max(1,Math.ceil(dt*120-1e-6));for(let k=0;k<n;k++){spring(lag,0,144,10.8,dt/n);spring(lap,0,144,10.8,dt/n);spring(land,0,900,15,dt/n);}
    // (while the hammer goes back the hand is held still)
    const s=i.stride,t=i.clock,c=1-.7*st.tense,w=(i.ground?min(1.85,i.speed/4.65):0)*c,so=x=>.075*tanh(x/.075),ly=so(lag.x)*(side?1:-1),lp=so(lap.x),j=()=>(random()-.5)*shake*c;
    sway.position.set(PIV.x-ly*.10+sin(s)*.008*w+sin(t*.9)*.0015*c+j()*.010,PIV.y+land.x*.7+lp*.06+(sin(s)**2-.5)*.011*w+sin(t*1.8)*.0011*c+j()*.012,PIV.z+j()*.006);
    sway.rotation.set(lp+cos(2*s)*.011*w+j()*.05,ly+j()*.04,ly*.4+sin(s)*.035*w+sin(t*.9)*.009*c+j()*.05,'YXZ');
  }
  const offL={p:new V(),q:new Q()};st.lo=9;
  const seat={pos:new V(),z:new V(),q:new Q(),drum:new V(),gun:new THREE.Matrix4(),arm:new THREE.Matrix4()},OFF=[.215,-.430,-.255,-.20,.55,.10],offP=new V(OFF[0],OFF[1],OFF[2]),offQ=rot(OFF,new Q());
  function pose(){
    const k=off.t>=off.T?0:1-sm(off.t/off.T);sample(st.t);const s=shown.s;for(const c of SC)s[c]=now.s[c]+off.s[c]*k;
    shown.hp.fromArray(now.p).addScaledVector(off.hp,k);if(st.name==='down')shown.hp.y=min(shown.hp.y,st.cap);rot(now.p,hq);shown.hq.identity().slerp(off.hq,k).multiply(hq);
    held(rp,rq);rp.addScaledVector(off.gp,k);q0.identity().slerp(off.gq,k).multiply(rq);shown.gp.copy(guard).applyQuaternion(q0).negate().add(guard).add(rp).applyQuaternion(shown.hq).add(shown.hp);shown.gq.copy(shown.hq).multiply(q0);
    // the tension while the hammer goes back: a hair closer, still
    const T=set.tense,z=st.tense;M.hand.position.copy(shown.hp);M.hand.quaternion.copy(shown.hq);M.gun.position.copy(shown.gp);M.gun.quaternion.copy(shown.gq);
    if(z>.001){hq.setFromEuler(e.set(T[3]*z,T[4]*z,T[5]*z,'YXZ'));for(const g of [M.hand,M.gun]){v0.copy(g.position).sub(shown.hp).applyQuaternion(hq).add(shown.hp);g.position.set(v0.x+T[0]*z,v0.y+T[1]*z,v0.z+T[2]*z);g.quaternion.premultiply(hq);}}
    // (gate: the drum on its arm; the rod is struck: all that is in the drum comes out at the back with it)
    const R0=F.rod,push=F.rodBy*s.rod;M.rod.position.set(R0[0],R0[1],R0[2]+push);M.gate.rotation.z=F.gate*s.gate;for(const c of M.chamber)c.live.position.z=c.shell.position.z=push;M.trigger.rotation.x=.30*st.ham;
    M.drum.rotation.z=-(st.base+s.turn+st.tov+st.hk*st.pn)*D5;M.hammer.rotation.x=F.hammerBack*st.ham;
    for(let c=0;c<5;c++){M.chamber[c].live.visible=st.ch[c]===1;M.chamber[c].shell.visible=st.ch[c]===2;}
    fingers(M,s.grip,s.idx);all.updateMatrixWorld(true);
    // the left hand and the bullet it brings: 0 none, 1 where he takes it, 2 before the chamber, 3 in it
    const b=now.b;st.b=b;m0.copy(all.matrixWorld).invert();const C=M.chamber[slotChamber()];m1.multiplyMatrices(m0,C.matrixWorld);seat.pos.setFromMatrixPosition(m1);seat.q.setFromRotationMatrix(m1);seat.z.set(0,0,1).applyQuaternion(seat.q);
    m1.multiplyMatrices(m0,M.drum.matrixWorld);seat.drum.setFromMatrixPosition(m1);seat.gun.multiplyMatrices(m0,M.gun.matrixWorld);seat.arm.copy(seat.gun).multiply(m1.makeTranslation(...F.hinge)).multiply(m1.makeRotationZ(M.gate.rotation.z)).multiply(m1.makeTranslation(...F.hinge.map(v=>-v)));
    left.visible=st.lw>.01&&shown.on;const loading=st.name==='open'||st.name==='load';M.carried.visible=left.visible&&(b>=1&&b<3&&loading||!!st.keep);
    if(left.visible){fingers(L,s.lg,s.li);
      const carry=M.carried.visible&&!st.keep,need=st.ch.filter(c=>c!==1).length-(b>=1&&b<3?1:0);
      const K=track(),R=set.moves.rest;let w=K.lp?at(K.lp,st.t):st.lp||OFF;// (it goes from where it was)
     
      if(carry&&set.from){const P=M.carried.position;if(b<2){const u=sm(b-1);P.set(...set.from).multiplyScalar(1-u).add(seat.pos).addScaledVector(seat.z,F.bullet);P.y+=(set.arc||0)*4*u*(1-u);}else P.copy(seat.pos).addScaledVector(seat.z,F.bullet*(3-b));M.carried.quaternion.copy(seat.q);
        if(b<(set.follow??3))w=api.pinch(P,b<2?-.008:-.008+.014*(b-2));}
      st.lp=w;hp.fromArray(w);rot(w,hq);const u=sm(st.lw);v0.copy(shown.lp);q0.copy(shown.lq);shown.lp.copy(offP).lerp(hp,u);shown.lq.copy(offQ).slerp(hq,u);
      // (a new movement begins from where it is)
      if(st.fix){st.fix=false;st.lo=0;offL.p.copy(v0).sub(shown.lp);offL.q.copy(q0).multiply(rq.copy(shown.lq).invert());}{const c=1-sm(st.lo/.10);if(c>0){shown.lp.addScaledVector(offL.p,c);shown.lq.premultiply(q0.identity().slerp(offL.q,c));}}L.hand.position.copy(shown.lp);L.hand.quaternion.copy(shown.lq);left.updateMatrixWorld(true);
      // (it holds all it needs between its fingers: the bullet comes from there)
      if(carry&&!set.from){const f=L.inFingers[min(3,max(0,need))];f.updateMatrixWorld(true);m1.multiplyMatrices(m0,f.matrixWorld).multiply(MIR);const P=M.carried.position,u=b<2?sm(b-1):1;q0.setFromRotationMatrix(m1);M.carried.quaternion.copy(q0).slerp(seat.q,sm(u*1.3));P.setFromMatrixPosition(m1).lerp(v1.copy(seat.pos).addScaledVector(seat.z,b<2?F.bullet:F.bullet*(3-b)),u);if(b<2)P.y+=(set.arc||0)*4*u*(1-u);}
      if(st.keep){m1.multiplyMatrices(m0,L.hand.matrixWorld).multiply(st.keep).decompose(M.carried.position,M.carried.quaternion,M.carried.scale);M.carried.scale.set(1,1,1);}
      if(M.carried.visible)M.carried.updateMatrixWorld(true);
      L.inFingers.forEach((x,i)=>{x.visible=!!set.between&&loading&&i<min(4,need);});
      shown.lt.fromArray(at(K.lt||R.lt,st.t));thumb(L,shown.lt);limbs(L,shown.lp,shown.lq);
    }
    shown.th.fromArray(at(track().rt||GRIP,st.t)).addScaledVector(off.th,k);thumb(M,shown.th);
    M.inFingers.forEach(x=>{x.visible=false;});limbs(M,M.hand.position,M.hand.quaternion);
    cam.pitch=root.visible?s.k0:0;cam.roll=s.k1;
  }
  const fingers=(A,g,i)=>{A.near.rotation.y=.10+1.42*g;A.far.rotation.y=.20+1.36*g;A.ix.rotation.y=.24-.22*i;A.ixf.rotation.y=.12+1.12*i;};
  // a thumb: two joints, its tip where the numbers want it
  const T0=new V(-.0130,.0000,.0360),A1=.0410,A2=.0370,tip=new V(),ax=new V(),bend=new V();
  function thumb(A,to){tip.copy(to).sub(v0.fromArray(F.hand));ax.copy(tip).sub(T0);let d=ax.length();const lim=(A1+A2)*.995;if(d>lim){ax.multiplyScalar(lim/d);d=lim;}ax.divideScalar(d);const a=(A1*A1-A2*A2+d*d)/(2*d),h=Math.sqrt(max(0,A1*A1-a*a));bend.set(-.80,.75,.35);bend.addScaledVector(ax,-bend.dot(ax)).normalize();
    v0.copy(T0).addScaledVector(ax,a).addScaledVector(bend,h);A.th1.position.copy(T0);aim(A.th1,v1.copy(v0).sub(T0));A.th2.position.copy(v0);aim(A.th2,v1.copy(T0).addScaledVector(ax,d).sub(v0));}
  const zero=new V(),aim=(o,d)=>{d.normalize();m1.lookAt(zero,d,bend);o.quaternion.setFromRotationMatrix(m1);};
  // an arm: forearm and upper arm of fixed length from the shoulder
  const SH=new V(.205,-.205,.090),WR=new V(.0070,-.1130,.0560),LF=.255,LU=.270,w=new V(),el=new V(),Y=new V(0,1,0);
  function limbs(A,p,q){w.copy(WR).add(v0.fromArray(F.hand)).applyQuaternion(q).add(p);ax.copy(w).sub(SH);let d=max(.05,ax.length());ax.divideScalar(ax.length()||1);const D=min(d,(LF+LU)*.995),a=(LU*LU-LF*LF+D*D)/(2*D),h=Math.sqrt(max(0,LU*LU-a*a));bend.set(.55,-1,.15);bend.addScaledVector(ax,-bend.dot(ax)).normalize();el.copy(SH).addScaledVector(ax,a).addScaledVector(bend,h);if(d>D)el.addScaledVector(ax,d-D);
    v0.copy(el).sub(w);const l=v0.length();A.fore.position.copy(w);A.fore.quaternion.setFromUnitVectors(Y,v0.divideScalar(l));A.fore.scale.set(1,l/.25,1);A.cuff.position.copy(w).addScaledVector(v0,-.012);A.cuff.quaternion.copy(A.fore.quaternion);v0.copy(SH).sub(el);const u=v0.length();A.elbow.position.copy(el);A.elbow.quaternion.copy(A.fore.quaternion);A.upper.position.copy(el);A.upper.quaternion.setFromUnitVectors(Y,v0.divideScalar(u));A.upper.scale.set(1,u/.25,1);}
  function step(S,i,dt){
    const g=S.gun;if(!set)return;const had=st.name;hear(g,!!S.need);const L0=climbRules.REVOLVER.LOAD;
    // (the rules' own clock where they have one)
    if(st.name==='open'||st.name==='load'||st.name==='down')st.t=max(0,L0-g.load);else st.t+=st.name!==had||off.t===0?0:dt;off.t+=dt;st.lo+=dt;
    if(!(g.pull>0)){st.ham=max(0,st.ham-dt/.14);st.tov*=exp(-dt*22);if(g.hand<0)st.hk=0;}
    st.tense+=((g.pull>0?st.hk:0)-st.tense)*(1-exp(-dt*(g.pull>0?60:26)));
    const T=track().T;if(T&&st.t>=T-1e-6&&!/^(open|load|down)$/.test(st.name)){const o=st.t-T;if(st.name==='away'){settle();st.name='rest';st.t=0;shown.on=false;}else if(st.name!=='wait'){pose();start('rest');st.t=o;}}
    if(st.name==='rest'){st.idle=g.pull>0?0:st.idle+dt;st.t=st.idle;}
    // the left hand: here while he loads with both, gone within .1 s when it is needed
    st.lw=cl(st.lw+(st.tucked||st.name==='shut'&&st.t<(set.off||.24)&&!S.need?dt/.09:-dt/.09));if(st.lw<=0)st.keep=null;
    const seen=g.hand>=0||st.name==='away';root.visible=seen;shown.on=seen;
    st.flash=max(0,st.flash-dt*19*(st.lit?1:0));st.lit=st.flash>0;bounce.copy(shaders.uniforms.partBounce.value).addScaledVector(v0.set(.75,.38,.12),st.flash);
    const world=S.camQ;down.copy(G9);if(world)down.applyQuaternion(q0.copy(world).invert());if(!side)down.x*=-1;U.upV.value.copy(down).multiplyScalar(-1/9.8);if(!side)U.upV.value.x*=-1;
    if(root.visible){root.scale.set(1,1,1);root.updateMatrixWorld(true);body(i,dt,S.shaking||0);pose();const E=track().ev;if(E)for(const [t,n] of E)if(st.t>=t&&st.last<t){shells(n);pose();}st.last=st.t;}
    for(let j=parts.length-1;j>=0;j--){const o=parts[j];o.life-=dt;o.v.addScaledVector(down,dt);o.mesh.position.addScaledVector(o.v,dt);o.mesh.rotation.x+=o.w.x*dt;o.mesh.rotation.y+=o.w.y*dt;o.mesh.rotation.z+=o.w.z*dt;if(o.life<0){all.remove(o.mesh);parts.splice(j,1);}}
    if(parts.length)root.visible=true;for(const o of RIGHT)o.visible=seen;if(!seen)left.visible=M.carried.visible=false;
    flame.visible=st.flash>0;flame.scale.setScalar(.6+st.flash*.65);
    root.scale.set(side?1:-1,1,1);root.updateMatrixWorld(true);
  }
  // The left hand's numbers so that its two fingertips are at a point (of the view): `along` further back along the bullet
  const TIP=new V(.0040,-.0125,-.0590);
  const api={root,M,st,shown,off,now,cam,parts,all,left,step,where,slotChamber,seat,F,get set(){return set;},get tucked(){return !!st.tucked;},
    // a point of the gun (its own frame), in the view
    on(x,y,z){return new V(x,y,z).applyMatrix4(seat.gun);},
    // the same for what hangs on the arm (told as it lies when the drum is shut); the knob at the rod's end
    arm(x,y,z){return new V(x,y,z).applyMatrix4(seat.arm);},rodEnd(){return api.arm(F.axis[0],F.axis[1],KNOB+F.rodBy*shown.s.rod);},
    // the flat left hand square on the rod: its point p at a point of the view, the fingers to the gun, turned by f (rad, + up)
    flat(at,p,f){const n=v0.set(-seat.z.x,seat.z.y,seat.z.z).normalize(),d=ax.set(-1,0,0);d.addScaledVector(n,-d.dot(n)).normalize().applyAxisAngle(n,f);const x=n.clone().negate(),z=d.clone().negate();e.setFromRotationMatrix(m1.makeBasis(x,z.clone().cross(x),z),'YXZ');return api.lay(at,p,[e.x,e.y,e.z]);},
    pinch(at,along=0,r=set.hand){v0.copy(TIP).applyQuaternion(q0.setFromEuler(e.set(...r,'YXZ')));return [-(at.x+seat.z.x*along)-v0.x,at.y+seat.z.y*along-v0.y,at.z+seat.z.z*along-v0.z,...r];},
    // so that a point p of the hand (its own frame) is at a point of the view
    lay(at,p,r){v0.set(...p).applyQuaternion(q0.setFromEuler(e.set(...r,'YXZ')));return [-at.x-v0.x,at.y-v0.y,at.z-v0.z,...r];},
    wear(moves){set=moves;st.name='rest';st.t=0;st.lw=0;return set.name;},
    // For looking at one moment only: movement, second, chambers [1 full, 2 fired, 0 empty]; h: how far back the hammer is
    show(name,t,o={}){Object.assign(st,{name,t,base:o.base||0,n:o.n??1,flash:o.fire||0,ham:o.h||0,hk:o.h||0,pn:o.h?1:0,tense:o.h||0,tov:0,gk:1,cap:9,keep:null,lw:o.lw??(/open|load|shut/.test(name)&&!(name==='shut'&&t>(set.off||.24))?1:0)});st.ch=(o.ch||[1,1,1,1,1]).slice();off.t=9;root.visible=shown.on=true;for(const x of RIGHT)x.visible=true;root.scale.set(1,1,1);sway.position.copy(PIV);sway.rotation.set(0,0,0);root.updateMatrixWorld(true);pose();pose();flame.visible=st.flash>0;U.upV.value.set(0,1,0);bounce.copy(shaders.uniforms.partBounce.value);return 1;}};
  return api;
};
