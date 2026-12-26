import {test} from 'node:test';import assert from 'node:assert/strict';import * as G from '../src/game.js';
test('doctor reward and day cycle',()=>{const s=G.initial();G.knock(s,()=>0);assert.equal(G.decide(s,0),true);assert.equal(s.medicine,7);G.endDay(s);assert.equal(s.day,2);assert.equal(s.food,10)});
test('ghost spreads pollution; treatment consumes medicine',()=>{const s=G.initial();G.knock(s,()=>.55);G.decide(s,1);G.endDay(s);assert.ok(s.pollution[1]>0);const p=s.people[0],before=p.pollution;assert.ok(G.cure(s,p.id));assert.ok(p.pollution<before)});
test('reject and survive fifteen days with supplied food',()=>{const s=G.initial();s.food=30;for(let i=0;i<15;i++){G.knock(s,()=>0);G.decide(s,null);G.endDay(s)}assert.equal(s.phase,'won')});
