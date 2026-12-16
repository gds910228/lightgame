# M7 · settings-center（设置中心）

日期：2026-12-11
路由：`/settings`
数据键：`setg.settings`（设置）；备份为 JSON 文件，不新增常驻键

## 1. 目标与范围

- 全局音量（0–100%）与静音，持久化并广播给同页 iframe。
- 动画减弱：`system` / `on` / `off` 三态，尊重 `prefers-reduced-motion`，可手动覆盖。
- 全量本地数据导出/导入：JSON 信封 + FNV-1a 校验；支持 replace / merge。

不做：账号、云备份、加密、自动定时备份、逐游戏音量。

## 2. 数据结构

```ts
// setg.settings
interface LightGameSettings {
  version: 1;
  volume: number;              // 0–1，两位小数
  mute: boolean;
  reduceMotion: 'system' | 'on' | 'off';
}

// 导出文件
interface BackupEnvelope {
  schema: 'lightgame-backup';
  version: 1;
  exportedAt: string;          // ISO
  entryCount: number;
  entries: Record<string, string>; // 全部 localStorage 键值
  checksum: string;            // 8 位 hex FNV-1a
}
```

- 默认：volume 0.7、mute false、reduceMotion system。
- `sanitizeVolume` 夹到 0–1；`sanitizeReduceMotion` 非法值回退 system。
- 备份包含所有 localStorage 键（进度/收藏/评论/成就/战绩/工坊/设置等），
  因此是真正“全量”备份。
- 校验：schema、version、exportedAt 可解析、entries 全为字符串、
  checksum 匹配、entryCount 与条目数一致。任何一项失败都拒绝写入。

## 3. 交互流程

1. Header 齿轮 / 移动菜单 / Footer Settings → `/settings`。
2. Sound：滑块实时更新；显示 Effective 音量；Mute；Test volume（WebAudio 440Hz 正弦，0.25s）；Reset sound。
3. Motion：三态 radio；显示系统报告与最终解析结果；立即写 `data-reduced-motion`。
4. Backup → Export：下载 `lightgame-backup-YYYY-MM-DD.json`，同时提供
   “Show backup JSON” 只读文本域，便于复制/自动化验证。
5. Backup → Import：选择文件后即时校验；显示条目数、导出时间、checksum；
   `Replace`（先清空所有键）或 `Merge`（保留现有键）；Restore 后提示 Reload。
6. 恢复成功后显示 `reloadPrompt`；点击 `Reload now` 让所有 Provider 重新读取。
7. 设置初始化在 `index.html` 内联脚本中提前应用 `data-reduced-motion`，避免首屏动画闪烁。

## 4. 动画减弱

- `resolved = setting === 'on' ? true : setting === 'off' ? false : systemPrefersReducedMotion`。
- `document.documentElement.dataset.reducedMotion = 'true'|'false'`。
- CSS：`[data-reduced-motion='true'] *` 动画/过渡时长 0.001ms，`animation-iteration-count:1`，
  `scroll-behavior:auto`。
- `prefers-reduced-motion` 变化通过 `matchMedia('change')` 监听，system 模式下即时生效。

## 5. 音量

- `effectiveVolume = mute ? 0 : volume`；写入 CSS 变量 `--lg-volume`。
- 对 `document` 内 `audio/video` 设置 `.volume`；对 `iframe` 发送
  `postMessage({type:'lightgame:settings', volume, mute, reduceMotion})`。
- 局限：各游戏自建 WebAudio 图不读取平台音量（见已知限制）；游戏可选择监听
  `lightgame:settings` 消息接入。
- MutationObserver 以 rAF 节流，在游戏 iframe 挂载后重新广播。

## 6. 边界情况

- localStorage 不可用/损坏：loadSettings 回退默认；保存失败不崩溃。
- 备份 JSON 非对象/错 schema/错版本/坏日期/entries 非字符串 → 明确错误。
- 篡改任意 value 但保留 checksum → `Checksum mismatch`，不写任何键。
- entryCount 与 entries 不一致 → 拒绝。
- 非可枚举 Storage 上执行 replace 导入 → 拒绝并提示。
- 空备份：合法，replace 会清空当前数据（entryCount 0）。
- Merge 模式保留未在备份中的现有键。
- 导入后 Provider 不会自动刷新：页面显式提示 Reload。
- 音量 0 / muted 时 Test volume 给出提示而非静默。
- `AudioContext` 不可用/被浏览器阻止：显示错误，不抛未捕获异常。

## 7. 已知限制

- 下载文件名按导出日期，不包含时间；同一天多次导出可能重名（浏览器自动加后缀）。
- 备份不加密，包含本机全部游戏数据；请自行保管。
- 导入为全量替换时无法撤销（除非事先导出）。
- 平台音量对独立游戏 WebAudio 图不强制生效。
- 系统 `prefers-reduced-motion` 在无 `matchMedia` 的环境视为 false。

## 8. 测试与验证

- `settingsStorage.test.ts`：8 用例；`backupService.test.ts`：11 用例；共 45+ 断言。
- 覆盖：默认值、音量夹取、三态解析、system 解析、静音、持久化/损坏回退、
  不删除其它键的回归；备份收集/校验和稳定性、envelope 字段、篡改/版本/类型/
  日期/计数拒绝、replace/merge 导入、不可枚举存储拒绝、空备份、StorageStats。
- 浏览器冒烟：
  - 初始 40% → 30%、Mute（Effective 0）→ 取消静音；
  - Reduce motion → dataset true，Allow full motion → dataset false；
  - 导出 12 条 seed 键、checksum `7c34c3fa`；
  - 篡改备份被拒且原 progress 未变；
  - `localStorage.clear()` → 导入 → 12/12 键完全一致、无多余键、settings 恢复；
  - Reload 后滑块 30%、reduceMotion off、dataset false；
  - 控制台 0 error、外网 0。
- 截图：`.scratch/shots/m7-settings.png`。
