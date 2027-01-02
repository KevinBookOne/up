'use strict';
// How the worm (worm.js) looks: its three bodies, its trail of broken rock, the bump over its head, the rock that swells and
// bursts, the holes it leaves, what is left of it as it bursts. The bodies are those of docs/concepts/worm/draw.js (family, legs, mouth):
// the owner chose them; since 1 January 2027 they are round: skin with folds one sees a little into, gums, rooted teeth, slime.
// wormLooks: the models, a body bent along its spine, how the trail and the swelling move (pure, Node-tested);
// wormArt: the meshes. Everything is made at load.
// What flies when one bursts: its own wet pieces (spill, below); own: burst.js leaves its flat scraps away.
const wormSkin=Object.fromEntries(Object.entries({pale:[.86,.8,.75],legs:[.46,.19,.08],mouth:[.62,.33,.29]}).map(([k,c])=>[k,Object.assign(c,{own:true})]));
const wormLooks=(()=>{
  const {sin,cos,min,max,abs,floor,round,exp,hypot,sqrt,pow,sign,PI}=Math,V=THREE.Vector3;
  // RINGS: of a body, 0 at its neck; the jaws are ahead of it. SEG: from ring to ring as the models are drawn (m); in the game the
  // spine says. NECK: the neck is this far behind the spine's first point, so that this lies in the mouth.
  const RINGS=19,LAST=RINGS-1,SEG=.12,NECK=.12;
  // THICK: how thick the models are drawn (the pack's r).
  const THICK={pale:.2,legs:.17,mouth:.22};
  // How far the parts of a mouth lean out (rad), shut and wide open: jaws, pincers.
  const LEAN={jaw:[-.46,.78],claw:[-.1,.62]};
  const clamp=x=>min(1,max(0,x)),ease=x=>x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k,step=(a,b,x)=>ease(clamp((x-a)/(b-a)));
  // EARTH: how the stones differ from the rock they come from (times its colour).
  const EARTH=[[1,.99,.97],[.84,.84,.86],[1.10,1.06,1],[.94,.91,.87]],PALE=[.95,.84,.76],BELLY=[.90,.68,.60],FLESH=[.58,.13,.13],GUM=[.80,.36,.33],IVORY=[.93,.88,.74];
  const mixc=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const dice=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

  // ---------- the bodies ----------
  // STUFF: what it is made of (what[0]; from skin to flesh it may lie between).
  const STUFF={skin:0,flesh:1,tooth:2,shell:3,grit:4,eye:5,slime:6};
  // Corners: pos: from the middle of its ring: to its side, up, forward; nor: its way out; bone: which ring (also between two); tint; how: [wet
  // shine, how clear the skin is, glow (2 and more: only as far as the mouth is open: how deep in the throat), how far it swings to and fro (legs)];
  // hinge: what the mouth does to it: [side, up: which way it leans out, from which height, 1 jaw 2 claw], or [how narrow when shut, how far ahead,
  // 0, 3 round mouth]; what: [STUFF, where along it 0..1, height of its folds (m), folds to a ring; slime: how far it hangs (m), 1: only from one end].
  // index: three corners each; far: the same from further off, fewer.
  function model(kind){
    const rnd=dice(7),pos=[],nor=[],bone=[],tint=[],how=[],hinge=[],what=[],index=[],far=[],NONE=[0,0,0,0];
    // A net of rows x ring corners, closed round: at(u, v) -> [x, y, z, ring]; dress(u, v, q) -> [tint, how, hinge, what]. out: 1 or -1: which side is outside. coarse: from afar 0: not there, 1: every other corner, 2: all.
    // (wide: a skin that shut is only a fold: its ways out are those it has with the mouth nearly open.)
    function net(rows,ring,at,dress,out=1,coarse=1,wide=0){
      const o=pos.length/3,m=ring+1,g=[],real=[];for(let j=0;j<=rows;j++)for(let i=0;i<=ring;i++){const q=at(j/rows,(i%ring)/ring);real.push(q);if(wide){const e=gape(q,dress(j/rows,(i%ring)/ring,q)[2],wide);e[4]=e[2];g.push(e);}else{q[4]=q[2]-(q[3]||0)*SEG;g.push(q);}}
      const q=(j,i)=>g[max(0,min(rows,j))*m+((i%ring)+ring)%ring];
      for(let j=0;j<=rows;j++)for(let i=0;i<=ring;i++){
        const a=q(j,i+1),b=q(j,i-1),c=q(j+1,i),d=q(j-1,i),ux=a[0]-b[0],uy=a[1]-b[1],uz=a[4]-b[4],vx=c[0]-d[0],vy=c[1]-d[1],vz=c[4]-d[4];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=hypot(x,y,z);
        if(l<1e-9){const e=j<rows/2?[q(0,0),q(2,0),q(2,ring>>1)]:[q(rows,0),q(rows-2,0),q(rows-2,ring>>1)];x=(2*e[0][0]-e[1][0]-e[2][0])*out;y=(2*e[0][1]-e[1][1]-e[2][1])*out;z=(2*e[0][4]-e[1][4]-e[2][4])*out;l=hypot(x,y,z)||1;}
        const p=real[j*m+i],[c0,h,H,w]=dress(j/rows,(i%ring)/ring,p);let s=out/l;if(wide){const e=LEAN.jaw[0]+(LEAN.jaw[1]-LEAN.jaw[0])*wide;z=(H[0]*x+H[1]*y)*sin(e)+z*cos(e);s=out/hypot(x,y,z);}pos.push(p[0],p[1],p[2]);nor.push(x*s,y*s,z*s);bone.push(p[3]||0);tint.push(c0[0],c0[1],c0[2]);how.push(h[0],h[1],h[2],h[3]||0);hinge.push(...(H||NONE));what.push(w[0],w[1]||0,w[2]||0,w[3]||0);
      }
      const lay=(to,e)=>{for(let j=0;j<rows;j+=e)for(let i=0;i<ring;i+=e){const a=o+j*m+i,b=a+e,c=a+e*m,d=c+e;if(out>0)to.push(a,b,c,b,d,c);else to.push(a,c,b,b,c,d);}};
      lay(index,1);if(coarse)lay(far,coarse===1&&rows%2===0&&ring%2===0?2:1);
    }
    // A thing drawn along a way: line(u) -> [x, y, z], wide(u); dress(u, v).
    const tube=(rows,ring,line,wide,b,dress,coarse=1)=>{
      const P=[],X=[],Y=[];for(let j=0;j<=rows;j++)P.push(new V(...line(j/rows)));let x=null;
      for(let j=0;j<=rows;j++){const t=P[min(rows,j+1)].clone().sub(P[max(0,j-1)]).normalize();if(!x){x=new V(0,1,0).cross(t);if(x.lengthSq()<.02)x.set(1,0,0).addScaledVector(t,-t.x);}else x=x.clone().addScaledVector(t,-x.dot(t));x.normalize();X.push(x);Y.push(t.clone().cross(x));}
      net(rows,ring,(u,v)=>{const j=round(u*rows),a=v*2*PI,r=wide(u),c=cos(a)*r,s=sin(a)*r;return [P[j].x+X[j].x*c+Y[j].x*s,P[j].y+X[j].y*c+Y[j].y*s,P[j].z+X[j].z*c+Y[j].z*s,b];},dress,1,coarse);
    };
    // A tooth at p that points along d (its length with it), bent by b; round its root the gum. H: as the flesh it stands in.
    function tooth(p,d,b,r,H,gum=2.15,c=IVORY,n_=6){
      const at=s=>[0,1,2].map(i=>p[i]+d[i]*s+b[i]*s*s),n=-.16;
      tube(5,n_,u=>at(mix(n,1,u)),u=>r*(u>.99?.04:pow(1-u,.62)*(1.02+.10*sin(u*9))),0,u=>[c,[.6,0,0],H,[STUFF.tooth,clamp(mix(n,1,u))]]);
      if(gum)tube(4,n_,u=>at(mix(n-.10,.27,u)),u=>r*mix(gum,1.0,ease(u))*(u>.98?.86:1),0,u=>[mixc(FLESH,GUM,.4+.6*u),[.9,0,0],H,[STUFF.flesh,u]],0);
    }
    // A small stone stuck to its skin: at ring b, seen from its middle at angle a, r away.
    function grit(b,a,r,s,H){const k=rnd()*9,ca=cos(a),sa=sin(a),e=.6+.5*rnd();net(4,6,(u,v)=>{const f=u*PI,g=v*2*PI,w=s*(1+.28*sin(g*2+k)+.2*sin(f*3+g+k*2)),x=sin(f)*cos(g)*w*e,y=sin(f)*sin(g)*w,z=cos(f)*w*.62+r;return [ca*z-sa*x,sa*z+ca*x,y,b];},(u,v)=>[[1,1,1],[.12,0,0],H||NONE,[STUFF.grit,k/9]],-1,0);}
    // How much thinner the tail is, e rings before its end.
    const TAIL=[.30,.62,.84,.95,1],thin=e=>{e=max(0,min(3.999,e));const i=floor(e);return mix(TAIL[i],TAIL[i+1],ease(e-i)*.5+(e-i)*.5);};
    // The skin from its tail (u: 0) to its neck (1): wide(e: rings from the neck, a) -> m. The last rows close it.
    const skin=(rows,ring,wide,dress)=>{const CAP=4;net(rows+CAP,ring,(u,v)=>{const j=u*(rows+CAP),a=v*2*PI,e=j<CAP?LAST:LAST*(1-(j-CAP)/rows),k=j<CAP?sqrt(max(0,1-(1-j/CAP)**2)):1,r=wide(e,a)*k;return [r*sin(a),r*cos(a),j<CAP?-.055*(1-j/CAP)**1:0,e];},(u,v,q)=>dress(q[3],v*2*PI,u*(rows+CAP)<CAP),-1);};

    if(kind==='pale'){// A: the skin of the creatures, three jaws as they have three arms.
      // (meat: the three muscles that shut the jaws: each begins in the neck and goes over into its jaw. s: metres from the neck on.)
      const LEN=.345,TH=.026,meat=(s,a)=>.046*exp(-(((s-.045)/.125)**2))*(.5-.5*cos(3*a)),bare=(e,a)=>(.2+.006*sin(e*1.7+1)+.005*sin(a*3+e*.8))*thin(LAST-e)*(1-.12*(1-e/LAST)),R=bare(0,0),wide=(e,a)=>bare(e,a)+meat(-e*SEG,a);
      skin(168,32,wide,(e,a,cap)=>[mixc(PALE,BELLY,.15+.75*step(.1,-.9,cos(a))),[.85,1,0],NONE,[0,0,cap?0:.0115*step(0,1.1,e)*thin(LAST-e),1.5]]);
      const AM=k=>PI/3+k/3*2*PI,
        // Jaw k. u: to its tip, f: round it: 0 and PI its two edges, between them outside (PI/2) and inside.
        jaw=(k,u,f)=>{
          const am=AM(k),out=[sin(am),cos(am)],x=cos(f),y=sin(f),v=max(0,u),w=PI/3*1.04*pow(max(0,1-v**3),.82)+.004,a=am+x*w,t=(TH*(1-.45*v)*(1-.30*x*x)+.004)*pow(max(.002,1-v**9),.5),l=.72*v,r=R-TH;
          let dx=mix(sin(a),out[0],l),dy=mix(cos(a),out[1],l);const X=dx*r,Y=dy*r,d=hypot(dx,dy);dx/=d;dy/=d;
          // Outside its back: the muscle, thick at its root. Inside a thick pad, and along its edges two folds of gum: in the outer one stand the teeth, each in its own bulge.
          const s=LEN*u,in_=step(.05,-.45,y),ax=abs(x),tip=step(1,.82,u),back=(meat(s,am+x*PI/3)+.020*sin(PI*clamp(u*.92+.06))*(1-x*x)-.014*step(.02,-.06,u))*step(-.1,.3,y);
          const pad=.040*exp(-(((s-.02)/.15)**2))*(1-.55*x*x)*step(-.135,.02,u)+.007*(1-x*x)*tip,gum=(.0155*exp(-(((ax-.80)/.13)**2))*(1+.30*cos((u-.13)/.135*2*PI))+.0085*exp(-(((ax-.46)/.10)**2)))*tip*step(-.08,.06,u),o=y*t+back-(pad+gum)*in_;
          return [X+dx*o,Y+dy*o,s-LEN*.10*v*x*x,0];
        };
      for(let k=0;k<3;k++){
        const am=AM(k),out=[sin(am),cos(am)],H=[...out,0,1],long=v=>mix(-.14,1,1-(1-v)**1.30);
        net(36,32,(u,v)=>jaw(k,long(u),v*2*PI),(u,v)=>{const f=v*2*PI,y=sin(f),in_=step(.30,-.25,y),t=long(u);return [mixc(mixc(PALE,BELLY,.3+.5*t),mixc(GUM,FLESH,step(.86,.30,abs(cos(f)))*.55+.45*step(.75,.05,t)),in_),[.9,1-in_,in_>.5?2+.30*step(.62,-.05,t):0],H,[in_,t,0,0]];},1);
        // Teeth: along both edges, bent back to the throat, large and small by turns; a fang at the end, a second row of small ones behind.
        for(const s of [0,1]){
          for(let i=0;i<6;i++){const u=.13+i*.135,f=PI*(s?1.20:1.80),p=jaw(k,u,f),big=(i%2?.72:1)*(1-.055*i),c=[-sin(am)*.62-p[0]*1.1,-cos(am)*.62-p[1]*1.1],l=hypot(...c),L=.084*big;tooth(p,[c[0]/l*L,c[1]/l*L,.030*big],[0,0,-.040*big],.0145*big+.002,H);}
          for(let i=0;i<4;i++){const u=.16+i*.15,f=PI*(s?1.35:1.65),p=jaw(k,u,f),L=.036-.004*i;tooth(p,[-out[0]*L,-out[1]*L,.006],[0,0,-.020],.0075,H,0);}
        }
        {const p=jaw(k,.90,1.5*PI);tooth([p[0]+out[0]*.006,p[1]+out[1]*.006,p[2]],[out[0]*.030,out[1]*.030,.100],[-out[0]*.030,-out[1]*.030,-.016],.0195,H,1.55,IVORY,12);}
        // From jaw to jaw, low down, a web of skin: it is stretched as they open.
        {const n=(k+1)%3,an=AM(k)+2*PI/3;net(8,18,(s,v)=>{const f=v*2*PI,q=sin(f),top=.60-.24*sin(PI*s),u=mix(.07,top,.5-.5*cos(f)),A=jaw(k,u,0),B=jaw(n,u,PI),x=mix(A[0],B[0],s),y=mix(A[1],B[1],s),d=hypot(x,y),o=.011*q*(1+.35*sin(s*9+u*20))-.016*sin(PI*s);return [x+x/d*o,y+y/d*o,mix(A[2],B[2],s),0];},
          (s,v)=>{const f=v*2*PI,in_=step(.35,-.30,sin(f)),u=.5-.5*cos(f);return [mixc(mixc(PALE,BELLY,.6),mixc(GUM,FLESH,step(.9,.1,u)),in_),[1,1-in_,in_>.5?2+.28*step(1,.1,u):0],[mix(sin(am),sin(an),s),mix(cos(am),cos(an),s),0,1],[in_,.2,0,0]];},1,1,.8);}
      }
      throat(R-TH*1.25,1,.52,NONE,0,1);
      // Slime between the jaws: each thread hangs from one to the next (half way: half of both leans), and drips from their edges.
      for(let k=0;k<3;k++)for(const [u,sag,w] of [[.44,.030,.0013],[.62,.060,.0010],[.80,.095,.0008]]){
        const a=PI/3+k/3*2*PI,b=a+2*PI/3,A=jaw(k,u,0),B=jaw((k+1)%3,u,PI),c=u*3+k;
        net(8,4,(s,v)=>{const f=v*2*PI,r=w*(1+1.6*(2*s-1)**4);return [mix(A[0],B[0],s)+cos(f)*r,mix(A[1],B[1],s)+sin(f)*r,A[2]+sin(f+1)*r+.01*sin(s*5+c),0];},(s,v)=>[[.82,.86,.74],[1,0,0],[mix(sin(a),sin(b),s),mix(cos(a),cos(b),s),0,1],[STUFF.slime,s,sag,0]],1,0);}
      for(let i=0;i<5;i++){const k=[0,1,1,2,2][i],am=PI/3+k/3*2*PI,u=[.55,.45,.7,.5,.8][i],p=jaw(k,u,i%4===1?PI:0);drip(p,[sin(am),cos(am),0,1],[.11,.07,.13,.09,.06][i]);}
      for(let i=0;i<22;i++){const e=1.2+rnd()*15.5,a=rnd()*2*PI;grit(e,a,wide(e,a)*(1+.02*rnd())+.002,.006+.011*rnd()**2);}
    }else if(kind==='legs'){// D: a hard brown shell, a hundred legs, pincers.
      const wide=(e,a)=>{const v=e-floor(e),top=step(-.35,.1,cos(a)),lip=v<.88?.25+.75*v/.88:1-ease((v-.88)/.12),r=.150*(1+.055*top*lip+.02*(1-top)*sin(e*6.283))*thin(LAST-e);return r;};
      const A=(e,a)=>{const r=wide(e,a);return [r*1.30*sin(a),r*.76*cos(a)];},SEAM=[.20,.07,.035];
      // (Each plate lies over the next one behind it: its hind edge stands out, then it drops.)
      {const CAP=4,rows=LAST*8;net(rows+CAP,28,(u,v)=>{const j=u*(rows+CAP),a=v*2*PI,e=j<CAP?LAST:LAST*(1-(j-CAP)/rows),k=j<CAP?sqrt(max(0,1-(1-j/CAP)**2)):1,[x,y]=A(min(LAST-.001,e),a);return [x*k,y*k,j<CAP?-.06*(1-j/CAP):0,e];},(u,v,q)=>{const e=q[3],i=floor(e),a=v*2*PI,top=step(-.45,-.05,cos(a));return [mixc([.56,.37,.22],i%2?[.34,.13,.07]:[.47,.195,.08],top),[.75,0,0],NONE,[STUFF.shell,e-i,top,1]];},-1);}
      for(let i=1;i<LAST;i++)for(const s of [-1,1]){
        const k=thin(LAST-i),a=[s*.165*k,-.035,0],K=[s*(.165*k+.165),.075,.012],F=[s*(.165*k+.285),-.155,-.01],J=[a,[s*(.165*k+.05),.012,.004],K,[mix(K[0],F[0],.45),mix(K[1],F[1],.5)+.015,.004],F];
        const line=u=>{const t=u*4,n=min(3,floor(t)),f=t-n,p0=J[max(0,n-1)],p1=J[n],p2=J[n+1],p3=J[min(4,n+2)];return [0,1,2].map(c=>.5*(2*p1[c]+(p2[c]-p0[c])*f+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*f*f+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*f*f*f));};
        tube(12,6,line,u=>(.0235-.0155*u)*(1+.30*exp(-(((u-.5)/.055)**2))+.28*exp(-(((u-.25)/.05)**2))+.24*exp(-(((u-.75)/.045)**2)))*(u>.97?.2:1),i,u=>[mixc([.90,.44,.12],[.42,.13,.05],step(.55,1,u)),[.5,0,0,s*.17*u],NONE,[STUFF.shell,u,.5]]);
      }
      // Its head: a shield, eyes, feelers; a small round maw between two pincers.
      net(12,20,(u,v)=>{const f=u*PI,a=v*2*PI,z=-cos(f),r=sin(f)**.8;return [.168*r*sin(a)*(1-.12*z),.108*r*cos(a)*(cos(a)>0?1:.8)+.004,.155*z+.01-(z>0?.36*step(.74,.52,r):0),0];},(u,v)=>{const a=v*2*PI;return [mixc([.50,.30,.16],[.55,.20,.07],step(-.5,.1,cos(a))),[.8,0,0],NONE,[STUFF.shell,.5+.3*u,step(-.5,.1,cos(a))]];},-1);
      {const P=[[.128,.05],[.126,.13],[.114,.195],[.098,.226],[.080,.222],[.070,.190],[.058,.12],[.046,.03],[.030,-.06],[.004,-.12]];net(18,32,(u,v)=>{const t=u*(P.length-1),i=min(P.length-2,floor(t)),f=t-i,a=v*2*PI,r=mix(P[i][0],P[i+1][0],f)*(1+.05*cos(a*8)*step(.2,.4,u)*step(.75,.5,u));return [-r*sin(a),r*cos(a)*.74-.012,mix(P[i][1],P[i+1][1],f),0];},(u)=>{const in_=step(.28,.42,u);return [in_>.5?mixc(GUM,FLESH,step(.4,.7,u)):[.34,.12,.06],[.85,0,in_>.5?2+.95*step(.45,1,u):0],NONE,[in_>.5?STUFF.flesh:STUFF.shell,u,0]];},1);
        for(let j=0;j<9;j++){const a=(j+.5)/9*2*PI,x=-sin(a),y=cos(a)*.74;tooth([x*.083,y*.083-.012,.208],[-x*.040,-y*.040,.040],[-x*.012,-y*.012,-.012],.0088,NONE);}}
      for(const s of [-1,1]){
        const H=[s,0,.12,2],J=[[.105,-.005,.07],[.185,-.004,.155],[.262,0,.285],[.205,.004,.385],[.082,.008,.425]],line=u=>{const t=u*4,n=min(3,floor(t)),f=t-n,p0=J[max(0,n-1)],p1=J[n],p2=J[n+1],p3=J[min(4,n+2)];return [0,1,2].map(c=>(c?1:s)*.5*(2*p1[c]+(p2[c]-p0[c])*f+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*f*f+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*f*f*f));};
        tube(18,10,line,u=>(.047*(1-u)**.95+.0012)*(1+.20*exp(-(((u-.20)/.05)**2)))*(u<.05?.8:1),0,u=>[mixc([.30,.10,.05],[.055,.022,.016],step(.25,.75,u)),[1,0,0],H,[STUFF.shell,u,.9]]);
        for(let i=0;i<4;i++){const q=line(.50+.11*i);tooth([q[0]-s*.022*(1-i*.16),q[1],q[2]-.006],[-s*.034*(1-i*.15),0,.010],[0,0,0],.0105*(1-i*.12),H,0,[.16,.07,.045]);}
        // A feeler, many short joints; it sways.
        tube(26,5,u=>[s*(.10+.17*u+.05*sin(u*3)),.062+.27*sin(u*1.35)*(1-.25*u),.10+.40*u],u=>(.0125-.0095*u)*(1+.22*(.5+.5*cos(u*26*PI))),0,u=>[mixc([.62,.26,.09],[.86,.46,.15],u),[.4,0,0,s*.07*u],NONE,[STUFF.shell,u,.5]]);
        for(const [x,y,z,r] of [[.072,.088,.10,.0255],[.118,.066,.075,.021],[.098,.056,.118,.015]])net(10,14,(u,v)=>{const f=u*PI,a=v*2*PI;return [s*x+r*sin(f)*cos(a),y+r*sin(f)*sin(a),z+r*cos(f),0];},()=>[[1,.72,.20],[1,0,1],NONE,[STUFF.eye,0]],1,2);
      }
      for(let i=0;i<4;i++){const s=i%2?1:-1;drip([s*.05*(1+i*.2),-.075,.18],NONE,.05+.03*i);}
    }else{// E: an earthworm grown big: rings, and a round mouth full of teeth. Shut it is a blunt snout.
      const sad=e=>step(LAST*.74,LAST*.70,e)*step(LAST*.585,LAST*.625,e),wide=(e,a)=>(.205+.013*sad(e)+.004*sin(a*2+e))*thin(LAST-e)*(1+.15*step(1.4,0,e)),Z=wide(0,0);
      // (How narrow when shut: the neck and the mouth, rings from the mouth.)
      const shut=e=>{const T=[.5,.7,.88,1];if(e>=3)return 1;const i=floor(e);return mix(T[i],T[i+1],e-i);};
      skin(200,32,wide,(e,a,cap)=>{const s=sad(e);return [mixc(mixc([.60,.30,.26],[.70,.42,.35],step(.2,-.9,cos(a))),[.86,.50,.39],s),[1,.55,0],[shut(e),0,0,3],[0,s,cap?0:.0095*step(0,.9,e)*(1-.75*s)*thin(LAST-e),2.2]];});
      // From the neck over the lip into the throat: [how wide (times Z), z].
      const P=[[1,-.004],[1.05,.014],[1.10,.040],[1.095,.070],[1.02,.090],[.925,.084],[.845,.054],[.735,.016],[.625,-.026],[.53,-.072],[.44,-.125]],lip=k=>[mix(.36,.5,step(.6,.95,k)),mix(.02,.06,step(.5,.75,k)),0,3];
      net(30,72,(u,v)=>{const t=u*(P.length-1),i=min(P.length-2,floor(t)),f=ease(t-i)*.4+(t-i)*.6,a=v*2*PI,k=step(.05,.22,u)*step(.75,.5,u),b=a+.16*sin(a*3+1)+.1*sin(a*5),fold=1-abs(sin(b*6.5))**.45,r=Z*mix(P[i][0],P[i+1][0],f)*(1-.050*k*fold+.014*k*cos(a*5+1));return [r*sin(a),r*cos(a),mix(P[i][1],P[i+1][1],f)-.011*k*fold,0];},(u,v,q)=>{const in_=step(.10,.42,u),k=hypot(q[0],q[1])/Z;return [mixc([.80,.43,.36],mixc(GUM,FLESH,step(.5,.95,u)),in_),[1,.4*(1-in_),in_>.3?2+.30*step(.5,1,u):0],lip(k),[in_,u]];},-1);
      for(const [k,q,z,L,w] of [[15,.865,.052,.098,.0150],[12,.655,-.016,.082,.0130],[9,.475,-.10,.062,.0105]])for(let j=0;j<k;j++){const a=(j+.5*(k===12)+.16*(rnd()-.5))/k*2*PI,e=.85+.3*rnd(),x=sin(a),y=cos(a);tooth([x*Z*q,y*Z*q,z],[-x*L*.80*e,-y*L*.80*e,L*.58*e],[-x*L*.14,-y*L*.14,-L*.34],w*e,lip(q));}
      throat(Z*.45,.9,.50,[.38,.02,0,3],-.118);
      for(let i=0;i<6;i++){const a=PI+(i-2.5)*.42;drip([sin(a)*Z*.98,cos(a)*Z*.98,.075],lip(.98),[.07,.12,.05,.14,.08,.06][i]);}
      for(const [a,b,sag] of [[.5,2.3,.03],[2.9,4.4,.05],[4.7,6.3,.025],[1.3,3.5,.045]]){const A=[sin(a)*Z*.80,cos(a)*Z*.80],B=[sin(b)*Z*.80,cos(b)*Z*.80];net(8,4,(s,v)=>{const f=v*2*PI,r=.0012*(1+2*(2*s-1)**4);return [mix(A[0],B[0],s)+cos(f)*r,mix(A[1],B[1],s)+sin(f)*r,.055+sin(f+1)*r,0];},s=>[[.82,.80,.68],[1,0,0],lip(.8),[STUFF.slime,s,sag,0]],1,0);}
      for(let i=0;i<26;i++){const e=1.5+rnd()*15.3,a=rnd()*2*PI;grit(e,a,wide(e,a)*(1+.02*rnd())+.002,.006+.010*rnd()**2,[shut(e),0,0,3]);}
    }
    // Down from r wide at height z, L deep, the way its body bends; it has folds, and at its end it is black.
    function throat(r,k,L,H,z,three=0){const rows=20;net(rows,20,(u,v)=>{const a=v*2*PI,d=L*u-z,w=r*(1-.16*step(0,.10,u))*(1+.10*three*cos(3*a)*(1-u))*mix(1,.30,pow(u,.55))*(1+.075*sin(u*26+sin(a*2)*.9)*k+.04*sin(a*5+u*6))*(u>.99?.02:1);return [w*sin(a),w*cos(a),0,d/SEG];},u=>[mixc(FLESH,[.42,.08,.08],step(.1,.8,u)),[1,0,2+.30+.69*u],H,[STUFF.flesh,u]],-1);}
    // Slime that hangs from p, l long.
    function drip(p,H,l){net(7,5,(s,v)=>{const f=v*2*PI,r=.0023*(1-.55*s)+.0042*exp(-(((s-.90)/.07)**2))+.003*exp(-s*9);return [p[0]+cos(f)*r*(s>.99?.1:1),p[1],p[2]+sin(f)*r*(s>.99?.1:1),0];},s=>[[.82,.84,.72],[1,0,0],H,[STUFF.slime,s,l,1]],1,0);}
    return {n:pos.length/3,pos,nor,bone,tint,how,hinge,what,index,far};
  }
  // How the mouth moves a corner q (x: side, y: up, z: forward) with hinge h, o: how far it is open. (The shader does the same.)
  function gape(q,h,o){
    if(h[3]===3){const k=h[0]+(1-h[0])*o;return [q[0]*k,q[1]*k,q[2]+(1-o)*h[1]];}
    if(!h[3])return q.slice();
    const l=h[3]===1?LEAN.jaw:LEAN.claw,a=l[0]+(l[1]-l[0])*o,z=q[2]-h[2];return [q[0]+h[0]*z*sin(a),q[1]+h[1]*z*sin(a),h[2]+z*cos(a)];
  }

  // ---------- bent along its spine ----------
  // l: RINGS points [x,y,z] from the head to the tail; up: the head's back. Sets for each ring its middle P, its way T and its back Y.
  // The back is carried along from ring to ring, so nothing twists.
  function frames(l,up,P,T,Y){
    for(let i=0;i<RINGS;i++){
      let a=max(0,i-1),b=min(LAST,i+1),x=l[a][0]-l[b][0],y=l[a][1]-l[b][1],z=l[a][2]-l[b][2],d=hypot(x,y,z);
      while(d<1e-4&&b<LAST&&!i){b++;x=l[a][0]-l[b][0];y=l[a][1]-l[b][1];z=l[a][2]-l[b][2];d=hypot(x,y,z);}
      if(d>1e-4)T[i].set(x/d,y/d,z/d);else if(i)T[i].copy(T[i-1]);
    }
    for(let i=0;i<RINGS;i++){
      const p=l[i],q=l[min(LAST,i+1)],d=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
      if(i<LAST&&d>1e-4){const k=min(1,NECK/d);P[i].set(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k);}else P[i].set(p[0]-T[i].x*NECK,p[1]-T[i].y*NECK,p[2]-T[i].z*NECK);
      const u=i?Y[i-1]:up,t=T[i],k=u.dot(t);Y[i].copy(u).addScaledVector(t,-k);
      if(Y[i].lengthSq()<1e-6)Y[i].set(abs(t.y)<.9?0:1,abs(t.y)<.9?1:0,0).addScaledVector(t,-(abs(t.y)<.9?t.y:t.x));Y[i].normalize();
    }
  }
  // How it bends at each ring: to which side, how sharply (1/m): there its folds are pressed together, across from it drawn out.
  function bends(P,T,K){for(let i=0;i<RINGS;i++){const a=max(0,i-1),b=min(LAST,i+1),d=max(.08,P[a].distanceTo(P[b]));K[i].subVectors(T[a],T[b]).divideScalar(d);const l=K[i].length();if(l>5)K[i].multiplyScalar(5/l);}}
  // The head's back, from step to step: carried along with its way t; it turns to the sky as long as it does not fly straight up or
  // down. first: it just came out, along f: a head that points up has its back to where it came from.
  function back(up,t,f,dt,first=false){
    if(first){up.set(0,1,0).addScaledVector(t,-t.y);if(up.lengthSq()<.04)up.set(-f[0]*t.y,.001-f[1]*t.y,-f[2]*t.y);}
    up.addScaledVector(t,-up.dot(t));if(up.lengthSq()<1e-6)up.set(1,0,0).addScaledVector(t,-t.x);up.normalize();
    const w=max(0,1-abs(t.y)*1.15),k=min(1,dt*7*w);if(k>0){up.x-=t.x*t.y*k;up.y+=(1-t.y*t.y)*k;up.z-=t.z*t.y*k;up.normalize();}
    return up;
  }

  // ---------- the rock ----------
  // A piece of the trail of this age (s) of life: [its size, how far it stands out (m)]: up within RISE s, higher at first, then it
  // settles; in its last SINK s it goes back into the rock.
  const RISE=.2,SINK=7;
  function trail(age,life,out){
    const up=ease(clamp(age/RISE)),gone=ease(clamp((age-life+SINK)/SINK));
    out[0]=age<0||age>=life?0:up*(1+.44*exp(-max(0,age-RISE)*2.2))*(1-.7*gone);out[1]=-.1*(1-up)-.09*gone;return out;
  }
  // The bump over the head: how high the rock stands s metres ahead of it.
  const bump=s=>exp(-s*s/.034);
  // The swelling at k (0..1): it rises in three jolts: 0..1.
  const swell=k=>{k=clamp(k);const n=min(2,floor(k*3)),j=ease(clamp((k*3-n)*2.2)),l=[0,.5,.76,.96];return l[n]+(l[n+1]-l[n])*j+.04*k;};
  // The dome's slabs, once, on the plane (z: out of the rock): d: which way, s: size, c: colour.
  const DOME=.6,slabs=(()=>{const rnd=dice(5),l=[];for(const [k,e] of [[1,1.5],[6,.95],[11,.55],[15,.2]])for(let j=0;j<k;j++){const a=j/k*2*PI+e*3;l.push({d:new V(cos(a)*cos(e),sin(a)*cos(e),sin(e)),s:DOME*(k===1?.42:.28+.08*rnd()),c:EARTH[floor(rnd()*4)],w:rnd()});}return l;})();
  // A broken stone: a ball cut by planes: its flat top (z) is the old face of the rock, all else broke just now. pos, nor (the edges a little round), raw: 0 old .. 1 broken.
  function stone(rnd){
    const g=new THREE.IcosahedronGeometry(1,2),P=g.attributes.position,cuts=[[new V(0,0,1),.50,0]],pos=[],nor=[],raw=[];for(let i=0;i<8;i++){const a=(i<6?i/6:i/2+.2)*2*PI+(rnd()-.5)*.55,z=i>5?-.72:-.18+.50*rnd();cuts.push([new V(cos(a)*sqrt(1-z*z),sin(a)*sqrt(1-z*z),z),.56+.26*rnd(),1]);}
    for(let i=0;i<P.count;i++){const q=new V(P.getX(i),P.getY(i),P.getZ(i)),n=q.clone();let r=.25;for(const [d,h,w] of cuts){const k=q.dot(d)-h;if(k>0){q.addScaledVector(d,-k);n.lerp(d,min(1,k*9)).normalize();r=w?1:min(r,.0);}}pos.push(q.x,q.y,q.z);nor.push(n.x,n.y,n.z);raw.push(q.z>.47?0:r);}
    // (Each face nearly flat.)
    for(let i=0;i<pos.length;i+=9){const v=j=>new V(pos[i+j],pos[i+j+1],pos[i+j+2]),n=v(3).sub(v(0)).cross(v(6).sub(v(0)));if(n.lengthSq()<1e-12)continue;n.normalize();for(let j=0;j<9;j+=3){const m=new V(nor[i+j],nor[i+j+1],nor[i+j+2]).lerp(n,.72).normalize();nor[i+j]=m.x;nor[i+j+1]=m.y;nor[i+j+2]=m.z;}}
    return {pos,nor,raw};
  }
  // A piece of the trail, GAP long: x: the way it digs, y: to the side, z: out of the rock. Its plates were the rock's face: broken along the middle and heaved up, each leans on its outer edge (foot); crumbs lie in the crack between them.
  // Corners: p: from its foot, nor, foot: where it stands, kind: [0 plate 1 crumb 2 crack, its own number 0..1, 0 old face .. 1 broken, which side].
  const PIECE=(()=>{
    const rnd=dice(23),R=(a,b)=>a+(b-a)*rnd(),p=[],nor=[],foot=[],kind=[],index=[],put=(q,n,f,k)=>{p.push(...q);nor.push(...n);foot.push(...f);kind.push(...k);return p.length/3-1;};
    // l, w: half as long and as wide; h: how thick; its inner edge is at y 0 when it lies flat.
    const plate=(x,s,l,w,h,y0)=>{const id=rnd(),f=[x,s*(y0+2*w),-.014],n=5+(l>.08?1:0),c=[],K=i=>[0,id,i,s];
      for(let i=0;i<n;i++){const a=(i+R(-.28,.28))/n*2*PI,k=R(.84,1.12);c.push([cos(a)*l*k,-s*(w+sin(a)*w*k)]);}
      const top=c.map(([a,b],i)=>put([a*.90,b*.94-s*w*.06,h+R(-.004,.004)],new V(a/l*.10,(b+s*w)/w*.10,1).normalize().toArray(),f,K(.35))),m=put([R(-.2,.2)*l,-s*w,h+R(0,.006)],[0,0,1],f,K(0));
      const hi=c.map(([a,b])=>[a*.95,b*.97-s*w*.03,h*.84]),lo=c.map(([a,b])=>[a*R(.80,1.10),b*R(.88,1.06),-h*.6]);
      for(let i=0;i<n;i++){const j=(i+1)%n,d=new V((c[i][0]+c[j][0])/2/l,((c[i][1]+c[j][1])/2+s*w)/w,0).normalize(),e=[d.x*.70,d.y*.70,.71],v=[d.x*.96,d.y*.96,.1-.3*rnd()],a=put(hi[i],e,f,K(.6)),b=put(hi[j],e,f,K(.6)),u=put(hi[i],v,f,K(1)),o=put(hi[j],v,f,K(1)),x=put(lo[i],v,f,K(1)),y=put(lo[j],v,f,K(1));index.push(m,top[i],top[j],top[i],a,top[j],top[j],a,b,u,x,o,o,x,y);}};
    const crumb=(x,y,r)=>{const id=rnd(),f=[x,y,r*.35],s=[],q=[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1],[0,0,-1]];for(const [a,b,c] of q){const k=r*R(.7,1.25);s.push(put([(a+R(-.25,.25))*k,(b+R(-.25,.25))*k,(c+R(-.2,.2))*k*.85],[a,b,c],f,[1,id,.7,0]));}for(let i=0;i<4;i++){const j=(i+1)%4;index.push(s[i],s[j],s[4],s[j],s[i],s[5]);}};
    {const o=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>put([x*.085,y*.37,.004],[0,0,1],[0,0,0],[2,.5,1,0]));index.push(o[0],o[1],o[2],o[0],o[2],o[3]);}
    plate(-.01,1,.134,.098,.044,.010);plate(.03,-1,.126,.104,.040,.008);plate(.055,1,.060,.042,.030,-.014);plate(-.06,-1,.064,.040,.032,-.016);
    for(const [x,y,r] of [[-.04,.012,.024],[.03,-.02,.018],[.055,.03,.013],[-.015,-.045,.014],[.0,.19,.018],[-.05,-.23,.015]])crumb(x,y,r);
    return {p,nor,foot,kind,index};
  })();
  return {RINGS,LAST,SEG,NECK,THICK,LEAN,EARTH,DOME,RISE,SINK,STUFF,KINDS:['pale','legs','mouth'],clamp,ease,dice,stone,model,gape,frames,bends,back,trail,bump,swell,slabs,PIECE};
})();

// ---------- in the world ----------
// pack: wormPack's. view(camera, dt): each frame; reset(): with the pack's. All of it is in group; the first frame draws every
// mesh once, with nothing to be seen, so that no shader is made during play. If the pack or the level has a field F (metres to
// the rock), stones bounce on it and cracks follow it.
// The shapes of the bodies and the noise are made once for all levels' worms: wormArt.stock().
function wormArt(scene,look,pack){
  const L=wormLooks,V=THREE.Vector3,Q=THREE.Quaternion,{sin,cos,min,max,abs,exp,sqrt,random,PI}=Math,{RINGS,clamp,ease,EARTH}=L;
  const R=(a,b)=>a+(b-a)*random(),group=new THREE.Group(),f=v=>v.toFixed(4),pick=()=>EARTH[random()*4|0];
  const F=pack.F||(typeof world!=='undefined'&&world?world.F:null);
  // Worms drawn at once, their marks and stones: BUMP: stones over a head, HOLES: as many as the pack keeps, RIM: slabs round one.
  const W=3,BUMP=12,HOLES=8,RIM=18,BITS=180,DUST=160,GOBS=140,S=L.slabs.length,PIECES=pack.trail.length;
  const {geos,noise}=wormArt.stock();

  // ---------- what all of them are painted with ----------
  // wormN: the noise: a: how high, xyz: which way it falls; s: how large a lump is (m).
  const HEAD='precision highp sampler3D;'+look.common+look.lightsGLSL+`vec3 lit(vec3 p,vec3 N){return mix(vec3(.3,.29,.28),vec3(.62,.6,.58),N.y*.5+.5)+lamps(p,N)*1.15;}
    uniform sampler3D noiseMap;float wormL;vec4 wormN(vec3 p,float s){vec4 v=textureLod(noiseMap,p/(s*8.),max(0.,wormL-log2(s)));return vec4(v.xyz*2.-1.,v.a);}
    // What a wet thing throws back: the lamps, the sky, what stands round it (env: about as light as it is itself).
    vec3 wormGloss(vec3 p,vec3 N,vec3 E,float tight,vec3 env){vec3 R=reflect(-E,N),s=vec3(0.);for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float r=length(d);if(r<lampCol[i].w*1.2){float k=max(dot(R,d/r),0.);s+=lampCol[i].rgb*(1.-r/(lampCol[i].w*1.2))*(pow(k,tight)*1.3+pow(k,12.)*.22);}}
      float y=max(dot(R,normalize(vec3(-.3,.9,.2))),0.);s+=vec3(.5,.55,.6)*pow(y,10.)*.35;s+=vec3(.5,.55,.6)*pow(y,tight)*.55;return s+env*(.03+.42*pow(1.-max(0.,dot(N,E)),4.));}`;
  // wormRock(p, q, N): the colour of the rock it digs in, there: p: where, q: the place in its grain (a flying stone keeps its own), N: its way out. wormTone(p): the same without its grain.
  // The cave: as its rock is painted (cave-room.js: bare rock, and moss on what looks up). The great giant: his scanned rock (giant/rock.js). Elsewhere: brown stone.
  const his=!look.common&&typeof world!=='undefined'&&world&&world.world&&world.world.cubes?world.world.cubes.U:null,cave=!his&&!!look.common&&look.common.includes('vec4 tex(')&&look.U.colorMap,side1=`vec3 w=abs(N);w=w.x>max(w.y,w.z)?vec3(1.,0.,0.):w.y>w.z?vec3(0.,1.,0.):vec3(0.,0.,1.);`;// (Broken faces are flat: each is painted from the one side it looks to.)
  const ROCK=cave?`uniform sampler2D colorMap;vec2 wormU(vec3 q,vec3 w){return q.zy*w.x+q.xz*w.y+q.xy*w.z;}vec3 wormC(vec3 q,vec3 w){return texture2D(colorMap,wormU(q,w)).rgb;}vec4 wormT(vec3 q,vec3 w){return tex(wormU(q,w));}
      vec3 wormTone(vec3 p){return vec3(.62,.60,.50);}
      vec3 wormRock(vec3 p,vec3 q,vec3 N,float raw){${side1}float h=clamp(p.y,0.,32.);vec2 d=p.xz-vec2(1.5*sin(h*.155+.2)-.3,1.25*sin(h*.14+2.2)-1.01);float f=atan(d.x,-d.y)/6.2832;
        vec4 big=wormT(p*.05,w),mid=wormT(q*.19,w);float bed=p.y*1.5+big.r*5.+sin(f*12.566)*.7;vec3 a=mix(vec3(.5,.52,.47),vec3(.63,.57,.45),smoothstep(.3,.7,big.g));a*=.86+.2*fract(sin(dot(vec2(floor(bed),3.),vec2(127.1,311.7)))*43758.5453);
        a*=.42+1.2*dot(wormC(q*.4,w),vec3(.333));a*=.8+.4*dot(wormC(q*1.3+.3,w),vec3(.333));a*=.82+.3*mid.g;
        float up=max(N.y,0.),moss=raw>.4?0.:smoothstep(.52,.7,wormT(p*.1,w).r*.5+wormT(p*.31,w).a*.4+up*.34-(1.-up)*.1-.004*p.y)*(1.-smoothstep(0.,.4,raw));
        return mix(a*1.5*mix(vec3(1.),vec3(1.16,1.10,.98),raw),vec3(.23,.33,.11)*(.65+.7*wormT(p*1.7,w).r),moss*MOSS);}`.replace('MOSS',typeof world!=='undefined'&&world&&world.name==='worm'?'.88':'0.'/* (only the worm's own cave has some) */)
    :his?`uniform sampler2D colorMap;float wormC(vec3 q,vec3 w){return dot(texture2D(colorMap,q.zy*w.x+q.xz*w.y+q.xy*w.z).rgb,vec3(.4));}
      vec3 wormTone(vec3 p){return vec3(.62,.55,.46);}
      vec3 wormRock(vec3 p,vec3 q,vec3 N,float raw){${side1}vec4 a=wormN(p,3.5),c=wormN(q.zxy,.6);float l1=wormC(q*.1875,w),l2=wormC(q*.625,w);
        vec3 r=mix(vec3(.165,.140,.108),vec3(.250,.190,.122),clamp(.5+(a.a-.5)*1.6,0.,1.));r=mix(r,vec3(.335,.275,.195),smoothstep(.45,.75,c.a)*.4);r*=1.30*(.34+1.50*l1)*(.62+.76*l2)*(.72+.56*c.a);r=mix(r,r*vec3(1.16,1.02,.84),smoothstep(.45,.7,a.a));r*=mix(vec3(1.),vec3(.53,.45,.38),raw);return pow(r*HISLIFT*vec3(1.05,1.,.86),vec3(.4545));}`.replace('HISLIFT','1.8')
    :`vec3 wormTone(vec3 p){return vec3(.44,.38,.29);}vec3 wormRock(vec3 p,vec3 q,vec3 N,float raw){vec4 a=wormN(p,2.),c=wormN(q.zxy,.25),d=wormN(q,.05);return mix(vec3(.34,.29,.21),vec3(.48,.42,.33),a.a)*(.7+.35*c.a+.35*d.a)*(1.+.2*raw);}`;
  // On his pale rock the trail shows by what is dark: the broken insides, a wide crack, little light from beside; in the dim cave by what is pale: powder.
  const SHOW=his?{crack:'1.9',pale:'0.',back:'vec3(.13,.11,.09)*1.2'}:{crack:'1.',pale:'.5',back:'vec3(.15,.13,.10)'};
  const own={noiseMap:{value:noise},...(his?{colorMap:his.colorMap}:{})},uni=more=>({...look.U,...own,...more});
  // (wormL: how far off it is that is being painted, for the noise: from afar its coarser copies.)
  const paint=(vary,main)=>HEAD+ROCK+'varying vec3 p;'+vary+main.replace('void main(){','void main(){wormL=log2(length(cameraPosition-p)*.006);');

  // The first n of a buffer go to the graphics card.
  const fresh=(b,n)=>{b.clearUpdateRanges();b.addUpdateRange(0,n*b.itemSize);b.needsUpdate=true;};

  // ----- the bodies: one mesh for each worm that is out; bent in the shader -----
  const {jaw,claw}=L.LEAN,lean=(h,a)=>`${h}(${f(a[0])},${f(a[1])},open)`,SEG=f(L.SEG),NR=`${L.LAST}.`;
  // Its folds: x: how many folds from the neck, d: from its middle to there. They wander, and some run into each other.
  const FOLD=`float wormFold(float x,vec2 d){return x+.20*sin(d.x*2.3+x*.55)+.16*sin(d.y*2.9-x*.83+d.x*1.3)+.07*sin(d.x*6.1+d.y*4.3+x*1.9);}`;
  const vertexShader=FOLD+`uniform vec3 P[${RINGS}],T[${RINGS}],Y[${RINGS}],K[${RINGS}];uniform float open,clock,thick;attribute float bone;attribute vec3 nor,tint;attribute vec4 how,hinge,what;varying vec3 p,q,n,tt,yy,c,h;varying vec4 w;varying vec2 s;
      void main(){
        float b=clamp(bone,0.,${NR});int i=int(min(floor(b),${NR}-1.));float k=b-float(i),k2=k*k,k3=k2*k;
        // Between two rings: a curve through both.
        vec3 A=P[i],B=P[i+1];float d=distance(A,B);vec3 C=A*(2.*k3-3.*k2+1.)-T[i]*d*(k3-2.*k2+k)+B*(3.*k2-2.*k3)-T[i+1]*d*(k3-k2),t=normalize(mix(T[i],T[i+1],k)+vec3(1e-6)),y=mix(Y[i],Y[i+1],k);y=normalize(y-t*dot(y,t)+vec3(0.,1e-7,0.));vec3 x=cross(t,y);
        vec3 l=position,N=nor;c=tint;h=how.xyz;w=what;q=vec3(l.xy,l.z-bone*${SEG});
        if(hinge.w>2.5){float m=mix(hinge.x,1.,open);l.xy*=m;N.xy/=m;l.z+=(1.-open)*hinge.y;}
        else if(hinge.w>.5){float a=hinge.w<1.5?${lean('mix',jaw)}:${lean('mix',claw)},z=l.z-hinge.z;l.xy+=hinge.xy*z*sin(a);l.z=hinge.z+z*cos(a);N.z=(N.z-dot(N.xy,hinge.xy)*sin(a))/cos(a);}
        l.z+=how.w*sin(floor(bone+.5)*1.1-clock*19.);
        // Where it bends its folds are pressed together and stand out, across from there it is smooth and drawn tight.
        s=vec2(bone,0.);vec2 e=normalize(l.xy+vec2(1e-6,0.));
        if(what.x<1.5){s.y=clamp(dot(mix(K[i],K[i+1],k),x*e.x+y*e.y)*length(l.xy),-.75,1.);float u=fract(wormFold(bone*what.w,e))*2.-1.;u*=u;l.xy+=e*((what.z*(1.+1.5*s.y)*(1.-u*u)-what.z)/max(1.,thick*thick)+.012*max(0.,s.y)*step(.001,what.z));}
        l*=thick;l.xy*=1.+.05*sin(bone*.8+clock*9.);
        p=C+x*l.x+y*l.y+t*l.z;
        if(what.x>5.5)p.y-=what.z*(what.w>.5?what.y*(.25+.75*open)*(1.+.12*sin(clock*5.+position.x*40.)):4.*what.y*(1.-what.y)*(.25+.75*open));
        n=normalize(x*N.x+y*N.y+t*N.z);tt=t;yy=y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const fragmentShader=paint(`varying vec3 q,n,tt,yy,c,h;varying vec4 w;varying vec2 s;uniform float open,red;uniform vec3 from;`,FOLD+`
      void main(){
        vec3 E=normalize(cameraPosition-p),N=normalize(n),T=normalize(tt),Y=normalize(yy),X=cross(T,Y),e=vec3(dot(E,X),dot(E,Y),dot(E,T)),a=c,glow=vec3(0.);
        float m=w.x,ao=1.,wet=h.x,soft=0.,dirt=0.,tight=70.,thru=0.;
        vec4 g1=wormN(q,.10),g2=wormN(q.zxy+3.,.034),g3=wormN(q.yzx+7.,.011);
        #define TO(v) (X*(v).x+Y*(v).y+T*(v).z)
        vec3 mud=wormTone(from)*(.42+.34*g1.a);
        if(m<1.01){
          // ---------- skin (m 0), and the flesh of its mouth (1) ----------
          float flesh=smoothstep(.2,.8,m),bare=1.-flesh;vec2 d=normalize(q.xy+vec2(1e-5,0.));
          float x0=wormFold(s.x*w.w,d),x=fract(x0)*2.-1.,x3=x*x*x,id=fract(sin(floor(x0)*78.233)*43758.5),has=step(.0005,w.z)*bare,deepness=.45+.75*fract(id*7.3),line=smoothstep(.70,1.,abs(x))*has*deepness,press=max(0.,s.y),pull=max(0.,-s.y);
          float fine=sin(6.2832*(x0*5.+g1.a*2.2)),off=length(cameraPosition-p),fine1=1.-smoothstep(1.2,3.5,off),fine2=1.-smoothstep(5.,8.,off);
          N=normalize(N-T*(8.*x3*w.z*w.w/${SEG}*(1.+1.5*s.y)*.85+fine*.15*(.35+.65*g2.a)*has*(1.-.7*pull))-TO(g2.xyz)*(.10+.16*flesh)-TO(g3.xyz)*(.09+.05*flesh));
          ao=1.-line*(.34+.34*press)-.10*press*has;
          // Light goes a little way in: what one sees of its veins lies deeper than its skin.
          // (Each only where it is seen: skin, flesh, near by.)
          float deep=max(0.,h.z-2.);vec3 s0=a,f0=a;
          if(bare>.001){s0=a*(.80+.34*g1.a)*(.90+.18*id);if(fine2>0.){vec3 in_=q-e*(.016/max(.35,dot(E,normalize(n))));vec4 n0=wormN(in_,.15),n1=wormN(in_.zxy+5.,.05);/* (which way it falls is a second noise, for nothing) */float v1=n1.a,vein=(1.-smoothstep(.012,.050,abs(n0.a-.5+.30*(v1-.5))))*smoothstep(-.14,.10,n0.y),hair=(1.-smoothstep(.006,.04,abs(n1.x)))*.5*fine2;s0=mix(s0,s0*vec3(1.02,.74,.66),smoothstep(.50,.72,v1)*.55);s0=mix(s0,vec3(.34,.27,.42)*(.7+.6*a.g),vein*(.62+.3*pull)*h.y);s0=mix(s0,vec3(.62,.20,.19),hair*.38*h.y);}
          s0*=mix(vec3(1.),vec3(.74,.42,.36),min(1.,line*(.62+.35*press)));s0*=1.+.10*(1.-x*x)*has;s0=mix(s0,s0*vec3(1.08,1.02,1.),pull);}
          // Flesh: folds that run down to the throat, wet, full of blood.
          if(flesh>.001){const vec3 ST=vec3(1.,1.,.30);float v1=wormN(q.zxy+5.,.05).a;vec4 w1=wormN(q*ST,.045),w2=wormN(q.yxz*ST+2.,.017);float crease=smoothstep(.52,.36,w1.a);f0=a*(.66+.20*g1.a+.22*w2.a)*mix(vec3(1.),vec3(.62,.44,.48),crease*.7);f0=mix(f0,vec3(.26,.03,.07),(1.-smoothstep(.008,.045,abs(v1-.5)))*.38);N=normalize(N-TO(w1.xyz*ST)*.42*flesh-TO(w2.yxz*ST)*.20*flesh-TO(g1.xyz)*.10*flesh);ao*=mix(1.,1.-.45*crease,flesh);f0*=mix(vec3(1.),vec3(.60,.36,.38),smoothstep(0.,.34,deep));if(fine1>0.){float b=smoothstep(.50,.66,g3.a)*fine1;f0=mix(f0,f0*1.25+.012,b*.5);N=normalize(N-TO(g3.xyz)*.16*flesh*fine1);}}
          a=mix(s0,f0,flesh);soft=.55;thru=.25+.05*flesh;
          // Earth sticks to it, in its folds and below.
          dirt=bare*smoothstep(.50,.64,g1.a*.34+g2.a*.20+wormN(q+4.,.33).a*.36+line*.10+.09*max(0.,-d.y)-.015)*.80;dirt=max(dirt,bare*smoothstep(.61,.72,g3.a*.6+g1.a*.4)*.75);
          a=mix(a,mud*(.70+.85*g3.a),dirt);N=normalize(N-TO(g3.xyz)*.35*dirt);wet*=1.-.80*dirt;soft*=1.-dirt;thru*=1.-dirt;wet*=.75+.5*smoothstep(.35,.65,g1.a);
          // Down its throat it gets dark, no lamp shines in there: at its end it is black. The more it is shut, the darker.
          float in_d=1.-smoothstep(.32,1.,deep);ao*=mix(1.,in_d*in_d,step(.001,deep));ao*=mix(1.,.45+.55*open,flesh);wet*=mix(1.,.15+.85*in_d,step(.001,deep));thru*=in_d;
        }else if(m<2.5){
          // ---------- teeth: yellow at the root, clear at the tip ----------
          float u=w.y;a=mix(a*vec3(.60,.43,.25),a,smoothstep(.02,.50,u+.25*(g2.a-.5)));a*=.84+.28*g1.a;a=mix(a,a*vec3(.55,.38,.24),(1.-smoothstep(.02,.09,abs(g2.a-.5)))*.35*(1.-u));a=mix(vec3(.45,.10,.08),a,smoothstep(-.05,.16,u));N=normalize(N-TO(g3.xyz)*.06);soft=.35;tight=110.;ao=.55+.45*smoothstep(0.,.3,u);
        }else if(m<3.5){
          // ---------- horn: smooth and hard, scratched, earth in its joints ----------
          float top=w.z,v=w.w>.5?fract(s.x):w.y;a*=.74+.50*g1.a;a=mix(a,a*vec3(1.55,1.35,1.1),smoothstep(.56,.70,g2.a)*.35);vec4 gs=wormN(vec3(q.x*.6,q.y*.6,q.z*3.),.03);float cut=(1.-smoothstep(.01,.045,abs(gs.a-.5)))*.5;a=mix(a,a*1.7+.03,cut*.35);N=normalize(N-TO(g2.xyz)*.07-TO(g3.xyz)*.06-TO(gs.xyz)*.05);
          if(w.w>.5){float j=smoothstep(.16,.02,v)+smoothstep(.90,1.,v)*.4;ao=1.-.60*j*top;dirt=clamp(j*.8+smoothstep(.56,.68,g1.a*.6+g3.a*.4)*.7,0.,1.)*.85;a=mix(a,a*vec3(1.5,1.3,1.05),smoothstep(.62,.84,v)*smoothstep(1.,.90,v)*top*.5);}
          else dirt=smoothstep(.60,.72,g1.a*.6+g3.a*.4)*.6;
          a=mix(a,mud*(.5+.7*g3.a),dirt*.8);wet*=1.-.75*dirt;soft=.12;tight=45.;
        }else if(m<4.5){a=wormRock(from+q,from+q,vec3(.577),.5)*(.60+.5*g2.a)*(.8+.5*w.y);N=normalize(N-TO(g2.xyz)*.3-TO(g3.xyz)*.35);}
        else if(m<5.5){float u=max(0.,dot(N,E));glow=c*(.38+.62*pow(u,2.))*(1.-.86*smoothstep(.80,.93,u));a=c*.3;tight=160.;wet=1.6;}
        else{
          // ---------- slime: clear: what one sees of it is its edge and its shine ----------
          float u=max(0.,dot(N,E));a=mix(c*.58,c*vec3(.42,.24,.21),u*.8);wet=1.7;soft=.8;tight=90.;}
        if(dot(N,E)<.02)N=normalize(N+E*(.04-dot(N,E)));
        // Dying: it fills with blood, and is drawn tight.
        a=mix(a,vec3(.86,.16,.11)*(.50+.95*dot(a,vec3(.333))),red*step(m,1.5)*(1.-.5*dirt));wet+=red*.3;
        vec3 l=lit(p,N);if(soft>0.){vec3 s=lit(p,normalize(N*.45+E*.55));l=mix(l,s*vec3(1.08,.90,.84),soft*.55)+s*vec3(.30,.06,.045)*thru;}
        gl_FragColor=vec4(haze(a*1.3*(1.-exp(-l))*ao+glow+wormGloss(p,N,E,tight,l)*wet*ao,p),1.);}`);
  const vecs=()=>Array.from({length:RINGS},()=>new V(0,-500,0)),FAR=7;
  const slots=Array.from({length:W},(_,i)=>{
    const own={P:{value:vecs()},T:{value:vecs()},Y:{value:vecs()},K:{value:vecs().map(v=>v.set(0,0,0))},open:{value:0},clock:{value:0},thick:{value:1},red:{value:0},from:{value:new V()}};
    const mesh=new THREE.Mesh(geos[L.KINDS[i%3]],new THREE.ShaderMaterial({uniforms:uni(own),side:THREE.BackSide/* only its outside: side, back, way are a left hand's: turned round */,vertexShader,fragmentShader}));mesh.frustumCulled=false;group.add(mesh);
    const s={id:null,here:false,st:'',out:false,mesh,own,l:Array.from({length:RINGS},()=>[0,0,0]),up:new V(0,1,0),open:0,clock:0,owe:0,puff:0,drip:0,kind:L.KINDS[i%3],
      // The bump: how big now, its stones. The dome: how high, where.
      big:0,first:true,stones:Array.from({length:BUMP},()=>({p:new V(),n:new V(),q:new Q(),s:0,c:pick(),w:random()})),dome:0,p:new V(),n:new V(0,0,1),dq:new Q(),k:0};
    // (From further off than FAR fewer corners.)
    mesh.onBeforeRender=()=>{const g=mesh.geometry,a=g.near,b=g.index.count-a;if(sees&&own.P.value[0].distanceTo(eye)>FAR)g.setDrawRange(a,b);else g.setDrawRange(0,a);};
    return s;
  });

  // ----- broken rock: its plates, slabs and crumbs are painted as the rock there; where it broke it is fresh -----
  // h: [0 old face .. 1 broken, how dark it lies there, -].
  const STONE=paint('varying vec3 q,n,c;varying vec2 h;',`
      void main(){
        vec3 N=normalize(n),E=normalize(cameraPosition-p),g=N;vec4 a=wormN(q,.045),b=wormN(q.zxy+3.,.014);N=normalize(N-(a.xyz*(.14+.30*h.x)+b.xyz*(.12+.22*h.x)));if(dot(N,E)<.02)N=normalize(N+E*(.04-dot(N,E)));
        gl_FragColor=vec4(haze(wormRock(p,q,g,h.x)*c*(1.-.22*h.x*smoothstep(.55,.35,a.a))*h.y*(lit(p,N)+${SHOW.back}),p),1.);}`);// (What the rock beside it throws back lights its dark side.)
  // ----- the trail: a mesh of one piece's plates and crumbs for each piece -----
  const tg=new THREE.InstancedBufferGeometry(),tPlace=new Float32Array(PIECES*4),tOut=new Float32Array(PIECES*3),tWay=new Float32Array(PIECES*3),tGrow=new Float32Array(PIECES*2),born=new Float64Array(PIECES).fill(-1),off=new Float32Array(PIECES),spin=new Float32Array(PIECES);
  {const g=L.PIECE;for(const [k,a,n] of [['position',g.p,3],['nor',g.nor,3],['foot',g.foot,3],['kind',g.kind,4]])tg.setAttribute(k,new THREE.Float32BufferAttribute(a,n));tg.setIndex(g.index);}
  const tA=[['place',tPlace,4],['out_',tOut,3],['way',tWay,3],['grow',tGrow,2]].map(([k,a,n])=>{const b=new THREE.InstancedBufferAttribute(a,n).setUsage(THREE.DynamicDrawUsage);tg.setAttribute(k,b);return b;});tg.instanceCount=1;
  const trail=new THREE.Mesh(tg,new THREE.ShaderMaterial({uniforms:uni(),side:THREE.DoubleSide,
    vertexShader:`attribute vec3 nor,foot,out_,way;attribute vec4 place,kind;attribute vec2 grow;varying vec3 p,q,n,c;varying vec2 h;varying vec3 k;
      float r1(float x){return fract(sin(x*91.7)*4375.5);}
      void main(){
        // Each piece is turned its own way a little, now and then the other way round; each of its plates leans and lies differently, some are not there.
        float e=place.w,m=e<.5?-1.:1.,r=r1(kind.y+e*3.1),r2=r1(kind.y*3.+e*7.7),g=min(1.,grow.x),far=length((viewMatrix*vec4(place.xyz,1.)).xyz);vec3 z=out_,x=normalize(way),y=cross(z,x),l=position,N=nor,f=foot;
        c=vec3(.86+.28*r)*mix(vec3(1.),vec3(1.05,1.,.94),r2);h=vec2(kind.z,1.);k=vec3(0.);
        if(kind.x<.5){
          float a=(.34+.60*r)*grow.x,s=kind.w,u=cos(a),v=sin(a)*s;l*=.80+.42*r2;h.y=mix(1.,.62,kind.z*step(l.z,0.));l=vec3(l.x,l.y*u+l.z*v,l.z*u-l.y*v);N=vec3(N.x,N.y*u+N.z*v,N.z*u-N.y*v);float w=(r-.5)*.9,cw=cos(w),sw=sin(w);l.xy=mat2(cw,sw,-sw,cw)*l.xy;N.xy=mat2(cw,sw,-sw,cw)*N.xy;f.y*=.92+.20*r2;l*=step(.10,r1(kind.y*5.+e*13.))*smoothstep(0.,.35,g);}
        else if(kind.x<1.5){l*=(.6+.9*r)*g*step(far,11.);f.xy+=vec2(r-.5,r2-.5)*.05;h.y=.80;}
        else{l.y*=.85+.3*grow.x;k=vec3(l.xy,g);}
        l=(l+vec3(f.xy,f.z))*mix(1.,grow.x,.35*step(kind.x,1.5));l.y*=m;N.y*=m;
        p=place.xyz+x*l.x+y*l.y+z*(l.z+grow.y);n=x*N.x+y*N.y+z*N.z;q=p-z*grow.y;
        vec4 o=viewMatrix*vec4(p,1.);if(kind.x>1.5){o.xyz*=1.-.03/max(.1,length(o.xyz));h.y=1.;}gl_Position=projectionMatrix*o;}`,
    fragmentShader:STONE.replace('varying vec2 h;','varying vec2 h;varying vec3 k;').replace('vec3 N=normalize(n)',()=>`if(k.z>0.){
          // The crack: where the rock has burst open along its way; finer ones run off to both sides.
          vec4 n1=wormN(p,.10),n2=wormN(p.zxy,.025);float y=k.y+(n1.a-.5)*.085+(n2.a-.5)*.030,w=(.035+.05*n1.x)*k.z*${SHOW.crack},a=abs(wormN(p.yzx+2.,.085).a-.5),s=(1.-smoothstep(.10,.27,abs(k.y)))*k.z;if(abs(y)>w&&a>.022*s){
            // Rock ground to powder and crumbs lies on both sides of it, less and less outwards.
            float d=(1.-smoothstep(.07,.36,abs(k.y)+(n2.a-.5)*.18))*k.z;if(d<.03)discard;vec4 u2=wormN(p.zxy+4.,.0085);if(n2.a*.34+u2.a*.46+.10+u2.x*.30>.29+.36*d)discard;
            vec3 N=normalize(n);vec3 O=N;N=normalize(N-n2.xyz*.20-u2.xyz*.75);gl_FragColor=vec4(haze(mix(wormRock(p,q,O,1.),wormTone(p),${SHOW.pale})*(.62+.55*u2.a)*lit(p,N),p),1.);return;}
          float in_=smoothstep(w,w*.45,abs(y));gl_FragColor=vec4(haze(wormTone(p)*lit(p,normalize(n))*mix(.34,.07,in_),p),1.);return;}
        vec3 N=normalize(n)`)}));
  trail.frustumCulled=false;group.add(trail);
  // Those there now, one after the other. (A piece's place never changes: what it was laid with is still in the pack's.)
  const g2=[0,0];let laid=0;
  function trails(dt){
    const l=pack.trail,now=pack.time,life=wormRules.TRAIL;let n=0;
    for(let i=0;i<PIECES;i++){
      const q=l[i];if(q.on&&q.born!==born[i]){born[i]=q.born;off[i]=0;spin[i]=random();}
      if(born[i]<0)continue;if(!q.on&&(off[i]+=dt*3)>=1){born[i]=-1;continue;}
      L.trail(now-born[i],life,g2);const k=g2[0]*q.s*(1-off[i]);if(k<=0)continue;
      const {p,n:m,f:d}=q;tPlace[n*4]=p[0];tPlace[n*4+1]=p[1];tPlace[n*4+2]=p[2];tPlace[n*4+3]=spin[i];tOut[n*3]=m[0];tOut[n*3+1]=m[1];tOut[n*3+2]=m[2];tWay[n*3]=d[0];tWay[n*3+1]=d[1];tWay[n*3+2]=d[2];tGrow[n*2]=k;tGrow[n*2+1]=g2[1]*.6-.06*off[i];n++;
    }
    laid=tg.instanceCount=n;trail.visible=n>0;if(n)for(const b of tA)fresh(b,n);
  }

  // ----- every other stone: over the heads, of the domes, round the holes, flying -----
  const CAP=W*(BUMP+S)+HOLES*RIM+BITS,sg=new THREE.BufferGeometry(),sTint=new THREE.InstancedBufferAttribute(new Float32Array(CAP*3),3).setUsage(THREE.DynamicDrawUsage);
  {const g=L.stone(L.dice(9));sg.setAttribute('position',new THREE.Float32BufferAttribute(g.pos,3));sg.setAttribute('nor',new THREE.Float32BufferAttribute(g.nor,3));sg.setAttribute('raw',new THREE.Float32BufferAttribute(g.raw,1));}sg.setAttribute('tint',sTint);
  const stones=new THREE.InstancedMesh(sg,new THREE.ShaderMaterial({uniforms:uni(),
    vertexShader:'attribute vec3 tint,nor;attribute float raw;varying vec3 p,q,n,c;varying vec2 h;void main(){mat3 m=mat3(instanceMatrix);vec3 s=vec3(length(m[0]),length(m[1]),length(m[2]))+1e-6;vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;c=tint;h=vec2(raw,1.-.35*raw*step(position.z,-.1));q=m*position+tint*7.;n=m*(nor/(s*s));gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:STONE}),CAP);
  stones.instanceMatrix.setUsage(THREE.DynamicDrawUsage);stones.frustumCulled=false;group.add(stones);
  const sm=stones.instanceMatrix.array,st=sTint.array,M=new THREE.Matrix4(),sc=new V(),at=new V(),q1=new Q(),q2=new Q(),ax=new V(),OUT=new V(0,0,1),SKY=new V(0,1,0);let ns=0;
  function put(p,q,x,y,z,c,k=1){if(ns>=CAP)return;M.compose(p,q,sc.set(x,y,z)).toArray(sm,ns*16);st[ns*3]=c[0]*k;st[ns*3+1]=c[1]*k;st[ns*3+2]=c[2]*k;ns++;}
  // Flying ones: they bounce on the rock (or on the plane they came out of), lie and shrink away.
  const bits=Array.from({length:BITS},()=>({t:9,life:0,p:new V(),v:new V(),q:new Q(),w:new V(),x:0,y:0,z:0,c:EARTH[0],n:new V(),o:0,rest:false}));let nb=0;
  function bit(p,v,n,s,life,c=pick()){
    const b=bits[nb++%BITS];b.p.copy(p);b.v.copy(v);b.n.copy(n);b.o=p.dot(n)-.12;b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(20);b.q.set(random()-.5,random()-.5,random()-.5,random()-.5).normalize();
    b.x=s*R(.8,1.35);b.y=s*R(.7,1.05);b.z=s*R(.42,.75);b.t=0;b.life=life;b.c=c;b.rest=false;return b;
  }
  // Where you see from; none: from straight before the rock.
  const eye=new V(),sight=new V(),away=new V(),wide=new V();let sees=false;
  // How the stone at `at` leaves the hole at p, n (in vel): away from the line from your eye to the hole, to the sides and down, never
  // at you, and out of the way (CLEAR m) by the time the mouth opens. s: its own speed on top.
  const CLEAR=.62;
  function aside(p,n,s){
    if(sees)sight.copy(eye).sub(p).normalize();else sight.copy(n);
    away.copy(at).sub(p);away.addScaledVector(sight,-away.dot(sight));const far=away.length();if(far<.04)away.set(random()-.5,random()-.5,random()-.5).cross(sight);away.normalize();
    // Not up: it would come down before the mouth.
    if(away.y>0){wide.set(-sight.z,0,sight.x);if(wide.lengthSq()>1e-3){wide.normalize();away.addScaledVector(wide,(away.dot(wide)<0?-1:1)*away.y);}away.y*=.2;}
    const k=away.dot(n);if(k<0)away.addScaledVector(n,-k);if(away.lengthSq()<1e-4)away.copy(wide);
    return vel.copy(away.normalize()).multiplyScalar(s+max(0,CLEAR-far)/.11).addScaledVector(sight,-R(0,.5));
  }
  // Smaller pieces the nearer to you they break out.
  const near=p=>sees?min(1,max(.45,eye.distanceTo(p)/2.8)):1;
  function fly(dt){
    for(const b of bits){
      if(b.t>=b.life)continue;b.t+=dt;
      if(!b.rest){
        b.v.y-=15*dt;b.p.addScaledVector(b.v,dt);const l=b.w.length(),r=b.y*.6;if(l>.01)b.q.premultiply(q1.setFromAxisAngle(ax.copy(b.w).divideScalar(l),l*dt));
        const {x,y,z}=b.p,d=F?F(x,y,z):b.p.dot(b.n)-b.o;
        if(d<r){
          const e=.08;if(F){ax.set(F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e));if(ax.lengthSq()<1e-9)ax.copy(b.n);ax.normalize();}else ax.copy(b.n);
          b.p.addScaledVector(ax,min(.3,r-d));const k=b.v.dot(ax);if(k<0){b.v.addScaledVector(ax,-1.3*k).multiplyScalar(.6);b.w.multiplyScalar(.5);}if(ax.y>.6&&b.v.lengthSq()<.4){b.rest=true;for(const o of holes)if(o.fade>0&&b.p.distanceTo(o.at)<HOLE*1.05)b.life=min(b.life,b.t+.3);}// (Over a hole it does not lie: it falls in.)
        }
      }
      // (One that comes near your eye all the same is gone before it fills your sight.)
      const k=min(1,(b.life-b.t)/.35,sees?(b.p.distanceTo(eye)-.5)/.8:1);if(k>0)put(b.p,b.q,b.x*k,b.y*k,b.z*k,b.c);
    }
  }

  // ----- cracks and holes on the rock: a net laid on it for each -----
  // looks: [cracks 0..1, hole 0..1 (below 0: a dome), how much of it is still there, its own number].
  const NETS=HOLES+W,CIRCLES=[0,.1,.2,.3,.4,.52,.7,.92,1.2],N=16,NV=CIRCLES.length*N,HOLE=.34,mg=new THREE.BufferGeometry(),mp=new Float32Array(NETS*NV*3),marksAt=[],mi=[],looks=Array.from({length:NETS},()=>new THREE.Vector4());
  for(let s=0;s<NETS;s++)CIRCLES.forEach((r,j)=>{for(let i=0;i<N;i++){const a=i/N*2*PI,c=s*NV+j*N+i,d=s*NV+j*N+(i+1)%N;marksAt.push(cos(a)*r,sin(a)*r,s);if(j<CIRCLES.length-1)mi.push(c,d,c+N,d,d+N,c+N);}});
  const mPos=new THREE.BufferAttribute(mp,3).setUsage(THREE.DynamicDrawUsage);mg.setAttribute('position',mPos);mg.setAttribute('at',new THREE.Float32BufferAttribute(marksAt,3));mg.setIndex(mi);
  const marks=new THREE.Mesh(mg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:uni({looks:{value:looks}}),
    vertexShader:`attribute vec3 at;uniform vec4 looks[${NETS}];varying vec3 p;varying vec2 q;varying vec4 k;
      void main(){k=looks[int(at.z+.5)];q=at.xy;p=position;vec4 e=viewMatrix*vec4(position,1.);e.xyz*=1.-.045/max(.1,length(e.xyz));gl_Position=k.z>0.?projectionMatrix*e:vec4(0.,0.,9.,1.);}`,
    fragmentShader:paint('varying vec2 q;varying vec4 k;',`
      float h(float n){return fract(sin(n*91.3+k.w*7.7)*4375.5);}
      void main(){
        vec4 g=wormN(p,.07),g2=wormN(p.zxy,.022);float r=length(q)+(g2.a-.5)*.03,a=atan(q.y,q.x),c=0.,wide=.006+.45*fwidth(r),o=${f(HOLE)}*(1.+.11*sin(a*3.+k.w*3.)+.08*sin(a*5.-k.w)+.45*(g.a-.5)+.25*(g2.a-.5))*(.3+.7*max(0.,k.y));
        // Cracks that run out from it, thinner and thinner, some of them forked.
        if(r<k.x)for(int i=0;i<9;i++){float n=float(i);if(cos(a-n*.698-.2)<.2)continue;float m=r*7.+h(n+4.)*3.,j=floor(m),w=(n+.6*h(n))*.698+(mix(h(j+n*7.),h(j+1.+n*7.),m-j)-.5)*.62+(g.a-.5)*.30,l=(.50+.5*h(n+9.))*k.x,d=a-w,t=1.-r/l;
          if(r<l&&cos(d)>0.){c=max(c,(1.-smoothstep(.45,1.,r*abs(sin(d))/(wide+.019*t)))*smoothstep(0.,.25,t));float e=d-(r-l*.45)*(h(n+2.)>.5?1.3:-1.3);if(r>l*.45)c=max(c,(1.-smoothstep(.45,1.,r*abs(sin(e))/(wide+.010*t)))*smoothstep(0.,.25,t));}}
        // (Under a dome it is dark: that is seen between its slabs.)
        float in_=k.y>0.?1.-smoothstep(o-.02,o,r):-k.y*(1.-smoothstep(.34,.46,r));
        // Inside: the broken edge goes down steeply, wet and darker and darker, then the dark.
        float deep=k.y>0.?clamp((o-r)/.13,0.,1.):1.;vec3 e=deep<1.?wormRock(p,p*vec3(1.,1.,1.)+q.x*.5,vec3(.577),1.)*lit(p,vec3(0.,1.,0.))*.60*(1.-deep)*(1.-deep)*(.6+.8*g2.a):vec3(0.);
        float b=max(in_,c*.80)*k.z;if(b<.03)discard;gl_FragColor=vec4(haze(mix(wormTone(p)*.09,vec3(.012,.010,.010)+e,in_),p),b);
      }`)}));
  marks.frustumCulled=false;marks.renderOrder=1;group.add(marks);
  // How far out of the plane the rock is there.
  function lie(x,y,z,n){if(!F)return 0;let s=.2;for(let i=0;i<8;i++){const d=F(x+n.x*s,y+n.y*s,z+n.z*s);if(abs(d)<.004)break;s-=d*1.15;}return max(-.3,min(.3,s));}
  const U1=new V(),U2=new V(),P0=new V();
  function axes(n){U1.set(abs(n.y)<.9?0:1,abs(n.y)<.9?1:0,0).cross(n).normalize();U2.crossVectors(n,U1);}
  function net(s,p,n){
    axes(n);for(let i=s*NV,e=i+NV;i<e;i++){const a=marksAt[i*3],b=marksAt[i*3+1],x=p.x+U1.x*a+U2.x*b,y=p.y+U1.y*a+U2.y*b,z=p.z+U1.z*a+U2.z*b,k=lie(x,y,z,n)+.012;mp[i*3]=x+n.x*k;mp[i*3+1]=y+n.y*k;mp[i*3+2]=z+n.z*k;}
    // (Its number comes from its place: a dome and the hole it leaves have the same cracks.)
    mPos.needsUpdate=true;looks[s].w=abs(p.x*3.1+p.y*5.3+p.z*7.7)%9;
  }
  const holes=Array.from({length:HOLES},()=>({at:new V(),born:-1,age:0,fade:0,rim:Array.from({length:RIM},()=>({p:new V(),q:new Q(),s:0,c:EARTH[0]}))}));
  function hole(i,q){
    const o=holes[i],p=P0.fromArray(q.p),n=ax2.fromArray(q.n);o.born=q.born;o.age=0;o.fade=1;o.at.copy(p);net(i,p,n);
    o.rim.forEach((b,j)=>{const a=j/RIM*2*PI+R(-.12,.12),d=HOLE*R(.95,1.3),x=at.copy(p).addScaledVector(U1,cos(a)*d).addScaledVector(U2,sin(a)*d);b.p.copy(x).addScaledVector(n,lie(x.x,x.y,x.z,n)+R(.01,.07));
      dir.copy(U1).multiplyScalar(cos(a)).addScaledVector(U2,sin(a));b.q.setFromUnitVectors(OUT,dir.multiplyScalar(-R(.4,1.2)).add(n).normalize());b.s=R(.07,.15);b.c=pick();});
    burst(p,n);
  }
  const ax2=new V(),dir=new V(),vel=new V();
  function burst(p,n){
    const g=near(p);axes(n);for(let i=0;i<30;i++){const a=random()*2*PI,r=HOLE*sqrt(random());dir.copy(U1).multiplyScalar(cos(a)).addScaledVector(U2,sin(a));at.copy(p).addScaledVector(dir,r).addScaledVector(n,R(.05,.12));bit(at,aside(p,n,R(.4,2.6)),n,(.02+random()**2*.05)*g,R(1.4,3.2));}
    for(let i=0;i<12;i++){const a=random()*2*PI;dir.copy(U1).multiplyScalar(cos(a)).addScaledVector(U2,sin(a));at.copy(p).addScaledVector(dir,R(.25,.5)).addScaledVector(n,.08);aside(p,n,R(.6,1.8));puff(at,vel,R(.25,.5)*g,R(.7,1.3),.32);}
  }

  // ----- dust: lit by the lamps -----
  const dp=new Float32Array(DUST*3).fill(-900),dk=new Float32Array(DUST*2),puffs=Array.from({length:DUST},()=>({t:9,life:1,v:new V(),s:0,a:0})),dg=new THREE.BufferGeometry();let np=0;
  dg.setAttribute('position',new THREE.BufferAttribute(dp,3).setUsage(THREE.DynamicDrawUsage));dg.setAttribute('kind',new THREE.BufferAttribute(dk,2).setUsage(THREE.DynamicDrawUsage));
  const dust=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:uni(),transparent:true,depthWrite:false,
    vertexShader:HEAD+ROCK+'uniform float fine;attribute vec2 kind;varying vec4 c;void main(){vec4 e=viewMatrix*vec4(position,1.),n=projectionMatrix*vec4(e.xy,min(-.05,e.z+kind.x*.5),1.);c=vec4(wormTone(position)*.92*lit(position,vec3(0.,1.,0.)),kind.y*smoothstep(.3,1.6,-e.z));gl_Position=projectionMatrix*e;gl_Position.z=n.z/n.w*gl_Position.w;gl_PointSize=fine*min(110.,193.*kind.x/max(.4,-e.z));}',
    fragmentShader:'varying vec4 c;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.||c.a<.01)discard;gl_FragColor=vec4(c.rgb*(1.08-.15*q.y),c.a*(1.-r)*(1.-r*.4));}'}));
  dust.frustumCulled=false;dust.renderOrder=3;group.add(dust);
  function puff(p,v,s,life,a){const i=np++%DUST,q=puffs[i];dp[i*3]=p.x;dp[i*3+1]=p.y;dp[i*3+2]=p.z;q.v.copy(v);q.t=0;q.life=life;q.s=s;q.a=a;}
  function drift(dt){
    let any=false;for(let i=0;i<DUST;i++){const q=puffs[i];if(q.t>=q.life){dk[i*2]=dk[i*2+1]=0;continue;}
      any=true;q.t+=dt;const u=min(1,q.t/q.life);q.v.multiplyScalar(exp(-dt*2.4));dp[i*3]+=q.v.x*dt;dp[i*3+1]+=(q.v.y-.12)*dt;dp[i*3+2]+=q.v.z*dt;dk[i*2]=q.s*(.5+1.2*sqrt(u));dk[i*2+1]=q.a*min(1,u*9)*(1-u);}
    dust.visible=any;if(any)dg.attributes.position.needsUpdate=dg.attributes.kind.needsUpdate=true;
  }

  // ----- what is left of one that bursts: pieces of its skin with the flesh on them, lumps, drops: round and wet; on the rock they flatten, slide and are gone -----
  const gg=new THREE.BufferGeometry(),gTint=new THREE.InstancedBufferAttribute(new Float32Array(GOBS*4),4).setUsage(THREE.DynamicDrawUsage);gg.setAttribute('position',new THREE.IcosahedronGeometry(1,3).attributes.position);gg.setAttribute('tint',gTint);
  const wet=new THREE.InstancedMesh(gg,new THREE.ShaderMaterial({uniforms:uni(),
    vertexShader:`attribute vec4 tint;varying vec3 p,q,n,c;varying vec2 h;void main(){
        vec3 d=normalize(position),e=d;float k=fract(tint.w)*40.,lump=floor(tint.w)<1.5?1.:.15;vec3 a=vec3(3.1,0.,2.2),b=vec3(1.7,4.3,0.),g=(a*.20*cos(dot(d,a)+k)+b*.15*cos(dot(d,b)+k*1.7))*lump;
        float r=1.+(.20*sin(dot(d,a)+k)+.15*sin(dot(d,b)+k*1.7))*lump;vec3 l=d*r,N=normalize(d*r-(g-d*dot(g,d)));
        // (A piece of its skin is a thick rag, bent: its skin outside, flesh inside.)
        if(tint.w<1.){l.z=l.z*.34+.34*(1.-dot(d.xy,d.xy))-.20;N=normalize(vec3(N.xy*.55+d.xy*.45,N.z*1.5));}
        mat3 m=mat3(instanceMatrix);vec3 s=vec3(length(m[0]),length(m[1]),length(m[2]))+1e-6;vec4 w=instanceMatrix*vec4(l,1.);p=w.xyz;q=l*s+k;n=m*(N/(s*s));c=tint.rgb;h=vec2(floor(tint.w),d.z);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:paint('varying vec3 q,n,c;varying vec2 h;',`
      void main(){
        vec3 N=normalize(n),E=normalize(cameraPosition-p),a;vec4 g1=wormN(q,.040),g2=wormN(q.zxy+3.,.013);float skin=h.x<.5?smoothstep(.10,.26,h.y+.20*(g1.a-.5)):0.;
        vec3 flesh=mix(vec3(.34,.035,.045),vec3(.72,.19,.16),g1.a)*(.7+.6*g2.a);flesh=mix(flesh,vec3(.86,.62,.44),smoothstep(.60,.70,g2.a*.5+g1.a*.5)*.5);
        float fo=sin(q.x*95.+g1.a*7.);a=mix(flesh,c*(.84+.22*g1.a)*mix(vec3(1.),vec3(.74,.42,.36),smoothstep(-.55,-.95,fo)*.8+.35*smoothstep(.62,.5,h.y)),skin);N=normalize(N+normalize(vec3(1.,.3,.2))*cos(q.x*95.+g1.a*7.)*.16*skin);if(h.x>1.5)a=c;
        N=normalize(N-(g1.xyz*.22+g2.xyz*.20)*step(h.x,1.5));if(dot(N,E)<.02)N=normalize(N+E*(.04-dot(N,E)));
        vec3 l=mix(lit(p,N),lit(p,normalize(N*.4+E*.6))*vec3(1.1,.8,.75),.35);gl_FragColor=vec4(haze(a*1.25*(1.-exp(-l))+wormGloss(p,N,E,70.,l)*1.1,p),1.);}`)}),GOBS);
  wet.instanceMatrix.setUsage(THREE.DynamicDrawUsage);wet.frustumCulled=false;group.add(wet);
  // kind: 0 a piece of its skin, 1 a lump of flesh, 2 a drop.
  const gobs=Array.from({length:GOBS},()=>({t:9,life:0,p:new V(),v:new V(),q:new Q(),w:new V(),n:new V(0,1,0),x:0,y:0,z:0,kind:1,c:[1,1,1],die:random(),flat:0,lies:false,l:0})),wm=wet.instanceMatrix.array;let ng=0;
  function gob(p,v,kind,s,life,c){const b=gobs[ng++%GOBS];b.p.copy(p);b.v.copy(v);b.kind=kind;b.c=c;b.t=0;b.life=life;b.lies=false;b.flat=0;b.x=s*(kind?R(.8,1.4):R(.9,1.3));b.y=s*R(.7,1);b.z=s*(kind?R(.7,1):1);b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(kind>1?2:16);b.q.set(random()-.5,random()-.5,random()-.5,random()-.5).normalize();return b;}
  function rags(dt){
    let n=0;for(const b of gobs){
      if(b.t>=b.life)continue;b.t+=dt;
      const {x,y,z}=b.p,r=min(b.x,b.y)*.35;
      if(!b.lies){
        b.v.y-=13*dt;b.v.multiplyScalar(exp(-dt*.5));b.p.addScaledVector(b.v,dt);const l=b.w.length();if(l>.01)b.q.premultiply(q1.setFromAxisAngle(ax.copy(b.w).divideScalar(l),l*dt));
        const d=F?F(x,y,z):1;if(d<r){const e=.08;b.n.set(F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e));if(b.n.lengthSq()<1e-9)b.n.copy(SKY);b.n.normalize();b.p.addScaledVector(b.n,min(.2,r-d));const k=b.v.dot(b.n);
          // (A hard blow: it springs off once, slower; else it sticks.)
          if(k<-3.2&&b.kind<2&&!b.l){b.l=1;b.v.addScaledVector(b.n,-1.25*k).multiplyScalar(.35);b.w.multiplyScalar(.4);}else{b.lies=true;b.l=0;q2.setFromUnitVectors(OUT,b.n).multiply(q1.setFromAxisAngle(OUT,random()*6.3));b.w.set(0,0,0);b.v.set(0,0,0);b.to=b.to||new Q();b.to.copy(q2);}}
      }else{
        b.flat=min(1,b.flat+dt*9);b.q.slerp(b.to,min(1,dt*16));
        // On a wall it slides down, slowly.
        if(b.n.y<.7&&F){ax.copy(SKY).multiplyScalar(-1).addScaledVector(b.n,b.n.y);b.p.addScaledVector(ax,dt*.16*(1-b.t/b.life));const d=F(b.p.x,b.p.y,b.p.z);b.p.addScaledVector(b.n,max(-.02,min(.02,r*.4-d)));}
      }
      const u=min(1,(b.life-b.t)/.5)*(sees?min(1,max(0,(b.p.distanceTo(eye)-.35)/.6)):1);if(u<=0||n>=GOBS)continue;
      let gx=1+.35*b.flat,gz=1-.58*b.flat;if(b.kind>1&&!b.lies){const v=min(1.6,b.v.length()*.18);gz=1+v;gx=1/sqrt(1+v);if(v>.05)b.q.setFromUnitVectors(OUT,ax.copy(b.v).normalize());}
      M.compose(b.p,b.q,sc.set(b.x*gx*u,b.y*gx*u,b.z*gz*u)).toArray(wm,n*16);const t=gTint.array;t[n*4]=b.c[0];t[n*4+1]=b.c[1];t[n*4+2]=b.c[2];t[n*4+3]=b.kind+b.die*.999;n++;
    }
    wet.count=n;wet.visible=n>0;if(n){fresh(wet.instanceMatrix,n);fresh(gTint,n);}
  }
  // It bursts, along all of its length.
  const BLOOD=[.50,.030,.030];
  function spill(s){
    const P=s.own.P.value,c=wormSkin[s.kind];for(let i=0;i<RINGS;i++){const p=P[i];if(F&&F(p.x,p.y,p.z)<-.05||p.y<-400)continue;
      const go=(a,up)=>{dir.set(random()-.5,random()-.5,random()-.5).normalize();vel.copy(dir).multiplyScalar(a);vel.y+=up;if(sees){sight.copy(eye).sub(p).normalize();const k=vel.dot(sight);if(k>.2)vel.addScaledVector(sight,.2-k);}at.copy(p).addScaledVector(dir,.08);};
      if(i%3!==2){go(R(1.6,3.6),R(.8,2.2));gob(at,vel,0,R(.085,.14)*(1-.4*i/RINGS),R(1.5,2.4),c);}
      go(R(1.5,4.2),R(.5,2.4));gob(at,vel,1,R(.032,.070),R(1.3,2.2),c);if(i%3===1){go(R(1.2,3),R(.4,1.6));gob(at,vel,1,R(.022,.045),R(1.3,2.2),c);}
      for(let j=0;j<3;j++){go(R(1.5,5),R(.4,2.6));gob(at,vel,2,R(.008,.020),R(.8,1.6),BLOOD);}
    }
  }
  scene.add(group);

  // ---------- each worm ----------
  const H=new V(),NN=new V(),FF=new V(),BB=new V();
  // The rock over its head: stones ahead of it are lifted, those behind it sink into the trail; they stay where they are.
  function over(s,w,dt){
    const on=w&&(w.st==='dig'||w.st==='hunt'||w.st==='dive'&&!w.air&&!(w.stun>0)),fast=on&&w.st!=='dig';s.big+=((on?fast?1.35:1:0)-s.big)*(1-exp(-dt*(on?7:12)));if(s.big<.02){s.first=true;return;}
    if(on){H.fromArray(w.at);NN.fromArray(w.n);FF.fromArray(w.f);BB.crossVectors(NN,FF).normalize();}
    for(const b of s.stones){
      let d=dir.copy(b.p).sub(H).dot(FF);
      if(on&&(s.first||d<-.32||dir.lengthSq()>.5)){d=s.first?R(-.32,.34):R(.27,.36);b.p.copy(H).addScaledVector(FF,d).addScaledVector(BB,R(-1,1)*.15*(1+.3*(s.big-1)));b.n.copy(NN);b.s=R(.085,.15);b.q.setFromUnitVectors(OUT,NN).multiply(q1.setFromAxisAngle(OUT,random()*6.3));}
      const h=L.bump(d)*s.big,j=h*.012*min(1,(w?w.v:0));at.copy(b.p).addScaledVector(b.n,-.1+.18*h);at.x+=j*sin(s.clock*47+b.w*40);at.y+=j*sin(s.clock*53+b.w*70);
      if(h>.04)put(at,q1.setFromAxisAngle(BB,(b.w-.25)*h*.9).multiply(b.q),b.s*1.35*(.35+.65*h),b.s*1.05*(.35+.65*h),b.s*.62*(.35+.65*h),b.c);
    }
    s.first=false;
    // Crumbs jump off it, and dust: so one sees from afar where it comes.
    if(!on||!(w.v>0))return;
    s.owe+=dt*w.v*(fast?15:11);while(s.owe>=1){s.owe--;at.copy(H).addScaledVector(NN,.09).addScaledVector(FF,R(-.12,.16)).addScaledVector(BB,R(-.13,.13));vel.copy(NN).multiplyScalar(R(1,2.8)).addScaledVector(BB,R(-.9,.9)).addScaledVector(FF,R(-.4,.8));bit(at,vel,NN,R(.016,.042),R(.5,1.1));}
    s.puff+=dt*w.v*(fast?7:4.5);while(s.puff>=1){s.puff--;at.copy(H).addScaledVector(NN,.1).addScaledVector(FF,R(-.3,0));puff(at,vel.copy(NN).multiplyScalar(R(.2,.7)),R(.28,.58),R(.8,1.5),.42);}
  }
  // The dome. fling: its slabs fly.
  function dome(s,fling){
    const h=s.dome,r=L.DOME,j=.013*h*h,g=near(s.p);L.slabs.forEach((b,i)=>{
      const out=.72+.28*h;at.copy(b.d);at.x*=out;at.y*=out;at.z=at.z*(.25+.85*h)-(1-h)*.45;at.multiplyScalar(r*.86);at.z-=r*.1;at.applyQuaternion(s.dq).add(s.p);
      at.x+=j*sin(s.clock*61+i*2.1);at.y+=j*sin(s.clock*73+i*1.3);at.z+=j*sin(s.clock*67+i*3.7);
      dir.copy(b.d).applyQuaternion(s.dq);
      // (Each breaks into a larger and a smaller piece.)
      if(fling){for(const u of [.52,.3]){const k=u*g,q=bit(at,aside(s.p,s.n,R(1.2,3)),s.n,b.s*k,R(1.3,2.8),b.c);q.x=b.s*k*1.15;q.y=b.s*k;q.z=b.s*k*.5;}return;}
      q1.setFromUnitVectors(OUT,dir);q2.setFromAxisAngle(ax.set(dir.y,dir.z,dir.x).normalize(),(b.w-.5)*.5*h);put(at,q2.multiply(q1),b.s*1.15,b.s,b.s*.42,b.c);
    });
  }
  function body(s,w,dt){
    const o=s.own,dead=w.st==='dead',first=!s.out;pack.spine(w,RINGS,s.l);
    const k=dead?clamp(w.k):0;
    // (Limp it folds sharper than so thick a body can.)
    if(dead||w.stun>0)for(let g=0;g<4;g++)for(let j=0;j<3;j++){let was=s.l[0][j];for(let i=1;i<L.LAST;i++){const q=s.l[i],v=q[j];q[j]=v*.5+(was+s.l[i+1][j])*.25;was=v;}}
    const h=s.l[0],i=s.l[1];FF.set(h[0]-i[0],h[1]-i[1],h[2]-i[2]);if(FF.lengthSq()<1e-9)FF.fromArray(w.n);FF.normalize();L.back(s.up,FF,w.f,dead?0:dt,first);
    L.frames(s.l,s.up,o.P.value,o.T.value,o.Y.value);L.bends(o.P.value,o.T.value,o.K.value);if(first)o.from.value.fromArray(w.at);
    s.open=first?w.open:s.open+(w.open-s.open)*(1-exp(-dt*45));o.open.value=clamp(s.open);
    // (Dead: it swells, redder and redder, and bursts: burst.js.)
    o.thick.value=w.r/L.THICK[w.kind]*burstRules.swell(k,1.6);o.red.value=.7*k;
    o.clock.value+=dt;s.kind=w.kind;
    s.mesh.geometry=geos[w.kind];
    // Out in the air: slime flies off it, now and then.
    if(!dead&&w.st==='leap'&&(s.drip+=dt*22)>=1){s.drip%=1;const i=1+(random()*9|0);at.set(random()-.5,random()-.5,random()-.5).cross(o.T.value[i]).normalize().multiplyScalar(w.r*1.05).add(o.P.value[i]);vel.subVectors(o.P.value[i-1],o.P.value[i+1]).multiplyScalar(R(2,5)).addScaledVector(SKY,R(-.4,.8));gob(at,vel,2,R(.006,.013),R(.5,.9),[.80,.80,.66]);}
  }
  const find=w=>{let e=null;for(const s of slots){if(s.id===w.id)return s;if(s.id===null&&!e)e=s;}return e;};
  function clear(s){s.id=null;s.st='';s.out=false;s.mesh.visible=false;s.owe=s.puff=0;}
  function worms(dt){
    for(const s of slots)s.here=false;
    for(const w of pack.list){
      if(w.st==='gone')continue;const s=find(w);if(!s)continue;s.id=w.id;s.here=true;s.clock+=dt;
      const was=s.st,out=w.st==='leap'||w.st==='dive'||w.st==='dead',i=HOLES+slots.indexOf(s);
      if(w.st==='swell'){
        if(was!=='swell'){s.p.fromArray(w.at);s.n.fromArray(w.n).normalize();s.dq.setFromUnitVectors(OUT,s.n);net(i,s.p,s.n);s.owe=0;}
        const h=L.swell(w.k);if(h-s.dome>0){s.owe+=(h-s.dome)*26;while(s.owe>=1){s.owe--;const b=L.slabs[random()*S|0];dir.copy(b.d).applyQuaternion(s.dq);at.copy(s.p).addScaledVector(dir,L.DOME*.8);bit(at,vel.copy(dir).multiplyScalar(R(.5,1.8)),s.n,R(.015,.045),R(.6,1.3));if(random()<.4)puff(at,vel.multiplyScalar(.4),R(.25,.5),R(.6,1.1),.32);}}
        s.dome=h;s.k=clamp(w.k*1.05);
      }else if(was==='swell'&&out){dome(s,true);s.dome=0;s.k=0;}
      if(out)body(s,w,dt);s.mesh.visible=s.out=out;s.st=w.st;over(s,w,dt);
    }
    slots.forEach((s,i)=>{
      if(!s.here){if(s.st==='dead'&&s.out)spill(s);clear(s);over(s,null,dt);}
      // (It thought better of it: the dome sinks back.)
      if(s.st!=='swell'&&s.dome>0){s.dome=max(0,s.dome-dt*2.5);s.k=min(s.k,s.dome);}
      if(s.dome>0)dome(s,false);const m=looks[HOLES+i];m.x=s.k;m.y=-.9*s.dome;m.z=s.k>0?1:0;
    });
  }
  function pits(dt){
    const l=pack.holes;for(let i=0;i<HOLES;i++){
      const o=holes[i],q=l[i];if(q&&q.on&&q.born!==o.born)hole(i,q);
      if(o.fade>0){o.age+=dt;if(!q||!q.on||q.born!==o.born)o.fade=max(0,o.fade-dt/.8);}
      const m=looks[i],k=min(1,o.age/.07),e=ease(o.fade);m.x=o.fade;m.y=k*e;m.z=o.fade>0?1:0;if(o.fade<=0)continue;
      for(const b of o.rim)put(b.p,b.q,b.s*1.2*k*e,b.s*.8*k*e,b.s*.55*k*e,b.c);
    }
  }
  const stats={calls:0,triangles:0,stones:0,pieces:0,ms:0,most:0};let made=0;
  function view(camera,dt=1/60){
    const t0=performance.now();ns=0;sees=!!camera;if(camera)eye.setFromMatrixPosition(camera.matrixWorld);trails(dt);worms(dt);pits(dt);fly(dt);drift(dt);rags(dt);
    stones.count=ns;stones.visible=ns>0;if(ns){fresh(stones.instanceMatrix,ns);fresh(sTint,ns);}
    marks.visible=looks.some(m=>m.z>0);
    // The first frame: all of it, once.
    if(made<2){made++;for(const m of group.children)m.visible=true;stones.count=max(1,ns);if(!ns)M.makeScale(0,0,0).toArray(sm,0);tg.instanceCount=max(1,laid);if(!wet.count){wet.count=1;M.makeScale(0,0,0).toArray(wm,0);}}
    stats.calls=group.children.reduce((n,m)=>n+m.visible,0);stats.stones=ns;stats.pieces=laid;stats.triangles=laid*L.PIECE.index.length/3+ns*sg.attributes.position.count/3+slots.reduce((n,s)=>n+(s.mesh.visible?s.mesh.geometry.near/3:0),0)+(wet.visible?wet.count*gg.attributes.position.count/3:0)+(marks.visible?mi.length/3:0);
    stats.ms=performance.now()-t0;stats.most=max(stats.most,stats.ms);
  }
  function reset(){
    born.fill(-1);laid=tg.instanceCount=0;for(const b of bits)b.t=9,b.life=0;for(const q of puffs)q.t=9;for(const b of gobs)b.t=9,b.life=0;wet.count=0;wet.visible=false;
    for(const s of slots){clear(s);s.dome=s.k=s.big=0;s.first=true;}for(const o of holes){o.fade=0;o.born=-1;}stats.most=0;
  }
  reset();
  return {view,reset,stats,group,bodies:slots.map(s=>s.mesh)};
}
// The shapes of the three bodies (near: how many of the corners' numbers are for near by, the rest for from afar) and a small block of noise that repeats (xyz: which way it falls, a: how high): once.
wormArt.stock=()=>{
  if(wormArt.kept)return wormArt.kept;const L=wormLooks,geos={};
  for(const kind of L.KINDS){const m=L.model(kind),g=geos[kind]=new THREE.BufferGeometry();for(const [k,n,a] of [['position',3,m.pos],['nor',3,m.nor],['bone',1,m.bone],['tint',3,m.tint],['how',4,m.how],['hinge',4,m.hinge],['what',4,m.what]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));g.setIndex(new THREE.BufferAttribute(new Uint16Array([...m.index,...m.far]),1));g.near=m.index.length;}
  const N=32,NN=N*N,rnd=L.dice(77),H=new Float32Array(N*NN),d=new Uint8Array(N*NN*4),ease=L.ease;
  // (Two sizes of lumps, drawn out along x, then y, then z.)
  for(const [c,k] of [[8,.66],[16,.34]]){
    const g=N/c;let a=Float32Array.from({length:c*c*c},rnd),n=[c,c,c];
    for(let ax=0;ax<3;ax++){const m=n.slice();m[ax]=N;const o=new Float32Array(m[0]*m[1]*m[2]),S=[1,n[0],n[0]*n[1]],T=[1,m[0],m[0]*m[1]],u=(ax+1)%3,v=(ax+2)%3;
      for(let i=0;i<N;i++){const q=i/g|0,t=ease(i/g-q),p0=q*S[ax],p1=(q+1)%c*S[ax];for(let y=0;y<m[v];y++)for(let x=0;x<m[u];x++){const e=x*S[u]+y*S[v],w=a[e+p0];o[i*T[ax]+x*T[u]+y*T[v]]=w+(a[e+p1]-w)*t;}}a=o;n=m;}
    for(let i=0;i<H.length;i++)H[i]+=k*a[i];}
  const b8=v=>v<-127.5?0:v>127.5?255:127.5+v,W=N-1;
  for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const r=i-x,l=z*NN+x,o=y*N+x;d[i*4]=b8((H[r+(x+1&W)]-H[r+(x-1&W)])*230);d[i*4+1]=b8((H[l+(y+1&W)*N]-H[l+(y-1&W)*N])*230);d[i*4+2]=b8((H[o+(z+1&W)*NN]-H[o+(z-1&W)*NN])*230);d[i*4+3]=H[i]*255;}
  const noise=new THREE.Data3DTexture(d,N,N,N);noise.wrapS=noise.wrapT=noise.wrapR=THREE.RepeatWrapping;noise.minFilter=THREE.LinearMipmapLinearFilter;noise.magFilter=THREE.LinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true;
  return wormArt.kept={geos,noise};
};
// (A level that will hang some onto the giant as one comes near: made before one plays.)
if(typeof addEventListener==='function')addEventListener('load',()=>{if(typeof world!=='undefined'&&world&&world.wormsOnHim)wormArt.stock();});
