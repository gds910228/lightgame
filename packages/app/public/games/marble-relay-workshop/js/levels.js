// Twenty official Rube Goldberg relays. Geometry is data, never a success script.
import { validateLevel, validateOfficialMachine, cloneLevel } from './physics.js';

const NAMES = [
  '初次啮合', '铜靶回声', '斜槽装箱', '双灯接力', '闸门序曲', '青焰运输线', '飞轮加速', '低压仓号', '三灯协奏', '铜星连击',
  '折线动能', '精密集珠', '双层试运转', '上下靶场', '双仓汇流', '四灯矩阵', '逆带工坊', '重力交响', '三联终端', '珠链总装配'
];
const HINTS = [
  '按空格或 G 释放弹珠，观察斜坡、齿轮、皮带与触发器的真实接力。',
  '弹珠必须先碰到触发器点灯，再物理撞击右侧铜靶。',
  '让弹珠越过矮挡边，进入运输箱并连续保持片刻。',
  '同一颗弹珠依次接触两个触发器，点亮两盏灯。',
  '第一触发器打开实体闸门，第二触发器点灯，最后撞靶。',
  '先开闸，再把弹珠稳定送入运输箱。',
  '更快的齿轮会驱动联接皮带，也会改变接触冲量。',
  '调整后的重力仍能完成运输；留意箱内保持进度。',
  '一道频道先开闸，三盏灯依次接力，铜靶只承认真实弹珠撞击。',
  '沿皮带连续触发三盏灯，再命中靶心。',
  '多段接力要求每个接触事件都实际发生。',
  '保持弹珠在箱中，超时并不等于不可解。',
  '两个独立弹珠源同时释放，上下两条机械链都要完成。',
  '上下层均以弹珠撞靶完成，不存在计时成功。',
  '两条链路分别装箱，保持传感器分别计数。',
  '四路触发事件点亮四盏灯，再加两处终端目标。',
  '反向齿轮与皮带参数改变接触冲量，但路线仍由物理解算。',
  '更高重力与双闸联动，观察事件顺序而非只看结果。',
  '点灯、撞靶和装箱分布在两条同步装配线上。',
  '总装：双层、四灯、双靶或运输终端的完整珠链。'
];

function lane(prefix, compact, options = {}) {
  const sy = compact ? 50 : 55, ry = compact ? 115 : 145, gy = compact ? 220 : 260, by = compact ? 250 : 390;
  const beltSpeed = options.beltSpeed ?? 100, gearSpeed = options.gearSpeed ?? 2.4, dir = options.dir ?? 1;
  const gate = !!options.gate, extraLights = options.extraLights ?? 0;
  const terminal = options.terminal || 'none';
  const channel = options.channel || 'A';
  const c = [
    { id: `${prefix}S`, type: 'source', x: compact && prefix === 'C' ? 100 : 60, y: sy, vx: options.vx ?? 28, vy: 0 },
    { id: `${prefix}R`, type: 'ramp', x: 170, y: ry, length: compact ? 220 : 230, angle: compact ? 16 : 18 },
    { id: `${prefix}G`, type: 'gear', x: 320, y: gy, r: compact ? 28 : 32, speed: gearSpeed, dir, angle: options.angle ?? 0, link: `${prefix}B` },
    { id: `${prefix}B`, type: 'belt', x: 535, y: by, length: 420, angle: options.beltAngle ?? 0, speed: beltSpeed, dir, channel: '' },
    { id: `${prefix}T`, type: 'trigger', x: 610, y: by - 12, r: 17, channel, link: `${prefix}L` },
    { id: `${prefix}L`, type: 'light', x: 650, y: by - 60, r: 18, channel }
  ];
  if (gate) {
    c.push(
      { id: `${prefix}TG`, type: 'trigger', x: 525, y: by - 12, r: 17, channel: `${channel}G`, link: `${prefix}D` },
      { id: `${prefix}D`, type: 'gate', x: 710, y: by - 45, length: 90, angle: 90, channel: `${channel}G` }
    );
  }
  for (let i = 0; i < extraLights; i++) {
    const n = i + 2, ch = `${channel}${n}`;
    c.push(
      { id: `${prefix}T${n}`, type: 'trigger', x: 670 - (extraLights - 1 - i) * 45, y: by - 12, r: 15, channel: ch, link: `${prefix}L${n}` },
      { id: `${prefix}L${n}`, type: 'light', x: 710 + i * 45, y: by - 70, r: 16, channel: ch }
    );
  }
  if (terminal === 'target') c.push({ id: `${prefix}X`, type: 'target', x: 785, y: by, r: compact ? 25 : 28 });
  if (terminal === 'bin') c.push({ id: `${prefix}N`, type: 'bin', x: 795, y: by - 20, w: 90, h: 90, hold: options.hold ?? 20 });
  const yOffset = compact && prefix === 'C' ? 250 : 0;
  return c.map(component => {
    const out = { ...component, y: component.y + yOffset };
    if (options.mirror) {
      out.x = WIDTH_FOR_MIRROR - out.x;
      if (out.type === 'source') out.vx = -out.vx;
      if (out.type === 'ramp' || out.type === 'belt' || out.type === 'gate') out.angle = -out.angle || 0;
      if (out.type === 'gear' || out.type === 'belt') out.dir = -out.dir;
    }
    return out;
  });
}
const WIDTH_FOR_MIRROR = 960;

const SPECS = [
  { terminal: 'none' },
  { terminal: 'target' },
  { terminal: 'bin' },
  { terminal: 'none', extraLights: 1, beltSpeed: 108 },
  { terminal: 'target', extraLights: 1, gate: true },
  { terminal: 'bin', extraLights: 1, gate: true, beltSpeed: 108 },
  { terminal: 'target', extraLights: 1, gate: true, gearSpeed: 3.1, beltSpeed: 120, gravity: 800 },
  { terminal: 'bin', extraLights: 1, gate: true, gravity: 680, beltSpeed: 94, hold: 26 },
  { terminal: 'target', extraLights: 2, gate: true, gearSpeed: 2.8, beltSpeed: 112 },
  { terminal: 'target', extraLights: 2, gate: true, gearSpeed: 3.3, beltSpeed: 125, gravity: 820 },
  { terminal: 'bin', extraLights: 2, gate: true, gearSpeed: 2.7, beltSpeed: 110, hold: 28 },
  { terminal: 'bin', extraLights: 2, gate: true, gearSpeed: 3, beltSpeed: 118, gravity: 840, hold: 32 },
  { dual: true, top: { terminal: 'none' }, bottom: { terminal: 'none' } },
  { dual: true, top: { terminal: 'target' }, bottom: { terminal: 'target' }, beltSpeed: 104 },
  { dual: true, top: { terminal: 'bin' }, bottom: { terminal: 'bin' }, beltSpeed: 102 },
  { dual: true, top: { terminal: 'target', extraLights: 1 }, bottom: { terminal: 'bin', extraLights: 1 }, gate: true },
  { dual: true, top: { terminal: 'target', extraLights: 1, mirror: true, vx: 42 }, bottom: { terminal: 'bin', extraLights: 1 }, gearSpeed: 2.2, gate: true },
  { dual: true, top: { terminal: 'target', extraLights: 1 }, bottom: { terminal: 'bin', extraLights: 1 }, gravity: 900, beltSpeed: 112, gate: true },
  { dual: true, top: { terminal: 'target', extraLights: 2, gate: true }, bottom: { terminal: 'bin', extraLights: 2, gate: true }, beltSpeed: 108 },
  { dual: true, top: { terminal: 'target', extraLights: 2, gate: true }, bottom: { terminal: 'bin', extraLights: 2, gate: true }, gearSpeed: 3, beltSpeed: 116, gravity: 860, hold: 30 }
];

function makeOfficial(spec, index) {
  const n = String(index + 1).padStart(2, '0'), components = [];
  if (spec.dual) {
    const common = { beltSpeed: spec.beltSpeed, gearSpeed: spec.gearSpeed, hold: spec.hold };
    components.push(...lane('A', true, { ...common, ...spec.top, channel: 'A', gate: spec.top.gate ?? spec.gate }));
    components.push(...lane('C', true, { ...common, ...spec.bottom, channel: 'C', gate: spec.bottom.gate ?? spec.gate }));
  } else components.push(...lane('A', false, { ...spec, channel: 'A' }));
  const requiredEvents = ['rampHit', 'gearHit', 'beltContact', 'trigger'];
  if (components.some(c => c.type === 'target')) requiredEvents.push('targetHit');
  if (components.some(c => c.type === 'bin')) requiredEvents.push('binEnter');
  if (components.some(c => c.type === 'gate')) requiredEvents.push('gateOpen');
  return validateLevel({
    v: 1, id: `mrw${n}`, name: NAMES[index], hint: HINTS[index],
    settings: { gravity: spec.gravity ?? 760, speed: spec.speed ?? 1, maxFrames: spec.dual ? 1800 : 1500, marbleLimit: spec.dual ? 6 : 4 },
    components, requiredEvents
  });
}

export const OFFICIAL_LEVELS = SPECS.map(makeOfficial);

export function validateOfficialLevels() {
  if (OFFICIAL_LEVELS.length !== 20) throw new Error(`官方机关必须恰好 20 个，当前 ${OFFICIAL_LEVELS.length}`);
  if (new Set(OFFICIAL_LEVELS.map(l => l.id)).size !== 20) throw new Error('官方机关 id 必须唯一');
  return OFFICIAL_LEVELS.map(level => ({ id: level.id, name: level.name, ...validateOfficialMachine(level) }));
}
export function officialLevel(index) { return cloneLevel(OFFICIAL_LEVELS[index]); }
