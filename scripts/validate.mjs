import { access, readFile, readdir } from "node:fs/promises";
import { constants } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const expected = {
  angry: 41, blush: 41, cry: 41, dance: 62, drag: 41, eat: 41,
  happy: 62, idle: 41, music: 62, sit: 41, sit_eat: 41,
  sit_happy: 41, sit_sleep: 41, sit_stretch: 41, sit_think: 41,
  sit_wave: 41, sleep: 41, stretch: 41, surprise: 41, swim: 41,
  think: 41, wait: 41, wave: 41
};

const client = await readFile(resolve(root, "client.js"), "utf8");
for (const [action, frameCount] of Object.entries(expected)) {
  const dir = resolve(root, "assets", "pet", `${action}_0`);
  const frames = (await readdir(dir)).filter((name) => /^\d+\.png$/.test(name));
  if (frames.length !== frameCount) {
    throw new Error(`${action}: 应有 ${frameCount} 帧，实际 ${frames.length} 帧`);
  }
  for (let i = 1; i <= frameCount; i++) {
    await access(resolve(dir, `${i}.png`), constants.R_OK);
  }
  if (!new RegExp(`\\b${action}:\\s*\\{`).test(client)) {
    throw new Error(`客户端动作注册表缺少 ${action}`);
  }
}

await access(resolve(root, "assets", "whale-pet.png"), constants.R_OK);
if (!client.includes("/dafeiyu-pet-assets/pet/")) throw new Error("客户端未使用同源动作素材路由");
if (!client.includes('id: "dsh-plugin-dafeiyu-pet"')) throw new Error("客户端模块 ID 不匹配");
if (!client.includes("var FRAME_COUNTS")) throw new Error("客户端未使用内置帧数，动作点播仍可能被串行探测阻塞");
if (!client.includes("DESKTOP_MODE_EVENT")) throw new Error("Web/桌面形态未实现互斥切换");

const server = await readFile(resolve(root, "lib/index.js"), "utf8");
const safeMatch = server.match(/const SAFE_ASSET_PATH = (\/.+\/[a-z]*);/);
if (!safeMatch || !new RegExp(safeMatch[1].slice(1, safeMatch[1].lastIndexOf("/")), safeMatch[1].slice(safeMatch[1].lastIndexOf("/") + 1)).test("pet/idle_0/1.png")) {
  throw new Error("素材路由白名单不接受实际的 action_0 帧目录");
}

for (const file of ["lib/index.js", "client.js"]) {
  const result = spawnSync(process.execPath, ["--check", resolve(root, file)], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(`${file} 语法检查失败\n${result.stderr}`);
}

const total = Object.values(expected).reduce((sum, count) => sum + count, 0);
console.log(`验证通过：${Object.keys(expected).length} 套动作，${total} 帧素材全部就绪`);
