'use strict';
// Slide and crouch: the pure rules. The slide/crouch key held on the ground at 6 m/s or more slides:
// a one-off kick, slow friction, gravity along the ground, steering toward the view at a limited turn
// rate and a low eye; held while slow it crouches. game.js wires these into the movement step.
const slideRules = (() => {
  const {sin,cos,atan2,hypot,exp,min,max,sqrt,PI}=Math;
  const START=6,KICK=3.5,KICK_TIME=.15,COOL=2,FAST=12,FRICTION=2.5,GRAVITY=20.5,CAP=22,TURN=40,END=3.5;
  const STAND=1.68,LOW=1,DOWN=.15,UP=.2,CROUCH=2.5,WALK=4.65,RUN=8.6,SKID=30,SETTLE=12,JUMP=7.85;
  // A critically damped spring is within 5% of its target after 4.74/omega seconds.
  const W_DOWN=4.74/DOWN,W_UP=4.74/UP;
  const canStart=(ground,speed)=>ground&&speed>=START;
  // s = {cool, boost}: kick cooldown left (s) and kick still to be added (m/s). Starting a slide at
  // speed gives the kick if it is off cooldown and the entry is below 12 m/s (a fast landing keeps its
  // own speed). Returns the kick given; the speed rule adds it over KICK_TIME so nothing snaps.
  function start(s,speed){
    if(s.cool>0||speed>=FAST)return 0;
    s.cool=COOL;s.boost=KICK;
    return KICK;
  }
  const tick=(s,dt)=>{s.cool=max(0,s.cool-dt);};
  // One step of slide speed v. slope: ground rise per metre along the direction of travel (negative
  // downhill). Adds the kick's share for this step, loses friction, gains gravity along the ground.
  function speed(s,v,slope,dt){
    const b=min(s.boost,KICK/KICK_TIME*dt);s.boost-=b;
    v+=b-FRICTION*dt-GRAVITY*slope/sqrt(1+slope*slope)*dt;
    return min(CAP,max(0,v));
  }
  // Turns the horizontal velocity toward the view's direction (yaw: -z ahead at 0, as the camera) by
  // at most TURN deg/s, keeping its length. turn: the angle turned, positive to the left (yaw up).
  function steer(vx,vz,yaw,dt){
    const v=hypot(vx,vz);
    if(!v)return {vx,vz,turn:0};
    const h=atan2(-vx,-vz);
    let d=yaw-h;d-=2*PI*Math.round(d/(2*PI));
    const lim=TURN*PI/180*dt,turn=max(-lim,min(lim,d)),n=h+turn;
    return {vx:-sin(n)*v,vz:-cos(n)*v,turn};
  }
  const ends=(held,speed)=>!held||speed<END;
  // Eye height above the feet, e = {x, v}: a critically damped spring stepped exactly, so it never
  // overshoots from rest and moves continuously; faster going down than standing up.
  function eye(e,target,dt){
    const w=target<e.x?W_DOWN:W_UP,x=e.x-target,c=e.v+w*x,k=exp(-w*dt);
    e.x=target+(x+c*dt)*k;e.v=(e.v-w*c*dt)*k;
    return e;
  }
  // What a landing turns into: a slide with the key held fast enough, a skid after a fling, else nothing.
  const land=(held,speed,fling)=>held&&speed>=START?'slide':fling?'skid':null;
  // Space while sliding: the normal jump, every bit of horizontal speed kept and carried to the landing.
  function jump(p){p.vy=JUMP;p.ground=false;p.sliding=false;p.fling=true;p.boost=0;}
  // One step of the skid that hands a fast player back to normal ground control: the speed falls at
  // SKID m/s² above run speed and SETTLE below it, toward target (the wished speed along the travel);
  // true once within 0.3 m/s of it, when normal control takes over.
  function skid(p,target,dt){
    const v=hypot(p.vx,p.vz),goal=max(0,target);
    if(v<=goal+.3)return true;
    const w=max(goal,v-(v>RUN?SKID:SETTLE)*dt),k=w/v;
    p.vx*=k;p.vz*=k;
    return w<=goal+.3;
  }
  const walkSpeed=(run,crouched)=>crouched?CROUCH:run?RUN:WALK;
  // Sprint is a toggle. s = {on, armed}: armed once a movement key has been held with sprint on.
  // i = {tap: Shift pressed (repeat: by key auto-repeat, ignored), moving: a movement key held, ground,
  // sliding, hooked, speed: horizontal m/s, reset}. A tap flips it; having moved, it turns off on
  // coming to a stop on the ground with no keys held (below STOP m/s), so the next walk is a walk.
  // Keys let go in the air, in a slide or on the hook do not turn it off.
  const STOP=.5;
  function sprint(s,i){
    if(i.reset)return {on:false,armed:false};
    if(i.tap&&!i.repeat)return {on:!s.on,armed:false};
    if(!s.on)return {on:false,armed:false};
    if(i.moving)return {on:true,armed:true};
    if(s.armed&&i.ground&&!i.sliding&&!i.hooked&&i.speed<STOP)return {on:false,armed:false};
    return {on:true,armed:s.armed};
  }
  return {START,KICK,KICK_TIME,COOL,FAST,FRICTION,GRAVITY,CAP,TURN,END,STAND,LOW,DOWN,UP,CROUCH,WALK,RUN,SKID,SETTLE,JUMP,STOP,
    canStart,start,tick,speed,steer,ends,eye,land,jump,skid,walkSpeed,sprint};
})();
