'use strict';
// WHAT STANDS ON HIS MEADOWS (?level=full; browser only): grass, ferns, bushes, stones, from right before you to some 190 m; without them a meadow is a smear of green. Sown on the cubes of rock as they come (look.js: levels 1, 2; middle.js: 3):
// the small ones on the finer cubes, seen only so far as one could tell them apart (reach), the large ones on the coarse, seen from everywhere. Always the same at the same place.
// giantMeadow(world, {pure, home, parts, trees}) -> {sow(cube, its face), mow(cube), view(), pairs: before and behind the edge of the near rock, as in trees.js}.
const giantMeadow=(world,o)=>{
  const kept9=[],none9=[];for(const q of o.keep||[])(kept9[q[0]]=kept9[q[0]]||[]).push(q);// FRAME: by part: with all his parts in one level there are many
  const {sin,cos,PI,min,max,floor,hypot,round}=Math,{giant}=world,{kit,own}=o.trees,J=giant.uniforms.joints.value.length,g=o.pure.grain,TAU=6.2831853;
  // KINDS: for each level: [what, how many on a square metre of meadow, from how high to how high (m), how far one sees it (m)].
  const SOW={1:[['grass',.95,.22,.48,46],['fern',.035,.25,.5,46],['stone',.020,.12,.40,46]],2:[['grass',.34,.42,.85,78],['bush',.012,.6,1.4,78],['stone',.006,.4,1.1,78]],3:[['grass',.055,.8,1.5,190],['bush',.008,1.3,3.4,190],['stone',.0024,.9,2.8,190]]};
  const frag=v=>v-floor(v),die=(a,b,c,k)=>frag(sin(a*12.9898+b*78.233+c*37.719+k*11.13)*43758.5453);

  // ---------- their shapes ----------
  // where: x, y, z (1 high); what: u, v on the sheet of leaves (trees.js), how much it leans with the wind; n: which way it looks (0: as the ground does).
  const shape=f=>{const p=[],w=[],n=[],i=[];f((c,uv,nn)=>{const b=p.length/3;c.forEach((q,k)=>{p.push(...q);w.push(...uv[k]);n.push(...(nn||[0,0,0]));});i.push(b,b+1,b+2,b,b+2,b+3);},p,w,n,i);const q=new THREE.InstancedBufferGeometry(),F=(k,a,s)=>q.setAttribute(k,new THREE.Float32BufferAttribute(a,s));F('position',p,3);F('what',w,3);F('normal',n,3);q.setIndex(i);q.instanceCount=0;return q;};
  const tile=(t,u,v)=>[(t%4+.01+u*.98)/4,((t>>2)+.01+v*.98)/4];
  const SHAPES={
    grass:shape(put=>{for(let k=0;k<4;k++){const a=k/4*PI+.3,c=cos(a),s=sin(a),x=(k%2?-1:1)*.16,z=(k>1?-1:1)*.16,W=.62,t=12+k%3;put([[x-c*W,-.06,z-s*W],[x+c*W,-.06,z+s*W],[x+c*W*1.05-s*.16,1,z+s*W*1.05+c*.16],[x-c*W*1.05-s*.16,1,z-s*W*1.05+c*.16]],[[...tile(t,0,1),0],[...tile(t,1,1),0],[...tile(t,1,0),1],[...tile(t,0,0),1]]);}}),
    fern:shape(put=>{for(let k=0;k<3;k++){const a=k/3*PI+.2,c=cos(a),s=sin(a),W=.85;put([[-c*W,-.05,-s*W],[c*W,-.05,s*W],[c*W-s*.4,.9,s*W+c*.4],[-c*W-s*.4,.9,-s*W+c*.4]],[[...tile(15,0,1),0],[...tile(15,1,1),0],[...tile(15,1,0),1],[...tile(15,0,0),1]]);}}),
    bush:shape(put=>{for(let k=0;k<15;k++){const e=k<2?.85:.75-k%4*.28,q=Math.sqrt(1-e*e)*.72,a=k*2.4,c=[cos(a)*q,.40+e*.38,sin(a)*q],n=[cos(a)*q*1.3,e*.8+.3,sin(a)*q*1.3],W=.40,b=k*1.7,X=[cos(b),.25*sin(k*3.1),sin(b)],Y=[-.3*sin(b),1,.3*cos(b)];put([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[0,1,2].map(i=>c[i]+(X[i]*x+Y[i]*y)*W)),[[0,1],[1,1],[1,0],[0,0]].map(([u,v])=>[...tile(6+k%2,u,v),.35+.4*c[1]]),n);}}),
    stone:(()=>{const s=new THREE.IcosahedronGeometry(1,2),P=s.attributes.position,p=[],n=[],w=[];for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let r=1;for(const [a,b,c,d] of [[.8,.5,.3,.74],[-.6,.7,.4,.70],[.1,.95,-.3,.62],[-.3,.2,-.9,.76],[.9,-.1,-.4,.80],[-.8,-.1,-.5,.78]]){const l=hypot(a,b,c),e=(x*a+y*b+z*c)/l;if(e*r>d)r=d/e;}p.push(x*r*.95,y*r*.75+.12,z*r*1.1);w.push(0,0,-1);}
      s.setAttribute('position',new THREE.Float32BufferAttribute(p,3));s.computeVertexNormals();const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',s.attributes.position);q.setAttribute('normal',s.attributes.normal);q.setAttribute('what',new THREE.Float32BufferAttribute(w,3));q.instanceCount=0;return q;})()};

  // ---------- how they look ----------
  // at: place (his units), how high (his units) | how: its joint, its own number, tone, how far one sees it (m) | up: which way the ground looks, where its level begins.
  const V=(stone)=>`#define HIM\n`+kit.still+kit.LIT+kit.AIR+`uniform mat4 joints[${J}];uniform vec3 lag[${J}];uniform float time;uniform vec4 ball;${giantAir.glsl/* AIR */}attribute vec4 at,how;attribute vec3 what,up;varying vec3 vW,vN,vT,vP,vGlow;varying vec2 vU;varying vec4 vI;
    void main(){int j=int(how.x+.5);mat4 M=modelMatrix*joints[j];float K=length(M[1].xyz),own=how.y;vec3 foot=(M*vec4(at.xyz,1.)).xyz,G=normalize(mat3(M)*up);float far=distance(foot,cameraPosition),s=at.w*(1.-smoothstep(.72,1.,far*(.9+.2*own)/how.w))*${stone?'1.':'(how.w<50.?mix(.62,1.,smoothstep(2.,14.,far)):smoothstep(.15,.34,far/how.w))'},R=s*K*1.6;
      #ifdef NEARSIDE
      bool gone=far-R>ball.w;
      #else
      bool gone=far+R<ball.w;
      #endif
      vec4 c=viewMatrix*vec4(foot,1.);if(gone||s<at.w*.02||c.z>R||abs(c.x*projectionMatrix[0][0])>-c.z+R*2.5||abs(c.y*projectionMatrix[1][1])>-c.z+R*2.5){gl_Position=vec4(0.,0.,2.,1.);return;}
      float a=own*6.2832,q=.75+.5*fract(own*7.7);mat2 T=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 p=position*vec3(q,1.,q),n=normal;p.xz=T*p.xz;n.xz=T*n.xz;vec3 Y=mix(G,M[1].xyz/K,${stone?'.3':'.6'});Y=normalize(Y);vec3 X=normalize(cross(Y,M[2].xyz)),Z=cross(X,Y);
      vec3 w=foot+(X*p.x+Y*p.y+Z*p.z)*s*K;vec3 N=dot(n,n)<.01?G:normalize(X*n.x+Y*n.y+Z*n.z);
      ${stone?'':'float b=what.z*what.z*s*K;w+=(vec3(sin(time*1.9+w.x*.31+w.z*.17),0.,cos(time*1.5+w.z*.29))*.07+lag[j]*3.)*b;{/* AIR: it lies down with the wind of his moves; pressed at the ground it spreads, lifted off it it stands up */float e=what.z,H=p.y*s*K;vec3 L=gustAt(foot,own,.8);float n=dot(L,G);vec3 S=(L-G*n)*1.55*e,o=X*p.x+Z*p.z,out0=o/(length(o)+.05);S+=out0*max(0.,-n)*1.1*e;w+=H*((Y+S)/sqrt(1.+dot(S,S))-Y)+G*H*e*max(0.,n)*.30-o*s*K*e*max(0.,n)*.5+shiver(own)*.035*b;}'}
      vW=w;vN=N;vP=position*s*K+own*50.;vU=what.xy;vI=vec4(${stone?'mix(.45,1.,smoothstep(-.1,.5,p.y))':'mix(.30,1.,clamp(position.y*1.3,0.,1.))'},lit(foot+G*4.+sun*5.,3.),how.z,own);float t=how.z;
      vT=${stone?'mix(vec3(.175,.150,.118),vec3(.260,.205,.140),own)':'what.z<-.5?vec3(1.):(t<1.?mix(vec3(.042,.070,.018),vec3(.128,.150,.048),t):mix(vec3(.150,.138,.060),vec3(.200,.170,.080),fract(t)))*(.85+.3*fract(own*3.3))'};vGlow=night>0.?nightGlow(foot,G):vec3(0.);airy(w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const F=(stone)=>`#define HIM\n`+world.glsl+kit.LIGHT+`uniform sampler2D sheet;uniform float dotAt;varying vec3 vW,vN,vT,vP,vGlow;varying vec2 vU;varying vec4 vI;
    void main(){side();vec3 N=normalize(vN),V=normalize(cameraPosition-vW),c=vT;float a=1.,thin=.0;
      ${stone?'float w0=max(-4.,log2(distance(cameraPosition,vW)*dotAt*24.)),j=floor(w0),m=smoothstep(.1,.9,w0-j),k=exp2(-j);vec4 g=grain(vP*1.3),e=mix(grain(vP*k),grain(vP*k*.5),m),e2=mix(grain(vP.zxy*k*.25),grain(vP.zxy*k*.125),m);N=normalize(N-g.xyz*.4-e.xyz*.4-e2.xyz*.5);c*=(.30+.5*g.a+.45*e.a+.45*e2.a);c=mix(c,vec3(.070,.098,.030)*(.4+1.1*e.a),smoothstep(.62,.80,N.y*.6+g.a*.45));'
      :'vec4 t=texture2D(sheet,vU);a=clamp((t.a-.5)/max(fwidth(t.a),.004)+.5,0.,1.);if(a<.12)discard;c=mix(c*mix(.34,1.60,t.r),vec3(.185,.160,.082)*(.35+t.r),t.g*.75);thin=.8*t.r;'}
      gl_FragColor=vec4(show(mix(lightOn(c,N,V,vI.x,vI.y,thin,vGlow),vAir.rgb,vAir.a)),a);}`;
  // (hither: what is only seen before the edge of the near rock, sown on the finer cubes: it is drawn once.)
  const pairs=[],lots={};for(const k in SHAPES)for(const hither of [true,false]){const st=k==='stone',q=SHAPES[k].clone();const l=[false,true].map(near=>{const like=()=>new THREE.ShaderMaterial({uniforms:own,defines:near?{NEARSIDE:1}:{},vertexShader:V(st),fragmentShader:F(st),side:st?THREE.FrontSide:THREE.DoubleSide,alphaToCoverage:!st}),m=new THREE.Mesh(q,typeof giantFast==='undefined'?like():giantFast.one('meadow'+st+near,like)/* FAST */);m.frustumCulled=false;m.renderOrder=st?0:1;m.userData.trees=true;m.visible=false;return m;});giant.group.add(l[0]);l[1].matrixAutoUpdate=l[1].matrixWorldAutoUpdate=false;pairs.push(l);lots[k+(hither?1:0)]={q,k,hither,pair:l,data:null,n:0};}

  // ---------- sowing ----------
  const sown=new Map();let dirty=false,wait=0;
  // (job: FAST: true: bit by bit (giantFast.later).)
  function sow(c,r,part=c.part,job=null){
    const list=SOW[c.level];if(!list||!r.pos)return true;if(job===true){const j={i:0,out:{},until:0};giantFast.later(until=>{j.until=until;return sow(c,r,part,j);},c,!!c.late);return;}const name=o.parts[part],H=o.home[part],{pos,nor,info}=r,n=pos.length/3,out=job?job.out:{},C=giantSkin.CELL[c.level],area=C*C*1.15;
    for(let i=job?job.i:0;i<n;i++){if(job&&!(i&63)&&performance.now()>job.until){job.i=i;return false;}const ny=nor[i*3+1];if(ny<.52||info&&info[i*4+3]>.5)continue;const x=pos[i*3]+c.x,y=pos[i*3+1]+c.y,z=pos[i*3+2]+c.z,X=round(x*4),Y=round(y*4),Z=round(z*4);let d=die(X,Y,Z,part+c.level*7),k=0;
      for(;k<list.length;k++){const m=list[k][1]*area*1.25;if(d<m)break;d-=m;}if(k===list.length)continue;const [what,,lo,hi,reach]=list[k];if(what!=='grass'&&(kept9[part]||none9).some(q=>hypot(x-q[1]*10,y-q[2]*10,z-q[3]*10)<(what==='stone'?11:7)))continue;
      const a=H[0]+x*.1,b=H[1]+y*.1,e=H[2]+z*.1,A=g(a/90,b/90,e/90),B=g(a/26+3,b/38+3,e/26+3),D=g(a/7+5,b/7+5,e/7+5),nz=nor[i*3+2],up=(ny*.958+nz*.287)*1.04,grow=up+.42*(A-.5)+.42*(B-.5)+.30*(D-.5);
      const patchy=what==='grass'?.13*(1-2*g(x/9.7+3,y/9.7,z/9.7+5)):0;if(what!=='stone'?grow+patchy<.60:grow<.35||ny>.97&&d%.01>.004)continue;if(typeof giantGap!=='undefined'&&giantGap.bare(name,x/10,y/10,z/10))continue;
      const t=die(X,Y,Z,3),h=(lo+(hi-lo)*t*t)*(what==='grass'?.75+.7*D:1),dry=g(x/23+9,y/23,z/23)*.6+D*.4;(out[what]=out[what]||[]).push(x/10,y/10-(what==='stone'?h*.02:0),z/10,h/10, part,die(X,Y,Z,5),dry>.56&&what==='grass'?1+die(X,Y,Z,6)*.98:min(.98,.15+.8*g(x/14,y/14,z/14+7)*(.6+.8*t)),reach, nor[i*3],ny,nz);}
    sown.set(c,out);if(fast)for(const k in out)out[k]=[k+(c.level<3?1:0),fast(k+(c.level<3?1:0)).put(out[k])];/* FAST */return dirty=true;}
  // FAST: only what is new goes to the card (else all of it, up to 1.5 MB, each time a cube comes).
  const fast=typeof giantFast!=='undefined'&&giantFast.on?key=>{const l=lots[key];return l.b||(l.b=giantFast.list(l.q,{at:[4,0],how:[4,4],up:[3,8]},11,key==='grass1'?49152:key==='grass0'?40960:4096,(a,i)=>{a[i+3]=-1;/* how high: none */}));}:null;
  function mow(c){if(fast&&sown.has(c)){const q=sown.get(c);for(const k in q)fast(q[k][0]).take(q[k][1]);}if(sown.delete(c))dirty=true;}
  function view(dt){if(fast){for(const key in lots){const l=lots[key],n=l.b?l.b.n:0;l.n=n;l.pair[0].visible=n>0&&!l.hither;l.pair[0].userData.close=n>0;}return;}/* FAST */wait-=dt;if(!dirty||wait>0)return;wait=.3;dirty=false;
    for(const key in lots){const l=lots[key],k=l.k,mine=c=>c.level<3===l.hither;let n=0;for(const [c,q] of sown)if(q[k]&&mine(c))n+=q[k].length;if(!l.data||l.data.length<n){l.data=new Float32Array(Math.ceil(n*1.5/11)*11+1100);const b=new THREE.InstancedInterleavedBuffer(l.data,11);b.setUsage(THREE.DynamicDrawUsage);l.q.setAttribute('at',new THREE.InterleavedBufferAttribute(b,4,0));l.q.setAttribute('how',new THREE.InterleavedBufferAttribute(b,4,4));l.q.setAttribute('up',new THREE.InterleavedBufferAttribute(b,3,8));l.b=b;l.q._maxInstanceCount=undefined;/* FAST: three.js keeps how many the first, smaller list had, and draws no more than that */}
      let i=0;for(const [c,q] of sown)if(q[k]&&mine(c)){l.data.set(q[k],i);i+=q[k].length;}l.b.clearUpdateRanges();l.b.addUpdateRange(0,n);l.b.needsUpdate=true;l.q.instanceCount=n/11;l.pair[0].visible=n>0&&!l.hither;l.pair[0].userData.close=n>0;l.n=n/11;}}
  return {sow,mow,view,pairs,lots,sown};
};
