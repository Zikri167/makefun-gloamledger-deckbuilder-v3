// The verse catalogue: every card the Ash Auditor can draft, buy or upgrade.
// fx keys are read by engine.js; text is what the player reads on the face.
const C = (id, name, cost, type, rarity, target, glyph, text, fx, up) =>
  ({ id, name, cost, type, rarity, target, glyph, text, fx, up: up || {} });

export const CARDS = [
  C('ember-strike', 'Ember Strike', 1, 'attack', 'starter', 'enemy', 'flame', 'Deal 7 damage.', { dmg: 7 }, { dmg: 10 }),
  C('ash-shelter', 'Ash Shelter', 1, 'skill', 'starter', 'self', 'shield', 'Gain 6 Block.', { block: 6 }, { block: 9 }),
  C('ledger-cut', 'Ledger Cut', 1, 'attack', 'common', 'enemy', 'quill', 'Deal 5. Gain 1 Cinder.', { dmg: 5, cinder: 1 }, { dmg: 8 }),
  C('cinder-step', 'Cinder Step', 0, 'skill', 'common', 'self', 'boot', 'Gain 4 Block. Draw 1.', { block: 4, draw: 1 }, { block: 7 }),
  C('twin-sparks', 'Twin Sparks', 1, 'attack', 'common', 'enemy', 'spark', 'Deal 4 damage twice.', { dmg: 4, hits: 2 }, { dmg: 5 }),
  C('soot-veil', 'Soot Veil', 1, 'skill', 'common', 'self', 'veil', 'Gain 8 Block. Heat -2.', { block: 8, heat: -2 }, { block: 12 }),
  C('kindle', 'Kindle', 0, 'skill', 'common', 'self', 'match', 'Heat +3. Draw 1. Exhaust.', { heat: 3, draw: 1, exhaust: 1 }, { heat: 4, draw: 2 }),
  C('scorch-mark', 'Scorch Mark', 1, 'skill', 'common', 'enemy', 'mark', 'Apply 3 Scorched.', { status: ['scorched', 3] }, { status: ['scorched', 5] }),
  C('brittle-verse', 'Brittle Verse', 1, 'skill', 'common', 'enemy', 'crack', 'Apply 2 Brittle.', { status: ['brittle', 2] }, { status: ['brittle', 3] }),
  C('dim-the-lamp', 'Dim the Lamp', 1, 'skill', 'common', 'enemy', 'lamp', 'Apply 2 Dimmed.', { status: ['dimmed', 2] }, { status: ['dimmed', 3] }),
  C('stoke', 'Stoke the Furnace', 1, 'power', 'common', 'self', 'furnace', 'Power: attacks add +1 Heat.', { power: 'stoke' }, { cost: 0 }),
  C('iron-ledger', 'Iron Ledger', 2, 'skill', 'common', 'self', 'book', 'Gain 14 Block.', { block: 14 }, { block: 19 }),
  C('sweeping-ash', 'Sweeping Ash', 1, 'attack', 'common', 'all', 'wave', 'Deal 6 to ALL enemies.', { dmg: 6 }, { dmg: 9 }),
  C('recall-verse', 'Recall Verse', 1, 'skill', 'common', 'self', 'scroll', 'Draw 2 cards.', { draw: 2 }, { draw: 3 }),
  C('pawn-ticket', 'Pawn Ticket', 0, 'skill', 'common', 'self', 'ticket', 'Gain 12 Gold. Exhaust.', { gold: 12, exhaust: 1 }, { gold: 20 }),
  C('second-wind', 'Second Wind', 1, 'skill', 'common', 'self', 'wind', 'Discard 1 at random. Draw 3.', { discardRandom: 1, draw: 3 }, { draw: 4 }),
  C('furnace-blow', 'Furnace Blow', 2, 'attack', 'uncommon', 'enemy', 'hammer', 'Deal 16. Heat +2.', { dmg: 16, heat: 2 }, { dmg: 22 }),
  C('glass-dagger', 'Glass Dagger', 1, 'attack', 'uncommon', 'enemy', 'dagger', 'Deal 9. +6 if Brittle.', { dmg: 9, bonusBrittle: 6 }, { dmg: 12, bonusBrittle: 9 }),
  C('pyre-ward', 'Pyre Ward', 2, 'skill', 'uncommon', 'self', 'ward', 'Gain 10 Block. Retain.', { block: 10, retain: 1 }, { block: 15 }),
  C('ashen-choir', 'Ashen Choir', 2, 'power', 'uncommon', 'self', 'choir', 'Power: turn start, draw +1.', { power: 'choir' }, { cost: 1 }),
  C('ember-heart', 'Ember Heart', 1, 'power', 'uncommon', 'self', 'heart', 'Power: +1 Ember (damage).', { power: 'ember' }, { cost: 0 }),
  C('spend-the-coals', 'Spend the Coals', 1, 'attack', 'uncommon', 'enemy', 'coal', 'Deal 6 + 2 per Cinder. Spend all Cinder.', { dmg: 6, perCinder: 2, spendCinder: 1 }, { dmg: 9, perCinder: 3 }),
  C('banked-fire', 'Banked Fire', 1, 'skill', 'uncommon', 'self', 'bank', 'Gain 2 Cinder. Gain 5 Block.', { cinder: 2, block: 5 }, { cinder: 3, block: 8 }),
  C('heat-sink', 'Heat Sink', 1, 'skill', 'uncommon', 'self', 'sink', 'Convert all Heat to Block (x2).', { heatToBlock: 2 }, { heatToBlock: 3 }),
  C('wildfire', 'Wildfire Verse', 2, 'attack', 'uncommon', 'all', 'wildfire', 'Deal 9 to ALL. Apply 2 Scorched to ALL.', { dmg: 9, statusAll: ['scorched', 2] }, { dmg: 12, statusAll: ['scorched', 3] }),
  C('mirror-ash', 'Mirror Ash', 1, 'skill', 'uncommon', 'self', 'mirror', 'Double your Block. Exhaust.', { doubleBlock: 1, exhaust: 1 }, { cost: 0 }),
  C('toll-of-bells', 'Toll of Bells', 1, 'attack', 'uncommon', 'enemy', 'bell', 'Deal 4 per status stack on target.', { dmgPerStatus: 4 }, { dmgPerStatus: 6 }),
  C('patient-ember', 'Patient Ember', 1, 'attack', 'uncommon', 'enemy', 'ember', 'Deal 8. Retain. +4 if retained.', { dmg: 8, retain: 1, retainBonus: 4 }, { dmg: 11, retainBonus: 6 }),
  C('cold-audit', 'Cold Audit', 2, 'skill', 'uncommon', 'all', 'audit', 'Apply 2 Dimmed and 2 Brittle to ALL.', { statusAll2: [['dimmed', 2], ['brittle', 2]] }, { statusAll2: [['dimmed', 3], ['brittle', 3]] }),
  C('overdraft', 'Overdraft', 0, 'skill', 'uncommon', 'self', 'draft', 'Gain 2 Energy. Lose 3 HP. Exhaust.', { energy: 2, selfDmg: 3, exhaust: 1 }, { energy: 3 }),
  C('phoenix-ledger', 'Phoenix Ledger', 3, 'power', 'rare', 'self', 'phoenix', 'Power: first death each fight, revive at 30% HP.', { power: 'phoenix' }, { cost: 2 }),
  C('starfall', 'Starfall Requiem', 3, 'attack', 'rare', 'all', 'star', 'Deal 18 to ALL enemies. Heat +3.', { dmg: 18, heat: 3 }, { dmg: 25 }),
  C('executioners-ink', "Executioner's Ink", 2, 'attack', 'rare', 'enemy', 'ink', 'Deal 12. Double vs Scorched.', { dmg: 12, doubleScorched: 1 }, { dmg: 16 }),
  C('grand-foreclosure', 'Grand Foreclosure', 2, 'attack', 'rare', 'enemy', 'gavel', 'Deal 10. Steal 15 Gold. Apply 2 Marked.', { dmg: 10, gold: 15, status: ['marked', 2] }, { dmg: 14, gold: 25 }),
  C('unburnt-page', 'The Unburnt Page', 1, 'skill', 'rare', 'self', 'page', 'Heal 8. Draw 1. Exhaust.', { heal: 8, draw: 1, exhaust: 1 }, { heal: 12, draw: 2 }),
  C('furnace-saint', 'Furnace Saint', 2, 'power', 'rare', 'self', 'saint', 'Power: Heat never burns you.', { power: 'saint' }, { cost: 1 }),
  C('cinderstorm', 'Cinderstorm', 2, 'attack', 'rare', 'all', 'storm', 'Deal 5 damage 3 times to random enemies.', { dmg: 5, hits: 3, randomHits: 1 }, { dmg: 7 }),
  C('ashen-dominion', 'Ashen Dominion', 3, 'power', 'rare', 'self', 'crown', 'Power: +2 Ember, +1 Energy each turn.', { power: 'dominion' }, { cost: 2 }),
  C('final-entry', 'The Final Entry', 2, 'attack', 'rare', 'enemy', 'seal', 'Deal 20. Exhaust. Draw 2.', { dmg: 20, exhaust: 1, draw: 2 }, { dmg: 28 }),
  C('quiet-ledger', 'Quiet Ledger', 1, 'skill', 'rare', 'self', 'quiet', 'Gain 6 Block per power in play.', { blockPerPower: 6 }, { blockPerPower: 9 }),
  C('ember-lance', 'Ember Lance', 1, 'attack', 'common', 'enemy', 'lance', 'Deal 8. Ignores Block.', { dmg: 8, pierce: 1 }, { dmg: 12 }),
  C('tithe-collector', 'Tithe Collector', 1, 'attack', 'uncommon', 'enemy', 'tithe', 'Deal 7. Gain Block equal to damage dealt.', { dmg: 7, blockFromDmg: 1 }, { dmg: 10 }),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const DRAFTABLE = CARDS.filter((c) => c.rarity !== 'starter');
export function cardDef(inst) {
  const base = CARD_BY_ID[inst.id];
  if (!inst.up) return base;
  const merged = { ...base, cost: base.up.cost ?? base.cost, fx: { ...base.fx, ...base.up } };
  delete merged.fx.cost;
  return merged;
}
export function starterDeck() {
  return ['ember-strike', 'ember-strike', 'ember-strike', 'ember-strike', 'ember-strike',
    'ash-shelter', 'ash-shelter', 'ash-shelter', 'ash-shelter', 'ledger-cut', 'kindle'];
}
