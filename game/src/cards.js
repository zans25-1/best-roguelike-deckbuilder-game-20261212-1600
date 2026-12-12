// The card pool. A card is data: cost, type, rarity and an effect spec the
// combat engine interprets. `up` holds the upgraded (+) numbers.
export const KEYWORDS = {
  venom: 'Venom: takes that much damage at the start of its turn, then Venom drops by 1.',
  exposed: 'Exposed: takes 50% more damage from attacks.',
  dim: 'Dim: deals 25% less attack damage.',
  brightness: 'Brightness: your attacks deal that much extra damage.',
  tide: 'Tide: stronger if you already played a Tide card this turn.',
  exhaust: 'Exhaust: removed for the rest of this combat.',
  retain: 'Retain: stays in your hand at end of turn.',
};
const C = (id, name, cost, type, rarity, icon, text, fx, up = {}) =>
  ({ id, name, cost, type, rarity, icon, text, fx, up });

export const CARDS = [
  C('harpoon', 'Harpoon Jab', 1, 'attack', 'starter', '🪝', 'Deal {dmg} damage.', { dmg: 7 }, { dmg: 10 }),
  C('lantern-guard', 'Lantern Guard', 1, 'skill', 'starter', '🏮', 'Gain {block} Block.', { block: 6 }, { block: 9 }),
  C('net-cast', 'Net Cast', 1, 'skill', 'starter', '🕸️', 'Apply {dim} Dim. Gain {block} Block.', { dim: 1, block: 4 }, { dim: 2, block: 6 }),
  C('flare', 'Signal Flare', 0, 'skill', 'starter', '✨', 'Gain {energy} Energy. Exhaust.', { energy: 1, exhaust: true }, { energy: 2 }),
  C('tide-lash', 'Tide Lash', 1, 'attack', 'common', '🌊', 'Tide. Deal {dmg} damage. Tide bonus: +{tideDmg}.', { dmg: 5, tideDmg: 5, tide: true }, { dmg: 7, tideDmg: 7 }),
  C('undertow', 'Undertow', 1, 'skill', 'common', '🌀', 'Tide. Gain {block} Block. Tide bonus: draw {tideDraw}.', { block: 7, tideDraw: 1, tide: true }, { block: 10, tideDraw: 2 }),
  C('jelly-sting', 'Jelly Sting', 1, 'attack', 'common', '🪼', 'Deal {dmg} damage. Apply {venom} Venom.', { dmg: 4, venom: 3 }, { dmg: 6, venom: 5 }),
  C('venom-dart', 'Venom Dart', 0, 'attack', 'common', '🎯', 'Apply {venom} Venom.', { venom: 4 }, { venom: 7 }),
  C('pressure-wave', 'Pressure Wave', 2, 'attack', 'common', '💥', 'Deal {dmg} damage to ALL enemies.', { dmg: 8, aoe: true }, { dmg: 12 }),
  C('coral-wall', 'Coral Wall', 2, 'skill', 'common', '🪸', 'Gain {block} Block.', { block: 14 }, { block: 19 }),
  C('quick-current', 'Quick Current', 0, 'skill', 'common', '💨', 'Draw {draw} cards. Exhaust.', { draw: 2, exhaust: true }, { draw: 3 }),
  C('bright-lure', 'Bright Lure', 1, 'skill', 'common', '🔦', 'Apply {exposed} Exposed. Draw {draw}.', { exposed: 2, draw: 1 }, { exposed: 3, draw: 1 }),
  C('twin-hooks', 'Twin Hooks', 1, 'attack', 'common', '⚓', 'Deal {dmg} damage {hits} times.', { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }),
  C('shell-up', 'Shell Up', 1, 'skill', 'common', '🐚', 'Gain {block} Block. Retain.', { block: 6, retain: true }, { block: 9 }),
  C('deep-breath', 'Deep Breath', 1, 'skill', 'common', '🫧', 'Heal {heal} HP. Exhaust.', { heal: 5, exhaust: true }, { heal: 8 }),
  C('anchor-drop', 'Anchor Drop', 2, 'attack', 'uncommon', '⚓', 'Deal {dmg} damage. Gain {block} Block.', { dmg: 11, block: 6 }, { dmg: 15, block: 8 }),
  C('riptide', 'Riptide', 2, 'attack', 'uncommon', '🌪️', 'Tide. Deal {dmg} damage to ALL. Tide bonus: +{tideDmg}.', { dmg: 7, tideDmg: 6, aoe: true, tide: true }, { dmg: 10, tideDmg: 8 }),
  C('glass-eel', 'Glass Eel', 1, 'attack', 'uncommon', '🐍', 'Deal {dmg} damage. If it kills, gain {energy} Energy and draw {draw}.', { dmg: 8, killEnergy: 1, killDraw: 1 }, { dmg: 11, killEnergy: 1, killDraw: 2 }),
  C('ink-cloud', 'Ink Cloud', 1, 'skill', 'uncommon', '🦑', 'Apply {dim} Dim to ALL enemies. Gain {block} Block.', { dim: 2, dimAoe: true, block: 5 }, { dim: 3, block: 7 }),
  C('phosphor', 'Phosphor Bloom', 1, 'power', 'uncommon', '🌟', 'Gain {brightness} Brightness.', { brightness: 2 }, { brightness: 3 }),
  C('second-wind', 'Second Wind', 1, 'skill', 'uncommon', '🍃', 'Discard your hand. Draw that many +{draw}.', { redraw: 1, draw: 1 }, { redraw: 1, draw: 2 }),
  C('pearl-dive', 'Pearl Dive', 0, 'skill', 'uncommon', '🦪', 'Gain {gold} Gold. Draw {draw}. Exhaust.', { gold: 18, draw: 1, exhaust: true }, { gold: 30, draw: 2 }),
  C('siphon', 'Siphon Bloom', 2, 'attack', 'uncommon', '🌺', 'Deal {dmg} damage. Heal {heal} HP.', { dmg: 9, heal: 4 }, { dmg: 13, heal: 6 }),
  C('storm-lantern', 'Storm Lantern', 2, 'power', 'rare', '⛈️', 'At the start of your turn, gain {energyPerTurn} Energy.', { energyPerTurn: 1 }, { cost: 1 }),
  C('abyss-maw', 'Abyss Maw', 3, 'attack', 'rare', '🦈', 'Deal {dmg} damage. Apply {exposed} Exposed.', { dmg: 24, exposed: 2 }, { dmg: 32, exposed: 3 }),
  C('moon-tide', 'Moon Tide', 2, 'skill', 'rare', '🌙', 'Tide. Gain {block} Block and {energy} Energy. Tide bonus: draw {tideDraw}.', { block: 10, energy: 1, tideDraw: 2, tide: true }, { block: 14, energy: 1, tideDraw: 3 }),
  C('leviathan-song', 'Leviathan Song', 2, 'power', 'rare', '🐋', 'Your Venom ticks twice. Gain {brightness} Brightness.', { venomTwice: true, brightness: 1 }, { brightness: 2 }),
  C('nova-lantern', 'Nova Lantern', 3, 'attack', 'rare', '☀️', 'Deal {dmg} damage to ALL. Exhaust.', { dmg: 20, aoe: true, exhaust: true }, { dmg: 28 }),
  C('heart-of-reef', 'Heart of the Reef', 2, 'power', 'rare', '💎', 'Gain {blockPerTurn} Block at the start of your turn.', { blockPerTurn: 5 }, { blockPerTurn: 8 }),
  C('trench-king', 'Trench King’s Decree', 2, 'attack', 'rare', '👑', 'Deal {dmg} damage. It costs 1 less for each Tide card played this combat.', { dmg: 16, tideDiscount: true }, { dmg: 22 }),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'harpoon', 'harpoon', 'harpoon', 'harpoon',
  'lantern-guard', 'lantern-guard', 'lantern-guard', 'lantern-guard',
  'net-cast', 'flare',
];
export function cardFx(card) {
  const base = CARD_BY_ID[card.id];
  return card.upgraded ? { ...base.fx, ...base.up } : { ...base.fx };
}
export function cardCost(card, combat = null) {
  const base = CARD_BY_ID[card.id];
  let cost = card.upgraded && base.up.cost !== undefined ? base.up.cost : base.cost;
  if (base.fx.tideDiscount && combat) cost = Math.max(0, cost - combat.tidePlayedTotal);
  return cost;
}
export function cardText(card) {
  const base = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  return base.text.replace(/\{(\w+)\}/g, (_, k) => fx[k] ?? '');
}
export function rewardPool(rng, count, ownedIds = []) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = rng.weighted([['common', 62], ['uncommon', 28], ['rare', 10]]);
    const options = pool.filter((c) => c.rarity === rarity && !picks.includes(c.id));
    if (!options.length) continue;
    picks.push(rng.pick(options).id);
  }
  return picks;
}

// Relics: passive treasures from elites, shops and events.
export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', icon: '🧭', text: 'Start each combat with 6 Block.' },
  { id: 'oil-flask', name: 'Everfull Oil Flask', icon: '🛢️', text: 'Your first card each combat costs 0.' },
  { id: 'pearl-heart', name: 'Pearl Heart', icon: '🤍', text: 'Heal 4 HP after every combat.' },
  { id: 'serrated-hook', name: 'Serrated Hook', icon: '🪝', text: 'Attacks apply 1 Venom.' },
  { id: 'tide-chart', name: 'Tide Chart', icon: '🗺️', text: 'Draw 1 extra card on turn 1.' },
  { id: 'storm-bell', name: 'Storm Bell', icon: '🔔', text: 'Gain 1 Energy whenever an enemy dies.' },
  { id: 'gilded-shell', name: 'Gilded Shell', icon: '🐚', text: 'Gain 25% more Gold.' },
  { id: 'abyss-lens', name: 'Abyss Lens', icon: '🔭', text: 'Enemies start combat with 1 Exposed.' },
  { id: 'barnacle-plate', name: 'Barnacle Plate', icon: '🛡️', text: '+12 Max HP. Heal 12 now.' },
  { id: 'moon-pearl', name: 'Moon Pearl', icon: '🌕', text: 'Tide bonuses are doubled.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
