const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const images=fs.readdirSync('images').sort().map(f=>'data:image/jpeg;base64,'+fs.readFileSync('images/'+f).toString('base64'))
const icons=Object.fromEntries(fs.readdirSync('icons').filter(n=>n.endsWith('.svg')).map(n=>[n.slice(0,-4),read('icons/'+n).replace('<svg','<svg aria-hidden="true"')]))
fs.writeFileSync('index.html',read('shell.html').replace('src="ME"',()=> 'src="'+images[6]+'"').replace('/*app*/',()=> 'const images='+JSON.stringify(images)+', icons='+JSON.stringify(icons)+';\n'+read('app.js'))+'<!--'+read('icons/LICENSE')+'-->')
