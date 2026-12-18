// render-board.js — draws the whole table: rival strip with face-up hand,
// three bell lanes with live power totals, your large readable hand, life
// bars, ember, relics, and the title / win / loss / draft screens.
const RENDER = (() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // One card at three sizes: hand (large, full text), lane, rival (face-up).
  function cardHTML(card, size, opts) {
    opts = opts || {};
    const s = suitOf(card);
    const costPips = '●'.repeat(Math.min(card.cost, 9));
    const cls = 'card card-' + size + (opts.selected ? ' selected' : '') + (opts.affordable === false ? ' dim' : '');
    const style = 'border-color:' + s.color + ';background:linear-gradient(180deg,#fffdf4,' + s.soft + ')';
    if (size === 'lane') {
      return '<div class="' + cls + '" style="' + style + '" title="' + esc(card.name + ' — ' + card.abilityText) + '">'
        + '<div class="lane-top"><span class="lane-power" style="background:' + s.color + '">' + card.power + '</span>'
        + '<span class="lane-suit" style="color:' + s.color + '">' + s.glyph + ' ' + s.name + '</span>'
        + '<span class="lane-cost">' + card.cost + '🔥</span></div>'
        + ART_72_SVG.cardArt(card)
        + '<div class="lane-name">' + esc(card.name) + '</div></div>';
    }
    if (size === 'rival') {
      return '<div class="' + cls + '" style="' + style + '" title="' + esc(card.name + ' — ' + card.abilityText) + '">'
        + '<div class="rival-top"><span class="rival-power" style="background:' + s.color + '">' + card.power + '</span>'
        + '<span class="rival-cost">' + card.cost + '🔥</span></div>'
        + ART_72_SVG.cardArt(card)
        + '<div class="rival-name">' + esc(card.name) + '</div>'
        + '<div class="rival-suit" style="color:' + s.color + '">' + s.glyph + ' ' + s.name + '</div></div>';
    }
    return '<button class="' + cls + '" style="' + style + '" data-hand="' + opts.index + '">'
      + '<div class="hand-top"><span class="hand-power" style="background:' + s.color + '">' + card.power + '</span>'
      + '<span class="hand-name">' + esc(card.name) + '</span></div>'
      + ART_72_SVG.cardArt(card)
      + '<div class="hand-suit" style="color:' + s.color + '">' + s.glyph + ' ' + s.name + ' · beats ' + suitOf(CARDS_72.ALL.find(c => c.suit === s.beats)).glyph + '</div>'
      + '<div class="hand-ability">' + esc(card.abilityText) + '</div>'
      + '<div class="hand-cost"><span class="cost-num">' + card.cost + '</span><span class="cost-pips">' + costPips + '</span><span class="cost-key">[' + (opts.index + 1) + ']</span></div>'
      + '</button>';
  }

  function lifeBar(label, life, max, color) {
    const pct = Math.max(0, Math.min(100, life / max * 100));
    return '<div class="life"><span class="life-label">' + label + '</span>'
      + '<div class="life-track"><div class="life-fill" style="width:' + pct + '%;background:' + color + '"></div></div>'
      + '<span class="life-num">' + life + ' HP</span></div>';
  }
  function pips(n, color) {
    return '<span class="ring-pips">' + [0, 1, 2].map(i =>
      '<span class="pip' + (i < n ? ' on' : '') + '" style="' + (i < n ? 'background:' + color : '') + '"></span>').join('') + '</span>';
  }

  function boardHTML(state) {
    const rival = RIVALS_4[state.duel];
    const preview = CLASH.preview(state);
    const anyResonance = preview.some(p => p.resonance);
    const lanes = LANES_3.map((lane, i) => {
      const L = state.lanes[i], pv = preview[i];
      const empty = (side) => L[side].length ? '' : '<div class="lane-empty">empty lane — play here [' + 'QWE'[i] + ']</div>';
      return '<section class="lane' + (pv.resonance ? ' resonating' : '') + '" data-lane="' + i + '" style="--lane:' + lane.color + '">'
        + '<header class="lane-head">' + ART_72_SVG.bellSVG(lane.color, L.rung)
        + '<div class="lane-title"><b>' + lane.name + '</b><small>' + lane.note + '</small></div>'
        + '<div class="lane-rings"><span title="your rings">YOU ' + pips(L.ringsPlayer, '#2e9e4f') + '</span>'
        + '<span title="rival rings">RIVAL ' + pips(L.ringsRival, '#c0392b') + '</span></div></header>'
        + '<div class="lane-side rival-side">' + L.rival.map(c => cardHTML(c, 'lane')).join('') + empty('rival') + '</div>'
        + '<div class="clash-bar"><span class="clash-player"><small>YOU</small> ' + pv.player + '</span>'
        + '<span class="clash-vs">' + (pv.player > pv.rival ? '▲ you ring it' : pv.rival > pv.player ? '▼ rival rings it' : '⚖ dead heat') + '</span>'
        + '<span class="clash-rival">' + pv.rival + ' <small>RIVAL</small></span></div>'
        + '<div class="lane-side player-side">' + L.player.map(c => cardHTML(c, 'lane')).join('') + empty('player') + '</div>'
        + '</section>';
    }).join('');

    return '<div class="topbar"><span class="game-title">🔔 BELLFOUNDRY LANES</span>'
      + '<span class="duel-chip">DUEL ' + (state.duel + 1) + ' / 4 · TURN ' + state.turn + '</span>'
      + '<span class="rule-chip">▲FLAME&gt;♣LEAF&gt;●WAVE&gt;▲ · ☾MOON&gt;✦STAR&gt;⚙GEAR&gt;☾ · same suit next door = RESONANCE +2</span></div>'
      + '<div class="rival-strip"><div class="rival-id">' + ART_72_SVG.portraitSVG(rival)
      + '<div><b>' + rival.name + '</b><small>' + rival.title + '</small>'
      + lifeBar('RIVAL LIFE', state.rivalLife, rival.life, '#c0392b')
      + '<small class="taunt">' + esc(rival.taunt) + '</small></div></div>'
      + '<div class="rival-hand"><div class="hand-caption">RIVAL HAND — face-up, counter it ↓</div><div class="rival-cards">'
      + state.rivalHand.map(c => cardHTML(c, 'rival')).join('') + '</div></div></div>'
      + (anyResonance ? '<div class="resonance-banner">✦ RESONANCE +4 — matching suits in neighbouring lanes ring together ✦</div>' : '')
      + '<main class="lanes">' + lanes + '</main>'
      + '<div class="player-strip"><div class="player-id">'
      + lifeBar('YOUR LIFE', state.playerLife, 30, '#2e9e4f')
      + '<div class="ember">🔥 EMBER <b>' + state.ember + ' / ' + state.emberCap + '</b> '
      + '<span class="ember-pips">' + '●'.repeat(state.ember) + '<span class="spent">' + '●'.repeat(Math.max(0, state.emberCap - state.ember)) + '</span></span></div>'
      + '<div class="relics">' + (state.relics.length
          ? state.relics.map(id => { const r = RELIC_DRAFT.byId(id); return '<span class="relic" title="' + esc(r.name + ': ' + r.text) + '">' + r.icon + ' ' + esc(r.name) + '</span>'; }).join('')
          : '<span class="relic none">no relics yet — win a duel to draft 1 of 18</span>') + '</div>'
      + '<div class="log">' + esc(state.log[state.log.length - 1] || 'Pick a card, then a lane (Q / W / E).') + '</div></div>'
      + '<div class="player-hand">' + state.hand.map((c, i) =>
          cardHTML(c, 'hand', { index: i, selected: state.selected === i, affordable: c.cost <= state.ember })).join('') + '</div>'
      + '<div class="actions"><button id="end-turn">END TURN ⏎<small>rival plays, lanes clash, bells ring</small></button>'
      + '<div class="hint">1–6 pick card<br>Q W E play lane<br>Space end turn</div></div></div>';
  }

  function titleHTML() {
    const tri = (a, b, c) => '<div class="triangle">' + [a, b, c].map(id => {
      const s = CARDS_72.SUITS_6.find(x => x.id === id);
      return '<span class="tri-suit" style="background:' + s.soft + ';border-color:' + s.color + ';color:' + s.color + '">' + s.glyph + ' ' + s.name + '</span>';
    }).join('<span class="tri-arrow">beats ▶</span>') + '</div>';
    return '<div class="screen title-screen"><div class="title-bells">'
      + LANES_3.map(l => ART_72_SVG.bellSVG(l.color, true)).join('') + '</div>'
      + '<h1>BELLFOUNDRY LANES</h1>'
      + '<p class="twist">Every card you play rings its lane — <b>ring all three bells</b> before your rival silences them.</p>'
      + '<div class="scale-chips"><span>72 illustrated cards</span><span>6 suits</span><span>3 bell lanes</span><span>4 rivals</span><span>18 relics</span></div>'
      + '<div class="how"><div><h3>How a duel works</h3><p>Play cards into <b>FOUNDRY · CHAPEL · MARKET</b>. Each lane\'s power totals clash: '
      + 'the difference wounds the loser and the winner <b>rings that lane\'s bell</b>. Three rings wins the bell for bonus damage. '
      + 'Your rival\'s hand is <b>face-up</b> — read it and counter it.</p>'
      + '<p><b>Combine two ways:</b> suit triangles give +2, and the same suit in neighbouring lanes '
      + '<b>RESONATES</b> for +2 each. Ember refills +1 every round, up to 9.</p></div>'
      + '<div><h3>Suit triangles (+2)</h3>' + tri('flame', 'leaf', 'wave') + tri('moon', 'star', 'gear')
      + '<p class="dim-note">Suits read by colour AND shape: ▲ ● ♣ ☾ ✦ ⚙</p></div></div>'
      + '<div class="rival-cards-row">' + RIVALS_4.map(r =>
          '<div class="rival-card">' + ART_72_SVG.portraitSVG(r) + '<b>' + r.name + '</b><small>' + r.title + ' · ' + r.life + ' HP</small></div>').join('') + '</div>'
      + '<button id="start-game" class="big-btn">▶ START — DUEL 1: BRAM THE SMITH</button>'
      + '<p class="controls">Click a card, then a lane · keys 1–6 + Q/W/E · Space ends the turn · draft 1 of 3 relics between duels</p></div>';
  }

  function endHTML(state, won) {
    const s = state.stats;
    const grade = !won ? '—' : s.turns <= 18 ? 'S' : s.turns <= 26 ? 'A' : s.turns <= 36 ? 'B' : 'C';
    const bellsWon = state.lanes.filter(l => l.wonPlayer).length;
    return '<div class="screen end-screen ' + (won ? 'won' : 'lost') + '">'
      + '<div class="title-bells">' + LANES_3.map((l, i) => ART_72_SVG.bellSVG(won ? l.color : '#9a938a', won)).join('') + '</div>'
      + '<h1>' + (won ? 'ALL THREE BELLS RING' : 'THE BELLS GO SILENT') + '</h1>'
      + '<p class="twist">' + (won
          ? 'The town wakes to your carillon. The Silencer packs his mufflers and leaves before dawn.'
          : 'One by one the lanes fall quiet. Somewhere, a foundry fire is already being lit again.') + '</p>'
      + '<div class="score-grid">'
      + '<div><b>' + s.turns + '</b><small>turns played</small></div>'
      + '<div><b>' + s.damage + '</b><small>damage dealt</small></div>'
      + '<div><b>' + s.resonances + '</b><small>resonances rung</small></div>'
      + '<div><b>' + bellsWon + ' / 3</b><small>bells won</small></div>'
      + '<div><b>' + state.relics.length + '</b><small>relics held</small></div>'
      + '<div class="grade"><b>' + grade + '</b><small>bellringer grade</small></div></div>'
      + '<div class="relics center">' + state.relics.map(id => { const r = RELIC_DRAFT.byId(id); return '<span class="relic">' + r.icon + ' ' + esc(r.name) + '</span>'; }).join('') + '</div>'
      + '<div class="rival-cards-row">' + RIVALS_4.map((r, i) =>
          '<div class="rival-card">' + ART_72_SVG.portraitSVG(r) + '<b>' + r.name + '</b><small>'
          + (won ? '🔔 silenced — bell rung' : i < state.duel ? '🔔 beaten' : i === state.duel ? '🔕 silenced you' : 'still waiting') + '</small></div>').join('') + '</div>'
      + '<button id="restart" class="big-btn">' + (won ? '▶ RING THEM AGAIN' : '▶ RELIGHT THE FOUNDRY') + '</button>'
      + '<p class="controls">72 illustrated cards · 6 suits · 3 bell lanes · 4 rivals · 18 relics</p></div>';
  }

  function draftHTML(state) {
    return '<div class="screen draft-screen"><h1>DUEL WON — DRAFT A RELIC</h1>'
      + '<p class="twist">Choose 1 of 3 relics (18 in the vault). It bends the rules for every duel still to come.</p>'
      + '<div class="draft-row">' + state.draftOffer.map((r, i) =>
          '<button class="draft-card" data-relic="' + i + '"><span class="draft-icon">' + r.icon + '</span>'
          + '<b>' + esc(r.name) + '</b><p>' + esc(r.text) + '</p><small>press ' + (i + 1) + '</small></button>').join('')
      + '</div></div>';
  }

  return { cardHTML, boardHTML, titleHTML, endHTML, draftHTML };
})();
