'use strict';
// HOW THE SAILS OF ONE HERD LOOK (foe-sail.js; browser only): sailLook(scene, level, H): .view(camera, dt, on) each picture, .on(e): what happens. Each is one mesh, told anew in each picture (foe-sail-body.js: form), with a small shadow map of its own: for the shadow on itself, and on the rock under it.
// host: the great giant's world and cubes (his light, his night), or null: the small leg, its own sun.
const sailStuff=(()=>{
  // A small block of noise that repeats: xyz: which way it falls, a: how high.
  let map=null;const noise=()=>{if(map)return map;const N=32,{hash}=sailKit,H=new Float32Array(N*N*N),d=new Uint8Array(N*N*N*4),at=(x,y,z)=>H[((z+N)%N*N+(y+N)%N)*N+(x+N)%N],cell=(c,s)=>{const g=N/c,V=(i,j,k)=>hash((i+c)%c+s*31,(j+c)%c,(k+c)%c);return (x,y,z)=>{const i=x/g|0,j=y/g|0,k=z/g|0,e=t=>t*t*(3-2*t),u=e(x/g-i),v=e(y/g-j),w=e(z/g-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(V(i,j,k),V(i+1,j,k),u),m(V(i,j+1,k),V(i+1,j+1,k),u),v),m(m(V(i,j,k+1),V(i+1,j,k+1),u),m(V(i,j+1,k+1),V(i+1,j+1,k+1),u),v),w);};},a=cell(8,1),b=cell(16,2);
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++)H[i]=a(x,y,z)*.66+b(x,y,z)*.34;
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const q=[at(x+1,y,z)-at(x-1,y,z),at(x,y+1,z)-at(x,y-1,z),at(x,y,z+1)-at(x,y,z-1)];for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,127.5+q[j]*230));d[i*4+3]=H[i]*255;}
    map=new THREE.Data3DTexture(d,N,N,N);map.wrapS=map.wrapT=map.wrapR=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;};
  const HIM=`uniform mat4 here;uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    #define SUNC sunCol
    #define SKYC skyCol
    #define DARK night
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}`;
  // (The small leg's rock has this very light: giant-art.js.)
  const SUN=[.5013,.6016,-.6217],LEG=`uniform mat4 here;varying vec3 vF,vW;const vec3 sun=vec3(${SUN.join()});uniform float seen;const vec3 SUNC=vec3(1.22,1.02,.72),SKYC=vec3(.24,.30,.37);const float DARK=0.;
    float sunny(vec3 n){return seen;}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.17,.145,.105),SKYC,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}`;
  return {noise,HIM,LEG,SUN};
})();

function sailLook(scene,level,H){
  const {add,sub,mul,dot,cross,unit,len,mix,ease}=sailKit,{min,max,exp,abs,sin,cos}=Math,G=sailGlsl,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,M4=THREE.Matrix4,V3=THREE.Vector3,ONE=new M4(),ENV=host?sailStuff.HIM:sailStuff.LEG,U=host?host.cubes.U:{here:{value:ONE}},rnd=Math.random,SHOW=150;
  const FRO=new M4(),X=new M4(),inv=new M4(),v0=new V3(),sunV=new V3(),BIAS=new M4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  const stuff=(own,v,f,o={})=>{const q={side:THREE.DoubleSide,...o,uniforms:{here:U.here,...own},vertexShader:v,fragmentShader:f};if(!host)return new THREE.ShaderMaterial(q);Object.assign(q.uniforms,{eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat});const m=host.world.shader(q);m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;};
  const mesh=(g,m,order=0,name='sail')=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=order;o.visible=false;o.name=name;scene.add(o);return o;};
  // ---------- one of them ----------
  const N=21,WIDE=5.2,DEEP=16;
  function make(c){
    const B=c.body.form(),own={noiseMap:{value:sailStuff.noise()},selfMap:{value:null},selfMat:{value:new M4()},seen:{value:1},time:{value:0},core:{value:new V3()},at:{value:new V3()},big:{value:2.1},much:{value:0},deep:{value:DEEP-.1}};for(const k of ['red','run','beat','bare','shut','dead','inside'])own[k]={value:0};
    const g=new THREE.BufferGeometry(),live=(n,a,k)=>{const q=new THREE.BufferAttribute(a,k);q.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,q);return q;},P=live('position',B.P,3),Nn=live('normal',B.N,3),S=live('slack',B.S,2);g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(B.Q),4));g.setAttribute('tell',new THREE.BufferAttribute(new Float32Array(B.T),4));g.setIndex(new THREE.BufferAttribute(new Uint16Array(B.I),1));
    const body=mesh(g,stuff(own,G.VERT,G.FRAG(ENV))),D=1024,shade=new THREE.WebGLRenderTarget(D,D);shade.depthTexture=new THREE.DepthTexture(D,D,THREE.UnsignedIntType);own.selfMap.value=shade.depthTexture;
    const dark=new THREE.Scene(),lamp=new THREE.OrthographicCamera(-4,4,4,-4,.1,DEEP),twin=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:G.SHADE,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}));twin.frustumCulled=false;twin.matrixAutoUpdate=false;dark.add(twin);
    // Its shadow on the rock: a net laid on it where it falls, a few rows in each picture; shown when it is whole.
    const n=N,ng=new THREE.BufferGeometry(),A=k=>{const a=new THREE.BufferAttribute(new Float32Array(n*n*3),3);ng.setAttribute(k,a);return a;},nP=A('position'),nN=A('normal'),nW=A('w'),I=[];for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const e=j*n+i;I.push(e,e+1,e+n+1,e,e+n+1,e+n);}ng.setIndex(I);
    const fall=mesh(ng,stuff(own,G.NET,G.FALL(ENV),{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,blendEquation:THREE.AddEquation}),1,'sail shadow');
    const glow=mesh(new THREE.PlaneGeometry(2,2),stuff(own,G.GLOWV,G.GLOWF(ENV),{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),6,'sail glow');
    const net={row:-1,D:new Float32Array(n*n),o:null,a:null,b:null,s:null,on:false};
    function lay(s){// s: to the sun, in his part's frame
      if(net.row<0){const m=add(c.p,c.a,1.2),d=H.rock(m,mul(s,-1),26);if(!(d<26)){net.on=false;return;}net.s=s;net.a=unit(cross(s,[0,1,0]));net.b=cross(net.a,s);net.o=add(m,s,3);net.row=0;return;}
      const at=(i,j)=>add(add(net.o,net.a,(i/(n-1)*2-1)*WIDE),net.b,(j/(n-1)*2-1)*WIDE),ray=mul(net.s,-1),far=34;for(let k=0;k<2&&net.row<n;k++,net.row+=2)for(let i=0;i<n;i+=2)net.D[net.row*n+i]=min(1e6,H.rock(at(i,net.row),ray,far));
      if(net.row<n)return;net.row=-1;const D=net.D;for(let j=0;j<n;j+=2)for(let i=1;i<n;i+=2)D[j*n+i]=(D[j*n+i-1]+D[j*n+i+1])/2;for(let j=1;j<n;j+=2)for(let i=0;i<n;i++)D[j*n+i]=(D[(j-1)*n+i]+D[(j+1)*n+i])/2;
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,d=D[k],ok=d<far,p=sub(add(at(i,j),ray,(ok?d:far*.5)-.03),look.org);nP.setXYZ(k,...p);nW.setXYZ(k,i/(n-1)*2-1,j/(n-1)*2-1,ok?1:0);}
      const q=nP.array,g3=(i,j)=>{const k=(max(0,min(n-1,j))*n+max(0,min(n-1,i)))*3;return [q[k],q[k+1],q[k+2]];};for(let j=0;j<n;j++)for(let i=0;i<n;i++){let w=unit(cross(sub(g3(i+1,j),g3(i-1,j)),sub(g3(i,j+1),g3(i,j-1))));if(dot(w,ray)>0)w=mul(w,-1);nN.setXYZ(j*n+i,...w);}nP.needsUpdate=nN.needsUpdate=nW.needsUpdate=true;net.on=true;
    }
    const look={c,own,body,fall,glow,net,org:c.p.map(Math.round),still:0,lit:0,sun:1,all:[body,fall,glow],
      hide(){for(const o of look.all)o.visible=false;net.on=false;net.row=-1;},
      show(M,near,dt,now){
        const calm=c.st==='hangs'&&c.t>1.5;look.still=calm?look.still+1:0;const anew=!calm||near<25||look.still%4===1;
        // (Its numbers are told from a place that stays while it hangs, and else goes with it: never far.)
        if(len(sub(c.p,look.org))>200)look.org=c.p.map(Math.round);if(anew){c.body.form(look.org);P.needsUpdate=Nn.needsUpdate=S.needsUpdate=true;}
        X.makeTranslation(...look.org);for(const o of look.all)o.matrix.multiplyMatrices(M,X);twin.matrix.copy(body.matrix);body.visible=true;
        for(const k of ['red','run','beat','bare','inside'])own[k].value=c[k];own.shut.value=c.st==='wraps'?.75*c.inside:max(0,1-c.o/.5)*(c.st==='gathers'||c.st==='leaps'?.35:1);own.dead.value=c.st==='dies'?c.gone:0;own.time.value=c.body.clock;
        const h=c.body.heart();own.core.value.set(...h).applyMatrix4(M);own.at.value.copy(own.core.value);own.much.value=c.red*(.14+.24*c.beat)*c.bare*(1-c.inside);glow.visible=own.much.value>.004;
        // Its shadow map, from the sun.
        if(host)sunV.copy(host.world.U.sun.value).transformDirection(inv.copy(U.here.value).invert());else sunV.set(...sailStuff.SUN);
        const every=calm?(near<30?6:60):near<60?1:4;if(now%every===0||look.still===1){v0.set(...add(c.p,c.a,c.st==='hangs'?1.7:1)).applyMatrix4(M);lamp.position.copy(v0).addScaledVector(sunV,6);lamp.up.set(0,1,0);if(abs(sunV.y)>.95)lamp.up.set(1,0,0);lamp.lookAt(v0);lamp.updateMatrixWorld();lamp.matrixWorldInverse.copy(lamp.matrixWorld).invert();own.selfMat.value.copy(BIAS).multiply(lamp.projectionMatrix).multiply(lamp.matrixWorldInverse);const r=game.renderer,was=r.getRenderTarget();r.setRenderTarget(shade);r.clear();r.render(dark,lamp);r.setRenderTarget(was);}
        if(near<70&&(!calm||look.still%40<14||!net.on&&look.still%40<30)){inv.copy(M).invert();lay(v0.copy(sunV).transformDirection(inv).toArray());}
        fall.visible=net.on&&near<80;
        if(!host){if((look.lit-=dt)<=0){look.lit=calm?1:.12;const p=add(c.p,c.a,1.2);look.sun=H.open(add(p,mul(sailStuff.SUN,.6)),add(p,sailStuff.SUN,18),.05)?1:0;}own.seen.value+=(look.sun-own.seen.value)*min(1,dt*8);}
      },
      off(){for(const o of look.all){scene.remove(o);o.geometry.dispose();o.material.dispose();}twin.material.dispose();shade.depthTexture.dispose();shade.dispose();}};return look;
  }
  const looks=H.list.map(()=>null);
  // ---------- dust, crumbs, drops ----------
  const K=220,bits=[],puff=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const [a,b,c]=[0,1,2].map(()=>new THREE.InstancedBufferAttribute(new Float32Array(K*4),4));g.setAttribute('a',a);g.setAttribute('b',b);g.setAttribute('c',c);g.instanceCount=0;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{noiseMap:{value:sailStuff.noise()},day:{value:new V3(1,1,1)}},
      vertexShader:'attribute vec4 a,b,c;varying vec2 q;varying vec4 k,l;void main(){q=position.xy;k=b;l=c;vec4 e=modelViewMatrix*vec4(a.xyz,1.);float s=sin(b.y*6.+b.z*.4),d=cos(b.y*6.+b.z*.4);e.xy+=mat2(d,s,-s,d)*position.xy*a.w;if(c.w<.5)k.x*=smoothstep(.4,2.2,length(e.xyz));gl_Position=projectionMatrix*e;}',
      fragmentShader:`precision highp sampler3D;uniform sampler3D noiseMap;uniform vec3 day;varying vec2 q;varying vec4 k,l;void main(){float r=length(q);if(r>1.)discard;if(l.a>.5){float a=step(r,.72+.25*sin(atan(q.y,q.x)*3.+k.y*9.))*k.x;if(a<.02)discard;gl_FragColor=vec4(l.rgb*day*(.75+.35*q.y)*a,a);return;}
        float n=texture(noiseMap,vec3(q*.16+k.y*3.7,k.y+k.z*.05)).a*.6+texture(noiseMap,vec3(q*.42+k.y*1.7,k.y*2.+k.z*.08)).a*.4,a=(1.-smoothstep(.20,.95,r+(n-.5)*1.5))*k.x;if(a<.01)discard;gl_FragColor=vec4(l.rgb*day*(.80+.30*q.y+.3*(n-.5))*a,a);}`});return {o:mesh(g,m,5,'sail dust'),g,m,a,b,c};})();
  const O=H.list.length?H.list[0].spot.at.map(Math.round):[0,0,0],bit=o=>{if(bits.length>=K-4)bits.shift();bits.push({v:[0,0,0],r:.2,grow:0,a:.5,life:1,t:0,c:[.60,.50,.38],g:0,drag:2,hard:0,s:rnd()*9,...o});},some=k=>[(rnd()-.5)*2*k,(rnd()-.5)*2*k,(rnd()-.5)*2*k];
  const dust=(p,n,k,wide,c)=>{for(let i=0;i<k;i++)bit({p:add(p,some(wide)),v:add(mul(n,.5+1.5*rnd()),some(1.4)),r:.10+.15*rnd(),grow:.8+.7*rnd(),a:.30,life:.5+.6*rnd(),drag:2.6,g:.6,...c?{c}:null});},crumbs=(p,n,k,wide)=>{for(let i=0;i<k;i++)bit({p:add(p,some(wide)),v:add(mul(n,1+2.4*rnd()),some(1.8)),r:.012+.030*rnd()*rnd(),a:1,life:1.4,g:15,drag:.2,hard:1,c:rnd()<.5?[.46,.38,.28]:[.33,.27,.20]});};
  function on(e){
    const b=e.c.body,s=e.c.seat;
    if(e.type==='claps'){for(let i=0;i<3;i++)for(const k of [.35,.7,1]){const p=b.limb(i,k);dust(p,e.n,3,.25);crumbs(p,e.n,3,.2);}dust(e.at,e.n,8,.4);}
    else if(e.type==='peels')crumbs(e.at,e.n,8,.9);
    else if(e.type==='drops'||e.type==='shut')for(const p of s.hold){crumbs(p,s.n,4,.08);dust(p,s.n,2,.08);}
    else if(e.type==='stirs')for(let i=0;i<14;i++)bit({p:add(b.limb(i%3,.2+.7*rnd()),some(.15)),v:some(.4),r:.04+.06*rnd(),grow:.3,a:.26,life:.8+.6*rnd(),g:1.2});
    // (Old dry skin comes off where the ball struck; where its heart was, blood.)
    else if(e.type==='thud'){dust(e.at,e.n,e.how==='gun'?7:3,.05,[.66,.56,.46]);for(let i=0;i<(e.how==='gun'?10:4);i++)bit({p:e.at.slice(),v:add(mul(e.n,2+2*rnd()),some(1.6)),r:.012+.022*rnd(),a:1,life:1,g:7,drag:1.2,hard:1,c:[.58,.46,.36]});}
    else if(e.type==='dies'){const n=mul(e.d,-1);for(let i=0;i<16;i++)bit({p:add(e.at,some(.12)),v:add(mul(n,1.5+3*rnd()),some(1.8)),r:.10+.16*rnd(),grow:.9,a:.42,life:.4+.5*rnd(),drag:3,g:2,c:[.36,.030,.020]});for(let i=0;i<46;i++)bit({p:add(e.at,some(.10)),v:add(mul(n,2+4*rnd()),some(3)),r:.014+.034*rnd()*rnd(),a:1,life:1.6,g:12,drag:.4,hard:1,c:[.30,.020,.016]});}
  }
  // (Round your view as it lies on you: the dark of it.)
  let veil=null,shown=-1;const cover=k=>{k=Math.round(k*25)/25;if(k===shown||!veil&&!k)return;if(!veil){veil=document.createElement('div');veil.id='sailVeil';veil.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,#1a040200 8%,#1a0402c0 62%,#0c0201f0 100%)';document.body.insertBefore(veil,document.querySelector('main'));}veil.style.opacity=shown=k;};
  let turn=0;
  function view(camera,dt,on){
    const wait=!!(level.body&&level.body.S.wait),E=camera.position;turn++;FRO.fromArray(H.fro);let dark=0;
    H.list.forEach((c,i)=>{const l=looks[i]||(looks[i]=make(c));
      if(wait){/* (made ready behind the curtain, too small to be seen) */l.show(X.copy(FRO).multiply(new M4().makeScale(1e-4,1e-4,1e-4)).clone(),1,0,0);for(const o of l.all)o.visible=true;return;}
      const near=on&&c.st!=='off'?v0.set(...c.p).applyMatrix4(FRO).distanceTo(E):Infinity;if(near<SHOW){l.show(FRO,near,dt,turn+i);dark=max(dark,c.inside*(c.st==='wraps'?1:.6));}else l.hide();});cover(dark*.92);
    let n=0;for(let i=0;i<bits.length;){const q=bits[i];q.t+=dt;if(q.t>q.life){bits.splice(i,1);continue;}const k=exp(-q.drag*dt);for(let j=0;j<3;j++){q.v[j]*=k;q.p[j]+=q.v[j]*dt;}q.v[1]-=q.g*dt;q.r+=q.grow*dt*exp(-q.t*1.5);const u=q.t/q.life;puff.a.setXYZW(n,q.p[0]-O[0],q.p[1]-O[1],q.p[2]-O[2],q.r);puff.b.setXYZW(n,q.a*(q.hard?min(1,(1-u)*5):(1-u)*min(1,q.t*14)),q.s,q.t,0);puff.c.setXYZW(n,...q.c,q.hard);n++;i++;}
    if(wait){puff.a.setXYZW(0,0,0,0,1e-4);puff.b.setXYZW(0,.01,0,0,0);n=1;}puff.g.instanceCount=n;puff.o.visible=n>0&&(on||wait);if(n)puff.a.needsUpdate=puff.b.needsUpdate=puff.c.needsUpdate=true;puff.o.matrix.copy(FRO).multiply(X.makeTranslation(...O));const nk=host&&host.world.night?host.world.night.k:0,d=1-.80*nk;puff.m.uniforms.day.value.set(d,d*(1-.05*nk),d*(1+.10*nk));
  }
  // (Taken away for good: level.sails.set.)
  function off(){cover(0);if(veil)veil.remove();for(const l of looks)if(l)l.off();scene.remove(puff.o);puff.g.dispose();puff.m.dispose();}
  return {view,on,looks,bits,off,halt(){cover(0);}};
}
if(typeof module!=='undefined')module.exports={sailLook,sailStuff};
