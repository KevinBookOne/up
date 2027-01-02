'use strict';
// HIS HAND, THE ROCK (?level=hand): one wound along the back of his right hand, climbed twice: up the hanging hand, and, once he has raised it, the other way.
// So it is two walls of the same rock. 'hangs': told as his hand hangs (part handR: v up to the wrist). 'raised': told as it stands before his face, under a second name, raisedR: the same part, its axes turned so that they stand upright then (v up to the fingers); full-room.js: twin.
// Each is a wall like the others (journeyRock.at(q), veteran-rock.js: u aside, v up, w out): what is put onto one of them by u and v stands upright on it, and "down" is down there.
// All of the rock is laid down for the raised hand (veteran-hand-walls.js); the shelves of the hanging one are cut into it as told by q.old: after the turn they are roofs. handRock.source: for the workers (near.js).
const handRock=(()=>{const all=()=>{
  const {abs,min,max,hypot}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},smax=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25;};
  // THE TURN: from the axes of handR to those of raisedR (a quaternion; the same as handPose has it when all is at rest: tests/veteran-hand-tests.js).
  const TURN=[.985315,-.085475,-.012774,.147256],[a,b,c,d]=(()=>{const l=hypot(...TURN);return TURN.map(v=>v/l);})(),M=[1-2*(b*b+c*c),2*(a*b-c*d),2*(a*c+b*d),2*(a*b+c*d),1-2*(a*a+c*c),2*(b*c-a*d),2*(a*c-b*d),2*(b*c+a*d),1-2*(a*a+b*b)];
  const toUp=(x,y,z)=>[M[0]*x+M[1]*y+M[2]*z,M[3]*x+M[4]*y+M[5]*z,M[6]*x+M[7]*y+M[8]*z],toHand=(x,y,z)=>[M[0]*x+M[3]*y+M[6]*z,M[1]*x+M[4]*y+M[7]*z,M[2]*x+M[5]*y+M[8]*z];
  // LIP: a floor is so much higher at its edge (veteran-rock.js).
  const LIP=.06;
  const none0=()=>9;
  function shape(q){
    const raised=q.hand==='raised',main=raised?q:q.main,R=veteranRock.shape(main),[nx,nz]=q.n,[sx,sz]=q.s,old=(main.old||[]).map((l,i)=>({keep:2.2,run:6,...l,no:i*1.7}));
    // The room over a shelf is told from its own floor, too (w0: how far out, -x, the rock is there): else, where he bulges out over it, one stood with one's head against him. over: how far the rock comes out again, h metres above: never so much that no pick holds in it (.41 a metre). HEAD: that far up.
    const HEAD=9,over=h=>.28*h+(h>3?.13*(h-3):0);
    // The shelves of the hanging hand. f: the rock without them, x, y, z: in the axes of handR (u: z, v: y).
    function shelves(f,x,y,z){let g=f;for(const l of old){const h=y-l.v;if(l.w0===undefined||h<-1||h>HEAD||abs(z-l.u)>l.w+1.2)continue;
      const into=-f/.94,deep=l.d*(1-ease(l.keep,l.keep+l.run,h)),e=max(LIP*ease(.1,.9,into)-LIP-h+.05*Math.sin(z*1.9+l.no),abs(z-l.u)-l.w*(1-.3*ease(0,l.keep+l.run,h)),min(h>l.keep+l.run?9:into-deep,l.w0+x-l.d+over(h)),h-HEAD);if(e<.4)g=smax(g,-e,.22);}return g;}
    const W=R.made.W;if(W)old.forEach((l,i)=>{l.w0=W[i];});/* JERKS: found once, by a worker (near.js: shape), and handed on, as D and Z */else{for(const l of [...old].sort((a,b)=>a.v-b.v)){let w=130;while(w>40&&shelves(R.at(...toUp(-w,l.v-.2,l.u),none0),-w,l.v-.2,l.u)>0)w-=.1;l.w0=w;}R.made.W=old.map(l=>l.w0);}// (from below upwards: the room over one may take something off the next)
    const at=raised?(x,y,z,own)=>shelves(R.at(x,y,z,own),...toHand(x,y,z)):(x,y,z,own)=>shelves(R.at(...toUp(x,y,z),own),x,y,z);
    const uv=(x,y,z)=>[x*sx+z*sz,y,x*nx+z*nz],xyz=(u,v,w)=>[nx*w+sx*u,v,nz*w+sz*u],none=()=>9;
    // How far out the rock is, seen from outside.
    const march=(u,v,w)=>{for(let i=0;i<90;i++){const d=at(...xyz(u,v,w),none);if(d<.012)break;w-=max(.02,min(1.5,d*.8));}return w;};
    if(raised){
      const cut=(u,v,w)=>{const [,y,z]=toHand(...xyz(u,v,w));return old.some(l=>y>l.v-2&&y<l.v+HEAD+1&&abs(z-l.u)<l.w+1.5);},high=(u,v)=>{const w=R.high(u,v);return cut(u,v,w)?march(u,v,w+.6):w;};
      return {...R,at,high,iron:high,metal:()=>false,xyz,place:(u,v,o=0)=>xyz(u,v,high(u,v)+o),toUp,toHand,R};
    }
    // The hanging one: its own smooth surface, and the border as the raised one has it.
    const {u0,v0,g,nu,nv,H}=q,base=(u,v)=>{const a=max(0,min(nu-1.001,(u-u0)/g)),b=max(0,min(nv-1.001,(v-v0)/g)),i=a|0,j=b|0,x=a-i,y=b-j,o=j*nu+i;return (H[o]*(1-x)+H[o+1]*x)*(1-y)+(H[o+nu]*(1-x)+H[o+nu+1]*x)*y;};
    const up=(u,v,w=base(u,v))=>{const p=toUp(...xyz(u,v,w));return R.uv(...p);},shut=(u,v)=>{const p=up(u,v);return R.shut(p[0],p[1]);},inward=(u,v)=>{const a=shut(u-1,v)-shut(u+1,v),b=shut(u,v-1)-shut(u,v+1),l=hypot(a,b)||1;return [a/l,b/l];};
    const high=(u,v)=>march(u,v,base(u,v)+7),outline=main.outline.map(([u,v])=>{const w=R.base(u,v),p=toHand(main.n[0]*w+main.s[0]*u,v,main.n[1]*w+main.s[1]*u);return uv(...p).slice(0,2);}),us=outline.map(p=>p[0]),vs=outline.map(p=>p[1]),mid=(min(...us)+max(...us))/2,half=(max(...us)-min(...us))/2,LOW=min(...vs),TOP=max(...vs);
    const {WIDE}=R,EDGE=WIDE+veteranRock.SOFT+1,rim=(v,to)=>{for(let d=half+2;d>-half;d-=.5)if(shut(mid+to*d,v)<0)return d;return 0;};
    return {q,at,shut,far:shut,side:shut,belted:()=>-9,rim,inward,metal:()=>false,xyz,green:(u,v)=>{const p=up(u,v);return R.green(p[0],p[1]);},at0:()=>mid,LOW,TOP,LO:LOW-EDGE,HI:TOP+EDGE,WIDE,R:half+EDGE,ends:{u:[mid,mid],v:[LOW,TOP]},base,plain:high,high,iron:high,place:(u,v,o=0)=>xyz(u,v,high(u,v)+o),belts:[],OVER:20,ribs:null,door:null,uv,outline,mid,half,toUp,toHand,main:R};
  }
  return {TURN,toUp,toHand,shape};
};return {...all(),source:all.toString()};})();

var rockForms=typeof rockForms!=='undefined'?rockForms:{};rockForms.hand=handRock;// (journey-rock.js: of; near.js: the workers)
if(typeof module!=='undefined')module.exports={handRock,rockForms};
