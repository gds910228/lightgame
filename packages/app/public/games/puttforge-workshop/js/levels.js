// Puttforge Workshop — exactly 24 authored garden blueprints.
// Compact terrain/item builders are data, not an alternate gameplay engine.
import { COLS, ROWS, DEFAULT_PHYSICS, cloneLevel, validateLevel, replayShots, sampleHole } from './physics.js';
import { REFERENCES } from './references.js';

const row = (code = 'f') => code.repeat(COLS);
function base(index, name, hint, par = 2, maxStrokes = 6, physics = {}) {
  return {
    v: 1,
    id: `official-${String(index).padStart(2, '0')}`,
    name,
    hint,
    terrain: Array.from({ length: ROWS }, () => row()),
    items: [{ type: 'tee', x: 96, y: 288 }, { type: 'cup', x: 864, y: 288 }],
    par,
    maxStrokes,
    physics: { ...DEFAULT_PHYSICS, ...physics }
  };
}
function paint(level, x, y, w, h, code) {
  for (let rowIndex = y; rowIndex < y + h; rowIndex++) {
    const source = level.terrain[rowIndex];
    level.terrain[rowIndex] = source.slice(0, x) + code.repeat(w) + source.slice(x + w);
  }
}
function wall(level, x, y, w = 1, h = 1) { level.items.push({ type: 'wall', x: x * 32, y: y * 32, w: w * 32, h: h * 32 }); }
function bumper(level, x, y, r = 24) { level.items.push({ type: 'bumper', x: (x + 0.5) * 32, y: (y + 0.5) * 32, r }); }
function zone(level, type, x, y, w, h, angle, strength) { level.items.push({ type, x: x * 32, y: y * 32, w: w * 32, h: h * 32, angle, strength }); }
function teeCup(level, teeX, teeY, cupX, cupY) {
  Object.assign(level.items.find(item => item.type === 'tee'), { x: teeX, y: teeY });
  Object.assign(level.items.find(item => item.type === 'cup'), { x: cupX, y: cupY });
}

export function buildOfficialLevels() {
  const all = [];
  let l;
  l = base(1, '翡翠直线', '向后拖动再松开；箭头调整方向与力度，空格击球'); paint(l, 0, 6, 30, 6, 'f'); all.push(l);
  l = base(2, '长草减速', '深绿长草摩擦更强，适当提高力度'); paint(l, 9, 6, 9, 6, 'r'); all.push(l);
  l = base(3, '琥珀沙坑', '沙地会快速吞掉速度；让出球保留足够余速'); paint(l, 12, 7, 5, 4, 's'); all.push(l);
  l = base(4, '冰蓝长廊', '冰面摩擦极低，轻推比重击更容易低速进洞'); paint(l, 8, 8, 12, 2, 'i'); all.push(l);
  l = base(5, '水岸一击', '蓝色水域会罚一杆并回到上一落点；沿翡翠桥前进'); paint(l, 12, 0, 4, 7, 'w'); paint(l, 12, 11, 4, 7, 'w'); all.push(l);
  l = base(6, '折墙练习', '石墙会反弹；利用下方开口，分两杆绕过障碍', 3, 7); wall(l, 14, 0, 1, 12); paint(l, 14, 12, 1, 6, 'r'); all.push(l);
  l = base(7, '弹垫入门', '琥珀弹垫会强劲反弹；可绕开，也可利用折线', 3, 7); bumper(l, 15, 8, 26); paint(l, 13, 6, 6, 6, 'r'); all.push(l);
  l = base(8, '顺坡果岭', '绿色箭头是坡度加速度，顺坡时收一点力度'); zone(l, 'slope', 9, 7, 10, 4, 0, 75); all.push(l);
  l = base(9, '顺风花园', '蓝色风区持续推动小球，不改变击球瞬间初速'); zone(l, 'wind', 9, 7, 10, 4, 0, 55); all.push(l);
  l = base(10, '沙水抉择', '先穿沙带，再沿两片湖水间的安全球道前进', 3, 7); paint(l, 7, 8, 5, 2, 's'); paint(l, 17, 0, 3, 7, 'w'); paint(l, 17, 11, 3, 7, 'w'); all.push(l);
  l = base(11, '冰面反弹', '冰面保速，中央弹垫要求提前选择绕行角度', 3, 7); paint(l, 7, 7, 18, 4, 'i'); bumper(l, 14, 8, 24); all.push(l);
  l = base(12, '横坡轻推', '向上坡度会让路线偏移；瞄准时预留补偿', 3, 7); zone(l, 'slope', 10, 7, 8, 4, 270, 65); all.push(l);
  l = base(13, '双墙折线', '先找下方开口，再转向上方出口；静止后才能打下一杆', 4, 8); wall(l, 11, 0, 1, 11); wall(l, 20, 7, 1, 11); all.push(l);
  l = base(14, '环湖慢行', '球洞被水环绕，只有水平翡翠桥可安全抵达', 3, 7); paint(l, 24, 6, 5, 6, 'w'); paint(l, 24, 8, 5, 2, 'f'); paint(l, 21, 8, 3, 2, 'r'); all.push(l);
  l = base(15, '逆坡轻推', '逆坡持续减速，力度不足会停在坡中', 3, 7); zone(l, 'slope', 10, 7, 9, 4, 180, 100); all.push(l);
  l = base(16, '侧风回廊', '向下侧风会推离直线，向上微调瞄准角', 3, 7); zone(l, 'wind', 9, 6, 11, 6, 90, 75); wall(l, 8, 12, 13, 1); all.push(l);
  l = base(17, '弹垫矩阵', '观察三枚弹垫的间隙，力量与角度同样重要', 4, 8); bumper(l, 13, 5, 22); bumper(l, 19, 12, 22); bumper(l, 16, 8, 24); paint(l, 11, 6, 11, 6, 'r'); all.push(l);
  l = base(18, '沙冰交界', '沙、冰、长草的摩擦依次不同，读准每种表面', 3, 7); paint(l, 6, 8, 5, 3, 's'); paint(l, 12, 8, 8, 3, 'i'); paint(l, 21, 8, 4, 3, 'r'); all.push(l);
  l = base(19, '三重水门', '两条水带各有安全门；第二道门在上方', 5, 8); paint(l, 10, 0, 3, 18, 'w'); paint(l, 10, 8, 3, 2, 'f'); paint(l, 20, 0, 3, 18, 'w'); paint(l, 20, 2, 3, 2, 'f'); all.push(l);
  l = base(20, '花园迷宫', '两段错位石墙和沙地组成折线路线，别贪一杆进洞', 4, 8); wall(l, 9, 0, 1, 13); wall(l, 19, 5, 1, 13); paint(l, 12, 8, 5, 3, 's'); all.push(l);
  l = base(21, '风坡合奏', '顺风与逆坡同时作用，观察 HUD 当前地形与滚动轨迹', 4, 8); zone(l, 'wind', 7, 6, 9, 6, 0, 55); zone(l, 'slope', 15, 6, 9, 6, 180, 35); paint(l, 10, 8, 4, 2, 'r'); all.push(l);
  l = base(22, '翡翠之字', '冰面衔接双墙开口，分杆控制每次停球位置', 4, 8); paint(l, 6, 7, 20, 4, 'i'); wall(l, 12, 0, 1, 11); wall(l, 21, 7, 1, 11); all.push(l);
  l = base(23, '霓虹大师', '弹垫、侧风、长草与沙坑连续考验击球预算', 4, 8); bumper(l, 13, 8, 22); zone(l, 'wind', 15, 5, 8, 7, 90, 55); paint(l, 7, 7, 5, 5, 'r'); paint(l, 22, 7, 4, 4, 's'); all.push(l);
  l = base(24, '工坊锦标赛', '终稿综合全部系统；真实进洞才算完成，最大八杆', 5, 8); paint(l, 5, 8, 4, 3, 'r'); paint(l, 10, 8, 4, 3, 's'); paint(l, 15, 7, 7, 4, 'i'); paint(l, 24, 0, 3, 7, 'w'); paint(l, 24, 11, 3, 7, 'w'); wall(l, 12, 0, 1, 7); bumper(l, 19, 8, 22); zone(l, 'slope', 7, 5, 7, 3, 0, 55); zone(l, 'wind', 20, 6, 6, 6, 270, 45); all.push(l);
  return all.map(level => validateLevel(level));
}

export const OFFICIAL_LEVELS = buildOfficialLevels().map((level, index) => {
  const ref = REFERENCES[index];
  return ref ? Object.freeze({ ...level, ref: ref.map(shot => [...shot]) }) : Object.freeze(level);
});

export function bareOfficialLevel(index) {
  const level = cloneLevel(OFFICIAL_LEVELS[index]);
  delete level.ref;
  return level;
}

export function validateOfficialLevels() {
  if (OFFICIAL_LEVELS.length !== 24) throw new Error(`官方球洞数量应为 24，实际 ${OFFICIAL_LEVELS.length}`);
  return OFFICIAL_LEVELS.map((level, index) => {
    const sampled = sampleHole(level, { maxNodes: 1, maxShots: level.maxStrokes });
    const replay = replayShots(level, level.ref || []);
    return { index, id: level.id, name: level.name, par: level.par, ok: sampled.ok && replay.ok, shots: replay.shots || [], frames: replay.frames, strokes: replay.engine?.strokes || 0, reason: replay.reason };
  });
}
