import test from 'node:test';
import assert from 'node:assert/strict';
import {simulate,batch} from '../src/simulation.js';
test('seed replay is identical',()=>assert.deepEqual(simulate(42,'farmer'),simulate(42,'farmer')));
test('all policies and difficulties terminate and account for decisions',()=>{for(const row of batch(20)){assert.equal(Object.values(row.endings).reduce((a,b)=>a+b,0),20);assert.ok(row.meanDay>=1&&row.meanDay<=15);assert.ok(row.wins<=20);}});
test('closed policy never admits anyone',()=>{const r=simulate(42,'closed');assert.equal(r.counts.humanAccepted+r.counts.threatAccepted,0);});
