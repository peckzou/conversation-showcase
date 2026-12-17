const fs=require('fs')
let js=require('esbuild').buildSync({entryPoints:['app.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
for(let f of ['bindings.jpg','wood.jpg','vault.jpg','side.jpg','map.jpg','fresco.jpg','fresco2.jpg'])js=js.replace('"'+f+'"','"data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64')+'"')
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*app*/',()=>js))
