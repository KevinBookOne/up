'use strict';
// THE WIND RING: air that turns over a low round stone; you go into it, it winds up and throws you, you fly a long way through the air, a second ring catches you and sets you on your feet.
// ringRules: the way through its points, how fast, where you are at each moment, how you bank, what you look at (pure, Node-tested). In play: ring-play.js, how it looks: ring-art.js, its sounds: ring-sound.js, a room to try it: ring-room.js.
// All places are told in the frame you are in NOW (metres), again at each step: so a ring may hang on something that walks (the giant): you fly in his frame, and nothing of it is remembered in metres.
const ringRules=(()=>{
  const {min,max,abs,hypot,exp,sin,cos,atan2,tanh,sqrt,ceil,PI}=Math;
  // WIDE: from the ring's middle to its air (m); HIGH: its middle over the top of its stone, HOLD: your feet under its middle while it has you. NEAR: so close to its middle (level, m) it takes you, TALL: your middle so far over or under its own.
  const WIDE=2,HIGH=2.3,HOLD=1.5,NEAR=1.45,TALL=2.1;
  // DRAW: s it draws you to its middle, WIND: s it winds up, before it throws. CATCH: s the second one holds you, SET: s it lets you down.
  const DRAW=.5,WIND=1.2,CATCH=.2,SET=.75;
  // GO: s of the throw, MORE: so much faster than the rest of the way at first, FADE: until that is gone (s). STOP: s in which it slows down at the end.
  const GO=.5,MORE=.45,FADE=2.4,STOP=2.9;
  // SHIFT: how far W A S D take you off the way (m), QUICK: how soon (1/s), BODY: rock stays so far off you (m).
  const SHIFT=3.4,QUICK=4.2,BODY=1.5;
  // ROLL: the most the horizon tips (rad), PULL: how soon it comes to that. FOV: so much wider the view gets (degrees) at FAST m/s and more.
  const ROLL=.25,PULL=34,FOV=13,FAST=80;
  // HANDS: s your own look stays yours, then the view turns by itself again: MILD: until it does fully (s), TURN: how soon it is there (1/s), MOST: never faster (rad/s) than what it looks at goes round you, and this.
  const HANDS=1.3,MILD=1.4,TURN=2,MOST=1.15;
  const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},turn=a=>a-2*PI*Math.round(a/(2*PI));
  // 0 to 1 without a jolt at either end (its slope and its bend begin and end at nothing), and how much of it has gone by at x (1: half).
  const soft=x=>x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10),gone=x=>x<=0?0:x>=1?x-.5:x*x*x*x*(2.5+x*(x-3));

  // ---------- how fast ----------
  // t s after the throw, of T: how fast, and how far it has come, both as parts of the pace in the middle of the way.
  const pace=(t,T)=>(1+MORE)*soft(t/GO)-MORE*soft((t-GO)/FADE)-soft((t-T+STOP)/STOP);
  const come=(t,T)=>{t=cl(t,0,T);return (1+MORE)*GO*gone(t/GO)-MORE*FADE*gone((t-GO)/FADE)-STOP*gone((t-T+STOP)/STOP);};
  // How long a way of L metres takes with v m/s in its middle; never less than the start and the end need.
  const LEAST=GO+STOP+1,lasts=(L,v)=>max(LEAST,L/v+(GO+STOP-MORE*(GO+FADE))/2);

  // ---------- the way ----------
  // Through all points P [[x, y, z] ..], bent as little as can be: its slope and its bend never jump. out, into: which way it goes at its first and its last point (unit).
  // Made once, as it begins (its knots and its measure: those points); set(P, out, into): the points as they are now; at(s, o). {n, L: its length (m), set, at}.
  function way(P,out,into){
    const n=P.length,h=[];for(let i=1;i<n;i++)h.push(max(.5,hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2])));
    const U=[0];for(const v of h)U.push(U[U.length-1]+v);const E=U[n-1];
    // Its bends at the points (a row of equations, each with its two neighbours; what does not depend on the points is worked out here).
    const low=new Float64Array(n),mid=new Float64Array(n),B=new Float64Array(3*n);for(let i=0;i<n;i++){const a=i?h[i-1]:0,b=i<n-1?h[i]:0,d=2*(a+b)-(i?a*low[i-1]:0);mid[i]=1/d;low[i]=b/d;}
    function set(p,out,into){
      P=p;
      for(let k=0;k<3;k++){
        for(let i=0;i<n;i++){const a=i?(P[i][k]-P[i-1][k])/h[i-1]:out[k],b=i<n-1?(P[i+1][k]-P[i][k])/h[i]:into[k];B[i*3+k]=(6*(b-a)-(i?h[i-1]*B[i*3-3+k]:0))*mid[i];}
        for(let i=n-2;i>=0;i--)B[i*3+k]-=low[i]*B[i*3+3+k];
      }
    }
    // At u of its own measure: at: the place, to: the slope, bend: the slope's slope.
    function spot(u,o){
      let i=0;while(i<n-2&&u>U[i+1])i++;const w=h[i],b=(u-U[i])/w,a=1-b;
      for(let k=0;k<3;k++){const p=P[i][k],q=P[i+1][k],m=B[i*3+k],r=B[i*3+3+k];o.at[k]=a*p+b*q+((a*a*a-a)*m+(b*b*b-b)*r)*w*w/6;o.to[k]=(q-p)/w+((1-3*a*a)*m+(3*b*b-1)*r)*w/6;o.bend[k]=a*m+b*r;}
      return o;
    }
    set(P,out,into);
    // So many metres along it -> its own measure, both ways smooth.
    const N=max(200,ceil(E/2)),S=new Float64Array(N+1),q={at:[0,0,0],to:[0,0,0],bend:[0,0,0]},fast=u=>hypot(...spot(u,q).to),G=[.5-sqrt(.15),.5,.5+sqrt(.15)];
    for(let i=0;i<N;i++){const a=E*i/N,w=E/N;S[i+1]=S[i]+w*(5*fast(a+w*G[0])+8*fast(a+w*G[1])+5*fast(a+w*G[2]))/18;}
    const L=S[N],D=Float64Array.from({length:N+1},(_,i)=>1/max(.05,fast(E*i/N)));let last=0;
    function along(s){
      s=cl(s,0,L);let i=last;if(S[i]>s||i>=N)i=0;while(i<N-1&&S[i+1]<s)i++;last=i;
      const w=S[i+1]-S[i],x=(s-S[i])/w,x2=x*x,x3=x2*x;return E/N*(i+3*x2-2*x3)+w*((x3-2*x2+x)*D[i]+(x3-x2)*D[i+1]);
    }
    // s metres along it: o: {at, to: which way (unit), bend: how it bends there (1/m)}.
    function at(s,o={at:[0,0,0],to:[0,0,1],bend:[0,0,0]}){
      spot(along(s),o);const l=hypot(...o.to)||1e-9,d=(o.to[0]*o.bend[0]+o.to[1]*o.bend[1]+o.to[2]*o.bend[2])/l;
      for(let k=0;k<3;k++){o.to[k]/=l;o.bend[k]=(o.bend[k]-o.to[k]*d)/(l*l);}return o;
    }
    return {n,L,set,at};
  }
  // A flight: the way, and T s for it.
  function flight(P,out,into,T){
    const w=way(P,out,into),all=come(T,T),V=w.L/all;
    return {T,L:w.L,V,way:w,far:t=>w.L*come(t,T)/all,fast:t=>V*max(0,pace(cl(t,0,T),T)),at:(t,o)=>w.at(w.L*come(t,T)/all,o)};
  }

  // ---------- how it feels ----------
  // How far the horizon tips, going v m/s that way with that bend: to the left, turning left.
  const bank=(to,bend,v)=>{const l=hypot(to[0],to[2])||1e-9,left=(to[2]*bend[0]-to[0]*bend[2])/l;return ROLL*tanh(left*v*v/PULL);};
  // How strongly the keys take you off the way: not in either ring.
  const free=(t,T)=>ease(.5,1.7,t)*(1-ease(T-2.6,T-.9,t));
  // Its two sides: across the way (to its right), and over it. Straight up there is no right: nothing.
  function sides(to,o={x:[0,0,0],y:[0,1,0]}){const h=hypot(to[0],to[2]),k=min(1,h/.3)/(h||1e-9);o.x[0]=-to[2]*k;o.x[1]=0;o.x[2]=to[0]*k;o.y[0]=-to[1]*to[0]*k;o.y[1]=h*min(1,h/.3);o.y[2]=-to[1]*to[2]*k;return o;}
  // A way told in the new frame, told in the old one (m: old -> new, 16 numbers).
  const back=(m,v)=>[0,1,2].map(i=>m[i*4]*v[0]+m[i*4+1]*v[1]+m[i*4+2]*v[2]);/* CLEAR */
  // One step of how far off you are, towards (x, y) of -1..1, no farther than `room` metres. s: {x, y, u, v}.
  function drift(s,x,y,room,dt){
    const l=max(1,hypot(x,y)),r=min(SHIFT,max(0,room)),k=exp(-QUICK*dt);
    for(const [p,v,to] of [['x','u',x/l*r],['y','v',y/l*r]]){const d=s[p]-to,c=s[v]+QUICK*d;s[p]=to+(d+c*dt)*k;s[v]=(s[v]-QUICK*c*dt)*k;}
    // (Rock comes nearer than you give way: at once.)
    const q=hypot(s.x,s.y),m=max(0,room);if(q>m){s.x*=m/q;s.y*=m/q;}return s;
  }
  // The view turns by itself. s: {idle: s since you last moved it, k: how much of the turning is there, a, b: how fast it turns}; v: {yaw, pitch}; to: [yaw, pitch] it should have, and how fast those go; quick: so many times sooner. Changes v.
  function look(s,v,to,go,dt,quick=1){
    s.idle+=dt;s.k=s.idle<HANDS?s.k*exp(-dt*14):ease(0,1,min(1,(s.idle-HANDS)/MILD));
    const f=(e,g)=>s.k*(cl(g,-MOST*1.5,MOST*1.5)+cl(TURN*quick*e,-MOST*quick,MOST*quick)),z=1-exp(-dt*(s.idle<HANDS?14:5));
    s.a+=(f(turn(to[0]-v.yaw),go[0])-s.a)*z;s.b+=(f(to[1]-v.pitch,go[1])-s.b)*z;v.yaw+=s.a*dt;v.pitch=cl(v.pitch+s.b*dt,-1.5,1.5);
  }
  const facing=(x,y,z)=>[atan2(-x,-z),atan2(y,hypot(x,z))];
  // What you look at t s after the throw: ahead (unit), see: what there is to see (unit, or null) and how much of it, w (0..1); then the ring that catches you (unit), at last [yaw, pitch] as you shall stand there. -> [yaw, pitch]
  // It goes over from one to the other round the level, never over your head; m: [0, 0, 0]: which way round it has begun (kept here, so that it does not turn back halfway), keep: false: only asked.
  function heed(t,T,ahead,see,w,ring,stand,m=[0,0,0],keep=true){
    let [y,p]=facing(...ahead);const over=(i,[a,b],k)=>{let d=turn(a-y);if(k>0&&k<1)d=m[i]+turn(d-m[i]);if(keep)m[i]=d;y+=d*k;p+=(b-p)*k;};
    over(0,see?facing(...see):[y,p],see?w:0);over(1,facing(...ring),ease(T-4.4,T-2.4,t));over(2,stand,ease(T-1.5,T+.1,t));return [y,p];
  }
  // How wide the view is at v m/s, more just after the throw (t s).
  const wide=(v,t)=>FOV*ease(4,FAST,v)+4*soft(t/.25)*exp(-max(0,t-.25)*2.4);
  // Whether the ring with its middle at m takes a body whose feet are at p. moving out of it never counts.
  const takes=(m,p)=>hypot(p.x-m[0],p.z-m[2])<NEAR&&abs(p.y+.9-m[1])<TALL;
  // How it turns while it winds up, t s after it took you: rad/s; and how far its air is drawn out before you (0..1).
  const REST=1.15,spin=t=>REST+13*soft(cl((t-DRAW*.4)/(DRAW*.6+WIND)))**1.5,drawn=t=>soft(cl((t-DRAW*.5)/(DRAW*.5+WIND)));
  return {WIDE,HIGH,HOLD,NEAR,TALL,DRAW,WIND,CATCH,SET,GO,MORE,FADE,STOP,SHIFT,QUICK,BODY,ROLL,FOV,FAST,HANDS,MILD,TURN,MOST,REST,LEAST,cl,ease,turn,soft,pace,come,lasts,way,flight,bank,free,sides,back,drift,look,facing,wide,takes,heed,spin,drawn};
})();
