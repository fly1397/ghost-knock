import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/game.js';
import {damageUtility,activeVentLinks,sabotageUtility} from '../src/infrastructure.js';
import {roomLightFactor,utilityStatus} from '../src/utilities3d.js';
test('local outage is isolated and repair costs materials once',()=>{const s=G.initial();assert.equal(G.localPowered(s,0),true);assert.ok(damageUtility(s,0,'power'));assert.equal(roomLightFactor(s,0),.08);assert.equal(roomLightFactor(s,2),1);assert.equal(utilityStatus(s,'power',0),'offline');assert.ok(G.repairUtility(s,0,'power'));assert.equal(s.materials,6);assert.equal(G.repairUtility(s,0,'power'),false);assert.equal(roomLightFactor(s,0),1);});
test('vent closure blocks both directions and survives save reload',()=>{let s=G.initial();assert.ok(G.toggleVent(s,2));s=JSON.parse(JSON.stringify(s));assert.deepEqual(activeVentLinks(s,[[0,2],[2,3]]),[]);assert.ok(G.toggleVent(s,2));assert.equal(activeVentLinks(s,[[0,2],[2,3]]).length,2);assert.ok(sabotageUtility(s,2));assert.ok(sabotageUtility(s,2));assert.equal(G.toggleVent(s,2),false);assert.ok(G.repairUtility(s,2,'vent'));assert.equal(G.ventClosed(s,2),false);});
test('demolition clears local faults and invalid actions do not spend resources',()=>{const s=G.initial();assert.ok(G.build(s,'dorm'));assert.ok(damageUtility(s,4,'power'));assert.ok(G.demolish(s,4));assert.equal(G.localFault(s,4,'power'),false);assert.equal(G.repairUtility(s,4,'power'),false);s.phase='door';assert.equal(G.toggleVent(s,0),false);});
test('night diffusion respects closed ventilation',()=>{const s=G.initial();s.pollution[0]=80;G.toggleVent(s,2);s.phase='night';G.endDay(s,()=>.99);assert.equal(s.pollution[2],0);});
