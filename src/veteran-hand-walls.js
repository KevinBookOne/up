'use strict';
// THE WOUND ON THE BACK OF HIS HAND, as numbers (?level=hand): what they mean: veteran-rock.js, veteran-hand-rock.js. All is told along the hand: o: metres aside from its middle line (+: to the right for who climbs the raised hand), b: metres from his wrist towards the fingers.
// The hanging hand is climbed from b 440 up to b 393 (the point where he stops), the raised one from b 364 up to b 457, the top of the back of his hand, under the fingers.
const veteranHandWalls=(()=>{
  const {hangs,raised}=veteranHandBase,Z=82,sheet=q=>(u,v)=>{const a=Math.max(0,Math.min(q.nu-1.01,(u-q.u0)/q.g)),b=Math.max(0,Math.min(q.nv-1.01,(v-q.v0)/q.g)),i=a|0,j=b|0,x=a-i,y=b-j,o=j*q.nu+i;return (q.H[o]*(1-x)+q.H[o+1]*x)*(1-y)+(q.H[o+q.nu]*(1-x)+q.H[o+q.nu+1]*x)*y;},out=sheet(hangs);
  // (o, b) -> [u, v] on the raised hand, on the hanging one.
  const up=(o,b)=>{const p=handRock.toUp(-out(Z-o,-b),-b,Z-o);return [p[2],p[1]];},down=(o,b)=>[Z-o,-b],U=l=>l.map(([o,b,...r])=>[...up(o,b),...r]),r2=l=>l.map(v=>Math.round(v*100)/100);
  // THE EDGE of the wound: torn: bays, tongues, two long tears.
  const outline=[[-23,357],[-17,351],[-11,353.5],[-6,349.5],[1,351],[7,348],[13,351.5],[19,349],[24,354],[22.5,361],[27,367],[24.6,374],[28.5,381],[26,389],[29.6,396],[27,402],[24.4,409],[28.4,415],[33.5,419],[32.6,421.4],[26,424],[27,431],[23.6,438],[26,445],[22.6,450],[20,455],[15,458.5],[9,457.4],[3.6,462],[-2,464],[-7,462.8],[-12.4,467.2],[-18,466],[-23,469],[-26.5,463],[-24,456],[-28,449],[-25.4,441],[-29,433],[-26,426],[-30.5,419],[-36,415.5],[-35.4,413],[-28,410],[-25,402],[-28.6,394],[-26,387],[-29,379],[-25.6,371],[-27.4,364]];
  // LARGE FORMS, as on the back of a hand: a sinew along its middle, a hollow on each side of it, folds across.
  const lines=[
    {pts:[[.5,368,3,.2],[-.5,382,3.4,1.5],[.4,398,3.6,1.9],[-.6,416,3.8,2.1],[.4,434,3.6,2],[-.4,450,3.2,1.2],[0,458,3,.2]],hard:.6},
    {pts:[[-10,366,4,-.8],[-14.5,376,4.6,-2.4],[-14,392,4.8,-3],[-14.6,410,5,-3],[-14,428,4.8,-2.8],[-13,444,4.6,-2.2],[-8,456,4,-1.2]],hard:.55},
    {pts:[[8.6,372,1.8,-.5],[9.4,384,2,-1.8],[9,404,2,-2.2],[9.6,426,2,-2],[9,446,1.9,-1]],hard:.7},
    {pts:[[-24,385,1.5,-.6],[-8,382.6,1.7,-.9],[6,384.6,1.6,-.7],[24,381,1.5,-.8]],hard:.7},{pts:[[-25,405,1.5,-.7],[-6,407,1.7,-.9],[10,404.6,1.6,-.9],[25,406.6,1.5,-.6]],hard:.7},{pts:[[-26,431,1.5,-.7],[-8,428,1.7,-1],[8,430.6,1.7,-.8],[24,427,1.5,-.7]],hard:.7}];
  // Bosses: on the right it bulges twice: up over them goes the quick way.
  const bumps=[[17,389,6.5,5,2.3],[16.4,421,6.5,5.6,2.6],[17.5,439,5,4,1.4],[-22,398,5,7,1.1],[-23,425,5,6,1.2]];
  // FLOORS of the raised hand: [o, b, half as wide, metres deep, what else].
  const F=(o,b,w,d,e={})=>{const [u,v]=up(o,b);return {u,v,w,d,run:12,...e};},ledges=[
    F(0,364,9,3.8,{run:12,keep:2.8}),
    // Left, along the hollow: from each one sees the next.
    F(-9.5,368.8,2.6,2.1),F(-14.4,373.2,2.6,2.1),F(-18,378,2.6,2.1),F(-13.4,382.4,2.6,2.1),F(-17.4,387,2.6,2.1),F(-12.8,391.4,2.6,2.1),F(-17,396,2.6,2.1),F(-12.6,400.6,2.6,2.1),F(-17.2,405.2,2.6,2.1),F(-13,409.8,3.4,2.4),F(-17.6,414.6,2.6,2.1),F(-13,419,2.6,2.1),F(-17,423.6,2.6,2.1),F(-12.6,428.2,2.6,2.1),F(-17,432.8,2.6,2.1),F(-12.8,437.4,2.6,2.1),F(-17,442,2.6,2.1),F(-12.8,446.4,2.6,2.1),F(-15.8,451,2.6,2.1),
    // The middle, up the sinew, round the shelf one once stood on.
    F(.4,375.4,2,1.8,{run:7,soft:1.2}),F(1,401.6,2.2,1.9,{run:7,soft:1.2}),F(-1.4,411.4,1.9,1.7,{run:6,soft:1.2}),F(.8,421,2.2,1.9,{run:7,soft:1.2}),F(-.6,432,2,1.8,{run:6,soft:1.2}),F(.6,443.4,2.2,1.9,{run:7,soft:1.2}),F(-.6,450.2,2,1.8,{run:6,soft:1.2}),
    // Right, over the bosses.
    F(8.4,370.8,2.2,1.9,{run:7,soft:1.4}),F(13.6,378,2.4,1.9,{run:7,soft:1.4}),F(16.6,386.6,2.2,1.9,{run:7,soft:1.4}),F(18,395.6,2.8,2.1,{run:8}),F(13.2,407,2.2,1.8,{run:7,soft:1.4}),F(16.4,417.6,2.2,1.9,{run:7,soft:1.4}),F(18.4,429,2.8,2.1,{run:8}),F(15.2,437.4,2.2,1.9,{run:7,soft:1.4}),F(13.4,445,2.4,1.9,{run:7,soft:1.4}),F(7.6,451.2,2.2,1.9,{run:7,soft:1.4}),
    // A step across the hand half way, from the hollow to the sinew; the top.
    F(-7,412.4,2,1.7,{run:6,soft:1.4}),F(-8.6,453.4,2.2,1.9,{run:7,soft:1.4}),F(0,456.4,9.5,4.6,{run:10,keep:3})];
  // SHELVES of the hanging hand (the first one: where one begins; number 11: the point, broad): [o, b, half as wide, deep, keep, run].
  const old=[[6.6,440,2.8,2.6,2.4,6],[5.6,449,3.4,2.6,2.2,6],[6.4,431.6,1.9,1.9,2,5],[5.2,424,1.9,1.9,2,5],[6.6,416.2,1.9,1.9,2,5],[5.4,408.6,1.9,1.9,2,5],[6.4,401,1.9,1.9,2,5],[-5.6,436.4,1.9,1.9,2,5],[-6.8,427.8,1.9,1.9,2,5],[-5.8,419.4,1.9,1.9,2,5],[-7,403.6,1.9,1.9,2,5],[0,393,4.6,2.1,2.4,5],[-6.2,411.4,1.9,1.9,2,5],[4.4,397,1.7,1.6,2,5],[-5,432.2,1.7,1.6,2,5],[-5,398.4,1.7,1.6,2,5]].map(([o,b,w,d,keep,run])=>({u:Z-o,v:-b,w,d,keep,run}));
  // WHERE ONE BEGINS AGAIN. No lamp and no fire stands there (fires: false: his eye is the light).
  const camp=(o,b,name)=>{const [u,v]=up(o,b);return {u,v,x:u,y:v,name};},camps=[camp(0,364,'his hand'),camp(-13,409.8,'the hollow'),camp(0,456.4,'the top')];
  const L=l=>l.map(({pts,...e})=>({...e,pts:U(pts)})),us=U(outline).map(p=>p[0]),mid=(Math.min(...us)+Math.max(...us))/2,half=(Math.max(...us)-Math.min(...us))/2+1;
  const top={id:'handUp',name:'Before his face',form:'hand',hand:'raised',fires:false,...raised,mid,half,rim:1.2,over:[.16,.36,up(4,400)[0],up(14,400)[0]],seed:11,outline:U(outline).map(r2),lines:L(lines),bumps:bumps.map(([o,b,...r])=>[...up(o,b),...r]),faces:[{size:6,out:.36,tilt:.08,soft:1.6,seed:12},{size:15,out:.9,tilt:.05,soft:2.4,seed:21}],ledges,below:[],old,camps,sleepers:[],bolts:[],crystals:[],oldRopes:[],roots:[],saplings:[]};
  const s=old[0],first={id:'hand',name:'His hand',form:'hand',hand:'hangs',fires:false,...hangs,main:top,seed:11,ledges:old,camps:[{u:s.u,v:s.v,x:s.u,y:s.v,name:'his hand'}],point:{u:old[11].u,v:old[11].v},sleepers:[],bolts:[],crystals:[],oldRopes:[],roots:[],saplings:[]};
  // (The same edge as it lies on the hanging hand: what journeyRock.at(first) says, written down: nothing is worked out while the page loads. veteran-hand-tests.js keeps it so.)
  Object.assign(first,{mid:83.247,half:34.748,outline:[[105,-357.01],[99,-351.02],[93,-353.51],[88,-349.52],[80.99,-351.01],[74.99,-348.03],[68.99,-351.51],[62.98,-349.04],[57.99,-354.05],[59.5,-361.02],[55,-367.02],[57.4,-374.01],[53.5,-381.01],[56.01,-388.99],[52.4,-396],[55,-401.99],[57.6,-409],[53.6,-414.99],[48.5,-418.99],[49.41,-421.39],[56,-423.99],[55,-430.99],[58.4,-438],[56.01,-444.98],[59.43,-449.89],[62.09,-454.71],[67.1,-458.15],[73.07,-457.17],[78.51,-461.63],[84.13,-463.59],[89.11,-462.44],[94.53,-466.77],[100.11,-465.65],[105.12,-468.61],[108.59,-462.72],[106.02,-455.95],[110,-449],[107.4,-441],[111,-433],[108,-426.01],[112.5,-419.01],[118,-415.5],[117.4,-413.01],[110.01,-410],[107,-402],[110.6,-394],[108,-387.01],[111,-379.01],[107.6,-371.01],[109.39,-364.01]]});
  return Object.assign([first,top],{up,down,Z});
})();
// (As a part of the whole level: its two walls, for the frame.)
var veteranPart=typeof veteranPart!=='undefined'?veteranPart:{};veteranPart.hand=veteranHandWalls;
if(typeof module!=='undefined')module.exports={veteranHandWalls};
