'use strict';
// HIS HIP: MACHINES AT SUNSET, as numbers (?level=veteran&part=hip): his old belt lies bare across the wound in three broken bands. What the numbers mean: veteran-rock.js. All is told from the first camp: x: metres to the right, y: metres up from its floor; it is turned into the wall's own metres at the end.
// Only rock: what will stand here is told as spots (nothing of it is drawn). BOW: from there the siege bow looks down over the long way: along it a cover is never more than 5 m away.
var veteranPart=typeof veteranPart!=='undefined'?veteranPart:{};
veteranPart.hip=(()=>{
  const X=-237,Y=82,B=typeof veteranPartBase!=='undefined'&&veteranPartBase.hip||{};
  // THE EDGE of the wound: torn; on both sides long tears where the belt went on under the armour.
  const outline=[[-15,-7],[-12.5,-12.5],[-7,-11],[-4,-14.5],[2,-13],[5.5,-10.5],[10,-14],[16.5,-12.5],[18,-7],[23.5,-5],[22,-.5],[26,2.5],[32.5,4.4],[32,6.2],[29.6,9.5],[31.5,14],[36,17.6],[34,22],[35.6,26.4],[41.8,28.2],[41.4,30.6],[35,33.4],[33.6,38],[35.2,42.6],[31.8,47],[33.4,52],[31.6,56],[35.4,59.6],[42,61.6],[41.4,63.6],[34.4,65.4],[31.6,70],[32.4,75.5],[28.4,80.5],[29.4,86],[25.4,90.5],[26.2,96],[20.6,98.5],[20,104],[14.8,105.2],[13.6,110],[9.4,107.6],[6.4,112.4],[2.6,109.4],[-2.5,111],[-6.4,107.4],[-10.4,110.6],[-12.6,105.6],[-17.6,105],[-18.6,99.5],[-24,97.5],[-23.4,91.5],[-28.6,88.6],[-27,83],[-31.4,79.5],[-29.8,74],[-34,70.4],[-33,66],[-36.6,62.6],[-35.4,57],[-31.8,53],[-34.6,48],[-33.4,43],[-37.4,39.4],[-36,34],[-33.8,30.4],[-40.6,28.6],[-41,26.4],[-34.8,24.6],[-32,20.6],[-33,15.5],[-27.6,12.4],[-28.6,7],[-22.6,4.6],[-23,-.6],[-18,-3]];
  // HIS BELT: plates of rock, one beside the other, each with a level back to walk on; from below a roof: one gets past only where it is torn. {top: y of their backs, out, high: metres, of: [x from, x to] ..}.
  const BELT=[{top:3.3,out:1.5,high:2.6,of:[[5.2,11.6]]},{top:7.6,out:1.5,high:3.2,of:[[13.2,19.4]]},{top:12,out:1.6,high:3.2,of:[[21,26.6]]},
    {top:27.2,out:1.6,high:3.2,of:[[-28.4,-20.2],[-17.1,-9.2],[-6.8,.6]]},{top:29.2,out:1.6,high:3.2,of:[[4.6,11.6],[12.6,17.8],[22.4,28.4]]},
    {top:59.2,out:1.4,high:2.9,of:[[4.8,11.4],[12.8,19]]},{top:61.8,out:1.5,high:3,of:[[22.4,30]]}],PLATES=BELT.flatMap(l=>l.of.map(([a,b])=>[a,b,l.top,l.out,l.high]));
  // LARGE FORMS: gullies (in) and ribs (out): [x, y, half as wide, metres].
  const lines=[
    // ---- the long way ----
    // The belt's loop: a rib from the first band up to the second: one goes round it, now on this side, now on that.
    {pts:[[25,13,1.6,.4],[25.4,16,1.8,2.2],[25.2,21,1.8,2.5],[24.8,25,1.7,2]],hard:.75},
    // The chimney: two ribs, between them a slot with stones jammed in it.
    {pts:[[17.4,31.6,1.6,.6],[17.2,36,1.8,2.4],[16.8,42,1.8,2.6],[16.4,46,1.6,1.2]],hard:.75},{pts:[[26,31.6,1.6,.6],[25.6,36,1.8,2.4],[25,42,1.8,2.4],[24.4,45,1.5,.8]],hard:.75},{pts:[[21.8,31.4,2.1,-.3],[21.4,35,2.2,-1.5],[20.8,42,2.2,-1.7],[20.4,46,2.2,-1]],hard:.7},
    // A rib beside the camp under the bow.
    {pts:[[15.6,76.4,1.4,.8],[15.2,80,1.6,2.2],[14.8,84,1.4,1.4]],hard:.75},
    // ---- the quick way ----
    // The buttress over the start; the gap the tipping plate lies over; the crack beside the wheel; the slab under the camp.
    {pts:[[-3,3,2.6,.4],[-5.2,8,2.9,1.9],[-7.8,11.6,2.9,2.1]],hard:.65,top:12.2},{pts:[[-21.4,8,3.4,-1.2],[-21.8,14,4,-3.2],[-22,19,3.8,-2.8],[-22.4,22.4,3,-.8]],hard:.75},{pts:[[-10.2,36.8,1.4,-.8],[-10.6,40,1.5,-2],[-11.6,45,1.5,-1.8],[-12.6,47.6,1.4,-.6]],hard:.75},
    {pts:[[-31,37.4,1.8,-.8],[-30.4,41,1.9,-1.7],[-27,45,1.9,-1.2]],hard:.7},
    // Over the roof: a prow of rock; from there the bow looks down.
    {pts:[[0,73.6,2.2,.5],[0,78,3.4,2.6],[0,82,4.3,4.2],[0,88,4.4,4.4],[.2,92.4,3.4,2]],hard:.78},
    // The groove past it, up to the top.
    {pts:[[-10,67,1.9,-.6],[-12,72,2,-1.6],[-12.6,79,2,-1.8],[-12.4,88,2,-1.9],[-9.6,94,2,-1.2]],hard:.65},
    // ---- the hidden way ----
    // The split between the fins and the roof.
    {pts:[[3.4,60.6,1.7,-.8],[5,64,1.8,-2.6],[6.8,70,1.8,-2.8],[7.4,73.4,1.6,-1.4]],hard:.75}];
  const bumps=[/* the belt's buckle: a great boss, its middle sunk */[11.6,19,5.8,5.6,2.8],[11.6,19,2.7,2.7,-1.7],[-20,38,9,4.6,-1.8],/* a belly over the second band */[-24,30,8,2.6,.9],[8,51,6,5,1.4],[28.4,71,4.6,6,.8],[-23,58,7,5,1.1],[-20,82,6,7,1.4],[4,-7,8,5,.9],[9,37,5,9,-.6]];
  // A TIER: over the third band all of the wall stands further back.
  const BAND3=[[-17,56.2,2.4],[-11,56.5,3],[1,57,2.8],[5,59,1.6],[19.8,59.4,1.6],[22,61.6,1.6],[30,62,1.6]];
  const F=(x,y,w,d,o={})=>({u:X+x,v:Y+y,w,d,run:14,...o}),T=(pts,o={})=>({u:X+pts[0][0],v:Y+pts[0][1],w:2,d:pts[0][2],run:15,pts:pts.map(([x,y,d])=>[X+x,Y+y,d]),...o});
  const ledges=[
    F(0,0,4.8,3.4,{run:22,keep:2.6}),
    // Behind each plate of the belt he is cut in a little: there one stands well. (The camp's: wider.)
    ...PLATES.map(([a,b,y])=>T([[a+.3,y,a===22.4?1.9:.9],[b-.3,y,a===22.4?1.9:.9]],{run:6,keep:2.3,soft:.8,rough:.05})),
    F(28.2,17.4,1.9,1.6,{run:7,soft:2.1}),F(30.8,23.2,1.5,1.5,{run:6,soft:1.6}),F(21.8,22.4,1.7,1.6,{run:7,soft:2.1}),
    // Where a piece of the belt is gone, a narrow edge is left: there one comes up, and goes over from the one way to the other.
    F(20.1,28.7,1.7,1.1,{run:5,soft:1}),F(-18.6,27.1,1.1,1.1,{run:5,soft:1}),F(20.7,60,1.3,1.1,{run:5,soft:1}),
    // In the tears the belt goes on, narrow, to its end.
    T([[30,29,1.7],[35,29.3,1.2],[39.6,29.6,1.4]],{run:5,soft:1.8}),T([[30,61.7,1.6],[35,62,1.2],[39.8,62.4,1.4]],{run:5,soft:1.8}),T([[-39,27.2,1.4],[-34,27.2,1.2],[-28.4,27.2,1.4]],{run:5,soft:1.8}),
    // The middle of the face, between the ways: whoever likes goes here; over the split; the nest.
    F(12.6,43.4,1.8,1.6,{run:7,soft:2.1}),F(11.8,51.4,1.7,1.6,{run:6,soft:2.1}),F(11,66.4,1.7,1.6,{run:6,soft:2.1}),F(-30,60.4,1.8,1.8,{run:4,soft:1.8}),
    // The jammed stones.
    F(21.7,35.2,1.5,1.9,{run:5,keep:2.3,soft:.8,out:.8,rise:1.6}),F(21.1,41.2,1.5,1.9,{run:5,keep:2.3,soft:.8,out:.8,rise:1.6}),F(20,46.8,2.4,1.9,{run:8}),
    // Slabs one over the other, each standing out: round its end one goes on.
    F(26,51.8,2.6,1.7,{run:6,out:.9,rise:2.6,soft:1.8}),F(19.8,56.4,2.4,1.5,{run:8,out:1.2,rise:2.2,soft:1.8}),
    // Behind the fins.
    F(25.4,67.2,1.6,1.7,{run:7,soft:2.1}),F(20.2,73,1.7,1.7,{run:7,soft:2.1}),T([[17.4,79.6,2],[20,79.6,3],[23.6,79.8,2.6]],{run:9,keep:2.6}),F(12.8,86.6,1.8,1.7,{run:7,soft:1.8}),F(7.6,93,1.8,1.7,{run:7,soft:2.1}),
    // ---- quick ----
    F(-9.8,12.6,2.4,2,{run:9}),F(-15.2,17,1.8,1.7,{run:7,soft:1.8}),F(-28,18.4,1.8,1.7,{run:6,soft:1.8}),
    F(-9.4,35.4,2.2,1.9,{run:8,soft:2.1,rough:.1}),F(-31,36,2.2,1.9,{run:7,soft:2.1}),F(-19.6,46.8,2.6,1.7,{run:8}),F(-14.4,51.8,1.6,1.4,{run:6,soft:1.8}),
    // The camp under the roof.
    T([[-18,56.3,1.8],[-13,56.5,3],[-8,56.6,3.4],[-3,56.6,3],[1,56.8,1.8]],{run:8,keep:3}),
    // Over the roof: who comes up through the cleft stands on it.
    F(-9.5,66.2,9.5,1.6,{run:8,keep:2.2}),F(-11.6,74.4,1.7,1.5,{run:7,soft:2.1}),F(-12.4,83.2,1.6,1.4,{run:7,soft:2.1}),F(-10.2,92.4,1.8,1.6,{run:7,soft:2.1}),
    // ---- hidden ----
    F(2.6,28.8,1.8,1.6,{run:5,soft:1.8,out:1.3,rise:2}),F(5.4,45.4,2,1.8,{run:8}),F(7,73.4,1.6,1.6,{run:6,soft:1.8}),
    // The top: a broad balcony.
    T([[-10,98.8,1.9],[-4,99.7,3],[0,100,3.6],[5,100,3.4],[9.5,99.4,2]],{run:14,keep:3})];
  const below=[F(-5,-7,2,2.2,{soft:4}),F(8,-9,2.2,2.4,{soft:4})];
  // ROOFS: over the left end of the second band; over the wheel's gap; over the camp, of four torn plates, each a little over the next: one gets past only where a block broke out of the third (holes: THE CLEFT). And the belt's plates.
  // (NOT: from there to there it is no roof: deep in the rock.)
  const NOT=(a,b,y)=>[[a,y,-3],[b,y,-3]],brows=[{pts:[...NOT(-60,-37.6,32),[-36.8,32,1.6],[-28.6,32.2,1.8],[-27.4,32.2,1.4],...NOT(-26.6,60,32.2)],top:36},{pts:[...NOT(-60,-27,32.4),[-26,32.4,1.5],[-18,32.6,1.5],[-15.8,32.8,.9],...NOT(-15,60,32.8)],top:33.9},
    {pts:[...NOT(-60,-28,43.2),[-26.8,43.4,1.4],[-23,43.4,1.7],[-16,43.6,1.7],[-14.2,43.4,1.2],...NOT(-13.4,60,43.4)],top:46.8},...[[-60,-21.6,64.9,3.7,67],[-22.6,-14,64.3,3.4,65.9],[-15,-3.4,64.6,2.2,66.2],[-4.4,1.8,65,1.9,67.2]].map(([a,b,y,o,top])=>({pts:[...NOT(-60,a-1,y).slice(a<-50?2:0),[a,y,o],[b,y+.2,o],...NOT(b+.9,60,y)],top})),
    ...BELT.map(({top,out,high,of})=>({pts:[[-60,top-high,-3],...of.flatMap(([a,b])=>[[a-.5,top-high,-3],[a+.4,top-high,out],[b-.4,top-high,out],[b+.5,top-high,-3]]),[60,top-high,-3]],top}))];
  const hollows=[{u:X-9.5,v:Y+61,ru:11.5,rv:4.4,d:1.7,floor:Y+56.5}];
  const FINS=[[23.2,69,-3.6,.8,2.5,2.7],[17.8,74.8,-3.2,.8,2.7,2.7],[14.2,85.2,-2,.8,2.4,2.4],[10.2,88,-1.6,.75,2.2,2.2]];
  // STONES: the belt's studs, and what lies about: behind one he does not sweep one away, and a pick holds in it. [x, y, metres before his smooth surface, half as wide, high, deep].
  // (FACE: how far out each plate is there.)
  const FACE=[0.8,0.9,-0.8,0.1,-0.2,-0.4,-0.6,-1,0.4,0.4,1.3,0.1,0.7,0.3,0.4,0.5,0.1,0.5,0.2,0.4,-0.5,-0.7,-0.4,0.7],stud=([a,b,y,o,h],i)=>[a+(b-a)*(i%2?.8:.2),y-h*.5,FACE[i]-.05,.62,.62,.5],stones=[...PLATES.flatMap((p,i)=>[stud(p,i*2),stud(p,i*2+1)]),[-5.4,57.8,-2,1.2,1.7,1.2],[2.6,.3,-1.3,1,1.3,1.1],/* of the block that broke out of the roof: in the camp under the cleft; one stuck in it, worn by hands */[-12.9,56.9,-2.7,.8,.6,.7],[-11.5,56.75,-1.7,.4,.32,.4],[-10.9,65.1,-4.4,.5,.34,.55],
    // THE FINS: plates of rock on edge, torn up as the armour went: behind each of them one is out of the bow's sight.
    ...FINS];
  // THE WAYS BEHIND THE PLATES: [x, y, metres before his smooth surface, how wide].
  const holes=[{pts:[[-6.8,14.6,3,1],[-4.8,15,-2.2,1.25],[-2.4,16.4,-4.4,1.7]],floor:13.3},{pts:[[-2.4,16.4,-4.4,1.7],[-.4,21,-4.8,1.9],[1.4,26,-4.6,1.8],[2.4,29.8,-3.4,1.6],[2.6,30.4,2.4,1.4]]},
    {pts:[[5.6,46.7,2,1.3],[4.4,47.6,-2.6,1.7],[2.4,52,-4.2,1.8],[1.6,56.8,-4.6,1.7],[1.8,58.8,-3.6,1.6],[2.2,59.2,1.4,1.5]],floor:45.5},
    {pts:[[7.8,74.8,-1.6,1.4],[9.2,75,-5,1.6],[12.2,77.5,-6.5,2.1],[14.8,79.3,-6.4,1.9],[17.6,81.2,-5,1.6],[18.8,81.3,-1.6,1.5]],floor:73.5},
    // THE CLEFT through the roof over the camp: he throws nobody any more here (veteran-frame.js, CALM). A block broke out of the torn plate long ago, from its lip to the wall; what is left of it lies in the camp (stones).
    {broken:.25,pts:[[-10,63.5,-5.9,.5],[-9.8,65,-5.7,1],[-9.6,67.4,-5.6,1.2]]},{broken:.3,pts:[[-9.9,63.8,-4.4,.6],[-9.6,65.2,-4.2,1.05],[-9.3,67.2,-4,1.25]]},{broken:.3,pts:[[-9.7,63.9,-2.9,.7],[-9.4,65.3,-2.7,1.1],[-9.1,67,-2.4,1.35]]},{broken:.35,pts:[[-12.2,65.7,-2.3,.45],[-10.7,66.3,-2.9,.8]]}];
  const steps=[[-2.4,18.8,.9],[1.1,22.6,.9],[3.6,51.2,.9],[.9,55,.9],[10.6,75.4,1],[14.1,77.6,1]].map(([x,y,w])=>[x,y,y>70?-6.5:-4.6,w,1.9]);
  // CAMPS, as on the map.
  const camps=[{x:0,y:0,name:'his hip'},{x:25,y:29.2,name:'the belt'},{x:-8,y:56.6,name:'under the roof'},{x:21,y:79.7,name:'behind the fins'},{x:1.5,y:100,name:'the top'}];
  // WHERE WHAT IS PLANNED FITS: for the level editor. [name, x, y, why].
  const spots=[
    ['Siege bow',0,84.6,'turn 35: on its prow it looks down over the fins, the long way from y 66 to 90; the quick way passes beside it out of its sight; behind each fin and in the camp one is safe'],
    ['Lying wheel',-20.2,36,'rest -1: over the blown out gap; one gets on at the ledge right of it (-9.4, 35.4), off at the left one (-31, 36). Without it: up the crack at x -11, round the roof, harder'],
    ['Tipping plate',-21.6,17.6,'over the deep gully, between the ledges at -15.2 and -28. Without it: up to the torn place in the belt at x -18.7'],
    ['Armour crab',3,33.4,'turn 0, long 10: the bare face between the belt and the ledge at (5.4, 45.4): 6.4 m free to each side. Without it: 16 m without a rest'],
    ['Chain',6,67.4,'over the split between the ledge over the roof (-1, 66.2) and the one at (11, 66.4): a bridge falls down here'],
    ['False stone',14,69.6,'in the bare face left of the fins: just where one would like to rest'],
    ['Spikes',8.4,29.2,'on the second band, between two torn places: one runs past them'],
    ['Thief bird',-30,60.6,'its nest: a ledge under the great roof, far from every way'],
    ['Shield beetle',-22,80,'the bare face left of the groove, 9 m wide'],
    ['Old mine',11.6,19,'in the sunk middle of the great buckle: seen from the start'],
    ['Tendons',13.8,30.2,'from the second band up to the ledge at (12.6, 43.4)'],
    ['Siege arm',8,59.4,'on the third band: it throws one over the split, up to (7, 73.4)'],
    ['Slide rope',26,62.4,'aside -20, down 16: from the third band down to the ledge at (5.4, 45.4)'],
    ['The last rivet',-4.6,17.4,'the loose plate before the first way behind the plates'],
    ['Blue crystals',39,62.4,'in the ends of the long tears, where the belt goes on under the armour: here, (39, 29.8), (-38.5, 27.4)'],
    ['The big bird',1.5,100,'the top: free air before it']];
  // THE ARMOUR round it (veteran-armour.js): plates slipped at its sides, two over its upper end, three hanging under it. loose: the last ones that still hang before him: behind them the hidden way goes.
  const armour={rock:B.armour,look:'C',area:[X,Y+53,112,86],seed:4,
    put:[[-56,30,21,28,.24,.9,.35],[-55,-34,20,27,-.19,1.1,.4],[57,-32,21,28,.17,.8,.4],[58,36,20,26,-.27,1,.3],[-14,80,20,24,-.15,.9,.35],[28,79,20,24,.18,1.3,.3],[3,-93,21,27,.07,1.6,.5,.8],[-24,-90,19,26,.3,2.4,.5,1],[27,-92,19,26,-.3,2.8,.5,1]],
    loose:[{u:X-4.6,v:Y+17.4,w:5.6,h:7.4,off:2.9,turn:-.16,roll:.09,lean:.04,slit:[.3,.4,2.4]},{u:X+3.6,v:Y+53.6,w:5.4,h:7,off:2.7,turn:.12,roll:-.07,lean:.03,slit:[-.4,-.6,2.6]},{u:X+12.2,v:Y+78.4,w:5.6,h:6.6,off:1.9,turn:.18,roll:.12,lean:.02,slit:[.2,-.4,2.2]}],
    roots:[[[[X-52,Y+12],[X-47,Y-8],[X-53,Y-30],[X-48,Y-52]],.6],[[[X+49,Y+6],[X+53,Y-14],[X+47,Y-34],[X+52,Y-56]],.55]]};
  const U=l=>l.map(([x,y,...r])=>[X+x,Y+y,...r]),up=l=>({...l,pts:U(l.pts),...(l.top!==undefined?{top:Y+l.top}:{}),...(l.floor!==undefined?{floor:Y+l.floor}:{})});
  const list=[{id:'hip',...B.wall,mid:X,half:44,rim:1.3,over:[.5,.42,X-4,X+8],tiers:[{pts:U(BAND3)}],seed:11,outline:U(outline),lines:lines.map(up),bumps:U(bumps),faces:[{size:6.5,out:.42,tilt:.10,soft:1.5,seed:11},{size:15,out:1,tilt:.06,soft:2.2,seed:17}],ledges,below,brows:brows.map(up),hollows,holes:holes.map(up),stones:U(stones),steps:steps.map(([x,y,e,w,d])=>[X+x,Y+y,e,w,d,.5]),
    camps:camps.map(c=>({...c,u:X+c.x,v:Y+c.y})),door:{u:X,v:Y+100},name:'His hip',light:{k:.36},armour,
    spots:spots.map(([name,x,y,why])=>({name,u:X+x,v:Y+y,why})),
    burst:[],sleepers:[],bolts:[],crystals:[],pits:[],roots:[],saplings:[],oldRopes:[]}];
  // (Its worn edges: veteran-part-hip-look.js. Not enumerable: a wall goes to the workers, a function cannot.)
  Object.defineProperty(list[0],'hang',{value:(level,q)=>{if(typeof hipEdges!=='undefined')hipEdges(level,q);if(typeof ownLight!=='undefined')ownLight(level,q,{k:.13,stand:.22});}});Object.defineProperty(list[0],'before',{value:q=>hipEdges.before(q)});// JERKS: veteran-frame-play.js: open
  return list;
})();
if(typeof module!=='undefined')module.exports={veteranPart};
