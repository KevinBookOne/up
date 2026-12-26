'use strict';
// ROCK THAT IS GOOD TO CLIMB: numbers in, a field out (metres to the rock, less than 0 in it). It knows no level: the room of borders (edge-leg.js) is made of it, and any part of the walking giant can be. Pure (Node-tested: edge-tests.js).
// What a climber wants: large clear faces, 4 to 8 m wide, each a little turned, that run into each other softly: nowhere a step or a sharp edge on them, so that a pick aimed ahead finds a hold; ledges that are deep, wide and level, with a slope under them, not a roof.
// edgeRock.forms(o) -> at(x, y, z) -> {out: how far the rock stands out there (m, -.6 to .6 about), edge: how far it is to the seam between two faces (m), id: which face (0..1)}: it follows from the place alone (the same one for a frame that moves, if you give places in its own).
//   o: {size: how wide a face is (m), out: how far one stands out more than the next, at most (m), tilt: how much it is turned (m a metre), soft: how wide the way from one to the next is (m), seed}
// edgeRock.ledge(d, col, s, v, q) -> d with a ledge joined to it. col: metres off the plain skin, s: metres along it from the ledge's middle, v: metres over its floor; q: {w: half as wide, d: how deep, h: so far down it runs back into the wall (m)}
// edgeRock.field(o) -> F(x, y, z): all of it at once. o: {skin(x, y, z) -> metres to the plain form (its own shape: a limb, a wall), along(x, y, z, q) -> metres along the skin from the ledge q's middle, ledges: [{y, w, d, h, ..}], forms: as above, calm(x, y, z) -> 0..1: how much of the faces there is there (1: all), or none}
const edgeRock=(()=>{
  const {abs,min,max,hypot,exp,floor,imul}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // As good to climb as it gets, tried by hand and by the climber (tests/edge-bot.js).
  const GOOD={size:6.4,out:.34,tilt:.10,soft:1.7,seed:1};
  const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
  function forms(o={}){
    const {size,out,tilt,soft,seed}={...GOOD,...o},K=3/(size*soft),J=.34;
    const hash=(x,y,z,n)=>{let h=imul(x,374761393)^imul(y,668265263)^imul(z,1274126177)^imul(n+seed*31,1911520717);h=imul(h^h>>>13,1103515245);h=imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
    // The faces round a place: one point each; points come in rows, and most ask for the same 27.
    const near=new Float64Array(27*8),D=new Float64Array(27),B={out:0,edge:9,id:0};let I=1e9,H=0,L=0;
    function gather(i,j,k){
      I=i;H=j;L=k;let q=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++,q+=8){
        const x=i+a,y=j+b,z=k+c;near[q]=(x+.5+(hash(x,y,z,1)-.5)*2*J)*size;near[q+1]=(y+.5+(hash(x,y,z,2)-.5)*2*J)*size;near[q+2]=(z+.5+(hash(x,y,z,3)-.5)*2*J)*size;
        near[q+3]=(hash(x,y,z,4)-.5)*2*out;near[q+4]=(hash(x,y,z,5)-.5)*2*tilt;near[q+5]=(hash(x,y,z,6)-.5)*2*tilt;near[q+6]=(hash(x,y,z,7)-.5)*2*tilt;near[q+7]=hash(x,y,z,8);}
    }
    return (x,y,z)=>{
      const i=floor(x/size),j=floor(y/size),k=floor(z/size);if(i!==I||j!==H||k!==L)gather(i,j,k);
      let least=1e9,a=0;for(let n=0,q=0;n<27;n++,q+=8){const u=x-near[q],v=y-near[q+1],w=z-near[q+2],d=D[n]=u*u+v*v+w*w;if(d<least){least=d;a=n;}}
      // Each face is a plane; near a seam both count, more and more the other one.
      let s=0,t=0,e=9;const p=a*8;for(let n=0,q=0;n<27;n++,q+=8){
        const m=D[n]-least;if(m>3*size*4)continue;if(n!==a){const g=m/(2*hypot(near[q]-near[p],near[q+1]-near[p+1],near[q+2]-near[p+2]));if(g<e)e=g;}
        const g=exp(-K*m);if(g<1e-4)continue;s+=g;t+=g*(near[q+3]+(x-near[q])*near[q+4]+(y-near[q+1])*near[q+5]+(z-near[q+2])*near[q+6]);}
      B.out=t/s;B.edge=e;B.id=near[p+7];return B;
    };
  }
  // (As wide as it says for the most part of its depth; its ends are round; its lip a little.)
  function ledge(d,col,s,v,q){
    const u=abs(s)/q.w;if(u>1.6||v>1.2||v<-q.h-1.2)return d;
    const wide=u<1?(1-u**6)**.5:0,k=max(0,min(1,(v+q.h)/q.h)),o=q.d*wide*(k*(1.35-.35*k)),side=u>1?(u-1)*q.w:0;
    return smin(d,smax(hypot(max(0,(col-o)*.86),side)+min(0,(col-o)*.86),v,.14),.22+.35*(1-ease(-.9,-.1,v)));
  }
  function field(o){
    const at=forms(o.forms),L=o.ledges||[];
    return (x,y,z)=>{const col=o.skin(x,y,z);if(col>4)return min(6,col-2.6);let d=(col-at(x,y,z).out*(o.calm?o.calm(x,y,z):1))*.9;for(const q of L)if(abs(y-q.y)<q.h+1.3)d=ledge(d,col,o.along(x,y,z,q),y-q.y,q);return d;};
  }
  return {GOOD,forms,ledge,field,ease,smin,smax};
})();
