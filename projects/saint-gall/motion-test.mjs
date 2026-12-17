import * as T from 'three'
import assert from 'node:assert/strict'
import {explorer} from './explorer.js'
const stick={firstElementChild:{style:{}},setPointerCapture(){},getBoundingClientRect:()=>({width:110,height:110,left:0,top:0})}
global.document={querySelector:()=>stick,body:{classList:{toggle(){}}}}
global.window={addEventListener(){}}
const scene=new T.Scene(),c=new T.PerspectiveCamera(),model=explorer(scene,c,new T.MeshBasicMaterial())
model.mode(true)
const p=scene.children[0].position
function run(n,k={}){
 for(let i=0;i<n;i++){
  model.tick(.016,k)
  assert(Math.abs(p.x)<=4.42&&Math.abs(p.z)<=10.26)
  assert(Math.hypot(p.x,p.z-2)>=2.08)
  for(let t of [-7.6,-3.8,.1,5.8])assert(Math.hypot(Math.max(0,Math.abs(Math.abs(p.x)-3.45)-.49),Math.max(0,Math.abs(p.z-t)-1.06))>.286)
 }
}
stick.onpointerdown({pointerId:1,clientX:55,clientY:10});run(40);stick.onlostpointercapture({pointerId:1});assert(p.z<6.5)
run(160,{KeyW:1});console.log('globe',p)
for(let [x,z] of [[0,-9],[4.31,6],[-4.23,-7.6],[1,7.4]]){
 model.go({x,z});run(1300);console.log('arrived',p);assert(Math.hypot(p.x-x,p.z-z)<.21)
}
for(let k of ['ArrowRight','KeyA','KeyS','KeyD','KeyW'])run(530,{[k]:1,ShiftLeft:1})
console.log('OK')
