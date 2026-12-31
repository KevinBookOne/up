'use strict';
// A WHOLE ARM, for whatever you hold (browser only; three.min.js, shaders.js): a sleeve of heavy cloth that creases where the elbow bends, over it a leather bracer with two straps. It knows nothing of ropes: it wants to know where the hand is and what it holds.
//   const A = wholeArm.arm(layer, side)       layer: the scene of the hands (combat.js, climb.js); side: 1 right, -1 left
//   A.set(camera, {held, wrist, shoulder, bend})  each picture, AFTER what you hold has been put where it is. held: what the hand holds (THREE.Object3D in that layer), wrist: where the wrist is in ITS metres (THREE.Vector3).
//       or {hand}: the wrist itself.   shoulder: where the arm comes from (left out: beside and under the eyes).   bend: which way the elbow points (left out: aside and down), or elbow: where it is.
//       All but wrist: as the eye sees it, in metres: x right, y up, z towards you; camera: the game's. -> where the elbow is.
//   A.show(false): away with it.
// What it does by itself: two bones; a reach that is too long makes them longer, never a gap; the open end of the sleeve is never in view; the elbow never before your eyes; lit as the black picks are (pick-look.js: partHaze, partBounce, handUp).
// wholeArm.limb, boot: the same skin for a leg, a trunk, and a boot (rope-legs.js).
const wholeArm=(()=>{
  const {sin,cos,PI,min,max,sqrt,hypot,exp,abs,sign,pow}=Math;
  // ---------- a limb ----------
  // A limb of cloth or leather: a skin round a bent line of two bones, its bend soft. R(s): how thick (m) so far from its beginning, long: how long it is at rest; kind: 0 the sleeve, 1 the trouser and the boot's shaft.
  // set(a, b, c, flat): a: wrist or hip, b: elbow or knee, c: shoulder or ankle (THREE.Vector3), as the eye sees them.
  function limb(kind,R,{sides=16,one=13,bow=9,two=9,soft=.085}={}){
    const V=THREE.Vector3,n=one+bow+two,W=sides+1,pos=new Float32Array(n*W*3),nor=new Float32Array(n*W*3),axis=new Float32Array(n*W*3),how=new Float32Array(n*W*3),g=new THREE.BufferGeometry(),idx=[];
    for(let j=0;j<n-1;j++)for(let k=0;k<sides;k++){const a=j*W+k,b=a+W;idx.push(a,b,a+1,b,b+1,a+1);}for(const [k,a,s] of [['position',pos,3],['normal',nor,3],['axis',axis,3],['how',how,3]])g.setAttribute(k,new THREE.BufferAttribute(a,s).setUsage(THREE.DynamicDrawUsage));g.setIndex(idx);
    const CA=[],SA=[];for(let m=0;m<=sides;m++){CA.push(cos(m/sides*2*PI));SA.push(sin(m/sides*2*PI));}
    const mesh=new THREE.Mesh(g,stuff(kind));mesh.frustumCulled=false;const d1=new V(),d2=new V(),N=new V(1,0,0),x=new V(),y=new V(),t=new V(),p=new V(),q=new V(),was=new V(1,0,0);
    function set(a,b,c){
      const l1=d1.subVectors(b,a).length()||1e-4,l2=d2.subVectors(c,b).length()||1e-4;d1.divideScalar(l1);d2.divideScalar(l2);N.crossVectors(d1,d2);const k=N.length();if(k>.02)N.divideScalar(k);else N.copy(was).addScaledVector(d1,-was.dot(d1)).normalize();if(N.dot(was)<-.2&&k<.2)N.negate();was.copy(N);
      const r=min(soft,l1*.45,l2*.45),bend=min(1,k);let s=0,last=null;
      for(let j=0;j<n;j++){
        if(j<one){const u=j/(one-1);p.copy(a).addScaledVector(d1,(l1-r)*u);t.copy(d1);}
        else if(j<one+bow){const u=(j-one+1)/(bow+1),v=1-u;p.copy(b).addScaledVector(d1,-r*v*v).addScaledVector(d2,r*u*u);t.copy(d1).multiplyScalar(v).addScaledVector(d2,u).normalize();}
        else{const u=(j-one-bow)/(two-1);p.copy(b).addScaledVector(d2,r+(l2-r)*u);t.copy(d2);}
        if(last)s+=p.distanceTo(last);last=(last||q).copy(p);x.copy(N);y.crossVectors(t,x);const near=(s-l1)/.075,elbow=exp(-near*near)*bend;
        for(let m=0;m<=sides;m++){const a=m/sides*2*PI,ca=CA[m],sa=SA[m],inner=max(0,sa);
          // (y looks to the inside of the bend: there the cloth is pressed together, outside it is drawn tight over the bone.)
          let e=R(s,a,l1)*(1+.10*elbow*(inner>0?.2:-.35*sa));e+=.0055*elbow*inner*sin((s-l1)*150)+(s>.155||kind?.0026*sin(s*58+1.9*sin(a*2+s*17)+kind)*(kind?1.6:1):0);
          const i=(j*W+m)*3;pos[i]=p.x+(x.x*ca+y.x*sa)*e;pos[i+1]=p.y+(x.y*ca+y.y*sa)*e;pos[i+2]=p.z+(x.z*ca+y.z*sa)*e;axis[i]=t.x;axis[i+1]=t.y;axis[i+2]=t.z;how[i]=s;how[i+1]=a;how[i+2]=s-l1;}
      }
      // Its normals: across and along.
      for(let j=0;j<n;j++){const c0=max(0,j-1)*W*3,d0=min(n-1,j+1)*W*3,r0=j*W*3;for(let m=0;m<=sides;m++){const k=m%sides*3,a=r0+(m+sides-1)%sides*3,b=r0+(m+1)%sides*3,c=c0+k,d=d0+k,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[d]-pos[c],vy=pos[d+1]-pos[c+1],vz=pos[d+2]-pos[c+2],X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx,l=sqrt(X*X+Y*Y+Z*Z)||1,i=r0+m*3;nor[i]=X/l;nor[i+1]=Y/l;nor[i+2]=Z/l;}}
      for(const k of ['position','normal','axis','how'])g.attributes[k].needsUpdate=true;
    }
    return {mesh,set};
  }
  // How they look: lit as the picks are (pick-look.js): from the upper left of the view, by the sky above and the ground below.
  function stuff(kind){
    const U=shaders.uniforms;return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{bounce:U.partBounce,haze:U.partHaze,here:U.handLight||{value:new THREE.Vector3(1,1,1)},up:U.handUp||{value:new THREE.Vector3(0,1,0)},kind:{value:kind}},
      vertexShader:`attribute vec3 axis,how;varying vec3 n,v,t,h;void main(){vec4 e=modelViewMatrix*vec4(position,1.);v=-e.xyz;n=normalMatrix*normal;t=mat3(modelViewMatrix)*axis;h=how;gl_Position=projectionMatrix*e;}`,
      fragmentShader:`varying vec3 n,v,t,h;uniform vec3 bounce,haze,up,here;uniform float kind;
      vec3 around(vec3 R,float r){float k=dot(R,mat3(viewMatrix)*up),s=mix(.16,.95,r);vec3 sky=pow(haze*here+.10,vec3(1.6))*1.35+vec3(.10,.11,.14),low=pow(bounce*here+.04,vec3(1.8))*.9;return mix(low,sky,smoothstep(-s,s,k));}
      float H(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float N2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+1.),f.x),f.y);}
      // How high the cloth lies there: long creases, more of them where it is pressed together.
      float fold(float v){v=abs(v*2.-1.);return smoothstep(0.,.55,v);}// (a crease: narrow and deep, the cloth between them full)
      float cloth(vec2 q,float b){float s=exp(-b*b*90.),a=q.y;return .0046*fold(N2(vec2(q.x*13.+sin(a+1.)*1.5,sin(a)*1.1+4.)))*(1.-.5*s)+.0050*s*fold(N2(vec2(q.x*44.+sin(a)*1.2,cos(a)*.9+7.)))+.0014*N2(vec2(q.x*40.+cos(a)*2.,sin(a)*3.));}
      void main(){
        vec2 q=h.xy;float b=h.z,w=fwidth(q.x)+fwidth(q.y)*.04;vec3 N=normalize(n),T=normalize(t-N*dot(t,N)),B=cross(N,T),V=normalize(v);if(dot(N,V)<0.)N=-N;
        float e=.0016,c0=cloth(q,b),cx=cloth(q+vec2(e,0.),b+e),cy=cloth(q+vec2(0.,e*22.),b),lie=smoothstep(.0005,.0046,c0);vec3 col;float rough=.95,edge=0.;
        N=normalize(N-T*(cx-c0)/e*.70-B*(cy-c0)/e*.70);
        float weave=(sin(q.x*2600.)*sin(q.y*110.))*(1.-smoothstep(.0008,.0022,w)),dirt=N2(vec2(q.x*9.,sin(q.y+.6)*1.3)+7.);
        if(kind<.5||kind>1.5){
          col=vec3(.082,.086,.094)*(1.+.20*weave)*(.86+.22*N2(vec2(q.x*30.,sin(q.y)*3.)));col=mix(col,vec3(.070,.055,.038),.55*smoothstep(.45,.8,dirt));
          // The bracer: old leather, two straps, their buckles on top.
          float in_=kind>1.5?0.:smoothstep(.150,.147,q.x)*smoothstep(-.02,-.01,q.x);if(in_>.5){float g=N2(q*vec2(160.,9.))*.5+N2(q*vec2(48.,3.2))*.5;col=mix(vec3(.022,.013,.008),vec3(.074,.042,.024),g);edge=smoothstep(.007,.0,abs(q.x-.147));col=mix(col,vec3(.13,.085,.05),edge*g*.8);lie=1.;N=normalize(n);if(dot(N,V)<0.)N=-N;N=normalize(N+T*(g-.5)*.22);rough=.55;
            for(int i=0;i<2;i++){float s=q.x-(i==0?.040:.112),k=smoothstep(.0105,.0090,abs(s));if(k>.5){col=mix(vec3(.022,.016,.012),vec3(.060,.040,.026),g);N=normalize(N+T*s*70.);float y=abs(fract(q.y/6.2832+.02)-.5)*6.2832;y=3.1416-y;if(y<.36){float o=max(abs(s)/.0100,y/.36);col=o>.55?vec3(.15,.14,.13)*(.6+.6*g):vec3(.03,.022,.016);rough=.45;}}}}
          // The jacket: down its front a seam with a flap; the belt over it, its buckle in the middle.
          if(kind>1.5){float y=(q.y-1.5708)*.12,g=N2(q*vec2(150.,14.))*.5+N2(q*vec2(46.,4.))*.5,z=q.x-.215;edge=smoothstep(.004,.0,abs(y-.021));col*=1.-.55*edge;N=normalize(N+B*edge*.5);
            if(abs(z)<.024){col=mix(vec3(.020,.013,.009),vec3(.066,.040,.024),g)*(.6+.4*smoothstep(.024,.018,abs(z)));lie=1.;N=normalize(n);if(dot(N,V)<0.)N=-N;N=normalize(N+T*(z*26.+(g-.5)*.2));rough=.5;float o=max(abs(z)/.021,abs(y)/.030);if(o<1.){col=o>.62?vec3(.15,.14,.13)*(.6+.6*g):vec3(.03,.022,.016);rough=.42;}}
            else if(z>0.)lie*=smoothstep(.0,.03,z-.022)*.5+.5;}
        }else{
          col=vec3(.031,.026,.021)*(1.+.20*weave)*(.86+.22*N2(vec2(q.x*30.,sin(q.y)*3.)));col=mix(col,vec3(.060,.044,.028),.60*smoothstep(.45,.85,dirt+max(0.,b)*.5));
          float in_=smoothstep(.175,.178,b);if(in_>.5){float g=N2(q*vec2(120.,8.))*.5+N2(q*vec2(36.,2.6))*.5;col=mix(vec3(.014,.009,.006),vec3(.052,.031,.019),g);edge=smoothstep(.012,.0,abs(b-.180));col=mix(col,vec3(.10,.066,.04),edge*.6);lie=1.;N=normalize(n);if(dot(N,V)<0.)N=-N;N=normalize(N+T*(g-.5)*.22);rough=.5;for(int i=0;i<2;i++){float s=b-(i==0?.235:.335);if(abs(s)<.011){col=vec3(.030,.021,.015)*(.7+.8*g);N=normalize(N+T*s*60.);}}}
        }
        vec3 L=normalize(vec3(-.42,.80,.42)),Hh=normalize(L+V);float nl=max(0.,dot(N,L)),ao=.30+.70*smoothstep(.0,.60,lie),sp=pow(max(0.,dot(N,Hh)),mix(60.,7.,rough))*(1.-rough)*.9;
        vec3 sun=vec3(1.62,1.52,1.38),c=col*(around(N,1.)*.95*ao+sun*nl*(.6+.4*ao))+sun*sp*.35+around(N,1.)*pow(1.-max(0.,dot(N,V)),3.)*.055*ao;c*=1.12;c=c*(1.+c*.12)/(1.+c*.42);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);
      }`});
  }
  // A boot: the ankle at 0, its toe along -z.
  function boot(){
    const l=[],nr=[],ax=[],hw=[],idx=[],n=15,s=18,at=(j,k)=>{const u=j/(n-1),z=.082-.292*u,w=.036+.011*sin(min(1,u*1.25)*PI)*1+.006*sin(max(0,u-.45)/.55*PI),end=pow(max(0,1-pow(abs(u*2-1),7)),.5),top=u<.30?.055-.05*(u/.30)*.2:.045-.040*pow((u-.30)/.70,1.1)-.006,a=k/s*2*PI,c=cos(a),i=sin(a),y=i>0?-.030+(top+.030)*pow(i,.8)*end:-.030-.052*pow(-i,.42)*(.35+.65*end),x=w*sign(c)*pow(abs(c),.75)*end*(i<-.55?1.10:1);return [x,y,z,u,i];};
    for(let j=0;j<n;j++)for(let k=0;k<=s;k++){const p=at(j,k);l.push(p[0],p[1],p[2]);ax.push(0,0,-1);hw.push(p[3]*.29,k/s*2*PI,p[4]<-.52?.5:.215+.02*p[3]);}
    for(let j=0;j<n-1;j++)for(let k=0;k<s;k++){const a=j*(s+1)+k,b=a+s+1;idx.push(a,a+1,b,b,a+1,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(l,3));g.setAttribute('axis',new THREE.Float32BufferAttribute(ax,3));g.setAttribute('how',new THREE.Float32BufferAttribute(hw,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,stuff(1));m.frustumCulled=false;return m;
  }
  // ---------- the arm ----------
  // How thick: thin at the wrist, the muscle of the forearm, the elbow's bone, the upper arm; the bracer lies on it.
  const ARM=(s,a,l)=>{const u=s/l;return (u<1?.0270+.0135*sin(min(1,u*1.12)*PI*.62)**1.4-.004*max(0,u-.7)/.3:.0368+.012*min(1,(u-1)*1.3))*(1+.07*cos(a*2))+(s<.150?.0032:0);},VIEW=Math.tan(27.5*PI/180);
  // How much wider the game's eye sees than the hands' own camera (55 degrees).
  const wider=camera=>Math.tan(camera.fov*PI/360)/VIEW;
  // Who looks down bends the neck: the head goes forward, the shoulders stay behind it: never does one see where a sleeve ends.
  function behind(S,wide){if(S.z<-.02)S.z=-.02-.07*(1-exp((S.z+.02)/.07));const q=VIEW*wide*max(0,-S.z),ex=q*1.78+.08,ey=q+.09,u=min(1,max(0,(ex+.09-abs(S.x))/.09));if(S.y>-ey)S.y+=(-ey-S.y)*u*u*(3-2*u);return S;}
  function arm(layer,side=1){
    const V=THREE.Vector3,m=side<0?-1:1,skin=limb(0,ARM),group=new THREE.Group(),W=new V(),S=new V(),E=new V(),P=new V(),v=new V();group.add(skin.mesh);group.visible=false;layer.add(group);
    function set(camera,o={}){
      const wide=wider(camera);group.scale.set(1/wide,1/wide,1);group.visible=true;
      if(o.held){o.held.updateWorldMatrix(true,false);W.set(0,0,0);if(o.wrist)W.copy(o.wrist);o.held.localToWorld(W);W.x*=wide;W.y*=wide;}else W.copy(o.hand);
      if(o.shoulder)S.copy(o.shoulder);else S.set(m*.22,-.46,.10);behind(S,wide);
      if(o.elbow)E.copy(o.elbow);
      else{
        // Two bones of one length, at least .335 m each; farther than they reach they grow, never does the arm tear off.
        if(o.bend)P.copy(o.bend);else P.set(m*.75,-.60,.10);v.subVectors(S,W);const D=v.length()||1e-4,L=max(.335,D/1.93);v.divideScalar(D);P.addScaledVector(v,-P.dot(v)).normalize();E.copy(W).addScaledVector(v,D/2).addScaledVector(P,sqrt(max(0,L*L-D*D/4)));
        // (Looking down or aside, no elbow comes before your eyes: it stays at the edge of the view or beside your head.)
        const deep=min(1,max(0,(.13-E.z)/.12)),edge=.20+max(0,-E.z)*.62;if(E.x*m<edge&&-E.z<.30)E.x+=(edge*m-E.x)*deep*(1-min(1,max(0,(-E.z-.18)/.12)));
      }
      skin.set(W,E,S);return E;
    }
    return {group,mesh:skin.mesh,set,show(on){group.visible=!!on;}};
  }
  return {arm,limb,boot,stuff,wider,behind};
})();
