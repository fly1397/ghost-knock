import {test} from 'node:test';import assert from 'node:assert/strict';import * as G from '../src/game.js';
test('doctor reward and day cycle',()=>{const s=G.initial();G.knock(s,()=>0);assert.equal(G.decide(s,0),true);assert.equal(s.medicine,7);G.endDay(s,()=>1);assert.equal(s.day,2);assert.equal(s.food,11)});
test('ghost spreads pollution; treatment consumes medicine',()=>{const s=G.initial();G.knock(s,()=>.7);G.decide(s,1);G.endDay(s,()=>1);assert.ok(s.pollution[1]>0);const p=s.people[0],before=p.pollution;assert.ok(G.cure(s,p.id));assert.ok(p.pollution<before)});
test('reject and survive fifteen days with supplied food',()=>{const s=G.initial();s.food=30;for(let i=0;i<15;i++){G.knock(s,()=>0);G.decide(s,null);G.endDay(s,()=>1)}assert.equal(s.phase,'won')});

test('isolation blocks cross-room pollution',()=>{const s=G.initial();s.pollution[1]=80;G.knock(s,()=>0);G.decide(s,null);G.endDay(s,()=>1);assert.deepEqual(s.pollution,[0,78,0,0])});
test('diffusion uses snapshot',()=>{const s=G.initial();s.pollution[0]=80;G.knock(s,()=>0);G.decide(s,null);G.endDay(s,()=>1);assert.deepEqual(s.pollution,[78,0,8,0])});
test('cleaning and repair consume resources',()=>{const s=G.initial();s.pollution[0]=50;s.integrity=70;assert.ok(G.cleanRoom(s,0));assert.equal(s.pollution[0],15);assert.equal(s.medicine,4);assert.ok(G.repair(s));assert.equal(s.integrity,90);assert.equal(s.materials,6)});

test('identity is independent of name and profession',()=>{const make=first=>{let i=0;return G.generateVisitor(1,()=>i++===0?first:0)};const a=make(.1),b=make(.6),c=make(.9);assert.equal(a.name,b.name);assert.equal(a.job,c.job);assert.deepEqual([a.kind,b.kind,c.kind],['human','ghost','hostile']);assert.equal(a.look,b.look)});
test('rejecting everyone consumes supplies',()=>{const s=G.initial();for(let i=0;i<15&&s.phase!=='lost';i++){G.knock(s,()=>0);G.decide(s,null);G.endDay(s,()=>1)}assert.equal(s.phase,'lost')});

test('resident fatigue and isolation determine task',()=>{assert.equal(G.activity({room:3,job:'厨师',energy:20}),'休息');assert.equal(G.activity({room:1,job:'厨师'}),'隔离观察');assert.equal(G.activity({room:3,job:'厨师'}),'烹饪')});
test('nightmare reduces morale without revealing identity',()=>{const s=G.initial();s.people.push({name:'测试',room:0,pollution:50,morale:75});G.resolveEvent(s,()=>0);assert.equal(s.people[0].morale,65);assert.match(s.log.at(-1),/噩梦/)});

test('inspection costs, duplicates and patience',()=>{const s=G.initial();G.knock(s,()=>0);assert.ok(G.inspect(s,'scan'));assert.equal(s.power,7);assert.equal(G.inspect(s,'scan'),false);assert.equal(s.power,7);for(const t of ['look','talk','document','memory'])assert.ok(G.inspect(s,t));assert.equal(s.visitor.patience,0);assert.equal(G.inspect(s,'uv'),false);assert.equal(s.visitor.evidence.length,5)});
test('invalid or unaffordable checks do not consume patience',()=>{const s=G.initial();G.knock(s,()=>0);s.power=0;assert.equal(G.inspect(s,'temperature'),false);assert.equal(G.inspect(s,'constructor'),false);assert.equal(s.visitor.patience,5)});
test('evidence survives save and reload',()=>{const s=G.initial();G.knock(s,()=>.6);G.inspect(s,'document');const restored=JSON.parse(JSON.stringify(s));assert.deepEqual(restored.visitor.evidence,s.visitor.evidence);assert.equal(G.inspect(restored,'document'),false);assert.ok(G.inspect(restored,'memory'))});
test('normal humans can trigger false positives',()=>{const s=G.initial();G.knock(s,()=>0);assert.equal(s.visitor.kind,'human');assert.ok(G.inspect(s,'scan'));assert.match(s.visitor.evidence[0].result,/较强/)});
