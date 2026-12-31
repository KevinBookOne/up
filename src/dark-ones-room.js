'use strict';
// THE DARK ONES' test room (?level=dark; dark-ones.js): the small leg (giant-leg.js, giant-room.js), by night; he stands still, and looks at you: the light of his one eye lies on the rock, a round spot. It stays with you a while, then it goes ahead to the next place, and waits there. Between two places it is dark; there they live. Nothing else is here; nothing runs out, none of them dies, nobody is hurt.
// darkEye: what his light does (pure, Node-tested); darkNight(): the night on the small leg, for its shaders and for those of the dark ones; darkRoomLevel, darkRoomPlay.
// STATIONS: where his light rests: [bearing (degrees), height (m)]; WIDE: how large the spot is (m); STAY: so long it stays with you, WAIT: so long it waits for you before it comes back to look for you (s); FAST: how fast it goes (m/s).
const darkRoom={M:.1484,WIDE:3.3,STAY:3.4,WAIT:13,FAST:5.2,STATIONS:[[40,1.7],[27,11.2],[11,21.4],[4,31.2],[8,39.2]],START:40,LOOK:[146,33],
  LIST:[{u:8.6,v:6.6,n:2,turn:20,reach:8},{u:.2,v:8.4,n:2,turn:-15,reach:8},{u:6.4,v:17.2,n:2,turn:-30,reach:8},{u:-2.2,v:15.4,n:1,turn:12,reach:8},{u:4.4,v:27.4,n:3,turn:25,reach:9},{u:-3.4,v:25.6,n:2,turn:-20,reach:9},{u:3.9,v:35.2,n:2,turn:-10,reach:8}],
  LINE:'They fear every light. Climb on in the light of his eye. In the dark: <kbd>F</kbd>, the flash drives them off'};
// o: {places: [[x, y, z] ..], WIDE, STAY, WAIT, FAST}. step(dt, you: [x, y, z]) -> S: {at: where the spot lies, r: how large, goes, i}. lit(p): 0..1 (to: the way to his eye, unit).
function darkEye(o){
  const {hypot,sin,max,min}=Math,R=darkRules,P=o.places,W=o.WIDE,S={at:P[0].slice(),r:W,i:0,goes:null,with:0,alone:0,t:0},d=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);let home=P[0].slice();
  const go=(to,i)=>{S.goes={from:home.slice(),to:to.slice(),t:0,T:max(1.2,d(home,to)/o.FAST)};S.i=i;S.with=S.alone=0;};
  function step(dt,you){
    S.t+=dt;if(S.goes){const g=S.goes;g.t+=dt;const k=min(1,g.t/g.T),e=k*k*k*(k*(k*6-15)+10);home=R.mix3(g.from,g.to,e);S.r=W*(1+.22*sin(Math.PI*e));if(k>=1)S.goes=null;}
    else if(you){const in_=d(you,home)<W*1.12;if(in_){S.alone=0;if((S.with+=dt)>=o.STAY&&S.i<P.length-1)go(P[S.i+1],S.i+1);}
      // Nobody comes: it goes to look for you; then on from there to the next place over you.
      else if((S.alone+=dt)>=o.WAIT){let i=P.findIndex(p=>p[1]>you[1]+3);if(i<0)i=P.length-1;go(you,max(0,i-1));}}
    S.at=[home[0]+.16*sin(S.t*.43),home[1]+.20*sin(S.t*.31+1),home[2]+.16*sin(S.t*.37+2)];return S;
  }
  const lit=(p,to)=>{const v=R.sub(p,S.at),s=R.dot(v,to);return 1-R.ease(.72,1.06,R.len(R.add(v,to,-s))/S.r);};
  // put(i): there at once.
  const put=i=>{home=P[i].slice();Object.assign(S,{at:home.slice(),r:W,i,goes:null,with:0,alone:0});};
  return {S,step,lit,put,reset(){put(0);}};
}
// The night on the small leg. TO: the way to his eye: where by day the sun stands: so the shadows of the rock, worked out for that, are those of his light. U: for the shaders; GLSL: dnLight(place, normal, open, seen: does his light come there), dnGloss, dnAir, dnIn: 0..1: how far a place is in his light.
function darkNight(){
  const V=THREE.Vector3,TO=new V(.5,.6,-.62).normalize(),U={dnSpot:{value:new THREE.Vector4(0,0,0,3)},dnTo:{value:TO},dnFlash:{value:new THREE.Vector4(0,0,0,0)}};let fresh=0;
  const GLSL=`uniform vec4 dnSpot,dnFlash;uniform vec3 dnTo;const vec3 dnMoon=vec3(-.352,.553,-.755);
    float dnIn(vec3 p){vec3 v=p-dnSpot.xyz;float r=length(v-dnTo*dot(v,dnTo))/dnSpot.w;return (1.-smoothstep(.72,1.06,r))*(1.-.42*r*r);}
    // (An old lens throws it: its rings and blades lie faintly on the rock.)
    float dnLens(vec3 p){vec3 v=p-dnSpot.xyz,x=normalize(cross(vec3(0.,1.,0.),dnTo)),y=cross(dnTo,x);vec2 u=vec2(dot(v,x),dot(v,y))/dnSpot.w;float r=length(u),a=atan(u.y,u.x);return 1.-.20*smoothstep(.085,.0,abs(r-.70))-.13*smoothstep(.07,.0,abs(r-.38))-.09*smoothstep(.25,.6,r)*(.5+.5*sin(a*11.+r*5.));}
    float dnNear(vec3 p){vec3 v=p-dnSpot.xyz;float r=length(v)/dnSpot.w;return exp(-r*r*.30);}
    vec3 dnLight(vec3 p,vec3 n,float open,float seen){vec3 c=vec3(.150,.192,.282)*open*(.62+.38*n.y)+vec3(.285,.365,.530)*max(0.,dot(n,dnMoon));
      c+=dnIn(p)*(vec3(1.22,.965,.655)*dnLens(p)*max(0.,dot(n,dnTo))*seen+vec3(.12,.090,.060)*open)+vec3(.085,.052,.024)*dnNear(p)*open;
      if(dnFlash.w>.004){vec3 v=dnFlash.xyz-p;float d=length(v);c+=vec3(3.0,1.65,.62)*dnFlash.w*(.12+.88*max(0.,dot(n,v/d)))*(.3+.7*open)/(1.+d*d*.06);}return c;}
    vec3 dnGloss(vec3 p,vec3 n,vec3 to){vec3 r=reflect(-to,n),c=vec3(.10,.13,.20)*pow(max(0.,dot(r,dnMoon)),14.)+vec3(1.5,1.05,.55)*dnIn(p)*pow(max(0.,dot(r,dnTo)),16.);
      if(dnFlash.w>.004){vec3 v=dnFlash.xyz-p;float d=length(v);c+=vec3(2.6,1.5,.6)*dnFlash.w*pow(max(0.,dot(r,v/d)),10.)/(1.+d*d*.06);}return c;}
    vec3 dnAir(vec3 c,float d){return mix(c,vec3(.017,.023,.040),1.-exp(-d*.0024));}
    `;
  return {U,GLSL,TO,flash(e){U.dnFlash.value.set(e[0],e[1],e[2],1);fresh=.05;},step(dt){const f=U.dnFlash.value;if((fresh-=dt)<0)f.w=f.w>.004?f.w*Math.exp(-dt*12):0;}};
}
// His head far off, its eye, the beam in the air; and each thing of the small leg's scene in the light of the night.
function darkNightScene(scene,level){
  const N=level.darkNight,V=THREE.Vector3,L=level.look,FAR=175,BIG=1.5,add=(a,b,c)=>{if(!a.includes(b)&&!bad.includes(b.slice(0,40)))bad.push(b.slice(0,40));return a.split(b).join(c);},bad=[];
  const after=(t,s)=>t.replace(/void main\(\)\s*\{/,'void dayMain(){')+`\nvoid main(){dayMain();${s}}`,own='uniform vec3 O,sun;',seen=new Set();
  const wear=m=>{
    if(!m.isShaderMaterial||seen.has(m))return;seen.add(m);let F=m.fragmentShader,G=m.vertexShader;Object.assign(m.uniforms,N.U);const has=s=>F.includes(s),air=t=>t.replace(/vec3 air\(vec3 c,float d\)\{[^}]*\}/,()=>'vec3 air(vec3 c,float d){return dnAir(c,d);}').split(own).join(N.GLSL+own),DIM='gl_FragColor.rgb*=vec3(.050,.068,.112);';
    if(has('vec3 l=mix(vec3(1.0,.9,.68)'))F=air(F.replace(/vec3 l=mix\(vec3\(1\.0,\.9,\.68\)[^;]*;/,()=>'vec3 l=dnLight(p,N,mix(.35,1.,s.x),s.z)*1.05;'));                    // his stone
    else if(has('vec3 glow(vec3 c,float day,vec3 p)'))F=air(F.replace(/vec3 glow\(vec3 c,float day,vec3 p\)\{[^}]*\}/,()=>'vec3 glow(vec3 c,float day,vec3 p){vec3 e=normalize(cameraPosition-p);return air(c*(dnLight(p,normalize(e+dnTo*.6),.8,1.)*(.55+.45*day)),length(cameraPosition-p));}'));  // what hangs and stands on him
    else if(has('vec3(1.9,1.6,1.05)*day'))F=air(F.replace(/a\*\(mix\(vec3\(\.55,\.55,\.46\)[^;]*\*day\)/,()=>'a*dnLight(p,N,.8,1.)*1.1'));                                     // his trees
    else if(has('float river(float z)')){                                                                                                                         // the sky, the plain
      F=air(after(F,`vec3 D=normalize(d);if(D.y<-.0005){gl_FragColor.rgb=mix(vec3(.017,.023,.040),gl_FragColor.rgb*vec3(.036,.052,.088),smoothstep(0.,.22,-D.y));return;}
        vec3 c=mix(vec3(.024,.032,.056),vec3(.0055,.0085,.020),pow(D.y,.42));vec2 q=D.xz/(D.y+.09);float h=tex(q*.03+O.xz*.00001+t*.0004).r*.55+tex(q*.085).g*.3+tex(q*.21).a*.15,cloud=smoothstep(.45,.64,h)*smoothstep(.02,.2,D.y),m=max(0.,dot(D,dnMoon));
        float s=0.;for(int i=0;i<2;i++){vec3 a=D*(i==0?120.:210.),g=floor(a),f=fract(a)-.5;float e=fract(sin(dot(g,vec3(127.1,311.7,74.7)))*43758.5453);if(e>.965)s+=(1.-smoothstep(.02,.34,length(f)))*(e-.965)/.035*(i==0?1.:.5)*(.7+.3*sin(t*3.*e+e*90.));}
        c+=vec3(.72,.80,1.)*s*.75*(1.-cloud);c+=vec3(.10,.13,.19)*(pow(m,30.)*.55+pow(m,240.)*.9);
        // The moon: thin, an old one.
        vec3 X=normalize(cross(vec3(0.,1.,0.),dnMoon)),Y=cross(dnMoon,X);vec2 u=vec2(dot(D,X),dot(D,Y))/.0235;float r=length(u),o=length(u-vec2(-.42,.22));if(dot(D,dnMoon)>0.)c+=vec3(.86,.90,.96)*(1.-smoothstep(.93,1.,r))*(.035+smoothstep(.86,1.04,o)*(.75+.25*tex(u*.13).r));
        c=mix(c,vec3(.030,.038,.058)+vec3(.12,.15,.20)*pow(m,18.),cloud*.72);gl_FragColor.rgb=c;`));}
    else if(has('attribute')||has('smoothstep(.12,.3,k+g*.2-.08)'))F=air(after(F,'gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.045,.062,.105),vec3(.017,.023,.040),.35);'));  // mountains
    else if(has('ironKit')||has('vec3(1.7,1.42,1.02)*day'))F=air(F.replace(/vec3 l=mix\(vec3\(\.80,\.76,\.62\)[^,;]*(?:\([^)]*\)|[^,;])*,r=/,s=>'vec3 l=dnLight(vW,n,.8,1.),r=')).replace('vec3(1.,.86,.62)*s*shine*.7+vec3(.50,.60,.68)*shine*.16','vec3(1.,.86,.62)*s*shine*.5*dnIn(vW)+vec3(.05,.065,.10)*shine*.3');
    else if(/varying vec3 p,n,c;/.test(F)&&has('sun'))F=air(after(F,'gl_FragColor.rgb=c*dnLight(p,normalize(n+dnTo*.4),1.,1.);'));                                   // loose stones, dust, leaves, drops
    else if(m.uniforms.O||m.uniforms.sun)F=after(F,DIM);
    else return;
    m.fragmentShader=F;m.vertexShader=G;m.needsUpdate=true;
  };
  scene.traverse(o=>{for(const m of [].concat(o.material||[]))wear(m);});Object.assign(L.U,N.U);
  // (Chips, dust, marks of the picks, made later: climb.js, pick-marks.js. The hands: hand-light.js.)
  L.daylight='uniform vec4 boom;'+N.GLSL+'vec3 lit(vec3 p,vec3 N,vec3 s){return dnLight(p,N,mix(.35,1.,s.x),1.)*1.05+lamps(p,N)+vec3(3.,1.7,.7)*boom.w*max(0.,1.-length(boom.xyz-p)/16.);}';
  const shade=L.shade;L.day=shade;L.shade=(x,y,z,n)=>{const l=level.darkLight?level.darkLight([x,y,z]):0;return [.12+.2*l,0,l*.95];};
  // ---------- his head: a dark mass against the stars, one eye in it ----------
  const at=N.TO.clone().multiplyScalar(FAR),more={...N.U,t:L.U.t,tiles:L.U.tiles,blinkers:{value:1}},one={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
  const FACE=`uniform float t;uniform sampler2D tiles;varying vec2 u;vec4 tex(vec2 v){return texture2D(tiles,v);}`,vert=k=>`varying vec2 u;uniform vec3 dnTo;void main(){u=position.xy*${k.toFixed(1)};vec3 c=dnTo*${FAR.toFixed(1)},x=normalize(cross(vec3(0.,1.,0.),dnTo)),y=cross(dnTo,x);gl_Position=projectionMatrix*viewMatrix*vec4(c+(x*position.x+y*position.y)*${(k*BIG).toFixed(1)},1.);}`;
  const head=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({...one,side:THREE.DoubleSide,uniforms:more,vertexShader:vert(72),fragmentShader:FACE+`
      float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
      void main(){float n=tex(u*.011+.2).r-.45,m=tex(u*.041).g-.35,f=tex(u*.13).r-.45;vec2 p=u+vec2(m,n)*5.;
        // Skull, brow, the block of his jaw, neck and shoulders, lost in the dark below.
        float d=box(p-vec2(0.,6.),vec2(25.,24.),13.);d=min(d,box(p-vec2(0.,15.),vec2(29.,6.5),3.));d=min(d,box(p-vec2(1.,-19.),vec2(17.,10.),6.));d=min(d,box(p-vec2(0.,-36.),vec2(13.,16.),4.));d=min(d,box(p-vec2(0.,-64.),vec2(66.,19.),12.));
        float a=1.-smoothstep(-.35,.35,d);if(a<.004)discard;float r=length(u-vec2(0.,3.5)),e=smoothstep(-6.,0.,d);
        vec3 c=vec3(.0130,.0170,.0290)*(1.+1.8*m+1.4*f);c+=vec3(.060,.080,.125)*e*smoothstep(-.2,.9,normalize(p-vec2(0.,2.)).x*.35+normalize(p-vec2(0.,2.)).y*.75+f*.6);
        // What his own light gives back from the rock round his eye.
        float lid=smoothstep(0.,1.2,p.y-9.6);c+=vec3(.52,.29,.105)*exp(-max(0.,r-9.)*.20)*(.40+1.1*m+f*.9)*(1.-.75*lid);c*=1.-.8*(1.-smoothstep(.0,.9,abs(r-10.2)));
        a*=smoothstep(-70.,-44.,u.y);gl_FragColor=vec4(c*a,a);}`}));
  head.name='his head';head.renderOrder=2;
  const eye=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({...one,side:THREE.DoubleSide,uniforms:more,vertexShader:vert(64),fragmentShader:FACE+`
      void main(){vec2 p=u-vec2(0.,3.5);float r=length(p),a=atan(p.y,p.x),up=p.y+.10*p.x*0.;
        // An old lens: rings, blades, a heart that burns; the upper lid hangs a little: he is tired.
        float lid=1.-smoothstep(5.2,6.1,p.y+.030*p.x*p.x),glass=(1.-smoothstep(8.7,9.1,r))*lid,blade=.5+.5*sin(a*11.+r*.55),ring=smoothstep(.55,.0,abs(r-6.4))+.6*smoothstep(.4,.0,abs(r-3.4));
        vec3 c=mix(vec3(1.,.83,.52),vec3(.95,.46,.12),smoothstep(.5,8.5,r))*(.62+.30*blade*smoothstep(3.,6.,r)-.34*ring);c=mix(vec3(1.35,1.20,.90),c,smoothstep(1.2,3.2,r));c*=glass;
        float h=(.30*exp(-r*.115)+.42*exp(-max(0.,r-7.)*.42)*(1.-glass))*(.92+.08*sin(t*1.7));vec3 g=vec3(1.,.58,.22)*h*(1.-smoothstep(44.,63.,r));gl_FragColor=vec4(c+g,glass);}`}));
  eye.name='his eye';eye.renderOrder=3;
  // The beam: dust in it, thin; one looks through it.
  const strip=new THREE.PlaneGeometry(2,1,1,24),beam=new THREE.Mesh(strip,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,uniforms:more,
    vertexShader:`uniform vec4 dnSpot;uniform vec3 dnTo;varying vec2 u;varying vec3 w;varying float l;void main(){float k=position.y+.5;vec3 e=dnTo*${FAR.toFixed(1)}+vec3(0.,2.,0.),s=dnSpot.xyz,c=mix(s,e,k*k),a=normalize(e-s);float r=mix(dnSpot.w,${(8.5*BIG).toFixed(1)},k*k)*1.35;vec3 v=cameraPosition-c,x=normalize(cross(a,v));u=vec2(position.x,k*k);w=c+x*position.x*r;l=length(cross(a,cameraPosition-s))/dnSpot.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform float t;uniform sampler2D tiles;varying vec2 u;varying vec3 w;varying float l;void main(){float x=abs(u.x),g=exp(-x*x*5.5)*(1.-smoothstep(.8,1.,x)),d=length(cameraPosition-w),n=texture2D(tiles,vec2(w.x+w.z,w.y)*.021+vec2(t*.004,-t*.003)).r*.6+texture2D(tiles,vec2(w.x-w.z,w.y)*.07-t*.006).g*.4;
      float k=g*(.20+.55*n)*smoothstep(2.,14.,d)*smoothstep(.0,.012,u.y)*mix(.35,1.,smoothstep(.6,1.6,l))*.34;gl_FragColor=vec4(vec3(1.,.70,.36)*k,1.);}`}));
  beam.name='his beam';beam.renderOrder=5;for(const o of [head,eye,beam]){o.frustumCulled=false;scene.add(o);}
  if(bad.length)console.error('dark: the shaders of the small leg have changed: '+bad.join(' | '));
  return {wear:()=>scene.traverse(o=>{for(const m of [].concat(o.material||[]))wear(m);}),parts:{head,eye,beam}};
}
function darkRoomLevel(){
  const level=giantLevel(),{deg}=giantLeg,Q=darkRoom,spot=(f,y)=>{const w=level.wallAt(f,y);return [w.x,w.y,w.z];},first=level.stand(Q.START*deg,0,6,11.4).at(.62);
  first.yaw=Q.LOOK[0]*deg;first.pitch=Q.LOOK[1]*deg;level.LEDGES[level.SPOTS.ring]=first;
  const N=level.darkNight=darkNight(),to=N.TO.toArray(),eye=level.darkEye=darkEye({...Q,places:Q.STATIONS.map(([f,y])=>spot(f,y))}),build=level.buildScene;
  level.darkLight=q=>eye.lit(q,to);
  Object.assign(level,{name:'dark',title:'THE DARK ONES',goal:'Up, from light to light',note:'Test room: by night on the giant. Small black creatures sit in their cracks and fear every light. Stay in the light of his eye: it goes ahead and waits. Too long in the dark, and they pull your picks out, one after the other. The flash of your gun scatters them for 3 seconds.',start:first,course:11/* his walk (giant-room.js); he stands still in it: darkRoomPlay */,thornless:true,
    buildScene(scene,shared){const r=build(scene,shared);level.nightScene=darkNightScene(scene,level);return r;},
    demo:(scene,p,fight)=>darkRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  return darkOnes(level,Q.LIST,{taught:6,place:(q,u,v)=>spot(u/Q.M,v),out:(q,u)=>[Math.sin(u/Q.M*deg),0,-Math.cos(u/Q.M*deg)]});
}
function darkRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList,#giantGauge{display:none!important}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P|3)<.*?<\/span>/g,'');
  // He stands: his next step never comes.
  const C=room.course,step=C.step,eye=level.darkEye,N=level.darkNight;C.step=(dt,u)=>{C.due=99;step.call(C,dt,u);};let line='',dressed=false;
  return Object.assign(Object.create(room),{
    key(code){if(code==='Minus'){const r=room.key(code);C.to(level.course);eye.reset();return r;}if(code==='KeyG'||code==='Item:')return 'eat';/* (he does not move) */return code==='KeyQ'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){eye.step(dt,[p.x,p.y+1.2,p.z]);const S=eye.S;N.U.dnSpot.value.set(...S.at,S.r);N.step(dt);room.update(dt);line=darkRoom.LINE;if(level.hints[0]!==line)level.hints[0]=line;},
    view(camera){if(!dressed){dressed=true;level.nightScene.wear();}room.view(camera);}});
}
if(typeof module!=='undefined')module.exports={darkRoom,darkEye};
