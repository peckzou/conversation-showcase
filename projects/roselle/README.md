# Roselle · 湖畔庄园

用浏览器打开 index.html 查看图册，或直接打开 Roselle.html 进入 WebGL 2 交互版。点书架上的皇冠或蝴蝶进入单件，拖动旋转、滚轮或双指缩放。点击珠宝换色，点击可开合的香水或妆盒打开。双击空白隐藏或恢复界面。藏书阁、梳妆台、咖啡角是独立布景。

## 外景
默认进入湖畔，使用底部菜单切换花庭、喷泉和白底鸟瞰。右上角可以切换日光和暮色。点主楼看室内，点钢琴进入钢琴室，点书阁返回首饰收藏。湖畔和花庭是两种独立庭院布局。外景比例依据六张参考图推定，侧面和背面为补全设计。
 
00 和 01 两份 GLB 包含静态外景。网页提供水波、倒影、光照切换和镜头控制。鸟瞰视角隐藏天空以外的远山和海面，专注于花庭模型。
 
## 画风
以低饱和象牙白和暖灰褐分隔大面。墙柜为拱形分层结构，靠线脚、立柱、珠饰、鎏金把手和两座壁炉组织细节。花形、叶形与水滴反复用于首饰和柜门。粉色集中在蔷薇主石与瓶身，翡翠弧面用宽反光，白钻用碎反射，金丝保留深色反射边缘。珠宝陈列配轻雾灰背景，香水配暮紫灰背景。

## 项目
使用 Node 22+，执行 npm install、npm run build。源代码目录生成的 index.html 是 WebGL 入口。运行 node export.mjs 和 node verify.mjs 导出及复查 61 个 GLB。node art.cjs 0 0d 1 1d model jet 15 detail J0 J1 J9 10 C2 C8 C4o 16 mobile 生成截图。npm test 检查陈列交互，需要 Chromium。python ship.py 将图册、交互版、模型和源码放在 ../shots/Villa。

atelier.js 定义造型、坐标和机位，stones.js 是单件反射和切面着色，lumiere.js 负责天空、背景和灯光参数。optics.js 实现刻面反射与瓶身屏幕空间折射。GLB 保留静态几何和透光、折射率、体积材质扩展，网页负责实时反光、交互和开合。比例与背面由画面推断，未使用参考图作为模型贴图。

## 参考
https://x.com/monawgd/status/2132473582857117855
https://x.com/monawgd/status/2134702771236741449
https://x.com/monawgd/status/2134314938206478599
https://x.com/monawgd/status/2132885332970660012
https://x.com/monawgd/status/2135051282671100274
https://x.com/monawgd/status/2133987176597823491

在书阁点「雕花」进入门板近景，点「全柜」返回。compare.html 可以左右滑动对照前后两版。单件模式的光学效果使用实时近似，受视角和画面内可见物体限制，GLB 查看器需要支持 KHR_materials_transmission、KHR_materials_ior 和 KHR_materials_volume。
