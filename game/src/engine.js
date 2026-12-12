// Run engine for Lanternfall Archive: branching map generation, turn-based
// card combat with enemy intents and a rising flood, reward drafts, rest
// sites, shops and events. Pure state + functions; render.js draws it and
// main.js wires input, so the whole run logic is testable headlessly.


let uid = 1;
const makeCard = (id, up = false) => ({ uid: uid++, def: CARD_BY_ID[id], up });
const hasRelic = (s, hook) => s.relics.some((r) => r.hook === hook);
const relicAmount = (s, hook) => s.relics.filter((r) => r.hook === hook).reduce((n, r) => n + r.amount, 0);

// ---------- branching map: 4 columns x 7 rows, then the boss ----------
function generateBranchingMap(rng) {
  const rows = 7, cols = 4, nodes = [];
  const kinds = ['fight', 'fight', 'fight', 'event', 'shop', 'treasure', 'elite', 'rest'];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let kind = pickOne(rng, kinds);
    if (r === 0) kind = 'fight';
    if (r === rows - 1) kind = (c === 1 || c === 2) ? 'rest' : pickOne(rng, ['elite', 'shop', 'fight']);
    if (r === 2 && c === 1) kind = 'treasure';
    if (r === 4 && c === 2) kind = 'elite';
    nodes.push({ id: `n${r}-${c}`, row: r, col: c, kind, next: [], done: false });
  }
  const at = (r, c) => nodes[r * cols + c];
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) {
    const targets = new Set([Math.max(0, Math.min(cols - 1, c + randInt(rng, -1, 1)))]);
    if (rng() < 0.55) targets.add(randInt(rng, 0, cols - 1));
    at(r, c).next = [...targets].sort().map((tc) => at(r + 1, tc).id);
  }
  // guarantee every node is reachable from the row below it
  for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!nodes.some((n) => n.row === r - 1 && n.next.includes(at(r, c).id))) {
      at(r - 1, c).next.push(at(r, c).id);
    }
  }
  const boss = { id: 'boss', row: rows, col: 1.5, kind: 'boss', next: [], done: false };
  for (let c = 0; c < cols; c++) at(rows - 1, c).next = ['boss'];
  return [...nodes, boss];
}

function startRun(seed) {
  const rng = makeRng(seed);
  const deck = [
    ...Array.from({ length: 5 }, () => makeCard('strike')),
    ...Array.from({ length: 4 }, () => makeCard('guard')),
    makeCard('flare'),
  ];
  return {
    seed, rng, screen: 'map', hp: 72, maxHp: 72, gold: 60,
    deck, relics: [], potions: [POTIONS[0], null],
    map: generateBranchingMap(rng), currentId: null, reachable: null,
    combat: null, reward: null, shop: null, event: null, message: '',
    stats: { fights: 0, cardsPlayed: 0, goldEarned: 0, turns: 0 },
    selected: null, deckView: false, log: [],
  };
}

const nodeById = (s, id) => s.map.find((n) => n.id === id);
function reachableNodes(s) {
  if (!s.currentId) return s.map.filter((n) => n.row === 0);
  return nodeById(s, s.currentId).next.map((id) => nodeById(s, id));
}

// ---------- combat ----------
function spawnEnemy(s, def, scale = 1) {
  const hp = Math.round(def.hp * scale);
  return { def, hp, maxHp: hp, block: 0, vuln: 0, weak: 0, burn: 0, strength: 0,
           intentAt: randInt(s.rng, 0, def.pattern.length - 1) };
}
const currentIntent = (e) => e.def.pattern[e.intentAt % e.def.pattern.length];

function startCombat(s, node) {
  const row = node.row;
  let foes;
  if (node.kind === 'boss') foes = [spawnEnemy(s, BOSS)];
  else if (node.kind === 'elite') foes = [spawnEnemy(s, pickOne(s.rng, ELITES))];
  else {
    const count = row >= 4 && s.rng() < 0.35 ? 2 : 1;
    foes = Array.from({ length: count }, () => spawnEnemy(s, pickOne(s.rng, ENEMIES), 1 + row * 0.04));
  }
  s.combat = {
    node, enemies: foes, turn: 0, energy: 3, block: relicAmount(s, 'combatBlock'),
    strength: relicAmount(s, 'combatStrength'), weak: 0, vuln: 0, flood: node.kind === 'boss' ? 3 : 1,
    drawPile: shuffleInPlace(s.rng, [...s.deck]), hand: [], discardPile: [], exhaustPile: [],
    retainBlock: false, over: false,
  };
  s.screen = 'combat'; s.selected = null;
  logLine(s, `${foes.map((f) => f.def.name).join(' & ')} blocks the way. The water is rising.`);
  beginPlayerTurn(s, true);
}

function logLine(s, text) { s.log = [text, ...s.log].slice(0, 4); }

function drawCards(s, n) {
  const c = s.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffleInPlace(s.rng, c.discardPile); c.discardPile = [];
      logLine(s, 'Discard pile reshuffled into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(s, first = false) {
  const c = s.combat;
  c.turn++; s.stats.turns++;
  if (!first && !c.retainBlock) c.block = 0;
  c.retainBlock = false;
  c.energy = 3 + (first ? relicAmount(s, 'firstTurnEnergy') : 0);
  drawCards(s, 5 + relicAmount(s, 'drawPerTurn'));
}

const aliveEnemies = (s) => s.combat.enemies.filter((e) => e.hp > 0);

function damageEnemy(s, e, amount) {
  const c = s.combat;
  let dmg = Math.max(0, amount + c.strength);
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked; e.hp -= dmg;
  return dmg;
}

function playCard(s, handIndex, targetIndex = 0) {
  const c = s.combat; if (!c || c.over) return false;
  const card = c.hand[handIndex]; if (!card) return false;
  const fx = cardFx(card);
  if (fx.unplayable || card.def.cost > c.energy) return false;
  const targets = card.def.target === 'all' ? aliveEnemies(s)
    : card.def.target === 'enemy' ? [aliveEnemies(s)[targetIndex] ?? aliveEnemies(s)[0]] : [];
  if (card.def.target !== 'self' && !targets[0]) return false;
  c.energy -= card.def.cost;
  c.hand.splice(handIndex, 1);
  s.stats.cardsPlayed++; s.selected = null;

  let dealt = 0;
  const hitAll = (fn) => targets.forEach(fn);
  if (fx.block) c.block += fx.block;
  if (fx.heal) s.hp = Math.min(s.maxHp, s.hp + fx.heal);
  if (fx.strength) c.strength += fx.strength;
  if (fx.energy) c.energy += fx.energy;
  if (fx.flood) c.flood = Math.max(0, Math.min(10, c.flood + fx.flood));
  if (fx.retainBlock) c.retainBlock = true;
  const baseDmg = (fx.dmg ?? 0) + (fx.dmgPerBlock ? c.block : 0) + (fx.dmgPerExhausted ? fx.dmgPerExhausted * c.exhaustPile.length : 0);
  if (baseDmg > 0) for (let h = 0; h < (fx.hits ?? 1); h++) hitAll((e) => { dealt += damageEnemy(s, e, baseDmg); });
  if (fx.blockFromDamage) c.block += dealt;
  hitAll((e) => { if (fx.vuln) e.vuln += fx.vuln; if (fx.weak) e.weak += fx.weak; if (fx.burn) e.burn += fx.burn; });
  if (fx.exhaustRandom && c.hand.length) exhaustCard(s, c.hand.splice(randInt(s.rng, 0, c.hand.length - 1), 1)[0]);
  if (fx.cycleHand) {
    const n = c.hand.length + (fx.cycleHand === 1 ? 1 : 0);
    c.discardPile.push(...c.hand); c.hand = []; drawCards(s, n);
  }
  if (fx.draw) drawCards(s, fx.draw);
  if (fx.discardRandom) for (let i = 0; i < fx.discardRandom && c.hand.length; i++)
    c.discardPile.push(c.hand.splice(randInt(s.rng, 0, c.hand.length - 1), 1)[0]);

  if (fx.exhaust) exhaustCard(s, card); else c.discardPile.push(card);
  logLine(s, `Played ${card.def.name}${dealt ? ` — ${dealt} damage` : ''}.`);
  checkCombatEnd(s);
  return true;
}

function exhaustCard(s, card) {
  const c = s.combat;
  c.exhaustPile.push(card);
  if (hasRelic(s, 'exhaustFlood')) c.flood = Math.max(0, c.flood - relicAmount(s, 'exhaustFlood'));
}

function usePotion(s, slot) {
  const c = s.combat, p = s.potions[slot];
  if (!p) return false;
  if (p.id === 'tonic') s.hp = Math.min(s.maxHp, s.hp + 14);
  else if (!c || c.over) return false;
  else if (p.id === 'spark') c.energy += 2;
  else if (p.id === 'salt') c.block += 14;
  else if (p.id === 'tar') aliveEnemies(s).forEach((e) => damageEnemy(s, e, 12));
  else if (p.id === 'embertonic') c.strength += 2;
  else if (p.id === 'ebb') c.flood = Math.max(0, c.flood - 3);
  s.potions[slot] = null;
  logLine(s, `Used ${p.name}.`);
  if (c) checkCombatEnd(s);
  return true;
}

function hurtPlayer(s, amount) {
  const c = s.combat;
  let dmg = amount;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; s.hp -= (dmg - blocked);
  return dmg - blocked;
}

// Enemy phase: burn ticks, intents resolve in order, then the flood rises.
function endTurn(s) {
  const c = s.combat; if (!c || c.over) return;
  for (const card of c.hand) {
    const fx = cardFx(card);
    if (fx.endTurnDamage) { s.hp -= fx.endTurnDamage; logLine(s, `${card.def.name} festers for ${fx.endTurnDamage}.`); }
  }
  c.discardPile.push(...c.hand); c.hand = []; s.selected = null;
  if (s.hp <= 0) return loseRun(s);

  for (const e of aliveEnemies(s)) {
    if (e.burn > 0) { e.hp -= e.burn; e.burn = Math.max(0, e.burn - 1); }
    if (e.hp <= 0) continue;
    const intent = currentIntent(e);
    e.intentAt++;
    if (intent.kind === 'attack') {
      let per = intent.amount + e.strength;
      if (e.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (intent.hits ?? 1); h++) hurtPlayer(s, per);
      logLine(s, `${e.def.name} hits for ${per}${intent.hits ? ` ×${intent.hits}` : ''}.`);
    } else if (intent.kind === 'block') { e.block += intent.amount; logLine(s, `${e.def.name} braces (+${intent.amount} Block).`); }
    else if (intent.kind === 'buff') { e.strength += intent.amount; logLine(s, `${e.def.name} swells with strength.`); }
    else if (intent.kind === 'debuff') { c[intent.status] += intent.amount; logLine(s, `${e.def.name} makes you ${intent.status === 'weak' ? 'Weak' : 'Vulnerable'}.`); }
    else if (intent.kind === 'curse') { c.discardPile.push(makeCard(intent.card)); s.deck.push(makeCard(intent.card)); logLine(s, `${e.def.name} slips a sodden page into your deck.`); }
    else if (intent.kind === 'summon' && aliveEnemies(s).length < 3) {
      c.enemies.push(spawnEnemy(s, ENEMIES.find((x) => x.id === intent.minion)));
      logLine(s, `${e.def.name} rings another creature awake.`);
    }
    if (e.vuln > 0) e.vuln--; if (e.weak > 0) e.weak--;
    if (s.hp <= 0) return loseRun(s);
  }
  if (checkCombatEnd(s)) return;

  // the flood: +1 a turn (Tide Chart slows it); above 6 it bites
  if (!hasRelic(s, 'slowFlood') || c.turn % 2 === 0) c.flood = Math.min(10, c.flood + 1);
  if (c.flood > 6) { const bite = c.flood - 6; s.hp -= bite; logLine(s, `Floodwater bites for ${bite}. Burn pages to push it back!`); }
  if (c.weak > 0) c.weak--; if (c.vuln > 0) c.vuln--;
  if (s.hp <= 0) return loseRun(s);
  beginPlayerTurn(s);
}

function checkCombatEnd(s) {
  const c = s.combat;
  if (!c || aliveEnemies(s).length) return false;
  c.over = true; s.stats.fights++;
  const node = c.node; node.done = true; s.currentId = node.id;
  if (node.kind === 'boss') { s.screen = 'victory'; return true; }
  const heal = relicAmount(s, 'healAfterFight');
  if (heal) s.hp = Math.min(s.maxHp, s.hp + heal);
  draftRewardCards(s, node);
  return true;
}

function loseRun(s) { s.hp = Math.max(0, s.hp); s.screen = 'defeat'; if (s.combat) s.combat.over = true; }

// ---------- rewards / rest / shop / event ----------
function draftRewardCards(s, node) {
  const byArch = ['ember', 'anchor', 'current'].map((arch) =>
    pickOne(s.rng, REWARD_POOL.filter((c) => c.arch === arch)));
  let gold = randInt(s.rng, 14, 26) + node.row * 4 + (node.kind === 'elite' ? 35 : 0);
  gold = Math.round(gold * (1 + relicAmount(s, 'goldBonus') / 100));
  s.gold += gold; s.stats.goldEarned += gold;
  const relic = node.kind === 'elite' || s.rng() < 0.18 ? grantRelic(s) : null;
  const potion = s.rng() < 0.3 ? pickOne(s.rng, POTIONS) : null;
  if (potion) { const slot = s.potions.indexOf(null); if (slot >= 0) s.potions[slot] = potion; }
  s.reward = { cards: byArch.map((d) => makeCard(d.id)), gold, relic, potion };
  s.screen = 'reward';
}

function grantRelic(s) {
  const fresh = RELICS.filter((r) => !s.relics.includes(r));
  if (!fresh.length) { s.gold += 40; return null; }
  const relic = pickOne(s.rng, fresh);
  s.relics.push(relic);
  return relic;
}

function takeRewardCard(s, index) {
  if (index >= 0 && s.reward.cards[index]) s.deck.push(s.reward.cards[index]);
  s.reward = null; s.screen = 'map';
}

function enterNode(s, node) {
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') return startCombat(s, node);
  node.done = true; s.currentId = node.id;
  if (node.kind === 'rest') { s.screen = 'rest'; }
  else if (node.kind === 'shop') {
    s.shop = {
      cards: Array.from({ length: 4 }, () => ({ card: makeCard(pickOne(s.rng, REWARD_POOL).id), price: randInt(s.rng, 45, 85), sold: false })),
      relic: { relic: pickOne(s.rng, RELICS.filter((r) => !s.relics.includes(r))) ?? null, price: 140, sold: false },
      removePrice: 75, removed: false,
    };
    s.screen = 'shop';
  } else if (node.kind === 'treasure') {
    const gold = randInt(s.rng, 60, 95); s.gold += gold; s.stats.goldEarned += gold;
    s.reward = { cards: [], gold, relic: grantRelic(s), potion: null, treasure: true };
    s.screen = 'reward';
  } else { s.event = pickOne(s.rng, EVENTS); s.screen = 'event'; }
}

function restHeal(s) { s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.3)); s.screen = 'map'; }
function upgradeCard(s, deckIndex) {
  const card = s.deck[deckIndex];
  if (card && !card.up && card.def.arch !== 'curse') { card.up = true; s.screen = 'map'; return true; }
  return false;
}

function resolveEventChoice(s, choiceIndex) {
  const fx = s.event.choices[choiceIndex].effect;
  if (fx.gold) { if (s.gold + fx.gold < 0) return false; s.gold += fx.gold; }
  if (fx.heal) s.hp = Math.min(s.maxHp, s.hp + fx.heal);
  if (fx.damage) s.hp -= fx.damage;
  if (fx.relic) grantRelic(s);
  if (fx.curse) s.deck.push(makeCard(fx.curse));
  if (fx.potion) { const slot = s.potions.indexOf(null); if (slot >= 0) s.potions[slot] = pickOne(s.rng, POTIONS); }
  if (fx.upgradeRandom) { const c = pickOne(s.rng, s.deck.filter((x) => !x.up && x.def.arch !== 'curse')); if (c) c.up = true; }
  if (fx.removeRandom && s.deck.length > 5) s.deck.splice(randInt(s.rng, 0, s.deck.length - 1), 1);
  if (fx.rareCard) s.deck.push(makeCard(pickOne(s.rng, REWARD_POOL.filter((c) => c.rarity === 'rare')).id));
  s.event = null;
  if (s.hp <= 0) return loseRun(s), true;
  s.screen = fx.removeChoice ? 'remove' : 'map';
  return true;
}
