// Card catalogue for Lanternfall Archive: three build archetypes that lock
// together — Ember burns pages (exhaust) for damage and to push back the
// flood, Anchor turns Block into damage, Current cycles the hand for Energy.
// Every reward draft offers one card of each archetype, so a run is a build
// decision, not a biggest-number pick. Upgraded values merge over base fx.

const ARCHETYPES = {
  ember:   { label: 'Ember',   blurb: 'Burn pages: exhaust for damage, lower the flood' },
  anchor:  { label: 'Anchor',  blurb: 'Hold fast: Block becomes a weapon' },
  current: { label: 'Current', blurb: 'Ride the water: draw, discard, gain Energy' },
  starter: { label: 'Keeper',  blurb: 'The lighthouse keeper’s basics' },
  curse:   { label: 'Sodden',  blurb: 'Waterlogged pages the archive forces on you' },
};

const C = (id, name, arch, cost, rarity, target, text, fx, upText, upFx) =>
  ({ id, name, arch, cost, rarity, target, text, fx, upText, upFx });

const CARDS = [
  // ---- starter deck (5 Strike, 4 Guard, 1 Lantern Flare) ----
  C('strike', 'Strike', 'starter', 1, 'basic', 'enemy', 'Deal 6 damage.', { dmg: 6 }, 'Deal 9 damage.', { dmg: 9 }),
  C('guard', 'Guard', 'starter', 1, 'basic', 'self', 'Gain 5 Block.', { block: 5 }, 'Gain 8 Block.', { block: 8 }),
  C('flare', 'Lantern Flare', 'starter', 1, 'basic', 'all', 'Deal 4 damage to ALL enemies. Lower Flood by 1. Exhaust.', { dmg: 4, flood: -1, exhaust: true }, 'Deal 6 damage to ALL. Lower Flood by 2. Exhaust.', { dmg: 6, flood: -2 }),

  // ---- Ember: burn the archive to stay alive ----
  C('kindling', 'Kindling Page', 'ember', 0, 'common', 'enemy', 'Deal 4 damage. Exhaust.', { dmg: 4, exhaust: true }, 'Deal 7 damage. Exhaust.', { dmg: 7 }),
  C('cinder', 'Cinder Toss', 'ember', 1, 'common', 'enemy', 'Deal 7 damage. Apply 2 Burn.', { dmg: 7, burn: 2 }, 'Deal 9 damage. Apply 3 Burn.', { dmg: 9, burn: 3 }),
  C('pyre', 'Pyre Ledger', 'ember', 2, 'uncommon', 'all', 'Deal 9 damage to ALL. Lower Flood by 2. Exhaust.', { dmg: 9, flood: -2, exhaust: true }, 'Deal 13 damage to ALL. Lower Flood by 3. Exhaust.', { dmg: 13, flood: -3 }),
  C('ashen', 'Ashen Bargain', 'ember', 1, 'common', 'self', 'Exhaust a random card in hand. Gain 2 Energy. Draw 1.', { exhaustRandom: 1, energy: 2, draw: 1 }, 'Exhaust a random card in hand. Gain 2 Energy. Draw 2.', { draw: 2 }),
  C('backdraft', 'Backdraft', 'ember', 1, 'uncommon', 'enemy', 'Deal 3 damage, plus 3 for each card Exhausted this combat.', { dmg: 3, dmgPerExhausted: 3 }, 'Deal 5 damage, plus 4 per Exhausted card.', { dmg: 5, dmgPerExhausted: 4 }),
  C('oilskin', 'Oilskin Wick', 'ember', 1, 'common', 'self', 'Gain 6 Block. Lower Flood by 1.', { block: 6, flood: -1 }, 'Gain 9 Block. Lower Flood by 2.', { block: 9, flood: -2 }),
  C('immolate', 'Immolate Index', 'ember', 2, 'rare', 'enemy', 'Deal 16 damage. Apply 4 Burn. Exhaust.', { dmg: 16, burn: 4, exhaust: true }, 'Deal 22 damage. Apply 6 Burn. Exhaust.', { dmg: 22, burn: 6 }),
  C('everflame', 'Everflame', 'ember', 1, 'rare', 'self', 'Gain 1 Strength. Lower Flood by 1. Exhaust.', { strength: 1, flood: -1, exhaust: true }, 'Gain 2 Strength. Lower Flood by 1. Exhaust.', { strength: 2 }),

  // ---- Anchor: block is a weapon ----
  C('bulwark', 'Bulwark Shelf', 'anchor', 1, 'common', 'self', 'Gain 8 Block.', { block: 8 }, 'Gain 11 Block.', { block: 11 }),
  C('ram', 'Anchor Ram', 'anchor', 1, 'common', 'enemy', 'Deal damage equal to your Block.', { dmgPerBlock: 1 }, 'Deal damage equal to your Block + 4.', { dmgPerBlock: 1, dmg: 4 }),
  C('mooring', 'Mooring Chain', 'anchor', 1, 'common', 'enemy', 'Deal 5 damage. Apply 1 Weak.', { dmg: 5, weak: 1 }, 'Deal 7 damage. Apply 2 Weak.', { dmg: 7, weak: 2 }),
  C('ironspine', 'Ironspine Tome', 'anchor', 2, 'uncommon', 'self', 'Gain 14 Block. Draw 1.', { block: 14, draw: 1 }, 'Gain 18 Block. Draw 1.', { block: 18 }),
  C('riposte', 'Tide Riposte', 'anchor', 1, 'uncommon', 'enemy', 'Deal 6 damage. Gain Block equal to unblocked damage dealt.', { dmg: 6, blockFromDamage: true }, 'Deal 9 damage. Gain Block equal to damage dealt.', { dmg: 9 }),
  C('holdfast', 'Hold Fast', 'anchor', 0, 'uncommon', 'self', 'Your Block does not expire next turn. Draw 1. Exhaust.', { retainBlock: true, draw: 1, exhaust: true }, 'Block retained. Draw 2. Exhaust.', { draw: 2 }),
  C('breakwater', 'Breakwater', 'anchor', 2, 'rare', 'all', 'Gain 10 Block. Deal 8 damage to ALL enemies.', { block: 10, dmg: 8 }, 'Gain 14 Block. Deal 11 damage to ALL.', { block: 14, dmg: 11 }),
  C('keelhaul', 'Keelhaul', 'anchor', 2, 'rare', 'enemy', 'Deal 12 damage. Apply 2 Vulnerable.', { dmg: 12, vuln: 2 }, 'Deal 16 damage. Apply 3 Vulnerable.', { dmg: 16, vuln: 3 }),

  // ---- Current: cycle for energy ----
  C('skim', 'Skim the Surface', 'current', 0, 'common', 'self', 'Draw 2 cards. Discard 1.', { draw: 2, discardRandom: 1 }, 'Draw 3 cards. Discard 1.', { draw: 3 }),
  C('undertow', 'Undertow', 'current', 1, 'common', 'enemy', 'Deal 6 damage. Draw 1.', { dmg: 6, draw: 1 }, 'Deal 8 damage. Draw 2.', { dmg: 8, draw: 2 }),
  C('sluice', 'Open the Sluice', 'current', 1, 'uncommon', 'self', 'Gain 2 Energy. Raise Flood by 1.', { energy: 2, flood: 1 }, 'Gain 3 Energy. Raise Flood by 1.', { energy: 3 }),
  C('eddy', 'Eddy Step', 'current', 0, 'common', 'self', 'Gain 4 Block. Draw 1.', { block: 4, draw: 1 }, 'Gain 6 Block. Draw 1.', { block: 6 }),
  C('crosscurrent', 'Crosscurrent', 'current', 1, 'uncommon', 'all', 'Deal 4 damage to ALL. Apply 1 Vulnerable to ALL.', { dmg: 4, vuln: 1 }, 'Deal 6 damage to ALL. Apply 1 Vulnerable to ALL.', { dmg: 6 }),
  C('deepbreath', 'Deep Breath', 'current', 1, 'uncommon', 'self', 'Heal 4 HP. Draw 1. Exhaust.', { heal: 4, draw: 1, exhaust: true }, 'Heal 7 HP. Draw 1. Exhaust.', { heal: 7 }),
  C('maelstrom', 'Maelstrom', 'current', 2, 'rare', 'all', 'Deal 7 damage to ALL twice. Draw 2.', { dmg: 7, hits: 2, draw: 2 }, 'Deal 9 damage to ALL twice. Draw 2.', { dmg: 9 }),
  C('secondwind', 'Second Wind', 'current', 0, 'rare', 'self', 'Discard your hand. Draw that many cards. Gain 1 Energy.', { cycleHand: true, energy: 1 }, 'Discard your hand. Draw that many +1. Gain 1 Energy.', { cycleHand: 1 }),

  // ---- Ember Tide additions: deeper payoffs for each archetype ----
  C('smokesignal', 'Smoke Signal', 'ember', 0, 'common', 'self', 'Draw 1 card. Lower Flood by 1. Exhaust.', { draw: 1, flood: -1, exhaust: true }, 'Draw 2 cards. Lower Flood by 1. Exhaust.', { draw: 2 }),
  C('wildfire', 'Wildfire Margin', 'ember', 2, 'uncommon', 'all', 'Deal 6 damage to ALL. Apply 2 Burn to ALL.', { dmg: 6, burn: 2 }, 'Deal 8 damage to ALL. Apply 3 Burn to ALL.', { dmg: 8, burn: 3 }),
  C('furnace', 'Furnace Heart', 'ember', 1, 'rare', 'self', 'Gain 2 Strength. Raise Flood by 1. Exhaust.', { strength: 2, flood: 1, exhaust: true }, 'Gain 3 Strength. Raise Flood by 1. Exhaust.', { strength: 3 }),
  C('ballast', 'Ballast Stones', 'anchor', 1, 'common', 'self', 'Gain 7 Block. Draw 1.', { block: 7, draw: 1 }, 'Gain 10 Block. Draw 1.', { block: 10 }),
  C('counterweight', 'Counterweight', 'anchor', 1, 'uncommon', 'enemy', 'Deal damage equal to your Block. Apply 1 Weak.', { dmgPerBlock: 1, weak: 1 }, 'Deal damage equal to Block + 3. Apply 2 Weak.', { dmg: 3, weak: 2 }),
  C('harborwall', 'Harbor Wall', 'anchor', 2, 'rare', 'self', 'Gain 16 Block. Your Block does not expire next turn.', { block: 16, retainBlock: true }, 'Gain 22 Block. Block retained next turn.', { block: 22 }),
  C('riptide', 'Riptide Slash', 'current', 1, 'common', 'enemy', 'Deal 5 damage. Apply 1 Vulnerable. Draw 1.', { dmg: 5, vuln: 1, draw: 1 }, 'Deal 7 damage. Apply 1 Vulnerable. Draw 1.', { dmg: 7 }),
  C('springtide', 'Spring Tide', 'current', 0, 'uncommon', 'self', 'Gain 1 Energy. Gain 5 Block. Raise Flood by 1.', { energy: 1, block: 5, flood: 1 }, 'Gain 1 Energy. Gain 8 Block. Raise Flood by 1.', { block: 8 }),
  C('whirlpool', 'Whirlpool Index', 'current', 2, 'rare', 'all', 'Deal 8 damage to ALL. Draw 2. Discard 1.', { dmg: 8, draw: 2, discardRandom: 1 }, 'Deal 11 damage to ALL. Draw 2. Discard 1.', { dmg: 11 }),

  // ---- sodden curses enemies slip into your deck ----
  C('soggy', 'Soggy Page', 'curse', 0, 'curse', 'self', 'Unplayable. It just drips.', { unplayable: true }, 'Unplayable.', {}),
  C('mildew', 'Mildew Bloom', 'curse', 0, 'curse', 'self', 'Unplayable. At end of turn, take 2 damage if in hand.', { unplayable: true, endTurnDamage: 2 }, 'Unplayable.', {}),
  C('barnacle', 'Barnacle Clump', 'curse', 1, 'curse', 'self', 'Exhaust. Lower Flood by 1. It costs Energy to scrape off.', { exhaust: true, flood: -1 }, 'Exhaust. Lower Flood by 2.', { flood: -2 }),
];

const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
const REWARD_POOL = CARDS.filter((c) => ['ember', 'anchor', 'current'].includes(c.arch));

function cardFx(card) { return card.up ? { ...card.def.fx, ...card.def.upFx } : card.def.fx; }
function cardText(card) { return card.up ? card.def.upText : card.def.text; }
function cardName(card) { return card.def.name + (card.up ? '+' : ''); }
