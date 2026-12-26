import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {initial,generateVisitor,roomList} from '../src/game.js';
import {normalize} from '../src/pollution.js';
import {social} from '../src/social.js';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];
try{for(const mobile of [false,true])for(const [rooms,residents] of [[4,4],[4,10],[8,20],[12,30],[12,40]]){
const s=initial();s.runId='benchmark';s.extensions=['dorm','farm','generator','workshop','storage','lounge','lab','guard'].slice(0,rooms-4).map(type=>({type,level:3}));s.levels={0:3,1:3,2:3,3:3};s.pollution=Array(rooms).fill(0);const slots=roomList(s).flatMap((r,i)=>Array(r.capacity).fill(i));assert.ok(slots.length>=residents);s.people=Array.from({length:residents},(_,i)=>social(normalize({...generateVisitor(i+1,()=>.1),room:slots[i],health:100,morale:75,energy:80})));s.nextId=residents+1;
const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(state=>localStorage.setItem('ghost-knock-v1',JSON.stringify(state)),s);
await page.goto('http://127.0.0.1:4173');await page.waitForFunction(()=>document.querySelector('.asset-loading')?.hidden===true,{},{timeout:60000});await page.waitForFunction(({rooms,residents})=>{const p=JSON.parse(document.querySelector('canvas')?.dataset.performance||'null');return p?.rooms===rooms&&p.residents===residents;},{rooms,residents},{timeout:60000});
await page.waitForTimeout(3000);const samples=[];for(let i=0;i<3;i++){await page.waitForTimeout(1200);samples.push(await page.evaluate(()=>JSON.parse(document.querySelector('canvas').dataset.performance)));}assert.deepEqual(errors,[]);assert.ok(samples.every(p=>Number.isFinite(p.fps)&&p.fps>0));const result={mobile,rooms,residents,samples};results.push(result);console.log(JSON.stringify(result));await page.close();
}}finally{await browser.close();await writeFile('scene-benchmark.json',JSON.stringify(results,null,2));}
