// Constellation beasts of the Ashen Audit. Intent patterns cycle in order,
// so a careful auditor can always read the next blow before it lands.
// kind: attack | multi | block | buff | debuff | summon | charge | heal
const E = (id, name, hp, art, palette, tier, pattern, flavor) =>
  ({ id, name, hp, art, palette, tier, pattern, flavor });

export const ENEMIES = [
  E('cinder-hound', 'Cinder Hound', 34, 'hound', ['#3a1c10', '#8a3b12', '#ffb347'], 'normal',
    [{ kind: 'attack', n: 8 }, { kind: 'multi', n: 4, hits: 2 }, { kind: 'attack', n: 11 }], 'It fetches debts. It never drops them.'),
  E('toll-gargoyle', 'Toll Gargoyle', 44, 'gargoyle', ['#1d2438', '#46598a', '#9fd8ff'], 'normal',
    [{ kind: 'block', n: 12 }, { kind: 'attack', n: 10 }, { kind: 'buff', n: 2 }], 'Pay the bridge. Pay it twice.'),
  E('star-jelly', 'Star Jelly', 28, 'jelly', ['#241238', '#6d3bbf', '#e3b3ff'], 'normal',
    [{ kind: 'debuff', status: 'dimmed', n: 1 }, { kind: 'attack', n: 7 }, { kind: 'heal', n: 6 }], 'A drowned star, still stinging.'),
  E('ash-moth', 'Ash Moth Matron', 30, 'moth', ['#2e2118', '#7a5a34', '#ffd98a'], 'normal',
    [{ kind: 'attack', n: 6 }, { kind: 'summon', id: 'ember-mite' }, { kind: 'multi', n: 3, hits: 3 }], 'Her children eat ledgers.'),
  E('ember-mite', 'Ember Mite', 14, 'mite', ['#33150a', '#a34a16', '#ffc46b'], 'minion',
    [{ kind: 'attack', n: 5 }, { kind: 'attack', n: 6 }], 'Small. Hungry. Flammable.'),
  E('ledger-wraith', 'Ledger Wraith', 38, 'wraith', ['#10222b', '#2b6b7a', '#a8f0e0'], 'normal',
    [{ kind: 'attack', n: 9 }, { kind: 'debuff', status: 'brittle', n: 1 }, { kind: 'attack', n: 12 }], 'It remembers every unpaid line.'),
  E('furnace-boar', 'Furnace Boar', 52, 'boar', ['#2b1408', '#93501c', '#ff9a3c'], 'normal',
    [{ kind: 'charge', n: 0 }, { kind: 'attack', n: 18 }, { kind: 'block', n: 8 }], 'It breathes through a grate.'),
  E('moon-heron', 'Moon Heron', 36, 'heron', ['#14202e', '#3f6d8f', '#cfe9ff'], 'normal',
    [{ kind: 'multi', n: 5, hits: 2 }, { kind: 'attack', n: 9 }, { kind: 'buff', n: 1 }], 'It spears reflections, then you.'),
  E('vault-scarab', 'Vault Scarab', 48, 'scarab', ['#201a08', '#8a6d1f', '#ffe08a'], 'normal',
    [{ kind: 'block', n: 14 }, { kind: 'attack', n: 10 }, { kind: 'block', n: 10 }], 'Its shell is a locked account.'),
  E('choir-of-soot', 'Choir of Soot', 40, 'choir', ['#1a1a22', '#4a4a66', '#d8d8ff'], 'normal',
    [{ kind: 'debuff', status: 'dimmed', n: 2 }, { kind: 'multi', n: 4, hits: 3 }, { kind: 'heal', n: 8 }], 'They sing your balance aloud.'),
  E('pyre-knight', 'Pyre Knight', 62, 'knight', ['#2a0f14', '#8f2438', '#ffb3a8'], 'elite',
    [{ kind: 'attack', n: 13 }, { kind: 'block', n: 16 }, { kind: 'multi', n: 7, hits: 2 }, { kind: 'buff', n: 2 }], 'Sworn to the last foreclosure.'),
  E('the-collector', 'The Collector', 70, 'collector', ['#120f24', '#4b3a8f', '#c9b8ff'], 'elite',
    [{ kind: 'summon', id: 'ember-mite' }, { kind: 'attack', n: 14 }, { kind: 'debuff', status: 'marked', n: 2 }, { kind: 'multi', n: 6, hits: 3 }], 'He collects in person now.'),
  E('drowned-constellation', 'Drowned Constellation', 58, 'constellation', ['#0c1a2e', '#2f5d8a', '#bfe3ff'], 'elite',
    [{ kind: 'charge', n: 0 }, { kind: 'multi', n: 8, hits: 2 }, { kind: 'block', n: 18 }, { kind: 'attack', n: 15 }], 'Seven stars. One grudge.'),
  E('ashen-auditor-prime', 'AUDITOR PRIME', 150, 'boss', ['#1c0a08', '#a8321c', '#ffd166'], 'boss',
    [{ kind: 'attack', n: 16 }, { kind: 'multi', n: 7, hits: 3 }, { kind: 'block', n: 24 }, { kind: 'debuff', status: 'brittle', n: 2 }], 'The first ledger. The final signature.'),
  E('ember-regent', 'The Ember Regent', 190, 'regent', ['#160818', '#7a1f5c', '#ffb3e0'], 'boss',
    [{ kind: 'multi', n: 9, hits: 2 }, { kind: 'summon', id: 'ember-mite' }, { kind: 'charge', n: 0 }, { kind: 'attack', n: 24 }, { kind: 'block', n: 28 }], 'She taxed the moon. The moon paid.'),
  E('toll-keeper-nix', 'Toll-Keeper Nix', 46, 'keeper', ['#0e2018', '#2f7a52', '#b8ffd8'], 'normal',
    [{ kind: 'attack', n: 10 }, { kind: 'debuff', status: 'scorched', n: 2 }, { kind: 'attack', n: 8 }], 'Exact change only. In verses.'),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));
export const NORMAL_POOL = ENEMIES.filter((e) => e.tier === 'normal').map((e) => e.id);
export const ELITE_POOL = ENEMIES.filter((e) => e.tier === 'elite').map((e) => e.id);
export const BOSS_BY_ACT = ['ashen-auditor-prime', 'ember-regent'];
export const INTENT_LABEL = {
  attack: 'ATTACK', multi: 'MULTI-HIT', block: 'BLOCK', buff: 'BUFF',
  debuff: 'HEX', summon: 'SUMMON', charge: 'CHARGING', heal: 'MEND',
};
