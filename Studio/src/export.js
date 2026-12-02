export function downloadPNG(canvas,view){
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
  if(!blob){reject(new Error('PNG indisponível'));return}
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='estudio-camiseta-'+view+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);resolve()
 },'image/png'))
}
export async function prepareCrest(file){
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>5*1024*1024)throw Error('Escolha PNG, JPG ou WebP de até 5 MB.');
 let bitmap;
 try{bitmap=await createImageBitmap(file)}catch{throw Error('Não foi possível abrir a imagem.')}
 try{const c=document.createElement('canvas'),r=Math.min(1,512/Math.max(bitmap.width,bitmap.height));c.width=Math.max(1,Math.round(bitmap.width*r));c.height=Math.max(1,Math.round(bitmap.height*r));c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);return c.toDataURL('image/webp',.92)}
 finally{bitmap.close()}
}
