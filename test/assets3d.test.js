import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAssets,sceneKey} from '../src/assets3d.js';
test('primitive resources shared and disposed once',()=>{const a=createAssets();const g=a.box(1,2,3);assert.equal(g,a.box(1,2,3));assert.notEqual(g,a.box(2,2,3));assert.equal(a.material(0),a.material(0));let n=0;g.addEventListener('dispose',()=>n++);a.dispose();a.dispose();assert.equal(n,1);assert.throws(()=>a.box(1,2,3));});
test('concurrent GLTF requests share load but not transforms',async()=>{let n=0;const a=createAssets({loadAsync:async()=>{n++;return {scene:new T.Group(),animations:[]}}});const [x,y]=await Promise.all([a.model('test.glb'),a.model('test.glb')]);assert.equal(n,1);assert.notEqual(x.scene,y.scene);x.scene.position.x=5;assert.equal(y.scene.position.x,0);a.dispose();});
test('failed model load can retry',async()=>{let n=0;const a=createAssets({loadAsync:async()=>{if(!n++)throw Error('offline');return {scene:new T.Group(),animations:[]}}});await assert.rejects(a.model('test.glb'));await a.model('test.glb');assert.equal(n,2);a.dispose();});
test('scene key ignores UI-only changes and detects room movement',()=>{const s={phase:'day',pollution:[0,0],people:[{id:1,room:0}],food:5};const rooms=[{level:1},{level:1}];const k=sceneKey(s,rooms);s.food++;assert.equal(sceneKey(s,rooms),k);s.people[0].room=1;assert.notEqual(sceneKey(s,rooms),k);s.phase='door';s.visitor={id:2};const d=sceneKey(s,rooms);s.visitor.patience=3;assert.equal(sceneKey(s,rooms),d);});
