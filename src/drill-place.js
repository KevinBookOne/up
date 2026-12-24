'use strict';
// The tutorial's last part: out of the hall (east, +x) you come onto the lip of a hollow in the wall of a tall shaft, dark above and
// below; a bridge goes over it, a little downhill, to a tunnel; at its end a drill eats its way on through the rock, and the tunnel
// grows behind it.
// drillPlace: where it all is, its shape for any place of the drill's tip (front), and what stands where; pure (Node-tested).
// The owner's drawings: docs/concepts/ideas-2026-12-24/bridge-shaft.png; ideas-2026-12-23/drill-tunnel.png (wide here, narrow at the drill).
const drillPlace=(()=>{
  const {min,max,abs,hypot,sqrt}=Math,{smin,smax}=caveMath,noise=caveNoise(20261227);
  // Z: the middle of it all, Y: the tunnel's floor. SEAM: the plane (x) between the hall's grid and the shaft's, JOIN: between the
  // shaft's and the tunnel's; BOX: the tunnel's grid, SHAFT.box: the shaft's.
  // PRE: where the tip stands at first (the rock is open so far), END: the last rock; behind it is the open.
  // STOPS: the tip's places where the drill stands still until its dynamo is started; the first is the start.
  // SPEED: m/s. BEHIND: the tunnel gets its full width this far behind the tip. LONG, WIDE, HIGH: the machine (m), its tip at front.
  // SHUT: once you are across, the way back falls in up to here (x): the hall's mouth; the lip and the bridge stay.
  const Z=-133,Y=24.2,SEAM=15.5,JOIN=32.5,BOX={x0:32,x1:91,y0:21.75,y1:32.25,z0:-140.5,z1:-125.5,cell:.25};
  const PRE=37,END=81,STOPS=[37,47.5,59,70.5],SPEED=.5,BEHIND=2.6,LONG=4.4,WIDE=2.3,HIGH=2.7,SHUT=15.7,BORE=1.9;
  // SHAFT: from the entry's wall to the tunnel's at the bridge's height (x), half as long as w to either side of Z, and as far up and
  // down as there is any. ENTRY: the lip you come out on: its height, its brim (x), half its width there, how high the hollow is.
  // BRIDGE: from A, on the lip, to B, on the tunnel's floor: so wide (W), its middle SAG lower. ACROSS: past here (x) you are over it.
  // FALLEN: who is lower than this in the shaft does not come back.
  const SHAFT={x0:17.5,x1:29.5,w:9,y0:3,y1:42,box:{x0:15,x1:33,y0:3,y1:42,z0:-143.5,z1:-122.5,cell:.25}};
  const ENTRY={x:17.5,y:25,w:3.3,h:4.5},BRIDGE={A:[17.3,25,Z],B:[30,24.2,Z],W:1.7,SAG:.35},ACROSS=30.6,FALLEN=19;
  const START={x:16.7,y:ENTRY.y,z:Z,yaw:-Math.PI/2,pitch:-.06};
  // Broken through: the drill rolls on out to OUT (its tip), at ROLL m/s, onto a ledge in the open that ends at LEDGE (x).
  const OUT=87,ROLL=1.5,LEDGE=88.4,HOLE=76,FROM=84;
  const mix=(a,b,k)=>a+(b-a)*max(0,min(1,k)),soft=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
  // The bridge's height at x while it is whole.
  const bridgeAt=x=>{const {A,B,SAG}=BRIDGE,t=max(0,min(1,(x-A[0])/(B[0]-A[0])));return A[1]+(B[1]-A[1])*t-SAG*4*t*(1-t);};
  // How much of its light the shaft has at a height: 1 round the bridge, 0 far up and far down: who comes from there comes out of the dark.
  const light=y=>soft(6,19,y)*(1-soft(32,41,y));
  const fallen=p=>p.y<FALLEN&&p.x<JOIN;

  // ---------- the shaft ----------
  // Its two walls (x) by height, as drawn: under the lips they draw back to the left, the brow over the tunnel stands out.
  const keyed=list=>y=>{let i=0;while(i<list.length-2&&y>list[i+1][0])i++;const [a,p]=list[i],[b,q]=list[i+1];return p+(q-p)*soft(a,b,y);};
  const west=keyed([[3,16.4],[13,16.7],[23.5,17.5],[31,17.5],[42,18.3]]),east=keyed([[3,26.8],[13,27.1],[24.4,29.5],[27.5,29.5],[31.5,28.6],[42,30.6]]);
  // How uneven the hollow's end is once it has fallen in: heaped up at the foot, a vault above.
  const fall=(y,z)=>.15+.3*noise(5,y*.7,z*.7)+.15*noise(8,y*1.7,z*1.7)+.45*max(0,ENTRY.y+1.4-y)+.3*max(0,y-ENTRY.y-2.4);
  // The way out of the hall, that opens into the hollow.
  function entry(x,y,z){
    const s=soft(14.2,17.2,x),w=mix(2.1,ENTRY.w,s),h=mix(3.4,ENTRY.h,s),k=h*.38,u=(z-Z)/w,v=max(0,y-ENTRY.y-k)/(h-k);
    const a=(1-hypot(u,v))*min(w,h-k)*.82+.22*noise(x*.6,y*.6,z*.6)+.07*noise(x*1.6+3,y*1.6,z*1.6);
    return min(smin(a,(y-ENTRY.y-.05*noise(x*.9,5,z*.9))*.95,.3),(20.5-x)*.8);
  }
  // Metres to its rock, the hollow with it, positive in the open; back: closed up to here (x), when the part is played alone.
  function shaft(x,y,z,shut=false,back=-Infinity){
    const a0=west(y),a1=east(y),w=(a1-a0)/2,u=(x-(a0+a1)/2)/w,v=(z-Z)/SHAFT.w,r=sqrt(sqrt(u*u*u*u+v*v*v*v));
    let a=(1-r)*w;const near=1-abs(a)/2.8;
    // (Big slow bumps, small ones on them; calm where the bridge hangs.)
    if(near>0){const c=1-.8*(1-soft(1.4,3.6,hypot(z-Z,(y-24.6)*.8)));a+=min(1,near*1.6)*c*(.8*noise(x*.2,y*.17,z*.2)+.3*noise(x*.55+5,y*.45,z*.55)+.09*noise(x*1.4,y*1.3,z*1.4));}
    if(x<21&&y>ENTRY.y-2&&y<ENTRY.y+8){
      let e=entry(x,y,z);if(shut)e=min(e,(x-SHUT-fall(y,z))*.85);if(back>-99)e=min(e,(x-back-.15*noise(4,y*.9,z*.9))*.9);
      a=smax(a,e,.35+.75*soft(ENTRY.y+.6,ENTRY.y+2.4,y));
    }
    return a*.88;
  }

  // ---------- the tunnel ----------
  // (It was made 14 m farther west and .8 m higher: its bumps came along, so that it is as narrow as it was.)
  const bumps=(f,x,y,z,a=0,b=0)=>noise((x-14)*f+a,(y+.8)*f+b,z*f);
  // Half its width and its height at x; it opens out to the shaft.
  const flare=x=>1-soft(28.5,34,x),half=x=>mix(4.4,2.15,(x-28)/(END-28))+.8*flare(x),roof=x=>mix(5.4,3.6,(x-28)/(END-28))+.7*flare(x);
  // The hole to the open at the end: metres to its rim, wider and higher outward.
  function hole(x,y,z){
    const k=max(0,min(1,(x-78.6)/8.4)),s=k*k*(3-2*k),w=mix(1.9,6.9,s),h=mix(3.1,7.5,s),u=(z-Z)/w,v=max(0,y-Y-h*.3)/(h*.7);
    return min((1-hypot(u,v))*min(w,h*.7)*.8,(x-78.6)*.8)+bumps(.37,x,y,z,4)*.5+bumps(.95,x,y,z,0,3)*.17;
  }
  // The rock in pieces, each worked out only once by drillRock (tutorial-drill.js): the wide tunnel; how uneven its end is, how far
  // from the drill's axis; the grain of the drill's hole; the floor.
  function wide(x,y,z){
    const w=half(x),h=roof(x),k=h*.36,u=(z-Z)/w,v=max(0,y-Y-k)/(h-k),n=bumps(.33,x,y,z)*.42+bumps(.9,x,y,z,7)*.12;
    return (1-hypot(u,v))*min(w,h-k)*.98*.84+n;
  }
  const cut=(y,z)=>.5*noise(3,(y+.8)*.6,z*.6),axis=(y,z)=>hypot(y-Y-1.55,z-Z);
  const grain=(x,y,z)=>.05*bumps(1.7,x,y,z),ground=(x,y,z)=>(y-Y-.07*noise((x-14)*.6,3,z*.6))*.95;
  // The ledge's floor, with a low brink of broken rock.
  const brink=(x,y,z)=>max(ground(x,y,z)-(.7+.33*noise(9,2,z*.8))*max(0,1-abs(x-LEDGE+.6)/.9),(x-LEDGE-.4*noise(2,(y+.8)*.7,z*.7))*.8);
  // All of it at x: w, c, r, g, f: the pieces; o: the hole at the end, once it is there (else -9).
  function join(x,front,w,c,r,g,f,o){
    const e=x-front+1.1;let a=smax(min(w,(front-BEHIND-x)*.8+c),(BORE-(e>0?hypot(r,e*1.25):r))*.8+g,.35);
    if(o>-9)a=smax(a,o,.35);
    return smin(a*.86,f,.35);
  }
  // How far the edge between shaft and tunnel is rounded (m): a round brow, a round lip, but a brim where the bridge lies on it.
  const round=(y,z)=>mix(.45,2,max(soft(Y+.6,Y+2.6,y),soft(1.4,3.6,abs(z-Z))));
  // Metres to the rock at (x,y,z) with the drill's tip at front: positive in the open, negative in rock, never more than the
  // true distance. shut: the way back has fallen in; out: the last rock has fallen out. Shaft and tunnel together.
  function open(x,y,z,front,shut=false,out=false,back=-Infinity){
    if(x<24)return shaft(x,y,z,shut,back);
    const a=y<BOX.y0-3||y>BOX.y1+3?-3:join(x,front,wide(x,y,z),cut(y,z),axis(y,z),grain(x,y,z),out&&x>FROM?brink(x,y,z):ground(x,y,z),out&&x>HOLE?max(-8.9,hole(x,y,z)):-9);
    return x<JOIN?smax(a,shaft(x,y,z),round(y,z)):a;
  }
  // Metres to the machine, taken as a box with a pointed end. It is solid.
  function machine(x,y,z,front){
    const a=max(front-LONG-x,x-front+.5),b=max(abs(z-Z)-WIDE/2,y-Y-HIGH),o=hypot(max(a,0),max(b,0));return o>0?o:max(a,b);
  }
  // Where its dynamo is: at its back, at the height of the chest. REACH: from this near E takes hold of it (m).
  const REACH=2.1,dynamo=front=>({x:front-LONG,y:Y+1.25,z:Z});
  return {Z,Y,SEAM,JOIN,BOX,PRE,END,OUT,ROLL,LEDGE,STOPS,SPEED,BEHIND,LONG,WIDE,HIGH,SHUT,BORE,START,REACH,HOLE,FROM,SHAFT,ENTRY,BRIDGE,ACROSS,FALLEN,
    half,roof,wide,cut,axis,fall,grain,ground,hole,brink,join,round,west,east,entry,shaft,bridgeAt,light,fallen,open,machine,dynamo};
})();
