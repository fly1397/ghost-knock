// Bounded queue; individual failures never block the remaining assets.
export async function preloadModels(assets,urls,{concurrency=3,onProgress=()=>{}}={}){
 if(!Number.isInteger(concurrency)||concurrency<1)throw Error('invalid concurrency');
 const queue=[...new Set(urls)],results=new Array(queue.length);let cursor=0,completed=0;
 const report=()=>onProgress({completed,total:queue.length,failed:results.filter(x=>x?.status==='failed').length});
 report();
 async function worker(){while(cursor<queue.length){const i=cursor++,url=queue[i];try{await assets.model(url);results[i]={url,status:'ready'};}catch(e){results[i]={url,status:'failed',error:String(e)};}completed++;report();}}
 await Promise.all(Array.from({length:Math.min(concurrency,queue.length)},worker));return results;
}
