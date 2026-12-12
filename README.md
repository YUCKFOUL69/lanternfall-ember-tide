# lanternfall-ember-tide

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/YUCKFOUL69/lanternfall-ember-tide/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/YUCKFOUL69/lanternfall-ember-tide/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Lanternfall Archive: Ember Tide** — a roguelike deckbuilder about a lighthouse keeper
descending a drowning library. Every turn the flood rises; burning pages
(exhausting cards) pushes it back but shrinks your deck for the rest of the
fight. Build toward one of three archetypes — **Ember** (burn for damage),
**Anchor** (Block becomes a weapon), **Current** (draw/discard for Energy) —
across a branching map of fights, elites, rests, shops, events and treasure,
ending at The Sunken Archivist.

## Run it

```sh
# any static server, or just open the file in desktop Chrome:
python3 -m http.server -d game 8080   # then http://localhost:8080
# make.fun hand-in (writes game/, screenshots/, dossier.json):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

No build step, no dependencies, no network requests: all art is inline
SVG/CSS and all sound is synthesised WebAudio.

## How to play

- **Mouse:** click a card, then click a target if it needs one. Click a
  glowing room on the map to descend. Potions and the deck viewer are in the
  top bar.
- **Keyboard:** `1`–`9` play cards, `Space`/`Enter` ends the turn, `D`
  toggles the deck viewer, `M` mutes, `Esc` cancels.
- Enemy **intent** (⚔ attack, 🛡 block, ↑ buff, 💧 curse…) is shown above
  each foe — plan around it. The **🌊 Flood** meter rises each turn and
  bites above 6; exhaust cards to lower it.
- After each fight, draft 1 of 3 cards (one per archetype) or skip. Rest to
  heal or upgrade a card, shop for cards/relics/removal, and choose carefully
  in events. HP, gold, deck, relics and potions persist for the whole run;
  kill the boss to win, hit 0 HP and the water takes the lantern.

## What's inside

- **39 cards** (starter, 11 per archetype, sodden curses), every one
  upgradeable, with illustrated SVG faces
- **11 enemies + 3 elites + 1 boss** (The Sunken Archivist, 144 HP), each
  with a seeded intent pattern spelled out above it (⚔ ATTACK 9×2, 💧
  CURSES YOUR DECK…)
- **Branching seeded map (4×7 rooms + boss)**, 12 relics, 6 potions,
  6 events, shop, rest sites, treasure; the arena water level tracks the
  Flood gauge in real time
- `game/src/` split by job: `cards.js`, `enemies.js`, `engine.js`
  (map/combat/rewards), `render.js`, `art.js` (SVG), `audio.js` (synth),
  `rng.js` (seeded), `main.js` (input)
- Screenshots in `screenshots/` are real renders of the game at 1280×720
  (`#shot-combat`, `#shot-map`, `#shot-reward`, `#shot-boss` build the same
  fixed seeded states through the real engine)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
