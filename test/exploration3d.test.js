import test from 'node:test';import assert from 'node:assert/strict';import {walkable,spawnPoint,walkStep,interactionTarget} from '../src/exploration3d.js';
const rooms=Array.from({length:12},()=>({type:'bedroom',level:1}));
test('each floor has a valid spawn and exterior is blocked',()=>{for(let f=0;f<3;f++){const p=spawnPoint(rooms,f);assert.ok(p);assert.ok(walkable(p.x,p.z,rooms,f));assert.ok(Math.abs(p.y-(1.62-f*3.6))<1e-9);assert.equal(walkable(100,100,rooms,f),false);}});
test('closed passage blocks and open passage permits crossing',()=>{assert.equal(walkable(0,-3,rooms,0),false);assert.equal(walkable(0,-3,rooms,0,id=>id==='0-1'),true);});
test('furniture blocks and movement slides without exceeding speed',()=>{assert.equal(walkable(-4.25,-3.45,rooms,0),false);const p={x:0,y:1.62,z:0};const q=walkStep(p,0,1,1,.1,()=>true);assert.ok(Math.hypot(q.x,q.z)<=.22000001);assert.deepEqual(walkStep(p,0,1,0,1,()=>false),p);});

test('interaction rejects distant behind and other floor targets',()=>{const p={x:0,y:1.62,z:0};const front={id:'front',x:0,y:1,z:-2};assert.equal(interactionTarget(p,0,[{x:0,y:1,z:1},{x:0,y:1,z:-4},{x:0,y:-3,z:-1},front]),front);assert.equal(interactionTarget(p,Math.PI,[front]),null);});

test('occluded targets are excluded',()=>{const p={x:0,y:1.62,z:0},a={x:0,y:1,z:-1},b={x:0,y:1,z:-2};assert.equal(interactionTarget(p,0,[a,b],2.4,t=>t!==a),b);});
