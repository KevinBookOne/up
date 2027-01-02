'use strict';
// THE VETERAN, PART 6: HIS HAND (?level=hand). By night one climbs up the back of his hanging hand; at one height he stops, raises the hand before his face and looks at you: up and down have changed places, and one climbs back over the same rock, in the light of his eye, to the top.
// The wound and its three ways: veteran-hand-walls.js; its rock: veteran-hand-rock.js; how he raises it: veteran-hand.js; his light: veteran-hand-light.js. All else is the journey's (journey.js) with two climbs: 'hand' (it hangs), 'handUp' (it is raised).
// handTurn: how one goes along with rock that turns (pure, Node-tested); handLevel: the level; handPlay: its play.
// (In the whole level: a part among the others: the end of this file.) FRAME
if(/[?&]level=hand\b/.test(typeof location==='undefined'?'level=hand':location.search)||typeof veteranFrame==='undefined')Object.assign(veteranTrip,{walls:veteranHandWalls,ALL:2,STEPS:[{id:'hand',part:'hand'/* CALM: veteran-frame.js */,climb:1,name:'His hand',more:'Climb. He does not know that you are there'},{id:'handUp',part:'hand',climb:2,name:'Before his face',more:'Up is down now. His light shows you the way'}],
  // (Both climbs are the same rock: all of it is made at the beginning, told as the hand hangs.)
  cubes:(own=>{const had=new Map();return (q,w)=>had.get(w)||had.set(w,own(veteranHandWalls[0],w)).get(w);})(veteranTrip.cubes)});

// ---------- the numbers (pure) ----------
const handTurn=(()=>{
  const {max,hypot,atan2,sqrt}=Math,R=handRules;
  // TOPS: it is up and at rest (s since he stands); SEEN: his light is on one, small and sharp. NEAR: so far under the point he begins to stop (m), AT: from there on he may raise it. CALM: s until a shot is forgotten, MANY: the shot that is too much. FLINGS: out from the rock and up (m/s).
  const TOPS=R.STILL+R.LIFT+1.6,SEEN=max(TOPS,R.SEES)+3,NEAR=9,AT=1.6,CALM=20,MANY=3,FLINGS=[10,3.5];
  // LETS: a pick comes out where the rock leans back so much (its normal's y): there one stands; or hangs over so much. SLIDES: down rock that has become too steep to stand on one slides, no faster than that (m/s).
  const LETS=.56,SLIDES=6.5;
  // m: 16 numbers by columns: how the rock has moved in this step, in your frame. A place goes along; a way turns.
  const spot=(m,q)=>{const {x,y,z}=q;q.x=m[0]*x+m[4]*y+m[8]*z+m[12];q.y=m[1]*x+m[5]*y+m[9]*z+m[13];q.z=m[2]*x+m[6]*y+m[10]*z+m[14];return q;},way=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z];
  // How far round the upright it has turned (rad): so far your eyes turn with it.
  const round=m=>{const w=sqrt(max(0,1+m[0]+m[5]+m[10]))/2;return 2*atan2((m[8]-m[2])/(4*(w||1)),w);};
  // The way out of the rock at a pick (n: level, ny) turns with it. False: there it no longer holds.
  function turn(m,h){const k=sqrt(max(0,1-h.ny*h.ny)),v=way(m,h.n.x*k,h.ny,h.n.z*k),l=hypot(v[0],v[2]);h.ny=v[1];if(l<.3)return false;h.n.x=v[0]/l;h.n.z=v[2]/l;return Math.abs(v[1])<LETS;}
  // What the rock takes along in one step (m), about you: the picks that are in, the body on them or on its feet, the edge one climbs onto, a bubble (its middle: bub.c), the marks. o: {p, climb: the climbSystem, K: the room's collision, bub, fx}.
  function along(m,{p,climb,K,bub,fx}){
    const C=climb.state,hang=climb.active&&C.mode!=='mantle';let n=0,x=0,y=0,z=0;
    for(const h of C.hands){if(h.st!=='stuck')continue;const a={...h.at};spot(m,h.at);if(!turn(m,h)){climb.loosen(q=>q===h);continue;}x+=h.at.x-a.x;y+=h.at.y-a.y;z+=h.at.z-a.z;n++;}
    if(C.n){const q=way(m,C.n.x,0,C.n.z),l=hypot(q[0],q[2]);if(l>.3)C.n={x:q[0]/l,z:q[2]/l};}
    if(C.mantle)spot(m,C.mantle);
    if(bub){const q=spot(m,{x:bub.c[0],y:bub.c[1],z:bub.c[2]});p.x+=q.x-bub.c[0];p.y+=q.y-bub.c[1];p.z+=q.z-bub.c[2];bub.c[0]=q.x;bub.c[1]=q.y;bub.c[2]=q.z;}
    else if(p.ground&&!climb.active||C.footed&&climb.active||C.mode==='mantle')spot(m,p);
    else if(hang&&n){p.x+=x/n;p.y+=y/n;p.z+=z/n;}
    if(p.ground||n||bub)p.yaw+=round(m);if(fx)fx.move(m);if(bub)return;
    // The rock has come up to him: he is lifted onto it, or softly pushed aside.
    if(hang||p.ground){const f=K.floorAt(p.x,p.z,p.y,.45);if(f>p.y&&f<p.y+.45)p.y=f;}
    if(K.insideBody(p.x,p.y,p.z,1.8)){const d=K.pushOut(p.x,p.z,p.y+K.STEP,p.y+1.8,K.R);if(d>1e-4&&d<1.2){const s=Math.min(1,.07/d);p.x+=(K.pos[0]-p.x)*s;p.z+=(K.pos[1]-p.z)*s;}}
  }
  // Too steep to stand: one slides, and does not fly. d: how far the rock is from his middle. True: he slides.
  function slides(p,climb,d,dt){if(p.ground||climb.active||!(d<1.6))return false;if(p.vy<-SLIDES)p.vy+=(-SLIDES-p.vy)*Math.min(1,dt*9);return true;}
  // Shots at him. list: when (s); t: now one more -> how many within CALM s: 1, 2: he is angry, MANY: too much.
  const shots=(list,t)=>{while(list.length&&t-list[0]>CALM)list.shift();list.push(t);return list.length;};
  return {TOPS,SEEN,NEAR,AT,CALM,MANY,FLINGS,LETS,SLIDES,spot,way,round,turn,along,slides,shots};
})();

// ---------- the level ----------
// What it asks of the level before he is built: his light in the shaders, and the second name of his hand's rock. (FRAME: two functions of what stood in handLevel)
function handDress(){const was=giantRock.dress;giantRock.dress=(text,cube)=>handEye.calm(was(text,cube));}// (asked for by name, when the rock near one is made)
function handBuild(level){const [first,top]=veteranHandWalls,build=level.buildScene;level.buildScene=(scene,uniforms,renderer)=>{const r=build(scene,uniforms,renderer),W=level.world,h=W.parts.indexOf(first.part);
      handEye.hang(W.world,renderer);W.twin=[W.parts.length,h];W.parts=[...W.parts,top.part];W.home=[...W.home,W.home[h]];return r;};}
function handLevel(){
  const [first,top]=veteranHandWalls,{toHand}=handRock;
  handDress();const level=tripLevel();
  Object.assign(level,{name:'hand',title:'THE VETERAN',goal:'Climb him',note:'Part 6, his hand, at night. At one height he stops, and raises it to his face. From then on the light of his eye is all you have.',
    // All of it is rock, also round the wound: every pick holds.
    surface:(at,n)=>({kind:'stone',tile:-1,lean:n.y<-.3}),
    // (Nothing that grows on him knows his hand by its second name.)
    keep:level.keep.map(k=>k.part===top.part?{...k,part:first.part,at:toHand(...k.at)}:k),
    demo:(scene,p,fight)=>handPlay(tripPlay(scene,p,fight,level),scene,p,fight,level)});handBuild(level);
  // What the lists of the raised hand say hangs on it, as on every wall (empty: it is filled in the editor). &things=1: some, to try it.
  // Bolts are told as it stands before his face: one stands on them. Creatures and crystals live in his real rock, which has the hand's first name only: the same places, told as it hangs.
  {const t=typeof location!=='undefined'&&/[?&]things=1/.test(location.search),[u,v]=veteranHandWalls.up(-13,409.8),l=(k,some)=>(t?some:top[k]||[]).map(e=>({...e,wall:top.id})),rock=l=>l.map(e=>{const [a,b]=journeyRock.at(first).uv(...toHand(...journeyRock.at(top).place(e.u,e.v,0)));return {...e,u:a,v:b,wall:first.id};}),hang=(f,l)=>{if(l.length)f(level,l);};
    hang(giantFoes,rock(l('sleepers',[{u:u+5,v:v+3.4}])));hang(giantBolts,l('bolts',[{u,v:v+4.6,long:7,thick:1.5,tilt:4,turn:0,kind:'whole'},{u:u-3.4,v:v+8,long:4,thick:1.5,tilt:3,turn:0,kind:'broken'}]));hang(giantCrystals,rock(l('crystals',[{u:u-2.4,v:v+2}])));}
  return level;
}

// ---------- the play ----------
// o: FRAME: its place among the parts, as veteranPlay has it (veteran.js): {start, camp, lit, done, saved(i, V), finish(V), step(code, V), anew(), rock(now): his rock is asked for anew where one starts again, or (now) where one is}.
function handPlay(T,scene,p,fight,level,o=null){
  const R=veteranTrip,H=handTurn,P=handRules,{min,max,hypot,exp,abs,random,cos,sin,PI}=Math,M4=THREE.Matrix4,V3=THREE.Vector3,J=T.journey,body=level.body,B=body.S,climb=T.climb,C=climb.state,K=level.space,walls=o?veteranHandWalls:level.walls,[first,top]=walls,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  // AWAY: what B.here says while it turns: nobody is "on" a part of his then, so nothing is told in a part's metres.
  const [UP,HAND]=level.world.twin,AWAY=-3,KU=journeyRock.at(top),KH=journeyRock.at(first);
  // T: s since he stands, or null: he walks. how: 'hangs', 'turns', 'raised'. camp: which one of this climb, met: those one has been in. shots: when; told: how many of them count now; angry: 1 .. 0. goal: where his light falls (metres of his hand), v: how fast that goes.
  const S={n:0/* FRAME: which of the two climbs: 0 it hangs, 1 it is raised */,T:null,clock:0,how:'hangs',camp:0,met:new Set(),done:false,said:0,shown:0,card:false,puts:-1,shots:[],told:0,angry:0,mark:0,thrown:0,goal:null,v:new V3(),last:new V3(),rests:0,ahead:0,to:null,noise:0,far:0,slid:0,lifts:0};
  const stage=()=>o?S.n:J.step,set=n=>{S.n=n;if(!o)J.step=n;};// FRAME: in the whole level both climbs are one part, one step of the way
  const mid=new V3(),v=new V3(),w=new V3(),own=new M4(),rel=new M4(),was=new M4(),D=new M4(),inv=new M4(),m4=new M4(),spot0=new V3(),from0=new V3();

  // ---------- he stands as he does at S.T ----------
  // (His time has to be another one each step, or he would not be asked for anew: by nothing one could see.)
  let u0=NaN,k=0;
  function tell(){handPose.S.T=S.T;handPose.S.clock=S.clock;if(S.T===null)return;if(!(abs(B.walk.u-u0)<1e-3))u0=B.walk.u;k=(k+1)%997;B.walk.u=u0+k*1e-7;body.now();}
  const stops=()=>{B.want=false;Object.assign(B.walk,{rate:0,go:false,to:null});};
  // ---------- the turning ----------
  // One's own frame: upright, its axes the world's; it goes along with the place of the hand where one was as it began.
  const upright=()=>{v.copy(spot0).applyMatrix4(body.stand(HAND));return own.makeTranslation(v.x-from0.x,v.y-from0.y,v.z-from0.z);},rock=o=>o.copy(own).invert().multiply(body.stand(HAND));
  function begin(){
    mid.set(p.x,p.y+.9,p.z);const f=body.frame().clone();spot0.copy(mid).applyMatrix4(f).applyMatrix4(inv.copy(body.stand(HAND)).invert());from0.copy(mid);upright();
    body.turn(new M4().copy(own).invert().multiply(f),AWAY,B.at.clone());B.own=own;body.near.S.on=HAND;body.neighbours();body.place();rock(was);S.how='turns';gauge(false);S.lifts++;S.slid=S.far=0;
  }
  // (While he stands his steps are nothing to know of: no gauge.)
  const gauge=on=>document.body.classList.toggle('handStands',!on);
  let look=0;
  function turns(dt){
    S.T+=dt;S.clock+=dt;J.t+=dt;tell();upright();rock(rel);D.copy(rel).multiply(inv.copy(was).invert());was.copy(rel);body.place();H.along(D.elements,{p,climb,K,fx:T.fx,bub:typeof game!=='undefined'&&game&&game.crystal&&game.crystal.state.bubble});
    if((look-=dt)<=0){look=.25;body.neighbours();body.place();body.near.update(body.middle(),12,0);}body.near.feed(3);
    {const q=exp(-dt*1.6);B.roll*=q;B.off.multiplyScalar(q);}
    // Too steep to stand: one slides, and does not fly.
    const air=!p.ground&&!climb.active,d=level.rock(p.x,p.y+.7,p.z);if(H.slides(p,climb,d,dt)){S.slid+=dt;if(S.slid>.25&&random()<dt*24&&T.fx)T.fx.dust({x:p.x,y:p.y+.1,z:p.z},{x:0,z:0},1);}else S.slid=0;
    // Off him: he brings it up all the same, and one stands again before his face.
    S.far=air&&d>9?S.far+=dt:0;if(S.far>2.5||hypot(p.x-from0.x,p.y-from0.y,p.z-from0.z)>95){raised();J.falls++;if(o){set(1);camp0(0,false);J.pass(J.step);}else J.pass(1);return;}
    if(S.T>=H.TOPS){/* It is up: from here on all is told in the metres of the raised hand. */body.over(UP);raised();if(o){set(1);camp0(0,false);o.rock(true);}else{J.arrive(top.id);camp0(0,false);}if(o)o.saved(index(),V);}
  }
  function raised(){S.how='raised';gauge(false);S.T=max(S.T||0,H.TOPS);S.far=0;stops();}
  // Put down at a camp (T, 2, 3, after a fall).
  function put(){
    S.shots.length=0;S.goal=null;S.far=S.rests=S.ahead=0;S.to=null;
    if(stage()){if(S.T===null||S.T<H.SEEN)S.T=H.SEEN;raised();}else{S.T=null;S.how='hangs';B.want=true;gauge(true);}
    tell();body.now();body.place();
  }
  // ---------- one step ----------
  const step0=body.step,wait=()=>B.wait||J.to!==null;
  body.step=(dt,held,bites)=>{
    if(body.near.S.puts!==S.puts){S.puts=body.near.S.puts;put();}
    if(S.how==='turns'){if(J.to===null)turns(dt);return;}
    S.clock+=dt;if(S.T!==null){if(!wait())S.T+=dt;if(B.walk.rate>0||B.walk.go)stops();}
    // The point: he stops under one's feet as soon as both of his are down; then it is quiet; then he raises it: not before one is there, nor while one hangs on a rope.
    if(S.how==='hangs'&&!wait()){
      const h=B.here===HAND?p.y+B.at.y-first.point.v:-99;
      if(S.T===null){if(h>-H.NEAR)B.want=false;if(!B.want&&B.walk.rate<=0)S.T=0;}
      else if(S.T>=P.STILL){if(h>-H.AT&&!(T.sticks&&T.sticks.swinging)){S.T=P.STILL;tell();begin();return;}S.T=P.STILL-.05;}
    }
    tell();if(S.T!==null)body.place();step0(dt,held,bites);
  };

  // FRAME: one has left it for good: he lets the hand sink again, as he raised it, and walks on. Called each step until it says true: then this part may go.
  function leaves(dt){if(S.T===null)return true;S.clock+=dt;S.T=min(S.T,H.TOPS)-dt;if(S.T>P.STILL&&!B.wait){handEye.drive(S.T,S.clock,body.now(),{moon:1,dark:0});stops();tell();return false;}S.T=handPose.S.T=null;S.how='hangs';B.want=true;gauge(true);return true;}
  // ---------- camps ----------
  // (No lamp and no fire on this hand: a camp is only a place.)
  const wallNow=()=>walls[stage()],ALL=[[0,0],...top.camps.map((c,i)=>[1,i])];
  function camp0(i,tells=true){
    const q=wallNow(),c=R.camp(q,i),id=q.id+i,fresh=!S.met.has(id);S.camp=i;Object.assign(o?o.start:level.PLACES[J.step],{part:c.part,at:c.at,yaw:c.yaw,pitch:c.pitch},o?{wall:q}:{});S.met.add(id);
    if(tells&&fresh&&(i||stage())){const n=q.camps[i].name;word.textContent=n[0].toUpperCase()+n.slice(1)+': from here you go on';S.said=3;say('climbTick');}
  }
  function camps(dt){
    S.said=max(0,S.said-dt);word.classList.toggle('on',S.said>0);if(S.card&&(S.shown+=dt)>10)card(false);
    const q=wallNow();if(wait()||S.how==='turns'||B.here!==body.part(q.part)||!(p.ground||C.footed))return;const [a,h]=journeyRock.at(q).uv(p.x+B.at.x,p.y+B.at.y,p.z+B.at.z),i=R.near(q,a,h);
    const ends=stage()&&i===top.camps.length-1&&!S.done;if(i<0||i===S.camp&&!(o&&ends)/* (put there by a key) */||q.camps[i].v<q.camps[S.camp].v-R.NEXT)return;camp0(i);if(o)o.saved(index(),V);if(ends){S.done=true;S.shown=0;S.said=0;if(o)o.finish(V);else card(true);}
  }

  // FRAME: as the whole level counts them: 0 .. 3.
  const index=()=>stage()?1+S.camp:0,V={get camp(){return index();},get done(){return S.done;},set done(v){S.done=v;},met:S.met,hand:S};
  // ---------- shot at ----------
  // The bullet rings on him as on iron, and he feels it: he roars, short, his light draws together; the third within CALM s: he roars out and shakes one off.
  let fired=C.gun.shots;const ray=new THREE.Ray(),dir=new V3(),turnE=new THREE.Euler(0,0,0,'YXZ'),hit={};
  // How far away the bullet meets him (m), or -1: the rock near one; else his head, his chest (HEAD, BODY: so near to the way there).
  function struck(){
    const HEAD=.86,BODY=.94;dir.set(0,0,-1).applyEuler(turnE.set(p.pitch,p.yaw,0));ray.origin.set(p.x,p.y+(p.eye||1.68),p.z);ray.direction.copy(dir);level.rayHit(ray,hit);if(hit.dist<84)return hit.dist;
    inv.copy(body.frame()).invert();const A=body.now().at,to=(n,up)=>{const a=A[n];v.set(a[0]*10,a[1]*10+up,a[2]*10).applyMatrix4(inv).sub(ray.origin);const l=v.length();return [v.divideScalar(l).dot(dir),l];},[a,l]=to('head',430),[b,m]=to('chest',300);return a>HEAD?max(50,l-550):b>BODY?max(50,m-600):-1;
  }
  function shotAt(d){
    const far=min(.7,d/900),n=H.shots(S.shots,S.clock),v=max(.35,1-d/1400);
    if(!(typeof revolverEar!=='undefined'&&revolverEar.play('iron',{n:n%3,v,wait:.02+far})))say('climbBounce');
    S.told=n;S.angry=1;S.mark=.22+far;
  }
  // (His voice, some tenths of a second after the ring.)
  function roars(){
    const many=S.told>=H.MANY;say('giant',many?'rise':'creak',many?1.6:1.15,0);level.moves.on('jolt',{});if(T.fx)for(const h of C.hands)if(h.st==='stuck')T.fx.dust(h.at,h.n,4);
    if(!many||wait())return;say('giant','land',1);say('giant','sink',1.2);S.shots.length=0;S.thrown++;const n=C.n||out(),f=H.FLINGS,q={x:n.x*f[0],y:f[1],z:n.z*f[0]};
    if(climb.active)climb.fling(q);else Object.assign(p,{vx:q.x,vy:q.y,vz:q.z,ground:false,grace:0,fling:true,ropeFling:true,skid:false,sliding:false});camp0(0,false);
  }
  // Which way is out of the rock, where one is (level).
  function out(){const g=level.normal(p.x,p.y+1,p.z,.4),l=hypot(g[0],g[2]);if(l>.2)return {x:g[0]/l,z:g[2]/l};const q=wallNow();return {x:q.n[0],z:q.n[1]};}

  // ---------- his light ----------
  // It rests on you, and comes after you, softly: he follows you. Where you rest it goes a little ahead (AHEAD: after so many s, so far at most, m), to the next ledge, and waits there; you never lose it. It never blinks (the owner's wish). WIDE: half as wide as the spot is (m).
  const AHEAD=[2.2,6.5],WIDE=13,goal=new V3(),place=new V3(),me=new THREE.Scene(),dark=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
  function follows(dt){
    // (All of it in the metres of his hand: so it goes along with the hand.)
    v.set(p.x,p.y+1.2,p.z).applyMatrix4(body.frame()).applyMatrix4(inv.copy(body.stand(HAND)).invert());
    const still=S.last.distanceTo(v)<dt*.35;S.last.copy(v);S.rests=still?S.rests+dt:max(0,S.rests-dt*3);const go=S.how==='raised'?min(1,max(0,S.rests-AHEAD[0])/1.6):0;S.ahead+=(go-S.ahead)*(1-exp(-dt*1.1));
    goal.copy(v);if(S.how==='raised'&&S.ahead>.003){const c=KU.uv(...KU.toUp(v.x,v.y,v.z));let best=S.to,m=1e9;if(!best||S.ahead<.1||best[1]<c[1]){for(const {u,v:b} of top.ledges){const up=b-c[1]+1.2;if(up<1.6||up>14)continue;const d=hypot((u-c[0])*1.2,up);if(d<m){m=d;best=[u,b+1];}}S.to=best;}
      if(best){const a=best[0]-c[0],b=best[1]-c[1],l=hypot(a,b)||1,s=min(1,AHEAD[1]/l)*S.ahead;goal.set(...KU.toHand(...KU.xyz(c[0]+a*s,c[1]+b*s,c[2])));}}
    // (A soft spring: no jerk, nothing beyond it.)
    if(!S.goal){S.goal=goal.clone();S.v.set(0,0,0);}else{const o=3.1,h=min(.05,dt);w.copy(goal).sub(S.goal).multiplyScalar(o*o).addScaledVector(S.v,-2*o);S.v.addScaledVector(w,h);S.goal.addScaledVector(S.v,h);}
    S.angry=max(0,S.angry-dt/3.2);
  }
  // What stands in his light near one: the fine rock, and oneself: legs, body, head, arms, the picks.
  const limb=(r,n=8)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.85,1,n),dark);me.add(m);return m;},ball=r=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),dark);me.add(m);return m;},a0=new V3(),b0=new V3(),d0=new V3(),UPW=new V3(0,1,0);
  const lay=(m,a,b)=>{d0.copy(b).sub(a);const l=d0.length()||1e-3;m.position.copy(a).addScaledVector(d0,.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(UPW,d0.divideScalar(l));},parts={body:limb(.17),pack:ball(.21),head:ball(.13),neck:limb(.07),yoke:limb(.085),legs:[limb(.085),limb(.085)],arms:[limb(.05),limb(.05)],fore:[limb(.043),limb(.043)],picks:[limb(.017,5),limb(.017,5)],heads:[limb(.03,5),limb(.03,5)]};
  // eye: where one's eyes are, hands: [at or null, ..], out: which way is out of the rock (level), feet: where the feet are.
  function shape({eye,hands,out,feet}){
    const side=a0.set(out.z,0,-out.x),hip=new V3(eye.x,eye.y-.78,eye.z).addScaledVector(out,.02),neck=new V3(eye.x,eye.y-.20,eye.z).addScaledVector(out,.06);parts.head.position.set(eye.x,eye.y+.03,eye.z).addScaledVector(out,.05);parts.head.scale.set(1,1.2,1);lay(parts.body,hip,neck);lay(parts.neck,neck,parts.head.position);
    lay(parts.yoke,new V3(neck.x,neck.y-.06,neck.z).addScaledVector(side,-.2),new V3(neck.x,neck.y-.06,neck.z).addScaledVector(side,.2));parts.pack.position.copy(neck).lerp(hip,.35).addScaledVector(out,.17);parts.pack.scale.set(1,1.35,1);
    for(const i of [0,1]){const s=i?-1:1,sh=neck.clone().addScaledVector(side,.19*s).add(b0.set(0,-.08,0)),h=hands[i]?hands[i].clone().addScaledVector(out,.12).add(b0.set(0,-.30,0)):sh.clone().addScaledVector(side,.10*s).addScaledVector(out,-.32).add(b0.set(0,-.22,0)),el=sh.clone().lerp(h,.5).addScaledVector(side,.13*s).add(b0.set(0,-.10,0)),tip=hands[i]?hands[i].clone():h.clone().addScaledVector(out,-.12).add(b0.set(0,.30,0)),top=h.clone().add(b0.set(0,.34,0));
      lay(parts.arms[i],sh,el);lay(parts.fore[i],el,h);lay(parts.picks[i],h,top);lay(parts.heads[i],top.clone().addScaledVector(out,.08),tip);lay(parts.legs[i],hip.clone().addScaledVector(side,.09*s),feet.clone().addScaledVector(side,.13*s));}
  }
  const eyes=new V3(),feet=new V3(),outW=new V3(),HANDS=[new V3(),new V3()],here=new M4();
  // Told anew for each picture.
  function shines(){
    if(!S.goal||S.T===null)follows(0);const q=body.now(),moon=S.T===null?1:1-P.smooth((S.T-14.5)/1.4);/* (from where the hand lies level his eye is the only light) */
    // (He turns his face after you, a little.)
    handPose.S.look=S.T===null?null:S.goal.toArray().map(a=>a/10);place.copy(S.goal).applyMatrix4(body.stand(HAND));
    handEye.drive(S.T,S.clock,q,{goal:place.toArray().map(a=>a/10),shut:0,wide:WIDE*(1-.42*P.smooth(S.angry)),moon});
    const n=C.n||out();eyes.set(p.x,p.y+(p.eye||1.68),p.z);feet.set(p.x,p.y+.05,p.z);shape({eye:eyes,hands:C.hands.map((h,i)=>h.st==='stuck'?HANDS[i].copy(h.at):null),out:outW.set(n.x,0,n.z),feet});
    place.applyMatrix4(inv.copy(body.frame()).invert());handEye.S.shade={scene:[level.world.cubes.shades,me],here:here.makeTranslation(0,0,B.along).multiply(body.frame()),at:place,wide:15};
  }

  // ---------- heard and felt ----------
  // As he stands it is quiet; then his stone groans, small stones come loose; twice one line says that the hand turns.
  const LINES=['His hand turns over: up will be down','It rises again: grip the rock','It rises again behind you: turn round, grip the rock'],had=level.hints.indexOf(LINES[0]),own1=had<0?level.hints.length-5:had,part=level.part;if(had<0)level.hints.splice(own1,0,...LINES);
  level.part=q=>S.how!=='turns'?part(q):S.T<P.STILL+7?own1:S.T>P.STILL+P.LIFT*(P.FLOOR[1]-.02)&&!climb.active?own1+(faces()<0?2:1):part(q);
  // Does one look to where the fingers are, or back to his wrist?
  const faces=()=>{const m=rel.elements;return m[4]*sin(p.yaw)+m[6]*cos(p.yaw);};
  const CUES=[[P.STILL,'rise',1,1],[P.STILL+5.5,'creak',.5,-.6],[P.STILL+9.5,'creak',.45,.5],[P.STILL+P.LIFT*P.FLOOR[1]-.4,'rise',.85,-.3],[P.STILL+P.LIFT*.72,'creak',.55,.6],[P.LOOKS+1,'sink',.5,.8],[P.STILL+P.LIFT-.8,'land',.7,0]];let cue=-1;
  function hears(dt){
    if(S.mark>0&&(S.mark-=dt)<=0)roars();
    const t=S.T===null?-1:S.T;for(const [a,what,v,pan] of CUES)if(cue<a&&t>=a&&t<a+.5){say('giant',what,v,pan);if(what!=='creak')level.moves.on('jolt',{});}cue=t;
    if(S.how==='turns'&&T.fx&&(S.noise-=dt)<=0){S.noise=.10+random()*.3;const a=random()*2*PI,r=1.5+random()*4,x=p.x+cos(a)*r,z=p.z+sin(a)*r;ray.origin.set(x,p.y+3,z);ray.direction.set(0,-1,0);level.rayHit(ray,hit);if(hit.dist<9&&hit.dist>.1){const l=hypot(hit.nx,hit.nz)||1;T.fx.chips({x,y:p.y+3.05-hit.dist,z},{x:hit.nx/l,z:hit.nz/l},2,{speed:.7,size:.03+random()*.03,life:1.4,tint:[.42,.36,.29]});}}
  }

  // ---------- on the page ----------
  const css=document.createElement('style');css.textContent=`#vetCamp,#vetEnd{position:fixed;left:0;right:0;pointer-events:none;text-align:center;font:400 calc(var(--u,2px)*21)/calc(var(--u,2px)*24) Thin,Arial,sans-serif;color:#fff3e0;text-shadow:0 2px 6px #000,0 0 2px #000;opacity:0;transition:opacity .4s}#vetCamp{top:24%}
#vetEnd{top:16%;color:#f6ead6}#vetEnd b{display:block;font-weight:400;font-size:calc(var(--u,2px)*42);line-height:calc(var(--u,2px)*50);color:#fff3e0}#vetEnd span{display:inline-block;padding:calc(var(--u,2px)*6) calc(var(--u,2px)*16);background:#0b0705b8}#vetEnd.on,#vetCamp.on{opacity:1}body.handStands #giantGauge{opacity:0}`;document.head.appendChild(css);
  const div=id=>{const e=document.createElement('div');e.id=id;document.body.insertBefore(e,document.querySelector('main'));return e;},word=div('vetCamp'),last=div('vetEnd');
  const card=on=>{S.card=on;if(on)last.innerHTML=`<span><b>Part 6 is done</b>Time ${R.time(J.t)} · Falls ${J.falls}<br>- : from the start again</span>`;last.classList.toggle('on',on);};
  const nav=o?null:document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace('Next climb','Next camp').replace('The climb before','The camp before').replace('This climb again','Your last camp again');
  document.body.classList.add('level-journey');// (its letters)
  // To a camp: 0: where it begins; 1, 2, 3: those of the raised hand.
  const at=i=>{const [n,c]=ALL[max(0,min(ALL.length-1,i))];set(n);camp0(c,false);if(o)o.rock(false);return n;};
  function toCamp(i){if(J.to!==null)return;if(o){at(i);J.pass(J.step);return;}const was=J.step,n=at(i);J.step=was;J.pass(n);}
  function key(code){
    if(o){if(S.how==='turns'&&/^(Item:|KeyT|Minus)/.test(code))return 'eat';if(o.step(code,V))return 'eat';if(code==='Minus')return o.anew();}// FRAME (not in the middle of the turning)
    if(code==='Item:next'||code==='Item:before'){toCamp(index()+(code==='Item:next'?1:-1));return 'eat';}
    if(code==='Minus'){S.met.clear();S.done=false;card(false);toCamp(0);J.t=J.falls=0;return 'eat';}
    return T.key(code);
  }
  if(o){for(const i of o.lit)if(ALL[i])S.met.add(walls[ALL[i][0]].id+ALL[i][1]);S.done=!!o.done;at(o.camp||0);}else{const c=/[?&]camp=(\d)/.exec(location.search);J.go(at(c?+c[1]:0));}// (&camp=1: it begins before his face.)

  const mine=level.hand={S,KU,KH,shape,me,tell,toCamp,stand(t){S.T=t;tell();body.place();}};
  return Object.assign(Object.create(T),{hand:level.hand,toCamp,stand:at,leaves,veteran:o?V:S,key,
    // FRAME: left for good: his light goes out, he walks as ever.
    off(){if(handPose.S.T!==null){handPose.S.T=null;B.want=true;}handPose.S.look=null;gauge(true);Object.assign(handEye.S,{k:0,moon:1,sky:1,near:1,glow:1,back:0,moonTo:0,wide:14,power:1,air:1,upper:.3,lower:.05,heart:null,iris:1,aim:null,gaze:null,shade:null});if(level.hand===mine)level.hand=null;},
    update(dt){T.update(dt);const n=C.gun.shots;if(n!==fired){if(n>fired&&!wait()){const d=struck();if(d>=0)shotAt(d);}fired=n;}hears(dt);camps(dt);if(S.T!==null)follows(dt);},
    view(camera){T.view(camera);shines();}});
}
// FRAME: his hand as one part of the whole level (veteran-frame-play.js): dressed before he is built, its own play. (Not enumerable: the walls are numbers for the workers.)
if(typeof veteranHandWalls!=='undefined')Object.defineProperties(veteranHandWalls[0],{early:{value:level=>{handDress();handBuild(level);}},play:{value:(T,scene,p,fight,level,o)=>handPlay(T,scene,p,fight,level,o)}});
if(typeof module!=='undefined')module.exports={handTurn};
