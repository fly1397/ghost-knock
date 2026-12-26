import {observe,hasTech} from './research.js';
import {expose} from './pollution.js';
export const species=['mimic','shadow','nightmare','mirror','parasite','whisper','glutton','guardian'];
export const countermeasures={light:{label:'持续照明',resource:'power',cost:2},ward:{label:'封印房间',resource:'materials',cost:2},watch:{label:'夜间值守',resource:'food',cost:1}};
export function protect(s,room,type){
 const m=countermeasures[type];if(!Object.hasOwn(countermeasures,type)||!Number.isInteger(room)||room<0||room>=s.pollution.length||!['day','night'].includes(s.phase))return false;
 s.protection??={};if(s.protection[room]?.[type]||s[m.resource]<m.cost)return false;
 s[m.resource]-=m.cost;(s.protection[room]??={})[type]=true;return true;
}
export function ecology(s){
 const residents=[...s.people];
 const add=(p,n,type)=>expose(s,p,type,n,'同房异常');
 const morale=(p,n)=>p.morale=Math.max(0,(p.morale??75)-n);
 for(const p of residents){
 if(p.kind!=='ghost')continue;
 const type=p.profile?.subtype??'mimic',r=p.room,guard=s.protection?.[r]??{};
 const peers=residents.filter(q=>q.id!==p.id&&q.room===r&&q.kind==='human');
 const outside=r!==1;
 const note=t=>{p.manifestation={type,day:s.day};observe(s,type);s.log.push('房间'+(r+1)+'：'+t);};
 if(type==='guardian'){s.pollution[r]=Math.max(0,s.pollution[r]-12);if(outside&&guard.light){s.integrity=Math.min(100,s.integrity+8+(hasTech(s,'coexist')?6:0));note('灯下出现保护性的光晕。');}continue;}
 s.pollution[r]+=guard.ward?3:10;
 if(guard.ward)continue;
 switch(type){
 case 'shadow':if(!guard.light){for(const q of peers)add(q,6,'rule');s.pollution[r]+=12;if(outside)s.power=Math.max(0,s.power-1);note('灯光无故变暗。');}break;
 case 'nightmare':if(!guard.watch){for(const q of peers){add(q,12,'dream');q.energy=Math.max(0,(q.energy??80)-25);morale(q,8);}note('房内传来相似的梦话。');}break;
 case 'mirror':if(!guard.light){for(const q of peers)add(q,8,'cognition');if(outside)s.integrity-=4;note('反光表面出现异常。');}break;
 case 'parasite':if(!guard.watch&&peers.length){const q=peers[0];add(q,18,'parasite');q.parasite??={day:s.day};q.health=Math.max(0,(q.health??100)-8);note('一名居民突然虚弱。');}break;
 case 'whisper':if(!guard.watch){for(const q of peers){morale(q,18);add(q,8,'mind')};note('有人听见并不存在的争吵。');}break;
 case 'glutton':if(outside&&!guard.watch){s.food=Math.max(0,s.food-2);note('食物出现不明损耗。');}break;
 default:if(!guard.watch){s.pollution[r]+=8;if(outside&&peers.length)s.materials=Math.max(0,s.materials-1);note('夜间活动记录存在矛盾。');}
 }
 }
 s.protection={};
}
