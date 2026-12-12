// App shell: owns run + UI state, routes clicks and keys into the engine,
// stages deterministic screenshot states, and saves between visits.
import {
  newRun, enterNode, playCard, endTurn, takeRewardCard, buyCard, buyRelic,
  removeCardAtShop, leaveShop, restHeal, restUpgrade, chooseEvent, startCombat, inst, makeEnemy,
} from './engine.js';
import { cardDef } from './cards.js';
import { renderApp } from './render.js';
import { sfx, toggleMute } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const ui = { screen: 'title', seed: params.get('seed') || 'ashledger-1', selectedUid: null, targetUid: null, overlay: null, message: '', restMode: null, deckAction: 'noop', hasSave: !!localStorage.getItem('ashledger-save') };
let run = null;
let messageTimer = 0;

function fit() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fit); fit();

function say(text) {
  ui.message = text;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { ui.message = ''; draw(); }, 2600);
}
function draw() {
  stage.innerHTML = renderApp(run, ui);
  if (run && !params.has('shot')) {
    try { localStorage.setItem('ashledger-save', JSON.stringify({ seed: run.seed, act: run.act, floor: run.floor })); } catch { /* private mode */ }
  }
}
function startRun(seed) {
  run = newRun(seed || ui.seed);
  ui.screen = 'game'; ui.selectedUid = null; ui.overlay = null; ui.restMode = null;
  draw();
}
function livingEnemies() { return run?.combat ? run.combat.enemies.filter((e) => !e.dead) : []; }
function selectCard(uid) {
  const c = run.combat;
  const card = c.hand.find((h) => h.uid === uid);
  if (!card) return;
  const def = cardDef(card);
  if (def.cost > c.energy) { say(`Need ${def.cost} Energy — you have ${c.energy}.`); return; }
  if (def.target !== 'enemy') { playSelected(uid, null); return; }
  ui.selectedUid = uid;
  if (!livingEnemies().some((e) => e.uid === ui.targetUid)) ui.targetUid = livingEnemies()[0]?.uid;
  sfx.select(); draw();
}
function playSelected(uid, targetUid) {
  const before = run.hp;
  const result = playCard(run, uid, targetUid);
  if (!result.ok) { say('That verse cannot be played now.'); return; }
  ui.selectedUid = null;
  const def = cardDef({ id: 'ember-strike', up: false });
  void def;
  sfx.card();
  setTimeout(() => sfx.hit(), 90);
  if (run.hp < before) sfx.hurt();
  if (run.screen === 'reward') { sfx.coin(); setTimeout(() => sfx.win(), 160); }
  if (run.screen === 'gameover') sfx.lose();
  draw();
}
function doEndTurn() {
  if (!run?.combat || run.screen !== 'combat') return;
  if (run.combat.energy > 0 && !ui.endWarned) {
    ui.endWarned = true;
    say(`You still have ${run.combat.energy} Energy — press E again to end anyway.`);
    draw(); return;
  }
  ui.endWarned = false; ui.selectedUid = null;
  const before = run.hp;
  endTurn(run);
  sfx.turn();
  if (run.hp < before) setTimeout(() => sfx.hurt(), 120);
  if (run.screen === 'gameover') sfx.lose();
  draw();
}

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = el.dataset.action;
  const uid = Number(el.dataset.uid);
  if (action === 'start') startRun(document.getElementById('seed-input')?.value.trim());
  else if (action === 'continue') startRun(ui.seed);
  else if (action === 'new-run') startRun(run.seed);
  else if (action === 'title') { run = null; ui.screen = 'title'; ui.overlay = null; draw(); }
  else if (action === 'help') { ui.overlay = 'help'; draw(); }
  else if (action === 'deck') { ui.overlay = 'deck'; ui.deckAction = 'noop'; draw(); }
  else if (action === 'close-overlay') { ui.overlay = null; draw(); }
  else if (action === 'mute') { toggleMute(); draw(); }
  else if (action === 'node') {
    const result = enterNode(run, el.dataset.id);
    if (result.ok) { sfx.select(); ui.selectedUid = null; }
    draw();
  }
  else if (action === 'card') selectCard(uid);
  else if (action === 'enemy') {
    if (ui.selectedUid) playSelected(ui.selectedUid, uid);
    else { ui.targetUid = uid; draw(); }
  }
  else if (action === 'end-turn') { ui.endWarned = true; doEndTurn(); }
  else if (action === 'reward-card') { takeRewardCard(run, el.dataset.id); sfx.power(); draw(); }
  else if (action === 'reward-skip') { takeRewardCard(run, null); draw(); }
  else if (action === 'buy-card') { if (buyCard(run, uid - 8000)) sfx.coin(); draw(); }
  else if (action === 'buy-relic') { if (buyRelic(run)) sfx.power(); draw(); }
  else if (action === 'shop-remove') { ui.overlay = 'deck'; ui.deckAction = 'remove-card'; draw(); }
  else if (action === 'remove-card') { if (removeCardAtShop(run, uid)) sfx.coin(); ui.overlay = null; draw(); }
  else if (action === 'leave-shop') { leaveShop(run); draw(); }
  else if (action === 'rest-heal') { restHeal(run); sfx.power(); draw(); }
  else if (action === 'rest-upgrade-mode') { ui.restMode = 'upgrade'; draw(); }
  else if (action === 'rest-back') { ui.restMode = null; draw(); }
  else if (action === 'rest-upgrade') { if (restUpgrade(run, uid)) sfx.power(); ui.restMode = null; draw(); }
  else if (action === 'event-choice') { chooseEvent(run, Number(el.dataset.index)); sfx.select(); draw(); }
});
stage.addEventListener('dblclick', (event) => {
  const el = event.target.closest('[data-action="card"]');
  if (el && ui.selectedUid) playSelected(ui.selectedUid, ui.targetUid);
});
addEventListener('keydown', (event) => {
  if (event.target.tagName === 'INPUT') { if (event.key === 'Enter') startRun(event.target.value.trim()); return; }
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (ui.overlay) ui.overlay = null;
    else if (ui.selectedUid) ui.selectedUid = null;
    else if (run && ui.screen === 'game') ui.overlay = 'pause';
    draw(); return;
  }
  if (key === 'm') { toggleMute(); draw(); return; }
  if (key === 'h') { ui.overlay = ui.overlay === 'help' ? null : 'help'; draw(); return; }
  if (!run || ui.screen === 'title') return;
  if (key === 'd') { ui.overlay = ui.overlay === 'deck' ? null : 'deck'; ui.deckAction = 'noop'; draw(); return; }
  if (run.screen !== 'combat') return;
  if (key >= '1' && key <= '9') {
    const card = run.combat.hand[Number(key) - 1];
    if (card) selectCard(card.uid);
  } else if (key === 'enter' && ui.selectedUid) playSelected(ui.selectedUid, ui.targetUid);
  else if (key === 'e' || key === ' ') { event.preventDefault(); doEndTurn(); }
  else if (key === 'tab') {
    event.preventDefault();
    const living = livingEnemies();
    const i = living.findIndex((e) => e.uid === ui.targetUid);
    ui.targetUid = living[(i + 1) % living.length]?.uid;
    draw();
  }
});

// ---- deterministic screenshot staging: real engine states, posed ----
function stageShot(name) {
  run = newRun('ashledger-cover');
  ui.screen = 'game';
  run.gold = 186; run.floor = 5; run.hp = 54;
  run.relics = ['brass-abacus', 'cracked-bell', 'furnace-heart-relic'];
  run.deck = ['ember-strike', 'ash-shelter', 'furnace-blow', 'wildfire', 'banked-fire', 'glass-dagger',
    'iron-ledger', 'kindle', 'scorch-mark', 'ember-heart', 'sweeping-ash', 'recall-verse', 'twin-sparks', 'soot-veil']
    .map((id, i) => inst(id, i === 2));
  if (name === 'map') {
    run.currentNode = run.map.nodes.find((n) => n.row === 2)?.id;
    run.visited = run.map.nodes.filter((n) => n.row <= 2).slice(0, 3).map((n) => n.id);
    if (run.currentNode && !run.visited.includes(run.currentNode)) run.visited.push(run.currentNode);
    run.screen = 'map';
  } else if (name === 'draft') {
    run.screen = 'reward';
    run.reward = { gold: 24, cards: ['starfall', 'phoenix-ledger', 'spend-the-coals'], relic: null, nodeType: 'battle' };
  } else if (name === 'boss') {
    run.act = 1; run.floor = 9; run.hp = 31;
    startCombat(run, 'boss');
    const c = run.combat, boss = c.enemies[0];
    boss.hp = Math.round(boss.maxHp * 0.58); boss.phase = 2; boss.block = 18; boss.strength = 3;
    boss.statuses = { scorched: 4, brittle: 2 };
    boss.step = 1; // multi-hit intent
    c.hand = ['furnace-blow', 'ember-heart', 'wildfire', 'ash-shelter', 'final-entry'].map((id, i) => inst(id, i === 0));
    c.energy = 2; c.heat = 7; c.block = 14; c.cinder = 4; c.turn = 6;
    c.powers = { ember: 1, stoke: 1 }; c.ember = 1;
    c.drawPile = run.deck.slice(0, 7); c.discardPile = run.deck.slice(7, 11);
    c.forecast = ['FURNACE', 'KINDLED', 'EBB'];
    c.pops = [{ where: 'enemy:' + boss.uid, text: '-24', kind: 'dmg', id: 1 }, { where: 'player', text: '+14 BLOCK', kind: 'block', id: 2 }];
    ui.selectedUid = c.hand[0].uid; ui.targetUid = boss.uid;
  } else { // cover combat vs three beasts, mid-plan
    startCombat(run, 'battle');
    const c = run.combat;
    const trio = [
      { id: 'cinder-hound', step: 1, statuses: { scorched: 3 }, hpFrac: 0.72 },
      { id: 'toll-gargoyle', step: 1, statuses: { brittle: 2 }, hpFrac: 0.85, block: 12 },
      { id: 'ledger-wraith', step: 0, statuses: { dimmed: 1, marked: 2 }, hpFrac: 0.64 },
    ];
    c.enemies = trio.map((t) => {
      const e = makeEnemy(run, t.id, 1.15);
      e.step = t.step; e.statuses = { ...t.statuses }; e.block = t.block || 0;
      e.hp = Math.round(e.maxHp * t.hpFrac);
      return e;
    });
    c.hand = ['furnace-blow', 'ember-strike', 'banked-fire', 'wildfire', 'ash-shelter', 'glass-dagger']
      .map((id, i) => inst(id, i === 0));
    c.energy = 2; c.heat = 7; c.block = 12; c.cinder = 3; c.turn = 4;
    c.powers = { stoke: 1 };
    c.drawPile = run.deck.slice(0, 8); c.discardPile = run.deck.slice(8, 12);
    c.forecast = ['FURNACE', 'KINDLED', 'EBB'];
    c.pops = [
      { where: 'enemy:' + c.enemies[1].uid, text: '-18', kind: 'dmg', id: 1 },
      { where: 'player', text: '+12 BLOCK', kind: 'block', id: 2 },
    ];
    ui.selectedUid = c.hand[0].uid; ui.targetUid = c.enemies[1].uid;
  }
  draw();
}
const shot = params.get('shot');
if (shot) stageShot(shot); else draw();
