// THE REPORT: the big buildings, the old city: its dev page and its bible (report.html draws them; cards and states as in giant.js).
// The look: four of five pictures the owner picked on 1 January 2027 ("for the cities, I like 1 2 3 4"): docs/concepts/city/.
const C_='docs/report/pics/city-';
const CITY={
  id:'city',name:'The big buildings',pic:C_+'3.jpg',at:'50% 40%',
  say:'An old city that everybody forgot. Grass grows over everything, some buildings have fallen, and one tower is higher than all the others. You climb it.',
  buttons:[],
  map:['The map','docs/report/pics/city-map.jpg','docs/concepts/city/map.html','Turn it, walk it','approved on 1 January 2027: the city is being built like this'],
  parts:[['The look','r'],['The map','r'],['The street','h'],['The roofs','h'],['A building falls','h'],['The tower','h'],['Plants and sky','h'],['Creatures','x']],
  partWords:{r:'chosen',h:'being built',x:'not begun'},
  // The way through it, place by place: [name, what happens, picture].
  course:['The way in four pictures','once around the tower, always higher',[
    ['1. The hill','Evening. You see the whole city, and the tower above all. Its foot is bare: nobody can climb it.',C_+'2.jpg'],
    ['2. The street','Deep between the houses. Up through a broken house, and over its other half that fell across the street.',C_+'1.jpg'],
    ['3. The roofs','A meadow, a leaning house, a torn one: from roof to roof round the tower.',C_+'3.jpg'],
    ['4. It falls','The giant walks past. A house breaks and falls against the tower: there is your way up.',C_+'4.jpg']]],
  now:[
    ['The fourth version can be played','From the hill through the street and over the roofs to the top of the tower. A test player climbed all three ways without a fall: the easy one in 7 minutes, the quick and the hidden one in 2','b',C_+'v2-hill.jpg'],
    ['The deep street','Beams of light under the fallen house, a stream in the grass','b',C_+'v2-street.jpg'],
    ['The meadow roof','A big tree with a swing, a water tank, a covered bridge, the tower behind','b',C_+'v2-roof.jpg'],
    ['The tower','Broken floors, rooms you can see into, mist far below','b',C_+'v2-tower.jpg'],
    ['The hidden way','A cracked wall under the city: only a bomb opens it. The bombs lie in the kiosk before the tower','b',C_+'v1-wall.jpg'],
    ['The old metro','Behind the cracked wall: half under water, one tree in the light','b',C_+'v2-metro.jpg'],
    ['The two friends','Two houses that lean on each other. A net of roots catches you at the last climb','b','docs/concepts/city/two-friends.jpg'],
    ['Wind, birds, cables','They have their first sounds: the wind gets stronger the higher you are. Nobody has listened to them yet','b'],
    ['Not there yet','Creatures and mechanisms come last: you place them','b']],
  next:['You climb it: is it fun?','House by house gets its real look','Creatures and mechanisms last: you place them'],
  bible:[
    {name:'Environment',groups:[['The four pictures you chose',[
      ['The hill outside','Evening light, the giant far behind',C_+'2.jpg'],['The deep street','A fallen building over your head, a small river in the grass',C_+'1.jpg'],['The meadow roofs','Blue haze, mist between the houses, bridges and cables',C_+'3.jpg'],['The falling building','Dust, birds, a dark sky',C_+'4.jpg']]]]},
    {name:'Climbing',ideas0:'What a building gives you to climb',ideas:[['Window holes','Hold on to the sill, climb in, rest on the floor inside.'],['Broken floors','Like shelves: each floor is a place to stand.'],['Balconies','Short rests. Some break under you.'],['Creepers','Long and green: climb up on them, faster than on the wall.'],['A fallen building','Lies across the street: a ramp and a bridge.'],['A leaning building','One side is easy, the other hangs over.'],['Cables','Slide from roof to roof on your pickaxe.'],['Bare concrete','Nothing to hold. You have to go round.']]},
    {name:'Ideas',ideas:[['Who lives here now?','Open. Birds on the roofs, something in the dark floors, something that hunts in the mist.'],['Why did they leave?','The tower tells it on the way up, without words.'],['The giant walks past','Each of his steps shakes dust from the walls. Maybe that is why they fall.'],['The moon','At night, on top of the tower, it attacks you.'],['The lights','The tower still has power. When you beat the city, all lights in the world go out.']]}]
};
