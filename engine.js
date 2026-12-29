// Stockfish runs in its own Web Worker and speaks the UCI protocol.
const FILE = 'stockfish-19-lite-single.js';
let worker, listener, fail;

function send(cmd, isDone, onLine = () => {}, ms = 120000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => fail(), ms);
    fail = () => {
      clearTimeout(timer);
      worker?.terminate(); worker = null;
      reject(new Error('Engine did not respond. Check that both Stockfish files are next to index.html.'));
    };
    listener = line => {
      onLine(line);
      if (isDone(line)) { clearTimeout(timer); resolve(line); }
    };
    worker.postMessage(cmd);
  });
}

export async function startEngine() {
  if (worker) return;
  worker = new Worker(FILE);
  worker.onmessage = e => String(e.data).split('\n').forEach(l => listener?.(l));
  worker.onerror = () => fail?.();
  await send('uci', l => l === 'uciok', undefined, 30000);
  worker.postMessage('setoption name MultiPV value 3');
  await send('isready', l => l === 'readyok', undefined, 30000);
}

// Returns up to 3 lines, scored from the side to move.
export async function search(fen, depth) {
  const lines = [];
  worker.postMessage('position fen ' + fen);
  await send('go depth ' + depth, l => l.startsWith('bestmove'), l => {
    const m = l.match(/multipv (\d+) .*?score (cp|mate) (-?\d+)(?!.*bound).* pv (.+)/);
    if (m) lines[m[1] - 1] = { type: m[2], value: Number(m[3]), pv: m[4].split(' ') };
  });
  return lines;
}
