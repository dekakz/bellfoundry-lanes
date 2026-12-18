// main.js — game flow for BELLFOUNDRY LANES: 72 cards, 6 suits, 3 bell lanes,
// 4 rivals, 18 relics. Campaign state, input (click + keys 1-6/QWE/Space),
// deterministic ?shot=cover|title|win|loss&seed=1 states for screenshots.
const BELLFOUNDRY_72 = (() => {
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed') || 1);
  let rngState = seed * 2654435761 >>> 0;
  const rng = () => { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const state = {
    screen: 'title', duel: 0, turn: 1, selected: -1,
    playerLife: 30, rivalLife: 24, ember: 3, emberCap: 3, rivalEmber: 3,
    hand: [], rivalHand: [], deck: [], rivalDeck: [], relics: [], draftOffer: [],
    lanes: LANES_3.map(() => ({ player: [], rival: [], ringsPlayer: 0, ringsRival: 0, rung: null, wonPlayer: false, wonRival: false })),
    log: [], stats: { turns: 0, damage: 0, resonances: 0 },
  };
  const root = document.getElementById('app');

  function buildDeck(suits) {
    const pool = CARDS_72.ALL.filter(c => suits.includes(c.suit));
    return shuffle(pool.slice()).slice(0, 30);
  }
  function startDuel(duel) {
    const rival = RIVALS_4[duel];
    state.duel = duel; state.turn = 1; state.selected = -1;
    state.rivalLife = rival.life; state.emberCap = 3; state.ember = 3; state.rivalEmber = 3;
    state.deck = buildDeck(['flame', 'wave', 'leaf', 'moon', 'star', 'gear']);
    state.rivalDeck = buildDeck(rival.suits);
    state.hand = state.deck.splice(0, 6);
    state.rivalHand = state.rivalDeck.splice(0, 5);
    state.lanes = LANES_3.map(() => ({ player: [], rival: [], ringsPlayer: 0, ringsRival: 0, rung: null, wonPlayer: false, wonRival: false }));
    state.log = ['Duel ' + (duel + 1) + ': ' + rival.name + ' — ' + rival.taunt];
    state.screen = 'board';
  }
  function draw(who, n) {
    const deck = who === 'player' ? state.deck : state.rivalDeck;
    const hand = who === 'player' ? state.hand : state.rivalHand;
    for (let i = 0; i < n && deck.length && hand.length < 8; i++) hand.push(deck.pop());
  }
  function applyAbility(card, laneIndex, who) {
    const mine = who === 'player';
    if (card.ability === 'draw') draw(who, 1);
    if (card.ability === 'burn') { if (mine) { state.rivalLife -= card.rank >= 9 ? 3 : 2; state.stats.damage += 2; } else state.playerLife -= 2; }
    if (card.ability === 'heal') { if (mine) state.playerLife = Math.min(30, state.playerLife + (card.rank >= 11 ? 5 : 3)); else state.rivalLife += 3; }
    if (card.ability === 'steal') { if (mine) { state.ember = Math.min(9, state.ember + 1); state.rivalEmber = Math.max(0, state.rivalEmber - 1); } }
    if (card.ability === 'ring') {
      const lanes = card.rank === 12 ? [0, 1, 2] : [laneIndex];
      lanes.forEach(i => { const L = state.lanes[i]; if (mine) L.ringsPlayer = Math.min(3, L.ringsPlayer + 1); else L.ringsRival = Math.min(3, L.ringsRival + 1); });
    }
  }
  function playCard(handIndex, laneIndex) {
    const card = state.hand[handIndex];
    if (!card || card.cost > state.ember || state.lanes[laneIndex].player.length >= 3) return false;
    state.hand.splice(handIndex, 1);
    state.ember -= card.cost; state.selected = -1;
    state.lanes[laneIndex].player.push(card);
    applyAbility(card, laneIndex, 'player');
    state.log.push('You play ' + card.name + ' (' + card.power + ' ' + suitOf(card).glyph + ') to ' + LANES_3[laneIndex].name + ' — ' + card.abilityText);
    BELLS_SOUND.playCard();
    if (CLASH.preview(state).some(p => p.resonance)) BELLS_SOUND.resonance();
    render();
    return true;
  }
  function endTurn() {
    if (state.screen !== 'board') return;
    state.stats.turns++;
    const rival = RIVALS_4[state.duel];
    RIVAL_AI.takeTurn(state, rival, rng).forEach(l => state.log.push(l));
    const events = CLASH.resolveRound(state);
    events.forEach(e => state.log.push(e.text));
    state.lanes.forEach((L, i) => { if (L.rung === 'player') BELLS_SOUND.ringLane(i); });
    if (state.rivalLife <= 0) return duelWon();
    if (state.playerLife <= 0) { state.screen = 'loss'; BELLS_SOUND.silence(); return render(); }
    state.turn++;
    state.emberCap = Math.min(9, state.emberCap + 1);
    state.ember = state.emberCap; state.rivalEmber = state.emberCap;
    draw('player', 2); draw('rival', 2);
    render();
  }
  function duelWon() {
    BELLS_SOUND.winBell();
    if (state.duel >= 3) { state.screen = 'win'; BELLS_SOUND.fanfare(); return render(); }
    state.draftOffer = RELIC_DRAFT.offer(state.relics, rng);
    state.screen = 'draft';
    render();
  }
  function pickRelic(i) {
    const relic = state.draftOffer[i];
    if (!relic) return;
    state.relics.push(relic.id);
    state.playerLife = Math.min(30, state.playerLife + 6);
    startDuel(state.duel + 1);
    render();
  }
  function render() {
    if (state.screen === 'title') root.innerHTML = RENDER.titleHTML();
    else if (state.screen === 'win') root.innerHTML = RENDER.endHTML(state, true);
    else if (state.screen === 'loss') root.innerHTML = RENDER.endHTML(state, false);
    else if (state.screen === 'draft') root.innerHTML = RENDER.draftHTML(state);
    else root.innerHTML = RENDER.boardHTML(state);
    wire();
  }
  function wire() {
    const on = (sel, fn) => { const el = root.querySelector(sel); if (el) el.addEventListener('click', fn); };
    on('#start-game', () => { state.playerLife = 30; state.relics = []; state.stats = { turns: 0, damage: 0, resonances: 0 }; startDuel(0); render(); });
    on('#restart', () => { state.screen = 'title'; render(); });
    on('#end-turn', endTurn);
    root.querySelectorAll('[data-hand]').forEach(el => el.addEventListener('click', () => {
      state.selected = state.selected === Number(el.dataset.hand) ? -1 : Number(el.dataset.hand); render();
    }));
    root.querySelectorAll('[data-lane]').forEach(el => el.addEventListener('click', () => {
      if (state.selected >= 0) playCard(state.selected, Number(el.dataset.lane));
    }));
    root.querySelectorAll('[data-relic]').forEach(el => el.addEventListener('click', () => pickRelic(Number(el.dataset.relic))));
  }
  document.addEventListener('keydown', (e) => {
    if (state.screen === 'title' && (e.key === ' ' || e.key === 'Enter')) { root.querySelector('#start-game')?.click(); return; }
    if (state.screen === 'draft' && ['1', '2', '3'].includes(e.key)) return pickRelic(Number(e.key) - 1);
    if (state.screen !== 'board') return;
    if (e.key >= '1' && e.key <= '6') { state.selected = Number(e.key) - 1; render(); }
    const lane = { q: 0, w: 1, e: 2 }[e.key.toLowerCase()];
    if (lane !== undefined && state.selected >= 0) playCard(state.selected, lane);
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endTurn(); }
  });

  // ---- deterministic screenshot states (?shot=cover|title|win|loss&seed=1) ----
  const byId = (id) => CARDS_72.byId[id];
  function shotCover() {
    startDuel(1); // Sister Vesper, duel 2 of 4
    state.turn = 6; state.playerLife = 24; state.rivalLife = 18;
    state.emberCap = 7; state.ember = 5; state.rivalEmber = 7;
    state.relics = ['brass-clapper', 'choir-loft', 'star-compass'];
    state.lanes[0].player = [byId('flame-8'), byId('gear-6')];
    state.lanes[0].rival = [byId('moon-7'), byId('star-5')];
    state.lanes[0].ringsPlayer = 2; state.lanes[0].ringsRival = 1; state.lanes[0].rung = 'player';
    state.lanes[1].player = [byId('flame-10'), byId('leaf-7')];
    state.lanes[1].rival = [byId('moon-9'), byId('moon-6')];
    state.lanes[1].ringsPlayer = 1; state.lanes[1].ringsRival = 2;
    state.lanes[2].player = [byId('wave-9'), byId('star-8')];
    state.lanes[2].rival = [byId('star-10'), byId('moon-5')];
    state.lanes[2].ringsPlayer = 2; state.lanes[2].ringsRival = 0;
    state.hand = [byId('flame-12'), byId('wave-7'), byId('leaf-10'), byId('moon-8'), byId('gear-9'), byId('star-6')];
    state.rivalHand = [byId('moon-11'), byId('star-9'), byId('moon-8'), byId('star-7'), byId('moon-4')];
    state.selected = 0;
    state.log = ['Pyre Dragon resonates with the Foundry flame — RESONANCE +4 across the lanes!'];
    state.screen = 'board';
  }
  function shotEnd(won) {
    startDuel(3);
    state.stats = { turns: won ? 23 : 19, damage: won ? 112 : 64, resonances: won ? 9 : 4 };
    state.relics = ['brass-clapper', 'choir-loft', 'ember-pouch', 'iron-tongue'];
    state.lanes.forEach((L, i) => { L.wonPlayer = won || i === 0; L.ringsPlayer = won ? 3 : [3, 1, 2][i]; });
    state.screen = won ? 'win' : 'loss';
  }
  const shot = params.get('shot');
  if (shot === 'cover') shotCover();
  else if (shot === 'win') shotEnd(true);
  else if (shot === 'loss') shotEnd(false);
  else state.screen = 'title';
  render();
  return { state, playCard, endTurn };
})();
