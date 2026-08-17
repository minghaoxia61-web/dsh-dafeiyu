<div align="center">

# dsh-plugin-dafeiyu-pet 🐋

**互动版「鲸鱼娘·大肥鱼」桌宠插件 · for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH)**

[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078d6.svg)](https://github.com/minghaoxia61-web/dsh-dafeiyu)
[![dsh-plugin](https://img.shields.io/badge/dsh-plugin-ready-8A2BE2.svg)](https://github.com/topics/dsh-plugin)
![GitHub stars](https://img.shields.io/github/stars/minghaoxia61-web/dsh-dafeiyu?style=social)

</div>

![预览](docs/images/preview.png)

> **它是「互动玩具版」桌宠**：三视图行走、拖拽、喂食、回嘴、AI 聊天、天气、系统监控。
> 与 [QCYTSN/dsh-dafeiyu](https://github.com/QCYTSN/dsh-dafeiyu)（**状态伴侣版**，镜像 Agent 工作状态）定位不同——本插件不显示 DSH 状态，它是一只**会走路、会嘴臭、可以喂食和聊天**的宠物。

把独立的 PySide6 透明桌宠包装成 DSH 插件：**在 DSH 设置页加一个开关，打开后鲸鱼娘出现在桌面上**，随 DSH 一起启停。

## ✨ 功能

- **DSH 内开关**：设置 → 通用 → 「大肥鱼桌宠」显示/隐藏按钮；状态持久化，重启 DSH 自动恢复
- **三视图行走**：左右走（自动镜像）/ 向上走 / 向下走，呼吸、摇摆、惯性、休息动画齐全
- **三种模式**：自由散步 / 跟随鼠标 / 原地待着（右键菜单切换）
- **互动**：左键拖拽（会侧身朝向拖动方向）、单击回嘴 + 聊天面板、双击喂食（小鱼干/蛋糕/棒棒糖/团子/钻石）、右键完整菜单
- **AI 对话**：调用 DeepSeek API（`deepseek-chat`），每句 ≤25 字，贱兮兮但可爱，记忆最近 40 条对话
- **天气 / 系统监控**：wttr.in 天气播报；CPU / 内存 / NVIDIA 显卡温度超限气泡提醒
- **托盘**、置顶、鼠标穿透、开机自启、配置记忆；穿透/置顶状态重启后自动恢复

## 📦 结构

```
dsh-plugin-dafeiyu-pet/
├── lib/index.js        # 服务端插件：开关状态 + 进程启停 + /dafeiyu-pet 路由
├── client.js           # 客户端 bundle：设置页「通用」槽位的开关行
├── pet/                # 桌宠程序（源自 1190fasheqi/dafeiyu-pet，MIT）
│   ├── 桌宠.py
│   ├── requirements.txt
│   └── sprites/
├── docs/images/        # README 预览图
└── scripts/
    ├── install.ps1     # 一键安装（junction + 插件注册 + 依赖链接 + 可选 venv）
    └── uninstall.ps1   # 一键卸载
```

## 🚀 安装

**系统要求**：Windows 10/11 + DSH Desktop；Python 3.11+（仅首次准备桌宠环境时需要）。

```powershell
# 1. 克隆仓库
git clone https://github.com/minghaoxia61-web/dsh-dafeiyu.git
cd dsh-dafeiyu

# 2. 安装插件（首次带 -SetupPet 准备桌宠 Python 环境；国内用户建议加 -PipIndex 镜像）
powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -SetupPet -PipIndex https://pypi.tuna.tsinghua.edu.cn/simple

# 3. 完全退出 DSH Desktop（托盘退出，不是关标签页）后重新打开
```

> 命令行 `dsh web` 用户：`powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -Profile web`
>
> 安装脚本幂等，可重复执行；`-PipIndex` 仅在使用 `-SetupPet` 时生效。

### 桌宠目录解析顺序（无硬编码路径）

1. 插件 `Config.petDir`（cordis 配置中设置）
2. 环境变量 `DSH_DAFEIYU_PET_DIR`
3. 插件包内自带的 `pet/` 目录

## 🎮 使用

1. 打开 DSH Desktop → **设置 → 通用**
2. 找到「大肥鱼桌宠」行，点「**显示**」→ 鲸鱼娘出现在桌面
3. 右键桌宠：模式 / 大小 / 喂食 / 说句话 / 鼠标穿透 / 置顶 / 设置 Key（AI 对话）/ 退出

## 🗑️ 卸载

```powershell
powershell -ExecutionPolicy Bypass -File scripts\uninstall.ps1
# 重启 DSH Desktop
```

## 🧩 技术说明（写给插件作者）

- **为什么用自有 HTTP 路由而不是设置 RPC？** DSH 的 `dsh-host-apiproxy` 通过硬编码白名单
  `WEB_SETTINGS_NAMESPACES` 控制哪些设置命名空间对 web 客户端开放，**第三方命名空间默认
  拒绝（`settings-not-exposed`）**。因此本插件服务端注册 `/dafeiyu-pet` 路由
  （GET 读状态 / POST 写状态），客户端直接 fetch 绕开白名单；状态仍通过
  `ctx.settings` 持久化到 `settings.yaml`。
- **客户端 bundle 格式**：`window.__ModuleLoader__.load({ id, factory })`，由
  `dsh-client-modules` 从 `dsh.client` 声明中发现并服务 `/plugins/<id>/client.js`，
  设置行注册到 `settings.general.item` 槽位。
- **插件注册**：通过 profile 的 `cordis.patch.yml` 以 `insert` 形式注册（安装脚本自动完成），
  插件包以 junction 链接到 `profiles\node_modules`。

## 🗺️ 路线图

- [ ] 发布到 npm（`dsh plugin add dsh-dafeiyu` 一键安装）
- [ ] PyInstaller 预打包桌宠 exe，免去用户安装 Python/PySide6
- [ ] 可换角色（替换 `pet/sprites` 三视图即可换形象）
- [ ] Agent 状态联动（参考状态伴侣版的做法）

## 🤝 贡献

- 桌宠程序（`pet/`）源自 [1190fasheqi/dafeiyu-pet](https://github.com/1190fasheqi/dafeiyu-pet)（MIT）：
  DeepSeek V4 Pro 二创「鲸鱼娘·大肥鱼」，贡献者 Cpanoe（AI 对话/天气/监控/打包配置）、B-A-A-GE（朝向修复）
- 大肥鱼形象与台词取材自 DeepSeek / 鲸鱼娘 / 大肥鱼社区梗

欢迎提 Issue / PR：换皮肤、新互动、Agent 状态联动、macOS 支持等。

## 📄 许可

MIT。详见 [LICENSE](LICENSE)（含第三方组件与素材署名）。
