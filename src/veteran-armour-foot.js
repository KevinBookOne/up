'use strict';
// THE ARMOUR ROUND THE GREAT SCAR, as numbers (?level=veteran; what they mean: veteran-armour.js). u aside, v up; the first camp is u 315, v -540.
const veteranArmourFoot={look:'C',area:[319,-492,118,98],
  // Slipped round the wound; two at its upper end; fallen ones before its foot, sunk. [aside, up from the middle, half as wide, half as high, turned, before the others, moss, sunk, lone].
  put:[[-54,36,21,28,.24,.9,.7],[-53,-34,20,27,-.19,1.1,.8],[55,-28,21,28,.17,.8,.75],[58,46,20,26,-.27,1,.6],[-12,92,20,24,-.15,.9,.9],[27,95,20,24,.18,1.3,.85],[3,-104,21,27,.07,2.4,1,1],[-21,-101,19,26,.36,3.6,1,1.4],[26,-106,19,26,-.32,5.2,1,1.8],
    // (Lone ones, far out, half in him.)
    [-129,28,14,18,.35,-1.6,1,0,1],[-126,-24,13,17,-.28,-1.2,.9,0,1],[131,-14,14,18,-.4,-1.4,1,0,1],[124,-52,12,16,.25,-.6,.9,0,1]],
  // THE HIDDEN WAY: a loose plate hangs from the right before one half of the gap (341.8, -509.8); a crack in it lets the sun through, onto the floor behind it.
  loose:[{u:344.7,v:-508.7,w:5.8,h:8.6,off:2.5,turn:.24,roll:-.10,lean:.03,slit:[-.4,-1.2,3.4]}],
  // The last plate still hangs, over the deep of the garden: far before the rock, nobody comes near it.
  hang:[{u:297,v:-457,w:12,h:16,off:3.4,roll:.5}],
  // Old roots over the plates: [[u, v] ..], how thick.
  roots:[[[[262,-398],[258,-424],[266,-446],[261,-470],[268,-492],[263,-516]],1.05],[[[246,-430],[250,-462],[243,-496],[249,-530],[245,-566]],.75],[[[374,-402],[380,-424],[372,-448],[378,-470],[370,-494],[375,-520]],1],[[[392,-420],[388,-455],[396,-490],[390,-530],[397,-566]],.8],[[[354,-528],[359,-552],[351,-572],[356,-594]],.62],[[[284,-548],[278,-564],[284,-584],[278,-606]],.65],
    [[[298,-392],[294,-404],[302,-417]],.6],[[[330,-390],[336,-404],[330,-418]],.55],[[[345,-396],[351,-412],[346,-430]],.5],[[[262,-572],[276,-564],[292,-566],[308,-562]],.7],[[[376,-562],[360,-566],[344,-562],[330,-565]],.7]]};
if(typeof module!=='undefined')module.exports={veteranArmourFoot};
