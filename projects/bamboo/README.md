# 竹屋公寓 · Bamboo House

参考 April Zhu 的 House No. 9，https://x.com/aprilzz423/status/2132461361280307465 。按视频可见部分独立绘制三维几何。尺寸、背面、隐藏区域与灯光为估算，楼上住宅仅制作外观。

用支持 WebGL 2 的浏览器打开 Bamboo.html，拖动旋转，滚轮或双指缩放。选择全景、露台、茶房、转石磨或巡游。右上角切换日夜。点击石磨可重复播放转动。

Bamboo.glb 是带顶点色的三维模型，按建筑分组，MillRotor 是石磨上盘和把手，含 2 秒旋转动画。网页相机、昼夜灯光与按钮仅在 HTML 中提供。部分查看器可能忽略线条。渲染时若出现多余线框，可隐藏 Ink 节点。

使用 Node.js 22.18 或更新版本，npm ci 安装依赖，node build.cjs 生成单文件网页，node export.mjs 生成 GLB 并重新载入检查。node check.cjs 需要 /usr/bin/chromium。Three.js 许可见 THREE-LICENSE。
