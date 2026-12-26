import test from 'node:test';
import assert from 'node:assert/strict';
import {entranceParts,doorParts,observationView,observationMode} from '../src/entrance3d.js';
test('entrance and reinforced door have valid dimensions and inspection fixtures',()=>{const e=entranceParts(),d=doorParts();for(const p of [...e,...d])assert.ok([p.w,p.h,p.d].every(v=>Number.isFinite(v)&&v>0));for(const role of ['intercom','scanner','lamp'])assert.ok(e.some(p=>p.role===role));for(const role of ['peephole','lens','lock','handle'])assert.ok(d.some(p=>p.role===role));});
test('peephole camera is outside the closed leaf and resets outside door phase',()=>{const a=observationView('inside'),b=observationView('peephole');assert.ok(a.position[2]>-.8+.18);assert.ok(b.position[2]<-.8-.09);assert.ok(b.fov>a.fov);assert.equal(observationMode('day','peephole'),'inside');assert.equal(observationMode('door','peephole'),'peephole');});
