export const rooms=[{name:'卧室',capacity:3},{name:'隔离室',capacity:2},{name:'医疗室',capacity:2},{name:'厨房',capacity:3}];
const templates=[
['林医生','医生','human',12,'手中提着药箱','能说出药品用途'],
['阿禾','普通人','human',0,'浑身湿透','请求一个睡觉的地方'],
['老周','维修工','human',48,'手臂有灰色纹路','记忆清晰，但曾接触异常物品'],
['陌生旅客','普通人','ghost',65,'影子方向异常','重复刚才的回答'],
['陈默','厨师','hostile',5,'频繁打量门锁','对物资储备异常关心'],
['苏晴','厨师','human',8,'疲惫但神情自然','能描述附近避难点']];
export function initial(){return {day:1,food:12,power:8,medicine:5,materials:8,integrity:100,people:[],pollution:[0,0,0,0],visitor:null,phase:'day',log:['第1天：庇护所启动。'],nextId:1}}
export function knock(s,rng=Math.random){if(s.phase!=='day')return;const t=templates[Math.floor(rng()*templates.length)];s.visitor={id:s.nextId++,name:t[0],job:t[1],kind:t[2],pollution:t[3],look:t[4],answer:t[5],checks:[]};s.phase='door';s.log.push('门外传来敲门声。')}
export function inspect(s,type){const v=s.visitor;if(!v||v.checks.includes(type))return;if(type==='scan'&&s.power<1)return;if(type==='scan')s.power--;v.checks.push(type);s.log.push(type==='scan'?'检测：'+(v.pollution>=40?'污染反应较强':'未发现明显污染'):type==='talk'?v.answer:v.look)}
export function decide(s,room){const v=s.visitor;if(!v)return false;if(room!==null){if(!rooms[room]||s.people.filter(p=>p.room===room).length>=rooms[room].capacity)return false;s.people.push({...v,room});if(v.kind==='human'&&v.job==='医生')s.medicine+=2;if(v.kind==='human'&&v.job==='维修工')s.materials+=2;s.log.push(v.name+' 入住 '+rooms[room].name)}else s.log.push('拒绝了 '+v.name);s.visitor=null;s.phase='night';return true}
export function move(s,id,room){const p=s.people.find(p=>p.id===id);if(!p||!rooms[room]||s.people.filter(x=>x.room===room).length>=rooms[room].capacity)return false;p.room=room;return true}
export function cure(s,id){const p=s.people.find(p=>p.id===id);if(!p||s.medicine<1||p.room!==1&&p.room!==2)return false;s.medicine--;p.pollution=Math.max(0,p.pollution-30);s.log.push(p.name+' 接受净化治疗。');return true}
export function expel(s,id){s.people=s.people.filter(p=>p.id!==id);s.log.push('一名居民被驱逐。')}
export function cleanRoom(s,room){if(!rooms[room]||s.medicine<1||s.pollution[room]===0)return false;s.medicine--;s.pollution[room]=Math.max(0,s.pollution[room]-35);return true}
export function repair(s){if(s.materials<2||s.integrity>=100)return false;s.materials-=2;s.integrity=Math.min(100,s.integrity+20);return true}
export function endDay(s){if(s.phase!=='night')return;for(const p of s.people){if(p.kind==='ghost')s.pollution[p.room]+=18;if(p.kind==='hostile'&&p.room!==1){s.materials=Math.max(0,s.materials-2);s.integrity-=8;s.log.push('发现设施被破坏。')}if(p.pollution>=60)s.pollution[p.room]+=8}
// Snapshot prevents same-night cascading across multiple rooms. Isolation blocks both directions.
const snapshot=s.pollution.map(x=>Math.min(100,x));
const links=[[0,2],[2,3]];
s.pollution=snapshot.map((value,i)=>Math.min(100,Math.max(0,value-2)+links.reduce((sum,[a,b])=>sum+(a===i?Math.floor(snapshot[b]/10):b===i?Math.floor(snapshot[a]/10):0),0)));for(const p of s.people){p.pollution=Math.min(100,p.pollution+Math.floor(s.pollution[p.room]/5));if(p.pollution===100&&p.room!==1){s.integrity-=12;s.log.push(p.name+' 发生异变！')}if(p.job==='厨师'&&p.kind==='human'&&p.room===3&&p.pollution<80)s.food+=3;if(p.job==='维修工'&&p.kind==='human'&&p.room!==1&&p.pollution<80)s.materials++}
s.food+=2;s.food-=1+s.people.length;s.power=Math.min(8,s.power+1);if(s.food<0||s.integrity<=0){s.phase='lost';return}if(s.day===15){s.phase='won';return}s.day++;s.phase='day';s.log.push('第'+s.day+'天：黎明。')}
