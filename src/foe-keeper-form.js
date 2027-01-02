'use strict';
// THE LEDGE KEEPER'S BODY (foe-keeper.js), pure (Node-tested): worn stone, held together with iron. Each piece is a solid given as metres to its skin, in its own metres, made into triangles once (solid()).
// BONES: 0 hips, 1 chest, 2 head, 3 4 upper arms (left, right), 5 6 forearms with the hands, 7 8 thighs, 9 10 shins, 11 12 feet, 13 his shield (0: the middle of its foot; its face looks along +z). Arms and legs hang down (-y) from their joint. LEG, ARM: how long the pieces are.
const keeperForm=(()=>{
  const {imul,sin,cos,abs,min,max,hypot,floor,sqrt,exp,PI}=Math,THIGH=.40,SHIN=.40,UPPER=.35,FORE=.33,ANKLE=.115,HIP=.145,WIDTH=.633,HIGH=2.16,GRIP=[.02,1.18,-.20],EDGE=[.42,1.24,-.24];
  const STONE=0,IRON=1,EYE=2,CLOTH=3;
  const hash=(x,y,z)=>{let h=imul(x,374761393)^imul(y,668265263)^imul(z,1274126177);h=imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
  function noise(x,y,z){const i=floor(x),j=floor(y),k=floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const L=(a,b,t)=>a+(b-a)*t,h=hash;return L(L(L(h(i,j,k),h(i+1,j,k),u),L(h(i,j+1,k),h(i+1,j+1,k),u),v),L(L(h(i,j,k+1),h(i+1,j,k+1),u),L(h(i,j+1,k+1),h(i+1,j+1,k+1),u),v),w)*2-1;}
  // A box with round edges; a pole; a bar from a to b.
  const box=(x,y,z,a,b,c,r)=>{const p=abs(x)-a+r,q=abs(y)-b+r,s=abs(z)-c+r,m=max(p,q,s);return m<=0?m-r:hypot(max(p,0),max(q,0),max(s,0))-r;},ball=(x,y,z,a,b,c)=>{const k=hypot(x/a,y/b,z/c),g=hypot(x/(a*a),y/(b*b),z/(c*c));return k<1e-6?-min(a,b,c):k*(k-1)/g;},pole=(x,y,z,r,h,e=.01)=>{const p=hypot(x,z)-r+e,q=abs(y)-h+e;return min(max(p,q),0)+hypot(max(p,0),max(q,0))-e;};
  const smin=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return min(a,b)-h*h*k*.25;},tilt=(x,y,a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
  // Worn: broad dents, chipped edges.
  const worn=(x,y,z,s,k=1)=>k*(.016*noise(x*5+s,y*5,z*5)+.007*noise(x*13,y*13+s,z*13));
  // Chips out of it: flat cuts at places of its rim [x, y, z, way out .., how deep].
  const cut=(d,x,y,z,l)=>{for(const [a,b,c,nx,ny,nz] of l){const e=(x-a)*nx+(y-b)*ny+(z-c)*nz+.012*noise(x*17+a*9,y*17,z*17);d=max(d,e/hypot(nx,ny,nz));}return d;};
  let who=0;const both=(a,b,k)=>{if(b<a){who=k;return b;}return a;};
  const P=[];
  // The hips: a block, a broad iron belt, before and behind a hanging slab, one of them broken off short.
  P[0]={box:[-.36,-.36,-.29,.36,.20,.29],s:.026,f(x,y,z){who=STONE;let d=box(x,y+.01,z,.245,.135,.185,.07)+worn(x,y,z,3);d=smin(d,box(x,y+.12,z,.17,.11,.13,.06),.05);d=min(d,box(x+.02*y,y+.16,z-.205+.10*y,.115-.10*(y+.16),.165,.028,.02)+worn(x,y,z,7,.7));d=min(d,max(box(x,y+.12,z+.20-.10*y,.125,.13,.028,.02),-y-.20+.05*noise(x*14,2,z*9))+worn(x,y,z,5,.6));
    for(const s of [-1,1]){const [a,b]=tilt(x*s-.265,y+.09,-.20);d=min(d,box(a,b,z,.030,.145,.135,.022)+worn(x,y,z,9+s,.7));}
    d=both(d,box(x,y-.065,z,.268,.045,.208,.03)+.004*noise(x*22,y*22,z*22),IRON);return both(d,box(x,y-.065,z-.212,.062,.058,.018,.012),IRON);}};
  // The chest: broad above, a bent old back; a band of iron round it, over the left shoulder down to it; a crack down from the neck.
  P[1]={box:[-.52,-.32,-.40,.52,.40,.36],s:.029,f(x,y,z){who=STONE;const k=min(1,max(0,(y+.24)/.42)),w=.255+.115*k,t=.185+.045*k;let d=box(x,y-.02,z+.02+.05*k,w,.275,t,.10);d=smin(d,ball(x,y-.13,z+.14,.35,.21,.20),.09);d=smin(d,box(x-.12,y-.13,z-.165,.145,.105,.06,.05),.04);d=smin(d,box(x+.12,y-.13,z-.165,.145,.105,.06,.05),.04);d+=worn(x,y,z,1,1.15);
    // (His neck, sunk between the shoulders.)
    d=smin(d,pole(x,y-.29,z-.015,.135,.07,.03),.04);
    {const u=x+.05-.05*sin(y*13)-.03*noise(y*16,1,2),v=.012+.020*max(0,y)-abs(u);d=max(d,min(v,z-.02+.04*0)*1.0-.0);}
    d=cut(d,x,y,z,[[.345,.255,.05,.9,.7,.35],[-.30,-.20,.17,-.7,-.55,.6]]);
    const i=max(abs(y+.115+.02*x)-.042,box(x,y-.02,z+.02+.05*k,w+.022,.4,t+.022,.10),-(box(x,y-.02,z+.02+.05*k,w-.03,.5,t-.03,.08)));d=both(d,i+.003*noise(x*25,y*25,z*25),IRON);
    const [a,b]=tilt(x+.10,y-.02,-.62),j=max(abs(a)-.040,box(x,y-.02,z+.02+.05*k,w+.030,.297,t+.052,.12),-(box(x,y-.02,z+.02+.05*k,w-.02,.26,t+.012,.10)));d=both(d,j+.003*noise(x*25,y*25,z*25),IRON);
    for(const [e,f] of [[-.26,-.115],[-.13,-.115],[.0,-.115],[.13,-.115],[.26,-.115]])d=both(d,ball(x-e,y-f+.02*e,z-(t-.02-.05*k)-.024,.019,.019,.017),IRON);return d;}};
  // The head: a stone helmet and a face in one; a heavy brow, two deep hollows, a worn nose; the mouth is gone. An iron bar before the nose; his eyes lie so deep that only their light is seen. He looks a little down.
  P[2]={box:[-.23,-.10,-.25,.23,.37,.25],s:.0168,f(x,y,z){who=STONE;let d=smin(box(x,y-.10,z-.005,.128-.20*max(0,.07-y),.135,.148,.06),ball(x,y-.185,z+.01,.168,.150,.182),.05);d=smin(d,box(x,y-.158+.10*abs(x),z-.158,.146,.034,.042,.02),.03);
    d=smin(d,box(x,y-.095,z-.158,.024+.10*max(0,.10-y)*.6,.065,.030,.018),.025);for(const s of [-1,1]){d=smin(d,ball(x-s*.082,y-.060,z-.112,.050,.040,.046),.03);const e=ball(x-s*.060,y-.104,z-.170,.046,.031,.066);d=max(d,-e);const [a,b]=tilt(x*s-.150,y-.085,.05);d=min(d,box(a,b,z-.03,.022,.095,.075,.018));}
    // (A ridge over the helmet, chipped; under the nose nothing but worn stone; a crack over the left eye.)
    d=smin(d,box(x,y-.30-.02*cos(z*9),z+.02,.022,.045,.150+.02*noise(3,y*9,1),.016),.02);d+=worn(x,y,z,11,.55);{const u=x+.055+.35*(y-.2)-.012*sin(y*50);if(z>0&&y>.13)d=max(d,.0055-abs(u)-(.0+max(0,-d-.030)));}d=cut(d,x,y,z,[[.02,.345,-.10,0,.8,-.6],[-.165,.03,.08,-.8,-.7,.2]]);
    d=both(d,max(abs(y-.205+.10*(z<0?z*.4:0))-.018,ball(x,y-.185,z+.01,.179,.161,.193),-ball(x,y-.185,z+.01,.155,.14,.165)),IRON);d=both(d,box(x,y-.108+.02*abs(x),z-.190+.10*(y-.1),.0165+.012*max(0,.10-y),.086,.0135,.008)+.003*noise(x*25,y*25,z*25),IRON);for(const s of [-1,1])d=both(d,ball(x-s*.056,y-.106,z-.108,.0175,.0135,.016),EYE);return d;}};
  // Upper arms: on the right one the shoulder stone is whole, on the left one it broke off: an iron core stands bare.
  const upper=(s,whole)=>({box:[-.24,-UPPER-.09,-.22,.24,.20,.22],s:.026,f(x,y,z){who=STONE;let d=smin(pole(x,y+UPPER*.5,z,.088,UPPER*.5,.05),ball(x,y,z,.125,.120,.125),.05)+worn(x,y,z,20+s);const o=x*s;
    if(whole){const [a,b]=tilt(o-.03,y-.035,.30);let e=box(a,b,z,.150,.095,.170,.07);e=min(e,box(a-.01,b+.095,z,.140,.050,.155,.035));d=min(d,e+worn(x,y,z,24,1.1));d=cut(d,x,y,z,[[.17*s,.06,.12,.8*s,.4,.6]]);}
    else{const [a,b]=tilt(o-.01,y-.03,.24);let e=max(box(a,b,z,.140,.090,.160,.07),o-.045+.05*noise(y*12,z*12,3));d=min(d,e+worn(x,y,z,29));d=both(d,pole(x-.075*s,y+.02,z,.024,.115,.006),IRON);d=both(d,box(x-.085*s,y-.045,z,.055,.014,.020,.006),IRON);}
    d=both(d,max(abs(y+.215)-.028,hypot(x,z)-.110,.075-hypot(x,z)),IRON);return d;}});
  P[3]=upper(-1,false);P[4]=upper(1,true);
  // The forearm, an iron cuff; the left hand, closed round the grip of his shield (which goes through it along x); the right one is open: four thick fingers, a thumb: it grabs.
  const fore=(s,grabs)=>({box:grabs?[-.19,-FORE-.30,-.19,.19,.13,.19]:[-.17,-FORE-.15,-.17,.17,.13,.17],s:.0225,f(x,y,z){who=STONE;const k=min(1,max(0,-y/FORE));let d=smin(box(x,y+FORE*.45,z,.082+.022*sin(PI*min(1,k*1.2)),FORE*.5,.085+.020*sin(PI*min(1,k*1.2)),.045),ball(x,y,z,.090,.085,.092),.04)+worn(x,y,z,33+s);
    const q=y+FORE+.015;if(grabs){let h=box(x,q+.02,z-.01,.092,.085,.048,.03);for(const c of [-.072,-.024,.024,.072])h=min(h,smin(box(x-c*1.15,q+.135,z-.012-.05*(q+.10),.0195,.062,.026,.014),box(x-c*1.25,q+.205-.006*abs(c)*9,z-.050-.55*max(0,-q-.18),.0175,.048,.023,.013),.012));{const [a,b]=tilt(x+.11,q+.03,-.55);h=min(h,box(a,b,z-.035,.024,.070,.027,.016));}d=min(d,h+worn(x,y,z,38,.5));}
    else{let h=box(x,q,z,.082,.080,.082,.035);for(const c of [-.054,-.018,.018,.054])h=min(h,box(x-c,q+.012,z-.040,.0165,.060,.058,.015));h=max(h,.006-abs(abs(x)-.036)*.0-(9));d=min(d,h+worn(x,y,z,36,.6));d=min(d,box(x+.05*s,q-.005,z+.075,.030,.050,.022,.018)+.004*noise(x*20,y*20,z*20));}
    for(const [a,h] of [[.115,.034],[.205,.022]])d=both(d,max(abs(y+a)-h,box(x,0,z,.122-.05*a,1,.122-.05*a,.055),-box(x,0,z,.08,2,.08,.05)),IRON);return d;}});
  P[5]=fore(-1);P[6]=fore(1,true);
  const thigh=s=>({box:[-.19,-THIGH-.12,-.20,.19,.15,.20],s:.027,f(x,y,z){who=STONE;const k=min(1,max(0,-y/THIGH));let d=box(x,y+THIGH*.48,z,.120-.022*k,THIGH*.56,.130-.025*k,.055)+worn(x,y,z,40+s);return both(smin(d,ball(x,y+THIGH,z-.02,.098,.095,.105),.04),box(x,y+THIGH-.005,z-.098,.066,.060,.028,.022)+.003*noise(x*25,y*25,z*25),IRON);}});
  P[7]=thigh(-1);P[8]=thigh(1);
  const shin=s=>({box:[-.18,-SHIN-.06,-.19,.18,.12,.19],s:.026,f(x,y,z){who=STONE;const k=min(1,max(0,-y/SHIN));let d=box(x,y+SHIN*.50,z+.014*sin(PI*k),.094+.024*sin(PI*min(1,k*1.15)),SHIN*.54,.098+.030*sin(PI*min(1,k*1.15)),.05)+worn(x,y,z,50+s);
    d=both(d,max(box(x,y+SHIN*.46,z-.060,.088,.150,.080,.045),-z+.012),IRON);return both(d,max(abs(y+SHIN*.86)-.024,box(x,0,z,.126,1,.130,.05),-box(x,0,z,.085,2,.085,.05)),IRON);}});
  P[9]=shin(-1);P[10]=shin(1);
  // The foot: 0 its ankle; the sole lies ANKLE under it.
  const foot=s=>({box:[-.18,-ANKLE-.03,-.21,.18,.11,.34],s:.025,f(x,y,z){who=STONE;let d=box(x,y+.045-.02*max(0,-z)*0,z-.060,.128-.05*max(0,-z)*2,.070,.205,.045);d=max(d,(y-.035)*.92+(z-.06)*.40);d=smin(d,box(x,y,z,.090,.075,.095,.045),.05);for(const c of [-.043,.043])d=max(d,.004-hypot(x-c,max(0,.13-z),max(0,-y-.08))*1.0);d+=worn(x,y,z,60+s,.7);d=max(d,-y-ANKLE);return both(d,max(box(x,y+.045,z-.215,.134,.062,.060,.03),-y-ANKLE),IRON);}});
  P[11]=foot(-1);P[12]=foot(1);
  // HIS SHIELD, as the owner drew it: pointed below, above two shallow curves that meet in a small point; stone, an old rim of iron, a band across, one down; on it the worn sign of the giant's watch: a ring, a stroke down through it, three short ones under it; a corner broken off. Behind: two straps of iron, a grip. (Its outline: foe-keeper.js, in the metres of this form.)
  const K=1/keeperRules.SIZE,rim_=(x,y)=>keeperRules.outline(x/K,y/K)*K;
  P[13]={box:[-.72,-.07,-.25,.72,2.25,.17],s:.0305,f(x,y,z){who=STONE;const bow=.06*(1-(x/WIDTH)**2),Z=z-bow+.035,side=rim_(x,y),half=.052,r_=.03;
    let d;{const a=side+r_,b=abs(Z)-half+r_;d=min(max(a,b),0)+hypot(max(a,0),max(b,0))-r_;}if(d>.11&&z>-.05)return d;
    // (The sign, cut into it, half washed away.)
    if(Z>0){const v=y-1.26,r=hypot(x,v),w=.45+.55*max(0,min(1,.6+1.2*noise(x*3+5,y*3,2)));let s=min(abs(r-.30)-.026,max(abs(x)-.024,abs(v)-.46));for(const a of [-.15,0,.15])s=min(s,max(abs(x-a)-.022,abs(v+.64)-.085));d=max(d,min(Z-half+.028*w,-s));d=min(d,max(side,abs(Z)-half+.028*w));}
    d+=worn(x,y,z,71,1.1);d=cut(d,x,y,z,[[.60,2.06,.03,.7,.8,.15],[-.60,1.52,.06,-.9,.1,.5],[-.36,.42,.03,-.8,-.5,.4]]);
    // (Rim and bands, rust; here and there a piece of the rim is gone.)
    if(noise(x*2.2+9,y*2.2,1)<.42)d=both(d,max(abs(side+.032)-.036,abs(Z)-half-.016)+.003*noise(x*25,y*25,z*25),IRON);
    d=both(d,max(abs(y-1.74-.02*x)-.042,side+.02,abs(Z-half)-.018)+.003*noise(x*25,y*25,z*25),IRON);for(const a of [-.48,-.24,0,.24,.48])d=both(d,ball(x-a,y-1.74-.02*a,Z-half-.018,.024,.024,.019),IRON);
    // (Behind: the straps, the grip.)
    for(const a of [-.30,.22])d=both(d,box(x-a,y-1.25,Z+half+.008,.030,.55,.016,.006),IRON);return both(d,min(box(x-GRIP[0],y-GRIP[1],z-GRIP[2],.20,.022,.022,.012),box(x-GRIP[0]-.18,y-GRIP[1],z+.13,.020,.022,.075,.01),box(x-GRIP[0]+.18,y-GRIP[1],z+.13,.020,.022,.075,.01)),IRON);}};
  // ---------- triangles: one corner in each cell the skin goes through ----------
  function net(p){
    const [x0,y0,z0,x1,y1,z1]=p.box,s=p.s,nx=Math.ceil((x1-x0)/s)+1,ny=Math.ceil((y1-y0)/s)+1,nz=Math.ceil((z1-z0)/s)+1,D=new Float32Array(nx*ny*nz),at=(i,j,k)=>(k*ny+j)*nx+i,ids=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[];
    for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[at(i,j,k)]=p.f(x0+i*s,y0+j*s,z0+k*s);
    const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],c=new Float32Array(8);
    for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let q=0;q<8;q++){c[q]=D[at(i+(q&1),j+(q>>1&1),k+(q>>2))];if(c[q]<0)m|=1<<q;}if(!m||m===255)continue;let x=0,y=0,z=0,n=0;for(const [a,b] of E)if((m>>a&1)!==(m>>b&1)){const t=c[a]/(c[a]-c[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;n++;}ids[at(i,j,k)]=pos.length/3;pos.push(x0+(i+x/n)*s,y0+(j+y/n)*s,z0+(k+z/n)*s);}
    for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=D[at(i,j,k)]<0;const quad=(b,q)=>{if(a===b<0)return;const [u,v,w,x]=q.map(e=>ids[at(...e)]);if(u<0||v<0||w<0||x<0)return;if(a)idx.push(u,v,w,u,w,x);else idx.push(u,w,v,u,x,w);};
      quad(D[at(i+1,j,k)],[[i,j-1,k-1],[i,j,k-1],[i,j,k],[i,j-1,k]]);quad(D[at(i,j+1,k)],[[i-1,j,k-1],[i-1,j,k],[i,j,k],[i,j,k-1]]);quad(D[at(i,j,k+1)],[[i-1,j-1,k],[i,j-1,k],[i,j,k],[i-1,j,k]]);}
    return {pos,idx};
  }
  let made=null;
  // -> {pos, nor, how: [made of, how open, how much it is an edge], bone, idx}
  function solid(){
    if(made)return made;const pos=[],nor=[],how=[],bone=[],idx=[];
    P.forEach((p,b)=>{const m=net(p),o=pos.length/3,f=p.f,e=.007;for(let i=0;i<m.pos.length;i+=3){let [x,y,z]=[m.pos[i],m.pos[i+1],m.pos[i+2]];let a=f(x+e,y,z)-f(x-e,y,z),c=f(x,y+e,z)-f(x,y-e,z),g=f(x,y,z+e)-f(x,y,z-e);const l=hypot(a,c,g)||1;a/=l;c/=l;g/=l;const d0=f(x,y,z);x-=a*d0;y-=c*d0;z-=g*d0;f(x+a*.002,y+c*.002,z+g*.002);const k=who;
      let open=1;for(const [h,w] of [[.03,.45],[.08,.40],[.18,.30]])open-=w*max(0,1-f(x+a*h,y+c*h,z+g*h)/h);const h=.022,v=(f(x+h,y,z)+f(x-h,y,z)+f(x,y+h,z)+f(x,y-h,z)+f(x,y,z+h)+f(x,y,z-h))/h;
      pos.push(x,y,z);nor.push(a,c,g);how.push(k,max(.12,open),max(-1,min(1,(v-.35)*.8)));bone.push(b);}for(const i of m.idx)idx.push(o+i);});
    return made={pos:new Float32Array(pos),nor:new Float32Array(nor),how:new Float32Array(how),bone:new Float32Array(bone),idx:new Uint32Array(idx)};
  }
  return {THIGH,SHIN,UPPER,FORE,ANKLE,HIP,WIDTH,HIGH,GRIP,EDGE,BONES:P.length,PARTS:P,noise,solid};
})();
