'use strict';
// WHAT THE PICKS LEAVE IN THE ROCK: steel on stone, hot. (climb.js: climbFx makes it; climb-room.js tells it what happens.)
// Where a pick bites, and above all where it is dragged, the stone glows: the harder, the brighter; it cools behind the pick through red to dark within about 1.5 s, and lights
// the rock round it a little. What stays is a scorched groove with a thin fresh edge; it jumps and catches, and breaks up where the pick came out.
// The mark has no colour of the stone and no light of its own: it makes the rock behind it darker or brighter (blending: rock x (rgb + a), up to twice as bright), by its own
// shape in the light of the room (look.common, look.lightsGLSL, look.daylight). So it fits every rock, by day and by night. Only the glow is added (a second drawing, while something is hot).
// pickMarks.paint(): the picture, worked out once at the start (slope, depth, hollows; bare stone, dust, soot, heat), pure; pickMarks.make: the marks:
// two rings in one buffer, HITS single ones (bites, chips, dents) and SEGS pieces of grooves; only what is new goes to the graphics card, all ageing is the shader's.
const pickMarks=(()=>{
  const {min,max,abs,hypot,floor,exp,sin,cos,PI,sqrt,round,pow}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  // SEG: a piece of a groove (m); LIFE: how long a mark stays (s), the last FADE s it goes; TAIL: the oldest part of a full ring, already fading; REST: a pull is over after so long without the pick moving (s).
  const SEGS=2048,HITS=160,SEG=.06,LIFE=90,FADE=14,TAIL=.12,REST=.06;
  // cool: what is left of the heat after t s: at first it goes quickly, bright orange is only at the pick; then slowly through red. HOT: so long it can be seen (s). HISS: a very soft hiss as it cools after a hard drag (audio.js: climbCool); off: nobody has listened to it yet.
  // LEAN: how the picks lean in the wall (weapon.js).
  const LEAN=.45,HOT=2.2,HISS=false;
  const cool=t=>.5*exp(-5*t)+.5*exp(-1.6*t);
  // How hot a drag makes the stone: v: m/s, firm: 1: a firm grip, less: a light one. 0: cold .. 1: bright orange.
  const heatOf=(v,firm)=>1.1*ease(-.5,6,v)*(.35+.65*firm)*ease(0,.5,v);
  // Corners across a groove and to a side of a single mark: five on the rock, and one more on each side for the light it throws. SPOTS: the light at each pick that is being dragged. STRIDE: numbers a corner.
  const ACROSS=7,SIDE=7,SPOTS=2,STRIDE=23;
  // The picture: BIG metres is one of its measures (paint: two of them a dot); the left half two grooves (LONG m, then again), the right half single marks, CELL m each. DEEP: the depth of its darkest dot. WIDE: a groove's half width in it (m), GLOW: how far its light goes (m).
  const BIG=.0014,PX=2*BIG,W=512,H=1024,ALL=2*H,LONG=ALL*BIG,CELL=256*BIG,DEEP=24*BIG,WIDE=.115,GLOW=.36;
  // hole: a pick went in; chip: a blow that did not hold, or where a pick that jumped caught again; tear: where one came out; dent: metal. [the first field, how many]
  const KIND={hole:[0,5],chip:[5,4],tear:[9,4],dent:[13,3]},CODE={hole:1,chip:2,tear:3,dent:4,spot:5};

  // ==================== the picture ====================
  function paint(){
    let s=16927;const rnd=(a=0,b=1)=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
    // h: height (below 0: cut away), bare: fresh stone, dust, soot (and cracks), heat.
    const N=W*H,h=new Float32Array(N),bare=new Float32Array(N),dust=new Float32Array(N),soot=new Float32Array(N),heat=new Float32Array(N);
    // A field of the picture: its middle column, first row, half its width in dots, rows; a groove goes round (round).
    const lane=i=>({x:64+128*i,y:0,w:63,n:H,round:true}),cell=i=>({x:256+64+128*(i%2),y:128*(i>>1)+64,w:61,n:61,round:false});
    // f(dot, dx, dy) for the dots within rx, ry of a place (a cell: from its middle; a groove: along it).
    function each(q,x,y,rx,ry,f){
      const X=x/2,Y=y/2,a=max(-q.w,Math.ceil(X-rx/2)),b=min(q.w,floor(X+rx/2));
      for(let j=Math.ceil(Y-ry/2);j<=Y+ry/2;j++){if(!q.round&&abs(j)>q.n)continue;const r=(q.round?((j%H)+H)%H:q.y+j)*W+q.x;for(let i=a;i<=b;i++)f(r+i,i*2-x,j*2-y);}
    }
    // Uneven, along a groove (t 0..1, comes round): n knots; -1..1. cloth: uneven in two directions, 0..1.
    const wave=n=>{const k=Array.from({length:n},()=>rnd(-1,1));return t=>{const v=(((t%1)+1)%1)*n,i=floor(v)%n,u=v-floor(v),e=u*u*(3-2*u);return k[i]*(1-e)+k[(i+1)%n]*e;};};
    const cloth=(()=>{const g=new Float32Array(64*64).map(()=>rnd()),at=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(i,j)=>g[(j&63)*64+(i&63)];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b;};return (x,y)=>at(x,y)*.6+at(x*2+7,y*2)*.4;})();
    // A chip out of the stone: straight sides, deepest where it was struck from, running out flat the way it went. r, d: size and depth, long: longer along its way, pale: how fresh.
    function flake(q,x,y,r,d,way,long=1,pale=.6){
      const n=5+floor(rnd(0,3)),c=[],a0=rnd(0,2*PI),cx=cos(way),cy=sin(way);for(let i=0;i<n;i++){const a=a0+(i+rnd(-.3,.3))/n*2*PI;c.push([cos(a),sin(a),rnd(.72,1)]);}
      const tone=pale*rnd(.7,1.15),R=r*max(1,long)*1.3;
      each(q,x,y,R,R,(k,dx,dy)=>{const u=(dx*cx+dy*cy)/long/r,v=(-dx*cy+dy*cx)/r;let e=0;for(const p of c)e=max(e,(u*p[0]+v*p[1])/p[2]);if(e>=1)return;
        const z=-d*(.18+.82*cl(.5-u*.55))*(1-e**5);if(z<h[k])h[k]=z;bare[k]=max(bare[k],tone*(1-e**9));});
    }
    // A crack: runs off straight, turns by jerks, gets thinner, now and then splits.
    function split(q,x,y,way,long,wide=1.3,deep=4){
      let a=way,l=0,turn=0;while(l<long){const k=1-l/long,w=wide*(.35+.65*k);each(q,x,y,w+2,w+2,(i,dx,dy)=>{const e=cl(1.5-hypot(dx,dy)/w);if(e>0){soot[i]=max(soot[i],e*(.35+.5*k));h[i]=min(h[i],-deep*e*k);}});
        if((turn-=2)<0){a=way+rnd(-.62,.62);turn=rnd(12,34);if(rnd()<.4&&long-l>26)split(q,x,y,a+(rnd()<.5?-1:1)*rnd(.5,1.1),(long-l)*rnd(.3,.7),wide*.75,deep*.7);}x+=cos(a)*2;y+=sin(a)*2;l+=2;}
    }
    const powder=(q,x,y,rx,ry,k)=>each(q,x,y,rx*2.2,ry*2.2,(i,dx,dy)=>{const e=exp(-(dx*dx/rx/rx+dy*dy/ry/ry))*k*cl(cloth((dx+x)*.09+q.x,(dy+y)*.09)*2.2-.45);dust[i]=max(dust[i],e);});
    // Soot round a place: ragged, in flecks at its rim. r: how far, k: how dark, tall: longer upwards.
    const burn=(q,x,y,r,k,tall=1,n=0)=>each(q,x,y,r*2.6,r*2.6*tall,(i,dx,dy)=>{const f=cloth(dx*.05+n*9+20,dy*.05+20),z=cloth(dx*.15+n*5+30,dy*.15+30),e=hypot(dx,dy/tall)/(r*(.45+1.1*f));soot[i]=max(soot[i],k*exp(-e*e)*cl(.15+1.5*z+(.6-e)*.8));});

    // ---------- the grooves ----------
    for(let n=0;n<2;n++){
      const q=lane(n),wander=wave(9),w1=wave(36),w2=wave(150),w3=wave(260),w4=wave(150),w5=wave(260),d1=wave(26),d2=wave(90),o1=wave(17),o2=wave(23),half=10.5,deep=15;
      // The blade goes by strokes: each cuts in, comes out a little, the next begins with a step. Each side of the groove has its own.
      const strokes=()=>{const l=[];for(let y=0;y<ALL;){const n=min(ALL-y,rnd()<.25?rnd(16,34):rnd(40,120)),e=ALL-y-n<16?ALL-y:n;l.push([y,e,rnd(.84,1.18),rnd(.05,.25)]);y+=e;}let i=0;return y=>{if(y<l[i][0])i=0;while(y>=l[i][0]+l[i][1])i++;const [a,n,w,k]=l[i];return w*(1+k*(.5-(y-a)/n));};},sl=strokes(),sr=strokes();
      // Now and then it slips, almost out of the stone, and catches again, deeper and wider than before.
      const jumps=[];for(let y=rnd(60,260);y<ALL-130;y+=rnd()<.25?rnd(70,130):rnd(180,560))jumps.push([y,rnd(10,58),rnd(1.15,1.6),rnd(.1,.45),rnd(12,60)]);
      const grip=y=>{for(const [a,n,k,m,v] of jumps){if(y<a-v||y>a+n+90)continue;if(y<a)return 1+(m-1)*ease(a-v,a,y);if(y<a+n)return m;return 1+(k-1)*exp(-(y-a-n)/30)*ease(-1,7,y-a-n);}return 1;};
      for(let y=0;y<ALL;y+=2){
        const t=y/ALL,c=wander(t)*3+w1(t+.7)*1.8,g=grip(y),k=pow(g,.75),l=(half*sl(y)+w1(t)*2+w2(t)*1.3+w3(t)*.6)*k,r=(half*.9*sr(y)+w1(t+.5)*2+w4(t)*1.3+w5(t)*.6)*k,d=deep*g*(.92+.16*d1(t)+.08*d2(t)),warm=(.86+.3*w1(t+.2)+.12*w2(t))*min(1,.4+.6*g);
        each(q,c,y,36,1,(i,dx)=>{const e=abs(dx)/(dx<0?l:r);
          if(e<1){h[i]=min(h[i],-1-d*(1-pow(e,1.7)));bare[i]=max(bare[i],.1);heat[i]=max(heat[i],(1-.62*e*e)*warm*(.66+.68*cloth(dx*.07+n*30+9,y*.03125)));return;}
          // Its edge: thin, fresh, broken here and there; the stone just outside is hot too.
          if(e<1.32){const u=(1.32-e)/.32,z=cl(.75+1.5*(dx<0?w2(t+.4):w4(t+.4)));h[i]=min(h[i],-1.5*u*z);bare[i]=max(bare[i],min(1,u*2.4)*z);}
          heat[i]=max(heat[i],.4*warm*exp(-(e-1)*3.2));});
        each(q,c,y,62,1,(i,dx)=>{const f=cloth((dx+80)*.05+n*20,y*.03125),z=cloth((dx+80)*.16+n*20,y*.125),e=abs(dx)/(12+34*f*f);soot[i]=max(soot[i],.7*exp(-e*e)*cl(.05+1.6*z+(.5-e)*.8));});
      }
      const at=y=>wander(y/ALL)*3;
      for(const [a,n,k] of jumps)for(const m of [-1,1])if(rnd()<.8)flake(q,at(a)+m*half*1.1,a+n+rnd(2,16),rnd(12,22)*k*.8,rnd(5,9),m>0?rnd(-.5,.5):PI+rnd(-.5,.5),rnd(.5,.8),.65);
      for(let i=0;i<22;i++){const y=rnd(0,ALL),m=rnd()<.5?-1:1,r=rnd(7,i<9?24:14);flake(q,at(y)+m*(half-1+r*rnd(0,.16)),y,r,rnd(3,7),m>0?rnd(-.5,.5):PI+rnd(-.5,.5),rnd(.4,.65),.55);}
      for(let i=0;i<8;i++){const y=rnd(0,ALL),m=rnd()<.5?-1:1;split(q,at(y)+m*half,y,(m>0?0:PI)+rnd(-1.2,1.2),rnd(20,58),1.1);}
      // The teeth beside the blade: thin lines, on and off.
      const thread=(x,w,d,on)=>{for(let y=0;y<ALL;y+=2){const t=y/ALL,k=on(t);if(k>0)each(q,x+wander(t)*3+w1(t)*1.5,y,8,1,(i,dx)=>{const e=cl(1.3-abs(dx)/w)*k;if(e>0){h[i]=min(h[i],-d*e);bare[i]=max(bare[i],.35*e);}heat[i]=max(heat[i],.7*k*exp(-dx*dx/5));});}};
      thread(29,1.6,1.8,t=>cl(o1(t)*2.4+.2)*.75);thread(-26,1.5,1.5,t=>cl(o2(t)*2.4)*.65);
      for(let y=0;y<ALL;y+=60)powder(q,at(y)+(rnd()<.5?-1:1)*rnd(12,20),y,rnd(7,12),rnd(14,30),rnd(.2,.5));
    }

    // ---------- the single marks ----------
    const cells=(k,f)=>{const [a,n]=KIND[k];for(let i=0;i<n;i++)f(cell(a+i),i);};
    // Where the pick was in: a slot, higher than wide.
    const slot=(q,x,y,a,b,d,lean,hot=1)=>each(q,x,y,b+8,b+8,(i,dx,dy)=>{const u=(dx-lean*dy)/a,v=dy/(dy<0?b:b*.8),e=hypot(pow(abs(u),1.3),pow(abs(v),1.6));if(e<1){h[i]=min(h[i],-d*(1-e**2.6));bare[i]=min(bare[i],.25);soot[i]=max(soot[i],(1-e)*.9);}heat[i]=max(heat[i],hot*(e<1?1-.3*e:.7*exp(-(e-1)*2.4)));});
    cells('hole',(q,i)=>{
      burn(q,0,-2,30,.85,1.15,i);const n=4+i%2,a0=rnd(0,6);for(let j=0;j<n;j++){const a=a0+j/n*6.28+rnd(-.5,.5),r=rnd(8,17);flake(q,cos(a)*14,sin(a)*21-1,r,rnd(3,8),a,rnd(.7,1.2),rnd(.35,.7));}
      if(i<3)split(q,rnd(-7,7),i?-14:14,(i?-1:1)*rnd(.7,2.4),rnd(34,72),1.3);powder(q,0,-24,18,28,.35);slot(q,0,1,12.5,25,25,rnd(-.08,.08));/* (as thick as the blade there: pick-look.js; climb.js, DEEP) */});
    cells('chip',(q,i)=>{burn(q,0,0,17,.7,1,i+7);for(let j=0;j<3;j++)flake(q,rnd(-9,9),rnd(-10,8),rnd(9,j?14:19),rnd(3,7),rnd(-2.6,-.5),1.3,rnd(.35,.7));if(i%2)split(q,rnd(-6,6),rnd(-6,6),rnd(0,6.28),rnd(24,44),1.1);
      each(q,0,0,44,44,(k,dx,dy)=>{heat[k]=max(heat[k],.9*exp(-hypot(dx,dy)/11)*(.6+.6*cloth(dx*.2+i*9+40,dy*.2+40)));});});
    // It comes loose: where it held last is a hole, and from there the stone has broken away with it, outwards (up in the picture).
    cells('tear',(q,i)=>{burn(q,0,6,24,.7,1.6,i+13);flake(q,rnd(-3,3),24,rnd(16,22),rnd(8,11),PI/2+rnd(-.2,.2),1.8,.6);flake(q,rnd(-13,13),10,rnd(12,17),rnd(5,9),PI/2+rnd(-.6,.6),1.4,.75);flake(q,rnd(-12,12),rnd(36,56),rnd(8,14),rnd(3,5),PI/2+rnd(-.7,.7),1.3,.7);
      for(let j=0;j<3;j++){const a=rnd(.1,3);flake(q,cos(a)*rnd(18,30),14+sin(a)*rnd(20,50),rnd(4,8),rnd(2,4),a,1.2,.7);}for(let j=0;j<2;j++)split(q,rnd(-12,12),rnd(14,56),rnd(.2,2.9),rnd(24,54),1.2);slot(q,0,-6,9,17,20,rnd(-.2,.2),.9);});
    // Metal: the pick slides off: a small bright dent with a scrape.
    cells('dent',q=>{const a=rnd(-2.2,-1);each(q,0,0,16,16,(i,dx,dy)=>{const e=hypot(dx,dy)/8;if(e<1.5){h[i]=min(h[i],e<1?-3.2*(1-e*e):0);if(e>=1)h[i]=max(h[i],.8*sin((e-1)*2*PI));bare[i]=max(bare[i],cl(1.5-e)*.9);}heat[i]=max(heat[i],exp(-e*e*1.4));});
      for(let j=0;j<3;j++){const x=rnd(-5,5),y=rnd(-3,3),l=rnd(18,44),b=a+rnd(-.12,.12);for(let u=0;u<l;u+=2)each(q,x+cos(b)*u,y+sin(b)*u,3,3,(i,dx,dy)=>{const e=cl(1.4-hypot(dx,dy)/1.5)*(1-u/l);bare[i]=max(bare[i],e);h[i]=min(h[i],-1.1*e);});}});

    // ---------- to dots: slope across and along, depth, hollow; bare stone, dust, soot, heat ----------
    const soft=(v,r)=>{const a=new Float32Array(N),b=new Float32Array(N),n=2*r+1;for(let y=0;y<H;y++){let t=0;const o=y*W;for(let x=-r;x<W;x++){t+=(x+r<W?v[o+x+r]:0)-(x-r-1>=0?v[o+x-r-1]:0);if(x>=0)a[o+x]=t/n;}}
      for(let x=0;x<W;x++){let t=0;for(let y=-r;y<=r;y++)t+=a[((y+H)%H)*W+x];for(let y=0;y<H;y++){b[y*W+x]=t/n;t+=a[((y+r+1)%H)*W+x]-a[((y-r+H)%H)*W+x];}}return b;};
    const s1=soft(h,3),s2=soft(h,9),A=new Uint8Array(N*4),B=new Uint8Array(N*4),b8=x=>max(0,min(255,round(x*255)));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=i*4,sx=(h[y*W+min(W-1,x+1)]-h[y*W+max(0,x-1)])/4,sy=(h[((y+1)%H)*W+x]-h[((y+H-1)%H)*W+x])/4;
      A[k]=b8(.5+sx/4);A[k+1]=b8(.5+sy/4);A[k+2]=b8((h[i]+26)/32);A[k+3]=b8(1/(1+.16*max(0,s1[i]-h[i])+.13*max(0,s2[i]-h[i])));
      B[k]=b8(bare[i]);B[k+1]=b8(dust[i]);B[k+2]=b8(soot[i]);B[k+3]=b8(heat[i]);}
    return {W,H,A,B};
  }

  // ==================== the marks ====================
  // scene; look: level.look (its light); level: where the rock is (rayDistance, rayHit, surface, solidAt); fx: {chips, dust, sparks} (climbFx).
  // on(event, d): 'bite', 'bounce', 'out', 'break' as climbSystem tells them, 'chip': a blow that did not hold; scratch(hand, from, to, n): the pick is dragged;
  // update(dt); draw(); clear(); move(m): all of it into another frame (THREE.Matrix4.elements); bright(): how bright loose stone is there (1: in the open by day).
  function make(scene,look,level,fx){
    const {random}=Math,V=THREE.Vector3,PER=ACROSS*2,ONE=SIDE*SIDE,FIRST=(HITS+SPOTS)*ONE,CORNERS=FIRST+SEGS*PER,buf=new Float32Array(CORNERS*STRIDE),data=new THREE.InterleavedBuffer(buf,STRIDE);data.usage=THREE.DynamicDrawUsage;
    const geo=new THREE.BufferGeometry(),part=(n,k,o)=>geo.setAttribute(n,new THREE.InterleavedBufferAttribute(data,k,o));part('position',3,0);part('nrm',3,3);part('run',3,6);part('at',4,9);part('info',4,13);part('sh',4,17);part('off',2,21);
    {const idx=new Uint32Array((HITS+SPOTS)*(SIDE-1)**2*6+SEGS*(ACROSS-1)*6);let k=0;const quad=(a,b,c,d)=>{idx[k++]=a;idx[k++]=b;idx[k++]=c;idx[k++]=b;idx[k++]=d;idx[k++]=c;};
      for(let i=0;i<HITS+SPOTS;i++)for(let y=0;y<SIDE-1;y++)for(let x=0;x<SIDE-1;x++){const a=i*ONE+y*SIDE+x;quad(a,a+1,a+SIDE,a+SIDE+1);}
      for(let i=0;i<SEGS;i++)for(let x=0;x<ACROSS-1;x++){const a=FIRST+i*PER+x;quad(a,a+1,a+ACROSS,a+ACROSS+1);}
      geo.setIndex(new THREE.BufferAttribute(idx,1));}
    const HITIDX=(HITS+SPOTS)*(SIDE-1)**2*6,SEGIDX=(ACROSS-1)*6;geo.setDrawRange(0,HITIDX);
    const pic=paint(),tex=a=>{const t=new THREE.DataTexture(a,W,H,THREE.RGBAFormat);t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;};
    // sunny: a level that keeps its sun elsewhere (?level=full): which way it is, in your frame, and how strong it is against the sky. dim: how much the glow shows on the rock round it (by day hardly).
    const own=level&&level.world&&level.world.world,day=own&&own.U.day&&own.U.day.value,U={...look.U,shapeMap:{value:tex(pic.A)},tintMap:{value:tex(pic.B)},now:{value:0},heads:{value:new THREE.Vector2()},sunny:{value:new THREE.Vector4(0,1,0,0)},dim:{value:1}};
    const n2=v=>v.toFixed(3),vert=look.common+look.lightsGLSL+(look.daylight||'vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24),vec3(.5),N.y*.5+.5)*mix(.5,1.,s.x)+lamps(p,N);}')+`
      attribute vec3 nrm,run;attribute vec4 at,info,sh;attribute vec2 off;uniform float now;uniform vec2 heads;uniform vec4 sunny;
      varying vec4 vAt,vL,vI;varying vec3 vV,vO;
      float lum(vec3 p,vec3 N){return dot(lit(p,N,sh.xyz)+sunny.w*sh.z*max(0.,dot(N,sunny.xyz)),vec3(.35,.45,.2));}
      void main(){
        // at: place in the picture, how much of it, how deep; info: kind (0 groove, 1 .. single marks), born, number in its ring, how high over the rock (a loose stone's face); sh: the light there, how hot it was; off: m from its middle (a groove: across, and 0 where it ends).
        float age=now-info.y,one=step(.5,info.x),all=mix(${SEGS}.,${HITS}.,one),order=mod(info.z-mix(heads.x,heads.y,one)+all,all)/all,old=age*(info.x>3.5&&info.x<4.5?5.:1.),warm=sh.w*.5*(exp(-5.*old)+exp(-1.6*old));
        float gone=smoothstep(${n2(LIFE)},${n2(LIFE-FADE)},age)*(info.x>4.5?1.:smoothstep(0.,${n2(TAIL)},order));
        vec3 p=position,X=cross(run,nrm);
        // The light it throws needs room; cold, the mark is only as wide as its picture.
        vec2 wide=vec2(${n2(WIDE)},9.);if(one>.5)wide=vec2(${n2(CELL/2)});
        #ifdef GLOW
        if(warm<.02||gone<=0.){gl_Position=vec4(0.,0.,3.,1.);return;}
        #else
        if(info.y<=0.||gone<=0.||info.x>4.5&&warm<.05){gl_Position=vec4(0.,0.,3.,1.);return;}
        #endif
        if(warm<.05){vec2 o=off-clamp(off,-wide,wide);p-=X*o.x+run*o.y;}
        vec3 e=cameraPosition-p;float far=length(e),ll=max(.02,lum(p,nrm)),k=.64/ll;
        vAt=at;vI=vec4(age,info.x,gone*(haze(vec3(1.),p).g-haze(vec3(0.),p).g),far);vV=vec3(dot(e,X),dot(e,run),dot(e,nrm));vO=vec3(off,warm);
        // The light there as a slope: how much brighter what leans to the right, or up, is.
        vL=vec4(ll,k*(lum(p,normalize(nrm+X*.8))-lum(p,normalize(nrm-X*.8))),k*(lum(p,normalize(nrm+run*.8))-lum(p,normalize(nrm-run*.8))),0.);vL.yz+=.3*vec2(X.y,run.y);
        // Drawn where the rock is, but told to be a little nearer: it never flickers into it, and never hangs before it. (Its light farther out: it falls on what stands out, too.)
        float o=max(0.,max(abs(off.x)-wide.x,abs(off.y)-wide.y));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);vec4 q=projectionMatrix*viewMatrix*vec4(p+e*min(.5,(.035+info.w+.006*far+step(.01,o)*.09+step(4.5,info.x)*.05)/far),1.);gl_Position.z=q.z/q.w*gl_Position.w;
      }`;
    // The ray goes down into the depth of the picture until it meets the ground of the groove: so it is seen as a hollow, from every side.
    const HEAD=`uniform sampler2D shapeMap,tintMap;uniform float dim;varying vec4 vAt,vL,vI;varying vec3 vV,vO;const vec2 K=vec2(${(1/(W*PX)).toFixed(5)},${(1/(H*PX)).toFixed(5)});
      float low(vec2 u,float lod){return max(0.,26.-textureLod(shapeMap,u,lod).b*32.)*${BIG};}
      vec2 sunk(vec2 u,float lod){vec2 way=-vV.xy/max(vV.z,.36*length(vV))*K*vAt.w*${n2(DEEP)};if(lod>2.6||vAt.w<.08)return u;float t=0.,was=0.;
        for(int i=0;i<10;i++){float h=low(u+way*t,lod)/${n2(DEEP)};if(h<=t){float a=max(0.,was),b=t-h;t-=.1*b/max(1e-4,a+b);break;}was=h-t;t+=.1;}return u+way*min(t,1.);}
      float lodOf(vec2 u){vec2 a=dFdx(u)*vec2(${W}.,${H}.),b=dFdy(u)*vec2(${W}.,${H}.);return .5*log2(max(1e-6,max(dot(a,a),dot(b,b))));}
      bool outside(){return vI.y<.5?abs(vO.x)>${n2(WIDE)}:max(abs(vO.x),abs(vO.y))>${n2(CELL/2)};}
      // The light it throws on the rock round it: from a line, or from a spot.
      float halo(){float r=vI.y<.5?abs(vO.x):length(vO.xy),k=1.-smoothstep(.1,${n2(GLOW*.96)},r);return max(0.,vO.z-.05)*(vI.y<.5?vO.y:1.)*k*k/(1.+(vI.y<.5?r*20.:r*r*(vI.y>4.5?60.:160.)));}`;
    const mat=new THREE.ShaderMaterial({uniforms:U,vertexShader:vert,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.SrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
      fragmentShader:HEAD+`void main(){
        float k=vAt.z*vI.z;vec3 f=vec3(1.);vec2 gx=dFdx(vAt.xy),gy=dFdy(vAt.xy);
        if(k>.004&&!outside()){
          float lod=lodOf(vAt.xy),age=vI.x,kind=vI.y,deep=vAt.w;vec2 u=sunk(vAt.xy,lod);vec4 a=textureGrad(shapeMap,u,gx,gy),b=textureGrad(tintMap,u,gx,gy);
          vec3 n=normalize(vec3((.5-a.xy)*4.*deep,1.));vec2 g=vL.yz;float l=1.+dot(n.xy,g)*1.25+(n.z-1.)*.25;
          // What stands between a place and the light puts it in the shade; deep down it is dark anyway.
          float m=length(g);if(lod<2.6&&m>.05){vec2 w=g/m*K;float h=low(u,lod),s=max(h-low(u+w*.008,lod)-.0045,h-low(u+w*.018,lod)-.0105);l*=1.-min(.55,m*.9)*smoothstep(0.,.007,s*deep);}
          l=max(l,.22)*mix(1.,a.a,min(1.,deep*1.15))*(1.-.42*smoothstep(.2,.85,(26.-a.b*32.)/24.)*min(1.,deep*1.3));
          // Fresh stone is bright and dusty; it settles, and stays a little paler than the old.
          float cut=smoothstep(0.,.35,deep),fresh=.5+.5*exp(-age*.14);
          f=l*(1.+vec3(.96,1.,1.08)*b.r*.95*fresh*cut)*(1.-.6*b.b*cut);f=mix(f,vec3(1.72,1.76,1.82)*(.55+.45*l),.45*b.g*(.3+.7*exp(-age*.11))*smoothstep(0.,.25,deep));
          // Where it was hot the stone is smooth, and catches the light; brown at the edge of the heat, blue nearer.
          vec3 E=normalize(vV),I=normalize(vec3(g/max(.05,m)*.75,.75)+E);f+=vec3(.9,1.,1.1)*pow(max(0.,dot(n,I)),26.)*min(1.,m*1.6)*smoothstep(.4,.85,b.a)*.5;f*=mix(vec3(1.),vec3(1.05,.93,.82),b.b*.8)*mix(vec3(1.),vec3(.88,.96,1.13),smoothstep(.1,.35,b.a)*.7);
          if(kind>3.5&&kind<4.5)f=l*(1.+vec3(.9,.95,1.)*b.r*(.5+.5*fresh));
          // Far off the fine relief is gone: what is left tells the more.
          f=1.+(f-1.)*(1.+.45*smoothstep(3.,11.,vI.w));f=mix(vec3(1.),max(f,vec3(.03)),k);
        }
        f*=1.+min(1.,halo()*2.*dim)*vec3(1.,.5,.2)*vI.z;
        if(f==vec3(1.))discard;float q=min(1.,min(f.r,min(f.g,f.b)));gl_FragColor=vec4(f-q,q);
      }`});
    const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=1;scene.add(mesh);
    // The glow, over it, only while something is hot (warm: and in the first pictures, so that its shader is there).
    let hot=-9,warm=4;
    const glow=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:U,defines:{GLOW:1},vertexShader:vert,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
      fragmentShader:HEAD+`void main(){
        float t=vO.z,k=0.;if(vAt.z*vI.z>.004&&!outside()){float c=texture2D(tintMap,sunk(vAt.xy,lodOf(vAt.xy))).a;
          // The edges cool first.
          k=t*pow(max(c,1e-3),1.9+1.7*max(0.,1.-t))*vAt.z*smoothstep(0.,.3,vAt.w);}
        vec3 c=vec3(.95,.13,.015)*smoothstep(.03,.42,k)+vec3(.12,.40,.05)*smoothstep(.26,.95,k)+vec3(0.,.18,.22)*smoothstep(.85,1.25,k)+vec3(1.,.30,.055)*halo()*.26*dim;
        gl_FragColor=vec4(c*vI.z,1.);}`}));glow.frustumCulled=false;glow.renderOrder=2;scene.add(glow);

    // ---------- where the rock is ----------
    const ray={origin:new V(),direction:new V()},P=new V(),X=new V(),N=new V(),Y=new V(),T=new V(),S=new V(),UP=new V(0,1,0),sh=[1,.4,1],arr=[0,0,0],RAISE={bronze:.036,crumble:.06};
    // Puts q (off the face along n) onto the rock; false: there is none near.
    function onto(q,n,reach=.1){ray.origin.copy(q).addScaledVector(n,reach);ray.direction.copy(n).negate();const d=level&&level.rayDistance?level.rayDistance(ray):reach;if(!(d>0&&d<reach*2.1))return false;q.copy(ray.origin).addScaledVector(n,-d);return true;}
    // The light's part of a place: how hollow, how much sky, whether the sun reaches it.
    function light(q,n){
      if(look.shade){arr[0]=n.x;arr[1]=n.y;arr[2]=n.z;const v=look.shade(q.x,q.y,q.z,arr);sh[0]=v[0];sh[1]=v[1];sh[2]=v[2];return;}
      sh[0]=.9;sh[1]=.4;sh[2]=1;if(own){ray.origin.copy(q).addScaledVector(n,.2);ray.direction.set(U.sunny.value.x,U.sunny.value.y,U.sunny.value.z);sh[2]=level.rayDistance(ray)>40?1:0;}
    }
    function corner(k,q,n,run,u,v,much,deep,kind,born,num,up,heat,x,y){const b=buf,o=k*STRIDE;b[o]=q.x+n.x*up;b[o+1]=q.y+n.y*up;b[o+2]=q.z+n.z*up;b[o+3]=n.x;b[o+4]=n.y;b[o+5]=n.z;b[o+6]=run.x;b[o+7]=run.y;b[o+8]=run.z;b[o+9]=u;b[o+10]=v;b[o+11]=much;b[o+12]=deep;b[o+13]=kind;b[o+14]=born;b[o+15]=num;b[o+16]=up;b[o+17]=sh[0];b[o+18]=sh[1];b[o+19]=sh[2];b[o+20]=heat;b[o+21]=x;b[o+22]=y;}
    // The corner k of the light round a mark: beside the corner a, dx, dy further out.
    function beside(k,a,dx,dy){const b=buf,o=k*STRIDE,i=a*STRIDE,nx=b[i+3],ny=b[i+4],nz=b[i+5],rx=b[i+6],ry=b[i+7],rz=b[i+8];for(let j=3;j<21;j++)b[o+j]=b[i+j];
      b[o]=b[i]+(ry*nz-rz*ny)*dx+rx*dy;b[o+1]=b[i+1]+(rz*nx-rx*nz)*dx+ry*dy;b[o+2]=b[i+2]+(rx*ny-ry*nx)*dx+rz*dy;b[o+21]=b[i+21]+dx;b[o+22]=b[i+22]+dy;}
    // Only what has changed goes to the graphics card: up to 6 stretches, else one long one.
    const slots=Array.from({length:6},()=>({start:0,count:0}));let used=0;
    function touch(first,n){const a=first*STRIDE,c=n*STRIDE,s=used&&slots[used-1];
      if(s&&a>=s.start&&a<=s.start+s.count)s.count=max(s.count,a+c-s.start);else if(used<slots.length){const q=slots[used++];q.start=a;q.count=c;}
      else{let lo=a,hi=a+c;for(const q of slots){lo=min(lo,q.start);hi=max(hi,q.start+q.count);}used=1;slots[0].start=lo;slots[0].count=hi-lo;}}

    // ---------- single marks ----------
    let clock=1,hits=0,segs=0;const tileOf=new Int32Array(HITS+SEGS).fill(-1),seen=(q,n)=>level&&level.surface?level.surface(q,n):null;
    // kind: which; at: where; n: out of the rock; way: what is up in its picture (none: up); size, deep; heat: how hot; turn: how far it is turned.
    function put(kind,at,n,way,size,deep,heat,turn=0,which=-1){
      N.set(n.x,n.y||0,n.z).normalize();Y.copy(way||UP);Y.addScaledVector(N,-Y.dot(N));if(Y.lengthSq()<.04)Y.set(random()-.5,0,random()-.5).addScaledVector(N,-Y.dot(N));Y.normalize();
      if(turn)Y.applyAxisAngle(N,turn);X.crossVectors(Y,N);
      const num=hits++%HITS,[a,m]=KIND[kind],c=a+(which<0?floor(random()*m)%m:which),u0=.5+.25*(c%2),v0=(c>>1)/8,code=CODE[kind],flip=random()<.5?-1:1,first=num*ONE;
      P.set(at.x,at.y,at.z);light(P,N);const s=seen(P,N),up=s&&RAISE[s.kind]||0;tileOf[num]=s&&s.tile>=0?s.tile:-1;if(heat>.08)hot=clock;
      for(let j=1;j<SIDE-1;j++)for(let i=1;i<SIDE-1;i++){const x=(i-1)/(SIDE-3)-.5,y=(j-1)/(SIDE-3)-.5;T.set(at.x,at.y,at.z).addScaledVector(X,x*CELL*size).addScaledVector(Y,y*CELL*size);const ok=onto(T,N,.12);
        corner(first+j*SIDE+i,T,N,Y,u0+(x*flip*.98+.5)*.25,v0+(y*.98+.5)/8,ok?1:0,deep,code,clock,num,up,heat,x*CELL,y*CELL);}
      bend(first,1,SIDE-1,1,SIDE-1,SIDE);
      const more=GLOW-CELL/2;for(let j=0;j<SIDE;j++)for(let i=0;i<SIDE;i++){const x=i<1?-1:i>SIDE-2?1:0,y=j<1?-1:j>SIDE-2?1:0;if(x||y)beside(first+j*SIDE+i,first+(j-y)*SIDE+i-x,x*more,y*more);}
      touch(first,ONE);return num;
    }
    // The light at a pick that is being dragged: it goes along with it.
    function spot(h,q,heat){
      const first=(HITS+h.i)*ONE;N.copy(h.n);Y.copy(h.run).addScaledVector(N,-h.run.dot(N)).normalize();X.crossVectors(Y,N);sh[0]=1;sh[1]=.4;sh[2]=0;
      for(let j=0;j<SIDE;j++)for(let i=0;i<SIDE;i++){const x=(i/(SIDE-1)*2-1)*GLOW,y=(j/(SIDE-1)*2-1)*GLOW;T.copy(q).addScaledVector(X,x).addScaledVector(Y,y);corner(first+j*SIDE+i,T,N,Y,0,0,0,0,CODE.spot,clock,0,0,heat,x,y);}
      touch(first,ONE);
    }
    // Each corner's own way out of the rock, from its neighbours (columns i0 .. i1, rows j0 .. j1 of a field w wide).
    const A=new V(),B=new V(),C=new V(),get=(v,k,o)=>v.set(buf[k*STRIDE+o],buf[k*STRIDE+o+1],buf[k*STRIDE+o+2]);
    function bend(first,i0,i1,j0,j1,w){for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const k=first+j*w+i,o=k*STRIDE;
      get(A,first+j*w+min(i1-1,i+1),0).sub(get(C,first+j*w+max(i0,i-1),0));if(j1-j0>2)get(B,first+min(j1-1,j+1)*w+i,0).sub(get(C,first+max(j0,j-1)*w+i,0));else get(B,k,6);
      C.crossVectors(A,B);const l=C.length();if(l<1e-7)continue;C.divideScalar(l);get(A,k,3);if(C.dot(A)<.5)continue;C.lerp(A,.35).normalize();buf[o+3]=C.x;buf[o+4]=C.y;buf[o+5]=C.z;}}

    // ---------- grooves ----------
    // One for each hand. on: it is being pulled; k: the piece going on, or -1; from: where that began, tip: where the pick is, run: which way, n: out of the rock; v: place in the picture; far: m so far; firm: how firm the grip is, speed (m/s), heat;
    // skip: m until the pick jumps, off: m until it catches again; old: the corners the next piece begins with, back: the corner where they are now; bit: where it bit.
    const hand=i=>({i,on:false,fresh:true,k:-1,last:0,from:new V(),tip:new V(),run:new V(),n:new V(),v:0,far:0,firm:1,speed:0,heat:0,most:0,skip:.6,off:0,old:new Float32Array(ACROSS*STRIDE),back:0,bit:null}),hands=[hand(0),hand(1)],SIZE=W*PX;
    // A line of corners across the groove at q: into the buffer at corner k. thin: more: narrower (it runs out to a point). Its light ends there too (off.y 0), until the groove goes on.
    function section(k,q,h,deep,v,thin){
      N.copy(h.n);Y.copy(h.run).addScaledVector(N,-h.run.dot(N)).normalize();X.crossVectors(Y,N);P.copy(q);light(P,N);const s=seen(P,N),up=s&&RAISE[s.kind]||0;
      for(let i=1;i<ACROSS-1;i++){const x=((i-1)/(ACROSS-3)*2-1)*WIDE;T.copy(q).addScaledVector(X,x);const ok=onto(T,N,.09);corner(k+i,T,N,Y,.125+.25*h.i+max(-.122,min(.122,x*thin/SIZE)),v,ok?1:0,deep,0,clock,h.k,up,h.heat,x,0);}
      bend(k,1,ACROSS-1,0,1,ACROSS);beside(k,k+1,WIDE-GLOW,0);beside(k+ACROSS-1,k+ACROSS-2,GLOW-WIDE,0);
    }
    function begin(h,q,n){h.on=h.fresh=true;h.from.copy(q);h.far=h.speed=h.heat=0;h.v=random();h.skip=.35+random()*.7;h.off=0;h.k=-1;h.n.copy(n);}
    // The groove goes on to q.
    function pull(h,q){
      T.copy(q).sub(h.from);const l=T.length();if(l<1e-4)return;T.divideScalar(l);
      if(h.fresh)h.run.copy(T);else h.run.lerp(T,min(1,l/SEG)*.7).normalize();
      if(h.k<0){h.k=segs++%SEGS;geo.setDrawRange(0,HITIDX+min(segs,SEGS)*SEGIDX);const k=FIRST+h.k*PER;tileOf[HITS+h.k]=-1;
        if(h.fresh){section(k,h.from,h,.6*h.firm,h.v,1.4);h.fresh=false;}
        else{for(let i=0;i<ACROSS;i++)h.old[i*STRIDE+22]=buf[(h.back+i)*STRIDE+22]=1;touch(h.back,ACROSS);buf.set(h.old,k*STRIDE);for(let i=0;i<ACROSS;i++)buf[(k+i)*STRIDE+15]=h.k;}}
      const k=FIRST+h.k*PER,v=h.v+l/LONG,full=l>=SEG,goal=h.off>0?.14:h.firm*(.85+.28*sin(h.far*9.1)*sin(h.far*3.7+h.i));
      section(k+ACROSS,q,h,full?goal:goal*.4,v,full?1:3-2*l/SEG);touch(k,PER);
      if(full){h.old.set(buf.subarray((k+ACROSS)*STRIDE,(k+PER)*STRIDE));h.from.copy(q);h.v=v;h.far+=l;h.k=-1;h.back=k+ACROSS;
        // Now and then the pick jumps, and catches again: a chip, a spark.
        if(h.off>0){if((h.off-=l)<=0){Q.copy(h.run).negate();put('chip',q,h.n,Q,.55+random()*.3,.8*h.firm,h.heat,(random()-.5)*.6);fx.chips(q,h.n,2,{speed:1.6});sparks(q,h.n,h.heat>.5?2:0,2.2);}}
        else if((h.skip-=l)<=0){h.skip=.8+random()*1.5;if(h.far>.2)h.off=.03+random()*.07;}
        if(random()<.5*h.heat-.12)sparks(q,h.n,1,2.4);}
    }
    const sparks=(q,n,k,speed)=>{for(let i=0;i<k;i++)fx.sparks(q,n,1,{size:.008,life:.32,speed,tint:random()<.4?SPARK[0]:SPARK[1]});},SPARK=[[1,.76,.4],[1,.48,.13]];
    const Q=new V(),Q2=new V(),F=new V(),O=new V(),hit={};
    function scratch(i,from,to,n){
      const h=hands[i];if(!h)return;F.set(from.x,from.y,from.z);O.set(to.x,to.y,to.z);
      if(!h.on||clock-h.last>REST||h.tip.distanceToSquared(F)>.04){N.set(n.x,n.y||0,n.z).normalize();begin(h,F,N);h.last=clock-1/120;}
      const v=O.distanceTo(F)/max(1/240,clock-h.last);h.speed+=(v-h.speed)*.18;h.heat=heatOf(h.speed,h.firm);h.most=max(h.most*.995,h.heat);if(h.heat>.03)hot=clock;
      h.last=clock;h.tip.copy(O);
      // (The way out of the rock: its flat part is told; how it leans, the rock tells.)
      N.set(n.x,n.y||0,n.z).normalize();if(level&&level.rayHit&&!n.y)lean(O,N);h.n.lerp(N,h.fresh?1:.5).normalize();
      const m=max(1,Math.ceil(O.distanceTo(h.from)/(SEG*1.7)));if(m>1){S.copy(h.from);for(let j=1;j<=m;j++){Q2.lerpVectors(S,O,j/m);onto(Q2,h.n,.09);pull(h,Q2);}}else pull(h,O);
      if(h.heat>.03&&!h.fresh)spot(h,O,h.heat*.8);if(h.bit)h.bit.at.copy(O);
    }
    function lean(q,n){ray.origin.copy(q).addScaledVector(n,.12);ray.direction.copy(n).negate();level.rayHit(ray,hit);if(hit.dist<.3&&(hit.nx||hit.ny||hit.nz)&&hit.nx*n.x+hit.nz*n.z>.3)n.set(hit.nx,hit.ny,hit.nz).normalize();}

    // ---------- what happens ----------
    function on(e,d){
      if(e==='bite'){const h=hands[d.i];h.on=false;h.firm=d.deep?1:.62;h.most=0;h.bit={at:new V(d.at.x,d.at.y,d.at.z),n:new V(d.n.x,d.n.y,d.n.z)};/* (as the blade stands in it; the first three are cracked: a firm strike) */put('hole',d.at,d.n,null,(d.deep?1:.74)*(.97+random()*.10),d.deep?1:.8,d.deep?.95:.3,(d.i?1:-1)*LEAN+(random()-.5)*.16,d.deep?floor(random()*3):3+floor(random()*2));sparks(d.at,d.n,d.deep?4:1,3);}
      else if(e==='chip'){put('chip',d.at,d.n,null,.9+random()*.3,.9,.5,(random()-.5)*1.2);sparks(d.at,d.n,2,2.6);}
      else if(e==='bounce'){put('dent',d.at,d.n,null,1.1,1,1.1,(random()-.5)*2.4);sparks(d.at,d.n,5,4);}
      else if(e==='out'){const h=hands[d.i],b=h.bit;h.bit=null;if(!b)return;const at=d.at||b.at,moved=h.on&&clock-h.last<.3;h.on=false;
        // (After a pull it breaks off the way it went; else a small one, down, where the pick was pressed.)
        if(moved)Q.copy(h.run);else Q.set(0,-1,0);put('tear',at,b.n,Q,d.torn?1.05:.62,d.torn?1:.7,moved?h.heat*.9:d.torn?.3:0,(random()-.5)*.5);
        fx.chips(at,b.n,d.torn?8:3,{size:d.torn?.036:.024,life:1,speed:1.5});if(d.torn)fx.dust(at,b.n,3);}
      else if(e==='break')for(let i=0;i<HITS+SEGS;i++)if(tileOf[i]>=0&&tileOf[i]===d.tile)gone(i);
    }
    // A mark whose rock is no longer there goes with it.
    const at=i=>i<HITS?i*ONE:FIRST+(i-HITS)*PER;
    function gone(i){const k=at(i),n=i<HITS?ONE:PER;for(let j=0;j<n;j++){buf[(k+j)*STRIDE+11]=0;buf[(k+j)*STRIDE+20]=0;}tileOf[i]=-1;touch(k,n);}
    const empty=i=>{const o=(at(i)+(i<HITS?ONE>>1:ACROSS>>1))*STRIDE,m=.07+buf[o+16];return buf[o+11]>0&&!level.solidAt(buf[o]-buf[o+3]*m,buf[o+1]-buf[o+4]*m,buf[o+2]-buf[o+5]*m);};
    let turn=0;
    function update(dt){
      clock+=dt;
      if(HISS)for(const h of hands)if(h.most>.6&&clock-h.last>REST){h.most=0;if(typeof audio!=='undefined')audio.climbCool(h.heat);}
      if(!level||!level.solidAt)return;
      // (One of each a step, one after the other.)
      const a=min(hits,HITS),b=min(segs,SEGS);turn++;if(a){const i=turn%a;if(empty(i))gone(i);}if(b){const i=HITS+turn%b;if(empty(i))gone(i);}
    }
    // Loose stone has no light of its own: how bright it is there.
    const bright=()=>day?.4+.6*day.y:look.U.sun?.92:.78,inv=new THREE.Matrix4();
    function draw(){
      U.now.value=clock;U.heads.value.set(segs%SEGS,hits%HITS);U.dim.value=day?1-.78*day.y:look.U.sun?.26:.55;
      if(own){const s=own.U.sun.value,c=own.U.sunCol.value,k=own.U.skyCol.value;S.copy(s).transformDirection(inv.copy(level.world.cubes.U.here.value).invert());U.sunny.value.set(S.x,S.y,S.z,.42*c.y/max(.02,k.y));}
      glow.visible=warm>0||clock-hot<HOT;if(warm>0)warm--;
      if(all){all=moved=false;used=0;data.updateRanges.length=0;data.needsUpdate=true;}if(moved){moved=false;used=0;/* (what else is new is among them) */alive(touch);}
      if(used){for(let i=0;i<used;i++)data.updateRanges.push(slots[i]);used=0;data.needsUpdate=true;}
    }
    let all=false,moved=false;const whole=()=>{all=true;used=0;data.updateRanges.length=0;data.needsUpdate=true;};
    // JERKS: f(first corner, how many), for each mark that is still to be seen (LIFE): in their rings they lie one beside the other. While his hand turns all marks go along in every step: all there can ever be are 3.3 MB for the card, each picture.
    function alive(f){const t=clock-LIFE-1,is=(k,n)=>{for(let j=0;j<n;j++)if(buf[(k+j)*STRIDE+14]>max(0,t))return true;return false;};for(let i=0;i<min(hits,HITS);i++)if(is(i*ONE,ONE))f(i*ONE,ONE);f(HITS*ONE,SPOTS*ONE);for(let i=0;i<min(segs,SEGS);i++)if(is(FIRST+i*PER,PER))f(FIRST+i*PER,PER);}
    function clear(){buf.fill(0);tileOf.fill(-1);hits=segs=0;hot=-9;for(const h of hands){h.on=false;h.bit=null;h.k=-1;}geo.setDrawRange(0,HITIDX);whole();}
    function move(e){
      const b=buf,spin=(o,x0,y0,z0)=>{const x=b[o],y=b[o+1],z=b[o+2];b[o]=e[0]*x+e[4]*y+e[8]*z+x0;b[o+1]=e[1]*x+e[5]*y+e[9]*z+y0;b[o+2]=e[2]*x+e[6]*y+e[10]*z+z0;};
      alive((first,n)=>{for(let k=first;k<first+n;k++){const o=k*STRIDE;if(!b[o+14])continue;spin(o,e[12],e[13],e[14]);spin(o+3,0,0,0);spin(o+6,0,0,0);}});
      for(const h of hands){h.on=false;if(!h.bit)continue;const {at,n}=h.bit,x=at.x,y=at.y,z=at.z,u=n.x,v=n.y,w=n.z;at.set(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);n.set(e[0]*u+e[4]*v+e[8]*w,e[1]*u+e[5]*v+e[9]*w,e[2]*u+e[6]*v+e[10]*w);}moved=true;
    }
    return {mesh,glow,bright,on,scratch,update,draw,clear,move,data,buf,hands,get hits(){return hits;},get segs(){return segs;},get clock(){return clock;}};
  }
  return {SEGS,HITS,SEG,LIFE,FADE,TAIL,REST,HOT,cool,ACROSS,SIDE,SPOTS,STRIDE,KIND,CODE,heatOf,paint,make};
})();
