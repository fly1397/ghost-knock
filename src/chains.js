import {expose,reduce} from './pollution.js';
const definitions={
 dreams:{title:'午夜噩梦',type:'dream',opening:'有人梦见一扇不存在的门。',clue:'梦话都提到床下的旧书。',escalation:'第二名居民开始重复同一句梦话。',action:'焚毁旧书',resource:'materials',cost:2},
 theft:{title:'消失的食物',type:'mind',opening:'储藏记录与实际库存不符。',clue:'封条完整，货架底部却有异常粉末。',escalation:'居民开始互相指责，库存再次减少。',action:'更换受污染的储藏箱',resource:'materials',cost:2},
 mirror:{title:'镜中的陌生人',type:'cognition',opening:'有人说倒影比本人慢了一拍。',clue:'异常只出现在同一块旧镜面。',escalation:'居民开始怀疑自己的记忆。',action:'封存旧镜',resource:'materials',cost:2},
 parasite:{title:'无法愈合的伤口',type:'parasite',opening:'一名居民的伤口反复恶化。',clue:'污染记录显示侵蚀仍在体内持续。',escalation:'伤者开始出现明显虚弱。',action:'实施针对性仪式',resource:'materials',cost:2},
 guardian:{title:'灯下的约定',type:'rule',opening:'深夜出现一圈温暖的光。',clue:'灯光稳定时，墙上的裂纹似乎缩小。',escalation:'光晕再次出现，随后逐渐消失。',action:'维持约定照明',resource:'power',cost:2}
};
const playable=s=>['day','night'].includes(s.phase);
const active=s=>(s.chains??=[]).filter(c=>c.status==='active');
const resident=(s,c)=>s.people.find(p=>p.id===c.subject);
export function startChain(s,key,p){if(!Object.hasOwn(definitions,key)||!p||active(s).length>=2||s.chains.some(c=>c.key===key&&c.subject===p.id))return false;const d=definitions[key];s.chains.push({id:(s.nextChainId??=1),key,subject:p.id,room:p.room,started:s.day,due:s.day+1,stage:0,status:'active',evidence:[],history:[{day:s.day,text:d.opening}]});s.nextChainId++;s.log.push(d.title+'：'+d.opening);return true;}
function record(s,c,text){c.history.push({day:s.day,text});s.log.push(definitions[c.key].title+'：'+text);}
function finish(s,c,status,text){c.status=status;c.ended=s.day;record(s,c,text);}
export function investigateChain(s,id){const c=active(s).find(c=>c.id===id);if(!playable(s)||!c||c.evidence.length||s.power<1)return false;s.power--;c.evidence.push(definitions[c.key].clue);record(s,c,'调查取得新线索。');return true;}
export function resolveChain(s,id){const c=active(s).find(c=>c.id===id);if(!playable(s)||!c||!c.evidence.length)return false;const d=definitions[c.key],p=resident(s,c);if(s[d.resource]<d.cost||!p)return false;s[d.resource]-=d.cost;if(c.key==='guardian'){s.integrity=Math.min(100,s.integrity+12);s.pollution[p.room]=Math.max(0,s.pollution[p.room]-15);}else{reduce(p,[d.type],35);if(c.key==='parasite'&&p.contamination.parasite===0)delete p.parasite;if(c.key==='theft')s.food+=2;s.pollution[c.room]=Math.max(0,s.pollution[c.room]-10);}finish(s,c,'resolved','已处理本次异常源，仍需留意后续感染。');return true;}
export function tickChains(s,rng=Math.random){for(const c of active(s)){const p=resident(s,c),d=definitions[c.key];if(!p){finish(s,c,'abandoned','相关居民已离开，事件调查中断。');continue;}if(s.day<c.due)continue;if(c.stage===0){c.stage=1;c.due=s.day+1;record(s,c,d.escalation);if(c.key==='theft')s.food=Math.max(0,s.food-2);else if(c.key!=='guardian')expose(s,p,d.type,10,'连锁事件');}else{if(c.key!=='guardian'){expose(s,p,d.type,15,'未处理事件');p.morale=Math.max(0,(p.morale??75)-10);if(c.key==='theft')s.food=Math.max(0,s.food-3);}finish(s,c,'expired','错过处理窗口，事件留下后果。');}}
if(s.day>=13||active(s).length>=2||rng()>=.4)return;
const candidates=[];for(const p of s.people){if(p.room===1)continue;const t=p.profile?.subtype;if(p.kind==='human'){if(p.parasite)candidates.push(['parasite',p]);if((p.contamination?.dream??0)>=10)candidates.push(['dreams',p]);if((p.contamination?.cognition??0)>=8)candidates.push(['mirror',p]);}if(t==='guardian')candidates.push(['guardian',p]);if(t==='glutton'||p.kind==='hostile')candidates.push(['theft',p]);}
const eligible=candidates.filter(([key,p])=>!s.chains.some(c=>c.key===key&&c.subject===p.id));if(eligible.length){const [key,p]=eligible[Math.min(eligible.length-1,Math.floor(rng()*eligible.length))];startChain(s,key,p);}}
export function publicChains(s){return (s.chains??[]).map(c=>{const d=definitions[c.key];return {id:c.id,title:d.title,status:c.status,due:c.due,history:c.history,evidence:c.evidence,action:c.evidence.length?d.action:null,resource:d.resource,cost:d.cost};});}
