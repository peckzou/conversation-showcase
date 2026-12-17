import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {sin,cos,hypot,PI}=Math
const {clamp,damp}=T.MathUtils
const cases=[-7.6,-3.8,.1,5.8]
const inFlight=(x,z)=>Math.abs(x-1.9)<=.42&&z<=-2.4&&z>=-9.36
const rise=z=>clamp((-z-2.4)/6.96,0,1)*4
function free(x,z,upper=false){
 const lane=Math.abs(x-1.9)<=.42
 if(Math.abs(x)>4.42||Math.abs(z)>10.26)return false
 if(upper)return Math.abs(x)>=3.86||Math.abs(z)>=9.73||(lane&&z<=-9.36)
 if(hypot(x,z-2)<2.08)return false
 if(inFlight(x,z))return true
 if(Math.abs(x-1.9)<1.04&&z< -2.15&&z> -9.66&&!(lane&&z>=-2.4))return false
 return cases.every(v=>hypot(Math.max(0,Math.abs(Math.abs(x)-3.45)-.49),Math.max(0,Math.abs(z-v)-1.06))>.286)
}
function clear(x,z,u,v,upper){
 const n=Math.ceil(hypot(u-x,v-z)/.055)
 for(let i=1;i<=n;i++)if(!free(x+(u-x)*i/n,z+(v-z)*i/n,upper))return false
 return true
}
// Search a 20 cm grid, then skip intermediate cells along clear stretches.
function path(x,z,u,v,upper){
 const queue=[{x,z}],seen=new Set()
 let best=queue[0],dist=Infinity
 for(let i=0;i<queue.length;i++){
  const a=queue[i],d=hypot(u-a.x,v-a.z)
  if(d<dist){best=a;dist=d;if(d<.146)break}
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   const ix=Math.round(a.x*5)+dx,iz=Math.round(a.z*5)+dz,k=ix*200+iz
   if(!seen.has(k)&&clear(a.x,a.z,ix/5,iz/5,upper)){
    seen.add(k);queue.push({x:ix/5,z:iz/5,from:a})
   }
  }
 }
 let result=[]
 while(best.from){result.unshift(best);best=best.from}
 return result
}
function visitor(scene,shadow){
 const group=(parent,x=0,y=0,z=0)=>{
  const obj=new T.Group();parent.add(obj);obj.position.set(x,y,z);return obj
 }
 const root=group(scene,1.05,0,7.35),body=group(root),materials=new Map()
 const round=new T.SphereGeometry(1,24,16),box=new RoundedBoxGeometry(2,2,2,3,.3)
 function form(parent,color,x,y,z,w,h,d,geo=round){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.72}))
  const a=new T.Mesh(geo,materials.get(color));parent.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a
 }
 const coat=0x205458,leather=0x703717,skin=0xf4b080,hair=0x351d15,hat=0xa12f1d,trim=0xffbf54,boots=0x35221c,pants=0x293540
 form(body,coat,0,.824,0,.245,.26,.169,new T.CylinderGeometry(.8,1,2,32))
 form(body,coat,0,1.012,0,.213,.13,.158)
 form(body,trim,0,.59,0,.245,.009,.17,new T.CylinderGeometry(1,1,2,32))
 for(let j=0;j<3;j++)form(body,trim,0,.71+j*.117,-.16,.018,.018,.012)
 const head=group(body,0,1.345)
 form(head,hair,0,.04,.025,.265,.276,.254)
 form(head,skin,0,-.004,-.052,.237,.228,.222)
 form(head,skin,0,-.04,-.273,.024,.021,.021)
 for(let i=-3;i<=3;i++)form(head,hair,i*.065,.14+.032*sin(i),-.201+.009*i*i,.061,.074,.054)
 for(let i=-4;i<=4;i++)form(head,hair,.227*sin(i*.4),-.04,.197*cos(i*.4),.062,.12,.065)
 form(head,hat,0,.202,.02,.302,.121,.287).rotation.z=.14
 form(head,hat,0,.327,.018,.028,.032,.028)
 form(head,0x681d13,0,.141,0,.274,.041,.27)
 form(body,0xda6320,0,1.119,0,.211,.079,.19)
 form(body,0xda6320,-.113,1.01,-.169,.054,.145,.028,box).rotation.z=-.25
 form(body,leather,0,.865,.187,.178,.183,.085,box)
 form(body,0xa45728,0,.929,.247,.178,.095,.042,box)
 form(body,0x4f281a,0,.865,.29,.029,.085,.009,box)
 form(body,trim,0,.85,.303,.026,.024,.008,box)
 const limbs=[]
 for(const i of [-1,1]){
  form(head,skin,.23*i,-.035,-.047,.047,.06,.046)
  form(head,0x281913,.09*i,-.016,-.257,.018,.033,.014)
  form(head,0xffeecc,.09*i,-.005,-.271,.006,.008,.006)
  form(body,leather,i*.143,1.028,.02,.033,.073,.15,box)
  const arm=group(body,.236*i,1.014,0)
  arm.rotation.z=i*.116
  form(arm,coat,0,-.143,0,.072,.215,.086,box)
  form(arm,trim,0,-.314,0,.073,.013,.088,box)
  form(arm,skin,0,-.39,-.009,.062,.083,.066)
  const leg=group(body,i*.106,.626),knee=group(leg,0,-.245,0)
  form(leg,pants,0,-.104,0,.08,.17,.086,box)
  form(knee,pants,0,-.109,0,.074,.142,.08,box)
  form(knee,boots,0,-.246,0,.086,.114,.09,box)
  form(knee,boots,0,-.309,-.047,.092,.068,.145,box)
  form(knee,leather,0,-.176,0,.088,.023,.093,box)
  limbs.push({i,arm,leg,knee})
 }
 const disk=new T.Mesh(new T.PlaneGeometry(1.38,1.05),shadow)
 root.add(disk);disk.rotation.x=-PI/2;disk.position.y=.019
 let phase=0,motion=0
 function animate(dt,dist){
  phase+=dist*5.7;motion=damp(motion,dist>.0001?1:0,16,dt)
  body.position.y=.004+motion*(.022*cos(phase*2)-.021)
  head.rotation.y=.08*sin(phase)*motion
  for(const {arm,leg,knee,i} of limbs){
   let swing=i*sin(phase)
   arm.rotation.x=-swing*.49*motion+.06
   knee.rotation.x=-Math.max(0,i*cos(phase))*.79*motion
   leg.rotation.x=swing*.48*motion-knee.rotation.x*.55
  }
 }
 return {root,animate}
}
export function explorer(scene,camera,shadow){
 const {root,animate}=visitor(scene,shadow),p=root.position
 const stick=document.querySelector('#stick'),tip=stick.firstElementChild
 const target=new T.Mesh(new T.RingGeometry(.145,.174,48),new T.MeshBasicMaterial({color:0xffda8c}))
 target.rotation.x=-PI/2;target.visible=false;scene.add(target)
 let active=false,yaw=-.16,pitch=.27,range=3.25,boom=3.25,way=[],sx=0,sz=0,id=null
 const reset=()=>{sx=sz=0;id=null;tip.style.transform=''}
 stick.onpointerdown=e=>{if(id!==null)return;stick.setPointerCapture(id=e.pointerId);stick.onpointermove(e)}
 stick.onpointermove=e=>{
  if(id!==e.pointerId)return
  const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
  const m=Math.max(34,hypot(x,y));sx=x/m;sz=-y/m
  tip.style.transform='translate('+sx*34+'px,'+(-sz*34)+'px)'
 }
 stick.onlostpointercapture=e=>{if(id===e.pointerId)reset()}
 window.addEventListener('blur',reset)
 let upper=false,travel=0,autoLook=false
 function routeTo(x,z){
  const points=path(p.x,p.z,x,z,upper)
  if(points.length){
   const a=points.at(-1)
   target.position.set(a.x,.023+(upper?4:inFlight(a.x,a.z)?rise(a.z):0),a.z)
  }
  return points
 }
 function changeFloor(){
  if(travel){way=[];travel=0;return}
  travel=upper?-1:1
  autoLook=true
  if(upper){
   way=routeTo(2,-10)
   way.push({x:1.9,z:-9.65},{x:1.9,z:-1.95})
  }else{
   way=routeTo(2,-8.8)
   way.push({x:1.9,z:-9.96},{x:-2.55,z:-10})
  }
  target.visible=false
 }
 function canMove(x,z){
  if(free(x,z,upper))return true
  if(Math.abs(x-1.9)>.42||Math.abs(z+9.36)>.06)return false
  return upper?z>=-9.36:z<=-9.36&&p.z>=-9.36
 }
 function tick(dt,keys){
  dt=clamp(dt,0,.16)
  let f=sz+Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))
  let b=sx+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
  yaw+=dt*1.85*((keys.KeyE||0)-(keys.KeyQ||0))
  let dx=sin(yaw)*f+cos(yaw)*b,dz=-cos(yaw)*f+sin(yaw)*b
  let speed=(keys.ShiftLeft||keys.ShiftRight?2.96:1.68)*dt
  if(hypot(dx,dz)>.05){way=[];travel=0;speed/=Math.max(1,hypot(dx,dz))}
  else if(way.length){
   while(way.length>1&&clear(p.x,p.z,way[1].x,way[1].z,upper))way.shift()
   dx=way[0].x-p.x;dz=way[0].z-p.z
   const d=hypot(dx,dz);if(d<=speed)way.shift()
   speed=Math.min(1,speed/(d||1))
  }else speed=0
  target.visible=way.length>0&&!travel
  const x=p.x,z=p.z,n=Math.ceil(speed*hypot(dx,dz)/.045)
  for(let i=0;i<n;i++){
   if(canMove(p.x+dx*speed/n,p.z))p.x+=dx*speed/n
   if(canMove(p.x,p.z+dz*speed/n)){
    const prev=p.z
    p.z+=dz*speed/n
    if(Math.abs(p.x-1.9)<=.42){
     if(!upper&&prev>=-9.36&&p.z< -9.36)upper=true
     else if(upper&&prev<=-9.36&&p.z>=-9.36)upper=false
    }
   }
  }
  const dist=hypot(p.x-x,p.z-z)
  if(dist>.0001){
   let a=Math.atan2(x-p.x,z-p.z)-root.rotation.y
   root.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-15*dt))
  }
  if(travel&&autoLook){
   const desired=upper&&travel===1?-1.73:Math.atan2(p.x-x,z-p.z)
   yaw+=Math.atan2(sin(desired-yaw),cos(desired-yaw))*(1-Math.exp(-dt*4.8))
   pitch=damp(pitch,upper?.34:travel===1?.16:.39,4,dt)
  }
  if(!way.length)travel=0
  p.y=upper?4.01:inFlight(p.x,p.z)?Math.min(4, rise(p.z)+.075):0
  animate(dt,dist)
  // Shorten the camera boom before it crosses the shelving or the globe.
  let d=.12
  for(;d<range;d+=.05){
   const u=p.x-sin(yaw)*d*cos(pitch),v=p.z+cos(yaw)*d*cos(pitch),h=1.09+d*sin(pitch)
   const height=h+p.y
   if(Math.abs(u)>4.69||Math.abs(v)>10.58||h>3.47||h<.38||
    (Math.abs(u-1.9)<.86&&v< -2.4&&v> -9.36&&height<rise(v)+.18)||
    ((Math.abs(u)>3.2||Math.abs(v)>9.24)&&height>3.52&&height<4.2))break
   if(height<3.28&&(hypot(u,v-2)<1.38||
    (h<1.32&&cases.some(t=>Math.abs(t-v)<1.2&&Math.abs(Math.abs(u)-3.45)<.66))))break
  }
  boom=Math.min(d-.05,damp(boom,range,8,dt))
  root.visible=boom>1.03
  camera.position.set(p.x-sin(yaw)*boom*cos(pitch),p.y+(root.visible?1.09+boom*sin(pitch):1.39),p.z+cos(yaw)*boom*cos(pitch))
  camera.rotation.set(-pitch,-yaw,0,'YXZ')
 }
 return {
  get active(){return active},
  get upper(){return upper},
  get label(){return travel?'停止引路':upper?'↓ 回一楼':'↑ 去二楼'},
  changeFloor,
  mode(value){travel=0;active=value;root.visible=value;document.body.classList.toggle('walking',value);reset();way=[];target.visible=false},
  turn(dx,dy){autoLook=false;yaw-=dx*.005;pitch=clamp(pitch-dy*.004,-.65,.87)},
  zoom(delta){range=clamp(range+delta*.05,1.85,4.4)},
  go({x,z}){travel=0;way=routeTo(x,z)},
  tick
 }
}
