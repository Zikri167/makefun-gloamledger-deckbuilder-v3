// Combat and run engine. Pure logic, no DOM: the browser renders it,
// the headless bot hammers it across hundreds of seeds.
import { makeRng } from './rng.js';
import { CARD_BY_ID, DRAFTABLE, cardDef, starterDeck } from './cards.js';
import { ENEMY_BY_ID, NORMAL_POOL, ELITE_POOL, BOSS_BY_ACT } from './enemies.js';
import { RELICS } from './relics.js';
import { genActMap, nodeById, reachableFrom } from './mapgen.js';

let uid = 1;
export const inst = (id, up = false) => ({ uid: uid++, id, up, retainedTurns: 0 });

export function newRun(seedText) {
  const seed = String(seedText || 'ashledger');
  const rng = makeRng(seed);
  const run = {
    seed, rng, act: 1, floor: 0, hp: 90, maxHp: 90, gold: 99,
    deck: starterDeck().map((id) => inst(id)),
    relics: ['brass-abacus'], potions: ['ember-tonic'],
    map: genActMap(rng, 1), currentNode: null, visited: [],
    screen: 'map', combat: null, reward: null, shop: null, event: null,
    stats: { fights: 0, kills: 0, cardsPlayed: 0, goldEarned: 0, turns: 0 },
    log: [], dead: false, won: false, featherUsed: false, ascension: 0,
  };
  return run;
}
export const hasRelic = (run, id) => run.relics.includes(id);
function gainGold(run, n) {
  const total = Math.round(n * (hasRelic(run, 'toll-coin') && n > 0 ? 1.25 : 1));
  run.gold += total; if (total > 0) run.stats.goldEarned += total;
  return total;
}
function randomRelic(run) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}
export function draftChoices(run, count) {
  const n = count || (hasRelic(run, 'gilded-seal') ? 4 : 3);
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const roll = run.rng.next();
    const rarity = roll < 0.58 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const pool = DRAFTABLE.filter((c) => c.rarity === rarity && !out.includes(c.id));
    if (pool.length) out.push(run.rng.pick(pool).id);
  }
  return out;
}

export function makeEnemy(run, id, scale = 1) {
  const def = ENEMY_BY_ID[id];
  const hp = Math.round(def.hp * scale * run.rng.next() * 0.12 + def.hp * scale * 0.94);
  return {
    uid: uid++, id, name: def.name, art: def.art, palette: def.palette, tier: def.tier,
    hp, maxHp: hp, block: 0, pattern: def.pattern, step: run.rng.int(0, def.pattern.length - 1),
    statuses: {}, strength: 0, phase: 1, flavor: def.flavor,
  };
}
export function intentOf(enemy) { return enemy.pattern[enemy.step % enemy.pattern.length]; }
export function intentPerHit(enemy, it = intentOf(enemy)) {
  let n = Math.ceil(((it.n || 0) + (enemy.strength || 0)) * 0.68);
  if (enemy.statuses.dimmed) n = Math.floor(n * 0.75);
  return Math.max(0, n);
}
export function intentDamage(run, enemy) {
  const it = intentOf(enemy);
  if (it.kind !== 'attack' && it.kind !== 'multi') return 0;
  return intentPerHit(enemy) * (it.hits || 1);
}

export function startCombat(run, nodeType) {
  const scale = (0.8 + (run.act - 1) * 0.3) * (1 + run.floor * 0.022);
  let ids = [];
  if (nodeType === 'boss') ids = [BOSS_BY_ACT[run.act - 1]];
  else if (nodeType === 'elite') ids = [run.rng.pick(ELITE_POOL)];
  else {
    const count = run.floor < 3 ? run.rng.int(1, 2) : run.act === 1 ? 2 : run.rng.int(2, 3);
    for (let i = 0; i < count; i++) ids.push(run.rng.pick(NORMAL_POOL));
  }
  const c = {
    nodeType, enemies: ids.map((id) => makeEnemy(run, id, nodeType === 'boss' ? 0.85 : scale)),
    drawPile: run.rng.shuffle(run.deck.map((d) => ({ ...d }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: hasRelic(run, 'ember-pocket') ? 8 : 0,
    cinder: hasRelic(run, 'brass-abacus') ? 1 : 0, heat: 2,
    forecast: [], turn: 0, powers: {}, ember: 0, pops: [], over: false,
    firstAttackDone: false, debuffReflected: false, phoenixUsed: false,
  };
  c.forecast = [heatPhase(c.heat), heatPhase(clampHeat(c.heat - 2)), heatPhase(clampHeat(c.heat - 4))];
  if (hasRelic(run, 'cracked-bell')) for (const e of c.enemies) e.statuses.brittle = 1;
  run.combat = c; run.screen = 'combat'; run.stats.fights++;
  startPlayerTurn(run, true);
  return c;
}
export const clampHeat = (h) => Math.max(0, Math.min(10, h));
export function heatPhase(heat) { return heat >= 6 ? 'FURNACE' : heat >= 3 ? 'KINDLED' : 'EBB'; }
export function attackBonus(run) {
  const c = run.combat; if (!c) return 0;
  let bonus = c.ember;
  if (c.heat >= 6) bonus += 3 + (hasRelic(run, 'furnace-heart-relic') ? 3 : 0);
  else if (c.heat >= 3) bonus += 1;
  return bonus;
}
function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = run.rng.shuffle(c.discardPile); c.discardPile = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function startPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++; run.stats.turns++;
  c.block = first ? c.block : Math.floor(c.block / 2);
  c.energy = c.maxEnergy + (c.powers.dominion ? 1 : 0);
  c.firstAttackDone = false;
  if (!first) {
    c.heat = clampHeat(c.heat - 2 - (hasRelic(run, 'lantern-of-ebb') ? 2 : 0));
    if (c.heat >= 8 && !c.powers.saint) damagePlayer(run, 3, 'Furnace burn');
  }
  c.forecast = [heatPhase(c.heat), heatPhase(clampHeat(c.heat - 2)), heatPhase(clampHeat(c.heat - 4))];
  if (c.turn > 24) { // the ledger closes: no fight can stall forever
    for (const e of c.enemies.filter((x) => !x.dead)) damageEnemy(run, e, (c.turn - 24) * 4, { pierce: true, noBrittle: true });
    if (c.enemies.every((e) => e.dead)) { finishCombat(run); return; }
  }
  drawCards(run, 5 + (c.powers.choir ? 1 : 0) + (first && hasRelic(run, 'ashen-quill') ? 1 : 0));
  for (const card of c.hand) if (card.retainedTurns > 0) card.retainedTurns++;
}
function addStatus(target, kind, n) { target.statuses[kind] = (target.statuses[kind] || 0) + n; }
function pop(c, where, text, kind) { c.pops.push({ where, text, kind, id: uid++ }); }

export function damageEnemy(run, enemy, raw, opts = {}) {
  const c = run.combat;
  let dmg = raw;
  if (enemy.statuses.brittle && !opts.noBrittle) dmg = Math.floor(dmg * 1.5);
  if (enemy.statuses.marked) dmg += 2 + (hasRelic(run, 'auditors-eye') ? 3 : 0);
  let dealt = dmg;
  if (!opts.pierce && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed; dealt = dmg - absorbed;
  }
  enemy.hp -= dealt;
  pop(c, 'enemy:' + enemy.uid, dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? 'dmg' : 'block');
  if (enemy.hp <= 0 && !enemy.dead) { enemy.dead = true; run.stats.kills++; pop(c, 'enemy:' + enemy.uid, 'AUDITED ✓', 'kill'); }
  checkBossPhase(run, enemy);
  return dealt;
}
function checkBossPhase(run, enemy) {
  if (enemy.tier !== 'boss' || enemy.dead) return;
  const frac = enemy.hp / enemy.maxHp;
  const phase = frac <= 0.33 ? 3 : frac <= 0.66 ? 2 : 1;
  if (phase > enemy.phase) {
    enemy.phase = phase; enemy.strength += 3; enemy.block += 20;
    pop(run.combat, 'enemy:' + enemy.uid, `PHASE ${phase}!`, 'phase');
    run.log.push(`${enemy.name} enters phase ${phase}.`);
  }
}
export function damagePlayer(run, raw, source = '') {
  const c = run.combat;
  if (!Number.isFinite(raw)) raw = 0;
  let dmg = raw;
  if (c && c.block > 0) { const absorbed = Math.min(c.block, dmg); c.block -= absorbed; dmg -= absorbed; }
  run.hp -= dmg;
  if (c) pop(c, 'player', dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? 'hurt' : 'block');
  if (run.hp <= 0) {
    if (c && c.powers.phoenix && !c.phoenixUsed) {
      c.phoenixUsed = true; run.hp = Math.ceil(run.maxHp * 0.3);
      pop(c, 'player', 'PHOENIX!', 'phase'); return dmg;
    }
    if (hasRelic(run, 'phoenix-feather') && !run.featherUsed) {
      run.featherUsed = true; run.hp = Math.ceil(run.maxHp * 0.5);
      if (c) pop(c, 'player', 'FEATHER!', 'phase');
      return dmg;
    }
    run.hp = 0; run.dead = true; run.screen = 'gameover';
  }
  return dmg;
}

export function canPlay(run, cardInst) {
  const c = run.combat; if (!c || c.over) return false;
  return cardDef(cardInst).cost <= c.energy;
}
export function playCard(run, cardUid, targetUid) {
  const c = run.combat; if (!c || c.over || run.dead) return { ok: false, why: 'no combat' };
  const idx = c.hand.findIndex((h) => h.uid === cardUid);
  if (idx < 0) return { ok: false, why: 'not in hand' };
  const cardInst = c.hand[idx];
  const def = cardDef(cardInst);
  if (def.cost > c.energy) return { ok: false, why: 'energy' };
  const living = c.enemies.filter((e) => !e.dead);
  let target = living.find((e) => e.uid === targetUid) || living[0];
  if (def.target === 'enemy' && !target) return { ok: false, why: 'no target' };
  c.energy -= def.cost;
  c.hand.splice(idx, 1);
  run.stats.cardsPlayed++;
  const fx = def.fx;
  if (def.type === 'attack') {
    if (c.powers.stoke) c.heat = clampHeat(c.heat + 1);
    if (!c.firstAttackDone && hasRelic(run, 'furnace-bellows')) c.heat = clampHeat(c.heat + 2);
    c.firstAttackDone = true;
  }
  if (fx.heat) c.heat = clampHeat(c.heat + fx.heat);
  if (fx.cinder) c.cinder = Math.min(hasRelic(run, 'ember-pocket') ? 7 : 5, c.cinder + fx.cinder);
  if (fx.energy) c.energy += fx.energy;
  if (fx.selfDmg) damagePlayer(run, fx.selfDmg, def.name);
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); pop(c, 'player', `+${fx.heal} HP`, 'heal'); }
  if (fx.gold) { const g = gainGold(run, fx.gold); pop(c, 'player', `+${g} GOLD`, 'gold'); }
  if (fx.power) {
    c.powers[fx.power] = (c.powers[fx.power] || 0) + 1;
    if (fx.power === 'ember') c.ember += 1;
    if (fx.power === 'dominion') c.ember += 2;
    pop(c, 'player', def.name.toUpperCase(), 'phase');
  }
  if (fx.heatToBlock) { c.block += c.heat * fx.heatToBlock; pop(c, 'player', `+${c.heat * fx.heatToBlock} BLOCK`, 'block'); c.heat = 0; }
  if (fx.doubleBlock) { c.block *= 2; pop(c, 'player', 'BLOCK ×2', 'block'); }
  if (fx.blockPerPower) c.block += fx.blockPerPower * Math.max(1, Object.keys(c.powers).length);
  if (fx.block) { c.block += fx.block; pop(c, 'player', `+${fx.block} BLOCK`, 'block'); }
  // Damage shapes: single, all, random multi-hit, status-scaling.
  const bonus = def.type === 'attack' ? attackBonus(run) : 0;
  const hit = (enemy, base) => {
    let dmg = base + bonus;
    if (fx.bonusBrittle && enemy.statuses.brittle) dmg += fx.bonusBrittle;
    if (fx.doubleScorched && enemy.statuses.scorched) dmg *= 2;
    if (cardInst.retainedTurns > 0 && fx.retainBonus) dmg += fx.retainBonus * cardInst.retainedTurns;
    const dealt = damageEnemy(run, enemy, dmg, { pierce: !!fx.pierce });
    if (fx.blockFromDmg) c.block += dealt;
    return dealt;
  };
  if (fx.dmgPerStatus && target) {
    const stacks = Object.values(target.statuses).reduce((a, b) => a + b, 0);
    hit(target, Math.max(4, stacks * fx.dmgPerStatus));
  } else if (fx.dmg) {
    let base = fx.dmg;
    if (fx.perCinder) base += fx.perCinder * c.cinder;
    if (fx.spendCinder) c.cinder = 0;
    if (fx.randomHits) {
      for (let i = 0; i < (fx.hits || 1); i++) {
        const pool = c.enemies.filter((e) => !e.dead);
        if (!pool.length) break;
        hit(run.rng.pick(pool), base);
      }
    } else if (def.target === 'all') {
      for (const e of c.enemies.filter((e) => !e.dead)) for (let i = 0; i < (fx.hits || 1); i++) if (!e.dead) hit(e, base);
    } else if (target) {
      for (let i = 0; i < (fx.hits || 1); i++) if (!target.dead) hit(target, base);
    }
  }
  if (fx.status && target && !target.dead) { addStatus(target, fx.status[0], fx.status[1]); pop(c, 'enemy:' + target.uid, `${fx.status[0].toUpperCase()} +${fx.status[1]}`, 'status'); }
  if (fx.statusAll) for (const e of c.enemies.filter((e) => !e.dead)) addStatus(e, fx.statusAll[0], fx.statusAll[1]);
  if (fx.statusAll2) for (const e of c.enemies.filter((e) => !e.dead)) for (const [k, n] of fx.statusAll2) addStatus(e, k, n);
  if (fx.discardRandom && c.hand.length) {
    const i = run.rng.int(0, c.hand.length - 1);
    c.discardPile.push(c.hand.splice(i, 1)[0]);
  }
  if (fx.draw) drawCards(run, fx.draw);
  cardInst.retainedTurns = 0;
  if (fx.exhaust || def.type === 'power') c.exhaustPile.push(cardInst);
  else c.discardPile.push(cardInst);
  c.forecast = [heatPhase(c.heat), heatPhase(clampHeat(c.heat - 2)), heatPhase(clampHeat(c.heat - 4))];
  if (c.enemies.every((e) => e.dead)) finishCombat(run);
  return { ok: true };
}

export function endTurn(run) {
  const c = run.combat; if (!c || c.over) return;
  // Retain-keyword cards stay in hand; the Iron Bookmark also keeps one more.
  let bookmarkUsed = false;
  const keptHand = [];
  for (const card of c.hand) {
    if (cardDef(card).fx.retain) keptHand.push(card);
    else if (hasRelic(run, 'iron-bookmark') && !bookmarkUsed) { bookmarkUsed = true; keptHand.push(card); }
    else c.discardPile.push(card);
  }
  c.hand = keptHand;
  enemyPhase(run);
  if (!run.dead && !c.over) startPlayerTurn(run);
}
function enemyPhase(run) {
  const c = run.combat;
  for (const e of c.enemies) {
    if (e.dead || run.dead) continue;
    if (e.statuses.scorched) {
      e.hp -= e.statuses.scorched;
      pop(c, 'enemy:' + e.uid, `🔥-${e.statuses.scorched}`, 'dmg');
      e.statuses.scorched = Math.max(0, e.statuses.scorched - 1);
      if (e.hp <= 0) { e.dead = true; run.stats.kills++; continue; }
    }
    const it = intentOf(e);
    e.step++;
    if (it.kind === 'attack' || it.kind === 'multi') {
      const n = intentPerHit(e, it);
      for (let i = 0; i < (it.hits || 1); i++) damagePlayer(run, n, e.name);
    } else if (it.kind === 'block') { e.block += it.n; pop(c, 'enemy:' + e.uid, `+${it.n} BLOCK`, 'block'); }
    else if (it.kind === 'buff') { e.strength += it.n; pop(c, 'enemy:' + e.uid, `STR +${it.n}`, 'status'); }
    else if (it.kind === 'heal') { e.hp = Math.min(e.maxHp, e.hp + it.n); pop(c, 'enemy:' + e.uid, `+${it.n} HP`, 'heal'); }
    else if (it.kind === 'debuff') {
      if (hasRelic(run, 'soot-mirror') && !c.debuffReflected) {
        c.debuffReflected = true; addStatus(e, 'scorched', 3);
        pop(c, 'enemy:' + e.uid, 'REFLECTED!', 'status');
      } else {
        // Player-side hexes bite as lost block / burn / marked damage.
        if (it.status === 'dimmed') { c.energy = Math.max(0, c.energy - 0); c.heat = clampHeat(c.heat - 2); pop(c, 'player', 'DIMMED: HEAT -2', 'status'); }
        else if (it.status === 'brittle') { c.block = Math.floor(c.block / 2); pop(c, 'player', 'BRITTLE: BLOCK HALVED', 'status'); }
        else if (it.status === 'marked') { damagePlayer(run, 4, 'Marked'); pop(c, 'player', 'MARKED', 'status'); }
        else if (it.status === 'scorched') { damagePlayer(run, it.n * 2, 'Scorched'); }
      }
    } else if (it.kind === 'summon') {
      e.summons = (e.summons || 0) + 1;
      if (e.summons <= 2 && c.enemies.filter((x) => !x.dead).length < 4) {
        const minion = makeEnemy(run, it.id, 1);
        c.enemies.push(minion);
        pop(c, 'enemy:' + minion.uid, 'SUMMONED!', 'phase');
      }
    } else if (it.kind === 'charge') pop(c, 'enemy:' + e.uid, 'CHARGING…', 'phase');
    for (const k of ['brittle', 'dimmed', 'marked']) if (e.statuses[k]) e.statuses[k] = Math.max(0, e.statuses[k] - 1);
  }
  if (c.enemies.every((e) => e.dead) && !run.dead) finishCombat(run);
}
function finishCombat(run) {
  const c = run.combat; if (!c || c.over) return;
  c.over = true;
  const gold = gainGold(run, c.nodeType === 'boss' ? 90 : c.nodeType === 'elite' ? 45 : run.rng.int(14, 26));
  run.hp = Math.min(run.maxHp, run.hp + 5 + (hasRelic(run, 'moonwater-flask') ? 4 : 0)); // auditor's rations
  const reward = { gold, cards: draftChoices(run), relic: null, nodeType: c.nodeType };
  if (c.nodeType === 'elite' || c.nodeType === 'boss') {
    reward.relic = randomRelic(run);
    if (reward.relic) run.relics.push(reward.relic);
    if (c.nodeType === 'elite' && hasRelic(run, 'star-chart')) gainGold(run, 40);
  }
  run.reward = reward;
  run.screen = 'reward';
}
export function takeRewardCard(run, cardId) {
  if (cardId) run.deck.push(inst(cardId));
  run.reward = null;
  advanceAfterNode(run);
}
function advanceAfterNode(run) {
  const node = nodeById(run.map, run.currentNode);
  if (node && node.type === 'boss') {
    if (run.act >= 2) { run.won = true; run.screen = 'victory'; return; }
    run.act = 2; run.floor = 0; run.currentNode = null; run.visited = [];
    run.map = genActMap(run.rng, 2);
    run.hp = Math.min(run.maxHp, run.hp + 20);
    run.screen = 'map'; return;
  }
  run.screen = 'map';
}

export function enterNode(run, nodeId) {
  const allowed = reachableFrom(run.map, run.currentNode);
  if (!allowed.includes(nodeId)) return { ok: false, why: 'not reachable' };
  const node = nodeById(run.map, nodeId);
  run.currentNode = nodeId; run.visited.push(nodeId); run.floor = node.row + 1 + (run.act - 1) * 9;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(run, node.type);
  else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'shop') { run.shop = makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'treasure') {
    const relic = randomRelic(run);
    if (relic) run.relics.push(relic);
    const gold = gainGold(run, run.rng.int(30, 55));
    run.reward = { gold, cards: [], relic, nodeType: 'treasure' };
    run.screen = 'reward';
  } else if (node.type === 'event') { run.event = makeEvent(run); run.screen = 'event'; }
  return { ok: true, node };
}
function makeShop(run) {
  return {
    cards: draftChoices(run, 4).map((id) => ({ id, price: CARD_BY_ID[id].rarity === 'rare' ? 150 : CARD_BY_ID[id].rarity === 'uncommon' ? 95 : 55 })),
    relic: randomRelic(run), relicPrice: 160, removePrice: 75, removed: false,
  };
}
export function buyCard(run, index) {
  const item = run.shop?.cards[index];
  if (!item || run.gold < item.price) return false;
  run.gold -= item.price; run.deck.push(inst(item.id));
  run.shop.cards.splice(index, 1); return true;
}
export function buyRelic(run) {
  if (!run.shop?.relic || run.gold < run.shop.relicPrice) return false;
  run.gold -= run.shop.relicPrice; run.relics.push(run.shop.relic); run.shop.relic = null; return true;
}
export function removeCardAtShop(run, deckUid) {
  if (!run.shop || run.shop.removed || run.gold < run.shop.removePrice) return false;
  const i = run.deck.findIndex((d) => d.uid === deckUid);
  if (i < 0) return false;
  run.gold -= run.shop.removePrice; run.deck.splice(i, 1); run.shop.removed = true; return true;
}
export function leaveShop(run) { run.shop = null; run.screen = 'map'; }
export function restHeal(run) {
  run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * 0.3));
  if (hasRelic(run, 'quiet-margin')) { const c = run.deck.find((d) => !d.up); if (c) c.up = true; }
  run.screen = 'map';
}
export function restUpgrade(run, deckUid) {
  const card = run.deck.find((d) => d.uid === deckUid && !d.up);
  if (!card) return false;
  card.up = true; run.screen = 'map'; return true;
}
const EVENTS = [
  { id: 'flooded-vault', title: 'The Flooded Vault', text: 'A vault door sighs open under black water. Something glitters; something else breathes.',
    choices: [{ label: 'Dive for the glitter (+60 Gold, -8 HP)', fx: { gold: 60, hp: -8 } }, { label: 'Seal it and walk on (heal 10)', fx: { hp: 10 } }] },
  { id: 'starving-choir', title: 'The Starving Choir', text: 'Soot singers offer a verse they cannot afford to keep.',
    choices: [{ label: 'Trade 40 Gold for a rare card', fx: { gold: -40, rareCard: 1 } }, { label: 'Listen, then leave (draw of fate: +1 Cinder relic luck)', fx: { gold: 15 } }] },
  { id: 'ember-shrine', title: 'Ember Shrine', text: 'A shrine of banked coals. The margin note reads: burn a page, gain a rule.',
    choices: [{ label: 'Burn a random card, gain a relic', fx: { burnCard: 1, relic: 1 } }, { label: 'Warm your hands (heal 14)', fx: { hp: 14 } }] },
  { id: 'toll-ghost', title: 'The Toll Ghost', text: 'It holds out a palm of river-light. Exact change, it whispers.',
    choices: [{ label: 'Pay 30 Gold, upgrade 2 cards', fx: { gold: -30, upgrade: 2 } }, { label: 'Refuse. It tolls you instead (-10 HP, +35 Gold)', fx: { hp: -10, gold: 35 } }] },
];
function makeEvent(run) { return run.rng.pick(EVENTS); }
export function chooseEvent(run, index) {
  const ev = run.event; if (!ev) return;
  const fx = ev.choices[index].fx;
  if (fx.gold) { if (fx.gold > 0) gainGold(run, fx.gold); else run.gold = Math.max(0, run.gold + fx.gold); }
  if (fx.hp) { if (fx.hp > 0) run.hp = Math.min(run.maxHp, run.hp + fx.hp); else { run.hp += fx.hp; if (run.hp <= 0) { run.hp = 0; run.dead = true; run.screen = 'gameover'; } } }
  if (fx.rareCard) { const pool = DRAFTABLE.filter((c) => c.rarity === 'rare'); run.deck.push(inst(run.rng.pick(pool).id)); }
  if (fx.burnCard && run.deck.length > 5) run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
  if (fx.relic) { const r = randomRelic(run); if (r) run.relics.push(r); }
  if (fx.upgrade) { let n = fx.upgrade; for (const d of run.deck) { if (n && !d.up) { d.up = true; n--; } } }
  run.event = null;
  if (!run.dead) run.screen = 'map';
}
export function serializeRun(run) {
  const { rng, ...rest } = run;
  return JSON.stringify({ ...rest, rngState: rng.state() });
}
