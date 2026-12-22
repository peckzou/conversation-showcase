# Minest 动态卡片交互原型

打开 index.html 可离线试用。页面以示例数据和概念标志展示动态流方案，未接入 Minest 的账号、接口或生产环境。浏览器本地存储使用 minest:feed-demo:v1，按动态 ID 记录操作。离线文件的存储行为取决于浏览器。

动态流内置 **5 套标杆动态卡片** + **2 套复刻模型** 与 **20 套标杆卡片样式**，均支持卡片内实时交互与全屏体验：
- **5 套标杆动态卡片**（`dynamics.js`）：
  1. **黑胶声波唱片卡**（旋转唱盘、拖拽搓盘、Web Audio 和弦与黑胶底噪、实时频谱、33/45 RPM）
  2. **3D 光学全息收藏卡**（实时 3D 倾斜折射、彩虹 / 钛金 / 极光三款镀膜、180° 翻转背面封签）
  3. **拍立得摇晃显影卡**（机械快门与吐片动画、划动摇晃加速化学显影、手写底边备注与导出 PNG）
  4. **液态墨韵流沙卡**（交互流墨漩涡、轻点滴入扩散新色、4 组东方色盘切换与保存画作）
  5. **光影建筑日晷卡**（24 小时太阳轨迹、建筑/方尖碑实时投影、水池倒影与暮夜拱门暖灯）
- **2 套已接入复刻模型**：
  - **Snowfield 3D 互动雪地**（`snowfield.js`）：PS1 复古低多边形与有序抖动雪地、9 种 3D 工具、日/夜切换、踩雪音效、留影与录屏。
  - **Rain Glass 雨雾玻璃天气卡片**（`rainglass.js` + `windermere.jpg`）：温德米尔雨景实时水滴折射与凝雾着色器、滑动擦雾、点击添雨滴与雨声。
- **20 套标杆卡片样式**（`styles20.css`）：覆盖极简编辑（5）、材质拟物（5）、暗调画廊（5）与先锋复古（5）四大体系，可在「20套样式」展廊预览并一键实时切换整个动态流风格。

app.js 中的 posts 是示例数据。接入真实产品时需替换为业务数据，并把关注关系与作者 ID 绑定。运行 node build.cjs 生成单页并同步到 docs/minest-cards/index.html。测试需要 playwright-core 和 Chromium，运行 node check.cjs。

图标来自 Lucide，许可见 icons/LICENSE。示意照片来自 Unsplash，人物、地点与文字为示例搭配，不代表照片人物发表过相关内容。图片地址如下。
- https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05
- https://images.unsplash.com/photo-1470770841072-f978cf4d019e
- https://images.unsplash.com/photo-1472396961693-142e6e269027
- https://images.unsplash.com/photo-1494790108377-be9c29b29330
- https://images.unsplash.com/photo-1500648767791-00dcc994a43e
- https://images.unsplash.com/photo-1501785888041-af3ef285b470
- https://images.unsplash.com/photo-1535713875002-d1d0cf377fde
- https://images.unsplash.com/photo-1534528741775-53994a69daeb
