// relics-draft.js — 18 relics, drafted 1-of-3 between the 4 duels.
// Each relic bends one rule of the lane clash, visibly, for the whole run.
const RELICS_18 = [
  { id: 'brass-clapper', icon: '🔔', name: 'Brass Clapper', text: 'Your bells need only 2 rings to win' },
  { id: 'ember-pouch',   icon: '🔥', name: 'Ember Pouch',   text: '+1 ember every round' },
  { id: 'choir-loft',    icon: '🎵', name: 'Choir Loft',    text: 'RESONANCE gives +3 instead of +2' },
  { id: 'foundry-gloves',icon: '🧤', name: 'Foundry Gloves',text: 'FLAME ▲ cards cost 1 less' },
  { id: 'tide-chart',    icon: '🌊', name: 'Tide Chart',    text: 'WAVE ● cards have +2 power' },
  { id: 'seed-vault',    icon: '🌱', name: 'Seed Vault',    text: 'Heal 4 life after every duel' },
  { id: 'moon-mirror',   icon: '☾',  name: 'Moon Mirror',   text: 'MOON ☾ copies the strongest neighbour suit' },
  { id: 'star-compass',  icon: '✦',  name: 'Star Compass',  text: 'Draw +1 card each round' },
  { id: 'gear-heart',    icon: '⚙',  name: 'Gear Heart',    text: 'GEAR ⚙ shield effects double' },
  { id: 'dawn-banner',   icon: '🌅', name: 'Dawn Banner',   text: 'First card each round costs 0' },
  { id: 'market-ledger', icon: '📒', name: 'Market Ledger', text: 'Steal-ember abilities steal 2' },
  { id: 'chapel-candle', icon: '🕯', name: 'Chapel Candle', text: 'Heal abilities heal +3 more' },
  { id: 'iron-tongue',   icon: '🔩', name: 'Iron Tongue',   text: 'Winning a lane deals +2 bonus damage' },
  { id: 'velvet-muffler',icon: '🧣', name: 'Velvet Muffler',text: 'Rival bell wins deal no bonus damage' },
  { id: 'apprentice',    icon: '🧒', name: "Smith's Apprentice", text: 'Start each duel with a 0-cost Ember Imp' },
  { id: 'grand-carillon',icon: '🏰', name: 'Grand Carillon',text: 'All three lanes resonate with each other' },
  { id: 'phoenix-feather',icon:'🪶', name: 'Phoenix Feather',text: 'Survive lethal damage once at 1 life' },
  { id: 'first-bell',    icon: '✨', name: 'Shard of the First Bell', text: '+1 power to every card you play' },
];

const RELIC_DRAFT = {
  // Offer 3 relics the player does not yet hold.
  offer(held, rng) {
    const pool = RELICS_18.filter(r => !held.includes(r.id));
    const picks = [];
    while (picks.length < 3 && pool.length) {
      picks.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    }
    return picks;
  },
  byId: (id) => RELICS_18.find(r => r.id === id),
};
