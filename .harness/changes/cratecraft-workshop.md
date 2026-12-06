# Cratecraft Workshop 交付说明

## 已完成

- 新增 `packages/games/cratecraft-workshop/`，为完全独立的 vanilla Canvas / ES modules 中文推箱子创作工坊，无外部素材、服务或运行时依赖。
- 产品名为「箱造工坊 / Cratecraft Workshop」，暖木与 teal 仓库蓝图视觉；桌面/移动响应式 UI、触屏 D-pad、合成 WebAudio、M 静音、固定步长 rAF、hit-stop、震屏与粒子。
- **严格 24 张官办关**。纯逻辑 `logic.js` 实现标准字符 schema、生产 reducer、非目标角落/2×2 freeze 死锁、推动 BFS、玩家可达性和 parent 到完整 UDLR 的重建。没有 reference 通过标志。
- 官办关验证会现场调用求解器，并把每个返回字符逐步送进同一生产 reducer 直到 `won`。par 已按 BFS 实际最少推动数校准；24 条返回路线都能获得三星。
- 游玩支持方向键/WASD、`G.press`、触屏、有效移动撤销/重做、重开、暂停、死锁中文面板、gameOver/complete 上报、计分/par/星级、best 与完成进度。
- 提示和演示会求解当前真实局面；`applySolution` 只排队执行真实路径，不直接改胜利。
- 编辑器支持墙/地板/箱/目标/玩家绘制、目标叠加字符、选择拖动、删除、resize、par/节点/动画参数、独立 undo/redo、测试返回、导出/导入和三个本地槽位的保存/载入/覆盖/重命名/删除。空删除笔画与画布外释放有专门处理和回归测试。
- 分享格式严格为 `LGW1-cratecraft-<base64url canonical UTF-8 JSON>-<4 checksum>`；FNV-1a 低 24 位大端 base64url，与 leapforge 算法一致。anchored 解码不使用 `split('-')`，支持字段完整往返，中文明确拒绝 payload/checksum/namespace/canonical 篡改，码长上限 20000。
- 本地键统一 `cfw` 前缀；本地 play68/play68bar 桥接提供 parent `handleGlobalShare(score)`、`goHome`、`clickMore/dp_share/play68_share`，不包含统计或自动网络请求。
- `metadata.json` 的 id/title/category 符合要求，category 含 `Workshop`；`thumbnail.jpg` 是从实际第 15 关游玩 Canvas 生成的 640×360 JPEG。
- `DESIGN.md` 包含规则、canonical 字符、编辑操作、求解复杂度/上限/死锁、数值表、checksum、24 关 par/解长/节点表及诚实验证清单。

## 实测结果

- Node 22.22.3：全部 JS/static JS `node --check` 通过。
- Node：**24/24** 现场求解 + 生产 reducer 回放成功；最终一轮约 0.94 秒。终稿第 24 关为 11 次推动、42 步、34728 节点，低于默认 50000 上限。
- Node：**24/24** 官办关分享码完整往返；本批码长 348–464。
- Chromium 146.0.7680.31：`?autotest=1` 最终连续两轮均 **90/90**。
- 包含前 8 项规定顺序、`official-01..24` 与 `official-all / 全部24官办关全部可解`，以及输入模拟、真实演示、分享篡改、编辑历史、槽位、暂停/音频/指针/触屏/重开/桥接/network0/final title。
- 两轮 console warning/error、未捕获异常、`__BOOTERR` 和外网请求均为 **0**；测试恢复全部 localStorage 原值并回标题。
- 已实载查看稳定标题、editor、play 截图。证据位于 `.scratch/autotest/cratecraft-workshop/`：`round-1.json`、`round-2.json`、`title-stable.png`、`editor-stable.png`、`play-stable.png`。
- 主线程补做真实 UI 闭环：画布编辑→355 字符分享码→导入逐字段一致→4 步/3 推求解演示→1340 分三星通关；CDP 真实方向键和 430×820 touchStart 均完成第 1 关。见 `flow.json`、`flow-win.png`、`mobile-play.png`。

## 范围与未测

- 按任务要求未编辑 leapforge、其他游戏或 app，未同步/构建列表，未 commit。
- Safari/Firefox、实体移动设备、真实剪贴板/Web Share 权限和扬声器听感未实测；浏览器触屏检查使用 Chromium PointerEvent。
