'use strict';
// The tutorial's last part: a drill eats its way through the rock, east (+x) out of the hall, and the tunnel grows behind it.
// drillPlace: where it is, its shape for any place of the drill's tip (front), and what stands where; pure (Node-tested).
// The owner's drawing: wide at the safe room, narrow at the drill. (docs/concepts/ideas-2026-12-23/drill-tunnel.png)
const drillPlace=(()=>{
  const {min,max,abs,hypot,sin,cos}=Math,{smin,smax}=caveMath,noise=caveNoise(20261227);
  // Z: the middle of the tunnel, Y: its floor. SEAM: the plane (x) between the hall's grid and this one's; BOX: this grid.
  // PRE: where the tip stands at first (the rock is open so far), END: the last rock; behind it is the open.
  // STOPS: the tip's places where the drill stands still until its dynamo is started; the first is the start.
  // SPEED: m/s. BEHIND: the tunnel gets its full width this far behind the tip. LONG, WIDE, HIGH: the machine (m), its tip at front.
  // SHUT: once you follow, the way back falls in up to here (x).
  const Z=-133,Y=25,SEAM=15.5,BOX={x0:15,x1:77,y0:22.5,y1:33,z0:-140.5,z1:-125.5,cell:.25};
  const PRE=23,END=67,STOPS=[23,33.5,45,56.5],SPEED=.5,BEHIND=2.6,LONG=4.4,WIDE=2.3,HIGH=2.7,SHUT=17.5,BORE=1.9;
  const START={x:17.2,y:Y,z:Z,yaw:-Math.PI/2,pitch:0};
  // Broken through: the drill rolls on out to OUT (its tip), at ROLL m/s, onto a ledge in the open that ends at LEDGE (x).
  const OUT=73,ROLL=1.5,LEDGE=74.4,HOLE=62,FROM=70;
  const mix=(a,b,k)=>a+(b-a)*max(0,min(1,k));
  // Half the width and the height of the tunnel at x.
  const half=x=>mix(4.4,2.15,(x-14)/(END-14)),roof=x=>mix(5.4,3.6,(x-14)/(END-14));
  // The hole to the open at the end: metres to its rim, wider and higher outward.
  function hole(x,y,z){
    const k=max(0,min(1,(x-64.6)/8.4)),s=k*k*(3-2*k),w=mix(1.9,6.9,s),h=mix(3.1,7.5,s),u=(z-Z)/w,v=max(0,y-Y-h*.3)/(h*.7);
    return min((1-hypot(u,v))*min(w,h*.7)*.8,(x-64.6)*.8)+noise(x*.37+4,y*.37,z*.37)*.5+noise(x*.95,y*.95+3,z*.95)*.17;
  }
  // The rock in pieces, each worked out only once by drillRock (tutorial-drill.js): the wide tunnel; how uneven its end is, how far
  // from the drill's axis, how far the fallen rock reaches (y,z); the grain of the drill's hole; the floor.
  function wide(x,y,z){
    const w=half(x),h=roof(x),k=h*.36,u=(z-Z)/w,v=max(0,y-Y-k)/(h-k),n=noise(x*.33,y*.33,z*.33)*.42+noise(x*.9+7,y*.9,z*.9)*.12;
    return (1-hypot(u,v))*min(w,h-k)*.98*.84+n;
  }
  const cut=(y,z)=>.5*noise(3,y*.6,z*.6),axis=(y,z)=>hypot(y-Y-1.55,z-Z),fall=(y,z)=>1.1*noise(5,y*.55,z*.55)+(y-Y)*.35;
  const grain=(x,y,z)=>.05*noise(x*1.7,y*1.7,z*1.7),ground=(x,y,z)=>(y-Y-.07*noise(x*.6,3,z*.6))*.95;
  // The ledge's floor, with a low brink of broken rock.
  const brink=(x,y,z)=>max(ground(x,y,z)-(.7+.33*noise(9,2,z*.8))*max(0,1-abs(x-LEDGE+.6)/.9),(x-LEDGE-.4*noise(2,y*.7,z*.7))*.8);
  // All of it at x: w, c, r, g, f, s: the pieces; o: the hole at the end, once it is there (else -9).
  function join(x,front,shut,w,c,r,g,f,s,o){
    const e=x-front+1.1;let a=smax(min(w,(front-BEHIND-x)*.8+c),(BORE-(e>0?hypot(r,e*1.25):r))*.8+g,.35);
    if(o>-9)a=smax(a,o,.35);
    a=smin(a*.86,f,.35);
    return shut?min(a,(x-SHUT-s)*.85):a;
  }
  // Metres to the rock at (x,y,z) with the drill's tip at front: positive in the open, negative in rock, never more than the
  // true distance. shut: the way back has fallen in; out: the last rock has fallen out.
  const open=(x,y,z,front,shut=false,out=false)=>join(x,front,shut,wide(x,y,z),cut(y,z),axis(y,z),grain(x,y,z),
    out&&x>FROM?brink(x,y,z):ground(x,y,z),shut?fall(y,z):0,out&&x>HOLE?max(-8.9,hole(x,y,z)):-9);
  // Metres to the machine, taken as a box with a pointed end. It is solid.
  function machine(x,y,z,front){
    const a=max(front-LONG-x,x-front+.5),b=max(abs(z-Z)-WIDE/2,y-Y-HIGH),o=hypot(max(a,0),max(b,0));return o>0?o:max(a,b);
  }
  // Where its dynamo is: at its back, at the height of the chest. REACH: from this near E takes hold of it (m).
  const REACH=2.1,dynamo=front=>({x:front-LONG,y:Y+1.25,z:Z});
  return {Z,Y,SEAM,BOX,PRE,END,OUT,ROLL,LEDGE,STOPS,SPEED,BEHIND,LONG,WIDE,HIGH,SHUT,BORE,START,REACH,half,roof,HOLE,FROM,wide,cut,axis,fall,grain,ground,hole,brink,join,open,machine,dynamo};
})();
