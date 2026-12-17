const canvas=document.querySelector('canvas'),g=canvas.getContext('2d'),scene=canvas.parentNode
const {sin,cos,PI}=Math,tau=2*PI
let w,h,scale,look=0,tilt=0,lastAction=-10,act=0,now=0
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
function resize(){
 w=scene.clientWidth;h=scene.clientHeight
 const ratio=Math.min(devicePixelRatio||1,2)
 canvas.width=w*ratio;canvas.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0)
 scale=Math.min(h/446,w/510)
}
new ResizeObserver(resize).observe(scene);resize()
scene.onpointermove=e=>{const r=scene.getBoundingClientRect();look=(e.clientX-r.left)/w-.5}
scene.onpointerleave=()=>look=0
function ellipse(x,y,rx,ry,color,angle=0){
 g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);g.fillStyle=color;g.fill()
}
function grad(x,y,r,colors){
 let a=g.createRadialGradient(x,y,0,x,y,r)
 colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
}
function stroke(points,width,color){
 g.beginPath();g.moveTo(...points[0]);g.bezierCurveTo(...points[1],...points[2],...points[3])
 g.lineCap='round';g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
const bubbles=Array.from({length:29},(_,i)=>[Math.random(),Math.random(),i%4===0?6+Math.random()*6:1+Math.random()*2,8+Math.random()*19])
function arm(x,y,end,lift,thick,front){
 let p=[[x,y],[x+end*.21,y+48],[x+end*.95,y+69],[x+end,y+lift]]
 const shade=g.createLinearGradient(0,y-10,0,y+65)
 ;(front?['#fc8169','#ff9d76','#f86863','#b33a64']:['#d8495e','#e8545b','#ba3953','#922f61']).forEach((c,i)=>shade.addColorStop(i/3,c))
 stroke(p,thick+2,'#b8436180');stroke(p,thick,shade)
 g.save();g.translate(0,-thick*.28);stroke(p,thick*.15,'#ffcec04a');g.restore()
 for(let i=0;i<3;i++)ellipse(x+end-(i*6+2)*Math.sign(end),y+lift+i*7+1,3.4,2.9,'#ffd4ac')
}
function octopus(t,age){
 const sleep=data.sleep,play=act===2&&age<3,petting=act===4&&age<2,eat=act===1&&age<2.3
 const pulse=play?sin(age/3*PI):0,bob=sleep?32:sin(t*1.7)*6
 g.save();g.translate(w*.5,h*.82);g.scale(scale,scale*.17)
 ellipse(0,0,149,120,grad(0,0,144,['#073c6999','#087e9166','#097d8a00']));g.restore()
 g.save();g.translate(w*.5+sin(5*age)*pulse*48*scale,h*.486+(bob-30*pulse)*scale)
 g.scale(scale,scale);g.rotate(.047*sin(t*1.47)+tilt*.16+pulse*.15*sin(age*6))
 for(const k of [-1,1]){
 arm(k*65,43,k*81,-1+sin(t*2+k)*11,34,false)
 arm(k*50,49,k*57,34+cos(t*2+k)*7,41,false)
 arm(k*23,51,k*48,49+sin(t*2+k)*5,39,true)
 }
 g.save();g.scale(1,sleep?.87:1)
 ellipse(0,-7,102,100,grad(-31,-58,160,['#ffdaa6','#ffa577','#ff8168','#f4505a','#ac345e']))
 ellipse(-46,-72,21,8,'#fff9d589',-.55);ellipse(-68,-54,5,4,'#fff6d39c')
 for(let k of [-1,1]){
 for(let [x,y,size] of [[80,-40,6],[71,-50,3],[83,-26,3]])ellipse(k*x,y,size*.8,size,'#ffdcb781')
 ellipse(k*63,22,23,14,'#ff5471ad')
 for(let i=0;i<3;i++)ellipse(k*(55+i*6),24,1.6,3.8,'#ffc499',.32)
 const x=k*41,y=-1
 if(sleep||petting||t%4.2>4.06){
 const a=sleep?10:-16;stroke([[x-15,y+4],[x-8,y+a],[x+8,y+a],[x+15,y+4]],5,'#54223b')
 }else{
 ellipse(x,y,18,22,'#ffe2bb');ellipse(x+tilt*6,y,16.5,21,grad(x,y-11,30,['#422742','#16142e','#794242']))
 ellipse(x-5+tilt*6,y-9,5.8,6.2,'white');ellipse(x+6+tilt*6,y+6,2.8,2.8,'#fffbea')
 }
 }
 if(sleep||eat)ellipse(0,22,6,eat?5+4*sin(age*15):5,'#712e46')
 else{g.fillStyle='#69263c';g.beginPath();g.moveTo(-15,18);g.quadraticCurveTo(0,22,15,18);g.bezierCurveTo(13,45,-13,45,-15,18);g.fill();ellipse(0,32,8,4,'#ff98a2')}
 g.restore()
 for(let k of [-1,1])arm(k*26,64,k*11,35+cos(3*t+k)*6,45,true)
 g.restore()
 if(sleep){g.font='bold 22px system-ui';g.fillStyle='white';g.fillText('z Z',w*.5+88*scale,h*.39+sin(t*2)*5)}
 if(play||eat){
 const px=w*.5+scale*(play?sin(age*5)*145:145*Math.max(0,1-age/1.6)),py=h*.486+scale*(play?5-86*Math.abs(cos(age*5)):22-60*Math.max(0,1-age/1.6))
 g.save();g.translate(px,py);g.scale(scale,scale)
 if(play){ellipse(0,0,28,28,grad(-10,-10,40,['#fff9be','#ffd454','#ff802c']));stroke([[-24,-12],[-4,-8],[4,8],[24,12]],6,'#fff9db')}
 else if(age<1.65){ellipse(0,0,15,12,'#ffd67d');ellipse(15,0,7,11,'#ef9956');ellipse(-6,-2,2,2,'#563021')}
 g.restore()
 }
}
function draw(ms){
 now=ms/1000;let t=reduced.matches?1:now
 tilt+=((reduced.matches?0:look)-tilt)*.07
 g.clearRect(0,0,w,h)
 for(let [u,v,r,speed] of bubbles){
 const x=u*w+sin(t*.7+v*10)*9,y=h+20-(v*(h+40)+t*speed)%(h+40)
 ellipse(x,y,r,r,'#baffff33');g.lineWidth=1;g.strokeStyle='#d9ffff87';g.stroke();ellipse(x-r*.4,y-r*.43,r*.21,r*.12,'#fff')
 }
 octopus(t,reduced.matches?10:now-lastAction)
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
