import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/game.js';
import {damageUtility,tickBatteries} from '../src/infrastructure.js';
import {roomLighting,ambientLighting,shadowRooms,lightingProfiles,blackoutPulse,fixtureState,hazeDensity,dustPosition} from '../src/lighting3d.js';
test('room lighting has twelve profiles and distinct medical and bedroom colors',()=>{const s=G.initial();assert.equal(Object.keys(lightingProfiles).length,12);assert.notEqual(roomLighting(s,{},0).color,roomLighting(s,{},2).color);});
test('outage emergency red battery depletion and repair',()=>{const s=G.initial();G.installEmergency(s,0);damageUtility(s,0,'power');assert.equal(roomLighting(s,{},0).mode,'emergency');assert.equal(roomLighting(s,{},0).color,0xff4433);for(let i=0;i<3;i++)tickBatteries(s);assert.equal(roomLighting(s,{},0).mode,'dark');G.repairUtility(s,0,'power');assert.equal(roomLighting(s,{},0).mode,'normal');});
test('damage and pollution can produce identical flicker without inspecting identity',()=>{const a=G.initial(),b=G.initial();a.integrity=40;b.pollution[0]=40;assert.equal(roomLighting(a,{},0,1).intensity/.75,roomLighting(b,{},0,1).intensity);});
test('night and door reduce ambient light and shadows are bounded by quality',()=>{const s=G.initial(),day=ambientLighting(s);s.phase='night';assert.ok(ambientLighting(s).key<day.key);const c=[{room:0,visible:true,intensity:5,distance:9},{room:1,visible:true,intensity:5,distance:2},{room:2,visible:false,intensity:5,distance:1}];assert.deepEqual(shadowRooms(c,'low'),[]);assert.deepEqual(shadowRooms(c,'medium'),[1]);assert.deepEqual(shadowRooms(c,'high'),[1,0]);});

test('severe pollution or damage produces bounded temporary darkness, protection suppresses it',()=>{const s=G.initial();s.pollution[0]=80;assert.equal(blackoutPulse(s,0,10),.12);assert.equal(blackoutPulse(s,0,11),1);assert.ok(fixtureState(s,{},0,10).glow<.2);s.protection={0:{light:true}};assert.equal(blackoutPulse(s,0,10),1);});
test('haze tracks pollution and dust positions are deterministic and bounded',()=>{const s=G.initial(),a=hazeDensity(s,0);s.pollution[0]=100;assert.ok(hazeDensity(s,0)>a);assert.ok(hazeDensity(s,0)<=.24);const p=dustPosition(0,3,5);assert.deepEqual(p,dustPosition(0,3,5));assert.ok(Math.abs(p[0])<=1.8&&p[1]>=.3&&p[1]<=2.1);});
