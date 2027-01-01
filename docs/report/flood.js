// THE REPORT: the bug flood, its dev page and its bible (report.html draws them; cards and states as in giant.js). It is the game's old plan, now one of the four levels: "I think the old plan ( the flood of the alien bugs temple) can be one of the area".
const F_='docs/report/pics/';
const FLOOD={
  id:'flood',name:'The bug flood',pic:F_+'temple-1b.jpg',at:'50% 50%',
  say:'An old temple, alive with alien bugs. You have 3 minutes, then they rise like water. Climb to the next safe room before they reach you.',
  buttons:[['▶ Play the last stage','part5','defend'],['▶ The tutorial','tutorial']],
  stage:true,
  // What is there, what is not: [name, text, state].
  parts:[['Bugs','r'],['Rising flood','r'],['Safe room','r'],['Upgrades','r'],['Last stage','r'],['First stage','h'],['The temple','x'],['Its other stages','x'],['The end','x']],
  partWords:{r:'built',h:'there, not finished',x:'not begun'},
  now:[],
  next:['The giant first: nothing of this is being built now','Then a small piece: a few rooms, to test going back','Then the temple itself, in the look you chose: jungle pyramid'],
  facts:[['3 min','before the bugs rise'],['30 s','of warning: the first ones come'],['40 m','of climbing between two safe rooms'],['60 s','the safe room\'s shield holds'],['3 crystals','buy one upgrade']],
  bible:[
    {name:'Creatures',groups:[['',[
      ['The swarm','600 small, quick, pale ones. They heap up on your bubble.',F_+'swarm.jpg','before-after/small-black-swarm.mp4','safe'],
      ['The flood','They fill the cave from below and rise. Touched, you start over.',F_+'rising.jpg','before-after/rising-mass.mp4'],
      ['They climb onto you','One on top of another, until you see nothing. Shake them off.',F_+'onyou.jpg','before-after/crawled-on.mp4','safe'],
      ['Living bridge','They hold on to each other, and the others run over them.','living-bridge.jpg','living-bridge.mp4','part5','defend'],
      ['Sleeping ones','Come within 6 m and one wakes, warns, and jumps on you.','climb-creatures.jpg','climb-creatures.mp4','climb'],
      ['Three legs','Shoot them off one by one. A hit in the middle kills.',F_+'legs.jpg','before-after/leg-shooting.mp4','safe'],
      ['Worm','It digs in the wall and jumps out. Then any hit kills it.','worm-room.jpg','worm-room.mp4','worm'],
      ['Man-eating flower','It looks at you first. Too close, and it eats you.','flower.jpg','flower.mp4','flower'],
      ['Spikes','Hold on there: it rattles, then they shoot out.','spikes.jpg','spikes.mp4','spikes'],
      ['Glider','Dives at you from the sky. Catch it with the lasso and it carries you.',F_+'glider.jpg','before-after/gliding-alien.mp4'],
      ['Round the pillar','You stand on top, they climb at you from all sides.',F_+'pillar.jpg','before-after/pillar-swarm.mp4']]]]},
    {name:'Mechanisms',groups:[['',[
      ['Safe room','Your only rest. A shield closes its door for 60 seconds.','tutorial_room-shield.jpg','tutorial/room-shield.mp4','safe'],
      ['Upgrades','Three crystals, one upgrade, one in each safe room.','tutorial_upgrade.jpg','tutorial/upgrade.mp4','safe'],
      ['Big drill','It eats a way through the rock for you, and wakes them all.','tutorial_drill.jpg','tutorial/drill.mp4','part5','defend'],
      ['Big diamond','It closes a hole. Carry it away, and two waves come after you.','diamond.jpg','diamond.mp4','diamond'],
      ['Metal bars','Only a bomb breaks them.','tutorial_bars.jpg','tutorial/bars.mp4','bomb'],
      ['Cracked rock','Breaks 2 seconds after you hold on.','tutorial_crack.jpg','tutorial/crack.mp4','tutorial'],
      ['Sinking wall','Bite into it, and it carries you down.',F_+'sinkwall.jpg','before-after/sliding-wall.mp4'],
      ['Swing','Over the gap on your own rope.',F_+'swingroom.jpg','before-after/swinging-room.mp4','rope']]]]},
    {name:'Environment',groups:[
      ['The temple: five looks, the first is chosen',[
        ['Jungle pyramid','Chosen. Green light from above, moss on every step.',F_+'temple-1.jpg'],['Desert hall','Gold and dust.',F_+'temple-2.jpg'],['Marble ruin','Cold and blue.',F_+'temple-3.jpg'],['Root temple','Roots break the walls.',F_+'temple-4.jpg'],['Crystal hall','Only the crystals glow.',F_+'temple-5.jpg']]],
      ['Built already',[
        ['Winding cave','Round and up, over a rope bridge, 30 m.','winding-cave.jpg','winding-cave.mp4','climb'],
        ['The drill\'s tunnel','A shaft, a bridge, and they come over it.','drill-tunnel.jpg','drill-tunnel.mp4','part5','defend'],
        ['Control room','Inside the safe room: weapons on the wall, offers on the screens.',F_+'control.jpg','safe-room.mp4','safe']]]]},
    {name:'Items',items:[['You have them here',['pickaxes','revolver','bomb','crystal','shock','sticks','rifle','turret']],['Built, may come back',['flame','rocket','freeze','grapple','rope','glider','sack','chalk','bottles'],'small']]},
    {name:'Rules',rules:[
      ['The clock is the enemy','3 minutes to look around, then you only run.'],
      ['Touched is lost','The flood takes you back to the last safe room.'],
      ['Look around or hurry','Crystals lie away from the way: more of them, less time.'],
      ['One safe room, one choice','One upgrade a visit. You never get all.'],
      ['The quick way costs a bomb','A cracked wall hides it.'],
      ['They hear the drill','What helps you wakes them.']],
     bars:[['How fast the flood rises',' m/s',[['At first',.35],['After one minute',1.1]]],['What an upgrade gives the bubble, in seconds',' s',[['No upgrade',5],['Level 1',6.5],['Level 2',8],['Level 3',9.5]]]]},
    {name:'Ideas',ideas:[['The last 30 seconds','A few bugs come up early and climb after you: just enough to make you hurry.'],['Things behind a wall','A bomb opens it. How do you notice the wall: cracks, a glow, a hollow sound?'],['Three on you, and you are dead','Until now they only take your view and your energy.'],['It reaches the other levels','When the flood is beaten, its bugs turn up everywhere else.']]}]
};
