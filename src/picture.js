'use strict';
// HOW FINE THE PICTURE IS (game.js, shaders.js): the pixels are big up close, as ever (ROWS of them from top to bottom), and
// finer farther off, so that what is far can be made out. The hands and what they hold always have the big ones.
// The world is drawn k times finer than the big pixels; the last step on the screen puts k x k of them together where it is near.
const pictureRules=(()=>{
  const {min,max,floor}=Math;
  // ROWS: big pixels from top to bottom. MOST: at most so many times finer. NEAR: up to here big ones, MID: up to here half as
  // big (k = 4), then the finest; STEP: k = 2 or 3: from big to finest here (m).
  const ROWS=270,MOST=4,NEAR=5,MID=11,STEP=6.5;
  // k for a window so many real pixels high: never finer than the screen.
  const fine=rows=>max(1,min(MOST,floor(rows/ROWS+.02)));
  // How many small pixels a big one is wide at d metres.
  const size=(k,d)=>k>3?d<NEAR?k:d<MID?k/2:1:d<STEP?k:1;
  // On a slow machine the picture gets coarser by itself. SLOW: s a picture that is too slow, COUNT: of so many the middle one,
  // WAIT: s after each change that do not count. tick(s) for every picture: -1: one step coarser, 1: back (it did not help), 0.
  const SLOW=.0185,COUNT=90,WAIT=2.5;
  function pace(){
    let l=[],wait=WAIT,before=0,off=false;
    return {tick(s,k){
      if(off||s>.25)return 0;if((wait-=s)>0)return 0;
      l.push(s);if(l.length<COUNT)return 0;
      const m=l.sort((a,b)=>a-b)[COUNT>>1];l=[];
      if(before&&m>before*.93){off=true;return 1;}
      if(m<=SLOW||k<2){before=0;return 0;}
      before=m;wait=WAIT;return -1;
    },calm(){l=[];wait=max(wait,1);},get off(){return off;}};
  }
  return {ROWS,MOST,NEAR,MID,STEP,SLOW,COUNT,WAIT,fine,size,pace};
})();
