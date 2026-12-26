import {batch,simulate} from '../src/simulation.js';
const [n='100',seed='0',policy,difficulty]=process.argv.slice(2);
console.log(JSON.stringify(policy?simulate(Number(seed),policy,difficulty):batch(Number(n),Number(seed)),null,2));
