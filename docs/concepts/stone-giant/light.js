// The stone giant drawn cheaply, so that nobody sees a difference. scene.js calls it once (hooks: // LIGHT); without this file all is drawn as before.
// giantLight(THREE,{giant,twin,renderer}) -> {woods(mesh,wide), ..}. Nothing of him is changed: his mesh, its points and all their numbers stay where they are, only the ORDER of his triangles is another (stone by stone).
// How: his rock is some 1150 stones that do not touch each other. For each camera (your eyes, the lamp of each shadow map) each stone is asked: is it in the picture, and how large is a dot there? Then it is drawn as fine as that
// needs and no finer: 0: all of it; 1: before every triangle was cut in four (it differs by less than a dot from there). One draw call for each step (multi-draw: many stretches of one index).
const giantLight=(THREE,{giant,twin,renderer})=>{
  const {floor,min,max,hypot,sqrt,abs}=Math,V4=new THREE.Vector4(),M4=new THREE.Matrix4(),knobs={off:false,dots:.75,shade:2,force:-1},stats={};

  // ---------- a mesh that draws only some stretches of its index: [first, how many] ----------
  const many=(mesh,n)=>{mesh.isBatchedMesh=true;mesh._multiDrawStarts=new Int32Array(n);mesh._multiDrawCounts=new Int32Array(n);mesh._multiDrawCount=0;return mesh;};   // (three.js draws it with renderMultiDraw; where the browser knows no multi-draw, stretch by stretch)
  // One stretch more; it is joined to the last one where they touch.
  const put=(mesh,first,count)=>{let n=mesh._multiDrawCount;const S=mesh._multiDrawStarts,C=mesh._multiDrawCounts;if(n&&S[n-1]+C[n-1]*4===first*4)C[n-1]+=count;else{S[n]=first*4;C[n]=count;mesh._multiDrawCount=n+1;}};

  // ---------- what a camera sees: its six planes (inwards), its place, metres to a dot at 1 m (flat: everywhere) ----------
  const seen=new Map(),view=(camera,high)=>{let v=seen.get(camera);if(!v)seen.set(camera,v={planes:new Float64Array(24),frame:-1});const frame=renderer.info.render.frame;if(v.frame===frame)return v;v.frame=frame;
    const e=M4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements,P=v.planes;for(let i=0;i<6;i++){const a=i>>1,s=i&1?-1:1;let l=0;for(let k=0;k<4;k++)P[i*4+k]=e[k*4+3]+s*e[k*4+a];l=1/hypot(P[i*4],P[i*4+1],P[i*4+2]);for(let k=0;k<4;k++)P[i*4+k]*=l;}
    renderer.getCurrentViewport(V4);v.flat=!!camera.isOrthographicCamera;v.dot=2/(camera.projectionMatrix.elements[5]*V4.w);const m=camera.matrixWorld.elements;v.x=m[12];v.y=m[13];v.z=m[14];return v;};

  // ---------- his rock, stone by stone ----------
  const rock=(()=>{
    const g=giant.mesh.geometry,I=g.index.array,A=g.attributes,pos=A.position.array,info=A.info.array,V=pos.length/3,n=I.length/4;
    // giant.js has cut every triangle in four: the middle one lies where the whole one was, the three others at the end. If that is not so (any more), there is only the fine step.
    let four=n%3===0;for(let t=0;four&&t<n;t+=3){const o=n+t*3;four=I[o+1]===I[t]&&I[o+2]===I[t+2]&&I[o+3]===I[t]&&I[o+5]===I[t+1]&&I[o+6]===I[t+2]&&I[o+7]===I[t+1];}
    const T=four?n/3:I.length/3,corner=four?(t,k)=>I[n+t*9+k*4]:(t,k)=>I[t*3+k];
    // Which stone each point belongs to: points joined by triangles.
    const up=new Int32Array(V);for(let i=0;i<V;i++)up[i]=i;const root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;};
    for(let t=0;t<T;t++){const a=root(corner(t,0)),b=root(corner(t,1)),c=root(corner(t,2)),m=min(a,b,c);up[a]=up[b]=up[c]=m;}
    const id=new Map(),stones=[],of=new Int32Array(T);for(let t=0;t<T;t++){const r=root(corner(t,0));let s=id.get(r);if(s===undefined){id.set(r,s=stones.length);stones.push({joint:info[r*4],n:0,first:t});}of[t]=s;stones[s].n++;}
    // In the index: joint by joint, each joint's stones as they were made (neighbours follow each other).
    const order=stones.map((_,i)=>i).sort((a,b)=>stones[a].joint-stones[b].joint||stones[a].first-stones[b].first),at=new Int32Array(stones.length);{let o=0;for(const s of order){at[s]=o;stones[s].at=o;o+=stones[s].n;}}
    const fine=new Uint32Array(I.length),coarse=four?new Uint32Array(n):null;for(let t=0;t<T;t++){const q=at[of[t]]++;if(!four){for(let k=0;k<3;k++)fine[q*3+k]=I[t*3+k];continue;}
      const o=n+t*9,a=I[o],x=I[o+1],z=I[o+2],b=I[o+4],y=I[o+5],c=I[o+8],f=q*12;coarse[q*3]=a;coarse[q*3+1]=b;coarse[q*3+2]=c;fine[f]=a;fine[f+1]=x;fine[f+2]=z;fine[f+3]=x;fine[f+4]=y;fine[f+5]=z;fine[f+6]=x;fine[f+7]=b;fine[f+8]=y;fine[f+9]=z;fine[f+10]=y;fine[f+11]=c;}
    I.set(fine);const list=order.map(s=>stones[s]),N=list.length,joint=new Int32Array(N),first=new Int32Array(N),count=new Int32Array(N),ball=new Float32Array(N*4);list.forEach((s,i)=>{joint[i]=s.joint;first[i]=s.at*3;count[i]=s.n*3;});
    // The ball round each stone, seen from its joint (his own units). Measured again when his points have moved (his armour presses them flat, his machines sink into him).
    const RELIEF=3.6;let measured=-1;const measure=()=>{if(measured===A.position.version)return;measured=A.position.version;const J=four?coarse:fine;for(let i=0;i<N;i++){let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;for(let q=first[i],l=q+count[i];q<l;q++){const k=J[q]*3,x=pos[k],y=pos[k+1],z=pos[k+2];if(x<a)a=x;if(x>d)d=x;if(y<b)b=y;if(y>e)e=y;if(z<c)c=z;if(z>f)f=z;}
      const x=(a+d)/2,y=(b+e)/2,z=(c+f)/2;let r=0;for(let q=first[i],l=q+count[i];q<l;q++){const k=J[q]*3,u=(pos[k]-x)**2+(pos[k+1]-y)**2+(pos[k+2]-z)**2;if(u>r)r=u;}ball.set([x,y,z,sqrt(r)+RELIEF],i*4);}};measure();
    const JN=giant.uniforms.joints.value.length,near=new Float64Array(JN),row=Array.from({length:JN},(_,i)=>i),from=new Int32Array(JN+1);{let i=0;for(let j=0;j<JN;j++){from[j]=i;while(i<N&&joint[i]===j)i++;}from[JN]=N;}
    // How far step 1 is from step 0 (his units): the relief between the old points. (His hands and his head have a finer relief.)
    const MISS=.55,step=new Uint8Array(N),far=new Float64Array(N);
    const coarser=four?new THREE.BufferGeometry():null;if(four){coarser.setIndex(new THREE.BufferAttribute(coarse,1));}
    // fineMesh draws step 0, a child of it step 1.
    const wear=(mesh,shade)=>{many(mesh,N);const l=[mesh];let low=null;if(four){low=many(new THREE.Mesh(coarser,mesh.material),N);low.frustumCulled=false;low.matrixAutoUpdate=false;low.renderOrder=mesh.renderOrder;low.name='LIGHT 1';mesh.add(low);l.push(low);}
      let done=-1,cam=null;const choose=(camera)=>{const frame=renderer.info.render.frame;if(done===frame&&cam===camera)return;done=frame;cam=camera;for(const m of l)m._multiDrawCount=0;measure();
        const v=view(camera),P=v.planes,W=mesh.matrixWorld,K=W.getMaxScaleOnAxis(),J=giant.uniforms.joints.value,limit=MISS*K/(shade?knobs.shade:knobs.dots)/v.dot;let on=0;
        for(let j=0;j<JN;j++){near[j]=1e12;if(from[j]===from[j+1])continue;const e=M4.multiplyMatrices(W,J[j]).elements;
          for(let i=from[j];i<from[j+1];i++){const o=i*4,a=ball[o],b=ball[o+1],c=ball[o+2],r=ball[o+3]*K,x=e[0]*a+e[4]*b+e[8]*c+e[12],y=e[1]*a+e[5]*b+e[9]*c+e[13],z=e[2]*a+e[6]*b+e[10]*c+e[14];let s=9;if(!knobs.off)for(let p=0;p<24;p+=4)if(P[p]*x+P[p+1]*y+P[p+2]*z+P[p+3]<-r){s=255;break;}
            if(s===255){step[i]=255;continue;}const d=v.flat?1:hypot(x-v.x,y-v.y,z-v.z)-r;if(d<near[j])near[j]=d;step[i]=!four||knobs.off?0:knobs.force>=0?min(1,knobs.force):d>limit?1:0;on++;}}
        // The nearest part first: it hides the others before they are painted.
        if(!v.flat)row.sort((a,b)=>near[a]-near[b]);for(const j of row)for(let i=from[j];i<from[j+1];i++){const s=step[i];if(s===0)put(mesh,first[i]*4/(four?1:4)|0,count[i]*(four?4:1));else if(s===1)put(low,first[i],count[i]);}
        stats[shade?'shade':'eye']={stones:on,fine:mesh._multiDrawCounts.subarray(0,mesh._multiDrawCount).reduce((a,b)=>a+b,0)/3,coarse:low?low._multiDrawCounts.subarray(0,low._multiDrawCount).reduce((a,b)=>a+b,0)/3:0,draws:mesh._multiDrawCount+(low?low._multiDrawCount:0)};};
      const before=mesh.onBeforeRender;mesh.onBeforeRender=function(r,s,c,...a){before.call(this,r,s,c,...a);choose(c);};if(low)low.onBeforeRender=(r,s,c)=>choose(c);return low;};
    // (The coarse step has the same points: whatever others add to them or change in them is there, too.)
    const low=wear(giant.mesh,false),lowShade=twin&&wear(twin,true),same=()=>{if(!four)return;for(const k in A)if(coarser.attributes[k]!==A[k])coarser.setAttribute(k,A[k]);if(low&&low.material!==giant.mesh.material)low.material=giant.mesh.material;};same();
    return {stones:list,same,triangles:T,ball,low,lowShade};
  })();

  // ---------- the trees of the land: square by square, only those in the picture ----------
  // mesh: scene.js's grove: one tree, and where they stand on a square of so many metres that repeats round you. Here: the same trees sorted into 12 x 12 fields, each field a draw of its own.
  const woods=(mesh,wide,from,CELLS=12)=>{const g=mesh.geometry,old=g.attributes.spot.array,n=old.length/4,size=wide/CELLS,cell=new Int32Array(n),many=new Int32Array(CELLS*CELLS+1);for(let i=0;i<n;i++){const c=min(CELLS-1,floor(old[i*4]/size))+CELLS*min(CELLS-1,floor(old[i*4+1]/size));cell[i]=c;many[c+1]++;}
    for(let c=0;c<CELLS*CELLS;c++)many[c+1]+=many[c];const at=many.slice(),spot=new Float32Array(n*4);for(let i=0;i<n;i++){const o=at[cell[i]]++*4;for(let k=0;k<4;k++)spot[o+k]=old[i*4+k];}
    // One tree: its points that lie on each other are one.
    const p=g.attributes.position.array,point=[],index=[],known=new Map();for(let i=0;i<p.length;i+=3){const k=p[i]+','+p[i+1]+','+p[i+2];if(!known.has(k)){known.set(k,point.length/3);point.push(p[i],p[i+1],p[i+2]);}index.push(known.get(k));}
    const position=new THREE.Float32BufferAttribute(point,3),turn=new THREE.BufferAttribute(new Uint16Array(index),1),all=new THREE.InstancedInterleavedBuffer(spot,4,1),fields=[];
    for(let c=0;c<CELLS*CELLS;c++){const k=many[c+1]-many[c];if(!k)continue;const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',position);q.setIndex(turn);q.setAttribute('spot',new THREE.InterleavedBufferAttribute(all,4,many[c]*4));q.instanceCount=k;const m=new THREE.Mesh(q,mesh.material);m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=mesh.renderOrder;m.name='LIGHT woods';mesh.add(m);fields.push({m,x:(c%CELLS+.5)*size,z:(floor(c/CELLS)+.5)*size});}
    // The whole at once is not drawn any more.
    mesh.layers.disableAll();
    const planes=new THREE.Frustum(),box=new THREE.Box3();
    return cam=>{if(!mesh.visible)return;planes.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const x0=cam.position.x,z0=cam.position.z,u=mesh.material.uniforms.from.value,R=min(4400,u.y),h=size/2+8;let trees=0;
      for(const f of fields){let on=false;if(knobs.off)on=true;else{const dx=f.x-x0-wide*Math.round((f.x-x0)/wide),dz=f.z-z0-wide*Math.round((f.z-z0)/wide);
          // (A field may lie across the seam, half of it on the other side.)
          for(const a of abs(dx)+h>wide/2?[dx,dx-Math.sign(dx)*wide]:[dx])for(const b of abs(dz)+h>wide/2?[dz,dz-Math.sign(dz)*wide]:[dz]){if(on)break;const nx=max(0,abs(a)-h),nz=max(0,abs(b)-h);if(nx*nx+nz*nz>R*R||hypot(abs(a)+h,abs(b)+h)<u.x)continue;box.min.set(x0+a-h,-200,z0+b-h);box.max.set(x0+a+h,2700,z0+b+h);on=planes.intersectsBox(box);}}
        f.m.visible=on;if(on)trees+=f.m.geometry.instanceCount;}stats.trees=trees;};};

  return {knobs,stats,rock,woods,before(){rock.same();}};
};
