// Story Arcade reusable narrative engine (pure logic, no DOM / no storage).
// Data file contract: export const STORY = { id, title, start, chapters, vars, endings, nodes, ... }
// Node kinds are inferred from fields: ending > choices > branch > story.

export const ENGINE_VERSION = '1.0.0';

export function cloneVars(vars) {
  return JSON.parse(JSON.stringify(vars || {}));
}

export function freshVars(story) {
  const out = {};
  for (const [key, def] of Object.entries(story.vars || {})) {
    out[key] = typeof def.init === 'number' ? def.init : def.init;
  }
  return out;
}

export function nodeKind(node) {
  if (!node) return 'missing';
  if (Object.prototype.hasOwnProperty.call(node, 'ending')) return 'ending';
  if (Array.isArray(node.choices)) return 'choice';
  if (Array.isArray(node.branch)) return 'branch';
  return 'story';
}

export function checkCond(vars, cond) {
  if (!cond) return true;
  for (const [key, expected] of Object.entries(cond)) {
    const cur = vars ? vars[key] : undefined;
    if (expected !== null && typeof expected === 'object' && !Array.isArray(expected)) {
      if (Object.prototype.hasOwnProperty.call(expected, 'gte') && !(cur >= expected.gte)) return false;
      if (Object.prototype.hasOwnProperty.call(expected, 'gt') && !(cur > expected.gt)) return false;
      if (Object.prototype.hasOwnProperty.call(expected, 'lte') && !(cur <= expected.lte)) return false;
      if (Object.prototype.hasOwnProperty.call(expected, 'lt') && !(cur < expected.lt)) return false;
      if (Object.prototype.hasOwnProperty.call(expected, 'eq') && cur !== expected.eq) return false;
      if (Object.prototype.hasOwnProperty.call(expected, 'ne') && cur === expected.ne) return false;
      if (Object.prototype.hasOwnProperty.call(expected, 'in') && !expected.in.includes(cur)) return false;
    } else if (Array.isArray(expected)) {
      if (!expected.includes(cur)) return false;
    } else if (cur !== expected) {
      return false;
    }
  }
  return true;
}

export function collectCondVars(cond, out = new Set()) {
  if (!cond || typeof cond !== 'object') return out;
  for (const key of Object.keys(cond)) out.add(key);
  return out;
}

export function applyEffects(vars, effect, varDefs) {
  if (!effect) return vars;
  for (const [key, value] of Object.entries(effect)) {
    const def = varDefs && varDefs[key];
    if (!def) continue;
    let next;
    if (typeof value === 'number' && typeof vars[key] === 'number') {
      next = vars[key] + value;
    } else {
      next = value;
    }
    if (typeof next === 'number') {
      const min = typeof def.min === 'number' ? def.min : -999;
      const max = typeof def.max === 'number' ? def.max : 999;
      next = Math.max(min, Math.min(max, next));
    }
    vars[key] = next;
  }
  return vars;
}

export function nodeEdges(node) {
  const kind = nodeKind(node);
  if (kind === 'ending' || kind === 'missing') return [];
  if (kind === 'choice') {
    return (node.choices || []).map((choice, index) => ({
      kind: 'choice', index, to: choice.next, req: choice.req || null, eff: choice.eff || null, text: choice.t
    }));
  }
  if (kind === 'branch') {
    const edges = (node.branch || []).map((rule, index) => ({
      kind: 'cond', index, to: rule.next, req: rule.if || rule.cond || null
    }));
    if (node.else) edges.push({ kind: 'else', index: -1, to: node.else, req: null });
    return edges;
  }
  return node.next ? [{ kind: 'next', to: node.next, req: null }] : [];
}

function simEnter(story, nodeId, vars) {
  let id = nodeId;
  let visited = 0;
  const varDefs = story.vars || {};
  while (true) {
    if (++visited > 100) throw new Error(`分支跳转超过上限: ${nodeId}`);
    const node = story.nodes[id];
    if (!node) throw new Error(`节点不存在: ${id}`);
    if (node.fx) applyEffects(vars, node.fx, varDefs);
    const kind = nodeKind(node);
    if (kind === 'branch') {
      let target = node.else;
      for (const rule of node.branch) {
        if (checkCond(vars, rule.if || rule.cond)) { target = rule.next; break; }
      }
      if (!target) throw new Error(`条件节点缺少出口: ${id}`);
      id = target;
      continue;
    }
    if (kind === 'ending') {
      return { nodeId: id, kind, node, vars, ended: true, endingId: node.ending };
    }
    return { nodeId: id, kind, node, vars, ended: false, endingId: null };
  }
}

export function freshState(story) {
  const vars = freshVars(story);
  const entry = simEnter(story, story.start, vars);
  return {
    nodeId: entry.nodeId,
    vars: entry.vars,
    depth: 1,
    chapter: entry.node.ch || 1,
    day: entry.node.day || null,
    ended: entry.ended,
    endingId: entry.endingId
  };
}

export function enterNode(story, state, nodeId) {
  const entry = simEnter(story, nodeId, state.vars);
  state.nodeId = entry.nodeId;
  state.depth = (state.depth || 0) + 1;
  state.chapter = entry.node.ch || state.chapter || 1;
  if (entry.node.day !== undefined) state.day = entry.node.day;
  state.ended = entry.ended;
  state.endingId = entry.endingId;
  return entry;
}

export function availableChoices(story, node, vars) {
  if (nodeKind(node) !== 'choice') return [];
  return node.choices.map((choice, index) => ({ choice, index })).filter(item => checkCond(vars, item.choice.req));
}

export function choose(story, state, index) {
  if (state.ended) return { ok: false, reason: 'ended' };
  const node = story.nodes[state.nodeId];
  if (nodeKind(node) !== 'choice') return { ok: false, reason: 'not-choice' };
  const choice = node.choices[index];
  if (!choice) return { ok: false, reason: 'missing' };
  if (!checkCond(state.vars, choice.req)) return { ok: false, reason: 'locked' };
  if (choice.eff) applyEffects(state.vars, choice.eff, story.vars);
  const entry = enterNode(story, state, choice.next);
  return { ok: true, choice, choiceIndex: index, entry };
}

export function advance(story, state) {
  if (state.ended) return { ok: false, reason: 'ended' };
  const node = story.nodes[state.nodeId];
  const kind = nodeKind(node);
  if (kind === 'choice') return { ok: false, reason: 'choice' };
  if (kind !== 'story' || !node.next) return { ok: false, reason: 'no-next' };
  const entry = enterNode(story, state, node.next);
  return { ok: true, entry };
}

function varKey(vars) {
  const keys = Object.keys(vars).sort();
  return keys.map(k => `${k}:${String(vars[k])}`).join('|');
}

function conditionVarsOfStory(story) {
  const used = new Set();
  for (const node of Object.values(story.nodes || {})) {
    if (Array.isArray(node.choices)) {
      for (const choice of node.choices) if (choice && choice.req) collectCondVars(choice.req, used);
    }
    if (Array.isArray(node.branch)) {
      for (const rule of node.branch) {
        if (rule && (rule.if || rule.cond)) collectCondVars(rule.if || rule.cond, used);
      }
    }
    if (node.req) collectCondVars(node.req, used);
  }
  return used;
}

export function analyzeGraph(story) {
  const nodes = story.nodes || {};
  const ids = Object.keys(nodes);
  const start = story.start;
  const errors = [];
  const warnings = [];
  const missingTargets = [];
  const badNodes = [];
  const deadEnds = [];
  const fakeBranches = [];

  if (!nodes[start]) errors.push(`起始节点不存在: ${start}`);

  // Shape / references / branch quality.
  const adjacency = new Map();
  const reverse = new Map();
  for (const id of ids) { adjacency.set(id, []); reverse.set(id, []); }
  for (const id of ids) {
    const node = nodes[id];
    const kind = nodeKind(node);
    if (kind !== 'branch') {
      if (typeof node.t !== 'string' || !node.t.trim()) badNodes.push(`${id} 缺少文本`);
    }
    const edges = nodeEdges(node);
    for (const edge of edges) {
      if (!edge.to || !nodes[edge.to]) {
        missingTargets.push(`${id} -> ${String(edge.to)}`);
        errors.push(`节点 ${id} 指向不存在的节点 ${String(edge.to)}`);
      } else {
        adjacency.get(id).push(edge.to);
        reverse.get(edge.to).push(id);
      }
    }
    if (kind !== 'ending' && edges.length === 0) deadEnds.push(id);
    if (kind === 'choice') {
      if (!Array.isArray(node.choices) || node.choices.length < 2) fakeBranches.push(`${id} 选项少于 2 个`);
      const seen = new Set();
      for (const choice of node.choices || []) {
        if (!choice || typeof choice.t !== 'string' || !choice.t.trim()) fakeBranches.push(`${id} 存在空选项`);
        if (!choice || !choice.next) fakeBranches.push(`${id} 选项缺少目标`);
        if (choice && seen.has(choice.next)) fakeBranches.push(`${id} 多个选项指向同一节点 ${choice.next}`);
        if (choice && choice.next) seen.add(choice.next);
      }
      const targetTexts = new Map();
      for (const choice of node.choices || []) {
        if (!choice || !choice.next) continue;
        const target = nodes[choice.next];
        if (!target) continue;
        const text = String(target.t || '').trim();
        if (targetTexts.has(text) && targetTexts.get(text) !== choice.next) {
          fakeBranches.push(`${id} 存在同文本假分支: ${targetTexts.get(text)} / ${choice.next}`);
        }
        targetTexts.set(text, choice.next);
      }
    }
    if (kind === 'branch') {
      if (!node.else) errors.push(`条件节点 ${id} 缺少 else 出口`);
      if (!Array.isArray(node.branch) || node.branch.length === 0) errors.push(`条件节点 ${id} 条件为空`);
    }
    if (kind === 'ending') {
      if (!node.ending) errors.push(`结局节点 ${id} 缺少 ending 字段`);
    }
    // Validate effects / conditions against declared vars.
    for (const map of [node.fx]) {
      if (map) for (const key of Object.keys(map)) if (!(story.vars || {})[key]) errors.push(`节点 ${id} 效果引用未定义变量 ${key}`);
    }
    if (Array.isArray(node.choices)) {
      for (const choice of node.choices || []) {
        if (choice && choice.eff) for (const key of Object.keys(choice.eff)) {
          if (!(story.vars || {})[key]) errors.push(`节点 ${id} 选项效果引用未定义变量 ${key}`);
        }
      }
    }
  }

  // Ending definitions vs ending nodes.
  const endingDefs = Array.isArray(story.endings) ? story.endings : [];
  const defIds = new Set();
  for (const end of endingDefs) {
    if (!end || !end.id) { errors.push('结局定义缺少 id'); continue; }
    if (defIds.has(end.id)) errors.push(`结局定义重复: ${end.id}`);
    defIds.add(end.id);
  }
  const endingNodes = ids.filter(id => nodeKind(nodes[id]) === 'ending');
  for (const id of endingNodes) {
    const endingId = nodes[id].ending;
    if (!defIds.has(endingId)) errors.push(`结局节点 ${id} 引用未定义结局 ${endingId}`);
  }
  for (const end of endingDefs) {
    if (!endingNodes.some(id => nodes[id].ending === end.id)) errors.push(`结局 ${end.id} 没有对应结局节点`);
  }

  // Structural reachability from start (all edges, conditions ignored).
  const reachable = new Set();
  if (nodes[start]) {
    const stack = [start];
    reachable.add(start);
    while (stack.length) {
      const cur = stack.pop();
      for (const next of adjacency.get(cur) || []) {
        if (!reachable.has(next)) { reachable.add(next); stack.push(next); }
      }
    }
  }
  const orphans = ids.filter(id => !reachable.has(id));

  // Cycle detection + topological sort.
  const color = new Map();
  const topo = [];
  let cyclic = false;
  const cycleNodes = [];
  function dfs(u) {
    color.set(u, 1);
    for (const v of adjacency.get(u) || []) {
      const c = color.get(v) || 0;
      if (c === 1) { cyclic = true; cycleNodes.push(`${u}->${v}`); }
      else if (c === 0) dfs(v);
    }
    color.set(u, 2);
    topo.push(u);
  }
  if (nodes[start]) dfs(start);
  for (const id of ids) if (!color.has(id)) dfs(id);
  topo.reverse();

  // Longest path (all nodes / rendered nodes only).
  const NEG = -1e9;
  const distAll = new Map(ids.map(id => [id, NEG]));
  const distRendered = new Map(ids.map(id => [id, NEG]));
  if (nodes[start]) {
    distAll.set(start, 1);
    distRendered.set(start, nodeKind(nodes[start]) === 'branch' ? 0 : 1);
  }
  if (!cyclic) {
    for (const u of topo) {
      const da = distAll.get(u), dr = distRendered.get(u);
      if (da <= NEG / 2 && dr <= NEG / 2) continue;
      for (const v of adjacency.get(u) || []) {
        const weight = nodeKind(nodes[v]) === 'branch' ? 0 : 1;
        if (da > NEG / 2) distAll.set(v, Math.max(distAll.get(v), da + 1));
        if (dr > NEG / 2) distRendered.set(v, Math.max(distRendered.get(v), dr + weight));
      }
    }
  }
  let longestPath = 0, longestRenderedPath = 0;
  for (const id of endingNodes) {
    longestPath = Math.max(longestPath, distAll.get(id) || 0);
    longestRenderedPath = Math.max(longestRenderedPath, distRendered.get(id) || 0);
  }

  // State-space exploration (conditions respected) for ending reachability & dead-end states.
  const reachedEndings = new Set();
  const reachedEndingNodes = new Set();
  const stateDeadEnds = [];
  let stateCount = 0;
  let stateLimitHit = false;
  const STATE_LIMIT = 400000;
  if (nodes[start]) {
    const initVars = freshVars(story);
    let initEntry;
    try { initEntry = simEnter(story, start, initVars); } catch (error) { errors.push(String(error.message || error)); }
    if (initEntry) {
      const queue = [initEntry];
      const visited = new Set([`${initEntry.nodeId}#${varKey(initEntry.vars)}`]);
      let head = 0;
      while (head < queue.length) {
        if (stateCount >= STATE_LIMIT) { stateLimitHit = true; break; }
        const cur = queue[head++];
        stateCount++;
        const kind = cur.kind;
        if (kind === 'ending') {
          reachedEndings.add(cur.endingId);
          reachedEndingNodes.add(cur.nodeId);
          continue;
        }
        if (kind === 'story') {
          if (!cur.node.next) { stateDeadEnds.push(cur.nodeId); continue; }
          const vars = cloneVars(cur.vars);
          let entry;
          try { entry = simEnter(story, cur.node.next, vars); } catch (error) { errors.push(String(error.message || error)); continue; }
          const key = `${entry.nodeId}#${varKey(entry.vars)}`;
          if (!visited.has(key)) { visited.add(key); queue.push(entry); }
          continue;
        }
        if (kind === 'choice') {
          const available = cur.node.choices.map((choice, index) => ({ choice, index }))
            .filter(item => checkCond(cur.vars, item.choice.req));
          if (available.length === 0) { stateDeadEnds.push(cur.nodeId); continue; }
          for (const item of available) {
            const vars = cloneVars(cur.vars);
            if (item.choice.eff) applyEffects(vars, item.choice.eff, story.vars);
            let entry;
            try { entry = simEnter(story, item.choice.next, vars); } catch (error) { errors.push(String(error.message || error)); continue; }
            const key = `${entry.nodeId}#${varKey(entry.vars)}`;
            if (!visited.has(key)) { visited.add(key); queue.push(entry); }
          }
        }
      }
    }
  }

  const endingReachability = {};
  for (const end of endingDefs) endingReachability[end.id] = reachedEndings.has(end.id);
  const unreachableEndings = endingDefs.filter(end => !reachedEndings.has(end.id)).map(end => end.id);
  const unreachableEndingNodes = endingNodes.filter(id => !reachedEndingNodes.has(id));
  if (stateLimitHit) errors.push('状态空间搜索超过上限');
  for (const id of unreachableEndings) errors.push(`结局不可达: ${id}`);
  for (const id of unreachableEndingNodes) errors.push(`结局节点不可达: ${id}`);

  const hiddenVars = Object.entries(story.vars || {}).filter(([, def]) => def && def.hidden).map(([key]) => key);
  const condVars = conditionVarsOfStory(story);
  const hiddenVarsAffectingBranches = hiddenVars.filter(key => condVars.has(key));

  const choiceNodes = ids.filter(id => nodeKind(nodes[id]) === 'choice');
  const storyNodes = ids.filter(id => nodeKind(nodes[id]) === 'story');
  const branchJumpNodes = ids.filter(id => nodeKind(nodes[id]) === 'branch');
  const branchCount = choiceNodes.length;
  const nodeCount = ids.length;
  const branchRatio = nodeCount ? branchCount / nodeCount : 0;

  if (cyclic) errors.push('节点图存在环路');
  for (const id of orphans) errors.push(`孤立节点: ${id}`);
  for (const id of deadEnds) errors.push(`死路节点: ${id}`);
  for (const id of stateDeadEnds) errors.push(`条件死路: ${id}`);
  for (const msg of fakeBranches) errors.push(`假分支: ${msg}`);
  for (const msg of missingTargets) errors.push(`缺失目标: ${msg}`);

  return {
    nodeCount,
    branchCount,
    branchJumpCount: branchJumpNodes.length,
    storyCount: storyNodes.length,
    endingNodeCount: endingNodes.length,
    branchRatio,
    chapterCount: Array.isArray(story.chapters) ? story.chapters.length : 0,
    endingCount: endingDefs.length,
    hiddenVarCount: hiddenVars.length,
    hiddenVars,
    hiddenVarsAffectingBranches,
    longestPath,
    longestRenderedPath,
    reachableNodeCount: reachable.size,
    orphans,
    deadEnds,
    stateDeadEnds,
    cycles: cyclic,
    cycleNodes,
    missingTargets,
    fakeBranches,
    endingReachability,
    allEndingsReachable: unreachableEndings.length === 0 && unreachableEndingNodes.length === 0 && endingDefs.length > 0,
    unreachableEndings,
    unreachableEndingNodes,
    stateCount,
    stateLimitHit,
    errors,
    warnings
  };
}

// ── Daily challenge: deterministic UTC-date seeded variants (no Math.random) ──
export function utcToday() {
  return new Date().toISOString().slice(0, 10);
}

export function seedFromDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const err = new Error('每日挑战日期必须是 YYYY-MM-DD 的 UTC 日期');
    err.code = 'DAILY_DATE';
    throw err;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    const err = new Error('每日挑战日期不是合法的 UTC 日期');
    err.code = 'DAILY_DATE';
    throw err;
  }
  let hash = 2166136261;
  const source = `story-arcade-daily:${dateStr}`;
  for (let i = 0; i < source.length; i++) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getDailyVariant(story, dateStr = utcToday()) {
  const seed = seedFromDate(dateStr);
  const mods = Array.isArray(story.dailyMods) && story.dailyMods.length ? story.dailyMods : [];
  if (mods.length) {
    const index = seed % mods.length;
    const mod = mods[index];
    return {
      date: dateStr, seed, index,
      modifierId: mod.id || `mod-${index}`,
      label: mod.label || `今日变体 ${index + 1}`,
      desc: mod.desc || '',
      effects: mod.effects ? { ...mod.effects } : {}
    };
  }
  const visible = Object.entries(story.vars || {}).filter(([, def]) => def && !def.hidden && typeof def.init === 'number');
  const key = visible.length ? visible[0][0] : null;
  if (!key) {
    return { date: dateStr, seed, index: 0, modifierId: 'calm', label: '平稳开局', desc: '无额外初始修正', effects: {} };
  }
  const dir = (seed % 2 === 0) ? 1 : -1;
  const label = `${visible[0][1].label || key} ${dir > 0 ? '+1' : '-1'}`;
  return {
    date: dateStr, seed, index: dir > 0 ? 0 : 1,
    modifierId: dir > 0 ? 'blessed' : 'harsh',
    label: `每日变体：${label}`,
    desc: '由 UTC 日期种子决定的初始数值修正',
    effects: { [key]: dir }
  };
}

export function dailyVariantFromDate(story, dateStr) {
  return getDailyVariant(story, dateStr);
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return Object.freeze(value);
}

export function graphSnapshot(story) {
  const nodes = Object.entries(story.nodes || {}).map(([id, node]) => {
    const kind = nodeKind(node);
    const base = {
      id, type: kind, ch: node.ch ?? null, day: node.day ?? null, scene: node.scene ?? null,
      speaker: node.sp ?? '', portrait: node.p ?? '', bgm: node.bgm ?? null,
      text: node.t ?? '', fx: node.fx ? { ...node.fx } : null
    };
    if (kind === 'ending') base.ending = node.ending;
    if (kind === 'story') base.next = node.next ?? null;
    if (kind === 'choice') base.choices = (node.choices || []).map(c => ({
      text: c.t, next: c.next, req: c.req ? { ...c.req } : null, eff: c.eff ? { ...c.eff } : null
    }));
    if (kind === 'branch') {
      base.branch = (node.branch || []).map(r => ({ if: r.if || r.cond ? { ...(r.if || r.cond) } : null, next: r.next }));
      base.elseNext = node.else ?? null;
    }
    return base;
  });
  const stats = analyzeGraph(story);
  const snapshot = {
    id: story.id,
    title: story.title,
    start: story.start,
    chapters: (story.chapters || []).map(c => ({ ...c })),
    vars: JSON.parse(JSON.stringify(story.vars || {})),
    endings: (story.endings || []).map(e => ({ ...e })),
    nodes,
    stats: {
      nodeCount: stats.nodeCount,
      branchCount: stats.branchCount,
      branchJumpCount: stats.branchJumpCount,
      storyCount: stats.storyCount,
      endingCount: stats.endingCount,
      endingNodeCount: stats.endingNodeCount,
      branchRatio: stats.branchRatio,
      chapterCount: stats.chapterCount,
      longestPath: stats.longestPath,
      longestRenderedPath: stats.longestRenderedPath,
      hiddenVarsAffectingBranches: [...stats.hiddenVarsAffectingBranches],
      allEndingsReachable: stats.allEndingsReachable,
      errors: [...stats.errors]
    }
  };
  return deepFreeze(snapshot);
}

export function sanitizeSave(story, raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.game && raw.game !== story.id) return null;
  if (typeof raw.nodeId !== 'string' || !story.nodes[raw.nodeId]) return null;
  const vars = freshVars(story);
  if (raw.vars && typeof raw.vars === 'object') {
    for (const [key, def] of Object.entries(story.vars || {})) {
      if (!Object.prototype.hasOwnProperty.call(raw.vars, key)) continue;
      const value = raw.vars[key];
      if (typeof def.init === 'number') {
        if (typeof value !== 'number' || !Number.isFinite(value)) continue;
        const min = typeof def.min === 'number' ? def.min : -999;
        const max = typeof def.max === 'number' ? def.max : 999;
        vars[key] = Math.max(min, Math.min(max, value));
      } else if (typeof value === typeof def.init) {
        vars[key] = value;
      }
    }
  }
  const history = [];
  if (Array.isArray(raw.history)) {
    for (const item of raw.history.slice(-600)) {
      if (!item || !story.nodes[item.nodeId]) continue;
      const snapVars = freshVars(story);
      if (item.vars && typeof item.vars === 'object') {
        for (const [key, def] of Object.entries(story.vars || {})) {
          if (!Object.prototype.hasOwnProperty.call(item.vars, key)) continue;
          const v = item.vars[key];
          if (typeof def.init === 'number') {
            if (typeof v === 'number' && Number.isFinite(v)) {
              const min = typeof def.min === 'number' ? def.min : -999;
              const max = typeof def.max === 'number' ? def.max : 999;
              snapVars[key] = Math.max(min, Math.min(max, v));
            }
          } else if (typeof v === typeof def.init) snapVars[key] = v;
        }
      }
      const liveNode = story.nodes[item.nodeId];
      history.push({
        nodeId: item.nodeId,
        vars: snapVars,
        depth: Number.isFinite(item.depth) ? item.depth : history.length + 1,
        chapter: Number.isFinite(item.chapter) ? item.chapter : (liveNode.ch || 1),
        day: Number.isFinite(item.day) ? item.day : (liveNode.day ?? null),
        ended: !!item.ended,
        endingId: typeof item.endingId === 'string' ? item.endingId : null,
        // History text is a display-only snapshot. Rehydrate it from the live localized node so old
        // Chinese saves open cleanly in English (and vice versa) without changing save schema.
        text: typeof liveNode.t === 'string' ? liveNode.t : (typeof item.text === 'string' ? item.text : ''),
        speaker: typeof liveNode.sp === 'string' ? liveNode.sp : (typeof item.speaker === 'string' ? item.speaker : ''),
        scene: liveNode.scene || null
      });
    }
  }
  const node = story.nodes[raw.nodeId];
  const kind = nodeKind(node);
  return {
    v: 1,
    game: story.id,
    nodeId: raw.nodeId,
    vars,
    history,
    depth: Number.isFinite(raw.depth) ? raw.depth : (history.length || 1),
    chapter: Number.isFinite(raw.chapter) ? raw.chapter : (node.ch || 1),
    day: Number.isFinite(raw.day) ? raw.day : (node.day ?? null),
    ended: kind === 'ending' || !!raw.ended,
    endingId: kind === 'ending' ? node.ending : (typeof raw.endingId === 'string' ? raw.endingId : null),
    savedAt: typeof raw.savedAt === 'string' ? raw.savedAt.slice(0, 40) : '',
    score: Number.isFinite(raw.score) ? Math.floor(raw.score) : 0,
    daily: raw.daily && typeof raw.daily === 'object' && typeof raw.daily.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.daily.date)
      ? { date: raw.daily.date, seed: Number.isFinite(raw.daily.seed) ? raw.daily.seed >>> 0 : 0, modifierId: String(raw.daily.modifierId || '').slice(0, 40), label: String(raw.daily.label || '').slice(0, 80), desc: String(raw.daily.desc || '').slice(0, 160), effects: raw.daily.effects && typeof raw.daily.effects === 'object' ? { ...raw.daily.effects } : {} }
      : null
  };
}

export function chapterOf(story, chapterNumber) {
  return (story.chapters || []).find(c => Number(c.n) === Number(chapterNumber)) || null;
}

export function completionScore(story, collectedIds, currentChapter, ended) {
  const total = (story.endings || []).length || 1;
  const collected = Array.isArray(collectedIds) ? collectedIds.length : Object.keys(collectedIds || {}).length;
  return Math.max(0, Math.min(total * 100 + 100, collected * 100 + (ended ? 50 : 0) + Math.max(0, Number(currentChapter) || 0) * 5));
}

export function progressPercent(story, collectedIds, currentChapter, ended) {
  const total = Math.max(1, (story.endings || []).length);
  const collected = Array.isArray(collectedIds) ? collectedIds.length : Object.keys(collectedIds || {}).length;
  const chapters = Math.max(1, (story.chapters || []).length);
  const route = ended ? 100 : Math.min(99, Math.round(((Math.max(1, Number(currentChapter) || 1) - 1) / chapters) * 100));
  return Math.max(0, Math.min(100, Math.round((collected / total) * 50 + route * 0.5)));
}
