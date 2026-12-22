from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import shutil
out=Path('../shots/Villa')
out.mkdir(exist_ok=True,parents=True)
shutil.copyfile('index.html',out/'Roselle.html')
outside=[('0','湖畔全景','穹顶、白桥与水榭'),('0d','湖上暮色','拱窗与桥灯倒影'),('1','海岸花庭','花篱、秋千与钢琴棚'),('model','花庭鸟瞰','白底模型视角'),('1d','花庭入夜','暖窗与水光'),('jet','喷泉近景','四瓣池沿与三层水景')]
plates=outside+[('15','公主藏书阁','拱形书架与双壁炉'),('detail','柜门浮雕','卷草、贝壳与珍珠花心'),('J0','蔷薇花雨','粉晶、水滴与银色花星'),('J1','翡翠月桂','金丝、弧面石与双层碎钻'),('J9','紫晶蝶坠','紫晶、海蓝宝与水滴珍珠'),('10','梳妆台','三面镜与珍珠滚边'),('C2','蔷薇来信','心形瓶与玫瑰瓶塞'),('C8','长夏余晖','香槟色瓶身与金冠'),('C4o','丝带首饰盒','珍珠、粉缎与镜面'),('16','海风咖啡角','黄铜刻度与白瓷杯')]
html='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Roselle · 湖畔庄园</title><style>body{margin:0 auto;max-width:1100px;padding:0 5%;background:#f8f5ef;color:#474255;font:15px Georgia,"Noto Serif CJK SC",serif}header{text-align:center;padding:42px 0 28px}h1{font:italic 48px Georgia;margin:0}header p{letter-spacing:.3em}main{display:grid;grid-template-columns:1fr 1fr;gap:30px}article:first-child{grid-column:1/-1;display:grid;grid-template-columns:57% 1fr;align-items:center}article:first-child div{text-align:center}img{display:block;width:100%}h2{font-size:21px;font-weight:400;letter-spacing:.15em;margin:12px 0 4px}p{color:#766969;margin:10px 0 18px}a{color:inherit;text-decoration:none}div>a{display:inline-block;border-bottom:1px solid #b9a88b;padding-bottom:4px}footer{text-align:center;margin:50px 0}small{letter-spacing:.2em;color:#876854}@media(max-width:650px){main,article:first-child{display:block}article,article:first-child{text-align:center;margin-bottom:36px}}article:first-child{display:block}article:first-child div{margin-bottom:14px}article:nth-child(6){grid-column:1/-1}article:nth-child(6) div{text-align:center}</style><header><h1>Roselle</h1><p>湖畔庄园</p><a href="compare.html">珠宝与柜体细节对比 ↗</a></header><main>'''
extras=[Path('compare.html'),*Path('.').glob('old*.jpg')]
for f in extras:shutil.copy(f,out/f.name)
files=[f.name for f in extras]
for i,(n,title,desc) in enumerate(plates):
 f='art'+n+'.jpg'
 shutil.copyfile(f,out/f)
 files.append(f)
 uri={'0d':'view=0&light=dusk','1d':'view=1&light=dusk','model':'view=1&angle=model','jet':'view=1&angle=jet'}.get(n)
 if uri is None:uri='view=15&detail=1' if n=='detail' else 'view='+n if n.isdigit() else ('view=10&item=' if n[0]=='C' else 'view=15&item=')+n.rstrip('o')
 html+=f'<article><a href="{f}"><img alt="{title}" src="{f}"></a><div><br><small>ROS·{i+1:02d}</small><h2>{title}</h2><p>{desc}</p><a href="Roselle.html#{uri}">进入 3D ↗</a></div></article>'
(out/'index.html').write_text(html+'</main><footer>轻触图片查看原图<br><br><a href="Offline.zip">离线版</a> · <a href="Models.zip">61 个模型</a> · <a href="Source.zip">源码</a></footer></html>')
for n in ['00','01']:
 shutil.copyfile(next(Path('models').glob(n+'-*.glb')),out/('Lake.glb' if n=='00' else 'Court.glb'))
for name,fileset in [('Offline',[out/f for f in files+['index.html','Roselle.html']]),('Models',list(Path('models').glob('*.glb'))),('Source',extras+list(map(Path,'atelier.js main.js optics.js stones.js lumiere.js shell.html package.json build.cjs art.cjs macro.cjs release.cjs export.mjs verify.mjs ship.py'.split())))]:
 with ZipFile(out/(name+'.zip'),'w',ZIP_DEFLATED) as z:
  for f in fileset:z.write(f,f.name)
  for f in ['README.md','THREE-LICENSE.txt']:z.write(f)
