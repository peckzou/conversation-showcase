const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const icons=Object.fromEntries(fs.readdirSync('icons').filter(n=>n.endsWith('.svg')).map(n=>[n.slice(0,-4),read('icons/'+n).replace('<svg','<svg aria-hidden="true"')]))
let html=read('shell.html').replace('REEF',()=> 'data:image/webp;base64,'+fs.readFileSync('reef.webp').toString('base64')).replace(/\[([a-z-]+)\]/g,(s,n)=>icons[n]||s)
fs.writeFileSync('Octo.html',html.replace('/*script*/',()=> 'const icons='+JSON.stringify(icons)+';\n'+read('app.js')+'\n'+read('ocean.js'))+'<!--'+read('icons/LICENSE')+'-->')
