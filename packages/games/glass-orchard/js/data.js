// 《玻璃果园》剧情节点数据 —— 数据与叙事引擎完全分离。
// 引擎读取 STORY.nodes 的 next / choices / branch / ending / fx 字段驱动节点图状态机。

export const STORY = {
  id: 'glass-orchard',
  title: '玻璃果园',
  enTitle: 'GLASS ORCHARD',
  subtitle: '雾岭镇 · 十章悬疑互动叙事',
  intro: '外婆沈砚秋去世后，你回到多雨的雾岭镇，继承一座只在雨夜结果的玻璃果园。每一颗玻璃果里，都封着一段被人悄悄删去的记忆。七年前好友林栀失踪的那个雨夜，似乎也结在其中一颗果子里。',
  prefix: 'gor.',
  version: '1.0.0',
  spec: { minChapters: 10, minBranchNodes: 200, minEndings: 14, minHiddenVarsAffectingBranches: 3, assertions: 49 },
  dayLabel: null,
  chapters: [
    { n: 1, kicker: '第一章', title: '遗嘱与雨夜', sub: '雾岭镇 · 七年后归来' },
    { n: 2, kicker: '第二章', title: '温室里的第三人', sub: '玻璃果 · 沉默的园丁' },
    { n: 3, kicker: '第三章', title: '被删去的名字', sub: '旧档 · 林栀的痕迹' },
    { n: 4, kicker: '第四章', title: '标本室', sub: '记忆回流 · 暴雨之前' },
    { n: 5, kicker: '第五章', title: '地窖与旧井', sub: '树根之下 · 被藏起的井' },
    { n: 6, kicker: '第六章', title: '镇上的雨', sub: '记忆回流 · 十九盏灯' },
    { n: 7, kicker: '第七章', title: '外婆的账本', sub: '沈砚秋的记录 · 三十年的名字' },
    { n: 8, kicker: '第八章', title: '玻璃温室的夜', sub: '林栀的两半 · 灯与心的真相' },
    { n: 9, kicker: '第九章', title: '雨停之前', sub: '全镇灯火 · 最后的准备' },
    { n: 10, kicker: '第十章', title: '晨雾散场', sub: '玻璃心 · 黎明抉择' }
  ],
  vars: {
    shard: { init: 0, min: 0, max: 4, hidden: true, label: '记忆碎片' },
    key: { init: false, hidden: true, label: '铜钥匙' },
    truth: { init: false, hidden: true, label: '识破真相' },
    lamp: { init: false, hidden: true, label: '旧提灯' },
    bond: { init: 0, min: -1, max: 4, hidden: false, label: '与林栀的羁绊' }
  },
  characters: {
    xia: { name: '沈夏', role: '归乡的玻璃修复师', hair: '#2b2d36', hair2: '#454a58', skin: '#f2d0bc', skinShade: '#d5a590', cloth: '#4a3d52', cloth2: '#2a2430', accent: '#d9a45b', eye: '#4a3628', style: 'bob', accessory: 'pin', defaultFace: 'calm', seed: 0.2 },
    lin: { name: '林栀', role: '七年前失踪的好友', hair: '#2f2a3a', hair2: '#4b3d5c', skin: '#f3d3bf', skinShade: '#d7a791', cloth: '#405d6b', cloth2: '#24343d', accent: '#e7b56a', eye: '#5c4430', style: 'long', accessory: 'clip', defaultFace: 'calm', seed: 0.55 },
    gardener: { name: '园丁', role: '雨夜里沉默的守园人', hair: '#6b6f78', hair2: '#8a8f99', skin: '#e8c4aa', skinShade: '#c99c82', cloth: '#3b443d', cloth2: '#232b26', accent: '#a9c7a0', eye: '#3d3a2f', style: 'short', accessory: 'scarf', defaultFace: 'stern', seed: 0.8 },
    qiu: { name: '沈砚秋', role: '外婆 · 记果园人', hair: '#c9c3bb', hair2: '#a8a29b', skin: '#e9cdb9', skinShade: '#c9a48f', cloth: '#5a4a3e', cloth2: '#352a22', accent: '#caa46a', eye: '#4a3c2e', style: 'bun', accessory: 'glasses', defaultFace: 'calm', seed: 0.4 }
  },
  theme: {
    titleScene: 'orchard_gate',
    titlePortrait: '',
    titleBgm: 'mystery',
    ui: { accent: '#e8b45a', accent2: '#8fd9cf', ink: '#070b10' },
    palette: { top: '#071824', bottom: '#12323d' }
  },
  scenes: {
    town_rain: { type: 'road', name: '雾岭镇口', bgm: 'mystery', palette: { top: '#111c2b', bottom: '#44586a' } },
    orchard_gate: { type: 'orchard', name: '玻璃果园门口', bgm: 'calm', palette: { top: '#071824', bottom: '#12323d', hill1: '#122c33', hill2: '#0b1f26', glow: '#ffd27a', fog: '#8fb9c4' } },
    orchard_rain: { type: 'orchard', name: '雨夜果园', variant: 'rain', bgm: 'tense', palette: { top: '#06131d', bottom: '#0e2730', hill1: '#0f2429', hill2: '#091a20', glow: '#ffc56e', fog: '#9ac0ca' } },
    greenhouse: { type: 'greenhouse', name: '玻璃温室', bgm: 'mystery', palette: { top: '#0a2026', bottom: '#061116', rain: false } },
    toolshed: { type: 'room', name: '工具间', bgm: 'calm', palette: { wall: '#23262b', top: '#141820', bottom: '#0c1015', lamp: '#ffcf87' } },
    archive: { type: 'room', name: '镇档案馆', bgm: 'mystery', palette: { wall: '#1c2228', top: '#0c1218', bottom: '#080c11', lamp: '#bfe4e0' } },
    town_night: { type: 'village', name: '旧街雨夜', bgm: 'tense', palette: { top: '#0a1522', bottom: '#243347', lantern: '#ffcf87' } },
    specimen: { type: 'greenhouse', name: '标本室', bgm: 'danger', palette: { top: '#0b1620', bottom: '#050c10', rain: false }, tint: 'rgba(110,90,170,0.2)' },
    dawn: { type: 'orchard', name: '黎明果园', bgm: 'dawn', palette: { top: '#2c3f58', bottom: '#d99c6c', hill1: '#3b4854', hill2: '#2b3642', glow: '#ffe3a6', fog: '#f0d2b8' } },
    dawn_rain: { type: 'orchard', name: '暴雨黎明', variant: 'rain', bgm: 'dawn', palette: { top: '#1c2b3e', bottom: '#8c6d62', hill1: '#2b3644', hill2: '#1e2833', glow: '#ffd694', fog: '#c8b8b0' } },
    cellar: { type: 'room', name: '温室地窖', bgm: 'mystery', palette: { wall: '#222a26', top: '#111815', bottom: '#080d0b', lamp: '#ffcf87' } },
    old_well: { type: 'portal', name: '果园老井', bgm: 'danger', palette: {}, tint: 'rgba(60,140,130,0.14)' },
    grandma_room: { type: 'room', name: '外婆的旧书房', bgm: 'sad', palette: { wall: '#2a2420', top: '#171310', bottom: '#0b0907', lamp: '#ffcf87' } },
    greenhouse_night: { type: 'greenhouse', name: '夜半温室', bgm: 'mystery', palette: { top: '#141c2c', bottom: '#0a1018', rain: false }, tint: 'rgba(120,110,200,0.12)' }
  },
  endings: [
    { id: 'true_dawn', title: '晨雾散场', rank: 'true', subtitle: '真结局 · 记忆归于活着的人',
      desc: '你拼齐了碎片，接过钥匙，也听懂了园丁没有说出口的名字。果园在晨光中褪成一面普通的玻璃墙，林栀终于可以真正离开。',
      hint: '收集足够的记忆碎片，找到铜钥匙，识破真相，并让林栀愿意相信你。' },
    { id: 'glass_heart', title: '玻璃标本', rank: 'good', subtitle: '好结局 · 最美的一颗被封存',
      desc: '你带着最完整的记忆触碰玻璃心，却没有看清园丁的名字。果园把这一切保存成标本，你成为新的守园人，雨夜不再有人记得林栀。',
      hint: '记忆碎片足够，但从未识破园丁身后的真相。' },
    { id: 'sister_return', title: '第七年的林栀', rank: 'good', subtitle: '好结局 · 把碎片还给她',
      desc: '你把记忆碎片连同铜钥匙一起交给林栀的残影。玻璃果一颗颗熄灭，她终于想起了自己的名字，也想起了你。',
      hint: '拿到铜钥匙，并且让林栀足够信任你，再把碎片交给她。' },
    { id: 'ash_garden', title: '灰烬园', rank: 'normal', subtitle: '普通结局 · 以火封存',
      desc: '铜钥匙打开了温室所有暗门，也点燃了整座果园。镇民失去了被删去的记忆，雨夜里不再有玻璃果发光。',
      hint: '拿到铜钥匙之后，选择亲手点燃温室。' },
    { id: 'new_gardener', title: '新园丁', rank: 'normal', subtitle: '普通结局 · 轮到你来守夜',
      desc: '你识破了真相，却缺少让一切结束的钥匙或记忆。园丁把剪刀交到你手里，从此雨夜又多了一个沉默的影子。',
      hint: '识破真相并拿到铜钥匙，但羁绊或碎片还不足以唤回林栀。' },
    { id: 'echo_name', title: '回声里的名字', rank: 'normal', subtitle: '普通结局 · 只留住一个名字',
      desc: '你叫出了藏在玻璃后的真名，却没有钥匙打开标本室。林栀的声音留在果园的回声里，一遍遍重复着自己的名字。',
      hint: '识破真相，但没有拿到铜钥匙，仍保有一些记忆碎片。' },
    { id: 'morning_leave', title: '普通的清晨', rank: 'good', subtitle: '好结局 · 走出雾岭',
      desc: '你放下了一些记忆，也带走了一些。雾岭镇在身后缩成一片灰白的屋顶，清晨的公路第一次显得那么长。',
      hint: '推门离开，或者把碎片交给林栀时彼此都还留有体面。' },
    { id: 'leave_fog', title: '离开雾岭', rank: 'bad', subtitle: '坏结局 · 什么也没有带走',
      desc: '你推门走进晨雾，身后果园的灯一盏盏熄灭。你记不清林栀的脸，也记不清自己为什么回来过。',
      hint: '在羁绊不足时离开，或只带走一颗不够完整的玻璃果。' },
    { id: 'silent_orchard', title: '沉默的果园', rank: 'bad', subtitle: '坏结局 · 没有答案的雨',
      desc: '你选择了沉默或把碎片交给了不认识你的人。雨又下了一整年，雾岭镇没有人再提起林栀，也没有人再走进果园。',
      hint: '记忆碎片太少，或在羁绊不足时把碎片交给林栀 / 只带走一颗果子。' },
    { id: 'endless_rain', title: '无尽雨夜', rank: 'bad', subtitle: '坏结局 · 第七年没有天亮',
      desc: '玻璃心在你手里黯淡下去。暴雨淹没了温室，果园的记忆再次倒流，园丁重新坐回雨里，等待下一个七年。',
      hint: '在缺少钥匙或真相时试图强行结束这一切。' },
    { id: 'moon_garden', title: '月下果园', rank: 'hidden', subtitle: '隐藏结局 · 井底升起另一轮月亮',
      desc: '你把玻璃心沉入老井，提灯的光顺着井壁漫上来。井水托起一轮不属于夜空的月亮，果园里所有被借走的名字都回到了各自的主人梦里。从此雾岭镇多了一个只在雨夜出现的传说：有人看见月亮从一口井里升起。',
      hint: '集齐碎片、真相、旧提灯与足够羁绊，选择把玻璃心沉入老井。' },
    { id: 'paper_lantern', title: '纸灯长明', rank: 'good', subtitle: '好结局 · 十九盏灯从此不灭',
      desc: '你把旧提灯挂在温室门口，把名字一个一个念还给镇民。玻璃心没有碎，而是化成了一盏长明的纸灯；林栀和园丁在灯下重新合成完整的影子，朝你挥了挥手。雾岭镇的雨夜里，从此多了一座愿意等所有人准备好的果园。',
      hint: '拥有真相、旧提灯与铜钥匙（或足够羁绊），选择提灯照向树根或把账本交给镇民。' },
    { id: 'fading_ink', title: '褪色的字迹', rank: 'normal', subtitle: '普通结局 · 名字慢慢淡去',
      desc: '你没能把所有的名字都念完整。玻璃心的裂纹渐渐合拢，果园安静下来，账本上的字迹却一天比一天浅。林栀的身影留在晨雾里，像一封没有寄到的信；你带着账本离开，知道有些故事只能记住一半。',
      hint: '掌握部分真相与线索，却不足以让灯长明或让月亮升起时，把玻璃心沉入井中、提灯照根或摊开账本。' },
    { id: 'last_orchard', title: '最后的果园', rank: 'bad', subtitle: '坏结局 · 雨停之前转身离开',
      desc: '你没有再触碰玻璃心，也没有回应门外的灯笼。晨雾漫过果园，玻璃树一棵棵退回黑暗里。等你走到山口回头时，只看见一片平平无奇的旧温室，仿佛这七年的雨从来没有下过。',
      hint: '在雨停前离开果园，或在缺少关键证物时做出错误选择。' }
  ],
  dailyMods: [
    { id: 'drizzle', label: '细雨开局：记忆碎片 +1', desc: '雨夜多留下一枚记忆碎片', effects: { shard: 1 } },
    { id: 'warm-lamp', label: '旧灯未熄：旧提灯开局点亮', desc: '开局即持有旧提灯', effects: { lamp: true } },
    { id: 'reunion', label: '旧友重逢：与林栀羁绊 +1', desc: '开局羁绊 +1', effects: { bond: 1 } },
    { id: 'brass-key', label: '暗格留匙：开局持有铜钥匙', desc: '开局即携带铜钥匙', effects: { key: true } },
    { id: 'clear-eyes', label: '雨夜清醒：开局识破真相', desc: '开局即标记真相已识破', effects: { truth: true } },
    { id: 'empty-hands', label: '空手进园：记忆碎片 -1', desc: '开局少一枚记忆碎片', effects: { shard: -1 } },
    { id: 'quiet-rain', label: '静雨无波：无额外修正', desc: '平静的雨夜，保持默认开局', effects: {} }
  ],
  authorNotes: {
    title: '玻璃果园 · 作者手记',
    intro: '一部关于「被删去记忆」的十章悬疑：378 个节点、205 个分支节点、14 个结局，也是一套可复用叙事引擎的样板工程。',
    sections: [
      { title: '创作缘起', body: '想写一座会把人的痛苦记忆封进玻璃果的果园。果实越美，越像标本；守园人越沉默，越像在替谁守着名字。故事从外婆的遗嘱开始，前半程在雨夜温室里拆开记忆，后半程下到地窖、老井与镇上的雨里，把名字一个个还回去。' },
      { title: '分支设计思路', body: '每个决策拍由「主选择 + 两条后果选择 + 两条支线独白」组成，保证任何选择都立刻产生不同的文本与变量。记忆碎片、铜钥匙、真相与旧提灯四个隐藏变量串起十章线索；羁绊作为可见好感度影响最终去向。' },
      { title: '结局与阅读节奏', body: '十章里安排了十四种结局：真结局要求把碎片、钥匙、真相与羁绊同时集齐；隐藏结局「月下果园」来自老井与旧提灯；后半程的地窖、镇上、账本与夜半温室让真相一层层显形。所有结局都能通过正常选择到达，每章保留喘息的小场景。' },
      { title: '实现备注', body: '剧情节点与引擎完全分离，节点图可在「分支图谱」里查看已解锁路线；每日挑战只使用 UTC 日期种子，不依赖任何随机数，保证同一个日期全世界看到同一种开局变体。' }
    ]
  },
  start: 'c1_intro',
  nodes: {
    // ───────────────────────── 第一章 · 遗嘱与雨夜 ─────────────────────────
    c1_intro: {
      ch: 1, scene: 'town_rain', bgm: 'mystery', sp: '', p: '',
      t: '七年后，你再次站在雾岭镇的路口。雨丝斜斜地落在旧行李箱上，手机里最后一条消息是外婆的律师发来的：「玻璃果园由你继承，请务必亲自来看一眼。」',
      next: 'c1_b1'
    },
    c1_b1: {
      ch: 1, scene: 'town_rain', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '手袋里装着外婆的遗嘱，信封已经被雨气浸得发软。镇口的路分成两条：左边是老宅，右边是通往果园的碎石坡。你先做什么？',
      choices: [
        { t: '先回老宅，把遗嘱完整读完', next: 'c1_b1_a', eff: { shard: 1 } },
        { t: '直接冒雨去果园看看', next: 'c1_b1_b', eff: { bond: 1 } }
      ]
    },
    c1_b1_a: {
      ch: 1, scene: 'toolshed', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '老宅的灯还能亮。遗嘱写得很短，只把果园、温室和一把「尚未找到的铜钥匙」留给了你。纸张背面似乎还有一行褪色的小字。',
      choices: [
        { t: '把遗嘱折好收进外套，先去果园', next: 'c1_b2', eff: { bond: 1 } },
        { t: '翻到背面，辨认那行褪色的小字', next: 'c1_b1_as', eff: { shard: 1 } }
      ]
    },
    c1_b1_as: {
      ch: 1, scene: 'toolshed', bgm: 'mystery', sp: '', p: '',
      t: '背面写着：「果子熟了，就要有人记得摘。夏夏，别让第三千颗果子留在树上。」墨迹很浅，像是写过之后又被人擦过一遍。',
      next: 'c1_b2'
    },
    c1_b1_b: {
      ch: 1, scene: 'orchard_rain', bgm: 'tense', sp: '沈夏', p: 'xia', face: 'calm',
      t: '碎石坡上的雨水汇成细流。果园的铁门半掩着，里面透出一种不属于雨夜的暖光，像是有人在树丛深处点着灯。',
      choices: [
        { t: '沿着湿滑的石阶继续往里走', next: 'c1_b2', eff: { shard: 1 } },
        { t: '先在门口观察那盏摇曳的灯', next: 'c1_b1_bs', eff: { bond: 1 } }
      ]
    },
    c1_b1_bs: {
      ch: 1, scene: 'orchard_gate', bgm: 'calm', sp: '', p: '',
      t: '灯光停在一棵玻璃树旁边，树下的影子一动不动。你忽然想起小时候，外婆也总在雨夜提着灯检查果园，脚步和那个影子很像。',
      next: 'c1_b2'
    },
    c1_b2: {
      ch: 1, scene: 'orchard_gate', bgm: 'calm', sp: '园丁', p: 'gardener', face: 'stern',
      t: '铁门内侧站着一个披旧斗篷的男人，手里握着一把长剪。他看见你，既没有惊讶，也没有让路，只低声说：「你回来了。」',
      choices: [
        { t: '上前问他是不是守园人', next: 'c1_b2_a', eff: { bond: 1 } },
        { t: '绕到侧门，先不惊动他', next: 'c1_b2_b', eff: { shard: 1 } }
      ]
    },
    c1_b2_a: {
      ch: 1, scene: 'orchard_gate', bgm: 'calm', sp: '园丁', p: 'gardener', face: 'stern',
      t: '「守园人？」他重复了一遍，像是觉得这个称呼很陌生，「算是吧。你外婆走后，总得有人给这些树修枝。」他的目光落在你的手袋上。',
      choices: [
        { t: '递上外婆留下的信封', next: 'c1_b3', eff: { bond: 1 } },
        { t: '追问七年前雨夜到底发生了什么', next: 'c1_b2_as', eff: { shard: 1 } }
      ]
    },
    c1_b2_as: {
      ch: 1, scene: 'orchard_gate', bgm: 'tense', sp: '园丁', p: 'gardener', face: 'sad',
      t: '他沉默了一会儿：「那晚雨很大，有个女孩跑进了温室。后来大家都说她离开了雾岭。」他顿了顿，「大家都这么说。」',
      next: 'c1_b3'
    },
    c1_b2_b: {
      ch: 1, scene: 'orchard_rain', bgm: 'tense', sp: '', p: '',
      t: '你绕开大门，从生锈的侧门挤进果园。玻璃树在雨里泛着微光，枝头坠着一颗颗拳头大的果子，每一颗都像封着一小团灯火。',
      choices: [
        { t: '贴着玻璃墙往温室方向看', next: 'c1_b3', eff: { shard: 1 } },
        { t: '捡起门边半埋在泥里的铜铃', next: 'c1_b2_bs', eff: { bond: 1 } }
      ]
    },
    c1_b2_bs: {
      ch: 1, scene: 'orchard_rain', bgm: 'mystery', sp: '', p: '',
      t: '铜铃已经锈得发不出声，铃舌上却缠着一根细红绳。那是林栀以前编手链剩下的绳结样式，你一眼就认了出来。',
      next: 'c1_b3'
    },
    c1_b3: {
      ch: 1, scene: 'orchard_rain', bgm: 'mystery', sp: '', p: '',
      t: '最近的一棵玻璃树被雨打得发亮，低处垂着一颗格外明亮的果子。果皮里似乎有细小的光点在流动，像一段还没播完的旧胶片。',
      choices: [
        { t: '伸手摘下那颗发光的玻璃果', next: 'c1_b3_a', eff: { shard: 1 } },
        { t: '只把它的位置记在笔记本上', next: 'c1_b3_b', eff: { bond: 1 } }
      ]
    },
    c1_b3_a: {
      ch: 1, scene: 'orchard_rain', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'shock',
      t: '玻璃果入手微凉，雨声忽然退远了一瞬。你听见一个很轻的女声说：「……别让外婆把第三千颗果子封上。」声音像极了林栀。',
      choices: [
        { t: '把玻璃果举到灯下细看', next: 'c1_b4', eff: { shard: 1 } },
        { t: '贴近它，听里面还有没有别的声音', next: 'c1_b3_as', eff: { bond: 1 } }
      ]
    },
    c1_b3_as: {
      ch: 1, scene: 'orchard_rain', bgm: 'sad', sp: '', p: '',
      t: '你把耳朵贴上去，只听见细密的雨声，以及远远的一声呼唤：「夏夏。」那是林栀才会用的叫法，尾音总是拖得很轻。',
      next: 'c1_b4'
    },
    c1_b3_b: {
      ch: 1, scene: 'orchard_rain', bgm: 'mystery', sp: '', p: '',
      t: '你退后一步，把果子的位置和树干上的编号记在本子上。编号是手刻的：七十七。刻痕边缘还很新，不像七年前留下的。',
      choices: [
        { t: '拍下果子与树干上的刻痕', next: 'c1_b4', eff: { shard: 1 } },
        { t: '沿着树根寻找有没有掉落的东西', next: 'c1_b3_bs', eff: { bond: 1 } }
      ]
    },
    c1_b3_bs: {
      ch: 1, scene: 'orchard_rain', bgm: 'sad', sp: '', p: '',
      t: '树根旁的泥里露出半枚发夹，蝴蝶形状，珐琅掉了一小块。林栀十七岁生日时你送过她一模一样的发夹。',
      next: 'c1_b4'
    },
    c1_b4: {
      ch: 1, scene: 'toolshed', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '雨势忽然变大，你躲进果园边上的工具间。屋里堆着旧花盆和空玻璃罐，靠墙的工作台上还留着外婆没来得及收起来的旧抽屉。',
      choices: [
        { t: '打开外婆留下的旧抽屉', next: 'c1_b4_a', eff: { shard: 1 } },
        { t: '先检查被风吹动的窗栓', next: 'c1_b4_b', eff: { bond: 1 } }
      ]
    },
    c1_b4_a: {
      ch: 1, scene: 'toolshed', bgm: 'calm', sp: '', p: '',
      t: '抽屉里叠着发黄的果园图纸，最上面一张画着温室内部的结构，角落里用红笔标了一个小小的「标本室」。',
      choices: [
        { t: '把旧图纸折好收进口袋', next: 'c2_intro', eff: { bond: 1 } },
        { t: '用指尖擦去抽屉底的积灰', next: 'c1_b4_as', eff: { shard: 1 } }
      ]
    },
    c1_b4_as: {
      ch: 1, scene: 'toolshed', bgm: 'mystery', sp: '', p: '',
      t: '灰尘下面压着一枚生锈的小铜牌，上面刻着「LX-07」。你不确定这是果树的编号，还是某个人的名字缩写。',
      next: 'c2_intro'
    },
    c1_b4_b: {
      ch: 1, scene: 'toolshed', bgm: 'calm', sp: '', p: '',
      t: '窗栓已经松了，风夹着雨点扑进来。窗台边缘似乎卡着什么东西，在暗处反着一点微光。',
      choices: [
        { t: '把窗栓重新扣紧', next: 'c2_intro', eff: { bond: 1 } },
        { t: '在窗台缝里摸索那点微光', next: 'c1_b4_bs', eff: { shard: 1 } }
      ]
    },
    c1_b4_bs: {
      ch: 1, scene: 'toolshed', bgm: 'mystery', sp: '', p: '',
      t: '你从缝里抽出一小片碎玻璃，边缘圆润，像是从某颗玻璃果上脱落下来的。对着灯看，里面封着一句模糊的话：「她都记得。」',
      next: 'c2_intro'
    },

    // ───────────────────────── 第二章 · 温室里的第三人 ─────────────────────────
    c2_intro: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      t: '雨停了一会儿，温室里却仍在下雨。细密的水线沿着玻璃穹顶滑落，落在一排排悬挂的玻璃果上，发出极轻的碰撞声。',
      next: 'c2_b1'
    },
    c2_b1: {
      ch: 2, scene: 'greenhouse', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '温室最里侧的玻璃树上，结着一颗写着「林栀」二字的果子。果子里的光影一晃，映出一个穿校服的女孩子伏在桌前写字的背影。',
      choices: [
        { t: '轻轻触碰写着林栀的玻璃果', next: 'c2_b1_a', eff: { bond: 1 } },
        { t: '记下果子的编号，不碰它', next: 'c2_b1_b', eff: { shard: 1 } }
      ]
    },
    c2_b1_a: {
      ch: 2, scene: 'greenhouse', bgm: 'sad', sp: '林栀', p: 'lin', face: 'calm',
      t: '指尖刚碰到果皮，里面就传来闷闷的雨声，以及一句被截断的话：「……如果我忘了，你就替我记着。」你的眼眶忽然发热。',
      choices: [
        { t: '安静听果子里的雨声', next: 'c2_b2', eff: { shard: 1 } },
        { t: '把它护在掌心，带回屋檐下', next: 'c2_b1_as', eff: { bond: 1 } }
      ]
    },
    c2_b1_as: {
      ch: 2, scene: 'greenhouse', bgm: 'calm', sp: '', p: '',
      t: '玻璃果在你掌心里微微发暖。走到檐下时，果皮上凝出一层薄雾，雾里隐约浮出一行小字：「温室后墙，第三排架子。」',
      next: 'c2_b2'
    },
    c2_b1_b: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      t: '你翻出笔记本，把果子旁的标签抄下来。标签背面有一行几乎被磨掉的铅笔字：「LX-07 不要打开。」',
      choices: [
        { t: '沿着编号寻找相邻的果子', next: 'c2_b2', eff: { shard: 1 } },
        { t: '在树皮上刻下一个小小的记号', next: 'c2_b1_bs', eff: { bond: 1 } }
      ]
    },
    c2_b1_bs: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      t: '刀尖刚划开树皮，树里竟渗出一滴温热的液体，像眼泪。你收起小刀，心里第一次生出一种念头：这座果园也许真的还活着。',
      next: 'c2_b2'
    },
    c2_b2: {
      ch: 2, scene: 'greenhouse', bgm: 'tense', sp: '', p: '',
      t: '温室深处传来「笃、笃」的敲击声，像有人在用指节敲玻璃。墙边挂着一盏积灰的旧提灯，灯油还剩小半壶。',
      choices: [
        { t: '点亮墙上的旧提灯', next: 'c2_b2_a', eff: { lamp: true } },
        { t: '摸黑循着声音走去', next: 'c2_b2_b', eff: { shard: 1 } }
      ]
    },
    c2_b2_a: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '提灯亮起，暖黄的光扫过玻璃墙。墙上密密麻麻刻着许多日期，最早的一行是十九年前，最新的一行停在七年前的那个雨夜。',
      choices: [
        { t: '提着灯照向温室深处', next: 'c2_b3', eff: { bond: 1 } },
        { t: '借灯光检查墙角的木箱', next: 'c2_b2_as', eff: { shard: 1 } }
      ]
    },
    c2_b2_as: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      t: '木箱里码着空玻璃罐和一叠旧标签，最上面一张写着「第三千颗 · 待封」。标签的日期是七年前，墨水却还没完全干透。',
      next: 'c2_b3'
    },
    c2_b2_b: {
      ch: 2, scene: 'greenhouse', bgm: 'tense', sp: '沈夏', p: 'xia', face: 'calm',
      t: '黑暗里，玻璃果的光成了唯一的坐标。你贴着墙根往前走，敲击声忽远忽近，像在故意引你绕开某扇门。',
      choices: [
        { t: '贴着墙根慢慢靠近声音', next: 'c2_b3', eff: { shard: 1 } },
        { t: '先停下，听清敲击的节奏', next: 'c2_b2_bs', eff: { bond: 1 } }
      ]
    },
    c2_b2_bs: {
      ch: 2, scene: 'greenhouse', bgm: 'sad', sp: '', p: '',
      t: '敲击是三短一长，三短一长。你想起小时候和林栀约好的暗号：三短一长，意思是「我在这里」。',
      next: 'c2_b3'
    },
    c2_b3: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      t: '敲击声停在一扇窄门前。门上没有把手，只有一块黄铜锁孔，门框上刻着「LX-7」，和你在工具间看到的铜牌一模一样。',
      choices: [
        { t: '在工具柜里翻找能开门的东西', next: 'c2_b3_a', eff: { key: true } },
        { t: '尝试从门缝往里看', next: 'c2_b3_b', eff: { shard: 1 } }
      ]
    },
    c2_b3_a: {
      ch: 2, scene: 'greenhouse', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'smile',
      t: '工具柜最底层压着一把裹着油纸的铜钥匙，齿纹正好对得上锁孔。钥匙柄上刻着一个小小的「夏」字，像是专门留给你。',
      choices: [
        { t: '把铜钥匙挂到腰间', next: 'c2_b4', eff: { bond: 1 } },
        { t: '顺手抄起一把黄铜小锤', next: 'c2_b3_as', eff: { shard: 1 } }
      ]
    },
    c2_b3_as: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      t: '小锤比看上去沉，锤柄上缠着旧布。布条松开一角，露出里面用针尖刻的字：「别砸门，里面的人会疼。」',
      next: 'c2_b4'
    },
    c2_b3_b: {
      ch: 2, scene: 'greenhouse', bgm: 'tense', sp: '', p: '',
      t: '门缝里没有光，只有一丝凉气。你把脸凑近，隐约看见里面整整齐齐摆着许多玻璃柜，每一格里都锁着一团缓慢旋转的光。',
      choices: [
        { t: '用手机灯照亮门缝', next: 'c2_b4', eff: { shard: 1 } },
        { t: '蹲下检查门槛上的刻痕', next: 'c2_b3_bs', eff: { bond: 1 } }
      ]
    },
    c2_b3_bs: {
      ch: 2, scene: 'greenhouse', bgm: 'sad', sp: '', p: '',
      t: '门槛上有一道一道浅浅的划痕，像是有人常年坐在门后，用指甲数着日子。最上面一道旁边写着：「第两千五百五十五天。」',
      next: 'c2_b4'
    },
    c2_b4: {
      ch: 2, scene: 'greenhouse', bgm: 'calm', sp: '园丁', p: 'gardener', face: 'calm',
      t: '园丁不知何时出现在身后，手里端着一杯热茶。热气在冷空气里散开，他的脸被遮得有些模糊：「雨夜别在温室待太久。」',
      choices: [
        { t: '接过热茶，向他道谢', next: 'c2_b4_a', eff: { bond: 1 } },
        { t: '把茶放在窗台，保持距离', next: 'c2_b4_b', eff: { shard: 1 } }
      ]
    },
    c2_b4_a: {
      ch: 2, scene: 'greenhouse', bgm: 'calm', sp: '园丁', p: 'gardener', face: 'calm',
      t: '茶是薄荷味的，和外婆以前泡的一样。你握着杯子暖手，他却一直看着你身后的玻璃树，像在等你说出什么。',
      choices: [
        { t: '问他为什么一直守着温室', next: 'c2_end', eff: { bond: 1 } },
        { t: '把林栀的玻璃果拿给他看', next: 'c2_b4_as', eff: { shard: 1 } }
      ]
    },
    c2_b4_as: {
      ch: 2, scene: 'greenhouse', bgm: 'sad', sp: '园丁', p: 'gardener', face: 'sad',
      t: '他看见果子上「林栀」两个字，端着茶壶的手停在半空。过了很久，他才轻声说：「她还留着这个。」',
      next: 'c2_end'
    },
    c2_b4_b: {
      ch: 2, scene: 'greenhouse', bgm: 'tense', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你没有碰那杯茶。他也没有勉强，只是把杯子放在窗台上，退后两步，站进玻璃果投下的光影里。',
      choices: [
        { t: '盯着他的手看', next: 'c2_end', eff: { shard: 1 } },
        { t: '把茶杯挪开，观察水中的倒影', next: 'c2_b4_bs', eff: { bond: 1 } }
      ]
    },
    c2_b4_bs: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      t: '茶水的倒影里，园丁的轮廓有些不对。他的身后叠着一道更瘦、更年轻的影子，像有人站在他背后，又像那才是真正的他。',
      next: 'c2_end'
    },
    c2_end: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      t: '你离开温室时，雨已经小了。后墙那盏旧灯是否还亮着，将决定你路过走廊时能看见什么。',
      next: 'c2_lamp_route'
    },
    c2_lamp_route: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      branch: [
        { if: { lamp: true }, next: 'c3_lamp_on' }
      ],
      else: 'c3_lamp_off'
    },
    c3_lamp_on: {
      ch: 2, scene: 'greenhouse', bgm: 'mystery', sp: '', p: '',
      t: '提灯的光扫过后墙，你看见砖缝里嵌着一排小玻璃珠，每颗珠子上都刻着一个日期。最后三颗被人仔细擦过，只剩下「LX-7」三个字。',
      next: 'c3_intro'
    },
    c3_lamp_off: {
      ch: 2, scene: 'greenhouse', bgm: 'tense', sp: '', p: '',
      t: '走廊一片漆黑，你只能扶着墙慢慢走。指尖擦过砖缝时，似乎摸到了一排凸起的小圆点，却没来得及看清上面刻着什么。',
      next: 'c3_intro'
    },

    // ───────────────────────── 第三章 · 被删去的名字 ─────────────────────────
    c3_intro: {
      ch: 3, scene: 'archive', bgm: 'mystery', sp: '', p: '',
      t: '第二天一早，你带着外婆留下的钥匙牌去了镇档案馆。雨还在下，旧吊扇在头顶慢吞吞地转，值班室的登记簿上写满了看不清的名字。',
      next: 'c3_b1'
    },
    c3_b1: {
      ch: 3, scene: 'archive', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '镇档案馆的旧书架落满灰，管理员给你指了两排柜子：一排是七年前的镇志与雨夜记录，另一排是果园的产权与继承档案。',
      choices: [
        { t: '翻查七年前雨夜的镇志', next: 'c3_b1_a', eff: { shard: 1 } },
        { t: '查果园的产权与继承记录', next: 'c3_b1_b', eff: { bond: 1 } }
      ]
    },
    c3_b1_a: {
      ch: 3, scene: 'archive', bgm: 'mystery', sp: '', p: '',
      t: '七年前那几页镇志被人整整齐齐裁掉了，只剩下装订线旁的毛边。你翻到夹层，发现里面夹着一张薄薄的复写纸。',
      choices: [
        { t: '把缺失的那一页记下来', next: 'c3_b2', eff: { shard: 1 } },
        { t: '向管理员打听当年的守园人', next: 'c3_b1_as', eff: { bond: 1 } }
      ]
    },
    c3_b1_as: {
      ch: 3, scene: 'archive', bgm: 'sad', sp: '', p: '',
      t: '管理员想了想：「守园人？老沈家一直自己看园子。倒是七年前之后，有个外乡人来过，戴着帽子，话很少，后来就再没走。」',
      next: 'c3_b2'
    },
    c3_b1_b: {
      ch: 3, scene: 'archive', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '产权档案显示，果园在七年前曾办理过一次「记忆托管」登记，委托人一栏写着外婆的名字，受托人一栏却是空白。',
      choices: [
        { t: '逐页核对遗嘱上的签名', next: 'c3_b2', eff: { shard: 1 } },
        { t: '在附件里寻找林栀的名字', next: 'c3_b1_bs', eff: { bond: 1 } }
      ]
    },
    c3_b1_bs: {
      ch: 3, scene: 'archive', bgm: 'sad', sp: '', p: '',
      t: '附件袋最底下有一张泛黄的志愿者登记表，姓名栏里的「林栀」被人用铅笔圈了三圈，旁边批注：「本人自愿。」',
      next: 'c3_b2'
    },
    c3_b2: {
      ch: 3, scene: 'archive', bgm: 'sad', sp: '', p: '',
      t: '你在借阅登记里翻到林栀的旧借书卡，卡后夹着一张折成方块的纸条：「别让外婆把第三千颗果子封上。如果我不见了，去问园丁。」',
      choices: [
        { t: '顺着字条去找第三千颗果子的记录', next: 'c3_b2_a', eff: { shard: 1 } },
        { t: '把字条收好，先回去问园丁', next: 'c3_b2_b', eff: { bond: 1 } }
      ]
    },
    c3_b2_a: {
      ch: 3, scene: 'archive', bgm: 'mystery', sp: '', p: '',
      t: '档案目录里没有第三千颗果子的编号，只有一本被翻烂的《雾岭果园记事》，扉页上写着：「果子记人，不记仇。」',
      choices: [
        { t: '把索书号抄在手心', next: 'c3_b3', eff: { shard: 1 } },
        { t: '请管理员调出旧借阅登记', next: 'c3_b2_as', eff: { bond: 1 } }
      ]
    },
    c3_b2_as: {
      ch: 3, scene: 'archive', bgm: 'sad', sp: '', p: '',
      t: '旧借阅登记上，林栀在失踪前一周借走了七本关于植物嫁接和记忆的书，最后一本的归还日期是空白的。',
      next: 'c3_b3'
    },
    c3_b2_b: {
      ch: 3, scene: 'archive', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你把字条夹进外婆的遗嘱，纸角露在外面。窗外雨声渐密，像有人在远处翻动一叠很厚的旧纸。',
      choices: [
        { t: '把字条仔细收进内袋', next: 'c3_b3', eff: { bond: 1 } },
        { t: '翻看字条背面是否还有别的字', next: 'c3_b2_bs', eff: { shard: 1 } }
      ]
    },
    c3_b2_bs: {
      ch: 3, scene: 'archive', bgm: 'mystery', sp: '', p: '',
      t: '字条背面用极淡的铅笔写着：「钥匙在门框，灯在墙，别相信他说自己忘了。」字迹被雨水晕开过，又被重新描了一遍。',
      next: 'c3_b3'
    },
    c3_b3: {
      ch: 3, scene: 'town_night', bgm: 'tense', sp: '', p: '',
      t: '傍晚的旧街上，你拦住几位从小看着你长大的邻居，问起林栀。他们的表情都很平静，有人甚至反问你：「林栀是谁家的孩子？」',
      choices: [
        { t: '敲开老邻居的门问个明白', next: 'c3_b3_a', eff: { shard: 1 } },
        { t: '在街角等园丁出现', next: 'c3_b3_b', eff: { bond: 1 } }
      ]
    },
    c3_b3_a: {
      ch: 3, scene: 'town_night', bgm: 'sad', sp: '', p: '',
      t: '老邻居给你倒了杯热水，絮絮叨叨讲起七年前的雨夜：那天晚上果园的灯全亮了，第二天镇上的人都说，自己好像忘了一件很重要的事。',
      choices: [
        { t: '听老人把七年前的事讲完', next: 'c3_b4', eff: { shard: 1 } },
        { t: '问他们记不记得林栀的模样', next: 'c3_b3_as', eff: { bond: 1 } }
      ]
    },
    c3_b3_as: {
      ch: 3, scene: 'town_night', bgm: 'sad', sp: '', p: '',
      t: '老人眯起眼睛想了很久：「好像是个扎长头发的姑娘，笑起来有梨涡。可照片……我们家相册里怎么一张都没有？」',
      next: 'c3_b4'
    },
    c3_b3_b: {
      ch: 3, scene: 'town_night', bgm: 'tense', sp: '', p: '',
      t: '你躲在旧戏台后的屋檐下。雨幕里，园丁提着一盏没有点亮的灯从街尾走来，脚步很轻，像怕惊动谁。',
      choices: [
        { t: '远远跟着他回果园', next: 'c3_b4', eff: { bond: 1 } },
        { t: '拦住他，问他帽檐下究竟是谁', next: 'c3_b3_bs', eff: { shard: 1 } }
      ]
    },
    c3_b3_bs: {
      ch: 3, scene: 'town_night', bgm: 'tense', sp: '园丁', p: 'gardener', face: 'stern',
      t: '他停下脚步，帽檐压得很低：「你外婆让我守到有人来接手。至于是谁，重要吗？」雨水顺着他的袖口滴在地上，没有一点声音。',
      next: 'c3_b4'
    },
    c3_b4: {
      ch: 3, scene: 'orchard_rain', bgm: 'mystery', sp: '', p: '',
      t: '夜里你回到果园。温室方向亮着一片柔和的光，所有玻璃果都在同时轻轻震动，像在回应某种遥远的敲击。',
      choices: [
        { t: '去检查标本室门框上的暗格', next: 'c3_b4_a', eff: { key: true } },
        { t: '守在玻璃树下记录果子的共鸣', next: 'c3_b4_b', eff: { shard: 1 } }
      ]
    },
    c3_b4_a: {
      ch: 3, scene: 'orchard_rain', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'smile',
      t: '门框上方果然有一道细缝，里面卡着一把与之前一模一样的铜钥匙，钥匙柄上刻着「夏」。原来外婆早就把两把钥匙都留好了。',
      choices: [
        { t: '把暗格里的铜钥匙握紧', next: 'c3_b5', eff: { bond: 1 } },
        { t: '用钥匙在门上比了比锁孔', next: 'c3_b4_as', eff: { shard: 1 } }
      ]
    },
    c3_b4_as: {
      ch: 3, scene: 'orchard_rain', bgm: 'mystery', sp: '', p: '',
      t: '钥匙还没插进去，门内就传来一声极轻的叹息，像有人隔着门板认出了钥匙转动的声音。',
      next: 'c3_b5'
    },
    c3_b4_b: {
      ch: 3, scene: 'orchard_rain', bgm: 'sad', sp: '', p: '',
      t: '你站在树下数着发光最亮的果子，一颗、两颗、三颗……数到第七颗时，所有光同时暗了一下，像有人呼吸急促了一拍。',
      choices: [
        { t: '数清一共亮起了多少颗果子', next: 'c3_b5', eff: { shard: 1 } },
        { t: '对着最亮的那颗轻声说话', next: 'c3_b4_bs', eff: { bond: 1 } }
      ]
    },
    c3_b4_bs: {
      ch: 3, scene: 'orchard_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '你低声叫了一句「林栀」。最亮的那颗果子轻轻晃了晃，里面传出几乎听不见的回应：「……你终于回来了。」',
      next: 'c3_b5'
    },
    c3_b5: {
      ch: 3, scene: 'orchard_rain', bgm: 'tense', sp: '园丁', p: 'gardener', face: 'stern',
      t: '园丁站在温室门前，终于抬手摘下了那顶旧帽子。雨水打湿他的额发，帽檐下露出一张你熟悉到心痛的脸——是林栀，又比她记忆里消瘦许多。',
      choices: [
        { t: '喊出「林栀」的名字', next: 'c3_b5_a', eff: { truth: true, bond: 1 } },
        { t: '后退半步，先看清他的脸', next: 'c3_b5_b', eff: { shard: 1 } }
      ]
    },
    c3_b5_a: {
      ch: 3, scene: 'orchard_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '「林栀。」你听见自己的声音在雨里发抖。她愣住了，眼里像有什么东西被这句话点亮，又迅速被雨水压下去。',
      choices: [
        { t: '把林栀的玻璃果递到她面前', next: 'c4_intro', eff: { bond: 1 } },
        { t: '追问她为什么把自己藏在果园里', next: 'c3_b5_as', eff: { shard: 1 } }
      ]
    },
    c3_b5_as: {
      ch: 3, scene: 'orchard_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '她低头看着自己的手：「七年前我求外婆把我关于果园的记忆封起来。可封到第三千颗的时候，出了差错，剩下的部分变成了这个。「园丁」。」',
      next: 'c4_intro'
    },
    c3_b5_b: {
      ch: 3, scene: 'orchard_rain', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'shock',
      t: '你后退了半步，终于看清他眼角那颗小痣。园丁没有躲，只是重新把帽子戴上，像早就习惯被人这样看着。',
      choices: [
        { t: '记下她眼角的痣和说话的神态', next: 'c4_intro', eff: { shard: 1 } },
        { t: '低声问她是不是还记得我', next: 'c3_b5_bs', eff: { bond: 1 } }
      ]
    },
    c3_b5_bs: {
      ch: 3, scene: 'orchard_rain', bgm: 'sad', sp: '园丁', p: 'gardener', face: 'sad',
      t: '「记得。」她的声音很轻，「但我记得的东西不完整。每次一想起来，就像有人把那一页纸从中间撕开。」',
      next: 'c4_intro'
    },

    // ───────────────────────── 第四章 · 标本室 ─────────────────────────
    c4_intro: {
      ch: 4, scene: 'specimen', bgm: 'danger', sp: '', p: '',
      t: '半夜，温室里的灯忽然全部熄灭了一瞬，随即又亮起。标本室的门缝下渗出一线蓝白色的光，像里面有什么东西正在醒来。',
      next: 'c4_b1'
    },
    c4_b1: {
      ch: 4, scene: 'specimen', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'calm',
      t: '标本室的黄铜锁在雨夜里泛着冷光。你想起钥匙柄上的「夏」字，也想起通风窗那扇松动的插销。',
      choices: [
        { t: '用铜钥匙打开标本室的门', next: 'c4_b1_a', eff: { bond: 1 }, req: { key: true } },
        { t: '沿着外墙寻找另一扇通风窗', next: 'c4_b1_b', eff: { shard: 1 } }
      ]
    },
    c4_b1_a: {
      ch: 4, scene: 'specimen', bgm: 'mystery', sp: '', p: '',
      t: '钥匙转动时几乎没有声音。铁门缓缓向内打开，一股混着雨气和旧纸张的味道扑面而来。',
      choices: [
        { t: '推开铁门走进去', next: 'c4_b2', eff: { shard: 1 } },
        { t: '先在门口听一听里面有没有动静', next: 'c4_b1_as', eff: { bond: 1 } }
      ]
    },
    c4_b1_as: {
      ch: 4, scene: 'specimen', bgm: 'mystery', sp: '', p: '',
      t: '门后传来均匀的滴答声，像玻璃果里的光在往下坠。还有很轻的呼吸声，正贴着门板，与你只有一臂之遥。',
      next: 'c4_b2'
    },
    c4_b1_b: {
      ch: 4, scene: 'specimen', bgm: 'tense', sp: '', p: '',
      t: '通风窗的插销锈住了，你用力一推，窗扇吱呀一声弹开。冷风灌进去，里面成排的玻璃柜同时亮起微光。',
      choices: [
        { t: '撬开通风窗的插销', next: 'c4_b2', eff: { shard: 1 } },
        { t: '透过窗格数里面的玻璃柜', next: 'c4_b1_bs', eff: { bond: 1 } }
      ]
    },
    c4_b1_bs: {
      ch: 4, scene: 'specimen', bgm: 'mystery', sp: '', p: '',
      t: '玻璃柜一共有十一排，前十排塞满了贴着名字的玻璃果，最后一排只孤零零放着一颗透明的、像心脏一样缓慢收缩的果子。',
      next: 'c4_b2'
    },
    c4_b2: {
      ch: 4, scene: 'specimen', bgm: 'sad', sp: '', p: '',
      t: '标本室里没有窗，四壁都是嵌进墙里的玻璃柜。靠中央的柜子贴着「林栀」的名字，柜门内侧有一行用玻璃刀刻的小字。',
      choices: [
        { t: '打开标着林栀名字的玻璃柜', next: 'c4_b2_a', eff: { truth: true } },
        { t: '先去查看其他镇民的记忆标签', next: 'c4_b2_b', eff: { shard: 1 } }
      ]
    },
    c4_b2_a: {
      ch: 4, scene: 'specimen', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '柜子里飘出一段画面：十七岁的林栀站在温室里，主动把一颗玻璃果按在胸口，对镜头外的外婆说：「如果会忘，就让我忘得干净一点。」',
      choices: [
        { t: '取出柜中的玻璃心', next: 'c4_b3', eff: { shard: 1 } },
        { t: '先读柜门内侧的刻字', next: 'c4_b2_as', eff: { truth: true } }
      ]
    },
    c4_b2_as: {
      ch: 4, scene: 'specimen', bgm: 'mystery', sp: '', p: '',
      t: '刻字写着：「第三千颗不是记忆，是容器。它把林栀留在了果园里。等她愿意被记起，就带她走。」署名是沈砚秋。',
      next: 'c4_b3'
    },
    c4_b2_b: {
      ch: 4, scene: 'specimen', bgm: 'sad', sp: '', p: '',
      t: '你一张张看过去：卖豆腐的王婶忘掉了丧子之痛，老邮差忘掉了一场没送到的信，每个人的玻璃果里都封着一小段发亮的雨夜。',
      choices: [
        { t: '把标签上的名字一一记下', next: 'c4_b3', eff: { shard: 1 } },
        { t: '发现一个写着外婆名字的空格', next: 'c4_b2_bs', eff: { bond: 1 } }
      ]
    },
    c4_b2_bs: {
      ch: 4, scene: 'specimen', bgm: 'sad', sp: '', p: '',
      t: '外婆的格子里没有玻璃果，只有一张字条：「我把自己的那部分也放进了第三千颗。若她醒了，别怪她。」',
      next: 'c4_b3'
    },
    c4_b3: {
      ch: 4, scene: 'specimen', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '标本室深处的玻璃果开始一颗接一颗亮起，光流汇聚到房间中央。林栀的残影站在光里，抬手似乎想碰你的脸，又停在半空。',
      choices: [
        { t: '握住她的手，问她疼不疼', next: 'c4_b3_a', eff: { bond: 1, truth: true } },
        { t: '退到门边，观察记忆回流的方向', next: 'c4_b3_b', eff: { shard: 1 } }
      ]
    },
    c4_b3_a: {
      ch: 4, scene: 'specimen', bgm: 'sad', sp: '林栀', p: 'lin', face: 'smile',
      t: '她的手很凉，却实实在在握住了你。「不疼，」她说，「只是每次下雨，都会忘记自己为什么站在这里。」',
      choices: [
        { t: '听她把七年前的事说完', next: 'c4_b4', eff: { bond: 1 } },
        { t: '把玻璃心贴在她胸口', next: 'c4_b3_as', eff: { shard: 1 } }
      ]
    },
    c4_b3_as: {
      ch: 4, scene: 'specimen', bgm: 'sad', sp: '', p: '',
      t: '玻璃心贴上她胸口的瞬间，你听见许多重叠的雨声：十七岁的林栀、外婆、还有七年前站在果园门外的你自己。',
      next: 'c4_b4'
    },
    c4_b3_b: {
      ch: 4, scene: 'specimen', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你退到门边，看见光流从每一颗玻璃果里抽出来，沿着地板的刻线汇向中央。那不是破坏，更像一场缓慢的归还。',
      choices: [
        { t: '顺着光流找到源头', next: 'c4_b4', eff: { shard: 1 } },
        { t: '在门边发现外婆留下的录音机', next: 'c4_b3_bs', eff: { bond: 1 } }
      ]
    },
    c4_b3_bs: {
      ch: 4, scene: 'specimen', bgm: 'sad', sp: '', p: '',
      t: '录音机里是外婆沙哑的声音：「夏夏，果园不是用来困住人的。等她自己愿意被记起，玻璃心就会碎——那时候，你要决定把它放在哪里。」',
      next: 'c4_b4'
    },
    c4_b4: {
      ch: 4, scene: 'dawn_rain', bgm: 'danger', sp: '', p: '',
      t: '暴雨在凌晨砸了下来。标本室的玻璃顶被雨点敲得发白，中央的玻璃心出现第一道裂纹，光从裂缝里一点点漏出来。',
      choices: [
        { t: '用外套裹住玻璃心，挡住雨水', next: 'c4_b4_a', eff: { bond: 1 } },
        { t: '冲去关掉温室的总电闸', next: 'c4_b4_b', eff: { shard: 1 } }
      ]
    },
    c4_b4_a: {
      ch: 4, scene: 'dawn_rain', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你把外套罩在玻璃心上，雨水顺着衣角流到地上。怀里的光不再那么刺眼，却一下一下跳得更急了。',
      choices: [
        { t: '把玻璃心抱回温室中央', next: 'n5_intro', eff: { bond: 1 } },
        { t: '检查裂纹里封着的记忆碎片', next: 'c4_b4_as', eff: { shard: 1 } }
      ]
    },
    c4_b4_as: {
      ch: 4, scene: 'dawn_rain', bgm: 'mystery', sp: '', p: '',
      t: '裂纹里闪过许多画面：外婆在雨里搬动玻璃罐，林栀在温室门口回头，还有一个你从未见过的清晨，果园里一棵树也没有。',
      next: 'n5_intro'
    },
    c4_b4_b: {
      ch: 4, scene: 'dawn_rain', bgm: 'danger', sp: '', p: '',
      t: '你冲到墙边拉下总闸，温室的灯一盏盏灭下去，只剩玻璃心还在发光。黑暗里，雨声反而更清楚了。',
      choices: [
        { t: '在黑暗里摸到备用灯绳', next: 'n5_intro', eff: { bond: 1 } },
        { t: '借着闪电看清温室的布局', next: 'c4_b4_bs', eff: { shard: 1 } }
      ]
    },
    c4_b4_bs: {
      ch: 4, scene: 'dawn_rain', bgm: 'mystery', sp: '', p: '',
      t: '闪电亮起的一瞬，你看见温室地面上有一圈圈旧刻线，全部指向中央石台。那里原本就预留了放下玻璃心的位置。',
      next: 'n5_intro'
    },

    n5_intro: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '', p: '',
      t: '玻璃心裂开第一道缝后，温室的灯忽然全灭了。黑暗里，你听见树根下有水滴落的声音，像有什么东西在更深的地方等你。雨水顺着墙角冲开一层旧苔，露出通往下方的石阶。',
      next: 'n5_b1'
    },
    n5_b1: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '雨水顺着温室后墙的裂缝往下淌，冲开一层旧苔，露出一道嵌在墙根的石阶和一只生锈的铁环。石阶往下延伸，风里带着井水的凉意。',
      choices: [
        { t: '抓住铁环，把地窖石门拉起来', next: 'n5_b1_a', eff: {"shard": 1} },
        { t: '先蹲下查看石阶上的刻痕', next: 'n5_b1_b', eff: {"bond": 1} }
      ]
    },
    n5_b1_a: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '铁环发出沉闷的响声，石门缓缓抬起。一股混着青苔和旧纸的气味涌上来，地窖里居然亮着几盏早已接好的小灯。',
      choices: [
        { t: '沿着石阶慢慢走下去', next: 'n5_b2', eff: {"shard": 1} },
        { t: '先朝里面喊一声有没有人', next: 'n5_b1_as', eff: {"bond": 1} }
      ]
    },
    n5_b1_as: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '', p: '',
      t: '回应你的只有水滴声。你打开手电，光束扫过地窖深处，照出一排排贴着标签的玻璃罐，像一间被时间遗忘的储藏室。',
      next: 'n5_b2'
    },
    n5_b1_b: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '石阶上刻着密密麻麻的日期，最早的一道已经磨得只剩浅痕。最后一道刻痕旁写着「第三千」，后面跟着一个被划掉的名字。',
      choices: [
        { t: '把被划掉的名字辨认出来', next: 'n5_b2', eff: {"shard": 1} },
        { t: '先记住刻痕排列的规律', next: 'n5_b1_bs' }
      ]
    },
    n5_b1_bs: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '', p: '',
      t: '你发现这些日期并非随意排列：每逢雨夜，就有一道新的刻痕。最后几道刻痕之间只隔了一天，像是有人在赶时间。',
      next: 'n5_b2'
    },
    n5_b2: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '地窖比想象中宽敞。墙边木架上摆着几十只玻璃罐，每只罐口都用蜡封着，罐底压着一张写着名字的纸条。正中央的工作台还摊着一本没合上的册子。',
      choices: [
        { t: '查看玻璃罐上的标签', next: 'n5_b2_a', eff: {"shard": 1} },
        { t: '读工作台旁墙上的粉笔字', next: 'n5_b2_b', eff: {"truth": true} }
      ]
    },
    n5_b2_a: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '最近的玻璃罐里封着一小团暖黄色的光，标签上写着「王婶 · 谷雨 · 丧子之痛」。你想起镇上那位总在门口晒太阳的女人。',
      choices: [
        { t: '继续往里翻看更多罐子', next: 'n5_b3', eff: {"shard": 1} },
        { t: '轻轻碰了碰罐壁', next: 'n5_b2_as', eff: {"bond": 1} }
      ]
    },
    n5_b2_as: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '', p: '',
      t: '罐壁传来极轻的震动，像有人在里面翻了个身。你收回手，玻璃罐里的光慢慢安静下来，像一只被安抚的萤火虫。',
      next: 'n5_b3'
    },
    n5_b2_b: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '墙上用粉笔写着：「记忆不是垃圾。是暂时放不下的东西。等他们准备好了，再还回去。」字迹是外婆的，末尾画了一颗小果子。',
      choices: [
        { t: '把这句话记在心里', next: 'n5_b3', eff: {"truth": true} },
        { t: '擦掉一角粉笔灰，看清下面的旧字', next: 'n5_b2_bs', eff: {"shard": 1} }
      ]
    },
    n5_b2_bs: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '', p: '',
      t: '粉笔灰下面还有一行更早的字：「砚秋，你又要替谁记？」字迹不是外婆的，笔锋很硬，像是一个男人留下的。',
      next: 'n5_b3'
    },
    n5_b3: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'shock',
      t: '地窖最深处是一口老井。井口只有半人高，井水却清得像另一片天空，里面浮着几颗看不清位置的星星，与外面的雨夜完全不同。',
      choices: [
        { t: '探头看向井水里的倒影', next: 'n5_b3_a', eff: {"lamp": true} },
        { t: '沿着井壁摸索暗格', next: 'n5_b3_b', eff: {"key": true} }
      ]
    },
    n5_b3_a: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'shock',
      t: '井水里映出的不是你的脸，而是七年前站在温室门口的林栀。她穿着校服，怀里抱着一颗发光的玻璃果，嘴唇轻轻动着。',
      choices: [
        { t: '记住她口型里说的那句话', next: 'n5_b4', eff: {"shard": 1} },
        { t: '对着井水轻轻挥手', next: 'n5_b3_as', eff: {"bond": 1} }
      ]
    },
    n5_b3_as: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '', p: '',
      t: '倒影里的林栀也抬起手，指尖碰到水面，荡开一圈光。你听见她很轻地说：「别让外婆一个人守着。」',
      next: 'n5_b4'
    },
    n5_b3_b: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'shock',
      t: '井壁湿滑的砖缝里嵌着一只小铜盒，盒盖上刻着「LX-7」，里面躺着一把更小的钥匙，柄上系着褪色的红绳。',
      choices: [
        { t: '把铜盒和钥匙收好', next: 'n5_b4', eff: {"key": true} },
        { t: '先检查井壁有没有别的刻字', next: 'n5_b3_bs', eff: {"shard": 1} }
      ]
    },
    n5_b3_bs: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '', p: '',
      t: '铜盒下方还有一行小字：「若井水变清，就把第三千颗放回来。」你回头看了一眼井水，那些星星正慢慢旋转。',
      next: 'n5_b4'
    },
    n5_b4: {
      ch: 5, scene: 'old_well', bgm: 'mystery', sp: '林栀', p: 'lin', face: 'sad',
      t: '井底传来三短一长的敲击声，和你在第二章听到的暗号一模一样。井口的星光随节奏一明一暗，像在等你回应。',
      choices: [
        { t: '对着井口叫一声林栀的名字', next: 'n5_b4_a', eff: {"bond": 1} },
        { t: '安静地数清敲击的节奏', next: 'n5_b4_b', eff: {"shard": 1} }
      ]
    },
    n5_b4_a: {
      ch: 5, scene: 'old_well', bgm: 'mystery', sp: '林栀', p: 'lin', face: 'sad',
      t: '「林栀——」你的声音在地窖里绕了一圈。敲击声停住了，过了很久，井底传来一句轻得像水汽的回答：「夏夏，你终于来了。」',
      choices: [
        { t: '问她这七年过得好不好', next: 'n5_b5', eff: {"bond": 1} },
        { t: '告诉她外婆已经不在了', next: 'n5_b4_as', eff: {"truth": true} }
      ]
    },
    n5_b4_as: {
      ch: 5, scene: 'old_well', bgm: 'mystery', sp: '', p: '',
      t: '井水安静下来，倒影里的林栀低下头。再抬起脸时，她眼里有一种你很久没见过的平静。',
      next: 'n5_b5'
    },
    n5_b4_b: {
      ch: 5, scene: 'old_well', bgm: 'mystery', sp: '林栀', p: 'lin', face: 'sad',
      t: '敲击确实是三短一长，但隔一会儿就多出一下。你数了七遍，发现多出来的那一下总是落在第七个节拍上——是七年前那场雨的节奏。',
      choices: [
        { t: '把节奏记在笔记本上', next: 'n5_b5', eff: {"shard": 1} },
        { t: '照着敲回去一遍', next: 'n5_b4_bs', eff: {"bond": 1} }
      ]
    },
    n5_b4_bs: {
      ch: 5, scene: 'old_well', bgm: 'mystery', sp: '', p: '',
      t: '你敲完最后一下，井水忽然亮了亮。井壁的砖缝里透出一线暖光，像有人在很深的地方替你点亮了一盏小灯。',
      next: 'n5_b5'
    },
    n5_b5: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '工作台上的册子封皮写着《第三千颗记录》。翻开第一页，夹着一张发黄的果园平面图，图上用红笔标出一口井和一间标本室。',
      choices: [
        { t: '翻看记录里的日期与名字', next: 'n5_b5_a', eff: {"truth": true} },
        { t: '把关键页面拍下来留存', next: 'n5_b5_b', eff: {"shard": 1} }
      ]
    },
    n5_b5_a: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '记录显示，第三千颗并不是给林栀一个人准备的。前面两千九百九十九颗都写着镇民的名字，只有最后一颗的栏目里，写的是「容器 · 可逆」。',
      choices: [
        { t: '读关于「可逆」的那段说明', next: 'n5_b6', eff: {"truth": true} },
        { t: '把记录和自己的笔记本对照', next: 'n5_b5_as', eff: {"shard": 1} }
      ]
    },
    n5_b5_as: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '', p: '',
      t: '说明写着：前面所有玻璃果都只能单向封存，只有第三千颗能让记忆回来。外婆想为林栀留一次重新选择的机会。',
      next: 'n5_b6'
    },
    n5_b5_b: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '每张纸页边缘都用铅笔写着当时的天气：雨、雨、暴雨、雨停。你注意到最后几页的天气栏都是空白，像外婆没来得及写完。',
      choices: [
        { t: '把空白那几页也拍下来', next: 'n5_b6', eff: {"shard": 1} },
        { t: '在空白页角落写下今天的日期', next: 'n5_b5_bs', eff: {"bond": 1} }
      ]
    },
    n5_b5_bs: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '', p: '',
      t: '你落笔时，纸页忽然浮出一层淡淡的潮气，像是果园本身在回应你的记录。',
      next: 'n5_b6'
    },
    n5_b6: {
      ch: 5, scene: 'cellar', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '地窖角落摆着一把旧藤椅，椅背上搭着外婆常穿的灰蓝围巾。椅子扶手上放着一个小小的录音机，磁带上写着「给夏夏」。',
      choices: [
        { t: '坐在藤椅上把笔记读完', next: 'n5_b6_a', eff: {"truth": true} },
        { t: '把围巾叠好收进背包', next: 'n5_b6_b', eff: {"bond": 1} }
      ]
    },
    n5_b6_a: {
      ch: 5, scene: 'cellar', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '你坐下时藤椅发出熟悉的轻响。笔记里写满了琐碎的话：今天谁家的果子熟了，谁家孩子要高考，谁的记忆又开始在雨夜回流。',
      choices: [
        { t: '读到外婆写「最难的是让他们自己选」', next: 'n5_b7', eff: {"truth": true} },
        { t: '合上笔记，闭眼听一会儿雨声', next: 'n5_b6_as', eff: {"bond": 1} }
      ]
    },
    n5_b6_as: {
      ch: 5, scene: 'cellar', bgm: 'sad', sp: '', p: '',
      t: '地窖外雨声沉沉，藤椅却出乎意料地暖。你想起小时候外婆也总坐在这把椅子上，一边剪玻璃线，一边哼不成调的歌。',
      next: 'n5_b7'
    },
    n5_b6_b: {
      ch: 5, scene: 'cellar', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '围巾上还留着淡淡的皂角味和颜料味。你把它放进背包，忽然觉得外婆并没有真的走远，只是把一部分自己留在了果园里。',
      choices: [
        { t: '把录音机也一起带上', next: 'n5_b7', eff: {"lamp": true} },
        { t: '在藤椅扶手上留一枚自己的发夹', next: 'n5_b6_bs', eff: {"bond": 1} }
      ]
    },
    n5_b6_bs: {
      ch: 5, scene: 'cellar', bgm: 'sad', sp: '', p: '',
      t: '发夹在旧木扶手上亮了一点。你转身离开时，藤椅轻轻晃了一下，像有人刚刚站起来送客。',
      next: 'n5_b7'
    },
    n5_b7: {
      ch: 5, scene: 'old_well', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '井边的光凝成一个清晰的影子。林栀穿着七年前那件浅色外套，站在离你两步远的地方。她低头看了看自己半透明的手。',
      choices: [
        { t: '相信她说的每一句话', next: 'n5_b7_a', eff: {"truth": true} },
        { t: '问她是不是恨外婆', next: 'n5_b7_b', eff: {"bond": 1} }
      ]
    },
    n5_b7_a: {
      ch: 5, scene: 'old_well', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '「我不是完整的林栀。」她说，「我只是她留在果园里的那一半。她会害怕、会犹豫的那一半，被外婆封进了第三千颗。」',
      choices: [
        { t: '问她完整的那一半现在在哪里', next: 'n5_b8', eff: {"truth": true} },
        { t: '告诉她我找了她七年', next: 'n5_b7_as', eff: {"bond": 1} }
      ]
    },
    n5_b7_as: {
      ch: 5, scene: 'old_well', bgm: 'sad', sp: '', p: '',
      t: '林栀愣了一下，眼眶慢慢红了。她抬起手想碰你，指尖却穿过你的肩膀，只留下一阵很轻的凉意。',
      next: 'n5_b8'
    },
    n5_b7_b: {
      ch: 5, scene: 'old_well', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '「我不恨她。」林栀摇头，「那时候镇上很多人撑不住了，外婆一个人搬不动那么多记忆。我是自己走进去的。」',
      choices: [
        { t: '问她当时害不害怕', next: 'n5_b8', eff: {"bond": 1} },
        { t: '问她如果能重来还会不会这么选', next: 'n5_b7_bs', eff: {"truth": true} }
      ]
    },
    n5_b7_bs: {
      ch: 5, scene: 'old_well', bgm: 'sad', sp: '', p: '',
      t: '「大概还是会。」她笑了一下，笑意很浅，「不是因为勇敢。是因为那时候只有我能看见外婆每天夜里坐在井边发呆。」',
      next: 'n5_b8'
    },
    n5_b8: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '', p: '', face: 'calm',
      t: '温室方向忽然传来玻璃碎裂的脆响，紧接着是无数细小的回声，像一整面墙的玻璃果同时裂开。地窖的小灯也跟着晃了一下。',
      choices: [
        { t: '立刻转身赶回温室', next: 'n5_b8_a', eff: {"shard": 1} },
        { t: '先用力把地窖石门封好', next: 'n5_b8_b', eff: {"truth": true} }
      ]
    },
    n5_b8_a: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '', p: '', face: 'calm',
      t: '你三步并作两步冲上石阶。温室的穹顶在雨里微微发白，玻璃果一颗接一颗亮起，光流沿着树根朝中央汇聚。',
      choices: [
        { t: '穿过温室走廊查看裂口', next: 'n5_b9', eff: {"shard": 1} },
        { t: '先喊一声园丁的名字', next: 'n5_b8_as', eff: {"bond": 1} }
      ]
    },
    n5_b8_as: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '', p: '',
      t: '园丁从玻璃树后走出来，斗篷上全是水。她抬头看着穹顶：「第三千颗开始回魂了。我们得加快。」',
      next: 'n5_b9'
    },
    n5_b8_b: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '', p: '', face: 'calm',
      t: '你费力合上石门，把雨水挡在外面。地窖里的光却从门缝下透出来，一缕一缕贴着地面往温室方向爬。',
      choices: [
        { t: '顺着光流返回温室', next: 'n5_b9', eff: {"truth": true} },
        { t: '检查门缝有没有漏水', next: 'n5_b8_bs', eff: {"shard": 1} }
      ]
    },
    n5_b8_bs: {
      ch: 5, scene: 'old_well', bgm: 'danger', sp: '', p: '',
      t: '门缝里渗进来的不是水，而是一种带着凉意的光。你伸手碰了碰，指尖忽然闪过一段不属于自己的童年记忆。',
      next: 'n5_b9'
    },
    n5_b9: {
      ch: 5, scene: 'cellar', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'shock',
      t: '雨声骤急，地窖入口开始倒灌雨水。水流顺着石阶一级级往下，眼看就要漫过工作台，把那些贴着名字的玻璃罐淹没。',
      choices: [
        { t: '用身体挡住涌进来的水', next: 'n5_b9_a', eff: {"bond": 1} },
        { t: '转身去找地窖的排水暗渠', next: 'n5_b9_b', eff: {"shard": 1} }
      ]
    },
    n5_b9_a: {
      ch: 5, scene: 'cellar', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'shock',
      t: '你张开双臂抵住石阶口，冰冷的水很快浸透了外套。水势却在你身后分成两股，像被什么看不见的东西轻轻拨开。',
      choices: [
        { t: '咬牙坚持到水势变小', next: 'n5_b10', eff: {"bond": 1} },
        { t: '回头喊林栀帮忙', next: 'n5_b9_as', eff: {"truth": true} }
      ]
    },
    n5_b9_as: {
      ch: 5, scene: 'cellar', bgm: 'danger', sp: '', p: '',
      t: '林栀的影子出现在你身侧，抬手按在水面上。水流听话地退了半尺，她轻声说：「你以前也是这样挡在我前面的。」',
      next: 'n5_b10'
    },
    n5_b9_b: {
      ch: 5, scene: 'cellar', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'shock',
      t: '你举着手电沿墙根寻找，终于在木架后面摸到一块松动的地砖。掀开后，一股水声哗地流向更深处。',
      choices: [
        { t: '把暗渠口彻底疏通', next: 'n5_b10', eff: {"shard": 1} },
        { t: '先确认玻璃罐有没有被泡到', next: 'n5_b9_bs', eff: {"bond": 1} }
      ]
    },
    n5_b9_bs: {
      ch: 5, scene: 'cellar', bgm: 'danger', sp: '', p: '',
      t: '架子上最底层的一只罐子被水打湿了标签。你把它抱高，擦干标签上的水珠，名字还能看清：周家小女儿，怕黑。',
      next: 'n5_b10'
    },
    n5_b10: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '水位退下去后，暗渠尽头露出一条更宽的旧水道，砖壁上画着指向镇子的箭头。水道深处有微弱的天光，还隐约传来公鸡打鸣的声音。',
      choices: [
        { t: '决定沿着旧水道去镇上看一眼', next: 'n5_b10_a', eff: {"bond": 1} },
        { t: '先回温室找林栀和园丁', next: 'n5_b10_b', eff: {"lamp": true} }
      ]
    },
    n5_b10_a: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你弯着腰钻进旧水道。水只到脚踝，砖壁上的霉斑在灯下像一幅褪色的地图，每走一段就能看见一个镇上的地名。',
      choices: [
        { t: '加快脚步朝出口走去', next: 'n6_intro', eff: {"bond": 1} },
        { t: '一边走一边辨认墙上的地名', next: 'n5_b10_as', eff: {"shard": 1} }
      ]
    },
    n5_b10_as: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '', p: '',
      t: '「豆腐巷」「旧邮局」「石桥」——每个名字旁边都画着一颗小玻璃果。原来果园的根，早就伸到了镇子每一户人家的地下。',
      next: 'n6_intro'
    },
    n5_b10_b: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你退回地窖，把石门虚掩。温室里的光比刚才稳了一些，林栀的残影站在井口，正耐心地等你回来。',
      choices: [
        { t: '把地窖里的记录和录音机带齐', next: 'n6_intro', eff: {"lamp": true} },
        { t: '最后看一眼井水里的星光', next: 'n5_b10_bs', eff: {"bond": 1} }
      ]
    },
    n5_b10_bs: {
      ch: 5, scene: 'cellar', bgm: 'mystery', sp: '', p: '',
      t: '井水里的星星已经不再旋转，安静地沉在深处。你忽然明白，它们不是星星，是无数颗玻璃果在黑暗里互相照着。',
      next: 'n6_intro'
    },
    n6_intro: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '旧水道把你带回了雾岭镇。雨还没有停，镇子却像被谁翻开了另一页——七年前的铺面与此刻的旧屋叠在一起，十九盏玻璃灯沿着屋檐亮起，一直连向果园的方向。',
      next: 'n6_b1'
    },
    n6_b1: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '旧水道的出口藏在镇口石桥下。你钻出来时，雾岭镇的雨小了一些，街上却像叠着两层影子：一层是现在的旧屋，一层是七年前还亮着灯的铺面。',
      choices: [
        { t: '迈步走进镇上的雨里', next: 'n6_b1_a', eff: {"bond": 1} },
        { t: '先站在桥洞下观察两层影子', next: 'n6_b1_b', eff: {"shard": 1} }
      ]
    },
    n6_b1_a: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '脚踩上青石板的一瞬，雨声忽然变得很远。街角卖豆腐的摊子亮着昏黄的灯，王婶正弯腰把木板一块块摆好，和七年前一模一样。',
      choices: [
        { t: '走过去向王婶打招呼', next: 'n6_b2', eff: {"bond": 1} },
        { t: '先看清她摊位旁那盏玻璃灯', next: 'n6_b1_as', eff: {"shard": 1} }
      ]
    },
    n6_b1_as: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '玻璃灯里封着一颗小小的玻璃果，里面浮着一个男孩跑过巷口的影子。灯罩上写着一行小字：「别让他再淋雨。」',
      next: 'n6_b2'
    },
    n6_b1_b: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '两层影子在水洼里重叠。你发现七年前的铺面总比现在多一盏灯，那些灯全是从果园方向牵过来的细线点亮的，像一条看不见的灯河。',
      choices: [
        { t: '沿着灯河的方向往前看', next: 'n6_b2', eff: {"shard": 1} },
        { t: '数清有多少户人家亮着灯', next: 'n6_b1_bs', eff: {"truth": true} }
      ]
    },
    n6_b1_bs: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '一共十九盏。你想起档案馆里被裁掉的镇志、镇上人整齐的遗忘，还有外婆账本里那些熟悉的名字。',
      next: 'n6_b2'
    },
    n6_b2: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '王婶', p: '', face: 'calm',
      t: '王婶抬头看见你，先是愣了一下，随即露出那种招呼邻居家孩子的笑：「夏夏回来啦？你外婆前些天还念叨你呢。」她说完，眼神又空了一瞬。',
      choices: [
        { t: '陪她把豆腐摊摆好，慢慢聊', next: 'n6_b2_a', eff: {"bond": 1} },
        { t: '直接问她记不记得七年前雨夜', next: 'n6_b2_b', eff: {"truth": true} }
      ]
    },
    n6_b2_a: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '王婶', p: '', face: 'calm',
      t: '你接过木板帮她摆齐。王婶絮絮叨叨说着今年的豆子、屋顶漏雨、巷口新开的小卖部，说到一半忽然停住：「我是不是忘了什么要紧事？」',
      choices: [
        { t: '轻声说「没事，慢慢想」', next: 'n6_b3', eff: {"bond": 1} },
        { t: '指着她摊边的玻璃灯问她', next: 'n6_b2_as', eff: {"shard": 1} }
      ]
    },
    n6_b2_as: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '', p: '',
      t: '王婶看着灯，抬手摸了摸灯罩：「这灯……好像是我家阿远小时候的。可阿远是谁来着？」她笑着摇头，眼角却有点湿。',
      next: 'n6_b3'
    },
    n6_b2_b: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '王婶', p: '', face: 'calm',
      t: '王婶的笑意僵了一下，随即恢复自然：「七年前？那年雨大，别的没什么。你问这个做什么？」她低头摆弄豆腐，不再看你。',
      choices: [
        { t: '换了个话题，问她镇上还有谁记得', next: 'n6_b3', eff: {"truth": true} },
        { t: '帮她把被风吹歪的灯扶正', next: 'n6_b2_bs', eff: {"bond": 1} }
      ]
    },
    n6_b2_bs: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '', p: '',
      t: '灯下的影子晃了晃，像有个孩子从王婶身边跑过去。她下意识伸手虚扶了一下，又困惑地收回手。',
      next: 'n6_b3'
    },
    n6_b3: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '旧邮局的门虚掩着，门楣上挂着「雾岭邮务」的木牌。老邮差坐在分拣台后，面前摊着一摞盖了戳却没有地址的信，其中一封的收件人栏写着你的名字。',
      choices: [
        { t: '走进邮局，拿起写着自己名字的信', next: 'n6_b3_a', eff: {"bond": 1} },
        { t: '先问老邮差这些信为什么没寄出', next: 'n6_b3_b', eff: {"truth": true} }
      ]
    },
    n6_b3_a: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '信封已经泛黄，封口处贴着七年前的邮票。你认得那笔迹——林栀的字，笔画总是收得很轻，像怕惊动纸面。',
      choices: [
        { t: '当场拆开信读起来', next: 'n6_b4', eff: {"bond": 1} },
        { t: '先把信收进内袋，问老邮差还有没有别的', next: 'n6_b3_as', eff: {"shard": 1} }
      ]
    },
    n6_b3_as: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '信封里滑出一张小纸条：「夏夏，如果你看到这封信，说明果园还是没瞒住你。别怪外婆，也别急着找我。先去看看井。」',
      next: 'n6_b4'
    },
    n6_b3_b: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '老邮差推了推眼镜：「地址被雨水泡糊了，寄不出去。我想着总有一天会有人来取。」他指了指墙角那口上锁的旧邮袋。',
      choices: [
        { t: '请老邮差打开旧邮袋', next: 'n6_b4', eff: {"truth": true} },
        { t: '问他记不记得别的寄信人', next: 'n6_b3_bs', eff: {"bond": 1} }
      ]
    },
    n6_b3_bs: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '邮袋里全是寄往果园的信，收件人一栏全是「沈砚秋」。最早的一封邮戳是三十年前，信封背面写着：「谢谢你替我记住他。」',
      next: 'n6_b4'
    },
    n6_b4: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '老邮差从分拣台下面抽出一只木盒，里面整整齐齐码着七年的未寄信。他说这些信本来都该在当年送到你手里，可每到雨天，镇上的人就一起忘了它们。',
      choices: [
        { t: '把林栀的信读给老邮差听', next: 'n6_b4_a', eff: {"bond": 1} },
        { t: '把信上的日期与外婆账本对照', next: 'n6_b4_b', eff: {"shard": 1} }
      ]
    },
    n6_b4_a: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '你念到「等雨停了我就回来」时，老邮差忽然抬起头，像被这句话拨动了什么。他喃喃道：「对，那年有个扎长头发的姑娘，总来寄信。」',
      choices: [
        { t: '追问他记不记得林栀的样子', next: 'n6_b5', eff: {"bond": 1} },
        { t: '把信念完，把信纸仔细折好', next: 'n6_b4_as', eff: {"truth": true} }
      ]
    },
    n6_b4_as: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '', p: '',
      t: '「记得一点。」老邮差眯起眼，「她每次都要在信封背面画一颗小果子。说这样信件不会迷路。」',
      next: 'n6_b5'
    },
    n6_b4_b: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '信上的日期从七年前那个雨夜一直排到上个月。你意识到这些信并不是林栀一个人写的——后面几封的字迹变了，是外婆在替她继续写。',
      choices: [
        { t: '问老邮差为什么外婆也来寄信', next: 'n6_b5', eff: {"truth": true} },
        { t: '把最后一封信也拆开看', next: 'n6_b4_bs', eff: {"bond": 1} }
      ]
    },
    n6_b4_bs: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '', p: '',
      t: '最后一封信只有一句话：「夏夏，如果你回来了，不要急着替我们做决定。先听听果园里所有人的声音。」',
      next: 'n6_b5'
    },
    n6_b5: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '镇中心的钟楼停在七年前雨夜的两点十七分。指针锈在一起，钟面玻璃上却映着此刻流动的雨丝，像两个时间叠在同一块玻璃里。',
      choices: [
        { t: '爬上钟楼，试着给钟上发条', next: 'n6_b5_a', eff: {"shard": 1} },
        { t: '站在钟下听雨里的回声', next: 'n6_b5_b', eff: {"lamp": true} }
      ]
    },
    n6_b5_a: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '钟楼的木梯吱呀作响。你握住生锈的摇柄用力转动，齿轮发出干涩的响声，钟摆却纹丝不动，像被什么东西卡住了。',
      choices: [
        { t: '检查钟摆后面卡着什么', next: 'n6_b6', eff: {"shard": 1} },
        { t: '把手贴在钟面上感受震动', next: 'n6_b5_as', eff: {"bond": 1} }
      ]
    },
    n6_b5_as: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '钟摆后面卡着一颗拇指大的玻璃果，里面封着一小段雨声。你把它取下来，钟摆立刻轻轻晃了一下，却没有敲响。',
      next: 'n6_b6'
    },
    n6_b5_b: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '雨声里夹着极轻的钟鸣，一声接一声，像从很远的地方传来。你闭上眼数了数，一共七声，最后一声落在你心跳的间隙里。',
      choices: [
        { t: '循着钟声望向果园方向', next: 'n6_b6', eff: {"lamp": true} },
        { t: '把钟声的节奏记下来', next: 'n6_b5_bs', eff: {"shard": 1} }
      ]
    },
    n6_b5_bs: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '钟声的节奏和三短一长的暗号叠在一起，像两段记忆在互相辨认。你忽然明白，果园的灯不只是灯，也是镇子遗失的时间。',
      next: 'n6_b6'
    },
    n6_b6: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '王婶', p: '', face: 'sad',
      t: '王婶不知何时走到了钟楼下，手里端着一碗还冒热气的豆腐。她看着你，眼神比刚才清醒：「夏夏，我想起来一点。我家阿远，是不是在果园里？」',
      choices: [
        { t: '把玻璃灯里的记忆还给她', next: 'n6_b6_a', eff: {"bond": 1} },
        { t: '先问她准备好想起来了吗', next: 'n6_b6_b', eff: {"truth": true} }
      ]
    },
    n6_b6_a: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '王婶', p: '', face: 'sad',
      t: '你握着她粗糙的手，把玻璃灯举到她面前。灯罩里的光轻轻亮起，王婶的眼泪毫无预兆地落下来：「阿远……他那天发烧，我让他别去河边……」',
      choices: [
        { t: '扶着她坐到台阶上，听她说完', next: 'n6_b7', eff: {"bond": 1} },
        { t: '告诉她记忆可以慢慢回去，不必一次全想起', next: 'n6_b6_as', eff: {"truth": true} }
      ]
    },
    n6_b6_as: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '', p: '',
      t: '王婶擦着眼泪点头：「你外婆当年也这么说过。她说记忆像雨水，得一点点渗进土里，不能一下子全倒下来。」',
      next: 'n6_b7'
    },
    n6_b6_b: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '王婶', p: '', face: 'sad',
      t: '「准备好了吗？」你问。王婶捧着碗站了很久，最后轻声说：「再让我缓一缓。我怕想起来以后，又不知道该怎么放下。」',
      choices: [
        { t: '告诉她无论怎样选择都可以', next: 'n6_b7', eff: {"truth": true} },
        { t: '先把热豆腐接过来暖手', next: 'n6_b6_bs', eff: {"bond": 1} }
      ]
    },
    n6_b6_bs: {
      ch: 6, scene: 'town_night', bgm: 'sad', sp: '', p: '',
      t: '豆腐的热气在雨里散开。王婶看着远处果园的灯，轻声说：「你外婆当年也是这么挨家挨户问过来的。」',
      next: 'n6_b7'
    },
    n6_b7: {
      ch: 6, scene: 'town_night', bgm: 'tense', sp: '沈夏', p: 'xia', face: 'calm',
      t: '巷口忽然聚来十几个镇民，有人披着雨衣，有人提着空灯笼。他们看着你，像看着一个从旧事里走出来的人。有人小声说：「果园的灯又亮了。」',
      choices: [
        { t: '答应把记忆还给大家', next: 'n6_b7_a', eff: {"bond": 1} },
        { t: '请他们自己决定要还是不要', next: 'n6_b7_b', eff: {"truth": true} }
      ]
    },
    n6_b7_a: {
      ch: 6, scene: 'town_night', bgm: 'tense', sp: '沈夏', p: 'xia', face: 'calm',
      t: '「我会把果园打开。」你听见自己的声音在雨里很清楚，「但不是今晚一次全部倒给你们。每一颗玻璃果，都会等你们准备好再来取。」',
      choices: [
        { t: '把王婶的灯先还给王婶', next: 'n6_b8', eff: {"bond": 1} },
        { t: '记下每个人的名字与对应的灯', next: 'n6_b7_as', eff: {"shard": 1} }
      ]
    },
    n6_b7_as: {
      ch: 6, scene: 'town_night', bgm: 'tense', sp: '', p: '',
      t: '人群里有人松了一口气，有人低头擦眼睛。你看见老邮差把邮袋背在肩上，像终于确认自己还有信要送。',
      next: 'n6_b8'
    },
    n6_b7_b: {
      ch: 6, scene: 'town_night', bgm: 'tense', sp: '沈夏', p: 'xia', face: 'calm',
      t: '「要还是不要，都由你们自己定。」你话音刚落，人群反而安静下来。过了一会儿，一个老人先开口：「我想先把我老伴的声音要回来。」',
      choices: [
        { t: '请老人说说那是什么声音', next: 'n6_b8', eff: {"truth": true} },
        { t: '把老人的名字记在本子上', next: 'n6_b7_bs', eff: {"bond": 1} }
      ]
    },
    n6_b7_bs: {
      ch: 6, scene: 'town_night', bgm: 'tense', sp: '', p: '',
      t: '「她总在厨房里哼歌，哼得可难听了。」老人笑了笑，「可没有那声音，屋子太空。」',
      next: 'n6_b8'
    },
    n6_b8: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'shock',
      t: '雨幕深处浮出两个年轻人的影子：十七岁的林栀抱着玻璃果站在果园门口，少年时的你撑着伞从后面追上来。那是七年前的雨夜。',
      choices: [
        { t: '跟着幻影往果园方向走', next: 'n6_b8_a', eff: {"bond": 1} },
        { t: '站在原地听他们在说什么', next: 'n6_b8_b', eff: {"truth": true} }
      ]
    },
    n6_b8_a: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'shock',
      t: '你跟在幻影后面，看见少年时的自己把伞递过去，林栀却摇了摇头。她的口型很慢：「等我回来，你别哭。」',
      choices: [
        { t: '伸手去接那把伞', next: 'n6_b9', eff: {"bond": 1} },
        { t: '记住她转身前最后的眼神', next: 'n6_b8_as', eff: {"shard": 1} }
      ]
    },
    n6_b8_as: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '伞穿过你的手，落在地上。少年时的你弯腰去捡，再抬头时，林栀已经走进了温室，门缝里漏出一线暖光。',
      next: 'n6_b9'
    },
    n6_b8_b: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'shock',
      t: '少年时的你问：「一定要去吗？」林栀点头：「外婆一个人撑不住了。等我把该记的都记住，就回来。」她说完自己先笑了，「我保证。」',
      choices: [
        { t: '听完这段七年前的对话', next: 'n6_b9', eff: {"truth": true} },
        { t: '把「我保证」三个字默念一遍', next: 'n6_b8_bs', eff: {"bond": 1} }
      ]
    },
    n6_b8_bs: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '幻影消散在雨里。你站在空荡荡的街口，忽然明白自己这七年一直记错的不是那一夜，而是林栀转身时其实没有哭。',
      next: 'n6_b9'
    },
    n6_b9: {
      ch: 6, scene: 'town_night', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '人群慢慢散去，各自提着灯笼回家。王婶临走前把一碗热豆腐放在石桥栏杆上：「给果园里那个姑娘也带一口。她以前可爱吃甜的。」',
      choices: [
        { t: '端着豆腐回果园去', next: 'n6_b9_a', eff: {"bond": 1} },
        { t: '先沿着河岸走一走，把思路理清', next: 'n6_b9_b', eff: {"shard": 1} }
      ]
    },
    n6_b9_a: {
      ch: 6, scene: 'town_night', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你端着碗往回走，雨点落在碗沿上，热气在冷空气里拉成白雾。镇子两层的影子渐渐合拢，只剩果园方向的灯还亮着。',
      choices: [
        { t: '加快脚步，想早点见到林栀', next: 'n6_b10', eff: {"bond": 1} },
        { t: '低头看一眼碗里映出的灯光', next: 'n6_b9_as', eff: {"shard": 1} }
      ]
    },
    n6_b9_as: {
      ch: 6, scene: 'town_night', bgm: 'calm', sp: '', p: '',
      t: '碗里的水面映着十九盏灯，每一盏后面都有一张模糊的脸。你忽然觉得，自己端着的不是豆腐，而是整个镇子没说出口的谢意。',
      next: 'n6_b10'
    },
    n6_b9_b: {
      ch: 6, scene: 'town_night', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '河岸很安静，只有雨落在水面上的细响。你把今晚见到的事一件件记在本子上，写着写着，发现所有线索都指向同一处：外婆的账本。',
      choices: [
        { t: '决定回老宅找外婆的账本', next: 'n6_b10', eff: {"truth": true} },
        { t: '把豆腐先送回温室给林栀', next: 'n6_b9_bs', eff: {"bond": 1} }
      ]
    },
    n6_b9_bs: {
      ch: 6, scene: 'town_night', bgm: 'calm', sp: '', p: '',
      t: '你对着河面笑了一下。七年前你没能追上林栀，但这一次，至少你知道该往哪个方向走。',
      next: 'n6_b10'
    },
    n6_b10: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '石桥尽头有一条被荒草掩住的小路，路牌写着「回龙旧巷」。走到底能看见果园后墙的铁门，门缝里透出温室的灯光。',
      choices: [
        { t: '推开铁门回到果园', next: 'n6_b10_a', eff: {"bond": 1} },
        { t: '先在门外听一听温室里的动静', next: 'n6_b10_b', eff: {"lamp": true} }
      ]
    },
    n6_b10_a: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '铁门发出熟悉的吱呀声。门后是湿漉漉的碎石路，一路通向温室。你看见窗玻璃上贴着几颗新的小水珠，像谁刚用手擦过。',
      choices: [
        { t: '沿着碎石路快步走向温室', next: 'n7_intro', eff: {"bond": 1} },
        { t: '在门外深吸一口气再进去', next: 'n6_b10_as', eff: {"lamp": 1} }
      ]
    },
    n6_b10_as: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '温室的门没有关严，暖光从门缝里漏出来，在地面铺出一条细长的金色通道。',
      next: 'n7_intro'
    },
    n6_b10_b: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你把耳朵贴近门板。里面有两个轻轻的声音在说话，一个是林栀，另一个更低一些，像园丁，又像外婆年轻时的声音。',
      choices: [
        { t: '推门进去，看清说话的是谁', next: 'n7_intro', eff: {"truth": true} },
        { t: '先绕到窗边看看温室里的情况', next: 'n6_b10_bs', eff: {"shard": 1} }
      ]
    },
    n6_b10_bs: {
      ch: 6, scene: 'town_night', bgm: 'mystery', sp: '', p: '',
      t: '窗内，林栀的残影坐在石台边，园丁站在她身后，两人中间浮着那颗裂纹斑驳的玻璃心。',
      next: 'n7_intro'
    },
    n7_intro: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '', p: '',
      t: '镇上的灯在身后一盏盏远去，你推开老宅书房的门。外婆的账本摊在桌上，纸页被翻得发白，旁边压着一张三十年前的旧照片。三十年的雨夜，都记在这本账里。',
      next: 'n7_b1'
    },
    n7_b1: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'calm',
      t: '老宅书房被雨气浸得发潮。书桌上摊着一本厚账本，旁边压着几张老照片：年轻的外婆站在刚栽下的玻璃树旁，身边还有一个戴眼镜的年轻男人。',
      choices: [
        { t: '翻开外婆的账本', next: 'n7_b1_a', eff: {"truth": true} },
        { t: '拿起那张老照片细看', next: 'n7_b1_b', eff: {"bond": 1} }
      ]
    },
    n7_b1_a: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'calm',
      t: '账本第一页没有写钱，只写着一句话：「果园不是用来忘了，是用来等准备好了再想起来。」下面按年份列着名字、日子和一句话的愿望。',
      choices: [
        { t: '从最早的一年开始看', next: 'n7_b2', eff: {"shard": 1} },
        { t: '直接翻到七年前那几页', next: 'n7_b1_as', eff: {"truth": true} }
      ]
    },
    n7_b1_as: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '', p: '',
      t: '七年前那一页被反复摩挲得起了毛边。林栀的名字下写着：「她自愿。等雨停，让她自己决定回不回来。」',
      next: 'n7_b2'
    },
    n7_b1_b: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'calm',
      t: '照片背面用钢笔写着：「砚秋与阿远，第一棵玻璃树。」阿远是照片里那个戴眼镜的年轻男人，笑得很腼腆。',
      choices: [
        { t: '问自己阿远是谁', next: 'n7_b2', eff: {"truth": true} },
        { t: '把照片擦干净收好', next: 'n7_b1_bs', eff: {"bond": 1} }
      ]
    },
    n7_b1_bs: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '', p: '',
      t: '你从未听外婆提过这个名字。照片里的阿远看着镜头，眼睛和外婆后来提起「记忆回流」时的神情很像。',
      next: 'n7_b2'
    },
    n7_b2: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '账本按年份记了整整三十年。越往后，字迹越潦草，边角却越整齐，像是有人一边写一边替全镇人记着日子。',
      choices: [
        { t: '查找林栀那一年的全部记录', next: 'n7_b2_a', eff: {"truth": true} },
        { t: '翻外婆给自己留的那几页', next: 'n7_b2_b', eff: {"bond": 1} }
      ]
    },
    n7_b2_a: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '林栀那一年的记录不长，却写得很细：某月某日，镇民张婶的丈夫去世；某月某日，王婶的儿子发烧；某月某日，林栀来问「能不能把大家的难过分给我一点」。',
      choices: [
        { t: '读林栀写在页边的小字', next: 'n7_b3', eff: {"bond": 1} },
        { t: '把那些日期和镇志缺失页对照', next: 'n7_b2_as', eff: {"shard": 1} }
      ]
    },
    n7_b2_as: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '', p: '',
      t: '页边有一行铅笔字：「外婆，我不是想当英雄。我只是不想再看见你半夜坐在井边，把别人的难过一格一格装进玻璃里。」',
      next: 'n7_b3'
    },
    n7_b2_b: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '外婆给自己只留了半页。上面没有一个愿望，只有一行：「今天也很想他。但镇上还有十九户人家的灯要亮。」',
      choices: [
        { t: '把那半页读了两遍', next: 'n7_b3', eff: {"bond": 1} },
        { t: '看后面还有没有别的批注', next: 'n7_b2_bs', eff: {"truth": true} }
      ]
    },
    n7_b2_bs: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '', p: '',
      t: '半页下方画着一颗很小的玻璃果，旁边写着「留着」。你想起地窖里那些贴着名字的罐子，却没有一罐写着外婆自己的名字。',
      next: 'n7_b3'
    },
    n7_b3: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '账本中间夹着一封没有寄出的信，收信人写着「阿远」。信纸已经发脆，边缘被水浸过，能读出的字断断续续。',
      choices: [
        { t: '把信小心地展平读下去', next: 'n7_b3_a', eff: {"truth": true} },
        { t: '先把信放回账本，继续看别处', next: 'n7_b3_b', eff: {"shard": 1} }
      ]
    },
    n7_b3_a: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '信里说，三十年前山洪冲垮了旧堤，阿远为了把村里孩子推上高坡没能回来。外婆在他口袋里找到一颗还没成熟的玻璃果，从那天起开始学着保存声音。',
      choices: [
        { t: '读到结尾那句「我会替你看着他们」', next: 'n7_b4', eff: {"bond": 1} },
        { t: '把信里提到的日期记下', next: 'n7_b3_as', eff: {"shard": 1} }
      ]
    },
    n7_b3_as: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '', p: '',
      t: '信纸最后一行写着：「等夏夏长大了，别让她也守着一座果园。让她自己去看外面的雨。」',
      next: 'n7_b4'
    },
    n7_b3_b: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '你合上信，发现账本后面还夹着一张手绘的果园剖面图，标着温室、地窖、老井和三条地下水流，像一张藏宝图。',
      choices: [
        { t: '把剖面图与温室现状对照', next: 'n7_b4', eff: {"shard": 1} },
        { t: '顺着图上标记去阁楼看看', next: 'n7_b3_bs', eff: {"lamp": true} }
      ]
    },
    n7_b3_bs: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '', p: '',
      t: '图上老井的位置画着一颗星，旁边写着：「若有一天灯灭了，让她从井里把光捞起来。」',
      next: 'n7_b4'
    },
    n7_b4: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '书桌抽屉里还有外婆的旧药盒与日记。药盒标签上写着安神的药名，日记里却夹着一片片干掉的蓝花瓣，像是从某棵玻璃树上摘下来的。',
      choices: [
        { t: '读外婆最近的日记', next: 'n7_b4_a', eff: {"truth": true} },
        { t: '把蓝花瓣和账本上的名字对照', next: 'n7_b4_b', eff: {"shard": 1} }
      ]
    },
    n7_b4_a: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '日记最后几页写着：「最近雨夜里回流的声音越来越重，我快搬不动了。栈桥……不，果园不能交给夏夏一个人。得让她先看见真相，再让她自己选。」',
      choices: [
        { t: '把日记最后一句记住', next: 'n7_b5', eff: {"truth": true} },
        { t: '看前一天她写了什么', next: 'n7_b4_as', eff: {"bond": 1} }
      ]
    },
    n7_b4_as: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '', p: '',
      t: '前一天的日记只有一行：「今天把夏夏小时候的玻璃果擦了一遍。她笑起来的声音，我还是没舍得听。」',
      next: 'n7_b5'
    },
    n7_b4_b: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '每片蓝花瓣下面都用细线系着一个小纸条，纸条上写着镇民的名字和年份。你数了数，一共十九片。',
      choices: [
        { t: '把花瓣按年份排好', next: 'n7_b5', eff: {"shard": 1} },
        { t: '把纸条上的名字抄下来', next: 'n7_b4_bs', eff: {"bond": 1} }
      ]
    },
    n7_b4_bs: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '', p: '',
      t: '排到最后一片时，你发现年份停在今年春天——外婆去世前一个月。她直到最后还在替别人记着。',
      next: 'n7_b5'
    },
    n7_b5: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '阁楼的木门半掩着，门后堆着旧木箱、画框和一台落灰的收音机。最上面的箱子贴着一张褪色标签：「夏夏的东西，勿动」。',
      choices: [
        { t: '打开贴着标签的旧木箱', next: 'n7_b5_a', eff: {"bond": 1} },
        { t: '先去窗边看看雨里的果园', next: 'n7_b5_b', eff: {"lamp": true} }
      ]
    },
    n7_b5_a: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '箱子里整整齐齐码着你小时候的玻璃果：第一次学骑车的笑声、掉牙时的哭腔、还有一颗封着你和林栀在果园门口分冰棍的夏天。',
      choices: [
        { t: '拿起那颗夏天的玻璃果', next: 'n7_b6', eff: {"bond": 1} },
        { t: '把箱子里的东西一件件看过去', next: 'n7_b5_as', eff: {"shard": 1} }
      ]
    },
    n7_b5_as: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '', p: '',
      t: '玻璃果入手温热，里面传来蝉鸣和两个小女孩抢最后一口冰棍的笑声。你的眼眶忽然酸了，原来外婆连这个都替你留着。',
      next: 'n7_b6'
    },
    n7_b5_b: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '从阁楼窗子望出去，温室在雨里亮着一圈柔光。你看见园丁站在温室门口抬头望了一眼阁楼，像知道你在看。',
      choices: [
        { t: '朝园丁挥了挥手', next: 'n7_b6', eff: {"bond": 1} },
        { t: '数清温室里亮着的玻璃果', next: 'n7_b5_bs', eff: {"shard": 1} }
      ]
    },
    n7_b5_bs: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '', p: '',
      t: '数到第七十颗时，所有光一起闪了一下，像在回应你的目光。你转身回到木箱旁，决定把该带走的东西带齐。',
      next: 'n7_b6'
    },
    n7_b6: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '你捧起那颗装着夏天的玻璃果。它忽然轻轻震动，果皮下浮出一行细小的光字：「想听的时候就听，不想听的时候，就放回箱子里。」',
      choices: [
        { t: '贴近耳朵听一听里面的声音', next: 'n7_b6_a', eff: {"bond": 1} },
        { t: '把它轻轻放回箱子最上层', next: 'n7_b6_b', eff: {"truth": true} }
      ]
    },
    n7_b6_a: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '蝉鸣、自行车铃、两根冰棍碰在一起的脆响——你听见小时候的自己喊：「林栀你慢点吃，要化了！」另一个声音笑着回：「那你快点长大呀。」',
      choices: [
        { t: '听完最后一秒才放下', next: 'n7_b7', eff: {"bond": 1} },
        { t: '把玻璃果贴在额头上', next: 'n7_b6_as', eff: {"shard": 1} }
      ]
    },
    n7_b6_as: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '', p: '',
      t: '光字慢慢变成一颗小果子图案，像外婆在纸页角落画的那种。你笑了一下，眼泪落在果皮上，又迅速滑了下去。',
      next: 'n7_b7'
    },
    n7_b6_b: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'sad',
      t: '放回箱子时，你注意到箱底压着一张便条：「这些东西不是让你难过的，是让你知道，你一直被好好记着。」',
      choices: [
        { t: '把便条折好放进口袋', next: 'n7_b7', eff: {"bond": 1} },
        { t: '把箱子盖好，贴回原来的封条', next: 'n7_b6_bs', eff: {"truth": true} }
      ]
    },
    n7_b6_bs: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '', p: '',
      t: '封条重新贴好，阁楼里的灰尘在光柱里慢慢飘。你听见楼下收音机「咔哒」一声，像有人在很远的地方按下了播放键。',
      next: 'n7_b7'
    },
    n7_b7: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈砚秋', p: 'qiu', face: 'calm',
      t: '老式收音机自己亮了起来，沙沙声里传出外婆熟悉的声音：「夏夏，如果你听到这段录音，说明你已经去过地窖，也见过井里的林栀了。」',
      choices: [
        { t: '坐下来，把录音完整听完', next: 'n7_b7_a', eff: {"lamp": true} },
        { t: '一边听一边在账本上做记录', next: 'n7_b7_b', eff: {"truth": true} }
      ]
    },
    n7_b7_a: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈砚秋', p: 'qiu', face: 'calm',
      t: '「第三千颗不是枷锁，是一扇可以反着开的门。」外婆的声音很慢，「七年前林栀求我替她封存记忆，我给她留了这扇门。可开门的钥匙不在我手里，在她愿不愿意被记起。」',
      choices: [
        { t: '听到外婆说「对不起」时按住录音机', next: 'n7_b8', eff: {"bond": 1} },
        { t: '把录音里关于第三千颗的话记下来', next: 'n7_b7_as', eff: {"shard": 1} }
      ]
    },
    n7_b7_as: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '', p: '',
      t: '录音里安静了几秒，外婆轻轻叹了口气：「我这辈子替很多人记着事，唯独没学会怎么让别人也替我记一点。」',
      next: 'n7_b8'
    },
    n7_b7_b: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '沈砚秋', p: 'qiu', face: 'calm',
      t: '你在账本空白页记下时间点：井、第三千颗、可逆、林栀自愿。写到最后，你发现外婆还提了一句「玻璃心不能离开果园太久」。',
      choices: [
        { t: '把「玻璃心」三个字圈起来', next: 'n7_b8', eff: {"truth": true} },
        { t: '把录音里提到的名字一一列出', next: 'n7_b7_bs', eff: {"shard": 1} }
      ]
    },
    n7_b7_bs: {
      ch: 7, scene: 'grandma_room', bgm: 'mystery', sp: '', p: '',
      t: '名单列到第七个时，外婆的声音忽然低下去：「如果他们愿意，就让他们自己来果园取。别替他们决定。」',
      next: 'n7_b8'
    },
    n7_b8: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'calm',
      t: '账本最后一页贴着一张小纸条，墨迹很新，像是外婆住院前写的：「果园的钥匙从来不在锁里。夏夏，等你看完这本账，去问你自己想留下什么。」',
      choices: [
        { t: '把账本合上，贴在胸口', next: 'n7_b8_a', eff: {"bond": 1} },
        { t: '把最后一页撕下来带在身上', next: 'n7_b8_b', eff: {"truth": true} }
      ]
    },
    n7_b8_a: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'calm',
      t: '账本很沉，封面被翻得发白。你忽然意识到，这三十年里外婆记下的不是债，而是整整一个镇子不敢面对的想念。',
      choices: [
        { t: '在账本扉页写下自己的名字', next: 'n7_b9', eff: {"bond": 1} },
        { t: '把账本放进防水袋', next: 'n7_b8_as', eff: {"shard": 1} }
      ]
    },
    n7_b8_as: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '', p: '',
      t: '你的名字挨着外婆的名字，墨迹一深一浅。窗外的雨声不知何时小了一些，瓦檐上的滴水变得清晰可数。',
      next: 'n7_b9'
    },
    n7_b8_b: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'calm',
      t: '纸条背面还有半句话：「如果你决定留下果园，记得先把灯点起来。灯亮着，他们才看得见回家的路。」',
      choices: [
        { t: '把纸条收进内袋', next: 'n7_b9', eff: {"lamp": true} },
        { t: '望向窗外越来越亮的果园', next: 'n7_b8_bs', eff: {"truth": true} }
      ]
    },
    n7_b8_bs: {
      ch: 7, scene: 'grandma_room', bgm: 'sad', sp: '', p: '',
      t: '果园的灯一盏接一盏亮起，从温室一直连到老井的方向，像一条铺在雨夜里的金色小路。',
      next: 'n7_b9'
    },
    n7_b9: {
      ch: 7, scene: 'town_rain', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你抱着账本走出老宅，雨已经细成一层雾。果园方向的天空微微发白，温室的玻璃穹顶像一只慢慢睁开眼睛的巨大灯笼。',
      choices: [
        { t: '沿着小路走向温室', next: 'n7_b9_a', eff: {"lamp": true} },
        { t: '先站在坡上把整座果园看一遍', next: 'n7_b9_b', eff: {"truth": true} }
      ]
    },
    n7_b9_a: {
      ch: 7, scene: 'town_rain', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '雨雾里，温室的轮廓越来越清晰。你能看见园丁站在门口，林栀的残影在玻璃树间穿行，每一颗玻璃果都在轻轻晃动。',
      choices: [
        { t: '加快脚步朝温室走去', next: 'n8_intro', eff: {"bond": 1} },
        { t: '在心里默数还剩多少时间', next: 'n7_b9_as', eff: {"shard": 1} }
      ]
    },
    n7_b9_as: {
      ch: 7, scene: 'town_rain', bgm: 'dawn', sp: '', p: '',
      t: '天边没有钟，可你知道离天亮不远了。雨声、果子的轻响和远处的鸡鸣叠在一起，像一首很慢的告别曲。',
      next: 'n8_intro'
    },
    n7_b9_b: {
      ch: 7, scene: 'town_rain', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '从坡上望去，果园的玻璃树排成一个个小小的环，环心正是温室、地窖与老井。你第一次看清，这座果园本身就是一张会呼吸的图。',
      choices: [
        { t: '把果园的布局画在笔记本上', next: 'n8_intro', eff: {"shard": 1} },
        { t: '对着果园轻声说一句「我回来了」', next: 'n7_b9_bs', eff: {"bond": 1} }
      ]
    },
    n7_b9_bs: {
      ch: 7, scene: 'town_rain', bgm: 'dawn', sp: '', p: '',
      t: '风从坡下吹上来，带着玻璃果清甜的气味。你听见果园深处传来很多很轻的回响，像很多人在同时答应你。',
      next: 'n8_intro'
    },
    n8_intro: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '', p: '',
      t: '入夜后，温室里的玻璃果一颗颗离开枝头，悬在半空，像一片落进雨里的星空。林栀的残影坐在石台边，园丁摘下帽子站在她身后；两个一模一样的人，隔着一颗裂纹斑驳的玻璃心。',
      next: 'n8_b1'
    },
    n8_b1: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '夜半的温室像一座倒扣在水底的宫殿。所有玻璃果都离开了枝头，静静悬在半空，光从果皮里一层层漫出来，照得玻璃穹顶像下雨的星空。',
      choices: [
        { t: '穿过悬空的玻璃果走向中央', next: 'n8_b1_a', eff: {"shard": 1} },
        { t: '站在门口先看清整个温室的变化', next: 'n8_b1_b', eff: {"lamp": true} }
      ]
    },
    n8_b1_a: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '玻璃果从你身边缓缓飘过，每一颗都映着不同的画面：有人在笑，有人撑着伞，有人坐在门槛上等谁回家。它们不再刺眼，像被雨洗过。',
      choices: [
        { t: '伸手接住离得最近的一颗', next: 'n8_b2', eff: {"bond": 1} },
        { t: '小心避开它们继续往里走', next: 'n8_b1_as', eff: {"shard": 1} }
      ]
    },
    n8_b1_as: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '', p: '',
      t: '最近的玻璃果里映着你小时候蹲在果园门口系鞋带的画面。你听见外婆在远处喊：「夏夏，慢点，鞋带散了。」',
      next: 'n8_b2'
    },
    n8_b1_b: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '温室中央的石台上，玻璃心的裂纹比昨晚多了几道，却不再渗光。林栀的残影坐在石台边缘，正低头看着自己的手心。',
      choices: [
        { t: '走过去在她身边坐下', next: 'n8_b2', eff: {"bond": 1} },
        { t: '先检查玻璃心的裂纹', next: 'n8_b1_bs', eff: {"shard": 1} }
      ]
    },
    n8_b1_bs: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '', p: '',
      t: '裂纹里流动的光比昨晚柔和许多，像一条终于找到河道的溪流。你隐约看见里面封着七年前那场雨的所有声音。',
      next: 'n8_b2'
    },
    n8_b2: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '林栀', p: 'lin', face: 'calm',
      t: '林栀抬起头，眼神比之前清明得多。她说：「我想起来了。七年前我走进这里，不全是为了镇民，也不全是为了外婆。」',
      choices: [
        { t: '安静听她把话说完', next: 'n8_b2_a', eff: {"bond": 1} },
        { t: '问她当时真正想的是什么', next: 'n8_b2_b', eff: {"truth": true} }
      ]
    },
    n8_b2_a: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '林栀', p: 'lin', face: 'calm',
      t: '「我那时候很怕。」林栀轻声说，「怕自己考不上大学，怕离开雾岭，怕有一天变成外婆那样，把所有人的难过都装进自己口袋里。」',
      choices: [
        { t: '告诉她害怕并不丢人', next: 'n8_b3', eff: {"bond": 1} },
        { t: '问她为什么最后还是没有走', next: 'n8_b2_as', eff: {"truth": true} }
      ]
    },
    n8_b2_as: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '', p: '',
      t: '「因为外婆那天晚上在井边坐了一夜。」林栀低头笑了笑，「我忽然想，如果连我都走了，她一个人怎么办？」',
      next: 'n8_b3'
    },
    n8_b2_b: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '林栀', p: 'lin', face: 'calm',
      t: '她看着自己的手心：「我想记住自己真正是谁，而不是只记住别人需要我变成谁。第三千颗答应了我这件事。」',
      choices: [
        { t: '问她现在想起来了吗', next: 'n8_b3', eff: {"truth": true} },
        { t: '告诉她无论她是谁，你都认得', next: 'n8_b2_bs', eff: {"bond": 1} }
      ]
    },
    n8_b2_bs: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '', p: '',
      t: '林栀抬眼看你，眼里慢慢浮出一点笑意，和七年前校门口那个女孩重叠在一起。',
      next: 'n8_b3'
    },
    n8_b3: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '林栀', p: 'lin', face: 'sad',
      t: '玻璃树后传来脚步声。园丁从阴影里走出来，摘下帽子，露出一张与林栀相似却更瘦的脸。两人对望时，温室里的光轻轻晃了一下。',
      choices: [
        { t: '站到两人中间，先把她们分开一点', next: 'n8_b3_a', eff: {"bond": 1} },
        { t: '请园丁说说她这些年是怎么过的', next: 'n8_b3_b', eff: {"truth": true} }
      ]
    },
    n8_b3_a: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '林栀', p: 'lin', face: 'sad',
      t: '你伸手虚拦在两人之间。林栀却轻轻按住你的手腕：「别怕。我们本来就是一个人的两半，她替我守着果园，我替她留着害怕。」',
      choices: [
        { t: '松开手，退后半步', next: 'n8_b4', eff: {"bond": 1} },
        { t: '问她们能不能重新合在一起', next: 'n8_b3_as', eff: {"truth": true} }
      ]
    },
    n8_b3_as: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '', p: '',
      t: '「合在一起要看玻璃心。」园丁声音很轻，「心碎了，记忆会回流；心完整了，我们就能回到该在的地方。」',
      next: 'n8_b4'
    },
    n8_b3_b: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '林栀', p: 'lin', face: 'sad',
      t: '「前几年很难。」园丁看向温室穹顶，「每次下雨，我都会忘记自己为什么在这里，只记得要修枝、要点灯、要把果子摆回原位。」',
      choices: [
        { t: '问她靠什么撑下来的', next: 'n8_b4', eff: {"bond": 1} },
        { t: '问她当时有没有想过离开果园', next: 'n8_b3_bs', eff: {"truth": true} }
      ]
    },
    n8_b3_bs: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '', p: '',
      t: '「靠每天有人来托付一点东西。」园丁笑了笑，「哪怕只是王婶问我一句，今天豆子泡好了没有。」',
      next: 'n8_b4'
    },
    n8_b4: {
      ch: 8, scene: 'greenhouse_night', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'calm',
      t: '玻璃心在石台上忽然亮得刺眼，裂纹里的光顺着石台边缘往下流。林栀和园丁同时抬手按住胸口，像听见了同一个声音。',
      choices: [
        { t: '准备迎接记忆回流', next: 'n8_b4_a', eff: {"truth": true} },
        { t: '试着先把玻璃心稳住', next: 'n8_b4_b', eff: {"shard": 1} }
      ]
    },
    n8_b4_a: {
      ch: 8, scene: 'greenhouse_night', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你深吸一口气，把账本和地窖记录摊在石台旁。既然记忆要回来，那就让它们回来得清楚一点，而不是再一次把镇子冲得七零八落。',
      choices: [
        { t: '把每户人家的名字念一遍', next: 'n8_b5', eff: {"bond": 1} },
        { t: '先确认玻璃心没有继续裂开', next: 'n8_b4_as', eff: {"shard": 1} }
      ]
    },
    n8_b4_as: {
      ch: 8, scene: 'greenhouse_night', bgm: 'danger', sp: '', p: '',
      t: '你的声音在温室里回响。每念到一个名字，就有一颗玻璃果轻轻亮一下，像在人群里举起了手。',
      next: 'n8_b5'
    },
    n8_b4_b: {
      ch: 8, scene: 'greenhouse_night', bgm: 'danger', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你伸手覆在玻璃心上方，温热的波动顺着手心往上走。裂纹没有继续扩大，反而沿着纹路慢慢渗出几滴光，落在石台上。',
      choices: [
        { t: '接住那几滴光', next: 'n8_b5', eff: {"shard": 1} },
        { t: '叫林栀和园丁一起按住石台', next: 'n8_b4_bs', eff: {"bond": 1} }
      ]
    },
    n8_b4_bs: {
      ch: 8, scene: 'greenhouse_night', bgm: 'danger', sp: '', p: '',
      t: '三个人的手叠在石台边缘。玻璃心的跳动慢下来，温室里所有悬空的果子也跟着安静了一瞬。',
      next: 'n8_b5'
    },
    n8_b5: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '裂纹里流出一段清晰的画面：七年前的温室还没现在这么高，林栀站在中央，外婆站在她对面，地上摆着第三千颗尚未封口的玻璃果。',
      choices: [
        { t: '俯身看清画面里的细节', next: 'n8_b5_a', eff: {"shard": 1} },
        { t: '伸手替画面里的林栀披上外套', next: 'n8_b5_b', eff: {"bond": 1} }
      ]
    },
    n8_b5_a: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '画面里，林栀把校服外套脱下来叠好放在石台上，对外婆说：「如果我忘了，就把这些留给夏夏。她比我更需要知道，有人一直在等她。」',
      choices: [
        { t: '看清石台上那件外套的口袋', next: 'n8_b6', eff: {"shard": 1} },
        { t: '记住林栀说这句话时的表情', next: 'n8_b5_as', eff: {"bond": 1} }
      ]
    },
    n8_b5_as: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '', p: '',
      t: '口袋里露出一角信纸，正是你在邮局看到的那种信纸。原来那些未寄出的信，是林栀在封存前一张张写好的。',
      next: 'n8_b6'
    },
    n8_b5_b: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你的手指穿过画面，碰不到她的肩膀。林栀却像感觉到什么，回头朝你的方向看了一眼，轻轻弯起眼睛。',
      choices: [
        { t: '对着画面里的她点点头', next: 'n8_b6', eff: {"bond": 1} },
        { t: '把这一幕牢牢记在心里', next: 'n8_b5_bs', eff: {"truth": true} }
      ]
    },
    n8_b5_bs: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '', p: '',
      t: '画面停在她回头的那一瞬。你忽然明白，自己这七年不是被留在原地的人，而是被她认真道别过的人。',
      next: 'n8_b6'
    },
    n8_b6: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '画面散去后，温室安静了很久。林栀坐在石台边，脚尖悬在半空，像一个还没决定要不要落地的孩子。她说：「夏夏，如果我真的回来了，你还会认得我吗？」',
      choices: [
        { t: '告诉她，不管变成什么样都认得', next: 'n8_b6_a', eff: {"bond": 1} },
        { t: '告诉她，认不认得由她自己决定', next: 'n8_b6_b', eff: {"truth": true} }
      ]
    },
    n8_b6_a: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '「会。」你几乎没有犹豫，「你抢我冰棍、把伞往我这边偏、走路总踩水坑，这些我都记得。就算你全忘了，我也能一条一条讲给你听。」',
      choices: [
        { t: '把那些小事一件件说给她听', next: 'n8_b7', eff: {"bond": 1} },
        { t: '伸出手，等她主动握住', next: 'n8_b6_as', eff: {"bond": 1} }
      ]
    },
    n8_b6_as: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '', p: '',
      t: '林栀听着听着笑了，眼泪却掉下来。她伸出手，半透明的指尖终于碰到了你的掌心，带着一点真实的温度。',
      next: 'n8_b7'
    },
    n8_b6_b: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '「那就好。」林栀低头看着自己的手，「我不想只做别人记忆里的林栀。我想自己决定，要不要回来。」',
      choices: [
        { t: '答应尊重她的任何决定', next: 'n8_b7', eff: {"truth": true} },
        { t: '告诉她外婆也是这么想的', next: 'n8_b6_bs', eff: {"bond": 1} }
      ]
    },
    n8_b6_bs: {
      ch: 8, scene: 'greenhouse_night', bgm: 'sad', sp: '', p: '',
      t: '她把额头轻轻抵在膝盖上，声音闷闷的：「外婆那个人，嘴上说让我自己选，最后肯定还是偷偷把最坏的那个选项藏起来。」',
      next: 'n8_b7'
    },
    n8_b7: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '园丁', p: 'gardener', face: 'calm',
      t: '园丁走到墙角，那里不知何时放着一盏旧提灯。灯罩上积着薄灰，灯芯却是新的。她看着你：「你外婆以前每晚都点它。她说，灯亮着，迷路的名字才能找到门。」',
      choices: [
        { t: '接过提灯，把它点亮', next: 'n8_b7_a', eff: {"lamp": true} },
        { t: '先问园丁这盏灯为什么在这里', next: 'n8_b7_b', eff: {"truth": true} }
      ]
    },
    n8_b7_a: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '园丁', p: 'gardener', face: 'calm',
      t: '你拧开灯罩，划亮火柴。火苗在灯芯上站稳的一刻，整座温室的玻璃果都朝这边转了一下，像一群终于听见呼唤的鸟。',
      choices: [
        { t: '提着灯照向温室的每一个角落', next: 'n8_b8', eff: {"lamp": true} },
        { t: '把灯放在玻璃心旁边', next: 'n8_b7_as', eff: {"bond": 1} }
      ]
    },
    n8_b7_as: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '', p: '',
      t: '灯光扫过的地方，悬空的果子一颗颗安静下来。你看见墙角、树根、石缝里藏着许多细小的光点，那些都是还没被取回的名字。',
      next: 'n8_b8'
    },
    n8_b7_b: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '园丁', p: 'gardener', face: 'calm',
      t: '「这盏灯是你外婆的嫁妆。」园丁说，「她后来把它留在了井里，说等真正愿意接手的人来，再把灯点起来。」',
      choices: [
        { t: '问她当年为什么没点', next: 'n8_b8', eff: {"truth": true} },
        { t: '把灯罩上的灰擦干净', next: 'n8_b7_bs', eff: {"bond": 1} }
      ]
    },
    n8_b7_bs: {
      ch: 8, scene: 'greenhouse_night', bgm: 'mystery', sp: '', p: '',
      t: '灯罩内侧写着一行极小的字：「愿后来的人不用像我们一样，靠忘记才能活下去。」',
      next: 'n8_b8'
    },
    n8_b8: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '远处传来隐约的钟声，一下，两下，三下。雨点敲在玻璃穹顶上的声音渐渐稀疏，温室外面的天色开始从墨蓝转向灰白。',
      choices: [
        { t: '打开温室的大门，看看外面', next: 'n8_b8_a', eff: {"bond": 1} },
        { t: '留在温室里，把最后几颗果子检查一遍', next: 'n8_b8_b', eff: {"shard": 1} }
      ]
    },
    n8_b8_a: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '大门推开的瞬间，潮湿的晨风涌进来。你看见果园门口的碎石路上亮起一串灯笼，镇民们正三三两两朝这边走来。',
      choices: [
        { t: '朝他们挥了挥手', next: 'n8_b9', eff: {"bond": 1} },
        { t: '回头看了一眼林栀', next: 'n8_b8_as', eff: {"truth": true} }
      ]
    },
    n8_b8_as: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '', p: '',
      t: '林栀站在玻璃心旁，朝你轻轻点头。她的身影比昨夜清晰了许多，连衣服上的褶皱都能看见。',
      next: 'n8_b9'
    },
    n8_b8_b: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你逐颗检查悬空的玻璃果，发现它们的光都稳定下来。最后一颗检查完时，你发现最角落的树上还挂着一颗没被摘下的果子，上面写着你的名字。',
      choices: [
        { t: '把那颗果子取下来', next: 'n8_b9', eff: {"shard": 1} },
        { t: '先让它留在树上', next: 'n8_b8_bs', eff: {"bond": 1} }
      ]
    },
    n8_b8_bs: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '', p: '',
      t: '果子在枝头轻轻晃了晃，像在说「不急」。你朝它笑了笑，转身准备去开温室的门。',
      next: 'n8_b9'
    },
    n8_b9: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '镇民们的灯笼在温室门外排成一条暖色的河。王婶、老邮差、还有几张你叫不出名字的脸，都安静地站在雨后的雾气里。',
      choices: [
        { t: '推开温室大门，迎接他们', next: 'n8_b9_a', eff: {"bond": 1} },
        { t: '先回头对林栀和园丁说一声「我去了」', next: 'n8_b9_b', eff: {"lamp": true} }
      ]
    },
    n8_b9_a: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '门开了。灯光从温室里流出去，和门外的灯笼接在一起。人群里有人轻轻吸了口气，像终于看见了某件找了很久的东西。',
      choices: [
        { t: '站到门口，请他们进来', next: 'n9_intro', eff: {"bond": 1} },
        { t: '让开半步，把温室的路让出来', next: 'n8_b9_as', eff: {"shard": 1} }
      ]
    },
    n8_b9_as: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '', p: '',
      t: '温室里所有玻璃果同时亮了一下，光顺着地面铺到每个人脚边。有人小声说：「我想起来了，这是我娘最喜欢的那盏灯。」',
      next: 'n9_intro'
    },
    n8_b9_b: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '林栀抬起手，隔着玻璃心朝你挥了挥。园丁把剪刀放在石台边，低声说：「去吧。这一夜，该由你来收尾了。」',
      choices: [
        { t: '深吸一口气，走出温室', next: 'n9_intro', eff: {"lamp": true} },
        { t: '最后看了一眼玻璃心', next: 'n8_b9_bs', eff: {"truth": true} }
      ]
    },
    n8_b9_bs: {
      ch: 8, scene: 'greenhouse_night', bgm: 'dawn', sp: '', p: '',
      t: '玻璃心的裂纹里不再漏出刺眼的光，而是像水波一样缓慢起伏，仿佛在等待黎明前的最后一次选择。',
      next: 'n9_intro'
    },
    n9_intro: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '', p: '',
      t: '天快亮了，雨声细成一层雾。果园门口聚起十九盏灯笼，镇民们安静地站在晨雾里；园丁把长剪递给石台边的人。这是雨停之前的最后一个清晨。',
      next: 'n9_b1'
    },
    n9_b1: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '果园门口的灯笼越聚越多。王婶端着一碗热豆腐站在最前面，老邮差背着那只旧邮袋，还有一个你只在地窖标签上见过的老人。没有人催促，大家都在等你先开口。',
      choices: [
        { t: '先请他们在石阶上坐下', next: 'n9_b1_a', eff: {"bond": 1} },
        { t: '问他们今天来是想取回什么', next: 'n9_b1_b', eff: {"truth": true} }
      ]
    },
    n9_b1_a: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '王婶把豆腐放在石阶上，招呼大家挨着坐下。湿漉漉的晨雾里，十九盏灯笼并排放在脚边，像一小片落在地上的星星。',
      choices: [
        { t: '把账本摊开，念出第一个名字', next: 'n9_b2', eff: {"truth": true} },
        { t: '先给每个人倒一杯热茶', next: 'n9_b1_as', eff: {"bond": 1} }
      ]
    },
    n9_b1_as: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '', p: '',
      t: '你念出「张婶」两个字时，人群里一个头发花白的女人猛地抬起头。她捂着嘴，眼泪一下子涌出来：「是我男人的声音……我好像听见他在叫我。」',
      next: 'n9_b2'
    },
    n9_b1_b: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '「我想把老伴的声音要回来。」那位老人第一个开口，「她走的时候我没来得及听完她最后一句。总得让我听完整。」',
      choices: [
        { t: '答应帮他找回那段声音', next: 'n9_b2', eff: {"bond": 1} },
        { t: '先把他的请求记进账本', next: 'n9_b1_bs', eff: {"shard": 1} }
      ]
    },
    n9_b1_bs: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '', p: '',
      t: '你在账本空白页写下他的请求，墨迹渗进纸纹。老人看着你落笔，像终于放下了一件背了很久很重的东西。',
      next: 'n9_b2'
    },
    n9_b2: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '园丁', p: 'gardener', face: 'calm',
      t: '园丁从温室门边拿起那把长剪，走到你面前。她把剪刀倒转过来，刀柄朝你，像在交接一件用了很多年的旧物。',
      choices: [
        { t: '伸手接过长剪', next: 'n9_b2_a', eff: {"bond": 1} },
        { t: '问她这把剪刀意味着什么', next: 'n9_b2_b', eff: {"truth": true} }
      ]
    },
    n9_b2_a: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '园丁', p: 'gardener', face: 'calm',
      t: '剪刀入手的重量比想象中沉。柄上缠着的旧布已经被手心磨得发亮，上面还能看见外婆用针尖刻的两个小字：「守夜」。',
      choices: [
        { t: '把剪刀别在腰间', next: 'n9_b3', eff: {"bond": 1} },
        { t: '先低头摸了摸刀柄上的刻字', next: 'n9_b2_as', eff: {"shard": 1} }
      ]
    },
    n9_b2_as: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '', p: '',
      t: '刀柄上的布条松了一点，里面夹着一张更小的纸条：「剪刀剪的不是枝，是舍不得。」',
      next: 'n9_b3'
    },
    n9_b2_b: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '园丁', p: 'gardener', face: 'calm',
      t: '园丁看着剪刀沉默了一会儿：「外婆说，守园人不是守着果子，是守着那些还没准备好告别的人。拿着它，就得替他们多等一会儿。」',
      choices: [
        { t: '告诉她我愿意等', next: 'n9_b3', eff: {"bond": 1} },
        { t: '问她当年接过剪刀时怎么想', next: 'n9_b2_bs', eff: {"truth": true} }
      ]
    },
    n9_b2_bs: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '', p: '',
      t: '「我以为自己只接一晚。」园丁笑了一下，笑容很淡，「结果一守就是七年。不过现在想想，也不算太坏。」',
      next: 'n9_b3'
    },
    n9_b3: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '王婶', p: '', face: 'calm',
      t: '镇民们围到账本前，却没有人伸手去抢。他们低声商量着，有人想立刻把记忆取回，有人说怕自己承受不住，还有人只是安静地看着果园里的灯。',
      choices: [
        { t: '告诉他们可以慢慢来', next: 'n9_b3_a', eff: {"bond": 1} },
        { t: '请他们自己决定顺序与方式', next: 'n9_b3_b', eff: {"truth": true} }
      ]
    },
    n9_b3_a: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '王婶', p: '', face: 'calm',
      t: '「不用急。」你把账本合上，「果园不会跑，灯也会一直亮着。你们想什么时候来取，就什么时候来。」',
      choices: [
        { t: '把账本递给王婶保管', next: 'n9_b4', eff: {"bond": 1} },
        { t: '先帮那位老人找他的玻璃果', next: 'n9_b3_as', eff: {"truth": true} }
      ]
    },
    n9_b3_as: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '', p: '',
      t: '王婶接过账本时手有些抖，却抱得很稳：「我替你外婆看着。等她回来问起，我就说，夏夏把账记得很清楚。」',
      next: 'n9_b4'
    },
    n9_b3_b: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '王婶', p: '', face: 'calm',
      t: '镇民们一个个走上前报出名字，你按着地窖标签替他们找出对应的玻璃果。果实落在手里的那一刻，有人哭，有人笑，有人只是长长舒了一口气。',
      choices: [
        { t: '把每一颗果子都核对清楚', next: 'n9_b4', eff: {"shard": 1} },
        { t: '在他们取回记忆时陪在旁边', next: 'n9_b3_bs', eff: {"bond": 1} }
      ]
    },
    n9_b3_bs: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '', p: '',
      t: '温室里的光顺着树根流到每个人脚下。你听见许多声音叠在一起：碗筷声、笑声、训斥声、还有很轻的「回来啦」。',
      next: 'n9_b4'
    },
    n9_b4: {
      ch: 9, scene: 'orchard_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'calm',
      t: '林栀站在温室门口，晨光穿过她的肩膀，在门槛上投下一道很淡的影子。她低头看着自己的手，手指已经能稳稳地握住门框。',
      choices: [
        { t: '走过去握住她的手', next: 'n9_b4_a', eff: {"bond": 1} },
        { t: '停在原地，让她自己走过来', next: 'n9_b4_b', eff: {"truth": true} }
      ]
    },
    n9_b4_a: {
      ch: 9, scene: 'orchard_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'calm',
      t: '她的手不再冰凉，掌心有很轻的温度。林栀低头看了看交握的手，轻声说：「好像真的能碰到了。」',
      choices: [
        { t: '告诉她，这次不会再松开', next: 'n9_b5', eff: {"bond": 1} },
        { t: '与她一起看向门外的灯河', next: 'n9_b4_as', eff: {"truth": true} }
      ]
    },
    n9_b4_as: {
      ch: 9, scene: 'orchard_rain', bgm: 'sad', sp: '', p: '',
      t: '门外的镇民安静下来，有人悄悄抹了抹眼角。林栀抬眼望过去，像在认一张张久违的面孔。',
      next: 'n9_b5'
    },
    n9_b4_b: {
      ch: 9, scene: 'orchard_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'calm',
      t: '林栀松开扶着门框的手，一步一步朝你走来。她的脚步落在湿润的石板上，留下浅浅的水痕，却没有再被雨冲散。',
      choices: [
        { t: '张开手臂等她走近', next: 'n9_b5', eff: {"bond": 1} },
        { t: '侧过身，把路让给她自己选', next: 'n9_b4_bs', eff: {"truth": true} }
      ]
    },
    n9_b4_bs: {
      ch: 9, scene: 'orchard_rain', bgm: 'sad', sp: '', p: '',
      t: '她走到你面前停下，仰起脸笑了：「夏夏，我回来了。」这句话很轻，却比整个雨夜的雷声都清楚。',
      next: 'n9_b5'
    },
    n9_b5: {
      ch: 9, scene: 'greenhouse_night', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '石台上的玻璃心发出最后一次明亮的跳动。裂纹没有继续扩大，光从纹路里慢慢退回去，像潮水退回大海，留下一层薄薄的盐霜。',
      choices: [
        { t: '把最后几枚记忆碎片放回石台', next: 'n9_b5_a', eff: {"shard": 1} },
        { t: '静静地听玻璃心里传出的声音', next: 'n9_b5_b', eff: {"truth": true} }
      ]
    },
    n9_b5_a: {
      ch: 9, scene: 'greenhouse_night', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你把一路收集的碎片一颗颗摆在玻璃心周围。它们拼成一个不完整的圆，缺口正好对着你的方向，像在等你决定要把什么放进去。',
      choices: [
        { t: '把手掌覆在缺口上', next: 'n9_b6', eff: {"bond": 1} },
        { t: '先数清所有碎片是否齐全', next: 'n9_b5_as', eff: {"shard": 1} }
      ]
    },
    n9_b5_as: {
      ch: 9, scene: 'greenhouse_night', bgm: 'dawn', sp: '', p: '',
      t: '掌心下传来温热的脉动，像另一颗心脏隔着玻璃与你同步。你闭上眼睛，听见里面有很多人在轻轻呼吸。',
      next: 'n9_b6'
    },
    n9_b5_b: {
      ch: 9, scene: 'greenhouse_night', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '玻璃心里的声音不再是杂乱的雨声，而是一段段清晰的日常：有人在门口喊孩子吃饭，有人在井边打水，有人在灯下补一件旧衣服。',
      choices: [
        { t: '把这段声音记在心里', next: 'n9_b6', eff: {"bond": 1} },
        { t: '问自己是否准备好把它们还回去', next: 'n9_b5_bs', eff: {"truth": true} }
      ]
    },
    n9_b5_bs: {
      ch: 9, scene: 'greenhouse_night', bgm: 'dawn', sp: '', p: '',
      t: '答案是：不能替所有人决定，但可以让每一条路都亮着。你睁开眼，温室里的光已经柔和得像清晨。',
      next: 'n9_b6'
    },
    n9_b6: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '沈砚秋', p: 'qiu', face: 'calm',
      t: '果园里忽然响起外婆的声音，像是从每一颗玻璃果里同时传来：「夏夏，果园从来不是牢笼。它只是让那些还没准备好告别的人，有一个地方可以先放一放。」',
      choices: [
        { t: '对着果园回答她「我明白了」', next: 'n9_b6_a', eff: {"truth": true} },
        { t: '安静听完，不打断她', next: 'n9_b6_b', eff: {"bond": 1} }
      ]
    },
    n9_b6_a: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '沈砚秋', p: 'qiu', face: 'calm',
      t: '「我明白了。」你说，「记忆不是债，名字也不是用来抵账的。等大家准备好了，我会把灯留在这里，等他们自己来取。」',
      choices: [
        { t: '把这句话也记进账本', next: 'n9_b7', eff: {"truth": true} },
        { t: '抬头看向每一颗亮着的玻璃果', next: 'n9_b6_as', eff: {"lamp": true} }
      ]
    },
    n9_b6_as: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '', p: '',
      t: '账本最后一页的空白处慢慢浮出一行淡淡的字，是外婆的笔迹：「那就好。剩下的，交给你了。」',
      next: 'n9_b7'
    },
    n9_b6_b: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '沈砚秋', p: 'qiu', face: 'calm',
      t: '外婆的声音很轻，像雨滴落在玻璃上：「别学我把自己也装进果子里。你还有很长的一生，要去淋别的雨，看别的天亮。」',
      choices: [
        { t: '答应她，会好好过自己的生活', next: 'n9_b7', eff: {"bond": 1} },
        { t: '问她还有什么没说完的话', next: 'n9_b6_bs', eff: {"truth": true} }
      ]
    },
    n9_b6_bs: {
      ch: 9, scene: 'orchard_rain', bgm: 'mystery', sp: '', p: '',
      t: '「没有了。」外婆笑了一声，「账本记了三十年，今天终于可以空一页了。」',
      next: 'n9_b7'
    },
    n9_b7: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '雨丝变得细不可闻。山路方向隐约传来车轮碾过石子的声音，像是镇外的班车终于通了。有人回头望了一眼，又转回来看着你。',
      choices: [
        { t: '去路口看看班车的情况', next: 'n9_b7_a', eff: {"bond": 1} },
        { t: '留在果园里，把灯一盏盏点亮', next: 'n9_b7_b', eff: {"lamp": true} }
      ]
    },
    n9_b7_a: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你跑到路口时，班车正停在雾里，车灯在湿漉漉的路面上拖出两道光。司机探出头问：「雾岭镇？今天路通了。」',
      choices: [
        { t: '向司机挥挥手，请他稍等一会儿', next: 'n9_b8', eff: {"bond": 1} },
        { t: '问司机今天是否还愿意载客', next: 'n9_b7_as', eff: {"bond": 1} }
      ]
    },
    n9_b7_as: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '', p: '',
      t: '车没有开走。你站在路口，忽然想起七年前自己也是坐这趟班车离开的，那时候以为再也不会回来。',
      next: 'n9_b8'
    },
    n9_b7_b: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你沿着温室的墙把旧灯一盏盏点亮。每亮一盏，就有一片玻璃树跟着亮起来，整座果园像在慢慢苏醒。',
      choices: [
        { t: '把最后一盏灯挂在老井旁', next: 'n9_b8', eff: {"lamp": true} },
        { t: '退后几步，看整座果园的灯', next: 'n9_b7_bs', eff: {"truth": true} }
      ]
    },
    n9_b7_bs: {
      ch: 9, scene: 'orchard_rain', bgm: 'calm', sp: '', p: '',
      t: '十九盏灯连成一条暖色的河，从温室一直流到老井，又从老井流回镇口，像把整个雾岭镇重新连在了一起。',
      next: 'n9_b8'
    },
    n9_b8: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '王婶', p: '', face: 'smile',
      t: '王婶把最后一块热豆腐放进你手里，老邮差把一封贴好邮票的信塞进你的外套口袋：「这封是替你外婆寄的，收件人写的是你。」',
      choices: [
        { t: '当面接过信和豆腐', next: 'n9_b8_a', eff: {"bond": 1} },
        { t: '请老邮差把信念给你听', next: 'n9_b8_b', eff: {"truth": true} }
      ]
    },
    n9_b8_a: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '王婶', p: '', face: 'smile',
      t: '信封上只有你的名字，字迹是外婆的。老邮差说，这是她去世前一周交到邮局的，反复叮嘱「等夏夏回来再给」。',
      choices: [
        { t: '把信贴胸口收好', next: 'n9_b9', eff: {"bond": 1} },
        { t: '先问老邮差外婆还说了什么', next: 'n9_b8_as', eff: {"truth": true} }
      ]
    },
    n9_b8_as: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '', p: '',
      t: '老邮差想了想：「她说，如果那丫头回来时还在下雨，就把信给她；如果雨停了，就让她自己决定要不要看。」',
      next: 'n9_b9'
    },
    n9_b8_b: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '王婶', p: '', face: 'smile',
      t: '老邮差拆开信，念得很慢：「夏夏，外婆这辈子记了很多人的事，却没好好记住怎么跟你说再见。果园留给你，怎么处置都由你。只希望你以后下雨的时候，还有地方可以去。」',
      choices: [
        { t: '听完，把信接过来', next: 'n9_b9', eff: {"bond": 1} },
        { t: '请老邮差把信收好，等自己准备好再看', next: 'n9_b8_bs', eff: {"truth": true} }
      ]
    },
    n9_b8_bs: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '', p: '',
      t: '老邮差把信重新折好，放回你手心，拍了拍你的手背：「拿着吧。你外婆的字写得比我还工整，浪费了可惜。」',
      next: 'n9_b9'
    },
    n9_b9: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '天边第一道金光越过山脊，落在温室的玻璃穹顶上。雨彻底停了。镇民们提着灯笼站在果园里，林栀站在温室门口，园丁站在石台旁，所有人都在等你做最后的决定。',
      choices: [
        { t: '把所有人请到温室中央', next: 'n9_b9_a', eff: {"bond": 1} },
        { t: '先独自绕着果园走一圈', next: 'n9_b9_b', eff: {"truth": true} }
      ]
    },
    n9_b9_a: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '温室里挤满了人，却没有一点嘈杂。玻璃果在他们头顶轻轻浮动，像一群终于愿意落回枝头的鸟。',
      choices: [
        { t: '站在石台前，把账本放在玻璃心旁', next: 'c5_intro', eff: {"bond": 1} },
        { t: '先数一数在场每个人的名字', next: 'n9_b9_as', eff: {"shard": 1} }
      ]
    },
    n9_b9_as: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '', p: '',
      t: '账本、旧灯、长剪和玻璃心并排摆在石台上，像一个完整的句号，也像一个还没落笔的开头。',
      next: 'c5_intro'
    },
    n9_b9_b: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '你沿着果园的小路慢慢走了一圈。每棵树都在晨光里滴着水，树下的泥土带着新翻过的气息。你想起自己第一次走进这里时的样子。',
      choices: [
        { t: '在每棵树下停一停', next: 'c5_intro', eff: {"bond": 1} },
        { t: '抬头看树梢最后几颗果子', next: 'n9_b9_bs', eff: {"shard": 1} }
      ]
    },
    n9_b9_bs: {
      ch: 9, scene: 'orchard_rain', bgm: 'dawn', sp: '', p: '',
      t: '回到温室门口时，晨光已经铺满整座果园。你深吸一口气，推开了那扇等待了整夜的门。',
      next: 'c5_intro'
    },

    // ───────────────────────── 第十章 · 晨雾散场 ─────────────────────────
    c5_intro: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: '',
      t: '天边开始发白。雨还在下，却已经不像夜里那样凶狠。果园里所有玻璃果同时亮起，把整座温室照得像一只透明的灯笼。',
      next: 'c5_b1'
    },
    c5_b1: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: '',
      t: '光从每一颗果子里流出来，带着细碎的人声：有人在笑，有人在道别，有人只是轻轻叹了一口气。你站在温室门口，忽然不知道先听哪一边。',
      choices: [
        { t: '静下心，听果园里所有的声音', next: 'c5_b1_a', eff: { bond: 1 } },
        { t: '沿着光最亮的方向寻找出口', next: 'c5_b1_b', eff: { shard: 1 } }
      ]
    },
    c5_b1_a: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'calm',
      t: '无数声音里，你听见林栀在很远的地方说：「夏夏，别替我决定。你只要记得，我是自己走进来的。」',
      choices: [
        { t: '听清林栀留在风里的那句话', next: 'c5_b2', eff: { shard: 1 } },
        { t: '把听到的名字一一记下', next: 'c5_b1_as', eff: { bond: 1 } }
      ]
    },
    c5_b1_as: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: '',
      t: '王婶、老邮差、小学的钟表匠……你记下的每一个名字，都对应果园里一颗渐渐安静下来的玻璃果。',
      next: 'c5_b2'
    },
    c5_b1_b: {
      ch: 10, scene: 'dawn_rain', bgm: 'mystery', sp: '', p: '',
      t: '光从四面向标本室上方汇聚，像一条倒流的河。你逆着光走，脚下的水洼映出一张张模糊的脸。',
      choices: [
        { t: '发现光从标本室上方汇聚', next: 'c5_b2', eff: { shard: 1 } },
        { t: '顺着光找到温室最深处', next: 'c5_b1_bs', eff: { bond: 1 } }
      ]
    },
    c5_b1_bs: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: '',
      t: '温室最深处，林栀的玻璃果悬在石台上方，果皮上凝结着一层细小的水珠。你伸手接住一滴，掌心竟传来清楚的温度。',
      next: 'c5_b2'
    },
    c5_b2: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'sad',
      t: '林栀的半透明身影在石台另一侧显现。她看着你，又看看自己几乎透明的手，轻声问：「如果我现在想起来了，后会无期，你会怪我吗？」',
      choices: [
        { t: '相信她，把收集到的碎片交给她看', next: 'c5_b2_a', eff: { bond: 1 } },
        { t: '质问外婆到底对镇民做了什么', next: 'c5_b2_b', eff: { shard: 1 } }
      ]
    },
    c5_b2_a: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'smile',
      t: '她低头看着你掌心的碎片，眼里的光一点点聚拢。「原来我一直记得，只是不敢承认自己选择了忘记。」',
      choices: [
        { t: '听她讲完第三千颗果子的来历', next: 'c5_b3', eff: { truth: true } },
        { t: '握住她几乎透明的手', next: 'c5_b2_as', eff: { bond: 1 } }
      ]
    },
    c5_b2_as: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '林栀', p: 'lin', face: 'smile',
      t: '她的手终于有了实感。七年前那个雨夜，她也是这样握住你的手，说完「等我回来」之后，转身走进了温室。',
      next: 'c5_b3'
    },
    c5_b2_b: {
      ch: 10, scene: 'dawn_rain', bgm: 'tense', sp: '林栀', p: 'lin', face: 'sad',
      t: '「你外婆没有害人。」她摇头，「镇民承受不住的记忆，由他们自己签字交给她保管。她只是……把我也算进了保管名单。」',
      choices: [
        { t: '追问外婆留下果园的真正目的', next: 'c5_b3', eff: { truth: true } },
        { t: '检查残影身后的玻璃树根', next: 'c5_b2_bs', eff: { shard: 1 } }
      ]
    },
    c5_b2_bs: {
      ch: 10, scene: 'dawn_rain', bgm: 'mystery', sp: '', p: '',
      t: '树根盘成一个环，环里封着外婆最后的笔记：「记果园不是牢笼，是给人一次重新选择的机会。包括我自己。」',
      next: 'c5_b3'
    },
    c5_b3: {
      ch: 10, scene: 'dawn_rain', bgm: 'mystery', sp: '', p: '',
      t: '石台旁的树洞里塞着一只防水信封，封口是外婆的笔迹：「给夏夏。等你决定怎么处理第三千颗的时候再拆。」',
      choices: [
        { t: '拆开外婆留在树洞里的信', next: 'c5_b3_a', eff: { truth: true } },
        { t: '把信原样放回，先去准备应对天亮', next: 'c5_b3_b', eff: { shard: 1 } }
      ]
    },
    c5_b3_a: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '沈砚秋', p: 'qiu', face: 'calm',
      t: '信里只有三行字：「果子留不住人。钥匙能开所有暗门。灯亮着的时候，她才看得见回家的路。」',
      choices: [
        { t: '读到最后一行，把信折好', next: 'c5_b4', eff: { bond: 1 } },
        { t: '把信里提到的钥匙位置记下', next: 'c5_b3_as', eff: { shard: 1 } }
      ]
    },
    c5_b3_as: {
      ch: 10, scene: 'dawn_rain', bgm: 'mystery', sp: '', p: '',
      t: '信纸背面画着一张小小的温室平面图，标本室门框、工具柜底层、后墙暗格都被画了圈——那些地方，你或许已经去过，或许还留着什么。',
      next: 'c5_b4'
    },
    c5_b3_b: {
      ch: 10, scene: 'dawn_rain', bgm: 'tense', sp: '', p: '',
      t: '你把信重新塞回树洞，拍了拍上面的青苔。转身时，所有玻璃果的光又暗了一分，像有人在倒数。',
      choices: [
        { t: '检查温室里所有玻璃果的状态', next: 'c5_b4', eff: { shard: 1 } },
        { t: '把能用的灯都点亮', next: 'c5_b3_bs', eff: { bond: 1 } }
      ]
    },
    c5_b3_bs: {
      ch: 10, scene: 'dawn_rain', bgm: 'hope', sp: '', p: '',
      t: '墙上的旧提灯、工作台上的小台灯、走廊尽头的灯串一盏盏亮起。光照到哪里，哪里的玻璃果就安静下来。',
      next: 'c5_b4'
    },
    c5_b4: {
      ch: 10, scene: 'dawn_rain', bgm: 'danger', sp: '', p: '',
      t: '暴雨在黎明前最后一次加强。玻璃心的裂纹已经爬满表面，光像细小的雨从里面落下来。你只有几分钟做最后的准备。',
      choices: [
        { t: '把玻璃心捧到温室中央的石台上', next: 'c5_b4_a', eff: { bond: 1 } },
        { t: '去检查温室大门是否还能打开', next: 'c5_b4_b', eff: { shard: 1 } }
      ]
    },
    c5_b4_a: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '沈夏', p: 'xia', face: 'calm',
      t: '玻璃心落在石台上，发出很轻的一声响，像一颗终于放回盒子里的珠子。周围的玻璃果一起低鸣，仿佛在等你说出决定。',
      choices: [
        { t: '最后看一眼林栀的玻璃果', next: 'c5_final', eff: { bond: 1 } },
        { t: '把散落的记忆碎片收进口袋', next: 'c5_b4_as', eff: { shard: 1 } }
      ]
    },
    c5_b4_as: {
      ch: 10, scene: 'dawn_rain', bgm: 'mystery', sp: '', p: '',
      t: '碎片在你掌心拼成一个不完整的圆，缺口处正好能放进一颗玻璃心。你忽然明白外婆为什么把钥匙做成两把，一把开锁，一把开人。',
      next: 'c5_final'
    },
    c5_b4_b: {
      ch: 10, scene: 'dawn_rain', bgm: 'tense', sp: '', p: '',
      t: '大门被雨水泡得发胀，但门轴还能转动。你推出一道缝，雨气混着泥土味涌进来，外面是雾岭镇灰蓝色的清晨。',
      choices: [
        { t: '推了推门，确认它还能向外打开', next: 'c5_final', eff: { bond: 1 } },
        { t: '在门后发现外婆的旧外套', next: 'c5_b4_bs', eff: { shard: 1 } }
      ]
    },
    c5_b4_bs: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: '',
      t: '外套口袋里有一张旧照片：外婆抱着年幼的你，旁边站着扎小辫的林栀，三个人都笑得很开心。',
      next: 'c5_final'
    },
    c5_final: {
      ch: 10, scene: 'dawn_rain', bgm: 'dawn', sp: '沈夏', p: 'xia', face: 'calm',
      t: '天光从玻璃穹顶落下来，照在石台上的玻璃心上。林栀的残影站在光里，安静地等着你。雨声渐渐小了，你必须在晨曦完全到来前作出最后的决定。',
      choices: [
        { t: '握住玻璃心，把记忆还给果园', next: 'c5_route_heart' },
        { t: '把剩下的记忆碎片交给林栀', next: 'c5_route_give' },
        { t: '点燃温室，让一切随夜雨烧尽', next: 'c5_route_burn' },
        { t: '推门离开雾岭，不再回头', next: 'c5_route_leave' },
        { t: '叫出园丁藏在玻璃后的真名', next: 'c5_route_name', req: { truth: true } },
        { t: '摘下最亮的一颗玻璃果，独自带走', next: 'c5_route_take' },
        { t: '把玻璃心沉入果园老井', next: 'c5_route_well' },
        { t: '提灯照向树根，把名字念回去', next: 'c5_route_roots' },
        { t: '把外婆的账本摊开给镇民看', next: 'c5_route_people' },
        { t: '在雨停前离开果园，什么也不改变', next: 'end_last_orchard' }
      ]
    },
    c5_route_heart: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: '',
      t: '【心之去向】你把手覆在玻璃心上。',
      branch: [
        { if: { shard: { gte: 4 }, key: true, truth: true, bond: { gte: 2 } }, next: 'end_true_dawn' },
        { if: { shard: { gte: 4 }, truth: false }, next: 'end_glass_heart' },
        { if: { truth: true, key: true }, next: 'end_new_gardener' },
        { if: { truth: true, shard: { gte: 2 } }, next: 'end_echo_name' }
      ],
      else: 'end_endless_rain'
    },
    c5_route_give: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: '',
      t: '【交予碎片】你把掌心的光轻轻推向林栀。',
      branch: [
        { if: { key: true, bond: { gte: 3 } }, next: 'end_sister_return' },
        { if: { key: true, bond: { lte: 1 } }, next: 'end_silent_orchard' }
      ],
      else: 'end_morning_leave'
    },
    c5_route_burn: {
      ch: 10, scene: 'dawn', bgm: 'danger', sp: '', p: '',
      t: '【点燃温室】你摸出了口袋里的旧打火机。',
      branch: [
        { if: { key: true }, next: 'end_ash_garden' }
      ],
      else: 'end_endless_rain'
    },
    c5_route_leave: {
      ch: 10, scene: 'dawn', bgm: 'calm', sp: '', p: '',
      t: '【转身离开】你向温室大门走去。',
      branch: [
        { if: { bond: { gte: 2 } }, next: 'end_morning_leave' }
      ],
      else: 'end_leave_fog'
    },
    c5_route_name: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: '',
      t: '【唤出真名】你对着玻璃后的影子喊出了那个名字。',
      branch: [
        { if: { key: true }, next: 'end_new_gardener' }
      ],
      else: 'end_echo_name'
    },
    c5_route_take: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: '',
      t: '【摘果带走】你伸手摘下那颗最亮的果子。',
      branch: [
        { if: { shard: { lte: 2 } }, next: 'end_silent_orchard' }
      ],
      else: 'end_leave_fog'
    },

    c5_route_well: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: '',
      t: '【沉入老井】你捧着玻璃心走到老井边。',
      branch: [
        { if: { truth: true, lamp: true, shard: { gte: 3 }, bond: { gte: 2 } }, next: 'end_moon_garden' },
        { if: { truth: true, shard: { gte: 2 } }, next: 'end_fading_ink' }
      ],
      else: 'end_last_orchard'
    },
    c5_route_roots: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: '',
      t: '【提灯照根】你提起旧灯，让光沿着玻璃树根一路淌下去。',
      branch: [
        { if: { truth: true, lamp: true, key: true }, next: 'end_paper_lantern' },
        { if: { lamp: true }, next: 'end_fading_ink' }
      ],
      else: 'end_last_orchard'
    },
    c5_route_people: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: '',
      t: '【摊开账本】你把账本翻到第一页，念出第一个名字。',
      branch: [
        { if: { truth: true, lamp: true, bond: { gte: 1 } }, next: 'end_paper_lantern' },
        { if: { truth: true }, next: 'end_fading_ink' }
      ],
      else: 'end_last_orchard'
    },

    // ───────────────────────── 结局节点 ─────────────────────────
    end_true_dawn: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: 'lin', face: 'smile', ending: 'true_dawn',
      t: '你握紧玻璃心，也握紧了从碎片里拼回的每一段雨夜。钥匙在掌心发烫，林栀的名字终于不再只是玻璃上的刻痕。晨雾散开时，果园里的光顺着玻璃穹顶升上天空，像一场迟到了七年的日出。林栀站在门口，第一次真正地对你笑：「夏夏，这次换我记得你。」玻璃果一颗颗变得透明，果园在晨光里褪成一面普通的玻璃墙，镇上的雨也停了。'
    },
    end_glass_heart: {
      ch: 10, scene: 'dawn', bgm: 'ending', sp: '', p: 'xia', face: 'calm', ending: 'glass_heart',
      t: '你把手覆在玻璃心上，四散的碎片在掌心重新拼合。光芒温柔地包住整座温室，却始终没有照见园丁帽檐下的那张脸。从此果园多了一颗最完美的玻璃标本，雨夜再没有人记得林栀。你成了新的守园人，每天擦拭那些发亮的果子，像擦拭一面照不出自己的镜子。'
    },
    end_sister_return: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: 'lin', face: 'smile', ending: 'sister_return',
      t: '你把碎片连同铜钥匙一起放进林栀掌心。她低头看着钥匙柄上的「夏」字，眼泪落在玻璃上，却没有碎。七年前那个雨夜终于有了另一种结尾：她想起了自己的名字，也想起了你在校门口等她的每一个黄昏。第一缕阳光越过屋檐时，她轻轻抱了你一下，然后像所有真正的告别一样，转身走进了清晨。'
    },
    end_ash_garden: {
      ch: 10, scene: 'dawn_rain', bgm: 'danger', sp: '', p: '', ending: 'ash_garden',
      t: '铜钥匙打开了温室所有暗门，也点燃了堆在角落的旧图纸。火焰顺着玻璃穹顶蔓延，像一场被允许落下的暴雨。镇民们失去了一部分被删去的记忆，也失去了一部分疼痛；没有人再在雨夜发光，也没有人再提起玻璃果园。你站在灰烬里，听见自己终于松了一口气。'
    },
    end_new_gardener: {
      ch: 10, scene: 'dawn', bgm: 'ending', sp: '', p: 'gardener', face: 'calm', ending: 'new_gardener',
      t: '你识破了真相，也拿到过打开标本室的钥匙，却没能把足够的碎片和信任交到林栀手里。玻璃心在天亮时安静下来，园丁把长剪递给你，手指擦过你的掌心，冰凉得像一块玻璃。「总得有人守夜。」她说。从那天起，雨夜的雾岭镇又多了一个沉默的影子。'
    },
    end_echo_name: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: 'lin', face: 'sad', ending: 'echo_name',
      t: '你叫出了藏在玻璃后的真名。林栀的残影停了一瞬，像被这个名字从很深的雨里拉回来。可没有钥匙打开标本室，也没有足够的记忆为她拼出一条离开的路。她的声音留在果园的回声里，一遍遍重复着自己的名字；每一场雨落下，你都能听见她在很远的地方答一声「我在」。'
    },
    end_morning_leave: {
      ch: 10, scene: 'dawn', bgm: 'hope', sp: '', p: 'xia', face: 'smile', ending: 'morning_leave',
      t: '你推开门，清晨的风带着泥土和青草的味道。果园在身后慢慢暗下去，像一盏被晨光接替的路灯。你带走了一些记忆，也放下了一些；雾岭镇在背后缩成一片灰白的屋顶。公路很长，但这一次，你知道自己为什么出发，也知道自己会记得回来。'
    },
    end_leave_fog: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: '', ending: 'leave_fog',
      t: '你推门走进晨雾，没有回头。温室的灯在身后一盏盏熄灭，玻璃果的光也跟着沉下去，像从来没有亮过。走到镇口时，你忽然发现自己记不清林栀的脸，也记不清自己为什么回来过。雨又落下来，你拉紧外套，沿着来时的路离开了雾岭。'
    },
    end_silent_orchard: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: '', ending: 'silent_orchard',
      t: '你选择了沉默，或者把碎片交给了并不认识你的人。玻璃心在手心里慢慢变凉，光退回果子深处，像潮水退回海面。雨又下了一整年，雾岭镇没有人再提起林栀，也没有人再走进果园。只有工具间的旧抽屉里，多了一张没有寄出的明信片。'
    },
    end_endless_rain: {
      ch: 10, scene: 'dawn_rain', bgm: 'danger', sp: '', p: 'gardener', face: 'stern', ending: 'endless_rain',
      t: '玻璃心在你掌心黯淡下去，裂纹没有愈合，反而把光吸得更深。暴雨重新压下来，淹没了温室的石阶；记忆像倒流的河水退回每一颗果子。园丁重新坐回雨里，把帽子压低了一点，等待下一个七年。雾岭镇的清晨没有到来。'
    },
    end_moon_garden: {
      ch: 10, scene: 'dawn', bgm: 'dawn', sp: '', p: 'lin', face: 'smile', ending: 'moon_garden',
      t: '你把玻璃心轻轻放进老井。井水没有溅起水花，反而托起一轮属于井底的月亮。提灯的光沿着井壁往上爬，照见每一颗玻璃果里的名字：王婶的阿远、老邮差未寄出的信、外婆记了三十年的那半页账。所有名字都回到主人梦里，果园在晨光里安静下来，只剩老井上方的月光久久不散。'
    },
    end_paper_lantern: {
      ch: 10, scene: 'dawn', bgm: 'hope', sp: '', p: 'gardener', face: 'smile', ending: 'paper_lantern',
      t: '旧提灯挂在温室门口，灯光顺着树根流遍整座果园。你站在石台旁，把账本上的名字一个一个念回去：有人哭着应了一声，有人笑着摆了摆手，有人终于记起自己为什么在雨夜点灯。林栀和园丁在灯下慢慢合成一个完整的影子，朝你伸出手。玻璃心化成一只纸灯，从此夜夜长明。'
    },
    end_fading_ink: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: 'xia', face: 'sad', ending: 'fading_ink',
      t: '你试着把名字念完，可有些字已经在账本上淡得看不清了。玻璃心的裂纹慢慢合拢，果园的光退回果子深处。林栀站在晨雾里看了你很久，最后轻轻说了句「没关系」，身影便像墨迹一样散进水汽里。你合上账本离开雾岭，知道有些故事只能记住一半，但那也算记得。'
    },
    end_last_orchard: {
      ch: 10, scene: 'dawn_rain', bgm: 'sad', sp: '', p: '', ending: 'last_orchard',
      t: '你终究没有回头。晨雾漫过果园，玻璃树一棵棵退回黑暗里，门口的十九盏灯笼也一盏盏熄灭。等你走到山口时，雾岭镇像被谁轻轻擦去了一段记忆，只剩一座普普通通的旧温室立在山坳里。你在班车上睡着了，醒来后只记得自己似乎做过一个关于雨夜和玻璃果的梦。'
    }
  }
};
