import {localPowered,emergencyLight} from './infrastructure.js';
import {roomLightFactor} from './utilities3d.js';
export const lightingProfiles={bedroom:[0xffc88a,10,5],isolation:[0x91b8cf,7,4],medical:[0xd9ecff,13,5],kitchen:[0xffd3a0,12,5],dorm:[0xffc88a,9,5],farm:[0xc6e8c1,13,5],generator:[0xe5b174,9,4],workshop:[0xffdfb0,12,5],storage:[0xc5c1ad,7,4],lounge:[0xffb978,10,5],lab:[0xb5d9ef,13,5],guard:[0xc8d5df,10,5]};
const base=['bedroom','isolation','medical','kitchen'];
export function roomLighting(s,room,i,t=0){const [color,intensity,distance]=lightingProfiles[room?.type??base[i]]??lightingProfiles.bedroom;const powered=localPowered(s,i),emergency=emergencyLight(s,i),factor=roomLightFactor(s,i);const unstable=powered&&(s.integrity<50||(s.pollution[i]??0)>30)&&!s.protection?.[i]?.light;const flicker=unstable? .82+.18*Math.sin(t*17+i)*Math.sin(t*7):1;return {color:emergency?0xff4433:powered?color:0x8493a5,intensity:intensity*factor*flicker,distance,mode:emergency?'emergency':powered?'normal':'dark'};}
export function ambientLighting(s){return s.phase==='door'?{hemisphere:.25,key:.35,fog:.055}:s.phase==='night'?{hemisphere:.38,key:.45,fog:.04}:{hemisphere:.8,key:.85,fog:.025};}
export function shadowBudget(quality){return quality==='high'?2:quality==='medium'?1:0;}
export function shadowRooms(candidates,quality){return candidates.filter(x=>x.visible&&x.intensity>1).sort((a,b)=>a.distance-b.distance||a.room-b.room).slice(0,shadowBudget(quality)).map(x=>x.room);}

export function blackoutPulse(s,i,t){if(s.protection?.[i]?.light||!localPowered(s,i))return 1;const severity=Math.max(100-s.integrity,s.pollution[i]??0);if(severity<65)return 1;const cycle=((t+i*1.73)%11+11)%11;return cycle>9.8&&cycle<10.25?.12:1;}
export function fixtureState(s,room,i,t){const spec=roomLighting(s,room,i,t),pulse=blackoutPulse(s,i,t);return {...spec,intensity:spec.intensity*pulse,glow:spec.mode==='dark'?0:Math.min(1.5,spec.intensity*pulse/8)};}
export function hazeDensity(s,i){return Math.min(.24,.025+(s.pollution[i]??0)*.0018);}
export function dustPosition(i,j,t){return [Math.sin(j*2.39+i+t*.13)*1.8, .3+((j*.618+t*.08)%1)*1.8,Math.cos(j*1.73+i+t*.11)*1.4];}

export function smoothLight(current,target,dt,speed=7){return current+(target-current)*(1-Math.exp(-speed*Math.max(0,dt)));}
export function shadowScheduler(interval=.5){let last=-Infinity,key='',rooms=[];return {select(candidates,quality,t){const nextKey=quality+':'+candidates.filter(x=>x.visible&&x.intensity>1).map(x=>x.room).join(',');if(nextKey!==key||t-last>=interval){rooms=shadowRooms(candidates,quality);key=nextKey;last=t;}return rooms;},reset(){last=-Infinity;key='';rooms=[];}};}
