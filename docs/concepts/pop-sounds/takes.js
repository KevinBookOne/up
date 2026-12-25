'use strict';
// A CREATURE POPS, REAL-SOUNDING: F .. K on index.html, the takes in takes/ (cut.js), out of sounds an AI model made (make-ai.py). The game has the same mixer: src/pop-sound.js (what it plays: pack.js). No files are read here:
// whoever uses it hands over the bytes, so page, clips and game mix them the same way.
//   popTakes.set('K',{takes:[bytes, ..],creaks:[bytes, ..]})     Uint8Arrays of the .wav files (in the game: out of base64)
//   popTakes.next('K',dice)                                      which take is next, never the same twice in a row; dice 0..1
//   popTakes.make('K',{size:1,seed:7,take:2,rate:48000})         a Float32Array, one channel, as popSound.make gives it: the swelling first, the burst
//                                                                SWELL s later; size: 1 a small one, about 2.5 the big one. creak:false: without the swelling
const popTakes=(()=>{
  const {sin,cos,exp,tanh,sqrt,pow,PI,min,max,abs,round,floor,ceil}=Math,SWELL=.2,LEVEL=.0417,LEAD=.003,sets={};
  // A .wav of 16 bits and one channel.
  function wav(b){
    const v=new DataView(b.buffer,b.byteOffset,b.byteLength),rate=v.getUint32(24,true);let at=12;while(v.getUint32(at,false)!==0x64617461)at+=8+v.getUint32(at+4,true);
    const n=v.getUint32(at+4,true)>>1,x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=v.getInt16(at+8+2*i,true)/32768;return {x,rate};}
  const set=(id,{takes,creaks=[]})=>{sets[id]={takes:takes.map(wav),creaks:creaks.map(wav),last:-1};};
  const next=(id,dice)=>{const s=sets[id],n=s.takes.length;return s.last=s.last<0?dice*n|0:(s.last+1+(dice*(n-1)|0))%n;};
  function high(x,f,rate){const k=exp(-2*PI*f/rate),o=new Float32Array(x.length);let p=0,y=0;for(let i=0;i<x.length;i++){y=k*(y+x[i]-p);p=x[i];o[i]=y;}return o;}
  // How loud it is to an ear, a quarter second from `from` s on: half as the guns are measured (without the lowest), half as an ear weighs it (A).
  function level(x,rate,from){
    const a=round(from*rate),n=round(.25*rate),of=h=>{let s=0;for(let i=a;i<min(h.length,a+n);i++)s+=h[i]*h[i];return sqrt(s/n);};
    return sqrt(of(high(high(x,140,rate),140,rate))*1.26*of(high(high(x,108,rate),738,rate)));}
  // Recording q played `speed` times as quick, its sample `from` first: n samples at `rate`.
  function play(q,speed,rate,n,from=0){
    const o=new Float32Array(n),d=speed*q.rate/rate,x=q.x,W=8,C=[],S=[];for(let k=1-W;k<=W;k++){C.push(cos(PI*k/W));S.push(sin(PI*k/W));}
    for(let i=0;i<n;i++){const u=from+i*d,j=floor(u),f=u-j;if(j>=x.length+W||j<-W)continue;if(f<1e-6){o[i]=x[j]||0;continue;}
      // (sin and cos of what lies between two samples once, not for each of the sixteen.)
      const a=sin(PI*f)/PI,c=cos(PI*f/W),s=sin(PI*f/W);let y=0;for(let k=1-W;k<=W;k++){const v=x[j+k];if(v)y+=v*(k&1?a:-a)/(k-f)*(.5+.5*(C[k+W-1]*c+S[k+W-1]*s));}o[i]=y;}
    return o;}

  function make(id,{size=1,seed=1,take,rate=48000,creak=true}={}){
    let s=seed|0;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;},R=(a,b)=>a+(b-a)*rnd();
    const {takes,creaks}=sets[id],q=takes[take??rnd()*takes.length|0],speed=pow(size,-.47)*R(.92,1.08),lead=round((SWELL-LEAD/speed)*rate),n=ceil(q.x.length/q.rate/speed*rate);
    // A small one: the take a little quicker or slower. A big one: slower, and a little fuller below.
    let b=play(q,speed,rate,n);const more=.6*(1-1/max(1,size));if(more>0){const k=1-exp(-2*PI*220/rate);let y=0,z=0;for(let i=0;i<n;i++){y+=k*(b[i]-y);z+=k*(y-z);b[i]+=more*z;}}
    b=high(high(b,70,rate),70,rate);
    const o=new Float32Array(lead+n),to=LEVEL*pow(size,.45)*R(.92,1.08),g=to/(level(b,rate,0)||1);for(let i=0;i<n;i++)o[lead+i]=b[i]*g;
    // The swelling: skin that stretches (one of the same AI sounds), louder up to the burst; no click of it comes near the burst itself.
    if(creak&&creaks.length){
      const c=creaks[rnd()*creaks.length|0],m=round((SWELL-.002)*rate),v=min(speed,1.08),a=play(c,v,rate,m,max(0,c.x.length-m*v*c.rate/rate-1));
      const top=x=>x.reduce((p,v)=>max(p,abs(v)),0),gain=min(to*.21/(level(a,rate,0)||1),.2*g*top(b)/(top(a)||1)),up=.05*rate,down=.004*rate;for(let i=0;i<m;i++)o[i]+=a[i]*gain*min(1,i/up)*(.55+.45*i/m)*min(1,(m-i)/down);}
    // Above .55 a peak is rounded off, never over .85; the end comes to nothing.
    const end=.02*rate;for(let i=0;i<o.length;i++){const y=o[i]*min(1,(o.length-1-i)/end),p=abs(y);o[i]=p<.55?y:Math.sign(y)*(.55+.3*tanh((p-.55)/.3));}
    return o;
  }
  return {set,next,make,level,count:id=>sets[id].takes.length,SWELL,LEVEL};
})();
if(typeof module!=='undefined')module.exports=popTakes;
