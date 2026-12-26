import {expose,normalize} from './pollution.js';
import {profile} from './identity.js';
import {hasTech} from './research.js';
import {capResources} from './buildings.js';
import {departure} from './social.js';
export const regions={
 market:{name:'废弃超市',days:1,risk:15,loot:{food:6},fragment:'货架上的日期停在灾变前夜。'},
 hospital:{name:'废弃医院',days:2,risk:30,loot:{medicine:4},fragment:'病历记录了没有外伤的集体失忆。'},
 housing:{name:'居民区',days:1,risk:20,loot:{food:3,materials:2},fragment:'每户门上都写着不同的夜间守则。'},
 station:{name:'警局',days:2,risk:35,loot:{materials:5},fragment:'值班记录中同一个人出现了两次。'},
 institute:{name:'研究所',days:2,risk:45,loot:{research:4},fragment:'实验记录提到异常现象与观察者有关。'},
 bunker:{name:'地下设施',days:3,risk:55,loot:{research:3,materials:4},fragment:'广播仍在重复一段未完成的撤离指令。'}
};
export function regionView(s){return Object.entries(regions).map(([key,r])=>({key,...r,stock:s.regionStock?.[key]??3,pressure:Math.min(85,r.risk+Math.floor((s.day-1)/3)*5)}));}
export function eligible(p){return p.room!==1&&(p.health??100)>=45&&(p.energy??80)>=45&&(p.pollution??0)<80&&(p.trust??60)>=25&&(p.loyalty??60)>=25;}
export function dispatch(s,id,key,equipment='none'){const p=s.people.find(p=>p.id===id),r=regions[key];if(s.phase!=='day'||!Object.hasOwn(regions,key)||!p||!eligible(p)||!['none','light','medical'].includes(equipment)||s.day+r.days>15||s.food<r.days||(s.expeditions??[]).length>=2||(s.regionStock?.[key]??3)<=0)return false;const resource=equipment==='light'?'power':equipment==='medical'?'medicine':null;if(resource&&s[resource]<1)return false;if(resource)s[resource]--;s.food-=r.days;(s.regionStock??={})[key]=(s.regionStock[key]??3)-1;s.people=s.people.filter(q=>q.id!==id);(s.expeditions??=[]).push({person:p,key,equipment,due:s.day+r.days,status:'away',delayed:false});s.log.push(p.name+' 前往'+r.name);return true;}
export function tickExpeditions(s,rng=Math.random){for(const e of s.expeditions??[]){if(e.status!=='away'||e.due>s.day)continue;const r=regions[e.key],p=e.person;const risk=Math.min(85,r.risk+Math.floor((s.day-1)/3)*5)-(e.equipment==='light'?15:0)-(p.personality==='勇敢'?5:0);if(!e.delayed&&s.day<15&&rng()<Math.max(0,risk)/300){e.delayed=true;e.due++;s.log.push(p.name+' 未按约定返回，通讯中断。');continue;}const v=JSON.parse(JSON.stringify(p));normalize(v);v.energy=Math.max(0,(v.energy??80)-25);if(rng()<Math.max(0,risk)/100){expose(s,v,'environment',e.equipment==='medical'?8:20,'外部探索');v.health=Math.max(1,(v.health??100)-(e.equipment==='medical'?5:15));}const replaced=p.kind==='human'&&rng()<Math.max(0,risk)/250;if(replaced){v.kind='ghost';v.profile={...profile(v,rng),subtype:'mimic',memory:rng()<.7?'忘记出发前约定的返回暗号':'正确复述返回暗号'};expose(s,v,'cognition',20,'外部探索');}else{v.profile={...profile(v,rng),subtype:p.profile?.subtype??profile(v,()=>.5).subtype,memory:rng()<.15?'忘记出发前约定的返回暗号':'正确复述返回暗号'};}v.look='衣物沾有外界灰尘';v.answer='自称完成了'+r.name+'探索';v.checks=[];v.evidence=[];v.patience=hasTech(s,'interview')?6:5;delete v.diagnosis;e.returnee=v;e.status='ready';s.log.push(p.name+' 已抵达门外，等待复核。');}}
export function openReturn(s,id){if(s.phase!=='day')return false;const e=(s.expeditions??[]).find(e=>e.person.id===id&&e.status==='ready');if(!e)return false;s.visitor=e.returnee;s.returnId=id;s.phase='door';return true;}
export function finishReturn(s,room){const e=(s.expeditions??[]).find(e=>e.person.id===s.returnId&&e.status==='ready');if(!e)return false;if(room!==null){s.people.push({...s.visitor,room});for(const [k,n] of Object.entries(regions[e.key].loot))s[k]=(s[k]??0)+n;capResources(s);(s.worldFragments??=[]);if(!s.worldFragments.includes(regions[e.key].fragment))s.worldFragments.push(regions[e.key].fragment);}else departure(s,e.person);s.expeditions=s.expeditions.filter(x=>x!==e);delete s.returnId;s.visitor=null;s.phase='day';return true;}
export function publicExpeditions(s){return (s.expeditions??[]).map(e=>({id:e.person.id,name:e.person.name,region:regions[e.key].name,due:e.due,status:e.status,delayed:e.delayed}));}
