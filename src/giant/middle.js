'use strict';
// THE MIDDLE DISTANCE (?level=full; browser only): what lies between the fine rock near you (near.js, some 80 m) and he as he is seen from kilometres away.
// giantMiddle(world, {index, builders, home, cubes, parts}): the same rock (skin.js) in coarser cubes, levels 3 and 4: 2 and 4 m a cell, out to OUT m, of every part of him that is so near, only to be seen. They stand in his world (scene.js),
// carried by their part, and are drawn with him; he is cut away where they are (look.js: cuts), and at the end they lie on him. Near him, before your eyes, a mask of the near rock keeps the card from painting what that hides.
const giantMiddle=(world,o)=>{
  const {min,max,hypot,floor}=Math,V3=THREE.Vector3,V4=THREE.Vector4,M4=THREE.Matrix4,K=giantSkin,{giant}=world,{cubes,index,builders}=o,U=cubes.U,LEVELS=[3,4],OUT=[200,430],SHOWN=[185,400],KEEP=[40,90],HEAD=o.parts.indexOf('head');
  let top=giant.mesh;while(top.parent)top=top.parent;
  const own={...U,here:{value:new M4()},eyeAt:U.eyeW,ring:{value:new V4()},lie:{value:400},bone:{value:0}},mat=new THREE.ShaderMaterial({uniforms:own,vertexShader:cubes.vertex.replace('uniform mat4 here;','uniform mat4 here;uniform vec4 ring;').replace('p-=base*gap*far;','p-=base*gap*far+normal*(ring.z>3.5?1.6:.8)*(1.-smoothstep(ring.x-2.,ring.x+10.,r));'),fragmentShader:cubes.text(true)});
  const S={asked:0,made:0,waiting:0,tris:0,left:0,on:true,meadow:null};
  // Which cubes there can be at all: those with some of his triangles in them.
  const list=o.parts.map((name,n)=>{if(n===HEAD||!index.cells[n].size)return null;const q={n,at:new M4(),back:new M4(),cubes:[new Map(),new Map()],shown:[0,0],far:[0,0],lo:new V3(1e9,1e9,1e9),hi:new V3(-1e9,-1e9,-1e9)};
    for(const k of index.cells[n].keys()){const c=[floor(k/8192)-32,floor(k/64)%128-64,k%64-32].map(v=>v*index.BOX);q.lo.min(new V3(...c));q.hi.max(new V3(...c).addScalar(index.BOX));LEVELS.forEach((l,i)=>{const w=K.wide(l),a=c.map(v=>floor(v/w)),id=a.join();if(!q.cubes[i].has(id))q.cubes[i].set(id,{part:n,level:l,i,x:a[0]*w,y:a[1]*w,z:a[2]*w,w,state:0,mesh:null,late:0});});}
    return q;}).filter(q=>q);
  const gap=(c,p,w)=>hypot(max(0,c.x-p.x,p.x-c.x-w),max(0,c.y-p.y,p.y-c.y-w),max(0,c.z-p.z,p.z-c.z-w)),p=new V3(),SCALE=new M4().makeScale(.1,.1,.1);
  function show(c,r){
    const g=new THREE.BufferGeometry(),a=(n,v,k)=>g.setAttribute(n,new THREE.BufferAttribute(v,k));a('position',r.pos,3);a('normal',r.nor,3);a('base',r.base,3);a('gap',r.gap,1);a('info',r.info,4);g.setIndex(new THREE.BufferAttribute(r.idx,1));g.boundingSphere=new THREE.Sphere(new V3(1,1,1).multiplyScalar(c.w/2),c.w*.87+9);
    const m=new THREE.Mesh(g,mat),h=giant.uniforms.home.value[c.part],spot=new V3(h.x+c.x/10,h.y+c.y/10,h.z+c.z/10);m.matrixAutoUpdate=false;m.renderOrder=-1;
    m.onBeforeRender=()=>{const s=c.q.shown;own.ring.value.set(c.i?max(cubes.S.shown[2],s[0]):cubes.S.shown[2],s[c.i],c.level,c.i?14:9);own.spot.value.copy(spot);own.lie.value=max(s[0],s[1],1);own.bone.value=c.part;mat.uniformsNeedUpdate=true;};
    own.spot=own.spot||{value:new V3()};c.mesh=m;top.add(m);S.tris+=r.idx.length/3;if(S.meadow&&c.level===3)S.meadow.sow(c,r);}
  own.spot={value:new V3()};mat.uniforms.spot=own.spot;
  const hide=c=>{if(c.mesh){if(S.meadow)S.meadow.mow(c);S.tris-=c.mesh.geometry.index.count/3;c.mesh.geometry.dispose();top.remove(c.mesh);c.mesh=null;}c.state=0;c.turn=(c.turn||0)+1;};
  function ask(c){const w=c.w,at=[c.x,c.y,c.z],q=index.about(c.part,at,w,K.round(c.level));S.asked++;if(!q.T||!q.T.length){c.state=2;return;}c.state=1;S.waiting++;const turn=c.turn;
    builders.build({level:c.level,at,home:o.home[c.part],T:q.T,deep:q.deep,sheets:q.sheets,limbs:null,metal:null},r=>{S.waiting--;if(c.turn!==turn)return;c.state=2;S.made++;if(r.V)show(c,r);});}
  let look=0,wanted=[];
  // Once a picture, after he stands as he does (scene.js: moved). eye: your eyes in his world; near: giantNear; dt.
  function view(eye,near,dt){
    look-=dt;const again=look<=0;if(again){look=.3;wanted=[];}
    for(const q of list){
      q.at.multiplyMatrices(giant.group.matrixWorld,giant.uniforms.joints.value[q.n]).multiply(SCALE);
      if(again){q.back.copy(q.at).invert();p.copy(eye).applyMatrix4(q.back);const d=hypot(max(0,q.lo.x-p.x,p.x-q.hi.x),max(0,q.lo.y-p.y,p.y-q.hi.y),max(0,q.lo.z-p.z,p.z-q.hi.z));q.near=d<OUT[1]+KEEP[1];
        LEVELS.forEach((l,i)=>{q.far[i]=OUT[i];if(d>OUT[i]+KEEP[i]&&!q.live)return;for(const c of q.cubes[i].values()){const e=gap(c,p,c.w);if(e>OUT[i]+KEEP[i]){if(c.state)hide(c);continue;}if(e>OUT[i]||c.state===2)continue;c.q=q;if(e<q.far[i])q.far[i]=e;if(!c.state)wanted.push([e*(i?.5:1),c]);}});q.live=q.near;}
      if(!q.near){q.shown[0]=q.shown[1]=0;U.cuts.value[q.n]=0;continue;}
      for(let i=0;i<2;i++){let to=S.on?min(SHOWN[i],q.far[i]-4):0;if(to<cubes.S.shown[2]+6)to=0;q.shown[i]=min(to,q.shown[i]+dt*(i?420:200));}
      U.cuts.value[q.n]=max(q.shown[0],q.shown[1]);
      for(let i=0;i<2;i++){const on=q.shown[i]>(i?q.shown[0]:0);for(const c of q.cubes[i].values())if(c.mesh){c.mesh.visible=on;if(on)c.mesh.matrix.copy(q.at).multiply(M.makeTranslation(c.x,c.y,c.z));}}
    }
    if(again)wanted.sort((a,b)=>a[0]-b[0]);
    // (After the near rock, one a picture: to find what such a cube is made of takes some milliseconds.)
    S.left=wanted.length;if(wanted.length&&S.waiting<6&&!near.left){const c=wanted.shift()[1];if(!c.state)ask(c);}
  }
  const M=new M4();
  return {S,list,view,mat,get idle(){return !S.left&&!S.waiting;}};
};
