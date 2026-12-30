'use strict';
// WHAT A THING ON THE ROCK STANDS ON, AND WHAT LIGHTS IT, whatever the level: a room that stands still, the kit's rooms (parts/kit*.js), or a part of the walking giant (full-room.js). For the grabbing vines and the oil lamps (grab-vines.js, oil-lamps.js), and whatever else is to stand in all of them.
// levelFrame(level, part): {F(x, y, z): metres to the rock in its own metres (FAR where it is not made yet), made(p), on(): is it near you; turn(): once in each step or picture; to, fro: matrices (16 numbers): your frame -> its own, and back; still}.
// levelLight(level): {U, glsl, step(frame), tick(who, dt), slots}: tick: its clock, for all that hang in one level: whoever asks first moves it on, nobody else: so it never runs twice as fast; glsl gives vec3 lit(vec3 p, vec3 N, vec3 v, vec3 a, float rough, float ao): from a colour a to what is seen, of a place p in your frame, v to the eye. cast (or none): it can throw a shadow. slots(n): so many lights of its own: set(i, [x, y, z] in your frame or null, how far, [r, g, b]): they light the rock round it, too, where the level can do that.
function levelFrame(level,part){
  const I=new THREE.Matrix4().elements,body=level.body;
  if(!body||!part){const F=level.stone||level.rock||level.F;return {still:true,part:null,FAR:1e3,F,made:()=>true,on:()=>true,turn:()=>true,to:I,fro:I};}
  const near=body.near,n=body.part(part),K=giantSkin,wide=K.wide(0),H={still:false,part,n,FAR:K.FAR,to:I,fro:I,own:null,near:false,F:(x,y,z)=>H.own?near.own(H.own,x,y,z):K.FAR,
    made([x,y,z],r=2.4){const l=[];for(const a of [-r,r])for(const b of [-r,r])for(const c of [-r,r])l.push([x+a,y+b,z+c].map(v=>Math.floor(v/wide)));return near.made({part:n,cubes:l});},
    turn(){const q=near.parts.get(n);H.own=q||null;H.near=!!(q&&q.e);if(H.near){H.to=q.at.elements;H.fro=q.back.elements;}return H.near;},on:()=>H.near};
  return H;
}
const frameAt=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],frameWay=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]];
function levelLight(level){
  if(level.lightOf)return level.lightOf;
  const V=THREE.Vector3,V4=THREE.Vector4,out=level.outside,sky=out&&out.sky,N=6,fires={at:{value:Array.from({length:N},()=>new V4(0,-1e4,0,1))},col:{value:Array.from({length:N},()=>new V())}},own=`uniform vec4 fireAt[${N}];uniform vec3 fireCol[${N}];
    vec3 fires(vec3 p,vec3 N){vec3 c=vec3(0.);for(int i=0;i<${N};i++){vec3 d=fireAt[i].xyz-p;float l=length(d),r=fireAt[i].w;if(l<r){float k=1.-l/r;c+=fireCol[i]*k*k/(1.+l*l*.06)*(max(dot(N,d/max(l,.01)),0.)*.8+.2);}}return c;}`;
  let used=0;const L=level.lightOf={time:{value:0},N,tick(who,dt){if((L.owner=L.owner||who)===who)L.time.value=(L.time.value+dt)%1000;}};
  // ---------- the kit's rooms: their own light and shadow; its lamps that nobody uses (at y -900) are ours ----------
  if(sky&&sky.U.lampAt&&sky.glsl){
    const free=sky.LAMPS.map((l,i)=>i).filter(i=>sky.LAMPS[i][1]<-800),{lampAt,lampCol}=sky.U;L.U={...sky.U};L.step=()=>{};
    L.glsl=sky.glsl+`vec3 lit(vec3 p,vec3 N,vec3 v,vec3 a,float rough,float ao){return develop(air(shine(p,N,v,a,rough,0.,ao,sunlit(p,N)),p));}vec3 seen(vec3 c,vec3 p){return develop(air(c,p));}`;
    L.slots=n=>{const l=free.splice(0,n);return {set(i,at,far=8,c=[0,0,0]){const k=l[i];if(k===undefined)return;if(at)lampAt.value[k].set(at[0],at[1],at[2],far);else lampAt.value[k].set(0,-1e4,0,1);lampCol.value[k].set(...(at?c:[0,0,0]));}};};
    // cast(mesh, vertex, uniforms, group): it throws a shadow in the sun: its own corners (vertex), where its group stands.
    L.cast=(mesh,vertex,uniforms,group)=>{const m=sky.cast(mesh,vertex);m.material=new THREE.ShaderMaterial({defines:{SHADOW:1},uniforms,vertexShader:vertex,fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:THREE.DoubleSide,colorWrite:false});m.from={get matrix(){return group.matrix;},get visible(){return group.visible;}};};
    return L;
  }
  const M=new THREE.Matrix4(),W=level.world;
  if(W&&W.world&&level.body){
    // ---------- on the giant: his sun, his sky, his night (as the camps' lanterns: veteran-camps.js); his rock is lit by the lights of his machines ----------
    const G=W.world.U,sun={value:new V()},all=W.giant&&W.giant.tech&&W.giant.tech.lights;L.U={sun,sunCol:G.sunCol,skyCol:G.skyCol,fireAt:fires.at,fireCol:fires.col,t:L.time};
    L.step=()=>{sun.value.copy(G.sun.value).transformDirection(M.copy(W.cubes.U.here.value).invert());};
    L.glsl=`uniform vec3 sun,sunCol,skyCol;uniform float t;${own}
      vec3 seen(vec3 c,vec3 p){return pow(max(c,0.)/(max(c,0.)+.62)*1.25,vec3(.80));}
      vec3 lit(vec3 p,vec3 N,vec3 v,vec3 a,float rough,float ao){vec3 h=normalize(v+sun);float g=max(0.,dot(N,sun)),s=pow(max(0.,dot(N,h)),mix(60.,6.,rough))*(1.-rough)*.6*step(.001,g);return seen((a*(skyCol*(.75+.35*N.y)*ao+sunCol*g*.7+fires(p,N)*2.)+sunCol*s*.35),p);}`;
    L.slots=n=>{const l=Array.from({length:n},()=>used++);const his=l.map(()=>[null,[0,-1e5,0],[1,.56,.24],0,3]);let in_=false;return {set(i,at,far=8,c=[0,0,0],where){const k=l[i];if(k>=N)return;if(at)fires.at.value[k].set(at[0],at[1],at[2],far);else fires.at.value[k].set(0,-1e4,0,1);fires.col.value[k].set(...(at?c:[0,0,0]));
      // (where: {part, at} in his part's metres; his lists want tenths.)
      const q=his[i];if(where&&all){q[0]=where.part;for(let j=0;j<3;j++)q[1][j]=where.at[j]/10;const m=Math.max(...c,.001);q[2]=c.map(v=>v/m);q[3]=at?m*.11:0;q[4]=far*.42;if(!in_){in_=true;all.unshift(...his);}}else q[3]=0;}};};
    return L;
  }
  // ---------- anywhere else: a dim even light, and the fires ----------
  L.U={fireAt:fires.at,fireCol:fires.col,t:L.time};L.step=()=>{};
  L.glsl=`uniform float t;${own}
    vec3 seen(vec3 c,vec3 p){return pow(clamp(c,0.,1.),vec3(.8));}
    vec3 lit(vec3 p,vec3 N,vec3 v,vec3 a,float rough,float ao){vec3 h=normalize(v+vec3(.2,.9,.3));return seen(a*(mix(vec3(.34,.33,.31),vec3(.80,.80,.76),N.y*.5+.5)*ao+fires(p,N)*1.6)+pow(max(0.,dot(N,h)),30.)*(1.-rough)*.25,p);}`;
  L.slots=n=>{const l=Array.from({length:n},()=>used++);return {set(i,at,far=8,c=[0,0,0]){const k=l[i];if(k>=N)return;if(at)fires.at.value[k].set(at[0],at[1],at[2],far);else fires.at.value[k].set(0,-1e4,0,1);fires.col.value[k].set(...(at?c:[0,0,0]));}};};
  return L;
}
if(typeof module!=='undefined')module.exports={levelFrame,levelLight,frameAt,frameWay};
