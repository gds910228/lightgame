// 《初创三十天》剧情节点数据 —— 数据与叙事引擎完全分离。按天推进：每个节点带 day 字段（1-30）。
export const STORY = {
  id: 'thirty-day-startup',
  title: '初创三十天',
  enTitle: 'THIRTY DAYS OF STARTUP',
  subtitle: '星火匣 · 按天推进的职场生存叙事',
  intro: '老同学陆沉把你拉进一家只有四张工位的初创公司「星火匣」。账上的钱只够撑三十天，产品还没上线，技术合伙人想走，投资人只回了一句「下周看看」。你被推上临时负责人的位置——三十天后，这家公司要么活下去，要么体面地消失。',
  prefix: 'tds.',
  version: '1.0.0',
  spec: { minChapters: 5, minBranchNodes: 40, minEndings: 6, minHiddenVarsAffectingBranches: 3, assertions: 49, days: 30 },
  dayLabel: '第 {d} 天',
  chapters: [
    { n: 1, kicker: '第一周', title: '第 1–6 天', sub: '入职 · 四张工位与三十天' },
    { n: 2, kicker: '第二周', title: '第 7–12 天', sub: '方向 · 客户与抽屉里的秘密' },
    { n: 3, kicker: '第三周', title: '第 13–18 天', sub: '上线 · 尽调与现金流' },
    { n: 4, kicker: '第四周', title: '第 19–24 天', sub: '过桥 · 裁员与转型' },
    { n: 5, kicker: '第五周', title: '第 25–30 天', sub: '倒计时 · 最后的路口' }
  ],
  vars: {
    runway: { init: 3, min: 0, max: 4, hidden: false, label: '资金月数' },
    product: { init: 0, min: 0, max: 3, hidden: false, label: '产品成熟' },
    team: { init: 0, min: -1, max: 2, hidden: false, label: '团队信任' },
    launch: { init: false, hidden: true, label: '产品上线' },
    investor: { init: false, hidden: true, label: '投资意向' },
    secret: { init: false, hidden: true, label: '创始人秘密' },
    pivot: { init: false, hidden: true, label: '决定转型' }
  },
  characters: {
    zhou: { name: '周野', role: '临时负责人 · 产品合伙人', hair: '#2a2d35', hair2: '#454b58', skin: '#efd0bc', skinShade: '#cfa48d', cloth: '#2f4a5c', cloth2: '#1a2b36', accent: '#f0b45a', eye: '#3c4150', style: 'messy', accessory: 'pin', defaultFace: 'calm', seed: 0.1 },
    lu: { name: '陆沉', role: '星火匣创始人 · CEO', hair: '#332c2a', hair2: '#544744', skin: '#ebcbb6', skinShade: '#c9a18b', cloth: '#3c3b42', cloth2: '#232228', accent: '#6fcfc0', eye: '#3e352f', style: 'short', accessory: 'glasses', defaultFace: 'calm', seed: 0.3 },
    su: { name: '苏晴', role: '技术合伙人 · CTO', hair: '#2e2a3c', hair2: '#4b4360', skin: '#f2d2be', skinShade: '#d3a791', cloth: '#355a54', cloth2: '#1d322e', accent: '#e8a05e', eye: '#443a4a', style: 'long', accessory: 'clip', defaultFace: 'calm', seed: 0.55 },
    zhao: { name: '老赵', role: '天使投资人', hair: '#8f9297', hair2: '#b3b6ba', skin: '#e6c6ae', skinShade: '#c39a81', cloth: '#333a45', cloth2: '#1d2229', accent: '#d2a65e', eye: '#3d3830', style: 'short', accessory: 'tie', defaultFace: 'calm', seed: 0.75 },
    man: { name: '小满', role: '运营实习生', hair: '#3a2c31', hair2: '#5d464c', skin: '#f4d4c2', skinShade: '#d6aa94', cloth: '#a84f5c', cloth2: '#5c2a32', accent: '#ffd08a', eye: '#4a3840', style: 'bun', accessory: 'pin', defaultFace: 'smile', seed: 0.9 }
  },
  theme: {
    titleScene: 'office_night',
    titlePortrait: '',
    titleBgm: 'office',
    ui: { accent: '#6fd9c9', accent2: '#ffc978', ink: '#060a0f' },
    palette: { top: '#0b1824', bottom: '#172c3a' }
  },
  scenes: {
    office: { type: 'office', name: '星火匣工位', bgm: 'office', palette: { top: '#0c1c2a', bottom: '#152c3c', accent: '#6fd9c9' } },
    office_night: { type: 'office', name: '深夜工位', bgm: 'mystery', palette: { top: '#07121d', bottom: '#0d2230', accent: '#ffc978' }, tint: 'rgba(20,40,80,0.2)' },
    meeting: { type: 'room', name: '会议室', bgm: 'office', palette: { wall: '#1c252c', top: '#0f171d', bottom: '#080d11', lamp: '#d9eef0' } },
    cafe: { type: 'loft', name: '街角面馆', bgm: 'calm', palette: { top: '#221a1d', bottom: '#33242a', accent: '#ffbf7a' } },
    street: { type: 'road', name: '园区外街道', bgm: 'office', palette: { top: '#162536', bottom: '#a4806a' } },
    pitch: { type: 'office', name: '发布会现场', bgm: 'hope', palette: { top: '#0a1a2a', bottom: '#244055', accent: '#ffd27a' } },
    closing: { type: 'office', name: '空工位', bgm: 'sad', palette: { top: '#0b1218', bottom: '#141e26', accent: '#8fa3ad' }, tint: 'rgba(80,90,100,0.18)' }
  },
  endings: [
    { id: 'series_a', title: 'A 轮钟声', rank: 'true', subtitle: '真结局 · 三十天换来一张真正的船票',
      desc: '产品上线，投资人点头，团队愿意留下，抽屉里的秘密也被摊在灯下。三十天后的清晨，星火匣搬进了有落地窗的新办公室，门口挂着那块手写的旧招牌。',
      hint: '让产品上线、拿到投资意向、团队信任不低于 1，并知道创始人秘密，在发布会上公开一切。' },
    { id: 'acquired', title: '第三十天的手柄', rank: 'good', subtitle: '好结局 · 把公司交给能接住它的人',
      desc: '收购协议在第三十天下午签下。大厂接走了星火匣的代码和四个人的社保，陆沉第一次准时下班，你们在面馆里吃了顿像庆功又像告别晚饭的饭。',
      hint: '拥有投资意向且团队信任不低于 1，选择接受收购。' },
    { id: 'pivot_shop', title: '转角的咖啡小店', rank: 'good', subtitle: '好结局 · 换个方向活下来',
      desc: '星火匣改成了街角的一家社区小店：点单、记账、邻里拼单。产品不再性感，却每天都在被真实的人使用。账本上的数字慢慢由红转黑，你们终于学会了先活下来。',
      hint: '决定转型并让产品上线，选择改做社区小店。' },
    { id: 'bootstrap', title: '细水长流', rank: 'normal', subtitle: '普通结局 · 没有融资，也还没死',
      desc: '没有投资人，没有发布会，星火匣靠面馆和几家小店的定制单活了下来。收入不多，但足够交房租和发工资。三十天之后还有三十天，你们决定慢慢做。',
      hint: '产品上线、团队还在，但没有投资意向，选择发布或转型。' },
    { id: 'secret_deal', title: '抽屉里的协议', rank: 'normal', subtitle: '普通结局 · 钱到了，话没说完',
      desc: '过桥贷款到账，公司暂时安全。可那份股权代持协议仍躺在抽屉里，投资人看你的眼神多了几分了然。星火匣活了下来，只是有些东西再也回不到亮处。',
      hint: '知道创始人秘密并拿到投资意向，却用秘密换钱或团队不足时接受收购。' },
    { id: 'burnout', title: '资金见底', rank: 'bad', subtitle: '坏结局 · 第三十一天没有开门',
      desc: '账上的数字终于归零。物业来收工位的那天，白板上还留着没擦干净的排期。你关掉最后的灯，给陆沉发了条消息：先休息一阵吧。',
      hint: '产品没有上线或资金见底时，选择硬撑、散伙或转型失败。' },
    { id: 'empty_office', title: '空工位', rank: 'bad', subtitle: '坏结局 · 人都走光了',
      desc: '苏晴去了大厂，小满回学校，陆沉关掉手机。四个工位只剩下你一个人，和一台提示「远程仓库已删除」的电脑。三十天的故事，连一份像样的失败总结都没留下。',
      hint: '团队信任跌到最低，选择体面散伙或发布会无人撑场。' }
  ],
  dailyMods: [
    { id: 'extra-runway', label: '账上多一月：资金月数 +1', desc: '开局多出一个月现金流', effects: { runway: 1 } },
    { id: 'demo-ready', label: '原型可用：产品成熟 +1', desc: '开局产品更成熟一些', effects: { product: 1 } },
    { id: 'trusted-team', label: '团魂在线：团队信任 +1', desc: '开局团队更信任你', effects: { team: 1 } },
    { id: 'soft-launch', label: '灰度上线：开局产品已上线', desc: '开局即标记产品上线', effects: { launch: true } },
    { id: 'term-sheet', label: '口头 TS：开局已有投资意向', desc: '开局即持有投资意向', effects: { investor: true } },
    { id: 'tight-cash', label: '现金吃紧：资金月数 -1', desc: '开局少一个月现金流', effects: { runway: -1 } },
    { id: 'monday', label: '普通周一：无额外修正', desc: '三十天照常开始', effects: {} }
  ],
  authorNotes: {
    title: '初创三十天 · 作者手记',
    intro: '不是创业成功学，而是一张三十天的现金流与人心账本。',
    sections: [
      { title: '创作缘起', body: '想写一个「每天都要做取舍」的职场故事：产品、资金、团队和投资人的期待永远无法同时满足。主角不是天才创始人，而是被临时推上台的普通人，他的每一个决定都带着一点犹豫。' },
      { title: '按天推进的设计', body: '每个节点都带 day 字段，从第 1 天单调推进到第 30 天，HUD 会显示当前日期。我们没有把三十天写成三十次打卡，而是把关键决策放在第 1、3、4、6、7、9、10、12、13、15、16、19、21、22、25、27、29 天，让节奏有呼吸。' },
      { title: '分支与变量', body: '资金月数、产品成熟和团队信任是三条可见仪表盘；产品上线、投资意向、创始人秘密与转型决定是四个隐藏开关。第三章末按资金触发条件跳转，终局用发布会、收购、转型、散伙与秘密交易五条路线，通向七种结局。' },
      { title: '实现备注', body: '作者手记、分支图谱、每日挑战与结局分享卡片都复用同一套叙事引擎壳层；每日变体只调整开局数值，不改写剧情节点。' }
    ]
  },
  start: 'c1_intro',
  nodes: {
    // ───────────────────────── 第一周 · 第 1–6 天 ─────────────────────────
    c1_intro: {
      ch: 1, day: 1, scene: 'office', bgm: 'office', sp: '陆沉', p: 'lu', face: 'calm',
      t: '第 1 天。共享办公室的玻璃门上贴着褪色的「星火匣」三个字。陆沉把你领到靠窗的工位，桌上只有一台旧显示器和半箱速溶咖啡：「我们还有三十天。」',
      next: 'c1_b1'
    },
    c1_b1: {
      ch: 1, day: 1, scene: 'office', bgm: 'office', sp: '周野', p: 'zhou', face: 'calm',
      t: '四个工位只坐了三个人：陆沉、技术合伙人苏晴、实习生小满。账上还剩三个月的钱，但陆沉说真正能自由支配的只有三十天。',
      choices: [
        { t: '先拉出财务报表，砍掉不必要的支出', next: 'c1_b1_a', eff: { runway: 1 } },
        { t: '先请团队吃顿饭，把人心稳住', next: 'c1_b1_b', eff: { team: 1, runway: -1 } }
      ]
    },
    c1_b1_a: {
      ch: 1, day: 2, scene: 'office', bgm: 'office', sp: '小满', p: 'man', face: 'calm',
      t: '你花了一上午把账目理清：云服务器、共享工位、软件订阅，每一项都能砍出一点空间。小满把打印好的表格贴到白板上，用红笔圈出「可延后」。',
      choices: [
        { t: '按清单砍掉一半订阅', next: 'c1_b2', eff: { runway: 1 } },
        { t: '留下设计工具，团队还要用', next: 'c1_b1_as', eff: { team: 1 } }
      ]
    },
    c1_b1_as: {
      ch: 1, day: 2, scene: 'office', bgm: 'office', sp: '', p: '',
      t: '小满悄悄松了口气：「那套画图工具是苏晴自己垫钱买的。要是连它也停了，她肯定觉得自己被当成外包。」',
      next: 'c1_b2'
    },
    c1_b1_b: {
      ch: 1, day: 2, scene: 'cafe', bgm: 'calm', sp: '陆沉', p: 'lu', face: 'smile',
      t: '楼下的小面馆只有六张桌子，四个人挤在最里面。陆沉举着可乐说，三十天后要么拿到融资，要么把公司做成一笔能讲清楚的经历。',
      choices: [
        { t: '趁机问陆沉公司的真实处境', next: 'c1_b2', eff: { team: 1 } },
        { t: '问苏晴产品目前做到哪一步', next: 'c1_b1_bs', eff: { product: 1 } }
      ]
    },
    c1_b1_bs: {
      ch: 1, day: 2, scene: 'cafe', bgm: 'office', sp: '苏晴', p: 'su', face: 'calm',
      t: '苏晴用筷子蘸着面汤在桌上画流程：「收银、库存、会员，三个模块都能跑，就是没人用过。你要能找到一个真愿意付钱的客户，我就服你。」',
      next: 'c1_b2'
    },
    c1_b2: {
      ch: 1, day: 3, scene: 'cafe', bgm: 'office', sp: '周野', p: 'zhou', face: 'calm',
      t: '第 3 天，楼下小面馆的老板抱怨点单太乱，问你们能不能做一套「扫一下就能点面」的小程序。单子不大，却要得急。',
      choices: [
        { t: '接下这单，先做出能用的版本', next: 'c1_b2_a', eff: { product: 1 } },
        { t: '婉拒面馆，继续做通用平台', next: 'c1_b2_b', eff: { team: 1 } }
      ]
    },
    c1_b2_a: {
      ch: 1, day: 4, scene: 'office', bgm: 'hope', sp: '苏晴', p: 'su', face: 'smile',
      t: '苏晴嘴上嫌你乱接活，手上却当晚就把点单流程搭了出来。小满负责给菜单拍照，陆沉则跑去面馆量桌子的尺寸。',
      choices: [
        { t: '和大家一起把原型赶出来', next: 'c1_b3', eff: { product: 1 } },
        { t: '先给面馆老板演示半成品', next: 'c1_b2_as', eff: { team: 1 } }
      ]
    },
    c1_b2_as: {
      ch: 1, day: 4, scene: 'street', bgm: 'office', sp: '', p: '',
      t: '面馆老板端着两碗牛肉面看完了演示，只说了一句：「能用，先上。」他当场转来一笔小定金，备注写着「订金，别催太急」。',
      next: 'c1_b3'
    },
    c1_b2_b: {
      ch: 1, day: 4, scene: 'meeting', bgm: 'office', sp: '陆沉', p: 'lu', face: 'calm',
      t: '陆沉支持做通用平台：「定制单是泥潭，做一单赔一单。」苏晴没说话，只是把面馆老板的名片压在了键盘下面。',
      choices: [
        { t: '在会议室把路线图写清楚', next: 'c1_b3', eff: { product: 1 } },
        { t: '会后单独找苏晴聊聊', next: 'c1_b2_bs', eff: { team: 1 } }
      ]
    },
    c1_b2_bs: {
      ch: 1, day: 4, scene: 'office', bgm: 'sad', sp: '苏晴', p: 'su', face: 'sad',
      t: '苏晴把名片往你面前推了推：「我知道通用平台好听，可我们连一个真实用户都没有。三十天后要是还没人用过，我们就真成 PPT 公司了。」',
      next: 'c1_b3'
    },
    c1_b3: {
      ch: 1, day: 4, scene: 'office', bgm: 'tense', sp: '小满', p: 'man', face: 'sad',
      t: '第 5 天，物业来催下个月工位费，工资日也快到了。账上的钱只够二选一：先发工资，或者把剩余预算全压进产品开发。',
      choices: [
        { t: '晚发工资，把预算全压进产品', next: 'c1_b3_a', eff: { team: -1, product: 1 } },
        { t: '先按时发工资，再想办法省别处', next: 'c1_b3_b', eff: { team: 1, runway: -1 } }
      ]
    },
    c1_b3_a: {
      ch: 1, day: 5, scene: 'office', bgm: 'tense', sp: '', p: '',
      t: '你在群里发了一条很长的解释，承诺月底前补齐。小满回了个「收到」，苏晴直接回了「行，代码今晚能提」。陆沉却盯着手机看了很久。',
      choices: [
        { t: '把省下的钱投进服务器', next: 'c1_b4', eff: { product: 1 } },
        { t: '给团队写一份明确的补偿方案', next: 'c1_b3_as', eff: { team: 1 } }
      ]
    },
    c1_b3_as: {
      ch: 1, day: 5, scene: 'office', bgm: 'calm', sp: '', p: '',
      t: '你把欠薪按天折算成期权与补发日期，贴在白板上。小满拍了张照设成群头像，苏晴看了半天，说了句「至少说话算话」。',
      next: 'c1_b4'
    },
    c1_b3_b: {
      ch: 1, day: 5, scene: 'office', bgm: 'calm', sp: '小满', p: 'man', face: 'smile',
      t: '工资准时到账，小满给每个人买了杯奶茶。你转头把办公室的咖啡机挂上了二手平台，又把晚上的空调温度调高了两度。',
      choices: [
        { t: '把省下的开销记进账本', next: 'c1_b4', eff: { runway: 1 } },
        { t: '宣布接下来两周全员远程办公', next: 'c1_b3_bs', eff: { team: 1 } }
      ]
    },
    c1_b3_bs: {
      ch: 1, day: 5, scene: 'office', bgm: 'office', sp: '', p: '',
      t: '远程办公省下了一笔工位电费，也让大家少了通勤。小满在群里发起「每天十点站会」，气氛比前几周轻松了不少。',
      next: 'c1_b4'
    },
    c1_b4: {
      ch: 1, day: 6, scene: 'office', bgm: 'office', sp: '陆沉', p: 'lu', face: 'calm',
      t: '第 6 天傍晚，陆沉接到天使投资人老赵的电话。老赵说下周可以见一面，但「要看你们到底做出了什么东西」。',
      choices: [
        { t: '让陆沉去谈，你把产品收尾', next: 'c1_b4_a', eff: { investor: true } },
        { t: '亲自约老赵，把产品和账本一起带上', next: 'c1_b4_b', eff: { product: 1 } }
      ]
    },
    c1_b4_a: {
      ch: 1, day: 6, scene: 'office', bgm: 'office', sp: '陆沉', p: 'lu', face: 'calm',
      t: '陆沉在电话里讲了二十分钟愿景，老赵听完只问了一句：「用户是谁？」电话挂断后，陆沉说老赵愿意下周再看一次 Demo。',
      choices: [
        { t: '帮陆沉准备下周的 Demo', next: 'c2_intro', eff: { team: 1 } },
        { t: '提醒他下次先讲真实数据', next: 'c1_b4_as', eff: { product: 1 } }
      ]
    },
    c1_b4_as: {
      ch: 1, day: 6, scene: 'office', bgm: 'mystery', sp: '', p: '',
      t: '陆沉点点头，却在你转身时迅速合上了电脑上的一个表格。你只瞥见标题里有「代持」两个字，还没来得及看清。',
      next: 'c2_intro'
    },
    c1_b4_b: {
      ch: 1, day: 6, scene: 'street', bgm: 'office', sp: '周野', p: 'zhou', face: 'calm',
      t: '你带着账本和半成品去了园区咖啡馆。老赵翻了两页账本，抬头问：「三十天？你们这钱撑不到我尽调完。」',
      choices: [
        { t: '坦白现状，请他给一个明确的节点', next: 'c2_intro', eff: { investor: true } },
        { t: '先展示面馆点单的原型', next: 'c1_b4_bs', eff: { product: 1 } }
      ]
    },
    c1_b4_bs: {
      ch: 1, day: 6, scene: 'street', bgm: 'hope', sp: '老赵', p: 'zhao', face: 'calm',
      t: '老赵扫码点了一份牛肉面，看着订单真的跳进后厨，笑了笑：「东西是真的。下周来我办公室，带上你们的数据。」',
      next: 'c2_intro'
    },

    // ───────────────────────── 第二周 · 第 7–12 天 ─────────────────────────
    c2_intro: {
      ch: 2, day: 7, scene: 'meeting', bgm: 'office', sp: '', p: '',
      t: '第 7 天，周会。白板上写着两条路：一条是继续给街边小店做定制，回款快但天花板低；另一条是把现有模块做成通用工具，想象空间大却没人验证过。',
      next: 'c2_b1'
    },
    c2_b1: {
      ch: 2, day: 7, scene: 'meeting', bgm: 'office', sp: '周野', p: 'zhou', face: 'calm',
      t: '四个人围着白板站了半小时。小满小声说，面馆老板昨天又介绍了两家同行；苏晴则把通用产品的架构图已经画到了第三版。',
      choices: [
        { t: '先接小店的定制单，保证现金流', next: 'c2_b1_a', eff: { product: 1, runway: 1 } },
        { t: '坚持做通用工具，集中火力打磨', next: 'c2_b1_b', eff: { team: 1 } }
      ]
    },
    c2_b1_a: {
      ch: 2, day: 8, scene: 'office', bgm: 'hope', sp: '小满', p: 'man', face: 'smile',
      t: '小满当天就跑完了三条街，带回五家小店的意向表。苏晴把定制需求拆成可配置模块，嘴上嫌弃，手上却越写越快。',
      choices: [
        { t: '把五家店排进交付计划', next: 'c2_b2', eff: { product: 1 } },
        { t: '先让苏晴评估交付工期', next: 'c2_b1_as', eff: { team: 1 } }
      ]
    },
    c2_b1_as: {
      ch: 2, day: 8, scene: 'office', bgm: 'office', sp: '苏晴', p: 'su', face: 'calm',
      t: '苏晴在白板上写下日期：「按现在的模块，五家店两周能交完。但你要是再接新单，我就只能睡公司了。」她说完自己先笑了。',
      next: 'c2_b2'
    },
    c2_b1_b: {
      ch: 2, day: 8, scene: 'meeting', bgm: 'office', sp: '陆沉', p: 'lu', face: 'calm',
      t: '陆沉把「通用工具」四个字圈了三遍：「小而美也能卖钱，但我们得先把体验做到能让人惊艳。」他看向苏晴，等她点头。',
      choices: [
        { t: '安排一周封闭开发', next: 'c2_b2', eff: { product: 1 } },
        { t: '让每个人先写下目标用户', next: 'c2_b1_bs', eff: { team: 1 } }
      ]
    },
    c2_b1_bs: {
      ch: 2, day: 8, scene: 'meeting', bgm: 'office', sp: '', p: '',
      t: '四张便利贴上写着四个不同的用户：面馆老板、便利店店员、公司行政、自由职业者。你们把重合最多的「小店」圈了出来。',
      next: 'c2_b2'
    },
    c2_b2: {
      ch: 2, day: 9, scene: 'office', bgm: 'tense', sp: '苏晴', p: 'su', face: 'shock',
      t: '第 9 天，苏晴刷到一款竞品：功能和你们的重合度超过八成，还拿到了融资，下周就要开发布会。',
      choices: [
        { t: '抢在竞品前头，把能用的版本先发出去', next: 'c2_b2_a', eff: { product: 1 } },
        { t: '不跟节奏，按自己的计划继续打磨', next: 'c2_b2_b', eff: { team: 1 } }
      ]
    },
    c2_b2_a: {
      ch: 2, day: 9, scene: 'office', bgm: 'tense', sp: '陆沉', p: 'lu', face: 'calm',
      t: '陆沉犹豫了一下：「现在发布，数据肯定不好看，投资人会怎么想？」苏晴头也不抬：「等他们发完，我们连被看见的机会都没有。」',
      choices: [
        { t: '支持苏晴，先上线最小可用版本', next: 'c2_b3', eff: { product: 1 } },
        { t: '让陆沉去问老赵的意见', next: 'c2_b2_as', eff: { investor: true } }
      ]
    },
    c2_b2_as: {
      ch: 2, day: 9, scene: 'office', bgm: 'office', sp: '老赵', p: 'zhao', face: 'calm',
      t: '老赵在电话里只回了一句：「别为了我发，也别为了竞品发。你们自己觉得什么时候该发，就什么时候发。」',
      next: 'c2_b3'
    },
    c2_b2_b: {
      ch: 2, day: 10, scene: 'meeting', bgm: 'office', sp: '苏晴', p: 'su', face: 'calm',
      t: '苏晴在竞品页面停留了很久，最后关掉屏幕：「也行。至少我们知道他们哪里做得糙。」她把一张问题清单拍在桌上。',
      choices: [
        { t: '把清单拆成下周的迭代任务', next: 'c2_b3', eff: { product: 1 } },
        { t: '先给团队打气，稳住节奏', next: 'c2_b2_bs', eff: { team: 1 } }
      ]
    },
    c2_b2_bs: {
      ch: 2, day: 10, scene: 'office', bgm: 'calm', sp: '', p: '',
      t: '小满在白板上写了句「慢一点，但真一点」，旁边画了只举着锅铲的猫。苏晴看了一眼，把清单折好塞进了工位。',
      next: 'c2_b3'
    },
    c2_b3: {
      ch: 2, day: 10, scene: 'office', bgm: 'sad', sp: '苏晴', p: 'su', face: 'sad',
      t: '第 11 天，苏晴收到一家大厂的录用通知，薪资是现在的两倍。她把邮件给你看，说：「我想听听你怎么说。」',
      choices: [
        { t: '认真挽留，给出明确的产品主导权', next: 'c2_b3_a', eff: { team: 1 } },
        { t: '尊重她的选择，不拿情怀绑架她', next: 'c2_b3_b', eff: { product: 1 } }
      ]
    },
    c2_b3_a: {
      ch: 2, day: 11, scene: 'office', bgm: 'calm', sp: '苏晴', p: 'su', face: 'calm',
      t: '你把接下来一个月的技术路线和她的决策权一条条写下来。苏晴看完，把录用邮件拖进了草稿箱：「行，我再赌三十天。」',
      choices: [
        { t: '马上把她的名字写进核心成员名单', next: 'c2_b4', eff: { team: 1 } },
        { t: '和她约定上线后的复盘机制', next: 'c2_b3_as', eff: { product: 1 } }
      ]
    },
    c2_b3_as: {
      ch: 2, day: 11, scene: 'office', bgm: 'office', sp: '', p: '',
      t: '苏晴在白板上画了一张两周一次的复盘表：「要是三十天后还看不到用户，我自己走。」你点点头，把表格拍了照。',
      next: 'c2_b4'
    },
    c2_b3_b: {
      ch: 2, day: 11, scene: 'office', bgm: 'sad', sp: '苏晴', p: 'su', face: 'sad',
      t: '苏晴沉默了一会儿，把手机扣在桌上：「你倒是不拦我。」她最终没有立刻答复大厂，只说再看一周。',
      choices: [
        { t: '把她的代码权限和文档整理好', next: 'c2_b4', eff: { product: 1 } },
        { t: '请她无论如何带完这周上线', next: 'c2_b3_bs', eff: { team: 1 } }
      ]
    },
    c2_b3_bs: {
      ch: 2, day: 11, scene: 'office', bgm: 'calm', sp: '', p: '',
      t: '苏晴答应了。她把关键模块拆成文档，又拉了个交接群，备注写着「等我反悔」。小满在群里发了个鼓掌的表情。',
      next: 'c2_b4'
    },
    c2_b4: {
      ch: 2, day: 12, scene: 'office_night', bgm: 'mystery', sp: '周野', p: 'zhou', face: 'calm',
      t: '第 12 天深夜，你回公司拿充电器，发现陆沉不在，电脑却亮着。抽屉半开，里面露出一份写着他和别人的名字的股权代持协议。',
      choices: [
        { t: '忍不住拉开抽屉，看清协议内容', next: 'c2_b4_a', eff: { secret: true } },
        { t: '合上抽屉，尊重他的隐私', next: 'c2_b4_b', eff: { team: 1 } }
      ]
    },
    c2_b4_a: {
      ch: 2, day: 12, scene: 'office_night', bgm: 'mystery', sp: '', p: '',
      t: '协议显示，星火匣最早的启动资金来自一家已注销的公司，陆沉只是代持人。真正的股东名字被涂黑了一半，只露出一个「赵」字。',
      choices: [
        { t: '把协议内容记在心里，不动声色', next: 'c3_intro', eff: { secret: true } },
        { t: '拍照留底，以防万一', next: 'c2_b4_as', eff: { product: 1 } }
      ]
    },
    c2_b4_as: {
      ch: 2, day: 12, scene: 'office_night', bgm: 'tense', sp: '', p: '',
      t: '拍照声在安静的办公室里格外响。你抬头时，看见陆沉的工位椅背上搭着一件外套，口袋里露出一张和老赵的合影，背面写着「2019」。',
      next: 'c3_intro'
    },
    c2_b4_b: {
      ch: 2, day: 12, scene: 'office_night', bgm: 'calm', sp: '陆沉', p: 'lu', face: 'sad',
      t: '第二天早上，陆沉发现抽屉被动过，却没有追问，只把协议收进背包，对你说：「有些事等公司活下来，我一定告诉你。」',
      choices: [
        { t: '相信他，先把眼前的产品做好', next: 'c3_intro', eff: { team: 1 } },
        { t: '提醒他别让秘密拖到最后一刻', next: 'c2_b4_bs', eff: { team: 1 } }
      ]
    },
    c2_b4_bs: {
      ch: 2, day: 12, scene: 'office', bgm: 'mystery', sp: '', p: '',
      t: '陆沉点点头，把背包拉链拉好：「如果真到了那一天，你来决定怎么处理它。」他说得很轻，像在提前托付什么。',
      next: 'c3_intro'
    },

    // ───────────────────────── 第三周 · 第 13–18 天 ─────────────────────────
    c3_intro: {
      ch: 3, day: 13, scene: 'meeting', bgm: 'office', sp: '', p: '',
      t: '第 13 天，老赵发来尽调清单：用户数据、留存曲线、服务器账单、股权结构，一个不落。白板上的倒计时被小满改成了「18 天」。',
      next: 'c3_b1'
    },
    c3_b1: {
      ch: 3, day: 13, scene: 'meeting', bgm: 'office', sp: '周野', p: 'zhou', face: 'calm',
      t: '尽调清单里最麻烦的是用户数据：你们只有街边几单试运营。老赵的助理在电话里提醒，数据不好看没关系，别造假。',
      choices: [
        { t: '把真实数据整理成一份诚实的报告', next: 'c3_b1_a', eff: { investor: true } },
        { t: '先把面馆客户的续约稳住', next: 'c3_b1_b', eff: { runway: 1 } }
      ]
    },
    c3_b1_a: {
      ch: 3, day: 14, scene: 'office', bgm: 'office', sp: '小满', p: 'man', face: 'calm',
      t: '小满把每一笔订单和每一次扫码都导了出来，苏晴补上服务器成本。报告只有七页，最后一页写着：「我们很小，但每个数字都是真的。」',
      choices: [
        { t: '把报告发给老赵', next: 'c3_b2', eff: { investor: true } },
        { t: '让陆沉再看一遍股权结构页', next: 'c3_b1_as', eff: { team: 1 } }
      ]
    },
    c3_b1_as: {
      ch: 3, day: 14, scene: 'office', bgm: 'mystery', sp: '陆沉', p: 'lu', face: 'calm',
      t: '陆沉翻到股权结构页时手指停了停，说这份先别发，等他补一份说明。你注意到他把你做的那份表另存了一份。',
      next: 'c3_b2'
    },
    c3_b1_b: {
      ch: 3, day: 14, scene: 'cafe', bgm: 'office', sp: '周野', p: 'zhou', face: 'calm',
      t: '面馆老板正准备开第二家分店，见你上门，直接续了半年服务费，还答应帮你们介绍隔壁奶茶店。',
      choices: [
        { t: '把续约合同拍给老赵看', next: 'c3_b2', eff: { investor: true } },
        { t: '先帮老板把新店菜单录完', next: 'c3_b1_bs', eff: { product: 1 } }
      ]
    },
    c3_b1_bs: {
      ch: 3, day: 14, scene: 'cafe', bgm: 'hope', sp: '', p: '',
      t: '新店菜单录到一半，老板端来一碗加蛋的面：「你们这系统比我儿子靠谱。」这句话被小满记进了用户访谈文档。',
      next: 'c3_b2'
    },
    c3_b2: {
      ch: 3, day: 15, scene: 'office', bgm: 'tense', sp: '苏晴', p: 'su', face: 'calm',
      t: '第 15 天，产品上线窗口只剩两天。苏晴说核心功能已经稳定，但如果你要再等，她能继续打磨细节；陆沉则希望尽快让外界看到。',
      choices: [
        { t: '现在正式上线，先让真实用户用起来', next: 'c3_b2_a', eff: { launch: true } },
        { t: '再压两天，把细节打磨到满意', next: 'c3_b2_b', eff: { product: 1 } }
      ]
    },
    c3_b2_a: {
      ch: 3, day: 16, scene: 'office', bgm: 'hope', sp: '小满', p: 'man', face: 'smile',
      t: '上线前夜，小满把下载二维码打印了五十张，贴满了附近三条街的收银台。零点整，版本号从 0.9 跳到 1.0。',
      choices: [
        { t: '守在后台，随时处理报错', next: 'c3_b3', eff: { product: 1 } },
        { t: '给团队拍一张上线合影', next: 'c3_b2_as', eff: { team: 1 } }
      ]
    },
    c3_b2_as: {
      ch: 3, day: 16, scene: 'office', bgm: 'hope', sp: '', p: '',
      t: '四个人挤在镜头前，背景是还没擦干净的白板。照片里陆沉难得笑得露出牙，苏晴比了个不太标准的剪刀手。',
      next: 'c3_b3'
    },
    c3_b2_b: {
      ch: 3, day: 16, scene: 'office', bgm: 'office', sp: '苏晴', p: 'su', face: 'calm',
      t: '你把发布页往后推了两天，专注修掉最后几个交互问题。苏晴嘴上说「早该这样」，手里却把测试用例补到了两百条。',
      choices: [
        { t: '和团队一起通宵收尾', next: 'c3_b3', eff: { team: 1 } },
        { t: '把上线清单逐项打勾确认', next: 'c3_b2_bs', eff: { product: 1 } }
      ]
    },
    c3_b2_bs: {
      ch: 3, day: 16, scene: 'office_night', bgm: 'office', sp: '', p: '',
      t: '清单上的每一项都被划掉了，只剩「正式发布」还空着。你关掉电脑前，给苏晴发了句：「明天，不管怎样都上。」',
      next: 'c3_b3'
    },
    c3_b3: {
      ch: 3, day: 16, scene: 'office', bgm: 'office', sp: '周野', p: 'zhou', face: 'calm',
      t: '第 17 天，上线后第一批反馈涌进来：有人说好用，也有人嫌界面土。陆沉问你要不要趁热做一波投放，苏晴却更想先修完用户提的十条问题。',
      choices: [
        { t: '开放注册，让更多小店来试用', next: 'c3_b3_a', eff: { product: 1, investor: true } },
        { t: '先服务好面馆这条街，不急着扩张', next: 'c3_b3_b', eff: { team: 1, runway: 1 } }
      ]
    },
    c3_b3_a: {
      ch: 3, day: 17, scene: 'office', bgm: 'hope', sp: '小满', p: 'man', face: 'smile',
      t: '小满把注册链接发进了几个小店老板群，一晚上多了三十多家试用。后台的日志刷得飞快，苏晴盯着监控一句话没说，只把咖啡续了三次。',
      choices: [
        { t: '把增长数据整理进周报', next: 'c3_cash_route', eff: { product: 1 } },
        { t: '让陆沉把数据同步给老赵', next: 'c3_b3_as', eff: { investor: true } }
      ]
    },
    c3_b3_as: {
      ch: 3, day: 18, scene: 'office', bgm: 'office', sp: '', p: '',
      t: '老赵很快回了消息，只问了两句话：「留存多少？服务器扛得住吗？」你把苏晴的回答原样转了过去，对面回了个「好」。',
      next: 'c3_cash_route'
    },
    c3_b3_b: {
      ch: 3, day: 17, scene: 'cafe', bgm: 'calm', sp: '周野', p: 'zhou', face: 'calm',
      t: '你决定先把这条街做透。面馆老板把你们的产品介绍给了整条街的七家小店，条件是你们周末来帮他装新店系统。',
      choices: [
        { t: '答应周末去帮忙装系统', next: 'c3_cash_route', eff: { team: 1 } },
        { t: '和老板谈下一批服务费', next: 'c3_b3_bs', eff: { runway: 1 } }
      ]
    },
    c3_b3_bs: {
      ch: 3, day: 18, scene: 'cafe', bgm: 'office', sp: '', p: '',
      t: '老板二话不说续了年费，还拉了个「街坊联盟」群。小满在群里发了张猫猫表情包，被老板回了一张自家招牌牛肉面。',
      next: 'c3_cash_route'
    },
    c3_cash_route: {
      ch: 3, day: 18, scene: 'office', bgm: 'mystery', sp: '', p: '',
      t: '【现金流检查】会计发来一条提醒，账上的余额只够再撑一阵。',
      branch: [
        { if: { runway: { lte: 1 } }, next: 'c3_cash_low' }
      ],
      else: 'c3_cash_ok'
    },
    c3_cash_low: {
      ch: 3, day: 18, scene: 'office_night', bgm: 'danger', sp: '小满', p: 'man', face: 'shock',
      t: '账上只剩不到一个月。小满拿着工资表站在你工位旁，小声问：「下周还能发得出吗？」你把电脑屏幕转向她，余额栏红得刺眼。',
      next: 'c4_intro'
    },
    c3_cash_ok: {
      ch: 3, day: 18, scene: 'office', bgm: 'office', sp: '周野', p: 'zhou', face: 'calm',
      t: '账上还能撑一阵，房租和工资都有着落。你把余额截图发进工作群，附了一句：「先别慌，我们还有时间。」',
      next: 'c4_intro'
    },

    // ───────────────────────── 第四周 · 第 19–24 天 ─────────────────────────
    c4_intro: {
      ch: 4, day: 19, scene: 'meeting', bgm: 'tense', sp: '', p: '',
      t: '第 19 天，倒计时牌被翻到「11」。老赵的尽调还没结束，物业通知下季度工位要涨价，苏晴把一份新的成本表放在会议桌中央。',
      next: 'c4_b1'
    },
    c4_b1: {
      ch: 4, day: 19, scene: 'meeting', bgm: 'tense', sp: '周野', p: 'zhou', face: 'calm',
      t: '现金流的缺口摆在眼前：要么向老赵申请一笔过桥贷款，要么先缩减团队和开销，把有限的钱留到关键节点。',
      choices: [
        { t: '去找老赵谈过桥贷款', next: 'c4_b1_a', eff: { investor: true } },
        { t: '先节流，缩减工位与部分岗位', next: 'c4_b1_b', eff: { team: -1, runway: 1 } }
      ]
    },
    c4_b1_a: {
      ch: 4, day: 20, scene: 'street', bgm: 'office', sp: '老赵', p: 'zhao', face: 'calm',
      t: '老赵在办公室听完你的现金流测算，指节敲了敲桌面：「过桥可以谈，但我得先看清楚星火匣到底是谁的公司。」',
      choices: [
        { t: '先回去把股权材料准备齐全', next: 'c4_b2', eff: { investor: true } },
        { t: '当场问他这句话是什么意思', next: 'c4_b1_as', eff: { team: 1 } }
      ]
    },
    c4_b1_as: {
      ch: 4, day: 20, scene: 'street', bgm: 'mystery', sp: '老赵', p: 'zhao', face: 'calm',
      t: '老赵笑了笑，没正面回答：「你回去问问陆沉，2019 年那家公司注销的时候，股份去了哪儿。问清楚了，我们再谈。」',
      next: 'c4_b2'
    },
    c4_b1_b: {
      ch: 4, day: 20, scene: 'office', bgm: 'sad', sp: '小满', p: 'man', face: 'sad',
      t: '你把退掉一半工位的决定告诉大家，小满主动提出可以降薪，苏晴沉默着把会议室的白板擦干净，陆沉则出去打了很久的电话。',
      choices: [
        { t: '把自己的工资也压到最低', next: 'c4_b2', eff: { team: 1 } },
        { t: '把省下的钱全部留给服务器', next: 'c4_b1_bs', eff: { product: 1 } }
      ]
    },
    c4_b1_bs: {
      ch: 4, day: 20, scene: 'office', bgm: 'tense', sp: '', p: '',
      t: '服务器费用保住了，产品没有因为流量波动崩过一次。只是办公室空了两张桌子，小满的工位搬到了靠近门口的位置。',
      next: 'c4_b2'
    },
    c4_b2: {
      ch: 4, day: 21, scene: 'office_night', bgm: 'mystery', sp: '陆沉', p: 'lu', face: 'sad',
      t: '第 21 天晚上，陆沉主动找你。他说老赵那边的尽调绕不开股权结构，抽屉里的代持协议迟早要拿出来：「你想怎么处理？」',
      choices: [
        { t: '让陆沉把一切坦白给老赵和团队', next: 'c4_b2_a', eff: { investor: true, secret: true, team: 1 } },
        { t: '先帮他把这件事压下去，撑过融资', next: 'c4_b2_b', eff: { investor: true, team: -1 } }
      ]
    },
    c4_b2_a: {
      ch: 4, day: 21, scene: 'office_night', bgm: 'sad', sp: '陆沉', p: 'lu', face: 'sad',
      t: '陆沉把代持协议放到桌上，从 2019 年那只失败的第一款产品讲起，一直讲到他为什么把公司挂在老同学名下。苏晴听完只说了一句：「早说啊。」',
      choices: [
        { t: '陪陆沉一起给老赵打电话', next: 'c4_b3', eff: { investor: true } },
        { t: '先让团队消化一晚', next: 'c4_b2_as', eff: { team: 1 } }
      ]
    },
    c4_b2_as: {
      ch: 4, day: 21, scene: 'office_night', bgm: 'calm', sp: '', p: '',
      t: '小满给每个人倒了杯热水。陆沉把协议复印了三份，一份给苏晴，一份给你，一份留在自己这里：「这次谁也别替我背。」',
      next: 'c4_b3'
    },
    c4_b2_b: {
      ch: 4, day: 21, scene: 'office_night', bgm: 'tense', sp: '苏晴', p: 'su', face: 'sad',
      t: '你告诉老赵股权结构没有问题，陆沉在旁边陪着笑。苏晴送老赵进电梯时回头看了你一眼，那眼神让你想起她收到大厂 offer 的那天。',
      choices: [
        { t: '事后找苏晴解释', next: 'c4_b3', eff: { team: 1 } },
        { t: '假装没有看见她的眼神', next: 'c4_b2_bs', eff: { product: 1 } }
      ]
    },
    c4_b2_bs: {
      ch: 4, day: 21, scene: 'office_night', bgm: 'sad', sp: '', p: '',
      t: '办公室安静得能听见空调声。苏晴把明天要提交的代码打包好，在提交说明里写了一行小字：「希望我们不是在造一艘漏水的船。」',
      next: 'c4_b3'
    },
    c4_b3: {
      ch: 4, day: 22, scene: 'cafe', bgm: 'calm', sp: '周野', p: 'zhou', face: 'calm',
      t: '第 22 天，面馆老板把你叫到店里。他指着街对面空着的铺面说，如果你们愿意，他可以合伙开一家「社区小店」：点单、代收快递、拼团买菜，一套系统全包。',
      choices: [
        { t: '认真考虑转型，做社区小店方案', next: 'c4_b3_a', eff: { pivot: true } },
        { t: '婉拒转型，坚持把现有产品做深', next: 'c4_b3_b', eff: { product: 1 } }
      ]
    },
    c4_b3_a: {
      ch: 4, day: 23, scene: 'cafe', bgm: 'hope', sp: '陆沉', p: 'lu', face: 'calm',
      t: '陆沉听完你的描述，居然没有反对：「如果小店能自己造现金流，融资就不是唯一的路。」苏晴已经低头在手机上列需求清单了。',
      choices: [
        { t: '和老板把合作条款谈细', next: 'c4_b3_as_dummy', eff: { team: 1 } },
        { t: '先回公司算一遍小店模型的账', next: 'c4_b3_as', eff: { product: 1 } }
      ]
    },
    c4_b3_as_dummy: {
      ch: 4, day: 24, scene: 'cafe', bgm: 'calm', sp: '', p: '',
      t: '老板把房租、抽成和进货渠道一项项写清楚，最后在纸巾上按了个手印：「先试一个月，亏了算我的。」这大概是你创业以来听过最踏实的一句话。',
      next: 'c5_intro'
    },
    c4_b3_as: {
      ch: 4, day: 24, scene: 'office', bgm: 'office', sp: '', p: '',
      t: '小满拉了一张表：社区小店每个月能带来的服务费正好覆盖两个人的工资。数字不大，却是三十天里第一次看见不靠融资也能走通的账。',
      next: 'c5_intro'
    },
    c4_b3_b: {
      ch: 4, day: 23, scene: 'meeting', bgm: 'office', sp: '苏晴', p: 'su', face: 'calm',
      t: '你决定不做小店。苏晴在白板上写下「专注」两个字，说那就把现有产品的三个核心流程打磨到极致，不再分心。',
      choices: [
        { t: '把三个核心流程排成冲刺清单', next: 'c4_b3_bs', eff: { product: 1 } },
        { t: '让团队自己认领最想做的模块', next: 'c4_b3_b2', eff: { team: 1 } }
      ]
    },
    c4_b3_b2: {
      ch: 4, day: 24, scene: 'meeting', bgm: 'office', sp: '', p: '',
      t: '小满认领了新手引导，苏晴认领了收银流程，陆沉负责把发布页重做。每个人都在白板上写了自己的截止日，没有一个晚于第 30 天。',
      next: 'c5_intro'
    },
    c4_b3_bs: {
      ch: 4, day: 24, scene: 'office_night', bgm: 'office', sp: '', p: '',
      t: '冲刺清单贴在显示器旁，每完成一项就打一个勾。第三天凌晨，三个核心流程全部变成绿色，苏晴破天荒说了句「还行」。',
      next: 'c5_intro'
    },

    // ───────────────────────── 第五周 · 第 25–30 天 ─────────────────────────
    c5_intro: {
      ch: 5, day: 25, scene: 'office', bgm: 'tense', sp: '', p: '',
      t: '第 25 天。白板上的倒计时只剩五天，老赵的尽调报告已经压在他的办公桌上，街角面馆的新招牌也刷好了底漆。无论怎么走，三十天都会有个结果。',
      next: 'c5_b1'
    },
    c5_b1: {
      ch: 5, day: 25, scene: 'office', bgm: 'tense', sp: '周野', p: 'zhou', face: 'calm',
      t: '最后五天只够做一件事：要么把所有精力压进一次正式发布，要么先安抚团队，确保大家愿意一起走到第三十天之后。',
      choices: [
        { t: '全力冲刺，把产品正式推出去', next: 'c5_b1_a', eff: { launch: true } },
        { t: '先稳住团队，把每个人的去处说清楚', next: 'c5_b1_b', eff: { team: 1 } }
      ]
    },
    c5_b1_a: {
      ch: 5, day: 26, scene: 'office_night', bgm: 'hope', sp: '苏晴', p: 'su', face: 'smile',
      t: '苏晴把发布脚本跑了三遍，小满联系了之前试用过的所有小店，陆沉则把发布页改成了最简单的几句话。凌晨两点，倒计时牌上写着「4」。',
      choices: [
        { t: '留在公司陪大家盯完最后测试', next: 'c5_b2', eff: { team: 1 } },
        { t: '把发布公告提前发给老赵', next: 'c5_b1_as', eff: { investor: true } }
      ]
    },
    c5_b1_as: {
      ch: 5, day: 26, scene: 'office_night', bgm: 'office', sp: '', p: '',
      t: '老赵在凌晨回了一封很短的邮件：「发布当天我会看。如果数据是真的，下周一可以谈 TS。」你把邮件打印出来，贴在了倒计时旁边。',
      next: 'c5_b2'
    },
    c5_b1_b: {
      ch: 5, day: 26, scene: 'cafe', bgm: 'calm', sp: '小满', p: 'man', face: 'calm',
      t: '你请团队在面馆吃了顿晚饭。苏晴说她愿意再留一个月，小满说实习证明可以晚点要，陆沉则一直看着窗外，像在斟酌什么。',
      choices: [
        { t: '举杯说，不管结果如何都谢谢大家', next: 'c5_b2', eff: { team: 1 } },
        { t: '私下问陆沉还有什么没说的', next: 'c5_b1_bs', eff: { secret: true } }
      ]
    },
    c5_b1_bs: {
      ch: 5, day: 26, scene: 'cafe', bgm: 'mystery', sp: '陆沉', p: 'lu', face: 'sad',
      t: '陆沉捏着杯子沉默了很久：「2019 年那家公司，是和老赵一起做的。后来失败了，他把股份转到我名下，说等下一次创业再用。我一直没告诉你们。」',
      next: 'c5_b2'
    },
    c5_b2: {
      ch: 5, day: 27, scene: 'office_night', bgm: 'mystery', sp: '陆沉', p: 'lu', face: 'sad',
      t: '第 27 天夜里，陆沉把那份代持协议放在桌上，旁边是一张写好的说明。老赵已经知道了个大概，明天的发布会或许会被问到这件事。',
      choices: [
        { t: '陪陆沉一起面对，把说明补完整', next: 'c5_b2_a', eff: { secret: true, team: 1 } },
        { t: '让他先别声张，等发布会结束再说', next: 'c5_b2_b', eff: { product: 1 } }
      ]
    },
    c5_b2_a: {
      ch: 5, day: 28, scene: 'office_night', bgm: 'calm', sp: '陆沉', p: 'lu', face: 'calm',
      t: '你和陆沉逐条核对协议的来龙去脉，又让苏晴在旁边做了见证。说明写到最后，陆沉在落款处签下名字，手没有再抖。',
      choices: [
        { t: '把说明发给老赵一份', next: 'c5_final', eff: { investor: true } },
        { t: '把说明也发给团队每个人', next: 'c5_b2_as', eff: { team: 1 } }
      ]
    },
    c5_b2_as: {
      ch: 5, day: 29, scene: 'office_night', bgm: 'calm', sp: '小满', p: 'man', face: 'calm',
      t: '小满把说明读了两遍，在群里发了一句：「原来陆总也会犯这种低级错误。」苏晴回了个「已阅」，气氛反而松了下来。',
      next: 'c5_final'
    },
    c5_b2_b: {
      ch: 5, day: 28, scene: 'office_night', bgm: 'tense', sp: '陆沉', p: 'lu', face: 'sad',
      t: '陆沉把协议收进抽屉，钥匙转了两圈。你说等发布会结束再谈，他点了点头，却把那份写好的说明揉成一团扔进了纸篓。',
      choices: [
        { t: '把纸团捡回来展平', next: 'c5_b2_bs', eff: { secret: true } },
        { t: '假装没看见，继续准备发布', next: 'c5_final', eff: { product: 1 } }
      ]
    },
    c5_b2_bs: {
      ch: 5, day: 29, scene: 'office_night', bgm: 'mystery', sp: '', p: '',
      t: '纸团被雨夜的潮气浸得发软，字迹还看得清。你把它压进笔记本最后一页，决定等发布会结束再和陆沉好好谈一次。',
      next: 'c5_final'
    },
    c5_final: {
      ch: 5, day: 29, scene: 'pitch', bgm: 'dawn', sp: '周野', p: 'zhou', face: 'calm',
      t: '第 29 天深夜，发布会场地已经布置好：一块投影幕、三十把折叠椅、一块写着「星火匣 · 三十天」的手写牌子。老赵坐在第一排，团队在后台等你做最后的决定。',
      choices: [
        { t: '站上发布会，把三十天全部摊开', next: 'c5_route_pitch' },
        { t: '接受收购意向，把公司交给大厂', next: 'c5_route_sell' },
        { t: '按下转型键，改做社区小店', next: 'c5_route_pivot' },
        { t: '关掉投影，体面地宣布散伙', next: 'c5_route_close' },
        { t: '把创始人秘密交给投资人，换过桥贷款', next: 'c5_route_leak', req: { secret: true } }
      ]
    },
    c5_route_pitch: {
      ch: 5, day: 30, scene: 'pitch', bgm: 'dawn', sp: '', p: '',
      t: '【发布会路线】你按下遥控器，投影亮起。',
      branch: [
        { if: { launch: true, investor: true, team: { gte: 1 }, secret: true }, next: 'end_series_a' },
        { if: { launch: true, investor: false, team: { gte: 1 } }, next: 'end_bootstrap' },
        { if: { launch: false, runway: { lte: 1 } }, next: 'end_burnout' }
      ],
      else: 'end_empty_office'
    },
    c5_route_sell: {
      ch: 5, day: 30, scene: 'office', bgm: 'office', sp: '', p: '',
      t: '【收购路线】你在收购意向书上签下名字。',
      branch: [
        { if: { investor: true, team: { gte: 1 } }, next: 'end_acquired' },
        { if: { investor: true, secret: true }, next: 'end_secret_deal' }
      ],
      else: 'end_burnout'
    },
    c5_route_pivot: {
      ch: 5, day: 30, scene: 'cafe', bgm: 'hope', sp: '', p: '',
      t: '【转型路线】你摘下投影幕布，把社区小店的招牌挂到门口。',
      branch: [
        { if: { pivot: true, launch: true }, next: 'end_pivot_shop' },
        { if: { pivot: false, launch: true }, next: 'end_bootstrap' }
      ],
      else: 'end_burnout'
    },
    c5_route_close: {
      ch: 5, day: 30, scene: 'closing', bgm: 'sad', sp: '', p: '',
      t: '【散伙路线】你关掉最后一盏投影灯。',
      branch: [
        { if: { team: { lte: -1 } }, next: 'end_empty_office' }
      ],
      else: 'end_burnout'
    },
    c5_route_leak: {
      ch: 5, day: 30, scene: 'office', bgm: 'mystery', sp: '', p: '',
      t: '【交易路线】你把代持协议推到老赵面前。',
      branch: [
        { if: { investor: true }, next: 'end_secret_deal' }
      ],
      else: 'end_burnout'
    },

    // ───────────────────────── 结局节点 ─────────────────────────
    end_series_a: {
      ch: 5, day: 30, scene: 'pitch', bgm: 'ending', sp: '', p: 'zhou', face: 'smile', ending: 'series_a',
      t: '把三十天摊开来讲，原来只需要十九分钟。陆沉讲完代持协议的来龙去脉，老赵在台下第一个鼓掌；苏晴演示完产品，小满把面馆老板的订单截图投到了大屏上。第 30 天结束时，TS 发到了邮箱。三十天之后，星火匣搬进了一间有落地窗的办公室，门口还挂着那块手写招牌。'
    },
    end_acquired: {
      ch: 5, day: 30, scene: 'office', bgm: 'hope', sp: '', p: 'lu', face: 'smile', ending: 'acquired',
      t: '收购协议签得很顺利。大厂保留了四个人的岗位，也保留了「星火匣」这个名字作为内部产品线。签完字那天傍晚，陆沉第一次准时合上电脑，拉着大家去了楼下面馆。老板端上四碗牛肉面，问你们是不是发财了；你说没有，只是终于知道明天要做什么了。'
    },
    end_pivot_shop: {
      ch: 5, day: 30, scene: 'cafe', bgm: 'hope', sp: '', p: 'zhou', face: 'smile', ending: 'pivot_shop',
      t: '发布会变成了社区小店的试营业。面馆老板把招牌挂出来，苏晴把系统接到收银台，小满给排队的邻居发试吃券。第一个月账本上的数字不大，却第一次靠真实收款覆盖了房租和工资。星火匣不再谈「赛道」，但每天开门时，门口都有人在等。'
    },
    end_bootstrap: {
      ch: 5, day: 30, scene: 'office', bgm: 'calm', sp: '', p: 'zhou', face: 'calm', ending: 'bootstrap',
      t: '没有投资人举手，也没有庆功香槟。发布会结束后，你们把投影幕收进储物间，回到四张工位继续改明天要交付的订单。面馆那条街的小店还在续费，收入不多，却让公司活过了第 30 天。陆沉在白板上写了新的倒计时：下一个三十天，细水长流。'
    },
    end_secret_deal: {
      ch: 5, day: 30, scene: 'office', bgm: 'ending', sp: '', p: 'lu', face: 'sad', ending: 'secret_deal',
      t: '老赵看完协议，拿起笔在过桥贷款那一栏签了字。「年轻人，有些事我早就知道。」钱到账的短信在深夜响起，公司暂时安全了。抽屉里的协议被换成了正式合同，星火匣活了下来，只是从那以后，陆沉再也没有在公司提起过 2019 年。'
    },
    end_burnout: {
      ch: 5, day: 30, scene: 'closing', bgm: 'sad', sp: '', p: 'zhou', face: 'sad', ending: 'burnout',
      t: '第三十天下午，财务把最后一笔款项转给了供应商，账上只剩三位数。物业来收工位的那天，白板上还留着没擦干净的排期表。你关掉最后一盏灯，把「星火匣」的门牌摘下来塞进背包。手机里陆沉发来一条消息：「先休息一阵吧。谢谢你陪我撑到今天。」'
    },
    end_empty_office: {
      ch: 5, day: 30, scene: 'closing', bgm: 'sad', sp: '', p: 'man', face: 'sad', ending: 'empty_office',
      t: '发布会前半小时，苏晴把工牌放在你桌上，说她还是决定去大厂；小满的实习期正好结束，陆沉则在后台一直没接电话。投影幕亮着，台下只有老赵一个人。你站在空荡荡的办公室中央，电脑弹出提示：远程仓库已删除。三十天，四个人，最后只剩一把没带走的折叠椅。'
    }
  }
};
