# Numa Grid Workshop — 数澜谜盘

## 交付

已在 `packages/games/numa-grid-workshop/` 完成自包含中文 Canvas 数独创作工坊；本次仅修改该目录与本文件，未做同步、列表生成、应用集成或 commit。

- **恰好 100 道静态官办题**：4×4 二十、6×6 三十、9×9 五十；五档难度各二十；标准宫与四向连通 jigsaw 各五十。6×6 同时包含 2×3 和 3×2 宫。
- `js/solver.js` 为纯 Node ESM：位掩码、行/列/区域单元、裸单与隐性单传播、MRV 回溯、最多两个解和有界节点；明确区分 `unique / exhausted / unknown / capped`。
- `generate-levels.mjs` 使用固定 xorshift32 种子，在作者侧确定性生成并按线索/节点筛选；最终 `js/levels.js` 为静态数据，没有运行时随机出题，也没有声称人工评审。
- 游玩包含点击/触摸、数字键/按钮、N 候选、删除、方向键、Z/R/P/M/H、冲突与单元高亮、真实当前盘面求解提示、三次失误失败、失败撤销、完成计分、计时/提示/失误奖惩、`ngw.best`。
- 编辑器包含尺寸/宫/区域类型/参数、放置删除、真实 select+drag、区域涂刷、60 层 undo/redo、no-op redo 保留、外释/cancel、唯一解测试切换、严格中文错误、导出导入及三个保存/覆盖/载入/重命名/删除槽位。
- 分享码为 `LGW1-numagrid-<canonical UTF8 JSON base64url>-<4 checksum>`；FNV1a 低 24 位按三个大端字节编码，anchored parser、严格 namespace/schema/canonical、长度有界，并测试载荷与校验和篡改。
- 完整 `G` 调试接口、`?shot=play/editor`、可见 `?autotest=1` 报告、存储恢复/最终标题、play68 父页面分享与首页桥接、离线合成 WebAudio、响应式触控 UI。
- `DESIGN.md` 记录规则/schema、算法与 cap、生成筛选、完整实测分布表、分享算法及诚实验证边界；`metadata.json` 英文描述/控制，`thumbnail.jpg` 为实机游玩生成的 640×360 封面。

## 实测结果

- `node verify.mjs`：**100/100 穷举唯一，全部匹配内嵌解答，最大 562 节点**。
- 所有 JS/MJS：`node --check` 通过；中文源码 UTF-8 无 BOM。
- 主 runner 两轮：
  - Round 1：**165/165，fail 0**。
  - Round 2：**165/165，fail 0**。
  - 每轮含 100 条逐题 solver 断言、「全部100官办题全部可解」聚合与唯一解聚合；启动错误、console warning/error、CDP 外网请求、`__NET.external` 均为 0。
- 额外真实 CDP：键盘填数正确数 7→8；真实鼠标 drag 移线索且只增加一条历史；390×844 触屏仿真棋盘 360px、`scrollWidth=390`，无横向溢出，错误/外网均为 0。
- 证据：`.scratch/autotest/numa-grid-workshop/round-{1,2}.json`、`editor.png`、`play.png`、`mobile-play.png`。

## 未宣称

未在实体手机、Safari、Firefox 或真实跨域宿主中试玩；系统剪贴板/原生 WebShare 依宿主权限。难度为算法测量分档，不是人类评审。任意自定义题若超过 200,000 节点会显示“未知”，不会误报无解或唯一。
