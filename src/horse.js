'use strict';
// THE WIND HORSE, as seen (browser only; docs/concepts/horse, C): dust and leaves of the same wind as the wall round the giant, in the build of a horse. How it goes: horse-gait.js.
// It is ridden by horse-ride.js, in any level: windHorse({look, ground}) -> {group, step(dt, at), put(at), shift(dx, dz), seat, born, whirl(n)}; see the end.
// One horse in the mind: a field of rounded bones and muscles (how far is a spot from its skin?); streams of air run over that skin.

const horseBody=(()=>{
  const {abs,max,min,hypot,sqrt,exp,sin,cos,PI,floor}=Math,G=horseGait,A=G.AT,cl=(x,a=0,b=1)=>max(a,min(b,x));
  // Groups of tapered rods. A station: [y, z, reach to the front (or up), reach to the back (or down), half its width, x, bone]. k: how softly the group melts into what is there. s: how softly the skin follows its bones.
  const groups=[],rods=(k,s,st,o={})=>{const g={k,s,side:!!o.side,cut:!!o.cut,seg:[],lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]},n=st.length,cr=(i,j,u)=>{const a=st[max(0,i-1)][j],b=st[i][j],c=st[i+1][j],d=st[min(n-1,i+2)][j],m0=i?(c-a)/2:c-b,m1=i<n-2?(d-b)/2:c-b;return ((2*u-3)*u*u+1)*b+((u-2)*u+1)*u*m0+(3-2*u)*u*u*c+(u-1)*u*u*m1;},parts=o.parts||(n>2?3:1);
    for(let i=0;i<n-1;i++)for(let j=0;j<parts;j++){const u0=j/parts,u1=(j+1)/parts,v=q=>u=>n>2?cr(i,q,u):st[i][q]+(st[i+1][q]-st[i][q])*u,at=u=>[v(5)(u),v(0)(u),v(1)(u)],a=at(u0),b=at(u1),d=b.map((x,q)=>x-a[q]),L=hypot(...d)||1e-4,m=hypot(d[1],d[2])||1e-4;
      const r=[4,2,3].flatMap(q=>[v(q)(u0),v(q)(u1)]);g.seg.push([...a,...d,L*L,0,d[2]/m,-d[1]/m,...r,L,(o.cap??.8)*(r[0]+r[2]+r[4])/3,(o.cap??.8)*(r[1]+r[3]+r[5])/3,A[st[i][6]],A[st[i+1][6]],u0,u1,i||j?1:0,i<n-2||j<parts-1?1:0,...a.map((v,q)=>v+d[q]/2),L/2+max(...r)]);for(let q=0;q<3;q++){const w=max(...r);g.lo[q]=min(g.lo[q],a[q]-w,b[q]-w);g.hi[q]=max(g.hi[q],a[q]+w,b[q]+w);}}
    groups.push(g);return g;};
  const seg=(s,x,y,z)=>{   // how far from one rod; T: where along it
    let t=((x-s[0])*s[3]+(y-s[1])*s[4]+(z-s[2])*s[5])/s[6];const o=t<0?t:t>1?t-1:0;t=t<0?0:t>1?1:t;T=t;const a=x-s[0]-s[3]*t,b=y-s[1]-s[4]*t,c=z-s[2]-s[5]*t,n=b*s[8]+c*s[9],e=o*s[16],rn=n>0?s[12]+(s[13]-s[12])*t:s[14]+(s[15]-s[14])*t,rx=s[10]+(s[11]-s[10])*t,rc=o<0?s[23]?rn:s[17]:s[24]?rn:s[18],k=sqrt((a/rx)**2+(n/rn)**2+(e/rc)**2);
    return k<.02?-min(rn,rx):sqrt(a*a+n*n+e*e)*(1-1/k);};let T=0;
  const one=(g,x,y,z)=>{let d=1e9;for(const s of g.seg){const a=x-s[25],b=y-s[26],c=z-s[27],R=s[28]+d;if(a*a+b*b+c*c>R*R)continue;const e=seg(s,x,y,z);if(e<d)d=e;}return d;};   // (the last four numbers of a rod: a ball round it; farther than what was found already: not asked)
  const soft=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;};
  const field=(x,y,z,l=groups)=>{x=abs(x);let d=1e9;for(const g of l){
    // Too far from its box to matter: no need to ask its rods.
    const p=g.lo,q=g.hi,a=max(p[0]-x,x-q[0],p[1]-y,y-q[1],p[2]-z,z-q[2]);if(a>(g.cut?g.k-d:d+g.k))continue;const e=one(g,x,y,z);d=g.cut?-soft(-d,e,g.k):soft(d,e,g.k);}return d;};

  // The trunk: from the croup to the breast.
  rods(.06,.05,[[1.315,-.70,.150,.150,.150,0,'pelvis'],[1.285,-.50,.265,.235,.225,0,'pelvis'],[1.245,-.28,.292,.265,.258,0,'pelvis'],[1.205,-.05,.292,.315,.285,0,'loin'],[1.195,.16,.318,.345,.278,0,'chest'],[1.205,.36,.372,.365,.225,0,'chest'],[1.215,.54,.275,.305,.180,0,'chest'],[1.215,.69,.170,.175,.140,0,'chest']],{parts:3});
  // Withers: a narrow ridge.
  rods(.09,.05,[[1.44,.10,.075,.08,.055,0,'chest'],[1.50,.32,.095,.10,.050,0,'chest'],[1.485,.50,.085,.10,.055,0,'chest']]);
  // Neck: deep at the shoulders, lean at the head, its crest a long bow.
  rods(.15,.055,[[1.300,.530,.265,.235,.132,0,'chest'],[1.435,.695,.225,.192,.108,0,'neck1'],[1.580,.815,.192,.155,.088,0,'neck2'],[1.715,.925,.152,.128,.076,0,'neck3'],[1.835,1.015,.108,.108,.068,0,'neck3'],[1.885,1.06,.085,.090,.062,0,'head']]);
  // Head: brow, long nose, soft muzzle; the round cheek and the jaw below.
  const dir=[-.755,.656],hd=(t,n)=>[1.895+dir[0]*t+.656*n,1.075+dir[1]*t+.755*n];
  const hs=(t,f,b,w,n=0)=>[...hd(t,n),f,b,w,0,'head'];
  rods(.035,.05,[hs(0,.068,.070,.066),hs(.09,.074,.085,.082),hs(.19,.070,.088,.080),hs(.30,.060,.078,.060),hs(.41,.050,.064,.050),hs(.50,.047,.056,.053),hs(.565,.041,.047,.050),hs(.605,.026,.031,.036)],{cap:.7});
  const cheek=(t,n,r,w,x)=>[...hd(t,n),r,r,w,x,'head'];
  rods(.05,.05,[cheek(.115,-.078,.090,.036,.040),cheek(.185,-.090,.084,.034,.038)],{side:1});   // cheek
  rods(.035,.05,[cheek(.26,-.075,.040,.024,.026),cheek(.42,-.045,.028,.020,.016)],{side:1});   // jawbone
  rods(.025,.05,[cheek(.120,.022,.024,.018,.066),cheek(.170,.018,.020,.016,.066)],{side:1});   // the bone over the eye
  rods(.025,.05,[cheek(.20,-.010,.016,.012,.066),cheek(.32,-.014,.011,.008,.050)],{side:1});   // the ridge below it
  rods(.022,.05,[cheek(.500,.018,.026,.020,.036),cheek(.548,.004,.025,.019,.036)],{side:1});   // nostrils
  rods(.035,.05,[cheek(.580,-.018,.026,.028,.012),cheek(.545,-.050,.024,.028,.010)],{side:1});   // lips and chin
  // Shoulder: the blade, the point of the shoulder, the breast.
  rods(.09,.045,[[1.43,.40,.085,.110,.055,.120,'bladeL'],[1.26,.555,.115,.130,.075,.135,'bladeL'],[1.10,.680,.105,.125,.082,.140,'armL']],{side:1});
  rods(.11,.045,[[1.17,.715,.075,.080,.075,.080,'armL'],[1.05,.665,.080,.090,.070,.092,'armL']],{side:1});
  rods(.07,.045,[[1.17,.42,.110,.120,.066,.165,'armL'],[1.02,.435,.105,.105,.070,.158,'armL'],[.935,.450,.070,.070,.058,.150,'foreL']],{side:1});   // the big muscle behind the shoulder, down to the elbow
  // Foreleg: muscle above, bone and sinew below.
  rods(.06,.030,[[1.03,.590,.100,.115,.070,.145,'armL'],[.925,.515,.078,.088,.066,.146,'foreL'],[.80,.496,.066,.062,.055,.143,'foreL'],[.655,.499,.046,.045,.041,.138,'foreL'],[.550,.505,.036,.038,.034,.135,'foreL'],[.505,.512,.040,.036,.038,.135,'kneeL'],[.455,.512,.038,.040,.038,.134,'kneeL'],[.405,.507,.028,.036,.027,.133,'shankL'],[.300,.503,.023,.036,.0215,.131,'shankL'],[.215,.501,.026,.038,.024,.130,'shankL'],[.172,.503,.031,.038,.031,.130,'pastL'],[.135,.522,.026,.028,.027,.130,'pastL'],[.095,.552,.028,.030,.034,.130,'hoofL'],[.075,.560,.034,.034,.040,.130,'hoofL']],{side:1,parts:2});
  // Hindquarters: croup, thigh, the long muscles down to the gaskin.
  rods(.10,.055,[[1.435,-.30,.085,.12,.090,.120,'pelvis'],[1.400,-.50,.125,.15,.110,.115,'pelvis'],[1.300,-.68,.120,.13,.095,.095,'pelvis']],{side:1});
  rods(.08,.055,[[1.260,-.520,.180,.215,.120,.125,'thighL'],[1.110,-.460,.165,.215,.112,.145,'thighL'],[.970,-.390,.115,.175,.086,.155,'thighL']],{side:1});
  rods(.07,.055,[[1.290,-.735,.095,.095,.080,.085,'pelvis'],[1.120,-.715,.095,.090,.082,.110,'thighL'],[.950,-.625,.085,.080,.066,.130,'thighL'],[.820,-.560,.060,.060,.050,.138,'gaskinL']],{side:1});
  rods(.06,.045,[[1.040,-.300,.055,.10,.070,.170,'thighL'],[.945,-.310,.050,.08,.066,.168,'gaskinL']],{side:1});   // stifle
  rods(.05,.032,[[.960,-.375,.085,.120,.074,.160,'gaskinL'],[.840,-.455,.074,.094,.064,.152,'gaskinL'],[.720,-.545,.050,.060,.046,.142,'gaskinL'],[.630,-.612,.040,.046,.038,.134,'gaskinL'],[.575,-.645,.044,.056,.040,.130,'hockL'],[.510,-.650,.042,.050,.038,.128,'hockL'],[.440,-.648,.033,.042,.029,.126,'hockL'],[.320,-.646,.026,.038,.0235,.125,'hockL'],[.225,-.646,.028,.040,.026,.125,'hockL'],[.178,-.643,.033,.040,.033,.125,'hpastL'],[.138,-.624,.027,.029,.028,.125,'hpastL'],[.096,-.597,.029,.030,.035,.125,'hhoofL'],[.075,-.590,.034,.034,.040,.125,'hhoofL']],{side:1,parts:2});
  rods(.035,.030,[[.800,-.572,.030,.022,.020,.138,'gaskinL'],[.700,-.642,.034,.022,.017,.132,'gaskinL'],[.622,-.698,.034,.022,.019,.130,'hockL'],[.545,-.695,.030,.018,.018,.129,'hockL']],{side:1});   // the great sinew and the point of the hock
  // Hollows: before the shoulder, behind the elbow muscle, the flank, over the eye, the nostril, the mouth.
  rods(.085,.05,[[1.20,.775,.012,.012,.012,.196,'chest'],[1.44,.585,.012,.012,.012,.184,'chest']],{side:1,cut:1});
  rods(.07,.05,[[1.22,-.645,.010,.010,.010,.264,'thighL'],[.96,-.540,.010,.010,.010,.252,'thighL']],{side:1,cut:1});
  rods(.07,.05,[[1.30,.375,.010,.010,.010,.274,'chest'],[1.05,.335,.010,.010,.010,.270,'chest']],{side:1,cut:1});
  rods(.075,.05,[[1.17,.875,.010,.010,.010,0,'chest'],[1.03,.845,.010,.010,.010,0,'chest'],[.93,.760,.010,.010,.010,0,'chest']],{cut:1});
  rods(.05,.05,[[1.35,-.17,.045,.06,.030,.300,'loin'],[1.18,-.22,.045,.06,.030,.315,'loin']],{side:1,cut:1});
  rods(.028,.05,[cheek(.055,.026,.010,.010,.096),cheek(.080,.024,.010,.010,.098)],{side:1,cut:1});
  rods(.014,.05,[cheek(.518,.012,.013,.012,.062),cheek(.550,.000,.012,.012,.058)],{side:1,cut:1});

  // ---------- its skin as triangles, by a net of small cells: fine at the head and across the legs, coarse along the back. size: how coarse ----------
  const grid=(a,b,h)=>{const l=[a];while(l[l.length-1]<b)l.push(l[l.length-1]+h(l[l.length-1]));return new Float64Array(l);};
  // f: field (x, y, z, groups), c: how coarse, half: only its left side is worked out, the right one is its picture in a mirror.
  const net=(f,gx,gy,gz,list,half)=>{
    const X=gx.length,Y=gy.length,Z=gz.length,v=new Float32Array(X*Y*Z).fill(NaN),id=new Int32Array(X*Y*Z).fill(-1),pos=[],idx=[],B=4,on=[];
    for(let k=0;k<Z-1;k+=B)for(let j=0;j<Y-1;j+=B)for(let i=0;i<X-1;i+=B){const I=min(X-1,i+B),J=min(Y-1,j+B),K=min(Z-1,k+B),x=(gx[i]+gx[I])/2,y=(gy[j]+gy[J])/2,z=(gz[k]+gz[K])/2,h=hypot(gx[I]-gx[i],gy[J]-gy[j],gz[K]-gz[k])/2;
      const l=list?list.filter(g=>x+h>g.lo[0]-.12&&x-h<g.hi[0]+.12&&y+h>g.lo[1]-.12&&y-h<g.hi[1]+.12&&z+h>g.lo[2]-.12&&z-h<g.hi[2]+.12):null;if(list&&!l.length)continue;if(abs(f(x,y,z,l))>(half?h*1.25+.008:h*1.8+.02))continue;on.push([i,j,k,I,J,K,l]);
      for(let c=k;c<=K;c++)for(let b=j;b<=J;b++)for(let a=i;a<=I;a++){const o=(c*Y+b)*X+a;if(v[o]!==v[o])v[o]=f(gx[a],gy[b],gz[c],l);}}
    const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];const lists=[];
    for(const [i,j,k,I,J,K,l] of on)for(let c=k;c<K;c++)for(let b=j;b<J;b++)for(let a=i;a<I;a++){const o=(c*Y+b)*X+a,q=[0,1,2,3,4,5,6,7].map(m=>v[o+(m&1)+(m>>1&1)*X+(m>>2)*X*Y]);let s=0;for(let m=0;m<8;m++)if(q[m]<0)s++;if(!s||s===8)continue;
      let n=0,x=0,y=0,z=0;for(const [p,r] of E)if(q[p]<0!==q[r]<0){const t=q[p]/(q[p]-q[r]);n++;const m=(a,b,e)=>a+(b-a)*e;x+=m(p&1,r&1,t);y+=m(p>>1&1,r>>1&1,t);z+=m(p>>2,r>>2,t);}x/=n;y/=n;z/=n;id[o]=pos.length/3;pos.push(gx[a]+(gx[a+1]-gx[a])*x,gy[b]+(gy[b+1]-gy[b])*y,gz[c]+(gz[c+1]-gz[c])*z);lists.push(l);}
    for(const [i,j,k,I,J,K] of on)for(let c=k;c<K;c++)for(let b=j;b<J;b++)for(let a=i;a<I;a++){const o=(c*Y+b)*X+a,s=v[o]<0;
      for(const [d,u,w] of [[1,X,X*Y],[X,X*Y,1],[X*Y,1,X]]){if(d===1&&a+1>=X||s===v[o+d]<0)continue;const q=[id[o-u-w],id[o-w],id[o],id[o-u]];if(q.some(e=>e===undefined||e<0))continue;if(!s)q.reverse();idx.push(q[0],q[1],q[2],q[0],q[2],q[3]);}}
    return {pos,idx,lists};};
  // Moves each point onto the skin and gives it its normal and how open it lies (0 in a fold .. 1).
  const finish=(m,f,half)=>{const n=m.pos.length/3,nor=new Float32Array(n*3),open=new Float32Array(n),e=.004,P=m.pos;for(let i=0;i<n;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2],a,b,c;const l=m.lists[i],mid=half&&x<1e-6;for(let r=0;r<2;r++){const d=f(x,y,z,l),q=r?2*e:e;a=f(x+e,y,z,l)-(r?f(x-e,y,z,l):d);b=f(x,y+e,z,l)-(r?f(x,y-e,z,l):d);c=f(x,y,z+e,l)-(r?f(x,y,z-e,l):d);const h=hypot(a,b,c)||1;a/=h;b/=h;c/=h;const k=max(-.012,min(.012,d*min(1,q/h)));x-=a*k;y-=b*k;z-=c*k;}
      if(mid){x=0;a=0;const h=hypot(b,c)||1;b/=h;c/=h;}P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;nor[i*3]=a;nor[i*3+1]=b;nor[i*3+2]=c;let o=1;for(const [h,w] of [[.03,.55],[.08,.45],[.17,.35]])o-=w*max(0,min(1,1-f(x+a*h,y+b*h,z+c*h,l)/h));open[i]=max(.08,o);}
    m.nor=nor;m.open=open;return m;};
  // Which bones a spot of the skin follows: [[bone, share] x 4].
  const other=A.earR-A.earL,right=b=>{const n=G.NAMES[b];return n===undefined?b===KNEE?KNEE+1:b:/L$/.test(n)?A[n.slice(0,-1)+'R']:b;};
  const KNEE=G.NAMES.length;for(const g of groups)for(const s of g.seg){if(s[19]===undefined)s[19]=KNEE;if(s[20]===undefined)s[20]=KNEE;}   // kneeL, kneeR: two bones more, half way between forearm and shank, so that the bent knee keeps its shape
  const follow=(x,y,z)=>{const w=new Map(),X=x<0?-1:1,put=(b,k)=>w.set(b,(w.get(b)||0)+k);x=abs(x);
    for(const g of groups){if(g.cut||y<g.lo[1]-.25||y>g.hi[1]+.25||z<g.lo[2]-.25||z>g.hi[2]+.25)continue;for(const m of g.side?[1,-1]:[1]){if(m<0&&x>.12)continue;let best=1e9,b0,b1,t;for(const s of g.seg){const d=seg(s,x*m,y,z);if(d<best){best=d;b0=s[19];b1=s[20];t=s[21]+(s[22]-s[21])*T;}}
      const k=exp(-max(best,-.10)/g.s*1.15);t=cl((t-.15)/.7);t=t*t*(3-2*t);const f=b=>!g.side||m*X>0?b:right(b);if(k>1e-5){put(f(b0),k*(1-t));put(f(b1),k*t);}}}
    const l=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),s=l.reduce((a,e)=>a+e[1],0)||1;while(l.length<4)l.push([0,0]);return l.map(([b,k])=>[b,k/s]);};
  // From outside towards a spot: where the skin is met.
  const hit=(from,to)=>{const d=to.map((v,i)=>v-from[i]),L=hypot(...d),u=d.map(v=>v/L);let t=0;for(let i=0;i<60;i++){const p=u.map((v,j)=>from[j]+v*t),f=field(...p);if(f<.0008||t>L)return p;t+=max(.0008,f*.7);}return u.map((v,j)=>from[j]+v*t);};
  return {groups,field,net,finish,follow,hit,grid,KNEE,hd,right};
})();

// Soft lumps in a cube of 64 x 64 x 64 with their slopes (rgb) and height (a), without an edge.
const horseGrain=()=>{
  const N=64,C=16,half=THREE.DataUtils.toHalfFloat,d=new Uint16Array(N*N*N*4),h=new Float32Array(C*C*C),F=[],G=[],I=[];let k=7,o=0;for(let i=0;i<h.length;i++){k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;h[i]=((t^t>>>14)>>>0)/4294967296;}
  for(let a=0;a<N;a++){const x=(a+.5)*C/N,t=x%1;I.push(Math.floor(x));F.push(t*t*t*(t*(t*6-15)+10));G.push(30*t*t*(t*(t-2)+1));}
  for(let c=0;c<N;c++)for(let b=0;b<N;b++)for(let a=0;a<N;a++){const X=I[a],Y=I[b]*16,Z=I[c]*256,X1=X+1&15,Y1=Y+16&240,Z1=Z+256&3840,u=F[a],v=F[b],w=F[c],a0=h[Z+Y+X],b0=h[Z+Y+X1]-a0,a1=h[Z+Y1+X],b1=h[Z+Y1+X1]-a1,a2=h[Z1+Y+X],b2=h[Z1+Y+X1]-a2,a3=h[Z1+Y1+X],b3=h[Z1+Y1+X1]-a3,p0=a0+b0*u,p1=a1+b1*u,p2=a2+b2*u,p3=a3+b3*u,q0=p0+(p1-p0)*v,q1=p2+(p3-p2)*v,s0=b0+(b1-b0)*v,s1=b2+(b3-b2)*v;
    d[o++]=half((s0+(s1-s0)*w)*G[a]);d[o++]=half((p1-p0+(p3-p2-p1+p0)*w)*G[b]);d[o++]=half((q1-q0)*G[c]);d[o++]=half(q0+(q1-q0)*w);}
  const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=4;t.needsUpdate=true;return t;
};

// look: the level's stone look (level.look: U, common with haze(colour, place), lightsGLSL with lamps(place, normal)). ground(x, z): what its hoofs come down on.
function windHorse({look,ground,seed=1,quick=.92}={}){
  const {abs,max,min,hypot,sqrt,exp,sin,cos,PI,floor,round}=Math,TAU=2*PI,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,G=horseGait,A=G.AT,H=horseBody,V3=THREE.Vector3,V4=THREE.Vector4;
  let sd=seed*991+7;const rnd=(a=0,b=1)=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const group=new THREE.Group(),BONES=G.NAMES.length+2,EYE=H.hd(.148,.004),NOSE=H.hd(.530,.006),at2=q=>q.map(v=>v.toFixed(4)).join();
  // (The wind hardly touches the ground.)
  const life=G.make({quick,heavy:.35,float:1.75,stiff:.8,nod:1.15,alive:1.2,seed}),S=life.S;if(ground)S.ground=ground;life.settle();
  const U={...look.U,grainMap:{value:horseGrain()},joints:{value:Array.from({length:BONES},()=>new THREE.Matrix4())},born:{value:1},pace:{value:0},clock:{value:0},near:{value:0}};
  // born: how much of it is there (0..1). pace: 1 at a gallop. near: you sit on it: what is before your eyes is thinner.
  const SKIN=`attribute vec4 bone,share,info;uniform mat4 joints[${BONES}];uniform float born,pace,clock;mat4 bent(){return joints[int(bone.x+.5)]*share.x+joints[int(bone.y+.5)]*share.y+joints[int(bone.z+.5)]*share.z+joints[int(bone.w+.5)]*share.w;}\n`;
  const LIGHT=`precision highp sampler3D;uniform sampler3D grainMap;uniform float near;${look.common}${look.lightsGLSL}
    vec4 grain(vec3 p){return texture(grainMap,p/16.);}
    vec3 day(vec3 p,vec3 N){return ${look.U.night?'(1.+1.15*smoothstep(.35,.85,night))*':''/* NIGHT: dust drinks the moonlight: one finds it in the dark */}(mix(vec3(.40,.42,.38),vec3(.62,.68,.74),N.y*.5+.5)+lamps(p,N)*.80);}
    // Dust, pale to brown.
    vec3 dust(float k){return mix(vec3(.60,.50,.35),vec3(.98,.92,.76),k);}\n`;
  const material=(vertexShader,fragmentShader,o={})=>new THREE.ShaderMaterial({vertexShader,fragmentShader:LIGHT+fragmentShader,...o,uniforms:{...U,...o.uniforms}});
  const MIST={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};

  // ---------- parts laid together into one mesh ----------
  const sack=()=>{const p=[],n=[],b=[],s=[],f=[],x=[],q=[],z=[];return {p,n,b,s,f,x,q,z,
    point(P,N,F,I,Q,Z){if(Z)z.push(...Z);p.push(...P);n.push(...N);for(const [e,k] of F){b.push(e);s.push(k);}f.push(...I);if(Q)q.push(...Q);return p.length/3-1;},
    // A sheet of m x k cells: at(u,v) gives the place; ring: closed along u.
    sheet(m,k,at,F,I,{flip=false,Q}={}){const o=p.length/3,e=1e-3;for(let j=0;j<=k;j++)for(let i=0;i<=m;i++){const u=i/m,v=j/k,c=at(u,v),w=min(.985,max(.015,v)),a1=at(u+e,w),a0=at(u-e,w),b1=at(u,w+e),b0=at(u,w-e),d=[0,1,2].map(r=>a1[r]-a0[r]),g=[0,1,2].map(r=>b1[r]-b0[r]);let N=[d[1]*g[2]-d[2]*g[1],d[2]*g[0]-d[0]*g[2],d[0]*g[1]-d[1]*g[0]];const l=(hypot(...N)||1)*(flip?-1:1);N=N.map(w=>w/l);this.point(c,N,typeof F==='function'?F(c,u,v):F,typeof I==='function'?I(u,v,c):I,typeof Q==='function'?Q(u,v,c):Q);}
      for(let j=0;j<k;j++)for(let i=0;i<m;i++){const a=o+j*(m+1)+i,c=a+m+1;flip?x.push(a,c,a+1,a+1,c,c+1):x.push(a,a+1,c,a+1,c+1,c);}},
    done(){const g=new THREE.BufferGeometry();for(const [k,v,w] of [['position',p,3],['normal',n,3],['bone',b,4],['share',s,4],['info',f,4],['piece',q,4],['size',z,2]])if(v.length)g.setAttribute(k,new THREE.Float32BufferAttribute(v,w));g.setIndex(x);return g;}};};
  const tie=n=>{const b=n==='kneeL'?H.KNEE:n==='kneeR'?H.KNEE+1:A[n];return [[b,1],[0,0],[0,0],[0,0]];};

  // Its skin: the thin veil. rough: how coarse.
  const skin=(to,mat,rough=1,F=H.field,more)=>{const h=rough,gx=H.grid(-.007*h,.36,x=>(x<.17?.014:.017)*h),gy=H.grid(-.02,2.03,y=>(y<.62?.027:y<1.42?.026:.0142)*h),gz=H.grid(-.95,1.56,z=>(z>1.04?.0122:z>.40&&z<.74||z<-.46?.0175:.027)*h),m=H.finish(H.net(F,gx,gy,gz,H.groups,1),F,1),P=m.pos,n=P.length/3,twin=new Int32Array(n),first=to.p.length/3;
    for(let i=0;i<n;i++){const q=[P[i*3],P[i*3+1],P[i*3+2]];to.point(q,m.nor.slice(i*3,i*3+3),H.follow(...q),[mat,m.open[i],0,0],...(more?more(q):[]));}
    for(let i=0;i<n;i++){if(P[i*3]<1e-6){twin[i]=first+i;continue;}const q=[-P[i*3],P[i*3+1],P[i*3+2]];twin[i]=to.point(q,[-m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]],H.follow(...q),[mat,m.open[i],0,0],...(more?more(q):[]));}
    for(let i=0;i<m.idx.length;i+=3){const [a,b,c]=[m.idx[i],m.idx[i+1],m.idx[i+2]];to.x.push(first+a,first+b,first+c,twin[a],twin[c],twin[b]);}};
  // Hoof: a cut cone, longer at the toe. Ear: a pointed leaf, rolled at its foot.
  const hoof=(to,mat,F,Q)=>{for(const name of ['hoof','hhoof'])for(const l of ['L','R']){const c=G.REST[name+l],back=name==='hhoof',W=back?.052:.056,Z=back?.064:.062,at=(u,v0)=>{const top=max(.03,min(1,v0*8)),v=max(0,(v0-.125)/.875),a=u*TAU,s=sin(a),c1=cos(a),toe=max(0,c1),r=v<.8?mix(.80,1,v/.8):1,y=v<.8?mix(.086,.004,v/.8)+(1-v/.8)*(-.012*(1-c1)):.004,k=(v<.8?1:1-(v-.8)/.2)*top;return [c[0]+s*W*r*k,y,c[2]+(c1*Z*r+toe*.016*min(1,v/.8)-(1-r)*.10+.006)*k];};to.sheet(16,8,at,F||tie(name+l),(u,v)=>[mat,.55+.4*v,v,u],{flip:true,Q});}};
  const ears=(to,mat,Q)=>{for(const [l,m] of [['L',1],['R',-1]]){const c=G.REST['ear'+l];for(const side of [0,1])to.sheet(8,9,(u,v)=>{const w=(u-.5)*2,wide=.039*sin(PI*min(1,.30+.70*v))**.8*(1-.15*v)*(v>.96?.35:1)+.001,roll=mix(1.9,.75,ease(0,.8,v)),a=w*roll,th=side?.0045:0,R=wide/sin(min(1.5,roll*.8));const X=sin(a)*R*(1-th/R),Y=v*.150-.014,Z=-cos(a)*R+R*.6-(side?-1:1)*0+(side?th*1.5*cos(a):0)-.022*v*v-.012*v;return [c[0]+m*(X*.92+.010*v+.012*v*v*0),c[1]+Y,c[2]+Z];},tie('ear'+l),(u,v)=>[side?mat+.4:mat,side?.25+.5*v:1-.1*v,v,u],{flip:(m>0)!==(side===1),Q});}};
  // ---------- hair: mane, forelock, tail: single strips that follow a few hanging threads (moved below: weight, wind, the jolt of the gallop) ----------
  const MANE=7,DEEP=4,TAIL=9,N1=MANE*DEEP+TAIL,threads={value:Array.from({length:N1},()=>new V4())},crest=u=>{   // the crest from between the ears (0) to the withers (1)
    const k=[[1.965,1.075],[1.945,.985],[1.880,.885],[1.785,.775],[1.690,.665],[1.615,.545],[1.578,.440]],s=cl(u)*(k.length-1),i=min(k.length-2,floor(s)),t=s-i;return [mix(k[i][0],k[i+1][0],t),mix(k[i][1],k[i+1][1],t)];};
  const crestAt=u=>{const [y,z]=crest(u);return H.hit([0,y+.10,z-.06],[0,y-.2,z+.12]);};
  const hair=(o)=>{const seg=o.seg||7,g=new THREE.InstancedBufferGeometry(),p=[],x=[];for(let i=0;i<=seg;i++)p.push(-1,i/seg,0,1,i/seg,0);for(let i=0;i<seg;i++){const a=i*2;x.push(a,a+1,a+2,a+1,a+3,a+2);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(x);
    const root=[],how=[],b=[],s=[],n=o.mane+o.tail;for(let i=0;i<n;i++){const m=i<o.mane;let q,u,F;
      if(m){u=(i+rnd())/o.mane;const c=crestAt(u),w=rnd(-1,1)*(o.broad||.016)*(u<.07?1.3:1);q=[c[0]+w,c[1]-abs(w)*.4-.006,c[2]];F=H.follow(...q);root.push(...q,u);how.push(o.long*rnd(.72,1.12)*(u<.055?.46*(o.lock||1):mix(.32,1,ease(.05,.45,u)))*mix(.62,1,ease(1.02,.80,u)),o.wide*rnd(.6,1.3),rnd(),u<.055?1:0);}
      else{const v=rnd(),a=rnd(0,TAU),r=sqrt(rnd())*.030;q=[sin(a)*r,1.425-.10*v+cos(a)*r*.8,-.800-.055*v];F=[[A.pelvis,1],[0,0],[0,0],[0,0]];root.push(...q,2+v);how.push(o.tailLong*rnd(.62,1.08),o.wide*rnd(.8,1.7),rnd(),0);}
      for(const [e,k] of F){b.push(e);s.push(k);}}
    for(const [k,v] of [['root',root],['how',how],['bone',b],['share',s]])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(v),4));g.instanceCount=n;
    const vert=`attribute vec4 root,how,bone,share;uniform mat4 joints[${BONES}];uniform vec4 threads[${N1}];uniform float born,pace,clock;varying vec3 vW,vN,vT;varying vec4 vH;
      vec3 thread(int from,int n,float t){float s=clamp(t,0.,.999)*float(n-1);int i=int(s);float f=s-float(i);vec3 a=threads[from+max(0,i-1)].xyz,b=threads[from+i].xyz,c=threads[from+i+1].xyz,d=threads[from+min(n-1,i+2)].xyz;return .5*((2.*b)+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f);}
      vec3 lie(vec3 r,float t){float h=how.z*6.2832;vec3 o;
        if(root.w<1.5){float s=root.w*${MANE-1}.,f=fract(min(s,${MANE-1}.-.001));int i=int(min(s,${MANE-1}.-.001))*${DEEP};float k=how.x/${o.long.toFixed(3)};o=mix(thread(i,${DEEP},t*min(1.,k))-threads[i].xyz,thread(i+${DEEP},${DEEP},t*min(1.,k))-threads[i+${DEEP}].xyz,f)*max(1.,k);
          o+=(vec3(sin(h*3.),cos(h*5.),sin(h*7.))*.035+vec3(sin(clock*7.+h*9.+t*5.),sin(clock*9.+h*5.+t*6.),0.)*.014*pace)*t*t*${(o.loose||1).toFixed(2)};}
        else{float v=root.w-2.,k=how.x/${o.tailLong.toFixed(3)};int i=${MANE*DEEP};float a=v*.16;o=(thread(i,${TAIL},a+t*(1.-a)*min(1.,k*.98))-thread(i,${TAIL},a));
          float w=sin(3.1416*min(1.,t*1.05))*.075+t*.05;o+=vec3(sin(h*3.)*w,cos(h*5.)*w*.6,cos(h*7.)*w*.8)*${(o.loose||1).toFixed(2)}+vec3(sin(clock*6.+h*9.-t*6.),sin(clock*8.+h*5.-t*7.),0.)*.03*pace*t*t;}
        return r+o;}`;
    const main=`void main(){mat4 M=joints[int(bone.x+.5)]*share.x+joints[int(bone.y+.5)]*share.y+joints[int(bone.z+.5)]*share.z+joints[int(bone.w+.5)]*share.w;vec3 r=(modelMatrix*(M*vec4(root.xyz,1.))).xyz;float t=position.y;vec3 c=lie(r,t),d=normalize(lie(r,t+.06)-lie(r,t-.03)+1e-5);
      vec3 V=normalize(cameraPosition-c),side=normalize(cross(d,V)+1e-5),flat1=normalize(cross(d,vec3(sin(how.z*40.),.3,cos(how.z*40.))));side=normalize(mix(side,flat1*sign(dot(flat1,side)),.35));float w=how.y*(${o.shape||'(.70+.6*t)*(1.-pow(t,2.4))'})*smoothstep(.80,1.,born-t*.12+.10*step(1.,born));
      vW=c+side*position.x*w;vT=d;vN=normalize(cross(side,d));if(dot(vN,V)<0.)vN=-vN;vN=normalize(vN+side*position.x*.55);vH=vec4(t,how.z,root.w,how.w);`;
    const m=new THREE.Mesh(g,material(vert+main+'gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}','uniform float pace,clock;varying vec3 vW,vN,vT;varying vec4 vH;void main(){'+o.paint+'}',{...MIST,side:THREE.DoubleSide,uniforms:{threads}}));m.frustumCulled=false;m.renderOrder=13;group.add(m);return m;};

  // ---------- dust and bits that each hoof throws up, and small lights: soft round sheets that face you, all in one go ----------
  const PUFFS=340,puffs=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=['spot','look','tint'].map(k=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(PUFFS*4),4);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);return b;});g.instanceCount=0;
    // look: how much, which shape, 0: dust, 1: a light, 2: a crumb of earth or a leaf.
    const m=new THREE.Mesh(g,material(`attribute vec4 spot,look,tint;varying vec2 vU;varying vec4 vK,vC;varying vec3 vW;void main(){vU=position.xy;vK=look;vC=tint;vec3 c=spot.xyz,V=normalize(cameraPosition-c),X=normalize(cross(vec3(0.,1.,0.),V)),Y=cross(V,X);float a=look.w,s=sin(a),k=cos(a);vec2 q=mat2(k,s,-s,k)*position.xy*(look.z>2.5?vec2(1.,.10+.75*abs(sin(a*1.7+look.y*9.))):look.z>1.5?vec2(1.,.55):vec2(1.));vW=c+(X*q.x+Y*q.y)*spot.w;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      `varying vec2 vU;varying vec4 vK,vC;varying vec3 vW;void main(){float r=length(vU);if(r>1.)discard;if(vK.z>1.5){if(vK.z>2.5&&abs(vU.y)>.62*(1.-vU.x*vU.x))discard;gl_FragColor=vec4(haze(vC.rgb*(.75+lamps(vW,vec3(0.,1.,0.))*.75)*(.8+.4*vU.y-.35*smoothstep(.09,.03,abs(vU.y))),vW),1.)*vK.x;return;}if(vK.z>.5){float a=(.75*exp(-r*r*22.)+.36*exp(-r*r*5.))*smoothstep(1.,.5,r)*vK.x;gl_FragColor=vec4(vC.rgb*a,a*.5);return;}
        vec4 n=grain(vec3(vU*1.7,vK.y*9.)),b=grain(vec3(vU*4.1+n.xy*.6,vK.y*5.+3.));float a=vK.x*smoothstep(1.,.15,r+.55*(n.a-.5)+.3*(b.a-.5));vec3 N=normalize(vec3(vU.x,vU.y+.3,.5)+n.xyz*.4);gl_FragColor=vec4(haze(vC.rgb*day(vW,N),vW)*a,a);}`,MIST));m.frustumCulled=false;m.renderOrder=20;group.add(m);
    // The sheets are given in the world: the group's own place is taken off by the shader using none of it.
    const l=[];return {mesh:m,list:l,add(o){if(l.length<100)l.push({age:0,r:rnd(),turn:rnd(0,TAU),...o});},lights:()=>[],step(dt){let n=0;const put=(p,size,a,shape,kind,turn,c)=>{if(n>=PUFFS)return;const o=n*4,A1=g.attributes.spot.array,B1=g.attributes.look.array,C1=g.attributes.tint.array;A1[o]=p[0];A1[o+1]=p[1];A1[o+2]=p[2];A1[o+3]=size;B1[o]=a;B1[o+1]=shape;B1[o+2]=kind;B1[o+3]=turn;C1[o]=c[0];C1[o+1]=c[1];C1[o+2]=c[2];n++;};
      for(let i=l.length-1;i>=0;i--){const e=l[i];e.age+=dt;if(e.age>e.life){l.splice(i,1);continue;}const u=e.age/e.life;if(e.kind===2){e.v[1]-=9.8*dt;for(let j=0;j<3;j++)e.at[j]+=e.v[j]*dt;put(e.at,e.size,1,e.r,2,e.turn+e.age*e.spin,e.tint);}else{for(let j=0;j<3;j++)e.at[j]+=e.v[j]*dt*exp(-e.age*2.2);put([e.at[0],e.at[1]+e.size*.25,e.at[2]],e.size*(.45+1.5*sqrt(u)),e.a*ease(0,.08,u)*(1-ease(.25,1,u)),e.r,0,e.turn+e.age*.3,e.tint);}}
      for(const [p,size,a,c,k=1,turn=0] of this.lights())put(p,size,a,0,k,turn,c);for(const k of ['spot','look','tint'])g.attributes[k].needsUpdate=true;g.instanceCount=n;m.visible=n>0;}};})();
  const beat=(b,o)=>{const F=b.force,s=sin(S.yaw),c=cos(S.yaw),n=round(o.dust*(.4+F*2.4)),q=o.crumbs?round(o.crumbs*F*2.5):0;for(let i=0;i<n;i++)puffs.add({at:[b.at[0]+rnd(-.06,.06),b.at[1]+.02,b.at[2]+rnd(-.06,.06)],v:[rnd(-.6,.6)-s*S.speed*.10,rnd(.1,.6)*F,rnd(-.6,.6)-c*S.speed*.10],size:rnd(.12,.26)*(.5+F)*(o.big||1),a:(o.a||.34)*(.4+.6*F),life:rnd(.6,1.25),tint:o.tint,kind:0});
    for(let i=0;i<q;i++)puffs.add({at:[b.at[0],b.at[1]+.03,b.at[2]],v:[rnd(-.9,.9)-s*rnd(1,3)*F,rnd(1.2,3.0)*F,rnd(-.9,.9)-c*rnd(1,3)*F],size:rnd(.012,.030)*(o.big||1),spin:rnd(-14,14),life:rnd(.4,.75),tint:o.crumb,kind:2});};


  // ---------- the wind itself ----------
  // Streams of air that run over the build of a horse, from its nose to its tail and up its legs, and leave it there; a veil of dust where they turn away from you, so that its outline shows; leaves on their way.
  const made=(()=>{const s=sack();skin(s,0,1.42);hoof(s,0);ears(s,0);
    const way=(p,n)=>{const [x,y,z]=p;let d=y>1.18&&z>.52?(z>1.02&&y+z*1.15>3.02-.0?[0,.62,-.78]:z>1.02?[0,.755,-.656]:[0,-.62,-.78]):y<.93?[0,.965,-.26]:[0,.10*sin(z*5+x*9),-1];const k=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];d=d.map((v,i)=>v-n[i]*k);const l=hypot(...d)||1;return d.map(v=>v/l);};
    const slope=p=>{const e=.006,f=H.field,g=[f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)],l=hypot(...g)||1;return g.map(v=>v/l);};
    const lines=[],P=s.p,count=P.length/3,o0=count;const ribbon=(at,steps,wide,round=0)=>{let p=[...at],lift=rnd(.002,.022)+abs(round)*.010,W=H.follow(...at);const l=[],tw=rnd(-.5,.5),len=rnd(.030,.052);for(let i=0;i<=steps;i++){let n=slope(p),d;const f=H.field(...p),off=p[2]<-.80&&p[1]>.95||p[2]<-.74&&p[1]<=.95&&p[1]>.62;if(!off){p=p.map((v,j)=>v-n[j]*(f-lift));W=H.follow(...p);d=way(p,n);const c=[n[1]*d[2]-n[2]*d[1],n[2]*d[0]-n[0]*d[2],n[0]*d[1]-n[1]*d[0]],k=tw*sin(i*.45+tw*9)+round;d=d.map((v,j)=>v+c[j]*k*.5);}else d=[tw*.12,.02,-1];
        l.push({p:[...p],n,W});p=p.map((v,j)=>v+d[j]*len);lift+=.0011;}lines.push(l);const r=rnd(),b=s.p.length/3;l.forEach((e,i)=>{const q=l[min(steps,i+1)].p,g=l[max(0,i-1)].p,d=q.map((v,j)=>v-g[j]);for(const m of [-1,1])s.point(e.p,e.n,e.W,[1+r*.9,i/steps,m*wide,wide],[...d.map(v=>v/(hypot(...d)||1)),r]);if(i){const a=b+i*2-2;s.x.push(a,a+1,a+2,a+1,a+3,a+2);}});};
    for(let i=0;i<count;i++)s.q.push(0,0,-1,.5);let made1=0,g=0;while(made1<450&&g++<4000){const i=floor(rnd()*count)*3,p=[P[i],P[i+1],P[i+2]],leg=p[1]<.92;if(rnd()>(leg?.36:p[2]>.95?1:.72))continue;made1++;ribbon(p,leg?7:13,rnd(.0022,.0068));}
    // Air that winds round the legs and under the belly, a little off it.
    for(let i=0,k=0;i<230&&k++<6000;){const j=floor(rnd()*count)*3,p=[P[j],P[j+1],P[j+2]],leg=p[1]<.95;if(!leg&&!(p[1]<1.14&&abs(p[2])<.62))continue;i++;ribbon(p,leg?12:11,rnd(.0030,.0085),(rnd()<.5?-1:1)*(leg?rnd(.7,1.9):rnd(.3,.9)));}
    const V=SKIN+`attribute vec4 piece;varying vec3 vW,vN,vP;varying vec4 vI;varying float vR,vC;void main(){mat4 M=bent();vec3 p=(M*vec4(position,1.)).xyz,n=mat3(M)*normal;float st=info.x,t=info.y,r=piece.w,e=1.;vR=r;
        if(st>.95){float a=t*t*pace;p.z-=a*.42;p+=vec3(sin(clock*9.+r*40.-t*5.),cos(clock*11.+r*60.-t*6.),0.)*(.006+.040*a);}
        if(born<1.&&st<.95)e=smoothstep(.52,1.,born);else if(born<1.){float k=clamp(born*1.5-.50*r,0.,1.);e=smoothstep(0.,1.,k);float w=(1.-e)*(7.+3.*r),s=sin(w),c=cos(w),R=1.+(1.-e)*(1.1+1.2*r);p=vec3((p.x*c+p.z*s)*R,mix(.25+1.7*r*born,p.y,e),(-p.x*s+p.z*c)*R);}vC=e;
        vec4 w=modelMatrix*vec4(p,1.);if(st>.95){vec3 d=mat3(modelMatrix)*(mat3(M)*piece.xyz),v=cameraPosition-w.xyz;w.xyz+=normalize(cross(d,v)+1e-6)*info.z*(.35+1.5*sin(3.1416*min(1.,t*1.08+.04)));}
        vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vP=position;vI=info;gl_Position=projectionMatrix*viewMatrix*w;}`;
    const VARY='varying vec3 vW,vN,vP;varying vec4 vI;varying float vR,vC;uniform float born,pace,clock;';
    const b=new THREE.Mesh(s.done(),material(V,VARY+`void main(){vec3 V=normalize(cameraPosition-vW),n=normalize(vN);float a;vec3 c;
        // Behind your eyes and close before them it is thin.
        float close=mix(1.,smoothstep(.25,1.15,length(cameraPosition-vW)),near);
        if(vI.x<.95){   // the veil: dust that streams along the body; where it turns away from you it is thick, and dark against the light
          vec3 q=vP;q.z+=clock*(.55+1.9*pace);if(vP.y<.9)q=vec3(vP.x,vP.y-clock*(.35+1.1*pace),vP.z*2.);vec4 g=grain(q/vec3(.10,.10,.42)),h=grain(q/vec3(.030,.030,.16)+g.xyz*.25);float nv=abs(dot(n,V)),rim=pow(1.-nv,1.7),f=g.a*.55+h.a*.45;
          float head=smoothstep(1.00,1.16,vP.z)*smoothstep(1.40,1.55,vP.y),leg=smoothstep(1.,.7,vP.y),edge=smoothstep(.50,.10,nv+.30*(f-.5));
          float low=max(leg,smoothstep(1.16,1.02,vP.y)*(1.-smoothstep(.55,.75,abs(vP.z))));
          // (Legs and belly: more air than skin: it comes in gusts, and its edge is soft.)
          a=mix((.32+.72*rim)*smoothstep(.24,.56,f+.26*rim)*.92+.11+.40*head,(.10+.62*rim)*smoothstep(.34,.62,f+.20*rim)+.05+.40*smoothstep(.50,.74,f),low);float gone=smoothstep(-.55,-.95,vP.z)*.4;a*=1.-gone;
          vec3 l=day(vW,normalize(n+vec3(0.,.3*(1.-head),0.)));c=dust(.25+.75*f)*l*mix(.90+.2*rim,mix(.62,1.14,smoothstep(-.35,.75,dot(n,normalize(vec3(.45,.75,.2))))),head);
          c=mix(c,vec3(.24,.17,.10)*l,edge*(.55+.27*head-.28*low));a=max(a,edge*(.58+.24*head-.34*low));
          // The head: hollows over the eyes and beside the nose, the eyes themselves, the nostrils.
          if(abs(vP.x)>.018&&vP.y>1.5&&vP.z>1.02){float eye=length(vP.yz-vec2(${at2(EYE)}))/.034,hole=length((vP.yz-vec2(${at2(NOSE)}))*vec2(1.,1.4))/.017,d=max(smoothstep(1.9,.8,eye)*step(.045,abs(vP.x)),smoothstep(1.3,.7,hole));c=mix(c,vec3(.10,.07,.045)*l,d*.88);a=mix(a,.90,d);}
          if(vP.y>1.965){c=mix(dust(.2+.5*f),vec3(.30,.21,.12),smoothstep(.75,.2,nv)*.8)*l*.95;a=max(a,.74);}   // ears
          a*=vC*smoothstep(0.,.25,vC*1.15-.15-f*.4+.1);}
        else{float t=vI.y,run=fract(t*.8-clock*(.9+1.2*pace)*(.7+.6*vR)+vR*7.),dark=step(.80,fract(vR*31.));a=smoothstep(0.,.16,t)*smoothstep(1.,.62,t)*(.22+.78*smoothstep(.0,.35,run)*smoothstep(1.,.5,run))*(.35+.65*fract(vR*13.))*mix(.75,1.,vC)*smoothstep(0.,.08,born);a*=.86*(1.-.72*smoothstep(1.04,1.18,vP.z)*step(1.4,vP.y));
          c=mix(dust(.55+.45*fract(vR*7.)),vec3(.42,.30,.17),dark*.8)*day(vW,normalize(n+vec3(0.,.5,0.)))*1.05;}
        a=min(a,.96)*close;if(a<.004)discard;gl_FragColor=vec4(haze(c,vW)*a,a);}`,MIST));b.frustumCulled=false;b.renderOrder=12;group.add(b);
    const h=hair({mane:460,tail:380,long:.50,tailLong:1.45,wide:.0056,broad:.012,loose:1.5,lock:.55,seg:8,shape:'(.5+1.4*sin(3.1416*min(1.,t*1.05)))',paint:`vec3 N=normalize(vN);float t=vH.x,r=vH.y,run=fract(t*.7-clock*(.8+1.1*pace)*(.7+.5*r)+r*9.),dark=step(.74,fract(r*23.)),a=smoothstep(0.,.06,t)*pow(1.-t,.9)*(.18+.82*smoothstep(.0,.35,run)*smoothstep(1.,.5,run))*(.12+.55*fract(r*13.)*fract(r*13.)+.25*dark);vec3 c=mix(dust(.3+.7*fract(r*7.)),vec3(.42,.30,.17),dark*.7)*day(vW,normalize(N+vec3(0.,.4,0.)));a*=mix(1.,smoothstep(.2,1.,length(cameraPosition-vW))*.8,near);if(a<.004)discard;gl_FragColor=vec4(haze(c,vW)*a,a);`});
    // Leaves: each rides on one of the streams; when that ends it takes another.
    const LEAF=[[.40,.29,.09],[.50,.35,.11],[.25,.33,.09],[.58,.24,.08],[.60,.48,.17]],leaves=Array.from({length:230},()=>({l:lines[floor(rnd()*lines.length)],t:rnd(),v:rnd(.5,1.1),r:rnd(),size:rnd(.012,.024),c:LEAF[floor(rnd()*5)],turn:rnd(0,TAU),off:[rnd(-.05,.05),rnd(-.05,.05),rnd(-.05,.05)]}));for(const f of leaves)f.out=[[0,0,0],0,1,f.c,3,0];   // (the spots are used again every time: nothing to throw away)
    puffs.lights=()=>{const B=U.born.value,e=U.joints.value,run=S.speed/15;const b1=life.bone('head'),r1=G.REST.head,glow=B<.9?[]:[.078,-.078].map(x=>{const v=life.spin(b1.slice(3),[x-r1[0],EYE[0]-r1[1],EYE[1]-r1[2]]);return [life.toWorld([b1[0]+v[0],b1[1]+v[1],b1[2]+v[2]]),.058,1,[1,.70,.28]];});const sy=sin(S.yaw),cy=cos(S.yaw);for(const f of leaves){const n=f.l.length-1,x=f.t*n,i=min(n-1,floor(x)),k=x-i,a=f.l[i],q=f.l[i+1].p,w1=1+f.t*1.5,X=mix(a.p[0],q[0],k)+f.off[0]*w1,Y=mix(a.p[1],q[1],k)+f.off[1]*w1,Z=mix(a.p[2],q[2],k)+f.off[2]*w1;let ox=0,oy=0,oz=-(f.t**2)*.9*run;for(const e1 of a.W){const w=e1[1];if(w<.02)continue;const m=e[e1[0]].elements;ox+=w*(m[0]*X+m[4]*Y+m[8]*Z+m[12]);oy+=w*(m[1]*X+m[5]*Y+m[9]*Z+m[13]);oz+=w*(m[2]*X+m[6]*Y+m[10]*Z+m[14]);}
        if(B<1){const u=ease(0,1,B*1.5-.5*f.r),w=(1-u)*(8+3*f.r)-B*2,c=cos(w),s1=sin(w),R=1+(1-u)*(1.3+1.5*f.r),x2=ox;ox=(x2*c+oz*s1)*R;oy=mix(.15+2.1*f.r*B,oy,u);oz=(-x2*s1+oz*c)*R;}
        const o=f.out;o[0][0]=S.x+ox*cy+oz*sy;o[0][1]=S.y+oy;o[0][2]=S.z-ox*sy+oz*cy;o[1]=f.size*ease(0,.1,f.t)*ease(1,.85,f.t)*ease(0,.12,B);o[5]=f.turn+S.time*(3+4*f.r);glow.push(o);}return glow;};
    return {step(dt){const v=.55+1.5*S.speed/15;for(const f of leaves){f.t+=dt*v*f.v;if(f.t>1){f.t=0;f.l=lines[floor(rnd()*lines.length)];}}
        if(U.born.value>.6)for(const q of S.beats)beat(q,{dust:1.4,crumbs:.4,big:1.5,a:.30,tint:[.86,.76,.56],crumb:LEAF[floor(rnd()*5)]});},
      // Dust and leaves that whirl round where it comes or goes.
      whirl(n){for(let i=0;i<n;i++){const a=rnd(0,TAU),r=rnd(.6,2.2);puffs.add({at:[S.x+sin(a)*r,S.y+rnd(.05,1.2),S.z+cos(a)*r],v:[cos(a)*3.2,rnd(.3,1.5),-sin(a)*3.2],size:rnd(.3,.6),a:.30,life:rnd(.8,1.6),tint:[.86,.76,.56],kind:0});}}};})();

  // ---------- threads: small weights on strings, pulled by weight and wind; for the mane, the forelock and the tail ----------
  const hang=[];{const long=.50,add=(n,len,root,first,o)=>hang.push({n,len:len/(n-1),root,first,p:Array.from({length:n},()=>[0,0,0]),v:Array.from({length:n},()=>[0,0,0]),was:Array.from({length:n},()=>[0,0,0]),...o});
    for(let i=0;i<MANE;i++){const u=i/(MANE-1),c=crestAt(u),f=H.follow(...c),l=long;add(DEEP,l,{at:c,f,dir:i?[.95,.12,-.12]:[.12,-.75,.75]},i*DEEP,{lock:i===0,u});}
    add(TAIL,1.45,{at:[0,1.425,-.800],f:tie('pelvis'),dir:[0,-.10,-1]},MANE*DEEP,{tail:true});}
  const mats=U.joints.value,tmp=new V3(),tq=new THREE.Quaternion(),one=new V3(1,1,1),v4=new THREE.Matrix4(),v5=new THREE.Matrix4();
  const spot=(at,f)=>{const o=[0,0,0];for(const [b,k] of f){if(!k)continue;const e=mats[b].elements;for(let i=0;i<3;i++)o[i]+=k*(e[i]*at[0]+e[i+4]*at[1]+e[i+8]*at[2]+e[i+12]);}return life.toWorld(o);},aim=(d,f)=>{const e=mats[f[0][0]].elements,w=[0,1,2].map(i=>e[i]*d[0]+e[i+4]*d[1]+e[i+8]*d[2]),c=cos(S.yaw),s=sin(S.yaw);return [w[0]*c+w[2]*s,w[1],-w[0]*s+w[2]*c];};
  let still=true,wasX=0,wasZ=0;const wind=[1.6,0,-.7],swing=dt=>{const T=S.time,P=b=>{const q=life.bone(b);return life.toWorld(q);},brow=(()=>{const b=life.bone('head'),v=life.spin(b.slice(3),[0,-.21,.19]);return life.toWorld([b[0]+v[0],b[1]+v[1],b[2]+v[2]]);})(),neck=[P('neck1'),P('neck2'),P('neck3'),P('head'),brow],n=still?90:2,h=still?1/60:dt/2;
    const vb=[sin(S.yaw)*S.speed,0,cos(S.yaw)*S.speed],gust=[wind[0]+1.2*sin(T*.7)+.8*sin(T*1.9),0,wind[2]+.9*sin(T*.9+1)];
    // They are reckoned as seen from the horse: first they all come along with it, then the air that meets it blows through them.
    const mx=S.x-wasX,mz=S.z-wasZ;wasX=S.x;wasZ=S.z;if(!still)for(const s of hang)for(const p of s.p){p[0]+=mx;p[2]+=mz;}
    const up=cl(S.speed/9),wild=cl(S.speed/8),free=cl(S.speed/12),sy=sin(S.yaw),cy=cos(S.yaw),gx=gust[0]-vb[0],gz=gust[2]-vb[2],DEEPN=[.21,.17,.135,.088],WIDE=[.128,.102,.088,.075,.070],fall=9.8*.42;
    for(const s of hang){const r=spot(s.root.at,s.root.f);let d=aim(s.tail?[0,mix(-.80,-.30,up),mix(-.60,-1,up)]:s.root.dir,s.root.f);if(s.tail){const f=mix(.60,1,up);d=[d[0]*.35-sy*f*.65,d[1]*.35+mix(-.80,-.30,up)*.65,d[2]*.35-cy*f*.65];}   // the tail is led by the body, little by the swinging croup
      const l=s.len/(hypot(d[0],d[1],d[2])||1),dx=d[0]*l,dy=d[1]*l,dz=d[2]*l,u=s.u||0,K=(s.tail?.15:.085)*.95,fl=free*(s.tail?6:22),damp=exp(-(s.tail?2.2:3)*h),lift=(s.tail?-.02:.24)*S.speed,stiff=[0,1,2,3].map(i=>1-exp(-h*(s.tail?[0,45,9,2][i]:[0,14,3,0][i])*.6));
      if(still)s.p.forEach((p,i)=>{p[0]=r[0]+dx*i*.4;p[1]=r[1]-i*s.len*.9+dy*i*.4;p[2]=r[2]+dz*i*.4;s.v[i].fill(0);});
      for(let k=0;k<n;k++){for(let i=1;i<s.n;i++){const p=s.p[i],v=s.v[i],w=s.was[i],ax=gx-v[0],ay=lift-v[1],az=gz-v[2],c=hypot(ax,ay,az)*K*(1+.35*sin(T*11+i*1.7+u*9)*wild),t=fl*i/(s.n-1);w[0]=p[0];w[1]=p[1];w[2]=p[2];
          p[0]+=(v[0]+(ax*c+t*.6*sin(T*9.3-i*1.3+(u||2)*7))*h)*damp*h;p[1]+=(v[1]+(ay*c*.6-fall+t*.5*sin(T*12.1-i*1.9+(u||1)*5))*h)*damp*h;p[2]+=(v[2]+az*c*h)*damp*h;
          const st=i<4?stiff[i]:0,o=s.p[i-1];if(st){p[0]+=(o[0]+dx-p[0])*st;p[1]+=(o[1]+dy-p[1])*st;p[2]+=(o[2]+dz-p[2])*st;}}   // stiff at the root
        s.p[0][0]=r[0];s.p[0][1]=r[1];s.p[0][2]=r[2];
        for(let it=0;it<4;it++)for(let i=1;i<s.n;i++){const a=s.p[i-1],b=s.p[i];let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];const e=hypot(x,y,z)||1e-6,m=(e-s.len)/e;b[0]-=x*m;b[1]-=y*m;b[2]-=z*m;
          if(i>1&&s.tail){const o=s.p[i-2];x=b[0]-o[0];y=b[1]-o[1];z=b[2]-o[2];const f=hypot(x,y,z)||1e-6,w=s.len*1.86;if(f<w){const q=(w-f)*.8/f;b[0]+=x*q;b[1]+=y*q;b[2]+=z*q;}}   // it bends, it does not fold
          // Not into the neck (it is deep but narrow), not into the haunches, not into the ground.
          if(s.tail){const X=b[0]-S.x,Z=b[2]-S.z,oz=X*sy+Z*cy;if(oz>-.86&&b[1]-S.y>.6&&i>1){b[0]-=sy*(.86+oz);b[2]-=cy*(.86+oz);}if(it===3){const g=S.ground(b[0],b[2])+.02;if(b[1]<g)b[1]=g;}}
          else if(it&1)for(let q=s.lock?3:0,to=s.lock?4:3;q<to;q++){const A2=neck[q],B2=neck[q+1],X=B2[0]-A2[0],Y=B2[1]-A2[1],Z=B2[2]-A2[2],wx=b[0]-A2[0],wy=b[1]-A2[1],wz=b[2]-A2[2],t=cl((wx*X+wy*Y+wz*Z)/(X*X+Y*Y+Z*Z)),c0=wx-X*t,c1=wy-Y*t,c2=wz-Z*t,cx=c0*cy-c2*sy,p0=c0-cy*cx,p2=c2+sy*cx,cp=hypot(p0,c1,p2),D=DEEPN[q];if(cp>=D)continue;
            if(s.lock){const k2=(D-cp)/(cp||1);b[0]+=p0*k2;b[1]+=c1*k2;b[2]+=p2*k2;}else{const x1=mix(WIDE[q],WIDE[q+1],t)*sqrt(1-(cp/D)**2);if(abs(cx)<x1){const e=cx<0?-x1-cx:x1-cx;b[0]+=cy*e;b[2]-=sy*e;}}}}
        for(let i=1;i<s.n;i++)for(let j=0;j<3;j++)s.v[i][j]=max(-30,min(30,(s.p[i][j]-s.was[i][j])/h));}
      s.p.forEach((p,i)=>threads.value[s.first+i].set(p[0],p[1],p[2],0));}
    still=false;};

  // ---------- one moment ----------
  const seat={at:new V3(),turn:new THREE.Quaternion(),eye:new V3(),up:0},REST=[...G.NAMES.map(n=>G.REST[n]),G.REST.shankL,G.REST.shankR];
  const lay=()=>{const P=S.pose,half=(a,b)=>{const p=P[A[b]],q=P[A[a]],s=q[3]*p[3]+q[4]*p[4]+q[5]*p[5]+q[6]*p[6]<0?-1:1,m=[3,4,5,6].map(i=>q[i]+p[i]*s),l=hypot(...m);return [p[0],p[1],p[2],...m.map(v=>v/l)];};
    // The tail's own bones follow its thread.
    const put=(i,q)=>{tq.set(q[3],q[4],q[5],q[6]);const r=REST[i];mats[i].compose(tmp.set(0,0,0),tq,one);tmp.set(r[0],r[1],r[2]).applyQuaternion(tq);mats[i].setPosition(q[0]-tmp.x,q[1]-tmp.y,q[2]-tmp.z);};
    P.forEach((q,i)=>put(i,q));put(H.KNEE,half('foreL','shankL'));put(H.KNEE+1,half('foreR','shankR'));
    group.position.set(S.x,S.y,S.z);group.rotation.y=S.yaw;group.updateMatrixWorld(true);};
  const sit=dt=>{const p=spot([0,1.53,.13],tie('chest')),b=life.bone('chest');seat.at.set(...p);tq.set(b[3],b[4],b[5],b[6]);seat.turn.setFromAxisAngle(tmp.set(0,1,0),S.yaw).multiply(tq);
    // The rider's back takes half of the up and down.
    const y=p[1]-S.y;seat.up=dt?seat.up+(y-seat.up)*(1-exp(-dt*5)):y;seat.eye.set(...life.toWorld([0,0,-.10])).setY(S.y+mix(seat.up,y,.5)+.64);};
  // One picture: at: {x, y, z, yaw, v, rate, lean}: where the ride has it.
  const step=(dt,at)=>{life.step(dt,at);U.clock.value=S.time;U.pace.value=cl(S.speed/14);lay();swing(dt);sit(dt);made.step(dt);puffs.step(dt);return S;};
  // There at once, standing.
  const put=at=>{Object.assign(S,{x:at.x,y:at.y,z:at.z,yaw:at.yaw,speed:0,rate:0});puffs.list.length=0;life.settle();S.y=at.y;still=true;step(1/240,{...at,v:0,rate:0,lean:0});};
  // All of it (its hoofs and its hair too) goes by dx, dz without anything being seen: for a world whose origin comes along with you.
  const shift=(dx,dz)=>{S.x+=dx;S.z+=dz;wasX+=dx;wasZ+=dz;for(const f of life.feet){f.at[0]+=dx;f.at[2]+=dz;}for(const s of hang)for(const p of s.p){p[0]+=dx;p[2]+=dz;}for(const p of puffs.list){p.at[0]+=dx;p.at[2]+=dz;}lay();};
  life.build();lay();put({x:0,y:0,z:0,yaw:0});
  // state: x, z, yaw, speed, beats (the hoofs that came down just now), phase. seat: {at, turn, eye: where the rider's eyes are}. born: 0..1, set it: it comes and goes as a whirl of dust and leaves. near: 0..1: you sit on it.
  return {group,step,put,shift,whirl:made.whirl,seat,puffs,state:S,uniforms:U,get born(){return U.born.value;},set born(v){U.born.value=v;group.visible=v>0||puffs.list.length>0;},set near(v){U.near.value=v;}};
}
