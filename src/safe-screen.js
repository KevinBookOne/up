'use strict';
// THE SAFE ROOM'S WALL OF SCREENS: three facets, the outer two turned in. Each has a big upgrade screen; over them a
// row of small ones: the state of the room in the middle, live views of the shaft on both sides.
// safeScreenRules: pure layout, text and aim (Node-tested). safeScreens (browser): meshes, canvases, the live views.
const safeScreenRules=(()=>{
  const {min,max,abs,sin,cos,floor,ceil}=Math;
  // Heights over the wall's foot (m). BOTTOM: the big screens' lower edge; BIG_H their height; the small row's foot and
  // height; TURN: the outer facets' angle (rad); GAP between facets; RIM: a bezel's width; OUT: the wall's depth.
  const BOTTOM=1.3,BIG_H=2.2,ROW=3.66,ROW_H=.72,TURN=.22,GAP=.05,RIM=.05,OUT=.12;
  // Capital letters' heights (m): the big screens' text, their names, the small views' names.
  const LETTER=.15,TITLE=.18,TAG=.085;
  // The live views: at most VIEWS, one drawn every 1/FEED_HZ s in turn, each VW x VH px in a 2 x 2 atlas.
  const VIEWS=4,FEED_HZ=16,VW=128,VH=96;

  // The three facets in the wall's own frame: c: the middle of the foot, right, normal, turn, w: a panel's full width.
  function facets(width){
    const w=(width-2*GAP)/(1+2*cos(TURN)),h=w/2+GAP;
    return [-1,0,1].map(s=>{
      const turn=s?-s*TURN:0,right=[cos(turn),0,-sin(turn)],normal=[sin(turn),0,cos(turn)];
      return {turn,right,normal,w,c:s?[s*(h+cos(TURN)*w/2),0,OUT+sin(TURN)*w/2]:[0,0,OUT]};
    });
  }
  // The small row: {facet, u (from the facet's middle), y (middle), w, h, view: its camera, or -1 for the state}.
  function row(width,n){
    const w=facets(width)[0].w-2*RIM,half=(w-.1)/2,y=ROW+ROW_H/2,out=[{facet:1,u:0,y,w,h:ROW_H,view:-1}];
    const count=min(VIEWS,n),L=ceil(count/2),R=count-L;let view=0;
    for(const [facet,k] of [[0,L],[2,R]])for(let i=0;i<k;i++)out.push({facet,u:k===1?0:(i-.5)*(half+.1),y,w:half,h:ROW_H,view:view++});
    return out;
  }
  // The big screens in the world: {center, right, normal, w, h}, for a wall at x, y, z turned by yaw.
  function big(o){
    const c=cos(o.yaw||0),s=sin(o.yaw||0),turn=v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];
    return facets(o.width||6).map(f=>{
      const m=turn([f.c[0],BOTTOM+BIG_H/2,f.c[2]]);
      return {center:[m[0]+o.x,m[1]+o.y,m[2]+o.z],right:turn(f.right),normal:turn(f.normal),w:f.w-2*RIM,h:BIG_H};
    });
  }
  // The nearest screen the ray (o, d) meets from the front, or -1.
  function hit(o,d,screens){
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];let best=-1,near=Infinity;
    screens.forEach((q,i)=>{
      const face=dot(d,q.normal);if(face>=-1e-6)return;
      const to=q.center.map((v,k)=>v-o[k]),t=dot(to,q.normal)/face;if(t<=0||t>=near)return;
      const at=[0,1,2].map(k=>d[k]*t-to[k]);
      if(abs(dot(at,q.right))<=q.w/2+RIM&&abs(at[1])<=q.h/2+RIM){best=i;near=t;}
    });
    return best;
  }

  // Text in lines no wider than width (measure(text) -> width): broken first at commas and before brackets (a comma
  // inside brackets stays), then at spaces. Past `lines`, a bracket is dropped first, then the end.
  function wrap(text,width,measure,lines=3){
    const out=[];
    for(const part of String(text||'').replace(/ \(/g,'\n(').replace(/, (?![^(]*\))/g,'\r').split(/(?=[\n\r])/)){
      const t=part.trim();if(!t)continue;
      const last=out.length-1,glue=part[0]==='\r'?', ':' ';
      if(last>=0&&measure(out[last]+glue+t)<=width){out[last]+=glue+t;continue;}
      let line='';
      for(const word of t.split(' ')){
        if(line&&measure(line+' '+word)>width){out.push(line);line=word;}else line=line?line+' '+word:word;
      }
      out.push(line);
    }
    if(out.length>lines&&/ \([^)]*\)$/.test(text))return wrap(text.replace(/ \([^)]*\)$/,''),width,measure,lines);
    return out.slice(0,lines);
  }
  // Crystals in screen i's sockets; how many it is short: `missing` if given, else from those in and in your stock.
  const inside=(s,i)=>s.seats&&s.seats[i]||0;
  const short=(s,cost,i)=>max(0,s.missing!=null?+s.missing:s.crystals==null?0:cost-inside(s,i)-s.crystals);
  // What big screen i shows: 'none' (no offer), 'bought', 'off' (another was bought), 'short' or 'offer'.
  function mode(i,offer,s){
    if(!offer)return 'none';
    if(s.bought>=0)return s.bought===i?'bought':'off';
    return short(s,offer.cost,i)>0?'short':'offer';
  }
  const live=m=>m==='offer'||m==='short';
  // The band along the foot: its text and how many of its pips are lit (off: only while crystals are still in).
  function costText(m,offer,s,i){
    const n=inside(s,i);
    return m==='short'?'NEED '+short(s,offer.cost,i)+' MORE':m==='bought'?'UPGRADED':n||m==='off'?n+' / '+offer.cost:offer.cost+' CRYSTALS';
  }
  const pips=(m,offer,s,i)=>m==='bought'?offer.cost:inside(s,i);
  // The state screen: {label, num, bar: 0..1, tone}.
  function shieldText(s,full=60){
    const left=max(0,s.shield||0);
    if(s.phase==='on'||s.phase==='warn')return {label:'SHIELD',num:left===Infinity?'\u221e':String(ceil(left)),bar:min(1,left/full),tone:s.phase==='warn'?'warn':'calm'};
    if(s.phase==='grace')return {label:'SHIELD DOWN',num:'GO',bar:0,tone:'warn'};
    if(s.phase==='return')return {label:'THEY COME',num:'GO',bar:0,tone:'warn'};
    return {label:'SHIELD',num:'READY',bar:1,tone:'calm'};
  }
  // A view's place in the atlas, px from its lower left.
  const cell=i=>({x:(i%2)*VW,y:floor(i/2)*VH,w:VW,h:VH});
  return {BOTTOM,BIG_H,ROW,ROW_H,TURN,GAP,RIM,OUT,LETTER,TITLE,TAG,VIEWS,FEED_HZ,VW,VH,facets,row,big,hit,wrap,short,mode,live,
    costText,pips,shieldText,cell};
})();

// The items' pictures, drawn in a box 160 x 60 round (0, 0).
const safeScreenArt=(()=>{
  const LIGHT='#e4f1f1',MID='#8db4b9',DARK='#4d7780',TEAL='#4fd6c4',WARM='#eeb066';
  const line=(c,color,w,...pts)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();};
  const poly=(c,color,...pts)=>{c.fillStyle=color;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill();};
  const box=(c,color,x,y,w,h,r=3)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
  const disc=(c,color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
  const curve=(c,color,w,a,b,d,e)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.bezierCurveTo(...b,...d,...e);c.stroke();};
  const art={
    pick(c){line(c,WARM,7,[-46,25],[22,-13]);curve(c,LIGHT,8,[-6,-27],[14,-26],[36,-10],[43,22]);disc(c,MID,21,-13,6);},
    rope(c){for(const [x,k] of [[-12,WARM],[0,'#d8944a'],[12,WARM]]){c.strokeStyle=k;c.lineWidth=7;c.beginPath();c.ellipse(x,0,17,24,0,0,7);c.stroke();}
      curve(c,WARM,6,[24,18],[44,30],[44,-6],[66,2]);},
    glider(c){poly(c,TEAL,[0,-26],[72,8],[34,4],[0,14]);poly(c,LIGHT,[0,-26],[-72,8],[-34,4],[0,14]);line(c,DARK,3,[0,-26],[0,14]);
      line(c,MID,3,[-20,5],[0,28],[20,5]);line(c,MID,4,[-9,28],[9,28]);},
    chalk(c){poly(c,MID,[-24,-12],[24,-12],[30,27],[-30,27]);box(c,DARK,-27,-18,54,9,4);disc(c,LIGHT,-9,-20,8);disc(c,LIGHT,6,-22,9);box(c,TEAL,-12,2,24,12,3);
      disc(c,LIGHT,42,-16,4);disc(c,LIGHT,52,-4,3);disc(c,LIGHT,-44,-10,4);},
    crystal(c){c.strokeStyle=TEAL;c.lineWidth=3;c.beginPath();c.arc(0,0,28,0,7);c.stroke();
      poly(c,'#a9e6ff',[0,-22],[12,-6],[0,22],[-12,-6]);poly(c,'#e8faff',[0,-22],[0,22],[-12,-6]);},
    gun(c){box(c,LIGHT,-40,-20,78,16,3);box(c,MID,-34,-5,60,8,2);poly(c,DARK,[12,2],[32,2],[41,28],[21,28]);line(c,MID,3,[-6,3],[-4,14],[12,14]);box(c,DARK,20,-17,12,6,1);},
    flame(c){box(c,MID,-6,-10,60,15,5);box(c,LIGHT,8,6,34,20,8);line(c,DARK,6,[-6,-3],[-26,-3]);
      poly(c,'#f08a3c',[-26,-3],[-46,-21],[-52,-10],[-72,-8],[-56,0],[-70,12],[-46,12]);poly(c,'#ffe08a',[-28,-3],[-46,-10],[-56,-3],[-45,5]);},
    rocket(c){box(c,MID,-42,-13,90,18,4);box(c,LIGHT,-14,-24,22,9,2);poly(c,WARM,[-42,-14],[-68,-4],[-42,6]);poly(c,DARK,[48,-15],[64,-22],[64,14],[48,7]);poly(c,DARK,[2,5],[14,5],[18,27],[6,27]);},
    rifle(c){box(c,LIGHT,-34,-14,56,13,2);box(c,MID,-62,-12,30,7,1);box(c,DARK,-68,-14,8,11,1);box(c,WARM,-4,-12,22,7,1);box(c,DARK,-30,-19,44,4,1);line(c,MID,5,[22,-9],[44,-9]);box(c,MID,42,-15,8,24,2);
      poly(c,DARK,[12,-1],[23,-1],[30,24],[19,24]);line(c,MID,11,[-8,2],[-11,13],[-18,24]);line(c,WARM,5,[-24,27],[-13,31]);},
    grenade(c){disc(c,'#6fc3f2',0,6,21);disc(c,'#c4ecff',-7,-1,7);box(c,MID,-8,-24,16,11,2);curve(c,LIGHT,4,[4,-24],[24,-28],[28,-12],[24,2]);
      for(let i=0;i<3;i++){const a=i*Math.PI/3,x=Math.cos(a)*9,y=Math.sin(a)*9;line(c,LIGHT,2.5,[48-x,4-y],[48+x,4+y]);}},
    turret(c){line(c,DARK,6,[0,4],[-24,28]);line(c,DARK,6,[0,4],[24,28]);line(c,MID,6,[0,4],[0,28]);box(c,LIGHT,-16,-22,40,24,5);box(c,MID,-58,-15,44,7,3);disc(c,TEAL,6,-10,5);}
  };
  // Item, in the middle of (x, y), k times size.
  function draw(c,item,x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);c.lineCap=c.lineJoin='round';
    (art[item]||(q=>box(q,MID,-24,-20,48,40,8)))(c);c.restore();
  }
  const gem=(c,x,y,h,color)=>poly(c,color,[x,y-h/2],[x+h*.3,y-h*.12],[x,y+h/2],[x-h*.3,y-h*.12]);
  return {items:Object.keys(art),draw,gem};
})();

// The wall, added to `scene`. o.scene: what the cameras see (default: scene).
function safeScreens(scene,o){
  const S=safeScreenRules,A=safeScreenArt,{min,max,PI,exp}=Math,width=o.width||6;
  const cams=(o.cameras||[]).slice(0,S.VIEWS),facets=S.facets(width),row=S.row(width,cams.length),screens=S.big(o);
  const group=new THREE.Group();group.name='safeScreens';group.position.set(o.x,o.y,o.z);group.rotation.y=o.yaw||0;scene.add(group);
  const PX=160,trash=[],own=q=>(trash.push(q),q);
  const INK='#f2fbfa',SOFT='#a5d3d3',TEAL='#5fe0cf',AMBER='#ffc070',FACE='#12404a',LIT='#1b6470',OFF='#0c2329';

  // ----- shapes: rounded, in a facet's frame; many merged into one mesh -----
  const outline=(w,h,r,T=THREE.Shape)=>{const s=new T(),x=w/2,y=h/2;
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2);
    s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,PI*1.5);return s;};
  const place=(g,f,u,y,out)=>g.translate(u,y,out).rotateY(facets[f].turn).translate(...facets[f].c);
  function merge(list){
    const pos=[],uv=[],col=[];
    for(const q of list){const g=q.index?q.toNonIndexed():q;pos.push(...g.attributes.position.array);uv.push(...g.attributes.uv.array);
      if(g.attributes.color)col.push(...g.attributes.color.array);g.dispose();if(g!==q)q.dispose();}
    const g=own(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(col.length)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    return g;
  }
  // A rounded picture w x h whose texture spans u0..u1, v0..v1.
  function pane(w,h,r,[u0,v0,u1,v1]=[0,0,1,1]){
    const g=new THREE.ShapeGeometry(outline(w,h,r),5),p=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,u0+(u1-u0)*(p.getX(i)/w+.5),v0+(v1-v0)*(p.getY(i)/h+.5));
    return g;
  }
  // A rounded slab, its light baked in from its normals (it is self-lit).
  function slab(w,h,d,r,tone){
    const b=.012,g=new THREE.ExtrudeGeometry(outline(w-2*b,h-2*b,r),{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:5}).translate(0,0,b);
    const n=g.attributes.normal,col=[];
    for(let i=0;i<n.count;i++){const k=.84+.16*max(0,n.getZ(i))+.12*n.getY(i);col.push(tone[0]*k,tone[1]*k,tone[2]*k);}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g;
  }
  const add=(geo,mat)=>{const m=new THREE.Mesh(geo,own(mat));group.add(m);return m;};
  const picture=(w,h)=>{
    const c=document.createElement('canvas');c.width=Math.round(w*PX);c.height=Math.round(h*PX);
    const map=own(new THREE.CanvasTexture(c));map.anisotropy=4;return {c,x:c.getContext('2d'),map,w,h};
  };

  // ----- text: cap: a capital's height (m); squeezed a little, more if it would not fit in `fit` m -----
  const NARROW=.86,font=x=>{x.font='bold 100px Arial,"Liberation Sans","DejaVu Sans",sans-serif';return x.measureText('H').actualBoundingBoxAscent||72;};
  const measure=(x,cap)=>{const em=cap*PX/font(x);return t=>x.measureText(t).width*em*NARROW/PX;};
  function text(x,t,at,y,cap,color,fit,align='center'){
    const w=measure(x,cap)(t),em=cap*PX/font(x);
    x.save();x.translate(at*PX,y*PX);x.scale(em*NARROW*min(1,fit/w),em);x.textAlign=align;x.fillStyle=color;x.fillText(t,0,0);x.restore();
    return min(w,fit);
  }

  // ----- the panels: a pale plate per facet, a white bezel round every screen -----
  const PLATE=[.50,.56,.57],WHITE=[.74,.78,.78],bezels=[];
  const low=S.BOTTOM-S.RIM-.04,high=S.ROW+S.ROW_H+S.RIM+.04;
  facets.forEach((f,i)=>bezels.push(place(slab(f.w,high-low,.06,.09,PLATE),i,0,(low+high)/2,-.09),
    place(slab(f.w,S.BIG_H+2*S.RIM,.05,.09,WHITE),i,0,S.BOTTOM+S.BIG_H/2,-.04)));
  for(const q of row)bezels.push(place(slab(q.w+.07,q.h+.07,.05,.07,WHITE),q.facet,q.u,q.y,-.04));
  add(merge(bezels),new THREE.MeshBasicMaterial({vertexColors:true}));

  // ----- the big screens -----
  const state={shield:60,phase:'off',crystals:null,bought:-1,missing:null,seats:null};
  const bigs=screens.map((q,i)=>{
    const pic=picture(q.w,q.h),mesh=add(merge([place(pane(q.w,q.h,.06),i,0,S.BOTTOM+q.h/2,.016)]),new THREE.MeshBasicMaterial({map:pic.map}));
    return {pic,mesh,offer:null,key:'',b:0};
  });
  let hover=-1,glow=0,clock=0;
  function drawBig(i){
    const q=bigs[i],{c,x,w,h,map}=q.pic,f=q.offer,m=S.mode(i,f,state),lit=hover===i&&S.live(m);
    const key=JSON.stringify([f,m,lit,f?[S.costText(m,f,state,i),S.pips(m,f,state,i)]:'']);if(key===q.key)return;q.key=key;
    const mid=w/2,fit=w-.16;
    x.fillStyle=S.live(m)||m==='bought'?lit?LIT:FACE:OFF;x.fillRect(0,0,c.width,c.height);
    if(m==='none'||m==='off'){
      if(m==='off'){text(x,'ONE PER',mid,1.05,S.LETTER,'#5f8c92',fit);text(x,'VISIT',mid,1.29,S.LETTER,'#5f8c92',fit);if(S.pips(m,f,state,i))band(q,i,m,lit);}
      map.needsUpdate=true;return;
    }
    x.fillStyle=lit?'#2a8390':'#1d5762';x.beginPath();x.roundRect(.07*PX,.07*PX,(w-.14)*PX,.52*PX,.05*PX);x.fill();
    A.draw(x,f.item,mid*PX,.33*PX,.0074*PX);
    text(x,String(f.name).toUpperCase(),mid,.84,S.TITLE,INK,fit);
    if(m==='bought'){
      text(x,'LEVEL '+f.next,mid,1.08,S.LETTER,TEAL,fit);
    }else{
      // LEVEL now -> next, the arrow drawn.
      const a='LEVEL '+f.level,b=String(f.next),mw=measure(x,S.LETTER),wa=mw(a),wb=mw(b),gap=.36,x0=mid-(wa+gap+wb)/2;
      text(x,a,x0,1.08,S.LETTER,SOFT,fit,'left');text(x,b,x0+wa+gap,1.08,S.LETTER,TEAL,fit,'left');
      const ax=(x0+wa+.09)*PX,ay=1.005*PX,al=.18*PX;x.strokeStyle=TEAL;x.lineWidth=.03*PX;x.lineCap=x.lineJoin='round';
      x.beginPath();x.moveTo(ax,ay);x.lineTo(ax+al,ay);x.moveTo(ax+al*.6,ay-al*.32);x.lineTo(ax+al,ay);x.lineTo(ax+al*.6,ay+al*.32);x.stroke();
    }
    S.wrap(f.text,fit,measure(x,S.LETTER)).forEach((t,k)=>text(x,t,mid,1.33+k*.21,S.LETTER,INK,fit));
    band(q,i,m,lit);
    map.needsUpdate=true;
  }
  // The band along the foot: a pip for each crystal it takes, dark once it is in, and how it stands in words.
  function band(q,i,m,lit){
    const {x,w,h}=q.pic,f=q.offer,t=S.costText(m,f,state,i),n=S.pips(m,f,state,i),ink=m==='short'?'#3a2408':'#06302f';
    const gap=.16,pw=f.cost*gap+.05,room=w-.3-pw,tw=min(room,measure(x,S.LETTER)(t)),x0=(w-pw-tw)/2;
    x.fillStyle=m==='off'?'#5f8c92':m==='short'?AMBER:lit?'#8df5e6':TEAL;x.beginPath();x.roundRect(.07*PX,(h-.36)*PX,(w-.14)*PX,.29*PX,.06*PX);x.fill();
    for(let k=0;k<f.cost;k++){x.globalAlpha=k<n?1:.25;A.gem(x,(x0+(k+.5)*gap)*PX,(h-.215)*PX,.24*PX,ink);}
    x.globalAlpha=1;text(x,t,x0+pw,h-.14,S.LETTER,ink,room,'left');
  }

  // ----- the state of the room: the shield's seconds with a bar, the crystals in hand -----
  const sq=row[0],info=picture(sq.w,sq.h);let infoKey='';
  add(merge([place(pane(sq.w,sq.h,.05),sq.facet,sq.u,sq.y,.016)]),new THREE.MeshBasicMaterial({map:info.map}));
  function drawInfo(){
    const s=S.shieldText(state),n=state.crystals==null?'-':String(state.crystals),{c,x,w}=info;
    const key=[s.label,s.num,Math.round(s.bar*60),s.tone,n].join();if(key===infoKey)return;infoKey=key;
    const hue=s.tone==='warn'?AMBER:TEAL,split=w*.66;
    x.fillStyle=FACE;x.fillRect(0,0,c.width,c.height);
    text(x,s.label,.09,.2,.1,SOFT,split-.16,'left');text(x,s.num,.09,.5,.23,hue,split-.16,'left');
    x.fillStyle='#1d5762';x.beginPath();x.roundRect(.09*PX,.58*PX,(split-.18)*PX,.06*PX,.03*PX);x.fill();
    if(s.bar>0){x.fillStyle=hue;x.beginPath();x.roundRect(.09*PX,.58*PX,max(.06,(split-.18)*s.bar)*PX,.06*PX,.03*PX);x.fill();}
    x.fillStyle='#1d5762';x.fillRect(split*PX,.09*PX,.012*PX,.54*PX);
    A.gem(x,(split+.15)*PX,.36*PX,.32*PX,'#a9e6ff');text(x,n,split+.29,.46,.2,INK,w-split-.35,'left');
    info.map.needsUpdate=true;
  }

  // ----- the live views: one atlas, all in one mesh; their names on a strip under each -----
  const views=row.filter(q=>q.view>=0),TAG_H=.15,eye=new THREE.PerspectiveCamera(75,1,.1,80);
  let atlas=null,feed=null,turn=0,wait=0,drawn=0;
  // o.noise: the cameras are covered: bodies crawling over the glass, and static.
  const NOISE=()=>new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t;varying vec2 q;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec2 view=floor(q*2.),s=fract(q*2.),p=s*vec2(4.,3.)+view*7.+vec2(sin(t*.7+view.x*3.),t*.35);vec2 c=floor(p);float b=0.;
        for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 k=c+vec2(i,j);float a=h(k)*6.28+t*(h(k+3.)-.5)*1.5;vec2 d=p-k-.5-.3*vec2(sin(t*1.3+a),cos(t*1.1+a*2.));d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
          b=max(b,(1.-smoothstep(.3,.5,length(d*vec2(1.,2.2))))*(.35+.4*h(k+9.)));for(int l=0;l<3;l++){float g=float(l)*2.09+a;b=max(b,.4*(1.-smoothstep(.02,.07,abs(d.x*sin(g)-d.y*cos(g))))*step(0.,d.x*cos(g)+d.y*sin(g))*step(length(d),.75));}}
        float n=h(floor(s*vec2(64.,48.))+floor(t*24.)),roll=smoothstep(.0,.06,abs(fract(s.y+t*.23+view.x*.4)-.5));
        gl_FragColor=vec4(vec3(.62,.86,.88)*(b*.55+n*.16+.03)*(.55+.45*roll)*(.85+.15*sin(s.y*150.)),1.);}`});
  if(views.length){
    atlas=own(new THREE.WebGLRenderTarget(S.VW*2,S.VH*2));atlas.scissorTest=true;
    const sw=views[0].w,names=picture(sw,TAG_H*views.length),x=names.x,n=views.length;
    x.fillStyle=FACE;x.fillRect(0,0,names.c.width,names.c.height);
    views.forEach((q,i)=>{const y=i*TAG_H;x.fillStyle=TEAL;x.beginPath();x.arc(.08*PX,(y+.075)*PX,.028*PX,0,7);x.fill();
      text(x,String(cams[q.view].name||'').toUpperCase(),.15,y+.118,S.TAG,INK,sw-.21,'left');});
    const ph=S.ROW_H-TAG_H;
    feed=add(merge(views.map(q=>{const k=S.cell(q.view),W=S.VW*2,H=S.VH*2;
      return place(pane(q.w,ph,.03,[k.x/W,k.y/H,(k.x+k.w)/W,(k.y+k.h)/H]),q.facet,q.u,q.y+TAG_H/2,.016);})),o.noise?NOISE():new THREE.MeshBasicMaterial({map:atlas.texture}));
    // A little brighter and cooler than the shaft itself.
    if(!o.noise)feed.material.color.setRGB(1.25,1.4,1.42);
    add(merge(views.map((q,i)=>place(pane(q.w,TAG_H,.03,[0,1-(i+1)/n,1,1-i/n]),q.facet,q.u,q.y-ph/2,.016))),new THREE.MeshBasicMaterial({map:names.map}));
    eye.aspect=views[0].w/ph;eye.updateProjectionMatrix();
  }

  // ----- the frame that lights up round the screen looked at -----
  const rings=screens.map((q,i)=>{const s=outline(q.w+.09,q.h+.09,.09);s.holes.push(outline(q.w,q.h,.06,THREE.Path));
    return place(new THREE.ShapeGeometry(s,5),i,0,S.BOTTOM+q.h/2,.02);}).map(own);
  const ring=add(rings[0],new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));ring.material.color.setRGB(.45,1,.92);ring.visible=false;

  const redraw=()=>{bigs.forEach((q,i)=>drawBig(i));drawInfo();};
  function setOffers(list){for(let i=0;i<3;i++)bigs[i].offer=list&&list[i]?{...list[i]}:null;redraw();}
  function setState(s){for(const k in state)if(s[k]!==undefined)state[k]=s[k];redraw();}
  function setHover(i){
    i=i>=0&&i<3&&S.live(S.mode(i,bigs[i].offer,state))?i:-1;if(i===hover)return;
    hover=i;if(i>=0){ring.geometry=rings[i];glow=0;}redraw();
  }
  // The live screen a ray points at. ray: a THREE.Ray, or {origin, dir} as arrays or vectors.
  function aim(ray){
    const a=v=>Array.isArray(v)?v:[v.x,v.y,v.z],i=S.hit(a(ray.origin),a(ray.direction||ray.dir),screens);
    return i>=0&&S.live(S.mode(i,bigs[i].offer,state))?i:-1;
  }
  function update(dt){
    clock+=dt;wait-=dt;if(o.noise&&feed)feed.material.uniforms.t.value=clock;
    const on=hover>=0&&S.live(S.mode(hover,bigs[hover].offer,state));
    glow+=((on?1:0)-glow)*(1-exp(-dt*12));ring.visible=glow>.02;ring.material.opacity=glow*(.85+.15*Math.sin(clock*4));
    // Screens come on and go off softly.
    bigs.forEach((q,i)=>{const m=S.mode(i,q.offer,state),to=m==='none'||m==='off'?.6:hover===i?1.08:.95;
      q.b+=(to-q.b)*(1-exp(-dt*7));q.mesh.material.color.setScalar(q.b);});
  }
  // One view, when its turn is due; call it before the scene is drawn. camera (optional): the player's; nothing is
  // drawn while the wall is out of its sight.
  const frustum=new THREE.Frustum(),mat=new THREE.Matrix4(),ball=new THREE.Sphere(new THREE.Vector3(o.x,o.y+2.8,o.z),3.6);
  function render(renderer,camera){
    if(!feed||o.noise||wait>0||!group.visible)return false;
    if(camera){camera.updateMatrixWorld();frustum.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      if(!frustum.intersectsSphere(ball))return false;}
    // The first round goes one a frame, so no view stays empty.
    wait=drawn<views.length?0:1/S.FEED_HZ;
    const q=cams[turn],k=S.cell(turn);turn=(turn+1)%views.length;drawn++;
    eye.position.set(...q.pos);eye.lookAt(...q.look);
    atlas.viewport.set(k.x,k.y,k.w,k.h);atlas.scissor.set(k.x,k.y,k.w,k.h);
    // The wall itself is left out: it shows the picture being drawn.
    const was=renderer.getRenderTarget(),auto=renderer.autoClear;
    group.visible=false;renderer.autoClear=true;renderer.setRenderTarget(atlas);
    try{renderer.render(o.scene||scene,eye);}finally{renderer.setRenderTarget(was);renderer.autoClear=auto;group.visible=true;}
    return true;
  }
  // A new visit: no offers, nothing bought, the screens dark until setOffers.
  function reset(){
    Object.assign(state,{shield:60,phase:'off',crystals:null,bought:-1,missing:null,seats:null});
    hover=-1;glow=0;ring.visible=false;for(const q of bigs)q.b=0;setOffers([]);
  }
  function dispose(){scene.remove(group);for(const q of trash)q.dispose();trash.length=0;feed=null;}
  reset();update(0);
  return {group,big:screens,setOffers,setState,aim,setHover,update,render,reset,dispose};
}
