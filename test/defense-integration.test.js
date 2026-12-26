import test from 'node:test';import assert from 'node:assert/strict';import * as G from '../src/game.js';
function hostile(watch){const s=G.initial();G.knock(s,()=>.99);G.decide(s,0);if(watch)assert.ok(G.protect(s,0,'watch'));G.endDay(s,()=>.99);return s;}
test('night watch mitigates structural sabotage without preventing all damage',()=>{const a=hostile(false),b=hostile(true);assert.equal(b.integrity-a.integrity,5);assert.deepEqual(b.protection,{});});
test('power forecast cannot distinguish human and ghost assigned to same task',()=>{const s=G.initial();G.knock(s,()=>.1);G.decide(s,0);G.build(s,'farm');G.move(s,s.people[0].id,4);const a=G.powerForecast(s);s.people[0].kind='ghost';assert.deepEqual(G.powerForecast(s),a);});
