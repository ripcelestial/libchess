import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';
import { startEngine, search } from './engine.js';

const winPct = cp => 100 / (1 + Math.exp(-0.00368208 * cp));
const clamp = v => Math.max(0, Math.min(100, v));

// Every score below is from White's point of view.
async function evaluate(fen, depth) {
  const c = new Chess(fen), sign = c.turn() === 'w' ? 1 : -1;
  if (c.isCheckmate()) return { win: sign === 1 ? 0 : 100, text: 'Mate', lines: [] };
  if (c.isStalemate() || c.isInsufficientMaterial()) return { win: 50, text: '0.00', lines: [] };
  const lines = (await search(fen, depth)).filter(Boolean).map(l => {
    const v = l.value * sign, mate = l.type === 'mate';
    return { pv: l.pv,
      win: mate ? (v > 0 ? 100 : 0) : winPct(v),
      text: mate ? (v > 0 ? '+M' : '-M') + Math.abs(v) : (v > 0 ? '+' : '') + (v / 100).toFixed(2) };
  });
  if (!lines.length) throw new Error('The engine returned no score. Try again.');
  return { win: lines[0].win, text: lines[0].text, lines };
}

const label = (loss, best) => best ? 'Best' : loss <= 2 ? 'Excellent' : loss <= 5 ? 'Good'
  : loss <= 10 ? 'Inaccuracy' : loss <= 20 ? 'Mistake' : 'Blunder';

export async function analyze(start, moves, depth, onProgress) {
  await startEngine();
  const fens = [start, ...moves.map(m => m.after)], positions = [];
  for (const [i, fen] of fens.entries()) {
    positions.push(await evaluate(fen, depth));
    onProgress(i + 1, fens.length);
  }
  const scores = { w: [], b: [] };
  const rated = moves.map((m, i) => {
    const before = positions[i], after = positions[i + 1];
    const loss = Math.max(0, (before.win - after.win) * (m.color === 'w' ? 1 : -1));
    const best = before.lines[0]?.pv[0] === m.from + m.to + (m.promotion || '');
    scores[m.color].push(best ? 100 : clamp(103.1668 * Math.exp(-0.04354 * loss) - 3.1669));
    return { ...m, label: label(loss, best) };
  });
  const avg = a => a.length ? (a.reduce((s, x) => s + x, 0) / a.length).toFixed(1) + '%' : 'n/a';
  return { positions, moves: rated, accuracy: { w: avg(scores.w), b: avg(scores.b) } };
}
