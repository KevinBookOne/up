// THE CITY'S LAYOUT (1 January 2027): "I want the layout of the city first, give me the map". One set of numbers for the map (map.html), the report and later the builders.
// Metres. x: right = east, towards the mountain in the middle of the world; z: down on the map = south; y: up. The middle of the tower is 0,0.
// Nothing is built before the owner has said yes to it.
const CITY_MAP={
  say:'The tower stands in the middle. Its foot is bare, nobody can climb it. So your way goes once around it, from house to house, always higher, until you can step over.',
  tower:{at:[0,0],steps:[[44,0,62],[36,62,58],[26,120,54]],top:180},
  street:{x:[46,216],half:11},hill:{at:[300,0],r:92,h:26},road:z=>-150+z*z/1900, // road: where the giant walks, the ring of the world map.
  // The houses one climbs: at x,z; size: width, depth, height.
  houses:{
    broken:{at:[150,-27],size:[30,26,27]},
    half:{from:[151,27,-17],to:[120,41,22],size:[15,15]},
    first:{at:[118,30],size:[36,32,40]},
    meadow:{at:[94,69],size:[40,38,52]},
    bridge:{from:[74.5,50,72],to:[45,50,80],size:[4.6,4.2]},
    lean:{at:[42,84],size:[24,24,60],tilt:9},
    torn:{at:[2,84],size:[30,30,66]},
    last:{at:[-50,30],size:[30,28,60]},
    falling:{at:[-70,1],size:[24,26,80],breaks:34,tilt:52}, // It breaks at this height; what is above turns this far, over its eastern edge, and lies against the tower's terrace (62 m): a slope of 38 degrees, 2 m beside the last roof.
    needle:{at:[58,-34],size:[18,18,84]},
    pair:{at:[[-34.25,-64.8],[-9.75,-107.2]],size:[22,22,56],tilt:14,turn:60} // turn: about y, each about its own middle: so they stand, seen from the hill, as in picture 2
  },
  cables:[[[-11,67,71],[-37,61,43]],[[56,84.5,-28],[21,63,-15]],[[9,179,0],[286,28,0]]],
  // x, y, z. easy: on foot up the street, then once round the tower. quick: the needle. hidden: under the ground and up inside the tower.
  ways:{
    easy:[[300,28,0],[262,17,1],[222,2,2],[186,2,-3],[158,2,-6],[150,2.5,-13],[143,6,-14],[157,11,-14],[143,16,-14],[157,21,-14],[150,28.5,-17],[146,38,-9],[137,42,3],[127,47,15],[119,43,24],[109,42,41],[107,44,48.6],[104,51,48.6],[101,54,54],[90,54,69],[76,54,72],[61,55,76],[46,54,80],[42,58,79],[34,62,82],[24,61.5,84],[15,62,84],[8,58,82],[1,61,82],[-6,67.5,80],[-11,67.5,71],[-37,62,43],[-50,61.5,31],[-60,61.5,19],[-63,62,12],[-57,67,6],[-48,74,3],[-38,82,1],[-30,74.5,1],[-21,63.5,2],[-19.5,74,9],[-12,86,19],[6,97,19.5],[17,108,12],[19,120,2],[15,122,-3],[13.6,132,-7],[4,143,-14],[-9,155,-14],[-14,168,-5],[-8,180,1],[0,181,0]],
    quick:[[100,2,2],[78,2,-4],[62,2,-22],[59,6,-24.4],[54,20,-24.4],[62,36,-24.4],[54,52,-24.4],[62,70,-24.4],[57,85.5,-27],[40,74.5,-21],[21,64,-15]],
    hidden:[[72,1.5,6],[48,1.5,7],[39,0,7],[34,-8,6],[18,-11,3],[5,-11,0],[4,10,0],[4,40,0],[4,60,0],[12,64,-2],[20,64,-4]]
  },
  camps:[[206,1,5],[124,40,26],[86,52,76],[-2,66,92],[-19,62,15],[-4,92,18.6],[16,120,8]],
  // Number, name, what happens, height, where its sign stands, mood (q quiet, c climb, t tense), picture. Numbers: the easy way; letters: the other ways.
  places:[
    ['1','The hill','Evening. You come from the mountain and see the whole city, the tower above all.','26 m',[300,34,0],'q','2.jpg'],
    ['2','The street','Deep between the houses, a small river in the grass. The tower\'s foot is bare: you need another way.','0 m',[196,10,0],'q','1.jpg'],
    ['3','The broken house','Its front is gone. You climb its open floors like shelves.','0 to 27 m',[150,34,-34],'c'],
    ['4','Its other half','It broke off and fell over the street. Now it is your bridge, with a hole in the middle.','27 to 40 m',[139,50,2],'t'],
    ['5','The first roof','A rest. You see the way you still have to go.','40 m',[124,47,36],'q'],
    ['6','The meadow','Grass, one tree, a water tank, mist below. Quiet.','52 m',[98,61,72],'q','3.jpg'],
    ['7','The leaning house','A covered bridge leads into it. Every floor is a slope.','50 to 60 m',[36,69,84],'c'],
    ['8','The torn house','Its middle is gone. Floors hang on iron bars.','60 to 66 m',[2,75,86],'t'],
    ['9','The last roof','A cable carries you there. The tower is so near, but too far to jump.','60 m',[-50,68,34],'q'],
    ['10','The falling house','The giant walks past. The ground shakes, the house breaks in the middle and falls against the tower: there is your way.','60 to 80 m',[-72,90,1],'t','4.jpg'],
    ['11','The tower','All you have learned, harder: open floors, a hanging garden at 120 m, the broken top.','62 to 180 m',[0,193,0],'t'],
    ['A','The needle','Thin and 84 m high, with few holds. From its top a cable goes to the tower. It saves you half the way.','0 to 84 m',[58,93,-36],'c'],
    ['B','Under the city','Follow the water into the old metro. Then up the lift shaft, in the dark.','11 m deep',[39,6,7],'t'],
    ['C','The two friends','They hold each other up. Something is hidden between them.','off the way',[-22,64,-86],'q']
  ],
  signs:[['to the mountain',[372,2,0]],['the giant walks here',[-148,2,104]]],
  end:'From the top you see the whole world. A long cable takes you back to the hill.'
};
