import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const model=new T.Group(),mill=new T.Group(), lamps=[]
model.name='Bamboo House';mill.name='Hand mill';model.add(mill)
let seed=9
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const wall=0xc1d19e,cream=0xfff4da,stone=0xe2d4bd,slate=0x53505a,metal=0x534a41,cedar=0xb8784c,oak=0xcf9460,dark=0x815139,bam=0xd4bd6d,leaf=0x93aa56,pot=0xad593f,glass=0x80939a,lit=0xffdf97
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,8,5),rod=new T.CylinderGeometry(1,1,1,12),o=new T.Object3D,edges=new Map()
let origin=new T.Matrix4(),parent=model,batches=new Map(),lines=[],name
function flush(next){
 if(batches.size){
 const group=new T.Group();group.name=name;parent.add(group)
 for(let [kind,list] of batches){
 let geo=mergeGeometries(list),m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
 let mesh=new T.Mesh(geo,m);mesh.name=kind;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 if(kind==='window'||kind==='lamp')lamps.push([m,kind])
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(lines,3))
 let ink=new T.LineSegments(geo,new T.LineBasicMaterial({color:0x36241d,transparent:true,opacity:.54,depthWrite:false}))
 ink.name='Ink';group.add(ink)
 }
 name=next;lines=[];batches=new Map()
}
function side(n,x,y,z){origin.makeRotationY(n*Math.PI/2).setPosition(x,y,z)}
function put(g,col,x,y,z,w,h,d,ink=true,rot=null){
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,0,0)
 if(rot)o.quaternion.copy(rot)
 o.updateMatrix();let mat=o.matrix.clone().premultiply(origin)
 let geo=g.clone().applyMatrix4(mat),c=new T.Color(col),colors=[]
 for(let i=0;i<geo.attributes.position.count;i++)colors.push(c.r,c.g,c.b)
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const kind=col===glass?'window':col===lit?'lamp':'Structure'
 if(!batches.has(kind))batches.set(kind,[])
 batches.get(kind).push(geo)
 if(ink){
 if(!edges.has(g))edges.set(g,new T.EdgesGeometry(g,26).attributes.position)
 const e=edges.get(g),p=new T.Vector3()
 for(let i=0;i<e.count;i++){p.fromBufferAttribute(e,i).applyMatrix4(mat);lines.push(p.x,p.y,p.z)}
 }
}
const box=(...args)=>put(cube,...args),cyl=(c,x,y,z,r,h,ink=true)=>put(rod,c,x,y,z,r,h,r,ink),orb=(c,x,y,z,w,h,d)=>put(ball,c,x,y,z,w,h,d,false)
function pole(c,a,b,r,ink=false){
 let A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),p=A.lerp(B,.5)
 put(rod,c,p.x,p.y,p.z,r,v.length(),r,ink,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
}
function plant(x,y,z,s=1){
 cyl(pot,x,y+.135*s,z,.15*s,.27*s);cyl(dark,x,y+.25*s,z,.17*s,.05*s)
 for(let i=0;i<11;i++){
 let a=i*2.4
 orb([leaf,0x778e45,0xb6bf61][i%3],x+.17*s*Math.cos(a),y+(.37+rnd()*.25)*s,z+.17*s*Math.sin(a),.131*s,.17*s,.129*s)
 }
}
function bamboo(x,y,z,s){
 for(let i=0;i<6;i++){
 let X=x+(rnd()-.5)*.88,Z=z+(rnd()-.5)*.83,h=s*(.53+rnd()*.47),t=rnd()*.62-.31
 const stem=u=>[X+t*u,y+h*u,Z+t*u*.6]
 pole(0x888647,stem(0),stem(1),.035,true)
 for(let k=1;k<=7;k++){
 let u=k/7;pole(bam,stem(u-.012),stem(u),.044)
 if(k<4)continue
 let [a,b,c]=stem(u),dx=(rnd()-.5)*.78,dz=(rnd()-.5)*.76
 pole(0x6f7943,[a,b,c],[a+dx,b+.23,c+dz],.014)
 for(let l=0;l<5;l++){
 let angle=rnd()*6.28
 put(ball,[leaf,0xc3cb71,0x80974e][l%3],a+dx+.124*Math.cos(angle),b+.19+rnd()*.11,c+dz+.124*Math.sin(angle),.048,.182,.035,false,new T.Quaternion().setFromEuler(new T.Euler(.55,angle,.75)))
 }
 }
 }
}
function frame(x,y,z,w=1.35,h=1.48,flowers=false){
 box(metal,x,y,z,w+.1,h+.1,.09);box(glass,x,y,z+.055,w-.085,h-.09,.044)
 for(let u of [-.49,0,.49])box(slate,x+u*w,y,z+.1,.054,h,.075)
 for(let v of [-.48,0,.48])box(metal,x,y+h*v,z+.1,w,.052,.071)
 box(stone,x,y-h/2,z+.087,w+.18,.079,.27)
 if(flowers){box(cedar,x,y-h/2+.11,z+.23,w*.94,.19,.23);for(let i=-1;i<=1;i++)plant(x+i*w*.31,y-h/2+.14,z+.23,.69)}
}
function ac(x,y,z){
 box(cream,x,y,z,.84,.52,.36)
 pole(slate,[x-.124,y,z+.18],[x-.124,y,z+.205],.203,true)
 for(let j=-3;j<=3;j++)box(stone,x-.12,y+j*.046,z+.213,.314,.015,.014,false)
}
function screen(x,y,z,w,h){
 for(let i=0;i<Math.round(w/.105);i++)box(i%3?bam:0xb79a50,x-w/2+i*.105+.044,y,z,.073,h,.084)
 for(let v of [-1,1])box(dark,x,y+v*h*.49,z-.028,w,.06,.09)
}
function rail(x,y,z,w){
 for(let i of [-1,1]){
 box(metal,x+i*w/2,y+.45,z,.04,.9,.04)
 for(let k=1;k<=4;k++)box(metal,x+i*w/2,y+k*.22,z-.36,.037,.027,.72)
 }
 for(let j=1;j<=4;j++)box(j===4?cedar:metal,x,y+j*.22,z,w,.036,.039)
}
flush('Street')
box(stone,0,-.135,0,11.85,.26,12)
for(let i=0;i<14;i++)for(let j=0;j<14;j++){
 if(i>1&&i<12&&j>1&&j<12)continue
 box([0xe4d8bf,0xefe3ce,0xdacdb7][Math.floor(rnd()*3)],(i-6.5)*.845,0,(j-6.5)*.855,.843,.047,.852)
}
for(let [x,z,h] of [[-5,5,4.4],[5.22,5.2,2.85],[5,-4.75,3.95],[-5,-4,4]])bamboo(x,0,z,h)
for(let [x,z,h] of [[5.59,5.49,6.53],[5.55,-1.84,3.77]]){
 cyl(stone,x,.22,z,.13,.4);cyl(0x9c9689,x,h/2,z,.042,h)
 pole(metal,[x,h,z],[x-.36,h+.44,z],.036)
 orb(cream,x-.5,h+.42,z,.28,.078,.18);orb(lit,x-.5,h+.37,z,.21,.062,.15)
}
for(let x of [-4.34,-3.29])put(new T.TorusGeometry(.385,.036,6,26),metal,x,.424,5.1,1,1,1,false)
for(let [a,b] of [[[0,0],[.58,0]],[[0,0],[.36,.51]],[[.58,0],[.36,.51]],[[.36,.51],[.95,.51]],[[.58,0],[.95,.51]],[[1.05,0],[.91,.78]]])pole(metal,[a[0]-4.34,a[1]+.424,5.1],[b[0]-4.34,b[1]+.424,5.1],.027)
box(dark,-4,1,5.1,.27,.08,.16);box(metal,-3.45,1.2,5.1,.29,.046,.08)
flush('Matcha cafe')
box(wall,0,1.5,-2.5,8,3,3.6)
box(0xb59876,0,1.5,-.65,8,3,.12)
box(stone,0,.045,1.8,8,.071,5)
box(cedar,-3.955,1.5,1.8,.09,3,5)
box(cedar,3.95,1.5,.31,.1,3,2.1)
for(let x of [-3.92,-2.18,-1.77,-.48,1.72,3.92])box(dark,x,1.45,4.23,.113,2.9,.133)
for(let x of [-3.05,-1.15]){
 box(cedar,x,1.33,4.23,1.27,2.59,.1)
 box(glass,x,1.68,4.297,1.05,1.52,.04)
 for(let j of [-1,1])box(dark,x+.267*j,.54,4.297,.43,.695,.051)
 box(cream,x+.41,1.14,4.34,.058,.24,.069)
}
for(let j=0;j<4;j++)box(0x718948,-1.69+j*.36,2.114,4.43,.346,.78,.048)
box(cedar,1.71,.49,4.23,4.42,.91,.151)
for(let j=0;j<3;j++)box(dark,.26+1.45*j,.48,4.316,1.33,.64,.041)
box(cream,1.74,.954,4.256,4.48,.08,.37)
box(cedar,3.95,.48,2.86,.12,.92,3.04)
for(let z of [1.34,2.74,4.22])box(dark,3.935,1.48,z,.114,2.96,.106)
for(let i=0;i<5;i++){
 box(slate,0,2.95-i*.075,4.27+i*.155,8.32,.089,.21)
 box(slate,4+i*.155,2.95-i*.075,2.16,.21,.089,5.62)
}
box(cedar,1.52,.38,4.99,1.91,.12,.421)
for(let x of [.8,2.24])box(dark,x,.217,4.99,.112,.4,.36)
box(cedar,-.6,.49,5.27,.65,.92,.135);box(0x373831,-.6,.49,5.35,.542,.826,.02)
for(let j=0;j<5;j++)box(cream,-.6,.29+j*.088,5.369,j===4?.19:.357,.016,.02,false)
plant(3.56,.025,4.73,1.44);plant(-2.01,.025,4.61,1.18)
box(cedar,1.44,.55,1.57,4.32,1.02,.92)
box(oak,1.44,1.09,1.57,4.48,.115,1.055)
for(let i=0;i<52;i++)box(dark,-.655+i*.082,.551,2.05,.036,.87,.036)
const tins=[0x718451,0xc2c284,0x547667,0xc18663,0xe2d5b4]
for(let y of [.93,1.62,2.27]){
 box(oak,1.22,y,-.382,4.91,.07,.39)
 for(let j=0;j<19;j++){
 let x=-1+j*.243,h=.188+rnd()*.184
 cyl(tins[Math.floor(rnd()*5)],x,y+.045+h/2,-.33,.089,h)
 cyl(dark,x,y+.055+h,-.33,.093,.025)
 }
}
for(let x of [.05,1.6,3.13]){
 cyl(metal,x,2.683,3.3,.012,.59);orb(lit,x,2.34,3.3,.142,.208,.142)
 for(let j=-2;j<=2;j++)cyl(dark,x,2.34+j*.073,3.3,.145-.018*Math.abs(j),.012,false)
}
cyl(0x968774,.12,1.236,1.51,.271,.18)
mill.position.set(.12,1.326,1.51)
flush('Stone mill');parent=mill
cyl(0xb9ab92,0,.094,0,.235,.184);cyl(metal,0,.189,0,.051,.012)
box(cedar,.266,.121,0,.25,.039,.05);cyl(dark,.38,.214,0,.029,.205)
flush('Tea utensils');parent=model
for(let x of [1.07,2.43]){
 put(new T.CylinderGeometry(.135,.08,.126,12),cream,x,1.213,1.65,1,1,1)
 cyl(0x78884c,x,1.279,1.65,.12,.009)
}
cyl(0x597460,1.62,1.296,1.59,.092,.292);cyl(oak,1.62,1.449,1.59,.095,.024)
cyl(cream,2.91,1.22,1.58,.074,.14)
put(new T.CylinderGeometry(.096,.032,.288,16),bam,2.91,1.419,1.58,1,1,1)
flush('Apartments')
box(wall,0,5.88,0,8,5.76,8.6)
box(wall,0,10.19,-1.725,8,2.86,5.15)
box(wall,-1.94,13.02,-1.725,4.12,2.88,5.15)
for(let [y,x,z,w,d] of [[3,0,0,8,8.6],[5.88,0,0,8,8.6],[8.76,0,0,8,8.6],[11.62,0,-1.725,8,5.15],[14.46,-1.94,-1.725,4.12,5.15]]){
 box(cream,x,y,z,w+.13,.116,d+.13)
}
for(let j=0;j<2;j++){
 const y=4.45+j*2.88
 for(let i=0;i<3;i++){
 let x=(i-1)*2.59
 frame(x,y,4.32,2.12,2.12,(i+j)%3===0)
 for(let k of [-1,1]){
 box(cedar,x,y+k*1.21,4.65,2.57,.118,.832)
 box(cedar,x+k*1.21,y,4.65,.113,2.44,.82)
 }
 screen(x+((i+j)%2?.57:-.57),y,5.036,1.13,2.32)
 box(metal,x,y-.72,4.93,2.42,.041,.054)
 }
}
ac(-2.03,3.76,4.62)
for(let j=0;j<2;j++){
 frame(-3.05,10.18+j*2.88,.887,1.11,j?1.14:1.7)
 frame(-1.45,10.18+j*2.88,.887,1.06,1.33,j===1)
}
screen(-.362,11.58,1.16,.84,5.35);box(cedar,-.362,14.26,1.154,1.11,.12,.57)
frame(2.32,10.19,.88,1.72,1.51,true)
for(let n of [1,-1]){
 side(n,n*4,0,0)
 for(let j=0;j<4;j++){
 let y=1.53+2.88*j
 for(let u of [-2.59,.08,2.77]){
 let z=-u*n
 if((j===0&&z>-.9)||(j===3&&z>.7))continue
 frame(u,y,0,1.32,1.41,(u===-2.59&&j===1)||u===.08&&j===2)
 if(z< -2&&j>0){
 box(cream,u,y-.92,.376,1.97,.114,.87);rail(u,y-.91,.79,1.94);plant(u+.46,y-.86,.524,.84)
 }
 }
 if(j>0)ac(1.838*n,y-.619,.194)
 }
 screen(1.23*n,7.46,.29,.87,7.68)
 for(let y of [3.66,11.26])box(dark,1.23*n,y,.16,.97,.105,.41)
}
side(1,.124,0,-1.72);frame(-1.11,13,0,1,1.4);frame(1,13,0,1.18,1.4)
side(2,0,0,-4.3)
for(let j=0;j<5;j++)for(let u of [-2.66,0,2.66])if(j<4||u>0)frame(u,1.53+j*2.88,0,1.43,1.42,(j+u>3))
side(0,0,0,0)
flush('Terraces')
function terrace(x,y,z,w,d,open){
 box(stone,x,y+.08,z,w,.07,d)
 for(let i of [-1,1]){
 if(!open||i===1)box(cream,x,y+.432,z+i*d/2,w+.14,.75,.128)
 box(cream,x+i*w/2,y+.432,z,.14,.75,d+.08)
 }
}
terrace(0,8.76,2.575,8,3.45,true)
terrace(2.057,11.62,-1.725,3.86,5.15,false)
terrace(-1.94,14.46,-1.725,4.12,5.15,false)
for(let x of [-3.33,-2.4,-1.66])bamboo(x,8.89,3.55,1.88)
for(let x of [.44,3.42])for(let z of [1.24,3.61])box(dark,x,9.88,z,.076,2,.076)
for(let z of [1.24,3.61])box(cedar,1.93,10.87,z,3.35,.098,.081)
for(let i=0;i<18;i++)box(0xb5a462,.335+i*.189,10.971,2.41,.083,.092,2.85)
box(cedar,2.04,9.49,2.48,.782,.106,1.33)
for(let x of [1.32,2.76]){
 box(dark,x,9.224,2.48,.34,.092,1.45)
 for(let z of [2,2.97]){
 box(dark,x,9.064,z,.084,.33,.092)
 box(dark,x===1.32?1.81:2.26,9.18,z,.078,.59,.088)
 }}
for(let x of [2.27,3.18])for(let z of [-3.4,-2.43])cyl(metal,x,12.19,z,.055,.92)
cyl(0xc7b9a8,2.73,13.07,-2.91,.69,1.37)
for(let j=0;j<4;j++)cyl(0x958b80,2.73,12.46+.407*j,-2.91,.708,.054)
for(let x of [-3.26,-2.26])ac(x,14.866,.35)
box(cream,-2.7,14.67,-2.23,1.24,.24,1.01);box(glass,-2.7,14.814,-2.23,1.11,.075,.89)
for(let [x,y,z] of [[-.69,14.58,-3.2],[.96,11.73,-2.96]]){
 cyl(metal,x,y+.907,z,.025,1.81);box(metal,x,y+1.73,z,1.09,.026,.023)
 for(let j=-2;j<=2;j++)box(slate,x+j*.24,y+1.73,z,.017,.022,.61-.038*j)
 for(let k of [-1,1])pole(metal,[x+.389*k,y,z+.23],[x,y+.95,z],.016)
}
for(let x of [.6,2.74])cyl(metal,x,12.31,.02,.021,1.14)
box(metal,1.67,12.84,.02,2.16,.02,.021)
for(let i=0;i<4;i++)box([cream,0xd1d7cc,0x7c9ba7,cream][i],.91+i*.468,12.52,.038,.395,.622,.025)
flush('End')
