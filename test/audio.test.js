import test from 'node:test';import assert from 'node:assert/strict';import {spatialMix,sound,stepClock,roomOcclusion} from '../src/audio.js';
test('pan follows listener orientation and distance attenuates',()=>{const ear={x:0,y:0,z:0,yaw:0};assert.equal(spatialMix({x:2,y:0,z:0},ear).pan,1);assert.ok(spatialMix({x:2,y:0,z:0},{...ear,yaw:Math.PI}).pan<-.99);assert.ok(spatialMix({x:10,y:0,z:0},ear).gain<spatialMix({x:1,y:0,z:0},ear).gain);assert.doesNotThrow(()=>sound('knock',1));});

test('footsteps use travelled distance and coarse occlusion attenuates',()=>{assert.equal(stepClock(.5,.2).step,false);assert.equal(stepClock(.5,.4).step,true);assert.ok(roomOcclusion(0,1,false)<roomOcclusion(0,0,false));assert.equal(roomOcclusion(0,0,true),1);});
