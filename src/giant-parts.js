'use strict';
// MANY MACHINES IN ONE PLACE (outside on him: kit-on-him.js): the kit for his parts (parts/kit-shape.js, kit-play.js) knows one mechanism in one room. giantParts(list) makes ONE such room of many machines, each turned and set down where it stands. Pure (Node-tested: tests/giant-pistons-tests.js).
// list: [{id, room: the machine: bodies, start(M), step(M, dt, you), and if it has them fling, share, back, line, at: [x, y, z]: where its own 0, 0, 0 stands, turn: so far round the upright (rad, as three.js turns), hangs: all of it hangs in chains and swings along with him: a firm hold in it is not pulled at} ..].
// Each machine keeps its own metres (x right, y up, z out) and an M of its own: what it says, pushes, knocks, throws is told on in the metres of the place. Its bodies and ropes get its id before their name: 'chain/bucket3'.
// -> a room for partShape and partPlay: {bodies, start, step, fling, share, back, line, machines: [{id, room, M, out(v): its metres to the place's, in(v), way(v), own(v): the same for a direction} ..], of(body): whose that is, walk2: his other foot's moves (carryMotion), if the level gives them}.
function giantParts(list){
  const {sin,cos}=Math,no=()=>{},B={};
  const all=list.map(q=>{
    const a=q.turn||0,c=cos(a),s=sin(a),[X,Y,Z]=q.at||[0,0,0],h=[0,sin(a/2),0,cos(a/2)],pre=q.id+'/',m={id:q.id,room:q.room,pre,c,s,h,at:[X,Y,Z],
      way:([x,y,z])=>[c*x+s*z,y,c*z-s*x],own:([x,y,z])=>[c*x-s*z,y,s*x+c*z],out:([x,y,z])=>[X+c*x+s*z,Y+y,Z+c*z-s*x],in:([x,y,z])=>{x-=X;z-=Z;return [c*x-s*z,y-Y,s*x+c*z];},
      M:{t:0,b:{},rope:{},run:{},any:{},push:null,walk:null,walk2:null,say:no,loose:no,knock:no,slack:no,toss:no,shake:no,press:no,dust:no,home:no}};
    // (Its forms stay as they are; only a rope is called by its new name.)
    m.bodies=q.room.bodies.map(b=>({...b,...(q.hangs?{drag:false}:{}),id:pre+b.id,forms:b.forms.map(f=>f.rope?{...f,rope:pre+f.rope}:f)}));
    // A bite of his as the machine knows it.
    m.bite=o=>{const [x,y,z]=m.in([o.x,o.y,o.z]);return {...o,body:o.body.slice(pre.length),x,y,z};};m.mine=id=>typeof id==='string'&&id.startsWith(pre);
    // which: a body's name, or a rule over bites: in the place's words.
    m.those=w=>typeof w==='function'?o=>m.mine(o.body)&&w(m.bite(o)):pre+w;return m;
  });
  for(const m of all)for(const b of m.bodies){if(B[b.id])throw new Error('two machines are called '+m.id);B[b.id]=m;}
  // Where a machine has put its bodies and ropes: over into the place. (jump: told once, then it is used up: kit-shape.js, read.)
  function lay(m,M){
    const h=m.h,I=m.M;
    for(const b of m.room.bodies){
      const q=I.b[b.id];if(!q)continue;const o=M.b[m.pre+b.id]||(M.b[m.pre+b.id]={});let u=q.q;if(!u){const [x,y,z]=q.turn||[1,0,0],l=Math.hypot(x,y,z)||1,a=(q.a||0)/2,k=sin(a)/l;u=[x*k,y*k,z*k,cos(a)];}
      const x=q.x||0,z=q.z||0;o.x=m.at[0]+m.c*x+m.s*z;o.y=m.at[1]+(q.y||0);o.z=m.at[2]+m.c*z-m.s*x;
      // (Its own turn first, then that of the whole machine.)
      o.q=[h[3]*u[0]+h[1]*u[2],h[3]*u[1]+h[1]*u[3],h[3]*u[2]-h[1]*u[0],h[3]*u[3]-h[1]*u[1]];o.gone=!!q.gone;if(q.jump){o.jump=true;q.jump=false;}
    }
    for(const n in I.rope){const l=I.rope[n],o=M.rope[m.pre+n]||(M.rope[m.pre+n]=[]);o.length=l.length;for(let i=0;i<l.length;i++){const p=l[i],r=o[i]||(o[i]=[0,0,0]);r[0]=m.at[0]+m.c*p[0]+m.s*p[2];r[1]=m.at[1]+p[1];r[2]=m.at[2]+m.c*p[2]-m.s*p[0];}if(I.run[n])M.run[m.pre+n]=I.run[n];}
  }
  // What a machine can do to him and to the ears, in the place's metres.
  function tie(m,M){
    const I=m.M,at=h=>Array.isArray(h)?m.out(h):typeof h==='string'?m.pre+h:h&&h.at?{...h,at:at(h.at)}:h;
    I.say=(n,v,h)=>M.say(n,v,at(h));for(const k of ['loose','knock','slack'])I[k]=w=>M[k](m.those(w));
    I.toss=(v,id,s)=>M.toss(m.way(v),m.pre+id,s);I.shake=(k,of=null)=>M.shake(k,of&&of.map(id=>m.pre+id));I.dust=(p,n)=>M.dust(m.out(p),n);I.press=v=>{if(M.press)M.press(v);};I.home=()=>M.home();
    I.world=(id,p)=>m.in(M.world(m.pre+id,p));I.own=(id,p)=>M.own(m.pre+id,m.out(p));
  }
  const Y={on:[],stands:'',load:{},hit:{},used:no};
  // What he does to it, as it knows it.
  function told(m,you){
    const [x,y,z]=m.in([you.x,you.y,you.z]),[vx,vy,vz]=m.own([you.vx||0,you.vy||0,you.vz||0]),n=m.pre.length;Object.assign(Y,{x,y,z,vx,vy,vz,weight:you.weight,ground:you.ground,hangs:you.hangs,stands:m.mine(you.stands)?you.stands.slice(n):''});
    Y.on=you.on.length?you.on.filter(o=>m.mine(o.body)).map(m.bite):[];Y.load={};for(const k in you.load)if(m.mine(k))Y.load[k.slice(n)]=you.load[k];Y.hit={};for(const k in you.hit)if(m.mine(k))Y.hit[k.slice(n)]=m.own(you.hit[k]);return Y;
  }
  const room={
    bodies:all.flatMap(m=>m.bodies),machines:all,of:id=>B[id]||null,by:Object.fromEntries(all.map(m=>[m.id,m])),walk2:null,
    start(M){for(const m of all){const I=m.M;Object.assign(I,{t:0,b:{},rope:{},run:{},any:{},push:null,walk:M.walk,walk2:room.walk2});tie(m,M);if(m.room.start)m.room.start(I);lay(m,M);}},
    step(M,dt,you){
      let push=null;for(const m of all){const I=m.M;I.t+=dt;I.walk=M.walk;I.walk2=room.walk2;if(m.room.step)m.room.step(I,dt,told(m,you));lay(m,M);if(I.push){const v=m.way(I.push);push=push?push.map((a,i)=>a+v[i]):v;}}
      M.push=push;
    },
    // Off one of them: with what speed; null: with its own.
    fling(M,q){const m=B[q.body];if(!m||!m.room.fling)return null;const [x,y,z]=m.in([q.x,q.y,q.z]),r=m.room.fling(m.M,{...q,body:q.body.slice(m.pre.length),x,y,z,v:m.own(q.v)});if(!r)return null;return Array.isArray(r)?m.way(r):{...r,v:r.v&&m.way(r.v)};},
    share(M,o){const m=B[o.body];return m&&m.room.share?m.room.share(m.M,m.bite(o)):-1;},
    // He begins again at a camp: machines that he drives himself stand at their beginning again.
    back(M,i){for(const m of all)if(m.room.back){m.room.back(m.M,0);lay(m,M);}},
    line(M,you){for(const m of all)if(m.room.line){const l=m.room.line(m.M,you);if(l)return l;}return '';},
  };
  return room;
}
if(typeof module!=='undefined')module.exports={giantParts};
