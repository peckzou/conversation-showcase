const garden=document.querySelector('.scene'),photos=Array.from(garden.querySelectorAll('img'))
let sceneTimer,current=0,stroke=null
function showScene(n){
 clearTimeout(sceneTimer)
 current=n
 photos.forEach((p,i)=>{p.classList.toggle('visible',i===n);p.setAttribute('aria-hidden',i!==n)})
 Array.from(actions.children).forEach((b,i)=>b.classList.toggle('current',i===n-1))
 if(n===1||n===2)sceneTimer=setTimeout(()=>showScene(0),4600)
}
function initGarden(){
 showScene(data.sleep?3:0)
 for(let i=0;i<10;i++){
  const dot=document.createElement('span')
  dot.className='spark';dot.style.cssText='left:'+(i%2===0?6+Math.random()*19:76+Math.random()*20)+'%;top:'+(28+Math.random()*58)+'%;animation-delay:-'+Math.random()*3+'s'
  garden.append(dot)
 }
 const pet=$('#pet')
 pet.onpointerdown=e=>{
  if(data.sleep||!e.isPrimary)return
  pet.setPointerCapture(e.pointerId)
  stroke={x:e.clientX,y:e.clientY,dist:0}
 }
 pet.onpointermove=e=>{
  if(!stroke)return
  stroke.dist+=Math.hypot(e.clientX-stroke.x,e.clientY-stroke.y)
  stroke.x=e.clientX;stroke.y=e.clientY
  if(stroke.dist<28)return
  stroke.dist=0
  const r=garden.getBoundingClientRect(),f=document.createElement('span')
  f.className='float trail';f.innerHTML=icons.heart
  f.style.left=(e.clientX-r.left)+'px';f.style.top=(e.clientY-r.top)+'px'
  garden.append(f);setTimeout(()=>f.remove(),900)
 }
 pet.onlostpointercapture=pet.onpointercancel=()=>{stroke=null}
 $('#camera').onclick=async()=>{
  const photo=photos[current],name=data.name,day=$('#days').textContent
  try{
   await photo.decode()
   const c=document.createElement('canvas'),ctx=c.getContext('2d')
   c.width=1536;c.height=1176;ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(photo,0,0,1536,1024)
   ctx.fillStyle='#164d39';ctx.font='bold 50px system-ui';ctx.fillText(name,60,1118,590)
   ctx.textAlign='right';ctx.font='34px system-ui';ctx.fillText(day+'   ·   '+new Date().toLocaleDateString('zh-CN')+'    /    Minest',1476,1114)
   const link=document.createElement('a');link.download=name+'-'+photo.alt+'.jpg';link.href=c.toDataURL('image/jpeg',.94);link.click()
   toast('已生成纪念照')
  }catch{toast('照片生成失败，请再试一次')}
 }
}
