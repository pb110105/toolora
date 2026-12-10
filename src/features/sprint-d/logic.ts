import {dimensions} from '../sprint-b/logic';
export const CPS_DURATIONS=[5,10,15] as const;
export type CpsState={phase:'idle'|'running'|'done';started:number;count:number;duration:number};
export function newCps(seconds:number):CpsState{
 if(!CPS_DURATIONS.some(s=>s===seconds))throw Error('range');
 return {phase:'idle',started:0,count:0,duration:seconds*1000};
}
export function updateCps(s:CpsState,now:number):CpsState{
 return s.phase==='running'&&now>=s.started+s.duration?{...s,phase:'done'}:s;
}
export function clickCps(s:CpsState,now:number):CpsState{
 if(!Number.isFinite(now))throw Error('range');
 if(s.phase==='idle')return {...s,phase:'running',started:now,count:1};
 const current=updateCps(s,now);
 return current.phase==='running'&&now>=s.started?{...current,count:current.count+1}:current;
}
export function cpsResult(s:CpsState){return s.count/(s.duration/1000)}
export function reactionDelay(random:number){if(!Number.isFinite(random)||random<0||random>=1)throw Error('range');return 1500+Math.floor(random*3000)}
export function reactionResult(start:number,end:number){if(!Number.isFinite(start)||!Number.isFinite(end)||end<start)throw Error('range');return end-start}
export function stats(samples:number[]){if(!samples.length)return null;const sorted=[...samples].sort((a,b)=>a-b),i=Math.floor(sorted.length/2);return {best:sorted[0],mean:sorted.reduce((a,b)=>a+b,0)/sorted.length,median:sorted.length%2?sorted[i]:(sorted[i-1]+sorted[i])/2}}
export type SpriteSize={name:string;width:number;height:number};
export type SpriteFrame=SpriteSize&{index:number;x:number;y:number};
export function packGrid(sprites:SpriteSize[],columns:number,padding:number){
 if(!sprites.length||sprites.length>50||!Number.isInteger(columns)||columns<1||columns>20||!Number.isInteger(padding)||padding<0||padding>32)throw Error('range');
 let pixels=0;for(const s of sprites){dimensions(s.width,s.height);pixels+=s.width*s.height;if(pixels>20_000_000)throw Error('range')}
 const cols=Math.min(columns,sprites.length),rows=Math.ceil(sprites.length/cols),cellWidth=Math.max(...sprites.map(s=>s.width)),cellHeight=Math.max(...sprites.map(s=>s.height));
 const width=cols*cellWidth+(cols+1)*padding,height=rows*cellHeight+(rows+1)*padding;dimensions(width,height);
 const frames:SpriteFrame[]=sprites.map((s,i)=>({...s,index:i,x:padding+(i%cols)*(cellWidth+padding),y:padding+Math.floor(i/cols)*(cellHeight+padding)}));
 return {image:'toolora-sprites.png',width,height,columns:cols,rows,padding,cellWidth,cellHeight,frames};
}
