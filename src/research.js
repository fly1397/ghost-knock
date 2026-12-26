export const techs={
 interview:{name:'结构化访谈',cost:2,requires:[],effect:'来客调查机会增加1次'},
 instruments:{name:'节能检测仪',cost:3,requires:['interview'],effect:'体温及紫外线检测不耗电'},
 medicine:{name:'强化净化',cost:3,requires:[],effect:'针对性治疗增加15点净化量'},
 containment:{name:'隔离工程',cost:3,requires:['medicine'],effect:'房间间污染传播减半'},
 agriculture:{name:'高效种植',cost:2,requires:[],effect:'每次种植额外产出2食物'},
 energy:{name:'电力优化',cost:3,requires:['agriculture'],effect:'每次发电额外产出2电力'},
 archive:{name:'异常分析',cost:2,requires:[],effect:'规律验证成本由2研究点降至1'},
 coexist:{name:'共存协议',cost:4,requires:['archive','containment'],effect:'守护灵照明修复额外增加6点'}
};
export const hasTech=(s,key)=>!!s.tech?.includes(key);
const playable=s=>['day','night'].includes(s.phase);
export function unlock(s,key){if(!Object.hasOwn(techs,key)||!playable(s)||hasTech(s,key))return false;const t=techs[key];if((s.research??0)<t.cost||!t.requires.every(k=>hasTech(s,k)))return false;s.research-=t.cost;(s.tech??=[]).push(key);s.log.push('研究完成：'+t.name);return true;}
const entries={
 mimic:['拟态异常','夜间活动记录存在矛盾','值守可抑制异常活动'],
 shadow:['影子异常','灯光无故变暗','持续照明可抑制影子活动'],
 nightmare:['梦境异常','房内传来相似的梦话','值守可抑制梦境侵蚀'],
 mirror:['镜面异常','反光表面出现异常','持续照明可抑制镜面活动'],
 parasite:['寄生异常','一名居民突然虚弱','值守可阻断新侵蚀，仪式可解除潜伏寄生'],
 whisper:['低语异常','有人听见并不存在的争吵','值守可抑制精神侵蚀'],
 glutton:['库存异常','食物出现不明损耗','值守或隔离可阻断食物损耗'],
 guardian:['保护性光晕','灯下出现保护性的光晕','持续照明可激活保护效果']
};
export function observe(s,key){if(!Object.hasOwn(entries,key))return;const e=(s.codex??={})[key]??={days:[],verified:false};if(!e.days.includes(s.day))e.days.push(s.day);}
export function verify(s,key){const e=s.codex?.[key],cost=hasTech(s,'archive')?1:2;if(!playable(s)||!Object.hasOwn(entries,key)||!e||e.verified||e.days.length<2||(s.research??0)<cost)return false;s.research-=cost;e.verified=true;s.log.push('规律验证完成：'+entries[key][0]);return true;}
export function publicCodex(s){return Object.entries(entries).map(([key,[name,clue,rule]])=>{const e=s.codex?.[key];return {key,name:e?name:'未知异常',stage:e?.verified?'已验证':e?.days.length>=2?'待验证':e?'已观察':'未知',clue:e?clue:null,rule:e?.verified?rule:null,canVerify:!!e&&!e.verified&&e.days.length>=2,cost:hasTech(s,'archive')?1:2};});}
