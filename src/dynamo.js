'use strict';
// THE DRILL'S DYNAMO (the tutorial's last part): a spark runs round a ring of coils; E while it crosses the lit ones is a
// pull. Three pulls in a row start the drill; a press beside them loses those made; the spark going by costs nothing.
// dynamoRules: the game, pure. dynamoArt: its picture, pure: paint(px, state). Both Node-tested (tests/dynamo-tests.js).
// dynamoRing({hit(n), miss(), done(), close()}): the ring on the page, with its sounds (audio.js: dynamo*).
//   open(); key(code): 'eat' if it was for the ring; step(dt, away): away: metres from the dynamo; view(): draws it.
//   done(): the third pull, right after hit(3); close(): you walked away; shut(): gone at once, tells nobody. on: it takes E.

// ---------- rules ----------
const dynamoRules=(()=>{
  const {min}=Math;
  // By the pulls made so far: ROUND: s for a round of the spark, LIT: degrees lit.
  const PULLS=3,ROUND=[1.25,1.17,1.1],LIT=[80,74,68];
  // LEAD: s until the spark reaches a new lit part at the soonest, by what came before it; SPREAD: up to so much later.
  const LEAD={open:.7,hit:.45,miss:.7},SPREAD=.35;
  // EARLY, LATE: a press so many s beside the lit part still counts: the eye sees a picture that is already old.
  // DEAF: so long after the opening, a pull or a miss a press does nothing: the one that opened it, a double one.
  const EARLY=.015,LATE=.045,DEAF=.22;
  // FAR: this far from the dynamo you have let go (m). GONE: s it stays on the screen after its end.
  const FAR=(typeof drillPlace==='undefined'?2.1:drillPlace.REACH)+.8,GONE={done:.85,shut:.25};
  const wrap=d=>(d%360+360)%360;

  // state: phase: 'off', 'on', 'done' (started, still seen), 'shut' (closing). Angles: degrees, clockwise from the top.
  // at: the spark; lit, wide: the lit part's beginning and size; old, oldWide: the one before it; round: s a round.
  // what: the last thing that happened ('open', 'hit', 'miss', 'done', 'shut'), since: s ago, where: the spark then.
  // t: s since it opened; lost: the pips a miss took.
  function game(random=Math.random){
    const S={phase:'off',t:0,at:0,pips:0,lost:0,round:ROUND[0],lit:0,wide:0,old:0,oldWide:0,what:'',since:0,where:0};
    const happen=what=>{S.what=what;S.since=0;S.where=S.at;return what;};
    function light(){
      S.old=S.lit;S.oldWide=S.wide;S.round=ROUND[S.pips];S.wide=LIT[S.pips];
      const a=LEAD[S.what],b=min(a+SPREAD,S.round*(1-S.wide/360)-.1);
      S.lit=wrap(S.at+360*(a+random()*(b-a))/S.round);
    }
    // Is the spark in the lit part, or so many s beside it?
    const inside=(early=0,late=0)=>{const k=360/S.round;return wrap(S.at-S.lit+early*k)<=S.wide+(early+late)*k;};
    return {state:S,inside,
      open(){Object.assign(S,{phase:'on',t:0,pips:0,lost:0,wide:0,at:360*random()});happen('open');light();},
      press(repeat=false){
        if(S.phase!=='on'||repeat||S.since<DEAF)return null;
        if(!inside(EARLY,LATE)){S.lost=S.pips;S.pips=0;happen('miss');light();return 'miss';}
        if(++S.pips===PULLS){S.phase='done';return happen('done');}
        happen('hit');light();return 'hit';
      },
      // 'left' once, when you have walked away.
      step(dt,away=0){
        if(S.phase==='off')return null;
        S.t+=dt;S.since+=dt;
        // Once it has started the spark races.
        if(S.phase!=='shut')S.at=wrap(S.at+360*dt/(S.phase==='done'?.4:S.round));
        if(S.phase==='on'){if(away>FAR){this.leave();return 'left';}}
        else if(S.since>=GONE[S.phase])S.phase='off';
        return null;
      },
      leave(){if(S.phase==='on'){S.phase='shut';happen('shut');}},
      off(){S.phase='off';}};
  }
  return {PULLS,ROUND,LIT,LEAD,SPREAD,EARLY,LATE,DEAF,FAR,GONE,wrap,game};
})();

// ---------- the picture ----------
// A picture W x H of the game's pixels, the ring's middle (CX, CY) on the aim; colours as 0xAABBGGRR, 0: nothing.
// Pixels from the middle: HOLE, RIM: the ring; IN, OUT: its coils; MID: the spark. Nearer than HOLE - 6 nothing is drawn.
const dynamoArt=(()=>{
  const {abs,min,max,hypot,atan2,sin,cos,floor,round,PI}=Math,wrap=dynamoRules.wrap,RAD=PI/180;
  const W=144,H=148,CX=72,CY=72,RIM=54.5,OUT=49,IN=37,HOLE=33.5,MID=43;
  // KEY: the key's upper left; PIPS: the pips' middles.
  const KEY=[40,123],PIPS=[[70,132],[84,132],[98,132]];
  const C=(rgb,a=255)=>((a<<24)|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>16))>>>0;
  // The rifle's steel (rifle.js), the lamps' orange, and one cold colour for the spark alone.
  const BLACK=C(0x0b0808),DARK=C(0x23272d),STEEL=C(0x3c434d),PALE=C(0x7e8690),BARE=C(0xa9b0b8),PAINT=C(0x8a4218),
    WHITE=C(0xffffff),ICE=C(0xa8e4ff),BLUE=C(0x4fa8e8),CREAM=C(0xfff0d0),AMBER=C(0xffb24a),BRASS=C(0xb98a5e);
  const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
  const LETTER=['1111111','1111111','1100000','1100000','1111110','1111110','1100000','1100000','1111111','1111111'];

  // Made once: per pixel its distance r and angle a, and the ring in five states: cold, lit, white hot, red, all of it.
  let L=null;
  function layers(){
    const n=W*H,r=new Float32Array(n),a=new Float32Array(n),grain=new Float32Array(n),of=()=>new Uint32Array(n),cold=of(),hot=of(),white=of(),red=of(),ring=[];
    // Pixels to the edge of the box at the ring's foot, -1: beside it. Its neck runs up into the ring without an edge.
    const plate=(x,y)=>{const u=abs(x+.5-CX),v=y-119,neck=u<13&&v>=-7&&v<4;return neck?9:v>=0&&v<26&&u<37&&!((v<1||v>24)&&u>35)?min(v,25-v,36.5-u):-1;};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=y*W+x,dx=x+.5-CX,dy=y+.5-CY,d=r[i]=hypot(dx,dy),t=a[i]=wrap(atan2(dx,-dy)/RAD),g=grain[i]=BAYER[(y&3)*4+(x&3)];
      const lamp=-(dx+dy)/(d*1.414+1e-6),four=(k,off,w,at)=>{const e=abs(wrap(t-off+k/2)%k-k/2)*RAD*d;return hypot(e,at===undefined?0:d-at)<w;};
      let c=0,h=0,w=0,q=0;const all=v=>{c=h=w=q=v;};
      if(d>=HOLE&&d<RIM){
        if(d<IN+.5||d>=OUT-.5){
          // The iron: outlined, lit from the upper left, bolts on the outer ring.
          const line=d<HOLE+1||d>=RIM-1||abs(d-IN)<.5||abs(d-OUT)<.5,s=d<IN?-lamp:lamp;
          all(line?BLACK:s>.35?PALE:s>-.45?STEEL:DARK);
          if(!line){h=s>.35?C(0xffd6a0):s>-.45?C(0xd07a38):C(0x9a5426);w=CREAM;}
          if(d>IN&&four(30,15,2.4,51.5))all(four(30,15,1.3,51.5)?BARE:BLACK);
        }else{
          // The coils: 60 turns of wire.
          const u=t/6%1,gap=u<.26,edge=d<IN+1.6||d>OUT-1.6;
          c=gap?C(0x120c0a):edge?C(0x2c1a13):u<.6?C(0x553223):C(0x3a2218);
          h=gap?C(0xe07420):edge?C(0xff9430):abs(d-MID)<2.2?C(0xffe9b0):u<.6?C(0xffcb68):C(0xffae44);
          w=gap?C(0xffe2a8):WHITE;q=gap?C(0x2c0806):edge?C(0x6e130c):u<.6?C(0xd02a1a):C(0x9a1c12);
        }
      }else if(d>=RIM&&d<RIM+4.5&&four(90,45,6)){
        // Four lugs with worn paint.
        all(d>RIM+3.3||!four(90,45,5)?BLACK:g>.8?STEEL:PAINT);
      }
      // The glow round the lit part, in single pixels.
      if(!c&&d>=RIM&&g<.55*(1-(d-RIM)/9)){h=C(0xff9a3c,170);w=C(0xffe0a0,210);}
      if(!c&&d<HOLE&&d>HOLE-5&&g<.4*(1-(HOLE-d)/5)){h=C(0xff9a3c,140);w=C(0xffe0a0,190);}
      // The box at its foot, for the key and the pips.
      const p=plate(x,y);
      if(p>=0&&d>=RIM-1){const bolt=abs(abs(dx)-33.5)<1.1&&(abs(y-122.5)<1.1||abs(y-141.5)<1.1);all(p<1?BLACK:p<2?y<122?PALE:x<CX-34?STEEL:DARK:bolt?BARE:C(0x1d2025));}
      cold[i]=c;hot[i]=h;white[i]=w;red[i]=q;if(d>HOLE-6&&d<RIM+10||c)ring.push(i);
    }
    return L={r,a,grain,cold,hot,white,red,ring:Uint16Array.from(ring)};
  }

  function paint(px,S){
    px.fill(0);if(S.phase==='off')return;
    const {r,a,grain,cold,hot,white,red,ring}=L||layers(),{since,what,at}=S,going=S.phase==='done'||S.phase==='shut';
    const dot=(x,y,c)=>{x=floor(x);y=floor(y);if(x>=0&&y>=0&&x<W&&y<H)px[y*W+x]=c;};
    const box=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)dot(i,j,c);};
    // The lit part opens from its middle; after a miss the ring is red first.
    const grow=going?0:min(1,max(0,(since-(what==='miss'?.26:.04))/.12)),wide=S.wide*grow,lit=S.lit+(S.wide-wide)/2;
    const miss=what==='miss'?1-since/.34:0,flash=what==='hit'?1-since/.2:0,wave=what==='done'?since/.24*180:-1,blaze=what==='done'?1-since/.45:0;
    // The spark: its needle over the coils, its dark edge, its tail of lightning, another one every 1/20 s.
    const tick=floor(S.t*20),jag=t=>MID+3.4*sin(t*.55+tick*2.4)*sin(t*.21+tick*1.7),alive=S.phase!=='shut';
    for(const i of ring){
      const d=r[i],t=a[i];let c=cold[i];
      if(miss>0&&grain[i]<miss*1.6)c=red[i];
      if(wide&&wrap(t-lit)<=wide)c=hot[i];
      if(flash>0&&wrap(t-S.old)<=S.oldWide&&grain[i]<flash*1.5)c=white[i];
      if(wave>=0&&180-abs(wrap(t-S.where)-180)<=wave)c=grain[i]<blaze?white[i]:hot[i];
      // Posts at both ends of the lit part.
      if(wide&&d>HOLE-1.5&&d<RIM+3.5){
        const p=wrap(t-lit),e=min(p,360-p,abs(p-wide))*RAD*d;if(e<1.2)c=d<HOLE||d>RIM+2?BLACK:CREAM;else if(e<2.3)c=BLACK;
      }
      if(alive&&d>HOLE-2.5&&d<RIM+1.5){
        const back=wrap(at-t),e=min(back,360-back);
        if(e<16){
          const u=e*RAD*d,v=abs(d-MID),k=u*1.25+v*.8;
          if(u<1.3&&v<9.5||k<4.6)c=WHITE;else if(u<2.4&&v<8||k<7)c=ICE;else if(u<4&&v<10.5||k<9.6)c=BLACK;
          else if(back<16&&abs(d-jag(t))<1.8)c=ICE;
        }else if(back<62&&d>IN+.5&&d<OUT-.5){
          const f=1-(back-12)/50,v=abs(d-jag(t));
          if(v<1.3&&grain[i]<f*1.5)c=back<34?ICE:BLUE;else if(v<3.6&&grain[i]<f*.7)c=BLUE;
        }
      }
      if(c)px[i]=c;
    }
    // A pull throws sparks off the ring.
    if((what==='hit'||what==='done')&&since<.3)for(let k=0;k<14;k++){
      const w=(S.where+(k*37%60-30)*.7)*RAD,out=RIM-2+since*(30+k*53%70);if(k%5/5+since*3>1.1)continue;
      const x=CX+sin(w)*out,y=CY-cos(w)*out;if(out<70){dot(x,y,k&1?WHITE:AMBER);dot(x+1,y,AMBER);dot(x,y+1,AMBER);}
    }
    // The key: bright while a press would be a pull, down for a moment after one.
    const press=S.phase==='on'&&grow===1&&wrap(at-S.lit)<=S.wide,down=what!=='open'&&since<.1?2:0,[kx,ky]=KEY;
    box(kx-1,ky-1,20,21,BLACK);
    if(!down)box(kx,ky+17,18,2,press?C(0xc8701e):C(0x5b4028));
    box(kx,ky+down,18,17,press?CREAM:BRASS);box(kx+1,ky+down+1,16,15,press?AMBER:C(0x20140d));
    LETTER.forEach((l,j)=>{for(let i=0;i<7;i++)if(l[i]==='1')dot(kx+6+i-(i>6),ky+down+4+j,press?C(0x1c0d05):going?BRASS:C(0xfff3e0));});
    // The pips: three lamps.
    PIPS.forEach(([x,y],n)=>{
      const won=S.phase==='done',on=n<S.pips,lost=miss>0&&n<S.lost,fresh=on&&n===S.pips-1&&what==='hit'&&since<.16;
      for(let j=-7;j<7;j++)for(let i=-7;i<7;i++){
        const d=hypot(i+.5,j+.5),g=grain[(y+j)*W+x+i];let c=0;
        if(d<4.2)c=won?d<2.2?C(0xf2ffdc):C(0x98e45c):fresh?WHITE:on?d<2.2?C(0xfff0c8):AMBER:lost?C(0xd83020):i+j<-4?C(0x4a3a30):C(0x17100d);
        else if(d<5.6)c=on||won?won?C(0x4c7a34):C(0xa85a20):lost?C(0x701810):i+j<0?PALE:STEEL;
        else if(d<6.6)c=BLACK;
        else if((on||won)&&g<.4)c=won?C(0x98e45c,130):C(0xff9a3c,130);
        if(c)dot(x+i,y+j,c);
      }
    });
    // In and out pixel by pixel.
    const seen=S.phase==='shut'?1-since/dynamoRules.GONE.shut:S.phase==='done'?(dynamoRules.GONE.done-since)/.25:S.t/.14;
    if(seen<1)for(let i=0;i<px.length;i++)if(grain[i]>=seen)px[i]=0;
  }
  // How far the ring is thrown from its place, in whole pixels: outwards at a pull, to and fro at a miss.
  function jump(S){
    const {what,since}=S,w=S.where*RAD;
    if(what==='hit'||what==='done'){const k=since<.05?4:since<.1?2:since<.15?-1:0;return [round(sin(w)*k),round(-cos(w)*k)];}
    return what==='miss'&&since<.3?[[-4,4,-3,3,-1,1][floor(since*20)],0]:[0,0];
  }
  return {W,H,CX,CY,IN,OUT,MID,KEY,PIPS,layers,paint,jump};
})();

// ---------- on the page ----------
function dynamoRing({hit,miss,done,close,random}={}){
  const A=dynamoArt,game=dynamoRules.game(random),S=game.state,{round,max}=Math;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},tell=(f,...a)=>{if(f)f(...a);};
  const css=document.createElement('style');
  css.textContent=`#dynamo{position:fixed;inset:auto;pointer-events:none;image-rendering:pixelated;visibility:hidden}.play #dynamo.on{visibility:visible}.play.reading #dynamo{visibility:hidden}`;
  document.head.appendChild(css);
  const canvas=document.createElement('canvas');canvas.id='dynamo';canvas.width=A.W;canvas.height=A.H;canvas.setAttribute('aria-hidden','true');
  document.body.insertBefore(canvas,document.querySelector('main'));
  const x=canvas.getContext('2d'),image=x.createImageData(A.W,A.H),px=new Uint32Array(image.data.buffer);
  let fit='',seen=false,drawn=-1;A.layers();
  // One of its pixels is as big as the picture's (270 rows), but whole pixels of the screen, so that it stays sharp.
  function place(){
    const now=innerWidth+' '+innerHeight;if(now===fit)return;fit=now;
    const s=max(1,round(innerHeight/270));
    Object.assign(canvas.style,{width:A.W*s+'px',height:A.H*s+'px',left:round(innerWidth/2-A.CX*s)+'px',top:round(innerHeight/2-A.CY*s)+'px'});
  }
  function show(on){if(on!==seen){seen=on;canvas.classList.toggle('on',on);}}
  return {state:S,canvas,get on(){return S.phase==='on';},
    open(){if(S.phase==='on')return;game.open();drawn=-1;say('dynamoTake');},
    key(code,repeat=false){
      if(code!=='KeyE'||S.phase==='off'||S.phase==='shut')return;
      const r=game.press(repeat);
      if(r==='miss'){say('dynamoMiss');tell(miss);}
      else if(r){say('dynamoPull');say('dynamoHit',S.pips);say('dynamoCough',S.pips);tell(hit,S.pips);if(r==='done')tell(done);}
      return 'eat';
    },
    step(dt,away){if(game.step(dt,away)==='left')tell(close);},
    view(){
      if(S.phase==='off')return show(false);
      place();if(S.t!==drawn){drawn=S.t;A.paint(px,S);x.clearRect(0,0,A.W,A.H);x.putImageData(image,...A.jump(S));}
      show(true);
    },
    shut(){game.off();show(false);}};
}
