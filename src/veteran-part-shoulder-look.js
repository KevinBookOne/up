'use strict';
// THE LIGHT ON HIS SHOULDER (?level=veteran&part=shoulder; browser only). It is night and it has rained: the wall is dark, but the brink of each floor is wet, and the moon catches it: a broken line of silver, a glimmer on the floor behind it, a breath of light on the stone under it. Where the stone under a floor bulges and hides its brink from whoever hangs below, the bulge itself has a rim of moonlight, only against the sky or the wall behind it (seen from the front there is none). So from below, from beside it and from above one sees where one can stand. And where the ways part somebody has left a lantern burning low. Whoever climbs here has a small warm light of their own: it hangs behind the shoulder and shows the rock some 6 m round, and only that: sky and far armour stay as dark as they are.
// towerRims.strips(S, ledges): the strips along the brinks, in numbers (pure, Node-tested: tests/veteran-part-shoulder-light.js). S: journeyRock.at(wall). -> {P: places from o, E: [metres from the brink (onto the floor: more than 0, down: less; 20 + metres from the bulge: its rim), how much, along (m)] each, I, o, list: [{u, v, out: the brink's middle, long: how much of it shines (m), of: how long the floor is} ..] by ledge}
// towerLight(level, q): hangs itself round level.demo, as giantBolts does. q.lamps: [[aside, up] ..]: where a lantern stands. Without the frame it is as late here as the frame plans it (q.light.k).
const towerRims=(()=>{
  // STEP: from one place along a brink to the next, D: up and down (m); FLOOR: so far onto the floor; ROWS: places under the brink, in D. BULGE: seen from so far below, so far before the wall (m); BACK: rows round the last stone one sees from there.
  const {min,max,ceil}=Math,STEP=.4,D=.125,FLOOR=.6,ROWS=[0,1,2,4,8],BULGE=[8.5,1.1],BACK=[.45,0,-.45,-.9,-1.5];
  // JERKS: a generator: strips gives its end at once; towerLight.before goes through it a little at a time.
  function* bits(S,ledges){
    const P=[],E=[],I=[],list=[],place=(u,v,w)=>[S.q.n[0]*w+S.q.s[0]*u,v,S.q.n[1]*w+S.q.s[1]*u];let o=null,run=0;
    for(const l of ledges){
      const L=l.pts&&l.pts.length>1?l.pts:[[l.u-l.w-.3,l.v],[l.u+l.w+.3,l.v]],a=L[0][0],b=L[L.length-1][0],n=ceil((b-a)/STEP),got=[];let was=-1,last=-1;
      for(let i=0;i<=n;i++){
        if(i%6===5)yield;const u=a+(b-a)*i/n;let k=0;while(k<L.length-2&&u>L[k+1][0])k++;const v=L[k][1]+(L[k+1][1]-L[k][1])*(u-L[k][0])/(L[k+1][0]-L[k][0])+.5,much=min(1,.25+(u-a)*1.2,.25+(b-u)*1.2),W=[],w=j=>W[j]===undefined?W[j]=S.high(u,v-D*j):W[j];
        // Its brink: going down from over the floor the stone comes forward: to the end of that. (First where it was beside this place.)
        let e=-1;if(S.shut(u,v-.5)<-.4)for(const [from,to] of last>=0?[[max(0,last-2),last+2],[0,10]]:[[0,10]]){let m=from;for(let j=from;j<to;j++)if(w(j+1)-w(j)>w(m+1)-w(m))m=j;if(w(m+1)-w(m)<.22)continue;e=m+1;while(e<12&&w(e+1)-w(e)>.09)e++;if(w(e)-w(max(0,m-1))>.3)break;e=-1;}
        last=e;if(e<0){was=-1;continue;}
        const deep=w(e)-w(e-1),part=min(1,FLOOR/max(.01,deep)),at=P.length/3,up=v-D*(e-part);
        for(const [h,far,y] of [[S.high(u,up),min(FLOOR,deep),up],...ROWS.map(r=>[w(e+r),-r*D,v-D*(e+r)])]){const p=place(u,y,h+.04);if(!o)o=p;P.push(p[0]-o[0],p[1]-o[1],p[2]-o[2]);E.push(far,much,run+u-a);}
        if(was>=0&&Math.abs(w(e)-got[got.length-1][2])<1/* (not straight across the cleft) */)for(let r=0;r<ROWS.length;r++)I.push(was+r,at+r,at+r+1,was+r,at+r+1,was+r+1);was=at;got.push([u,v-D*e,w(e)]);}
      // The bulge under it: from below, which is the last stone before the sky?
      was=-1;let past=0;for(let i=0;i<got.length;i+=2){if(i%12===10)yield;const [u,v]=got[i],y0=v-BULGE[0],w0=S.high(u,y0)+BULGE[1];let k=(got[i][2]-w0)/BULGE[0],d=0;for(let e=.75;e<=6;e+=.5){const j=(S.high(u,v-e)-w0)/(BULGE[0]-e);if(j>k+.012){k=j;d=e;}}
        if(!d||was>=0&&Math.abs(d-past)>1.3){was=-1;past=d;if(!d)continue;}past=d;const at=P.length/3,much=min(1,(u-a)*.8+.2,(b-u)*.8+.2);for(const r of BACK){const p=place(u,v-d+r,S.high(u,v-d+r)+.05);P.push(p[0]-o[0],p[1]-o[1],p[2]-o[2]);E.push(20+r,much,run+u-a);}
        if(was>=0)for(let r=0;r<BACK.length-1;r++)I.push(was+r,at+r,at+r+1,was+r,at+r+1,was+r+1);was=at;}
      run+=b-a+7;const m=got[got.length>>1];list.push(m?{u:m[0],v:m[1],out:m[2],long:got.length*STEP,of:b-a}:{long:0,of:b-a});
    }
    yield {P,E,I,o,list};
  }
  return {bits,strips:(S,ledges)=>[...bits(S,ledges)].pop()};
})();
function towerLight(level,q){
  const {max,min,exp,atan2}=Math,demo=level.demo;
  level.demo=(scene,p,fight)=>{
    const base=demo(scene,p,fight);if(!level.world)return base;
    const world=level.world.world,night=world.night,S=journeyRock.at(q),body=level.body,part=body.part(q.part),{P,E,I,o}=towerLight.told.get(q)||towerRims.strips(S,q.ledges.concat(q.below||[]))/* JERKS: made beforehand, or now */,time={value:0},late={value:0};
    if(night&&!level.frame){night.at=()=>q.light.k;night.follow=()=>night.set(q.light.k);}
    // ---------- the wet brinks ----------
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('rim',new THREE.BufferAttribute(new Float32Array(E),3));g.setIndex(I);g.computeVertexNormals();
    const rims=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{time,late},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
      vertexShader:'attribute vec3 rim;varying vec3 r,n,e;varying float d;void main(){r=rim;n=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.);e=v.xyz;d=length(v.xyz);gl_Position=projectionMatrix*v;}',
      fragmentShader:`uniform float time,late;varying vec3 r,n,e;varying float d;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float f(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}
        void main(){
          // The rim of a bulge: only where one looks along the stone; none on what is right before one's eyes.
          if(r.x>15.){float to=1.-abs(dot(normalize(n),normalize(e))),b=pow(to,3.5)*smoothstep(-1.5,-.7,r.x-20.)*smoothstep(.45,.2,r.x-20.)*(.35+.65*smoothstep(.2,.55,f(vec2(r.z*.6,5.))))*(.8+.4*f(vec2(r.z*5.,r.x*4.)))*smoothstep(.9,2.6,d)*(1.-.4*smoothstep(40.,110.,d));gl_FragColor=vec4(vec3(.50,.62,.78)*b*.72*r.y*late,1.);return;}
          // wet: where water stands on the brink: long pieces, now thick, now thin, seldom none at all.
          float s=r.z,wet=smoothstep(.16,.44,f(vec2(s*.55,3.))),x=r.x+.05*(f(vec2(s*1.6,7.))-.5)+.03*(f(vec2(s*6.,2.))-.5),px=d*.0011,w=(.022+.045*f(vec2(s*1.9,8.)))*(.35+.65*wet);
          float line=smoothstep(w+px,w*.3,abs(x))*min(1.,w/(px+.003)+.25)*(.55+.45*f(vec2(s*9.,r.x*9.)));
          float floor0=step(0.,r.x)*exp(-r.x*3.2)*(.35+.65*wet)*(.55+.9*f(vec2(s*2.7,r.x*5.)))*smoothstep(.62,.40,r.x),under=step(r.x,0.)*exp(r.x*4.2)*smoothstep(-1.1,-.6,r.x)*(.45+.55*wet)*(.7+.6*f(vec2(s*3.1,r.x*2.)));
          float drop=step(.965,h(floor(vec2(s*9.,r.x*14.))+floor(time*2.2+h(floor(vec2(s*9.,3.)))*9.)))*exp(-abs(r.x)*9.)*smoothstep(26.,6.,d),far=(1.-.45*smoothstep(30.,110.,d))*mix(.42,1.,smoothstep(1.2,6.,d));/* (right before one's eyes it is only wet stone) */
          gl_FragColor=vec4((vec3(.62,.76,.92)*line*(.30+.40*wet)+vec3(.30,.40,.54)*(floor0*.34+under*.32)+vec3(.7,.8,.9)*drop*.35)*r.y*far*late,1.);}`}));
    rims.frustumCulled=false;rims.visible=false;rims.renderOrder=4;scene.add(rims);
    // ---------- the lanterns ----------
    const U=world.U,V3=THREE.Vector3,IRON=[.10,.09,.085],R=.17,box=(w,h,d,x,y,z)=>{const b=new THREE.BoxGeometry(w,h,d).toNonIndexed();b.translate(x,y,z);return b;},join=l=>{const j=new THREE.BufferGeometry();for(const k of ['position','normal']){const a=new Float32Array(l.reduce((s,b)=>s+b.attributes[k].array.length,0));let i=0;for(const b of l){a.set(b.attributes[k].array,i);i+=b.attributes[k].array.length;}j.setAttribute(k,new THREE.BufferAttribute(a,3));}return j;};
    const cage=join([box(.42,.05,.42,0,.03,0),box(.46,.05,.46,0,.43,0),box(.28,.07,.28,0,.49,0),box(.03,.12,.03,-.09,.57,0),box(.03,.12,.03,.09,.57,0),box(.21,.03,.03,0,.63,0),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z])=>box(.04,.38,.04,x*R,.23,z*R))]),glass=new THREE.BoxGeometry(R*1.8,.34,R*1.8);
    const iron=new THREE.ShaderMaterial({uniforms:{skyCol:U.skyCol},vertexShader:'varying vec3 n,o;void main(){n=normal;o=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 skyCol;varying vec3 n,o;void main(){vec3 l=vec3(0.,.23,0.)-o,a=vec3(${IRON})*(skyCol*(.75+.35*n.y)+vec3(1.,.55,.2)*(.35+.65*max(0.,dot(n,normalize(l))))/(.4+dot(l,l)*6.));gl_FragColor=vec4(pow(a/(a+.62)*1.25,vec3(.8)),1.);}`});
    const flame=new THREE.ShaderMaterial({uniforms:{time},vertexShader:'varying vec3 o;void main(){o=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float time;varying vec3 o;void main(){float r=length(o*vec3(2.9,2.1,2.9));gl_FragColor=vec4(mix(vec3(1.,.90,.64),vec3(.86,.38,.09),smoothstep(.08,.62,r))*(.94+.06*sin(time*6.)*sin(time*2.3)),1.);}'});
    const lights=world.giant.tech&&world.giant.tech.lights,lamps=(q.lamps||[]).map(([u,v])=>{const w=S.high(u,v+.5)+.55,at=[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u],m=new THREE.Group(),star=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{size:{value:1},time},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
        vertexShader:'uniform float size;varying vec2 u;void main(){u=position.xy;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*size;v.xyz*=1.-.5/max(1.2,length(v.xyz));gl_Position=projectionMatrix*v;}',fragmentShader:'uniform float time;varying vec2 u;void main(){float r=length(u);if(r>1.)discard;float e=(1.-r)*(1.-r);gl_FragColor=vec4(vec3(1.,.58,.25)*(e*exp(-r*r*5.)*.30+exp(-r*r*70.)*.35)*(.95+.05*sin(time*5.)),1.);}'}));
      star.position.y=.25;star.renderOrder=30;star.frustumCulled=false;const f=new THREE.Mesh(glass,flame);f.position.y=.23;m.add(new THREE.Mesh(cage,iron),f,star);m.rotation.y=atan2(q.n[0],q.n[1])+u%1-.5;m.visible=false;scene.add(m);
      const l=[q.part,[at[0]+q.n[0]*.5,v+1,at[2]+q.n[1]*.5].map(a=>a/10),[1,.56,.24],.13,2.3];if(lights)lights.unshift(l);return {at,m,star,l};});
    // ---------- one's own light: BELT: how strong, how far it reaches (m), so far behind one's back (m), so high over one's feet; STAND: the same for whoever stands on a floor: its wall is farther off ----------
    const BELT={k:.36,far:9.5,back:1.7,up:1.9},STAND={k:.75,back:-.2,up:2.3},own=[q.part,[0,-1e5,0],[1,.70,.43],0,BELT.far/10],mine={k:1,BELT};if(lights)lights.unshift(own);
    let then=performance.now(),stands=0;const eye=new V3(),c=new V3();
    return Object.assign(Object.create(base),{tower:{rims,lamps,late,mine},view(camera){base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;time.value=(time.value+dt)%1000;const a=body.S.at,here=rims.visible=body.S.here===part;late.value=night?journeyRock.ease(.35,.75,night.k):0;camera.updateMatrixWorld();eye.setFromMatrixPosition(camera.matrixWorld);
      stands+=((p.ground?1:0)-stands)*(1-exp(-dt*4));const mix=n=>BELT[n]+(STAND[n]-BELT[n])*stands,back=mix('back');own[1]=[p.x+a.x+q.n[0]*back,p.y+a.y+mix('up'),p.z+a.z+q.n[1]*back].map(v=>v/10);own[3]=here?mix('k')*mine.k*late.value*(.97+.03*Math.sin(time.value*2.1)*Math.sin(time.value*.83)):0;own[4]=BELT.far/10;
      if(here)rims.position.set(o[0]-a.x,o[1]-a.y,o[2]-a.z);for(const b of lamps){b.m.visible=here;if(!here)continue;b.m.position.set(b.at[0]-a.x,b.at[1]-a.y,b.at[2]-a.z);b.m.updateMatrixWorld(true);b.star.material.uniforms.size.value=.8+eye.distanceTo(c.setFromMatrixPosition(b.m.matrixWorld))*.05;}}});
  };
}
// JERKS: its strips, some 50 ms: made a little at a time before the part is hung in, else at once.
towerLight.told=new WeakMap();towerLight.before=function*(q){let r;for(r of towerRims.bits(journeyRock.at(q),q.ledges.concat(q.below||[])))yield;towerLight.told.set(q,r);};
if(typeof module!=='undefined')module.exports={towerRims};
