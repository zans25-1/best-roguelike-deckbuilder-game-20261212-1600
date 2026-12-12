// Presentation: turns run state into DOM for every screen. No game rules here.
import { CARD_BY_ID, RELIC_BY_ID, cardCost, cardText } from './cards.js';
import { ENEMIES, intentLabel } from './enemies.js';
import { POTIONS, scoreRun } from './state.js';
import { creatureSvg, diverSvg } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RARITY_STARS = { starter: '·', common: '★', uncommon: '★★', rare: '★★★' };

export function cardHtml(card, opts = {}) {
  const def = CARD_BY_ID[card.id];
  const cost = opts.cost ?? cardCost(card, opts.combat);
  const classes = ['card', def.type, `rarity-${def.rarity}`];
  if (card.upgraded) classes.push('upgraded');
  if (opts.mini) classes.push('mini');
  if (opts.playable) classes.push('playable');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.selected) classes.push('selected');
  const rot = opts.rotate ? ` style="transform:rotate(${opts.rotate}deg) translateY(${Math.abs(opts.rotate) * 2.4}px);animation-delay:${opts.delay || 0}ms"` : '';
  return `<div class="${classes.join(' ')}" ${opts.attrs || ''}${rot} title="${esc(def.name)}">
    <div class="cost${cost === 0 ? ' free' : ''}">${cost}</div>
    <div class="cname">${esc(def.name)}${card.upgraded ? '+' : ''}</div>
    <div class="cicon">${def.icon}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${esc(cardText(card))}</div>
    <div class="rarity">${RARITY_STARS[def.rarity]}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ''}
  </div>`;
}
export function topBarHtml(run, muted) {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
  }).join('');
  return `<span class="brand">🏮 LUMENFALL</span>
    <span class="pill">❤️ ${run.hp}/${run.maxHp}</span>
    <span class="pill">🪙 ${run.gold} gold</span>
    <span class="pill">🌊 Depth ${Math.max(0, run.floor + 1)}/9</span>
    <span class="pill">🃏 Deck ${run.deck.length}</span>
    <span class="relic-row">${relics}</span>
    <span class="spacer"></span>
    <button class="bar-btn" data-action="view-deck">View deck</button>
    <button class="bar-btn" data-action="toggle-mute">${muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
    <button class="bar-btn" data-action="new-run">↻ New run</button>`;
}
export function titleHtml(run) {
  const showcase = ['tide-lash', 'abyss-maw', 'moon-tide'].map((id, i) =>
    cardHtml({ uid: -i, id, upgraded: i === 1 }, { mini: true })).join('');
  return `<section class="title-screen">
    <div>
      <div class="game-title">LUMENFALL</div>
      <p class="tagline">A roguelike deckbuilder in the glowing trench. You are the last lantern diver:
      build a deck of tides, venom and light, read every creature's intent, and dethrone the Drowned King.</p>
    </div>
    <div class="title-hero">
      <div class="hero-enemy">${creatureSvg('jelly', 265)}</div>
      <div>${diverSvg()}</div>
      <div class="hero-enemy">${creatureSvg('angler', 42)}</div>
      <div class="title-cards">${showcase}</div>
    </div>
    <button class="big-btn" data-action="start">⚓ Begin the descent</button>
    <div class="howto">
      <div><b>🃏 Play cards</b> — click a card, then click its target (keys 1–9 work too)</div>
      <div><b>⚡ 3 Energy</b> each turn · <b>E</b> ends the turn</div>
      <div><b>⚔️ Intent icons</b> never lie — block what you can see coming</div>
      <div><b>🌊 Tide cards</b> grow stronger in a chain · <b>☠️ Venom</b> melts armor</div>
      <div><b>🗺️ 9 depths</b> of battles, elites, shops and rests — the King waits below</div>
    </div>
    <p class="hint">Seed ${run.seed} · every run shuffles a new map, deck rewards and relics · plays fully offline</p>
  </section>`;
}
const NODE_META = {
  battle: ['⚔️', 'Battle'], elite: ['💀', 'Elite'], event: ['❓', 'Mystery'],
  shop: ['🛒', 'Shop'], rest: ['🔥', 'Rest'], boss: ['👑', 'THE KING'],
};
export function mapHtml(run, availableIds) {
  const W = 880, H = 560;
  const pos = (node) => {
    const floorNodes = run.map[node.floor];
    const x = ((node.col + 1) / (floorNodes.length + 1)) * W;
    const y = H - 44 - node.floor * ((H - 96) / 8);
    return { x, y };
  };
  let paths = '';
  for (const floor of run.map) for (const node of floor) {
    for (const linkId of node.links) {
      const target = run.map[node.floor + 1]?.find((n) => n.id === linkId);
      if (!target) continue;
      const a = pos(node), b = pos(target);
      const live = availableIds.has(linkId) && node.id === run.nodeId;
      paths += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${live ? '#ffd166' : 'rgba(150,220,250,.34)'}" stroke-width="${live ? 4 : 2.5}" stroke-dasharray="7 7" stroke-linecap="round"/>`;
    }
  }
  let nodes = '';
  for (const floor of run.map) for (const node of floor) {
    const { x, y } = pos(node);
    const [icon, label] = NODE_META[node.type];
    const cls = ['map-node'];
    if (node.type === 'boss') cls.push('boss-node');
    if (availableIds.has(node.id)) cls.push('available');
    if (node.done) cls.push('done');
    if (node.id === run.nodeId) cls.push('current');
    nodes += `<button class="${cls.join(' ')}" style="left:${(x / W) * 100}%;top:${(y / H) * 100}%"
      data-action="map-node" data-id="${node.id}" ${availableIds.has(node.id) ? '' : 'disabled'}
      title="${label} — depth ${node.floor + 1}">${icon}<small>${label}</small></button>`;
  }
  return `<section class="map-screen">
    <h2 class="map-title">🗺️ Choose your road down</h2>
    <p class="hint" style="margin:4px 0 0">Next depth ${Math.min(9, Math.max(1, run.floor + 2))} of 9 · the glowing nodes are open to you · elites guard relics, rests mend or sharpen</p>
    <div class="map-wrap"><svg class="paths" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${paths}</svg>${nodes}</div>
    <div class="map-legend"><span>⚔️ Battle — card reward</span><span>💀 Elite — relic</span><span>❓ Mystery</span>
    <span>🛒 Shop</span><span>🔥 Rest — heal or upgrade</span><span>👑 The Drowned King</span></div>
  </section>`;
}
function statusChips(fighter, isPlayer, combat) {
  const chips = [];
  const block = isPlayer ? combat.playerBlock : fighter.block;
  if (block > 0) chips.push(`<span class="chip block-chip">🛡️ ${block} Block</span>`);
  const bright = isPlayer ? combat.brightness : fighter.brightness;
  if (bright > 0) chips.push(`<span class="chip good">🌟 +${bright} Bright</span>`);
  if (!isPlayer && fighter.venom > 0) chips.push(`<span class="chip bad">☠️ ${fighter.venom} Venom</span>`);
  if (!isPlayer && fighter.exposed > 0) chips.push(`<span class="chip bad">🎯 ${fighter.exposed} Exposed</span>`);
  const dim = isPlayer ? combat.dim : fighter.dim;
  if (dim > 0) chips.push(`<span class="chip bad">🌀 ${dim} Dim</span>`);
  if (isPlayer && combat.venom > 0) chips.push(`<span class="chip bad">☠️ ${combat.venom} Venom</span>`);
  if (isPlayer && combat.tideThisTurn > 0) chips.push(`<span class="chip good">🌊 Tide ×${combat.tideThisTurn}</span>`);
  return chips.join('') || '<span class="chip" style="opacity:.45">—</span>';
}
export function combatHtml(run, selectedUid) {
  const c = run.combat;
  const alive = c.enemies.filter((e) => !e.dead);
  const selected = c.hand.find((card) => card.uid === selectedUid);
  const needsTarget = selected && CARD_BY_ID[selected.id].type === 'attack' && !CARD_BY_ID[selected.id].fx.aoe;
  const enemies = c.enemies.map((enemy) => {
    const move = ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
    const intent = intentLabel(move, enemy);
    const pct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    return `<div class="fighter enemy ${enemy.boss ? 'boss' : ''} ${enemy.dead ? 'dead' : ''} ${needsTarget && !enemy.dead ? 'targetable' : ''}"
        id="fighter-enemy-${enemy.key}" data-action="enemy" data-key="${enemy.key}">
      ${enemy.dead ? '' : `<div class="intent" title="${esc(intent.title)}">${intent.icon} ${intent.text}</div>`}
      ${creatureSvg(enemy.kind, enemy.hue)}
      <div class="nameplate">${enemy.elite ? '💀 ' : ''}${esc(enemy.name)}</div>
      <div class="hpbar"><div class="fill" style="width:${pct}%"></div><span>❤️ ${enemy.hp}/${enemy.maxHp}</span></div>
      <div class="status-row">${statusChips(enemy, false, c)}</div>
    </div>`;
  }).join('');
  const n = c.hand.length;
  const hand = c.hand.map((card, i) => {
    const cost = cardCost(card, c);
    const rotate = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    return cardHtml(card, {
      combat: c, cost, rotate, delay: i * 55, keyHint: i + 1,
      playable: cost <= c.energy, unaffordable: cost > c.energy,
      selected: card.uid === selectedUid,
      attrs: `data-action="card" data-uid="${card.uid}"`,
    });
  }).join('');
  const potions = run.potions.map((id, i) =>
    `<button class="potion" data-action="potion" data-index="${i}" title="${POTIONS[id].name} — ${POTIONS[id].text}">${POTIONS[id].icon}</button>`).join('');
  const incoming = alive.reduce((sum, e) => {
    const move = ENEMIES[e.id].moves[e.moveIndex % ENEMIES[e.id].moves.length];
    if (move.kind !== 'attack') return sum;
    let dmg = move.dmg + e.brightness;
    if (e.dim > 0) dmg = Math.floor(dmg * 0.75);
    return sum + dmg * (move.hits || 1);
  }, 0);
  return `<section class="combat">
    <div class="arena">
      <div class="fighter" id="fighter-player">
        ${diverSvg()}
        <div class="nameplate">🏮 The Lantern Diver</div>
        <div class="hpbar player"><div class="fill" style="width:${(run.hp / run.maxHp) * 100}%"></div><span>❤️ ${run.hp}/${run.maxHp}</span></div>
        <div class="status-row">${statusChips(null, true, c)}</div>
      </div>
      <div class="combat-mid">
        <div class="turn-banner">${c.nodeType === 'boss' ? '👑 THE DROWNED KING' : c.nodeType === 'elite' ? '💀 ELITE' : '⚔️ BATTLE'} · Turn ${c.turn}
          ${incoming ? ` · incoming <b style="color:#ff8fa3">${incoming} dmg</b>` : ' · no attack incoming'}</div>
        <div class="potion-row">${potions}</div>
        <p class="hint" style="margin:0">${needsTarget ? '🎯 Now click an enemy to strike it' : 'Click a card to play it · 1–9 select · E ends turn'}</p>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="hand-row">
      <div class="pile"><div class="stack">🃏</div><span>Draw pile<br>${c.drawPile.length}</span></div>
      <div class="energy-orb" title="Energy: spend it on cards, refills each turn"><div><b>${c.energy}/${c.maxEnergy}</b><small>ENERGY ⚡</small></div></div>
      <div class="hand">${hand || '<p class="hint" style="align-self:center">No cards in hand — end the turn.</p>'}</div>
      <div class="combat-controls">
        <button class="end-turn" data-action="end-turn">End turn ⏭️</button>
        <div class="pile discard"><div class="stack">♻️</div><span>Discard ${c.discard.length}${c.exhaust.length ? ` · Exhaust ${c.exhaust.length}` : ''}</span></div>
      </div>
    </div>
  </section>`;
}
export function rewardHtml(run) {
  const r = run.reward;
  const cards = r.cards.map((id) => cardHtml({ uid: 0, id, upgraded: false },
    { attrs: `data-action="reward-card" data-id="${id}"` })).join('');
  const relic = r.relic ? RELIC_BY_ID[r.relic] : null;
  return `<section class="center-screen">
    <h2 class="screen-title">🏆 Victory at depth ${run.floor + 1}</h2>
    <div class="reward-lines"><span>🪙 +${r.gold} gold</span>
      ${relic ? `<span>${relic.icon} Relic: ${esc(relic.name)} — ${esc(relic.text)}</span>` : ''}
      ${r.potion ? `<span>${POTIONS[r.potion].icon} Potion: ${POTIONS[r.potion].name}</span>` : ''}
      <span>❤️ ${run.hp}/${run.maxHp}</span></div>
    <p class="hint" style="font-size:18px">Choose <b style="color:#ffd166">one card</b> to add to your deck (${run.deck.length} cards) — or skip to keep it lean.</p>
    <div class="choice-row">${cards}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip card →</button>
  </section>`;
}
export function restHtml(run) {
  return `<section class="center-screen">
    <h2 class="screen-title">🔥 A warm vent in the dark</h2>
    <p class="hint" style="font-size:18px">❤️ ${run.hp}/${run.maxHp} · choose one:</p>
    <div class="choice-row">
      <button class="option-card panel" data-action="rest-heal"><div class="oicon">🍲</div>
        <h3>Rest &amp; mend</h3><p>Heal ${Math.round(run.maxHp * 0.3)} HP (30% of max) beside the vent.</p></button>
      <button class="option-card panel" data-action="rest-upgrade"><div class="oicon">🔨</div>
        <h3>Sharpen a card</h3><p>Upgrade one card in your deck forever — bigger numbers, same cost.</p></button>
    </div>
  </section>`;
}
export function upgradeHtml(run) {
  const cards = run.deck.filter((c) => !c.upgraded).map((card) =>
    cardHtml(card, { mini: true, attrs: `data-action="upgrade-card" data-uid="${card.uid}"` })).join('');
  return `<section class="center-screen">
    <h2 class="screen-title">🔨 Choose a card to upgrade</h2>
    <div class="deck-grid">${cards || '<p class="hint">Every card is already upgraded.</p>'}</div>
    <button class="ghost-btn" data-action="back-to-map">← Back to the map</button>
  </section>`;
}
export function shopHtml(run) {
  const items = run.shop.items.map((item, i) => {
    if (item.sold) return `<div class="shop-item"><div class="panel" style="width:158px;height:222px;display:grid;place-items:center;font-size:44px">✔️</div><span class="price">Sold</span></div>`;
    if (item.kind === 'card') {
      return `<div class="shop-item">${cardHtml({ uid: 0, id: item.id, upgraded: false }, { attrs: `data-action="shop-buy" data-index="${i}"` })}
        <span class="price ${run.gold < item.price ? 'cant' : ''}">🪙 ${item.price}</span></div>`;
    }
    const relic = RELIC_BY_ID[item.id];
    return `<div class="shop-item"><button class="option-card panel" style="width:190px;height:222px" data-action="shop-buy" data-index="${i}">
      <div class="oicon">${relic.icon}</div><h3>${esc(relic.name)}</h3><p>${esc(relic.text)}</p></button>
      <span class="price ${run.gold < item.price ? 'cant' : ''}">🪙 ${item.price}</span></div>`;
  }).join('');
  return `<section class="center-screen">
    <h2 class="screen-title">🛒 The Sunken Bazaar</h2>
    <p class="hint" style="font-size:18px">🪙 You carry <b style="color:#ffd166">${run.gold} gold</b> · click to buy ·
      <button class="ghost-btn" style="padding:6px 16px;font-size:15px" data-action="shop-remove">Remove a card from your deck — 🪙 60</button></p>
    <div class="choice-row">${items}</div>
    <button class="big-btn" data-action="back-to-map">Leave the bazaar →</button>
  </section>`;
}
export function removeHtml(run) {
  const cards = run.deck.map((card) =>
    cardHtml(card, { mini: true, attrs: `data-action="remove-card" data-uid="${card.uid}"` })).join('');
  return `<section class="center-screen">
    <h2 class="screen-title">🗑️ Remove one card (🪙 60)</h2>
    <p class="hint">A lean deck draws its best cards more often.</p>
    <div class="deck-grid">${cards}</div>
    <button class="ghost-btn" data-action="back-to-shop">← Back to the bazaar</button>
  </section>`;
}
export function eventHtml(run) {
  const ev = run.event;
  const options = ev.options.map((opt, i) =>
    `<button class="option-card panel" data-action="event-choice" data-index="${i}">
      <div class="oicon">${opt.icon}</div><h3>${esc(opt.title)}</h3><p>${esc(opt.text)}</p></button>`).join('');
  return `<section class="center-screen">
    <div style="font-size:84px">${ev.icon}</div>
    <h2 class="screen-title">${esc(ev.title)}</h2>
    <p class="tagline" style="max-width:680px">${esc(ev.body)}</p>
    <div class="choice-row">${options}</div>
  </section>`;
}
export function endHtml(run, won) {
  const s = run.stats;
  return `<section class="center-screen">
    <div style="font-size:92px">${won ? '👑' : '🌊'}</div>
    <h2 class="screen-title">${won ? 'THE KING IS DETHRONED' : 'THE TRENCH KEEPS YOU'}</h2>
    <p class="tagline">${won
      ? 'Your lantern burns at the bottom of the world. The trench glows a little brighter tonight.'
      : `Your light went out at depth ${run.floor + 1}. The current carries your deck back to the surface — shuffle and dive again.`}</p>
    <div class="stats-grid">
      <div><b>${scoreRun(run, won).toLocaleString()}</b>Final score</div>
      <div><b>${run.floor + 1}/9</b>Depth reached</div>
      <div><b>${s.combats}</b>Combats (${s.elites} elites)</div>
      <div><b>${s.cardsPlayed}</b>Cards played</div>
      <div><b>${s.damageDealt}</b>Damage dealt</div>
      <div><b>${run.deck.length} 🃏 · ${run.relics.length} relics</b>Final deck</div>
    </div>
    <button class="big-btn" data-action="new-run">↻ Dive again (new seed)</button>
    <p class="hint">Seed ${run.seed} · press Enter to restart</p>
  </section>`;
}
export function deckOverlayHtml(run) {
  const sorted = [...run.deck].sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  const cards = sorted.map((card) => cardHtml(card, { mini: true })).join('');
  const relics = run.relics.map((id) => { const r = RELIC_BY_ID[id]; return `${r.icon} <b>${esc(r.name)}</b> — ${esc(r.text)}`; }).join('<br>');
  return `<div class="overlay" data-action="close-overlay"><div class="panel">
    <h2 class="screen-title" style="font-size:36px">🃏 Your deck (${run.deck.length})</h2>
    ${relics ? `<p class="hint">${relics}</p>` : ''}
    <div class="deck-grid">${cards}</div>
    <button class="ghost-btn" data-action="close-overlay">Close (Esc)</button>
  </div></div>`;
}
