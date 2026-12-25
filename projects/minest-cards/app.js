const CARD_STYLES=[
 {id:'minest-classic',num:'01',name:'原生留白',family:'editorial',dark:false},
 {id:'swiss-grid',num:'02',name:'瑞士网格',family:'editorial',dark:false},
 {id:'kinfolk-paper',num:'03',name:'杂志纸本',family:'editorial',dark:false},
 {id:'bento-split',num:'04',name:'画报分栏',family:'editorial',dark:false},
 {id:'newspaper-broadsheet',num:'05',name:'铅字日报',family:'editorial',dark:false},
 {id:'frosted-glass',num:'06',name:'磨砂玻璃',family:'tactile',dark:false},
 {id:'polaroid-frame',num:'07',name:'宝丽来相纸',family:'tactile',dark:false},
 {id:'ceramic-neumorph',num:'08',name:'釉面陶瓷',family:'tactile',dark:false},
 {id:'linen-notebook',num:'09',name:'手帐活页',family:'tactile',dark:false},
 {id:'brushed-aluminum',num:'10',name:'阳极铝艺',family:'tactile',dark:false},
 {id:'obsidian-gallery',num:'11',name:'暗夜美术馆',family:'dark',dark:true},
 {id:'cinema-letterbox',num:'12',name:'宽银幕胶片',family:'dark',dark:true},
 {id:'eink-monochrome',num:'13',name:'墨水屏阅读',family:'dark',dark:false},
 {id:'midnight-blueprint',num:'14',name:'建筑蓝图',family:'dark',dark:true},
 {id:'vinyl-sleeve',num:'15',name:'黑胶封套',family:'dark',dark:true},
 {id:'neo-brutal',num:'16',name:'新粗野主义',family:'retro',dark:false},
 {id:'classic-mac-os',num:'17',name:'复古系统窗',family:'retro',dark:false},
 {id:'full-bleed-poster',num:'18',name:'满幅海报',family:'retro',dark:true},
 {id:'terminal-log',num:'19',name:'终端日志',family:'retro',dark:true},
 {id:'botanical-herbarium',num:'20',name:'植物标本笺',family:'retro',dark:false}
]
const STYLE_FAMILIES=[
 ['all','全部 20'],
 ['editorial','极简编辑'],
 ['tactile','材质拟物'],
 ['dark','暗调画廊'],
 ['retro','先锋复古']
]
const STYLE_MAP=Object.fromEntries(CARD_STYLES.map(s=>[s.id,s]))

const PLUGINS=[
 {id:'octapavilion',name:'縮む八面体の格子 · 48面伸缩展馆',tag:'Auxetic · ν = -1',group:'replica',model:'octapavilion',user:'KOBATAKA',avatar:4,time:'刚刚',place:'Vibe Modeling',title:'48 正八面体同步 60° 旋转 · 3倍体积负泊松比动态建筑',likes:624,replies:[['林夏','切换 8+1 图解和夜晚篝火光影，EVA 既视感拉满！',3]]},
 {id:'particles4all',name:'Particles4All · 流体刚体统一仿真',tag:'PBF · SSFR Fluid',group:'replica',model:'particles4all',user:'matsuoka-601',avatar:3,time:'刚刚',place:'WebGPU Port',title:'流体与浮力刚体统一粒子求解器 · 移动水箱壁与注水',likes:612,replies:[['阿远','拖动 box size 推墙挤出浪花和浮起球体太解压了！',4]]},
 {id:'myworld',name:'Minest My World · 3D 绘本造景箱',tag:'My World · Builder',group:'replica',model:'myworld',user:'tane@AI',avatar:7,time:'刚刚',place:'My World Studio',title:'羊皮纸 3D 微缩家园造景 · 7种屋顶材质与室内剖面切换',likes:605,replies:[['小满','点顶部「My World」标签可以直接进入整屏造景工作台！',7]]},
 {id:'stationery',name:'Stationery Shop · 7步文具手帐店',tag:'7 Steps · Wax Seal',group:'replica',model:'stationery',user:'Alex Weichart',avatar:3,time:'刚刚',place:'Stationery Shop',title:'从选封面/纸张/装订环到火漆牛皮纸盒打包拆箱的 7 步定制',likes:596,replies:[['林夏','调页数看手帐 3D 旋转变厚再封火漆拆箱太治愈了',3]]},
 {id:'bubbleportals',name:'3DGS Bubble Portals · 气泡传送门',tag:'3DGS · 5 Worlds',group:'replica',model:'bubbleportals',user:'William Liu',avatar:4,time:'刚刚',place:'Gaussian Splat Lite',title:'5 重平行场景实时视差气泡传送门 · 无缝穿行',likes:584,replies:[['林夏','穿过发光肥皂泡直接切进障子茶室太丝滑了！',3]]},
 {id:'flowboat',name:'GPGPU Flow Field · 粒子渔船',tag:'GPGPU · Flow Field',group:'replica',model:'flowboat',user:'Hemant Sable',avatar:3,time:'刚刚',place:'Three.js Lab',title:'Simplex 流场粒子渔船 · 表面发射与拖尾消散',likes:568,replies:[['阿远','360° 拖动看红白渔船化成流场彗尾太迷人了',4]]},
 {id:'waterstream',name:'Water Stream · MLS-MPM 流体水箱',tag:'MLS-MPM · Fluid',group:'replica',model:'waterstream',user:'Simone Dev',avatar:7,time:'刚刚',place:'Fluid Lab',title:'可瞄准高压水柱冲击悬浮金球与无壁流体波纹水箱',likes:556,replies:[['小满','拖动鼠标瞄准金球看伞状飞溅水花太解压了',7]]},
 {id:'eiffel',name:'Eiffel Tower · 73,000 构件建造延时',tag:'3D · 1887–1889',group:'replica',model:'eiffel',user:'Paul Honestly',avatar:4,time:'刚刚',place:'Champ de Mars, Paris',title:'埃菲尔铁塔 73,000 铁件逐层落位 3D 建造延时',likes:549,replies:[['林夏','拖时间轴从 1887 晨光一路看到 1889 夕阳塔尖太震撼',3]]},
 {id:'wizardchess',name:'Wizard’s Chess · 巫师棋石室',tag:'3D Chess · Shatter',group:'replica',model:'wizardchess',user:'Dan Dev',avatar:3,time:'刚刚',place:'The Stone Chamber',title:'哥特石室 3D 可对弈巫师棋 · 吃子碎石爆裂特效',likes:541,replies:[['阿远','点棋子就能和 AI 下棋，吃子时石像直接碎成石块！',4]]},
 {id:'liquidglass',name:'Infinite Liquid Glass · 液态玻璃',tag:'WebGL · RGB Dispersion',group:'replica',model:'liquidglass',user:'Shader Studio',avatar:3,time:'刚刚',place:'Stockholm',title:'液态玻璃无限画廊 · 边缘色散与折射',likes:528,replies:[['林夏','快速拖动时的边缘色散和液态玻璃拉扯感太绝了！',3]]},
 {id:'jellotype',name:'Jello Caustics · 3D Type',tag:'3D Type · WebGL Caustics',group:'type3d',model:'jellotype',user:'Cora Mat',avatar:7,time:'刚刚',place:'3D Type Studio',title:'PLAY NICE · 果冻焦散、虹彩与弹性软体 3D 字',likes:512,replies:[['阿远','点击果冻字会弹跳晃动，还能直接改字！',4]]},
 {id:'prismbench',name:'Prism & Caustics · 光学实验台',tag:'Optics · 9 Forms',group:'replica',model:'prismbench',user:'AA',avatar:4,time:'刚刚',place:'Montreal',title:'9 种晶体折射、多光束色散与暗纹纸面焦散',likes:494,replies:[['小满','拖动光源方块看七芒星折射彩虹太治愈了',7]]},
 {id:'inkfield',name:'Ink Field · 流动水墨',tag:'Fluid · Navier-Stokes',group:'replica',model:'inkfield',user:'Min Zhou',avatar:3,time:'刚刚',place:'宣纸水墨',title:'宣纸淡墨扩散 · 流体漩涡与五色颜料交融',likes:486,replies:[['林夏','朱砂和松绿在宣纸上卷出漩涡的样子太美了',3]]},
 {id:'shining',name:'Shining · 3D 互动绘本',tag:'8 Scenes · EN/KO',group:'replica',model:'shining',user:'302chanwoo',avatar:7,time:'刚刚',place:'Picture Book',title:'星光与黑猫的八幕 3D 互动绘本',likes:475,replies:[['阿远','点右下角发光星点一幕幕翻过去像在看艺术电影',4]]},
 {id:'reactivegrid',name:'Reactive Images Grid · 力场图阵',tag:'Force Field · 360 Tiles',group:'replica',model:'reactivegrid',user:'Franco',avatar:4,time:'刚刚',place:'Living Canvas',title:'360 格光标力场图阵 · 3D 景深鼓泡与平移缩放',likes:468,replies:[]},
 {id:'sagrada',name:'圣家族大教堂 · Sagrada Família',tag:'3D WebGL · Walkthrough',group:'replica',model:'sagrada',user:'OpenSpires',avatar:4,time:'刚刚',place:'Barcelona, Spain',title:'Basílica de la Sagrada Família · 3D 光影漫游',likes:462,replies:[['林夏','切换 Golden hour 看彩色花窗投影太震撼了！',3]]},
 {id:'gemvault',name:'Minest 宝石库 · 异世界秘宝',tag:'宝石库 · 9系 27款',group:'gemvault',model:'gemvault',user:'藍猫屋 · Honey Sugar',avatar:7,time:'刚刚',place:'Gem Vault',title:'十二星宫钥匙星镜 / 星月水晶耳挂 / 晶柱项链 / 月相圣剑 / 星云魔导盒',likes:448,replies:[['小满','点进「宝石库」标签可以一次看全部 9 套 27 色宝石模型！',7]]},
 {id:'balloon',name:'Helium Balloon · 3D Type',tag:'3D Type · WebGL',group:'type3d',model:'balloon',user:'Minest',avatar:3,time:'刚刚',place:'3D Type Studio',title:'FLOAT · 充气箔膜 3D 气球字体',likes:386,replies:[['林夏','切换 Chrome 和 Pearl 材质再打开微风太解压了！',3]]},
 {id:'journal',name:'3D 电子手帐本',tag:'3D Journal',group:'replica',model:'journal',user:'リリ',avatar:3,time:'刚刚',place:'日光书桌',title:'电子手帐堆一堆 · 翻页与贴纸拼贴',likes:342,replies:[['阿远','翻页光影和回形针鼠尾草封皮太真实了',4]]},
 {id:'premotio',name:'Premotio 3D 卡片动效',tag:'7 Modes · 3D',group:'replica',model:'premotio',user:'林夏',avatar:3,time:'1 分钟前',place:'Motion Lab',title:'Carousel / Rings / Trails / Gravity 七合一',likes:298,replies:[]},
 {id:'dotforge',name:'DotForge 抖动融球',tag:'Bayer Dither',group:'replica',model:'dotforge',user:'阿远',avatar:4,time:'2 分钟前',place:'Shader Lab',title:'实时 4×4 Bayer 像素抖动着色器',likes:276,replies:[]},
 {id:'asciimagic',name:'ASCII Magic 半调字符画',tag:'Halftone · ASCII',group:'replica',model:'asciimagic',user:'小满',avatar:7,time:'3 分钟前',place:'京都 · 秋枫',title:'秋枫五重塔与 3D 环面半调动态画',likes:264,replies:[]},
 {id:'dialkit',name:'DialKit 叠层海报调参',tag:'Live Tuner',group:'replica',model:'dialkit',user:'林夏',avatar:3,time:'4 分钟前',place:'Studio',title:'Bloom 叠层海报实时倾角与层数调参台',likes:251,replies:[]},
 {id:'snowfield',name:'Snowfield 3D 雪地',tag:'3D WebGL',group:'replica',model:'snowfield',user:'林夏',avatar:3,time:'6 分钟前',place:'北海道',title:'在雪地上写下今天的愿望',likes:214,replies:[['阿远','咯吱声太治愈了',4]]},
 {id:'rainglass',name:'Rain Glass 雨雾玻璃',tag:'Shader',group:'replica',model:'rainglass',user:'小满',avatar:7,time:'8 分钟前',place:'温德米尔',title:'窗外下起了温德米尔的小雨',likes:189,replies:[['林夏','滑动擦雾的折射太真实',3]]},
 {id:'vinyl',name:'黑胶声波唱片',tag:'01 · Audio',group:'benchmark',model:'vinyl',user:'阿远',avatar:4,time:'10 分钟前',place:'下北泽',title:'把今晚的雨声压进一张黑胶',likes:318,replies:[['林夏','拖着唱片搓盘太有趣了',3]]},
 {id:'holo',name:'3D 光学全息卡',tag:'02 · 3D Foil',group:'benchmark',model:'holo',user:'林夏',avatar:3,time:'12 分钟前',place:'苏黎世',title:'随视线折射彩虹光谱的全息卡',likes:286,replies:[['阿远','钛金镀膜光泽很细腻',4]]},
 {id:'polaroid',name:'拍立得摇晃显影',tag:'03 · Analog',group:'benchmark',model:'polaroid',user:'小满',avatar:7,time:'15 分钟前',place:'京都',title:'晃动相纸等记忆慢慢显影',likes:264,replies:[]},
 {id:'fluid',name:'液态墨韵流沙',tag:'04 · Fluid',group:'benchmark',model:'fluid',user:'林夏',avatar:3,time:'18 分钟前',place:'墨流工坊',title:'指尖搅动一池流动的翠玉松烟',likes:241,replies:[]},
 {id:'sundial',name:'光影建筑日晷',tag:'05 · Lighting',group:'benchmark',model:'sundial',user:'阿远',avatar:4,time:'25 分钟前',place:'直岛',title:'拖动太阳看一整天建筑光影',likes:279,replies:[]}
]
const PHOTO_POSTS=[
 {id:'lake',user:'林夏',avatar:3,time:'12 分钟前',place:'布莱埃斯湖',title:'清晨六点，湖面还没醒',photos:[1,5,0],likes:128,replies:[['阿远','好像能听见划水的声音。',4],['小满','第二张湖水太美了！',7]]},
 {id:'deer',user:'阿远',avatar:4,time:'1 小时前',place:'优胜美地',title:'徒步路上，遇见一位老朋友',photos:[2],likes:76,replies:[['林夏','隔着屏幕也屏住了呼吸。',3]]},
 {id:'sunrise',user:'小满',avatar:7,time:'昨天',place:'斯凯岛',title:'风吹开了云，山谷亮了起来',photos:[0,1],likes:95,replies:[]}
]
const ALL_POSTS=[...PLUGINS,...PHOTO_POSTS]

const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog')
const navBtns=[...document.querySelectorAll('.nav-pills button')]
const savedToggle=$('#savedToggle'),savedCountEl=$('#savedCount'),themeToggle=$('#themeToggle')

const key='minest:feed-demo:v1',styleKey='minest:card-style:v1',savedPluginKey='minest:saved-plugins:v1',themeKey='minest:hub-theme:v1'
let state={},savedSet=new Set(),currentStyle='minest-classic'
let tab=0,pluginGroup='all',styleFamily='all',savedOnly=false,activeDlg=null,timer
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
try{const s=localStorage.getItem(styleKey);if(s&&STYLE_MAP[s])currentStyle=s}catch{}
try{savedSet=new Set(JSON.parse(localStorage.getItem(savedPluginKey))||[])}catch{}
try{if(localStorage.getItem(themeKey)==='light')document.body.classList.add('light')}catch{}

const idx={},draft={},expanded=new Set()
const mountedModels=new Map()
let dialogModel=null
for(const p of ALL_POSTS){state[p.id]??={comments:[]};idx[p.id]=0}

function show(msg){clearTimeout(timer);$('.toast').textContent=msg;timer=setTimeout(()=>$('.toast').textContent='',1900)}
function saveState(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function saveBookmarks(){
 try{localStorage.setItem(savedPluginKey,JSON.stringify([...savedSet]))}catch{}
 savedCountEl.textContent=savedSet.size
}
saveBookmarks()

function setStyle(id){
 if(!STYLE_MAP[id])return
 currentStyle=id
 try{localStorage.setItem(styleKey,id)}catch{}
 show('已应用样式：'+STYLE_MAP[id].num+' '+STYLE_MAP[id].name)
 render()
}

const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const avatar=i=>'<img class="avatar" alt="" src="'+images[i]+'">'
const button=(cls,icon,label,extra='',attr='')=>'<button type="button" class="'+cls+'" aria-label="'+label+'" '+attr+'>'+icons[icon]+extra+'</button>'

let stageObserver=null
function unmountAllModels(){
 if(stageObserver){stageObserver.disconnect();stageObserver=null}
 for(const inst of mountedModels.values()){try{inst.destroy()}catch{}}
 mountedModels.clear()
}
function mountModelInto(el,kind,fullscreen=false){
 if(kind==='octapavilion'&&typeof mountOctaPavilion==='function')return mountOctaPavilion(el,{fullscreen})
 if(kind==='particles4all'&&typeof mountParticles4All==='function')return mountParticles4All(el,{fullscreen})
 if(kind==='myworld'&&typeof mountMyWorld==='function')return mountMyWorld(el,{fullscreen})
 if(kind==='stationery'&&typeof mountStationeryShop==='function')return mountStationeryShop(el,{fullscreen})
 if(kind==='bubbleportals'&&typeof mountBubblePortals==='function')return mountBubblePortals(el,{fullscreen})
 if(kind==='flowboat'&&typeof mountFlowBoat==='function')return mountFlowBoat(el,{fullscreen})
 if(kind==='waterstream'&&typeof mountWaterStream==='function')return mountWaterStream(el,{fullscreen})
 if(kind==='eiffel'&&typeof mountEiffelTower==='function')return mountEiffelTower(el,{fullscreen})
 if(kind==='wizardchess'&&typeof mountWizardChess==='function')return mountWizardChess(el,{fullscreen})
 if(kind==='liquidglass'&&typeof mountLiquidGlass==='function')return mountLiquidGlass(el,{fullscreen,images})
 if(kind==='jellotype'&&typeof mountJelloType==='function')return mountJelloType(el,{fullscreen})
 if(kind==='prismbench'&&typeof mountPrismBench==='function')return mountPrismBench(el,{fullscreen})
 if(kind==='inkfield'&&typeof mountInkField==='function')return mountInkField(el,{fullscreen})
 if(kind==='shining'&&typeof mountShining==='function')return mountShining(el,{fullscreen})
 if(kind==='reactivegrid'&&typeof mountReactiveGrid==='function')return mountReactiveGrid(el,{fullscreen,images})
 if(kind==='sagrada'&&typeof mountSagrada==='function')return mountSagrada(el,{fullscreen})
 if(kind==='gemvault'&&typeof mountGemVaultPreview==='function')return mountGemVaultPreview(el,{fullscreen})
 if(kind&&kind.startsWith('gem:')&&typeof mountGemPiece==='function')return mountGemPiece(el,kind.slice(4),{fullscreen})
 if(kind==='balloon'&&typeof mountHeliumBalloon==='function')return mountHeliumBalloon(el,{fullscreen})
 if(kind==='journal'&&typeof mountJournal==='function')return mountJournal(el,{fullscreen,images})
 if(kind==='premotio'&&typeof mountPremotio==='function')return mountPremotio(el,{fullscreen,images})
 if(kind==='dotforge'&&typeof mountDotForge==='function')return mountDotForge(el,{fullscreen})
 if(kind==='asciimagic'&&typeof mountAsciiMagic==='function')return mountAsciiMagic(el,{fullscreen})
 if(kind==='dialkit'&&typeof mountDialKit==='function')return mountDialKit(el,{fullscreen})
 if(kind==='snowfield'&&typeof mountSnowfield==='function')return mountSnowfield(el,{fullscreen})
 if(kind==='rainglass'&&typeof mountRainGlass==='function')return mountRainGlass(el,{fullscreen,bgSrc:typeof rainBg==='string'?rainBg:''})
 if(kind==='vinyl'&&typeof mountVinyl==='function')return mountVinyl(el,{fullscreen})
 if(kind==='holo'&&typeof mountHolo==='function')return mountHolo(el,{fullscreen})
 if(kind==='polaroid'&&typeof mountPolaroid==='function')return mountPolaroid(el,{fullscreen,images})
 if(kind==='fluid'&&typeof mountFluid==='function')return mountFluid(el,{fullscreen})
 if(kind==='sundial'&&typeof mountSundial==='function')return mountSundial(el,{fullscreen})
 return null
}
function mountOneStage(stage){
 const id=stage.dataset.key,kind=stage.dataset.model
 if(!id||mountedModels.has(id))return
 if(activeDlg&&(activeDlg.plugin?.id===id||('gem-'+activeDlg.gem?.id)===id))return
 const host=stage.querySelector('.plugin-host,.model-host,.gem-host')
 if(!host)return
 const inst=mountModelInto(host,kind,false)
 if(inst)mountedModels.set(id,inst)
}
function unmountOneStage(stage){
 const id=stage.dataset.key
 if(!id||!mountedModels.has(id))return
 try{mountedModels.get(id).destroy()}catch{}
 mountedModels.delete(id)
}
function mountVisibleModels(){
 unmountAllModels()
 const stages=[...main.querySelectorAll('[data-model]')]
 if(!stages.length)return
 if('IntersectionObserver' in window){
  stageObserver=new IntersectionObserver(entries=>{
   for(const en of entries){
    if(en.isIntersecting)mountOneStage(en.target)
    else unmountOneStage(en.target)
   }
  },{rootMargin:'120px 0px',threshold:0.01})
  for(const stage of stages)stageObserver.observe(stage)
 } else {
  for(const stage of stages)mountOneStage(stage)
 }
}

function pluginTileHTML(p){
 const isSaved=savedSet.has('p:'+p.id)
 const cls='plugin-stage'+(p.model==='rainglass'?' is-rain':'')
 return '<div class="plugin-tile" id="tile-'+p.id+'">'+
  '<div class="'+cls+'" data-key="'+p.id+'" data-model="'+p.model+'">'+
   '<div class="plugin-host"></div>'+
  '</div>'+
  '<div class="plugin-foot">'+
   '<div class="plugin-title-grp"><span class="plugin-name">'+esc(p.name)+'</span><span class="plugin-tag">'+esc(p.tag)+'</span></div>'+
   '<div class="plugin-acts">'+
    '<button type="button" class="tile-btn'+(isSaved?' saved':'')+'" data-bookmark="p:'+p.id+'" title="收藏" aria-label="收藏">'+icons.bookmark+'</button>'+
    '<button type="button" class="tile-btn" data-open-plugin="'+p.id+'" title="全屏体验" aria-label="全屏体验">'+icons.expand+'</button>'+
   '</div>'+
  '</div>'+
 '</div>'
}

const MINI_SAMPLES=[
 {user:'林夏',av:3,title:'清晨六点，湖面还没醒',photo:1,likes:'128'},
 {user:'阿远',av:4,title:'优胜美地林间晨光',photo:2,likes:'76'},
 {user:'小满',av:7,title:'风吹开了斯凯岛的云',photo:0,likes:'95'}
]

function styleTileHTML(st,i){
 const s=MINI_SAMPLES[i%MINI_SAMPLES.length]
 const isActive=st.id===currentStyle
 const isSaved=savedSet.has('s:'+st.id)
 return '<div class="style-tile'+(isActive?' active':'')+'" data-preview-style="'+st.id+'">'+
  '<div class="style-stage">'+
   '<div class="style-mini-wrap">'+
    '<div class="mini-card" data-style="'+st.id+'"'+(st.dark?' data-dark="1"':'')+'>'+
     '<div class="mini-top"><div class="mini-user"><img class="mini-av" alt="" src="'+images[s.av]+'"><span class="mini-u">'+s.user+'</span></div><span class="mini-pill">+ 关注</span></div>'+
     '<div class="mini-h">'+s.title+'</div>'+
     '<div class="mini-media"><img draggable="false" alt="" src="'+images[s.photo]+'"></div>'+
     '<div class="mini-bar"><span>♥ '+s.likes+'</span><span>★</span></div>'+
    '</div>'+
   '</div>'+
  '</div>'+
  '<div class="style-foot">'+
   '<div class="style-title-grp"><span class="style-code">'+st.num+'</span><span class="style-name">'+st.name+'</span></div>'+
   '<div class="plugin-acts">'+
    '<button type="button" class="tile-btn'+(isSaved?' saved':'')+'" data-bookmark="s:'+st.id+'" title="收藏样式" aria-label="收藏样式">'+icons.bookmark+'</button>'+
    '<button type="button" class="use-pill'+(isActive?' on':'')+'" data-set-style="'+st.id+'">'+(isActive?'使用中':'应用')+'</button>'+
   '</div>'+
  '</div>'+
 '</div>'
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
 return '<div class="gallery" data-key="'+p.id+'"><button class="photo" aria-label="'+(big?'关闭预览':'查看大图')+'"><img draggable="false" alt="'+p.title+'" src="'+images[p.photos[i]]+'"></button>'+
 (n===1?'':'<span class="count">'+(i+1)+' / '+n+'</span>'+button('prev','chevron-left','上一张')+button('next','chevron-right','下一张')+'<div class="dots">'+p.photos.map((_,j)=>'<i class="'+(i===j?'on':'')+'"></i>').join('')+'</div>')+
 '</div>'
}

function comments(p){
 const a=state[p.id],rows=[...p.replies,...a.comments.map(t=>['我',t,6])]
 return '<div class="comments" '+(expanded.has(p.id)?'':'hidden')+'>'+rows.map(([u,t,im],i)=>'<div class="comment">'+avatar(im)+'<div><b>'+u+'</b>'+esc(t)+'</div>'+(i>=p.replies.length?'<button data-remove="'+(i-p.replies.length)+'">删除</button>':'')+'</div>').join('')+'<form>'+avatar(6)+'<input aria-label="写评论" placeholder="写点什么…" maxlength="300" value="'+esc(draft[p.id]||'')+'"><button aria-label="发送" '+(draft[p.id]?.trim()?'':'disabled')+'>'+icons['arrow-up']+'</button></form></div>'
}

function feedCard(p,overrideStyle){
 const a=state[p.id],cnt=p.replies.length+a.comments.length
 const st=STYLE_MAP[overrideStyle||currentStyle]||CARD_STYLES[0]
 return '<article id="'+p.id+'" data-style="'+st.id+'"'+(st.dark?' data-dark="1"':'')+'><div class="bar"><div class="author">'+avatar(p.avatar)+'<div><b>'+p.user+'</b><div class="meta">'+p.time+' · '+p.place+'</div></div></div><div class="profile">'+
 button('follow',a.follow?'check':'plus',a.follow?'取消关注':'关注',a.follow?'已关注':'关注','aria-pressed="'+!!a.follow+'"')+'</div></div><h2>'+p.title+'</h2>'+gallery(p)+'<div class="actions">'+
 button('like','heart','点赞 '+(p.likes+Number(!!a.like)),p.likes+Number(!!a.like),'aria-pressed="'+!!a.like+'"')+
 button('reply','message-circle','评论 '+cnt,cnt||'评论','aria-expanded="'+expanded.has(p.id)+'"')+
 button('save','bookmark','收藏','','aria-pressed="'+!!a.save+'"')+'</div>'+comments(p)+'</article>'
}

function render(){
 unmountAllModels()
 navBtns.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.tab)===tab)))
 savedToggle.classList.toggle('on',savedOnly)

 const filteredPlugins=PLUGINS.filter(p=>(pluginGroup==='all'||p.group===pluginGroup)&&(!savedOnly||savedSet.has('p:'+p.id)))
 const filteredStyles=CARD_STYLES.filter(s=>(styleFamily==='all'||s.family===styleFamily)&&(!savedOnly||savedSet.has('s:'+s.id)))

 if(tab===0){
  let html=''
  if(filteredPlugins.length){
   html+='<div class="plugin-grid">'+filteredPlugins.map(pluginTileHTML).join('')+'</div>'
  }
  if(filteredStyles.length){
   html+='<div class="section-label"><b>卡片样式</b><span>'+filteredStyles.length+' / 20</span></div>'+
    '<div class="subbar"><div class="filter-row">'+
    STYLE_FAMILIES.map(([k,l])=>'<button type="button" class="fchip'+(styleFamily===k?' on':'')+'" data-family="'+k+'">'+l+'</button>').join('')+
    '</div></div>'+
    '<div class="style-grid">'+filteredStyles.map(styleTileHTML).join('')+'</div>'
  }
  main.innerHTML=html||'<div style="text-align:center;padding:80px 0;color:var(--muted)">暂无收藏的插件或样式</div>'
  mountVisibleModels()
  return
 }

 if(tab===1){
  const groups=[['all','全部 30'],['replica','复刻插件 22'],['type3d','3D Type 2'],['gemvault','宝石库 1'],['benchmark','标杆动态 5']]
  main.innerHTML=
   '<div class="subbar"><div class="filter-row">'+
   groups.map(([k,l])=>'<button type="button" class="fchip'+(pluginGroup===k?' on':'')+'" data-pgroup="'+k+'">'+l+'</button>').join('')+
   '</div></div>'+
   (filteredPlugins.length?'<div class="plugin-grid">'+filteredPlugins.map(pluginTileHTML).join('')+'</div>':'<div style="text-align:center;padding:80px 0;color:var(--muted)">暂无匹配的动态插件</div>')
  mountVisibleModels()
  return
 }

 if(tab===6){
  main.innerHTML=
   '<div class="section-label"><b>Minest · My World 3D 绘本造景工作台</b><span>羊皮纸造景工具 · 7种屋顶 · 室内剖面 · 昼夜光影</span></div>'+
   '<div class="myworld-studio" id="myworldStudio"></div>'
  const hostEl=$('#myworldStudio')
  if(hostEl&&typeof mountMyWorld==='function'){
   const inst=mountMyWorld(hostEl,{fullscreen:true,studio:true})
   if(inst)mountedModels.set('myworld-studio',inst)
  }
  return
 }

 if(tab===5){
  const cols=typeof GEM_COLLECTIONS!=='undefined'?GEM_COLLECTIONS:[]
  const filteredGems=cols.filter(g=>!savedOnly||savedSet.has('g:'+g.id))
  main.innerHTML=
   '<div class="section-label"><b>Minest 宝石库 · 藍猫屋 &amp; Honey Sugar</b><span>'+filteredGems.length+' 系列 · 27 款实装</span></div>'+
   (filteredGems.length?'<div class="gem-grid">'+filteredGems.map(gemTileHTML).join('')+'</div>':'<div style="text-align:center;padding:80px 0;color:var(--muted)">暂无收藏的宝石模型</div>')
  mountVisibleModels()
  return
 }

 if(tab===4){
  const typePlugins=PLUGINS.filter(p=>p.group==='type3d'&&(!savedOnly||savedSet.has('p:'+p.id)))
  main.innerHTML=
   '<div class="section-label"><b>3D Type Studio</b><span>'+typePlugins.length+' 套实时 3D 字体引擎</span></div>'+
   (typePlugins.length?'<div class="plugin-grid">'+typePlugins.map(pluginTileHTML).join('')+'</div>':'<div style="text-align:center;padding:80px 0;color:var(--muted)">暂无收藏的 3D Type 模型</div>')
  mountVisibleModels()
  return
 }

 if(tab===2){
  main.innerHTML=
   '<div class="subbar"><div class="filter-row">'+
   STYLE_FAMILIES.map(([k,l])=>'<button type="button" class="fchip'+(styleFamily===k?' on':'')+'" data-family="'+k+'">'+l+'</button>').join('')+
   '</div></div>'+
   (filteredStyles.length?'<div class="style-grid">'+filteredStyles.map(styleTileHTML).join('')+'</div>':'<div style="text-align:center;padding:80px 0;color:var(--muted)">暂无匹配的卡片样式</div>')
  return
 }

 // Tab 3: Live Feed Preview with current applied card style
 main.innerHTML=
  '<div class="feed-wrap">'+
   '<div class="subbar"><div class="filter-row">'+
   CARD_STYLES.map(s=>'<button type="button" class="fchip'+(s.id===currentStyle?' on':'')+'" data-set-style="'+s.id+'">'+s.num+' '+s.name+'</button>').join('')+
   '</div></div>'+
   ALL_POSTS.map(p=>feedCard(p)).join('')+
  '</div>'
 mountVisibleModels()
}

function gemTileHTML(g){
 const isSaved=savedSet.has('g:'+g.id)
 return '<div class="gem-tile" id="gem-'+g.id+'">'+
  '<div class="gem-stage" data-key="gem-'+g.id+'" data-model="gem:'+g.id+'">'+
   '<div class="gem-host"></div>'+
  '</div>'+
  '<div class="plugin-foot">'+
   '<div class="plugin-title-grp"><span class="plugin-name">'+esc(g.name)+'</span><span class="plugin-tag">'+esc(g.badge)+'</span></div>'+
   '<div class="plugin-acts">'+
    '<button type="button" class="tile-btn'+(isSaved?' saved':'')+'" data-bookmark="g:'+g.id+'" title="收藏" aria-label="收藏">'+icons.bookmark+'</button>'+
    '<button type="button" class="tile-btn" data-open-gem="'+g.id+'" title="全屏鉴赏" aria-label="全屏鉴赏">'+icons.expand+'</button>'+
   '</div>'+
  '</div>'+
 '</div>'
}

function openGemModal(gemId){
 const cols=typeof GEM_COLLECTIONS!=='undefined'?GEM_COLLECTIONS:[]
 const g=cols.find(x=>x.id===gemId)
 if(!g)return
 const mkey='gem-'+g.id
 if(mountedModels.has(mkey)){try{mountedModels.get(mkey).destroy()}catch{};mountedModels.delete(mkey)}
 activeDlg={type:'gem',gem:g}
 dialog.setAttribute('aria-label',g.name)
 dialog.innerHTML=
  '<div class="dlg-head"><span>'+esc(g.name)+'</span><span class="plugin-tag">'+esc(g.tag)+'</span></div>'+
  '<div class="plugin-stage" data-key="'+mkey+'" data-model="gem:'+g.id+'"><div class="plugin-host"></div></div>'+
  button('close','x','关闭全屏')
 dialog.showModal()
 const host=dialog.querySelector('.plugin-host')
 if(host)dialogModel=mountModelInto(host,'gem:'+g.id,true)
}

function openPluginModal(pluginId){
 const p=PLUGINS.find(x=>x.id===pluginId)
 if(!p)return
 if(mountedModels.has(p.id)){try{mountedModels.get(p.id).destroy()}catch{};mountedModels.delete(p.id)}
 activeDlg={type:'plugin',plugin:p}
 dialog.setAttribute('aria-label',p.name)
 dialog.innerHTML=
  (p.model==='sagrada'?'':'<div class="dlg-head"><span>'+esc(p.name)+'</span><span class="plugin-tag">'+esc(p.tag)+'</span></div>')+
  '<div class="plugin-stage'+(p.model==='rainglass'?' is-rain':'')+'" data-key="'+p.id+'" data-model="'+p.model+'"><div class="plugin-host"></div></div>'+
  button('close','x','关闭全屏')
 dialog.showModal()
 const host=dialog.querySelector('.plugin-host')
 if(host)dialogModel=mountModelInto(host,p.model,true)
}

function openStyleModal(styleId){
 const st=STYLE_MAP[styleId]
 if(!st)return
 activeDlg={type:'style',style:st}
 const isActive=st.id===currentStyle
 dialog.setAttribute('aria-label',st.name)
 dialog.innerHTML=
  '<div class="dlg-head"><span>'+st.num+' '+esc(st.name)+'</span><button type="button" class="use-pill'+(isActive?' on':'')+'" data-set-style="'+st.id+'">'+(isActive?'当前使用中':'应用此样式')+'</button></div>'+
  '<div class="dlg-style-preview"><div class="dlg-style-inner feed-wrap">'+feedCard(PHOTO_POSTS[0],st.id)+'</div></div>'+
  button('close','x','关闭预览')
 dialog.showModal()
}

navBtns.forEach(b=>b.onclick=()=>{tab=Number(b.dataset.tab);render();window.scrollTo(0,0)})
savedToggle.onclick=()=>{savedOnly=!savedOnly;render()}
themeToggle.onclick=()=>{
 const isLight=document.body.classList.toggle('light')
 try{localStorage.setItem(themeKey,isLight?'light':'dark')}catch{}
}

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

function updateReply(p){
 const el=document.getElementById(p.id);if(!el)return
 const cnt=p.replies.length+state[p.id].comments.length
 el.querySelector('.comments').outerHTML=comments(p)
 const b=el.querySelector('.reply');b.innerHTML=icons['message-circle']+(cnt||'评论');b.setAttribute('aria-expanded',expanded.has(p.id))
}

document.addEventListener('click',e=>{
 if(e.target.closest('.plugin-host,.model-host,.gem-host'))return
 const b=e.target.closest('button')
 if(b?.matches('.close')){if(dialog.open)dialog.close();return}
 if(b?.dataset.bookmark){
  const k=b.dataset.bookmark
  if(savedSet.has(k)){savedSet.delete(k);show('已取消收藏')}
  else{savedSet.add(k);show('已收藏')}
  saveBookmarks();render();return
 }
 if(b?.dataset.openPlugin){openPluginModal(b.dataset.openPlugin);return}
 if(b?.dataset.openGem){openGemModal(b.dataset.openGem);return}
 if(b?.dataset.setStyle){
  setStyle(b.dataset.setStyle)
  if(dialog.open&&activeDlg?.type==='style')openStyleModal(b.dataset.setStyle)
  return
 }
 if(b?.dataset.family){styleFamily=b.dataset.family;render();return}
 if(b?.dataset.pgroup){pluginGroup=b.dataset.pgroup;render();return}

 // Clicking anywhere on a style tile opens live full-size preview
 const stTile=e.target.closest('.style-tile')
 if(stTile&&!b){openStyleModal(stTile.dataset.previewStyle);return}

 // Feed card controls (Tab 3)
 const el=e.target.closest('article')
 const p=el?ALL_POSTS.find(x=>x.id===el.id):activeDlg?.post
 if(!b||!p)return
 const a=state[p.id]
 if(b.matches('.prev,.next'))return change(p,b.matches('.prev')?-1:1)
 if(b.matches('.expand-model')){openPluginModal(p.id);return}
 if(b.matches('.photo')){
  if(dialog.open)return dialog.close()
  activeDlg={type:'photo',post:p}
  dialog.innerHTML=gallery(p,true)+button('close','x','关闭预览')
  dialog.showModal();return
 }
 if(b.matches('.reply')){
  const open=expanded.has(p.id)
  if(open)expanded.delete(p.id);else expanded.add(p.id)
  updateReply(p);if(!open)el.querySelector('input')?.focus();return
 }
 if(b.hasAttribute('data-remove')){a.comments.splice(+b.dataset.remove,1);saveState();updateReply(p);return}
 if(b.matches('.like,.follow,.save')){
  const name=b.className;a[name]=!a[name];saveState()
  if(name==='save')show(a.save?'已收藏':'已取消收藏')
  const tmp=document.createElement('div');tmp.innerHTML=feedCard(p)
  const fresh=tmp.querySelector('.'+name)
  b.innerHTML=fresh.innerHTML;for(const attr of ['aria-pressed','aria-label'])b.setAttribute(attr,fresh.getAttribute(attr))
 }
})

dialog.onclose=()=>{
 const closed=activeDlg
 if(dialogModel){try{dialogModel.destroy()}catch{};dialogModel=null}
 dialog.innerHTML='';activeDlg=null
 if(closed?.type==='plugin'){
  const stage=main.querySelector('[data-key="'+closed.plugin.id+'"][data-model]')
  const host=stage?.querySelector('.plugin-host,.model-host')
  if(host){const inst=mountModelInto(host,closed.plugin.model,false);if(inst)mountedModels.set(closed.plugin.id,inst)}
 }
 if(closed?.type==='gem'){
  const mkey='gem-'+closed.gem.id
  const stage=main.querySelector('[data-key="'+mkey+'"][data-model]')
  const host=stage?.querySelector('.gem-host')
  if(host){const inst=mountModelInto(host,'gem:'+closed.gem.id,false);if(inst)mountedModels.set(mkey,inst)}
 }
}

main.oninput=e=>{
 if(e.target.matches('input')&&!e.target.closest('.plugin-host,.model-host')){
  const id=e.target.closest('article')?.id;if(!id)return
  draft[id]=e.target.value;e.target.form.querySelector('button').disabled=!e.target.value.trim()
 }
}
main.onsubmit=e=>{
 e.preventDefault()
 const id=e.target.closest('article')?.id,p=ALL_POSTS.find(x=>x.id===id)
 if(!p)return
 const t=e.target.querySelector('input').value.trim();if(!t)return
 state[p.id].comments.push(t);draft[p.id]='';saveState();updateReply(p);show('评论已保存')
}

render()
