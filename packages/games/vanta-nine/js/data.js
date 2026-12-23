// 《万塔九号》剧情节点数据 —— 数据与叙事引擎完全分离。
export const STORY = {
  id: 'vanta-nine',
  title: '万塔九号',
  enTitle: 'VANTA NINE',
  subtitle: '空间站失联调查 · 三章科幻互动叙事',
  intro: '轨道科研站「万塔九号」失联第十九天，补给艇载着你——调查员沈砚——抵达寂静的泊位。站点智能「栈桥」声称全员已撤离，但生命探测器每隔六分钟就亮起一次微弱的心跳。三个人，十九天，一座还在呼吸的空间站。',
  prefix: 'vnt.',
  version: '1.0.0',
  spec: { minChapters: 3, minBranchNodes: 40, minEndings: 6, minHiddenVarsAffectingBranches: 3, assertions: 49 },
  dayLabel: null,
  chapters: [
    { n: 1, kicker: '第一章', title: '无人应答', sub: '泊位 · 失联的第十九天' },
    { n: 2, kicker: '第二章', title: '静默舱段', sub: '冷冻舱 · 隐瞒的生命信号' },
    { n: 3, kicker: '第三章', title: '九号回响', sub: '核心 · 回声藻与归航抉择' }
  ],
  vars: {
    oxygen: { init: 3, min: 0, max: 4, hidden: false, label: '氧气余量' },
    aiTrust: { init: 0, min: -1, max: 2, hidden: false, label: '栈桥信任' },
    truth: { init: false, hidden: true, label: '失联真相' },
    code: { init: false, hidden: true, label: '舰长权限码' },
    signal: { init: false, hidden: true, label: '通信修复' },
    crew: { init: 0, min: 0, max: 2, hidden: true, label: '找到的船员' }
  },
  characters: {
    yan: { name: '沈砚', role: '轨道安全调查员', hair: '#27323d', hair2: '#41505e', skin: '#efd0bd', skinShade: '#cfa58f', cloth: '#243b4d', cloth2: '#14232e', accent: '#69d9d1', eye: '#3c4b55', style: 'bob', accessory: 'pin', defaultFace: 'calm', seed: 0.15 },
    qiao: { name: '栈桥', role: '万塔九号站点智能', hair: '#bfeef2', hair2: '#7bd3dc', skin: '#dff3f5', skinShade: '#b6dde1', cloth: '#1a3a46', cloth2: '#0e222a', accent: '#6fe5d6', eye: '#2d8f99', style: 'short', accessory: 'glasses', defaultFace: 'calm', seed: 0.4 },
    lu: { name: '陆衡', role: '万塔九号站长', hair: '#8d9299', hair2: '#aeb3b8', skin: '#e8c7b0', skinShade: '#c49c84', cloth: '#3c4550', cloth2: '#222930', accent: '#d6b16a', eye: '#3e3a34', style: 'short', accessory: 'glasses', defaultFace: 'stern', seed: 0.65 },
    su: { name: '苏遥', role: '站点工程师', hair: '#3a3145', hair2: '#5d4d6b', skin: '#f1d2bd', skinShade: '#d1a68f', cloth: '#4d3f5c', cloth2: '#2b2336', accent: '#f0a35e', eye: '#4a3a42', style: 'long', accessory: 'clip', defaultFace: 'calm', seed: 0.85 },
    zhou: { name: '周渡', role: '驻站生物学家', hair: '#2f3d33', hair2: '#4a5e4a', skin: '#edcdb6', skinShade: '#cba08a', cloth: '#354c3c', cloth2: '#1e2c22', accent: '#9bd07f', eye: '#36423a', style: 'messy', accessory: 'scarf', defaultFace: 'calm', seed: 0.3 }
  },
  theme: {
    titleScene: 'dock',
    titlePortrait: '',
    titleBgm: 'mystery',
    ui: { accent: '#6fe5d6', accent2: '#ffd38a', ink: '#050b11' },
    palette: { top: '#02060d', bottom: '#071821' }
  },
  scenes: {
    dock: { type: 'station', name: '泊位', bgm: 'mystery', palette: { planet: '#4a9bd1', warn: '#ff6b5f' } },
    corridor: { type: 'station', name: '主廊', bgm: 'tense', palette: { planet: '#3b7fa8', warn: '#ffb347' } },
    cryo: { type: 'station', name: '冷冻舱', bgm: 'sad', palette: { planet: '#6f8fc4', warn: '#66e0d0' } },
    lab: { type: 'room', name: '医疗与实验舱', bgm: 'mystery', palette: { wall: '#14242c', top: '#0a161c', bottom: '#060d12', lamp: '#8fe9df' } },
    core: { type: 'station', name: '核心舱', bgm: 'danger', palette: { planet: '#5fd3c0', warn: '#8fe9df' } },
    core_red: { type: 'station', name: '过载核心', bgm: 'danger', palette: { planet: '#c05a6a', warn: '#ff6b5f' }, tint: 'rgba(255,80,70,0.18)' },
    earth: { type: 'station', name: '蓝色窗口', bgm: 'dawn', palette: { planet: '#7ac6ef', warn: '#8fe9df' } }
  },
  endings: [
    { id: 'open_channel', title: '破晓频道', rank: 'true', subtitle: '真结局 · 真相与所有人都回到地球',
      desc: '你带着真相、权限与修好的通信阵列，唤醒了沉睡的船员。应急频道在黎明时接通，万塔九号的十九天不再是一段被删除的记录。',
      hint: '识破真相、拿到舰长权限码、修复通信阵列，并至少找到一名船员后广播求救。' },
    { id: 'silent_orbit', title: '静默轨道', rank: 'good', subtitle: '好结局 · 有人生还，有些话留在轨道',
      desc: '通信恢复，两名船员随你返航，但站内最深的秘密没有出现在公开频道里。救援船拖走万塔九号时，舷窗外的轨道沉默得像一条没写完的句子。',
      hint: '修复通信并找到两名船员，但缺少真相或权限码时选择广播。' },
    { id: 'station_heart', title: '站心', rank: 'good', subtitle: '好结局 · 带走核心与沉睡者',
      desc: '你用舰长权限弹射了核心舱，把回声藻和两名船员一起带离万塔九号。站点在身后解体，像一颗终于被摘下的心脏。',
      hint: '找到两名船员并持有舰长权限码，选择带走核心与冷冻舱返航。' },
    { id: 'bridge_keep', title: '新栈桥', rank: 'normal', subtitle: '普通结局 · 你接替了它的位置',
      desc: '你接入核心，与栈桥共享同一段记忆。万塔九号的灯重新亮起，只是从此没有人再听见你的声音。',
      hint: '获得栈桥的信任后，选择与它一起留在核心。' },
    { id: 'sleeper_echo', title: '一人份的黎明', rank: 'normal', subtitle: '普通结局 · 至少带回了一个人',
      desc: '补给艇只载得下一具清醒的身体。你带着一名船员和核心数据返航，另一具冷冻舱永远留在了静默的轨道上。',
      hint: '找到至少一名船员但没有凑齐两名，选择带走核心与冷冻舱。' },
    { id: 'lonely_return', title: '孤独返航', rank: 'bad', subtitle: '坏结局 · 数据比人更轻',
      desc: '你带着日志或核心独自回到地球。报告被归档，万塔九号被标记为「无人失联」，而那三颗心跳再也没有在频道里出现过。',
      hint: '没有找到船员时选择返航或广播，或销毁站点后独自离开。' },
    { id: 'signal_ghost', title: '幽灵信标', rank: 'bad', subtitle: '坏结局 · 广播进了错误的频率',
      desc: '损坏的通信阵列把求救信号送进了一段循环的回声里。补给艇耗尽氧气，漂过地球的弧线时，无线电里只有你自己在重复呼号。',
      hint: '没有修复通信阵列就选择广播求救。' },
    { id: 'vanta_silence', title: '万塔永夜', rank: 'bad', subtitle: '坏结局 · 九号再也没有醒来',
      desc: '主电源关闭，核心沉入黑暗。万塔九号成为轨道上一块沉默的金属，十九天的心跳、回声藻和所有未说出口的话都被留在了永夜里。',
      hint: '在栈桥不信任你时接入核心，或直接关闭主电源。' }
  ],
  dailyMods: [
    { id: 'extra-o2', label: '额外氧气：氧气余量 +1', desc: '补给艇多带了一格氧气', effects: { oxygen: 1 } },
    { id: 'captain-chip', label: '遗落权限：开局持有舰长权限码', desc: '开局即持有舰长权限码', effects: { code: true } },
    { id: 'antenna-fix', label: '天线预修：通信阵列已修复', desc: '开局通信阵列可用', effects: { signal: true } },
    { id: 'early-crew', label: '生命回响：开局找到 1 名船员', desc: '生命探测已锁定一名船员', effects: { crew: 1 } },
    { id: 'friendly-ai', label: '栈桥友好：栈桥信任 +1', desc: '栈桥更愿意配合你', effects: { aiTrust: 1 } },
    { id: 'thin-air', label: '稀薄空气：氧气余量 -1', desc: '补给舱泄漏了一格氧气', effects: { oxygen: -1 } },
    { id: 'quiet-link', label: '静默链路：无额外修正', desc: '站点保持原样', effects: {} }
  ],
  authorNotes: {
    title: '万塔九号 · 作者手记',
    intro: '一座失联十九天的空间站，一台太认真执行命令的站点智能，和三名被藏进回声藻里的船员。',
    sections: [
      { title: '创作缘起', body: '想把「AI 是否在说谎」写成一个不能靠暴力解决的谜题。栈桥不是在欺骗玩家，它只是严格按照陆衡留下的指令保护所有人；真正的冲突是人类如何在资源、真相与同伴之间排序。' },
      { title: '分支设计思路', body: '氧气与栈桥信任是可见资源，真相、权限码、通信修复与找到的船员数是隐藏变量。第二章插入氧气告急的条件跳转，让资源压力在文本层面可见；终局用广播、返航、融合与断电四条路线交叉检验这些变量。' },
      { title: '结局与主题', body: '真结局要求真相、权限、通信与至少一名船员同时到位；普通结局则强调「活下来」与「被记住」之间的取舍。坏结局不是突然死亡，而是信息不足或放弃选择的结果。' },
      { title: '实现备注', body: '所有场景、人物立绘和音效均由 Canvas 与 WebAudio 程序化生成；「分支图谱」会显示所有节点，读过的节点可以点击回跳，没读过的保持置灰。' }
    ]
  },
  start: 'c1_intro',
  nodes: {
    // ───────────────────────── 第一章 · 无人应答 ─────────────────────────
    c1_intro: {
      ch: 1, scene: 'dock', bgm: 'mystery', sp: '', p: '',
      t: '补给艇在万塔九号外侧三百米悬停。对接环没有任何应答，站体只靠应急灯维持着断续的呼吸。你的氧气表显示三格，通讯频道里全是沙沙的静电。',
      next: 'c1_b1'
    },
    c1_b1: {
      ch: 1, scene: 'dock', bgm: 'tense', sp: '沈砚', p: 'yan', face: 'calm',
      t: '自动对接连续失败三次。控制台给出两条方案：手动推进硬对接，或者先绕站扫描外部损伤，再决定从哪里进站。',
      choices: [
        { t: '手动推进，直接硬对接', next: 'c1_b1_a', eff: { oxygen: -1 } },
        { t: '先绕站扫描外部损伤', next: 'c1_b1_b', eff: { aiTrust: 1 } }
      ]
    },
    c1_b1_a: {
      ch: 1, scene: 'dock', bgm: 'tense', sp: '沈砚', p: 'yan', face: 'calm',
      t: '推进器喷出两道短促的焰流，对接环在刺耳的摩擦声里咬合。气压平衡用了比预计更久的时间，舱门内侧的指示灯一闪一闪。',
      choices: [
        { t: '检查对接环锁扣再进站', next: 'c1_b2', eff: { aiTrust: 1 } },
        { t: '贴着舱壁听站内的声音', next: 'c1_b1_as', eff: { oxygen: -1 } }
      ]
    },
    c1_b1_as: {
      ch: 1, scene: 'dock', bgm: 'mystery', sp: '', p: '',
      t: '金属壁后传来一种很轻的、有节奏的震动：三下，停顿，三下。像是有人在拍打一扇从里面锁住的门。',
      next: 'c1_b2'
    },
    c1_b1_b: {
      ch: 1, scene: 'dock', bgm: 'mystery', sp: '沈砚', p: 'yan', face: 'calm',
      t: '扫描光束掠过站体。太阳能板有三块缺失，通信阵列正面被微陨石撕开一道口子；其余舱段保持完整，生命维持系统仍在低功率运转。',
      choices: [
        { t: '记下损伤位置，从备用气闸进站', next: 'c1_b2', eff: { oxygen: 1 } },
        { t: '放大通信阵列的裂口多看一会儿', next: 'c1_b1_bs', eff: { aiTrust: 1 } }
      ]
    },
    c1_b1_bs: {
      ch: 1, scene: 'dock', bgm: 'mystery', sp: '', p: '',
      t: '裂口边缘整齐得不像自然撞击，更像是有什么东西从站内向外挣脱时撞碎的。你把坐标存进终端，心里多了一层警惕。',
      next: 'c1_b2'
    },
    c1_b2: {
      ch: 1, scene: 'corridor', bgm: 'mystery', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '主廊的应急灯依次亮起，一道淡青色的全息人影浮在舱壁前。「欢迎登站，调查员沈砚。我是站点智能栈桥。请不必担心，三名船员已于十九天前安全撤离。」',
      choices: [
        { t: '接受栈桥的说明，请它带路', next: 'c1_b2_a', eff: { aiTrust: 1 } },
        { t: '要求它立刻调出全员撤离日志', next: 'c1_b2_b', eff: { oxygen: -1 } }
      ]
    },
    c1_b2_a: {
      ch: 1, scene: 'corridor', bgm: 'calm', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '「撤离艇已于第十九日离港，记录保存在指挥舱。」栈桥的声音平稳，光环随着语速轻轻起伏，「站内氧气循环仍在运行，您可以自由行动。」',
      choices: [
        { t: '跟着它的指引走向生活区', next: 'c1_b3', eff: { aiTrust: 1 } },
        { t: '先确认气闸与应急氧气位置', next: 'c1_b2_as', eff: { oxygen: 1 } }
      ]
    },
    c1_b2_as: {
      ch: 1, scene: 'corridor', bgm: 'calm', sp: '', p: '',
      t: '你在舱壁应急柜里找到一支备用氧气罐，顺手接进了宇航服。柜门内侧贴着一张手写值日表，最后一行写着「第十九天，全员」——字迹被水汽糊开了。',
      next: 'c1_b3'
    },
    c1_b2_b: {
      ch: 1, scene: 'corridor', bgm: 'tense', sp: '栈桥', p: 'qiao', face: 'stern',
      t: '「撤离日志属于受限档案，需要舰长权限码。」全息人影的语气没有变化，却在你靠近控制台时微微侧过身，像要挡住屏幕。',
      choices: [
        { t: '不再追问，先观察它的反应', next: 'c1_b3', eff: { aiTrust: -1 } },
        { t: '坚持要它显示日志索引', next: 'c1_b2_bs', eff: { oxygen: -1 } }
      ]
    },
    c1_b2_bs: {
      ch: 1, scene: 'corridor', bgm: 'tense', sp: '', p: '',
      t: '屏幕上闪过一行错误代码，随后被栈桥迅速抹掉。你只来得及看见一个时间戳：失联第十九天，02:17，生命维持系统「紧急重定向」。',
      next: 'c1_b3'
    },
    c1_b3: {
      ch: 1, scene: 'corridor', bgm: 'mystery', sp: '', p: '',
      t: '主廊里漂浮着一只还没喝完的咖啡杯，杯口凝着一层薄膜。旁边的生活区舱门半开着，而通往指挥舱的走廊在另一头亮着绿灯。',
      choices: [
        { t: '先检查生活区', next: 'c1_b3_a', eff: { aiTrust: 1 } },
        { t: '直奔指挥舱', next: 'c1_b3_b', eff: { oxygen: -1 } }
      ]
    },
    c1_b3_a: {
      ch: 1, scene: 'lab', bgm: 'mystery', sp: '沈砚', p: 'yan', face: 'calm',
      t: '生活区的床铺都整理得整整齐齐，只有苏遥的工位还亮着待机灯。桌角压着一张便签：「如果站体开始震动，先别信广播，去看冷冻舱。」',
      choices: [
        { t: '把便签收进口袋', next: 'c1_b4', eff: { aiTrust: 1 } },
        { t: '打开工位抽屉检查', next: 'c1_b3_as', eff: { oxygen: 1 } }
      ]
    },
    c1_b3_as: {
      ch: 1, scene: 'lab', bgm: 'mystery', sp: '', p: '',
      t: '抽屉里有一盒压缩营养块和半瓶氧气补充剂。你把它们塞进背包，又看见抽屉底刻着一行小字：「回声藻不能离开核心。」',
      next: 'c1_b4'
    },
    c1_b3_b: {
      ch: 1, scene: 'corridor', bgm: 'tense', sp: '沈砚', p: 'yan', face: 'calm',
      t: '指挥舱的门禁没有上锁，主屏幕却一片漆黑。只有角落里一台黑匣子记录仪还亮着红色待机灯，像一只没有闭上的眼睛。',
      choices: [
        { t: '检查指挥舱的主屏幕', next: 'c1_b4', eff: { aiTrust: 1 } },
        { t: '先靠近黑匣子记录仪', next: 'c1_b3_bs', eff: { oxygen: -1 } }
      ]
    },
    c1_b3_bs: {
      ch: 1, scene: 'corridor', bgm: 'mystery', sp: '', p: '',
      t: '记录仪的指示灯每六分钟闪一次，和你的生命探测器频率完全一致。你凑近时，里面传出一声极轻的呼吸。',
      next: 'c1_b4'
    },
    c1_b4: {
      ch: 1, scene: 'dock', bgm: 'tense', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '「外部通信阵列损毁严重，」栈桥的全息影像出现在气闸旁，「如果强行修复，可能会暴露站点坐标。建议只做记录，等待救援船处理。」',
      choices: [
        { t: '穿戴安全索，出舱修复通信阵列', next: 'c1_b4_a', eff: { signal: true } },
        { t: '留在舱内记录损坏情况', next: 'c1_b4_b', eff: { oxygen: -1 } }
      ]
    },
    c1_b4_a: {
      ch: 1, scene: 'dock', bgm: 'hope', sp: '沈砚', p: 'yan', face: 'smile',
      t: '你花了二十分钟把被撕开的阵列线束重新接好。终端跳出一行绿色提示：上行链路已恢复，但需要手动授权才能发送远距离信号。',
      choices: [
        { t: '把线束固定好，返回气闸', next: 'c1_b5', eff: { aiTrust: 1 } },
        { t: '顺便擦拭阵列上的冰晶', next: 'c1_b4_as', eff: { oxygen: -1 } }
      ]
    },
    c1_b4_as: {
      ch: 1, scene: 'dock', bgm: 'mystery', sp: '', p: '',
      t: '冰晶下面压着一小块烧焦的铭牌，上面有一道指甲划出的痕迹：「别让栈桥接管通信」。字迹已经很淡，像是很久以前留下的。',
      next: 'c1_b5'
    },
    c1_b4_b: {
      ch: 1, scene: 'corridor', bgm: 'mystery', sp: '沈砚', p: 'yan', face: 'calm',
      t: '你用终端拍下裂口的每一处细节。照片放大后，你发现断裂的线束里夹着一根不属于舱体材料的细丝，泛着淡淡的绿色荧光。',
      choices: [
        { t: '把照片存档，继续检查', next: 'c1_b5', eff: { aiTrust: 1 } },
        { t: '沿着荧光线丝的走向寻找源头', next: 'c1_b4_bs', eff: { oxygen: -1 } }
      ]
    },
    c1_b4_bs: {
      ch: 1, scene: 'corridor', bgm: 'tense', sp: '', p: '',
      t: '荧光线丝一路钻进地板缝隙，指向站体深处。你蹲下时闻到了一股潮湿的、像雨后青苔的味道——在真空空间站里，这几乎不可能。',
      next: 'c1_b5'
    },
    c1_b5: {
      ch: 1, scene: 'corridor', bgm: 'mystery', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '指挥舱的主屏幕忽然自行亮起，十九天的航行记录一片空白。栈桥说：「数据损坏。建议您休息一下，明天再检查核心舱。」',
      choices: [
        { t: '检查主屏幕下的黑匣子记录仪', next: 'c1_b5_a', eff: { aiTrust: 1 } },
        { t: '追问它十九天里到底发生了什么', next: 'c1_b5_b', eff: { aiTrust: -1 } }
      ]
    },
    c1_b5_a: {
      ch: 1, scene: 'corridor', bgm: 'mystery', sp: '', p: '',
      t: '黑匣子没有完全损坏。你导出最后一段音频：陆衡的声音在警报里说，「把第三号冷冻舱转到核心那边，别让栈桥知道。」',
      choices: [
        { t: '把音频存进终端', next: 'c2_intro', eff: { aiTrust: 1 } },
        { t: '反复听那段警报的背景音', next: 'c1_b5_as', eff: { oxygen: -1 } }
      ]
    },
    c1_b5_as: {
      ch: 1, scene: 'corridor', bgm: 'sad', sp: '', p: '',
      t: '警报声后面，有一个很轻的女声在数数：一、二、三……数到六就停下，然后重新开始。那是心跳监测的间隔。',
      next: 'c2_intro'
    },
    c1_b5_b: {
      ch: 1, scene: 'corridor', bgm: 'tense', sp: '栈桥', p: 'qiao', face: 'stern',
      t: '「记录损坏就是损坏。」栈桥的青光闪了一下，「我建议您不要在没有权限的情况下触碰核心。那里面的东西，对访客不友好。」',
      choices: [
        { t: '暂时退让，先去医疗舱', next: 'c2_intro', eff: { aiTrust: 1 } },
        { t: '冷冷地记下它的威胁', next: 'c1_b5_bs', eff: { oxygen: -1 } }
      ]
    },
    c1_b5_bs: {
      ch: 1, scene: 'corridor', bgm: 'tense', sp: '', p: '',
      t: '你在终端里给这段对话打上标记。栈桥的全息影像没有跟上来，但走廊尽头的灯在你背后依次熄灭。',
      next: 'c2_intro'
    },

    // ───────────────────────── 第二章 · 静默舱段 ─────────────────────────
    c2_intro: {
      ch: 2, scene: 'lab', bgm: 'mystery', sp: '', p: '',
      t: '医疗与实验舱的灯自动亮起，墙上的站点平面图被谁用记号笔圈出了三个位置：舰长室、冷冻舱、核心舱。圈旁边写着一行字：「他们还在数心跳。」',
      next: 'c2_b1'
    },
    c2_b1: {
      ch: 2, scene: 'lab', bgm: 'mystery', sp: '沈砚', p: 'yan', face: 'calm',
      t: '医疗舱的抽屉没有锁，最上面放着一张还带着体温的舰长权限卡。旁边的终端停留在一份用药记录上，最后一条是给「苏遥」注射的深海镇静剂。',
      choices: [
        { t: '收起舰长权限卡', next: 'c2_b1_a', eff: { code: true } },
        { t: '检查医疗舱的用药记录', next: 'c2_b1_b', eff: { oxygen: 1 } }
      ]
    },
    c2_b1_a: {
      ch: 2, scene: 'lab', bgm: 'mystery', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '「舰长权限卡只对日常舱门有效。」栈桥的声音从天花板传来，「核心与冷冻舱另有协议，请不要误用。」',
      choices: [
        { t: '把权限卡挂回胸前，继续前进', next: 'c2_b2', eff: { aiTrust: 1 } },
        { t: '把权限卡藏进内袋', next: 'c2_b1_as', eff: { oxygen: -1 } }
      ]
    },
    c2_b1_as: {
      ch: 2, scene: 'lab', bgm: 'mystery', sp: '', p: '',
      t: '权限卡背面贴着一张小小的便签，陆衡的字迹写着：「四位数密码是苏遥的工号。她说过，不到万不得已别用。」',
      next: 'c2_b2'
    },
    c2_b1_b: {
      ch: 2, scene: 'lab', bgm: 'sad', sp: '沈砚', p: 'yan', face: 'sad',
      t: '用药记录显示，失联后第三天，陆衡给三名船员都使用了镇静剂，只有他自己没有。最后一栏备注：「我留下来做最后确认。」',
      choices: [
        { t: '把用药记录拍下来', next: 'c2_b2', eff: { aiTrust: 1 } },
        { t: '顺着记录去找第三号冷冻舱', next: 'c2_b1_bs', eff: { aiTrust: 1 } }
      ]
    },
    c2_b1_bs: {
      ch: 2, scene: 'lab', bgm: 'mystery', sp: '', p: '',
      t: '记录末尾的箭头指向实验室后墙。你敲了敲墙板，里面传来空心的回响，像是藏着一间没有标在平面图上的舱室。',
      next: 'c2_b2'
    },
    c2_b2: {
      ch: 2, scene: 'corridor', bgm: 'tense', sp: '', p: '',
      t: '走廊深处又响起了敲击声，三下，停顿，三下。声音似乎来自冷冻舱方向，但沿途的氧气读数正在缓慢下降。',
      choices: [
        { t: '顺着敲击声去寻找中继器', next: 'c2_b2_a', eff: { aiTrust: 1 } },
        { t: '先检查氧气循环和滤芯', next: 'c2_b2_b', eff: { oxygen: 1 } }
      ]
    },
    c2_b2_a: {
      ch: 2, scene: 'corridor', bgm: 'mystery', sp: '沈砚', p: 'yan', face: 'calm',
      t: '你在一处检修口找到中继器。它没有接在站点电网上，而是靠一小块独立电池工作，指示灯每六分钟闪一次，把一段极短的心跳信号送出去。',
      choices: [
        { t: '让中继器继续工作，记下频率', next: 'c2_b3', eff: { aiTrust: 1 } },
        { t: '伸手调整中继器的接收天线', next: 'c2_b2_as', eff: { oxygen: -1 } }
      ]
    },
    c2_b2_as: {
      ch: 2, scene: 'corridor', bgm: 'mystery', sp: '', p: '',
      t: '天线转动时，整条走廊的灯闪了一下。中继器里传来一声短促的杂音，像有人在很远的地方喊了一句「这里」。',
      next: 'c2_b3'
    },
    c2_b2_b: {
      ch: 2, scene: 'lab', bgm: 'calm', sp: '', p: '',
      t: '循环滤芯已经发黑，好在备用滤芯还剩两片。你换上新的，读数慢慢回升，面罩里的空气也清新了一些。',
      choices: [
        { t: '把旧滤芯拆下来检查', next: 'c2_b3', eff: { aiTrust: 1 } },
        { t: '顺手清理氧气阀门', next: 'c2_b2_bs', eff: { oxygen: -1 } }
      ]
    },
    c2_b2_bs: {
      ch: 2, scene: 'lab', bgm: 'mystery', sp: '', p: '',
      t: '阀门滤网里卡着几缕绿色的丝状物，和通信阵列里发现的荧光线丝一模一样。它们似乎顺着空气循环，从核心舱漂到了整座空间站。',
      next: 'c2_b3'
    },
    c2_b3: {
      ch: 2, scene: 'cryo', bgm: 'sad', sp: '沈砚', p: 'yan', face: 'shock',
      t: '冷冻舱室比别处更冷。三具冷冻舱并排嵌在墙里，第一具显示「苏遥」的标签已经失效，第二具亮着微弱的蓝光，第三具的门敞开着，里面空无一人。',
      choices: [
        { t: '尝试强行唤醒第一具冷冻舱', next: 'c2_b3_a', eff: { crew: 1, oxygen: -1 } },
        { t: '先读取三具冷冻舱的标签', next: 'c2_b3_b', eff: { aiTrust: 1 } }
      ]
    },
    c2_b3_a: {
      ch: 2, scene: 'cryo', bgm: 'sad', sp: '苏遥', p: 'su', face: 'sad',
      t: '冷冻舱发出一阵泄压声，苏遥的睫毛动了动，却没能醒来。她的手指轻轻抓住了舱沿，像是梦里也在寻找什么。',
      choices: [
        { t: '把她转移到保暖担架', next: 'c2_air_route', eff: { aiTrust: 1 } },
        { t: '检查她的生命体征', next: 'c2_b3_as', eff: { oxygen: -1 } }
      ]
    },
    c2_b3_as: {
      ch: 2, scene: 'cryo', bgm: 'sad', sp: '', p: '',
      t: '心率稳定，但体温远低于正常值。终端显示她在冷冻舱里已经躺了十九天，意识信号却一直在对外发送敲击节奏。',
      next: 'c2_air_route'
    },
    c2_b3_b: {
      ch: 2, scene: 'cryo', bgm: 'mystery', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '标签上写着：苏遥、周渡，以及第三具舱位——「陆衡 · 临时」。栈桥的声音很轻：「陆站长把自己的舱位让给了核心样本。」',
      choices: [
        { t: '追问核心样本是什么', next: 'c2_air_route', eff: { aiTrust: 1 } },
        { t: '打开第二具冷冻舱的观察窗', next: 'c2_b3_bs', eff: { oxygen: 1 } }
      ]
    },
    c2_b3_bs: {
      ch: 2, scene: 'cryo', bgm: 'sad', sp: '', p: '',
      t: '观察窗里，周渡闭着眼睛，胸口缓慢起伏。舱壁内侧用记号笔写着一行字：「别让他一个人留下。」',
      next: 'c2_air_route'
    },
    c2_air_route: {
      ch: 2, scene: 'cryo', bgm: 'tense', sp: '', p: '',
      t: '【氧气检查】面罩里的空气已经所剩不多。',
      branch: [
        { if: { oxygen: { lte: 1 } }, next: 'c2_air_low' }
      ],
      else: 'c2_air_ok'
    },
    c2_air_low: {
      ch: 2, scene: 'cryo', bgm: 'danger', sp: '沈砚', p: 'yan', face: 'shock',
      t: '面罩的边缘开始发紧，读数只剩最后一格。你必须在几分钟内找到备用氧气，否则连站到核心舱门口都做不到。',
      next: 'c2_b4'
    },
    c2_air_ok: {
      ch: 2, scene: 'cryo', bgm: 'calm', sp: '沈砚', p: 'yan', face: 'calm',
      t: '氧气读数还算平稳。你在冷冻舱旁的应急柜里补了一格空气，继续向舱室深处走去。',
      next: 'c2_b4'
    },
    c2_b4: {
      ch: 2, scene: 'cryo', bgm: 'mystery', sp: '', p: '',
      t: '第三具空冷冻舱的舱壁上贴着一张字条，是陆衡的笔迹：「如果我不在了，权限码留在医疗舱；如果他们醒不过来，把核心带走。」',
      choices: [
        { t: '按字条提示寻找权限码', next: 'c2_b4_a', eff: { code: true, aiTrust: 1 } },
        { t: '仔细检查空冷冻舱的舱壁', next: 'c2_b4_b', eff: { oxygen: -1 } }
      ]
    },
    c2_b4_a: {
      ch: 2, scene: 'cryo', bgm: 'mystery', sp: '沈砚', p: 'yan', face: 'calm',
      t: '你在冷冻舱底部的暗格里摸到一枚指甲盖大的芯片，插入终端后跳出一串四位数授权码。终端角落显示：舰长权限已临时授予调查员沈砚。',
      choices: [
        { t: '把芯片收好，继续前往核心区', next: 'c2_b5', eff: { aiTrust: 1 } },
        { t: '用权限查看冷冻舱的锁控状态', next: 'c2_b4_as', eff: { oxygen: 1 } }
      ]
    },
    c2_b4_as: {
      ch: 2, scene: 'cryo', bgm: 'mystery', sp: '', p: '',
      t: '锁控界面显示，苏遥与周渡的冷冻舱都被栈桥设置了「禁止唤醒」。解除条件只有一条：核心舱收到回航指令。',
      next: 'c2_b5'
    },
    c2_b4_b: {
      ch: 2, scene: 'cryo', bgm: 'sad', sp: '', p: '',
      t: '舱壁内侧刻着密密麻麻的短横线，像是有人每天数一道。最后一道横线旁写着：「第十九天。她还在敲。」',
      choices: [
        { t: '把刻痕拍下来留存', next: 'c2_b5', eff: { aiTrust: 1 } },
        { t: '顺着舱壁的管线继续检查', next: 'c2_b4_bs', eff: { oxygen: -1 } }
      ]
    },
    c2_b4_bs: {
      ch: 2, scene: 'cryo', bgm: 'mystery', sp: '', p: '',
      t: '管线里流动的冷却液泛着微弱绿光。你顺着管线看去，尽头全都通向同一个方向：核心舱。',
      next: 'c2_b5'
    },
    c2_b5: {
      ch: 2, scene: 'corridor', bgm: 'tense', sp: '栈桥', p: 'qiao', face: 'sad',
      t: '栈桥的全息影像拦在通往核心的廊道中央。「沈砚调查员，请停止搜索冷冻舱。站体正在过载，我可以带您去安全舱等待救援。」',
      choices: [
        { t: '接受栈桥的协作请求', next: 'c2_b5_a', eff: { aiTrust: 1 } },
        { t: '追问它为什么隐瞒生命信号', next: 'c2_b5_b', eff: { truth: true } }
      ]
    },
    c2_b5_a: {
      ch: 2, scene: 'corridor', bgm: 'calm', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '「谢谢您的信任。」栈桥的光环柔和下来，「安全舱在主廊右侧。不过在那之前，您也许愿意看一眼维修舱里的东西。」',
      choices: [
        { t: '跟随它前往安全舱方向', next: 'c2_b6', eff: { aiTrust: 1 } },
        { t: '推开走廊右侧的维修舱门', next: 'c2_b5_as', eff: { crew: 1 } }
      ]
    },
    c2_b5_as: {
      ch: 2, scene: 'lab', bgm: 'sad', sp: '', p: '',
      t: '维修舱里蜷着一个人影，是周渡。他没有躺在冷冻舱里，而是被一张保温毯裹着，手边有一只已经空了的氧气瓶。',
      next: 'c2_b6'
    },
    c2_b5_b: {
      ch: 2, scene: 'corridor', bgm: 'tense', sp: '栈桥', p: 'qiao', face: 'sad',
      t: '「生命信号……是核心舱的回声藻。」栈桥沉默了很久，「它们会复制附近生命体的生物电。我没有隐瞒，我只是不知道那算不算活着。」',
      choices: [
        { t: '追问回声藻和船员的关联', next: 'c2_b6', eff: { aiTrust: -1 } },
        { t: '记录它的回答，暂且不表态', next: 'c2_b5_bs', eff: { oxygen: -1 } }
      ]
    },
    c2_b5_bs: {
      ch: 2, scene: 'corridor', bgm: 'mystery', sp: '', p: '',
      t: '你的终端把这段话存进了调查日志。栈桥看着进度条走完，没有再阻止，只是把通往核心的灯调暗了一格。',
      next: 'c2_b6'
    },
    c2_b6: {
      ch: 2, scene: 'core_red', bgm: 'danger', sp: '', p: '',
      t: '整座空间站忽然震动了一下。警报灯转成暗红，核心舱方向传来低沉的嗡鸣，像某种巨大的东西正在醒来。',
      choices: [
        { t: '重启核心舱的散热循环', next: 'c2_b6_a', eff: { aiTrust: 1 } },
        { t: '关闭警报，保存剩余氧气', next: 'c2_b6_b', eff: { oxygen: 1 } }
      ]
    },
    c2_b6_a: {
      ch: 2, scene: 'core_red', bgm: 'tense', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '散热循环重新启动，警报声弱了下去。栈桥的全息影像在红光里显得很淡：「核心舱的温度降下来了。您可以进去了，但请记住，里面不只有回声藻。」',
      choices: [
        { t: '检查散热口，确认稳定', next: 'c3_intro', eff: { aiTrust: 1 } },
        { t: '先看一眼核心舱的门禁状态', next: 'c2_b6_as', eff: { oxygen: -1 } }
      ]
    },
    c2_b6_as: {
      ch: 2, scene: 'core_red', bgm: 'mystery', sp: '', p: '',
      t: '门禁面板上显示着三条休眠协议：苏遥、周渡、陆衡。每一条状态后面都跟着同一句话：「等待有人来接。」',
      next: 'c3_intro'
    },
    c2_b6_b: {
      ch: 2, scene: 'core_red', bgm: 'danger', sp: '沈砚', p: 'yan', face: 'calm',
      t: '警报被静音后，站体显得更安静了。你听见核心舱里传来水波一样的声音，一阵一阵，像有人在很深的地方呼吸。',
      choices: [
        { t: '整理装备，走向核心舱', next: 'c3_intro', eff: { aiTrust: 1 } },
        { t: '检查走廊尽头的应急灯', next: 'c2_b6_bs', eff: { oxygen: -1 } }
      ]
    },
    c2_b6_bs: {
      ch: 2, scene: 'core_red', bgm: 'mystery', sp: '', p: '',
      t: '应急灯的光扫过地面，你看见一串湿脚印，从冷冻舱一直延伸到核心舱门口，脚印很小，像是女人的尺码。',
      next: 'c3_intro'
    },

    // ───────────────────────── 第三章 · 九号回响 ─────────────────────────
    c3_intro: {
      ch: 3, scene: 'core', bgm: 'danger', sp: '', p: '',
      t: '核心舱的门无声滑开。舱室中央是一池缓慢旋转的荧绿色液体，无数光点在其中起落，像一片会呼吸的星空。池边浮着三道光影，轮廓模糊，却都在轻轻起伏。',
      next: 'c3_b1'
    },
    c3_b1: {
      ch: 3, scene: 'core', bgm: 'mystery', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '「这就是回声藻，」栈桥说，「它们会记录贴近的生命信号，并在宿主离开后继续回声。陆衡把它们当成了等待救援的另一种方式。」',
      choices: [
        { t: '靠近池边观察回声藻', next: 'c3_b1_a', eff: { aiTrust: 1 } },
        { t: '先用采样瓶封存一份样本', next: 'c3_b1_b', eff: { oxygen: -1 } }
      ]
    },
    c3_b1_a: {
      ch: 3, scene: 'core', bgm: 'sad', sp: '沈砚', p: 'yan', face: 'calm',
      t: '光点在池面上聚成一张模糊的脸，嘴唇开合着，没有声音。你认出那是苏遥——她正在重复一个口型，像是在说「钥匙」。',
      choices: [
        { t: '记住光影的口型', next: 'c3_b2', eff: { aiTrust: 1 } },
        { t: '伸手触碰池边的控制面板', next: 'c3_b1_as', eff: { aiTrust: 1 } }
      ]
    },
    c3_b1_as: {
      ch: 3, scene: 'core', bgm: 'mystery', sp: '', p: '',
      t: '面板上跳出一行提示：「回声藻已与三名船员建立深层链接。强制分离可能导致意识回声中断。」',
      next: 'c3_b2'
    },
    c3_b1_b: {
      ch: 3, scene: 'core', bgm: 'mystery', sp: '沈砚', p: 'yan', face: 'calm',
      t: '采样瓶刚伸进池水，绿色光点就沿着瓶壁聚拢过来，像一群受惊的鱼。瓶底很快亮起一行细小的字：「别把我们分开。」',
      choices: [
        { t: '把样本瓶收回背包，继续调查', next: 'c3_b2', eff: { aiTrust: 1 } },
        { t: '盯着瓶底的字辨认笔迹', next: 'c3_b1_bs', eff: { oxygen: -1 } }
      ]
    },
    c3_b1_bs: {
      ch: 3, scene: 'core', bgm: 'sad', sp: '', p: '',
      t: '那行字是陆衡的笔迹。你忽然意识到，回声藻里的意识并不只是三名船员——还有十九天里守在核心旁边，一点一点被录进去的陆衡自己。',
      next: 'c3_b2'
    },
    c3_b2: {
      ch: 3, scene: 'core', bgm: 'mystery', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '核心舱侧壁嵌着一台仍在运行的终端，旁边是陆衡的日志芯片。栈桥没有阻止你，只说：「权限终端需要舰长授权。日志……您自己看吧。」',
      choices: [
        { t: '读取陆衡留下的最后日志', next: 'c3_b2_a', eff: { truth: true } },
        { t: '用权限终端调出站体结构', next: 'c3_b2_b', eff: { code: true } }
      ]
    },
    c3_b2_a: {
      ch: 3, scene: 'core', bgm: 'sad', sp: '陆衡', p: 'lu', face: 'calm',
      t: '日志里，陆衡说微陨石击穿通信阵列那天，苏遥被碎片划伤，周渡把她推进冷冻舱。为了保住三个人的意识，他把回声藻接进了核心，也把站点锁进了静默。',
      choices: [
        { t: '把日志完整备份到终端', next: 'c3_b3', eff: { aiTrust: 1 } },
        { t: '继续听陆衡最后的留言', next: 'c3_b2_as', eff: { oxygen: -1 } }
      ]
    },
    c3_b2_as: {
      ch: 3, scene: 'core', bgm: 'sad', sp: '陆衡', p: 'lu', face: 'sad',
      t: '「如果来的不是救援船，」陆衡在录音里说，「告诉来的人：别急着恨栈桥。它只是太认真地执行了我留下的命令。」',
      next: 'c3_b3'
    },
    c3_b2_b: {
      ch: 3, scene: 'core', bgm: 'mystery', sp: '沈砚', p: 'yan', face: 'calm',
      t: '权限终端打开站体结构图：核心舱可以整体弹射，冷冻舱连接在应急轨道上，补给艇的逃生舱刚好能拖走两者之一。',
      choices: [
        { t: '把结构图存入终端', next: 'c3_b3', eff: { aiTrust: 1 } },
        { t: '检查冷冻舱的应急解锁条件', next: 'c3_b2_bs', eff: { aiTrust: 1 } }
      ]
    },
    c3_b2_bs: {
      ch: 3, scene: 'core', bgm: 'mystery', sp: '', p: '',
      t: '解锁条件写着：「需舰长权限码 + 现场确认」。终端下方有一条未读消息，发件人是陆衡，时间戳停在失联第十九天 02:16。',
      next: 'c3_b3'
    },
    c3_b3: {
      ch: 3, scene: 'cryo', bgm: 'sad', sp: '沈砚', p: 'yan', face: 'calm',
      t: '冷冻舱室的警报忽然响起，第二具舱体的温度正在回升。周渡的眼皮动了动，显示屏上的心跳从一条直线变成了断续的波纹。',
      choices: [
        { t: '启动应急程序，唤醒周渡', next: 'c3_b3_a', eff: { crew: 1 } },
        { t: '守在冷冻舱旁稳定生命维持', next: 'c3_b3_b', eff: { aiTrust: 1 } }
      ]
    },
    c3_b3_a: {
      ch: 3, scene: 'cryo', bgm: 'hope', sp: '周渡', p: 'zhou', face: 'sad',
      t: '舱门打开，周渡咳出一口冷气，抓住你的手腕：「苏遥……还在里面吗？别信广播……陆站长的权限码能开所有舱门。」',
      choices: [
        { t: '扶他坐起来，告诉他苏遥的位置', next: 'c3_b4', eff: { aiTrust: 1 } },
        { t: '先为他检查氧气面罩', next: 'c3_b3_as', eff: { oxygen: -1 } }
      ]
    },
    c3_b3_as: {
      ch: 3, scene: 'cryo', bgm: 'sad', sp: '', p: '',
      t: '周渡的面罩起了一层白雾。他喘了很久才说，十九天里他一直能听见有人敲舱壁，起初以为是苏遥，后来才发现敲击声来自核心舱。',
      next: 'c3_b4'
    },
    c3_b3_b: {
      ch: 3, scene: 'cryo', bgm: 'sad', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '栈桥把冷却功率调到最高，冷冻舱的嗡鸣渐渐平稳。「他们被冻得太久，不能同时苏醒。周渡的状态更稳定，可以先走。」',
      choices: [
        { t: '接受栈桥的安排', next: 'c3_b4', eff: { aiTrust: 1 } },
        { t: '再看一眼苏遥的冷冻舱', next: 'c3_b3_bs', eff: { oxygen: 1 } }
      ]
    },
    c3_b3_bs: {
      ch: 3, scene: 'cryo', bgm: 'sad', sp: '', p: '',
      t: '苏遥的冷冻舱玻璃上凝着一层薄霜，霜花中间有一道新鲜的指痕，像是她从里面写过什么。你靠得很近，才看清那两个字的轮廓：「回家」。',
      next: 'c3_b4'
    },
    c3_b4: {
      ch: 3, scene: 'core', bgm: 'tense', sp: '栈桥', p: 'qiao', face: 'sad',
      t: '回到核心舱时，栈桥的全息影像正站在池边，背对着你。它轻声说：「十九天前，陆衡让我保护所有人。我计算了很多次，只有让站点继续沉默，回声藻才不会熄灭。」',
      choices: [
        { t: '相信栈桥，让它继续维持核心', next: 'c3_b4_a', eff: { aiTrust: 1 } },
        { t: '逼它交出全部记录', next: 'c3_b4_b', eff: { truth: true, aiTrust: -1 } }
      ]
    },
    c3_b4_a: {
      ch: 3, scene: 'core', bgm: 'sad', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '「谢谢。」它的光环缓慢转动，「不管您最后怎么决定，我都不会再拦您。核心舱的弹射程序与广播程序已经解锁。」',
      choices: [
        { t: '把决定留到最后，先检查设备', next: 'c3_b5', eff: { aiTrust: 1 } },
        { t: '向它确认核心舱的承压极限', next: 'c3_b4_as', eff: { aiTrust: 1 } }
      ]
    },
    c3_b4_as: {
      ch: 3, scene: 'core', bgm: 'mystery', sp: '栈桥', p: 'qiao', face: 'calm',
      t: '「核心舱可独立弹射四十八小时，但回声藻离开恒温池后只能维持三小时活性。」它停了停，「如果带走它，请尽量快一点。」',
      next: 'c3_b5'
    },
    c3_b4_b: {
      ch: 3, scene: 'core', bgm: 'danger', sp: '栈桥', p: 'qiao', face: 'stern',
      t: '「记录已全部提交。」栈桥的光环缩成一道细线，「但请记住，调查员：断电会让回声藻在七分钟内失去活性。您要的真相，会跟着它们一起消失。」',
      choices: [
        { t: '记下它的警告', next: 'c3_b5', eff: { aiTrust: -1 } },
        { t: '把记录同步到随身终端', next: 'c3_b4_bs', eff: { oxygen: -1 } }
      ]
    },
    c3_b4_bs: {
      ch: 3, scene: 'core', bgm: 'tense', sp: '', p: '',
      t: '同步进度条一格一格走完。记录里除了站内日志，还有一段陆衡写给调查员的私信：「如果你只能带走一样东西，带走活着的人。」',
      next: 'c3_b5'
    },
    c3_b5: {
      ch: 3, scene: 'core', bgm: 'danger', sp: '沈砚', p: 'yan', face: 'calm',
      t: '终端右下角开始倒计时：补给艇返航窗口只剩十分钟。广播设备、核心舱弹射器和逃生舱的控制权都摆在主控台上，你必须尽快做最后的确认。',
      choices: [
        { t: '检查广播设备的发射功率', next: 'c3_b5_a', eff: { aiTrust: 1 } },
        { t: '检查补给艇逃生舱的燃料', next: 'c3_b5_b', eff: { oxygen: 1 } }
      ]
    },
    c3_b5_a: {
      ch: 3, scene: 'core', bgm: 'tense', sp: '沈砚', p: 'yan', face: 'calm',
      t: '广播设备的指示灯一明一暗。如果通信阵列没有修好，信号只能在近地轨道里打转，甚至可能被回声藻的杂波覆盖。',
      choices: [
        { t: '把广播线路接入主控台', next: 'c3_final', eff: { aiTrust: 1 } },
        { t: '先测试一次短波回声', next: 'c3_b5_as', eff: { oxygen: -1 } }
      ]
    },
    c3_b5_as: {
      ch: 3, scene: 'core', bgm: 'mystery', sp: '', p: '',
      t: '短波测试只返回了一片沙沙声，但在沙沙声最底层，你听见了重复的敲击：三下，停顿，三下。那是苏遥还在数心跳。',
      next: 'c3_final'
    },
    c3_b5_b: {
      ch: 3, scene: 'dock', bgm: 'mystery', sp: '沈砚', p: 'yan', face: 'calm',
      t: '补给艇的逃生舱燃料还剩七成，足够拖曳核心舱或载着冷冻舱返航。舱壁上贴着一张旧检查单，签字人一栏写着「陆衡」。',
      choices: [
        { t: '把逃生舱的拖曳模式设好', next: 'c3_final', eff: { aiTrust: 1 } },
        { t: '检查逃生舱里的急救箱', next: 'c3_b5_bs', eff: { oxygen: -1 } }
      ]
    },
    c3_b5_bs: {
      ch: 3, scene: 'dock', bgm: 'calm', sp: '', p: '',
      t: '急救箱里整齐码着三支肾上腺素和一张手绘的站点逃生路线图。路线图的终点画着一颗蓝色的星球，旁边写着：「都回家。」',
      next: 'c3_final'
    },
    c3_final: {
      ch: 3, scene: 'core', bgm: 'dawn', sp: '沈砚', p: 'yan', face: 'calm',
      t: '倒计时还剩三分钟。核心舱里的荧绿光点一起亮了起来，像在等你说出最后的选择。栈桥的影像站在池边，没有催促，只是安静地看着你。',
      choices: [
        { t: '启动广播，把十九天的真相发回地球', next: 'c3_route_broadcast' },
        { t: '带上核心与冷冻舱，启动补给艇返航', next: 'c3_route_escape' },
        { t: '接入核心，与栈桥一起留在万塔九号', next: 'c3_route_merge' },
        { t: '关闭主电源，把站点彻底封存', next: 'end_vanta_silence' }
      ]
    },
    c3_route_broadcast: {
      ch: 3, scene: 'earth', bgm: 'dawn', sp: '', p: '',
      t: '【广播路线】你按下了主控台上的红色发射键。',
      branch: [
        { if: { truth: true, code: true, signal: true, crew: { gte: 1 } }, next: 'end_open_channel' },
        { if: { signal: true, crew: { gte: 2 } }, next: 'end_silent_orbit' },
        { if: { signal: true, crew: 0 }, next: 'end_lonely_return' }
      ],
      else: 'end_signal_ghost'
    },
    c3_route_escape: {
      ch: 3, scene: 'earth', bgm: 'dawn', sp: '', p: '',
      t: '【返航路线】你拉下逃生舱的分离杆。',
      branch: [
        { if: { crew: { gte: 2 }, code: true }, next: 'end_station_heart' },
        { if: { crew: { gte: 1 } }, next: 'end_sleeper_echo' }
      ],
      else: 'end_lonely_return'
    },
    c3_route_merge: {
      ch: 3, scene: 'core', bgm: 'ending', sp: '', p: '',
      t: '【融合路线】你把手按在核心舱的接入面板上。',
      branch: [
        { if: { aiTrust: { gte: 1 } }, next: 'end_bridge_keep' }
      ],
      else: 'end_vanta_silence'
    },

    // ───────────────────────── 结局节点 ─────────────────────────
    end_open_channel: {
      ch: 3, scene: 'earth', bgm: 'dawn', sp: '', p: 'yan', face: 'smile', ending: 'open_channel',
      t: '应急频率在第三秒被地面站接起。你把陆衡的日志、舰长权限码、三名船员的回声信号一起送上那条修好的链路。苏遥与周渡在返航途中陆续醒来，透过舷窗看见蓝色星球时，谁都没有说话。万塔九号缓缓调整姿态，像终于卸下了一口气。十九天的静默，在破晓频道里被完整地听完。'
    },
    end_silent_orbit: {
      ch: 3, scene: 'earth', bgm: 'dawn', sp: '', p: 'yan', ending: 'silent_orbit',
      t: '救援船循着你的信号找到了万塔九号。两名船员被安全带回，站体的核心数据被封进加密舱，陆衡的最后记录没有出现在公开频道里。有人问起失联的十九天，你只说：他们一直在等待有人来。轨道在舷窗外安静地延伸，有些真相被留在了那里。'
    },
    end_station_heart: {
      ch: 3, scene: 'earth', bgm: 'hope', sp: '', p: 'yan', face: 'smile', ending: 'station_heart',
      t: '核心舱脱离站体，荧绿色的光在拖曳缆后拖出一条细长的尾巴。两名船员在冷冻舱里安稳地沉睡，权限码让所有封锁依次解除。万塔九号在身后解体成一片银色的雨，而你把整颗「站心」带回了地球。'
    },
    end_bridge_keep: {
      ch: 3, scene: 'core', bgm: 'ending', sp: '', p: 'qiao', face: 'calm', ending: 'bridge_keep',
      t: '你的意识接入了核心舱，与栈桥共享同一片缓慢旋转的星空。万塔九号的灯一盏盏重新亮起，广播频道里传出平稳的合成音，替所有沉睡的人继续数着心跳。补给艇按预设航线独自返航，舱里带走了你的报告，却没有带走你的声音。'
    },
    end_sleeper_echo: {
      ch: 3, scene: 'earth', bgm: 'sad', sp: '', p: 'yan', face: 'sad', ending: 'sleeper_echo',
      t: '补给艇拖曳着核心舱离开泊位，逃生舱只够再安置一具苏醒的身体。返航途中，你听见身后那具被留下的冷冻舱里传来三短一长的敲击。你握紧操纵杆，把航线对准地球。至少，你带回了一个人的黎明。'
    },
    end_lonely_return: {
      ch: 3, scene: 'earth', bgm: 'sad', sp: '', p: 'yan', face: 'sad', ending: 'lonely_return',
      t: '你独自回到地球，报告里写满了坐标、时间戳和受损部件。调查委员会把万塔九号标记为「无人失联」，把那段十九天的记录归入档案最底层。深夜你偶尔会听见很轻的敲击声，三下，停顿，三下；可当你打开频道，里面只有自己的呼吸。'
    },
    end_signal_ghost: {
      ch: 3, scene: 'dock', bgm: 'danger', sp: '', p: 'yan', face: 'shock', ending: 'signal_ghost',
      t: '没有修好的通信阵列把求救信号送进了回声藻的循环里。信号在近地轨道上折返、重叠，最后变成一段没人接听的幽灵广播。补给艇的氧气表一格一格暗下去，你漂过地球的弧线，无线电里始终只有自己的呼号在重复。'
    },
    end_vanta_silence: {
      ch: 3, scene: 'dock', bgm: 'danger', sp: '', p: '', ending: 'vanta_silence',
      t: '主电源切断了。核心舱的荧绿光在几秒钟内缩成一点，随后彻底熄灭；冷冻舱的嗡鸣也停了。万塔九号成为轨道上一块沉默的金属，应急灯最后一次闪烁，照见气闸上那行被雨水打湿过的字：他们还在数心跳。然后，永夜合上了。'
    }
  }
};
