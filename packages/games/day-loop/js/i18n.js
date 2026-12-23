// Shared bilingual runtime: language normalization, story localization and UI dictionaries.
export const SUPPORTED_LANGS = ['zh', 'en'];
export const STORY_COLLECTION_CATALOG = [
  { id: 'glass-orchard', prefix: 'gor.', endings: 14 },
  { id: 'vanta-nine', prefix: 'vnt.', endings: 8 },
  { id: 'mountain-whispers', prefix: 'mtw.', endings: 7 },
  { id: 'thirty-day-startup', prefix: 'tds.', endings: 7 },
  { id: 'cat-multiverse', prefix: 'cat.', endings: 7 },
  { id: 'snowbound-manor', prefix: 'sbm.', endings: 8 },
  { id: 'sect-of-blades', prefix: 'wud.', endings: 7 },
  { id: 'day-loop', prefix: 'lop.', endings: 7 },
  { id: 'last-bus', prefix: 'bus.', endings: 7 },
  { id: 'dark-fairytales', prefix: 'fai.', endings: 8 }
];
export const DEFAULT_EN_KICKER = 'STORY ARCADE · INTERACTIVE NARRATIVE';

export function normalizeLang(value) {
  return value === 'en' ? 'en' : 'zh';
}

export function localizeStory(base, pack, lang) {
  if (lang !== 'en' || !pack) return base;
  const p = pack;
  const nodes = {};
  for (const [id, n] of Object.entries(base.nodes || {})) {
    const tr = (p.nodes && p.nodes[id]) || {};
    const copy = { ...n };
    if (typeof tr.t === 'string') copy.t = tr.t;
    if (Object.prototype.hasOwnProperty.call(tr, 'sp')) copy.sp = tr.sp;
    if (Array.isArray(n.choices)) {
      const trChoices = Array.isArray(tr.choices) ? tr.choices : [];
      copy.choices = n.choices.map((c, i) => ({ ...c, t: typeof trChoices[i] === 'string' ? trChoices[i] : c.t }));
    }
    nodes[id] = copy;
  }
  const chapters = (base.chapters || []).map((c, i) => {
    const t = (p.chapters || [])[i] || {};
    return { ...c, kicker: t.kicker ?? c.kicker, title: t.title ?? c.title, sub: t.sub ?? c.sub };
  });
  const vars = {};
  for (const [k, v] of Object.entries(base.vars || {})) {
    vars[k] = { ...v, label: (p.vars && p.vars[k]) ?? v.label };
  }
  const characters = {};
  for (const [k, v] of Object.entries(base.characters || {})) {
    const t = (p.characters && p.characters[k]) || {};
    characters[k] = { ...v, name: t.name ?? v.name, role: t.role ?? v.role };
  }
  const scenes = {};
  for (const [k, v] of Object.entries(base.scenes || {})) {
    scenes[k] = { ...v, name: (p.scenes && p.scenes[k]) ?? v.name };
  }
  const endings = (base.endings || []).map(e => {
    const t = (p.endings && p.endings[e.id]) || {};
    return { ...e, title: t.title ?? e.title, subtitle: t.subtitle ?? e.subtitle, desc: t.desc ?? e.desc, hint: t.hint ?? e.hint };
  });
  const dailyMods = (base.dailyMods || []).map(m => {
    const t = (p.dailyMods && p.dailyMods[m.id]) || {};
    return { ...m, label: t.label ?? m.label, desc: t.desc ?? m.desc };
  });
  const baseNotes = base.authorNotes || {};
  const pn = p.authorNotes || {};
  const authorNotes = {
    ...baseNotes,
    title: pn.title ?? baseNotes.title,
    intro: pn.intro ?? baseNotes.intro,
    sections: (baseNotes.sections || []).map((s, i) => {
      const t = (pn.sections || [])[i] || {};
      return { ...s, title: t.title ?? s.title, body: t.body ?? s.body };
    })
  };
  return {
    ...base,
    title: (p.story && p.story.title) || base.enTitle || base.title,
    enTitle: (p.story && p.story.kicker) || DEFAULT_EN_KICKER,
    subtitle: (p.story && p.story.subtitle) || base.subtitle,
    intro: (p.story && p.story.intro) || base.intro,
    dayLabel: base.dayLabel ? ((p.story && p.story.dayLabel) || 'Day {d}') : base.dayLabel,
    chapters, vars, characters, scenes, endings, dailyMods, authorNotes, nodes
  };
}

export const UI_ZH = {
  sceneAria: '故事场景',
  hudGallery: '图鉴',
  hudBacklog: '回溯', hudBacklogTitle: '回溯已读节点 (B)',
  hudSave: '存档', hudSaveTitle: '手动存档 (S)',
  hudLoad: '读档', hudLoadTitle: '读取存档',
  hudGalleryTitle: '结局图鉴 (H)',
  hudGraph: '图谱', hudGraphTitle: '分支图谱 (G)',
  hudNotes: '手记', hudNotesTitle: '作者手记 (N)',
  hudAuto: '快进已读：关', hudAutoOn: '快进已读：开', hudAutoTitle: '已读文本快进 (F)',
  hudMute: '音效：开', hudMuteOff: '音效：关', hudMuteTitle: '静音 (M)',
  hudMenu: '菜单', hudMenuTitle: '菜单 (Esc)',
  titleEyebrow: 'STORY ARCADE · 互动叙事',
  titleStart: '开始新故事', titleDaily: '每日挑战', titleContinue: '继续故事',
  titleLoad: '读取存档', titleGallery: '结局图鉴', titleGraph: '分支图谱',
  titleNotes: '作者手记', titleShare: '分享进度', titleHome: '返回首页',
  titleCompare: '结局对照表', titleMeta1: '纯前端 · 零外部请求 · 断网可玩',
  titleMeta2: '点击 / 空格推进 · 数字键选择 · 触屏与键鼠双支持',
  endingGallery: '结局图鉴', endingShare: '分享卡片', endingBacklog: '回溯已读',
  endingRestart: '重新开始', endingTitleBtn: '返回标题',
  panelClose: '关闭',
  continueReady: '点击屏幕 / 空格 继续', continueSkip: '点击屏幕 / 空格 跳过文字',
  choiceReady: '选择一个选项（数字键 1-9 亦可）', choiceAria: '选项 {n}',
  endingFallback: '结局',
  rankTrue: '真结局', rankGood: '好结局', rankNormal: '普通结局', rankBad: '坏结局', rankHidden: '隐藏结局',
  endingStats: '已收集结局 {c} / {t} · 本次得分 {score} · {status}',
  endingNew: '新结局已点亮', endingReplay: '重温结局',
  dailyToast: '每日挑战 {date} · {label}',
  noAutoSave: '没有可继续的自动存档', autoLoaded: '已读取自动存档',
  choiceLocked: '该选项条件未满足', rollbackDone: '已回溯到已读节点（存档未被覆盖）',
  ffToastOn: '已开启已读文本快进', ffToastOff: '已关闭已读文本快进',
  noStory: '当前没有进行中的故事', savedSlot: '已保存到存档位 {n}',
  emptySlot: '该存档位为空', loadedSlot: '已读取存档位 {n}',
  gallerySummary: '已点亮 {c} / {t} 个结局 · 通关任意路线即可点亮图鉴',
  galleryShareCard: '生成结局分享卡片',
  endingIndex: '结局 {n} · {rank}', endingLocked: '？？？',
  hintPrefix: '提示：', hintFallback: '在故事中做出不同的选择。', endingCollected: '已收集',
  slotsNote: '共 3 个手动存档位，另有自动存档随时间推进写入。回溯不会覆盖任何存档位。',
  slotHead: '存档位 {n}', slotEmpty: '（空）', slotSaveHere: '保存到此', slotOverwrite: '覆盖保存',
  slotLoad: '读取', slotDelete: '删除',
  backlogNote: '点击任意已读节点即可回溯（不影响任何存档位与自动存档）。',
  backlogEmpty: '本次故事尚未留下已读节点。',
  menuContinue: '继续故事', menuSave: '手动存档', menuLoad: '读取存档', menuBacklog: '已读回溯',
  menuGallery: '结局图鉴', menuGraph: '分支图谱', menuNotes: '作者手记',
  menuShare: '结局分享卡片', menuShareProgress: '分享当前进度', menuCompare: '结局对照表',
  menuTitle: '返回标题',
  panelGallery: '结局收集图鉴', panelSave: '保存进度', panelLoad: '读取存档', panelBacklog: '已读回溯',
  panelMenu: '故事菜单', panelGraph: '分支图谱', panelNotes: '作者手记', panelShare: '结局分享卡片',
  panelCompare: '结局对照表', panelDefault: '面板',
  shareProgressToast: '分享进度：{score} 分（{c}/{t} 结局）', shareUnsupported: '当前环境不支持分享',
  graphInfo: '节点 {total} · 已解锁 {u} · 未解锁 {l} · 点击已解锁节点可回跳，灰节点尚未解锁。',
  graphLegendUnlocked: '已解锁/可回跳', graphLegendLocked: '未解锁',
  graphLegendEnding: '结局', graphLegendChoice: '分支',
  graphAria: '{title} 分支图谱', graphChapter: '第 {n} 章',
  graphLocked: '尚未解锁', graphEndingLabel: '结局·{title}',
  graphJumpRollback: '已从分支图谱回跳到 {id}', graphJumpNode: '已跳转到已解锁节点 {id}',
  notesFallbackTitle: '作者手记', notesEmpty: '作者手记整理中：创作说明与分支设计思路稍后补全。',
  shareCardHeader: 'STORY ARCADE · 结局分享卡片',
  shareCardStats: '结局收集 {c} / {t} · 图鉴完成度 {pct}% · 最佳进度 {best}',
  shareCardCurrent: '当前结局 · {title}（{rank}）',
  shareCardNoCurrent: '每一个选择都通向不同的晨雾与结局',
  shareCardEndingIndex: 'ENDING {n} · {rank}', shareCardLocked: '？？？',
  shareCardHint: '提示：{hint}', shareCardHintFallback: '做出不同的选择。',
  shareCardFooter: '{title} · LightGame Story Arcade · 纯前端互动叙事',
  sharePanelNote: 'Canvas 程序化渲染的结局图鉴与收集统计分享图，可下载保存。',
  shareDownload: '下载分享卡片', shareBack: '返回', shareDownloaded: '分享卡片已生成下载',
  compareNote: '全部结局的中英文名称与达成条件对照。', compareColIndex: '#',
  compareColZhName: '中文名称', compareColEnName: 'English Name',
  compareColZhCond: '达成条件（中文）', compareColEnCond: '达成条件（English）', compareEmpty: '暂无结局',
  langLabel: '语言', langZh: '中文', langEn: 'English',
  chapterFallback: '第 {n} 章', dayFallback: '第 {d} 天',
  titleStats: '章节 {chapters} · 分支节点 {branches} · 结局 {endings}',
  titleBest: '最佳进度 {score} · 图鉴 {c}/{t}', titleCollect: '已收集结局 {c} / {t}',
  titleDailyLong: '每日挑战 · {date} · {label}', titleDailyShort: '每日挑战 · {date}', titleDailyFallback: '每日挑战',
  continuePrefix: '继续故事 · {chapter}',
  langSwitched: '语言已切换为中文',
  titleCharacters: '角色图鉴', titleEndingReview: '结局回顾', titleChapters: '章节直达', titleAchievements: '成就墙',
  menuCharacters: '角色图鉴', menuEndingReview: '多结局对比回顾', menuChapters: '章节直达', menuAchievements: '成就墙',
  panelCharacters: '角色图鉴', panelEndingReview: '多结局对比回顾', panelChapters: '章节直达', panelAchievements: '成就墙',
  charSummary: '已解锁 {c} / {t} 位角色 · 随剧情推进自动解锁并持久化',
  charLockedName: '？？？', charLockedHint: '在剧情中与 TA 相遇后解锁',
  charChapters: '出场章节：{chapters}', charUnlocked: '已解锁', charLocked: '未解锁',
  charCanvasAria: '{name} 角色立绘卡', charNoCharacters: '暂无角色资料',
  reviewSummary: '已解锁 {c} / {t} 个结局 · 摘要、达成条件与本局路径回顾',
  reviewTimelineTitle: '本局路径时间线', reviewTimelineMeta: '共 {n} 个节点{ending}',
  reviewTimelineEnding: ' · 结局：{title}', reviewTimelineOngoing: ' · 进行中',
  reviewTimelineEmpty: '本局尚未留下节点路径。', reviewNodeLabel: '节点 {n}',
  reviewSummaryLabel: '一句话摘要：', reviewConditionLabel: '达成条件：',
  reviewLockedHint: '尚未解锁该结局，通关对应路线后查看摘要与回顾。',
  reviewUnlocked: '已解锁', reviewLocked: '未解锁', reviewConditionFallback: '暂无',
  chapterSummary: '已通关 {c} / {t} 章 · 点击已通关章节可从该章开头重进',
  chapterUnlocked: '已通关 · 可重进', chapterLocked: '未解锁',
  chapterLockedHint: '先通关前一章即可解锁', chapterReplay: '重进本章',
  chapterStartAria: '章节直达：{title}', chapterLockedAria: '章节 {title} 尚未解锁', chapterEmpty: '暂无章节',
  achievementSummary: '叙事成就 {c} / {t} · 首通 / 全结局 / 全站收集率 100%',
  achFirstTitle: '首通', achFirstDesc: '在任意叙事游戏中抵达一个结局',
  achAllTitle: '全结局', achAllDesc: '收集任意一款叙事游戏的全部结局',
  achCollectionTitle: '全站收集率 100%', achCollectionDesc: '全站 10 款叙事游戏结局图鉴全部收集',
  achUnlocked: '已解锁', achLocked: '未解锁',
  achProgressLocal: '本作结局 {c} / {t}', achProgressOverall: '全站收集 {c} / {t} · {pct}%',
  achBadgeAria: '{title} 徽章',
};

export const UI_EN = {
  sceneAria: 'Story scene',
  hudGallery: 'Gallery',
  hudBacklog: 'Back', hudBacklogTitle: 'Read-node rewind (B)',
  hudSave: 'Save', hudSaveTitle: 'Manual save (S)',
  hudLoad: 'Load', hudLoadTitle: 'Load save',
  hudGalleryTitle: 'Ending gallery (H)',
  hudGraph: 'Graph', hudGraphTitle: 'Branch graph (G)',
  hudNotes: 'Notes', hudNotesTitle: 'Author notes (N)',
  hudAuto: 'Fast-forward read: Off', hudAutoOn: 'Fast-forward read: On', hudAutoTitle: 'Fast-forward read text (F)',
  hudMute: 'Sound: On', hudMuteOff: 'Sound: Off', hudMuteTitle: 'Mute (M)',
  hudMenu: 'Menu', hudMenuTitle: 'Menu (Esc)',
  titleEyebrow: 'STORY ARCADE · INTERACTIVE NARRATIVE',
  titleStart: 'Start New Story', titleDaily: 'Daily Challenge', titleContinue: 'Continue Story',
  titleLoad: 'Load Save', titleGallery: 'Ending Gallery', titleGraph: 'Branch Graph',
  titleNotes: "Author's Notes", titleShare: 'Share Progress', titleHome: 'Back to Home',
  titleCompare: 'Endings Guide', titleMeta1: 'Pure frontend · Zero external requests · Offline play',
  titleMeta2: 'Click / Space to advance · Number keys to choose · Touch, mouse and keyboard',
  endingGallery: 'Ending Gallery', endingShare: 'Share Card', endingBacklog: 'Read-Node Rewind',
  endingRestart: 'Restart', endingTitleBtn: 'Back to Title',
  panelClose: 'Close',
  continueReady: 'Click or press Space to continue', continueSkip: 'Click or press Space to skip text',
  choiceReady: 'Choose an option (number keys 1–9 also work)', choiceAria: 'Option {n}',
  endingFallback: 'Ending',
  rankTrue: 'True Ending', rankGood: 'Good Ending', rankNormal: 'Normal Ending', rankBad: 'Bad Ending', rankHidden: 'Hidden Ending',
  endingStats: 'Endings collected {c} / {t} · Run score {score} · {status}',
  endingNew: 'New ending unlocked', endingReplay: 'Ending replay',
  dailyToast: 'Daily Challenge {date} · {label}',
  noAutoSave: 'No autosave to continue', autoLoaded: 'Autosave loaded',
  choiceLocked: "This choice's conditions are not met", rollbackDone: 'Rewound to a read node (saves untouched)',
  ffToastOn: 'Read-text fast-forward enabled', ffToastOff: 'Read-text fast-forward disabled',
  noStory: 'No story is currently in progress', savedSlot: 'Saved to slot {n}',
  emptySlot: 'This save slot is empty', loadedSlot: 'Loaded slot {n}',
  gallerySummary: 'Unlocked {c} / {t} endings · Finish any route to light up the gallery',
  galleryShareCard: 'Generate ending share card',
  endingIndex: 'Ending {n} · {rank}', endingLocked: '???',
  hintPrefix: 'Hint: ', hintFallback: 'Make different choices in the story.', endingCollected: 'Collected',
  slotsNote: '3 manual save slots, plus an autosave written as the story advances. Rewinding never overwrites a save slot.',
  slotHead: 'Save Slot {n}', slotEmpty: '(empty)', slotSaveHere: 'Save Here', slotOverwrite: 'Overwrite',
  slotLoad: 'Load', slotDelete: 'Delete',
  backlogNote: 'Click any read node to rewind (no save slots or autosave are affected).',
  backlogEmpty: 'No read nodes recorded in this run yet.',
  menuContinue: 'Continue Story', menuSave: 'Manual Save', menuLoad: 'Load Save', menuBacklog: 'Read-Node Rewind',
  menuGallery: 'Ending Gallery', menuGraph: 'Branch Graph', menuNotes: "Author's Notes",
  menuShare: 'Ending Share Card', menuShareProgress: 'Share Current Progress', menuCompare: 'Endings Guide',
  menuTitle: 'Back to Title',
  panelGallery: 'Ending Gallery', panelSave: 'Save Progress', panelLoad: 'Load Save', panelBacklog: 'Read-Node Rewind',
  panelMenu: 'Story Menu', panelGraph: 'Branch Graph', panelNotes: "Author's Notes", panelShare: 'Ending Share Card',
  panelCompare: 'Endings Guide', panelDefault: 'Panel',
  shareProgressToast: 'Share progress: {score} points ({c}/{t} endings)', shareUnsupported: 'Sharing is not supported in this environment',
  graphInfo: 'Nodes {total} · Unlocked {u} · Locked {l} · Click an unlocked node to jump back; gray nodes are still locked.',
  graphLegendUnlocked: 'Unlocked / jumpable', graphLegendLocked: 'Locked',
  graphLegendEnding: 'Ending', graphLegendChoice: 'Branch',
  graphAria: '{title} branch graph', graphChapter: 'Chapter {n}',
  graphLocked: 'Locked', graphEndingLabel: 'Ending · {title}',
  graphJumpRollback: 'Jumped back to {id} from the branch graph', graphJumpNode: 'Jumped to unlocked node {id}',
  notesFallbackTitle: "Author's Notes", notesEmpty: "Author's notes are being prepared.",
  shareCardHeader: 'STORY ARCADE · ENDING SHARE CARD',
  shareCardStats: 'Endings collected {c} / {t} · Gallery completion {pct}% · Best progress {best}',
  shareCardCurrent: 'Current ending · {title} ({rank})',
  shareCardNoCurrent: 'Every choice leads to a different morning and ending',
  shareCardEndingIndex: 'ENDING {n} · {rank}', shareCardLocked: '???',
  shareCardHint: 'Hint: {hint}', shareCardHintFallback: 'Make a different choice.',
  shareCardFooter: '{title} · LightGame Story Arcade · Pure frontend interactive fiction',
  sharePanelNote: 'Procedurally rendered on Canvas with the ending gallery and collection stats; downloadable.',
  shareDownload: 'Download Share Card', shareBack: 'Back', shareDownloaded: 'Share card generated and downloaded',
  compareNote: 'All endings with Chinese/English names and unlock conditions.', compareColIndex: '#',
  compareColZhName: 'Chinese Name', compareColEnName: 'English Name',
  compareColZhCond: 'Condition (Chinese)', compareColEnCond: 'Condition (English)', compareEmpty: 'No endings',
  langLabel: 'Language', langZh: '中文', langEn: 'English',
  chapterFallback: 'Chapter {n}', dayFallback: 'Day {d}',
  titleStats: 'Chapters {chapters} · Branch nodes {branches} · Endings {endings}',
  titleBest: 'Best progress {score} · Gallery {c}/{t}', titleCollect: 'Endings collected {c} / {t}',
  titleDailyLong: 'Daily Challenge · {date} · {label}', titleDailyShort: 'Daily Challenge · {date}', titleDailyFallback: 'Daily Challenge',
  continuePrefix: 'Continue · {chapter}',
  langSwitched: 'Language switched to English',
  titleCharacters: 'Character Gallery', titleEndingReview: 'Ending Review', titleChapters: 'Chapter Select', titleAchievements: 'Achievement Wall',
  menuCharacters: 'Character Gallery', menuEndingReview: 'Ending Review', menuChapters: 'Chapter Select', menuAchievements: 'Achievement Wall',
  panelCharacters: 'Character Gallery', panelEndingReview: 'Ending Review', panelChapters: 'Chapter Select', panelAchievements: 'Achievement Wall',
  charSummary: 'Unlocked {c} / {t} characters · Unlocked as the story progresses and saved persistently',
  charLockedName: '???', charLockedHint: 'Meet this character in the story to unlock',
  charChapters: 'Appears in: {chapters}', charUnlocked: 'Unlocked', charLocked: 'Locked',
  charCanvasAria: '{name} character portrait card', charNoCharacters: 'No character profiles available',
  reviewSummary: 'Unlocked {c} / {t} endings · Summaries, conditions and this run\'s path',
  reviewTimelineTitle: "This Run's Path", reviewTimelineMeta: '{n} nodes{ending}',
  reviewTimelineEnding: ' · Ending: {title}', reviewTimelineOngoing: ' · In progress',
  reviewTimelineEmpty: 'No node path recorded for this run yet.', reviewNodeLabel: 'Node {n}',
  reviewSummaryLabel: 'One-line summary: ', reviewConditionLabel: 'Unlock condition: ',
  reviewLockedHint: 'This ending is still locked. Finish its route to view the summary and review.',
  reviewUnlocked: 'Unlocked', reviewLocked: 'Locked', reviewConditionFallback: 'None',
  chapterSummary: 'Cleared {c} / {t} chapters · Select a cleared chapter to replay from its opening',
  chapterUnlocked: 'Cleared · Replay', chapterLocked: 'Locked',
  chapterLockedHint: 'Clear the previous chapter to unlock', chapterReplay: 'Replay Chapter',
  chapterStartAria: 'Chapter select: {title}', chapterLockedAria: 'Chapter {title} is locked', chapterEmpty: 'No chapters',
  achievementSummary: 'Narrative achievements {c} / {t} · First Clear / All Endings / 100% Site Collection',
  achFirstTitle: 'First Clear', achFirstDesc: 'Reach any ending in a Story Arcade game',
  achAllTitle: 'All Endings', achAllDesc: 'Collect every ending of any Story Arcade game',
  achCollectionTitle: '100% Site Collection', achCollectionDesc: 'Collect every ending across all 10 Story Arcade games',
  achUnlocked: 'Unlocked', achLocked: 'Locked',
  achProgressLocal: 'This game: {c} / {t} endings', achProgressOverall: 'Site collection {c} / {t} · {pct}%',
  achBadgeAria: '{title} badge',
};

export function uiText(lang, key, params) {
  const dict = lang === 'en' ? UI_EN : UI_ZH;
  let value = dict[key] ?? UI_EN[key] ?? key;
  if (params) {
    value = String(value).replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined && params[k] !== null ? String(params[k]) : ''));
  }
  return value;
}
