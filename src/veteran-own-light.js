'use strict';
// ONE'S OWN LIGHT on him: small and warm, it hangs behind one's shoulder and shows the rock some 6 to 9 m round, and only that: sky and far rock stay as they are. (First made for his shoulder; his back has it, too: one file is enough for all.) Browser only.
// ownLight(level, q, {k, stand, hue, far}): hangs itself round level.demo. k: how strong while one climbs, stand: for whoever stands on a floor (its wall is farther off), far: m.
//   his shoulder: k .36, stand .75 (night)   his back: .24, .48, hue [1, .66, .38]   his hip, at sunset: .13, .22: so weak that one sees it in the shade only
function ownLight(level,q,{k=.36,stand=.75,hue=[1,.70,.43],far=9.5}={}){
  const {max,min,exp,sin}=Math,BACK=[1.7,-.2],UP=[1.9,2.3],demo=level.demo;/* (BACK: so far behind one's back, UP: so high over one's feet (m): climbing, standing) */
  level.demo=(scene,p,fight)=>{
    const base=demo(scene,p,fight),W=level.world&&level.world.world,lights=W&&W.giant.tech&&W.giant.tech.lights;if(!lights)return base;
    const body=level.body,part=body.part(q.part),own=[q.part,[0,-1e5,0],hue,0,far/10],me={k:1,own};lights.unshift(own);let then=performance.now(),stands=0;
    return Object.assign(Object.create(base),{ownLight:me,view(camera){
      base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000),a=body.S.at;then=now;if(body.S.here!==part){own[3]=0;return;}
      stands+=((p.ground?1:0)-stands)*(1-exp(-dt*4));const mix=(m,n)=>m+(n-m)*stands,b=mix(...BACK),s=now/1000%1e4;
      own[1]=[p.x+a.x+q.n[0]*b,p.y+a.y+mix(...UP),p.z+a.z+q.n[1]*b].map(v=>v/10);own[3]=mix(k,stand)*me.k*(.97+.03*sin(s*2.1)*sin(s*.83));}});
  };
}
