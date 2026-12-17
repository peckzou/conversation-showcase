import * as T from 'three'
import {model,mill,lamps} from './scene.js'
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,170)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),el=renderer.domElement
document.body.append(el);renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
scene.add(model)
const sky=new T.HemisphereLight(0xfff9ed,0xffedd3,2.13),sun=new T.DirectionalLight(0xfff4e1,1.52)
sun.position.set(-8,24,14);sun.castShadow=true;sun.target.position.set(0,6,0)
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:60});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
scene.add(sun,sun.target,sky)
const tea=new T.PointLight(0xffac52,0,6);tea.position.set(1.1,2.31,2.18);scene.add(tea)
const views=[[.65,.436,0,6.71,0,21.6],[.55,.51,.21,9.66,2.48,8.7],[.24,.119,.17,1.39,3.65,6.42],[.15,.169,.51,1.39,1.55,1.44]]
const buttons=[...document.querySelectorAll('footer button')],light=document.querySelector('#light'),hint=document.querySelector('#hint')
let from=views[0].slice(),to=from.slice(),night=false,tour=-1,spin=0,focus=0,aspect,first=true
function resize(){
 aspect=innerWidth/innerHeight;renderer.setSize(innerWidth,innerHeight)
 views[0][5]=Math.max(21.6,18.1/aspect)
 views[1][5]=Math.max(8.7,10/aspect);views[2][5]=Math.max(6.42,8.85/aspect);views[3][5]=Math.max(1.44,1.88/aspect)
 if(focus>=0)to[5]=views[focus][5]
 if(first){first=false;from=to.slice()}
}
onresize=resize;resize()
function mode(n){
 document.body.classList.toggle("detail",n>0);focus=n;buttons.forEach((b,i)=>b.classList.toggle('active',i===(tour>=0?4:n)))
 if(n>=0){to=views[n].slice();to[0]+=Math.PI*2*Math.round((from[0]-to[0])/(Math.PI*2))}
 if(n===3)spin=5.1
 hint.textContent=n===3?'点击石磨或按钮再次转动':'拖动旋转　·　滚轮或双指缩放'
}
function change(v){night=v;document.body.classList.toggle('night',v);light.textContent=v?'☀　日景':'☾　夜景'
 sky.color.set(v?0x979ddb:0xfff9ed);sky.groundColor.set(v?0x696688:0xffedd3);sky.intensity=v?1.18:2.13
 sun.color.set(v?0x9ab3ff:0xfff4e1);sun.intensity=v?.71:1.52;tea.intensity=v?5.3:.38
 for(const [m,k] of lamps){m.emissive.set(v?k==='lamp'?0xffd17a:0xdf9246:0);m.emissiveIntensity=k==='lamp'?1.1:.76}
}
change(false);light.onclick=()=>change(!night)
buttons.forEach((b,i)=>b.onclick=()=>{
 if(i===4){if(tour>=0){stop();return}tour=0;change(false);mode(0);b.textContent='暂停'}
 else{stop();mode(i)}
})
function stop(){tour=-1;buttons[4].textContent='巡游';buttons[4].classList.remove('active')}
let pointers=new Map(),moved=0,distance=0
function gap(){let [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
function zoom(scale){stop();to[5]=T.MathUtils.clamp(to[5]*scale,.91,Math.max(39,25/aspect))}
el.onpointerdown=e=>{stop();pointers.set(e.pointerId,e);el.setPointerCapture(e.pointerId);moved=0;if(pointers.size===2)distance=gap()}
el.onpointermove=e=>{
 let old=pointers.get(e.pointerId);if(!old)return
 pointers.set(e.pointerId,e);let x=e.clientX-old.clientX,y=e.clientY-old.clientY
 moved+=Math.hypot(x,y)
 if(pointers.size>1){let d=gap();zoom(distance/Math.max(d,1));distance=d;moved=20;return}
 to[0]-=x*.008;to[1]=T.MathUtils.clamp(to[1]+y*.006,.028,1.49)
}
el.onpointerup=e=>{pointers.delete(e.pointerId);if(moved<5&&!pointers.size){
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-2*e.clientY/innerHeight),camera)
 if(ray.intersectObject(mill,true).some(hit=>hit.object.isMesh))mode(3)
}}
el.onpointercancel=e=>pointers.delete(e.pointerId);el.onwheel=e=>zoom(Math.exp(e.deltaY*.001))
let last=performance.now()
function render(t){
 let dt=Math.max(0,Math.min(.35,(t-last)/1000));last=t
 if(tour>=0){
 let prev=tour;tour+=dt
 for(let [time,index] of [[2,1],[5,2],[8,3],[13,2],[16,0]])if(prev<time&&tour>=time){mode(index);if(time===13)change(true)}
 if(tour>=20){stop();change(false);mode(0)}
 }
 if(spin>0){spin=Math.max(0,spin-dt);mill.rotation.y+=dt*3.24*Math.min(1,spin*2)}
 from=from.map((v,i)=>T.MathUtils.damp(v,to[i],tour<0?6:2.45,dt))
 const [a,b,x,y,z,h]=from
 camera.position.set(x+55*Math.sin(a)*Math.cos(b),y+55*Math.sin(b),z+55*Math.cos(a)*Math.cos(b))
 camera.lookAt(x,y,z);camera.top=h/2;camera.bottom=-h/2;camera.left=-h*aspect/2;camera.right=h*aspect/2;camera.updateProjectionMatrix()
 renderer.render(scene,camera);requestAnimationFrame(render)
}
requestAnimationFrame(render)
