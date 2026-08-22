# BigFish Dual-Mode Pet 🐋

A combined DeepSeek Harness plugin with two forms:

- An in-app DSH Web pet with all 23 animated action sets from
  [xituisuany-max/dsh-client-ui-pet](https://github.com/xituisuany-max/dsh-client-ui-pet).
- The original PySide6 transparent Windows desktop pet from this repository.

The Web pet includes multi-point snapping, fling-to-swim, click/long-press/double-click/hover/wheel
interactions, the action carousel, session-state and keyword triggers, token reports, time-based
behaviors, particles, priority-aware action recovery, and persistent settings. Animation frames are
served by the plugin through DSH's same-origin Web server; no separate proxy bridge is required.

## Install

```powershell
git clone https://github.com/minghaoxia61-web/dsh-dafeiyu.git
cd dsh-dafeiyu
powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -SetupPet
```

Fully quit and restart DSH Desktop. The Web pet mounts automatically. Use
**Settings → General → BigFish desktop edition** to show or hide the Windows desktop form.

For the `web` profile, add `-Profile web` to the install command.

## Validate

```powershell
npm run validate
npm pack --dry-run
```

## License

MIT. See [LICENSE](LICENSE) for third-party attribution.
