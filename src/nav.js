'use strict';
// Walking distance to the player over a 0.5 m grid of walkable cells.
function navGrid(walkable){
  const CELL=.5,EDGE=28,N=EDGE*2/CELL,{floor,hypot,SQRT2}=Math;
  const open=new Uint8Array(N*N),dist=new Float64Array(N*N).fill(Infinity);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)open[j*N+i]=walkable(-EDGE+(i+.5)*CELL,-EDGE+(j+.5)*CELL)?1:0;
  const index=(x,z)=>{
    const i=floor((x+EDGE)/CELL),j=floor((z+EDGE)/CELL);
    return i<0||j<0||i>=N||j>=N?-1:j*N+i;
  };
  const steps=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  // Legal moves from cell k: open neighbours, diagonals only when both sides are open.
  function* moves(k){
    const i=k%N,j=(k-i)/N;
    for(const [di,dj] of steps){
      const a=i+di,b=j+dj;
      if(a<0||b<0||a>=N||b>=N||!open[b*N+a])continue;
      if(di&&dj&&!(open[j*N+a]&&open[b*N+i]))continue;
      yield [b*N+a,di,dj];
    }
  }
  let goal=-1;
  function update(px,pz){
    dist.fill(Infinity);
    goal=index(px,pz);
    if(goal<0||!open[goal]){
      let best=Infinity;goal=-1;
      for(let k=0;k<N*N;k++)if(open[k]){
        const d=hypot(-EDGE+(k%N+.5)*CELL-px,-EDGE+(floor(k/N)+.5)*CELL-pz);
        if(d<best){best=d;goal=k;}
      }
      if(goal<0)return;
    }
    // Dijkstra with a binary heap of [distance, cell].
    const heap=[[0,goal]];dist[goal]=0;
    const push=e=>{
      let n=heap.push(e)-1;
      while(n){const p=(n-1)>>1;if(heap[p][0]<=e[0])break;heap[n]=heap[p];n=p;}
      heap[n]=e;
    };
    const pop=()=>{
      const top=heap[0],last=heap.pop();
      if(heap.length){
        let n=0;
        for(;;){
          let c=2*n+1;
          if(c>=heap.length)break;
          if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;
          if(heap[c][0]>=last[0])break;
          heap[n]=heap[c];n=c;
        }
        heap[n]=last;
      }
      return top;
    };
    while(heap.length){
      const [d,k]=pop();
      if(d>dist[k])continue;
      for(const [m,di,dj] of moves(k)){
        const nd=d+(di&&dj?SQRT2:1)*CELL;
        if(nd<dist[m]){dist[m]=nd;push([nd,m]);}
      }
    }
  }
  function distance(x,z){
    const k=index(x,z);
    return k<0?Infinity:dist[k];
  }
  // Downhill direction, each legal neighbour weighted by how fast the distance falls toward it.
  function direction(x,z){
    const k=index(x,z);
    if(k<0||k===goal||dist[k]===Infinity)return null;
    let dx=0,dz=0;
    for(const [m,di,dj] of moves(k)){
      const l=di&&dj?SQRT2:1,drop=(dist[k]-dist[m])/(l*CELL);
      if(drop>0){dx+=drop*di/l;dz+=drop*dj/l;}
    }
    const l=hypot(dx,dz);
    return l?[dx/l,dz/l]:null;
  }
  return {update,distance,direction,reachable:(x,z)=>distance(x,z)<Infinity};
}
