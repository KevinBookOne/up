'use strict';
// The single takes of the real-sounding pops, F .. N, cut out of ai/P1..P9.mp3 (AI-made, make-ai.py): node cut.js      writes takes/<letter>-<n>.wav and creak-<n>.wav,
// one channel, 32 kHz (L, M, N 24, the creaks 16), 16 bit. Only trimmed, a little less rumble below and hiss above, faded out, and as high as they go; takes.js does the rest.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),IN=48000,OUT=32000,{exp,PI,min,max,abs,round,cos}=Math;
// [from, to] in the recording (s): the burst is the first loud point after `from`. top: above it the hiss goes gently down (Hz); rate: samples a second;
// less: below so many Hz so many dB less, gently, so the wet bits come forward; fade: how long it takes to go out at the end (s).
const CUTS={
  F:{of:'P1',top:6000,at:[[.250,.520],[2.226,2.490],[3.808,4.090],[6.948,7.215]]},
  G:{of:'P2',top:8000,at:[[2.470,2.740],[6.682,6.872],[7.316,7.455],[7.566,7.775],[4.7085,4.880]]},
  H:{of:'P3',top:8000,at:[[1.834,2.160],[2.338,2.560],[6.818,7.110],[4.735,4.930]]},
  I:{of:'P4',top:5500,at:[[.150,.440],[1.834,2.115],[3.632,3.915],[5.440,5.725]]},
  J:{of:'P5',top:4800,at:[[.326,.440],[1.543,1.660],[3.458,3.670],[4.3165,4.480]]},
  K:{of:'P6',top:8000,at:[[1.258,1.480],[2.754,2.970],[4.444,4.660],[5.203,5.410],[6.432,6.625]]},
  // The wet ones: longer, with what squirts, slaps and drips after the burst.
  L:{of:'P7',top:8000,rate:24000,less:[250,3],fade:.3,at:[[4.624,5.080],[5.324,5.735],[6.855,7.300],[.824,1.240]]},
  M:{of:'P8',top:10000,rate:24000,less:[350,6],fade:.12,at:[[.590,.990],[3.604,3.980],[5.973,6.400],[7.633,7.910],[.183,.520]]},
  N:{of:'P9',top:9000,rate:24000,less:[250,3],fade:.2,at:[[1.034,1.450],[1.806,2.060],[3.825,4.225],[4.508,4.900],[5.650,6.050]]}
};
// Skin that is stretched, right up to a burst: .22 s each.
const CREAKS={of:'P3',top:7000,at:[[6.560,6.780],[4.365,4.585],[.960,1.180]]};
const sound=f=>{const b=execFileSync('ffmpeg',['-v','error','-i',path.join(__dirname,'ai',f+'.mp3'),'-af','pan=mono|c0=.5*c0+.5*c1','-ar',''+IN,'-f','f32le','-'],{maxBuffer:1e8});return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
function high(x,f){const k=exp(-2*PI*f/IN),o=new Float32Array(x.length);let p=0,y=0;for(let i=0;i<x.length;i++){y=k*(y+x[i]-p);p=x[i];o[i]=y;}return o;}
function low(x,f){const k=1-exp(-2*PI*f/IN),o=new Float32Array(x.length);let y=0;for(let i=0;i<x.length;i++)o[i]=y+=k*(x[i]-y);return o;}
function save(file,x,to=OUT){
  let p=0;for(const v of x)p=max(p,abs(v));const raw=Buffer.from(Float32Array.from(x,v=>v*.9/p).buffer);
  execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',''+IN,'-ac','1','-i','-','-ar',''+to,'-c:a','pcm_s16le','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact',file],{input:raw});}
const dir=path.join(__dirname,'takes');fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);
for(const id in CUTS){const {of,top,rate=OUT,less,fade=.12,at}=CUTS[id],x=low(high(sound(of),60),top);
  if(less){const l=low(x,less[0]),k=1-10**(-less[1]/20);for(let i=0;i<x.length;i++)x[i]-=k*l[i];}
  at.forEach(([a,b],n)=>{
    // The burst itself: where it first comes near a third of its height; .003 s before it, the first .002 s come in.
    const A=round(a*IN),B=round(b*IN);let p=0;for(let i=A;i<A+.03*IN;i++)p=max(p,abs(x[i]));let i=A;while(abs(x[i])<.3*p)i++;const s=max(A,i-.003*IN|0),y=x.slice(s,B),N=y.length,out=min(N*(fade>.12?.7:.45),fade*IN);
    for(let j=0;j<N;j++)y[j]*=min(1,j/(.002*IN))*(j<N-out?1:.5+.5*cos(PI*(j-N+out)/out));
    save(path.join(dir,`${id}-${n+1}.wav`),y,rate);console.log(`${id}-${n+1}`,(s/IN).toFixed(3),'burst after',((i-s)/IN*1000).toFixed(1)+' ms',(N/IN).toFixed(3)+' s');});}
{const {of,top,at}=CREAKS,x=low(high(sound(of),120),top);at.forEach(([a,b],n)=>{const y=x.slice(round(a*IN),round(b*IN)),N=y.length;for(let j=0;j<N;j++)y[j]*=min(1,j/(.004*IN),(N-1-j)/(.004*IN));save(path.join(dir,`creak-${n+1}.wav`),y,16000);});}
