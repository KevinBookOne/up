// Four horses to call and ride: horse(THREE,{kind:'D'}) -> {group, step(dt,{speed,turn}), summon(), seat}. Needs gait.js (how a horse goes). How to use it in the game: see the end.
// One horse in the mind: a field of rounded bones and muscles (how far is a spot from its skin?). The living one is that skin; the stones, the plates and the wind are cut from the same field, so all four have the same build.
const horses=[
  {id:'A',name:'Stone',line:'Made by the same lost people as the giant: mossy stones, held together by nothing but a little light.'},
  {id:'B',name:'Old machine',line:'A small folded thing: throw it down and it unfolds. Dark plates, green with age; one is missing.'},
  {id:'C',name:'Wind',line:'Hardly there: dust and leaves of the same wind as the wall round the giant.'},
  {id:'D',name:'Living',line:'You whistle, and it comes over the rise. The only other living thing out here.'}];

// ---------- the build of a horse ----------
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
  const fore=rods(.06,.030,[[1.03,.590,.100,.115,.070,.145,'armL'],[.925,.515,.078,.088,.066,.146,'foreL'],[.80,.496,.066,.062,.055,.143,'foreL'],[.655,.499,.046,.045,.041,.138,'foreL'],[.550,.505,.036,.038,.034,.135,'foreL'],[.505,.512,.040,.036,.038,.135,'kneeL'],[.455,.512,.038,.040,.038,.134,'kneeL'],[.405,.507,.028,.036,.027,.133,'shankL'],[.300,.503,.023,.036,.0215,.131,'shankL'],[.215,.501,.026,.038,.024,.130,'shankL'],[.172,.503,.031,.038,.031,.130,'pastL'],[.135,.522,.026,.028,.027,.130,'pastL'],[.095,.552,.028,.030,.034,.130,'hoofL'],[.075,.560,.034,.034,.040,.130,'hoofL']],{side:1,parts:2});
  // Hindquarters: croup, thigh, the long muscles down to the gaskin.
  rods(.10,.055,[[1.435,-.30,.085,.12,.090,.120,'pelvis'],[1.400,-.50,.125,.15,.110,.115,'pelvis'],[1.300,-.68,.120,.13,.095,.095,'pelvis']],{side:1});
  rods(.08,.055,[[1.260,-.520,.180,.215,.120,.125,'thighL'],[1.110,-.460,.165,.215,.112,.145,'thighL'],[.970,-.390,.115,.175,.086,.155,'thighL']],{side:1});
  rods(.07,.055,[[1.290,-.735,.095,.095,.080,.085,'pelvis'],[1.120,-.715,.095,.090,.082,.110,'thighL'],[.950,-.625,.085,.080,.066,.130,'thighL'],[.820,-.560,.060,.060,.050,.138,'gaskinL']],{side:1});
  rods(.06,.045,[[1.040,-.300,.055,.10,.070,.170,'thighL'],[.945,-.310,.050,.08,.066,.168,'gaskinL']],{side:1});   // stifle
  const hind=rods(.05,.032,[[.960,-.375,.085,.120,.074,.160,'gaskinL'],[.840,-.455,.074,.094,.064,.152,'gaskinL'],[.720,-.545,.050,.060,.046,.142,'gaskinL'],[.630,-.612,.040,.046,.038,.134,'gaskinL'],[.575,-.645,.044,.056,.040,.130,'hockL'],[.510,-.650,.042,.050,.038,.128,'hockL'],[.440,-.648,.033,.042,.029,.126,'hockL'],[.320,-.646,.026,.038,.0235,.125,'hockL'],[.225,-.646,.028,.040,.026,.125,'hockL'],[.178,-.643,.033,.040,.033,.125,'hpastL'],[.138,-.624,.027,.029,.028,.125,'hpastL'],[.096,-.597,.029,.030,.035,.125,'hhoofL'],[.075,-.590,.034,.034,.040,.125,'hhoofL']],{side:1,parts:2});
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
  const hitIn=(from,to,l)=>{const d=to.map((v,i)=>v-from[i]),L=hypot(...d),u=d.map(v=>v/L);let t=0;for(let i=0;i<70;i++){const p=u.map((v,j)=>from[j]+v*t),f=field(p[0],p[1],p[2],l);if(f<.0008||t>L)return p;t+=max(.0008,f*.7);}return u.map((v,j)=>from[j]+v*t);};
  return {hitIn,fore,hind,groups,field,net,finish,follow,hit,grid,KNEE,hd,right};
})();

// ---------- a plain light, where the world has none of its own to give (the giant's world has: see scene.js there) ----------
const horseLook=THREE=>({uniforms:{grainMap:{value:horseGrain(THREE)},time:{value:0},sun:{value:new THREE.Vector3(.44,.50,.76).normalize()},sunCol:{value:new THREE.Vector3(2.55,2.12,1.55)},skyCol:{value:new THREE.Vector3(.50,.64,.86)}},
  glsl:`precision highp sampler3D;uniform sampler3D grainMap;uniform vec3 sun,sunCol,skyCol;vec4 grain(vec3 p){return texture(grainMap,p/16.);}float sunlight(vec3 p,vec3 n){return 1.;}float haze(vec3 p){return 0.;}vec3 air(vec3 c,vec3 p){return c;}
    vec3 show(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}\n`});
// Soft lumps in a cube of 64 x 64 x 64 with their slopes (rgb) and height (a), without an edge: the same as giantGrain.
const horseGrain=THREE=>{
  const N=64,C=16,half=THREE.DataUtils.toHalfFloat,d=new Uint16Array(N*N*N*4),h=new Float32Array(C*C*C),F=[],G=[],I=[];let k=7,o=0;for(let i=0;i<h.length;i++){k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;h[i]=((t^t>>>14)>>>0)/4294967296;}
  for(let a=0;a<N;a++){const x=(a+.5)*C/N,t=x%1;I.push(Math.floor(x));F.push(t*t*t*(t*(t*6-15)+10));G.push(30*t*t*(t*(t-2)+1));}
  for(let c=0;c<N;c++)for(let b=0;b<N;b++)for(let a=0;a<N;a++){const X=I[a],Y=I[b]*16,Z=I[c]*256,X1=X+1&15,Y1=Y+16&240,Z1=Z+256&3840,u=F[a],v=F[b],w=F[c],a0=h[Z+Y+X],b0=h[Z+Y+X1]-a0,a1=h[Z+Y1+X],b1=h[Z+Y1+X1]-a1,a2=h[Z1+Y+X],b2=h[Z1+Y+X1]-a2,a3=h[Z1+Y1+X],b3=h[Z1+Y1+X1]-a3,p0=a0+b0*u,p1=a1+b1*u,p2=a2+b2*u,p3=a3+b3*u,q0=p0+(p1-p0)*v,q1=p2+(p3-p2)*v,s0=b0+(b1-b0)*v,s1=b2+(b3-b2)*v;
    d[o++]=half((s0+(s1-s0)*w)*G[a]);d[o++]=half((p1-p0+(p3-p2-p1+p0)*w)*G[b]);d[o++]=half((q1-q0)*G[c]);d[o++]=half(q0+(q1-q0)*w);}
  const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=4;t.needsUpdate=true;return t;
};

const horse=(THREE,{kind='D',look,ground,seed=1}={})=>{
  const {abs,max,min,hypot,sqrt,exp,sin,cos,PI,floor,atan2,round}=Math,TAU=2*PI,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,G=horseGait,A=G.AT,H=horseBody,V3=THREE.Vector3,V4=THREE.Vector4;
  let sd=seed*991+7;const rnd=(a=0,b=1)=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const L=look||horseLook(THREE),group=new THREE.Group(),BONES=G.NAMES.length+2;
  // How each one goes: stone is heavy and slow to start, the machine quick, exact and stiff, the wind hardly touches the ground.
  const own={A:{quick:.90,heavy:1.7,float:.7,stiff:1.7,pull:4,nod:.8,alive:.55},B:{quick:1.06,heavy:1.3,float:.85,stiff:1.9,pull:8,nod:.7,alive:.6},C:{quick:.92,heavy:.35,float:1.75,stiff:.8,pull:10,nod:1.15,alive:1.2},D:{}}[kind],life=G.make({...own,seed}),S=life.S;if(ground)S.ground=ground;life.settle();
  const U={...L.uniforms,joints:{value:Array.from({length:BONES},()=>new THREE.Matrix4())},born:{value:1},pace:{value:0},blink:{value:0},clock:{value:0},jolt:{value:0}};
  const SKIN=`attribute vec4 bone,share,info;uniform mat4 joints[${BONES}];uniform float born,pace,clock;mat4 bent(){return joints[int(bone.x+.5)]*share.x+joints[int(bone.y+.5)]*share.y+joints[int(bone.z+.5)]*share.z+joints[int(bone.w+.5)]*share.w;}\n`;
  const material=(vertexShader,fragmentShader,o={})=>new THREE.ShaderMaterial({uniforms:{...U,...o.uniforms},vertexShader,fragmentShader:L.glsl+fragmentShader,...(({uniforms,...r})=>r)(o)});

  // ---------- parts laid together into one mesh ----------
  const sack=()=>{const p=[],n=[],b=[],s=[],f=[],x=[],q=[],z=[];return {p,n,b,s,f,x,q,z,
    point(P,N,F,I,Q,Z){if(Z)z.push(...Z);p.push(...P);n.push(...N);for(const [e,k] of F){b.push(e);s.push(k);}f.push(...I);if(Q)q.push(...Q);return p.length/3-1;},
    // A sheet of m x k cells: at(u,v) gives the place; ring: closed along u.
    sheet(m,k,at,F,I,{flip=false,Q}={}){const o=p.length/3,e=1e-3;for(let j=0;j<=k;j++)for(let i=0;i<=m;i++){const u=i/m,v=j/k,c=at(u,v),w=min(.985,max(.015,v)),a1=at(u+e,w),a0=at(u-e,w),b1=at(u,w+e),b0=at(u,w-e),d=[0,1,2].map(r=>a1[r]-a0[r]),g=[0,1,2].map(r=>b1[r]-b0[r]);let N=[d[1]*g[2]-d[2]*g[1],d[2]*g[0]-d[0]*g[2],d[0]*g[1]-d[1]*g[0]];const l=(hypot(...N)||1)*(flip?-1:1);N=N.map(w=>w/l);this.point(c,N,typeof F==='function'?F(c,u,v):F,typeof I==='function'?I(u,v,c):I,typeof Q==='function'?Q(u,v,c):Q);}
      for(let j=0;j<k;j++)for(let i=0;i<m;i++){const a=o+j*(m+1)+i,c=a+m+1;flip?x.push(a,c,a+1,a+1,c,c+1):x.push(a,a+1,c,a+1,c+1,c);}},
    done(){const g=new THREE.BufferGeometry();for(const [k,v,w] of [['position',p,3],['normal',n,3],['bone',b,4],['share',s,4],['info',f,4],['piece',q,4],['size',z,2]])if(v.length)g.setAttribute(k,new THREE.Float32BufferAttribute(v,w));g.setIndex(x);return g;}};};
  const tie=n=>{const b=n==='kneeL'?H.KNEE:n==='kneeR'?H.KNEE+1:A[n];return [[b,1],[0,0],[0,0],[0,0]];};

  // The living skin (also the thin veil of the wind). rough: how coarse.
  const skin=(to,mat,rough=1,F=H.field,more)=>{const h=rough,gx=H.grid(-.007*h,.36,x=>(x<.17?.014:.017)*h),gy=H.grid(-.02,2.03,y=>(y<.62?.027:y<1.42?.026:.0142)*h),gz=H.grid(-.95,1.56,z=>(z>1.04?.0122:z>.40&&z<.74||z<-.46?.0175:.027)*h),m=H.finish(H.net(F,gx,gy,gz,H.groups,1),F,1),P=m.pos,n=P.length/3,twin=new Int32Array(n),first=to.p.length/3;
    for(let i=0;i<n;i++){const q=[P[i*3],P[i*3+1],P[i*3+2]];to.point(q,m.nor.slice(i*3,i*3+3),H.follow(...q),[mat,m.open[i],0,0],...(more?more(q):[]));}
    for(let i=0;i<n;i++){if(P[i*3]<1e-6){twin[i]=first+i;continue;}const q=[-P[i*3],P[i*3+1],P[i*3+2]];twin[i]=to.point(q,[-m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]],H.follow(...q),[mat,m.open[i],0,0],...(more?more(q):[]));}
    for(let i=0;i<m.idx.length;i+=3){const [a,b,c]=[m.idx[i],m.idx[i+1],m.idx[i+2]];to.x.push(first+a,first+b,first+c,twin[a],twin[c],twin[b]);}};
  // Hoof: a cut cone, longer at the toe. Ear: a pointed leaf, rolled at its foot. Eye.
  const hoof=(to,mat,F,Q)=>{for(const name of ['hoof','hhoof'])for(const l of ['L','R']){const c=G.REST[name+l],back=name==='hhoof',W=back?.052:.056,Z=back?.064:.062,at=(u,v0)=>{const top=max(.03,min(1,v0*8)),v=max(0,(v0-.125)/.875),a=u*TAU,s=sin(a),c1=cos(a),toe=max(0,c1),r=v<.8?mix(.80,1,v/.8):1,y=v<.8?mix(.086,.004,v/.8)+(1-v/.8)*(-.012*(1-c1)):.004,k=(v<.8?1:1-(v-.8)/.2)*top;return [c[0]+s*W*r*k,y,c[2]+(c1*Z*r+toe*.016*min(1,v/.8)-(1-r)*.10+.006)*k];};to.sheet(16,8,at,F||tie(name+l),(u,v)=>[mat,.55+.4*v,v,u],{flip:true,Q});}};
  const ears=(to,mat,Q)=>{for(const [l,m] of [['L',1],['R',-1]]){const c=G.REST['ear'+l];for(const side of [0,1])to.sheet(8,9,(u,v)=>{const w=(u-.5)*2,wide=.039*sin(PI*min(1,.30+.70*v))**.8*(1-.15*v)*(v>.96?.35:1)+.001,roll=mix(1.9,.75,ease(0,.8,v)),a=w*roll,th=side?.0045:0,R=wide/sin(min(1.5,roll*.8));const X=sin(a)*R*(1-th/R),Y=v*.150-.014,Z=-cos(a)*R+R*.6-(side?-1:1)*0+(side?th*1.5*cos(a):0)-.022*v*v-.012*v;return [c[0]+m*(X*.92+.010*v+.012*v*v*0),c[1]+Y,c[2]+Z];},tie('ear'+l),(u,v)=>[side?mat+.4:mat,side?.25+.5*v:1-.1*v,v,u],{flip:(m>0)!==(side===1),Q});}};
  const eyes=(to,mat,r=.0200,out=0)=>{for(const m of [1,-1]){const [y,z]=H.hd(.148,.004),q=H.hit([.3,y,z+.03],[0,y,z-.02]),c=[m*(q[0]+out-r*.52),y,q[2]-.004];to.sheet(10,8,(u,v)=>{const a=u*TAU,b=v*PI;return [c[0]+m*cos(b)*r,c[1]+sin(b)*sin(a)*r,c[2]+sin(b)*cos(a)*r*1.12];},tie('head'),[mat,1,m,0],{flip:m<0});}};
  // A rope along spots that are given; each lies on the skin.
  const rope=(to,mat,spots,r,{free=false,F,per=4,sides=6}={})=>{const pts=spots.map(p=>new V3(...p)),c=new THREE.CatmullRomCurve3(pts),n=pts.length*per,all=[];for(let i=0;i<=n;i++){let p=c.getPoint(i/n).toArray();if(!free){const e=.004,f=H.field,d=f(...p),g=[f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)],l=hypot(...g)||1;p=p.map((v,j)=>v-g[j]/l*(d-r*.7));}all.push(new V3(...p));}
    const cu=new THREE.CatmullRomCurve3(all),len=cu.getLength(),fr=cu.computeFrenetFrames(n,false),o=to.p.length/3;for(let i=0;i<=n;i++){const p=all[i];for(let j=0;j<=sides;j++){const a=j/sides*TAU,d=fr.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(fr.binormals[i],sin(a));to.point(p.clone().addScaledVector(d,r).toArray(),d.toArray(),F?F(i/n,p):H.follow(...p.toArray()),[mat,.85,i/n*len/r,j/sides]);}}
    for(let i=0;i<n;i++)for(let j=0;j<sides;j++){const a=o+i*(sides+1)+j,b=a+sides+1;to.x.push(a,a+1,b,a+1,b+1,b);}};
  // A cloth or a strap round the barrel: z from .. to, how far down each side (radians from the top), how thick.
  const wrap=(to,mat,z0,z1,down,thick,m,k,o={})=>{const axis=1.18,cache=new Map(),at=(u,v,t)=>{const a=(v*2-1)*down,wav=o.wave?(.012*sin(v*31+u*2)+.010*sin(u*17+v*5))*abs(v*2-1)**2:0,z=mix(z0,z1,u)+(o.lean||0)*abs(a)+wav,k2=[round(z*4e3),round(a*4e3)].join();let r=cache.get(k2);if(r===undefined){const p=H.hit([sin(a)*.62,axis+cos(a)*.62,z],[0,axis,z]);r=hypot(p[0],p[1]-axis);cache.set(k2,r);}const fall=o.wave?.010*(1+sin(u*23+v*9))*ease(.5,1,abs(v*2-1)):0;return [sin(a)*(r+t+fall),axis+cos(a)*(r+t+fall),z];};
    const edge=(u,v)=>min(min(u,1-u)*m,min(v,1-v)*k)<.5?0:1;to.sheet(m,k,(u,v)=>at(cl(u),cl(v),edge(cl(u),cl(v))?thick:.001),(p)=>H.follow(...p),(u,v)=>[mat,.9,u,v]);};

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
    const m=new THREE.Mesh(g,material(vert+main+'gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}','uniform float pace,clock;varying vec3 vW,vN,vT;varying vec4 vH;void main(){'+o.paint+'}',{side:THREE.DoubleSide,uniforms:{threads},...(o.material||{})}));m.frustumCulled=false;group.add(m);
    const shade=new THREE.Mesh(g,material(vert+main+'gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}','void main(){gl_FragColor=vec4(1.);}',{side:THREE.DoubleSide,uniforms:{threads}}));shade.frustumCulled=false;return {mesh:m,shade};};

  // ---------- dust and bits that each hoof throws up, and small lights: soft round sheets that face you, all in one go ----------
  const PUFFS=kind==='C'?330:72,puffs=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=['spot','look','tint'].map(k=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(PUFFS*4),4);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);return b;});g.instanceCount=0;
    // look: how much, which shape, 0: dust, 1: a light, 2: a crumb of earth or a leaf.
    const m=new THREE.Mesh(g,material(`attribute vec4 spot,look,tint;varying vec2 vU;varying vec4 vK,vC;varying vec3 vW;void main(){vU=position.xy;vK=look;vC=tint;vec3 c=spot.xyz,V=normalize(cameraPosition-c),X=normalize(cross(vec3(0.,1.,0.),V)),Y=cross(V,X);float a=look.w,s=sin(a),k=cos(a);vec2 q=mat2(k,s,-s,k)*position.xy*(look.z>2.5?vec2(1.,.10+.75*abs(sin(a*1.7+look.y*9.))):look.z>1.5?vec2(1.,.55):vec2(1.));vW=c+(X*q.x+Y*q.y)*spot.w;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      `varying vec2 vU;varying vec4 vK,vC;varying vec3 vW;void main(){float r=length(vU);if(r>1.)discard;if(vK.z>1.5){if(vK.z>2.5&&abs(vU.y)>.62*(1.-vU.x*vU.x))discard;gl_FragColor=vec4(show(air(vC.rgb*(sunCol*.7+skyCol*.5)*(.7+.5*vU.y-.35*smoothstep(.09,.03,abs(vU.y))),vW)),1.)*vK.x;return;}if(vK.z>.5){float a=(.55*exp(-r*r*18.)+.30*exp(-r*r*5.))*smoothstep(1.,.5,r)*vK.x;gl_FragColor=vec4(vC.rgb*a,a*.35);return;}
        vec4 n=grain(vec3(vU*1.7,vK.y*9.)),b=grain(vec3(vU*4.1+n.xy*.6,vK.y*5.+3.));float a=vK.x*smoothstep(1.,.15,r+.55*(n.a-.5)+.3*(b.a-.5));vec3 N=normalize(vec3(vU.x,vU.y+.3,.5)+n.xyz*.4);vec3 c=vC.rgb*(sunCol*(.45+.4*N.y)+skyCol*.5);gl_FragColor=vec4(show(air(c,vW))*a,a);}`,
      {transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.renderOrder=20;group.add(m);
    // The sheets are given in the world: the group's own place is taken off by the shader using none of it.
    const l=[];return {mesh:m,list:l,add(o){if(l.length<46)l.push({age:0,r:rnd(),turn:rnd(0,TAU),...o});},lights:()=>[],step(dt){let n=0;const put=(p,size,a,shape,kind,turn,c)=>{if(n>=PUFFS)return;const o=n*4,A1=g.attributes.spot.array,B1=g.attributes.look.array,C1=g.attributes.tint.array;A1[o]=p[0];A1[o+1]=p[1];A1[o+2]=p[2];A1[o+3]=size;B1[o]=a;B1[o+1]=shape;B1[o+2]=kind;B1[o+3]=turn;C1[o]=c[0];C1[o+1]=c[1];C1[o+2]=c[2];n++;};
      for(let i=l.length-1;i>=0;i--){const e=l[i];e.age+=dt;if(e.age>e.life){l.splice(i,1);continue;}const u=e.age/e.life;if(e.kind===2){e.v[1]-=9.8*dt;for(let j=0;j<3;j++)e.at[j]+=e.v[j]*dt;put(e.at,e.size,1,e.r,2,e.turn+e.age*e.spin,e.tint);}else{for(let j=0;j<3;j++)e.at[j]+=e.v[j]*dt*exp(-e.age*2.2);put([e.at[0],e.at[1]+e.size*.25,e.at[2]],e.size*(.45+1.5*sqrt(u)),e.a*ease(0,.08,u)*(1-ease(.25,1,u)),e.r,0,e.turn+e.age*.3,e.tint);}}
      for(const [p,size,a,c,k=1,turn=0] of this.lights())put(p,size,a,0,k,turn,c);for(const k of ['spot','look','tint'])g.attributes[k].needsUpdate=true;g.instanceCount=n;m.visible=n>0;}};})();
  const beat=(b,o)=>{const F=b.force,s=sin(S.yaw),c=cos(S.yaw),n=round(o.dust*(.4+F*2.4)),q=o.crumbs?round(o.crumbs*F*2.5):0;for(let i=0;i<n;i++)puffs.add({at:[b.at[0]+rnd(-.06,.06),b.at[1]+.02,b.at[2]+rnd(-.06,.06)],v:[rnd(-.6,.6)-s*S.speed*.10,rnd(.1,.6)*F,rnd(-.6,.6)-c*S.speed*.10],size:rnd(.12,.26)*(.5+F)*(o.big||1),a:(o.a||.34)*(.4+.6*F),life:rnd(.6,1.25),tint:o.tint,kind:0});
    for(let i=0;i<q;i++)puffs.add({at:[b.at[0],b.at[1]+.03,b.at[2]],v:[rnd(-.9,.9)-s*rnd(1,3)*F,rnd(1.2,3.0)*F,rnd(-.9,.9)-c*rnd(1,3)*F],size:rnd(.012,.030)*(o.big||1),spin:rnd(-14,14),life:rnd(.4,.75),tint:o.crumb,kind:2});};

  // ---------- light on a body, for all four ----------
  const LIT=`varying vec3 vW,vN,vP,vL;varying vec4 vI;uniform float born,pace,clock,blink,jolt;
    vec3 round1(vec3 N){return mix(vec3(.13,.135,.07),skyCol,N.y*.5+.5);}
    float shine(vec3 N,vec3 V,float p){return pow(max(0.,dot(N,normalize(V+sun))),p)*step(0.,dot(N,sun));}\n`;
  const VERT=SKIN+'varying vec3 vW,vN,vP,vL;varying vec4 vI;void main(){mat4 M=bent();vec4 w=modelMatrix*(M*vec4(position,1.));vW=w.xyz;vN=normalize(mat3(modelMatrix)*(mat3(M)*normal));vP=position;vL=normal;vI=info;gl_Position=projectionMatrix*viewMatrix*w;}';
  const body=(geo,frag,o={})=>{const m=new THREE.Mesh(geo,material(o.vert||VERT,LIT+frag,o.material));m.frustumCulled=false;group.add(m);const s=new THREE.Mesh(geo,material(o.vert||VERT,'void main(){gl_FragColor=vec4(1.);}',{side:THREE.DoubleSide,uniforms:o.material?.uniforms}));s.frustumCulled=false;return {mesh:m,shade:s};};

  const make={};
  // How it comes when you call. run: from far away, over the rise; rise: on the spot, in so many seconds (born goes from 0 to 1).
  const run=({at=[S.x,S.z],from=[0,46],yaw}={})=>{const [a,d]=from,Y=yaw??S.yaw;put(at[0]-sin(Y+a)*d,at[1]-cos(Y+a)*d,Y+a,13);return {go(dt){const dx=at[0]-S.x,dz=at[1]-S.z,r=hypot(dx,dz);if(r<.5||r<4&&dx*sin(S.yaw)+dz*cos(S.yaw)<.2){call=null;return null;}const e=((atan2(dx,dz)-S.yaw+PI)%TAU+TAU)%TAU-PI,v=r<3?.9+r*.75:min(15,1.4+sqrt(max(0,r-2.6)*2*5.4));return {speed:v,turn:cl(e*2.4,-1,1)};}};};
  const rise=(sec,o={})=>({at=[S.x,S.z],yaw}={})=>{put(at[0],at[1],yaw??S.yaw,0);U.born.value=0;let t=0;o.start?.();return {go(dt){t+=dt;U.born.value=cl(t/sec);o.go?.(t/sec,dt);if(t>=sec){call=null;U.born.value=1;}return {speed:0,turn:0};}};};
  // ==================== D: the living one ====================
  // Dun: earth and dry grass, with black points and the dark stripe along the back that wild horses have. Dusty, scarred, a rope for a halter, an old cloth.
  make.D=()=>{const s=sack();skin(s,0);hoof(s,1);ears(s,0);eyes(s,2);
    const hd=(t,n,x)=>{const [y,z]=H.hd(t,n);return [x,y,z];},loop=(l)=>[...l.map(p=>[p[0],...hd(p[1],p[2],0).slice(1)]),...l.slice(1,-1).reverse().map(p=>[-p[0],...hd(p[1],p[2],0).slice(1)]),[l[0][0],...hd(l[0][1],l[0][2],0).slice(1)]];
    rope(s,3,loop([[0,.355,.10],[.055,.360,.03],[.058,.372,-.04],[.03,.392,-.09],[0,.398,-.11]]),.0085,{per:3});   // round the nose
    for(const m of [1,-1])rope(s,3,[hd(.365,-.01,.07*m),hd(.27,-.045,.075*m),hd(.17,-.075,.085*m),hd(.07,-.045,.085*m),hd(.0,.0,.085*m),hd(-.045,.045,.05*m),hd(-.055,.06,0)],.0080,{per:3});   // up the cheek, behind the ear
    rope(s,3,[hd(.0,.0,.085),hd(.055,-.075,.075),hd(.085,-.150,.045),hd(.090,-.185,0),hd(.085,-.150,-.045),hd(.055,-.075,-.075),hd(.0,.0,-.085)],.0070,{per:4});
    // Reins: from under the chin along both sides of the neck to the withers, where your hands are.
    for(const m of [1,-1]){const a=hd(.385,-.06,.055*m),b=[.045*m,1.665,.40],k=t=>[[A.head,(1-t)**1.5],[A.neck2,2*t*(1-t)*.8],[A.chest,t**1.5],[0,0]],nk=t=>{const w=k(t),q=w.reduce((x,e)=>x+e[1],0);return w.map(([e,v])=>[e,v/q]);};rope(s,3,Array.from({length:8},(_,i)=>{const t=i/7;return [mix(a[0],b[0],t)+m*.105*sin(PI*t)**.8,mix(a[1],b[1],t)-.075*sin(PI*t),mix(a[2],b[2],t)];}),.0075,{free:true,per:3,F:t=>nk(t)});}
    rope(s,3,[[-.045,1.665,.40],[0,1.67,.375],[.045,1.665,.40]],.0075,{free:true,per:3,F:()=>tie('chest')});
    wrap(s,4,-.30,.33,1.42,.014,22,38,{wave:1,lean:-.02});wrap(s,5,.205,.265,3.10,.019,3,44,{});
    const b=body(s.done(),`
      void main(){float stuff=floor(vI.x+.05);vec3 V=normalize(cameraPosition-vW),n=normalize(vN),N=n,p=vP,col;float open=vI.y,s=sunlight(vW,n);
        vec4 a=grain(p/.42+vec3(sign(p.x)*2.,0.,0.)),b=grain(p/.11+3.),c=grain(p/.035+5.);
        if(stuff<.5){bool inner=fract(vI.x)>.2;
          float leg=smoothstep(.98,.62,p.y),down=smoothstep(.86,.56,p.y+.12*(a.a-.5)),nose=smoothstep(1.31,1.46,p.z-.30*(p.y-1.5)+.02*(b.a-.5)),ear=smoothstep(1.955,2.075,p.y);
          // The hair lies backwards on the body and downwards on the legs.
          vec3 q=mix(vec3(p.x,p.y+.25*p.z,p.z*.16),vec3(p.x,p.y*.16,p.z),leg);if(p.z>.62&&p.y>1.05)q=vec3(p.x,p.y*.75+p.z*.66,(p.z*.75-p.y*.66)*.6);vec4 f=grain(q/.0048),g=grain(q/.015+7.);
          col=mix(vec3(.100,.061,.031),vec3(.150,.100,.054),smoothstep(.25,.75,a.a*.6+b.a*.4));                                 // dun
          col=mix(col,vec3(.215,.160,.098),.70*smoothstep(1.02,.86,p.y)*smoothstep(-.45,-.2,p.z)*smoothstep(.62,.40,p.z)*(1.-leg*step(.2,abs(p.x)-9.)));  // paler belly
          col=mix(col,vec3(.075,.040,.019),.60*smoothstep(1.30,1.55,p.y)*smoothstep(.30,-.05,abs(p.x)));                            // darker back
          {vec4 dp=grain(vec3(p.x*1.3,p.yz)/.060+11.);col*=1.+.22*smoothstep(.52,.70,dp.a)*smoothstep(.9,1.1,p.y)*(1.-smoothstep(.3,.6,p.z))-.10*smoothstep(.45,.30,dp.a);}float stripe=smoothstep(.030,.014,abs(p.x)+.008*(b.a-.5))*step(p.y,1.75)*smoothstep(1.32,1.42,p.y)*step(p.z,.60);col=mix(col,vec3(.012,.008,.006),stripe*.92);
          vec3 black=vec3(.0095,.0070,.0058)*(.8+.5*b.a);float bars=smoothstep(.54,.62,grain(vec3(p.x*3.,p.y/.032,2.)).a)*smoothstep(.40,.5,p.y)*smoothstep(.76,.60,p.y);col=mix(col,black,max(down*.985,bars*.65));
          col=mix(col,vec3(.026,.018,.015),nose*.93);col=mix(col,vec3(.060,.034,.018),.65*smoothstep(1.20,1.45,p.z));col=mix(col,black,ear*.85);if(inner)col=mix(vec3(.075,.050,.036),black,.35+.4*f.a);
          // Dust from the plain: on what lies upwards, on the legs, in the hollows.
          float dust=smoothstep(.30,.80,a.a*.5+b.a*.5+.30*vL.y-.05)*.42+.40*smoothstep(.42,.08,p.y)*(.4+.8*b.a);col=mix(col,vec3(.215,.165,.100),clamp(dust,0.,1.)*.42);
          // Old scars: three long ones over the haunch, one on the shoulder: pale, no hair on them.
          float scar=0.;for(int i=0;i<3;i++){float h=float(i);vec2 A=vec2(1.42-h*.045,-.40-h*.035),B=vec2(1.21-h*.03,-.55-h*.045)-A,w=p.yz-A;float t=clamp(dot(w,B)/dot(B,B),0.,1.);w-=B*t;scar=max(scar,smoothstep(.0085,.004,length(w)+.004*(b.a-.5))*sin(3.14*min(1.,t*.9+.08))*step(.0,p.x));}
          {vec2 A=vec2(1.33,.50),B=vec2(-.15,.13),w=p.yz-A;float t=clamp(dot(w,B)/dot(B,B),0.,1.);w-=B*t;w.x+=.012*sin(t*6.);scar=max(scar,smoothstep(.0085,.004,length(w)+.004*(b.a-.5))*step(p.x,0.)*sin(3.14*min(1.,t*.9+.08)));}
          col=mix(col,vec3(.27,.185,.135),scar*.6);
          {float px=length(fwidth(p));col*=mix(1.,.72+.42*f.a+.12*g.a,1.-smoothstep(.002,.012,px));}N=normalize(n-((f.xyz-dot(f.xyz,n)*n)*.10+(g.xyz-dot(g.xyz,n)*n)*.09+(b.xyz-dot(b.xyz,n)*n)*.05)*(1.-.6*nose));
          // Muscles and veins show as the light grazes them.
          float eye=length(vec3(0.,p.yz-vec2(${H.hd(.148,.004).map(v=>v.toFixed(4)).join()})));col=mix(col,vec3(.012,.009,.008),smoothstep(.030,.019,eye)*.9*step(.03,abs(p.x)));
          float hole=length((vec2(p.y,p.z)-vec2(${H.hd(.530,.006).map(v=>v.toFixed(4)).join()}))*vec2(1.,1.5))/.0125;col*=mix(1.,.20,smoothstep(1.35,.75,hole)*step(.022,abs(p.x)));
          vec2 m=vec2(dot(p.yz-vec2(1.895,1.075),vec2(${(-.755).toFixed(3)},.656)),dot(p.yz-vec2(1.895,1.075),vec2(.656,.755)));col*=1.-.65*smoothstep(.0045,.0015,abs(m.y+.036-.10*(m.x-.55)+.002*sin(m.x*60.)))*smoothstep(.485,.50,m.x)*smoothstep(.63,.60,m.x);
          float sky=open*open*mix(.55,1.,smoothstep(.2,1.,p.y))*mix(.60,1.,smoothstep(-.9,.2,n.y)),nv=max(0.,dot(N,V)),wrap1=max(0.,(dot(N,sun)+.12)/1.12);
          vec3 T=normalize(mix(vec3(0.,.25,1.),vec3(0.,1.,0.),leg)),D=normalize((T-n*dot(T,n))+N*.0);
          vec3 light=col*(sunCol*wrap1*s*mix(.6,1.,open)+round1(N)*sky*1.05);float gl=(1.-.55*dust)*(1.-.5*nose);vec3 R=reflect(-V,N);
          light+=sunCol*s*gl*(.045*shine(N,V,12.)+.060*shine(N,V,60.)*f.a*1.6)*mix(vec3(1.,.85,.6),vec3(1.),.4)*open;light+=skyCol*gl*.055*smoothstep(-.1,.9,R.y)*sky;light+=(col*.7+.03)*pow(1.-nv,3.5)*(skyCol*.55*open+sunCol*.35*s*max(0.,dot(N,sun)*.6+.4));   // the soft rim of short hair
          gl_FragColor=vec4(show(air(light,vW)),1.);return;}
        float gloss=0.,p2=30.;
        if(stuff<1.5){float r=vI.z;vec4 e=grain(vec3(vI.w*60.,r*3.,1.)),e2=grain(vec3(2.,r*34.,vI.w*5.));col=mix(vec3(.028,.021,.017),vec3(.080,.062,.046),e.a*.6+e2.a*.4);col=mix(col,vec3(.17,.135,.085),.55*smoothstep(.45,.95,r+.4*(b.a-.5)));col*=.55+.45*smoothstep(.0,.16,r);N=normalize(n-(e.xyz*.10));gloss=.05;}
        else if(stuff<2.5){vec3 v=reflect(-V,n);col=vec3(.012,.007,.005);float lid=smoothstep(.0,.25,vP.y-${(H.hd(.148,.004)[0]+.010).toFixed(4)});vec3 l=mix(vec3(.05,.045,.03),skyCol*.9,smoothstep(-.1,.5,v.y))*(.06+.7*pow(1.-max(0.,dot(n,V)),4.))+sunCol*2.5*s*pow(max(0.,dot(v,sun)),220.)+vec3(.045,.022,.010)*max(0.,dot(n,sun));l+=skyCol*.25*smoothstep(.72,.9,v.y);gl_FragColor=vec4(show(l),1.);return;}
        else if(stuff<3.5){float t=fract(vI.z*.16+vI.w);col=mix(vec3(.050,.035,.019),vec3(.23,.175,.10),smoothstep(.0,.45,t)*smoothstep(1.,.55,t))*(.7+.6*c.a);}
        else if(stuff<4.5){vec2 u=vec2(vI.z,abs(vI.w*2.-1.));float px=length(fwidth(u)),w1=sin(u.x*620.)*sin(u.y*820.)*(1.-smoothstep(.0015,.005,px)),e=min(min(u.x,1.-u.x)*.62,(1.-u.y)*.75);
          // An old blanket: faded red, two pale bands, worn thin where you sit, its hem frayed.
          col=vec3(.125,.030,.018);float band=smoothstep(.006,.003,abs(e-.075)-.020);col=mix(col,vec3(.25,.19,.115),band*.9);col=mix(col,vec3(.022,.020,.020),smoothstep(.004,.002,abs(e-.075)-.004)+smoothstep(.004,.002,abs(e-.115)-.005));col=mix(col,vec3(.150,.075,.048),.7*smoothstep(.42,.72,b.a*.5+a.a*.5));col=mix(col,vec3(.20,.155,.095),.45*smoothstep(.45,.8,a.a*.6+c.a*.4));
          col*=.70+.25*w1+.35*c.a;if(e<.012*b.a*1.7)discard;N=normalize(n-(c.xyz-dot(c.xyz,n)*n)*.30-(b.xyz-dot(b.xyz,n)*n)*.22);}
        else{col=mix(vec3(.045,.028,.016),vec3(.115,.078,.043),c.a)*(.75+.25*sin(vI.z*40.));N=normalize(n-(c.xyz-dot(c.xyz,n)*n)*.3);gloss=.03;}
        vec3 light=col*(sunCol*max(0.,dot(N,sun))*s+round1(N)*open)+gloss*(sunCol*s*shine(N,V,p2)+skyCol*.6*pow(1.-max(0.,dot(N,V)),4.));gl_FragColor=vec4(show(air(light,vW)),1.);}`);
    const h=hair({mane:740,tail:550,long:.36,tailLong:1.02,wide:.0044,broad:.020,seg:6,paint:`vec3 V=normalize(cameraPosition-vW),T=normalize(vT),N=normalize(vN);float s=sunlight(vW,N),t=vH.x;vec4 g=grain(vec3(vH.y*90.,t*3.,vH.z*4.));vec3 c=mix(vec3(.012,.009,.007),vec3(.050,.030,.016),smoothstep(.3,1.,t)*g.a+.25*g.a);c=mix(c,vec3(.135,.088,.046),step(.88,fract(vH.y*17.))*.6);if(vH.z>1.5)c*=mix(.75,1.15,t);
        float ts=dot(T,normalize(sun+V)),k=sqrt(max(0.,1.-ts*ts)),l=sqrt(max(0.,1.-dot(T,sun)*dot(T,sun)));vec3 o=c*(sunCol*s*(.35*l+.65*max(0.,dot(N,sun)))+round1*(.45+.55*t));o+=sunCol*s*(.10*pow(k,60.)*c*9.+.030*pow(k,16.))+skyCol*.020*max(0.,N.y);gl_FragColor=vec4(show(air(o,vW)),1.);`.replace('round1','mix(vec3(.13,.135,.07),skyCol,N.y*.5+.5)')});
    return {body:b,hair:h,step(){for(const q of S.beats)beat(q,{dust:1.6,crumbs:1.6,tint:[.26,.20,.125],crumb:[.055,.045,.022]});},summon:run};};

  // ==================== A: the stones ====================
  // The same build, cut into fitted stones as the giant is: each stone is what lies nearest to its own point, with air between it and the next. [bone, y, z, x]; those with x > 0 are there twice.
  const STONES=[['chest',1.500,.360,0],['loin',1.440,.060,0],['loin',1.440,-.200,0],['pelvis',1.470,-.450,0],['pelvis',1.330,-.720,0],['chest',1.100,.760,0],
    ['neck1',1.545,.595,0],['neck1',1.300,.780,0],['neck2',1.675,.760,0],['neck2',1.500,.900,0],['neck3',1.830,.930,0],['neck3',1.660,1.000,0],['head',1.900,1.125,0],['head',1.720,1.285,0],['head',1.510,1.415,0],
    ['bladeL',1.330,.520,.17],['armL',1.170,.660,.16],['chest',1.270,.260,.24],['loin',1.220,-.020,.25],['pelvis',1.260,-.260,.24],['pelvis',1.340,-.500,.19],['pelvis',1.380,-.690,.12],['thighL',1.170,-.560,.19],['chest',1.090,.250,.23],['chest',.930,.300,.11],['loin',.930,.040,.13],['pelvis',1.010,-.180,.13],['armL',1.000,.600,.15],['armL',1.080,.430,.18],
    ['head',1.720,1.135,.055],['foreL',.790,.500,.145],['kneeL',.485,.510,.135],['shankL',.320,.503,.131],['pastL',.150,.515,.130],['thighL',1.040,-.380,.17],['thighL',1.040,-.680,.12],['gaskinL',.800,-.490,.150],['hockL',.590,-.665,.131],['hockL',.350,-.646,.125],['hpastL',.150,-.632,.125]];
  make.A=()=>{const s=sack(),list=STONES.flatMap(([b,y,z,x])=>x?[{b,c:[x,y,z]},{b:b.replace(/L$/,'R'),c:[-x,y,z]}]:[{b,c:[0,y,z]}]),solid=H.groups.filter(g=>!g.cut);
    // Two rough shapes: lumps in space for bumps, planes that break a stone's corners off.
    const lump=(x,y,z)=>sin(x*23+1.3*sin(y*17+z*5))*sin(y*19+1.1*sin(z*21))*sin(z*22+1.2*sin(x*15+2));let count=0,brow=[0,1.9,1.12,.5];
    list.forEach((t,i)=>{const c=t.c,near=list.filter(o=>o!==t).map(o=>{const d=[0,1,2].map(j=>o.c[j]-c[j]),l=hypot(...d);return {n:d.map(v=>v/l),at:l/2,l};}).filter(o=>o.l<.78),leg=c[1]<.9&&abs(c[0])>.1,head=c[1]>1.48&&c[2]>1.05,gap=leg?.0065:head?.0035:.0040,grow=leg?.021:head?.013:rnd(.008,.026),rough=leg?.004:head?.004:.008;
      const way=[c[0]*3,(c[1]-1.2)*1.6,0],wl=hypot(...way)||1,chips=Array.from({length:leg?2:head?2:3},()=>{const a=rnd(0,TAU),b=rnd(-1,1),q=sqrt(1-b*b),v=[sin(a)*q,b,cos(a)*q].map((e,j)=>e*.75+(leg?0:way[j]/wl)),l=hypot(...v)||1;return {n:v.map(e=>e/l),at:0};});
      const base=(x,y,z,l)=>{let d=H.field(x,y,z,l)-grow;for(const o of near){const e=(x-c[0])*o.n[0]+(y-c[1])*o.n[1]+(z-c[2])*o.n[2]-o.at+gap,k=leg?.022:.020,h=max(k-abs(d-e),0)/k;d=max(d,e)+h*h*k*.25;}return d;};
      // How far it reaches along each chip's way: the corner is broken off a little before that.
      for(const q of chips){let t1=0;for(let r=.02;r<.5;r+=.02)if(base(c[0]+q.n[0]*r,c[1]+q.n[1]*r,c[2]+q.n[2]*r,solid)<0)t1=r;q.at=max(.03,t1*rnd(.91,.99));}
      const f=(x,y,z,l)=>{let d=base(x,y,z,l);for(const q of chips){const e=(x-c[0])*q.n[0]+(y-c[1])*q.n[1]+(z-c[2])*q.n[2]-q.at,k=.012,h=max(k-abs(d-e),0)/k;d=max(d,e)+h*h*k*.25;}return d+rough*lump(x+i,y,z);};
      // Its box, then a net fine enough for its size.
      const lo=[...c],hi=[...c];for(let a=0;a<220;a++){const b=1-2*(a+.5)/220,q=sqrt(1-b*b),p=a*2.39996,n=[cos(p)*q,b,sin(p)*q];for(let r=.02;r<.5;r+=.02){const v=[0,1,2].map(j=>c[j]+n[j]*r);if(f(...v,solid)>0)break;for(let j=0;j<3;j++){lo[j]=min(lo[j],v[j]-.03);hi[j]=max(hi[j],v[j]+.03);}}}
      const big=max(...[0,1,2].map(j=>hi[j]-lo[j])),cell=max(.013,big/(leg?11:12.5)),g=[0,1,2].map(j=>H.grid(lo[j]-cell,hi[j]+cell,()=>cell)),m=H.finish(H.net(f,...g,solid),f),o=s.p.length/3,F=tie(t.b),r=rnd();count++;if(c[1]===1.9)brow=[...c,r];
      for(let j=0;j<m.pos.length;j+=3){const P=m.pos.slice(j,j+3),deep=ease(leg?-.004:.012,leg?.030:.085,-H.field(P[0],P[1],P[2]));s.point(P,[m.nor[j],m.nor[j+1],m.nor[j+2]],F,[0,m.open[j/3],deep,r],[...c,r]);}for(const k of m.idx)s.x.push(o+k);});
    const Q=n=>(u,v,c)=>[...G.REST[n],rnd()*0+.5];
    hoof(s,1,undefined,(u,v,c)=>[c[0]>0?.13:-.13,.04,c[2]>0?.56:-.59,.35]);
    // Two splinters for ears, a light deep under each brow.
    for(const m of [1,-1]){const e=G.REST['ear'+(m>0?'L':'R')];s.sheet(6,5,(u,v)=>{const a=u*TAU,r=(1-v)**.6*.030*(1+.25*sin(a*2+m))+.001;return [e[0]+m*.004+sin(a)*r*.9+m*.012*v,e[1]+.012+v*.150,e[2]+cos(a)*r*.62-.012*v];},tie('ear'+(m>0?'L':'R')),(u,v)=>[0,.9,.0,.4+m*.1],{Q:()=>brow});}
    eyes(s,2,.0185,.013);for(let i=s.q.length/4;i<s.p.length/3;i++)s.q.push(...brow);
    const spots=[['shankL',0,.0,0],['foreL',0,-.02,0],['hockL',0,0,-.01],['gaskinL',0,0,0],['pastL',0,.01,0],['hpastL',0,.01,0]].flatMap(([b,...o])=>[[b,o],[b.slice(0,-1)+'R',o]]);
    // Where each stone is while they come together: first it lies in the ground some metres off, then it rolls here, then it rises to its place, the feet first, the head last.
    const move=`attribute vec4 piece;uniform float jolt;varying float vA;mat3 roll(vec3 a,float t){float s=sin(t),c=cos(t),k=1.-c;return mat3(k*a.x*a.x+c,k*a.x*a.y+s*a.z,k*a.x*a.z-s*a.y,k*a.x*a.y-s*a.z,k*a.y*a.y+c,k*a.y*a.z+s*a.x,k*a.x*a.z+s*a.y,k*a.y*a.z-s*a.x,k*a.z*a.z+c);}
      float turnA(float r){return r*71.;}
      void set(inout vec3 p,inout vec3 n,mat4 M){vec3 c=piece.xyz;float r=piece.w,h=c.y/2.;vec3 q=p-c;vec3 C=(M*vec4(c,1.)).xyz;mat3 R=mat3(M);
        // They hang loosely: each breathes on its own, and a hard step shakes them apart a little.
        vec3 out1=normalize(vec3(c.x,(c.y-1.2)*.6,0.)+vec3(0.,.001,0.));C+=R*(out1*(.004+.004*sin(clock*1.7+r*40.)-clamp(jolt,-.05,.05)*.30)*step(.95,born));
        float t=clamp((born-.42*h-.10*r)/.44,0.,1.);vA=smoothstep(.80,1.,t);if(t<1.){float a=turnA(r),far=1.3+2.6*fract(r*13.7),e=smoothstep(0.,.55,t),u=smoothstep(.42,1.,t);vec3 g=vec3(sin(a)*far,0.,cos(a)*far);vec3 low=mix(g,vec3(C.x*1.3,0.,C.z*1.15),e);low.y=mix(-.32,.10,smoothstep(0.,.16,t));vec3 at=mix(low,C,u);at.y+=.10*sin(3.14*u);
          float w=(1.-u);vec3 ax=normalize(vec3(g.z,.15,-g.x));mat3 T=roll(ax,-(1.-e)*far*4.5*1.-w*w*1.6);p=at+T*(R*q);n=T*(R*n);}
        else{p=C+R*q;n=R*n;}}\n`;
    const V=SKIN+move+'varying vec3 vW,vN,vP,vL;varying vec4 vI;void main(){mat4 M=bent();vec3 p=position,n=normal;set(p,n,M);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vP=position;vL=normal;vI=info;gl_Position=projectionMatrix*viewMatrix*w;}';
    const b=body(s.done(),`varying float vA;
      void main(){float stuff=vI.x;vec3 V=normalize(cameraPosition-vW),n=normalize(vN),nl=normalize(vL);float s=sunlight(vW,n),deep=stuff>.5?0.:vI.z,tone=vI.w,open=vI.y;vec3 q=vP+tone*3.;mat3 T=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
        if(stuff>1.5){float f=max(0.,dot(n,V));vec3 l=vec3(1.,.50,.14)*(.35+1.5*pow(f,3.))*(.85+.15*sin(clock*1.9))*(1.-blink)*(.06+.94*vA);gl_FragColor=vec4(show(l*1.6),1.);return;}
        vec4 a=grain(q/.34),b=grain(T*q/.11),c=grain(q.zxy/.036),d=grain(T*q.yzx/.0125);
        float lay=dot(q,vec3(.35*sin(tone*41.),1.,.35*cos(tone*57.)))+.05*a.a+.012*b.a,ls=fract(lay/.052),led=smoothstep(0.,.14,ls)*(1.-smoothstep(.86,1.,ls));
        vec3 bump=b.xyz*.30+c.xyz*.34+d.xyz*.26+vec3(0.,(1.-led)*(ls>.5?-1.:1.)*.22,0.);bump-=dot(bump,nl)*nl;vec3 N=normalize(n-bump*.75);
        // Old grey and brown rock, paler where it is worn, cracks, spots of lichen.
        vec3 rock=mix(vec3(.098,.085,.068),vec3(.180,.140,.096),clamp(tone*.8+(a.a-.5)*1.4,0.,1.));rock=mix(rock,vec3(.245,.205,.150),.45*smoothstep(.52,.78,c.a*.4+b.a*.6));rock*=(.72+.36*c.a)*(.78+.42*d.a)*mix(1.,.80+.20*led,.7);
        float net=abs(grain(q/vec3(.15,.22,.15)+b.xyz*.12+5.).a-.5),crack=smoothstep(.018,.004,net)*smoothstep(.45,.6,a.a);rock*=1.-.65*crack;float li=smoothstep(.70,.76,grain(q/.055+9.).a*.7+b.a*.3);rock=mix(rock,vec3(.27,.26,.17),li*.45);
        float up=N.y*.55+n.y*.45,grow=up+.50*(a.a-.5)+.45*(b.a-.5)+.25*(c.a-.5)-.25*smoothstep(1.,.3,vP.y),moss=smoothstep(.40,.60,grow)*(1.-.8*deep);vec3 green=mix(vec3(.045,.078,.018),vec3(.135,.165,.040),clamp(c.a*.9+b.a*.6-.35,0.,1.))*(.6+.8*d.a);
        vec3 col=mix(rock,green,moss*.94);if(stuff>.5){col=mix(vec3(.09,.08,.066),vec3(.17,.145,.11),b.a)*(.7+.6*d.a);moss=0.;}N=normalize(mix(N,normalize(n-(d.xyz-dot(d.xyz,nl)*nl)*.8),moss));
        float ao=mix(.45,1.,open)*(1.-.45*deep);col*=1.-.80*deep;vec3 l=col*(sunCol*max(0.,dot(N,sun))*s*mix(.5,1.,open)+round1(N)*ao);
        // The light that holds them: it comes from between the stones.
        float in1=vA*deep*(.75+.25*sin(clock*1.3+tone*9.))*(1.+4.*abs(jolt)*6.);vec3 amber=vec3(1.,.36,.055);l+=(rock*3.2+.16)*amber*in1*(.30+1.1*deep)*(.45+1.3*a.a*b.a*2.)*1.5+amber*crack*.35*vA*smoothstep(.55,.72,a.a);
        l+=skyCol*.03*(1.-moss)*pow(1.-max(0.,dot(N,V)),4.);gl_FragColor=vec4(show(air(l,vW)),1.);}`,{vert:V});
    const h=hair({mane:520,tail:300,long:.30,tailLong:.86,wide:.0052,broad:.050,loose:1.5,seg:5,shape:'(1.-t*t)*(.8+.4*t)',paint:`vec3 N=normalize(vN);float s=sunlight(vW,N),t=vH.x;vec3 c=mix(vec3(.040,.070,.016),vec3(.135,.165,.048),t*.7+.3*fract(vH.y*7.));c=mix(c,vec3(.26,.215,.090),step(.72,fract(vH.y*13.))*.7);if(t>.8&&fract(vH.y*31.)>.94)c=vec3(.55,.50,.42);
        vec3 o=c*(.45+.75*t)*(sunCol*(.35+.65*abs(dot(N,sun)))*s+mix(vec3(.13,.135,.07),skyCol,.7)*.75);gl_FragColor=vec4(show(air(o,vW)),1.);`});
    // Small lights in the joints of the legs, where the air between the stones is widest.
    puffs.lights=()=>U.born.value<.85?[]:spots.map(([b,o],i)=>{const q=life.bone(b),v=life.spin(q.slice(3),o);return [life.toWorld([q[0]+v[0],q[1]+v[1],q[2]+v[2]]),.105,.42+.10*sin(S.time*1.7+i)-min(.2,S.jolt*3),[1,.46,.10]];});
    return {body:b,hair:h,long:.30,tailLong:.86,stiff:3,light:.55,fall:.45,count,step(){for(const q of S.beats)beat(q,{dust:2.6,crumbs:2.2,big:1.35,a:.40,tint:[.25,.20,.135],crumb:[.12,.10,.08]});},
      summon:rise(3.1,{start(){for(let i=0;i<30;i++){const a=rnd(0,TAU),r=rnd(1,3.6);puffs.add({at:[S.x+sin(a)*r,S.y+.03,S.z+cos(a)*r],v:[-sin(a)*rnd(.5,1.4),rnd(.1,.5),-cos(a)*rnd(.5,1.4)],size:rnd(.25,.5),a:.38,life:rnd(1.1,2.2),tint:[.26,.21,.14],kind:0});}},
        go(u,dt){if(u<.75&&rnd()<dt*16){const a=rnd(0,TAU),r=rnd(.3,1.2);puffs.add({at:[S.x+sin(a)*r,S.y+.03,S.z+cos(a)*r],v:[sin(a)*.5,rnd(.1,.4),cos(a)*.5],size:rnd(.2,.4),a:.30,life:rnd(.8,1.4),tint:[.26,.21,.14],kind:0});}}})};};

  // ==================== B: the old machine ====================
  // Under it a dark body of cables and joints; over it plates, each bent to the same build: a piece of the way round a limb (from .. to, in degrees from the front or the top), standing off a little.
  make.B=()=>{const s=sack(),D=PI/180,hull=H.groups.filter(g=>!g.cut),under=(x,y,z,l)=>H.field(x,y,z,l)+.004+.018*ease(.62,1.02,y),none=[[0,0]];let count=0;
    skin(s,4,2.1,under,q=>[[...q,-1],[0,0]]);
    // a, b: the ends of the middle line [y, z]; x: how far to its left; from, to: along it; r0, r1: round it; o: {out, tilt (it stands off more at its end, like scales), line (a line of light), order (when it unfolds)}.
    const plate=(bone,a,b,x,from,to,r0,r1,o={})=>{for(const m of o.mid?[1]:[1,-1]){const F=tie(o.mid?bone:bone+(m>0?'L':'R')),fl=o.field||hull,d=[b[0]-a[0],b[1]-a[1]],L=hypot(...d),n=[d[1]/L,-d[0]/L],M=o.m||7,K=o.k||8,top=[],look=[],out=o.out??.013;
      const spot=(u,v,h)=>{const sl=(o.skew||0)*(v-.5)*(o.mid?abs(v-.5)*4*(v<.5?-1:1):1),w=mix(from,to,u)+sl,A1=mix(r0,r1,v)*D,c=[a[0]+d[0]*w,a[1]+d[1]*w],e=[sin(A1),cos(A1)*n[0],cos(A1)*n[1]],g=x&&e[0]<0?min(.5,-.92*x/e[0]):.5,q=H.hitIn([x+e[0]*g,c[0]+e[1]*g,c[1]+e[2]*g],[x*(.999),c[0],c[1]],fl),t=h*(out+(o.tilt||0)*u);return [m*(q[0]+e[0]*t),q[1]+e[1]*t,q[2]+e[2]*t];};
      for(let j=0;j<=K;j++)for(let i=0;i<=M;i++)top.push(spot(i/M,j/K,1));const at=(i,j)=>top[j*(M+1)+i],mid=at(M>>1,K>>1),order=o.order??.2,lu=hypot(...[0,1,2].map(i=>at(M,K>>1)[i]-at(0,K>>1)[i])),lv=(()=>{let l=0;for(let j=0;j<K;j++)l+=hypot(...[0,1,2].map(i=>at(M>>1,j+1)[i]-at(M>>1,j)[i]));return l;})(),kind1=(o.mat||0)+(o.line?.5:0),Q=[...mid,order],r=rnd(),o0=s.p.length/3;count++;
      const cross=(p,q)=>{const c=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l=hypot(...c)||1;return c.map(v=>v/l*m);},sub=(p,q)=>p.map((v,i)=>v-q[i]);
      for(let j=0;j<=K;j++)for(let i=0;i<=M;i++){const N=cross(sub(at(i,min(K,j+1)),at(i,max(0,j-1))),sub(at(min(M,i+1),j),at(max(0,i-1),j)));s.point(at(i,j),N,F,[kind1,.95,i/M*lu,j/K*lv],Q,[lu,lv]);look.push(N);}
      const face=(a,b,c)=>m>0?s.x.push(a,b,c):s.x.push(a,c,b);for(let j=0;j<K;j++)for(let i=0;i<M;i++){const q=o0+j*(M+1)+i,w=q+M+1;face(q,q+1,w);face(q+1,w+1,w);}
      // Its edge: a wall down to the body.
      const ring=[];for(let i=0;i<M;i++)ring.push([i,0]);for(let j=0;j<K;j++)ring.push([M,j]);for(let i=M;i>0;i--)ring.push([i,K]);for(let j=K;j>0;j--)ring.push([0,j]);const w0=s.p.length/3,R=ring.length;for(let i=0;i<=R;i++){const [a1,b1]=ring[i%R],p=at(a1,b1),N=look[b1*(M+1)+a1],e=sub(p,mid),k=e[0]*N[0]+e[1]*N[1]+e[2]*N[2],f=e.map((v,j)=>v-N[j]*k),l=hypot(...f)||1,g=f.map(v=>v/l);s.point(p,g,F,[kind1-(o.line?.5:0),.8,.004,.004],Q,[lu,lv]);s.point(p.map((v,j)=>v-N[j]*(out+(o.tilt||0)+.010)),g,F,[kind1-(o.line?.5:0),.2,.012,.012],Q,[lu,lv]);}
      for(let i=0;i<R;i++){const q=w0+i*2;face(q,q+2,q+1);face(q+1,q+2,q+3);}}};
    // Back, ribs, belly.
    const T0=[1.20,-.72],T1=[1.20,.72],z=v=>(v+.72)/1.44,back=[[-.70,-.505],[-.495,-.300],[-.290,-.095],[-.085,.110],[.120,.300],[.310,.480]];
    back.forEach(([a,b],i)=>{plate(i<2?'pelvis':i<4?'loin':'chest',T0,T1,0,z(a),z(b),-40,40,{mid:1,tilt:-.006,out:.020,k:10,order:.05+.04*i,line:i===2||i===4});});
    [[-.300,-.140,'pelvis'],[-.130,.030,'loin'],[.040,.190,'chest'],[.200,.345,'chest']].forEach(([a,b,n],i)=>{for(const m of [1,-1]){if(i===2&&m>0)continue;plateSide(m,n,T0,T1,z(a),z(b),43,112,{tilt:.007,out:.012,order:.12+.03*i,line:i===1,skew:.012});}});
    [[-.200,.000,'loin'],[.010,.170,'loin'],[.180,.360,'chest']].forEach(([a,b,n],i)=>plate(n,T0,T1,0,z(a),z(b),122,238,{mid:1,field:hull.filter(g=>!g.side),out:.012,order:.2+.03*i,k:10}));
    function plateSide(m,n,...r){const [A0,A1,f,t,r0,r1,o]=r;plate(n,A0,A1,0,f,t,m>0?r0:-r1,m>0?r1:-r0,{...o,mid:1});}
    // Breast, shoulder, haunch.
    plate('chest',[1.36,.60],[.94,.62],0,.10,.92,-66,66,{mid:1,out:.018,k:10,order:.26,line:1});
    plate('blade',[1.46,.42],[1.10,.66],.08,.02,.96,38,142,{out:.020,m:8,k:8,order:.22});plate('arm',[1.12,.60],[.90,.46],.10,.12,1.0,20,150,{out:.014,order:.30});
    plate('pelvis',[1.36,-.36],[1.30,-.74],.06,.04,.96,20,104,{out:.018,m:8,order:.10});plate('thigh',[1.24,-.46],[.94,-.40],.10,.06,.98,28,150,{out:.020,m:8,k:9,order:.30,line:1});plate('thigh',[1.18,-.60],[.88,-.56],.10,.05,.96,95,200,{out:.012,order:.32});
    plate('pelvis',[1.44,-.60],[1.02,-.60],.02,.04,.96,98,172,{out:.014,order:.14});
    // Legs: shells before and behind, a cap on each joint, a rod where the sinew runs.
    const leg=H.fore,hind=H.hind,lf=[leg],lh=[hind];
    plate('fore',[.90,.505],[.53,.505],.140,.04,.95,-82,82,{field:lf,out:.012,k:7,m:6,order:.40,line:1});plate('fore',[.88,.505],[.56,.505],.140,.06,.94,102,258,{field:lf,out:.009,k:6,m:5,order:.42});plate('knee',[.525,.512],[.44,.512],.135,.0,1,-95,95,{field:lf,out:.013,k:7,m:4,order:.48});
    plate('shank',[.43,.505],[.21,.502],.132,.05,.95,-88,88,{field:lf,out:.009,k:6,m:5,order:.52});plate('past',[.185,.500],[.10,.548],.130,.0,.92,-85,85,{field:lf,out:.008,k:6,m:3,order:.58});
    plate('gaskin',[.93,-.385],[.64,-.600],.150,.10,.96,-78,86,{field:lh,out:.012,k:7,m:6,order:.40,line:1});plate('gaskin',[.93,-.385],[.66,-.590],.150,.16,.92,106,250,{field:lh,out:.008,k:6,m:5,order:.42});plate('hock',[.60,-.640],[.49,-.650],.129,.0,1,-92,92,{field:lh,out:.012,k:7,m:4,order:.48});
    plate('hock',[.46,-.648],[.23,-.646],.126,.05,.96,-88,88,{field:lh,out:.009,k:6,m:5,order:.53});plate('hpast',[.185,-.640],[.10,-.598],.125,.0,.92,-85,85,{field:lh,out:.008,k:6,m:3,order:.58});
    for(const m of [1,-1])for(const [n,a,b,r] of [['shank',[.42,.458],[.20,.462],.0095],['hock',[.55,-.712],[.21,-.690],.0100],['gaskin',[.80,-.600],[.62,-.706],.0095],['fore',[.86,.425],[.52,.466],.0100]]){const c=[m*(a[1]>0?.133:.130),(a[0]+b[0])/2,(a[1]+b[1])/2];for(const [q,f,t] of [[1,0,1],[1.55,.0,.55]])s.sheet(7,1,(u,v)=>{const w=mix(f,t,v),g=u*TAU;return [c[0]+sin(g)*r*q,a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w+cos(g)*r*q];},tie(n+(m>0?'L':'R')),(u,v)=>[5,q>1?.6:1,v,u],{flip:true,Q:[...c,.5],Z:[1,1]});}
    // Neck: scales that slide over each other; head: brow, nose, muzzle, cheeks.
    const N0=[1.33,.60],N1=[1.875,1.035];for(let i=0;i<6;i++){const a=i/6+.01,b=(i+1)/6+.004,n=i<2?'neck1':i<4?'neck2':'neck3';plate(n,N0,N1,0,a,b,-58,58,{mid:1,out:.016,tilt:-.010,k:9,m:4,order:.62+.03*i});for(const m of [1,-1])plateSide(m,n,N0,N1,a,b,61,146,{out:.012,tilt:-.007,m:4,k:7,order:.63+.03*i,skew:-.05,line:i===3});}
    const E0=H.hd(0,0),E1=H.hd(.60,0),hf=hull.filter(g=>g.seg.every(q=>q[19]===A.head&&q[20]===A.head));plate('head',E0,E1,0,.0,.40,-56,56,{field:hf,mid:1,out:.012,k:10,order:.86,line:1});plate('head',E0,E1,0,.415,.77,-66,66,{field:hf,mid:1,out:.010,k:9,order:.90});plate('head',E0,E1,0,.785,.985,-178,178,{field:hf,mid:1,out:.006,k:16,m:4,order:.94});
    for(const m of [1,-1]){plateSide(m,'head',E0,E1,.10,.46,72,168,{field:hf,out:.010,order:.88});plateSide(m,'head',E0,E1,.475,.77,72,176,{field:hf,out:.007,order:.92,k:6});}
    {const [y,q]=H.hd(.545,-.004);s.sheet(12,5,(u,v)=>{const g=u*TAU,w=v*1.25+1e-3,f=[sin(w)*sin(g),0,0],a=cos(w),b1=sin(w)*cos(g),d=[f[0],-.755*a+.656*b1,.656*a+.755*b1],h=H.hitIn([d[0]*.2,y+d[1]*.2,q+d[2]*.2],[0,y,q],hf);return h.map((e,j)=>e+d[j]*.004);},tie('head'),(u,v)=>[1,.8,v*.5,u],{Q:[0,y,q,.95],Z:[1,1]});}   // the end of the muzzle
    // Slow rings on shoulders and hips, one round each eye.
    const rings=(bone,y,z0,off,l,order)=>{for(const m of [1,-1]){const x=H.hitIn([.6,y,z0],[0,y,z0],hull)[0]+off;l.forEach(([R,r,mat,w,push=0],i)=>s.sheet(R>.05?34:20,6,(u,v)=>{const a=u*TAU,b=v*TAU;return [m*(x+push+sin(b)*r*.8),y+cos(a)*(R+cos(b)*r),z0+sin(a)*(R+cos(b)*r)];},tie(bone+(m>0?'L':'R')),(u,v)=>[mat,.9,u,v],{flip:m<0,Q:[m*x,y,z0,order],Z:[w*m,R]}));
        s.sheet(18,4,(u,v)=>{const a=u*TAU,r=(1-v)*l[0][0]*.98+1e-4;return [m*(x-.008+.012*v),y+cos(a)*r,z0+sin(a)*r];},tie(bone+(m>0?'L':'R')),(u,v)=>[7,.8,u,v],{flip:m>0,Q:[m*x,y,z0,order],Z:[0,l[0][0]]});}};
    rings('blade',1.215,.535,.026,[[.128,.013,3,0],[.094,.0095,3.5,.23,.004],[.060,.008,3,-.41,.008],[.026,.014,6,0,.008]],.36);rings('pelvis',1.235,-.500,.026,[[.140,.014,3,0],[.104,.010,3.5,-.19,.004],[.068,.008,3,.37,.008],[.028,.015,6,0,.008]],.34);
    {const [y,q]=H.hd(.148,.004);for(const m of [1,-1]){const x=H.hitIn([.3,y,q+.03],[0,y,q-.02],hull),c=[m*(x[0]+.006),y,q+.004];for(const [R,r,mat,w] of [[.033,.0065,3,0],[.0245,.004,3.5,.6]])s.sheet(20,5,(u,v)=>{const a=u*TAU,b=v*TAU;return [c[0]+m*sin(b)*r,c[1]+cos(a)*(R+cos(b)*r),c[2]+sin(a)*(R+cos(b)*r)];},tie('head'),(u,v)=>[mat,.9,u,v],{flip:m<0,Q:[...c,.9],Z:[w*m,R]});s.sheet(12,6,(u,v)=>{const a=u*TAU,b=v*PI*.5;return [c[0]+m*(cos(b)*.010-.002),c[1]+sin(b)*sin(a)*.024,c[2]+sin(b)*cos(a)*.024];},tie('head'),(u,v)=>[2,1,u,v],{flip:m<0,Q:[...c,.9],Z:[1,1]});}}
    hoof(s,1,undefined,(u,v,c)=>[c[0]>0?.13:-.13,.05,c[2]>0?.56:-.59,.62]);while(s.z.length<s.p.length/3*2)s.z.push(1,1);ears(s,1,()=>[0,1.96,1.05,.97]);while(s.z.length<s.p.length/3*2)s.z.push(.2,.2);
    const move=`attribute vec4 piece;attribute vec2 size;uniform float jolt;varying vec2 vS;varying float vO;mat3 roll(vec3 a,float t){float s=sin(t),c=cos(t),k=1.-c;return mat3(k*a.x*a.x+c,k*a.x*a.y+s*a.z,k*a.x*a.z-s*a.y,k*a.x*a.y-s*a.z,k*a.y*a.y+c,k*a.y*a.z+s*a.x,k*a.x*a.z+s*a.y,k*a.y*a.z-s*a.x,k*a.z*a.z+c);}
      // Folded it is a flat dark thing no bigger than a shield. It falls, lies, then opens: the shell of the trunk first, low on the ground; out of it the legs, which lift it; last the neck and the head. Each plate swings on its hinge. What is under them grows after them.
      void set(inout vec3 p,inout vec3 n,mat4 M){vec3 c=piece.xyz;float o=piece.w;if(size.x!=0.&&info.x>2.9&&info.x<3.9){mat3 W=roll(vec3(1.,0.,0.),clock*size.x);p=c+W*(p-c);n=W*n;}
        vec3 P=(M*vec4(p,1.)).xyz;n=mat3(M)*n;if(born>=1.){p=P;return;}float fall=max(0.,1.-born/.13),h=smoothstep(.40,.82,born),wide=smoothstep(.17,.50,born);vec3 lie=vec3(-.1*fall,.055+1.25*fall*(2.-fall),1.5*fall);mat3 toss=roll(normalize(vec3(1.,.2,.3)),fall*5.);
        vec3 full=vec3(mix(.30,1.,wide),mix(mix(.05,.36,wide),1.,h),mix(.17,1.,wide));if(o<0.){float late=c.y<.85?.70:c.z>.66&&c.y>1.25?.76+.12*(c.y-1.25):.42;p=lie*(1.-wide)+mix(vec3(0.,1.20,clamp(P.z,-.6,.5)),P,smoothstep(late,late+.16,born))*full;return;}
        float t=clamp((born-.20-.42*o)/.34,0.,1.),g=1.-pow(1.-t,3.);g+=.10*sin(3.14159*g)*t;vec3 C=(M*vec4(c,1.)).xyz;vec3 nest=o>.6?vec3(C.x*.6,1.28,.40):o>.385?vec3(C.x*.9,1.08,C.z>0.?.44:-.48):vec3(C.x,C.y,C.z*.5);vec3 pack=mix(vec3(C.x*.42,(o-.5)*.07,C.z*.15),nest*full,smoothstep(.20,.46,born)*step(.385,o));vec3 at=lie*(1.-t*t)*(1.-wide*step(.385,o))+toss*mix(pack,C*full,smoothstep(0.,1.,t));vec3 hinge=normalize(vec3(C.z*.6+.2,.0,-C.x*2.-.1));mat3 T=toss*roll(hinge,(1.-g)*2.9);float k=mix(.34,1.,smoothstep(0.,.8,t));p=at+T*((P-C)*k);n=T*n;}\n`;
    const V=SKIN+move+'varying vec3 vW,vN,vP,vL;varying vec4 vI;void main(){mat4 M=bent();vec3 p=position,n=normal;set(p,n,M);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vP=position;vL=normal;vI=info;vS=size;vO=piece.w;gl_Position=projectionMatrix*viewMatrix*w;}';
    const b=body(s.done(),`varying vec2 vS;varying float vO;
      float thin(float d,float w,float px){return (1.-smoothstep(w-px*.5,w+px*.7,d))*min(1.,w*1.4/px);}
      void main(){float stuff=floor(vI.x+.01);bool lit=fract(vI.x+.01)>.3;vec3 V=normalize(cameraPosition-vW),n=normalize(vN),nl=normalize(vL),q=vP;float s=sunlight(vW,n),open=vI.y,wake=smoothstep(.80,.97,born-.1*vO+.1*step(1.,born)),px=length(fwidth(vP))*.7+1e-5;mat3 T=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
        const vec3 fire=vec3(1.,.50,.13);float pulse=.72+.28*sin(clock*1.6-q.z*3.+q.y*2.);
        if(stuff==2.||stuff==6.){float r=stuff==2.?1.-vI.w:0.,f=max(0.,dot(n,V));if(stuff==2.){r=vI.w;vec3 l=fire*(1.9*smoothstep(.42,.30,r)+.55*smoothstep(1.,.3,r)*(.55+.45*step(.5,fract(vI.z*14.))))*wake+vec3(.02);l+=skyCol*.35*pow(1.-f,3.);gl_FragColor=vec4(show(l),1.);}else gl_FragColor=vec4(show(fire*(.25+1.5*f*f)*pulse*wake+vec3(.02,.016,.012)),1.);return;}
        vec4 a=grain(q/.30),b=grain(T*q/.075),c=grain(q.zxy/.022),d=grain(T*q.yzx/.0070),run=grain(q*vec3(1./.05,1./.42,1./.05)+7.);
        if(stuff==4.){   // what is under the plates: ribbed hose, dark, a glow deep in it
          float rib=abs(fract(q.y*.0+(q.z*.75+q.y*.66)/.016)-.5)*2.,k=1.-smoothstep(.006,.016,px);vec3 col=vec3(.012,.011,.010)*(.6+.9*mix(.5,rib,k));vec3 l=col*(sunCol*max(0.,dot(n,sun))*s+round1(n)*open);l+=(skyCol*.05+sunCol*s*shine(n,V,30.)*.05)*mix(1.,rib,k)*open;l+=fire*.05*wake*pulse*smoothstep(.50,.74,b.a*.6+a.a*.4)*(1.-open*.5);gl_FragColor=vec4(show(air(l,vW)),1.);return;}
        // Old dark metal: green where rain ran and dirt stayed, bright where it is rubbed, moss on its back.
        float e=stuff==0.?min(min(vI.z,vS.x-vI.z),min(vI.w,vS.y-vI.w)):.05,green=smoothstep(.44,.64,run.a*.45+b.a*.35+a.a*.25+.5*smoothstep(.030,.0,e)*(.3+c.a)-.06),bright=smoothstep(.55,.78,c.a*.6+d.a*.4);
        vec3 col=mix(vec3(.026,.023,.021),vec3(.078,.060,.040),bright);col=mix(col,vec3(.046,.098,.070)*(.55+1.0*c.a),green*.86);float dirt=smoothstep(.56,.80,a.a*.5+b.a*.5+.30*max(0.,n.y)-.02);col=mix(col,vec3(.085,.100,.034)*(.6+.7*c.a),dirt*.72);
        vec3 N=normalize(n-((b.xyz-dot(b.xyz,nl)*nl)*.08+(c.xyz-dot(c.xyz,nl)*nl)*.10+(d.xyz-dot(d.xyz,nl)*nl)*.08));float gloss=(1.-.75*dirt)*(.55+.45*bright)*(1.-.45*green);
        float rub=thin(e,.0028,px)*smoothstep(.30,.55,c.a+.1);vec3 shines=vec3(0.);
        if(stuff==0.){col=mix(col,vec3(.24,.185,.115),rub*.85);gloss+=rub*.4;float in1=abs(e-.0135);col*=1.-.72*thin(in1,.0011,px);   // a groove along the edge; rivets
          vec2 uv=min(vI.zw,vS-vI.zw);float R=length(uv-vec2(.0225));col*=1.-.6*thin(abs(R-.0042),.0008,px);col=mix(col,vec3(.12,.095,.062),.6*thin(R,.0034,px));
          if(lit){float x=vI.z,w=abs(vI.w-vS.y*.5),L=min(abs(w-vS.y*.17),1.),on=step(.030,vI.z)*step(vI.z,vS.x-.030);float u=thin(L,.0016,px)*on;col*=1.-.7*thin(L,.0050,px)*on;float go=.55+1.1*smoothstep(.86,1.,fract(q.z*.55+q.y*.35+clock*.22));shines+=fire*(u*3.0+.075*exp(-L/.012)*on)*go*wake;}
          vec4 cut=grain(vec3(q.y*21.+q.z*8.,q.y*1.6,q.z*2.3+3.));col=mix(col,vec3(.17,.135,.09),.45*thin(abs(cut.a-.5)*.05,.0007,px)*smoothstep(.5,.62,a.a));}
        else if(stuff==1.){col=mix(col,vec3(.16,.125,.08),.5*smoothstep(.6,1.,vI.z));}
        else if(stuff==3.){float t=abs(fract(vI.z*(lit?24.:36.))-.5);col*=1.-.6*smoothstep(.40,.47,t);col=mix(col,vec3(.15,.115,.070),.35);if(lit){float k=smoothstep(.12,.20,abs(vI.w-.25))*0.+smoothstep(.10,.04,abs(vI.w-.25));shines+=fire*k*1.5*step(.18,fract(vI.z*3.))*pulse*wake;}}
        else if(stuff==5.){col=vI.y<.8?col:mix(vec3(.16,.13,.095),vec3(.24,.20,.15),c.a);gloss=.9;}
        else if(stuff==7.){float r=1.-vI.w;col*=.45;shines+=fire*.12*wake*smoothstep(.06,.0,abs(r-.62))+fire*.10*wake*smoothstep(.55,.0,r);gloss*=.4;}
        float ao=open*mix(.55,1.,smoothstep(.0,.9,vP.y));vec3 R=reflect(-V,N);float f=.05+.55*pow(1.-max(0.,dot(N,V)),5.),up=smoothstep(-.35,.55,R.y);vec3 env=mix(vec3(.10,.10,.055),skyCol*vec3(1.,.90,.74)*mix(1.4,.65,up),up),hit=sunCol*s;
        vec3 l=col*(hit*max(0.,dot(N,sun))+round1(N)*ao)+gloss*(env*mix(vec3(.105,.082,.058),vec3(.55),f)*ao+hit*vec3(1.,.86,.66)*(.20*pow(max(0.,dot(R,sun)),10.)+.55*pow(max(0.,dot(R,sun)),70.)));
        gl_FragColor=vec4(show(air(l,vW)+shines),1.);}`,{vert:V});
    const h=hair({mane:210,tail:150,long:.27,tailLong:1.0,wide:.0060,broad:.010,loose:.45,seg:6,shape:'(root.w>1.5?.75:(1.-.55*t))',paint:`vec3 V=normalize(cameraPosition-vW),N=normalize(vN),R=reflect(-V,N);float s=sunlight(vW,N),t=vH.x,tail=step(1.5,vH.z);vec4 g=grain(vec3(vH.y*70.,t*7.,vH.z*3.));vec3 c=mix(mix(vec3(.030,.026,.022),vec3(.10,.075,.045),g.a),vec3(.050,.105,.080),smoothstep(.45,.65,g.a+.25*fract(vH.y*9.)-.1)*.8);c*=1.-.35*tail*step(.5,fract(t*26.));
        vec3 l=c*(sunCol*max(0.,dot(N,sun))*s+mix(vec3(.12,.12,.06),skyCol,N.y*.5+.5)*.9)+sunCol*s*.22*pow(max(0.,dot(R,sun)),14.)+skyCol*.10*smoothstep(-.2,.8,R.y);float on=smoothstep(.93,.97,t)*mix(.7,1.,step(.5,fract(vH.y*5.)))*(1.-.75*tail)+tail*smoothstep(.06,.0,abs(fract(t*1.3-clock*.55+vH.y*3.)-.5))*.40*step(.65,fract(vH.y*11.));gl_FragColor=vec4(show(air(l,vW)+vec3(1.,.50,.13)*on*1.7),1.);`});
    const spark=(p,v,n)=>{for(let i=0;i<n;i++)puffs.add({at:[...p],v:[v[0]+rnd(-1.6,1.6),rnd(.6,2.8),v[2]+rnd(-1.6,1.6)],size:rnd(.006,.012),spin:9,life:rnd(.2,.5),tint:[2.2,1.0,.25],kind:2});};let fell=0;
    puffs.lights=()=>U.born.value<.97?[]:[['bladeL',1.215,.535,.27],['bladeR',1.215,.535,-.27],['pelvis',1.235,-.5,.30],['pelvis',1.235,-.5,-.30],['head',...H.hd(.148,.004),.115],['head',...H.hd(.148,.004),-.115]].map(([n,y,z0,x],i)=>{const b=life.bone(n),r=G.REST[n],v=life.spin(b.slice(3),[x-r[0],y-r[1],z0-r[2]]);return [life.toWorld([b[0]+v[0],b[1]+v[1],b[2]+v[2]]),i<4?.16:.10,(i<4?.22:.36)*(.8+.2*sin(S.time*1.6+i)),[1,.52,.14]];});
    return {body:b,hair:h,long:.27,tailLong:1.0,stiff:5,light:.45,count,step(){for(const q of S.beats)beat(q,{dust:1.9,crumbs:2.2,big:1.15,a:.36,tint:[.25,.20,.13],crumb:[.055,.045,.025]});},
      summon:rise(2.7,{start(){fell=0;},go(u){if(!fell&&u>.13){fell=1;const p=[S.x,S.y+.04,S.z];spark(p,[0,0,0],10);for(let i=0;i<12;i++){const a=rnd(0,TAU);puffs.add({at:[S.x+sin(a)*.2,S.y+.03,S.z+cos(a)*.2],v:[sin(a)*rnd(.8,1.9),rnd(.1,.4),cos(a)*rnd(.8,1.9)],size:rnd(.15,.32),a:.40,life:rnd(.7,1.3),tint:[.26,.21,.14],kind:0});}}}})};};

  // ==================== C: the wind ====================
  // Streams of air that run over the build of a horse, from its nose to its tail and up its legs, and leave it there; a veil of dust where they turn away from you, so that its outline shows; leaves on their way.
  make.C=()=>{const s=sack();skin(s,0,1.42);hoof(s,0);ears(s,0);
    const way=(p,n)=>{const [x,y,z]=p;let d=y>1.18&&z>.52?(z>1.02&&y+z*1.15>3.02-.0?[0,.62,-.78]:z>1.02?[0,.755,-.656]:[0,-.62,-.78]):y<.93?[0,.965,-.26]:[0,.10*sin(z*5+x*9),-1];const k=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];d=d.map((v,i)=>v-n[i]*k);const l=hypot(...d)||1;return d.map(v=>v/l);};
    const slope=p=>{const e=.006,f=H.field,g=[f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)],l=hypot(...g)||1;return g.map(v=>v/l);};
    const lines=[],P=s.p,count=P.length/3,o0=count;const ribbon=(at,steps,wide)=>{let p=[...at],lift=rnd(.002,.022),W=H.follow(...at);const l=[],tw=rnd(-.5,.5),len=rnd(.030,.052);for(let i=0;i<=steps;i++){let n=slope(p),d;const f=H.field(...p),off=p[2]<-.80&&p[1]>.95||p[2]<-.74&&p[1]<=.95&&p[1]>.62;if(!off){p=p.map((v,j)=>v-n[j]*(f-lift));W=H.follow(...p);d=way(p,n);const c=[n[1]*d[2]-n[2]*d[1],n[2]*d[0]-n[0]*d[2],n[0]*d[1]-n[1]*d[0]],k=tw*sin(i*.45+tw*9);d=d.map((v,j)=>v+c[j]*k*.5);}else d=[tw*.12,.02,-1];
        l.push({p:[...p],n,W});p=p.map((v,j)=>v+d[j]*len);lift+=.0011;}lines.push(l);const r=rnd(),b=s.p.length/3;l.forEach((e,i)=>{const q=l[min(steps,i+1)].p,g=l[max(0,i-1)].p,d=q.map((v,j)=>v-g[j]);for(const m of [-1,1])s.point(e.p,e.n,e.W,[1+r*.9,i/steps,m*wide,rnd()*0+wide],[...d.map(v=>v/(hypot(...d)||1)),r]);if(i){const a=b+i*2-2;s.x.push(a,a+1,a+2,a+1,a+3,a+2);}});};
    for(let i=0;i<count;i++)s.q.push(0,0,-1,.5);let made1=0,g=0;while(made1<450&&g++<4000){const i=floor(rnd()*count)*3,p=[P[i],P[i+1],P[i+2]],leg=p[1]<.92;if(rnd()>(leg?.36:p[2]>.95?1:.72))continue;made1++;ribbon(p,leg?7:13,rnd(.0022,.0068));}
    const V=SKIN+`attribute vec4 piece;varying vec3 vW,vN,vP,vL;varying vec4 vI;varying float vR,vC;void main(){mat4 M=bent();vec3 p=(M*vec4(position,1.)).xyz,n=mat3(M)*normal;float st=info.x,t=info.y,r=piece.w,e=1.;vR=r;
        if(st>.95){float a=t*t*pace;p.z-=a*.42;p+=vec3(sin(clock*9.+r*40.-t*5.),cos(clock*11.+r*60.-t*6.),0.)*(.006+.040*a);}
        if(born<1.&&st<.95)e=smoothstep(.52,1.,born);else if(born<1.){float k=clamp(born*1.5-.50*r,0.,1.);e=smoothstep(0.,1.,k);float w=(1.-e)*(7.+3.*r),s=sin(w),c=cos(w),R=1.+(1.-e)*(1.1+1.2*r);p=vec3((p.x*c+p.z*s)*R,mix(.25+1.7*r*born,p.y,e),(-p.x*s+p.z*c)*R);}vC=e;
        vec4 w=modelMatrix*vec4(p,1.);if(st>.95){vec3 d=mat3(modelMatrix)*(mat3(M)*piece.xyz),v=cameraPosition-w.xyz;w.xyz+=normalize(cross(d,v)+1e-6)*info.z*(.35+1.5*sin(3.1416*min(1.,t*1.08+.04)));}
        vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vP=position;vL=normal;vI=info;gl_Position=projectionMatrix*viewMatrix*w;}`;
    const PALE='vec3 pale(float k,vec3 N,float s){return mix(vec3(.46,.35,.22),vec3(.78,.68,.52),k)*(sunCol*(.40+.38*max(0.,dot(N,sun)))*s+skyCol*.55);}\n',mist={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
    const b=body(s.done(),PALE+`varying float vR,vC;void main(){vec3 V=normalize(cameraPosition-vW),n=normalize(vN);float s=mix(.55,1.,sunlight(vW,n)),a;vec3 c;
        if(vI.x<.95){   // the veil: dust that streams along the body, thick where it is seen edge on
          vec3 q=vP;q.z+=clock*(.55+1.9*pace);if(vP.y<.9)q=vec3(vP.x,vP.y-clock*(.35+1.1*pace),vP.z*2.);vec4 g=grain(q/vec3(.10,.10,.42)),h=grain(q/vec3(.030,.030,.16)+g.xyz*.25);float nv=abs(dot(n,V)),rim=pow(1.-nv,1.7),f=g.a*.55+h.a*.45;
          a=(.24+.95*rim)*smoothstep(.26,.60,f+.26*rim)*.92+.06+.10*smoothstep(1.,.7,vP.y);float gone=smoothstep(-.55,-.95,vP.z)*.4;a*=1.-gone;a*=vC*smoothstep(.0,.25,vC*1.15-.15-f*.4+.1);c=pale(.25+.75*f,normalize(n+vec3(0.,.3,0.)),s)*(.80+.35*rim);
          float eye=length(vec3(0.,vP.yz-vec2(${H.hd(.148,.004).map(v=>v.toFixed(4)).join()})))/.024;if(abs(vP.x)>.03&&vP.y>1.6){c=mix(c,vec3(.10,.085,.07),smoothstep(1.25,.7,eye)*.9);a=mix(a,.80*vC,smoothstep(1.25,.7,eye));}}
        else{float t=vI.y,run=fract(t*.8-clock*(.9+1.2*pace)*(.7+.6*vR)+vR*7.),d=abs(vI.z)/max(vI.w,1e-4);a=smoothstep(0.,.16,t)*smoothstep(1.,.62,t)*(.22+.78*smoothstep(.0,.35,run)*smoothstep(1.,.5,run))*(.35+.65*fract(vR*13.))*mix(.75,1.,vC)*smoothstep(0.,.08,born);a*=.86;c=pale(.55+.45*fract(vR*7.),normalize(n+vec3(0.,.5,0.)),s)*1.05;}
        if(a<.004)discard;a=min(a,.96);gl_FragColor=vec4(show(air(c,vW))*a,a);}`,{vert:V,material:mist});b.mesh.renderOrder=12;
    // Its shadow is thin.
    b.shade.material.fragmentShader='void main(){vec2 p=floor(gl_FragCoord.xy);if(fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)>.45)discard;gl_FragColor=vec4(1.);}';
    const h=hair({mane:460,tail:380,long:.50,tailLong:1.45,wide:.0056,broad:.012,loose:1.5,lock:.55,seg:8,shape:'(.5+1.4*sin(3.1416*min(1.,t*1.05)))',material:mist,paint:`vec3 N=normalize(vN);float s=mix(.6,1.,sunlight(vW,N)),t=vH.x,r=vH.y,run=fract(t*.7-clock*(.8+1.1*pace)*(.7+.5*r)+r*9.),a=smoothstep(0.,.06,t)*pow(1.-t,.9)*(.18+.82*smoothstep(.0,.35,run)*smoothstep(1.,.5,run))*(.10+.50*fract(r*13.)*fract(r*13.));vec3 c=mix(vec3(.46,.35,.22),vec3(.74,.63,.47),fract(r*7.))*(sunCol*(.40+.38*max(0.,dot(N,sun)))*s+skyCol*.45);if(a<.004)discard;gl_FragColor=vec4(show(air(c,vW))*a,a);`});h.mesh.renderOrder=13;h.shade.visible=false;
    // Leaves: each rides on one of the streams; when that ends it takes another.
    const eyeAt=H.hd(.148,.004),LEAF=[[.105,.070,.020],[.135,.088,.026],[.052,.078,.020],[.165,.055,.018],[.16,.125,.040]],leaves=Array.from({length:230},()=>({l:lines[floor(rnd()*lines.length)],t:rnd(),v:rnd(.5,1.1),r:rnd(),size:rnd(.012,.024),c:LEAF[floor(rnd()*5)],turn:rnd(0,TAU),off:[rnd(-.05,.05),rnd(-.05,.05),rnd(-.05,.05)]}));for(const f of leaves)f.out=[[0,0,0],0,1,f.c,3,0];   // (the spots are used again every time: nothing to throw away)
    puffs.lights=()=>{const B=U.born.value,e=U.joints.value,run=S.speed/15;const b1=life.bone('head'),r1=G.REST.head,glow=B<.9?[]:[.078,-.078].map(x=>{const v=life.spin(b1.slice(3),[x-r1[0],eyeAt[0]-r1[1],eyeAt[1]-r1[2]]);return [life.toWorld([b1[0]+v[0],b1[1]+v[1],b1[2]+v[2]]),.040,.95,[1,.80,.46]];});const sy=sin(S.yaw),cy=cos(S.yaw);for(const f of leaves){const n=f.l.length-1,x=f.t*n,i=min(n-1,floor(x)),k=x-i,a=f.l[i],q=f.l[i+1].p,w1=1+f.t*1.5,X=mix(a.p[0],q[0],k)+f.off[0]*w1,Y=mix(a.p[1],q[1],k)+f.off[1]*w1,Z=mix(a.p[2],q[2],k)+f.off[2]*w1;let ox=0,oy=0,oz=-(f.t**2)*.9*run;for(const e1 of a.W){const w=e1[1];if(w<.02)continue;const m=e[e1[0]].elements;ox+=w*(m[0]*X+m[4]*Y+m[8]*Z+m[12]);oy+=w*(m[1]*X+m[5]*Y+m[9]*Z+m[13]);oz+=w*(m[2]*X+m[6]*Y+m[10]*Z+m[14]);}
        if(B<1){const u=ease(0,1,B*1.5-.5*f.r),w=(1-u)*(8+3*f.r)-B*2,c=cos(w),s1=sin(w),R=1+(1-u)*(1.3+1.5*f.r),x2=ox;ox=(x2*c+oz*s1)*R;oy=mix(.15+2.1*f.r*B,oy,u);oz=(-x2*s1+oz*c)*R;}
        const o=f.out;o[0][0]=S.x+ox*cy+oz*sy;o[0][1]=S.y+oy;o[0][2]=S.z-ox*sy+oz*cy;o[1]=f.size*ease(0,.1,f.t)*ease(1,.85,f.t)*ease(0,.12,B);o[5]=f.turn+S.time*(3+4*f.r);glow.push(o);}return glow;};
    return {body:b,hair:h,long:.50,tailLong:1.45,stiff:.6,light:.95,fall:.42,step(dt){const v=.55+1.5*S.speed/15;for(const f of leaves){f.t+=dt*v*f.v;if(f.t>1){f.t=0;f.l=lines[floor(rnd()*lines.length)];}}
        for(const q of S.beats)beat(q,{dust:1.4,crumbs:.4,big:1.5,a:.26,tint:[.40,.32,.215],crumb:LEAF[floor(rnd()*5)]});},
      summon:rise(2.9,{start(){for(let i=0;i<16;i++){const a=rnd(0,TAU),r=rnd(.6,2.2);puffs.add({at:[S.x+sin(a)*r,S.y+.05,S.z+cos(a)*r],v:[cos(a)*2.4,rnd(.2,.7),-sin(a)*2.4],size:rnd(.3,.6),a:.26,life:rnd(1.2,2.2),tint:[.40,.32,.215],kind:0});}}})};};

  const made=make[kind]();
  const shades=[made.body?.shade,made.hair?.shade].filter(Boolean);for(const m of shades){m.matrixAutoUpdate=false;}

  // ---------- threads: small weights on strings, pulled by weight and wind; for the mane, the forelock and the tail ----------
  const hang=[];{const long=made.long||.36,add=(n,len,root,first,o)=>hang.push({n,len:len/(n-1),root,first,p:Array.from({length:n},()=>[0,0,0]),v:Array.from({length:n},()=>[0,0,0]),was:Array.from({length:n},()=>[0,0,0]),...o});
    for(let i=0;i<MANE;i++){const u=i/(MANE-1),c=crestAt(u),f=H.follow(...c),l=long;add(DEEP,l,{at:c,f,dir:i?[.95,.12,-.12]:[.12,-.75,.75]},i*DEEP,{lock:i===0,u});}
    add(TAIL,made.tailLong||1.02,{at:[0,1.425,-.800],f:tie('pelvis'),dir:[0,-.10,-1]},MANE*DEEP,{tail:true});}
  const mats=U.joints.value,tmp=new V3(),tq=new THREE.Quaternion(),one=new V3(1,1,1),v4=new THREE.Matrix4(),v5=new THREE.Matrix4();
  const spot=(at,f)=>{const o=[0,0,0];for(const [b,k] of f){if(!k)continue;const e=mats[b].elements;for(let i=0;i<3;i++)o[i]+=k*(e[i]*at[0]+e[i+4]*at[1]+e[i+8]*at[2]+e[i+12]);}return life.toWorld(o);},aim=(d,f)=>{const e=mats[f[0][0]].elements,w=[0,1,2].map(i=>e[i]*d[0]+e[i+4]*d[1]+e[i+8]*d[2]),c=cos(S.yaw),s=sin(S.yaw);return [w[0]*c+w[2]*s,w[1],-w[0]*s+w[2]*c];};
  let still=true,wasX=0,wasZ=0;const wind=[1.6,0,-.7],swing=dt=>{const T=S.time,P=b=>{const q=life.bone(b);return life.toWorld(q);},brow=(()=>{const b=life.bone('head'),v=life.spin(b.slice(3),[0,-.21,.19]);return life.toWorld([b[0]+v[0],b[1]+v[1],b[2]+v[2]]);})(),neck=[P('neck1'),P('neck2'),P('neck3'),P('head'),brow],n=still?90:2,h=still?1/60:dt/2;
    const vb=[sin(S.yaw)*S.speed,0,cos(S.yaw)*S.speed],gust=[wind[0]+1.2*sin(T*.7)+.8*sin(T*1.9),0,wind[2]+.9*sin(T*.9+1)];
    // They are reckoned as seen from the horse: first they all come along with it, then the air that meets it blows through them.
    const mx=S.x-wasX,mz=S.z-wasZ;wasX=S.x;wasZ=S.z;if(!still)for(const s of hang)for(const p of s.p){p[0]+=mx;p[2]+=mz;}
    const up=cl(S.speed/9),wild=cl(S.speed/8),free=cl(S.speed/12),sy=sin(S.yaw),cy=cos(S.yaw),gx=gust[0]-vb[0],gz=gust[2]-vb[2],DEEPN=[.21,.17,.135,.088],WIDE=[.128,.102,.088,.075,.070],fall=9.8*(made.fall??1);
    for(const s of hang){const r=spot(s.root.at,s.root.f);let d=aim(s.tail?[0,mix(-.80,-.30,up),mix(-.60,-1,up)]:s.root.dir,s.root.f);if(s.tail){const f=mix(.60,1,up);d=[d[0]*.35-sy*f*.65,d[1]*.35+mix(-.80,-.30,up)*.65,d[2]*.35-cy*f*.65];}   // the tail is led by the body, little by the swinging croup
      const l=s.len/(hypot(d[0],d[1],d[2])||1),dx=d[0]*l,dy=d[1]*l,dz=d[2]*l,u=s.u||0,K=(s.tail?.15:.085)*(made.light||1),fl=free*(s.tail?6:22),damp=exp(-(s.tail?2.2:3)*h),lift=(s.tail?-.02:.24)*S.speed,stiff=[0,1,2,3].map(i=>1-exp(-h*(s.tail?[0,45,9,2][i]:[0,14,3,0][i])*(made.stiff||1)));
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
    group.position.set(S.x,S.y,S.z);group.rotation.y=S.yaw;group.updateMatrixWorld(true);for(const m of shades){m.matrix.copy(group.matrixWorld);m.matrixWorldNeedsUpdate=true;}};
  const sit=dt=>{const p=spot([0,1.53,.13],tie('chest')),b=life.bone('chest');seat.at.set(...p);tq.set(b[3],b[4],b[5],b[6]);seat.turn.setFromAxisAngle(tmp.set(0,1,0),S.yaw).multiply(tq);
    // The rider's back takes half of the up and down.
    const y=p[1]-S.y;seat.up=dt?seat.up+(y-seat.up)*(1-exp(-dt*5)):y;seat.eye.set(...life.toWorld([0,0,-.10])).setY(S.y+mix(seat.up,y,.5)+.64);};
  let call=null;
  const step=(dt,{speed=0,turn=0,...o}={})=>{
    if(call){const w=call.go(dt);if(w){speed=w.speed;turn=w.turn;}}
    life.step(dt,{speed,turn,...o});U.clock.value=S.time;U.pace.value=cl(S.speed/14);U.jolt.value=S.jolt;lay();swing(dt);sit(dt);made.step?.(dt);puffs.step(dt);return S;};
  // Moves it at once: to x, z, looking along yaw.
  const put=(x,z,yaw=S.yaw,speed=0)=>{S.x=x;S.z=z;S.yaw=yaw;S.speed=speed;S.rate=0;life.settle();still=true;step(1/240,{speed});};
  // Moves all of it (its hoofs and its hair too) without anything being seen: for a world that repeats.
  const shift=(dx,dz)=>{S.x+=dx;S.z+=dz;wasX+=dx;wasZ+=dz;for(const f of life.feet){f.at[0]+=dx;f.at[2]+=dz;}for(const s of hang)for(const p of s.p){p[0]+=dx;p[2]+=dz;}for(const p of puffs.list){p.at[0]+=dx;p.at[2]+=dz;}lay();};
  // Call it: at: where to ([x,z]), yaw: how it then stands. here: it has come.
  const summon=(o={})=>{puffs.list.length=0;call=made.summon(o);step(1/240);};
  life.build();lay();put(0,0,0);
  const triangles=[made.body,made.hair].filter(Boolean).reduce((n,m)=>{const g=m.mesh.geometry;return n+(g.index.count/3)*(g.instanceCount<1e9?g.instanceCount:1);},0);
  return {kind,group,step,put,shift,summon,get here(){return !call;},seat,puffs,life,state:S,shades,uniforms:U,threads,triangles,made,...horses.find(h=>h.id===kind)};
};

// ==================== for the game ====================
// const h=horse(THREE,{kind:'D', look:{uniforms,glsl}, ground:(x,z)=>height}); scene.add(h.group); every picture: h.step(dt,{speed:15,turn:0}): it gathers speed and turns by itself (turn: -1 right .. 1 left); h.state has x, z, yaw, speed, beats (the hoofs that came down just now: for sounds).
// look: the world's own light (grain, sunlight, haze, air, show and their uniforms, as in ../stone-giant/scene.js); left out: a plain one. h.shades: draw these into the shadow map, if the world has one.
// h.summon({at:[x,z],yaw}): it comes there; h.here: it has come. h.put(x,z,yaw): it is there at once.
// h.seat: {at, turn, eye}: where a rider sits, how the saddle leans, where the rider's eyes are (the back takes half of the up and down). To jump off: start from seat.at with the horse's own speed.
// h.shift(dx,dz): all of it moves without being seen, for a world that repeats. h.triangles.
if(typeof module!=='undefined')module.exports={horse,horses,horseBody,horseLook,horseGrain};
