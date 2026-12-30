'use strict';
// THE BAG (where level.rules is true: the tutorial): it holds two things: revolver, rifle, turret. Rope sticks and bombs count for nothing: they
// hang on your belt. Each lies somewhere until you take it with E; a full bag then leaves the old one where you stand, with what is left
// in it, to be taken back, and the new one gets its place: keys 2 and 3 are the two places, nothing moves from one to the other. (A turret that stands somewhere, turret.js, keeps its place in the bag.) Pickaxes, crystals and the bubble are
// no things of the bag. What is in it is shown by hud.js.
// bagRules: what you have, what lies where, what E takes (pure, Node-tested); bagPlay: the things as you see them, the word, the keys.
const bagRules=(()=>{
  const {hypot,abs,max,sin,cos}=Math;
  // ROOM: things in the bag; LOOSE: those that need no place in it. E takes what lies within REACH (m, along the ground), HIGH (m, up or down) and LOOK (cosine) off the
  // middle of the view.
  const ROOM=2,LOOSE=['rope','bomb'],REACH=1.8,HIGH=1.6,LOOK=.8,MID=.45,counts=id=>!LOOSE.includes(id);
  const NAMES={gun:'revolver',rope:'rope sticks',bomb:'bombs',rifle:'rifle',turret:'turret'};
  // What you start each part with, when it is played from there (journeyRules.PARTS).
  const START=[['gun'],['gun'],['gun','rope'],['gun','rope','bomb'],['rifle','turret','rope','bomb']];
  // Where the others lie at first, by part. kept: in the crate, on the rack: drawn by those. The turret stands on the bench under the rack.
  function homes(){
    const J=journeyRules,K=J.CRATE,Z=J.size(),Q=J.SAFE,S=sizedSafe(Z);
    return [{id:'rope',part:1,x:1.2,y:30,z:-18.85,yaw:.5},{id:'bomb',part:2,x:K.x,y:K.y+K.h-.1,z:K.z,yaw:0,kept:true},
      {id:'rifle',part:3,x:Q.x+Z.RACK.x+.5,y:Q.y-S.CH+Z.RACK.y,z:Q.z+S.W+Z.RACK.slots[0],yaw:0,kept:true},
      {id:'turret',part:3,x:Q.x+Z.RACK.x+.34,y:Q.y+Z.RACK.bench,z:Q.z+S.W+Z.RACK.slots[0]+.74,yaw:-Math.PI/2}];
  }
  // back: it is yours and stands there.
  const asks=(id,out,back=false)=>`<kbd>E</kbd> `+(back?'take it back':NAMES[id]+(out?`, leave the ${NAMES[out]}`:''));
  // Whether key code does something with what you have (has(id)). wall: you hang on it, armed: the rifle is in your hands. ('Item:id': 2 or 3, with the
  // thing at that place; 'Item:': there is none: game.js.)
  const serves=(code,has,{wall=false,armed=false})=>code==='KeyX'?has('rope'):code==='KeyB'?has('bomb'):code==='KeyF'?has('gun')||armed:code.startsWith('Item:')?has(code.slice(5))&&!(wall&&code==='Item:rifle'):true;
  // Every thing's own state (of), what of it goes along with it (full: as new, none: while it is not yours), and how it leaves the hands.
  // (give, drop: its own way in and out; away: it stands somewhere outside.)
  const pockets=({climb,sticks,bombs})=>({
    gun:{of:()=>climb.state.gun,full:()=>({ammo:climbRules.mag(climb.state.gun),load:0}),none:{},stow(){climb.holster();}},
    rope:{of:()=>sticks.state,full:()=>({left:stickRules.STOCK}),none:{left:0},stow(){sticks.drop();}},
    bomb:{of:()=>bombs.state,full:()=>({left:journeyRules.BOMBS}),none:{left:0},stow(){if(bombs.state.hand>=0)bombs.key();}}});
  // T(): turret.js's.
  const turretPocket=T=>({of:()=>T().state,full:()=>({shots:T().state.cap}),none:{},stow(){},give:q=>T().give(q),drop(){if(T().state.mode!=='none')T().drop();},away:()=>!['none','bag','hand'].includes(T().state.mode)});

  // The bag of a walk through the parts first to last. S.has: [id], longest first, S.at: [id or null] at each place, S.lying: [{id, x, y, z, yaw, home: never taken, left: what is in
  // it (none: as new)}]. join(pockets): before anything is taken.
  function bag(first=0,last=4){
    const S={has:[],at:[],lying:[]};let P={};const away=id=>!!P[id]&&!!P[id].away&&P[id].away();
    const has=id=>S.has.includes(id),lies=id=>S.lying.find(t=>t.id===id)||null;
    const left=id=>{const q={},o=P[id].of();for(const k in P[id].full())q[k]=o[k];return q;};
    const fill=(id,q)=>P[id].give?P[id].give(q||P[id].full()):Object.assign(P[id].of(),q||P[id].full()),none=id=>P[id].drop?P[id].drop():Object.assign(P[id].of(),P[id].none);
    function out(id){P[id].stow();const q=left(id);none(id);return q;}
    // Which one makes room for thing id, or null: the one you have had longest; not one that stands outside.
    const full=id=>counts(id)&&S.has.filter(counts).length>=ROOM,leaves=id=>full(id)&&S.has.find(q=>counts(q)&&!away(q))||null;
    // Puts thing id in the bag; the one that has to make room lies at {x,y,z,yaw} now: its id, or null. undefined: it does not lie anywhere, or nothing can make room.
    function take(id,at){
      const t=lies(id),old=leaves(id);if(!t||full(id)&&!old)return undefined;
      if(old){S.has.splice(S.has.indexOf(old),1);S.lying.push({x:at.x,y:at.y,z:at.z,yaw:at.yaw||0,id:old,left:out(old)});}
      if(counts(id))S.at[S.at.indexOf(old)]=id;S.lying.splice(S.lying.indexOf(t),1);S.has.push(id);fill(id,t.left);return old;
    }
    // What E would take: of the things in reach the one nearest to the middle of the view. p: the body, with yaw, pitch and eye;
    // back: {x, y, z}: what stands there and could be taken back (its middle MID m over the ground), or null.
    function near(p,back=null){
      const c=cos(p.pitch),d=[-sin(p.yaw)*c,sin(p.pitch),-cos(p.yaw)*c],aim=(t,up)=>{const x=t.x-p.x,y=t.y+up-p.y-(p.eye||1.68),z=t.z-p.z;return (x*d[0]+y*d[1]+z*d[2])/(hypot(x,y,z)||1);};
      let b=back,most=back?max(LOOK,aim(back,MID)):LOOK;
      for(const t of S.lying){if(hypot(t.x-p.x,t.z-p.z)>REACH||abs(t.y-p.y)>HIGH)continue;const k=aim(t,.1);if(k>most){most=k;b=t;}}
      return b;
    }
    // Nothing of what is not yours, whatever has been filled up meanwhile.
    function bare(){for(const id in P)if(!has(id))none(id);}
    // All as it is now, and as it was then: every thing is there once, in the bag or lying.
    const save=()=>({has:S.has.map(id=>[id,left(id)]),at:[...S.at],lying:S.lying.map(t=>({...t}))});
    function load(q){
      for(const id of S.has)out(id);
      S.has=q.has.map(h=>h[0]);S.at=q.at?[...q.at]:put(S.has);S.lying=q.lying.map(t=>({...t}));bare();for(const [id,l] of q.has)fill(id,l);
    }
    // The things of a bag at its places, in order.
    const put=has=>{const l=has.filter(counts);return Array.from({length:ROOM},(_,i)=>l[i]||null);};
    const start=()=>({has:START[first].map(id=>[id]),lying:homes().filter(t=>t.part>=first&&t.part<=last&&!START[first].includes(t.id)).map(t=>({...t,home:true}))});
    {const q=start();S.has=q.has.map(h=>h[0]);S.at=put(S.has);S.lying=q.lying;}
    return {S,has,lies,take,near,leaves,save,load,bare,home:id=>!!(lies(id)||{}).home,reset(){load(start());},join(q){P=q;},get pockets(){return P;}};
  }
  return {ROOM,LOOSE,counts,REACH,HIGH,LOOK,NAMES,START,homes,asks,serves,pockets,turretPocket,bag};
})();

// ---------- as you see it (browser only) ----------
// level.bag: the bag of this walk. o: {inner: the rooms under it (climb, sticks, pouch), shelter: the safe room's play, note(title, line),
// busy(): E is asked for something else}.
function bagPlay(scene,p,fight,level,{inner,shelter,note,busy}){
  const R=bagRules,B=level.bag,J=journeyRules,V=THREE.Vector3,W=fight.state,{climb,sticks,pouch}=inner,{hypot,abs,min,max,sin,cos,PI}=Math;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},safe=shelter.safe,gun=()=>game.rifle.state,T=()=>typeof game!=='undefined'&&game?game.turret:null;
  B.join({...R.pockets({climb,sticks,bombs:pouch}),
    rifle:{of:gun,full:()=>({ammo:gun().mag,load:0}),none:{},stow(){W.weapon=W.from='none';W.swap=0;W.held=false;shelter.hands.reset();}},turret:R.turretPocket(T)});
  // (In the bag it is always on the screen, in hand or not.)
  screenHud.item('rifle',()=>({n:gun().ammo,max:gun().mag,hand:W.weapon==='rifle',load:gun().load?1-gun().load/rifleRules.RELOAD:0}));
  screenHud.item('turret',()=>{const t=T(),q=t&&t.state;return q&&{n:Math.floor(q.shots+1e-6),max:q.cap,hand:q.mode==='hand',stands:B.pockets.turret.away(),fills:q.mode==='bag'};});

  // ---------- the things ----------
  const art={gun:new THREE.Group(),rope:new THREE.Group(),bomb:new THREE.Group(),rifle:new THREE.Group(),turret:new THREE.Group()},bits={rope:[],bomb:[]};
  {const m=turretArt.folded(),b=new THREE.Box3().setFromObject(m);m.position.y=-b.min.y;art.turret.add(m);}// (folded, as it is carried)
  // The revolver and the rifle on their sides, a little larger than in the hand; bombs in a heap; sticks side by side on a coil of rope.
  for(const [id,size] of [['gun',.4],['rifle',.95]]){const m=safe.model(id,size);m.rotation.z=PI/2;m.position.y=.035;art[id].add(m);}
  for(const [x,z] of [[0,-.17],[-.18,.03],[.17,.05],[-.02,.24],[.3,-.18]]){const a=bombArt();a.set(-1);a.group.position.set(x,bombRules.SIZE,z);a.group.rotation.set(x*3,z*20,.3);art.bomb.add(a.group);bits.bomb.push(a.group);}
  const coil=new THREE.ShaderMaterial({vertexShader:'varying vec3 n,q;void main(){n=normalMatrix*normal;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 n,q;void main(){float l=max(0.,dot(normalize(n),normalize(vec3(-.4,.8,.45)))),w=step(.35,fract(atan(q.z,q.x)*9.+q.y*30.));gl_FragColor=vec4(vec3(.71,.55,.32)*(.45+.7*l)*(.72+.28*w),1.);}'});
  for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(.17-.012*(i%2),.021,6,22).rotateX(PI/2),coil);m.position.set(.012*(i%2),.02+.034*i,.01*(i%3));art.rope.add(m);}
  for(const [x,y,a] of [[-.055,.17,.05],[.045,.17,-.08],[-.005,.205,.02]]){const s=stickArt();s.rotation.set(-PI/2,0,a);s.position.set(x,y,.45);art.rope.add(s);bits.rope.push(s);}
  // A faint warm light round each, so that it is found.
  const light={value:1},glow=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{k:light},
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.003*gl_Position.w;}',
    fragmentShader:'varying vec2 u;uniform float k;void main(){float d=max(0.,1.-length(u));gl_FragColor=vec4(vec3(1.,.62,.22)*d*d*k,1.);}'});
  const disc=new THREE.PlaneGeometry(1,1),halos={};
  for(const id in art){const g=art[id],a=new THREE.Mesh(disc,glow),b=new THREE.Mesh(disc,glow);a.rotation.x=-PI/2;a.scale.setScalar(1.9);b.scale.setScalar(1.2);halos[id]=[a,b];scene.add(g,a,b);g.traverse(m=>{m.frustumCulled=false;});}

  // ---------- where you stand ----------
  let stood=null;
  function place(){
    const q=stood||p;
    for(const r of [0,.3,.6])for(let i=0;i<(r?8:1);i++){const x=q.x+r*sin(i*PI/4),z=q.z+r*cos(i*PI/4),y=level.floorAt(x,z,q.y+.3);if(y>-99&&abs(y-q.y)<.3)return {x,y,z,yaw:p.yaw};}
    return {x:q.x,y:q.y,z:q.z,yaw:p.yaw};
  }
  // They lie on the ground, also when that is blown away under them.
  let look=0;
  function rest(dt){
    if((look-=dt)<=0){look=.1;for(const t of B.S.lying)if(!t.kept){const y=level.floorAt(t.x,t.z,t.y+.5);t.floor=y>-99&&abs(y-t.y)<6?y:t.y;}}
    for(const t of B.S.lying)if(!t.kept&&t.floor!==undefined)t.y=t.floor<t.y?max(t.floor,t.y-5*dt):t.floor;
  }

  // ---------- taking ----------
  // The rack is empty while the rifle is elsewhere; its keys are there only while it is yours, and then it comes to hand (hand: false: not now).
  function sync(hand=true){
    const t=B.lies('rifle'),mine=B.has('rifle'),keys=game.WEAPONS,off=safe.state.taken.includes('rifle');
    if(t&&t.home&&off)safe.deal(['rifle']);else if((mine||t&&!t.home)&&!off){safe.take('rifle');safe.state.msg='';safe.state.msgT=0;}
    const j=keys.indexOf('rifle');if(mine&&j<0)keys.push('rifle');else if(!mine&&j>=0)keys.splice(j,1);
    if(mine&&hand)fight.select('rifle');
  }
  // The first time: how many, and the key.
  const FIRST={rope:['Three rope sticks','<kbd>X</kbd> takes one in hand'],bomb:['Five bombs','<kbd>B</kbd> takes one in hand']};
  function give(id){
    const t=B.lies(id);if(!t)return;
    const old=B.take(id,place());if(old===undefined)return;sync(id==='rifle');if(old)say('lootLand');
    if(id==='rope')say('stickTake');else if(id!=='rifle'||!t.home)say('bombTake');
    if(t.home&&id==='bomb')say('sackDrop');if(t.home&&FIRST[id])note(...FIRST[id]);
  }
  // q: what save gave, none: as at the very start. A bomb that is lit is gone.
  function load(q){pouch.reset();sticks.drop();if(holding())T().key();if(q)B.load(q);else B.reset();sync();}
  // (level.health: health.js: the dead take nothing.)
  // (stands: the turret, where it could be taken back.)
  const stands={id:'turret',back:true,x:0,y:0,z:0},back=()=>{const t=T();if(!t||!B.has('turret')||!t.near())return null;const {x,y,z}=t.state;return Object.assign(stands,{x,y,z});};
  const now=()=>p.ground&&!climb.active&&!pouch.state.lit&&!(level.health&&level.health.dead)&&!busy()?B.near(p,back()):null;
  // True: the key was the bag's.
  function key(code){
    if(code==='KeyE'){const t=now();if(t&&t.back)T().take();else if(t)give(t.id);return !!t;}
    if(!R.serves(code,B.has,{wall:climb.active,armed:W.weapon==='rifle'})){say('click');return true;}
    if(code==='Item:turret'){hold();return true;}
    return false;
  }

  // ---------- the turret in your hands (turret.js: its key, then a click puts it down; it puts away and brings back what was there before) ----------
  const holding=()=>{const t=T();return !!t&&t.state.mode==='hand';};
  function hold(){const t=T();if(holding()||t.state.mode==='bag'&&t.state.shots>=1&&p.ground)t.key();else say('click');}
  // True: the button was the turret's. (The left one, down: game.js gives it to it first.)
  const mouse=()=>holding();
  // The turret back in the bag from wherever it stands.
  function gather(){const P=B.pockets.turret;if(B.has('turret')&&P.away())P.give({shots:P.of().shots});}

  // ---------- the word ----------
  const css=document.createElement('style');
  css.textContent=`#bagPrompt{position:fixed;left:round(50vw,1px);bottom:round(max(24vh,var(--bars) + var(--u)*35),1px);width:max-content;transform:translateX(round(-50%,1px));padding:calc(var(--u)*8) 0;background:#0b0705d8;pointer-events:none;font:400 calc(var(--u)*14)/calc(var(--u)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6}
#bagPrompt kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u)*13);min-width:0;margin:0 calc(var(--u)*2);padding:var(--u) calc(var(--u)*3) 0 calc(var(--u)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u)*12);box-shadow:0 calc(var(--u)*-1) #b98a5e,calc(var(--u)*-1) 0 #b98a5e,var(--u) 0 #b98a5e,0 var(--u) #b98a5e}
#bagPrompt:before,#bagPrompt:after{content:'';position:absolute;top:0;bottom:0;right:100%;width:calc(var(--u)*64);background:url(assets/thin-left.png) 0 0/calc(var(--u)*64) calc(var(--u)*8) repeat-y;image-rendering:pixelated}
#bagPrompt:after{right:auto;left:100%;background-image:url(assets/thin-right.png)}
body:not(.play) #bagPrompt,.reading #bagPrompt,#bagPrompt:empty{display:none}`;
  document.head.appendChild(css);
  const el=document.createElement('div');el.id='bagPrompt';document.body.insertBefore(el,document.getElementById('showcase')||document.querySelector('main'));
  let said='';const tell=s=>{if(s!==said)el.innerHTML=said=s;};

  // ---------- step, view ----------
  const have=()=>{for(const id in R.NAMES)screenHud.have(id,B.has(id));};have();
  function step(dt){
    if(p.ground&&!climb.active&&!p.onBubble)stood={x:p.x,y:p.y,z:p.z};
    rest(dt);B.bare();if(holding()&&level.health&&level.health.dead)T().key();
    // (The turret brings back the rifle it took the place of, also one you have left meanwhile.)
    if(W.weapon==='rifle'&&!B.has('rifle')){W.weapon=W.from='none';W.swap=0;}
    sticks.state.off=!B.has('rope');have();
    const t=now();tell(t&&!(shelter.phase!=='quiet'&&safe.state.msg)?R.asks(t.id,t.back?null:B.leaves(t.id),t.back):'');
  }
  function view(camera,clock){
    light.value=(.34+.1*sin(clock*2.6))*(p.z<J.SAFE.z?.3:1);const here=J.partAt(p);// (fainter in the white room)
    for(const id in art){
      const t=B.lies(id),on=!!t&&hypot(t.x-p.x,t.z-p.z)<26&&abs(J.partAt(t)-here)<2,[a,b]=halos[id];
      art[id].visible=on&&!t.kept;a.visible=on&&!t.kept;b.visible=on;if(!on)continue;
      art[id].position.set(t.x,t.y,t.z);art[id].rotation.y=t.yaw;a.position.set(t.x,t.y+.02,t.z);b.position.set(t.x,t.y+(id==='turret'?.35:.12),t.z);b.quaternion.copy(camera.quaternion);
      const n=bits[id]&&(t.left?max(1,t.left.left):bits[id].length);if(n)bits[id].forEach((m,i)=>{m.visible=i<n;});
    }
  }
  return {rules:R,give,load,sync,key,mouse,gather,step,view,place,art,get holding(){return holding();},get near(){return now();},get said(){return said;}};
}
