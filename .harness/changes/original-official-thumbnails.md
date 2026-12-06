# 原六款官办关缩略图

- 使用实际游戏 `G.load(index)` 和真实逻辑推进，再经 Canvas contain/blur 背景与编号条合成 640×360 JPEG；不是主封面复制，也不是纯色占位。
- 数量：Leapforge60、Cratecraft24、Marble Relay20、Pinlight20、Penta Patch24、Numa Grid100，共248。
- 每款逐文件检查尺寸、视觉标准差和 SHA-256；248 张全部有内容且各自唯一。
- 每个 `thumbnails/official-NNN.jpg` 在 metadata 的 `levelThumbnails` 中有对应 `{id,thumbnail}`，路径为 `/games/<id>/thumbnails/...`。
- 字节量分别约1.19MB、0.71MB、0.49MB、0.54MB、0.53MB、2.74MB；每款资产仍低于15MB。
- 工具及机器可读摘要：`.scratch/workshop/generate-level-thumbnails.mjs`、`.scratch/autotest/thumbnails/summary.json`。
## 最终全系列复核

- Puttforge24 与 Tiltmaze20 已完成；8 款共 **292** 张全部通过 640×360、内容唯一、metadata 路径、public 哈希和 dist 存在性检查。
- 最终输出：`.scratch/autotest/thumbnails/verification-output.txt` 与 `verification.json`；详见 `final-report.md`。
