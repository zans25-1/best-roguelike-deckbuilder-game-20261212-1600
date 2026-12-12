// Lumenfall entry point: input wiring, screen flow, effect animation,
// and the ?shot= scenes used for screenshots.
import { seedFromUrl } from './rng.js';
import { CARD_BY_ID, RELIC_BY_ID, rewardPool } from './cards.js';
import { EVENTS } from './events.js';
import {
  addRelic, combatRewards, endTurn, gainGold, heal, makeCard, newRun,
  pickRelic, playCard, startCombat, usePotion,
} from './state.js';
import {
  combatHtml, deckOverlayHtml, endHtml, eventHtml, mapHtml, removeHtml,
  topBarHtml, restHtml, rewardHtml, shopHtml, titleHtml, upgradeHtml,
} from './screens.js';
import { isMuted, setMuted, sfx } from './audio.js';

const stage = document.getElementById('stage');
const topbar = document.getElementById('topbar');
const fxLayer = document.getElementById('fx');
const toastEl = document.getElementById('toast');
let run = newRun(seedFromUrl());
let selectedUid = null;
let overlayOpen = false;
let busy = false;

function ambientSea() {
  const bubbles = document.getElementById('bubbles');
  const plankton = document.getElementById('plankton');
  for (let i = 0; i < 26; i++) {
    const b = document.createElement('div');
    b.className = 'bubble';
    const size = 4 + Math.random() * 15;
    b.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${9 + Math.random() * 13}s;animation-delay:-${Math.random() * 14}s`;
    bubbles.appendChild(b);
  }
  for (let i = 0; i < 46; i++) {
    const m = document.createElement('div');
    m.className = 'mote';
    const size = 2 + Math.random() * 3.4;
    m.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${2.6 + Math.random() * 3.6}s;animation-delay:-${Math.random() * 3}s`;
    plankton.appendChild(m);
  }
}
let toastTimer = null;
function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  document.getElementById('status').textContent = message;
}
function availableNodes() {
  if (run.floor < 0) return new Set(run.map[0].map((n) => n.id));
  const current = run.map[run.floor].find((n) => n.id === run.nodeId);
  return new Set(current ? current.links : []);
}
function render() {
  topbar.innerHTML = topBarHtml(run, isMuted());
  let html = '';
  if (run.screen === 'title') html = titleHtml(run);
  else if (run.screen === 'map') html = mapHtml(run, availableNodes());
  else if (run.screen === 'combat') html = combatHtml(run, selectedUid);
  else if (run.screen === 'reward') html = rewardHtml(run);
  else if (run.screen === 'rest') html = restHtml(run);
  else if (run.screen === 'upgrade') html = upgradeHtml(run);
  else if (run.screen === 'shop') html = shopHtml(run);
  else if (run.screen === 'remove') html = removeHtml(run);
  else if (run.screen === 'event') html = eventHtml(run);
  else if (run.screen === 'won') html = endHtml(run, true);
  else if (run.screen === 'lost') html = endHtml(run, false);
  stage.innerHTML = html + (overlayOpen ? deckOverlayHtml(run) : '');
}
function floatText(targetId, text, cls) {
  const el = document.getElementById(`fighter-${targetId}`);
  const rect = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0 };
  const node = document.createElement('div');
  node.className = `float-num ${cls}`;
  node.textContent = text;
  node.style.left = `${rect.left + rect.width / 2 + (Math.random() * 56 - 28)}px`;
  node.style.top = `${rect.top + 66 + Math.random() * 34}px`;
  fxLayer.appendChild(node);
  setTimeout(() => node.remove(), 1100);
}
function animateEvents(events) {
  let delay = 0;
  for (const ev of events) {
    const at = delay;
    setTimeout(() => {
      if (ev.kind === 'damage' && ev.amount > 0) {
        floatText(ev.target, `-${ev.amount}`, ev.venom ? 'venom' : ev.target === 'player' ? 'hurt' : 'dmg');
        const el = document.getElementById(`fighter-${ev.target}`);
        if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
        if (ev.target === 'player') sfx.hurt(); else sfx.hit();
      } else if (ev.kind === 'damage' && ev.blocked > 0) {
        floatText(ev.target, '🛡️ Blocked', 'block'); sfx.block();
      } else if (ev.kind === 'block') { floatText(ev.target, `+${ev.amount} 🛡️`, 'block'); sfx.block(); }
      else if (ev.kind === 'heal') { floatText('player', `+${ev.amount} ❤️`, 'heal'); sfx.heal(); }
      else if (ev.kind === 'status') floatText(ev.target, ev.text, 'status');
      else if (ev.kind === 'gold') { toast(`🪙 +${ev.amount} gold`); sfx.coin(); }
      else if (ev.kind === 'energy') toast(`⚡ +${ev.amount} Energy`);
      else if (ev.kind === 'death') toast(`💀 ${ev.name} sinks into the dark`);
      else if (ev.kind === 'enemy-attack') {
        const el = document.getElementById(`fighter-${ev.target}`);
        if (el) { el.classList.remove('lunge'); void el.offsetWidth; el.classList.add('lunge'); }
      } else if (ev.kind === 'victory') sfx.reward();
      else if (ev.kind === 'defeat') sfx.doom();
    }, at);
    if (['damage', 'block', 'heal', 'status'].includes(ev.kind)) delay += 190;
  }
  return delay;
}
function afterCombatCheck() {
  const c = run.combat;
  if (!c || !c.over) return false;
  busy = true;
  setTimeout(() => {
    busy = false;
    if (!c.won) { run.screen = 'lost'; render(); return; }
    if (c.nodeType === 'boss') { run.screen = 'won'; render(); return; }
    run.reward = combatRewards(run);
    if (run.reward.relic) addRelic(run, run.reward.relic);
    if (run.reward.potion && run.potions.length < 3) run.potions.push(run.reward.potion);
    run.screen = 'reward';
    render();
  }, 950);
  return true;
}
function enterNode(node) {
  run.floor = node.floor;
  run.nodeId = node.id;
  node.done = true;
  selectedUid = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    animateEvents(startCombat(run, node.type));
    sfx.draw();
  } else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'shop') {
    const cardIds = rewardPool(run.rng, 3);
    const relicId = pickRelic(run);
    run.shop = { items: [
      ...cardIds.map((id) => ({ kind: 'card', id, price: { common: 48, uncommon: 72, rare: 118 }[CARD_BY_ID[id].rarity] + run.rng.int(-6, 8) })),
      ...(relicId ? [{ kind: 'relic', id: relicId, price: 145 + run.rng.int(-12, 18) }] : []),
    ] };
    run.screen = 'shop';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS);
    run.screen = 'event';
  }
  render();
}
function applyEventChoice(choice) {
  const rng = run.rng;
  let message = '';
  switch (choice.apply) {
    case 'relic-hurt': { const id = pickRelic(run); if (id) { addRelic(run, id); message = `${RELIC_BY_ID[id].icon} Gained ${RELIC_BY_ID[id].name}, lost 8 HP`; } run.hp = Math.max(1, run.hp - 8); break; }
    case 'heal16': message = `🍲 Healed ${heal(run, 16)} HP`; break;
    case 'gold30': message = `🪙 +${gainGold(run, 30)} gold`; break;
    case 'bet50':
      if (run.gold < 50) { toast('You need 50 gold to bet'); return; }
      run.gold -= 50;
      if (rng.chance(0.5)) { gainGold(run, 110); message = '🎉 The shell glows! +110 gold'; } else message = '🦀 The crab wins your 50 gold';
      break;
    case 'card-uncommon': { const id = rng.pick(rewardPool(rng, 6).filter((c) => CARD_BY_ID[c].rarity !== 'common')) || 'phosphor';
      run.deck.push(makeCard(id)); message = `🃏 Added ${CARD_BY_ID[id].name} to your deck`; break; }
    case 'upgrade2': {
      const plain = rng.shuffle(run.deck.filter((c) => !c.upgraded)).slice(0, 2);
      plain.forEach((c) => { c.upgraded = true; });
      run.maxHp = Math.max(30, run.maxHp - 6); run.hp = Math.min(run.hp, run.maxHp);
      message = `🔥 Upgraded ${plain.map((c) => CARD_BY_ID[c.id].name).join(' + ') || 'nothing'}; −6 Max HP`; break; }
    case 'heal-full': message = `🙏 Healed ${heal(run, run.maxHp)} HP — full light`; break;
    case 'potions2': { const got = [rng.pick(['heal', 'energy', 'venom']), rng.pick(['heal', 'energy', 'venom'])];
      got.forEach((p) => { if (run.potions.length < 3) run.potions.push(p); }); message = '🧪 Gained 2 potions'; break; }
    case 'vault-fight': gainGold(run, 130); toast('🚨 The alarm wakes something… +130 gold');
      animateEvents(startCombat(run, 'elite')); render(); return;
    case 'gold45': message = `🪙 +${gainGold(run, 45)} gold`; break;
    case 'venom-cards': run.deck.push(makeCard('jelly-sting'), makeCard('venom-dart'));
      run.hp = Math.max(1, run.hp - 5); message = '☠️ Added Jelly Sting + Venom Dart; −5 HP'; break;
    case 'heal10gold20': message = `🌌 Healed ${heal(run, 10)} HP, +${gainGold(run, 20)} gold`; break;
    default: message = 'The trench keeps its secrets.';
  }
  toast(message);
  run.screen = 'map';
  render();
}
function tryPlayCard(uid, targetKey = null) {
  if (busy || run.screen !== 'combat') return;
  const index = run.combat.hand.findIndex((c) => c.uid === uid);
  if (index < 0) return;
  const def = CARD_BY_ID[run.combat.hand[index].id];
  const needsTarget = def.type === 'attack' && !def.fx.aoe;
  const alive = run.combat.enemies.filter((e) => !e.dead);
  if (needsTarget && targetKey === null && alive.length > 1 && selectedUid !== uid) {
    selectedUid = uid; sfx.click(); render(); return;
  }
  const result = playCard(run, index, targetKey);
  if (!result.ok) { toast(result.reason === 'energy' ? '⚡ Not enough Energy' : 'That card cannot be played now'); return; }
  selectedUid = null;
  sfx.play();
  render();
  animateEvents(result.events);
  afterCombatCheck();
}
function doEndTurn() {
  if (busy || run.screen !== 'combat' || run.combat.over) return;
  selectedUid = null;
  busy = true;
  const events = endTurn(run);
  render();
  const wait = animateEvents(events);
  setTimeout(() => { busy = false; render(); afterCombatCheck(); }, Math.min(wait + 260, 1900));
  sfx.draw();
}
const actions = {
  start: () => { run.screen = 'map'; sfx.reward(); render(); },
  'new-run': () => { run = newRun(Math.floor(Math.random() * 900000) + 100000); selectedUid = null; overlayOpen = false; run.screen = 'title'; render(); },
  'toggle-mute': () => { setMuted(!isMuted()); render(); },
  'view-deck': () => { overlayOpen = true; render(); },
  'close-overlay': () => { overlayOpen = false; render(); },
  'map-node': (el) => {
    if (!availableNodes().has(el.dataset.id)) return;
    const node = run.map.flat().find((n) => n.id === el.dataset.id);
    sfx.click(); enterNode(node);
  },
  card: (el) => tryPlayCard(Number(el.dataset.uid)),
  enemy: (el) => { if (selectedUid !== null) tryPlayCard(selectedUid, Number(el.dataset.key)); },
  'end-turn': () => doEndTurn(),
  potion: (el) => { const events = usePotion(run, Number(el.dataset.index)); render(); animateEvents(events); afterCombatCheck(); },
  'reward-card': (el) => {
    run.deck.push(makeCard(el.dataset.id));
    toast(`🃏 ${CARD_BY_ID[el.dataset.id].name} joins your deck (${run.deck.length} cards)`);
    sfx.reward(); run.screen = 'map'; render();
  },
  'reward-skip': () => { run.screen = 'map'; render(); },
  'rest-heal': () => { toast(`🍲 Healed ${heal(run, Math.round(run.maxHp * 0.3))} HP`); sfx.heal(); run.screen = 'map'; render(); },
  'rest-upgrade': () => { run.screen = 'upgrade'; render(); },
  'upgrade-card': (el) => {
    const card = run.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (card) { card.upgraded = true; toast(`🔨 ${CARD_BY_ID[card.id].name}+ — upgraded forever`); sfx.reward(); }
    run.screen = 'map'; render();
  },
  'shop-buy': (el) => {
    const item = run.shop.items[Number(el.dataset.index)];
    if (!item || item.sold) return;
    if (run.gold < item.price) { toast('🪙 Not enough gold'); return; }
    run.gold -= item.price; item.sold = true;
    if (item.kind === 'card') { run.deck.push(makeCard(item.id)); toast(`🃏 Bought ${CARD_BY_ID[item.id].name}`); }
    else { addRelic(run, item.id); toast(`${RELIC_BY_ID[item.id].icon} Bought ${RELIC_BY_ID[item.id].name}`); }
    sfx.coin(); render();
  },
  'shop-remove': () => { if (run.gold < 60) { toast('🪙 Card removal costs 60 gold'); return; } run.screen = 'remove'; render(); },
  'remove-card': (el) => {
    const index = run.deck.findIndex((c) => c.uid === Number(el.dataset.uid));
    if (index >= 0 && run.deck.length > 5) {
      const [gone] = run.deck.splice(index, 1); run.gold -= 60;
      toast(`🗑️ Removed ${CARD_BY_ID[gone.id].name} — deck is leaner`);
    }
    run.screen = 'shop'; render();
  },
  'back-to-map': () => { run.screen = 'map'; render(); },
  'back-to-shop': () => { run.screen = 'shop'; render(); },
  'event-choice': (el) => applyEventChoice(run.event.options[Number(el.dataset.index)]),
};
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) { event.stopPropagation(); fn(el, event); }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { overlayOpen = false; selectedUid = null; render(); return; }
  if (overlayOpen) return;
  if (run.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) { actions.start(); return; }
  if ((run.screen === 'won' || run.screen === 'lost') && event.key === 'Enter') { actions['new-run'](); return; }
  if (run.screen !== 'combat') return;
  if (event.key === 'e' || event.key === 'E' || event.key === ' ') { event.preventDefault(); doEndTurn(); return; }
  const n = Number(event.key);
  if (n >= 1 && n <= 9 && run.combat.hand[n - 1]) tryPlayCard(run.combat.hand[n - 1].uid);
});

// ---------- screenshot scenes (?shot=...) ----------
function setupShot(name) {
  run = newRun(20261212);
  run.deck.push(makeCard('tide-lash', true), makeCard('jelly-sting'), makeCard('phosphor'),
    makeCard('pressure-wave'), makeCard('moon-tide'), makeCard('anchor-drop', true));
  run.relics = ['brass-compass', 'serrated-hook', 'tide-chart'];
  run.gold = 148; run.hp = 58;
  run.potions = ['heal', 'venom'];
  if (name === 'title') { run.screen = 'title'; run.floor = -1; run.hp = run.maxHp; }
  else if (name === 'map') {
    run.floor = 3;
    run.map[0][1].done = true; run.map[1][0].done = true; run.map[2][1].done = true; run.map[3][1].done = true;
    run.nodeId = run.map[3][1].id;
    run.screen = 'map';
  } else if (name === 'reward') {
    run.floor = 4;
    run.reward = { gold: 57, cards: ['abyss-maw', 'riptide', 'heart-of-reef'], relic: 'moon-pearl', potion: 'energy' };
    addRelic(run, 'moon-pearl');
    run.screen = 'reward';
  } else if (name === 'boss') {
    run.floor = 8; run.hp = 64;
    startCombat(run, 'boss');
    const king = run.combat.enemies[0];
    king.hp = 118; king.venom = 6; king.exposed = 2;
    run.combat.playerBlock = 11; run.combat.brightness = 2; run.combat.turn = 4;
    run.combat.hand = ['abyss-maw', 'moon-tide', 'coral-wall', 'tide-lash', 'flare'].map((id) => makeCard(id, id === 'tide-lash'));
    run.combat.energy = 3;
  } else { // combat, the cover
    run.floor = 4;
    startCombat(run, 'battle');
    run.combat.enemies = [
      { key: 0, id: 'tide-wraith', name: 'Tide Wraith', kind: 'wraith', hue: 205, hp: 27, maxHp: 41, block: 0, venom: 5, exposed: 2, dim: 0, brightness: 0, moveIndex: 0, elite: false, boss: false, dead: false },
      { key: 1, id: 'ink-squid', name: 'Ink Squid', kind: 'squid', hue: 320, hp: 34, maxHp: 38, block: 8, venom: 0, exposed: 0, dim: 1, brightness: 0, moveIndex: 1, elite: false, boss: false, dead: false },
    ];
    run.combat.playerBlock = 9; run.combat.brightness = 2; run.combat.tideThisTurn = 1; run.combat.turn = 3;
    run.combat.hand = ['tide-lash', 'jelly-sting', 'lantern-guard', 'pressure-wave', 'bright-lure'].map((id) => makeCard(id, id === 'tide-lash'));
    run.combat.energy = 2;
    run.combat.discard = [makeCard('harpoon'), makeCard('net-cast'), makeCard('harpoon')];
  }
}
ambientSea();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) setupShot(shot);
render();
