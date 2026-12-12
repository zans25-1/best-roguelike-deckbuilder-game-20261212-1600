// Mystery-room events: a choice, a gamble, a story beat between fights.
export const EVENTS = [
  { id: 'whale-fall', icon: '🐋', title: 'The Whale Fall', body: 'A gentle giant rests on the silt, its ribs a cathedral of bone. Something glints between them — and something else stirs in the dark beyond.',
    options: [
      { icon: '💎', title: 'Reach into the ribs', text: 'Gain a relic, but lose 8 HP to the thing that guards it.', apply: 'relic-hurt' },
      { icon: '🍲', title: 'Rest in the cathedral', text: 'Heal 16 HP in the quiet.', apply: 'heal16' },
      { icon: '🏊', title: 'Swim on', text: 'Leave the dead in peace. Gain 30 gold from the silt.', apply: 'gold30' }] },
  { id: 'gambling-crab', icon: '🦀', title: 'The Gambling Crab', body: '"Double or nothing," clicks the crab, shuffling three glowing shells. "Your gold looks heavy, diver."',
    options: [
      { icon: '🎲', title: 'Bet 50 gold', text: '50% chance to win 110 gold. The crab is smiling.', apply: 'bet50' },
      { icon: '🃏', title: 'Trade a story', text: 'Gain a random uncommon card for the tale.', apply: 'card-uncommon' },
      { icon: '🚪', title: 'Walk away', text: 'The crab clicks sadly.', apply: 'nothing' }] },
  { id: 'lantern-shrine', icon: '⛩️', title: 'Shrine of First Light', body: 'A thousand tiny lanterns, lit by divers who never came back. One flame still burns brighter than the rest, waiting for a keeper.',
    options: [
      { icon: '🔥', title: 'Take the flame', text: 'Upgrade 2 random cards. Lose 6 Max HP — the flame is hungry.', apply: 'upgrade2' },
      { icon: '🙏', title: 'Pray', text: 'Heal to full. The lanterns approve.', apply: 'heal-full' },
      { icon: '🧪', title: 'Bottle the glow', text: 'Gain 2 random potions.', apply: 'potions2' }] },
  { id: 'sunken-vault', icon: '🏦', title: 'The Sunken Vault', body: 'A bank vault from the drowned city, its door ajar. Gold spills out — and so does a very old alarm.',
    options: [
      { icon: '🪙', title: 'Grab everything', text: 'Gain 130 gold, then fight what the alarm wakes.', apply: 'vault-fight' },
      { icon: '🤫', title: 'Take a little', text: 'Gain 45 gold and slip away.', apply: 'gold45' }] },
  { id: 'jelly-bloom', icon: '🪼', title: 'The Jelly Bloom', body: 'Ten thousand jellies pulse in slow unison, a living aurora. Their sting could teach your deck a new trick — if you dare to learn it.',
    options: [
      { icon: '☠️', title: 'Learn the sting', text: 'Add 2 Venom cards to your deck. Lose 5 HP.', apply: 'venom-cards' },
      { icon: '🌌', title: 'Watch the aurora', text: 'Heal 10 HP and gain 20 gold in shed pearls.', apply: 'heal10gold20' }] },
];
