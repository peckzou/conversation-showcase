const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert')
const server=require('http').createServer((req,res)=>{res.setHeader('Content-Type','text/html');fs.createReadStream('index.html').pipe(res)})
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 let p=await browser.newPage({viewport:{width:1150,height:930}});p.setDefaultTimeout(2500);p.on('pageerror',console.log);await p.goto('http://127.0.0.1:'+server.address().port)
 const shot=async n=>{await p.waitForTimeout(400);await p.screenshot({path:n+'.jpg',quality:94})}
 await shot('desktop');await p.setViewportSize({width:390,height:844});await shot('mobile')
 await p.mouse.move(280,300);await p.mouse.down();await p.mouse.move(120,300,{steps:6});await p.mouse.up()
 assert(!await p.locator('dialog').isVisible());assert((await p.innerText('#lake .count')).includes('2 /'))
 await p.waitForTimeout(350);await p.click('#lake .photo');await p.keyboard.press('ArrowRight');assert((await p.innerText('dialog .count')).includes('3 /'));await p.keyboard.press('Escape')
 for(let cls of ['follow','like','save','reply'])await p.click('#lake .'+cls)
 await p.fill('#lake input','这一天，值得记住。');await p.keyboard.press('Enter');await shot('comment')
 await p.reload();await p.click('nav button:last-child');assert.equal(await p.locator('article').count(),1);await p.click('#lake .reply');assert((await p.innerText('#lake')).includes('值得记住'))
 await p.click('[data-remove]');await p.click('#lake .save');await p.click('.back');await p.click('#lake .more');await p.click('#lake .hide');await p.click('.restore')
 for(let w of [320,360,390,768,1440]){await p.setViewportSize({width:w,height:820});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
 console.log('passed')
 }finally{await browser.close();server.close()}
})
