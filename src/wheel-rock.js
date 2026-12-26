'use strict';
// THE ROCK ROUND HIS MACHINES (wheel-rules.js): a corner in his hip: on the left the wall with the chain and the sleeve of the rod, on the right the wall the wheel stands before, burst open round it; between them, high up, the door.
// Its faces are those that are good to climb (edge-rock.js). wheelRock(): {F(x,y,z): metres to it, field: the same on a grid (cave.js: caveGrid), skin, forms, DOOR: the doorway where it meets the rock, LEDGES: where one can stand}. Pure (Node-tested).
function wheelRock(o={}){
  const {min,max,abs,hypot,exp,sin,cos,floor,ceil}=Math,{ease,smin,smax}=edgeRock,W=wheelShape,noise=caveNoise(20261226),[,AY,AZ]=wheelRules.AXLE;
  // y, x: where they are, w: half as wide, d: how deep, h: how far below they run back into the wall (m).
  const LEDGES=[{x:33.2,y:0,w:8.5,d:7.6,h:7},{x:33.3,y:17.6,w:3.3,d:3.85,h:3.4}];
  // The left wall: z of its face at x, y; the right wall: x of its face at y, z.
  const left=(x,y)=>33.2+.34*max(0,x-37)+2.6*(1-ease(11,25,x))+.05*max(0,y-39)+.012*max(0,x-58)**2;
  // The bed it has broken for itself: a ragged rim round it, high on the right and below; low on the left, where one rides up, and where the arm comes in from below.
  const D1=Math.PI/180,rim=f=>{f=((f/D1)%360+360)%360;const b=(a,c,s)=>ease(a-s,a+s,f)*(1-ease(c-s,c+s,f));return 1.5+4.6*b(128,206,9)+3.6*b(262,306,9)+1.6*b(306,330,8);};
  const bed=(y,z)=>{const u=-(z-AZ),r=hypot(u,y-AY);return r<24?0:exp(-(((r-33.5)/(r<33.5?3.4:7))**2));};
  const right=(y,z)=>{const u=-(z-AZ),k=max(0,u-40),low=1-ease(57,63,y)*ease(-14,-4,z);return -1.9+rim(Math.atan2(y-AY,-u))*bed(y,z)*low-(k<60?.012*k*k:43.2+1.44*(k-60))-.045*max(0,y-67)+2.2*ease(12,-6,y);};
  function skin(x,y,z){return smin(x-right(y,z),(left(x,y)-z)*.97,9);}
  // The faces are quieter where the planks and the door lie against them.
  const calm=(x,y,z)=>1-.75*ease(60.5,62.5,y)*ease(69,66,y)*ease(6,3,x);
  const forms=edgeRock.forms({size:6.6,out:.62,tilt:.13,soft:1.5,seed:7});
  // The doorway: straight back along -n from where the skin is.
  const n=W.DOOR.n,D={...W.DOOR};{let k=0;while(skin(D.x-n[0]*k,D.y+1.5,D.z-n[1]*k)>.35&&k<6)k+=.05;D.x-=n[0]*k;D.z-=n[1]*k;}D.deep=4.6;
  function F(x,y,z){
    const col=skin(x,y,z);if(col>9){for(const q of LEDGES)if(abs(y-q.y)<q.h+6&&abs(x-q.x)<q.w*1.6+4)return min(12,col-q.d-.6);return min(12,col-1.8);}
    let d;if(col>3.4)d=col-1.6;else{const l=col<-3?0:forms(x,y,z).out*calm(x,y,z)*(1+1.9*(x<12?bed(y,z):0));d=(col-l-(col<-3?0:.16*noise(x*.42,y*.36,z*.42)))*.9;}
    for(const q of LEDGES)if(abs(y-q.y)<q.h+1.3)d=edgeRock.ledge(d,col,x-q.x,y-q.y,q);
    // The way in.
    if(y>D.y-.5&&y<D.y+D.h+2){const a=x-D.x,c=z-D.z,p=a*n[0]+c*n[1],s=-a*n[1]+c*n[0];if(p>-D.deep-1&&p<2.5&&abs(s)<4){const top=y-D.y-D.h+1.0,b=W.box(p+D.deep/2-1,0,s,D.deep/2+1,9,D.w,.05),r=hypot(max(0,top),s)-D.w,e=max(b,top>0?r:-9,D.y-y);d=smax(d,-e,.12);}}
    return d;
  }
  // On a grid: only near its face it is asked for (the rest is far off or deep in).
  const box=o.box||{x0:-9,x1:47,y0:-16,y1:84,z0:-46,z1:46,cell:.4};
  // (F_: another one than F, for what is only seen; skin_: how far it is about.)
  function grid(box_=box,F_=F,wide=0){
    const box=box_;
    const C=box.cell,NX=Math.round((box.x1-box.x0)/C)+1,NY=Math.round((box.y1-box.y0)/C)+1,NZ=Math.round((box.z1-box.z0)/C)+1,V=new Float32Array(NX*NY*NZ),B=4,H=B*C*.87+.3;
    for(let j=0;j<NY;j+=B)for(let k=0;k<NZ;k+=B)for(let l=0;l<NX;l+=B){
      const x=box.x0+(l+B/2)*C,y=box.y0+(j+B/2)*C,z=box.z0+(k+B/2)*C,s=skin(x,y,z);let deep=0;for(const q of LEDGES)if(abs(y-q.y)<q.h+3&&abs(x-q.x)<q.w*1.6+2)deep=q.d;const near=s>-H-1-wide&&s<H+1.4+deep+wide||hypot(x-D.x,y-D.y-1,z-D.z)<9;
      for(let a=j;a<min(NY,j+B);a++)for(let b=k;b<min(NZ,k+B);b++)for(let c=l,i=a*NX*NZ+b*NX+l;c<min(NX,l+B);c++,i++){const X=box.x0+c*C,Y=box.y0+a*C,Z=box.z0+b*C;V[i]=near?F_(X,Y,Z):s>0?min(12,max(.8,s*.96-H-1-deep)):-3;}
    }
    return caveGrid(V,NX,NY,NZ,box);
  }
  let G=null;const S={F,skin,bed,grid,forms,left,right,calm,noise,box,LEDGES,DOOR:D,get field(){return G||(G=grid());},at(x,y,z){return x>box.x0&&x<box.x1&&y>box.y0&&y<box.y1&&z>box.z0&&z<box.z1?S.field.at(x,y,z):F(x,y,z);}};
  return S;
}
