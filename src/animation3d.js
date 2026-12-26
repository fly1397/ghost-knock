import * as T from 'three';
export function animationState(activity,moving=false){if(activity==='无法行动')return 'down';if(moving)return 'walk';if(['休息','休养'].includes(activity))return 'rest';if(['隔离观察','拒绝工作','求助'].includes(activity))return 'idle';return activity?'work':'idle';}
export function createAnimator(root,clips,aliases={}){
 const mixer=new T.AnimationMixer(root),actions=new Map(clips.map(c=>[c.name,mixer.clipAction(c)]));let current=null,disposed=false;
 return {play(state,fade=.2){if(disposed)return false;const next=actions.get(aliases[state]??state)??actions.get(aliases.idle??'idle');if(!next)return false;if(next===current)return true;next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();if(current){current.fadeOut(fade);next.fadeIn(fade);}current=next;return true;},getPhase(){return current?current.time/current.getClip().duration:0;},setPhase(phase){if(current&&Number.isFinite(phase)){current.time=((phase%1+1)%1)*current.getClip().duration;mixer.update(0);}},setRate(rate=1){if(current)current.setEffectiveTimeScale(Math.max(0,Math.min(3,rate)));},update(dt){if(!disposed)mixer.update(Math.max(0,Math.min(.25,dt)));},dispose(){if(disposed)return;disposed=true;mixer.stopAllAction();mixer.uncacheRoot(root);actions.clear();current=null;}};
}

export function characterState(p,activity,moving=false){if(activity==='无法行动'||(p?.health??100)<=0)return 'down';if(moving)return (p?.health??100)<45?'limp':'walk';if((p?.fear??0)>=65)return 'fear';if((p?.energy??100)<35||(p?.health??100)<45)return 'fatigue';return animationState(activity,false);}
