const posts=[
 {id:'snowfield',user:'林夏',avatar:3,time:'刚刚',place:'北海道 · 初雪原野',title:'在雪地上写下今天的愿望',body:'复刻自 Snowfield 的 3D 互动雪地：拖拽划雪写字、点击印猫狗爪印，还能用模具堆出雪鸽与雪恐龙、切换日夜或拍照留念。',tag:'互动雪地',model:'snowfield',badge:'3D 互动雪地',photos:[],likes:214,replies:[['阿远','用树枝写字的时候咯吱声太治愈了！',4],['小满','切到夜晚模式堆雪恐龙超有氛围。',7]]},
 {id:'rainglass',user:'小满',avatar:7,time:'5 分钟前',place:'英国 · 温德米尔湖',title:'窗外下起了温德米尔的小雨',body:'复刻自 Rain glass 的实时雨雾玻璃卡片：水珠滑落融合并划开清晰水痕，也可以直接在玻璃上滑动擦雾，或轻点添一颗新雨滴。',tag:'雨雾玻璃',model:'rainglass',badge:'实时雨雾着色器',photos:[],likes:189,replies:[['林夏','滑动擦开雾气露出草地的折射感太真实了。',3]]},
 {id:'lake',user:'林夏',avatar:3,time:'12 分钟前',place:'意大利 · 布莱埃斯湖',title:'清晨六点，湖面还没醒',body:'沿着木栈道走到尽头，第一艘小船刚刚离岸。原本只想拍张照，结果在湖边坐了一整个上午。',tag:'山野漫游',photos:[1,5,0],likes:128,replies:[['阿远','好像能听见划水的声音。',4],['小满','第二张的湖水太美了！',7]]},
 {id:'deer',user:'阿远',avatar:4,time:'1 小时前',place:'美国 · 优胜美地',title:'徒步路上，遇见一位老朋友',body:'林子里有脚步声，我们停下来。它也抬头看了一会儿，然后低下头继续吃草。',tag:'野外观察',photos:[2],likes:76,replies:[['林夏','隔着屏幕也跟着屏住了呼吸。',3]]},
 {id:'sunrise',user:'小满',avatar:7,time:'昨天',place:'苏格兰 · 斯凯岛',title:'风吹开了云，山谷亮了起来',body:'带着一壶热茶出门，等到了今天的第一束光。',tag:'日出时分',photos:[0,1],likes:95,replies:[]}
]
const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog'),tabs=[...document.querySelectorAll('nav button')]
const key='minest:feed-demo:v1'
let state={},tab=0,active=null,timer
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
const idx={},draft={},expanded=new Set()
const mountedModels=new Map()
let dialogModel=null
for(const p of posts){state[p.id]??={comments:[]};idx[p.id]=0}
function show(msg){clearTimeout(timer);$('.toast').textContent=msg;timer=setTimeout(()=>$('.toast').textContent='',2100)}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{show('浏览器无法保存，本次打开期间有效')}}
const button=(cls,icon,label,extra='',attr='')=>'<button type="button" class="'+cls+'" aria-label="'+label+'" '+attr+'>'+icons[icon]+extra+'</button>'
const avatar=i=>'<img class="avatar" alt="" src="'+images[i]+'">'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function unmountAllModels(){
 for(const inst of mountedModels.values()){try{inst.destroy()}catch{}}
 mountedModels.clear()
}
function mountModelInto(el,kind,fullscreen=false){
 if(kind==='snowfield'&&typeof mountSnowfield==='function')return mountSnowfield(el,{fullscreen})
 if(kind==='rainglass'&&typeof mountRainGlass==='function')return mountRainGlass(el,{fullscreen,bgSrc:typeof rainBg==='string'?rainBg:''})
 return null
}
function mountVisibleModels(){
 unmountAllModels()
 for(const stage of main.querySelectorAll('.model-stage')){
  const id=stage.dataset.key,kind=stage.dataset.model
  const host=stage.querySelector('.model-host')
  if(!host)continue
  const inst=mountModelInto(host,kind,false)
  if(inst)mountedModels.set(id,inst)
 }
}
function gallery(p,big=false){
 if(p.model){
  const cls='model-stage'+(p.model==='rainglass'?' is-rain':'')
  return '<div class="'+cls+'" data-key="'+p.id+'" data-model="'+p.model+'">'+
   '<div class="model-host" style="width:100%;height:100%"></div>'+
   (big?'':button('expand-model','expand','全屏体验'))+
   '</div>'
 }
 const n=p.photos.length,i=idx[p.id]
 return '<div class="gallery" data-key="'+p.id+'"><button class="photo" aria-label="'+(big?'关闭预览':'查看大图')+'"><img draggable="false" alt="'+p.title+'，第 '+(i+1)+' 张" src="'+images[p.photos[i]]+'"></button>'+
 (n===1?'':'<span class="count" aria-live="polite">'+(i+1)+' / '+n+'</span>'+button('prev','chevron-left','上一张')+button('next','chevron-right','下一张')+'<div class="dots">'+p.photos.map((_,j)=>'<i class="'+(i===j?'on':'')+'"></i>').join('')+'</div>')+
 (big?'':'<span class="expand">'+icons.expand+'</span>')+'</div>'
}
function comments(p){
 const a=state[p.id],rows=[...p.replies,...a.comments.map(t=>['我',t,6])]
 return '<div class="comments" '+(expanded.has(p.id)?'':'hidden')+'>'+rows.map(([user,t,img],i)=>'<div class="comment">'+avatar(img)+'<div><b>'+user+'</b>'+esc(t)+'</div>'+(i>=p.replies.length?'<button data-remove="'+(i-p.replies.length)+'">删除</button>':'')+'</div>').join('')+'<form>'+avatar(6)+'<input aria-label="写评论" placeholder="写下你的想法…" maxlength="300" value="'+esc(draft[p.id]||'')+'"><button aria-label="发送评论" '+(draft[p.id]?.trim()?'':'disabled')+'>'+icons['arrow-up']+'</button></form></div>'
}
function card(p){
 const a=state[p.id],cnt=p.replies.length+a.comments.length
 return '<article id="'+p.id+'"><div class="bar"><div class="author">'+avatar(p.avatar)+'<div><b>'+p.user+'</b><div class="meta">'+p.time+' <span class="location">·</span>'+icons['map-pin']+p.place+'</div></div></div><div class="profile">'+
 button('follow',a.follow?'check':'plus',a.follow?'取消关注':'关注',a.follow?'已关注':'关注','aria-pressed="'+!!a.follow+'"')+button('more','ellipsis','更多操作','','aria-expanded="false"')+
 '<div class="menu" hidden>'+button('hide','eye-off','隐藏这条动态','隐藏这条动态')+'</div></div></div><h2>'+p.title+'</h2><p>'+p.body+' <span class="tag">#'+p.tag+'</span></p>'+gallery(p)+'<div class="actions">'+
 button('like','heart','点赞 '+(p.likes+Number(!!a.like)),p.likes+Number(!!a.like),'aria-pressed="'+!!a.like+'"')+
 button('reply','message-circle','评论 '+cnt,cnt||'评论','aria-expanded="'+expanded.has(p.id)+'"')+
 button('save','bookmark','收藏','','aria-pressed="'+!!a.save+'"')+'</div>'+comments(p)+'</article>'
}
function render(){
 unmountAllModels()
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab))
 const visible=posts.filter(p=>!state[p.id].hidden&&(!tab||state[p.id][tab===1?'follow':'save']))
 main.innerHTML=visible.map(card).join('')||'<div class="empty">'+icons[tab===2?'bookmark':'image']+'<p>'+['暂时没有可见的动态','关注作者后，动态会出现在这里','点击动态下方的书签，就能在这里重温'][tab]+'</p><button class="back">返回动态</button></div>'
 if(posts.some(p=>state[p.id].hidden))main.insertAdjacentHTML('beforeend','<center>'+button('restore','rotate-ccw','恢复隐藏动态','恢复隐藏动态')+'</center>')
 mountVisibleModels()
}
tabs.forEach((b,i)=>b.onclick=()=>{tab=i;render();window.scrollTo(0,0)})
function change(p,d){
 if(!p.photos)return
 const n=p.photos.length;if(n<2)return
 idx[p.id]=(idx[p.id]+d+n)%n
 for(let g of document.querySelectorAll('[data-key="'+p.id+'"]')){
  let tmp=document.createElement('div');tmp.innerHTML=gallery(p,!!g.closest('dialog'))
  g.querySelector('.photo').replaceChildren(tmp.querySelector('img'))
  g.querySelector('.count').textContent=(idx[p.id]+1)+' / '+n
  g.querySelector('.dots').innerHTML=tmp.querySelector('.dots').innerHTML
 }
}
function closeMenus(){
 document.querySelectorAll('.menu:not([hidden])').forEach(m=>{m.hidden=true;m.previousElementSibling.setAttribute('aria-expanded',false)})
}
function updateReply(p){
 const el=document.getElementById(p.id),cnt=p.replies.length+state[p.id].comments.length
 el.querySelector('.comments').outerHTML=comments(p)
 let b=el.querySelector('.reply');b.innerHTML=icons['message-circle']+(cnt||'评论');b.setAttribute('aria-expanded',expanded.has(p.id));b.setAttribute('aria-label','评论 '+cnt)
}
document.addEventListener('click',e=>{
 if(e.target.closest('.model-host'))return
 const b=e.target.closest('button'),el=e.target.closest('article'),p=el?posts.find(x=>x.id===el.id):active
 const wasOpen=b?.getAttribute('aria-expanded')==='true';closeMenus()
 if(!b)return
 if(b.matches('.back'))return tabs[0].click()
 if(b.matches('.restore')){posts.forEach(x=>state[x.id].hidden=false);save();render();return}
 if(!p)return
 const a=state[p.id]
 if(b.matches('.prev,.next'))return change(p,b.matches('.prev')?-1:1)
 if(b.matches('.expand-model')){
  if(mountedModels.has(p.id)){try{mountedModels.get(p.id).destroy()}catch{};mountedModels.delete(p.id)}
  active=p;dialog.setAttribute('aria-label',p.title+' · 全屏体验')
  dialog.innerHTML=gallery(p,true)+button('close','x','关闭全屏')
  dialog.showModal()
  const host=dialog.querySelector('.model-host')
  if(host)dialogModel=mountModelInto(host,p.model,true)
  return
 }
 if(b.matches('.photo,.close')){
  if(dialog.open)return dialog.close()
  active=p;dialog.setAttribute('aria-label','查看大图')
  dialog.innerHTML=gallery(p,true)+button('close','x','关闭预览');dialog.showModal();return
 }
 if(b.matches('.more')){b.nextElementSibling.hidden=wasOpen;b.setAttribute('aria-expanded',!wasOpen);return}
 if(b.matches('.hide')){a.hidden=true;save();render();show('已隐藏，可在列表底部恢复');return}
 if(b.matches('.reply')){
  if(wasOpen)expanded.delete(p.id);else expanded.add(p.id)
  updateReply(p);if(!wasOpen)el.querySelector('input').focus();return
 }
 if(b.hasAttribute('data-remove')){a.comments.splice(+b.dataset.remove,1);save();updateReply(p);return}
 if(b.matches('.like,.follow,.save')){
  let name=b.className;a[name]=!a[name];save()
  if(name==='save')show(a.save?'已加入收藏':'已取消收藏')
  if(tab===1&&name==='follow'||tab===2&&name==='save'){render();return}
  let tmp=document.createElement('div');tmp.innerHTML=card(p)
  let fresh=tmp.querySelector('.'+name)
  b.innerHTML=fresh.innerHTML;for(let attr of ['aria-pressed','aria-label'])b.setAttribute(attr,fresh.getAttribute(attr))
 }
})
dialog.onclose=()=>{
 const closed=active
 if(dialogModel){try{dialogModel.destroy()}catch{};dialogModel=null}
 dialog.innerHTML='';active=null
 if(closed?.model){
  const stage=main.querySelector('.model-stage[data-key="'+closed.id+'"]')
  const host=stage?.querySelector('.model-host')
  if(host){const inst=mountModelInto(host,closed.model,false);if(inst)mountedModels.set(closed.id,inst)}
 }
}
document.onkeydown=e=>{
 if(e.key==='Escape')closeMenus()
 const g=e.target.closest('.gallery')
 const p=active||posts.find(o=>o.id===g?.dataset.key)
 if(p&&!p.model&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();change(p,e.key==='ArrowLeft'?-1:1)}
}
let drag
document.onpointerdown=e=>{
 const b=e.target.closest('.photo');if(!b||!e.isPrimary)return
 drag=[e.clientX,e.clientY,b];b.setPointerCapture(e.pointerId)
}
document.onpointercancel=()=>drag=null
document.onpointerup=e=>{
 if(!drag)return
 const [x,y,b]=drag;drag=null
 let dx=e.clientX-x
 if(Math.abs(dx)<35||Math.abs(dx)<Math.abs(e.clientY-y))return
 const p=posts.find(v=>v.id===b.parentNode.dataset.key)
 change(p,dx<0?1:-1)
 const prevent=e=>{e.stopPropagation();e.preventDefault()}
 b.addEventListener('click',prevent,{once:true});setTimeout(()=>b.removeEventListener('click',prevent),300)
}
main.oninput=e=>{if(e.target.matches('input')){draft[e.target.closest('article').id]=e.target.value;e.target.form.querySelector('button').disabled=!e.target.value.trim()}}
main.onsubmit=e=>{
 e.preventDefault();const p=posts.find(x=>x.id===e.target.closest('article').id)
 let t=e.target.querySelector('input').value.trim();if(!t)return
 state[p.id].comments.push(t);draft[p.id]='';save();updateReply(p);show('评论已保存在本机')
}
render()
