'use strict';
// The items' upgrade levels, in one place (bought in the safe room, safe.js). Every item reads its numbers from here
// as it uses them, so a new level counts at once; at level 0 each reads its own constant, unchanged. What a level
// gives is upgradeRules.apply (safe.js, loaded later: looked up at each call).
const upgrades=(()=>{
  const levels={},bank={};
  const rules=()=>typeof upgradeRules!=='undefined'?upgradeRules:null;
  const of=item=>levels[item]||0;
  // Sets an item's level (0..MAX). Returns the level it now has.
  function set(item,level){
    const U=rules(),L=Math.max(0,Math.min(U?U.MAX:3,level|0));
    if(L!==of(item))bank[item]=0;
    if(L)levels[item]=L;else delete levels[item];
    return L;
  }
  function reset(){for(const k in levels)delete levels[k];for(const k in bank)delete bank[k];}
  const num=item=>{const U=rules();return U?U.apply(item,of(item)):{};};
  // One number of an item: base (the item's own constant) at level 0, else upgradeRules' value.
  function val(item,key,base){
    if(!levels[item])return base;
    const v=num(item)[key];
    return v===undefined?base:v;
  }
  // A weapon's magazine of n rounds at its level, rounded up to whole rounds.
  const ammo=(item,n)=>Math.ceil(n*val(item,'ammo',1)-1e-9);
  // Whole hits for a weapon's strike worth n: creatures and the egg take whole hits, so the part over is kept for
  // the weapon's next strikes (at x1.2 every fifth single hit counts twice).
  function hits(item,n=1){
    const k=val(item,'damage',1);
    if(k===1||!(n>0)||n===Infinity)return n;
    const sum=(bank[item]||0)+n*k,w=Math.floor(sum+1e-9);
    bank[item]=Math.max(0,sum-w);
    return w;
  }
  return {of,set,all:()=>({...levels}),reset,num,val,ammo,hits};
})();
