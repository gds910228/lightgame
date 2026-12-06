# leapforge-expansion

DELIVERED leapforge-workshop expansion + UTC daily challenge

## 范围

仅修改 `packages/games/leapforge-workshop` 并新增本文档；未改 app 路由或其他游戏，未运行 sync/list/commit。封面与关卡缩略图留给主流程再生成。

## 60 张官方蓝图

- 原 1–30 布局及原 `REFERENCES` 文本保持不变，前 10 关教学梯度不变。
- 新增 31–60 共 30 张独立布局，组合更宽/更连续缺口、悬崖台阶、高低单向板、坡面、尖刺、金币、巡逻机、弹簧、A/B 门与不同物理参数；新关重力 800–2200、跳跃 420–630、速度 170–275，并非重命名副本。
- `js/expansion-references.js` 嵌入 30 条作者阶段 RLE。`scripts/author-levels.mjs --generate` 只复用仍可通过真实重放的 ref，缺失路线用生产 `PlatformWorld` 搜索并完整验证后写入；默认命令验证全部 60 关。
- 正常页面启动不运行求解器、不预跑关卡。物理/搜索上限和 180 粒子池未变；选关器仍是单个可滚动网格，只创建 60 个按钮。
- Node 实测 60/60 通关；新关完成帧合计 7519，范围 182–327。逐关名称、物理参数、完成帧和基础分见 `DESIGN.md` 的 31–60 实测表。

## 每日挑战

- 新增纯 Node 可导入 `js/daily.js`：严格实际公历 `YYYY-MM-DD` UTC 校验、FNV-1a 稳定 uint32、显式状态确定性 PRNG、60 关变体选择、UTC 日期递增/最近周/连续 streak。源码无非确定随机调用。
- 同日期变体深度一致。指定实测：`2026-12-04` 为 seed `99656221 / 05f0a21d`、第 25 关、标准分/精密目标/青色；`2026-12-05` 为 seed `82878602 / 04f0a08a`、第 27 关、1.5 倍分/精密目标/紫晶。
- 修正仅包含 1/1.5/2 倍显示与上报分数、参考输入派生目标时间、青/琥珀/紫视觉主题；地形、实体、ref 和物理完全不变。
- `G.daily` 暴露 `seedFromDate/getVariant/start`，另有 PRNG、UTC/连续日函数、日历与状态读取。支持 `?daily=YYYY-MM-DD`。
- 标题页显示 UTC 日期、种子、所选关卡、修正、目标时间、最近 7 天打卡日历、当前连续天数与累计天数；每日游戏中舞台顶部持续显示完整信息。
- `lfw.daily` 存完成 UTC 日期，`lfw.dailyBest` 存每日最高分/最少帧及变体信息；streak 从日期重算。只有所选官方关卡的实际 `complete` 事件能打卡，失败/普通关/编辑器不会写入。
- 中文按钮与卡片已响应式适配。CDP 真正 430×820 实测：viewport/document 均 430 px、无横向溢出，日历和 streak 完整可见。

## 页面与元数据

- 标题、60 关选关、模式标签、下一关边界、英文 description/controls/tags/version 均已更新；category 保留 `Workshop`。
- `DESIGN.md` 已更新文件职责、60 关算法、每日存储/UTC 规则、31–60 实测表和 117 项验证清单，无旧 30 关/82 项/30 分享往返陈述。

## 最终实测

- 所有 `js/*.js`、`static/*.js`、`scripts/*.mjs` 通过 `node --check`；文件 UTF-8 无 BOM。
- `node --no-warnings packages/games/leapforge-workshop/scripts/author-levels.mjs`：60/60 ref 经真实物理抵达终点。
- `node .scratch/workshop/runtest.mjs leapforge-workshop --rounds=2 --port=8981`：连续两轮 **117/117**，零失败。
- 117 项 = 原 82 项全部保留 + 30 条新逐关断言 + 5 条每日断言。前 8 项顺序不变；`official-01..60` 均真实物理，`official-all` 显式要求 60、连续 id 和嵌入 ref。
- 每日测试覆盖纯种子/非法日期、指定双日期差异、实际变体开始与物理不变、UTC 闰日 streak、失败不打卡、参考输入真实通关后的倍率分/best/日期/日历/streak/重读。
- 两轮 `noAuto`、静音、MessageChannel、全部 localStorage 原值恢复和最终标题均通过；boot error、console warning/error、未捕获异常、外部请求均为 0。
- 证据：`.scratch/autotest/leapforge-workshop/round-1.json`、`round-2.json` 及对应 PNG。
