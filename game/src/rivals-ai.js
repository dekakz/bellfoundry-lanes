// rivals-ai.js — 4 campaign rivals, each with a readable face-up hand, a
// distinct AI style you can counter, and a themed 24-card deck from the 72.
const RIVALS_4 = [
  { id: 'smith', name: 'BRAM THE SMITH', title: 'Rival 1 · casts GEAR ⚙ and FLAME ▲',
    color: '#9a6a2f', soft: '#f3e4cb', skin: '#e8b08a', mouth: 'M40 66 Q50 72 60 66',
    life: 24, style: 'brute', suits: ['gear', 'flame'],
    taunt: '"I cast every bell in this town. Yours included."' },
  { id: 'nun', name: 'SISTER VESPER', title: 'Rival 2 · MOON ☾ resonance choir',
    color: '#7b4fc9', soft: '#eadfff', skin: '#f2cfae', mouth: 'M42 68 Q50 64 58 68',
    life: 28, style: 'resonance', suits: ['moon', 'star'],
    taunt: '"Sing in one suit, child, and the lanes sing back."' },
  { id: 'merchant', name: 'ODILE OF THE MARKET', title: 'Rival 3 · LEAF ♣ and WAVE ● tempo',
    color: '#2e7d6b', soft: '#dcf5df', skin: '#c98a5e', mouth: 'M38 64 Q50 74 62 64',
    life: 32, style: 'tempo', suits: ['leaf', 'wave'],
    taunt: '"Every bell has a price. Yours is three rings."' },
  { id: 'silencer', name: 'THE SILENCER', title: 'Final rival · all 6 suits, hunts your bells',
    color: '#2b2b3a', soft: '#d9d9e6', skin: '#d8c8b8', mouth: 'M42 68 L58 68',
    life: 38, style: 'hunter', suits: ['flame', 'wave', 'leaf', 'moon', 'star', 'gear'],
    taunt: '"When I am done, this town will hear nothing at all."' },
];

const RIVAL_AI = (() => {
  // Score one candidate play (card -> lane) the way this rival thinks.
  function scorePlay(state, rival, card, laneIndex) {
    const L = state.lanes[laneIndex];
    let score = card.power * 2 - card.cost;
    if (triangleBonus(card, L.player)) score += 5;               // counter your suit
    const neighbours = CLASH.neighbourSuits(state.lanes, 'rival', laneIndex);
    if (neighbours.includes(card.suit)) score += rival.style === 'resonance' ? 9 : 5;
    if (rival.style === 'brute') score += laneIndex === 0 ? 4 : 0;      // pile the Foundry
    if (rival.style === 'tempo') score += (9 - card.cost);              // many cheap cards
    if (rival.style === 'hunter') score += L.ringsPlayer * 6;           // silence your bells
    if (L.rival.length >= 3) score -= 50;                               // lane full
    return score;
  }
  // Play greedily while ember lasts; returns a log of what was played.
  function takeTurn(state, rival, rng) {
    const log = [];
    let guard = 0;
    while (state.rivalEmber > 0 && state.rivalHand.length && guard++ < 8) {
      let best = null;
      state.rivalHand.forEach((card, hi) => {
        if (card.cost > state.rivalEmber) return;
        for (let lane = 0; lane < 3; lane++) {
          const s = scorePlay(state, rival, card, lane) + rng() * 2;
          if (!best || s > best.s) best = { s, hi, lane, card };
        }
      });
      if (!best || best.s < 0) break;
      state.rivalHand.splice(best.hi, 1);
      state.rivalEmber -= best.card.cost;
      state.lanes[best.lane].rival.push(best.card);
      log.push(rival.name + ' plays ' + best.card.name + ' (' + best.card.power + ') to ' + LANES_3[best.lane].name);
    }
    return log;
  }
  return { takeTurn, scorePlay };
})();
