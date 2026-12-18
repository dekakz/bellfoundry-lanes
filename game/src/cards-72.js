// cards-72.js — the full 72-card pool: 6 suits x 12 illustrated cards, each with
// a name, power, ember cost and one ability line. Suits read by colour AND shape.
const CARDS_72 = (() => {
  const SUITS_6 = [
    { id: 'flame', name: 'FLAME', glyph: '▲', color: '#e4571e', soft: '#ffe3d1', beats: 'leaf' },
    { id: 'wave',  name: 'WAVE',  glyph: '●', color: '#1479c9', soft: '#d9efff', beats: 'flame' },
    { id: 'leaf',  name: 'LEAF',  glyph: '♣', color: '#2e9e4f', soft: '#dcf5df', beats: 'wave' },
    { id: 'moon',  name: 'MOON',  glyph: '☾', color: '#7b4fc9', soft: '#eadfff', beats: 'star' },
    { id: 'star',  name: 'STAR',  glyph: '✦', color: '#d99a06', soft: '#fff0c4', beats: 'gear' },
    { id: 'gear',  name: 'GEAR',  glyph: '⚙', color: '#9a6a2f', soft: '#f3e4cb', beats: 'moon' },
  ];
  // 12 named beings per suit, weakest spark to lane-ending legend.
  const NAMES_72 = {
    flame: ['Ember Imp', 'Kiln Fox', 'Coal Sprite', 'Forge Hound', 'Cinder Witch', 'Magma Ram',
            'Ash Phoenix', 'Blast Furnace', 'Sun Herald', 'Pyre Dragon', 'Volcano King', 'First Bell of Fire'],
    wave:  ['Pond Newt', 'Tide Crab', 'Mist Heron', 'River Otter', 'Storm Eel', 'Coral Knight',
            'Whirlpool Sage', 'Harbour Leviathan', 'Moonlit Kraken', 'Flood Queen', 'Abyss Bell', 'Ocean Itself'],
    leaf:  ['Seed Mouse', 'Fern Sprite', 'Bramble Boar', 'Moss Turtle', 'Thorn Archer', 'Orchard Dryad',
            'Root Giant', 'Pollen Queen', 'Ancient Treant', 'Worldseed Stag', 'Forest Bell', 'The First Tree'],
    moon:  ['Dusk Moth', 'Pale Bat', 'Dream Cat', 'Night Owl', 'Veil Dancer', 'Eclipse Wolf',
            'Sleep Shepherd', 'Umbral Knight', 'Tide of Dreams', 'Lunar Empress', 'Silent Bell', 'The Dark Between'],
    star:  ['Spark Finch', 'Comet Hare', 'Lantern Saint', 'Meteor Knight', 'Aurora Serpent', 'Nova Alchemist',
            'Constellation Ox', 'Dawn Herald', 'Supernova Witch', 'Galaxy Shepherd', 'Morning Bell', 'The First Light'],
    gear:  ['Tin Mouse', 'Clockwork Sparrow', 'Rivet Golem', 'Steam Knight', 'Automaton Owl', 'Foundry Titan',
            'Perpetual Engine', 'Iron Choir', 'Master Smith', 'City Machine', 'Great Bell', 'The Bellfoundry'],
  };
  // Ability cycle: every card does one readable thing beyond its power.
  const ABILITIES_12 = [
    { id: 'draw',   text: 'On play: draw 1 card' },
    { id: 'burn',   text: 'On play: burn rival for 2' },
    { id: 'shield', text: 'Shield: lane takes -2 damage' },
    { id: 'heal',   text: 'On play: heal your life +3' },
    { id: 'echo',   text: 'Echo: +2 if a neighbour shares its suit' },
    { id: 'steal',  text: 'On play: steal 1 ember' },
    { id: 'ring',   text: 'On play: ring this lane bell +1' },
    { id: 'draw',   text: 'On play: draw 1 card' },
    { id: 'burn',   text: 'On play: burn rival for 3' },
    { id: 'shield', text: 'Shield: lane takes -3 damage' },
    { id: 'heal',   text: 'On play: heal your life +5' },
    { id: 'ring',   text: 'Legend: ring ALL bells +1' },
  ];
  const cards = [];
  for (const suit of SUITS_6) {
    NAMES_72[suit.id].forEach((name, i) => {
      const rank = i + 1;                              // 1..12
      const cost = Math.min(9, Math.ceil(rank * 0.75)); // 1..9 ember
      const power = rank + (rank >= 10 ? 3 : rank >= 7 ? 1 : 0); // legends spike
      cards.push({
        id: suit.id + '-' + rank, suit: suit.id, rank, name, cost, power,
        ability: ABILITIES_12[i].id, abilityText: ABILITIES_12[i].text,
        tier: rank >= 10 ? 3 : rank >= 7 ? 2 : rank >= 4 ? 1 : 0,
      });
    });
  }
  return { SUITS_6, ALL: cards, byId: Object.fromEntries(cards.map(c => [c.id, c])) };
})();

const suitOf = (card) => CARDS_72.SUITS_6.find(s => s.id === card.suit);
// Suit triangle bonus: +2 power against the suit this card beats, in the same lane.
const triangleBonus = (card, opposingCards) =>
  opposingCards.some(o => suitOf(card).beats === o.suit) ? 2 : 0;
