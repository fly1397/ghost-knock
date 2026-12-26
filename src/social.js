export const personalities=['谨慎','疲惫','热情','沉默','勇敢','胆小','多疑','自私'];
const clamp=n=>Math.max(0,Math.min(100,n));
export function social(p){p.trust??=60;p.fear??=20;p.loyalty??=60;p.morale??=75;p.bonds??={};return p;}
const bond=(a,b)=>social(a).bonds[b.id]??50;
function change(a,b,n){social(a).bonds[b.id]=clamp(bond(a,b)+n);}
export function care(p,n=8){social(p);p.trust=clamp(p.trust+n);p.fear=clamp(p.fear-n);p.loyalty=clamp(p.loyalty+Math.ceil(n/2));}
export function reassure(s,id){const p=s.people.find(q=>q.id===id);if(!p||!['day','night'].includes(s.phase)||s.food<1||p.reassured===s.day)return false;s.food--;p.reassured=s.day;care(p,12);p.morale=clamp(p.morale+12);return true;}
export function departure(s,p){for(const q of s.people){if(q.id===p.id)continue;const b=bond(q,p);if(b>=65){q.trust=clamp(q.trust-12);q.morale=clamp(q.morale-15);q.loyalty=clamp(q.loyalty-8);s.log.push(q.name+' 对同伴离开感到不安。');}delete q.bonds[p.id];}}
export function socialNight(s,rng=Math.random){
 const people=s.people.map(social);
 for(const p of people){const sensitivity=p.personality==='胆小'||p.personality==='多疑'?1.5:p.personality==='勇敢'?.5:1;const pressure=(s.pollution[p.room]>=30?8:0)+(p.pollution>=40?8:0)+(s.food<people.length?10:0);p.fear=clamp(p.fear+Math.round(pressure*sensitivity)-(pressure?0:5));if(p.fear>=65)p.morale=clamp(p.morale-8);if(p.room===1&&p.pollution<40)p.trust=clamp(p.trust-4);p.loyalty=clamp(p.loyalty+(p.trust>=65?2:p.trust<30?-4:0));}
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){const a=people[i],b=people[j];if(a.room!==b.room||a.room===1)continue;const conflict=Math.max(a.fear,b.fear)>=60||a.personality==='自私'||b.personality==='自私';const delta=conflict?-8:a.personality==='热情'||b.personality==='热情'?10:5;change(a,b,delta);change(b,a,delta);if(conflict){a.morale=clamp(a.morale-3);b.morale=clamp(b.morale-3);}else if(bond(a,b)>=65){a.morale=clamp(a.morale+4);b.morale=clamp(b.morale+4);}}
 s.reports??=[];if(rng()<.35){const a=people.find(p=>p.room!==1&&(p.fear>=45||p.personality==='多疑'||p.kind==='hostile'));const b=a&&people.find(p=>p.id!==a.id&&p.room===a.room);if(b&&!s.reports.some(r=>r.status==='open'&&r.witness===a.id&&r.target===b.id)){const observed=b.pollution>=40||b.kind==='hostile'||(b.kind==='ghost'&&b.profile?.subtype!=='guardian');const reliable=a.kind!=='hostile'&&observed&&rng()<.75;s.reports.push({id:(s.nextReportId??=1),day:s.day,witness:a.id,target:b.id,witnessName:a.name,targetName:b.name,claim:'声称同伴夜间行为异常',reliable,status:'open'});s.nextReportId++;s.log.push(a.name+' 提交了一份异常举报。');}}
 for(const p of people){if(p.room!==1&&p.trust<15&&p.loyalty<20&&p.kind==='human'){departure(s,p);s.people=s.people.filter(q=>q.id!==p.id);s.log.push(p.name+' 因失去信任自行离开。');}}
 for(const r of s.reports)if(r.status==='open'&&(!s.people.some(p=>p.id===r.witness)||!s.people.some(p=>p.id===r.target)))r.status='closed';
}
export function investigateReport(s,id){const r=(s.reports??[]).find(r=>r.id===id);if(!r||r.status!=='open'||!['day','night'].includes(s.phase)||s.power<1)return false;s.power--;r.status='reviewed';r.finding=r.reliable?'发现部分异常记录，仍不能确认身份':'未找到支持举报的独立记录';return true;}
export function publicReports(s){return (s.reports??[]).map(({id,day,witnessName,targetName,claim,status,finding})=>({id,day,witnessName,targetName,claim,status,finding}));}
export function publicSocial(s,p){return {trust:p.trust??60,fear:p.fear??20,loyalty:p.loyalty??60,relationships:s.people.filter(q=>q.id!==p.id&&p.bonds?.[q.id]!==undefined).map(q=>({name:q.name,label:p.bonds[q.id]>=65?'亲近':p.bonds[q.id]<=35?'敌对':'普通'}))};}
