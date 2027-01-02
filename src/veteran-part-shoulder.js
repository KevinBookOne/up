'use strict';
// HIS SHOULDER: THE WATCH TOWER, as numbers (?level=veteran&part=shoulder). What the numbers mean: veteran-rock.js; the form: W/paths/frame/handin/form.txt. His smooth surface there: veteran-part-shoulder-base.js.
// Where: on his left shoulder lies a boulder as large as a tower: 106 m wide, 140 m high, its face as good as flat, its top level. In the wars it was his watch tower: soldiers lived on it. To its right, 100 m off, his arm swings with the great wheel on it; over it his head.
// All is told from the first camp: x: metres to the right, y: metres up from its floor; it is turned into the wall's own metres at the end.
var veteranPart=typeof veteranPart!=='undefined'?veteranPart:{};
veteranPart.shoulder=(()=>{
  const X=878,Y=1489,B=typeof veteranPartBase!=='undefined'?veteranPartBase.shoulder:{};
  // THE EDGE of the wound, round about: torn: bays and tongues.
  const outline=[[-13,-6],[-10.5,-10.5],[-6,-9],[-2.5,-12],[3,-10.5],[6.5,-12.5],[11,-9],[15,-10.5],[16.5,-4.5],[20.5,-2],[19.6,3],[23.5,6.5],[22.8,11],[26.4,14.5],[25,19.5],[29.5,23.5],[28.6,27.5],[31.6,31.5],[30.2,36],[32.8,40],[30,44.5],[31.4,49.5],[28.6,53],[30.6,58.5],[27.6,62.5],[30.8,67],[35,69.5],[34.2,71],[30.6,73],[32.4,78],[30.4,83.5],[31.8,88.5],[28,92.5],[29,97],[24.2,100.5],[25.4,105],[20.6,108.5],[21.4,113],[17,116.5],[18.4,120.5],[13.6,123],[14,128],[11.4,132.5],[9.4,141],[6.6,137.6],[1.5,139.6],[-2.6,138],[-4.6,142.6],[-7.8,136.4],[-11.6,131],[-10.6,125],[-15.4,122.5],[-14.6,117.5],[-20.8,114.5],[-19.8,110.5],[-26.2,107.5],[-25.4,102],[-30.2,98.5],[-29.6,92.5],[-33,88.5],[-38,87.4],[-37.6,85.8],[-31,83.4],[-29,79],[-32,74.5],[-29.6,69.5],[-33,65],[-31.4,59.5],[-34.4,55.5],[-31.4,51],[-33,45.5],[-30,41.5],[-31.8,36.5],[-29.2,31.5],[-31,26.5],[-27.2,23],[-28.2,18],[-23.6,14.5],[-24.4,9.5],[-19,6],[-19.6,1],[-15.2,-1.5]];
  // LARGE FORMS: gullies (in) and ribs (out): [x, y, half as wide, metres].
  const lines=[
    // ---- the long way, on the left
    // The gully where the soldiers' ladder stood: from the first camp up to the first huts.
    {pts:[[-8,.5,2.8,-.8],[-13,4,3.4,-2.4],[-17,9,3.4,-2.8],[-17.6,14.5,3.2,-2.4],[-17.6,19.5,3.4,-1.2]],hard:.6},
    // The rib over the first huts' left end.
    {pts:[[-23.4,16.4,1.8,.5],[-24.2,20,2.1,2.2],[-23.6,25.6,2,1.2]],hard:.65},
    // The chimney from the second huts to the camp over them.
    {pts:[[-18.4,26.4,1.6,-.6],[-18.7,29.5,1.6,-3],[-19,34.4,1.8,-2.4],[-20,39.4,3,-1]],hard:.8},
    // THE FLAKE: a slab of him that has come loose and leans before the wall; its head is flat: one stands on it 5 m before the wall.
    {pts:[[-14,30.5,2.6,.2],[-14.4,35.5,3,2.2],[-14.8,41,3.3,4],[-15,46,3.4,4.9]],hard:.7,top:46},
    // The rib at the cornice's end.
    {pts:[[-27,50.6,1.7,.3],[-26.6,53.6,2,1.9],[-25,57,2,1.2]],hard:.65},
    // The slanting gully, up to the great terrace.
    {pts:[[-23.6,59,2.6,-.8],[-26,64.5,2.9,-2.8],[-25.6,71,2.8,-2.8],[-23,77.4,2.6,-1.4]],hard:.6},
    // The chimney over the great terrace.
    {pts:[[-15.4,80.4,1.6,-.8],[-15.7,84.5,1.7,-3],[-15.3,90,1.7,-2.4]],hard:.8},
    // ---- between them: the deep cleft, half way up: it parts the long way from the quick one; in it the way round the roof
    // The nose under the great roof: it leans out, more and more, up to the cleft.
    {pts:[[4.8,70.8,2.8,0],[4.8,74,2.8,1.2],[5,77,2.6,2.2]],hard:.45,top:76.4},
    {pts:[[-8,50.5,2.4,-.5],[-8.6,57,3.4,-3.2],[-8.4,66,3.9,-4.2],[-7.8,75,3.4,-3.4],[-7.6,79,3,-2]],hard:.7},
    // ---- the quick way, in the middle
    // The buttress: from the first camp up to the clock.
    {pts:[[4.4,2,2.2,.3],[5.6,7,2.4,1.7],[7.4,12.5,2.6,2.6],[8.4,16.8,2.7,2.7]],hard:.7,top:16.8},
    // The prow, up to the camp in the middle.
    {pts:[[9.6,46,2.4,.4],[9.7,51,2.8,2],[9.4,57,3,2.6]],hard:.7},
    // THE GULF over the great terrace: here a weight shall swing on its chain. Its right corner is the hard way without it.
    {pts:[[2,83,3.8,-.8],[2,87.5,4.7,-3.6],[2,95,4.7,-3.8],[2,101,3.8,-1.4]],hard:.8},
    {pts:[[8.8,81.6,1.8,.3],[9.1,87,2.1,1.7],[9,95,2.2,2],[8.8,101,2,1.2]],hard:.65},
    // The last tooth.
    {pts:[[6.4,104,2,.3],[4.8,110,2.6,2],[3,118,2.8,2.4],[2,123,2.6,2]],hard:.6},
    // ---- the hidden way, on the right
    // The corner one has to look round.
    {pts:[[13,12,1.8,.3],[13.3,18.5,2,1.7],[13,26,1.9,.9]],hard:.6},
    // THE SMALL TOWER: a pillar of its own beside the great terrace, its head level.
    {pts:[[20.6,55,4.6,.1],[20.6,63,5.4,1],[20.8,74,5.8,2.2],[21,84,5.8,3],[21.2,89.8,5.6,3.2]],hard:.78,top:89.8},
    // The crack from the ledge over the bell; the one beside the banner's place.
    {pts:[[23.6,55,1.5,-.5],[22.8,61,1.6,-2.6],[21.6,69,1.6,-2.4]],hard:.8},
    {pts:[[26.7,75,1.5,-.6],[27,81,1.5,-2.6],[26.8,88.6,1.5,-2]],hard:.8}];
  // Soft ones: [x, y, half as wide, half as high, metres].
  const bumps=[[-24,42,5,4,.8],[16,8,7,8,.9],[-9,24,5,9,1],[-2,112,8,8,1.2],[12,110,5,8,-.9],[-3,57,4,6,.9],[17,30,4,6,.7]];
  // THE GREAT TERRACE: here the upper half of his boulder lies farther back than the lower one: it goes across to the small tower. [x, y of its floor, how deep].
  const TERRACE=[[-29,78.8,2.6],[-20,78.6,5.2],[-10,78.8,5.4],[-2,79.3,5.4],[8,79.3,5],[11.5,79.4,4]];
  // FLOORS: [x, y, half as wide, metres deep, what else].
  const F=(x,y,w,d,o={})=>({u:X+x,v:Y+y,w,d,run:12,...o}),T=(pts,o={})=>({u:X+pts[0][0],v:Y+pts[0][1],w:2,d:pts[0][2],run:12,pts:pts.map(([x,y,d])=>[X+x,Y+y,d]),...o}),small={run:6,soft:1.2},hut={run:7,keep:4,soft:1.4,rough:.14};/* (room for a hut: 4 m high) */
  const ledges=[
    F(0,0,5,4,{run:16,keep:3}),
    // THE LONG WAY: where they lived: five places wide and deep enough for a hut; between them 8 to 10 m of rock, each piece another kind, with one small rest.
    F(-8.4,3.6,1.1,1.1,small),F(-14.4,6.6,1.5,1.5,small),
    T([[-21.4,14.6,3],[-18,14.6,4.2],[-13,14.6,4.2],[-10.6,14.8,2]],{...hut}),
    F(-24.6,20.8,1.3,1.3,{...small,out:.4}),
    T([[-26.8,26,2.2],[-24,26,3.8],[-19.6,26,3.8],[-17,26.1,2.2]],{...hut}),
    T([[-28.4,35.2,2.4],[-24,35.2,4.2],[-19,35.2,4.2],[-16.6,35.3,1.6]],{...hut}),
    F(-15.4,40.8,1.3,1.2,small),
    T([[-18,46,.2],[-17,46,3.6],[-16.2,46,4.8],[-13.8,46,4.8],[-12.9,46,3.6],[-11.8,46,.2]],{keep:.6,run:2.6,soft:1,rough:.12}),
    // (The cornice: a belt of harder rock: before it nothing, over it a bulge.)
    T([[-27.6,50.2,1.4],[-22,48.6,1.2],[-18.4,47.4,1.3]],{run:6,keep:2.2,out:.8,rise:4,soft:1.4}),
    T([[-26.4,57.6,2.4],[-23,57.5,4],[-18.4,57.5,4],[-15.6,57.7,2]],{...hut}),
    F(-26.6,64.6,1.5,1.5,small),F(-25.2,71.6,1.5,1.5,small),
    T(TERRACE,{keep:.6,run:2.6,soft:3,rough:.14}),
    F(-16.2,85.4,1.2,1.4,small),F(-13.6,91.4,1.7,1.6,{run:7}),
    T([[-24.6,99.3,2],[-21.6,99.2,4],[-15,99.2,4.2],[-12,99.4,2.4]],{...hut}),
    // (The broken stair: up to the right, before the wall.)
    T([[-10.8,101.2,1.3],[-4.4,105.4,1.3]],{run:6,keep:2.2,out:.6,rise:3,soft:1.4}),F(-6.8,113.6,1.7,1.6,{run:7}),
    // THE QUICK WAY: the buttress' head; the floor under the clock; the ledge over it.
    T([[6.2,16.8,.3],[7,16.8,2],[8.4,16.8,2.6],[9.8,16.8,2],[10.8,16.8,.3]],{keep:.8,run:3,soft:1,rough:.12}),
    T([[-5.4,20,.9],[.5,19.6,2],[6,19.8,1.4]],{run:6,keep:2,soft:1.4}),F(-2,37.8,2.4,1.9,{run:8}),
    // (On the clock's left rim: half way up beside it.)
    F(-8.6,29.2,1.2,1.2,small),
    // The groove of a strap that held his armour: a ramp under a long roof.
    T([[-.4,39.2,1.1],[4.6,42,.9],[10,45.2,1.2]],{run:5,keep:2.3,out:1.1,rise:3.4,soft:1.4}),
    T([[4.4,58.7,2],[7,58.7,4],[12.6,58.7,4],[15.2,58.9,2]],{...hut}),
    // Under the roof, a broad floor that stands out: from here up the cleft, to the great terrace.
    T([[-3.6,70.6,1.5],[-1,70.1,1.2],[3,69.9,.9],[10,69.9,.9],[13,70.4,.7]],{run:8,keep:2.2,out:2.2,rise:6}),
    // (Round the roof, in the cleft: small rests.)
    F(-8.4,59.4,1.5,1.5,small),F(-9.6,64.8,1.4,1.4,small),F(-7,70.2,1.5,1.5,small),F(-9.2,74.6,1.3,1.3,small),
    // Beside the gulf, one on each side, at one height; the beam over it.
    F(-5.6,90.6,1.4,1.5,small),F(9.2,90.8,1.3,1.3,small),
    F(8.8,102.8,2.2,1.6,{run:7}),F(4.6,113.2,1.3,1.3,small),
    // THE HIDDEN WAY: a belt so narrow that one takes it for a seam, round the corner; before the crack; over the bell; under the banner; the small tower's head.
    T([[11.4,17.6,.9],[16,20,.85],[20.4,23.2,.9]],{run:4,keep:2.2,out:.5,rise:3,soft:1.2}),F(22.8,25.2,1.8,1.7,{run:7}),
    F(17.6,38.6,4.4,2.6,{run:9}),
    T([[17.6,53.2,1.2],[20,53.4,1.8],[25,53.6,2]],{run:8,soft:1.4}),F(22.4,63.4,1.1,1.2,small),
    T([[17.4,73.4,1.2],[21,73.4,1.8],[26.6,73.6,1.6]],{run:7,soft:1.4}),F(27.2,81.4,1,1.2,small),
    T([[16,89.8,.4],[17.2,89.8,3],[24.6,89.8,3],[26.2,89.8,.8]],{keep:.8,run:3,soft:1.2,rough:.12}),F(14.8,96.6,1.6,1.4,{run:6}),
    // The top: broad: the watch: a balcony over all of it.
    T([[-9,123.4,2],[-5,124,4],[0,124,5],[6,124,4.4],[10,123.6,2]],{run:9,keep:4})];
  const below=[F(-6,-5.6,2.4,2),F(8,-6.6,2.6,2.2)];
  // ROOFS and what is blown out under them.
  const brows=[
    /* the strap's groove */{pts:[[-1,43.4,.9],[5,46.6,1],[7.6,48.2,.5]],up:4},
    /* the great roof; a cleft goes through it (holes) */{pts:[[-3.4,78.2,1.8],[1,78.4,2.7],[6,78.4,2.7],[12.6,78.6,1.9]],top:79.3},
    /* where the banner shall hang */{pts:[[16.4,88.4,1],[20,88.5,1.3],[24,88.4,1.1]],top:89.8},
    /* the beam over the gulf */{pts:[[-2.6,101.2,1.4],[2,101.6,2.2],[6.6,101.4,1.6]],top:102.8}];
  const hollows=[
    /* THE CLOCK's place: round, 17 m across, flat behind */{u:.5,v:28.3,ru:9,rv:8.8,d:1.5,floor:19.6},
    /* the bell's */{u:17.6,v:43.4,ru:5.2,rv:5.4,d:4,floor:38.6},
    /* under the great roof */{u:4.6,v:74.1,ru:9.6,rv:4.6,d:1.9,floor:69.9},
    /* a cave: somebody has lived in it for long */{u:-25.6,v:87.6,ru:4.6,rv:3.7,d:3.4,floor:85},
    /* under the small tower's head */{u:20.8,v:81.6,ru:4.4,rv:7.4,d:1.2,floor:75.4}];
  // STONES on the broad floors: behind one he does not sweep one away, and a pick holds in it. [x, y, metres before his smooth surface, half as wide, high, deep].
  const stones=[[-12.2,15.4,-2.4,1.1,1.6,1.1],[-17.4,26.8,-2,1,1.5,1],[-27,36,-2,1.1,1.7,1.1],[-16.4,58.3,-1.8,1,1.6,1],[-14.4,46.8,3,.9,1.5,1],[-11,79.6,-3.4,1.4,2,1.4],[10.6,80.2,-3,1.2,1.8,1.2],[-23,100,-2,1.1,1.6,1.1],[24.4,90.5,1,1,1.4,.9],[7.6,124.8,-2.2,1.2,1.7,1.2],
    /* of the block that broke out of the great roof: on the floor under the cleft; one stuck in it, worn by hands */[8.2,70.5,-.4,1.1,.85,.9],[1.9,70.3,.2,.7,.55,.6],[7,70.1,.7,.4,.3,.4],[6.3,77.3,-1.7,.55,.38,.6],
    /* beside each camp's fire: one holds on to it with a pick while one lights it and he moves (at most .75 m from the fire: frame/checks/camps.js) */[2.3,.8,-4.2,1,1.5,1],[13.3,59.4,-2,1,1.5,1],[-16,100,-10,1,1.5,1],[1.9,124.8,-8.6,1.1,1.6,1.1]];
  // THE WAY INSIDE, behind the skin on the right: in at a crack, up a chimney, a window into the bell's place, out over it. [x, y, metres before his smooth surface, how wide].
  const holes=[{pts:[[23.6,26.6,1.6,.9],[25.4,26.8,-2.8,1.1],[26.6,27.4,-5.6,1.7]],floor:25.4},{pts:[[23.8,28.4,1.4,.65],[25.5,28.6,-2.9,.9],[26.6,28.4,-5.6,1.5]],floor:25.4},
    {pts:[[27,28,-6.4,2.3],[27.4,34,-6.9,2],[27,41,-7,2],[26.6,48,-6.6,2],[26,54.6,-4.4,1.9],[25.4,55.6,1.6,1.7]]},{pts:[[27,40.4,-7,1.5],[22.6,40.6,-3.6,1.5]],floor:39.2},
    // THE CLEFT through the great roof: from his hip up nothing throws one past it. A block broke out of it long ago: a jagged crack up the nose under it, open to the front; what is left of it lies on the floor below (stones).
    {broken:.2,pts:[[4.5,75.2,-1.9,.35],[5.3,77,-1.2,.85],[5,78.8,-.8,1.05],[4.8,80.6,-.2,1.15]]},{broken:.25,pts:[[4.5,75.4,-1.2,.4],[5.3,76.9,-.3,.9],[5,78.9,.4,1.05],[4.8,80.4,1.1,1.15]]},{broken:.3,pts:[[5.3,76.9,1,1],[5,79,1.7,1.15],[4.8,80.4,2.4,1.25]]},{broken:.3,pts:[[5.2,77.2,2.4,1.1],[4.9,79,3.2,1.3],[4.8,80.4,3.9,1.4]]},
    // (Where its corner went: the lip is broken to the right, too.)
    {broken:.35,pts:[[6.9,78.5,2,.5],[5.8,79.5,1,.75]]}];
  // (Its floors: now on this side, now on that.)
  const steps=[[28.8,30.6],[25.4,35.2],[28.6,39.4],[25.2,44.2],[28,49.2]].map(([x,y])=>[x,y,-7,1.15,1.9]).concat([[25.8,53.6,-3.35,1.7,1.25]]);
  const camps=[{x:0,y:0,name:'the foot of the watch tower'},{x:-22.4,y:35.2,name:'the huts'},{x:9.8,y:58.7,name:'the middle of the tower'},{x:-18,y:99.2,name:'the high huts'},{x:0,y:124,name:'the watch'}];
  // LANTERNS where the ways part (veteran-part-shoulder-look.js): on the buttress' head (straight up: the clock, right: the hidden belt), under the great roof's left end (round it through the cleft), on the great terrace (left: the long way, right: the gulf), where the hidden way comes out.
  const lamps=[[7.2,16.8],[-1.8,70.2],[-9,78.8],[10,102.8]];
  const U=l=>l.map(([x,y,...r])=>[X+x,Y+y,...r]);
  // HIS ARMOUR round it (veteran-armour.js): what still hangs on this shoulder: torn off to both sides, two plates over its upper edge.
  const armour={rock:B.armour,look:'C',seed:3,area:[X,Y+65,64,95],put:[[-52,27,21,28,.2,.9,.35],[-51,-39,20,27,-.17,1,.45],[52,-33,21,28,.16,.8,.4],[54,31,20,26,-.24,1,.3],[-15,91,20,24,-.14,.8,.35],[25,92,20,24,.17,1.1,.35]]};
  // PLACES that fit what is planned here (docs/concepts/giant-veteran/maps.js); drawn nowhere: [name as in the plan, x, y, why just here].
  const spots=[
    ['Huts',-18,14.6,'the first huts: level, 8 m wide, 4 m deep, 4 m of room over it'],['Huts',-22.4,26,'the second: 7 m wide, 4 m deep'],['Huts',-22.6,57.5,'the third, over the cornice: 9 m wide, 4 m deep'],['Huts',-19,78.7,'the great terrace: 11 m wide, 5 m deep: two huts and a fire'],['Huts',-18,99.2,'the high huts, the last ones: 8 m wide, 4 m deep'],
    ['Ladders',-17,10,'in the gully, 8 m, from the small rest up to the first huts; without it one climbs the gully'],['Ladders',-18.8,30.6,'in the chimney, 9 m, from the second huts to the camp over them'],
    ['Clock hands, great bell',.5,28.3,'THE CLOCK: a round place 17 m across, upright, flat behind: a dial of 15 m fits; from the floor under it (6 o\'clock) one is carried to the ledge over it (12); without it one climbs its back or its rim'],
    ['Clock hands, great bell',17.6,48.6,'THE GREAT BELL: hangs from this roof: 10 m wide, 9 m high, 4 m deep; a window from inside the rock lets one out beside it; over it the way goes on'],
    ['Small bell',16.4,25.4,'on a bracket over the narrow belt: seen from the clock and from the flake'],
    ['Watch lamp',-15,46,'on the flake, 5 m before the wall: it sees the camp at the huts, the cornice, the groove and the clock; cover: the cleft, the chimney, the stones on the hut floors'],
    ['Harpoon',-17.6,57.5,'from the third huts over the cleft to the camp in the middle: 22 m, level'],
    ['Iron tick',12.6,64.6,'between the camp in the middle and the great roof: it has under fire the floor under the cleft through the roof; cover: the prow, the stone at the camp'],
    ['Pendulum',2,101.6,'the chain from the beam, 11 m long: it swings over the gulf, 10 m wide, between two stands at one height (90.6); without it one climbs the gulf\'s right corner'],
    ['War banner',20.8,88.8,'the yard under the small tower\'s head, 14 m of cloth down to the ledge at 73.4; without it one climbs the crack to its right'],
    ['The nest mother',-25.6,85,'her cave: 9 m wide, 6 m high, 3.4 m deep, beside the chimney: one hears her before one sees her'],
    ['Thief bird',-6.8,113.6,'the small stand under the top: one has both hands full there']];
  // So high up hardly anything grows: of the grass and of what hangs only a tuft here and there is left, over the great terrace less still. (hang: put in as his part is made; not enumerable: a wall goes to the workers, a function cannot.)
  const hang=(level,q)=>{const K=journeyRock.at(q),lot=(a,b)=>{const h=Math.sin(Math.floor(a)*12.9898+Math.floor(b)*78.233)*43758.5453;return h-Math.floor(h);},bald=(n,x,y,z)=>{if(n!==q.part)return false;const [u,v]=K.uv(x,y,z);return K.shut(u,v)<1.5&&lot(u/1.1,v/2.5)>(v>Y+79?.10:.24);};
    if(typeof giantGap!=='undefined'){const was=giantGap.bare;giantGap.bare=(n,x,y,z)=>bald(n,x*10,y*10,z*10)||was(n,x,y,z);}
    const bare=level.bare;level.bare=(n,x,y,z,...a)=>bald(n,x,y,z)||(bare?bare(n,x,y,z,...a):0);
    if(typeof towerLight!=='undefined')towerLight(level,q);};
  const wall={id:'shoulder',...(B.wall||{}),mid:X,half:41,rim:1.3,over:[.27,.42,X-14,X-3],leans:[],tiers:[{pts:U(TERRACE),soft:3}],seed:7,outline:U(outline),lines:lines.map(l=>({...l,pts:U(l.pts),...(l.top!==undefined?{top:Y+l.top}:{})})),bumps:U(bumps),pits:[],faces:[{size:6,out:.42,tilt:.10,soft:1.5,seed:15},{size:15,out:1,tilt:.05,soft:2.2,seed:19}],ledges,below,
    brows:brows.map(l=>({...l,pts:U(l.pts),...(l.top!==undefined?{top:Y+l.top}:{})})),hollows:hollows.map(c=>({...c,u:X+c.u,v:Y+c.v,floor:Y+c.floor})),holes:holes.map(l=>({...l,pts:U(l.pts),...(l.floor!==undefined?{floor:Y+l.floor}:{})})),stones:U(stones),steps:steps.map(([x,y,e,w,d])=>[X+x,Y+y,e,w,d,.5]),
    burst:[],sleepers:[],bolts:[],crystals:[],camps:camps.map(c=>({...c,u:X+c.x,v:Y+c.y})),door:{u:X,v:Y+124},lamps:U(lamps),name:'His shoulder',more:'The watch tower',light:{k:.8,storm:.5},armour,spots:spots.map(([name,x,y,why])=>({name,u:X+x,v:Y+y,why}))};
  // (early: a trunk as thick as a house lay in his old rock just here: where one now climbs its bark would still be seen on the bare rock, as a dark square under the great roof. Its pieces in the wound are left out.)
  const early=()=>{if(typeof giantRoots==='undefined')return;const was=giantRoots.limbs,gone=(x,y,z)=>{const u=x*wall.s[0]+z*wall.s[1],w=x*wall.n[0]+z*wall.n[1];if(Math.abs(u-X)>42||v0(y))return false;const K=journeyRock.at(wall);return K.shut(u,y)<1&&Math.abs(w-K.base(u,y))<16;},v0=y=>y<Y-13||y>Y+144;
    giantRoots.limbs=(part,...a)=>{const l=was(part,...a);if(!l||part!==wall.part)return l;const o=[];for(let i=0;i<l.length;i+=8){const P=[...l.slice(i,i+8)];if(![0,.5,1].some(k=>gone(P[0]+(P[4]-P[0])*k,P[1]+(P[5]-P[1])*k,P[2]+(P[6]-P[2])*k)))o.push(...P);}return o.length?new Float32Array(o):null;};};
  Object.defineProperty(wall,'hang',{value:hang});Object.defineProperty(wall,'before',{value:q=>towerLight.before(q)});/* JERKS: veteran-frame-play.js: open */Object.defineProperty(wall,'early',{value:early});return [wall];
})();
if(typeof module!=='undefined')module.exports={veteranPart};
