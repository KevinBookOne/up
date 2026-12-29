// THE MAPS: the ten parts with their three ways up. veteranMaps.svg(i) -> a drawing (part 0..9); used by the one page (book.js) and the report (plan.js).
// x: -32..32 m, y: 0 (below) .. 1 (above). w: the edge of the rock [y, left, right]; s, q, h: the long, the quick, the hidden way; link: where one can change over; camp; fly: he throws you up there; mark, foe: [x, y, words, its name on the page].
var veteranMaps=(()=>{
  const L=[
  {sky:'#1d2b44',rock:'#3f5a3a',ride:1,w:[],s:[],q:[],h:[],link:[],camp:[],fly:[],mark:[[-31,.045,'1  you call your horse'],[-2,.3,'his footprints'],[-31,.52,'2  ride after him'],[2,.76,'3  leap onto his foot']],foe:[]},
  {sky:'#5b86a8',rock:'#8d7355',tile:'#7c848a',green:1,w:[[0,-18,20],[.12,-27,26],[.3,-31,24],[.45,-26,31],[.6,-31,29],[.78,-24,30],[.9,-19,22],[1,-10,12]],
    s:[[-6,0],[-20,.12],[-25,.28],[-17,.42],[-24,.56],[-20,.7],[-8,.82],[0,.97]],q:[[2,0],[8,.16],[14,.3],[9,.44],[17,.58],[12,.74],[4,.86],[0,.97]],h:[[14,.3],[27,.4],[25,.56],[27,.7],[15,.84],[4,.86]],
    link:[[-17,.42,9,.44],[-8,.82,8,.8]],camp:[[0,.02],[-17,.42],[9,.44],[-8,.82],[0,.97]],fly:[[14,.37],[14.5,.66]],mark:[[-31,.2,'garden, vines'],[-31,.34,'rope swing','Giant bolts, rope swing'],[1,.52,'giant bolts','Giant bolts, rope swing'],[13,.77,'old camp']],foe:[[-14,.63,'a few, asleep','Small three-legged ones']]},
  {sky:'#6a92b0',rock:'#8b7458',tile:'#7c848a',green:1,w:[[0,-16,14],[.12,-24,20],[.28,-22,27],[.44,-29,25],[.6,-24,30],[.76,-29,24],[.9,-20,20],[1,-10,12]],
    s:[[-8,0],[-16,.13],[-13,.3],[-21,.46],[-15,.62],[-20,.78],[-8,.9],[0,.97]],q:[[3,0],[9,.16],[6,.34],[13,.5],[8,.66],[11,.82],[0,.97]],h:[[6,.34],[20,.42],[24,.56],[20,.72],[11,.82]],
    link:[[-13,.3,6,.34],[-20,.78,11,.82]],camp:[[0,.02],[-13,.3],[13,.5],[-20,.78],[0,.97]],fly:[[9.5,.6]],mark:[[-31,.19,'siege ladders','Siege ladders'],[2,.22,'pistons','Pistons'],[14,.36,'last rivet','The last rivet'],[-12,.7,'oil lamp','Oil lamp'],[-9,.84,'slide rope','Slide rope']],foe:[[-31,.55,'grabbing vines','Grabbing vines'],[-10,.4,'slime snail','Slime snail'],[13,.63,'spikes','Spikes']]},
  {sky:'#7d8fa0',rock:'#8d7355',tile:'#7c848a',green:1,w:[[0,-22,14],[.14,-30,18],[.28,-27,29],[.44,-31,31],[.58,-20,30],[.72,-28,26],[.88,-24,18],[1,-10,12]],
    s:[[-8,0],[-22,.14],[-25,.34],[-26,.5],[-16,.62],[-22,.78],[-6,.96]],q:[[4,0],[10,.16],[20,.32],[15,.5],[22,.66],[12,.84],[2,.96]],h:[[-26,.44],[-6,.5],[2,.64],[-3,.8],[-6,.96]],
    link:[[-25,.34,20,.34],[-22,.78,16,.76]],camp:[[-2,.02],[-25,.34],[15,.5],[-22,.78],[0,.97]],fly:[[21,.42]],mark:[[-31,.24,'knee plate'],[10,.24,'tendons','Tendons'],[-14,.4,'his waterfall','His waterfall'],[14,.635,'siege arm','Siege arm']],foe:[[-12,.57,'man-eating flower','Man-eating flower'],[-27,.7,'old mine','Old mine'],[6,.74,'shield beetle','Shield beetle']]},
  {sky:'#b0624a',rock:'#8a5c40',tile:'#6d6059',w:[[0,-14,20],[.12,-24,28],[.3,-31,31],[.5,-31,31],[.66,-29,31],[.82,-22,24],[1,-10,12]],
    s:[[8,0],[22,.12],[26,.3],[20,.46],[26,.62],[18,.78],[2,.96]],q:[[-2,0],[-10,.14],[-22,.26],[-20,.46],[-8,.56],[-10,.74],[0,.96]],h:[[-10,.14],[2,.3],[4,.44],[0,.58],[6,.7],[18,.78]],
    link:[[26,.3,-22,.28],[-8,.56,24,.6]],camp:[[3,.02],[26,.3],[-8,.56],[18,.78],[0,.97]],fly:[[-9,.65]],mark:[[13,.2,'his old belt'],[-31,.38,'lying wheel','Lying wheel'],[-5,.38,'armour crab','Armour crab'],[-24,.18,'tipping plate','Tipping plate'],[-3,.65,'chain','Chain']],foe:[[-4,.85,'siege bow','Siege bow'],[13,.69,'false stone','False stone'],[-30,.6,'thief bird','Thief bird']]},
  {sky:'#3a1518',rock:'#6b3428',tile:'#3d4350',glow:1,w:[[0,-16,16],[.14,-26,22],[.3,-28,28],[.48,-22,31],[.64,-30,29],[.8,-26,22],[1,-10,12]],
    s:[[-8,0],[-20,.16],[-23,.32],[-16,.5],[-24,.66],[-18,.82],[-2,.96]],q:[[6,0],[14,.18],[8,.36],[20,.5],[14,.68],[16,.82],[0,.97]],h:[[-16,.5],[-2,.58],[4,.74],[0,.96]],
    link:[[-23,.32,8,.36],[-18,.82,16,.82]],camp:[[0,.02],[-23,.32],[20,.5],[-18,.82],[0,.97]],fly:[[8,.28]],mark:[[-30,.22,'bones of his spine'],[13,.26,'old lift, sandbag','Sandbag'],[3,.46,'bouncing shot','Bouncing shot'],[-12,.64,'small bell','Small bell']],foe:[[-14,.4,'worm','Worm'],[13,.41,'bronze mouth','Bronze mouth'],[-31,.55,'the listener','The listener'],[5,.89,'the sail','The sail']]},
  {sky:'#2a0f0c',rock:'#6b4334',core:1,w:[],s:[],q:[],h:[],link:[],camp:[],fly:[],mark:[[-31,.93,'from above: the ring round his core'],[-30,.08,'you come here'],[14,.08,'the bird waits','The big bird']],foe:[[-6,.8,'they come out of the rock']]},
  {sky:'#141b2c',rock:'#4c5058',hand:1,w:[],
    s:[[-3,.12],[-14,.26],[-17,.42],[-10,.56],[-8.5,.74],[-3,.88],[-1,.96]],q:[[3,.12],[15,.2],[18,.38],[11,.54],[8.5,.7],[4,.86],[1,.96]],h:[[0,.12],[-2,.28],[1,.44],[0,.6],[0,.78],[0,.96]],
    link:[[-17,.42,18,.4]],camp:[[0,.44],[0,.12],[0,.96]],fly:[],mark:[[-31,.55,'backs of his fingers','His hand and fingers'],[8,.16,'broken chains'],[-8,.66,'gaps between them'],[3,.46,'1  you begin here'],[-29,.1,'2  he lifts his hand'],[4,.965,'3  the bird waits','The big bird'],[14,.79,'his eye\'s light','His eye\'s light']],foe:[[-31,.3,'the dark ones','The dark ones']]},
  {sky:'#4f6484',rock:'#77705f',tile:'#565e6c',w:[[0,-12,16],[.12,-22,24],[.28,-29,30],[.46,-31,27],[.62,-26,31],[.8,-28,24],[.92,-16,18],[1,-9,10]],
    s:[[-5,0],[-17,.13],[-24,.29],[-20,.46],[-22,.62],[-18,.78],[0,.97]],q:[[4,0],[8,.15],[-2,.31],[9,.47],[2,.64],[8,.8],[0,.97]],h:[[8,.15],[22,.27],[24,.43],[20,.58],[22,.72],[8,.8]],
    link:[[-24,.29,-2,.31],[-22,.62,2,.64]],camp:[[0,.02],[-24,.29],[9,.47],[-18,.78],[0,.97]],fly:[[3,.55]],mark:[[-31,.19,'soldiers\' huts'],[-8,.24,'clock hands','Clock hands, great bell'],[-6,.72,'pendulum','Pendulum'],[12,.34,'great bell','Clock hands, great bell'],[14,.62,'war banner','War banner'],[-14,.54,'harpoon','Harpoon'],[12,.2,'small bell','Small bell']],foe:[[-31,.7,'nest mother','The nest mother'],[11,.52,'iron tick','Iron tick'],[-14,.39,'watch lamp','Watch lamp'],[-9,.88,'thief bird','Thief bird']]},
  {sky:'#1c2740',rock:'#5b5650',tile:'#3d4350',w:[[0,-12,14],[.12,-22,22],[.28,-30,26],[.44,-25,31],[.58,-28,28],[.7,-16,17],[.84,-22,22],[1,-9,10]],
    s:[[-6,0],[-17,.14],[-24,.3],[-20,.46],[-22,.57],[-6,.66],[-4,.76],[-12,.86],[0,.97]],q:[[6,0],[16,.16],[21,.34],[26,.48],[16,.6],[2,.66],[3,.76],[12,.88],[0,.97]],h:[[-24,.3],[-4,.36],[2,.5],[0,.66]],
    link:[[-24,.3,20,.33],[-6,.66,2,.66]],camp:[[0,.02],[-24,.3],[-6,.66],[0,.97]],fly:[[-1,.71]],mark:[[-31,.22,'helmet\'s edge'],[8,.25,'floating pieces','Floating pieces'],[-7,.44,'the split']],foe:[[13,.53,'the moth','The moth'],[-30,.4,'beetles','Shield beetle'],[-21,.79,'the sail','The sail'],[7,.8,'iron tick','Iron tick']]}];
  const C={s:'#7fc96b',q:'#ff9d3b',h:'#b58cff'},W=360,H=430,X=x=>W/2+x*5.05,Y=y=>H-26-y*(H-62),T=s=>s.replace(/&/g,'&amp;').replace(/'/g,'&#39;').replace(/"/g,'&quot;');
  const S=(t,a,s='')=>`<${t} ${Object.entries(a).map(([k,v])=>`${k}="${v}"`).join(' ')}>${s}</${t}>`;
  const curve=p=>p.map(([x,y],i)=>{if(!i)return `M${X(x)},${Y(y)}`;const [a,b]=p[i-1],m=(Y(b)+Y(y))/2;return `C${X(a)},${m} ${X(x)},${m} ${X(x)},${Y(y)}`;}).join('');
  // has(name): is this thing in the part? (book.js: the owner takes things out and puts them in.)
  function svg(k,has=()=>true){const l=L[k];let seed=7+k*131,o=S('rect',{width:W,height:H,fill:l.sky});const R=()=>(seed=seed*48271%2147483647)/2147483647;
    if(l.core){
      // From above: the fire in the middle, a broken ring of rock round it, ribs to hide behind.
      const cx=W/2,cy=H*.5;for(const [q,c,a] of [[150,'#ff5a26',.16],[96,'#ff7a2e',.28],[62,'#ffb04a',.6],[40,'#fff0c0',.95]])o+=S('circle',{cx,cy,r:q,fill:c,opacity:a});
      const ring=(a,b,r0,r1)=>{const n=26,p=[];for(let i=0;i<=n;i++){const t=a+(b-a)*i/n,q=r1+(R()-.5)*13;p.push([cx+Math.cos(t)*q,cy+Math.sin(t)*q*1.12]);}for(let i=n;i>=0;i--){const t=a+(b-a)*i/n,q=r0+(R()-.5)*11;p.push([cx+Math.cos(t)*q,cy+Math.sin(t)*q*1.12]);}return p.map(v=>v.map(x=>x.toFixed(1)).join()).join(' ');};
      for(const [a,b] of [[-1.35,.55],[.72,2.0],[2.18,3.75],[3.95,4.78]]){const p=ring(a,b,96,160);o+=S('polygon',{points:p,fill:'#07090d',opacity:.5,transform:'translate(4,6)'})+S('polygon',{points:p,fill:l.rock,stroke:'#2a1610','stroke-width':3});}
      for(const t of [-.9,-.1,1.35,2.6,3.3,4.35])o+=S('rect',{x:-7,y:-19,width:14,height:38,rx:4,fill:'#3a2a24',stroke:'#c98a5a','stroke-width':1.5,transform:`translate(${(cx+Math.cos(t)*130).toFixed(1)},${(cy+Math.sin(t)*146).toFixed(1)}) rotate(${(t*57.3).toFixed(0)})`});
    }else if(l.ride){
      // From above, a little aslant: the plain before sunrise, his footprints, the way of the horse, his foot far ahead.
      o+=S('path',{d:`M0,${H*.2}Q${W*.3},${H*.13} ${W*.55},${H*.17}T${W},${H*.14}V${H}H0Z`,fill:l.rock})+S('path',{d:`M0,${H*.2}L46,${H*.1}L92,${H*.18}L150,${H*.07}L214,${H*.16}`,fill:'#54688a',opacity:.8});
      for(let i=0;i<60;i++){const y=H*(.22+R()*.76);o+=S('ellipse',{cx:(R()*W).toFixed(1),cy:y.toFixed(1),rx:(2+y/60).toFixed(1),ry:(1+y/130).toFixed(1),fill:R()<.5?'#2f4a2e':'#567a4a',opacity:.7});}
      for(const [x,y,q] of [[96,.86,1],[216,.7,.86],[126,.545,.7],[214,.43,.56]])o+=S('ellipse',{cx:x,cy:H*y,rx:44*q,ry:21*q,fill:'#1d2418',opacity:.85})+S('ellipse',{cx:x,cy:H*y-3*q,rx:36*q,ry:14*q,fill:'#2c3a24'});
      o+=S('path',{d:`M60,${H*.94}C150,${H*.86} 40,${H*.68} 150,${H*.62}S260,${H*.5} 178,${H*.42}S232,${H*.3} 244,${H*.265}`,fill:'none',stroke:'#000','stroke-width':9,opacity:.4,'stroke-linecap':'round'})+S('path',{d:`M60,${H*.94}C150,${H*.86} 40,${H*.68} 150,${H*.62}S260,${H*.5} 178,${H*.42}S232,${H*.3} 244,${H*.265}`,fill:'none',stroke:C.s,'stroke-width':5,'stroke-linecap':'round'});
      o+=S('path',{d:`M232,0H300V${H*.17}Q330,${H*.19} 326,${H*.25}H228Q222,${H*.2} 236,${H*.17}Z`,fill:'#8d7355',stroke:'#2c2117','stroke-width':3})+S('path',{d:`M236,${H*.1}H299M234,${H*.17}H300`,stroke:'#5b4a36','stroke-width':3})+S('circle',{cx:60,cy:H*.94,r:6.5,fill:'#ffe9b0',stroke:'#3a2a10','stroke-width':2});
    }else if(l.hand){
      for(let i=0;i<46;i++)o+=S('circle',{cx:(R()*W).toFixed(1),cy:(R()*H).toFixed(1),r:(.5+R()*1.1).toFixed(1),fill:'#fff',opacity:(.25+R()*.5).toFixed(2)});
      // His hand, raised before his face: the arm from below, the palm, four fingers, the thumb.
      const finger=(x,a,b,r)=>S('rect',{x:X(x)-r,y:Y(b),width:2*r,height:Y(a)-Y(b),rx:r}),body=S('rect',{x:X(-12),y:Y(.2),width:X(12)-X(-12),height:H-Y(.2)})+S('rect',{x:X(-22),y:Y(.58),width:X(22)-X(-22),height:Y(.14)-Y(.58),rx:34})+finger(-16.5,.5,.86,23)+finger(-5.6,.5,.97,24)+finger(5.6,.5,1.02,24)+finger(16.5,.5,.9,23)+`<path d="M${X(20)},${Y(.2)}Q${X(33)},${Y(.34)} ${X(29.5)},${Y(.6)}Q${X(26)},${Y(.64)} ${X(24.5)},${Y(.56)}L${X(18)},${Y(.4)}Z"/>`;
      o+=`<g fill="#07090d" opacity=".6" transform="translate(4,5)">${body}</g><g fill="${l.rock}">${body}</g>`;for(const x of [-11,0,11])o+=S('path',{d:`M${X(x)},${Y(.93)}V${Y(.56)}`,stroke:'#0d1119','stroke-width':5,'stroke-linecap':'round'});
      for(const [y,a,b] of [[.7,-21,21],[.82,-20,20],[.2,-12,12]])o+=S('path',{d:`M${X(a)},${Y(y)}q${(X(b)-X(a))/2},9 ${X(b)-X(a)},0`,stroke:'#0d1119','stroke-width':2.5,fill:'none',opacity:.6});
      // The light of his eye.
      o+=S('path',{d:`M${W},${Y(.76)}L0,${Y(1.06)}V${Y(.44)}Z`,fill:'#ffc861',opacity:.2})+S('circle',{cx:W,cy:Y(.76),r:26,fill:'#ffb23e',opacity:.85})+S('circle',{cx:W,cy:Y(.76),r:14,fill:'#fff3cf'});
      o+=S('path',{d:`M${X(0)},${Y(.4)}V${Y(.17)}m-8,-10l8,11l8,-11`,stroke:'#fff','stroke-width':4,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',opacity:.9});
    }else{
      for(let r=0,y=-14;y<H+20;y+=17,r++)for(let x=-14+(r%2)*13;x<W+20;x+=26)o+=S('path',{d:`M${x-13},${y}h26v9q-13,17 -26,0z`,fill:l.tile,opacity:(.72+.28*R()).toFixed(2),stroke:'#22262a','stroke-width':1.4});
      const e=[...l.w.map(([y,a])=>[a,y]),...l.w.slice().reverse().map(([y,,b])=>[b,y])],pts=[];e.forEach(([x,y],i)=>{const [a,b]=e[(i+1)%e.length];for(let t=0;t<1;t+=.2)pts.push([X(x+(a-x)*t+(R()-.5)*4.2),Y(y+(b-y)*t)+(R()-.5)*13]);});const d='M'+pts.map(p=>p.map(v=>v.toFixed(1)).join()).join('L')+'Z';
      o+=S('path',{d,fill:'#1a1714',transform:'translate(3,4)',opacity:.6})+S('path',{d,fill:l.rock,stroke:'#2b2620','stroke-width':3});
      for(let i=0;i<40;i++){const a=l.w[Math.floor(R()*(l.w.length-1))],y=a[0]+R()*.1,x=a[1]+4+R()*(a[2]-a[1]-8);o+=S('path',{d:`M${X(x).toFixed(1)},${Y(y).toFixed(1)}q${(8+R()*14).toFixed(1)},${(-4+R()*8).toFixed(1)} ${(18+R()*22).toFixed(1)},${(R()*8).toFixed(1)}`,stroke:'#00000030','stroke-width':2,fill:'none'});}
      if(l.green)for(let i=0;i<16;i++){const a=l.w[Math.floor(R()*(l.w.length-1))];o+=S('ellipse',{cx:X(a[1]+3+R()*14).toFixed(1),cy:Y(a[0]).toFixed(1),rx:(7+R()*11).toFixed(1),ry:(4+R()*5).toFixed(1),fill:'#55702f',opacity:.7});}
      if(l.glow)o+=S('circle',{cx:X(3),cy:Y(.68),r:46,fill:'#ff3b1f',opacity:.35})+S('circle',{cx:X(3),cy:Y(.68),r:22,fill:'#ff6a3a',opacity:.6});
    }
    for(const [a,b,c,d] of l.link)o+=S('path',{d:`M${X(a)},${Y(b)}L${X(c)},${Y(d)}`,stroke:'#fff',opacity:.55,'stroke-width':2.5,'stroke-dasharray':'7 6'});
    for(const r of ['h','s','q'])o+=S('path',{d:curve(l[r]),fill:'none',stroke:'#000',opacity:.45,'stroke-width':9,'stroke-linecap':'round'})+S('path',{d:curve(l[r]),fill:'none',stroke:C[r],'stroke-width':5,'stroke-linecap':'round',...(r==='h'?{'stroke-dasharray':'2 10'}:{})});
    for(const [x,y] of l.camp)o+=S('circle',{cx:X(x),cy:Y(y),r:15,fill:'#ffcf6b',opacity:.28})+S('circle',{cx:X(x),cy:Y(y),r:6.5,fill:'#ffe9b0',stroke:'#3a2a10','stroke-width':2});
    for(const [x,y] of l.fly)o+=S('path',{d:`M${X(x)-11},${Y(y)+5}L${X(x)},${Y(y)-13}L${X(x)+11},${Y(y)+5}h-6v11h-10v-11z`,fill:'#ffcf6b',stroke:'#2a1c08','stroke-width':2});
    // (thing: a click on the word opens its card: book.js.)
    const tag=(x,y,s,n,c,b)=>{const w=s.length*6.9+13,q=Math.max(4,Math.min(W-w-4,X(x)));return `<g${n?` data-thing="${T(n)}"`:''}>`+S('rect',{x:q.toFixed(1),y:(Y(y)-11).toFixed(1),width:w.toFixed(1),height:20,rx:5,fill:b})+S('text',{x:(q+6).toFixed(1),y:(Y(y)+4).toFixed(1),fill:c,'font-size':13,'font-family':'Segoe UI,Ubuntu,system-ui,sans-serif'},T(s))+'</g>';};
    for(const [x,y,s,n] of l.mark)if(!n||has(n))o+=tag(x,y,s,n,'#fff','#000000b8');for(const [x,y,s,n] of l.foe)if(!n||has(n))o+=tag(x,y,'◆ '+s,n,'#ffe0dc','#8e2a22e6');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of part ${k+1} with its three ways">${o}</svg>`;}
  const key='<b style="--c:#7fc96b">long way, safe</b><b style="--c:#ff9d3b">quick way, machines</b><b style="--c:#b58cff">hidden way</b><b style="--c:#fff">dashes: change your way</b><b style="--c:#ffe9b0">camp</b><b style="--c:#ffcf6b">arrow: he throws you up</b><b style="--c:#d0483c">creature</b>';
  return {svg,L,key};
})();
