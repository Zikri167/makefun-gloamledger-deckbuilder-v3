// Branching route maps: two acts of flooded causeways ending at a boss.
// Every node links only to the row above it, so a route is always readable.
export const NODE_META = {
  battle: { icon: '⚔', label: 'Battle', color: '#ff9a3c' },
  elite: { icon: '☠', label: 'Elite', color: '#ff5470' },
  rest: { icon: '🔥', label: 'Rest', color: '#ffd166' },
  shop: { icon: '◉', label: 'Shop', color: '#7be0a3' },
  event: { icon: '?', label: 'Event', color: '#b8a8ff' },
  treasure: { icon: '✦', label: 'Treasure', color: '#ffe08a' },
  boss: { icon: '♛', label: 'BOSS', color: '#ff3860' },
  start: { icon: '⚓', label: 'Dock', color: '#9fd8ff' },
};
const ROWS = 8, COLS = 5;
export function genActMap(rng, act) {
  const nodes = [];
  for (let r = 0; r < ROWS; r++) {
    const count = r === 0 ? 3 : rng.int(2, 4);
    const cols = rng.shuffle([0, 1, 2, 3, 4]).slice(0, count).sort((a, b) => a - b);
    for (const c of cols) nodes.push({ id: `a${act}r${r}c${c}`, row: r, col: c, type: 'battle', next: [] });
  }
  const boss = { id: `a${act}boss`, row: ROWS, col: 2, type: 'boss', next: [] };
  nodes.push(boss);
  const byRow = (r) => nodes.filter((n) => n.row === r);
  for (let r = 0; r < ROWS; r++) {
    const above = r === ROWS - 1 ? [boss] : byRow(r + 1);
    for (const n of byRow(r)) {
      const near = above.filter((m) => Math.abs(m.col - n.col) <= 1);
      const pool = near.length ? near : above;
      const links = new Set([rng.pick(pool).id]);
      if (pool.length > 1 && rng.chance(0.55)) links.add(rng.pick(pool).id);
      n.next = [...links];
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const m of above) {
      if (!byRow(r).some((n) => n.next.includes(m.id))) {
        const below = byRow(r).slice().sort((a, b) => Math.abs(a.col - m.col) - Math.abs(b.col - m.col))[0];
        below.next.push(m.id);
      }
    }
  }
  for (const n of nodes) {
    if (n.row === 0 || n.type === 'boss') continue;
    const roll = rng.next();
    if (n.row === ROWS - 1) n.type = rng.chance(0.5) ? 'rest' : 'elite';
    else if (roll < 0.46) n.type = 'battle';
    else if (roll < 0.58) n.type = 'elite';
    else if (roll < 0.70) n.type = 'event';
    else if (roll < 0.80) n.type = 'rest';
    else if (roll < 0.90) n.type = 'shop';
    else n.type = 'treasure';
  }
  // One guaranteed treasure and one guaranteed shop per act.
  const mid = nodes.filter((n) => n.row >= 2 && n.row <= 5);
  if (mid.length > 2) { rng.pick(mid).type = 'treasure'; rng.pick(mid).type = 'shop'; }
  return { act, rows: ROWS, cols: COLS, nodes };
}
export function nodeById(map, id) { return map.nodes.find((n) => n.id === id); }
export function reachableFrom(map, currentId) {
  if (!currentId) return map.nodes.filter((n) => n.row === 0).map((n) => n.id);
  const cur = nodeById(map, currentId);
  return cur ? cur.next.slice() : [];
}
// Bot helper: is there a walk from any dock node to the boss?
export function bossReachable(map) {
  const seen = new Set(map.nodes.filter((n) => n.row === 0).map((n) => n.id));
  let grew = true;
  while (grew) {
    grew = false;
    for (const n of map.nodes) if (seen.has(n.id)) for (const id of n.next) if (!seen.has(id)) { seen.add(id); grew = true; }
  }
  return map.nodes.some((n) => n.type === 'boss' && seen.has(n.id));
}
