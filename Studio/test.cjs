const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),http=require('node:http');
const here=__dirname,dir=path.join(here,'evidence');fs.mkdirSync(dir,{recursive:true});
const file=name=>path.join(dir,name);
const offline=pathToFileURL(path.join(here,'K3-Studio-Offline.html')).href;
const wait=(p,v='front')=>p.locator('#product[data-ready="'+v+'"]').waitFor();
const snap=(p,name)=>p.screenshot({path:file(name+'.png'),fullPage:true});
async function hex(p,zone,value){await p.locator('[data-zone='+zone+']').click();await p.locator('#hex').fill(value);await p.locator('#hex').press('Enter')}
async function verifyPNG(p){
 const pending=p.waitForEvent('download');await p.locator('#download').click();const item=await pending;assert.equal(item.suggestedFilename(),'estudio-camiseta-front.png');
 const buffer=fs.readFileSync(await item.path());fs.writeFileSync(file('exportacao.png'),buffer);
 const measurement=await p.evaluate(async s=>{const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const k=c.getContext('2d');k.drawImage(im,0,0);const pixel=(x,y)=>[...k.getImageData(x,y,1,1).data];return [im.width,im.height,pixel(561,660),pixel(0,0)]},buffer.toString('base64'));
 assert.deepEqual(measurement.slice(0,2),[1122,1402]);assert.equal(measurement[2][3],255);assert.equal(measurement[3][3],0);return measurement.slice(0,2)
}
(async()=>{const mapCode=fs.readFileSync(path.join(here,'src/maps.js'),'utf8');
 const {phase,coordinateMap}=await import('data:text/javascript;base64,'+Buffer.from(mapCode).toString('base64'));
 for(const [y,f0,f1,b0,b1,edge] of [[490,232,885,236,885,817],[1402,192,929,193,929,836]]){
  assert.equal(phase('front',f0,y),0);assert.equal(phase('front',f1,y),phase('back',b0,y));
  assert.equal(phase('back',b1,y)%2,0);assert(Math.abs(phase('angle',edge,y)-1)<1e-9)
 }
 assert.equal(coordinateMap('front',1122,1402,1400)[490*1122+885],700);
 const result=[],browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']});
try{
for(const width of [1440,768,390]){
 const p=await browser.newPage({viewport:{width,height:width===390?844:900},offline:true,acceptDownloads:true,reducedMotion:'reduce'});
 const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',msg=>{if(msg.type()==='error')err.push(msg.text())});
 await p.goto(offline);await wait(p);await snap(p,'studio-'+width);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await p.locator('#product').evaluate(e=>e.getBoundingClientRect().height)>270,true);
 assert.equal(await p.locator('.viewer').evaluate(e=>getComputedStyle(e).position),width>800?'sticky':'relative');
 const original=await p.locator('#hex').inputValue();await hex(p,'body','ECEBE7');assert.equal(await p.locator('#hex').inputValue(),'#ECEBE7');
 await p.locator('#undo').click();assert.equal(await p.locator('#hex').inputValue(),original);await p.locator('#redo').click();assert.equal(await p.locator('#hex').inputValue(),'#ECEBE7');
 await p.locator('#hex').fill('ZZ');await p.locator('#hex').press('Enter');assert.equal(await p.locator('#hex').getAttribute('aria-invalid'),'true');
 await hex(p,'collar','#192E61');await hex(p,'sleeve','#192E61');await hex(p,'side','#BD1628');await hex(p,'accent','#192E61');
 for(const key of ['plain','stripes','diagonal','sides','fade','chevron']){const b=p.locator('[data-pattern='+key+']');await b.click();assert.equal(await b.getAttribute('aria-pressed'),'true')}
 await p.locator('#name').fill('ATLÉTICO');await p.locator('#number').fill('27');await p.locator('#font').selectOption('block');
 const d=p.locator('details').last();await d.locator('summary').click();await p.locator('#upload').setInputFiles({name:'bad.txt',mimeType:'text/plain',buffer:Buffer.from('bad')});
 await p.getByRole('status').getByText('Escolha PNG',{exact:false}).waitFor();
 await p.locator('#upload').setInputFiles({name:'escudo-demo.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=','base64')});await p.getByRole('status').getByText('Escudo aplicado.').waitFor();
 await p.locator('#position').selectOption('center');await p.locator('#rotation').focus();await p.locator('#rotation').press('ArrowRight');
 await p.locator('#scale').focus();await p.locator('#scale').press('ArrowRight');
 const png=await verifyPNG(p);
 assert.equal(await p.locator('#quote').getAttribute('aria-disabled'),'true');assert.equal(await p.locator('#quote').getAttribute('href'),null);
 await p.locator('[data-view=back]').click();await wait(p,'back');await snap(p,'costas-'+width);
 await p.locator('[data-view=angle]').click();await wait(p,'angle');await p.locator('#detail').click();assert.equal(await p.locator('#detail').getAttribute('aria-pressed'),'true');
 const y=await p.locator('#product').evaluate(e=>e.style.getPropertyValue('--y'));await p.locator('#stage').focus();await p.keyboard.press('ArrowUp');assert.notEqual(await p.locator('#product').evaluate(e=>e.style.getPropertyValue('--y')),y);
 if(width===1440){const w=await p.locator('#stage').boundingBox();await p.mouse.move(w.x+w.width/2,w.y+w.height/2);await p.mouse.down();await p.mouse.move(w.x+w.width/2+62,w.y+w.height/2+20,{steps:5});await p.mouse.up();assert.notEqual(await p.locator('#product').evaluate(e=>e.style.getPropertyValue('--x')),'0px');await snap(p,'detalhe-desktop')}
 await p.locator('#fit').click();assert.equal(await p.locator('#fit').textContent(),'100%');await p.locator('#save').click();
 await p.reload();await wait(p);assert.equal(await p.locator('#number').inputValue(),'27');assert.equal(await p.locator('#font').inputValue(),'block');assert.equal(await p.locator('#crest-label').textContent(),'Personalizado');
 if(width===1440){await hex(p,'body','#183DBF');await hex(p,'accent','#FAE20C');await p.locator('[data-pattern=diagonal]').click();await p.locator('[data-view=angle]').click();await wait(p,'angle');await snap(p,'saturada-3-quartos')}
 await p.locator('#reset').click();assert.equal(await p.locator('#number').inputValue(),'10');
 assert.deepEqual(err,[]);result.push({width,png,ms:Number(await p.locator('#product').getAttribute('data-render-ms')),err});await p.close();
}
const routes=new Set(['K3-Studio.html','studio.js','studio.css','assets/frente.svg','assets/costas.svg','assets/tres-quartos.svg','assets/logo.svg','assets/Barlow.woff2','assets/BarlowCondensed.woff2']);
const server=http.createServer((req,res)=>{const f=req.url.slice(1);if(!routes.has(f)){res.writeHead(404).end();return}
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};res.setHeader('Content-Type',mime[path.extname(f)]);res.end(fs.readFileSync(path.join(here,f)))});
try{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const p=await browser.newPage({viewport:{width:1440,height:900}}),cdp=await p.context().newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:110,downloadThroughput:1250000,uploadThroughput:250000});const start=Date.now();
 await p.goto('http://127.0.0.1:'+server.address().port+'/K3-Studio.html');await wait(p);const transfer=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((a,r)=>a+r.transferSize,0));result.push({webgl:false,network:'10 Mbps, 110 ms',startupMs:Date.now()-start,transfer});await p.close()
}finally{server.close()}
fs.writeFileSync(file('qa.json'),JSON.stringify(result,null,2));console.log(result)
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});


