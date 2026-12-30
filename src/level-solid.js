'use strict';
// A THING THAT STICKS TO HIM AS PART OF HIS ROCK, for whoever stands, climbs, shoots (a plate: rivet-plates.js; a ladder: siege-ladders.js): one solid with it, in the kit's rooms (parts/kit.js) as on any part of the walking giant (giant/near.js).
// levelSolid(level, things) -> {attach()}: call it as the level is made, after giantBolts, tornArmour and the like; and attach() at the end of level.demo, when the level's body is there. (All things of one part of him, and what sticks there already, make one solid: near.js: more; those of other parts come after it: next.)
// things: [{part: his part's name or null: a room that stands still, F(x, y, z, most): metres to it, no more than most, in his part's or the room's metres; kind: what a pick meets there: 'wood', 'bronze' (it bounces off), 'stone'; edge: true: one may climb onto it; out: [x, y, z]: thin wood: a pick holds in it from any side, also from below: this is its way out; grab(from, way, most): a pick that goes by so near is caught by it: how far along (m) or null, grabbed(place): is that such a place}].
function levelSolid(level,things){
  const all=(l,x,y,z,d)=>{for(const T of l)d=T.F(x,y,z,d);return d;},still=!level.trip&&!level.walls&&!!level.crag;let body=null;
  if(still){const at=level.crag.at;level.crag.at=(x,y,z)=>all(things,x,y,z,at(x,y,z));}
  // Whose is that place (yours)?
  const own=T=>{const B=body&&body.S;if(!B)return T.part?null:[0,0,0];return T.part&&body.part(T.part)===B.here?[B.at.x,B.at.y,B.at.z]:null;},whose=(x,y,z,near)=>{for(const T of things){const s=own(T);if(s&&(T.F(x+s[0],y+s[1],z+s[2],1)<near||T.grabbed&&T.grabbed([x+s[0],y+s[1],z+s[2]])))return T;}return null;};
  // (Where a pick meets a rung from below, its own way out would be downwards: no pick holds in that.)
  const surface=level.surface,may=level.mayEdge,rayHit=level.rayHit;let way=null;
  if(things.some(T=>T.out))level.rayHit=(ray,out={})=>{const h=rayHit(ray,out)||out;for(const T of things)if(T.grab){const s=own(T),a=ray.origin,b=ray.direction,t=s?T.grab([a.x+s[0],a.y+s[1],a.z+s[2]],[b.x,b.y,b.z],Math.min(4,out.dist??4)):null;if(t!==null)out.dist=t;}if(!(out.dist<4))return h;const a=ray.origin,b=ray.direction,t=out.dist,T=whose(a.x+b.x*t,a.y+b.y*t,a.z+b.z*t,.05);if(!T||!T.out)return h;let n=T.out;if(way)n=way(T);out.nx=n[0];out.ny=n[1];out.nz=n[2];return h;};
  level.surface=(a,n)=>{const T=whose(a.x,a.y,a.z,.09);return T?{kind:T.kind,tile:-1,lean:n.y<-.3,rim:false}:surface(a,n);};
  level.mayEdge=(x,y,z)=>{const T=whose(x,y-.05,z,.09);return T?!!T.edge:!may||may(x,y,z);};
  return {whose,attach(){
    body=level.body||null;if(!body)return;const near=body.near;
    way=T=>{const q=near.parts.get(body.part(T.part)),m=q&&q.back&&q.back.elements,n=T.out;return m?[m[0]*n[0]+m[4]*n[1]+m[8]*n[2],m[1]*n[0]+m[5]*n[1]+m[9]*n[2],m[2]*n[0]+m[6]*n[1]+m[10]*n[2]]:n;};
    for(const part of new Set(things.map(T=>T.part))){const n=body.part(part),l=things.filter(T=>T.part===part),add=was=>(x,y,z,d)=>all(l,x,y,z,was?was(x,y,z,d):d);let m=near.S.more,z=null;while(m&&m.part!==n){z=m;m=m.next;}if(m)m.F=add(m.F.bind(m));else if(z)z.next={part:n,F:add()};else near.S.more={part:n,F:add()};}}};
}
if(typeof module!=='undefined')module.exports={levelSolid};
