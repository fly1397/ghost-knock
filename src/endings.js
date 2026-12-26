import {worldView} from './world.js';
import {roomList} from './buildings.js';
import {hasTech} from './research.js';
const mean=(xs)=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length):0;
export const endings={
 loop:['无限轮回','你保留了记忆，却再次听见第一天的敲门声。'],
 echo:['你才是鬼','回声档案中的观察者，原来一直是你。'],
 collapse:['无人生还','庇护所无法继续维持，最后的灯熄灭了。'],
 betrayal:['人性崩塌','最后一道防线并非墙壁，而是早已瓦解的信任。'],
 falseProsperity:['虚假繁荣','黎明到来，屋内却有太多不属于人类的身影。'],
 truth:['真相揭露','你将相互矛盾的记录整理成证据，回声计划的秘密终于有了轮廓。'],
 coexist:['人鬼共生','你证明了异类与人类并非注定互相毁灭。'],
 evacuation:['希望撤离','晨曦的撤离信号终于得到回应，你带着幸存者踏上新的旅程。'],
 sanctuary:['最后净土','你守住了一处低污染、安全的家园。'],
 humanity:['人类之光','你保护了众多幸存者，并让他们仍然相信彼此。'],
 solitude:['永恒孤独','你活到了黎明，却再也听不到同伴的声音。'],
 dawn:['黎明降临','十五个夜晚终于过去，生存仍将继续。']
};
export function metrics(s){const living=s.people.filter(p=>(p.health??100)>0),humans=living.filter(p=>p.kind==='human'),guardians=living.filter(p=>p.profile?.subtype==='guardian'),threats=living.filter(p=>p.kind!=='human'&&p.profile?.subtype!=='guardian');return {day:s.day,food:s.food,integrity:s.integrity,rooms:roomList(s).length,humans:humans.length,guardians:guardians.length,threats:threats.length,living:living.length,trust:mean(humans.map(p=>p.trust??60)),pollution:mean(s.pollution),peakPollution:Math.max(0,...s.pollution,...living.map(p=>p.pollution??0)),fragments:(s.worldFragments??[]).length,verified:Object.values(s.codex??{}).filter(e=>e.verified).length,admitted:s.runStats?.admitted??0,rejected:s.runStats?.rejected??0,expelled:s.runStats?.expelled??0};}
export function record(s,key){const stats=s.runStats??={};stats[key]=(stats[key]??0)+1;}
export function finaleOptions(s){const w=worldView(s);return {truth:w.truthReady,evacuation:w.evacuation,loop:!!s.loopUnlocked&&w.truthReady,echo:!!s.echoUnlocked&&w.truthReady};}
export function chooseFinale(s,key){if(s.day<12||!['day','night'].includes(s.phase)||!['stay','truth','evacuation','loop','echo'].includes(key))return false;if(key!=='stay'&&!finaleOptions(s)[key])return false;s.finalChoice=key;return true;}
export function resolveEnding(s){if(!['won','lost'].includes(s.phase))return null;const m=metrics(s);let key='dawn';if(s.phase==='lost')key='collapse';else if(m.threats>=2&&m.threats>=m.humans)key='falseProsperity';else if(m.humans>=2&&m.trust<25)key='betrayal';else if(['loop','echo'].includes(s.finalChoice)&&finaleOptions(s)[s.finalChoice])key=s.finalChoice;else if(s.finalChoice==='truth'&&finaleOptions(s).truth)key='truth';else if(s.finalChoice==='evacuation'&&finaleOptions(s).evacuation&&m.humans>=1&&m.integrity>=40&&m.peakPollution<80)key='evacuation';else if(hasTech(s,'coexist')&&m.guardians>=1&&m.humans>=1&&m.threats===0&&m.peakPollution<60)key='coexist';else if(m.living===0&&(s.expeditions??[]).length===0)key='solitude';else if(m.humans>=3&&m.integrity>=85&&m.peakPollution<20&&m.threats===0)key='sanctuary';else if(m.humans>=4&&m.trust>=70&&m.threats===0)key='humanity';return {key,title:endings[key][0],text:endings[key][1],metrics:m,cause:s.phase==='lost'?(s.integrity<=0?'设施失守':'食物耗尽'):null};}
export function finalize(s){if(!s.ending){const e=resolveEnding(s);if(e)s.ending=e;}return s.ending??null;}
