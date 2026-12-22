import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Box3} from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let total=0,files=fs.readdirSync('models').filter(f=>f.endsWith('.glb'))
assert.equal(files.length,61)
for(let f of files){
 let data=fs.readFileSync('models/'+f)
 let {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
 let b=new Box3().setFromObject(scene)
 assert(!b.isEmpty()&&[...b.min,...b.max].every(Number.isFinite))
 scene.traverse(o=>{if(o.isMesh)total++})
}
console.log('Checked',files.length,'files,',total,'mesh nodes')
