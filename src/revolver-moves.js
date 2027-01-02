'use strict';
// THE MOVEMENTS of the big revolver (K), as numbers over time: a practised hand with a heavy gun, that loads the hard way. Nothing here knows the model but its fitting numbers (revolver-look.js, FIT); revolver-play.js plays them.
// One movement: {T: how long (s), channel: [[t, value, how], ..]}. how: s soft, l even, i faster and faster, o slower and slower, b beyond and back. A channel that is not told keeps what `rest` says.
// Channels (right hand; if the left one has the gun, all is mirrored): p the hand [x, y, z, pitch, yaw, roll] in the view (m, rad; the gun with it); spin: the gun turned round the finger in its guard (rad, + muzzle up), slip: it slides aside on it (m);
//  gate: the drum on its arm, 0 shut .. 1 out to the left; rod: 0..1 struck, all that is in the drum comes out at the back with it; turn: the drum, in fifths; grip: the three fingers 0 open 1 round the grip; idx: first finger 0 straight 1 bent; rt: the thumb G on the grip, K on the latch; cam: the view's jolt [pitch, roll];
//  ev: what happens then: shells: all the empty ones fly out;
//  the other hand, while he loads with both: lp its place (told as a right hand's, x to its own side), lg, li its fingers, lt the tip of its thumb (P: it holds something, W: wide, B: on the bullet), b: the bullet 0 none 1 taken 2 before the chamber 3 in it.
// The hammer and the drum's turn with it are the rules' (climb.js, HAMMER): not here. haul: how the hammer goes back; tense: what the hand does meanwhile [x, y, z, pitch, yaw, roll], added.
// The movements: draw .2 (F: the hammer goes back on the way up); shot: the kick, .2 until the hammer may go back again; last: the same, empty after it; dry: an empty click; away .2.
//  Loading out of sight (his other hand holds on): down, once (goes on into the first bullet's .5 s); wait: it stays there, for all bullets; up, once (full); or pop (F: up in .2, shot).
//  Loading in sight with both hands (he stands): open (with the first bullet, .5; the pickaxe goes to the belt until .2), load (each other one, .5: the gun stays where it is, only the hand and the drum move), shut (full; back: from then on the pickaxe comes back), snap (F: up in .2, shot).
const revolverMoves=(()=>{const V=THREE.Vector3,add=(p,...q)=>p.map((x,i)=>x+(q[i]||0));
  const R=[.137,-.112,-.370,.015,.050,0];// in hand, aimed
  const LOW=[.122,-.150,-.350,-.20,.030,-.05];// after a while: a little lower
  const OFF=[.215,-.430,-.255,-.20,.55,.10];// the other hand, out of the picture
  const base=(o={})=>({p:[[0,R],[1.4,R],[2.3,LOW]],spin:[[0,0]],slip:[[0,0]],gate:[[0,0]],rod:[[0,0]],turn:[[0,0]],grip:[[0,1]],idx:[[0,1]],b:[[0,0]],cam:[[0,[0,0]]],lp:[[0,OFF]],lg:[[0,.95]],li:[[0,0]],lt:[[0,'P']],...o});
  // the other hand's fingertips: at the bullet in its chamber; where it is taken; a little back from there. Its flat palm on the rod's end, k: so far off it (m, along the barrel)
  const IN=A=>A.pinch(A.seat.pos,.008),TAKE=A=>A.pinch(new V(...A.set.from).add(A.seat.pos).addScaledVector(A.seat.z,A.F.bullet),-.008),BACK=(x,y,z)=>A=>add(A.pinch(A.seat.pos,.040),x,y,z);
  const PALM=[-.012,-.034,.020],ROD=(k,x=0,y=0,f=.5)=>A=>add(A.flat(A.rodEnd().addScaledVector(A.seat.z,-k),PALM,f),x,y);
  const H=[.165,-.330,-.290,-.70,.10,.30];// out of the picture
  const UPW=[.086,-.108,-.385,.74,.12,.30];// thrown up, to be emptied
  const L=[.092,-.082,-.365,-.62,.16,.34];// where it is loaded
  return {name:'The heavy one',from:[-.120,-.130,.060],arc:0,hand:[-.42,.98,.12],back:.235,off:.150,haul:'s',tense:[-.001,.002,.008,-.006,0,0],
    toss:{along:[0,0,1.05],v:[-.10,.12,.05],wild:.26,turn:9},
    // what is heard, and when it happens [second of the movement, what (revolver-sound.js)]; the bullets: as the rules count them
    sound:{draw:[[.165,'draw']],away:[[.170,'away']],open:[[.045,'latch'],[.095,'out'],[.203,'shells']],down:[[.180,'gate'],[.300,'shells']],shut:[[.122,'shut'],[.122,'spin']],up:[[.180,'shut'],[.180,'spin']],snap:[[.060,'shut']],pop:[[.125,'shut']]},
    // what touches what, and when [second of the movement, what (revolver-touch.js)], read off the moving model to the millisecond (out of sight: what is not seen, as it is in sight). At .5 a bullet's rim is on the drum: that is the rules' moment.
    // latch: it gives; out: the drum's arm at its stop; palm: on the rod; rod: at its end, the empty ones (brass) out; back: it springs home; turned: the drum, to the next chamber; take: his fingers have a bullet; tip: at the chamber's mouth; slide: it goes in;
    // heel: of the hand, on the open drum; shut: the drum in the frame, the latch snaps; tick: one chamber on; catch: the drum stops; grip: the gun settles in the hand
    touch:{open:[[.051,'latch'],[.094,'out'],[.183,'palm'],[.203,'rod'],[.289,'back'],[.336,'take'],[.430,'tip'],[.461,'slide']],load:[[.169,'turned'],[.201,'take'],[.390,'tip'],[.457,'slide']],
      shut:[[.092,'heel'],[.122,'shut'],[.171,'tick'],[.286,'catch'],[.320,'grip']],down:[[.122,'latch'],[.180,'out'],[.300,'rod'],[.430,'tip'],[.461,'slide']],wait:[[.169,'turned'],[.390,'tip'],[.457,'slide']],up:[[.150,'heel'],[.180,'shut'],[.229,'tick'],[.270,'grip'],[.344,'catch']],snap:[[.030,'heel'],[.060,'shut']],pop:[[.095,'heel'],[.125,'shut']]},
    soft:{rest:.14,draw:.02,shot:.02,last:.02,dry:.04,away:.09,down:.05,wait:.05,up:.03,pop:.03,open:.05,load:.03,shut:.05,snap:.05},moves:{rest:base(),
    // a pull out of the holster: the arm first, the long barrel hangs behind and swings up after it, a little too far
    draw:{T:.2,p:[[0,[.190,-.420,-.270,-.85,.06,.22]],[.05,[.185,-.375,-.275,-.80,.06,.20],'i'],[.155,add(R,.001,.012,.006,.05,0,-.02),'o'],[.2,add(R,0,.006,.004,.03,0,-.01)]],spin:[[0,-.55],[.07,-.62],[.165,.10,'i'],[.2,.05]],grip:[[0,.55],[.10,.7],[.17,1]]},
    // up and back with wrist and arm; it hangs there a moment; its own weight brings it down, a little too far
    shot:{T:.52,p:[[0,R],[.055,add(R,.006,.036,.062,.52,.02,-.10),'o'],[.085,add(R,.007,.038,.064,.54,.02,-.11)],[.205,add(R,.001,-.008,.010,-.03,0,.02),'s'],[.29,add(R,0,-.012,.006,-.045,0,.01)],[.40,add(R,0,.001,.001,.008)],[.52,R]],spin:[[0,0],[.060,.42,'o'],[.095,.40],[.190,-.03],[.26,0]],grip:[[0,1],[.04,.70],[.15,.9],[.21,1]],cam:[[0,[0,0]],[.035,[.022,-.004],'o'],[.19,[-.004,.001]],[.30,[0,0]]]},
    last:{T:.2,p:[[0,R],[.055,add(R,.006,.036,.062,.52,.02,-.10),'o'],[.085,add(R,.007,.038,.064,.54,.02,-.11)],[.2,add(R,.001,.000,.014,.03,0,-.02)]],spin:[[0,0],[.060,.42,'o'],[.095,.40],[.2,0]],grip:[[0,1],[.04,.70],[.15,.9],[.2,1]],cam:[[0,[0,0]],[.035,[.022,-.004],'o'],[.2,[0,0]]]},
    dry:{T:.42,p:[[0,R],[.03,add(R,0,-.005,-.005,-.045)],[.12,add(R,0,.001,0,.012)],[.24,add(R,0,-.004,.006,-.02,0,.05)],[.42,R]]},
    // hidden: torn down; the drum swings out as it goes; thrown up again with the drum still out: shut by the wrist, it turns on into its catch
    down:{p:[[0,R],[.035,add(R,0,.007,.002,.07)],[.155,add(H,0,-.012,0,-.05),'i'],[.22,H]],gate:[[.12,0],[.18,1]]},wait:{T:9,p:[[0,H]],gate:[[0,1]]},
    up:{T:.44,p:[[0,add(H,0,-.016,0,-.05)],[.03,add(H,0,-.020,0,-.06)],[.150,add(R,-.012,.014,.012,.10,-.02,.34),'o'],[.185,add(R,.006,.010,.008,.06,0,-.16),'o'],[.27,add(R,0,-.008,.002,-.03,0,.03)],[.44,R]],gate:[[0,1],[.145,1],[.180,0,'i']],turn:[[.180,0],[.345,2,'o']],cam:[[.17,[0,0]],[.19,[-.005,.003]],[.30,[0,0]]]},
    pop:{T:.2,p:[[0,H],[.10,add(R,-.010,.008,.010,.08,-.02,.26),'o'],[.140,add(R,.004,.008,.006,.05,0,-.08),'o'],[.2,R]],gate:[[0,1],[.095,1],[.125,0,'i']]},
    // both hands: muzzle up, the thumb on the latch, a jerk of the wrist: the drum flies out; the flat hand strikes the rod: all empty ones are out; muzzle down; each bullet is driven in with the thumb
    open:{p:[[0,R],[.055,add(UPW,.004,.004,0,0,0,-.26),'o'],[.090,add(UPW,-.006,0,0,0,0,.14),'o'],[.13,UPW],[.182,add(UPW,0,.006,0,.03)],[.207,add(UPW,.002,-.024,.010,-.06),'o'],[.245,add(UPW,.001,-.014,.006,-.10)],[.36,L],[.5,L]],rt:[[0,'G'],[.040,'K'],[.075,'K'],[.14,'G']],gate:[[.050,0],[.095,1,'o']],rod:[[.183,0],[.203,1,'l'],[.235,1],[.29,0]],turn:[[.21,0],[.33,1]],
      lp:[[0,OFF],[.095,OFF],[.165,ROD(.048)],[.183,ROD(.004),'i'],[.215,ROD(.004)],[.255,ROD(.050,.05,-.03)],[.335,TAKE],[.5,IN]],lg:[[0,.08],[.24,.08],[.31,.95]],lt:[[0,'W'],[.24,'W'],[.31,'P']],b:[[.335,0],[.336,1],[.43,2,'i'],[.460,2],[.5,3,'i']],cam:[[.18,[0,0]],[.205,[-.006,0]],[.29,[0,0]]],ev:[[.200,'shells']]},
    load:{p:[[0,L]],gate:[[0,1]],turn:[[.07,0],[.17,1,'o']],lp:[[0,IN],[.05,BACK(.004,-.002,.008)],[.20,TAKE],[.5,IN]],b:[[.20,0],[.201,1],[.39,2,'i'],[.455,2],[.5,3,'i']]},
    // the heel of the other hand throws the drum shut, the wrist goes against it; it turns on into its catch
    shut:{T:.46,p:[[0,L],[.085,add(L,-.004,.004,0,.10,0,.10)],[.125,add(L,.016,.004,0,.20,-.06,-.30),'o'],[.24,add(R,-.004,.012,.008,.10,-.01,-.06),'o'],[.32,add(R,0,-.007,.002,-.03,0,.02)],[.46,R]],gate:[[0,1],[.092,1],[.122,0,'i']],turn:[[.122,0],[.287,2,'o']],
      lp:[[0,IN],[.060,A=>A.lay(A.arm(-.075,.030,-.055),[.012,-.040,-.012],[-.35,.35,.30])],[.092,A=>A.lay(A.arm(-.036,.040,-.055),[.012,-.040,-.012],[-.35,.35,.30]),'i'],[.122,A=>A.lay(A.arm(-.036,.040,-.055),[.012,-.040,-.012],[-.35,.35,.30])],[.225,OFF,'i']],lg:[[0,.95],[.05,.10]],lt:[[0,'P'],[.05,'W']],cam:[[.10,[0,0]],[.128,[-.004,.006],'o'],[.24,[0,0]]]},
    snap:{T:.2,p:[[0,L],[.055,add(L,.010,.012,0,.14,-.04,-.34),'i'],[.135,add(R,-.003,.010,.008,.09,-.01,-.04),'o'],[.2,R]],gate:[[0,1],[.030,1],[.060,0,'i']],cam:[[0,[0,0]],[.06,[-.003,.005]],[.13,[0,0]]]},
    away:{T:.2,p:[[0,R],[.045,add(R,0,.005,0,.02)],[.2,[.190,-.420,-.270,-.70,.05,.20],'i']],spin:[[0,0],[.16,-.55,'i']],grip:[[0,1],[.06,.6]]}}};
})();
