'use strict';
// THE GREAT SCAR ON HIS FOOT, as numbers (?level=veteran): the wound, its three ways, its floors, its camps. What the numbers mean: veteran-rock.js. All is told from the first camp: x: metres to the right, y: metres up from its floor; it is turned into the wall's own metres at the end.
const veteranWalls=(()=>{
  const X=315,Y=-540;
  // THE EDGE of the wound, round about: torn, not cut: bays and tongues, and on the right above one long tear into the armour.
  const outline=[[-17,-9],[-14.5,-15],[-8,-13.5],[-5.5,-17],[1,-15],[3.5,-12.5],[8.5,-16.5],[14.5,-14],[15.5,-8],[20.5,-6.5],[18,-1],[18.8,4],[25,7.5],[22.5,12.5],[24,17.5],[30.5,20],[29.4,24.5],[30.8,28.5],[31.2,34],[33,37.5],[38.6,40.2],[37.8,41.3],[31.4,42.5],[32.6,50],[28.2,55.5],[29.5,60],[33,62.5],[39.8,64.8],[38.8,66],[32.8,67.5],[28.8,73.5],[29.5,78],[35.5,81.5],[42,88],[47.5,96.5],[45.6,97.6],[38.5,93.2],[31.5,89.5],[25.5,88.4],[23.6,92.5],[18.2,94],[19,99.5],[16.6,100],[15.8,95.2],[12.8,93.2],[11.6,98.5],[12.6,107],[7.4,105],[8.2,114.5],[6.8,115.5],[4,107.5],[-2.5,106.5],[-6,110.5],[-11,106.5],[-12.4,101.5],[-17.2,102.6],[-19.6,95],[-25.5,94.5],[-24,88.5],[-28.6,85.5],[-30.2,79.5],[-26,76.5],[-31,74.6],[-38.4,76.6],[-38.8,75.4],[-32.4,70.5],[-33.4,64.5],[-28.6,61.5],[-29.7,56],[-33,53.6],[-39.2,51.6],[-38.8,50.2],[-32.2,48.5],[-31.5,45.5],[-27.5,42.5],[-30.4,37],[-29.8,31],[-24.6,28.5],[-27.2,22.5],[-25.6,15.5],[-20.6,12],[-22.4,8],[-29.6,5.4],[-29,4.2],[-19.6,3],[-20.4,-3]];
  // LARGE FORMS: what one sees from below and wants to reach. Gullies (in) and ribs (out): [x, y, half as wide, metres].
  const lines=[
    // The garden's gully: from the start to the left, up his side, and in again to the top.
    {pts:[[-5,3,3.2,-1.2],[-11,8,4,-2.8],[-17,14,4.2,-3.4],[-20,22,4.2,-3.4],[-17,30,4.2,-3.2],[-19,38,4.6,-3.2],[-21,46,5,-2.2],[-25,54,4.4,-3],[-25,62,4.2,-3.4],[-21,69,4.2,-3.2],[-21,77,4.4,-3],[-17,86,4.6,-2.2],[-10,94,4,-1.8],[-3,100,4,-1.6]],hard:.55},
    // THE PILLAR over the start: it grows out of the face, ever farther, its head is flat: one stands on it 6 m before the wall.
    {pts:[[-3,7,3,.2],[-3.4,18,3.6,1.9],[-3.5,28,4.1,3.6],[-3.2,36,4.2,4.8],[-3,41.5,4,5.2]],hard:.68,top:41.5},
    // The chimney beside it: the way round the first roof.
    {pts:[[2.6,18,1.7,-.6],[2.9,24,1.7,-2.8],[3,32,1.7,-3.4],[3.2,40,1.8,-3.2],[3,47,1.8,-1.6]],hard:.75},
    // A sword has cut him here, long ago: from the left up to the right.
    {pts:[[-15,49.6,1.6,-1],[-4,54.8,2,-2.2],[8,60.6,2,-2.2],[13.5,63.4,1.8,-1.4]],hard:.7},
    // The crack through the upper face: the way round the second roof.
    {pts:[[-1,64,1.8,-1],[0,72,1.8,-2.8],[1.4,80,1.8,-2.6],[2,88,1.8,-1]],hard:.7},
    // The last rib, over the high terrace, up to the top.
    {pts:[[11.4,91.6,1.6,.3],[9,95,2.2,1.6],[6,98.5,2,1]],hard:.6}];
  // Soft ones: [x, y, half as wide, half as high, metres].
  const bumps=[[16,29,8,4,.9],[-9,68,7,9,4.6],/* the shield: a great boss in the upper face */[14,12,9,13,1.2],[-27,40,5,8,1.2],[13,-7,8,6,1],[-10,-8,7,5,-1],[17,90,6,5,-1.2]];
  // TIERS: from here up the wall stands further back: a terrace right across him half way, a smaller one high up. [x, y of its floor, how deep].
  const TERRACE=[[-24,44.8,2.8],[-13,44.8,3.2],[-4,46,3.6],[7,46,3.6],[12,45,3.6],[24,45.2,3.3],[29,45.6,2.4]],HIGH=[[-20,87,1.6],[-9,87.2,2.3],[-3,88.2,2.5],[8,88.4,2.6],[17,89.2,2.5]];
  // FLOORS: [x, y, half as wide, metres deep, what else].
  const F=(x,y,w,d,o={})=>({u:X+x,v:Y+y,w,d,run:14,...o}),T=(pts,o={})=>({u:X+pts[0][0],v:Y+pts[0][1],w:2,d:pts[0][2],run:15,pts:pts.map(([x,y,d])=>[X+x,Y+y,d]),...o});
  const ledges=[
    F(0,0,4.6,3.4,{run:22,keep:2.6}),
    // The garden: from each floor one sees the next, 4 to 4.7 m higher and a little aside: who plays badly gets up here, too.
    F(-7,4.4,2.7,2.2),F(-12,8.6,2.7,2.2),F(-17,12.8,2.7,2.2),F(-21.5,17.2,2.7,2.2),F(-17.8,21.8,2.7,2.2),F(-14,26.2,2.7,2.2),F(-17.6,30.6,2.7,2.2),F(-21.4,35.4,2.7,2.2),F(-17.6,40,2.7,2.2),
    F(-23.4,49.4,2.7,2.2),F(-26.6,53.9,2.7,2.2),F(-22.8,58.4,2.7,2.2),F(-26.4,62.9,2.7,2.2),F(-22.6,67.4,2.7,2.2),F(-19,71.9,2.7,2.2),F(-22.6,76.4,2.7,2.2),F(-18.6,80.2,2.7,2.2),F(-14.6,83.6,2.7,2.2),
    F(-9.6,91.8,2.7,2.2),F(-5,95.6,2.7,2.2),
    // Round the roofs, on foot and by hand: small rests.
    F(2.2,33.6,1.6,1.6,{run:6,soft:1.2}),F(3.2,37.4,1.6,1.6,{run:6,soft:1.2}),F(2.2,41.4,1.6,1.6,{run:6,soft:1.2}),
    F(1.4,69.8,1.8,1.7,{run:6,soft:1.4}),F(0,73.6,1.7,1.7,{run:6,soft:1.2}),F(1.6,78,1.7,1.7,{run:6,soft:1.2}),F(1.4,82.4,1.7,1.7,{run:6,soft:1.2}),
    // Up the pillar's front: two small rests. Its head; the terrace; the high one.
    F(-3.3,15.6,1.6,1.4,{run:6,soft:1.2}),F(-3.5,28.4,1.8,1.5,{run:6,soft:1.2}),T([[-7,41.5,.2],[-5.4,41.5,4.4],[-4.4,41.5,5.2],[-1.6,41.5,5.2],[-.6,41.5,4.4],[1,41.5,.2]],{keep:.6,run:2.6,soft:1,rough:.12}),/* (as far as the wall over it stands back) */T(TERRACE,{keep:.6,run:2.6,soft:5,rough:.12}),T(HIGH,{keep:.6,run:2.6,soft:5,rough:.12}),
    // The bolts' side: small rests low down; under each roof a broad floor that stands out; over each a floor: who flies up lands on it.
    F(6.8,10,2.2,1.9,{run:8}),F(17.5,18.5,2.6,1.9,{run:9}),
    /* (its left end goes round the corner, up to where the chimney begins) */T([[4,30,1.5],[8.4,28.5,1.1],[11.5,28,.6],[20.5,28,.6],[24,28.8,.8],[27.5,29.8,1.2]],{run:8,keep:2.2,out:2.4,rise:9}),T([[3.4,67,1.6],[8,65.4,1.2],[12,65,.9],[21,65,.9],[26,65.8,.6]],{run:8,keep:2.2,out:2.4,rise:9}),
    F(18,37.3,11,1.5,{run:8,keep:2.2}),F(18,74.3,11,1.5,{run:8,keep:2.2}),
    // The ramp: a rib that rises from the terrace: one walks up on it, before the wall, to where the next climb begins.
    T([[9.8,45.7,.3],[13,47.2,.5],[24.5,53,.7],[26.5,53.2,.7]],{run:7,keep:2.2,out:2.4,rise:2.6,soft:1.6}),
    F(16.5,81.5,2.6,2,{run:9}),
    // On the shield; along the sword's cut.
    F(-8,78,3,2.6,{run:8}),T([[-13,50.2,1.6],[-4,54.3,2.2],[6,58.9,2.2],[12.5,62,1.8]],{run:7,soft:1.4}),
    // Out of the short tear on the left, where one thrown out of the camp over it may land: a broken layer, down to the garden.
    T([[-37,73,.8],[-34,72.2,1.2],[-31,71,1.5],[-27,69.9,1.5],[-24.9,68.4,1.2]],{run:6,soft:1.4}),
    // In the tear: where the way inside comes out, and on the way down from there.
    F(40.5,90.4,2.2,2,{run:6}),/* and a ramp up out of it, back to the others */T([[23.4,86.4,2.4],[28,85,2.5],[34,83.2,2.2]],{run:6,soft:3}),
    // The top: broad: a balcony over all of it.
    T([[-10,98.8,1.8],[-5,99.6,3],[0,100,3.6],[5,100,3.4],[9.5,99.6,2]],{run:14,keep:3})];
  const below=[F(-5,-7,2.6,2.2),F(6,-11,3,2.4)];
  // ROOFS and what is blown out under them: only he throws one past.
  const brows=[{pts:[[8,36.2,1.6],[13.5,36.4,1.6],[17,36.5,1.4],[24,36.7,1.5],[34,37,1.7]],top:37.3},{pts:[[7,73.1,1.6],[11,73.4,1.3],[16,73.5,1.2],[24,73.7,1.4],[35,74,1.6]],top:74.3}];
  const hollows=[{u:19,v:32.2,ru:16.5,rv:4.5,d:1.9,floor:28},{u:18.5,v:69.2,ru:17,rv:4.5,d:1.5,floor:65}];
  // STONES on the broad floors: behind one he does not sweep one away, and a pick holds in it. [x, y, metres before his smooth surface, half as wide, high, deep].
  const stones=[[-9.4,45.6,-3,1.4,2,1.4],[6.6,46.8,-2,1.2,1.7,1.3],[-4.6,42.2,3,1,1.7,1.1],[-4,88.8,-6,1,1.6,1],[26.5,46,-1.8,1.3,1.8,1.2]];
  // THE WAY INSIDE, behind the edge on the right: in at the gap, the old camp, up through his rock, out again in the long tear. [x, y, metres before his smooth surface, how wide].
  const holes=[/* (a tall crack: two, one over the other) */{pts:[[26.6,29.4,1.8,.95],[29.4,29.7,-3,1.2],[32,30.7,-6,1.9]],floor:28.25},{pts:[[27.4,31.2,1.6,.7],[29.7,31.6,-3.1,.95],[32,31.6,-6,1.6]],floor:28.25},{pts:[[31.5,31.2,-6.5,2.5],[35.5,31.4,-7,2.7]],floor:28.5},{pts:[[35.9,32.4,-7.4,2.2],[36.6,44,-7.5,2],[36.6,54,-7.6,2],[37.4,64,-7.6,2],[37.6,74,-7.2,2],[38.4,83,-6.6,2],[40,90.8,-5,1.9],[40.6,91.8,2,1.8]]}];
  // (Its floors: now on this side, now on that.)
  const steps=[[37.9,33.6],[37.8,38.6],[35,44],[38.2,49.4],[35.2,54.8],[38.8,60.2],[35.8,65.6],[39.2,71],[36.4,76.4],[39.8,81.8],[37.6,86.6]].map(([x,y])=>[x,y,-7.3,1.1,1.9]).concat([[41.5,90.2,-4.6,1.4,1.7]]);
  // CAMPS: a lantern each; one starts again at the last one. x, y: on which floor.
  const camps=[{x:0,y:0,name:'his foot'},{x:-19,y:44.8,name:'the garden'},{x:20,y:45.1,name:'the bolts'},{x:-14.5,y:87.1,name:'the high garden'},{x:0,y:100,name:'the top'}];
  // THE GIANT BOLTS (veteran-bolts.js: what the numbers mean): on the quick way one rests on them and climbs from one to the next; the greatest sticks in the shield: one sees it from afar.
  const bolts=[
    [9.6,4.2,9,1.5,-5,8,'whole'],/* (from the first to this one: his DOWN, 8.7 m up) */[14.2,12.9,8,1.4,3,4,'broken'],[21.5,23.4,10,1.6,4,8,'whole'],/* over the first roof: a stump to step on */[24.5,41.4,3.6,1.6,4,0,'sunk'],
    [15.4,57,14,1.7,5,-6,'whole'],/* (a jump on foot) */[19.3,60,8,1.4,-2,2,'broken'],/* (again his DOWN, 8 m up, to the end of the high terrace) */[22.4,78,9,1.5,2,-4,'whole'],[18.6,86.6,8,1.35,-2,2,'broken'],/* the last one gives way a little */[-1.8,94,10,1.4,2,-4,'hanging'],
    [-10,67.5,17,1.8,9,6,'whole']].map(([x,y,long,thick,tilt,turn,kind])=>({u:X+x,v:Y+y,long,thick,tilt,turn,kind}));
  // CREATURES asleep (veteran-foes.js), high up, 7 m and more beside every way, 3.8 m and more from the armour (it hangs in up to 2 m, their beds are 2.1 m wide): who wakes one has gone to look for it. [x, y, how many].
  const sleepers=[[-7.5,80.4,2],[26,69.4,1],[-7.9,103.1,1]];
  // THE BLUE CRYSTALS (giant-crystals.js): [x, y]: one over the start, in one's first look, the others off every way: one sees them glint from afar. In that order: over the start; high at the garden's rim, seen from the start; on the pillar's far side; under the first roof; over the second one's right end, where his DOWN throws one (or one climbs round to it); beside the sleepers on the shield; in the short tear on the left; three far out in the long tear on the right.
  const crystals=[[-2.1,3.6],[-24.9,23.6],[-7.3,38.9],[22.2,33.4],[27.4,77],[-3.1,79.6],[-28.4,72.4],[43.4,92.9],[44.1,94.2],[45.2,94.6]];
  // THE SIGN somebody has scratched into the rock beside the gap: an arrow to it, under it a lantern. Strokes [x, y] ..
  const sign=[[[22.96,30.79],[24.81,30.9]],[[24.22,31.34],[24.85,30.9],[24.33,30.42]],[[23.33,30.3],[23.78,30.3],[23.85,29.75],[23.26,29.75],[23.33,30.3]],[[23.55,30.3],[23.55,30.49]],[[23.55,30.12],[23.55,29.9]]];
  // THE GARDEN (veteran-garden.js): roots come down over the edges of its floors: [x, y, metres before the rock, how thick] ..; small trees: [x, y of the floor, metres behind its edge, kind (0 round, 1 fir, 2 bush), how high, how wide, tone]; old ropes: [x, y, how long].
  const roots=[[[-15.6,46.2,-.5,.26],[-15.2,44.4,.12,.34],[-14.4,41,.1,.28],[-15,37.5,.08,.22],[-13.6,34.5,.06,.15],[-13.2,32.6,.03,.08]],[[-15.2,44,.1,.2],[-15.9,42.4,.08,.17],[-15.6,41,.03,.07]],[[-25.2,46,-.5,.26],[-25,44.2,.1,.26],[-24.2,41,.08,.2],[-24.8,38.4,.04,.1]],[[-20.6,59.4,-.5,.3],[-20.8,57.8,.12,.3],[-20.4,54.5,.1,.24],[-19.8,51,.07,.17],[-20.4,47.6,.03,.09]],[[-24.6,77.4,-.5,.3],[-24.8,75.8,.12,.3],[-25.6,72.4,.1,.24],[-25.2,69.4,.06,.15],[-25.8,66.6,.03,.08]],[[-12,88.2,-.5,.28],[-12.4,86.6,.1,.28],[-13.2,83,.1,.22],[-12.8,79.6,.05,.12]],[[-7,100.2,-.5,.3],[-7.6,98.6,.12,.3],[-9,96.2,.08,.2],[-9.6,94.4,.03,.08]],[[-12.6,27.2,-.5,.24],[-12.4,25.6,.1,.24],[-11.6,22.4,.08,.17],[-12,19.6,.03,.08]]];
  const saplings=[[-24.6,44.9,1.5,0,5.2,1.7,.45],[-23.4,17.2,.9,0,3.4,1.2,.35],[-12.2,26.2,.9,0,3.2,1.1,1.25],[-28.4,62.9,.9,0,3.4,1.2,.4],[-17.2,71.9,.9,0,3.4,1.3,.55],[-20.8,67.4,.9,0,3.4,1.2,1.3],[-6.6,95.6,.8,0,2.8,1,.5],[-10.4,8.6,.7,2,1.3,1,.4],[-23.2,35.4,.7,2,1.4,1.1,.5],[-28.2,53.9,.7,2,1.3,1,.45],[-21,58.4,.8,2,1.2,1,.35],[-24.4,76.4,.7,2,1.4,1.1,1.2],[8.4,100,1,2,1.2,1,.5]];
  const oldRopes=[[-9.2,41.4,12.5],[-11.4,97.8,10]];
  const U=l=>l.map(([x,y,...r])=>[X+x,Y+y,...r]);
  return [{id:'scar',...(typeof veteranBase!=='undefined'?veteranBase:{}),mid:X+4,half:44,rim:1.3,over:[.14,.33,X-18,X-9],leans:[[X-10,X+4,Y,.02]],tiers:[{pts:U(TERRACE)},{pts:U(HIGH)}],seed:5,outline:U(outline),lines:lines.map(l=>({...l,pts:U(l.pts),...(l.top!==undefined?{top:Y+l.top}:{})})),bumps:U(bumps),pits:typeof giantBolts!=='undefined'?giantBolts.bumps(bolts):[],faces:[{size:7,out:.40,tilt:.08,soft:1.6,seed:5},{size:17,out:1.1,tilt:.05,soft:2.4,seed:9}],ledges,below,
    brows:brows.map(l=>({...l,pts:U(l.pts),top:Y+l.top})),hollows:hollows.map(c=>({...c,u:X+c.u,v:Y+c.v,floor:Y+c.floor})),holes:holes.map(l=>({...l,pts:U(l.pts),...(l.floor!==undefined?{floor:Y+l.floor}:{})})),stones:U(stones),steps:steps.map(([x,y,e,w,d])=>[X+x,Y+y,e,w,d,.5]),
    burst:U([[26.8,29.7,3.4],[40.6,91.6,3]]),sleepers:sleepers.map(([x,y,n])=>({u:X+x,v:Y+y,n})),crystals:crystals.map(([x,y])=>({u:X+x,v:Y+y})),sign:sign.map(U),glow:[X+33.6,Y+28.5,-7.5],dark:U([[28.2,30.3,-1.1],[29.2,30.4,-2.4],[30.2,30.5,-3.8],[31.2,30.5,-5]]),roots:roots.map(U),saplings:U(saplings),oldRopes:U(oldRopes),
    garden:U(lines[0].pts.map(([x,y,w])=>[x,y,w+3.5])),camps:camps.map(c=>({...c,u:X+c.x,v:Y+c.y})),bolts,door:{u:X,v:Y+100}}];
})();
if(typeof module!=='undefined')module.exports={veteranWalls};
