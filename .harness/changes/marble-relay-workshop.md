# Marble Relay Workshop 交付说明

## 已完成

- 新增独立 `packages/games/marble-relay-workshop/`，产品名「珠链工坊 / Marble Relay Workshop」。vanilla Canvas ES modules、中文响应式 UI、黄铜/紫铜/teal 机械蓝图风格，零外部素材与运行时依赖。
- 无 DOM、Node 可导入的确定性圆形物理：固定 1/60 更新、标准 1/120 子步、限速、线段斜坡、齿轮切向冲量、齿轮联动皮带、皮带表面速度、弹珠间碰撞、频道触发器与实体闸门。
- 三类真实目标：触发接触链点灯、弹珠撞靶、弹珠入箱并连续保持。没有计时成功标志或预计算胜利旁路。失败包含弹珠丢失和有界超时；剩余额度允许丢失后再释放。
- **恰好 20 座官办机关**，从单灯逐步扩展到撞靶/运输、多灯、频道闸门、双层独立弹珠、六灯混合终端。每关均声明并实测必要接触事件。
- `simulateMachine` 与游玩共用生产 `Machine`，返回 win/fail/timeout、目标帧、完整实际事件和分数；自定义编辑器验证调用同一模拟器，明确说明超时不是数学不可解证明。
- 完整编辑器：放置、删除、选择拖动、旋转、构件与全局参数、undo/redo、即时验证、导入导出、三个槽位的保存/载入/覆盖/重命名/删除；编辑和运行状态隔离。
- 严格 `LGW1-marblerelay-<base64url canonical UTF8 JSON>-<4 checksum>`；FNV-1a 低 24 位大端 base64url，anchored 解码，中文 schema/namespace/checksum/canonical 错误，payload/checksum 篡改均被拒绝。
- 运行/停止/重置、Space/G/弹珠源释放、P/R/M、触屏按钮、目标/时间/弹珠计分、`mrw.*` best/存档/设置、ready/progress/gameOver/complete 上报。
- hit-stop、 capped shake、粒子池、手势后 WebAudio SFX/BGM；noAuto 屏蔽真实推进。事件链 HUD、20 关选择器、分享/存档弹窗和 play68/home/share 别名均已接通。
- `DESIGN.md` 记录机制、事件、常数、算法限制、20 关实测帧数/链条、分享算法与验证清单；`metadata.json` 的 id/title 精确且 category 含 Workshop；`thumbnail.jpg` 是 640×360 实际游玩截图。

## 实测

- `node --check`：全部 JS/static JS 与 `verify.mjs` 通过；UTF-8 无 BOM。
- Node 22.22.3：**20/20 真实物理通关**；两次完整事件对象/顺序、目标帧和分数深度一致；**20/20 分享深度往返**。
- Chromium 146.0.7680.31：最终 `?autotest=1` 连续两轮 **85/85**，含 `official-01..20` 与 `official-all / 全部20官办机关全部可解`。
- 覆盖前 8 项、输入状态变化、三类目标、重力/斜坡/齿轮/皮带/触发/闸门、频道皮带启动、丢失与超时、丢失后再释放、分享双篡改、编辑历史、三槽、暂停/停止/重开、音频、触屏、双终局上报、network0、存储恢复和最终标题。
- 两轮 console warning/error、未捕获异常、`__BOOTERR`、外网请求均为 **0**。
- 真实鼠标 + R/Space 键盘流程在第 366 帧通关；真实移动 touch 释放/重置通过。430×820 无横向溢出。真实手势创建 AudioContext/BGM 与 M 静音通过。
- 证据位于 `.scratch/autotest/marble-relay-workshop/`：`round-1.json`、`round-2.json`、`node-results.json`、`flow.json`、`editor.png`、`play.png`、`mobile-stable.png`、`flow-win.png`。

## 范围与未测

- 按要求只新增本游戏目录和本文档；未编辑其他游戏/app，未 sync/list/build，未 commit。
- Safari/Firefox、实体移动设备、扬声器听感、真实剪贴板/Web Share 权限未实测。离散物理和有限帧验证不声称数学不可解证明。
