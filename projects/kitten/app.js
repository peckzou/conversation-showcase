const $=s=>document.querySelector(s),key='Minest:Kitten:local:v1'
const day=()=>new Date().toDateString()
let data={name:'橘子',stats:[56,78,68],xp:68,day:day(),start:Date.now(),updated:Date.now(),tasks:[],logs:[],sleep:false}
try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(data))}catch{$('#warn').textContent='当前浏览器无法保存进度'}}
function clock(){
 if(day()!==data.day){data.day=day();data.tasks=[];data.claimed=false}
 let n=Math.floor((Date.now()-data.updated)/60000)
 if(n>0){
 data.stats=data.stats.map((v,i)=>Math.max(0,Math.min(100,v+n*[-.06,-.04,data.sleep ? .8 : -.05][i])))
 data.updated+=n*60000
 }
}
const colors=[['#fff2d8','#d17b16'],['#ffe9ed','#db5478'],['#e6f2ff','#397ad8'],['#edeafa','#7662ce']]
const tint=i=>'style="--ink:'+colors[i][1]+';--tint:'+colors[i][0]+'"'
const names=['喂食','玩耍','睡觉','摸摸'],symbols=['drumstick','volleyball','moon-star','hand-heart']
const actions=$('#actions')
actions.innerHTML=names.map((n,i)=>'<button '+tint([0,2,3,1][i])+'><i>'+icons[symbols[i]]+'</i><span>'+n+'</span></button>').join('')
const meters=['饱腹','心情','精力']
$('.stats').innerHTML=meters.map((v,i)=>'<div class="stat" '+tint(i)+'><i>'+icons[['utensils','heart','zap'][i]]+'</i><div><div class="row"><b>'+v+'</b><span></span></div><div class="bar"><span></span></div></div></div>').join('')
let noticeTimer,speechTimer
function toast(text){clearTimeout(noticeTimer);$('#notice').textContent=text;noticeTimer=setTimeout(()=>$('#notice').textContent='',2200)}
function hint(){
 let i=data.stats.indexOf(Math.min(...data.stats))
 $('#bubble').textContent=data.sleep?'呼噜… 每 5 分钟恢复 4 点精力':data.stats[i]<60?['肚子咕咕叫啦～','陪我玩会儿吧！','我想打个盹…'][i]:'摸摸我的脑袋吧～'
}
function render(){
 $('#name').textContent=data.name
 $('#days').textContent='相伴第 '+(1+Math.floor((Date.now()-data.start)/86400000))+' 天'
 $('#level').textContent='Lv. '+(Math.floor(data.xp/100)+1)
 $('#xp').textContent=data.xp%100+' / 100'
 $('#growth').style.width=data.xp%100+'%'
 document.querySelectorAll('.stat').forEach((el,i)=>{
 let v=Math.round(data.stats[i]);el.querySelector('.row span').textContent=v;el.querySelector('.bar span').style.width=v+'%'
 })
 $('.scene').classList.toggle('night',data.sleep)
 Array.from(actions.children).forEach((b,i)=>{
 b.disabled=data.sleep&&i!==2
 if(i===2){b.setAttribute('aria-pressed',data.sleep);b.querySelector('i').innerHTML=icons[data.sleep?'sun':'moon-star'];b.querySelector('span').textContent=data.sleep?'叫醒':'睡觉'}
 })
 $('#pet').setAttribute('aria-label',(data.sleep?'叫醒':'摸摸')+data.name)
 $('#tasks').innerHTML=['喂一次猫粮','陪它玩毛线球','摸摸脑袋'].map((t,i)=>{
 let done=data.tasks.includes(i)
 return '<div class="task '+(done?'done':'')+'"><i>'+(done?icons.check:'')+'</i>'+t+'<span>'+(done?'已完成':'0 / 1')+'</span></div>'
 }).join('')
 $('#count').textContent=data.tasks.length+' / 3'
 $('#gift').disabled=data.claimed||data.tasks.length<3
 $('#gift span').textContent=data.claimed?'今日奖励已领取':data.tasks.length===3?'领取 20 亲密度':'完成三项可得 20 亲密度'
 persist()
}
function record(text,xp,icon){
 let old=Math.floor(data.xp/100)
 data.xp+=xp
 data.logs.unshift({text,xp,icon,time:Date.now()});data.logs.length=Math.min(60,data.logs.length)
 if(Math.floor(data.xp/100)>old)toast('成长啦！已达到 Lv. '+(old+2))
 render()
}
function care(i){
 clock()
 if(data.sleep&&i!==2)return
 const [food,mood,energy]=data.stats
 if(i===1&&energy<10){toast('精力不足，先睡一会儿吧');return}
 if(i===1&&food<5){toast('先吃点猫粮再玩吧');return}
 const waking=i===2&&data.sleep
 const delta=[[26,0,0],[-5,20,-10],[0,0,0],[0,6,0]][i]
 let prev=data.stats.slice()
 data.stats=prev.map((v,j)=>Math.min(100,Math.max(0,v+delta[j])))
 const task=[0,1,-1,2][i],first=task>=0&&!data.tasks.includes(task)
 if(first)data.tasks.push(task)
 if(i===2){data.sleep=!data.sleep;data.updated=Date.now()}
 showScene(data.sleep?3:i===0?1:i===1?2:0)
 const xp=first?10:0
 const changes=data.stats.map((v,j)=>{const d=Math.round(v)-Math.round(prev[j]);return d?meters[j]+(d>0?' +':' ')+d:''}).filter(Boolean)
 const msg=waking?'睡醒啦，早呀！':['猫粮真香！','毛线球跑到哪里啦？','晚安，梦里见～','咕噜咕噜，好舒服～'][i]
 const label=waking?'醒来':['吃了猫粮','玩了一会儿毛线球','开始睡觉','被摸了摸头'][i]
 record(label+(changes.length?' · '+changes.join(' '):''),xp,waking?'sun':symbols[i])
 clearTimeout(speechTimer);$('#bubble').textContent=msg
 speechTimer=setTimeout(hint,3000)
 const f=document.createElement('span');f.className='float'
 f.innerHTML=icons.heart+(xp?'亲密度 +10':i===2?(waking?'醒啦':'精力恢复中'):changes.filter(x=>x.includes('+')).join(' ')||'开心')
 $('.scene').append(f);setTimeout(()=>f.remove(),1400)
}
Array.from(actions.children).forEach((b,i)=>b.onclick=()=>care(i))
$('#pet').onclick=()=>care(data.sleep?2:3)
$('#gift').onclick=()=>{clock();if(!data.claimed&&data.tasks.length===3){data.claimed=true;toast('今日陪伴 · 亲密度 +20');record('领取今日陪伴奖励',20,'gift')}else render()}
$('#journal').onclick=()=>{
 $('#list').innerHTML=data.logs.map(e=>'<div class="entry"><i>'+icons[e.icon]+'</i><div>'+e.text+'<small>'+new Date(e.time).toLocaleString('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})+'</small></div>'+(e.xp?'<b>+'+e.xp+'</b>':'')+'</div>').join('')||'<p>第一篇日记，等你来写。试试摸摸脑袋吧。</p>'
 $('#log').showModal()
}
$('#edit').onclick=()=>{$('#nick').value=data.name;$('#rename').showModal();$('#nick').select()}
$('form').onsubmit=e=>{e.preventDefault();const n=$('#nick').value.trim();if(!n)return;data.name=n;render();$('#rename').close()}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
initGarden();clock();render();hint()
setInterval(()=>{clock();render();hint()},60000)
