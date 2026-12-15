import test from 'node:test';
import assert from 'node:assert/strict';
import {stepSpring} from '../src/features/journey/runtime/spring.js';
import {create_stepMotion,create_cameraBounds,create_fitMetrics,create_zoomAroundImmediate} from '../src/features/journey/runtime/modules/camera-engine.js';
import {create_computeReleaseVelocity,create_normalizeWheelDelta} from '../src/features/journey/runtime/modules/gesture-engine.js';
import {create_rubberBand,create_unrubberBand,create_applyRubber,create_invertRubber} from '../src/features/journey/runtime/modules/spring-physics.js';
const close=(a,b,t=1e-9)=>assert(Math.abs(a-b)<=t,a+' != '+b);
test('critically damped spring: semigroup over 12 initial states and 3 step sizes',()=>{
 for(const x of [-100,0,100])for(const v of [-2,0,1,4])for(const dt of [1,8,16]){
  const [a,b]=stepSpring(x,v,20,.022,dt*2);const [c,d]=stepSpring(...stepSpring(x,v,20,.022,dt),20,.022,dt);
  close(a,c);close(b,d);
 }
});
test('spring at rest, monotonic zero-velocity convergence and final velocity',()=>{
 let x=100,v=0;for(let i=0;i<200;i++){const old=x;[x,v]=stepSpring(x,v,0,.022,16);assert(x>=0&&x<=old);assert(v<=0)}close(x,0,1e-9);close(v,0,1e-9);
});
test('rubber resistance inverse within uncapped domain',()=>{
 const s={RUBBER_COEFF:.55};s.rubberBand=create_rubberBand(s);s.unrubberBand=create_unrubberBand(s);
 const apply=create_applyRubber(s),invert=create_invertRubber(s);
 for(const dim of [100,390,1440])for(const x of [-100,-20,0,50,100,120,200])close(invert(apply(x,0,100,dim),0,100,dim),x,1e-8);
});
function scope(){
 const s={cam:{x:100,y:120,scale:.5},view:{width:4770,height:1360},vpWidth:1440,vpHeight:840,MIN_SCALE:.05,MAX_SCALE:4,DECEL:.997,LN_DECEL:Math.log(.997),BOUND_OMEGA:.015,FLY_RHO:1.42,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),stepSpring,syncViewportMetrics(){},stopMotion(){s.motion=null},commitCamera(){},scheduleWheelSettle(){},settleBoundsIfNeeded(){},motion:null};
 s.cameraBounds=create_cameraBounds(s);return s;
}
test('fit geometry matches independent formula',()=>{const s=scope();for(const [w,h] of [[1440,840],[390,780],[800,600]]){s.vpWidth=w;s.vpHeight=h;const a=create_fitMetrics(s)();const scale=Math.max(.05,Math.min(1,(w-24)/4770,(h-24)/1360));close(a.scale,scale);close(a.x,(w-4770*scale)/2);close(a.y,Math.max(12,(h-1360*scale)/2));}});
test('inertia exact exponential velocity and integrated displacement for 16ms',()=>{const s=scope();s.motion={mode:'inertia',vx:-1,vy:.2,last:0};const f=(Math.pow(.997,16)-1)/Math.log(.997);create_stepMotion(s)(16);close(s.cam.x,100-f);close(s.cam.y,120+.2*f);close(s.motion.vx,-Math.pow(.997,16));close(s.motion.vy,.2*Math.pow(.997,16));});
test('zoom immediate retains focal world coordinates and clamps scale',()=>{const s=scope();const wx=(300-s.cam.x)/s.cam.scale,wy=(400-s.cam.y)/s.cam.scale;create_zoomAroundImmediate(s)(9,300,400);close(s.cam.scale,4);close((300-s.cam.x)/s.cam.scale,wx);close((400-s.cam.y)/s.cam.scale,wy);});
test('wheel delta modes normalize pixels, lines and pages',()=>{const f=create_normalizeWheelDelta(scope());assert.deepEqual(f({deltaX:2,deltaY:-3,deltaMode:0}),[2,-3]);assert.deepEqual(f({deltaX:2,deltaY:-3,deltaMode:1}),[48,-72]);assert.deepEqual(f({deltaX:2,deltaY:-3,deltaMode:2}),[2448,-2142]);});
test('release velocity rejects stale samples and caps fast fling',()=>{const s={samples:[{x:0,y:0,t:0},{x:100,y:0,t:20},{x:200,y:0,t:40}],MAX_FLING_SPEED:4.5};const f=create_computeReleaseVelocity(s);assert.deepEqual(f(200),[0,0]);close(f(40)[0],4.5);close(f(40)[1],0);});
