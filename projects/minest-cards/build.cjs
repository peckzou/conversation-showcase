const fs=require('fs'),path=require('path'),read=f=>fs.readFileSync(f,'utf8')
const images=fs.readdirSync('images').sort().map(f=>'data:image/jpeg;base64,'+fs.readFileSync('images/'+f).toString('base64'))
const rainBg='data:image/jpeg;base64,'+fs.readFileSync('windermere.jpg').toString('base64')
const icons=Object.fromEntries(fs.readdirSync('icons').filter(n=>n.endsWith('.svg')).map(n=>[n.slice(0,-4),read('icons/'+n).replace('<svg','<svg aria-hidden="true"')]))
const bundle='const images='+JSON.stringify(images)+', rainBg='+JSON.stringify(rainBg)+', icons='+JSON.stringify(icons)+';\n'+
  read('octapavilion.js')+'\n'+
  read('particles4all.js')+'\n'+
  read('myworld.js')+'\n'+
  read('stationery.js')+'\n'+
  read('bubbleportals.js')+'\n'+
  read('flowboat.js')+'\n'+
  read('waterstream.js')+'\n'+
  read('eiffel.js')+'\n'+
  read('wizardchess.js')+'\n'+
  read('liquidglass.js')+'\n'+
  read('jellotype.js')+'\n'+
  read('prismbench.js')+'\n'+
  read('inkfield.js')+'\n'+
  read('shining.js')+'\n'+
  read('reactivegrid.js')+'\n'+
  read('sagrada.js')+'\n'+
  read('gems.js')+'\n'+
  read('balloon.js')+'\n'+
  read('snowfield.js')+'\n'+
  read('rainglass.js')+'\n'+
  read('dynamics.js')+'\n'+
  read('journal.js')+'\n'+
  read('motionpack.js')+'\n'+
  read('app.js')
const html=read('shell.html')
  .replace('/*styles20*/',()=> read('styles20.css'))
  .replace('src="ME"',()=> 'src="'+images[6]+'"')
  .replace('/*app*/',()=> bundle)+'<!--'+read('icons/LICENSE')+'-->'
fs.writeFileSync('index.html',html)
const docsOut=path.resolve('../../docs/minest-cards/index.html')
if(fs.existsSync(path.dirname(docsOut)))fs.writeFileSync(docsOut,html)
