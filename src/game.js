import {activeVentLinks,sabotageUtility,localFault,tickAir,powerOrder,autoRepair,tickBatteries,powerDemand,tickWater} from './infrastructure.js';
export {repairUtility,toggleVent,localFault,ventClosed,localPowered,airQuality,powerPriority,cyclePriority,installEmergency,batteryCharge} from './infrastructure.js';
import {seeded} from './legacy.js';
import {record,finalize,chooseFinale,finaleOptions} from './endings.js';
export {finalize,chooseFinale,finaleOptions};
import {tickWorld,respond,worldView} from './world.js';
export {respond,worldView};
import {dispatch,tickExpeditions,openReturn,finishReturn,publicExpeditions,regionView,eligible} from './exploration.js';
export {dispatch,openReturn,publicExpeditions,regionView,eligible};
import {hasTech,unlock,verify,publicCodex,techs} from './research.js';
export {hasTech,unlock,verify,publicCodex,techs};
import {roomList,build,upgrade,demolish,linksFor,limits,facilityTask,facilityWork,capResources,trade,catalog} from './buildings.js';
export {roomList,build,upgrade,demolish,limits,trade,catalog};
import {personalities,social,care,departure,socialNight,reassure,publicSocial,publicReports,investigateReport} from './social.js';
export {reassure,publicSocial,publicReports,investigateReport};
import {tickChains,investigateChain,resolveChain,publicChains} from './chains.js';
export {investigateChain,resolveChain,publicChains};
import {normalize,expose,reduce,progress,diagnose,treat as applyTreatment,types} from './pollution.js';
export {diagnose};
export function treat(s,id,type){if(!applyTreatment(s,id,type))return false;care(s.people.find(p=>p.id===id));return true;}
import {ecology,protect} from './anomalies.js';
export {protect};
import {profile,inspectVisitor} from './identity.js';
export const rooms=[{name:'卧室',capacity:3},{name:'隔离室',capacity:2},{name:'医疗室',capacity:2},{name:'厨房',capacity:3}];
const names=['林舟','阿禾','周远','沈默','陈安','苏晴','许宁','顾川'];
const jobs=['医生','普通人','维修工','厨师'];
const pick=(xs,rng)=>xs[Math.min(xs.length-1,Math.floor(rng()*xs.length))];
export function generateVisitor(id,rng=Math.random){
 const roll=rng(),kind=roll<.5?'human':roll<.75?'ghost':'hostile';
 const name=pick(names,rng),job=pick(jobs,rng),personality=pick(personalities,rng);
 const pollution=Math.floor(rng()*(kind==='ghost'?70:65))+(kind==='ghost'?20:0);
 const suspicious=rng()<(kind==='human'?.25:.75);
 const look=pick(suspicious?['目光游移','手臂有灰色纹路','反复打量门锁']:['衣服沾满泥水','手提旧背包','神情疲惫'],rng);
 const answer=pick(rng()<(kind==='ghost'?.7:.2)?['对来路的描述前后矛盾','记不清昨晚发生了什么']:['描述附近废弃街区','请求食物与住处','愿意协助庇护所工作'],rng);
 const v={id,name,job,kind,personality,pollution,look,answer,checks:[],evidence:[],patience:5};v.profile=profile(v,rng);return v;
}
export function initial(){return {day:1,food:12,power:8,medicine:5,materials:8,integrity:100,people:[],pollution:[0,0,0,0],visitor:null,phase:'day',log:['第1天：庇护所启动。'],nextId:1}}
export function knock(s,rng=s.rngState===undefined?Math.random:seeded(s)){if(s.phase!=='day'||(s.expeditions??[]).some(e=>e.status==='ready'))return;s.visitor=generateVisitor(s.nextId++,rng);if(hasTech(s,'interview'))s.visitor.patience++;if(s.loopNumber>1&&s.day===1)s.visitor.answer='你上一次，也没有给我开门。';s.phase='door';s.log.push('门外传来敲门声。')}
export function inspect(s,type){return inspectVisitor(s,type)}
export function decide(s,room){const v=s.visitor;if(!v||s.phase!=='door')return false;if(s.returnId!==undefined){if(room!==null&&(!roomList(s)[room]||s.people.filter(p=>p.room===room).length>=roomList(s)[room].capacity))return false;return finishReturn(s,room);}if(room!==null){if(!roomList(s)[room]||s.people.filter(p=>p.room===room).length>=roomList(s)[room].capacity)return false;record(s,'admitted');s.people.push(social(normalize({...v,room,health:100,morale:75,energy:80})));if(v.kind==='human'&&v.job==='医生')s.medicine+=2;if(v.kind==='human'&&v.job==='维修工')s.materials+=2;s.log.push(v.name+' 入住 '+roomList(s)[room].name)}else {record(s,'rejected');s.log.push('拒绝了 '+v.name);}s.visitor=null;s.phase='night';return true}
export function move(s,id,room){const p=s.people.find(p=>p.id===id);if(!['day','night'].includes(s.phase)||!p||p.room===room||!roomList(s)[room]||s.people.filter(x=>x.room===room).length>=roomList(s)[room].capacity)return false;if(room===1&&p.room!==1){social(p);p.trust=Math.max(0,p.trust-5);}p.room=room;return true}
export function cure(s,id){const p=s.people.find(p=>p.id===id);if(!['day','night'].includes(s.phase)||!p||s.medicine<1||p.room!==1&&p.room!==2)return false;s.medicine--;reduce(p,Object.keys(types),30);s.log.push(p.name+' 接受净化治疗。');return true}
export function expel(s,id){const p=s.people.find(p=>p.id===id);if(!p||!['day','night'].includes(s.phase))return false;record(s,'expelled');departure(s,p);s.people=s.people.filter(p=>p.id!==id);s.log.push('一名居民被驱逐。')}
export function cleanRoom(s,room){if(!['day','night'].includes(s.phase)||!roomList(s)[room]||s.medicine<1||s.pollution[room]===0)return false;s.medicine--;s.pollution[room]=Math.max(0,s.pollution[room]-35);return true}
export function repair(s){if(!['day','night'].includes(s.phase)||s.materials<2||s.integrity>=100)return false;s.materials-=2;s.integrity=Math.min(100,s.integrity+20);return true}
export function foodForecast(s){const supply=s.difficulty==='nightmare'?2:s.difficulty==='hard'?3:4;const consumption=1+s.people.length+(s.difficulty==='nightmare'?1:0)+(s.people.length===0?4:0);const potential=s.people.reduce((n,p)=>{const task=activity(p,s);if(task==='烹饪')return n+Math.max(1,(p.job==='厨师'?5:3)-(localFault(s,p.room,'water')?2:0));if(task==='种植'&&!localFault(s,p.room,'power')&&!localFault(s,p.room,'water'))return n+5*(roomList(s)[p.room]?.level??1)+(hasTech(s,'agriculture')?2:0);return n;},0);return {supply,consumption,potential,baseline:s.food+supply-consumption};}
export function endDay(s,rng=s.rngState===undefined?Math.random:seeded(s)){if(s.phase!=='night')return;if(s.integrity<=0){s.phase='lost';finalize(s);return;}const protection=s.protection??{};ecology(s);for(const p of s.people){if(p.kind==='hostile'&&p.room!==1){s.materials=Math.max(0,s.materials-2);s.integrity-=protection[p.room]?.watch?3:8;sabotageUtility(s,p.room);s.log.push('发现设施被破坏。')}if(p.pollution>=60&&p.profile?.subtype!=='guardian')s.pollution[p.room]+=8}
// Snapshot prevents same-night cascading across multiple rooms. Isolation blocks both directions.
tickAir(s);tickWater(s);
const snapshot=s.pollution.map(x=>Math.min(100,x));
const links=activeVentLinks(s,linksFor(s));
s.pollution=snapshot.map((value,i)=>Math.min(100,Math.max(0,value-2)+links.reduce((sum,[a,b])=>sum+(a===i?Math.floor(snapshot[b]/(hasTech(s,'containment')?20:10)):b===i?Math.floor(snapshot[a]/(hasTech(s,'containment')?20:10)):0),0)));for(const p of powerOrder(s,s.people)){expose(s,p,'environment',Math.floor(s.pollution[p.room]/5),'房间暴露');progress(s,p);if(p.pollution===100&&p.room!==1&&p.profile?.subtype!=='guardian'){s.integrity-=protection[p.room]?.ward?4:12;s.log.push(p.name+' 发生异变！')}runResident(s,p)}
tickBatteries(s);tickChains(s,rng);resolveEvent(s,rng);for(const p of [...s.people])if((p.health??100)<=0){departure(s,p);s.people=s.people.filter(q=>q.id!==p.id);s.log.push(p.name+' 未能撑过这一夜。');}socialNight(s,rng);const ration=foodForecast(s);s.food+=ration.supply-ration.consumption;s.power++;capResources(s);if(s.food<0||s.integrity<=0){s.phase='lost';finalize(s);return}if(s.day===15){s.phase='won';finalize(s);return}s.day++;s.phase='day';tickWorld(s);if(s.integrity<=0){s.phase='lost';finalize(s);return;}tickExpeditions(s,rng);s.log.push('第'+s.day+'天：黎明。')}

export function activity(p,s){
 if((p.health??100)<=0)return '无法行动';
 if(p.room===1)return '隔离观察';
 if(p.pollution>=80|| (p.health??100)<45)return p.room===2?'医疗休养':'求助';
 if((p.morale??75)<30)return '求助';
 if((p.trust??60)<25||(p.loyalty??60)<25)return '拒绝工作';
 if((p.energy??80)<35)return '休息';
 if(s&&facilityTask(s,p))return facilityTask(s,p);
 if(p.room===3)return '烹饪';
 if(p.job==='维修工')return '维修';
 if(p.job==='医生'&&p.room===2)return '医疗';
 return '休息';
}
function runResident(s,p){
 const task=activity(p,s);p.activity=task;p.energy=p.energy??80;p.health=p.health??100;p.morale=p.morale??75;
 if(task==='无法行动')return;
 if(task==='休养'){facilityWork(s,p,task);}
 else if(task==='医疗休养'){p.energy=Math.min(100,p.energy+20);if(s.pollution[p.room]<30){p.health=Math.min(100,p.health+8);p.morale=Math.min(100,p.morale+4);}}else if(task==='休息'||task==='隔离观察'){p.energy=Math.min(100,p.energy+25);if(s.pollution[p.room]<20&&p.pollution<40){p.health=Math.min(100,p.health+3);p.morale=Math.min(100,p.morale+3);}}
 else if(task==='拒绝工作'){p.energy=Math.min(100,p.energy+10);}
 else if(task==='求助'){p.health=Math.max(0,p.health-8);p.morale=Math.max(0,p.morale-5);}
 else {p.energy=Math.max(0,p.energy-20);if(p.kind==='human'||p.profile?.subtype==='guardian'){if((!localFault(s,p.room,'power')||!['种植','加工','研究','发电'].includes(task))&&!(task==='种植'&&localFault(s,p.room,'water')))facilityWork(s,p,task);if(task==='烹饪')s.food+=Math.max(1,(p.job==='厨师'?5:3)-(localFault(s,p.room,'water')?2:0));if(task==='维修'){if(!autoRepair(s,p)){s.materials++;s.integrity=Math.min(100,s.integrity+4);}}if(task==='医疗'){const target=s.people.find(q=>q.room===2&&((normalize(q).contamination.body??0)+(q.contamination.environment??0)>=20));if(target&&s.medicine>0){s.medicine--;reduce(target,['body','environment'],15);}}}}
}
export function resolveEvent(s,rng=Math.random){
 if(!s.people.length||rng()>=.25)return;
 const p=pick(s.people,rng);
 if(p.room===1)return;
 if(p.pollution>=40){p.morale=Math.max(0,(p.morale??75)-10);s.log.push(p.name+' 报告反复出现的噩梦。');}
 else if(p.kind==='hostile'){s.food=Math.max(0,s.food-2);s.log.push('仓库少了两份食物，原因不明。');}
 else {s.materials++;s.log.push(p.name+' 找到一份可用材料。');}
}

export function powerForecast(s){return powerDemand(s,activity);}
