import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
const html=await readFile('dist/index.html','utf8');
const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
assert.ok(refs.some(p=>p.startsWith('/ghost-knock/assets/')&&p.endsWith('.js')));
for(const p of refs.filter(p=>p.startsWith('/'))){assert.ok(p.startsWith('/ghost-knock/'),p);await access('dist/'+p.slice('/ghost-knock/'.length));}
assert.ok(!html.includes('/src/main.js'));
for(let i=0;i<4;i++)await access('dist/models/survivor-atlas-'+i+'.glb');
console.log('Pages build entry and four character atlases verified');
