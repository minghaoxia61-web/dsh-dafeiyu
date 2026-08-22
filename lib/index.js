// dsh-plugin-dafeiyu-pet —— 服务端插件
//
// 功能：
//   1. 注册 settings 命名空间 `pet`（字段 enabled）持久化开关状态；
//   2. 提供 /dafeiyu-pet 路由供客户端读/写开关（绕开 apiproxy 的
//      WEB_SETTINGS_NAMESPACES 白名单，第三方命名空间默认不对 web 客户端开放）；
//   3. 同源提供 23 套 Web 宠物序列帧素材；
//   4. 开关变化时启动/停止桌面版宠物进程。
//
// 桌宠目录解析顺序（不再硬编码）：
//   插件 Config.petDir → 环境变量 DSH_DAFEIYU_PET_DIR → 插件包内 pet/ 目录。
import { spawn } from "node:child_process";
import { createReadStream, existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import z from "@deepseek-ai/schemastery";
import { settingsNamespace } from "@deepseek-ai/dsh-settings";

const PET_SCRIPT = "桌宠.py";
const VENV_PYTHONW = join(".venv", "Scripts", "pythonw.exe");
const PLUGIN_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ASSET_ROOT = join(PLUGIN_ROOT, "assets");
const ASSET_ROUTE = "/dafeiyu-pet-assets";
// 动作目录实际形如 idle_0、sit_happy_0；末尾数字 0 也必须在白名单中。
const SAFE_ASSET_PATH = /^(?:whale-pet\.png|pet\/[a-z_]+0\/[1-9][0-9]*\.png)$/;

/**
 * 定位桌宠程序目录（含 桌宠.py）。
 * @param config - 插件配置。
 * @returns 桌宠目录绝对路径，找不到时返回 null。
 */
function resolvePetDir(config) {
  const candidates = [];
  if (typeof config.petDir === "string" && config.petDir.trim() !== "") {
    candidates.push(config.petDir.trim());
  }
  const envDir = process.env.DSH_DAFEIYU_PET_DIR;
  if (envDir && envDir.trim() !== "") {
    candidates.push(envDir.trim());
  }
  // 插件包内随附的 pet/（npm 安装或本仓库布局）
  candidates.push(join(dirname(fileURLToPath(import.meta.url)), "..", "pet"));

  for (const dir of candidates) {
    if (existsSync(join(dir, PET_SCRIPT))) return dir;
  }
  return null;
}

/**
 * 选择 Python 解释器：优先 pet/.venv，否则回退到 PATH 上的 pythonw。
 * @param petDir - 桌宠目录。
 * @returns 可执行文件名或路径。
 */
function resolvePython(petDir) {
  const venvPython = join(petDir, VENV_PYTHONW);
  return existsSync(venvPython) ? venvPython : "pythonw";
}

export const name = "dsh-plugin-dafeiyu-pet";
export const description = "大肥鱼双形态桌宠：DSH Web 23 套动作 + PySide6 桌面互动宠物";

export const Config = z.object({
  /** 桌宠程序目录（含 桌宠.py 与可选 .venv）。留空时自动探测。 */
  petDir: z.string().default("")
});

export function apply(ctx, config) {
  const petDir = resolvePetDir(config);
  if (petDir === null) {
    ctx.logger.warn(
      "[dafeiyu-pet] 未找到桌宠程序（桌宠.py）。请设置插件 Config.petDir、" +
      "环境变量 DSH_DAFEIYU_PET_DIR，或确保插件包内包含 pet/ 目录。"
    );
  }
  const pythonw = petDir === null ? null : resolvePython(petDir);
  const script = petDir === null ? null : join(petDir, PET_SCRIPT);

  /** 当前桌宠子进程（null 表示未运行）。 */
  let child = null;

  const start = () => {
    if (child !== null || petDir === null || pythonw === null || script === null) return;
    ctx.logger.info(`[dafeiyu-pet] 启动桌宠 (${script})`);
    try {
      child = spawn(pythonw, [script], {
        cwd: petDir,
        detached: true,
        stdio: "ignore",
        windowsHide: false
      });
      child.on("error", (err) => {
        ctx.logger.warn(`[dafeiyu-pet] 启动失败: ${err.message}`);
        child = null;
      });
      child.on("exit", (code, signal) => {
        ctx.logger.info(`[dafeiyu-pet] 桌宠退出 code=${String(code)} signal=${String(signal)}`);
        child = null;
      });
      child.unref();
    } catch (err) {
      ctx.logger.warn(`[dafeiyu-pet] spawn 异常: ${err.message}`);
      child = null;
    }
  };

  const stop = () => {
    if (child === null) return;
    const target = child;
    child = null;
    try {
      target.kill();
      ctx.logger.info("[dafeiyu-pet] 已停止桌宠");
    } catch (err) {
      ctx.logger.warn(`[dafeiyu-pet] 停止失败: ${err.message}`);
    }
  };

  ctx.inject(["settings", "webServer"], (sctx) => {
    const ns = settingsNamespace("pet");
    const scope = sctx.settings.register(
      ns,
      z.object({
        enabled: z.boolean().default(false)
      }),
      { base: { enabled: false } }
    );

    const onChange = () => {
      const enabled = scope.get().enabled === true;
      ctx.logger.info(`[dafeiyu-pet] enabled=${String(enabled)}`);
      if (enabled) start();
      else stop();
    };
    const unwatch = scope.watch(() => onChange());
    onChange();

    // /dafeiyu-pet 路由：GET 读状态，POST {"enabled": bool} 写状态
    const petRoute = sctx.webServer.register({
      kind: "exact",
      path: "/dafeiyu-pet",
      handler: async (req, res) => {
        try {
          if (req.method === "GET") {
            const body = JSON.stringify({ enabled: scope.get().enabled === true, available: petDir !== null });
            res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" });
            res.end(body);
            return;
          }
          if (req.method === "POST") {
            if (petDir === null) {
              res.writeHead(503, { "content-type": "application/json; charset=utf-8" });
              res.end(JSON.stringify({ ok: false, error: "desktop pet runtime unavailable" }));
              return;
            }
            const chunks = [];
            for await (const chunk of req) chunks.push(chunk);
            const raw = Buffer.concat(chunks).toString("utf8");
            let value;
            try {
              value = JSON.parse(raw).enabled;
            } catch {
              res.writeHead(400, { "content-type": "application/json; charset=utf-8" });
              res.end(JSON.stringify({ ok: false, error: "invalid JSON body" }));
              return;
            }
            if (typeof value !== "boolean") {
              res.writeHead(400, { "content-type": "application/json; charset=utf-8" });
              res.end(JSON.stringify({ ok: false, error: "enabled must be a boolean" }));
              return;
            }
            await scope.update({ enabled: value });
            res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
            res.end(JSON.stringify({ ok: true, enabled: value }));
            return;
          }
          res.writeHead(405);
          res.end();
        } catch (err) {
          ctx.logger.warn(`[dafeiyu-pet] route error: ${err instanceof Error ? err.message : String(err)}`);
          res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ ok: false, error: "internal error" }));
        }
      }
    });

    // 23 套动作素材走 DSH 同源路由，DSH Web/桌面版都不再依赖外部
    // proxy-bridge。路径使用严格白名单，避免目录遍历。
    const assetRoute = sctx.webServer.register({
      kind: "prefix",
      path: ASSET_ROUTE,
      handler: async (req, res) => {
        if (req.method !== "GET") {
          res.writeHead(405, { allow: "GET" });
          res.end();
          return;
        }
        const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
        const relative = pathname.slice(ASSET_ROUTE.length + 1).replaceAll("\\", "/");
        if (!SAFE_ASSET_PATH.test(relative)) {
          res.writeHead(404);
          res.end();
          return;
        }
        const file = join(ASSET_ROOT, ...relative.split("/"));
        try {
          const stat = statSync(file);
          if (!stat.isFile()) throw new Error("not a file");
          res.writeHead(200, {
            "content-type": "image/png",
            "content-length": String(stat.size),
            "cache-control": "public, max-age=31536000, immutable"
          });
          createReadStream(file).pipe(res);
        } catch {
          res.writeHead(404);
          res.end();
        }
      }
    });

    sctx.effect(() => () => {
      assetRoute();
      petRoute();
      unwatch();
      stop();
    }, "dafeiyu-pet: routes + watcher cleanup");
  });
}
