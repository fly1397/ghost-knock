// Rules independent of Three.js. Missing records in older saves mean healthy equipment.
export const localKinds=['power','vent','water'];
export function localFault(s,i,kind){return s.infrastructure?.[i]?.[kind]===true;}
export function ventClosed(s,i){return localFault(s,i,'vent')||s.infrastructure?.[i]?.ventClosed===true;}
const valid=(s,i)=>Number.isInteger(i)&&i>=0&&i<4+(s.extensions?.length??0);
const playable=s=>['day','night'].includes(s.phase);
function entry(s,i){return (s.infrastructure??={})[i]??=( {} );}
export function damageUtility(s,i,kind){if(!valid(s,i)||!localKinds.includes(kind)||localFault(s,i,kind))return false;entry(s,i)[kind]=true;return true;}
export function repairUtility(s,i,kind){if(!playable(s)||!valid(s,i)||!localKinds.includes(kind)||!localFault(s,i,kind)||s.materials<2)return false;s.materials-=2;entry(s,i)[kind]=false;s.log.push('房间 '+(i+1)+' 的设施已修复。');return true;}
export function toggleVent(s,i){if(!playable(s)||!valid(s,i)||localFault(s,i,'vent'))return false;const e=entry(s,i);e.ventClosed=!e.ventClosed;return true;}
export function activeVentLinks(s,links){return links.filter(([a,b])=>!ventClosed(s,a)&&!ventClosed(s,b));}
export function localPowered(s,i){return s.power>0&&!localFault(s,i,'power');}
export function sabotageUtility(s,i){if(damageUtility(s,i,'power')){s.log.push('房间 '+(i+1)+' 配电箱发生故障。');return true;}if(damageUtility(s,i,'vent')){s.log.push('房间 '+(i+1)+' 通风设备损坏。');return true;}if(damageUtility(s,i,'water')){s.log.push('房间 '+(i+1)+' 供水管道泄漏。');return true;}return false;}

export function airQuality(s,i){return s.infrastructure?.[i]?.air??100;}
export function tickAir(s){for(let i=0;i<4+(s.extensions?.length??0);i++){const residents=s.people.filter(p=>p.room===i&&(p.health??100)>0);const old=airQuality(s,i);const next=Math.max(0,Math.min(100,old+(ventClosed(s,i)?-12*residents.length:25)));if(next!==old)entry(s,i).air=next;if(next<60){for(const p of residents){p.morale=Math.max(0,(p.morale??75)-5);if(next<30)p.health=Math.max(0,(p.health??100)-5);}if(residents.length)s.log.push('房间 '+(i+1)+' 空气质量下降。');}}}
export function powerPriority(s,i){return s.infrastructure?.[i]?.priority??(i===2?2:1);}
export function cyclePriority(s,i){if(!playable(s)||!valid(s,i))return false;entry(s,i).priority=(powerPriority(s,i)+1)%3;return true;}
export function powerOrder(s,people){return [...people].sort((a,b)=>powerPriority(s,b.room)-powerPriority(s,a.room)||a.room-b.room||a.id-b.id);}
export function autoRepair(s,p){if(p.kind!=='human'||p.job!=='维修工')return false;for(const kind of localKinds)if(repairUtility(s,p.room,kind))return true;return false;}
export function emergencyLight(s,i){return !localPowered(s,i)&&s.infrastructure?.[i]?.emergency===true&&batteryCharge(s,i)>0;}
export function installEmergency(s,i){if(!playable(s)||!valid(s,i)||s.materials<2||s.infrastructure?.[i]?.emergency)return false;s.materials-=2;entry(s,i).emergency=true;entry(s,i).battery=3;return true;}

export function batteryCharge(s,i){return s.infrastructure?.[i]?.emergency?(s.infrastructure[i].battery??3):0;}
export function tickBatteries(s){for(let i=0;i<4+(s.extensions?.length??0);i++){if(!s.infrastructure?.[i]?.emergency)continue;const e=entry(s,i),charge=batteryCharge(s,i);if(!localPowered(s,i)){e.battery=Math.max(0,charge-1);if(charge===1)s.log.push('房间 '+(i+1)+' 应急电池耗尽。');}else if(charge<3&&s.power>=2){s.power--;e.battery=charge+1;}}}
export function powerDemand(s,taskFor){const tasks=['种植','加工','研究'];const eligible=s.people.filter(p=>(p.kind==='human'||p.profile?.subtype==='guardian')&&!localFault(s,p.room,'power')&&tasks.includes(taskFor(p,s)));return {available:s.power,demand:eligible.length,shortfall:Math.max(0,eligible.length-s.power)};}

export function tickWater(s){for(let i=0;i<4+(s.extensions?.length??0);i++){if(!localFault(s,i,'water'))continue;s.integrity=Math.max(0,s.integrity-1);s.log.push('房间 '+(i+1)+' 漏水造成设施损耗。');}}
