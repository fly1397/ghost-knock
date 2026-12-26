import {embedHumanTextures} from './embed-human-textures.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {createHumanRig} from '../src/human-rig.js';
globalThis.FileReader??=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(v=>{this.result=v;this.onloadend?.();});}readAsDataURL(blob){blob.arrayBuffer().then(v=>{this.result='data:'+blob.type+';base64,'+Buffer.from(v).toString('base64');this.onloadend?.();});}};
for(let variant=0;variant<4;variant++){const rig=createHumanRig({variant});try{const binary=embedHumanTextures(await new GLTFExporter().parseAsync(rig.scene,{binary:true,animations:rig.animations}));await mkdir('public/models',{recursive:true});await writeFile('public/models/survivor-rig-'+variant+'.glb',Buffer.from(binary));if(variant===0)await writeFile('public/models/survivor-rig.glb',Buffer.from(binary));console.log('GLB bytes',binary.byteLength);}finally{rig.dispose();}
}

const atlasSize=Number(process.env.HUMAN_ATLAS_SIZE??512);for(let variant=0;variant<4;variant++){const atlasRig=createHumanRig({atlas:true,atlasSize,variant});try{const binary=embedHumanTextures(await new GLTFExporter().parseAsync(atlasRig.scene,{binary:true,animations:atlasRig.animations}),atlasSize,true);await writeFile('public/models/survivor-atlas-'+variant+'.glb',binary);if(variant===0)await writeFile('public/models/survivor-atlas-preview.glb',binary);}finally{atlasRig.dispose();}
}
