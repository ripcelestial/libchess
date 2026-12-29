import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';
import { drawBoard } from './board.js';

const $ = id => document.getElementById(id);
const MARK = { Inaccuracy: '?!', Mistake: '?', Blunder: '??' };
let game, ply = 0, flip = false;

export function showReview(result) {
  game = result; ply = 0;
  $('setup').hidden = true; $('review').hidden = false;
  $('accuracy').textContent = `Accuracy: White ${game.accuracy.w}, Black ${game.accuracy.b}`;
  const list = $('list');
  list.innerHTML = '';
  game.moves.forEach((m, i) => {
    const number = m.before.split(' ')[5];
    if (m.color === 'w' || i === 0) {
      list.insertAdjacentHTML('beforeend', `<span>${number}.</span>${m.color === 'b' ? '<span></span>' : ''}`);
    }
    const b = document.createElement('button');
    b.textContent = m.san + (MARK[m.label] || '');
    b.className = m.label;
    b.title = m.label;
    b.onclick = () => go(i + 1);
    list.append(b);
  });
  go(0);
}

function sanLine(fen, pv) {
  const c = new Chess(fen);
  return pv.slice(0, 6).map(u => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san).join(' ');
}

export function go(n) {
  if (!game) return;
  ply = Math.max(0, Math.min(game.moves.length, n));
  const pos = game.positions[ply], move = game.moves[ply - 1];
  const fen = move ? move.after : game.moves[0].before;
  drawBoard($('board'), new Chess(fen), { flip, last: move ? [move.from, move.to] : [], arrows: pos.lines.map(l => l.pv[0]) });
  $('evalbar').querySelector('i').style.height = pos.win + '%';
  $('evalbar').querySelector('span').textContent = pos.text;
  const verdict = $('verdict');
  verdict.textContent = move ? `${move.san}: ${move.label}` : 'Starting position';
  verdict.className = move?.label || '';
  if (move && move.label !== 'Best') {
    const prev = game.positions[ply - 1].lines[0];
    if (prev) verdict.textContent += `. Best was ${sanLine(move.before, prev.pv.slice(0, 1))}.`;
  }
  $('lines').innerHTML = pos.lines.map(l => `<li><b>${l.text}</b> ${sanLine(fen, l.pv)}</li>`).join('');
  [...$('list').querySelectorAll('button')].forEach((b, i) => b.classList.toggle('on', i === ply - 1));
  const x = i => i / game.moves.length * 100;
  const points = game.positions.map((p, i) => `${x(i)},${40 - p.win * .4}`).join(' ');
  $('graph').innerHTML = `<polygon points="0,40 ${points} 100,40" fill="#fff" opacity=".35"/>
    <path d="M0 20H100" stroke="#8ab4ff" stroke-width=".3"/>
    <path d="M${x(ply)} 0V40" stroke="#facc15" stroke-width=".6"/>`;
}

export function initReview() {
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
    const g = b.dataset.go;
    go(g === 'start' ? 0 : g === 'end' ? Infinity : ply + Number(g));
  });
  $('flip').onclick = () => { flip = !flip; go(ply); };
  $('graph').onclick = e => {
    const r = $('graph').getBoundingClientRect();
    go(Math.round((e.clientX - r.left) / r.width * game.moves.length));
  };
  $('new').onclick = () => { $('review').hidden = true; $('setup').hidden = false; };
  document.addEventListener('keydown', e => {
    if ($('review').hidden) return;
    if (e.key === 'ArrowLeft') go(ply - 1);
    if (e.key === 'ArrowRight') go(ply + 1);
  });
}
