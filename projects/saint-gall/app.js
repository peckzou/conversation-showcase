import {explorer} from './explorer.js'
import * as T from 'three'
const r=new T.WebGLRenderer({antialias:true}),s=new T.Scene,c=new T.PerspectiveCamera(70,1,.035,70),el=r.domElement
document.body.append(el)
function resize(){r.setPixelRatio(Math.min(devicePixelRatio,1.65));r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}
onresize=resize;resize()
s.background=new T.Color(0x382115);s.fog=new T.FogExp2(0x976846,.015)
let seed=531;const pi=Math.PI,cos=Math.cos,sin=Math.sin,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),load=f=>new T.TextureLoader().load(f)
function texture(n,draw){
 let a=document.createElement('canvas');a.width=a.height=n;draw(a.getContext('2d'),n)
 return new T.CanvasTexture(a)
}
function mat(map,repeat=1){
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeat,repeat);map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:.55})
}
const wood=mat(load('wood.jpg')),gold=new T.MeshStandardMaterial({color:0xc9a570,metalness:.35,roughness:.27}),dark=new T.MeshStandardMaterial({color:0x492316}),cream=new T.MeshStandardMaterial({color:0xffe7cb}),glass=new T.MeshBasicMaterial({color:0xfff6d9})
const books=mat(load('bindings.jpg'))
const floorMat=mat(texture(1024,g=>{
 g.translate(512,512)
 for(let i=0;i<16;i++){
 for(let side of [-1,1]){
 g.save();g.scale(1,side)
 for(let [a,b,d,col] of [[0,760,760,i%2?'#b47746':'#ce9258'],[0,430,150,side>0?'#d19859':'#92582d']]){
 g.beginPath();g.moveTo(a,0);g.lineTo(b,0);g.lineTo(d*cos(pi/16),d*sin(pi/16));g.closePath();g.fillStyle=col;g.fill();g.strokeStyle='#643417';g.stroke()}
 g.restore()}
 g.rotate(pi/8)}
 for(let i=0;i<50000;i++){g.fillStyle=rand()<.5?'#40110022':'#fffaac22';g.fillRect(rand()*1024-512,rand()*1024-512,rand()*64,1)}
 for(let j=0;j<64;j++){
 g.save();g.rotate(j*pi/32)
 g.fillStyle=j%2?'#54291666':'#ffdd9a33'
 g.beginPath();g.moveTo(416,0);g.lineTo(458,-22);g.lineTo(490,0);g.lineTo(458,22);g.fill();g.restore()
 }
 for(let i=0;i<21;i++){let y=-512+i*51
 g.fillStyle='#37170955';g.fillRect(-512,y,1024,1.3)
 for(let j=-1;j<=1;j++)g.fillRect(j*370+rand()*230,y,1,51)}
 g.strokeStyle='#65341b';g.lineWidth=7;g.strokeRect(-505,-505,1010,1010)
}));floorMat.map.repeat.set(2,4);floorMat.roughness=.43
floorMat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wp=(modelMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader='varying vec3 wp;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float x=abs(wp.x),z=wp.z;
 float win=exp(-pow(abs(mod(z+4.64,6.96)-3.48)*.93,2.));
 float edge=1.-.69*smoothstep(3.,5.25,x);
 float lit=win*smoothstep(.3,4.,x);
 float under=exp(-pow(abs(x-3.45)*1.76,2.))*max(max(exp(-pow(abs(z+7.6)*.9,4.)),exp(-pow(abs(z+3.8)*.9,4.))),max(exp(-pow(abs(z-.1)*.9,4.)),exp(-pow(abs(z-5.8)*.9,4.))));
 outgoingLight*=edge*(.82+lit*1.2)*(1.-.76*under)*(1.-.73*smoothstep(8.,11.,abs(z)));
 outgoingLight+=vec3(.13,.102,.067)*lit;
 #include <opaque_fragment>`)
}
const cube=new T.BoxGeometry,cy=new T.CylinderGeometry(1,1,1,12),groups=new Map,obj=new T.Object3D
let X=0,Z=0,A=0
function part(geo,m,x,y,z,w,h,d,a=0){
 let key=geo.uuid+m.uuid
 if(!groups.has(key))groups.set(key,[geo,m,[]])
 obj.position.set(X+x*cos(A)+z*sin(A),y,Z+z*cos(A)-x*sin(A));obj.rotation.set(0,A+a,0);obj.scale.set(w,h,d);obj.updateMatrix();groups.get(key)[2].push(obj.matrix.clone())
}
const thin=new T.CylinderGeometry(1,1,1,5,1,false);const box=(...a)=>part(cube,...a),post=(m,x,y,z,w,h)=>part(w<.05?thin:cy,m,x,y,z,w,h,w)
function mesh(geo,m,x,y,z){let o=new T.Mesh(geo,m);s.add(o);o.position.set(x,y,z);return o}
let floor=mesh(new T.PlaneGeometry(12,24),floorMat,0,0,0);floor.rotation.x=-pi/2
const vertical=wood.clone();vertical.map=wood.map.clone();vertical.map.rotation=pi/2;vertical.map.needsUpdate=true;vertical.roughness=.38;vertical.color.set(0xd2b59b);const walnut=wood.clone();walnut.color.set(0x995d43)
const brass=gold.clone();brass.color.set(0xc79853)
const sphere=new T.SphereGeometry(1,10,7)
function bead(m,x,y,z,w,h=w,d=w){part(sphere,m,x,y,z,w,h,d)}
function carving(x,y,z,size,m=gold){
 for(let i=0;i<8;i++){
 let a=i*pi/4
 bead(m,x+size*cos(a),y+size*sin(a),z,size*.48,size*.51,size*.36)}
 bead(brass,x,y,z+.018,size*.78)
}
function capital(x,y,z){
 for(let [h,a] of [[-.19,.155],[-.15,.17],[.02,.193],[.09,.219]])post(gold,x,y+h,z,a,.036)
 for(let i=-2;i<=2;i++){
 let a=i*.65;bead(brass,x+.166*sin(a),y-.05,z+.166*cos(a),.061,.115,.057)}
 for(let i of [-1,1])carving(x+i*.131,y+.023,z+.14,.057)
 box(wood,x,y+.14,z,.48,.075,.46)
}
function curve(points,radius,m){
 const p=points.map(([x,y,z])=>new T.Vector3(X+x*cos(A)+z*sin(A),y,Z+z*cos(A)-x*sin(A)))
 mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),Math.max(12,p.length*2),radius,7),m,0,0,0)
}
const curtain=mat(texture(512,g=>{
 for(let x=0;x<512;x++){
 let a=209+23*cos(x*.19)+10*cos(x*.38)
 g.fillStyle='rgb('+a+','+(a-1)+','+(a-16)+')';g.fillRect(x,0,1,512)}
}));curtain.emissive.set(0x716956)
const bookMats=Array.from({length:6},(_,i)=>{
 let m=books.clone();m.map=books.map.clone();m.map.offset.x=i*.15;m.map.repeat.x=i%2?-.82:.85;m.map.needsUpdate=true;m.color.set([0xc0a895,0xf5d9c3,0xe0c0a2,0xbaa598,0xf0e9d3,0xd7b59a][i]);return m})
// Bend every shelf and its mouldings around the same centreline.
function bow(depth){
 let geo=new T.BoxGeometry(1,1,1,16,1,1),p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+depth*cos(p.getX(i)*pi))
 geo.computeVertexNormals();return geo
}
const shapes={}
function curved(m,x,y,z,w,h,d,b){
 let key=b+'/'+d
 part(shapes[key]??=bow(b/d),m,x,y,z,w,h,d)
}
const leathers=[0x643625,0x38251e,0x584033,0x87412b,0x403529,0x97653b,0x5a3020,0x311e19,0xad825a].map(color=>new T.MeshStandardMaterial({color,roughness:.57}))
const tooling=gold.clone();tooling.color.set(0xb88d53)
const titleMat=new T.MeshStandardMaterial({color:0x491a12})
const lettering=mat(texture(256,g=>{
 g.fillStyle='#391d15';g.fillRect(0,0,256,256);g.fillStyle='#e6be7b';g.textAlign='center'
 g.font='bold 44px Georgia';g.fillText('HIST.',128,75);g.fillText('SACRA',128,137);g.font='36px Georgia';g.fillText('TOM. II',128,204)
}))
function volumes(x,y,b){
 for(let j=0;j<8;j++){
 let u=-.974,base=y+.022+j*.36
 while(u<.947){
 let w=Math.min(.979-u,.042+rand()*.046),h=.245+rand()*.083
 let mid=u+w/2,z=.355+rand()*.043+b*cos(mid*pi/pitch),a=Math.atan(b*pi/pitch*sin(mid*pi/pitch))
 let leather=leathers[Math.floor(rand()*leathers.length)]
 function strip(m,v,d,W,H,D){box(m,x+mid+d*sin(a),base+v,z+d*cos(a),W,H,D,a)}
 strip(leather,h/2,-.054,w-.001,h,.115)
 part(thin,leather,x+mid,base+h/2,z,w*.49,h,.017,a)
 let label=rand()<.52
 if(label)strip(rand()<.5?titleMat:lettering,h*.73,.017,w*.8,h*.19,.002)
 for(let v of [.085,.18,.61,.845,.94])strip(rand()<.48?tooling:leather,v*h,.017,w*.81,.004,.004)
 if(rand()<.69)strip(cream,.04,.017,w*.54,.021,.002)
 if(rand()<.42)strip(tooling,.423*h,.018,w*.15,.011,.002)
 u+=w+.0015
 }
 }
}

const pitch=2.32
for(let side=0;side<4;side++){
 A=side*pi/2;let n=side%2?10:5
 X=-(side%2?5.65:11.48)*Math.round(sin(A));Z=-(side%2?5.65:11.48)*Math.round(cos(A))
 box(dark,0,4,-.56,n*pitch+.2,8.1,.24)
 for(let i=0;i<n;i++){
 let x=(i-(n-1)/2)*pitch,win=side%2&&[1,4,7].includes(i),door=!(side%2)&&i===2,b=win||door?0:(i%3===2?.37:.105)
 for(let level of [0,4]){
 let y=level+.34
 if(win){
 box(curtain,x,y+1.39,-.31,1.86,2.6,.09)
 for(let k of [-1,1])box(cream,x+k*.91,y+1.43,-.01,.09,2.8,.79)
 box(wood,x,y+.12,.04,1.8,.46,.76)
 box(wood,x,y+.35,.04,1.95,.06,.85)
 curve(Array.from({length:17},(_,j)=>[x+.9*cos(j*pi/16),y+2.34+.29*sin(j*pi/16),.32]),.064,walnut)
 box(walnut,x,y+2.87,.13,2.29,.4,.5)
 }else if(door&&!level){
 box(walnut,x,1.66,0,2.32,3.35,.45)
 for(let k of [-1,1]){
 box(dark,x+.46*k,1.48,.24,.91,2.96,.12)
 for(let yy of [.67,2.05]){
 box(wood,x+.46*k,yy,.31,.76,1.19,.07)
 box(walnut,x+.46*k,yy,.36,.65,1.07,.045)}
 bead(gold,x+k*.118,1.26,.41,.05)}
 }else{
 if(side===1&&!level&&[2,3,5].includes(i)){curved(dark,x,y+1.44,.16,pitch,2.88,.17,b);volumes(x,y,b)}else curved(bookMats[(i+side+level)%6],x,y+1.44,.23,pitch,2.88,.19,b)
 for(let j=0;j<=8;j++)curved(j%4?walnut:wood,x,y+j*.36,.36,pitch,.042,.18,b)
 curved(wood,x,y-.168,.2,pitch,.34,.59,b)
 curved(walnut,x,y-.29,.28,pitch,.08,.63,b)
 }
 if(i||side%2){
 let u=x-pitch/2
 box(walnut,u,y+1.46,.24,.37,3.03,.48)
 post(vertical,u,y+1.41,.51,.158,2.84)
 for(let [j,r] of [[0,.193],[.058,.18],[.123,.16]])post(j===0?wood:gold,u,y+j,.51,r,.044)
 box(wood,u,y-.16,.46,.45,.37,.51)
 capital(u,y+2.82,.51)
 }
 for(let [h,d,v,m] of [[3.08,.63,.17,wood],[3.2,.77,.055,walnut],[3.28,.84,.1,wood],[3.36,.89,.037,brass]])curved(m,x,y+h,.18,pitch,v,d,b)
 }
 // Match the landing and leave the four corners open for the gallery circuit.
 const wave=t=>side%2?2.23-.18*cos((t-1)*2*pi/3):2.12
 for(let j=0;j<10;j++){
 let t=i-.5+(j+.5)/10,u=x+((j+.5)/10-.5)*pitch,z=wave(t),a=-Math.atan((wave(t+.05)-wave(t-.05))*10/pitch)
 box(walnut,u,3.86,z/2,.234,.27,z)
 box(wood,u,3.999,z/2,.231,.016,z)
 if(side%2?Math.abs(u)>9.36:Math.abs(u)>3.46)continue
 const gap=side===0&&Math.abs(u-1.9)<.745
 for(let [y,h,d,m] of [[3.81,.26,.14,wood],[3.665,.065,.19,walnut],[3.96,.08,.18,wood],[4.89,.083,.144,wood],[4.83,.037,.116,dark]]){
  if(!gap||y<4)box(m,u,y,z,.266,h,d,a)
 }
 if(gap)continue
 if(j%5===0){
 box(wood,u,4.4,z,.116,.88,.12)
 for(let h of [4.09,4.59,4.67])post(brass,u,h,z,.086,.039)
 bead(wood,u,4.39,z,.108,.17,.108)
 }else post(walnut,u,4.41,z,.018,.86)
 }
 if(!win&&i%2===0){post(dark,x,3.57,1.02,.055,.135);post(glass,x,3.49,1.02,.04,.019)}
 }
}
A=X=Z=0
// Shallow coved vault and shaped plaster frames
const carpet=new T.MeshStandardMaterial({color:0x872e1f,roughness:.93})
for(let j=0;j<24;j++){
 const z=-2.4-(j+.5)*.29,y=(j+1)/6
 box(walnut,1.9,y/2,z,1.5,y,.291)
 box(wood,1.9,y-.025,z+.016,1.56,.05,.32)
 box(carpet,1.9,y+.005,z+.014,.99,.011,.32)
 box(carpet,1.9,y-.08,z+.177,.99,.17,.008)
 for(let side of [-1,1]){
  let x=1.9+side*.712
  box(gold,1.9+side*.448,y+.012,z+.016,.016,.006,.32)
  post(wood,x,y+.413,z,.034,.87)
  bead(wood,x,y+.3,z,.058,.121,.058)
  post(brass,x,y+.57,z,.048,.039)
  if(j%6===0||j===23){
   box(wood,x,y+.37,z,.122,1.03,.122)
   bead(gold,x,y+.924,z,.086)
  }
 }
}
for(let x of [1.188,2.612]){
 for(let [h,radius,m] of [[.925,.063,wood],[.842,.018,brass],[.024,.088,walnut]]){
  curve([[x,h,-2.4],[x,h+2,-5.88],[x,h+4,-9.36]],radius,m)
 }
}
const vaultY=(x,z)=>9.18-1.44*Math.pow(x/5.78,6)-1.34*Math.pow(z/11.7,12)
const plaster=mat(texture(512,g=>{
 g.fillStyle='#edd5bb';g.fillRect(0,0,512,512)
 for(let i=0;i<24000;i++){g.fillStyle='#ab67531a';g.fillRect(rand()*512,rand()*512,rand()*7,rand()*5)}
}),5)
const pink=plaster.clone();pink.color.set(0xedb7aa)
let vault=new T.PlaneGeometry(12,24,96,150),vp=vault.attributes.position
for(let i=0;i<vp.count;i++)vp.setZ(i,-vaultY(vp.getX(i),vp.getY(i)))
vault.computeVertexNormals();mesh(vault,plaster,0,0,0).rotation.x=pi/2
let paintings=['fresco.jpg','fresco2.jpg','side.jpg','vault.jpg'].map(f=>mat(load(f)))
function panel(x,z,w,h,m,lobes){
 
 function xy(a,r){
 let k=r*(1+.055*cos(lobes*a)-.023*cos(2*lobes*a)+.014*cos(22*a))
 let u=x+w*k*cos(a),v=z+h*k*sin(a)
 return [u,vaultY(u,v)-.054,v]}
 // triangulate from concentric rings to follow the vault
 let v=[],uv=[],indices=[]
 for(let j=0;j<=10;j++)for(let i=0;i<=128;i++){
 let a=i*pi/64,r=j/10,l=v.length/3
 v.push(...xy(a,r));uv.push(.5+.495*r*cos(a),.5+.495*r*sin(a))
 if(i&&j)indices.push(l-130,l,l-129,l-130,l-1,l)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();mesh(g,m,0,0,0)
 for(let [offset,rad,material] of [[0,.044,cream],[.061,.049,pink],[.123,.024,brass]]){
 curve(Array.from({length:129},(_,i)=>xy(i*pi/64,1+offset/h)),rad,material)}
 for(let i=0;i<lobes;i++){
 let a=(i+.5)*2*pi/lobes,[u,y,v]=xy(a,1+.18/h)
 for(let j=0;j<9;j++)bead(cream,u+.144*cos(j*.7),y-.033,v+.144*sin(j*.7),.078,.07,.078)
 bead(pink,u,y-.052,v,.116,.11,.116)
 }
}
for(let j=-2;j<=2;j++){
 let z=j*4.53
 panel(0,z,3.37,1.99,paintings[[1,3,0,1,3][j+2]],8)
 for(let k of [-1,1])panel(k*4.47,z,.76,1.46,paintings[2],5)
 for(let k of [-1,1])for(let n of [-1,1]){
 let points=[]
 for(let l=0;l<=32;l++){
 let a=l*.29,t=.48*(1-l/36),x=k*(3.31+t*cos(a)),v=z+n*(1.67+t*sin(a))
 points.push([x,vaultY(x,v)-.052,v])}
 curve(points,.044,cream)
 }
}
const globe=mesh(new T.SphereGeometry(.91,80,56),mat(load('map.jpg')),0,1.78,2)
globe.rotation.z=.32;globe.material.roughness=.39
ring(.95,.038,gold,0,1.78,2,false).rotation.y=.48
ring(1.08,.09,wood,0,1.78,2)
for(let v of [1,1.15])ring(v,.023,gold,0,1.85,2)
ring(.38,.022,gold,0,2.84,2)
post(gold,0,2.74,2,.04,.24)
for(let i=0;i<8;i++){
 let a=i*pi/4,x=cos(a),z=sin(a)
 post(wood,x,.98,2+z,.047,1.55)
 for(let y of [.23,.39,1.53,1.66])post(gold,x,y,2+z,.084,.08)
 box(wood,x*.5,.23,2+z*.5,1.2,.1,.12,-a)
}
ring(1,.07,gold,0,.36,2)
globe.rotation.y=-1.17
// Engraved horizon scale, meridian and openwork cradle
const dial=texture(1536,(g,n)=>{
 g.translate(n/2,n/2)
 g.fillStyle='#e6c58b';g.fillRect(-768,-768,n,n)
 for(let i=0;i<360;i++){
 g.fillStyle='#5d3524';g.fillRect(-1,632,2,i%5===0?35:16)
 if(i%10===0){
 g.fillStyle=i%20?'#7d2e19':'#424e3c';g.beginPath();g.ellipse(0,717,56,26,0,0,2*pi);g.fill()
 g.fillStyle='#ffe5a6';g.font='bold 31px Georgia';g.textAlign='center';g.fillText(i+'°',0,726)}
 g.rotate(pi/180)
 }
 for(let v of [627,667,676,750,759]){
 g.beginPath();g.arc(0,0,v,0,2*pi);g.strokeStyle='#49231b';g.lineWidth=4;g.stroke()}
})
let face=mesh(new T.RingGeometry(.973,1.205,144),mat(dial),0,1.875,2)
face.rotation.x=-pi/2
for(let rad of [.976,1.2])ring(rad,.014,gold,0,1.876,2)
for(let j=0;j<8;j++){
 let a=j*pi/4
 let radial=(r,y)=>[r*cos(a),y,2+r*sin(a)]
 curve([radial(.13,.31),radial(.56,.61),radial(.98,1.42),radial(1.09,1.76)],.034,gold)
 for(let n=0;n<4;n++){
 let r=.56+.116*n
 bead(brass,...radial(r,.56+.194*n),.058)}
 bead(gold,...radial(1,.28),.096,.145,.096)
}
for(let h of [.1,.19,.29,.47])post(walnut,0,h,2,.42-h*.42,.13)
for(let j=0;j<8;j++){
 let a=j*pi/4
 let pole=t=>[1.75*cos(t),.96,2+1.75*sin(t)]
 let [x,y,z]=pole(a)
 post(walnut,x,.47,z,.034,.9);post(dark,x,.023,z,.176,.044);post(brass,x,.08,z,.081,.097)
 bead(gold,x,.96,z,.07)
 let [u,,v]=pole(a+pi/4)
 curve([[x,.91,z],[(x+u)/2,.63,(z+v)/2],[u,.91,v]],.022,cream)
}
for(let side of [-1,1])for(let i of [-7.6,-3.8,.1,5.8]){
 X=side*3.45;Z=i;A=-side*pi/2
 for(let x of [-.91,.91])for(let z of [-.37,.37]){
 post(wood,x,.47,z,.041,.93);post(gold,x,.09,z,.049,.04);bead(walnut,x,.71,z,.056,.115,.056)}
 box(vertical,0,.92,0,2.12,.16,.99)
 box(dark,0,1,0,2,.026,.91)
 for(let k of [-1,1]){
 box(wood,k*1.015,1.08,0,.064,.19,.98)
 box(vertical,0,1.08,k*.457,2.07,.19,.064)
 for(let p of [-1,1]){
 box(cream,k*.482+p*.178,1.05,0,.35,.062,.54)
 for(let j=0;j<11;j++)box(walnut,k*.482+p*.178,1.083,.17-j*.034,.222,.002,.008)
 }}
 mesh(new T.BoxGeometry(.91,.009,2),new T.MeshPhongMaterial({transparent:true,opacity:.13,shininess:80}),X,1.175,Z)
}
A=X=Z=0
for(let side of [-1,1]){
 let z=side*10.91
 let o=mesh(new T.CircleGeometry(.72,48),paintings[2],0,4.45,z);o.scale.y=1.28;o.rotation.y=side===1?pi:0
 for(let a of [.73,.81])ring(a,.063,gold,0,4.45,z,false).scale.y=1.28
 for(let j=0;j<32;j++)carving(.83*cos(j*pi/16),4.45+1.07*sin(j*pi/16),z,.049)
}
for(let [geo,m,list] of groups.values()){
 let batch=new T.InstancedMesh(geo,m,list.length);list.forEach((v,i)=>batch.setMatrixAt(i,v));s.add(batch)
}
s.add(new T.HemisphereLight(0xf1f2ff,0xffd9ba,.48))
for(let z of [-9,-4,2,8]){
 let light=new T.PointLight(0xffddb0,36,12);light.position.set(z===2?-2:1.6,4.9,z);s.add(light)
}
for(let z of [-8,-1,6]){
 let l=new T.PointLight(0xffefda,24,8);l.position.set(-3,2,z);s.add(l)
}
let shade=texture(256,g=>{let b=g.createRadialGradient(128,128,4,128,128,128);b.addColorStop(0,'#1b0900dd');b.addColorStop(1,'#19080000');g.fillStyle=b;g.fillRect(0,0,256,256)})
let shadow=mesh(new T.PlaneGeometry(5.6,5.6),new T.MeshBasicMaterial({map:shade,transparent:true}),0,.01,2);shadow.rotation.x=-pi/2
for(let j=0;j<8;j++){
 let a=j*pi/4
 for(let rad of [1,1.75]){
 let disk=mesh(new T.PlaneGeometry(.87,.61),shadow.material,rad*cos(a),.015,2+rad*sin(a))
 disk.rotation.x=-pi/2
 }}
const readingLamp=new T.PointLight(0xffdb9d,3.7,3.85);readingLamp.position.set(-4,2.95,3.83);s.add(readingLamp)
const views=[null,[2.15,1.54,7.75,-.19,.195],(c.aspect<.85?[-1.82,2,5.33,.5,-.06]:[-1.15,1.92,4.12,.5,-.06]),[0,2,0,0,1.55],[3.53,5.25,8,-.41,.03],[-3.72,1.73,3.76,-1.41,.055]]
const route=[[-2.52,1.64,9,.24,.04],[-2,1.68,5.7,.46,.06],views[2],[-2.14,1.76,2.15,1.48,.21],[-1.5,1.9,.1,1.25,1.46],views[3]]
let pos=views[1].slice(),dest=pos.slice(),tour=-1,last=performance.now(),spin=false,keys={},touch=new Map,dist,drag,moved
const btn=[...document.querySelectorAll('nav button')],hint=document.querySelector('p')
const player=explorer(s,c,shadow.material),mode=document.querySelector('#mode')
const stairs=document.querySelector('#stairs')
stairs.onclick=()=>player.changeFloor()
function explore(){
 tour=-1;spin=false;keys={};touch.clear();player.mode(true)
 mode.textContent='切换观赏'
 updateHint()
 c.fov=64;c.updateProjectionMatrix()
}
function updateHint(){
 if(player.active)hint.textContent=innerWidth<650?'摇杆移动 · 拖动环视 · 点地面自动走':'WASD 或方向键行走 · 拖动环视 · 点击地面寻路 · Shift 快走'
}
window.addEventListener('resize',updateHint)
mode.onclick=()=>player.active?select(1):explore()
function select(i){
 if(player.active){player.mode(false);mode.textContent='进入探索';keys={};touch.clear()}

 tour=i===0?0:-1;spin=i===2
 btn.forEach((b,k)=>b.classList.toggle('on',k===i));btn[0].textContent=tour<0?'▶ 导览':'Ⅱ 暂停'
 hint.textContent=spin?'拖动球面旋转 · 拖动背景环视':'拖动环视 · 点击地面移动 · 滚轮或双指缩放'
 dest=i>0?views[i].slice():pos.slice()
 if(i===2)dest=c.aspect<.85?[-1.82,2,5.33,.5,-.06]:[-1.15,1.92,4.12,.5,-.06];if(i>=0){dest[3]+=2*pi*Math.round((pos[3]-dest[3])/(2*pi));c.fov=70;c.updateProjectionMatrix()}
}
btn.forEach((b,i)=>b.onclick=()=>select(i===0&&tour>=0?-1:i));explore()
let ray=new T.Raycaster
function hit(e,o){ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),c);return ray.intersectObject(o)[0]}
function zoom(d){if(player.active)return player.zoom(d);c.fov=T.MathUtils.clamp(c.fov+d,32,90);c.updateProjectionMatrix()}
function distance(){let [a,b]=touch.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
el.onpointerdown=e=>{
 el.setPointerCapture(e.pointerId);touch.set(e.pointerId,e);if(tour>=0)select(-1)
 drag=!player.active&&hit(e,globe);moved=0;if(touch.size===2)dist=distance()
}
el.onpointermove=e=>{
 let old=touch.get(e.pointerId);if(!old)return
 let dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;touch.set(e.pointerId,e);moved+=Math.abs(dx)+Math.abs(dy)
 if(touch.size>=2){let d=distance();zoom((dist-d)*.14);dist=d;moved=20;return}
 if(player.active)return player.turn(dx,dy)
 if(drag){globe.rotation.y+=dx*.009;globe.rotation.x+=dy*.009;spin=false}
 else{dest[3]-=dx*.004;dest[4]=T.MathUtils.clamp(dest[4]+dy*.004,-1.52,1.56)}
}
function walk(x,z){
 if(Math.hypot(x,z-2)<1.88)return
 dest[0]=T.MathUtils.clamp(x,-2.84,2.84);dest[2]=T.MathUtils.clamp(z,-9.8,9.8)
}
el.onpointerup=e=>{
 touch.delete(e.pointerId)
 if(moved<6&&!touch.size){
 if(player.active){hit(e,floor)
 const pt=new T.Vector3()
 const deck=player.upper?4:0
 const plane=new T.Plane(new T.Vector3(0,1,0),-deck)
 if(ray.ray.intersectPlane(plane,pt))player.go(pt);return}
 if(drag)select(2)
 else{let h=hit(e,floor);if(h){select(-1);walk(h.point.x,h.point.z);dest[1]=1.68;dest[4]=0}}
 }}
el.onpointercancel=e=>touch.delete(e.pointerId)
el.onwheel=e=>zoom(e.deltaY*.04)
onkeydown=e=>{keys[e.code]=1;if(tour>=0)select(-1)};onkeyup=e=>keys[e.code]=0;onblur=()=>keys={}
function frame(now){
 let dt=Math.min(.5,(now-last)/1000);last=now
 if(player.active){player.tick(dt,keys);if(stairs.textContent!==player.label)stairs.textContent=player.label;r.render(s,c);requestAnimationFrame(frame);return}
 if(tour>=0){
 tour+=dt;let t=Math.min(4.9999,tour/4),i=Math.floor(t),u=t-i
 dest=route[i].map((v,k)=>T.MathUtils.lerp(v,route[i+1][k],u*u*(3-2*u)))
 if(tour>=20)select(3)
 }
 let a=pos[3],f=(keys.KeyW||0)-(keys.KeyS||0),b=(keys.KeyD||0)-(keys.KeyA||0)
 if((f||b)&&Math.abs(dest[0])>2.85){dest[0]=Math.sign(dest[0])*2.84;dest[1]=1.68}
 if(f||b)walk(dest[0]+dt*3*(sin(a)*f+cos(a)*b),dest[2]+dt*3*(-cos(a)*f+sin(a)*b))
 pos=pos.map((v,k)=>T.MathUtils.damp(v,dest[k],k<3?3:8,dt))
 c.position.set(...pos.slice(0,3));c.rotation.set(pos[4],-pos[3],0,'YXZ')
 if(spin||tour>=0)globe.rotation.y+=dt*.19
 r.render(s,c);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
function ring(rad,t,m,x,y,z,flat=true,scale=1){
 let o=mesh(new T.TorusGeometry(rad,t,10,96),m,x,y,z);if(flat)o.rotation.x=pi/2;o.scale.x=scale;return o
}
