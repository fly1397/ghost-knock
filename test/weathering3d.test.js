import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionTier,weatherPixels} from '../src/weathering3d.js';
import {surfacePixels,createSurfaceLibrary} from '../src/materials3d.js';
test('repair and cleansing reverse condition tiers',()=>{assert.deepEqual(conditionTier(20,90),{wear:3,taint:3});assert.deepEqual(conditionTier(100,0),{wear:0,taint:0});assert.deepEqual(conditionTier(50,20),{wear:1,taint:1});});
test('weathering is deterministic and does not mutate base maps',()=>{const a=surfacePixels('steel',32),b=weatherPixels(a,'steel',32,3,2);assert.notDeepEqual(a.color,b.color);assert.deepEqual(b,weatherPixels(a,'steel',32,3,2));assert.deepEqual(a,surfacePixels('steel',32));assert.deepEqual(a,weatherPixels(a,'steel',32));});
test('condition variants reuse cached materials and low quality reflects damage',()=>{const lib=createSurfaceLibrary(),a=lib.material(0x555e60,'steel','low'),b=lib.material(0x555e60,'steel','low',3,2);assert.notEqual(a.color.getHex(),b.color.getHex());assert.equal(b,lib.material(0x555e60,'steel','low',3,2));lib.dispose();});
