'use strict';
// HIS LAVA's test room (?level=lava; lava.js): a wall of his back, where his wound burns, at night. Three ways it can work, side by side, each with its sign: A: THE WAVE: cross when it has run through. B: NEW ROCK: it runs over an edge, cools, and one climbs it. C: HOT AIR: over a pool it throws you up. Endless; nobody is hurt; who falls stands again where he began.
// lavaRoom: its numbers; partRooms.lava, lava-wave, ..: the rock, made with the kit of his parts (parts/kit.js); lavaRoomLevel: the room; lavaNight: the night in the kit's shaders.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const lavaRoom={
  A:{u:-14,v:11.6,wide:2.8,thick:.32,long:20},B:{u:0,v:12.9,wide:1.35,above:3.7,long:9.6,again:16},C:{fixed:true,u:14,v:-.62,out:2.15,wide:3.4,high:4.8,jump:11.8}/* (from the pool: it lies .6 m under the floor) */,D:{u:31,v:11.8,wide:2.7,above:5,drop:7.4,level:.82,pool:5.8,over:6,z:1.5,x:31.5},
  SUN:[-.50,.62,.60],
  // Each of the four alone: from where to where of the wall (x), its floor, what stands out of it, where one rests, where no pick holds.
  ROOMS:{
    wave:{key:'A',x:[-24,-8.2],title:'THE WAVE',hint:'Wait until it is black. Then cross',ledges:[{x:-20.2,y:0,z:2.6,w:7.2,d:5.2,h:2.6},{x:-9.9,y:0,z:2.6,w:3.0,d:5.2,h:2.6}],rests:[{x:-19,y:0,z:3.4,yaw:-.45,pitch:.16},{x:-9.8,y:0,z:3.2,yaw:.5,pitch:.1}],smooth:[]},
    rock:{key:'B',x:[-8.2,8.2],title:'NEW ROCK',hint:'Black rock holds. Climb it',ledges:[{x:0,y:0,z:2.6,w:16.8,d:5.2,h:2.6},{x:3.5,y:10.3,z:.75,w:2.8,d:1.5,h:.9}],rests:[{x:-1.2,y:0,z:4.3,yaw:0,pitch:.3},{x:3.5,y:10.3,z:1,yaw:0}],
      // (Burnt to glass: no pick holds in it.)
      smooth:[{x0:-7.2,x1:-3.5,y0:1.6,y1:12},{x0:-3.1,x1:3.1,y0:1.6,y1:8.0}/* (not as high as its edge: there one must get a hold) */,{x0:3.5,x1:7.6,y0:1.6,y1:9.4}],holes:[{x0:-2.2,x1:2.2,y0:.8,y1:7.2,d:2.0}]/* (the hollow is deeper than this: it only says how deep the wall is drawn) */},
    air:{key:'C',x:[8.2,22.4],title:'HOT AIR',hint:'Jump into the hot air. Hold <kbd>Space</kbd>: higher',ledges:[{x:10.0,y:0,z:2.6,w:3.6,d:5.2,h:2.6},{x:19.2,y:0,z:2.6,w:6.0,d:5.2,h:2.6},{x:18.2,y:3.3,z:1.4,w:3.8,d:2.8,h:1},{x:19.0,y:10.4,z:1.3,w:3.8,d:2.6,h:1}/* (both before him who comes from the left, so that he sees them, and flies toward them; so deep that one who jumps in at a slant still comes down on them) */],rests:[{x:9.6,y:0,z:3.4,yaw:-1,pitch:0},{x:18.6,y:3.3,z:1,yaw:.9},{x:19,y:10.4,z:1,yaw:1.2}],smooth:[{x0:8.6,x1:20,y0:1.7,y1:9.6}]},
    fall:{key:'D',x:[22.4,42],title:'THE LAVA FALL',hint:'It never stops. Go behind it',ledges:[{x:25.0,y:0,z:2.6,w:5.8,d:5.2,h:2.6},{x:27.7,y:2.62,z:1.15,w:2.6,d:3.0,h:.8}/* (so deep: who hangs a moment before he leaps flies farther, and came down in front of it) */,{x:34.9,y:2.62,z:.5,w:2.8,d:1.7,h:.8}/* (so far into the hollow's mouth as the left one: with less one got caught there) */,{x:37.6,y:8.4,z:.9,w:3.4,d:1.8,h:1}],rests:[{x:24.6,y:0,z:3.6,yaw:-.7,pitch:.16},{x:27.5,y:2.62,z:.5,yaw:-1.2,pitch:0},{x:35.4,y:2.62,z:.5,yaw:-.3,pitch:.5},{x:37.6,y:8.4,z:1,yaw:.5}],smooth:[{x0:28.3,x1:41,y0:-2,y1:2.2}],holes:[{x0:29,x1:33,y0:3.2,y1:5.4,d:2.2}]}},
  // The basin of a pool: q: {u, out: its middle, v: how high the lava stands}.
  basin(x,y,z,d,q,wall){const {min,max,hypot,sin}=Math,X=x-q.u,Z=z-q.out,A=Math.atan2(X,Z),r=hypot(X,Z)*(1+.085*sin(3*A+1)+.055*sin(5*A+2.2)+.03*sin(11*A)),bowl=max(hypot(r,(y+.2)*1.55)-2.35,wall?-9:-z-1),rock=max(r-2.9,y+.28+.10*sin(x*3)+.08*sin(z*4+1),-3.4-y,-z-1);return rock<1.5?edgeRock.smin(d,max(rock,-bowl),.25):max(d,-bowl);}};
// What is cut into the wall: a groove where the wave runs; the hollow under B's edge; the basin of C; D's brink, the hollow behind it, its basin with a gap in front.
lavaRoom.cut=(x,y,z,d)=>{
  const {min,max,abs,hypot,sin,sqrt}=Math,Q=lavaRoom,ease=edgeRock.ease;
  if(x<-9){const u=x-Q.A.u-.25*sin(y*.8),k=1-ease(1.35,2.1,abs(u));if(k>0&&y<Q.A.v+.6)d+=.34*k*ease(Q.A.v+.5,Q.A.v-.6,y)*(z<1?1:0);return d;}
  if(x<8){
    if(y>7.6){const u=x-Q.B.u,k=1-ease(.7,1.3,abs(u));d+=.22*k*ease(Q.B.v+.4,Q.B.v-.4,y)*(z<1?1:0);}
    // The hollow: an arch, rough inside; its edge hangs over.
    const a=abs(x+.25*sin(y*.9)),top=9.1-.085*x*x-.35*max(0,-z)+.22*sin(x*2.3+1)+.10*sin(x*5.1),h=max(a-3.05-.16*sin(y*2.1+(x>0?2:0))-.08*sin(y*4.7),y-top,-z-2.25+.10*sin(x*2+y*1.3),.0-y+.02);if(h<1.2)d=edgeRock.smax(d,-h,.30);return d;}
  if(x<22){if(x<17.5&&y<2&&y>-5)d=Q.basin(x,y,z,d,Q.C);return d;}
  const u=x-Q.D.u;
  if(y>7.4){const k=1-ease(1.25,2.0,abs(u-.2*sin(y*.8)));d+=.26*k*ease(Q.D.v+.5,Q.D.v-.6,y)*(z<1?1:0);}
  // The brink: a nose of rock that stands out.
  if(y>4.5&&y<9.5&&abs(u)<4){const e=hypot(u/2.3,(y-7.15)/.85,(z+.15)/1.0),n=(e-1)*.8+.06*sin(u*5+y*3);if(n<1)d=edgeRock.smin(d,n,.35);}
  if(y>1.6&&y<8){const top=6.25-.06*u*u-.25*max(0,-z)+.16*sin(u*2.1+1)+.08*sin(u*5.3),h=max(abs(u+.2*sin(y*1.1))-3.25-.14*sin(y*2.3+(u>0?2:0)),y-top,-z-2.35+.10*sin(u*2+y*1.3),2.6+.04*sin(u*3)-y);if(h<1.2)d=edgeRock.smax(d,-h,.28);}
  if(y<2&&y>-5&&abs(u)<4.2){d=Q.basin(x,y,z,d,{u:Q.D.x,out:Q.D.z});const gap=max(abs(x-Q.D.x+.1*sin(z*3))-.66,-1.0-y+.06*sin(z*5),2.9-z);if(gap<1)d=edgeRock.smax(d,-gap,.12);}
  return d;
};
{const made=(l,o)=>{const all=k=>l.flatMap(r=>r[k]||[]);return {title:o.title,goal:o.hint,hint:o.hint,walks:false,...(l.some(r=>r.key==='C')?{deep:13}:{})/* (the hot air throws 11 m high and catches whoever falls back into it: as deep as that nobody has fallen) */,grows:false,inside:null,seed:23,sun:lavaRoom.SUN,bodies:[],lamps:Array.from({length:4},()=>({x:0,y:-900,z:0,far:1})),
    wall:{x0:Math.min(...l.map(r=>r.x[0])),x1:Math.max(...l.map(r=>r.x[1])),y0:-9,y1:19,calm:0,holes:all('holes'),smooth:all('smooth')},ledges:all('ledges'),rests:all('rests'),cut:lavaRoom.cut,forms:l.map(r=>r.key)};},R=lavaRoom.ROOMS;
  for(const k in R)partRooms['lava-'+k]=made([R[k]],R[k]);
  partRooms.lava=made(Object.values(R),{title:'HIS LAVA',hint:'Black holds. Red burns.'});
  // (Side by side the floor of A, B and C is one.)
  partRooms.lava.ledges=[{x:.2,y:0,z:2.6,w:23.2,d:5.2,h:2.6},...partRooms.lava.ledges.filter(q=>!(q.y===0&&q.x>-11&&q.x<11))];}
// The night: the same shaders, with the moon for the sun.
const lavaNight={
  text(s){if(!s||!s.includes('vec3 dome('))return s;const cut=(a,b,c)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)return;s=s.slice(0,i)+c+s.slice(j);};
    s=s.replace('const vec3 SUNLIGHT=vec3(4.9,2.55,1.08);','const vec3 SUNLIGHT=vec3(.44,.62,1.02);').replace('vec3(.20,.105,.052)*(.35+','vec3(.020,.022,.030)*(.35+');
    cut('vec3 dome(vec3 d,float soft){','// What the rock round it',`vec3 dome(vec3 d,float soft){float h=d.y,s=max(dot(d,sunAt),0.);vec3 c=mix(vec3(.034,.046,.078),vec3(.010,.016,.038),smoothstep(-.02,.62,h));c=mix(vec3(.013,.016,.026),c,smoothstep(-.12-.3*soft,.04+.2*soft,h));return c+vec3(.10,.14,.23)*(pow(s,7.)*.30+pow(s,70.)*(1.-soft));}
    `);
    cut('vec3 ambient(vec3 N){','vec3 lamps(vec3 p',`vec3 ambient(vec3 N){return mix(vec3(.026,.028,.040),vec3(.068,.090,.150),N.y*.5+.5);}
    //SUNLIT_
    `.replace('//SUNLIT_',s.includes('float sunlit(')?s.slice(s.indexOf('float hash1('),s.indexOf('vec3 lamps(vec3 p')):''));
    return s.replace(/vec3 air\(vec3 c,vec3 p\)\{.*?\n/,()=>'vec3 air(vec3 c,vec3 p){float l=length(p-cameraPosition);return mix(c,vec3(.024,.032,.055),1.-exp(-l*.0022));}\n');},
  // Stars, the moon, the clouds far below him.
  SKY:`void main(){vec3 D=normalize(d),c=dome(D,0.);float s=max(dot(D,sunAt),0.);
      if(D.y<.004){float y=max(-D.y,.0008),H=cameraPosition.y+O.y;vec3 far=dome(vec3(D.x,.012,D.z),0.);c=vec3(.006,.008,.013);
        for(int i=0;i<4;i++){float k=float(i)/3.,L=(H+2300.+(1.-k)*620.)/y;vec2 w=(cameraPosition.xz+O.xz)+D.xz*L;if(L>260000.)continue;float n=heap(w),m=heap(w+normalize(sunAt.xz)*900.),on=smoothstep(.43+k*.085,.50+k*.085,n);float l=clamp(.35+(n-m)*7.+k*.3,0.,1.);c=mix(c,mix(mix(vec3(.010,.013,.022),vec3(.075,.098,.155),l*l)*(.55+.45*k),far,1.-exp(-L*.000018)),on*(.8+.2*k));}
        c=mix(c,far,smoothstep(-.035,.004,D.y));}
      else{vec2 q=D.xz/(D.y+.25);float cl=smoothstep(.42,.70,tex(q*vec2(.05,.09)+t*.0002).r*.62+tex(q*vec2(.17,.3)+.3).g*.38)*smoothstep(.02,.2,D.y);
        vec3 g=D*190.,i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec3(12.99,78.23,37.7)))*43758.5),r=length(f-(vec3(fract(h*57.),fract(h*131.),fract(h*311.))-.5)*.6);c+=step(.985,h)*smoothstep(.20,.0,r)*(.35+1.1*fract(h*977.))*mix(vec3(.75,.85,1.1),vec3(1.1,.9,.7),fract(h*71.))*smoothstep(.0,.25,D.y)*(1.-cl);
        c=mix(c,vec3(.030,.040,.066)+vec3(.13,.17,.26)*pow(s,10.),cl*.75);float moon=smoothstep(.99935,.99950,s);c=mix(c,vec3(1.05,1.12,1.25)*(.55+.5*tex(D.xy*9.).r),moon*(1.-.5*cl));c+=vec3(.20,.27,.42)*(pow(s,900.)*.9+pow(s,90.)*.25);}
      float az=atan(D.x,-D.z),m1=tex(vec2(az*.42,.31)).r*.055+tex(vec2(az*1.9,.77)).r*.018-.027;if(D.y<m1&&D.y>-.03)c=mix(vec3(.012,.016,.028),c,smoothstep(m1-.0014,m1,D.y));
      gl_FragColor=vec4(develop(c),1.);}`,
  dress(scene,level){const seen=new Set();scene.traverse(o=>{const m=o.material;if(!m||!m.isShaderMaterial||seen.has(m))return;seen.add(m);let f=this.text(m.fragmentShader);
      if(f.includes('float heap(vec2 q)')&&f.includes('far=dome(vec3(D.x,.012'))f=f.slice(0,f.indexOf('void main(){'))+this.SKY;
      // (Clouds that pass close by: grey in the moon.)
      f=f.replace('mix(vec3(.13,.115,.18),vec3(.95,.43,.22),l)+vec3(1.3,.55,.18)*pow(z,6.)*(1.-a)','mix(vec3(.010,.013,.021),vec3(.052,.067,.104),l)+vec3(.10,.13,.2)*pow(z,6.)*(1.-a)');
      m.fragmentShader=f;m.vertexShader=this.text(m.vertexShader);m.needsUpdate=true;});
    const out=level.outside;for(const k of ['glsl','corner','common'])for(const q of [out,out.sky])if(typeof q[k]==='string')q[k]=this.text(q[k]);}};

// The signs: a letter and two words each, burnt into old boards.
// (x, y, how far it is turned: to him who comes from the left.)
lavaRoom.SIGNS=[['A','THE WAVE',-19.9,4.1,-.30],['B','NEW ROCK',-5.3,4.3,-.38],['C','HOT AIR',10.0,4.6,-.38],['D','LAVA FALL',24.4,4.9,-.38]];
function lavaSigns(scene,level,keys){
  const all=lavaRoom.SIGNS.filter(q=>keys.includes(q[0])).map(([a,words,x,y,turn])=>{const c=document.createElement('canvas');c.width=1024;c.height=352;const g=c.getContext('2d');g.scale(2,2);let seed=a.charCodeAt(0)*77;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    g.fillStyle='#5a3d27';g.fillRect(0,0,512,176);for(let k=0;k<3;k++){g.fillStyle=['#62442c','#543823','#5d4029'][k];g.fillRect(0,k*59,512,57);for(let i=0;i<70;i++){g.fillStyle=`rgba(${rnd()<.5?'25,14,8':'140,100,66'},${.05+.12*rnd()})`;g.fillRect(rnd()*512,k*59+rnd()*56,40+rnd()*260,1+rnd()*2);}g.fillStyle='#1c110a';g.fillRect(0,k*59+57,512,2);}
    for(const [u,v] of [[12,12],[500,12],[12,164],[500,164]]){g.fillStyle='#14100d';g.beginPath();g.arc(u,v,6,0,7);g.fill();}
    g.textBaseline='middle';g.textAlign='left';for(const [dx,dy,f] of [[2,3,'rgba(190,140,90,.35)'],[0,0,'#150b06']]){g.fillStyle=f;g.font='900 178px Arial,sans-serif';g.fillText(a,16+dx,96+dy);g.font='900 62px Arial,sans-serif';words.split(' ').forEach((w,i)=>g.fillText(w,164+dx,58+i*66+dy,334));}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return {t,x,y,turn};});
  const L=levelLight(level);for(const {t,x,y,turn} of all){let z=3;for(let i=0;i<60;i++){const d=Math.min(level.stone(x-.7,y,z),level.stone(x+.7,y,z),level.stone(x,y+.3,z));if(d<.05)break;z-=Math.max(.01,d*.7);}
    const m=new THREE.Mesh(new THREE.BoxGeometry(3.2,1.1,.09),new THREE.ShaderMaterial({uniforms:{...L.U,map_:{value:t}},vertexShader:'varying vec2 u;varying vec3 p,n,l;void main(){u=uv;l=position;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:L.glsl+'uniform sampler2D map_;varying vec2 u;varying vec3 p,n,l;void main(){vec3 N=normalize(n),c=abs(l.z)>.044?texture2D(map_,u).rgb:vec3(.20,.13,.08);c*=c;gl_FragColor=vec4(lit(p,N,normalize(cameraPosition-p),c*1.9,.85,1.)+seen(c*vec3(.16,.13,.10),p)-seen(vec3(0.),p),1.);}'}));m.position.set(x,y,z+.10+1.6*Math.sin(-turn));m.rotation.y=turn;m.name='sign';scene.add(m);}
}

// name: 'lava': all four side by side; 'lava-wave', 'lava-rock', 'lava-air', 'lava-fall': each alone.
function lavaRoomLevel(name='lava'){
  const Q=lavaRoom,level=partLevel(name),keys=partRooms[name].forms,build=level.buildScene,face=(u,v)=>{let z=3;for(let i=0;i<60;i++){const d=level.stone(u,v,z);if(d<.01)break;z-=Math.max(.01,d*.8);if(z<-3)break;}return z;},FORMS={A:'wave',B:'tongue',C:'air',D:'fall'};
  level.buildScene=(scene,shared,renderer)=>{build(scene,shared,renderer);lavaNight.dress(scene,level);};
  Object.assign(level,{name,note:'Test room: lava on his back, at night. '+(keys.length>1?'Four things, each for itself: a wave to cross, new rock to climb, hot air that throws you up, a lava fall to go behind.':partRooms[name].hint.replace(/<[^>]*>/g,'')+'.')+' Nothing hurts you for long.'});
  lava(level,keys.map(k=>({form:FORMS[k],...Q[k]})),{taught:1e9,place:(q,u,v,e)=>[u,v,e.form==='air'?0:Math.max(-.7,face(u,v))],out:()=>[0,0,1]});
  const demo=level.demo;level.demo=(scene,p,fight)=>{const room=demo(scene,p,fight);lavaSigns(scene,level,keys);return lavaRoomPlay(room,p,level);};
  return level;
}
// What to do at the wave. By how long it is until it is where he is (not by its clock): never 'cross' while one comes that would catch him; who hangs in the channel is not told to wait there. CROSS: so long one needs (s).
lavaRoom.CROSS=6;
lavaRoom.waveLine=(W,e,x,y,ground)=>{const s=Math.max(0,e.v-y-1.2),safe=W.safe(s),on=!ground&&Math.abs(x-e.u)<e.wide/2+.35;return W.hot(s)>lavaRules.BURN.HOT?'Red burns. Wait until it is black':on?safe<lavaRoom.CROSS?'A wave comes. Go on, quick!':'Black holds: go on':safe<lavaRoom.CROSS?'A wave comes. Wait beside it':'Black holds: cross now';};
// The one line that says what to do where you are.
function lavaRoomPlay(room,p,level){
  const S=level.lava.play,of=k=>S.flows.find(f=>f.e.form===k),B=lavaRules.BURN;let line='';
  const SAY={
    wave(f){return p.x>-12.2?'Across. Once more?':lavaRoom.waveLine(f.wave,f.e,p.x,p.y,p.ground);},
    tongue(f){const T=f.tongue.S;if(p.y>9.6)return 'You climbed rock that was not there before';return T.fell>=0?'It breaks off. It will grow again':T.full?(f.tongue.hot(T.end-.5)>B.HOT?'It cools. Wait until it is black':'Black rock holds: climb it'):T.runs>=0?'It grows. Red burns':'It grows by itself. Or shoot the crust up there: hold <kbd>F</kbd>';},
    air(){return p.y>9.6?'High up. Jump down into the air again':p.y>3?'With <kbd>Space</kbd> held it throws you much higher':'Jump into the hot air. Hold <kbd>Space</kbd>: higher';},
    fall(){return p.y>7.8&&p.x>34?'Past it':p.x>27.9&&p.x<34.3&&p.z<.2&&p.y>2?'Behind the lava. Keep close to the rock':p.x>33.8&&p.y>2?'You are through. Climb up to the ledge':'It never stops. Climb up on the left, go behind it';}};
  const where=()=>p.x<-9?'wave':p.x<8?'tongue':p.x<22?'air':'fall',say=()=>{if(S.burn>.3)return 'It burns! Away from the red';const k=where(),f=of(k);return f&&(f.wave||f.tongue||k==='air'||k==='fall')?SAY[k](f):'';};
  return Object.assign(Object.create(room),{update(dt){room.update(dt);line=say();if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={lavaRoom,partRooms};
