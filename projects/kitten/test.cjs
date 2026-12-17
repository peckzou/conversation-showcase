const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert')
const server=require('http').createServer((req,res)=>{res.setHeader('Content-Type','text/html');fs.createReadStream('Kitten.html').pipe(res)})
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const p=await browser.newPage({viewport:{width:1240,height:820}}),errors=[]
 p.setDefaultTimeout(2200);p.on('pageerror',e=>{console.log(e);errors.push(e.message)});await p.goto('http://127.0.0.1:'+server.address().port)
 const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:n+'.jpg',quality:94,fullPage:true})}
 await shot('desktop');await p.setViewportSize({width:390,height:844});await shot('mobile')
 const action=i=>p.click('#actions button:nth-child('+i+')')
 await action(1);await shot('feed');await action(2);await shot('play');await p.click('#pet');await p.click('#gift')
 assert.equal(await p.innerText('#xp'),'18 / 100');await action(3);await shot('night');await p.reload();assert(await p.isDisabled('#gift'));assert(await p.isDisabled('#actions button:first-child'))
 await action(3);await p.click('#edit');await p.fill('#nick','小团子');await p.click('.primary')
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('#camera')]);assert(file.suggestedFilename().includes('小团子'));await p.click('#journal');assert.equal(await p.locator('.entry').count(),6);await p.keyboard.press('Escape')
 for(let w of [320,360,390,768,780,820,1024,1400]){await p.setViewportSize({width:w,height:820});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
 assert(!errors.length);console.log('passed')
 }finally{await browser.close();server.close()}
})
