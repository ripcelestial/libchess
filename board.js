const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

export function drawBoard(el, chess, { flip = false, selected, targets = [], last = [], arrows = [], onSquare } = {}) {
  el.innerHTML = '';
  for (let i = 0; i < 64; i++) {
    const n = flip ? 63 - i : i;
    const sq = 'abcdefgh'[n % 8] + (8 - Math.floor(n / 8));
    const p = chess.get(sq);
    const b = document.createElement('button');
    b.className = ['sq', (Math.floor(n / 8) + n) % 2 ? 'd' : '', p ? p.color : '',
      last.includes(sq) ? 'last' : '', selected === sq ? 'sel' : '', targets.includes(sq) ? 'to' : ''].join(' ');
    b.textContent = p ? GLYPH[p.type] + '\uFE0E' : '';
    b.setAttribute('aria-label', p ? `${sq} ${p.color === 'w' ? 'white' : 'black'} ${p.type}` : sq);
    if (onSquare) b.onclick = () => onSquare(sq);
    el.append(b);
  }
  const xy = s => {
    let x = s.charCodeAt(0) - 97, y = 8 - Number(s[1]);
    if (flip) { x = 7 - x; y = 7 - y; }
    return [x + .5, y + .5];
  };
  const lines = arrows.map((uci, i) => {
    const [a, b] = xy(uci.slice(0, 2)), [c, d] = xy(uci.slice(2, 4));
    return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#16a34a" stroke-width="${.18 - i * .05}" opacity="${.85 - i * .25}" marker-end="url(#tip-${el.id})"/>`;
  }).join('');
  el.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 8 8"><defs><marker id="tip-${el.id}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="2.5" markerHeight="2.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#16a34a"/></marker></defs>${lines}</svg>`);
}
