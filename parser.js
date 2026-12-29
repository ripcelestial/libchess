import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';

export function tokenize(text) {
  let s = text.replace(/\[[^\]]*\]/g, ' ').replace(/\{[^}]*\}|;[^\n]*/g, ' ');
  while (/\([^()]*\)/.test(s)) s = s.replace(/\([^()]*\)/g, ' ');
  return s.replace(/\$\d+/g, ' ')
    .replace(/[0oO]-[0oO]-[0oO]/g, 'O-O-O').replace(/[0oO]-[0oO]/g, 'O-O')
    .replace(/1\/2-1\/2|1-0|0-1|\*/g, ' ')
    .replace(/\d+\s*\.+/g, ' ')
    .split(/\s+/).map(t => t.replace(/[!?]+$/, ''))
    .filter(t => t && !/^[\d.]+$/.test(t));
}

function distance(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}

export function parseGame(text) {
  const header = text.match(/\[FEN\s+"([^"]+)"\]/i);
  let chess;
  try { chess = header ? new Chess(header[1]) : new Chess(); }
  catch { return { chess: new Chess(), moves: [], tokens: [], error: { message: 'The FEN header is not a valid position.', suggestions: [] } }; }
  const start = chess.fen(), tokens = tokenize(text), moves = [];
  for (const [index, token] of tokens.entries()) {
    const turn = chess.turn(), number = chess.moveNumber();
    try { moves.push(chess.move(token)); }
    catch {
      const suggestions = chess.moves()
        .sort((a, b) => distance(a.toLowerCase(), token.toLowerCase()) - distance(b.toLowerCase(), token.toLowerCase()))
        .slice(0, 5);
      const where = `${number}${turn === 'w' ? '.' : '...'} (${turn === 'w' ? 'White' : 'Black'})`;
      return { chess, start, moves, tokens, header: header?.[0],
        error: { index, message: `Move ${where}: "${token}" is illegal or unclear.`, suggestions } };
    }
  }
  return { chess, start, moves, tokens, header: header?.[0] };
}
