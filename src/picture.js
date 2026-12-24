'use strict';
// HOW FINE THE PICTURE IS (game.js, shaders.js): the pixels are big up close (about ROWS of them from top to bottom), and as fine as the
// screen's own farther off, so that what is far can be made out. The hands and what they hold always have the big ones.
// The world is drawn k times finer than the big pixels; the last step on the screen puts k x k of them together where it is near.
// One drawn pixel is always a whole number of the screen's: stretched by a part, edges far off would be ragged.
const pictureRules=(()=>{
  const {min,max,floor,ceil}=Math;
  // ROWS: big pixels from top to bottom, or some more. MOST: at most so many times finer. NEAR: up to here big ones, MID: up to here half as
  // big (k = 4), then the finest; STEP: k = 2 or 3: from big to finest here (m). HUGE: a screen with more rows is drawn two by two.
  const ROWS=270,MOST=4,NEAR=2.5,MID=5,STEP=3.2,HUGE=1800;
  // k for a window so many real pixels high: never finer than the screen.
  const fine=rows=>max(1,min(MOST,floor(rows/ROWS+.02)));
  // For a window of w x h real pixels, c steps coarser than it could be (pace): k: how much finer than the big ones, cols x rows: of those,
  // big: how many of the screen's one is wide (they cover the window, and up to a big one more).
  function grid(w,h,c=0){const two=h>HUGE?2:1,k=fine(h/two),big=k*two;return {k:max(1,k-c),cols:max(1,ceil(w/big)),rows:max(1,ceil(h/big)),big};}
  // How many small pixels a big one is wide at d metres.
  const size=(k,d)=>k>3?d<NEAR?k:d<MID?k/2:1:d<STEP?k:1;
  // On a slow machine the picture gets coarser by itself. SLOW: s a picture that is too slow, COUNT: of so many the middle one,
  // WAIT: s after each change that do not count. AGAIN: s until it tries the finer one again, twice as long after each time in vain: the
  // machine may only have been busy. tick(s) for every picture: -1: one step coarser, 1: finer again, 0.
  const SLOW=.0185,COUNT=90,WAIT=2.5,AGAIN=15;
  function pace(){
    let l=[],wait=WAIT,before=0,off=0,down=0,rest=0,again=AGAIN,tried=false;
    // (off: s for which it stays as it is: coarser did not help. down: steps taken off, rest: s since the last change.)
    return {tick(s,k){
      if(s>.25)return 0;if(off>0){off-=s;return 0;}rest+=s;if((wait-=s)>0)return 0;
      l.push(s);if(l.length<COUNT)return 0;
      const m=l.sort((a,b)=>a-b)[COUNT>>1];l=[];
      if(before&&m>before*.93){off=again;again*=2;before=0;down--;rest=0;return 1;}
      if(m<=SLOW||k<2){
        before=0;if(tried&&m<=SLOW){tried=false;again=AGAIN;}
        if(down>0&&rest>again){down--;rest=0;wait=WAIT;tried=true;return 1;}return 0;}
      if(tried){tried=false;again*=2;}
      before=m;wait=WAIT;rest=0;down++;return -1;
    },calm(){l=[];wait=max(wait,1);},get off(){return off>0;}};
  }
  return {ROWS,MOST,NEAR,MID,STEP,HUGE,SLOW,COUNT,WAIT,AGAIN,fine,grid,size,pace};
})();
