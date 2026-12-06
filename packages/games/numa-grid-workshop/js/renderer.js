import { conflictsFor } from './solver.js';

const TAU = Math.PI * 2;
const REGION_COLORS = ['#e9f0e7', '#f5ead6', '#e4edf0', '#efe6df', '#e8e3ee', '#edf0d9', '#e0ede6', '#f0e2d8', '#e4e6ef'];

export class BoardRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.dpr = 1; this.width = 720; this.height = 720; this.pad = 10;
    this.particles = [];
    this.shake = 0; this.frame = 0; this.level = null;
    this.resize();
  }
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(200, rect.width || 600); this.height = Math.max(200, rect.height || 600);
    this.dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    const w = Math.round(this.width * this.dpr), h = Math.round(this.height * this.dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
  }
  cellFromClient(clientX, clientY) {
    if (!this.level) return -1;
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    if (x < this.pad || y < this.pad || x >= this.width - this.pad || y >= this.height - this.pad) return -1;
    const n = this.level.size, cell = (this.width - this.pad * 2) / n;
    const c = Math.floor((x - this.pad) / cell), r = Math.floor((y - this.pad) / cell);
    return r >= 0 && c >= 0 && r < n && c < n ? r * n + c : -1;
  }
  burst(index, color = '#247b69', count = 12) {
    if (!this.level || index < 0) return;
    const n = this.level.size, side = (this.width - this.pad * 2) / n;
    const x = this.pad + (index % n + .5) * side, y = this.pad + (Math.floor(index / n) + .5) * side;
    for (let i = 0; i < count && this.particles.length < 90; i++) {
      const angle = (i / count) * TAU + index * .37, speed = 24 + (i % 5) * 8;
      this.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 18, life: .45 + (i % 3) * .09, max: .62, color, size: 1.4 + i % 3 });
    }
    this.shake = Math.min(5, this.shake + 2.4);
  }
  update(dt) {
    this.frame++;
    this.shake = Math.max(0, this.shake - dt * 18);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 65 * dt; p.vx *= .985;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }
  draw(view) {
    this.level = view.level;
    const ctx = this.ctx, w = this.width, h = this.height;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#faf6eb'; ctx.fillRect(0, 0, w, h);
    if (!view.level) return;
    const shakeX = this.shake ? Math.sin(this.frame * 2.17) * this.shake : 0;
    const shakeY = this.shake ? Math.cos(this.frame * 1.73) * this.shake * .55 : 0;
    ctx.save(); ctx.translate(shakeX, shakeY);
    const n = view.level.size, cells = n * n, regions = view.level.regions;
    const board = w - this.pad * 2, side = board / n;
    const grid = view.grid || view.level.givens;
    const selected = view.selected ?? -1;
    const sr = Math.floor(selected / n), sc = selected % n;
    // Paper grain is deterministic, subtle and asset-free.
    ctx.fillStyle = 'rgba(36,54,75,.025)';
    for (let i = 0; i < 100; i++) ctx.fillRect((i * 83) % w, (i * 47) % h, 1, 1);
    if (view.mode === 'editor') {
      for (let i = 0; i < cells; i++) {
        ctx.fillStyle = REGION_COLORS[regions[i] % REGION_COLORS.length];
        ctx.fillRect(this.pad + (i % n) * side, this.pad + Math.floor(i / n) * side, side, side);
      }
    }
    if (selected >= 0 && selected < cells) {
      for (let i = 0; i < cells; i++) {
        const r = Math.floor(i / n), c = i % n;
        if (r === sr || c === sc || regions[i] === regions[selected]) {
          ctx.fillStyle = r === sr && c === sc ? 'rgba(214,155,60,.23)' : 'rgba(36,123,105,.075)';
          ctx.fillRect(this.pad + c * side, this.pad + r * side, side, side);
        }
      }
      const value = grid[selected];
      if (value) for (let i = 0; i < cells; i++) if (i !== selected && grid[i] === value) {
        ctx.fillStyle = 'rgba(214,155,60,.14)';
        ctx.fillRect(this.pad + (i % n) * side, this.pad + Math.floor(i / n) * side, side, side);
      }
    }
    const conflicts = new Set();
    if (view.mode !== 'editor') {
      for (let i = 0; i < cells; i++) if (grid[i]) {
        const linked = conflictsFor(grid, regions, n, i);
        if (linked.length) { conflicts.add(i); linked.forEach((x) => conflicts.add(x)); }
      }
      for (const i of view.wrong || []) conflicts.add(i);
    }
    for (const i of conflicts) {
      ctx.fillStyle = 'rgba(183,78,66,.16)';
      ctx.fillRect(this.pad + (i % n) * side, this.pad + Math.floor(i / n) * side, side, side);
    }
    // Fine cell lattice.
    ctx.strokeStyle = 'rgba(36,54,75,.17)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k <= n; k++) {
      const p = this.pad + k * side;
      ctx.moveTo(this.pad, p); ctx.lineTo(this.pad + board, p);
      ctx.moveTo(p, this.pad); ctx.lineTo(p, this.pad + board);
    }
    ctx.stroke();
    // Region boundaries are derived exclusively from the flat region schema.
    ctx.strokeStyle = view.mode === 'editor' ? '#247b69' : '#24364b'; ctx.lineWidth = Math.max(2, side * .045); ctx.lineCap = 'square';
    ctx.beginPath();
    for (let i = 0; i < cells; i++) {
      const r = Math.floor(i / n), c = i % n, x = this.pad + c * side, y = this.pad + r * side;
      if (r === 0 || regions[i - n] !== regions[i]) { ctx.moveTo(x, y); ctx.lineTo(x + side, y); }
      if (c === 0 || regions[i - 1] !== regions[i]) { ctx.moveTo(x, y); ctx.lineTo(x, y + side); }
      if (r === n - 1 || regions[i + n] !== regions[i]) { ctx.moveTo(x, y + side); ctx.lineTo(x + side, y + side); }
      if (c === n - 1 || regions[i + 1] !== regions[i]) { ctx.moveTo(x + side, y); ctx.lineTo(x + side, y + side); }
    }
    ctx.stroke();
    // Values and N-candidate notes.
    const noteCols = n === 4 ? 2 : 3, noteRows = Math.ceil(n / noteCols);
    for (let i = 0; i < cells; i++) {
      const x = this.pad + (i % n) * side, y = this.pad + Math.floor(i / n) * side;
      const value = grid[i], given = !!view.level.givens[i];
      if (value) {
        const fading = view.editor?.dragging?.from === i && view.editor.dragging.active;
        ctx.globalAlpha = fading ? .25 : 1;
        ctx.fillStyle = conflicts.has(i) ? '#b74e42' : given ? '#24364b' : '#247b69';
        ctx.font = `${given ? 700 : 600} ${side * .53}px Georgia,"Songti SC",serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(value), x + side / 2, y + side * .52);
        ctx.globalAlpha = 1;
        if (given) { ctx.fillStyle = '#d69b3c'; ctx.beginPath(); ctx.arc(x + side * .79, y + side * .21, Math.max(1.3, side * .025), 0, TAU); ctx.fill(); }
      } else if (view.mode !== 'editor' && view.notes?.[i]?.size) {
        ctx.fillStyle = '#4f706a'; ctx.font = `${side * .16}px ui-monospace,monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (const digit of view.notes[i]) {
          const k = digit - 1, nx = k % noteCols, ny = Math.floor(k / noteCols);
          ctx.fillText(String(digit), x + (nx + .5) * side / noteCols, y + (ny + .55) * side / noteRows);
        }
      }
      if (view.mode === 'editor') {
        ctx.fillStyle = 'rgba(36,54,75,.38)'; ctx.font = `${Math.max(7, side * .11)}px ui-monospace,monospace`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(String(regions[i] + 1), x + 4, y + 3);
      }
    }
    if (selected >= 0 && selected < cells) {
      const x = this.pad + sc * side, y = this.pad + sr * side;
      ctx.strokeStyle = '#d69b3c'; ctx.lineWidth = Math.max(2, side * .04);
      ctx.strokeRect(x + 2, y + 2, side - 4, side - 4);
      ctx.fillStyle = '#d69b3c'; ctx.fillRect(x + side * .38, y - 1, side * .24, 3);
    }
    const drag = view.editor?.dragging;
    if (drag?.active && drag.to >= 0 && drag.to < cells) {
      const x = this.pad + (drag.to % n) * side, y = this.pad + Math.floor(drag.to / n) * side;
      ctx.strokeStyle = grid[drag.to] ? '#b74e42' : '#247b69'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
      ctx.strokeRect(x + 5, y + 5, side - 10, side - 10); ctx.setLineDash([]);
      if (!grid[drag.to]) {
        ctx.fillStyle = 'rgba(36,123,105,.65)'; ctx.font = `600 ${side * .48}px Georgia,serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(grid[drag.from]), x + side / 2, y + side / 2);
      }
    }
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();
  }
  finite() {
    return [this.shake, ...this.particles.flatMap((p) => [p.x, p.y, p.vx, p.vy, p.life])].every(Number.isFinite);
  }
}
