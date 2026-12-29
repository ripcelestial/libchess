import { drawBoard } from './board.js';
import { parseGame } from './parser.js';
import { analyze } from './analysis.js';
import { readImage } from './image.js';
import { showReview, initReview } from './ui.js';

const $ = id => document.getElementById(id);
const box = $('moves'), status = $('status');
let parsed, selected, busy = false;

function refresh() {
  parsed = parseGame(box.value);
  selected = null;
  status.textContent = parsed.error ? parsed.error.message : parsed.moves.length ? `${parsed.moves.length} half-moves, all legal.` : '';
  if (parsed.error?.suggestions.length) {
    const row = document.createElement('div');
    row.className = 'row';
    row.append('Did you mean:');
    for (const s of parsed.error.suggestions) {
      const b = document.createElement('button');
      b.textContent = s;
      b.onclick = () => {
        const t = [...parsed.tokens];
        t[parsed.error.index] = s;
        box.value = (parsed.header ? parsed.header + '\n' : '') + t.join(' ');
        refresh();
      };
      row.append(b);
    }
    status.append(row);
  }
  $('analyze').disabled = busy || !!parsed.error || !parsed.moves.length;
  drawPlay();
}

function drawPlay() {
  const c = parsed.chess, legal = selected ? c.moves({ square: selected, verbose: true }) : [];
  const last = parsed.moves.at(-1);
  drawBoard($('playBoard'), c, { selected, targets: legal.map(m => m.to), last: last ? [last.from, last.to] : [], onSquare: sq => {
    const hit = legal.find(m => m.to === sq && (!m.promotion || m.promotion === $('promo').value));
    if (hit && !parsed.error) {
      const number = c.turn() === 'w' ? `${c.moveNumber()}. ` : '';
      box.value = `${box.value.trim()} ${number}${hit.san}`.trim();
      refresh();
    } else {
      selected = c.get(sq)?.color === c.turn() ? sq : null;
      drawPlay();
    }
  } });
}

box.oninput = refresh;
$('clear').onclick = () => { box.value = ''; refresh(); };
$('undo').onclick = () => {
  const t = parsed.tokens.slice(0, -1);
  box.value = (parsed.header ? parsed.header + '\n' : '') + t.join(' ');
  refresh();
};

document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b));
  $('tab-play').hidden = b.dataset.tab !== 'play';
  $('tab-photo').hidden = b.dataset.tab !== 'photo';
});

$('photo').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  URL.revokeObjectURL($('preview').src);
  $('preview').src = URL.createObjectURL(file);
  $('preview').hidden = false;
  status.textContent = 'Reading photo…';
  try {
    const text = await readImage(file, p => status.textContent = `Reading photo ${Math.round(p * 100)}%`);
    box.value = text;
    refresh();
    status.prepend('Compare with your photo and correct any wrong moves. ');
  } catch (err) { status.textContent = err.message; }
  e.target.value = '';
};

$('analyze').onclick = async () => {
  busy = true; $('analyze').disabled = true; box.readOnly = true;
  const bar = $('progress'), { start, moves } = parsed;
  bar.hidden = false; bar.removeAttribute('value');
  status.textContent = 'Starting engine…';
  try {
    const result = await analyze(start, moves, Number($('depth').value), (done, total) => {
      bar.max = total; bar.value = done;
      status.textContent = `Analyzed ${done} of ${total} positions`;
    });
    busy = false; refresh();
    showReview(result);
  } catch (err) {
    busy = false; refresh();
    status.textContent = err.message;
  }
  bar.hidden = true; box.readOnly = false;
};

const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem('theme') || 'dark'; } catch {}
$('theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
};

let prompt;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; $('install').hidden = false; });
$('install').onclick = () => { prompt.prompt(); $('install').hidden = true; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

initReview();
refresh();
