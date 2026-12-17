# Minest · Octo 海底小屋

直接用浏览器打开 Octo.html。独立交互原型，使用原创 Canvas 章鱼、AI 生成的海底场景和 Lucide 图标，未连接 Minest 业务接口。

app.js 管理状态、照顾动作、每日任务和成长记录。每种任务每日首次完成增加 10 亲密度，完成三项后可领取 20 亲密度，每 100 点升一级。精力在睡觉期间每 5 分钟恢复 4 点，玩球消耗 10 点。数值为演示设定。浏览器本地存储使用 Minest:Octo:local:v1，保留最近 60 条日记。离线文件能否持久保存取决于浏览器设置。

ocean.js 绘制章鱼、触手、表情、气泡和互动道具。shell.html 提供响应式页面与样式。用 Node.js 运行 node build.cjs 打包。node test.cjs 需要 playwright-core 和 /usr/bin/chromium。图标许可见 icons/LICENSE。
