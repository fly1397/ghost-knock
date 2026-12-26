// Local coordinates, shared geometry/material factory supplied by renderer.
export const roomTypes=['bedroom','isolation','medical','kitchen','dorm','farm','generator','workshop','storage','lounge','lab','guard'];
export function roomType(room,index){return room.type??roomTypes[index]??'bedroom';}
export function roomParts(room,index,polluted=false){
 const parts=[],type=roomType(room,index),level=room.level??1;
 const add=(x,y,z,w,h,d,color,role='detail')=>parts.push({x,y,z,w,h,d,color,role});
 const steel=0x555e60, dark=0x293236, concrete=0x777975, wood=0x655747, amber=0xc29a54;
 add(0,-.16,0,4.8,.32,3.8,polluted?0x57394e:0x465057,'floor');
 for(const x of [-1.55,1.55])add(x,1.15,-1.84,1.7,2.3,.24,concrete);add(0,2.17,-1.84,1.4,.26,.24,concrete);for(const z of [-1.3,1.3])add(-2.3,.75,z,.2,1.5,1.2,concrete);
 for(const x of [-2.15,2.15])add(x,1.15,-1.65,.24,2.3,.28,steel);
 add(0,2.18,-1.65,4.6,.22,.28,dark);add(0,.13,-1.63,4.5,.22,.12,dark);
 for(let i=0;i<5;i++)add(-1.8+i*.9,.012,0,.025,.018,3.5,0x343d40);
 add(0,1.93,-1.47,4.2,.09,.12,steel);add(1.85,1.1,-1.47,.09,1.65,.12,steel);
 add(0,2.02,-1.42,.85,.13,.2,0xd8c7a1);
 for(let i=0;i<level;i++)add(-.32+i*.32,1.62,-1.69,.18,.12,.06,amber);
 const table=(x,z,w=1.5)=>{add(x,.92,z,w,.12,.65,steel);for(const dx of [-w/2+.1,w/2-.1])for(const dz of [-.24,.24])add(x+dx,.45,z+dz,.09,.9,.09,dark);};
 const shelf=(x,z)=>{for(const dx of [-.55,.55])add(x+dx,.85,z,.08,1.7,.5,steel);for(const y of [.25,.8,1.35])add(x,y,z,1.2,.08,.55,steel);};
 const bed=(x,z,medical=false)=>{add(x,.24,z,.9,.32,1.65,steel);add(x,.47,z,.86,.18,1.6,medical?0xb1c6bc:0x817966);add(x,.61,z-.52,.7,.13,.35,0xd1c9b6);add(x,.65,z-.82,.94,.7,.08,steel);};
 const crate=(x,y,z)=>{add(x,y,z,.42,.36,.42,wood);add(x,y,z+.22,.36,.08,.025,steel);};
 switch(type){
 case 'bedroom':case 'dorm':bed(-1.25,-.45);bed(1.15,-.45);if(level>1)bed(0,-.45);shelf(1.55,-1.38);if(type==='dorm'){add(-1.25,1.18,-.45,.9,.18,1.65,steel);add(-1.25,1.34,-.45,.86,.16,1.6,0x817966);for(const x of [-1.65,-.85])add(x,.8,.32,.07,1.6,.07,steel);}break;
 case 'isolation':bed(.8,-.55);for(let i=0;i<9;i++)add(-2+i*.5,1,1.48,.06,2,.06,steel);add(0,1.95,1.48,4.2,.12,.1,steel);break;
 case 'medical':bed(-.95,-.45,true);table(1.25,-.95,1.2);add(1.25,1.2,-.95,.38,.38,.18,dark);add(1.25,1.2,-.84,.29,.24,.025,0x70aa95);break;
 case 'kitchen':table(0,-1.1,3.3);for(let i=0;i<4;i++)add(-1.1+i*.45,1.02,-1.1,.32,.07,.32,dark);add(1.5,1.35,-1.15,.65,.8,.6,steel);break;
 case 'farm':for(let i=0;i<3;i++){add(-1.3+i*1.3,.3,-.5,.85,.6,1.55,wood);for(let j=0;j<4;j++)add(-1.3+i*1.3,.75,-1+j*.34,.24,.45,.24,0x507a43);}break;
 case 'generator':add(0,.65,-.7,2.5,1.3,1.1,0x6b785a);for(let i=0;i<7;i++)add(-1+i*.3,.8,-.12,.12,.7,.04,dark);add(.85,1.4,-.7,.5,.2,.5,amber);break;
 case 'workshop':table(0,-1.1,3.2);for(let i=0;i<5;i++)add(-1+i*.45,1.15,-1.35,.15,.35,.09,steel);shelf(1.5,.2);break;
 case 'storage':for(const x of [-1.3,1.3]){shelf(x,-.85);for(const y of [.47,1.02,1.57])for(const dx of [-.3,.3])crate(x+dx,y,-.85);}break;
 case 'lounge':add(0,.4,-1.1,2.8,.55,.85,0x666e59);add(0,.85,-1.47,2.8,.65,.18,0x666e59);table(0,.1,1.2);break;
 case 'lab':table(0,-1.1,3.2);for(const x of [-.9,.9]){add(x,1.25,-1.1,.65,.48,.2,dark);add(x,1.25,-.98,.55,.35,.025,0x609a91);}break;
 case 'guard':table(0,-1.1,2.5);for(let i=0;i<3;i++){add(-.7+i*.7,1.25,-1.1,.6,.45,.2,dark);add(-.7+i*.7,1.25,-.98,.5,.35,.025,0x657f83);}break;
 }
 return parts;
}
