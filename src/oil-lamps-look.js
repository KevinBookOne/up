'use strict';
// HOW THE OIL LAMP AND ITS FIRE LOOK (oil-lamps.js; browser only). The lamp: a round belly of thick green-gold glass, half full of oil that shines through, held by a net of bronze, a wide rim over it with three small open flames, three thin chains up to one ring, one long chain up to its hook. (The camps' lanterns are square, of iron, with a shut flame: veteran-camps.js.)
// oilArt(scene, L: oilLamp, light): draw(on, fro, t). oilFire(scene, light): begin(L), end(), draw(on, fro, t: s since the shot, P: the vines under it, clock): the flare, the oil that pours, flames, sparks, burning bits, ash, smoke: one mesh, all of it told by the clock.
function oilArt(scene,L,light){
  const {sin,cos,PI,max,min,hypot,round}=Math,R=oilRules.R*(L.o.size||1),M4=THREE.Matrix4,V=THREE.Vector3,root=new THREE.Group(),swing=new THREE.Group(),body=new THREE.Group();root.matrixAutoUpdate=false;root.name='oil-lamp';root.add(swing);swing.add(body);scene.add(root);
  const P=[],N=[],C=[],push=(g,c,m)=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i]);}for(let i=0;i<p.length/3;i++)C.push(...c);},done=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));P.length=N.length=C.length=0;return g;};
  const BR=[.30,.185,.075],DK=[.10,.075,.05],ring=(r,t,y,c=BR,sx=26)=>push(new THREE.TorusGeometry(r,t,7,sx),c,new M4().makeRotationX(PI/2).setPosition(0,y,0)),pipe=(a,b,r,c=BR)=>{const d=new V(...b).sub(new V(...a)),l=d.length();push(new THREE.CylinderGeometry(r,r,l,6),c,new M4().compose(new V(...a).addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()),new V(1,1,1)));};
  // The net: rings round the belly, ribs over it, a foot, the rim, three spouts for the flames.
  const RIM=R*.62,TOP=R*.80;for(const [y,k] of [[-.55,1],[0,1.15],[.45,1]])ring(R*Math.sqrt(1-y*y)*1.02,.013*k,R*y);for(let i=0;i<9;i++){const a=i/9*2*PI,l=[];for(let j=0;j<=9;j++){const e=-1.35+j/9*2.2;l.push([cos(e)*cos(a)*R*1.02,sin(e)*R*1.02,cos(e)*sin(a)*R*1.02]);}for(let j=1;j<l.length;j++)pipe(l[j-1],l[j],.0095);}
  push(new THREE.LatheGeometry([[.001,-1.24],[.09,-1.20],[.13,-1.06],[.30,-.98],[.34,-.93],[.001,-.90]].map(([x,y])=>new THREE.Vector2(x*R*1.1,y*R)),18),BR);push(new THREE.LatheGeometry([[.50,.76],[.92,.86],[.98,.93],[.92,.97],[.52,.88],[.50,.76]].map(([x,y])=>new THREE.Vector2(x*R,y*R)),26),BR);
  for(let i=0;i<3;i++){const a=i*2*PI/3+.5;push(new THREE.CylinderGeometry(.030,.020,.09,8),DK,new M4().makeTranslation(cos(a)*R*.98,R*.99,sin(a)*R*.98));pipe([cos(a+1.05)*R*.94,R*.93,sin(a+1.05)*R*.94],[cos(a+1.05)*.03,R*2.5,sin(a+1.05)*.03],.008,DK);}
  ring(.045,.012,R*2.6,DK,14);const net=done();
  // The long chain: a link flat, a link on edge.
  const n=max(2,round((L.o.chain-R*2.6)/.105)),link=new THREE.TorusGeometry(.036,.0105,5,9);link.scale(1,1.75,1);for(let i=0;i<n;i++)push(link.clone(),DK,new M4().makeRotationY(i%2?PI/2:0).setPosition(0,R*2.68+(i+.5)*.105,0));const chain=done();
  const metal=new THREE.ShaderMaterial({uniforms:light.U,vertexShader:'attribute vec3 color;varying vec3 wp,wn,c,o;void main(){c=color;o=position;vec4 v=modelMatrix*vec4(position,1.);wp=v.xyz;wn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*v;}',
    fragmentShader:light.glsl+`varying vec3 wp,wn,c,o;void main(){vec3 N=normalize(wn),v=normalize(cameraPosition-wp);float g=fract(sin(dot(floor(o*90.),vec3(12.9,78.2,37.7)))*43758.5),low=smoothstep(.1,-.35,o.y);vec3 a=mix(c,vec3(.06,.13,.10),.45*step(.62,g)*(1.-low*.5))*(.75+.4*g);// (Its own light stands in the middle of it: from there only a warm edge.)
      vec3 q=lit(wp,N,v,a*.34,.38,.9);gl_FragColor=vec4(q+vec3(.16,.06,.012)*pow(1.-max(dot(N,v),0.),2.),1.);}`});
  const U={...light.U,tip:{value:new THREE.Vector2()},burn:{value:1},clock:light.time},glass=new THREE.Mesh(new THREE.SphereGeometry(R*.985,30,20),new THREE.ShaderMaterial({uniforms:U,transparent:true,vertexShader:'varying vec3 wp,wn,o;void main(){o=position;vec4 v=modelMatrix*vec4(position,1.);wp=v.xyz;wn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*v;}',
    fragmentShader:light.glsl+`uniform vec2 tip;uniform float clock;varying vec3 wp,wn,o;void main(){vec3 N=normalize(wn),v=normalize(cameraPosition-wp);float edge=1.-max(dot(N,v),0.),y=o.y/${R.toFixed(3)},s=.16+dot(tip,o.xz)*2.2+.012*sin(clock*3.+o.x*22.),oil=smoothstep(s+.02,s-.02,y),line=1.-smoothstep(0.,.05,abs(y-s));
      // The oil: gold, brighter towards the flames, thick at its rim; over it only the glass.
      vec3 gold=mix(vec3(1.35,.62,.10),vec3(.42,.14,.015),smoothstep(.1,.95,edge))*(.62+.30*y+.10*sin(clock*7.));vec3 c=mix(vec3(.12,.15,.09)+vec3(.55,.34,.12)*edge,gold,oil)+vec3(1.,.72,.30)*line*.5;c+=vec3(1.,.95,.8)*pow(max(0.,dot(N,normalize(v+vec3(-.5,.8,.35)))),70.)*.9;
      gl_FragColor=vec4(seen(c*.72,wp),mix(.30+.45*edge,.96,oil));}`}));
  const fires=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);q.translate(0,.5,0);fires.index=q.index;fires.setAttribute('position',q.attributes.position);{const a=[];for(let i=0;i<3;i++){const g=i*2*PI/3+.5;a.push(cos(g)*R*.98,R*1.10,sin(g)*R*.98);}fires.setAttribute('at',new THREE.InstancedBufferAttribute(new Float32Array(a),3));fires.instanceCount=3;}
  const flames=new THREE.Mesh(fires,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:'attribute vec3 at;uniform float burn;varying vec2 u;varying float d;void main(){u=position.xy;d=at.x*31.;vec4 v=viewMatrix*modelMatrix*vec4(at,1.);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);v.xy+=vec2(position.x*.10,0.)*burn+up.xy*position.y*.19*burn;gl_Position=projectionMatrix*v;}',
    fragmentShader:'uniform float clock;varying vec2 u;varying float d;void main(){float y=u.y,x=u.x*2.+.22*y*sin(clock*9.+y*6.+d),w=.62*pow(max(0.,1.-y),.75)*smoothstep(-.02,.16,y),k=1.-smoothstep(w*.55,w+.04,abs(x));if(k<.01)discard;vec3 c=mix(vec3(1.,.42,.07),vec3(1.,.90,.55),smoothstep(.75,.1,y+abs(x)));gl_FragColor=vec4(c*k,k*.8);}'}));
  const cage=new THREE.Mesh(net,metal),rope=new THREE.Mesh(chain,metal);body.add(cage,glass,flames);swing.add(rope);for(const m of [cage,glass,flames,rope])m.frustumCulled=false;glass.renderOrder=6;flames.renderOrder=7;
  // What holds the chain, so long to the rock: a forged arm with a strut and a plate.
  function arm(l){const RU=[.17,.085,.05],box=(a,b,c,x,y,z,t=0)=>push(new THREE.BoxGeometry(a,b,c),RU,new M4().makeRotationX(t).setPosition(x,y,z));box(.13,.17,l+.55,0,.10,-(l+.55)/2+.17);box(.44,1.25,.10,0,-.32,-l+.02);pipe([0,-.78,-l],[0,.03,-l*.38],.045,RU);for(const x of [-.14,.14])for(const y of [-.82,-.32,.20])box(.07,.07,.07,x,y,-l+.09);ring(.055,.016,0,DK,12);const m=new THREE.Mesh(done(),metal);m.frustumCulled=false;root.add(m);}
  const m4=new M4(),e=new THREE.Matrix4();
  return {root,arm,draw(on,fro,t){
    root.visible=on;if(!on)return;const o=L.o,whole=L.state==='whole'||L.state==='new';
    // Everything hangs from its hook; x: along its side, z: out of the wall.
    e.makeBasis(new V(...o.side),new V(0,1,0),new V(...o.out)).setPosition(...L.top);root.matrix.fromArray(fro).multiply(e);root.matrixWorldNeedsUpdate=true;
    const ax=Math.asin(max(-.9,min(.9,L.x))),az=Math.asin(max(-.9,min(.9,L.z)));swing.rotation.set(-az,0,ax);const y=-o.chain*L.k;body.position.set(0,y,0);rope.position.set(0,y,0);glass.visible=whole;flames.visible=whole;U.tip.value.set(-ax*.5,-az*.5);
    // (Let down: what of the chain is still above its hook is wound up there.)
    rope.scale.y=L.k;if(!whole){body.rotation.z=min(.5,L.t*3)*Math.exp(-L.t*.5)*sin(L.t*5)+.25*min(1,L.t*4);}else body.rotation.z=0;}};
}

function oilFire(scene,light){
  const {min,max,hypot,ceil}=Math,F=130,SP=170,BIT=46,ASH=110,SM=34,POUR=26,FL=16,N=F+SP+BIT+ASH+SM+POUR+FL,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),at=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),how=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),out=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);
  g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('at',at);g.setAttribute('how',how);g.setAttribute('out_',out);g.instanceCount=N;const U={T:{value:-1},clock:light.time,from:{value:new THREE.Vector3()},land:{value:new THREE.Vector3()},wall:{value:new THREE.Vector3(0,0,1)}},V3=THREE.Vector3;
  const BURN=grabRules.BURN.toFixed(2),PT=oilRules.POUR.toFixed(2);
  // how: what it is, when it begins (s after the shot), dice, dice.
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec4 at,how;attribute vec3 out_;uniform float T,clock;uniform vec3 from,land,wall;varying vec2 u;varying float kind,age,a,b;
      void main(){
        u=position.xy;kind=how.x;a=how.z;b=how.w;float t=T-how.y,w=0.,h=0.;vec3 c=at.xyz,up=vec3(0.,1.,0.),side=normalize(cross(up,wall));age=-1.;
        if(kind<.5){// a flame, standing on what burns
          float life=${BURN}*(.72+.5*a);age=t/life;float s=smoothstep(0.,.16,age)*(1.-smoothstep(.55,1.,age));w=(.30+.26*b)*(.5+.5*s)*at.w;h=(.42+.62*a*a)*s*at.w;c+=out_*(.10+.06*b)+up*(h*.86-.10)+side*.05*sin(clock*3.+a*40.);if(s<.02)age=-1.;
        }else if(kind<1.5){// a spark
          float life=.7+1.1*b;age=t/life;c+=out_*(.12+.5*b*t)+up*(1.5+1.6*a)*t+side*(.28*sin(t*(3.+4.*a)+a*30.)+(a-.5)*.7*t);w=h=.013+.012*b;
        }else if(kind<2.5){// a burning bit that falls
          float life=1.5+.8*b;age=t/life;c+=out_*(.15+(.3+.7*b)*t)-up*(2.9*t*t-.6*a*t)+side*(a-.5)*1.1*t;w=h=.022+.026*b;
        }else if(kind<3.5){// ash
          float life=3.6+2.*b;age=t/life;c+=out_*(.2+.32*t*(.4+b))-up*(.42+.4*a)*t+up*.7*(1.-exp(-t*2.))+side*(.22*sin(t*(1.6+a)+a*20.)+(a-.5)*.5*t);w=.020+.016*b;h=w*(.35+.65*abs(sin(t*3.+a*9.)));
        }else if(kind<4.5){// smoke
          float life=3.2+1.6*b;age=t/life;c+=out_*(.4+.35*t)+up*(1.2*t)+side*(.3*sin(t*.9+a*12.)+(a-.5)*.7*t);w=h=.45+.55*t*(.6+.5*b);
        }else if(kind<5.5){// the oil that pours, burning
          float life=.42+.18*b;age=t/life;float k=clamp(age,0.,1.),x=k*k;c=mix(from,land+wall*.08,vec3(k,x,k))+side*(a-.5)*.16*k;w=.10+.07*b;h=w*1.7;
        }else{// the flare as it breaks
          float life=.55+.5*b;age=t/life;vec3 d=normalize(vec3(a-.5,b*.8-.05,fract(a*7.3)-.5));c=from+d*(1.-exp(-t*5.))*(.35+.45*b)+up*t*.7;w=(.16+.30*b)*(1.-.4*age);h=w*1.3;}
        if(age<0.||age>1.||T<0.){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec4 v=viewMatrix*modelMatrix*vec4(c,1.);vec3 y=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;y=length(y.xy)>.25?normalize(vec3(y.xy,0.)):vec3(0.,1.,0.);vec3 x=vec3(y.y,-y.x,0.);
        // (Never smaller than one can see: sparks and ash.)
        float far=-v.z;if(kind>.5&&kind<3.5){float m=max(1.,far*.0024/max(w,.001));w*=m;h*=min(m,2.);}
        v.xyz+=x*u.x*w+y*u.y*h;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform float clock;varying vec2 u;varying float kind,age,a,b;
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
      void main(){
        float r=length(u);
        if(kind<.5||kind>4.5){
          float y=u.y*.5+.5,s=clock*(2.3+a)+a*17.,n=no(vec2(u.x*2.1+a*9.,y*2.4-s))*.62+no(vec2(u.x*4.6-a*5.,y*5.-s*1.8))*.38,x=u.x+(n-.5)*.75*y,w=(1.-pow(y,1.35))*(.72+.25*n)*smoothstep(-.02,.42,y),k=1.-smoothstep(w*.10,w,abs(x)+max(0.,y-.55)*n*1.1);
          if(kind>4.5)k=max(0.,1.-r)*(.55+.9*n)*(1.-smoothstep(.6,1.,age));if(k<.015)discard;k=min(1.,k);
          float hot=k*(.98-.80*y)+(n-.5)*.42;vec3 c=mix(vec3(.62,.07,.008),vec3(1.,.36,.035),smoothstep(.08,.45,hot));c=mix(c,vec3(1.,.74,.20),smoothstep(.42,.78,hot));c=mix(c,vec3(1.,.95,.72),smoothstep(.80,1.05,hot));gl_FragColor=vec4(c*k,k*.52);
        }else if(kind<2.5){float k=pow(max(0.,1.-r),kind<1.5?.8:.6)*(1.-age*age);if(k<.02)discard;gl_FragColor=vec4(mix(vec3(1.,.30,.04),vec3(1.,.86,.45),k*(1.-age))*k*1.2,k*.9);}
        else if(kind<3.5){if(r>.85)discard;float k=smoothstep(0.,.06,age)*(1.-smoothstep(.75,1.,age)),e=max(0.,1.-age*3.5);gl_FragColor=vec4((vec3(.035,.032,.030)+vec3(.9,.22,.03)*e)*k,k*.85);}
        else{float n=no(u*1.7+a*20.+vec2(0.,-clock*.35))*.6+no(u*3.9+b*20.)*.4,k=pow(max(0.,1.-r),1.2)*smoothstep(.15,.75,n+.25*(1.-r))*smoothstep(0.,.12,age)*(1.-smoothstep(.35,1.,age))*.55;gl_FragColor=vec4(mix(vec3(.05,.045,.043),vec3(.22,.085,.03),max(0.,.55-age)*(1.-r))*k,k);}
      }`}));
  mesh.frustumCulled=false;mesh.renderOrder=20;mesh.visible=false;mesh.matrixAutoUpdate=false;mesh.name='oil-fire';scene.add(mesh);const T4=new THREE.Matrix4();let O=[0,0,0],end=0;
  return {mesh,
    begin(L){
      const P=L.P,X=Math.random,A=(a,b)=>a+(b-a)*X();O=P?P.o.at:L.land;T4.makeTranslation(...O);U.wall.value.set(...L.out);U.from.value.set(L.from[0]-O[0],L.from[1]-O[1],L.from[2]-O[2]);U.land.value.set(L.land[0]-O[0],L.land[1]-O[1],L.land[2]-O[2]);
      // Where it burns, and when: all over the vines; without any: a run of oil down the rock.
      const spots=[],R=grabRules;let long=0;const [a0,b0]=P?P.uv(L.land):[0,0],A0=P?max(-P.W,min(P.W,a0)):0,B0=P?max(-P.H,min(P.H,b0)):0;
      for(let i=0;i<F;i++){if(P){const n=ceil(Math.sqrt(F*P.W/P.H)),m=ceil(F/n),u=((i%n+X())/n*2-1)*P.W,v=((Math.floor(i/n)+X())/m*2-1)*P.H,g=P.art&&P.art.made?P.art.at(u,min(P.H,v)):(f=>f?[f.p[0]-O[0],f.p[1]-O[1],f.p[2]-O[2],...f.n]:[...P.place(u,v,0).map((q,j)=>q-O[j]),...P.n])(P.face(u,v)),t=oilRules.POUR+P.when(u-A0,v-B0);spots.push({p:g.slice(0,3),n:g.slice(3,6),t,s:1});long=max(long,t);}
        else{const y=-X()*X()*5,x=(X()-.5)*(.5+.12*-y),t=oilRules.POUR-y/2;spots.push({p:[L.o.side[0]*x,y,L.o.side[2]*x],n:L.out,t,s:.8});long=max(long,t);}}
      end=long+R.BURN+7;let k=0;const put=(kind,p,n,t,s=1)=>{at.setXYZW(k,p[0],p[1],p[2],s);out.setXYZ(k,n[0],n[1],n[2]);how.setXYZW(k,kind,t,X(),X());k++;},any=()=>spots[Math.floor(X()*spots.length)];
      for(let i=0;i<SM;i++){const s=any();put(4,s.p,s.n,s.t+A(-.3,R.BURN));}for(const s of spots)put(0,s.p,s.n,s.t,s.s);for(let i=0;i<SP;i++){const s=any();put(1,s.p,s.n,s.t+A(-.1,R.BURN));}for(let i=0;i<BIT;i++){const s=any();put(2,s.p,s.n,s.t+A(.6,R.BURN));}for(let i=0;i<ASH;i++){const s=any();put(3,s.p,s.n,s.t+A(.8,R.BURN+1.2));}
      for(let i=0;i<POUR;i++)put(5,[0,0,0],L.out,.32+i*.05+A(0,.05));for(let i=0;i<FL;i++)put(6,[0,0,0],L.out,i<9?A(0,.10):A(.1,.9));at.needsUpdate=how.needsUpdate=out.needsUpdate=true;},
    end(){end=0;},
    draw(on,fro,t){mesh.visible=on&&t>=0&&t<end;U.T.value=t;if(!mesh.visible)return;mesh.matrix.fromArray(fro).multiply(T4);mesh.matrixWorldNeedsUpdate=true;}};
}
