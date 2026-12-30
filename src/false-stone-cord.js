'use strict';
// THE RED CORD (false-stone.js): each of your picks hangs on one. As the stone walks off with a pick one sees it run from your wrist to the pick's shaft; when it is out at its end it brings the pick back. And the sign beside your bars: which pick is away, and how soon it is back.
// falseStoneCord(scene, layer): show(i, from, to, slack, wave, eye): hand i's cord, from its wrist to the pick (THREE.Vector3, world), slack: how far it hangs through (m), wave: how much it trembles (m); from null: none. band(i, cuff, on): the red loop round the cuff of that hand. gone(): all of it away.
const falseStoneCord=scene=>{
  const {sin,cos,PI,max,hypot}=Math,N=64,M=6,RED=[.80,.085,.05],DARK=[.36,.025,.02],cords=[null,null],bands=[null,null];
  function make(){
    const g=new THREE.BufferGeometry(),at=new Float32Array((N+1)*M*3),c=new Float32Array((N+1)*M*3),ix=[];
    // (Two strands, twisted: light and dark run round it.)
    for(let i=0;i<=N;i++)for(let j=0;j<M;j++){const k=.5+.5*sin(j/M*2*PI-i*1.35),l=.62+.38*sin(j/M*2*PI);for(let q=0;q<3;q++)c[(i*M+j)*3+q]=(DARK[q]+(RED[q]-DARK[q])*k)*l;}
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;ix.push(a,b,a+M,b,b+M,a+M);}
    g.setAttribute('position',new THREE.BufferAttribute(at,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(ix);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;
  }
  let clock=0;
  function show(i,from,to,slack=0,wave=0,eye=null){
    if(!from){if(cords[i])cords[i].visible=false;return;}
    const m=cords[i]||(cords[i]=make()),A=m.geometry.attributes.position,a=A.array,dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,l=hypot(dx,dz)||1e-3,sx=-dz/l,sz=dx/l;m.visible=true;clock+=1/60;
    let px=from.x,py=from.y,pz=from.z;
    for(let n=0;n<=N;n++){
      const u=n/N,e=4*u*(1-u),w=wave*e*sin(u*17-clock*46),v=wave*.7*e*sin(u*11+clock*39),x=from.x+dx*u+sx*w,y=from.y+dy*u-slack*e+v,z=from.z+dz*u+sz*w;
      // Its way here; across it: one side level, one up.
      const u2=u+.01,e2=4*u2*(1-u2);let tx=dx*.01,ty=dy*.01-slack*(e2-e),tz=dz*.01;const tl=hypot(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl;
      let ax=tz,az=-tx,al=hypot(ax,az);if(al<.05){ax=sx;az=sz;al=1;}ax/=al;az/=al;const bx=-az*ty,by=az*tx-ax*tz,bz=ax*ty;
      const r=max(.0055,eye?.0019*hypot(x-eye.x,y-eye.y,z-eye.z):0);/* (never thinner on the screen than one can see) */
      for(let j=0;j<M;j++){const f=j/M*2*PI,c=cos(f)*r,s=sin(f)*r,k=(n*M+j)*3;a[k]=x+ax*c+bx*s;a[k+1]=y+by*s;a[k+2]=z+az*c+bz*s;}
      px=x;py=y;pz=z;
    }
    A.needsUpdate=true;
  }
  function band(i,cuff,on){
    if(!bands[i]){if(!on||!cuff)return;const g=new THREE.CylinderGeometry(.0278,.0278,.017,12,4,true),c=[];for(let k=0;k<g.attributes.position.count;k++){const y=g.attributes.position.getY(k),a=Math.atan2(g.attributes.position.getZ(k),g.attributes.position.getX(k)),q=(.5+.5*sin(a*4+y*900))*(.6+.4*sin(a));c.push(...RED.map((v,n)=>DARK[n]+(v-DARK[n])*q));}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      bands[i]=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));bands[i].position.y=.013;bands[i].frustumCulled=false;cuff.add(bands[i]);}
    bands[i].visible=on;
  }
  return {show,band,gone(){for(const m of [...cords,...bands])if(m){if(m.parent)m.parent.remove(m);m.geometry.dispose();m.material.dispose();}cords.fill(null);bands.fill(null);}};
};
// falseStoneSign(): draw([left, right]), each null or {k: 0..1: so far on its way back, click: a click brings it, back: it is here again (s since)}. Beside the bars, in the letters' pixels: that hand's pick, grey, in a ring that fills; a click brings it: a mouse with that button lit.
const falseStoneSign=()=>{
  const {sin,cos,PI,round,floor,hypot,atan2}=Math,S=36,W=S*2+4,H=S+2,DARK='#0b0705',HOLE='#241612',RED='#e8503a',LIT='#ffd99a',BONE='#fff3e0';let el=null,g=null,was='',grey=null,own=null;
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  function icons(){
    // (The belt's own picture of a pick; without its colours; for the left hand mirrored.)
    const of=()=>{const c=document.createElement('canvas');c.width=26;c.height=22;return [c,c.getContext('2d',{willReadFrequently:true})];},[a,q]=of(),[b,r]=of();screenHud.icons.pick(q,1,1);r.drawImage(a,0,0);
    const d=r.getImageData(0,0,26,22);for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]){const l=d.data[i]*.3+d.data[i+1]*.59+d.data[i+2]*.11,v=l<16?14:70+l*.42;d.data[i]=v;d.data[i+1]=v*.98;d.data[i+2]=v*.95;}r.putImageData(d,0,0);own=a;grey=b;
  }
  function one(i,s){
    const X=i?S+4:0,cx=X+S/2-.5,cy=H/2-.5;
    // The ring, dark behind, from its top on round as a clock goes.
    for(let y=0;y<H;y++)for(let x=X;x<X+S;x++){const r=hypot(x-cx,y-cy);if(r>17.6)continue;const a=(atan2(x-cx,cy-y)/(2*PI)+1)%1;box(x,y,1,1,r>16.5||r<=12.6?r<=12.6?HOLE:DARK:r>13.5&&r<=16.5?(s.back!==undefined||a<s.k?s.back!==undefined?LIT:RED:'#4a3a33'):DARK);}
    g.save();if(!i){g.translate(2*X+S,0);g.scale(-1,1);}g.drawImage(s.back!==undefined?own:grey,X+5,8);g.restore();
    if(s.click){const x=i?X+S-10:X+1,y=H-14;box(x-1,y,11,13,DARK);box(x,y-1,9,15,DARK);box(x+1,y,7,12,BONE);box(x+1,y,7,1,DARK);box(x+(i?5:1),y+1,3,4,RED);box(x+4,y+1,1,4,DARK);box(x+1,y+5,7,1,DARK);}
  }
  return {draw(l){
    const key=l.map(s=>s?s.back!==undefined?'b':floor(s.k*48)+(s.click?'c':''):'').join('|');if(key===was)return;was=key;
    if(!el){const css=document.createElement('style');css.textContent=`#picksAway{position:fixed;left:calc(var(--u,2px)*14);bottom:calc(var(--u,2px)*50);pointer-events:none;opacity:0}#picksAway canvas{position:static;display:block;image-rendering:pixelated;width:calc(var(--u,2px)*${W});height:calc(var(--u,2px)*${H})}.play #picksAway{opacity:1}body.reading #picksAway{visibility:hidden}`;document.head.append(css);
      el=document.createElement('aside');el.id='picksAway';const c=document.createElement('canvas');c.width=W;c.height=H;c.setAttribute('role','img');c.setAttribute('aria-label','A pickaxe on its way back');el.append(c);document.body.append(el);g=c.getContext('2d');}
    if(!own)icons();g.clearRect(0,0,W,H);l.forEach((s,i)=>{if(s)one(i,s);});
  },get shown(){return was;}};
};
if(typeof module!=='undefined')module.exports={falseStoneCord,falseStoneSign};
