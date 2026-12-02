import {defaults,fonts,model,patterns,views,zones} from './catalog.js';
import {createStore,hex} from './state.js';
import {createRenderer} from './renderer.js';
import {downloadPNG,prepareCrest} from './export.js';
import {quoteURL} from './quote.js';
const $=id=>document.getElementById(id);
const assets=window.STUDIO_ASSETS||{...Object.fromEntries(Object.entries(model.views).map(([k,v])=>[k,'assets/'+v])),logo:'assets/logo.svg'};
const stage=$('stage'),canvas=$('product'),motion=matchMedia('(prefers-reduced-motion: reduce)');
canvas.width=model.width;canvas.height=model.height;$('brand').src=assets.logo;
const renderer=createRenderer(canvas,assets);
const artFonts=Promise.allSettled([document.fonts.load('800 40px "Studio Sprint"'),document.fonts.load('900 40px "Studio Bloco"')]);
let view='front',zone='body',zoom=1,x=0,y=0,detail=false,drag=null,ticket=0,renderTask,uploadToken=0;
const status=text=>{$('status').textContent=text};
function chip(parent,key,value,text){
 const b=document.createElement('button');b.type='button';b.dataset[key]=value;b.textContent=text;$(parent).append(b);return b
}
function pressed(parent,attribute,v){
 for(const b of $(parent).querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset[attribute]===v))
}
const stock=['#171719','#BD1628','#F5F1ED','#FFFFFF','#69727B','#192E61','#1E5247','#EC5D24'];
const swatches={plain:'none',stripes:'repeating-linear-gradient(90deg,transparent 0 7px,var(--accent) 7px 11px)',diagonal:'linear-gradient(122deg,transparent 35%,var(--accent) 35% 55%,transparent 55% 60%,var(--accent) 60% 65%,transparent 65%)',sides:'linear-gradient(90deg,var(--accent) 18%,transparent 18% 82%,var(--accent) 82%)',fade:'linear-gradient(transparent,var(--accent))',chevron:'linear-gradient(28deg,transparent 45%,var(--accent) 45% 60%,transparent 60%) left/50% 100% no-repeat,linear-gradient(-28deg,transparent 45%,var(--accent) 45% 60%,transparent 60%) right/50% 100% no-repeat'};
for(const [id,label] of Object.entries(views))chip('views','view',id,label).onclick=()=>selectView(id);
for(const [id,label] of Object.entries(zones)){
 const b=chip('zones','zone',id,label);b.prepend(document.createElement('i'));b.onclick=()=>{zone=id;syncColor(store.get())}
}
for(const v of stock){const b=chip('samples','sample',v,'');b.className='sample';b.style.setProperty('--sample',v);b.title=v;b.setAttribute('aria-label','Aplicar '+v);b.onclick=()=>edit({[zone]:v})}
for(const [id,label] of Object.entries(patterns)){
 const b=chip('patterns','pattern',id,label),image=document.createElement('span');b.className='pattern';image.className='pattern-preview';image.style.setProperty('--sample-pattern',swatches[id]);b.prepend(image);b.onclick=()=>edit({pattern:id})
}
for(const [id,label] of Object.entries(fonts))$('font').add(new Option(label,id));
for(const [id,label,min,max,unit] of [['scale','Escala',45,170,'%'],['rotation','Rotação',-45,45,'°'],['x','Horizontal',-65,65,''],['y','Vertical',-90,90,'']]){
 const title=document.createElement('span'),out=document.createElement('output'),input=document.createElement('input'),field=document.createElement('label');
 title.className='slider-title';title.append(label,out);input.type='range';input.min=min;input.max=max;input.id=id;out.id=id+'-value';field.append(title,input);$('sliders').append(field);
 input.oninput=()=>{out.textContent=input.value+unit;schedule({...store.get(),[id]:Number(input.value)})};
 input.onchange=()=>edit({[id]:Number(input.value)})
}
function syncColor(s){
 pressed('zones','zone',zone);pressed('samples','sample',s[zone]);$('hex').value=s[zone];$('hex').setAttribute('aria-invalid','false');
 for(const b of $('zones').querySelectorAll('button'))b.style.setProperty('--zone',s[b.dataset.zone]);
}
function schedule(s,animate=false){
 const id=++ticket,current=view;
 renderTask=artFonts.then(()=>id===ticket&&renderer.draw(s,current)).then(done=>{
  if(!done||id!==ticket)return false;
  if(animate&&!motion.matches){for(const running of canvas.getAnimations())running.cancel();canvas.animate([{opacity:.40},{opacity:1}],{duration:190,easing:'ease-out'})}
  return true
 }).catch(()=>{if(id===ticket)status('Prévia indisponível. Tente trocar de vista.');return false});
 return renderTask
}
function show(s,meta){
 syncColor(s);pressed('patterns','pattern',s.pattern);$('pattern-name').textContent=patterns[s.pattern];$('patterns').style.setProperty('--base',s.body);$('patterns').style.setProperty('--accent',s.accent);
 for(const id of ['name','number','font','position','scale','rotation','x','y'])if(document.activeElement!==$(id)||$(id).value!==String(s[id]))$(id).value=s[id];
 for(const [id,u] of [['scale','%'],['rotation','°'],['x',''],['y','']])$(id+'-value').textContent=s[id]+u;
 $('undo').disabled=!meta.undo;$('redo').disabled=!meta.redo;$('save').textContent=meta.saved?'Salvo neste navegador':'Salvar localmente';
 $('crest-label').textContent=s.crest?'Personalizado':'Escudo de demonstração';const link=$('quote'), url=quoteURL(s, link.dataset.quotePhone);if(url){link.href=url;link.removeAttribute('aria-disabled')}else{link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.title='Contato não configurado na demonstração'}schedule(s)
}
const store=createStore(show);
const edit=patch=>{status('');store.change(patch)};
$('hex').onchange=()=>{const v=hex($('hex').value.trim());if(v){edit({[zone]:v});$('hex').value=v;$('hex').setAttribute('aria-invalid','false')}else{$('hex').setAttribute('aria-invalid','true');status('Informe seis dígitos HEX. Exemplo: #BD1628.')}};
$('hex').onkeydown=e=>{if(e.key==='Enter'){$('hex').blur();e.preventDefault()}};
for(const id of ['name','number']){
 const f=$(id);
 f.oninput=()=>{if(id==='number')f.value=f.value.replace(/\D/g,'');store.change({[id]:f.value},id)};
 f.onblur=()=>store.seal()
}
for(const id of ['font','position'])$(id).onchange=e=>edit({[id]:e.target.value});
$('upload').onchange=async()=>{const f=$('upload').files[0],id=++uploadToken;if(!f)return;
 try{const crest=await prepareCrest(f);if(id!==uploadToken)return;edit({crest});selectView('front');status('Escudo aplicado.')}
 catch(e){if(id===uploadToken)status(e.message)}finally{if(id===uploadToken)$('upload').value=''}
};
$('remove').onclick=()=>{uploadToken++;edit({crest:'',position:'left',scale:100,rotation:0,x:0,y:0})};
$('undo').onclick=()=>{uploadToken++;store.back()};$('redo').onclick=()=>{uploadToken++;store.forward()};
$('save').onclick=()=>status(store.save()?'Configuração salva neste navegador.':'O navegador não permitiu salvar.');
$('reset').onclick=()=>{uploadToken++;edit(defaults);selectView('front')};
$('download').onclick=async()=>{
 const b=$('download');b.disabled=true;
 try{const s=store.get(),v=view;const ok=await schedule(s);if(!ok||s!==store.get()||v!==view)throw Error();await downloadPNG(canvas,v);status('PNG exportado. Você pode anexá-lo no WhatsApp.')}
 catch{status('Não foi possível exportar esta vista. Tente novamente.')}finally{b.disabled=false}
};
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||!['z','y'].includes(e.key.toLowerCase())||e.target.matches('input,select,textarea'))return;e.preventDefault();if(e.shiftKey||e.key.toLowerCase()==='y')$('redo').click();else $('undo').click()});
function apply(){
 const lim=(value,size)=>Math.max(-size*(zoom-1)*.52,Math.min(size*(zoom-1)*.52,value));
 x=lim(x,stage.clientWidth);y=lim(y,stage.clientHeight);
 canvas.style.setProperty('--x',x+'px');canvas.style.setProperty('--y',y+'px');canvas.style.setProperty('--scale',zoom);
 stage.classList.toggle('grab',zoom>1);$('fit').textContent=Math.round(zoom*100)+'%';$('minus').disabled=zoom<=1;$('plus').disabled=zoom>=2.8;
 $('detail').setAttribute('aria-pressed',String(detail))
}
function fit(z,dy=0,close=false){zoom=z;x=0;y=dy;detail=close;apply()}
function selectView(next){const changed=view!==next;view=next;pressed('views','view',view);$('view-label').textContent=views[view];canvas.setAttribute('aria-label','Camiseta personalizada · '+views[view]);if(changed)fit(1);schedule(store.get(),changed)}
$('plus').onclick=()=>{zoom=Math.min(2.8,zoom+.25);detail=false;apply()};$('minus').onclick=()=>{zoom=Math.max(1,zoom-.25);detail=false;apply()};$('fit').onclick=()=>fit(1);
$('detail').onclick=()=>detail?fit(1):fit(2.05,stage.clientHeight*.29,true);
stage.onpointerdown=e=>{if(zoom<=1||e.button!==0)return;drag={id:e.pointerId,x:e.clientX-x,y:e.clientY-y};stage.setPointerCapture(e.pointerId);stage.classList.add('grabbing')};
stage.onpointermove=e=>{if(drag?.id!==e.pointerId)return;x=e.clientX-drag.x;y=e.clientY-drag.y;apply()};
stage.onlostpointercapture=()=>{drag=null;stage.classList.remove('grabbing')};
stage.onkeydown=e=>{const offsets={ArrowUp:[0,-24],ArrowDown:[0,24],ArrowLeft:[-24,0],ArrowRight:[24,0]};const d=offsets[e.key];if(zoom>1&&d){e.preventDefault();x+=d[0];y+=d[1];apply()}};
new ResizeObserver(apply).observe(stage);
store.emit();selectView('front');apply();


