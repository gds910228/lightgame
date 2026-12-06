# Leapforge Workshop · 核心代码评审 v1

日期：2026-12-04。评审范围：`js/physics.js`、`levels.js`、`editor.js`、`share.js`、`audio.js`。独立只读评审，未修改文件。

## 结论

- Critical：0。
- Important：3，提交前必须修复并回归。
- Minor：1，记录并尽量处理。

## Important

1. **自定义可达性搜索对已知可解的第 13 关布局误报“达到上限”**：编辑器默认 `quantum:6 / maxNodes:1800` 无法表达参考解中的一帧跳跃点按；去掉参考解后搜索失败，`quantum:2` 可找到 293 帧路线。要求自适应重试或调整默认粒度，并加第 13 关编辑器验证回归。
2. **无实际修改的绘制/擦除手势会清空 Redo**：`pushUndo()` 在确认笔画变化前清空重做栈，pointerup 只弹出 undo 快照而不恢复 redo。要求首次实际变化时才写历史，并加“撤销→空擦除→仍可重做”回归。
3. **Pointer Capture 失败可能让触控笔画卡住**：画布外松开且未收到 pointerup 后，回到画布的 hover 会继续绘制。要求 window pointerup/pointercancel 兜底、`buttons===0` 终止和/或 blur 清理，并加回归。

## Minor

4. AudioContext 从 suspended 异步恢复时，第一次 SFX 可能因 state 尚未 running 被丢弃；可在 resume 后重放排队的首个音效。自动测试全程静音，因此这不影响自测，但影响真实首次手势体验。

## 已实测且无发现

- 30/30 官办关参考输入经同一 `PlatformWorld` 物理回放全部抵达终点。
- 30/30 官办关（含 ref 与实体参数）LGW1 编解码逐字段一致。
- 篡改校验和、载荷、未知字段、非法 UTF-8、非法 JSON 均被拒绝。
- 自定义搜索返回的成功路线会再次独立回放，没有发现伪阳性。
