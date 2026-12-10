import {dimensions,cropBounds,integer,bounded} from './logic';
export type ImageInfo={width:number;height:number;mime:string};
export const MAX_IMAGE=15*1024*1024;
export function imageHeader(b:Uint8Array):ImageInfo{
 const ascii=(i:number,n:number)=>String.fromCharCode(...b.subarray(i,i+n));
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength);
 let w=0,h=0,mime='';
 if(b.length>=24&&b[0]===137&&ascii(1,3)==='PNG'&&b[4]===13&&b[5]===10&&b[6]===26&&b[7]===10&&ascii(12,4)==='IHDR'){w=d.getUint32(16);h=d.getUint32(20);mime='image/png'}
 else if(b.length>=12&&b[0]===255&&b[1]===216){mime='image/jpeg';let i=2;while(i+3<b.length){if(b[i++]!==255)break;while(b[i]===255)i++;const marker=b[i++];if(marker===0xda||marker===0xd9)break;if(marker===0x01||marker>=0xd0&&marker<=0xd7)continue;const len=d.getUint16(i);if(len<2||i+len>b.length)break;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&len>=7){h=d.getUint16(i+3);w=d.getUint16(i+5);break}i+=len}}
 else if(b.length>=30&&ascii(0,4)==='RIFF'&&ascii(8,4)==='WEBP'){
  mime='image/webp';const type=ascii(12,4);
  if(type==='VP8X'){w=1+b[24]+(b[25]<<8)+(b[26]<<16);h=1+b[27]+(b[28]<<8)+(b[29]<<16)}
  else if(type==='VP8L'&&b[20]===47){const bits=d.getUint32(21,true);w=1+(bits&16383);h=1+(bits>>>14&16383)}
  else if(type==='VP8 '&&b[23]===157&&b[24]===1&&b[25]===42){w=d.getUint16(26,true)&16383;h=d.getUint16(28,true)&16383}
 }
 if(!mime)throw Error('format');dimensions(w,h);return {width:w,height:h,mime};
}
export async function loadBitmap(file:File){
 if(!file.size||file.size>MAX_IMAGE)throw Error('range');
 const header=imageHeader(new Uint8Array(await file.arrayBuffer()));const bitmap=await createImageBitmap(file);
 try{dimensions(bitmap.width,bitmap.height);return {bitmap,mime:header.mime}}catch(e){bitmap.close();throw e}
}
export type ImageSettings=Record<string,string>;
export async function processImage(id:string,file:File,v:ImageSettings){
 const {bitmap,mime}=await loadBitmap(file);
 try{
  let w=bitmap.width,h=bitmap.height,rect={x:0,y:0,w,h},angle=0;const flipX=v.flipX==='true',flipY=v.flipY==='true';
  if(id==='IMG-001'){if(v.sizeMode==='percent'){const ratio=bounded(v.percent,1,400)/100;w=Math.max(1,Math.round(w*ratio));h=Math.max(1,Math.round(h*ratio))}else{w=integer(v.width,1,8192);h=integer(v.height,1,8192)}}
  if(id==='IMG-004'){rect=cropBounds(w,h,integer(v.x,0,8192),integer(v.y,0,8192),integer(v.width,1,8192),integer(v.height,1,8192));w=rect.w;h=rect.h}
  if(id==='IMG-005'){angle=integer(v.angle,0,270);if(angle%90)throw Error('range');if(angle%180)[w,h]=[h,w]}
  dimensions(w,h);
  const target=id==='IMG-002'||id==='IMG-003'?v.format:mime;
  if(!['image/png','image/jpeg','image/webp'].includes(target))throw Error('format');
  const q=id==='IMG-002'?bounded(v.quality,1,100)/100:.92;
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');if(!ctx)throw Error('format');
  if(target==='image/jpeg'){ctx.fillStyle='#FFFFFF';ctx.fillRect(0,0,w,h)}
  if(id==='IMG-005'){ctx.translate(w/2,h/2);ctx.rotate(angle*Math.PI/180);ctx.scale(flipX?-1:1,flipY?-1:1);ctx.drawImage(bitmap,-bitmap.width/2,-bitmap.height/2)}
  else ctx.drawImage(bitmap,rect.x,rect.y,rect.w,rect.h,0,0,w,h);
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('format')),target,q));
  if(blob.type!==target)throw Error('format');canvas.width=canvas.height=1;
  return {blob,width:w,height:h,extension:target==='image/jpeg'?'jpg':target.split('/')[1]};
 }finally{bitmap.close()}
}
