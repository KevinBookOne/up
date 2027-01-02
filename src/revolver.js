'use strict';
// THE REVOLVER IN YOUR HAND, where a level has `revolver` (all that is on the giant; browser only). Its rules: climb.js (REVOLVER); its form: revolver-look.js; how it moves: revolver-play.js by the numbers of revolver-moves.js; its sounds: revolver-sound.js.
// Its sounds take a quarter of a second each to work out: a worker does it, once the page has loaded. As long as one is not there (or the file is not) today's handgun is heard.
// revolverSound (revolver-sound.js): make() -> {shot(place, i): one of KINDS, hand(what, place, n)}: each [left, right] at 48,000. HAND: what the hands do, and how many kinds of each.
const revolverEar=(()=>{
  // SHOT3. THE SHOT, one number: 3: a real .44 Magnum (the owner, 2 January 2027) taken apart and built anew: crack and body near, heavy and dense, the echo from the trees a piece of its own (assets/revolver-shot.js: whose it is); 1: the same .44 as it was recorded, four shots with their echo (assets/revolver-shot-recorded.js, fetched only then); 2: as 1, its echo gone softly right after the bang (END: from .. to, s); 0: the computed one before it (4c).
  // LOUDER, HIGHER: no two alike: up to so many dB louder or softer, so much higher or lower.
  const SHOT=3,END=[.14,.45],LOUDER=1,HIGHER=.02,real=()=>SHOT&&typeof OfflineAudioContext!=='undefined';
  const file=()=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='assets/revolver-shot-recorded.js';s.onload=ok;s.onerror=()=>no('its file is not there');document.head.append(s);});
  const unpack=(l,k)=>Promise.all(l.map(async t=>(await new OfflineAudioContext(1,1,48000).decodeAudioData(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer)).getChannelData(0).map(v=>v*k)));
  // They are unpacked by the browser, at once; whatever goes wrong: the computed one.
  async function shots(){
    if(SHOT===3){
      const q=revolverShot,[f,e]=await Promise.all([unpack(q.front,q.gain[0]),unpack(q.echo,q.gain[1])]),n=e.length,w=q.wide,k=1/Math.sqrt(1+w*w);
      // (Wide: on each side a little of another shot's echo.)
      const side=(i,d)=>e[i].map((v,j)=>k*(v+w*e[(i+d)%n][j]));f.forEach((x,i)=>keep(['shot',i],[x,x]));e.forEach((x,i)=>keep(['echo',i],w?[side(i,1),side(i,2)]:[x,x]));echoes=n;after=q.after;return f.length;
    }
    await file();const l=await unpack(revolverShotRecorded.flac,revolverShotRecorded.gain);l.forEach((x,i)=>keep(['shot',i],(x=>[x,x])(SHOT===2?cut(x):x)));return l.length;
  }
  const cut=x=>{const [a,b]=END.map(s=>s*48000|0);return x.slice(0,b).map((v,i)=>i<a?v:v*Math.cos(Math.PI/2*(i-a)/(b-a))**2);};
  let kinds=0,echoes=0,after=0,lastEcho=-1;// (how many shots there are, how many echoes; the echo begins so many s after its shot)
  const roll=()=>(dice=Math.imul(dice,1664525)+1013904223>>>0)>>>8,other=(was,k)=>was<0?roll()%k:(was+1+roll()%(k-1))%k;// (never the same twice in a row)
  const HAND={cock:[0,1,2],down:[0],dry:[0],latch:[0],out:[0],gate:[0],rod:[0],shells:[1,2,3,4,5],bullet:[0,1,2,3,4],shut:[0],spin:[0],draw:[0],away:[0],iron:[0,1,2]},PLACE='open',WAIT=1200,made=new Map();let last=-1,dice=77;
  const jobs=()=>typeof revolverSound==='undefined'?[]:[...Array.from({length:kinds?0:revolverSound.KINDS},(_,i)=>['shot',i])/* (SHOT2: the real ones are there already) */,...Object.keys(HAND).filter(w=>typeof revolverPieces==='undefined'||!revolverPieces.there()||!/^(latch|out|gate|rod|shells|bullet|shut|spin)$/.test(w))/* (REALRELOAD: recorded, if they are there) */.flatMap(w=>HAND[w].map(n=>[w,n]))],one=(q,[w,n])=>w==='shot'?q.shot(PLACE,n):q.hand(w,PLACE,n),keep=([w,n],x)=>made.set(w+n,x);
  // (Without workers: here, one after another with rests between.)
  function here(l){const q=revolverSound.make();(function next(){const j=l.shift();if(!j)return;keep(j,one(q,j));setTimeout(next,250);})();}
  function begin(){
    const l=jobs();if(begin.on||!l.length)return;begin.on=true;
    try{
      const src=`const shotParts=${shotParts};const revolverSound=(${revolverSound.source})();const q=revolverSound.make(),PLACE='${PLACE}',one=${one};for(const j of ${JSON.stringify(l)}){const x=one(q,j);postMessage([j,x],[...new Set(x.map(a=>a.buffer))]);}close();`;
      const w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));w.onmessage=e=>keep(...e.data);w.onerror=()=>{w.terminate();here(l.filter(([a,n])=>!made.has(a+n)));};
    }catch{here(l);}
  }
  // what: 'shot', or one of HAND (n: which kind: revolver-sound.js); wait: s until then. False: it is not there yet; else a function that breaks it off.
  function play(what,{n=0,v=1,wait=0}={}){
    if(typeof audio==='undefined'||!audio.pair)return true;if(!made.size)return false;
    if(what==='shot')n=last=other(last,kinds||revolverSound.KINDS);
    const x=made.get(what+n);if(!x)return false;
    // SHOT3: a shot and the echo of another, each a little higher or lower.
    if(what==='shot'&&echoes){const r=()=>2*(roll()%4096)/4095-1,pitch=1+HIGHER*r(),k=v*10**(LOUDER*r()/20),l=[audio.pair(x,48000,{v:k,wait,pitch}),audio.pair(made.get('echo'+(lastEcho=other(lastEcho,echoes))),48000,{v:k,wait:wait+after/pitch,pitch:1+HIGHER*r()})];return ()=>l.forEach(f=>f&&f());}
    return audio.pair(x,48000,{v,wait})||true;
  }
  // SHOT2: first the real shots (at once), then the hands' (after WAIT).
  const ready=real()?shots().then(n=>{kinds=n;},e=>console.warn('the real shot: '+e)):Promise.resolve();
  return {begin:()=>ready.then(begin),play,made,jobs,WAIT,SHOT,ready};
})();

// The same door as climbGun's (climb.js): {root, step(S, i, dt, camera), cam, says}. arms: climbArms: the two pickaxes make way for it.
function climbRevolver(layer,arms){
  const {min,max,exp,sin,PI}=Math,RV=revolverPlay(layer),{M}=RV,camQ=new THREE.Quaternion(),LOW=[.31,-.4,-.44,-.75,.45,.12],BELT=[.36,-.70,-.30,-.95,.25,.35],CARRY=[.34,-.45,-.52,-.12,.7,.02];
  const go=(a,to,k)=>a.pose.forEach((s,j)=>{s.x+=(to[j]-s.x)*k;s.v=0;});
  // What the hands do is heard with the movement it belongs to: revolver-moves.js (sound) says at which second of it. LEAD: how far into its sound each thing happens (revolver-sound.js). What has not been heard yet when he breaks off is not heard at all.
  const ear=(w,o)=>revolverEar.play(w,o),LEAD={latch:.004,out:.060,gate:.038,rod:.012,shells:.012,shut:.035,spin:0,draw:.160,away:.168};let hammer=null,kind=0,clock=0,due=[];
  // REALRELOAD: the recordings (revolver-touch.js), as soon as they are there. A movement begins: each of its contacts at its moment; what is in another piece already is not heard by itself. A bullet's rim is heard ahead of the rules (toGo: s until they count it), so that what leads to it is heard, too; broken off, it is not heard at all.
  const real=()=>typeof revolverPieces!=='undefined'&&revolverPieces.there();let toGo=.5,struck=9e9;
  function touched(what,from,gate,fired){
    // (gate: how far the drum is out; struck: when the rod is, or was: once for each opening)
    const out=gate>.5;if(!out)struck=9e9;const done=struck<=clock+.001;
    const l=(RV.set.touch[what]||[]).filter(([t,w])=>t>=from&&!(gate>.02&&w==='latch'||gate>.97&&w==='out'||(done||out&&!fired)&&/^(rod|palm)$/.test(w)||!out&&/^(shut|heel|tick|catch)$/.test(w))).map(([t,w])=>[t-from,w]);
    if(what==='open'&&!out&&from>.094)l.push([0,'out']);// (in sight after all: the picture has it out at once)
    if(/^(open|load|down|wait)$/.test(what))l.push([toGo,RV.st.ch.filter(c=>c===1).length===4?'last':'bullet']);if(fired)for(const [t,w] of l)if(w==='rod'){l.push([t,'brass']);break;}
    const has=new Set(),first=w=>/^(bullet|last|shut|rod|out)$/.test(w)?0:1;for(const [t,w] of l.sort((a,b)=>first(a[1])-first(b[1]))){if(has.has(w))continue;const q=revolverPieces.play(w,{wait:t});if(q){q.has.forEach(n=>has.add(n));due.push([clock+t,q.stop]);if(w==='rod')struck=clock+t;}}
  }
  RV.told=(what,from)=>{
    for(const [t,stop] of due)if(t>clock+(!real()?0:/^(snap|pop)$/.test(what)?-.001:.001)&&typeof stop==='function')stop();due=[];if(real()&&!/^(draw|away)$/.test(what))return touched(what,from,RV.shown.s.gate||0,RV.st.ch.includes(2));const out=(RV.shown.s.gate||0)>.5,n=RV.st.ch.filter(c=>c===2).length;
    for(let [t,w] of RV.set.sound[what]||[]){if(t<from||(w==='latch'||w==='out'||w==='gate')&&out||(w==='shut'||w==='spin')&&!out)continue;if(w==='shells'&&!n)w='rod';due.push([clock+t-from,ear(w,{n:w==='shells'?n:0,wait:max(0,t-from-LEAD[w])})]);}};
  // (climb-room.js: what the rules say has happened. False: today's sound for it.)
  function says(e,g){
    if(!revolverEar.made.size)return false;
    if(e==='haul')return !!(hammer=ear('cock',{n:kind=(kind+1)%3}));
    // (Let go: the hammer that goes back is not heard to its end.)
    if(e==='ease'){if(typeof hammer==='function')hammer();return !!ear('down');}
    if(e==='shot'||e==='dry')return !!ear(e);if((e==='load'||e==='loaded')&&real())return true;if(e==='load'||e==='loaded')return !!ear('bullet',{n:min(4,max(0,g.ammo-1))});
    return e==='open'||e==='draw'||e==='holster';
  }
  if(typeof addEventListener==='function'){const begin=()=>setTimeout(()=>typeof revolverPieces!=='undefined'?revolverPieces.begin(revolverEar.begin):revolverEar.begin(),revolverEar.WAIT);if(document.readyState==='complete')begin();else addEventListener('load',begin,{once:true});}
  // side: the hand that had it last; hung: s since the other pickaxe went to the belt (-1: it is in the hand), back: s since it came again; warm: pictures in which it is drawn as nothing, so that the graphics card has it before he draws it.
  const fog=revolverFire.smoke(layer),CALM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches,mouth=new THREE.Vector3(),ahead=new THREE.Vector3(),spot=new THREE.Vector3(),out=new THREE.Vector3(),view=new THREE.Quaternion();let shots=0,eye=null;
  let last=1,hung=-1,back=9,warm=3;const V=THREE.Vector3,REST=new V(-.10,-1,-.06).normalize(),down=new V(),way=new V(),turn=new THREE.Quaternion(),end={at:REST.clone(),v:new V(),t:0};
  function step(S,i,dt,camera){
    clock+=dt;const g=S.gun;if(g.hand>=0)last=g.hand;const o=S.hands[1-last],own=arms.arms[last],other=arms.arms[1-last],moved=[i.dx,i.dy,i.landed];
    camera.updateMatrixWorld();camera.getWorldQuaternion(camQ);
    toGo=g.load>0?g.load:.5;RV.step({gun:g,camQ,shaking:S.warn||S.carry&&S.carry.drags?.5:0,need:o.st!=='free'||o.down||!i.ground},i,dt);
    // His own pickaxe is down before the gun is up, and comes when it has gone.
    if(RV.st.name==='draw'&&g.t<.1){go(own,[LOW[0],-.66,...LOW.slice(2)],1-exp(-dt*34));if(g.t>.075)own.root.visible=false;}
    if(RV.st.name==='away'&&S.hands[last].st==='free'){own.root.visible=false;own.pose.forEach((s,j)=>{s.x=LOW[j];s.v=0;});}
    // The other one: to his belt while he loads with both hands; back in the hand within .1 s (a hand that strikes or holds is climbArms' alone).
    if(RV.tucked){hung=max(0,hung)+dt;back=0;go(other,BELT,1-exp(-dt*17));other.root.visible=hung<.17;}
    else if(back<9){
      // (Never two left hands: the pickaxe waits, below, until the one at the drum has gone; if it has to grip, that one is gone at once.)
      if(RV.left.visible&&o.st==='free'){other.root.visible=false;other.pose[1].x=-.62;other.pose[1].v=0;}
      else{RV.left.visible=false;if(back===0){hung=-1;if(o.st!=='stuck'){other.pose[1].x=-.62;other.pose[1].v=0;}}back+=dt;if(back<.16&&o.st==='free')go(other,CARRY,1-exp(-dt*34));if(back>=.16)back=9;}}
    // The band's loose end hangs down, whichever way the gun is held, and stirs: with the hand's way, a shot, each step, a little by itself; never into the barrel or the drum.
    end.t+=dt;const n=max(1,Math.ceil(dt*120-1e-6)),h=dt/n,walk=i.ground?min(1,i.speed/4.65):0,m=last?1:-1;
    down.copy(M.mat.uniforms.upV.value).negate();down.x*=m;down.applyQuaternion(turn.copy(M.gun.quaternion).invert());
    down.x+=.05*sin(end.t*1.3)+.10*walk*sin(i.stride*2);down.z+=.04*sin(end.t*.9+1);end.v.x-=max(-.5,min(.5,moved[0]*m*.0024))*2.4;end.v.y+=max(-.5,min(.5,moved[1]*.0024))*2.4;if(RV.st.flash>.95)end.v.z+=5;
    for(let k=0;k<n;k++){end.v.addScaledVector(end.at,-170*h).addScaledVector(down,170*h).multiplyScalar(exp(-9*h));end.at.addScaledVector(end.v,h);}
    way.copy(end.at).normalize();way.x=min(way.x,-.06-.34*max(0,way.z)-.5*max(0,way.y));M.end.quaternion.setFromUnitVectors(REST,way.normalize());
    // A shot: the ring of smoke. (Who wants little motion: the view stays still.)
    eye=camera;fog.step(dt,camera);if(g.shots>shots&&g.hand>=0){const [x,y,z]=revolverLook.FIT.muzzle;M.gun.localToWorld(mouth.set(x,y,z));M.gun.localToWorld(ahead.set(x,y,z-1)).sub(mouth).normalize();fog.puff(mouth,ahead);}shots=g.shots;if(CALM)RV.cam.pitch=0;
    M.gone=false;if(warm>0){warm--;if(!RV.root.visible){RV.root.visible=RV.left.visible=M.gone=true;}}
  }
  const model={mesh:M.gun,muzzle:revolverLook.FIT.muzzle};
  // A bullet on rock: stone flies, dust stays in the air, a hole; on iron: it rings, no hole. fx: climbFx; n: which way the rock looks there. (Far away the pieces are larger, else one would not see them.)
  function strikes(fx,at,n,dist,iron){
    const k=max(1,dist/9),q=Math.sqrt(k);if(iron){revolverEar.play('iron',{n:Math.random()*3|0,wait:dist/340,v:1/(1+dist/25)});return;}
    if(eye){spot.copy(at);eye.worldToLocal(spot);out.set(n.x,n.y,n.z).applyQuaternion(eye.getWorldQuaternion(view).invert());fog.dust(spot,out,k);}
    if(!fx)return;fx.mark('chip',{at,n});fx.chips(at,n,20,{size:.038*k,speed:5.5*q,life:.8});fx.chips(at,n,9,{size:.075*k,speed:3.4*q,life:1});fx.dust(at,n,6,{speed:2.2*q});
  }
  return {root:RV.root,model,step,cam:RV.cam,says,strikes,jolt:CALM?.2:.8,fog,RV,get up(){return RV.root.visible&&!M.gone?1:0;}};
}
climbRevolver.there=()=>revolverLook.there();
