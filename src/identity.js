import {behaviorEvidence} from './visitor-performance.js';
import {hasTech} from './research.js';
export function inspectionCost(s,type){return hasTech(s,'instruments')&&['temperature','uv'].includes(type)?0:methods[type]?.cost??0;}
import {species} from './anomalies.js';
export const methods={
 look:{label:'外貌观察',cost:0},talk:{label:'来路询问',cost:0},document:{label:'证件核验',cost:0},memory:{label:'记忆复核',cost:0},temperature:{label:'体温检测',cost:1},uv:{label:'紫外线检测',cost:1},scan:{label:'污染检测',cost:1}
};
export function profile(v,rng=Math.random){
 const ghost=v.kind==='ghost',hostile=v.kind==='hostile';
 const subtype=ghost?species[Math.min(7,Math.floor(rng()*8))]:hostile?'saboteur':v.pollution>=40?'contaminated':rng()<.3?'special':'survivor';
 const anomaly=(prob)=>rng()<prob;
 const origin=['北区车站','废弃医院','河边仓库'][Math.min(2,Math.floor(rng()*3))];
 return {subtype,origin,document:anomaly(hostile?.65:ghost?.5:.18)?'证件缺失或照片模糊':'姓名与证件相符，但无法核实签发机构',memory:anomaly(subtype==='mimic'?.85:ghost?.55:v.pollution>=40?.45:.12)?'复述路线时出现矛盾':'两次路线描述基本一致',temperature:anomaly(subtype==='guardian'?.15:ghost?.65:v.pollution>=40?.35:.12)?'体温偏低，亦可能由寒冷导致':'体温处于常见范围',uv:anomaly(['shadow','mirror'].includes(subtype)?.8:ghost?.45:v.pollution>=40?.35:.1)?'皮肤或影子出现异常反应':'未观察到明显异常',scan:anomaly(v.pollution>=40?.82:.16)?'检测到较强污染反应':'未检测到明显污染反应'};
}
export function inspectVisitor(s,type){
 const v=s.visitor;if(s.phase!=='door'||!v||!Object.hasOwn(methods,type))return false;
 v.checks??=[];v.evidence??=[];v.patience??=5;
 if(v.checks.includes(type)||v.patience<=0||s.power<inspectionCost(s,type))return false;
 // Deterministic fallback for saves predating the evidence system.
 v.profile??=profile(v,()=>((v.id*37)%97)/97);
 const result=type==='look'?v.look+'；'+behaviorEvidence(v):type==='talk'?v.answer+'；自称来自'+v.profile.origin:v.profile[type];
 s.power-=inspectionCost(s,type);v.patience--;v.checks.push(type);v.evidence.push({type,result});s.log.push(methods[type].label+'：'+result);return true;
}
export function publicEvidence(v){return (v.evidence??[]).map(({type,result})=>({label:methods[type]?.label??type,result}));}
