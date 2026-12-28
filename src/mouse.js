'use strict';
// THE CAUGHT MOUSE: with it caught (pointer lock) Chrome on Linux puts the pointer back into the middle of the window now and then, and sometimes tells that way as if you had moved it: in the midst of an even movement one jump of 200 to 1000 px the other way: the view was thrown aside by up to 120 degrees. (Raw movement is not to be had there.)
// Such a jump turns round twice, from one movement to the next: right, far left, right again. No hand does that within HAND s, not even one that shakes off a creature. So a large movement that turns round is kept back until the next one: does that turn round again, it was none of yours, and what your hand did meanwhile is what it did before and after.
// mouseRules(give): move(dx, dy, t: s): what the browser tells; give(dx, dy): what you moved. step(dt): each picture; reset(): the mouse was let go. Pure (Node-tested).
function mouseRules(give){
  // LARGE: only from here on (px); WAIT: so long it is kept back at most (s), and two pictures at least; STILL: after that the hand had rested (s), FIRST: a large movement from rest (px); ODD: so many times what went before.
  // (A picture that takes long: all your hand did meanwhile comes in one piece, as large as a jump. So what does not turn round again is always yours.)
  const LARGE=120,HAND=.14,WAIT=.07,STILL=.2,FIRST=300,ODD=2.5,{hypot}=Math;
  let last=null,held=null,age=0,seen=0;
  const far=q=>hypot(q.x,q.y),against=(a,b)=>a.x*b.x+a.y*b.y<0,on=q=>{last=q;give(q.x,q.y);};
  // No movement came after it: then only how large it is beside the one before can tell.
  function settle(){const q=held;held=null;if(!q.rest&&far(q)>FIRST&&far(q)>ODD*q.from)return;on(q);}
  return {
    move(x,y,t){
      const q={x,y,t,from:0};
      if(held){const h=held;held=null;const rest=h.rest;
        if(against(h,q)&&t-(rest?h.t:h.was)<HAND&&!(rest&&far(h)<far(q)*ODD)){if(!rest)on({x:(last.x+x)/2,y:(last.y+y)/2,t:h.t});}else on(h);}
      const rest=!last||t-last.t>STILL;q.from=rest?0:far(last);
      if(rest?far(q)>FIRST:far(q)>LARGE&&against(last,q)){held=q;q.rest=rest;q.was=last?last.t:t;age=seen=0;return;}
      on(q);
    },
    step(dt){if(held&&(age+=dt)>WAIT&&++seen>1)settle();},
    reset(){last=held=null;}
  };
}
if(typeof module!=='undefined')module.exports={mouseRules};
