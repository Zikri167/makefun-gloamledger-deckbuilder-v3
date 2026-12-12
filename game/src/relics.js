// Marginalia: relics scribbled in the ledger margins that rewrite the rules.
const R = (id, name, glyph, text) => ({ id, name, glyph, text });
export const RELICS = [
  R('brass-abacus', 'Brass Abacus', 'abacus', 'Start each fight with 1 extra Cinder.'),
  R('lantern-of-ebb', 'Lantern of Ebb', 'lantern', 'Heat cools 2 extra each turn.'),
  R('furnace-bellows', 'Furnace Bellows', 'bellows', 'Your first attack each turn adds +2 Heat.'),
  R('iron-bookmark', 'Iron Bookmark', 'bookmark', 'Retain 1 extra card at end of turn.'),
  R('toll-coin', 'The Toll Coin', 'coin', 'Gain 25% more Gold from fights.'),
  R('ashen-quill', 'Ashen Quill', 'quill', 'Draw 1 extra card on turn 1.'),
  R('cracked-bell', 'Cracked Bell', 'bell', 'Enemies start each fight with 1 Brittle.'),
  R('ember-pocket', 'Ember Pocket', 'pocket', 'Cinder carries +2 cap. Start fights with 8 Block.'),
  R('moonwater-flask', 'Moonwater Flask', 'flask', 'Heal 4 HP after every fight.'),
  R('gilded-seal', 'Gilded Seal', 'seal', 'Card rewards offer a 4th choice.'),
  R('soot-mirror', 'Soot Mirror', 'mirror', 'The first debuff each fight is reflected as Scorched.'),
  R('auditors-eye', "Auditor's Eye", 'eye', 'Marked enemies take +3 from every hit.'),
  R('phoenix-feather', 'Phoenix Feather', 'feather', 'Once per run, revive at 50% HP instead of dying.'),
  R('furnace-heart-relic', 'Furnace Heart', 'heart', 'At Heat 6+, attacks deal +3 more.'),
  R('quiet-margin', 'The Quiet Margin', 'margin', 'Rest sites also upgrade a card for free.'),
  R('star-chart', 'Drowned Star Chart', 'chart', 'Elites drop a relic AND 40 Gold.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
