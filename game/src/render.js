// All screens as HTML over layered SVG. One job: turn run state into pixels.
import { cardDef, CARD_BY_ID } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { NODE_META, reachableFrom } from './mapgen.js';
import { intentOf, intentDamage, intentPerHit, heatPhase, attackBonus } from './engine.js';
import { enemyArt, captainArt, backdrop, glyphArt, TYPE_COLORS, RARITY_COLORS } from './art.js';
import { isMuted } from './audio.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STATUS_META = {
  scorched: ['🔥', 'Scorched', '#ff7a1a'], brittle: ['◇', 'Brittle', '#ffd166'],
  dimmed: ['☾', 'Dimmed', '#9fd8ff'], marked: ['◎', 'Marked', '#ff5470'],
};
export function statusChips(statuses) {
  return Object.entries(statuses || {}).filter(([, n]) => n > 0).map(([k, n]) => {
    const [icon, label, color] = STATUS_META[k] || ['•', k, '#fff'];
    return `<span class="status-chip" style="--sc:${color}" title="${label}">${icon} ${label} ${n}</span>`;
  }).join('');
}
export function cardHtml(cardInst, opts = {}) {
  const def = cardDef(cardInst);
  const typeColor = TYPE_COLORS[def.type];
  const rarity = RARITY_COLORS[def.rarity];
  const classes = ['card', 'type-' + def.type, opts.selected ? 'selected' : '', opts.disabled ? 'disabled' : '', opts.big ? 'big' : '', opts.mini ? 'mini' : ''].join(' ');
  return `<button class="${classes}" data-action="${opts.action || 'card'}" data-uid="${cardInst.uid}" data-id="${def.id}"
      style="--tc:${typeColor};--rc:${rarity};${opts.style || ''}" ${opts.disabled ? 'disabled' : ''} aria-label="${esc(def.name)}">
    <span class="card-cost">${def.cost}</span>
    <span class="card-name">${esc(def.name)}${cardInst.up ? ' +' : ''}</span>
    <span class="card-art">${glyphArt(def.glyph, typeColor)}<span class="card-art-glow"></span></span>
    <span class="card-type">${def.type.toUpperCase()} · ${def.rarity.toUpperCase()}</span>
    <span class="card-text">${esc(def.text)}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
    ${opts.price !== undefined ? `<span class="card-price">◉ ${opts.price}</span>` : ''}
  </button>`;
}
function topBar(run, extra = '') {
  return `<header class="topbar">
    <div class="brand">ASH<span>LEDGER</span></div>
    <div class="top-pill">ACT ${run.act} · FLOOR ${Math.max(1, run.floor)}</div>
    <div class="top-pill hp-pill">♥ ${run.hp}/${run.maxHp}<span class="hp-bar"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i></span></div>
    <div class="top-pill gold-pill">◉ ${run.gold} GOLD</div>
    <div class="top-pill">▤ DECK ${run.deck.length}</div>
    ${extra}
    <div class="top-actions">
      <button data-action="deck" title="View deck (D)">▤</button>
      <button data-action="help" title="Help (H)">?</button>
      <button data-action="mute" title="Mute (M)">${isMuted() ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}
function relicRow(run) {
  return `<div class="relic-row">${run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${esc(r.text)}">${glyphArt(r.glyph, '#ffd166')}<b>${esc(r.name)}</b></span>`;
  }).join('')}</div>`;
}
const INTENT_ICON = { attack: '⚔', multi: '⚔', block: '🛡', buff: '▲', debuff: '☠', summon: '✦', charge: '⚡', heal: '✚' };
function intentBubble(run, enemy) {
  const it = intentOf(enemy);
  let main = '', sub = '';
  if (it.kind === 'attack') { main = `${INTENT_ICON.attack} ${intentPerHit(enemy)}`; sub = 'ATTACK'; }
  else if (it.kind === 'multi') { main = `${INTENT_ICON.multi} ${intentPerHit(enemy)}×${it.hits}`; sub = `MULTI · ${intentDamage(run, enemy)} TOTAL`; }
  else if (it.kind === 'block') { main = `${INTENT_ICON.block} ${it.n}`; sub = 'BLOCK'; }
  else if (it.kind === 'buff') { main = `${INTENT_ICON.buff} +${it.n}`; sub = 'STRENGTH'; }
  else if (it.kind === 'debuff') { main = `${INTENT_ICON.debuff} HEX`; sub = it.status.toUpperCase() + ' ' + it.n; }
  else if (it.kind === 'summon') { main = `${INTENT_ICON.summon} CALL`; sub = 'SUMMON'; }
  else if (it.kind === 'charge') { main = `${INTENT_ICON.charge} !!!`; sub = 'CHARGING'; }
  else if (it.kind === 'heal') { main = `${INTENT_ICON.heal} ${it.n}`; sub = 'MEND'; }
  const lethal = intentDamage(run, enemy) >= run.hp + (run.combat?.block || 0) && intentDamage(run, enemy) > 0;
  return `<div class="intent kind-${it.kind} ${lethal ? 'lethal' : ''}"><b>${main}</b><small>${sub}${lethal ? ' · LETHAL!' : ''}</small></div>`;
}
function heatGauge(run) {
  const c = run.combat;
  const phase = heatPhase(c.heat);
  const segs = Array.from({ length: 10 }, (_, i) =>
    `<i class="${i < c.heat ? 'on' : ''} ${i >= 6 ? 'hot' : i >= 3 ? 'warm' : ''}"></i>`).join('');
  return `<div class="heat-gauge phase-${phase.toLowerCase()}">
    <div class="heat-head"><span>🔥 FURNACE HEAT</span><b>${c.heat}/10 · ${phase}</b></div>
    <div class="heat-segs">${segs}</div>
    <div class="heat-note">${phase === 'FURNACE' ? 'Attacks +3 · burn risk at 8+' : phase === 'KINDLED' ? 'Attacks +1' : 'Attacks cold — stoke the fire'}</div>
    <div class="forecast"><span>NOW <b>${c.forecast[0]}</b></span><span>NEXT <b>${c.forecast[1]}</b></span><span>THEN <b>${c.forecast[2]}</b></span></div>
  </div>`;
}
function popsHtml(run) {
  const c = run.combat; if (!c) return '';
  return c.pops.slice(-7).map((p, i) => {
    let x = 300, y = 300;
    if (p.where === 'player') { x = 308; y = 268; }
    else {
      const uid = Number(p.where.split(':')[1]);
      const idx = c.enemies.findIndex((e) => e.uid === uid);
      const pos = enemyPositions(c.enemies.length)[Math.max(0, idx)] || [880, 260];
      x = pos[0]; y = pos[1] - 90;
    }
    return `<div class="pop pop-${p.kind}" style="left:${x + (i % 3 - 1) * 44}px;top:${y - i * 8}px;animation-delay:${i * 0.09}s">${esc(p.text)}</div>`;
  }).join('');
}
export function enemyPositions(count) {
  if (count <= 1) return [[905, 270]];
  if (count === 2) return [[725, 258], [1005, 258]];
  if (count === 3) return [[645, 246], [880, 234], [1108, 246]];
  return [[560, 256], [770, 244], [980, 244], [1152, 256]];
}
function combatScreen(run, ui) {
  const c = run.combat;
  const living = c.enemies.filter((e) => !e.dead);
  const selected = c.hand.find((h) => h.uid === ui.selectedUid);
  const selectedDef = selected ? cardDef(selected) : null;
  const targetIdx = Math.max(0, living.findIndex((e) => e.uid === ui.targetUid));
  const positions = enemyPositions(c.enemies.length);
  let arc = '';
  if (selected && selectedDef.target === 'enemy' && living.length) {
    const handIdx = c.hand.indexOf(selected);
    const startX = 634 + (handIdx - (c.hand.length - 1) / 2) * 145;
    const [tx, ty] = positions[c.enemies.indexOf(living[targetIdx])] || [880, 290];
    arc = `<svg class="target-arc" viewBox="0 0 1280 720"><path d="M${startX} 468 Q${(startX + tx) / 2} ${Math.min(468, ty) - 160} ${tx} ${ty + 6}" fill="none" stroke="#ffd166" stroke-width="5" stroke-dasharray="12 9" stroke-linecap="round"/>
      <circle cx="${tx}" cy="${ty + 6}" r="17" fill="none" stroke="#ff5470" stroke-width="5"/><circle cx="${tx}" cy="${ty + 6}" r="4" fill="#ff5470"/></svg>`;
  }
  const enemies = c.enemies.map((e, i) => {
    const [x, y] = positions[i];
    const size = c.enemies.length === 1 ? 314 : c.enemies.length === 2 ? 278 : c.enemies.length === 3 ? 234 : 208;
    return `<div class="enemy ${e.dead ? 'dead' : ''} ${living[targetIdx]?.uid === e.uid && selected ? 'targeted' : ''}"
        style="left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px" data-action="enemy" data-uid="${e.uid}">
      ${intentBubble(run, e)}
      <div class="enemy-art">${enemyArt(e)}</div>
      <div class="nameplate">
        <div class="enemy-name">${esc(e.name)}${e.tier === 'boss' ? ` <span class="phase-tag">PHASE ${e.phase}</span>` : ''}${e.tier === 'elite' ? ' <span class="phase-tag elite">ELITE</span>' : ''}</div>
        <div class="enemy-hp"><i style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></i><b>♥ ${Math.max(0, e.hp)}/${e.maxHp}</b>
        ${e.block ? `<span class="block-badge">🛡 ${e.block}</span>` : ''}${e.strength ? `<span class="str-badge">▲ STR +${e.strength}</span>` : ''}</div>
        <div class="enemy-status">${statusChips(e.statuses)}</div>
      </div>
    </div>`;
  }).join('');
  const hand = c.hand.map((card, i) => {
    const def = cardDef(card);
    const rot = (i - (c.hand.length - 1) / 2) * 2.2;
    return cardHtml(card, {
      key: i + 1, selected: card.uid === ui.selectedUid,
      disabled: def.cost > c.energy,
      style: `transform:rotate(${rot}deg)${card.uid === ui.selectedUid ? ' translateY(-34px) scale(1.06)' : ''};z-index:${card.uid === ui.selectedUid ? 30 : 10 + i}`,
    });
  }).join('');
  const powers = Object.keys(c.powers).map((p) => `<span class="power-chip">✦ ${p.toUpperCase()}${c.powers[p] > 1 ? ' ×' + c.powers[p] : ''}</span>`).join('');
  const incoming = living.reduce((sum, e) => sum + intentDamage(run, e), 0);
  return `${backdrop(run.act, c.nodeType === 'boss')}
  ${topBar(run, `<div class="top-pill turn-pill">TURN ${c.turn} · INCOMING ⚔ ${incoming}</div>`)}
  ${relicRow(run)}
  <div class="captain-wrap">${captainArt()}
    <div class="captain-plate"><b>THE ASH AUDITOR</b>
      <div class="enemy-hp player-hp"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i><b>♥ ${run.hp}/${run.maxHp}</b>
      ${c.block ? `<span class="block-badge">🛡 ${c.block}</span>` : ''}</div>
      <div class="captain-sub">✦ CINDER ${c.cinder} · ATK BONUS +${attackBonus(run)}</div>
      ${powers ? `<div class="powers">${powers}</div>` : ''}
    </div>
  </div>
  ${heatGauge(run)}
  ${enemies}${arc}${popsHtml(run)}
  ${ui.message ? `<div class="toast">${esc(ui.message)}</div>` : ''}
  <div class="combat-bottom">
    <div class="pile draw-pile"><span>▤</span><b>${c.drawPile.length}</b><small>DRAW</small></div>
    <div class="energy-orbs">${Array.from({ length: c.maxEnergy + (c.powers.dominion ? 1 : 0) }, (_, i) =>
      `<i class="${i < c.energy ? 'on' : ''}"></i>`).join('')}<b>${c.energy}/${c.maxEnergy + (c.powers.dominion ? 1 : 0)}</b><small>ENERGY</small></div>
    <div class="hand">${hand || '<div class="empty-hand">No cards — end the turn</div>'}</div>
    <div class="pile discard-pile"><span>▤</span><b>${c.discardPile.length}</b><small>DISCARD</small></div>
    <button class="end-turn" data-action="end-turn">END<br>TURN ⏎</button>
  </div>
  <div class="combat-hint">${selected ? `Targeting with <b>${esc(selectedDef.name)}</b> — click an enemy, or press Enter · Esc cancels` : 'Click a card (or press 1–6), then click its target · E ends turn'}</div>`;
}
function mapScreen(run, ui) {
  const map = run.map;
  const allowed = reachableFrom(map, run.currentNode);
  const xy = (n) => n.type === 'boss' ? [500, 150] : [175 + n.col * 155, 646 - n.row * 56];
  const paths = map.nodes.flatMap((n) => n.next.map((id) => {
    const m = map.nodes.find((x) => x.id === id);
    const [x1, y1] = xy(n), [x2, y2] = xy(m);
    const active = run.visited.includes(n.id) && run.visited.includes(id);
    const open = n.id === run.currentNode && allowed.includes(id);
    return `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - 14} ${x2} ${y2}" class="map-path ${active ? 'walked' : ''} ${open ? 'open' : ''}"/>`;
  })).join('');
  const nodes = map.nodes.map((n) => {
    const [x, y] = xy(n);
    const meta = NODE_META[n.type];
    const isAllowed = allowed.includes(n.id);
    const isCurrent = run.currentNode === n.id;
    const visited = run.visited.includes(n.id);
    return `<button class="map-node ${n.type} ${isAllowed ? 'allowed' : ''} ${isCurrent ? 'current' : ''} ${visited ? 'visited' : ''}"
      style="left:${x}px;top:${y}px;--nc:${meta.color}" data-action="node" data-id="${n.id}" ${isAllowed ? '' : 'disabled'}
      title="${meta.label}"><span>${meta.icon}</span><small>${meta.label}</small>${isCurrent ? '<em>YOU</em>' : ''}</button>`;
  }).join('');
  const bossName = run.act === 1 ? 'AUDITOR PRIME' : 'THE EMBER REGENT';
  return `${backdrop(run.act)}
  ${topBar(run)}
  <div class="map-title"><h1>ACT ${run.act} — ${run.act === 1 ? 'THE FLOODED CAUSEWAY' : 'THE EMBER COURT'}</h1>
    <p>Choose the next toll. Every road ends at <b>${bossName}</b>.</p></div>
  <svg class="map-svg" viewBox="0 0 1280 720">${paths}</svg>
  ${nodes}
  <aside class="map-side">
    ${relicRow(run)}
    <div class="legend"><h3>THE ROAD</h3>${Object.entries(NODE_META).filter(([k]) => k !== 'start').map(([, m]) =>
      `<div><span style="color:${m.color}">${m.icon}</span> ${m.label}</div>`).join('')}</div>
    <div class="map-deck-note">Deck ${run.deck.length} cards · Seed <b>${esc(run.seed)}</b><br>Death is permanent. The ledger is not.</div>
  </aside>
  ${ui.message ? `<div class="toast">${esc(ui.message)}</div>` : ''}`;
}
function rewardScreen(run) {
  const r = run.reward;
  const cards = r.cards.map((id, i) => cardHtml({ uid: 9000 + i, id, up: false }, { big: true, action: 'reward-card' })).join('');
  return `${backdrop(run.act)}${topBar(run)}${relicRow(run)}
  <div class="panel-screen">
    <h1 class="screen-title">${r.nodeType === 'treasure' ? '✦ TREASURE CLAIMED' : '⚔ VICTORY — THE TOLL IS PAID'}</h1>
    <div class="reward-line">+${r.gold} GOLD${r.relic ? ` · RELIC: <b>${esc(RELIC_BY_ID[r.relic].name)}</b> — ${esc(RELIC_BY_ID[r.relic].text)}` : ''}</div>
    ${r.cards.length ? `<p class="screen-sub">Draft 1 verse into your deck (${run.deck.length} cards):</p><div class="draft-row">${cards}</div>
    <button class="big-btn ghost" data-action="reward-skip">Skip — keep the deck lean</button>`
    : `<button class="big-btn" data-action="reward-skip">Continue the audit →</button>`}
    <div class="deck-strip">${run.deck.map((d) => `<span>${esc(CARD_BY_ID[d.id].name)}${d.up ? '+' : ''}</span>`).join('')}</div>
  </div>`;
}
function shopScreen(run) {
  const s = run.shop;
  return `${backdrop(run.act)}${topBar(run)}${relicRow(run)}
  <div class="panel-screen">
    <h1 class="screen-title">◉ THE PAWN BROKER OF ASHES</h1>
    <p class="screen-sub">“Verses for gold, auditor. No refunds in this life or the next.” You hold <b>◉ ${run.gold}</b>.</p>
    <div class="draft-row">${s.cards.map((item, i) => cardHtml({ uid: 8000 + i, id: item.id, up: false },
      { big: true, action: 'buy-card', price: item.price, disabled: run.gold < item.price })).join('')}</div>
    <div class="shop-actions">
      ${s.relic ? `<button class="big-btn" data-action="buy-relic" ${run.gold < s.relicPrice ? 'disabled' : ''}>Relic: ${esc(RELIC_BY_ID[s.relic].name)} — ◉ ${s.relicPrice}</button>` : ''}
      <button class="big-btn ghost" data-action="shop-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>${s.removed ? 'Card removed ✓' : `Remove a card — ◉ ${s.removePrice}`}</button>
      <button class="big-btn" data-action="leave-shop">Leave →</button>
    </div>
  </div>`;
}
function restScreen(run, ui) {
  return `${backdrop(run.act)}${topBar(run)}${relicRow(run)}
  <div class="panel-screen">
    <h1 class="screen-title">🔥 EMBER REST</h1>
    <p class="screen-sub">Bank the coals. Heal, or sharpen one verse forever. HP ${run.hp}/${run.maxHp}.</p>
    ${ui.restMode === 'upgrade'
      ? `<div class="deck-grid">${run.deck.filter((d) => !d.up).map((d) => cardHtml(d, { action: 'rest-upgrade' })).join('')}</div>
         <button class="big-btn ghost" data-action="rest-back">← Back</button>`
      : `<div class="choice-row">
          <button class="choice-card" data-action="rest-heal"><span>♥</span><b>REST</b><small>Heal ${Math.ceil(run.maxHp * 0.3)} HP</small></button>
          <button class="choice-card" data-action="rest-upgrade-mode"><span>⬆</span><b>UPGRADE</b><small>Improve one card permanently</small></button>
        </div>`}
  </div>`;
}
function eventScreen(run) {
  const ev = run.event;
  return `${backdrop(run.act)}${topBar(run)}${relicRow(run)}
  <div class="panel-screen">
    <h1 class="screen-title">? ${esc(ev.title)}</h1>
    <p class="event-text">${esc(ev.text)}</p>
    <div class="choice-row">${ev.choices.map((ch, i) =>
      `<button class="choice-card wide" data-action="event-choice" data-index="${i}"><b>${esc(ch.label)}</b></button>`).join('')}</div>
  </div>`;
}
function recapScreen(run, won) {
  return `${backdrop(run.act, !won)}
  <div class="panel-screen recap">
    <h1 class="screen-title ${won ? 'win' : 'lose'}">${won ? '♛ THE LEDGER IS BALANCED' : '☠ THE AUDIT ENDS'}</h1>
    <p class="screen-sub">${won ? 'Both acts audited. The Ember Regent signs in ash.' : 'Permadeath: this run is closed, its verses scattered.'}</p>
    <div class="recap-grid">
      <div><b>${run.act}</b><small>ACT REACHED</small></div><div><b>${run.floor}</b><small>FLOOR</small></div>
      <div><b>${run.stats.kills}</b><small>BEASTS AUDITED</small></div><div><b>${run.stats.cardsPlayed}</b><small>VERSES PLAYED</small></div>
      <div><b>◉ ${run.stats.goldEarned}</b><small>GOLD EARNED</small></div><div><b>${run.deck.length}</b><small>FINAL DECK</small></div>
    </div>
    <div class="deck-strip">${run.deck.map((d) => `<span>${esc(CARD_BY_ID[d.id].name)}${d.up ? '+' : ''}</span>`).join('')}</div>
    <div class="relic-line">${run.relics.map((id) => esc(RELIC_BY_ID[id].name)).join(' · ')}</div>
    <button class="big-btn" data-action="new-run">New run — same seed</button>
    <button class="big-btn ghost" data-action="title">Title screen</button>
  </div>`;
}
function titleScreen(ui) {
  return `${backdrop(1)}
  <div class="title-screen">
    <div class="title-captain">${captainArt()}</div>
    <div class="title-copy">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER OF DEBT AND FIRE</div>
      <h1>ASH<span>LEDGER</span></h1>
      <p>You are the Ash Auditor, sailing flooded constellations to collect tolls
      from beasts that owe the moon. Build a deck of verses, stoke the
      <b>Furnace Heat</b> until attacks blaze, and read every enemy intent
      before it lands. Two acts. One boss each. Death is permanent.</p>
      <label class="seed-label">RUN SEED <input id="seed-input" value="${esc(ui.seed || 'ashledger-1')}" maxlength="24"></label>
      <div class="title-buttons">
        <button class="big-btn" data-action="start">⚔ BEGIN THE AUDIT</button>
        ${ui.hasSave ? '<button class="big-btn ghost" data-action="continue">Continue saved run</button>' : ''}
        <button class="big-btn ghost" data-action="help">How to play</button>
      </div>
      <div class="title-meta">42 verses · 16 constellation beasts · 16 rule-breaking relics · branching 2-act map<br>
      Mouse or keys 1–6 · E end turn · D deck · H help · M mute</div>
    </div>
  </div>`;
}
function overlayHtml(run, ui) {
  if (ui.overlay === 'help') return `<div class="overlay"><div class="overlay-panel">
    <h2>HOW TO AUDIT</h2>
    <p><b>Goal:</b> cross two acts of branching roads and defeat each act's boss. Death ends the run.</p>
    <p><b>Combat:</b> you have 3 Energy and draw 5 verses a turn. Click a card, then its target.
    Enemy <b>intent bubbles</b> show exactly what happens next — attack numbers, multi-hits, block, hexes, summons.</p>
    <p><b>Furnace Heat:</b> attacks and Kindle raise Heat. At 3+ attacks gain +1, at 6+ they gain +3,
    but Heat 8+ burns you each turn and it cools by 2. The forecast shows the next two turns.</p>
    <p><b>Cinder</b> is banked fuel for special verses. <b>Scorched</b> burns over time, <b>Brittle</b> takes
    +50% damage, <b>Dimmed</b> weakens attacks, <b>Marked</b> takes extra from every hit.</p>
    <p><b>Between fights:</b> draft 1 of 3 cards, rest to heal or upgrade, shop to buy and remove,
    and collect Marginalia relics that rewrite the rules.</p>
    <p>Keys: <b>1–6</b> select card · <b>Enter</b> play at target · <b>E</b> end turn · <b>D</b> deck · <b>M</b> mute · <b>Esc</b> close</p>
    <button class="big-btn" data-action="close-overlay">Close</button></div></div>`;
  if (ui.overlay === 'deck' && run) return `<div class="overlay"><div class="overlay-panel wide-panel">
    <h2>YOUR DECK — ${run.deck.length} VERSES</h2>
    <div class="deck-grid">${run.deck.map((d) => cardHtml(d, { action: ui.deckAction || 'noop' })).join('')}</div>
    <button class="big-btn" data-action="close-overlay">Close</button></div></div>`;
  if (ui.overlay === 'pause') return `<div class="overlay"><div class="overlay-panel">
    <h2>PAUSED</h2><p>The coals wait. So do the beasts.</p>
    <button class="big-btn" data-action="close-overlay">Resume</button>
    <button class="big-btn ghost" data-action="title">Abandon run</button></div></div>`;
  return '';
}
export function renderApp(run, ui) {
  let screen = '';
  if (!run || ui.screen === 'title') screen = titleScreen(ui);
  else if (run.screen === 'combat') screen = combatScreen(run, ui);
  else if (run.screen === 'map') screen = mapScreen(run, ui);
  else if (run.screen === 'reward') screen = rewardScreen(run);
  else if (run.screen === 'shop') screen = shopScreen(run);
  else if (run.screen === 'rest') screen = restScreen(run, ui);
  else if (run.screen === 'event') screen = eventScreen(run);
  else if (run.screen === 'victory') screen = recapScreen(run, true);
  else if (run.screen === 'gameover') screen = recapScreen(run, false);
  else screen = mapScreen(run, ui);
  return screen + overlayHtml(run, ui);
}
