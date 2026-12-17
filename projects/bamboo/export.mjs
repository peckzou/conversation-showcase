import {model,mill} from './scene.js'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshStandardMaterial,AnimationClip,QuaternionKeyframeTrack,Box3} from 'three'
import {writeFileSync} from 'node:fs'
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
mill.name='MillRotor'
const clip=new AnimationClip('Mill rotation',2,[new QuaternionKeyframeTrack('MillRotor.quaternion',[0,.5,1,1.5,2],[0,0,0,1,0,.707107,0,.707107,0,1,0,0,0,.707107,0,-.707107,0,0,0,-1])])
model.traverse(m=>{if(m.isMesh)m.material=new MeshStandardMaterial({vertexColors:true,side:2,roughness:.88})})
let buffer=await new GLTFExporter().parseAsync(model,{binary:true,animations:[clip]})
const g=await new GLTFLoader().parseAsync(buffer,'')
if(!g.scene.getObjectByName('MillRotor')||!g.animations.length)throw Error('Missing mill')
console.log(buffer.byteLength,new Box3().setFromObject(g.scene).max,g.animations[0].duration)
writeFileSync('Bamboo.glb',new Uint8Array(buffer))
