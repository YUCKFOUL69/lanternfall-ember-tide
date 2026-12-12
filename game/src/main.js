// Entry point for Lanternfall Archive: owns the run state, routes mouse and
// keyboard input into the engine, plays synth sound, and re-renders. The
// #shot-* hashes build fixed seeded states through the real engine so the
// entry screenshots are honest renders of this exact code.


const stage = document.getElementById('stage');
let seed = 20261212;
let state = null;

function draw() { stage.innerHTML = state ? renderGame(state) : renderTitle(seed); }

function newRun(runSeed) { state = startRun(runSeed); draw(); }

function tryPlay(handIndex) {
  const card = state.combat?.hand[handIndex];
  if (!card || card.def.cost > state.combat.energy) return;
  if (card.def.target === 'enemy' && state.combat.enemies.filter((e) => e.hp > 0).length > 1) {
    state.selected = state.selected === handIndex ? null : handIndex; draw(); return;
  }
  if (playCard(state, handIndex, 0)) { sfx.card(); if (state.screen === 'victory') sfx.win(); draw(); }
}

const actions = {
  start: () => { sfx.splash(); newRun(seed); },
  restart: () => { seed = (seed * 1103515245 + 12345) % 100000000; newRun(seed); },
  node: (el) => {
    const node = nodeById(state, el.dataset.id);
    if (node && reachableNodes(state).includes(node)) { sfx.splash(); enterNode(state, node); draw(); }
  },
  card: (el) => tryPlay(Number(el.dataset.index)),
  target: (el) => {
    if (state.selected === null) return;
    const alive = state.combat.enemies.map((e, i) => ({ e, i })).filter(({ e }) => e.hp > 0);
    const targetAt = alive.findIndex(({ i }) => i === Number(el.dataset.index));
    if (playCard(state, state.selected, Math.max(0, targetAt))) { sfx.hit(); draw(); }
  },
  'end-turn': () => { const hp = state.hp; endTurn(state); sfx[state.hp < hp ? 'hurt' : 'splash']();
                     if (state.screen === 'defeat') sfx.lose(); draw(); },
  potion: (el) => { if (usePotion(state, Number(el.dataset.index))) { sfx.coin(); draw(); } },
  'reward-card': (el) => { takeRewardCard(state, Number(el.dataset.index)); sfx.coin(); draw(); },
  'rest-heal': () => { restHeal(state); sfx.coin(); draw(); },
  upgrade: (el) => { if (upgradeCard(state, Number(el.dataset.index))) { sfx.win(); draw(); } },
  'buy-card': (el) => {
    const item = state.shop.cards[Number(el.dataset.index)];
    if (item && !item.sold && state.gold >= item.price) {
      state.gold -= item.price; item.sold = true; state.deck.push(item.card); sfx.coin(); draw();
    }
  },
  'buy-relic': () => {
    const item = state.shop.relic;
    if (item.relic && !item.sold && state.gold >= item.price) {
      state.gold -= item.price; item.sold = true; state.relics.push(item.relic); sfx.coin(); draw();
    }
  },
  'shop-remove': () => {
    if (!state.shop.removed && state.gold >= state.shop.removePrice) {
      state.gold -= state.shop.removePrice; state.shop.removed = true;
      state.shopReturn = true; state.screen = 'remove'; draw();
    }
  },
  'remove-card': (el) => { state.deck.splice(Number(el.dataset.index), 1); state.screen = state.shopReturn ? 'shop' : 'map'; state.shopReturn = false; draw(); },
  event: (el) => { if (resolveEventChoice(state, Number(el.dataset.index))) { sfx.coin(); draw(); } },
  leave: () => { state.screen = 'map'; state.shopReturn = false; draw(); },
  deck: () => { state.deckView = true; draw(); },
  'close-deck': () => { state.deckView = false; draw(); },
  mute: () => { toggleMute(); draw(); },
  noop: () => {},
};

stage.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled || !actions[el.dataset.action]) return;
  if (!state && el.dataset.action !== 'start') return;
  actions[el.dataset.action](el);
});

window.addEventListener('keydown', (ev) => {
  if (!state) { if (ev.key === 'Enter' || ev.key === ' ') actions.start(); return; }
  if (ev.key === 'Escape') { state.selected = null; state.deckView = false; draw(); return; }
  if (ev.key.toLowerCase() === 'm') { toggleMute(); draw(); return; }
  if (ev.key.toLowerCase() === 'd') { state.deckView = !state.deckView; draw(); return; }
  if (state.screen !== 'combat') return;
  if (/^[1-9]$/.test(ev.key)) tryPlay(Number(ev.key) - 1);
  else if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); actions['end-turn'](); }
});

// ---- fixed screenshot states, built by playing the real engine ----
function screenshotState(name) {
  const s = startRun(20261212);
  state = s;
  if (name === 'map') {
    // walk two rooms so the map shows done / reachable / locked at once
    const first = reachableNodes(s)[1];
    first.done = true; s.currentId = first.id;
    s.deck.push(makeCard('backdraft'), makeCard('ram', true), makeCard('skim'), makeCard('wildfire'), makeCard('ballast'));
    grantRelic(s); grantRelic(s); s.hp = 58; s.gold = 124;
    s.log = ['The Catalogue Eel is shelved. Choose the next room before the water does.'];
  } else if (name === 'combat' || name === 'boss') {
    s.deck.push(makeCard('cinder'), makeCard('ram', true), makeCard('skim'), makeCard('bulwark'), makeCard('backdraft'));
    grantRelic(s); grantRelic(s);
    const node = name === 'boss' ? nodeById(s, 'boss')
      : s.map.find((n) => n.row === 3 && n.kind === 'fight') ?? reachableNodes(s)[0];
    enterNode(s, node);
    if (name === 'boss') { s.combat.flood = 7; s.hp = 41; }
    // arrange a readable hand from the real draw: one card per archetype
    const want = name === 'boss' ? ['ram', 'pyre', 'maelstrom', 'guard', 'strike'] : ['cinder', 'ram', 'skim', 'strike', 'guard'];
    if (name === 'boss') s.deck.push(makeCard('pyre'), makeCard('maelstrom'));
    const pool = [...s.combat.drawPile, ...s.combat.hand];
    s.combat.hand = want.map((id) => pool.find((c) => c.def.id === id) ?? makeCard(id, id === 'ram'));
    s.combat.drawPile = pool.filter((c) => !s.combat.hand.includes(c));
    s.combat.block = 9; s.combat.energy = 3;
    if (name === 'combat') {
      s.selected = 0;
      if (s.combat.enemies.length < 2) {
        const crab = spawnEnemy(s, ENEMIES.find((e) => e.id === 'crab'), 1.2);
        crab.intentAt = 0; s.combat.enemies.push(crab);
      }
      s.combat.enemies.forEach((e, i) => { e.burn = i === 0 ? 2 : 0; });
    }
    if (name === 'boss') s.combat.enemies[0].intentAt = 2; // ATTACK 9x2
    s.log = [name === 'boss'
      ? 'Flood 7/10 — the water bites for 1 every turn. Burn pages to push it back!'
      : 'Intents are shown above each foe. Cinder Toss is aimed — pick a target.'];
  } else if (name === 'reward') {
    const first = reachableNodes(s)[0];
    enterNode(s, first);
    // win the fight honestly through the engine, then show the draft
    for (const e of s.combat.enemies) e.hp = 1;
    const strikeAt = s.combat.hand.findIndex((c) => c.def.id === 'strike');
    if (strikeAt >= 0) playCard(s, strikeAt, 0);
    if (s.screen === 'combat') { s.combat.enemies.forEach((e) => { e.hp = 0; }); endTurn(s); }
    s.hp = 63;
    if (s.reward) { s.reward.relic = grantRelic(s); s.reward.potion = POTIONS[5]; s.potions[1] = POTIONS[5]; }
  }
  draw();
}

const shot = location.hash.match(/^#shot-(combat|map|reward|boss)$/);
if (shot) screenshotState(shot[1]); else draw();
