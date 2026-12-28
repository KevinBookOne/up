'use strict';
// SIX SHOTS FOR THE REVOLVER in the way of the old handgun's (../gun-sounds/shots.js: blast, gas, thump, snap, cave), which the owner calls good: node make.js: writes 1..6.wav (hammer, shot; four of them) and old A..E the same way.
const fs=require('fs'),path=require('path'),vm=require('vm'),{execFileSync}=require('child_process'),RATE=48000;
const src=fs.readFileSync(path.join(__dirname,'../gun-sounds/shots.js'),'utf8').replace(/if\(require\.main===module\)\{[\s\S]*$/,'').replace('module.exports=','OUT=');
const box={require,OUT:null,Math,Float32Array,process:{env:{}},console};vm.createContext(box);vm.runInContext(src+';OUT.gun=gun;OUT.iron=iron;OUT.low=low;OUT.high=high;OUT.add=add;OUT.buf=buf;OUT.seed=v=>{seed=v;};OUT.R=R;',box);const G=box.OUT;
// slap: the land's answer: [after s, level, its corner in Hz] ..: his wall, the hills.
const SETS={
  1:{name:'Heavy punch',q:{bang:[.0012,.0038,1],gas:[5600,340,.024,.055,2.5],air:[.018,.9],deep:[165,50,.085,1.15],snap:.9,press:2.8,parts:[],wet:.12,long:.4,s:1.4},slap:[[.16,.16,1500],[.34,.09,900]]},
  2:{name:'Magnum',q:{bang:[.0014,.0046,1],gas:[7600,330,.03,.066,2.5],air:[.034,1.3],deep:[150,44,.11,1.1],snap:1.3,press:2.7,parts:[],wet:.3,long:.65,s:1.6},slap:[[.21,.14,1300]]},
  3:{name:'Sharp crack',q:{bang:[.0006,.0018,.85],gas:[10500,650,.014,.03,2.2],air:[.024,2],deep:[215,74,.05,.8],snap:1.8,press:2.3,parts:[],wet:.18,long:.38,s:1.3},slap:[[.15,.2,2600],[.29,.11,1500]]},
  4:{name:'Crack and body',q:{bang:[.0009,.003,.95],gas:[8800,420,.021,.045,2.4],air:[.028,1.6],deep:[180,55,.07,1],snap:1.45,press:2.5,parts:[],wet:.22,long:.48,s:1.4},slap:[[.18,.17,1900]]},
  '4b':{name:'Crack and body, bigger',q:{bang:[.0011,.0038,1],gas:[8800,370,.025,.056,2.6],air:[.03,1.6],deep:[165,47,.095,1.25],snap:1.5,press:2.9,parts:[],wet:.24,long:.55,s:1.5},slap:[[.19,.18,1700],[.37,.08,900]]},
  '4c':{name:'Crack and body, a cannon',q:{bang:[.0014,.005,1],gas:[8200,320,.03,.07,2.8],air:[.034,1.5],deep:[150,40,.13,1.45],snap:1.5,press:3.2,parts:[],wet:.3,long:.7,s:1.8},slap:[[.2,.22,1500],[.42,.12,800]]},
  5:{name:'Old iron',q:{bang:[.001,.003,.95],gas:[6800,430,.02,.045,2.3],air:[.022,1.2],deep:[172,58,.065,1],snap:1.1,press:2.5,parts:[[.86,.034,.012,.13]],wet:.2,long:.42,s:1.3},slap:[[.19,.13,1500]]},
  6:{name:'Short and dry',q:{bang:[.0011,.003,1],gas:[6200,420,.017,.036,2.4],air:[.014,1],deep:[178,62,.055,1.05],snap:1.1,press:2.7,parts:[],wet:.07,long:.2,s:1},slap:[]}};
const T=t=>Math.round(t*RATE);
// The hammer goes back (.2 s before the shot): two small dry steps of steel.
const hammer=()=>{const o=G.buf(.25);for(const [t,k,v] of [[.03,2.1,.05],[.125,1.75,.085]])G.add(o,G.iron(k*G.R(.97,1.03),.006),t,v);return o;};
function shot(S){let x=G.gun(S.q);const o=G.buf(S.q.s+.5);G.add(o,x);for(const [t,v,f] of S.slap||[]){const y=G.high(G.low(x,()=>f),90);G.add(o,y,t*G.R(.97,1.03),v);G.add(o,y,t*1.09,v*.6);}const n=T(.08);for(let i=0;i<n;i++)o[o.length-1-i]*=i/n;return o;}
function wav(f,x){const b=Buffer.alloc(44+x.length*2);b.write('RIFF');b.writeUInt32LE(36+x.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(RATE,24);b.writeUInt32LE(RATE*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(x.length*2,40);for(let i=0;i<x.length;i++)b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,x[i]))*32000),44+i*2);fs.writeFileSync(f,b);}
const all={...SETS};for(const k of 'ABCDE')all[k]={q:box.OUT.GUNS.gun[k],old:true};
for(const k in all){const S=all[k];G.seed(20261228);const o=G.buf(6.6);for(let i=0;i<4;i++){const t=.1+i*1.5,x=shot(S),v=.17/G.loud(x);if(!S.old)G.add(o,hammer(),t,1);G.add(o,x,t+.2,v*.42);}
  let p=0;for(const a of o)p=Math.max(p,Math.abs(a));for(let i=0;i<o.length;i++){const a=Math.abs(o[i]);if(a>.8)o[i]=Math.sign(o[i])*(.8+.19*Math.tanh((a-.8)/.19));}
  wav(path.join(__dirname,k+'.wav'),o);execFileSync('ffmpeg',['-v','error','-y','-i',path.join(__dirname,k+'.wav'),'-b:a','192k',path.join(__dirname,k+'.mp3')]);fs.unlinkSync(path.join(__dirname,k+'.wav'));console.log(k,S.name||'old','highest',p.toFixed(2));}
