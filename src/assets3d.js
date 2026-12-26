import {conditionTier} from './weathering3d.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
export function createAssets(loader=new GLTFLoader(),{renderer,transcoderPath}={}){
 const ktx=renderer&&transcoderPath?new KTX2Loader().setTranscoderPath(transcoderPath).detectSupport(renderer):null;if(ktx)loader.setKTX2Loader(ktx);
 const geometries=new Map(),materials=new Map(),models=new Map();let disposed=false;
 function cached(map,key,make){if(disposed)throw Error('asset cache disposed');if(!map.has(key))map.set(key,make());return map.get(key);}
 function releaseModel(gltf){const resources=new Set();gltf.scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(const m of [].concat(o.material??[])){resources.add(m);for(const v of Object.values(m))if(v?.isTexture)resources.add(v);}});for(const x of resources)x.dispose();}
 return {
 box:(w,h,d)=>cached(geometries,JSON.stringify([w,h,d]),()=>new T.BoxGeometry(w,h,d)),
 cylinder:(r,h,n=12)=>cached(geometries,'cylinder:'+JSON.stringify([r,h,n]),()=>new T.CylinderGeometry(r,r,h,n)),
 sphere:(r,w,h)=>cached(geometries,'sphere:'+JSON.stringify([r,w,h]),()=>new T.SphereGeometry(r,w,h)),
 material:(color)=>cached(materials,color,()=>new T.MeshStandardMaterial({color,roughness:.85})),
 async model(url){if(disposed)throw Error('asset cache disposed');if(!models.has(url)){const pending=loader.loadAsync(url).then(g=>{if(disposed){releaseModel(g);throw Error('asset cache disposed');}return g;}).catch(e=>{models.delete(url);throw e;});models.set(url,pending);}const g=await models.get(url);if(disposed)throw Error('asset cache disposed');return {scene:clone(g.scene),animations:g.animations};},
 dispose(){if(disposed)return;disposed=true;ktx?.dispose();for(const x of [...geometries.values(),...materials.values()])x.dispose();for(const p of models.values())p.then(releaseModel,()=>{});geometries.clear();materials.clear();models.clear();}
 };
}
export function sceneKey(s,rooms){return JSON.stringify(s.phase==='door'?['door',s.visitor?.id]:['shelter',rooms.map(r=>[r.type,r.level]),s.pollution.map(p=>[p>30,conditionTier(s.integrity,p)]),s.people.map(p=>[p.id,p.room])]);}
