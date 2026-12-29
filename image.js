// Reads printed move lists in the browser with Tesseract.js.
const SRC = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';

function load() {
  if (window.Tesseract) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SRC; s.crossOrigin = 'anonymous';
    s.onload = resolve;
    s.onerror = () => { s.remove(); reject(new Error('Could not load the photo reader. Go online and try again.')); };
    document.head.append(s);
  });
}

export async function readImage(file, onProgress) {
  await load();
  const { data } = await window.Tesseract.recognize(file, 'eng', {
    logger: m => m.status === 'recognizing text' && onProgress(m.progress)
  });
  return data.text.replace(/[|_—]/g, ' ').replace(/[ \t]+/g, ' ').trim();
}
