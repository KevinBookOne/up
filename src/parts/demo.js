'use strict';
// THE KIT'S OWN ROOM (?level=part-demo): a beam that turns slowly by itself, a lift that goes down under your weight and comes up without it, a rope that swings, a chain that runs.
partRooms.demo={
  title:'Demo',goal:'Onto the beam, up the rope, to the ledge at the top',hint:'The brown beam holds your picks: let it carry you up',
  ledges:[{x:-5,y:0,z:1.6,w:6,d:3.2,h:1.2},{x:5.5,y:4.4,z:1.4,w:3.4,d:2.8,h:1},{x:.5,y:12,z:1.3,w:5,d:2.6,h:1}],
  wall:{x0:-12,x1:12,y1:20,holes:[{x0:-.9,x1:.9,y0:12,y1:14.6,d:3}],smooth:[{x0:-4,x1:4,y0:-2,y1:11}]},
  rests:[{x:-5.5,y:0,z:1.6,yaw:-.5,pitch:.1},{x:5.5,y:4.4,z:1.4,yaw:.6,pitch:.2},{x:-1,y:12,z:1.4,yaw:0,pitch:0}],
  end:{x:0,y:12,z:-1,r:1.3},
  bodies:[
    {id:'beam',forms:[{box:[9,.5,.5],kind:'rust',hold:true},{cog:[.8,1.05,.7,10],turn:[0,Math.PI/2,0],kind:'plate',hold:false},{ring:[.45,.75,.9],turn:[0,Math.PI/2,0],kind:'steel'},{box:[.5,.62,.62],at:[4.3,0,0],kind:'steel'},{box:[.5,.62,.62],at:[-4.3,0,0],kind:'steel'}]},
    {id:'lift',forms:[{box:[2,.18,1.8],kind:'wood',hold:true},{box:[2.1,.12,.12],at:[0,-.12,.8]},{box:[2.1,.12,.12],at:[0,-.12,-.8]},{rope:'hoist',r:.05}]},
    {id:'line',forms:[{rope:'swing',r:.07}]},
    {id:'chain',forms:[{rope:'loop',r:.12,kind:'rust',links:.4}]},
    {id:'still',forms:[{rod:[.16,1.8],at:[0,3.5,.9],turn:[0,Math.PI/2,0],kind:'rust'},{turned:[[0,.1],[.1,.34],[.7,.42],[1.05,.62]],thick:.08,at:[8.6,9,1.6],turn:[0,0,-Math.PI/2],kind:'gold'},{plate:[2.4,1.6,.12],bend:1.2,at:[-8.8,3.6,.5],kind:'plate'},{box:[.12,2.2,.12],at:[9.6,8.6,.2],repeat:[4,.5,0,0],kind:'rust'},{lamp:.14,at:[-7.6,2.4,.6]}]},
  ],
  lamps:[{x:-7.6,y:2.4,z:.8,far:7}],
  start(M){
    M.b.beam={x:0,y:3.5,z:1.6,turn:[0,0,1],a:.5};M.b.lift={x:9.2,y:4.3,z:1.6};M.b.line={x:0,y:0,z:0};M.b.chain={x:0,y:0,z:0};M.b.still={x:0,y:0,z:0};Object.assign(M.any,{sink:0,v:0,a:.35,w:0});this.ropes(M);
  },
  ropes(M){
    const top=[3.25,14.2,1.4],L=8.2,n=16;M.rope.swing=Array.from({length:n+1},(_,i)=>{const k=i/n,a=M.any.a*(1+.12*k*k)*k**.35;return [top[0]+Math.sin(a)*L*k,top[1]-Math.cos(a)*L*k,top[2]];});
    const y=M.b.lift.y;M.rope.hoist=[[9.2,16,1.6],[9.2,y+2.6,1.6],[10.1,y,1.6]];
    const run=M.t*.6;M.run.loop=run;M.rope.loop=Array.from({length:21},(_,i)=>[-3.2,14-i*.4,.9]);
  },
  step(M,dt,you){
    const q=M.any;M.b.beam.a-=.32*dt;M.say('turn',.25,'beam');
    // The lift: a spring; it goes down 4 m with you on it.
    const load=you.load.lift||0;q.v+=((-4*load-q.sink)*1.1-q.v*1.6)*dt;q.sink+=q.v*dt;M.b.lift.y=4.3+q.sink;if(Math.abs(q.v)>.5&&!q.told){q.told=true;M.say('groan',.5,'lift');}if(Math.abs(q.v)<.05)q.told=false;
    // The rope: a pendulum; who hangs on it gives it a kick.
    const hit=you.hit.line;if(hit)q.w+=hit[0]*.10;q.w+=(-20.5/8.2*Math.sin(q.a)-q.w*.08)*dt;q.a+=q.w*dt;this.ropes(M);
  },
};
