'use strict';
// WHAT GROWS ON THE ROCK OF A PART'S ROOM (kit-art.js), and the glow of its lamps, as at his hip (wheel-life.js, from which it is taken): grass, ferns, vines. Browser only.
// partGrow(scene, level, sky): {view(camera)}. Only where the mechanism does not go, and not where it is dressed smooth.
function partGrow(scene,level,sky){
  const {U,glsl,corner}=sky,X=level.X,R=level.crag,rockAt=level.stone,B=R.box,{min,max,abs,hypot}=Math;
  let seed=13579;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rand();
  const grad=(F,x,y,z,e=.12)=>{const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];};
  // The rock from a place on, that way: {x,y,z,n} or null.
  function hit(F,x,y,z,d,far=40){let t=0;while(t<far){const q=F(x+d[0]*t,y+d[1]*t,z+d[2]*t);if(q<.02){const a=[x+d[0]*t,y+d[1]*t,z+d[2]*t];return {x:a[0],y:a[1],z:a[2],n:grad(F,...a)};}t+=max(.04,q*.7);}return null;}

  // ---------- the lamps' glow ----------
  {const L=sky.LAMPS,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),n=L.length,a=new Float32Array(n*4),b=new Float32Array(n);g.index=q.index;g.setAttribute('position',q.attributes.position);L.forEach((l,i)=>{a.set([l[0],l[1],l[2],l[3]*.16+.3],i*4);b[i]=.34+l[3]*.022;});
    g.setAttribute('at',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('how',new THREE.InstancedBufferAttribute(b,1));g.instanceCount=n;
    const e=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec4 at;attribute float how;varying vec2 u;varying float k;void main(){u=position.xy;vec3 d=cameraPosition-at.xyz;float l=length(d);k=how*smoothstep(.6,5.,l);vec4 v=viewMatrix*vec4(at.xyz+d/l*min(1.3,l*.3),1.);v.xy+=position.xy*at.w*(1.+l*.004);gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform float t;varying vec2 u;varying float k;void main(){float r=length(u),a=pow(max(0.,1.-r),2.6)*.75+.9*exp(-r*r*70.);gl_FragColor=vec4(vec3(1.,.50,.16)*a*k*(.94+.06*sin(t*6.1)),1.);}`}));
    e.frustumCulled=false;e.renderOrder=5;scene.add(e);}

  // ---------- grass, ferns, vines ----------
  // On rock: a tuft: [x,y,z, how long, n.., dice, kind]; a vine: where it hangs from.
  const tufts=[],vines=[],TW=9,VW=8,clear=(x,y,z)=>!X.whose(x,y,z,.35)&&R.sunk(x,y)<-.1&&!(level.barren&&level.barren(x,y,z))/* VINES */;
  const tuft=(x,y,z,n,len,kind)=>{if(clear(x,y,z))tufts.push(x,y,z,len,n[0],n[1],n[2],rand(),kind);},vine=(x,y,z,n,len)=>{if(clear(x,y,z)&&clear(x,y-len*.6,z+.1))vines.push(x+n[0]*.04,y,z+n[2]*.04,len,n[0],0,n[2],rand());};
  // On the ledges, thick at their backs and rims; on what looks up in the rock; in its seams.
  for(const q of R.ledges)for(let i=0;i<q.w*q.d*26;i++){const u=A(-1,1),v=A(-1,1),x=q.x+u*q.w*.5,z=q.z+v*q.d*.5,rim=max(abs(u),abs(v));if(rand()>.10+.9*rim**5)continue;const y=level.space.floorAt(x,z,q.y+.4,.3);if(!(abs(y-q.y)<.5))continue;tuft(x,y-.02,z,grad(rockAt,x,y,z),A(.08,.26)*(.5+.6*rim),rand()<.12?1:0);}
  const area=(B.x1-B.x0)*(B.y1-B.y0);for(let i=0;i<area*4.5;i++){const x=A(B.x0,B.x1),y=A(B.y0,B.y1),h=hit(rockAt,x,y,B.z1-.3,[0,0,-1],20);if(!h)continue;const up=h.n[1];if(up<.18&&rand()<.8)continue;const e=R.forms(h.x,h.y,0).edge;if(up<.4&&e>.30)continue;tuft(h.x,h.y,h.z,h.n,up>.4?A(.12,.36):A(.10,.26),rand()<(up>.35?.3:.2)?1:0);}
  for(const q of R.ledges)for(let i=0;i<q.w*9;i++){const x=q.x+A(-.5,.5)*q.w,h=hit(rockAt,x,q.y-A(.15,.6)*(q.h||1),B.z1-.3,[0,0,-1],20);if(h)vine(h.x,h.y,h.z,h.n,A(.3,1.6));}
  for(let i=0;i<area*.9;i++){const h=hit(rockAt,A(B.x0,B.x1),A(B.y0,B.y1),B.z1-.3,[0,0,-1],20);if(!h||h.n[1]>-.10)continue;vine(h.x,h.y,h.z,h.n,A(.4,2.2));}
  function field(shape,idx,all,w,near,vertex){
    const g=new THREE.InstancedBufferGeometry(),n=all.length/w,own=[new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),new THREE.InstancedBufferAttribute(new Float32Array(n),1)];g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(shape.length/4*3),3));g.setAttribute('a',new THREE.Float32BufferAttribute(shape,4));g.setIndex(idx);['at','nor','kind'].forEach((k,i)=>{own[i].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,own[i]);});
    const e=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:corner+vertex,fragmentShader:glsl+`varying vec3 c,p,g;varying float day;void main(){vec3 d=normalize(p-cameraPosition);float back=pow(max(dot(d,sunAt),0.),3.);gl_FragColor=vec4(develop(air(c*(ambient(g)*1.7+lamps(p,g)*.8+SUNLIGHT*day*(.22+.34*back)),p)),1.);}`}));e.frustumCulled=false;scene.add(e);let was=null;
    return {n,pick(c){if(was&&hypot(c.x-was[0],c.y-was[1],c.z-was[2])<1.5)return;was=[c.x,c.y,c.z];let m=0;for(let i=0;i<n;i++){const q=i*w;if((all[q]-c.x)**2+(all[q+1]-c.y)**2+(all[q+2]-c.z)**2>near*near)continue;for(let j=0;j<4;j++){own[0].array[m*4+j]=all[q+j];own[1].array[m*4+j]=all[q+4+j];}own[2].array[m]=w>8?all[q+8]:0;m++;}g.instanceCount=m;for(const b of own)b.needsUpdate=true;}};
  }
  const G=`attribute vec4 a,at,nor;attribute float kind;uniform vec3 flow;varying vec3 c,p,g;varying float day;float die(float x){return fract(sin(x*12.9898+nor.w*78.233)*43758.5453);}`;
  const grass=(()=>{const a=[],idx=[],B=13,Q=4;for(let i=0;i<B;i++){const b=a.length/4;for(let k=0;k<=Q;k++){a.push(i,k/Q,-1,0,i,k/Q,1,0);if(k){const q=b+k*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}}
    // (A fern: leaflets along its fronds.)
    for(let i=0;i<7;i++)for(let j=0;j<9;j++)for(const s of [-1,1]){const b=a.length/4,q=.14+j*.095;a.push(i,q,0,1,i,q+.05,s*.55,2,i,q-.02,s*.6,3,i,q+.03,s,4);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return field(a,idx,tufts,TW,46,G+`void main(){vec3 n=nor.xyz,X=normalize(cross(abs(n.y)>.8?vec3(1.,0.,0.):vec3(0.,1.,0.),n)),Y=cross(n,X);float h=die(a.x),k=die(a.x+9.),an=a.x*.571+h*2.,fern=step(.5,kind),leaf=step(.5,a.w),on=mix(1.-leaf,1.-(1.-leaf)*step(6.5,a.x),fern);
      vec3 r=normalize(n*(.55+.5*k)+vec3(0.,.42,0.)+(X*cos(an)+Y*sin(an))*(.34+.5*h)*(1.+.7*fern)),w=vec3(.10,0.,.16)+flow*.035;float l=length(w);w*=.7+.3*sin(t*2.6+at.x*.9+at.y*.7+nor.w*3.);
      float far=length(cameraPosition-at.xyz),s=a.y,len=at.w*(.62+.6*k)*(1.-smoothstep(34.,45.,far))*on*(1.+.35*fern);vec3 d=normalize(r+w*s*1.6+vec3(0.,-(.25+.65*fern)*s*s,0.));p=at.xyz+d*s*len+n*.01;
      vec3 e=normalize(cameraPosition-p),side=normalize(cross(d,e)+1e-5);g=normalize(n+vec3(0.,.5,0.));float wide=min(3.4,1.+max(0.,far-1.6)*.16),tone=die(3.7);
      vec3 green=mix(vec3(.055,.085,.018),vec3(.165,.150,.045),step(.52,tone)*(1.-fern)+.35*h);if(leaf>.5){float ww=.20*len*(1.05-s)*(.8+.3*k);p+=(side*a.z+d*(a.w<1.5?0.:a.w<2.5?.22:a.w<3.5?-.12:.06))*ww;c=green*vec3(.75,1.,.7)*(.65+.7*s);}
      else{p+=side*a.z*wide*mix(.0052,.0036,fern)*(1.-.82*s);c=green*(.35+1.0*s);}
      vec4 q=sunMat*vec4(at.xyz+n*.12+sunAt*.1,1.);day=step(q.z-.0006,texture2D(sunMap,q.xy).r);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`);})();
  const hanging=(()=>{const a=[],idx=[],Q=12;for(let i=0;i<=Q;i++){a.push(i/Q,-1,0,0,i/Q,1,0,0);if(i){const q=i*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}let s0=77;const r=()=>((s0=Math.imul(1664525,s0)+1013904223>>>0)/4294967296);
    for(let j=1;j<=64;j++){const side=r()<.5?1:-1,b=a.length/4,q=.32+.62*r(),s=(j-.5+1.6*r())/67,o=(r()-.5)*.05,w=.7+.6*r();a.push(s,side*.004+o,.012*q,1,s,side*.036*q+o,.040*q*w,1,s,side*.030*q+o,-.036*q*w,1,s,side*.085*q+o,-.030*q,1);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return field(a,idx,vines,VW,75,G+`void main(){vec3 n=nor.xyz,W=normalize(vec3(-n.z,0.,n.x)+1e-4);float far=length(cameraPosition-at.xyz),s=a.x,len=at.w*(1.-smoothstep(58.,74.,far)),big=1.+max(0.,far-1.6)*.075;vec3 w=vec3(.05,0.,.09)*(.6+.4*sin(t*1.7+at.z+nor.w*6.))+flow*.05;
      vec3 d=normalize(vec3(0.,-1.,0.)+w*(.4+s)*1.6);p=at.xyz+d*s*len+n*(.05+.05*s)*len*.4+W*sin(s*7.+nor.w*40.)*.022*len*s;vec3 e=normalize(cameraPosition-p),side=normalize(cross(d,e)+1e-5);
      vec3 green=mix(vec3(.022,.042,.010),vec3(.070,.082,.020),fract(nor.w*7.3));if(a.w>.5){float on=step(fract(sin(s*91.7+nor.w*77.)*4375.5),.8);p+=(side*a.y+d*a.z)*on*(.9+.8*nor.w)*min(2.6,big);c=green*(.55+.9*fract(nor.w*9.+s*7.));}else{p+=side*a.y*.008*min(big,3.6)*(1.-.5*s);c=vec3(.045,.032,.014);}
      g=normalize(n+vec3(0.,.3,0.));vec4 q=sunMat*vec4(at.xyz+n*.15+sunAt*.1,1.);day=step(q.z-.0006,texture2D(sunMap,q.xy).r);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`);})();

  return {view(camera){grass.pick(camera.position);hanging.pick(camera.position);}};
}
