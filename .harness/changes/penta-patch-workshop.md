# Penta Patch Workshop 变更记录

## 范围

仅新增 `packages/games/penta-patch-workshop/` 与本文件；未改其他游戏或 app，未执行 sync、游戏列表再生或 commit。

## 交付

- 中文「五格锦坊 / Penta Patch Workshop」：暖纸、玉绿、珊瑚、靛青拼布蓝图风，原生 Canvas + ES modules，全部图案与 WebAudio 本地生成。
- 标准 12 个五连块，旋转/反射规范化去重后共 63 个方向；F/L/P/N/Y=8，I=2，T/U/V/W/Z=4，X=1。
- 纯 Node 可导入精确覆盖求解器：合法放置预计算、BigInt 位掩码、动态 MRV 回溯、当前 `initialPlacements` 续解、最多 2 解、节点上限与真实放置重构。
- **恰好 24 个官办关，全部运行时验证可解且全部恰好一个解**。从 1 片渐进到 12 片，支持矩形与不规则 mask；内置 authored placements 也逐关独立验证，但不替代搜索。
- 选片、点击/触摸放置、拖动已放片、拖出收回、合法/非法虚影、提示、逐片真实演示、死局撤销/重开、完成结算、步数/提示/时间/分数/星级/best。
- R 旋转、F 翻面、方向键移动、Enter 放置、Z 撤销、**Shift+R 重开**、P 暂停、M 静音；五个触屏动作按钮。
- 工坊：绘制/擦除 mask、格点选拖与 X/Y 锚点、行列调整、12 片启用、唯一/节点/目标时间参数、undo/redo、即时验证、独立测试、三槽保存/覆盖/载入/重命名/删除、导入/导出。
- 严格 `LGW1-pentapatch-<base64url canonical UTF8 JSON>-<4 checksum>`；FNV-1a 低 24 位大端 base64url，anchored 解析，完整字段 canonical 往返及中文篡改错误。
- `ppw.*` 存储、ready/progress/gameOver/complete 上报、play68 父页面分享桥、BOOTERR/NET 审计、完整 G 调试钩子、editor/play 截图态。
- `metadata.json` 的 id/title/category 精确匹配要求；`thumbnail.jpg` 是 640×360 真实部分游玩截图。算法、复杂度、24 关节点表和实测清单见 `DESIGN.md`。

## 实测

- `node verify.mjs`：24/24 可解，24/24 唯一，24/24 authored solution 精确覆盖；全部 24 关分享往返；总搜索节点 **1728**，本次总耗时约 **57.36 ms**，最大单关 1610 节点。
- 主 Chromium runner 连续两轮：每轮 **85/85 通过，0 失败**；含逐关 24 项及 `official-all / 全部24官办关全部可解`、全体唯一聚合断言。
- 两轮均 `__BOOTERR=[]`、console warning/error=0、外部请求=0、页面 `__NET.external=0`；存储与标题恢复断言通过。
- 真实 CDP 键鼠冒烟通过：方向/R/Enter 获胜、重开/P 暂停、鼠标绘制五格并启用 I 后进入测试；390×844 移动视口与触屏控件可见。
- 全部 JS/MJS `node --check` 通过；metadata JSON、UTF-8 无 BOM 通过。
- 独立评审发现“面积相等但 piece id 不属于启用集合可能误判 complete”已修复：placement 源头拒绝未启用 id，complete 额外检查集合并有浏览器回归断言。

- 主线程全流程抽测：编辑/撤销与重命名→512 字符分享码→UI 导入一致→唯一解 HUD→2 片真实演示通关、690 分；修复了验证按钮漏接 `validationMessage` 的问题并新增 `editor-validation-button` 回归。见 `flow.json`、`flow-win.png`。

证据：`.scratch/autotest/penta-patch-workshop/round-1.json`、`round-2.json`、`editor.png`、`play.png`、`mobile-play.png`。

未人工实机确认：物理手机多点触控手感、系统 Web Share/剪贴板权限弹窗、跨域父页面实际导航接管。
