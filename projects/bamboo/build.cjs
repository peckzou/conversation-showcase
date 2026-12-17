const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['app.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('Bamboo.html',fs.readFileSync('shell.html','utf8').replace('/*app*/',()=>js))
