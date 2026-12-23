// 《雪困山庄》剧情节点数据 —— 数据与叙事引擎完全分离。
export const STORY = {
  id: 'snowbound-manor',
  title: '雪困山庄',
  enTitle: 'SNOWBOUND MANOR',
  subtitle: '听雪山庄 · 封闭圆环本格悬疑',
  intro: '暴雪封山的前夜，推理小说家沈观受邀来到听雪山庄。山庄主人裴鹤年死在反锁的书房里，哮喘喷雾滚落在地，窗外积雪平整如新。路断了，电话线断了，山下的警探最快也要等雪停——而在座的每一个人，都有一段不愿被写进遗嘱的过去。',
  prefix: 'sbm.',
  version: '1.0.0',
  spec: { minChapters: 4, minBranchNodes: 40, minEndings: 6, minHiddenVarsAffectingBranches: 3, assertions: 49 },
  dayLabel: null,
  chapters: [
    { n: 1, kicker: '第一章', title: '封山', sub: '暴雪 · 反锁的书房' },
    { n: 2, kicker: '第二章', title: '雪夜证词', sub: '客厅 · 账本与遗嘱' },
    { n: 3, kicker: '第三章', title: '密室', sub: '烟道 · 脚印与药瓶' },
    { n: 4, kicker: '第四章', title: '黎明指认', sub: '雪停之前 · 最后的推理' }
  ],
  vars: {
    clues: { init: 0, min: 0, max: 5, hidden: false, label: '线索' },
    trust: { init: 0, min: -1, max: 2, hidden: false, label: '众人配合' },
    body: { init: false, hidden: true, label: '验尸与药瓶' },
    ledger: { init: false, hidden: true, label: '旧账本' },
    letter: { init: false, hidden: true, label: '遗嘱与录音' },
    alibi: { init: false, hidden: true, label: '雪地脚印与不在场' }
  },
  characters: {
    guan: { name: '沈观', role: '受邀上山的推理小说家', hair: '#2b2d33', hair2: '#464a54', skin: '#efd0bc', skinShade: '#cfa48d', cloth: '#3d4652', cloth2: '#222930', accent: '#d9a861', eye: '#3b3a3c', style: 'short', accessory: 'glasses', defaultFace: 'calm', seed: 0.12 },
    qin: { name: '秦伯', role: '听雪山庄老管家', hair: '#8a8c8f', hair2: '#aaadb0', skin: '#e3c3aa', skinShade: '#bf9a81', cloth: '#33363d', cloth2: '#1e2025', accent: '#a9b4c0', eye: '#3c3935', style: 'short', accessory: 'scarf', defaultFace: 'calm', seed: 0.35 },
    qing: { name: '裴青', role: '裴鹤年长女', hair: '#2f2836', hair2: '#4d4258', skin: '#f1d2bf', skinShade: '#d0a791', cloth: '#3f5a4f', cloth2: '#22332c', accent: '#e0b06a', eye: '#483b42', style: 'long', accessory: 'clip', defaultFace: 'sad', seed: 0.55 },
    wen: { name: '温岚', role: '山庄客人 · 内科医生', hair: '#2c3238', hair2: '#4a545c', skin: '#f2d4c1', skinShade: '#d2a892', cloth: '#4b5f6c', cloth2: '#293640', accent: '#8fe0d4', eye: '#3d4448', style: 'bob', accessory: 'glasses', defaultFace: 'calm', seed: 0.75 },
    he: { name: '贺川', role: '裴鹤年旧日生意伙伴', hair: '#332e2c', hair2: '#514947', skin: '#e8c7b0', skinShade: '#c59c83', cloth: '#4a3f45', cloth2: '#292226', accent: '#c98f5a', eye: '#3f3833', style: 'short', accessory: 'tie', defaultFace: 'calm', seed: 0.9 }
  },
  theme: {
    titleScene: 'manor_hall',
    titlePortrait: '',
    titleBgm: 'mystery',
    ui: { accent: '#c9a56a', accent2: '#8fb9d0', ink: '#080b10' },
    palette: { top: '#0b1320', bottom: '#1b2838' }
  },
  scenes: {
    snow_road: { type: 'forest', name: '封山雪路', variant: 'snow', bgm: 'mystery', palette: { top: '#1a2635', bottom: '#64707e', window: '#ffcf87' } },
    manor_gate: { type: 'manor', name: '听雪山庄', bgm: 'mystery', palette: {} },
    manor_hall: { type: 'manor', name: '山庄大厅', bgm: 'tense', palette: {} },
    manor_fire: { type: 'manor', name: '壁炉客厅', bgm: 'tense', palette: {}, tint: 'rgba(255,150,90,0.12)' },
    study: { type: 'manor', name: '书房', bgm: 'danger', palette: {}, tint: 'rgba(70,110,170,0.2)' },
    guest_room: { type: 'room', name: '客房', bgm: 'calm', palette: { wall: '#232832', top: '#141922', bottom: '#0b0f15', lamp: '#bfd8ea' } },
    snow_yard: { type: 'forest', name: '后窗雪地', variant: 'snow', bgm: 'tense', palette: { top: '#111a26', bottom: '#48566a', window: '#ffbf6b' } },
    manor_dawn: { type: 'manor', name: '黎明大厅', bgm: 'dawn', palette: {}, tint: 'rgba(255,200,130,0.14)' }
  },
  endings: [
    { id: 'true_verdict', title: '雪停之后', rank: 'true', subtitle: '真结局 · 完整证据链的胜利',
      desc: '药瓶、账本、遗嘱录音与雪地脚印在众人面前拼成一条完整的链。贺川终于垂下肩，承认自己换了喷雾、堵了烟道。雪停时，山下警探推开山庄大门，看见的是一份写得清清楚楚的笔录。',
      hint: '取得验尸药瓶、旧账本、遗嘱录音与雪地脚印四项证据，线索不少于 4，当众指认贺川。' },
    { id: 'evidence_win', title: '铁证如山', rank: 'good', subtitle: '好结局 · 凶手没能离开山庄',
      desc: '你用验尸结果和旧账本击穿了贺川的辩解。虽然遗嘱录音尚未找回，但证据已经足够让众人将他控制在书房。雪停之后，警探带走了贺川，也带走了听雪山庄最漫长的这一夜。',
      hint: '取得验尸药瓶与旧账本后，当众指认贺川。' },
    { id: 'silent_witness', title: '沉默的证人', rank: 'good', subtitle: '好结局 · 把判断留给法律',
      desc: '你没有在大厅里宣判任何人，而是把四项证据分装封存，等雪停后亲手交给山下警探。贺川在警笛响起时还坐在壁炉边喝茶，直到手铐扣上，他才抬头看了你一眼。',
      hint: '集齐全部四项证据，但选择封存证据、等雪停交给警方。' },
    { id: 'partial_truth', title: '未竟的推理', rank: 'normal', subtitle: '普通结局 · 只揭开了半层雪',
      desc: '你证明了药瓶被人调换，也指出了书房烟道的疑点，却始终缺少能把人钉死的最后一块拼图。雪停后案件被移交山下，贺川在问询中保持沉默，真相只被掀开了一角。',
      hint: '只掌握验尸/药瓶与部分线索，却不足以形成完整证据链时指认或等到雪停。' },
    { id: 'family_coverup', title: '家族体面', rank: 'normal', subtitle: '普通结局 · 大门在雪后紧闭',
      desc: '你指认了裴青。她承认自己藏了遗嘱，却坚决否认杀人。山庄最终选择在内部处理这场丑闻，贺川趁机在雪停前离开了听雪山庄。没有人再提那晚的烟道与药瓶。',
      hint: '掌握遗嘱与旧账本，却选择指认长女裴青。' },
    { id: 'snow_trap', title: '雪夜对质', rank: 'normal', subtitle: '普通结局 · 诈出来的口供',
      desc: '你假装已经掌握全部证据，把贺川逼到壁炉前。他果然说漏了嘴，却在众人反应过来之前把半截账本扔进火里。口供有了，物证却被烧掉一半，雪停后的案子仍留下一道缺口。',
      hint: '掌握雪地脚印与验尸结果，选择用话诈贺川露出马脚。' },
    { id: 'wrong_accuse', title: '错认', rank: 'bad', subtitle: '坏结局 · 真凶在人群里松了口气',
      desc: '你在证据不足时贸然指认了错误的人。争执间，贺川不动声色地收拾好行李，等雪停后第一个下了山。听雪山庄的命案最终成了一桩悬案，而你始终记得他离开时那道平静的目光。',
      hint: '证据不足时指认贺川、裴青，或用话诈贺川却没有足够底牌。' },
    { id: 'snow_blind', title: '雪盲', rank: 'bad', subtitle: '坏结局 · 独自走进暴风雪',
      desc: '你撕毁记录，独自推开山庄大门，想赶在雪停前下山报案。暴风雪在十步之外吞没了台阶，也吞没了你的方向。天亮后，人们只在雪地里找到一副被冻住的眼镜。',
      hint: '在最后选择撕毁证据、独自冒雪下山。' }
  ],
  dailyMods: [
    { id: 'sharp-eye', label: '目光如炬：线索 +1', desc: '开局多掌握一条线索', effects: { clues: 1 } },
    { id: 'autopsy-ready', label: '验尸先行：开局掌握药瓶线索', desc: '开局即了解验尸与药瓶', effects: { body: true } },
    { id: 'ledger-found', label: '旧账在握：开局拿到旧账本', desc: '开局即持有旧账本', effects: { ledger: true } },
    { id: 'will-found', label: '遗嘱副本：开局掌握遗嘱录音', desc: '开局即了解遗嘱与录音', effects: { letter: true } },
    { id: 'tracks-seen', label: '雪地脚印：开局掌握不在场线索', desc: '开局即掌握脚印与不在场', effects: { alibi: true } },
    { id: 'cold-welcome', label: '冷遇：众人配合 -1', desc: '开局山庄众人更戒备', effects: { trust: -1 } },
    { id: 'still-snow', label: '雪夜如常：无额外修正', desc: '暴雪照常落下', effects: {} }
  ],
  authorNotes: {
    title: '雪困山庄 · 作者手记',
    intro: '一座被暴雪封死的山庄，一间从里面反锁的书房，和四个各自藏着秘密的证人。',
    sections: [
      { title: '创作缘起', body: '想写一部更像「卷宗」的封闭圆环本格：凶手、手法和动机都藏在可验证的物证里。药瓶、烟道、门闩线与后窗脚印分别对应验尸、机关、时间与行动路线，玩家可以靠推理而不是运气锁定真凶。' },
      { title: '与旗舰的差异', body: '《玻璃果园》是记忆与心理悬疑，重在碎片与情感；《雪困山庄》则把线索明码标价：线索值决定你能复原多少现场，四个隐藏证物决定你的指认能否形成完整证据链。' },
      { title: '分支设计思路', body: '第三章插入按验尸结果分流的中段条件跳转；第四章的最终选择允许指认贺川、诈供、指认裴青、封存证据或冒雪下山。证据充分度不同，会通向真结局、好结局、普通结局与两种坏结局。' },
      { title: '实现备注', body: '所有雪景、山庄、人物与结局分享卡片均由 Canvas 程序化生成；分支图谱会按章节排列全部节点并区分已解锁与未解锁状态。' }
    ]
  },
  start: 'c1_intro',
  nodes: {
    // ───────────────────────── 第一章 · 封山 ─────────────────────────
    c1_intro: {
      ch: 1, scene: 'snow_road', bgm: 'mystery', sp: '', p: '',
      t: '傍晚六点，雪已经压弯了听雪山庄门前的松枝。你——推理小说家沈观——收到裴鹤年的邀请函，独自上山。手机在进山后失去信号，最后一条天气推送写着：暴雪橙色预警，山区道路封闭。',
      next: 'c1_b1'
    },
    c1_b1: {
      ch: 1, scene: 'manor_gate', bgm: 'mystery', sp: '秦伯', p: 'qin', face: 'calm',
      t: '山庄的铁门在你身后合拢。老管家秦伯接过你的行李箱，大厅里已经生了火，几位客人正围着壁炉低声交谈。门厅的地毯上留着几枚湿脚印。',
      choices: [
        { t: '先留意门厅的脚印与外套', next: 'c1_b1_a', eff: { clues: 1 } },
        { t: '先和客厅里的客人寒暄', next: 'c1_b1_b', eff: { trust: 1 } }
      ]
    },
    c1_b1_a: {
      ch: 1, scene: 'manor_gate', bgm: 'mystery', sp: '秦伯', p: 'qin', face: 'calm',
      t: '脚印从门口一路延伸到楼梯口，鞋底花纹深浅不一。秦伯注意到你的目光，轻声说：「今晚雪大，大家都早些回房了。裴先生还在书房等您。」',
      choices: [
        { t: '问秦伯今晚还有谁没到', next: 'c1_b2', eff: { clues: 1 } },
        { t: '请秦伯先带你去客厅', next: 'c1_b1_as', eff: { trust: 1 } }
      ]
    },
    c1_b1_as: {
      ch: 1, scene: 'manor_hall', bgm: 'calm', sp: '', p: '',
      t: '秦伯领你穿过走廊，顺手把歪掉的一幅画像扶正：「裴先生最近心事重，总说要把一些旧事写清楚。您是他的客人，等会儿多担待些。」',
      next: 'c1_b2'
    },
    c1_b1_b: {
      ch: 1, scene: 'manor_hall', bgm: 'calm', sp: '裴青', p: 'qing', face: 'calm',
      t: '长女裴青给你倒了杯热茶，医生温岚和生意伙伴贺川也点头示意。贺川笑着拍了拍沙发扶手：「沈作家，听说你专写密室？这山庄今晚可别真出什么事。」',
      choices: [
        { t: '和裴青聊几句山庄旧事', next: 'c1_b2', eff: { trust: 1 } },
        { t: '留意贺川说话时众人的反应', next: 'c1_b1_bs', eff: { clues: 1 } }
      ]
    },
    c1_b1_bs: {
      ch: 1, scene: 'manor_hall', bgm: 'mystery', sp: '', p: '',
      t: '贺川说笑话时，裴青低头捏紧了茶杯，温岚则看了一眼楼上书房的方向。只有秦伯神色如常，像早就习惯了这个家里微妙的气压。',
      next: 'c1_b2'
    },
    c1_b2: {
      ch: 1, scene: 'manor_hall', bgm: 'tense', sp: '秦伯', p: 'qin', face: 'shock',
      t: '七点整，裴鹤年没有下楼吃饭。秦伯去书房请人，回来时脸色发白：「门从里面反锁了，怎么敲都没人应。」',
      choices: [
        { t: '立刻上楼，尝试撞开书房门', next: 'c1_b2_a', eff: { clues: 1 } },
        { t: '让秦伯去拿书房的备用钥匙', next: 'c1_b2_b', eff: { trust: 1 } }
      ]
    },
    c1_b2_a: {
      ch: 1, scene: 'study', bgm: 'tense', sp: '沈观', p: 'guan', face: 'calm',
      t: '书房门比看上去更厚。你和贺川合力撞了两下，门锁才松开。门开的一瞬，一股冷气从屋里涌出来，壁炉里的火早已熄了。',
      choices: [
        { t: '先观察门锁与门缝', next: 'c1_b3', eff: { clues: 1 } },
        { t: '让众人退后，自己先进去', next: 'c1_b2_as', eff: { trust: 1 } }
      ]
    },
    c1_b2_as: {
      ch: 1, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '你侧身挤进书房，脚下的地毯有一小块是湿的，窗帘被风吹得轻轻晃动——可窗户明明从里面闩着。',
      next: 'c1_b3'
    },
    c1_b2_b: {
      ch: 1, scene: 'manor_hall', bgm: 'tense', sp: '秦伯', p: 'qin', face: 'sad',
      t: '秦伯从管家室里取来一串钥匙，手却抖得厉害，试了两次才对准锁孔。门开时，他站在门口没有进去，只低声说：「先生……先生一向怕冷。」',
      choices: [
        { t: '让秦伯留在门外，自己进去查看', next: 'c1_b3', eff: { trust: 1 } },
        { t: '先看清书房门锁有没有被撬的痕迹', next: 'c1_b2_bs', eff: { clues: 1 } }
      ]
    },
    c1_b2_bs: {
      ch: 1, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '锁舌完好，没有撬痕；门缝里也没有塞东西的痕迹。这扇门确实是从里面锁上的。',
      next: 'c1_b3'
    },
    c1_b3: {
      ch: 1, scene: 'study', bgm: 'danger', sp: '沈观', p: 'guan', face: 'shock',
      t: '裴鹤年倒在书桌与壁炉之间，已经没有呼吸。桌角滚落着一只哮喘喷雾，瓶身沾着灰，旁边的茶杯只喝了一半。',
      choices: [
        { t: '俯身检查那只哮喘喷雾', next: 'c1_b3_a', eff: { body: true, clues: 1 } },
        { t: '先把众人拦在门外，保护现场', next: 'c1_b3_b', eff: { trust: 1 } }
      ]
    },
    c1_b3_a: {
      ch: 1, scene: 'study', bgm: 'danger', sp: '沈观', p: 'guan', face: 'calm',
      t: '喷雾的按压头被人拧松过，瓶身标签上的药名也被指甲刮花了一角。你凑近闻了闻，喷口里几乎没有药味，只有一股淡淡的凉水味。',
      choices: [
        { t: '把喷雾装进证物袋收好', next: 'c1_b4', eff: { body: true } },
        { t: '先记下喷雾上的指纹痕迹', next: 'c1_b3_as', eff: { clues: 1 } }
      ]
    },
    c1_b3_as: {
      ch: 1, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '瓶身只有裴鹤年自己的指纹，按压头上却有一小块被擦过的痕迹。有人不想让人发现这只喷雾被谁碰过。',
      next: 'c1_b4'
    },
    c1_b3_b: {
      ch: 1, scene: 'study', bgm: 'tense', sp: '温岚', p: 'wen', face: 'calm',
      t: '温岚医生主动上前一步：「我是内科医生，让我看看他的情况。」她蹲下检查瞳孔与脉搏，又抬头看了看壁炉的方向，眉头慢慢皱了起来。',
      choices: [
        { t: '请温岚先别移动遗体', next: 'c1_b4', eff: { trust: 1 } },
        { t: '留意温岚检查时说了什么', next: 'c1_b3_bs', eff: { clues: 1 } }
      ]
    },
    c1_b3_bs: {
      ch: 1, scene: 'study', bgm: 'mystery', sp: '温岚', p: 'wen', face: 'sad',
      t: '「他应该是哮喘急性发作。」温岚压低声音，「但奇怪的是，他的嘴唇没有典型缺氧的紫绀，倒像是被什么东西先镇静过。」',
      next: 'c1_b4'
    },
    c1_b4: {
      ch: 1, scene: 'study', bgm: 'mystery', sp: '温岚', p: 'wen', face: 'calm',
      t: '你注意到裴鹤年的手边压着一张药方，上面写着常规的哮喘用药。温岚说裴鹤年这半年身体一直不好，但今晚的发作来得太快了。',
      choices: [
        { t: '请温岚仔细检查药瓶与遗体', next: 'c1_b4_a', eff: { body: true, clues: 1 } },
        { t: '先翻看书桌上的笔记载', next: 'c1_b4_b', eff: { clues: 1 } }
      ]
    },
    c1_b4_a: {
      ch: 1, scene: 'study', bgm: 'danger', sp: '温岚', p: 'wen', face: 'shock',
      t: '温岚把喷雾凑到灯下看了很久：「这不是他常用的药。喷嘴里是清水，瓶子被人换过。」她声音有些发紧，「有人知道他半夜会发作。」',
      choices: [
        { t: '请温岚把结论写下来', next: 'c2_intro', eff: { body: true } },
        { t: '问温岚谁有机会接触药瓶', next: 'c1_b4_as', eff: { trust: 1 } }
      ]
    },
    c1_b4_as: {
      ch: 1, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '温岚想了想：「药一般放在楼下药柜里，管家、家里人，还有来住过的客人都能碰到。」她顿了顿，「贺川先生这半年常来，说是谈旧项目。」',
      next: 'c2_intro'
    },
    c1_b4_b: {
      ch: 1, scene: 'study', bgm: 'mystery', sp: '沈观', p: 'guan', face: 'calm',
      t: '记事本上记着几行零散的账目和一个人名，字迹潦草，像在核对什么。你翻到最后一页，上面写着：「雪停后，把旧账交给警方。」',
      choices: [
        { t: '把记事本完整收好', next: 'c2_intro', eff: { clues: 1 } },
        { t: '在抽屉里翻找对应的文件', next: 'c1_b4_bs', eff: { letter: true } }
      ]
    },
    c1_b4_bs: {
      ch: 1, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '抽屉夹层里压着一封没写完的信：「我错了半辈子，不能再看着旧事被带进棺材。遗书已交给律师备份，若我有意外——」后面的字被墨水洇开了。',
      next: 'c2_intro'
    },

    // ───────────────────────── 第二章 · 雪夜证词 ─────────────────────────
    c2_intro: {
      ch: 2, scene: 'manor_fire', bgm: 'tense', sp: '', p: '',
      t: '雪越下越大，山路彻底断了。你让所有人回到壁炉客厅，秦伯点起蜡烛——不知为何，山庄的备用电源也在刚才停了。四个人坐在火光边缘，表情各不相同。',
      next: 'c2_b1'
    },
    c2_b1: {
      ch: 2, scene: 'manor_fire', bgm: 'tense', sp: '沈观', p: 'guan', face: 'calm',
      t: '你翻开随身带的笔记本：「在雪停之前，请大家把自己今晚的行踪说一遍。」裴青、温岚、贺川和秦伯交换了一个眼神，客厅里只剩木柴噼啪的声音。',
      choices: [
        { t: '逐条记录每个人的不在场证明', next: 'c2_b1_a', eff: { alibi: true, clues: 1 } },
        { t: '先去检查壁炉与烟道', next: 'c2_b1_b', eff: { clues: 1 } }
      ]
    },
    c2_b1_a: {
      ch: 2, scene: 'manor_fire', bgm: 'mystery', sp: '贺川', p: 'he', face: 'calm',
      t: '贺川说他七点半回房后一直没出来，房间就在书房隔壁；裴青说自己在自己房里看书；温岚说她在配药；秦伯说他在厨房准备宵夜。',
      choices: [
        { t: '核对每个人回房的时间点', next: 'c2_b2', eff: { alibi: true } },
        { t: '追问贺川是否听见书房动静', next: 'c2_b1_as', eff: { clues: 1 } }
      ]
    },
    c2_b1_as: {
      ch: 2, scene: 'manor_fire', bgm: 'tense', sp: '贺川', p: 'he', face: 'calm',
      t: '「走廊那么静，我什么也没听见。」贺川摊了摊手，「不过秦伯上楼送茶的时候，我倒是听见他敲过书房的门。」秦伯低下头，没有反驳。',
      next: 'c2_b2'
    },
    c2_b1_b: {
      ch: 2, scene: 'manor_fire', bgm: 'mystery', sp: '沈观', p: 'guan', face: 'calm',
      t: '书房的壁炉里只有一层薄灰，远少于楼下这盆火。你伸手摸了摸烟道内壁，指尖沾到一小块还没完全冷却的焦黑布片。',
      choices: [
        { t: '用烛光照清烟道深处', next: 'c2_b2', eff: { clues: 1 } },
        { t: '请秦伯说说书房的烟道构造', next: 'c2_b1_bs', eff: { trust: 1 } }
      ]
    },
    c2_b1_bs: {
      ch: 2, scene: 'manor_fire', bgm: 'mystery', sp: '秦伯', p: 'qin', face: 'calm',
      t: '「书房的壁炉烟道和主烟囱连着，前年刚重修过。」秦伯比划了一下，「要是烟道被堵住，火一生起来，屋里很快会闷得喘不上气。」',
      next: 'c2_b2'
    },
    c2_b2: {
      ch: 2, scene: 'manor_fire', bgm: 'sad', sp: '裴青', p: 'qing', face: 'sad',
      t: '裴青忽然把手里的茶杯放下，声音发颤：「你们不用绕弯子。爸爸前些天说过要改遗嘱，要把那笔旧账翻出来。我确实和他吵过。」温岚轻轻按住她的肩膀。',
      choices: [
        { t: '安慰裴青，听她把话说完', next: 'c2_b2_a', eff: { trust: 1 } },
        { t: '检查她放在沙发上的手袋', next: 'c2_b2_b', eff: { clues: 1 } }
      ]
    },
    c2_b2_a: {
      ch: 2, scene: 'manor_fire', bgm: 'sad', sp: '裴青', p: 'qing', face: 'sad',
      t: '「他说二十年前有个人被贺川逼得走投无路，他明明知道却替人瞒下了。」裴青抬头看你，「我劝他交给警察，他反倒说我不懂山庄的体面。」',
      choices: [
        { t: '把「旧事」两个字记进笔记', next: 'c2_b3', eff: { clues: 1 } },
        { t: '问她有没有见过父亲的遗嘱', next: 'c2_b2_as', eff: { letter: true } }
      ]
    },
    c2_b2_as: {
      ch: 2, scene: 'manor_fire', bgm: 'mystery', sp: '裴青', p: 'qing', face: 'calm',
      t: '「他把新遗嘱锁在书房保险箱里，说律师那里也有一份备份。」裴青咬了咬嘴唇，「我只看过他写的一个开头，说要公开所有账目。」',
      next: 'c2_b3'
    },
    c2_b2_b: {
      ch: 2, scene: 'manor_fire', bgm: 'mystery', sp: '沈观', p: 'guan', face: 'calm',
      t: '手袋里只有手机、钥匙和一封律师函。律师函的日期是三天前，内容写着：裴鹤年先生拟于本周修改遗嘱，新增一项「旧案公开条款」。',
      choices: [
        { t: '把律师函拍照留证', next: 'c2_b3', eff: { clues: 1 } },
        { t: '把律师函放回原处，替她留些体面', next: 'c2_b2_bs', eff: { trust: 1 } }
      ]
    },
    c2_b2_bs: {
      ch: 2, scene: 'manor_fire', bgm: 'sad', sp: '', p: '',
      t: '裴青看见你把东西放回去，眼圈红了一下：「谢谢。我确实藏了一些事，但不是你想的那样。」',
      next: 'c2_b3'
    },
    c2_b3: {
      ch: 2, scene: 'manor_fire', bgm: 'tense', sp: '贺川', p: 'he', face: 'calm',
      t: '贺川站起身，拍了拍手上的灰：「行了，雪这么大，大家耗在这儿也不是办法。各自回房锁好门，等天亮再说，如何？」他的目光越过你，落在楼梯口。',
      choices: [
        { t: '假装回房，暗中观察走廊', next: 'c2_b3_a', eff: { alibi: true } },
        { t: '留在客厅陪大家守夜', next: 'c2_b3_b', eff: { trust: 1 } }
      ]
    },
    c2_b3_a: {
      ch: 2, scene: 'guest_room', bgm: 'mystery', sp: '', p: '',
      t: '你关上房门，却没有脱鞋。走廊的烛光在门缝下晃动，大约过了半小时，你听见一阵很轻的脚步声从书房方向经过，停在你斜对面的房门口。',
      choices: [
        { t: '记下谁半夜离开过房间', next: 'c2_b4', eff: { alibi: true } },
        { t: '悄悄把门开一条缝确认', next: 'c2_b3_as', eff: { clues: 1 } }
      ]
    },
    c2_b3_as: {
      ch: 2, scene: 'guest_room', bgm: 'tense', sp: '', p: '',
      t: '门缝里，你看见一双沾着雪的男式皮鞋停在贺川房门外，鞋跟在地毯上蹭了两下才进门。那双鞋的尺码，比秦伯和温岚的都大。',
      next: 'c2_b4'
    },
    c2_b3_b: {
      ch: 2, scene: 'manor_fire', bgm: 'calm', sp: '秦伯', p: 'qin', face: 'calm',
      t: '秦伯给火盆添了几块炭，温岚靠在沙发上闭目养神，裴青则一直望着楼梯。夜里十一点多，楼上传来一声轻响，像有人碰倒了什么东西。',
      choices: [
        { t: '和秦伯一起上楼看看', next: 'c2_b4', eff: { trust: 1 } },
        { t: '问裴青那声响来自哪个房间', next: 'c2_b3_bs', eff: { alibi: true } }
      ]
    },
    c2_b3_bs: {
      ch: 2, scene: 'manor_fire', bgm: 'mystery', sp: '裴青', p: 'qing', face: 'calm',
      t: '「书房隔壁。」裴青低声说，「贺叔叔的房间。」她顿了顿，「他刚才上楼时，鞋底好像沾了很多雪。」',
      next: 'c2_b4'
    },
    c2_b4: {
      ch: 2, scene: 'study', bgm: 'mystery', sp: '沈观', p: 'guan', face: 'calm',
      t: '后半夜你再次回到书房。书桌最下面的抽屉没有锁，里面放着一本旧账本和一只牛皮纸文件袋。窗外的雪光把屋子照得惨白。',
      choices: [
        { t: '翻开那本厚厚的旧账本', next: 'c2_b4_a', eff: { ledger: true, clues: 1 } },
        { t: '打开牛皮纸文件袋检查文件', next: 'c2_b4_b', eff: { letter: true, clues: 1 } }
      ]
    },
    c2_b4_a: {
      ch: 2, scene: 'study', bgm: 'mystery', sp: '沈观', p: 'guan', face: 'calm',
      t: '账本记录着二十年前一笔工程款：贺川经手的款项少了整整一半，后面有人用红笔补了「已平」二字。最后一页夹着一张贺川的签名收据。',
      choices: [
        { t: '核对贺川与山庄的往来款项', next: 'c3_intro', eff: { ledger: true } },
        { t: '把关键几页抄进笔记', next: 'c2_b4_as', eff: { clues: 1 } }
      ]
    },
    c2_b4_as: {
      ch: 2, scene: 'study', bgm: 'tense', sp: '', p: '',
      t: '抄到一半，你发现账本最后一页的日期正是今晚。有人最近还在翻看这本旧账，纸页边缘的折痕很新。',
      next: 'c3_intro'
    },
    c2_b4_b: {
      ch: 2, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '文件袋里是一份未签字的公开声明草稿：「本人裴鹤年，愿就二十年前工程款一案向警方作证。」下方按着一枚录音笔，红灯还在一明一灭。',
      choices: [
        { t: '按下播放键听录音内容', next: 'c3_intro', eff: { letter: true } },
        { t: '把文件袋原样收好', next: 'c2_b4_bs', eff: { clues: 1 } }
      ]
    },
    c2_b4_bs: {
      ch: 2, scene: 'study', bgm: 'sad', sp: '', p: '',
      t: '文件袋背面写着一行小字：「若我出事，交给上山来的客人。不要相信山庄里的任何人——包括我的女儿。」',
      next: 'c3_intro'
    },

    // ───────────────────────── 第三章 · 密室 ─────────────────────────
    c3_intro: {
      ch: 3, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '凌晨两点，雪势稍缓。你重新检查书房：门从内反锁，窗户内闩完好，后窗外积雪平整。唯一不对劲的是壁炉——火灭之后，烟道里却有一股奇怪的焦味。',
      next: 'c3_b1'
    },
    c3_b1: {
      ch: 3, scene: 'study', bgm: 'danger', sp: '沈观', p: 'guan', face: 'calm',
      t: '你蹲在壁炉前，发现烟道挡板只开了一半，缝隙里卡着一块烧焦的布条。布条上沾着白色的药粉，和地上那只喷雾瓶口的残留很像。',
      choices: [
        { t: '爬进烟道检查堵点与布条', next: 'c3_b1_a', eff: { body: true, clues: 1 } },
        { t: '检查门闩与备用钥匙的痕迹', next: 'c3_b1_b', eff: { trust: 1, clues: 1 } }
      ]
    },
    c3_b1_a: {
      ch: 3, scene: 'study', bgm: 'danger', sp: '', p: '',
      t: '烟道在离书房不到一米的地方被人用湿布塞住。湿布已经烤干，边缘发黑，塞入的方向是从书房里侧往外推的——有人在屋里动的手。',
      choices: [
        { t: '把烟道里的灰烬样本收好', next: 'c3_b2', eff: { clues: 1 } },
        { t: '记下堵点的高度，推断凶手身高', next: 'c3_b1_as', eff: { body: true } }
      ]
    },
    c3_b1_as: {
      ch: 3, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '堵点离地大约一米七，成年人抬手即可碰到。书房门从里面锁着，但如果凶手在离开前做了某种机关，这个高度刚好能让门闩在关门后自动落下。',
      next: 'c3_b2'
    },
    c3_b1_b: {
      ch: 3, scene: 'study', bgm: 'mystery', sp: '秦伯', p: 'qin', face: 'calm',
      t: '秦伯确认书房只有两把钥匙：一把在他身上，一把挂在书房门后。门闩上有一道极细的线痕，像有人用细线从门缝外拉动过。',
      choices: [
        { t: '请秦伯再确认钥匙没有离开过身边', next: 'c3_b2', eff: { trust: 1 } },
        { t: '用放大镜观察门闩的线痕', next: 'c3_b1_bs', eff: { clues: 1 } }
      ]
    },
    c3_b1_bs: {
      ch: 3, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '线痕很新，纤维里缠着一点深色羊毛，和贺川外套袖口的材质一模一样。当然，这种外套山庄里不止一件——你没有立刻下结论。',
      next: 'c3_b2'
    },
    c3_b2: {
      ch: 3, scene: 'study', bgm: 'sad', sp: '温岚', p: 'wen', face: 'calm',
      t: '温岚把你叫到走廊尽头，压低声音：「我刚才又看了一遍。裴先生体内有种镇静成分，喷雾被人换成了清水，他发作时根本吸不到药。能做到这些的人，必须提前知道他有哮喘，还得有机会动药柜。」',
      choices: [
        { t: '追问药瓶来源和换药的时间窗口', next: 'c3_b2_a', eff: { body: true, clues: 1 } },
        { t: '检查温岚随身带的药箱', next: 'c3_b2_b', eff: { clues: 1 } }
      ]
    },
    c3_b2_a: {
      ch: 3, scene: 'study', bgm: 'danger', sp: '温岚', p: 'wen', face: 'shock',
      t: '「药柜的锁早就坏了，谁都能打开。」温岚回忆了一下，「晚上六点半左右，我看见贺川在药柜旁边站过一会儿，他说是在找创可贴。」',
      choices: [
        { t: '请温岚把证词写成书面记录', next: 'c3_mid_route', eff: { body: true } },
        { t: '问她还有没有其他异常', next: 'c3_b2_as', eff: { clues: 1 } }
      ]
    },
    c3_b2_as: {
      ch: 3, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '温岚想了想：「还有，书房烟道被堵之后，壁炉的火会让屋里更快缺氧。凶手大概算准了裴先生会在夜里发作，来不及开门。」',
      next: 'c3_mid_route'
    },
    c3_b2_b: {
      ch: 3, scene: 'study', bgm: 'calm', sp: '沈观', p: 'guan', face: 'calm',
      t: '温岚的药箱整齐得像教科书，每一格都贴着标签。你核对哮喘药的库存，发现少了一支——她皱眉：「我上周清点过，确实少了一支。」',
      choices: [
        { t: '把那支缺失的药名记下来', next: 'c3_mid_route', eff: { clues: 1 } },
        { t: '请温岚确认药箱有没有被人动过', next: 'c3_b2_bs', eff: { body: true } }
      ]
    },
    c3_b2_bs: {
      ch: 3, scene: 'study', bgm: 'mystery', sp: '温岚', p: 'wen', face: 'calm',
      t: '「锁扣上有新的划痕。」温岚把药箱递给你看，「有人用不熟练的手法撬过它。不是医生，也不是常年管钥匙的人。」',
      next: 'c3_mid_route'
    },
    c3_mid_route: {
      ch: 3, scene: 'study', bgm: 'mystery', sp: '', p: '',
      t: '【药瓶线索核对】你翻到笔记本上关于喷雾的那一页。',
      branch: [
        { if: { body: true }, next: 'c3_mid_yes' }
      ],
      else: 'c3_mid_no'
    },
    c3_mid_yes: {
      ch: 3, scene: 'study', bgm: 'danger', sp: '沈观', p: 'guan', face: 'calm',
      t: '验尸结果与换药线索对得上：喷雾里的清水、烟道的堵塞、发作时间，拼成了一套预谋好的手法。现在只差找出是谁动的药、谁堵的烟道。',
      next: 'c3_b3'
    },
    c3_mid_no: {
      ch: 3, scene: 'study', bgm: 'tense', sp: '沈观', p: 'guan', face: 'sad',
      t: '你还没拿到温岚的正式检查结论，关于药瓶只剩一些零碎的猜测。你决定先把注意力放在其他人的证词和雪地痕迹上。',
      next: 'c3_b3'
    },
    c3_b3: {
      ch: 3, scene: 'manor_fire', bgm: 'tense', sp: '贺川', p: 'he', face: 'calm',
      t: '贺川不知何时下了楼，手里拿着一份泛黄的旧合同，抢先开口：「我看大家也别疑神疑鬼了。二十年前我和老裴做过工程，账目清清楚楚，倒是裴青最近四处借钱——沈作家，你说谁的动机最大？」',
      choices: [
        { t: '表面附和他，记下他的说辞', next: 'c3_b3_a', eff: { alibi: true } },
        { t: '低头看他靴底沾着的雪泥', next: 'c3_b3_b', eff: { alibi: true, clues: 1 } }
      ]
    },
    c3_b3_a: {
      ch: 3, scene: 'manor_fire', bgm: 'mystery', sp: '贺川', p: 'he', face: 'smile',
      t: '你顺着他的话点头，问了几句工程细节。贺川越说越放松，却始终回避「书房」「药柜」这两个词——每当你提起，他就把话题拐回裴青的债务。',
      choices: [
        { t: '问他昨晚是否去过书房附近', next: 'c3_b4', eff: { alibi: true } },
        { t: '先不惊动他，结束谈话', next: 'c3_b3_as', eff: { trust: 1 } }
      ]
    },
    c3_b3_as: {
      ch: 3, scene: 'manor_fire', bgm: 'mystery', sp: '', p: '',
      t: '贺川转身回房时，你看见他外套后摆有一块深色水渍，像雪水融化后留下的。他走路的姿势很稳，鞋跟却在台阶边缘顿了一下。',
      next: 'c3_b4'
    },
    c3_b3_b: {
      ch: 3, scene: 'manor_fire', bgm: 'mystery', sp: '沈观', p: 'guan', face: 'calm',
      t: '贺川的靴底沾着新鲜的雪泥，纹路与后窗外的积雪压痕很像，鞋头还夹着一小片松针——后山只有书房后窗外长着那种松树。',
      choices: [
        { t: '把他靴底的泥样与后窗比对', next: 'c3_b4', eff: { alibi: true, clues: 1 } },
        { t: '不动声色，记住这个细节', next: 'c3_b3_bs', eff: { clues: 1 } }
      ]
    },
    c3_b3_bs: {
      ch: 3, scene: 'manor_fire', bgm: 'tense', sp: '', p: '',
      t: '贺川注意到你的视线，主动把脚往椅子底下一收：「外面雪大，刚才去廊下抽烟，鞋脏了。」可廊下有屋檐，根本积不起那么厚的雪。',
      next: 'c3_b4'
    },
    c3_b4: {
      ch: 3, scene: 'snow_yard', bgm: 'tense', sp: '沈观', p: 'guan', face: 'calm',
      t: '你绕到书房后窗外。雪地里有一串脚印，从侧廊绕到窗下，又折返回去，尺码比秦伯的大，比温岚的重。窗台积雪有人为压过的痕迹，但窗闩始终从里面锁着。',
      choices: [
        { t: '沿着脚印核对尺码与方向', next: 'c3_b4_a', eff: { alibi: true, clues: 1 } },
        { t: '回书房寻找遗书或录音', next: 'c3_b4_b', eff: { letter: true, clues: 1 } }
      ]
    },
    c3_b4_a: {
      ch: 3, scene: 'snow_yard', bgm: 'mystery', sp: '', p: '',
      t: '脚印在窗下停了一会儿，雪被踩实成一小块，像有人站在那里伸手够过什么。你量了脚印长度和步幅，记下：成年男性，鞋码约 43。',
      choices: [
        { t: '把脚印尺码记进证据链', next: 'c4_intro', eff: { alibi: true } },
        { t: '顺着侧廊查看有没有别的痕迹', next: 'c3_b4_as', eff: { clues: 1 } }
      ]
    },
    c3_b4_as: {
      ch: 3, scene: 'snow_yard', bgm: 'mystery', sp: '', p: '',
      t: '侧廊的雪地上有一道被扫过的痕迹，像是有人怕留下脚印，用树枝来回拖过。但拖痕尽头漏了一小块，正好留下半枚鞋跟印。',
      next: 'c4_intro'
    },
    c3_b4_b: {
      ch: 3, scene: 'study', bgm: 'mystery', sp: '沈观', p: 'guan', face: 'calm',
      t: '你回到书房，在书桌与墙壁的夹缝里摸到一只录音笔，外壳有被匆忙塞回去的划痕。按下播放键，裴鹤年的声音沙哑地响起：「若有人听到这段录音，说明我没能等到雪停。」',
      choices: [
        { t: '把录音完整听完', next: 'c4_intro', eff: { letter: true } },
        { t: '先备份一份录音', next: 'c3_b4_bs', eff: { clues: 1 } }
      ]
    },
    c3_b4_bs: {
      ch: 3, scene: 'study', bgm: 'sad', sp: '裴鹤年', p: '', face: 'calm',
      t: '录音里，裴鹤年说二十年前的工程款被贺川侵吞，自己当年选择了沉默，如今想在遗嘱里公开并向警方作证。「如果他来找我，」录音里的声音顿了顿，「请把这份录音交给山下的人。」',
      next: 'c4_intro'
    },

    // ───────────────────────── 第四章 · 黎明指认 ─────────────────────────
    c4_intro: {
      ch: 4, scene: 'manor_dawn', bgm: 'tense', sp: '', p: '',
      t: '凌晨五点，雪终于小了。窗外天色由墨蓝转成灰白，客厅里的蜡烛烧到了底。所有人都没睡，等你从楼梯上下来。',
      next: 'c4_b1'
    },
    c4_b1: {
      ch: 4, scene: 'manor_fire', bgm: 'tense', sp: '沈观', p: 'guan', face: 'calm',
      t: '你在众人面前摊开笔记本：药瓶里的清水、烟道的堵布、门闩上的线痕、后窗外的脚印——但每一条线都还差一点才能扣成环。',
      choices: [
        { t: '当众复原密室手法，观察反应', next: 'c4_b1_a', eff: { clues: 1 } },
        { t: '单独向裴青与秦伯对质', next: 'c4_b1_b', eff: { letter: true } }
      ]
    },
    c4_b1_a: {
      ch: 4, scene: 'manor_fire', bgm: 'tense', sp: '沈观', p: 'guan', face: 'calm',
      t: '你用细线和门闩演示：凶手在离开书房后拉动细线，让门闩自动落下；再提前堵住烟道，让哮喘发作时无药可吸。听到「烟道」二字，贺川的指尖明显抖了一下。',
      choices: [
        { t: '用烟道与喷雾解释密室', next: 'c4_b2', eff: { clues: 1 } },
        { t: '停下来观察每个人的表情', next: 'c4_b1_as', eff: { trust: 1 } }
      ]
    },
    c4_b1_as: {
      ch: 4, scene: 'manor_fire', bgm: 'mystery', sp: '', p: '',
      t: '秦伯低着头，裴青攥紧了衣角，温岚则看向贺川。贺川很快恢复了镇定，甚至笑了一下：「精彩。可这只是小说家的推演，证据呢？」',
      next: 'c4_b2'
    },
    c4_b1_b: {
      ch: 4, scene: 'manor_hall', bgm: 'sad', sp: '裴青', p: 'qing', face: 'sad',
      t: '裴青在偏厅里终于崩溃：「我是藏了爸爸的遗嘱，也撕过几页，因为我怕他把旧事捅出去，山庄就完了。可我进门的时候他已经倒在地上，我吓得跑出去锁了门——我发誓我没有杀他。」',
      choices: [
        { t: '请她把遗嘱的藏处说出来', next: 'c4_b2', eff: { letter: true } },
        { t: '让她先平复情绪，承诺会查清', next: 'c4_b1_bs', eff: { trust: 1 } }
      ]
    },
    c4_b1_bs: {
      ch: 4, scene: 'manor_hall', bgm: 'calm', sp: '秦伯', p: 'qin', face: 'sad',
      t: '秦伯在旁边叹了口气：「小姐说的是实话。那晚我上楼时，书房门确实已经锁上了，可屋里一点声音都没有。我当时以为先生只是睡了。」',
      next: 'c4_b2'
    },
    c4_b2: {
      ch: 4, scene: 'manor_fire', bgm: 'danger', sp: '沈观', p: 'guan', face: 'shock',
      t: '就在这时，贺川忽然弯腰从沙发背后抽出一本账册，转身就往壁炉里塞。火苗舔上纸角，焦味一下子扩散开来。',
      choices: [
        { t: '冲上去把账本从火里夺下来', next: 'c4_b2_a', eff: { ledger: true, clues: 1 } },
        { t: '堵住门口，大喊让众人帮忙', next: 'c4_b2_b', eff: { trust: 1 } }
      ]
    },
    c4_b2_a: {
      ch: 4, scene: 'manor_fire', bgm: 'danger', sp: '沈观', p: 'guan', face: 'calm',
      t: '你徒手把账本抢了出来，只烧掉了封面一角。翻开内页，二十年前那笔缺失的工程款和贺川的签名清清楚楚，旁边是裴鹤年新近写下的批注。',
      choices: [
        { t: '把账本护在怀里退开', next: 'c4_b3', eff: { ledger: true } },
        { t: '当场翻给众人看关键那页', next: 'c4_b2_as', eff: { clues: 1 } }
      ]
    },
    c4_b2_as: {
      ch: 4, scene: 'manor_fire', bgm: 'tense', sp: '', p: '',
      t: '所有人的目光聚在账页上。贺川的脸色第一次变得难看，嘴里却还在说：「旧账谁不会做？这不能说明我杀了人。」',
      next: 'c4_b3'
    },
    c4_b2_b: {
      ch: 4, scene: 'manor_fire', bgm: 'tense', sp: '秦伯', p: 'qin', face: 'shock',
      t: '秦伯和温岚同时起身，把贺川拦在壁炉前。账本从贺川手里滑落，封皮已经烧焦，好在内页大部分还在。你弯腰把它捡了起来。',
      choices: [
        { t: '提醒众人看好贺川', next: 'c4_b3', eff: { trust: 1 } },
        { t: '趁乱检查账本里的签名页', next: 'c4_b2_bs', eff: { ledger: true } }
      ]
    },
    c4_b2_bs: {
      ch: 4, scene: 'manor_fire', bgm: 'mystery', sp: '', p: '',
      t: '签名页被火燎掉了一角，但贺川的名字和日期仍然清晰。你把它夹进笔记本，抬头时正对上贺川阴沉的目光。',
      next: 'c4_b3'
    },
    c4_b3: {
      ch: 4, scene: 'manor_fire', bgm: 'sad', sp: '裴青', p: 'qing', face: 'sad',
      t: '裴青从楼梯口的暗格里取出一只文件袋，手抖得几乎拿不住：「爸爸的新遗嘱在这里。他说要公开旧案，把贺叔叔当年吞掉的钱一笔笔写清楚。我藏起来，是怕山庄的名声毁了。」',
      choices: [
        { t: '让她当众把遗嘱内容念出来', next: 'c4_b3_a', eff: { letter: true } },
        { t: '先安抚她，承诺会查清真相', next: 'c4_b3_b', eff: { trust: 1 } }
      ]
    },
    c4_b3_a: {
      ch: 4, scene: 'manor_fire', bgm: 'tense', sp: '裴青', p: 'qing', face: 'sad',
      t: '裴青一字一句念完，遗嘱末页还附着一张股权转让协议：贺川当年用空壳公司转走了山庄一半资产，证据链就压在文件袋最底下。',
      choices: [
        { t: '把遗嘱和转账附件收好', next: 'c4_b4', eff: { letter: true } },
        { t: '确认在场所有人都听见了', next: 'c4_b3_as', eff: { clues: 1 } }
      ]
    },
    c4_b3_as: {
      ch: 4, scene: 'manor_fire', bgm: 'mystery', sp: '', p: '',
      t: '秦伯点了点头，温岚也轻声确认。只有贺川靠在壁炉边，嘴角绷得很紧，像在计算还有没有退路。',
      next: 'c4_b4'
    },
    c4_b3_b: {
      ch: 4, scene: 'manor_fire', bgm: 'calm', sp: '秦伯', p: 'qin', face: 'calm',
      t: '秦伯走过来接过文件袋：「小姐，先交给我保管。」他顿了顿，又看向你，「沈先生，如果需要，我可以证明这份遗嘱的封蜡是裴先生亲手封的。」',
      choices: [
        { t: '请秦伯做见证，把遗嘱收好', next: 'c4_b4', eff: { trust: 1 } },
        { t: '趁大家注意力在遗嘱上，查看内容', next: 'c4_b3_bs', eff: { letter: true } }
      ]
    },
    c4_b3_bs: {
      ch: 4, scene: 'manor_fire', bgm: 'mystery', sp: '', p: '',
      t: '遗嘱里写得清楚：裴鹤年将向警方提交二十年前工程款的全部凭证，并说明自己当年受贺川胁迫保持沉默。落款日期就在昨天。',
      next: 'c4_b4'
    },
    c4_b4: {
      ch: 4, scene: 'manor_dawn', bgm: 'dawn', sp: '沈观', p: 'guan', face: 'calm',
      t: '窗外传来铲雪车隐约的声音，山路快通了。你手里攥着笔记本、证物袋和几张关键纸页，贺川站在离门最近的位置，所有人都看着你。',
      choices: [
        { t: '把证据链从头到尾重新排一遍', next: 'c4_b4_a', eff: { clues: 1 } },
        { t: '盯着贺川，留意他每个小动作', next: 'c4_b4_b', eff: { alibi: true } }
      ]
    },
    c4_b4_a: {
      ch: 4, scene: 'manor_dawn', bgm: 'dawn', sp: '', p: '',
      t: '你把纸条按时间排在茶几上：晚饭前药瓶被换、书房烟道被堵、深夜门闩被细线拉下、后窗留下脚印。每一环都能找到对应的人或物。',
      choices: [
        { t: '确认每个环节都有物证', next: 'c4_final', eff: { clues: 1 } },
        { t: '再检查一遍药瓶封口', next: 'c4_b4_as', eff: { body: true } }
      ]
    },
    c4_b4_as: {
      ch: 4, scene: 'manor_dawn', bgm: 'mystery', sp: '温岚', p: 'wen', face: 'calm',
      t: '温岚主动递来一份签好字的检查记录：「药瓶里是清水，镇静成分来自喷雾残留。这个结论我负责。」她的签名让证据链补齐了最后一块。',
      next: 'c4_final'
    },
    c4_b4_b: {
      ch: 4, scene: 'manor_dawn', bgm: 'tense', sp: '', p: '',
      t: '贺川表面上在整理袖口，鞋尖却一直朝向门口；他的目光每隔几秒就扫一眼墙上的挂钟，像在等某个时刻。',
      choices: [
        { t: '记下他袖口与鞋底残留的雪', next: 'c4_final', eff: { alibi: true } },
        { t: '故意站到门口，堵住他的视线', next: 'c4_b4_bs', eff: { clues: 1 } }
      ]
    },
    c4_b4_bs: {
      ch: 4, scene: 'manor_dawn', bgm: 'tense', sp: '沈观', p: 'guan', face: 'calm',
      t: '你往门口挪了一步，贺川的肩跟着绷紧。他袖口上还沾着一点没化开的雪粒，屋里烧了一夜的火，那点雪只可能来自不久前的外出。',
      next: 'c4_final'
    },
    c4_final: {
      ch: 4, scene: 'manor_dawn', bgm: 'dawn', sp: '沈观', p: 'guan', face: 'calm',
      t: '天色泛白，铲雪车的声音越来越近。客厅里五个人屏住呼吸，贺川站在门边，裴青抱着遗嘱，秦伯握着钥匙，温岚拿着检查记录。现在，轮到你开口了。',
      choices: [
        { t: '当众指认贺川，亮出全部证据', next: 'c4_route_he' },
        { t: '先不动声色，用话诈贺川露出马脚', next: 'c4_route_trap' },
        { t: '指认长女裴青，遗嘱受益人最可疑', next: 'c4_route_qing' },
        { t: '把证据封存，等雪停交给山下警方', next: 'c4_route_wait' },
        { t: '撕毁证据，独自冒雪下山报案', next: 'end_snow_blind' }
      ]
    },
    c4_route_he: {
      ch: 4, scene: 'manor_dawn', bgm: 'dawn', sp: '', p: '',
      t: '【当众指认】你站起身，把证物一件件摆在茶几上。',
      branch: [
        { if: { body: true, ledger: true, letter: true, alibi: true, clues: { gte: 4 } }, next: 'end_true_verdict' },
        { if: { body: true, ledger: true }, next: 'end_evidence_win' },
        { if: { body: true, clues: { gte: 3 } }, next: 'end_partial_truth' }
      ],
      else: 'end_wrong_accuse'
    },
    c4_route_trap: {
      ch: 4, scene: 'manor_dawn', bgm: 'mystery', sp: '', p: '',
      t: '【诈供】你故意把笔记本合上，语气平淡地抛出一句试探。',
      branch: [
        { if: { alibi: true, body: true }, next: 'end_snow_trap' }
      ],
      else: 'end_wrong_accuse'
    },
    c4_route_qing: {
      ch: 4, scene: 'manor_dawn', bgm: 'sad', sp: '', p: '',
      t: '【指认裴青】你把目光转向长女裴青。',
      branch: [
        { if: { letter: true, ledger: true }, next: 'end_family_coverup' }
      ],
      else: 'end_wrong_accuse'
    },
    c4_route_wait: {
      ch: 4, scene: 'manor_dawn', bgm: 'dawn', sp: '', p: '',
      t: '【封存证据】你把证物袋封好，决定等山路打通。',
      branch: [
        { if: { body: true, ledger: true, letter: true, alibi: true }, next: 'end_silent_witness' }
      ],
      else: 'end_partial_truth'
    },

    // ───────────────────────── 结局节点 ─────────────────────────
    end_true_verdict: {
      ch: 4, scene: 'manor_dawn', bgm: 'dawn', sp: '', p: 'guan', face: 'smile', ending: 'true_verdict',
      t: '你把药瓶、账本、录音与后窗脚印依次摆开，连门闩上的线痕都解释得清清楚楚。贺川的辩解在每一项物证前逐一崩塌，最终垂下肩，承认自己换了喷雾、堵了烟道，只想让裴鹤年在公开旧账前「安静地睡过去」。雪停时，山下警探推开大门，接过的是一份写得完整而克制的笔录。太阳照在听雪山庄的屋顶上，雪水顺着瓦檐一滴一滴落下来。'
    },
    end_evidence_win: {
      ch: 4, scene: 'manor_dawn', bgm: 'dawn', sp: '', p: 'wen', face: 'calm', ending: 'evidence_win',
      t: '药瓶里的清水和账本上贺川的签名已经足够致命。你还没找回完整的遗嘱录音，但秦伯和温岚都愿意作证，众人合力把贺川控制在书房里。雪停之后，警探带走了他，也带走了那本烧焦一角的旧账。山庄的雪地上留着一串深深的脚印，一直延伸到警车停下的地方。'
    },
    end_silent_witness: {
      ch: 4, scene: 'manor_dawn', bgm: 'calm', sp: '', p: 'qin', face: 'calm', ending: 'silent_witness',
      t: '你没有在客厅里指认任何人，只是把四份证据分别封存、编号、写清来源，又请秦伯和温岚在封口处签名。贺川在壁炉边坐了一整夜，等山路通了，警探进门时他才慢慢放下茶杯。手铐扣上的一刻，他抬头看了你一眼：「你倒沉得住气。」你说：「有些话该留给法律来说。」'
    },
    end_partial_truth: {
      ch: 4, scene: 'manor_dawn', bgm: 'sad', sp: '', p: 'guan', face: 'sad', ending: 'partial_truth',
      t: '你证明了喷雾被人调换，也指出烟道与门闩的疑点，却始终缺少能把人钉死的最后一块拼图。雪停后，案件被移交山下警方，贺川在问询中保持沉默，山庄其他人也各执一词。真相只被掀开了一角，像窗外那层刚化到一半的积雪。'
    },
    end_family_coverup: {
      ch: 4, scene: 'manor_dawn', bgm: 'sad', sp: '', p: 'qing', face: 'sad', ending: 'family_coverup',
      t: '你指认了裴青。她承认藏起遗嘱，却坚决否认杀人；遗嘱与账本摆在一起，山庄里没人再敢看贺川的眼睛。最终秦伯提出「家丑不外传」，等雪停后由山庄内部处理。贺川在清晨第一个离开，行李箱轮子碾过门厅的雪泥，没有人拦他。听雪山庄的大门在身后缓缓合上，遮住了所有没问出口的话。'
    },
    end_snow_trap: {
      ch: 4, scene: 'manor_fire', bgm: 'tense', sp: '', p: 'he', face: 'shock', ending: 'snow_trap',
      t: '你故意合上笔记本，说脚印和药瓶已经对上了某个人。贺川果然脸色一变，脱口而出：「那晚我只是去后窗看了一眼，烟道不是我堵的！」话音落下，客厅里一片寂静。他很快意识到自己说漏了嘴，抓起半截账本就往壁炉里扔。口供有了，物证却烧掉了一半，雪停后的案子仍留下一道难看的缺口。'
    },
    end_wrong_accuse: {
      ch: 4, scene: 'manor_dawn', bgm: 'sad', sp: '', p: '', ending: 'wrong_accuse',
      t: '证据不足的指认在大厅里引发了一阵难堪的争吵。你指认的人涨红了脸，其他人则低头避开目光。贺川站在人群边缘，不动声色地整理好大衣，等雪停后第一个下了山。后来警探来问话时，山庄里已经没有人能说清那晚书房的灯是什么时候灭的。'
    },
    end_snow_blind: {
      ch: 4, scene: 'snow_yard', bgm: 'danger', sp: '', p: 'guan', face: 'shock', ending: 'snow_blind',
      t: '你撕下笔记本上几页关键记录，推开山庄大门，想赶在雪停前下山报案。暴风雪在十步之外吞没了台阶，也吞没了你的方向。你听见身后有人在喊，却分不清声音来自山庄还是风雪。天亮后，搜救的人在雪地里找到一副冻住的眼镜，镜片上还沾着一点未化的雪。'
    }
  }
};
