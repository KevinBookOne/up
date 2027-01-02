// THE REPORT: the giant, his dev page and his bible (report.html draws them).
// What is in each of his ten parts, his creatures and his mechanisms: docs/concepts/giant-veteran/plan.js, drawn by book.js there (with the owner's ticks). Here stands only what is not in it.
// Cards: [name, what it is, picture, film, level, short name at home]. States: r ready, b being built, h half there, w waits for the owner's choice, x not begun.
const P_='docs/concepts/giant-veteran/places/',N_='docs/concepts/giant-veteran/new/';
const GIANT={
  id:'giant',name:'The giant',pic:'docs/concepts/giant-veteran/new/hand.jpg',at:'50% 32%',
  say:'An old war giant, still on his round though the war is over. You climb him while he walks: from his foot to his eye.',
  buttons:[['Open the level editor','','editor'],['▶ Play from the start','veteran','start'],['Maps of all ways','docs/concepts/giant-veteran/maps/index.html']],
  // What the editor can open at: [name, its word in the address, he drags you there].
  build:[['Foot','foot',1],['Shin','shin',1],['Knee','knee',1],['Hip','hip',0],['Back','back',0],['Hand','hand',0],['Shoulder','shoulder',0]],
  // His ten parts, in the order of the climb: [name, state].
  parts:[['Ride','r'],['Foot','r'],['Shin','r'],['Knee','r'],['Hip','r'],['Back','r'],['Core','w'],['Hand','r'],['Shoulder','r'],['Head','x']],
  partWords:{r:'in the game',w:'the fight: waits for a choice',x:'only a plan'},
  now:[
    ['The guardian (ledge keeper)','Repaired: your shots work now. Each one knocks the shield a step aside, after three he stands open, then every shot pushes him back. Your own numbers are his standard now: each shot pushes him 2.1 m, he comes at 4.6 m a second||Hides in the wall behind a great shield, rams you far, then comes slowly at you. Shoot the shield: it swings open, and you can knock it off the ledge. If it grabs you, you fly','r','docs/concepts/ledge-keeper/drawing-shield.jpg','/ledge-hard'],
    ['Dragging only on his foot, shin and knee','His hip, back, core, hand and shoulder are calm: nothing pulls you there||His hip, back, core, hand and shoulder are calm: nothing pulls you there','r','','/calm-back'],
    ['Thief bird, new','Really steals, your crystal lies in its nest, three hits and it is dead. Online, too||Really steals, your crystal lies in its nest, three hits and it is dead','r','','/thief-new'],
    ['The revolver\'s reload sound','None of the five felt real. Next try: real recordings of a revolver. Waits for your yes to the download||It shall feel like really loading it','w'],
    ['The secret door','A path behind cracked rock: only a bomb opens it. With its own test room, and a thing in the level editor','r'],
    ['Four lavas','All four are in the game and in the editor: the wave, new rock where it cools, hot air that throws you up, and a fall that never stops pouring||Each is a mechanism of its own: the wave, new rock where it cools, hot air that throws you up, and a fall that never stops pouring','r','','/lava'],
    ['Faster and smoother','Shorter loading, no freezes at the start, no jerks while you climb','r'],
    ['New level editor','Faster, with more rock and all creatures and machines. New since 22:54: rings show all you have put there, and from how far a thing comes for you||For building the giant by hand, on this computer','r'],
    ['The chat in the level editor','Write, paste a picture, point at a place or circle an area: Claude builds it there at once||Write, point at a place or circle an area: Claude builds it there at once','r'],
    ['Button "Check my level"','Test climbers go up every way and mark where it is too hard','r'],
    ['Watch lamp','Its light no longer burns the rock white','r'],
    ['Six new looks','Small three-legged ones, spikes, flower, worm, dark ones, bronze mouth: in the game and in the editor||Small three-legged ones, spikes, flower, worm, dark ones, bronze mouth','r']],
  next:['Creatures and machines go onto his rock, part by part, in the editor','The fight at his core','His iron head'],
  // The bible. book: a shelf of book.js (1 creatures, 2 mechanisms).
  bible:[
    {name:'Creatures',book:1},{name:'Mechanisms',book:2},
    {name:'Environment',groups:[
      ['New: lava on his back',[
        ['Lava','It runs out of the deep cracks of his wound and down over the rock. It lights the night, and it burns. First pictures; being built.',P_+'lava.jpg'],['From further away','The same streams, over the ledges of his back',P_+'lava-far.jpg'],['From the side','Thick crust, bright veins, hot rock beside it',P_+'lava-side.jpg']],'',[
        ['It can come in waves','You hear it deep inside him, the crack above gets bright, then it runs. Wait beside it, then cross.'],['It can make new rock','Where it runs over an edge and cools, there is a new hold. Shoot the old crust, and it runs where you want it.'],['It can lift you','Hot air over a pool carries you up. His steps do not throw you there any more, so this is the lift of his back.']]],
      ['Kinds of places',[
        ['Green gully','Easy and soft: many places to rest, good for the first way up. (Foot, Shin, Knee)',P_+'kind-garden.jpg'],
        ['His armour','No pickaxe holds in iron: you have to go round it. (Foot, Shin, Knee, Hip, Back, Shoulder)',P_+'kind-iron.jpg'],
        ['Hidden door','A crack behind a plate: who looks well finds a way inside him. (Foot, Shin, Knee, Hip, Back, Shoulder)',P_+'kind-hidden-door.jpg'],
        ['Old camp','A room inside him, warm and safe: here you can stop and breathe. (Foot)',P_+'kind-old-camp.jpg'],
        ['Green shelf','A wide path right across him: you walk, rest, and choose another way up. (Foot, Shin, Knee, Hip, Back, Shoulder)',P_+'kind-shelf.jpg'],
        ['Columns','Like stairs for a giant: climb one, stand on its flat top, go on to the next. (Foot, Shin, Shoulder)',P_+'kind-columns.jpg'],
        ['Shafts','Straight up inside a groove: rest now on the left, now on the right. (Shin)',P_+'kind-shafts.jpg'],
        ['Anvil','A roof you cannot climb: only his DOWN throws you up past it. (Foot, Shin, Knee, Hip)',P_+'kind-anvil.jpg'],
        ['Fins','Thin walls of rock: you climb between them, hidden from the sides. (Shin, Hip)',P_+'kind-fins.jpg'],
        ['Burst plate','A huge broken slab: you climb in its crack and stand on its wide top. (Knee)',P_+'kind-petals.jpg'],
        ['Stone sinews','Ribs as thick as old trees: hold on to one, step over to the next. (Knee)',P_+'kind-sinews.jpg'],
        ['Mossy gully','Deep and green: the rock on both sides keeps you safe. (Shin, Knee)',P_+'kind-moss-gully.jpg'],
        ['Nests','Small round caves, one over the other: short climbs, and a safe place after each. (Knee)',P_+'kind-nests.jpg'],
        ['Prow','The rock leans out over you: hard for the arms, no rest until the top. (Knee, Hip, Shoulder)',P_+'kind-prow.jpg'],
        ['Balcony','A wide floor high over the land: room for a fight or a big machine. (Foot, Shin, Knee)',P_+'kind-balcony.jpg'],
        ['Broken belt','Blocks with flat backs and gaps between them: walk on top, climb up through a gap. (Hip)',P_+'kind-belt.jpg'],
        ['Chimney','A narrow slot between two ribs: stones stuck in it are your rests. (Foot, Shin, Knee, Hip, Back, Shoulder)',P_+'kind-chimney.jpg'],
        ['Gallery','A tunnel through him: dark, but nothing outside can reach you. (Foot, Shin, Knee, Hip, Back, Shoulder)',P_+'kind-gallery.jpg'],
        ['His fingers','He lifts you in his hand: his fingers stand over you like towers. (Hand)',P_+'kind-fingers.jpg'],
        ['Before his eye','He holds you up to his face: turn round and look before you climb on. (Hand)',P_+'kind-his-eye.jpg'],
        ['Light of his eye','It is night and he looks at you: his light shows you the rock. (Hand)',P_+'kind-eye-light.jpg']
      ],'small'],
      ['Each part has its own light',[
        ['Ride','The plain, from night to morning',N_+'wayride.jpg','','veteran&part=ride','ride'],
        ['Foot','Clear morning, grass and vines',P_+'light-foot.jpg','','veteran&part=foot','campfire'],
        ['Shin','Bright day',P_+'light-shin.jpg','','veteran&part=shin','shin'],
        ['Knee','Noon, iron petals',P_+'light-knee.jpg','','veteran&part=knee','knee'],
        ['Hip','Sunset, leaning pillars',P_+'light-hip.jpg','','veteran&part=hip','hip'],
        ['Back','Night, a burning wound, embers',P_+'light-back.jpg','','veteran&part=back','back'],
        ['Hand','Night: his eye is the only light',N_+'handclimb.jpg','','veteran&part=hand','hand'],
        ['Shoulder','Storm at night',P_+'light-shoulder.jpg','','veteran&part=shoulder','shoulder']]],
      ['Nine kinds of rock',[
        ['Ledge','Flat on top: here you can stand',P_+'rock-ledge.jpg'],['Boulder','Climb round it, hide behind it',P_+'rock-boulder.jpg'],['Pillar','Long and narrow: climb up on it',P_+'rock-rib.jpg'],
        ['Overhang','A roof: no way straight up',P_+'rock-nose.jpg'],['Steps','Easy: from one stone to the next',P_+'rock-steps.jpg'],['Hollow','A small cave: rest in it',P_+'rock-hollow.jpg'],
        ['Crack','Climb up inside it',P_+'rock-crack.jpg'],['Flat wall','Takes away all that stands out',P_+'rock-flat.jpg'],['Smooth rock','Nothing to hold: no way here',P_+'rock-smooth.jpg']],'small']]},
    {name:'Items',items:[['You have them on him',['pickaxes','revolver','sticks','horse','crystal','shock']],['Built, but not on him',['bomb','rifle','turret','flame','rocket','freeze','grapple','rope','glider','sack','chalk','bottles'],'small']]},
    {name:'Rules',rules:[
      ['He is the level','Everything is outside on him. No rooms inside, no wind, no parachutes.'],
      ['Three ways up each part','A long and easy one, a quick and hard one, a secret one. The secret one begins behind cracked rock: only a bomb opens it.'],
      ['The long way needs no shot','Who climbs well gets up without the revolver.'],
      ['Most enemies cannot be killed','Push them, lure them, hide, wait for the right moment.'],
      ['On his foot, shin and knee he drags you','While his leg swings you are pulled along, and his step throws you up. Few creatures and machines there.'],
      ['From his hip on he does not','Nothing pulls you there. So it may be harder: more creatures, more machines.'],
      ['Each part has its own hour','From morning at his foot to the storm at his shoulder.'],
      ['A bird between the parts','No long walks: it carries you from one part to the next.']],
     bars:[['How far you get',' m',[['Your arm',1.6],['Jump up',3],['Jump aside',3.7],['His step throws you (foot, shin, knee)',4.4],['His step, and Space',11]]],['How long your energy lasts',' s',[['Full again, standing',2],['Hanging by one pickaxe',11],['He stands still between two steps',12],['Hanging by two pickaxes',20]]],['How far to the next rest, at most',' m',[['On the long way',11],['On the other ways',15]]]]},
    {name:'Ideas',ideas:[['Open places','At his knee, for example: climb all around him, into caves, onto his machines. Old camps, broken spears, a flag to find.'],['A swarm of earthworms','They come out of his earth and moss. How do you get rid of them?'],['The pickaxe wears out','It holds less and less. You find a new one in an old camp.'],['All of him, clear from near','Every part of him sharp when you stand before it, also where you cannot climb.'],['A real lasso','The loop lands round the peg and pulls tight.'],['Fewer ropes at the start','Each one counts.']]}]
};
