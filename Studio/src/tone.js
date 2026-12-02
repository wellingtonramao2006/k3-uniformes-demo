const decode=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const encode=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;
const lin=Array.from({length:256},(_,i)=>decode(i/255));
export const shade=new Uint8Array(65536);
for(let i=0;i<256;i++)for(let j=0;j<256;j++){const l=.14+.86*lin[j]/lin[156],sheen=Math.max(0,lin[j]-lin[150])*.20;shade[i*256+j]=Math.round(255*encode(Math.min(1,lin[i]*l+sheen)))}
