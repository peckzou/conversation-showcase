# Minest 猫咪小屋

直接打开 Kitten.html。示例猫咪叫橘子，点铅笔可以改名。点猫或在猫身上横向轻抚，点右上角相机下载带昵称和日期的纪念照。四幅 AI 生成的花园插画分别用于待机、喂食、玩耍和睡眠。

独立原型使用浏览器 localStorage 保存 Minest:Kitten:local:v1，与 Octo 分开。离线文件能否长期保存进度取决于浏览器设置。每日首次喂食、玩耍和摸头各得 10 点亲密度，完成三项再领取 20 点。每 100 点升级，保留最近 60 条记录。

使用 Node.js 运行 node build.cjs 重新生成页面。node test.cjs 需要 playwright-core 和 /usr/bin/chromium。图标来源 Lucide，见 icons/LICENSE。
