import {test} from 'node:test';import assert from 'node:assert/strict';import * as G from '../src/game.js';
test('doctor reward and day cycle',()=>{const s=G.initial();G.knock(s,()=>0);assert.equal(G.decide(s,0),true);assert.equal(s.medicine,7);G.endDay(s,()=>1);assert.equal(s.day,2);assert.equal(s.food,11)});
test('ghost spreads pollution; treatment consumes medicine',()=>{const s=G.initial();G.knock(s,()=>.6);G.decide(s,1);G.endDay(s,()=>1);assert.ok(s.pollution[1]>0);const p=s.people[0],before=p.pollution;assert.ok(G.cure(s,p.id));assert.ok(p.pollution<before)});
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

import {ecology,species} from '../src/anomalies.js';
function habitat(type,room=0){const s=G.initial();s.phase='night';s.people=[{id:1,kind:'ghost',room,pollution:20,profile:{subtype:type}},{id:2,kind:'human',room,pollution:0,energy:80,morale:75,health:100}];return s}
test('all eight species are reachable',()=>{const found=new Set();for(let i=0;i<8;i++){let n=0;const v=G.generateVisitor(1,()=>n++===0?.6:(i+.5)/8);found.add(v.profile.subtype)}assert.deepEqual([...found],species)});
test('nightmare and parasite affect different resident needs',()=>{const a=habitat('nightmare'),b=habitat('parasite');ecology(a);ecology(b);assert.equal(a.people[1].energy,55);assert.equal(b.people[1].health,92);assert.equal(b.people[1].pollution,18)});
test('light counters shadow and expires',()=>{const s=habitat('shadow');assert.ok(G.protect(s,0,'light'));assert.equal(s.power,6);assert.equal(G.protect(s,0,'light'),false);ecology(s);assert.equal(s.power,6);assert.equal(s.pollution[0],10);ecology(s);assert.equal(s.power,5)});
test('ward suppresses parasite but not all environmental pollution',()=>{const s=habitat('parasite');G.protect(s,0,'ward');ecology(s);assert.equal(s.people[1].pollution,0);assert.equal(s.pollution[0],3)});
test('isolation contains glutton resource damage',()=>{const s=habitat('glutton',1);ecology(s);assert.equal(s.food,12);assert.equal(s.pollution[1],10)});
test('guardian rewards light with protection',()=>{const s=habitat('guardian');s.integrity=70;s.pollution[0]=20;G.protect(s,0,'light');ecology(s);assert.equal(s.integrity,78);assert.equal(s.pollution[0],8)});
test('whisper can disrupt work through morale',()=>{const s=habitat('whisper',3);s.people[1].job='厨师';s.people[1].morale=40;ecology(s);assert.equal(G.activity(s.people[1]),'求助')});
test('night watch prevents glutton loss',()=>{const s=habitat('glutton');G.protect(s,0,'watch');ecology(s);assert.equal(s.food,11)});

import {expose,stage,progress} from '../src/pollution.js';
test('typed exposures accumulate and diagnosis persists',()=>{const s=habitat('nightmare');const p=s.people[1];ecology(s);expose(s,p,'body',30,'外伤');assert.equal(p.pollution,42);assert.equal(stage(p),2);assert.ok(G.diagnose(s,2));assert.equal(s.power,7);assert.equal(G.diagnose(s,2),false);assert.deepEqual(JSON.parse(JSON.stringify(p)).diagnosis.types,['body','dream'])});
test('targeted therapy does not remove unrelated contamination',()=>{const s=habitat('nightmare',2);const p=s.people[1];expose(s,p,'dream',25,'梦境');expose(s,p,'body',20,'外伤');assert.ok(G.treat(s,2,'medical'));assert.equal(p.pollution,25);assert.equal(G.treat(s,2,'medical'),false);assert.equal(s.medicine,4);assert.ok(G.treat(s,2,'counsel'));assert.equal(p.pollution,0)});
test('latent parasite relapses until ritual removes it',()=>{const s=habitat('parasite',1);ecology(s);const p=s.people[1];s.day++;progress(s,p);assert.equal(p.pollution,26);assert.ok(G.treat(s,2,'ritual'));assert.equal(p.parasite,undefined);s.day++;progress(s,p);assert.equal(p.pollution,0)});
test('clean environment allows mild human contamination to recover',()=>{const s=habitat('shadow');const p=s.people[1];expose(s,p,'body',3,'外伤');progress(s,p);assert.equal(p.pollution,0)});
test('critical contamination harms health and energy',()=>{const s=habitat('shadow');const p=s.people[1];expose(s,p,'rule',85,'异常');progress(s,p);assert.equal(p.health,95);assert.equal(p.energy,70)});

import {startChain,tickChains,publicChains} from '../src/chains.js';
test('chain advances across nights and expires with consequences',()=>{const s=habitat('nightmare');const p=s.people[1];assert.ok(startChain(s,'dreams',p));tickChains(s,()=>1);assert.equal(s.chains[0].stage,0);s.day++;tickChains(s,()=>1);assert.equal(p.pollution,10);s.day++;tickChains(s,()=>1);assert.equal(p.pollution,25);assert.equal(s.chains[0].status,'expired')});
test('investigation and intervention persist across reload',()=>{const s=habitat('mirror');startChain(s,'mirror',s.people[1]);assert.equal(G.resolveChain(s,1),false);assert.ok(G.investigateChain(s,1));assert.equal(G.investigateChain(s,1),false);const restored=JSON.parse(JSON.stringify(s));assert.ok(G.resolveChain(restored,1));assert.equal(restored.materials,6);assert.equal(restored.chains[0].status,'resolved');assert.equal(G.resolveChain(restored,1),false)});
test('public incident view hides subject and hidden key',()=>{const s=habitat('glutton');startChain(s,'theft',s.people[0]);const c=publicChains(s)[0];assert.equal(c.subject,undefined);assert.equal(c.key,undefined);assert.equal(c.action,null)});
test('departed resident closes incident without charging resources',()=>{const s=habitat('parasite');startChain(s,'parasite',s.people[1]);G.expel(s,2);tickChains(s,()=>1);assert.equal(s.chains[0].status,'abandoned');assert.equal(s.materials,8)});
test('nightly trigger uses existing contamination and limits concurrent chains',()=>{const s=habitat('nightmare');ecology(s);tickChains(s,()=>0);assert.equal(s.chains[0].key,'dreams');tickChains(s,()=>0);assert.equal(s.chains.length,1)});

import {socialNight,publicReports} from '../src/social.js';
test('friendly roommates form bonds and expulsion harms trust',()=>{const s=habitat('guardian');s.people.forEach(p=>{p.personality='热情';p.name='居民'+p.id});socialNight(s,()=>1);socialNight(s,()=>1);assert.equal(s.people[1].bonds[1],70);G.expel(s,1);assert.equal(s.people[0].trust,48);assert.equal(s.people[0].bonds[1],undefined)});
test('reassurance costs food once daily and restores trust',()=>{const s=habitat('shadow');assert.ok(G.reassure(s,2));assert.equal(s.food,11);assert.equal(s.people[1].trust,72);assert.equal(G.reassure(s,2),false)});
test('low trust blocks productive work',()=>{assert.equal(G.activity({room:3,job:'厨师',trust:10}),'拒绝工作')});
test('false testimony can be investigated without revealing hidden truth',()=>{const s=habitat('guardian');s.people[0].personality='多疑';socialNight(s,()=>0);assert.equal(publicReports(s).length,1);assert.equal(publicReports(s)[0].reliable,undefined);assert.ok(G.investigateReport(s,1));assert.match(publicReports(s)[0].finding,/未找到/);assert.equal(G.investigateReport(s,1),false)});
test('disloyal human can leave voluntarily',()=>{const s=habitat('shadow');Object.assign(s.people[1],{trust:5,loyalty:5});socialNight(s,()=>1);assert.equal(s.people.some(p=>p.id===2),false)});

import {linksFor,facilityWork} from '../src/buildings.js';
test('construction is per save and expands pollution grid',()=>{const s=G.initial();assert.ok(G.build(s,'farm'));assert.equal(s.materials,3);assert.equal(G.roomList(s).length,5);assert.equal(s.pollution.length,5);assert.equal(G.roomList(G.initial()).length,4);assert.ok(linksFor(s).some(([a,b])=>a===4&&b===2));assert.equal(G.roomList(JSON.parse(JSON.stringify(s)))[4].type,'farm')});
test('upgrade expands capacity and demolition protects occupied rooms',()=>{const s=G.initial();assert.ok(G.build(s,'dorm'));assert.ok(G.upgrade(s,4));assert.equal(G.roomList(s)[4].capacity,4);s.people.push({id:1,room:4});assert.equal(G.demolish(s,4),false);s.people=[];assert.ok(G.demolish(s,4));assert.equal(s.pollution.length,4)});
test('farm production consumes power and requires a worker',()=>{const s=G.initial();G.build(s,'farm');const p={room:4,kind:'human',energy:80,morale:75};assert.equal(G.activity(p,s),'种植');facilityWork(s,p,'种植');assert.equal(s.food,15);assert.equal(s.power,7);s.power=0;facilityWork(s,p,'种植');assert.equal(s.food,15)});
test('storage increases limits and trade is limited to once daily',()=>{const s=G.initial();G.build(s,'storage');assert.equal(G.limits(s).food,36);assert.ok(G.trade(s,'food'));assert.equal(s.food,16);assert.equal(G.trade(s,'medicine'),false)});
test('expanded room accepts visitors and participates in nightly simulation',()=>{const s=G.initial();G.build(s,'generator');G.knock(s,()=>0);assert.ok(G.decide(s,4));G.endDay(s,()=>1);assert.equal(s.power,11);assert.equal(s.people[0].room,4)});
