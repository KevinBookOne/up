'use strict';
// HOW THE REVOLVER LOOKS: the finished model of assets/revolver-look.js (made by tests/record/ways/revolver-forms.js) and the two gloved hands that hold it. Lit by the pickaxes' own shader (pick-look.js).
// Three drawings: the gun with all its bullets, the right hand, the left hand. What moves in them follows empty groups, by names (revolver-play.js moves those): at each drawing every point goes where the group of its piece is.
// revolverLook.build() -> {gun, drum, hammer, gate, rod, trigger, end, chamber: five {live, shell}, carried: the bullet between his fingers, hand .. elbow: the right one's, L: the left one's, live(), shell(): a bullet, a fired one, each a mesh of its own, mat: {uniforms: bounce, upV}, gone: true: nothing of it is seen}.
const revolverLook=(()=>{
  // The model's numbers come with it (assets/revolver-look.js, fit; told in revolver-forms.js): in the gun's frame (weapon.js: the web of the hand 0,0,0, the barrel along -z): muzzle, axis: the drum's middle, ring: of the chambers, back: of a bullet that is in,
  // hammer, hammerBack, hinge, gate: the arm the drum swings out on, and how far (rad), rod, rodBy, trigger, guard, end: of the band, slot: where bullets go in, hand: so much lower it sits than on the handgun, view: where the hand lies and how large all of it is drawn.
  const FIT=typeof revolver_look!=='undefined'?revolver_look.fit:{};
  const PIECES=['frame','drum','hammer','gate','rod','trigger','end'],HAND=['body','near','far','ix','ixf','th1','th2','cuff','fore','upper','elbow'],LEAN=.3,LOW=FIT.hand;
  const there=()=>typeof revolver_look!=='undefined'&&typeof pickLook!=='undefined'&&pickLook.there();
  const G=(p,...c)=>{const g=new THREE.Group();g.rotation.order='YXZ';if(p)g.position.fromArray(p);if(c.length)g.add(...c);return g;};
  let all=null;
  // The gun and, for each of the five chambers, a bullet and a fired one, and the one in his fingers: one geometry. Pieces: PIECES, then 5 bullets, 5 fired ones, 1.
  function whole(){
    if(all)return all;const D=revolver_look,[g,l,s]=[0,1,2].map(i=>pickLook.geometry(D,i)),n=PIECES.length,list=[[g,-1],...[0,1,2,3,4].map(i=>[l,n+i]),...[0,1,2,3,4].map(i=>[s,n+5+i]),[l,n+10]],o={position:[],normal:[],uv:[],part:[]},idx=[];
    for(const [q,k] of list){const at=o.part.length;for(const a of ['position','normal','uv'])for(const v of q.attributes[a].array)o[a].push(v);for(let i=0;i<q.attributes.position.count;i++)o.part.push(k<0?q.attributes.part.array[i]:k);for(const i of q.index.array)idx.push(i+at);}
    all=new THREE.BufferGeometry();for(const [a,k] of [['position',3],['normal',3],['uv',2],['part',1]])all.setAttribute(a,new THREE.Float32BufferAttribute(o[a],k));all.setIndex(idx);return all;
  }
  const GONE=new THREE.Matrix4().makeScale(0,0,0),inv=new THREE.Matrix4();
  // One drawing whose pieces follow `groups`; look: what it is lit by (see mat).
  function drawing(name,geometry,groups,look){
    const m=new THREE.Mesh(geometry,pickLook.stuff({data:revolver_look,moves:groups.length})),U=m.material.uniforms;m.name=name;m.frustumCulled=false;U.bounce={value:new THREE.Vector3()};U.up={value:new THREE.Vector3(0,1,0)};
    const seen=o=>{for(;o&&o!==m.parent;o=o.parent)if(!o.visible)return false;return true;};
    m.onBeforeRender=()=>{inv.copy(m.matrixWorld).invert();groups.forEach((g,i)=>{const M=U.moves.value[i];if(!look.whole.gone&&seen(g))M.multiplyMatrices(inv,g.matrixWorld);else M.copy(GONE);});U.bounce.value.copy(look.uniforms.bounce.value);U.up.value.copy(look.uniforms.upV.value);m.material.uniformsNeedUpdate=true;};
    return m;
  }
  function build(){
    const D=revolver_look,mat={whole:{gone:false},uniforms:{bounce:shaders.uniforms.partBounce,upV:{value:new THREE.Vector3(0,1,0)}}},F=FIT,PI=Math.PI,gun=G(),frame=G(),drum=G(F.axis),hammer=G(F.hammer),gate=G(F.hinge),arm=G(F.hinge.map(v=>-v)),rod=G(F.rod),trigger=G(F.trigger),end=G(F.end);gate.add(arm);arm.add(drum,rod);gun.add(frame,hammer,gate,trigger,end);// (drum and rod hang on the arm and swing out with it, but are told in the gun's frame)
    // (one alone: falling, or kept between two fingers)
    let own=null;const alone=i=>()=>{const m=new THREE.Mesh(pickLook.geometry(D,i),own=own||pickLook.stuff({data:D}));m.name=i===1?'bullet':'shell';m.frustumCulled=false;return m;},live=alone(1),shell=alone(2);
    const chamber=[0,1,2,3,4].map(i=>{const a=PI/2-i*PI*.4,g=G([Math.cos(a)*F.ring,Math.sin(a)*F.ring,F.back-F.axis[2]]);g.add(g.live=G(),g.shell=G());g.shell.visible=false;drum.add(g);return g;}),carried=G();carried.visible=false;
    gun.add(drawing('revolver',whole(),[frame,drum,hammer,gate,rod,trigger,end,...chamber.map(c=>c.live),...chamber.map(c=>c.shell),carried],mat));
    // A hand: its joints, each group where that piece begins.
    function makeHand(name){
      const hand=G(),body=G(LOW),C=Math.cos(LEAN),S=Math.sin(LEAN),at=v=>[v[0],v[1]*C-v[2]*S-.052,v[1]*S+v[2]*C+.016],f3=G(at([.0265,0,-.0265])),near=G(),far=G([0,0,-.0445]),ix=G([.0215,.0085,-.0060]),ixf=G([0,0,-.0360]),th1=G(),th2=G(),cuff=G(),fore=G(),upper=G(),elbow=G();
      f3.rotation.x=LEAN;hand.add(body);body.add(f3,ix,th1,th2);f3.add(near);near.add(far);ix.add(ixf);
      const o={hand,body,near,far,ix,ixf,th1,th2,cuff,fore,upper,elbow};hand.add(drawing(name,pickLook.geometry(D,3),HAND.map(k=>o[k]),mat));
      let four=null;Object.defineProperty(o,'inFingers',{get(){if(!four){four=[0,1,2,3].map(i=>{const b=live();b.position.set(.0085,.0274-.0208*i,-.0270);b.rotation.set(0,PI/2,0);b.visible=false;near.add(b);return b;});}return four;}});return o;
    }
    const right=makeHand('revolverHandR'),L=makeHand('revolverHandL');
    return {get gone(){return mat.whole.gone;},set gone(v){mat.whole.gone=v;},gun,front:frame,drum,hammer,gate,rod,trigger,end,chamber,...Object.fromEntries(Object.keys(right).filter(k=>k!=='inFingers').map(k=>[k,right[k]])),get inFingers(){return right.inFingers;},L,carried,live,shell,mat};
  }
  return {there,build,FIT,PIECES,HAND,LOW};
})();
