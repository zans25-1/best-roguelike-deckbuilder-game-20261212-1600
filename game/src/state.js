// Run state and the combat engine. Pure logic, no DOM: render.js draws this,
// main.js feeds it clicks and keys, and every action returns effect events
// (damage numbers, heals, deaths) for the presentation layer to animate.
import { makeRng } from './rng.js';
import { CARD_BY_ID, STARTER_DECK, cardCost, cardFx, rewardPool } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';

let uid = 1;
export const makeCard = (id, upgraded = false) => ({ uid: uid++, id, upgraded });

export function generateMap(rng) {
  const floors = [];
  const FLOORS = 9;
  for (let f = 0; f < FLOORS; f++) {
    const count = f === FLOORS - 1 ? 1 : f === 0 ? 3 : rng.int(2, 3);
    const nodes = [];
    for (let c = 0; c < count; c++) {
      let type = 'battle';
      if (f === FLOORS - 1) type = 'boss';
      else if (f === FLOORS - 2) type = c === 0 ? 'rest' : rng.pick(['rest', 'shop', 'event']);
      else if (f === 0) type = 'battle';
      else type = rng.weighted([['battle', 46], ['event', 16], ['shop', 12], ['rest', 12], ['elite', 14]]);
      if (f < 3 && type === 'elite') type = 'battle';
      nodes.push({ id: `f${f}n${c}`, floor: f, col: c, type, links: [], done: false });
    }
    floors.push(nodes);
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    for (const node of floors[f]) {
      const next = floors[f + 1];
      const near = next.filter((n) => Math.abs(n.col - node.col) <= 1);
      node.links = rng.shuffle(near.length ? near : next).slice(0, rng.int(1, Math.min(2, near.length || 1))).map((n) => n.id);
    }
    // every next-floor node must be reachable from somewhere
    for (const n of floors[f + 1]) {
      if (!floors[f].some((p) => p.links.includes(n.id))) {
        rng.pick(floors[f]).links.push(n.id);
      }
    }
  }
  return floors;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'title',
    hp: 80, maxHp: 80, gold: 60,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], potions: [],
    map: generateMap(rng), floor: -1, nodeId: null,
    combat: null, reward: null, event: null, shop: null,
    stats: { combats: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
    log: [],
  };
}
export const hasRelic = (run, id) => run.relics.includes(id);
export function gainGold(run, amount) {
  const total = Math.round(amount * (hasRelic(run, 'gilded-shell') ? 1.25 : 1));
  run.gold += total; run.stats.goldEarned += total;
  return total;
}
export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}
export function addRelic(run, id) {
  if (hasRelic(run, id)) return false;
  run.relics.push(id);
  if (id === 'barnacle-plate') { run.maxHp += 12; heal(run, 12); }
  return true;
}

// ---------- combat ----------
export function startCombat(run, nodeType) {
  const ids = encounterFor(run.rng, run.floor, nodeType);
  const scale = nodeType === 'boss' ? 1 : 1 + Math.max(0, run.floor - 2) * 0.04;
  const enemies = ids.map((id, i) => {
    const def = ENEMIES[id];
    const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * scale);
    return {
      key: i, id, name: def.name, kind: def.kind, hue: def.hue,
      hp, maxHp: hp, block: 0, venom: 0, exposed: hasRelic(run, 'abyss-lens') ? 1 : 0,
      dim: 0, brightness: 0, moveIndex: run.rng.int(0, def.moves.length - 1),
      elite: !!def.elite, boss: !!def.boss, dead: false,
    };
  });
  const combat = {
    nodeType, enemies, turn: 0, energy: 0, maxEnergy: 3,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    playerBlock: hasRelic(run, 'brass-compass') ? 6 : 0,
    brightness: 0, dim: 0, venom: 0,
    tideThisTurn: 0, tidePlayedTotal: 0, cardsThisTurn: 0,
    powers: { energyPerTurn: 0, blockPerTurn: 0, venomTwice: false },
    over: false, won: false,
  };
  run.combat = combat;
  run.screen = 'combat';
  run.stats.combats++;
  if (nodeType === 'elite') run.stats.elites++;
  return beginTurn(run);
}
function drawCards(run, n, events) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      events.push({ kind: 'shuffle' });
    }
    if (c.hand.length >= 10) break;
    c.hand.push(c.drawPile.pop());
  }
}
export function beginTurn(run) {
  const c = run.combat;
  const events = [];
  c.turn++; run.stats.turns++;
  c.energy = c.maxEnergy + c.powers.energyPerTurn;
  c.tideThisTurn = 0; c.cardsThisTurn = 0;
  if (c.turn > 1) c.playerBlock = 0;
  if (c.powers.blockPerTurn) c.playerBlock += c.powers.blockPerTurn;
  if (run.venomTick) { /* player venom handled in endTurn */ }
  drawCards(run, 5 + (c.turn === 1 && hasRelic(run, 'tide-chart') ? 1 : 0), events);
  events.push({ kind: 'turn', turn: c.turn });
  return events;
}
function damageEnemy(run, enemy, raw, events, { attack = true } = {}) {
  const c = run.combat;
  if (enemy.dead) return 0;
  let dmg = raw;
  if (attack) {
    dmg += c.brightness;
    if (c.dim > 0) dmg = Math.floor(dmg * 0.75);
    if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  }
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  run.stats.damageDealt += dealt;
  events.push({ kind: 'damage', target: `enemy-${enemy.key}`, amount: dealt, blocked });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    events.push({ kind: 'death', target: `enemy-${enemy.key}`, name: enemy.name });
    if (hasRelic(run, 'storm-bell')) { c.energy += 1; events.push({ kind: 'energy', amount: 1 }); }
  }
  return dealt;
}
function damagePlayer(run, raw, events) {
  const c = run.combat;
  const blocked = Math.min(c.playerBlock, raw);
  c.playerBlock -= blocked;
  const dealt = raw - blocked;
  run.hp -= dealt;
  events.push({ kind: 'damage', target: 'player', amount: dealt, blocked });
  return dealt;
}
export function playCard(run, handIndex, targetKey = null) {
  const c = run.combat;
  const events = [];
  const card = c.hand[handIndex];
  if (!card || c.over) return { ok: false, events };
  const def = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  const needsTarget = def.type === 'attack' && !fx.aoe;
  const alive = c.enemies.filter((e) => !e.dead);
  let target = alive.find((e) => e.key === targetKey) || alive[0];
  if (needsTarget && !target) return { ok: false, events };
  let cost = cardCost(card, c);
  if (hasRelic(run, 'oil-flask') && !c.firstCardPlayed) cost = 0;
  if (cost > c.energy) return { ok: false, reason: 'energy', events };
  c.energy -= cost;
  c.hand.splice(handIndex, 1);
  c.cardsThisTurn++; c.firstCardPlayed = true; run.stats.cardsPlayed++;
  const tideBonus = fx.tide && c.tideThisTurn > 0;
  const tideMult = hasRelic(run, 'moon-pearl') ? 2 : 1;
  if (fx.tide) { c.tideThisTurn++; c.tidePlayedTotal++; }
  events.push({ kind: 'play', card: def.name, icon: def.icon });
  const targets = fx.aoe || fx.dimAoe ? alive : target ? [target] : [];
  let killed = false;
  if (fx.dmg) {
    const total = fx.dmg + (tideBonus && fx.tideDmg ? fx.tideDmg * tideMult : 0);
    for (const t of targets) {
      for (let h = 0; h < (fx.hits || 1); h++) {
        damageEnemy(run, t, total, events);
        if (hasRelic(run, 'serrated-hook') && def.type === 'attack' && !t.dead) t.venom += 1;
      }
      if (t.dead) killed = true;
    }
  }
  if (fx.venom) for (const t of targets) if (!t.dead) { t.venom += fx.venom; events.push({ kind: 'status', target: `enemy-${t.key}`, text: `☠️ ${fx.venom} Venom` }); }
  if (fx.exposed) for (const t of targets) if (!t.dead) { t.exposed += fx.exposed; events.push({ kind: 'status', target: `enemy-${t.key}`, text: `🎯 Exposed` }); }
  if (fx.dim) for (const t of targets) if (!t.dead) { t.dim += fx.dim; events.push({ kind: 'status', target: `enemy-${t.key}`, text: `🌀 Dim` }); }
  if (fx.block) { c.playerBlock += fx.block; events.push({ kind: 'block', target: 'player', amount: fx.block }); }
  if (fx.energy) { c.energy += fx.energy; events.push({ kind: 'energy', amount: fx.energy }); }
  if (fx.heal) { const h = heal(run, fx.heal); if (h) events.push({ kind: 'heal', target: 'player', amount: h }); }
  if (fx.gold) { const g = gainGold(run, fx.gold); events.push({ kind: 'gold', amount: g }); }
  if (fx.brightness) { c.brightness += fx.brightness; events.push({ kind: 'status', target: 'player', text: `🌟 +${fx.brightness} Brightness` }); }
  if (fx.energyPerTurn) c.powers.energyPerTurn += fx.energyPerTurn;
  if (fx.blockPerTurn) c.powers.blockPerTurn += fx.blockPerTurn;
  if (fx.venomTwice) c.powers.venomTwice = true;
  if (fx.redraw) {
    const n = c.hand.length;
    c.discard.push(...c.hand); c.hand = [];
    drawCards(run, n + (fx.draw || 0), events);
  } else if (fx.draw) drawCards(run, fx.draw, events);
  if (tideBonus && fx.tideDraw) drawCards(run, fx.tideDraw * tideMult, events);
  if (killed && fx.killEnergy) c.energy += fx.killEnergy;
  if (killed && fx.killDraw) drawCards(run, fx.killDraw, events);
  if (def.type === 'power') { /* powers stay in play, shown via powers */ }
  else if (fx.exhaust) c.exhaust.push(card);
  else c.discard.push(card);
  checkCombatEnd(run, events);
  return { ok: true, events };
}
function checkCombatEnd(run, events) {
  const c = run.combat;
  if (c.enemies.every((e) => e.dead)) { c.over = true; c.won = true; events.push({ kind: 'victory' }); }
  if (run.hp <= 0) { run.hp = 0; c.over = true; c.won = false; events.push({ kind: 'defeat' }); }
}
export function endTurn(run) {
  const c = run.combat;
  const events = [];
  if (c.over) return events;
  // discard non-retained hand
  const kept = [];
  for (const card of c.hand) {
    if (cardFx(card).retain) kept.push(card); else c.discard.push(card);
  }
  c.hand = kept;
  // enemies act on their shown intent
  for (const enemy of c.enemies) {
    if (enemy.dead) continue;
    const def = ENEMIES[enemy.id];
    const move = def.moves[enemy.moveIndex % def.moves.length];
    enemy.moveIndex++;
    enemy.block = 0; // block lasts one round, then the current takes it
    if (move.kind === 'attack') {
      let dmg = move.dmg + enemy.brightness;
      if (enemy.dim > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < (move.hits || 1); h++) damagePlayer(run, dmg, events);
      events.push({ kind: 'enemy-attack', target: `enemy-${enemy.key}` });
    } else if (move.kind === 'block') {
      enemy.block += move.block;
      events.push({ kind: 'block', target: `enemy-${enemy.key}`, amount: move.block });
    } else if (move.kind === 'buff') {
      enemy.brightness += move.brightness || 0;
      events.push({ kind: 'status', target: `enemy-${enemy.key}`, text: `⬆️ ${move.label || 'Stronger'}` });
    } else if (move.kind === 'debuff') {
      if (move.dim) { c.dim += move.dim; events.push({ kind: 'status', target: 'player', text: `🌀 Dim ${move.dim}` }); }
      if (move.venom) { c.venom += move.venom; events.push({ kind: 'status', target: 'player', text: `☠️ Venom ${move.venom}` }); }
    }
    if (run.hp <= 0) break;
  }
  // venom ticks, statuses decay
  for (const enemy of c.enemies) {
    if (enemy.dead || enemy.venom <= 0) continue;
    const ticks = c.powers.venomTwice ? 2 : 1;
    for (let i = 0; i < ticks && !enemy.dead; i++) {
      enemy.hp -= enemy.venom;
      events.push({ kind: 'damage', target: `enemy-${enemy.key}`, amount: enemy.venom, venom: true });
      if (enemy.hp <= 0) { enemy.dead = true; enemy.hp = 0; events.push({ kind: 'death', target: `enemy-${enemy.key}`, name: enemy.name }); }
    }
    enemy.venom = Math.max(0, enemy.venom - 1);
  }
  if (c.venom > 0 && run.hp > 0) {
    run.hp -= c.venom;
    events.push({ kind: 'damage', target: 'player', amount: c.venom, venom: true });
    c.venom = Math.max(0, c.venom - 1);
  }
  for (const e of c.enemies) { e.exposed = Math.max(0, e.exposed - 1); e.dim = Math.max(0, e.dim - 1); e.block = e.dead ? 0 : e.block; }
  c.dim = Math.max(0, c.dim - 1);
  checkCombatEnd(run, events);
  if (!c.over) events.push(...beginTurn(run));
  return events;
}
export function combatRewards(run) {
  const c = run.combat;
  const gold = gainGold(run, c.nodeType === 'boss' ? 120 : c.nodeType === 'elite' ? run.rng.int(45, 65) : run.rng.int(18, 32));
  if (hasRelic(run, 'pearl-heart')) heal(run, 4);
  return {
    gold,
    cards: rewardPool(run.rng, 3),
    relic: c.nodeType === 'elite' || c.nodeType === 'boss' ? pickRelic(run) : null,
    potion: run.rng.chance(0.35) ? run.rng.pick(['heal', 'energy', 'venom']) : null,
  };
}
import { RELICS } from './cards.js';
export function pickRelic(run) {
  const left = RELICS.filter((r) => !hasRelic(run, r.id));
  return left.length ? run.rng.pick(left).id : null;
}
export const POTIONS = {
  heal: { name: 'Warm Broth', icon: '🍲', text: 'Heal 14 HP.' },
  energy: { name: 'Bottled Current', icon: '🍾', text: 'Gain 2 Energy.' },
  venom: { name: 'Jelly Extract', icon: '🧪', text: 'Apply 8 Venom to all enemies.' },
};
export function usePotion(run, index) {
  const events = [];
  const id = run.potions[index];
  if (!id) return events;
  run.potions.splice(index, 1);
  if (id === 'heal') events.push({ kind: 'heal', target: 'player', amount: heal(run, 14) });
  if (id === 'energy' && run.combat) { run.combat.energy += 2; events.push({ kind: 'energy', amount: 2 }); }
  if (id === 'venom' && run.combat) for (const e of run.combat.enemies) if (!e.dead) e.venom += 8;
  return events;
}
export function scoreRun(run, won) {
  return Math.round(
    run.floor * 120 + run.stats.damageDealt * 2 + run.stats.goldEarned +
    run.deck.length * 15 + run.relics.length * 90 + (won ? 1000 + run.hp * 10 : 0),
  );
}
