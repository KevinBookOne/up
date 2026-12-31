'use strict';
// THE BOUNCING SHOT'S ROOM (?level=bounce): on his side, high over the clouds, in the evening, while he walks. One stands on a ledge; before one a rib of rock, behind it a niche one cannot see into. On the buttress on the other side of the niche hang three shields: one bright (into it: the clay pot in the niche), one rusty (a bullet only rings off), one bright higher up, which looks at a fourth on the wall over the niche, and that one at the second pot, on the ledge up there: two bounces.
// Nobody is hurt, nothing runs out; the pots come again after some seconds, E: at once.
// bouncePlace: the rock, the ledges, what hangs where (pure); clayPots(level, list, o): the plainest thing to shoot at: a clay pot on a cord, with the warm shine; bounceRoomLevel: the room; buildBounceScene: its picture (as the war banner's room: war-banner-room.js; sky and light: parts/kit-sky.js, his rock: parts/kit-looks.js).
const bouncePlace=(()=>{
  const {sin,cos,abs,min,max,hypot,PI}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;};
  const SUN=[.06,.42,.90],AGAIN=9,EYE=[-4.1,1.72,3.35];
  const LEDGES=[{x:-4.9,y:0,w:3.4,d:4.7,h:3.0},{x:-1.0,y:6.5,w:2.2,d:3.0,h:2.2},{x:2.3,y:-1,w:2.0,d:2.7,h:2.6}];
  const POTS=[{at:[1.7,3.95,2],n:[0,0,1],out:1.1,drop:.95,size:1.7},{at:[-1.0,9.7,2],n:[0,0,1],out:1.35,drop:.8,size:1.6}];
  // (Which way each looks is worked out from where one stands and what it is to hit: bounceRoomLevel. to: the next one on the bullet's way, or a pot.)
  const SHIELDS=[{at:[3,2.75,4.6],n:[-1,0,0],out:1.0,size:1.2,from:'eye',to:'pot 0'},{at:[3,5.05,4.55],n:[-1,0,0],out:.85,size:.80,rough:1,turn:38,tip:-6},{at:[3,7.35,4.9],n:[-1,0,0],out:.95,size:1.15,from:'eye',to:3},{at:[2.9,9.9,2],n:[0,0,1],out:2.7,size:1.1,from:2,to:'pot 1'}];
  const face=(x,y)=>.32*sin(y*.21+.8)+.26*sin(x*.27+y*.11)+.35*ease(2,-6,y)-.02*max(0,-15-x)**2;
  const post=(x,z,a,b,r)=>{const u=abs(x)-a+r,v=abs(z)-b+r;return hypot(max(0,u),max(0,v))+min(0,max(u,v))-r;};
  // The rib, and the buttress across the niche: how far to them (m).
  const rib=(x,y,z)=>max(post(x+.75-.18*sin(y*.45+.6),z,.95,2.55+.18*sin(y*.7),.75),(y-6.4)*.9),wall2=(x,y,z)=>post(x-11.2-.22*sin(y*.33),z,6.5,6.5+.3*sin(y*.27+1),1.5);
  const base=(x,y,z)=>smin(smin((z-face(x,y))*.97,rib(x,y,z),.9),wall2(x,y,z),1.2);
  const wave=(a,b)=>.45*sin(a*.52+1.3)*cos(b*.31)+.22*sin(a*1.3+b);
  // How far inside his armour (m), less than 0: in the rock: over the first ledge.
  const sunk=(x,y)=>min(y-5.0+wave(x,2)*1.2+.4*sin(x*1.1),15-y+wave(x,5)*1.3+.4*sin(x*1.4+2),x+14.5+wave(y,3)+.5*sin(y*1.1),-2.9-x+wave(y,7)*.8+.4*sin(y*1.3));
  return {SUN,AGAIN,EYE,LEDGES,POTS,SHIELDS,face,base,sunk,ease};
})();

// ---------- a pot on a cord ----------
// An entry: {at, n} or {u, v, wall} (as for polishedIron), out: from the rock to the cord, drop: the cord (m), size. o: again: s until the next one is let down; key: a key that does it at once.
function clayPots(level,list,o={}){
  const Q=level.pots=level.pots||{list:[],play:null};Q.list.push(...list);if(Q.hung)return level;Q.hung=true;const demo=level.demo;level.demo=(scene,p,fight)=>potPlay(scene,p,fight,level,Q,o,demo(scene,p,fight));return level;
}
function potForm(b){
  const K=oldKit,{S,Y,Z,TAU,add,mul,cross,unit,sub,bag,rod,beam,dome,loop,turned,box,iron}=K,{sin,cos,hypot}=Math,g=bag(),N=b.N,x=unit(cross(Y,N)),F=sub(b.foot,b.O),on=(k,f)=>{g.bone=k;f();g.bone=0;};
  // The iron it hangs on: out of the rock, bent up into a hook.
  on(0,()=>{beam(g,add(F,N,-.4),add([0,.10,0],N,-.05),.055,.075,Y,S.IRON,iron(.4,.7),{seed:3});const l=[];for(let i=0;i<=10;i++){const a=-.6+i/10*3.6;l.push(add([0,.075+.075*-cos(a)+.02,0],N,.075*sin(a)));}rod(g,l,.022,7,S.IRON,iron(.4,.6));box(g,add(F,N,.02),x,Y,N,.2,.3,.05,S.IRON,iron(.4,.72),{chip:.06,seed:4});for(const s of [-1,1])dome(g,add(add(F,Y,s*.10),N,.045),N,.024,.02,S.DARK,iron(.4,.5),6);});
  const D=b.drop,R=b.r;
  on(1,()=>{rod(g,[[0,.02,0],[.008,-D*.33,.005],[-.006,-D*.7,0],[0,-D+.16*R/.3,0]],.017,6,S.ROPE,[.4,1,0,0]);loop(g,[0,.0,0],unit(add(Y,N,.2)),x,.05,.03,.014,S.ROPE,[.4,1,0,0],10,5);});
  // The pot: broad shoulders, a narrow foot, its mouth shut with sacking; a net of cord round it.
  on(2,()=>{const k=R/.30,c=[0,-D-.32*k,0],p=[[0,-.36,1],[.13,-.36,1],[.15,-.34],[.19,-.24],[.27,-.06],[.30,.08],[.27,.19],[.18,.26],[.135,.29,1],[.15,.33],[.165,.36,1],[.12,.37],[0,.38]].map(([r,z,h])=>[r*k,z*k,h]);turned(g,c,Y,p,30,S.STONE,[.30,1,.2,0],{wob:.035,seed:b.i+2});
    turned(g,add(c,Y,.33*k),Y,[[.172*k,0,1],[.178*k,.03*k],[.13*k,.075*k],[.05*k,.10*k],[0,.11*k]],18,S.CLOTH,[.5,1,.9,0],{wob:.12,seed:5});turned(g,add(c,Y,.24*k),Y,[[.205*k,0,1],[.215*k,.02*k],[.165*k,.06*k],[.170*k,.09*k,1]],22,S.CLOTH,[.5,1,.9,0],{wob:.10,seed:9});loop(g,add(c,Y,.315*k),[1,0,0],Z,.155*k,.155*k,.016,S.ROPE,[.4,1,0,0],18,6);
    for(let i=0;i<6;i++){const a=i/6*TAU,l=[[.04,.52],[.19,.36],[.235,.24],[.315,.08],[.285,-.06],[.205,-.24],[.05,-.375]].map(([r,z],j)=>add(c,[cos(a+(j%2?.12:-.12))*r*k,z*k,sin(a+(j%2?.12:-.12))*r*k]));rod(g,l,.0105,5,S.ROPE,[.4,1,0,0],{caps:false});}loop(g,add(c,Y,.08*k),[1,0,0],Z,.315*k,.315*k,.012,S.ROPE,[.4,1,0,0],26,5);});
  // What becomes of it: shards of its wall, each a bone of its own; the cloth that shut it.
  {const k=R/.30,c=[0,-D-.32*k,0],P=[[.15,-.35],[.19,-.24],[.27,-.06],[.30,.08],[.27,.19],[.18,.26]];let j=0;for(const [lo,hi,n] of [[0,2,4],[2,5,6]])for(let i=0;i<n;i++,j++){const a0=(i+.08*K.hash(i,lo,3))/n*TAU,a1=(i+.94)/n*TAU,m=[0,0,0],pts=[],W=5,H=hi-lo;for(let y=0;y<=H;y++)for(let x=0;x<=W;x++){const [r,z]=P[lo+y],u=a0+(a1-a0)*(x/W)+.10*(K.hash(y,j,x===0||x===W?7:9)-.5)*(x===0||x===W?1:.2),q=[cos(u)*r*k,z*k+(y===0||y===H?.05*k*(K.hash(x,j,5)-.5):0),sin(u)*r*k];pts.push([q,u]);for(let e=0;e<3;e++)m[e]+=q[e]/((W+1)*(H+1));}
      b.shards[j]={c:add(m,c)};on(3+j,()=>{for(const s of [1,-1]){const id=pts.map(([q,u],n)=>{const d=[cos(u),.1,sin(u)],o=sub(add(q,d,s>0?0:-.035*k),m),e=n%(W+1);return K.v(g,o,mul(d,s),[u*r0(q),q[1],e===0||e===W?.02:.2,S.STONE],[.30,s>0?1:.7,.2,0]);});for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=y*(W+1)+x,q=o+W+1;if(s>0){K.f(g,id[o],id[q],id[o+1]);K.f(g,id[o+1],id[q],id[q+1]);}else{K.f(g,id[o],id[o+1],id[q]);K.f(g,id[o+1],id[q+1],id[q]);}}
          // (its broken edge)
          if(s<0)for(const [a,z] of [...Array.from({length:W},(_,x)=>[x,x+1]),...Array.from({length:W},(_,x)=>[H*(W+1)+x+1,H*(W+1)+x]),...Array.from({length:H},(_,y)=>[(y+1)*(W+1),y*(W+1)]),...Array.from({length:H},(_,y)=>[y*(W+1)+W,(y+1)*(W+1)+W])]){const A=sub(pts[a][0],m),Z_=sub(pts[z][0],m),n=unit(add(A,Z_)),t=[.55,1,.2,0],i4=[A,Z_].flatMap((v,i)=>{const u=pts[i?z:a][1],w=add(v,[cos(u),.1,sin(u)],-.035*k);return [K.v(g,v,n,[0,0,.05,S.STONE],t),K.v(g,w,n,[0,.03,.05,S.STONE],t)];});K.f(g,i4[0],i4[2],i4[1]);K.f(g,i4[1],i4[2],i4[3]);}}});}
    b.shards[j]={c:add(c,Y,.30*k),cloth:true};on(3+j,()=>turned(g,[0,0,0],Y,[[.215*k,-.06*k,1],[.20*k,.0],[.15*k,.05*k],[.05*k,.09*k],[0,.10*k]],18,S.CLOTH,[.5,1,.9,0],{wob:.25,seed:5}));function r0(q){return hypot(q[0],q[2]);}}
  return g;
}
function potPlay(scene,p,fight,level,Q,o,room){
  const {min,max,hypot,sin,cos,random,exp,sqrt}=Math,R=bounceRules,{add,sub,dot,unit}=R,DRAWS=typeof document!=='undefined'&&!!(level.world||level.outside),body=level.body||null,M_=()=>body?body.jolts.M:room.course&&room.course.M||null;let all=[],clock=0,shine=null,kit=null;
  const wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];
  function hang(e,i){const q=wall(e),H=levelFrame(level,q&&q.part),N=unit(e.n?[e.n[0],0,e.n[2]]:[q.n[0],0,q.n[1]]);return {i,e,H,N,root:e.at?e.at.slice():journeyRock.at(q).place(e.u,e.v,0),out:e.out??1.2,drop:e.drop??1,r:.30*(e.size||1),a:[0,0],v:[0,0],whole:true,t:0,down:1,ready:false,look:null,shards:[],fly:0};}
  function seat(b){if(!b.H.made(b.root,3))return false;const go=(P,far)=>{for(let k=0;k<far;){const v=b.H.F(P[0]-b.N[0]*k,P[1],P[2]-b.N[2]*k);if(v>=b.H.FAR-.01)return null;if(v<.02)return k;k+=max(.02,min(.4,v*.7));}return null;},k=go(add(b.root,b.N,5),14);if(k===null)return false;b.foot=add(b.root,b.N,5-k);b.O=add(b.foot,b.N,b.out);b.long=b.drop+.32*b.r/.3;b.ready=true;
    if(DRAWS){kit=kit||oldKit.skin({bones:14,ropes:1,name:'clay pot'});const own=kit.uniforms(),g=kit.geometry(potForm(b));b.look={own,g,h:kit.hang(scene,level,g,own),B:new THREE.Matrix4().makeTranslation(...b.O),M:new THREE.Matrix4(),q:new THREE.Quaternion(),A:new THREE.Matrix4()};}return true;}
  const mid=b=>[b.O[0]+b.long*sin(b.a[0])*b.down,b.O[1]-b.long*cos(b.a[0])*cos(b.a[1])*b.down,b.O[2]+b.long*sin(b.a[1])*b.down],ours=b=>frameAt(b.H.fro,mid(b));
  const other=level.foes;level.foes=Object.assign(Object.create(other||null),{
    rayHit(a,d){let h=other?other.rayHit(a,d):null;for(const b of all){if(!b.whole||!b.ready||!b.H.on())continue;const c=sub(ours(b),a),t=dot(c,d),e=hypot(...c)**2-t*t,r=b.r*1.18;if(t<0||e>r*r)continue;const s=t-sqrt(r*r-e);if(s<(h?h.dist:Infinity))h={dist:max(.05,s),foe:b,pot:b,shut:true};}return h;},
    shoot(h,how){if(!h.pot)return other.shoot(h,how);return burst(h.pot);}});
  const f0=(r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;})(room);if(level.name==='bounce')level.fxHere=f0;/* (the crumbs of his steps) */
  function burst(b){
    if(!b.whole)return false;b.whole=false;b.t=0;b.fly=1e-6;for(const s of b.shards){const o=unit([s.c[0],0,s.c[2]]),v=1.3+random()*2.4;s.p=s.c.slice();s.v=s.cloth?[random()-.5,1.6,random()-.5].map((q,i)=>q+b.N[i]*1.2):[o[0]*v+b.N[0]*1.6,random()*2.2-.2,o[2]*v+b.N[2]*1.6];s.w=[random()-.5,random()-.5,random()-.5].map(q=>q*(s.cloth?4:15));s.q=null;}Q.broken=(Q.broken||0)+1;const c=ours(b);if(typeof bounceSound!=='undefined')bounceSound.say('pot',1,{x:c[0],y:c[1],z:c[2]},p);
    if(f0){const n={x:0,z:0};for(let i=0;i<34;i++){const a=random()*6.283,y=random()*2-1,r=b.r*sqrt(1-y*y),q={x:c[0]+cos(a)*r,y:c[1]+y*b.r*1.1,z:c[2]+sin(a)*r};f0.chips(q,{x:cos(a),z:sin(a)},1,{size:.022+.035*random(),life:1.4,speed:2,tint:random()<.12?[.42,.10,.07]:[.40,.36,.31]});f0.dust(q,{x:b.N[0],z:b.N[2]},1,{size:.42,life:2.4,tint:[.66,.59,.50]});}
      // (Some of it flies out into the open.)
      for(let i=0;i<14;i++)f0.chips({x:c[0]+b.N[0]*b.r,y:c[1],z:c[2]+b.N[2]*b.r},{x:b.N[0],z:b.N[2]},1,{size:.02+.03*random(),life:1.5,speed:4+4*random(),tint:[.40,.36,.31]});}
    b.v[0]+=(random()-.5)*2.4;b.v[1]+=(random()-.5)*2.4;return true;
  }
  function step(dt){clock+=dt;const m=M_(),g=m?m.S.drag:[0,0,0];for(const b of all){b.H.turn();if(!b.H.on()||!b.ready&&!seat(b))continue;const w=frameWay(b.H.to,g),l=b.long;for(const [k,j] of [[0,0],[1,2]]){b.v[k]+=(-9.8/l*sin(b.a[k])-w[j]/l*.35-b.v[k]*.55+.05*sin(clock*(.7+k*.23)+b.i))*dt;b.a[k]=max(-.8,min(.8,b.a[k]+b.v[k]*dt));}
      if(b.fly){b.fly+=dt;if(b.fly>2.4)b.fly=0;else if(DRAWS)for(const q of b.shards){q.q=q.q||new THREE.Quaternion();const l=hypot(...q.w)||1;q.q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(q.w[0]/l,q.w[1]/l,q.w[2]/l),l*dt));q.v[1]-=(q.cloth?5:9.8)*dt;if(q.cloth)for(let j=0;j<3;j++)q.v[j]*=1-1.4*dt;for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;}}
      if(!b.whole){b.t+=dt;if(b.t>(o.again||9)){b.whole=true;b.down=.12;}}else if(b.down<1)b.down=min(1,b.down+dt*(.35+1.8*b.down));}}
  function view(camera){room.view(camera);if(!DRAWS)return;const n=all.length;if(!shine&&n&&typeof shotShine!=='undefined')shine=shotShine(scene,n);const V=THREE.Vector3;
    all.forEach((b,i)=>{const L=b.look,on=b.ready&&b.H.turn();if(!L||!on){if(shine)shine.set(i,[0,-1e4,0],.3,0);if(L)L.h.put(null);return;}L.A.fromArray(b.H.fro).multiply(L.B);const d=unit(sub(mid(b),b.O)),q=L.q.setFromUnitVectors(new V(0,-1,0),new V(...d)),B=L.own.bones.value;B[1].makeRotationFromQuaternion(q);B[2].copy(B[1]);const s=b.whole?min(1,.4+b.down*.6):.0001,y=(1-b.down)*b.long;/* (let down on its cord) */B[2].multiply(L.M.makeScale(s,s,s).setPosition(0,y,0));for(let j=0;j<11;j++){const m=B[3+j],q=b.shards[j];if(!b.fly||!q||!q.q){m.makeScale(0,0,0);continue;}const k=min(1,(2.4-b.fly)*2.5);m.compose(new V(...q.p),q.q,new V(k,k,k));}L.h.put(L.A);if(shine)shine.set(i,ours(b),b.r*1.15,b.whole?b.down:0);});
    if(shine)shine.view(camera,clock);}
  function anew(){for(const b of all)if(!b.whole){b.whole=true;b.down=.12;}}
  all=Q.list.map(hang);Q.play={get list(){return all;},ours,burst,anew,shine:()=>shine};
  return Object.assign(Object.create(room),{pots:Q.play,body(dt){step(dt);return room.body(dt);},view,key(code){if(code==='Minus')anew();if(o.key&&code===o.key){anew();return 'eat';}return room.key(code);}});
}

function bounceRoomLevel(){
  const {abs,min,max,hypot,sin,cos,PI}=Math,W=bouncePlace,noise=caveNoise(20261230),forms=edgeRock.forms({seed:47}),{face,sunk,base}=W,TOP=W.LEDGES[1].y;
  const BOX={x0:-16,x1:15,y0:-9,y1:20,z0:-4.5,z1:9.2,cell:.25};
  function layer(y){const near=W.LEDGES.filter(q=>y>q.y-q.h-1.7&&y<q.y+1.5);return (x,z)=>{
    const c=base(x,y,z);if(c>3.4)return min(6,c-1.2);if(c<-2.2)return max(-4,c*.7);
    const f=forms(x,y,z),k=.12+.88*max(0,min(1,-sunk(x,y)/.5+.1)),o=(f.out+.10*noise(x*.5,y*.45,z*.5)+.04*noise(x*1.3+3,y*1.1,z*1.3))*k;let d=min(6,(c-o)*.88);for(const q of near)d=edgeRock.ledge(d,z-face(x,y),x-q.x,y-q.y-.03*noise(x*1.1,q.y,z*1.1),q);return max(-4,d);};}
  const field=caveField(layer,BOX),rock=(x,y,z)=>x>BOX.x0+.4&&x<BOX.x1-.4&&y>BOX.y0+.4&&y<BOX.y1-.4&&z<BOX.z1-.4&&z>BOX.z0+.4?field.at(x,y,z):z>BOX.z1-.5?max(1.2,(z-8)*.8):base(x,y,z)*.55;
  const F=(x,y,z)=>{let d=rock(x,y,z);if(d>0)for(const f of level.more)d=f(x,y,z,d);return d;};
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const kit=caveKit((x,y,z)=>F(x,y,z),{top:TOP+15,bottom:-60,brow:.15}),M=kit.movement;let you=null;
  const wallAt=(f,y)=>{const x=(you?you.x:0)+(Math.random()-.5)*7;let z=8.5;for(let i=0;i<90;i++){const d=rock(x,y,z);if(d<.01)break;z-=max(.02,d*.8);}return {x,y,z,n:normal(x,y,z)};};
  const slick=(x,y,z)=>sunk(x,y)>.08;
  const Q=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'bounce',revolver:true,title:'BOUNCING SHOT',goal:'Shoot round the corner',note:'Test room: polished iron shields on the walking giant. A bullet that meets one flies on as light would. Aim into the bright shield: the ray of light shows where the bullet will go. Rusty iron stops it.',
    live:false,bloomLuma:true,kit:[],egg:null,start:null,sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,more:[],stone:rock,slick,
    LAND:999,TOP:TOP+15,WAY_UP:999,spikes:[],LEDGES:[],KINDS:[],SPOTS:{},RESTS:[],LEANS,field,rock:(x,y,z)=>F(x,y,z),F,normal,wallAt,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:slick(q.x,q.y,q.z)?'bronze':'stone',tile:-1,lean:n.y<LEANS}),
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:['','Left arm at full reach: click '+Q[0]+' to let go','Right arm at full reach: click '+Q[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+Q[0]+' pickaxe back','<kbd>F</kbd> shoot · '+Q[1]+' pickaxe back'],
    part:()=>0,ledgeAt(p){if(!p.ground)return -1;let b=-1,d=5.5;level.LEDGES.forEach((q,i)=>{const e=hypot(p.x-q.x,p.z-q.z);if(abs(p.y-q.y)<.7&&e<d){b=i;d=e;}});return b;},
    demo:(scene,p,fight)=>{you=p;return bounceRoom(scene,p,fight,level);},
    get map(){return tex||(tex=stoneNoise(grain));},buildScene:(scene,shared,renderer)=>buildBounceScene(scene,shared,renderer,level)};
  // Where you are put: the first ledge, looking over the rib; the ledge on the rib; the one in the niche.
  const stand=(x,y,z0,yaw,pitch=0)=>{let z=z0,f=y;for(let k=0;k<24;k++){f=kit.floorAt(x,z,y+.5);if(abs(f-y)<.6&&!kit.insideBody(x,f,z,1.8,kit.R))break;z+=k%2?-.1*k:.1*k;}return {x,y:abs(f-y)<.6?f:y,z,yaw,pitch};},[a,b,c]=W.LEDGES,E=W.EYE;
  level.LEDGES.push(stand(E[0],a.y,E[2],-PI/2-.22,.12),stand(b.x-.3,b.y,2.2,-PI/2+.1,.1),stand(c.x-.4,c.y,1.9,-PI/2-.8,.4));
  level.start=level.LEDGES[0];level.KINDS.push(...level.LEDGES.map((q,i)=>i?'bulge':'ring'));for(const k of ['ring','side','front','rear','hole','belt'])level.SPOTS[k]=0;
  for(const q of carryCourse.WALK)if(q[0]==='down')q[2]=12;
  carryRules.WAYS.forward=[-1,0,0];carryRules.WAYS.back=[1,0,0];
  // How the shields have to look: each halves the way between where the light comes from and where it is to go.
  const R=bounceRules,out=(P,N,far)=>{const d0=q=>rock(q[0],q[1],q[2]);let k=-9;const at=k=>[P[0]+N[0]*k,P[1],P[2]+N[2]*k];k=9;while(k>-9&&d0(at(k))>.02)k-=max(.02,d0(at(k))*.6);return at(k+far);},mids=W.SHIELDS.map(q=>out(q.at,q.n,q.out)),pots=W.POTS.map(q=>{const o=out(q.at,q.n,q.out);return [o[0],o[1]-q.drop-.32*(q.size||1),o[2]];}),eye=[level.start.x,level.start.y+1.68,level.start.z],spot=k=>k==='eye'?eye:typeof k==='number'?mids[k]:pots[+k.slice(4)];
  level.shieldsList=W.SHIELDS.map((q,i)=>q.from===undefined?{...q}:{...q,...R.aim(mids[i],q.n,[q.n[2],0,-q.n[0]],spot(q.from),spot(q.to))});
  clayPots(level,W.POTS,{again:W.AGAIN,key:'KeyE'});return polishedIron(level,level.shieldsList);
}

// ---------- the play: the practice leg's (giant-room.js), on his walk from the beginning ----------
function bounceRoom(scene,p,fight,level){
  const room=giantRoom(scene,p,fight,level),C=room.course,i=C.LIST.findIndex(q=>q.parts[0].move==='walk'),part=C.LIST[i].parts[0],LINES={look:'Aim into a bright shield: the light shows where the bullet goes',shoot:'Hold <kbd>F</kbd>: the bullet bounces off polished iron',two:'The upper shield: from there it goes on to another one',rust:'Rusty iron: a bullet only rings off'};
  Object.assign(part,{say:LINES.look});C.to(i);delete level.auto;
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav){for(const q of [...nav.children])if(/Next thing|The one before|climbs by itself/.test(q.textContent))q.remove();nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> The pots hang there again</span>');}
  const done=[false,false];
  return Object.assign(Object.create(room),{key(code){if(code==='KeyQ')return 'eat';if(code==='Minus'){const r=room.key(code);C.to(i);return r;}return room.key(code);},
    update(dt){room.update(dt);const B=level.polished.play,P=level.pots.play;if(!B||!P)return;P.list.forEach((b,k)=>{if(!b.whole)done[k]=true;});const w=B.path,h=B.trace(...B.eye());let line=!done[0]?LINES.look:!done[1]?LINES.two:'';if(w&&w.end==='target')line=LINES.shoot;else if(h&&!h.legs[0].hit.bright)line=LINES.rust;if(!p.ground)line=line===LINES.shoot?line:'';if(level.hints[0]!==line)level.hints[0]=line;}});
}

// ---------- the picture ----------
function buildBounceScene(scene,shared,renderer,level){
  const {min,max,abs,hypot,round}=Math,W=bouncePlace,B=level.field.box,V=THREE.Vector3,at=(x,y,z)=>level.field.at(x,y,z);
  const sky=partSky(scene,shared,renderer,level,{sun:W.SUN,lamps:[[0,-900,0,1,0,0,0],[0,-900,0,1,0,0,0]],mid:[0,5,2],half:22,size:2048}),{U,glsl}=sky,looks=partLooks(U,glsl.replace('SUNLIGHT=vec3(4.9,2.55,1.08)','SUNLIGHT=vec3(3.3,1.80,.84)'));
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap,boom:{value:new THREE.Vector4()}}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.9,.4,.8]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;},forms=edgeRock.forms({seed:47});
  const open=(F,x,y,z,n)=>{let o=0;for(const [h,w] of [[.24,.30],[.68,.34],[1.65,.30],[3.6,.22]]){const d=F(x+n[0]*h,y+n[1]*h,z+n[2]*h);o+=w*max(0,1-max(0,d)/h);}return max(.12,1-o);};
  // (how: how far to a seam, which face, how open it lies, how far in the armour.)
  function rock(mesh,F,fine){const n=mesh.pos.length/3,N=new Float32Array(n*3),H=new Float32Array(n*4),e=.12;for(let i=0;i<n;i++){const x=mesh.pos[i*3],y=mesh.pos[i*3+1],z=mesh.pos[i*3+2];let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;N.set([a,b,c],i*3);const f=forms(x,y,z);H.set([f.edge,f.id*5.7%1/5.7,fine?open(level.stone,x,y,z,[a,b,c]):.9,max(0,min(1,.5+W.sunk(x,y)))],i*4);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('how',new THREE.BufferAttribute(H,4));g.setIndex(mesh.idx);return g;}
  put(rock(caveMesh(level.field,at),at,true),looks.stone);
  // It goes on to all sides, and bends away: a net over it, finer where the rib and the buttress rise.
  {const e=.3,x0=B.x0+e,x1=B.x1-e,y0=B.y0+e,y1=B.y1-e,row=(l,lo,hi)=>[...new Set(l.map(v=>+v.toFixed(2)))].filter(v=>v>=lo&&v<=hi).sort((a,b)=>a-b),xs=[],ys=[];for(let v=-66;v<=66;v+=2)xs.push(v);for(let v=-3;v<=2;v+=.35)xs.push(v);for(let v=3.5;v<=7.5;v+=.35)xs.push(v);for(let v=15.5;v<=20;v+=.5)xs.push(v);xs.push(x0,x1);for(let v=-120;v<=130;v+=2)ys.push(v);ys.push(y0,y1);
    const X=row(xs,-66,66),Y=row(ys,-120,130),pos=[],idx=[],away=(v,a,b)=>max(0,a-v,v-b),z=(x,y)=>{let q=9;for(let i=0;i<60;i++){const d=W.base(x,y,q);if(d<.01)break;q-=max(.01,d*.8);if(q<-3)break;}return q+forms(x,y,q).out*.88-.05-.006*away(x,x0-4,x1+4)**2-.0035*away(y,y0-20,y1+20)**2-.25*max(0,min(2,x-x0,x1-x,y-y0,y1-y));},Zs=new Map(),zz=(x,y)=>{const k=x+'|'+y;let v=Zs.get(k);if(v===undefined)Zs.set(k,v=z(x,y));return v;};
    for(const y of Y)for(const x of X)pos.push(x,y,zz(x,y));const w=X.length;for(let j=1;j<Y.length;j++)for(let i=1;i<w;i++){if(X[i]>x0+2.2&&X[i-1]<x1-2.2&&Y[j]>y0+2.2&&Y[j-1]<y1-2.2)continue;const a=(j-1)*w+i-1;idx.push(a,a+1,a+w+1,a,a+w+1,a+w);}put(rock({pos,idx},(x,y,q)=>W.base(x,y,q),false),looks.stone);}
  const out=level.outside={sky,U,dotAt:{value:.001},foot2:[0,0,0],stood:0};
  // ---------- what giant-room.js asks for ----------
  let then=performance.now(),other=0;const size=new THREE.Vector2();
  Object.assign(out,{step(dt,M){const x=-M.S.at[0];if(x>other+4)other=x+8;out.foot2[1]=0;out.foot2[2]=M.S.at[2]+x-other;/* (his other foot steps past this one: the gauge shows it) */return {};},lands(){},
    crumble(P,n,how={}){const f=level.fxHere;if(!f)return;const q={x:P[0],y:P[1],z:P[2]},o={x:0,z:1};if(how.kind==='dust'||how.kind==='leaf')f.dust(q,o,min(6,n),{size:.14*(how.size||1),life:1.6});else f.chips(q,o,min(8,n),{size:.05*(how.size||1),life:1.6,speed:how.v||.6});},
    view(camera,M){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;out.dotAt.value=2*Math.tan(camera.fov*Math.PI/360)/renderer.getDrawingBufferSize(size).y;sky.view(camera,dt,M);}});
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
}
if(typeof module!=='undefined')module.exports={bouncePlace,clayPots,bounceRoomLevel};
