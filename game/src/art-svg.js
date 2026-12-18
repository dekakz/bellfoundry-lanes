// art-svg.js — illustrated SVG art for all 72 cards: a distinct creature/object
// silhouette per suit family, with rank-tier variations (horns, wings, crown, aura).
const ART_72_SVG = (() => {
  const P = {
    // Each family: body path in a 100x80 viewBox, drawn in suit colour over a soft sky.
    flame: 'M50 6 C58 22 74 30 74 50 C74 66 63 76 50 76 C37 76 26 66 26 50 C26 38 34 30 40 20 C42 28 46 32 50 34 C47 24 47 14 50 6 Z',
    wave:  'M8 58 C20 40 34 66 46 50 C58 34 70 62 82 46 C88 38 94 40 96 44 L96 76 L4 76 L4 50 C6 54 7 56 8 58 Z M62 12 a10 10 0 1 1 -0.1 0 Z',
    leaf:  'M50 4 C72 18 80 40 68 60 C58 76 40 78 30 64 C18 48 26 18 50 4 Z M50 14 L50 72',
    moon:  'M64 6 A34 34 0 1 0 64 74 A27 27 0 1 1 64 6 Z',
    star:  'M50 4 L60 32 L90 32 L66 50 L75 78 L50 60 L25 78 L34 50 L10 32 L40 32 Z',
    gear:  'M50 22 a28 28 0 1 0 0.1 0 Z M50 38 a12 12 0 1 1 -0.1 0 Z',
  };
  const EXTRAS = {
    horns: '<path d="M34 22 C26 12 24 6 26 2 C32 8 36 14 38 20 Z M66 22 C74 12 76 6 74 2 C68 8 64 14 62 20 Z" fill="#5b3a1e"/>',
    wings: '<path d="M28 44 C12 38 4 26 4 14 C16 18 26 28 30 38 Z M72 44 C88 38 96 26 96 14 C84 18 74 28 70 38 Z" fill-opacity="0.55"/>',
    crown: '<path d="M36 16 L40 4 L47 13 L50 2 L53 13 L60 4 L64 16 Z" fill="#f2b705" stroke="#9a6a2f" stroke-width="1.5"/>',
    aura:  '<circle cx="50" cy="42" r="37" fill="none" stroke-width="3" stroke-dasharray="5 6" opacity="0.8"/>',
    eyes:  '<circle cx="42" cy="44" r="3.4" fill="#fff"/><circle cx="58" cy="44" r="3.4" fill="#fff"/><circle cx="42" cy="44" r="1.7" fill="#222"/><circle cx="58" cy="44" r="1.7" fill="#222"/>',
    sparks:'<circle cx="18" cy="18" r="2.6"/><circle cx="84" cy="14" r="2.2"/><circle cx="88" cy="64" r="2.6"/><circle cx="12" cy="66" r="2.2"/>',
  };
  function cardArt(card) {
    const s = suitOf(card);
    let extra = '';
    if (card.tier >= 1) extra += EXTRAS.horns;
    if (card.tier >= 2) extra += '<g fill="' + s.color + '">' + EXTRAS.wings + '</g>';
    if (card.tier >= 3) extra += EXTRAS.crown + '<g stroke="' + s.color + '">' + EXTRAS.aura + '</g>';
    if (card.rank % 3 === 0) extra += '<g fill="' + s.color + '">' + EXTRAS.sparks + '</g>';
    const variant = 'rotate(' + ((card.rank % 5) - 2) * 3 + ' 50 42)';
    return '<svg viewBox="0 0 100 80" class="card-art" aria-hidden="true">'
      + '<rect x="0" y="0" width="100" height="80" fill="' + s.soft + '"/>'
      + '<circle cx="78" cy="16" r="9" fill="#fff" opacity="0.75"/>'
      + '<ellipse cx="50" cy="74" rx="34" ry="5" fill="#000" opacity="0.12"/>'
      + '<g transform="' + variant + '">' + extra
      + '<path d="' + P[card.suit] + '" fill="' + s.color + '" stroke="#3a2a18" stroke-width="2" stroke-linejoin="round"/>'
      + EXTRAS.eyes + '</g>'
      + '<text x="6" y="16" font-size="15" font-weight="bold" fill="' + s.color + '">' + s.glyph + '</text>'
      + '</svg>';
  }
  // The three lane bells, swinging when rung.
  function bellSVG(color, rung) {
    return '<svg viewBox="0 0 60 60" class="bell' + (rung ? ' rung' : '') + '" aria-hidden="true">'
      + '<rect x="8" y="4" width="44" height="6" rx="3" fill="#6b4a26"/>'
      + '<path d="M30 10 C40 10 44 20 44 32 L48 44 L12 44 L16 32 C16 20 20 10 30 10 Z" fill="' + color + '" stroke="#6b4a26" stroke-width="2.5"/>'
      + '<circle cx="30" cy="50" r="5" fill="#6b4a26"/>'
      + '<path d="M22 18 C20 26 20 32 21 38" stroke="#fff" stroke-width="3" fill="none" opacity="0.65" stroke-linecap="round"/></svg>';
  }
  // Rival portraits: distinct silhouettes, hats and palettes per rival.
  function portraitSVG(rival) {
    const hats = {
      smith: '<path d="M22 30 L78 30 L70 12 L30 12 Z" fill="#8a5a2b"/><rect x="18" y="28" width="64" height="7" rx="3" fill="#6b4a26"/>',
      nun:   '<path d="M18 52 C18 20 34 8 50 8 C66 8 82 20 82 52 L70 52 C70 30 62 20 50 20 C38 20 30 30 30 52 Z" fill="#33415c"/>',
      merchant: '<circle cx="50" cy="16" r="11" fill="#d99a06"/><path d="M26 34 C34 20 66 20 74 34 Z" fill="#2e7d6b"/>',
      silencer: '<path d="M14 58 C20 24 36 6 50 6 C64 6 80 24 86 58 L72 58 C68 34 60 24 50 24 C40 24 32 34 28 58 Z" fill="#2b2b3a"/>',
    };
    return '<svg viewBox="0 0 100 100" class="portrait" aria-hidden="true">'
      + '<rect width="100" height="100" fill="' + rival.soft + '"/>'
      + '<circle cx="50" cy="52" r="27" fill="' + rival.skin + '" stroke="#3a2a18" stroke-width="2.5"/>'
      + (hats[rival.id] || hats.smith)
      + '<circle cx="40" cy="52" r="3.2" fill="#222"/><circle cx="60" cy="52" r="3.2" fill="#222"/>'
      + '<path d="' + rival.mouth + '" stroke="#7a3b2e" stroke-width="3" fill="none" stroke-linecap="round"/>'
      + '<path d="M22 100 C28 80 72 80 78 100 Z" fill="' + rival.color + '"/></svg>';
  }
  return { cardArt, bellSVG, portraitSVG };
})();
