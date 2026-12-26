import test from 'node:test';
import assert from 'node:assert/strict';
import {roomPosition,circulation,routeRooms,connectorParts,floorOf,floorVisible,routePoints} from '../src/layout3d.js';
test('all expansion sizes have connected circulation and valid endpoints',()=>{for(let n=4;n<=12;n++){for(let i=0;i<n;i++)for(let j=0;j<n;j++){const path=routeRooms(n,i,j);assert.equal(path[0],i);assert.equal(path.at(-1),j);for(let k=1;k<path.length;k++)assert.ok(circulation(n).some(e=>e.includes(path[k-1])&&e.includes(path[k])));}assert.equal(connectorParts(n).filter(p=>p.role==='floor').length,circulation(n).filter(([a,b])=>floorOf(a)===floorOf(b)).length);}});
test('room positions remain stable and corridors bridge floor edges',()=>{assert.deepEqual(roomPosition(0),{x:-3,z:-3,y:0});assert.equal(roomPosition(2).z-roomPosition(0).z,6);assert.equal(roomPosition(1).x-roomPosition(0).x,6);assert.deepEqual(routeRooms(4,0,4),[]);assert.ok(connectorParts(4).some(p=>p.role==='sealed'));});

test('vertical expansion keeps existing rooms stable and connects all three levels',()=>{assert.equal(roomPosition(4).y,-3.6);assert.equal(roomPosition(8).y,-7.2);assert.equal(connectorParts(12).filter(p=>p.role==='stair').length,36);assert.ok(routePoints(12,0,8).some(p=>p.y===-3.6));assert.equal(floorVisible(8,2),true);assert.equal(floorVisible(8,0),false);assert.equal(floorVisible(8,-1),true);});
