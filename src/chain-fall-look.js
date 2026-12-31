'use strict';
// HOW THE CHAIN AND WHAT HANGS ON IT LOOK (chain-fall.js): heavy grey timber, beaten iron eaten by rust, links as thick as a wrist; and what flies as it comes down: dust, stones, splinters.
// chainForm(S): the triangles of a bridge, in its own metres (pure: Node, too): every plank, every link, every piece of its beams is a bone of its own. chainArt(scene, level, S, base): draws it: draw(on, fro, dt). Its surface: old-kit.js.
// chainDust(scene, light, level, H): dust, stones, splinters of all chains on one of his parts, told in that part's metres: puff, toss, step(dt), view(camera, on), clear(). (Its dust: after the old mine's smoke, old-mine-blast.js.)
const chainForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot}=Math,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  // A link: a long ring of thick wire, its length along x, flat in x and y. thin: how far it is eaten away in one place (0..1).
  function link(b,K,pitch,r,t,thin=0){const h=pitch/2+r,w=r*2.15+.012,l=[],n=5,s=h-w;for(const [e,a0] of [[1,-PI/2],[-1,PI/2]])for(let i=0;i<=n;i++){const a=a0+PI*i/n;l.push([e*s+cos(a)*w,sin(a)*w*1.0,0]);}l.push(l[0].slice(),l[1].slice());
    K.rod(b,l,k=>{const i=k*(l.length-1),d=abs(i-n-.5);return r*(1-.62*thin*Math.exp(-d*d*.55))*(1+.05*sin(i*2.7+thin*3));},8,K.S.IRON,t,{caps:false});}
  function bridge(S){
    const K=oldKit,R=chainRules,b=K.bag(),{L,W,H_:H,planks,chain,RING,LAND}=S,rnd=R.dice((S.o.seed||1)*313+7),{wood,iron}=K,{WOOD,IRON,DARK}=K.S,T=R.T,LOW=R.LOW,SEG=max(5,Math.round(L/1.05)),BIT=L/SEG;
    const at=[1,1+SEG,1+SEG+planks.length],bones=at[2]+chain.n,seg=a=>1+max(0,min(SEG-1,Math.floor(a/BIT)));b.bone=0;
    const nail=(p,z,r=.034,h=.022)=>K.dome(b,p,z,r,h,IRON,iron(rnd(),.75),6);
    // ---------- what stays in the rock: the landings, the hinge's cheeks, the sill, the ring ----------
    const [LX,LY]=LAND,wall=-(H+S.gap),CS=cos(S.REST),SN=sin(S.REST);
    const block=(x,y,w,h,m)=>K.box(b,[x,y,(rnd()-.5)*.05],X,Y,Z,w,h,W+.12+rnd()*.10,WOOD,wood(rnd(),m),{chip:.05,seed:Math.floor(rnd()*99)}),strut=(x,y,z)=>{K.beam(b,[x,y,z],[x,y-1.55,wall-.25],.20,.24,Z,WOOD,wood(rnd(),.5));};
    for(const [x0,y,e] of [[-.10,T,-1],[LX-SN*T+.07,LY+T*CS,1]]){const w=(R.STAGE-.12)/2;for(let i=0;i<2;i++)block(x0+e*(w*(i+.5)+.005*i),y-.20-.012*i,w-.02,.40,.55);for(const z of [H-.35,-H+.35])strut(x0+e*.45,y-.38,z);
      // (An iron band over their edge, worn bright by feet.)
      K.box(b,[x0+e*.03,y-.12,0],X,Y,Z,.05,.27,W+.16,IRON,iron(rnd(),.62),{chip:.02,seed:3});for(const z of [-.42,-.14,.14,.42])nail([x0-e*.0,y-.10,z*W],[-e,0,0],.030,.02);}
    // The sill its far end strikes.
    K.box(b,[LX+SN*.2-.24,LY+LOW-.24,0],X,Y,Z,.42,.40,W+.30,WOOD,wood(rnd(),.5),{chip:.07,seed:8});for(const z of [H-.2,-H+.2])strut(LX-.24,LY+LOW-.40,z);
    for(const s of [-1,1]){const z=s*(H+.10);K.box(b,[-.22,-.06,z],X,Y,Z,.86,.52,.055,DARK,iron(rnd(),.8),{chip:.05,seed:4+s});K.turned(b,[0,0,z-.05*s],[0,0,s],[[.001,-.03],[.19,-.03],[.19,.09],[.15,.12],[.10,.12],[.09,.17],[.001,.18]].map(q=>[q[0],q[1],true]),14,IRON,iron(rnd(),.7));for(const [x,y] of [[-.55,.08],[-.55,-.20],[-.28,-.22],[-.28,.11]])nail([x,y,z+s*.028],[0,0,s]);}
    K.rod(b,[[0,0,-H-.10],[0,0,H+.10]],.062,10,DARK,iron(.3,.8));
    // The ring in the rock.
    {const [x,y,z]=RING,w=z-.20;K.box(b,[x,y,w+.02],X,Y,Z,.58,.58,.10,DARK,iron(.4,.85),{chip:.08,seed:21});for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])nail([x+i*.20,y+j*.20,w+.07],Z,.05,.04);K.rod(b,[[x,y,w],[x,y,w+.13]],.055,8,IRON,iron(.5,.8));K.loop(b,[x,y-.01,z],X,Z,.10,.10,.036,IRON,iron(.6,.8),12,7);}
    // ---------- its beams, piece by piece; what holds them together ----------
    const three=[-(H-.26),0,H-.26],ids=three.map(rnd);
    for(let i=0;i<SEG;i++){b.bone=1+i;const a0=i*BIT-(i?.012:.0),a1=(i+1)*BIT+(i<SEG-1?.012:-.02);three.forEach((c,k)=>K.beam(b,[a0,(LOW+.07)/2,c],[a1,(LOW+.07)/2,c],.30,.07-LOW,Y,WOOD,wood(ids[k],.30)));}
    const strap=(a,w=.17)=>{b.bone=seg(a);K.box(b,[a,LOW-.012,0],X,Y,Z,w,.032,W+.07,IRON,iron(rnd(),.68),{chip:.03,seed:5});for(const s of [-1,1])K.box(b,[a,(LOW+T)/2-.02,s*(H+.028)],X,Y,Z,w,T-LOW+.03,.032,IRON,iron(rnd(),.7),{chip:.03,seed:6});for(const c of three)for(const e of [-.045,.045])nail([a+e,LOW-.028,c+e*.8],[0,-1,0]);for(const s of [-1,1])nail([a,-.02,s*(H+.044)],[0,0,s]);};
    for(const k of [.24,.50,.76])strap(L*k);strap(L-.42,.24);
    // Two boards crosswise under it.
    for(const [a0,c0,a1,c1] of [[L*.26,-H+.3,L*.48,H-.3],[L*.52,-H+.3,L*.74,H-.3]]){b.bone=seg((a0+a1)/2);K.beam(b,[a0,LOW+.035,c0],[a1,LOW+.035,c1],.20,.055,Y,WOOD,wood(rnd(),.25));}
    // Long iron tongues from the hinge.
    b.bone=1;for(const c of three){K.beam(b,[-.02,LOW-.014,c],[min(BIT*1.0,1.5),LOW-.014,c],.15,.035,Y,IRON,iron(rnd(),.75));for(const a of [.28,.60,.92])nail([a,LOW-.034,c],[0,-1,0]);K.rod(b,[[0,0,c-.17],[0,0,c+.17]],.115,12,IRON,iron(rnd(),.72));K.beam(b,[0,LOW-.02,c],[0,.05,c],.15,.10,X,IRON,iron(rnd(),.8));}
    // Its iron shoe: what strikes first; and the eye the chain hangs in.
    b.bone=SEG;K.box(b,[L+.012,(T+LOW)/2-.01,0],X,Y,Z,.085,T-LOW+.05,W+.08,IRON,iron(.55,.6),{chip:.05,seed:11});for(const z of [-.44,-.22,0,.22,.44])for(const y of [-.14,.07])nail([L+.055,y,z*W],X,.038,.026);
    for(const s of [-1,1]){K.box(b,[L-.25,T+.008,s*(H-.24)],X,Y,Z,.52,.034,.44,IRON,iron(rnd(),.7),{chip:.06,seed:12+s});for(const [i,j] of [[-.17,-.13],[.17,-.13],[-.17,.13],[.17,.13]])nail([L-.25+i,T+.025,s*(H-.24)+j],Y);}
    {const [a,q]=S.EYE;K.box(b,[a,T+.012,0],X,Y,Z,.60,.05,.42,DARK,iron(.35,.8),{chip:.06,seed:14});for(const [i,j] of [[-.21,-.13],[.21,-.13],[-.21,.13],[.21,.13]])nail([a+i,T+.037,j],Y,.045,.034);K.loop(b,[a,q-.03,0],X,Y,.115,.125,.036,IRON,iron(.5,.8),12,7);}
    // ---------- its planks ----------
    planks.forEach((p,i)=>{b.bone=at[1]+i;const t=p.tilt,x=[cos(t),0,sin(t)],z=[-sin(t),0,cos(t)],long=W+p.ends[0]+p.ends[1],y=(.07+T)/2+p.low;K.box(b,[p.a,y,(p.ends[1]-p.ends[0])/2],x,Y,z,p.wide,.126,long,WOOD,wood(p.seed,.36),{chip:.10,bev:.014,seed:i*3+1});
      for(const c of three)for(const e of [-.09,.085])nail([p.a+e+t*c,y+.062,c+(p.seed-.5)*.05],Y,.019,.010);});
    // ---------- the chain ----------
    for(let j=0;j<chain.n;j++){b.bone=at[2]+j;const m=j===S.mark;link(b,K,chain.pitch,R.WIRE*(m?.98:1),iron(rnd(),m?.98:.62+.25*rnd()),m?1:rnd()*.25);}
    return {b,bones,at,SEG,BIT};
  }
  // A plate of his armour: old bronze gone green, a band of iron round it, a keel; a blunt point below. And the arm it hangs from.
  function plate(S){
    const K=oldKit,R=chainRules,b=K.bag(),{H_:H,h,chain,RING}=S,rnd=R.dice((S.o.seed||1)*313+7),{wood,iron}=K,{WOOD,IRON,DARK,BRONZE}=K.S,T=R.THICK/2,U=h-R.DIG,at=[1,2,2],bones=2+chain.n,wall=-S.arm;b.bone=0;
    const nail=(p,z,r=.045,q=.030)=>K.dome(b,p,z,r,q,IRON,iron(rnd(),.75),7),[,ry]=RING;
    // The arm: a beam out of the rock, a stay over it, iron round its end.
    K.beam(b,[0,ry+.30,wall-.5],[0,ry+.30,.34],.30,.34,Y,WOOD,wood(rnd(),.5));K.rod(b,[[0,ry+1.75,wall-.25],[0,ry+.42,-.12]],.045,8,DARK,iron(.4,.8));K.box(b,[0,ry+.30,.05],X,Y,Z,.35,.39,.30,IRON,iron(.5,.75),{chip:.05,seed:3});for(const s of [-1,1])for(const e of [-.08,.08])nail([s*.18,ry+.30+e,.05],[s,0,0]);
    K.box(b,[0,ry+1.78,wall+.03],X,Y,Z,.42,.42,.09,DARK,iron(.3,.85),{chip:.06,seed:9});K.loop(b,[0,ry+.02,0],Z,Y,.11,.12,.042,IRON,iron(.5,.8),12,7);
    // The plate.
    b.bone=1;const CUT=H*.42,low=-R.DIG+h*.20,wide=v=>v>=low?H-max(0,v-U+CUT)*.85:H*Math.pow(max(0,1-((low-v)/(low+R.DIG+.01))**2),.75),N=26,M=16,bend=z=>-.13*(z/H)**2,tone=[rnd(),.9,.52,.35];
    for(const s of [-1,1]){const rows=[];for(let i=0;i<=N;i++){const v=-R.DIG+(U+R.DIG)*i/N,w=max(.02,wide(v)),row=[];for(let j=0;j<=M;j++){const z=(j/M*2-1)*w,e=min(w-abs(z),U-v,v+R.DIG+.3),d=.010*(K.noise(z*3.1+9,v*3.1,s+5)-.5);const n=K.unit([s,0,s*.26*z/H/H]);row.push(K.v(b,[s*T+bend(z)+d*s,v,z],n,[z,v,e,BRONZE],tone));}rows.push(row);}for(let i=1;i<=N;i++)for(let j=1;j<=M;j++){const a=rows[i-1][j-1],c=rows[i-1][j],d=rows[i][j-1],e=rows[i][j];K.f(b,a,c,e);K.f(b,a,e,d);}}
    // Its rim.
    const rim=[];for(let i=0;i<=N;i++){const v=-R.DIG+(U+R.DIG)*i/N;rim.push([v,wide(v)]);}const loop=[...rim.map(([v,w])=>[v,w]),...rim.slice().reverse().map(([v,w])=>[v,-w])];for(let i=0;i<loop.length;i++){const [v,z]=loop[i],[v1,z1]=loop[(i+1)%loop.length],l=hypot(v1-v,z1-z);if(l<1e-4)continue;const n=[0,-(z1-z)/l,(v1-v)/l],o=[[v,z],[v1,z1]].flatMap(([a,c])=>[-1,1].map(s=>K.v(b,[s*T+bend(c),a,c],n,[s*T,a,.03,BRONZE],tone)));K.f(b,o[0],o[1],o[2]);K.f(b,o[1],o[3],o[2]);}
    // Bands of iron on both its faces, their nails.
    for(const s of [-1,1]){const on=(v,z,hh,w,t)=>K.box(b,[s*(T+.022)+bend(z),v,z],X,Y,Z,.045,hh,w,IRON,iron(t,.66),{chip:.02,seed:Math.floor(t*90)});on(U-.12,0,.17,(H-CUT*.75)*2,rnd());for(const v of [U*.62,U*.22])on(v,0,.14,H*1.9,rnd());for(const z of [-H+.09,H-.09])on((U-CUT+low)/2,z,U-CUT-low,.15,rnd());on(U*.45,0,U*.95,.13,rnd());
      for(const v of [U*.62,U*.22])for(let j=-3;j<=3;j++)nail([s*(T+.045)+bend(j*H*.28),v,j*H*.28],[s,0,0]);for(const z of [-H+.09,H-.09])for(let v=low+.15;v<U-CUT;v+=.33)nail([s*(T+.045)+bend(z),v,z],[s,0,0]);for(const z of [-.4,0,.4])nail([s*(T+.045)+bend(z),U-.12,z],[s,0,0]);}
    K.box(b,[0,U+.0,0],X,Y,Z,T*2+.10,.16,.50,IRON,iron(.4,.7),{chip:.05,seed:31});K.loop(b,[0,S.EYE[1]-.02,0],Z,Y,.115,.125,.042,IRON,iron(.5,.8),12,7);
    for(let j=0;j<chain.n;j++){b.bone=at[2]+j;const m=j===S.mark;link(b,K,chain.pitch,R.WIRE*(m?.98:1),iron(rnd(),m?.98:.62+.25*rnd()),m?1:rnd()*.25);}
    return {b,bones,at};
  }
  return {bridge,plate,link};
})();

// (Older, greyer than old-kit.js has it: a hundred years in the rain, thin threads and splits; its rust dark, not orange; his bronze as on the wall behind it: dark green, black where rain stood, brown runs down from every band.)
function aged(body,links){const m=body.mesh.material,at='if(dot(nl,to)<0.)nl=';m.fragmentShader=m.fragmentShader.replace(at,`if(s==12){vec4 h1=G(vec3(vQ.x*16.+id*31.,vQ.y*.9,id*17.),.55,w*14.),h2=G(vec3(vQ.x*47.,vQ.y*2.1+id*9.,id*5.),.55,w*40.);float th=h1.a*.45+h2.a*.55,soft=G(vec3(vQ.x*3.,vQ.y*.5,id*23.),.55,w*3.).a;
        col=mix(vec3(.046,.037,.029),vec3(.158,.136,.110),clamp((th-.30)*2.3,0.,1.))*(.62+.76*soft);col*=1.-.70*smoothstep(.375,.315,h1.a)*(1.-smoothstep(14.,50.,away));col=mix(col,vec3(.060,.040,.026),smoothstep(.48,.72,g1.a*.5+g2.a*.5)*.45);col=mix(col,vec3(.21,.175,.13)*(.6+.8*h2.a),smoothstep(.035,.0,e+.10*(g3.a-.45)+.06*(g2.a-.5))*.35);nl=normalize(n-(h1.xyz*.16+h2.xyz*.14)+t1.xyz*.18);gloss=0.;}
      else if(s==3){vec3 r=vec3(vP.z*.83+vP.y*.56,vP.y*.83-vP.z*.56,vP.x)+id*7.;vec4 h1=G(r,3.1,w),h2=G(r.yxz*1.31,.83,w);float runs=G(vec3(vP.z*5.+id*3.,vP.y*.30,.4),1.,w*5.).a,thin=G(vec3(vP.z*17.,vP.y*.55,.7),1.,w*17.).a;
        col=mix(vec3(.026,.044,.034),vec3(.082,.126,.092),clamp(.30+.75*(h1.a-.5)+.55*(h2.a-.5)+.35*(g3.a-.5)+.75*(t1.w-.42),0.,1.));col*=(1.-.62*smoothstep(.49,.63,h1.a*.62+runs*.38))*mix(.72,1.22,smoothstep(.34,.66,h2.a*.6+g2.a*.4));col=mix(col,mix(vec3(.050,.024,.012),vec3(.135,.062,.027),g3.a),smoothstep(.54,.70,runs*.55+thin*.30+h2.a*.15+.06*smoothstep(.12,.0,e))*.72);
        float rub=smoothstep(.030,.0,e+.10*(g3.a-.42)+.05*(g4.a-.5));col=mix(col,vec3(.30,.22,.12)*(.5+.6*t1.w),rub*.6);gloss=.16;bare=.3;nl=normalize(n-(g3.xyz*.10+g4.xyz*.10+h2.xyz*.22+h1.xyz*.10)+t1.xyz*.55);}
      else col*=vB>${(links-.5).toFixed(1)}?vec3(1.15,.98,.84):vec3(.62,.66,.72);${at}`);return body;}
function chainArt(scene,level,S,base){
  const T=THREE,M4=T.Matrix4,V=T.Vector3,{sin,cos,max,min,abs,PI}=Math,R=chainRules,f=chainForm[S.kind](S),skin=oldKit.skin({bones:f.bones,ropes:1,name:'the chain'}),own=skin.uniforms(),body=aged(skin.hang(scene,level,skin.geometry(f.b),own),f.at[2]),B=own.bones.value;
  const m=new M4(),k=new M4(),q=new T.Quaternion(),e=new T.Euler(),dir=new V(),y=new V(),z=new V(),c=new V(),one=new V(1,1,1),none=new M4().makeScale(0,0,0),fr=new M4();
  // What has come loose: planks that fly off: {p, v, q, w, t}.
  const loose=new Map();
  function flies(i,v,w){const p=S.planks[i],P=S.world([p.a,.12,0]);loose.set(i,{p:new V(...P),v:new V(...v),q:new T.Quaternion().setFromAxisAngle(new V(0,0,1),S.th),a:new V(...w).normalize(),w:Math.hypot(...w),t:0});}
  function draw(on,fro,dt=0){
    if(!on){body.put(null);return;}const {th,chain}=S,C=cos(th),D=sin(th);if(S.kind==='plate'){const o=S.world([0,0,0]),x=S.world([1,0,0]),u=S.world([0,1,0]),v=S.world([0,0,1]);B[1].set(x[0]-o[0],u[0]-o[0],v[0]-o[0],o[0],x[1]-o[1],u[1]-o[1],v[1]-o[1],o[1],x[2]-o[2],u[2]-o[2],v[2]-o[2],o[2],0,0,0,1);}else deck(C,D,dt);links(chain);body.put(fr.fromArray(fro).multiply(base));}
  function deck(C,D,dt){const planks=S.planks;
    // The deck: a along, b up from it; bent a little where it shakes.
    const lies=(a,b,r=0)=>{const h=S.bent(a),s=(S.bent(a+.1)-S.bent(a-.1))*5+r,A=a-b*D-h*D;return m.set(C,-D,0,0,D,C,0,0,0,0,1,0,0,0,0,1).multiply(k.makeRotationZ(s).setPosition(a,b+h,0)).multiply(k.makeTranslation(-a,0,0));};
    for(let i=0;i<f.SEG;i++)B[1+i].copy(lies((i+.5)*f.BIT,0));
    planks.forEach((p,i)=>{const K=B[f.at[1]+i],l=loose.get(i);if(p.off){if(l&&l.t<6){l.t+=dt;l.v.y-=R.G*dt;l.p.addScaledVector(l.v,dt);l.q.premultiply(q.setFromAxisAngle(l.a,l.w*dt));K.compose(l.p,l.q,one).multiply(k.makeTranslation(-p.a,-.12,0));}else K.copy(none);return;}
      if(l)loose.delete(i);K.copy(lies(p.a,p.up,p.r));if(p.roll)K.multiply(k.makeRotationX(p.roll));});}
  function links(chain){
    for(let j=0;j<chain.n;j++){const K=B[f.at[2]+j];if(j===chain.gone){K.copy(none);continue;}const a=chain.P[j],b=chain.P[j+1];dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();c.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
      // (Each stands crosswise to the next.)
      y.set(.18,.12,1);y.addScaledVector(dir,-y.dot(dir)).normalize();z.crossVectors(dir,y);const t=(j&1?PI/2:0)+.35*sin(j*2.3),u=cos(t),v=sin(t);K.set(dir.x,y.x*u+z.x*v,z.x*u-y.x*v,c.x,dir.y,y.y*u+z.y*v,z.y*u-y.y*v,c.y,dir.z,y.z*u+z.z*v,z.z*u-y.z*v,c.z,0,0,0,1);}
  }
  return {draw,flies,mesh:body.mesh,tris:f.b.I.length/3,bones:f.bones};
}

// ---------- what flies ----------
function chainGrain(){
  if(chainGrain.map)return chainGrain.map;const N=256,D=new Uint8Array(N*N*4),{floor,min,max,abs}=Math;let s=77191;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
  const lat=k=>{const l=new Float32Array(k*k).map(rnd);return (x,y)=>{const u=x*k,v=y*k,i=floor(u),j=floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(m,n)=>l[((n%k)+k)%k*k+((m%k)+k)%k];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b;};},L=[4,8,16,32,64,128].map(lat),L2=[5,11,23,47].map(lat);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;let f=0,w=.5,g=0,h=.5;for(const l of L){f+=w*l(u,v);w*=.52;}for(const l of L2){g+=h*(1-abs(2*l(u,v)-1));h*=.5;}const o=(y*N+x)*4;D[o]=255*max(0,min(1,(f-.5)*1.9+.5));D[o+1]=255*max(0,min(1,g));D[o+2]=128;D[o+3]=255*(L[5](u,v)*.6+.4*rnd());}
  const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return chainGrain.map=t;
}
function chainDust(scene,light,level,H){
  const T=THREE,V=T.Vector3,{random,min,max,exp,abs}=Math,A=(a,b)=>a+(b-a)*random(),mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t);},grain={value:chainGrain()};
  const all=new T.Group();all.matrixAutoUpdate=false;all.name='chain dust';scene.add(all);const sky=level.outside&&level.outside.sky,giant=level.world&&level.world.world&&level.body;
  const N=300,puffs=Array.from({length:N},()=>({t:9,life:0,p:[0,0,0],v:[0,0,0],far:-1})),pa=new Float32Array(N*4),pb=new Float32Array(N*3),pc=new Float32Array(N*2);let np=0;
  const g=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2);g.index=quad.index;g.setAttribute('position',quad.attributes.position);for(const [k,a,n] of [['at',pa,4],['look',pb,3],['dice',pc,2]])g.setAttribute(k,new T.InstancedBufferAttribute(a,n).setUsage(T.DynamicDrawUsage));
  const day=giant?'vec3 day(vec3 N,vec3 p){return skyCol*(.80+.35*N.y)+sunCol*.62*max(0.,dot(N,sun)*.6+.4)+fires(p,N)*1.4;}':sky?'vec3 day(vec3 N,vec3 p){return ambient(N)*1.5+SUNLIGHT*.30*max(0.,dot(N,sunAt)*.62+.38)+lamps(p,N)*.8;}':'vec3 day(vec3 N,vec3 p){return mix(vec3(.34,.33,.31),vec3(.80,.80,.76),N.y*.5+.5)+fires(p,N)*1.4;}';
  const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...light.U,oldGrain:grain},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec4 at;attribute vec3 look;attribute vec2 dice;varying vec2 u,g;varying vec3 k,wp,X,Y,Z;varying float fine;void main(){k=look;float a=dice.x*6.283+dice.y,c=cos(a),s=sin(a);u=position.xy;g=vec2(c*u.x-s*u.y,s*u.x+c*u.y)*.27+dice.x*7.3;
      vec4 w=modelMatrix*vec4(at.xyz,1.),v=viewMatrix*w;X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);Z=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);wp=w.xyz;float r=at.w,far=-v.z;fine=smoothstep(1.5,8.,far);v.xy+=position.xy*r;gl_Position=projectionMatrix*v;
      // (Drawn a little before where it is, so that no rock cuts a hard line into it; right before the eye it thins out.)
      vec4 q=projectionMatrix*vec4(v.xy,v.z+min(r*.8,max(0.,far-.5)),1.);gl_Position.z=q.z/q.w*gl_Position.w;k.x*=smoothstep(.3,1.7,far);if(look.x<=.002)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:light.glsl+`uniform sampler2D oldGrain;varying vec2 u,g;varying vec3 k,wp,X,Y,Z;varying float fine;${day}
      // k: how thick, how far eaten away, pale (sand 1 .. earth 0).
      void main(){float r=length(u);if(r>1.)discard;vec4 a=texture2D(oldGrain,g),b=texture2D(oldGrain,g*2.7+.3+k.y*.05),e=texture2D(oldGrain,g+vec2(.012,0.)),f=texture2D(oldGrain,g+vec2(0.,.012));float n=a.r*.62+b.r*.26+a.g*.16,body=1.-r*r,A=smoothstep(.0,.50,body*1.15+(n-.54)*(1.7+.7*k.z)-k.y*1.45)*k.x*smoothstep(0.,.25,1.-r);if(A<.004)discard;n=mix(.5,n,.45+.55*fine);
        vec2 l=u*.85+(vec2(a.r-e.r,a.r-f.r))*(2.+3.*fine);vec3 N=normalize(X*l.x+Y*l.y+Z*sqrt(max(.05,1.-dot(l,l)*.8)));vec3 c=mix(mix(vec3(.045,.034,.025),vec3(.115,.090,.066),n),mix(vec3(.095,.074,.052),vec3(.190,.152,.108),n),k.z)*day(N,wp);gl_FragColor=vec4(seen(c,wp)*A,A);}`}));
  mesh.frustumCulled=false;mesh.renderOrder=33;all.add(mesh);
  function puff(at,o){const q=puffs[np++%N];Object.assign(q,{t:-(o.wait||0),life:o.life||1.5,p:[...at],v:[...o.v],size:o.size,thick:o.thick??.6,pale:o.pale??.9,drag:o.drag??3,rise:o.rise??-.2,dice:random(),spin:A(-.5,.5)});return q;}
  // Stones, splinters, bits of iron.
  const lump=(()=>{const g=new T.IcosahedronGeometry(1,1),P=g.attributes.position,l=new Map();for(let i=0;i<P.count;i++){const k=[0,1,2].map(j=>P.array[i*3+j].toFixed(2)).join();if(!l.has(k))l.set(k,.62+.55*random());const s=l.get(k);P.setXYZ(i,P.getX(i)*s*1.15,P.getY(i)*s*.8,P.getZ(i)*s);}g.computeVertexNormals();return g;})(),
    chip=(()=>{const g=new T.BoxGeometry(2,.30,.20,3,1,1).toNonIndexed(),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),k=1-.85*Math.pow(abs(x),2.2);P.setXYZ(i,x*(1+.2*P.getZ(i)),P.getY(i)*k+.10*x*x,P.getZ(i)*k);}g.computeVertexNormals();return g;})();
  const kinds=[['stone',lump,70,'mix(vec3(.075,.054,.036),vec3(.20,.150,.098),n)','.95'],['wood',chip,60,'mix(vec3(.075,.055,.036),vec3(.24,.175,.110),n)','.9'],['iron',lump,10,'mix(vec3(.05,.028,.016),vec3(.17,.085,.04),n)','.6']].map(([name,geo,M,col,rough])=>{
    const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.U,oldGrain:grain},vertexShader:'varying vec3 wp,wn,ey,op;void main(){vec3 p=(instanceMatrix*vec4(position,1.)).xyz;op=position;vec4 v=modelMatrix*vec4(p,1.);wp=v.xyz;ey=cameraPosition-wp;wn=mat3(modelMatrix)*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*v;}',
      fragmentShader:light.glsl+`uniform sampler2D oldGrain;varying vec3 wp,wn,ey,op;void main(){vec3 N=normalize(wn),v=normalize(ey);if(dot(N,v)<0.)N=-N;float n=texture2D(oldGrain,op.xy*.35+op.z*.2).r;gl_FragColor=vec4(lit(wp,N,v,${col},${rough},.95),1.);}`}),m=new T.InstancedMesh(geo,mat,M);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.visible=false;all.add(m);
    return {name,m,N:M,next:0,l:Array.from({length:M},()=>({t:9,life:0,p:new V(),v:new V(),q:new T.Quaternion(),w:new V(),s:new V(1,1,1),lies:false}))};});
  function toss(kind,at,v,s,life=3,spin=14){const K=kinds[kind],b=K.l[K.next++%K.N];b.t=0;b.life=life;b.p.set(...at);b.v.set(...v);b.q.set(A(-1,1),A(-1,1),A(-1,1),A(-1,1)).normalize();b.w.set(A(-1,1),A(-1,1),A(-1,1)).multiplyScalar(spin);b.s.set(...s);b.lies=false;}
  const q4=new T.Quaternion(),ax=new V(),F=(x,y,z)=>api.F?api.F(x,y,z):H.F(x,y,z);
  function step(dt){
    for(const q of puffs){if(q.t>=q.life)continue;q.t+=dt;if(q.t<0)continue;const k=exp(-q.drag*dt);for(let j=0;j<3;j++){q.v[j]*=k;q.p[j]+=q.v[j]*dt;}q.p[1]+=q.rise*dt*min(1,q.t*1.5);}
    for(const K of kinds)for(const b of K.l){if(b.t>=b.life)continue;b.t+=dt;if(b.lies)continue;b.v.y-=15*dt;b.p.addScaledVector(b.v,dt);const w=b.w.length();if(w>.01)b.q.premultiply(q4.setFromAxisAngle(ax.copy(b.w).divideScalar(w),w*dt));
      const {x,y,z}=b.p,r=b.s.y*.8,d=F(x,y,z);if(d<r&&b.t>.05){const e=.1,a=[F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)],l=Math.hypot(...a)||1,n=a.map(v=>v/l),s=b.v.x*n[0]+b.v.y*n[1]+b.v.z*n[2];for(const [i,k] of [['x',0],['y',1],['z',2]]){b.p[i]+=n[k]*min(.3,r-d);if(s<0)b.v[i]-=1.35*s*n[k];}if(s<0){b.v.multiplyScalar(.6);b.w.multiplyScalar(.5);if(b.v.lengthSq()<.5&&n[1]>.6)b.lies=true;}}}
  }
  const order=puffs.map((_,i)=>i),eye=new V(),inv=new T.Matrix4(),m4=new T.Matrix4(),s3=new V();
  function view(camera,on){
    all.visible=on;if(!on)return;all.matrix.fromArray(H.fro);all.matrixWorldNeedsUpdate=true;eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv.fromArray(H.to));
    // (The farthest first.)
    let any=false;for(const q of puffs){q.far=q.t<q.life&&q.t>=0?(q.p[0]-eye.x)**2+(q.p[1]-eye.y)**2+(q.p[2]-eye.z)**2:-1;if(q.far>=0)any=true;}let n=0;
    if(any){order.sort((a,b)=>puffs[b].far-puffs[a].far);for(const i of order){const q=puffs[i];if(q.far<0)break;const t=q.t/q.life,k=1-exp(-q.t*4.2),r=mix(q.size[0],q.size[1],min(1,k*.72+t*.4));pa.set([q.p[0],q.p[1],q.p[2],r],n*4);pb.set([q.thick*min(1,q.t/.04+.2)*(1-ease(.55,1,t)),t*.20+t*t*.66,q.pale],n*3);pc.set([q.dice,q.spin*q.t],n*2);n++;}for(const k of ['at','look','dice'])g.attributes[k].needsUpdate=true;}
    g.instanceCount=n;mesh.visible=n>0;
    for(const K of kinds){let any=false;for(let i=0;i<K.N;i++){const b=K.l[i];if(b.t>=b.life){m4.makeScale(0,0,0);K.m.setMatrixAt(i,m4);continue;}any=true;K.m.setMatrixAt(i,m4.compose(b.p,b.q,s3.copy(b.s).multiplyScalar(min(1,(b.life-b.t)/.5))));}K.m.visible=any;if(any)K.m.instanceMatrix.needsUpdate=true;}
  }
  function clear(){for(const q of puffs)q.t=q.life=0;for(const K of kinds)for(const b of K.l)b.t=b.life=0;}
  clear();const api={puff,toss,step,view,clear,puffs,F:null};return api;
}
if(typeof module!=='undefined')module.exports={chainForm};
