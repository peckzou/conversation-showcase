const CARD_STYLES=[
 {id:'minest-classic',num:'01',name:'原生留白',en:'Minest Classic',family:'editorial',desc:'温润白卡与植物绿主色，克制留白与柔和呼吸感',dark:false},
 {id:'swiss-grid',num:'02',name:'瑞士网格',en:'Swiss Editorial',family:'editorial',desc:'国际主义零圆角排版、精密分割线与高反差黑标',dark:false},
 {id:'kinfolk-paper',num:'03',name:'杂志纸本',en:'Kinfolk Print',family:'editorial',desc:'棉麻暖纸底色、宋体衬线标题与双线期刊分隔',dark:false},
 {id:'bento-split',num:'04',name:'画报分栏',en:'Editorial Split',family:'editorial',desc:'桌面端左右不对称画报双栏，移动端自动折行',dark:false},
 {id:'newspaper-broadsheet',num:'05',name:'铅字日报',en:'Broadsheet Press',family:'editorial',desc:'重墨报头横栏、新闻纸米白与 archival 印记',dark:false},
 {id:'frosted-glass',num:'06',name:'磨砂玻璃',en:'Frosted Glass',family:'tactile',desc:'多层通透毛玻璃与顶部高光倒角，轻盈悬浮质感',dark:false},
 {id:'polaroid-frame',num:'07',name:'宝丽来相纸',en:'Instant Photo Frame',family:'tactile',desc:'厚白相框内衬、斜体手记标题与虚线底栏',dark:false},
 {id:'ceramic-neumorph',num:'08',name:'釉面陶瓷',en:'Porcelain Tactile',family:'tactile',desc:'温润陶瓷双光源柔和浮雕与内凹触控输入框',dark:false},
 {id:'linen-notebook',num:'09',name:'手帐活页',en:'Field Notebook',family:'tactile',desc:'米白点阵手帐纸面与左侧红线装订边饰',dark:false},
 {id:'brushed-aluminum',num:'10',name:'阳极铝艺',en:'Anodized Metal',family:'tactile',desc:'博朗工业风喷砂银铝机身与经典橘红指示点',dark:false},
 {id:'obsidian-gallery',num:'11',name:'暗夜美术馆',en:'Obsidian Gallery',family:'dark',desc:'哑光黑曜石展墙与极细微光边框，聚焦内容本身',dark:true},
 {id:'cinema-letterbox',num:'12',name:'宽银幕胶片',en:'Cinema 35mm',family:'dark',desc:'35mm 柯达编号暗黑胶片框、上下黑遮幅与暖金字幕',dark:true},
 {id:'eink-monochrome',num:'13',name:'墨水屏阅读',en:'E-Ink Mono',family:'dark',desc:'零阴影纯黑白电子纸，低饱和静读悬停还原彩图',dark:false},
 {id:'midnight-blueprint',num:'14',name:'建筑蓝图',en:'Architectural Blueprint',family:'dark',desc:'普鲁士制图深蓝网格、工程比例尺与等宽标注',dark:true},
 {id:'vinyl-sleeve',num:'15',name:'黑胶封套',en:'Record Sleeve',family:'dark',desc:'哑光炭黑唱片封套与顶部焦糖色腰封（Obi）',dark:true},
 {id:'neo-brutal',num:'16',name:'新粗野主义',en:'Neo-Brutalism',family:'retro',desc:'粗黑描边、硬朗实色偏移阴影与奶油黄撞色标签',dark:false},
 {id:'classic-mac-os',num:'17',name:'复古系统窗',en:'Classic Mac OS',family:'retro',desc:'1990s 麦金塔横纹标题栏、双像素黑框与立体按钮',dark:false},
 {id:'full-bleed-poster',num:'18',name:'满幅海报',en:'Full-Bleed Poster',family:'retro',desc:'暗底无边距满幅视觉铺陈，沉浸式画报阅读体验',dark:true},
 {id:'terminal-log',num:'19',name:'终端日志',en:'CRT Dev Log',family:'retro',desc:'深邃荧光绿等宽命令行日志流与结构化状态行',dark:true},
 {id:'botanical-herbarium',num:'20',name:'植物标本笺',en:'Herbarium Specimen',family:'retro',desc:'博物馆植物标本内嵌双细框、图版编号与衬线题签',dark:false}
]
const STYLE_FAMILIES=[
 ['all','全部 20 套'],
 ['editorial','极简编辑 · 5'],
 ['tactile','材质拟物 · 5'],
 ['dark','暗调画廊 · 5'],
 ['retro','先锋复古 · 5']
]
const STYLE_MAP=Object.fromEntries(CARD_STYLES.map(s=>[s.id,s]))

const posts=[
 {id:'vinyl',user:'阿远',avatar:4,time:'刚刚',place:'东京 · 下北泽唱片行',title:'把今晚的雨声压进一张黑胶',body:'标杆动态 01 · 黑胶声波唱片卡：点击放下唱针实时合成 Lo-Fi 氛围和弦与黑胶底噪，也可直接拖拽唱片搓盘、切换 33/45 RPM 与三首曲目。',tag:'标杆动态01',model:'vinyl',modeRank:'01 · 黑胶声波',tier:'benchmark',photos:[],likes:318,replies:[['林夏','拖着唱片搓盘竟然还有实时搓碟声！',3],['小满','切到 Kyoto Tram 45 RPM 超有深夜电车感。',7]]},
 {id:'holo',user:'林夏',avatar:3,time:'2 分钟前',place:'苏黎世 · 光学设计馆',title:'随视线折射彩虹光谱的 3D 全息卡',body:'标杆动态 02 · 3D 光学全息收藏卡：随指针实时 3D 倾斜折射多层衍射虹彩与高光，支持点击 180° 翻转背面收藏封签，并可切换彩虹 / 钛金 / 极光三种镀膜。',tag:'标杆动态02',model:'holo',modeRank:'02 · 光学全息',tier:'benchmark',tall:true,photos:[],likes:286,replies:[['阿远','钛金拉丝的光泽过渡太细腻了。',4]]},
 {id:'polaroid',user:'小满',avatar:7,time:'6 分钟前',place:'京都 · 鸭川暮色',title:'按下快门，晃动相纸等记忆慢慢显影',body:'标杆动态 03 · 拍立得摇晃显影卡：带机械快门音效与吐片动画，在相纸上来回划动摇晃即可加速化学显影，还可在底边直接写手记并导出 PNG 相纸。',tag:'标杆动态03',model:'polaroid',modeRank:'03 · 拍立得显影',tier:'benchmark',tall:true,photos:[],likes:264,replies:[['林夏','写完字直接保存成拍立得相纸太赞了！',3]]},
 {id:'fluid',user:'林夏',avatar:3,time:'10 分钟前',place:'京都 · 墨流工坊',title:'指尖搅动一池流动的翠玉松烟',body:'标杆动态 04 · 液态墨韵流沙卡：实时交互流体墨韵模拟，拖拽搅动流丝漩涡、轻点滴入扩散新色，支持 4 组东方色盘切换、定格瞬间与保存画作。',tag:'标杆动态04',model:'fluid',modeRank:'04 · 液态墨韵',tier:'benchmark',photos:[],likes:241,replies:[['小满','落日熔金和樱雾奶霜的配色都好高级。',7]]},
 {id:'sundial',user:'阿远',avatar:4,time:'15 分钟前',place:'直岛 · 光影庭院',title:'拖动太阳，看一整天的建筑光影流转',body:'标杆动态 05 · 光影建筑日晷卡：横向拖动天空或时间滑块，实时计算 24 小时太阳轨迹、建筑与方尖碑投影长度角度、池面水波反光与暮夜室内暖灯。',tag:'标杆动态05',model:'sundial',modeRank:'05 · 光影日晷',tier:'benchmark',photos:[],likes:279,replies:[['林夏','从黄金时刻一路滑到月夜，拱门亮灯那一下绝了。',3]]},
 {id:'snowfield',user:'林夏',avatar:3,time:'20 分钟前',place:'北海道 · 初雪原野',title:'在雪地上写下今天的愿望',body:'复刻模型 01 · Snowfield 3D 互动雪地：拖拽划雪写字、点击印猫狗爪印，还能用模具堆出雪鸽与雪恐龙、切换日夜或拍照留念。',tag:'互动雪地',model:'snowfield',modeRank:'复刻 · 3D雪地',tier:'replica',photos:[],likes:214,replies:[['阿远','用树枝写字的时候咯吱声太治愈了！',4],['小满','切到夜晚模式堆雪恐龙超有氛围。',7]]},
 {id:'rainglass',user:'小满',avatar:7,time:'25 分钟前',place:'英国 · 温德米尔湖',title:'窗外下起了温德米尔的小雨',body:'复刻模型 02 · Rain glass 实时雨雾玻璃卡片：水珠滑落融合并划开清晰水痕，也可以直接在玻璃上滑动擦雾，或轻点添一颗新雨滴。',tag:'雨雾玻璃',model:'rainglass',modeRank:'复刻 · 雨雾玻璃',tier:'replica',photos:[],likes:189,replies:[['林夏','滑动擦开雾气露出草地的折射感太真实了。',3]]},
 {id:'lake',user:'林夏',avatar:3,time:'12 分钟前',place:'意大利 · 布莱埃斯湖',title:'清晨六点，湖面还没醒',body:'沿着木栈道走到尽头，第一艘小船刚刚离岸。原本只想拍张照，结果在湖边坐了一整个上午。',tag:'山野漫游',photos:[1,5,0],likes:128,replies:[['阿远','好像能听见划水的声音。',4],['小满','第二张的湖水太美了！',7]]},
 {id:'deer',user:'阿远',avatar:4,time:'1 小时前',place:'美国 · 优胜美地',title:'徒步路上，遇见一位老朋友',body:'林子里有脚步声，我们停下来。它也抬头看了一会儿，然后低下头继续吃草。',tag:'野外观察',photos:[2],likes:76,replies:[['林夏','隔着屏幕也跟着屏住了呼吸。',3]]},
 {id:'sunrise',user:'小满',avatar:7,time:'昨天',place:'苏格兰 · 斯凯岛',title:'风吹开了云，山谷亮了起来',body:'带着一壶热茶出门，等到了今天的第一束光。',tag:'日出时分',photos:[0,1],likes:95,replies:[]}
]

const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog'),tabs=[...document.querySelectorAll('nav button')]
const key='minest:feed-demo:v1',styleKey='minest:card-style:v1'
let state={},tab=0,active=null,timer,styleFamily='all'
let currentStyle='minest-classic'
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
try{const savedStyle=localStorage.getItem(styleKey);if(savedStyle&&STYLE_MAP[savedStyle])currentStyle=savedStyle}catch{}
const idx={},draft={},expanded=new Set()
const mountedModels=new Map()
let dialogModel=null
for(const p of posts){state[p.id]??={comments:[]};idx[p.id]=0}
function show(msg){clearTimeout(timer);$('.toast').textContent=msg;timer=setTimeout(()=>$('.toast').textContent='',2100)}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{show('浏览器无法保存，本次打开期间有效')}}
function setStyle(id){
 if(!STYLE_MAP[id])return
 currentStyle=id
 try{localStorage.setItem(styleKey,id)}catch{}
 show('已切换卡片样式：'+STYLE_MAP[id].num+' '+STYLE_MAP[id].name)
 render()
}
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
 if(kind==='vinyl'&&typeof mountVinyl==='function')return mountVinyl(el,{fullscreen})
 if(kind==='holo'&&typeof mountHolo==='function')return mountHolo(el,{fullscreen})
 if(kind==='polaroid'&&typeof mountPolaroid==='function')return mountPolaroid(el,{fullscreen,images})
 if(kind==='fluid'&&typeof mountFluid==='function')return mountFluid(el,{fullscreen})
 if(kind==='sundial'&&typeof mountSundial==='function')return mountSundial(el,{fullscreen})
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
  const cls='model-stage'+(p.model==='rainglass'?' is-rain':'')+(p.tall?' is-tall':'')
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
function card(p,overrideStyle){
 const a=state[p.id],cnt=p.replies.length+a.comments.length
 const st=STYLE_MAP[overrideStyle||currentStyle]||CARD_STYLES[0]
 const modeTag=p.modeRank?'<span class="mode-pill-tag">'+esc(p.modeRank)+'</span>':''
 return '<article id="'+p.id+'" data-style="'+st.id+'"'+(st.dark?' data-dark="1"':'')+'><div class="bar"><div class="author">'+avatar(p.avatar)+'<div><b>'+p.user+'</b>'+modeTag+'<div class="meta">'+p.time+' <span class="location">·</span>'+icons['map-pin']+p.place+'</div></div></div><div class="profile">'+
 button('follow',a.follow?'check':'plus',a.follow?'取消关注':'关注',a.follow?'已关注':'关注','aria-pressed="'+!!a.follow+'"')+button('more','ellipsis','更多操作','','aria-expanded="false"')+
 '<div class="menu" hidden>'+button('hide','eye-off','隐藏这条动态','隐藏这条动态')+'</div></div></div><h2>'+p.title+'</h2><p>'+p.body+' <span class="tag">#'+p.tag+'</span></p>'+gallery(p)+'<div class="actions">'+
 button('like','heart','点赞 '+(p.likes+Number(!!a.like)),p.likes+Number(!!a.like),'aria-pressed="'+!!a.like+'"')+
 button('reply','message-circle','评论 '+cnt,cnt||'评论','aria-expanded="'+expanded.has(p.id)+'"')+
 button('save','bookmark','收藏','','aria-pressed="'+!!a.save+'"')+'</div>'+comments(p)+'</article>'
}
function quickStyleBar(){
 return '<div class="studio-bar" aria-label="快速切换卡片样式">'+
  '<span class="studio-bar-label">卡片样式 ('+STYLE_MAP[currentStyle].num+'/20)</span>'+
  '<div class="studio-chips">'+
   CARD_STYLES.map(s=>'<button type="button" class="style-chip'+(s.id===currentStyle?' on':'')+'" data-set-style="'+s.id+'">'+s.num+' '+s.name+'</button>').join('')+
  '</div></div>'
}
function previewCard(styleObj,sampleIdx){
 const samples=[
  {user:'林夏',avatar:3,time:'12 分钟前',place:'意大利 · 布莱埃斯湖',title:'清晨六点，湖面还没醒',body:'沿着木栈道走到尽头，第一艘小船刚刚离岸。在湖边坐了一整个上午。',tag:'山野漫游',photo:1,likes:128,cnt:2},
  {user:'阿远',avatar:4,time:'1 小时前',place:'美国 · 优胜美地',title:'徒步路上，遇见一位老朋友',body:'林子里有脚步声，我们停下来。它也抬头看了一会儿，然后继续吃草。',tag:'野外观察',photo:2,likes:76,cnt:1},
  {user:'小满',avatar:7,time:'昨天',place:'苏格兰 · 斯凯岛',title:'风吹开了云，山谷亮了起来',body:'带着一壶热茶出门，等到了今天穿过云层的第一束晨光。',tag:'日出时分',photo:0,likes:95,cnt:3}
 ]
 const s=samples[sampleIdx%samples.length]
 const activeNow=styleObj.id===currentStyle
 return '<div class="style-showcase-item">'+
  '<div class="style-meta-row">'+
   '<div class="style-meta-info"><span class="style-num">'+styleObj.num+'</span><strong>'+styleObj.name+'</strong><span>'+styleObj.en+' · '+styleObj.desc+'</span></div>'+
   '<button type="button" class="apply-style-btn'+(activeNow?' on':'')+'" data-set-style="'+styleObj.id+'">'+(activeNow?'当前已应用':'应用到动态流')+'</button>'+
  '</div>'+
  '<article data-style="'+styleObj.id+'"'+(styleObj.dark?' data-dark="1"':'')+' data-preview="1">'+
   '<div class="bar"><div class="author">'+avatar(s.avatar)+'<div><b>'+s.user+'</b><div class="meta">'+s.time+' <span class="location">·</span>'+icons['map-pin']+s.place+'</div></div></div>'+
   '<div class="profile">'+button('follow','plus','关注','关注','aria-pressed="false"')+'</div></div>'+
   '<h2>'+s.title+'</h2><p>'+s.body+' <span class="tag">#'+s.tag+'</span></p>'+
   '<div class="gallery"><div class="photo" style="cursor:default"><img draggable="false" alt="'+s.title+'" src="'+images[s.photo]+'"></div></div>'+
   '<div class="actions">'+button('like','heart','点赞 '+s.likes,s.likes,'aria-pressed="false"')+button('reply','message-circle','评论 '+s.cnt,s.cnt,'aria-expanded="false"')+button('save','bookmark','收藏','','aria-pressed="false"')+'</div>'+
  '</article></div>'
}

function render(){
 unmountAllModels()
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab))

 // Tab 2: 20 套标杆卡片样式展廊
 if(tab===2){
  const list=styleFamily==='all'?CARD_STYLES:CARD_STYLES.filter(s=>s.family===styleFamily)
  main.innerHTML=
   '<div class="section-head"><div><h1>20 套标杆卡片样式</h1><p>覆盖极简编辑、材质拟物、暗调画廊与先锋复古四大体系，点击即可实时应用到整个 Minest 动态流。</p></div></div>'+
   '<div class="family-tabs">'+STYLE_FAMILIES.map(([k,label])=>'<button type="button" class="family-tab'+(styleFamily===k?' on':'')+'" data-family="'+k+'">'+label+'</button>').join('')+'</div>'+
   '<div class="styles-grid">'+list.map((st,i)=>previewCard(st,i)).join('')+'</div>'
  return
 }

 // Tab 1: 标杆动态模式 (5 套标杆动态 + 2 套复刻模型)
 if(tab===1){
  const bench=posts.filter(p=>p.tier==='benchmark'&&!state[p.id].hidden)
  const reps=posts.filter(p=>p.tier==='replica'&&!state[p.id].hidden)
  main.innerHTML=
   quickStyleBar()+
   '<div class="section-head"><div><h1>5 套标杆动态卡片</h1><p>声学黑胶、3D 光学全息、拍立得摇晃显影、液态墨韵与 24h 光影日晷，均支持卡片内实时交互与全屏体验。</p></div></div>'+
   bench.map(p=>card(p)).join('')+
   '<div class="divider-banner"><span>已接入复刻模型（Snowfield 3D 雪地 & Rain Glass 雨雾玻璃）</span><span>2 套</span></div>'+
   reps.map(p=>card(p)).join('')
  mountVisibleModels()
  return
 }

 // Tab 0 (动态), Tab 3 (关注), Tab 4 (收藏)
 const filterKey=tab===3?'follow':tab===4?'save':null
 const visible=posts.filter(p=>!state[p.id].hidden&&(!filterKey||state[p.id][filterKey]))
 const barHtml=tab===0?quickStyleBar():''
 main.innerHTML=barHtml+(visible.map(p=>card(p)).join('')||'<div class="empty">'+icons[tab===4?'bookmark':'image']+'<p>'+['暂时没有可见的动态','','','关注作者后，动态会出现在这里','点击动态下方的书签，就能在这里重温'][tab]+'</p><button class="back">返回动态</button></div>')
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
 const b=e.target.closest('button')
 if(b?.dataset.setStyle){setStyle(b.dataset.setStyle);return}
 if(b?.dataset.family){styleFamily=b.dataset.family;render();return}
 const el=e.target.closest('article')
 if(el?.dataset.preview)return
 const p=el?posts.find(x=>x.id===el.id):active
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
  if(tab===3&&name==='follow'||tab===4&&name==='save'){render();return}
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
 const b=e.target.closest('.photo');if(!b||!e.isPrimary||b.closest('[data-preview]'))return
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
main.oninput=e=>{if(e.target.matches('input')&&!e.target.closest('.model-host')){draft[e.target.closest('article').id]=e.target.value;e.target.form.querySelector('button').disabled=!e.target.value.trim()}}
main.onsubmit=e=>{
 e.preventDefault();const p=posts.find(x=>x.id===e.target.closest('article').id)
 if(!p)return
 let t=e.target.querySelector('input').value.trim();if(!t)return
 state[p.id].comments.push(t);draft[p.id]='';save();updateReply(p);show('评论已保存在本机')
}
render()
