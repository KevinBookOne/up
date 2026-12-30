'use strict';
// HOW THE WAR BELL LOOKS (war-bell.js; forms and surface: old-kit.js, as all old things of the war on him): bronze gone brown and green, worn bright where it has been struck for years; round its waist the sign of his side, eight times: a standing stone that carries the sun on its raised arms. It hangs from a beaten iron arm, or in a frame of timber of which one leg is broken.
// warBellForm(b): all its corners (Node, too). warBellWave(b): the net that lies on the rock round it (Node, too). warBellLook(scene, level, b): one bell: view(camera, dt, on, clock), step(dt), struck(at: yours, q: what the stroke is worth).
const warBellForm=(()=>{
  const K=oldKit,{sin,cos,PI,max,min,hypot,abs}=Math,{S,add,sub,mul,unit,X,Y,Z}=K;
  // From the inside of its crown down to the lip, and up again outside: [half as wide, how high, how worn: 0 bright .. .3 dark].
  const LINE=[[.001,-.245,.3],[.09,-.25,.3],[.135,-.27,.3],[.158,-.33,.3],[.170,-.42,.3],[.190,-.52,.3],[.225,-.60,.25],[.275,-.665,.05],[.325,-.700,.03],[.345,-.720,.0],[.358,-.717,.0],[.360,-.700,.01],[.345,-.665,.02],[.312,-.622,.035],[.272,-.572,.055],[.244,-.51,.07],[.226,-.44,.075],[.214,-.36,.075],[.206,-.29,.08],[.199,-.245,.08],[.186,-.210,.09],[.158,-.186,.12],[.10,-.172,.2],[.001,-.168,.3]];
  const wide=y=>{for(let i=11;i<LINE.length-1;i++){const [r0,y0]=LINE[i],[r1,y1]=LINE[i+1];if(y>=y0&&y<=y1)return r0+(r1-r0)*(y-y0)/((y1-y0)||1);}return .2;};
  const green=[.45,.95,.33,.02],bright=[.55,.95,.20,0];
  // (worn: how bright what was put in since corner `from` is rubbed.)
  const worn=(b,from,e)=>{for(let i=from;i<b.Q.length/4;i++)b.Q[i*4+2]=typeof e==='function'?e(b.P[i*3],b.P[i*3+1],b.P[i*3+2]):e;};
  function bell(b,seed){
    b.bone=1;let k=b.P.length/3;K.turned(b,[0,0,0],Y,LINE.map(([r,y])=>[r,y]),44,S.BRONZE,green);
    // (Its lip has lost a piece; how worn each height is.)
    {const chip=seed*2.1%6.28,far=(x,z)=>abs(((Math.atan2(z,x)-chip)%6.283+9.425)%6.283-3.1416);for(let i=k;i<b.P.length/3;i++){const y=b.P[i*3+1],x=b.P[i*3],z=b.P[i*3+2];let e=.3;for(let j=0;j<LINE.length;j++)if(abs(LINE[j][1]-y)<.004&&abs(LINE[j][0]-hypot(x,z))<.02){e=LINE[j][2];break;}b.Q[i*4+2]=e;const c=far(x,z);if(y<-.69&&c<.16)b.P[i*3+1]+=.034*(1-(c/.16)**2);}}
    // Raised rings round it.
    for(const [y,r] of [[-.232,.0085],[-.252,.0055],[-.300,.006],[-.452,.006],[-.560,.0085],[-.582,.006],[-.652,.007]]){k=b.P.length/3;K.loop(b,[0,y,0],X,Z,wide(y)+.002,wide(y)+.002,r,S.BRONZE,bright,44,5);worn(b,k,.012);}
    // The sign: a stone, two arms, the sun.
    const on=(a,y,o=.004)=>{const r=wide(y)+o;return [cos(a)*r,y,sin(a)*r];};
    for(let i=0;i<8;i++){const a=i/8*2*PI+.2,put=(l,r)=>{const f=b.P.length/3;K.rod(b,l,r,5,S.BRONZE,bright);worn(b,f,.008);};put([on(a,-.436),on(a,-.372)],.0085);put([on(a-.10,-.352),on(a-.075,-.374),on(a,-.386),on(a+.075,-.374),on(a+.10,-.352)],.0058);const o=[];for(let j=0;j<=10;j++){const w=j/10*2*PI;o.push(on(a+cos(w)*.082,-.337+sin(w)*.0185));}put(o,.0050);put([on(a-.035,-.437),on(a+.035,-.437)],.0062);}
    // Its crown: two arches crossed, and the iron ring it hangs by.
    for(const d of [X,Z]){const l=[];for(let j=0;j<=10;j++){const w=PI*j/10;l.push([d[0]*cos(w)*.082,-.180+sin(w)*.125,d[2]*cos(w)*.082]);}k=b.P.length/3;K.rod(b,l,q=>.021-.004*sin(q*PI),7,S.BRONZE,green);worn(b,k,(x,y)=>y>-.10?.02:.12);}
    k=b.P.length/3;K.loop(b,[0,-.028,0],Z,Y,.036,.052,.0115,S.IRON,K.iron(.7,.5),16,6);worn(b,k,.10);
    // The clapper, and the end of rope it was once rung by.
    b.bone=2;k=b.P.length/3;K.rod(b,[[0,-.20,0],[0,-.46,.004],[0,-.62,0]],q=>.012+.003*q,7,S.IRON,K.iron(.35,.75));K.turned(b,[0,-.655,0],Y,[[.001,-.052],[.026,-.046],[.043,-.022],[.047,.004],[.038,.030],[.016,.047],[.001,.05]],12,S.IRON,K.iron(.6,.45));K.rod(b,[[0,-.70,0],[0,-.755,0]],.010,6,S.IRON,K.iron(.35,.8));K.loop(b,[0,-.768,0],X,Y,.017,.019,.0055,S.IRON,K.iron(.5,.7),10,5);
    b.bone=3;const rope=[];for(let j=0;j<=9;j++)rope.push([.006*sin(j*1.4),-.045*j,.006*cos(j*1.1)]);K.rod(b,rope,q=>.0135+.004*(q>.9?1:0),7,S.ROPE,[.5,.95,0,0]);K.rod(b,[[0,-.012,0],[0,.012,0]],.022,8,S.ROPE,[.4,.95,0,0]);for(let j=0;j<7;j++){const w=j*.9+seed;K.rod(b,[[.006,-.40,0],[.012*cos(w)+.004,-.44,.012*sin(w)],[.030*cos(w),-.475-.012*(j%3),.030*sin(w)]],.0032,4,S.ROPE,[.6,.95,0,0]);}
    b.bone=0;
  }
  // Out of the rock: an iron arm, a curved stay under it, a plate with four nails; its end is rolled up as smiths do.
  function arm(b,s,wall){
    const I=K.iron(.55,.42),D=K.iron(.35,.60),z=(x,y)=>wall(x*s,y*s)/s,Q=v=>[v[0]*s,v[1]*s,v[2]*s],L=l=>l.map(Q),z0=z(0,.12),z1=z(0,-.66),in_=.35/s;
    const bar=(l,w,h,t)=>K.sweep(b,L(l),[[-1,-.7],[-.7,-1],[.7,-1],[1,-.7],[1,.7],[.7,1],[-.7,1],[-1,.7]].map(([u,v])=>[u*h/2*s,v*w/2*s]),X,S.IRON,t);
    bar([[0,.13,z0-in_],[0,.135,z0*.6],[0,.125,z0*.25],[0,.115,.06]],.052,.078,I);
    {const l=[];for(let i=0;i<=16;i++){const w=-PI/2+i/16*PI*1.75,r=.082*(1-.55*i/16);l.push(Q([0,.197+sin(w)*r-.0,.060+cos(w)*r+.0*i]));}K.rod(b,l,q=>(.027-.013*q)*s,7,S.IRON,I);}
    {const l=[],a=[0,-.62,z1-in_],m=[0,-.56,z0*.55-.05],e=[0,.095,min(-.30,z0*.28)];l.push(a,[0,-.60,z1+.02]);for(let i=1;i<=9;i++){const t=i/9,u=1-t;l.push([0,u*u*-.60+2*u*t*m[1]+t*t*e[1],u*u*(z1+.02)+2*u*t*m[2]+t*t*e[2]]);}bar(l,.040,.046,D);
      const c=[0,-.03,z0*.62],o=[];for(let i=0;i<=20;i++){const w=PI*.4+i/20*PI*2.6,r=.115*(1-.72*i/20);o.push(Q([0,c[1]+sin(w)*r,c[2]+cos(w)*r]));}K.rod(b,o,q=>(.014-.004*q)*s,6,S.IRON,D);}
    // The plate, lying on the rock; what has been driven into it.
    {const a=[0,.27,z(0,.27)],e=[0,-.76,z(0,-.76)],y=unit(sub(a,e)),n=unit(K.cross(X,y)),m=add(mul(add(a,e),.5),n,.012),h=hypot(...sub(a,e));K.box(b,Q(m),X,y,n,.17*s,h*s,.055*s,S.IRON,D,{chip:.02,seed:3});for(const [x,q] of [[-.05,.44],[.05,.41],[-.05,-.42],[.045,-.45]])K.dome(b,Q(add(add(add(m,X,x),y,q*h),n,.026)),n,.024*s,.018*s,S.IRON,I);}
    // The eye it hangs in, clenched round the arm.
    K.box(b,Q([0,.118,0]),X,Y,Z,.078*s,.104*s,.060*s,S.IRON,I,{chip:.02,seed:5});K.rod(b,L([[0,.07,0],[0,.040,0]]),.015*s,7,S.IRON,I);K.loop(b,Q([0,.004,0]),X,Y,.034*s,.038*s,.0125*s,S.IRON,I,14,6);
  }
  // A frame of timber out of the rock; its right leg has been shot away: the beam hangs aslant.
  function frame(b,s,wall,seed){
    const w=(id,m)=>K.wood(id,m),z=(x,y)=>wall(x*s,y*s)/s,Q=v=>v.map(e=>e*s),beam=(a,c,t,id,o={})=>K.beam(b,Q(a),Q(c),t*s,t*s*.94,abs(unit(sub(c,a))[1])>.8?Z:Y,S.WOOD,w(id,.30),o),in_=.4/s;
    const A=[-.92,.235,.01],E=[.90,.075,-.01];beam(A,E,.165,.35,{torn:.05,seed});
    // Left: whole: a leg down to the rock, a tie back to it. Right: the tie; of its leg only two stumps.
    beam([-.77,.20,-.02],[-.86,-1.18,z(-.86,-1.18)-in_],.135,.62);beam([-.70,.225,.10],[-.72,.34,z(-.72,.34)-in_],.125,.48);beam([.70,.09,.10],[.70,.16,z(.70,.16)-in_],.125,.70);
    const f=[.88,-1.24,z(.88,-1.24)-in_],g=[.76,.04,-.02],m=k=>g.map((v,i)=>v+(f[i]-v)*k);beam(f,m(.60),.135,.52,{torn:.30,seed:seed+3});beam(g,[m(.27)[0]+.05,m(.27)[1],m(.27)[2]+.05],.13,.55,{torn:.26,seed:seed+7});
    // (Its last splinters.)
    for(let i=0;i<5;i++){const p=m(.60-.02*i),a=i*1.9+seed;K.rod(b,[p,[p[0]+.05*cos(a),p[1]+.09+.03*i,p[2]+.05*sin(a)]].map(Q),q=>(.016*(1-q*.85))*s,4,S.WOOD,w(.8,.1));}
    // Irons round the joints, the strap that carries the bell, rope wound round the left one.
    const I=K.iron(.5,.55),along=unit(sub(E,A)),up=unit(K.cross(Z,along)),at=k=>A.map((v,i)=>v+(E[i]-v)*k);
    for(const k of [.10,.90])K.box(b,Q(at(k)),along,up,Z,.055*s,.182*s,.182*s,S.IRON,I,{chip:.03,seed:7+k*10});const c=at(.505);K.box(b,Q(c),along,up,Z,.075*s,.186*s,.188*s,S.IRON,I,{chip:.02,seed:9});for(const e of [.05,-.05])K.dome(b,Q(add(add(c,up,e),Z,.094)),Z,.016*s,.012*s,S.IRON,K.iron(.7,.35));
    K.rod(b,[[0,c[1]-.08,0],[0,.040,0]].map(Q),.015*s,7,S.IRON,I);K.loop(b,Q([0,.004,0]),X,Y,.034*s,.038*s,.0125*s,S.IRON,I,14,6);
    for(let i=0;i<5;i++)K.loop(b,Q([-.785-.004*i,.085-.030*i,-.03]),X,Z,(.088+.003*(i%2))*s,(.086+.004*(i%2))*s,.0135*s,S.ROPE,[.5,.9,0,0],14,5);K.rod(b,[[-.70,-.03,.05],[-.68,-.12,.075],[-.685,-.25,.07],[-.67,-.36,.075]].map(Q),.0125*s,6,S.ROPE,[.4,.9,0,0]);
  }
  return Object.assign(function(b){const g=K.bag(),s=b.n.size,wall=(x,y)=>max(-4,b.wall(x,y));bell(g,b.n.seed);(b.n.hang?frame:arm)(g,s,wall,b.n.seed);return g;},{LINE,wide});
})();
// The net on the rock: rings of places round the foot, each where the rock really is there: row by row, a little in each step. -> {P, N, A: [how far, which way, 1: rock is there], I, rows: how many there are, step(): one more; true: done}.
function warBellWave(b){
  const R=warBellRules,{sin,cos,PI,hypot,max,min,abs}=Math,RINGS=26,ROUND=72,n=(RINGS+1)*(ROUND+1),P=new Float32Array(n*3),N=new Float32Array(n*3),A=new Float32Array(n*3),I=[],H=b.H,w=b.W,s=[w[2],0,-w[0]],D=new Float32Array(n),F=H.F;let row=0;
  const O=b.foot.map(Math.round),c=[b.foot[0],b.O[1]+R.MID*b.n.size,b.foot[2]];
  for(let j=0;j<RINGS;j++)for(let i=0;i<ROUND;i++){const e=j*(ROUND+1)+i;I.push(e,e+1,e+ROUND+1,e+1,e+ROUND+2,e+ROUND+1);}
  function place(j,i){const r=R.WAVE*(j/RINGS)**1.12,a=i/ROUND*2*PI,k=j*(ROUND+1)+i,q=[c[0]+s[0]*cos(a)*r,c[1]+sin(a)*r,c[2]+s[2]*cos(a)*r];
    // (Straight in from before the rock; from where the ring nearer by has found it.)
    const near=j?D[k-ROUND-1]:0;let t=near+2.2,d=null;for(let m=0;m<60&&t>near-4.5;m++){const v=F(q[0]+w[0]*t,q[1],q[2]+w[2]*t);if(v>=H.FAR-.01)break;if(v<.02){d=t;break;}t-=max(.03,min(.9,v*.85));}
    const p=[0,1,2].map(m=>q[m]+w[m]*(d??near)),e=.18,g=d===null?[w[0],0,w[2]]:[F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)],l=hypot(...g)||1;
    D[k]=d??near;for(let m=0;m<3;m++){P[k*3+m]=p[m]-O[m];N[k*3+m]=g[m]/l;}A[k*3]=r;A[k*3+1]=a;A[k*3+2]=d===null||d>near+2.1||j&&abs(d-near)>1.5?0:1;}
  return {P,N,A,I,O,RINGS,ROUND,get rows(){return row;},step(){if(row>RINGS)return true;for(let i=0;i<=ROUND;i++)place(row,i);row++;return row>RINGS;}};
}
function warBellLook(scene,level,b){
  const R=warBellRules,K=oldKit,{sin,cos,sqrt,max,min,exp}=Math,M4=THREE.Matrix4,V=THREE.Vector3,C=b.C,s=b.n.size,light=levelLight(level);
  const q_=new M4(),S=warBellLook.skin||(warBellLook.skin=K.skin({bones:4,ropes:1,thick:.014,name:'war bell'})),own=S.uniforms(),g=S.geometry(warBellForm(b)),body=S.hang(scene,level,g,own),B=own.bones.value,M=new M4(),FRAME=new M4(),x=new V(),y=new V(),z=new V(),q=new V();
  own.rw.value[0].w=-1;FRAME.makeBasis(x.set(...b.X),y.set(0,1,0),z.set(...b.N)).setPosition(...b.O);
  // ---------- the wave of dust: five thin skins over the rock, each a little higher ----------
  const W=warBellWave(b),SKINS=6,wg=new THREE.InstancedBufferGeometry(),U={...light.U,at:{value:-1},amount:{value:0},far:{value:R.WAVE},one:{value:new THREE.Matrix4()}};for(const [k,a] of [['position',W.P],['normal',W.N],['a',W.A]])wg.setAttribute(k,new THREE.BufferAttribute(a,3));wg.setIndex(W.I);wg.instanceCount=SKINS;
  const wave=new THREE.Mesh(wg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U,
    vertexShader:`attribute vec3 a;uniform float at,far;varying vec3 vP,vN,vL;varying vec4 vA;
      void main(){float l=float(gl_InstanceID)/${(SKINS-1).toFixed(1)},d=at-a.x,rise=.05+.62*exp(-d*d*.55)+.30*smoothstep(0.,1.5,d)*exp(-max(d,0.)*.28);vL=position;vA=vec4(a,l);vec3 p=position+normal*(.03+l*rise*(.55+.45*smoothstep(0.,2.5,a.x)));vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float at,amount,far;varying vec3 vP,vN,vL;varying vec4 vA;${light.glsl}
      float h_(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
      float n_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h_(i),h_(i+vec3(1.,0.,0.)),f.x),mix(h_(i+vec3(0.,1.,0.)),h_(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h_(i+vec3(0.,0.,1.)),h_(i+vec3(1.,0.,1.)),f.x),mix(h_(i+vec3(0.,1.,1.)),h_(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
      void main(){if(vA.z<.98)discard;float d=at-vA.x;if(d<-.9)discard;
        vec3 q=vL+vN*vA.w*.5;q-=normalize(vL+1e-3)*at*.35;float n=n_(q*1.5)*.5+n_(q*3.7+3.)*.3+n_(q*9.1+7.)*.2,edge=d+(n-.5)*2.0,crest=exp(-edge*edge*2.2),trail=smoothstep(-.1,.9,edge)*exp(-max(edge,0.)*.50);
        float a=(crest*.46+trail*.50)*smoothstep(.34,.78,n+.08*crest)*(1.-vA.w*.72)*amount*(1.-smoothstep(far*.45,far*.98,vA.x))*smoothstep(.15,1.1,vA.x);float off=distance(vP,cameraPosition);a*=smoothstep(.5,2.2,off)*mix(.36,.85,smoothstep(6.,24.,off));/* (from far off one must see it, too) */if(a<.004)discard;
        vec3 v=normalize(cameraPosition-vP);gl_FragColor=vec4(lit(vP+vN*.3,normalize(vN+vec3(0.,.35,0.)),v,vec3(.34,.245,.160)*(.75+.5*n),1.,1.),a);}`}));
  wave.frustumCulled=false;wave.matrixAutoUpdate=false;wave.visible=false;wave.renderOrder=6;wave.name='bell wave';scene.add(wave);const ORG=new M4().makeTranslation(...W.O);let ready=false,runs=-1;
  function step(dt){if(!ready){ready=W.step();if(ready||W.rows%6===0)for(const k of ['position','normal','a'])wg.attributes[k].needsUpdate=true;}if(runs>=0){runs+=dt;if(runs>R.LASTS)runs=-1;}}
  function struck(){while(!ready&&W.rows<9)W.step();for(const k of ['position','normal','a'])wg.attributes[k].needsUpdate=true;runs=0;}
  // ---------- how it hangs ----------
  function pose(){
    const X=sin(C.a[0]),Z=sin(C.a[1]);y.set(-X,sqrt(max(.05,1-X*X-Z*Z)),-Z);x.set(cos(C.turns),0,-sin(C.turns));x.addScaledVector(y,-x.dot(y)).normalize();z.crossVectors(x,y);B[1].makeBasis(x,y,z).scale(q.set(s,s,s));
    const a=sin(C.c[0]),c=sin(C.c[1]);y.set(-a,sqrt(max(.05,1-a*a-c*c)),-c);x.set(1,0,0).addScaledVector(y,-y.x).normalize();z.crossVectors(x,y);B[2].makeBasis(x,y,z).scale(q.set(s,s,s));q.copy(y).multiplyScalar(-.775*s);
    const d=sin(C.tail[0]),e=sin(C.tail[1]);y.set(-d,sqrt(max(.05,1-d*d-e*e)),-e);x.set(1,0,0).addScaledVector(y,-y.x).normalize();z.crossVectors(x,y);B[3].makeBasis(x,y,z).setPosition(q).scale(new V(s,s,s));
  }
  return {body,wave,W,g,step,struck,get corners(){return g.attributes.position.count;},
    view(camera,dt,on,clock){
      if(!on){body.put(null);wave.visible=false;return;}light.step();if(!light.tick)light.time.value=clock%1000;pose();M.fromArray(b.H.fro);body.put(q_.multiplyMatrices(M,FRAME));
      wave.visible=runs>=0;if(wave.visible){const r=R.front(runs);U.at.value=r;U.amount.value=min(1,runs*9)*(1-(runs/R.LASTS)**1.6);wave.matrix.multiplyMatrices(M,ORG);wave.matrixWorldNeedsUpdate=true;}},
    gone(){for(const m of [body.mesh,wave]){scene.remove(m);m.geometry.dispose();m.material.dispose();}body.put(null);}};
}
if(typeof module!=='undefined')module.exports={warBellForm,warBellWave,warBellLook};
