'use strict';
// THE PICTURE OF HIS HIP (wheel-room.js): the rock, the machines (wheel-forms.js) in the light of the evening (wheel-sky.js), what grows there, lamps, dust, stones that hover where the rock has burst. Browser only.
// buildWheelScene(scene, shared, renderer, level); level.outside: {step(dt, play): what moves, view(camera, dt, play), puff(at, n, how): dust and crumbs, U}.
function buildWheelScene(scene,shared,renderer,level){
  const V=THREE.Vector3,M4=THREE.Matrix4,R=wheelRules,S=wheelShape,X=level.machine,K=level.crag,{min,max,abs,sin,cos,PI,hypot,exp,floor,sqrt,atan2,pow}=Math,TAU=2*PI,sky=wheelSky(scene,shared,renderer,level),{U,glsl}=sky;
  let seed=60606;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rand();
  // (The level's own light for what others put in: the picks' marks, chips: as the evening is.)
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:(x,y,z,n)=>[.9,.4,.8]};

  // ---------- how open a place lies ----------
  const ao=(F,x,y,z,n,k=1)=>{let o=0;for(const [h,w] of [[.16,.30],[.45,.34],[1.1,.30],[2.4,.22]]){const d=F(x+n[0]*h*k,y+n[1]*h*k,z+n[2]*h*k);o+=w*max(0,1-max(0,d)/(h*k));}return max(.12,1-o);};
  const dark=(g,F,M)=>{const p=g.attributes.position,n=g.attributes.normal,h=g.attributes.how;for(let i=0;i<p.count;i++)h.setZ(i,ao(F,p.getX(i),p.getY(i),p.getZ(i),[n.getX(i),n.getY(i),n.getZ(i)]));return g;};

  // ---------- iron, wood, rope ----------
  const metal=(o={})=>new THREE.ShaderMaterial({uniforms:{...U,moss:{value:o.moss??0},low:{value:o.low??0}},defines:{...o.chain?{CHAIN:1}:{},...o.wheel?{WHEEL:1}:{}},
    vertexShader:`attribute vec4 how;varying vec3 p,q,nW,nL;varying vec4 h;varying vec2 w;
      #ifdef CHAIN
        uniform vec2 sway;
      #endif
      void main(){q=position;nL=normal;h=how;w=uv;vec4 a=modelMatrix*vec4(position,1.);
      #ifdef CHAIN
        float k=clamp((${R.CHAIN.top.toFixed(2)}-position.y)/${R.FREE.toFixed(3)},0.,1.05);k=k*k*(1.35-.35*k);a.xz+=sway*k;
      #endif
      p=a.xyz;nW=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*a;}`,
    fragmentShader:glsl+`uniform sampler2D colorMap,rockNormal;uniform float moss,low;varying vec3 p,q,nW,nL;varying vec4 h;varying vec2 w;
      vec4 trit(vec3 v,vec3 k){return tex(v.zy)*k.x+tex(v.xz)*k.y+tex(v.xy)*k.z;}
      float grit(vec3 v,vec3 k){return dot(texture2D(colorMap,v.zy).rgb*k.x+texture2D(colorMap,v.xz).rgb*k.y+texture2D(colorMap,v.xy).rgb*k.z,vec3(.62));}
      vec3 pits(vec3 v,vec3 k){vec2 a=texture2D(rockNormal,v.zy).xy-.5,b=texture2D(rockNormal,v.xz).xy-.5,c=texture2D(rockNormal,v.xy).xy-.5;return vec3(0.,a.y,a.x)*k.x+vec3(b.x,0.,b.y)*k.y+vec3(c,0.)*k.z;}
      void main(){
        vec3 N=normalize(nW),L=normalize(nL),k=pow(abs(L),vec3(5.));k/=k.x+k.y+k.z;vec3 e=cameraPosition-p,v=normalize(e),s=q+h.w*17.3;float far=length(e),near=1.-smoothstep(10.,34.,far),close=1.-smoothstep(1.5,7.,far);int kind=int(h.x+.5);
        vec4 a=trit(s*.071,k),b=trit(s*.31,k),c=trit(s*1.13+.37,k),d=trit(s*3.7+.11,k);
        vec3 T=normalize(cross(vec3(0.,1.,.003),N)),B=cross(N,T),col;float rough,met,ao=h.z,edge=h.y*smoothstep(.22,.55,h.z),rel=1.;
        // Moss and what the rain leaves: on what looks up and lies still.
        float up=max(N.y,0.),green=moss*smoothstep(.60,.72,a.r*.44+b.r*.34+up*.30+(1.-ao)*.30-.03)*(kind==2?.35:1.);
        float wear=trit(vec3(s.x*.16,s.y*1.27,s.z*1.27),k).r;
        if(kind==0||kind==1){
          // Rust: dark scale, brown, bright where it flakes; on the smooth plates it only runs down from the edges.
          float m=a.r*.36+b.r*.36+c.r*.28,fl=smoothstep(.40,.62,b.g*.5+c.r*.5),run=smoothstep(.50,.70,trit(vec3(s.x*.9,s.y*.12,s.z*.9),k).r*.7+a.g*.35);
          vec3 r=mix(vec3(.034,.022,.017),vec3(.110,.055,.029),smoothstep(.34,.60,m));r=mix(r,vec3(.225,.098,.036),smoothstep(.54,.74,m+.12*(c.g-.4))*.85);r=mix(r,vec3(.27,.19,.12),smoothstep(.66,.80,b.r*.6+d.r*.4)*.45);r*=.72+.56*d.r;float g0=grit(s*.42,k),g1=grit(s*1.55+.3,k);r*=mix(1.,.34+1.22*g0,.85)*mix(1.,.42+1.10*g1,near);r=mix(r,r*vec3(1.30,1.02,.72),smoothstep(.52,.72,g1+.25*(c.r-.47))*.5*near);
          if(kind==0){
            // Scales of rust: here they have come off, darker and deeper; their rims are ragged.
            float off=smoothstep(.485,.535,b.r*.55+c.r*.33+d.r*.12);r*=mix(1.28,.70,off);r*=1.-.45*near*(1.-smoothstep(.0,.030,abs(off-.5)*.06+abs(b.r*.55+c.r*.33+d.r*.12-.51)));col=r;rough=.86-.14*fl;met=.10;
            float paint=smoothstep(.60,.68,a.g*.55+b.r*.45+.06*h.w);col=mix(col,vec3(.040,.062,.050)*(.7+.6*c.r),paint*.55);
            float bare=smoothstep(.34,.90,edge*(1.10-.95*smoothstep(.36,.60,c.r*.45+b.r*.35+wear*.2))+edge*.10);col=mix(col,vec3(.31,.255,.205)*(.45+.55*d.g+.35*wear),bare*.70);met=mix(met,.75,bare*.6);rough=mix(rough,.46,bare*.7);
          }else{
            col=mix(vec3(.018,.033,.029),vec3(.034,.060,.050),smoothstep(.3,.7,b.r))*(.86+.28*d.r);col=mix(col,vec3(.055,.135,.105),smoothstep(.60,.76,a.r*.5+c.g*.5+(1.-ao)*.12)*.55);rough=.30+.22*b.r+.10*d.g;met=.62;
            col=mix(col,r*.85,run*(.42+.30*(1.-ao)));rough=mix(rough,.8,run*.5);met=mix(met,.1,run*.6);float bare=smoothstep(.35,.9,edge*(1.1-.7*c.r));col=mix(col,vec3(.36,.38,.34),bare*.5);rel=.35;
          }
          #ifdef WHEEL
            // On the wheel: soot and grease in the roots of the teeth, tips rubbed pale, each part of its own tone; verdigris on the ring within.
            float r0=length(q.yz),own=fract(h.w*5.31);col*=mix(.80,1.22,own);
            if(r0>19.){float root=(1.-smoothstep(.3,2.6,abs(r0-21.75)+(b.r-.47)*1.6));col*=1.-.62*root*smoothstep(3.,14.,length(cameraPosition-p));float tip=smoothstep(23.9,25.1,r0+(c.r-.45)*1.6+(b.r-.47)*1.2);col=mix(col,vec3(.30,.245,.195)*(.45+.6*d.r+.5*wear),tip*smoothstep(.34,.62,wear*.7+c.r*.3)*.8);met=mix(met,.6,tip*.4);rough=mix(rough,.55,tip*.4);}
            else if(r0>9.4&&r0<12.){float v=smoothstep(.42,.60,a.r*.4+b.g*.45+c.r*.2);col=mix(col*.62,vec3(.075,.155,.120)*(.6+.8*d.r),v*.72);}
            else if(r0<17.5)col*=.74;
          #endif
          #ifdef CHAIN
            // Damp links, green with moss.
            float some=step(.62,h.w),g2=some*smoothstep(.40,.62,b.r*.5+c.r*.3+max(N.y,0.)*.4+(1.-ao)*.2);col=mix(col,mix(vec3(.030,.048,.012),vec3(.105,.125,.030),d.r),g2*.9);rough=mix(rough,.95,g2);met*=1.-g2;col*=mix(.8,1.25,fract(h.w*9.7));
          #endif
        }else if(kind==2){
          // Old boards, silver on top, brown in the cracks.
          vec4 g=tex(vec2(w.x*.055+h.w*7.7,w.y*1.55+h.w*3.1)),f=tex(vec2(w.x*.021+h.w*5.1,w.y*.62+h.w));float gr=g.r*.62+f.r*.38;col=mix(vec3(.085,.052,.031),vec3(.300,.205,.125),smoothstep(.28,.66,gr));col=mix(col,vec3(.300,.265,.220)*(.75+.5*gr),.52*smoothstep(.45,.7,f.g+.25*up));col*=1.-.72*smoothstep(.60,.72,tex(vec2(w.x*.034+h.w*2.9,w.y*2.6+h.w*9.)).g)*near;col*=.80+.35*fract(h.w*7.13);col=mix(col,col*vec3(1.25,1.12,.95),edge*.5);rough=.84;met=0.;
        }else if(kind==3){col=vec3(.50,.45,.38)*(.62+.5*tex(vec2(w.x*.04,w.y*3.1+h.w)).r);col=mix(col,vec3(.16,.075,.035),smoothstep(.52,.70,b.r*.6+c.r*.4)*.75);rough=.34+.25*c.r;met=.9;rel=.4;
        }else if(kind==8){
          // His armour: steel plates, dull, rust at the edges.
          float y=q.y;col=mix(vec3(.060,.066,.076),vec3(.170,.176,.190),smoothstep(.3,.7,b.r*.6+c.r*.4))*(.72+.5*fract(h.w*5.7));float run=smoothstep(.52,.70,trit(vec3(s.x*.8,s.y*.10,s.z*.8),k).r*.7+a.g*.35);col=mix(col,vec3(.135,.062,.028),run*.65);col=mix(col,vec3(.34,.33,.32),smoothstep(.4,.9,edge*(1.1-.8*c.r))*.6);rough=.52+.2*c.r;met=.55*(1.-run);rel=.5;
        }else if(kind==9){
          // Cut black stone, as in the walls of his armour.
          float g0=grit(s*.55,k),g1=grit(s*1.7+.4,k);col=mix(vec3(.030,.033,.037),vec3(.088,.090,.092),smoothstep(.3,.7,b.r*.5+c.r*.5))*(.35+1.1*g0)*(.5+.95*g1);col=mix(col,vec3(.20,.195,.185),smoothstep(.3,.9,edge*(1.1-.9*c.r))*.55);rough=.80;met=0.;
        }else if(kind==7){col=mix(vec3(.030,.050,.012),vec3(.120,.150,.036),d.r*.6+.4*fract(h.w*7.));rough=.95;met=0.;rel=.2;
        }else if(kind==4){col=vec3(.86,.50,.14)*(.6+.6*c.r);col=mix(col,vec3(.10,.07,.04),smoothstep(.56,.72,b.r*.5+d.r*.5)*.8);rough=.36+.3*d.r;met=.9;rel=.3;
        }else if(kind==5){float f=sin(w.x*46.+w.y*18.85)*.5+.5,g=tex(vec2(w.x*1.7+w.y*2.,w.y*3.+h.w)).r;f=mix(.62,f,near);col=mix(vec3(.085,.056,.032),vec3(.245,.172,.098),smoothstep(.0,.85,f)*(.45+.8*g));rough=.93;met=0.;N=normalize(N+T*(f-.5)*.5);
        }else{vec3 c6=vec3(5.2,2.05,.50)*h.w*(.90+.07*sin(t*6.1)+.03*sin(t*15.7));gl_FragColor=vec4(develop(c6*(1.-.45*c.g)),1.);return;}
        vec3 pit=(kind==0||kind==8||kind==1||kind==9)?pits(s*.62,k)*1.5*near+pits(s*2.1+.2,k)*1.5*close:vec3(0.);N=normalize(N+rel*(pit+(T*(b.r-.47)+B*(b.a-.42))*.34+(T*(c.g-.33)+B*(c.r-.47))*.42*near+(T*(d.r-.47)+B*(d.g-.33))*.36*close));
        if(green>0.){float g=trit(s*2.3,k).r;col=mix(col,mix(vec3(.030,.050,.012),vec3(.115,.135,.030),g),green*.94);rough=mix(rough,.95,green);met*=1.-green;}
                #ifdef CHAIN
          col*=mix(1.45,1.,smoothstep(.10,.24,dot(col,vec3(.4))));col=min(col,kind==5||kind==2?vec3(.25,.215,.17):vec3(.092,.068,.050)*(.45+1.1*wear));met*=.5;
        #endif
        gl_FragColor=vec4(develop(air(shine(p,N,v,col,clamp(rough,.12,1.),met,ao,sunlit(p,normalize(nW))),p)),1.);
      }`});
  const forms=wheelForms(K.DOOR,(y,z)=>{let x=4;while(x>-5&&level.stone(x,y,z)>.02)x-=max(.03,level.stone(x,y,z)*.7);return x;}),both=(x,y,z)=>min(level.stone(x,y,z),X.still(x,y,z)),AX=R.AXLE;X.set(0);
  dark(forms.wheel,(x,y,z)=>X.wheel(x,y+AX[1],z+AX[2]));dark(forms.still,both);
  {const T=[S.ON[0],0,S.ON[1]],W=S.WAY,Q=S.SIDE;dark(forms.rod,(s,y,p)=>X.rod(T[0]+W[0]*s+Q[0]*p,y,T[2]+W[1]*s+Q[1]*p));}
  const add=(g,m,o={})=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;if(o.group)o.group.add(e);else scene.add(e);sky.cast(e,o.vertex);return e;};
  const M={wheel:add(forms.wheel,metal({wheel:1})),still:add(forms.still,metal({moss:1})),rod:add(forms.rod,metal({moss:.5})),spring:add(forms.spring,metal()),chain:add(forms.chain,metal({chain:1}),{vertex:`uniform vec2 sway;void main(){vec4 a=modelMatrix*vec4(position,1.);float k=clamp((${R.CHAIN.top.toFixed(2)}-position.y)/${R.FREE.toFixed(3)},0.,1.05);k=k*k*(1.35-.35*k);a.xz+=sway*k;gl_Position=projectionMatrix*viewMatrix*a;}`}),claw:add(forms.claw,metal({moss:.4})),arm:add(forms.arm,metal()),link:add(forms.link,metal())};
  for(const k in M)M[k].matrixAutoUpdate=false;M.wheel.matrixAutoUpdate=false;
  // The rod's own axes: x along its way, y up, z to its right.
  const LAY=(x,y,z,sx=1)=>new M4().set(S.WAY[0]*sx,0,S.SIDE[0],x, 0,1,0,y, S.WAY[1]*sx,0,S.SIDE[1],z, 0,0,0,1);
  // The arm that drives the wheel: it stands on PIVOT, its head J is ARM m from there, from J the link (LINK m) reaches to the tooth.
  const PIVOT=[AX[0],4.5,-31],ARM=15,LINKS=12.9,TIP=22.9;
  function claws(t){
    const {n,s}=R.when(t),turn=R.turn(t)-n*R.STEP,go=(s-R.TOOTH.at)/R.TOOTH.T,back=R.ease(R.IN.at,R.IN.at+R.IN.T,s);
    // Where its tip is: with the tooth while it drives; as his leg goes back it slides over the next one, and falls in.
    let f=R.FIRST-7*R.STEP-.07,r=TIP;if(go>0){f+=min(turn,R.STEP);if(back>0){f-=back*R.STEP;r+=2.9*sin(PI*min(1,max(0,back*1.02)))**.7*(back<.985?1:0);}}
    const c=[AX[1]+r*sin(f),AX[2]+r*cos(f)],a=[PIVOT[1],PIVOT[2]],dy=c[0]-a[0],dz=c[1]-a[1],d=min(ARM+LINKS-.05,hypot(dy,dz)),x=(ARM*ARM-LINKS*LINKS+d*d)/(2*d),h=sqrt(max(0,ARM*ARM-x*x)),uy=dy/d,uz=dz/d,J=[a[0]+uy*x-uz*h*-1,a[1]+uz*x+uy*h*-1];
    const stand=(m,p,q)=>{const y=q[0]-p[0],z=q[1]-p[1],l=hypot(y,z),c=y/l,e=z/l;m.matrix.set(1,0,0,PIVOT[0]+(m===M.link?.0:-2.1),0,c,-e,p[0],0,e,c,p[1],0,0,0,1);};stand(M.arm,a,J);stand(M.link,J,c);
    // The one that holds: S.claw (wheel-rules.js) says how far it is lifted.
    const w=-2.383+X.S.claw,P=X.PIN,cy=sin(w),cz=-cos(w);M.claw.matrix.set(1,0,0,P[0],0,cy,-cz,P[1],0,cz,cy,P[2],0,0,0,1);
  }
  function place(t){
    const a=X.S.turn,c=cos(a),s=sin(a);M.wheel.matrix.set(1,0,0,0, 0,c,s,AX[1], 0,-s,c,AX[2], 0,0,0,1);M.rod.matrix.copy(LAY(S.ON[0]+S.WAY[0]*X.S.out,0,S.ON[1]+S.WAY[1]*X.S.out));
    const long=S.END-R.REACH-S.HEAD+X.S.out-.15;M.spring.matrix.copy(LAY(S.ON[0]+S.WAY[0]*.15,0,S.ON[1]+S.WAY[1]*.15,long));M.chain.matrix.makeTranslation(R.CHAIN.x,0,R.CHAIN.z);U.sway.value.set(X.S.sx,X.S.sz);claws(t);for(const k in M)M[k].matrixWorldNeedsUpdate=true;
  }

  // ---------- his rock ----------
  const stone=new THREE.ShaderMaterial({uniforms:U,vertexShader:'attribute vec3 how;varying vec3 p,nW;varying vec3 h;void main(){p=position;nW=normal;h=how;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:glsl+`uniform sampler2D colorMap,rockNormal;varying vec3 p,nW,h;
      vec3 tri(vec3 v,vec3 w){return texture2D(colorMap,v.zy).rgb*w.x+texture2D(colorMap,v.xz).rgb*w.y+texture2D(colorMap,v.xy).rgb*w.z;}
      vec3 bumps(vec3 v,vec3 w){vec2 a=texture2D(rockNormal,v.zy).xy-.5,b=texture2D(rockNormal,v.xz).xy-.5,c=texture2D(rockNormal,v.xy).xy-.5;return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c,0.)*w.z;}
      vec4 trit(vec3 v,vec3 w){return tex(v.zy)*w.x+tex(v.xz)*w.y+tex(v.xy)*w.z;}
      void main(){
        vec3 N=normalize(nW),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;vec3 e=cameraPosition-p,V=normalize(e);float far=length(e),near=1.-smoothstep(16.,60.,far),close=1.-smoothstep(2.5,10.,far);
        // The stone of the borders' room (edge-look.js), in this light: warm, paler and darker beds, the grain of a real rock; from afar the same rock again, four times as large.
        vec4 big=trit(p*.031,w),mid=trit(p*.13,w),fine=trit(p*.55+.3,w);vec3 X=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-4,0.,0.)),B=cross(N,X);float wide=smoothstep(9.,46.,far),huge=smoothstep(60.,220.,far);
        float bed=p.y*mix(.72,.20,huge)+big.r*5.+tex(p.xz*.021+p.y*.004).g*3.,layer=fract(bed),id=fract(sin(floor(bed)*12.98)*43758.5);
        vec3 a=mix(vec3(.47,.40,.315),vec3(.66,.565,.44),smoothstep(.25,.75,big.g*.55+mid.r*.4));a=mix(a,vec3(.52,.47,.41),.55*smoothstep(.45,.7,big.b*.5+mid.g*.4));a*=.86+.24*id;a*=.90+.22*fract(h.y*5.7);
        a*=.40+1.22*dot(tri(p*.31,w),vec3(.55));a*=mix(1.,.62+1.30*dot(tri(p*.083+.37,w),vec3(.55)),wide);a*=mix(1.,.62+1.30*dot(tri(p*.021+.11,w),vec3(.55)),huge);a*=.80+.40*dot(tri(p*1.1+.3,w),vec3(.333));
        a*=1.-.24*(1.-smoothstep(0.,.08,min(layer,1.-layer)))*near*smoothstep(.36,.6,mid.r+fine.g*.4);
        N=normalize(N+(X*(mid.r-.47)+B*(mid.a-.4))*1.25+(X*(fine.g-.32)+B*(fine.r-.47))*.75*near);
        if(close>0.){vec4 g=trit(p*1.05+.6,w);a*=1.+close*.42*(dot(tri(p*2.1+.1,w),vec3(3.))-1.);N=normalize(N+(X*(g.g-.32)+B*(g.r-.47))*.5*close+bumps(p*1.3+.4,w)*1.1*close);}
        N=normalize(N+bumps(p*.36,w)*mix(1.3,2.1,near)+bumps(p*.083+.37,w)*2.0*wide+bumps(p*.021+.11,w)*2.4*huge);
        float crack=1.-smoothstep(0.,.07,trit(p*.16+.2+.05*mid.rga,w).b),thin=1.-smoothstep(0.,.05,trit(p*.47+.7,w).b);a*=1.-(.30*crack+.12*thin*near);
        float e2=h.x+(mid.g-.32)*.8+(fine.r-.47)*.2,some=smoothstep(.36,.56,mid.r*.6+big.g*.4),joint=1.-smoothstep(.0,.26,e2);a*=1.-.50*joint*some;
        // Moss and lichen where it is damp and looks up; rust that has run down from the iron.
        float moss=(.30+.70*smoothstep(.34,.58,fine.g*.6+mid.a*.5))*smoothstep(.58,.80,mid.g*.35+fine.a*.38+max(0.,nW.y)*.58+big.a*.14);
        float spot=smoothstep(.60,.68,trit(p*.33+.15,w).r+(fine.r-.47)*.3);
        a=pow(a*1.42,vec3(2.2))*.80;a=mix(a,mix(vec3(.030,.046,.012),vec3(.110,.125,.032),fine.r),moss*.80);a=mix(a,mix(vec3(.17,.155,.075),vec3(.20,.085,.022),step(.6,big.a+.2*mid.r)),spot*.32*near);
        float wet=smoothstep(.56,.76,tex(vec2(p.x+p.z,p.y*.05)*.29).r*.7+big.r*.35)*(1.-max(nW.y,0.))*step(p.x,26.);a=mix(a,a*vec3(.62,.42,.28),wet*.55);
        gl_FragColor=vec4(develop(air(shine(p,N,V,a,.93,0.,h.z*(1.-.25*crack),sunlit(p,normalize(nW))),p)),1.);
      }`});
  function rock(mesh,F,o){const n=mesh.pos.length/3,N=new Float32Array(n*3),H=new Float32Array(n*3),q=[0,0,0];for(let i=0;i<n;i++){const x=mesh.pos[i*3],y=mesh.pos[i*3+1],z=mesh.pos[i*3+2],e=o.e;let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;N.set([a,b,c],i*3);const f=K.forms(x,y,z);H.set([f.edge*(o.k||1),f.id,o.open?o.open(x,y,z,[a,b,c]):.9],i*3);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('how',new THREE.BufferAttribute(H,3));g.setIndex(mesh.idx);return g;}
  {const m=caveMesh(K.field,level.stone),o=new THREE.Mesh(rock(m,level.stone,{e:.14,open:(x,y,z,n)=>ao(level.stone,x,y,z,n,1.5)}),stone);o.frustumCulled=false;scene.add(o);sky.cast(o);level.sceneStats={rock:m.idx.length/3};}
  // The rest of him, up, down and to the sides, of the same faces, coarser and coarser; each lies a little under the finer one before it.
  const wide=edgeRock.forms({size:46,out:5.2,tilt:.12,soft:1.1,seed:3}),ledges=edgeRock.forms({size:15,out:1.5,tilt:.14,soft:1.3,seed:5});
  function outer(box,hole,sink,wild){
    const C=box.cell,F=(x,y,z)=>{const s=K.skin(x,y,z);if(abs(s)>14)return s;const d=max(0,abs(y-34)-52,abs(z)-46,x-46,-x-9),k=R.ease(0,30,d);return s-K.forms(x,y,z).out*(1-wild)-(ledges(x,y,z).out*.9+(k>0?wide(x,y,z).out+2.2*k:0))*R.ease(0,14,d);},G=(x,y,z)=>{const h=max(abs(x-hole.x)-hole.a,abs(y-hole.y)-hole.b,abs(z-hole.z)-hole.c);return F(x,y,z)+(h<0?sink:sink*(1-R.ease(0,C*2.5,h)));};
    const f=K.grid(box,(x,y,z)=>G(x,y,z)+(max(abs(x-hole.x)-hole.a,abs(y-hole.y)-hole.b,abs(z-hole.z)-hole.c)<-C*1.6?40:0),9),m=caveMesh(f,f.at),o=new THREE.Mesh(rock(m,f.at,{e:C*.5,k:3,open:()=>.88}),stone);o.frustumCulled=false;scene.add(o);sky.cast(o);return F;}
  const B0=K.box,mid=(a,b)=>(a+b)/2,hole=b=>({x:mid(b.x0,b.x1),y:mid(b.y0,b.y1),z:mid(b.z0,b.z1),a:(b.x1-b.x0)/2-.4,b:(b.y1-b.y0)/2-.4,c:(b.z1-b.z0)/2-.4}),B1={x0:-34.2,x1:75,y0:-77.2,y1:145,z0:-124,z1:74.6,cell:1.4},B2={x0:-190,x1:170,y0:-440,y1:470,z0:-300,z1:190,cell:7};
  const outerF=outer(B1,hole(B0),.22,.25);outer(B2,hole(B1),1.6,.6);

  // (A stone that hovers: the same rock, its grain goes with it.)
  const floating=stone.clone();floating.uniforms=U;floating.vertexShader='attribute vec3 how;varying vec3 p,nW,h;void main(){p=(modelMatrix*vec4(position,1.)).xyz;nW=mat3(modelMatrix)*normal;h=how;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
  const life=wheelLife(scene,level,{sky,metal,stone,floating,coarse:outerF,renderer});let clock=0;
  level.outside={U,sky,M,life,puff:life.puff,step:(dt,play)=>life.step(dt,play),view(camera,dt,play){clock+=dt;place(play?play.t:0);sky.view(camera,dt,play&&play.M,play?play.t:0);life.view(camera,dt,play,clock);}};
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
  place(0);
}
