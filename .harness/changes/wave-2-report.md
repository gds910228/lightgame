# 创造工坊 · 波次二与原六款终检报告

日期：2026-12-04。范围：L2/L3/L4/L5 独立交付，以及原六款 public 全量重跑、validate/lint/build。原六款完成后才进入追加需求。

## 1. 最终六款结果

| 款 | 独立提交 | 官办规模与验证 | public autotest 连续两轮 | 控制台 / 外网 |
|---|---|---|---:|---|
| Leapforge | `6e5d3d5` | 30/30 真实物理参考路线 | **82/82 ×2** | 0 / 0 |
| Cratecraft | `8820d1d` | 24/24 运行时 BFS 求解+回放 | **90/90 ×2** | 0 / 0 |
| Marble Relay | `96e50fb` | 20/20 生产物理仿真+requiredEvents | **85/85 ×2** | 0 / 0 |
| Pinlight | `f3408ca` | 20/20 真实发射/挡板输入物理 | **89/89 ×2** | 0 / 0 |
| Penta Patch | `7d5785c` | 24/24 精确覆盖且穷尽唯一 | **85/85 ×2** | 0 / 0 |
| Numa Grid | `db1ab39` | 100/100 穷尽唯一、答案一致 | **165/165 ×2** | 0 / 0 |

每款均有 `official-all` 聚合断言、逐官办关断言、强制前 8 项、输入模拟、分享合法往返、payload/checksum 篡改拒绝、两条上报序列、存储恢复和最终标题。最终重跑直接访问 `packages/app/public/games/...`，不是只测源码。

实际汇总输出：

```text
leapforge-workshop round1/2: 82/82, fail=0, console=[], external=[]
cratecraft-workshop round1/2: 90/90, fail=0, console=[], external=[]
marble-relay-workshop round1/2: 85/85, fail=0, console=[], external=[]
pinlight-workshop round1/2: 89/89, fail=0, console=[], external=[]
penta-patch-workshop round1/2: 85/85, fail=0, console=[], external=[]
numa-grid-workshop round1/2: 165/165, fail=0, console=[], external=[]
```

证据分别位于 `.scratch/autotest/<id>/round-{1,2}.json` 与 PNG；`latest-summary.json` 保存六款十二轮汇总。

## 2. 本波四款要点与实测

### Marble Relay

- 齿轮/皮带/斜坡/弹珠/触发器/闸门均为真实碰撞与频道事件；灯、靶、运输目标没有计时成功旁路。
- 20/20 全事件顺序、目标帧、分数确定；完成帧 341–532。丢失后剩余弹珠可续试，频道皮带和 UI 恢复有回归。
- 桌面 Space 与移动触摸均第 366 帧完成第一机关，3878 分。`verify.mjs` 保存 20/20、确定性和 20 次分享往返。

### Pinlight

- 180 Hz 子步，运动挡板、弹弓/kicker、扫掠弹环、单向门、缓冲柱、靶、排水口均为真实物理。
- 20/20 官办参考只含发射和左右挡板输入；requiredEvents 包含挡板碰撞，完成帧 341–1153。无得分构件夹具保持 0 分，证明采样器不会直接发分。
- 弹弓软接触吞冷却已修；挡板扫掠检查中间角度。残余 4° 采样理论最大约 0.104 px 的亚像素近似已如实写入 DESIGN。

### Penta Patch

- 标准 12 片、63 个去重方向；24/24 求解器穷尽唯一、内置摆法有效，最大 1610 节点。
- 未启用 piece 的假完成已修为集合成员校验；多解/无解/节点 cap 语义独立验证。
- 第三个完整分享抽测：编辑/撤销→512 字符码→UI 导入一致→唯一解 HUD→两片真实演示完成、690 分。该流程发现并修复验证按钮漏接 HUD，新增 `editor-validation-button`。

### Numa Grid

- 100 静态题：20 个 4×4、30 个 6×6、50 个 9×9，五档难度，标准宫/连通拼图区域各半；最终最大 562 搜索节点。
- 100/100 穷尽唯一、内置解答一致、分享往返；多解/无解/节点 cap/非法尺寸/非连通区域均独立复核。
- 难度为提示数、节点及作者算法筛选分档，不宣称人类评审。最后的区域笔刷、满盘拒绝、拖移合并、存档名称和自定义完成身份等修正已重新两轮 165/165，并修正提交使源码/public 一致。

## 3. 全流程与双端证据

- 旗舰完整编辑→1659 字符分享码→导入→262 帧路线→通关；L1 完整编辑→355 字符码→4 步/3 推→三星；L4 为第三个抽测款。
- F/L1 另以真实桌面键盘和 430×820 touchStart 通关；L2 有真实 Space/触摸完成；L3/L4/L5 有真实 CDP 键盘、鼠标或触屏冒烟。
- 六款都有实机 editor/play 图，640×360 JPEG 均来自真实运行画面，无外部素材、无纯色占位。

## 4. 全站门禁与数量

```text
$ npm run validate:games
✅ All games passed validation. Total: 120

$ npm run lint
eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0
(exit 0; no warnings)

$ npm run build
(exit 0; packages/app/dist/index.html exists; six dist game entries exist)
```

- `games.json=120`；`sitemap.xml=121`（首页+120）。
- 六款源码目录与 public 目录逐文件 `diff -qr` 一致。
- 六款 metadata id=目录名、category 含 Workshop、英文 description/controls；缩略图路径归一化。
- 每款资产约 0.2–0.3 MB，远低于 15 MB；UTF-8 无 BOM；运行时零外网。
- 全程只 commit，未 push。

## 5. 已知限制 / 非阻断遗留

- 各自的有界搜索、采样、离散物理都不是所有自定义内容的数学不可解证明；UI 与 DESIGN 均明示。
- Safari/Firefox 与实体移动设备、真实系统剪贴板/Web Share 权限和扬声器主观听感未实测；双端结论来自 Chromium 真实输入事件及响应式截图。
- 未做低端手机长时性能 profiler。
- 原六款无阻断遗留。后续两批追加需求在独立扩展阶段处理，不回填伪称本报告已覆盖。
