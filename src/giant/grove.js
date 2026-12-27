'use strict';
// THE TREES ON THE PLAIN round him (?level=full; browser only): scene.js plants 130 000 bare cones there, to be seen from kilometres above. Here the same ones, at the same spots, are the grown trees of trees.js:
// their pictures everywhere (two triangles each instead of ten), real leaves up to NEAR (m) from you. Where one stands, and whether his foot has felled it, is still told by the cones' own lines.
// giantGrove(world, trees) -> {view(eye), pairs: as in trees.js}.
const giantGrove=(world,trees)=>{
  const {TREE,leafV,leafF,cardV,cardF,FINESETS,own}=trees.kit,NEAR=[88,108],KINDS=6,{floor,hypot}=Math,bad=t=>console.error('giant: his plain has changed, grove.js does not find '+t);let cones=null,top=world.giant.mesh;while(top.parent)top=top.parent;
  top.traverse(m=>{const a=m.isMesh&&m.geometry.attributes;if(a&&a.spot&&a.spot.count>1e5&&m.material.uniforms.free)cones=m;});if(!cones){bad('the cones');return {view(){},pairs:[]};}
  const was=cones.material,text=was.vertexShader,spot=cones.geometry.attributes.spot.array,wide=9216;let same=0;while(text[same]===world.glsl[same])same++;same=text.lastIndexOf('\n',same)+1;
  const from=text.indexOf('attribute vec4 spot;'),rule=/vec4 k=textureLod\(skinTex[\s\S]*?on=[^\n]*?;(?=\s*\/\/|\n)/.exec(text);if(from<0||!rule)bad('its lines');
  // Of a tree on the plain: as tree() of trees.js, from its spot instead of the book.
  const SPOT=text.slice(same,from)+`attribute vec4 spot;uniform float free;uniform vec2 from;float open=1.;
    float kindOf(float w){return w<.68?3.+floor(w/.68*3.):floor((w-.68)/.32*3.);}
    bool plant(inout Tree t){vec2 q=mod(spot.xy-cameraPosition.xz+${wide/2}.,${wide}.)-${wide/2}.+cameraPosition.xz;float r=length(q-cameraPosition.xz);if(r>4400.)return false;vec4 c0=projectionMatrix*viewMatrix*vec4(q.x,0.,q.y,1.);if(c0.w<-60.&&cameraPosition.y<300.)return false;
      ${rule?rule[0]:'float on=0.,fall=0.;vec4 k;'}
      if(on<.5)return false;float h=spot.z*1.12*(1.-smoothstep(3800.,4400.,r))*(1.-.86*fall),b=kindOf(spot.w);t.A=vec4(q.x,textureLod(tallTex,q/float(textureSize(tallTex,0).x)/32.,0.).r+dH-1.,q.y,h)/10.;t.B=vec4(0.,b,spot.z*(b>2.5?.021:.040)*mix(1.,.30,fall),.15+.8*fract(spot.w*57.3));t.C=vec4(0.,0.,fract(spot.w*91.7),1.);
      open=night>0.?nightMountains(q,k.z):k.z;t.M=mat4(10.,0.,0.,0.,0.,10.,0.,0.,0.,0.,10.,0.,0.,0.,0.,1.);t.j=0;return true;}\n`;
  const TALL=/textureLod\(tallTex,([^;]*?),0\.\)\.r\+dH/.exec(text);
  const own2=v=>{let s=v;const a=s.indexOf('int i=int(id+.5)*3;'),b=s.indexOf('t.K=length(t.M[1].xyz);'),c=s.indexOf('Tree tree(){');if(a<0||b<0||c<0){bad('tree()');return v;}
    s=s.slice(0,c)+SPOT.replace('textureLod(tallTex,q/float(textureSize(tallTex,0).x)/32.,0.).r+dH',TALL?TALL[0]:'dH')+'Tree tree(){Tree t;t.out_=true;if(!plant(t))return t;'+s.slice(b);return s.replace(/if\(t\.B\.y<7\.5\)t\.fade\.x\*=[^;]*;/,'').replace('attribute float id;','').replace('+lag[j]);}',');}').replace(/s=lit\(/g,'s=open*lit(').replace('smoothstep(range.x,range.y,t.m),smoothstep(range.z,range.w,t.m)','smoothstep(range.x,range.y,t.far),smoothstep(range.z,range.w,t.far)');};
  const make=(g,v,f,range,near)=>{const like=()=>new THREE.ShaderMaterial({uniforms:{...was.uniforms,...own,range:{value:new THREE.Vector4(...range)}},defines:near?{NEARSIDE:1}:{},vertexShader:own2(v).replace('#define HIM\n',''),fragmentShader:f.replace('#define HIM\n',''),side:THREE.DoubleSide,alphaToCoverage:true}),m=new THREE.Mesh(g,typeof giantFast==='undefined'?like():giantFast.one('grove'+(v===leafV)+range+near,like)/* FAST */);m.frustumCulled=false;m.renderOrder=1;m.userData.trees=true;return m;};
  // (Not HIM: they stand in the plain's air, not in his.)
  // The pictures take the cones' place in his world.
  const quad=new THREE.InstancedBufferGeometry();quad.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));quad.setIndex([0,1,2,0,2,3]);quad.setAttribute('spot',cones.geometry.attributes.spot);const card=make(quad,cardV,cardF,[...NEAR,1e8,1e9],false);cones.geometry=quad;cones.material=card.material;cones.renderOrder=1;
  // The leaves, for those near you.
  const kind=w=>w<.68?3+floor(w/.68*3):floor((w-.68)/.32*3),pairs=[],sets=[];
  for(let k=0;k<KINDS;k++){const g=FINESETS[k].clone();g.deleteAttribute('id');const a=new THREE.InstancedBufferAttribute(new Float32Array(4*96),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('spot',a);g.instanceCount=0;const l=[false,true].map(near=>make(g,leafV,leafF,[-2,-1,...NEAR],near));for(const m of l){m.visible=false;m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;}top.add(l[0]);pairs.push(l);sets.push({g,a,l,at:[]/* FAST: x, z, how high */});}
  const at=[1e9,1e9];
  return {pairs,cones,view(eye){const on=eye.y<450;if(on&&typeof giantFast!=='undefined'&&giantFast.on){const near=eye.y-40<own.ball.value.w;for(const s of sets){let seen=false;for(let i=0;!seen&&i<s.at.length;i+=3)seen=giantFast.there(s.at[i],s.at[i+2]*.5,s.at[i+1],s.at[i+2]*.75+16);s.l[0].visible=seen;s.l[0].userData.close=near&&seen;}}/* FAST: from higher up none of them stands before the edge of the near rock */if(!on){for(const s of sets){s.l[0].visible=false;s.l[0].userData.close=false;}at[0]=1e9;return;}if(hypot(eye.x-at[0],eye.z-at[1])<12)return;at[0]=eye.x;at[1]=eye.z;for(const s of sets){s.g.instanceCount=0;s.at.length=0;}
    const R=NEAR[1]+14,w=v=>v-wide*floor(v/wide+.5);for(let i=0;i<spot.length;i+=4){const x=w(spot[i]-eye.x);if(x>R||x<-R)continue;const z=w(spot[i+1]-eye.z);if(z>R||z<-R||x*x+z*z>R*R)continue;const s=sets[kind(spot[i+3])];if(s.g.instanceCount<96)s.at.push(eye.x+x,eye.z+z,spot[i+2]*1.12),s.a.array.set(spot.subarray(i,i+4),s.g.instanceCount++*4);}
    for(const s of sets){s.a.needsUpdate=true;s.l[0].visible=s.g.instanceCount>0;s.l[0].userData.close=s.l[0].visible;}}};
};
