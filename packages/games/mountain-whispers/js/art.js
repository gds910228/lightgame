// Procedural Canvas art for Story Arcade — every scene and portrait is drawn with code.
// No images, fonts, sprites or network assets are loaded.

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function lerp(a, b, t) { return a + (b - a) * t; }

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function glow(ctx, x, y, r, color, alpha = 0.6) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function sky(ctx, W, H, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function stars(ctx, W, H, time, color = '#dce9ff', count = 90, seed = 1234, maxY = 0.55) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * H * maxY;
    const r = 0.5 + rand() * 1.5;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(time * (0.5 + rand() * 1.6) + rand() * 6));
    ctx.globalAlpha = twinkle * 0.85;
    ctx.fillStyle = color;
    circle(ctx, x, y, r);
  }
  ctx.restore();
}

function moon(ctx, x, y, r, color = '#f4e8c8') {
  glow(ctx, x, y, r * 4, color, 0.22);
  ctx.fillStyle = color;
  circle(ctx, x, y, r);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  circle(ctx, x - r * 0.28, y - r * 0.2, r * 0.22);
  circle(ctx, x + r * 0.3, y + r * 0.25, r * 0.16);
}

function fog(ctx, W, H, yBase, color, alpha, time, seed = 5) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const y = yBase + i * H * 0.045;
    const shift = Math.sin(time * 0.12 + i * 1.3) * W * 0.06;
    ctx.globalAlpha = alpha * (0.6 + rand() * 0.4);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(W * (0.2 + rand() * 0.6) + shift, y, W * (0.45 + rand() * 0.3), H * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function hills(ctx, W, H, yBase, color, amp, seed = 9) {
  const rand = mulberry32(seed);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  let y = yBase;
  ctx.lineTo(0, y);
  for (let x = 0; x <= W; x += W / 14) {
    y = yBase + Math.sin(x * 0.006 + seed) * amp + (rand() - 0.5) * amp * 0.9;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

function pine(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + h * 0.32, y - h * 0.35);
  ctx.lineTo(x + h * 0.18, y - h * 0.35);
  ctx.lineTo(x + h * 0.42, y);
  ctx.lineTo(x - h * 0.42, y);
  ctx.lineTo(x - h * 0.18, y - h * 0.35);
  ctx.lineTo(x - h * 0.32, y - h * 0.35);
  ctx.closePath();
  ctx.fill();
}

function windowPane(ctx, x, y, w, h, frame, night) {
  ctx.fillStyle = night;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = frame;
  ctx.lineWidth = Math.max(3, w * 0.035);
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.5); ctx.lineTo(x + w, y + h * 0.5);
  ctx.stroke();
}

function glassTree(ctx, x, y, h, time, glowColor, seed) {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.strokeStyle = 'rgba(180,220,230,0.32)';
  ctx.lineWidth = Math.max(1.5, h * 0.022);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - h * 0.06, y - h * 0.45, x + h * 0.02, y - h * 0.78);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(180,220,230,0.22)';
  ctx.beginPath();
  ctx.moveTo(x - h * 0.04, y - h * 0.42);
  ctx.quadraticCurveTo(x - h * 0.3, y - h * 0.62, x - h * 0.34, y - h * 0.8);
  ctx.moveTo(x + h * 0.02, y - h * 0.55);
  ctx.quadraticCurveTo(x + h * 0.26, y - h * 0.68, x + h * 0.3, y - h * 0.86);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = rand() * Math.PI * 2;
    const rad = h * (0.14 + rand() * 0.22);
    const fx = x + Math.cos(a) * rad;
    const fy = y - h * (0.52 + rand() * 0.38) + Math.sin(a) * rad * 0.7;
    const r = Math.max(2.5, h * (0.028 + rand() * 0.024));
    const pulse = 0.55 + 0.35 * Math.sin(time * (0.8 + rand()) + rand() * 5);
    glow(ctx, fx, fy, r * 4.2, glowColor, 0.22 * pulse);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = glowColor;
    circle(ctx, fx, fy, r);
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = '#ffffff';
    circle(ctx, fx - r * 0.3, fy - r * 0.3, r * 0.28);
  }
  ctx.restore();
}

function rain(ctx, W, H, time, color = 'rgba(180,215,235,0.35)', count = 70, angle = 0.12, seed = 77) {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  for (let i = 0; i < count; i++) {
    const x0 = rand() * W;
    const speed = 420 + rand() * 320;
    const len = 12 + rand() * 22;
    const y = ((rand() * H + time * speed) % (H + 60)) - 30;
    const x = (x0 + y * angle) % W;
    ctx.globalAlpha = 0.35 + rand() * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len * angle, y + len);
    ctx.stroke();
  }
  ctx.restore();
}

function snow(ctx, W, H, time, count = 90, seed = 31) {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = '#eef6ff';
  for (let i = 0; i < count; i++) {
    const x = (rand() * W + Math.sin(time * 0.4 + rand() * 6) * 24 + time * (10 + rand() * 20)) % W;
    const speed = 26 + rand() * 54;
    const y = ((rand() * H + time * speed) % (H + 20)) - 10;
    const r = 1 + rand() * 2.4;
    ctx.globalAlpha = 0.35 + rand() * 0.55;
    circle(ctx, x, y, r);
  }
  ctx.restore();
}

function dust(ctx, W, H, time, color = 'rgba(140,220,255,0.5)', count = 40, seed = 13) {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    let x = (rand() * W + time * (6 + rand() * 14)) % W;
    let y = (rand() * H + Math.sin(time * 0.5 + rand() * 9) * 18) % H;
    ctx.globalAlpha = 0.15 + rand() * 0.4;
    circle(ctx, x, y, 0.7 + rand() * 1.6);
  }
  ctx.restore();
}

function embers(ctx, W, H, time, color = '#ffb066', count = 35, seed = 47) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const baseX = rand() * W;
    const cycle = (time * (0.12 + rand() * 0.18) + rand()) % 1;
    const x = baseX + Math.sin(time * 1.2 + rand() * 8) * 20;
    const y = H * (0.85 - cycle * 0.75);
    ctx.globalAlpha = (1 - cycle) * 0.7;
    ctx.fillStyle = color;
    circle(ctx, x, y, 1 + rand() * 2);
  }
  ctx.restore();
}

function vignette(ctx, W, H, strength = 0.42) {
  const g = ctx.createRadialGradient(W * 0.5, H * 0.45, Math.min(W, H) * 0.25, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawOrchard(ctx, W, H, time, palette, variant) {
  sky(ctx, W, H, palette.top, palette.bottom);
  stars(ctx, W, H, time, '#d9ecff', 80, 21, 0.5);
  moon(ctx, W * 0.78, H * 0.18, Math.min(W, H) * 0.055, '#f3e6c4');
  hills(ctx, W, H, H * 0.58, palette.hill1 || '#162a33', H * 0.04, 7);
  hills(ctx, W, H, H * 0.66, palette.hill2 || '#0e1f27', H * 0.032, 15);
  // Greenhouse frame in the distance.
  ctx.save();
  ctx.strokeStyle = 'rgba(150,220,225,0.28)';
  ctx.lineWidth = Math.max(2, W * 0.0025);
  const gx = W * 0.08, gy = H * 0.25, gw = W * 0.42, gh = H * 0.33;
  ctx.beginPath();
  ctx.moveTo(gx, gy + gh); ctx.lineTo(gx, gy + gh * 0.35);
  ctx.lineTo(gx + gw * 0.5, gy); ctx.lineTo(gx + gw, gy + gh * 0.35); ctx.lineTo(gx + gw, gy + gh);
  for (let i = 1; i < 5; i++) { ctx.moveTo(gx + gw * i / 5, gy + gh * 0.2); ctx.lineTo(gx + gw * i / 5, gy + gh); }
  ctx.moveTo(gx, gy + gh * 0.55); ctx.lineTo(gx + gw, gy + gh * 0.55);
  ctx.stroke();
  ctx.restore();
  const glowColor = palette.glow || '#ffd27a';
  const trees = [[0.12, 0.82, 0.42], [0.32, 0.78, 0.3], [0.54, 0.84, 0.46], [0.78, 0.8, 0.34], [0.93, 0.86, 0.4]];
  for (let i = 0; i < trees.length; i++) {
    const [px, py, ph] = trees[i];
    glassTree(ctx, W * px, H * py, H * ph, time, i % 3 === 0 ? '#ffb86b' : glowColor, 100 + i * 7);
  }
  // Ground mist and foreground fence.
  fog(ctx, W, H, H * 0.8, palette.fog || '#9cc4cf', 0.18, time, 11);
  ctx.strokeStyle = 'rgba(205,230,235,0.22)';
  ctx.lineWidth = Math.max(2, H * 0.004);
  ctx.beginPath();
  ctx.moveTo(0, H * 0.9); ctx.lineTo(W, H * 0.87);
  for (let i = 0; i <= 10; i++) { const x = W * i / 10; ctx.moveTo(x, H * 0.89); ctx.lineTo(x, H * 0.96); }
  ctx.stroke();
  if (variant === 'rain') rain(ctx, W, H, time, 'rgba(190,225,240,0.34)', 80, 0.1, 8);
}

function drawGreenhouse(ctx, W, H, time, palette) {
  sky(ctx, W, H, palette.top || '#0b1f27', palette.bottom || '#07141a');
  // Glass roof perspective.
  ctx.save();
  ctx.strokeStyle = 'rgba(160,220,225,0.26)';
  ctx.lineWidth = Math.max(2, W * 0.003);
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const x = W * i / 8;
    ctx.moveTo(W * 0.5 + (x - W * 0.5) * 0.25, H * 0.02);
    ctx.lineTo(x, H * 0.42);
  }
  for (let j = 1; j <= 4; j++) {
    const y = lerp(H * 0.02, H * 0.42, j / 4);
    ctx.moveTo(0, y); ctx.lineTo(W, y);
  }
  ctx.moveTo(0, H * 0.42); ctx.lineTo(W, H * 0.42);
  ctx.moveTo(W * 0.5, H * 0.02); ctx.lineTo(W * 0.5, H * 0.92);
  ctx.stroke();
  // Hanging glass fruit.
  const rand = mulberry32(911);
  for (let i = 0; i < 11; i++) {
    const x = W * (0.08 + rand() * 0.84);
    const y = H * (0.12 + rand() * 0.3);
    const r = Math.min(W, H) * (0.016 + rand() * 0.02);
    const sway = Math.sin(time * 0.9 + i) * r * 0.25;
    ctx.strokeStyle = 'rgba(180,220,225,0.25)';
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sway, y); ctx.stroke();
    glow(ctx, x + sway, y, r * 4.5, i % 2 ? '#ffd27a' : '#9be8da', 0.25);
    ctx.fillStyle = i % 2 ? 'rgba(255,205,120,0.85)' : 'rgba(155,232,218,0.85)';
    circle(ctx, x + sway, y, r);
  }
  ctx.restore();
  // Work table and glass jars.
  ctx.fillStyle = 'rgba(8,20,24,0.85)';
  ctx.fillRect(W * 0.08, H * 0.68, W * 0.5, H * 0.05);
  ctx.fillRect(W * 0.12, H * 0.73, W * 0.03, H * 0.16);
  ctx.fillRect(W * 0.5, H * 0.73, W * 0.03, H * 0.16);
  for (let i = 0; i < 5; i++) {
    const x = W * (0.13 + i * 0.085), y = H * 0.68;
    const h = H * (0.05 + (i % 3) * 0.02);
    glow(ctx, x, y - h * 0.5, h * 2.4, i % 2 ? '#ffc878' : '#7fe3d4', 0.16);
    ctx.fillStyle = i % 2 ? 'rgba(255,196,112,0.55)' : 'rgba(120,220,208,0.5)';
    ctx.fillRect(x - W * 0.018, y - h, W * 0.036, h);
    ctx.fillStyle = 'rgba(220,245,245,0.5)';
    ctx.fillRect(x - W * 0.018, y - h, W * 0.036, H * 0.006);
  }
  // Vines foreground.
  ctx.strokeStyle = 'rgba(40,92,72,0.85)';
  ctx.lineWidth = Math.max(2, W * 0.004);
  for (let i = 0; i < 4; i++) {
    const x = W * (0.9 + i * 0.035);
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.bezierCurveTo(x - W * 0.05, H * 0.7, x + W * 0.05, H * 0.45, x - W * 0.02, H * 0.2);
    ctx.stroke();
  }
  if (palette.rain !== false) rain(ctx, W, H, time, 'rgba(190,230,235,0.28)', 55, 0.08, 44);
  fog(ctx, W, H, H * 0.86, '#8fc1c7', 0.12, time, 4);
}

function drawRoom(ctx, W, H, time, palette) {
  sky(ctx, W, H, palette.top || '#1a1a20', palette.bottom || '#101015');
  // Wall paneling.
  ctx.fillStyle = palette.wall || '#20222a';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += W * 0.09) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  // Window with night/rain.
  const wx = W * 0.55, wy = H * 0.12, ww = W * 0.32, wh = H * 0.46;
  windowPane(ctx, wx, wy, ww, wh, '#3b3430', '#0d1b2a');
  ctx.save();
  ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  stars(ctx, W, H, time, '#d7e5ff', 26, 6, 0.5);
  moon(ctx, wx + ww * 0.72, wy + wh * 0.25, Math.min(W, H) * 0.03, '#f2e4c0');
  rain(ctx, wx + ww, wy + wh, time, 'rgba(180,215,235,0.4)', 40, 0.14, 23);
  ctx.restore();
  // Desk and lamp.
  ctx.fillStyle = '#2b241f';
  ctx.fillRect(W * 0.08, H * 0.67, W * 0.48, H * 0.06);
  ctx.fillRect(W * 0.11, H * 0.73, W * 0.025, H * 0.18);
  ctx.fillRect(W * 0.49, H * 0.73, W * 0.025, H * 0.18);
  glow(ctx, W * 0.24, H * 0.6, Math.min(W, H) * 0.24, palette.lamp || '#ffc978', 0.34);
  ctx.fillStyle = '#d9b070';
  ctx.beginPath();
  ctx.moveTo(W * 0.21, H * 0.62); ctx.lineTo(W * 0.27, H * 0.62); ctx.lineTo(W * 0.255, H * 0.55); ctx.lineTo(W * 0.225, H * 0.55);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5b4a3a';
  ctx.fillRect(W * 0.238, H * 0.62, W * 0.008, H * 0.05);
  // Bookshelf.
  ctx.fillStyle = '#2d2620';
  ctx.fillRect(W * 0.84, H * 0.2, W * 0.12, H * 0.52);
  for (let i = 0; i < 4; i++) {
    const y = H * (0.24 + i * 0.11);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(W * 0.85, y + H * 0.085, W * 0.1, 3);
    const rand = mulberry32(50 + i);
    for (let b = 0; b < 7; b++) {
      const bh = H * (0.045 + rand() * 0.035);
      ctx.fillStyle = ['#7a4b42', '#4a6072', '#6b6a4a', '#704e63'][b % 4];
      ctx.fillRect(W * (0.855 + b * 0.0135), y + H * 0.085 - bh, W * 0.01, bh);
    }
  }
  // Floating dust in lamp light.
  dust(ctx, W * 0.5, H * 0.7, time, 'rgba(255,220,160,0.4)', 24, 17);
}

function drawStation(ctx, W, H, time, palette) {
  sky(ctx, W, H, palette.top || '#03080f', palette.bottom || '#06131c');
  // Space through the panoramic window.
  ctx.save();
  ctx.beginPath();
  ctx.rect(W * 0.05, H * 0.1, W * 0.9, H * 0.52);
  ctx.clip();
  sky(ctx, W, H, '#02050c', '#071a2b');
  stars(ctx, W, H, time, '#d9ebff', 130, 33, 0.7);
  // Planet limb.
  glow(ctx, W * 0.72, H * 0.72, Math.min(W, H) * 0.5, palette.planet || '#4a9bd1', 0.35);
  ctx.fillStyle = palette.planet || '#3b7fa8';
  ctx.beginPath();
  ctx.arc(W * 0.72, H * 0.86, Math.min(W, H) * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,235,255,0.2)';
  ctx.beginPath();
  ctx.ellipse(W * 0.72, H * 0.86, Math.min(W, H) * 0.5, Math.min(W, H) * 0.07, -0.22, 0, Math.PI * 2);
  ctx.fill();
  // Debris drifting.
  dust(ctx, W, H, time, 'rgba(150,220,255,0.55)', 36, 71);
  ctx.restore();
  // Window frame.
  ctx.strokeStyle = '#25414c';
  ctx.lineWidth = Math.max(4, W * 0.008);
  ctx.strokeRect(W * 0.05, H * 0.1, W * 0.9, H * 0.52);
  ctx.beginPath();
  ctx.moveTo(W * 0.35, H * 0.1); ctx.lineTo(W * 0.35, H * 0.62);
  ctx.moveTo(W * 0.65, H * 0.1); ctx.lineTo(W * 0.65, H * 0.62);
  ctx.stroke();
  // Bulkhead panels.
  ctx.fillStyle = 'rgba(10,24,32,0.9)';
  ctx.fillRect(0, H * 0.62, W, H * 0.38);
  ctx.strokeStyle = 'rgba(70,130,150,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const x = W * i / 6;
    ctx.strokeRect(x + 8, H * 0.66, W / 6 - 16, H * 0.16);
  }
  // Warning lights.
  for (let i = 0; i < 4; i++) {
    const x = W * (0.18 + i * 0.21);
    const pulse = 0.5 + 0.5 * Math.sin(time * (2 + i * 0.4) + i);
    const c = i % 2 === 0 ? palette.warn || '#ff6b5f' : '#57d7c4';
    glow(ctx, x, H * 0.9, 28 + pulse * 12, c, 0.35);
    ctx.fillStyle = c;
    circle(ctx, x, H * 0.9, 4.5);
  }
  // Holographic console lines.
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#61e0c9';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const y = H * (0.7 + i * 0.022);
    ctx.beginPath();
    for (let x = W * 0.06; x < W * 0.3; x += 8) {
      ctx.lineTo(x, y + Math.sin(x * 0.08 + time * 2 + i) * 3);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawForest(ctx, W, H, time, palette, variant) {
  const snowy = variant === 'snow';
  sky(ctx, W, H, palette.top || (snowy ? '#16243a' : '#0c1a25'), palette.bottom || (snowy ? '#5d6f86' : '#1d3540'));
  if (snowy) snow(ctx, W, H, time, 70, 19);
  else stars(ctx, W, H, time, '#e2efff', 70, 51, 0.45);
  moon(ctx, W * 0.76, H * 0.2, Math.min(W, H) * 0.055, snowy ? '#e8eef8' : '#f0e3bf');
  hills(ctx, W, H, H * 0.48, palette.far || '#1a3038', H * 0.05, 4);
  hills(ctx, W, H, H * 0.6, palette.mid || '#12262c', H * 0.04, 12);
  // Pine forest layers.
  const rand = mulberry32(83);
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 16; i++) {
      const x = rand() * W;
      const h = H * (0.12 + rand() * 0.16) * (layer === 0 ? 0.8 : 1.1);
      pine(ctx, x, H * (layer === 0 ? 0.64 : 0.74), h, layer === 0 ? (palette.treeFar || '#16302f') : (palette.tree || '#0d2220'));
    }
  }
  // Village huts with warm windows.
  const huts = [[0.2, 0.62], [0.62, 0.58], [0.82, 0.66]];
  for (let i = 0; i < huts.length; i++) {
    const [px, py] = huts[i];
    const hw = W * 0.085, hh = H * 0.085;
    const x = W * px, y = H * py;
    if (snowy) {
      ctx.fillStyle = '#dfe8f2';
      ctx.beginPath();
      ctx.moveTo(x - hw * 0.65, y - hh * 1.05);
      ctx.lineTo(x, y - hh * 1.75);
      ctx.lineTo(x + hw * 0.65, y - hh * 1.05);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#1a1614';
      ctx.beginPath();
      ctx.moveTo(x - hw * 0.6, y - hh * 1.0);
      ctx.lineTo(x, y - hh * 1.6);
      ctx.lineTo(x + hw * 0.6, y - hh * 1.0);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = snowy ? '#3c2e28' : '#221c18';
    ctx.fillRect(x - hw * 0.5, y - hh, hw, hh * 1.15);
    const warm = 0.75 + 0.25 * Math.sin(time * 1.1 + i * 2);
    glow(ctx, x, y - hh * 0.45, hh * 1.1, palette.window || '#ffbf6b', 0.35 * warm);
    ctx.fillStyle = palette.window || '#ffc573';
    ctx.fillRect(x - hw * 0.2, y - hh * 0.62, hw * 0.18, hh * 0.3);
    ctx.fillRect(x + hw * 0.08, y - hh * 0.62, hw * 0.18, hh * 0.3);
  }
  fog(ctx, W, H, H * 0.68, snowy ? '#c8d8ea' : '#8fb3bd', 0.2, time, 8);
  if (snowy) {
    ctx.fillStyle = 'rgba(225,236,248,0.86)';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.84);
    ctx.quadraticCurveTo(W * 0.3, H * 0.79, W * 0.55, H * 0.85);
    ctx.quadraticCurveTo(W * 0.8, H * 0.9, W, H * 0.83);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  }
}

function drawVillage(ctx, W, H, time, palette) {
  sky(ctx, W, H, palette.top || '#101b2a', palette.bottom || '#28394d');
  stars(ctx, W, H, time, '#e5efff', 60, 67, 0.42);
  moon(ctx, W * 0.2, H * 0.17, Math.min(W, H) * 0.05, '#f1e6c9');
  hills(ctx, W, H, H * 0.46, '#18262c', H * 0.05, 3);
  // Houses in perspective.
  ctx.fillStyle = '#1a1817';
  ctx.fillRect(W * 0.04, H * 0.38, W * 0.26, H * 0.38);
  ctx.fillRect(W * 0.7, H * 0.42, W * 0.28, H * 0.34);
  ctx.beginPath();
  ctx.moveTo(0, H * 0.4); ctx.lineTo(W * 0.17, H * 0.28); ctx.lineTo(W * 0.34, H * 0.4); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W * 0.66, H * 0.44); ctx.lineTo(W * 0.84, H * 0.3); ctx.lineTo(W * 1.02, H * 0.44); ctx.closePath(); ctx.fill();
  // Doorway lanterns.
  const lanterns = [[0.16, 0.56], [0.78, 0.58], [0.4, 0.48], [0.6, 0.5]];
  for (let i = 0; i < lanterns.length; i++) {
    const x = W * lanterns[i][0], y = H * lanterns[i][1];
    const sway = Math.sin(time * 1.2 + i * 1.7) * 4;
    glow(ctx, x + sway, y, Math.min(W, H) * 0.12, palette.lantern || '#ff9a55', 0.35);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(x, y - H * 0.1); ctx.lineTo(x + sway, y); ctx.stroke();
    ctx.fillStyle = palette.lantern || '#ff9a55';
    ctx.beginPath(); ctx.ellipse(x + sway, y, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Street steps.
  ctx.fillStyle = '#2a2a2c';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(W * (0.28 + i * 0.015), H * (0.62 + i * 0.055), W * 0.44 - i * W * 0.03, H * 0.05);
  }
  // Shrine gate silhouette.
  ctx.fillStyle = '#3a2520';
  ctx.fillRect(W * 0.42, H * 0.18, W * 0.02, H * 0.34);
  ctx.fillRect(W * 0.56, H * 0.18, W * 0.02, H * 0.34);
  ctx.fillRect(W * 0.38, H * 0.18, W * 0.24, H * 0.03);
  ctx.fillRect(W * 0.36, H * 0.24, W * 0.28, H * 0.025);
  // Mist + drifting paper ash.
  fog(ctx, W, H, H * 0.76, '#a6bfc4', 0.22, time, 6);
  if (palette.snow) snow(ctx, W, H, time, 60, 29);
  else dust(ctx, W, H, time, 'rgba(255,210,160,0.4)', 26, 55);
}

function drawOffice(ctx, W, H, time, palette) {
  sky(ctx, W, H, palette.top || '#0c1c2a', palette.bottom || '#152c3c');
  // Window skyline.
  ctx.save();
  ctx.beginPath(); ctx.rect(W * 0.05, H * 0.08, W * 0.9, H * 0.48); ctx.clip();
  sky(ctx, W, H, '#10283a', '#e0a46b');
  const rand = mulberry32(123);
  for (let i = 0; i < 16; i++) {
    const bw = W * (0.04 + rand() * 0.06);
    const bh = H * (0.12 + rand() * 0.26);
    const x = W * 0.05 + i * W * 0.058;
    ctx.fillStyle = 'rgba(8,20,30,0.88)';
    ctx.fillRect(x, H * 0.56 - bh, bw, bh);
    for (let k = 0; k < 6; k++) {
      if (rand() > 0.5) {
        ctx.fillStyle = 'rgba(255,210,130,0.75)';
        ctx.fillRect(x + bw * (0.12 + (k % 3) * 0.28), H * 0.56 - bh + (k * 0.16 + 0.08) * bh, bw * 0.13, bw * 0.09);
      }
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#2b4c5c'; ctx.lineWidth = Math.max(4, W * 0.007);
  ctx.strokeRect(W * 0.05, H * 0.08, W * 0.9, H * 0.48);
  ctx.beginPath(); ctx.moveTo(W * 0.38, H * 0.08); ctx.lineTo(W * 0.38, H * 0.56);
  ctx.moveTo(W * 0.65, H * 0.08); ctx.lineTo(W * 0.65, H * 0.56); ctx.stroke();
  // Desk row.
  ctx.fillStyle = '#1c2d36';
  ctx.fillRect(0, H * 0.66, W, H * 0.08);
  ctx.fillStyle = '#13222a';
  ctx.fillRect(0, H * 0.74, W, H * 0.26);
  // Monitors.
  for (let i = 0; i < 3; i++) {
    const x = W * (0.12 + i * 0.28), y = H * 0.52;
    const flicker = 0.7 + 0.3 * Math.sin(time * 2 + i * 1.9);
    glow(ctx, x + W * 0.09, y + H * 0.08, W * 0.13, palette.accent || '#5ee0d0', 0.22 * flicker);
    ctx.fillStyle = '#0a1b22'; ctx.fillRect(x, y, W * 0.18, H * 0.14);
    ctx.fillStyle = `rgba(94,224,208,${0.5 * flicker})`;
    ctx.fillRect(x + 8, y + 8, W * 0.14, H * 0.015);
    ctx.fillRect(x + 8, y + 20, W * 0.1, H * 0.012);
    ctx.fillRect(x + 8, y + 30, W * 0.12, H * 0.012);
    ctx.fillStyle = '#1e333c'; ctx.fillRect(x + W * 0.08, y + H * 0.14, W * 0.02, H * 0.04);
  }
  // Sticky notes on glass.
  const notes = ['#ffd166', '#ef8a8a', '#8ee3c8', '#f2b880', '#a6c8ff'];
  const rand2 = mulberry32(88);
  for (let i = 0; i < 10; i++) {
    const x = W * (0.08 + rand2() * 0.5), y = H * (0.1 + rand2() * 0.3);
    ctx.save(); ctx.translate(x, y); ctx.rotate((rand2() - 0.5) * 0.35);
    ctx.fillStyle = notes[i % notes.length]; ctx.globalAlpha = 0.85;
    ctx.fillRect(0, 0, W * 0.028, H * 0.036);
    ctx.restore();
  }
  dust(ctx, W, H, time, 'rgba(255,230,180,0.35)', 18, 42);
}

function drawLoft(ctx, W, H, time, palette) {
  sky(ctx, W, H, palette.top || '#1d1924', palette.bottom || '#2c2030');
  // Cozy wall.
  ctx.fillStyle = '#2a2130'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let y = 0; y < H; y += H * 0.12) ctx.fillRect(0, y, W, 2);
  // Window.
  const wx = W * 0.62, wy = H * 0.1, ww = W * 0.28, wh = H * 0.42;
  windowPane(ctx, wx, wy, ww, wh, '#3d2d3a', '#10192a');
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  stars(ctx, W, H, time, '#e8eeff', 30, 15, 0.5);
  moon(ctx, wx + ww * 0.7, wy + wh * 0.25, Math.min(W, H) * 0.035, '#f4e8c8');
  ctx.restore();
  // Sofa.
  ctx.fillStyle = '#4b3a5c';
  ctx.beginPath();
  ctx.roundRect(W * 0.08, H * 0.62, W * 0.4, H * 0.2, 18);
  ctx.fill();
  ctx.fillStyle = '#5e4a72';
  ctx.beginPath(); ctx.roundRect(W * 0.1, H * 0.55, W * 0.12, H * 0.16, 12); ctx.fill();
  ctx.beginPath(); ctx.roundRect(W * 0.34, H * 0.55, W * 0.12, H * 0.16, 12); ctx.fill();
  // Cat tree.
  ctx.fillStyle = '#8b6b4f';
  ctx.fillRect(W * 0.82, H * 0.66, W * 0.02, H * 0.18);
  ctx.fillRect(W * 0.76, H * 0.56, W * 0.14, H * 0.025);
  ctx.fillRect(W * 0.72, H * 0.42, W * 0.12, H * 0.022);
  ctx.beginPath(); ctx.ellipse(W * 0.78, H * 0.42, W * 0.055, H * 0.03, 0, 0, Math.PI * 2); ctx.fill();
  // Scattered toys and bowl.
  glow(ctx, W * 0.3, H * 0.86, W * 0.12, palette.accent || '#ffcf87', 0.22);
  ctx.fillStyle = '#e0b070';
  ctx.beginPath(); ctx.ellipse(W * 0.3, H * 0.88, W * 0.035, H * 0.02, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d76c7a';
  circle(ctx, W * 0.55, H * 0.87, Math.min(W, H) * 0.025);
  // Hanging lamp glow.
  glow(ctx, W * 0.5, H * 0.08, Math.min(W, H) * 0.28, '#ffd18a', 0.3);
  ctx.fillStyle = '#f0c080';
  ctx.beginPath(); ctx.moveTo(W * 0.47, H * 0.1); ctx.lineTo(W * 0.53, H * 0.1); ctx.lineTo(W * 0.51, H * 0.04); ctx.lineTo(W * 0.49, H * 0.04); ctx.closePath(); ctx.fill();
  dust(ctx, W, H, time, 'rgba(255,220,160,0.35)', 24, 22);
}

function drawManor(ctx, W, H, time, palette) {
  sky(ctx, W, H, palette.top || '#0d1522', palette.bottom || '#182233');
  // Wood paneled walls.
  ctx.fillStyle = '#2a2020'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < W; x += W * 0.06) ctx.fillRect(x, 0, 2, H);
  // Tall windows with falling snow.
  for (let i = 0; i < 3; i++) {
    const x = W * (0.1 + i * 0.29), y = H * 0.08, w = W * 0.15, h = H * 0.55;
    ctx.fillStyle = '#0c1a2c'; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    snow(ctx, x + w, y + h, time, 22, 40 + i);
    hills(ctx, W, H, y + h * 0.82, 'rgba(200,220,240,0.35)', 10, 4 + i);
    ctx.restore();
    ctx.strokeStyle = '#4d3a2c'; ctx.lineWidth = Math.max(3, W * 0.004);
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h * 0.36); ctx.lineTo(x + w, y + h * 0.36);
    ctx.moveTo(x, y + h * 0.68); ctx.lineTo(x + w, y + h * 0.68); ctx.stroke();
  }
  // Fireplace.
  ctx.fillStyle = '#30262a';
  ctx.fillRect(W * 0.72, H * 0.46, W * 0.2, H * 0.34);
  ctx.fillStyle = '#07080b';
  ctx.beginPath(); ctx.roundRect(W * 0.74, H * 0.56, W * 0.16, H * 0.22, 10); ctx.fill();
  const flick = 0.75 + 0.25 * Math.sin(time * 5.2) * Math.sin(time * 2.7 + 1);
  glow(ctx, W * 0.82, H * 0.67, W * 0.2 * flick, '#ff9c4a', 0.55);
  embers(ctx, W * 0.16, H * 0.3, time, '#ffb066', 22, 61);
  // Mantle portrait + chandelier.
  ctx.fillStyle = '#3d2c22';
  ctx.fillRect(W * 0.72, H * 0.4, W * 0.2, H * 0.04);
  ctx.fillStyle = '#1c1414'; ctx.fillRect(W * 0.78, H * 0.25, W * 0.08, H * 0.12);
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 5; ctx.strokeRect(W * 0.78, H * 0.25, W * 0.08, H * 0.12);
  glow(ctx, W * 0.5, H * 0.02, Math.min(W, H) * 0.22, '#ffe0a0', 0.25);
  ctx.strokeStyle = '#c8a76a'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const x = W * (0.44 + i * 0.03);
    ctx.beginPath(); ctx.moveTo(W * 0.5, 0); ctx.lineTo(x, H * 0.1); ctx.stroke();
    ctx.fillStyle = '#ffe6b0'; circle(ctx, x, H * 0.11, 4);
  }
}

function drawPortal(ctx, W, H, time, palette) {
  sky(ctx, W, H, '#170d2b', '#2b1550');
  // Multiverse rings.
  const cx = W * 0.5, cy = H * 0.42;
  const colors = ['#ff6ad5', '#6ae4ff', '#ffe36a', '#9d7bff', '#6affb0'];
  for (let i = 0; i < 5; i++) {
    const rad = Math.min(W, H) * (0.12 + i * 0.055);
    const rot = time * (0.25 + i * 0.07) * (i % 2 ? -1 : 1);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = colors[i];
    ctx.globalAlpha = 0.5 + 0.25 * Math.sin(time * 2 + i);
    ctx.lineWidth = Math.max(3, Math.min(W, H) * 0.008);
    ctx.beginPath();
    ctx.ellipse(0, 0, rad, rad * (0.42 + 0.08 * Math.sin(time + i)), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  glow(ctx, cx, cy, Math.min(W, H) * 0.32, '#b98cff', 0.35);
  stars(ctx, W, H, time, '#ffe9ff', 80, 4, 0.85);
  // Floating fish/cat silhouettes.
  const rand = mulberry32(7);
  for (let i = 0; i < 8; i++) {
    const x = W * (0.1 + rand() * 0.8);
    const y = H * (0.15 + rand() * 0.55);
    const s = 8 + rand() * 8;
    ctx.save(); ctx.translate(x + Math.sin(time * 0.6 + i) * 12, y + Math.cos(time * 0.5 + i) * 8); ctx.rotate(Math.sin(time + i) * 0.1);
    ctx.fillStyle = 'rgba(255,240,255,0.55)';
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s * 1.5, -s * 0.45); ctx.lineTo(-s * 1.5, s * 0.45); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Floor grid.
  ctx.strokeStyle = 'rgba(255,120,230,0.18)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    const y = H * (0.68 + i * 0.045);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(W * 0.5 + i * W * 0.09, H * 0.68); ctx.lineTo(W * 0.5 + i * W * 0.2, H); ctx.stroke();
  }
}

function drawRoad(ctx, W, H, time, palette) {
  sky(ctx, W, H, palette.top || '#1c2c40', palette.bottom || '#c78b63');
  stars(ctx, W, H, time, '#eef4ff', 35, 54, 0.35);
  hills(ctx, W, H, H * 0.52, '#24384a', H * 0.05, 2);
  hills(ctx, W, H, H * 0.62, '#1b2c3a', H * 0.04, 6);
  // Road perspective.
  ctx.fillStyle = '#1a2228';
  ctx.beginPath();
  ctx.moveTo(W * 0.38, H * 0.62); ctx.lineTo(W * 0.62, H * 0.62); ctx.lineTo(W * 0.9, H); ctx.lineTo(W * 0.1, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.5)'; ctx.lineWidth = 4; ctx.setLineDash([18, 22]);
  ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.64); ctx.lineTo(W * 0.5, H); ctx.stroke(); ctx.setLineDash([]);
  // Street lamps.
  for (let i = 0; i < 4; i++) {
    const x = W * (0.18 + i * 0.21), y = H * (0.58 + i * 0.02), h = H * (0.18 + i * 0.03);
    ctx.strokeStyle = '#0e1418'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
    glow(ctx, x, y - h, h * 0.45, '#ffc678', 0.35);
    ctx.fillStyle = '#ffd08a'; circle(ctx, x, y - h, 5);
  }
}

function drawScene(ctx, W, H, sceneKey, scenes, time, theme) {
  const scene = (scenes && scenes[sceneKey]) || { type: 'abstract' };
  const p = Object.assign({}, theme && theme.palette ? theme.palette : {}, scene.palette || {});
  const type = scene.type || 'abstract';
  switch (type) {
    case 'orchard': drawOrchard(ctx, W, H, time, p, scene.variant); break;
    case 'greenhouse': drawGreenhouse(ctx, W, H, time, p); break;
    case 'room': drawRoom(ctx, W, H, time, p); break;
    case 'station': drawStation(ctx, W, H, time, p); break;
    case 'forest': drawForest(ctx, W, H, time, p, scene.variant); break;
    case 'village': drawVillage(ctx, W, H, time, p); break;
    case 'office': drawOffice(ctx, W, H, time, p); break;
    case 'loft': drawLoft(ctx, W, H, time, p); break;
    case 'manor': drawManor(ctx, W, H, time, p); break;
    case 'portal': drawPortal(ctx, W, H, time, p); break;
    case 'road': drawRoad(ctx, W, H, time, p); break;
    default: {
      sky(ctx, W, H, p.top || '#101a2a', p.bottom || '#263a52');
      stars(ctx, W, H, time, '#e6f0ff', 90, 9, 0.7);
      fog(ctx, W, H, H * 0.7, '#8fb0c8', 0.2, time, 2);
    }
  }
  vignette(ctx, W, H, 0.4);
  // Tint overlay for mood.
  if (scene.tint) {
    ctx.fillStyle = scene.tint;
    ctx.globalAlpha = 0.14;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
}

function drawPortrait(ctx, W, H, character, expression, time, layout = {}) {
  if (!character) return;
  const mobile = W / H < 0.82;
  const S = layout.S || (mobile ? Math.min(W * 0.72, H * 0.44) : Math.min(H * 0.52, W * 0.30));
  const cx = layout.cx !== undefined ? layout.cx : (mobile ? W * 0.52 : W * 0.74);
  const baseY = layout.baseY !== undefined ? layout.baseY : (mobile ? H * 0.60 : H * 0.70);
  const breath = Math.sin(time * 1.25) * S * 0.006;
  const blinkPhase = (time * 0.22 + (character.seed || 0)) % 1;
  const blink = blinkPhase > 0.96 ? 0.14 : 1;
  const hair = character.hair || '#2b303b';
  const hair2 = character.hair2 || '#4b5567';
  const skin = character.skin || '#f0cdb8';
  const skinShade = character.skinShade || '#d8a58e';
  const cloth = character.cloth || '#31495a';
  const cloth2 = character.cloth2 || '#1c2b36';
  const accent = character.accent || '#e8b04a';
  const eyeColor = character.eye || '#4a382c';
  ctx.save();
  // Glow halo behind figure.
  const halo = ctx.createRadialGradient(cx, baseY - S * 0.5, S * 0.05, cx, baseY - S * 0.5, S * 0.72);
  halo.addColorStop(0, accent);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = halo;
  ctx.fillRect(cx - S, baseY - S * 1.2, S * 2, S * 1.5);
  ctx.globalAlpha = 1;

  ctx.translate(cx, baseY + breath);
  const u = S / 140;
  ctx.scale(u, u);

  // Back hair for long/bob styles.
  const style = character.style || 'short';
  ctx.fillStyle = hair2;
  if (style === 'long') {
    ctx.beginPath();
    ctx.moveTo(-34, -92);
    ctx.bezierCurveTo(-52, -62, -48, 14, -40, 42);
    ctx.lineTo(40, 42);
    ctx.bezierCurveTo(48, 14, 52, -62, 34, -92);
    ctx.closePath(); ctx.fill();
  } else if (style === 'bob') {
    ctx.beginPath();
    ctx.ellipse(0, -72, 39, 46, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'bun') {
    ctx.beginPath(); ctx.arc(0, -116, 16, 0, Math.PI * 2); ctx.fill();
  }
  // Torso / coat.
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.moveTo(-52, 58);
  ctx.bezierCurveTo(-50, 8, -32, -8, -20, -14);
  ctx.lineTo(20, -14);
  ctx.bezierCurveTo(32, -8, 50, 8, 52, 58);
  ctx.closePath(); ctx.fill();
  // Inner shirt.
  ctx.fillStyle = cloth2;
  ctx.beginPath();
  ctx.moveTo(-14, -12); ctx.lineTo(0, 22); ctx.lineTo(14, -12); ctx.closePath(); ctx.fill();
  // Collar.
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.moveTo(-16, -14); ctx.lineTo(-4, 2); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(16, -14); ctx.lineTo(4, 2); ctx.lineTo(10, 10); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  // Neck.
  ctx.fillStyle = skinShade;
  ctx.beginPath(); ctx.roundRect(-9, -30, 18, 22, 6); ctx.fill();
  // Ears.
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(-27, -77, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(27, -77, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Face.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, -78, 27, 33, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hair cap and bangs.
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.moveTo(-29, -80);
  ctx.bezierCurveTo(-30, -112, -10, -118, 0, -118);
  ctx.bezierCurveTo(12, -118, 31, -112, 29, -80);
  ctx.bezierCurveTo(18, -92, 10, -97, 2, -91);
  ctx.bezierCurveTo(-4, -98, -16, -99, -29, -80);
  ctx.closePath(); ctx.fill();
  if (style === 'long') {
    ctx.beginPath();
    ctx.moveTo(-30, -90); ctx.bezierCurveTo(-40, -68, -38, -36, -30, -24);
    ctx.bezierCurveTo(-22, -44, -24, -72, -30, -90); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(30, -90); ctx.bezierCurveTo(40, -68, 38, -36, 30, -24);
    ctx.bezierCurveTo(22, -44, 24, -72, 30, -90); ctx.fill();
  } else if (style === 'messy') {
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 8 - 4, -108);
      ctx.lineTo(i * 8 + 2, -124 - (i % 2 ? 5 : 0));
      ctx.lineTo(i * 8 + 6, -108);
      ctx.closePath(); ctx.fill();
    }
  } else if (style === 'cap') {
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.ellipse(0, -108, 31, 14, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-31, -108, 50, 5);
  } else if (style === 'cat') {
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.moveTo(-24, -106); ctx.lineTo(-30, -132); ctx.lineTo(-8, -114); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24, -106); ctx.lineTo(30, -132); ctx.lineTo(8, -114); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3b7c4';
    ctx.beginPath(); ctx.moveTo(-22, -109); ctx.lineTo(-25, -125); ctx.lineTo(-12, -115); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(22, -109); ctx.lineTo(25, -125); ctx.lineTo(12, -115); ctx.closePath(); ctx.fill();
  }
  // Highlight strand.
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-16, -109); ctx.quadraticCurveTo(0, -116, 16, -108); ctx.stroke();
  // Eyebrows.
  ctx.strokeStyle = hair;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  const browTilt = expression === 'angry' ? 3 : expression === 'sad' ? -3 : 0;
  ctx.beginPath(); ctx.moveTo(-18, -88 + browTilt); ctx.lineTo(-6, -90 - browTilt * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -88 + browTilt); ctx.lineTo(6, -90 - browTilt * 0.4); ctx.stroke();
  // Eyes.
  const eyeY = -79;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 11, eyeY);
    ctx.scale(1, blink);
    ctx.fillStyle = '#fffaf5';
    ctx.beginPath(); ctx.ellipse(0, 0, 7.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = eyeColor;
    ctx.beginPath(); ctx.ellipse(side * -0.6, 0.4, 3.7, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1414';
    ctx.beginPath(); ctx.ellipse(side * -0.6, 0.4, 1.8, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(side * -0.6 - 1.4, -1.6, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a2020'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-7, -0.5); ctx.quadraticCurveTo(0, -6, 7, -0.5); ctx.stroke();
    ctx.restore();
  }
  // Nose + mouth.
  ctx.strokeStyle = 'rgba(120,75,65,0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, -74); ctx.lineTo(-1.5, -69); ctx.stroke();
  ctx.strokeStyle = '#9a4e52';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (expression === 'smile') ctx.arc(0, -63, 6, 0.15, Math.PI - 0.15);
  else if (expression === 'sad') ctx.arc(0, -57, 6, Math.PI + 0.2, Math.PI * 2 - 0.2);
  else if (expression === 'shock') { ctx.ellipse(0, -61, 3.2, 4.2, 0, 0, Math.PI * 2); ctx.stroke(); }
  else if (expression === 'angry') { ctx.moveTo(-5, -61); ctx.lineTo(5, -63); ctx.stroke(); }
  else { ctx.moveTo(-5, -61); ctx.quadraticCurveTo(0, -60, 5, -61); ctx.stroke(); }
  // Blush.
  if (expression === 'smile' || character.blush) {
    ctx.fillStyle = 'rgba(235,120,120,0.2)';
    ctx.beginPath(); ctx.ellipse(-17, -67, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(17, -67, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Accessories.
  if (character.accessory === 'glasses') {
    ctx.strokeStyle = character.glassColor || '#d7b56f';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(-20, -85, 14, 11, 4); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(6, -85, 14, 11, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -80); ctx.lineTo(6, -80); ctx.stroke();
  } else if (character.accessory === 'clip') {
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.roundRect(-27, -101, 12, 5, 2); ctx.fill();
  } else if (character.accessory === 'scarf') {
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.roundRect(-24, -32, 48, 16, 8); ctx.fill();
    ctx.beginPath(); ctx.roundRect(10, -24, 12, 34, 5); ctx.fill();
  } else if (character.accessory === 'tie') {
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(4, -10); ctx.lineTo(6, 18); ctx.lineTo(0, 26); ctx.lineTo(-6, 18); ctx.closePath(); ctx.fill();
  } else if (character.accessory === 'pin') {
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(22, -2, 4, 0, Math.PI * 2); ctx.fill();
  } else if (character.accessory === 'cat_ear') {
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(26, -108, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawPortraitCard(canvas, character, options = {}) {
  if (!canvas || !character) return false;
  const W = 360, H = 420;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const accent = character.accent || '#e8b45a';
  const locked = !!options.locked;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, locked ? '#151d25' : '#172532');
  bg.addColorStop(1, '#070b10');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const halo = ctx.createRadialGradient(W / 2, H * 0.42, 12, W / 2, H * 0.42, 190);
  halo.addColorStop(0, locked ? 'rgba(130,145,160,0.35)' : accent);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = locked ? 0.25 : 0.34; ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H); ctx.restore();
  // Procedural grid and corner marks.
  ctx.strokeStyle = locked ? 'rgba(130,145,160,0.10)' : 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let x = 30; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x, H - 18); ctx.stroke(); }
  for (let y = 30; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(W - 18, y); ctx.stroke(); }
  ctx.save();
  if (locked && 'filter' in ctx) ctx.filter = 'grayscale(1) brightness(0.42)';
  drawPortrait(ctx, W, H, character, options.expression || character.defaultFace || 'calm', options.time || 0, { S: 170, cx: W / 2, baseY: H * 0.77 });
  ctx.restore();
  if (locked) {
    ctx.fillStyle = 'rgba(5,9,14,0.52)'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.strokeStyle = 'rgba(205,214,222,0.62)'; ctx.fillStyle = 'rgba(205,214,222,0.62)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.43, 23, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(W / 2 - 32, H * 0.43, 64, 50, 8); ctx.fill();
    ctx.fillStyle = 'rgba(8,13,19,0.9)'; ctx.beginPath(); ctx.arc(W / 2, H * 0.43 + 22, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(W / 2 - 2.5, H * 0.43 + 24, 5, 14);
    ctx.restore();
  }
  ctx.strokeStyle = locked ? 'rgba(120,132,144,0.55)' : accent; ctx.lineWidth = 4; ctx.strokeRect(8, 8, W - 16, H - 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.strokeRect(16, 16, W - 32, H - 32);
  return true;
}

export function drawAchievementBadge(canvas, options = {}) {
  if (!canvas) return false;
  const W = 180, H = 180;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const id = options.id || 'first_clear';
  const unlocked = !!options.unlocked;
  const palettes = {
    first_clear: ['#e8b45a', '#8a5a1f'],
    all_endings: ['#8fd9cf', '#2d7a76'],
    collection_100: ['#f28fb0', '#8a3b5c']
  };
  const [accent, deep] = palettes[id] || palettes.first_clear;
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, unlocked ? deep : '#1a222c');
  bg.addColorStop(1, '#070b10');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const halo = ctx.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, 84);
  halo.addColorStop(0, unlocked ? accent : 'rgba(120,132,144,0.3)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = unlocked ? 0.55 : 0.22; ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H); ctx.restore();
  // Medallion rings.
  ctx.strokeStyle = unlocked ? accent : '#5a6570'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 66, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = unlocked ? 'rgba(255,255,255,0.35)' : 'rgba(150,160,170,0.25)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 56, 0, Math.PI * 2); ctx.stroke();
  // Procedural emblem.
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.fillStyle = unlocked ? accent : '#66717c';
  ctx.strokeStyle = unlocked ? '#fff7e8' : '#8a949e';
  ctx.lineWidth = 2;
  if (id === 'first_clear') {
    // Open book with bookmark.
    ctx.beginPath();
    ctx.moveTo(-38, -22); ctx.quadraticCurveTo(-18, -32, 0, -18); ctx.quadraticCurveTo(18, -32, 38, -22);
    ctx.lineTo(38, 26); ctx.quadraticCurveTo(18, 16, 0, 30); ctx.quadraticCurveTo(-18, 16, -38, 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = unlocked ? deep : '#3c464f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 30); ctx.stroke();
    ctx.fillStyle = unlocked ? '#fff7e8' : '#aab4bd';
    ctx.beginPath(); ctx.moveTo(18, -31); ctx.lineTo(30, -26); ctx.lineTo(30, 4); ctx.lineTo(24, -1); ctx.lineTo(18, 5); ctx.closePath(); ctx.fill();
  } else if (id === 'all_endings') {
    // Five-point star with orbit dots.
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 38 : 17;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = unlocked ? '#fff7e8' : '#aab4bd';
    for (const [x, y] of [[-48, 26], [47, 24], [0, -48]]) { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
  } else {
    // Diamond gem with ribbon chevrons.
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(36, -8); ctx.lineTo(0, 42); ctx.lineTo(-36, -8); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = unlocked ? deep : '#3c464f';
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(19, -7); ctx.lineTo(0, 22); ctx.lineTo(-19, -7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = unlocked ? '#fff7e8' : '#aab4bd'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-15, -5); ctx.lineTo(-4, 7); ctx.lineTo(17, -16); ctx.stroke();
  }
  ctx.restore();
  if (!unlocked) {
    ctx.fillStyle = 'rgba(5,9,14,0.44)'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(210,218,225,0.65)'; ctx.fillStyle = 'rgba(210,218,225,0.65)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W / 2, H / 2 - 6, 17, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(W / 2 - 25, H / 2 - 6, 50, 38, 6); ctx.fill();
    ctx.fillStyle = 'rgba(8,13,19,0.9)'; ctx.beginPath(); ctx.arc(W / 2, H / 2 + 10, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(W / 2 - 2, H / 2 + 12, 4, 10);
  }
  ctx.strokeStyle = unlocked ? accent : 'rgba(120,132,144,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(6, 6, W - 12, H - 12);
  return true;
}

export function createArt(canvas, story) {
  const ctx = canvas.getContext('2d');
  let cssW = 960, cssH = 540, dpr = 1;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    cssW = Math.max(320, Math.round(rect.width || canvas.clientWidth || window.innerWidth || 960));
    cssH = Math.max(240, Math.round(rect.height || canvas.clientHeight || window.innerHeight || 540));
    dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const pw = Math.round(cssW * dpr), ph = Math.round(cssH * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
  }
  function render(options = {}) {
    const time = options.time || 0;
    const sceneKey = options.scene || (story.theme && story.theme.titleScene) || '';
    const character = options.portrait ? (story.characters || {})[options.portrait] : null;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    drawScene(ctx, cssW, cssH, sceneKey, story.scenes || {}, time, story.theme || {});
    if (character) drawPortrait(ctx, cssW, cssH, character, options.expression || 'calm', time);
    ctx.restore();
  }
  resize();
  return { resize, render, size: () => ({ w: cssW, h: cssH, dpr }) };
}
