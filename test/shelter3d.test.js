import test from 'node:test';
import assert from 'node:assert/strict';
import {roomParts,roomTypes} from '../src/shelter3d.js';
test('all twelve room kits have deterministic positive geometry and one selectable floor',()=>{const signatures=new Set();roomTypes.forEach((type,i)=>{const r={type,level:1};const p=roomParts(r,i);assert.deepEqual(p,roomParts(r,i));assert.equal(p.filter(x=>x.role==='floor').length,1);assert.ok(p.every(x=>[x.x,x.y,x.z,x.w,x.h,x.d].every(Number.isFinite)&&x.w>0&&x.h>0&&x.d>0));signatures.add(JSON.stringify(p));});assert.equal(signatures.size,12);});
test('pollution changes floor and upgrade adds visual details',()=>{const r={level:1};assert.notEqual(roomParts(r,0,true)[0].color,roomParts(r,0)[0].color);assert.ok(roomParts({level:2},0).length>roomParts(r,0).length);});
