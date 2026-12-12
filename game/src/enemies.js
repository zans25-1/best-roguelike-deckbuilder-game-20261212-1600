// Creatures of the trench. Each has a readable intent pattern: the icon above
// its head always tells the truth about what it will do next.
export const ENEMIES = {
  'gloom-jelly': { name: 'Gloom Jelly', kind: 'jelly', hp: [18, 24], hue: 265, moves: [
    { kind: 'attack', dmg: 6 }, { kind: 'debuff', dim: 1, label: 'Dims you' }, { kind: 'attack', dmg: 8 }] },
  'rust-crab': { name: 'Rust Crab', kind: 'crab', hp: [26, 34], hue: 18, moves: [
    { kind: 'block', block: 9 }, { kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 7, hits: 2 }] },
  'lantern-fish': { name: 'Lantern Fish', kind: 'angler', hp: [22, 30], hue: 42, moves: [
    { kind: 'attack', dmg: 7 }, { kind: 'buff', brightness: 2, label: 'Brightens' }, { kind: 'attack', dmg: 10 }] },
  'glass-eel': { name: 'Glass Eel', kind: 'eel', hp: [16, 22], hue: 175, moves: [
    { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'attack', dmg: 9 }, { kind: 'debuff', venom: 2, label: 'Venomous bite' }] },
  'ink-squid': { name: 'Ink Squid', kind: 'squid', hp: [30, 40], hue: 320, moves: [
    { kind: 'debuff', dim: 2, label: 'Inks your lantern' }, { kind: 'attack', dmg: 11 }, { kind: 'block', block: 12 }] },
  'tide-wraith': { name: 'Tide Wraith', kind: 'wraith', hp: [34, 44], hue: 205, moves: [
    { kind: 'attack', dmg: 12 }, { kind: 'attack', dmg: 6, hits: 3 }, { kind: 'buff', brightness: 3, label: 'Gathers the tide' }] },
  'coral-golem': { name: 'Coral Golem', kind: 'golem', hp: [52, 64], hue: 150, elite: true, moves: [
    { kind: 'block', block: 16 }, { kind: 'attack', dmg: 16 }, { kind: 'attack', dmg: 10, hits: 2 }, { kind: 'buff', brightness: 2, label: 'Hardens' }] },
  'storm-serpent': { name: 'Storm Serpent', kind: 'serpent', hp: [58, 70], hue: 235, elite: true, moves: [
    { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'debuff', dim: 2, label: 'Static shroud' }, { kind: 'attack', dmg: 20 }] },
  'the-drowned-king': { name: 'The Drowned King', kind: 'king', hp: [132, 132], hue: 275, boss: true, moves: [
    { kind: 'attack', dmg: 14 }, { kind: 'debuff', dim: 2, label: 'Royal decree: Dim' },
    { kind: 'attack', dmg: 9, hits: 3 }, { kind: 'block', block: 20 },
    { kind: 'buff', brightness: 3, label: 'The trench obeys' }, { kind: 'attack', dmg: 24 }] },
};
export function encounterFor(rng, floor, type) {
  if (type === 'boss') return ['the-drowned-king'];
  if (type === 'elite') return [rng.pick(['coral-golem', 'storm-serpent'])];
  const early = [['gloom-jelly'], ['rust-crab'], ['lantern-fish'], ['gloom-jelly', 'glass-eel']];
  const mid = [['ink-squid'], ['tide-wraith'], ['rust-crab', 'lantern-fish'], ['glass-eel', 'glass-eel'], ['gloom-jelly', 'gloom-jelly', 'glass-eel']];
  const late = [['tide-wraith', 'ink-squid'], ['rust-crab', 'rust-crab'], ['tide-wraith', 'glass-eel'], ['ink-squid', 'lantern-fish', 'glass-eel']];
  return rng.pick(floor <= 2 ? early : floor <= 5 ? mid : late);
}
export function intentLabel(move, enemy) {
  const bright = enemy.brightness || 0;
  if (move.kind === 'attack') {
    let dmg = move.dmg + bright;
    if (enemy.dim > 0) dmg = Math.floor(dmg * 0.75);
    return { icon: '⚔️', text: move.hits > 1 ? `${dmg}×${move.hits}` : `${dmg}`, title: `Will attack for ${dmg}${move.hits > 1 ? `, ${move.hits} times` : ''}` };
  }
  if (move.kind === 'block') return { icon: '🛡️', text: `${move.block}`, title: `Will gain ${move.block} Block` };
  if (move.kind === 'buff') return { icon: '⬆️', text: '', title: move.label || 'Will grow stronger' };
  return { icon: '🌀', text: '', title: move.label || 'Will hex you' };
}
