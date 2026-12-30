'use strict';
// THE SCREEN (docs/concepts/hud: the look of B, "Belt", in the places of C): health and energy, two bars on a leather
// strap, bottom left; bottom right what you carry, each thing always at its place with its key on it: 1 the pickaxes, 2 and 3 the two places of your bag, in brass; X the rope sticks, B the bombs, 4 the wind horse; then your crystals. What is in your hand is lit, higher, and named. 
// For every level made of climbRoom (climb-room.js), which gives it the
// body's numbers and draws it once a frame. Each tool tells of itself:
//   screenHud.item(id, read): read() -> {n, max: how many are left (max: of how many; none: just n), hand: in the hand now,
//     load: 0..1 while it reloads, fills: it fills up in the bag, stands: somewhere outside} or null while you do not have it;
//   screenHud.places(read): read() -> [id or null, id or null]: what keys 2 and 3 are for (game.js);
//   screenHud.tags({key: what its tag says} or null): for a controller (gamepad.js);
//   screenHud.have(id, on): off: not in the bag, whatever it says (a tutorial that has not given it to you yet);
// All in the letters' pixels (--u, assets/pixel-font.js). A canvas is drawn again only when something on it has changed.
const hudRules = (() => {
  const {min,max,ceil}=Math;
  // ROOM: the places in the bag; LOOSE: what needs none (as bagRules), with its key, from the pickaxes outward; CALLED: what comes when you call it. FULL: a whole bar. LOW: health that blinks, TIRED:
  // energy too low for a jump off the wall. TRAIL: s the health just lost stays white, then it goes in FALL a second.
  const ROOM=2,LOOSE={rope:'X',bomb:'B'},CALLED={horse:'4'},FULL=100,LOW=30,TRAIL=.45,FALL=60;
  // How much of a bar w pixels long is full: at least one while there is some left.
  const fill=(v,w)=>v<=0?0:max(1,min(w,Math.round(w*v/FULL)));
  // What the number says: never 0 while there is some left.
  const shows=v=>max(0,min(999,ceil(v-1e-6)));
  // The belt, from the right end on: [{key, id: null: an empty place, on: what it says of itself}]. items: [{id, on}], places: [id or null, ..]. full: something that has no place
  // here is in both hands (a big diamond).
  function belt(items,places,full=false){
    const on=id=>(items.find(q=>q.id===id)||{}).on||null,held=full||items.some(q=>q.on&&q.on.hand);
    // (On the giant keys 2 and 3 are the camp before and the next one: no pockets. The handgun is there all the same, by its own key.)
    const ways=places.includes('next');
    return [...ways?on('gun')?[{key:'F',id:'gun',on:on('gun')}]:[]:places.map((id,i)=>({key:String(i+2),id:id&&on(id)?id:null,on:id?on(id):null})).reverse(),{key:'1',id:'pick',on:{hand:!held}},...Object.entries({...LOOSE,...CALLED}).filter(([id])=>on(id)).map(([id,key])=>({key,id,on:on(id)}))];
  }
  // The white of a loss: s: {seen: the health shown white, wait}.
  function trail(s,hp,dt){
    if(hp>=s.seen){s.seen=hp;s.wait=TRAIL;return s;}
    if(hp<s.hp)s.wait=TRAIL;
    s.hp=hp;s.wait-=dt;if(s.wait<=0)s.seen=max(hp,s.seen-FALL*dt);
    return s;
  }
  return {ROOM,LOOSE,FULL,LOW,TRAIL,FALL,fill,shows,belt,trail};
})();

const screenHud = (() => {
  const R=hudRules,{min,max,round,floor,sin,cos,hypot,PI}=Math;
  const C={dark:'#0b0705',hole:'#241612',bone:'#fff3e0',gold:'#ffd08a',brass:'#c9a06a',brass2:'#7a5733',lit:'#ffd99a',ice:'#e6faff'};
  const HIDE={skin:'#1f120b',worn:'#291910',top:'#6b4427',foot:'#3a2213',thread:'#96683f'};
  // Bar colours: middle, light edge, dark edge.
  const RED=['#d6402f','#ff8a68','#7c1f19'],HOT=['#ff8a68','#fff3e0','#d6402f'],AMBER=['#f0a04c','#ffe0a0','#8a5222'],TIRED=['#d9622a','#ffa36a','#7a2f12'],BLUE=['#8fd6fb','#e6faff','#3f86b8'];
  const box=(g,x,y,w,h,c,a=1)=>{if(w<=0||h<=0)return;g.globalAlpha=a;g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));g.globalAlpha=1;};
  const plate=(g,x,y,w,h,a)=>{box(g,x+1,y,w-2,h,C.dark,a);box(g,x,y+1,1,h-2,C.dark,a);box(g,x+w-1,y+1,1,h-2,C.dark,a);};
  const frame=(g,x,y,w,h,c)=>{box(g,x+1,y,w-2,1,c);box(g,x+1,y+h-1,w-2,1,c);box(g,x,y+1,1,h-2,c);box(g,x+w-1,y+1,1,h-2,c);};
  const sprite=(g,rows,pal,x,y)=>rows.forEach((r,j)=>[...r].forEach((q,i)=>{if(pal[q])box(g,x+i,y+j,1,1,pal[q]);}));

  // ---------- numbers and names ----------
  // Digits of blocks, 5 x 7 (the endless sign 9 wide).
  const DIGITS={0:'01110110111101111011110111101101110',1:'00110011100011000110001100011001111',2:'11110000110001101110110001100011111',3:'11110000110001101110000110001111110',
    4:'11011110111101111111000110001100011',5:'11111110001100011110000110001111110',6:'01110110001100011110110111101101110',7:'11111000110001100110001100110001100',
    8:'01110110111101101110110111101101110',9:'01110110111101101111000110001101110',x:'00000000001000101010001000101010001',B:'11110110111101111110110111101111110',X:'11011110110111000100011101101111011',F:'11111110001100011110110001100011000','/':'00001000110001000110011000100011000','%':'11001110010001000100010001001110011',
    // (A controller's buttons.)
    '↑':'00100011101111110101001000010000100','⇑':'00100011101111100100001000000011111','↓':'00100001000010010101111110111000100','←':'00000001000110011111011000010000000','→':'00000001000011011111001100010000000',R:'11110110111101111110110101101111011'};
  const END=['.##...##.','#..#.#..#','#...#...#','#..#.#..#','.##...##.'];
  // way: 0 from x on, 1 up to it.
  function num(g,s,x,y,c,k=1,way=0){
    s=String(s);const w=s==='∞'?9:s.length*6*k-k;x=round(x-w*way);
    const dots=(dx,dy,col)=>{g.fillStyle=col;if(s==='∞'){sprite(g,END,{'#':col},x+dx,y+dy+1);return;}[...s].forEach((d,i)=>{const b=DIGITS[d];if(b)for(let q=0;q<35;q++)if(b[q]==='1')g.fillRect(x+dx+i*6*k+q%5*k,y+dy+floor(q/5)*k,k,k);});};
    for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1],[1,1]])dots(i,j,C.dark);
    dots(0,0,c);return w;
  }
  // Names in the tutorial's letters, made hard-edged; right-aligned to x. Kept, once the font is there.
  const kept=new Map(),FONT='14px Thin';
  function name(g,s,x,y,c){
    const ready=!document.fonts||document.fonts.check(FONT);if(!ready)return;
    let m=kept.get(s+c);
    if(!m){
      m=document.createElement('canvas');const q=m.getContext('2d',{willReadFrequently:true});q.font=FONT;m.width=Math.ceil(q.measureText(s).width)+4;m.height=22;q.font=FONT;
      for(const [i,j,col] of [[-1,0,C.dark],[1,0,C.dark],[0,-1,C.dark],[0,1,C.dark],[1,1,C.dark],[0,0,c]]){
        const t=document.createElement('canvas');t.width=m.width;t.height=22;const r=t.getContext('2d',{willReadFrequently:true});r.font=FONT;r.fillStyle='#fff';r.fillText(s,1,16);
        const d=r.getImageData(0,0,t.width,22),n=parseInt(col.slice(1),16);for(let k=0;k<d.data.length;k+=4){const on=d.data[k+3]>110;d.data[k]=n>>16;d.data[k+1]=n>>8&255;d.data[k+2]=n&255;d.data[k+3]=on?255:0;}
        r.putImageData(d,0,0);q.drawImage(t,i,j);
      }
      kept.set(s+c,m);
    }
    g.drawImage(m,round(x)-m.width+3,round(y)-16);
  }

  // ---------- pictures ----------
  const HEART=['.kk.kk..','krrkrrk.','krlrrrrk','krrrrrrk','.krrrrk.','..krrk..','...kk...'],BOLT=['...kk.','..kak.','.kaak.','kaaakk','kklaak','.kaak.','.kak..','.kk...'],PLUS=['...kkkkk...','...kwwik...','...kwiik...','kkkkwiikkkk','kwwwiiiiiik','kwiiiiiiiik','kiiiiiiiidk','kkkkiidkkkk','...kiidk...','...kiddk...','...kkkkk...'],GEM=['..kk..','.kwik.','kwiidk','kwiidk','kiiddk','.kidk.','..kk..'];
  const gem=(g,x,y,hot)=>sprite(g,GEM,{k:C.dark,w:'#e6faff',i:hot?'#fff':'#9fe4ff',d:hot?'#9fe4ff':'#3f86b8'},x,y);
  const IRON={k:'#0b0806',h:'#c9cad6',l:'#8f92a6',d:'#4a4c5e',g:'#62647a',o:'#c8642c',p:'#8e4119',y:'#ffde7a',r:'#d6402f'};
  const GUN=['.kkkkkkkkkkkkkkkkkkkk..','khhhhhhhhhhhhhhhhhhhhk.','klldldldllllllllllllgk.','kgggggggggggkkggggggkk.','kggggggggggggggggggk...','.kkgggggggkkkkkkkkk....','..kooookkgk............','..kopook.kgk...........','.kooook..kgk...........','.kopookkkkk............','.kooook................','kopook.................','kooook.................','kkkkkk.................'];
  const DRUM=['.kkkk...................','kbybybk....kkkkkk.......','kykkkkyk.kkllllllkk.....','.k....kbkooooooooook....','.......kkoohkkkkhoolk...','......kooohkbkkbkhook...','kk.kkkkhokbkyyyykbkoolk.','khkhhhhhokkyywwyykkoolk.','kkklkdkdokbywwwwybkoolk.','kkklkdkdokbywwwwybkoolk.','khkhhhhhokkyywwyykkoolk.','kk.kkkkhokbkyyyykbkoolk.','......kooohkbkkbkhook...','.......kkoohkkkkhoolk...','........kkkoooooookk....','.......kookkkkkkkkook...','......kook...kk...kook..','.....kgk.....kgk....kgk.','....kggk....kggk....kggk','....kkkk....kkkk....kkkk'];
  // What you can carry, 24 x 20 each.
  const ICONS={
    turret:(g,x,y)=>sprite(g,DRUM,{...IRON,o:'#c8642c',b:'#c98f3e',y:'#ffb347',w:'#fff3c8'},x,y),
    gun:(g,x,y)=>sprite(g,GUN,IRON,x+1,y+3),pistol:(g,x,y)=>sprite(g,GUN,IRON,x+1,y+3),
    rifle:(g,x,y)=>sprite(g,['.......kkkkkk..........','.......khhhhk.....kk...','..kkkkkkkkkkkkkkkkkhk..','.kooookhhhhhhhhhhhhhhhk','koooookllllldldldlkkkk.','kopppkkggggggggggk.....','kooook.kkgkkkggkk......','.kkkk..kokk.kggk.......','......kook..kgggk......','......kopk...kggk......','.....kook....kkkk......','.....kkkk..............'],IRON,x,y+4),
    flame:(g,x,y)=>sprite(g,['...................ky..','..kkkkkk.........kyoy..','.krrrrrrk.......kyoooy.','krhrrrrrrkkkkkkkkkyoy..','krrrrrrrrhhhhhhhhlkyk..','krrrrrrrrllllllllgkk...','kprrrrrrpkkkggkkkk.....','.kpppppkk..kggk........','..kkkkk....kook........','...........kook........','...........kkkk........'],{...IRON,p:'#7c1f19'},x,y+4),
    rocket:(g,x,y)=>sprite(g,['kkk................kk..','khhkkkkkkkkkkkkkkkkhrk.','khhhhhhhhhhhhhhhhkrrrrk','kllllllllllllllllkrrrrk','kggggggggggggggggkprrpk','kggkkkkkkkkkkkkkkkkppk.','kkk..kook..kggk....kk..','.....kook..kggk........','.....kopk..kkkk........','.....kkkk..............'],IRON,x,y+5),
    bomb(g,x,y){
      const X=x+10.5,Y=y+12.5;for(let j=0;j<20;j++)for(let i=0;i<22;i++){if(hypot(x+i-X+.5,y+j-Y+.5)<7.6){const d=hypot(x+i-X+.5,y+j-Y+.5),l=hypot(x+i-X+3,y+j-Y+3.4);box(g,x+i,y+j,1,1,d>6.5?'#08070a':l<1.6?'#dfe3f2':l<3.2?'#6b7088':l<6.4?'#343647':'#1f202b');}}
      box(g,x+11,y+3,6,4,'#08070a');box(g,x+12,y+4,4,2,'#c98f3e');box(g,x+15,y+2,1,2,'#d9c7a0');box(g,x+16,y+1,2,1,'#d9c7a0');box(g,x+18,y+2,1,1,'#d9c7a0');
      box(g,x+19,y+2,2,2,'#ffde7a');box(g,x+20,y+1,1,1,'#ff8a3a');box(g,x+21,y+3,1,1,'#ff8a3a');box(g,x+19,y+4,1,1,'#ff8a3a');
    },
    rope(g,x,y){
      for(let i=0;i<17;i++)box(g,x+1+i,y+17-i,4,3,'#0b0806');for(let i=0;i<16;i++)box(g,x+2+i,y+18-i,2,1,i%4?'#c88640':'#8f5a26');
      sprite(g,['...kkkk','..khhhk','.khhlk.','khhllk.','kllgk..','.kkk...'],{k:'#0b0806',h:'#e4e6f0',l:'#a5a8bb',g:'#62647a'},x+16,y);
      const ring=(ox,oy,c)=>{for(let a=0;a<40;a++)box(g,x+ox+round(cos(a*PI/20)*4.6),y+oy+round(sin(a*PI/20)*3.4),1,1,c);};
      ring(10,13,'#0b0806');ring(12,15,'#0b0806');ring(11,13,'#e2c28c');ring(11,14,'#a67c44');ring(12,14,'#e2c28c');
    }};
  // (One pickaxe, its head up: black, its tip and its hammer bare steel, the red cloth under the head: pick-look.js.)
  Object.assign(ICONS,{pick:(g,x,y)=>sprite(g,['.......kkkkkkk..........','....kkkhhhhhhhkkk.......','..kkhhhlllllllhhhkkkk...','.khhlllglglglllllkhhhk..','kwwlkkkkgglgglllgkhwwwk.','kwkk...kkkgllkkkkgggwwwk','.k......krrqk...kggggwk.','.......krrqqrk...kkkkk..','......kkrqqkrk..........','......ksdkk.k...........','.....ksdk...............','....ksdk................','...ktgk.................','..ktgk..................','.ktgk...................','.kkk....................'],{k:'#0b0806',h:'#969db0',l:'#5a6070',g:'#3b3f4b',w:'#e6e9f2',s:'#6a7080',d:'#3b3f4b',t:'#565c69',r:'#c4473a',q:'#8e2a22'},x,y+1)});
  // (The revolver, five bullets: a heavy block of a barrel with slots at its mouth, a large drum, the red band: revolver-look.js.)
  Object.assign(ICONS,{revolver:(g,x,y)=>sprite(g,['..........kk.........kk.','.kkkk...kkkkkkkkkkkkkokk','kssskkkkhhhhkqrqkhhhhhhk','.kkssklllllllkrqrlkskskk','..khhkgddkddgqrqllkgkgkk','..kllkgddkddgkqrqlllllkk','..kllklllklllkrqrggggkkk','..kgllgddkddgqrqkgggggk.','.kggglgddkddgkqrqggggk..','.kbekkkkkkkkkkrqkkkkk...','kbebkgkkgk...kqk........','kbebkkgkgk....k.........','kbekk.kkk...............','kbeek...................','kbbbk...................','.kkk....................'],{...IRON,s:'#eef0f6',h:'#c2c5d0',l:'#9598a8',g:'#6b6e80',d:'#3b3d4b',r:'#d2452f',q:'#8a2318',o:'#ff8a3a',b:'#1d1f26',e:'#3f434f'},x,y+1)});
  // (The wind horse: pale, its mane blown back.)
  Object.assign(ICONS,{horse:(g,x,y)=>sprite(g,['..............k.k.......','.............kwkwk......','........kkkkkwwwwkk.....','......kkmmmwwwwwwwwk....','....kkmmkkwwwweywwwwkk..','...kmmkkmmwwwwyywwwwwwk.','..kmk.kmmmwwwwwwwwwwwwwk','..kk.kmmkwwwwwwwwwwwwnwk','....kmmkmwwwwwwkkwwwwwk.','...kmkkmmwwwwwwk.kkwwk..','...kk.kmmwwwwwwwk..kk...','.....kmmkwwwwwwwk.......','....kmmkmwwwwwwwwk......','....kkkkmwwwwwwwwwk.....','.......kkkkkkkkkkkk.....'],{k:'#0b0806',w:'#efe6cc',m:'#b9a57e',y:'#ffb347',e:'#5a3a1c',n:'#5a3a1c'},x,y+3)});
  const NAMES={pick:'Pickaxes',gun:'Handgun',revolver:'Revolver',pistol:'Pistol',rifle:'Rifle',flame:'Flamethrower',rocket:'Rockets',bomb:'Bombs',rope:'Rope sticks',turret:'Turret',horse:'Wind horse'};

  // ---------- the two canvases ----------
  // Sizes in letter pixels. TOP: how high above the screen's foot all of it ends (--bars, for what stands over it).
  const LEFT=[200,52],RIGHT=[286,70],TOP=68;
  // named: what stands on the tags in place of the keys (a controller, gamepad.js), or null.
  let page=null,named=null;
  function make(){
    const css=document.createElement('style');
    css.textContent=`:root{--bars:calc(var(--u,2px)*${TOP})}
.bars{position:fixed;bottom:0;pointer-events:none;image-rendering:pixelated;opacity:0}.bars canvas{position:static;display:block;image-rendering:pixelated}.play .bars{opacity:1}#barsLeft{left:0}#barsRight{right:0}body.reading .bars,body.reading #climbHint{visibility:hidden}
.climbing-room #crystalHud,.climbing-room #ammo{display:none!important}`;
    document.head.appendChild(css);
    const of=(id,[w,h],label)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.setAttribute('role','img');c.setAttribute('aria-label',label);c.style.width=`calc(var(--u,2px)*${w})`;c.style.height=`calc(var(--u,2px)*${h})`;
      const a=document.createElement('aside');a.className='bars';a.id=id;a.append(c);return [a,c.getContext('2d')];};
    const [a,left]=of('barsLeft',LEFT,'Health and energy'),[b,right]=of('barsRight',RIGHT,'What you carry');document.body.append(a,b);
    return {left,right,l:'',r:''};
  }
  // A leather strap that comes in from the screen's edge (way 1: from the left, -1: from the right) and ends l further.
  function strap(g,x,y,l,h,way){
    const X=i=>way>0?x+i:x-1-i;
    for(let i=0;i<l;i++){const e=l-i,c=e<4?4-e:0;box(g,X(i),y+c,1,h-2*c,HIDE.skin,.95);if((i*7+3)%11<2)box(g,X(i),y+3+(i*5)%(h-6),1,2,HIDE.worn);box(g,X(i),y+c,1,1,HIDE.top);box(g,X(i),y+h-1-c,1,1,HIDE.foot);if(i%5<2&&e>5){box(g,X(i),y+2,1,1,HIDE.thread,.8);box(g,X(i),y+h-3,1,1,HIDE.thread,.8);}}
    box(g,X(l-1),y+3,1,h-6,HIDE.top);
  }
  // A bar let into it: smooth, a light line on top, its end bright; what was just lost is white a moment.
  function bar(g,x,y,w,h,v,c,white=0){
    const n=R.fill(v,w),m=R.fill(white,w);plate(g,x-2,y-2,w+4,h+4,1);box(g,x,y,w,h,C.hole);
    if(m>n)box(g,x+n,y,m-n,h,C.bone,.9);
    if(n){box(g,x,y,n,h,c[0]);box(g,x,y+h-1,n,1,c[2]);box(g,x,y,n,1,c[1]);box(g,x+n-1,y,1,h,c[1]);}
  }
  // s: {hp, mends: 0 not, 1 or 2 (its plus lower or higher), white, hot, en, tired, warn, bubble: 0..1 or -1, left: s}
  const LONG=112;
  function drawLeft(g,s){
    const y=LEFT[1]-45,X=20;g.clearRect(0,0,...LEFT);strap(g,0,y,X+LONG+8,33,1);
    sprite(g,HEART,{k:C.dark,r:s.hot?HOT[0]:RED[0],l:s.hot?C.bone:RED[1]},X-13,y+7);bar(g,X,y+6,LONG,8,s.hp,s.hot?HOT:RED,s.white);const wide=num(g,R.shows(s.hp),X+LONG+13,y+4,s.hot?HOT[0]:C.bone,2);
    // It comes back: a light blue plus, that bobs, and the bar's end lit.
    if(s.mends){sprite(g,PLUS,{k:C.dark,i:BLUE[0],w:C.ice,d:BLUE[2]},X+LONG+17+wide,y+7-s.mends);const n=R.fill(s.hp,LONG);box(g,X+max(0,n-3),y+6,min(3,n),8,C.ice);}
    sprite(g,BOLT,{k:C.dark,a:(s.tired?TIRED:AMBER)[0],l:(s.tired?TIRED:AMBER)[1]},X-12,y+19);bar(g,X,y+21,LONG,5,s.en,s.warn?HOT:s.tired?TIRED:AMBER);num(g,R.shows(s.en),X+LONG+13,y+21,s.warn?HOT[0]:'#ffe0a0');
    // Your bubble, while there is one: how long it still holds.
    if(s.bubble>=0){gem(g,X-12,y+35);bar(g,X,y+37,LONG,3,100*s.bubble,BLUE);num(g,s.left,X+LONG+13,y+35,C.ice);}
  }
  const count=q=>q.n===Infinity?'∞':q.per?q.n+'%':q.max?q.n+'/'+q.max:'x'+q.n;
  // One place, its foot at y+h: the thing in it, how many (in your hand: of how many), a line while it reloads, its key on a tag. brass: one of the bag's.
  // In your hand: lit and higher; it stands outside: pale.
  const WIDE=36,HIGH=27,UP=7,STEP=38;
  function place(g,q,x,foot,brass){
    const on=q.on,hand=!!on&&on.hand,h=HIGH+(hand?UP:0),y=foot-h,w=WIDE;
    plate(g,x,y,w,h,1);frame(g,x,y,w,h,hand?C.lit:brass?C.brass:HIDE.top);if(hand)frame(g,x+1,y+1,w-2,h-2,C.brass);
    if(on){
      ICONS[on.look||q.id](g,x+9,y+(hand?5:3));if(on.n===0||on.stands)box(g,x+2,y+2,w-4,h-4,C.dark,.55);
      if(on.load>0){box(g,x+4,foot-7,w-8,3,C.hole);box(g,x+4,foot-7,(w-8)*min(1,on.load),3,AMBER[0]);}
      else{if(on.fills&&on.n<on.max){const l=round((h-4)*on.n/on.max);box(g,x+2,y+2,2,h-4,C.hole);box(g,x+2,foot-2-l,2,l,AMBER[0]);}
        if(on.n!==undefined)num(g,count(hand||on.n===Infinity?on:{...on,max:0}).replace(/^x/,''),x+w-3,foot-10,on.n===0?RED[1]:C.bone,1,1);}
    }else box(g,x+3,y+3,w-6,h-6,C.hole);
    const tag=named?named[q.key]:q.key,t=6*tag.length+3;plate(g,x-1,y-4,t,11,1);frame(g,x-1,y-4,t,11,hand?C.lit:C.brass2);num(g,tag,x+1,y-2,hand?C.bone:C.gold);
  }
  // The strap runs behind them; your crystals are on its end.
  function drawRight(g,s){
    const [W,H]=RIGHT,X=W-14-WIDE,foot=H-12,n=s.belt.length,end=X-(n-1)*STEP;
    g.clearRect(0,0,W,H);strap(g,W,H-33,W-end+(s.crystals>=0?27:5),17,-1);
    s.belt.forEach((q,i)=>place(g,q,X-i*STEP,foot,q.key==='2'||q.key==='3'));
    const i=s.belt.findIndex(q=>q.on&&q.on.hand);if(i>=0)name(g,NAMES[s.belt[i].on.look||s.belt[i].id],max(X-i*STEP+WIDE,70),foot-HIGH-UP-9,C.gold);
    if(s.crystals>=0){gem(g,end-11,H-28,s.got);num(g,s.crystals===Infinity?'∞':s.crystals,end-13,H-28,C.ice,1,1);}
  }

  const items=[],off=new Set(),white={seen:R.FULL,hp:R.FULL,wait:0};let clock=0,places=()=>[];
  return {rules:R,NAMES,icons:ICONS/* STONE: for the sign of a pick that is away (false-stone-cord.js) */,
    item(id,read){const q=items.find(o=>o.id===id);if(q)q.read=read;else items.push({id,read,on:null});},
    places(read){places=read;},
    tags(l){named=l;if(page)page.r='';},
    have(id,on){if(on)off.delete(id);else off.add(id);},
    has(id){return !off.has(id);},
    // Whether there is something on the belt for that key.
    holds(key){return !!page&&!!page.s&&page.s.belt.some(q=>q.key===key&&q.id);},
    // What is on it now, for the tests.
    get now(){return page&&page.s;},
    // b: {hp, mends (it comes back just now), en, tired, warn, full (belt), crystals (-1: none here), got, bubble (0..1, -1: none), left (s)}, once a frame.
    draw(b,dt){
      if(!page)page=make();clock+=dt;
      for(const q of items)q.on=off.has(q.id)?null:q.read();
      R.trail(white,b.hp,dt);
      const s=page.s=Object.assign({white:white.seen,hot:b.hp<=R.LOW&&sin(clock*9)>0,belt:R.belt(items,places(),b.full)},b);s.warn=b.warn&&sin(clock*20)>0;s.mends=b.mends?sin(clock*9)>0?2:1:0;
      const l=[R.shows(s.hp),R.fill(s.hp,LONG),R.fill(s.white,LONG),s.hot,s.mends,R.fill(s.en,LONG),R.shows(s.en),s.tired,s.warn,s.bubble<0?'':R.fill(100*s.bubble,LONG)+' '+s.left].join('|');
      if(l!==page.l){page.l=l;drawLeft(page.left,s);}
      const r=[...s.belt.map(q=>q.on?q.id+q.on.n+'/'+(q.on.max||'')+(q.on.hand?'h':'')+(q.on.load>0?floor(q.on.load*28):'')+(q.on.stands?'o':''):'-'),s.crystals,s.got,!document.fonts||document.fonts.check(FONT)].join('|');
      if(r!==page.r){page.r=r;drawRight(page.right,s);}
    }};
})();
