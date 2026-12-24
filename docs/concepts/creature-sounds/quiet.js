'use strict';
// FIVE QUIET SETS of creature sounds, to choose from on quiet.html. Nothing of it is in the game yet.
// make('Q1') gives what creatureMade in audio.js holds: steps (EACH of each leg, SLOT s apart), feet (the swarm's loop),
// meal (it holds you, a loop), as loud as audio.js expects: STEP, FEET, MEAL and the swarm's rules there stay as they are.
// Plain arithmetic on samples: no audio nodes, no files. quiet/*.wav: these, played by audio.js itself.
const quietSounds=(()=>{
  const {sin,cos,exp,tan,PI,pow,round,sqrt}=Math,RATE=48000,SLOT=.4,EACH=8,LOOP=12,TWO=2*PI;
  let seed=1;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();

  // ---------- three bricks; each adds itself into o, a list of one or two channels, at t s, and wraps at the end ----------
  // side: how much of it each ear gets.
  const side=(o,pan)=>o.length<2?[1]:[sqrt((1-pan)/2),sqrt((1+pan)/2)],put=(o,g,i,y)=>{const a=o[0],j=i<a.length?i:i%a.length;a[j]+=y*g[0];if(g.length>1)o[1][j]+=y*g[1];};
  // Air or skin: noise round f Hz gliding to `to`, dull above, swelling for a s and dying away for d s, both without a corner.
  // rough 0..1: how much it catches on the stone, catch times a second; flap: beats a second (a web in the air).
  function hush(o,t,{f,to=f,q=.8,v=1,a,d,rough=0,grab=250,flap=0,pan=0}){
    const at=round(t*RATE),n=round((a+d)*RATE),up=a*RATE,ears=side(o,pan);let s1=0,s2=0,g=0,k=1/q,c1=0,c2=0,c3=0,cut=0,y=0,want=1,now=1,beat=rnd();
    for(let i=0;i<n;i++){
      if(i%16===0){const h=f*pow(to/f,i/n);g=tan(PI*h/RATE);cut=1-exp(-TWO*2*h/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;beat+=flap*16/RATE*R(.7,1.3);}
      if(rough&&rnd()<grab/RATE)want=1-rough+rough*2.4*pow(rnd(),2);
      now+=(want-now)*.012;
      const x=rnd()*2-1-s2,b=c1*s1+c2*x,l=s2+c2*s1+c3*x;s1=2*b-s1;s2=2*l-s2;y+=(b*k-y)*cut;
      const e=i<up?pow(sin(PI/2*i/up),2):pow(cos(PI/2*(i-up)/(n-up)),3);
      put(o,ears,at+i,y*v*e*now*(flap?.55+.45*cos(TWO*beat):1));
    }
  }
  // A touch: a small hard thing at f Hz and a few uneven tones above it (each time others), up within a s, gone after d s.
  function touch(o,t,{f,v=1,a,d,pan=0,over=[[1,1],[1.37,.6],[1.83,.5],[2.4,.25]]}){
    const at=round(t*RATE),up=a*RATE,ears=side(o,pan);
    for(const [m,l] of over){
      const h=m>1?m*R(.92,1.08):1,w=TWO*f*h/RATE,n=round(up+d/h*RATE),from=R(0,TWO);
      for(let i=0;i<n;i++){const e=i<up?pow(sin(PI/2*i/up),2):1;put(o,ears,at+i,sin(from+w*i)*l*v*e*(exp(-6*i/n)-exp(-6)));}
    }
  }
  // Little stones: n of them within s seconds, most at the start; one in three hops on, each hop sooner and softer.
  function stones(o,t,n,s,v,p=1,pan=0){
    for(let i=0;i<n;i++){
      let u=t+s*pow(rnd(),1.5),l=v*R(.25,1),gap=R(.022,.05);const f=750*pow(2.6,rnd())*p;
      for(let k=rnd()<.33?3:1;k>0;k--){const h=f*R(.95,1.05);touch(o,u,{f:h,v:.3*l,a:R(.003,.005),d:R(.018,.035),pan});hush(o,u,{f:h,q:2.2,v:2*l,a:.004,d:R(.015,.03),pan});u+=gap;gap*=.68;l*=.5;}
    }
  }

  // ---------- the five ----------
  // step: a leg lands at t (its next one is over the top .1 s later). p: pitch, v: how firmly. hold: LOOP s of it on you.
  const SETS={
    Q1:{name:'Soft pads',line:'Soft feet, like a cat on stone.',level:[.982,.922,1.02],
      step(o,t,p,v){
        const s=R(.7,1.35);hush(o,t,{f:430*p,to:270*p,q:.7,v,a:.02*s,d:.09*s});hush(o,t+.004,{f:1050*p,to:700*p,v:R(.15,.5)*v,a:.013*s,d:.06*s});
        touch(o,t,{f:215*p,v:.2*v,a:.012,d:.07,over:[[1,1]]});
        if(rnd()<.6)hush(o,t+R(.045,.08),{f:560*p,to:380*p,v:.4*v,a:.012,d:.06});
      },
      // It treads, one foot after the other, and lets go a little each time.
      hold(o){
        for(let t=.12,k=0;t<LOOP-.5;t+=R(.42,.8),k++){
          const pan=(k%2?.35:-.35)*R(.6,1),v=R(.55,1),p=R(.88,1.1);
          hush(o,t,{f:330*p,to:230*p,q:.7,v,a:.07,d:.22,pan});hush(o,t+.02,{f:820*p,to:560*p,v:.3*v,a:.07,d:.16,rough:.4,pan});
          if(rnd()<.4)hush(o,t+R(.2,.4),{f:480*p,to:620*p,v:.35*v,a:.05,d:.08,pan});
        }
      }},
    Q2:{name:'Dry skin',line:'Skin brushes over rock, like paper.',level:[.43,.455,.445],
      step(o,t,p,v){
        const s=R(.85,1.2);hush(o,t,{f:900*p,to:1500*p,q:.9,v,a:.05*s,d:.11*s,rough:.85,grab:330});
        hush(o,t+.01,{f:480*p,to:600*p,v:.45*v,a:.04*s,d:.1*s,rough:.5});
        if(rnd()<.35)hush(o,t+R(.1,.14),{f:1300*p,to:1000*p,v:.35*v,a:.03,d:.05,rough:.9,grab:420});
      },
      // It slides and grips tighter.
      hold(o){
        for(let t=.05;t<LOOP-1.3;){
          const s=R(.35,.95),v=R(.5,1),pan=R(-.4,.4),p=R(.85,1.15);
          hush(o,t,{f:720*p,to:R(950,1250)*p,q:.9,v,a:s*.45,d:s*.75,rough:.85,grab:R(140,300),pan});hush(o,t,{f:430*p,v:.5*v,a:s*.4,d:s*.8,rough:.5,pan});
          t+=s*1.2+(rnd()<.35?R(.25,.5):R(-.1,.12));
        }
      }},
    Q3:{name:'Small stones',line:'You hear small stones move, not the foot.',level:[.523,.544,.856],
      step(o,t,p,v){
        hush(o,t,{f:620*p,to:480*p,v:.4*v,a:.018,d:.06,rough:.8,grab:400});stones(o,t+.006,3+(rnd()*5|0),.15,v,p);
      },
      // Grit rubs between it and your clothes, then a few grains fall.
      hold(o){
        for(let t=.08;t<LOOP-1.2;){
          const s=R(.3,.7),v=R(.6,1),pan=R(-.4,.4);
          hush(o,t,{f:560,to:680,v:.4*v,a:s*.5,d:s*.6,rough:.8,pan});
          for(let i=0,n=s*30|0;i<n;i++)stones(o,t+s*(rnd()+rnd())/2,1,.01,.7*v*R(.3,1),.82,pan);
          t+=s+R(.05,.2);stones(o,t,2+(rnd()*3|0),.35,.5*v,1,pan);t+=R(.25,.5);
        }
      }},
    Q4:{name:'Air and breath',line:'Its thin skin moves the air. On you, it breathes.',level:[.902,.806,.63],
      step(o,t,p,v){
        const s=R(.75,1.2);hush(o,t+R(0,.03),{f:500*p,to:860*p,q:.8,v,a:.08*s,d:.13*s,flap:R(17,27)});
        hush(o,t,{f:300*p,v:.3*v,a:.014,d:.05});
      },
      hold(o){
        for(let t=.1;t<LOOP-1.5;){
          const v=R(.7,1),p=R(.92,1.08),i=R(.36,.58),e=R(.5,.9);
          hush(o,t,{f:620*p,to:900*p,q:1.1,v:.7*v,a:i*.6,d:i*.5,rough:.2,grab:30});hush(o,t+i+.04,{f:640*p,to:400*p,q:.9,v,a:e*.3,d:e*.8,rough:.2,grab:30});hush(o,t+i+.04,{f:1200*p,to:900*p,v:.18*v,a:e*.3,d:e*.6});
          t+=i+e+R(.08,.6);if(rnd()<.3)hush(o,t-.1,{f:420,to:560,v:.45,a:.1,d:.16,flap:19,pan:R(-.4,.4)});
        }
      }},
    Q5:{name:'Small clicks',line:'A few dull clicks, like a beetle in wood.',level:[.424,.498,.507],
      step(o,t,p,v){
        const click=(u,v)=>{const f=R(780,1050)*p;touch(o,u,{f,v,a:R(.006,.008),d:R(.025,.042)});hush(o,u,{f,q:1.5,v:1.6*v,a:.007,d:.02});};
        click(t,v);if(rnd()<.55)click(t+R(.035,.09),v*R(.3,.7));if(rnd()<.2)click(t+R(.1,.15),v*.3);
        hush(o,t,{f:500*p,v:.1*v,a:.02,d:.07});
      },
      // A few clicks, slower and slower, and a rest.
      hold(o){
        for(let t=.15;t<LOOP-1.6;t+=R(.35,.8)){
          const pan=R(-.4,.4),f=R(640,860);let gap=R(.09,.16);
          for(let n=2+(rnd()*4|0),v=R(.7,1);n>0;n--){const h=f*R(.95,1.05),l=v*R(.6,1);touch(o,t,{f:h,v:l,a:R(.006,.009),d:R(.03,.05),pan});hush(o,t,{f:h,q:1.5,v:1.6*l,a:.008,d:.025,pan});t+=gap;gap*=R(1.05,1.4);v*=.9;}
          hush(o,t-.2,{f:420,v:.13,a:.15,d:.25,rough:.4,pan});
        }
      }}
  };

  // ---------- what the game plays ----------
  // Nothing under 110 Hz (small speakers cannot play it), and the level. Round twice: a loop has no seam.
  function finish(o,level){
    const w=TWO*110/RATE,al=sin(w)/(2*.707),c=cos(w),a0=1+al,b0=(1+c)/2/a0,a1=-2*c/a0,a2=(1-al)/a0;
    for(const a of o){let x1=0,x2=0,y1=0,y2=0;const from=a.slice();for(let i=0,n=a.length;i<2*n;i++){const x=from[i%n],y=b0*(x-2*x1+x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;if(i>=n)a[i-n]=y*level;}}
    return o;
  }
  const blank=(s,channels)=>Array.from({length:channels},()=>new Float32Array(round(s*RATE)));
  // Now and then a foot is hardly heard.
  function bakeSteps(set){
    const o=blank(3*EACH*SLOT,1);
    for(let i=0;i<3*EACH;i++)set.step(o,i*SLOT+.004+R(0,.03),[1,.9,1.09][i%3]*R(.93,1.07),rnd()<.17?R(.25,.4):R(.6,1));
    return o;
  }
  // The swarm: 18 walk round you, a few near, most far (softer, duller), each at its own pace, with rests.
  function bakeFeet(steps){
    const o=blank(LOOP,2),a=steps[0],m=round(SLOT*RATE),ends=Array.from({length:3*EACH},(_,q)=>{let n=m;while(n&&!a[q*m+n-1])n--;return n;});
    for(let c=0;c<18;c++){
      const near=pow((c+rnd())/18,2.2),v=.1+.9*near,dull=.2+.4*near,pace=.224*R(.9,1.15),r=R(.9,1.2),ears=side(o,R(-.9,.9));
      for(let t=R(0,pace),i=c,left=R(4,14);t<LOOP;t+=pace*R(.86,1.16),i++){
        if(--left<0){left=R(5,16);t+=R(.2,.9);continue;}
        const q=i%3+3*(rnd()*EACH|0),from=q*m,at=round(t*RATE),l=v*R(.7,1);let y=0;
        for(let k=0,n=ends[q]/r-1;k<n;k++){const x=k*r,j=x|0;y+=(a[from+j]+(a[from+j+1]-a[from+j])*(x-j)-y)*dull;put(o,ears,at+k,y*l);}
      }
    }
    return o;
  }
  function make(id){
    const set=SETS[id],[one,many,held]=set.level;seed=20261224;
    const steps=bakeSteps(set),feet=bakeFeet(steps),meal=blank(LOOP,2);set.hold(meal);
    return {steps:finish(steps,one),feet:finish(feet,many),meal:finish(meal,held),SLOT,EACH,RATE};
  }
  return {make,RATE,LIST:Object.entries(SETS).map(([id,s])=>[id,s.name,s.line])};
})();
if(typeof module!=='undefined')module.exports=quietSounds;
