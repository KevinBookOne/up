'use strict';
// THE GAUGE: what the giant does just now (giant-room.js), low in the middle of the screen: his leg over the ground, its foot goes as his does, a dot for you
// on it; one large arrow the way he goes, blinking before, steady as he moves; one word; while he stands a bar that runs out. And a small mark at the aiming point: the way YOU will be
// pulled: an arrow along the rock, a ring that opens: off it, that closes: onto it. gaugeRules: pure (Node-tested); giantGauge: drawn in the letters' pixels, as hud.js.
const gaugeRules=(()=>{
  const {min,max,abs,sin,cos,hypot,sqrt,atan2,PI}=Math;
  // The picture (px): the hip, the ground, how long thigh and shin are; UP, OVER: px for a metre up and ahead.
  const HIP=[28,1],GROUND=47,BONE=23.6,UP=1.3,OVER=1;
  // The leg with its foot at y m up, and `ahead` m before the other: {foot, knee}; the knee bends ahead.
  function leg(y,ahead){
    const f=[HIP[0]+max(-15,min(15,ahead*OVER)),GROUND-max(0,min(24,y*UP))],dx=f[0]-HIP[0],dy=f[1]-HIP[1],d=min(2*BONE-.5,hypot(dx,dy)),h=sqrt(max(0,BONE*BONE-d*d/4));
    return {foot:f,knee:[(f[0]+HIP[0])/2+h*dy/hypot(dx,dy),(f[1]+HIP[1])/2-h*dx/hypot(dx,dy)]};
  }
  // What it does to you: to: the way you are pulled, n {x,z}: the way out of the wall, yaw, pitch: where you look; u: {hang, footed, firm, ground}. -> null: nothing; {what: 'slide', 'pull', 'press' or 'fly', angle: on the screen, 0: up, clockwise}.
  function mark(to,n,yaw,pitch,u){
    if(u.footed&&u.firm)return null;const flat=hypot(to[0],to[2]);if(u.ground&&!u.footed&&flat<.5)return null;
    const right=to[0]*cos(yaw)-to[2]*sin(yaw),ahead=-to[0]*sin(yaw)-to[2]*cos(yaw),up=to[1]*cos(pitch)-ahead*sin(pitch),out=to[0]*n.x+to[2]*n.z;
    if(u.hang&&!u.footed&&abs(out)>.6)return {what:out>0?'pull':'press',angle:0};
    // (Looking along the way you go: it is up on the screen, coming at you: down.)
    const s=hypot(right,up)<.45?[0,ahead>0?1:-1]:[right,up];return {what:u.hang&&!u.footed?'slide':'fly',angle:atan2(s[0],s[1])};
  }
  // Whether something that blinks is lit: near: 0..1 before the move: ever faster.
  const lit=(t,near)=>t*(3+3*near)%1<.62;
  return {HIP,GROUND,BONE,leg,mark,lit};
})();

function giantGauge(){
  const R=gaugeRules,{min,max,abs,round,sin,cos,hypot,floor,PI}=Math,W=196,H=60,S=72;
  const DARK='#0b0705',BONE='#fff3e0',AMBER='#ffb347',LIGHT='#ffe0a0',BRASS='#c9a06a',DIM='#8a6a45',STONE='#a89a80',SHADE='#6f6453',FAR='#4c453a',RED='#ff5a3a';
  const css=document.createElement('style');
  css.textContent=`#giantGauge,#giantMark{position:fixed;left:50%;pointer-events:none;image-rendering:pixelated;opacity:0}.play :is(#giantGauge,#giantMark){opacity:1}body.reading :is(#giantGauge,#giantMark){opacity:0}
#giantGauge{top:auto;bottom:calc(var(--u,2px)*6);width:calc(var(--u,2px)*${W});height:calc(var(--u,2px)*${H});margin-left:calc(var(--u,2px)*${-W/2})}#giantMark{top:50%;bottom:auto;width:calc(var(--u,2px)*${S});height:calc(var(--u,2px)*${S});margin:calc(var(--u,2px)*${-S/2}) 0 0 calc(var(--u,2px)*${-S/2})}`;
  document.head.appendChild(css);
  const make=(id,w,h)=>{const c=document.createElement('canvas');c.id=id;c.width=w;c.height=h;c.setAttribute('aria-hidden','true');document.body.insertBefore(c,document.querySelector('main'));return c.getContext('2d');},g=make('giantGauge',W,H),m=make('giantMark',S,S);
  const box=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h));};
  // Letters of blocks, 5 x 7, twice as large.
  const ABC={A:'01110100011000111111100011000110001',D:'11110100011000110001100011000111110',E:'11111100001000011110100001000011111',F:'11111100001000011110100001000010000',G:'01111100001000010011100011000101111',H:'10001100011000111111100011000110001',
    I:'01110001000010000100001000010001110',L:'10000100001000010000100001000011111',N:'10001110011110110111100111000110001',O:'01110100011000110001100011000101110',P:'11110100011000111110100001000010000',R:'11110100011000111110101001001010001',
    S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',U:'10001100011000110001100011000101110',W:'10001100011000110101101011101110001',Y:'10001100010101000100001000010000100'};
  function word(s,x,y,k){for(const [i,j,q] of [[-1,0,DARK],[1,0,DARK],[0,-1,DARK],[0,1,DARK],[2,2,DARK],[0,0,k]]){g.fillStyle=q;[...s].forEach((l,n)=>{const b=ABC[l];for(let o=0;o<35;o++)if(b[o]==='1')g.fillRect(x+i+n*12+o%5*2,y+j+floor(o/5)*2,2,2);});}}
  // A shape, by a question asked of each pixel, turned by a (0: up, clockwise) round x, y: in(i, j): how far inside (px); an outline round it. hollow: only its edge.
  function shape(c,x,y,r,a,inside,k,edge=DARK,hollow=false){const s=sin(a),q=cos(a);for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=inside(i*q+j*s,-i*s+j*q);if(d>-1.6){c.fillStyle=d<0?edge:hollow&&d>1.4?'#0b0705c0':k;c.fillRect(round(x)+i,round(y)+j,1,1);}}}
  // An arrow that points up: its head, its stem.
  const arrow=(h,w,l,t)=>(i,j)=>{const y=j+(h+l)/2;return max(min(y*w/h*.86-abs(i)*.86,h-y+.5),min(t-abs(i),y-h+2,h+l-y));};
  // One that swings over to the right.
  const over=(i,j)=>{const r=hypot(i,j-7),a=Math.atan2(i,-(j-7));return max(a>-1.25&&a<.75?4-abs(r-13):-9,arrow(11,11,0,0)((i-11.5)*cos(2.3)+(j+1)*sin(2.3),-(i-11.5)*sin(2.3)+(j+1)*cos(2.3)));};
  const BIG=arrow(16,14,14,6),SMALL=arrow(9,8,7,2.6),WAY={up:0,forward:PI/2,down:PI,back:-PI/2};
  const bone=(a,b,w,k)=>{const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])*1.5);for(let i=0;i<=n;i++)box(g,a[0]+(b[0]-a[0])*i/n-w/2,a[1]+(b[1]-a[1])*i/n-w/2,w,w,k);};
  const limb=(q,w,k,s,hip)=>{for(const [e,c] of [[2,DARK],[0,k]]){bone(hip,q.knee,w+e,c);bone(q.knee,q.foot,w+e,c);box(g,q.foot[0]-w/2-1-e/2,q.foot[1]-1-e/2,w+9+e,5+e,c);}box(g,q.foot[0]+w/2+1,q.foot[1]+1,1,3,s);box(g,q.foot[0]+w/2+4,q.foot[1]+1,1,3,s);bone([hip[0]-w/2+1,hip[1]],[q.knee[0]-w/2+1,q.knee[1]],1,s);bone([q.knee[0]-w/2+1,q.knee[1]],[q.foot[0]-w/2+1,q.foot[1]],1,s);};
  let clock=0,was='',seen='';
  // s: {sign: carryCourse.sign(), word, y: how high his foot is, ahead: m before the other, y2: the other's, lean: m to his right, f: the way you hang (rad, 0: his front), mark: gaugeRules.mark or null, t: s into the move}.
  function draw(dt,s){
    clock+=dt;const q=s.sign,on=q.on||R.lit(clock,q.near),side=q.name==='left'||q.name==='right'||abs(s.lean)>.6,last=!q.name&&q.left<.22,key=[q.name,on,q.on,q.soft,round(s.y*4),round(s.ahead*3),round(s.y2*3),round(s.lean*3),round(q.left*70),side,round(s.f*3),s.word,last&&clock*5%1<.5].join();
    if(key!==was){was=key;g.clearRect(0,0,W,H);
      g.globalAlpha=.62;box(g,1,0,W-2,H,DARK);box(g,0,1,W,H-2,DARK);g.globalAlpha=1;for(const [x,y,w,h] of [[2,1,W-4,1],[2,H-2,W-4,1],[1,2,1,H-4],[W-2,2,1,H-4]])box(g,x,y,w,h,DIM);
      g.save();g.beginPath();g.rect(2,2,60,H-4);g.clip();
      // His legs: from the side; as he leans over, from behind.
      let you;const by=[2,3];g.translate(...by);
      if(side){
        const d=max(-13,min(13,s.lean*1.15));for(const [x,k,h] of [[14,SHADE,DARK],[42,STONE,SHADE]]){for(const [e,c] of [[2,DARK],[0,k]]){bone([x+d,-2],[x+d*.45,R.GROUND/2],9+e,c);bone([x+d*.45,R.GROUND/2],[x,R.GROUND],9+e,c);box(g,x-7-e/2,R.GROUND-1-e/2,14+e,5+e,c);}bone([x+d-3,-2],[x+d*.45-3,R.GROUND/2],1,h);}
        you=[42+d*.62+(sin(s.f)>0?5:-5)*abs(sin(s.f)),17];
      }else{
        limb(R.leg(s.y2,-s.ahead),7,FAR,DARK,R.HIP);const a=R.leg(s.y,s.ahead);limb(a,9,STONE,SHADE,R.HIP);you=[(a.knee[0]*.55+a.foot[0]*.45)+cos(s.f)*5,a.knee[1]*.55+a.foot[1]*.45];
      }
      box(g,-2,R.GROUND+5,64,1,BRASS);for(let i=0;i<8;i++)box(g,i*8+(i%3),R.GROUND+7,3,1,DIM);
      box(g,you[0]-3,you[1]-3,7,7,DARK);box(g,you[0]-2,you[1]-2,5,5,RED);box(g,you[0]-1,you[1]-1,2,2,BONE);g.restore();
      if(q.name){
        const k=q.on?AMBER:on?LIGHT:DIM,hollow=!q.on&&!on;
        if(q.name in WAY)shape(g,81,30,17,WAY[q.name],BIG,k,DARK,hollow);else shape(g,81,30,19,0,q.name==='right'?over:(i,j)=>over(-i,j),k,DARK,hollow);
        word(s.word,104,23,q.on||on?BONE:DIM);
      }else{word(q.soft?'SLOWLY':'STANDS',q.soft?84:84,14,q.soft?DIM:BONE);
        if(!q.soft){box(g,83,35,104,11,DARK);box(g,84,36,102,9,DIM);box(g,85,37,100,7,DARK);const w=round(100*q.left);box(g,85,37,w,7,last?clock*5%1<.5?RED:LIGHT:AMBER);box(g,85,37,w,1,LIGHT);}}
    }
    // The mark at the aiming point.
    const a=s.mark,show=a&&q.name&&(q.on?s.t<1.15:on),ring=a&&(a.what==='pull'||a.what==='press'),turn=ring?floor(clock*24)%12:0,now=show?a.what+round(a.angle*8)+turn+q.on:'';
    if(now!==seen){seen=now;m.clearRect(0,0,S,S);if(show){const k=a.what==='fly'||a.what==='pull'?'#ff8a4a':AMBER,c=S/2;
      if(ring)for(const h of [0,.5]){const u=(turn/12+h)%1,r=a.what==='pull'?9+22*u:31-22*u;shape(m,c,c,33,0,(i,j)=>2.3-abs(hypot(i,j)-r),k);}
      else shape(m,c+sin(a.angle)*21,c-cos(a.angle)*21,13,a.angle,SMALL,k);}}
  }
  return {draw};
}
