const {chromium}=require('playwright-core');
(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
let p=await b.newPage({viewport:{width:960,height:620}});p.on('pageerror',console.log);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-500))})
let html=require('fs').readFileSync('index.html','utf8')
html=html.replace(/(\w+)\.tick\((\w+),(\w+)\)/,'(window.actor=$1,$1.tick($2,$3))')
await p.setContent(html.replace('<script>', '<script>window.requestAnimationFrame=f=>window.draw=f;</script><script>'))
async function shot(k){await p.waitForTimeout(300);await p.evaluate(()=>window.draw(performance.now()));await p.screenshot({path:k+'.jpg',quality:94})}
await shot('start')
await p.click('#stairs')
async function advance(n){await p.evaluate(n=>{for(let i=0;i<n;i++)window.actor.tick(.016,{})},n)}
await advance(510);await shot('stairway')
await advance(520);await shot('gallery')
await p.evaluate(()=>{window.actor.go({x:-4,z:-3});window.actor.turn(245,0)})
await advance(520);await p.setViewportSize({width:390,height:740});await shot('balcony')
await p.click('#stairs');await advance(1000);await shot('return')
}finally{await b.close()}})()
