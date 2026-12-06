# leapforge-workshop

DELIVERED leapforge-workshop

## 交付概述

完成中文 Canvas 平台关卡工坊「跃铸工坊 / Leapforge Workshop」，仅改动本游戏目录及本文档；未运行同步、构建、列表再生或提交流程。

- 40×22、24 px 网格；实体块、悬崖视觉实体块、左右斜面、单向板。
- 出生点、终点、尖刺、金币、巡逻机、弹簧、A/B 传送门；可调重力、跳跃和水平速度。
- 固定 1/60 物理、土狼时间、跳跃缓冲、踩击反弹、金币/踩击/通关计分、best 与完成记录。
- 键盘 WASD/方向键/空格和触屏按钮；rAF 累加器、隐藏页累计清零、暂停/重开。
- 粒子池、震屏、66.7/83.3 ms hit-stop、WebAudio 合成 SFX/BGM、静音持久化。
- 完整编辑器：绘制、删除、选择拖动、参数、撤销/重做、测试返回、导入导出、三个可重命名/删除的本地槽位。
- 深色蓝图/青色/琥珀色响应式 UI，标题、30 关选关、结果、弹窗、toast、桌面与手机布局。

## 关卡与验证

`js/levels.js` 含 30 张官方蓝图，前 10 张逐项教学。每关嵌入确定性的 `[按键掩码,持续帧数]` 参考输入；Node 和页面自测都从出生点调用生产版 `PlatformWorld` 逐帧重放，只有真正进入终点才算通过。

自定义关卡使用真实物理的有界粗动作搜索：6 帧量子失败后可自适应重试 2 帧量子，找到路线后再次完整回放。达到节点/帧数上限只报告“未找到”，不声称证明不可解。第 13 关移除 ref 后的自适应验证也有回归断言。

## 分享与本地桥接

严格格式：`LGW1-leapforge-<base64url UTF8 canonical JSON>-<4位校验>`。校验使用 FNV-1a-32 的低 24 位，大端编码为四个 base64url 字符。解码验证 namespace、checksum、UTF-8、JSON envelope、字段顺序/空白、schema 和边界，提供中文错误；普通 payload/checksum/namespace 篡改均被拒绝。

`static/play68.js` 与 `static/play68bar.js` 是清理后的自包含本地桥接，含 `clickMore`、`dp_share`、`play68_share` 别名；没有统计、外部素材或自动外网请求。

## 实测

- 所有 JS 通过 `node --check`。
- Node：30/30 官方参考路线抵达终点。
- Chromium 146：页面 `?autotest=1` 连续两次 **82/82** 通过；含 `official-all / 全部 30 官办关全部可解`。
- 两轮 console warning/error、未捕获异常均为 0；`__NET.external` 为 0，CDP 请求审计仅本地资源。
- 覆盖前 8 项、输入位置变化、分享往返及三类篡改、全部官方关、地形/实体、编辑历史、指针外释放、槽位、暂停、音频、重开、存储恢复和返回标题。
- 已实载桌面 play/editor 与 430×820 手机布局；`thumbnail.jpg` 为 640×360 实机试玩截图。
- 真实 UI 完整闭环：画布编辑→导出→导入逐字段一致→262 帧可达路线→试玩通关；另以真实桌面方向键和移动 touchStart 分别打通第 1 关。证据见 `.scratch/autotest/leapforge-workshop/flow.json`。

## 限制

粗搜索不是不可解证明；敌人仅水平巡逻；仅一对传送门；跳跃为固定初速度。Safari/iOS 的扬声器听感、剪贴板和 Web Share 权限仍需真机人工确认。详细数值、算法和验证清单见 `DESIGN.md`。
