# Puttforge Workshop · 物理评审 v1

日期：2026-12-04。范围：physics、24 holes、references、daily、作者脚本；另含主线程浏览器终局复现。

## Important

1. **实际击球与记录回放精度不一致**：shoot 用完整 strength 计算速度，却存 round3。`0.6041` 实测进洞，历史 `[0,0.604]` 回放不进；附近捕获边界可找到多例。应先量化并令物理和存储使用完全相同力度。
2. **终局后仍增帧导致分数衰减**：完成/失败后 step 仍 frame++。官方 1 参考路线 complete 时上报/best 为 5845，继续 G.upd 后 state.score 变为 5583；每日 storedBest 与当前分因此不一致。终局应冻结帧和结算分。
3. **同关参考回放重复 ready**：G.load 后 startReplay 再 loadLevel，捕获到 ready/ready/progress/complete。回放/重开应抑制重复 ready，或明确保持单一协议序列。

## Minor

4. ID 正则会隐式字符串转换，123/null/true/数组等非字符串 id 可通过；须显式 typeof string。

## 已验证

- 24/24 官办洞通过，1–4 杆，完整事件、杆数、罚杆、帧和分数两次确定；最长参考总回放 570 帧。
- 沙/长草/球道/冰面停球差异、墙反弹、风偏移、低速进洞/高速不进、罚杆回上一落点及杆数失败均通过。
- 每日日期、闰日、当日/未续上/有间隔 streak 案例通过。
