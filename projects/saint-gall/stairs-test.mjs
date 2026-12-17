import * as T from 'three'
import assert from 'node:assert/strict'
import {explorer} from './explorer.js'
const stick={firstElementChild:{style:{}},setPointerCapture(){},getBoundingClientRect:()=>({width:110,height:110,left:0,top:0})}
global.document={querySelector:()=>stick,body:{classList:{toggle(){}}}}
global.window={addEventListener(){}}
const scene=new T.Scene(),c=new T.PerspectiveCamera(),model=explorer(scene,c,new T.MeshBasicMaterial())
model.mode(true)
const p=scene.children[0].position
function run(n,k={},dt=.016){
 for(let i=0;i<n;i++){
  const y=p.y
  model.tick(dt,k)
  assert(Math.abs(p.y-y)<.32)
  if(model.upper)assert(Math.abs(p.x)>=3.86||Math.abs(p.z)>=9.73||Math.abs(p.x-1.9)<=.42)
 }
 console.log(p.x,p.y,p.z,model.label)
}
for(let dt of [.016,.16]){
 model.changeFloor();run(1400,{},dt);assert(model.upper)
 for(let [x,z] of [[-4,-10],[-4,10],[4,10],[4,-10],[0,-10]]){
  model.go({x,z});run(1100,{},dt);assert(Math.hypot(p.x-x,p.z-z)<.15)
 }
 model.changeFloor();run(1100,{},dt);assert(!model.upper&&p.y===0)
}
// Face the staircase and use only forward/backward controls.
model.turn(0,0)
const facing=new T.Vector3()
c.getWorldDirection(facing)
model.turn(Math.atan2(facing.x,-facing.z)/.005,0)
run(300,{KeyW:1})
assert(model.upper)
run(310,{KeyS:1})
assert(!model.upper&&p.y===0)
