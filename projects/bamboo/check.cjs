const {chromium}=require('playwright-core'),fs=require('fs')
;(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{let p=await b.newPage({viewport:{width:900,height:800}});p.on('pageerror',console.log);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-200))})
await p.setContent(fs.readFileSync('Bamboo.html','utf8').replace('<script>','<script>window.requestAnimationFrame=f=>window.draw=f</script><script>'))
for(let [i,k] of [[0,'house'],[2,'cafe'],[3,'mill'],[0,'night']]){
 if(k==='night'){await p.click('#light');await p.setViewportSize({width:390,height:780})}
 await p.locator('footer button').nth(i).click()
 await p.evaluate(()=>{window.t=window.t||performance.now();for(let j=0;j<5;j++)window.draw(window.t+=350)})
 await p.waitForTimeout(350);await p.screenshot({path:k+'.jpg',quality:94})}
}finally{await b.close()}})()
