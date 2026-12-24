'use strict';
// THE SWINGING PLACE, after the owner's drawing (docs/concepts/ideas-2026-12-24/swinging-place.png): nothing but platforms over a depth
// without a floor. START, a gap under a hanging spike (rope), a free-standing pillar, a second gap and spike (rope, climbed: the next
// top is higher), a second pillar, a gap with nothing over it (a running jump) and the wall behind it, climbed with both picks.
// It is part 2 of the tutorial, right behind the climb (tutorial-rooms.js puts it in; what it is given and gives back: the end of
// journey-contract.md), and by itself the test room ?level=rope (rope-stick-room.js; o.alone: START closed behind you, the wall's top
// the end). A fall is a death: the place starts over.
// swingPart(o): its rock and its rules (pure); build: its look, and play: the rules at work (browser).
function swingPart(o){
  const {abs,min,max,hypot,sin,cos,atan2,PI}=Math,{smin,smax}=caveMath,noise=o.noise;
  const soft=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
  // [height, value], eased in between.
  const keyed=list=>y=>{let i=0;while(i<list.length-2&&y>list[i+1][0])i++;const [a,p]=list[i],[b,q]=list[i+1];return p+(q-p)*soft(a,b,y);};
  // ---------- the way, along -z ----------
  // Y: the platforms' heights: START, the two pillars, the wall's top. EDGE: where each begins and ends (z).
  const Y=[30,30.5,36.2,43],EDGE=[[-15.6,-19.8],[-30.95,-36.3],[-45.5,-51.6],[-58,-71]];
  // STONES: what stands free: its middle [x, z], half its width (x) and length (z) on top, how round, and by how much it is drawn in,
  // by height: the edge juts out, the rock under it draws back at once; flat: how much of its beds shows.
  const STONES=[
    {x:0,z:-11.8,w:4.4,l:7.8,round:2.2,top:Y[0],in:keyed([[12,1.1],[20,1.7],[27.4,1.5],[29.5,0],[31,0]])},
    {x:1.5,z:-33.7,w:3,l:2.75,round:1.3,top:Y[1],in:keyed([[12,0],[19,.8],[25.4,1.65],[29.5,.1],[31,0]])},
    {x:-2.4,z:-48.6,w:3.4,l:3.25,round:1.5,top:Y[2],in:keyed([[12,0],[18.5,.5],[22,.9],[24.6,.6],[28,1.5],[32,1.55],[35.2,.1],[37,0]])},
    // The wall: a little wavy; out of the depth, over the last pillar, flat on top.
    {x:0,z:(EDGE[3][0]+EDGE[3][1])/2,w:11,l:(EDGE[3][0]-EDGE[3][1])/2,round:4,top:Y[3],in:keyed([[12,-1.4],[23,-.2],[31,.9],[35,.42],[38.4,.05],[43,0]]),flat:.3}];
  // The rock START comes out of: its brow hangs out over START's back, so that nobody climbs up there.
  const CLIFF={x:0,z:-4,w:9.6,l:11.6,round:3,in:keyed([[33.4,0],[35.4,-2.6],[37,-2.5],[52,1.4]])};
  // SPIKES: what hangs over the first two gaps, to throw at: its tip, thicker and thicker upward, leaning a little.
  const SPIKES=[{x:.8,y:34.6,z:-25.5,u:.07,v:.03},{x:-.6,y:37.3,z:-41.5,u:-.06,v:-.04}],girth=h=>.1+.27*h+.027*h*h;
  // From the wall's top down behind it and out: once round to the right.
  const DOWN=[[0,-61.4,43.1]];for(let i=0;i<=16;i++){const a=i/16*2*PI;DOWN.push([3.2-3.2*cos(a),-65.2-3.2*sin(a),0]);}DOWN.push([0,-66.8,30]);
  {let s=0;const at=DOWN.map((q,i)=>i?s+=hypot(q[0]-DOWN[i-1][0],q[1]-DOWN[i-1][1]):0),all=at[17];DOWN.forEach((q,i)=>{q[2]=i>17?30:43.1-13.1*at[i]/all;});}

  // ---------- the rock ----------
  const OPEN=2.4,DEEP=-2.5,B=o.box,BOX={x0:-13,x1:13,y0:13.5,y1:50,z0:B.z0,z1:B.z1,cell:B.cell};
  // Out of a rounded box across (m; negative: in it).
  const outside=(q,x,z,i)=>{const a=abs(x-q.x)-q.w+i+q.round,b=abs(z-q.z)-q.l+i+q.round;return hypot(max(a,0),max(b,0))+min(max(a,b),0)-q.round;};
  function down(y){
    if(o.alone)return null;
    const l=[];DOWN.forEach((a,i)=>{const b=DOWN[i+1];if(b&&y>min(a[2],b[2])-1.6&&y<max(a[2],b[2])+4)l.push([a,b,(b[0]-a[0])**2+(b[1]-a[1])**2]);});
    return l.length?(x,z)=>{
      let d=9,h=0;for(const [a,b,q] of l){const ex=b[0]-a[0],ez=b[1]-a[1],t=max(0,min(1,((x-a[0])*ex+(z-a[1])*ez)/q)),e=hypot(x-a[0]-ex*t,z-a[1]-ez*t);if(e<d){d=e;h=a[2]+(b[2]-a[2])*t;}}
      return d>3.4?-9:smin(1.45-hypot(d,max(0,y-h-1.15),max(0,h+.7-y))+.16*noise(x*.8,y*.8,z*.8),(y-h-.04*noise(x*1.1,7,z*1.1))*.85,.25)*.92;
    }:null;
  }
  // The beds of the stone: how far one stands out over the next, by height.
  const beds=y=>.3*noise(3,y*.8,1)+.16*noise(7,y*2.1,4);
  function layer(y){
    // Each stone at this height: how far it is drawn in, and what a slanting flank takes off the distance.
    const at=q=>{const i=q.in(y);return [q,i,1/hypot(1,(q.in(y+.2)-q.in(y-.2))/.4),q.top?(beds(y)-beds(q.top-.3))*(q.flat||1):0];},stones=STONES.filter(q=>y<q.top+3).map(at),cliff=at(CLIFF),spikes=SPIKES.filter(q=>y>q.y-3),way=down(y),calm=STONES.map(q=>[q,.84*soft(q.top-1.1,q.top-.4,y)]).filter(q=>q[1]>0);
    // Far from any face the field is flat (OPEN, DEEP), and the grid's nodes come in rows along x: from one far out the next few are known.
    let hz=NaN,hx=0,to=0,hv=0;
    return (x,z)=>{
      if(z===hz&&x>=hx&&x<to)return hv;
      let a=9,tip=1,near=9;
      for(const [q,i,k,bed] of stones){let d=outside(q,x,z,i);near=min(near,max(d,y-q.top));if(d<3.6){
        // (Its outline uneven, the same all the way down, so that no edge is a circle; in beds.)
        if(abs(d)<1.8)d+=(1-abs(d)/1.8)*(.5*noise(x*.36+q.z,1,z*.36)+.22*noise(x*.95,q.z,z*.95)+bed);a=smin(a,smax(d*k,y-q.top,.22),.3);}}
      if(z>-24){const d=outside(CLIFF,x,z,cliff[1]);near=min(near,d);a=smin(a,d*cliff[2],.5);}
      for(const q of spikes){const h=y-q.y,r=girth(max(0,h)),d=hypot(x-q.x-q.u*h,z-q.z-q.v*h);near=min(near,h<0?hypot(d,h):d-r);if(d<r+3.6)a=smin(a,(h<0?hypot(d,h)-.1:d-r)*.8,.2);if(d<r+1)tip=max(.15,min(1,h/4));}
      // (Behind the wall the rock goes on round the way out, into the next room.)
      if(!o.alone&&z<-66){const d=hypot(x-.4,y-31.2)-3.4;near=min(near,d);a=smin(a,d,.4);}
      if(near>3.4||near<-4.2&&!(way&&z<-58)){hz=z;hx=x;to=x+(near>0?near-3.4:-4.2-near);return hv=near>0?OPEN:DEEP;}
      // Bumps, on the rock's face only; none to speak of on the tops and round their edges, to land and climb over cleanly.
      if(abs(a)<1.4){
        let k=(1-abs(a)/1.4)*tip;for(const [q,c] of calm)k*=1-c*soft(1.6,1,outside(q,x,z,0));
        a+=k*(.34*noise(x*.4,y*.34,z*.4)+.2*noise(x*.95+5,y*1.1,z*.95)+.06*noise(x*2.3,y*2.6,z*2.3));
      }
      if(way&&z<-58){const t=way(x,z);if(t>-3)a=smax(a,t,.3);}
      return max(DEEP,min(a,OPEN));
    };
  }
  // The wall and all behind it: only picks hold there, the rope stick comes back.
  const wall=(x,y,z)=>z<-56.4&&z>-64;

  // ---------- where you stand ----------
  const look=(i,z,to,pitch)=>({x:STONES[i].x,y:Y[i],z,yaw:0,pitch});
  const PLACES=[look(0,-18.6,0,.16),look(1,-33.2,0,.3),look(2,-48.2,0,.12),look(3,-60.2,0,0)];
  // Which platform a body stands on, or -1.
  const standsOn=p=>p.ground?STONES.findIndex(q=>abs(p.y-q.top)<.8&&outside(q,p.x,p.z,0)<.5):-1;

  // ---------- its rules (they run in Node) ----------
  // FALL: so far under the last platform without a rope there is no way back (m), FADE: black after that (s), then the place starts
  // over. STOCK: sticks, and as many again when all are used, after AGAIN s. OLD: at most so many thrown ones stay. ONE: with the last
  // pick out of the wall that hand rests so long (s): longer than a jump off it carries, so that one pickaxe alone gets nobody up.
  const FALL=1.9,FADE=.45,STOCK=3,AGAIN=.7,OLD=9,ONE=.8,PIT=-15.5;
  // last: the platform you stood on last; given: the sticks are yours; inside: you are in the place; dying: s since the fall was lost.
  const state={last:0,given:false,inside:false,dying:0,falls:0,refills:0};let sticks=null;
  const here=p=>p.z<-9.6&&(o.alone||p.z>-71.8);
  // No way back up: not even at the top of the way you are flying. Off the wall's top beside it (its tunnel goes down inside), else under the last platform; on the last wall you may hang.
  const lost=(p,climb)=>here(p)&&p.y+max(0,p.vy)**2/41<Y[state.last]-FALL&&(state.last===3?p.y>34&&outside(STONES[3],p.x,p.z,0)>.3:!(climb.active&&p.z<-56));
  // Over pouch (stickPouch) and climb (climbSystem), for the body p; told(what): 'given', 'more', 'one'. yours(): the sticks are in your bag (bag.js).
  function rules(p,pouch,climb,told=()=>{},yours=()=>true){
    const Q=pouch.state,reset=pouch.reset;sticks=pouch;let used=0,held=-1,was=null;
    pouch.reset=()=>{reset();if(!state.given||!yours())Q.left=0;};pouch.reset();
    return {
      enter(first){state.inside=true;if(first||!state.given){state.given=true;state.last=state.dying=0;pouch.reset();if(yours())told('given');}},
      leave(){state.inside=false;},
      // The place from its start; outside it: the whole game is.
      restart(){if(!state.inside)state.given=false;state.last=used=state.dying=0;pouch.reset();},
      // Before the body's step.
      before(){
        // Put somewhere else (T, [, ]): no rope goes along, and a fall is over.
        if(was&&hypot(p.x-was[0],p.y-was[1],p.z-was[2])>2.5){pouch.drop();state.dying=0;}
        // A slide gets no kick here: nobody is faster than a run.
        if(here(p))p.cool=max(p.cool||0,.1);
        this.hands();
      },
      hands(){
        const l=climb.state.hands.map((h,i)=>h.st==='stuck'?i:-1).filter(i=>i>=0);
        if(held>=0&&state.inside&&!climb.active){const h=climb.state.hands[held];if(h.st!=='rope'){if(h.st==='wind')climbRules.rest(h,0);h.cool=max(h.cool,ONE);h.want=false;}told('one');}
        held=climb.active&&l.length===1?l[0]:-1;
      },
      // The bubble (a crystal's) would be a step over any gap: here it only forms on the wall.
      noBubble:()=>here(p)&&!climb.active,
      // After everything. True: you are dead, and the place starts over.
      after(dt){
        this.hands();was=[p.x,p.y,p.z];
        // (PIT: from here on it is open below: who steps off beside the first platform falls too, sticks or not.)
        if((state.given||p.z<PIT)&&(state.dying>0||!Q.rope&&lost(p,climb))&&(state.dying+=dt)>=FADE){state.falls++;return true;}
        if(!state.inside||state.dying)return false;
        const i=standsOn(p);if(i>=0)state.last=i;
        const none=yours()&&p.ground&&!climb.active&&!Q.left&&Q.hand<0&&!Q.fly&&!Q.rope;used=none?used+dt:0;
        if(used>=AGAIN){used=0;Q.left=STOCK;state.refills++;told('more');}
        for(let i=0,n=Q.sticks.length;i<Q.sticks.length&&n>OLD;i++){const s=Q.sticks[i];if(s.most||Q.rope&&Q.rope.s===s||Q.near&&Q.near.s===s||s.st==='fly')continue;Q.sticks.splice(i--,1);n--;}
        return false;
      }};
  }
  // The climb's roof (level.cap: heads are held under it) does not reach over this place.
  const unroof=level=>{const cap=level.cap;level.cap=q=>{if(!here(q))cap(q);};};
  const bounces=surface=>(q,n)=>wall(q.x,q.y,q.z)?{kind:'bronze',tile:-1,lean:false}:surface(q,n);

  // ---------- its look (browser) ----------
  // No lamps: a soft pale light from high above, behind you; mist all round, darker and darker downward. The dome is the mist by itself,
  // the rock goes over into it with the distance, in the depth and high up.
  const AIR=`
    vec3 air(vec3 d){
      vec3 c=mix(vec3(.17,.205,.21),vec3(.36,.43,.425),smoothstep(-.2,.35,d.y));
      c=mix(c,vec3(.66,.75,.72),smoothstep(.25,.95,d.y));
      return mix(vec3(.010,.014,.017),c,smoothstep(-.85,-.05,d.y));
    }`;
  const thick={value:.0135},HOLE=[-1.6,2.6,29,33.4];let day=null,plates=null;
  // room: {group's mesh (rockChunks), look}; made: what a corner is: [1 in this light .. 0 as the cave, the wall's split stone, a platform's rim, a spike's lower end].
  function build(group,shared,room){
    // (How far up a corner looks for the cave's daylight, which is not used here: no farther than this.)
    if(!o.alone)room.TOP=36;
    const mesh=room.mesh,work=mesh.work,plain=mesh.chunks.find(c=>c.mesh).mesh.material,U=room.look.U;
    // What is lit by lamps elsewhere (sticks, ropes, the tunnel out) gets soft light without any.
    const SOFT=[[0,38,-18],[0,36.5,-28],[0,39,-34],[0,41,-43],[0,43.5,-49],[0,47,-57],[0,48,-63],[3.2,41.4,-68],[6,38,-65],[3.2,35,-62.4],[0,32.6,-65.6]];
    U.lampCol.value.forEach((c,i)=>{const q=c.w<.01&&SOFT.shift();if(q){U.lampPos.value[i].set(...q);c.set(.62,.74,.74,q[1]<42&&q[2]<-60?8:15);}});
    const face=new THREE.ShaderMaterial({uniforms:{...plain.uniforms,thick},
      vertexShader:plain.vertexShader.replace('void main(){','attribute vec4 made;varying vec4 k;void main(){k=made;'),
      fragmentShader:plain.fragmentShader.replace('void main(){',`varying vec4 k;uniform float thick;${AIR}
      void main(){`).replace('built*=step(','built*=(1.-k.x)*step(').replace('gl_FragColor=vec4(haze(a*lit(p,N,s),p),1.);',`
        vec3 to=p-cameraPosition;float l=length(to);to/=l;
        // The wall: darker, split upright.
        // One plain stone, in beds, paler on an edge; the tops are bright from afar, calmer underfoot.
        float top=smoothstep(.6,.9,N.y);
        float lay=p.y*1.7+big.r*2.4+mid.r*.8,gap=min(fract(lay),1.-fract(lay));
        a=mix(vec3(.80,.74,.63),vec3(.66,.66,.62),smoothstep(.35,.7,big.g))*(.12+1.5*dot(tri(p*.4,w),vec3(.333)))*(.55+.8*mid.g)*(.78+.36*hash(vec2(floor(lay),3.)))*(1.-.55*crack*near*(1.-.85*top))*(1.-.4*(1.-smoothstep(0.,.1,gap))*(1.-abs(N.y))*(1.-k.y));
        if(k.y>0.){float v=(p.x+p.z)*1.2+mid.g*.9+big.r*1.6,e=min(fract(v),1.-fract(v));a=mix(a,a*vec3(.62,.66,.71)*(.7+.6*hash(vec2(floor(v),5.)))*(1.-.6*(1.-smoothstep(0.,.05,e))),k.y);}
        a*=(1.+.9*k.z)*mix(2.4,1.,k.x);// (The tunnels, by lamplight, as light as the rock next door.)
        vec3 sky=vec3(.56,.64,.65)*(.62+.38*N.y)*mix(.35,1.,s.x)+vec3(1.7,1.75,1.7)*max(dot(N,vec3(.27,.66,.70)),0.)*mix(.4,1.,s.x)+vec3(1.35,1.33,1.25)*smoothstep(.5,.95,N.y)*mix(.1,1.,smoothstep(3.,14.,l))+vec3(1.7,1.75,1.7)*k.w*(.4+.6*max(N.z,0.))
          +vec3(.42,.48,.5)*max(-N.z,0.)*mix(.5,1.,s.x);
        float clear=exp(-pow(l*thick,1.5))*smoothstep(14.5,27.5,p.y)*(1.-smoothstep(43.8,49.6,p.y));
        gl_FragColor=vec4(mix(haze(a*lit(p,N,s),p),mix(air(to),a*sky,clear),k.x),1.);`)});
    function dress(){
      for(const c of mesh.chunks){
        if(!c.mesh||c.mesh.geometry.attributes.made)continue;
        const g=c.mesh.geometry,P=g.attributes.position.array,n=P.length/3,K=new Float32Array(n*4);
        for(let i=0;i<n;i++){
          const x=P[i*3],y=P[i*3+1],z=P[i*3+2],free=o.alone?1:soft(-11,-16,z)*max(soft(-60.7,-60,z),soft(39.5,42,y));
          K[i*4]=free;K[i*4+1]=soft(-55.5,-57,z)*soft(43.1,42.4,y);
          for(const q of STONES)if(abs(y-q.top)<.7)K[i*4+2]=max(K[i*4+2],(1-abs(y-q.top)/.7)*max(0,1-abs(outside(q,x,z,0)+.1)/.55));
          for(const q of SPIKES)if(hypot(x-q.x,z-q.z)<4)K[i*4+3]=max(K[i*4+3],soft(q.y+5.5,q.y+.5,y)*soft(33,33.6,y));
        }
        g.setAttribute('made',new THREE.BufferAttribute(K,4));c.mesh.material=face;
      }
    }
    mesh.work=(ms,near)=>{const t=work(ms,near);dress();return t;};dress();
    const dome=new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
      vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.)).xyww;}',
      fragmentShader:'varying vec3 d;'+AIR+'void main(){gl_FragColor=vec4(air(normalize(d)),1.);}'}));
    dome.frustumCulled=false;dome.renderOrder=9;group.add(dome);
    // The same mist where the rock ends: under it, or the climb's shaft would show, and behind the wall, or the cavern (HOLE: the way out).
    if(!o.alone){
      const veil=new THREE.ShaderMaterial({side:THREE.DoubleSide,fragmentShader:dome.material.fragmentShader,
        vertexShader:'varying vec3 d;void main(){vec4 w=modelMatrix*vec4(position,1.);d=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}'});
      const pane=(w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),veil);m.position.set(x,y,z);group.add(m);return m;},[x0,x1,y0,y1]=HOLE,z=BOX.z0+.02;
      pane(50,BOX.z1-BOX.z0+2,0,BOX.y0+.05,(BOX.z0+BOX.z1)/2).rotation.x=-PI/2;
      pane(50,70-y1,0,(70+y1)/2,z);pane(50,y0-BOX.y0,0,(y0+BOX.y0)/2,z);for(const s of [-1,1])pane(25,y1-y0,s<0?x0-12.5:x1+12.5,(y0+y1)/2,z);
    }
    // The daylight the cave's look lays over a room, its vines and rubble: none of it here. (The climb's own daylight, over its
    // shaft, would hang beside START: day. Its bronze plates are drawn a little nearer than they are, and from afar show through
    // the rock: plates.)
    const wide=m=>m.geometry&&m.geometry.type==='PlaneGeometry'&&m.geometry.parameters.width===60;
    for(const m of group.children)if(wide(m)||m.geometry&&m.geometry.attributes.tint)m.visible=false;
    group.parent.traverse(m=>{if(m.parent===group||!m.geometry)return;if(wide(m)&&!day)day=m;const a=m.geometry.attributes;if(!plates&&a.at&&a.kind&&a.position.count)plates=m;});
  }

  // ---------- its play (browser) ----------
  // The rope stick over the climb, with the rules above.
  function play(scene,p,fight,level,under){
    // The sticks are lit by the room you are in.
    const rooms=level.far||[level],U=rooms[0].look.U,lampPos={value:U.lampPos.value},lampCol={value:U.lampCol.value},mine=Object.create(level);
    Object.assign(mine,{sticks:STOCK,look:{...rooms[0].look,U:{...U,lampPos,lampCol}},surface:bounces((q,n)=>level.surface(q,n))});
    unroof(level);
    const room=ropeStickRoom(scene,p,fight,mine,(a,b,c)=>under(a,b,c,level)),say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
    const there=level.far&&new Set(rooms[0].group.children);let bare=false;
    // What to do on each platform, when nothing nearer has a hint; the last two: a while after one pick gave way, or Q.
    const own=level.hints.length-5,part=mine.part;let one=0,no=0,light=0;
    level.hints.splice(own,0,'<kbd>3</kbd> rope stick · throw it at the hanging rock','Up there: <kbd>Shift</kbd> climbs the rope, <kbd>Space</kbd> takes the edge','<kbd>Shift</kbd> run, <kbd>Space</kbd> jump, click: catch the wall',o.alone?'Over! <kbd>-</kbd> from the start':'','One pickaxe alone is not enough: use both, one over the other','No bubble here, but on the wall');
    level.part=q=>{const i=part(q);if(!state.inside||level.hints[i])return i;return no>0?own+5:one>0?own+4:q.ground&&(state.last||yours())?own+state.last:i;};
    const yours=()=>!level.bag||level.bag.has('rope'),R=rules(p,room.sticks,room.climb,what=>{
      if(what==='one'){one=4;return;}
      const n=typeof game!=='undefined'&&game&&game.demo&&game.demo.note;say('stickTake');
      if(n)what==='more'?n('Three more sticks'):n('Three rope sticks','<kbd>3</kbd> takes one in hand');
    },yours);
    // The dark of a fall.
    const css=document.createElement('style');css.textContent='#swingDark{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none}';document.head.appendChild(css);
    const dark=document.createElement('div');dark.id='swingDark';document.body.insertBefore(dark,document.body.firstChild);
    const over=()=>{R.restart();room.go(0);Object.assign(p,{pitch:PLACES[0].pitch,run:false});};
    return Object.assign(Object.create(room),{
      enter:R.enter,leave:R.leave,restart:R.restart,
      key(code){if(code==='KeyQ'&&R.noBubble()){no=2.5;say('click');return 'eat';}if(code==='Minus'&&!level.far)R.restart();return room.key(code);},
      body(dt){R.before();return room.body(dt);},
      update(dt){
        if(!level.far&&!state.inside)R.enter(true);// (alone: you are in it from the first step)
        one-=dt;no-=dt;light-=dt;room.update(dt);const H=level.health;
        // (In the tutorial its depth kills as all else does: health.js.)
        if(H){if(!H.dead){R.after(dt);if(state.dying)H.die('depth');}}else if(R.after(dt)){light=.5;over();}
        const k=state.dying?min(1,state.dying/FADE*1.15):max(0,light/.5);dark.style.opacity=k.toFixed(2);
        if(!level.bag)screenHud.have('rope',state.given);
      },
      view(camera){
        // (The loose stones every room of the journey gets when it is done: not here.)
        if(there&&!bare&&rooms[0].ready){bare=true;for(const m of rooms[0].group.children)if(!there.has(m)&&m.geometry&&m.geometry.attributes.tint)m.visible=false;}
        if(day)day.visible=p.z>-9.6;if(plates)plates.visible=p.z>-21;
        if(level.far){const [,S1,S2]=journeyRules.SEAMS,l=rooms[p.z>S1?0:p.z>S2?1:2];if(l.look){lampPos.value=l.look.U.lampPos.value;lampCol.value=l.look.U.lampCol.value;}}
        room.view(camera);
      }});
  }

  return {layer,box:{x0:BOX.x0,x1:BOX.x1,y0:BOX.y0,y1:BOX.y1},
    // (Where the cave's look hangs its vines: deep in the rock, out of sight.)
    room:{c:[0,-69],w:1,l:1,y:12,h:4},
    lamps:[],things:[],places:PLACES,Y,EDGE,STONES,SPIKES,DOWN,FALL,FADE,STOCK,thick,wall,outside,rules,bounces,unroof,standsOn,state,
    // Where T puts you: the platform you stood on last.
    back:()=>PLACES[state.last],
    // The cards.
    near:{
      stick:()=>state.inside&&state.last===0&&!!sticks&&!sticks.state.rope,
      swing:()=>state.inside&&!!sticks&&!!sticks.state.rope,
      runjump:()=>state.inside&&state.last===2},
    build,play};
}
