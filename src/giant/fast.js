'use strict';
// THE GREAT LEVEL, DRAWN CHEAPLY (?level=full, ?level=journey; browser only). Nothing looks or plays otherwise; each cure hangs on hooks marked // FAST and can be taken out by itself. ?fast=0: all of it off.
// Before: some 500 draw calls a picture, each of the fine cubes three times with sixty uniforms told anew each time; that was two thirds of a picture's time. Now what looks the same is one call:
// pool: many pieces in the same few buffers of the card, what differs from piece to piece in one small texture (a row each), one call for all that are seen (multi-draw; where the browser has none, one short call each, nothing told between).
// cubes, middle, tufts: the fine rock (look.js), the coarse (middle.js), what grows on it. gather: his body and his machines (look.js: giantPieces). later, work: what may wait is done bit by bit, never more than a few ms a picture.
const giantFast=(()=>{
  const on=typeof location!=='undefined'&&!/[?&]fast=0/.test(location.search),{max,min,hypot,sqrt}=Math;

  // ==================== work that may wait ====================
  // later(f, key, late): f(until) does some of it until that time (performance.now) and says whether it is done; key: drop(key) takes it back; late: it comes after all that is not.
  const line=[];const later=(f,key=null,late=false)=>{const j={f,key,late};let i=line.length;if(!late)while(i&&line[i-1].late)i--;line.splice(i,0,j);},drop=key=>{for(let i=line.length-1;i>=0;i--)if(line[i].key===key)line.splice(i,1);};
  function work(ms){if(!line.length)return;const until=performance.now()+ms;while(line.length&&performance.now()<until){const j=line[0];if(!j.f(until))break;const i=line.indexOf(j);if(i>=0)line.splice(i,1);}}

  // ==================== the card is told less ====================
  // one(key, make): materials that differ in nothing are one: what they are told is told once, not for each mesh.
  const shared=new Map(),one=(key,make)=>{if(!on)return make();let m=shared.get(key);if(!m)shared.set(key,m=make());return m;};
  // rows(renderer, texture, from, to): of a texture of numbers only these rows go to the card (three.js would send all of it).
  function rows(renderer,t,from,to){const p=renderer.properties.get(t),{data,width:w}=t.image;if(!p.__webglTexture||p.__version!==t.version){t.needsUpdate=true;return;}const gl=renderer.getContext();renderer.state.bindTexture(gl.TEXTURE_2D,p.__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texSubImage2D(gl.TEXTURE_2D,0,0,from,w,to-from,gl.RGBA,gl.FLOAT,data,from*w*4);}
  // list(geometry, {name: [size, where in the row]}, long: numbers in a row, room: rows, gone(row, i): makes one that is not seen): a list of plants .. of which pieces come and go: only what is new goes to the card. put(numbers) -> piece, take(piece).
  function list(g,parts,long,room,gone){const s={n:0,b:null};let free=null;
    const size=n=>{const was=s.b&&s.b.array,a=new Float32Array(n*long);if(was)a.set(was);s.b=new THREE.InstancedInterleavedBuffer(a,long);s.b.setUsage(THREE.DynamicDrawUsage);for(const k in parts)g.setAttribute(k,new THREE.InterleavedBufferAttribute(s.b,parts[k][0],parts[k][1]));g._maxInstanceCount=undefined;const old=free;free=heap(n);if(old){free.free.length=0;for(const f of old.free)free.free.push(f);free.give(was.length/long,n-was.length/long);}};size(room);
    const send=(at,n)=>{s.b.addUpdateRange(at*long,n*long);s.b.needsUpdate=true;};
    s.put=l=>{const n=l.length/long;let at=free.take(n);while(at<0){size(Math.ceil((s.b.array.length/long+n)*1.5));at=free.take(n);}s.b.array.set(l,at*long);send(at,n);s.n=max(s.n,at+n);g.instanceCount=s.n;return {at,n};};
    s.take=p=>{if(!p.n)return;const a=s.b.array;for(let i=p.at;i<p.at+p.n;i++)gone(a,i*long);send(p.at,p.n);free.give(p.at,p.n);const l=free.free[free.free.length-1];if(l&&l[1]===a.length/long){s.n=l[0];g.instanceCount=s.n;}};return s;}
  // asleep(scene): what is hidden is not worked out anew in each picture; all of it is, once it is seen again.
  function asleep(scene){if(!on||scene.fast)return;scene.fast=true;const plain=THREE.Object3D.prototype.updateMatrixWorld,go=(o,force)=>{if(!o.visible){o.fastLate=true;return;}if(o.updateMatrixWorld!==plain){o.updateMatrixWorld(force||!!o.fastLate);o.fastLate=false;return;}
      if(o.fastLate){o.fastLate=false;force=true;}if(o.matrixAutoUpdate)o.updateMatrix();if(o.matrixWorldNeedsUpdate||force){if(o.parent===null)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);o.matrixWorldNeedsUpdate=false;force=true;}
      const l=o.children;for(let i=0;i<l.length;i++){const c=l[i];if(c.matrixWorldAutoUpdate===true||force)go(c,force);}};
    scene.updateMatrixWorld=function(force){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||force){this.matrixWorld.copy(this.matrix);this.matrixWorldNeedsUpdate=false;force=true;}for(const c of this.children)if(c.matrixWorldAutoUpdate===true||force)go(c,!!force);};}

  // ==================== the shaders, before he is shown and after ====================
  // START. A shader costs three times: it is begun (some ms here), made (the card's own workers: 0.1 to 0.3 s, a new visitor's 190 take 10 s), and finished by the driver when something is drawn with it for the first time (50 to 290 ms in the card's own process, all wait for that). Whatever is new to the card waits behind all that is under way.
  // Most have two kinds, by day and by night (night.js). The first picture, behind the bar, wears that of the night (by day it looks the same). It is worn on until the other kind is ready, too: so a click on the start card at once waits only for what the first pictures need (need, once); the rest (rest, twice) is made while the card is read; after a click only in the menu. Never as you play: tried: even one at a time stopped the picture for 0.1 to 0.4 s, eleven times in ten seconds; and the kind of the night costs no more by day (5.4 ms a picture, not 5.3).
  // warm(renderer, night, [[scene, camera, target, own] ..]): notes every shader there is, also of what is hidden now. own: what has a kind of the night in there is his and near you: needed at once.
  let need=[],rest=[],once=[],twice=[],dark=null,gate=null,done=!on;const seen=new Set(),little=new Map();
  function warm(renderer,night,scenes){dark=night;need=[];rest=[];once=[];twice=[];const two=night?night.mine():new Set();
    for(const [s,c,t,own] of scenes){const had=new Map(),same=new Set();if(s)s.traverse(o=>{const kind=(o.isInstancedMesh?1:0)+(o.isBatchedMesh?2:0)+(o.isSkinnedMesh?4:0)+(o.geometry&&o.geometry.attributes.color?8:0),l=[];
      for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||(had.get(m)||[]).includes(kind))continue;had.set(m,[...had.get(m)||[],kind]);/* (Most materials share their shader with others: each once.) */const k=[m.type,m.side,m.transparent,m.blending,m.depthWrite,m.depthTest,m.alphaToCoverage,m.vertexColors,!!m.map,kind,JSON.stringify(m.defines||0),m.customProgramCacheKey(),m.vertexShader,m.fragmentShader].join('|');if(same.has(k))continue;same.add(k);l.push(m);
        if(t&&o.isMesh&&o.geometry&&m.isShaderMaterial&&!m.lights){let v=true;for(let q=o;q&&v;q=q.parent)v=q.visible;once.push([o,m,c,t,false,v||m.vertexShader.length+m.fragmentShader.length>2e4||own&&two.has(m)/* (hidden, but there at once: trees; iron, vines, doors, storm, what grows on the rock near you) */]);if(two.has(m))twice.push([o,m,c,t,true]);}}
      if(!l.length)return;need.push([o,c,t,s,[]]);const d=l.filter(m=>two.has(m));if(d.length)rest.push([o,c,t,s,d]);});}
    open(renderer);}
  // heavy: how long a shader is, for the bar: twice as long takes about three times as long.
  const heavy=new Map(),weight=o=>{let n=0;for(const m of [].concat(o.material||[]))n=max(n,(m.vertexShader||'').length+(m.fragmentShader||'').length);return (n+2e3)**1.5;};
  // open(renderer): how many of the last shaders are not known to be ready: from the oldest one that is not. (Only about the last 128 begun may the browser be asked without waiting; about an older one it answers when all that is under way is done: 14 s. So each is asked in time, and not more than ROOM are begun beyond the oldest.)
  // side(renderer): does the browser make shaders beside the page, and tell when one is ready (KHR_parallel_shader_compile)? (Without a renderer: the one asked about last.) Firefox has no such thing: there nothing of AHEAD is done, all is as it was before: it makes them one after the other (ride: 175 in 10.7 s on a quiet computer); begun while he is built they only stop the building, and all of them before the first picture is 1 to 2 s later than some of them after it.
  let sure=false;const side=renderer=>{if(renderer)sure=!renderer.extensions||renderer.extensions.has('KHR_parallel_shader_compile');return on&&sure;};
  const ROOM=120,open=renderer=>{const l=renderer.info.programs;let i=0;while(i<l.length&&(!l[i].isReady||l[i].isReady()))i++;return l.length-i;};
  // make: begins those in the list, at most room new ones, for ms at most. The other kind of a material: it wears it for this moment only.
  function make(renderer,list,ms,room){const l=renderer.info.programs,had=l.length,was=renderer.getRenderTarget(),end=performance.now()+ms;while(list.length&&l.length-had<room){const [o,c,t,s,day]=list.shift();for(const m of day)dark.one(m,false);renderer.setRenderTarget(t);const n=l.length;renderer.compile(o,c,s);for(let i=n;i<l.length;i++)heavy.set(l[i],weight(o));for(const m of day)dark.one(m,true);if(performance.now()>end)break;}renderer.setRenderTarget(was);const gl=renderer.getContext();if(l.length>had&&(stage||begun)&&gl.flush)gl.flush();/* (AHEAD: now, and all in one go: each by itself was slower by half: then the card's helpers, who translate them, stand idle) */}
  // settle(renderer, ms): the finished ones are looked at once (three.js does it when they are first drawn with), a few at a time; -> all of them?
  function settle(renderer,ms){const end=performance.now()+ms;for(const p of renderer.info.programs){if(seen.has(p))continue;if(performance.now()>end||p.isReady&&!p.isReady())return false;p.getUniforms();p.getAttributes();seen.add(p);}return true;}
  // draw: a corner is drawn with each in the list, into a little picture of the same kind; a long one by itself, short ones a few together (budget: letters), the next when the card is done. -> nothing left, and the card done?
  function draw(renderer,list,budget){const gl=renderer.getContext();if(gate){if(gl.getSyncParameter(gate,gl.SYNC_STATUS)!==gl.SIGNALED)return false;gl.deleteSync(gate);gate=null;}if(!list.length)return true;for(let n=budget;n>0&&list.length;){const q=list.shift();n-=q[1].fragmentShader.length+q[1].vertexShader.length;touch(renderer,q);}gate=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();return false;}
  // idle: has the card done all it was asked so far? (To ask it anything before that stops the page.)
  let still=null;function idle(renderer){const gl=renderer.getContext();if(!gl.fenceSync)return true;if(!still){still=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();return false;}if(gl.getSyncParameter(still,gl.SYNC_STATUS)!==gl.SIGNALED)return false;gl.deleteSync(still);still=null;return true;}

  // ==================== what a camera sees ====================
  // Six planes, inwards: f(x, y, z, r): is any of this ball in the picture? near: false: also what is before the near plane.
  const P=new Float64Array(24);let M0=null;
  function look(projection,inverse,near=true){M0=M0||new THREE.Matrix4();const e=M0.multiplyMatrices(projection,inverse).elements;for(let i=0;i<6;i++){const a=i>>1,s=i&1?-1:1;let l=0;for(let k=0;k<4;k++)P[i*4+k]=e[k*4+3]+s*e[k*4+a];l=1/hypot(P[i*4],P[i*4+1],P[i*4+2]);for(let k=0;k<4;k++)P[i*4+k]*=l;}if(!near){P[16]=P[17]=P[18]=0;P[19]=1e9;}}
  const sees=(x,y,z,r)=>{for(let p=0;p<24;p+=4)if(P[p]*x+P[p+1]*y+P[p+2]*z+P[p+3]<-r)return false;return true;};
  // gaze(projection, frame -> his world, your eyes in the frame): what you see of his world in this picture; there(x, y, z, r): is any of this ball in it? round: counts the pictures.
  const G=new Float64Array(20);let gm=null,round=0;function gaze(projection,here,eyes){gm=gm||new THREE.Matrix4();const e=gm.multiplyMatrices(here,eyes).invert().premultiply(projection).elements;round++;let n=0;for(const [a,s] of [[0,1],[0,-1],[1,1],[1,-1],[2,-1]]){for(let k=0;k<4;k++)G[n+k]=e[k*4+3]+s*e[k*4+a];const l=1/hypot(G[n],G[n+1],G[n+2]);for(let k=0;k<4;k++)G[n+k]*=l;n+=4;}}
  const there=(x,y,z,r)=>{for(let p=0;p<20;p+=4)if(G[p]*x+G[p+1]*y+G[p+2]*z+G[p+3]<-r)return false;return true;};
  // A mesh drawn in many stretches of its index: list: [first (bytes), count] in S, C.
  const batch=(g,m,n)=>{const q=new THREE.Mesh(g,m);q.isBatchedMesh=true;q._multiDrawStarts=new Int32Array(n);q._multiDrawCounts=new Int32Array(n);q._multiDrawCount=0;q.frustumCulled=false;q.matrixAutoUpdate=false;q.name='FAST';return q;};
  const room=(q,n)=>{if(q._multiDrawStarts.length<n){q._multiDrawStarts=new Int32Array(n*2);q._multiDrawCounts=new Int32Array(n*2);}};
  // Put a list in order by a number for each: nearly sorted from the last picture, so by insertion.
  const order=(l,n,d)=>{for(let i=1;i<n;i++){const a=l[i],v=d[a];let j=i-1;while(j>=0&&d[l[j]]>v){l[j+1]=l[j];j--;}l[j+1]=a;}};

  // ==================== the pool ====================
  // Pages of V points and I corners each; a piece lies in one of them. rows: texture of what differs: ROW dots for each piece: its matrix (3), spot and bone, ring, lie.
  const V=524288,I=3145728,ROW=6,HEAD=`uniform highp sampler2D slots;attribute float slot;flat varying vec4 ring;
    void piece(out mat4 M,out vec3 spot,out float bone,out float lie){int s=int(slot+.5);ivec2 q=ivec2(0,s);vec4 a=texelFetch(slots,q,0),b=texelFetch(slots,q+ivec2(1,0),0),c=texelFetch(slots,q+ivec2(2,0),0),d=texelFetch(slots,q+ivec2(3,0),0);M=mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);spot=d.xyz;bone=d.w;ring=texelFetch(slots,q+ivec2(4,0),0);lie=texelFetch(slots,q+ivec2(5,0),0).x;}\n`;
  const PARTS=[['position',3,'pos'],['normal',3,'nor'],['base',3,'base'],['gap',1,'gap'],['info',4,'info'],['slot',1,null]];
  // Free stretches of a page: [from, to) sorted.
  const heap=n=>{const free=[[0,n]];return {free,take(k){if(!k)return 0;for(let i=0;i<free.length;i++){const f=free[i];if(f[1]-f[0]<k)continue;const at=f[0];f[0]+=k;if(f[0]===f[1])free.splice(i,1);return at;}return -1;},
    give(at,k){let i=0;while(i<free.length&&free[i][0]<at)i++;free.splice(i,0,[at,at+k]);if(i+1<free.length&&free[i][1]===free[i+1][0]){free[i][1]=free[i+1][1];free.splice(i+1,1);}if(i&&free[i-1][1]===free[i][0]){free[i-1][1]=free[i][1];free.splice(i,1);}}};};
  function pool(renderer,slots=512){
    const gl=renderer.getContext(),pages=[],data=new Float32Array(slots*ROW*4),tex=new THREE.DataTexture(data,ROW,slots,THREE.RGBAFormat,THREE.FloatType),empty=Array.from({length:slots},(_,i)=>slots-1-i);tex.needsUpdate=true;let lo=slots,hi=0;
    // kinds: f(geometry) -> the meshes that draw a page.
    const kinds=[];
    function page(){const g=new THREE.BufferGeometry(),q={g,buffers:{},v:heap(V),i:heap(I),meshes:[],n:0};g.boundingSphere=new THREE.Sphere();
      for(const [k,w] of PARTS){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,V*w*4,gl.STATIC_DRAW);q.buffers[k]=b;g.setAttribute(k,new THREE.GLBufferAttribute(b,gl.FLOAT,w,4,V));}
      gl.bindBuffer(gl.ARRAY_BUFFER,null);gl.bindVertexArray(null);const x=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,x);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I*4,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);q.x=x;g.setIndex(new THREE.GLBufferAttribute(x,gl.UNSIGNED_INT,1,4,I));
      pages.push(q);for(const f of kinds)q.meshes.push(f(g));return q;}
    // r: {pos, nor, base, gap, info, idx}. -> the piece: {page, slot, at, count (corners), from, points}. (ROWS: no row free: null, and nothing is taken: near.js, middle.js: yields. It threw, in every picture from then on.)
    let big=new Uint32Array(1<<16),own=new Float32Array(1<<14);
    function add(r){if(!empty.length)return null;const n=r.pos.length/3,m=r.idx.length;let q=null,v=-1,i=-1;for(const e of pages){v=e.v.take(n);if(v<0)continue;i=e.i.take(m);if(i<0){e.v.give(v,n);v=-1;continue;}q=e;break;}
      if(!q){q=page();v=q.v.take(n);i=q.i.take(m);}const slot=empty.pop();if(own.length<n)own=new Float32Array(n*2);if(big.length<m)big=new Uint32Array(m*2);q.n++;const c={page:q,slot,from:v,points:n,at:i,count:m};if(!n||!m)return c;/* (nothing to see in it; and to the card a length of 0 means: all) */own.fill(slot,0,n);for(let k=0;k<m;k++)big[k]=r.idx[k]+v;
      for(const [k,w,from] of PARTS){gl.bindBuffer(gl.ARRAY_BUFFER,q.buffers[k]);const a=from?r[from]:own;gl.bufferSubData(gl.ARRAY_BUFFER,v*w*4,a,0,n*w);}gl.bindBuffer(gl.ARRAY_BUFFER,null);
      gl.bindBuffer(gl.COPY_WRITE_BUFFER,q.x);gl.bufferSubData(gl.COPY_WRITE_BUFFER,i*4,big,0,m);gl.bindBuffer(gl.COPY_WRITE_BUFFER,null);return c;}
    const remove=c=>{if(c.points)c.page.v.give(c.from,c.points);if(c.count)c.page.i.give(c.at,c.count);c.page.n--;empty.push(c.slot);};
    let told=false,some=false;const put=(o,v)=>{if(data[o]!==v&&Math.fround(v)!==data[o]){data[o]=v;some=true;}};
    // m: 16 numbers, how the piece's part lies; x, y, z: its corner there.
    function row(slot,m,x,y,z,spot,bone,r0,r1,r2,r3,lie){const o=slot*ROW*4;for(let i=0;i<3;i++){put(o+i*4,m[i]);put(o+i*4+1,m[4+i]);put(o+i*4+2,m[8+i]);put(o+i*4+3,m[i]*x+m[4+i]*y+m[8+i]*z+m[12+i]);}put(o+12,spot.x);put(o+13,spot.y);put(o+14,spot.z);put(o+15,bone);put(o+16,r0);put(o+17,r1);put(o+18,r2);put(o+19,r3);put(o+20,lie);if(some){some=false;told=true;if(slot<lo)lo=slot;if(slot>=hi)hi=slot+1;}}
    const flush=()=>{if(told){told=false;rows(renderer,tex,lo,hi);lo=slots;hi=0;}};
    return {pages,kinds,add,remove,row,flush,tex,get free(){return empty.length;}/* rows */,uniform:{value:tex},ready(){if(!pages.length)page();}};
  }
  // His own vertex lines, told from the row instead of by uniforms.
  const told=(v,turn)=>v.replace('uniform vec3 spot,eyeAt;uniform float lie,bone;','uniform vec3 eyeAt;'+HEAD).replace('uniform vec4 ring;','').replace('void main(){','void main(){mat4 MM;vec3 spot;float bone,lie;piece(MM,spot,bone,lie);').replace('projectionMatrix*modelViewMatrix*vec4(p,1.)','projectionMatrix*'+turn+'*(MM*vec4(p,1.))').replace(/\bmodelMatrix\b/g,'MM'),flat=f=>f.replace('uniform vec4 ring;','flat varying vec4 ring;');

  // ==================== the fine cubes (look.js) ====================
  // o: {world, U, S, wide (giantSkin.wide), vertex, frag, masks, group, shades}. The mask is drawn with the same eye as the cubes themselves (in your frame), so the two fit to a hair.
  function cubes(o){
    const {U,S}=o,G=pool(o.world.renderer),all=[],nearView={value:new THREE.Matrix4()},slots=G.uniform,one=(c,m)=>new THREE.ShaderMaterial({uniforms:c,...m});
    const mat=one({...U,slots},{vertexShader:told(o.vertex,'viewMatrix'),fragmentShader:flat(o.frag)}),
      depth=one({slots,eyeAt:U.eyeAt},{side:THREE.DoubleSide,vertexShader:HEAD+'varying vec3 vF;void main(){mat4 MM;vec3 spot;float bone,lie;piece(MM,spot,bone,lie);vF=(MM*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*(MM*vec4(position,1.));}',fragmentShader:'flat varying vec4 ring;uniform vec3 eyeAt;varying vec3 vF;void main(){float r=distance(vF,eyeAt);if(r<ring.x||r>ring.y+1.)discard;gl_FragColor=vec4(1.);}'}),
      mask=one({slots,eyeAt:U.eyeAt,dotAt:U.dotAt,nearView},{colorWrite:false,side:THREE.DoubleSide,vertexShader:HEAD+`attribute vec3 base;attribute float gap;attribute vec4 info;uniform mat4 nearView;uniform vec3 eyeAt;uniform float dotAt;varying float vR,vM;
        void main(){mat4 MM;vec3 spot;float bone,lie;piece(MM,spot,bone,lie);vec3 p=position,f=(MM*vec4(p,1.)).xyz;float r=distance(f,eyeAt);p-=base*gap*smoothstep(.45*lie,.96*lie,r)+normal*r*dotAt*1.6;vR=r;vM=info.w;gl_Position=projectionMatrix*(nearView*(MM*vec4(p,1.)));if(gl_Position.w>0.)gl_Position.z=max(gl_Position.z,-gl_Position.w*.9999);}`,
        fragmentShader:'flat varying vec4 ring;varying float vR,vM;void main(){if(vM>.99||vR>ring.y-1.7||vR<ring.x)discard;gl_FragColor=vec4(1.);}'});
    const NEAR=30;/* (so far the rows of the finest are told in any case: for what grows on them) */let near=null,eye=null,camera=null,done=false;const seen=[],lit=[],sort=new Float64Array(512),at=new Map(),v=new THREE.Vector3(),v2=new THREE.Vector3();
    // Once a picture, before the first of them is drawn (then all is known: middle.js has told how far each part is cut away): each cube's row, whether any of it can be seen, which are in the picture.
    function tell(){if(done)return;done=true;seen.length=0;at.clear();look(camera.projectionMatrix,camera.matrixWorldInverse,false);
      for(const c of all){const q=near.parts.get(c.part);c.on=false;if(!q||!q.e)continue;const s=S.of(c.part),l=c.level,r1=s[l],r0=l?s[l-1]:-1;if(l&&r1<=r0)continue;
        let e=at.get(q);if(!e)at.set(q,e=v.copy(eye).applyMatrix4(q.at).clone());const w=c.wide,m=q.back.elements,ax=e.x-c.x,ay=e.y-c.y,az=e.z-c.z,d=hypot(max(0,-ax,ax-w),max(0,-ay,ay-w),max(0,-az,az-w));
        if(d>(l?r1+3:max(r1+3,NEAR))||hypot(max(ax,w-ax),max(ay,w-ay),max(az,w-az))<r0-4)continue;
        G.row(c.fast.slot,m,c.x,c.y,c.z,c.spot,c.part,r0,r1,l,0,max(s[2],U.cuts.value[c.part],1));if(d>r1+3||r1<=0)continue;c.on=true;const x=c.x+w/2,y=c.y+w/2,z=c.z+w/2;c.mx=m[0]*x+m[4]*y+m[8]*z+m[12];c.my=m[1]*x+m[5]*y+m[9]*z+m[13];c.mz=m[2]*x+m[6]*y+m[10]*z+m[14];c.mr=w*.9+3;
        if(sees(c.mx,c.my,c.mz,c.mr)){sort[c.fast.slot]=d;seen.push(c);}}
      seen.sort((a,b)=>sort[a.fast.slot]-sort[b.fast.slot]);G.flush();}
    const fill=(q,page,l)=>{let n=0;room(q,l.length);const S=q._multiDrawStarts,C=q._multiDrawCounts;for(const c of l)if(c.fast.page===page&&c.fast.count){S[n]=c.fast.at*4;C[n++]=c.fast.count;}q._multiDrawCount=n;};
    const of=g=>G.pages.find(p=>p.g===g);
    G.kinds.push(g=>{const q=batch(g,mask,64);q.renderOrder=-9;q.onBeforeRender=()=>{tell();fill(q,of(g),seen);};o.masks.add(q);return q;},g=>{const q=batch(g,mat,64);q.onBeforeRender=()=>{tell();fill(q,of(g),seen);};o.group.add(q);return q;},
      g=>{const q=batch(g,depth,64);q.onBeforeRender=(r,s,lamp)=>{tell();look(lamp.projectionMatrix,lamp.matrixWorldInverse);lit.length=0;for(const c of all)if(c.on&&sees(c.mx,c.my,c.mz,c.mr))lit.push(c);fill(q,of(g),lit);};o.shades.add(q);return q;});
    G.ready();
    return {pool:G,all,mat,mask,depth,slots,
      show(c,r){const f=G.add(r);if(!f)return false;/* ROWS */const h=o.world.giant.uniforms.home.value[c.part];c.fast=f;c.wide=o.wide(c.level);c.spot=new THREE.Vector3(h.x+c.x/10,h.y+c.y/10,h.z+c.z/10);c.on=false;all.push(c);const q=eye&&near.parts.get(c.part);if(!q||!q.e||v.copy(eye).applyMatrix4(q.at).distanceTo(v2.set(c.x+c.wide/2,c.y+c.wide/2,c.z+c.wide/2))<60+c.wide)S.stamp=(S.stamp||0)+1;},
      hide(c){const i=all.indexOf(c);if(i>=0)all.splice(i,1);G.remove(c.fast);c.fast=null;drop(c);},
      // Before anything is drawn. camera: yours, in your frame.
      view(n,e,k){near=n;eye=e;camera=k;done=false;nearView.value.copy(k.matrixWorldInverse);},
      // How the part of a cube lies in your frame, for what grows on it; metres to its nearest corner.
      get eye(){return eye;},partOf:c=>{const q=near&&near.parts.get(c.part);return q&&q.e?q:null;}};
  }

  // ==================== the coarse cubes behind them (middle.js) ====================
  // o: {world, top, vertex, frag, uniforms, of(part): how far the near ones of it go}. Their places are told from your eyes on, so that they lie still however far out on the plain he is.
  function middle(o){
    const G=pool(o.world.renderer,1024),all=[],slots=G.uniform,own={...o.uniforms,slots,here:{value:new THREE.Matrix4()},eyeAt:{value:new THREE.Vector3()}},mat=new THREE.ShaderMaterial({uniforms:own,vertexShader:told(o.vertex,'mat4(mat3(viewMatrix))'),fragmentShader:flat(o.frag)}),seen=[],sort=new Float64Array(1024),m=new Float64Array(16);
    G.kinds.push(g=>{const q=batch(g,mat,256);q.renderOrder=-1;q.onBeforeRender=(r,s,k)=>{
      const e=k.matrixWorld.elements,X=e[12],Y=e[13],Z=e[14],page=G.pages.find(p=>p.g===g);
      // (VET: in the leap of the ride he is cut away round the first camp, not round you: the coarse cubes stand round the same place, else he had a hole there.)
      const mid=o.uniforms.eyeAt.value,C=own.eyeAt.value.set(mid.x-X,mid.y-Y,mid.z-Z);if(C.lengthSq()<4)C.set(0,0,0);look(k.projectionMatrix,k.matrixWorldInverse);seen.length=0;
      for(const c of all){if(!c.fast.count||c.fast.page!==page)continue;const s=c.q.shown;if(!(s[c.i]>(c.i?s[0]:0)))continue;const n0=o.of(c.part)[2],r=c.ring;r[0]=c.i?max(n0,s[0]):n0;r[1]=s[c.i];r[2]=c.level;r[3]=c.i?14:9;c.lie=max(s[0],s[1],1);const a=c.q.at.elements,w=c.w,x=c.x+w/2,y=c.y+w/2,z=c.z+w/2,mx=a[0]*x+a[4]*y+a[8]*z+a[12],my=a[1]*x+a[5]*y+a[9]*z+a[13],mz=a[2]*x+a[6]*y+a[10]*z+a[14];if(!sees(mx,my,mz,w*.87+9))continue;
        const d=hypot(mx-X,my-Y,mz-Z),off=C.x||C.y||C.z?hypot(mx-X-C.x,my-Y-C.y,mz-Z-C.z):d;if(off-w*.87-10>c.ring[1]||off+w*.87+10<c.ring[0]-c.ring[3])continue;sort[c.fast.slot]=d;seen.push(c);for(let i=0;i<12;i++)m[i]=a[i];m[12]=a[12]-X;m[13]=a[13]-Y;m[14]=a[14]-Z;m[15]=1;G.row(c.fast.slot,m,c.x,c.y,c.z,c.spot,c.part,c.ring[0],c.ring[1],c.ring[2],c.ring[3],c.lie);}
      own.here.value.makeTranslation(X,Y,Z);seen.sort((a,b)=>sort[a.fast.slot]-sort[b.fast.slot]);let n=0;room(q,seen.length);for(const c of seen){q._multiDrawStarts[n]=c.fast.at*4;q._multiDrawCounts[n++]=c.fast.count;}q._multiDrawCount=n;G.flush();};o.top.add(q);return q;});
    G.ready();
    return {pool:G,mat,all,add(c,r){const f=G.add(r);if(!f)return false;/* ROWS */const h=o.world.giant.uniforms.home.value[c.part];c.fast=f;c.spot=new THREE.Vector3(h.x+c.x/10,h.y+c.y/10,h.z+c.z/10);c.ring=[0,0,0,0];c.lie=1;all.push(c);return true;},remove(c){const i=all.indexOf(c);if(i>=0)all.splice(i,1);G.remove(c.fast);c.fast=null;}};
  }

  // ==================== what grows on the finest cubes (look.js: giantTufts) ====================
  // kinds: [{shape: [position, a, index], mat, far: how far one sees it (m)}]. Each cube's own plants are kept as numbers; those near you are put together into one list for each kind, anew only as you come to others.
  function tufts(fine,kinds,shown){
    const sets=kinds.map(k=>{const g=new THREE.InstancedBufferGeometry(),o=k.mat,m=new THREE.ShaderMaterial({side:o.side,uniforms:{...o.uniforms,slots:fine.slots},fragmentShader:o.fragmentShader,vertexShader:HEAD.replace('flat varying vec4 ring;','').replace('ring=texelFetch(slots,q+ivec2(4,0),0);','')+o.vertexShader.replace('void main(){','void main(){mat4 MM;vec3 spot9;float b9,l9;piece(MM,spot9,b9,l9);').replace(/\bmodelMatrix\b/g,'MM')});
      g.setAttribute('position',k.shape[0]);g.setAttribute('a',k.shape[1]);g.setIndex(k.shape[2]);g.instanceCount=0;g.boundingSphere=new THREE.Sphere();const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.matrixAutoUpdate=false;q.visible=false;q.name='FAST';
      const s={g,q,far:k.far,b:null,own:null,has:new Set(),dirty:true};s.size=n=>{s.b=new THREE.InstancedInterleavedBuffer(new Float32Array(n*13),13);s.b.setUsage(THREE.DynamicDrawUsage);['at','nor','tone'].forEach((n,i)=>g.setAttribute(n,new THREE.InterleavedBufferAttribute(s.b,4,i*4)));g.setAttribute('slot',new THREE.InterleavedBufferAttribute(s.b,1,12));g._maxInstanceCount=undefined;/* (three.js: else never more than the first list had) */};s.size(1024);return s;});
    const EDGE=6,v=new THREE.Vector3();
    return {sets,meshes:sets.map(s=>s.q),
      grown(c,lists){c.green=lists.map(l=>l.length?new Float32Array(l):null);},
      gone(c){if(c.green)for(const s of sets)if(s.has.has(c))s.dirty=true;c.green=null;},
      // Once a picture, once the cubes' rows are told. (A cube that is not seen has no row: near you all are.)
      view(){for(const [i,s] of sets.entries()){if(!(shown[0]>0)){s.q.visible=false;continue;}s.q.visible=s.g.instanceCount>0;let need=s.dirty;const want=[];
          for(const c of fine.all){if(c.level||!c.green||!c.green[i])continue;const q=fine.partOf(c);if(!q)continue;const e=v.copy(fine.eye).applyMatrix4(q.at),w=c.wide,d=hypot(max(0,c.x-e.x,e.x-c.x-w),max(0,c.y-e.y,e.y-c.y-w),max(0,c.z-e.z,e.z-c.z-w));c.gap=d;if(d<s.far+EDGE)want.push(c);if(d<s.far+.5&&!s.has.has(c))need=true;}
          for(const c of s.has)if(!c.green||!fine.partOf(c))need=true;
          if(!need)continue;s.dirty=false;s.has.clear();let n=0;for(const c of want)n+=c.green[i].length/12;if(n*13>s.b.array.length)s.size(Math.ceil(n*1.5));const A=s.b.array;let k=0;for(const c of want){s.has.add(c);const l=c.green[i],o=c.fast.slot;for(let j=0;j<l.length;j+=12){for(let h=0;h<12;h++)A[k+h]=l[j+h];A[k+12]=o;k+=13;}}
          s.b.clearUpdateRanges();s.b.addUpdateRange(0,k);s.b.needsUpdate=true;s.g.instanceCount=n;s.q.visible=n>0;}}};
  }

  // ==================== his body and his machines ====================
  // pieces: giantPieces, after machines(green): each piece keeps its place and size there; here they are drawn in one call for each look: his rock, its shadow, the machines, their shadow, the machines before the edge of the near rock.
  function gather(pieces,world,green,{cuts,hole},COARSE=1500){
    const {giant,twin}=world,F=giant.mesh.geometry.drawRange.count,{list,works}=pieces,take=o=>{if(o.parent)o.parent.remove(o);},near=new Set(works.map(c=>c.mesh));
    const pair=green.pairs.filter(p=>near.has(p[0])),mine=pair.map(p=>p[1]);for(const p of pair)green.pairs.splice(green.pairs.indexOf(p),1);
    const share=g=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);q.boundingSphere=new THREE.Sphere();return q;},dist=new Float64Array(max(list.length,works.length,1)),row=[];
    // l: the pieces; from(c), count(c): their stretch; keep(c): is it drawn at all?
    const make=(l,like,from,count,keep,parent)=>{const q=batch(share(l[0].g),like.material,l.length);q.renderOrder=like.renderOrder;const size=q.geometry.index.array.BYTES_PER_ELEMENT;
      q.onBeforeRender=(r,s,k)=>{look(k.projectionMatrix,k.matrixWorldInverse);const flat=k.isOrthographicCamera,e=k.matrixWorld.elements;row.length=0;for(let i=0;i<l.length;i++){const c=l[i],w=c.world,R=c.r*10;if(!keep(c)||!sees(w.x,w.y,w.z,R))continue;dist[i]=flat?0:hypot(w.x-e[12],w.y-e[13],w.z-e[14])-R;row.push(i);}
        if(!flat)order(row,row.length,dist);let n=0;const S=q._multiDrawStarts,C=q._multiDrawCounts;for(const i of row){const c=l[i],a=from(c,k)*size,b=count(c,k);if(n&&S[n-1]+C[n-1]*size===a)C[n-1]+=b;else{S[n]=a;C[n++]=b;}}q._multiDrawCount=n;};parent.add(q);return q;};
    const rough=(c,k)=>c.far2||k.right>5500;/* LIGHT: in the large shadow, whose dots are 3 m wide, all of him as he is from afar (half as many triangles; in the finer one only what is far) */
    const body=make(list,list[0].mesh,c=>c.far?F+c.a*3:c.a*12,c=>(c.b-c.a)*(c.far?3:12),c=>c.seen,giant.group),shade=make(list,list[0].shade,(c,k)=>rough(c,k)?F+c.a*3:c.a*12,(c,k)=>(c.b-c.a)*(rough(c,k)?3:12),()=>true,twin.parent),shades=[shade];let tech=null;
    if(works.length){const a=c=>c.a,b=c=>c.b-c.a;tech=make(works,works[0].mesh,a,b,()=>true,giant.group);shades.push(make(works,works[0].shade,a,b,()=>true,giant.tech.shade.parent));const k=make(works,mine[0],a,b,c=>c.close,mine[0].parent);k.matrixWorldAutoUpdate=false;green.pairs.push([tech,k]);tech.userData.close=false;}
    for(const c of [...list,...works]){take(c.mesh);take(c.shade);}for(const m of mine)take(m);const before=pieces.shade;
    // (Where each piece is in the world now: what is in the picture is chosen by that (make), so it is told anew for every picture, with eyes or without.)
    const place=c=>c.world.copy(c.g.boundingSphere.center).applyMatrix4(giant.group.matrixWorld);
    pieces.fast={body,shade,tech};pieces.shade=eye=>{before(eye);for(const q of shades){q.matrix.copy(twin.matrix);q.matrixWorldNeedsUpdate=true;}
      for(const c of list){c.seen=c.mesh.visible;place(c);if(!eye)continue;const d=c.world.distanceTo(eye),r=c.r*10;c.far=d-r>COARSE;c.far2=d-r>900;}
      if(tech){let some=false;for(const c of works){place(c);c.close=c.mesh.userData.close;some=some||c.close;}tech.userData.close=some;}};
    return pieces;
  }

  // hand(renderer, [scene ..]): all pictures and all shapes in these scenes go to the card now, before the first shader is begun: behind a line of shaders each of them would wait for seconds; so they take some hundredths. (Each shape is drawn once, with nothing to see of it: that is how three.js hands it over.)
  function hand(renderer,scenes){const had=new Set(),stage=new THREE.Scene(),eye=new THREE.Camera(),none=new THREE.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(0.,0.,2.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}',depthTest:false,depthWrite:false,colorWrite:false}),was=renderer.getRenderTarget(),to=new THREE.WebGLRenderTarget(1,1);
    for(const s of scenes)if(s)s.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||!m.uniforms||had.has(m))continue;had.add(m);for(const k in m.uniforms){const t=m.uniforms[k].value;if(!t||!t.isTexture||t.isRenderTargetTexture||had.has(t))continue;had.add(t);if(t.image&&t.version>0)renderer.initTexture(t);else if(!t.image)photos.push(t);}}
      const g=o.geometry;if(!o.isMesh||!g||had.has(g))return;had.add(g);const l=Object.values(g.attributes);if(!l.length||l.some(a=>a.isGLBufferAttribute)||g.index&&g.index.isGLBufferAttribute)return;const q=new THREE.Mesh(g,none);q.frustumCulled=false;q.matrixAutoUpdate=false;stage.add(q);});
    renderer.setRenderTarget(to);renderer.render(stage,eye);renderer.setRenderTarget(was);to.dispose();none.dispose();stage.clear();}
  // photos: pictures that were still being loaded then (the rock's, 2048 dots wide). The browser's own threads unpack them (else the page stood still for 90 ms, each), then (give: once no shader is under way: it would wait behind them) they are handed over, one a picture. -> is one still under way?
  const photos=[];function photo(renderer,give){for(let i=0;i<photos.length;i++){const t=photos[i],q=t.image;if(!q)continue;/* (never came: nobody waits for it) */if(t.fast===undefined){t.fast=null;if(typeof HTMLImageElement==='undefined'||!(q instanceof HTMLImageElement)||!t.flipY||t.premultiplyAlpha)t.fast=false;else fetch(q.src).then(r=>r.blob()).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(b=>{t.fast=b;},()=>{t.fast=false;});return true;/* (one a picture) */}
      if(give&&t.fast!==null){if(t.fast){t.image=t.fast;t.flipY=false;/* (it lies that way already) */t.needsUpdate=true;}renderer.initTexture(t);photos.splice(i,1);return true;}}return photos.some(t=>t.image);}
  function touch(renderer,[o,m,c,t,day]){const g=o.geometry,was=renderer.getRenderTarget(),clear=renderer.autoClear,kids=o.children,keep=[o.visible,o.frustumCulled,o.material,g.drawRange.start,g.drawRange.count,g.instanceCount,o.count],hooks=['onBeforeRender','onAfterRender'].map(k=>[k,Object.prototype.hasOwnProperty.call(o,k),o[k]]),B=o.isBatchedMesh,b=B&&[o._multiDrawCount,o._multiDrawStarts[0],o._multiDrawCounts[0]];
    let to=little.get(t);if(!to){to=new THREE.WebGLRenderTarget(4,4,{samples:t.samples,type:t.texture.type,format:t.texture.format,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});little.set(t,to);}
    try{if(day)dark.one(m,false);o.visible=true;o.frustumCulled=false;o.material=m;o.children=[];g.setDrawRange(0,3);if(g.isInstancedBufferGeometry)g.instanceCount=1;if(o.isInstancedMesh)o.count=1;if(B){o._multiDrawCount=1;o._multiDrawStarts[0]=0;o._multiDrawCounts[0]=3;}for(const [k] of hooks)o[k]=()=>{};renderer.autoClear=false;renderer.setRenderTarget(to);renderer.render(o,c);}
    finally{o.visible=keep[0];o.frustumCulled=keep[1];o.material=keep[2];o.children=kids;g.setDrawRange(keep[3],keep[4]);if(g.isInstancedBufferGeometry)g.instanceCount=keep[5];if(o.isInstancedMesh)o.count=keep[6];if(B){o._multiDrawCount=b[0];o._multiDrawStarts[0]=b[1];o._multiDrawCounts[0]=b[2];}for(const [k,own,f] of hooks)if(own)o[k]=f;else delete o[k];renderer.autoClear=clear;renderer.setRenderTarget(was);if(day)dark.one(m,true);}}
  // calm(renderer, clicked): may pictures be drawn: is all there that the first ones need? (Behind the start card: full-room.js: until then nothing is drawn, and nothing else is given to the card.) Before the click also the rest. It never waits itself; longer than 30 s it is not waited for.
  let spent=0,last=0,before=-1,there1=false,quiet=!on;function calm(renderer,clicked,behind=false/* AHEAD: the bar is still there, and the first picture not */){if(quiet)return true;if(!behind&&document.getElementById('loading'))return false;const t=performance.now();spent+=last?Math.min(1e3,t-last):0;last=t;/* (not while the window is behind another one) */const left=(renderer.info.programs.length-seen.size)*1e3+need.length+once.length;if(stage&&left!==before){before=left;spent=0;}/* (AHEAD: as long as it goes on it is waited for) */if(spent>3e4)return quiet=true;
    photo(renderer,false);const n=open(renderer);if(need.length){if(n<ROOM)make(renderer,need,behind?20:6,ROOM-n);return false;}
    if(clicked&&!there1&&once.some(q=>!q[5])){twice=[...once.filter(q=>!q[5]),...twice];once=once.filter(q=>q[5]);}/* (what is hidden is not needed at once: chips, dust, what flies at night) */
    if(!there1){if(n||!settle(renderer,behind?40:8)||photo(renderer,true)||!draw(renderer,once,clicked||behind?12e4:12e3))return false;there1=true;}
    if(behind)return true;return quiet=clicked?!n&&draw(renderer,[],0):more(renderer,4);}
  // ---------- AHEAD: behind the bar ----------
  // The card's driver makes the shaders one after the other, on one thread; whatever else is asked of the card waits until all that were begun before are done (the core's shadow, 20 ms of work, waited 7 s behind 50 others). Nothing makes that quicker, but it can go on beside all that the page still has to work out.
  // ahead(renderer, night, scenes): as soon as he stands there (full-room.js): his shaders are begun, none is waited for. behind(renderer, next): in place of every picture until the first: waits, without stopping the page, for those begun ahead; then next() (hands over and notes (warm) what has come since); then calm(): all begun, ready, looked at, drawn with once. -> may the first picture be drawn? shown(): it is there. making(): how far all this is, 0 .. 1 (the bar: loading.js).
  let stage=0,far=0,all1=1,rested=false;const share=renderer=>{const told=renderer.extensions&&renderer.extensions.has('KHR_parallel_shader_compile');let a=0,b=0;for(const p of renderer.info.programs){const w=heavy.get(p)||1e6;a+=w;if(seen.has(p)||told&&p.isReady())b+=w;}for(const q of need){a+=weight(q[0])*.5;/* (about every second one is the same as another) */}return a?b/a:1;};
  // early(renderer, scene, camera): what the scene has in it now (the land, before he is built: scene.js; the plain of the ride).
  const all=(s,c,t)=>{const l=[];s.traverse(o=>{if(o.material)l.push([o,c,t,s,[]]);});return l;};let begun=false;function early(renderer,s,c){begun=true;const t=new THREE.WebGLRenderTarget(1,1);make(renderer,all(s,c,t),1e9,ROOM);t.dispose();}
  function ahead(renderer,night,scenes){if(!on||stage)return;stage=1;warm(renderer,night,scenes);make(renderer,need,1e9,ROOM-open(renderer));}
  let idled=0,went=-1,asked=0;function behind(renderer,next){if(!stage||stage>2)return true;const tell=v=>{far=max(far,v);};
    {const t=performance.now(),k=stage+share(renderer)-need.length-once.length;idled=k!==went?0:idled+Math.min(1e3,t-asked);went=k;asked=t;if(idled>3e4){stage=3;return true;}}/* (30 s without one step: as it was before: the pictures wait for theirs themselves) */
    if(stage===1){const n=open(renderer);if(need.length&&n<ROOM)make(renderer,need,20,ROOM-n);if(need.length||n||!rested&&!(rested=idle(renderer))||!settle(renderer,40)){tell(.6*share(renderer));return false;}next();all1=once.length||1;stage=2;return false;}
    const ok=calm(renderer,false,true);tell(.6+.3*share(renderer)+.1*(1-once.length/all1));if(ok)stage=3;return ok;}
  // more(renderer, room): goes on with the rest, once a picture, only while the game stands: at most room shaders under way at a time. Then the other kind is worn, too. -> nothing left?
  function more(renderer,room){if(done)return true;const n=open(renderer),l=need.length?need:rest;if(l.length){if(n<room)make(renderer,l,6,room-n);return false;}if(n||!settle(renderer,6)||!draw(renderer,once,12e3)||!draw(renderer,twice,12e3))return false;
    for(const t of little.values()){t.depthTexture.dispose();t.dispose();}little.clear();if(dark)dark.hold(false);return done=true;}
  return {on,gaze,hand,calm,more,side,early,ahead,behind,shown(){if(stage)stage=4;},making:()=>stage&&stage<4?min(.99,far):1,/* AHEAD */get calmed(){return quiet;},get undrawn(){return once.length+twice.length;}/* (tests) */,there,get round(){return round;},one,rows,list,asleep,warm,settle,later,drop,work,get waiting(){return line.length;},get shaders(){return need.length+rest.length;}/* still to make */,pool,cubes,middle,tufts,gather};
})();
if(typeof module!=='undefined')module.exports={giantFast};
