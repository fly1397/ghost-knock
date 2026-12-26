import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createAssets} from '../src/assets3d.js';
import {createAnimator} from '../src/animation3d.js';
if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent extends Event{constructor(type,init={}){super(type);Object.assign(this,init);}};
test('shipped survivor parses and animates independently',async()=>{const raw=await readFile(new URL('../public/models/survivor.gltf',import.meta.url),'utf8');const loader=new GLTFLoader();const assets=createAssets({loadAsync:()=>loader.parseAsync(raw,'')});const a=await assets.model('survivor'),b=await assets.model('survivor');assert.deepEqual(a.animations.map(c=>c.name),['idle','walk','work','rest','down']);const arm=a.scene.getObjectByName('arm-1'),other=b.scene.getObjectByName('arm-1');assert.ok(arm&&other);const before=other.quaternion.clone();const mixer=createAnimator(a.scene,a.animations);assert.ok(mixer.play('walk'));mixer.update(.1);assert.ok(!arm.quaternion.equals(before));assert.ok(other.quaternion.equals(before));mixer.dispose();assets.dispose();});
