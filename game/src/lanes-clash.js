// lanes-clash.js — the ONE mechanic: three lanes, each topped by a bell.
// Lane power totals clash; the difference damages the loser's life and the
// winning lane rings its bell. Three rings wins the bell for bonus damage.
// Cards combine two ways: the suit triangles (+2) and RESONANCE (+2 each
// for the same suit in adjacent lanes).
const LANES_3 = [
  { id: 'foundry', name: 'FOUNDRY', color: '#e4571e', note: 'where bells are cast' },
  { id: 'chapel',  name: 'CHAPEL',  color: '#7b4fc9', note: 'where bells are blessed' },
  { id: 'market',  name: 'MARKET',  color: '#2e9e4f', note: 'where bells are sold' },
];

const CLASH = (() => {
  // Effective power of one side of one lane, with every bonus itemised.
  function lanePower(mine, theirs, neighbourSuits) {
    let total = 0; const notes = [];
    for (const card of mine) {
      let p = card.power;
      const tri = triangleBonus(card, theirs);
      if (tri) { p += tri; notes.push(card.name + ' triangle +' + tri); }
      if (neighbourSuits.includes(card.suit)) { p += 2; notes.push(card.name + ' RESONANCE +2'); }
      if (card.ability === 'echo' && neighbourSuits.includes(card.suit)) p += 2;
      total += p;
    }
    return { total, notes };
  }
  function neighbourSuits(lanes, side, i) {
    const suits = [];
    if (i > 0) lanes[i - 1][side].forEach(c => suits.push(c.suit));
    if (i < 2) lanes[i + 1][side].forEach(c => suits.push(c.suit));
    return suits;
  }
  // Resolve all three lanes at end of round. Returns an event log for the UI.
  function resolveRound(state) {
    const events = [];
    LANES_3.forEach((lane, i) => {
      const L = state.lanes[i];
      const p = lanePower(L.player, L.rival, neighbourSuits(state.lanes, 'player', i));
      const r = lanePower(L.rival, L.player, neighbourSuits(state.lanes, 'rival', i));
      L.lastPlayer = p.total; L.lastRival = r.total;
      const shieldP = L.player.filter(c => c.ability === 'shield').length * 2;
      const shieldR = L.rival.filter(c => c.ability === 'shield').length * 2;
      if (p.total > r.total) {
        const dmg = Math.max(0, p.total - r.total - shieldR);
        state.rivalLife -= dmg; state.stats.damage += dmg;
        L.ringsPlayer = Math.min(3, L.ringsPlayer + 1); L.rung = 'player';
        events.push({ lane: lane.name, text: lane.name + ' ' + p.total + '–' + r.total + ': rival takes ' + dmg + ', bell rings for you (' + L.ringsPlayer + '/3)' });
        if (L.ringsPlayer === 3 && !L.wonPlayer) { L.wonPlayer = true; state.rivalLife -= 6; events.push({ lane: lane.name, text: '🔔 ' + lane.name + ' BELL WON — bonus 6 damage!' }); }
      } else if (r.total > p.total) {
        const dmg = Math.max(0, r.total - p.total - shieldP);
        state.playerLife -= dmg;
        L.ringsRival = Math.min(3, L.ringsRival + 1); L.rung = 'rival';
        events.push({ lane: lane.name, text: lane.name + ' ' + p.total + '–' + r.total + ': you take ' + dmg + ', bell rings for the rival (' + L.ringsRival + '/3)' });
        if (L.ringsRival === 3 && !L.wonRival) { L.wonRival = true; state.playerLife -= 6; events.push({ lane: lane.name, text: '🔕 ' + lane.name + ' BELL SILENCED — you take bonus 6!' }); }
      } else {
        events.push({ lane: lane.name, text: lane.name + ' ' + p.total + '–' + r.total + ': dead heat, the bell holds its breath' });
      }
      if (p.notes.some(n => n.includes('RESONANCE'))) state.stats.resonances++;
    });
    return events;
  }
  // Live preview totals for the board (before the clash).
  function preview(state) {
    return LANES_3.map((lane, i) => ({
      player: lanePower(state.lanes[i].player, state.lanes[i].rival, neighbourSuits(state.lanes, 'player', i)).total,
      rival: lanePower(state.lanes[i].rival, state.lanes[i].player, neighbourSuits(state.lanes, 'rival', i)).total,
      resonance: state.lanes[i].player.some(c => neighbourSuits(state.lanes, 'player', i).includes(c.suit)),
    }));
  }
  return { lanePower, neighbourSuits, resolveRound, preview };
})();
