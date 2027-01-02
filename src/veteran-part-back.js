'use strict';
// HIS BACK: THE BURNING WOUND, as numbers (?level=veteran&part=back): his bones lie bare there: the spine on the left, ribs across, between them a hollow that still burns. What the numbers mean: veteran-rock.js. All is told from the first camp: x: metres to the right, y: metres up from its floor.
var veteranPart=typeof veteranPart!=='undefined'?veteranPart:{};
veteranPart.back=(()=>{
  const X=-42,Y=695,B=typeof veteranPartBase!=='undefined'&&veteranPartBase.back||{};
  // THE EDGE: torn; on the left two long tears where the plates were hooked over the spine, on the right one beside the lift.
  const outline=[[-15,-8],[-16.5,-13],[-10,-12],[-7,-16.5],[0,-14.5],[4.5,-17],[8.5,-12.5],[15,-14],[16,-7.5],[20.5,-4.5],[18.5,1],[21.5,5.5],[20.8,11],[25.2,14.5],[24,20],[28.5,24.5],[27.2,30.5],[31.8,34.5],[29.6,39.5],[33.5,44],[36.8,45.2],[36,46.6],[31.4,48.2],[32.4,54],[30.2,59],[31.4,65],[28.4,69.5],[30.8,74],[27.2,79.5],[28.2,84.5],[24.4,88.5],[25.6,93.5],[22.6,96.4],[24.2,101.5],[20.6,106.6],[15.4,109],[15.8,114],[11.4,117.5],[7.4,124.5],[5.6,120.4],[-1,122],[-5.6,119.4],[-11.4,120.6],[-12.8,113.4],[-11.4,108.6],[-17.4,104],[-18.6,99],[-24.6,97.2],[-26.2,92],[-24.8,87.5],[-29.4,84],[-31,78],[-34.8,76.4],[-41,77.2],[-41.2,75.8],[-34.4,72.4],[-32.4,69],[-34.6,64.5],[-32.6,60.5],[-33.6,56],[-27.6,53.4],[-25,50.5],[-27.4,45],[-27,40.5],[-31,36.8],[-36.6,35.6],[-36.4,34],[-30.6,32],[-31,26.5],[-27.6,22.5],[-28.4,16.5],[-23.8,13],[-24.2,7.5],[-19,4.5],[-19.6,-1.5]];
  // THE SPINE: [x, y of its upper side, half as wide, how far it stands out, 1: one gets round it on the right, -1: on the left, 0: broken off]: from bone to bone goes the long way. Each: a head one stands on, under it its body (nothing to hold there), a long wing that hangs down on the far side, a short one on the near. Of a broken one only the root is left, round and sloping: one climbs over it, and cannot rest there.
  const SPINE=[[-8.4,6.8,1.7,1.9,1],[-14,13.4,1.8,1.7,1,0],[-19.4,20.2,1.8,2.2,1],[-23.6,27.2,1.6,2.1,1],[-19.4,41.6,1.6,1.7,-1,0],[-16,48.6,1.8,2.3,-1],[-19.8,55.8,1.6,2.2,1],[-24,62.8,1.8,1.8,1,0],[-26,70.2,1.6,2.2,1],[-22.4,77.2,1.6,1.7,-1,0],[-18.6,83.8,1.5,1.9,-1],[-11.4,99,1.6,1.6,-1,0],[-6.4,102.8,1.4,1.7,-1]],WHOLE=SPINE.filter(b=>b[5]!==0),BROKEN=SPINE.filter(b=>b[5]===0);
  // RIBS: from the spine to the right, each hanging down a little, broken here and there: through the gaps go the ways. [x, y of its middle, half as thick, how far out].
  const RIBS=[[[-13,16.6,1.2,.7],[-9,19.6,1.9,2.3],[-3,21.4,2,2.8],[2.4,20,1.4,1.7]],[[-14.6,43,1.2,.8],[-9.6,46.8,2,2.5],[-1,49.2,2.2,3],[6,47.4,2,2.6],[11,43.4,1.3,1.1]],[[-19.4,67,1.2,.7],[-14,70.4,2,2.6],[-8,71.6,1.6,1.9]],[[11.6,70.6,1.6,1.8],[17.6,69.6,2,2.8],[24.6,65.6,1.4,1.5]],[[-14.8,83.8,1.2,.7],[-10,86.8,1.9,2.4],[-3.6,88.6,1.7,2]],[[7,88,1.6,1.9],[12,86.6,2,2.5],[18,83.2,1.8,2],[22.8,78.6,1.2,.8]],
    /* pieces, broken off */[[8.6,62.4,1.2,1.1],[14.6,60.6,1.5,1.7],[18.6,57.6,1,.8]],[[-28.6,46.6,1.1,.9],[-25.6,44.4,1.4,1.5]],[[-31.6,67.6,1.2,1],[-28.6,66,1.4,1.5]],[[20.5,29.6,1.2,1.2],[25.4,27,1.5,1.7]]];
  const lines=[
    // He is raised all along his spine, as wide as a cart.
    {pts:[[-3,-6,3,.5],[-6.4,1.6,3.6,1.2],...SPINE.slice(0,4).map(b=>[b[0],b[1]-2,3.9,1.9]),[-22.6,34,3.6,1.4],...SPINE.slice(4,11).map(b=>[b[0],b[1]-2,3.9,1.9]),[-17,90,3.4,1.3],...SPINE.slice(11).map(b=>[b[0],b[1]-2,3.4,1.5])],hard:.5},
    // The groove between the bones and the ribs: from each bone one looks along it to the next.
    {pts:[[-4,1,2.4,-.5],[-9.5,9.5,2.6,-.9],[-15.5,16.5,2.6,-1],[-20.5,24,2.6,-1],[-22.5,31,2.6,-1],[-20.5,38,2.6,-1],[-17,45.4,2.6,-1],[-17.6,52.8,2.6,-1],[-21,60,2.6,-1.1],[-24,67.4,2.6,-1.1],[-23.2,75,2.6,-1.1],[-19.6,82.6,2.6,-1]],hard:.5},
    ...BROKEN.map(([x,y,w,o,k])=>({pts:[[x-k*(w+3.4),y-4.2,.9,.3],[x-k*w,y-2.4,1.3,o*.5],[x,y-2.2,1.6,o*.6]],hard:.55})),...BROKEN.map(([x,y,w,o,k])=>({pts:[[x-k*.4,y-5,1.2,.2],[x,y-2,w,o*.8],[x+k*.3,y+1.9,w*.8,0]],hard:.5})),
    ...WHOLE.map(([x,y,w,o,k])=>({pts:[[x-k*(w+4),y-4.6,.9,.3],[x-k*(w+1),y-1.8,1.3,o*.5],[x,y-1.6,1.4,o*.4],[x+k*(w+.2),y-1.9,1,o*.2]],hard:.55})),
    ...RIBS.map(pts=>({pts,hard:.55})),
    // THE SHAFT of the old lift: worn smooth, straight up.
    {pts:[[14.4,17,2.5,-.4],[14.4,20,2.5,-2.2],[14.3,34,2.5,-2.2],[15,38.5,2.6,-1.9],[17.4,42.6,2.6,-1.1],[20.4,46,2.4,-.2]],hard:.8},
    // The nose under the roof: it leans out, more and more, up to the cleft.
    {pts:[[7.3,27.4,2.6,0],[7.3,30.4,2.6,.4],[7.3,32.8,2.4,1.1]],hard:.45,top:32.6},
    // The crack from the burning hollow to the top.
    {pts:[[3.2,75.5,2,-.4],[3.2,79.6,2.6,-3.4],[3.5,83,2.6,-3.8],[3.8,88,1.8,-2.8],[2.6,94,1.7,-2],[1.6,101,1.7,-1]],hard:.7}];
  // BARK: his rock stands in upright flakes there, as the skin of an old tree: high up, under a roof.
  for(let i=0;i<7;i++){const x=12.9+i*1.32,k=Math.sin(i*2.3);lines.push({pts:[[x-.2,94.4+k,.42,.1],[x+.15*k,96.6,.46,.42+.12*k],[x+.2,100.2,.46,.46-.1*k],[x-.1,103.4+.5*k,.4,.1]],hard:.45});}
  const bumps=[/* between the ribs he has sunk in */[-9,28.4,8,4,-1.7],[-3,41.6,8,3,-1.4],[9,55.6,8,4,-1.5],[-10,64.4,6,3.4,-1],[-10,78.6,7,4,-1.8],[17,77.6,6,3.4,-1.4],[8,14,7,4,-.9],/* and stands out */[17,5,7,6,1.6],[23.6,60,6,6,1.3],[4,97,8,4,-.8]];
  // FLOORS: F: a small one: [x, y, half as wide, metres deep], thin at its ends, a little askew; T: along a line.
  const T=(pts,o={})=>({u:X+pts[0][0],v:Y+pts[0][1],w:2,d:pts[0][2],run:15,pts:pts.map(([x,y,d])=>[X+x,Y+y,d]),...o}),F=(x,y,w,d,o={})=>{const k=Math.sin(x*3.7+y*1.9);return T([[x-w-2.2,y+.5*k,d*.3],[x-w*.8,y+.1*k,d],[x+w*.8,y-.1*k,d],[x+w+2.2,y-.4*k,d*.3]],{run:14,soft:2,...o});};
  // TERRACES: from here up all of him stands so much farther back: three broad levels: along the first and the second one goes over to another way, the last is the top. [x, y of the floor, how deep].
  const TERRACES=[[[-28,34.2,1.8],[-23,34.4,2.3],[-17,34.6,2.6],[-8,36.4,1.5],[0,36.2,1.5],[5,34.9,1.9],[11.6,34.9,1.5]],[[-22.4,90,1.3],[-18,90,2.4],[-12,90.5,1.9],[-7,91.2,1.7],[-3,91.6,1.4],[0,91.5,1.7],[2.6,91.4,2.3],[5.4,91.4,1.7],[13,90.2,1.8],[18.4,90.2,1.4]],[[-7,107,1.8],[-3,107,3.2],[2,107,3.6],[6,107,2.6],[9,106.6,2]]];
  const ledges=[
    F(0,0,4.6,3.2,{run:20,keep:2.6}),
    ...WHOLE.map(([x,y,w,o])=>T([[x-w-.6,y-.5,.3],[x-w*.5,y,.9],[x+w*.5,y,.9],[x+w+.6,y-.5,.3]],{run:10,out:o*.85,rise:3.2,soft:.9,rough:.2})),
    // The terraces, with the camps on them.
    ...TERRACES.map(l=>T(l,{keep:.6,run:2.7,soft:4,rough:.14})),T([[16.4,54,1.4],[20,54,2.4],[24.4,54.2,1.8]],{run:13,keep:2.4,soft:3.4}),
    // The quick way: small rests; the lift's floor below and above; under the roof, over it.
    F(10,8.8,1.7,1.5,{run:7}),F(16.8,17.4,2.4,1.7,{run:3,keep:1}),F(15,38,3,1.8,{run:11}),T([[2.5,25.2,.6],[5,25,.85],[9.6,25,.85],[10.8,25,.4]],{run:6,keep:2,out:1.6,rise:6}),
    // Under it a rib has slid down and stuck, standing far out: whoever leaves the roof's ledge too early, or jumps at the wrong moment, comes to stand there, 6 m lower.
    T([[3,19.8,.3],[5,19.4,.6],[11,19,.6],[12.2,18.8,.3]],{run:3.6,keep:2,out:9.8,rise:4.4,soft:1.4}),
    F(21.6,45.6,1.7,1.5,{run:6}),F(24.6,63.4,1.6,1.4,{run:6}),F(16.8,72.4,2.4,1.6,{run:6,out:1,rise:4}),F(19,81.6,1.6,1.4,{run:6}),
    F(9,98.4,3.4,2.2,{run:9}),
    // The hidden way: a gallery behind a fallen rib, up to the fire.
    T([[-13.6,52.4,1.6],[-9,55.4,2.6],[-4,59.6,2.8],[0,62.4,1.7],[3.2,63.4,1.1],[5,63.8,.7]],{run:5,keep:2.6,soft:2.6}),
    F(3.8,82.6,1.2,1.2,{run:6}),F(1.6,99,1.2,1.3,{run:4})];
  const below=[F(-5,-7,2.6,2.2),F(6,-10.5,3,2.4)];
  // THE ROOF under the first crossing: past it only through the cleft (holes) or round it.
  const brows=[{pts:[[1,33.6,1.5],[4,33.9,1.9],[9,34,1.9],[12,33.9,1.8]],top:34.7},/* over the gallery */{pts:[[-12,59.8,1],[-8,62.6,1.3],[-6,64.4,1]],up:4},/* over the bark */{pts:[[12.4,103.2,.9],[16,103.8,1.7],[20,103.4,1.5]],up:5}];
  const hollows=[/* THE FIRE: three, one in the other */{u:3.2,v:74.2,ru:5.8,rv:6.2,d:5,floor:69.4},{u:-1.4,v:75.6,ru:4.4,rv:3.6,d:3.4,floor:70.6},{u:7.6,v:72.4,ru:4.6,rv:3.6,d:3.8,floor:69.6},{u:7,v:29.5,ru:6,rv:4,d:.5,floor:25}];
  // The chimney out of the fire into the crack.
  const holes=[{pts:[[1.9,77.6,-4.6,1.5],[1.8,80.5,-4.2,2],[1.9,83,-4.2,2],[2.4,85.6,-4.2,1.5]]},
    // THE CLEFT through the roof under the first crossing: from his hip up nothing throws one past it. A block broke out of the roof long ago: a jagged crack up the nose under it, open to the front, widest where the block lay; what is left of it lies on the ledge below (stones).
    {pts:[[6.9,29.6,-.75,.35],[7.3,31,-.85,.65],[7.5,32.7,-.9,.85]]},{pts:[[6.9,29.8,-.1,.4],[7.3,31,0,.75],[7.5,32.5,.1,.9]]},
    {broken:.25,pts:[[7.5,32.9,-.75,.75],[7.3,34.2,-.45,.95],[7,36,.1,1.15]]},{broken:.3,pts:[[7.5,32.9,.3,.85],[7.3,34,.7,1.05],[7,35.8,1.2,1.2]]},{broken:.3,pts:[[7.5,32.8,1.2,.9],[7.2,34.2,1.9,1.1],[7,35.8,2.4,1.2]]},
    // (Where its corner went: the lip is broken to the left, too.)
    {broken:.35,pts:[[5.2,33.5,1.9,.5],[6.3,34.6,1,.75]]}];
  const stones=[/* a fallen piece of a rib before the gallery's mouth: it hides it */[-10.6,55.6,.9,2.7,1.7,1],[-7.4,58,.7,1.3,1,.8],[24.4,54.5,-1.4,1.7,1,1],[-1.6,69.9,-3.6,1.3,.8,1],/* of the block that broke out of the roof: on the ledge under the cleft; one stuck in it, worn by hands */[3.7,25.6,-.9,.75,.6,.65],[9.9,25.5,-1,.6,.5,.6],[4.9,25.35,-.3,.35,.28,.35],[8.5,32.3,-1.2,.55,.38,.55],[6.5,28.3,-1.85,.62,.2,.36]];
  const camps=[{x:0,y:0,name:'his back'},{x:-20,y:34.5,name:'the long bone'},{x:20,y:54,name:'over the lift'},{x:-18,y:90,name:'the high rib'},{x:0,y:107,name:'the top'}];
  // PLACES that fit what is planned here (only a list: nothing of it stands there): [x, y, name, why].
  const spots=[
    [-12.5,40,'Worm','a smooth field of rock between two ribs, 14 m wide: it can come out anywhere; from the camp on the long bone one sees all of it'],
    [-28.4,60.4,'The listener','open rock beside the spine, 4 to 8 m from the long way: one has to climb past it slowly; the bell lies across from it'],
    [-10.5,75.6,'Small bell','over a broken rib, free air before it: to be hit from the bones at 56 m and 63 m, and it draws the listener 18 m away from the way'],
    [16,18.4,'Sandbag','the floor of the old lift: its shaft goes straight up from here to 38 m; without it one climbs the shaft: 19 m without a rest'],
    [2,52.6,'Bouncing shot','a polished shield on the open face: seen from the lift and from both camps; from here a bullet goes round the edge to the sandbag'],
    [16.6,45,'Bronze mouth','over the end of the crossing: it fires to the left along the wall, past whoever climbs from the lift to the camp'],
    [3,70.6,'Bronze mouth','or here, in the burning hollow: it fires straight out, and the hidden way goes right before it, from the gallery up into the crack'],
    [5,97,'The sail','the highest open face, air on all sides: one meets it on the floor beside it, before the last metres'],
    [16.9,99.6,'The moth','upright flakes like bark under a roof: with closed wings it is one flake more; seen from the high crossing 9 m under it, free air of 15 m round it']];
  // THE ARMOUR round it: his old plates, row over row; round the wound they have slipped (veteran-armour.js: what the numbers mean).
  const ARMOUR={look:'C',area:[-44,745,80,94],put:[[-50,38,20,27,.26,1,.45],[-51,-30,20,27,-.2,1.1,.5],[53,-26,20,27,.18,.9,.45],[54,42,19,25,-.28,1,.4],[-11,90,20,24,-.15,.9,.35],[25,92,19,23,.2,1.3,.35],[4,-94,21,26,.08,2.2,.6,1]],roots:[]};
  const U=l=>l.map(([x,y,...r])=>[X+x,Y+y,...r]);
  return [{id:'back',...B.wall,name:'His back',mid:X+0,half:42,rim:1.3,over:[.52,.52,X-2,X+12],tiers:TERRACES.map((l,i)=>({pts:U(l),...(i<2?{back:17}:{})})),seed:9,outline:U(outline),lines:lines.map(l=>({...l,pts:U(l.pts),...(l.top!==undefined?{top:Y+l.top}:{})})),bumps:U(bumps),faces:[{size:6,out:.5,tilt:.10,soft:1.4,seed:15},{size:15,out:1.2,tilt:.06,soft:2.2,seed:19}],ledges,below,
    brows:brows.map(l=>({...l,pts:U(l.pts),...(l.top!==undefined?{top:Y+l.top}:{})})),hollows:hollows.map(c=>({...c,u:X+c.u,v:Y+c.v,floor:Y+c.floor})),holes:holes.map(l=>({...l,pts:U(l.pts)})),stones:U(stones),camps:camps.map(c=>({...c,u:X+c.x,v:Y+c.y})),
    sleepers:[],crystals:[],bolts:[],spots:spots.map(s=>({name:s[2],u:X+s[0],v:Y+s[1],why:s[3]})),light:{k:.85},door:{u:X,v:Y+107},fire:{u:X+3,v:Y+74.5,wide:15,high:19,bare:[[X+9.4,Y+19.2,6]],lights:[[X+3,Y+73,-2.2,.20,15],[X+3.4,Y+84,-.8,.12,10],[X-7,Y+59,-.2,.09,9]]},smoke:U([[2,70.5,-3.4],[3.2,78,-2],[3.6,86,-.9],[2.4,95,.4],[.5,106,2.4],[-3,119,5]]),
    armour:B.armour?{rock:B.armour,...ARMOUR}:undefined,hang:(level,q)=>{if(typeof backEmbers!=='undefined')backEmbers(level,q);},before:q=>backEmbers.before(q)/* JERKS: veteran-frame-play.js: open */}];
})();
if(typeof module!=='undefined')module.exports={veteranPart};
