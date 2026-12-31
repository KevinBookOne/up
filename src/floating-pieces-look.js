'use strict';
// HOW A PIECE OF HIS BROKEN CROWN LOOKS (floating-pieces.js): its stone is the very field one climbs on (pieceShape), dressed smooth where it was the crown, raw where it broke; its bronze: a band round it, torn at both ends, and the frames, straps and point of the tines (forms and light: old-kit.js). In the cracks near the break the rest of his old power: dull, like iron that has nearly stopped glowing; it swells before he comes down on his foot. Small stones hang round the break and come along a little later.
// pieceForms.geometry(kind): all of it in one mesh (Node, too: bag(kind)); piecesLook(scene, level, all): draws them. Browser only.
const pieceForms=(()=>{
  const {sin,cos,min,max,abs,hypot,PI,round,floor}=Math,CROWN=21,CHIPS=3,made={};
  function bag(kind){
    const K=oldKit,{S,add,sub,mul,unit,cross,dot,mix}=K,P=pieceShape(kind),{D,F,field}=P,b=K.bag(),L=D.L,H=D.H;let s=D.seed*613+5;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296),A=(a,c)=>a+(c-a)*rnd(),RG=P.RING;
    // From the crown's own measures (u along it, w out of it) to x, z; its ways there.
    const at=(u,y,w)=>[(RG+w)*sin(u/RG),y,(RG+w)*cos(u/RG)-RG],out=u=>[sin(u/RG),0,cos(u/RG)],along=u=>[cos(u/RG),0,-sin(u/RG)],Y=[0,1,0];
    // ---------- the stone ----------
    {const m=caveChunk(field,[0,field.NX-1,0,field.NY-1,0,field.NZ-1],true),n=m.pos.length/3,e=.05,E=.17;
      for(let i=0;i<n;i++){const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2],N=unit([F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)]);
        let o=0;for(const [h,w] of [[.22,.34],[.6,.36],[1.4,.30]])o+=w*max(0,1-max(0,F(x+N[0]*h,y+N[1]*h,z+N[2]*h))/h);
        const f=F(x,y,z),lap=(F(x+E,y,z)+F(x-E,y,z)+F(x,y+E,z)+F(x,y-E,z)+F(x,y,z+E)+F(x,y,z-E)-6*f)/E,tine=y>.12;
        K.v(b,[x,y,z],N,[P.fresh(x,y,z),tine?0:max(P.broken(x,y,z)*.95,(k=>k>.35?1+k*min(1,P.deep(x,y,z)/.62):0)(P.split(x,y,z))),max(0,min(1,.42+lap*.30)),CROWN],[D.seed*.137%1,max(.10,1-o),0,.45]);}
      for(let i=0;i<m.idx.length;i+=3)K.f(b,m.idx[i],m.idx[i+1],m.idx[i+2]);}
    // Where the stone's skin is, seen from outside at u, y (w); and round a tine, seen from its middle, the way c, d.
    const skinW=(u,y)=>{for(let w=1.3;w>-1.6;w-=.02)if(F(...at(u,y,w))<0)return w;return null;},round_=(q,y,c,d)=>{let r=.04;for(;r<2;r+=.02)if(F(...at(q.u+c*r,y,q.w+d*r))>0)break;return r;};
    // ---------- the band ----------
    const old=(g=.45,m=.12)=>[A(.2,.8),.85,g,m],gone=u=>{for(let k=0;k<3;k++)if(F(...at(u,-1.05-.2*(k-1),P.OUT-.20))>.10)return true;return false;};
    let u0=-L-.4,u1=L+.4;while(gone(u0)&&u0<0)u0+=.05;while(gone(u1)&&u1>0)u1-=.05;
    {const W=P.OUT+.035,l=[],n=26,tail=(u,e)=>{const q=[],r=A(.45,.75);for(let k=1;k<=6;k++){const f=k/6;q.push(at(u+e*r*f*(1-.34*f),-1.06-(e>0?.34:.16)*f*f,W+r*(e>0?.62:.95)*f*f));}return q;};
      l.push(...tail(u0,-1).reverse());for(let i=0;i<=n;i++)l.push(at(u0+(u1-u0)*i/n,-1.06,W));l.push(...tail(u1,1));
      K.sweep(b,l,[[-.045,-.30],[.030,-.30],[.030,.30],[-.045,.30]],Y,S.BRONZE,old(.46),{torn:.34,seed:D.seed});
      for(const y of [-.29,.29])K.sweep(b,l.slice(6,-6),[[-.095,y-.055],[.0,y-.055],[.0,y+.055],[-.095,y+.055]].map(([a,c])=>[a,c]),Y,S.BRONZE,old(.38));
      for(let u=u0+.3,i=0;u<u1-.15;u+=.46,i++){const p=at(u,-1.06,W+.045),o=out(u);if(i%3===1)K.turned(b,p,o,[[.215,0,true],[.215,.05],[.165,.085,true],[.150,.045,true],[.085,.05,true],[.080,.11],[.045,.135],[0,.14]],18,S.BRONZE,old(.36));else for(const y of [-.12,.12])K.dome(b,add(p,Y,y),o,.048,.034,S.BRONZE,old(.4));}}
    // ---------- the tines ----------
    // A sleeve round one, from y0 to y1, g thick.
    // (It lies on the stone as the stone is.)
    function sleeve(i,y0,y1,g,n=6,shut=false){const M=22,sec=y=>{const q=P.tine(i,y),l=[];for(let k=0;k<M;k++){const f=k/M*2*PI,c=cos(f),d=sin(f);l.push(round_(q,min(y,D.tines[i].h*.985),c,d));}return l.map((r,k)=>{const f=k/M*2*PI,e=max(r,(l[(k+M-1)%M]+l[(k+1)%M])/2)+g+(shut?.055*abs(sin(f))**14+.045*abs(cos(f))**14:0),z=shut?max(0,(y1-y)/(y1-y0))**2:0;/* (the point: four ribs; below it is torn, here deeper, there less) */return at(q.u+cos(f)*e+(shut?.05*z*sin(k*2.1):0),y+z*(jag[k]||0),q.w+sin(f)*e);});},jag=shut?Array.from({length:M},(_,k)=>.10*sin(k*1.7+D.seed)+(k%5===2?.24:0)*rnd()+A(-.04,.05)):[],rows=[];for(let j=0;j<=n;j++)rows.push(sec(y0+(y1-y0)*j/n));const t=old(.40),c0=y=>{const q=P.tine(i,y);return at(q.u,y,q.w);};
      const V=rows.map((r,j)=>r.map((p,k)=>{const a=sub(r[(k+1)%M],r[(k+M-1)%M]),u=sub(rows[min(n,j+1)][k],rows[max(0,j-1)][k]);let N=unit(cross(a,u));if(dot(N,sub(p,c0(p[1])))<0)N=mul(N,-1);return K.v(b,p,N,[k*.12,j*.1,j===0||j===n?.02:.12,S.BRONZE],t);}));
      for(let j=1;j<=n;j++)for(let k=0;k<M;k++){const e=(k+1)%M;K.f(b,V[j-1][k],V[j][k],V[j-1][e]);K.f(b,V[j][k],V[j][e],V[j-1][e]);}
      // Its edges: as thick as it is.
      for(const j of [0,n]){const y=rows[j][0][1],q=P.tine(i,y),m=at(q.u,y,q.w),N=j?Y:mul(Y,-1),o=rows[j].map(p=>K.v(b,p,N,[0,0,.01,S.BRONZE],t)),e=rows[j].map(p=>{const d=sub(m,p),l=hypot(...d)||1;return K.v(b,add(p,d,min(1,(g+.03)/l)),N,[0,.05,.05,S.BRONZE],t);});for(let k=0;k<M;k++){const z=(k+1)%M;K.f(b,o[k],e[k],o[z]);K.f(b,e[k],e[z],o[z]);}}
      if(shut){const r=rows[n],q=P.tine(i,rows[n][0][1]),c=at(q.u+.13,r[0][1]+.34,q.w-.10),e=r.map(p=>{const N=unit(add(sub(p,c0(p[1])),Y,.10));return [K.v(b,p,N,[0,0,.12,S.BRONZE],t),K.v(b,add(c,sub(p,c0(p[1])),.10),N,[0,.4,.03,S.BRONZE],t)];}),o=K.v(b,add(c,Y,.02),Y,[0,0,.02,S.BRONZE],t);/* (a point, worn round) */for(let k=0;k<M;k++){const z=e[(k+1)%M];K.f(b,e[k][0],e[k][1],z[0]);K.f(b,e[k][1],z[1],z[0]);K.f(b,o,e[k][1],z[1]);}}}
    D.tines.forEach((t,i)=>{
      sleeve(i,.28,.62,.035,3);sleeve(i,.25,.32,.07,1);sleeve(i,.58,.65,.07,1);if(t.cap){sleeve(i,t.h*.70,t.h*.99,.045,7,true);}
      for(const e of [-1,1]){const end=t.cap?t.h*.70:t.h*t.off-.18-.60*(i?-1:1)*e*P.tine(i,t.h*t.off).a,l=[];for(let y=.62;y<=end+.02;y+=.16){const q=P.tine(i,y),u=q.u+e*(q.a-.17),w=skinW(u,y);if(w===null)break;l.push(at(u,y,w+.02));}if(!t.cap&&l.length>3){const a=l[l.length-1],u=P.tine(i,1).u;l.push(add(add(a,Y,.15),out(u),.07),add(add(add(a,Y,.25),out(u),.20),along(u),e*.05));}
        if(l.length>2)K.sweep(b,l,[[-.095,-.035],[.095,-.035],[.095,.030],[-.095,.030]],out(t.u),S.BRONZE,old(.44),{torn:t.cap?0:.22,seed:D.seed+i+e});for(let k=2;k<l.length-3;k+=3)K.dome(b,add(l[k],out(t.u),.03),out(t.u),.036,.028,S.BRONZE,old(.4));}
      // The sign on it: a ring and a lid: an eye.
      if(t.h*t.off>2){const y=t.cap?1.75:1.5,q=P.tine(i,y);K.turned(b,at(q.u,y,min(...[-.36,-.18,0,.18,.36].map(d=>skinW(q.u+d,y)??9))-.02),unit(add(out(t.u),Y,-.02)),[[.40,-.14,true],[.40,.10],[.335,.135,true],[.31,.07,true],[.20,.08,true],[.185,.14],[.10,.18],[0,.19]],26,S.BRONZE,old(.40));}});
    // ---------- small stones round the break ----------
    const X=[[0,.526,.851],[0,.526,-.851],[0,-.526,.851],[0,-.526,-.851],[.526,.851,0],[.526,-.851,0],[-.526,.851,0],[-.526,-.851,0],[.851,0,.526],[-.851,0,.526],[.851,0,-.526],[-.851,0,-.526]],T=[[0,2,8],[0,8,4],[0,4,6],[0,6,9],[0,9,2],[3,1,10],[3,10,5],[3,5,7],[3,7,11],[3,11,1],[2,5,8],[8,5,10],[8,10,4],[4,10,1],[4,1,6],[6,1,11],[6,11,9],[9,11,7],[9,7,2],[2,7,5]];
    let n=0;for(let k=0;k<400&&n<16+L*4;k++){const e=rnd()<.68?(rnd()<.5?-1:1):0,p=e?[e*(L+A(.05,1.15)),-A(-.35,H*1.05),A(-2.3,1.4)]:[A(-L*.9,L*.9),-H-A(.2,1.5),A(-1.9,1.1)],r=.055+.30*rnd()**3.2,d=F(...p);if(d<r+.10||d>1.15)continue;n++;b.bone=1+n%CHIPS;
      const q=[A(.55,1),A(.5,1),A(.55,1)].map(v=>v*r),a=unit([A(-1,1),A(-1,1),A(-1,1)]),c=unit(cross(a,[.3,1,.2])),g=cross(a,c),V=X.map(v=>{const h=A(.72,1.12),w=[v[0]*q[0]*h,v[1]*q[1]*h,v[2]*q[2]*h];return add(add(add(p,a,w[0]),c,w[1]),g,w[2]);}),tt=[rnd(),.9,0,0];
      for(const [i,j,m] of T){let N=unit(cross(sub(V[j],V[i]),sub(V[m],V[i])));if(dot(N,sub(V[i],p))<0)N=mul(N,-1);K.f(b,...[i,j,m].map(o=>K.v(b,V[o],N,[1,0,.58,CROWN],tt)));}}
    b.bone=0;return b;
  }
  const skin=()=>made.skin||(made.skin=oldKit.skin({bones:1+CHIPS,ropes:1,name:'floating piece'}));
  const geometry=kind=>made[kind]||(made[kind]=skin().geometry(bag(kind)));
  // ---------- its stone, put into the old things' surface ----------
  const CELLS=`uniform float glow,slow;
    vec3 hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
    // Cracks: how far to the nearest edge between two cells; and which cell.
    vec2 cracks(vec3 q){vec3 i=floor(q),f=q-i;float a=9.,b=9.,d=0.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 g=vec3(float(x),float(y),float(z)),h=hash3(i+g),o=g+.12+.76*h-f;float r=dot(o,o);if(r<a){b=a;a=r;d=h.x;}else if(r<b)b=r;}return vec2(sqrt(b)-sqrt(a),d);}
    `;
  const STONE=`else if(s==21){float raw=vQ.x,heat=vQ.y,cv=vQ.z,hot=clamp(heat,0.,1.),grain1=.66+1.95*T1,grain2=.70+1.35*T2;
      // Dressed: grey, washed by rain, darker where it runs down; broken: warmer, full of grain.
      vec3 a=mix(vec3(.105,.095,.080),vec3(.300,.272,.225),clamp(.40+1.0*(g1.a-.5)+.55*(g2.a-.5)+.35*(g3.a-.5),0.,1.));float wash=smoothstep(.47,.70,run.a*.72+g2.a*.28)*smoothstep(.85,.25,abs(up));a=mix(a,vec3(.062,.058,.050),wash*.60);
      float li=smoothstep(.585,.63,g2.a*.55+g3.a*.45+.22*(T1-.42));a=mix(a,mix(vec3(.33,.33,.27),vec3(.34,.21,.07),step(.62,g1.a)),li*.45*(1.-raw));
      vec3 k2=mix(vec3(.135,.095,.066),vec3(.395,.300,.215),clamp(g2.a*.75+t1.w*.9-.28,0.,1.));k2=mix(k2,vec3(.30,.285,.265),smoothstep(.55,.72,g1.a)*.5);col=mix(a,k2,smoothstep(.15,.75,raw+.5*(g3.a-.5)))*grain1;
      col=mix(col,vec3(.44,.405,.34)*grain1,smoothstep(.56,.86,cv+.30*(g3.a-.5))*.50);col*=mix(1.,.50,smoothstep(.40,.12,cv));
      nl=normalize(n-(g2.xyz*.15+g3.xyz*mix(.15,.36,raw)+g4.xyz*mix(.08,.22,raw))+t1.xyz*mix(.95,2.1,raw));gloss=.04;
      float m=smoothstep(.54,.64,g1.a*.40+g2.a*.38+fr*.45+.34*(T1-.42)+.34*max(0.,up)+(vT.w-.38)*.5)*(1.-.85*raw)*step(.01,vT.w);col=mix(col,mix(vec3(.020,.034,.010),vec3(.085,.100,.032),clamp(g3.a*.5+g4.a*.3+T1*.7-.25,0.,1.))*(.7+.6*g2.a)*grain1,m*.90);nl=normalize(mix(nl,normalize(n-g3.xyz*.4-g4.xyz*.35+t1.xyz*1.6+t2.xyz*.9),m));col*=mix(1.,grain2,hither);
      // Dressed by hand: rows of blows of a chisel, worn away where the rain runs.
      float hew=(1.-raw)*(1.-m)*(1.-smoothstep(5.,16.,away))*smoothstep(.36,.56,g1.a);nl=normalize(nl+vec3(.10,.55,.10)*cos((vP.y+vP.x*.34)*58.+g2.a*11.)*hew*.24*smoothstep(.36,.62,g3.a));
      // In the shade, too, one sees that it is not flat.
      col*=1.+.62*clamp(dot(nl-n,vec3(.25,.90,.30)),-.7,.7);
      // Cracks: a few, that come and go; thin, dark; none makes a net. Near the break the light sits deep in some of them.
      vec2 c1=cracks(vP*.62+g1.xyz*.42+g2.xyz*.34+g3.xyz*.085+g4.xyz*.022+id*13.);float px_=w*1.2,here_=smoothstep(.47,.62,G(vP+id*5.,3.1,w).a),on=smoothstep(.30,.95,hot)*here_,wd=.003+.013*on*smoothstep(.25,.75,g3.a),l1=(1.-smoothstep(wd,wd+.010+px_,c1.x))*mix(.30*step(.62,c1.y),1.,here_);
      col*=1.-.80*l1;
      // The great crack: black at its lips, and dull red only far down in it; as iron that has nearly gone out.
      float live=.30+.70*smoothstep(.36,.66,G(vP*.9+vec3(0.,slow,0.),1.9,w).a),gap=smoothstep(.98,1.10,heat),deep=smoothstep(1.16,1.92,heat+.42*(g3.a-.5)+.24*(g2.a-.5)),low=smoothstep(.24,.06,cv+.34*(g3.a-.5))*raw*smoothstep(.35,.95,hot);
      col=mix(col,vec3(.030,.022,.017)*(.6+.8*g3.a),gap*.88);ember=vec3(.62,.125,.016)*l1*on*.75*(1.-gap)+mix(vec3(.20,.022,.003),vec3(.92,.27,.045),deep*deep)*(.45+.75*g3.a)*gap*deep+vec3(.30,.045,.005)*low*.22;ember*=live*(1.-m*.8)*glow;}
      else if(s==20){`;
  function dress(m,own){
    let f=m.fragmentShader;const put=(a,b)=>{if(!f.includes(a))throw new Error('floating pieces: the old things\' surface has changed: '+a);f=f.replace(a,()=>b);};
    put('int s=int(vQ.w+.5);','vec3 ember=vec3(0.);int s=int(vQ.w+.5);');put('float gloss=0.,bare=0.;','float T1=pow(t1.w*2.2,2.)*.5,T2=pow(t2.w*2.2,2.)*.5,gloss=0.,bare=0.;');/* (the rock's picture as light, not as it is stored) */put('float beds=','if(s==3){col*=mix(1.,.42+1.36*T1,.8);nl=normalize(nl+t1.xyz*.55);}float beds=');put('else if(s==20){',STONE);put('void main(){',CELLS+'void main(){');
    if(f.includes('gl_FragColor=vec4(develop(air(c,vW)),1.)'))put('gl_FragColor=vec4(develop(air(c,vW)),1.)','c+=ember*1.15;gl_FragColor=vec4(develop(air(c,vW)),1.)');else put('gl_FragColor=vec4(show(air(c,vW)),1.)','c+=ember*mix(.95,.60,night);gl_FragColor=vec4(show(air(c,vW)),1.)');
    m.fragmentShader=f;m.uniforms.glow=own.glow;m.uniforms.slow=own.slow;m.needsUpdate=true;
  }
  return {CROWN,CHIPS,bag,geometry,skin,dress};
})();

function piecesLook(scene,level,all){
  const F=pieceForms,M4=THREE.Matrix4,{min,max,sin,cos,exp}=Math,L=levelLight(level),LAMPS=3,lamps=L.slots(LAMPS),A=new M4(),B=new M4(),V=new THREE.Vector3();let t=0;
  const list=all.map((b,i)=>{const own={...F.skin().uniforms(),glow:{value:.5},slow:{value:0}},h=F.skin().hang(scene,level,F.geometry(b.n.kind),own);F.dress(h.mesh.material,own);return {b,own,h,t:i*3.1,late:Array.from({length:F.CHIPS},()=>[0,0,0])};});
  function view(camera,dt){
    t+=dt;L.tick(list,dt);L.step();
    for(const q of list){const {b,own}=q,on=b.H.on()&&b.far<420;if(!on){q.h.put(null);continue;}const S=b.S,k=b.k;q.t+=dt;
      A.set(S.X[0]*k,S.Y[0]*k,S.Z[0]*k,S.O[0],S.X[1]*k,S.Y[1]*k,S.Z[1]*k,S.O[1],S.X[2]*k,S.Y[2]*k,S.Z[2]*k,S.O[2],0,0,0,1).premultiply(B.fromArray(b.H.fro));q.h.put(A);
      own.glow.value=b.glow+b.flare*.9;own.slow.value=q.t*.05;
      // The small stones: each lot comes after it a little later, and turns a little by itself.
      const v=b.body.to(S.v);q.late.forEach((l,i)=>{for(let n=0;n<3;n++)l[n]+=(max(-.5,min(.5,-v[n]*(.16+.10*i)/k))-l[n])*(1-exp(-dt*(2.6-.5*i)));const a=.05*sin(q.t*.31+i*2.1),m=own.bones.value[1+i];m.makeRotationY(a);m.multiply(B.makeRotationZ(.035*sin(q.t*.23+i*1.3)));m.setPosition(l[0]+.05*sin(q.t*.5+i),l[1]+.07*sin(q.t*.7+i*2.4),l[2]+.05*cos(q.t*.4+i*1.7));});}
    // Its light on what is near: under the break of those next to you.
    const near=list.filter(q=>q.b.H.on()&&q.b.far<70).sort((a,b)=>a.b.far-b.b.far);for(let i=0;i<LAMPS;i++){const q=near[i];if(!q){lamps.set(i,null);continue;}const b=q.b,C=b.shape.C,p=[C.e*(b.shape.D.L+.5),-b.shape.D.H*.62,-.5],w=b.body.back(p),g=(b.glow+b.flare)*1.1;lamps.set(i,b.from(p),5.2*b.k,[.62*g,.20*g,.045*g],b.H.part?{part:b.H.n,at:w}:undefined);}
  }
  function gone(){for(const q of list){q.h.put(null);scene.remove(q.h.mesh);q.h.mesh.material.dispose();}for(let i=0;i<LAMPS;i++)lamps.set(i,null);}
  return {view,gone,list};
}
if(typeof module!=='undefined')module.exports={pieceForms};
