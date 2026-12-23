// 《猫的多重宇宙》剧情节点数据 —— 数据与叙事引擎完全分离。
export const STORY = {
  id: 'cat-multiverse',
  title: '猫的多重宇宙',
  enTitle: "CAT'S MULTIVERSE",
  subtitle: '铲屎官的一天 · 四章幽默互动叙事',
  intro: '周日早上七点，你——资深铲屎官阿澈——只是想给主子团团开个罐头。可当你打开冰箱，发现冷藏层后面藏着一扇发光的传送门，而团团正叼着你的咖啡勺往里钻。接下来的二十四个小时，你将在猫主宇宙、猫公司和太空猫站之间反复横跳，只为了问清楚一件事：今天的罐头到底还吃不吃了？',
  prefix: 'cat.',
  version: '1.0.0',
  spec: { minChapters: 4, minBranchNodes: 40, minEndings: 6, minHiddenVarsAffectingBranches: 3, assertions: 49 },
  dayLabel: null,
  chapters: [
    { n: 1, kicker: '第一章', title: '清晨', sub: '冰箱后面的光 · 猫主宇宙' },
    { n: 2, kicker: '第二章', title: '上午', sub: '猫总公司 · KPI 与猫薄荷' },
    { n: 3, kicker: '第三章', title: '午后', sub: '太空猫站 · 失重的鱼罐头' },
    { n: 4, kicker: '第四章', title: '深夜', sub: '猫砂盆边缘 · 所有团团的真相' }
  ],
  vars: {
    chaos: { init: 0, min: 0, max: 3, hidden: false, label: '混乱值' },
    fish: { init: 1, min: 0, max: 3, hidden: false, label: '猫罐头' },
    bond: { init: 0, min: 0, max: 2, hidden: false, label: '团团好感' },
    bell: { init: false, hidden: true, label: '金色铃铛' },
    nip: { init: false, hidden: true, label: '猫薄荷' },
    portal: { init: false, hidden: true, label: '传送门遥控器' },
    nap: { init: false, hidden: true, label: '猫语十级' }
  },
  characters: {
    che: { name: '阿澈', role: '资深铲屎官 · 本日最倒霉人类', hair: '#35303a', hair2: '#554c5c', skin: '#f0d0bc', skinShade: '#cfa48d', cloth: '#4d5f78', cloth2: '#293444', accent: '#ffc36b', eye: '#403a3f', style: 'messy', accessory: 'pin', defaultFace: 'calm', seed: 0.1 },
    tuan: { name: '团团', role: '橘猫主子 · 多重宇宙总导演', hair: '#e8a45a', hair2: '#f4c27e', skin: '#f5dcc6', skinShade: '#d8b396', cloth: '#c97a3a', cloth2: '#8a4d22', accent: '#ffe0a0', eye: '#6a4a2a', style: 'cat', accessory: 'cat_ear', defaultFace: 'smile', seed: 0.3 },
    boss: { name: '团总', role: '猫总公司 CEO · 每天午睡四小时', hair: '#d9954c', hair2: '#edb879', skin: '#f2d6bd', skinShade: '#d2ab8e', cloth: '#3c3c48', cloth2: '#22222b', accent: '#ffcf7a', eye: '#5c452c', style: 'cat', accessory: 'tie', defaultFace: 'stern', seed: 0.55 },
    captain: { name: '猫船长', role: '太空猫站站长 · 九条命宇航员', hair: '#c98445', hair2: '#e3ae70', skin: '#f3d8c2', skinShade: '#d3ad92', cloth: '#284658', cloth2: '#152a36', accent: '#8fe9df', eye: '#54402c', style: 'cat', accessory: 'scarf', defaultFace: 'smile', seed: 0.75 },
    emperor: { name: '猫皇帝', role: '猫主宇宙统治者 · 本名也叫团团', hair: '#e2a05a', hair2: '#f5c886', skin: '#f4dac4', skinShade: '#d4ae93', cloth: '#6b3f5a', cloth2: '#3b2132', accent: '#ffd98a', eye: '#62472c', style: 'cap', accessory: 'pin', defaultFace: 'smile', seed: 0.9 }
  },
  theme: {
    titleScene: 'loft_morning',
    titlePortrait: '',
    titleBgm: 'comic',
    ui: { accent: '#ffc36b', accent2: '#8fe3d1', ink: '#0b0a12' },
    palette: { top: '#1b1428', bottom: '#2d2040' }
  },
  scenes: {
    loft_morning: { type: 'loft', name: '周日的公寓', bgm: 'comic', palette: { top: '#2a2030', bottom: '#3a2a3a', accent: '#ffcf87' } },
    fridge_portal: { type: 'portal', name: '冰箱后的传送门', bgm: 'comic', palette: {} },
    cat_court: { type: 'village', name: '猫主宇宙王宫', bgm: 'comic', palette: { top: '#241b38', bottom: '#4a2e5c', lantern: '#ffd27a' } },
    cat_office: { type: 'office', name: '猫总公司', bgm: 'comic', palette: { top: '#2a2438', bottom: '#3d2f50', accent: '#ffbf6b' } },
    pantry: { type: 'loft', name: '猫薄荷茶水间', bgm: 'comic', palette: { top: '#241d30', bottom: '#3c2c4a', accent: '#b6f0b0' } },
    cat_station: { type: 'station', name: '太空猫站', bgm: 'comic', palette: { planet: '#d68c5a', warn: '#8fe9df' } },
    litter_void: { type: 'portal', name: '猫砂盆之外', bgm: 'danger', palette: {}, tint: 'rgba(255,150,90,0.16)' },
    home_night: { type: 'loft', name: '深夜的公寓', bgm: 'dawn', palette: { top: '#1d1a2e', bottom: '#3a2c44', accent: '#ffd49a' } }
  },
  endings: [
    { id: 'perfect_day', title: '完美铲屎日', rank: 'true', subtitle: '真结局 · 罐头、铃铛与猫语十级',
      desc: '你听懂了每一只团团的心事，用铃铛和遥控器把坍缩的宇宙叠回冰箱后面。清晨六点五十九分，你准时打开了一罐金枪鱼罐头。团团看了你一眼，第一次主动把爪子搭在你手背上。',
      hint: '听懂猫语、拿到铃铛与遥控器，并让团团好感达到 2，然后按下遥控器收束宇宙。' },
    { id: 'cat_president', title: '猫国总统', rank: 'good', subtitle: '好结局 · 人类代表当选了',
      desc: '你戴上铃铛宣布成立猫国，全宇宙的猫用尾巴投票把你选成了第一任人类总统。虽然实权全在团团手里，但你终于拥有了给自己批罐头的权力。',
      hint: '拿到铃铛并取得团团好感 2，选择戴上铃铛成立猫国。' },
    { id: 'nine_lives', title: '九条命合租', rank: 'good', subtitle: '好结局 · 所有宇宙的猫住进了你家',
      desc: '你没有急着回家，而是把九个宇宙的团团都塞进了同一间公寓。它们共用九条命、四个猫砂盆和你仅剩的年假。房子很挤，但每天早上 call 你起床的呼噜声很响。',
      hint: '拿到传送门遥控器或猫薄荷，并且团团好感不低于 1，选择收束或跳进传送门。' },
    { id: 'become_cat', title: '我变成猫了', rank: 'good', subtitle: '好结局 · 铲屎官正式转岗',
      desc: '猫薄荷与高混乱值在传送门里发生了奇妙反应。你睁开眼时，自己多了一对耳朵和一条尾巴，而团团正一脸淡定地坐在你的工位上，替你跟老板请了年假。',
      hint: '拿到猫薄荷并把混乱值堆到 2，跳进最大的传送门。' },
    { id: 'work_forever', title: '永远打卡', rank: 'normal', subtitle: '普通结局 · 跨宇宙的班',
      desc: '你没找到回家的正确方式，只好留在猫总公司当人类打字员。工位很舒服，猫老板允许带宠物，唯一的缺点是每天要写三份《今日为什么没抓到老鼠》复盘。',
      hint: '缺少关键道具时选择收束/成立猫国/跳传送门/谈判，或直接原地躺平。' },
    { id: 'fish_freedom', title: '全宇宙罐头自由', rank: 'normal', subtitle: '普通结局 · 用罐头谈成了',
      desc: '你打开最后一罐猫罐头，和全宇宙的猫代表席地而坐。谈判结果是：人类负责开罐，猫负责监督，罐头无限供应。你成了跨宇宙的罐头外交官，团团成了你的保镖。',
      hint: '攒够 3 罐猫罐头并取得团团好感，选择用罐头谈判。' },
    { id: 'litter_void', title: '猫砂盆虚空', rank: 'bad', subtitle: '坏结局 · 人类掉进了没有 Wi-Fi 的地方',
      desc: '你既没有铃铛也没有遥控器，猫薄荷也没带，只能在宇宙重叠时被卷进巨型猫砂盆的边缘。那里没有信号，没有罐头，只有源源不断的猫砂落下来。团团蹲在边缘看了你一眼，转身走了。',
      hint: '缺少铃铛/遥控器/猫薄荷且团团好感不足时，强行做决定。' }
  ],
  dailyMods: [
    { id: 'extra-can', label: '多开一罐：猫罐头 +1', desc: '开局多一罐罐头', effects: { fish: 1 } },
    { id: 'cat-favor', label: '主子赏脸：团团好感 +1', desc: '开局团团更亲近你', effects: { bond: 1 } },
    { id: 'high-chaos', label: '混乱拉满：混乱值 +1', desc: '多重宇宙更不稳定', effects: { chaos: 1 } },
    { id: 'bell-drop', label: '铃铛掉落：开局持有金色铃铛', desc: '开局即拿到金色铃铛', effects: { bell: true } },
    { id: 'nip-nip', label: '猫薄荷飘来：开局持有猫薄荷', desc: '开局即拿到猫薄荷', effects: { nip: true } },
    { id: 'portal-open', label: '传送门开着：开局持有遥控器', desc: '开局即拿到传送门遥控器', effects: { portal: true } },
    { id: 'cat-translator', label: '猫语十级：开局听懂猫语', desc: '开局即理解猫语', effects: { nap: true } }
  ],
  authorNotes: {
    title: '猫的多重宇宙 · 作者手记',
    intro: '一个周日的早晨，一只橘猫，四个离谱的宇宙，以及永远在等你的罐头。',
    sections: [
      { title: '创作缘起', body: '想写一个完全不吓人的多重宇宙故事：猫不需要拯救世界，它只是想确认今天的罐头会不会准时打开。所有宇宙的最终 Boss 都是团团的分身，这是它作为猫主子的基本排面。' },
      { title: '四章结构', body: '清晨铺开冰箱传送门与猫主宇宙；上午进入猫总公司体验 KPI 与猫薄荷；午后落到太空猫站，把失重、鱼罐头和宇宙警报混在一起；深夜在猫砂盆边缘收束所有分身，回到「今天到底吃什么」的日常问题。' },
      { title: '分支设计思路', body: '混乱值、猫罐头和团团好感是可见数值；金色铃铛、猫薄荷、传送门遥控器与猫语十级是隐藏道具。终局的收束、建国、跳门、谈判与躺平路线，会根据道具和好感度分流到七种结局。' },
      { title: '实现备注', body: '猫耳角色、传送门和星空全部用 Canvas 程序化绘制；每一章都有独立的场景氛围与 BGM 状态，分支图谱与分享卡片同样支持触屏与键鼠。' }
    ]
  },
  start: 'c1_intro',
  nodes: {
    // ───────────────────────── 第一章 · 清晨 ─────────────────────────
    c1_intro: {
      ch: 1, scene: 'loft_morning', bgm: 'comic', sp: '', p: '',
      t: '周日早上七点，闹钟第 11 次响起，然后被一只橘色爪子精准踩灭。团团蹲在床头，尾巴一甩一甩，眼神里写满「罐头，现在」。你打着哈欠走进厨房，拉开了冰箱门。',
      next: 'c1_b1'
    },
    c1_b1: {
      ch: 1, scene: 'loft_morning', bgm: 'comic', sp: '阿澈', p: 'che', face: 'calm',
      t: '冰箱里只剩半盒过期酸奶和最后一罐猫罐头。你刚把罐头拿出来，团团忽然从你脚边窜过，一头撞进冰箱冷藏层，整只猫没了影。',
      choices: [
        { t: '抓住冰箱门，冲里面喊团团', next: 'c1_b1_a', eff: { bond: 1 } },
        { t: '先抢救被撞翻的咖啡杯', next: 'c1_b1_b', eff: { chaos: 1 } }
      ]
    },
    c1_b1_a: {
      ch: 1, scene: 'loft_morning', bgm: 'comic', sp: '团团', p: 'tuan', face: 'smile',
      t: '冰箱深处传来一声理直气壮的「喵」。你伸手一摸，指尖碰到一层发光的空气，冰箱背板后面居然藏着一扇半人高的门，门框上挂着块纸牌：「猫用通道，人类请弯腰」。',
      choices: [
        { t: '弯腰把团团从门里捞出来', next: 'c1_b2', eff: { fish: 1 } },
        { t: '探头看看门后面到底是什么', next: 'c1_b1_as', eff: { chaos: 1 } }
      ]
    },
    c1_b1_as: {
      ch: 1, scene: 'fridge_portal', bgm: 'comic', sp: '', p: '',
      t: '门后是一片旋转的橘色星云，无数个毛茸茸的剪影在星云里奔跑。最近的一个剪影回头看了你一眼，长得和团团一模一样，只是戴着一顶迷你皇冠。',
      next: 'c1_b2'
    },
    c1_b1_b: {
      ch: 1, scene: 'loft_morning', bgm: 'comic', sp: '阿澈', p: 'che', face: 'shock',
      t: '咖啡杯抢救失败，棕色液体精准泼在你昨晚刚改完的 PPT 上。你抬头时，发现团团正叼着你的咖啡勺，从冰箱后面钻出来，身后跟着一串蓝紫色的光。',
      choices: [
        { t: '用一根猫条把团团引出来', next: 'c1_b2', eff: { bond: 1 } },
        { t: '打开手机录像，记录超自然现场', next: 'c1_b1_bs', eff: { chaos: 1 } }
      ]
    },
    c1_b1_bs: {
      ch: 1, scene: 'fridge_portal', bgm: 'comic', sp: '', p: '',
      t: '录像第 3 秒，冰箱后面那张发光门自己又开大了半圈，门里伸出一只毛茸茸的爪子，友好地朝镜头挥了挥。相册自动弹出提示：「已识别 1 只猫、1 个宇宙」。',
      next: 'c1_b2'
    },
    c1_b2: {
      ch: 1, scene: 'fridge_portal', bgm: 'comic', sp: '阿澈', p: 'che', face: 'calm',
      t: '你深吸一口气，弯腰钻进那扇门。脚下没有踩空，而是落在一条铺满猫抓板的走廊上。团团蹲在走廊尽头，朝你「喵」了一声，像在催你快点跟上。',
      choices: [
        { t: '跟紧团团，沿着猫抓板走', next: 'c1_b2_a', eff: { bond: 1 } },
        { t: '先研究一下猫抓板上的抓痕', next: 'c1_b2_b', eff: { chaos: 1 } }
      ]
    },
    c1_b2_a: {
      ch: 1, scene: 'fridge_portal', bgm: 'comic', sp: '团团', p: 'tuan', face: 'smile',
      t: '走廊尽头是一道挂着鱼骨帘子的拱门，帘子后面传来此起彼伏的喵声，像在开一场持续了三千年的晨会。团团用头把帘子顶开，示意你先走。',
      choices: [
        { t: '掀开帘子，大大方方走进去', next: 'c1_b3', eff: { chaos: 1 } },
        { t: '先替团团把帘子扶好', next: 'c1_b2_as', eff: { bond: 1 } }
      ]
    },
    c1_b2_as: {
      ch: 1, scene: 'fridge_portal', bgm: 'comic', sp: '', p: '',
      t: '团团满意地抖了抖毛，走进去时尾巴尖扫过你的手背。帘子后面的景象让你愣在原地：满街都是猫，猫穿着西装、挂着工牌、牵着人类在遛弯。',
      next: 'c1_b3'
    },
    c1_b2_b: {
      ch: 1, scene: 'fridge_portal', bgm: 'comic', sp: '', p: '',
      t: '抓痕组成了一行歪歪扭扭的字：「欢迎来到猫主宇宙，人类请勿大声喧哗，禁止私自开罐。」你刚念完，一只巡逻猫就举着小牌子拦在你面前。',
      choices: [
        { t: '对巡逻猫礼貌鞠躬', next: 'c1_b3', eff: { bond: 1 } },
        { t: '掏出手机给它看你的猫片收藏', next: 'c1_b2_bs', eff: { chaos: 1 } }
      ]
    },
    c1_b2_bs: {
      ch: 1, scene: 'fridge_portal', bgm: 'comic', sp: '', p: '',
      t: '巡逻猫凑近屏幕看了三秒，严肃的表情逐渐融化：「这只橘猫……有点眼熟。」它收起小牌子，默默领着你俩往宫殿方向走。',
      next: 'c1_b3'
    },
    c1_b3: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '猫皇帝', p: 'emperor', face: 'smile',
      t: '猫主宇宙的王宫其实是一张巨大的猫爬架。最高的平台上坐着一位戴皇冠的橘猫皇帝——它长得和团团一模一样，只是胖了一圈，面前摆着三台自动开罐机。',
      choices: [
        { t: '向猫皇帝行礼，喊一声「陛下」', next: 'c1_b3_a', eff: { bond: 1 } },
        { t: '举起手机给皇帝拍照', next: 'c1_b3_b', eff: { chaos: 1 } }
      ]
    },
    c1_b3_a: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '猫皇帝', p: 'emperor', face: 'smile',
      t: '「免礼。」猫皇帝用爪子按了按开罐机，一罐金枪鱼自动弹到你脚边，「会行礼的人类不多了。朕看你身边这只，品相不错，就是瘦。」团团在旁边不满地甩了甩尾巴。',
      choices: [
        { t: '把罐头让给团团', next: 'c1_b4', eff: { bond: 1 } },
        { t: '问皇帝这罐是不是见面礼', next: 'c1_b3_as', eff: { fish: 1 } }
      ]
    },
    c1_b3_as: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '', p: '',
      t: '猫皇帝大方地挥了挥爪子：「拿去，朕这里罐头按吨算。」你刚把罐头塞进兜里，团团已经用眼神对你进行了长达十秒的谴责。',
      next: 'c1_b4'
    },
    c1_b3_b: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '', p: '',
      t: '快门声响起，整个王宫的猫同时转头，几十双竖瞳齐刷刷盯着你。猫皇帝却捂着脸摆了个更上镜的姿势：「拍好点，记得发朋友圈。人类那边，朕的粉丝还不够多。」',
      choices: [
        { t: '配合皇帝连拍三张', next: 'c1_b4', eff: { chaos: 1 } },
        { t: '趁机问皇帝认不认识团团', next: 'c1_b3_bs', eff: { bond: 1 } }
      ]
    },
    c1_b3_bs: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '猫皇帝', p: 'emperor', face: 'calm',
      t: '皇帝眯起眼睛看了看团团：「每一个宇宙的朕，都叫团团。你身边这只……大概是负责这一片的导演吧。」团团若无其事地舔了舔爪子。',
      next: 'c1_b4'
    },
    c1_b4: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '猫皇帝', p: 'emperor', face: 'smile',
      t: '临别时，猫皇帝让侍从端来一只小垫子，上面摆着一枚刻着肉垫图案的金色铃铛：「戴上它，猫国公民都会给你面子。当然，也可能以为你是会走路的罐头。」',
      choices: [
        { t: '收下金色铃铛，戴在手腕上', next: 'c1_b4_a', eff: { bell: true } },
        { t: '礼貌谢绝，先问清回家的路', next: 'c1_b4_b', eff: { chaos: 1 } }
      ]
    },
    c1_b4_a: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '猫皇帝', p: 'emperor', face: 'smile',
      t: '铃铛入手沉甸甸的，肉垫图案在灯下泛着暖光。猫皇帝满意地眯起眼：「记住，摇它三下，猫国全体给你让路。摇它四下……就看你跑得快不快了。」',
      choices: [
        { t: '向皇帝保证会好好保管', next: 'c2_intro', eff: { bond: 1 } },
        { t: '忍不住当场摇了一下铃铛', next: 'c1_b4_as', eff: { chaos: 1 } }
      ]
    },
    c1_b4_as: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '', p: '',
      t: '清脆的铃声传遍王宫，所有猫齐刷刷起立，朝你行了一个猫式礼——然后集体盯住你手里的铃铛，眼神写满「再摇一下」。猫皇帝赶紧用爪子捂住你的手。',
      next: 'c2_intro'
    },
    c1_b4_b: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '猫皇帝', p: 'emperor', face: 'calm',
      t: '「回家的门要等今晚月亮升到猫爬架顶端才会重合。」皇帝拍了拍身旁一台贴着「临时通道」的微波炉，「先去下一站体验一下猫间疾苦，记得带罐头上路。」',
      choices: [
        { t: '道谢后走进微波炉', next: 'c2_intro', eff: { fish: 1 } },
        { t: '临走前顺手摸了一把皇帝的头', next: 'c1_b4_bs', eff: { bond: 1 } }
      ]
    },
    c1_b4_bs: {
      ch: 1, scene: 'cat_court', bgm: 'comic', sp: '', p: '',
      t: '整个王宫倒吸一口凉气——然后所有猫都露出了羡慕的表情。皇帝愣了两秒，把脑袋又往你手心蹭了蹭：「再来一下。这个服务只对首席铲屎官开放。」',
      next: 'c2_intro'
    },

    // ───────────────────────── 第二章 · 上午 ─────────────────────────
    c2_intro: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '', p: '',
      t: '微波炉「叮」了一声，你被吐进一间开放式办公室。墙上挂着「猫总公司 · 让人类先打字」的锦旗，每张工位上坐着一只猫，人类则在旁边的小板凳上敲键盘。',
      next: 'c2_b1'
    },
    c2_b1: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '团总', p: 'boss', face: 'stern',
      t: '一只系着领带的橘猫踩着滑板车停在你面前，名牌上写着「团总」。它上下打量你：「新来的？正好，市场部缺一个会做 PPT 的人类。试用期三小时。」',
      choices: [
        { t: '接受 offer，先保住工位', next: 'c2_b1_a', eff: { chaos: 1 } },
        { t: '假装自己也是猫，混进会议室', next: 'c2_b1_b', eff: { bond: 1 } }
      ]
    },
    c2_b1_a: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '团总', p: 'boss', face: 'calm',
      t: '团总满意地点点头，让行政猫给你发了一根猫条当入职礼。你的工位是一张铺着软垫的猫窝，旁边贴着一张便签：「人类请勿占用猫窝午睡。」',
      choices: [
        { t: '打开电脑，先看看公司资料', next: 'c2_b2', eff: { fish: 1 } },
        { t: '偷偷把猫条塞进兜里', next: 'c2_b1_as', eff: { bond: 1 } }
      ]
    },
    c2_b1_as: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '', p: '',
      t: '你刚把猫条收好，旁边的橘猫同事就凑过来小声说：「入职礼要当场吃。不然团总会以为你带回家给别的猫。」你只好当着全办公室的面咬了一口。味道居然还行。',
      next: 'c2_b2'
    },
    c2_b1_b: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '团总', p: 'boss', face: 'calm',
      t: '你弓起背、眯起眼，努力模仿猫的姿态。团总绕着你走了两圈，用爪子拍了拍你的鞋：「人类，你的耳朵呢？」会议室里的猫笑成一团。',
      choices: [
        { t: '顺势说自己是「无耳猫」', next: 'c2_b2', eff: { chaos: 1 } },
        { t: '老实承认，请求旁听会议', next: 'c2_b1_bs', eff: { bond: 1 } }
      ]
    },
    c2_b1_bs: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '', p: '',
      t: '团总挥了挥爪子：「行吧，旁听可以，帮忙倒水。」于是你端着一排迷你水碗进了会议室，团团已经堂而皇之地坐在主位的猫垫上，像本来就该坐那儿。',
      next: 'c2_b2'
    },
    c2_b2: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '团总', p: 'boss', face: 'stern',
      t: '投影幕上写着本季度 KPI：「人类每日摸猫次数 ≥ 8，猫日均睡眠 ≥ 16 小时，罐头浪费率 ≤ 0」。团总用激光笔点着屏幕：「说说你的方案。」',
      choices: [
        { t: '做一份《如何让猫多睡三小时》的 PPT', next: 'c2_b2_a', eff: { bond: 1 } },
        { t: '提议把咖啡机改造成猫抓板', next: 'c2_b2_b', eff: { chaos: 1 } }
      ]
    },
    c2_b2_a: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '团总', p: 'boss', face: 'smile',
      t: '你讲了十二页，核心观点只有一条：把会议改成「集体午睡」，所有 KPI 自动达标。团总听得频频点头，其他猫已经睡着了两只。',
      choices: [
        { t: '趁热打铁申请一份猫薄荷预算', next: 'c2_b3', eff: { chaos: 1 } },
        { t: '把 PPT 模板共享给全公司', next: 'c2_b2_as', eff: { bond: 1 } }
      ]
    },
    c2_b2_as: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '', p: '',
      t: '模板刚上传，全公司的猫都开始用同一张橘猫打瞌睡的封面。团总为你申请了「最佳人类员工」奖——奖品是一张猫爪印贴纸。',
      next: 'c2_b3'
    },
    c2_b2_b: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '团总', p: 'boss', face: 'shock',
      t: '你刚画完改造草图，团总的眼睛就亮了：「咖啡机改猫抓板？人类终于开窍了！」话音未落，三只猫已经排队等着挠那台咖啡机。',
      choices: [
        { t: '帮团总把咖啡机贴上「已改造」标签', next: 'c2_b3', eff: { chaos: 1 } },
        { t: '顺手给猫抓板加了个自动投喂功能', next: 'c2_b2_bs', eff: { bond: 1 } }
      ]
    },
    c2_b2_bs: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '', p: '',
      t: '自动投喂功能上线的第一秒，办公室里的猫瞬间从工位消失，齐刷刷围到咖啡机前。团总不得不用扩音器宣布：「午休提前到十点半！」',
      next: 'c2_b3'
    },
    c2_b3: {
      ch: 2, scene: 'pantry', bgm: 'comic', sp: '阿澈', p: 'che', face: 'calm',
      t: '午休时你溜进茶水间找水喝，发现架子上摆满了贴着绿色标签的玻璃罐，里面装着蓬松的粉末。罐身上写着：「猫薄荷 · 内部特供 · 人类禁用」。',
      choices: [
        { t: '捏一点尝尝，看看是什么味', next: 'c2_b3_a', eff: { nip: true, chaos: 1 } },
        { t: '把猫薄荷倒掉，换成普通白水', next: 'c2_b3_b', eff: { bond: 1 } }
      ]
    },
    c2_b3_a: {
      ch: 2, scene: 'pantry', bgm: 'comic', sp: '阿澈', p: 'che', face: 'shock',
      t: '粉末入口有股奇异的清凉味。三秒后，你感觉自己能听懂窗边两只猫的窃窃私语——它们正在讨论你的发型像一朵被踩过的蒲公英。',
      choices: [
        { t: '装作什么都没发生，溜出茶水间', next: 'c2_b4', eff: { chaos: 1 } },
        { t: '再尝一点，确认自己没出现幻觉', next: 'c2_b3_as', eff: { fish: 1 } }
      ]
    },
    c2_b3_as: {
      ch: 2, scene: 'pantry', bgm: 'comic', sp: '', p: '',
      t: '第二口下去，你不仅听懂了猫语，还看见每只猫头顶都飘着一个小图标：咖啡、罐头、想下班。团总头顶飘着的是一张床。',
      next: 'c2_b4'
    },
    c2_b3_b: {
      ch: 2, scene: 'pantry', bgm: 'comic', sp: '团总', p: 'boss', face: 'calm',
      t: '团总溜达进来喝水，看见你把白水倒进猫薄荷罐里，先是一愣，然后点点头：「人类自律，值得信任。」它从背后叼出一个遥控器形状的东西放进你手里。',
      choices: [
        { t: '问团总这是什么', next: 'c2_b4', eff: { portal: true } },
        { t: '先把罐子摆回原位', next: 'c2_b3_bs', eff: { bond: 1 } }
      ]
    },
    c2_b3_bs: {
      ch: 2, scene: 'pantry', bgm: 'comic', sp: '', p: '',
      t: '你摆罐子时发现架子最里面还藏着一张便签：「多宇宙临时遥控器，按红色键关门，按蓝色键开门，按黄色键……看命。」团总在你身后假装看风景。',
      next: 'c2_b4'
    },
    c2_b4: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '团总', p: 'boss', face: 'calm',
      t: '下午两点，团总把你叫到办公室，把一只长得像逗猫棒和遥控器混合体的东西推到你面前：「宇宙最近有点挤，这个给你防身。别乱按黄色键。还有，试用期通过了。」',
      choices: [
        { t: '收好传送门遥控器', next: 'c2_b4_a' },
        { t: '把遥控器换成两罐鱼罐头', next: 'c2_b4_b', eff: { fish: 2 } }
      ]
    },
    c2_b4_a: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '团总', p: 'boss', face: 'calm',
      t: '团总把遥控器交到你手里，特意用爪子盖住黄色键：「红色关门，蓝色开门，黄色……就当它不存在。」遥控器沉甸甸的，像一只被压扁的逗猫棒。',
      choices: [
        { t: '把它别在腰间最显眼的位置', next: 'c3_intro', eff: { portal: true, bond: 1 } },
        { t: '研究上面的三个按键', next: 'c2_b4_as', eff: { portal: true, chaos: 1 } }
      ]
    },
    c2_b4_as: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '', p: '',
      t: '你刚把手指挪到黄色键上方，团总就一爪子拍在你手背上：「想都别想。」它从抽屉里摸出说明书，第一页只有四个大字：别按黄键。',
      next: 'c3_intro'
    },
    c2_b4_b: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '团总', p: 'boss', face: 'shock',
      t: '团总瞪大了眼睛：「你拿宇宙级道具换罐头？」它犹豫了三秒，从抽屉里掏出两罐金枪鱼拍在桌上，「成交。但黄色键你已经按不了了，自求多福吧。」',
      choices: [
        { t: '把罐头收好，抱起团团准备出发', next: 'c3_intro', eff: { bond: 1 } },
        { t: '先打开一罐补充体力', next: 'c2_b4_bs', eff: { fish: 1 } }
      ]
    },
    c2_b4_bs: {
      ch: 2, scene: 'cat_office', bgm: 'comic', sp: '', p: '',
      t: '罐头刚开，整个办公室的猫同时抬头。你以最快速度分给最近的几只猫，才保住了剩下那罐。团团蹲在你肩上，像个监工。',
      next: 'c3_intro'
    },

    // ───────────────────────── 第三章 · 午后 ─────────────────────────
    c3_intro: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '', p: '',
      t: '走廊尽头的门又一次自己打开，你一脚踏空，落进一片失重的银白色舱室。舷窗外是巨大的橘色行星，几只穿着宇航服的猫正踩着猫砂盆形状的浮空平台飘来飘去。',
      next: 'c3_b1'
    },
    c3_b1: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'smile',
      t: '一只系着围巾的橘猫从控制台后飘出来，尾巴卷着一支激光笔：「欢迎登舰，人类。我是太空猫站船长。你们来得正好，我们的猫砂重力系统又坏了。」',
      choices: [
        { t: '先帮猫船长挠挠下巴，缓解尴尬', next: 'c3_b1_a', eff: { bond: 1 } },
        { t: '自告奋勇检查太空猫砂盆', next: 'c3_b1_b', eff: { chaos: 1 } }
      ]
    },
    c3_b1_a: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'smile',
      t: '猫船长舒服得眯起眼，尾巴在失重里卷成一个问号：「手法不错。作为回报，我告诉你一个秘密：这片星域的猫，其实都认识你身边那只橘猫。」',
      choices: [
        { t: '追问团团到底是什么身份', next: 'c3_b2', eff: { chaos: 1 } },
        { t: '先帮船长把飘走的激光笔捞回来', next: 'c3_b1_as', eff: { fish: 1 } }
      ]
    },
    c3_b1_as: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '', p: '',
      t: '你伸手捞回激光笔，发现笔帽里塞着一罐迷你太空鱼罐头。猫船长咳嗽了一声：「那是备用的。不过既然你拿到了，就归你吧。」',
      next: 'c3_b2'
    },
    c3_b1_b: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'calm',
      t: '你打开猫砂盆的检修盖，里面漂着一团蓝色光雾和一张说明卡：「如遇失重，请勿拍打猫砂。」团团已经一爪子把浮动猫砂拍成了星云。',
      choices: [
        { t: '把猫砂重新聚拢成球', next: 'c3_b2', eff: { chaos: 1 } },
        { t: '用罐头盒临时做个重力锚', next: 'c3_b1_bs', eff: { fish: 1 } }
      ]
    },
    c3_b1_bs: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '', p: '',
      t: '罐头盒「咚」地落在平台上，所有漂浮的猫砂都开始向它聚拢。猫船长鼓掌：「物理学得不错，虽然用的是我们的午饭。」',
      next: 'c3_b2'
    },
    c3_b2: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '阿澈', p: 'che', face: 'calm',
      t: '猫船长带你飘进补给舱。成排的太空鱼罐头固定在墙上，角落里还有一台嗡嗡作响的金属圆盘，标签写着「多宇宙稳定器 · 别拔插头」。',
      choices: [
        { t: '打开一罐太空鱼罐头尝尝', next: 'c3_b2_a', eff: { fish: 1 } },
        { t: '检查那台多宇宙稳定器', next: 'c3_b2_b', eff: { portal: true } }
      ]
    },
    c3_b2_a: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'shock',
      t: '罐头盖弹开，一股烤鱼香在失重舱里迅速扩散。三秒内，全船的猫都从各个舱室飘了过来，鼻子抽动着围住你。猫船长叹气：「完了，全舰的零食纪律毁在你手里。」',
      choices: [
        { t: '把罐头分给围过来的猫', next: 'c3_b3', eff: { bond: 1 } },
        { t: '抱着罐头飘到高处独享', next: 'c3_b2_as', eff: { chaos: 1 } }
      ]
    },
    c3_b2_as: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '', p: '',
      t: '你刚飘到天花板，团团就踩着猫同事们的头顶跳了上来，一爪子按住罐头：「喵。」翻译一下大概是：见者有份，但朕先吃。',
      next: 'c3_b3'
    },
    c3_b2_b: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '阿澈', p: 'che', face: 'calm',
      t: '稳定器外壳上贴着一张手写说明：「若宇宙重叠，请把遥控器对准光源，长按红色键。」你把这句话记在心里，顺手拧紧了松动的螺丝。',
      choices: [
        { t: '把稳定器关小一格，省点电', next: 'c3_b3', eff: { portal: true } },
        { t: '先找猫船长确认这机器靠不靠谱', next: 'c3_b2_bs', eff: { bond: 1 } }
      ]
    },
    c3_b2_bs: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'calm',
      t: '猫船长飘过来看了一眼：「靠谱是靠谱，就是每过六个小时要重启一次。上次重启失败，隔壁宇宙的人类全变成了加菲。」',
      next: 'c3_b3'
    },
    c3_b3: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'smile',
      t: '舱壁的屏幕突然弹出一条通知：「附近检测到高浓度猫语脑电波。」猫船长递给你一副毛茸茸的耳机：「戴上它，你就能听懂我们在开什么会。不过听不懂可能更幸福。」',
      choices: [
        { t: '戴上耳机，听听猫们在聊什么', next: 'c3_b3_a', eff: { nap: true } },
        { t: '学两声猫叫，看看能不能蒙混过关', next: 'c3_b3_b', eff: { bond: 1, chaos: 1 } }
      ]
    },
    c3_b3_a: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'calm',
      t: '耳机里传来无数句清晰的人话：「今天的罐头是金枪鱼吗」「那只人类看起来很好摸」「谁把猫砂盆推到通风口了」「团团今天穿得真精神」。你第一次知道，猫的会议内容如此务实。',
      choices: [
        { t: '认真记录猫咪们的需求', next: 'c3_b4', eff: { nap: true } },
        { t: '摘下耳机，假装自己什么都没听懂', next: 'c3_b3_as', eff: { chaos: 1 } }
      ]
    },
    c3_b3_as: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '', p: '',
      t: '刚摘下耳机，团团就用尾巴尖戳了戳你的手背，眼神里带着一丝「你刚才都听见了吧」的意味深长。',
      next: 'c3_b4'
    },
    c3_b3_b: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '', p: '',
      t: '你清了清嗓子，发出一声自认为很标准的「喵呜」。整艘船的猫安静了两秒，然后爆发出一阵此起彼伏的笑声——原来猫也会笑。',
      choices: [
        { t: '硬着头皮再喵一声', next: 'c3_b4', eff: { chaos: 1 } },
        { t: '摸了摸鼻子，跟着一起笑', next: 'c3_b3_bs', eff: { bond: 1 } }
      ]
    },
    c3_b3_bs: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'smile',
      t: '猫船长拍了拍你的肩膀：「你的口音很重，但勇气可嘉。以后来太空猫站，报我的名字，罐头打九折。」',
      next: 'c3_b4'
    },
    c3_b4: {
      ch: 3, scene: 'cat_station', bgm: 'danger', sp: '', p: '',
      t: '警报突然响起，舷窗外的橘色行星开始重影。广播里响起猫船长的声音：「监测到多重宇宙边界重叠，原因……大概是某位人类今天撸猫次数过多。」全船的猫转头看向你。',
      choices: [
        { t: '抱紧团团，先稳住猫心', next: 'c3_b4_a', eff: { bond: 1 } },
        { t: '冲向控制台帮忙稳定宇宙', next: 'c3_b4_b', eff: { portal: true } }
      ]
    },
    c3_b4_a: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '团团', p: 'tuan', face: 'calm',
      t: '团团从你怀里跳下来，稳稳落在控制台中央，尾巴对着闪烁的按钮一阵乱拍。奇迹般地，警报声小了下去。猫船长瞪大了眼：「它……会操作我们的系统？」',
      choices: [
        { t: '对船长说，这是我家猫的基本操作', next: 'c4_intro', eff: { chaos: 1 } },
        { t: '夸团团是「全宇宙最棒的猫」', next: 'c3_b4_as', eff: { bond: 1 } }
      ]
    },
    c3_b4_as: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '', p: '',
      t: '团团听后尾巴翘得老高，顺手又拍了一下按钮。屏幕显示：「冗余宇宙已折叠 3 个。接下来请前往猫砂盆边缘总站。」',
      next: 'c4_intro'
    },
    c3_b4_b: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'shock',
      t: '你扑到控制台前，手忙脚乱地按了一通。屏幕上的宇宙数量从 9 变成 7，又从 7 跳回 12。猫船长凑过来看了看：「别慌，先拿稳遥控器。它现在应该已经认你了。」',
      choices: [
        { t: '按下遥控器的红色按键', next: 'c4_intro', eff: { portal: true } },
        { t: '先把团团抱到安全的地方', next: 'c3_b4_bs', eff: { bond: 1 } }
      ]
    },
    c3_b4_bs: {
      ch: 3, scene: 'cat_station', bgm: 'comic', sp: '', p: '',
      t: '团团被你抱进怀里，不满地「喵」了一声，但没挣扎。它用爪子指了指舷窗外——所有宇宙的光正在向同一个方向汇聚，那里隐约可见一只巨大猫砂盆的轮廓。',
      next: 'c4_intro'
    },

    // ───────────────────────── 第四章 · 深夜 ─────────────────────────
    c4_intro: {
      ch: 4, scene: 'litter_void', bgm: 'mystery', sp: '', p: '',
      t: '深夜，你落在了一片由星尘和猫砂组成的平坦世界上。远处，猫皇帝、团总和猫船长的身影同时从三个方向飘来；它们长得越来越像，最后重叠成一只坐在猫砂盆边缘的橘猫——团团。',
      next: 'c4_b1'
    },
    c4_b1: {
      ch: 4, scene: 'litter_void', bgm: 'mystery', sp: '团团', p: 'tuan', face: 'calm',
      t: '团团开口说话了，声音在三个宇宙里回响：「每个宇宙的我，都记得你开罐头的速度。」它抬起下巴，示意你把什么东西戴到它脖子上。',
      choices: [
        { t: '把金色铃铛戴到团团脖子上', next: 'c4_b1_a', eff: { bell: true, bond: 1 } },
        { t: '先数数兜里还剩几罐鱼', next: 'c4_b1_b', eff: { fish: 1 } }
      ]
    },
    c4_b1_a: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '团团', p: 'tuan', face: 'smile',
      t: '铃铛「叮」的一声，所有宇宙的猫同时竖起了耳朵。团团满意地晃了晃脑袋：「这个声音，三百个宇宙都听得见。从现在起，你是被猫登记过的人类了。」',
      choices: [
        { t: '摸摸团团的头', next: 'c4_b2', eff: { bond: 1 } },
        { t: '问它被登记了有什么好处', next: 'c4_b1_as', eff: { chaos: 1 } }
      ]
    },
    c4_b1_as: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '团团', p: 'tuan', face: 'calm',
      t: '「好处是，」团团抬起爪子数了数，「全宇宙的猫不会把你当可疑人类驱赶；坏处是，全宇宙的猫都会来你家蹭饭。」它想了想，又补了一句，「主要是第二个。」',
      next: 'c4_b2'
    },
    c4_b1_b: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '', p: '',
      t: '你掏了掏口袋，罐头在星尘里叮当作响。团团的眼睛随着罐头反光转了一圈，尾巴也不由自主地摆了起来。',
      choices: [
        { t: '打开一罐，和团团分着吃', next: 'c4_b2', eff: { bond: 1 } },
        { t: '把罐头藏回口袋，先谈正事', next: 'c4_b1_bs', eff: { chaos: 1 } }
      ]
    },
    c4_b1_bs: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '团团', p: 'tuan', face: 'stern',
      t: '团团用爪子按住你的口袋：「人类，谈判的时候不要把罐头收起来。这是猫界基本礼仪。」你只好又把罐头拿了出来。',
      next: 'c4_b2'
    },
    c4_b2: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '', p: '',
      t: '三个宇宙的猫皇帝、团总和猫船长同时从团团身后冒出来，七嘴八舌地要求你选出最喜欢的一个宇宙。吵到第三分钟，团团一爪子拍在地上：「安静，让人类自己说。」',
      choices: [
        { t: '大声说「我全都要」', next: 'c4_b2_a', eff: { chaos: 1 } },
        { t: '蹲下来，认真听团团怎么说', next: 'c4_b2_b', eff: { nap: true, bond: 1 } }
      ]
    },
    c4_b2_a: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '', p: '',
      t: '你的话音刚落，全场安静了一秒，然后所有猫一起鼓起掌来。猫皇帝拍得最响：「贪心，但很有猫性。朕欣赏。」',
      choices: [
        { t: '趁机提出「所有宇宙的猫一起过周末」', next: 'c4_b3', eff: { chaos: 1 } },
        { t: '赶紧补充说罐头管够', next: 'c4_b2_as', eff: { bond: 1 } }
      ]
    },
    c4_b2_as: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '猫船长', p: 'captain', face: 'smile',
      t: '「罐头管够」四个字像咒语一样平息了争论。猫皇帝当场表示要投资，团总开始算 KPI，猫船长则默默把太空猫站的采购单递到你面前。',
      next: 'c4_b3'
    },
    c4_b2_b: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '团团', p: 'tuan', face: 'smile',
      t: '你戴上猫语耳机蹲下来，听见团团小声说：「其实我没想为难你。只是今天是周日，我想让你陪我把所有好玩的宇宙都逛一遍。」',
      choices: [
        { t: '告诉它，以后每个周日都可以', next: 'c4_b3', eff: { bond: 1 } },
        { t: '问它为什么不早点说', next: 'c4_b2_bs', eff: { nap: true } }
      ]
    },
    c4_b2_bs: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '', p: '',
      t: '团团理直气壮：「猫不说人话。」你竟然无法反驳。旁边三只分身猫同时点头，表情如出一辙。',
      next: 'c4_b3'
    },
    c4_b3: {
      ch: 4, scene: 'litter_void', bgm: 'mystery', sp: '团团', p: 'tuan', face: 'calm',
      t: '你终于看明白了：猫皇帝、团总、猫船长，全都是团团在不同宇宙的分身。它们共用同一条尾巴、同一个午睡习惯，以及同一个「周日想出门玩」的愿望。',
      choices: [
        { t: '摸摸所有团团的头', next: 'c4_b3_a', eff: { bond: 1 } },
        { t: '趁机找出藏在猫砂盆边的遥控器', next: 'c4_b3_b', eff: { portal: true } }
      ]
    },
    c4_b3_a: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '', p: '',
      t: '四只橘猫排成一排让你摸，呼噜声此起彼伏，星尘都被震得一颤一颤。猫皇帝舒服得忘了皇冠，团总松了领带，猫船长把围巾也蹭掉了。',
      choices: [
        { t: '挨个记住它们的名字（都叫团团）', next: 'c4_b4', eff: { chaos: 1 } },
        { t: '轻声说「该准备回家了」', next: 'c4_b3_as', eff: { bond: 1 } }
      ]
    },
    c4_b3_as: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '', p: '',
      t: '四只团团同时抬头看你，然后同时「喵」了一声。那声音里带着一点不舍，但更多的是「行吧，人类确实该回去搬砖了」。',
      next: 'c4_b4'
    },
    c4_b3_b: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '', p: '',
      t: '你在猫砂盆边的星尘里摸到了那支逗猫棒形状的遥控器，上面三个按键还在发光：红、蓝、黄。团团凑过来瞥了一眼：「黄色键我劝你别按。」',
      choices: [
        { t: '把遥控器对准最亮的光源', next: 'c4_b4', eff: { portal: true } },
        { t: '问团团黄色键到底会发生什么', next: 'c4_b3_bs', eff: { chaos: 1 } }
      ]
    },
    c4_b3_bs: {
      ch: 4, scene: 'litter_void', bgm: 'comic', sp: '团团', p: 'tuan', face: 'smile',
      t: '「会随机把你送到一个罐头口味的宇宙。」团团顿了顿，「上次有个家伙按了，结果被一百只饿猫追了三条街。」你默默把手从黄色键上挪开。',
      next: 'c4_b4'
    },
    c4_b4: {
      ch: 4, scene: 'home_night', bgm: 'dawn', sp: '阿澈', p: 'che', face: 'calm',
      t: '天边泛起鱼肚白，冰箱后面的传送门开始缩小。所有宇宙的猫都停在门口，等你说出最后一句话。团团蹲在门槛上，尾巴轻轻扫着地面。',
      choices: [
        { t: '把铃铛、遥控器和猫薄荷都收好', next: 'c4_b4_a', eff: { fish: 1 } },
        { t: '把最后一罐罐头分给所有团团', next: 'c4_b4_b', eff: { bond: 1 } }
      ]
    },
    c4_b4_a: {
      ch: 4, scene: 'home_night', bgm: 'comic', sp: '团团', p: 'tuan', face: 'calm',
      t: '你把装备一件件收进口袋，像在清点一场离谱冒险的战利品。团团看了眼铃铛、遥控器，又看了眼你，轻轻点了点头。',
      choices: [
        { t: '最后揉一把团团的耳朵', next: 'c4_final', eff: { bond: 1 } },
        { t: '检查遥控器电量还剩多少', next: 'c4_b4_as', eff: { portal: true } }
      ]
    },
    c4_b4_as: {
      ch: 4, scene: 'home_night', bgm: 'comic', sp: '', p: '',
      t: '遥控器的电量格显示「∞」，旁边还有一行小字：「剩余全宇宙次数：取决于你今晚几点睡」。你决定先不考虑这个问题。',
      next: 'c4_final'
    },
    c4_b4_b: {
      ch: 4, scene: 'home_night', bgm: 'dawn', sp: '', p: '',
      t: '你把罐头打开，四只橘猫端端正正坐成一排，连吃相都一模一样。猫皇帝吃到最后舔了舔爪子：「人类，你通过了猫国的终极考验。」',
      choices: [
        { t: '问考验内容是什么', next: 'c4_final', eff: { chaos: 1 } },
        { t: '笑着把空罐子收进垃圾袋', next: 'c4_b4_bs', eff: { bond: 1 } }
      ]
    },
    c4_b4_bs: {
      ch: 4, scene: 'home_night', bgm: 'dawn', sp: '', p: '',
      t: '「能分罐头的都是好人类。」猫皇帝说完，打了个小奶嗝，皇冠歪到一边。传送门的光映在它圆滚滚的身上，像一个即将结束的周日。',
      next: 'c4_final'
    },
    c4_final: {
      ch: 4, scene: 'home_night', bgm: 'dawn', sp: '阿澈', p: 'che', face: 'calm',
      t: '凌晨五点五十九分，冰箱后面的门缩成了一道光缝。团团蹲在光缝前，回头看你。你手里攥着铃铛、遥控器、猫薄荷和一堆回忆，必须在天亮前做出选择。',
      choices: [
        { t: '按下遥控器，把多重宇宙收束回家', next: 'c4_route_home' },
        { t: '戴上铃铛，宣布成立全宇宙猫国', next: 'c4_route_kingdom' },
        { t: '抓起猫薄荷，和团团跳进最大的传送门', next: 'c4_route_nip' },
        { t: '打开最后罐头，和全宇宙的猫谈判', next: 'c4_route_fish' },
        { t: '原地躺平装死，等待周一到来', next: 'end_work_forever' }
      ]
    },
    c4_route_home: {
      ch: 4, scene: 'home_night', bgm: 'dawn', sp: '', p: '',
      t: '【收束路线】你把遥控器对准光缝，深吸一口气。',
      branch: [
        { if: { nap: true, bell: true, portal: true, bond: { gte: 2 } }, next: 'end_perfect_day' },
        { if: { portal: true, bond: { gte: 1 } }, next: 'end_nine_lives' },
        { if: { portal: true }, next: 'end_work_forever' }
      ],
      else: 'end_litter_void'
    },
    c4_route_kingdom: {
      ch: 4, scene: 'home_night', bgm: 'comic', sp: '', p: '',
      t: '【猫国路线】你把铃铛举过头顶，清了清嗓子。',
      branch: [
        { if: { bell: true, bond: { gte: 2 } }, next: 'end_cat_president' },
        { if: { bell: true }, next: 'end_work_forever' }
      ],
      else: 'end_litter_void'
    },
    c4_route_nip: {
      ch: 4, scene: 'home_night', bgm: 'comic', sp: '', p: '',
      t: '【猫薄荷路线】你抓起猫薄荷，朝最大的传送门纵身一跃。',
      branch: [
        { if: { nip: true, chaos: { gte: 2 } }, next: 'end_become_cat' },
        { if: { nip: true, bond: { gte: 1 } }, next: 'end_nine_lives' }
      ],
      else: 'end_litter_void'
    },
    c4_route_fish: {
      ch: 4, scene: 'home_night', bgm: 'comic', sp: '', p: '',
      t: '【罐头路线】你「啪」地拉开最后一罐猫罐头，盘腿坐在光缝前。',
      branch: [
        { if: { fish: { gte: 3 }, bond: { gte: 1 } }, next: 'end_fish_freedom' }
      ],
      else: 'end_work_forever'
    },

    // ───────────────────────── 结局节点 ─────────────────────────
    end_perfect_day: {
      ch: 4, scene: 'home_night', bgm: 'dawn', sp: '', p: 'tuan', face: 'smile', ending: 'perfect_day',
      t: '遥控器红光一闪，冰箱后面的星云像被吸尘器收走一样卷成一个小点。你回到自家厨房，手上还戴着猫皇帝送的金色铃铛，耳边残留着猫船员们的告别。六点五十九分，你准时拉开最后一罐金枪鱼罐头。团团跳上料理台，第一次没有抢先下嘴，而是用脑袋轻轻顶了顶你的手腕。窗外天亮了，你忽然听懂了它那声「喵」：今天也辛苦了，人类。'
    },
    end_cat_president: {
      ch: 4, scene: 'cat_court', bgm: 'comic', sp: '', p: 'emperor', face: 'smile', ending: 'cat_president',
      t: '你高举铃铛宣布猫国成立，全宇宙的猫用尾巴投了近万票，你以压倒性优势当选第一任人类总统。就职典礼持续了四十分钟，其中三十五分钟在讨论午睡安排。虽然所有实权仍握在团团手里，但你获得了「每日自批罐头」的特权，以及一枚刻着肉垫的总统徽章。'
    },
    end_nine_lives: {
      ch: 4, scene: 'home_night', bgm: 'hope', sp: '', p: 'tuan', face: 'smile', ending: 'nine_lives',
      t: '你按下红色键，却故意把收束范围调小了一点点。于是九个宇宙的团团顺着猫砂星光一起挤进你家客厅，共享九条命、四个猫砂盆和你的年假。房子变得很挤，沙发再也没空过；但每天早上六点，九只橘猫会准时在你脸上踩奶，用一种震耳欲聋的方式提醒你：该开罐头了。'
    },
    end_become_cat: {
      ch: 4, scene: 'fridge_portal', bgm: 'comic', sp: '', p: 'tuan', face: 'smile', ending: 'become_cat',
      t: '猫薄荷与高浓度混乱值在传送门里发生了奇妙反应。你睁眼时，头顶多了一对毛茸茸的耳朵，身后多了一条不太听话的尾巴；团团则坐在你的工位上，熟练地打开电脑，替你给老板发了条请假消息：「本人今日起转岗为猫，归期不定。」你试着伸了个懒腰，发现当猫确实比上班舒服。'
    },
    end_work_forever: {
      ch: 4, scene: 'cat_office', bgm: 'office', sp: '', p: 'boss', face: 'calm', ending: 'work_forever',
      t: '那天之后，你在猫总公司拥有了一张固定的猫窝工位。人类同事都很羡慕你，因为这里的老板允许上班睡觉、带宠物、零食无限；唯一的要求是每天交一份《为什么今天没有抓到老鼠》的复盘报告，以及周一例会必须用尾巴打招呼。你慢慢习惯了这种跨宇宙的班，只是偶尔会想起，自己原本只是想给团团开个罐头。'
    },
    end_fish_freedom: {
      ch: 4, scene: 'litter_void', bgm: 'hope', sp: '', p: 'tuan', face: 'smile', ending: 'fish_freedom',
      t: '你打开最后一罐猫罐头，盘腿坐在星尘里，和全宇宙的猫代表开了一场别开生面的圆桌谈判。最终协议只有三条：人类负责开罐，猫负责监督，罐头无限供应。签字仪式上，猫皇帝盖了肉垫印，团总盖了领带印，猫船长盖了宇航头盔印。你成了跨宇宙罐头外交官，团团则有了一个新头衔：首席保镖兼试吃官。'
    },
    end_litter_void: {
      ch: 4, scene: 'litter_void', bgm: 'danger', sp: '', p: '', ending: 'litter_void',
      t: '你手里空空如也，没有铃铛，没有遥控器，连猫薄荷都没揣上。宇宙重叠的最后一刻，你被一股不可抗拒的猫砂洪流卷进了巨型猫砂盆的边缘。那里信号为零，没有罐头，也没有人听见你喊「等等」。团团蹲在边缘，歪着头看了你一会儿，然后转身去追一只飘过的逗猫棒了。'
    }
  }
};
