'use strict';
// THE SIGN OF EVERYTHING ONE CAN SHOOT (oil lamp, bell, wheel ..; browser only): a small warm shine that stirs: a soft glow that breathes and wanders a little, and a few grains of light that circle slowly round the thing, like fireflies. Always the same, so that one knows it at once, by day against bright rock and in the dark, from 25 m and more.
// shotShine(scene, n) -> {set(i, [x, y, z], size, k): thing i is there (in the scene's frame, anew in each picture), so large (its radius, m), and shines so much (0..1; 0: broken, gone), view(camera, t: s)}. One draw for all of them.
function shotShine(scene,n){
  const M=7,N=n*(M+1),g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),at=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),how=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3),U={t:{value:0},eye:{value:new THREE.Vector3()}};
  g.index=q.index;g.setAttribute('position',q.attributes.position);at.setUsage(THREE.DynamicDrawUsage);how.setUsage(THREE.DynamicDrawUsage);g.setAttribute('at',at);g.setAttribute('how',how);g.instanceCount=N;
  // how: k, 0: the glow, 1..M: a grain, dice.
  for(let i=0;i<n;i++)for(let j=0;j<=M;j++)how.setXYZ(i*(M+1)+j,0,j,(i*.37+j*.618)%1);
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec4 at;attribute vec3 how;uniform float t;uniform vec3 eye;varying vec2 u;varying float k,kind,d;
      void main(){u=position.xy;k=how.x;kind=how.y;d=how.z;vec3 to=eye-at.xyz;float far=length(to),s=at.w;to/=max(far,.01);
        vec3 c=at.xyz;float r;
        if(kind<.5){// (before the thing, not in it; close by it fades: there one sees what it is)
          c+=to*min(s*1.15,far*.4)+vec3(sin(t*.83+d*9.),sin(t*.61+d*5.),cos(t*.72))*s*.10;r=max(s*2.4,far*.052)*(1.+.07*sin(t*2.1+d*6.));k*=smoothstep(1.2,6.,far)*(.9+.1*sin(t*2.1+d*6.));
        }else{float a=t*(.55+.35*d)*(mod(kind,2.)<.5?1.:-1.)+kind*2.4,w=s*(1.22+.22*sin(t*.9+kind*1.7));c+=vec3(cos(a)*w,s*(.95*sin(t*.53*(1.+d)+kind*2.1)),sin(a)*w);
          // (Never smaller than one can see.)
          r=max(.022+.013*d,far*.0046);k*=.45+.55*pow(.5+.5*sin(t*(1.6+d*1.4)+kind*3.),2.);}
        vec4 v=viewMatrix*vec4(c,1.);v.xy+=position.xy*r;gl_Position=k>.003?projectionMatrix*v:vec4(2.,2.,2.,1.);}`,
    fragmentShader:`uniform float t;varying vec2 u;varying float k,kind,d;
      void main(){float r=length(u);if(r>1.)discard;
        if(kind<.5){float a=atan(u.y,u.x),g=pow(1.-r,2.2)*(.80+.20*sin(a*2.+t*.7+d*6.)+.10*sin(a*5.-t*.5)),h=smoothstep(.30,.62,r)*(1.-smoothstep(.62,1.,r))*.16;g=(g*.62+h)*k;gl_FragColor=vec4(vec3(1.,.47,.08)*g*1.3,g*.72);}
        else{float c=1.-smoothstep(.25,.55,r),h=pow(1.-r,2.)*.55,a=max(c,h)*k;gl_FragColor=vec4(mix(vec3(1.,.50,.10),vec3(1.,.90,.58),c)*a,a*.92);}}`}));
  mesh.frustumCulled=false;mesh.renderOrder=31;mesh.name='shot-shine';scene.add(mesh);
  return {mesh,set(i,p,size,k=1){const o=i*(M+1);for(let j=0;j<=M;j++){at.setXYZW(o+j,p[0],p[1],p[2],size);how.setX(o+j,k);}},view(camera,t){U.t.value=t%3600;U.eye.value.setFromMatrixPosition(camera.matrixWorld);at.needsUpdate=how.needsUpdate=true;let on=false;for(let i=0;i<n&&!on;i++)on=how.getX(i*(M+1))>.003;mesh.visible=on;}};
}
