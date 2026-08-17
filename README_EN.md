<div align="center">

# dsh-plugin-dafeiyu-pet 🐋

**Interactive BigFish (Whale-girl) desktop-pet plugin · for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH)**

[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078d6.svg)](https://github.com/minghaoxia61-web/dsh-dafeiyu)
[![dsh-plugin](https://img.shields.io/badge/dsh-plugin-ready-8A2BE2.svg)](https://github.com/topics/dsh-plugin)
![GitHub stars](https://img.shields.io/github/stars/minghaoxia61-web/dsh-dafeiyu?style=social)

</div>

![preview](docs/images/preview.png)

> **The "interactive toy" edition**: 3-view walking, dragging, feeding, talking back, AI chat, weather, and system monitoring.
> Unlike [QCYTSN/dsh-dafeiyu](https://github.com/QCYTSN/dsh-dafeiyu) — a *status companion* that mirrors your Agent's working state — this plugin does **not** show Agent state. It is a pet that **walks, talks back, gets fed, and chats**.

Wraps a standalone PySide6 transparent desktop pet into a DSH plugin: **a toggle inside DSH settings that shows/hides the whale-girl on your desktop**, started and stopped together with DSH.

## Features

- **DSH-native toggle**: Settings → General → show/hide button; state persists across DSH restarts
- **3-view walking**: side (auto-mirrored) / up / down, with breathing, swaying, inertia, and rest animations
- **3 modes**: free roam / follow mouse / stay put (right-click menu)
- **Interactions**: drag (turns toward the drag direction), click to talk back + chat panel, double-click to feed (fish snacks / cake / lollipop / dango / diamond)
- **AI chat**: DeepSeek API (`deepseek-chat`), ≤25 chars per reply, remembers the last 40 messages
- **Weather & system monitor**: wttr.in weather; CPU / memory / NVIDIA GPU temperature alerts
- Tray icon, always-on-top, mouse passthrough, autostart, config memory

## Structure

```
dsh-plugin-dafeiyu-pet/
├── lib/index.js        # server plugin: toggle state + process control + /dafeiyu-pet route
├── client.js           # client bundle: settings toggle row
├── pet/                # the pet program (from 1190fasheqi/dafeiyu-pet, MIT)
├── docs/images/        # README preview
└── scripts/
    ├── install.ps1     # one-shot install (junction + entry + deps + optional venv)
    └── uninstall.ps1
```

## Install

**Requirements**: Windows 10/11 + DSH Desktop; Python 3.11+ only for first-time pet setup.

```powershell
git clone https://github.com/minghaoxia61-web/dsh-dafeiyu.git
cd dsh-dafeiyu
powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -SetupPet
# fully quit and reopen DSH Desktop, then Settings → General → turn the pet on
```

> For `dsh web` users: add `-Profile web`. The script is idempotent; CN users may add `-PipIndex https://pypi.tuna.tsinghua.edu.cn/simple`.

Pet directory resolution order (no hardcoded paths):

1. Plugin `Config.petDir`
2. Env var `DSH_DAFEIYU_PET_DIR`
3. The bundled `pet/` directory inside the package

## Usage

1. Open DSH Desktop → **Settings → General**
2. Find the 「大肥鱼桌宠」 row and press **显示 (Show)** → the whale-girl appears on your desktop
3. Right-click the pet: mode / size / feed / say something / mouse passthrough / always-on-top / set DeepSeek API key / quit

## Uninstall

```powershell
powershell -ExecutionPolicy Bypass -File scripts\uninstall.ps1
# restart DSH Desktop
```

## Tech notes (for plugin authors)

- **Why a custom HTTP route instead of the settings RPC?** DSH's `dsh-host-apiproxy` gates
  which settings namespaces are exposed to web clients through the hardcoded
  `WEB_SETTINGS_NAMESPACES` allowlist — **third-party namespaces are refused by default**
  (`settings-not-exposed`). This plugin therefore registers its own `/dafeiyu-pet` route
  (GET reads state / POST writes it) that the client fetches directly; the state is still
  persisted through `ctx.settings` into `settings.yaml`.
- **Client bundle format**: `window.__ModuleLoader__.load({ id, factory })`, discovered from the
  `dsh.client` declaration by `dsh-client-modules` and served at `/plugins/<id>/client.js`;
  the settings row registers into the `settings.general.item` slot.
- **Plugin registration**: an `insert` entry in the profile's `cordis.patch.yml` (done
  automatically by the install script), with the package junctioned into `profiles\node_modules`.

## Roadmap

- [ ] Publish to npm (`dsh plugin add dsh-dafeiyu`)
- [ ] Prebuilt PyInstaller exe (no Python/PySide6 needed by users)
- [ ] Swappable pet characters (replace `pet/sprites`)
- [ ] Agent state integration

## Contributing

- The pet program (`pet/`) originates from
  [1190fasheqi/dafeiyu-pet](https://github.com/1190fasheqi/dafeiyu-pet) (MIT), with
  contributions by Cpanoe (AI chat / weather / monitoring / packaging) and B-A-A-GE (facing fix).
- The BigFish character and catchphrases come from DeepSeek / Whale-girl / BigFish community memes.

Issues and PRs welcome: new skins, new interactions, Agent state integration, macOS support.

## License

MIT. See [LICENSE](LICENSE) (includes third-party attribution).
