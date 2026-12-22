# Minest 动态卡片交互原型

打开 index.html 可离线试用。页面以示例数据和概念标志展示动态流方案，未接入 Minest 的账号、接口或生产环境。浏览器本地存储使用 minest:feed-demo:v1，按动态 ID 记录操作。离线文件的存储行为取决于浏览器。

动态流内置两个可交互 WebGL 模型卡片，均支持卡片内实时操作与全屏体验：
- **Snowfield 3D 互动雪地**（`snowfield.js`）：PS1 复古低多边形与有序抖动雪地，支持手指、红手套、树枝、猫爪、狗爪、雪鸽模具、雪恐龙模具、鸽子印章与抚平手掌 9 种 3D 工具，以及日/夜切换、踩雪合成音效、复古留影与录屏。
- **Rain Glass 雨雾玻璃天气卡片**（`rainglass.js` + `windermere.jpg`）：温德米尔雨景实时折射水滴与凝雾着色器，水珠滑落融合并划出清晰水痕，支持滑动擦雾、轻点添雨滴、雨势切换与雨声音效。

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
