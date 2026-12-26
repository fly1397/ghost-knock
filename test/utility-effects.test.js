import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,build,repairUtility} from '../src/game.js';
import {damageUtility} from '../src/infrastructure.js';
import {effectEmitters,particleAt,effectBudget,utilityAlerts} from '../src/utility-effects.js';
test('fault effects follow actual state and floor filter',()=>{const s=initial();build(s,'dorm');damageUtility(s,4,'power');assert.ok(effectEmitters(s,5,1).some(e=>e.kind==='spark'));assert.equal(effectEmitters(s,5,0).length,0);assert.equal(utilityAlerts(s,5)[0].room,4);repairUtility(s,4,'power');assert.equal(effectEmitters(s,5).length,0);assert.equal(utilityAlerts(s,5).length,0);});
test('particle positions deterministic finite and quality budget bounded',()=>{const s=initial();s.integrity=20;s.pollution[0]=70;const es=effectEmitters(s,4);assert.ok(es.some(e=>e.kind==='drip'));assert.ok(es.some(e=>e.kind==='mist'));for(const e of es){const p=particleAt(e,3,2);assert.deepEqual(p,particleAt(e,3,2));assert.ok(p.every(Number.isFinite));}assert.ok(effectBudget.low<effectBudget.high);});
