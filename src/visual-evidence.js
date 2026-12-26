import {behaviorEvidence} from './visitor-performance.js';
// Visual cues share the existing evidence outcome, never directly disclose identity.
export function visualEvidence(v,method){if(!v)return {uneasy:false,uv:false};return {uneasy:behaviorEvidence(v).startsWith('等待时动作间隔不自然'),uv:method==='uv'&&v.profile?.uv==='皮肤或影子出现异常反应'};}
export function visualPose(v,t,method){const e=visualEvidence(v,method);return {gaze:e.uneasy?Math.sin(t*.7)*.18:Math.sin(t*.7)*.045,uvIntensity:e.uv?.55+.15*Math.sin(t*7):0};}
