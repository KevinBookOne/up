'use strict';
// YOUR GUNS' SHOTS, chosen by the owner (docs/concepts/gun-sounds/): the handgun's "dry punch" (E), low and round, no echo; the rifle's
// "heavy" (G), low and wide: in a long burst it rolls like thunder. Built from the turret's parts (shotParts, turret-sound.js), no files
// (Node-tested); audio.js plays them. KINDS of each that differ a little, never the same twice in a row, worked out once the page has loaded.
const gunSound=(()=>{const all=()=>{/* JERKS: source: for a worker (sound-worker.js) */
  const {tanh,max}=Math,KINDS=6;
  // bang: the two blasts, T (s) and the second's level; gas: its corner (Hz) and floor, fall, how long (s), level; air: the hiss on top, how
  // long, level; deep: from, to (Hz), how long, level; press: how hard it is squeezed; iron: its pitch, how long it rings, when, level;
  // wet, long: the cave; LONG: s in all; LEVEL: loud() of each; after: ms from the page's load to the first one.
  const GUNS={
    gun:{bang:[.0011,.0032,1],gas:[5200,360,.02,.045,2.4],air:[.014,.8],deep:[170,55,.07,1],snap:.7,press:2.6,iron:[1.05,.016,.05,.1],wet:.09,long:.22,LONG:.4,LEVEL:.135,after:1900},
    rifle:{bang:[.0013,.004,1],gas:[7000,340,.022,.045,2.4],air:[.026,1.1],deep:[145,48,.065,1],snap:1.1,press:2.5,iron:[.8,.022,.05,.1],wet:.32,long:.55,LONG:.7,LEVEL:.085,after:2900}};
  function sound(name,{bang,gas,air,deep,press,wet,long,LONG,LEVEL,after,...q}){
    // (The same dice as on the choice page: the very same six.)
    const {RATE,R,buf,add,high,blast,roar,snap,thump,iron,cave,loud,finish,kinds}=shotParts(20261225);
    function make(){
      const x=buf(.3),[k,rings,when,v]=q.iron;
      add(x,blast(bang[0]*R(.93,1.07)));add(x,blast(bang[1]*R(.93,1.07)),.0003,bang[2]);add(x,roar(.3,...gas.slice(0,4)),0,gas[4]);
      add(x,high(roar(.3,9500,2800,.05,air[0]),900),0,air[1]);add(x,thump(.3,deep[0]*R(.96,1.04),deep[1],.024,deep[2]),0,deep[3]);add(x,snap(q.snap));
      for(let i=0;i<x.length;i++)x[i]=tanh(press*x[i])/tanh(press);
      const y=add(buf(LONG),x);add(y,iron(k*R(.96,1.04),rings,max(.12,rings*6)),when*R(.93,1.07),v);
      return finish(cave(y,LONG,wet,long),LEVEL);
    }
    return {RATE,KINDS,LONG,LEVEL,loud,...kinds(KINDS,make,after,then=>soundWorker(`const shotParts=${shotParts},S=(${gunSound.source})().${name},l=Array.from({length:S.KINDS},(_,i)=>S.shot(i))`,then))};
  }
  return {gun:sound('gun',GUNS.gun),rifle:sound('rifle',GUNS.rifle)};
};return {...all(),source:all.toString()};})();
