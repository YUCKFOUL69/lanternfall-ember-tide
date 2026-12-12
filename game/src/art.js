// Hand-drawn inline SVG art for Lanternfall Archive: the lantern keeper and
// every archive creature are original vector shapes drawn in code — no image
// files, no external assets. Each creature is a silhouette with one readable
// feature (moth wings, eel ribbon, crab claw, bell choir…) at thumbnail size.

const body = (hue, inner) => `
  <ellipse cx="60" cy="104" rx="42" ry="8" fill="rgba(0,0,0,.35)"/>
  <g fill="hsl(${hue} 45% 34%)" stroke="hsl(${hue} 60% 16%)" stroke-width="3" stroke-linejoin="round">${inner}</g>
  <circle cx="48" cy="52" r="5" fill="#ffe9a8"/><circle cx="72" cy="52" r="5" fill="#ffe9a8"/>
  <circle cx="48" cy="52" r="2" fill="#14202a"/><circle cx="72" cy="52" r="2" fill="#14202a"/>`;

const SHAPES = {
  moth: (h) => body(h, `<path d="M58 40 Q10 6 14 52 Q16 84 56 74 Z" fill="hsl(${h} 65% 52%)"/><path d="M62 40 Q110 6 106 52 Q104 84 64 74 Z" fill="hsl(${h} 65% 52%)"/><ellipse cx="60" cy="62" rx="15" ry="34"/><path d="M52 30 Q40 12 30 10 M68 30 Q80 12 90 10" fill="none"/>`),
  eel: (h) => body(h, `<path d="M24 96 Q20 50 52 44 Q92 38 88 70 Q85 96 60 92 Q40 88 48 68" fill="none" stroke-width="17" stroke="hsl(${h} 55% 40%)"/><path d="M84 34 L104 20 L98 44 Z"/>`),
  crab: (h) => body(h, `<ellipse cx="60" cy="72" rx="38" ry="26"/><circle cx="16" cy="44" r="17"/><circle cx="104" cy="44" r="17"/><path d="M28 92 L8 104 M44 96 L32 110 M92 92 L112 104 M76 96 L88 110" fill="none" stroke-width="6"/>`),
  ghost: (h) => body(h, `<path d="M28 104 L28 56 Q28 22 60 22 Q92 22 92 56 L92 104 L78 90 L64 104 L50 90 L38 104 Z" fill="hsl(${h} 40% 72%)" opacity=".92"/><path d="M44 74 Q60 84 76 74" fill="none"/>`),
  squid: (h) => body(h, `<path d="M34 66 Q34 18 60 14 Q86 18 86 66 L76 58 L68 72 L60 58 L52 72 L44 58 Z"/><path d="M40 70 Q30 92 20 100 M52 74 Q48 96 40 106 M68 74 Q72 96 80 106 M80 70 Q90 92 100 100" fill="none" stroke-width="7"/>`),
  turtle: (h) => body(h, `<path d="M16 88 Q20 40 60 38 Q100 40 104 88 Z"/><path d="M38 44 L60 84 L82 44 M24 66 L96 66" fill="none" stroke="hsl(${h} 45% 22%)"/><circle cx="60" cy="30" r="13"/>`),
  heron: (h) => body(h, `<ellipse cx="58" cy="74" rx="30" ry="24"/><path d="M78 62 Q96 40 88 22" fill="none" stroke-width="11" stroke="hsl(${h} 50% 42%)"/><path d="M88 22 L116 30 L90 36 Z" fill="#f2b544"/><path d="M52 96 L50 112 M68 96 L70 112" fill="none" stroke-width="5"/>`),
  lamprey: (h) => body(h, `<path d="M30 104 Q26 44 60 34 Q94 44 90 104 L76 92 L64 104 L52 92 L40 104 Z"/><circle cx="60" cy="66" r="15" fill="#7a2436"/><path d="M50 58 L54 68 L60 56 L66 68 L70 58" fill="#ffe9a8" stroke="none"/>`),
  warden: (h) => body(h, `<path d="M36 108 L42 44 L60 30 L78 44 L84 108 Z"/><rect x="34" y="18" width="52" height="14" rx="4" fill="#f2b544"/><path d="M88 50 L104 96" stroke="#d8c9a3" stroke-width="6" fill="none"/><circle cx="90" cy="44" r="9" fill="#ffd76a"/>`),
  choir: (h) => body(h, `<path d="M60 14 L84 66 L36 66 Z" fill="hsl(${h} 70% 48%)"/><path d="M22 44 L40 84 L6 84 Z M98 44 L114 84 L80 84 Z" fill="hsl(${h} 60% 40%)"/><circle cx="60" cy="76" r="9" fill="#5b4320"/><rect x="8" y="88" width="104" height="8" rx="3" fill="#3a2c18"/>`),
  archivist: (h) => body(h, `<path d="M24 110 L34 36 Q60 12 86 36 L96 110 L78 96 L62 110 L46 96 L32 110 Z"/><path d="M34 36 Q60 54 86 36 L82 20 Q60 34 38 20 Z" fill="#f2b544"/><path d="M14 70 Q2 92 12 104 M106 70 Q118 92 108 104" fill="none" stroke-width="9"/><rect x="46" y="66" width="28" height="20" rx="2" fill="#e8dcc0"/><path d="M60 66 L60 86" stroke="#8a7648"/>`),
};

SHAPES.jelly = (h) => body(h, `<path d="M24 66 Q24 16 60 14 Q96 16 96 66 Q84 56 72 66 Q60 56 48 66 Q36 56 24 66 Z" fill="hsl(${h} 70% 62%)" opacity=".92"/><path d="M34 68 Q28 90 36 106 M50 70 Q46 94 52 108 M68 70 Q74 94 68 108 M84 68 Q92 90 84 106" fill="none" stroke="hsl(${h} 75% 70%)" stroke-width="6"/><circle cx="60" cy="38" r="12" fill="#ffe9a8" opacity=".85"/>`);
SHAPES.serpent = (h) => body(h, `<path d="M14 100 Q40 78 58 92 Q82 110 100 84 Q112 66 96 52" fill="none" stroke="hsl(${h} 55% 38%)" stroke-width="20"/><path d="M84 58 Q84 30 104 24 L114 40 Q100 54 88 66 Z" fill="hsl(${h} 55% 44%)"/><path d="M104 38 L120 34 M104 42 L118 48" stroke="#e86a4a" stroke-width="3" fill="none"/><path d="M30 88 L38 72 M54 94 L60 76 M80 96 L88 80" stroke="hsl(${h} 60% 24%)" stroke-width="5" fill="none"/>`);
SHAPES.owl = (h) => body(h, `<ellipse cx="60" cy="66" rx="36" ry="44"/><path d="M30 34 L42 14 L54 30 M90 34 L78 14 L66 30" fill="hsl(${h} 55% 30%)"/><circle cx="46" cy="50" r="14" fill="#f6ecd2"/><circle cx="74" cy="50" r="14" fill="#f6ecd2"/><path d="M54 64 L66 64 L60 76 Z" fill="#f2b544"/><path d="M28 62 Q8 84 24 104 M92 62 Q112 84 96 104" fill="none" stroke-width="10"/><path d="M44 96 Q60 88 76 96" fill="none" stroke="#f2b544" stroke-width="4"/>`);

// Illustrated card faces: a little flooded-library scene per archetype, so a
// hand reads as pictures first and text second at thumbnail size.
function cardArt(def) {
  const scenes = {
    ember: `<rect width="120" height="64" fill="#5a2410"/><circle cx="60" cy="40" r="24" fill="#e06a2c" opacity=".55"/><path d="M60 8 Q78 30 70 46 Q64 58 52 52 Q40 44 48 26 Q54 14 60 8 Z" fill="#f2b544"/><path d="M60 26 Q70 38 64 48 Q56 54 52 44 Q50 34 60 26 Z" fill="#ffe9a8"/><path d="M14 60 L34 44 L48 60 M72 60 L88 42 L106 60" stroke="#2a1206" stroke-width="5" fill="none"/>`,
    anchor: `<rect width="120" height="64" fill="#1d3a4d"/><path d="M0 48 Q20 38 40 48 T80 48 T120 48 L120 64 L0 64 Z" fill="#2f6d86"/><g stroke="#d8e6ee" stroke-width="6" fill="none" stroke-linecap="round"><circle cx="60" cy="14" r="7"/><path d="M60 21 L60 52 M38 34 L82 34 M34 44 Q38 58 60 56 Q82 58 86 44"/></g><path d="M34 44 L28 38 M34 44 L42 40 M86 44 L92 38 M86 44 L78 40" stroke="#d8e6ee" stroke-width="5" fill="none"/>`,
    current: `<rect width="120" height="64" fill="#0d3d3a"/><path d="M0 22 Q20 10 40 22 T80 22 T120 22" stroke="#39c2c9" stroke-width="7" fill="none"/><path d="M0 40 Q20 28 40 40 T80 40 T120 40" stroke="#2fb3a6" stroke-width="7" fill="none"/><path d="M0 56 Q20 46 40 56 T80 56 T120 56" stroke="#9fe8ee" stroke-width="6" fill="none"/><circle cx="94" cy="14" r="8" fill="#ffe9a8"/>`,
    starter: `<rect width="120" height="64" fill="#2c2413"/><circle cx="60" cy="32" r="26" fill="#f2b544" opacity=".4"/><rect x="46" y="14" width="28" height="38" rx="5" fill="#3a2c18" stroke="#f2b544" stroke-width="3"/><circle cx="60" cy="33" r="10" fill="#ffd76a"/><path d="M52 14 Q60 4 68 14" stroke="#f2b544" stroke-width="3" fill="none"/>`,
    curse: `<rect width="120" height="64" fill="#24382c"/><path d="M60 6 Q84 34 84 46 Q84 60 60 60 Q36 60 36 46 Q36 34 60 6 Z" fill="#39c2c9" opacity=".8"/><ellipse cx="50" cy="42" rx="6" ry="10" fill="#d9f6f8" opacity=".8"/>`,
  };
  return `<svg class="card-scene" viewBox="0 0 120 64" aria-hidden="true">${scenes[def.arch] ?? scenes.starter}</svg>`;
}

function enemyArt(def, big = false) {
  const shape = SHAPES[def.art] ?? SHAPES.ghost;
  return `<svg class="foe-art${big ? ' big' : ''}" viewBox="0 0 120 118" role="img" aria-label="${def.name}">${shape(def.hue)}</svg>`;
}

function keeperArt() {
  return `<svg class="keeper-art" viewBox="0 0 120 118" role="img" aria-label="The lantern keeper">
    <ellipse cx="60" cy="108" rx="34" ry="7" fill="rgba(0,0,0,.4)"/>
    <path d="M38 108 L46 52 Q60 40 74 52 L82 108 Z" fill="#274b5c" stroke="#12262f" stroke-width="3"/>
    <path d="M46 52 Q60 62 74 52 L72 40 Q60 32 48 40 Z" fill="#f2b544"/>
    <circle cx="60" cy="34" r="13" fill="#e8c39a" stroke="#8a5a34" stroke-width="2"/>
    <path d="M44 30 Q60 12 76 30 L80 24 Q60 4 40 24 Z" fill="#17333f"/>
    <circle cx="55" cy="34" r="2" fill="#14202a"/><circle cx="65" cy="34" r="2" fill="#14202a"/>
    <path d="M78 62 L96 76" stroke="#e8c39a" stroke-width="7" stroke-linecap="round"/>
    <g><rect x="88" y="72" width="20" height="26" rx="4" fill="#3a2c18" stroke="#f2b544" stroke-width="2"/>
    <circle cx="98" cy="85" r="7" fill="#ffd76a"/><circle cx="98" cy="85" r="13" fill="rgba(255,196,64,.28)"/></g>
    <path d="M44 66 L30 84" stroke="#e8c39a" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
}

const NODE_ICONS = {
  fight: '⚔', elite: '☠', boss: '♛', rest: '🕯', shop: '⚖', event: '?', treasure: '✦',
};
const NODE_LABELS = {
  fight: 'Fight', elite: 'Elite', boss: 'THE ARCHIVIST', rest: 'Rest', shop: 'Shop', event: 'Event', treasure: 'Treasure',
};
