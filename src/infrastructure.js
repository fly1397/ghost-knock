// Rules independent of Three.js. Missing records in older saves mean healthy equipment.
export const localKinds=['power','vent'];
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
export function sabotageUtility(s,i){if(damageUtility(s,i,'power')){s.log.push('房间 '+(i+1)+' 配电箱发生故障。');return true;}if(damageUtility(s,i,'vent')){s.log.push('房间 '+(i+1)+' 通风设备损坏。');return true;}return false;}
