// Enemy roster for Lanternfall Archive: eight archive creatures, two elites
// and the boss. Each has a seeded intent pattern (attack / block / buff /
// debuff / curse / summon) shown above it, so every turn is a planning
// problem: block the big hit, race the buff, or burn pages to drop the flood.

const E = (id, name, hp, art, hue, pattern, blurb) => ({ id, name, hp, art, hue, pattern, blurb });

const ENEMIES = [
  E('moth', 'Index Moth', 26, 'moth', 42, [
    { kind: 'attack', amount: 6 }, { kind: 'attack', amount: 6 }, { kind: 'buff', amount: 2 },
  ], 'Eats page numbers. Then the pages.'),
  E('eel', 'Catalogue Eel', 32, 'eel', 168, [
    { kind: 'attack', amount: 8 }, { kind: 'debuff', status: 'weak', amount: 1 }, { kind: 'attack', amount: 5, hits: 2 },
  ], 'It files itself under “predator”.'),
  E('crab', 'Marginalia Crab', 38, 'crab', 14, [
    { kind: 'block', amount: 9 }, { kind: 'attack', amount: 9 }, { kind: 'attack', amount: 7 },
  ], 'Annotates with its claws.'),
  E('ghost', 'Footnote Ghost', 28, 'ghost', 210, [
    { kind: 'curse', card: 'soggy' }, { kind: 'attack', amount: 7 }, { kind: 'attack', amount: 10 },
  ], 'A citation nobody can find.'),
  E('squid', 'Inkwell Squid', 36, 'squid', 268, [
    { kind: 'attack', amount: 7 }, { kind: 'debuff', status: 'vuln', amount: 1 }, { kind: 'attack', amount: 12 },
  ], 'Writes in the margins. In you.'),
  E('turtle', 'Binding Turtle', 48, 'turtle', 120, [
    { kind: 'block', amount: 12 }, { kind: 'attack', amount: 8 }, { kind: 'buff', amount: 2 },
  ], 'Its shell is a first edition.'),
  E('heron', 'Reading Heron', 30, 'heron', 190, [
    { kind: 'attack', amount: 5, hits: 2 }, { kind: 'attack', amount: 11 }, { kind: 'block', amount: 7 },
  ], 'Shushes. With its beak.'),
  E('lamprey', 'Bookmark Lamprey', 34, 'lamprey', 330, [
    { kind: 'attack', amount: 6 }, { kind: 'curse', card: 'mildew' }, { kind: 'attack', amount: 9 },
  ], 'It always knows where you stopped.'),
];

ENEMIES.push(
  E('jelly', 'Gaslight Jelly', 30, 'jelly', 282, [
    { kind: 'debuff', status: 'vuln', amount: 1 }, { kind: 'attack', amount: 6, hits: 2 }, { kind: 'buff', amount: 2 },
  ], 'It glows. It lies about the exits.'),
  E('serpent', 'Stacks Serpent', 42, 'serpent', 96, [
    { kind: 'attack', amount: 10 }, { kind: 'curse', card: 'soggy' }, { kind: 'attack', amount: 6, hits: 2 },
  ], 'Seven shelves long. All of them hungry.'),
  E('owl', 'The Due-Date Owl', 34, 'owl', 32, [
    { kind: 'attack', amount: 7 }, { kind: 'block', amount: 10 }, { kind: 'attack', amount: 12 },
  ], 'It knows exactly how late you are.'),
);

const ELITES = [
  E('warden', 'The Drowned Warden', 78, 'warden', 200, [
    { kind: 'attack', amount: 12 }, { kind: 'block', amount: 14 }, { kind: 'attack', amount: 8, hits: 2 }, { kind: 'buff', amount: 3 },
  ], 'Still stamping due dates. On bones.'),
  E('choir', 'Choir of Wet Bells', 68, 'choir', 46, [
    { kind: 'summon', minion: 'moth' }, { kind: 'attack', amount: 10 }, { kind: 'debuff', status: 'weak', amount: 2 }, { kind: 'attack', amount: 14 },
  ], 'Every bell tolls a due date.'),
  E('indexer', 'The Indexer', 84, 'owl', 18, [
    { kind: 'curse', card: 'mildew' }, { kind: 'attack', amount: 9, hits: 2 },
    { kind: 'block', amount: 16 }, { kind: 'attack', amount: 16 },
  ], 'It files heroes under “former”.'),
];

const BOSS = E('archivist', 'THE SUNKEN ARCHIVIST', 144, 'archivist', 174, [
  { kind: 'attack', amount: 13 }, { kind: 'curse', card: 'barnacle' }, { kind: 'attack', amount: 9, hits: 2 },
  { kind: 'block', amount: 16 }, { kind: 'buff', amount: 3 }, { kind: 'attack', amount: 18 },
], 'It would rather drown the archive than lend a single page.');

const RELICS = [
  { id: 'brasskey', name: 'Brass Stack Key', icon: '⚿', text: 'Start each combat with 8 Block.', hook: 'combatBlock', amount: 8 },
  { id: 'oilflask', name: 'Oil Flask', icon: '🫙', text: '+1 Energy on the first turn of each combat.', hook: 'firstTurnEnergy', amount: 1 },
  { id: 'drygloves', name: 'Dry Gloves', icon: '🧤', text: 'Draw +1 card each turn.', hook: 'drawPerTurn', amount: 1 },
  { id: 'tidechart', name: 'Tide Chart', icon: '🗺', text: 'Flood rises every other turn instead of every turn.', hook: 'slowFlood', amount: 1 },
  { id: 'emberheart', name: 'Ember Heart', icon: '♥', text: 'Start each combat with 1 Strength.', hook: 'combatStrength', amount: 1 },
  { id: 'goldbookmark', name: 'Gold Bookmark', icon: '🔖', text: 'Gain 25% more gold from fights.', hook: 'goldBonus', amount: 25 },
  { id: 'warmtea', name: 'Thermos of Tea', icon: '☕', text: 'Heal 6 HP after each fight.', hook: 'healAfterFight', amount: 6 },
  { id: 'sparewick', name: 'Spare Wick', icon: '🕯', text: 'Exhausting a card lowers Flood by 1 more.', hook: 'exhaustFlood', amount: 1 },
  { id: 'ironbookmark', name: 'Iron Bookmark', icon: '⚓', text: 'Start each combat with 14 Block.', hook: 'combatBlock', amount: 14 },
  { id: 'secondlantern', name: 'Second Lantern', icon: '🏮', text: 'Start each combat with 2 Strength.', hook: 'combatStrength', amount: 2 },
  { id: 'tidebell', name: 'Tide Bell', icon: '🔔', text: 'Heal 10 HP after each fight.', hook: 'healAfterFight', amount: 10 },
  { id: 'gildedindex', name: 'Gilded Index', icon: '✦', text: 'Gain 50% more gold from fights.', hook: 'goldBonus', amount: 50 },
];

const POTIONS = [
  { id: 'tonic', name: 'Keeper’s Tonic', icon: '🧪', text: 'Heal 14 HP.' },
  { id: 'spark', name: 'Spark Oil', icon: '✦', text: 'Gain 2 Energy.' },
  { id: 'tar', name: 'Tar Bomb', icon: '●', text: 'Deal 12 damage to ALL enemies.' },
  { id: 'salt', name: 'Salt Ward', icon: '◇', text: 'Gain 14 Block.' },
  { id: 'embertonic', name: 'Ember Tonic', icon: '♨', text: 'Gain 2 Strength this combat.' },
  { id: 'ebb', name: 'Ebb Draught', icon: '🌊', text: 'Lower Flood by 3.' },
];

const EVENTS = [
  { id: 'shrine', title: 'A Dry Shrine', body: 'One shelf stayed dry. A candle still burns, impossibly, behind glass.',
    choices: [
      { label: 'Pray by lantern-light', detail: 'Heal 18 HP', effect: { heal: 18 } },
      { label: 'Take the candle', detail: 'Gain a relic, take 6 damage', effect: { relic: true, damage: 6 } },
    ] },
  { id: 'ferryman', title: 'The Ferryman of Stacks', body: '“A page for passage,” he says, poling a raft of atlases. “Or coin. I am not proud.”',
    choices: [
      { label: 'Pay 40 gold', detail: 'Upgrade a random card', effect: { gold: -40, upgradeRandom: true } },
      { label: 'Tear out a page', detail: 'Lose a random card, gain 55 gold', effect: { removeRandom: true, gold: 55 } },
    ] },
  { id: 'floodgate', title: 'The Old Floodgate', body: 'The wheel is rusted but true. Below, something knocks in a pattern. A warning, or an invitation?',
    choices: [
      { label: 'Crank it open', detail: 'Gain 70 gold and a Soggy Page', effect: { gold: 70, curse: 'soggy' } },
      { label: 'Seal it shut', detail: 'Heal 10 HP, gain a potion', effect: { heal: 10, potion: true } },
    ] },
  { id: 'reading', title: 'The Last Reading Room', body: 'A single chair, a single book, open to a page with your name already written in it.',
    choices: [
      { label: 'Read your page', detail: 'Add a rare card to your deck', effect: { rareCard: true } },
      { label: 'Close the book', detail: 'Remove a card from your deck', effect: { removeChoice: true } },
    ] },
  { id: 'lanterns', title: 'A Row of Lit Lanterns', body: 'Nine lanterns burn in a drowned corridor. The ninth is lit from inside the water.',
    choices: [
      { label: 'Take the ninth lantern', detail: 'Gain a relic, add a Barnacle Clump', effect: { relic: true, curse: 'barnacle' } },
      { label: 'Trim every wick', detail: 'Heal 14 HP and gain a potion', effect: { heal: 14, potion: true } },
    ] },
  { id: 'auction', title: 'The Sunken Auction', body: 'A crab in a bow tie auctions dry socks. The bidding is fierce. The socks are magnificent.',
    choices: [
      { label: 'Bid 60 gold', detail: 'Add a rare card to your deck', effect: { gold: -60, rareCard: true } },
      { label: 'Sell your driest page', detail: 'Lose a random card, gain 80 gold', effect: { removeRandom: true, gold: 80 } },
    ] },
];
