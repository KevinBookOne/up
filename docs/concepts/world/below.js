// Under the map: how each area looks on its first visit and after each of the others is beaten; what is already built.
{const VISITS=[['giant','The stone giant',[['','first visit'],['2','after the buildings: dark'],['3','after the tree: overgrown'],['4','after the flood: bugs']]],
 ['city','The big buildings',[['','first visit'],['1','after the giant: it shakes'],['3','after the tree: overgrown'],['4','after the flood: black streets']]],
 ['tree','The great tree',[['','first visit'],['1','after the giant: it bends'],['2','after the buildings: glowing marks'],['4','after the flood: bugs']]],
 ['flood','The bug flood',[['','first visit'],['1','after the giant: the roof is open'],['2','after the buildings: crystals'],['3','after the tree: overgrown']]]];
document.getElementById('visits').innerHTML=VISITS.map(([k,n,l])=>l.map(([s,t])=>`<figure><img src="img/v-${k}-${s||0}.jpg" width="480" height="270" loading="lazy" alt="${n}, ${t}"><figcaption><b>${n}</b><br>${t}</figcaption></figure>`).join('')).join('');
const BUILT=[['The stone giant',{siegearm:'Siege arm',tendon:'Tendons',fall:'His waterfall',crab:'Armour crab',tick:'Iron tick',banner:'War banner'}],
 ['The big buildings',{hook:'Grappling hook',lamp:'Watch lamp',ledge:'Ledge keeper',pistons:'Pistons',carousel:'Lying wheel',bow:'Siege bow'}],
 ['The great tree',{vines:'Grabbing vines',flower:'Flower',spikes:'Spikes',worm:'Worm',snail:'Slime snail',moth:'Moth'}],
 ['The bug flood',{rising:'The flood',swarm:'The swarm',bridge:'Living bridge',legs:'Three legs',saferoom:'Safe room',glider:'Glider'}]];
document.getElementById('built').innerHTML=BUILT.map(([n,l])=>`<div><h3>${n}</h3><div class="six">${Object.entries(l).map(([k,t])=>`<figure><img src="img/${k}.jpg" width="400" height="225" loading="lazy" alt="${t}"><figcaption>${t}</figcaption></figure>`).join('')}</div></div>`).join('');}
