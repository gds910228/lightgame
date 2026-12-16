# fix-player-hub-ui-review-20261216 变更摘要

> **Single Source of Truth** | 全流程追溯
> 创建日期:2026-12-16 | 负责人:Aqm + ZCode | 分支:main(直接开发)

## 1. 基本信息

| 字段 | 值 |
|---|---|
| 变更类型 | fix |
| 需求名称 | player-hub-ui-review(包6「玩家中心」schist 产物走查问题检修) |
| 创建日期 | 2026-12-16 |
| 需求来源 | 用户走查 schist 交付物后列出的 5 个问题(顶部按钮溢出 / 筛选栏无独立滚动 / 推荐页露出 Harness 路径 / 设置中心缺删除数据+文件选择文案中英混排 / 卡片键盘焦点不明显) |
| 工作分支 | main(直接开发) |
| Base SHA | d66e90a(schist 产物叠加在工作区,**未 commit**) |
| 最终状态 | ✅编码+验证完成,⏸待用户:commit、GA 取舍、乱码文件清理 |

## 2. 范围与结论

只动 `packages/app/src`,共 14 个文件(+572/−157)。相对 schist 原始产物的精确差异已导出:
`.scratch/ui-review-fix6/review-fix.patch`(`git apply --check -R` 通过,说明补丁 == 工作区 − schist 原件)。

| # | 用户反馈 | 根因 | 处理 |
|---|---|---|---|
| 1 | 顶部按钮 50% 缩放才见全 | 桌面导航 10 项全带 `flex-shrink-0`;标签断点 `2xl`,但容器上限 `max-w-7xl`(1280px)。实测:≥1536px 溢出 566px(与视口宽度无关)、≤1152px 溢出 126–254px,**只有 1280–1440 正常** | 重构为 9 项三组:Discover(搜索/Browse/For You)· Zones(Workshops/Duels/成就)· Me(收藏/玩家中心/设置)。4 个文字标签 `xl` 起显示,奖杯/爱心/头像/齿轮恒为图标+角标+tooltip;logo 文字 `lg` 起显示;搜索框 flex 152–240px。周报与对比入口移入 Player Hub(工具卡)与 Browse 工具栏(对比) |
| 2 | 筛选栏要拉到底才见 TAGS | `aside` 为 sticky 但高于视口,底部内容被钉在视口外 | `lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto` 独立滚动 + `.filter-scroll` 常显细滚动条;去掉分类列表内层滚动(避免嵌套滚动) |
| 3 | 推荐页露出 Harness 路径 | 文案 `recommend.fullRules` 硬编码 `.harness/changes/DESIGN.md` | 删除;顺带把设置页同类开发术语(FNV-1a / `lightgame:settings` / `data-reduced-motion` / "localStorage key")改白话;新增 i18n 回归测试禁此类标识 |
| 4a | 无删除数据按钮 | 设置中心只有导出/导入 | `deleteAllLocalData()`(与备份同作用域)+ 危险区按钮 + 确认弹窗(初始焦点在 Cancel、Esc 可关)+ 删除后 Reload 提示 |
| 4b | 选文件文案中英混排 | 原生 `<input type=file>` 的按钮文字跟随**浏览器界面语言**,站点改不了 | 隐藏原生控件,改为站点文案按钮 + 文件名;同一文件可重复选择;坏文件提示改明确(`settings.invalidBackup`) |
| 4c | (截图备注)音量条无进度 | `appearance-none` 无自定义 track | `.range-neon`:青色进度填充 + 白色滑块 + 白色焦点环 |
| 5 | 卡片键盘焦点不明显 | 拉伸链接铺满卡片,卡片 `overflow-hidden` 把链接的 ring/outline 整圈裁掉 | 焦点指示画在卡片上:`.card:has(> a:focus-visible)` 3px 青色外框 + 辉光 + 上浮 + 一次性 0.4s 入场动画(无常驻动画;`data-reduced-motion` 下自动禁用);无 `:has()` 的浏览器回退 `:focus-within` |

复核中另外修掉的同类问题:Browse/Profile 两处硬编码英文(`Filter name`、`Play statistics`、空结果提示)改走 i18n;切换语言后状态提示用**目标语言**播报(原来 4.5 秒内显示旧语言)。

## 3. 质量门禁记录

| 门禁 | 结果 | 证据 |
|---|---|---|
| `npx tsc --noEmit` | ✅ 0 错误 | 本会话 |
| `npm run lint`(--max-warnings 0) | ✅ 0 | 本会话 |
| `npm run test` | ✅ 18 文件 / **235** 通过(基线 232,+3) | backupService +2(deleteAllLocalData)、i18n +1 |
| 反造假 | ✅ 新增 i18n 测试做过变异验证:临时把 `.harness` 路径写回文案 → 变红并点名 key → 还原后变绿 | 本会话 |
| `npm run build`(packages/app) | ✅ exit 0,193 modules | `public/games.json` 构建前后 md5 一致(122 款,计数不变) |
| 浏览器走查(开发服务器 + 生产 preview 各跑一遍) | ✅ 75 项全过 | 设置 16/16、桌面 UI 中英 35/35、移动/平板 24/24 |
| 顶栏适配 | ✅ 768–2560px 共 19 档宽度、中英、角标最坏情况(收藏 120/成就 12)零溢出 | `.scratch/ui-review-fix6/shots/prod-header*.log` |
| 全站回归 | ✅ 19 条路由控制台 0 报错 | `shots/prod-quiet.log` |
| 零外网 | ✅ 生产 preview 14 路由 228 请求,外部主机 0 | `audit-network.mjs` |
| 游戏计数 | ✅ 122 / 122(sitemap 未动) | 构建日志 |

脚本与截图都在 `.scratch/ui-review-fix6/`(`.scratch` 已被本地忽略,不入库)。

## 4. 待用户决议(未擅自处理)

1. ~~**Google Analytics 被移除**~~ **已决议(2026-12-16):恢复 GA。** 用户确认保留;`index.html` 已加回 gtag.js(`G-H6B57GLQ13`),`dist/index.html` 已验证含 GA。注意:这使生产站重新产生对 googletagmanager/google-analytics 的外部请求(包6 的「零外网」验收针对模型交付物,GA 是用户事后产品决策);CSP `script-src/connect-src` 本就允许这两个域,无需改 `_headers`。字体/FontAwesome 本地化(`public/vendor/`,512KB,未跟踪)**保持不变**——它们是净收益,且必须与 `index.html` 一起 commit,否则线上图标 404。
2. ~~**乱码文件名重复**~~ **已决议(2026-12-16):全部清理。** 审计(`.scratch/ui-review-fix6/mojibake_audit.py`)共发现 **130 个**乱码文件名(86 已跟踪 + 44 未跟踪;`.harness/rules` 10、`tidemark/maps` 57+public 副本、`super-jump-adventure` 3 等),全部成功逆向解码出真实文件名(单步 UTF-8→GBK 视图、双层 UTF-8→CP437→CP866 视图),**每个真实名字都已有正名文件存在**(无一项需要改名恢复)。7 个「内容不同」的副本经解码对比为**正文完全一致、仅行尾 CRLF vs LF**(行数×1 字节=大小差),即全部为纯重复副本。已用**普通 rm 删除全部 130 个**(git 索引未动,删除以未暂存 ` D` 呈现,随用户下次提交自然入库;86 个已跟踪副本的内容在 git 历史中仍可找回)。清理后:`.harness/rules` 只剩 4 个正名文件;tidemark maps 剩 20 个正名文件,campaign.js 引用的 27 张地图源+public 双侧齐全,浏览器实测 `window.AWMaps=27`、canvas 正常、零控制台报错;`validate:games` 122 全过;`npm run build` 全绿、`games.json` 字节不变、计数 122/122/123。仓库现存仅 2 个「非 ASCII」文件名为带全角括号的正常中文文档(docs/bak,已 gitignore),非乱码。
3. **commit**:仍未提交(工作区含用户的在途改动 + 本次全部修改)。

## 5. 本轮(2026-12-16 追加)门禁记录

| 门禁 | 结果 | 证据 |
|---|---|---|
| GA 恢复后构建 | ✅ exit 0,dist/index.html 含 gtag | `grep googletagmanager dist/index.html` = 2 |
| 乱码清理后 validate:games | ✅ 122 全过 | 本轮 |
| 乱码清理后 build | ✅ exit 0,games.json md5 不变 | 本轮 |
| tidemark 浏览器实测 | ✅ AWMaps=27、canvas=true、零报错 | `check-tidemark.mjs` |
| 全仓乱码扫尾 | ✅ 0(2 个全角括号正名为误报) | `sweep-garbled.py` |
