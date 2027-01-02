'use strict';
// HIS KNEE: THE BROKEN GATE, as numbers (?level=veteran&part=knee): the front of his right kneecap (shinR: it goes with his shin, his thigh stays 500 m behind it), its three ways, its floors, its camps. What the numbers mean: veteran-rock.js; his own rock there: veteran-part-knee-base.js.
// All is told from the first camp: x: metres to the right, y: metres up from its floor; it is turned into the wall's own metres at the end. Only rock: what stands on it one day (tendons, waterfall, flower ..) is told in `spots`.
var veteranPart=typeof veteranPart!=='undefined'?veteranPart:{};
veteranPart.knee=(()=>{
  const X=-48,Y=-50,B=typeof veteranPartBase!=='undefined'?veteranPartBase.knee:{};
  // THE EDGE of the wound, round about: torn. On the left a tongue of armour comes in at 60 to 71: the long way goes round it.
  const outline=[[-19,-6],[-15.5,-12],[-9,-11],[-6,-15.5],[0,-13.5],[4.5,-16.5],[9,-13],[13.5,-14.5],[14.5,-8],[18.5,-3],[16.6,2],[18.4,7],[21.5,10.5],[20,14.5],[23.6,18],[22.6,22.5],[27.6,25.5],[33,27],[32.4,28.4],[29,30.5],[30.2,35],[28.4,39.5],[29,44.5],[30.4,48.4],[36.6,50.6],[36,52],[31.8,53],[29.6,58.5],[31,63],[29.4,67.5],[33.2,71],[31.6,75.5],[27.4,78.6],[28.6,83.5],[25.8,88],[29.8,91.5],[28.6,93],[21.9,94.4],[19.8,99.5],[20.8,103.5],[15.2,105.2],[13.8,110],[16.2,115.5],[14.6,116.6],[10.4,112.8],[8.6,119],[5.2,116.4],[2,121.5],[.4,121],[-1.5,116.4],[-6,119],[-9.6,115],[-11.6,110],[-16.8,111],[-18,109.5],[-15.6,105],[-20.6,102],[-24.4,99],[-23.4,94],[-28.4,91],[-30.8,86],[-27.8,82],[-30.2,77.5],[-27,73.6],[-22.6,71.4],[-20.2,66.6],[-21.2,62.4],[-26.2,60.4],[-32.6,58.6],[-38.6,57],[-38.2,55.6],[-32.8,53.6],[-32,47.5],[-34.2,42.5],[-31,38.5],[-32.6,33],[-30.2,29.5],[-28.6,24.5],[-31.8,20],[-32.6,15.5],[-28.8,12],[-30,7.5],[-25.4,4.5],[-23,-1]];
  // LARGE FORMS: gullies (in) and ribs (out): [x, y, half as wide, metres].
  const lines=[
    // THE KNEE PLATE, the gate's left wing: a slab as large as a house front, it grows out of the face; its head is flat: there the second camp stands.
    {pts:[[-19,2,4.5,.3],[-20.6,9,7.6,2.4],[-21.6,19,8.6,3.9],[-22,29,8.8,4.7],[-22,37,8.8,5]],hard:.92,top:37},
    // It has burst: a cleft through it, from its foot up to its head: that is the long way.
    {pts:[[-17.5,8,1.9,-1.2],[-22,14.5,2.3,-2.6],[-25,21,2.3,-2.8],[-20.8,27.5,2.3,-2.8],[-23.6,34,2.2,-2]],hard:.6},
    // THE OPEN KNEE: four sinews of stone, as thick as old trees, in a wide hollow; they lean to the right and come together under the roof.
    {pts:[[3.6,4,1.1,.4],[5.2,12,1.35,2],[8.2,22,1.4,2.7],[11.8,31,1.3,2],[13.6,35,1.1,.8]],hard:.72},
    {pts:[[8.4,2,1.1,.4],[10,10,1.4,2.2],[13,20,1.5,3],[16.4,29.5,1.35,2.2],[17.8,34.6,1.1,.8]],hard:.72},
    {pts:[[13.4,3,1.1,.4],[14.8,10,1.3,2],[18,20,1.4,2.7],[21,29,1.3,1.9],[22,34.6,1.1,.7]],hard:.72},
    // The water's groove, polished: from the crack at 54 down through the middle.
    {pts:[[-7.6,54.5,1.5,-.8],[-8,47,2.2,-1.6],[-8.4,37,2.6,-1.8],[-7.6,27,2.4,-1.5],[-8.8,16,2.2,-1.2],[-8,7,2,-.5]],hard:.5},
    // The way round the roof: a chimney, left of it.
    {pts:[[6.6,37,1.6,-1.2],[6.9,42,1.6,-2.8],[7.4,48,1.6,-3],[8.6,54,1.7,-1.6]],hard:.75},
    // The mossy gully over the second camp.
    {pts:[[-26.5,38,3,-1.4],[-27,44,3.4,-2.8],[-25.6,50,3.3,-3],[-26.4,57,2.8,-1.6]],hard:.55},
    // THE HINGE: a prow that leans out over the third camp, up to the floor over it.
    {pts:[[18.6,57.5,2.4,.4],[19.8,62,2.6,1.9],[21,68,2.8,3.3],[22,73.8,3,4.1]],hard:.6,top:74},
    // The outer seam: from the hinge's head round the great balcony, along the edge.
    {pts:[[24.8,76,1.5,-.8],[24,81,1.6,-2.2],[23.4,88,1.6,-2.4],[20.4,95,1.6,-1.2]],hard:.6},
    // THE CLEFT: the hidden way's chimney, deep and narrow, from the flower's hollow to the top.
    {pts:[[-5,60,1.6,-1.6],[-2.8,65,1.5,-2.6],[.4,72.6,1.5,-3.4],[-.4,81,1.5,-3.3],[-3,90,1.5,-3],[-4.4,98,1.6,-2.5],[-5.4,105,1.7,-1.2]],hard:.75},
    // Two bones cross the upper face on the right: one climbs over them.
    {pts:[[9,79.4,1.3,.2],[14,81.2,1.6,1.7],[20,81.4,1.6,1.9],[26,79.6,1.3,.8]],hard:.55},
    {pts:[[2.6,98,1.3,.4],[7,100.6,1.8,2.1],[13,101.4,1.8,2.3],[18,99.8,1.4,1.2]],hard:.55}];
  // Soft ones: [x, y, half as wide, half as high, metres].
  const bumps=[/* the open knee */[12.5,19,10.5,15,-2.2],/* the great knuckle in the middle, over the flower */[-11.5,73,5.2,7,3.2],[24,50,8,8,.8],[-3,20,5,10,.9],[8,-8,8,5,1],[-12,-6,7,5,-1],/* the wheel's gap: the face goes in there, right across the middle */[6,64.6,7.6,6,-2.6]];
  // TIERS: from here up the wall stands further back. [x, y of its floor, how deep].
  const TERRACE=[[-4.6,37,1.8],[-1,37.4,2.8],[5,37,3],[9.4,36.8,2]],HIGH=[[-27,87.8,1.6],[-20,88,2.6],[-12,87.6,2.4],[-6.6,87.2,1.8]],/* the great balcony: 18 m wide, 5 deep: room for something as large as a house */HIGH2=[[2.2,87.4,3.2],[5,87.6,5.2],[18,87.6,5.2],[20.6,87.2,3.6]];
  // FLOORS: [x, y, half as wide, metres deep, what else].
  const F=(x,y,w,d,o={})=>({u:X+x,v:Y+y,w,d,run:14,...o}),T=(pts,o={})=>({u:X+pts[0][0],v:Y+pts[0][1],w:2,d:pts[0][2],run:15,pts:pts.map(([x,y,d])=>[X+x,Y+y,d]),...o}),flat={keep:.6,run:2.6,soft:4,rough:.12},small={run:6,soft:1.2};
  const ledges=[
    F(0,0,4.8,3.4,{run:22,keep:2.6}),
    // The long way: to the plate's foot, up through its cleft.
    F(-7,5.4,3.2,2),F(-13.4,10.8,2.9,2),F(-19.8,16,2.6,1.9,{run:10}),F(-25.8,21.2,2.4,1.9,{run:10}),F(-20.4,26.4,2.3,1.9,{run:10}),F(-25,31.8,2.2,1.8,{run:8}),
    // The plate's head: broad.
    T([[-31,37,3.6],[-27,37,4.3],[-18,37.2,4.4],[-14.6,37,3.8],[-13,36.7,1.2]],{keep:.6,run:2.6,soft:1.6,rough:.12}),
    // The open knee: three small rests on the sinews.
    F(7.2,9.4,1.6,1.5,small),F(12.4,18.6,1.6,1.5,small),F(18.2,27.6,1.7,1.5,small),
    // The terrace, right of the water; its right end stands out under the roof.
    T(TERRACE,flat),T([[10,36.9,1.3],[13.4,36.6,.7],[22,36.6,.6],[26.6,37.2,.9]],{run:8,keep:2.2,out:2.4,rise:8}),
    // Over the roof: who flies up lands here; the third camp over it.
    F(19.5,46.2,8.6,1.5,{run:7,keep:2.2}),F(7.6,46.6,1.6,1.6,small),
    T([[8.4,54.6,1.6],[12,55.4,3.2],[20,55.4,3.4],[24.4,55.8,1.8]],{run:9,keep:2.4,soft:1.6}),
    // The mossy gully; the broken belt, up to the right, round the tongue of armour.
    F(-29,42.8,2,1.9,{run:10}),F(-24,48.8,2.2,2,{run:10}),
    T([[-29.6,54.8,1.2],[-26,55,2],[-21,58.4,1.8],[-15.5,63.4,1.7],[-13.6,64,1.2]],{run:6,soft:1.4}),
    // The hidden way: its floor before the cleft; stones stuck in it.
    F(-6.8,58.6,3,2.4,{run:5,keep:2.4}),F(-3.2,64.4,2,1.9,{run:6}),F(0,73,1.2,1.5,{run:5,soft:1}),F(-.6,81.2,1.2,1.5,{run:5,soft:1}),F(-3.8,97.4,1.3,1.5,{run:5,soft:1}),
    // Beside the hinge, at the wheel's gap; the hinge's head; on the lower bone.
    F(15,63.8,2.4,2,{run:8}),T([[19,74,1.6],[21,74,3.8],[24.6,74,3.6],[26.4,74.2,1.2]],{keep:.6,run:2.6,soft:1.2,rough:.12}),
    F(16.6,81.9,1.7,1.4,{run:5,soft:1.2}),F(23.6,83.4,1.4,1.4,{run:5,soft:1.1}),
    // The high terrace, in two pieces.
    T(HIGH,flat),T(HIGH2,{...flat,soft:2}),
    // To the top: the left stairs; over the upper bone.
    F(-18.4,93.8,2,1.8,{run:9}),F(-13,99.4,2,1.8,{run:9}),F(-8.6,104.6,1.9,1.7,{run:7}),F(19.2,94.4,1.6,1.5,{run:5,soft:1.1}),F(13.4,95.4,1.5,1.4,small),F(10.6,102.4,2,1.5,small),
    T([[-9.4,109.4,1.8],[-5,110,3.2],[0,110.2,3.8],[5,110,3.6],[9.6,109.6,2]],{run:14,keep:3,out:1.5,rise:9})];
  const below=[F(-5,-7,2.6,2.2),F(6,-10.6,3,2.4)];
  // THE ROOF: only he throws one past it: 9 m from its floor to the one over it.
  const brows=[{pts:[[10.6,45.1,1.5],[14,45.2,1.6],[19,45.4,1.4],[25,45.6,1.5],[34,46,1.7]],top:46.2}];
  const hollows=[{u:18.2,v:41,ru:10.6,rv:4.5,d:1.8,floor:36.7},
    // THE NESTS: three round hollows, one over the other: something large has brooded here.
    {u:-15.8,v:71,ru:3,rv:2.5,d:2.8,floor:69.6},{u:-22.4,v:77.2,ru:2.9,rv:2.4,d:2.7,floor:75.8},{u:-17,v:83.2,ru:2.8,rv:2.3,d:2.6,floor:81.9}];
  // STONES on the broad floors: a shelter from FORWARD. [x, y, metres before his smooth surface, half as wide, high, deep].
  const stones=[[-27.4,37.8,1,1.3,1.8,.8],[3.4,37.8,-1,1.2,1.7,1.2],[11.2,56.2,-3.3,1.2,1.7,1.2],[13.2,64.4,-5.5,1,1.6,.9],[-9.4,59.4,-1.2,1.1,1.5,1.1]];
  // THE HIDDEN WAY begins: in at the back of the mossy gully, behind the water, out again at the flower's hollow.
  const holes=[{pts:[[-23.2,50.3,-.8,1.7],[-21.7,50.5,-3.4,1.6],[-20.4,50.9,-5.4,1.5],[-15,52.2,-6.4,1.5],[-9,53.2,-6.2,1.6],[-6.8,56.4,-5.8,1.5],[-6.4,59.6,-3.6,1.5],[-6.4,59.9,0,1.5]]},/* a window: one looks out through the water */{pts:[[-8.2,49.6,1.6,1],[-8.4,50.4,-2.8,1.2],[-9.4,52.8,-6.2,1.5]]}];
  const steps=[];
  const camps=[{x:0,y:0,name:'his knee'},{x:-24,y:37,name:'the knee plate'},{x:16,y:55.4,name:'the hinge'},{x:-21,y:88,name:'the high ledge'},{x:1.2,y:110.2,name:'the open gate'/* (not in the middle: here a pick finds hold beside its fire) */}];
  const roots=[],saplings=[],oldRopes=[];
  // HIS ARMOUR round it (veteran-armour.js): his knee plate was as large as a tower; what is left of it lies round the wound: slipped, turned; two have come down before its foot. [aside, up from the middle, half as wide, half as high, turned, before the others, moss, sunk, lone].
  const armour={rock:B.armour,look:'C',area:[X+2,Y+52,118,98],seed:4,
    put:[[-55,30,21,28,-.22,.9,.5],[-53,-40,20,27,.17,1.1,.65],[54,-36,21,28,-.2,.8,.6],[52,34,20,27,.24,1.1,.45],[-24,88,20,24,.19,.9,.6],[20,91,20,24,-.16,1.2,.5],[-6,-101,21,27,-.09,2.6,.8,1],[21,-99,19,26,.34,3.8,.9,1.5]],
    roots:[]};
  // THE PLACES for what the plan has for this part (docs/concepts/giant-veteran: plan.js, checks.js), and how each was made to fit: [name, x, y, why]. Drawn nowhere.
  const spots=[
    ['Tendons',12.6,19,'between the sinews of the open knee: two ribs 4 to 5 m apart hold their ends; they shoot one up to the terrace (37). Way round: the sinews themselves, three small rests'],
    ['Pistons',-1.4,19,'first head; the face over it is even and free of every way, 10 m wide, up to the terrace (37); 13 m under it for the cylinder. Beside the quick way: nobody needs them'],
    ['Siege ladders',-16.2,14.5,'foot of an 8 m one on the front of the knee plate; a second one from (-15.8, 25) to the plate\'s head: a short cut past the cleft'],
    ['Slime snail',-15.6,46,'even rock without a step, 8 m wide and 13 high, between the mossy gully and the water: its round crosses no way, it only looks good from the second camp; on the crossing (37) it is in the way'],
    ['His waterfall',-7.8,55.6,'its crack: it runs down its groove, over the gap in the terrace (37): 8 m without a floor, to be crossed when it stops. Behind it, at 50, the window of the way inside'],
    ['The last rivet',-23.2,50.8,'a plate 3.5 x 3.5 m before the mouth of the way inside. Way round: the window behind the water (-8, 50)'],
    ['Man-eating flower',-7.2,58.6,'on the floor of the hollow where the way inside comes out: one has to go past it to the cleft. 5 shots from the end of the way inside, or from the wheel\'s right ledge'],
    ['Lying wheel',6,64,'its floor: the face goes in there, 12 m of open air and more before it; ledges 9 m to both sides (-3 and 14.7). From the hinge into the cleft: the short cut from the quick to the hidden way. Way round: up the hinge'],
    ['Siege arm',17.6,55.4,'on the third camp\'s floor, 14 m wide, 3.4 deep: throws one 18.6 m up onto the hinge\'s head (22, 74). Way round: the hinge, leaning out, one rest'],
    ['Iron tick',-10.6,74.6,'on the knuckle, looks down and to the right (turn 130): it guards the wheel\'s gap and the cleft, its back is to the nests of the long way. One sees it from the ledge (15, 63.8), 28 m off: cover there: a stone, the hinge itself; in the cleft: its walls'],
    ['Old mine',-25.4,81.8,'left over the second nest, on the straight line to the fourth camp: from the nest (10 m) one can shoot it. Way round: the third nest'],
    ['Shield beetle',7.4,80.6,'open even rock under the great balcony, 7 m of free air before it; seen from the hinge\'s head'],
    ['The nest mother',11.4,91.6,'the great balcony: 18 m wide, 5 deep, even wall over it: she lies right across the quick way\'s end. Ways round, both without a floor: the cleft on the left (-3), the outer seam on the right (24)'],
    ['Blue crystals, bubble',-2.4,3.4,'over the start, in one\'s first look'],['Blue crystals, bubble',26.4,39.6,'under the roof, at its right end'],['Blue crystals, bubble',-33.6,56,'far out in the short tear on the left'],['Blue crystals, bubble',26.6,91.6,'in the tear beside the outer seam'],
    ['The big bird',0,0,'sets one down here'],['The big bird',1.2,110.2,'takes one up here: nothing before it, nothing over it']];
  const U=l=>l.map(([x,y,...r])=>[X+x,Y+y,...r]);
  const list=[{id:'knee',...B.wall,mid:X,half:44,rim:1.3,over:[.2,.36,X-12,X],tiers:[{pts:U(TERRACE),back:24},{pts:U(HIGH),back:20},{pts:U(HIGH2),back:18}],seed:23,outline:U(outline),lines:lines.map(l=>({...l,pts:U(l.pts),...(l.top!==undefined?{top:Y+l.top}:{})})),bumps:U(bumps),pits:[],faces:[{size:6,out:.42,tilt:.09,soft:1.4,seed:23},{size:15,out:1.2,tilt:.06,soft:2.2,seed:31}],ledges,below,
    brows:brows.map(l=>({...l,pts:U(l.pts),top:Y+l.top})),hollows:hollows.map(c=>({...c,u:X+c.u,v:Y+c.v,floor:Y+c.floor})),holes:holes.map(l=>({...l,pts:U(l.pts),...(l.floor!==undefined?{floor:Y+l.floor}:{})})),stones:U(stones),steps:steps.map(([x,y,e,w,d])=>[X+x,Y+y,e,w,d,.5]),
    burst:[],sleepers:[],crystals:[],roots:roots.map(U),saplings:U(saplings),oldRopes:U(oldRopes),
    garden:U([[-7,4,3.5],[-16,11,4],[-23,20,4.5],[-23,34,4.5],[-27,45,4.5],[-26,57,3.5]]),camps:camps.map(c=>({...c,u:X+c.x,v:Y+c.y})),bolts:[],door:{u:X,v:Y+110.2},
    name:'His knee',light:{k:0,sun:[.24,.72,.62]},armour,spots:spots.map(s=>({name:s[0],u:X+s[1],v:Y+s[2],why:s[3]}))}];
  // (His worn edges: veteran-part-knee-look.js. Not among the numbers: they are copied to another thread, and a function cannot be.)
  Object.defineProperty(list[0],'hang',{value:(level,q)=>{if(typeof kneeEdges!=='undefined')kneeEdges(level,q);}});Object.defineProperty(list[0],'before',{value:q=>kneeEdges.before(q)});/* JERKS: veteran-frame-play.js: open */return list;
})();
if(typeof module!=='undefined')module.exports={veteranPart};
