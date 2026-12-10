import {loadBitmap,MAX_IMAGE,imageHeader} from '../sprint-b/media';
import {packGrid,SpriteSize} from './logic';
export const SPRITE_LIMIT=30*1024*1024;
export async function packSprites(files:File[],columns:number,padding:number){
 if(!files.length||files.length>50||files.some(f=>!f.size||f.size>MAX_IMAGE)||files.reduce((n,f)=>n+f.size,0)>SPRITE_LIMIT)throw Error('range');
 // Read header dimensions first to bound the aggregate before decoding.
 const declared:SpriteSize[]=[];
 for(const file of files){const h=imageHeader(new Uint8Array(await file.arrayBuffer()));declared.push({name:file.name,width:h.width,height:h.height})}
 packGrid(declared,columns,padding);
 const bitmaps:ImageBitmap[]=[];let canvas:HTMLCanvasElement|undefined;
 try{
  const sprites:SpriteSize[]=[];let pixels=0;
  for(const file of files){const {bitmap}=await loadBitmap(file);bitmaps.push(bitmap);pixels+=bitmap.width*bitmap.height;if(pixels>20_000_000)throw Error('range');sprites.push({name:file.name,width:bitmap.width,height:bitmap.height})}
  const metadata=packGrid(sprites,columns,padding);canvas=document.createElement('canvas');canvas.width=metadata.width;canvas.height=metadata.height;
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('format');
  metadata.frames.forEach((f,i)=>ctx.drawImage(bitmaps[i],f.x,f.y));
  const png=await new Promise<Blob>((resolve,reject)=>canvas!.toBlob(b=>b?resolve(b):reject(Error('format')),'image/png'));
  if(png.type!=='image/png'||png.size>100*1024*1024)throw Error('range');
  return {png,metadata};
 }finally{bitmaps.forEach(b=>b.close());if(canvas)canvas.width=canvas.height=1}
}
