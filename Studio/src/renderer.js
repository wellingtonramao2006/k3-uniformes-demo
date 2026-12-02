import {model} from './catalog.js';
import {shapes,coordinateMap} from './maps.js';
import {shade} from './tone.js';
const {width:W,height:H}=model, AW=1400;
const surface=(w=W,h=H)=>{const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas.getContext('2d',{willReadFrequently:true})};
const load=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src});
const fontFaces={race:'Studio Sprint',block:'Studio Bloco',classic:'Arial'};
function printAtlas(ctx,s){
 ctx.clearRect(0,0,AW,H);ctx.fillStyle=s.accent;
 if(s.pattern==='diagonal')for(let k=-3;k<5;k++)for(const [gap,width] of [[0,153],[172,22],[209,33]]){const x=k*700+465+gap;ctx.fill(new Path2D('M '+x+' 0 h '+width+' l -630 '+H+' h -'+width+' Z'))}
 if(s.pattern==='stripes')for(let x=-21;x<AW;x+=175)ctx.fillRect(x,0,52,H);
 if(s.pattern==='sides')for(const x of [0,700,1400])ctx.fillRect(x-43,0,86,H);
 if(s.pattern==='chevron'){
  ctx.strokeStyle=s.accent;ctx.lineWidth=27;
  for(let y=-180;y<H+200;y+=235){ctx.beginPath();for(let i=0;i<=4;i++)ctx.lineTo(i*350,y+(i%2?108:-16));ctx.stroke()}
 }
 if(s.pattern==='fade'){const g=ctx.createLinearGradient(0,420,0,H);g.addColorStop(0,s.accent+'00');g.addColorStop(1,s.accent);ctx.fillStyle=g;ctx.fillRect(0,0,AW,H)}
 if(s.pattern==='checker')for(let y=0;y<H;y+=88)for(let x=0;x<AW;x+=87.5){ctx.fillStyle=(x/87.5+y/88)%2?'#464448':'#eeeae4';ctx.fillRect(x,y,87.5,88)}
}
function marks(ink,s,view,image){
 ink.clearRect(0,0,W,H);ink.save();
 if(view==='angle')ink.transform(.82,-.035,.012,1,15,30);
 const back=view==='back',c=s.body.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16)),light=c[0]*.21+c[1]*.72+c[2]*.07>145;
 ink.fillStyle=light?'#161618':'#f8f6f0';ink.strokeStyle=light?'#ecebe7':'#292329';ink.lineWidth=light?9:6;ink.lineJoin='round';ink.textAlign='center';
 const face=fontFaces[s.font]||fontFaces.race;
 if(s.name){ink.font='800 '+(back?69:44)+'px "'+face+'"';ink.strokeText(s.name.toUpperCase(),561,back?390:535,540);ink.fillText(s.name.toUpperCase(),561,back?390:535,540)}
 ink.font=(s.font==='race'?'italic ':'')+'900 '+(back?348:210)+'px "'+face+'"';ink.strokeText(s.number,561,back?881:791);ink.fillText(s.number,561,back?881:791);
 if(!back&&image){
  const x=({left:711,right:405,center:561})[s.position]+s.x,y=352+s.y,w=(s.crest?116:72)*s.scale/100,h=w*image.height/image.width,r=Math.min(1,190/h);
  ink.save();ink.translate(x,y);ink.rotate(s.rotation*Math.PI/180);
  if(light&&!s.crest)ink.filter='invert(1)';ink.shadowColor=light?'#fbfaf4':'#131728';ink.shadowBlur=9;ink.drawImage(image,-w*r/2,-h*r/2,w*r,h*r);ink.restore()
 }ink.restore()
}
export function createRenderer(canvas,assets){
 const output=canvas.getContext('2d'),ink=surface(),atlas=surface(AW),zones=surface(),data=output.createImageData(W,H),cache=new Map();
 let latest=0,crestSrc,crestPromise;const logo=load(assets.logo);
 function panel(view){
  if(!cache.has(view))cache.set(view,load(assets[view]).then(image=>{
   if(image.width!==W||image.height!==H)throw Error('Dimensão da chapa não corresponde ao catálogo');
   const ctx=surface();ctx.drawImage(image,0,0);const photo=ctx.getImageData(0,0,W,H).data;
   zones.fillStyle='#000';zones.fillRect(0,0,W,H);const map=shapes[view];
   zones.fillStyle='#F00000';zones.fill(new Path2D(map.torso));zones.fillStyle='#00F000';zones.fill(new Path2D(map.side));zones.fillStyle='#0000F0';zones.fill(new Path2D(map.neck));
   return {photo,mask:zones.getImageData(0,0,W,H).data,coordinates:coordinateMap(view,W,H,AW)}
  }).catch(e=>{cache.delete(view);throw e}));return cache.get(view)
 }
 async function draw(s,view){
  const id=++latest;
  if(crestSrc!==s.crest){crestSrc=s.crest;crestPromise=s.crest?load(s.crest).catch(()=>logo):logo}
  const [{photo,mask,coordinates},mark]=await Promise.all([panel(view),crestPromise||logo]);if(id!==latest)return false;
  const start=performance.now();
  printAtlas(atlas,s);marks(ink,s,view,mark);
  const a=atlas.getImageData(0,0,AW,H).data,m=ink.getImageData(0,0,W,H).data;
  const [body,sleeve,side,collar]=[s.body,s.sleeve,s.side,s.collar].map(v=>v.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16)));
  for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){
   const i=p*4,alpha=photo[i+3];if(!alpha){data.data[i+3]=0;continue}
   const j=(y*AW+coordinates[p])*4,light=(photo[i]*54+photo[i+1]*183+photo[i+2]*19)>>8;
   const r=mask[i]/240,g=mask[i+1]/240,b=mask[i+2]/240,aa=a[j+3]/255,ma=m[i+3]/255;
   for(let n=0;n<3;n++){
    const base=body[n]*r+side[n]*g+sleeve[n]*Math.max(0,1-r-g-b);
    const dyed=(base*(1-aa)+a[j+n]*aa)*(1-ma)+m[i+n]*ma;
    data.data[i+n]=shade[((dyed*(1-b)+collar[n]*b+.5)|0)*256+light]
   }
   data.data[i+3]=alpha>=247?255:alpha
  }
  output.putImageData(data,0,0);canvas.dataset.ready=view;canvas.dataset.renderMs=(performance.now()-start).toFixed(1);return true
 }
 return {draw,preload:panel}
}
