import {routePoints,roomPosition,advancePoint} from './layout3d.js';
export function physicalFloor(y){return Math.max(0,Math.round(-y/3.6));}
export function residentRoute(count,from,to,home,remaining=[]){const route=routePoints(count,from,to);if(!route.length)return [];return [...remaining,...route,home];}
export function retargetRoute(count,arrived,previous,target,home,remaining=[]){if(remaining.length&&previous>=0&&previous<count){return residentRoute(count,previous,target,home,remaining);}return residentRoute(count,arrived>=0&&arrived<count?arrived:target,target,home);}
export function movementStep(position,target,dt,speed,doorOpen=true){if(!doorOpen)return {...position,arrived:false,speed:0};const next=advancePoint(position,target,Math.max(0,dt)*Math.max(0,speed));return {...next,speed:dt>0?Math.hypot(next.x-position.x,next.y-position.y,next.z-position.z)/dt:0};}
