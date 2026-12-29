'use strict';
// THE REVOLVER'S FIRE AND ITS SMOKE (browser only), both in the hands' picture. One drawing each.
// flame(): a white core in a star of tongues, for some .05 s (revolver-play.js: how large; where: the muzzle). smoke(layer): puff(at, way): a ring leaves the muzzle, opens and drifts off, a little of it goes ahead;
// step(dt, camera): it stays where it is in the world while you turn and walk.
const revolverFire=(()=>{
  const {cos,sin,PI,random,max,min,exp,sqrt}=Math,V=THREE.Vector3;
  function flame(){
    const pos=[],col=[],up=new V(0,1,0),q=new THREE.Quaternion(),v=new V(),d=new V();
    // A tongue: a cone from its root along d; hot: its root's colour, tip: its end's.
    const tongue=(dx,dy,dz,r,l,hot,tip,n=5)=>{d.set(dx,dy,dz).normalize();q.setFromUnitVectors(up,d);const P=(a,y,k)=>v.set(cos(a)*r*k,y,sin(a)*r*k).applyQuaternion(q).toArray();for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;for(const [p,c] of [[P(a,l*.22,1),hot],[P(b,l*.22,1),hot],[P(a,l,0),tip],[P(b,l*.22,1),hot],[P(a,l*.22,1),hot],[P(a,0,0),hot]]){pos.push(...p);col.push(...c);}}};
    const W=[1,.97,.86],Y=[1,.80,.36],O=[1,.42,.08],R=[.55,.10,.01];
    tongue(0,0,-1,.040,.26,W,Y,7);tongue(0,0,-1,.066,.16,Y,O,7);for(let i=0;i<7;i++){const a=i/7*2*PI,k=i%2?.75:1.15;tongue(cos(a),sin(a),-.62,.020,.16*k,Y,R);}for(let i=0;i<5;i++){const a=(i+.5)/5*2*PI;tongue(cos(a),sin(a),-.05,.015,.09,O,R);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.name='revolverFlame';m.frustumCulled=false;m.visible=false;return m;
  }
  const NEAR=1.6,N=200,RING=30;// (as many as four shots leave behind: else a new ring eats holes into the last one)
  function smoke(layer){
    const pos=new Float32Array(N*3),look=new Float32Array(N*3)/* size, how thick, how light */,vel=new Float32Array(N*3),age=new Float32Array(N).fill(9),life=new Float32Array(N).fill(1),big=new Float32Array(N),thick=new Float32Array(N),part=new Float32Array(N)/* 1: as far away as it is drawn; less: drawn so much nearer and smaller (dust) */;let next=0,on=false;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('look',new THREE.BufferAttribute(look,3));
    const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{pixelScale:shaders.uniforms.pixelScale},transparent:true,depthWrite:false,
      // (pixelScale is .019 of the picture's height, the hands' own while they are drawn: so a puff is the same part of it in every window. 19.65 and at most 7.02: as it was chosen, in a picture 300 high.)
      vertexShader:'attribute vec3 look;varying vec2 k;uniform float pixelScale;void main(){k=look.yz;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=look.y<=.004?0.:clamp(pixelScale*19.65*projectionMatrix[1][1]*look.x/max(.08,-v.z),1.,pixelScale*7.02);}',
      fragmentShader:'varying vec2 k;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.,a=k.x*(1.-smoothstep(.25,1.,r));if(a<.012)discard;gl_FragColor=vec4(vec3(.80,.77,.72)*k.y*(1.-.25*p.y),a);}'}));m.name='revolverSmoke';m.frustumCulled=false;m.visible=false;layer.add(m);
    const a=new V(),b=new V(),w=new V(),e=new V(),go=new V(),turn=new THREE.Quaternion(),was={q:new THREE.Quaternion(),p:new V(),on:false},now=new THREE.Quaternion(),here=new V();
    function add(at,v,s,l,t,c,far=1){const i=next++%N,k=i*3;part[i]=far;at.toArray(pos,k);v.toArray(vel,k);big[i]=s;life[i]=l;thick[i]=t;look[k+1]=0;look[k+2]=c;age[i]=0;}
    function puff(at,way){
      a.set(0,1,0).cross(way);if(a.lengthSq()<1e-4)a.set(1,0,0);a.normalize();b.copy(way).cross(a);on=true;
      for(let i=0;i<RING;i++){const f=(i+(random()-.5)*.4)/RING*2*PI;w.copy(a).multiplyScalar(cos(f)).addScaledVector(b,sin(f));e.copy(at).addScaledVector(w,.026);w.multiplyScalar(.50*(.96+random()*.08)).addScaledVector(way,.34);add(e,w,.036,.85+random()*.12,.26,.86+random()*.14);}
      for(let i=0;i<9;i++){w.copy(way).multiplyScalar(.4+random()*1.7).addScaledVector(a,(random()-.5)*.8).addScaledVector(b,(random()-.5)*.8);add(at,w,.040,.40+random()*.40,.15,.80+random()*.20);}
    }
    // The dust where a bullet struck (at, n: in the view's space; k: so much larger, far away): it bursts from the rock and stands. The hands' picture ends a few metres away: so it is drawn at NEAR m, and as much smaller.
    function dust(at,n,k=1){
      const s=NEAR/max(NEAR,at.length());at=at.clone().multiplyScalar(s);k*=s;on=true;a.set(0,1,0).cross(n);if(a.lengthSq()<1e-3)a.set(1,0,0);a.normalize();b.copy(n).cross(a);
      for(let i=0;i<22;i++){const f=random()*2*PI,r=sqrt(random())*2.5*k;w.copy(n).multiplyScalar((.5+random()*2.6)*k).addScaledVector(a,cos(f)*r).addScaledVector(b,sin(f)*r);e.copy(at).addScaledVector(n,.05*k);add(e,w,(.15+random()*.17)*k,.60+random()*.70,.40,.70+random()*.35,s);}
    }
    function step(dt,camera){
      camera.getWorldQuaternion(now);camera.getWorldPosition(here);const far=!was.on||here.distanceTo(was.p)>2;if(far){age.fill(9);was.p.copy(here);was.q.copy(now);was.on=true;}
      // (What has changed since the last picture, told in the view's own space.)
      turn.copy(now).invert();go.copy(here).sub(was.p).applyQuaternion(turn);turn.multiply(was.q);was.q.copy(now);was.p.copy(here);if(!on){m.visible=false;return;}
      const f=exp(-dt*4.2);let left=0;for(let i=0;i<N;i++){const k=i*3,t=(age[i]+=dt)/life[i];if(t>=1){look[k+1]=0;continue;}left++;
        a.fromArray(vel,k).applyQuaternion(turn).multiplyScalar(f);if(part[i]===1)a.y+=.10*dt;e.fromArray(pos,k).applyQuaternion(turn).addScaledVector(go,-part[i]).addScaledVector(a,dt);e.toArray(pos,k);a.toArray(vel,k);look[k]=big[i]*(1+2.6*sqrt(t));look[k+1]=thick[i]*min(1,age[i]*40)*(1-t)*(1-t);}
      on=left>0;m.visible=on;g.attributes.position.needsUpdate=g.attributes.look.needsUpdate=true;
    }
    return {mesh:m,puff,dust,step,get left(){return on;}};
  }
  return {flame,smoke};
})();
