// 《山村志怪录》剧情节点数据 —— 数据与叙事引擎完全分离。
export const STORY = {
  id: 'mountain-whispers',
  title: '山村志怪录',
  enTitle: 'MOUNTAIN WHISPERS',
  subtitle: '回龙村 · 三则民俗志怪短篇集',
  intro: '民俗学者顾行带着录音笔和半本旧县志住进回龙村，原想采集几则山野怪谈，却碰上了一场给活人办的丧礼、一盏会在半夜敲门的灯，以及后山那尊总在雨夜换位置的山魈像。纸棺、借灯、山魈——村里人说这是三件小事，可每一件都写着外来人的名字。',
  prefix: 'mtw.',
  version: '1.0.0',
  spec: { minChapters: 3, minBranchNodes: 40, minEndings: 6, minHiddenVarsAffectingBranches: 3, assertions: 49 },
  dayLabel: null,
  chapters: [
    { n: 1, kicker: '第一章', title: '纸棺', sub: '纸人借寿 · 棺盖上的名字' },
    { n: 2, kicker: '第二章', title: '借灯', sub: '山路借火 · 灯里藏着谁' },
    { n: 3, kicker: '第三章', title: '山魈', sub: '后山旧约 · 三则志怪' }
  ],
  vars: {
    karma: { init: 0, min: -2, max: 3, hidden: false, label: '村民信任' },
    paper: { init: false, hidden: true, label: '纸棺真相' },
    lamp: { init: false, hidden: true, label: '灯中名字' },
    name: { init: false, hidden: true, label: '看见自己的名字' },
    oath: { init: false, hidden: true, label: '守山之约' }
  },
  characters: {
    gu: { name: '顾行', role: '进山采风的民俗学者', hair: '#2d2a26', hair2: '#4a433b', skin: '#efd0bb', skinShade: '#cfa48d', cloth: '#3f4a3c', cloth2: '#232b22', accent: '#c9a25e', eye: '#40382e', style: 'short', accessory: 'glasses', defaultFace: 'calm', seed: 0.25 },
    ahe: { name: '阿禾', role: '纸扎铺的年轻学徒', hair: '#2b2530', hair2: '#473c4a', skin: '#f4d5c1', skinShade: '#d6aa92', cloth: '#5a3940', cloth2: '#2e1f24', accent: '#e08a5a', eye: '#4a372f', style: 'long', accessory: 'clip', defaultFace: 'calm', seed: 0.5 },
    qi: { name: '七叔', role: '回龙村老猎人与守林人', hair: '#8b8a85', hair2: '#aaa79f', skin: '#dfc0a6', skinShade: '#b9967e', cloth: '#4a3f33', cloth2: '#2a231c', accent: '#b48a4e', eye: '#3c352b', style: 'short', accessory: 'scarf', defaultFace: 'stern', seed: 0.7 },
    shan: { name: '山魈', role: '后山庙里的影子', hair: '#25302a', hair2: '#3d4d42', skin: '#c7d3c4', skinShade: '#9eada0', cloth: '#2f3a33', cloth2: '#1c241f', accent: '#d9a05b', eye: '#2a332c', style: 'messy', accessory: 'cat_ear', defaultFace: 'stern', seed: 0.9 }
  },
  theme: {
    titleScene: 'village_dusk',
    titlePortrait: '',
    titleBgm: 'mystery',
    ui: { accent: '#e0a45e', accent2: '#9bd0a8', ink: '#080b0a' },
    palette: { top: '#0d1714', bottom: '#22332c' }
  },
  scenes: {
    mountain_path: { type: 'forest', name: '进山小路', bgm: 'mystery', palette: { top: '#0c1815', bottom: '#1d302a', far: '#1b2c28', mid: '#13231f', treeFar: '#17302b', tree: '#0c201b', window: '#ffbf6b' } },
    village_dusk: { type: 'village', name: '回龙村口', bgm: 'mystery', palette: { top: '#111c25', bottom: '#2c3b42', lantern: '#ff9a55' } },
    paper_shop: { type: 'room', name: '纸扎铺', bgm: 'calm', palette: { wall: '#2a2420', top: '#181310', bottom: '#0d0a08', lamp: '#ffbf7a' } },
    ancestral_hall: { type: 'room', name: '村长家堂屋', bgm: 'tense', palette: { wall: '#28211e', top: '#171210', bottom: '#0c0908', lamp: '#e0a05e' } },
    night_road: { type: 'forest', name: '夜山路', bgm: 'tense', palette: { top: '#07100f', bottom: '#13211e', far: '#122420', mid: '#0c1a17', treeFar: '#102622', tree: '#071612', window: '#ffb86b' } },
    shrine: { type: 'village', name: '后山山神庙', bgm: 'danger', palette: { top: '#0b1514', bottom: '#1e2c2a', lantern: '#ffcf87' } },
    rain_mountain: { type: 'forest', name: '暴雨后山', bgm: 'danger', palette: { top: '#0a1214', bottom: '#1a2729', far: '#172427', mid: '#101b1e', treeFar: '#14262a', tree: '#0a1a1d', window: '#ffb066' } },
    dawn_village: { type: 'village', name: '回龙村黎明', bgm: 'dawn', palette: { top: '#2d3b46', bottom: '#b8997a', lantern: '#ffd49a' } },
    mountain_snow: { type: 'forest', name: '落雪后山', variant: 'snow', bgm: 'sad', palette: { top: '#26323f', bottom: '#6d7b88', window: '#ffcf87' } }
  },
  endings: [
    { id: 'three_tales', title: '三则志怪', rank: 'true', subtitle: '真结局 · 把故事和名字一起带出山',
      desc: '你记全了纸棺、借灯与山魈的因果，也让村里人重新记起自己可以决定不再用名字抵债。三则志怪最终发表时，署名一栏写着回龙村所有被借走名字的人。',
      hint: '同时看破纸棺、灯中名字与自己名字的真相，取得村民信任，再把三则志怪寄出去。' },
    { id: 'borrowed_light', title: '借灯人', rank: 'good', subtitle: '好结局 · 你提着灯走出山口',
      desc: '你带着写满名字的灯离开回龙村。灯在你手里不再向人借火，而是把那些名字一盏一盏送回了山外的家。',
      hint: '知晓灯中名字并看见自己的名字，选择提起灯连夜出山。' },
    { id: 'paper_effigy', title: '纸人归乡', rank: 'good', subtitle: '好结局 · 一把火烧断旧祭',
      desc: '纸棺在村口烧成一只振翅的纸鹤，旧祭的规矩随烟散去。回龙村第一次在雨季里靠自己守住了堤坝，也第一次留住了外乡人的名字。',
      hint: '看破纸棺真相并获得村民信任后，烧掉写着自己名字的纸棺。' },
    { id: 'mountain_keeper', title: '守山人', rank: 'normal', subtitle: '普通结局 · 香火换了新人',
      desc: '你留在回龙村，接过七叔的猎枪与山魈像前的香火。山洪没有再来，只是每逢雨后，山路尽头总多一盏替外乡人亮的灯。',
      hint: '获得村民信任后，选择留在村里接过守山香火。' },
    { id: 'quiet_record', title: '无字县志', rank: 'normal', subtitle: '普通结局 · 故事被收进祠堂',
      desc: '你写完了志怪，稿纸却被村里人恭恭敬敬收进祠堂。那些名字没有被带出山，你的记录成了新一段无人能读的旧县志。',
      hint: '看破纸棺与灯的秘密，却没能同时知晓自己的名字或取得足够信任。' },
    { id: 'forgotten_name', title: '被忘掉的人', rank: 'bad', subtitle: '坏结局 · 村里少了一个外乡人',
      desc: '你离开回龙村时，没有人来送。走到山口才发现录音笔里只剩沙沙的雨声，笔记本上自己的名字也淡成了一道水痕。',
      hint: '没有真正看破三则志怪，或信任不足离开/留下。' },
    { id: 'dead_lantern', title: '灭灯', rank: 'bad', subtitle: '坏结局 · 灯灭之后山洪来了',
      desc: '最后一盏灯在雨里熄灭，后山的山魈像倒了。洪水顺着旧河道涌进村子，纸棺、灯棚与那些没被记住的名字一起沉进泥里。',
      hint: '未理解纸棺真相就烧棺，或亲手吹灭灯笼。' }
  ],
  dailyMods: [
    { id: 'warm-village', label: '香火兴旺：村民信任 +1', desc: '村里人更愿意和你说话', effects: { karma: 1 } },
    { id: 'coffin-mark', label: '棺底刻字：开局知晓纸棺真相', desc: '开局即了解纸棺秘密', effects: { paper: true } },
    { id: 'lamp-lit', label: '长明灯：开局知晓灯中名字', desc: '开局即看见灯里的名字', effects: { lamp: true } },
    { id: 'own-name', label: '名字在灯：开局看见自己的名字', desc: '开局即发现自己的名字', effects: { name: true } },
    { id: 'old-oath', label: '旧约在身：开局应下守山之约', desc: '开局即背负守山之约', effects: { oath: true } },
    { id: 'distant-village', label: '山雾阻路：村民信任 -1', desc: '村里人对你多了一分戒备', effects: { karma: -1 } },
    { id: 'plain-mist', label: '寻常山雾：无额外修正', desc: '回龙村一切如常', effects: {} }
  ],
  authorNotes: {
    title: '山村志怪录 · 作者手记',
    intro: '纸棺、借灯、山魈——三则山村志怪，其实讲的是同一件事：谁在替谁记住名字。',
    sections: [
      { title: '创作缘起', body: '想写一套没有怪物跳脸的志怪短篇。恐怖来自规矩本身：纸棺替活人挡灾，灯替村子引路，山魈替人记账，而每一笔账都要用一个名字来抵。' },
      { title: '三章结构', body: '第一章用纸棺建立「借寿」规则并埋下主角自己的名字；第二章让灯把名字串起来，揭示阿禾父母也在灯里；第三章把山魈从传说还原成守山人，把选择交还给主角。' },
      { title: '分支设计思路', body: '村民信任是可见变量，纸棺真相、灯中名字、自己的名字与守山之约四个隐藏变量分别对应三件怪事和一份承诺。第二章末用守山之约做条件跳转；终局根据「知道多少」与「被信任多少」分流七种结局。' },
      { title: '实现备注', body: '文本与节点数据独立在 data.js；分支图谱里已解锁节点可点击回跳；每日挑战用 UTC 日期种子决定开局修正，不使用 Math.random。' }
    ]
  },
  start: 'c1_intro',
  nodes: {
    // ───────────────────────── 第一章 · 纸棺 ─────────────────────────
    c1_intro: {
      ch: 1, scene: 'mountain_path', bgm: 'mystery', sp: '', p: '',
      t: '班车在回龙村外的岔路口停下。山里刚下过雨，石阶两旁插着白纸幡，风一吹，纸人脸上的墨线就跟着晃，像在朝你点头。',
      next: 'c1_b1'
    },
    c1_b1: {
      ch: 1, scene: 'village_dusk', bgm: 'mystery', sp: '顾行', p: 'gu', face: 'calm',
      t: '村口挂着白灯笼，几个纸扎人披着蓑衣站在路边。你手里有半本旧县志和一张介绍信，左边是村长家，右边是亮着灯的纸扎铺。',
      choices: [
        { t: '先去村长家问问丧事', next: 'c1_b1_a', eff: { karma: 1 } },
        { t: '先去纸扎铺看看纸人', next: 'c1_b1_b', eff: { paper: true } }
      ]
    },
    c1_b1_a: {
      ch: 1, scene: 'village_dusk', bgm: 'mystery', sp: '顾行', p: 'gu', face: 'calm',
      t: '村长家院门半开，堂屋里摆着素白花圈，却听不见哭声。你敲了敲门，一个穿灰布衫的老人出来把你让进院子。',
      choices: [
        { t: '递上县志介绍信，说明来意', next: 'c1_b2', eff: { karma: 1 } },
        { t: '问院里挂的白灯笼是给谁办的', next: 'c1_b1_as', eff: { karma: 1 } }
      ]
    },
    c1_b1_as: {
      ch: 1, scene: 'village_dusk', bgm: 'sad', sp: '', p: '',
      t: '老人顺着你的目光看了一眼白灯笼：「给活人办的。山里规矩，先把纸棺备好，阎王那边才不会临时来催。」他说得很平常，像在讲收麦子。',
      next: 'c1_b2'
    },
    c1_b1_b: {
      ch: 1, scene: 'paper_shop', bgm: 'mystery', sp: '阿禾', p: 'ahe', face: 'calm',
      t: '纸扎铺里堆满未上色的纸人。一个扎着长辫的姑娘抬头看了你一眼，手里还捏着半截竹篾：「外乡人？别碰门口那口大棺。」',
      choices: [
        { t: '向她打听那口纸棺的用处', next: 'c1_b2', eff: { paper: true } },
        { t: '不碰纸棺，先看墙边的小纸人', next: 'c1_b1_bs', eff: { karma: -1 } }
      ]
    },
    c1_b1_bs: {
      ch: 1, scene: 'paper_shop', bgm: 'mystery', sp: '', p: '',
      t: '墙边一排小纸人每个都写着生辰八字，最末一个还空着。你伸手想看清空白纸人的脸，阿禾啪地放下竹篾：「那个是留给客人的。」',
      next: 'c1_b2'
    },
    c1_b2: {
      ch: 1, scene: 'ancestral_hall', bgm: 'tense', sp: '顾行', p: 'gu', face: 'shock',
      t: '堂屋中央停着一口纸扎的大棺，棺头贴着红纸，写着「借寿」二字。村长站在棺旁招呼你：「既然来了，就帮我们看看这棺扎得合不合规矩。」',
      choices: [
        { t: '趁没人注意，掀开纸棺一角', next: 'c1_b2_a', eff: { paper: true } },
        { t: '站在人群外，先问村长详情', next: 'c1_b2_b', eff: { karma: 1 } }
      ]
    },
    c1_b2_a: {
      ch: 1, scene: 'ancestral_hall', bgm: 'tense', sp: '', p: '',
      t: '棺盖比想象中轻。里面没有尸首，只有一层新糊的白纸，纸上密密麻麻写着人名和日期，最上面一行墨迹还没干。',
      choices: [
        { t: '把棺内看到的东西默记下来', next: 'c1_b3', eff: { paper: true } },
        { t: '伸手去碰最上面那行字', next: 'c1_b2_as', eff: { karma: -1 } }
      ]
    },
    c1_b2_as: {
      ch: 1, scene: 'ancestral_hall', bgm: 'tense', sp: '', p: '',
      t: '指尖刚碰到纸面，村长就在背后咳了一声。纸上的墨迹被你的手蹭开，露出下面压着的一行更旧的日期——七年前，回龙村大雨。',
      next: 'c1_b3'
    },
    c1_b2_b: {
      ch: 1, scene: 'ancestral_hall', bgm: 'calm', sp: '顾行', p: 'gu', face: 'calm',
      t: '村长解释说，村里每七年要做一场「借寿」的旧礼，纸棺替活人挡一次灾，扎得越仔细，来年山上的雨水就越听话。',
      choices: [
        { t: '向村长道谢，记下借寿的规矩', next: 'c1_b3', eff: { karma: 1 } },
        { t: '绕着纸棺走一圈，数上面的纸人', next: 'c1_b2_bs', eff: { paper: true } }
      ]
    },
    c1_b2_bs: {
      ch: 1, scene: 'ancestral_hall', bgm: 'mystery', sp: '', p: '',
      t: '纸棺四角各立着一个小纸人，脸都是空白的，胸前却写着名字。你数到第四个时，发现它胸口的墨迹被重新描过，写的是「顾行」。',
      next: 'c1_b3'
    },
    c1_b3: {
      ch: 1, scene: 'paper_shop', bgm: 'calm', sp: '阿禾', p: 'ahe', face: 'calm',
      t: '午后你回到纸扎铺。阿禾正在糊一个半人高的纸人，桌上摆着浆糊、朱砂和一叠裁好的白纸。她没赶你走，只是把凳子往旁边挪了挪。',
      choices: [
        { t: '坐下来帮阿禾扎完手里的纸人', next: 'c1_b3_a', eff: { karma: 1 } },
        { t: '打量纸人脸上的名字', next: 'c1_b3_b', eff: { name: true } }
      ]
    },
    c1_b3_a: {
      ch: 1, scene: 'paper_shop', bgm: 'calm', sp: '阿禾', p: 'ahe', face: 'smile',
      t: '你笨手笨脚地糊纸，阿禾忍不住笑了一下，教你把竹篾弯成肩膀的形状。「你手还算稳，比去年那个外乡人强。」她说完忽然住了口。',
      choices: [
        { t: '顺势问阿禾那口纸棺要送去哪', next: 'c1_b4', eff: { karma: 1 } },
        { t: '低头继续糊纸，假装没听见', next: 'c1_b3_as', eff: { paper: true } }
      ]
    },
    c1_b3_as: {
      ch: 1, scene: 'paper_shop', bgm: 'mystery', sp: '', p: '',
      t: '你假装专心糊纸，余光却看见阿禾把一张裁好的白纸塞进抽屉。纸上露出一角，画着的正是纸棺里那种人名表格。',
      next: 'c1_b4'
    },
    c1_b3_b: {
      ch: 1, scene: 'paper_shop', bgm: 'mystery', sp: '顾行', p: 'gu', face: 'calm',
      t: '纸人脸上没有画五官，胸口却用朱砂写着名字和生辰。你一张张看过去，大多是村里人的小名，直到最里侧那个纸人，胸口写着你的全名。',
      choices: [
        { t: '把纸人上的名字抄进笔记本', next: 'c1_b4', eff: { paper: true } },
        { t: '合上笔记本，问阿禾这些纸人做什么用', next: 'c1_b3_bs', eff: { karma: 1 } }
      ]
    },
    c1_b3_bs: {
      ch: 1, scene: 'paper_shop', bgm: 'sad', sp: '阿禾', p: 'ahe', face: 'sad',
      t: '「替人挡灾用的。」阿禾低头理着纸边，「纸人记住谁，山魈就去找谁。你最好别把自己的名字留在纸上。」',
      next: 'c1_b4'
    },
    c1_b4: {
      ch: 1, scene: 'paper_shop', bgm: 'tense', sp: '顾行', p: 'gu', face: 'shock',
      t: '入夜后你被安排在纸扎铺后院的小屋。刚点起油灯，门外就传来纸摩擦地面的沙沙声——白天那口纸棺不知被谁推到了门槛外，棺头正对着你的房门。',
      choices: [
        { t: '推开门，掀开纸棺看个明白', next: 'c1_b4_a', eff: { paper: true } },
        { t: '先叫醒七叔，问清这是怎么回事', next: 'c1_b4_b', eff: { karma: 1 } }
      ]
    },
    c1_b4_a: {
      ch: 1, scene: 'night_road', bgm: 'tense', sp: '', p: '',
      t: '纸棺里铺着一层新纸，纸上压着一枚旧铜钱和一张黄符。黄符背面写着两行小字：「纸人引路，灯人来收，山魈记账。」',
      choices: [
        { t: '看清纸棺底部的刻字', next: 'c1_b5', eff: { name: true } },
        { t: '把黄符原样放回，关好棺盖', next: 'c1_b4_as', eff: { karma: -1 } }
      ]
    },
    c1_b4_as: {
      ch: 1, scene: 'night_road', bgm: 'mystery', sp: '', p: '',
      t: '棺盖合上时发出一声轻响，像有人在里面翻了个身。你退回屋里，发现门槛外的泥地上多了一串湿脚印，只有半边，像纸人踩出来的。',
      next: 'c1_b5'
    },
    c1_b4_b: {
      ch: 1, scene: 'night_road', bgm: 'calm', sp: '七叔', p: 'qi', face: 'stern',
      t: '七叔披着外衣出来，看见纸棺只是皱了皱眉：「纸棺自己认门。你家祖上有人在这山里采过风吧？」',
      choices: [
        { t: '请七叔讲讲村里的旧俗', next: 'c1_b5', eff: { paper: true } },
        { t: '请七叔帮我把纸棺推回堂屋', next: 'c1_b4_bs', eff: { karma: 1 } }
      ]
    },
    c1_b4_bs: {
      ch: 1, scene: 'night_road', bgm: 'calm', sp: '', p: '',
      t: '七叔和你一起把纸棺推回堂屋。他的手很稳，推到门口时却忽然停下，低声说：「棺里的名字，你最好别念出声。」',
      next: 'c1_b5'
    },
    c1_b5: {
      ch: 1, scene: 'ancestral_hall', bgm: 'mystery', sp: '七叔', p: 'qi', face: 'stern',
      t: '七叔给你倒了碗姜茶，在灶火边坐下：「回龙村有三祭，纸棺、借灯、山魈。纸棺挡灾，借灯引路，山魈记账。外乡人听完都当故事，你别当故事。」',
      choices: [
        { t: '认真记下「纸、灯、山」三祭', next: 'c1_b5_a', eff: { paper: true } },
        { t: '追问七叔为何纸棺上会有我的名字', next: 'c1_b5_b', eff: { name: true } }
      ]
    },
    c1_b5_a: {
      ch: 1, scene: 'ancestral_hall', bgm: 'mystery', sp: '顾行', p: 'gu', face: 'calm',
      t: '你在本子上画下三祭的关系：纸棺替谁挡灾，灯就把谁的名字带去山里，山魈再按名字收走一样东西。写到最后，你发现箭头指向了「记忆」。',
      choices: [
        { t: '决定明晚亲眼看看「借灯」', next: 'c2_intro', eff: { karma: 1 } },
        { t: '把这一页折起来，藏进内衣口袋', next: 'c1_b5_as', eff: { paper: true } }
      ]
    },
    c1_b5_as: {
      ch: 1, scene: 'ancestral_hall', bgm: 'mystery', sp: '', p: '',
      t: '折纸时你摸到口袋里那半本旧县志，忽然想起县志最后一页也被人撕掉过。撕口很整齐，和纸棺上的裁纸刀口一模一样。',
      next: 'c2_intro'
    },
    c1_b5_b: {
      ch: 1, scene: 'ancestral_hall', bgm: 'sad', sp: '七叔', p: 'qi', face: 'sad',
      t: '七叔盯着灶火看了很久：「因为纸棺认的不是活人，是记得这事的人。你爸当年也来过，他也在棺上留过名字。」',
      choices: [
        { t: '请七叔不要声张，先把这事告诉我', next: 'c2_intro', eff: { karma: 1 } },
        { t: '把父亲的名字记在本子上', next: 'c1_b5_bs', eff: { paper: true } }
      ]
    },
    c1_b5_bs: {
      ch: 1, scene: 'ancestral_hall', bgm: 'sad', sp: '', p: '',
      t: '本子上你写下父亲的名字，墨迹在纸上晕开。窗外山里传来一声悠长的兽鸣，像在应和什么。你攥紧笔，决定留下来把三件事都看清楚。',
      next: 'c2_intro'
    },

    // ───────────────────────── 第二章 · 借灯 ─────────────────────────
    c2_intro: {
      ch: 2, scene: 'village_dusk', bgm: 'mystery', sp: '', p: '',
      t: '第二天傍晚，村子里家家户户门口都挂起一盏纸灯，灯罩上却空着，没有写任何字。阿禾说，今晚会有「借灯的人」来敲门。',
      next: 'c2_b1'
    },
    c2_b1: {
      ch: 2, scene: 'village_dusk', bgm: 'mystery', sp: '阿禾', p: 'ahe', face: 'calm',
      t: '井台边，阿禾一边打水一边望着山道：「借灯的人不进屋，只在门口站一会儿。你把灯递出去，他就把今晚的雨带走；不给，山里的东西就自己来取。」',
      choices: [
        { t: '向阿禾细细打听借灯的规矩', next: 'c2_b1_a', eff: { lamp: true } },
        { t: '回屋翻看旧县志里关于灯的记载', next: 'c2_b1_b', eff: { paper: true } }
      ]
    },
    c2_b1_a: {
      ch: 2, scene: 'village_dusk', bgm: 'mystery', sp: '阿禾', p: 'ahe', face: 'calm',
      t: '「灯不能白借，」阿禾把桶绳绕在手上，「借一次，灯罩上就多一个名字。名字是谁的，灯就记住谁，等山魈来收账。」',
      choices: [
        { t: '帮阿禾把水桶拎回纸扎铺', next: 'c2_b2', eff: { karma: 1 } },
        { t: '追问灯罩上的名字从哪里来', next: 'c2_b1_as', eff: { lamp: true } }
      ]
    },
    c2_b1_as: {
      ch: 2, scene: 'village_dusk', bgm: 'sad', sp: '阿禾', p: 'ahe', face: 'sad',
      t: '阿禾低头看着井水：「从纸棺里来。纸棺写过谁，灯就会亮谁的名字。你昨晚没把自己的名字写上去吧？」井水里你的倒影晃了一下。',
      next: 'c2_b2'
    },
    c2_b1_b: {
      ch: 2, scene: 'paper_shop', bgm: 'mystery', sp: '', p: '',
      t: '旧县志里夹着一页手抄的《借灯记》：「灯以人名为芯，雨夜借火者，非人也。受灯者切记，不可让灯照见自己的脸。」',
      choices: [
        { t: '把关于灯的这一页仔细折好', next: 'c2_b2', eff: { paper: true } },
        { t: '拿着县志去问阿禾', next: 'c2_b1_bs', eff: { karma: 1 } }
      ]
    },
    c2_b1_bs: {
      ch: 2, scene: 'village_dusk', bgm: 'calm', sp: '阿禾', p: 'ahe', face: 'calm',
      t: '阿禾瞟了一眼那页手抄，轻轻叹了口气：「抄书的人只写了一半。灯不是不能照脸，是不能让灯把你认成别人。」',
      next: 'c2_b2'
    },
    c2_b2: {
      ch: 2, scene: 'night_road', bgm: 'tense', sp: '顾行', p: 'gu', face: 'calm',
      t: '夜里雨点开始落在瓦上。三下轻轻的敲门声响起，门外没有人说话，只有一团昏黄的光停在门槛外，像被人提在手里。',
      choices: [
        { t: '点亮门廊的提灯，借出去', next: 'c2_b2_a', eff: { lamp: true } },
        { t: '吹熄油灯，假装已经睡着', next: 'c2_b2_b', eff: { karma: -1 } }
      ]
    },
    c2_b2_a: {
      ch: 2, scene: 'night_road', bgm: 'mystery', sp: '', p: '',
      t: '提灯递出门缝，一只苍白的手接了过去。灯光在雨里晃了一下，你看见灯罩内侧浮出一行慢慢显形的墨字，像有人在里面写字。',
      choices: [
        { t: '披上外套，跟出去看看', next: 'c2_b3', eff: { lamp: true } },
        { t: '先退回屋里，记下敲门节奏', next: 'c2_b2_as', eff: { paper: true } }
      ]
    },
    c2_b2_as: {
      ch: 2, scene: 'night_road', bgm: 'tense', sp: '', p: '',
      t: '敲门声是三下轻、一下重，和昨晚纸棺摩擦门槛的节奏一模一样。你记在本子上，笔画还没干，门外的脚步声已经走远了。',
      next: 'c2_b3'
    },
    c2_b2_b: {
      ch: 2, scene: 'night_road', bgm: 'tense', sp: '', p: '',
      t: '屋里陷入黑暗。你贴着门缝往外看，借灯的人仍站在雨里，手里的灯没有火，却照得见门槛上你的鞋尖。',
      choices: [
        { t: '从门缝里继续偷看', next: 'c2_b3', eff: { lamp: true } },
        { t: '把被子蒙过头，不再看', next: 'c2_b2_bs', eff: { karma: -1 } }
      ]
    },
    c2_b2_bs: {
      ch: 2, scene: 'night_road', bgm: 'sad', sp: '', p: '',
      t: '雨下了一夜。第二天早上，阿禾在门口捡到一小片焦黑的灯纸，上面只剩一个被烧掉一半的字，像「行」字的半边。',
      next: 'c2_b3'
    },
    c2_b3: {
      ch: 2, scene: 'night_road', bgm: 'mystery', sp: '顾行', p: 'gu', face: 'calm',
      t: '借灯的人影沿着湿滑的山道往高处走，那盏灯在前面一晃一晃。阿禾从邻居家门槛后探出头，朝你比了个手势，又指了指山路。',
      choices: [
        { t: '远远跟着提灯的人上山', next: 'c2_b3_a', eff: { lamp: true } },
        { t: '留在门后等天亮再说', next: 'c2_b3_b', eff: { karma: 1 } }
      ]
    },
    c2_b3_a: {
      ch: 2, scene: 'night_road', bgm: 'tense', sp: '阿禾', p: 'ahe', face: 'sad',
      t: '阿禾追出来塞给你一只小纸灯：「你要跟就跟远一点。山腰那盏灯要是问你借火，别答应替它守夜。」她顿了顿，「除非你想替回龙村扛这一夜。」',
      choices: [
        { t: '答应替阿禾守一夜灯', next: 'c2_oath_route', eff: { oath: true, karma: 1 } },
        { t: '接过纸灯，不作承诺', next: 'c2_b3_as', eff: { lamp: true } }
      ]
    },
    c2_b3_as: {
      ch: 2, scene: 'night_road', bgm: 'mystery', sp: '', p: '',
      t: '纸灯在你手里没有重量，灯芯却自己亮了一点。山道尽头传来脚步声，不紧不慢，像有人一边走一边数着台阶。',
      next: 'c2_oath_route'
    },
    c2_b3_b: {
      ch: 2, scene: 'night_road', bgm: 'calm', sp: '', p: '',
      t: '你退回屋里，把门栓插好。阿禾在隔壁轻轻敲了三下墙，像是在说「没事」。雨声渐渐小了，山里却亮起一整排灯。',
      choices: [
        { t: '重新检查门窗，守着炭火', next: 'c2_oath_route', eff: { karma: 1 } },
        { t: '隔着墙和阿禾低声说话', next: 'c2_b3_bs', eff: { karma: -1 } }
      ]
    },
    c2_b3_bs: {
      ch: 2, scene: 'night_road', bgm: 'sad', sp: '阿禾', p: 'ahe', face: 'sad',
      t: '阿禾隔着墙说，她小时候也见过那排灯。那年她奶奶把名字留在灯上，第二天醒来就不记得自己有个孙女。',
      next: 'c2_oath_route'
    },
    c2_oath_route: {
      ch: 2, scene: 'night_road', bgm: 'mystery', sp: '', p: '',
      t: '【守山之约】山路上的灯停了一下，像在等你回答。',
      branch: [
        { if: { oath: true }, next: 'c2_oath_yes' }
      ],
      else: 'c2_oath_no'
    },
    c2_oath_yes: {
      ch: 2, scene: 'night_road', bgm: 'calm', sp: '', p: '',
      t: '你低声应了一句「我守这一夜」。山道上的灯平稳地亮起来，雨声也柔和了，像有人替你撑开了一把看不见的伞。',
      next: 'c2_b4'
    },
    c2_oath_no: {
      ch: 2, scene: 'night_road', bgm: 'tense', sp: '', p: '',
      t: '你没有应声。山风忽然转急，灯影被吹得东倒西歪，纸灯的一角被雨打湿，塌下去一小块。',
      next: 'c2_b4'
    },
    c2_b4: {
      ch: 2, scene: 'night_road', bgm: 'mystery', sp: '顾行', p: 'gu', face: 'shock',
      t: '山腰的旧亭子里，提灯的人影停下来。灯罩被雨浸得半透明，里面不是火，而是一根根极细的白骨似的灯芯，每根上面都刻着一个名字。',
      choices: [
        { t: '凑近看清灯骨上的名字', next: 'c2_b4_a', eff: { lamp: true } },
        { t: '站在雾里问她究竟是谁', next: 'c2_b4_b', eff: { karma: 1 } }
      ]
    },
    c2_b4_a: {
      ch: 2, scene: 'night_road', bgm: 'sad', sp: '', p: '',
      t: '灯骨上的名字密密麻麻，从几十年前一直排到昨夜。你依次看过去，在靠近灯芯底部的位置，看见一行刚刻上去的字。',
      choices: [
        { t: '把灯上的名字一一记下', next: 'c2_b5', eff: { name: true } },
        { t: '伸手护住灯罩，不让雨打进来', next: 'c2_b4_as', eff: { lamp: true } }
      ]
    },
    c2_b4_as: {
      ch: 2, scene: 'night_road', bgm: 'sad', sp: '', p: '',
      t: '灯罩在你手心渐渐暖起来。那些名字的光暗了暗，又亮起，像一群被雨困住的人终于找到屋檐。',
      next: 'c2_b5'
    },
    c2_b4_b: {
      ch: 2, scene: 'night_road', bgm: 'mystery', sp: '阿禾', p: 'ahe', face: 'sad',
      t: '「我是上一任借灯人。」雾里传来的声音竟和阿禾一模一样，「灯要有人提，名字才不会散。可提灯的人，最后也会被灯记住。」',
      choices: [
        { t: '听她把借灯的规矩讲完', next: 'c2_b5', eff: { lamp: true } },
        { t: '问她阿禾会不会也变成灯里的人', next: 'c2_b4_bs', eff: { karma: 1 } }
      ]
    },
    c2_b4_bs: {
      ch: 2, scene: 'night_road', bgm: 'sad', sp: '', p: '',
      t: '雾里的人影沉默了一会儿：「所以她才会求你别多管。可你要是真不管，下一个上灯的人就是她。」',
      next: 'c2_b5'
    },
    c2_b5: {
      ch: 2, scene: 'paper_shop', bgm: 'sad', sp: '阿禾', p: 'ahe', face: 'sad',
      t: '天亮前你回到纸扎铺。阿禾坐在一堆未糊完的灯纸上，眼睛通红，像是等了整夜：「你都看见了吧。回龙村用灯记名字，替村子挡山洪。我爹娘的名字也在上面。」',
      choices: [
        { t: '答应替村里保守这个秘密', next: 'c2_b5_a', eff: { oath: true, karma: 1 } },
        { t: '追问父母当年是否也上过灯', next: 'c2_b5_b', eff: { paper: true } }
      ]
    },
    c2_b5_a: {
      ch: 2, scene: 'paper_shop', bgm: 'calm', sp: '阿禾', p: 'ahe', face: 'calm',
      t: '阿禾怔了一下，低头把灯纸抚平：「你和我爹一样，答应得太快。」她没再说什么，只把一只还没写名字的空灯推到你面前。',
      choices: [
        { t: '帮阿禾把灯挂回门口', next: 'c2_b6', eff: { karma: 1 } },
        { t: '看着空灯，答应替她守约', next: 'c2_b5_as', eff: { oath: true } }
      ]
    },
    c2_b5_as: {
      ch: 2, scene: 'paper_shop', bgm: 'calm', sp: '', p: '',
      t: '你把空灯递回阿禾手里。她抬头看了你一眼，眼里的红意慢慢退下去，轻声说：「那你可得记住，答应山里的事不能反悔。」',
      next: 'c2_b6'
    },
    c2_b5_b: {
      ch: 2, scene: 'paper_shop', bgm: 'mystery', sp: '阿禾', p: 'ahe', face: 'sad',
      t: '阿禾从抽屉最底层抽出一本旧账册，翻到七年前那一页。你父亲的名字写在灯芯栏里，旁边还有一行备注：「自愿，留三月记性。」',
      choices: [
        { t: '把父亲的记录抄进本子', next: 'c2_b6', eff: { paper: true } },
        { t: '问阿禾我父亲后来有没有回来过', next: 'c2_b5_bs', eff: { name: true } }
      ]
    },
    c2_b5_bs: {
      ch: 2, scene: 'paper_shop', bgm: 'sad', sp: '', p: '',
      t: '阿禾摇摇头：「他走的时候说，等他儿子长大了，会替他把剩下的名字带出去。」她看着你，「你爸爸是不是也总说山里的故事不能断？」',
      next: 'c2_b6'
    },
    c2_b6: {
      ch: 2, scene: 'night_road', bgm: 'tense', sp: '顾行', p: 'gu', face: 'shock',
      t: '夜里风把门廊的灯吹得直晃。你抬头，发现灯罩上不知何时多了一行湿润的新字——那是你自己的名字。',
      choices: [
        { t: '看清灯纸上所有名字', next: 'c2_b6_a', eff: { name: true } },
        { t: '一把撕下写着自己名字的灯纸', next: 'c2_b6_b', eff: { karma: -1 } }
      ]
    },
    c2_b6_a: {
      ch: 2, scene: 'night_road', bgm: 'sad', sp: '', p: '',
      t: '灯纸上除了你的名字，还有父亲、阿禾、七叔，以及许多从没听过的外乡人。名字之间用朱砂线连着，最底端汇成两个字：「回龙」。',
      choices: [
        { t: '把灯纸原样贴回去', next: 'c3_intro', eff: { karma: 1 } },
        { t: '借着灯光把整张灯纸拓下来', next: 'c2_b6_as', eff: { lamp: true } }
      ]
    },
    c2_b6_as: {
      ch: 2, scene: 'night_road', bgm: 'mystery', sp: '', p: '',
      t: '你用铅笔轻轻拓下灯纸，纸背浮出一张更老的山路图，终点标着后山的山神庙。图角有一行小字：「灯照人，山记名。」',
      next: 'c3_intro'
    },
    c2_b6_b: {
      ch: 2, scene: 'night_road', bgm: 'tense', sp: '', p: '',
      t: '灯纸被你撕下的一瞬，里面的火苗猛地矮了半截。远处山里传来一阵闷响，像有什么东西在泥里翻了个身。',
      choices: [
        { t: '把撕下的灯纸藏进衣袖', next: 'c3_intro', eff: { name: true } },
        { t: '把灯纸揉碎扔进雨里', next: 'c2_b6_bs', eff: { karma: -1 } }
      ]
    },
    c2_b6_bs: {
      ch: 2, scene: 'night_road', bgm: 'sad', sp: '', p: '',
      t: '碎纸被雨水冲进门沟，墨字却像不肯散，一缕一缕贴着水面往山上流。你忽然觉得，自己可能刚刚做错了一件事。',
      next: 'c3_intro'
    },

    // ───────────────────────── 第三章 · 山魈 ─────────────────────────
    c3_intro: {
      ch: 3, scene: 'mountain_path', bgm: 'mystery', sp: '', p: '',
      t: '第三天清早，七叔说要上后山给山神庙添香。山路两旁的树上系满了红布条，每一条都写着名字，被雨打得沉甸甸的。',
      next: 'c3_b1'
    },
    c3_b1: {
      ch: 3, scene: 'shrine', bgm: 'danger', sp: '顾行', p: 'gu', face: 'calm',
      t: '山神庙不大，神龛里蹲着一尊青面獠牙的山魈像，脚下踩着两只纸扎的小兽。供桌上没有香，只有一盏熄了的油灯和一本翻卷边的册子。',
      choices: [
        { t: '进庙查看山魈塑像', next: 'c3_b1_a', eff: { paper: true } },
        { t: '拉七叔到庙外问山洪旧事', next: 'c3_b1_b', eff: { karma: 1 } }
      ]
    },
    c3_b1_a: {
      ch: 3, scene: 'shrine', bgm: 'mystery', sp: '', p: '',
      t: '你绕着塑像走了一圈，发现它后脑勺的位置刻着一行极小的字：「守山人非神，乃记名者。」底座还压着半截断掉的灯芯。',
      choices: [
        { t: '把塑像底座的字拓下来', next: 'c3_b2', eff: { paper: true } },
        { t: '把断灯芯翻过来看看', next: 'c3_b1_as', eff: { name: true } }
      ]
    },
    c3_b1_as: {
      ch: 3, scene: 'shrine', bgm: 'sad', sp: '', p: '',
      t: '断灯芯的另一面刻着两个名字，一个是你父亲，一个是你。刻痕很新，像有人提前替你把位置留好了。',
      next: 'c3_b2'
    },
    c3_b1_b: {
      ch: 3, scene: 'mountain_path', bgm: 'sad', sp: '七叔', p: 'qi', face: 'sad',
      t: '七叔蹲在庙门口点了支旱烟：「七年前山洪下来，半个村子差点没了。后来庙里得了个法子：把名字记在灯上，山魈就替村子把水引开。代价是，被记的人慢慢忘了自己是谁。」',
      choices: [
        { t: '请七叔把七年前的事讲细些', next: 'c3_b2', eff: { paper: true } },
        { t: '问七叔自己为什么没把名字记上灯', next: 'c3_b1_bs', eff: { karma: 1 } }
      ]
    },
    c3_b1_bs: {
      ch: 3, scene: 'mountain_path', bgm: 'sad', sp: '七叔', p: 'qi', face: 'sad',
      t: '七叔敲了敲烟灰：「记了。只是我记的是别人的名字。守山人不能忘，忘了就没人知道这笔账该还给谁。」',
      next: 'c3_b2'
    },
    c3_b2: {
      ch: 3, scene: 'shrine', bgm: 'mystery', sp: '顾行', p: 'gu', face: 'calm',
      t: '庙后立着一块无字的青石碑，碑面被雨水冲刷得很干净，只有在阳光下侧着看，才能辨认出一排排浅浅的刻痕。',
      choices: [
        { t: '检查庙后石碑上的名字', next: 'c3_b2_a', eff: { name: true } },
        { t: '追问七叔现在谁是守山人', next: 'c3_b2_b', eff: { karma: 1 } }
      ]
    },
    c3_b2_a: {
      ch: 3, scene: 'shrine', bgm: 'sad', sp: '', p: '',
      t: '石壁上刻着几十年来的名字，外乡人的名字后面都画着小小的灯。你找到父亲的名字，旁边空着一格，像是给谁留的位置。',
      choices: [
        { t: '把石碑上的名单抄下来', next: 'c3_b3', eff: { paper: true } },
        { t: '用手指描了描那格空白', next: 'c3_b2_as', eff: { name: true } }
      ]
    },
    c3_b2_as: {
      ch: 3, scene: 'shrine', bgm: 'sad', sp: '', p: '',
      t: '指尖划过空白处，石面竟浮出淡淡的一行字，先是一个「顾」，后面那个字还没显全就散了。山风从碑后穿过，带着纸灰的味道。',
      next: 'c3_b3'
    },
    c3_b2_b: {
      ch: 3, scene: 'shrine', bgm: 'mystery', sp: '七叔', p: 'qi', face: 'stern',
      t: '七叔指了指自己的鼻子：「我算半个。另外半个，是庙里那盏灯。灯不能灭，山魈就还得认这笔账。」',
      choices: [
        { t: '帮七叔把供桌擦干净', next: 'c3_b3', eff: { karma: 1 } },
        { t: '问七叔这账到底什么时候能还完', next: 'c3_b2_bs', eff: { paper: true } }
      ]
    },
    c3_b2_bs: {
      ch: 3, scene: 'shrine', bgm: 'sad', sp: '七叔', p: 'qi', face: 'sad',
      t: '「还到有人肯替村里把规矩改掉为止。」七叔望了一眼山下的屋顶，「可外乡人来了又走，谁肯为几个故事留下？」',
      next: 'c3_b3'
    },
    c3_b3: {
      ch: 3, scene: 'rain_mountain', bgm: 'danger', sp: '', p: '',
      t: '午后山雨骤至，村里的纸幡被风扯得哗哗响。山下传来铜锣声——纸棺和灯棚同时被风吹倒，雨水正往低处的屋基里灌。',
      choices: [
        { t: '先下山帮村里加固灯棚纸棺', next: 'c3_b3_a', eff: { karma: 1 } },
        { t: '独自上山去追那盏灯', next: 'c3_b3_b', eff: { paper: true } }
      ]
    },
    c3_b3_a: {
      ch: 3, scene: 'rain_mountain', bgm: 'tense', sp: '阿禾', p: 'ahe', face: 'shock',
      t: '你和村民一起把灯棚的绳子重新系紧。阿禾抱着一摞灯纸跑过来，脚下一滑，灯纸被风吹得满天都是。',
      choices: [
        { t: '把阿禾拉进屋里避雨', next: 'c3_b4', eff: { karma: 1 } },
        { t: '先扑过去抢回那几张灯纸', next: 'c3_b3_as', eff: { paper: true } }
      ]
    },
    c3_b3_as: {
      ch: 3, scene: 'rain_mountain', bgm: 'sad', sp: '', p: '',
      t: '你抓到一张湿透的灯纸，上面的名字已经被雨泡开，只剩下一个模糊的偏旁。阿禾在你身后轻声说：「纸坏了，名字就散了。」',
      next: 'c3_b4'
    },
    c3_b3_b: {
      ch: 3, scene: 'rain_mountain', bgm: 'danger', sp: '顾行', p: 'gu', face: 'calm',
      t: '你逆着雨往山上走，那盏灯却在山道拐角处稳稳地等着。灯光照在雨帘上，像一条被人故意留下的路。',
      choices: [
        { t: '沿着山路继续追那盏灯', next: 'c3_b4', eff: { lamp: true } },
        { t: '停下来观察灯下的人影', next: 'c3_b3_bs', eff: { name: true } }
      ]
    },
    c3_b3_bs: {
      ch: 3, scene: 'rain_mountain', bgm: 'mystery', sp: '', p: '',
      t: '灯下的人影披着蓑衣，身形比七叔更瘦。它没有脸，却在你靠近时抬起手，指了指你胸口口袋里的笔记本。',
      next: 'c3_b4'
    },
    c3_b4: {
      ch: 3, scene: 'rain_mountain', bgm: 'danger', sp: '山魈', p: 'shan', face: 'stern',
      t: '山魈像不知何时出现在庙门口，蓑衣滴着水。它没有攻击，只是摊开手，掌心托着一小片写着名字的灯纸。纸上是你的名字。',
      choices: [
        { t: '与山魈对话，问它想要什么', next: 'c3_b4_a', eff: { name: true } },
        { t: '举起录音笔，把这一切录下来', next: 'c3_b4_b', eff: { paper: true } }
      ]
    },
    c3_b4_a: {
      ch: 3, scene: 'rain_mountain', bgm: 'sad', sp: '山魈', p: 'shan', face: 'sad',
      t: '山魈的声音像风吹过竹管：「我不是来收人的。村里人把名字交给我，我就替他们把水挡在村外。可名字交得越多，他们越记不住为什么挡。」',
      choices: [
        { t: '答应它，把名字带出山去', next: 'c3_b5', eff: { oath: true, karma: 1 } },
        { t: '问它如果灯灭了会怎样', next: 'c3_b4_as', eff: { lamp: true } }
      ]
    },
    c3_b4_as: {
      ch: 3, scene: 'rain_mountain', bgm: 'danger', sp: '山魈', p: 'shan', face: 'stern',
      t: '「灯灭，名字就没了凭据。山洪不知道该绕开谁，村子也就不再是村子。」它把灯纸按回你的掌心，纸面微微发烫。',
      next: 'c3_b5'
    },
    c3_b4_b: {
      ch: 3, scene: 'rain_mountain', bgm: 'mystery', sp: '', p: '',
      t: '录音笔的红灯亮着。山魈没有躲，反而对着话筒慢慢报出一串名字，每一个都清晰得像刻在石头上。录到最后，它念到了「顾行」。',
      choices: [
        { t: '把录音笔收好，先回村', next: 'c3_b5', eff: { paper: true } },
        { t: '按下暂停，问它为什么念我的名字', next: 'c3_b4_bs', eff: { karma: 1 } }
      ]
    },
    c3_b4_bs: {
      ch: 3, scene: 'rain_mountain', bgm: 'sad', sp: '山魈', p: 'shan', face: 'sad',
      t: '「因为你父亲当年替你留过一个位置。」山魈把手收回蓑衣里，「他说，等孩子长大了，让他自己决定要不要坐。」',
      next: 'c3_b5'
    },
    c3_b5: {
      ch: 3, scene: 'dawn_village', bgm: 'calm', sp: '顾行', p: 'gu', face: 'calm',
      t: '雨在黎明前停了。回龙村的屋顶滴着水，阿禾抱着最后一摞灯纸站在庙前。七叔把庙门的钥匙放在石阶上，谁都没有说话。',
      choices: [
        { t: '坐在庙前整理三则志怪成稿', next: 'c3_b5_a', eff: { paper: true } },
        { t: '帮阿禾把灯挂回庙里', next: 'c3_b5_b', eff: { karma: 1 } }
      ]
    },
    c3_b5_a: {
      ch: 3, scene: 'dawn_village', bgm: 'calm', sp: '', p: '',
      t: '你把三晚的见闻按顺序写成三则：纸棺、借灯、山魈。写到最后，你在「山魈」一则的末尾留了一个空格，还没有决定填什么。',
      choices: [
        { t: '把稿纸收进防水袋', next: 'c3_final', eff: { paper: true } },
        { t: '在空格里写下自己的名字', next: 'c3_b5_as', eff: { name: true } }
      ]
    },
    c3_b5_as: {
      ch: 3, scene: 'dawn_village', bgm: 'sad', sp: '', p: '',
      t: '笔尖落下时，庙里的油灯无风自动，灯罩上浮出同一行字。你看着自己的名字，忽然明白这趟采风从一开始就不是偶然。',
      next: 'c3_final'
    },
    c3_b5_b: {
      ch: 3, scene: 'dawn_village', bgm: 'calm', sp: '阿禾', p: 'ahe', face: 'calm',
      t: '阿禾踩在凳子上挂灯，回头冲你笑了一下：「你挂灯比扎纸人像样。要是愿意留下，这铺子倒缺个会写字的。」',
      choices: [
        { t: '最后看一眼回龙村的晨雾', next: 'c3_final', eff: { karma: 1 } },
        { t: '抬头看灯罩上慢慢显出的字', next: 'c3_b5_bs', eff: { lamp: true } }
      ]
    },
    c3_b5_bs: {
      ch: 3, scene: 'dawn_village', bgm: 'mystery', sp: '', p: '',
      t: '晨光穿过灯纸，照出上面密密麻麻的名字。最上面一行是你父亲，下面一行，是你的名字，墨迹还未干透。',
      next: 'c3_final'
    },
    c3_final: {
      ch: 3, scene: 'dawn_village', bgm: 'dawn', sp: '顾行', p: 'gu', face: 'calm',
      t: '山雾散开，回龙村安静地卧在山坳里。你手里有三则志怪的草稿、一盏未熄的灯和一口写着名字的纸棺。天一亮，班车就会经过山口。',
      choices: [
        { t: '合上录音笔，把三则志怪寄给省城', next: 'c3_route_publish' },
        { t: '提起那盏写满名字的灯，连夜出山', next: 'c3_route_lamp' },
        { t: '烧掉写着自己名字的纸棺，断掉旧祭', next: 'c3_route_paper' },
        { t: '留在回龙村，接过守山的香火', next: 'c3_route_stay' },
        { t: '吹灭灯笼，把一切还给山', next: 'end_dead_lantern' }
      ]
    },
    c3_route_publish: {
      ch: 3, scene: 'dawn_village', bgm: 'dawn', sp: '', p: '',
      t: '【投书路线】你把三则志怪装进信封，写上省城民俗杂志的地址。',
      branch: [
        { if: { paper: true, lamp: true, name: true, karma: { gte: 1 } }, next: 'end_three_tales' },
        { if: { paper: true, lamp: true }, next: 'end_quiet_record' }
      ],
      else: 'end_forgotten_name'
    },
    c3_route_lamp: {
      ch: 3, scene: 'dawn_village', bgm: 'mystery', sp: '', p: '',
      t: '【提灯路线】你提起那盏写满名字的灯，走向山口。',
      branch: [
        { if: { lamp: true, name: true }, next: 'end_borrowed_light' },
        { if: { lamp: true, karma: { gte: 2 } }, next: 'end_quiet_record' }
      ],
      else: 'end_forgotten_name'
    },
    c3_route_paper: {
      ch: 3, scene: 'dawn_village', bgm: 'danger', sp: '', p: '',
      t: '【烧棺路线】你划亮火柴，凑近纸棺边角。',
      branch: [
        { if: { paper: true, karma: { gte: 1 } }, next: 'end_paper_effigy' }
      ],
      else: 'end_dead_lantern'
    },
    c3_route_stay: {
      ch: 3, scene: 'dawn_village', bgm: 'calm', sp: '', p: '',
      t: '【守山路线】你弯腰拾起庙门石阶上的钥匙。',
      branch: [
        { if: { karma: { gte: 1 } }, next: 'end_mountain_keeper' }
      ],
      else: 'end_forgotten_name'
    },

    // ───────────────────────── 结局节点 ─────────────────────────
    end_three_tales: {
      ch: 3, scene: 'dawn_village', bgm: 'dawn', sp: '', p: 'gu', face: 'smile', ending: 'three_tales',
      t: '稿子寄出后的第三个月，省城杂志刊登了《回龙三则》。编辑说这篇稿子最奇怪的地方，是文末附了整整两页人名。回龙村收到样刊那天，七叔把山神庙的钥匙交给了村委会，阿禾在灯罩上写下了新的规矩：灯照路，不记名。纸棺被抬到晒谷场上烧成一只纸鹤，山魈像仍在庙里，只是脚下不再压着谁的账。'
    },
    end_borrowed_light: {
      ch: 3, scene: 'mountain_snow', bgm: 'dawn', sp: '', p: 'ahe', face: 'calm', ending: 'borrowed_light',
      t: '你提着那盏灯走出山口。灯罩上的名字在晨光里一一亮起，又被风吹成细小的纸灰，沿着来路飘回各村各户的屋檐下。从此山路上多了一个借灯的人，不借火，只把迷路的名字送回家。阿禾站在村口，看见那团光越过山脊，轻轻抬手挥了挥。'
    },
    end_paper_effigy: {
      ch: 3, scene: 'dawn_village', bgm: 'hope', sp: '', p: 'gu', face: 'smile', ending: 'paper_effigy',
      t: '纸棺在村口烧起来，火苗是纸做的，却暖得让人想哭。棺里那些名字被风卷上屋顶，又一片片落回村民的掌心。七叔说这是回龙村第一次把旧祭烧干净；阿禾把那盏没写名字的灯挂回门口，村里人终于想起，堤坝本来就该自己守。'
    },
    end_mountain_keeper: {
      ch: 3, scene: 'dawn_village', bgm: 'calm', sp: '', p: 'qi', face: 'calm', ending: 'mountain_keeper',
      t: '你留在了回龙村，接过七叔的猎枪与山魈像前的香火。白天帮阿禾扎纸人，夜里提灯巡山，把每一个外乡人的名字认真记在本子上，又赶在天亮前替他们删去。山洪没有再来，只是每场雨后，山路尽头总会多一盏替人留着的灯。'
    },
    end_quiet_record: {
      ch: 3, scene: 'ancestral_hall', bgm: 'sad', sp: '', p: 'gu', face: 'sad', ending: 'quiet_record',
      t: '你写完了三则志怪，稿纸却被村里人恭恭敬敬接过去，锁进了祠堂的木柜。七叔说，外乡人的故事留在山里才最安稳。你离开那天，阿禾把一盏空灯塞进你的行李；很多年后你翻开旧笔记本，只记得回龙村下过一场很大的雨。'
    },
    end_forgotten_name: {
      ch: 3, scene: 'mountain_snow', bgm: 'sad', sp: '', p: 'gu', face: 'sad', ending: 'forgotten_name',
      t: '你走出山口时，没有人来送。班车开出很远，你才发现录音笔里只剩沙沙的雨声，笔记本上自己的名字淡成一道水痕。后来你再也没找到回龙村的路；偶尔在梦里，你会看见一口纸棺和一行还没写完的字，却想不起那是谁的名字。'
    },
    end_dead_lantern: {
      ch: 3, scene: 'rain_mountain', bgm: 'danger', sp: '', p: '', ending: 'dead_lantern',
      t: '最后一盏灯在雨里熄灭了。后山的山魈像轰然倒地，山洪顺着旧河道涌进村子。纸棺、灯棚、没写完的县志和那些没被记住的名字一起沉进泥里；天亮时，回龙村只剩下水面上漂着的几片白纸，和一声很远很远的兽鸣。'
    }
  }
};
