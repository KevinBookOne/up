'use strict';
// THE SHIELD BEETLE, HEARD. Its flight is made beat by beat: every stroke of its wings is a push of air of its own and a rush behind it, no two alike in time, strength or edge; its shell
// knocks along. No oscillator, no tone. What it does with its body (opens, rams, scrapes, bursts) is made as the guns are (gun-sound.js): blast, gas, thump, snap, everything of one blow
// through one squeeze: dense, dry, strong. Built from shotParts (turret-sound.js), plain arithmetic on samples, no files (runs in Node, in the page, in a worker).
// The owner's number: 1 deep and slow (his choice of 29 December), 2 rough and angry, 3 fast and sharp. This one word changes all of it.
const BEETLE_FLIES=1;
// Of the game (foe-beetle.js; audio.js: part, partLoop):
//   heard(e, r): what is heard of an event, r metres off: {x: samples, v, corner (Hz, of a lowpass), wait (s)}, or null. WHEN[type]=[kind, how loud]; FAR[kind]: that much of it is heard however far it is: the warnings. One of KINDS[kind][1], never the same twice in a row
//     (struggles: as long as e.s; clang: by e.how). {type:'shard', s}: one plate of its shell goes into the rock, s seconds from now
//   flight(c, toward, r): its wings, every picture: {l: [[samples, v], [samples, v]], pitch, corner, beat}: two rounds played side by side with one pitch, at ease and straining, one fades into the other; toward: m/s nearer; beat: strokes a second
//   warm(): true while something is still to be made (by a worker, beside the game; where there is none: one piece a call); ready(): all of it now; choose(n): another number
const beetleSound=(make=>Object.assign(make(),{source:''+make}))(()=>{
  const {tanh,exp,sin,cos,pow,sqrt,PI,min,max,round,abs,floor}=Math,RATE=48000;
  // beat: strokes down a second; push: how long the air's push is (s), down and up; rush: its corner (Hz), how long, how much, and how much of it is the wing's own, the same at each beat (that makes it buzz; the rest is air, new each time); late: the left wing after the right one (s, up to); wild: how uneven in time, in strength; limp: every so many beats one is stronger, by how much;
  // chitin: how often in a beat the shell knocks, how high (Hz), how much; chest: what is hollow in it: [Hz, how wide, how much] ..; press: the squeeze. size: its blows: 1 as large as they are, more: lower and longer.
  const SETS={
    1:{name:'Deep and slow',beat:44,push:[.0040,.0025],up:.55,rush:[1450,.0055,3.6,.50],late:.0010,wild:[.009,.34],limp:[2,.22],chitin:[.45,1700,.9],chest:[[130,1,.7],[300,1.1,.7]],press:1.9,size:1.18},
    2:{name:'Rough and angry',beat:58,push:[.0023,.0014],up:.80,rush:[3000,.0027,3.4,.42],late:.0012,wild:[.014,.50],limp:[3,.65],chitin:[1.5,3000,1.6],chest:[[170,1,.6],[430,1.1,.45]],press:2.7,size:1},
    3:{name:'Fast and sharp',beat:71,push:[.0010,.0007],up:.74,rush:[5600,.0019,2.7,.58],late:.0004,wild:[.006,.36],limp:[2,.16],chitin:[.45,4200,.55],chest:[[260,1,.55],[900,1.2,.35]],press:2.5,size:.82}};
  // How loud to an ear, as from 1.2 m: the flight over all of it; the rest: seconds, how many, the loudest 40 ms (loud).
  const FLIES=.10,KINDS={breath:[1.1,3,.016],opens:[.55,2,.066],leaves:[.45,2,.045],comes:[.5,2,.10],passes:[.4,3,.13],hit:[.4,2,.18],ram:[1.5,2,.20],bounces:[.6,2,.18],stuck:[.7,4,.075],free:[.7,2,.055],clang:[.2,6,.06],swell:[.27,2,.05],burst:[1.3,2,.34],shard:[.12,5,.05],lands:[.6,2,.028],shut:[.2,2,.042]};
  const WHEN={breath:['breath',1],opens:['opens',2.2],flies:['leaves',1],rams:['comes',2.1],passes:['passes',1],hit:['hit',1],sticks:['ram',1],bounces:['bounces',1],struggles:['stuck',1],frees:['free',1],clang:['clang',1],swells:['swell',1.4],bursts:['burst',1],lands:['lands',1],shut:['shut',1],shard:['shard',1]},
    FAR={opens:.55,comes:.45,ram:.30,bounces:.25,free:.20,swell:.30,burst:.40,clang:.35,shard:.12},LONG=[.27,.36,.47,.60];
  const over=(x,f)=>{const k=exp(-2*PI*f/RATE),o=new Float32Array(x.length);let p=0,y=0;for(let i=0;i<x.length;i++){y=k*(y+x[i]-p);p=x[i];o[i]=y;}return o;};
  function loud(x){const h=over(over(x,140),140),n=round(.04*RATE);let s=0,m=0;for(let i=0;i<h.length+n;i++){if(i<h.length)s+=h[i]*h[i];if(i>=n)s-=h[i-n]*h[i-n];if(s>m)m=s;}return sqrt(m/n);}
  function make(id=1){
    const S=SETS[id],Z=S.size,P0=shotParts(20261229+id*101),{buf,add,high}=P0,kept=new Map();
    function low(x,f){const o=new Float32Array(x.length),w=1-exp(-2*PI*f/RATE);let a=0,b=0;for(let i=0;i<x.length;i++){a+=w*(x[i]-a);b+=w*(a-b);o[i]=b;}return o;}
    // A band round f, wide (Q about 1): what is hollow in it, never a tone. round: it goes round (a loop).
    function band(x,f,Q,round_){const o=new Float32Array(x.length),w=2*PI*f/RATE,al=sin(w)/(2*Q),n=1+al,b=al/n,c=-2*cos(w)/n,d=(1-al)/n;let x1=0,x2=0,y1=0,y2=0;for(let k=round_?0:1;k<2;k++)for(let i=0;i<x.length;i++){const y=b*(x[i]-x2)-c*y1-d*y2;x2=x1;x1=x[i];y2=y1;y1=y;o[i]=y;}return o;}
    // ---------- the wings ----------
    // One stroke into o at sample j (o goes round): a push (up at once, through nothing into a pull) and the air that rushes after it.
    function stroke(P,o,j,T,v,f,d,r,own){
      const n=round(max(T*7,d*6)*RATE),L=o.length,w=1-exp(-2*PI*f/RATE),up=max(3,T*.10*RATE),q=S.rush[3];let a=0,b=0;
      for(let i=0;i<n;i++){const t=i/RATE,e=exp(-t/d)*min(1,t/.0005);a+=w*(own[i%own.length]*q+P.R(-1,1)*(1-q)*1.15-a);b+=w*(a-b);o[(j+i)%L]+=v*((1-t/T)*exp(-t/T)*min(1,i/up)+r*b*e);}}
    // The shell knocks: chitin, dry as a nail on a board, over in 2 ms.
    function knock(P,o,j,f,v){const L=o.length,w=1-exp(-2*PI*f*1.5/RATE),d=P.R(.0004,.0011);let a=0,p=0;for(let i=0;i<240;i++){a+=w*(P.R(-1,1)-a);const y=a-.8*p;p=a;o[(j+i)%L]+=v*y*min(1,i/3)*exp(-i/RATE/d);}}
    // n beats at even length, each with its own faults. hard 0..1: how much it strains. shape(k 0..1): how strong, over the whole. rock: the wings strike stone.
    function beats(P,n,hard,{shape=null,ends=false,rock=0}={}){
      const T=1/S.beat,o=buf(n*T+(ends?.06:0)),L=o.length,how=[],wing=[0,1,2,3].map(()=>Float32Array.from({length:1800},()=>P.R(-1,1)));let slow=0,mid=0,late=0;
      for(let k=0;k<n;k++){
        // (What it does slowly, over some beats, and what only this beat does.)
        slow=slow*.93+P.R(-1,1)*.30;mid=mid*.55+P.R(-1,1)*.5;late=min(1,max(0,late+P.R(-.25,.25)));
        const near=ends?1:min(1,(n-k)/8,(k+1)/8),v=(1+S.wild[1]*(.55*slow*near+.6*mid+.5*P.R(-1,1)))*(1+(k%S.limp[0]===0?S.limp[1]*(1+hard*.6):0))*(shape?shape(k/n):1);
        how.push(max(.25,v));const at=(k+S.wild[0]*(1+.5*hard)*(P.R(-1,1)+.6*mid))*T,j=q=>((round((at+q)*RATE)%L)+L)%L,f=S.rush[0]*(1+.35*hard)*P.R(.88,1.14),r=S.rush[2]*(1+.3*hard);if(v<.02)continue;
        // Down, both wings, the left one a little late; up again, weaker and with a sharper edge.
        const l=S.late*(.2+.8*late);stroke(P,o,j(0),S.push[0]*P.R(.94,1.06),v,f,S.rush[1],r,wing[0]);stroke(P,o,j(l),S.push[0]*P.R(.92,1.08),v*.8,f,S.rush[1],r,wing[1]);
        const u=T*(.47+.012*mid);stroke(P,o,j(u),S.push[1]*P.R(.9,1.1),-v*S.up*P.R(.75,1.2),f*1.35,S.rush[1]*.8,r*1.1,wing[2]);stroke(P,o,j(u+l*.7),S.push[1]*P.R(.9,1.1),-v*S.up*.7,f*1.35,S.rush[1]*.8,r*1.1,wing[3]);
        for(let c=S.chitin[0]*(1+hard*.8)*(1+2*rock);c>0;c--)if(P.R(0,1)<c)knock(P,o,j(P.R(0,1)*T*.9),S.chitin[1]*P.R(.6,1.5),S.chitin[2]*v*pow(P.R(.35,1.15),2)*(1+rock));
        if(rock&&P.R(0,1)<.7)add(o,P.thump(.03,P.R(230,330)/Z,120/Z,.006,.007),((at+.002)%(n*T)+n*T)%(n*T),.8*rock*v);
      }
      const y=buf(0+L/RATE);for(let i=0;i<L;i++)y[i]=o[i];for(const [f,Q,v] of S.chest){const b=band(o,f,Q,!ends);for(let i=0;i<L;i++)y[i]+=v*(1+(f>250?hard*.5:0))*b[i];}
      y.how=how;y.T=T;return y;}
    const press=(x,k)=>{let s=0;for(const v of x)s+=v*v;const g=k*.5/sqrt(s/x.length+1e-9),h=x.how,n=h?h.length:0;
      // (The squeeze makes every beat as strong as the next: a machine. So each has its own strength after it as well.)
      return x.map((v,i)=>{let e=1;if(h){const u=i/RATE/x.T-.35,k=floor(u),q=u-k,w=q*q*(3-2*q);e=pow(h[(k%n+n)%n]*(1-w)+h[((k+1)%n+n)%n]*w,.75);}return e*tanh(g*v)/tanh(max(1,k));});};
    const loop=hard=>{const P=shotParts(77+id*13+hard*7),n=round(S.beat*4/S.limp[0])*S.limp[0],x=press(beats(P,n,hard),S.press*(1+.25*hard));
      // (So loud to an ear, over all of it; the pull to one side that the squeeze leaves is taken out.)
      let m=0;for(const v of x)m+=v;m/=x.length;const y=x.map(v=>v-m),h=high(high(add(buf(y.length*2/RATE),y).map((v,i)=>y[i%y.length]),140),140).subarray(y.length);let s=0;for(const v of h)s+=v*v;const g=FLIES*(1+.35*hard)/sqrt(s/h.length);return y.map(v=>v*g);};
    // ---------- its blows ----------
    const to=(x,v)=>{const g=v/loud(x);return x.map(y=>y*g);};
    const soft=(x,s)=>{const n=round(s*RATE);for(let i=0;i<n;i++)x[x.length-1-i]*=sin(PI/2*i/n)**2;return x;},squeeze=(x,k)=>x.map(v=>tanh(k*v)/tanh(k));
    // l: [what, .., when, how much] ..: iron: its height, how long it rings; thump: from, to (Hz), how fast it falls, how long; snap, blast: how long; gas: top, floor (Hz), how fast it turns dull, how long; skin: a dull rush, its corner (Hz), how long.
    function blow(P,s,k,l){const x=buf(s);for(const [w,...q] of l){const v=q.pop(),t=q.pop();
      add(x,w==='iron'?P.iron(q[0]/Z,q[1],max(.03,q[1]*7)):w==='thump'?P.thump(min(s,q[3]*6),q[0]/Z,q[1]/Z,q[2],q[3]*Z):w==='snap'?P.snap(1,q[0]):w==='blast'?P.blast(q[0]*Z):w==='gas'?P.roar(min(s,q[3]*7),q[0],q[1]/Z,q[2]*Z,q[3]*Z):low(P.roar(q[1]*7,q[0]*2,q[0],.02,q[1]),q[0]),t,v);}
      return soft(squeeze(x,k),min(.06,s*.4));}
    // Stones and splinters: dry, each its own size, fewer and fewer.
    function crumbs(P,o,t,s,n,v,big=1){for(let i=0;i<n;i++){const u=pow(P.R(0,1),1.7),z=P.R(.5,1.6)/big,a=v*P.R(.25,1)*(1-.6*u),x=buf(.05);add(x,P.thump(.03,620*z,330*z,.003,.0045),0,.6);add(x,low(P.snap(1,.0016),5200*z),0,1);add(o,squeeze(x,1.8),t+s*u,a);}return o;}
    // The rock answers once, low; no hall.
    const answer=(x,s,l)=>{const o=add(buf(s),x);for(const [t,v,f] of l){const y=high(low(x,f),90);add(o,y,t,v);add(o,y,t*1.09,v*.6);}return soft(o,.12);};
    const DO={
      // The scale springs open: a catch gives way, one wing case, then the other stands.
      open(P){const x=buf(.5);add(x,blow(P,.2,2.6,[['iron',1.5,.005,0,.6],['snap',.0012,0,.5],['iron',.62,.013,.022,1.1],['iron',1.05,.009,.022,.8],['thump',185,82,.012,.018,.020,.8],['snap',.002,.022,.7]]));add(x,blow(P,.2,2.6,[['iron',.70,.012,0,1],['iron',1.2,.008,0,.7],['thump',205,92,.012,.016,0,.7],['snap',.0018,0,.6]]),.068,.85);return crumbs(P,x,.05,.3,7,.10);},
      // Dry skins folded twice: they are shaken out, beat for beat faster.
      unfold(P){const x=buf(.5);let t=.01;for(let i=0;t<.36;i++){const v=.45+.55*t/.36,y=buf(.06);add(y,low(P.roar(.05,5200,1400,.006,.007),3600),0,1.6);add(y,P.blast(S.push[0]*1.2),0,.9);add(y,P.snap(.35,.0012),P.R(.002,.006));add(x,squeeze(y,2),t,v*P.R(.8,1.1));t+=(.075-.13*t)*P.R(.85,1.15);}return soft(x,.08);},
      // All of it into the rock: the horn, then the whole body behind it; the wall cracks, stones come down.
      ram(P){const x=blow(P,.34,3.2,[['blast',.0016,0,1],['blast',.0056,.0003,1],['gas',7800,420,.026,.055,0,3.4],['thump',172,56,.022,.085,0,1.05],['snap',.009,0,1.7],['iron',.42,.016,0,.9],['iron',.74,.011,0,.7]]),o=add(buf(1.25),x);
        add(o,blow(P,.2,2.8,[['thump',200,85,.012,.024,0,.9],['iron',.95,.009,0,.9],['skin',1500,.014,0,1]]),.052,.5);
        for(let i=0,t=.06;i<5;i++){add(o,blow(P,.09,2.6,[['snap',.0022,0,1.2],['blast',.0007,0,.8],['thump',P.R(260,420),P.R(140,200),.005,.008,0,.6]]),t,.34*P.R(.6,1)*(1-.12*i));t+=P.R(.025,.075);}
        crumbs(P,o,.10,.95,34,.12,1.1);return answer(o,1.5,[[.19,.16,1300]]);},
      // Its wings against the stone: on, and off as suddenly.
      wings(P,n){const s=LONG[n],k=round(s*S.beat),x=press(beats(P,k,1,{ends:true,rock:1,shape:u=>min(1,.35+u*5)*(u>.86?.55:1)}),S.press*1.4);return soft(x,.05);},
      // Six claws look for a hold: it catches and slips; short and dry, never a whistle.
      scrape(P,n){const s=LONG[n]+.10,o=buf(s+.06);for(let leg=0;leg<2+(n&1);leg++){let t=P.R(0,.06);const f=P.R(1500,2700),e=s*P.R(.7,1);while(t<e){const v=pow(P.R(.4,1),1.5)*sin(PI*min(1,.12+t/e*.85)),x=buf(.014);add(x,low(high(P.roar(.012,f*2.4,f*1.4,.004,P.R(.0012,.0034)),700),f*2),0,2.4);add(x,P.thump(.012,430,240,.002,.0025),0,.35);add(o,squeeze(x,2.2),t,v);t+=P.R(.004,.017)*(1+.8*(P.R(0,1)<.12?5:0));}}return soft(crumbs(P,o,.04,s*.8,5,.25,.8),.04);},
      // It tears itself out.
      free(P){const o=buf(.7);add(o,blow(P,.2,2.6,[['thump',185,90,.010,.018,0,.7],['snap',.003,0,1.3],['skin',1700,.018,0,1.3],['iron',.8,.010,.004,.9]]));return soft(crumbs(P,o,.03,.5,16,.22),.1);},
      // Hit in the soft end: it swells: what is in it hisses, the shell cracks, faster and faster, up to the moment it bursts (.25 s).
      swell(P){const o=buf(.27),x=P.roar(.27,2600,2600,1,9),y=high(low(x,3400),500);for(let i=0;i<o.length;i++){const t=i/RATE,k=t/.25;o[i]=2.6*y[i]*min(1,t/.008)*(.30+.70*k*k)*(1+.35*sin(2*PI*(19*t+60*t*t)));}
        add(o,blow(P,.08,2.4,[['thump',230,125,.007,.010,0,.8],['skin',1800,.008,0,1.1]]),0,.45);for(let t=.03;t<.25;t+=(.040-.12*t)*P.R(.7,1.2)){const x=buf(.02);add(x,P.snap(1,.0011));add(x,P.thump(.015,520,300,.002,.003),0,.6);add(o,squeeze(x,2),t,.35+2*t);}
        return soft(o,.004);},
      // A hollow blow: the shell gives, fire, and its pieces go into the rock.
      burst(P){const x=blow(P,.55,3.4,[['blast',.0019,0,1],['blast',.0070,.0004,1.1],['gas',8600,340,.034,.072,0,3.8],['thump',150,46,.028,.115,0,1.25],['thump',118,74,.030,.075,.034,.85],['snap',.010,0,2],['iron',.38,.016,.002,.8]]),o=add(buf(1.1),x);
        add(o,high(low(P.roar(.5,1900,420,.14,.10),2400),160),.02,.32);crumbs(P,o,.11,.85,26,.085,1.1);return answer(o,1.3,[[.19,.13,1300]]);},
      // ---------- as the game hears it: one sound for each thing that happens ----------
      // Its catch, its cases, the wings shaken out: until it lifts (.45 s).
      opens(P,n){const o=add(buf(.55),to(DO.open(P),1));return add(o,to(DO.unfold(P),.5),.12+.01*n);},
      // A burst of its wings against the rock, and its legs look for a hold.
      stuck(P,n){const x=to(DO.wings(P,n),1),o=add(buf(LONG[n]+.24),x,.01);return soft(add(o,to(DO.scrape(P,n),.42),0),.05);},
      // Asleep: air goes in at the seams and out, a dry leaf trembles in it, the shell gives.
      breath(P){const o=buf(1.1),x=high(low(P.roar(1.1,4000,4000,1,9),P.R(850,1100)),170),f=P.R(21,27);for(let i=0;i<o.length;i++){const t=i/RATE,a=sin(PI*min(1,t/.42))**2*(t<.42?1:0),b=t>.46?sin(PI*pow((t-.46)/.64,.6))**2:0;o[i]=x[i]*(.75*a+b)*(1+.45*sin(2*PI*f*t+2*sin(9*t)));}
        for(let i=0;i<5;i++)add(o,squeeze(add(P.snap(.6,.0009),P.thump(.012,480,300,.002,.002),0,.6),1.6),P.R(.12,.85),.10*P.R(.4,1));return soft(o,.05);},
      // Off the wall: six legs push, the air goes under the wings.
      leaves(P){const o=add(buf(.45),blow(P,.18,2.6,[['thump',190,84,.012,.022,0,1],['blast',.0042,.004,.8],['skin',1500,.022,.002,1.5],['snap',.0016,0,.5]]));add(o,high(low(P.roar(.4,2600,600,.10,.09),2200),150),.02,.8);return soft(crumbs(P,o,.03,.35,9,.14,.9),.08);},
      // The straight begins: both cases are thrown back against their stops, then nothing but air, more and more of it, until the horn is there (.5 s).
      comes(P){const o=buf(.5),x=P.roar(.5,9000,9000,1,9);let a=0,b=0;for(let i=0;i<o.length;i++){const t=i/RATE,k=t/.5,w=1-exp(-2*PI*(420+3000*k*k)/RATE);a+=w*(x[i]-a);b+=w*(a-b);o[i]=2.4*b*pow(k,1.5)*(1+.3*sin(2*PI*(30*t+26*t*t)))*min(1,(.5-t)/.004);}
        const h=high(o,160);for(const [t,v] of [[0,1],[.052,.8]])add(h,blow(P,.12,2.8,[['snap',.0018,0,1],['iron',.66,.010,0,.8],['iron',1.15,.007,0,.6],['thump',225,105,.009,.013,0,1],['blast',.0012,0,.7]]),t,v*.8);return h;},
      // By your ear: it pushes the air before it and drags it behind.
      passes(P){const o=add(buf(.4),blow(P,.26,2.4,[['blast',.0062,0,1.2],['thump',P.R(125,145),62,.03,.040,0,.8],['gas',P.R(3800,4800),420,.05,.055,0,3]]));return soft(add(o,high(low(P.roar(.38,2200,380,.09,.10),2600),130),.01,.7),.1);},
      // Its horn and all of it against you: dull, close, no ring.
      hit(P){const o=add(buf(.4),blow(P,.24,3,[['blast',.0032,0,1],['thump',168,60,.018,.046,0,.9],['skin',2300,.020,0,4],['gas',5200,500,.016,.026,0,2.6],['snap',.006,0,1.6],['iron',.5,.007,0,.5]]));return add(o,blow(P,.12,2.6,[['thump',240,110,.01,.016,0,.9],['iron',1.1,.006,0,.6],['skin',1900,.010,0,1.2]]),.046,.45);},
      // Iron on iron: thick plates, held, over at once; it rattles as it is thrown back.
      bounces(P){const o=add(buf(.6),blow(P,.28,3.2,[['blast',.0026,0,1],['iron',.40,.020,0,1.1],['iron',.66,.015,0,.9],['iron',1.12,.009,0,.7],['thump',188,66,.018,.045,0,1],['gas',7000,500,.012,.020,0,2],['snap',.005,0,1.1]]));for(let i=0,t=.07;i<4;i++){add(o,blow(P,.09,2.6,[['iron',P.R(.7,1.3),.009,0,1],['thump',P.R(200,280),120,.007,.010,0,.8],['snap',.0014,0,.6]]),t,.34*P.R(.6,1)*(1-.17*i));t+=P.R(.035,.075);}return soft(o,.1);},
      // 0..2: a bullet goes off its back; 3..5: the pickaxe does not get in.
      clang(P,n){const o=buf(.2);add(o,n<3?blow(P,.14,3.2,[['snap',.0030,0,2.2],['gas',7600,1500,.006,.009,0,3],['iron',P.R(1.05,1.2),.005,0,.6],['iron',P.R(1.25,1.45),.004,.0012,.6],['iron',P.R(1.9,2.3),.003,0,.5],['thump',330,170,.006,.010,0,.9]]):blow(P,.18,3.2,[['snap',.0030,0,1.7],['gas',5200,900,.008,.011,0,2.8],['iron',P.R(.72,.82),.006,0,.7],['iron',P.R(.9,1.05),.005,.0015,.6],['thump',255,112,.009,.017,0,1.1]]));return soft(o,.04);},
      // A plate of its shell goes into the rock.
      shard(P){const k=P.R(.65,1.5),o=add(buf(.12),blow(P,.09,2.8,[['iron',1.1*k,.0045,0,.7],['iron',1.35*k,.0035,.001,.5],['gas',5600,1000,.006,.009,0,2.4],['thump',240*k,120*k,.006,.011,0,1.1],['snap',.0026,0,1.5]]));return soft(crumbs(P,o,.012,.07,3,.2,.8),.03);},
      // Six claws on the stone, the skins folded away.
      lands(P){const o=buf(.6);for(let i=0,t=.015;i<6;i++){add(o,blow(P,.05,2.2,[['thump',P.R(360,470),230,.003,.005,0,.9],['snap',.0011,0,.8],['iron',P.R(1.4,1.9),.004,0,.4]]),t,P.R(.5,1)*(i%2?.7:1));t+=P.R(.022,.062);}
        for(let i=0,t=.27;i<4;i++){const y=buf(.05);add(y,low(P.roar(.045,4200,1200,.006,.007),3000),0,1.6);add(y,P.snap(.3,.001),.003);add(o,squeeze(y,2),t,.55-.09*i);t+=.045+.014*i;}return soft(o,.06);},
      // One case down, the other over it: a scale again.
      shut(P){const o=add(buf(.2),blow(P,.12,2.6,[['iron',.92,.008,0,.8],['thump',215,100,.009,.013,0,.8],['snap',.0016,0,.6]]),0,.7);return add(o,blow(P,.13,2.8,[['iron',.62,.011,0,1],['thump',188,80,.012,.020,0,1],['snap',.0018,0,.6]]),P.R(.036,.050));}
    };
    const NAMES=Object.keys(DO),once=(k,f)=>{if(!kept.has(k))kept.set(k,f());return kept.get(k);},part=(k,n)=>DO[k](shotParts(20261229+id*997+NAMES.indexOf(k)*61+n*17),n);
    return {name:S.name,RATE,beat:S.beat,kept,loop:hard=>once('loop'+(hard?1:0),()=>loop(hard?1:0)),one:(what,n=0)=>once(what+n,()=>to(high(part(what,n),28),KINDS[what][2]))};
  }
  // From r metres: less, and the highs first; 340 m/s.
  const air=r=>[pow(1.7/(.5+max(.7,r)),.78),min(15000,900+15500*exp(-r/11))],pitch=v=>340/(340-max(-60,min(60,v))),ease=(a,b,t)=>{const k=max(0,min(1,(t-a)/(b-a)));return k*k*(3-2*k);};
  // ---------- for the game ----------
  let id=0,M=null,work=null,last={};
  const ALL=[['loop',0],['loop',1]];for(const k in KINDS)for(let n=0;n<KINDS[k][1];n++)ALL.push([k,n]);
  const choose=n=>{if(n!==id){id=n;M=make(n);if(work)work.terminate();work=null;}return M;},mine=()=>M||choose(BEETLE_FLIES),left=()=>ALL.filter(([k,n])=>!mine().kept.has(k+n)),get=(k,n)=>k==='loop'?mine().loop(n):mine().one(k,n);
  function warm(){
    const l=left();if(!l.length){if(work&&work.terminate)work.terminate();work=null;return false;}
    if(work===null&&typeof Worker!=='undefined'&&typeof Blob!=='undefined')try{
      const url=URL.createObjectURL(new Blob(['const BEETLE_FLIES='+id+',shotParts='+shotParts+',B=('+beetleSound.source+')();const m=B.make('+id+');for(const [k,n] of '+JSON.stringify(ALL)+'){const x=k==="loop"?m.loop(n):m.one(k,n);postMessage([k+n,x]);}'],{type:'text/javascript'})),m=M;
      work=new Worker(url);work.onmessage=e=>{if(!m.kept.has(e.data[0]))m.kept.set(...e.data);};work.onerror=()=>{work=0;};
    }catch{work=0;}
    if(!work)get(...l[0]);return true;}
  const ready=()=>{for(const q of left())get(...q);};
  function next(what,e={}){let n=KINDS[what][1],from=0;
    if(what==='stuck'&&e.s)return get(what,LONG.reduce((b,s,i)=>abs(s-e.s)<abs(LONG[b]-e.s)?i:b,0));if(what==='clang'){n=3;from=e.how==='pick'?3:0;}
    const i=last[what+from]=last[what+from]===undefined?0:(last[what+from]+1+(n>2?Math.random()*(n-1)|0:0))%n;return get(what,from+i);}
  // (A bullet has to get there, and its sound back.)
  function heard(e,r){const q=WHEN[e.type];if(!q)return null;const [g,corner]=air(r);return {x:next(q[0],e),v:q[1]*max(g,FAR[q[0]]||0)*(e.type==='struggles'?.55+.45*e.hard:1),corner,wait:e.type==='shard'?e.s:e.type==='clang'&&e.how==='gun'?.02+r*.006:0};}
  // How fast it beats (times) and how hard it works: beetleRules.wings, the same its wings are drawn by.
  function flight(c,toward,r){
    const none={l:[[null,0],[null,0]],pitch:1,corner:15000,beat:0};if(!(c.beat>.02)||c.st==='off'||c.st==='shut'||c.st==='stuck'||c.st==='swells')return none;
    const m=mine();if(work&&!(m.kept.has('loop0')&&m.kept.has('loop1')))return none;
    const {fast,hard,go,near}=beetleRules.wings(c),
      [g,corner]=air(r),v=g*pow(c.beat,1.3)*(c.st==='rams'?1.1+.5*go:c.st==='flies'?1+.15*near:c.st==='home'?.75:1);
    // (Neither is let go while it flies: they must stay in step.)
    return v<.006?none:{l:[[m.loop(0),max(.0045,v*cos(hard*PI/2))],[m.loop(1),max(.0045,v*sin(hard*PI/2))]],pitch:fast*pitch(toward),corner,beat:fast*m.beat};}
  return {SETS,KINDS,WHEN,FAR,LONG,RATE,FLIES,air,pitch,make,loud,choose,next,heard,flight,warm,ready,loop:(h=0)=>mine().loop(h)};
});
if(typeof module!=='undefined')module.exports={beetleSound};
