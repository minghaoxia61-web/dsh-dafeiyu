<div align="center">

# 大肥鱼双形态桌宠 🐋

**DSH Web 23 套序列帧动作 + Windows PySide6 透明桌宠**

</div>

本插件融合了两套实现：

- Web 形态基于 [xituisuany-max/dsh-client-ui-pet](https://github.com/xituisuany-max/dsh-client-ui-pet)，直接生活在 DSH Web/Desktop 界面中。
- 桌面形态来自本项目原有的大肥鱼 PySide6 桌宠，可以走出 DSH 窗口，在 Windows 桌面自由活动。

全部 Web 动作帧由插件自身的同源路由提供，不需要另开 `proxy-bridge`。

## 23 套动作

| 动作 | 触发方式 |
|---|---|
| `idle` 待机 | 默认站姿 |
| `sit` 坐姿待机 | 吸附聊天输入框上方 |
| `sit_happy` 坐姿拍手 | 坐姿单击、双击、随机动作 |
| `sit_wave` 坐姿挥手 | 坐姿双击、悬停、窗口失焦 |
| `sit_think` 坐姿思考 | 坐姿且 Agent 运行中 |
| `sit_sleep` 坐姿瞌睡 | 坐姿空闲 90 秒 |
| `sit_eat` 坐姿干饭 | 坐姿关键词或思考干饭 |
| `sit_stretch` 坐姿伸懒腰 | 坐姿随机动作或双击 |
| `happy` 开心 | 单击、任务成功 |
| `wave` 挥手 | 双击循环、悬停、窗口失焦、问候词 |
| `sleep` 睡觉 | 双击循环、空闲、睡觉关键词 |
| `cry` 哭哭 | 双击循环、任务失败 |
| `think` 思考 | Agent 运行中 |
| `drag` 拖拽 | 拖动宠物 |
| `eat` 干饭 | 右键点播、吃饭关键词、思考时随机触发 |
| `dance` 跳舞 | 双击、成功庆祝、跳舞关键词 |
| `blush` 害羞 | 长按摸头、双击、夸奖关键词 |
| `surprise` 惊吓 | 任务开始、页面恢复可见 |
| `stretch` 伸懒腰 | 随机小动作 |
| `angry` 生气 | 连续两次工具错误、生气关键词 |
| `music` 唱歌 | 双击、唱歌关键词 |
| `swim` 游泳 | 快速甩出、游泳关键词 |
| `wait` 等待 | 审批等待、长任务超过 60 秒 |

## 完整交互

- 拖动后自动吸附四角或聊天输入框上方左/中/右位置；窗口缩放后自动重排。
- 快速甩出触发游泳动画，然后回弹到最近吸附点。
- 单击、600ms 长按、双击动作循环、悬停 1.5 秒、滚轮 80%–150% 缩放。
- 右键动作滑动选择器：滚轮或拖动预览全部动作，点击点播。
- 右键设置：大小、透明度、台词、整点报时、随机动作、深夜提醒、Token 日预算、重置和隐藏。
- 会话联动：任务开始、运行、长任务、审批、连续出错、成功、失败、空闲和新指令唤醒。
- 关键词触发：睡觉、跳舞、唱歌、吃饭、辛苦、摸摸、可爱、生气、游泳、你好等。
- 时间行为：时段问候、整点报时、23–6 点深夜提醒、40–90 秒随机动作。
- Token 汇报：按天累计会话 Token 增量，显示已用量和预算剩余量。
- 粒子效果：爱心、音符、泪滴、Zzz、泡泡、脸红与生气符号。
- 偏好通过 `localStorage` 持久化；动作有优先级与自动恢复规则。

## 安装

```powershell
git clone https://github.com/minghaoxia61-web/dsh-dafeiyu.git
cd dsh-dafeiyu
powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -SetupPet
```

完全退出并重新打开 DSH Desktop。Web 形态会自动出现；桌面形态可在
**设置 → 通用 → 大肥鱼桌面版**中显示或隐藏。两种形态互斥：开启桌面版时
右下角 Web 鲸鱼娘会自动隐藏，关闭桌面版后恢复，并且桌面进程有单实例保护。

`dsh web` profile：

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -Profile web
```

## 验证

```powershell
npm run validate
npm pack --dry-run
```

验证脚本会检查 23 个动作目录、全部 1006 帧图片、连续帧编号、客户端注册表、同源素材路由和 JavaScript 语法。

## 结构

```text
├── assets/
│   ├── whale-pet.png
│   └── pet/{action}_0/{1..N}.png
├── client.js                 # Web 宠物完整动作引擎
├── lib/index.js              # 素材路由 + 桌面宠物进程控制
├── pet/                      # PySide6 桌面宠物
└── scripts/install.ps1       # DSH Desktop/Web 安装脚本
```

## 许可与署名

项目采用 MIT 许可证。Web 宠物代码与序列帧素材来自
[xituisuany-max/dsh-client-ui-pet](https://github.com/xituisuany-max/dsh-client-ui-pet)（MIT）；
桌面宠物部分源自 [1190fasheqi/dafeiyu-pet](https://github.com/1190fasheqi/dafeiyu-pet)（MIT）。
